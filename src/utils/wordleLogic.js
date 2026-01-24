// Calculate letter states (correct, present, absent)
export function calculateLetterStates(guess, target) {
  const WORD_LENGTH = 5;
  const states = Array(WORD_LENGTH).fill("absent");
  const targetLetters = target.split("");
  const guessLetters = guess.split("");

  // First pass: mark correct positions (green)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessLetters[i] === targetLetters[i]) {
      states[i] = "correct";
      targetLetters[i] = null; // Mark as used
      guessLetters[i] = null; // Mark as used
    }
  }

  // Second pass: mark present but wrong position (yellow)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessLetters[i] !== null && states[i] !== "correct") {
      const index = targetLetters.indexOf(guessLetters[i]);
      if (index !== -1) {
        states[i] = "present";
        targetLetters[index] = null; // Mark as used
      }
    }
  }

  return states;
}

// Update keyboard state based on guess results
export function updateKeyboardState(keyboardState, guess, states) {
  for (let i = 0; i < guess.length; i++) {
    const letter = guess[i];
    const state = states[i];

    // Only update if new state is better than existing
    if (
      !keyboardState[letter] ||
      (keyboardState[letter] === "absent" && state !== "absent") ||
      (keyboardState[letter] === "present" && state === "correct")
    ) {
      keyboardState[letter] = state;
    }
  }
}




