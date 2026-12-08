<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, ChevronLeft, ChevronRight, Play, Heart } from 'lucide-vue-next'
import ContentPreviewModal, { type ContentItem } from '@/components/modals/ContentPreviewModal.vue'

// Режим просмотра: 'all' (Все материалы) или 'favorites' (Избранное)
const activeMode = ref<'all' | 'favorites'>('all')
const searchQuery = ref('')

// 1. Карточки упражнений
const exerciseCards: ContentItem[] = [
  {
    id: 101,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Утренняя настройка на день',
    author: 'Анна Смирнова',
    duration: '10 мин',
    summary: 'Базовый комплекс для мягкого старта.',
    fullText: 'Подробный текст первого упражнения с фото и рекомендациями по выполнению.'
  },
  {
    id: 102,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Снятие зажимов в спине и шее',
    author: 'Игорь Волков',
    duration: '12 мин',
    summary: 'Простые движения прямо за рабочим столом.',
    fullText: 'Подробный текст второго упражнения для разминки плечевого пояса и спины.'
  },
  {
    id: 103,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Вечернее замедление',
    author: 'Елена Ковалёва',
    duration: '15 мин',
    summary: 'Подготовка ко сну и спокойному вечеру.',
    fullText: 'Подробный текст третьего упражнения для плавного завершения активного дня.'
  },
  {
    id: 104,
    type: 'exercise',
    badge: 'Упражнение',
    title: 'Энергия за 5 минут',
    author: 'Анна Смирнова',
    duration: '5 мин',
    summary: 'Быстрый способ взбодриться.',
    fullText: 'Подробный текст четвёртого упражнения для восстановления тонуса.'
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
    fullText: 'Полный текст большой статьи. Здесь будет основной материал, разделённый на абзацы, с полезными советами и примерами из практики.'
  },
  {
    id: 202,
    type: 'article',
    badge: 'Статья',
    title: 'Цифровой детокс на 30 минут',
    author: 'Мария Соколова',
    duration: '4 мин чтения',
    summary: 'Почему мозгу необходима тишина без уведомлений.',
    fullText: 'Полный текст второй статьи о том, как информационный поток влияет на усталость и как легко устраивать мини-детокс.'
  },
  {
    id: 203,
    type: 'article',
    badge: 'Статья',
    title: 'Ритм дня: как найти свои пики активности',
    author: 'Дмитрий Орлов',
    duration: '8 мин чтения',
    summary: 'Простой способ распределить сложные и лёгкие задачи.',
    fullText: 'Полный текст третьей статьи о биоритмах и планировании дня без перегрузок.'
  }
]

// 3. Видеоматериалы
const videoCards: ContentItem[] = [
  {
    id: 301,
    type: 'video',
    badge: 'Видео',
    title: 'Видеоурок: Разминка за 7 минут',
    author: 'Игорь Волков',
    duration: '07:20',
    summary: 'Повторяйте движения за тренером.',
    fullText: 'Описание видеоурока и таймкоды основных упражнений, которые показаны в ролике.'
  },
  {
    id: 302,
    type: 'video',
    badge: 'Видео',
    title: 'Практика спокойного дыхания',
    author: 'Елена Ковалёва',
    duration: '05:45',
    summary: 'Аудио- и видеосопровождение.',
    fullText: 'Описание видеопрактики дыхания с подсказками по ритму вдоха и выдоха.'
  },
  {
    id: 303,
    type: 'video',
    badge: 'Видео',
    title: 'Как организовать рабочее место',
    author: 'Редакция Переменки',
    duration: '09:10',
    summary: 'Короткий видеогид по эргономике.',
    fullText: 'Описание видеогида по настройке высоты монитора, света и посадки.'
  },
  {
    id: 304,
    type: 'video',
    badge: 'Видео',
    title: 'Вечерняя растяжка перед сном',
    author: 'Анна Смирнова',
    duration: '11:30',
    summary: 'Плавный комплекс на всё тело.',
    fullText: 'Описание вечернего видеокомплекса для снятия мышечного напряжения.'
  }
]

