package com.ludo.engine;

import com.ludo.model.GameState;
import com.ludo.model.Position;
import com.ludo.model.ResolvedMove;
import com.ludo.model.Token;
import com.ludo.model.enums.PlayerColor;
import com.ludo.model.enums.PositionType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import static com.ludo.engine.BoardConstants.*;

@Component
public class MovementEngine {

    private final BoardEngine boardEngine;
    private final RulesEngine rulesEngine;

    @Autowired
    public MovementEngine(BoardEngine boardEngine, RulesEngine rulesEngine) {
        this.boardEngine = boardEngine;
        this.rulesEngine = rulesEngine;
    }

    public ResolvedMove resolve(Token token, int roll, GameState state) {
        Position from = token.getPosition();
        PlayerColor color = token.getColor();

        if (from.getType() == PositionType.HOME_BASE) {
            int trackIndex = ENTRY_SQUARE.get(color);
            Position to = Position.track(trackIndex);
            String capturedTokenId = rulesEngine.isCapture(to, token, state);
            return new ResolvedMove(token.getId(), from, to, capturedTokenId, false);
        }

        int currentStep = boardEngine.pathStepOf(color, from);
        int newStep = currentStep + roll;
        boolean isFinished = newStep >= TOTAL_PATH_LENGTH;
        Position to = isFinished ? Position.finished() : boardEngine.stepToPosition(color, newStep);

        String capturedTokenId = isFinished ? null : rulesEngine.isCapture(to, token, state);

        return new ResolvedMove(token.getId(), from, to, capturedTokenId, isFinished);
    }
}
