import { useState } from 'react';
import { GENRES_AR } from '@/lib/genres';
import { useAnimeByGenre } from '@/hooks/useAniList';
import { AnimeCard } from '@/components/AnimeCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export function Categories() {
  const [selectedGenre, setSelectedGenre] = useState<string>('Action');
  const { data: animes, isLoading } = useAnimeByGenre(selectedGenre);

  const genres = Object.keys(GENRES_AR);

  return (
    <div className="min-h-[100dvh] pt-24 pb-20 container mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">التصنيفات</h1>
      
      <div className="flex flex-wrap gap-2 mb-12">
        {genres.map(genre => {
          const isSelected = selectedGenre === genre;
          return (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={cn(
                "px-5 py-2 rounded-full text-sm font-bold transition-all duration-300",
                isSelected 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105" 
                  : "bg-card border border-border text-foreground hover:bg-muted hover:border-primary/50"
              )}
            >
              {GENRES_AR[genre]}
            </button>
          )
        })}
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <span className="w-2 h-8 bg-primary rounded-full"></span>
          أنيمي {GENRES_AR[selectedGenre]}
        </h2>
      </div>

      <motion.div 
        key={selectedGenre}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6"
      >
        {isLoading
          ? Array(15).fill(0).map((_, i) => <SkeletonCard key={i} />)
          : animes?.map((anime, i) => (
              <AnimeCard key={anime.id} anime={anime} index={i} />
            ))}
      </motion.div>
    </div>
  );
}
