package com.ludo.model.enums;

public enum RoomStatus {
    WAITING, PLAYING, FINISHED;

    public String lowercase() {
        return name().toLowerCase();
    }
}
