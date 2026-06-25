package com.ludo.controller;

import com.ludo.dto.request.MoveTokenRequest;
import com.ludo.dto.request.ReconnectRequest;
import com.ludo.dto.request.RollDiceRequest;
import com.ludo.dto.response.ErrorResponse;
import com.ludo.service.GameSessionService;
import com.ludo.service.JwtService;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class GameController {

    private final GameSessionService gameSessionService;
    private final JwtService jwtService;
    private final SimpMessagingTemplate messaging;

    @Autowired
    public GameController(GameSessionService gameSessionService, JwtService jwtService,
                          SimpMessagingTemplate messaging) {
        this.gameSessionService = gameSessionService;
        this.jwtService = jwtService;
        this.messaging = messaging;
    }

    @MessageMapping("/game.roll")
    public void rollDice(@Payload RollDiceRequest req, SimpMessageHeaderAccessor accessor) {
        String sessionId = accessor.getSessionId();
        try {
            gameSessionService.processRoll(req.getRoomId(), sessionId);
        } catch (Exception e) {
            messaging.convertAndSendToUser(sessionId, "/queue/errors",
                    new ErrorResponse("ROLL_FAILED", e.getMessage()));
        }
    }

    @MessageMapping("/game.move")
    public void moveToken(@Payload MoveTokenRequest req, SimpMessageHeaderAccessor accessor) {
        String sessionId = accessor.getSessionId();
        try {
            gameSessionService.processMove(req.getRoomId(), sessionId, req.getTokenId());
        } catch (Exception e) {
            messaging.convertAndSendToUser(sessionId, "/queue/errors",
                    new ErrorResponse("MOVE_FAILED", e.getMessage()));
        }
    }

    @MessageMapping("/game.reconnect")
    public void reconnect(@Payload ReconnectRequest req, SimpMessageHeaderAccessor accessor) {
        String sessionId = accessor.getSessionId();
        try {
            Claims claims = jwtService.validateToken(req.getJwt());
            String playerId = claims.get("playerId", String.class);
            String roomId = claims.get("roomId", String.class);

            if (req.getRoomId() != null && !req.getRoomId().equals(roomId)) {
                messaging.convertAndSendToUser(sessionId, "/queue/errors",
                        new ErrorResponse("RECONNECT_FAILED", "JWT room mismatch"));
                return;
            }

            gameSessionService.handleReconnect(playerId, roomId, sessionId);
        } catch (Exception e) {
            messaging.convertAndSendToUser(sessionId, "/queue/errors",
                    new ErrorResponse("RECONNECT_FAILED", "Invalid or expired token: " + e.getMessage()));
        }
    }
}
