//viewsAngular/app.ts
import { Component, effect, inject, untracked } from "@angular/core";
import { Router, RouterOutlet } from "@angular/router";
import { AuthService } from "./context/auth.service";

@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  template: `
    @if (auth.loading()) {
      <div class="checking">checking…</div>
    } @else {
      <router-outlet />
    }
  `,
  styles: `
    .checking {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
  `,
})
export class App {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    // If the session dies (logout, expired token on re-verify), leave protected pages.
    effect(() => {
      const authed = this.auth.isAuthenticated();
      const loading = this.auth.loading();
      if (!authed && !loading) {
        untracked(() => {
          if (!this.router.url.startsWith("/login")) {
            void this.router.navigateByUrl("/login");
          }
        });
      }
    });
  }
}
