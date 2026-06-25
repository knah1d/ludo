package com.ludo.dto.response;

import com.ludo.model.Room;
import com.ludo.model.RoomConfig;

import java.util.List;

public class RoomStateResponse {
    private String roomId;
    private String eventType;
    private List<RoomPlayerDTO> players;
    private String status;
    private RoomConfig config;

    public RoomStateResponse() {}

    public static RoomStateResponse from(Room room, String eventType) {
        RoomStateResponse r = new RoomStateResponse();
        r.roomId = room.getId();
        r.eventType = eventType;
        r.status = room.getStatus().name();
        r.config = room.getConfig();
        r.players = room.getPlayersCopy().stream()
                .map(p -> new RoomPlayerDTO(
                        p.getPlayerId(), p.getName(), p.getColor().lowercase(),
                        p.isConnected(), p.isHost(), p.isReady()))
                .toList();
        return r;
    }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public List<RoomPlayerDTO> getPlayers() { return players; }
    public void setPlayers(List<RoomPlayerDTO> players) { this.players = players; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public RoomConfig getConfig() { return config; }
    public void setConfig(RoomConfig config) { this.config = config; }
}
