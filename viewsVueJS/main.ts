//viewsVueJS/main.ts
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { initAuth } from "./context/auth";
import "./style.css";

initAuth();
createApp(App).use(router).mount("#app");
