<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-vue-next'
import DayDiaryModal, { type DayEntry, type MoodOption } from '@/components/modals/DayDiaryModal.vue'
import { getAppData, updateAppData } from '@/data/storage'


// Варианты настроения (позже сюда подставим пути к вашим фото)
const moodOptions: MoodOption[] = [
  { id: 'good', label: 'Отлично' },
  { id: 'normal', label: 'Нормально' },
  { id: 'tired', label: 'Устал' },
  { id: 'critical', label: 'На грани' }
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

// Текущая дата и выбранный для просмотра месяц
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

// Записи дневника из памяти браузера (ключ: 'YYYY-MM-DD')
const entriesMap = ref(getAppData().calendarEntries)


// Формируем ячейки сетки месяца (с пустыми отступами до 1-го числа, как на референсе)
interface CalendarCell {
  dayNumber: number | null
  dateKey: string
  isToday: boolean
}

const calendarCells = computed<CalendarCell[]>(() => {
  const year = currentYear.value
  const month = currentMonth.value

  const firstDayOfMonth = new Date(year, month, 1).getDay() // 0 (ВС) - 6 (СБ)
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1 // Сдвиг под ПН=0
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells: CalendarCell[] = []

  // Пустые ячейки перед 1-м числом месяца
  for (let i = 0; i < startOffset; i++) {
    cells.push({ dayNumber: null, dateKey: `empty-${i}`, isToday: false })
  }

  // Дни месяца
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    const dateKey = `${year}-${mm}-${dd}`

    const isToday =
      d === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()

    cells.push({ dayNumber: d, dateKey, isToday })
  }

  return cells
})

const getMoodLabel = (moodId: string) => {
  return moodOptions.find((m) => m.id === moodId)?.label || ''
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

const handleSaveEntry = (entry: DayEntry) => {
  entriesMap.value[entry.dateKey] = {
    mood: entry.moodId as 'good' | 'normal' | 'tired' | 'critical',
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
    <!-- Белая канбан-доска календаря как на референсе -->
    <div class="calendar-board">
      <!-- Шапка календаря: месяц со стрелками слева, сегодняшняя дата справа -->
      <header class="board-header">
        <div class="month-controls">
          <h1 class="month-title">{{ currentMonthTitle }}</h1>
          <div class="month-arrows">
            <button type="button" class="arrow-btn" aria-label="Предыдущий месяц" @click="prevMonth">
              <ChevronLeft :size="18" />
            </button>
            <button type="button" class="arrow-btn" aria-label="Следующий месяц" @click="nextMonth">
              <ChevronRight :size="18" />
            </button>
          </div>
        </div>

        <span class="today-badge">{{ todayLabel }}</span>
      </header>

      <!-- Дни недели (ПН - ВС) -->
      <div class="weekdays-row">
        <div v-for="day in weekDays" :key="day" class="weekday-cell">
          {{ day }}
        </div>
      </div>

      <!-- Сетка дней месяца -->
      <div class="days-grid">
        <template v-for="cell in calendarCells" :key="cell.dateKey">
          <!-- Пустая ячейка в начале месяца -->
          <div v-if="!cell.dayNumber" class="empty-cell"></div>

          <!-- Кликабельный квадратик дня -->
          <button
            v-else
            type="button"
            class="day-card"
            :class="{
              'has-entry': Boolean(entriesMap[cell.dateKey]),
              'is-today': cell.isToday
            }"
            @click="openDayModal(cell)"
          >
            <div class="day-top">
              <span class="day-number">{{ cell.dayNumber }}</span>
              <span v-if="cell.isToday" class="today-dot" title="Сегодня"></span>
            </div>

            <!-- Если в этот день сделана запись в дневнике — показываем настроение и метку -->
            <div v-if="entriesMap[cell.dateKey]" class="entry-preview">
              <div class="mini-mood-icon">
                <ImageIcon :size="13" />
                <span>{{ getMoodLabel(entriesMap[cell.dateKey]!.mood) }}</span>
              </div>
              <p v-if="entriesMap[cell.dateKey]!.note" class="entry-snippet">
                {{ entriesMap[cell.dateKey]!.note }}
              </p>
            </div>
          </button>
        </template>
      </div>
    </div>

    <!-- Модальное окно личного дневника -->
    <DayDiaryModal
      :is-open="isModalOpen"
      :date-key="activeDateKey"
      :formatted-date="activeFormattedDate"
      :moods="moodOptions"
      :existing-entry="entriesMap[activeDateKey] ? { dateKey: activeDateKey, moodId: entriesMap[activeDateKey]!.mood, note: entriesMap[activeDateKey]!.note } : null"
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

/* Внешняя карточка-доска как на референсе */
.calendar-board {
  padding: 32px;
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 28px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.03);
}

.board-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 28px;
}

.month-controls {
  display: flex;
  align-items: center;
  gap: 14px;
}

.month-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary, #111827);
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
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 50%;
  color: var(--text-primary, #111827);
  cursor: pointer;
}

.arrow-btn:hover {
  border-color: var(--text-primary, #111827);
}

.today-badge {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

/* Заголовки дней недели */
.weekdays-row {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}

.weekday-cell {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary, #9ca3af);
  padding-left: 8px;
}

/* Сетка дней */
.days-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 14px;
}

.empty-cell {
  aspect-ratio: 1 / 1;
}

/* Квадратик дня (по умолчанию светло-серый, как на референсе) */
.day-card {
  aspect-ratio: 1 / 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12px;
  text-align: left;
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid transparent;
  border-radius: 18px;
  color: var(--text-secondary, #6b7280);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.day-card:hover {
  transform: translateY(-2px);
  border-color: var(--text-primary, #111827);
}

/* Выделенный день с записью (приподнятая белая карточка с тенью, как на референсе) */
.day-card.has-entry {
  background-color: var(--bg-card, #ffffff);
  border-color: var(--border-color, #e5e7eb);
  color: var(--text-primary, #111827);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
}

.day-card.is-today {
  border: 2px solid var(--text-primary, #111827);
}

.day-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.day-number {
  font-size: 15px;
  font-weight: 700;
}

.today-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--text-primary, #111827);
}

.entry-preview {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  overflow: hidden;
}

.mini-mood-icon {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-primary, #111827);
}

.entry-snippet {
  margin: 0;
  font-size: 11px;
  color: var(--text-secondary, #6b7280);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 900px) {
  .calendar-board {
    padding: 18px;
  }

  .days-grid,
  .weekdays-row {
    gap: 8px;
  }

  .day-card {
    padding: 8px;
    border-radius: 12px;
  }

  .entry-snippet {
    display: none;
  }
}
</style>

