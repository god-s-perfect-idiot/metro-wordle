<script>
  import { fly } from "svelte/transition";

  export let onKeyPress = () => {};
  export let keyboardState = {};

  const keyboardRows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
  ];

  let pressedKey = null;
  let pressedKeyPosition = { top: 0, left: 0, width: 0 };
  let showKeyIndicator = false;

  function showKeyPressIndicator(key) {
    // Don't show indicator for BACKSPACE or ENTER
    if (key === "BACKSPACE" || key === "ENTER") {
      return;
    }

    // Find the button for this key using data attribute
    const button = document.querySelector(`[data-key="${key}"]`);
    if (!button) return;

    const rect = button.getBoundingClientRect();

    pressedKey = key;
    pressedKeyPosition = {
      top: rect.top - 80, // Position above the key, higher to avoid overlap
      left: rect.left + rect.width / 2, // Center horizontally
      width: rect.width,
    };
    showKeyIndicator = true;

    // Hide after 300ms
    setTimeout(() => {
      showKeyIndicator = false;
      pressedKey = null;
    }, 300);
  }

  function handleKeyClick(key, event) {
    // Don't show indicator for BACKSPACE or ENTER
    if (key !== "BACKSPACE" && key !== "ENTER") {
      // Get the button element position
      const button = event.currentTarget;
      const rect = button.getBoundingClientRect();

      pressedKey = key;
      pressedKeyPosition = {
        top: rect.top - 80, // Position above the key, higher to avoid overlap
        left: rect.left + rect.width / 2, // Center horizontally
        width: rect.width,
      };
      showKeyIndicator = true;

      // Hide after 300ms
      setTimeout(() => {
        showKeyIndicator = false;
        pressedKey = null;
      }, 300);
    }

    // Call the original onKeyPress handler
    onKeyPress(key);
  }

  function getKeyDisplay(key) {
    if (key === "BACKSPACE") {
      return "⌫";
    } else if (key === "ENTER") {
      return "ENTER";
    } else {
      return key;
    }
  }

  // Export the function so parent can call it
  export { showKeyPressIndicator };
</script>

<div
  class="keyboard"
  in:fly={{ y: "100%", duration: 400, easing: (t) => t * (2 - t) }}
  out:fly={{ y: "100%", duration: 400, easing: (t) => t * (2 - t) }}
>
  {#if showKeyIndicator && pressedKey}
    <div
      class="key-indicator"
      style="top: {pressedKeyPosition.top -
        15}px; left: {pressedKeyPosition.left}px;"
    >
      {getKeyDisplay(pressedKey)}
    </div>
  {/if}

  {#each keyboardRows as row, rowIndex}
    <div class="keyboard-row {rowIndex === 1 ? 'mx-6' : 'mx-1'}">
      {#each row as key}
        {@const keyState = keyboardState[key]}
        <button
          data-key={key}
          class="key-button w-full !lowercase transition-all duration-150"
          class:enter-key={key === "ENTER"}
          class:backspace-key={key === "BACKSPACE"}
          class:key-correct={keyState === "correct"}
          class:key-present={keyState === "present"}
          class:key-absent={keyState === "absent"}
          on:click={(e) => handleKeyClick(key, e)}
        >
          {#if key === "BACKSPACE"}
            ⌫
          {:else if key === "ENTER"}
            ENTER
          {:else}
            {key}
          {/if}
        </button>
      {/each}
    </div>
  {/each}
</div>

<style>
  .keyboard {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    margin-top: auto;
    padding-bottom: 1.5rem;
    background-color: #1f1f1f;
    padding-top: 1rem;
    position: fixed;
    bottom: 0;
    z-index: 1000;
    width: 100%;
  }

  .key-indicator {
    position: fixed;
    transform: translateX(-50%);
    background-color: #6050cc;
    color: #ffffff;
    padding: 1rem 1rem;
    font-size: 2.5rem;
    font-weight: 200;
    z-index: 1001;
    pointer-events: none;
    animation: keyPressPop 0.3s ease-out;
    text-transform: lowercase;
    white-space: nowrap;
  }

  @keyframes keyPressPop {
    0% {
      transform: translateX(-50%);
    }
    50% {
      transform: translateX(-50%);
    }
    100% {
      transform: translateX(-50%);
    }
  }

  .keyboard-row {
    display: flex;
    gap: 0.3rem;
    justify-content: center;
  }

  .key-button {
    min-width: clamp(2rem, 6vw, 2.5rem);
    height: 5rem;
    border: none;
    background-color: #474747;
    color: #ffffff;
    font-size: 2rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    text-transform: uppercase;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  }

  .key-button:active {
    background-color: #6050cc;
  }

  .key-button.enter-key {
    min-width: clamp(3rem, 10vw, 4rem);
    font-size: 0.75rem;
  }

  .key-button.backspace-key {
    min-width: clamp(2.5rem, 8vw, 3.5rem);
    font-size: 1.25rem;
  }

  .key-button.key-correct {
    background-color: #4caf50;
    color: #ffffff;
  }

  .key-button.key-present {
    background-color: #ffc107;
    color: #000000;
  }

  .key-button.key-absent {
    background-color: #1f1f1f;
    color: #6a6a6a;
  }

  @media (max-width: 480px) {
    .key-button {
      min-width: clamp(1.5rem, 5vw, 2rem);
      height: 4rem;
      font-size: 1.25rem;
      font-weight: 400;
    }

    .key-button.enter-key {
      min-width: clamp(2.5rem, 9vw, 3.5rem);
      font-size: 0.8rem;
      font-weight: 400;
    }

    .key-button.backspace-key {
      min-width: clamp(2rem, 7vw, 3rem);
      font-size: 1.1rem;
    }

    .key-indicator {
      font-size: 2rem;
      padding: 0.4rem 1rem;
    }
  }
</style>
