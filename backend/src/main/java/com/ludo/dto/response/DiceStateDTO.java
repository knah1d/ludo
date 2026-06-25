package com.ludo.dto.response;

import com.ludo.model.DiceState;

public class DiceStateDTO {
    private Integer currentRoll;
    private int consecutiveSixes;

    public DiceStateDTO() {}

    public static DiceStateDTO from(DiceState d) {
        DiceStateDTO dto = new DiceStateDTO();
        dto.currentRoll = d.getCurrentRoll();
        dto.consecutiveSixes = d.getConsecutiveSixes();
        return dto;
    }

    public Integer getCurrentRoll() { return currentRoll; }
    public void setCurrentRoll(Integer currentRoll) { this.currentRoll = currentRoll; }
    public int getConsecutiveSixes() { return consecutiveSixes; }
    public void setConsecutiveSixes(int consecutiveSixes) { this.consecutiveSixes = consecutiveSixes; }
}
