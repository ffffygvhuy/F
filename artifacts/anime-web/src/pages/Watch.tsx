import { useState } from 'react';
import { Link, useParams } from 'wouter';
import { getDisplayTitle, watchEpisodes, watchPlatforms, type AnimeDetails } from '@workspace/anilist';
import { BUTTON, LoadError, Message } from '@/components/Message';
import { useAnimeDetails } from '@/hooks/useAniList';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cn } from '@/lib/utils';

/** صفحة الحلقات: تفتح من الموقع، ومن زر "ابدأ المشاهدة" داخل تيليجرام. */
export function Watch() {
  const id = Number(useParams<{ id: string }>().id);
  const { data: anime, isError, refetch } = useAnimeDetails(id);
  const invalidId = !Number.isInteger(id) || id <= 0;
  usePageTitle(anime ? `مشاهدة ${getDisplayTitle(anime.title)}` : undefined);

  return (
    <main className="container mx-auto max-w-3xl px-4 pt-24">
      {isError && !anime ? (
        <LoadError onRetry={() => void refetch()} />
      ) : invalidId || anime === null ? (
        <Message title="هذا الأنمي غير موجود" />
      ) : anime ? (
        <Episodes key={anime.id} anime={anime} />
      ) : (
        <div className="h-28 animate-pulse rounded-lg bg-card" aria-busy="true" />
      )}
    </main>
  );
}

function Episodes({ anime }: { anime: AnimeDetails }) {
  const episodes = watchEpisodes(anime);
  const platforms = watchPlatforms(anime);
  const [selected, setSelected] = useState(0);
  const current = episodes[selected];
  const title = getDisplayTitle(anime.title);

  return (
    <>
      <header className="flex items-center gap-4">
        <img
          src={anime.coverImage.large ?? undefined}
          alt=""
          className="h-28 w-20 shrink-0 rounded-lg bg-card object-cover"
        />
        <div className="min-w-0">
          <h1 dir="auto" className="text-right text-2xl font-black leading-tight">
            {title}
          </h1>
          {episodes.length > 0 && (
            <p className="mt-1 text-muted-foreground">الحلقات المتوفرة: {episodes.length}</p>
          )}
          <Link href={`/anime/${anime.id}`} className="inline-block py-2 text-sm font-bold text-violet-300 hover:underline">
            تفاصيل الأنمي
          </Link>
        </div>
      </header>

      {current && (
        <>
          <section
            aria-live="polite"
            className="sticky top-16 z-10 mt-6 rounded-lg border border-border bg-card p-4"
          >
            <p dir="auto" className="mb-3 line-clamp-2 text-right font-bold">
              {current.label}
            </p>
            <a href={current.url} target="_blank" rel="noreferrer" className={BUTTON}>
              شاهد على {current.site}
            </a>
          </section>

          <h2 className="mb-3 mt-8 text-xl font-bold">اختر الحلقة</h2>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
            {episodes.map((episode, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === selected}
                aria-label={episode.label}
                onClick={() => setSelected(i)}
                className={cn(
                  'min-h-12 rounded-lg border font-bold transition-colors',
                  i === selected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:border-primary',
                )}
              >
                {episode.number ?? 'خاصة'}
              </button>
            ))}
          </div>
        </>
      )}

      {platforms.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-xl font-bold">{current ? 'منصات أخرى' : 'اختر المنصة'}</h2>
          <div className="flex flex-wrap gap-2">
            {platforms.map(({ label, url }) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 font-bold hover:border-primary"
              >
                {label}
              </a>
            ))}
          </div>
        </section>
      )}

      {current || platforms.length > 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">روابط لمنصات رسمية، وتوفرها يختلف حسب دولتك.</p>
      ) : (
        <Message title="لا توجد منصة رسمية معروفة لهذا الأنمي حالياً" />
      )}
    </>
  );
}
