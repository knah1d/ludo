package com.ludo.model;

import com.ludo.model.enums.RoomStatus;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class Room {

    private String id;
    private List<RoomPlayer> players;
    private RoomStatus status;
    private RoomConfig config;
    private GameState gameState;
    private long createdAt;

    public Room() {
        this.players = new ArrayList<>();
        this.createdAt = System.currentTimeMillis();
    }

    public Room(String id, RoomConfig config) {
        this.id = id;
        this.players = new ArrayList<>();
        this.status = RoomStatus.WAITING;
        this.config = config;
        this.createdAt = System.currentTimeMillis();
    }

    public synchronized void addPlayer(RoomPlayer player) {
        players.add(player);
    }

    public synchronized void removePlayer(String sessionId) {
        players.removeIf(p -> sessionId.equals(p.getSessionId()));
    }

    public synchronized Optional<RoomPlayer> getPlayer(String sessionId) {
        return players.stream()
                .filter(p -> sessionId.equals(p.getSessionId()))
                .findFirst();
    }

    public synchronized Optional<RoomPlayer> getPlayerByPlayerId(String playerId) {
        return players.stream()
                .filter(p -> playerId.equals(p.getPlayerId()))
                .findFirst();
    }

    public synchronized void markDisconnected(String sessionId) {
        players.stream()
                .filter(p -> sessionId.equals(p.getSessionId()))
                .findFirst()
                .ifPresent(p -> p.setConnected(false));
    }

    public synchronized boolean isReadyToStart() {
        if (players.isEmpty()) return false;
        return players.stream().allMatch(RoomPlayer::isReady) && players.size() >= 2;
    }

    public synchronized List<RoomPlayer> getPlayersCopy() {
        return new ArrayList<>(players);
    }

    // --- Getters and Setters ---

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public List<RoomPlayer> getPlayers() {
        return players;
    }

    public void setPlayers(List<RoomPlayer> players) {
        this.players = players;
    }

    public RoomStatus getStatus() {
        return status;
    }

    public void setStatus(RoomStatus status) {
        this.status = status;
    }

    public RoomConfig getConfig() {
        return config;
    }

    public void setConfig(RoomConfig config) {
        this.config = config;
    }

    public GameState getGameState() {
        return gameState;
    }

    public void setGameState(GameState gameState) {
        this.gameState = gameState;
    }

    public long getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(long createdAt) {
        this.createdAt = createdAt;
    }
}
