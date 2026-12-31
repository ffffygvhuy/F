import { Link } from 'wouter';
import { Heart } from 'lucide-react';
import { episodesLabel, getArabicFormat, getDisplayTitle, type Anime } from '@workspace/anilist';
import { useFavorites } from '@/hooks/useFavorites';
import { cn } from '@/lib/utils';
import { ScoreBadge } from './ScoreBadge';

export function AnimeCard({ anime, note }: { anime: Anime; note?: string }) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const title = getDisplayTitle(anime.title);
  const isFav = isFavorite(anime.id);
  const facts = [
    getArabicFormat(anime.format ?? 'TV'),
    anime.seasonYear,
    anime.episodes && episodesLabel(anime.episodes),
  ].filter(Boolean);

  return (
    <article className="group relative">
      <Link
        href={`/anime/${anime.id}`}
        className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        data-testid={`link-anime-${anime.id}`}
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-lg border border-border bg-card transition-colors group-hover:border-primary">
          <img
            src={anime.coverImage.large ?? anime.coverImage.extraLarge ?? undefined}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
          <ScoreBadge score={anime.averageScore} className="absolute bottom-2 right-2" />
          {anime.status === 'RELEASING' && (
            <span className="absolute bottom-2 left-2 rounded-sm bg-primary px-1.5 py-0.5 text-xs font-bold text-primary-foreground">
              مستمر
            </span>
          )}
        </div>
        <h3 dir="auto" className="mt-2 line-clamp-2 text-right text-sm font-bold leading-snug" title={title}>
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{note ?? facts.join(' • ')}</p>
      </Link>

      <button
        type="button"
        onClick={() => toggleFavorite(anime)}
        className="absolute left-1.5 top-1.5 grid h-10 w-10 place-items-center rounded-full bg-background/80 text-foreground transition-colors hover:bg-background"
        data-testid={`button-favorite-${anime.id}`}
        aria-label={isFav ? `إزالة ${title} من المفضلة` : `إضافة ${title} للمفضلة`}
        aria-pressed={isFav}
      >
        <Heart className={cn('h-4 w-4', isFav && 'fill-destructive text-destructive')} />
      </button>
    </article>
  );
}
