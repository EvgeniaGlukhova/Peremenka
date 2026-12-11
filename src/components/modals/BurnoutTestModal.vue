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
  background-color: rgba(26, 43, 52, 0.5);
  backdrop-filter: blur(4px);
}

.modal-card {
  position: relative;
  width: 100%;
  max-width: 560px;
  padding: 32px 28px;
  background-color: #ffffff;
  color: #1a2b34;
  border: 2px solid #dce9fe;
  border-radius: 32px;
  box-shadow: 0 24px 40px rgba(44, 123, 150, 0.16);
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
  background-color: #f9f8f4;
  border: 1px solid #e2dfd7;
  border-radius: 50%;
  color: #4e616b;
  cursor: pointer;
}

.close-btn:hover {
  background-color: #fce8ea;
  color: #e6487d;
}

.progress-header {
  margin-bottom: 24px;
  padding-right: 36px;
}

.step-label {
  display: inline-block;
  padding: 3px 12px;
  margin-bottom: 10px;
  font-size: 12px;
  font-weight: 800;
  color: #2c7b96;
  background-color: #dce9fe;
  border-radius: 999px;
}

.mini-progress-track {
  height: 8px;
  background-color: #f1efe9;
  border-radius: 999px;
  overflow: hidden;
}

.mini-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #2c7b96 0%, #e6487d 100%);
  border-radius: 999px;
  transition: width 0.25s ease;
}

.question-title {
  margin: 0 0 20px;
  font-size: 22px;
  line-height: 1.32;
  font-weight: 900;
  color: #1a2b34;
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
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  color: #1a2b34;
  background-color: #f9f8f4;
  border: 1.5px solid #e2dfd7;
  border-radius: 18px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.option-btn:hover {
  border-color: #2c7b96;
  background-color: #edf3fe;
  transform: translateX(3px);
}

.opt-arrow {
  flex-shrink: 0;
  color: #2c7b96;
}

/* Экран результата и пейволла */
.result-badge {
  display: inline-block;
  padding: 4px 14px;
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 800;
  color: #1a2b34;
  background-color: #faf19e;
  border-radius: 999px;
}

.result-title {
  margin: 0 0 10px;
  font-size: 24px;
  font-weight: 900;
  color: #2c7b96;
}

.result-summary {
  margin: 0 0 20px;
  font-size: 15px;
  line-height: 1.5;
  color: #4e616b;
}

.paywall-box {
  position: relative;
  padding: 24px 20px;
  border: 2px solid #dce9fe;
  border-radius: 24px;
  background: linear-gradient(145deg, #fdf8d8 0%, #edf3fe 100%);
  overflow: hidden;
  margin-bottom: 16px;
}

.blurred-cards-preview {
  display: flex;
  flex-direction: column;
  gap: 10px;
  filter: blur(4px);
  opacity: 0.55;
  user-select: none;
}

.blur-card {
  padding: 14px;
  background-color: #ffffff;
  border: 1px solid #e2dfd7;
  border-radius: 14px;
  font-weight: 700;
}

.paywall-overlay {
  position: relative;
  z-index: 2;
  margin-top: -110px;
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 10px 24px rgba(44, 123, 150, 0.12);
}

.lock-circle {
  width: 44px;
  height: 44px;
  margin: 0 auto 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #fce8ea;
  color: #e6487d;
}

.paywall-text {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.45;
  color: #1a2b34;
}

.register-cta-btn {
  width: 100%;
  padding: 14px 20px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(230, 72, 125, 0.28);
}

.register-cta-btn:hover {
  background-color: #d6386d;
}

.restart-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: #4e616b;
  cursor: pointer;
}

.restart-link:hover {
  color: #2c7b96;
}
</style>

