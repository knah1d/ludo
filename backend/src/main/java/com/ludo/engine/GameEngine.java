package com.ludo.engine;

import com.ludo.model.GameState;
import com.ludo.model.Position;
import com.ludo.model.ResolvedMove;
import com.ludo.model.Token;
import com.ludo.model.enums.GamePhase;
import com.ludo.model.enums.PlayerColor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class GameEngine {

    private final DiceEngine diceEngine;
    private final RulesEngine rulesEngine;
    private final MovementEngine movementEngine;

    @Autowired
    public GameEngine(DiceEngine diceEngine, RulesEngine rulesEngine, MovementEngine movementEngine) {
        this.diceEngine = diceEngine;
        this.rulesEngine = rulesEngine;
        this.movementEngine = movementEngine;
    }

    public record EngineResult(GameState state, List<GameEvent> events) {}

    public EngineResult rollDice(GameState state) {
        if (state.getPhase() != GamePhase.ROLLING) {
            return new EngineResult(state, List.of());
        }

        DiceEngine.RollResult result = diceEngine.roll(state.getDice());
        List<GameEvent> events = new ArrayList<>();
        events.add(GameEvent.diceRolled(result.value()));

        if (result.newConsecutiveSixes() >= 3) {
            PlayerColor nextPlayer = nextInOrder(state);
            events.add(GameEvent.forfeitSixes(state.getCurrentPlayer()));
            events.add(GameEvent.turnEnded(nextPlayer));

            GameState newState = state
                    .withPhase(GamePhase.ROLLING)
                    .withCurrentPlayer(nextPlayer)
                    .withDice(state.getDice().withRoll(result.value(), 0))
                    .withMovableTokenIds(new ArrayList<>())
                    .withCapturedThisTurn(false)
                    .withTurnCount(state.getTurnCount() + 1);

            return new EngineResult(newState, events);
        }

        List<String> movableTokenIds = getMovableTokens(state.getCurrentPlayer(), result.value(), state);

        if (movableTokenIds.isEmpty()) {
            PlayerColor nextPlayer = nextInOrder(state);
            events.add(GameEvent.turnEnded(nextPlayer));

            GameState newState = state
                    .withDice(state.getDice().withRoll(result.value(), result.newConsecutiveSixes()))
                    .withMovableTokenIds(new ArrayList<>())
                    .withCapturedThisTurn(false)
                    .withPhase(GamePhase.ROLLING)
                    .withCurrentPlayer(nextPlayer)
                    .withTurnCount(state.getTurnCount() + 1);

            return new EngineResult(newState, events);
        }

        GameState newState = state
                .withDice(state.getDice().withRoll(result.value(), result.newConsecutiveSixes()))
                .withMovableTokenIds(movableTokenIds)
                .withCapturedThisTurn(false)
                .withPhase(GamePhase.SELECTING);

        return new EngineResult(newState, events);
    }

    public EngineResult moveToken(String tokenId, GameState state) {
        Token token = state.getTokens().get(tokenId);
        if (token == null) return new EngineResult(state, List.of());

        Integer currentRoll = state.getDice().getCurrentRoll();
        if (currentRoll == null) return new EngineResult(state, List.of());

        ResolvedMove move = movementEngine.resolve(token, currentRoll, state);
        List<GameEvent> events = new ArrayList<>();
        events.add(GameEvent.tokenMoved(move));

        Map<String, Token> newTokens = new LinkedHashMap<>(state.getTokens());
        newTokens.put(tokenId, token.withPositionAndFinished(move.getTo(), move.isFinished()));

        if (move.getCapturedTokenId() != null) {
            Token captured = newTokens.get(move.getCapturedTokenId());
            if (captured != null) {
                newTokens.put(move.getCapturedTokenId(),
                        captured.withPositionAndFinished(Position.homeBase(), false));
                events.add(GameEvent.tokenCaptured(move.getCapturedTokenId(), tokenId));
            }
        }

        if (move.isFinished()) {
            events.add(GameEvent.tokenFinished(tokenId));
        }

        GameState newState = state
                .withTokens(newTokens)
                .withPhase(GamePhase.CHECKING)
                .withMovableTokenIds(new ArrayList<>())
                .withCapturedThisTurn(move.getCapturedTokenId() != null);

        newState = checkWin(newState, state.getCurrentPlayer(), events);

        return new EngineResult(newState, events);
    }

    public EngineResult endTurn(GameState state) {
        List<GameEvent> events = new ArrayList<>();
        Integer roll = state.getDice().getCurrentRoll();

        boolean rolledSix = roll != null && roll == 6 && state.getDice().getConsecutiveSixes() < 3;
        boolean gotBonus = rolledSix || state.isCapturedThisTurn();

        if (gotBonus && state.getPhase() != GamePhase.GAMEOVER) {
            events.add(GameEvent.bonusTurn(state.getCurrentPlayer()));
            GameState newState = state
                    .withPhase(GamePhase.ROLLING)
                    .withDice(state.getDice().withoutRoll())
                    .withMovableTokenIds(new ArrayList<>())
                    .withCapturedThisTurn(false);
            return new EngineResult(newState, events);
        }

        PlayerColor nextPlayer = nextInOrder(state);
        events.add(GameEvent.turnEnded(nextPlayer));

        GameState newState = state
                .withPhase(state.getPhase() == GamePhase.GAMEOVER ? GamePhase.GAMEOVER : GamePhase.ROLLING)
                .withCurrentPlayer(nextPlayer)
                .withDice(state.getDice().reset())
                .withMovableTokenIds(new ArrayList<>())
                .withCapturedThisTurn(false)
                .withTurnCount(state.getTurnCount() + 1);

        return new EngineResult(newState, events);
    }

    public List<String> getMovableTokens(PlayerColor player, int roll, GameState state) {
        return state.getTokens().values().stream()
                .filter(t -> t.getColor() == player && rulesEngine.canMove(t, roll, state))
                .map(Token::getId)
                .toList();
    }

    private GameState checkWin(GameState state, PlayerColor player, List<GameEvent> events) {
        if (!rulesEngine.isPlayerFinished(player, state)) return state;
        if (state.getWinners().contains(player)) return state;

        int place = state.getWinners().size() + 1;
        events.add(GameEvent.playerWon(player, place));

        List<PlayerColor> winners = new ArrayList<>(state.getWinners());
        winners.add(player);

        List<PlayerColor> remaining = state.getTurnOrder().stream()
                .filter(c -> !winners.contains(c))
                .toList();

        if (remaining.isEmpty()) {
            events.add(GameEvent.gameFinished(winners));
            return state.withWinners(winners).withPhase(GamePhase.GAMEOVER);
        }

        PlayerColor nextCurrent = remaining.contains(state.getCurrentPlayer())
                ? state.getCurrentPlayer()
                : remaining.get(0);

        return state
                .withWinners(winners)
                .withTurnOrder(new ArrayList<>(remaining))
                .withCurrentPlayer(nextCurrent);
    }

    private PlayerColor nextInOrder(GameState state) {
        List<PlayerColor> turnOrder = state.getTurnOrder();
        PlayerColor currentPlayer = state.getCurrentPlayer();
        int idx = turnOrder.indexOf(currentPlayer);
        return turnOrder.get((idx + 1) % turnOrder.size());
    }
}
