<script>
  import { onMount, tick } from "svelte";
  import Button from "./Button.svelte";

  export let gameState = "playing";
  export let todayWord = "";
  export let showGuesses = false;
  export let isRandomWordle = false;
  export let dailyWordleCompleted = false;
  export let onShowGuesses = () => {};
  export let onStartRandomWordle = () => {};

  let isFlipped = false;
  let hasFlipped = false;
  let previousGameState = "playing";

  // Flip when game is won or lost (only once) - explicitly reactive to gameState
  $: {
    // Only flip if gameState changed from "playing" to "won" or "lost"
    if (
      (gameState === "won" || gameState === "lost") &&
      previousGameState === "playing" &&
      !hasFlipped
    ) {
      // Use tick to ensure DOM is ready, then wait for tile animations to complete
      // Tile animation: 600ms duration + (5-1) * 100ms delay = 1000ms total
      tick().then(() => {
        setTimeout(() => {
          isFlipped = true;
          hasFlipped = true;
          previousGameState = gameState;
        }, 1000);
      });
    } else if (gameState === "playing" && previousGameState !== "playing") {
      // Reset when going back to playing
      isFlipped = false;
      hasFlipped = false;
      previousGameState = "playing";
    } else if (previousGameState !== gameState) {
      // Update previous state
      previousGameState = gameState;
    }
  }

  // Flip back when showGuesses is true
  $: if (showGuesses && isFlipped) {
    isFlipped = false;
  }

  function handleShowGuesses() {
    onShowGuesses();
  }
</script>

<div class="flip-container w-full">
  <div class="flip-inner w-full" class:flipped={isFlipped}>
    <!-- Front side - Grid -->
    <div class="flip-front">
      <slot name="front" />
    </div>

    <!-- Back side - Game Over -->
    <div class="flip-back w-full">
      <div class="game-over-content w-full">
        {#if gameState === "won"}
          <div class="game-over-text w-full">
            <div class="label success !lowercase">congratulations!</div>
            <div class="word">{todayWord}</div>
          </div>
        {:else if gameState === "lost"}
          <div class="game-over-text w-full">
            <div class="label">the word was:</div>
            <div class="word">{todayWord}</div>
          </div>
        {/if}

        <div class="game-over-buttons w-full">
          <Button onClick={handleShowGuesses} text="show guesses" />
          {#if dailyWordleCompleted}
            <Button onClick={onStartRandomWordle} text="random wordle" />
          {/if}
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .flip-container {
    perspective: 1000px;
    width: 100%;
    flex: 1;
    min-height: 0;
  }

  .flip-inner {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
  }

  .flip-front,
  .flip-back {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    transform-origin: left center;
  }

  .flip-front {
    transform: rotateY(0deg);
    opacity: 1;
    display: flex;
    flex-direction: column;
  }

  .flip-inner.flipped .flip-front {
    animation: flipOut 0.3s ease-out forwards;
  }

  .flip-inner:not(.flipped) .flip-front {
    animation: flipInReverse 0.3s ease-out forwards;
  }

  .flip-back {
    transform: rotateY(90deg);
    opacity: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .flip-inner.flipped .flip-back {
    animation: flipIn 0.3s ease-out forwards;
  }

  .flip-inner:not(.flipped) .flip-back {
    animation: flipOutReverse 0.3s ease-out forwards;
  }

  @keyframes flipOut {
    from {
      transform: rotateY(0deg);
      opacity: 1;
    }
    to {
      transform: rotateY(-90deg);
      opacity: 0;
    }
  }

  @keyframes flipOutReverse {
    from {
      transform: rotateY(0deg);
      opacity: 1;
    }
    to {
      transform: rotateY(90deg);
      opacity: 0;
    }
  }

  @keyframes flipIn {
    from {
      transform: rotateY(90deg);
      opacity: 0;
    }
    to {
      transform: rotateY(0deg);
      opacity: 1;
    }
  }

  @keyframes flipInReverse {
    from {
      transform: rotateY(-90deg);
      opacity: 0;
    }
    to {
      transform: rotateY(0deg);
      opacity: 1;
    }
  }

  .game-over-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3rem;
    text-align: center;
  }

  .game-over-text {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    text-align: left;
    padding-left: 1rem;
  }

  .label {
    font-size: 1.25rem;
    font-weight: 400;
    color: #ffffff;
  }

  .label.success {
    color: #4caf50;
  }

  .word {
    font-size: 4rem;
    font-weight: 300;
    color: #ffffff;
    text-transform: uppercase;
    letter-spacing: 0.5rem;
  }

  .game-over-buttons {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: 100%;
    padding-left: 1rem;
  }
</style>
