<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ClipboardCheck, ListChecks, Sparkles, TrendingUp, ArrowUpRight } from 'lucide-vue-next'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import AuthModal from '@/components/modals/AuthModal.vue'
import BurnoutTestModal from '@/components/modals/BurnoutTestModal.vue'
import { getAppData } from '@/data/storage'
import SquareInfoModal from '@/components/modals/SquareInfoModal.vue'

const router = useRouter()
const isUserRegistered = ref(getAppData().isRegistered)

// 4 шага пути учителя на сайте (шахматная блок-схема с SVG-кривой)
const roadmapSteps = [
  {
    step: '01',
    title: 'Экспресс-тест',
    desc: '8 коротких вопросов за 2 минуты без регистрации определят ваш текущий уровень усталости.',
    icon: ClipboardCheck
  },
  {
    step: '02',
    title: 'Личные задания',
    desc: 'Система подберёт мягкие ежедневные привычки и план под вашу стадию выгорания.',
    icon: ListChecks
  },
  {
    step: '03',
    title: 'Упражнения на перемене',
    desc: 'Короткие практики на 3–5 минут, которые можно сделать прямо между уроками.',
    icon: Sparkles
  },
  {
    step: '04',
    title: 'Ваш результат',
    desc: 'Дневник настроения в календаре и наглядная динамика восстановления сил.',
    icon: TrendingUp
  }
]

// Слайдер живых ситуаций / цитат учителей
const quotes = ref([
  {
    id: 1,
    tag: '- Знакомая ситуация 1 -',
    beforeHighlight: 'Вечером сил не остаётся даже на ',
    highlight: 'проверку тетрадей',
    afterHighlight: ', а впереди ещё подготовка к завтрашним урокам',
    subtext: 'Узнаёте себя? Это первый сигнал эмоционального истощения.'
  },
  {
    id: 2,
    tag: '- Знакомая ситуация 2 -',
    beforeHighlight: 'Начали раздражать обычные ',
    highlight: 'вопросы учеников',
    afterHighlight: ', хотя раньше вы искренне любили свою работу',
    subtext: 'Раздражение — защитная реакция психики на хроническую перегрузку.'
  },
  {
    id: 3,
    tag: '- Знакомая ситуация 3 -',
    beforeHighlight: 'Выходные пролетают за один миг, а в понедельник ',
    highlight: 'усталость остаётся',
    afterHighlight: ' такой же, как в пятницу вечером',
    subtext: 'Пройдите диагностику за 2 минуты, чтобы подобрать бережный режим.'
  }
])

const currentQuoteIndex = ref(0)
const activeQuote = computed(() => quotes.value[currentQuoteIndex.value]!)

const prevQuote = () => {
  currentQuoteIndex.value = (currentQuoteIndex.value - 1 + quotes.value.length) % quotes.value.length
}

const nextQuote = () => {
  currentQuoteIndex.value = (currentQuoteIndex.value + 1) % quotes.value.length
}

// Модальные окна
const isTestModalOpen = ref(false)
const isAuthModalOpen = ref(false)
const authInitialMode = ref<'login' | 'register'>('login')

const openLogin = () => {
  if (getAppData().isRegistered) {
    router.push('/app/account')
    return
  }
  authInitialMode.value = 'login'
  isAuthModalOpen.value = true
}

const openRegisterFromTest = () => {
  authInitialMode.value = 'register'
  isAuthModalOpen.value = true
}

const handleAuthSuccess = () => {
  router.push('/app/account')
}

interface FramedCardItem {
  id: number
  title: string
  description: string
}

const featureCards = ref<FramedCardItem[]>([
  {
    id: 1,
    title: 'Точная оценка состояния',
    description: 'Определяем вашу текущую стадию усталости без сложных медицинских терминов.'
  },
  {
    id: 2,
    title: 'Дневник школьной нагрузки',
    description: 'Помогает увидеть, какие дни и задачи забирают больше всего энергии.'
  },
  {
    id: 3,
    title: 'Поддержка под ваш ритм',
    description: 'Подбираем только те статьи и паузы, которые реально успеть на перемене.'
  }
])

const isCardModalOpen = ref(false)
const selectedCard = ref<FramedCardItem | null>(null)

const openCardModal = (card: FramedCardItem) => {
  selectedCard.value = card
  isCardModalOpen.value = true
}
</script>

