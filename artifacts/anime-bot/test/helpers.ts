import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createAniListClient } from '@workspace/anilist';
import type { Update } from 'grammy/types';
import { createBot } from '../src/bot';
import { Store } from '../src/store';

export const card = (id: number, extra: object = {}) => ({
  id,
  title: { romaji: `Romaji ${id}`, english: `Anime <${id}>`, native: `アニメ${id}` },
  coverImage: { large: 'https://img.test/l.jpg', extraLarge: 'https://img.test/xl.jpg' },
  bannerImage: null,
  format: 'TV',
  episodes: 12,
  status: 'RELEASING',
  seasonYear: 2026,
  genres: ['Action', 'Slice of Life'],
  averageScore: 88,
  isAdult: false,
  nextAiringEpisode: { airingAt: 1798750800, episode: 5 },
  description: 'Story &amp; <br><b>more</b>',
  ...extra,
});

export const fullCard = (id: number, extra: object = {}) => ({
  ...card(id),
  type: 'ANIME',
  duration: 24,
  season: 'FALL',
  popularity: 1,
  siteUrl: `https://anilist.co/anime/${id}`,
  studios: { nodes: [{ name: 'MAPPA' }] },
  characters: { nodes: [{ id: 1, name: { full: 'Luffy' }, image: { medium: null } }] },
  externalLinks: [
    { id: 1, site: 'Crunchyroll', url: 'https://cr.test/x', type: 'STREAMING', language: null, isDisabled: false },
    { id: 2, site: 'Twitter', url: 'https://tw.test', type: 'SOCIAL', language: null, isDisabled: false },
    { id: 3, site: 'Bad', url: 'javascript:alert(1)', type: 'STREAMING', language: null, isDisabled: false },
  ],
  // AniList يرجعها من الأحدث للأقدم.
  streamingEpisodes: Array.from({ length: 12 }, (_, i) => ({
    title: `Episode ${12 - i} - T`,
    url: `https://cr.test/${12 - i}`,
    site: 'Crunchyroll',
  })),
  trailer: { id: 'abc', site: 'youtube' },
  relations: { edges: [{ relationType: 'SEQUEL', node: { ...card(id + 1), type: 'ANIME' } }] },
  recommendations: { nodes: [{ mediaRecommendation: card(id + 2) }, { mediaRecommendation: null }] },
  ...extra,
});

export type AniListRequest = { query: string; variables: Record<string, any> };

export async function setup(options: { anilistStatus?: number; items?: object[]; airing?: object[] } = {}) {
  const requests: AniListRequest[] = [];
  const anilist = createAniListClient({
    sleep: async () => {},
    fetch: (async (_url: unknown, init: RequestInit) => {
      const request = JSON.parse(String(init.body)) as AniListRequest;
      requests.push(request);
      if (options.anilistStatus) return new Response('{}', { status: options.anilistStatus });
      const data = request.query.includes('airingSchedules')
        ? { Page: { pageInfo: { hasNextPage: false }, airingSchedules: options.airing ?? [] } }
        : request.query.includes('Media(')
          ? { Media: fullCard(request.variables.id) }
          : {
              Page: {
                pageInfo: { currentPage: 1, hasNextPage: true },
                media: options.items ?? Array.from({ length: request.variables.perPage }, (_, i) => card(i + 1)),
              },
            };
      return Response.json({ data });
    }) as typeof fetch,
  });

  const file = path.join(await mkdtemp(path.join(tmpdir(), 'anime-bot-')), 'users.json');
  const store = await Store.open(file);
  const bot = createBot({
    config: { token: '1:test', siteUrl: 'https://anime.test', timeZone: 'Asia/Riyadh' },
    anilist,
    store,
    botConfig: {
      botInfo: { id: 1, is_bot: true, first_name: 'b', username: 'anime_test_bot' } as never,
    },
  });

  const calls: { method: string; payload: any }[] = [];
  const failures = new Map<string, { error_code: number; description: string }>();
  bot.api.config.use(async (_prev, method, payload) => {
    calls.push({ method, payload });
    const failure = failures.get(method);
    return (failure ? { ok: false, ...failure } : { ok: true, result: true }) as never;
  });

  let updateId = 1;
  const from = { id: 7, is_bot: false, first_name: 'U' };
  const chat = (type: string) => ({ id: type === 'private' ? 7 : -100, type, title: 'g' });
  const send = async (update: object) => {
    calls.length = 0;
    const full = { update_id: updateId++, ...update } as Update;
    try {
      await bot.handleUpdate(full);
    } catch (error) {
      // نفس ما يفعله bot.start(): الأخطاء تذهب إلى bot.catch
      await bot.errorHandler(error as never);
    }
    return calls;
  };
  const text = (value: string, type = 'private') => {
    const command = /^\/\S+/.exec(value)?.[0];
    return send({
      message: {
        message_id: 1,
        date: 1,
        chat: chat(type),
        from,
        text: value,
        entities: command ? [{ type: 'bot_command', offset: 0, length: command.length }] : undefined,
      },
    });
  };
  const press = (data: string, type = 'private', photo = false) =>
    send({
      callback_query: {
        id: '1',
        from,
        chat_instance: '1',
        data,
        message: { message_id: 1, date: 1, chat: chat(type), ...(photo ? { photo: [] } : { text: 'x' }) },
      },
    });
  return { bot, store, file, anilist, requests, calls, failures, send, text, press };
}

export const buttons = (payload: any): { text: string; callback_data?: string; url?: string; web_app?: { url: string } }[] =>
  payload.reply_markup.inline_keyboard.flat();
