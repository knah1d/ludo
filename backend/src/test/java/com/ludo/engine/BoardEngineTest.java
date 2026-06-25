package com.ludo.engine;

import com.ludo.model.Position;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.PositionType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class BoardEngineTest {

    private BoardEngine board;

    @BeforeEach
    void setUp() {
        board = new BoardEngine();
    }

    @Test
    void getPath_red_firstStepIsTrack0() {
        List<Position> path = board.getPath(PlayerColor.RED);
        assertEquals(56, path.size());
        assertEquals(PositionType.TRACK, path.get(0).getType());
        assertEquals(0, path.get(0).getTrackIndex());
    }

    @Test
    void getPath_blue_firstStepIsTrack13() {
        List<Position> path = board.getPath(PlayerColor.BLUE);
        assertEquals(PositionType.TRACK, path.get(0).getType());
        assertEquals(13, path.get(0).getTrackIndex());
    }

    @Test
    void getPath_last5StepsAreHomeColumn() {
        List<Position> path = board.getPath(PlayerColor.RED);
        for (int i = 51; i < 56; i++) {
            assertEquals(PositionType.HOME_COLUMN, path.get(i).getType(), "step " + i + " should be HOME_COLUMN");
            assertEquals(i - 51, path.get(i).getColumnIndex());
        }
    }

    @Test
    void pathStepOf_homeBase_returnsMinusOne() {
        assertEquals(-1, board.pathStepOf(PlayerColor.RED, Position.homeBase()));
    }

    @Test
    void pathStepOf_finished_returnsMinusOne() {
        assertEquals(-1, board.pathStepOf(PlayerColor.RED, Position.finished()));
    }

    @Test
    void pathStepOf_redAtTrack0_returnsStep0() {
        assertEquals(0, board.pathStepOf(PlayerColor.RED, Position.track(0)));
    }

    @Test
    void pathStepOf_blueAtTrack13_returnsStep0() {
        assertEquals(0, board.pathStepOf(PlayerColor.BLUE, Position.track(13)));
    }

    @Test
    void pathStepOf_roundTrip_redStep10() {
        int step = 10;
        Position pos = board.stepToPosition(PlayerColor.RED, step);
        assertEquals(step, board.pathStepOf(PlayerColor.RED, pos));
    }

    @Test
    void pathStepOf_roundTrip_greenStep30() {
        int step = 30;
        Position pos = board.stepToPosition(PlayerColor.GREEN, step);
        assertEquals(step, board.pathStepOf(PlayerColor.GREEN, pos));
    }

    @Test
    void isSafe_index0_true() {
        assertTrue(board.isSafe(Position.track(0)));
    }

    @Test
    void isSafe_index8_true() {
        assertTrue(board.isSafe(Position.track(8)));
    }

    @Test
    void isSafe_index1_false() {
        assertFalse(board.isSafe(Position.track(1)));
    }

    @Test
    void isSafe_homeBase_true() {
        assertTrue(board.isSafe(Position.homeBase()));
    }

    @Test
    void isSafe_homeColumn_true() {
        assertTrue(board.isSafe(Position.homeColumn(PlayerColor.RED, 0)));
    }

    @Test
    void stepToPosition_step51_isHomeColumn() {
        Position pos = board.stepToPosition(PlayerColor.RED, 51);
        assertEquals(PositionType.HOME_COLUMN, pos.getType());
        assertEquals(0, pos.getColumnIndex());
    }

    @Test
    void stepToPosition_step56_isFinished() {
        Position pos = board.stepToPosition(PlayerColor.RED, 56);
        assertEquals(PositionType.FINISHED, pos.getType());
    }
}
