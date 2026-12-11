<script setup lang="ts">
import { ref, watch } from 'vue'
import { X, Trash2 } from 'lucide-vue-next'

export interface MoodOption {
  id: 'great' | 'good' | 'normal' | 'tired' | 'critical'
  label: string
  color: string
  bgTint: string
  icon: string
}

export interface DayEntry {
  dateKey: string
  moodId: 'great' | 'good' | 'normal' | 'tired' | 'critical'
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

const selectedMood = ref<'great' | 'good' | 'normal' | 'tired' | 'critical'>('great')
const noteText = ref('')

watch(
  () => props.isOpen,
  (opened) => {
    if (opened) {
      selectedMood.value = props.existingEntry?.moodId || 'great'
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

        <!-- Выбор из 5 облачков настроения -->
        <div class="mood-section">
          <label class="field-label">Как прошёл день?</label>
          <div class="mood-grid">
            <button
              v-for="mood in moods"
              :key="mood.id"
              type="button"
              class="mood-card-btn"
              :class="{ active: selectedMood === mood.id }"
              :style="
                selectedMood === mood.id
                  ? { backgroundColor: mood.bgTint, borderColor: mood.color }
                  : {}
              "
              @click="selectedMood = mood.id"
            >
              <img :src="mood.icon" :alt="mood.label" class="mood-cloud-img" />
              <span class="mood-label">{{ mood.label }}</span>
            </button>
          </div>
        </div>

        <!-- Поле для заметки -->
        <div class="note-section">
          <label for="diary-note" class="field-label">Заметка дня (необязательно)</label>
          <textarea
            id="diary-note"
            v-model="noteText"
            rows="4"
            placeholder="Например: Было 6 уроков и педсовет, вечером сделал дыхательную паузу..."
          ></textarea>
        </div>

        <div class="modal-footer">
          <button
            v-if="existingEntry"
            type="button"
            class="delete-btn"
            @click="handleDelete"
          >
            <Trash2 :size="16" />
            <span>Очистить день</span>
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
  background-color: rgba(26, 43, 52, 0.5);
  backdrop-filter: blur(4px);
}

.modal-card {
  width: 100%;
  max-width: 560px;
  padding: 28px;
  background-color: #ffffff;
  color: #1a2b34;
  border: 2px solid #dce9fe;
  border-radius: 32px;
  box-shadow: 0 24px 40px rgba(44, 123, 150, 0.16);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 22px;
}

.modal-subtitle {
  display: inline-block;
  padding: 3px 10px;
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 800;
  color: #2c7b96;
  background-color: #dce9fe;
  border-radius: 999px;
}

.modal-title {
  margin: 0;
  font-size: 24px;
  font-weight: 900;
  color: #1a2b34;
}

.close-btn {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #f9f8f4;
  border: 1px solid #e2dfd7;
  border-radius: 50%;
  color: #4e616b;
  cursor: pointer;
}

.field-label {
  display: block;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 700;
  color: #4e616b;
}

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
  background-color: #f9f8f4;
  border: 2px solid #e2dfd7;
  border-radius: 18px;
  color: #4e616b;
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.mood-card-btn:hover {
  transform: translateY(-2px);
}

.mood-card-btn.active {
  color: #1a2b34;
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(26, 43, 52, 0.08);
}

.mood-cloud-img {
  width: 46px;
  height: 46px;
  object-fit: contain;
}

.mood-label {
  font-size: 11px;
  font-weight: 800;
  text-align: center;
}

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
  color: #1a2b34;
  background-color: #f9f8f4;
  border: 1.5px solid #e2dfd7;
  border-radius: 18px;
  resize: vertical;
  outline: none;
}

textarea:focus {
  border-color: #2c7b96;
  background-color: #ffffff;
}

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
  font-weight: 700;
  color: #e6487d;
  background: none;
  border: none;
  border-radius: 12px;
  cursor: pointer;
}

.cancel-btn {
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 700;
  color: #4e616b;
  background-color: #f1efe9;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.save-btn {
  padding: 10px 24px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(230, 72, 125, 0.25);
}

@media (max-width: 540px) {
  .mood-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
