import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Anime, getDisplayTitle, getSubtitle } from '@/hooks/useAniList';
import { useFavorites } from '@/hooks/useFavorites';
import { ScoreBadge } from './ScoreBadge';
import { getArabicGenre } from '@/lib/genres';
import { cn } from '@/lib/utils';

export function AnimeCard({ anime, index = 0 }: { anime: Anime; index?: number }) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const title = getDisplayTitle(anime.title);
  const subtitle = getSubtitle(anime.title);
  const isFav = isFavorite(anime.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-card border border-border cursor-pointer shadow-sm hover:shadow-primary/20 hover:border-primary/50 transition-colors"
    >
      <Link href={`/anime/${anime.id}`} className="absolute inset-0 z-10" data-testid={`link-anime-${anime.id}`}>
        <span className="sr-only">عرض التفاصيل لـ {title}</span>
      </Link>
      
      <img 
        src={anime.coverImage.large || anime.coverImage.extraLarge} 
        alt={title}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/50 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 z-0"></div>
      
      {/* Content that slides up on hover */}
      <div className="absolute inset-x-0 bottom-0 p-3 sm:translate-y-4 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300 z-20 flex flex-col justify-end pointer-events-none">
        <div className="flex justify-between items-start mb-1.5">
          <ScoreBadge score={anime.averageScore} />
          {anime.episodes && (
            <span className="text-xs bg-background/80 text-foreground px-1.5 py-0.5 rounded-sm backdrop-blur-sm border border-border/50">
              {anime.episodes} حلقة
            </span>
          )}
          {!anime.episodes && anime.status === 'RELEASING' && (
            <span className="text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded-sm backdrop-blur-sm">
              مستمر
            </span>
          )}
        </div>
        
        <h3 className="text-sm font-bold text-foreground line-clamp-1 mb-0.5" title={title}>{title}</h3>
        {subtitle && <p className="text-[10px] text-muted-foreground line-clamp-1 mb-2 dir-ltr text-left" dir="ltr">{subtitle}</p>}
        
        <div className="flex flex-wrap gap-1 mb-1">
          {anime.genres.slice(0, 2).map(g => (
            <span key={g} className="text-[10px] bg-primary/20 text-primary-foreground border border-primary/30 px-1.5 py-0.5 rounded-sm backdrop-blur-sm">
              {getArabicGenre(g)}
            </span>
          ))}
        </div>
      </div>

      {/* Favorite Button */}
      <button 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(anime);
        }}
        className="absolute top-2 right-2 z-30 p-2 rounded-full bg-background/60 backdrop-blur-md text-foreground opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-background/90 hover:scale-110 shadow-lg border border-border/50"
        data-testid={`button-favorite-${anime.id}`}
        aria-label="إضافة للمفضلة"
      >
        <Heart className={cn("w-4 h-4 transition-colors duration-300", isFav ? "fill-destructive text-destructive" : "text-foreground")} />
      </button>
    </motion.div>
  )
}
