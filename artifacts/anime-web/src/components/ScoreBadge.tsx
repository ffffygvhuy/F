import { cn } from '@/lib/utils';

export function ScoreBadge({ score, className }: { score: number | null; className?: string }) {
  if (!score) return null;
  const color = score >= 75 ? 'bg-green-700' : score >= 60 ? 'bg-amber-700' : 'bg-red-700';
  return (
    <span className={cn('text-xs font-bold px-2 py-0.5 rounded-sm text-white', color, className)}>
      {score}%
    </span>
  );
}
