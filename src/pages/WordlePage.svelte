<script>
  import { onMount, tick } from "svelte";
  import Button from "../components/Button.svelte";
  import Loader from "../components/Loader.svelte";
  import WordleGrid from "../components/WordleGrid.svelte";
  import WordleKeyboard from "../components/WordleKeyboard.svelte";
  import GameOverFlip from "../components/GameOverFlip.svelte";
  import {
    calculateLetterStates,
    updateKeyboardState,
  } from "../utils/wordleLogic.js";
  import {
    fetchTodayWord as fetchWord,
    getTodayDate,
  } from "../utils/wordleApi.js";
  import { generate } from "random-words";

  const MAX_GUESSES = 5;
  const WORD_LENGTH = 5;
  const GRID_SIZE = 5;

  // TESTING FLAG: Set to true to simulate offline mode
  const FORCE_OFFLINE_MODE = false;

  let todayWord = "";
  let guesses = Array(MAX_GUESSES).fill("");
  let currentGuess = "";
  let currentRow = 0;
  let gameState = "playing";
  let letterStates = Array(MAX_GUESSES)
    .fill(null)
    .map(() => Array(WORD_LENGTH).fill(""));
  let keyboardState = {};
  let loading = true;
  let error = null;
  let animatingRow = -1;
  let showGuesses = false;
  let streak = 0;
  let loadedFromProgress = false;
  let isRandomWordle = false;
  let dailyWordleCompleted = false;
  let isOffline = false;
  let keyboardComponent = null;

  // Streak management functions
  function loadStreak() {
    const storedStreak = localStorage.getItem("wordleStreak");
    const lastPlayedDate = localStorage.getItem("wordleLastPlayedDate");
    const today = getTodayDate();

    if (!storedStreak || !lastPlayedDate) {
      // First time playing
      streak = 0;
      return;
    }

    const streakNum = parseInt(storedStreak, 10);
    const yesterday = getYesterdayDate();

    if (lastPlayedDate === today) {
      // Already played today, keep current streak
      streak = streakNum;
    } else if (lastPlayedDate === yesterday) {
      // Played yesterday, continue streak
      streak = streakNum;
    } else {
      // Missed a day or more, reset streak
      streak = 0;
      localStorage.setItem("wordleStreak", "0");
    }
  }

  function getYesterdayDate() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const year = yesterday.getFullYear();
    const month = String(yesterday.getMonth() + 1).padStart(2, "0");
    const day = String(yesterday.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function updateStreak(result) {
    // Don't update streak for random wordles
    if (isRandomWordle) return;

    const today = getTodayDate();
    const lastPlayedDate = localStorage.getItem("wordleLastPlayedDate");

    // Only update if we haven't played today yet
    if (lastPlayedDate !== today) {
      if (result === "won") {
        streak = streak + 1;
        localStorage.setItem("wordleStreak", streak.toString());
        localStorage.setItem("wordleLastPlayedDate", today);
      } else if (result === "lost") {
        streak = 0;
        localStorage.setItem("wordleStreak", "0");
        localStorage.setItem("wordleLastPlayedDate", today);
      }
    }
  }

  // Progress saving and loading
  function saveProgress() {
    if (!todayWord) return; // Don't save if word hasn't loaded yet
    if (isRandomWordle) return; // Don't save progress for random wordles

    try {
      const today = getTodayDate();
      const progress = {
        date: today,
        guesses: guesses,
        currentGuess: currentGuess,
        currentRow: currentRow,
        gameState: gameState,
        letterStates: letterStates,
        keyboardState: keyboardState,
        todayWord: todayWord,
      };
      localStorage.setItem("wordleProgress", JSON.stringify(progress));
    } catch (err) {
      console.error("Error saving progress:", err);
    }
  }

  function loadProgress() {
    const stored = localStorage.getItem("wordleProgress");
    if (!stored) return false;

    try {
      const progress = JSON.parse(stored);
      const today = getTodayDate();

      // If data is not from today, remove it
      if (progress.date !== today) {
        localStorage.removeItem("wordleProgress");
        return false;
      }

      // Restore progress
      guesses = progress.guesses || Array(MAX_GUESSES).fill("");
      currentGuess = progress.currentGuess || "";
      currentRow = progress.currentRow || 0;
      gameState = progress.gameState || "playing";
      letterStates =
        progress.letterStates ||
        Array(MAX_GUESSES)
          .fill(null)
          .map(() => Array(WORD_LENGTH).fill(""));
      // Restore keyboard state - create new object to trigger reactivity
      const restoredKeyboardState = progress.keyboardState || {};
      keyboardState = { ...restoredKeyboardState };
      todayWord = progress.todayWord || "";

      // Mark that we loaded from progress
      loadedFromProgress = true;

      // Mark daily wordle as completed if game is already won or lost
      if (gameState === "won" || gameState === "lost") {
        dailyWordleCompleted = true;
      }

      return true;
    } catch (err) {
      console.error("Error loading progress:", err);
      localStorage.removeItem("wordleProgress");
      return false;
    }
  }

  // Auto-save progress whenever key game state changes
  $: if (todayWord && (gameState || guesses.length > 0)) {
    saveProgress();
  }

  async function fetchTodayWord() {
    try {
      loading = true;
      error = null;
      isOffline = false;

      // TESTING: Force offline mode if flag is set
      if (FORCE_OFFLINE_MODE) {
        todayWord = ""; // Clear word so grid doesn't show
        throw new Error("Forced offline mode for testing");
      }

      todayWord = await fetchWord();
      console.log("Today's word:", todayWord);
    } catch (err) {
      console.error("Error fetching word:", err);
      const errorMessage = err.message || String(err);
      if (
        FORCE_OFFLINE_MODE ||
        errorMessage.includes("Failed to fetch") ||
        errorMessage.includes("CORS") ||
        errorMessage.includes("NetworkError") ||
        errorMessage.includes("network") ||
        errorMessage.includes("timeout") ||
        errorMessage.includes("All CORS proxies failed") ||
        errorMessage.includes("Forced offline mode")
      ) {
        // Check if we're actually offline
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          isOffline = true;
          error = "You're offline. Play a random wordle instead!";
        } else {
          // Network error but might be CORS/proxy issue
          isOffline = true;
          error = "Unable to connect. Play a random wordle instead!";
        }
      } else if (errorMessage.includes("404")) {
        error = "Word not found for today's date. Please try again later.";
        isOffline = false;
      } else {
        error = `Failed to load today's word: ${errorMessage}`;
        isOffline = false;
      }
    } finally {
      loading = false;
    }
  }

  onMount(async () => {
    loadStreak();

    // TESTING: If forcing offline mode, skip loading progress and go straight to offline
    if (FORCE_OFFLINE_MODE) {
      // Clear any existing game state
      todayWord = "";
      guesses = Array(MAX_GUESSES).fill("");
      currentGuess = "";
      currentRow = 0;
      gameState = "playing";
      letterStates = Array(MAX_GUESSES)
        .fill(null)
        .map(() => Array(WORD_LENGTH).fill(""));
      keyboardState = {};
      loadedFromProgress = false;
      fetchTodayWord();
      return;
    }

    // Try to load saved progress first
    const hasProgress = loadProgress();

    // Only fetch word if we don't have saved progress
    if (!hasProgress) {
      fetchTodayWord();
    } else {
      loading = false;
      // Ensure keyboard updates after restoring progress
      await tick();
      // Force keyboard state reactivity
      keyboardState = { ...keyboardState };
    }

    // Handle physical keyboard input
    function handleKeydown(event) {
      if (event.key === "Enter") {
        event.preventDefault();
        if (keyboardComponent) {
          keyboardComponent.showKeyPressIndicator("ENTER");
        }
        handleKeyPress("ENTER");
      } else if (event.key === "Backspace") {
        event.preventDefault();
        if (keyboardComponent) {
          keyboardComponent.showKeyPressIndicator("BACKSPACE");
        }
        handleKeyPress("BACKSPACE");
      } else if (event.key.length === 1 && /[A-Za-z]/.test(event.key)) {
        event.preventDefault();
        const key = event.key.toUpperCase();
        if (keyboardComponent) {
          keyboardComponent.showKeyPressIndicator(key);
        }
        handleKeyPress(key);
      }
    }

    window.addEventListener("keydown", handleKeydown);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
    };
  });

  function handleKeyPress(key) {
    if (gameState !== "playing" || loading) return;

    if (key === "ENTER") {
      submitGuess();
    } else if (key === "BACKSPACE") {
      if (currentGuess.length > 0) {
        currentGuess = currentGuess.slice(0, -1);
        saveProgress();
      }
    } else if (key.length === 1 && /[A-Z]/.test(key)) {
      if (currentGuess.length < WORD_LENGTH) {
        currentGuess += key;
        saveProgress();
      }
    }
  }

  function submitGuess() {
    if (currentGuess.length !== WORD_LENGTH) return;
    if (currentRow >= MAX_GUESSES) return;
    if (gameState !== "playing") return;

    const guess = currentGuess.toUpperCase();
    guesses[currentRow] = guess;

    const states = calculateLetterStates(guess, todayWord);
    letterStates[currentRow] = states;

    // Capture the row that was just completed before incrementing
    const completedRow = currentRow;

    // Trigger animation - ensure state is set before animating
    // First reset to force re-trigger
    animatingRow = -1;

    // Use requestAnimationFrame to ensure DOM updates
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        animatingRow = completedRow;
        console.log("Animating row:", completedRow, "States:", states);

        // Update keyboard state after tile animations complete
        // Account for: animation duration (600ms) + delay for last tile ((WORD_LENGTH - 1) * 100ms)
        setTimeout(
          () => {
            updateKeyboardState(keyboardState, guess, states);
            // Trigger reactivity by reassigning the object
            keyboardState = { ...keyboardState };
            animatingRow = -1;
          },
          600 + (WORD_LENGTH - 1) * 100,
        );
      });
    });

    if (guess === todayWord) {
      gameState = "won";
      // Mark daily wordle as completed if it's not a random wordle
      if (!isRandomWordle) {
        dailyWordleCompleted = true;
        updateStreak("won");
      }
    } else if (currentRow === MAX_GUESSES - 1) {
      gameState = "lost";
      // Mark daily wordle as completed if it's not a random wordle
      if (!isRandomWordle) {
        dailyWordleCompleted = true;
        updateStreak("lost");
      }
    } else {
      currentRow++;
      currentGuess = "";
    }

    // Save progress after each guess
    saveProgress();
  }

  function resetGame() {
    guesses = Array(MAX_GUESSES).fill("");
    currentGuess = "";
    currentRow = 0;
    gameState = "playing";
    letterStates = Array(MAX_GUESSES)
      .fill(null)
      .map(() => Array(WORD_LENGTH).fill(""));
    keyboardState = {};
    showGuesses = false;
    loadedFromProgress = false;
    isRandomWordle = false;
    // Clear saved progress for today
    localStorage.removeItem("wordleProgress");
    fetchTodayWord();
  }

  function startRandomWordle() {
    // Generate a random 5-letter word
    // generate() with exactly: 1 returns a string, not an array
    let randomWord = "";
    let attempts = 0;
    while (randomWord.length !== 5 && attempts < 100) {
      const word = generate({ exactly: 1, minLength: 5, maxLength: 5 });
      if (word && word[0] && word[0].length === 5) {
        randomWord = word[0].toUpperCase();
        break;
      }
      attempts++;
    }

    // Fallback: if we can't get a 5-letter word, use a default
    if (randomWord.length !== 5) {
      randomWord = "WORDS";
    }

    // Reset game state (but keep dailyWordleCompleted flag)
    guesses = Array(MAX_GUESSES).fill("");
    currentGuess = "";
    currentRow = 0;
    gameState = "playing";
    letterStates = Array(MAX_GUESSES)
      .fill(null)
      .map(() => Array(WORD_LENGTH).fill(""));
    keyboardState = {};
    showGuesses = false;
    loadedFromProgress = false;
    isRandomWordle = true;
    error = null; // Clear any error messages
    isOffline = false; // Clear offline flag since we're starting a game
    // Don't reset dailyWordleCompleted - we want to keep it true so user can play more random wordles
    todayWord = randomWord;
    console.log("Random wordle word:", randomWord);
  }

  function handleShowGuesses() {
    showGuesses = true;
  }
