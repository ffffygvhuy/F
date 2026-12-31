import { useCallback, useSyncExternalStore } from 'react';
import type { Anime } from '@workspace/anilist';

const FAVORITES_KEY = 'anime-favorites';
const EMPTY: Anime[] = [];

// مصدر واحد لكل البطاقات. لو احتفظت كل بطاقة بنسختها، تكتب الواحدة فوق إضافات الأخرى.
let favorites = read();
const listeners = new Set<() => void>();

function read(): Anime[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
    return Array.isArray(stored) ? stored : EMPTY;
  } catch {
    return EMPTY;
  }
}

function set(next: Anime[]) {
  favorites = next;
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

window.addEventListener('storage', (event) => {
  // key يكون null عند مسح التخزين كاملاً من تبويب آخر.
  if (event.key === FAVORITES_KEY || event.key === null) set(read());
});

/** نحفظ حقول البطاقة فقط، بدون الشخصيات والوصف. */
function toCard(anime: Anime): Anime {
  const { id, title, coverImage, format, episodes, status, seasonYear, genres, averageScore } = anime;
  return { id, title, coverImage, format, episodes, status, seasonYear, genres, averageScore };
}

export function useFavorites() {
  const current = useSyncExternalStore(subscribe, () => favorites);

  const isFavorite = useCallback((id: number) => current.some((f) => f.id === id), [current]);

  const toggleFavorite = useCallback((anime: Anime) => {
    const next = favorites.some((f) => f.id === anime.id)
      ? favorites.filter((f) => f.id !== anime.id)
      : [...favorites, toCard(anime)];
    set(next);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    } catch {
      // التخزين ممتلئ أو ممنوع: تبقى المفضلة لهذه الزيارة فقط.
    }
  }, []);

  return { favorites: current, isFavorite, toggleFavorite };
}
