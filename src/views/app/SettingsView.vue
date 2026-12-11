<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { getAppData, updateAppData, resetAppProgress } from '@/data/storage'
import { useRouter } from 'vue-router'
import {
  User,
  Lock,
  Bell,
  Palette,
  ShieldAlert,
  Camera,
  Trash2,
  MapPin,
  Check,
  Sun,
  Moon,
  Download
} from 'lucide-vue-next'

const router = useRouter()


// Активная вкладка настроек (овальчики сверху)
type SettingsTab = 'profile' | 'password' | 'notifications' | 'appearance' | 'danger'
const activeTab = ref<SettingsTab>('profile')

const tabs: { id: SettingsTab; label: string; icon: any }[] = [
  { id: 'profile', label: 'Профиль', icon: User },
  { id: 'password', label: 'Пароль', icon: Lock },
  { id: 'notifications', label: 'Уведомления', icon: Bell },
  { id: 'appearance', label: 'Оформление', icon: Palette },
  { id: 'danger', label: 'Аккаунт', icon: ShieldAlert }
]

// 1. Данные профиля
const appData = getAppData()
const avatarUrl = ref(appData.avatarUrl)
const userName = ref(appData.userName)
const userLocation = ref(appData.userLocation)
const userBio = ref(appData.userBio)

const fileInputRef = ref<HTMLInputElement | null>(null)

const triggerFileUpload = () => fileInputRef.value?.click()

const handleAvatarChange = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file || !file.type.startsWith('image/')) return
  const reader = new FileReader()
  reader.onload = () => {
    avatarUrl.value = reader.result as string
    updateAppData({ avatarUrl: avatarUrl.value })
  }
  reader.readAsDataURL(file)
}

const removeAvatar = () => {
  avatarUrl.value = ''
  updateAppData({ avatarUrl: '' }) 
  if (fileInputRef.value) fileInputRef.value.value = ''
}

// 2. Данные пароля
const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const passwordError = ref('')

// 3. Настройки уведомлений (по структуре с референса)
const allNotificationsEnabled = ref(true)
const notifPlatform = ref({
  newUpdates: true,
  newArticles: true,
  mentions: true
})
const notifCalendar = ref({
  reminders: true,
  weeklyDigest: false
})

// 4. Оформление (Светлая / Тёмная тема)
const theme = ref<'light' | 'dark'>(
  (localStorage.getItem('peremenka_theme') as 'light' | 'dark') || 'light'
)

const applyTheme = (newTheme: 'light' | 'dark') => {
  document.documentElement.setAttribute('data-theme', newTheme)
  localStorage.setItem('peremenka_theme', newTheme)
}

onMounted(() => applyTheme(theme.value))
watch(theme, (val) => applyTheme(val))

// Статус сохранения
const statusMessage = ref('')
const showStatus = (text: string) => {
  statusMessage.value = text
  setTimeout(() => {
    statusMessage.value = ''
  }, 2500)
}

const saveProfile = () => {
  updateAppData({
    userName: userName.value.trim() || 'Учитель',
    userLocation: userLocation.value.trim(),
    userBio: userBio.value.trim()
  })
  showStatus('Изменения профиля сохранены')
}


const handleChangePassword = () => {
  passwordError.value = ''
  if (!oldPassword.value || !newPassword.value) {
    passwordError.value = 'Заполните текущий и новый пароль'
    return
  }
  if (newPassword.value.length < 6) {
    passwordError.value = 'Новый пароль должен содержать минимум 6 символов'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = 'Новые пароли не совпадают'
    return
  }
  oldPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  showStatus('Пароль успешно обновлён')
}

const exportData = () => {
  showStatus('Архив данных прототипа подготовлен')
}

const deleteAccount = () => {
  if (confirm('Вы уверены, что хотите очистить данные профиля и выйти?')) {
    localStorage.clear()
    document.documentElement.setAttribute('data-theme', 'light')
    router.push('/')
  }

  const handleResetProgress = () => {
  if (confirm('Сбросить стадию теста, привычки и дневник настроения?')) {
    resetAppProgress()
    showStatus('Прогресс сброшен. Пройти тест заново можно во вкладке «Аккаунт»')
  }
}

}
</script>

