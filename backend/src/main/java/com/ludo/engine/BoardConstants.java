package com.ludo.engine;

import com.ludo.model.enums.PlayerColor;

import java.util.Map;
import java.util.Set;

public final class BoardConstants {

    private BoardConstants() {}

    public static final Map<PlayerColor, Integer> ENTRY_SQUARE = Map.of(
            PlayerColor.RED, 0,
            PlayerColor.BLUE, 13,
            PlayerColor.GREEN, 26,
            PlayerColor.YELLOW, 39
    );

    public static final Map<PlayerColor, Integer> HOME_ENTRY = Map.of(
            PlayerColor.RED, 50,
            PlayerColor.BLUE, 11,
            PlayerColor.GREEN, 24,
            PlayerColor.YELLOW, 37
    );

    public static final Set<Integer> SAFE_SQUARES = Set.of(0, 8, 13, 21, 26, 34, 39, 47);

    public static final int TRACK_LENGTH = 52;
    public static final int PLAYER_TRACK_STEPS = 51;
    public static final int HOME_COLUMN_LENGTH = 5;
    public static final int TOTAL_PATH_LENGTH = 56;
}
