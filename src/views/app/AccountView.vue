<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Award,
  BookOpen,
  Calendar,
  Heart,
  Sparkles,
  Check,
  ArrowUpRight,
  Image as ImageIcon
} from 'lucide-vue-next'
import type { DayEntry } from '@/components/modals/DayDiaryModal.vue'

const router = useRouter()

// 1. Данные пользователя из Настроек (localStorage)
const userName = ref(localStorage.getItem('peremenka_name') || 'Евгения')
const userLocation = ref(localStorage.getItem('peremenka_location') || '')
const userBio = ref(localStorage.getItem('peremenka_bio') || 'Исследую платформу Переменка и слежу за балансом дня.')
const avatarUrl = ref(localStorage.getItem('peremenka_avatar') || '')

// 2. Данные из Календаря-дневника
const diaryEntries = ref<Record<string, DayEntry>>(
  JSON.parse(localStorage.getItem('peremenka_diary') || '{}')
)

// 3. Данные Избранного из Статьей
const favoriteIds = ref<number[]>(
  JSON.parse(localStorage.getItem('peremenka_favorites') || '[]')
)

// Справочник настроений (совпадает с Календарём)
const moodsList = [
  { id: 'great', label: 'Отлично', color: '#4ade80' },
  { id: 'calm', label: 'Спокойно', color: '#60a5fa' },
  { id: 'normal', label: 'Нормально', color: '#facc15' },
  { id: 'tired', label: 'Усталость', color: '#fb923c' },
  { id: 'sad', label: 'Грустно', color: '#a78bfa' }
]

// Ключ сегодняшней даты YYYY-MM-DD
const today = new Date()
const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

// Текущее выбранное чувство на круговой диаграмме (берётся из сегодняшнего дня календаря или по умолчанию)
const selectedMoodId = ref<string>(
  diaryEntries.value[todayKey]?.moodId || 'great'
)
const moodSavedToast = ref(false)

const activeMoodObj = computed(() => {
  return moodsList.find((m) => m.id === selectedMoodId.value) || moodsList[0]!
})

// Сохранить настроение прямо с круговой диаграммы в Календарь
const saveTodayMood = () => {
  const existingNote = diaryEntries.value[todayKey]?.note || ''
  diaryEntries.value[todayKey] = {
    dateKey: todayKey,
    moodId: selectedMoodId.value,
    note: existingNote
  }
  localStorage.setItem('peremenka_diary', JSON.stringify(diaryEntries.value))
  moodSavedToast.value = true
  setTimeout(() => {
    moodSavedToast.value = false
  }, 2000)
}

// Статистика чувств из всех записей календаря для круговой диаграммы
const moodStats = computed(() => {
  const entries = Object.values(diaryEntries.value)
  const total = entries.length

  if (total === 0) {
    // Если в календаре ещё нет записей — показываем равномерный базовый круг
    return moodsList.map((m) => ({ ...m, count: 0, percent: 20 }))
  }

  return moodsList.map((m) => {
    const count = entries.filter((e) => e.moodId === m.id).length
    const percent = Math.round((count / total) * 100)
    return { ...m, count, percent }
  })
})

// CSS conic-gradient для круговой диаграммы чувств
const donutChartStyle = computed(() => {
  const entriesCount = Object.keys(diaryEntries.value).length
  if (entriesCount === 0) {
    return {
      background: 'conic-gradient(#4ade80 0% 20%, #60a5fa 20% 40%, #facc15 40% 60%, #fb923c 60% 80%, #a78bfa 80% 100%)'
    }
  }

  let currentDeg = 0
  const segments: string[] = []

  for (const item of moodStats.value) {
    if (item.count > 0) {
      const sliceDeg = (item.count / entriesCount) * 360
      segments.push(`${item.color} ${currentDeg}deg ${currentDeg + sliceDeg}deg`)
      currentDeg += sliceDeg
    }
  }

  return {
    background: `conic-gradient(${segments.join(', ')})`
  }
})

// Последние 6 дней для мини-ленты настроения (как Mood History на референсе)
const recentDays = computed(() => {
  const days = []
  const shortNames = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ']

  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setDate(today.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const entry = diaryEntries.value[key]
    const mood = entry ? moodsList.find((m) => m.id === entry.moodId) : null

    days.push({
      key,
      dayNum: d.getDate(),
      weekDay: shortNames[d.getDay()],
      moodLabel: mood ? mood.label : '—',
      moodColor: mood ? mood.color : 'var(--bg-subtle, #f3f4f6)',
      hasEntry: Boolean(entry)
    })
  }
  return days
})

