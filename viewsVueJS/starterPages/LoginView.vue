<!-- viewsVueJS/starterPages/LoginView.vue -->
<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import Header from "../components/Header.vue";
import { type AuthUser, useAuth } from "../context/auth";

interface AuthResponse {
  user?: AuthUser;
  token?: string;
  error?: string;
}

const form = reactive({ email: "", password: "" });
const error = ref("");
const loading = ref(false);
const router = useRouter();
const { login } = useAuth();

async function handleSubmit() {
  error.value = "";
  loading.value = true;

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });

    const data: AuthResponse = await res.json();
    if (!res.ok || !data.token || !data.user) {
      throw new Error(data.error || "Login failed");
    }

    login(data.token, data.user);
    await router.replace("/dashboard");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unknown error";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Header />
  <main class="main">
    <form class="form" @submit.prevent="handleSubmit">
      <h1 class="title">Sign in</h1>

      <label class="label">
        email
        <input
          v-model="form.email"
          class="input"
          type="email"
          name="email"
          autocomplete="username"
          required
        />
      </label>

      <label class="label">
        password
        <input
          v-model="form.password"
          class="input"
          type="password"
          name="password"
          autocomplete="current-password"
          required
        />
      </label>

      <p v-if="error" class="error">{{ error }}</p>

      <button class="button" type="submit" :disabled="loading">
        {{ loading ? "..." : "continue" }}
      </button>
    </form>
  </main>
</template>

<style scoped>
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
