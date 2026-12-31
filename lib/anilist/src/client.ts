import type { AiringItem, AnimeDetails, AnimeFilters, AnimePageResult, AnimeSeason } from './types';

const DEFAULT_URL = 'https://graphql.anilist.co';
const MAX_RETRY_WAIT_SECONDS = 10;

export class AniListError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AniListError';
  }
}

const CARD_FIELDS = `
  id title { romaji english native } coverImage { large extraLarge } bannerImage
  format episodes status seasonYear genres averageScore isAdult
  nextAiringEpisode { airingAt episode }
`;

const LIST_QUERY = `query (
  $page: Int, $perPage: Int, $search: String, $genre: String, $status: MediaStatus,
  $format: MediaFormat, $season: MediaSeason, $seasonYear: Int, $sort: [MediaSort]
) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { currentPage hasNextPage }
    media(
      type: ANIME, isAdult: false, search: $search, genre: $genre, status: $status,
      format: $format, season: $season, seasonYear: $seasonYear, sort: $sort
    ) { ${CARD_FIELDS} description(asHtml: false) }
  }
}`;

const DETAILS_QUERY = `query ($id: Int) {
  Media(id: $id, type: ANIME) {
    ${CARD_FIELDS}
    description(asHtml: false) duration season popularity siteUrl
    studios(isMain: true) { nodes { name } }
    characters(sort: [ROLE, RELEVANCE], perPage: 12) { nodes { id name { full } image { medium } } }
    trailer { id site }
    externalLinks { id site url type language isDisabled }
    streamingEpisodes { title url site }
    relations { edges { relationType node { type ${CARD_FIELDS} } } }
    recommendations(sort: RATING_DESC, perPage: 10) {
      nodes { mediaRecommendation { ${CARD_FIELDS} } }
    }
  }
}`;

const AIRING_QUERY = `query ($page: Int, $from: Int, $to: Int, $ids: [Int]) {
  Page(page: $page, perPage: 50) {
    pageInfo { hasNextPage }
    airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, mediaId_in: $ids, sort: TIME) {
      id airingAt episode media { ${CARD_FIELDS} }
    }
  }
}`;

export type AniListClientOptions = {
  url?: string;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
};

export function createAniListClient(options: AniListClientOptions = {}) {
  const url = options.url ?? DEFAULT_URL;
  const doFetch: typeof fetch = options.fetch ?? ((...args) => fetch(...args));
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

  async function request<T>(query: string, variables: object, signal?: AbortSignal): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      const response = await doFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        // JSON.stringify يحذف القيم undefined، وAniList يعامل null كفلتر فعلي.
        body: JSON.stringify({ query, variables }),
        signal,
      });

      // تجاوز حد الطلبات: ننتظر مرة واحدة إذا كانت المدة معقولة.
      if (response.status === 429 && attempt === 0) {
        const wait = Number(response.headers.get('Retry-After') ?? 2);
        if (wait <= MAX_RETRY_WAIT_SECONDS) {
          await sleep(wait * 1000);
          continue;
        }
      }

      const json = (await response.json().catch(() => null)) as {
        data?: T;
        errors?: { message: string }[];
      } | null;
      if (!response.ok || json?.errors?.length || !json?.data) {
        throw new AniListError(
          json?.errors?.[0]?.message ?? `AniList request failed (${response.status})`,
          response.status,
        );
      }
      return json.data;
    }
  }

  return {
    async list(filters: AnimeFilters = {}, signal?: AbortSignal): Promise<AnimePageResult> {
      const { page = 1, perPage = 20, sort, search, ...rest } = filters;
      const data = await request<{
        Page: { pageInfo: { currentPage: number; hasNextPage: boolean }; media: AnimePageResult['items'] };
      }>(
        LIST_QUERY,
        {
          ...rest,
          search: search || undefined,
          page,
          perPage,
          sort: [sort ?? (search ? 'SEARCH_MATCH' : 'POPULARITY_DESC')],
        },
        signal,
      );
      return { items: data.Page.media, page, hasNextPage: data.Page.pageInfo.hasNextPage };
    },

    async details(id: number, signal?: AbortSignal): Promise<AnimeDetails | null> {
      try {
        const data = await request<{ Media: AnimeDetails }>(DETAILS_QUERY, { id }, signal);
        return data.Media.isAdult ? null : data.Media;
      } catch (error) {
        if (error instanceof AniListError && error.status === 404) return null;
        throw error;
      }
    },

    /** الحلقات المعروضة في الفترة [from, to) بالثواني. */
    async airing(
      range: { from: number; to: number; ids?: number[] },
      signal?: AbortSignal,
    ): Promise<AiringItem[]> {
      const items: AiringItem[] = [];
      for (let page = 1; page <= 10; page++) {
        const data = await request<{
          Page: { pageInfo: { hasNextPage: boolean }; airingSchedules: AiringItem[] };
        }>(AIRING_QUERY, { page, from: range.from - 1, to: range.to, ids: range.ids }, signal);
        items.push(...data.Page.airingSchedules);
        if (!data.Page.pageInfo.hasNextPage) break;
      }
      return items.filter((item) => item.media && !item.media.isAdult);
    },
  };
}

export type AniListClient = ReturnType<typeof createAniListClient>;

export function currentSeason(date = new Date()): { season: AnimeSeason; seasonYear: number } {
  const seasons: AnimeSeason[] = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
  return { season: seasons[Math.floor(date.getMonth() / 3)]!, seasonYear: date.getFullYear() };
}
