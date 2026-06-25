package com.ludo.service;

import com.ludo.dto.response.GameStateResponse;
import com.ludo.engine.AIEngine;
import com.ludo.engine.GameEngine;
import com.ludo.engine.GameEvent;
import com.ludo.model.GameState;
import com.ludo.model.Room;
import com.ludo.model.RoomPlayer;
import com.ludo.model.enums.AIDifficulty;
import com.ludo.model.enums.GamePhase;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.RoomStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ScheduledFuture;

@Service
public class GameSessionService {

    private final GameEngine gameEngine;
    private final AIEngine aiEngine;
    private final RoomService roomService;
    private final SimpMessagingTemplate messaging;
    private final ThreadPoolTaskScheduler taskScheduler;

    // playerId → scheduled disconnect timer
    private final ConcurrentHashMap<String, ScheduledFuture<?>> reconnectTimers = new ConcurrentHashMap<>();

    @Autowired
    public GameSessionService(GameEngine gameEngine, AIEngine aiEngine, RoomService roomService,
                              SimpMessagingTemplate messaging, ThreadPoolTaskScheduler taskScheduler) {
        this.gameEngine = gameEngine;
        this.aiEngine = aiEngine;
        this.roomService = roomService;
        this.messaging = messaging;
        this.taskScheduler = taskScheduler;
    }

    public void handleDisconnect(String sessionId) {
        // Find which room this session belongs to
        for (Room room : roomService.getAllRooms()) {
            Optional<RoomPlayer> playerOpt = room.getPlayer(sessionId);
            if (playerOpt.isEmpty()) continue;

            RoomPlayer player = playerOpt.get();
            synchronized (room) {
                player.setConnected(false);
            }

            broadcastPresence(room, player.getPlayerId(), false);

            if (room.getStatus() == RoomStatus.PLAYING) {
                // Schedule a 60-second timer; if player hasn't reconnected, replace with AI
                String playerId = player.getPlayerId();
                ScheduledFuture<?> future = taskScheduler.schedule(
                        () -> handleReconnectTimeout(room.getId(), playerId),
                        Instant.now().plusSeconds(60)
                );
                reconnectTimers.put(playerId, future);
            }
            return;
        }
    }

    private void handleReconnectTimeout(String roomId, String playerId) {
        reconnectTimers.remove(playerId);
        try {
            Room room = roomService.getRoom(roomId);
            Optional<RoomPlayer> playerOpt = room.getPlayerByPlayerId(playerId);
            if (playerOpt.isEmpty() || playerOpt.get().isConnected()) return;

            // Remove the disconnected player slot; game continues with remaining human players
            // (AI already handles their turns via scheduleAiTurnsIfNeeded)
            broadcastPresence(room, playerId, false);
        } catch (Exception ignored) {}
    }

    public void handleReconnect(String playerId, String roomId, String newSessionId) {
        // Cancel pending disconnect timer
        ScheduledFuture<?> timer = reconnectTimers.remove(playerId);
        if (timer != null) timer.cancel(false);

        try {
            Room room = roomService.getRoom(roomId);
            Optional<RoomPlayer> playerOpt = room.getPlayerByPlayerId(playerId);
            if (playerOpt.isEmpty()) {
                messaging.convertAndSendToUser(newSessionId, "/queue/errors",
                        new com.ludo.dto.response.ErrorResponse("RECONNECT_FAILED", "Player not found in room"));
                return;
            }

            synchronized (room) {
                playerOpt.get().setSessionId(newSessionId);
                playerOpt.get().setConnected(true);
            }

            broadcastPresence(room, playerId, true);

            // Send full game state to the reconnecting player
            if (room.getGameState() != null) {
                GameStateResponse stateResponse = GameStateResponse.from(
                        roomId, "PLAYER_RECONNECTED", room.getGameState(), List.of());
                messaging.convertAndSendToUser(newSessionId, "/queue/game.init", stateResponse);
            }
        } catch (Exception e) {
            messaging.convertAndSendToUser(newSessionId, "/queue/errors",
                    new com.ludo.dto.response.ErrorResponse("RECONNECT_FAILED", e.getMessage()));
        }
    }

    public void processRoll(String roomId, String sessionId) {
        Room room = roomService.getRoom(roomId);
        synchronized (room) {
            Optional<RoomPlayer> playerOpt = room.getPlayer(sessionId);
            if (playerOpt.isEmpty()) return;

            GameState state = room.getGameState();
            if (state == null || state.getPhase() != GamePhase.ROLLING) return;

            // Validate it's this player's turn
            PlayerColor playerColor = playerOpt.get().getColor();
            if (state.getCurrentPlayer() != playerColor) return;

            GameEngine.EngineResult result = gameEngine.rollDice(state);
            room.setGameState(result.state());
            broadcastGameState(room, "DICE_ROLLED", result.events());

            // If turn was skipped (no movable tokens or forfeit), check if next player is AI
            scheduleAiTurnsIfNeeded(room);
        }
    }

