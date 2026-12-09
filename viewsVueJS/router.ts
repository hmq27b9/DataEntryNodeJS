//viewsVueJS/router.ts
import { createRouter, createWebHistory } from "vue-router";
import { authReady, useAuth } from "./context/auth";
import LoginView from "./starterPages/LoginView.vue";
import DashboardView from "./starterPages/DashboardView.vue";
import DataEntryMongoView from "./dataEntryMongoPages/DataEntryMongoView.vue";
import DataEntryPostgresView from "./dataEntryPostgresPages/DataEntryPostgresView.vue";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    guestOnly?: boolean;
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: LoginView, meta: { guestOnly: true } },
    {
      path: "/dashboard",
      component: DashboardView,
      meta: { requiresAuth: true },
    },
    {
      path: "/data-entry-mongo",
      component: DataEntryMongoView,
      meta: { requiresAuth: true },
    },
    {
      path: "/data-entry-postgres",
      component: DataEntryPostgresView,
      meta: { requiresAuth: true },
    },
    { path: "/", redirect: "/dashboard" }, // guard bounces to /login if needed
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});

router.beforeEach(async (to) => {
  await authReady();
  const { isAuthenticated } = useAuth();
  if (to.meta.requiresAuth && !isAuthenticated.value) return "/login";
  if (to.meta.guestOnly && isAuthenticated.value) return "/dashboard";
});

export default router;
