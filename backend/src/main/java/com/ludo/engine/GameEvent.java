package com.ludo.engine;

import com.ludo.model.ResolvedMove;
import com.ludo.model.enums.PlayerColor;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class GameEvent {

    private final String type;
    private final Object payload;

    public GameEvent(String type, Object payload) {
        this.type = type;
        this.payload = payload;
    }

    public String getType() {
        return type;
    }

    public Object getPayload() {
        return payload;
    }

    // --- Static factory methods ---

    public static GameEvent diceRolled(int roll) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("roll", roll);
        return new GameEvent("DICE_ROLLED", payload);
    }

    public static GameEvent tokenMoved(ResolvedMove move) {
        return new GameEvent("TOKEN_MOVED", move);
    }

    public static GameEvent tokenCaptured(String captured, String by) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("captured", captured);
        payload.put("by", by);
        return new GameEvent("TOKEN_CAPTURED", payload);
    }

    public static GameEvent tokenFinished(String tokenId) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("tokenId", tokenId);
        return new GameEvent("TOKEN_FINISHED", payload);
    }

    public static GameEvent playerWon(PlayerColor color, int place) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("color", color.lowercase());
        payload.put("place", place);
        return new GameEvent("PLAYER_WON", payload);
    }

    public static GameEvent turnEnded(PlayerColor nextPlayer) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("nextPlayer", nextPlayer.lowercase());
        return new GameEvent("TURN_ENDED", payload);
    }

    public static GameEvent forfeitSixes(PlayerColor player) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("player", player.lowercase());
        return new GameEvent("FORFEIT_SIXES", payload);
    }

    public static GameEvent bonusTurn(PlayerColor player) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("player", player.lowercase());
        return new GameEvent("BONUS_TURN", payload);
    }

    public static GameEvent gameFinished(List<PlayerColor> rankings) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("rankings", rankings.stream().map(PlayerColor::lowercase).toList());
        return new GameEvent("GAME_FINISHED", payload);
    }

    public static GameEvent turnChanged(PlayerColor nextPlayer) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("nextPlayer", nextPlayer.lowercase());
        return new GameEvent("TURN_CHANGED", payload);
    }
}
