import { useQuery } from '@tanstack/react-query';

const ANILIST_API_URL = 'https://graphql.anilist.co';

export type AnimeTitle = {
  romaji: string;
  english: string;
  native: string;
};

export type AnimeImage = {
  large: string;
  extraLarge: string;
  medium?: string;
};

export type Anime = {
  id: number;
  title: AnimeTitle;
  coverImage: AnimeImage;
  bannerImage?: string;
  episodes: number | null;
  status: string;
  seasonYear: number | null;
  genres: string[];
  averageScore: number | null;
  popularity?: number;
  description?: string;
  studios?: { nodes: { name: string }[] };
  characters?: { nodes: { name: { full: string }; image: { medium: string } }[] };
  trailer?: { id: string; site: string };
};

export type AniListResponse<T> = {
  data: T;
};

async function fetchAniList(query: string, variables: any = {}) {
  const response = await fetch(ANILIST_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch from AniList');
  }

  const json = await response.json();
  if (json.errors) {
    throw new Error(json.errors[0].message);
  }

  return json.data;
}

const TRENDING_QUERY = `query {
  Page(perPage: 20) {
    media(sort: TRENDING_DESC, type: ANIME, status_in: [RELEASING, FINISHED]) {
      id title { romaji english native } coverImage { large extraLarge } bannerImage
      episodes status seasonYear genres averageScore popularity description
    }
  }
}`;

const POPULAR_QUERY = `query {
  Page(perPage: 20) {
    media(sort: POPULARITY_DESC, type: ANIME) {
      id title { romaji english native } coverImage { large extraLarge } bannerImage
      episodes status seasonYear genres averageScore popularity
    }
  }
}`;

const SEARCH_QUERY = `query ($search: String!) {
  Page(perPage: 20) {
    media(search: $search, type: ANIME, sort: SEARCH_MATCH) {
      id title { romaji english native } coverImage { large extraLarge }
      episodes status seasonYear genres averageScore
    }
  }
}`;

const ANIME_QUERY = `query ($id: Int!) {
  Media(id: $id, type: ANIME) {
    id title { romaji english native } coverImage { large extraLarge } bannerImage
    episodes status seasonYear genres averageScore popularity description
    studios { nodes { name } }
    characters(sort: ROLE, perPage: 6) { nodes { name { full } image { medium } } }
    trailer { id site }
  }
}`;

const GENRE_QUERY = `query ($genre: String!) {
  Page(perPage: 30) {
    media(genre: $genre, type: ANIME, sort: POPULARITY_DESC) {
      id title { romaji english native } coverImage { large }
      episodes status seasonYear averageScore
    }
  }
}`;

export function useTrendingAnime() {
  return useQuery({
    queryKey: ['anime', 'trending'],
    queryFn: async () => {
      const data = await fetchAniList(TRENDING_QUERY);
      return data.Page.media as Anime[];
    },
  });
}

export function usePopularAnime() {
  return useQuery({
    queryKey: ['anime', 'popular'],
    queryFn: async () => {
      const data = await fetchAniList(POPULAR_QUERY);
      return data.Page.media as Anime[];
    },
  });
}

export function useSearchAnime(searchQuery: string) {
  return useQuery({
    queryKey: ['anime', 'search', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      const data = await fetchAniList(SEARCH_QUERY, { search: searchQuery });
      return data.Page.media as Anime[];
    },
    enabled: searchQuery.length > 0,
  });
}

export function useAnimeDetails(id: number) {
  return useQuery({
    queryKey: ['anime', 'details', id],
    queryFn: async () => {
      const data = await fetchAniList(ANIME_QUERY, { id });
      return data.Media as Anime;
    },
    enabled: !!id,
  });
}

export function useAnimeByGenre(genre: string) {
  return useQuery({
    queryKey: ['anime', 'genre', genre],
    queryFn: async () => {
      const data = await fetchAniList(GENRE_QUERY, { genre });
      return data.Page.media as Anime[];
    },
    enabled: !!genre,
  });
}

// Utility to get the best title
export function getDisplayTitle(title: AnimeTitle) {
  return title.native || title.english || title.romaji;
}

export function getSubtitle(title: AnimeTitle) {
  if (title.native) {
    return title.english || title.romaji;
  }
  return title.romaji !== title.english ? title.romaji : '';
}
