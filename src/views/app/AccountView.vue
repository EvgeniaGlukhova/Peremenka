<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  CheckSquare,
  Square,
  RotateCcw,
  ArrowUpRight,
  Plus, 
  Trash2, 
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-vue-next'
import {
  getAppData,
  updateAppData,
  stageDescriptions,
  materialsCatalog,
  type CatalogMaterial
} from '@/data/storage'
import BurnoutTestModal from '@/components/modals/BurnoutTestModal.vue'
import ContentPreviewModal, { type ContentItem } from '@/components/modals/ContentPreviewModal.vue'

const router = useRouter()
const appData = ref(getAppData())

// Обновление данных после перепрохождения теста внутри кабинета
const refreshUserData = () => {
  const current = getAppData()
  if (current.tempStage) {
    appData.value = updateAppData({
      burnoutStage: current.tempStage,
      tempStage: null
    })
  } else {
    appData.value = current
  }
}

// 1. Текущий статус и фокус по тесту
const currentStage = computed(() => appData.value.burnoutStage)
const currentStageMeta = computed(() => {
  if (currentStage.value === 0) return null
  return stageDescriptions[currentStage.value]
})

// 2. Реакция системы на Календарь (если за последние 2-3 дня стоит 'tired' или 'critical')
const needsEmergencyHelp = computed(() => {
  const entries = appData.value.calendarEntries
  const datesToCheck: string[] = []

  for (let i = 0; i < 3; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    datesToCheck.push(key)
  }

  const heavyDaysCount = datesToCheck.filter((key) => {
    const mood = entries[key]?.mood
    return mood === 'tired' || mood === 'critical'
  }).length

  return heavyDaysCount >= 2
})

const emergencyExercise = computed(() => {
  return materialsCatalog.find((m) => m.id === 101) || materialsCatalog[0]!
})

// 3. Рекомендованные материалы под текущую стадию пользователя
const recommendedMaterials = computed(() => {
  const stage = currentStage.value === 0 ? 1 : currentStage.value
  return materialsCatalog.filter((m) => m.stages.includes(stage)).slice(0, 3)
})

// 4. Трекер ежедневных привычек
const weekDayLabels = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС']

// Готовые рекомендательные привычки для быстрого добавления
const recommendedPresets = [
  'Не проверять тетради после 20:00',
  '10 минут полной тишины после уроков',
  'Прогулка 15 минут без телефона',
  'Записать одну благодарность дню перед сном'
]

const isAddHabitOpen = ref(false)
const newHabitText = ref('')

// Переключение кружочка конкретного дня недели (0..6) у привычки
const toggleHabitDay = (habitId: number, dayIndex: number) => {
  const updatedHabits = appData.value.habits.map((h) => {
    if (h.id !== habitId) return h
    const currentDays = Array.isArray(h.days)
      ? [...h.days]
      : [false, false, false, false, false, false, false]
    currentDays[dayIndex] = !currentDays[dayIndex]
    return { ...h, days: currentDays }
  })
  appData.value = updateAppData({ habits: updatedHabits })
}

// Добавление новой привычки (своей или из рекомендаций)
const addHabit = (textToAdd?: string, isRec = false) => {
  const cleanText = (textToAdd ?? newHabitText.value).trim()
  if (!cleanText) return

  const newHabit = {
    id: Date.now(),
    text: cleanText,
    isRecommended: isRec,
    days: [false, false, false, false, false, false, false]
  }

  appData.value = updateAppData({
    habits: [...appData.value.habits, newHabit]
  })

  newHabitText.value = ''
  isAddHabitOpen.value = false
}

// Удаление привычки
const removeHabit = (habitId: number) => {
  const updated = appData.value.habits.filter((h) => h.id !== habitId)
  appData.value = updateAppData({ habits: updated })
}


// 5. Настроения и круговая диаграмма
const moodsList = [
  { id: 'good' as const, label: 'Отлично', color: '#4ade80' },
  { id: 'normal' as const, label: 'Нормально', color: '#60a5fa' },
  { id: 'tired' as const, label: 'Устал', color: '#fb923c' },
  { id: 'critical' as const, label: 'На грани', color: '#f87171' }
]

const today = new Date()
const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

const selectedMoodId = ref<'good' | 'normal' | 'tired' | 'critical'>(
  appData.value.calendarEntries[todayKey]?.mood || 'good'
)
const moodSavedToast = ref(false)

const activeMoodObj = computed(() => {
  return moodsList.find((m) => m.id === selectedMoodId.value) || moodsList[0]!
})

