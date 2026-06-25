package com.ludo.model;

import com.ludo.model.enums.AIDifficulty;
import com.ludo.model.enums.GamePhase;
import com.ludo.model.enums.PlayerColor;

import java.util.*;

public class GameState {

    private GamePhase phase;
    private Map<PlayerColor, Player> players;
    private Map<String, Token> tokens;
    private PlayerColor currentPlayer;
    private DiceState dice;
    private List<String> movableTokenIds;
    private List<PlayerColor> turnOrder;
    private List<PlayerColor> winners;
    private int turnCount;
    private boolean capturedThisTurn;

    public GameState() {
    }

    public GameState(
            GamePhase phase,
            Map<PlayerColor, Player> players,
            Map<String, Token> tokens,
            PlayerColor currentPlayer,
            DiceState dice,
            List<String> movableTokenIds,
            List<PlayerColor> turnOrder,
            List<PlayerColor> winners,
            int turnCount,
            boolean capturedThisTurn) {
        this.phase = phase;
        this.players = players;
        this.tokens = tokens;
        this.currentPlayer = currentPlayer;
        this.dice = dice;
        this.movableTokenIds = movableTokenIds;
        this.turnOrder = turnOrder;
        this.winners = winners;
        this.turnCount = turnCount;
        this.capturedThisTurn = capturedThisTurn;
    }

    public static GameState createInitial(List<PlayerColor> humanColors, AIDifficulty difficulty) {
        List<PlayerColor> allColors = List.of(PlayerColor.RED, PlayerColor.BLUE, PlayerColor.GREEN, PlayerColor.YELLOW);

        Map<PlayerColor, Player> players = new LinkedHashMap<>();
        for (PlayerColor color : allColors) {
            boolean isHuman = humanColors.contains(color);
            String name = isHuman ? color.lowercase().substring(0, 1).toUpperCase() + color.lowercase().substring(1) + " Player"
                    : color.lowercase().substring(0, 1).toUpperCase() + color.lowercase().substring(1) + " (AI)";
            players.put(color, new Player(color, name, !isHuman, isHuman ? null : difficulty));
        }

        Map<String, Token> tokens = new LinkedHashMap<>();
        for (PlayerColor color : allColors) {
            for (int i = 0; i < 4; i++) {
                String tokenId = color.lowercase() + "-" + i;
                tokens.put(tokenId, new Token(tokenId, color, Position.homeBase(), false));
            }
        }

        List<PlayerColor> turnOrder = new ArrayList<>(allColors);

        return new GameState(
                GamePhase.ROLLING,
                players,
                tokens,
                PlayerColor.RED,
                DiceState.initial(),
                new ArrayList<>(),
                turnOrder,
                new ArrayList<>(),
                0,
                false
        );
    }

    // --- Getters ---

    public GamePhase getPhase() {
        return phase;
    }

    public Map<PlayerColor, Player> getPlayers() {
        return players;
    }

    public Map<String, Token> getTokens() {
        return tokens;
    }

    public PlayerColor getCurrentPlayer() {
        return currentPlayer;
    }

    public DiceState getDice() {
        return dice;
    }

    public List<String> getMovableTokenIds() {
        return movableTokenIds;
    }

    public List<PlayerColor> getTurnOrder() {
        return turnOrder;
    }

    public List<PlayerColor> getWinners() {
        return winners;
    }

    public int getTurnCount() {
        return turnCount;
    }

    public boolean isCapturedThisTurn() {
        return capturedThisTurn;
    }

    // --- Setters ---

    public void setPhase(GamePhase phase) {
        this.phase = phase;
    }

    public void setPlayers(Map<PlayerColor, Player> players) {
        this.players = players;
    }

    public void setTokens(Map<String, Token> tokens) {
        this.tokens = tokens;
    }

    public void setCurrentPlayer(PlayerColor currentPlayer) {
        this.currentPlayer = currentPlayer;
    }

    public void setDice(DiceState dice) {
        this.dice = dice;
    }

    public void setMovableTokenIds(List<String> movableTokenIds) {
        this.movableTokenIds = movableTokenIds;
    }

    public void setTurnOrder(List<PlayerColor> turnOrder) {
        this.turnOrder = turnOrder;
    }

    public void setWinners(List<PlayerColor> winners) {
        this.winners = winners;
    }

    public void setTurnCount(int turnCount) {
        this.turnCount = turnCount;
    }

    public void setCapturedThisTurn(boolean capturedThisTurn) {
        this.capturedThisTurn = capturedThisTurn;
    }

    // --- Copy-with methods for immutable-style updates ---

    public GameState withPhase(GamePhase newPhase) {
        GameState copy = this.copy();
        copy.phase = newPhase;
        return copy;
    }

    public GameState withTokens(Map<String, Token> newTokens) {
        GameState copy = this.copy();
        copy.tokens = newTokens;
        return copy;
    }

    public GameState withCurrentPlayer(PlayerColor newCurrentPlayer) {
        GameState copy = this.copy();
        copy.currentPlayer = newCurrentPlayer;
        return copy;
    }

    public GameState withDice(DiceState newDice) {
        GameState copy = this.copy();
        copy.dice = newDice;
        return copy;
    }

    public GameState withMovableTokenIds(List<String> newMovableTokenIds) {
        GameState copy = this.copy();
        copy.movableTokenIds = newMovableTokenIds;
        return copy;
    }

    public GameState withTurnOrder(List<PlayerColor> newTurnOrder) {
        GameState copy = this.copy();
        copy.turnOrder = newTurnOrder;
        return copy;
    }

    public GameState withWinners(List<PlayerColor> newWinners) {
        GameState copy = this.copy();
        copy.winners = newWinners;
        return copy;
    }

    public GameState withTurnCount(int newTurnCount) {
        GameState copy = this.copy();
        copy.turnCount = newTurnCount;
        return copy;
    }

    public GameState withCapturedThisTurn(boolean newCapturedThisTurn) {
        GameState copy = this.copy();
        copy.capturedThisTurn = newCapturedThisTurn;
        return copy;
    }

    private GameState copy() {
        return new GameState(
                this.phase,
                new LinkedHashMap<>(this.players),
                new LinkedHashMap<>(this.tokens),
                this.currentPlayer,
                this.dice,
                new ArrayList<>(this.movableTokenIds),
                new ArrayList<>(this.turnOrder),
                new ArrayList<>(this.winners),
                this.turnCount,
                this.capturedThisTurn
        );
    }
}
