package com.ludo.engine;

import com.ludo.model.GameState;
import com.ludo.model.Position;
import com.ludo.model.Token;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.PositionType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

import static com.ludo.engine.BoardConstants.TOTAL_PATH_LENGTH;

@Component
public class RulesEngine {

    private final BoardEngine boardEngine;

    @Autowired
    public RulesEngine(BoardEngine boardEngine) {
        this.boardEngine = boardEngine;
    }

    public boolean canEnterTrack(int roll) {
        return roll == 6;
    }

    public boolean canMove(Token token, int roll, GameState state) {
        if (token.isFinished()) return false;

        if (token.getPosition().getType() == PositionType.HOME_BASE) {
            return canEnterTrack(roll);
        }

        int step = boardEngine.pathStepOf(token.getColor(), token.getPosition());
        if (step < 0) return false;

        int newStep = step + roll;

        // Overshoot: cannot land past TOTAL_PATH_LENGTH
        if (newStep > TOTAL_PATH_LENGTH) return false;

        // Landing exactly on finish is always valid
        if (newStep == TOTAL_PATH_LENGTH) return true;

        Position dest = boardEngine.stepToPosition(token.getColor(), newStep);
        return !isBlocked(dest, token.getColor(), state);
    }

    public boolean isBlocked(Position dest, PlayerColor color, GameState state) {
        if (dest.getType() == PositionType.FINISHED) return false;
        List<Token> occupants = tokensAt(dest, state);
        long sameColorCount = occupants.stream().filter(t -> t.getColor() == color).count();
        return sameColorCount >= 2;
    }

    /**
     * Returns capturedTokenId or null.
     */
    public String isCapture(Position dest, Token mover, GameState state) {
        if (dest.getType() != PositionType.TRACK) return null;
        if (boardEngine.isSafe(dest)) return null;

        List<Token> occupants = tokensAt(dest, state);
        List<Token> enemies = occupants.stream()
                .filter(t -> t.getColor() != mover.getColor())
                .toList();

        if (enemies.size() == 1) {
            return enemies.get(0).getId();
        }
        return null;
    }

    public boolean isPlayerFinished(PlayerColor color, GameState state) {
        return state.getTokens().values().stream()
                .filter(t -> t.getColor() == color)
                .allMatch(Token::isFinished);
    }

    public List<Token> tokensAt(Position pos, GameState state) {
        return state.getTokens().values().stream()
                .filter(t -> posEqual(t.getPosition(), pos))
                .toList();
    }

    public boolean posEqual(Position a, Position b) {
        if (a.getType() != b.getType()) return false;
        return switch (a.getType()) {
            case TRACK -> {
                Integer ai = a.getTrackIndex();
                Integer bi = b.getTrackIndex();
                yield ai != null && ai.equals(bi);
            }
            case HOME_COLUMN -> {
                Integer ac = a.getColumnIndex();
                Integer bc = b.getColumnIndex();
                PlayerColor aColor = a.getColor();
                PlayerColor bColor = b.getColor();
                yield ac != null && ac.equals(bc) && aColor == bColor;
            }
            case HOME_BASE, FINISHED -> true;
        };
    }
}
