package com.ludo.model;

import com.ludo.model.enums.PlayerColor;

public class RoomPlayer {

    private String sessionId;
    private String playerId;
    private String name;
    private PlayerColor color;
    private boolean connected;
    private boolean host;
    private boolean ready;

    public RoomPlayer() {
    }

    public RoomPlayer(String sessionId, String playerId, String name, PlayerColor color,
                      boolean connected, boolean host, boolean ready) {
        this.sessionId = sessionId;
        this.playerId = playerId;
        this.name = name;
        this.color = color;
        this.connected = connected;
        this.host = host;
        this.ready = ready;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getPlayerId() {
        return playerId;
    }

    public void setPlayerId(String playerId) {
        this.playerId = playerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public PlayerColor getColor() {
        return color;
    }

    public void setColor(PlayerColor color) {
        this.color = color;
    }

    public boolean isConnected() {
        return connected;
    }

    public void setConnected(boolean connected) {
        this.connected = connected;
    }

    public boolean isHost() {
        return host;
    }

    public void setHost(boolean host) {
        this.host = host;
    }

    public boolean isReady() {
        return ready;
    }

    public void setReady(boolean ready) {
        this.ready = ready;
    }
}
