package com.ludo.dto.response;

public class RoomPlayerDTO {
    private String playerId;
    private String name;
    private String color;
    private boolean connected;
    private boolean host;
    private boolean ready;

    public RoomPlayerDTO() {}

    public RoomPlayerDTO(String playerId, String name, String color, boolean connected, boolean host, boolean ready) {
        this.playerId = playerId;
        this.name = name;
        this.color = color;
        this.connected = connected;
        this.host = host;
        this.ready = ready;
    }

    public String getPlayerId() { return playerId; }
    public void setPlayerId(String playerId) { this.playerId = playerId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public boolean isConnected() { return connected; }
    public void setConnected(boolean connected) { this.connected = connected; }
    public boolean isHost() { return host; }
    public void setHost(boolean host) { this.host = host; }
    public boolean isReady() { return ready; }
    public void setReady(boolean ready) { this.ready = ready; }
}
