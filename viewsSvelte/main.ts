//viewsSvelte/main.ts
import { mount } from "svelte";
import App from "./App.svelte";
import { auth } from "./context/auth.svelte";
import { router } from "./router.svelte";
import "./style.css";

auth.init();
router.init();

mount(App, { target: document.getElementById("app")! });
