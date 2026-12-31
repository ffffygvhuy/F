import type { AnimeTitle } from './types';

/** الاسم الإنجليزي أولاً لأنه المقروء للقارئ العربي، ثم الروماجي ثم الياباني. */
export function getDisplayTitle(title: AnimeTitle): string {
  return title.english || title.romaji || title.native || 'بدون عنوان';
}

export function getSubtitle(title: AnimeTitle): string {
  const main = getDisplayTitle(title);
  return [title.romaji, title.native].find((t) => t && t !== main) ?? '';
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
};

function codePoint(code: number, fallback: string): string {
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : fallback;
}

/** يحوّل وصف AniList (فيه وسوم HTML) إلى نص عادي؛ الناتج ما زال يحتاج هروب عند وضعه في HTML. */
export function plainDescription(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
      if (/^#x/i.test(body)) return codePoint(parseInt(body.slice(2), 16), match);
      if (body.startsWith('#')) return codePoint(Number(body.slice(1)), match);
      return ENTITIES[body.toLowerCase()] ?? match;
    })
    .replace(/~!|!~/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function trailerUrl(trailer: { id: string; site: string } | null | undefined): string | null {
  if (!trailer?.id) return null;
  const id = encodeURIComponent(trailer.id);
  if (trailer.site === 'youtube') return `https://www.youtube.com/watch?v=${id}`;
  if (trailer.site === 'dailymotion') return `https://www.dailymotion.com/video/${id}`;
  return null;
}
