import { useEffect, useRef } from 'react';
import type { AnimeFilters } from '@workspace/anilist';
import { useInfiniteAnime } from '@/hooks/useAniList';
import { cn } from '@/lib/utils';
import { AnimeGrid } from './AnimeGrid';
import { BUTTON, LoadError, Message } from './Message';

/** شبكة نتائج تكمل التحميل تلقائياً عند الاقتراب من نهايتها. */
export function AnimeResults({ filters }: { filters: AnimeFilters }) {
  const query = useInfiniteAnime(filters);
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = query;
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // بعد فشل صفحة ننتظر ضغطة المستخدم، حتى لا نكرر الطلب بلا توقف.
    if (!hasNextPage || isFetching || isFetchNextPageError || !sentinel.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry?.isIntersecting && void fetchNextPage(),
      { rootMargin: '600px' },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage]);

  if (query.isError && !query.data) return <LoadError onRetry={() => void query.refetch()} />;
  if (query.data?.length === 0) {
    return <Message title="لا توجد نتائج" text="جرّب كتابة الاسم بالإنجليزي، أو خفّف الفلاتر." />;
  }

  return (
    <div className={cn('transition-opacity', query.isPlaceholderData && 'opacity-50')}>
      <AnimeGrid items={query.data} skeletons={18} />
      {hasNextPage && (
        <div ref={sentinel} className="mt-10 text-center">
          <button type="button" onClick={() => void fetchNextPage()} disabled={isFetching} className={BUTTON}>
            {isFetching ? 'جاري التحميل…' : isFetchNextPageError ? 'إعادة المحاولة' : 'عرض المزيد'}
          </button>
        </div>
      )}
    </div>
  );
}
