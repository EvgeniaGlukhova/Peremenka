<script setup lang="ts">
import { ref, computed } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import SquareInfoModal from '@/components/modals/SquareInfoModal.vue'
import AuthModal from '@/components/modals/AuthModal.vue'
import AppFooter from '@/components/AppFooter.vue'

interface ModalCardItem {
  id: number
  title: string
  description: string
}

// 1. Данные для слайдера из 6 квадратов
const squareItems = ref<ModalCardItem[]>([
  { id: 1, title: 'Элемент 1', description: 'Здесь будет подробное описание первого квадрата после наполнения контентом.' },
  { id: 2, title: 'Элемент 2', description: 'Здесь будет подробное описание второго квадрата после наполнения контентом.' },
  { id: 3, title: 'Элемент 3', description: 'Здесь будет подробное описание третьего квадрата после наполнения контентом.' },
  { id: 4, title: 'Элемент 4', description: 'Здесь будет подробное описание четвёртого квадрата после наполнения контентом.' },
  { id: 5, title: 'Элемент 5', description: 'Здесь будет подробное описание пятого квадрата после наполнения контентом.' },
  { id: 6, title: 'Элемент 6', description: 'Здесь будет подробное описание шестого квадрата после наполнения контентом.' },
])

// 2. Данные для 3 прямоугольных карточек в декоративной рамке
const featureCards = ref<ModalCardItem[]>([
  {
    id: 101,
    title: 'Заголовок карточки 1',
    description: 'Краткое описание первой карточки в две строки. Подробности откроются по кнопке.'
  },
  {
    id: 102,
    title: 'Заголовок карточки 2',
    description: 'Краткое описание второй карточки в две строки. Подробности откроются по кнопке.'
  },
  {
    id: 103,
    title: 'Заголовок карточки 3',
    description: 'Краткое описание третьей карточки в две строки. Подробности откроются по кнопке.'
  },
])

// Логика слайдера квадратов (показываем 4 из 6)
const startIndex = ref(0)
const visibleCount = 4

const visibleSquares = computed(() => {
  return squareItems.value.slice(startIndex.value, startIndex.value + visibleCount)
})

const canSlidePrev = computed(() => startIndex.value > 0)
const canSlideNext = computed(() => startIndex.value + visibleCount < squareItems.value.length)

const slidePrev = () => {
  if (canSlidePrev.value) startIndex.value--
}

const slideNext = () => {
  if (canSlideNext.value) startIndex.value++
}

// Общая логика модального окна (работает и для квадратов, и для прямоугольных карточек)
const isModalOpen = ref(false)
const selectedItem = ref<ModalCardItem | null>(null)

const openInfoModal = (item: ModalCardItem) => {
  selectedItem.value = item
  isModalOpen.value = true
}

const closeInfoModal = () => {
  isModalOpen.value = false
}

// 3. Данные и логика для слайдера цитат
interface QuoteItem {
  id: number
  tag: string
  beforeHighlight: string
  highlight: string
  afterHighlight: string
  subtext: string
}

const quotes = ref<QuoteItem[]>([
  {
    id: 1,
    tag: '- Цитата или категория 1 -',
    beforeHighlight: 'Здесь будет первая вдохновляющая фраза для ',
    highlight: 'Переменки',
    afterHighlight: ' в две аккуратные строки',
    subtext: 'Дополнительная подпись или автор цитаты в две строки'
  },
  {
    id: 2,
    tag: '- Цитата или категория 2 -',
    beforeHighlight: 'Второй слайд с важной мыслью о проекте ',
    highlight: 'Переменка',
    afterHighlight: ' для участников',
    subtext: 'Краткое пояснение под основной цитатой'
  },
  {
    id: 3,
    tag: '- Цитата или категория 3 -',
    beforeHighlight: 'Третий пример цитаты с акцентом на ',
    highlight: 'главном слове',
    afterHighlight: ' по центру блока',
    subtext: 'Ещё одна подпись снизу'
  }
])

const currentQuoteIndex = ref(0)
const activeQuote = computed(() => quotes.value[currentQuoteIndex.value]!)

const prevQuote = () => {
  currentQuoteIndex.value =
    (currentQuoteIndex.value - 1 + quotes.value.length) % quotes.value.length
}

const nextQuote = () => {
  currentQuoteIndex.value = (currentQuoteIndex.value + 1) % quotes.value.length
}

// Логика модального окна входа/регистрации
const isAuthModalOpen = ref(false)

const handleOpenLogin = () => {
  isAuthModalOpen.value = true
}

const handleAuthSuccess = (userData: { name: string; email: string }) => {
  alert(`Добро пожаловать, ${userData.name}!`)
  // Позже здесь можно сделать переход на внутреннюю страницу (например, router.push('/profile'))
}


const handleMainAction = () => {
  alert('Клик по главной кнопке первого экрана')
}
</script>

