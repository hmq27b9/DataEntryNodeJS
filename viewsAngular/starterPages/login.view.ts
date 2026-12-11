//viewsAngular/starterPages/login.view.ts
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { Header } from "../components/header";
import { AuthService, AuthUser } from "../context/auth.service";

interface AuthResponse {
  user?: AuthUser;
  token?: string;
  error?: string;
}

@Component({
  selector: "app-login-view",
  imports: [FormsModule, Header],
  template: `
    <app-header />
    <main class="main">
      <form class="form" (ngSubmit)="handleSubmit()">
        <h1 class="title">Sign in</h1>

        <label class="label">
          email
          <input
            class="input"
            type="email"
            name="email"
            [(ngModel)]="email"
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
            [(ngModel)]="password"
            autocomplete="current-password"
            required
          />
        </label>

        @if (error()) {
          <p class="error">{{ error() }}</p>
        }

        <button class="button" type="submit" [disabled]="loading()">
          {{ loading() ? "..." : "continue" }}
        </button>
      </form>
    </main>
  `,
  styles: `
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
  `,
})
export class LoginView {
  email = "";
  password = "";
  readonly error = signal("");
  readonly loading = signal(false);

  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  async handleSubmit(): Promise<void> {
    this.error.set("");
    this.loading.set(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: this.email, password: this.password }),
      });

      const data: AuthResponse = await res.json();
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || "Login failed");
      }

      this.auth.login(data.token, data.user);
      await this.router.navigateByUrl("/dashboard", { replaceUrl: true });
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : "Unknown error");
    } finally {
      this.loading.set(false);
    }
  }
}