// Степень прохождения сайта (считается автоматически от активности пользователя)
const siteProgressPercent = computed(() => {
  const diaryCount = Object.keys(diaryEntries.value).length
  const favCount = favoriteIds.value.length
  const hasProfile = avatarUrl.value || userLocation.value ? 1 : 0

  const score = Math.min(100, 15 + diaryCount * 15 + favCount * 10 + hasProfile * 15)
  return score
})

// Достижения пользователя
const achievements = computed(() => [
  {
    id: 1,
    title: 'Первый шаг',
    desc: 'Регистрация и вход в Переменку',
    unlocked: true
  },
  {
    id: 2,
    title: 'Личный дневник',
    desc: `Записей в календаре: ${Object.keys(diaryEntries.value).length}`,
    unlocked: Object.keys(diaryEntries.value).length > 0
  },
  {
    id: 3,
    title: 'Коллекционер идей',
    desc: `Сохранено в избранное: ${favoriteIds.value.length}`,
    unlocked: favoriteIds.value.length > 0
  }
])

// Последние изученные материалы (примерная история)
const recentActivity = [
  { id: 101, title: 'Утренняя настройка на день', category: 'Упражнение', time: 'Сегодня' },
  { id: 201, title: 'Как делать регулярные перерывы и не выгорать', category: 'Статья', time: 'Вчера' },
  { id: 301, title: 'Видеоурок: Разминка за 7 минут', category: 'Видео', time: '2 дня назад' }
]
</script>
<template>
  <div class="account-page">
    <!-- ВЕРХНЕЕ ПРИВЕТСТВИЕ (как Good morning, Emma на референсе) -->
    <header class="welcome-header">
      <div>
        <h1 class="welcome-title">Добрый день, {{ userName }}</h1>
        <p class="welcome-sub">
          <span v-if="userLocation">{{ userLocation }} • </span>
          <span>Ваш личный прогресс и трекер состояния</span>
        </p>
      </div>

      <button type="button" class="edit-profile-pill" @click="router.push('/app/settings')">
        <span>Настроить профиль</span>
        <ArrowUpRight :size="16" />
      </button>
    </header>

    <!-- ОСНОВНАЯ СЕТКА ДАШБОРДА (Левая широкая часть + Правая колонка с маскотом и кругом чувств) -->
    <div class="dashboard-grid">
      <!-- ЛЕВАЯ ЧАСТЬ -->
      <div class="left-column">
        <!-- 1. КАРТОЧКА ПРОГРЕССА ПРОХОЖДЕНИЯ САЙТА -->
        <section class="dash-card progress-card">
          <div class="progress-top">
            <div>
              <span class="card-eyebrow">Степень прохождения сайта</span>
              <h2 class="progress-value">{{ siteProgressPercent }}%</h2>
            </div>
            <div class="progress-metrics">
              <div class="metric-pill">
                <Calendar :size="15" />
                <span>Дней в дневнике: <strong>{{ Object.keys(diaryEntries).length }}</strong></span>
              </div>
              <div class="metric-pill">
                <Heart :size="15" />
                <span>В избранном: <strong>{{ favoriteIds.length }}</strong></span>
              </div>
            </div>
          </div>

          <!-- Полоса прогресса -->
          <div class="progress-bar-track">
            <div class="progress-bar-fill" :style="{ width: siteProgressPercent + '%' }"></div>
          </div>
          <p class="progress-hint">{{ userBio }}</p>
        </section>

        <!-- 2. БЛОК ДОСТИЖЕНИЙ -->
        <section class="dash-card">
          <div class="card-header-row">
            <h2 class="card-heading">Достижения</h2>
            <Award :size="18" class="muted-icon" />
          </div>

          <div class="achievements-grid">
            <div
              v-for="ach in achievements"
              :key="ach.id"
              class="achievement-item"
              :class="{ unlocked: ach.unlocked }"
            >
              <div class="ach-badge">
                <Sparkles :size="16" />
              </div>
              <div>
                <h3 class="ach-title">{{ ach.title }}</h3>
                <p class="ach-desc">{{ ach.desc }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 3. ПОСЛЕДНЕЕ ЧИТАЛИ / ИЗУЧАЛИ (как Saved & Favorites на референсе) -->
        <section class="dash-card">
          <div class="card-header-row">
            <h2 class="card-heading">Недавно открывали</h2>
            <button type="button" class="link-arrow-btn" @click="router.push('/app/articles')">
              <span>Все материалы</span>
              <ArrowUpRight :size="16" />
            </button>
          </div>

          <div class="recent-list">
            <div
              v-for="item in recentActivity"
              :key="item.id"
              class="recent-row"
              @click="router.push('/app/articles')"
            >
              <div class="recent-icon-box">
                <BookOpen :size="16" />
              </div>
              <div class="recent-info">
                <h4 class="recent-title">{{ item.title }}</h4>
                <span class="recent-meta">{{ item.category }}</span>
              </div>
              <span class="recent-time">{{ item.time }}</span>
            </div>
          </div>
        </section>
      </div>

      <!-- ПРАВАЯ КОЛОНКА (Маскот/Фото + История + Круговая диаграмма чувств) -->
      <div class="right-column">
        <!-- 1. КАРТОЧКА МАСКОТА ИЛИ ФОТО ПОЛЬЗОВАТЕЛЯ -->
        <section class="dash-card mascot-card">
          <div class="mascot-box">
            <img v-if="avatarUrl" :src="avatarUrl" alt="Фото профиля" class="mascot-photo" />
            <div v-else class="mascot-placeholder">
              <ImageIcon :size="28" />
              <span>Место для маскота<br />или фото профиля</span>
            </div>
          </div>
          <div class="mascot-caption">
            <strong>{{ userName }}</strong>
            <span>Участник Переменки</span>
          </div>
        </section>

        <!-- 2. ИСТОРИЯ НАСТРОЕНИЯ ИЗ КАЛЕНДАРЯ (как Mood History на референсе) -->
        <section class="dash-card">
          <div class="card-header-row">
            <h2 class="card-heading">История настроения</h2>
            <button type="button" class="link-arrow-btn" @click="router.push('/app/calendar')">
              <span>Календарь</span>
              <ArrowUpRight :size="15" />
            </button>
          </div>

          <div class="mood-history-row">
            <div v-for="day in recentDays" :key="day.key" class="history-day-col">
              <div
                class="history-square"
                :style="{ backgroundColor: day.moodColor }"
                :title="`${day.dayNum}: ${day.moodLabel}`"
              >
                <span class="history-day-num">{{ day.dayNum }}</span>
              </div>
              <span class="history-weekday">{{ day.weekDay }}</span>
            </div>
          </div>
        </section>

                <!-- 3. КРУГОВАЯ ДИАГРАММА ЧУВСТВ (ТОЧНО КАК НА РЕФЕРЕНСЕ) -->
        <section class="dash-card reflection-card">
          <div class="reflection-top">
            <div>
              <h2 class="card-heading">Рефлексия дня</h2>
              <p class="reflection-sub">Какое у вас настроение сегодня?</p>
            </div>
            <button
              type="button"
              class="reflection-note-btn"
              title="Открыть дневник в календаре"
              @click="router.push('/app/calendar')"
            >
              <Calendar :size="18" />
            </button>
          </div>

          <!-- Виджет с дугой иконок сверху и кольцом-диаграммой внизу -->
          <div class="reflection-dial-area">
            <!-- Пунктирная дуга за иконками -->
            <div class="arc-dashed-line"></div>

            <!-- 5 карточек-заглушек под фото настроений по дуге -->
            <div class="arc-moods-row">
              <button
                v-for="(m, idx) in moodsList"
                :key="m.id"
                type="button"
                class="arc-mood-btn"
                :class="[`pos-${idx}`, { active: selectedMoodId === m.id }]"
                :style="selectedMoodId === m.id ? { backgroundColor: m.color, borderColor: m.color } : {}"
                @click="selectedMoodId = m.id"
              >
                <div class="arc-photo-box">
                  <ImageIcon :size="16" />
                </div>
              </button>
            </div>

            <!-- Большое внешнее кольцо с 4 подписями по сторонам и бубликом в центре -->
            <div class="outer-wheel" :style="{ borderColor: activeMoodObj.color }">
              <!-- Маленький указатель сверху -->
              <span class="wheel-pointer" :style="{ backgroundColor: activeMoodObj.color }"></span>

              <!-- 4 подписи внутри большого круга как на скриншоте -->
              <span class="wheel-label top">ОТЛИЧНО</span>
              <span class="wheel-label right">УСТАЛОСТЬ</span>
              <span class="wheel-label bottom">ГРУСТНО</span>
              <span class="wheel-label left">СПОКОЙНО</span>

              <!-- Внутренняя кольцевая диаграмма статистики из календаря -->
              <div class="inner-donut" :style="donutChartStyle">
                <div class="inner-donut-center">
                  <span class="center-caption">Настроение</span>
                  <strong class="center-value" :style="{ color: activeMoodObj.color }">
                    {{ activeMoodObj.label }}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Широкая кнопка сохранения внизу -->
          <button type="button" class="save-mood-wide-btn" @click="saveTodayMood">
            <Check v-if="moodSavedToast" :size="16" />
            <span>{{ moodSavedToast ? 'Сохранено в календарь' : 'Сохранить настроение' }}</span>
          </button>
        </section>

      </div>
    </div>
  </div>
</template>
<style scoped>
.account-page {
  width: 100%;
}

/* --- Верхнее приветствие --- */
.welcome-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 28px;
}

