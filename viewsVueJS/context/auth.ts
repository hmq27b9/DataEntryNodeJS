//viewsVueJS/context/auth.ts
import { computed, ref } from "vue";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  created_at?: string;
}

const VERIFY_INTERVAL = 5 * 60 * 1000; // 5 minutes

function readUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

// Module-level state: shared by every component that calls useAuth().
const token = ref<string | null>(localStorage.getItem("token"));
const user = ref<AuthUser | null>(readUser());
// Only block rendering when we have a token but NO cached user to show.
const loading = ref<boolean>(!!token.value && !user.value);
const isAuthenticated = computed(() => !!token.value && !!user.value);

let readyPromise: Promise<void> = Promise.resolve();
let intervalId: number | undefined;

function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  token.value = null;
  user.value = null;
}

async function refresh(): Promise<boolean> {
  const currentToken = localStorage.getItem("token");
  if (!currentToken) {
    clearAuth();
    return false;
  }

  try {
    const res = await fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${currentToken}` },
    });
    if (!res.ok) {
      clearAuth();
      return false;
    }

    const data = (await res.json()) as { user?: AuthUser };
    if (!data.user) {
      clearAuth();
      return false;
    }

    token.value = currentToken;
    user.value = data.user;
    localStorage.setItem("user", JSON.stringify(data.user));
    return true;
  } catch {
    clearAuth();
    return false;
  }
}

function login(newToken: string, newUser: AuthUser) {
  localStorage.setItem("token", newToken);
  localStorage.setItem("user", JSON.stringify(newUser));
  token.value = newToken;
  user.value = newUser;
}

function logout() {
  clearAuth();
}

/** Call once at startup: verifies the stored session and starts periodic re-verify. */
export function initAuth(): void {
  if (token.value) {
    readyPromise = refresh().then(() => {
      loading.value = false;
    });
    intervalId = window.setInterval(() => {
      if (token.value) void refresh();
    }, VERIFY_INTERVAL);
  } else {
    loading.value = false;
  }
  // With a cached user, don't block navigation on the network round-trip.
  if (!loading.value) readyPromise = Promise.resolve();
}

/** Resolves once the initial session check is done (router guard awaits this). */
export function authReady(): Promise<void> {
  return readyPromise;
}

export function stopAuthPolling(): void {
  if (intervalId !== undefined) window.clearInterval(intervalId);
}

export function useAuth() {
  return { user, token, loading, isAuthenticated, login, logout, refresh };
}
