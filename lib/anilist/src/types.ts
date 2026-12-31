export type AnimeTitle = {
  romaji: string | null;
  english: string | null;
  native: string | null;
};

export type AnimeImage = {
  large: string | null;
  extraLarge: string | null;
};

export type NextEpisode = { airingAt: number; episode: number };

/** الحقول المشتركة في كل القوائم والبطاقات. */
export type Anime = {
  id: number;
  title: AnimeTitle;
  coverImage: AnimeImage;
  bannerImage?: string | null;
  format?: string | null;
  episodes: number | null;
  status: string | null;
  seasonYear: number | null;
  genres: string[];
  averageScore: number | null;
  isAdult?: boolean;
  nextAiringEpisode?: NextEpisode | null;
  description?: string | null;
};

export type AnimeCharacter = {
  id: number;
  name: { full: string };
  image: { medium: string | null };
};

export type AnimeRelation = {
  relationType: string;
  node: Anime & { type: string };
};

export type AnimeDetails = Anime & {
  duration: number | null;
  season: string | null;
  popularity: number | null;
  siteUrl: string;
  studios: { nodes: { name: string }[] };
  characters: { nodes: AnimeCharacter[] };
  trailer: { id: string; site: string } | null;
  relations: { edges: AnimeRelation[] };
  recommendations: { nodes: { mediaRecommendation: Anime | null }[] };
};

export type AiringItem = {
  id: number;
  airingAt: number;
  episode: number;
  media: Anime;
};

export type AnimePageResult = { items: Anime[]; page: number; hasNextPage: boolean };

export type AnimeSort =
  | 'TRENDING_DESC'
  | 'POPULARITY_DESC'
  | 'SCORE_DESC'
  | 'START_DATE_DESC'
  | 'SEARCH_MATCH';

export type AnimeSeason = 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';

export type AnimeFilters = {
  search?: string;
  genre?: string;
  status?: string;
  format?: string;
  season?: AnimeSeason;
  seasonYear?: number;
  sort?: AnimeSort;
  page?: number;
  perPage?: number;
};
