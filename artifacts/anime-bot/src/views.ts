import { InlineKeyboard } from 'grammy';
import {
  episodesLabel,
  getArabicFormat,
  getArabicGenre,
  getArabicRelation,
  getArabicSeason,
  getArabicStatus,
  getDisplayTitle,
  getSubtitle,
  GENRES_AR,
  plainDescription,
  trailerUrl,
  watchEpisodes,
  watchPlatforms,
  type AiringItem,
  type Anime,
  type AnimeDetails,
} from '@workspace/anilist';
import type { UserData } from './store';

export const MAX_CALLBACK_BYTES = 64;
const FAVORITES_PER_PAGE = 10;
const EPISODES_PER_PAGE = 10;
/** يثبّت اتجاه السطر من اليمين حتى لو بدأ باسم إنجليزي. */
const RLM = '\u200F';

export type View = { text: string; keyboard: InlineKeyboard };

export const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function truncate(text: string, max: number): string {
  const chars = [...text];
  return chars.length <= max ? text : `${chars.slice(0, max - 1).join('').trimEnd()}…`;
}

const bold = (text: string) => `<b>${escapeHtml(text)}</b>`;
const score = (anime: Anime) => (anime.averageScore ? `⭐ ${anime.averageScore}%` : null);
const joinFacts = (facts: (string | number | null | undefined | false)[]) =>
  facts.filter(Boolean).join(' • ');

export function formatTime(seconds: number, timeZone: string): string {
  return new Intl.DateTimeFormat('ar-u-nu-latn', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
  }).format(seconds * 1000);
}

