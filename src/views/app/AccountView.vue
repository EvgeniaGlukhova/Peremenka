<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Plus,
  Trash2,
  RotateCcw,
  ArrowUpRight,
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

// Подключаем ваши стикеры и иконки настроений из src/assets/images/
const imgCloudGood = new URL('../../assets/images/cloud good.png', import.meta.url).href
const imgCloudBad = new URL('../../assets/images/cloud bad.png', import.meta.url).href
const imgCloudStress = new URL('../../assets/images/cloud stress.png', import.meta.url).href
const imgCloudSticker = new URL('../../assets/images/cloud sticker.png', import.meta.url).href
const imgYellowStar = new URL('../../assets/images/yellow star.png', import.meta.url).href
const imgGrayStar = new URL('../../assets/images/gray star sticker.png', import.meta.url).href
const imgSmallStar = new URL('../../assets/images/smail star sticker.png', import.meta.url).href
const imgFlower = new URL('../../assets/images/flower sticker.png', import.meta.url).href
import imgMascot from '@/assets/images/maskot.png'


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

const currentStage = computed(() => appData.value.burnoutStage)
const currentStageMeta = computed(() => {
  if (currentStage.value === 0) return null
  return stageDescriptions[currentStage.value]
})

// Облачко в карточке «Ваш текущий фокус» меняется в зависимости от стадии
const focusCloudImg = computed(() => {
  if (currentStage.value === 1) return imgCloudGood
  if (currentStage.value === 3) return imgCloudBad
  return imgCloudStress
})

// Реакция на 2–3 тяжёлых дня в календаре
const needsEmergencyHelp = computed(() => {
  const entries = appData.value.calendarEntries
  const datesToCheck: string[] = []
  for (let i = 0; i < 3; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    datesToCheck.push(key)
  }
  return datesToCheck.filter((k) => entries[k]?.mood === 'tired' || entries[k]?.mood === 'critical').length >= 2
})

const emergencyExercise = computed(() => materialsCatalog.find((m) => m.id === 101) || materialsCatalog[0]!)

const recommendedMaterials = computed(() => {
  const stage = currentStage.value === 0 ? 1 : currentStage.value
  return materialsCatalog.filter((m) => m.stages.includes(stage)).slice(0, 3)
})

// Трекер привычек по дням недели
const weekDayLabels = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС']
const recommendedPresets = [
  'Не проверять тетради после 20:00',
  '10 минут полной тишины после уроков',
  'Прогулка 15 минут без телефона',
  'Записать одну благодарность дню перед сном'
]

const isAddHabitOpen = ref(false)
const newHabitText = ref('')

const toggleHabitDay = (habitId: number, dayIndex: number) => {
  const updatedHabits = appData.value.habits.map((h) => {
    if (h.id !== habitId) return h
    const currentDays = Array.isArray(h.days) ? [...h.days] : [false, false, false, false, false, false, false]
    currentDays[dayIndex] = !currentDays[dayIndex]
    return { ...h, days: currentDays }
  })
  appData.value = updateAppData({ habits: updatedHabits })
}

const addHabit = (textToAdd?: string, isRec = false) => {
  const cleanText = (textToAdd ?? newHabitText.value).trim()
  if (!cleanText) return
  const newHabit = {
    id: Date.now(),
    text: cleanText,
    isRecommended: isRec,
    days: [false, false, false, false, false, false, false]
  }
  appData.value = updateAppData({ habits: [...appData.value.habits, newHabit] })
  newHabitText.value = ''
  isAddHabitOpen.value = false
}

const removeHabit = (habitId: number) => {
  appData.value = updateAppData({ habits: appData.value.habits.filter((h) => h.id !== habitId) })
}


// 5 настроений с точными цветами под ваши облачка
const moodsList = [
  {
    id: 'great' as const,
    label: 'Отлично',
    color: '#2c7b96', // более тёмный голубой (бирюзовый)
    icon: new URL('../../assets/images/con great.png', import.meta.url).href
  },
  {
    id: 'good' as const,
    label: 'Хорошо',
    color: '#7ea8e8', // небесно-голубой
    icon: new URL('../../assets/images/con good.png', import.meta.url).href
  },
  {
    id: 'normal' as const,
    label: 'Нормально',
    color: '#f2d96b', // тёплый жёлтый
    icon: new URL('../../assets/images/con normal.png', import.meta.url).href
  },
  {
    id: 'tired' as const,
    label: 'Устал',
    color: '#b4a7d6', // более сиреневый
    icon: new URL('../../assets/images/con tired.png', import.meta.url).href
  },
  {
    id: 'critical' as const,
    label: 'На грани',
    color: '#e6487d', // малиново-розовый
    icon: new URL('../../assets/images/con very tired.png', import.meta.url).href
  }
]


