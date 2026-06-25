package com.ludo.service;

import com.ludo.model.GameState;
import com.ludo.model.Room;
import com.ludo.model.RoomConfig;
import com.ludo.model.RoomPlayer;
import com.ludo.model.enums.AIDifficulty;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.RoomStatus;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RoomService {

    private final ConcurrentHashMap<String, Room> rooms = new ConcurrentHashMap<>();
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom secureRandom = new SecureRandom();

    private static final List<PlayerColor> COLOR_ORDER = List.of(
            PlayerColor.RED, PlayerColor.BLUE, PlayerColor.GREEN, PlayerColor.YELLOW
    );

    public Room createRoom(String sessionId, String playerName, RoomConfig config) {
        String roomCode = generateRoomCode();
        Room room = new Room(roomCode, config);

        RoomPlayer host = new RoomPlayer(
                sessionId,
                UUID.randomUUID().toString(),
                playerName,
                PlayerColor.RED,
                true,
                true,
                true
        );
        room.addPlayer(host);
        rooms.put(roomCode, room);
        return room;
    }

    public Room joinRoom(String roomCode, String sessionId, String playerName) {
        Room room = findRoomByCode(roomCode)
                .orElseThrow(() -> new IllegalArgumentException("Room not found: " + roomCode));

        synchronized (room) {
            if (room.getStatus() != RoomStatus.WAITING) {
                throw new IllegalStateException("Room is not in WAITING state");
            }

            List<RoomPlayer> currentPlayers = room.getPlayersCopy();
            if (currentPlayers.size() >= room.getConfig().getMaxPlayers()) {
                throw new IllegalStateException("Room is full");
            }

            // Find next available color
            PlayerColor assignedColor = null;
            for (PlayerColor color : COLOR_ORDER) {
                boolean colorTaken = currentPlayers.stream().anyMatch(p -> p.getColor() == color);
                if (!colorTaken) {
                    assignedColor = color;
                    break;
                }
            }
            if (assignedColor == null) {
                throw new IllegalStateException("No colors available");
            }

            RoomPlayer player = new RoomPlayer(
                    sessionId,
                    UUID.randomUUID().toString(),
                    playerName,
                    assignedColor,
                    true,
                    false,
                    true
            );
            room.addPlayer(player);
        }

        return room;
    }

    public void leaveRoom(String roomId, String sessionId) {
        Room room = getRoom(roomId);
        synchronized (room) {
            Optional<RoomPlayer> playerOpt = room.getPlayer(sessionId);
            if (playerOpt.isEmpty()) return;

            RoomPlayer leaving = playerOpt.get();
            room.removePlayer(sessionId);

            List<RoomPlayer> remaining = room.getPlayersCopy();
            if (remaining.isEmpty()) {
                rooms.remove(roomId);
                return;
            }

            // Transfer host if needed
            if (leaving.isHost()) {
                RoomPlayer newHost = remaining.get(0);
                newHost.setHost(true);
            }
        }
    }

    public void startGame(String roomId, String sessionId) {
        Room room = getRoom(roomId);
        synchronized (room) {
            Optional<RoomPlayer> playerOpt = room.getPlayer(sessionId);
            if (playerOpt.isEmpty()) {
                throw new IllegalArgumentException("Player not found in room");
            }
            if (!playerOpt.get().isHost()) {
                throw new IllegalStateException("Only the host can start the game");
            }

            List<RoomPlayer> players = room.getPlayersCopy();
            if (players.size() < 2) {
                throw new IllegalStateException("Need at least 2 players to start");
            }

            List<PlayerColor> humanColors = players.stream()
                    .map(RoomPlayer::getColor)
                    .toList();

            AIDifficulty difficulty = room.getConfig().getAiDifficulty() != null
                    ? room.getConfig().getAiDifficulty()
                    : AIDifficulty.MEDIUM;

            // For rooms with fewer than 4 players, non-selected colors will be AI
            // We pass only the colors that have human players
            GameState gameState = GameState.createInitial(humanColors, difficulty);

            // Adjust turn order to only include colors that are actually in the game
            List<PlayerColor> activeTurnOrder = new ArrayList<>();
            for (PlayerColor color : List.of(PlayerColor.RED, PlayerColor.BLUE, PlayerColor.GREEN, PlayerColor.YELLOW)) {
                // Include in turn order: human players get their color, fill remaining with AI
                activeTurnOrder.add(color);
            }
            // The GameState.createInitial already creates all 4 players (AI for non-human)
            // so we keep all 4 in turn order

            room.setGameState(gameState);
            room.setStatus(RoomStatus.PLAYING);
        }
    }

    public Room getRoom(String roomId) {
        Room room = rooms.get(roomId);
        if (room == null) {
            throw new IllegalArgumentException("Room not found: " + roomId);
        }
        return room;
    }

    public Optional<Room> findRoomByCode(String code) {
        if (code == null) return Optional.empty();
        return Optional.ofNullable(rooms.get(code.toUpperCase()));
    }

    public void updateGameState(String roomId, GameState newState) {
        Room room = getRoom(roomId);
        synchronized (room) {
            room.setGameState(newState);
        }
    }

    public java.util.Collection<Room> getAllRooms() {
        return rooms.values();
    }

    private String generateRoomCode() {
        String code;
        do {
            StringBuilder sb = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                sb.append(CODE_CHARS.charAt(secureRandom.nextInt(CODE_CHARS.length())));
            }
            code = sb.toString();
        } while (rooms.containsKey(code));
        return code;
    }
}
