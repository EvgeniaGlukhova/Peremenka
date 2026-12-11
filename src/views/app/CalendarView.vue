<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-vue-next'
import DayDiaryModal, { type DayEntry, type MoodOption } from '@/components/modals/DayDiaryModal.vue'
import { getAppData, updateAppData } from '@/data/storage'

// Прямой импорт картинок (гарантированно работает в Vite)
import imgYellowStar from '@/assets/images/yellow star.png'
import imgSmallStar from '@/assets/images/smail star sticker.png'
import iconGreat from '@/assets/images/con great.png'
import iconGood from '@/assets/images/con good.png'
import iconNormal from '@/assets/images/con normal.png'
import iconTired from '@/assets/images/con tired.png'
import iconVeryTired from '@/assets/images/con very tired.png'

// 5 настроений с точными цветами и вашими облачками
const moodOptions: MoodOption[] = [
  {
    id: 'great',
    label: 'Отлично',
    color: '#2c7b96',
    bgTint: '#dce9fe',
    icon: iconGreat
  },
  {
    id: 'good',
    label: 'Хорошо',
    color: '#7ea8e8',
    bgTint: '#edf3fe',
    icon: iconGood
  },
  {
    id: 'normal',
    label: 'Нормально',
    color: '#d4b93b',
    bgTint: '#fdf8d8',
    icon: iconNormal
  },
  {
    id: 'tired',
    label: 'Устал',
    color: '#9d7fe8',
    bgTint: '#efeafa',
    icon: iconTired
  },
  {
    id: 'critical',
    label: 'На грани',
    color: '#e6487d',
    bgTint: '#fce8ea',
    icon: iconVeryTired
  }
]


const weekDays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС']
const monthNames = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
]
const monthGenitive = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
]

const today = new Date()
const currentYear = ref(today.getFullYear())
const currentMonth = ref(today.getMonth())

const todayLabel = computed(() => {
  return `Сегодня, ${today.getDate()} ${monthGenitive[today.getMonth()]} ${today.getFullYear()}`
})

const currentMonthTitle = computed(() => {
  return `${monthNames[currentMonth.value]} ${currentYear.value}`
})

