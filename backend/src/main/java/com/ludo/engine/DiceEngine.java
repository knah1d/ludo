package com.ludo.engine;

import com.ludo.model.DiceState;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
public class DiceEngine {

    private final SecureRandom random = new SecureRandom();

    /**
     * Roll the dice, returning a new DiceState with the rolled value and updated consecutiveSixes.
     */
    public RollResult roll(DiceState diceState) {
        int value = random.nextInt(6) + 1;
        int newConsecutiveSixes = (value == 6) ? diceState.getConsecutiveSixes() + 1 : 0;
        return new RollResult(value, newConsecutiveSixes);
    }

    public record RollResult(int value, int newConsecutiveSixes) {}
}
