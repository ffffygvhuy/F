import { createAniListClient } from '@workspace/anilist';
import { COMMANDS, createBot } from './bot';
import { loadConfig } from './config';
import { notifyNewEpisodes, startNotifier } from './notifier';
import { Store } from './store';

const config = loadConfig();
const store = await Store.open(config.dataFile);
const anilist = createAniListClient();
const bot = createBot({ config, anilist, store });

await bot.api.setMyCommands(COMMANDS);
const stopNotifier = startNotifier(() => notifyNewEpisodes(bot.api, anilist, store));

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    stopNotifier();
    void bot.stop();
  });
}

await bot.start({
  allowed_updates: ['message', 'callback_query', 'inline_query'],
  onStart: (me) => console.log(`البوت يعمل: https://t.me/${me.username}`),
});
