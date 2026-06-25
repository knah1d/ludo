package com.ludo.engine;

import com.ludo.model.Position;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.PositionType;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

import static com.ludo.engine.BoardConstants.*;

@Component
public class BoardEngine {

    /**
     * Returns the full 56-step path for a player as Position objects.
     * Steps 0-50 -> main track (51 squares)
     * Steps 51-55 -> home column (5 squares)
     */
    public List<Position> getPath(PlayerColor color) {
        List<Position> path = new ArrayList<>(TOTAL_PATH_LENGTH);
        int entry = ENTRY_SQUARE.get(color);

        for (int step = 0; step < TOTAL_PATH_LENGTH; step++) {
            if (step < PLAYER_TRACK_STEPS) {
                int trackIndex = (entry + step) % TRACK_LENGTH;
                path.add(Position.track(trackIndex));
            } else {
                int columnIndex = step - PLAYER_TRACK_STEPS;
                path.add(Position.homeColumn(color, columnIndex));
            }
        }

        return path;
    }

    /**
     * Returns the 0-based path step a token is currently at.
     * Returns -1 for home_base or finished.
     */
    public int pathStepOf(PlayerColor color, Position position) {
        if (position.getType() == PositionType.HOME_BASE || position.getType() == PositionType.FINISHED) {
            return -1;
        }

        int entry = ENTRY_SQUARE.get(color);

        if (position.getType() == PositionType.TRACK && position.getTrackIndex() != null) {
            return ((position.getTrackIndex() - entry) + TRACK_LENGTH) % TRACK_LENGTH;
        }

        if (position.getType() == PositionType.HOME_COLUMN && position.getColumnIndex() != null) {
            return PLAYER_TRACK_STEPS + position.getColumnIndex();
        }

        return -1;
    }

    /**
     * Converts a path step number back into a Position.
     */
    public Position stepToPosition(PlayerColor color, int step) {
        if (step >= TOTAL_PATH_LENGTH) {
            return Position.finished();
        }
        if (step >= PLAYER_TRACK_STEPS) {
            return Position.homeColumn(color, step - PLAYER_TRACK_STEPS);
        }
        int trackIndex = (ENTRY_SQUARE.get(color) + step) % TRACK_LENGTH;
        return Position.track(trackIndex);
    }

    /**
     * True if a position is safe from capture.
     */
    public boolean isSafe(Position position) {
        if (position.getType() != PositionType.TRACK) {
            return true;
        }
        return position.getTrackIndex() != null && SAFE_SQUARES.contains(position.getTrackIndex());
    }
}
