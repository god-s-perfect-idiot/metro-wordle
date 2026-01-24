<script>
  import { tick } from "svelte";

  export let letter = "";
  export let state = ""; // 'correct', 'present', 'absent', or ''
  export let shouldAnimate = false;
  export let colIndex = 0;
  export let rowIndex = 0;

  let prevShouldAnimate = false;
  let shouldFlip = false;
  let flipKey = 0;
  let displayColors = { bg: "#fff", border: "#fff", text: "#000000" };
  let hasBeenInitialized = false;

  function getColors(state) {
    const colorMap = {
      correct: { bg: "#4caf50", border: "#4caf50", text: "#ffffff" },
      present: { bg: "#ffc107", border: "#ffc107", text: "#000000" },
      absent: { bg: "#424242", border: "#424242", text: "#ffffff" },
      default: { bg: "#ffffff", border: "#ffffff", text: "#000000" },
    };

    return colorMap[state] || colorMap.default;
  }

  $: colors = getColors(state);
  $: flipDelay = shouldAnimate && state ? colIndex * 100 : 0;
  $: flipInDelay = colIndex * 100 + rowIndex * 100;

  // Track when tile gets a letter for the first time
  $: {
    if (letter && !hasBeenInitialized) {
      hasBeenInitialized = true;
    }
  }

  // Trigger flip when shouldAnimate changes from false to true and state exists
  $: {
    if (shouldAnimate && !prevShouldAnimate && state) {
      // Row just completed - trigger flip animation
      // Keep default colors until flip completes
      displayColors = getColors("");
      triggerFlip();
    } else if (!shouldAnimate) {
      // Reset when not animating
      shouldFlip = false;
      displayColors = getColors(state);
    } else if (state && !shouldFlip && !shouldAnimate) {
      // Update colors if state exists and we're not flipping and not animating
      displayColors = colors;
    } else if (!state) {
      // Default colors when no state
      displayColors = getColors(state);
    }
    prevShouldAnimate = shouldAnimate;
  }

  async function triggerFlip() {
    // Wait for DOM to be ready
    await tick();

    // Reset and trigger flip animation (increment key to force re-animation)
    shouldFlip = false;
    flipKey++;
    await tick();

    // Ensure we start with default colors
    displayColors = getColors("");

    // Trigger flip animation
    shouldFlip = true;

    // Update colors at the midpoint of the flip (when tile is at 90deg)
    // This way each cell shows its color as soon as it finishes flipping
    setTimeout(() => {
      displayColors = colors;
    }, 300 + flipDelay);

    // Reset flip flag after animation completes
    setTimeout(() => {
      shouldFlip = false;
    }, 600 + flipDelay);
  }
</script>

<div
  class="wordle-tile"
  class:flip-in={!hasBeenInitialized}
  class:flip-tile={shouldFlip}
  data-flip-key={flipKey}
  style="background-color: {displayColors.bg}; border-color: {displayColors.border}; --flip-in-delay: {flipInDelay}ms; --flip-delay: {flipDelay}ms;"
>
  <span
    class="text-5xl font-[300] lowercase"
    style="color: {letter && state ? displayColors.text : '#000000'};"
  >
    {letter}
  </span>
</div>

<style>
  .wordle-tile {
    width: calc(100% / 5);
    aspect-ratio: 1;
    border: 2px solid;
    border-radius: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    backface-visibility: hidden;
    transform-style: preserve-3d;
    transform-origin: center center;
    will-change: transform, opacity;
    transition:
      background-color 0.1s ease,
      border-color 0.1s ease,
      color 0.1s ease;
  }

  .wordle-tile.flip-in:not(.flip-tile) {
    animation: flipIn 0.3s ease-out backwards;
    animation-delay: var(--flip-in-delay, 0ms);
    backface-visibility: hidden;
    transform-style: preserve-3d;
    transform-origin: center center;
    will-change: transform, opacity;
  }

  @keyframes flipIn {
    from {
      transform: rotateX(90deg) scaleY(0.3);
      opacity: 0;
    }
    to {
      transform: rotateX(0deg) scaleY(1);
      opacity: 1;
    }
  }

  .wordle-tile.flip-tile {
    animation: flipTile 0.6s ease-in-out forwards;
    animation-delay: var(--flip-delay, 0ms);
  }

  .wordle-tile:not(.flip-tile) {
    animation: none;
  }

  @keyframes flipTile {
    0% {
      transform: rotateY(0deg);
    }
    50% {
      transform: rotateY(90deg);
    }
    100% {
      transform: rotateY(0deg);
    }
  }
</style>