const prevMonth = () => {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

const nextMonth = () => {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

// Записи из единого хранилища (для нового аккаунта — пустой объект)
const entriesMap = ref(getAppData().calendarEntries)

interface CalendarCell {
  dayNumber: number | null
  dateKey: string
  isToday: boolean
  isWeekend: boolean
}

const calendarCells = computed<CalendarCell[]>(() => {
  const year = currentYear.value
  const month = currentMonth.value

  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: CalendarCell[] = []

  for (let i = 0; i < startOffset; i++) {
    cells.push({
      dayNumber: null,
      dateKey: `empty-${i}`,
      isToday: false,
      isWeekend: i >= 5
    })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    const dateKey = `${year}-${mm}-${dd}`
    const dayOfWeek = new Date(year, month, d).getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

    const isToday =
      d === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()

    cells.push({ dayNumber: d, dateKey, isToday, isWeekend })
  }

  return cells
})

const getMoodMeta = (moodId: string) => {
  return moodOptions.find((m) => m.id === moodId) || moodOptions[0]!
}

// Модальное окно дня
const isModalOpen = ref(false)
const activeDateKey = ref('')
const activeFormattedDate = ref('')

const openDayModal = (cell: CalendarCell) => {
  if (!cell.dayNumber) return
  activeDateKey.value = cell.dateKey
  activeFormattedDate.value = `${cell.dayNumber} ${monthGenitive[currentMonth.value]} ${currentYear.value}`
  isModalOpen.value = true
}

// Открыть запись на сегодняшний день по кнопке «+ Добавить событие»
const openTodayModal = () => {
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  activeDateKey.value = `${today.getFullYear()}-${mm}-${dd}`
  activeFormattedDate.value = `${today.getDate()} ${monthGenitive[today.getMonth()]} ${today.getFullYear()}`
  isModalOpen.value = true
}

const handleSaveEntry = (entry: DayEntry) => {
  entriesMap.value[entry.dateKey] = {
    mood: entry.moodId,
    note: entry.note
  }
  updateAppData({ calendarEntries: entriesMap.value })
}

const handleDeleteEntry = (dateKey: string) => {
  delete entriesMap.value[dateKey]
  updateAppData({ calendarEntries: entriesMap.value })
}
</script>

<template>
  <div class="calendar-page">
    <div class="calendar-board">
      <!-- Верхняя строка: Месяц со стрелками + Легенда настроений + Кнопка добавления -->
      <header class="board-top-bar">
        <div class="month-controls">
          <h1 class="month-title">{{ currentMonthTitle }}</h1>
          <div class="month-arrows">
            <button type="button" class="arrow-btn" aria-label="Предыдущий месяц" @click="prevMonth">
              <ChevronLeft :size="16" />
            </button>
            <button type="button" class="arrow-btn" aria-label="Следующий месяц" @click="nextMonth">
              <ChevronRight :size="16" />
            </button>
          </div>
          <img :src="imgYellowStar" class="header-star-decor" alt="" />
        </div>

        <div class="right-toolbar">
          <!-- Мини-легенда 5 настроений как на референсе -->
          <div class="mood-legend" aria-hidden="true">
            <span v-for="m in moodOptions" :key="m.id" class="legend-item">
              <span class="legend-dot" :style="{ backgroundColor: m.color }"></span>
              <span>{{ m.label }}</span>
            </span>
          </div>

          <button type="button" class="add-event-pill" @click="openTodayModal">
            <Plus :size="16" />
            <span>Добавить запись</span>
          </button>
        </div>
      </header>

      <!-- Плашка текущей даты -->
      <div class="today-row">
        <div class="today-pill">
          <CalendarIcon :size="15" />
          <span>{{ todayLabel }}</span>
        </div>
        <img :src="imgSmallStar" class="sub-star-decor" alt="" />
      </div>

      <!-- Заголовки дней недели (ПН-ПТ серые, СБ-ВС пудрово-розовые как на макете) -->
      <div class="weekdays-row">
        <div
          v-for="(day, idx) in weekDays"
          :key="day"
          class="weekday-pill"
          :class="{ weekend: idx >= 5 }"
        >
          {{ day }}
        </div>
      </div>

      <!-- Сетка дней месяца (изначально пустая, заполняется по клику на день) -->
      <div class="days-grid">
        <template v-for="cell in calendarCells" :key="cell.dateKey">
          <div v-if="!cell.dayNumber" class="empty-cell"></div>

          <button
            v-else
            type="button"
            class="day-card"
            :class="{
              weekend: cell.isWeekend && !entriesMap[cell.dateKey],
              'is-today': cell.isToday && !entriesMap[cell.dateKey],
              'has-entry': Boolean(entriesMap[cell.dateKey])
            }"
            :style="
              entriesMap[cell.dateKey]
                ? {
                    backgroundColor: getMoodMeta(entriesMap[cell.dateKey]!.mood).bgTint,
                    borderColor: getMoodMeta(entriesMap[cell.dateKey]!.mood).color
                  }
                : {}
            "
            @click="openDayModal(cell)"
          >
            <div class="day-top">
              <span class="day-number">{{ cell.dayNumber }}</span>
              <span v-if="cell.isToday" class="today-tag">Сегодня</span>
            </div>

            <!-- Отображается только если пользователь сделал запись в этот день -->
            <div v-if="entriesMap[cell.dateKey]" class="entry-visual">
              <img
                :src="getMoodMeta(entriesMap[cell.dateKey]!.mood).icon"
                :alt="getMoodMeta(entriesMap[cell.dateKey]!.mood).label"
                class="cell-cloud-img"
              />
              <span class="cell-mood-badge">
                {{ getMoodMeta(entriesMap[cell.dateKey]!.mood).label }}
              </span>
              <p v-if="entriesMap[cell.dateKey]!.note" class="cell-note-preview">
                {{ entriesMap[cell.dateKey]!.note }}
              </p>
            </div>
          </button>
        </template>
      </div>
    </div>

    <DayDiaryModal
      :is-open="isModalOpen"
      :date-key="activeDateKey"
      :formatted-date="activeFormattedDate"
      :moods="moodOptions"
      :existing-entry="
        entriesMap[activeDateKey]
          ? {
              dateKey: activeDateKey,
              moodId: entriesMap[activeDateKey]!.mood,
              note: entriesMap[activeDateKey]!.note
            }
          : null
      "
      @close="isModalOpen = false"
      @save="handleSaveEntry"
      @delete="handleDeleteEntry"
    />
  </div>
</template>

<style scoped>
.calendar-page {
  width: 100%;
}

.calendar-board {
  padding: 28px 32px;
  background-color: #ffffff;
  border: 1px solid #e2dfd7;
  border-radius: 32px;
  box-shadow: 0 12px 32px rgba(26, 43, 52, 0.04);
}

.board-top-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.month-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.month-title {
  margin: 0;
  font-size: 26px;
  font-weight: 900;
  color: #1a2b34;
}

.month-arrows {
  display: flex;
  gap: 6px;
}

.arrow-btn {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #f9f8f4;
  border: 1px solid #e2dfd7;
  border-radius: 50%;
  color: #1a2b34;
  cursor: pointer;
}

.arrow-btn:hover {
  border-color: #2c7b96;
}

.header-star-decor {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.right-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.mood-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  font-weight: 700;
  color: #4e616b;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.add-event-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(230, 72, 125, 0.25);
}

.add-event-pill:hover {
  background-color: #d6386d;
}

.today-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.today-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  font-size: 13px;
  font-weight: 700;
  color: #1a2b34;
  background-color: #f9f8f4;
  border: 1px solid #e2dfd7;
  border-radius: 12px;
}

