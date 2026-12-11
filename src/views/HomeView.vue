<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ClipboardCheck, ListChecks, Sparkles, TrendingUp, ArrowUpRight } from 'lucide-vue-next'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import AuthModal from '@/components/modals/AuthModal.vue'
import BurnoutTestModal from '@/components/modals/BurnoutTestModal.vue'
import SquareInfoModal from '@/components/modals/SquareInfoModal.vue'
import { getAppData } from '@/data/storage'

const router = useRouter()
const isUserRegistered = ref(getAppData().isRegistered)

// Подключаем ваши картинки из src/assets/images/
const imgHeroCloud = new URL('../assets/images/cloud.png', import.meta.url).href
const imgGrayStar = new URL('../assets/images/gray star sticker.png', import.meta.url).href
const imgYellowStar = new URL('../assets/images/yellow star.png', import.meta.url).href
const imgFlower = new URL('../assets/images/flower sticker.png', import.meta.url).href
const imgSmallStar = new URL('../assets/images/smail star sticker.png', import.meta.url).href
const imgWhiteFlower = new URL('../assets/images/while flower sticker.png', import.meta.url).href

// 4 шага пути учителя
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

// 3 карточки с облачками в блоке «Что ждёт вас внутри»
interface FramedCardItem {
  id: number
  title: string
  description: string
  image: string
  decorLeft: string
  decorRight: string
}

const featureCards = ref<FramedCardItem[]>([
  {
    id: 1,
    title: 'Точная оценка состояния',
    description: 'Определяем вашу текущую стадию усталости без сложных медицинских терминов.',
    image: new URL('../assets/images/cloud good.png', import.meta.url).href,
    decorLeft: imgSmallStar,
    decorRight: imgGrayStar
  },
  {
    id: 2,
    title: 'Дневник школьной нагрузки',
    description: 'Помогает увидеть, какие дни и задачи забирают больше всего энергии.',
    image: new URL('../assets/images/cloud bad.png', import.meta.url).href,
    decorLeft: imgFlower,
    decorRight: imgSmallStar
  },
  {
    id: 3,
    title: 'Поддержка под ваш ритм',
    description: 'Подбираем только те статьи и паузы, которые реально успеть на перемене.',
    image: new URL('../assets/images/cloud stress.png', import.meta.url).href,
    decorLeft: imgYellowStar,
    decorRight: imgWhiteFlower
  }
])

const isCardModalOpen = ref(false)
const selectedCard = ref<FramedCardItem | null>(null)

const openCardModal = (card: FramedCardItem) => {
  selectedCard.value = card
  isCardModalOpen.value = true
}

