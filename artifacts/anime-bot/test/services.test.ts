import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createAniListClient, plainDescription, resolveSearch } from '@workspace/anilist';
import { loadConfig } from '../src/config';
import { notifyNewEpisodes } from '../src/notifier';
import { Store } from '../src/store';
import { dayRange } from '../src/time';
import { detailsCaption } from '../src/views';
import { card, fullCard, setup } from './helpers';

const airing = [{ id: 1, airingAt: 1000, episode: 4, media: card(21) }];

test('التنبيه يصل مرة واحدة لمن أضاف الأنمي', async () => {
  const t = await setup({ airing });
  await t.text('/start');
  await t.press('f:21');
  t.calls.length = 0;

  assert.equal(await notifyNewEpisodes(t.bot.api, t.anilist, t.store, 900), 0, 'أول تشغيل لا يرسل القديم');
  assert.equal(await notifyNewEpisodes(t.bot.api, t.anilist, t.store, 1200), 1);
  assert.equal(t.calls[0]!.payload.chat_id, 7);
  const { variables } = t.requests.at(-1)!;
  // AniList يستثني طرفي الفترة، فالفترات المتتالية لا تتداخل ولا تترك فجوة.
  assert.deepEqual([variables.from, variables.to, variables.ids], [899, 1200, [21]]);
});

test('لا تنبيه لمن أوقفه، ومن حظر البوت نتوقف عن مراسلته', async () => {
  const t = await setup({ airing });
  await t.text('/start');
  await t.press('f:21');
  await t.store.setLastCheck(900);
  await t.press('n:1');
  assert.equal(await notifyNewEpisodes(t.bot.api, t.anilist, t.store, 1200), 0);

  await t.press('n:1');
  t.failures.set('sendMessage', { error_code: 403, description: 'Forbidden: bot was blocked' });
  assert.equal(await notifyNewEpisodes(t.bot.api, t.anilist, t.store, 1300), 0);
  assert.equal(t.store.get(7).reachable, false);
});

test('ملف بيانات تالف يوقف التشغيل بدل مسحه', async () => {
  const t = await setup();
  await writeFile(t.file, '{broken');
  await assert.rejects(Store.open(t.file));
});

test('حدود اليوم تتبع المنطقة الزمنية والتوقيت الصيفي', () => {
  const day = dayRange(new Date('2026-12-31T22:30:00Z'), 'Asia/Riyadh');
  assert.equal(day.from, Date.parse('2027-01-01T00:00:00+03:00') / 1000);
  assert.equal(day.to - day.from, 86400);
  const dst = dayRange(new Date('2026-03-29T12:00:00Z'), 'Europe/Berlin');
  assert.equal(dst.to - dst.from, 23 * 3600);
});

test('وصف الصورة يبقى تحت حد تيليجرام', () => {
  const long = '&'.repeat(500);
  const anime = fullCard(1, { title: { english: long, romaji: long + 'x', native: null } });
  const visible = detailsCaption(anime as never, 'Asia/Riyadh').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
  assert.ok(visible.length <= 1024);
});

test('إعادة المحاولة مرة واحدة عند 429', async () => {
  let count = 0;
  const client = createAniListClient({
    sleep: async () => {},
    fetch: (async () => {
      count++;
      return new Response('{}', { status: 429, headers: { 'Retry-After': '1' } });
    }) as never,
  });
  await assert.rejects(client.list());
  assert.equal(count, 2);
});

test('تحويل الأسماء العربية', () => {
  assert.equal(resolveSearch('  وَن بِيس '), 'One Piece');
  assert.equal(resolveSearch('ناروتو'), 'Naruto');
  assert.equal(resolveSearch('المحقق كون'), 'Detective Conan');
  assert.equal(resolveSearch('اسم غير معروف'), 'اسم غير معروف');
  assert.equal(resolveSearch('Bleach  TYBW'), 'Bleach TYBW');
});

test('تنظيف الوصف', () => {
  assert.equal(plainDescription('a<br><br>\n\n<i>b</i> &#39;c&#x27; 1 < 2'), "a\n\nb 'c' 1 < 2");
});

test('الإعدادات الناقصة أو الخاطئة ترفض', () => {
  assert.throws(() => loadConfig({}), /BOT_TOKEN/);
  assert.throws(() => loadConfig({ BOT_TOKEN: 'x', SITE_URL: 'localhost' }), /SITE_URL/);
  assert.throws(() => loadConfig({ BOT_TOKEN: 'x', TIMEZONE: 'Mars/X' }), /TIMEZONE/);
  assert.equal(loadConfig({ BOT_TOKEN: 'x', SITE_URL: 'https://a.b/' }).siteUrl, 'https://a.b');
});
