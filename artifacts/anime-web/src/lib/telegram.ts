const username = import.meta.env.VITE_BOT_USERNAME?.trim().replace(/^@/, '');

/** رابط البوت، أو null إذا لم يُضبط اسمه في VITE_BOT_USERNAME. */
export function botLink(animeId?: number): string | null {
  if (!username) return null;
  return `https://t.me/${username}${animeId ? `?start=anime_${animeId}` : ''}`;
}
