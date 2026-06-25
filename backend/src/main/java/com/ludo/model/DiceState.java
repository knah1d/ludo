package com.ludo.model;

public class DiceState {

    private final Integer currentRoll;
    private final int consecutiveSixes;

    public DiceState(Integer currentRoll, int consecutiveSixes) {
        this.currentRoll = currentRoll;
        this.consecutiveSixes = consecutiveSixes;
    }

    public static DiceState initial() {
        return new DiceState(null, 0);
    }

    public Integer getCurrentRoll() {
        return currentRoll;
    }

    public int getConsecutiveSixes() {
        return consecutiveSixes;
    }

    public DiceState withRoll(int roll, int newConsecutiveSixes) {
        return new DiceState(roll, newConsecutiveSixes);
    }

    public DiceState withoutRoll() {
        return new DiceState(null, this.consecutiveSixes);
    }

    public DiceState reset() {
        return new DiceState(null, 0);
    }
}
