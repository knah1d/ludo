package com.ludo.model.enums;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum AIDifficulty {
    EASY, MEDIUM, HARD;

    public String lowercase() {
        return name().toLowerCase();
    }

    @JsonCreator
    public static AIDifficulty fromString(String value) {
        if (value == null) return MEDIUM;
        return switch (value.toUpperCase()) {
            case "EASY" -> EASY;
            case "HARD" -> HARD;
            default -> MEDIUM;
        };
    }
}
