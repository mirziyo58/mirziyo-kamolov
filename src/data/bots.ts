import type { Language } from '../i18n';

export interface BotMessage {
  sender: 'user' | 'bot';
  text: Record<Language, string>;
}

export interface BotItem {
  id: string;
  handle: string;
  isSample: boolean;
  url: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  messages: BotMessage[];
}

export const BOTS_DATA: BotItem[] = [
  {
    id: 'bozor-kursi-bot',
    handle: '@bozor_kursi_bot',
    isSample: false,
    url: 'https://t.me/bozor_kursi_bot',
    name: {
      uz: 'Valyuta Bot',
      en: 'Currency Rate Bot',
      ru: 'Валютный бот',
    },
    description: {
      uz: 'Valyuta kurslarini tez va qulay kuzatish uchun Telegram bot.',
      en: 'Fast Telegram bot for tracking live currency exchange rates.',
      ru: 'Telegram-бот для быстрого отслеживания курсов валют.',
    },
    messages: [
      { sender: 'user', text: { uz: '/start', en: '/start', ru: '/start' } },
      {
        sender: 'bot',
        text: {
          uz: 'Salom! Bozor Kursi Botga xush kelibsiz. Qaysi valyuta kursini bilmoqchisiz?',
          en: 'Welcome to Bozor Kursi Bot! Which currency rate would you like to check?',
          ru: 'Добро пожаловать в Bozor Kursi Bot! Какой курс валют вас интересует?',
        },
      },
      { sender: 'user', text: { uz: 'USD / UZS', en: 'USD / UZS', ru: 'USD / UZS' } },
      {
        sender: 'bot',
        text: {
          uz: 'Markaziy bank va bozor kurslari real vaqtda yangilanadi — REST API orqali!',
          en: 'Central bank and market rates updated in real time via REST API!',
          ru: 'Курсы ЦБ и рыночные курсы обновляются в реальном времени через REST API!',
        },
      },
    ],
  },
  {
    id: 'pul-hisob-bot',
    handle: '@PulHisobTizimBot',
    isSample: false,
    url: 'https://t.me/PulHisobTizimBot',
    name: {
      uz: 'PulHisob Tizim Bot',
      en: 'PulHisob Finance Bot',
      ru: 'PulHisob Бот',
    },
    description: {
      uz: 'Daromad va xarajatlaringizni Telegram ichida oson hisoblang.',
      en: 'Easily track your income and expenses right inside Telegram.',
      ru: 'Удобный учёт доходов и расходов прямо в Telegram.',
    },
    messages: [
      { sender: 'user', text: { uz: '/start', en: '/start', ru: '/start' } },
      {
        sender: 'bot',
        text: {
          uz: 'Assalomu alaykum! Moliyaviy hisob-kitobingizni SQLite bazasida xavfsiz saqlayman.',
          en: 'Hello! I securely track your income and expenses using SQLite storage.',
          ru: 'Здравствуйте! Я безопасно веду учёт ваших финансов в SQLite.',
        },
      },
      { sender: 'user', text: { uz: '+ 500 000 daromad', en: '+ 500 000 income', ru: '+ 500 000 доход' } },
      {
        sender: 'bot',
        text: {
          uz: 'Saqlandi! Balans va oylik hisobot tayyor.',
          en: 'Saved! Your balance and monthly report are updated.',
          ru: 'Сохранено! Баланс и месячный отчёт обновлены.',
        },
      },
    ],
  },
  {
    id: 'videxa-bot',
    handle: '@VidexaBot',
    isSample: false,
    url: 'https://t.me/VidexaBot',
    name: {
      uz: 'Videxa Bot',
      en: 'Videxa Bot',
      ru: 'Videxa Бот',
    },
    description: {
      uz: 'Havolani yuboring — videoni tez va sifatli yuklab oling.',
      en: 'Send a link and download videos quickly right in Telegram.',
      ru: 'Отправьте ссылку — быстро скачайте видео.',
    },
    messages: [
      { sender: 'user', text: { uz: 'https://youtu.be/...', en: 'https://youtu.be/...', ru: 'https://youtu.be/...' } },
      {
        sender: 'bot',
        text: {
          uz: 'Havola qabul qilindi! yt-dlp orqali eng yaxshi sifatda yuklanmoqda...',
          en: 'Link received! Fetching best quality with yt-dlp...',
          ru: 'Ссылка получена! Загрузка в лучшем качестве через yt-dlp...',
        },
      },
      {
        sender: 'bot',
        text: {
          uz: 'Tayyor! Videongizni yubordim.',
          en: 'Done! Here is your video.',
          ru: 'Готово! Ваше видео отправлено.',
        },
      },
    ],
  },
  {
    id: 'universal-uz-bot',
    handle: '@UneversalUZBot',
    isSample: false,
    url: 'https://t.me/UneversalUZBot',
    name: {
      uz: 'Universal UZ Bot',
      en: 'Universal UZ Bot',
      ru: 'Universal UZ Бот',
    },
    description: {
      uz: 'Bir botda ko‘plab foydali xizmatlar — o‘zbek tilida.',
      en: 'Multiple everyday utilities in Uzbek inside one smart bot.',
      ru: 'Множество полезных сервисов на узбекском языке в одном боте.',
    },
    messages: [
      { sender: 'user', text: { uz: '/start', en: '/start', ru: '/start' } },
      {
        sender: 'bot',
        text: {
          uz: 'Bir bot — ko‘plab foydali xizmatlar! Kerakli bo‘limni tanlang.',
          en: 'One bot — many useful services! Choose a tool from the menu.',
          ru: 'Один бот — множество сервисов! Выберите нужный раздел.',
        },
      },
    ],
  },
  {
    id: 'pyvortex-bot',
    handle: '@PyVortexBot',
    isSample: false,
    url: 'https://t.me/PyVortexBot',
    name: {
      uz: 'PyVortex Bot',
      en: 'PyVortex Bot',
      ru: 'PyVortex Бот',
    },
    description: {
      uz: 'Python dasturlashni Telegram orqali qulay o‘rganing.',
      en: 'Learn Python programming interactively via Telegram.',
      ru: 'Изучайте программирование на Python прямо в Telegram.',
    },
    messages: [
      { sender: 'user', text: { uz: 'Dars 1', en: 'Lesson 1', ru: 'Урок 1' } },
      {
        sender: 'bot',
        text: {
          uz: 'Python asoslari, testlar va amaliy topshiriqlar PostgreSQL bazasida saqlanadi.',
          en: 'Python basics, quizzes, and practice tasks tracked with PostgreSQL.',
          ru: 'Основы Python, тесты и практика с сохранением прогресса в PostgreSQL.',
        },
      },
    ],
  },
  {
    id: 'teat-assist-bot',
    handle: '@teatAssist_bot',
    isSample: false,
    url: 'https://t.me/teatAssist_bot',
    name: {
      uz: 'TeatAssist Bot',
      en: 'TeatAssist Bot',
      ru: 'TeatAssist Бот',
    },
    description: {
      uz: 'Kundalik vazifalarda yordam beruvchi aqlli Telegram assistent.',
      en: 'Smart Telegram assistant built for everyday tasks.',
      ru: 'Умный Telegram-помощник для повседневных задач.',
    },
    messages: [
      { sender: 'user', text: { uz: '/help', en: '/help', ru: '/help' } },
      {
        sender: 'bot',
        text: {
          uz: 'TeatAssist tayyor! Kundalik vazifalaringizni tez hal qilishga yordam beraman.',
          en: 'TeatAssist is ready! I help you handle daily tasks faster.',
          ru: 'TeatAssist готов! Помогу быстро решать повседневные задачи.',
        },
      },
    ],
  },
  {
    id: 'insta-video-clean-bot',
    handle: '@InstaVideoCleanBot',
    isSample: false,
    url: 'https://t.me/InstaVideoCleanBot',
    name: {
      uz: 'Insta Video Clean Bot',
      en: 'Insta Video Clean Bot',
      ru: 'Insta Video Clean Бот',
    },
    description: {
      uz: 'Instagram videolarini tez va oson yuklab olish uchun bot.',
      en: 'Download Instagram videos quickly and cleanly in Telegram.',
      ru: 'Быстрое скачивание видео из Instagram через Telegram.',
    },
    messages: [
      { sender: 'user', text: { uz: 'instagram.com/reel/...', en: 'instagram.com/reel/...', ru: 'instagram.com/reel/...' } },
      {
        sender: 'bot',
        text: {
          uz: 'Video tayyor! Suv belgisiz toza fayl yuborildi.',
          en: 'Video ready! Clean file delivered.',
          ru: 'Видео готово! Чистый файл отправлен.',
        },
      },
    ],
  },
  {
    id: 'tartib-bot',
    handle: '@TartibOnlineBot',
    isSample: false,
    url: 'https://t.me/TartibOnlineBot',
    name: {
      uz: 'TARTIB Bot',
      en: 'TARTIB Assistant Bot',
      ru: 'TARTIB Бот',
    },
    description: {
      uz: 'Shaxsiy raqamli assistent: vazifalar, eslatmalar, xarajatlar va maqsadlar.',
      en: 'Personal digital assistant for tasks, reminders, expenses, and goals.',
      ru: 'Личный цифровой ассистент: задачи, напоминания, расходы и цели.',
    },
    messages: [
      { sender: 'user', text: { uz: 'Reja', en: 'Plan', ru: 'План' } },
      {
        sender: 'bot',
        text: {
          uz: 'Vazifalar, eslatmalar va maqsadlaringiz tartibda!',
          en: 'Your tasks, reminders, and goals are neatly organized!',
          ru: 'Ваши задачи, напоминания и цели в полном порядке!',
        },
      },
    ],
  },
  {
    id: 'maktab-official-bot',
    handle: '@maktb_official_bot',
    isSample: false,
    url: 'https://t.me/maktb_official_bot',
    name: {
      uz: 'Maktab Official Bot',
      en: 'School Official Bot',
      ru: 'Официальный бот школы',
    },
    description: {
      uz: 'Maktab uchun rasmiy Telegram yordamchi bot.',
      en: 'Official Telegram helper bot created for school workflows.',
      ru: 'Официальный Telegram-помощник для школы.',
    },
    messages: [
      { sender: 'user', text: { uz: 'Jadval', en: 'Schedule', ru: 'Расписание' } },
      {
        sender: 'bot',
        text: {
          uz: 'Dars jadvali, e’lonlar va foydali ma’lumotlar bitta joyda.',
          en: 'Class schedule, announcements, and key info in one place.',
          ru: 'Расписание уроков, объявления и важная информация в одном месте.',
        },
      },
    ],
  },
  {
    id: 'photo-studio-bot',
    handle: '@PhotoStudioUzBot',
    isSample: false,
    url: 'https://t.me/PhotoStudioUzBot',
    name: {
      uz: 'Photo Studio Bot',
      en: 'Photo Studio Bot',
      ru: 'Photo Studio Бот',
    },
    description: {
      uz: 'Fotosessiyaga buyurtma berish va foto xizmatlari uchun zamonaviy bot.',
      en: 'Modern Telegram bot for booking photo shoots and studio services.',
      ru: 'Современный бот для записи на фотосессии и заказа фотоуслуг.',
    },
    messages: [
      { sender: 'user', text: { uz: 'Buyurtma', en: 'Book session', ru: 'Записаться' } },
      {
        sender: 'bot',
        text: {
          uz: 'Fotosessiya xizmatlari va buyurtma shakli SQLite orqali boshqariladi.',
          en: 'Photo session bookings and studio services powered by Aiogram & SQLite.',
          ru: 'Услуги и заявки на фотосессии управляются через Aiogram и SQLite.',
        },
      },
    ],
  },
];
