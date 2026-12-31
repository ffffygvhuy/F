import { Link } from 'wouter';
import { AnimeGrid } from '@/components/AnimeGrid';
import { BUTTON, Message } from '@/components/Message';
import { useFavorites } from '@/hooks/useFavorites';
import { usePageTitle } from '@/hooks/usePageTitle';

export function Favorites() {
  usePageTitle('المفضلة');
  const { favorites } = useFavorites();

  return (
    <main className="container mx-auto px-4 pt-24">
      <h1 className="mb-6 text-3xl font-bold">
        المفضلة{' '}
        {favorites.length > 0 && (
          <span className="text-xl font-medium text-muted-foreground">({favorites.length})</span>
        )}
      </h1>
      {favorites.length > 0 ? (
        <AnimeGrid items={favorites} />
      ) : (
        <Message title="مفضلتك فارغة" text="اضغط القلب على أي أنمي وتلقاه هنا. تُحفظ المفضلة على هذا الجهاز.">
          <Link href="/search" className={BUTTON}>
            ابحث عن أنمي
          </Link>
        </Message>
      )}
    </main>
  );
}
