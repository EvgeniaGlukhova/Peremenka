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
  padding: 28px 24px 48px;
}

/* --- 1. Главный экран (Hero — солнечный жёлтый + небесно-голубой как в центре мудборда) --- */
.hero-section {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 520px;
  padding: 36px 44px;
  margin-bottom: 64px;
  border: 2px solid #e2dfd7;
  border-radius: 36px;
  background: linear-gradient(145deg, #faf19e 0%, #fffdf0 52%, #dce9fe 100%);
  box-shadow: 0 18px 36px rgba(44, 123, 150, 0.08);
  overflow: hidden;
}

.hero-top-tags {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tag-pill {
  padding: 6px 16px;
  font-size: 13px;
  font-weight: 700;
  color: #1a2b34;
  background-color: #ffffff;
  border-radius: 999px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.tag-pill:last-child {
  background-color: #f4b8bd;
  color: #1a2b34;
}

.hero-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 22px;
  margin: 24px 0;
}

/* Зона под будущее облачко-маскота */
.image-placeholder {
  width: 160px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: rgba(255, 255, 255, 0.85);
  border: 2px dashed #2c7b96;
  border-radius: 32px;
  color: #2c7b96;
  font-size: 13px;
  font-weight: 700;
}

.hero-title {
  margin: 0;
  font-size: 40px;
  line-height: 1.24;
  font-weight: 900;
  color: #1a2b34;
}

.inline-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 20px;
  background-color: #f4b8bd;
  color: #1a2b34;
  border-radius: 999px;
}

.hero-lead {
  max-width: 610px;
  margin: 0;
  font-size: 16px;
  line-height: 1.55;
  font-weight: 600;
  color: #4e616b;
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
  color: #4e616b;
}

.stats-subtitle {
  margin-bottom: 6px !important;
  font-weight: 600;
}

.stats-item {
  font-weight: 800;
  color: #2c7b96 !important;
}

.hero-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 10px 12px 10px 26px;
  font-family: inherit;
  font-size: 16px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(230, 72, 125, 0.3);
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.hero-cta-btn:hover {
  background-color: #d6386d;
  transform: translateY(-2px);
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background-color: #faf19e;
  color: #1a2b34;
  border-radius: 50%;
}

/* --- 2. Блок-схема пути учителя (4 карточки в цветах бренда + бирюзовая SVG-кривая) --- */
.roadmap-section {
  margin-bottom: 72px;
}

.roadmap-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  margin: 0 0 8px;
  font-size: 32px;
  font-weight: 900;
  color: #2c7b96;
}