// Слайдер живых ситуаций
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
</script>
<template>
  <div id="top" class="home-page">
    <AppHeader @open-login="openLogin" />

    <main class="main-container">
      <!-- 1. ГЛАВНЫЙ ЭКРАН (HERO) С ПЯТНАМИ, МАСКОТОМ И ДЕКОРОМ -->
      <section class="hero-section">
        <!-- Декоративный слой: цветные ореолы по углам + звёздочки вокруг маскота -->
        <div class="hero-decorations" aria-hidden="true">
          <div class="glow-spot spot-pink"></div>
          <div class="glow-spot spot-blue"></div>

          <img :src="imgGrayStar" class="float-decor hero-star-left" alt="" />
          <img :src="imgSmallStar" class="float-decor hero-star-top" alt="" />
          <img :src="imgFlower" class="float-decor hero-flower-right" alt="" />
        </div>

        <div class="hero-top-tags">
          <span class="tag-pill">Пространство поддержки педагогов</span>
          <span class="tag-pill">2026</span>
        </div>

        <div class="hero-center">
          <!-- Главный маскот (облачко) -->
          <div class="mascot-hero-wrap">
            <img :src="imgHeroCloud" alt="Облачко Переменка" class="hero-mascot-img" />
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

      <!-- 2. БЛОК-СХЕМА ПУТИ УЧИТЕЛЯ (ШАХМАТНАЯ + SVG-КРИВАЯ) -->
      <section id="about" class="roadmap-section">
        <div class="roadmap-header">
          <h2 class="section-title">Как устроен ваш путь в Переменке</h2>
          <p class="section-subtitle">От честной диагностики состояния до спокойных рабочих будней</p>
        </div>

      
          <div class="roadmap-canvas">
          <!-- Плавные пунктирные дуги со стрелками как на 2-м фото -->
          <svg
            class="roadmap-svg-line"
            viewBox="0 0 1100 310"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="9"
                markerHeight="7"
                refX="7"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 9 3.5, 0 7" fill="#4e616b" />
              </marker>
            </defs>

            <!-- Дуга 1 -> 2 снизу -->
            <path
              d="M 140 205 C 165 265, 225 265, 265 235"
              stroke="#4e616b"
              stroke-width="2"
              stroke-dasharray="6 6"
              marker-end="url(#arrowhead)"
            />
            <!-- Дуга 2 -> 3 сверху -->
            <path
              d="M 420 95 C 455 35, 515 35, 555 70"
              stroke="#4e616b"
              stroke-width="2"
              stroke-dasharray="6 6"
              marker-end="url(#arrowhead)"
            />
            <!-- Дуга 3 -> 4 снизу -->
            <path
              d="M 700 205 C 745 275, 845 275, 895 230"
              stroke="#4e616b"
              stroke-width="2"
              stroke-dasharray="6 6"
              marker-end="url(#arrowhead)"
            />
          </svg>

          <!-- Декоративные звёздочки и бусины на линиях как на макете -->
          <img :src="imgYellowStar" class="road-decor star-1" alt="" />
          <img :src="imgYellowStar" class="road-decor star-2" alt="" />
          <span class="road-bead bead-pink" aria-hidden="true"></span>
          <span class="road-bead bead-blue" aria-hidden="true"></span>

          <!-- 4 цветные карточки в шахматном порядке -->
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

      <!-- 3. БЛОК С ДЕКОРАТИВНЫМ ОБОДКОМ И 3 КАРТОЧКАМИ С ОБЛАЧКАМИ -->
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

            <!-- Облачко-иллюстрация + мелкие стикеры по бокам как на макете -->
            <div class="rect-card-image">
              <img :src="card.decorLeft" class="card-mini-decor left" alt="" />
              <img :src="card.image" :alt="card.title" class="cloud-card-img" />
              <img :src="card.decorRight" class="card-mini-decor right" alt="" />
            </div>
          </article>
        </div>

        <!-- Нижняя панель блока: точки по центру + стрелки справа как на макете -->
        <div class="framed-footer-nav">
          <div class="nav-spacer"></div>
          <div class="framed-dots" aria-hidden="true">
            <span class="dot active"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
          <div class="framed-arrows">
            <button type="button" class="mini-round-arrow" aria-label="Назад">←</button>
            <button type="button" class="mini-round-arrow" aria-label="Вперёд">→</button>
          </div>
        </div>
      </section>

      <!-- 4. СИНИЙ БАННЕР ЦИТАТ СО ЗВЁЗДОЧКАМИ ПО УГЛАМ -->
      <section id="format" class="quotes-slider-section">
        <div class="quote-box">
          <!-- Декор по углам синего баннера как на макете -->
          <img :src="imgYellowStar" class="banner-corner-decor top-right" alt="" />
          <div class="banner-bottom-left-decor" aria-hidden="true">
            <img :src="imgYellowStar" class="corner-star" alt="" />
            <img :src="imgWhiteFlower" class="corner-flower" alt="" />
          </div>

          <span class="quote-tag">{{ activeQuote.tag }}</span>

          <blockquote class="quote-text">
            {{ activeQuote.beforeHighlight }}
            <span class="quote-highlight">{{ activeQuote.highlight }}</span>
            {{ activeQuote.afterHighlight }}
          </blockquote>

          <p class="quote-subtext">{{ activeQuote.subtext }}</p>

          <div class="quote-cta-wrap">
            <button type="button" class="quote-nav-circle" aria-label="Предыдущая" @click="prevQuote">
              ←
            </button>
            <button type="button" class="secondary-test-btn" @click="isTestModalOpen = true">
              Пройти тест за 2 минуты
            </button>
            <button type="button" class="quote-nav-circle" aria-label="Следующая" @click="nextQuote">
              →
            </button>
          </div>
        </div>
      </section>
    </main>

    <AppFooter />

    <BurnoutTestModal
      :is-open="isTestModalOpen"
      @close="isTestModalOpen = false"
      @open-register="openRegisterFromTest"
    />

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