<template>
  <div id="top" class="home-page">
    <AppHeader @open-login="openLogin" />

    <main class="main-container">
      <!-- 1. ГЛАВНЫЙ ЭКРАН (HERO — КРЮЧОК ДЛЯ УЧИТЕЛЯ) -->
      <section class="hero-section">
        <div class="hero-top-tags">
          <span class="tag-pill">Пространство поддержки педагогов</span>
          <span class="tag-pill">2026</span>
        </div>

        <div class="hero-center">
          <div class="image-placeholder">
            Место для иллюстрации / маскота
          </div>

          <h1 class="hero-title">
            Усталость после уроков — это норма,<br />
            <span class="inline-badge">выгорание</span> — сигнал остановиться
          </h1>

          <p class="hero-lead">
            Узнайте свой уровень эмоционального ресурса за 2 минуты и получите персональный план восстановления
          </p>
        </div>

        <div class="hero-bottom">
          <div class="hero-stats">
            <p class="stats-subtitle">Быстрая самодиагностика без регистрации</p>
            <p class="stats-item">8 КОРОТКИХ ВОПРОСОВ</p>
            <p class="stats-item">ПЕРСОНАЛЬНЫЕ ПРАКТИКИ НА 3 МИНУТЫ</p>
          </div>

          <button
            v-if="!isUserRegistered"
            type="button"
            class="hero-cta-btn"
            @click="isTestModalOpen = true"
          >
            <span>Проверить уровень выгорания (2 минуты)</span>
            <span class="btn-icon"><ArrowUpRight :size="18" /></span>
          </button>

          <button
            v-else
            type="button"
            class="hero-cta-btn"
            @click="router.push('/app/account')"
          >
            <span>Перейти в личный кабинет</span>
            <span class="btn-icon"><ArrowUpRight :size="18" /></span>
          </button>
        </div>
      </section>

      <!-- 2. БЛОК-СХЕМА ПУТИ УЧИТЕЛЯ (4 КАРТОЧКИ В ШАХМАТНОМ ПОРЯДКЕ + SVG-КРИВАЯ) -->
      <section id="about" class="roadmap-section">
        <div class="roadmap-header">
          <h2 class="section-title">Как устроен ваш путь в Переменке</h2>
          <p class="section-subtitle">От честной диагностики состояния до спокойных рабочих будней</p>
        </div>

        <div class="roadmap-canvas">
          <!-- Плавная пунктирная SVG-кривая со стрелками, соединяющая 4 карточки -->
          <svg
            class="roadmap-svg-line"
            viewBox="0 0 1100 260"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="8"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#111827" />
              </marker>
            </defs>

            <!-- Дуга 1 -> 2 (сверху вниз) -->
            <path
              d="M 140 70 C 230 70, 260 190, 360 190"
              stroke="#6b7280"
              stroke-width="2.5"
              stroke-dasharray="7 7"
              marker-end="url(#arrowhead)"
            />
            <!-- Дуга 2 -> 3 (снизу вверх) -->
            <path
              d="M 430 190 C 520 190, 550 70, 650 70"
              stroke="#6b7280"
              stroke-width="2.5"
              stroke-dasharray="7 7"
              marker-end="url(#arrowhead)"
            />
            <!-- Дуга 3 -> 4 (сверху вниз) -->
            <path
              d="M 720 70 C 810 70, 840 190, 940 190"
              stroke="#6b7280"
              stroke-width="2.5"
              stroke-dasharray="7 7"
              marker-end="url(#arrowhead)"
            />
          </svg>

          <!-- 4 карточки в шахматном порядке -->
          <div class="roadmap-grid">
            <article
              v-for="(item, idx) in roadmapSteps"
              :key="item.step"
              class="roadmap-card"
              :class="idx % 2 === 0 ? 'step-high' : 'step-low'"
            >
              <div class="roadmap-card-top">
                <span class="step-num">{{ item.step }}</span>
                <div class="step-icon-box">
                  <component :is="item.icon" :size="18" />
                </div>
              </div>
              <h3 class="roadmap-card-title">{{ item.title }}</h3>
              <p class="roadmap-card-desc">{{ item.desc }}</p>
            </article>
          </div>
        </div>
      </section>


            <!-- БЛОК С ДЕКОРАТИВНЫМ ОБОДКОМ И 3 КАРТОЧКАМИ -->
      <section id="directions" class="framed-cards-section">
        <div class="framed-header">
          <h2 class="framed-title">Что ждёт вас внутри</h2>
          <p class="framed-subtitle">
            Инструменты для сохранения ресурса,<br />
            которые откроются сразу после теста
          </p>
        </div>

        <div class="cards-three-grid">
          <article
            v-for="card in featureCards"
            :key="card.id"
            class="rect-card"
          >
            <div class="rect-card-top">
              <h3 class="rect-card-title">{{ card.title }}</h3>
              <button
                type="button"
                class="rect-card-btn"
                aria-label="Подробнее"
                @click="openCardModal(card)"
              >
                ↗
              </button>
            </div>

            <hr class="rect-card-divider" />

            <p class="rect-card-desc">{{ card.description }}</p>

            <div class="rect-card-image">
              Место для иллюстрации
            </div>
          </article>
        </div>

        <div class="framed-dots" aria-hidden="true">
          <span class="dot active"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </section>


      <!-- 3. СЛАЙДЕР С ЦИТАТАМИ / ЖИВЫМИ СИТУАЦИЯМИ УЧИТЕЛЕЙ -->
      <section id="format" class="quotes-slider-section">
        <div class="quotes-controls">
          <button type="button" class="quote-arrow-btn" aria-label="Назад" @click="prevQuote">
            ←
          </button>
          <button type="button" class="quote-arrow-btn" aria-label="Вперёд" @click="nextQuote">
            →
          </button>
        </div>

        <div class="quote-box">
          <span class="quote-tag">{{ activeQuote.tag }}</span>

          <blockquote class="quote-text">
            {{ activeQuote.beforeHighlight }}
            <span class="quote-highlight">{{ activeQuote.highlight }}</span>
            {{ activeQuote.afterHighlight }}
          </blockquote>

          <p class="quote-subtext">{{ activeQuote.subtext }}</p>

          <!-- Повтор кнопки теста под цитатами -->
          <div class="quote-cta-wrap">
            <button type="button" class="secondary-test-btn" @click="isTestModalOpen = true">
              Пройти тест за 2 минуты
            </button>
          </div>
        </div>
      </section>
    </main>

    <AppFooter />

    <!-- Модальное окно Теста + Экран результата (пейволл) -->
    <BurnoutTestModal
      :is-open="isTestModalOpen"
      @close="isTestModalOpen = false"
      @open-register="openRegisterFromTest"
    />

    <!-- Модальное окно Входа / Регистрации -->
    <AuthModal
      :is-open="isAuthModalOpen"
      :initial-mode="authInitialMode"
      @close="isAuthModalOpen = false"
      @auth-success="handleAuthSuccess"
    />

        <SquareInfoModal
      :is-open="isCardModalOpen"
      :item="selectedCard"
      @close="isCardModalOpen = false"
    />

  </div>
