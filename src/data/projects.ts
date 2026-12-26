import type { Language } from '../i18n';

export type ProjectCategory = 'all' | 'web' | 'ui' | 'tools';

export interface ProjectItem {
  id: string;
  category: Exclude<ProjectCategory, 'all'>;
  isSample: boolean;
  image: string;
  title: Record<Language, string>;
  shortDesc: Record<Language, string>;
  fullDesc: Record<Language, string>;
  technologies: string[];
  liveUrl: string;
  repoUrl: string;
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'pazl-dunyo',
    category: 'ui',
    isSample: false,
    image: '',
    title: {
      uz: 'Pazl Dunyo',
      en: 'Pazl Dunyo',
      ru: 'Pazl Dunyo',
    },
    shortDesc: {
      uz: 'Qiziqarli va interaktiv pazllar platformasi.',
      en: 'Interactive puzzle platform for logical thinking and fun.',
      ru: 'Интерактивная платформа с головоломками и пазлами.',
    },
    fullDesc: {
      uz: 'Foydalanuvchilar uchun turli xil pazllarni yig‘ish, mantiqiy fikrlashni rivojlantirish va bo‘sh vaqtni maroqli o‘tkazishga mo‘ljallangan interaktiv veb-sayt.',
      en: 'An interactive web platform designed to assemble diverse puzzles, boost logical thinking, and enjoy relaxing gameplay right in the browser.',
      ru: 'Интерактивный веб-сайт для сборки различных пазлов, развития логического мышления и приятного отдыха.',
    },
    technologies: ['React', 'JavaScript', 'CSS'],
    liveUrl: 'https://pazl-dunyo.vercel.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'cosmos-3d',
    category: 'web',
    isSample: false,
    image: '/src/assets/images/project_akbar_os_preview_1798271434363.jpg',
    title: {
      uz: 'COSMOS — 3D Koinot',
      en: 'COSMOS — 3D Universe',
      ru: 'COSMOS — 3D Космос',
    },
    shortDesc: {
      uz: 'Musiqa va kreativ 3D tajribalar platformasi.',
      en: 'Creative 3D music and interactive WebGL experience.',
      ru: 'Музыкальная и креативная 3D-платформа на WebGL.',
    },
    fullDesc: {
      uz: 'Musiqa, kreativlik va zamonaviy Three.js / WebGL texnologiyalarini birlashtirgan AETHE IS LIVE interaktiv loyihasi.',
      en: 'Interactive AETHE IS LIVE project combining music, creative visuals, and modern Three.js / WebGL technologies.',
      ru: 'Интерактивный проект AETHE IS LIVE, объединяющий музыку, креатив и современные технологии Three.js / WebGL.',
    },
    technologies: ['Three.js', 'WebGL', 'JavaScript'],
    liveUrl: 'https://mirziyo-aethe-is-live.vercel.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'doccraft-uz',
    category: 'tools',
    isSample: false,
    image: '/src/assets/images/project_taskflow_preview_1798271434860.jpg',
    title: {
      uz: 'DocCraft.uz',
      en: 'DocCraft.uz',
      ru: 'DocCraft.uz',
    },
    shortDesc: {
      uz: 'Rezyume, vizitka, muqova xati va taklifnoma yaratish studiyasi.',
      en: 'Online studio for resumes, business cards, cover letters, and invitations.',
      ru: 'Онлайн-студия для создания резюме, визиток, писем и приглашений.',
    },
    fullDesc: {
      uz: 'Zamonaviy andozalar asosida rezyume, vizitka, muqova xati va taklifnomalarni tez tayyorlash uchun yaratilgan qulay onlayn studiya.',
      en: 'A practical web studio built for quickly creating professional resumes, business cards, cover letters, and digital invitations.',
      ru: 'Удобная веб-студия для быстрого создания резюме, визиток, сопроводительных писем и пригласительных.',
    },
    technologies: ['React', 'Tailwind CSS'],
    liveUrl: 'https://invet-xno1.vercel.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'fluent-ai-pro',
    category: 'web',
    isSample: false,
    image: '/src/assets/images/project_bot_studio_preview_1798271435203.jpg',
    title: {
      uz: 'FluentAI Pro',
      en: 'FluentAI Pro',
      ru: 'FluentAI Pro',
    },
    shortDesc: {
      uz: 'AI asosidagi zamonaviy til o‘rganish platformasi.',
      en: 'AI-powered modern language learning platform (A1 to C1 & IELTS).',
      ru: 'Современная AI-платформа для изучения английского языка.',
    },
    fullDesc: {
      uz: 'Ingliz tilini A1 darajadan C1 darajagacha o‘rganish, grammatika va lug‘atni mustahkamlash hamda IELTS imtihoniga tayyorgarlik ko‘rish uchun AI platforma.',
      en: 'Modern educational platform helping learners progress from A1 to C1, strengthen grammar and vocabulary, and prepare for IELTS with AI.',
      ru: 'Платформа для изучения английского от A1 до C1, закрепления грамматики, словарного запаса и подготовки к IELTS.',
    },
    technologies: ['React', 'TypeScript', 'AI'],
    liveUrl: 'https://fluent-ai-pro-ultimate-language-platf.netlify.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'nextlevel-english',
    category: 'web',
    isSample: false,
    image: '',
    title: {
      uz: 'NextLevel English',
      en: 'NextLevel English',
      ru: 'NextLevel English',
    },
    shortDesc: {
      uz: 'IELTS & CEFR imtihon simulyatori va ta’lim platformasi.',
      en: 'IELTS & CEFR exam simulator and learning platform.',
      ru: 'Симулятор экзаменов IELTS и CEFR и учебная платформа.',
    },
    fullDesc: {
      uz: 'IELTS & CEFR imtihonlariga tayyorlanish uchun zamonaviy, interaktiv va foydalanuvchiga qulay onlayn ta’lim platformasi.',
      en: 'An interactive and user-friendly education platform built for realistic IELTS & CEFR exam practice.',
      ru: 'Современная и удобная интерактивная платформа для подготовки к экзаменам IELTS и CEFR.',
    },
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    liveUrl: 'https://nextlevelenglish-no1.netlify.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'smartmarket',
    category: 'web',
    isSample: false,
    image: '',
    title: {
      uz: 'SmartMarket',
      en: 'SmartMarket',
      ru: 'SmartMarket',
    },
    shortDesc: {
      uz: 'AI integratsiyali zamonaviy onlayn savdo platformasi.',
      en: 'Modern e-commerce platform with AI-assisted shopping.',
      ru: 'Современная e-commerce платформа с элементами AI.',
    },
    fullDesc: {
      uz: 'SmartMarket uchun zamonaviy, qulay va barcha qurilmalarga moslashuvchan dizaynga ega e-commerce veb-sayt.',
      en: 'Responsive, sleek, and user-friendly online storefront developed with React, TypeScript, and AI features.',
      ru: 'Удобный и адаптивный интернет-магазин, разработанный на React, TypeScript и AI.',
    },
    technologies: ['React', 'TypeScript', 'AI'],
    liveUrl: 'https://smartmarket-al.netlify.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'ai-analytics',
    category: 'tools',
    isSample: false,
    image: '',
    title: {
      uz: 'AI Analytics',
      en: 'AI Analytics',
      ru: 'AI Analytics',
    },
    shortDesc: {
      uz: 'Sun’iy intellekt asosidagi biznes analitika platformasi.',
      en: 'AI-driven analytics dashboard for data and business insights.',
      ru: 'Аналитическая платформа на базе искусственного интеллекта.',
    },
    fullDesc: {
      uz: 'Ma’lumotlarni tahlil qilish va biznes jarayonlarini zamonaviy AI texnologiyalari yordamida boshqarish uchun interaktiv platforma.',
      en: 'Interactive analytics platform designed to analyze metrics and streamline business workflows with AI.',
      ru: 'Интерактивная платформа для анализа данных и управления бизнес-процессами с помощью AI.',
    },
    technologies: ['React', 'TypeScript', 'AI'],
    liveUrl: 'https://ai-analytics-psi.vercel.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'nexus-ai-pro-max',
    category: 'web',
    isSample: false,
    image: '',
    title: {
      uz: 'Nexus AI Pro Max',
      en: 'Nexus AI Pro Max',
      ru: 'Nexus AI Pro Max',
    },
    shortDesc: {
      uz: 'Sun’iy intellektga asoslangan zamonaviy veb-platforma.',
      en: 'Next-generation AI web platform interface.',
      ru: 'Современная веб-платформа на базе искусственного интеллекта.',
    },
    fullDesc: {
      uz: 'Nexus AI Pro Max uchun zamonaviy, interaktiv va professional dizayndagi sun’iy intellekt platformasi.',
      en: 'Sleek and interactive AI workspace platform crafted with React and TypeScript.',
      ru: 'Интерактивная профессиональная AI-платформа, созданная с помощью React и TypeScript.',
    },
    technologies: ['React', 'TypeScript', 'AI'],
    liveUrl: 'https://nexus-ai-pro-max.vercel.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'dorifinder',
    category: 'tools',
    isSample: false,
    image: '',
    title: {
      uz: 'DoriFinder',
      en: 'DoriFinder',
      ru: 'DoriFinder',
    },
    shortDesc: {
      uz: 'Zamonaviy dori-darmon qidiruv platformasi.',
      en: 'Fast medicine search and information platform.',
      ru: 'Современная платформа для быстрого поиска лекарств.',
    },
    fullDesc: {
      uz: 'Foydalanuvchilarga kerakli dori-darmonlar haqida ma’lumotlarni tez va qulay topishga yordam beruvchi zamonaviy veb-platforma.',
      en: 'Clean and responsive web platform helping users quickly search and explore medication details.',
      ru: 'Удобная веб-платформа для быстрого поиска информации о лекарственных препаратах.',
    },
    technologies: ['React', 'Tailwind CSS'],
    liveUrl: 'https://dorifinder.vercel.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'ustahub',
    category: 'web',
    isSample: false,
    image: '',
    title: {
      uz: 'UstaHub',
      en: 'UstaHub',
      ru: 'UstaHub',
    },
    shortDesc: {
      uz: 'O‘zbekistondagi malakali ustalarni topish platformasi.',
      en: 'Marketplace connecting customers with skilled local specialists.',
      ru: 'Платформа для поиска квалифицированных мастеров в Узбекистане.',
    },
    fullDesc: {
      uz: 'O‘zbekistondagi malakali ustalarni mijozlar bilan tez va qulay bog‘lash uchun yaratilgan zamonaviy UstaHub platformasi.',
      en: 'Modern service directory connecting skilled technicians and clients across Uzbekistan.',
      ru: 'Современная платформа, связывающая проверенных мастеров и клиентов.',
    },
    technologies: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://usta-hub-no1.netlify.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'chevrolet-showroom',
    category: 'ui',
    isSample: false,
    image: '',
    title: {
      uz: 'Chevrolet Online Showroom',
      en: 'Chevrolet Online Showroom',
      ru: 'Chevrolet Online Showroom',
    },
    shortDesc: {
      uz: 'Avtomobillar uchun zamonaviy onlayn ko‘rgazma zali.',
      en: 'Interactive automotive online showroom website.',
      ru: 'Современный онлайн-шоурум автомобилей Chevrolet.',
    },
    fullDesc: {
      uz: 'Chevrolet avtomobillarini zamonaviy va qulay tarzda taqdim etish uchun professional, interaktiv va responsive veb-sayt.',
      en: 'Responsive, interactive web showroom presenting Chevrolet models with sleek layout and smooth UX.',
      ru: 'Интерактивный адаптивный веб-сайт для презентации автомобилей Chevrolet.',
    },
    technologies: ['HTML', 'CSS', 'JavaScript'],
    liveUrl: 'https://mirziyo-chevrolet-online.netlify.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
  {
    id: 'orbit-x',
    category: 'ui',
    isSample: false,
    image: '',
    title: {
      uz: 'Orbit X',
      en: 'Orbit X',
      ru: 'Orbit X',
    },
    shortDesc: {
      uz: 'Dunyo davlatlari va sayohat platformasi.',
      en: 'Countries discovery and modern travel web platform.',
      ru: 'Платформа для изучения стран и путешествий.',
    },
    fullDesc: {
      uz: 'Dunyo davlatlari haqida ma’lumot olish va sayohat uchun kerakli manzillarni kashf qilishga yordam beruvchi zamonaviy veb-platforma.',
      en: 'Modern discovery app for exploring countries and planning travel destinations.',
      ru: 'Современный веб-сервис для изучения стран мира и планирования путешествий.',
    },
    technologies: ['React', 'Tailwind CSS'],
    liveUrl: 'https://orbit-x-no1.vercel.app/',
    repoUrl: 'https://mysayt.lovable.app/projects',
  },
];
