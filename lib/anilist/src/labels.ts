export const GENRES_AR: Record<string, string> = {
  Action: 'أكشن',
  Adventure: 'مغامرة',
  Comedy: 'كوميدي',
  Drama: 'دراما',
  Fantasy: 'خيال',
  Horror: 'رعب',
  'Mahou Shoujo': 'فتيات سحريات',
  Mecha: 'آلات',
  Music: 'موسيقى',
  Mystery: 'غموض',
  Psychological: 'نفسي',
  Romance: 'رومانسي',
  'Sci-Fi': 'خيال علمي',
  'Slice of Life': 'شريحة من الحياة',
  Sports: 'رياضة',
  Supernatural: 'خارق',
  Thriller: 'إثارة',
};

export const STATUS_AR: Record<string, string> = {
  RELEASING: 'يعرض الآن',
  FINISHED: 'مكتمل',
  NOT_YET_RELEASED: 'لم يعرض بعد',
  CANCELLED: 'ملغي',
  HIATUS: 'متوقف مؤقتاً',
};

export const FORMAT_AR: Record<string, string> = {
  TV: 'مسلسل',
  TV_SHORT: 'مسلسل قصير',
  MOVIE: 'فيلم',
  SPECIAL: 'حلقة خاصة',
  OVA: 'أوفا',
  ONA: 'أونا',
  MUSIC: 'موسيقي',
};

export const SEASON_AR: Record<string, string> = {
  WINTER: 'شتاء',
  SPRING: 'ربيع',
  SUMMER: 'صيف',
  FALL: 'خريف',
};

export const RELATION_AR: Record<string, string> = {
  PREQUEL: 'الجزء السابق',
  SEQUEL: 'الجزء التالي',
  PARENT: 'العمل الأصلي',
  SIDE_STORY: 'قصة جانبية',
  SPIN_OFF: 'عمل مشتق',
  ALTERNATIVE: 'نسخة بديلة',
  SUMMARY: 'ملخص',
};

const label = (map: Record<string, string>) => (key: string | null | undefined) =>
  key ? (map[key] ?? key) : 'غير معروف';

export const getArabicGenre = label(GENRES_AR);
export const getArabicStatus = label(STATUS_AR);
export const getArabicFormat = label(FORMAT_AR);
export const getArabicSeason = label(SEASON_AR);
export const getArabicRelation = label(RELATION_AR);

/** صيغة العدد العربية: حلقة، حلقتان، 3 حلقات، 12 حلقة. */
export function episodesLabel(count: number): string {
  if (count === 1) return 'حلقة واحدة';
  if (count === 2) return 'حلقتان';
  const rest = count % 100;
  return rest >= 3 && rest <= 10 ? `${count} حلقات` : `${count} حلقة`;
}
