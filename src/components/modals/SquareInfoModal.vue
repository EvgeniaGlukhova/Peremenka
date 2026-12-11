<script setup lang="ts">
import imgYellowStar from '@/assets/images/yellow star.png'
import imgSmallStar from '@/assets/images/smail star sticker.png'
import imgDefaultCloud from '@/assets/images/cloud.png'

defineProps<{
  isOpen: boolean
  item: {
    id: number
    title: string
    description: string
    image?: string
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

        <span class="modal-badge">Инструмент Переменки</span>

        <h3 class="modal-title">{{ item.title }}</h3>

        <p class="modal-description">{{ item.description }}</p>

        <!-- Красивая пастельная карточка с вашим облачком и звёздочками -->
        <div class="modal-illustration-box">
          <img :src="imgSmallStar" class="decor-star left" alt="" />
          <img
            :src="item.image || imgDefaultCloud"
            :alt="item.title"
            class="modal-cloud-img"
          />
          <img :src="imgYellowStar" class="decor-star right" alt="" />
        </div>

        <button type="button" class="action-btn" @click="emit('close')">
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
  background-color: rgba(26, 43, 52, 0.52);
  backdrop-filter: blur(4px);
}

.modal-window {
  position: relative;
  width: 100%;
  max-width: 460px;
  padding: 32px 28px 28px;
  background-color: #ffffff;
  border: 2px solid #dce9fe;
  border-radius: 32px;
  box-shadow: 0 24px 44px rgba(44, 123, 150, 0.18);
  text-align: center;
}

.close-btn {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e2dfd7;
  border-radius: 50%;
  background-color: #f9f8f4;
  color: #4e616b;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.close-btn:hover {
  background-color: #fce8ea;
  color: #e6487d;
}

.modal-badge {
  display: inline-block;
  padding: 5px 14px;
  margin-bottom: 14px;
  font-size: 12px;
  font-weight: 800;
  color: #2c7b96;
  background-color: #dce9fe;
  border-radius: 999px;
}

.modal-title {
  margin: 0 0 10px;
  font-size: 24px;
  line-height: 1.25;
  font-weight: 900;
  color: #1a2b34;
}

.modal-description {
  margin: 0 auto 22px;
  max-width: 360px;
  font-size: 15px;
  line-height: 1.55;
  color: #4e616b;
}

.modal-illustration-box {
  position: relative;
  height: 165px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #fdf8d8 0%, #fce8ea 55%, #edf3fe 100%);
  border-radius: 24px;
  overflow: hidden;
}

.modal-cloud-img {
  width: 124px;
  height: 124px;
  object-fit: contain;
  filter: drop-shadow(0 8px 16px rgba(44, 123, 150, 0.15));
}

.decor-star {
  position: absolute;
  width: 26px;
  height: 26px;
  object-fit: contain;
}

.decor-star.left {
  bottom: 18px;
  left: 26px;
}

.decor-star.right {
  top: 18px;
  right: 26px;
}

.action-btn {
  width: 100%;
  padding: 14px 20px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(230, 72, 125, 0.28);
  transition: background-color 0.2s ease, transform 0.15s ease;
}

.action-btn:hover {
  background-color: #d6386d;
  transform: translateY(-1px);
}
</style>
