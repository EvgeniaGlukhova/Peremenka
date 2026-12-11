<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, ChevronLeft, ChevronRight, Play, Heart } from 'lucide-vue-next'
import ContentPreviewModal, { type ContentItem } from '@/components/modals/ContentPreviewModal.vue'
import { getAppData, updateAppData } from '@/data/storage'

// Импорт ваших иллюстраций из src/assets/images/
import exImg1 from '@/assets/images/exercise1.png'
import exImg2 from '@/assets/images/exercise2.png'
import exImg3 from '@/assets/images/exercise3.png'
import exImg4 from '@/assets/images/exercise4.png'

import artImg1 from '@/assets/images/article1.png'
import artImg2 from '@/assets/images/article2.png'
import artImg3 from '@/assets/images/article3.png'

import vidImg1 from '@/assets/images/video1.png'
import vidImg2 from '@/assets/images/video2.png'
import vidImg3 from '@/assets/images/video3.png'
import vidImg4 from '@/assets/images/video4.png'

const appData = ref(getAppData())

// Активная вкладка-фильтр как на макете
type TabFilter = 'all' | 'favorites' | 'exercise' | 'article' | 'video'
const activeMode = ref<TabFilter>('all')
const searchQuery = ref('')

// 1. Упражнения
const exerciseCards: ContentItem[] = [
  {
    id: 101,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Утренняя настройка на день',
    author: 'Анна Смирнова',
    duration: '10 мин',
    summary: 'Базовый комплекс для мягкого старта.',
    fullText: 'Сделайте глубокий вдох у открытого окна, потянитесь вверх и настройтесь на спокойный рабочий ритм без спешки.',
    image: exImg1
  },
  {
    id: 102,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Снятие зажимов в спине и шее',
    author: 'Игорь Волков',
    duration: '12 мин',
    summary: 'Простые движения прямо за рабочим столом.',
    fullText: 'Мягкие круговые движения плечами и наклоны головы помогут снять усталость после нескольких уроков подряд.',
    image: exImg2
  },
  {
    id: 103,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Вечернее замедление',
    author: 'Елена Ковалёва',
    duration: '15 мин',
    summary: 'Подготовка ко сну и спокойному вечеру.',
    fullText: 'Заварите тёплый травяной чай, отложите телефон и проведите 15 минут в тишине перед сном.',
    image: exImg3
  },
  {
    id: 104,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Дыхательный якорь на перемене',
    author: 'Анна Смирнова',
    duration: '5 мин',
    summary: 'Быстрое восстановление за 5 минут.',
    fullText: 'Пять спокойных циклов дыхания для перезагрузки между уроками.',
    image: exImg4
  }
]

// 2. Статьи
const articleCards: ContentItem[] = [
  {
    id: 201,
    type: 'article',
    badge: 'Статья дня',
    title: 'Как делать регулярные перерывы и не выгорать',
    author: 'Редакция Переменки',
    duration: '6 мин чтения',
    summary: 'Разбираем научный подход к коротким паузам в течение дня.',
    fullText: 'Даже 5 минут полной тишины без проверки тетрадей и чатов снижают уровень стресса и помогают сохранить теплоту в общении с учениками.',
    image: artImg1
  },
  {
    id: 202,
    type: 'article',
    badge: 'Статья',
    title: 'Цифровой детокс на 30 минут',
    author: 'Мария Соколова',
    duration: '4 мин чтения',
    summary: 'Почему мозгу необходима тишина без уведомлений.',
    fullText: 'Уберите телефон в другую комнату хотя бы на полчаса после школы, чтобы нервная система успела восстановиться.',
    image: artImg2
  },
  {
    id: 203,
    type: 'article',
    badge: 'Статья',
    title: 'Ритм дня: как найти свои пики активности',
    author: 'Дмитрий Орлов',
    duration: '8 мин чтения',
    summary: 'Простой способ распределить сложные и лёгкие задачи.',
    fullText: 'Планируйте проверку тетрадей на часы высокой концентрации, а рутинные дела оставляйте на более спокойное время.',
    image: artImg3
  }
]