const today = new Date()
const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

const selectedMoodId = ref<'great' | 'good' | 'normal' | 'tired' | 'critical'>(
  appData.value.calendarEntries[todayKey]?.mood || 'great'
)
const moodSavedToast = ref(false)

const activeMoodObj = computed(() => moodsList.find((m) => m.id === selectedMoodId.value) || moodsList[0]!)

const saveTodayMood = () => {
  const existingNote = appData.value.calendarEntries[todayKey]?.note || ''
  const nextEntries = {
    ...appData.value.calendarEntries,
    [todayKey]: { mood: selectedMoodId.value, note: existingNote }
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
      background: 'conic-gradient(#2c7b96 0% 20%, #7ea8e8 20% 40%, #f2d96b 40% 60%, #b4a7d6 60% 80%, #e6487d 80% 100%)'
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
    fullText: mat.fullText,
    image: mat.image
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

    <!-- Плашка экстренной помощи при 2–3 тяжёлых днях в календаре -->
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
        <!-- 1. ВАШ ТЕКУЩИЙ ФОКУС (Жёлтая карточка с облачком справа как на макете) -->
        <section class="dash-card focus-card">
          <div class="focus-top">
            <div>
              <span class="card-eyebrow">Ваш текущий фокус</span>
              <h2 class="focus-title">
                <template v-if="currentStageMeta">
                  Режим восстановления: <span class="stage-pink-text">Стадия {{ currentStage }}</span>
                </template>
                <template v-else>Диагностика ещё не пройдена</template>
              </h2>
            </div>

            <button type="button" class="retake-btn" @click="isRetakeModalOpen = true">
              <RotateCcw :size="14" />
              <span>{{ currentStage === 0 ? 'Пройти тест' : 'Пройти тест заново' }}</span>
            </button>
          </div>

          <div class="focus-bottom-row">
            <p class="focus-summary">
              {{
                currentStageMeta
                  ? currentStageMeta.summary
                  : 'Пройдите короткую диагностику за 2 минуты, чтобы мы настроили ленту материалов под ваше состояние.'
              }}
            </p>
            <img :src="focusCloudImg" alt="" class="focus-cloud-img" />
          </div>
        </section>

        <!-- 2. ТРЕКЕР ПРИВЫЧЕК (Голубая шапка + разноцветные кружочки как на макете) -->
        <section class="dash-card habit-tracker-card">
          <div class="tracker-banner-header">
            <div class="tracker-title-group">
              <CheckCircle2 :size="20" class="tracker-icon" />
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
              <span class="presets-label">Рекомендательные привычки:</span>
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

          <div class="tracker-table">
            <div class="tracker-table-head">
              <span>ПРИВЫЧКА</span>
              <div class="col-days-head">
                <span v-for="d in weekDayLabels" :key="d">{{ d }}</span>
              </div>
              <span></span>
            </div>

            <div v-for="habit in appData.habits" :key="habit.id" class="tracker-row">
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
                  :class="[`day-color-${dIdx % 3}`, { checked: isDone }]"
                  @click="toggleHabitDay(habit.id, dIdx)"
                >
                  <Check v-if="isDone" :size="12" />
                </button>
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

          <div class="tracker-footer-note">
            Регулярные маленькие шаги восстанавливают ресурс лучше редких выходных.
          </div>
        </section>

        <!-- 3. РЕКОМЕНДОВАНО ДЛЯ ВАС (Жёлтый градиент + разноцветные иконки и бейджи) -->
        <section class="dash-card recommended-card">
          <div class="card-header-row">
            <h2 class="card-heading">Рекомендовано для вас</h2>
            <button type="button" class="link-arrow-btn" @click="router.push('/app/articles')">
              <span>Все материалы</span>
              <ArrowUpRight :size="16" />
            </button>
          </div>

          <div class="recent-list">
            <div
              v-for="(item, idx) in recommendedMaterials"
              :key="item.id"
              class="recent-row"
              @click="openMaterialModal(item)"
            >
              <div class="recent-icon-box" :class="`tone-${idx % 3}`">
                <BookOpen :size="16" />
              </div>
              <div class="recent-info">
                <h4 class="recent-title">{{ item.title }}</h4>
                <span class="recent-meta">{{ item.badge }}</span>
              </div>
              <span class="recent-time" :class="`tone-${idx % 3}`">{{ item.duration }}</span>
            </div>
          </div>
        </section>
      </div>

      <!-- ПРАВАЯ КОЛОНКА -->
      <div class="right-column">
        <!-- 1. КАРТОЧКА ПРОФИЛЯ С ЗАГЛУШКОЙ ВМЕСТО ЧЕЛОВЕЧКА И ДЕКОРОМ КАК НА МАКЕТЕ -->
        <section class="dash-card profile-decor-card">
          <img :src="imgYellowStar" class="prof-decor star-tl" alt="" />
          <img :src="imgSmallStar" class="prof-decor star-tr" alt="" />
          <img :src="imgGrayStar" class="prof-decor star-bl" alt="" />
          <img :src="imgCloudSticker" class="prof-decor cloud-br" alt="" />

          <!-- Заглушка под аватар или фото пользователя (без человечка) -->
          <div class="avatar-ring-wrap">
            <img
              :src="appData.avatarUrl || imgMascot"
              alt="Маскот Переменка"
              class="profile-photo"
            />
          </div>


          <strong class="profile-name">{{ appData.userName }}</strong>
          <span class="profile-stage-badge">
            {{ currentStage > 0 ? `Стадия ${currentStage}` : 'Новый участник' }}
          </span>
        </section>

        <!-- 2. РЕФЛЕКСИЯ ДНЯ (КРУГОВАЯ ДИАГРАММА + 4 ОБЛАЧКА + 4 ИКОНКИ НАСТРОЕНИЯ) -->
        <section class="dash-card reflection-card">
          <div class="reflection-top">
            <div>
              <h2 class="card-heading">Рефлексия дня</h2>
              <p class="reflection-sub">Какое у вас настроение сегодня?</p>
            </div>
            <button
              type="button"
              class="reflection-note-btn"
              title="Открыть календарь"
              @click="router.push('/app/calendar')"
            >
              <Calendar :size="18" />
            </button>
          </div>

          <div class="reflection-dial-area">
            <!-- Пунктирная дуга позади 5 облачков -->
            <div class="arc-dashed-line"></div>

            <!-- 5 кнопок-облачков по дуге сверху -->
            <div class="arc-moods-row">
              <button
                v-for="(m, idx) in moodsList"
                :key="m.id"
                type="button"
                class="arc-mood-btn"
                :class="[`pos-${idx}`, { active: selectedMoodId === m.id }]"
                :style="selectedMoodId === m.id ? { borderColor: m.color, backgroundColor: '#ffffff' } : {}"
                :title="m.label"
                @click="selectedMoodId = m.id"
              >
                <img :src="m.icon" :alt="m.label" class="arc-cloud-icon" />
              </button>
            </div>

            <!-- Большое внешнее кольцо с указателем, подписями и бублик-диаграммой -->
            <div class="outer-wheel" :style="{ borderColor: activeMoodObj.color }">
              <span class="wheel-pointer" :style="{ backgroundColor: activeMoodObj.color }"></span>

              <span class="wheel-label top">ОТЛИЧНО</span>
              <span class="wheel-label right">УСТАЛ</span>
              <span class="wheel-label bottom">НА ГРАНИ</span>
              <span class="wheel-label left">НОРМАЛЬНО</span>

              <!-- Внутренняя бублик-диаграмма статистики -->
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

    <BurnoutTestModal
      :is-open="isRetakeModalOpen"
      @close="isRetakeModalOpen = false; refreshUserData()"
      @open-register="isRetakeModalOpen = false; refreshUserData()"
    />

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
  margin: 0 0 4px;
  font-size: 28px;
  font-weight: 900;
  color: var(--text-primary, #1a2b34);
}

.welcome-sub {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary, #4e616b);
}

.edit-profile-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary, #1a2b34);
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #e2dfd7);
  border-radius: 999px;
  cursor: pointer;
}

/* Плашка экстренной помощи */
.emergency-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 24px;
  margin-bottom: 24px;
  background-color: #fce8ea;
  border: 2px solid #e6487d;
  border-radius: 24px;
}