const saveTodayMood = () => {
  const existingNote = appData.value.calendarEntries[todayKey]?.note || ''
  const nextEntries = {
    ...appData.value.calendarEntries,
    [todayKey]: {
      mood: selectedMoodId.value,
      note: existingNote
    }
  }
  appData.value = updateAppData({ calendarEntries: nextEntries })
  moodSavedToast.value = true
  setTimeout(() => {
    moodSavedToast.value = false
  }, 2000)
}

const donutChartStyle = computed(() => {
  const entries = Object.values(appData.value.calendarEntries)
  const total = entries.length
  if (total === 0) {
    return {
      background: 'conic-gradient(#4ade80 0% 25%, #60a5fa 25% 50%, #fb923c 50% 75%, #f87171 75% 100%)'
    }
  }

  let currentDeg = 0
  const segments: string[] = []
  for (const m of moodsList) {
    const count = entries.filter((e) => e.mood === m.id).length
    if (count > 0) {
      const sliceDeg = (count / total) * 360
      segments.push(`${m.color} ${currentDeg}deg ${currentDeg + sliceDeg}deg`)
      currentDeg += sliceDeg
    }
  }
  return { background: `conic-gradient(${segments.join(', ')})` }
})

// Модальные окна (Перепройти тест + Просмотр материала)
const isRetakeModalOpen = ref(false)
const isPreviewOpen = ref(false)
const activeMaterial = ref<ContentItem | null>(null)

const openMaterialModal = (mat: CatalogMaterial) => {
  activeMaterial.value = {
    id: mat.id,
    type: mat.type,
    badge: mat.badge,
    title: mat.title,
    author: mat.author,
    duration: mat.duration,
    summary: '',
    fullText: mat.fullText
  }
  isPreviewOpen.value = true
}

