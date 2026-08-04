import { useRoute } from 'wouter';
import { useAnimeDetails, getDisplayTitle, getSubtitle } from '@/hooks/useAniList';
import { useFavorites } from '@/hooks/useFavorites';
import { ScoreBadge } from '@/components/ScoreBadge';
import { getArabicGenre } from '@/lib/genres';
import { Heart, PlayCircle, Calendar, Tv, Clock, Star, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AnimePage() {
  const [, params] = useRoute('/anime/:id');
  const id = Number(params?.id);
  
  const { data: anime, isLoading, isError } = useAnimeDetails(id);
  const { isFavorite, toggleFavorite } = useFavorites();

  if (isLoading) {
    return (
      <div className="min-h-screen pt-16 animate-pulse">
        <div className="h-[40vh] bg-muted w-full"></div>
        <div className="container mx-auto px-4 -mt-32 relative z-10 flex flex-col md:flex-row gap-8">
          <div className="w-48 md:w-64 aspect-[2/3] bg-card rounded-lg shrink-0 border-4 border-background"></div>
          <div className="flex-1 mt-32 md:mt-36 space-y-4">
            <div className="h-10 bg-muted rounded w-3/4"></div>
            <div className="h-6 bg-muted rounded w-1/2"></div>
            <div className="h-24 bg-muted rounded w-full mt-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !anime) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center text-center">
        <div className="text-6xl mb-4">😿</div>
        <h2 className="text-2xl font-bold mb-4">حدث خطأ في تحميل البيانات</h2>
        <button onClick={() => window.location.reload()} className="bg-primary px-6 py-2 rounded-full font-bold">
          إعادة المحاولة
        </button>
      </div>
    );
  }

  const title = getDisplayTitle(anime.title);
  const subtitle = getSubtitle(anime.title);
  const isFav = isFavorite(anime.id);

  return (
    <div className="min-h-screen pb-20">
      {/* Banner */}
      <div className="w-full h-[40vh] md:h-[50vh] relative">
        <div className="absolute inset-0 bg-background/80 md:bg-background/40 z-10 backdrop-blur-sm md:backdrop-blur-none"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent z-10"></div>
        <img 
          src={anime.bannerImage || anime.coverImage.extraLarge} 
          alt="Banner" 
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="container mx-auto px-4 -mt-32 md:-mt-48 relative z-20 flex flex-col md:flex-row gap-6 md:gap-10">
        {/* Sidebar */}
        <div className="w-48 md:w-72 shrink-0 flex flex-col mx-auto md:mx-0">
          <img 
            src={anime.coverImage.extraLarge} 
            alt={title}
            className="w-full aspect-[2/3] object-cover rounded-xl shadow-2xl border-4 border-background bg-card"
          />
          
          <button 
            onClick={() => toggleFavorite(anime)}
            className={cn(
              "mt-6 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all",
              isFav 
                ? "bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20" 
                : "bg-card border border-border text-foreground hover:bg-muted"
            )}
          >
            <Heart className={cn("w-5 h-5", isFav && "fill-current")} />
            {isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          </button>

          {/* Stats Box */}
          <div className="bg-card border border-border rounded-xl p-5 mt-4 space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-muted-foreground text-xs">التقييم</p>
                <p className="font-bold">{anime.averageScore ? `${anime.averageScore}%` : 'غير متوفر'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Tv className="w-5 h-5 text-primary" />
              <div>
                <p className="text-muted-foreground text-xs">الحلقات</p>
                <p className="font-bold">{anime.episodes || 'مستمر'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-5 h-5 text-accent" />
              <div>
                <p className="text-muted-foreground text-xs">سنة الإصدار</p>
                <p className="font-bold">{anime.seasonYear || 'غير متوفر'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-muted-foreground text-xs">الحالة</p>
                <p className="font-bold">{anime.status === 'RELEASING' ? 'يعرض الآن' : anime.status === 'FINISHED' ? 'مكتمل' : anime.status}</p>
              </div>
            </div>
            {anime.studios?.nodes?.[0] && (
              <div className="flex items-center gap-3 text-sm">
                <Users className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-muted-foreground text-xs">الاستوديو</p>
                  <p className="font-bold">{anime.studios.nodes[0].name}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 mt-6 md:mt-48">
          <h1 className="text-4xl md:text-5xl font-black mb-2 leading-tight">{title}</h1>
          {subtitle && <p className="text-xl text-muted-foreground mb-6 dir-ltr text-left" dir="ltr">{subtitle}</p>}
          
          <div className="flex flex-wrap gap-2 mb-8">
            {anime.genres.map(g => (
              <span key={g} className="bg-muted text-foreground px-4 py-1.5 rounded-full text-sm font-medium border border-border">
                {getArabicGenre(g)}
              </span>
            ))}
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 mb-10 shadow-sm">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-primary rounded-full"></span>
              القصة
            </h2>
            {anime.description ? (
              <div 
                className="prose prose-invert max-w-none text-muted-foreground leading-relaxed prose-p:mb-4"
                dangerouslySetInnerHTML={{ __html: anime.description }}
              />
            ) : (
              <p className="text-muted-foreground italic">لا توجد قصة متوفرة لهذا الأنيمي.</p>
            )}
          </div>

          {/* Characters */}
          {anime.characters?.nodes && anime.characters.nodes.length > 0 && (
            <div className="mb-10">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-accent rounded-full"></span>
                الشخصيات الرئيسية
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {anime.characters.nodes.map((char, i) => (
                  <div key={i} className="flex items-center gap-3 bg-card border border-border p-2 rounded-xl">
                    <img src={char.image.medium} alt={char.name.full} className="w-12 h-12 rounded-lg object-cover" />
                    <p className="font-bold text-sm line-clamp-2">{char.name.full}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trailer */}
          {anime.trailer?.id && anime.trailer.site === 'youtube' && (
            <div>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-red-500 rounded-full"></span>
                العرض الترويجي
              </h2>
              <div className="aspect-video w-full rounded-2xl overflow-hidden border border-border bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${anime.trailer.id}`}
                  title="Anime Trailer"
                  className="w-full h-full"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                ></iframe>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