</template>
<style scoped>
.main-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

/* --- 1. Главный экран --- */
.hero-section {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 490px;
  padding: 32px 40px;
  margin-bottom: 56px;
  border: 2px solid #d1d5db;
  border-radius: 32px;
  background-color: #ffffff;
}

.hero-top-tags {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tag-pill {
  padding: 5px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  background-color: #f3f4f6;
  border-radius: 999px;
}

.hero-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 20px;
  margin: 24px 0;
}

.image-placeholder {
  width: 160px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  background-color: #f3f4f6;
  border: 2px dashed #9ca3af;
  border-radius: 24px;
  color: #6b7280;
  font-size: 13px;
  font-weight: 600;
}

.hero-title {
  margin: 0;
  font-size: 40px;
  line-height: 1.22;
  font-weight: 800;
  color: #111827;
}

.inline-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 18px;
  background-color: #e5e7eb;
  border-radius: 999px;
}

.hero-lead {
  max-width: 620px;
  margin: 0;
  font-size: 16px;
  line-height: 1.5;
  color: #4b5563;
}

.hero-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-top: 24px;
}

.hero-stats p {
  margin: 2px 0;
  font-size: 13px;
  color: #374151;
}

.stats-subtitle {
  color: #6b7280 !important;
  margin-bottom: 6px !important;
}

.stats-item {
  font-weight: 700;
}

.hero-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 10px 12px 10px 24px;
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  background-color: #111827;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.2s ease;
}

.hero-cta-btn:hover {
  background-color: #374151;
  transform: translateY(-2px);
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  background-color: #ffffff;
  color: #111827;
  border-radius: 50%;
}

