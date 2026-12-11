<!-- viewsSvelte/App.svelte -->
<script lang="ts">
  import { auth } from "./context/auth.svelte";
  import { router } from "./router.svelte";

  const Current = $derived(router.current?.component);

  // If the session dies (logout, expired token on re-verify), leave protected pages.
  $effect(() => {
    if (
      router.ready &&
      !auth.loading &&
      !auth.isAuthenticated &&
      router.current?.requiresAuth
    ) {
      void router.navigate("/login", { replace: true });
    }
  });
</script>

{#if auth.loading || !router.ready}
  <div class="checking">checking…</div>
{:else if Current}
  <Current />
{/if}

<style>
  .checking {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
</style>
