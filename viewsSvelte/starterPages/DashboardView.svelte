<!-- viewsSvelte/starterPages/DashboardView.svelte -->
<script lang="ts">
  import Header from "../components/Header.svelte";
  import { auth } from "../context/auth.svelte";
</script>

<Header showLogout />
{#if auth.user}
  <main class="main">
    <p class="kicker">dashboard svelte</p>
    <h1 class="title">{auth.user.username}</h1>
    <p class="meta">{auth.user.email}</p>
  </main>
{/if}

<style>
  .main {
    padding: 4rem 1.5rem;
    max-width: 640px;
    margin: 0 auto;
  }
  .kicker {
    font-size: 0.75rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    margin-bottom: 0.75rem;
  }
  .title {
    font-size: 2rem;
    font-weight: 400;
    letter-spacing: -0.01em;
    margin-bottom: 0.5rem;
  }
  .meta {
    font-size: 0.9rem;
    border-top: 1px solid #000;
    padding-top: 0.75rem;
    margin-top: 1rem;
  }
</style>
