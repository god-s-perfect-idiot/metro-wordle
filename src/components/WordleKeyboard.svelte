<script>
  import { fly } from "svelte/transition";
  
  export let onKeyPress = () => {};
  export let keyboardState = {};

  const keyboardRows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
  ];
</script>

<div 
  class="keyboard" 
  in:fly={{ y: "100%", duration: 400, easing: (t) => t * (2 - t) }}
  out:fly={{ y: "100%", duration: 400, easing: (t) => t * (2 - t) }}
>
  {#each keyboardRows as row, rowIndex}
    <div class="keyboard-row {rowIndex === 1 ? 'mx-6' : 'mx-1'}">
      {#each row as key}
        {@const keyState = keyboardState[key]}
        <button
          class="key-button w-full !lowercase transition-all duration-150"
          class:enter-key={key === "ENTER"}
          class:backspace-key={key === "BACKSPACE"}
          class:key-correct={keyState === "correct"}
          class:key-present={keyState === "present"}
          class:key-absent={keyState === "absent"}
          on:click={() => onKeyPress(key)}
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

  .keyboard-row {
    display: flex;
    gap: 0.3rem;
    justify-content: center;
  }

  .key-button {
    min-width: 2.5rem;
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
    background-color: #3a3a3a;
  }

  .key-button.enter-key {
    min-width: 4rem;
    font-size: 0.75rem;
  }

  .key-button.backspace-key {
    min-width: 3.5rem;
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
      min-width: 2rem;
      height: 4rem;
      font-size: 1.25rem;
      font-weight: 400;
    }

    .key-button.enter-key {
      min-width: 3.5rem;
      font-size: 1rem;
      font-weight: 400;
    }

    .key-button.backspace-key {
      min-width: 3rem;
      font-size: 1.1rem;
    }
  }
</style>
