//viewsAngular/app.routes.ts
import { Routes } from "@angular/router";
import { authGuard, guestGuard } from "./guards/auth.guard";
import { LoginView } from "./starterPages/login.view";
import { DashboardView } from "./starterPages/dashboard.view";
import { DataEntryMongoView } from "./dataEntryMongoPages/data-entry-mongo.view";
import { DataEntryPostgresView } from "./dataEntryPostgresPages/data-entry-postgres.view";

export const routes: Routes = [
  { path: "login", component: LoginView, canActivate: [guestGuard] },
  { path: "dashboard", component: DashboardView, canActivate: [authGuard] },
  {
    path: "data-entry-mongo",
    component: DataEntryMongoView,
    canActivate: [authGuard],
  },
  {
    path: "data-entry-postgres",
    component: DataEntryPostgresView,
    canActivate: [authGuard],
  },
  { path: "", pathMatch: "full", redirectTo: "dashboard" }, // guard bounces to /login if needed
  { path: "**", redirectTo: "" },
];
