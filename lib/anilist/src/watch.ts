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

/** number يكون null للحلقات الخاصة التي ليس لها رقم. */
export type WatchEpisode = WatchLink & { number: string | null; site: string };

/** روابط الحلقات على المنصات الرسمية، من الأولى للأخيرة. */
export function watchEpisodes(anime: Pick<AnimeDetails, 'streamingEpisodes'>): WatchEpisode[] {
  const order = (episode: WatchEpisode) => (episode.number === null ? Infinity : Number(episode.number));
  return (anime.streamingEpisodes ?? [])
    .flatMap(({ title, url, site }) => {
      if (!isWebUrl(url)) return [];
      const number = /episode\s+(\d+(?:\.\d+)?)/i.exec(title ?? '')?.[1] ?? null;
      return [{ label: title || site || 'حلقة', url, site: site || 'المنصة', number }];
    })
    .sort((a, b) => (order(a) === order(b) ? 0 : order(a) - order(b)));
}
