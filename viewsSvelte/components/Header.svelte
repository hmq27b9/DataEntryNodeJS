<!-- viewsSvelte/components/Header.svelte -->
<script lang="ts">
  import { auth } from "../context/auth.svelte";
  import { router } from "../router.svelte";

  let {
    title = "DataEntryNodeJS",
    showLogout = false,
  }: { title?: string; showLogout?: boolean } = $props();

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      auth.logout();
      await router.navigate("/login", { replace: true });
    }
  }
</script>

<header class="header">
  <div class="left">
    <a href="/" class="brand" onclick={router.link}>{title}</a>

    {#if auth.isAuthenticated}
      <nav class="nav">
        <a
          href="/dashboard"
          class="nav-link"
          class:active={router.path === "/dashboard"}
          onclick={router.link}>dashboard</a
        >
        <a
          href="/data-entry-mongo"
          class="nav-link"
          class:active={router.path === "/data-entry-mongo"}
          onclick={router.link}>mongo data entry</a
        >
        <a
          href="/data-entry-postgres"
          class="nav-link"
          class:active={router.path === "/data-entry-postgres"}
          onclick={router.link}>postgres data entry</a
        >
      </nav>
    {/if}
  </div>

  {#if showLogout}
    <button class="logout" onclick={handleLogout}>logout</button>
  {/if}
</header>

<style>
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.5rem;
    border-bottom: 1px solid #000;
    font-size: 0.85rem;
    letter-spacing: 0.02em;
  }
  .left {
    display: flex;
    align-items: center;
    gap: 2rem;
  }
  .brand {
    color: #000;
    text-decoration: none;
    font-weight: 500;
  }
  .nav {
    display: flex;
    gap: 1.25rem;
  }
  .nav-link {
    color: #000;
    text-decoration: none;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    opacity: 0.6;
  }
  .nav-link.active {
    opacity: 1;
  }
  .logout {
    background: transparent;
    border: 1px solid #000;
    padding: 0.35rem 0.75rem;
    font-size: 0.75rem;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    cursor: pointer;
  }
</style>
