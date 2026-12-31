export type Config = {
  token: string;
  siteUrl: string | null;
  timeZone: string;
  dataFile: string;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const token = env.BOT_TOKEN?.trim();
  if (!token) {
    throw new Error('BOT_TOKEN غير موجود. خذ التوكن من @BotFather وضعه في متغيرات البيئة (Secrets).');
  }

  const siteUrl = env.SITE_URL?.trim().replace(/\/+$/, '') || null;
  // تيليجرام يرفض الرسالة كلها إذا كان رابط الزر غير صالح.
  if (siteUrl && !/^https:\/\/[^/]+\.[^/]+/.test(siteUrl)) {
    throw new Error('SITE_URL لازم يكون رابطاً كاملاً يبدأ بـ https://');
  }

  const timeZone = env.TIMEZONE?.trim() || 'Asia/Riyadh';
  try {
    new Intl.DateTimeFormat('en', { timeZone });
  } catch {
    throw new Error(`TIMEZONE غير صحيحة: ${timeZone}`);
  }

  return { token, siteUrl, timeZone, dataFile: env.DATA_FILE?.trim() || './data/users.json' };
}
