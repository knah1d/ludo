package com.ludo.model;

import com.ludo.model.enums.AIDifficulty;
import com.ludo.model.enums.PlayerColor;

public class Player {

    private PlayerColor color;
    private String name;
    private boolean ai;
    private AIDifficulty aiDifficulty;

    public Player() {
    }

    public Player(PlayerColor color, String name, boolean ai, AIDifficulty aiDifficulty) {
        this.color = color;
        this.name = name;
        this.ai = ai;
        this.aiDifficulty = aiDifficulty;
    }

    public PlayerColor getColor() {
        return color;
    }

    public void setColor(PlayerColor color) {
        this.color = color;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public boolean isAi() {
        return ai;
    }

    public void setAi(boolean ai) {
        this.ai = ai;
    }

    public AIDifficulty getAiDifficulty() {
        return aiDifficulty;
    }

    public void setAiDifficulty(AIDifficulty aiDifficulty) {
        this.aiDifficulty = aiDifficulty;
    }
}
