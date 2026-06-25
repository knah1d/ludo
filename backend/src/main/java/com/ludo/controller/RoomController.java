package com.ludo.controller;

import com.ludo.dto.request.CreateRoomRequest;
import com.ludo.dto.request.JoinRoomRequest;
import com.ludo.dto.request.LeaveRoomRequest;
import com.ludo.dto.request.StartGameRequest;
import com.ludo.dto.response.ErrorResponse;
import com.ludo.dto.response.GameStateResponse;
import com.ludo.dto.response.RoomInitResponse;
import com.ludo.dto.response.RoomStateResponse;
import com.ludo.model.Room;
import com.ludo.model.RoomPlayer;
import com.ludo.service.GameSessionService;
import com.ludo.service.JwtService;
import com.ludo.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.util.List;
import java.util.Optional;

@Controller
public class RoomController {

    private final RoomService roomService;
    private final GameSessionService gameSessionService;
    private final SimpMessagingTemplate messaging;
    private final JwtService jwtService;

    @Autowired
    public RoomController(RoomService roomService, GameSessionService gameSessionService,
                          SimpMessagingTemplate messaging, JwtService jwtService) {
        this.roomService = roomService;
        this.gameSessionService = gameSessionService;
        this.messaging = messaging;
        this.jwtService = jwtService;
    }

    @MessageMapping("/room.create")
    public void createRoom(@Payload CreateRoomRequest req, SimpMessageHeaderAccessor accessor) {
        String sessionId = accessor.getSessionId();
        try {
            Room room = roomService.createRoom(sessionId, req.getPlayerName(), req.getConfig());
            RoomPlayer host = room.getPlayer(sessionId).orElseThrow();

            String jwt = jwtService.generateToken(host.getPlayerId(), room.getId());

            RoomInitResponse init = new RoomInitResponse(
                    room.getId(), room.getId(), host.getColor().lowercase(),
                    host.getPlayerId(), jwt);
            messaging.convertAndSendToUser(sessionId, "/queue/room.init", init);

            messaging.convertAndSend("/topic/room/" + room.getId(),
                    RoomStateResponse.from(room, "ROOM_CREATED"));
        } catch (Exception e) {
            messaging.convertAndSendToUser(sessionId, "/queue/errors",
                    new ErrorResponse("CREATE_FAILED", e.getMessage()));
        }
    }

    @MessageMapping("/room.join")
    public void joinRoom(@Payload JoinRoomRequest req, SimpMessageHeaderAccessor accessor) {
        String sessionId = accessor.getSessionId();
        try {
            Room room = roomService.joinRoom(req.getRoomCode(), sessionId, req.getPlayerName());
            RoomPlayer player = room.getPlayer(sessionId).orElseThrow();

            String jwt = jwtService.generateToken(player.getPlayerId(), room.getId());

            RoomInitResponse init = new RoomInitResponse(
                    room.getId(), room.getId(), player.getColor().lowercase(),
                    player.getPlayerId(), jwt);
            messaging.convertAndSendToUser(sessionId, "/queue/room.init", init);

            messaging.convertAndSend("/topic/room/" + room.getId(),
                    RoomStateResponse.from(room, "PLAYER_JOINED"));
        } catch (Exception e) {
            messaging.convertAndSendToUser(sessionId, "/queue/errors",
                    new ErrorResponse("JOIN_FAILED", e.getMessage()));
        }
    }

    @MessageMapping("/room.leave")
    public void leaveRoom(@Payload LeaveRoomRequest req, SimpMessageHeaderAccessor accessor) {
        String sessionId = accessor.getSessionId();
        try {
            Room room = roomService.getRoom(req.getRoomId());
            roomService.leaveRoom(req.getRoomId(), sessionId);

            // Room may have been removed if empty; try to notify remaining players
            try {
                Room updatedRoom = roomService.getRoom(req.getRoomId());
                messaging.convertAndSend("/topic/room/" + req.getRoomId(),
                        RoomStateResponse.from(updatedRoom, "PLAYER_LEFT"));
            } catch (IllegalArgumentException ignored) {
                // Room was removed (was empty)
            }
        } catch (Exception e) {
            messaging.convertAndSendToUser(sessionId, "/queue/errors",
                    new ErrorResponse("LEAVE_FAILED", e.getMessage()));
        }
    }

    @MessageMapping("/room.start")
    public void startGame(@Payload StartGameRequest req, SimpMessageHeaderAccessor accessor) {
        String sessionId = accessor.getSessionId();
        try {
            roomService.startGame(req.getRoomId(), sessionId);
            Room room = roomService.getRoom(req.getRoomId());

            messaging.convertAndSend("/topic/room/" + room.getId(),
                    RoomStateResponse.from(room, "GAME_STARTED"));

            messaging.convertAndSend("/topic/game/" + room.getId(),
                    GameStateResponse.from(room.getId(), "GAME_STARTED", room.getGameState(), List.of()));

            // Kick off AI turns if RED or another first player is AI
            gameSessionService.scheduleAiTurnsIfNeeded(room);
        } catch (Exception e) {
            messaging.convertAndSendToUser(sessionId, "/queue/errors",
                    new ErrorResponse("START_FAILED", e.getMessage()));
        }
    }

    @EventListener
    public void handleDisconnect(SessionDisconnectEvent event) {
        String sessionId = event.getSessionId();
        gameSessionService.handleDisconnect(sessionId);
    }
}
