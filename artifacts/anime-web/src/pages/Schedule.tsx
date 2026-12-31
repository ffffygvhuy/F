import { useMemo, useState } from 'react';
import { AnimeCard } from '@/components/AnimeCard';
import { AnimeGrid, GRID } from '@/components/AnimeGrid';
import { LoadError, Message } from '@/components/Message';
import { useAiring } from '@/hooks/useAniList';
import { usePageTitle } from '@/hooks/usePageTitle';
import { formatDate, formatTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

function upcomingDays() {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const day = (offset: number) =>
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset).getTime() / 1000;
    return { from: day(i), to: day(i + 1) };
  });
}

export function Schedule() {
  usePageTitle('مواعيد الحلقات');
  const days = useMemo(upcomingDays, []);
  const [selected, setSelected] = useState(0);
  const { data, isError, refetch } = useAiring(days[selected]!);

  return (
    <main className="container mx-auto px-4 pt-24">
      <h1 className="mb-2 text-3xl font-bold">مواعيد الحلقات</h1>
      <p className="mb-6 text-muted-foreground">الأوقات حسب توقيت جهازك.</p>

      <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2">
        {days.map((day, i) => (
          <button
            key={day.from}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className={cn(
              'min-h-11 shrink-0 rounded-lg border px-4 py-2 text-sm font-bold',
              i === selected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card hover:border-primary',
            )}
          >
            {i === 0 ? 'اليوم' : formatDate(day.from, { weekday: 'long', day: 'numeric' })}
          </button>
        ))}
      </div>

      {isError && !data ? (
        <LoadError onRetry={() => void refetch()} />
      ) : !data ? (
        <AnimeGrid />
      ) : data.length === 0 ? (
        <Message title="لا توجد حلقات في هذا اليوم" />
      ) : (
        <div className={GRID}>
          {data.map((item) => (
            <AnimeCard
              key={item.id}
              anime={item.media}
              note={`الحلقة ${item.episode} • ${formatTime(item.airingAt)}`}
            />
          ))}
        </div>
      )}
    </main>
  );
}
