package com.ludo.engine;

import com.ludo.model.GameState;
import com.ludo.model.Position;
import com.ludo.model.Token;
import com.ludo.model.enums.AIDifficulty;
import com.ludo.model.enums.PlayerColor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class RulesEngineTest {

    private BoardEngine board;
    private RulesEngine rules;

    @BeforeEach
    void setUp() {
        board = new BoardEngine();
        rules = new RulesEngine(board);
    }

    private GameState emptyState() {
        return GameState.createInitial(List.of(PlayerColor.RED, PlayerColor.BLUE, PlayerColor.GREEN, PlayerColor.YELLOW), AIDifficulty.MEDIUM);
    }

    @Test
    void canMove_homeBase_roll6_true() {
        GameState state = emptyState();
        Token token = state.getTokens().get("red-0");
        assertTrue(rules.canMove(token, 6, state));
    }

    @Test
    void canMove_homeBase_roll5_false() {
        GameState state = emptyState();
        Token token = state.getTokens().get("red-0");
        assertFalse(rules.canMove(token, 5, state));
    }

    @Test
    void canMove_finished_false() {
        GameState state = emptyState();
        Token token = new Token("red-0", PlayerColor.RED, Position.finished(), true);
        assertFalse(rules.canMove(token, 6, state));
    }

    @Test
    void canMove_overshoot_false() {
        // step 50 + roll 7 > 56, overshoot
        GameState state = emptyState();
        // RED entry=0, step 50 = trackIndex 50
        Token token = new Token("red-0", PlayerColor.RED, Position.track(50), false);
        Map<String, Token> tokens = new LinkedHashMap<>(state.getTokens());
        tokens.put("red-0", token);
        state.setTokens(tokens);
        assertFalse(rules.canMove(token, 7, state));
    }

    @Test
    void canMove_exactFinish_true() {
        // RED entry=0, step 50 + roll 6 = 56 exactly → finish
        GameState state = emptyState();
        Token token = new Token("red-0", PlayerColor.RED, Position.track(50), false);
        Map<String, Token> tokens = new LinkedHashMap<>(state.getTokens());
        tokens.put("red-0", token);
        state.setTokens(tokens);
        assertTrue(rules.canMove(token, 6, state));
    }

    @Test
    void isCapture_safeSquare_returnsNull() {
        GameState state = emptyState();
        Token mover = state.getTokens().get("red-0");
        // track index 0 is safe
        assertNull(rules.isCapture(Position.track(0), mover, state));
    }

    @Test
    void isCapture_singleEnemy_returnsTokenId() {
        GameState state = emptyState();
        // Place blue-0 on track index 1 (not safe)
        Map<String, Token> tokens = new LinkedHashMap<>(state.getTokens());
        Token enemy = new Token("blue-0", PlayerColor.BLUE, Position.track(1), false);
        tokens.put("blue-0", enemy);
        state.setTokens(tokens);

        Token mover = new Token("red-0", PlayerColor.RED, Position.homeBase(), false);
        String captured = rules.isCapture(Position.track(1), mover, state);
        assertEquals("blue-0", captured);
    }

    @Test
    void isCapture_twoEnemies_returnsNull() {
        GameState state = emptyState();
        Map<String, Token> tokens = new LinkedHashMap<>(state.getTokens());
        tokens.put("blue-0", new Token("blue-0", PlayerColor.BLUE, Position.track(1), false));
        tokens.put("blue-1", new Token("blue-1", PlayerColor.BLUE, Position.track(1), false));
        state.setTokens(tokens);

        Token mover = new Token("red-0", PlayerColor.RED, Position.homeBase(), false);
        assertNull(rules.isCapture(Position.track(1), mover, state));
    }

    @Test
    void isCapture_sameColor_returnsNull() {
        GameState state = emptyState();
        Map<String, Token> tokens = new LinkedHashMap<>(state.getTokens());
        tokens.put("red-1", new Token("red-1", PlayerColor.RED, Position.track(1), false));
        state.setTokens(tokens);

        Token mover = new Token("red-0", PlayerColor.RED, Position.homeBase(), false);
        assertNull(rules.isCapture(Position.track(1), mover, state));
    }

    @Test
    void isPlayerFinished_allTokensFinished_true() {
        GameState state = emptyState();
        Map<String, Token> tokens = new LinkedHashMap<>(state.getTokens());
        for (int i = 0; i < 4; i++) {
            tokens.put("red-" + i, new Token("red-" + i, PlayerColor.RED, Position.finished(), true));
        }
        state.setTokens(tokens);
        assertTrue(rules.isPlayerFinished(PlayerColor.RED, state));
    }
}