const toggleFavoriteMaterial = (item: ContentItem) => {
  const favs = [...appData.value.favoriteIds]
  const idx = favs.indexOf(item.id)
  if (idx === -1) favs.push(item.id)
  else favs.splice(idx, 1)
  appData.value = updateAppData({ favoriteIds: favs })
}
</script>
<template>
  <div class="account-page">
    <!-- Приветствие -->
    <header class="welcome-header">
      <div>
        <h1 class="welcome-title">Добрый день, {{ appData.userName }}</h1>
        <p class="welcome-sub">Ваш личный кабинет восстановления и баланса</p>
      </div>
      <button type="button" class="edit-profile-pill" @click="router.push('/app/settings')">
        <span>Настройки</span>
        <ArrowUpRight :size="16" />
      </button>
    </header>

    <!-- ПЛАШКА ЭКСТРЕННОЙ ПОМОЩИ (появляется, если 2-3 дня в календаре стоит «Устал» или «На грани») -->
    <div v-if="needsEmergencyHelp" class="emergency-banner">
      <div class="emergency-left">
        <div class="emergency-icon">
          <AlertCircle :size="22" />
        </div>
        <div>
          <h3 class="emergency-title">Видим, что последние дни были тяжёлыми</h3>
          <p class="emergency-desc">
            Вот короткое упражнение «{{ emergencyExercise.title }}» на 3 минуты, чтобы выдохнуть прямо сейчас.
          </p>
        </div>
      </div>
      <button type="button" class="emergency-btn" @click="openMaterialModal(emergencyExercise)">
        Открыть упражнение
      </button>
    </div>

    <div class="dashboard-grid">
      <!-- ЛЕВАЯ КОЛОНКА -->
      <div class="left-column">
        <!-- 1. БЛОК «ВАШ ТЕКУЩИЙ ФОКУС» (статус по тесту) -->
        <section class="dash-card focus-card">
          <div class="focus-top">
            <div>
              <span class="card-eyebrow">Ваш текущий фокус</span>
              <h2 class="focus-title">
                {{ currentStageMeta ? currentStageMeta.focusLabel : 'Диагностика ещё не пройдена' }}
              </h2>
            </div>

            <button type="button" class="retake-btn" @click="isRetakeModalOpen = true">
              <RotateCcw :size="15" />
              <span>{{ currentStage === 0 ? 'Пройти тест' : 'Пройти тест заново' }}</span>
            </button>
          </div>

          <p class="focus-summary">
            {{
              currentStageMeta
                ? currentStageMeta.summary
                : 'Пройдите короткую диагностику за 2 минуты, чтобы мы настроили ленту материалов под ваше состояние.'
            }}
          </p>
        </section>

        <!-- 2. ТРЕКЕР ЕЖЕДНЕВНЫХ ПРИВЫЧЕК -->
                <!-- 2. ТРЕКЕР ПРИВЫЧЕК ПО ДНЯМ НЕДЕЛИ (КАК НА РЕФЕРЕНСЕ) -->
        <section class="dash-card habit-tracker-card">
          <!-- Шапка карточки трекера -->
          <div class="tracker-banner-header">
            <div class="tracker-title-group">
              <CheckCircle2 :size="20" />
              <h2 class="tracker-banner-title">ТРЕКЕР ПРИВЫЧЕК</h2>
            </div>

            <button
              type="button"
              class="add-habit-btn"
              @click="isAddHabitOpen = !isAddHabitOpen"
            >
              <Plus :size="16" />
              <span>Добавить привычку</span>
            </button>
          </div>

          <!-- Панель добавления новой или рекомендательной привычки -->
          <div v-if="isAddHabitOpen" class="add-habit-drawer">
            <div class="add-input-row">
              <input
                v-model="newHabitText"
                type="text"
                placeholder="Например: Ложиться спать до 23:00..."
                @keyup.enter="addHabit()"
              />
              <button type="button" class="confirm-add-btn" @click="addHabit()">
                Добавить
              </button>
            </div>

            <div class="presets-block">
              <span class="presets-label">Рекомендательные привычки (нажмите, чтобы добавить):</span>
              <div class="presets-chips">
                <button
                  v-for="preset in recommendedPresets"
                  :key="preset"
                  type="button"
                  class="preset-chip"
                  @click="addHabit(preset, true)"
                >
                  + {{ preset }}
                </button>
              </div>
            </div>
          </div>

          <!-- Таблица: Привычка слева + 7 кружочков дней недели справа -->
          <div class="tracker-table">
            <div class="tracker-table-head">
              <span class="col-habit-label">ПРИВЫЧКА</span>
              <div class="col-days-head">
                <span v-for="d in weekDayLabels" :key="d" class="day-letter">{{ d }}</span>
              </div>
              <span class="col-action-space"></span>
            </div>

            <div
              v-for="habit in appData.habits"
              :key="habit.id"
              class="tracker-row"
            >
              <div class="habit-name-cell">
                <span class="habit-name-text">{{ habit.text }}</span>
                <span v-if="habit.isRecommended" class="rec-tag">Рекомендуем</span>
              </div>

              <div class="habit-dots-cell">
                <button
                  v-for="(isDone, dIdx) in (habit.days || [false, false, false, false, false, false, false])"
                  :key="dIdx"
                  type="button"
                  class="day-circle-btn"
                  :class="{ checked: isDone }"
                  :title="`${weekDayLabels[dIdx]}: ${isDone ? 'Выполнено' : 'Отметить'}`"
                  @click="toggleHabitDay(habit.id, dIdx)"
                ></button>
              </div>

              <button
                type="button"
                class="remove-habit-btn"
                title="Удалить привычку"
                @click="removeHabit(habit.id)"
              >
                <Trash2 :size="14" />
              </button>
            </div>
          </div>

          <!-- Нижняя мотивирующая подпись как на скриншоте -->
          <div class="tracker-footer-note">
            Регулярные маленькие шаги восстанавливают ресурс лучше редких выходных.
          </div>
        </section>


        <!-- 3. РЕКОМЕНДОВАНО ДЛЯ ВАС (подтягивает материалы под burnoutStage) -->
        <section class="dash-card">
          <div class="card-header-row">
            <h2 class="card-heading">Рекомендовано для вас</h2>
            <button type="button" class="link-arrow-btn" @click="router.push('/app/articles')">
              <span>Все материалы</span>
              <ArrowUpRight :size="16" />
            </button>
          </div>

          <div class="recent-list">
            <div
              v-for="item in recommendedMaterials"
              :key="item.id"
              class="recent-row"
              @click="openMaterialModal(item)"
            >
              <div class="recent-icon-box">
                <BookOpen :size="16" />
              </div>
              <div class="recent-info">
                <h4 class="recent-title">{{ item.title }}</h4>
                <span class="recent-meta">{{ item.badge }}</span>
              </div>
              <span class="recent-time">{{ item.duration }}</span>
            </div>
          </div>
        </section>
      </div>

      <!-- ПРАВАЯ КОЛОНКА (Маскот/Фото + Круговая диаграмма чувств) -->
      <div class="right-column">
        <!-- Карточка маскота / фото -->
        <section class="dash-card mascot-card">
          <div class="mascot-box">
            <img v-if="appData.avatarUrl" :src="appData.avatarUrl" alt="Фото" class="mascot-photo" />
            <div v-else class="mascot-placeholder">
              <ImageIcon :size="28" />
              <span>Место для маскота<br />или фото профиля</span>
            </div>
          </div>
          <div class="mascot-caption">
            <strong>{{ appData.userName }}</strong>
            <span>{{ currentStage > 0 ? `Стадия ${currentStage}` : 'Новый участник' }}</span>
          </div>
        </section>

        <!-- Круговая диаграмма чувств с дугой как на референсе -->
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

          <div class="reflection-dial-area">
            <div class="arc-dashed-line"></div>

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

            <div class="outer-wheel" :style="{ borderColor: activeMoodObj.color }">
              <span class="wheel-pointer" :style="{ backgroundColor: activeMoodObj.color }"></span>
              <span class="wheel-label top">ОТЛИЧНО</span>
              <span class="wheel-label right">УСТАЛ</span>
              <span class="wheel-label bottom">НА ГРАНИ</span>
              <span class="wheel-label left">НОРМАЛЬНО</span>

              <div class="inner-donut" :style="donutChartStyle">
                <div class="inner-donut-center">
                  <span class="center-caption">Сегодня</span>
                  <strong class="center-value" :style="{ color: activeMoodObj.color }">
                    {{ activeMoodObj.label }}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <button type="button" class="save-mood-wide-btn" @click="saveTodayMood">
            <Check v-if="moodSavedToast" :size="16" />
            <span>{{ moodSavedToast ? 'Сохранено в календарь' : 'Сохранить настроение' }}</span>
          </button>
        </section>
      </div>
    </div>

    <!-- Модалка перепрохождения теста внутри кабинета -->
    <BurnoutTestModal
      :is-open="isRetakeModalOpen"
      @close="isRetakeModalOpen = false; refreshUserData()"
      @open-register="isRetakeModalOpen = false; refreshUserData()"
    />

    <!-- Модалка чтения рекомендованного материала -->
    <ContentPreviewModal
      :is-open="isPreviewOpen"
      :item="activeMaterial"
      :is-favorite="activeMaterial ? appData.favoriteIds.includes(activeMaterial.id) : false"
      @close="isPreviewOpen = false"
      @toggle-favorite="toggleFavoriteMaterial"
    />
  </div>
