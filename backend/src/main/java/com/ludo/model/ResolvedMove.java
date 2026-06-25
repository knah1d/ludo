package com.ludo.model;

public class ResolvedMove {

    private final String tokenId;
    private final Position from;
    private final Position to;
    private final String capturedTokenId;
    private final boolean finished;

    public ResolvedMove(String tokenId, Position from, Position to, String capturedTokenId, boolean finished) {
        this.tokenId = tokenId;
        this.from = from;
        this.to = to;
        this.capturedTokenId = capturedTokenId;
        this.finished = finished;
    }

    public String getTokenId() {
        return tokenId;
    }

    public Position getFrom() {
        return from;
    }

    public Position getTo() {
        return to;
    }

    public String getCapturedTokenId() {
        return capturedTokenId;
    }

    public boolean isFinished() {
        return finished;
    }
}