.section-subtitle {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #4e616b;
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

.roadmap-svg-line path {
  stroke: #2c7b96;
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
  padding: 24px 22px;
  background-color: #ffffff;
  border: 2px solid #e2dfd7;
  border-radius: 28px;
  box-shadow: 0 10px 24px rgba(26, 43, 52, 0.04);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.roadmap-card:hover {
  transform: translateY(-5px);
  border-color: #2c7b96;
}

/* 4 цвета бренда на шагах пути */
.roadmap-card:nth-child(1) .step-num { background-color: #faf19e; }
.roadmap-card:nth-child(2) .step-num { background-color: #dce9fe; }
.roadmap-card:nth-child(3) .step-num { background-color: #f4b8bd; }
.roadmap-card:nth-child(4) .step-num { background-color: #2c7b96; color: #ffffff; }

.roadmap-card.step-high {
  margin-top: 0;
}

.roadmap-card.step-low {
  margin-top: 84px;
}

.roadmap-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.step-num {
  padding: 5px 14px;
  font-size: 13px;
  font-weight: 800;
  color: #1a2b34;
  border-radius: 999px;
}

.step-icon-box {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #2c7b96;
  color: #ffffff;
}

.roadmap-card-title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 800;
  color: #1a2b34;
}

.roadmap-card-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: #4e616b;
}

/* --- 3. Блок в декоративном ободке с 3 карточками --- */
.framed-cards-section {
  padding: 44px 40px 32px;
  margin-bottom: 64px;
  border: 2px solid #dce9fe;
  border-radius: 36px;
  background-color: #ffffff;
  box-shadow: 0 14px 32px rgba(44, 123, 150, 0.05);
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
  font-weight: 900;
  color: #2c7b96;
}

.framed-subtitle {
  margin: 0;
  max-width: 380px;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 600;
  color: #4e616b;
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
  padding: 26px;
  border: 1px solid rgba(26, 43, 52, 0.08);
  border-radius: 28px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

/* Карточки в цветах мудборда: Небесно-голубой, Пудрово-розовый, Солнечно-жёлтый */
.rect-card:nth-child(1) {
  background-color: #dce9fe;
}

.rect-card:nth-child(2) {
  background-color: #f4b8bd;
}

.rect-card:nth-child(3) {
  background-color: #faf19e;
}

.rect-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(26, 43, 52, 0.08);
}

.rect-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.rect-card-title {
  margin: 0;
  font-size: 20px;
  line-height: 1.25;
  font-weight: 800;
  color: #1a2b34;
}

.rect-card-btn {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background-color: #ffffff;
  color: #e6487d;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.rect-card-btn:hover {
  background-color: #e6487d;
  color: #ffffff;
}

.rect-card-divider {
  width: 100%;
  border: none;
  border-top: 1px solid rgba(26, 43, 52, 0.12);
  margin: 18px 0;
}

.rect-card-desc {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 600;
  color: #1a2b34;
}

.rect-card-image {
  margin-top: auto;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.78);
  border: 1px dashed rgba(44, 123, 150, 0.4);
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
  color: #2c7b96;
}

.framed-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #dce9fe;
}

.dot.active {
  width: 24px;
  border-radius: 999px;
  background-color: #e6487d;
}

/* --- 4. Слайдер живых ситуаций (как блок состояния на мудборде) --- */
.quotes-slider-section {
  margin-bottom: 48px;
}

.quotes-controls {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-bottom: 14px;
  padding-right: 8px;
}

.quote-arrow-btn {
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 2px solid #2c7b96;
  border-radius: 50%;
  font-size: 18px;
  font-weight: 800;
  color: #2c7b96;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.quote-arrow-btn:hover {
  background-color: #2c7b96;
  color: #ffffff;
}

.quote-box {
  padding: 52px 40px;
  border-radius: 36px;
  background-color: #2c7b96;
  color: #ffffff;
  text-align: center;
  box-shadow: 0 16px 34px rgba(44, 123, 150, 0.2);
}

.quote-tag {
  display: inline-block;
  padding: 5px 16px;
  margin-bottom: 20px;
  font-size: 13px;
  font-weight: 800;
  color: #1a2b34;
  background-color: #faf19e;
  border-radius: 999px;
}

.quote-text {
  max-width: 780px;
  margin: 0 auto 20px;
  font-size: 30px;
  line-height: 1.38;
  font-weight: 800;
  color: #ffffff;
}

.quote-highlight {
  display: inline-block;
  padding: 2px 18px;
  background-color: #f4b8bd;
  color: #1a2b34;
  border-radius: 999px;
}

.quote-subtext {
  max-width: 540px;
  margin: 0 auto 28px;
  font-size: 15px;
  font-weight: 600;
  color: #dce9fe;
}

.secondary-test-btn {
  padding: 14px 30px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(230, 72, 125, 0.35);
  transition: transform 0.15s ease, background-color 0.2s ease;
}

.secondary-test-btn:hover {
  background-color: #d6386d;
  transform: translateY(-2px);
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

  .cards-three-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .roadmap-grid {
    grid-template-columns: 1fr;
  }

  .hero-section,
  .framed-cards-section,
  .quote-box {
    padding: 28px 20px;
  }

  .hero-title {
    font-size: 28px;
  }

  .quote-text {
    font-size: 22px;
  }

  .hero-bottom,
  .framed-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .framed-subtitle {
    text-align: left;
  }
}
</style>