import { GrammyError, type Api } from 'grammy';
import type { AniListClient } from '@workspace/anilist';
import type { Store } from './store';
import { episodeAlert } from './views';

const MAX_BACKLOG_SECONDS = 24 * 3600;
const IDS_PER_REQUEST = 100;

/** يرسل تنبيهاً لكل حلقة نزلت منذ آخر فحص لمن وضع الأنمي في مفضلته. */
export async function notifyNewEpisodes(
  api: Api,
  anilist: AniListClient,
  store: Store,
  now = Math.floor(Date.now() / 1000),
): Promise<number> {
  // أول تشغيل: نبدأ من الآن حتى لا نرسل حلقات قديمة.
  const from = Math.max(store.lastCheck ?? now, now - MAX_BACKLOG_SECONDS);
  const subscribers = store.subscribers();
  const ids = [...subscribers.keys()];

  const episodes = [];
  if (from < now) {
    for (let i = 0; i < ids.length; i += IDS_PER_REQUEST) {
      episodes.push(...(await anilist.airing({ from, to: now, ids: ids.slice(i, i + IDS_PER_REQUEST) })));
    }
  }
  // نحفظ الوقت قبل الإرسال: لو توقف البوت في المنتصف فالأفضل فوات تنبيه على تكراره للجميع.
  await store.setLastCheck(now);

  let sent = 0;
  for (const episode of episodes) {
    const { text, keyboard } = episodeAlert(episode);
    for (const userId of subscribers.get(episode.media.id) ?? []) {
      if (!store.get(userId).reachable) continue;
      try {
        await api.sendMessage(userId, text, { parse_mode: 'HTML', reply_markup: keyboard });
        sent++;
      } catch (error) {
        if (error instanceof GrammyError && error.error_code === 403) {
          await store.update(userId, { reachable: false });
        } else {
          console.error('فشل إرسال تنبيه:', error);
        }
      }
      // تيليجرام يسمح بحوالي 30 رسالة في الثانية.
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  return sent;
}

export function startNotifier(run: () => Promise<unknown>, intervalMs = 5 * 60 * 1000): () => void {
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await run();
    } catch (error) {
      console.error('فشل فحص الحلقات الجديدة، سأحاول لاحقاً:', error);
    } finally {
      running = false;
    }
  };
  void tick();
  const timer = setInterval(tick, intervalMs);
  return () => clearInterval(timer);
}
