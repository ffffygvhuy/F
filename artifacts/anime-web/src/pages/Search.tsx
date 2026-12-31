import { useEffect, useMemo, useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { useSearchParams } from 'wouter';
import {
  FORMAT_AR,
  GENRES_AR,
  resolveSearch,
  SEASON_AR,
  STATUS_AR,
  type AnimeFilters,
  type AnimeSeason,
  type AnimeSort,
} from '@workspace/anilist';
import { AnimeResults } from '@/components/AnimeResults';
import { useDebounce } from '@/hooks/useDebounce';
import { usePageTitle } from '@/hooks/usePageTitle';

const SORTS: Record<string, string> = {
  POPULARITY_DESC: 'الأكثر شعبية',
  TRENDING_DESC: 'الرائج الآن',
  SCORE_DESC: 'الأعلى تقييماً',
  START_DATE_DESC: 'الأحدث',
};

const nextYear = new Date().getFullYear() + 1;
const YEARS = Object.fromEntries(
  Array.from({ length: nextYear - 1969 }, (_, i) => [`y${nextYear - i}`, String(nextYear - i)]),
);

/** القيم تأتي من الرابط، فنتجاهل غير المعروف منها بدل إرساله للخادم. */
const known = (options: Record<string, string>, value: string | null) =>
  value && value in options ? value : undefined;

export function Search() {
  usePageTitle('البحث');
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(urlQuery);
  const debounced = useDebounce(query.trim(), 500);

  const setParam = (key: string, value: string) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  useEffect(() => {
    if (debounced !== urlQuery) setParam('q', debounced);
    // نكتب في الرابط فقط عندما يتوقف المستخدم عن الكتابة.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const genre = known(GENRES_AR, params.get('genre'));
  const format = known(FORMAT_AR, params.get('format'));
  const status = known(STATUS_AR, params.get('status'));
  const season = known(SEASON_AR, params.get('season')) as AnimeSeason | undefined;
  const year = known(YEARS, `y${params.get('year')}`)?.slice(1);
  const sort = known(SORTS, params.get('sort')) as AnimeSort | undefined;

  const filters = useMemo<AnimeFilters>(
    () => ({
      search: resolveSearch(debounced) || undefined,
      genre,
      format,
      status,
      season,
      seasonYear: year ? Number(year) : undefined,
      sort,
    }),
    [debounced, genre, format, status, season, year, sort],
  );

  const selects = [
    { key: 'genre', label: 'التصنيف', value: genre, options: Object.entries(GENRES_AR) },
    { key: 'format', label: 'النوع', value: format, options: Object.entries(FORMAT_AR) },
    { key: 'status', label: 'الحالة', value: status, options: Object.entries(STATUS_AR) },
    { key: 'season', label: 'الموسم', value: season, options: Object.entries(SEASON_AR) },
    { key: 'year', label: 'السنة', value: year, options: Object.values(YEARS).map((y) => [y, y]) },
    { key: 'sort', label: 'الترتيب', value: sort, options: Object.entries(SORTS) },
  ];
  const hasFilters = selects.some((s) => s.value);

  return (
    <main className="container mx-auto px-4 pt-24">
      <h1 className="mb-6 text-3xl font-bold">البحث عن أنمي</h1>

      <div className="relative">
        <SearchIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ون بيس، Naruto، هجوم العمالقة…"
          aria-label="اسم الأنمي"
          className="h-14 w-full rounded-xl border-2 border-border bg-card px-12 text-lg outline-none focus:border-primary"
          data-testid="input-search"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="مسح البحث"
            className="absolute left-1.5 top-1.5 grid h-11 w-11 place-items-center text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mb-8 mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {selects.map(({ key, label, value, options }) => (
          <label key={key} className="text-xs text-muted-foreground">
            {label}
            <select
              value={value ?? ''}
              onChange={(e) => setParam(key, e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-border bg-card px-3 text-base text-foreground"
            >
              <option value="">{key === 'sort' ? 'تلقائي' : 'الكل'}</option>
              {options.map(([id, text]) => (
                <option key={id} value={id}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => setParams(debounced ? { q: debounced } : {}, { replace: true })}
          className="mb-6 min-h-11 text-sm font-bold text-violet-300 hover:underline"
        >
          إزالة الفلاتر
        </button>
      )}

      <AnimeResults filters={filters} />
    </main>
  );
}