// 3. Видео
const videoCards: ContentItem[] = [
  {
    id: 301,
    type: 'video',
    badge: 'Видео',
    title: 'Видеоурок: Разминка за 7 минут',
    author: 'Игорь Волков',
    duration: '07:20',
    summary: 'Повторяйте движения за тренером.',
    fullText: 'Короткий видеокомплекс для разминки плечевого пояса и спины между сменами.',
    image: vidImg1
  },
  {
    id: 302,
    type: 'video',
    badge: 'Видео',
    title: 'Практика спокойного дыхания',
    author: 'Елена Ковалёва',
    duration: '05:45',
    summary: 'Аудио- и видеосопровождение.',
    fullText: 'Спокойная видеопрактика дыхания с визуальным ритмом вдоха и выдоха.',
    image: vidImg2
  },
  {
    id: 303,
    type: 'video',
    badge: 'Видео',
    title: 'Как организовать рабочее место',
    author: 'Редакция Переменки',
    duration: '09:10',
    summary: 'Короткий видеогид по эргономике.',
    fullText: 'Советы по организации рабочего стола учителя для комфортной работы.',
    image: vidImg3
  },
  {
    id: 304,
    type: 'video',
    badge: 'Видео',
    title: 'Вечерняя растяжка перед сном',
    author: 'Анна Смирнова',
    duration: '11:30',
    summary: 'Плавный комплекс на всё тело.',
    fullText: 'Мягкий вечерний видеоурок для снятия накопленного напряжения.',
    image: vidImg4
  }
]

// Фильтрация списка с учётом активной вкладки и поиска
const filterList = (list: ContentItem[]) => {
  let result = list

  if (activeMode.value === 'favorites') {
    result = result.filter((item) => appData.value.favoriteIds.includes(item.id))
  }

  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    result = result.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q)
    )
  }

  return result
}

const showExercises = computed(() => activeMode.value === 'all' || activeMode.value === 'favorites' || activeMode.value === 'exercise')
const showArticles = computed(() => activeMode.value === 'all' || activeMode.value === 'favorites' || activeMode.value === 'article')
const showVideos = computed(() => activeMode.value === 'all' || activeMode.value === 'favorites' || activeMode.value === 'video')

const filteredExercises = computed(() => (showExercises.value ? filterList(exerciseCards) : []))
const filteredArticles = computed(() => (showArticles.value ? filterList(articleCards) : []))
const filteredVideos = computed(() => (showVideos.value ? filterList(videoCards) : []))

const totalFoundCount = computed(
  () =>
    filteredExercises.value.length +
    filteredArticles.value.length +
    filteredVideos.value.length
)

// Слайдеры
const exerciseIndex = ref(0)
const articleIndex = ref(0)
const videoIndex = ref(0)

const resetSliders = () => {
  exerciseIndex.value = 0
  articleIndex.value = 0
  videoIndex.value = 0
}

const switchMode = (mode: TabFilter) => {
  activeMode.value = mode
  resetSliders()
}

const visibleExercises = computed(() =>
  filteredExercises.value.slice(exerciseIndex.value, exerciseIndex.value + 3)
)
const visibleArticles = computed(() =>
  filteredArticles.value.slice(articleIndex.value, articleIndex.value + 2)
)
const visibleVideos = computed(() =>
  filteredVideos.value.slice(videoIndex.value, videoIndex.value + 3)
)

const slideExercises = (dir: -1 | 1) => {
  const next = exerciseIndex.value + dir
  if (next >= 0 && next + 3 <= filteredExercises.value.length) exerciseIndex.value = next
}

const slideArticles = (dir: -1 | 1) => {
  const next = articleIndex.value + dir
  if (next >= 0 && next + 2 <= filteredArticles.value.length) articleIndex.value = next
}

const slideVideos = (dir: -1 | 1) => {
  const next = videoIndex.value + dir
  if (next >= 0 && next + 3 <= filteredVideos.value.length) videoIndex.value = next
}

