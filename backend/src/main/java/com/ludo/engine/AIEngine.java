package com.ludo.engine;

import com.ludo.model.GameState;
import com.ludo.model.Token;
import com.ludo.model.enums.AIDifficulty;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.PositionType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import static com.ludo.engine.BoardConstants.*;

@Component
public class AIEngine {

    private final BoardEngine boardEngine;
    private final RulesEngine rulesEngine;

    @Autowired
    public AIEngine(BoardEngine boardEngine, RulesEngine rulesEngine) {
        this.boardEngine = boardEngine;
        this.rulesEngine = rulesEngine;
    }

    /**
     * Returns the tokenId that the AI should move, or null if no move is available.
     */
    public String getMove(PlayerColor color, GameState state, AIDifficulty difficulty) {
        Integer roll = state.getDice().getCurrentRoll();
        if (roll == null) return null;

        List<String> candidates = state.getTokens().values().stream()
                .filter(t -> t.getColor() == color && rulesEngine.canMove(t, roll, state))
                .map(Token::getId)
                .toList();

        if (candidates.isEmpty()) return null;
        if (candidates.size() == 1) return candidates.get(0);

        if (difficulty == AIDifficulty.EASY) {
            return candidates.get(ThreadLocalRandom.current().nextInt(candidates.size()));
        }

        // Medium or Hard: score each candidate
        return candidates.stream()
                .max(Comparator.comparingInt(id -> scoreMove(id, color, roll, state, difficulty)))
                .orElse(candidates.get(0));
    }

    private int scoreMove(String tokenId, PlayerColor color, int roll, GameState state, AIDifficulty difficulty) {
        Token token = state.getTokens().get(tokenId);
        if (token == null) return 0;

        if (token.getPosition().getType() == PositionType.HOME_BASE) return 1;

        int currentStep = boardEngine.pathStepOf(color, token.getPosition());
        int newStep = currentStep + roll;

        if (newStep >= TOTAL_PATH_LENGTH) return 1000;

        int score = newStep;

        if (willCapture(color, newStep, state)) {
            score += (difficulty == AIDifficulty.HARD) ? 80 : 50;
        }

        if (difficulty == AIDifficulty.HARD && isExposed(color, newStep)) {
            score -= 25;
        }

        return score;
    }

    private boolean willCapture(PlayerColor color, int newStep, GameState state) {
        if (newStep >= PLAYER_TRACK_STEPS) return false;
        int trackIndex = (ENTRY_SQUARE.get(color) + newStep) % TRACK_LENGTH;
        if (SAFE_SQUARES.contains(trackIndex)) return false;

        long enemyCount = state.getTokens().values().stream()
                .filter(t -> t.getColor() != color
                        && t.getPosition().getType() == PositionType.TRACK
                        && t.getPosition().getTrackIndex() != null
                        && t.getPosition().getTrackIndex() == trackIndex)
                .count();

        return enemyCount == 1;
    }

    private boolean isExposed(PlayerColor color, int newStep) {
        if (newStep >= PLAYER_TRACK_STEPS) return false;
        int trackIndex = (ENTRY_SQUARE.get(color) + newStep) % TRACK_LENGTH;
        return !SAFE_SQUARES.contains(trackIndex);
    }
}