</template>
<style scoped>
.account-page {
  width: 100%;
}

.welcome-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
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

/* Плашка экстренной помощи */
.emergency-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
  margin-bottom: 24px;
  background-color: rgba(251, 146, 60, 0.14);
  border: 2px solid #f97316;
  border-radius: 22px;
}

.emergency-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.emergency-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #f97316;
  color: #ffffff;
}

.emergency-title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary, #111827);
}

.emergency-desc {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary, #4b5563);
}

.emergency-btn {
  flex-shrink: 0;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  background-color: #f97316;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

/* Сетка дашборда */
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
}

.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-heading {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary, #111827);
}

/* Блок текущего фокуса */
.focus-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.card-eyebrow {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary, #6b7280);
  margin-bottom: 4px;
}

.focus-title {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  color: var(--text-primary, #111827);
}

.retake-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary, #111827);
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 999px;
  cursor: pointer;
}

.focus-summary {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-secondary, #4b5563);
}

/* Трекер привычек */
/* --- Трекер привычек по дням недели (как на референсе) --- */
.habit-tracker-card {
  padding: 0;
  overflow: hidden;
}

.tracker-banner-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 24px;
  background-color: var(--bg-subtle, #f3f4f6);
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}

.tracker-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-primary, #111827);
}

.tracker-banner-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.03em;
}