// Модальное окно и Избранное
const isModalOpen = ref(false)
const activeItem = ref<ContentItem | null>(null)

const openPreview = (item: ContentItem) => {
  activeItem.value = item
  isModalOpen.value = true
}

const toggleFavorite = (item: ContentItem) => {
  const favs = [...appData.value.favoriteIds]
  const index = favs.indexOf(item.id)
  if (index === -1) favs.push(item.id)
  else favs.splice(index, 1)

  appData.value = updateAppData({ favoriteIds: favs })
}
</script>
<template>
  <div class="articles-page">
    <!-- ПОИСК И РЯД ОВАЛЬНЫХ ВКЛАДОК КАК НА МАКЕТЕ -->
    <div class="top-controls">
      <div class="search-input-box">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Поиск упражнений, статей и видео..."
          @input="resetSliders"
        />
        <Search :size="18" class="search-icon" />
      </div>

      <div class="mode-tabs">
        <button
          type="button"
          class="mode-pill"
          :class="{ active: activeMode === 'all' }"
          @click="switchMode('all')"
        >
          Все материалы
        </button>

        <button
          type="button"
          class="mode-pill fav-pill"
          :class="{ active: activeMode === 'favorites' }"
          @click="switchMode('favorites')"
        >
          <Heart :size="14" class="fav-heart" :fill="activeMode === 'favorites' ? 'currentColor' : 'none'" />
          <span>Избранное</span>
          <span class="fav-count">{{ appData.favoriteIds.length }}</span>
        </button>

        <button
          type="button"
          class="mode-pill"
          :class="{ active: activeMode === 'exercise' }"
          @click="switchMode('exercise')"
        >
          Упражнения
        </button>

        <button
          type="button"
          class="mode-pill"
          :class="{ active: activeMode === 'article' }"
          @click="switchMode('article')"
        >
          Статьи
        </button>

        <button
          type="button"
          class="mode-pill"
          :class="{ active: activeMode === 'video' }"
          @click="switchMode('video')"
        >
          Видео
        </button>
      </div>
    </div>

    <!-- Пустое состояние -->
    <div v-if="totalFoundCount === 0" class="empty-state-box">
      <template v-if="activeMode === 'favorites'">
        <h3>В избранном пока пусто</h3>
        <p>Откройте любое упражнение, статью или видео и нажмите «В избранное», чтобы сохранить его сюда.</p>
        <button type="button" class="back-to-all-btn" @click="switchMode('all')">
          Перейти ко всем материалам
        </button>
      </template>
      <template v-else>
        <h3>Ничего не найдено</h3>
        <p>Попробуйте изменить поисковый запрос.</p>
      </template>
    </div>

    <!-- БЛОК 1: УПРАЖНЕНИЯ (3 цветные пастельные карточки как на макете) -->
    <section v-if="filteredExercises.length > 0" class="catalog-section">
      <div class="section-top">
        <h2 class="section-heading">Упражнения</h2>
        <div v-if="filteredExercises.length > 3" class="section-arrows">
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="exerciseIndex === 0"
            @click="slideExercises(-1)"
          >
            <ChevronLeft :size="17" />
          </button>
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="exerciseIndex + 3 >= filteredExercises.length"
            @click="slideExercises(1)"
          >
            <ChevronRight :size="17" />
          </button>
        </div>
      </div>

      <div class="three-cards-grid">
        <article
          v-for="(item, idx) in visibleExercises"
          :key="item.id"
          class="media-card exercise-card"
          :class="`ex-tone-${idx % 3}`"
          @click="openPreview(item)"
        >
          <div class="card-thumb">
            <span class="card-badge pill-white">{{ item.badge }}</span>
            <img :src="item.image" :alt="item.title" class="card-cover-img" />
          </div>
          <div class="card-info">
            <h3 class="card-title">{{ item.title }}</h3>
            <div class="card-bottom-meta">
              <span class="card-author">{{ item.author }}</span>
              <span class="card-duration">{{ item.duration }}</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- БЛОК 2: СТАТЬИ (Широкая белая + розовая карточка справа как на макете) -->
    <section v-if="filteredArticles.length > 0" class="catalog-section">
      <div class="section-top">
        <h2 class="section-heading">Статьи</h2>
        <div v-if="filteredArticles.length > 2" class="section-arrows">
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="articleIndex === 0"
            @click="slideArticles(-1)"
          >
            <ChevronLeft :size="17" />
          </button>
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="articleIndex + 2 >= filteredArticles.length"
            @click="slideArticles(1)"
          >
            <ChevronRight :size="17" />
          </button>
        </div>
      </div>

      <div class="articles-two-grid">
        <article
          v-for="(item, idx) in visibleArticles"
          :key="item.id"
          class="media-card article-card"
          :class="idx === 0 ? 'art-main' : 'art-side'"
          @click="openPreview(item)"
        >
          <div class="card-thumb tall-thumb">
            <span class="card-badge" :class="idx === 0 ? 'pill-pink' : 'pill-teal'">
              {{ item.badge }}
            </span>
            <img :src="item.image" :alt="item.title" class="card-cover-img" />
          </div>
          <div class="card-info">
            <h3 class="card-title">{{ item.title }}</h3>
            <div class="card-bottom-meta">
              <span class="card-author">{{ item.author }}</span>
              <span class="card-duration">{{ item.duration }}</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- БЛОК 3: ВИДЕО (3 глубоких бирюзовых карточки как внизу на макете) -->
    <section v-if="filteredVideos.length > 0" class="catalog-section">
      <div class="section-top">
        <h2 class="section-heading">Видео</h2>
        <div v-if="filteredVideos.length > 3" class="section-arrows">
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="videoIndex === 0"
            @click="slideVideos(-1)"
          >
            <ChevronLeft :size="17" />
          </button>
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="videoIndex + 3 >= filteredVideos.length"
            @click="slideVideos(1)"
          >
            <ChevronRight :size="17" />
          </button>
        </div>
      </div>

      <div class="three-cards-grid">
        <article
          v-for="(item, idx) in visibleVideos"
          :key="item.id"
          class="media-card video-card"
          :class="`vid-tone-${idx % 3}`"
          @click="openPreview(item)"
        >
          <div class="card-thumb">
            <span class="card-badge pill-white">{{ item.badge }}</span>
            <img :src="item.image" :alt="item.title" class="card-cover-img" />
            <div class="mini-play-icon">
              <Play :size="18" fill="currentColor" />
            </div>
          </div>
          <div class="card-info">
            <h3 class="card-title">{{ item.title }}</h3>
            <div class="card-bottom-meta">
              <span class="card-author">{{ item.author }}</span>
              <span class="card-duration">{{ item.duration }}</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <ContentPreviewModal
      :is-open="isModalOpen"
      :item="activeItem"
      :is-favorite="activeItem ? appData.favoriteIds.includes(activeItem.id) : false"
      @close="isModalOpen = false"
      @toggle-favorite="toggleFavorite"
    />
  </div>
