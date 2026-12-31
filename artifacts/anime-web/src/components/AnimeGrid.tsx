import type { Anime } from '@workspace/anilist';
import { AnimeCard } from './AnimeCard';
import { SkeletonCard } from './SkeletonCard';

export const GRID =
  'grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 sm:gap-x-6';

export function AnimeGrid({ items, skeletons = 12 }: { items?: Anime[]; skeletons?: number }) {
  return (
    <div className={GRID} aria-busy={!items}>
      {items
        ? items.map((anime) => <AnimeCard key={anime.id} anime={anime} />)
        : Array.from({ length: skeletons }, (_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}
