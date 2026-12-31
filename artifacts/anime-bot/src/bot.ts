import { Bot, GrammyError, InlineKeyboard, InlineQueryResultBuilder, type Context } from 'grammy';
import {
  currentSeason,
  getArabicFormat,
  getArabicGenre,
  getArabicSeason,
  getDisplayTitle,
  GENRES_AR,
  resolveSearch,
  type AniListClient,
  type AnimeFilters,
} from '@workspace/anilist';
import { createCache } from './cache';
import type { Config } from './config';
import { MAX_FAVORITES, type Store } from './store';
import { dayRange } from './time';
import {
  charactersText,
  detailsCaption,
  detailsKeyboard,
  favoritesView,
  genresView,
  HELP_TEXT,
  homeView,
  listView,
  recommended,
  relatedView,
  scheduleView,
  storyText,
  truncate,
  watchView,
  type View,
} from './views';

const PER_PAGE = 8;
const MAX_QUERY_LENGTH = 100;

export const COMMANDS = [
  { command: 'search', description: 'ابحث عن أنمي' },
  { command: 'trending', description: 'الرائج الآن' },
  { command: 'top', description: 'الأعلى تقييماً' },
  { command: 'movies', description: 'مكتبة أفلام الأنمي' },
  { command: 'season', description: 'أنمي الموسم الحالي' },
  { command: 'today', description: 'حلقات اليوم' },
  { command: 'genres', description: 'التصنيفات' },
  { command: 'random', description: 'اقترح لي أنمي' },
  { command: 'favorites', description: 'مفضلتي والتنبيهات' },
  { command: 'help', description: 'المساعدة' },
];

type Deps = {
  config: Pick<Config, 'token' | 'siteUrl' | 'timeZone'>;
  anilist: AniListClient;
  store: Store;
  botConfig?: ConstructorParameters<typeof Bot>[1];
};

/** تيليجرام يعتبر التعديل بدون تغيير خطأ، ويحدث عند تكرار ضغط الزر. */
async function ignoreUnchanged(edit: Promise<unknown>) {
  try {
    await edit;
  } catch (error) {
    const unchanged =
      error instanceof GrammyError && error.description.includes('message is not modified');
    if (!unchanged) throw error;
  }
}

