<script setup lang="ts">
import { ref } from 'vue'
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

const router = useRouter()
import { getAppData } from '@/data/storage'

const currentStage = ref(getAppData().burnoutStage)
const imgStarSticker = new URL('../assets/images/gray star sticker.png', import.meta.url).href
const imgCloudSticker = new URL('../assets/images/cloud sticker.png', import.meta.url).href


// Состояние бокового меню (открыто / свёрнуто)
const isSidebarCollapsed = ref(false)

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

// Выход на главную страницу лендинга
const handleLogout = () => {
  router.push('/')
}
</script>

<template>
  <div class="app-shell">
    <!-- ЛЕВОЕ БОКОВОЕ МЕНЮ -->
    <aside class="sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <!-- Верх сайдбара: название и кнопка сворачивания -->
      <div class="sidebar-top">
        <span v-if="!isSidebarCollapsed" class="brand-name">Переменка</span>
        <button
          type="button"
          class="collapse-btn"
          :title="isSidebarCollapsed ? 'Развернуть меню' : 'Свернуть меню'"
          @click="toggleSidebar"
        >
          <ChevronLeft v-if="!isSidebarCollapsed" :size="18" />
          <ChevronRight v-else :size="18" />
        </button>
      </div>

      <!-- 5 вкладок навигации -->
      <nav class="sidebar-nav" aria-label="Меню приложения">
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

            <div v-if="!isSidebarCollapsed" class="sidebar-stickers" aria-hidden="true">
        <img :src="imgStarSticker" class="side-star" alt="" />
        <img :src="imgCloudSticker" class="side-cloud" alt="" />
      </div>

      <!-- Низ сайдбара: кнопка выхода -->
      <div class="sidebar-bottom">
        <button type="button" class="logout-btn" title="Выход" @click="handleLogout">
          <LogOut :size="18" />
          <span v-if="!isSidebarCollapsed">Выход</span>
        </button>
      </div>
    </aside>

    <!-- ПРАВАЯ ОБЛАСТЬ КОНТЕНТА -->
    <main class="workspace-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  background-color: #f9fafb;
}

.sidebar {
  width: 250px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  background-color: #ffffff;
  border-right: 1px solid #e5e7eb;
  transition: width 0.25s ease;
}

.sidebar.collapsed {
  width: 76px;
  padding: 24px 12px;
}

.sidebar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
  padding: 0 8px;
}

.sidebar.collapsed .sidebar-top {
  justify-content: center;
  padding: 0;
}

.brand-name {
  font-size: 20px;
  font-weight: 800;
  color: #111827;
}

.collapse-btn {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 50%;
  color: #374151;
  cursor: pointer;
}

.collapse-btn:hover {
  background-color: #e5e7eb;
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
  padding: 11px 16px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 500;
  color: #4b5563;
  text-decoration: none;
  border: 1px solid transparent;
  transition: all 0.2s ease;
}

.sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 11px;
}

.nav-item:hover {
  background-color: #f3f4f6;
  color: #111827;
}

.nav-item.router-link-active {
  background-color: #f3f4f6;
  color: #111827;
  font-weight: 600;
  border-color: #111827;
}

.sidebar-bottom {
  margin-top: auto;
  padding-top: 24px;
  border-top: 1px solid #f3f4f6;
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 16px;
  background: none;
  border: none;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 500;
  color: #4b5563;
  cursor: pointer;
}

.sidebar.collapsed .logout-btn {
  justify-content: center;
  padding: 11px;
}

.logout-btn:hover {
  background-color: #fee2e2;
  color: #dc2626;
}

.workspace-content {
  flex: 1;
  padding: 32px 40px;
}

.nav-item.router-link-active {
  background-color: #dce9fe;
  color: #1a2b34;
  font-weight: 700;
  border-color: #b8d3fc;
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

.sidebar-stickers {
  margin-top: auto;
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  pointer-events: none;
}

.side-star {
  width: 24px;
  height: 24px;
  align-self: flex-end;
  object-fit: contain;
}

.side-cloud {
  width: 64px;
  height: 64px;
  align-self: center;
  object-fit: contain;
}

.sidebar-bottom {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color, #e2dfd7);
}

</style>
