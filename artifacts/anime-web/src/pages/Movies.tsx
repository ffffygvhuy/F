import { useSearchParams } from 'wouter';
import { GENRES_AR, type AnimeSort } from '@workspace/anilist';
import { AnimeResults } from '@/components/AnimeResults';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cn } from '@/lib/utils';

const SORTS: [AnimeSort, string][] = [
  ['POPULARITY_DESC', 'الأشهر'],
  ['SCORE_DESC', 'الأعلى تقييماً'],
  ['START_DATE_DESC', 'الأحدث'],
];

export function Movies() {
  usePageTitle('أفلام الأنمي');
  const [params, setParams] = useSearchParams();
  const requested = params.get('genre') ?? '';
  const genre = requested in GENRES_AR ? requested : '';
  const sort = SORTS.find(([id]) => id === params.get('sort'))?.[0] ?? 'POPULARITY_DESC';

  return (
    <main className="container mx-auto px-4 pt-24">
      <h1 className="mb-6 text-3xl font-bold">أفلام الأنمي</h1>
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {SORTS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === sort}
            onClick={() => setParams(genre ? { sort: id, genre } : { sort: id }, { replace: true })}
            className={cn(
              'min-h-11 rounded-full border px-4 text-sm font-bold transition-colors',
              id === sort
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card hover:border-primary',
            )}
          >
            {label}
          </button>
        ))}
        <select
          value={genre}
          aria-label="التصنيف"
          onChange={(e) =>
            setParams(e.target.value ? { sort, genre: e.target.value } : { sort }, { replace: true })
          }
          className="h-11 rounded-lg border border-border bg-card px-3"
        >
          <option value="">كل التصنيفات</option>
          {Object.entries(GENRES_AR).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <AnimeResults filters={{ format: 'MOVIE', genre: genre || undefined, sort }} />
    </main>
  );
}