</template>
<style scoped>
.articles-page {
  width: 100%;
}

/* --- Верхний поиск и 5 овальных вкладок --- */
.top-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 28px;
}

.search-input-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-input-box input {
  width: 100%;
  padding: 13px 44px 13px 20px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  color: #1a2b34;
  background-color: #ffffff;
  border: 1.5px solid #e2dfd7;
  border-radius: 999px;
  outline: none;
  box-shadow: 0 4px 12px rgba(26, 43, 52, 0.03);
}

.search-input-box input:focus {
  border-color: #2c7b96;
}

.search-icon {
  position: absolute;
  right: 18px;
  color: #4e616b;
  pointer-events: none;
}

.mode-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.mode-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 18px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  color: #1a2b34;
  background-color: #ffffff;
  border: 1px solid #e2dfd7;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-pill:hover {
  border-color: #e6487d;
}

.mode-pill.fav-pill {
  background-color: #fce8ea;
  border-color: #f4b8bd;
}

.fav-heart {
  color: #e6487d;
}

/* Активная кнопка — яркий малиново-розовый как «Все материалы» на макете */
.mode-pill.active {
  color: #ffffff;
  background-color: #e6487d;
  border-color: #e6487d;
  box-shadow: 0 4px 12px rgba(230, 72, 125, 0.28);
}