<template>
  <div class="settings-wrapper">
    <header class="settings-header">
      <h1 class="page-title">Настройки</h1>
      <p class="page-subtitle">Управление аккаунтом, безопасностью и параметрами приложения</p>
    </header>

    <!-- ВЕРХНИЙ СПИСОК ВКЛАДОК В ОВАЛЬЧИКАХ -->
    <nav class="pills-nav" aria-label="Разделы настроек">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="pill-tab"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        <component :is="tab.icon" :size="16" />
        <span>{{ tab.label }}</span>
      </button>
    </nav>

    <!-- КАРТОЧКА СОДЕРЖИМОГО ВЫБРАННОЙ ВКЛАДКИ -->
    <div class="settings-card">
      <!-- ВКЛАДКА 1: ПРОФИЛЬ (Edit profile) -->
      <div v-if="activeTab === 'profile'" class="tab-content">
        <h2 class="section-title">Редактирование профиля</h2>

        <!-- Аватар как на референсе -->
        <div class="avatar-section">
          <div class="avatar-circle">
            <img v-if="avatarUrl" :src="avatarUrl" alt="Аватар" class="avatar-img" />
            <span v-else class="avatar-placeholder">
              {{ userName.charAt(0).toUpperCase() || 'П' }}
            </span>
          </div>

          <div class="avatar-info">
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*"
              class="hidden-input"
              @change="handleAvatarChange"
            />
            <div class="avatar-buttons">
              <button type="button" class="outline-btn" @click="triggerFileUpload">
                <Camera :size="16" />
                <span>{{ avatarUrl ? 'Загрузить новое фото' : 'Добавить фото' }}</span>
              </button>
              <button v-if="avatarUrl" type="button" class="text-danger-btn" @click="removeAvatar">
                <Trash2 :size="15" />
                <span>Удалить</span>
              </button>
            </div>
            <p class="avatar-hint">Рекомендуется квадратное фото JPG или PNG</p>
          </div>
        </div>

        <!-- Поля формы -->
        <div class="form-stack">
          <div class="field-group">
            <label for="prof-name">Имя</label>
            <div class="input-with-icon">
              <User :size="16" class="field-icon" />
              <input id="prof-name" v-model="userName" type="text" placeholder="Ваше имя или никнейм" />
            </div>
          </div>

          <div class="field-group">
            <label for="prof-location">Город / Локация</label>
            <div class="input-with-icon">
              <MapPin :size="16" class="field-icon" />
              <input id="prof-location" v-model="userLocation" type="text" placeholder="Например: Москва, Россия" />
            </div>
          </div>

          <div class="field-group">
            <div class="label-row">
              <label for="prof-bio">О себе</label>
              <span class="char-counter">{{ 200 - userBio.length }}</span>
            </div>
            <textarea
              id="prof-bio"
              v-model="userBio"
              rows="3"
              maxlength="200"
              placeholder="Короткая информация о себе..."
            ></textarea>
          </div>

          <button type="button" class="primary-wide-btn" @click="saveProfile">
            Сохранить изменения
          </button>
        </div>
      </div>

      <!-- ВКЛАДКА 2: ПАРОЛЬ (Password) -->
      <div v-if="activeTab === 'password'" class="tab-content">
        <h2 class="section-title">Пароль</h2>

        <div class="form-stack">
          <div class="field-group">
            <label for="old-pass">Текущий пароль</label>
            <div class="input-with-icon">
              <Lock :size="16" class="field-icon" />
              <input id="old-pass" v-model="oldPassword" type="password" placeholder="Введите текущий пароль" />
            </div>
          </div>

          <div class="field-group">
            <label for="new-pass">Новый пароль</label>
            <div class="input-with-icon">
              <Lock :size="16" class="field-icon" />
              <input id="new-pass" v-model="newPassword" type="password" placeholder="Новый пароль" />
            </div>
            <span class="field-hint">Минимум 6 символов</span>
          </div>

          <div class="field-group">
            <label for="conf-pass">Подтвердите новый пароль</label>
            <div class="input-with-icon">
              <Lock :size="16" class="field-icon" />
              <input id="conf-pass" v-model="confirmPassword" type="password" placeholder="Повторите новый пароль" />
            </div>
          </div>

          <p v-if="passwordError" class="error-msg">{{ passwordError }}</p>

          <button type="button" class="primary-wide-btn" @click="handleChangePassword">
            Изменить пароль
          </button>
        </div>
      </div>

      <!-- ВКЛАДКА 3: УВЕДОМЛЕНИЯ (Notifications) -->
      <div v-if="activeTab === 'notifications'" class="tab-content">
        <div class="section-header-row">
          <h2 class="section-title" style="margin: 0">Уведомления</h2>
          <label class="switch">
            <input v-model="allNotificationsEnabled" type="checkbox" />
            <span class="slider"></span>
          </label>
        </div>

        <div class="notif-groups" :class="{ disabled: !allNotificationsEnabled }">
          <div class="notif-block">
            <h3 class="notif-group-title">Платформа Переменка</h3>
            <label class="checkbox-row">
              <span>Новые уведомления</span>
              <input v-model="notifPlatform.newUpdates" type="checkbox" :disabled="!allNotificationsEnabled" />
            </label>
            <label class="checkbox-row">
              <span>Выход новых статей и подборок</span>
              <input v-model="notifPlatform.newArticles" type="checkbox" :disabled="!allNotificationsEnabled" />
            </label>
            <label class="checkbox-row">
              <span>Ответы и упоминания</span>
              <input v-model="notifPlatform.mentions" type="checkbox" :disabled="!allNotificationsEnabled" />
            </label>
          </div>

          <div class="notif-block">
            <h3 class="notif-group-title">Календарь и события</h3>
            <label class="checkbox-row">
              <span>Напоминания о запланированных событиях</span>
              <input v-model="notifCalendar.reminders" type="checkbox" :disabled="!allNotificationsEnabled" />
            </label>
            <label class="checkbox-row">
              <span>Еженедельная сводка</span>
              <input v-model="notifCalendar.weeklyDigest" type="checkbox" :disabled="!allNotificationsEnabled" />
            </label>
          </div>
        </div>
      </div>

      <!-- ВКЛАДКА 4: ОФОРМЛЕНИЕ (Тема) -->
      <div v-if="activeTab === 'appearance'" class="tab-content">
        <h2 class="section-title">Оформление</h2>
        <p class="section-desc">Выберите светлую или тёмную тему интерфейса</p>

        <div class="theme-grid">
          <button
            type="button"
            class="theme-card-btn"
            :class="{ active: theme === 'light' }"
            @click="theme = 'light'"
          >
            <Sun :size="20" />
            <span>Светлая тема</span>
          </button>

          <button
            type="button"
            class="theme-card-btn"
            :class="{ active: theme === 'dark' }"
            @click="theme = 'dark'"
          >
            <Moon :size="20" />
            <span>Тёмная тема</span>
          </button>
        </div>
      </div>

      <!-- ВКЛАДКА 5: АККАУНТ И ДАННЫЕ (Экспорт и удаление) -->
      <div v-if="activeTab === 'danger'" class="tab-content">
        <h2 class="section-title">Управление аккаунтом</h2>

        <div class="account-action-box">
          <div>
            <h3 class="action-box-title">Экспорт данных</h3>
            <p class="action-box-desc">Скачать копию ваших настроек и сохранённых заметок</p>
          </div>
          <button type="button" class="outline-btn" @click="exportData">
            <Download :size="16" />
            <span>Скачать</span>
          </button>
        </div>

        <div class="account-action-box danger">
          <div>
            <h3 class="action-box-title danger-text">Удалить аккаунт</h3>
            <p class="action-box-desc">Все локальные настройки прототипа будут сброшены</p>
          </div>
          <button type="button" class="danger-btn" @click="deleteAccount">
            Удалить аккаунт
          </button>
        </div>
      </div>

      <!-- Уведомление об успешном сохранении -->
      <div v-if="statusMessage" class="toast-banner">
        <Check :size="16" />
        <span>{{ statusMessage }}</span>
      </div>
    </div>
  </div>
