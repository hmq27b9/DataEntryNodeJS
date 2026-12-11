//viewsAngular/components/header.ts
import { Component, inject, input } from "@angular/core";
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { AuthService } from "../context/auth.service";

@Component({
  selector: "app-header",
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <div class="left">
        <a routerLink="/" class="brand">{{ title() }}</a>

        @if (auth.isAuthenticated()) {
          <nav class="nav">
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
              dashboard
            </a>
            <a
              routerLink="/data-entry-mongo"
              routerLinkActive="active"
              class="nav-link"
            >
              mongo data entry
            </a>
            <a
              routerLink="/data-entry-postgres"
              routerLinkActive="active"
              class="nav-link"
            >
              postgres data entry
            </a>
          </nav>
        }
      </div>

      @if (showLogout()) {
        <button class="logout" (click)="handleLogout()">logout</button>
      }
    </header>
  `,
  styles: `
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
  `,
})
export class Header {
  readonly title = input("DataEntryNodeJS");
  readonly showLogout = input(false);

  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async handleLogout(): Promise<void> {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      this.auth.logout();
      await this.router.navigateByUrl("/login", { replaceUrl: true });
    }
  }
}