<template>
  <div id="top" class="home-page">
    <AppHeader @open-login="handleOpenLogin" />

    <main class="main-container">
      <!-- 1. ПЕРВЫЙ ЭКРАН (HERO) -->
      <section class="hero-section">
        <div class="hero-top-tags">
          <span class="tag-pill">Тег 1</span>
          <span class="tag-pill">2026</span>
        </div>

        <div class="hero-center">
          <div class="image-placeholder">
            Место для картинки
          </div>

          <h1 class="hero-title">
            Главный заголовок <span class="inline-badge">★</span> вашего сайта<br />
            в две или три строки
          </h1>
        </div>

        <div class="hero-bottom">
          <div class="hero-stats">
            <p class="stats-subtitle">Краткое описание или подпись</p>
            <p class="stats-item">100+ УЧАСТНИКОВ</p>
            <p class="stats-item">50+ МАТЕРИАЛОВ</p>
          </div>

          <button type="button" class="hero-cta-btn" @click="handleMainAction">
            <span>Начать</span>
            <span class="btn-icon">↗</span>
          </button>
        </div>
      </section>

      <!-- 2. СЛАЙДЕР ИЗ 6 КВАДРАТОВ (ОТОБРАЖАЮТСЯ ПО 4) -->
      <section id="about" class="squares-slider-section">
        <button
          type="button"
          class="slider-arrow-btn"
          :disabled="!canSlidePrev"
          aria-label="Назад"
          @click="slidePrev"
        >
          ←
        </button>

        <div class="squares-grid">
          <button
            v-for="item in visibleSquares"
            :key="item.id"
            type="button"
            class="square-card-btn"
            @click="openInfoModal(item)"
          >
            <div class="transparent-photo-placeholder">
              Фото {{ item.id }}<br />
              <span>(без фона)</span>
            </div>
          </button>
        </div>

        <button
          type="button"
          class="slider-arrow-btn"
          :disabled="!canSlideNext"
          aria-label="Вперёд"
          @click="slideNext"
        >
          →
        </button>
      </section>

      <!-- 3. ВЫДЕЛЕННАЯ ЗОНА С ДЕКОРАТИВНЫМ ОБОДКОМ И 3 ПРЯМОУГОЛЬНЫМИ КАРТОЧКАМИ -->
      <section id="directions" class="framed-cards-section">
        <!-- Верхняя шапка секции: заголовок слева, текст справа -->
        <div class="framed-header">
          <h2 class="framed-title">Заголовок секции</h2>
          <p class="framed-subtitle">
            Здесь будет краткий вводный текст<br />
            для этого блока в две строки
          </p>
        </div>

        <!-- Сетка из 3 прямоугольных карточек -->
        <div class="cards-three-grid">
          <article
            v-for="card in featureCards"
            :key="card.id"
            class="rect-card"
          >
            <!-- Верх карточки: название + кнопка со стрелкой -->
            <div class="rect-card-top">
              <h3 class="rect-card-title">{{ card.title }}</h3>
              <button
                type="button"
                class="rect-card-btn"
                aria-label="Подробнее"
                @click="openInfoModal(card)"
              >
                ↗
              </button>
            </div>

            <!-- Горизонтальная разделительная линия как на примере -->
            <hr class="rect-card-divider" />

            <!-- Описание -->
            <p class="rect-card-desc">
              {{ card.description }}
            </p>

            <!-- Место для прямоугольной картинки снизу -->
            <div class="rect-card-image">
              Место для картинки
            </div>
          </article>
        </div>

      </section>


<!-- 4. СЛАЙДЕР ЦИТАТ (СТРЕЛКИ СВЕРХУ СПРАВА + ПРЯМОУГОЛЬНИК С ЦИТАТОЙ) -->
      <section id="format" class="quotes-slider-section">
        <!-- Стрелочки листания сверху справа -->
        <div class="quotes-controls">
          <button
            type="button"
            class="quote-arrow-btn"
            aria-label="Предыдущая цитата"
            @click="prevQuote"
          >
            ←
          </button>
          <button
            type="button"
            class="quote-arrow-btn"
            aria-label="Следующая цитата"
            @click="nextQuote"
          >
            →
          </button>
        </div>

        <!-- Прямоугольник с цитатой по центру -->
        <div class="quote-box">
          <span class="quote-tag">{{ activeQuote.tag }}</span>

          <blockquote class="quote-text">
            {{ activeQuote.beforeHighlight }}
            <span class="quote-highlight">{{ activeQuote.highlight }}</span>
            {{ activeQuote.afterHighlight }}
          </blockquote>

          <p class="quote-subtext">{{ activeQuote.subtext }}</p>
        </div>
      </section>
    </main>
    <AppFooter />


    <!-- Модальное окно (открывается при клике на квадраты или кнопки в карточках) -->
    <SquareInfoModal
      :is-open="isModalOpen"
      :item="selectedItem"
      @close="closeInfoModal"
    />

    <AuthModal
  :is-open="isAuthModalOpen"
  @close="isAuthModalOpen = false"
  @auth-success="handleAuthSuccess"
/>

  </div>
</template>

<style scoped>
.main-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

/* --- 1. Первый экран (Hero) --- */
.hero-section {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 500px;
  padding: 32px 40px;
  margin-bottom: 32px;
  border: 2px dashed #d1d5db;
  border-radius: 24px;
  background-color: #fafafa;
}

