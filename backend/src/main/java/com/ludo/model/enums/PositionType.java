package com.ludo.model.enums;

public enum PositionType {
    HOME_BASE, TRACK, HOME_COLUMN, FINISHED;

    public String lowercase() {
        return name().toLowerCase();
    }
}
