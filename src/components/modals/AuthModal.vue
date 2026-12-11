<script setup lang="ts">
import { ref, watch } from 'vue'
import { getAppData, updateAppData } from '@/data/storage'

const props = defineProps<{
  isOpen: boolean
  initialMode?: 'login' | 'register'
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'auth-success'): void
}>()

const mode = ref<'login' | 'register'>(props.initialMode || 'login')
const name = ref('')
const email = ref('')
const password = ref('')
const errorMessage = ref('')

watch(
  () => props.isOpen,
  (opened) => {
    if (opened && props.initialMode) {
      mode.value = props.initialMode
      errorMessage.value = ''
    }
  }
)

const switchMode = (newMode: 'login' | 'register') => {
  mode.value = newMode
  errorMessage.value = ''
}

const handleSubmit = () => {
  errorMessage.value = ''

  if (!email.value.trim() || !password.value.trim()) {
    errorMessage.value = 'Пожалуйста, заполните почту и пароль'
    return
  }

  if (mode.value === 'register' && !name.value.trim()) {
    errorMessage.value = 'Укажите ваше имя для регистрации'
    return
  }

  const currentData = getAppData()
  const finalName =
    name.value.trim() ||
    (currentData.userName !== 'Учитель' ? currentData.userName : email.value.split('@')[0] || 'Учитель')

  // Переносим результат теста (tempStage) в основной профиль (burnoutStage), если тест был пройден
  const assignedStage = currentData.tempStage ? currentData.tempStage : currentData.burnoutStage

  updateAppData({
    isRegistered: true,
    userName: finalName,
    userEmail: email.value.trim(),
    burnoutStage: assignedStage,
    tempStage: null
  })

  name.value = ''
  email.value = ''
  password.value = ''
  emit('close')
  emit('auth-success')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-window" role="dialog" aria-modal="true">
        <button type="button" class="close-btn" aria-label="Закрыть" @click="emit('close')">
          ✕
        </button>

        <!-- Переключатель вкладок Вход / Регистрация -->
        <div class="auth-tabs">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: mode === 'login' }"
            @click="switchMode('login')"
          >
            Вход
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: mode === 'register' }"
            @click="switchMode('register')"
          >
            Регистрация
          </button>
        </div>

        <h3 class="modal-title">
          {{ mode === 'login' ? 'Вход в Переменку' : 'Создание аккаунта' }}
        </h3>

        <form class="auth-form" @submit.prevent="handleSubmit">
          <!-- Поле имени показываем только при регистрации -->
          <div v-if="mode === 'register'" class="form-group">
            <label for="auth-name">Имя</label>
            <input
              id="auth-name"
              v-model="name"
              type="text"
              placeholder="Введите ваше имя"
            />
          </div>

          <div class="form-group">
            <label for="auth-email">Электронная почта</label>
            <input
              id="auth-email"
              v-model="email"
              type="email"
              placeholder="example@mail.ru"
            />
          </div>

          <div class="form-group">
            <label for="auth-password">Пароль</label>
            <input
              id="auth-password"
              v-model="password"
              type="password"
              placeholder="••••••••"
            />
          </div>

          <p v-if="errorMessage" class="error-text">
            {{ errorMessage }}
          </p>

          <button type="submit" class="submit-btn">
            {{ mode === 'login' ? 'Войти' : 'Зарегистрироваться' }}
          </button>
        </form>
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

.modal-window {
  position: relative;
  width: 100%;
  max-width: 420px;
  padding: 36px 28px 32px;
  background-color: #ffffff;
  border: 2px solid #dce9fe;
  border-radius: 32px;
  box-shadow: 0 24px 40px rgba(44, 123, 150, 0.16);
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 34px;
  height: 34px;
  border: 1px solid #e2dfd7;
  border-radius: 50%;
  background-color: #f9f8f4;
  color: #4e616b;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.close-btn:hover {
  background-color: #fce8ea;
  color: #e6487d;
}

/* Вкладки Вход / Регистрация */
.auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 5px;
  margin-top: 8px;
  margin-bottom: 22px;
  background-color: #f6f3ec;
  border-radius: 999px;
}

.tab-btn {
  padding: 9px 12px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: #4e616b;
  background: none;
  border: 1.5px solid transparent;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background-color: #dce9fe;
  border-color: #2c7b96;
  color: #2c7b96;
}

.modal-title {
  margin: 0 0 20px;
  font-size: 24px;
  font-weight: 900;
  color: #1a2b34;
  text-align: center;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  font-weight: 800;
  color: #1a2b34;
}

.form-group input {
  padding: 12px 14px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  color: #1a2b34;
  background-color: #f6f3ec;
  border: 1.5px solid #e2dfd7;
  border-radius: 14px;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.form-group input:focus {
  border-color: #2c7b96;
  background-color: #ffffff;
}

.error-text {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #e6487d;
  text-align: center;
}

.submit-btn {
  margin-top: 8px;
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

.submit-btn:hover {
  background-color: #d6386d;
  transform: translateY(-1px);
}
</style>

