<script setup lang="ts">
import { X, Heart, Play, Clock } from 'lucide-vue-next'

export interface ContentItem {
  id: number
  type: 'exercise' | 'article' | 'video'
  badge: string
  title: string
  author: string
  duration: string
  summary: string
  fullText: string
  image?: string
}

defineProps<{
  isOpen: boolean
  item: ContentItem | null
  isFavorite: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'toggle-favorite', item: ContentItem): void
}>()
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen && item" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-card" role="dialog" aria-modal="true">
        <div class="modal-top-bar">
          <span class="modal-badge">{{ item.badge }}</span>
          <button type="button" class="close-btn" aria-label="Закрыть" @click="emit('close')">
            <X :size="18" />
          </button>
        </div>

        <!-- Зона медиа: выводит фото карточки, а для видео добавляет кнопку Play -->
        <div class="media-box" :class="{ 'is-video': item.type === 'video' && !item.image }">
          <img
            v-if="item.image"
            :src="item.image"
            :alt="item.title"
            class="modal-preview-img"
          />

          <template v-else-if="item.type === 'video'">
            <div class="play-circle">
              <Play :size="28" fill="currentColor" />
            </div>
            <span>Видеоурок ({{ item.duration }})</span>
          </template>

          <template v-else>
            <span>Иллюстрация материала</span>
          </template>

          <!-- Кнопка Play поверх картинки, если открыто видео -->
          <div v-if="item.type === 'video' && item.image" class="video-overlay-play">
            <div class="play-circle">
              <Play :size="26" fill="currentColor" />
            </div>
          </div>
        </div>

        <h2 class="modal-title">{{ item.title }}</h2>

        <div class="modal-meta">
          <span>Автор: {{ item.author }}</span>
          <span class="meta-dot">•</span>
          <span class="meta-time">
            <Clock :size="14" />
            {{ item.duration }}
          </span>
        </div>

        <p class="modal-body-text">{{ item.fullText }}</p>

        <div class="modal-footer">
          <button
            type="button"
            class="fav-btn"
            :class="{ active: isFavorite }"
            @click="emit('toggle-favorite', item)"
          >
            <Heart :size="18" :fill="isFavorite ? 'currentColor' : 'none'" />
            <span>{{ isFavorite ? 'В избранном' : 'В избранное' }}</span>
          </button>

          <button type="button" class="done-btn" @click="emit('close')">
            Закрыть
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
  width: 100%;
  max-width: 580px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
  background-color: #ffffff;
  color: #1a2b34;
  border: 2px solid #dce9fe;
  border-radius: 32px;
  box-shadow: 0 24px 40px rgba(44, 123, 150, 0.16);
}

.modal-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.modal-badge {
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 800;
  color: #2c7b96;
  background-color: #dce9fe;
  border-radius: 999px;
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

.close-btn:hover {
  background-color: #fce8ea;
  color: #e6487d;
}

.media-box {
  position: relative;
  height: 230px;
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: linear-gradient(145deg, #fdf8d8 0%, #edf3fe 100%);
  border-radius: 22px;
  overflow: hidden;
  font-size: 14px;
  font-weight: 700;
  color: #2c7b96;
}

.media-box.is-video {
  background: linear-gradient(145deg, #2c7b96 0%, #1d576b 100%);
  color: #ffffff;
}

.modal-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-overlay-play {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(26, 43, 52, 0.25);
}

.play-circle {
  width: 58px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #faf19e;
  color: #1a2b34;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.modal-title {
  margin: 0 0 10px;
  font-size: 24px;
  font-weight: 900;
  color: #1a2b34;
}

.modal-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  font-size: 13px;
  font-weight: 600;
  color: #4e616b;
}

.meta-time {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #2c7b96;
}

.modal-body-text {
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.65;
  color: #1a2b34;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #f1efe9;
}

.fav-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: #1a2b34;
  background-color: #f6f3ec;
  border: 1.5px solid #e2dfd7;
  border-radius: 999px;
  cursor: pointer;
}

.fav-btn.active {
  color: #e6487d;
  border-color: #f4b8bd;
  background-color: #fce8ea;
}

.done-btn {
  padding: 11px 24px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.done-btn:hover {
  background-color: #d6386d;
}
</style>