</template>
<style scoped>
.settings-wrapper {
  max-width: 820px;
}

.settings-header {
  margin-bottom: 24px;
}

.page-title {
  margin: 0 0 6px;
  font-size: 30px;
  font-weight: 900;
  color: var(--text-primary, #1a2b34);
}

.page-subtitle {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary, #4e616b);
}

/* --- Верхние вкладки-овальчики (как на макете) --- */
.pills-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px 16px;
  margin-bottom: 24px;
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #e2dfd7);
  border-radius: 22px;
  box-shadow: 0 6px 18px rgba(26, 43, 52, 0.03);
}

.pill-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-secondary, #4e616b);
  background-color: var(--bg-subtle, #f6f3ec);
  border: 1.5px solid transparent;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pill-tab:hover {
  color: #2c7b96;
  background-color: #edf3fe;
}

/* Активная вкладка: нежно-голубой фон + бирюзовая обводка */
.pill-tab.active {
  color: #2c7b96;
  background-color: #dce9fe;
  border-color: #2c7b96;
}

/* --- Основная карточка настроек --- */
.settings-card {
  padding: 32px 36px;
  background-color: var(--bg-card, #ffffff);
  border: 1px solid var(--border-color, #e2dfd7);
  border-radius: 28px;
  box-shadow: 0 10px 28px rgba(26, 43, 52, 0.04);
}

.section-title {
  margin: 0 0 24px;
  font-size: 22px;
  font-weight: 900;
  color: var(--text-primary, #1a2b34);
}

.section-desc {
  margin: -16px 0 20px;
  font-size: 14px;
  color: var(--text-secondary, #4e616b);
}

/* --- Аватар --- */
.avatar-section {
  display: flex;
  align-items: center;
  gap: 22px;
  margin-bottom: 28px;
}

.avatar-circle {
  width: 88px;
  height: 88px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fce8ea;
  border: 3px solid #f4b8bd;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 32px;
  font-weight: 900;
  color: #e6487d;
}

.hidden-input {
  display: none;
}

.avatar-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 8px;
}

.avatar-hint {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, #4e616b);
}

/* --- Поля ввода с иконками --- */
.form-stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-group label {
  font-size: 13px;
  font-weight: 800;
  color: var(--text-primary, #1a2b34);
}

.char-counter {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary, #4e616b);
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.field-icon {
  position: absolute;
  left: 14px;
  color: #4e616b;
  pointer-events: none;
}

.input-with-icon input {
  width: 100%;
  padding: 13px 14px 13px 40px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #1a2b34);
  background-color: var(--bg-subtle, #f6f3ec);
  border: 1.5px solid var(--border-color, #e2dfd7);
  border-radius: 14px;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.input-with-icon input:focus,
textarea:focus {
  border-color: #2c7b96;
  background-color: var(--bg-card, #ffffff);
}

textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 13px 16px;
  font-size: 14px;
  font-family: inherit;
  font-weight: 600;
  color: var(--text-primary, #1a2b34);
  background-color: var(--bg-subtle, #f6f3ec);
  border: 1.5px solid var(--border-color, #e2dfd7);
  border-radius: 14px;
  resize: vertical;
  outline: none;
}

.field-hint {
  font-size: 12px;
  color: var(--text-secondary, #4e616b);
}

.error-msg {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: #e6487d;
}

/* --- Кнопки в фирменных цветах --- */
.primary-wide-btn {
  width: 100%;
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

.primary-wide-btn:hover {
  background-color: #d6386d;
  transform: translateY(-1px);
}

.outline-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  color: #e6487d;
  background-color: #ffffff;
  border: 1.5px solid #f4b8bd;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.outline-btn:hover {
  background-color: #fce8ea;
}

.text-danger-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 700;
  color: #e6487d;
  background: none;
  border: none;
  cursor: pointer;
}

/* --- Уведомления --- */
.section-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.notif-groups {
  display: flex;
  flex-direction: column;
  gap: 24px;
  transition: opacity 0.2s ease;
}

.notif-groups.disabled {
  opacity: 0.45;
}

.notif-group-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 800;
  color: #2c7b96;
}

.checkbox-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #1a2b34);
  border-bottom: 1px solid #f1efe9;
  cursor: pointer;
}

.checkbox-row input[type='checkbox'] {
  width: 18px;
  height: 18px;
  accent-color: #e6487d;
  cursor: pointer;
}

/* Тумблер (Switch) */
.switch {
  position: relative;
  display: inline-block;
  width: 46px;
  height: 26px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  inset: 0;
  background-color: #cbd5e1;
  border-radius: 999px;
  cursor: pointer;
  transition: 0.2s;
}

.slider::before {
  content: '';
  position: absolute;
  height: 20px;
  width: 20px;
  left: 3px;
  bottom: 3px;
  background-color: #ffffff;
  border-radius: 50%;
  transition: 0.2s;
}

.switch input:checked + .slider {
  background-color: #2c7b96;
}

.switch input:checked + .slider::before {
  transform: translateX(20px);
}

/* --- Оформление (Тема) --- */
.theme-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.theme-card-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  color: var(--text-secondary, #4e616b);
  background-color: var(--bg-subtle, #f6f3ec);
  border: 2px solid var(--border-color, #e2dfd7);
  border-radius: 18px;
  cursor: pointer;
}

.theme-card-btn.active {
  color: #2c7b96;
  background-color: #dce9fe;
  border-color: #2c7b96;
}

/* --- Управление аккаунтом и сброс --- */
.account-action-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px;
  margin-bottom: 16px;
  background-color: var(--bg-subtle, #f9f8f4);
  border: 1px solid var(--border-color, #e2dfd7);
  border-radius: 18px;
}

.account-action-box.danger {
  border-color: #f4b8bd;
  background-color: #fce8ea;
}

.action-box-title {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 800;
  color: var(--text-primary, #1a2b34);
}

.danger-text {
  color: #e6487d;
}

.action-box-desc {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary, #4e616b);
}

.danger-btn {
  padding: 10px 18px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  color: #ffffff;
  background-color: #e6487d;
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.danger-btn:hover {
  background-color: #d6386d;
}

/* --- Плашка успешного сохранения --- */
.toast-banner {
  margin-top: 20px;
  padding: 12px 18px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 800;
  color: #2c7b96;
  background-color: #dce9fe;
  border-radius: 999px;
}

@media (max-width: 640px) {
  .settings-card {
    padding: 20px;
  }

  .theme-grid {
    grid-template-columns: 1fr;
  }

  .account-action-box {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

