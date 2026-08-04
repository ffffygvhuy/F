export const GENRES_AR: Record<string, string> = {
  Action: 'أكشن',
  Romance: 'رومانسي',
  Fantasy: 'خيال',
  Comedy: 'كوميدي',
  Drama: 'دراما',
  Horror: 'رعب',
  'Sci-Fi': 'خيال علمي',
  'Slice of Life': 'شريحة من الحياة',
  Sports: 'رياضة',
  Mystery: 'غموض',
  Adventure: 'مغامرة',
  Supernatural: 'خارق',
  Psychological: 'نفسي',
  Mecha: 'آلات',
  Music: 'موسيقى',
  Thriller: 'إثارة'
};

export function getArabicGenre(genre: string) {
  return GENRES_AR[genre] || genre;
}
