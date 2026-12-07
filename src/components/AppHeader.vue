<script setup lang="ts">
// Объявляем событие, которое сработает при нажатии на кнопку «Войти»
defineEmits<{
  (e: 'open-login'): void
}>()

// Примерные пункты навигации по секциям главной страницы
const navItems = [
  { label: 'О проекте', targetId: 'about' },
  { label: 'Направления', targetId: 'directions' },
  { label: 'Формат', targetId: 'format' },
]

// Функция плавной прокрутки к нужному блоку на текущей странице
const scrollToSection = (id: string) => {
  const element = document.getElementById(id)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <header class="app-header">
    <div class="header-container">
      <!-- Левая часть: горизонтальные кнопки навигации по странице -->
      <nav class="header-nav" aria-label="Навигация по странице">
        <button
          v-for="item in navItems"
          :key="item.targetId"
          type="button"
          class="nav-link"
          @click="scrollToSection(item.targetId)"
        >
          {{ item.label }}
        </button>
      </nav>

      <!-- Центральная часть: название сайта -->
      <a href="#" class="header-logo" @click.prevent="scrollToSection('top')">
        Переменка
      </a>

      <!-- Правая часть: кнопка входа -->
      <div class="header-actions">
        <button
          type="button"
          class="login-btn"
          @click="$emit('open-login')"
        >
          Войти
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: #ffffff;
  border-bottom: 1px solid #eaeaea;
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
}

/* Левое меню */
.header-nav {
  display: flex;
  align-items: center;
  gap: 24px;
  justify-self: start;
}

.nav-link {
  background: none;
  border: none;
  padding: 6px 0;
  font-size: 15px;
  font-weight: 500;
  color: #4b5563;
  cursor: pointer;
  transition: color 0.2s ease;
}

.nav-link:hover {
  color: #111827;
}

/* Логотип по центру */
.header-logo {
  justify-self: center;
  font-size: 22px;
  font-weight: 800;
  color: #111827;
  text-decoration: none;
  letter-spacing: -0.02em;
}

/* Кнопка входа справа */
.header-actions {
  justify-self: end;
}

.login-btn {
  padding: 10px 22px;
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  background-color: #111827;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.1s ease;
}

.login-btn:hover {
  background-color: #374151;
}

.login-btn:active {
  transform: scale(0.98);
}

/* Базовая адаптация под узкие экраны */
@media (max-width: 768px) {
  .header-container {
    grid-template-columns: auto auto;
    justify-content: space-between;
  }

  .header-nav {
    display: none; /* На мобильных обычно прячут в бургер-меню */
  }

  .header-logo {
    justify-self: start;
  }
}
</style>
