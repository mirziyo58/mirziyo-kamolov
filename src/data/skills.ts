import type { Language } from '../i18n';

export interface SkillItem {
  id: string;
  name: string;
  accent: string;
  description: Record<Language, string>;
}

export interface ServiceItem {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface TimelineItem {
  id: string;
  period: string;
  title: Record<Language, string>;
  note: Record<Language, string>;
  tags?: string[];
  isSample?: boolean;
}

export const SKILLS_DATA: SkillItem[] = [
  {
    id: 'frontend',
    name: 'Frontend',
    accent: '#20C8E5',
    description: {
      uz: 'HTML, CSS, JavaScript, TypeScript, React, Tailwind CSS, Next.js',
      en: 'HTML, CSS, JavaScript, TypeScript, React, Tailwind CSS, Next.js',
      ru: 'HTML, CSS, JavaScript, TypeScript, React, Tailwind CSS, Next.js',
    },
  },
  {
    id: 'bots',
    name: 'Telegram Botlar',
    accent: '#7667FF',
    description: {
      uz: 'Python, Aiogram, Telegraf, Node.js, Telegram Bot API',
      en: 'Python, Aiogram, Telegraf, Node.js, Telegram Bot API',
      ru: 'Python, Aiogram, Telegraf, Node.js, Telegram Bot API',
    },
  },
  {
    id: 'backend',
    name: 'Backend & API',
    accent: '#10B981',
    description: {
      uz: 'Node.js, Express, PostgreSQL, MongoDB, SQLite, REST API',
      en: 'Node.js, Express, PostgreSQL, MongoDB, SQLite, REST API',
      ru: 'Node.js, Express, PostgreSQL, MongoDB, SQLite, REST API',
    },
  },
  {
    id: 'tools',
    name: 'Dizayn & Asboblar',
    accent: '#F59E0B',
    description: {
      uz: 'Figma, UI/UX, Responsive dizayn, Git, GitHub, Vercel, Linux, SEO',
      en: 'Figma, UI/UX, Responsive design, Git, GitHub, Vercel, Linux, SEO',
      ru: 'Figma, UI/UX, адаптивный дизайн, Git, GitHub, Vercel, Linux, SEO',
    },
  },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'websites',
    title: { uz: 'Veb-saytlar', en: 'Websites', ru: 'Веб-сайты' },
    description: {
      uz: 'Landing, portfolio, korporativ saytlar — tez, chiroyli va mobilga mos.',
      en: 'Landing pages, portfolios, and corporate sites — fast and responsive.',
      ru: 'Лендинги, портфолио и корпоративные сайты — быстро и адаптивно.',
    },
  },
  {
    id: 'telegram-bots',
    title: { uz: 'Telegram botlar', en: 'Telegram Bots', ru: 'Telegram-боты' },
    description: {
      uz: 'Buyurtma, to‘lov, savol-javob va avtomatlashtirish botlari.',
      en: 'Order, payment, FAQ, and business automation bots.',
      ru: 'Боты для заказов, оплаты, ответов и автоматизации.',
    },
  },
  {
    id: 'admin-panels',
    title: { uz: 'Admin panellar', en: 'Admin Panels', ru: 'Админ-панели' },
    description: {
      uz: 'Kontentni o‘zingiz boshqaradigan qulay boshqaruv panellari.',
      en: 'Clean dashboards to manage your content effortlessly.',
      ru: 'Удобные панели управления для самостоятельного редактирования.',
    },
  },
  {
    id: 'ui-ux',
    title: { uz: 'UI/UX dizayn', en: 'UI/UX Design', ru: 'UI/UX дизайн' },
    description: {
      uz: 'Figma’da maket va uni pikselma-piksel kodga aylantirish.',
      en: 'Figma mockups translated into pixel-accurate frontend code.',
      ru: 'Макеты в Figma и точная вёрстка в код.',
    },
  },
  {
    id: 'integrations',
    title: { uz: 'Integratsiyalar', en: 'Integrations', ru: 'Интеграции' },
    description: {
      uz: 'To‘lov tizimlari, API va boshqa xizmatlarni ulash.',
      en: 'Connecting payment gateways, REST APIs, and third-party services.',
      ru: 'Подключение платёжных систем, API и внешних сервисов.',
    },
  },
  {
    id: 'support',
    title: { uz: 'Qo‘llab-quvvatlash', en: 'Support', ru: 'Поддержка' },
    description: {
      uz: 'Ishga tushirgandan keyin ham yangilash va texnik yordam.',
      en: 'Ongoing updates and technical support after launch.',
      ru: 'Обновления и техническая помощь после запуска.',
    },
  },
];

export const GROWTH_TIMELINE: TimelineItem[] = [
  {
    id: 'freelance-2025',
    period: '2025 – Hozir',
    title: {
      uz: 'Remote Freelance — Frontend & Bot Developer',
      en: 'Remote Freelance — Frontend & Bot Developer',
      ru: 'Remote Freelance — Frontend & Bot Developer',
    },
    note: {
      uz: 'Mijozlar uchun 20+ sayt va landing sahifalar, buyurtma va to‘lov Telegram botlari hamda Mirziyo OS kabi interaktiv loyihalar yaratish.',
      en: 'Building 20+ client websites and landing pages, order/payment Telegram bots, and interactive products like Mirziyo OS.',
      ru: 'Разработка 20+ сайтов и лендингов, Telegram-ботов для заказов и оплаты, а также интерактивных проектов вроде Mirziyo OS.',
    },
    tags: ['React', 'TypeScript', 'Python', 'Aiogram'],
  },
  {
    id: 'study-2025',
    period: '2025 – 2026',
    title: {
      uz: 'Frontend o‘rganish & Amaliyot',
      en: 'Frontend Learning & Practice',
      ru: 'Изучение Frontend и практика',
    },
    note: {
      uz: 'Mustaqil HTML, CSS, JavaScript va React’ni chuqur o‘rgandim, 10+ amaliy loyiha va birinchi Telegram botlarimni yaratdim.',
      en: 'Self-taught HTML, CSS, JavaScript, and React in depth, launching 10+ hands-on web apps and first Telegram bots.',
      ru: 'Самостоятельно освоил HTML, CSS, JavaScript и React, создал 10+ практических проектов и первых Telegram-ботов.',
    },
    tags: ['HTML', 'CSS', 'JavaScript', 'React'],
  },
];
