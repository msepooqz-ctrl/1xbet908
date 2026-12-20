import { GameItem, PaymentMethod } from '../types';

export const GAMES_CATALOG: GameItem[] = [
  {
    id: 'apple',
    title: 'Apple Of Fortune',
    badgeText: 'اربح ما يصل إلى',
    badgeHighlight: 'x349',
    category: 'arcade',
    route: '/apple',
    accentColor: '#43b261',
    maxMultiplier: 'x349.68',
    description: 'اصعد 10 صفوف واختر التفاحة السليمة لتضاعف رصيدك حتى x349.68.',
    coverImage: '/assets/aistudio/CJth-vMW_8ff18261.jpg'
  },
  {
    id: 'crash',
    title: 'Crash',
    category: 'live',
    route: '/crash',
    accentColor: '#ff6a00',
    maxMultiplier: 'x100+',
    description: 'اسحب أرباحك الافتراضية قبل تحطم الطائرة في أي لحظة.',
    coverImage: '/assets/aistudio/DPpRHlKj_21017f07.jpg'
  },
  {
    id: 'aviator',
    title: 'Aviator',
    category: 'live',
    miniGame: 'multiplier',
    accentColor: '#e03131',
    maxMultiplier: 'x50',
    description: 'انطلاق الطائرة الحمراء مع مضاعف متصاعد وسحب فوري.',
    coverImage: '/assets/aistudio/Bad6UvE4_c99bde2d.jpg'
  },
  {
    id: 'brave-fire',
    title: 'Brave Fire',
    category: 'slots',
    miniGame: 'slot',
    accentColor: '#f76707',
    maxMultiplier: 'x25',
    description: 'ماكينة رموز نارية سريعة بـ 3 بكرات وجوائز متتالية.',
    coverImage: '/assets/aistudio/D6LyNhzB_3f5b5833.jpg'
  },
  {
    id: 'chicken-classic',
    title: 'Chicken Road Classic',
    category: 'arcade',
    miniGame: 'road',
    accentColor: '#f59f00',
    maxMultiplier: 'x18',
    description: 'اعبر الطريق خطوة بخطوة وتجنب الفخاخ لمضاعفة نقاطك.',
    coverImage: '/assets/aistudio/CKDwBKCe_4901a098.jpg'
  },
  {
    id: 'chicken-zombies',
    title: 'Chicken vs Zombies',
    category: 'arcade',
    miniGame: 'road',
    accentColor: '#5c940d',
    maxMultiplier: 'x24',
    description: 'تحدي العبور في ساحة مليئة بالمخاطر والمكافآت السريعة.',
    coverImage: '/assets/aistudio/NWRoPwaP_664bb608.jpg'
  },
  {
    id: 'gear-slot',
    title: 'Gear Slot',
    category: 'slots',
    miniGame: 'slot',
    accentColor: '#488dd2',
    maxMultiplier: 'x30',
    description: 'تروس ميكانيكية دوارة ورموز متطابقة لمكاسب فورية.',
    coverImage: '/assets/aistudio/DyTDjkY3_16a3a4da.jpg'
  },
  {
    id: 'penalty',
    title: 'Penalty Nations Cup',
    category: 'live',
    miniGame: 'penalty',
    accentColor: '#2f9e44',
    maxMultiplier: 'x12',
    description: 'سدد ركلة الجزاء واختر الزاوية المناسبة لتسجيل الهدف.',
    coverImage: '/assets/aistudio/CtLU1crl_04d6e5db.jpg'
  },
  {
    id: 'halloween-crash',
    title: 'Halloween Crash',
    category: 'live',
    miniGame: 'multiplier',
    accentColor: '#9c36b5',
    maxMultiplier: 'x60',
    description: 'نسخة ليلية حماسية من لعبة المضاعف السريع.',
    coverImage: '/assets/aistudio/CK3DoDfU_e932d4b5.jpg'
  },
  {
    id: 'chicken-road',
    title: 'Chicken Road',
    category: 'arcade',
    miniGame: 'road',
    accentColor: '#fab005',
    maxMultiplier: 'x20',
    description: 'اختبر حظك على المسار السريع واسحب مكاسبك في الوقت المناسب.',
    coverImage: '/assets/aistudio/Dd0V3-9C_6f504b53.jpg'
  },
  {
    id: 'thimbles',
    title: 'Thimbles',
    category: 'arcade',
    miniGame: 'thimbles',
    accentColor: '#364fc7',
    maxMultiplier: 'x2.88',
    description: 'راقب الكأس الذي يخبئ الكرة الذهبية واختره بدقة.',
    coverImage: '/assets/aistudio/coIObHbg_6bd77f0b.jpg'
  },
  {
    id: 'under-over-7',
    title: 'Under and Over 7',
    category: 'arcade',
    miniGame: 'dice',
    accentColor: '#0c8599',
    maxMultiplier: 'x5.8',
    description: 'توقع مجموع النردين: أقل من 7، يساوي 7، أو أكثر من 7.',
    coverImage: '/assets/aistudio/Z3-aa44R_35538dc3.jpg'
  },
  {
    id: 'plinko',
    title: 'Plinko',
    category: 'arcade',
    miniGame: 'plinko',
    accentColor: '#1971c2',
    maxMultiplier: 'x16',
    description: 'أسقط الكرة عبر المسامير وشاهدها تستقر على خانة المضاعف.',
    coverImage: '/assets/aistudio/BC-AKPMK_9b3075d2.jpg'
  },
  {
    id: 'wild-west-gold',
    title: 'Wild West Gold',
    category: 'slots',
    miniGame: 'slot',
    accentColor: '#d98218',
    maxMultiplier: 'x40',
    description: 'رموز الغرب الذهبي بلمسات كلاسيكية وجولات سريعة.',
    coverImage: '/assets/aistudio/CqzQH2Xi_cd5191d6.jpg'
  }
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'vodafone',
    name: 'فودافون كاش',
    shortName: 'VF Cash',
    color: '#e60000',
    bgColor: '#fff1f1',
    recommended: true,
    minAmount: 400,
    maxAmount: 50000,
    accountHint: '01XXXXXXXXX'
  },
  {
    id: 'etisalat',
    name: 'اتصالات كاش',
    shortName: 'e& Cash',
    color: '#5fa318',
    bgColor: '#f2fae9',
    minAmount: 400,
    maxAmount: 30000,
    accountHint: '01XXXXXXXXX'
  },
  {
    id: 'orange',
    name: 'أورنج كاش',
    shortName: 'Orange',
    color: '#ff6600',
    bgColor: '#fff4eb',
    minAmount: 400,
    maxAmount: 30000,
    accountHint: '01XXXXXXXXX'
  },
  {
    id: 'wepay',
    name: 'وي باي',
    shortName: 'WE Pay',
    color: '#5e2a84',
    bgColor: '#f5effa',
    minAmount: 400,
    maxAmount: 25000,
    accountHint: '01XXXXXXXXX'
  },
  {
    id: 'axis',
    name: 'اكسس',
    shortName: 'Axis',
    color: '#1769aa',
    bgColor: '#eef6fc',
    minAmount: 400,
    maxAmount: 50000,
    accountHint: '01XXXXXXXXX'
  }
];

export const AVATAR_STYLES = [
  { id: 0, label: 'كلاسيك', from: '#488dd2', to: '#1e4269' },
  { id: 1, label: 'زمردي', from: '#43b261', to: '#1d6836' },
  { id: 2, label: 'ذهبي', from: '#f4c14e', to: '#c97810' },
  { id: 3, label: 'برتقالي', from: '#ff6a00', to: '#b83200' },
  { id: 4, label: 'بنفسجي', from: '#7950f2', to: '#3f2294' },
  { id: 5, label: 'قرمزي', from: '#e03131', to: '#8c1414' }
];

export const APPLE_MULTIPLIERS = [
  1.23, 1.54, 1.93, 2.41, 4.02, 6.71, 11.18, 27.97, 69.93, 349.68
];

export const APPLE_BAD_COUNT_PER_ROW = [
  1, 1, 1, 1, 2, 2, 2, 3, 3, 4
];
