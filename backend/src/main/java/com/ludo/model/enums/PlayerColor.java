package com.ludo.model.enums;

public enum PlayerColor {
    RED, BLUE, GREEN, YELLOW;

    public String lowercase() {
        return name().toLowerCase();
    }

    public static PlayerColor fromString(String value) {
        if (value == null) {
            throw new IllegalArgumentException("PlayerColor value cannot be null");
        }
        return switch (value.toUpperCase()) {
            case "RED" -> RED;
            case "BLUE" -> BLUE;
            case "GREEN" -> GREEN;
            case "YELLOW" -> YELLOW;
            default -> throw new IllegalArgumentException("Unknown PlayerColor: " + value);
        };
    }
}
