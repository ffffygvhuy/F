import { useMemo } from 'react';
import { useTrendingAnime, usePopularAnime } from '@/hooks/useAniList';
import { HeroBanner } from '@/components/HeroBanner';
import { AnimeCard } from '@/components/AnimeCard';
import { SkeletonCard } from '@/components/SkeletonCard';

export function Home() {
  const { data: trending, isLoading: trendingLoading } = useTrendingAnime();
  const { data: popular, isLoading: popularLoading } = usePopularAnime();

  const heroAnime = useMemo(() => {
    if (!trending || trending.length === 0) return null;
    // Get a random anime that has a banner image if possible
    const withBanner = trending.filter(a => a.bannerImage);
    const pool = withBanner.length > 0 ? withBanner : trending;
    return pool[Math.floor(Math.random() * Math.min(5, pool.length))];
  }, [trending]);

  return (
    <div className="min-h-screen pb-20">
      {trendingLoading && !heroAnime ? (
        <div className="w-full h-[60vh] sm:h-[75vh] bg-muted animate-pulse"></div>
      ) : (
        heroAnime && <HeroBanner anime={heroAnime} />
      )}

      <main className="container mx-auto px-4 mt-12 space-y-16">
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2">
              <span className="w-2 h-8 bg-primary rounded-full"></span>
              الأنيمي الشائع
            </h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {trendingLoading
              ? Array(10).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : trending?.slice(0, 10).map((anime, i) => (
                  <AnimeCard key={anime.id} anime={anime} index={i} />
                ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2">
              <span className="w-2 h-8 bg-accent rounded-full"></span>
              الأكثر شعبية
            </h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {popularLoading
              ? Array(10).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : popular?.slice(0, 10).map((anime, i) => (
                  <AnimeCard key={anime.id} anime={anime} index={i} />
                ))}
          </div>
        </section>
      </main>
    </div>
  );
}
