import exImg1 from '@/assets/images/exercise1.png'
import exImg2 from '@/assets/images/exercise2.png'
import exImg3 from '@/assets/images/exercise3.png'
import artImg1 from '@/assets/images/article1.png'
import artImg2 from '@/assets/images/article2.png'
import artImg3 from '@/assets/images/article3.png'
import vidImg1 from '@/assets/images/video1.png'
import vidImg2 from '@/assets/images/video2.png'

// Единая структура памяти в localStorage (ключ 'teacher_app_data')
export interface HabitItem {
  id: number
  text: string
  isRecommended?: boolean
  days: boolean[] // 7 дней недели: [ПН, ВТ, СР, ЧТ, ПТ, СБ, ВС]
}


export interface CalendarDayData {
  mood: 'great' | 'good' | 'normal' | 'tired' | 'critical'
  note: string
}


export interface TeacherAppData {
  isRegistered: boolean
  userName: string
  userEmail: string
  userLocation: string
  userBio: string
  avatarUrl: string
  burnoutStage: 0 | 1 | 2 | 3 // 0 = тест ещё не пройден
  tempStage: 1 | 2 | 3 | null // временный результат до регистрации
  calendarEntries: Record<string, CalendarDayData>
  habits: HabitItem[]
  favoriteIds: number[]
}

const STORAGE_KEY = 'teacher_app_data'

// Начальные значения по умолчанию
const defaultData: TeacherAppData = {
  isRegistered: false,
  userName: 'Учитель',
  userEmail: '',
  userLocation: '',
  userBio: 'Слежу за своим ресурсом и балансом в школе.',
  avatarUrl: '',
  burnoutStage: 0,
  tempStage: null,
  calendarEntries: {},
    habits: [
    {
      id: 1,
      text: 'Не проверять школьные чаты после 19:00',
      isRecommended: true,
      days: [true, true, false, false, false, false, false]
    },
    {
      id: 2,
      text: '3-минутная дыхательная пауза на перемене',
      isRecommended: true,
      days: [true, false, true, false, false, false, false]
    },
    {
      id: 3,
      text: 'Стакан воды между уроками',
      isRecommended: true,
      days: [true, true, true, false, false, false, false]
    }
  ],

  favoriteIds: []
}

// Чтение общего объекта из localStorage
export function getAppData(): TeacherAppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultData, habits: defaultData.habits.map((h) => ({ ...h })) }
    const parsed = JSON.parse(raw)
    return {
      ...defaultData,
      ...parsed,
      habits: Array.isArray(parsed.habits) ? parsed.habits : defaultData.habits
    }
  } catch {
    return { ...defaultData }
  }
}

// Частичное обновление и сохранение в localStorage
export function updateAppData(patch: Partial<TeacherAppData>): TeacherAppData {
  const current = getAppData()
  const updated = { ...current, ...patch }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return updated
}

// Полный сброс прогресса (для кнопки в Настройках)
export function resetAppProgress(): TeacherAppData {
  const current = getAppData()
  const reset: TeacherAppData = {
    ...defaultData,
    isRegistered: current.isRegistered,
    userName: current.userName,
    userEmail: current.userEmail,
    avatarUrl: current.avatarUrl,
    habits: defaultData.habits.map((h) => ({ ...h }))
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reset))
  return reset
}

// --- Описания стадий выгорания ---
export const stageDescriptions: Record<1 | 2 | 3, { title: string; summary: string; focusLabel: string }> = {
  1: {
    title: '1-я стадия: Лёгкая усталость и напряжение',
    summary: 'Вы справляетесь с нагрузкой, но батарейка садится быстрее обычного. Самое время добавить короткие паузы.',
    focusLabel: 'Режим профилактики: стадия 1'
  },
  2: {
    title: '2-я стадия: Эмоциональное истощение',
    summary: 'Это сигнал, что пора менять режим работы и восстанавливать ресурс, пока усталость не стала хронической.',
    focusLabel: 'Режим восстановления: стадия 2'
  },
  3: {
    title: '3-я стадия: Глубокое выгорание',
    summary: 'Организм работает на пределе. Сейчас главная задача — бережно снизить нагрузку и вернуть базовые силы.',
    focusLabel: 'Бережный режим: стадия 3'
  }
}

