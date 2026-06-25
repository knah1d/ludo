package com.ludo.dto.request;

import com.ludo.model.RoomConfig;

public class CreateRoomRequest {

    private String playerName;
    private RoomConfig config;

    public CreateRoomRequest() {
    }

    public String getPlayerName() {
        return playerName;
    }

    public void setPlayerName(String playerName) {
        this.playerName = playerName;
    }

    public RoomConfig getConfig() {
        return config;
    }

    public void setConfig(RoomConfig config) {
        this.config = config;
    }
}
