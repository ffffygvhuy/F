import type { AnimeDetails } from './types';

export type WatchLink = { label: string; url: string };

const isWebUrl = (url: string | null): url is string => /^https?:\/\//i.test(url ?? '');

/** المنصات الرسمية التي تعرض الأنمي. توفرها يختلف حسب الدولة. */
export function watchPlatforms(anime: Pick<AnimeDetails, 'externalLinks'>): WatchLink[] {
  const seen = new Set<string>();
  return (anime.externalLinks ?? []).flatMap(({ site, url, type, language, isDisabled }) => {
    if (type !== 'STREAMING' || isDisabled || !isWebUrl(url) || seen.has(url)) return [];
    seen.add(url);
    return [{ label: language ? `${site} (${language})` : site, url }];
  });
}

/** روابط الحلقات على المنصات الرسمية، من الأولى للأخيرة. */
export function watchEpisodes(anime: Pick<AnimeDetails, 'streamingEpisodes'>): WatchLink[] {
  const number = (label: string) => Number(/episode\s+(\d+(?:\.\d+)?)/i.exec(label)?.[1] ?? Infinity);
  return (anime.streamingEpisodes ?? [])
    .flatMap(({ title, url, site }) => (isWebUrl(url) ? [{ label: title || site || 'حلقة', url }] : []))
    .map((link) => ({ link, order: number(link.label) }))
    .sort((a, b) => (a.order === b.order ? 0 : a.order - b.order))
    .map(({ link }) => link);
}