.mode-pill.active .fav-heart {
  color: #ffffff;
}

.fav-count {
  padding: 1px 7px;
  font-size: 11px;
  font-weight: 800;
  background-color: rgba(255, 255, 255, 0.85);
  color: #1a2b34;
  border-radius: 999px;
}

/* --- Пустое состояние --- */
.empty-state-box {
  padding: 48px 24px;
  text-align: center;
  background-color: #ffffff;
  border: 1.5px dashed #dce9fe;
  border-radius: 26px;
}

.back-to-all-btn {
  margin-top: 16px;
  padding: 11px 22px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

/* --- Секции слайдеров --- */
.catalog-section {
  margin-bottom: 34px;
}

.section-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.section-heading {
  margin: 0;
  font-size: 20px;
  font-weight: 900;
  color: #1a2b34;
}

.section-arrows {
  display: flex;
  gap: 6px;
}

.text-arrow-btn {
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 1px solid #e2dfd7;
  border-radius: 50%;
  color: #4e616b;
  cursor: pointer;
}

.text-arrow-btn:hover:not(:disabled) {
  border-color: #2c7b96;
  color: #2c7b96;
}

.text-arrow-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.three-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.articles-two-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

/* --- Общая карточка --- */
.media-card {
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(26, 43, 52, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.media-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 28px rgba(26, 43, 52, 0.1);
}

/* Цвета 3 карточек Упражнений как на макете (жёлтый, голубой, сиреневый) */
.exercise-card.ex-tone-0 { background-color: #fdf8d8; border: 1.5px solid #f2e59b; }
.exercise-card.ex-tone-1 { background-color: #dce9fe; border: 1.5px solid #c2d9fc; }
.exercise-card.ex-tone-2 { background-color: #e6e0f8; border: 1.5px solid #d1c6f2; }

/* Цвета карточек Статьи (широкая белая + боковая розовая) */
.article-card.art-main { background-color: #ffffff; border: 1.5px solid #e2dfd7; }
.article-card.art-side { background-color: #fce8ea; border: 1.5px solid #f4b8bd; }

/* Цвета карточек Видео (глубокий сине-бирюзовый с белым текстом как внизу макета) */
.video-card.vid-tone-0 { background-color: #1b4958; color: #ffffff; }
.video-card.vid-tone-1 { background-color: #2c7b96; color: #ffffff; }
.video-card.vid-tone-2 { background-color: #235d70; color: #ffffff; }

.card-thumb {
  position: relative;
  height: 155px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.tall-thumb {
  height: 220px;
}

.card-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.media-card:hover .card-cover-img {
  transform: scale(1.04);
}

/* Бейджи в левом верхнем углу */
.card-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 800;
  border-radius: 999px;
}

.pill-white {
  background-color: rgba(255, 255, 255, 0.9);
  color: #1a2b34;
}

.pill-pink {
  background-color: #e6487d;
  color: #ffffff;
}

.pill-teal {
  background-color: #2c7b96;
  color: #ffffff;
}

.mini-play-icon {
  position: absolute;
  z-index: 2;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: rgba(26, 43, 52, 0.72);
  color: #ffffff;
  border: 2px solid rgba(255, 255, 255, 0.85);
}

.card-info {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-bottom-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  opacity: 0.8;
}

.card-duration {
  font-weight: 800;
}

@media (max-width: 960px) {
  .three-cards-grid,
  .articles-two-grid {
    grid-template-columns: 1fr;
  }

  .tall-thumb {
    height: 170px;
  }
}
</style>
