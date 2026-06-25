package com.ludo.dto.response;

import com.ludo.engine.GameEvent;
import com.ludo.model.GameState;

import java.util.List;

public class GameStateResponse {
    private String roomId;
    private String eventType;
    private GameStateDTO gameState;
    private List<GameEventDTO> events;

    public GameStateResponse() {}

    public static GameStateResponse from(String roomId, String eventType, GameState state, List<GameEvent> events) {
        GameStateResponse r = new GameStateResponse();
        r.roomId = roomId;
        r.eventType = eventType;
        r.gameState = GameStateDTO.from(state);
        r.events = events.stream().map(GameEventDTO::from).toList();
        return r;
    }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public GameStateDTO getGameState() { return gameState; }
    public void setGameState(GameStateDTO gameState) { this.gameState = gameState; }
    public List<GameEventDTO> getEvents() { return events; }
    public void setEvents(List<GameEventDTO> events) { this.events = events; }
}
