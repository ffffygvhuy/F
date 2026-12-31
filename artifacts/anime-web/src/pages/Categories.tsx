import { useSearchParams } from 'wouter';
import { GENRES_AR } from '@workspace/anilist';
import { AnimeResults } from '@/components/AnimeResults';
import { usePageTitle } from '@/hooks/usePageTitle';
import { cn } from '@/lib/utils';

export function Categories() {
  const [params, setParams] = useSearchParams();
  const requested = params.get('genre') ?? '';
  const selected = requested in GENRES_AR ? requested : 'Action';
  usePageTitle(`أنمي ${GENRES_AR[selected]}`);

  return (
    <main className="container mx-auto px-4 pt-24">
      <h1 className="mb-6 text-3xl font-bold">التصنيفات</h1>
      <div className="mb-10 flex flex-wrap gap-2">
        {Object.entries(GENRES_AR).map(([genre, label]) => (
          <button
            key={genre}
            type="button"
            aria-pressed={genre === selected}
            onClick={() => setParams({ genre }, { replace: true })}
            className={cn(
              'min-h-11 rounded-full border px-4 text-sm font-bold transition-colors',
              genre === selected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card hover:border-primary',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <AnimeResults filters={{ genre: selected, sort: 'POPULARITY_DESC' }} />
    </main>
  );
}