export function formatDay(seconds: number, timeZone: string): string {
  return new Intl.DateTimeFormat('ar-u-nu-latn-ca-gregory', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(seconds * 1000);
}

export function homeView(siteUrl: string | null): View {
  const keyboard = new InlineKeyboard()
    .text('🔥 الرائج', 'l:trend:1')
    .text('🏆 الأعلى تقييماً', 'l:top:1')
    .row()
    .text('🌸 أنمي الموسم', 'l:season:1')
    .text('📅 حلقات اليوم', 'day:0')
    .row()
    .text('🎬 أفلام الأنمي', 'l:movies:1')
    .text('🎭 التصنيفات', 'genres')
    .row()
    .text('🎲 اقترح لي', 'random')
    .text('❤️ مفضلتي', 'fav:1');
  if (siteUrl) keyboard.row().url('🌐 افتح الموقع', siteUrl);

  return {
    text: [
      '🎌 <b>أهلاً بك في بوت الأنمي</b>',
      '',
      'اكتب اسم أي أنمي بالعربي أو الإنجليزي، وأعطيك قصته وتقييمه وموعد حلقته الجاية.',
      'أضف الأنمي لمفضلتك ويوصلك تنبيه لما تنزل حلقة جديدة.',
      '',
      'أو اختر من القائمة:',
    ].join('\n'),
    keyboard,
  };
}

export const HELP_TEXT = [
  '<b>الأوامر</b>',
  '',
  '/search اسم الأنمي — بحث',
  '/trending — الرائج الآن',
  '/top — الأعلى تقييماً',
  '/movies — مكتبة أفلام الأنمي',
  '/season — أنمي الموسم الحالي',
  '/today — حلقات اليوم',
  '/genres — التصنيفات',
  '/random — اقتراح عشوائي',
  '/favorites — مفضلتك والتنبيهات',
  '',
  'في الخاص يكفي تكتب الاسم بدون أمر. وفي القروبات استخدم /search.',
].join('\n');

/** أزرار مرقمة، كل زر يفتح تفاصيل الأنمي المقابل له. */
function numberButtons(keyboard: InlineKeyboard, ids: number[], offset = 0) {
  ids.forEach((id, i) => {
    if (i > 0 && i % 5 === 0) keyboard.row();
    keyboard.text(String(offset + i + 1), `a:${id}`);
  });
}

function pager(keyboard: InlineKeyboard, prev: string | null, next: string | null) {
  const usable = [
    prev && ({ label: '➡️ السابق', data: prev }),
    next && ({ label: 'التالي ⬅️', data: next }),
  ].filter((b) => b && Buffer.byteLength(b.data) <= MAX_CALLBACK_BYTES);
  if (usable.length) keyboard.row();
  for (const button of usable) if (button) keyboard.text(button.label, button.data);
}

export function listView(options: {
  heading: string;
  items: Anime[];
  page: number;
  perPage: number;
  hasNextPage: boolean;
  callback: (page: number) => string;
}): View {
  const { heading, items, page, perPage, hasNextPage, callback } = options;
  const offset = (page - 1) * perPage;
  const lines = items.map((anime, i) => {
    const facts = joinFacts([
      score(anime),
      getArabicFormat(anime.format),
      anime.seasonYear,
      anime.episodes && episodesLabel(anime.episodes),
    ]);
    return `${RLM}${offset + i + 1}. ${bold(truncate(getDisplayTitle(anime.title), 80))}\n${RLM}     ${facts}`;
  });

  const keyboard = new InlineKeyboard();
  numberButtons(keyboard, items.map((a) => a.id), offset);
  pager(keyboard, page > 1 ? callback(page - 1) : null, hasNextPage ? callback(page + 1) : null);
  keyboard.row().text('🏠 القائمة', 'home');

  return {
    text: `<b>${escapeHtml(heading)}</b>\n\n${lines.join('\n\n')}\n\n👇 اضغط الرقم لعرض التفاصيل`,
    keyboard,
  };
}

export function genresView(): View {
  const keyboard = new InlineKeyboard();
  Object.entries(GENRES_AR).forEach(([genre, label], i) => {
    if (i > 0 && i % 3 === 0) keyboard.row();
    keyboard.text(label, `g:${genre}:1`);
  });
  keyboard.row().text('🏠 القائمة', 'home');
  return { text: '🎭 <b>اختر التصنيف</b>', keyboard };
}

export function detailsCaption(anime: Anime & Partial<AnimeDetails>, timeZone: string): string {
  const subtitle = getSubtitle(anime.title);
  const next = anime.nextAiringEpisode;
  const studio = anime.studios?.nodes[0]?.name;
  const season = anime.season && `${getArabicSeason(anime.season)} ${anime.seasonYear ?? ''}`.trim();

  // الحقول محدودة الطول، فيبقى الناتج تحت حد تيليجرام لوصف الصورة (1024).
  return [
    `🎬 ${bold(truncate(getDisplayTitle(anime.title), 150))}`,
    subtitle ? `<i>${escapeHtml(truncate(subtitle, 150))}</i>` : null,
    '',
    joinFacts([score(anime), getArabicFormat(anime.format), getArabicStatus(anime.status)]) || null,
    joinFacts([
      anime.episodes && `📺 ${episodesLabel(anime.episodes)}`,
      anime.duration && `⏱ ${anime.duration} د`,
      season || anime.seasonYear,
    ]) || null,
    studio ? `🏢 ${escapeHtml(truncate(studio, 60))}` : null,
    anime.genres.length > 0 && `🎭 ${escapeHtml(anime.genres.map(getArabicGenre).join('، '))}`,
    next &&
      `\n⏰ الحلقة ${next.episode}: ${formatDay(next.airingAt, timeZone)}، ${formatTime(next.airingAt, timeZone)}`,
  ]
    .filter((line) => typeof line === 'string')
    .join('\n');
}

export function detailsKeyboard(
  anime: AnimeDetails,
  isFavorite: boolean,
  siteUrl: string | null,
  isPrivate: boolean,
): InlineKeyboard {
  const keyboard = new InlineKeyboard().text(
    isFavorite ? '💔 إزالة من المفضلة' : '❤️ أضف للمفضلة',
    `f:${anime.id}`,
  );
  if (watchPlatforms(anime).length || watchEpisodes(anime).length) {
    keyboard.row();
    // تيليجرام يسمح بفتح صفحة الحلقات داخله في المحادثات الخاصة فقط.
    if (siteUrl && isPrivate) keyboard.webApp('▶️ ابدأ المشاهدة', `${siteUrl}/watch/${anime.id}`);
    else keyboard.text('▶️ ابدأ المشاهدة', `w:${anime.id}:1`);
  }
  keyboard.row();
  if (anime.description) keyboard.text('📖 القصة', `s:${anime.id}`);
  if (anime.characters.nodes.length) keyboard.text('👥 الشخصيات', `c:${anime.id}`);
  keyboard.row();
  if (relatedAnime(anime).length) keyboard.text('🔗 أجزاء أخرى', `rel:${anime.id}`);
  if (recommended(anime).length) keyboard.text('✨ مشابه له', `rec:${anime.id}`);
  keyboard.row();
  const trailer = trailerUrl(anime.trailer);
  if (trailer) keyboard.url('▶️ الإعلان', trailer);
  keyboard.url('🌐 صفحته', siteUrl ? `${siteUrl}/anime/${anime.id}` : anime.siteUrl);
  return keyboard;
}

export const recommended = (anime: AnimeDetails): Anime[] =>
  anime.recommendations.nodes.flatMap(({ mediaRecommendation: m }) => (m && !m.isAdult ? [m] : []));

export const relatedAnime = (anime: AnimeDetails) =>
  anime.relations.edges.filter(({ node }) => node.type === 'ANIME' && !node.isAdult).slice(0, 10);

/** كل حلقة زر يفتحها مباشرة في المنصة الرسمية. */
export function watchView(anime: AnimeDetails, requestedPage: number): View {
  const platforms = watchPlatforms(anime);
  const episodes = watchEpisodes(anime);
  const pages = Math.max(1, Math.ceil(episodes.length / EPISODES_PER_PAGE));
  const page = Math.min(Math.max(1, requestedPage), pages);

  const keyboard = new InlineKeyboard();
  const shown = episodes.slice((page - 1) * EPISODES_PER_PAGE, page * EPISODES_PER_PAGE);
  for (const { label, url } of shown) keyboard.url(`▶️ ${truncate(label, 60)}`, url).row();
  pager(
    keyboard,
    page > 1 ? `w:${anime.id}:${page - 1}` : null,
    page < pages ? `w:${anime.id}:${page + 1}` : null,
  );
  platforms.slice(0, 12).forEach(({ label, url }, i) => {
    if (i % 2 === 0) keyboard.row();
    keyboard.url(`🌐 ${truncate(label, 40)}`, url);
  });
  keyboard.row().text('ℹ️ التفاصيل', `a:${anime.id}`);

  const text = [
    `📺 ${bold(getDisplayTitle(anime.title))}`,
    '',
    episodes.length
      ? `الحلقات المتوفرة: ${episodes.length}${pages > 1 ? ` (صفحة ${page} من ${pages})` : ''}`
      : platforms.length
        ? 'اختر المنصة لفتح الحلقات:'
        : 'لا توجد منصة رسمية معروفة لهذا الأنمي حالياً.',
    (episodes.length || platforms.length) && 'الروابط لمنصات رسمية، وتوفرها يختلف حسب دولتك.',
  ];
  return { text: text.filter((line) => typeof line === 'string').join('\n'), keyboard };
}

export function storyText(anime: AnimeDetails): string {
  const story = truncate(plainDescription(anime.description), 3000);
  return `📖 ${bold(getDisplayTitle(anime.title))}\n\n${escapeHtml(story)}`;
}

export function charactersText(anime: AnimeDetails): string {
  const names = anime.characters.nodes.map((c) => `• ${escapeHtml(c.name.full)}`);
  return `👥 <b>شخصيات ${escapeHtml(getDisplayTitle(anime.title))}</b>\n\n${names.join('\n')}`;
}

export function relatedView(anime: AnimeDetails): View {
  const edges = relatedAnime(anime);
  const keyboard = new InlineKeyboard();
  numberButtons(keyboard, edges.map((e) => e.node.id));
  const lines = edges.map(
    ({ node, relationType }, i) =>
      `${RLM}${i + 1}. ${bold(truncate(getDisplayTitle(node.title), 80))}\n${RLM}     ${joinFacts([
        relationLabel(relationType),
        getArabicFormat(node.format),
        node.seasonYear,
      ])}`,
  );
  return {
    text: `🔗 <b>أعمال مرتبطة بـ ${escapeHtml(getDisplayTitle(anime.title))}</b>\n\n${lines.join('\n\n')}`,
    keyboard,
  };
}

/** أنواع العلاقات النادرة ليس لها ترجمة، فنعرضها كعمل مرتبط. */
function relationLabel(type: string): string {
  const label = getArabicRelation(type);
  return label === type ? 'عمل مرتبط' : label;
}

export function scheduleView(
  items: AiringItem[],
  dayOffset: number,
  dayStart: number,
  timeZone: string,
): View {
  const shown = items.slice(0, 25);
  const lines = shown.map(
    (item, i) =>
      `${RLM}${i + 1}. ${bold(truncate(getDisplayTitle(item.media.title), 60))}\n${RLM}     الحلقة ${item.episode} • ${formatTime(item.airingAt, timeZone)}`,
  );
  const more = items.length > shown.length ? `\n\nو${items.length - shown.length} غيرها.` : '';

  const keyboard = new InlineKeyboard();
  numberButtons(keyboard, shown.map((item) => item.media.id));
  pager(
    keyboard,
    dayOffset > 0 ? `day:${dayOffset - 1}` : null,
    dayOffset < 6 ? `day:${dayOffset + 1}` : null,
  );
  keyboard.row().text('🏠 القائمة', 'home');

  return {
    text: `📅 <b>حلقات ${formatDay(dayStart, timeZone)}</b>\n\n${
      lines.length ? lines.join('\n') + more : 'لا توجد حلقات في هذا اليوم.'
    }`,
    keyboard,
  };
}

export function favoritesView(user: UserData, requestedPage: number): View {
  const pages = Math.max(1, Math.ceil(user.favorites.length / FAVORITES_PER_PAGE));
  const page = Math.min(Math.max(1, requestedPage), pages);
  const offset = (page - 1) * FAVORITES_PER_PAGE;
  const items = user.favorites.slice(offset, offset + FAVORITES_PER_PAGE);

  const keyboard = new InlineKeyboard();
  numberButtons(keyboard, items.map((f) => f.id), offset);
  pager(keyboard, page > 1 ? `fav:${page - 1}` : null, page < pages ? `fav:${page + 1}` : null);
  if (items.length) {
    keyboard.row().text(user.notify ? '🔕 إيقاف التنبيهات' : '🔔 تشغيل التنبيهات', `n:${page}`);
  }
  keyboard.row().text('🏠 القائمة', 'home');

  const text = items.length
    ? [
        `❤️ <b>مفضلتك</b> (${user.favorites.length})`,
        '',
        ...items.map((f, i) => `${RLM}${offset + i + 1}. ${escapeHtml(truncate(f.title, 100))}`),
        '',
        user.notify ? '🔔 تنبيهات الحلقات الجديدة تعمل.' : '🔕 التنبيهات متوقفة.',
      ].join('\n')
    : '❤️ مفضلتك فارغة.\n\nابحث عن أنمي واضغط «أضف للمفضلة».';
  return { text, keyboard };
}

export function episodeAlert(item: AiringItem): View {
  return {
    text: `🔔 نزلت الحلقة ${item.episode} من ${bold(getDisplayTitle(item.media.title))}`,
    keyboard: new InlineKeyboard()
      .text('📺 شاهد الحلقات', `w:${item.media.id}:1`)
      .text('ℹ️ التفاصيل', `a:${item.media.id}`),
  };
}