</script>

<div class="flex flex-col w-full h-screen page safe-area">
  {#if loading}
    <div class="loading-screen">
      <Loader />
    </div>
  {:else if error}
    <div class="flex flex-col items-start justify-center gap-4 mt-[40vh] px-4">
      <div class="w-full text-left text-xl">{error}</div>
      {#if isOffline}
        <Button onClick={startRandomWordle} text="play random wordle" />
      {:else}
        <Button onClick={fetchTodayWord} text="retry" />
      {/if}
    </div>
  {:else}
    <div class="flex">
      <span class="text-base font-[500] h-fit px-4 uppercase mt-2"
        >wordle{streak ? ` - ${streak}` : ""}{gameState === "won"
          ? " :-)"
          : gameState === "lost"
            ? " :-("
            : ""}</span
      >
    </div>

    {#if loadedFromProgress && (gameState === "won" || gameState === "lost")}
      <!-- Show grid directly for completed games loaded from progress (no GameOverFlip) -->
      <div class="grid-container overflow-y-auto h-full">
        <WordleGrid
          {guesses}
          {currentGuess}
          {currentRow}
          {letterStates}
          {animatingRow}
          gridSize={GRID_SIZE}
        />
        <div class="flex flex-col items-start justify-center gap-4 px-4 mt-8">
          <span class="message-text">check back tomorrow for more</span>
          {#if dailyWordleCompleted}
            <div>
              <Button onClick={startRandomWordle} text="random wordle" />
            </div>
          {/if}
        </div>
      </div>
    {:else}
      <!-- Show GameOverFlip for active gameplay (will flip when won/lost) -->
      <GameOverFlip
        {gameState}
        {todayWord}
        {showGuesses}
        {isRandomWordle}
        {dailyWordleCompleted}
        onShowGuesses={handleShowGuesses}
        onStartRandomWordle={startRandomWordle}
      >
        <div slot="front" class="grid-container overflow-y-auto h-full">
          <div class="grid-content">
            <WordleGrid
              {guesses}
              {currentGuess}
              {currentRow}
              {letterStates}
              {animatingRow}
              gridSize={GRID_SIZE}
            />
          </div>

          {#if gameState === "playing"}
            <WordleKeyboard
              bind:this={keyboardComponent}
              key={JSON.stringify(keyboardState)}
              onKeyPress={handleKeyPress}
              {keyboardState}
            />
          {:else if dailyWordleCompleted}
            <!-- Show random wordle button when game is over and showing guesses -->
            <div
              class="flex flex-col items-start justify-center gap-4 px-4 mt-8"
            >
              <Button onClick={startRandomWordle} text="random wordle" />
            </div>
          {/if}
        </div>
      </GameOverFlip>
    {/if}

    <!-- {#if gameState !== "playing"}
      <button class="metro-button reset-button" on:click={resetGame}
        >New Game</button
      >
    {/if} -->
  {/if}
</div>

<style>
  .loading-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 2rem;
  }

  .grid-container {
    display: flex;
    flex-direction: column;
    width: 100%;
    flex: 1;
    min-height: 0;
  }

  .grid-container.overflow-y-auto {
    height: 100%;
    max-height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    padding-bottom: 24rem; /* Space for keyboard */
    -webkit-overflow-scrolling: touch; /* Smooth scrolling on iOS */
    /* Ensure content can scroll */
    min-height: 0;
  }

  .grid-content {
    min-height: fit-content;
  }

  .completed-message {
    display: flex;
    justify-content: start;
    align-items: center;
    padding: 2rem 1rem;
    width: 100%;
  }

  .message-text {
    font-size: 1rem;
    font-weight: 300;
    color: #ffffff;
    text-align: center;
    opacity: 0.7;
    text-transform: lowercase;
  }

  .safe-area {
    /* Respect status bar on Android/iOS */
    padding-top: env(safe-area-inset-top);
    padding-bottom: env(safe-area-inset-bottom);
    padding-left: env(safe-area-inset-left);
    padding-right: env(safe-area-inset-right);
  }
</style>
