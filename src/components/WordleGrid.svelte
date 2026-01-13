<script>
  import WordleTile from "./WordleTile.svelte";

  export let guesses = [];
  export let currentGuess = "";
  export let currentRow = 0;
  export let letterStates = [];
  export let animatingRow = -1;
  export let gridSize = 5;
</script>

<div class="w-full grid grid-rows-5 gap-2 mt-12 px-4 wordle-grid">
  {#each Array(gridSize) as _, rowIndex}
    <div class="wordle-row w-full flex gap-2 justify-center">
      {#each Array(gridSize) as _, colIndex}
        {@const letter =
          rowIndex === currentRow
            ? currentGuess[colIndex] || ""
            : guesses[rowIndex]?.[colIndex] || ""}
        {@const state =
          // If this is the animating row, use letterStates directly
          rowIndex === animatingRow
            ? letterStates[rowIndex]?.[colIndex] || ""
            : rowIndex < currentRow
              ? letterStates[rowIndex]?.[colIndex] || ""
              : rowIndex === currentRow
                ? letterStates[rowIndex]?.[colIndex] || ""
                : ""}
        {@const shouldAnimate = rowIndex === animatingRow && state !== ""}

        <WordleTile
          {letter}
          {state}
          {shouldAnimate}
          colIndex={colIndex}
          rowIndex={rowIndex}
        />
      {/each}
    </div>
  {/each}
</div>

<style>
  .wordle-grid {
    perspective: 1000px;
    perspective-origin: center center;
  }

</style>