.welcome-title {
  margin: 0 0 6px;
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary, #111827);
}

.welcome-sub {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary, #6b7280);
}

.edit-profile-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #111827);
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 999px;
  cursor: pointer;
}

.edit-profile-pill:hover {
  border-color: var(--text-primary, #111827);
}

/* --- Двухколоночная сетка дашборда --- */
.dashboard-grid {
  display: grid;
  grid-template-columns: 1.45fr 1fr;
  gap: 24px;
  align-items: start;
}

.left-column,
.right-column {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dash-card {
  padding: 24px 28px;
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 26px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
}

.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.card-heading {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary, #111827);
}

.muted-icon {
  color: var(--text-secondary, #6b7280);
}

.link-arrow-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
  cursor: pointer;
}

.link-arrow-btn:hover {
  color: var(--text-primary, #111827);
}

/* --- 1. Прогресс прохождения сайта --- */
.progress-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.card-eyebrow {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
  margin-bottom: 4px;
}

.progress-value {
  margin: 0;
  font-size: 36px;
  font-weight: 800;
  color: var(--text-primary, #111827);
}

.progress-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.metric-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 12px;
  color: var(--text-secondary, #4b5563);
  background-color: var(--bg-subtle, #f3f4f6);
  border-radius: 999px;
}

.progress-bar-track {
  width: 100%;
  height: 12px;
  background-color: var(--bg-subtle, #f3f4f6);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 14px;
}

.progress-bar-fill {
  height: 100%;
  background-color: var(--text-primary, #111827);
  border-radius: 999px;
  transition: width 0.35s ease;
}

.progress-hint {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-secondary, #6b7280);
}

/* --- 2. Достижения --- */
.achievements-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.achievement-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  background-color: var(--bg-subtle, #f9fafb);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 18px;
  opacity: 0.55;
}

.achievement-item.unlocked {
  opacity: 1;
  background-color: var(--bg-card, #ffffff);
  border-color: var(--text-primary, #111827);
}

.ach-badge {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--bg-subtle, #f3f4f6);
  color: var(--text-primary, #111827);
}

.ach-title {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary, #111827);
}

.ach-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.4;
  color: var(--text-secondary, #6b7280);
}

/* --- 3. Недавно открывали --- */
.recent-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.recent-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  background-color: var(--bg-subtle, #f9fafb);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 16px;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.recent-row:hover {
  border-color: var(--text-primary, #111827);
}

.recent-icon-box {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 12px;
  color: var(--text-primary, #111827);
}

.recent-info {
  flex: 1;
  min-width: 0;
}

.recent-title {
  margin: 0 0 2px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary, #111827);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-meta {
  font-size: 12px;
  color: var(--text-secondary, #6b7280);
}

.recent-time {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

/* --- Правая колонка: Маскот / Фото --- */
.mascot-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.mascot-box {
  width: 160px;
  height: 160px;
  margin-bottom: 14px;
  border-radius: 28px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-subtle, #f3f4f6);
  border: 2px dashed var(--border-color, #9ca3af);
}

.mascot-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mascot-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

.mascot-caption {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mascot-caption strong {
  font-size: 17px;
  color: var(--text-primary, #111827);
}

.mascot-caption span {
  font-size: 13px;
  color: var(--text-secondary, #6b7280);
}

/* --- История настроения (6 дней) --- */
.mood-history-row {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
}

.history-day-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.history-square {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-color, #e5e7eb);
}

.history-day-num {
  font-size: 13px;
  font-weight: 700;
  color: #111827;
}

.history-weekday {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary, #9ca3af);
}

/* --- Круговой виджет рефлексии (как на референсе) --- */
.reflection-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.reflection-sub {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--text-secondary, #6b7280);
}

.reflection-note-btn {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid var(--border-color, #e5e7eb);
  color: var(--text-primary, #111827);
  cursor: pointer;
}

.reflection-dial-area {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 12px;
  margin-bottom: 22px;
}

/* Пунктирная дуга позади 5 кнопок */
.arc-dashed-line {
  position: absolute;
  top: 28px;
  width: 270px;
  height: 135px;
  border-top: 2px dashed var(--border-color, #d1d5db);
  border-radius: 150px 150px 0 0;
  pointer-events: none;
}

/* 5 кнопок-заглушек настроения, выстроенных дугой */
.arc-moods-row {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 12px;
  margin-bottom: -14px;
}

.arc-mood-btn {
  width: 46px;
  height: 46px;
  padding: 5px;
  border-radius: 50%;
  background-color: var(--bg-subtle, #f3f4f6);
  border: 2px solid var(--border-color, #e5e7eb);
  color: var(--text-secondary, #6b7280);
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

/* Смещение по высоте для эффекта дуги как на скриншоте */
.arc-mood-btn.pos-0,
.arc-mood-btn.pos-4 {
  transform: translateY(34px);
}

.arc-mood-btn.pos-1,
.arc-mood-btn.pos-3 {
  transform: translateY(10px);
}

.arc-mood-btn.pos-2 {
  transform: translateY(0);
}

.arc-mood-btn.active {
  color: #111827;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);
}

.arc-mood-btn.pos-0.active,
.arc-mood-btn.pos-4.active {
  transform: translateY(34px) scale(1.12);
}

.arc-mood-btn.pos-1.active,
.arc-mood-btn.pos-3.active {
  transform: translateY(10px) scale(1.12);
}

.arc-mood-btn.pos-2.active {
  transform: translateY(0) scale(1.12);
}

.arc-photo-box {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.65);
}

/* Большое внешнее кольцо с подписями по 4 сторонам */
.outer-wheel {
  position: relative;
  width: 230px;
  height: 230px;
  margin-top: 18px;
  border-radius: 50%;
  border: 3px solid #4ade80;
  background-color: var(--bg-subtle, #f9fafb);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.25s ease;
}

.wheel-pointer {
  position: absolute;
  top: -7px;
  width: 12px;
  height: 12px;
  border-radius: 3px;
  transform: rotate(45deg);
  transition: background-color 0.25s ease;
}

.wheel-label {
  position: absolute;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--text-secondary, #6b7280);
}

.wheel-label.top {
  top: 14px;
}

.wheel-label.bottom {
  bottom: 14px;
}

.wheel-label.left {
  left: 12px;
}

.wheel-label.right {
  right: 10px;
}

/* Внутренний бублик-диаграмма */
.inner-donut {
  width: 112px;
  height: 112px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.inner-donut-center {
  width: 74px;
  height: 74px;
  border-radius: 50%;
  background-color: var(--bg-card, #ffffff);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.center-caption {
  font-size: 10px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

.center-value {
  font-size: 12px;
  font-weight: 800;
}

/* Широкая кнопка сохранения */
.save-mood-wide-btn {
  width: 100%;
  padding: 13px 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--btn-text, #ffffff);
  background-color: var(--btn-bg, #111827);
  border: none;
  border-radius: 999px;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.save-mood-wide-btn:hover {
  opacity: 0.9;
}



@media (max-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .achievements-grid {
    grid-template-columns: 1fr;
  }

  .welcome-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

