import { useState, useEffect, useCallback } from 'react';
import { Anime } from './useAniList';

const FAVORITES_KEY = 'anime-favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Anime[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse favorites from local storage');
    }
  }, []);

  const addFavorite = useCallback((anime: Anime) => {
    setFavorites((prev) => {
      if (prev.some((f) => f.id === anime.id)) return prev;
      const updated = [...prev, anime];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFavorite = useCallback((id: number) => {
    setFavorites((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isFavorite = useCallback(
    (id: number) => {
      return favorites.some((f) => f.id === id);
    },
    [favorites]
  );

  const toggleFavorite = useCallback(
    (anime: Anime) => {
      if (isFavorite(anime.id)) {
        removeFavorite(anime.id);
      } else {
        addFavorite(anime);
      }
    },
    [isFavorite, addFavorite, removeFavorite]
  );

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
  };
}
