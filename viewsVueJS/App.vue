<!-- viewsVueJS/App.vue -->
<script setup lang="ts">
import { watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "./context/auth";

const { isAuthenticated, loading } = useAuth();
const route = useRoute();
const router = useRouter();

// If the session dies (logout, expired token on re-verify), leave protected pages.
watch(isAuthenticated, (authed) => {
  if (!authed && route.meta.requiresAuth) {
    void router.replace("/login");
  }
});
</script>

<template>
  <div v-if="loading" class="checking">checking…</div>
  <RouterView v-else />
</template>

<style scoped>
.checking {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
</style>