    public void processMove(String roomId, String sessionId, String tokenId) {
        Room room = roomService.getRoom(roomId);
        synchronized (room) {
            Optional<RoomPlayer> playerOpt = room.getPlayer(sessionId);
            if (playerOpt.isEmpty()) return;

            GameState state = room.getGameState();
            if (state == null || state.getPhase() != GamePhase.SELECTING) return;

            // Validate it's this player's turn and this token is movable
            PlayerColor playerColor = playerOpt.get().getColor();
            if (state.getCurrentPlayer() != playerColor) return;
            if (!state.getMovableTokenIds().contains(tokenId)) return;

            GameEngine.EngineResult moveResult = gameEngine.moveToken(tokenId, state);
            GameEngine.EngineResult endResult = gameEngine.endTurn(moveResult.state());

            // Combine events
            List<GameEvent> allEvents = new java.util.ArrayList<>(moveResult.events());
            allEvents.addAll(endResult.events());

            room.setGameState(endResult.state());

            String eventType = endResult.state().getPhase() == GamePhase.GAMEOVER
                    ? "GAME_FINISHED" : "TOKEN_MOVED";
            broadcastGameState(room, eventType, allEvents);

            scheduleAiTurnsIfNeeded(room);
        }
    }

    public void scheduleAiTurnsIfNeeded(Room room) {
        if (room.getGameState() == null) return;
        GameState state = room.getGameState();
        if (state.getPhase() == GamePhase.GAMEOVER) return;
        if (state.getPhase() != GamePhase.ROLLING) return;

        PlayerColor current = state.getCurrentPlayer();
        if (current == null) return;

        // Check if current player is AI (no human RoomPlayer with that color)
        boolean isAi = room.getPlayersCopy().stream()
                .noneMatch(p -> p.getColor() == current && p.isConnected());

        if (!isAi) return;

        // Small delay for realism, then process AI roll and move
        taskScheduler.schedule(() -> processAiTurn(room.getId(), current), Instant.now().plusMillis(800));
    }

    private void processAiTurn(String roomId, PlayerColor aiColor) {
        try {
            Room room = roomService.getRoom(roomId);
            synchronized (room) {
                GameState state = room.getGameState();
                if (state == null || state.getCurrentPlayer() != aiColor) return;
                if (state.getPhase() != GamePhase.ROLLING) return;

                // Roll dice
                GameEngine.EngineResult rollResult = gameEngine.rollDice(state);
                room.setGameState(rollResult.state());
                broadcastGameState(room, "DICE_ROLLED", rollResult.events());

                GameState afterRoll = rollResult.state();

                // If selecting phase, pick a token
                if (afterRoll.getPhase() == GamePhase.SELECTING) {
                    AIDifficulty difficulty = room.getConfig().getAiDifficulty() != null
                            ? room.getConfig().getAiDifficulty() : AIDifficulty.MEDIUM;

                    String chosenToken = aiEngine.getMove(aiColor, afterRoll, difficulty);
                    if (chosenToken != null) {
                        GameEngine.EngineResult moveResult = gameEngine.moveToken(chosenToken, afterRoll);
                        GameEngine.EngineResult endResult = gameEngine.endTurn(moveResult.state());

                        List<GameEvent> allEvents = new java.util.ArrayList<>(moveResult.events());
                        allEvents.addAll(endResult.events());

                        room.setGameState(endResult.state());
                        String eventType = endResult.state().getPhase() == GamePhase.GAMEOVER
                                ? "GAME_FINISHED" : "TOKEN_MOVED";
                        broadcastGameState(room, eventType, allEvents);

                        // Chain: if next is also AI, schedule again
                        scheduleAiTurnsIfNeeded(room);
                    }
                } else {
                    // Turn was skipped or forfeited; check next player
                    scheduleAiTurnsIfNeeded(room);
                }
            }
        } catch (Exception e) {
            // Room may have been cleaned up
        }
    }

    private void broadcastGameState(Room room, String eventType, List<GameEvent> events) {
        GameStateResponse response = GameStateResponse.from(room.getId(), eventType, room.getGameState(), events);
        messaging.convertAndSend("/topic/game/" + room.getId(), response);
    }

    private void broadcastPresence(Room room, String playerId, boolean connected) {
        java.util.Map<String, Object> payload = new java.util.HashMap<>();
        payload.put("playerId", playerId);
        payload.put("connected", connected);
        payload.put("eventType", connected ? "PLAYER_RECONNECTED" : "PLAYER_DISCONNECTED");
        messaging.convertAndSend("/topic/game/" + room.getId() + "/presence", payload);
    }
}
