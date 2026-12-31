import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { createAniListClient, type AnimeFilters } from '@workspace/anilist';

const anilist = createAniListClient();

export function useAnimeList(filters: AnimeFilters) {
  return useQuery({
    queryKey: ['anime', 'list', filters],
    queryFn: async ({ signal }) => (await anilist.list(filters, signal)).items,
  });
}

export function useInfiniteAnime(filters: AnimeFilters) {
  return useInfiniteQuery({
    queryKey: ['anime', 'infinite', filters],
    queryFn: ({ pageParam, signal }) =>
      anilist.list({ ...filters, page: pageParam, perPage: 30 }, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasNextPage ? last.page + 1 : undefined),
    // AniList قد يكرر نفس الأنمي بين صفحتين إذا تغير الترتيب أثناء التصفح.
    select: (data) => [
      ...new Map(data.pages.flatMap((p) => p.items).map((anime) => [anime.id, anime])).values(),
    ],
    placeholderData: keepPreviousData,
  });
}

export function useAnimeDetails(id: number) {
  return useQuery({
    queryKey: ['anime', 'details', id],
    queryFn: ({ signal }) => anilist.details(id, signal),
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useAiring(range: { from: number; to: number }) {
  return useQuery({
    queryKey: ['anime', 'airing', range.from, range.to],
    queryFn: ({ signal }) => anilist.airing(range, signal),
  });
}