.add-habit-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  font-size: 13px;
  font-weight: 600;
  color: var(--btn-text, #ffffff);
  background-color: var(--btn-bg, #111827);
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

/* Выдвижная панель добавления привычки */
.add-habit-drawer {
  padding: 18px 24px;
  background-color: var(--bg-card, #ffffff);
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}

.add-input-row {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}

.add-input-row input {
  flex: 1;
  padding: 10px 14px;
  font-size: 14px;
  color: var(--text-primary, #111827);
  background-color: var(--bg-subtle, #f9fafb);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 12px;
  outline: none;
}

.confirm-add-btn {
  padding: 10px 18px;
  font-size: 13px;
  font-weight: 700;
  color: var(--btn-text, #ffffff);
  background-color: var(--btn-bg, #111827);
  border: none;
  border-radius: 12px;
  cursor: pointer;
}

.presets-label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

.presets-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preset-chip {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-primary, #374151);
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 999px;
  cursor: pointer;
}

.preset-chip:hover {
  border-color: var(--text-primary, #111827);
}

/* Таблица привычек и кружочков */
.tracker-table {
  padding: 16px 24px 8px;
}

.tracker-table-head {
  display: grid;
  grid-template-columns: 1fr auto 24px;
  align-items: center;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color, #f3f4f6);
  font-size: 11px;
  font-weight: 800;
  color: var(--text-secondary, #6b7280);
}

.col-days-head {
  display: grid;
  grid-template-columns: repeat(7, 24px);
  gap: 8px;
  text-align: center;
}

.tracker-row {
  display: grid;
  grid-template-columns: 1fr auto 24px;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color, #f3f4f6);
}

.habit-name-cell {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.habit-name-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #111827);
}

.rec-tag {
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 700;
  color: var(--text-secondary, #4b5563);
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 999px;
}

.habit-dots-cell {
  display: grid;
  grid-template-columns: repeat(7, 24px);
  gap: 8px;
  justify-items: center;
}

.day-circle-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: transparent;
  border: 2px solid var(--border-color, #9ca3af);
  cursor: pointer;
  transition: all 0.15s ease;
}

.day-circle-btn:hover {
  border-color: var(--text-primary, #111827);
  transform: scale(1.1);
}

.day-circle-btn.checked {
  background-color: var(--text-primary, #111827);
  border-color: var(--text-primary, #111827);
}

.remove-habit-btn {
  background: none;
  border: none;
  color: var(--text-secondary, #9ca3af);
  cursor: pointer;
  padding: 4px;
}

.remove-habit-btn:hover {
  color: #dc2626;
}

.tracker-footer-note {
  padding: 14px 24px 18px;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

@media (max-width: 640px) {
  .tracker-table-head,
  .tracker-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .col-days-head {
    display: none;
  }
}

/* Рекомендованные материалы */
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
}

.recent-info {
  flex: 1;
  min-width: 0;
}

.recent-title {
  margin: 0 0 2px;
  font-size: 14px;
  font-weight: 700;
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

/* Правая колонка: Маскот и Круговой виджет */
.mascot-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.mascot-box {
  width: 150px;
  height: 150px;
  margin-bottom: 12px;
  border-radius: 26px;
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
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

.mascot-caption {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.reflection-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}

.reflection-sub {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--text-secondary, #6b7280);
}

.reflection-note-btn {
  width: 38px;
  height: 38px;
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
  padding-top: 10px;
  margin-bottom: 20px;
}

.arc-dashed-line {
  position: absolute;
  top: 26px;
  width: 240px;
  height: 120px;
  border-top: 2px dashed var(--border-color, #d1d5db);
  border-radius: 140px 140px 0 0;
  pointer-events: none;
}

.arc-moods-row {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: -12px;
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
  transition: transform 0.2s ease;
}

.arc-mood-btn.pos-0,
.arc-mood-btn.pos-3 {
  transform: translateY(24px);
}

.arc-mood-btn.pos-1,
.arc-mood-btn.pos-2 {
  transform: translateY(4px);
}

.arc-mood-btn.active {
  color: #111827;
}

.arc-photo-box {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.7);
}

.outer-wheel {
  position: relative;
  width: 220px;
  height: 220px;
  margin-top: 18px;
  border-radius: 50%;
  border: 3px solid #4ade80;
  background-color: var(--bg-subtle, #f9fafb);
  display: flex;
  align-items: center;
  justify-content: center;
}

.wheel-pointer {
  position: absolute;
  top: -7px;
  width: 12px;
  height: 12px;
  border-radius: 3px;
  transform: rotate(45deg);
}

.wheel-label {
  position: absolute;
  font-size: 9px;
  font-weight: 800;
  color: var(--text-secondary, #6b7280);
}

.wheel-label.top { top: 14px; }
.wheel-label.bottom { bottom: 14px; }
.wheel-label.left { left: 10px; }
.wheel-label.right { right: 12px; }

.inner-donut {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inner-donut-center {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background-color: var(--bg-card, #ffffff);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.center-caption {
  font-size: 10px;
  color: var(--text-secondary, #6b7280);
}

.center-value {
  font-size: 12px;
  font-weight: 800;
}

.save-mood-wide-btn {
  width: 100%;
  padding: 12px 18px;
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
}

@media (max-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