.sub-star-decor {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.weekdays-row {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.weekday-pill {
  padding: 7px 10px;
  text-align: center;
  font-size: 12px;
  font-weight: 800;
  color: #4e616b;
  background-color: #f1efe9;
  border-radius: 10px;
}

.weekday-pill.weekend {
  background-color: #fce8ea;
  color: #e6487d;
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 12px;
}

.empty-cell {
  aspect-ratio: 1 / 1;
}

.day-card {
  aspect-ratio: 1 / 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 10px 12px;
  text-align: left;
  background-color: #fcfbf9;
  border: 1.5px solid #e6e2d8;
  border-radius: 18px;
  color: #1a2b34;
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.day-card:hover {
  transform: translateY(-2px);
  border-color: #2c7b96;
  box-shadow: 0 8px 16px rgba(26, 43, 52, 0.06);
}

.day-card.weekend {
  background-color: #fdf2f4;
  border-color: #f6d5da;
}

.day-card.is-today {
  background-color: #fdf8d8;
  border: 2px solid #e8d468;
}

.day-top {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
}

.day-number {
  font-size: 14px;
  font-weight: 800;
}

.today-tag {
  font-size: 11px;
  font-weight: 800;
  color: #2c7b96;
}

.entry-visual {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
  margin: auto 0;
}

.cell-cloud-img {
  width: 52px;
  height: 52px;
  object-fit: contain;
}

.cell-mood-badge {
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 800;
  color: #1a2b34;
  background-color: rgba(255, 255, 255, 0.85);
  border-radius: 999px;
}

.cell-note-preview {
  margin: 0;
  max-width: 100%;
  font-size: 10px;
  color: #4e616b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 960px) {
  .mood-legend {
    display: none;
  }

  .days-grid,
  .weekdays-row {
    gap: 6px;
  }

  .day-card {
    padding: 6px;
    border-radius: 12px;
  }

  .cell-cloud-img {
    width: 34px;
    height: 34px;
  }

  .cell-mood-badge,
  .cell-note-preview {
    display: none;
  }
}
</style>
