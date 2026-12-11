<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import {
  User,
  Calendar,
  BookOpen,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'
import { getAppData, updateAppData } from '@/data/storage'

// Прямой импорт стикеров из src/assets/images/
import imgStarSticker from '@/assets/images/gray star sticker.png'
import imgCloudSticker from '@/assets/images/cloud sticker.png'

const router = useRouter()
const isSidebarCollapsed = ref(false)
const currentStage = ref(getAppData().burnoutStage)

// Применяем сохранённую тему при входе в приложение
onMounted(() => {
  const savedTheme = localStorage.getItem('peremenka_theme')
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
  }
})

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const handleLogout = () => {
  updateAppData({ isRegistered: false })
  router.push('/')
}
</script>

<template>
  <div class="app-shell">
    <!-- Фиксированное по высоте экрана левое меню -->
    <aside class="sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <div class="sidebar-top">
        <RouterLink v-if="!isSidebarCollapsed" to="/" class="brand-name">
          Переменка
        </RouterLink>

        <button
          type="button"
          class="collapse-btn"
          :title="isSidebarCollapsed ? 'Развернуть меню' : 'Свернуть меню'"
          @click="toggleSidebar"
        >
          <ChevronRight v-if="isSidebarCollapsed" :size="18" />
          <ChevronLeft v-else :size="18" />
        </button>
      </div>

      <!-- 4 основные вкладки -->
      <nav class="sidebar-nav">
        <RouterLink to="/app/account" class="nav-item" title="Аккаунт">
          <User :size="18" />
          <span v-if="!isSidebarCollapsed">Аккаунт</span>
          <span v-if="!isSidebarCollapsed && currentStage > 0" class="stage-pill">
            Стадия {{ currentStage }}
          </span>
        </RouterLink>

        <RouterLink to="/app/calendar" class="nav-item" title="Календарь">
          <Calendar :size="18" />
          <span v-if="!isSidebarCollapsed">Календарь</span>
        </RouterLink>

        <RouterLink to="/app/articles" class="nav-item" title="Статьи">
          <BookOpen :size="18" />
          <span v-if="!isSidebarCollapsed">Статьи</span>
        </RouterLink>

        <RouterLink to="/app/settings" class="nav-item" title="Настройки">
          <Settings :size="18" />
          <span v-if="!isSidebarCollapsed">Настройки</span>
        </RouterLink>
      </nav>

      <!-- Декоративные стикеры (всегда закреплены над кнопкой Выход) -->
      <div v-if="!isSidebarCollapsed" class="sidebar-stickers" aria-hidden="true">
        <img :src="imgStarSticker" class="side-star" alt="" />
        <img :src="imgCloudSticker" class="side-cloud" alt="" />
      </div>

      <!-- Кнопка выхода (всегда закреплена в самом низу окна) -->
      <div class="sidebar-bottom">
        <button type="button" class="logout-btn" title="Выйти из аккаунта" @click="handleLogout">
          <LogOut :size="18" />
          <span v-if="!isSidebarCollapsed">Выход</span>
        </button>
      </div>
    </aside>

    <!-- Правая рабочая область -->
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg-page, #f9f8f4);
  color: var(--text-primary, #1a2b34);
}

/* --- Тёплое кремово-голубое боковое меню, закреплённое по высоте экрана --- */
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  width: 250px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  background: linear-gradient(180deg, #f3f7fe 0%, #fcfaf3 55%, #fdf3f5 100%);
  border-right: 1.5px solid #dce9fe;
  box-sizing: border-box;
  overflow: hidden;
  transition: width 0.25s ease, padding 0.25s ease;
}

.sidebar.collapsed {
  width: 78px;
  padding: 24px 12px;
}

.sidebar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
  padding: 0 8px;
}

.brand-name {
  font-size: 23px;
  font-weight: 900;
  color: #2c7b96;
  text-decoration: none;
  letter-spacing: -0.02em;
}

.collapse-btn {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 1px solid #dce9fe;
  border-radius: 50%;
  color: #2c7b96;
  cursor: pointer;
}

.collapse-btn:hover {
  background-color: #dce9fe;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  color: #4e616b;
  text-decoration: none;
  border: 1.5px solid transparent;
  transition: all 0.15s ease;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.8);
  color: #1a2b34;
}

/* Активная вкладка */
.nav-item.router-link-active {
  background-color: #dce9fe;
  color: #2c7b96;
  border-color: #2c7b96;
  box-shadow: 0 4px 12px rgba(44, 123, 150, 0.1);
}

.stage-pill {
  margin-left: auto;
  padding: 2px 9px;
  font-size: 11px;
  font-weight: 800;
  color: #1a2b34;
  background-color: #faf19e;
  border-radius: 999px;
}

/* Декоративные стикеры над кнопкой Выход */
.sidebar-stickers {
  margin-top: auto;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  pointer-events: none;
}

.side-star {
  width: 24px;
  height: 24px;
  align-self: flex-end;
  object-fit: contain;
}

.side-cloud {
  width: 58px;
  height: 58px;
  align-self: center;
  object-fit: contain;
}

.sidebar-bottom {
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px solid rgba(44, 123, 150, 0.14);
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  background-color: rgba(255, 255, 255, 0.65);
  border: 1px solid transparent;
  border-radius: 999px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: #4e616b;
  cursor: pointer;
}

.logout-btn:hover {
  background-color: #fce8ea;
  border-color: #f4b8bd;
  color: #e6487d;
}

.app-main {
  flex: 1;
  min-width: 0;
  padding: 32px 36px;
}

@media (max-width: 768px) {
  .app-shell {
    flex-direction: column;
  }

  .sidebar {
    position: static;
    height: auto;
    width: 100%;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-right: none;
    border-bottom: 1.5px solid #dce9fe;
  }

  .sidebar-top,
  .sidebar-stickers,
  .sidebar-bottom {
    margin: 0;
    padding: 0;
    border: none;
  }

  .sidebar-stickers,
  .collapse-btn {
    display: none;
  }

  .sidebar-nav {
    flex-direction: row;
    gap: 4px;
  }

  .nav-item span {
    display: none;
  }

  .app-main {
    padding: 20px 16px;
  }
}
</style>
