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

            <!-- Центральная часть: название сайта + колокольчик -->
      <a href="#" class="header-logo" @click.prevent="scrollToSection('top')">
        <span>переменка</span>
        <img src="@/assets/images/bell.png" alt="" class="logo-bell" />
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
  background-color: #2c7b96;
  box-shadow: 0 4px 16px rgba(44, 123, 150, 0.2);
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

.header-nav {
  display: flex;
  align-items: center;
  gap: 20px;
  justify-self: start;
}

.nav-link {
  background: none;
  border: none;
  padding: 6px 12px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.16);
  color: #faf19e;
}

.header-logo {
  justify-self: center;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 26px;
  font-weight: 900;
  color: #faf19e;
  text-decoration: none;
  letter-spacing: 0.02em;
}

.logo-bell {
  width: 26px;
  height: 26px;
  object-fit: contain;
}


.header-actions {
  justify-self: end;
}

.login-btn {
  padding: 10px 24px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(230, 72, 125, 0.35);
  transition: transform 0.15s ease, background-color 0.2s ease;
}

.login-btn:hover {
  background-color: #d6386d;
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .header-container {
    grid-template-columns: auto auto;
    justify-content: space-between;
  }

  .header-nav {
    display: none;
  }

  .header-logo {
    justify-self: start;
  }
}
</style>