.emergency-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.emergency-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #e6487d;
  color: #ffffff;
}

.emergency-title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 800;
  color: #1a2b34;
}

.emergency-desc {
  margin: 0;
  font-size: 13px;
  color: #4e616b;
}

.emergency-btn {
  flex-shrink: 0;
  padding: 10px 18px;
  font-size: 13px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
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
  border: 1px solid var(--border-color, #e2dfd7);
  border-radius: 28px;
  box-shadow: 0 10px 26px rgba(26, 43, 52, 0.04);
}

/* 1. Жёлтая карточка «Ваш текущий фокус» */
.focus-card {
  background: linear-gradient(135deg, #fffdf2 0%, #faf19e 100%);
  border-color: #f2e59b;
}

.focus-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.card-eyebrow {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #4e616b;
  margin-bottom: 4px;
}

.focus-title {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  color: #1a2b34;
}

.stage-pink-text {
  color: #e6487d;
}

.retake-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 700;
  color: #1a2b34;
  background-color: #ffffff;
  border: 1px solid #e2dfd7;
  border-radius: 999px;
  cursor: pointer;
}

.focus-bottom-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.focus-summary {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: #4e616b;
}

.focus-cloud-img {
  width: 72px;
  height: 72px;
  flex-shrink: 0;
  object-fit: contain;
}

/* 2. Трекер привычек */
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
  background-color: #dce9fe;
}

