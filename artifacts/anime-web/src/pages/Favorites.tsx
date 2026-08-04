import { AnimeCard } from '@/components/AnimeCard';
import { useFavorites } from '@/hooks/useFavorites';
import { HeartCrack } from 'lucide-react';
import { Link } from 'wouter';

export function Favorites() {
  const { favorites } = useFavorites();

  return (
    <div className="min-h-[100dvh] pt-24 pb-20 container mx-auto px-4">
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-3xl font-bold text-foreground">قائمة المفضلة</h1>
        <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-bold">
          {favorites.length}
        </span>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {favorites.map((anime, i) => (
            <AnimeCard key={anime.id} anime={anime} index={i} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center max-w-md mx-auto">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
            <HeartCrack className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-3">لا توجد مفضلات بعد</h2>
          <p className="text-muted-foreground mb-8 text-lg">
            لم تقم بإضافة أي أنيمي إلى قائمتك المفضلة حتى الآن. ابدأ باستكشاف الأنيمي وأضف ما يعجبك!
          </p>
          <Link 
            href="/" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full font-bold transition-transform hover:scale-105"
          >
            استكشف الأنيمي
          </Link>
        </div>
      )}
    </div>
  );
}
