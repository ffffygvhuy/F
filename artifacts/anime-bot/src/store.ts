import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export type Favorite = { id: number; title: string };
export type UserData = {
  favorites: Favorite[];
  notify: boolean;
  /** هل يقدر البوت يراسله بالخاص؟ يصير true بعد /start و false إذا حظر البوت. */
  reachable: boolean;
};
type Data = { lastCheck: number | null; users: Record<string, UserData> };

export const MAX_FAVORITES = 200;

/** تخزين بسيط في ملف JSON، يكفي لبوت يعمل بنسخة واحدة. */
export class Store {
  private data: Data = { lastCheck: null, users: {} };
  private saving: Promise<void> = Promise.resolve();

  private constructor(private readonly file: string) {}

  static async open(file: string): Promise<Store> {
    const store = new Store(path.resolve(file));
    try {
      store.data = JSON.parse(await readFile(store.file, 'utf8')) as Data;
    } catch (error) {
      // ملف تالف يوقف التشغيل عمداً، حتى لا نكتب فوق بيانات المستخدمين.
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    return store;
  }

  get(userId: number): UserData {
    return this.data.users[userId] ?? { favorites: [], notify: true, reachable: false };
  }

  async update(userId: number, change: Partial<UserData>): Promise<void> {
    this.data.users[userId] = { ...this.get(userId), ...change };
    await this.save();
  }

  isFavorite(userId: number, animeId: number): boolean {
    return this.get(userId).favorites.some((f) => f.id === animeId);
  }

  async toggleFavorite(userId: number, favorite: Favorite): Promise<'added' | 'removed' | 'full'> {
    const { favorites } = this.get(userId);
    if (favorites.some((f) => f.id === favorite.id)) {
      await this.update(userId, { favorites: favorites.filter((f) => f.id !== favorite.id) });
      return 'removed';
    }
    if (favorites.length >= MAX_FAVORITES) return 'full';
    await this.update(userId, { favorites: [...favorites, favorite] });
    return 'added';
  }

  /** رقم الأنمي ← المستخدمون الذين ينتظرون حلقاته. */
  subscribers(): Map<number, number[]> {
    const result = new Map<number, number[]>();
    for (const [userId, user] of Object.entries(this.data.users)) {
      if (!user.notify || !user.reachable) continue;
      for (const { id } of user.favorites) {
        result.set(id, [...(result.get(id) ?? []), Number(userId)]);
      }
    }
    return result;
  }

  get lastCheck(): number | null {
    return this.data.lastCheck;
  }

  async setLastCheck(time: number): Promise<void> {
    this.data.lastCheck = time;
    await this.save();
  }

  private save(): Promise<void> {
    const write = async () => {
      await mkdir(path.dirname(this.file), { recursive: true });
      const temp = `${this.file}.tmp`;
      await writeFile(temp, JSON.stringify(this.data));
      await rename(temp, this.file);
    };
    // نكتب بالتسلسل، وفشل كتابة واحدة لا يمنع التي بعدها.
    this.saving = this.saving.catch(() => {}).then(write);
    return this.saving;
  }
}