/* --- 1. Главный экран (Hero) --- */
.hero-section {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 530px;
  padding: 36px 44px;
  margin-bottom: 64px;
  border: 2px solid #e2dfd7;
  border-radius: 36px;
  background: linear-gradient(155deg, #faf19e 0%, #fffdf3 52%, #dce9fe 100%);
  box-shadow: 0 18px 36px rgba(44, 123, 150, 0.08);
  overflow: hidden;
}

.hero-decorations {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.hero-top-tags,
.hero-center,
.hero-bottom {
  position: relative;
  z-index: 2;
}

/* Мягкие цветные пятна по углам */
.glow-spot {
  position: absolute;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  filter: blur(75px);
  opacity: 0.7;
}

.spot-pink {
  bottom: -90px;
  left: -70px;
  background-color: #f4b8bd;
}

.spot-blue {
  top: -70px;
  right: -50px;
  background-color: #dce9fe;
}

/* Плавающие стикеры вокруг маскота */
.float-decor {
  position: absolute;
  object-fit: contain;
}

.hero-star-left {
  top: 34%;
  left: 33%;
  width: 38px;
  height: 38px;
}

.hero-star-top {
  top: 16%;
  right: 35%;
  width: 28px;
  height: 28px;
}

.hero-flower-right {
  top: 40%;
  right: 32%;
  width: 34px;
  height: 34px;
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
}

.hero-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 18px;
  margin: 16px 0;
}

.mascot-hero-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-mascot-img {
  width: 210px;
  height: 210px;
  object-fit: contain;
  filter: drop-shadow(0 12px 20px rgba(44, 123, 150, 0.16));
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
  margin-top: 20px;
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

/* --- 2. Блок-схема пути учителя (цветные карточки + дуги со звёздочками) --- */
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
  padding: 16px 0 44px;
}

.roadmap-svg-line {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 310px;
  z-index: 1;
  pointer-events: none;
}

/* Декор на пунктирных линиях */
.road-decor {
  position: absolute;
  width: 26px;
  height: 26px;
  object-fit: contain;
  z-index: 3;
  pointer-events: none;
}

.road-decor.star-1 {
  bottom: 46px;
  left: 17%;
}

.road-decor.star-2 {
  top: 34px;
  left: 42%;
}

.road-bead {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  z-index: 3;
  pointer-events: none;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.road-bead.bead-pink {
  bottom: 34px;
  right: 32%;
  background-color: #e6487d;
}

.road-bead.bead-blue {
  bottom: 32px;
  right: 26%;
  background-color: #7ea8e8;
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
  border-radius: 26px;
  box-shadow: 0 10px 24px rgba(26, 43, 52, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.roadmap-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 14px 28px rgba(26, 43, 52, 0.1);
}

/* 1-я карточка: Тёплый пастельно-жёлтый */
.roadmap-card:nth-child(1) {
  background-color: #fdf8d8;
  border: 2px solid #f2e59b;
}
.roadmap-card:nth-child(1) .step-num {
  background-color: #faf19e;
  color: #1a2b34;
}
.roadmap-card:nth-child(1) .step-icon-box {
  background-color: #d4b93b;
  color: #ffffff;
}

/* 2-я карточка: Нежно-голубой */
.roadmap-card:nth-child(2) {
  background-color: #edf3fe;
  border: 2px solid #c9dcfa;
}
.roadmap-card:nth-child(2) .step-num {
  background-color: #dce9fe;
  color: #1a2b34;
}
.roadmap-card:nth-child(2) .step-icon-box {
  background-color: #6a8fd8;
  color: #ffffff;
}

/* 3-я карточка: Пудрово-розовый */
.roadmap-card:nth-child(3) {
  background-color: #fce8ea;
  border: 2px solid #f4b8bd;
}
.roadmap-card:nth-child(3) .step-num {
  background-color: #f4b8bd;
  color: #1a2b34;
}
.roadmap-card:nth-child(3) .step-icon-box {
  background-color: #e6487d;
  color: #ffffff;
}

/* 4-я карточка: Светло-бирюзовый */
.roadmap-card:nth-child(4) {
  background-color: #e5f3f7;
  border: 2px solid #b8dce7;
}
.roadmap-card:nth-child(4) .step-num {
  background-color: #2c7b96;
  color: #ffffff;
}
.roadmap-card:nth-child(4) .step-icon-box {
  background-color: #2c7b96;
  color: #ffffff;
}

.roadmap-card.step-high { margin-top: 0; }
.roadmap-card.step-low { margin-top: 76px; }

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
  border-radius: 999px;
}

.step-icon-box {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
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


/* --- 3. Блок в декоративном ободке с 3 облачками --- */
.framed-cards-section {
  padding: 44px 40px 28px;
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

.rect-card:nth-child(1) { background-color: #dce9fe; }
.rect-card:nth-child(2) { background-color: #f4b8bd; }
.rect-card:nth-child(3) { background-color: #faf19e; }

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

/* Контейнер под облачко внутри карточки */
.rect-card-image {
  position: relative;
  margin-top: auto;
  height: 165px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.85);
  border-radius: 20px;
  overflow: hidden;
}

.cloud-card-img {
  width: 125px;
  height: 125px;
  object-fit: contain;
}

.card-mini-decor {
  position: absolute;
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.card-mini-decor.left {
  bottom: 16px;
  left: 18px;
}

.card-mini-decor.right {
  top: 16px;
  right: 18px;
}

/* Нижняя навигация блока с точками по центру и стрелками справа */
.framed-footer-nav {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  margin-top: 24px;
}

.framed-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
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

.framed-arrows {
  justify-self: end;
  display: flex;
  gap: 8px;
}

.mini-round-arrow {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 1.5px solid #2c7b96;
  border-radius: 50%;
  color: #2c7b96;
  font-weight: 800;
  cursor: pointer;
}

.mini-round-arrow:hover {
  background-color: #2c7b96;
  color: #ffffff;
}

/* --- 4. Синий баннер цитат со звёздочками по углам --- */
.quotes-slider-section {
  margin-bottom: 48px;
}

.quote-box {
  position: relative;
  padding: 56px 40px;
  border-radius: 36px;
  background-color: #2c7b96;
  color: #ffffff;
  text-align: center;
  box-shadow: 0 16px 34px rgba(44, 123, 150, 0.2);
  overflow: hidden;
}

/* Уголки баннера со звёздочками и цветочком */
.banner-corner-decor.top-right {
  position: absolute;
  top: 24px;
  right: 32px;
  width: 36px;
  height: 36px;
  object-fit: contain;
}

.banner-bottom-left-decor {
  position: absolute;
  bottom: 20px;
  left: 28px;
  display: flex;
  align-items: flex-end;
  gap: 4px;
  pointer-events: none;
}

.corner-star {
  width: 36px;
  height: 36px;
  object-fit: contain;
}

.corner-flower {
  width: 26px;
  height: 26px;
  object-fit: contain;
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
.quote-cta-wrap {
display: inline-flex;
align-items: center;
gap: 14px;
}
.quote-nav-circle {
width: 42px;
height: 42px;
border-radius: 50%;
border: 2px solid rgba(255, 255, 255, 0.4);
background: rgba(255, 255, 255, 0.12);
color: #ffffff;
font-size: 18px;
font-weight: 800;
cursor: pointer;
}
.quote-nav-circle:hover {
background: #ffffff;
color: #2c7b96;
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
}
.secondary-test-btn:hover {
background-color: #d6386d;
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