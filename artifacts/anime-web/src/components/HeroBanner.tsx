import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Anime, getDisplayTitle } from '@/hooks/useAniList';
import { ScoreBadge } from './ScoreBadge';
import { getArabicGenre } from '@/lib/genres';
import { Play } from 'lucide-react';

export function HeroBanner({ anime }: { anime: Anime }) {
  if (!anime) return null;
  const title = getDisplayTitle(anime.title);
  
  return (
    <div className="relative w-full h-[60vh] sm:h-[75vh] overflow-hidden group">
      <motion.img
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        transition={{ duration: 15, ease: "easeOut" }}
        src={anime.bannerImage || anime.coverImage.extraLarge}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent z-10"></div>
      <div className="absolute inset-0 bg-gradient-to-l from-background/90 via-background/40 to-transparent z-10"></div>
      
      <div className="absolute inset-0 container mx-auto px-4 flex flex-col justify-end pb-12 sm:pb-24 z-20">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl"
        >
          <div className="flex gap-2 items-center mb-3">
            <ScoreBadge score={anime.averageScore} className="text-sm px-3 py-1" />
            <span className="text-xs sm:text-sm font-medium bg-primary/30 text-white border border-primary/50 px-3 py-1 rounded-sm backdrop-blur-md">
              {anime.status === 'RELEASING' ? 'يعرض الآن' : anime.status === 'FINISHED' ? 'مكتمل' : anime.status}
            </span>
            {anime.episodes && (
              <span className="text-xs sm:text-sm font-medium bg-background/50 text-white border border-white/20 px-3 py-1 rounded-sm backdrop-blur-md">
                {anime.episodes} حلقة
              </span>
            )}
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-black text-white mb-4 leading-tight drop-shadow-lg">
            {title}
          </h1>
          
          <div className="flex flex-wrap gap-2 mb-6">
            {anime.genres.slice(0, 4).map(g => (
              <span key={g} className="text-xs sm:text-sm font-medium bg-white/10 text-white border border-white/20 px-3 py-1 rounded-full backdrop-blur-md">
                {getArabicGenre(g)}
              </span>
            ))}
          </div>
          
          {anime.description && (
            <p 
              className="text-sm sm:text-base text-white/90 line-clamp-3 sm:line-clamp-4 mb-8 max-w-xl leading-relaxed drop-shadow-md" 
              dangerouslySetInnerHTML={{ __html: anime.description }} 
            />
          )}
          
          <Link href={`/anime/${anime.id}`} className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-full font-bold text-lg transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/30">
            <Play className="w-5 h-5 fill-current" />
            شاهد الآن
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
