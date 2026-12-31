import type { ReactNode } from 'react';
import { Heart, Send } from 'lucide-react';
import { Link, useParams } from 'wouter';
import {
  episodesLabel,
  getArabicFormat,
  getArabicGenre,
  getArabicRelation,
  getArabicSeason,
  getArabicStatus,
  getDisplayTitle,
  getSubtitle,
  plainDescription,
  RELATION_AR,
  watchEpisodes,
  watchPlatforms,
  type AnimeDetails,
} from '@workspace/anilist';
import { AnimeCard } from '@/components/AnimeCard';
import { AnimeGrid, GRID } from '@/components/AnimeGrid';
import { BUTTON, LoadError, Message } from '@/components/Message';
import { useAnimeDetails } from '@/hooks/useAniList';
import { useFavorites } from '@/hooks/useFavorites';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate } from '@/lib/dates';
import { botLink } from '@/lib/telegram';
import { cn } from '@/lib/utils';

export function AnimePage() {
  const id = Number(useParams<{ id: string }>().id);
  const { data: anime, isPending, isError, refetch } = useAnimeDetails(id);
  const invalidId = !Number.isInteger(id) || id <= 0;
  usePageTitle(anime ? getDisplayTitle(anime.title) : undefined);

  if (isError && !anime) {
    return (
      <main className="pt-24">
        <LoadError onRetry={() => void refetch()} />
      </main>
    );
  }
  if (invalidId || anime === null) {
    return (
      <main className="pt-24">
        <Message title="هذا الأنمي غير موجود">
          <Link href="/search" className={BUTTON}>
            ابحث عن أنمي
          </Link>
        </Message>
      </main>
    );
  }
  if (isPending || !anime) {
    return <div className="h-[45vh] animate-pulse bg-muted" aria-busy="true" />;
  }
  return <Details anime={anime} />;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-5 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Details({ anime }: { anime: AnimeDetails }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFav = isFavorite(anime.id);
  const title = getDisplayTitle(anime.title);
  const subtitle = getSubtitle(anime.title);
  const telegram = botLink(anime.id);
  const next = anime.nextAiringEpisode;
  const related = anime.relations.edges.filter(({ node }) => node.type === 'ANIME' && !node.isAdult);
  const similar = anime.recommendations.nodes.flatMap(({ mediaRecommendation: m }) =>
    m && !m.isAdult ? [m] : [],
  );

  const platforms = watchPlatforms(anime);
  const episodes = watchEpisodes(anime);

  const facts = [
    ['التقييم', anime.averageScore && `${anime.averageScore}%`],
    ['النوع', getArabicFormat(anime.format)],
    ['الحالة', getArabicStatus(anime.status)],
    ['الحلقات', anime.episodes && episodesLabel(anime.episodes)],
    ['مدة الحلقة', anime.duration && `${anime.duration} دقيقة`],
    [
      'الموسم',
      anime.season ? `${getArabicSeason(anime.season)} ${anime.seasonYear ?? ''}` : anime.seasonYear,
    ],
    ['الاستوديو', anime.studios.nodes[0]?.name],
  ].filter(([, value]) => value);

  return (
    <main>
      <div className="relative h-[35vh] md:h-[45vh]">
        <img
          src={anime.bannerImage ?? anime.coverImage.extraLarge ?? undefined}
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-background/30" />
      </div>

      <div className="container relative mx-auto -mt-28 px-4">
        <div className="flex flex-col gap-6 md:flex-row md:gap-10">
          <img
            src={anime.coverImage.extraLarge ?? undefined}
            alt={`غلاف ${title}`}
            className="aspect-[2/3] w-44 shrink-0 self-start rounded-lg border border-border bg-card object-cover md:w-60"
          />

          <div className="min-w-0 flex-1 md:pt-32">
            <h1 dir="auto" className="text-balance text-right text-3xl font-black leading-tight md:text-5xl">
              {title}
            </h1>
            {subtitle && (
              <p dir="auto" className="mt-2 text-right text-lg text-muted-foreground">
                {subtitle}
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {anime.genres.map((genre) => (
                <Link
                  key={genre}
                  href={`/categories?genre=${encodeURIComponent(genre)}`}
                  className="flex min-h-9 items-center rounded-full border border-border bg-card px-4 text-sm hover:border-primary"
                >
                  {getArabicGenre(genre)}
                </Link>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => toggleFavorite(anime)}
                aria-pressed={isFav}
                className={cn(BUTTON, 'gap-2', isFav && 'border border-border bg-card hover:bg-muted')}
              >
                <Heart className={cn('h-5 w-5', isFav && 'fill-destructive text-destructive')} />
                {isFav ? 'في المفضلة' : 'أضف للمفضلة'}
              </button>
              {telegram && (
                <a
                  href={telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-6 font-bold hover:border-primary"
                >
                  <Send className="h-4 w-4" />
                  تابعه في تيليجرام
                </a>
              )}
            </div>
          </div>
        </div>

        {next && (
          <p className="mt-8 rounded-lg border border-primary/50 bg-primary/15 p-4 font-bold">
            الحلقة {next.episode} تُعرض{' '}
            {formatDate(next.airingAt, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
        )}

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-6 sm:grid-cols-3 lg:grid-cols-7">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        {(platforms.length > 0 || episodes.length > 0) && (
          <Section title="شاهد الحلقات">
            <p className="-mt-3 mb-4 text-sm text-muted-foreground">
              روابط لمنصات رسمية، وتوفرها يختلف حسب دولتك.
            </p>
            <div className="flex flex-wrap gap-2">
              {platforms.map(({ label, url }) => (
                <a key={url} href={url} target="_blank" rel="noreferrer" className={BUTTON}>
                  {label}
                </a>
              ))}
            </div>
            {episodes.length > 0 && (
              <ul className="mt-5 grid max-h-96 gap-2 overflow-y-auto sm:grid-cols-2">
                {episodes.map(({ label, url }, i) => (
                  <li key={i}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      dir="auto"
                      className="flex min-h-11 items-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}

        {anime.description && (
          <Section title="القصة">
            <p dir="auto" className="max-w-3xl whitespace-pre-line leading-relaxed text-foreground/85">
              {plainDescription(anime.description)}
            </p>
          </Section>
        )}

        {anime.trailer?.site === 'youtube' && (
          <Section title="العرض الترويجي">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(anime.trailer.id)}`}
              title={`العرض الترويجي لـ ${title}`}
              className="aspect-video w-full max-w-3xl rounded-lg border border-border bg-black"
              loading="lazy"
              allowFullScreen
            />
          </Section>
        )}

        {anime.characters.nodes.length > 0 && (
          <Section title="الشخصيات">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {anime.characters.nodes.map((character) => (
                <li key={character.id} className="flex items-center gap-3">
                  <img
                    src={character.image.medium ?? undefined}
                    alt=""
                    loading="lazy"
                    className="h-16 w-12 shrink-0 rounded-md bg-muted object-cover"
                  />
                  <span dir="auto" className="text-sm font-bold">
                    {character.name.full}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {related.length > 0 && (
          <Section title="أجزاء وأعمال مرتبطة">
            <div className={GRID}>
              {related.map(({ node, relationType }) => (
                <AnimeCard
                  key={`${relationType}-${node.id}`}
                  anime={node}
                  note={relationType in RELATION_AR ? getArabicRelation(relationType) : 'عمل مرتبط'}
                />
              ))}
            </div>
          </Section>
        )}

        {similar.length > 0 && (
          <Section title="قد يعجبك أيضاً">
            <AnimeGrid items={similar} />
          </Section>
        )}
      </div>
    </main>
  );
}
