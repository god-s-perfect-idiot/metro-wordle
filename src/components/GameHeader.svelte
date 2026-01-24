<script>
  export let gameState = "playing";
  export let todayWord = "";
</script>

<div class="flex">
  <span class="text-base font-[500] h-fit px-4 uppercase mt-2">wordle</span>
  {#if gameState === "won"}
    <div class="win-message">Congratulations! You won!</div>
  {:else if gameState === "lost"}
    <div class="lose-message">The word was: {todayWord}</div>
  {/if}
</div>

<style>
  .win-message {
    font-size: 1.5rem;
    color: #4caf50;
    margin-top: 1rem;
    font-weight: 400;
  }

  .lose-message {
    font-size: 1.5rem;
    color: #f44336;
    margin-top: 1rem;
    font-weight: 400;
  }
</style>




