export function SkeletonCard() {
  return (
    <div className="aspect-[2/3] w-full rounded-lg bg-card animate-pulse border border-border overflow-hidden relative">
      <div className="absolute inset-x-0 bottom-0 p-3 flex flex-col gap-2">
        <div className="h-4 bg-muted rounded w-3/4"></div>
        <div className="h-3 bg-muted rounded w-1/2"></div>
      </div>
    </div>
  )
}
