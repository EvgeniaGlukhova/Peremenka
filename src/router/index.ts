import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import DashboardLayout from '../views/DashboardLayout.vue'
import AccountView from '../views/app/AccountView.vue'
import CalendarView from '../views/app/CalendarView.vue'
import ArticlesView from '../views/app/ArticlesView.vue'
import SettingsView from '../views/app/SettingsView.vue'
import { getAppData } from '../data/storage'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/app',
      component: DashboardLayout,
      redirect: '/app/account',
      children: [
        { path: 'account', name: 'account', component: AccountView },
        { path: 'calendar', name: 'calendar', component: CalendarView },
        { path: 'articles', name: 'articles', component: ArticlesView },
        { path: 'settings', name: 'settings', component: SettingsView },
      ],
    },
  ],
})

// Защита закрытой зоны: без регистрации (isRegistered === false) не пускаем в /app
router.beforeEach((to) => {
  const data = getAppData()
  if (to.meta.requiresAuth && !data.isRegistered) {
    return { path: '/' }
  }
})

export default router
