<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Play,
  Sparkles,
  Brain,
  HeartPulse,
  Compass,
  Coffee
} from 'lucide-vue-next'
import ContentPreviewModal, { type ContentItem } from '@/components/modals/ContentPreviewModal.vue'

// Поисковый запрос
const searchQuery = ref('')

// 2. Карточки упражнений (первый ряд слайдера как Recent Search на референсе)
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

// 3. Статьи (второй блок, широкая + обычная карточки как Popular Class на референсе)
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

// 4. Видеоматериалы (третий блок как Newest Class на референсе)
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

// Горизонтальная прокрутка слайдеров по кнопкам ← →
const pillsRowRef = ref<HTMLElement | null>(null)
const exercisesRowRef = ref<HTMLElement | null>(null)
const articlesRowRef = ref<HTMLElement | null>(null)
const videosRowRef = ref<HTMLElement | null>(null)

const scrollRow = (el: HTMLElement | null, direction: 'left' | 'right') => {
  if (!el) return
  const offset = direction === 'left' ? -320 : 320
  el.scrollBy({ left: offset, behavior: 'smooth' })
}

// Фильтрация по строке поиска
const filterBySearch = (list: ContentItem[]) => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q)
  )
}

const filteredExercises = computed(() => filterBySearch(exerciseCards))
const filteredArticles = computed(() => filterBySearch(articleCards))
const filteredVideos = computed(() => filterBySearch(videoCards))

// Модальное окно и сохранение в Избранное (localStorage)
const isModalOpen = ref(false)
const activeItem = ref<ContentItem | null>(null)
const favoriteIds = ref<number[]>(
  JSON.parse(localStorage.getItem('peremenka_favorites') || '[]')
)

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

  // Сохраняем также полные объекты избранного, чтобы вкладка «Избранное» сразу их показала
  const savedItems: ContentItem[] = JSON.parse(
    localStorage.getItem('peremenka_favorite_items') || '[]'
  )
  const itemIdx = savedItems.findIndex((i) => i.id === item.id)
  if (itemIdx === -1) {
    savedItems.push(item)
  } else {
    savedItems.splice(itemIdx, 1)
  }
  localStorage.setItem('peremenka_favorite_items', JSON.stringify(savedItems))
}
</script>

<template>
  <div class="articles-page">
    <!-- ВЕРХНЯЯ ПАНЕЛЬ: ПОИСК (как на референсе) -->
    <div class="top-search-bar">
      <div class="search-input-box">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Поиск упражнений, статей и видео..."
        />
        <Search :size="18" class="search-icon" />
      </div>
    </div>

        <!-- БЛОК 1: СЛАЙДЕР УПРАЖНЕНИЙ -->
    <section class="catalog-section">
      <div class="section-top">
        <h2 class="section-heading">Упражнения</h2>
        <div class="section-arrows">
          <button type="button" class="text-arrow-btn" @click="scrollRow(exercisesRowRef, 'left')">
            <ChevronLeft :size="18" />
          </button>
          <button type="button" class="text-arrow-btn" @click="scrollRow(exercisesRowRef, 'right')">
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>

      <div ref="exercisesRowRef" class="cards-slider-track">
        <article
          v-for="item in filteredExercises"
          :key="item.id"
          class="media-card standard-card"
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

    <!-- БЛОК 2: СЛАЙДЕР СТАТЕЙ (широкая + обычная карточки как на референсе) -->
    <section class="catalog-section">
      <div class="section-top">
        <h2 class="section-heading">Статьи</h2>
        <div class="section-arrows">
          <button type="button" class="text-arrow-btn" @click="scrollRow(articlesRowRef, 'left')">
            <ChevronLeft :size="18" />
          </button>
          <button type="button" class="text-arrow-btn" @click="scrollRow(articlesRowRef, 'right')">
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>

      <div ref="articlesRowRef" class="cards-slider-track">
        <article
          v-for="(item, index) in filteredArticles"
          :key="item.id"
          class="media-card"
          :class="index === 0 ? 'featured-wide-card' : 'featured-side-card'"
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

    <!-- БЛОК 3: СЛАЙДЕР ВИДЕО -->
    <section class="catalog-section">
      <div class="section-top">
        <h2 class="section-heading">Видео</h2>
        <div class="section-arrows">
          <button type="button" class="text-arrow-btn" @click="scrollRow(videosRowRef, 'left')">
            <ChevronLeft :size="18" />
          </button>
          <button type="button" class="text-arrow-btn" @click="scrollRow(videosRowRef, 'right')">
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>

      <div ref="videosRowRef" class="cards-slider-track">
        <article
          v-for="item in filteredVideos"
          :key="item.id"
          class="media-card standard-card"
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

    <!-- МОДАЛЬНОЕ ОКНО ПРОСМОТРА УПРАЖНЕНИЯ / СТАТЬИ / ВИДЕО -->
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

/* --- Верхний поиск --- */
.top-search-bar {
  margin-bottom: 20px;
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

/* --- Секции слайдеров --- */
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

.text-arrow-btn:hover {
  background-color: var(--bg-subtle, #f3f4f6);
}

.cards-slider-track {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 6px;
}

.cards-slider-track::-webkit-scrollbar {
  display: none;
}

/* --- Карточки --- */
.media-card {
  flex-shrink: 0;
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

.standard-card {
  width: 310px;
}

.featured-wide-card {
  width: 620px;
}

.featured-side-card {
  width: 320px;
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

@media (max-width: 768px) {
  .featured-wide-card {
    width: 310px;
  }

  .tall-thumb {
    height: 160px;
  }
}
</style>

