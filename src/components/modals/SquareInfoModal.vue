<script setup lang="ts">
// Принимаем данные выбранного квадрата и состояние открытия
defineProps<{
  isOpen: boolean
  item: {
    id: number
    title: string
    description: string
  } | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen && item" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-window" role="dialog" aria-modal="true">
        <button type="button" class="close-btn" aria-label="Закрыть" @click="emit('close')">
          ✕
        </button>

        <!-- Заглушка под фото с прозрачным фоном внутри модалки -->
        <div class="modal-image-box">
          Фото (PNG без фона)
        </div>

        <h3 class="modal-title">{{ item.title }}</h3>
        <p class="modal-desc">{{ item.description }}</p>

        <button type="button" class="modal-action-btn" @click="emit('close')">
          Понятно
        </button>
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
  background-color: rgba(17, 24, 39, 0.55);
  backdrop-filter: blur(3px);
}

.modal-window {
  position: relative;
  width: 100%;
  max-width: 440px;
  padding: 32px 28px;
  background-color: #ffffff;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15);
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background-color: #f3f4f6;
  color: #374151;
  font-size: 16px;
  cursor: pointer;
}

.close-btn:hover {
  background-color: #e5e7eb;
}

.modal-image-box {
  width: 120px;
  height: 120px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6;
  border: 2px dashed #9ca3af;
  border-radius: 20px;
  font-size: 12px;
  color: #6b7280;
}

.modal-title {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
}

.modal-desc {
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.5;
  color: #4b5563;
}

.modal-action-btn {
  width: 100%;
  padding: 12px 20px;
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  background-color: #111827;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.modal-action-btn:hover {
  background-color: #374151;
}
</style>
