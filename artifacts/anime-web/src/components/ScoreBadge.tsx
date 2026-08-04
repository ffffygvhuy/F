import { cn } from "@/lib/utils";

export function ScoreBadge({ score, className }: { score: number | null; className?: string }) {
  if (!score) return null;
  const color = score >= 75 ? "bg-green-500" : score >= 60 ? "bg-yellow-500" : "bg-red-500";
  return (
    <span className={cn("text-xs font-bold px-2 py-0.5 rounded-sm text-white", color, className)}>
      {score}%
    </span>
  );
}