// --- Вопросы экспресс-теста (8 вопросов) ---
export interface TestQuestion {
  id: number
  text: string
  options: { label: string; points: number }[]
}

export const testQuestions: TestQuestion[] = [
  {
    id: 1,
    text: 'Как вы чувствуете себя утром перед началом уроков?',
    options: [
      { label: 'Бодро, есть интерес к рабочему дню', points: 0 },
      { label: 'Тяжеловато вставать, но быстро втягиваюсь', points: 1 },
      { label: 'Уже с утра ощущение, что сил совсем нет', points: 2 }
    ]
  },
  {
    id: 2,
    text: 'Как вы реагируете на шум и вопросы учеников на перемене?',
    options: [
      { label: 'Спокойно, это обычная школьная жизнь', points: 0 },
      { label: 'К концу дня начинает утомлять', points: 1 },
      { label: 'Вызывает резкое раздражение или желание закрыться', points: 2 }
    ]
  },
  {
    id: 3,
    text: 'Удаётся ли вам переключаться с работы на личную жизнь вечером?',
    options: [
      { label: 'Да, закрываю рабочие чаты и отдыхаю', points: 0 },
      { label: 'Иногда продолжаю думать об уроках и проверках', points: 1 },
      { label: 'Постоянно проверяю чаты и не могу расслабиться', points: 2 }
    ]
  },
  {
    id: 4,
    text: 'Что вы чувствуете при мысли о проверке тетрадей и отчётах?',
    options: [
      { label: 'Обычная рутина, делаю по плану', points: 0 },
      { label: 'Откладываю до последнего, тяжело заставить себя', points: 1 },
      { label: 'Ощущение полного бессилия и ступора', points: 2 }
    ]
  },
  {
    id: 5,
    text: 'Как изменилось ваше общение с коллегами и родителями?',
    options: [
      { label: 'Общаюсь открыто и доброжелательно', points: 0 },
      { label: 'Стараюсь говорить короче, экономлю силы', points: 1 },
      { label: 'Отвечаю сухо, хочется, чтобы все оставили в покое', points: 2 }
    ]
  },
  {
    id: 6,
    text: 'Хватает ли вам выходных, чтобы восстановиться?',
    options: [
      { label: 'Да, в понедельник чувствую прилив сил', points: 0 },
      { label: 'Восстанавливаюсь только к вечеру воскресенья', points: 1 },
      { label: 'Выходные пролетают, а усталость остаётся прежней', points: 2 }
    ]
  },
  {
    id: 7,
    text: 'Как часто вы делаете небольшие паузы для себя в течение дня?',
    options: [
      { label: 'Регулярно нахожу 5–10 минут тишины', points: 0 },
      { label: 'Редко, обычно на переменах решаю рабочие вопросы', points: 1 },
      { label: 'Никогда, весь день проходит на бегу', points: 2 }
    ]
  },
  {
    id: 8,
    text: 'Как вы оцениваете свой уровень энергии к концу учебной недели?',
    options: [
      { label: 'Чувствую приятную усталость от сделанного', points: 0 },
      { label: 'Хочется просто лечь и ни с кем не разговаривать', points: 1 },
      { label: 'Полное опустошение, даже отдых не радует', points: 2 }
    ]
  }
]

// Подсчёт стадии по баллам (0–5 -> 1; 6–10 -> 2; 11+ -> 3)
export function calculateStageFromPoints(points: number): 1 | 2 | 3 {
  if (points <= 5) return 1
  if (points <= 10) return 2
  return 3
}

// --- Каталог материалов с тегами stages ---
export interface CatalogMaterial {
  id: number
  type: 'article' | 'exercise' | 'video'
  stages: (1 | 2 | 3)[]
  badge: string
  title: string
  author: string
  duration: string
  fullText: string
}

