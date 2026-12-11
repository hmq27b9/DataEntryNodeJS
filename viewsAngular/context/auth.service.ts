//viewsAngular/context/auth.service.ts
import { Injectable, computed, signal } from "@angular/core";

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

@Injectable({ providedIn: "root" })
export class AuthService {
  readonly token = signal<string | null>(localStorage.getItem("token"));
  readonly user = signal<AuthUser | null>(readUser());
  // Only block rendering when we have a token but NO cached user to show.
  readonly loading = signal<boolean>(!!this.token() && !this.user());
  readonly isAuthenticated = computed(() => !!this.token() && !!this.user());

  private readyPromise: Promise<void> = Promise.resolve();
  private intervalId: number | undefined;

  /** Call once at startup: verifies the stored session and starts periodic re-verify. */
  init(): void {
    if (!this.token()) {
      this.loading.set(false);
      return;
    }

    const check = this.refresh().then(() => this.loading.set(false));
    // With a cached user, don't block navigation on the network round-trip.
    this.readyPromise = this.loading() ? check : Promise.resolve();

    this.intervalId = window.setInterval(() => {
      if (this.token()) void this.refresh();
    }, VERIFY_INTERVAL);
  }

  /** Resolves once the initial session check is done (route guards await this). */
  ready(): Promise<void> {
    return this.readyPromise;
  }

  async refresh(): Promise<boolean> {
    const currentToken = localStorage.getItem("token");
    if (!currentToken) {
      this.clearAuth();
      return false;
    }

    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (!res.ok) {
        this.clearAuth();
        return false;
      }

      const data = (await res.json()) as { user?: AuthUser };
      if (!data.user) {
        this.clearAuth();
        return false;
      }

      this.token.set(currentToken);
      this.user.set(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
      return true;
    } catch {
      this.clearAuth();
      return false;
    }
  }

  login(newToken: string, newUser: AuthUser): void {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    this.token.set(newToken);
    this.user.set(newUser);
  }

  logout(): void {
    this.clearAuth();
  }

  private clearAuth(): void {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    this.token.set(null);
    this.user.set(null);
  }
}
