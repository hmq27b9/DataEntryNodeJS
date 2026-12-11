//viewsAngular/starterPages/dashboard.view.ts
import { Component, inject } from "@angular/core";
import { Header } from "../components/header";
import { AuthService } from "../context/auth.service";

@Component({
  selector: "app-dashboard-view",
  imports: [Header],
  template: `
    <app-header [showLogout]="true" />
    @if (auth.user(); as user) {
      <main class="main">
        <p class="kicker">dashboard angular</p>
        <h1 class="title">{{ user.username }}</h1>
        <p class="meta">{{ user.email }}</p>
      </main>
    }
  `,
  styles: `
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
  `,
})
export class DashboardView {
  protected readonly auth = inject(AuthService);
}
