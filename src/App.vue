<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>

<style>
/* Сбрасываем стандартные отступы браузера, чтобы шапка прилегала к краям экрана */

:root {
  --bg-page: #f9fafb;
  --bg-card: #ffffff;
  --bg-subtle: #f3f4f6;
  --bg-input: #ffffff;
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --border-color: #e5e7eb;
  --btn-bg: #111827;
  --btn-text: #ffffff;
}

[data-theme='dark'] {
  --bg-page: #111827;
  --bg-card: #1f2937;
  --bg-subtle: #374151;
  --bg-input: #111827;
  --text-primary: #f9fafb;
  --text-secondary: #9ca3af;
  --border-color: #374151;
  --btn-bg: #f9fafb;
  --btn-text: #111827;
}

body {
  margin: 0;
  padding: 0;
  background-color: var(--bg-page);
  color: var(--text-primary);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  transition: background-color 0.2s ease, color 0.2s ease;
}
</style>