export function createBot({ config, anilist, store, botConfig }: Deps): Bot {
  const { siteUrl, timeZone } = config;
  const bot = new Bot(config.token, botConfig);
  const cached = createCache(5 * 60 * 1000);

  const list = (filters: AnimeFilters) =>
    cached(`list:${JSON.stringify(filters)}`, () => anilist.list(filters));
  const details = (id: number) => cached(`details:${id}`, () => anilist.details(id));

  /** يعدّل الرسالة عند ضغط زر، ويرسل رسالة جديدة عند كتابة أمر. */
  async function show(ctx: Context, view: View) {
    const options = {
      parse_mode: 'HTML',
      reply_markup: view.keyboard,
      link_preview_options: { is_disabled: true },
    } as const;
    if (!ctx.callbackQuery?.message) return void (await ctx.reply(view.text, options));
    // الرسائل التي فيها صورة لا يمكن تحويلها لنص.
    if (!('text' in ctx.callbackQuery.message)) return void (await ctx.reply(view.text, options));
    await ignoreUnchanged(ctx.editMessageText(view.text, options));
  }

  async function showList(
    ctx: Context,
    heading: string,
    filters: AnimeFilters,
    page: number,
    callback: (page: number) => string,
  ) {
    const { items, hasNextPage } = await list({ ...filters, page, perPage: PER_PAGE });
    if (!items.length) {
      const keyboard = new InlineKeyboard().text('🏠 القائمة', 'home');
      return show(ctx, { text: '😿 ما لقيت نتائج. جرّب كتابة الاسم بالإنجليزي.', keyboard });
    }
    await show(ctx, listView({ heading, items, page, perPage: PER_PAGE, hasNextPage, callback }));
  }

  const lists: Record<string, () => { heading: string; filters: AnimeFilters }> = {
    trend: () => ({ heading: '🔥 الرائج الآن', filters: { sort: 'TRENDING_DESC' } }),
    top: () => ({ heading: '🏆 الأعلى تقييماً', filters: { sort: 'SCORE_DESC' } }),
    movies: () => ({
      heading: '🎬 مكتبة أفلام الأنمي',
      filters: { format: 'MOVIE', sort: 'POPULARITY_DESC' },
    }),
    season: () => {
      const now = currentSeason();
      return {
        heading: `🌸 أنمي ${getArabicSeason(now.season)} ${now.seasonYear}`,
        filters: { ...now, sort: 'POPULARITY_DESC' },
      };
    },
  };

  async function showNamedList(ctx: Context, name: string, page = 1) {
    const { heading, filters } = lists[name]!();
    await showList(ctx, heading, filters, page, (p) => `l:${name}:${p}`);
  }

  async function search(ctx: Context, rawQuery: string, page = 1) {
    const query = truncate(rawQuery.trim().replace(/\s+/g, ' '), MAX_QUERY_LENGTH);
    await showList(ctx, `🔎 نتائج: ${query}`, { search: resolveSearch(query) }, page, (p) => `q:${p}:${query}`);
  }

  async function sendDetails(ctx: Context, id: number) {
    const anime = await details(id);
    if (!anime) return void (await ctx.reply('😿 ما لقيت هذا الأنمي.'));

    const caption = detailsCaption(anime, timeZone);
    const options = {
      parse_mode: 'HTML',
      reply_markup: detailsKeyboard(
        anime,
        !!ctx.from && store.isFavorite(ctx.from.id, id),
        siteUrl,
        ctx.chat?.type === 'private',
      ),
    } as const;
    const photo = anime.coverImage.extraLarge ?? anime.coverImage.large;
    if (photo) {
      try {
        return void (await ctx.replyWithPhoto(photo, { ...options, caption }));
      } catch (error) {
        // تيليجرام أحياناً يفشل في تحميل الصورة، فنكتفي بالنص.
        if (!(error instanceof GrammyError) || error.error_code !== 400) throw error;
      }
    }
    await ctx.reply(caption, options);
  }

  async function sendRandom(ctx: Context) {
    const page = 1 + Math.floor(Math.random() * 10);
    const { items } = await list({ sort: 'POPULARITY_DESC', page, perPage: 50 });
    const pick = items[Math.floor(Math.random() * items.length)];
    if (pick) await sendDetails(ctx, pick.id);
  }

  async function showDay(ctx: Context, dayOffset: number) {
    const { from, to } = dayRange(new Date(), timeZone, dayOffset);
    const items = await cached(`airing:${from}`, () => anilist.airing({ from, to }));
    await show(ctx, scheduleView(items, dayOffset, from, timeZone));
  }

  // نجيب على الزر مهما حصل، وإلا يبقى مؤشر التحميل ظاهراً عند المستخدم.
  bot.on('callback_query', async (ctx, next) => {
    let answered = false;
    const answer = ctx.answerCallbackQuery.bind(ctx);
    ctx.answerCallbackQuery = (...args) => {
      answered = true;
      return answer(...args);
    };
    try {
      await next();
    } finally {
      if (!answered) await answer().catch(() => {});
    }
  });

  bot.command('start', async (ctx) => {
    if (ctx.chat.type === 'private' && ctx.from && !store.get(ctx.from.id).reachable) {
      await store.update(ctx.from.id, { reachable: true });
    }
    // رابط من الموقع: t.me/<bot>?start=anime_123
    const deepLink = /^anime_(\d{1,9})$/.exec(ctx.match);
    if (deepLink) return sendDetails(ctx, Number(deepLink[1]));
    await show(ctx, homeView(siteUrl));
  });
  bot.command('help', (ctx) => ctx.reply(HELP_TEXT, { parse_mode: 'HTML' }));
  bot.command('search', async (ctx) => {
    if (!ctx.match.trim()) {
      return void (await ctx.reply('اكتب الاسم بعد الأمر، مثال:\n/search ون بيس'));
    }
    await search(ctx, ctx.match);
  });
  bot.command('trending', (ctx) => showNamedList(ctx, 'trend'));
  bot.command('top', (ctx) => showNamedList(ctx, 'top'));
  bot.command('movies', (ctx) => showNamedList(ctx, 'movies'));
  bot.command('season', (ctx) => showNamedList(ctx, 'season'));
  bot.command('today', (ctx) => showDay(ctx, 0));
  bot.command('genres', (ctx) => show(ctx, genresView()));
  bot.command('random', sendRandom);
  bot.command('favorites', async (ctx) => {
    if (ctx.from) await show(ctx, favoritesView(store.get(ctx.from.id), 1));
  });

  bot.callbackQuery('home', (ctx) => show(ctx, homeView(siteUrl)));
  bot.callbackQuery('genres', (ctx) => show(ctx, genresView()));
  bot.callbackQuery('random', sendRandom);
  bot.callbackQuery(/^l:(trend|top|season|movies):(\d+)$/, (ctx) =>
    showNamedList(ctx, ctx.match[1]!, Number(ctx.match[2])),
  );
  bot.callbackQuery(/^g:(.+):(\d+)$/, async (ctx) => {
    const genre = ctx.match[1]!;
    if (!(genre in GENRES_AR)) return;
    await showList(ctx, `🎭 ${getArabicGenre(genre)}`, { genre }, Number(ctx.match[2]), (p) => `g:${genre}:${p}`);
  });
  bot.callbackQuery(/^q:(\d+):(.+)$/s, (ctx) => search(ctx, ctx.match[2]!, Number(ctx.match[1])));
  bot.callbackQuery(/^day:([0-6])$/, (ctx) => showDay(ctx, Number(ctx.match[1])));
  bot.callbackQuery(/^a:(\d+)$/, (ctx) => sendDetails(ctx, Number(ctx.match[1])));

  bot.callbackQuery(/^w:(\d+):(\d+)$/, async (ctx) => {
    const anime = await details(Number(ctx.match[1]));
    if (anime) await show(ctx, watchView(anime, Number(ctx.match[2])));
  });

  bot.callbackQuery(/^(s|c|rel|rec):(\d+)$/, async (ctx) => {
    const anime = await details(Number(ctx.match[2]));
    if (!anime) return;
    const kind = ctx.match[1];
    if (kind === 's') await ctx.reply(storyText(anime), { parse_mode: 'HTML' });
    else if (kind === 'c') await ctx.reply(charactersText(anime), { parse_mode: 'HTML' });
    else {
      const items = recommended(anime);
      const view =
        kind === 'rel'
          ? relatedView(anime)
          : listView({
              heading: `✨ مشابه لـ ${getDisplayTitle(anime.title)}`,
              items,
              page: 1,
              perPage: items.length,
              hasNextPage: false,
              callback: () => 'home',
            });
      await ctx.reply(view.text, { parse_mode: 'HTML', reply_markup: view.keyboard });
    }
  });

  bot.callbackQuery(/^f:(\d+)$/, async (ctx) => {
    const id = Number(ctx.match[1]);
    const anime = await details(id);
    if (!anime) return;
    const result = await store.toggleFavorite(ctx.from.id, { id, title: getDisplayTitle(anime.title) });
    const user = store.get(ctx.from.id);
    const added = !user.notify
      ? '❤️ أضيف لمفضلتك.'
      : user.reachable
        ? '❤️ أضيف لمفضلتك، ويوصلك تنبيه مع كل حلقة جديدة.'
        : '❤️ أضيف لمفضلتك. افتح البوت بالخاص واضغط «ابدأ» حتى توصلك التنبيهات.';
    await ctx.answerCallbackQuery(
      {
        added,
        removed: '💔 أزيل من مفضلتك.',
        full: `وصلت الحد الأعلى (${MAX_FAVORITES}). احذف بعض المفضلة أولاً.`,
      }[result],
    );
    // في القروبات الزر مشترك بين الجميع، فلا نغيّر نصه حسب شخص واحد.
    if (result !== 'full' && ctx.chat?.type === 'private') {
      const reply_markup = detailsKeyboard(anime, result === 'added', siteUrl, true);
      await ignoreUnchanged(ctx.editMessageReplyMarkup({ reply_markup }));
    }
  });

  bot.callbackQuery(/^fav:(\d+)$/, (ctx) =>
    show(ctx, favoritesView(store.get(ctx.from.id), Number(ctx.match[1]))),
  );
  bot.callbackQuery(/^n:(\d+)$/, async (ctx) => {
    await store.update(ctx.from.id, { notify: !store.get(ctx.from.id).notify });
    await show(ctx, favoritesView(store.get(ctx.from.id), Number(ctx.match[1])));
  });

  bot.on('inline_query', async (ctx) => {
    const query = truncate(ctx.inlineQuery.query.trim(), MAX_QUERY_LENGTH);
    const { items } = await list({
      ...(query ? { search: resolveSearch(query) } : { sort: 'TRENDING_DESC' as const }),
      page: 1,
      perPage: 20,
    });
    const results = items.map((anime) =>
      InlineQueryResultBuilder.article(String(anime.id), getDisplayTitle(anime.title), {
        description: [getArabicFormat(anime.format), anime.seasonYear, anime.averageScore && `${anime.averageScore}%`]
          .filter(Boolean)
          .join(' • '),
        thumbnail_url: anime.coverImage.large ?? undefined,
        reply_markup: new InlineKeyboard().url(
          'التفاصيل في البوت',
          `https://t.me/${ctx.me.username}?start=anime_${anime.id}`,
        ),
      }).text(detailsCaption(anime, timeZone), {
        parse_mode: 'HTML',
        link_preview_options: anime.coverImage.extraLarge
          ? { url: anime.coverImage.extraLarge, show_above_text: true }
          : { is_disabled: true },
      }),
    );
    await ctx.answerInlineQuery(results, { cache_time: 300 });
  });

  bot.chatType('private').on('message:text', async (ctx) => {
    if (ctx.msg.text.startsWith('/')) return void (await ctx.reply(HELP_TEXT, { parse_mode: 'HTML' }));
    await search(ctx, ctx.msg.text);
  });

  bot.catch(async ({ ctx, error }) => {
    console.error(`خطأ في التحديث ${ctx.update.update_id}:`, error);
    // خطأ من تيليجرام نفسه (حظر، صلاحيات…) غالباً يمنع الرد أيضاً.
    if (error instanceof GrammyError || !ctx.chat) return;
    await ctx.reply('😿 تعذر جلب البيانات الآن. حاول بعد دقيقة.').catch(() => {});
  });

  return bot;
}