.tracker-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c7b96;
}

.tracker-banner-title {
  margin: 0;
  font-size: 16px;
  font-weight: 900;
  letter-spacing: 0.02em;
}

.add-habit-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.add-habit-drawer {
  padding: 18px 24px;
  background-color: #f9f8f4;
  border-bottom: 1px solid #e2dfd7;
}

.add-input-row {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.add-input-row input {
  flex: 1;
  padding: 10px 14px;
  font-size: 14px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  outline: none;
}

.confirm-add-btn {
  padding: 10px 18px;
  font-size: 13px;
  font-weight: 700;
  color: #ffffff;
  background-color: #2c7b96;
  border: none;
  border-radius: 12px;
  cursor: pointer;
}

.presets-label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #4e616b;
}

.presets-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preset-chip {
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  color: #1a2b34;
  background-color: #ffffff;
  border: 1px solid #dce9fe;
  border-radius: 999px;
  cursor: pointer;
}

.tracker-table {
  padding: 16px 24px 8px;
}

.tracker-table-head {
  display: grid;
  grid-template-columns: 1fr auto 24px;
  align-items: center;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f1efe9;
  font-size: 11px;
  font-weight: 800;
  color: #4e616b;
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
  border-bottom: 1px solid #f1efe9;
}

.habit-name-cell {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.habit-name-text {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary, #1a2b34);
}

.rec-tag {
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 800;
  color: #2c7b96;
  background-color: #dce9fe;
  border-radius: 999px;
}

.habit-dots-cell {
  display: grid;
  grid-template-columns: repeat(7, 24px);
  gap: 8px;
  justify-items: center;
}

.day-circle-btn {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  border: 2px solid #cbd5e1;
  color: #ffffff;
  cursor: pointer;
  transition: transform 0.15s ease;
}

/* Разноцветные галочки как на макете */
.day-circle-btn.day-color-0.checked {
  background-color: #2c7b96;
  border-color: #2c7b96;
}
.day-circle-btn.day-color-1.checked {
  background-color: #e6487d;
  border-color: #e6487d;
}
.day-circle-btn.day-color-2.checked {
  background-color: #f2d96b;
  border-color: #f2d96b;
  color: #1a2b34;
}

.remove-habit-btn {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
}

.tracker-footer-note {
  padding: 14px 24px 18px;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: #4e616b;
}

/* 3. Рекомендовано для вас */
.recommended-card {
  background: linear-gradient(180deg, #ffffff 0%, #fdf8d8 100%);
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
  font-weight: 900;
  color: #1a2b34;
}

.link-arrow-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  font-size: 13px;
  font-weight: 700;
  color: #4e616b;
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
  background-color: #ffffff;
  border: 1px solid #e2dfd7;
  border-radius: 18px;
  cursor: pointer;
}

.recent-row:hover {
  border-color: #2c7b96;
}

.recent-icon-box {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: #1a2b34;
}

.recent-icon-box.tone-0,
.recent-time.tone-0 { background-color: #f4b8bd; }
.recent-icon-box.tone-1,
.recent-time.tone-1 { background-color: #faf19e; }
.recent-icon-box.tone-2,
.recent-time.tone-2 { background-color: #dce9fe; }

.recent-info {
  flex: 1;
  min-width: 0;
}

.recent-title {
  margin: 0 0 2px;
  font-size: 14px;
  font-weight: 800;
  color: #1a2b34;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-meta {
  font-size: 12px;
  color: #4e616b;
}

.recent-time {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color: #1a2b34;
}

/* Правая колонка: Карточка профиля с заглушкой и декором */
.profile-decor-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 24px;
  background: linear-gradient(155deg, #fffdf4 0%, #fce8ea 65%, #f4b8bd 100%);
  overflow: hidden;
}

.prof-decor {
  position: absolute;
  object-fit: contain;
  pointer-events: none;
}

.prof-decor.star-tl { top: 20px; left: 24px; width: 28px; height: 28px; }
.prof-decor.star-tr { top: 26px; right: 28px; width: 22px; height: 22px; }
.prof-decor.star-bl { bottom: 26px; left: 32px; width: 26px; height: 26px; }
.prof-decor.cloud-br { bottom: 14px; right: 16px; width: 52px; height: 52px; }

/* Заглушка вместо человечка */
.avatar-ring-wrap {
  width: 148px;
  height: 148px;
  margin-bottom: 14px;
  border-radius: 50%;
  padding: 6px;
  background-color: rgba(255, 255, 255, 0.75);
  border: 2px solid #f4b8bd;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-photo {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: contain;
  background-color: #ffffff;
}


.profile-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: #ffffff;
  border: 2px dashed #2c7b96;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #2c7b96;
}

.profile-name {
  font-size: 18px;
  font-weight: 900;
  color: #1a2b34;
  margin-bottom: 6px;
}

.profile-stage-badge {
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 800;
  color: #1a2b34;
  background-color: #faf19e;
  border-radius: 999px;
}
/* --- Рефлексия дня (Дуга облачков + Кольцо в фирменном дизайне) --- */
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
  color: #4e616b;
}

.reflection-note-btn {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #f9f8f4;
  border: 1px solid #e2dfd7;
  color: #2c7b96;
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

.arc-dashed-line {
  position: absolute;
  top: 28px;
  width: 276px;
  height: 138px;
  border-top: 2px dashed #dce9fe;
  border-radius: 150px 150px 0 0;
  pointer-events: none;
}

.arc-moods-row {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 10px;
  margin-bottom: -14px;
}

.arc-mood-btn {
  width: 50px;
  height: 50px;
  padding: 5px;
  border-radius: 50%;
  background-color: #f9f8f4;
  border: 2.5px solid #e2dfd7;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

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
  box-shadow: 0 8px 16px rgba(26, 43, 52, 0.14);
}

.arc-mood-btn.pos-0.active,
.arc-mood-btn.pos-4.active {
  transform: translateY(34px) scale(1.14);
}

.arc-mood-btn.pos-1.active,
.arc-mood-btn.pos-3.active {
  transform: translateY(10px) scale(1.14);
}

.arc-mood-btn.pos-2.active {
  transform: translateY(0) scale(1.14);
}

.arc-cloud-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Большое внешнее кольцо в фирменных цветах */
.outer-wheel {
  position: relative;
  width: 232px;
  height: 232px;
  margin-top: 18px;
  border-radius: 50%;
  border: 3.5px solid #e6487d;
  background: radial-gradient(circle, #ffffff 0%, #f9f8f4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(44, 123, 150, 0.08);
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
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #4e616b;
}

.wheel-label.top { top: 14px; }
.wheel-label.bottom { bottom: 14px; }
.wheel-label.left { left: 10px; }
.wheel-label.right { right: 12px; }

.inner-donut {
  width: 114px;
  height: 114px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.inner-donut-center {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.center-caption {
  font-size: 10px;
  font-weight: 600;
  color: #4e616b;
}

.center-value {
  font-size: 13px;
  font-weight: 900;
}

.save-mood-wide-btn {
  width: 100%;
  padding: 13px 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(230, 72, 125, 0.28);
}

.save-mood-wide-btn:hover {
  background-color: #d6386d;
}




@media (max-width: 1024px) {
.dashboard-grid {
grid-template-columns: 1fr;
}
}
</style>
