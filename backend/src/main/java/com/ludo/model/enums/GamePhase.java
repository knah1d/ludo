package com.ludo.model.enums;

public enum GamePhase {
    SETUP, ROLLING, SELECTING, ANIMATING, CHECKING, GAMEOVER;

    public String lowercase() {
        return name().toLowerCase();
    }
}
