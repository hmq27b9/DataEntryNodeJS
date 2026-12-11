<!-- viewsSvelte/starterPages/LoginView.svelte -->
<script lang="ts">
  import Header from "../components/Header.svelte";
  import { auth, type AuthUser } from "../context/auth.svelte";
  import { router } from "../router.svelte";

  interface AuthResponse {
    user?: AuthUser;
    token?: string;
    error?: string;
  }

  let email = $state("");
  let password = $state("");
  let error = $state("");
  let loading = $state(false);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    error = "";
    loading = true;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data: AuthResponse = await res.json();
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || "Login failed");
      }

      auth.login(data.token, data.user);
      await router.navigate("/dashboard", { replace: true });
    } catch (err) {
      error = err instanceof Error ? err.message : "Unknown error";
    } finally {
      loading = false;
    }
  }
</script>

<Header />
<main class="main">
  <form class="form" onsubmit={handleSubmit}>
    <h1 class="title">Sign in</h1>

    <label class="label">
      email
      <input
        class="input"
        type="email"
        name="email"
        bind:value={email}
        autocomplete="username"
        required
      />
    </label>

    <label class="label">
      password
      <input
        class="input"
        type="password"
        name="password"
        bind:value={password}
        autocomplete="current-password"
        required
      />
    </label>

    {#if error}
      <p class="error">{error}</p>
    {/if}

    <button class="button" type="submit" disabled={loading}>
      {loading ? "..." : "continue"}
    </button>
  </form>
</main>

<style>
  .main {
    min-height: calc(100vh - 57px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
  }
  .form {
    width: 100%;
    max-width: 320px;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
  .title {
    font-size: 1.25rem;
    font-weight: 400;
    letter-spacing: 0.02em;
    margin-bottom: 0.5rem;
  }
  .label {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .input {
    padding: 0.6rem 0;
    border: none;
    border-bottom: 1px solid #000;
    background: transparent;
    font-size: 0.95rem;
  }
  .button {
    margin-top: 0.5rem;
    padding: 0.75rem 1rem;
    background: #000;
    color: #fff;
    border: 1px solid #000;
    font-size: 0.85rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
  }
  .error {
    font-size: 0.8rem;
    border-left: 2px solid #000;
    padding-left: 0.75rem;
  }
</style>