.hero-top-tags {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.tag-pill {
  padding: 4px 14px;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  background-color: #e5e7eb;
  border-radius: 999px;
}

.hero-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 24px;
  margin: 24px 0;
}

.image-placeholder {
  width: 180px;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #e5e7eb;
  border: 2px solid #9ca3af;
  border-radius: 16px;
  color: #4b5563;
  font-size: 14px;
  font-weight: 600;
}

.hero-title {
  margin: 0;
  font-size: 44px;
  line-height: 1.2;
  font-weight: 700;
  color: #111827;
}

.inline-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 18px;
  background-color: #e5e7eb;
  border-radius: 999px;
  font-size: 28px;
  vertical-align: middle;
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
  font-size: 14px;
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
  gap: 12px;
  padding: 8px 10px 8px 22px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  background-color: #ffffff;
  border: 2px solid #111827;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.hero-cta-btn:hover {
  background-color: #f3f4f6;
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background-color: #e5e7eb;
  border-radius: 50%;
  font-size: 16px;
}

/* --- 2. Слайдер квадратов --- */
.squares-slider-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 56px;
  padding: 16px 0;
}

.slider-arrow-btn {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background-color: #e5e7eb;
  color: #111827;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, opacity 0.2s ease;
}

.slider-arrow-btn:hover:not(:disabled) {
  background-color: #d1d5db;
}

.slider-arrow-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.squares-grid {
flex: 1;
display: grid;
grid-template-columns: repeat(4, 1fr);
gap: 24px;
}
.square-card-btn {
aspect-ratio: 1 / 1;
display: flex;
align-items: center;
justify-content: center;
padding: 20px;
background-color: #f3f4f6;
border: 2px solid #d1d5db;
border-radius: 32px;
cursor: pointer;
transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}
.square-card-btn:hover {
transform: translateY(-4px);
border-color: #111827;
background-color: #e5e7eb;
}
.transparent-photo-placeholder {
width: 75%;
height: 75%;
display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
border: 2px dashed #9ca3af;
border-radius: 16px;
font-size: 15px;
font-weight: 600;
color: #374151;
}
.transparent-photo-placeholder span {
  font-size: 12px;
  font-weight: 400;
  color: #6b7280;
}

/* --- 3. Выделенная зона с декоративным ободком и 3 карточками --- */
.framed-cards-section {
  padding: 44px 40px 32px;
  margin-bottom: 48px;
  border: 2px solid #d1d5db; /* Декоративный ободок вокруг всей зоны */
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
font-size: 32px;
font-weight: 700;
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
grid-template-columns: repeat(3, 1fr);
gap: 24px;
}
.rect-card {
display: flex;
flex-direction: column;
padding: 24px;
border: 2px solid #374151;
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
font-size: 20px;
line-height: 1.25;
font-weight: 600;
color: #111827;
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
background-color: #e5e7eb;
color: #111827;
font-size: 18px;
font-weight: 700;
cursor: pointer;
transition: background-color 0.2s ease, transform 0.15s ease;
}
.rect-card-btn:hover {
background-color: #111827;
color: #ffffff;
transform: scale(1.06);
}
.rect-card-divider {
width: 100%;
border: none;
border-top: 1px solid #d1d5db;
margin: 18px 0;
}
.rect-card-desc {
margin: 0 0 20px;
font-size: 14px;
line-height: 1.5;
color: #4b5563;
}
.rect-card-image {
margin-top: auto;
height: 160px;
display: flex;
align-items: center;
justify-content: center;
background-color: #f3f4f6;
border: 2px dashed #9ca3af;
border-radius: 20px;
font-size: 14px;
font-weight: 600;
color: #6b7280;
}
/* Точки индикатора снизу */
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


/* --- 4. Слайдер цитат --- */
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
  line-height: 1;
  color: #111827;
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.15s ease;
}

.quote-arrow-btn:hover {
  opacity: 0.6;
  transform: scale(1.1);
}

.quote-box {
  padding: 56px 40px;
  border: 2px solid #d1d5db;
  border-radius: 36px;
  background-color: #ffffff;
  text-align: center;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.03);
}

.quote-tag {
  display: block;
  margin-bottom: 20px;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.quote-text {
  max-width: 780px;
  margin: 0 auto 24px;
  font-size: 32px;
  line-height: 1.35;
  font-weight: 600;
  color: #111827;
}

.quote-highlight {
  display: inline-block;
  padding: 2px 16px;
  background-color: #e5e7eb;
  border-radius: 999px;
}

.quote-subtext {
  max-width: 520px;
  margin: 0 auto;
  font-size: 14px;
  line-height: 1.5;
  color: #6b7280;
}

/* Адаптация под планшеты и телефоны */
@media (max-width: 960px) {
.cards-three-grid {
grid-template-columns: 1fr;
}
.squares-grid {
grid-template-columns: repeat(2, 1fr);
}
}
@media (max-width: 768px) {
.hero-section,
.framed-cards-section {
padding: 24px 20px;
}
.framed-header {
flex-direction: column;
}
.framed-subtitle {
text-align: left;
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
