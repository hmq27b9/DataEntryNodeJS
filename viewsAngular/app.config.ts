//viewsAngular/app.config.ts
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from "@angular/core";
import { provideRouter } from "@angular/router";
import { routes } from "./app.routes";
import { AuthService } from "./context/auth.service";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Kicks off the initial session check + periodic re-verify (doesn't block bootstrap).
    provideAppInitializer(() => {
      inject(AuthService).init();
    }),
  ],
};
