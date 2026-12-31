/** يحفظ النتائج مؤقتاً لأن AniList يحدد عدد الطلبات في الدقيقة. */
export function createCache(ttlMs: number, maxEntries = 500) {
  const entries = new Map<string, { expires: number; value: Promise<unknown> }>();

  return function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    const hit = entries.get(key);
    if (hit && hit.expires > Date.now()) return hit.value as Promise<T>;

    const value = load();
    entries.delete(key);
    entries.set(key, { expires: Date.now() + ttlMs, value });
    if (entries.size > maxEntries) entries.delete(entries.keys().next().value!);
    value.catch(() => {
      if (entries.get(key)?.value === value) entries.delete(key);
    });
    return value;
  };
}
