import { useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { useSearchAnime } from '@/hooks/useAniList';
import { useDebounce } from '@/hooks/useDebounce';
import { AnimeCard } from '@/components/AnimeCard';
import { SkeletonCard } from '@/components/SkeletonCard';

export function Search() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  
  const { data: results, isLoading } = useSearchAnime(debouncedQuery);

  return (
    <div className="min-h-[100dvh] pt-24 pb-20 container mx-auto px-4">
      <div className="max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-bold mb-6 text-center">البحث عن أنيمي</h1>
        
        <div className="relative group">
          <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
            <SearchIcon className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب اسم الأنيمي (بالعربية أو الإنجليزية)..."
            className="w-full bg-card border-2 border-border focus:border-primary rounded-full py-4 pr-12 pl-12 text-lg outline-none transition-all shadow-sm focus:shadow-primary/20"
            dir="auto"
            data-testid="input-search"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {debouncedQuery && (
        <div className="mb-6">
          <p className="text-muted-foreground">
            نتائج البحث عن: <span className="text-foreground font-bold">{debouncedQuery}</span>
          </p>
        </div>
      )}

      {isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {Array(10).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!isLoading && results && results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {results.map((anime, i) => (
            <AnimeCard key={anime.id} anime={anime} index={i} />
          ))}
        </div>
      )}

      {!isLoading && debouncedQuery && results?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-6xl mb-4">😿</div>
          <h2 className="text-2xl font-bold mb-2">لم نجد شيئاً</h2>
          <p className="text-muted-foreground">حاول البحث باستخدام كلمات مختلفة</p>
        </div>
      )}

      {!debouncedQuery && (
        <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
          <SearchIcon className="w-16 h-16 mb-4 text-muted-foreground" />
          <p className="text-xl text-muted-foreground">ابدأ بكتابة اسم الأنيمي للبحث</p>
        </div>
      )}
    </div>
  );
}
