<!-- viewsVueJS/components/Header.vue -->
<script setup lang="ts">
import { useRouter } from "vue-router";
import { useAuth } from "../context/auth";

withDefaults(
  defineProps<{
    title?: string;
    showLogout?: boolean;
  }>(),
  { title: "DataEntryNodeJS", showLogout: false },
);

const router = useRouter();
const { logout, isAuthenticated } = useAuth();

async function handleLogout() {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } finally {
    logout();
    await router.replace("/login");
  }
}
</script>

<template>
  <header class="header">
    <div class="left">
      <RouterLink to="/" class="brand">{{ title }}</RouterLink>

      <nav v-if="isAuthenticated" class="nav">
        <RouterLink to="/dashboard" class="nav-link">dashboard</RouterLink>
        <RouterLink to="/data-entry-mongo" class="nav-link">
          mongo data entry
        </RouterLink>
        <RouterLink to="/data-entry-postgres" class="nav-link">
          postgres data entry
        </RouterLink>
      </nav>
    </div>

    <button v-if="showLogout" class="logout" @click="handleLogout">
      logout
    </button>
  </header>
</template>

<style scoped>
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
.nav-link.router-link-active {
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
</style>
