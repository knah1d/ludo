package com.ludo.model;

import com.ludo.model.enums.PlayerColor;

public class Token {

    private final String id;
    private final PlayerColor color;
    private final Position position;
    private final boolean finished;

    public Token(String id, PlayerColor color, Position position, boolean finished) {
        this.id = id;
        this.color = color;
        this.position = position;
        this.finished = finished;
    }

    public String getId() {
        return id;
    }

    public PlayerColor getColor() {
        return color;
    }

    public Position getPosition() {
        return position;
    }

    public boolean isFinished() {
        return finished;
    }

    public Token withPosition(Position newPosition) {
        return new Token(this.id, this.color, newPosition, this.finished);
    }

    public Token withFinished(boolean newFinished) {
        return new Token(this.id, this.color, this.position, newFinished);
    }

    public Token withPositionAndFinished(Position newPosition, boolean newFinished) {
        return new Token(this.id, this.color, newPosition, newFinished);
    }

    @Override
    public String toString() {
        return "Token{id='" + id + "', color=" + color + ", position=" + position + ", finished=" + finished + "}";
    }
}
