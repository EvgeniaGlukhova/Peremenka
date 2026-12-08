<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, Image as ImageIcon, Trash2 } from 'lucide-vue-next'

export interface MoodOption {
  id: string
  label: string
}

export interface DayEntry {
  dateKey: string
  moodId: string
  note: string
}

const props = defineProps<{
  isOpen: boolean
  dateKey: string
  formattedDate: string
  moods: MoodOption[]
  existingEntry: DayEntry | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', entry: DayEntry): void
  (e: 'delete', dateKey: string): void
}>()

const selectedMood = ref('good')
const noteText = ref('')

// Подставляем сохранённые данные при открытии конкретного дня
watch(
  () => props.isOpen,
  (opened) => {
    if (opened) {
      selectedMood.value = props.existingEntry?.moodId || props.moods[0]?.id || 'good'
      noteText.value = props.existingEntry?.note || ''
    }
  }
)

const handleSave = () => {
  emit('save', {
    dateKey: props.dateKey,
    moodId: selectedMood.value,
    note: noteText.value.trim()
  })
  emit('close')
}

const handleDelete = () => {
  emit('delete', props.dateKey)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-header">
          <div>
            <span class="modal-subtitle">Запись в дневник</span>
            <h2 class="modal-title">{{ formattedDate }}</h2>
          </div>
          <button type="button" class="close-btn" aria-label="Закрыть" @click="emit('close')">
            <X :size="18" />
          </button>
        </div>

        <!-- Выбор настроения (заглушки под будущие фото) -->
        <div class="mood-section">
          <label class="field-label">Как прошёл день? (выберите настроение)</label>
          <div class="mood-grid">
            <button
              v-for="mood in moods"
              :key="mood.id"
              type="button"
              class="mood-card-btn"
              :class="{ active: selectedMood === mood.id }"
              @click="selectedMood = mood.id"
            >
              <!-- Заглушка под будущее фото настроения -->
              <div class="mood-photo-placeholder">
                <ImageIcon :size="18" />
                <span>Фото</span>
              </div>
              <span class="mood-label">{{ mood.label }}</span>
            </button>
          </div>
        </div>

        <!-- Текстовое поле для мыслей -->
        <div class="note-section">
          <label for="diary-note" class="field-label">Мои мысли и заметки</label>
          <textarea
            id="diary-note"
            v-model="noteText"
            rows="5"
            placeholder="Напишите, что важного произошло сегодня, о чём думаете или за что благодарны..."
          ></textarea>
        </div>

        <!-- Нижние кнопки -->
        <div class="modal-footer">
          <button
            v-if="existingEntry"
            type="button"
            class="delete-btn"
            @click="handleDelete"
          >
            <Trash2 :size="16" />
            <span>Удалить запись</span>
          </button>
          <div v-else></div>

          <div class="right-actions">
            <button type="button" class="cancel-btn" @click="emit('close')">
              Отмена
            </button>
            <button type="button" class="save-btn" @click="handleSave">
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: rgba(17, 24, 39, 0.55);
  backdrop-filter: blur(3px);
}

.modal-card {
  width: 100%;
  max-width: 540px;
  padding: 28px;
  background-color: var(--bg-card, #ffffff);
  color: var(--text-primary, #111827);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 28px;
  box-shadow: 0 24px 38px rgba(0, 0, 0, 0.18);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 22px;
}

.modal-subtitle {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
  margin-bottom: 4px;
}

.modal-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
}

.close-btn {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-subtle, #f3f4f6);
  border: none;
  border-radius: 50%;
  color: var(--text-primary, #111827);
  cursor: pointer;
}

.field-label {
  display: block;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary, #4b5563);
}

/* Выбор настроения */
.mood-section {
  margin-bottom: 20px;
}

.mood-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.mood-card-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px;
  background-color: var(--bg-subtle, #f9fafb);
  border: 2px solid var(--border-color, #e5e7eb);
  border-radius: 16px;
  color: var(--text-secondary, #4b5563);
  cursor: pointer;
  transition: all 0.15s ease;
}

.mood-card-btn:hover {
  border-color: var(--text-primary, #111827);
}

.mood-card-btn.active {
  background-color: var(--bg-card, #ffffff);
  border-color: var(--text-primary, #111827);
  color: var(--text-primary, #111827);
  transform: translateY(-2px);
}

.mood-photo-placeholder {
  width: 44px;
  height: 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px dashed #9ca3af;
  border-radius: 12px;
  font-size: 9px;
  color: #6b7280;
}

.mood-label {
  font-size: 11px;
  font-weight: 600;
  text-align: center;
}

/* Текстовое поле */
.note-section {
  margin-bottom: 24px;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  font-size: 14px;
  font-family: inherit;
  line-height: 1.5;
  color: var(--text-primary, #111827);
  background-color: var(--bg-subtle, #f9fafb);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 16px;
  resize: vertical;
  outline: none;
}

textarea:focus {
  border-color: var(--text-primary, #111827);
  background-color: var(--bg-card, #ffffff);
}

/* Подвал модалки */
.modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.right-actions {
  display: flex;
  gap: 10px;
}

.delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #dc2626;
  background: none;
  border: none;
  border-radius: 12px;
  cursor: pointer;
}

.delete-btn:hover {
  background-color: rgba(220, 38, 38, 0.1);
}

.cancel-btn {
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary, #4b5563);
  background-color: var(--bg-subtle, #f3f4f6);
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.save-btn {
  padding: 10px 22px;
  font-size: 14px;
  font-weight: 600;
  color: var(--btn-text, #ffffff);
  background-color: var(--btn-bg, #111827);
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

@media (max-width: 540px) {
  .mood-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>