// Избранные ID из localStorage
const favoriteIds = ref<number[]>(
  JSON.parse(localStorage.getItem('peremenka_favorites') || '[]')
)

// Общая фильтрация (вкладка «Избранное» + поиск)
const filterItems = (list: ContentItem[]) => {
  let result = list

  if (activeMode.value === 'favorites') {
    result = result.filter((item) => favoriteIds.value.includes(item.id))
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

const filteredExercises = computed(() => filterItems(exerciseCards))
const filteredArticles = computed(() => filterItems(articleCards))
const filteredVideos = computed(() => filterItems(videoCards))

const totalFoundCount = computed(
  () =>
    filteredExercises.value.length +
    filteredArticles.value.length +
    filteredVideos.value.length
)

// Индексы слайдеров
const exerciseIndex = ref(0)
const articleIndex = ref(0)
const videoIndex = ref(0)

const resetSliders = () => {
  exerciseIndex.value = 0
  articleIndex.value = 0
  videoIndex.value = 0
}

const switchMode = (mode: 'all' | 'favorites') => {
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

// Модальное окно
const isModalOpen = ref(false)
const activeItem = ref<ContentItem | null>(null)

const openPreview = (item: ContentItem) => {
  activeItem.value = item
  isModalOpen.value = true
}

const toggleFavorite = (item: ContentItem) => {
  const index = favoriteIds.value.indexOf(item.id)
  if (index === -1) {
    favoriteIds.value.push(item.id)
  } else {
    favoriteIds.value.splice(index, 1)
  }
  localStorage.setItem('peremenka_favorites', JSON.stringify(favoriteIds.value))
}
</script>
<template>
  <div class="articles-page">
    <!-- ВЕРХНЯЯ ПАНЕЛЬ: ПОИСК И ВКЛАДКИ «ВСЕ» / «ИЗБРАННОЕ» -->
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
          class="mode-pill"
          :class="{ active: activeMode === 'favorites' }"
          @click="switchMode('favorites')"
        >
          <Heart :size="15" :fill="activeMode === 'favorites' ? 'currentColor' : 'none'" />
          <span>Избранное</span>
          <span class="fav-count">{{ favoriteIds.length }}</span>
        </button>
      </div>
    </div>

    <!-- ПУСТОЕ СОСТОЯНИЕ -->
    <div v-if="totalFoundCount === 0" class="empty-state-box">
      <template v-if="activeMode === 'favorites'">
        <h3>В избранном пока пусто</h3>
        <p>Откройте любое упражнение, статью или видео и нажмите «В избранное», чтобы сохранить материал сюда.</p>
        <button type="button" class="back-to-all-btn" @click="switchMode('all')">
          Перейти ко всем материалам
        </button>
      </template>
      <template v-else>
        <h3>Ничего не найдено</h3>
        <p>Попробуйте изменить поисковый запрос.</p>
      </template>
    </div>

    <!-- БЛОК 1: УПРАЖНЕНИЯ -->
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
            <ChevronLeft :size="18" />
          </button>
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="exerciseIndex + 3 >= filteredExercises.length"
            @click="slideExercises(1)"
          >
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>

      <div class="three-cards-grid">
        <article
          v-for="item in visibleExercises"
          :key="item.id"
          class="media-card"
          @click="openPreview(item)"
        >
          <div class="card-thumb">
            <span class="card-badge">{{ item.badge }}</span>
            <span class="thumb-placeholder">Фото упражнения</span>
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

    <!-- БЛОК 2: СТАТЬИ -->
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
            <ChevronLeft :size="18" />
          </button>
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="articleIndex + 2 >= filteredArticles.length"
            @click="slideArticles(1)"
          >
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>

      <div class="articles-two-grid">
        <article
          v-for="item in visibleArticles"
          :key="item.id"
          class="media-card"
          @click="openPreview(item)"
        >
          <div class="card-thumb tall-thumb">
            <span class="card-badge">{{ item.badge }}</span>
            <span class="thumb-placeholder">Иллюстрация статьи</span>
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

    <!-- БЛОК 3: ВИДЕО -->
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
            <ChevronLeft :size="18" />
          </button>
          <button
            type="button"
            class="text-arrow-btn"
            :disabled="videoIndex + 3 >= filteredVideos.length"
            @click="slideVideos(1)"
          >
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>

      <div class="three-cards-grid">
        <article
          v-for="item in visibleVideos"
          :key="item.id"
          class="media-card"
          @click="openPreview(item)"
        >
          <div class="card-thumb video-thumb">
            <span class="card-badge">{{ item.badge }}</span>
            <div class="mini-play-icon">
              <Play :size="20" />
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

    <!-- МОДАЛЬНОЕ ОКНО -->
    <ContentPreviewModal
      :is-open="isModalOpen"
      :item="activeItem"
      :is-favorite="activeItem ? favoriteIds.includes(activeItem.id) : false"
      @close="isModalOpen = false"
      @toggle-favorite="toggleFavorite"
    />
  </div>
</template>
<style scoped>
.articles-page {
  width: 100%;
}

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
  font-size: 15px;
  color: var(--text-primary, #111827);
  background-color: var(--bg-card, #ffffff);
  border: 2px solid var(--text-primary, #111827);
  border-radius: 999px;
  outline: none;
}

.search-icon {
  position: absolute;
  right: 18px;
  color: var(--text-primary, #111827);
  pointer-events: none;
}

.mode-tabs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mode-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary, #4b5563);
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-pill:hover {
  border-color: var(--text-primary, #111827);
  color: var(--text-primary, #111827);
}

.mode-pill.active {
  color: var(--text-primary, #111827);
  background-color: var(--bg-subtle, #f3f4f6);
  border: 2px solid var(--text-primary, #111827);
}

.fav-count {
  padding: 1px 7px;
  font-size: 12px;
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 999px;
}

.empty-state-box {
  padding: 48px 24px;
  text-align: center;
  background-color: var(--bg-card, #ffffff);
  border: 1px dashed var(--border-color, #d1d5db);
  border-radius: 24px;
}

.empty-state-box h3 {
  margin: 0 0 8px;
  font-size: 20px;
  color: var(--text-primary, #111827);
}

.empty-state-box p {
  margin: 0 0 20px;
  font-size: 14px;
  color: var(--text-secondary, #6b7280);
}

.back-to-all-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  color: var(--btn-text, #ffffff);
  background-color: var(--btn-bg, #111827);
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.catalog-section {
  margin-bottom: 36px;
}

.section-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.section-heading {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary, #111827);
}

.section-arrows {
  display: flex;
  gap: 6px;
}

.text-arrow-btn {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 50%;
  color: var(--text-primary, #111827);
  cursor: pointer;
}

.text-arrow-btn:hover:not(:disabled) {
  background-color: var(--bg-subtle, #f3f4f6);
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

.media-card {
  display: flex;
  flex-direction: column;
  background-color: var(--bg-card, #ffffff);
  border: 2px solid var(--text-primary, #111827);
  border-radius: 22px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.media-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.07);
}

.card-thumb {
  position: relative;
  height: 145px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-subtle, #f3f4f6);
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}

.tall-thumb {
  height: 220px;
}

.video-thumb {
  background-color: #1f2937;
}

.card-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 700;
  color: #111827;
  background-color: #ffffff;
  border: 1px solid #111827;
  border-radius: 999px;
}

.thumb-placeholder {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

.mini-play-icon {
  width: 46px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #ffffff;
  color: #111827;
}

.card-info {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary, #111827);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-bottom-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary, #6b7280);
}

.card-duration {
  font-weight: 700;
  color: var(--text-primary, #111827);
}

@media (max-width: 960px) {
  .three-cards-grid,
  .articles-two-grid {
    grid-template-columns: 1fr;
  }

  .tall-thumb {
    height: 160px;
  }
}
</style>
