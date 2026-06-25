package com.ludo.dto.response;

import com.ludo.model.GameState;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class GameStateDTO {
    private String phase;
    private String currentPlayer;
    private List<String> movableTokenIds;
    private List<String> turnOrder;
    private List<String> winners;
    private int turnCount;
    private boolean capturedThisTurn;
    private DiceStateDTO dice;
    private Map<String, TokenDTO> tokens;

    public GameStateDTO() {}

    public static GameStateDTO from(GameState s) {
        GameStateDTO dto = new GameStateDTO();
        dto.phase = s.getPhase().name().toLowerCase();
        dto.currentPlayer = s.getCurrentPlayer().lowercase();
        dto.movableTokenIds = s.getMovableTokenIds();
        dto.turnOrder = s.getTurnOrder().stream().map(c -> c.lowercase()).toList();
        dto.winners = s.getWinners().stream().map(c -> c.lowercase()).toList();
        dto.turnCount = s.getTurnCount();
        dto.capturedThisTurn = s.isCapturedThisTurn();
        dto.dice = DiceStateDTO.from(s.getDice());
        dto.tokens = s.getTokens().entrySet().stream()
                .collect(Collectors.toMap(Map.Entry::getKey, e -> TokenDTO.from(e.getValue())));
        return dto;
    }

    public String getPhase() { return phase; }
    public void setPhase(String phase) { this.phase = phase; }
    public String getCurrentPlayer() { return currentPlayer; }
    public void setCurrentPlayer(String currentPlayer) { this.currentPlayer = currentPlayer; }
    public List<String> getMovableTokenIds() { return movableTokenIds; }
    public void setMovableTokenIds(List<String> movableTokenIds) { this.movableTokenIds = movableTokenIds; }
    public List<String> getTurnOrder() { return turnOrder; }
    public void setTurnOrder(List<String> turnOrder) { this.turnOrder = turnOrder; }
    public List<String> getWinners() { return winners; }
    public void setWinners(List<String> winners) { this.winners = winners; }
    public int getTurnCount() { return turnCount; }
    public void setTurnCount(int turnCount) { this.turnCount = turnCount; }
    public boolean isCapturedThisTurn() { return capturedThisTurn; }
    public void setCapturedThisTurn(boolean capturedThisTurn) { this.capturedThisTurn = capturedThisTurn; }
    public DiceStateDTO getDice() { return dice; }
    public void setDice(DiceStateDTO dice) { this.dice = dice; }
    public Map<String, TokenDTO> getTokens() { return tokens; }
    public void setTokens(Map<String, TokenDTO> tokens) { this.tokens = tokens; }
}
