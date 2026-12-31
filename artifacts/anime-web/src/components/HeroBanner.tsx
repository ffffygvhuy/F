import { Link } from 'wouter';
import {
  episodesLabel,
  getArabicGenre,
  getArabicStatus,
  getDisplayTitle,
  plainDescription,
  type Anime,
} from '@workspace/anilist';
import { BUTTON } from './Message';
import { ScoreBadge } from './ScoreBadge';

export function HeroBanner({ anime }: { anime: Anime }) {
  const facts = [
    getArabicStatus(anime.status),
    anime.episodes && episodesLabel(anime.episodes),
    ...anime.genres.slice(0, 3).map(getArabicGenre),
  ].filter(Boolean);

  return (
    <section className="relative flex min-h-[60vh] w-full items-end overflow-hidden sm:min-h-[70vh]">
      <img
        src={anime.bannerImage ?? anime.coverImage.extraLarge ?? undefined}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/20" />

      <div className="container relative mx-auto px-4 pb-10 pt-24 sm:pb-16">
        <div className="max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
            <ScoreBadge score={anime.averageScore} className="text-sm" />
            <span>{facts.join(' • ')}</span>
          </div>
          <h1 dir="auto" className="mb-4 text-balance text-right text-3xl font-black leading-tight sm:text-5xl">
            {getDisplayTitle(anime.title)}
          </h1>
          {anime.description && (
            <p dir="auto" className="mb-6 line-clamp-3 leading-relaxed text-foreground/85">
              {plainDescription(anime.description)}
            </p>
          )}
          <Link href={`/anime/${anime.id}`} className={BUTTON}>
            عرض التفاصيل
          </Link>
        </div>
      </div>
    </section>
  );
}
