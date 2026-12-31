import { useMemo } from 'react';
import { Link } from 'wouter';
import { currentSeason, getArabicSeason, type AnimeFilters } from '@workspace/anilist';
import { AnimeGrid } from '@/components/AnimeGrid';
import { HeroBanner } from '@/components/HeroBanner';
import { LoadError } from '@/components/Message';
import { useAnimeList } from '@/hooks/useAniList';
import { usePageTitle } from '@/hooks/usePageTitle';

const TRENDING: AnimeFilters = { sort: 'TRENDING_DESC', perPage: 12 };
const TOP: AnimeFilters = { sort: 'SCORE_DESC', perPage: 12 };

function Section({ title, filters, href }: { title: string; filters: AnimeFilters; href: string }) {
  const { data, isError, refetch } = useAnimeList(filters);
  return (
    <section>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href={href} className="shrink-0 py-2 text-sm font-bold text-violet-300 hover:underline">
          عرض الكل
        </Link>
      </div>
      {isError && !data ? <LoadError onRetry={() => void refetch()} /> : <AnimeGrid items={data} />}
    </section>
  );
}

export function Home() {
  usePageTitle();
  const { data: trending, isError } = useAnimeList(TRENDING);
  const season = useMemo(() => currentSeason(), []);

  const hero = useMemo(() => {
    const pool = (trending ?? []).filter((a) => a.bannerImage).slice(0, 5);
    return pool[Math.floor(Math.random() * pool.length)] ?? trending?.[0];
  }, [trending]);

  return (
    <main>
      {hero ? (
        <HeroBanner anime={hero} />
      ) : (
        <div className={isError ? 'h-24' : 'h-[60vh] animate-pulse bg-muted sm:h-[70vh]'} />
      )}
      <div className="container mx-auto mt-10 space-y-14 px-4">
        <Section title="الرائج الآن" filters={TRENDING} href="/search?sort=TRENDING_DESC" />
        <Section
          title={`أنمي ${getArabicSeason(season.season)} ${season.seasonYear}`}
          filters={{ ...season, sort: 'POPULARITY_DESC', perPage: 12 }}
          href={`/search?season=${season.season}&year=${season.seasonYear}`}
        />
        <Section title="الأعلى تقييماً" filters={TOP} href="/search?sort=SCORE_DESC" />
      </div>
    </main>
  );
}
