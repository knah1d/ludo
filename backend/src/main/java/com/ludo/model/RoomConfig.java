package com.ludo.model;

import com.ludo.model.enums.AIDifficulty;

public class RoomConfig {

    private int maxPlayers = 4;
    private AIDifficulty aiDifficulty = AIDifficulty.MEDIUM;
    private Integer turnTimeLimitSeconds;

    public RoomConfig() {
    }

    public RoomConfig(int maxPlayers, AIDifficulty aiDifficulty, Integer turnTimeLimitSeconds) {
        this.maxPlayers = maxPlayers;
        this.aiDifficulty = aiDifficulty;
        this.turnTimeLimitSeconds = turnTimeLimitSeconds;
    }

    public int getMaxPlayers() {
        return maxPlayers;
    }

    public void setMaxPlayers(int maxPlayers) {
        this.maxPlayers = maxPlayers;
    }

    public AIDifficulty getAiDifficulty() {
        return aiDifficulty;
    }

    public void setAiDifficulty(AIDifficulty aiDifficulty) {
        this.aiDifficulty = aiDifficulty;
    }

    public Integer getTurnTimeLimitSeconds() {
        return turnTimeLimitSeconds;
    }

    public void setTurnTimeLimitSeconds(Integer turnTimeLimitSeconds) {
        this.turnTimeLimitSeconds = turnTimeLimitSeconds;
    }
}
