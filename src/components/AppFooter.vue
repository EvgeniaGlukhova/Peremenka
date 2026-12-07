<script setup lang="ts">
const currentYear = 2026
</script>

<template>
  <footer class="app-footer">
    <div class="footer-container">
      <!-- Левая часть -->
      <div class="footer-left">
        Проект «Переменка»
      </div>

      <!-- Центральная часть: иконки соцсетей / связи -->
      <div class="footer-socials" aria-label="Социальные сети и контакты">
        <a href="#" class="social-icon" title="Почта" @click.prevent></a>
        <a href="#" class="social-icon" title="Мессенджер" @click.prevent></a>
        <a href="#" class="social-icon" title="Соцсеть" @click.prevent></a>
      </div>

      <!-- Правая часть -->
      <div class="footer-right">
        © {{ currentYear }} Переменка
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  margin-top: 40px;
  padding: 0 24px 32px;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding-top: 24px;
  border-top: 1px solid #d1d5db;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: #6b7280;
}

.footer-left {
  justify-self: start;
}

.footer-socials {
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 12px;
}

.social-icon {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  color: #374151;
  text-decoration: none;
  font-size: 14px;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.social-icon:hover {
  background-color: #f3f4f6;
  border-color: #111827;
}

.footer-right {
  justify-self: end;
}

@media (max-width: 640px) {
  .footer-container {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .footer-left,
  .footer-socials,
  .footer-right {
    justify-self: center;
  }
}
</style>