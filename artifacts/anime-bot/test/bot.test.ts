import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GENRES_AR } from '@workspace/anilist';
import { buttons, card, setup } from './helpers';

test('/start يعرض القائمة ويسجل أن المستخدم يمكن مراسلته', async () => {
  const t = await setup();
  const [call] = await t.text('/start');
  assert.equal(call!.method, 'sendMessage');
  assert.ok(buttons(call!.payload).some((b) => b.url === 'https://anime.test'));
  assert.equal(t.store.get(7).reachable, true);
});

test('رابط الموقع يفتح الأنمي مباشرة', async () => {
  const t = await setup();
  const [call] = await t.text('/start anime_21');
  assert.equal(call!.method, 'sendPhoto');
  assert.match(call!.payload.caption, /Anime &lt;21&gt;/);
  assert.ok(buttons(call!.payload).some((b) => b.url === 'https://anime.test/anime/21'));
});

test('البحث بالعربي يتحول للاسم الذي يفهمه AniList', async () => {
  const t = await setup();
  await t.text('أنمي هجوم العمالقة');
  assert.equal(t.requests[0]!.variables.search, 'Shingeki no Kyojin');
  assert.deepEqual(t.requests[0]!.variables.sort, ['SEARCH_MATCH']);
});

test('كل بيانات الأزرار ضمن حد 64 بايت، حتى مع بحث عربي طويل', async () => {
  const t = await setup();
  const payloads = [
    (await t.text('/search ' + 'كلمة طويلة جدا '.repeat(10)))[0]!.payload,
    (await t.text('/genres'))[0]!.payload,
  ];
  for (const genre of Object.keys(GENRES_AR)) payloads.push((await t.press(`g:${genre}:99`))[0]!.payload);
  for (const button of payloads.flatMap(buttons)) {
    if (button.callback_data) assert.ok(Buffer.byteLength(button.callback_data) <= 64, button.callback_data);
  }
});

test('أزرار الصفحات تعدّل نفس الرسالة وتكمل الترقيم', async () => {
  const t = await setup();
  const first = (await t.text('naruto'))[0]!.payload;
  const next = buttons(first).find((b) => b.text.includes('التالي'))!;
  const calls = await t.press(next.callback_data!);
  assert.equal(calls[0]!.method, 'editMessageText');
  assert.match(calls[0]!.payload.text, /9\. <b>/);
  assert.equal(calls.at(-1)!.method, 'answerCallbackQuery');
  assert.equal(t.requests.at(-1)!.variables.page, 2);
});

test('المفضلة: إضافة، حفظ على القرص، ثم إزالة', async () => {
  const t = await setup();
  await t.text('/start');
  let calls = await t.press('f:21', 'private', true);
  assert.match(calls[0]!.payload.text, /أضيف/);
  assert.match(buttons(calls[1]!.payload)[0]!.text, /إزالة/);

  const { Store } = await import('../src/store');
  assert.deepEqual((await Store.open(t.file)).get(7).favorites, [{ id: 21, title: 'Anime <21>' }]);
  assert.match((await t.text('/favorites'))[0]!.payload.text, /Anime &lt;21&gt;/);

  calls = await t.press('f:21', 'private', true);
  assert.match(calls[0]!.payload.text, /أزيل/);
  assert.equal(t.store.get(7).favorites.length, 0);
});

test('في القروب لا يرد على الكلام العادي ولا يغيّر الزر المشترك', async () => {
  const t = await setup();
  assert.equal((await t.text('سلام عليكم', 'supergroup')).length, 0);
  const methods = (await t.press('f:21', 'supergroup', true)).map((c) => c.method);
  assert.deepEqual(methods, ['answerCallbackQuery']);
});

test('إذا رفض تيليجرام الصورة يرسل التفاصيل كنص', async () => {
  const t = await setup();
  t.failures.set('sendPhoto', { error_code: 400, description: 'Bad Request: wrong file' });
  assert.deepEqual((await t.press('a:5')).map((c) => c.method), [
    'sendPhoto',
    'sendMessage',
    'answerCallbackQuery',
  ]);
});

test('القصة والشخصيات والمشابه والأجزاء والجدول والعشوائي', async () => {
  const t = await setup();
  assert.match((await t.press('s:5'))[0]!.payload.text, /Story &amp;\nmore/);
  assert.match((await t.press('c:5'))[0]!.payload.text, /Luffy/);
  assert.equal(buttons((await t.press('rel:5'))[0]!.payload)[0]!.callback_data, 'a:6');
  assert.equal(buttons((await t.press('rec:5'))[0]!.payload)[0]!.callback_data, 'a:7');
  assert.match((await t.text('/today'))[0]!.payload.text, /لا توجد حلقات/);
  assert.equal((await t.text('/random'))[0]!.method, 'sendPhoto');
  for (const command of ['/top', '/trending', '/season', '/help']) {
    assert.equal((await t.text(command))[0]!.method, 'sendMessage', command);
  }
});

test('شاهد الحلقات: مرتبة، بصفحات، ومن المنصات الرسمية فقط', async () => {
  const t = await setup();
  const first = (await t.press('w:5:1', 'private', true))[0]!;
  assert.equal(first.method, 'sendMessage');
  const urls = buttons(first.payload).flatMap((b) => b.url ?? []);
  assert.equal(urls[0], 'https://cr.test/1');
  assert.deepEqual(urls.slice(10), ['https://cr.test/x']);
  const second = (await t.press('w:5:2'))[0]!;
  assert.equal(second.method, 'editMessageText');
  assert.equal(buttons(second.payload)[1]!.url, 'https://cr.test/12');
});

test('ابدأ المشاهدة يفتح صفحة الحلقات في الخاص، وزراً عادياً في القروب', async () => {
  const t = await setup();
  const find = (payload: unknown) => buttons(payload).find((b) => b.text.includes('ابدأ المشاهدة'))!;
  assert.equal(find((await t.press('a:5'))[0]!.payload).web_app?.url, 'https://anime.test/watch/5');
  assert.equal(find((await t.press('a:5', 'supergroup'))[0]!.payload).callback_data, 'w:5:1');
});

test('/movies يطلب الأفلام فقط ويكمل للصفحة التالية', async () => {
  const t = await setup();
  const [call] = await t.text('/movies');
  assert.equal(t.requests[0]!.variables.format, 'MOVIE');
  assert.ok(buttons(call!.payload).some((b) => b.callback_data === 'l:movies:2'));
});

test('عطل AniList يعطي رسالة مفهومة ويغلق مؤشر الزر', async () => {
  const t = await setup({ anilistStatus: 500 });
  const calls = await t.press('l:top:1');
  assert.deepEqual(calls.map((c) => c.method), ['answerCallbackQuery', 'sendMessage']);
  assert.match(calls[1]!.payload.text, /تعذر/);
});

test('لا نتائج', async () => {
  const t = await setup({ items: [] });
  assert.match((await t.text('zzzz'))[0]!.payload.text, /ما لقيت نتائج/);
});

test('الوضع المضمّن يرجع نتائج برابط للبوت', async () => {
  const t = await setup({ items: [card(3)] });
  const [call] = await t.send({
    inline_query: { id: '1', from: { id: 7, is_bot: false, first_name: 'U' }, query: 'x', offset: '' },
  });
  assert.equal(call!.method, 'answerInlineQuery');
  assert.equal(
    call!.payload.results[0].reply_markup.inline_keyboard[0][0].url,
    'https://t.me/anime_test_bot?start=anime_3',
  );
});
