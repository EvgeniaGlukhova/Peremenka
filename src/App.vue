<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>

<style>
@import url('https://googleapis.com');

:root {
  /* Фирменная палитра с мудборда «Переменка» */
  --brand-teal: #2c7b96;
  --brand-yellow: #faf19e;
  --brand-sky: #dce9fe;
  --brand-blush: #f4b8bd;
  --brand-pink: #e6487d;

  --bg-page: #f9f8f4;
  --bg-card: #ffffff;
  --bg-subtle: #f1efe9;
  --bg-input: #ffffff;
  --text-primary: #1a2b34;
  --text-secondary: #4e616b;
  --border-color: #e2dfd7;
  --btn-bg: #e6487d;
  --btn-text: #ffffff;
}

[data-theme='dark'] {
  --bg-page: #131c21;
  --bg-card: #1b2830;
  --bg-subtle: #243540;
  --bg-input: #131c21;
  --text-primary: #f9f8f4;
  --text-secondary: #a5b6c0;
  --border-color: #2f4350;
  --btn-bg: #e6487d;
  --btn-text: #ffffff;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  background-color: var(--bg-page);
  color: var(--text-primary);
  font-family: 'Open Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  transition: background-color 0.25s ease, color 0.25s ease;
}

h1, h2, h3, .header-logo, .brand-name {
  font-family: 'Nunito', 'Open Sans', sans-serif;
}
</style>
