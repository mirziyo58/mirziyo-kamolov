/**
 * Default profile photo URL (user-provided portrait of Mirziyo Kamolov).
 * Used in HomePage, AboutApp ("Men haqimda"), and Admin preview.
 * Can also be overridden from the /admin panel (stored in Supabase / localStorage).
 */
export const PHOTO_URL = '/assets/aistudio/_____-______________________4de0ea5d.png';

export const PROFILE_INFO = {
  fullName: 'Mirziyo Kamolov',
  fullNameWithPatronymic: "Mirziyo Kamolov Eliyor o'g'li",
  brand: 'Mirziyo OS',
  location: {
    uz: "G'uzor Tumani",
    en: 'Guzar District',
    ru: 'Гузарский район',
  },
  stats: {
    experience: '1+',
    projects: '70+',
    bots: '30+',
  },
  email: 'mirziyokamolov67@gmail.com',
  phone: '+998 77 353 87 00',
  phoneHref: 'tel:+998773538700',
  telegramHandle: '@mirfayz_mirziyo',
  telegramUrl: 'https://t.me/mirfayz_mirziyo',
  telegramChannelHandle: '@Mirfayz_Coder',
  telegramChannelUrl: 'https://t.me/Mirfayz_Coder',
  portfolioUrl: 'https://mysayt.lovable.app/',
} as const;
