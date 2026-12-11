//viewsSvelte/router.svelte.ts
import type { Component } from "svelte";
import { auth } from "./context/auth.svelte";
import LoginView from "./starterPages/LoginView.svelte";
import DashboardView from "./starterPages/DashboardView.svelte";
import DataEntryMongoView from "./dataEntryMongoPages/DataEntryMongoView.svelte";
import DataEntryPostgresView from "./dataEntryPostgresPages/DataEntryPostgresView.svelte";

interface Route {
  path: string;
  component: Component;
  requiresAuth?: boolean;
  guestOnly?: boolean;
}

export const routes: Route[] = [
  { path: "/login", component: LoginView, guestOnly: true },
  { path: "/dashboard", component: DashboardView, requiresAuth: true },
  { path: "/data-entry-mongo", component: DataEntryMongoView, requiresAuth: true },
  {
    path: "/data-entry-postgres",
    component: DataEntryPostgresView,
    requiresAuth: true,
  },
];

class Router {
  path = $state("");
  ready = $state(false);
  current = $derived(routes.find((r) => r.path === this.path) ?? null);

  /** Resolve the first URL (after the session check) and listen for back/forward. */
  async init(): Promise<void> {
    window.addEventListener("popstate", () => {
      void this.navigate(window.location.pathname, { replace: true, skipPush: true });
    });
    await this.navigate(window.location.pathname, { replace: true });
    this.ready = true;
  }

  async navigate(
    to: string,
    opts: { replace?: boolean; skipPush?: boolean } = {},
  ): Promise<void> {
    await auth.ready();
    const target = this.#resolve(to);

    const current = window.location.pathname;
    if (opts.skipPush) {
      // Back/forward already changed the URL; only fix it if a guard redirected.
      if (target !== current) window.history.replaceState(null, "", target);
    } else if (opts.replace) {
      window.history.replaceState(null, "", target);
    } else if (target !== current) {
      window.history.pushState(null, "", target);
    }
    this.path = target;
  }

  // Applies redirects and guards, like the route tables in the other frontends.
  #resolve(to: string): string {
    if (to === "/") to = "/dashboard";
    const route = routes.find((r) => r.path === to);
    if (!route) return this.#resolve("/");
    if (route.requiresAuth && !auth.isAuthenticated) return "/login";
    if (route.guestOnly && auth.isAuthenticated) return "/dashboard";
    return to;
  }

  /** onclick handler for <a href="/..."> so links navigate without a page reload. */
  link = (e: MouseEvent & { currentTarget: HTMLAnchorElement }): void => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    void this.navigate(e.currentTarget.getAttribute("href") ?? "/");
  };
}

export const router = new Router();