export interface CatalogMaterial {
  id: number
  type: 'article' | 'exercise' | 'video'
  stages: (1 | 2 | 3)[]
  badge: string
  title: string
  author: string
  duration: string
  fullText: string
  image?: string
}

export const materialsCatalog: CatalogMaterial[] = [
  {
    id: 101,
    type: 'exercise',
    stages: Array.of(1, 2, 3),
    badge: 'Экстренная помощь • 3 мин',
    title: 'Дыхательный якорь между уроками',
    author: 'Анна Смирнова',
    duration: '3 мин',
    fullText: 'Сядьте удобно, поставьте стопы на пол. Сделайте вдох на 4 счёта, задержку на 2 счёта и плавный выдох на 6 счётов. Повторите 5 циклов, чтобы переключить нервную систему из режима спешки.',
    image: exImg1
  },
  {
    id: 102,
    type: 'exercise',
    stages: Array.of(2, 3),
    badge: 'Упражнение • Стадия 2–3',
    title: 'Техника «Выгрузка головы» после педсовета',
    author: 'Елена Ковалёва',
    duration: '7 мин',
    fullText: 'Возьмите лист бумаги и за 5 минут выпишите всё, что раздражает или тревожит прямо сейчас. Затем вычеркните то, на что вы не можете повлиять сегодня.',
    image: exImg2
  },
  {
    id: 103,
    type: 'exercise',
    stages: Array.of(3),
    badge: 'Упражнение • Стадия 3',
    title: 'Пауза «Стоп-кран», когда силы на нуле',
    author: 'Анна Смирнова',
    duration: '3 мин',
    fullText: 'Найдите тихое место, закройте глаза и сфокусируйтесь только на физическом ощущении опоры. Разрешите себе 3 минуты ничего не решать.',
    image: exImg3
  },
  {
    id: 201,
    type: 'article',
    stages: Array.of(1, 2),
    badge: 'Статья • Стадия 1–2',
    title: 'Правило «чистого вечера»: как не жить в родительских чатах',
    author: 'Редакция Переменки',
    duration: '5 мин чтения',
    fullText: 'Установите чёткое время ответа в мессенджерах (например, до 19:00) и закрепите это правило в описании чата. Мозгу учителя необходимы минимум 3 часа полной тишины перед сном.',
    image: artImg1
  },
  {
    id: 202,
    type: 'article',
    stages: Array.of(2, 3),
    badge: 'Статья • Стадия 2–3',
    title: 'Почему раздражают даже любимые ученики и как вернуть ресурс',
    author: 'Мария Соколова',
    duration: '6 мин чтения',
    fullText: 'Раздражение — это не признак плохого педагога, а защитная реакция психики на перегрузку. Узнайте, как снизить эмоциональные затраты на уроке без чувства вины.',
    image: artImg2
  },
  {
    id: 203,
    type: 'article',
    stages: Array.of(3),
    badge: 'Статья • Стадия 3',
    title: 'Уроки в режиме энергосбережения: как упростить подготовку',
    author: 'Дмитрий Орлов',
    duration: '7 мин чтения',
    fullText: 'Когда ресурс на нуле, перфекционизм опасен. Разбираем приёмы взаимопроверки в классе и готовые форматы уроков без многочасовой ночной подготовки.',
    image: artImg3
  },
  {
    id: 301,
    type: 'video',
    stages: Array.of(1, 2),
    badge: 'Видео • Стадия 1–2',
    title: 'Разминка для спины и шеи у доски за 6 минут',
    author: 'Игорь Волков',
    duration: '06:15',
    fullText: 'Видеоурок с мягкими упражнениями для снятия статического напряжения с плеч, шеи и поясницы после 4–5 уроков подряд.',
    image: vidImg1
  },
  {
    id: 302,
    type: 'video',
    stages: Array.of(2, 3),
    badge: 'Видео • Стадия 2–3',
    title: 'Практика глубокого расслабления после тяжёлого дня',
    author: 'Елена Ковалёва',
    duration: '10:00',
    fullText: 'Спокойная практика поочерёдного расслабления мышц, которая помогает быстро восстановить ресурс вечером.',
    image: vidImg2
  }
]