/* --- 2. Блок-схема пути учителя (шахматный порядок + SVG-кривая) --- */
.roadmap-section {
  margin-bottom: 64px;
}

.roadmap-header {
  text-align: center;
  margin-bottom: 36px;
}

.section-title {
  margin: 0 0 8px;
  font-size: 30px;
  font-weight: 800;
  color: #111827;
}

.section-subtitle {
  margin: 0;
  font-size: 15px;
  color: #6b7280;
}

.roadmap-canvas {
  position: relative;
  padding: 16px 0 32px;
}

.roadmap-svg-line {
  position: absolute;
  top: 20px;
  left: 0;
  width: 100%;
  height: 260px;
  z-index: 1;
  pointer-events: none;
}

.roadmap-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.roadmap-card {
  padding: 24px 20px;
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 24px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.04);
  transition: transform 0.2s ease;
}

.roadmap-card:hover {
  transform: translateY(-4px);
}

/* Шахматный сдвиг по вертикали */
.roadmap-card.step-high {
  margin-top: 0;
}

.roadmap-card.step-low {
  margin-top: 88px;
}

.roadmap-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.step-num {
  padding: 4px 12px;
  font-size: 13px;
  font-weight: 800;
  color: #111827;
  background-color: #f3f4f6;
  border-radius: 999px;
}

.step-icon-box {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #111827;
  color: #ffffff;
}

.roadmap-card-title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.roadmap-card-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #4b5563;
}

/* --- Блок с декоративным ободком и 3 карточками --- */
.framed-cards-section {
  padding: 44px 40px 32px;
  margin-bottom: 56px;
  border: 2px solid #d1d5db;
  border-radius: 36px;
  background-color: #ffffff;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.03);
}

.framed-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 36px;
}

.framed-title {
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  color: #111827;
}

.framed-subtitle {
  margin: 0;
  max-width: 380px;
  font-size: 14px;
  line-height: 1.5;
  color: #6b7280;
  text-align: right;
}

.cards-three-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.rect-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border: 2px solid #111827;
  border-radius: 28px;
  background-color: #ffffff;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.rect-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.06);
}

.rect-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.rect-card-title {
  margin: 0;
  font-size: 19px;
  line-height: 1.25;
  font-weight: 700;
  color: #111827;
}

.rect-card-btn {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background-color: #e5e7eb;
  color: #111827;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
}

.rect-card-btn:hover {
  background-color: #111827;
  color: #ffffff;
}

.rect-card-divider {
  width: 100%;
  border: none;
  border-top: 1px solid #d1d5db;
  margin: 16px 0;
}

.rect-card-desc {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.5;
  color: #4b5563;
}

.rect-card-image {
  margin-top: auto;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6;
  border: 2px dashed #9ca3af;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}

.framed-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #d1d5db;
}

.dot.active {
  background-color: #111827;
}


/* --- 3. Слайдер живых ситуаций --- */
.quotes-slider-section {
  margin-bottom: 48px;
}

.quotes-controls {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 12px;
  padding-right: 12px;
}

.quote-arrow-btn {
  background: none;
  border: none;
  padding: 4px 8px;
  font-size: 22px;
  color: #111827;
  cursor: pointer;
}

.quote-box {
  padding: 48px 36px;
  border: 2px solid #d1d5db;
  border-radius: 36px;
  background-color: #ffffff;
  text-align: center;
}

.quote-tag {
  display: block;
  margin-bottom: 18px;
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
}

.quote-text {
  max-width: 780px;
  margin: 0 auto 20px;
  font-size: 30px;
  line-height: 1.35;
  font-weight: 700;
  color: #111827;
}

.quote-highlight {
  display: inline-block;
  padding: 2px 16px;
  background-color: #e5e7eb;
  border-radius: 999px;
}

.quote-subtext {
  max-width: 540px;
  margin: 0 auto 24px;
  font-size: 14px;
  color: #6b7280;
}

.secondary-test-btn {
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 700;
  color: #111827;
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.secondary-test-btn:hover {
  background-color: #f3f4f6;
}

@media (max-width: 960px) {
  .roadmap-svg-line {
    display: none;
  }

  .roadmap-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .roadmap-card.step-low {
    margin-top: 0;
  }
}

@media (max-width: 640px) {
  .roadmap-grid {
    grid-template-columns: 1fr;
  }

  .hero-title {
    font-size: 28px;
  }

  .hero-bottom {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
