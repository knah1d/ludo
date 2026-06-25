package com.ludo.model;

import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.PositionType;

import java.util.Objects;

public class Position {

    private final PositionType type;
    private final Integer trackIndex;
    private final Integer columnIndex;
    private final PlayerColor color;

    private Position(PositionType type, Integer trackIndex, Integer columnIndex, PlayerColor color) {
        this.type = type;
        this.trackIndex = trackIndex;
        this.columnIndex = columnIndex;
        this.color = color;
    }

    public static Position homeBase() {
        return new Position(PositionType.HOME_BASE, null, null, null);
    }

    public static Position track(int trackIndex) {
        return new Position(PositionType.TRACK, trackIndex, null, null);
    }

    public static Position homeColumn(PlayerColor color, int columnIndex) {
        return new Position(PositionType.HOME_COLUMN, null, columnIndex, color);
    }

    public static Position finished() {
        return new Position(PositionType.FINISHED, null, null, null);
    }

    public PositionType getType() {
        return type;
    }

    public Integer getTrackIndex() {
        return trackIndex;
    }

    public Integer getColumnIndex() {
        return columnIndex;
    }

    public PlayerColor getColor() {
        return color;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Position position)) return false;
        if (type != position.type) return false;
        return switch (type) {
            case HOME_BASE, FINISHED -> true;
            case TRACK -> Objects.equals(trackIndex, position.trackIndex);
            case HOME_COLUMN -> Objects.equals(columnIndex, position.columnIndex)
                    && Objects.equals(color, position.color);
        };
    }

    @Override
    public int hashCode() {
        return switch (type) {
            case HOME_BASE -> Objects.hash(type);
            case FINISHED -> Objects.hash(type);
            case TRACK -> Objects.hash(type, trackIndex);
            case HOME_COLUMN -> Objects.hash(type, color, columnIndex);
        };
    }

    @Override
    public String toString() {
        return switch (type) {
            case HOME_BASE -> "home_base";
            case FINISHED -> "finished";
            case TRACK -> "track[" + trackIndex + "]";
            case HOME_COLUMN -> "home_column[" + color + "," + columnIndex + "]";
        };
    }
}
