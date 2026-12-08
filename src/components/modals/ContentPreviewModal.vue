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

        <!-- Зона медиа: для видео показываем плеер-заглушку, для статей/упражнений — фото -->
        <div class="media-box" :class="{ 'is-video': item.type === 'video' }">
          <template v-if="item.type === 'video'">
            <div class="play-circle">
              <Play :size="28" />
            </div>
            <span>Место для видеоплеера ({{ item.duration }})</span>
          </template>
          <template v-else>
            <span>Место для фото / иллюстрации</span>
          </template>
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
  background-color: rgba(17, 24, 39, 0.6);
  backdrop-filter: blur(3px);
}

.modal-card {
  width: 100%;
  max-width: 580px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
  background-color: var(--bg-card, #ffffff);
  color: var(--text-primary, #111827);
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 28px;
  box-shadow: 0 24px 38px rgba(0, 0, 0, 0.2);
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
  font-weight: 600;
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 999px;
}

.close-btn {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-subtle, #f3f4f6);
  border: none;
  border-radius: 50%;
  color: var(--text-primary, #111827);
  cursor: pointer;
}

.media-box {
  height: 210px;
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background-color: var(--bg-subtle, #f3f4f6);
  border: 2px dashed var(--border-color, #9ca3af);
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary, #6b7280);
}

.media-box.is-video {
  background-color: #1f2937;
  border-style: solid;
  border-color: #374151;
  color: #f9fafb;
}

.play-circle {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #ffffff;
  color: #111827;
}

.modal-title {
  margin: 0 0 10px;
  font-size: 24px;
  font-weight: 700;
}

.modal-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  font-size: 13px;
  color: var(--text-secondary, #6b7280);
}

.meta-time {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.modal-body-text {
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.65;
  color: var(--text-primary, #374151);
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color, #e5e7eb);
}

.fav-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #111827);
  background-color: var(--bg-subtle, #f3f4f6);
  border: 1px solid var(--border-color, #d1d5db);
  border-radius: 999px;
  cursor: pointer;
}

.fav-btn.active {
  color: #dc2626;
  border-color: #fecaca;
  background-color: rgba(254, 226, 226, 0.35);
}

.done-btn {
  padding: 11px 24px;
  font-size: 14px;
  font-weight: 600;
  color: var(--btn-text, #ffffff);
  background-color: var(--btn-bg, #111827);
  border: none;
  border-radius: 999px;
  cursor: pointer;
}
</style>
