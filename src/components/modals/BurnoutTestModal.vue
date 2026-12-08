<script setup lang="ts">
import { ref, computed } from 'vue'
import { X, Lock, ArrowRight, RotateCcw } from 'lucide-vue-next'
import {
  testQuestions,
  calculateStageFromPoints,
  stageDescriptions,
  updateAppData
} from '@/data/storage'

defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'open-register'): void
}>()

const currentStep = ref(0)
const answers = ref<number[]>([])
const calculatedStage = ref<1 | 2 | 3 | null>(null)

const currentQuestion = computed(() => testQuestions[currentStep.value])
const isFinished = computed(() => calculatedStage.value !== null)

const selectOption = (points: number) => {
  answers.value[currentStep.value] = points

  if (currentStep.value + 1 < testQuestions.length) {
    currentStep.value++
  } else {
    const total = answers.value.reduce((sum, val) => sum + val, 0)
    const stage = calculateStageFromPoints(total)
    calculatedStage.value = stage
    // Сохраняем временный результат в localStorage для передачи при регистрации
    updateAppData({ tempStage: stage })
  }
}

const restartTest = () => {
  currentStep.value = 0
  answers.value = []
  calculatedStage.value = null
}

const handleUnlockClick = () => {
  emit('close')
  emit('open-register')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-card" role="dialog" aria-modal="true">
        <button type="button" class="close-btn" aria-label="Закрыть" @click="emit('close')">
          <X :size="18" />
        </button>

        <!-- ЭКРАН 1: ВОПРОСЫ ТЕСТА -->
        <div v-if="!isFinished && currentQuestion" class="test-body">
          <div class="progress-header">
            <span class="step-label">Вопрос {{ currentStep + 1 }} из {{ testQuestions.length }}</span>
            <div class="mini-progress-track">
              <div
                class="mini-progress-fill"
                :style="{ width: ((currentStep + 1) / testQuestions.length) * 100 + '%' }"
              ></div>
            </div>
          </div>

          <h2 class="question-title">{{ currentQuestion.text }}</h2>

          <div class="options-list">
            <button
              v-for="(opt, idx) in currentQuestion.options"
              :key="idx"
              type="button"
              class="option-btn"
              @click="selectOption(opt.points)"
            >
              <span>{{ opt.label }}</span>
              <ArrowRight :size="16" class="opt-arrow" />
            </button>
          </div>
        </div>

        <!-- ЭКРАН 2: РЕЗУЛЬТАТ + ПЕЙВОЛЛ ЗА РЕГИСТРАЦИЮ -->
        <div v-else-if="calculatedStage" class="result-body">
          <span class="result-badge">Диагностика завершена</span>
          <h2 class="result-title">{{ stageDescriptions[calculatedStage].title }}</h2>
          <p class="result-summary">{{ stageDescriptions[calculatedStage].summary }}</p>

          <!-- Закрытые (размытые) персональные материалы -->
          <div class="paywall-box">
            <div class="blurred-cards-preview" aria-hidden="true">
              <div class="blur-card">Персональная статья под стадию {{ calculatedStage }}</div>
              <div class="blur-card">Упражнение на 3 минуты</div>
              <div class="blur-card">Видеопрактика восстановления</div>
            </div>

            <div class="paywall-overlay">
              <div class="lock-circle">
                <Lock :size="20" />
              </div>
              <p class="paywall-text">
                Мы подобрали <strong>5 материалов</strong> специально под ваш результат.<br />
                Зарегистрируйтесь за 15 секунд, чтобы открыть их и сохранить прогресс.
              </p>

              <button type="button" class="register-cta-btn" @click="handleUnlockClick">
                Открыть персональные материалы
              </button>
            </div>
          </div>

          <button type="button" class="restart-link" @click="restartTest">
            <RotateCcw :size="14" />
            <span>Пройти тест заново</span>
          </button>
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
  background-color: rgba(17, 24, 39, 0.6);
  backdrop-filter: blur(3px);
}

.modal-card {
  position: relative;
  width: 100%;
  max-width: 560px;
  padding: 32px 28px;
  background-color: #ffffff;
  color: #111827;
  border-radius: 28px;
  box-shadow: 0 24px 38px rgba(0, 0, 0, 0.2);
}

.close-btn {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6;
  border: none;
  border-radius: 50%;
  cursor: pointer;
}

.progress-header {
  margin-bottom: 24px;
  padding-right: 36px;
}

.step-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}

.mini-progress-track {
  height: 6px;
  background-color: #e5e7eb;
  border-radius: 999px;
  overflow: hidden;
}

.mini-progress-fill {
  height: 100%;
  background-color: #111827;
  transition: width 0.25s ease;
}

.question-title {
  margin: 0 0 20px;
  font-size: 22px;
  line-height: 1.3;
  font-weight: 700;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 18px;
  text-align: left;
  font-size: 15px;
  font-weight: 500;
  color: #111827;
  background-color: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.option-btn:hover {
  border-color: #111827;
  background-color: #ffffff;
}

/* Экран результата и пейволла */
.result-badge {
  display: inline-block;
  padding: 4px 12px;
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 700;
  background-color: #f3f4f6;
  border-radius: 999px;
}

.result-title {
  margin: 0 0 10px;
  font-size: 23px;
  font-weight: 800;
}

.result-summary {
  margin: 0 0 20px;
  font-size: 15px;
  line-height: 1.5;
  color: #4b5563;
}

.paywall-box {
  position: relative;
  padding: 24px 20px;
  border: 2px solid #111827;
  border-radius: 22px;
  background-color: #f9fafb;
  overflow: hidden;
  margin-bottom: 16px;
}

.blurred-cards-preview {
  display: flex;
  flex-direction: column;
  gap: 10px;
  filter: blur(4px);
  opacity: 0.45;
  user-select: none;
}

.blur-card {
  padding: 14px;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  font-weight: 700;
}

.paywall-overlay {
  position: relative;
  z-index: 2;
  margin-top: -110px;
  padding: 18px;
  background-color: rgba(255, 255, 255, 0.94);
  border-radius: 18px;
  text-align: center;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.lock-circle {
  width: 42px;
  height: 42px;
  margin: 0 auto 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #111827;
  color: #ffffff;
}

.paywall-text {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.45;
  color: #111827;
}

.register-cta-btn {
  width: 100%;
  padding: 13px 20px;
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
  background-color: #111827;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.restart-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  cursor: pointer;
}
</style>
