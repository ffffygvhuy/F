import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AniListError } from '@workspace/anilist';
import { Link, Route, Router as WouterRouter, Switch, useLocation } from 'wouter';
import { BUTTON, Message } from '@/components/Message';
import { Navbar } from '@/components/Navbar';
import { usePageTitle } from '@/hooks/usePageTitle';
import { AnimePage } from '@/pages/AnimePage';
import { Categories } from '@/pages/Categories';
import { Favorites } from '@/pages/Favorites';
import { Home } from '@/pages/Home';
import { Movies } from '@/pages/Movies';
import { Schedule } from '@/pages/Schedule';
import { Search } from '@/pages/Search';
import { Watch } from '@/pages/Watch';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // AniList يحدد الطلبات في الدقيقة، فلا نعيد الجلب بلا داعٍ.
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: (failures, error) =>
        failures < 2 && !(error instanceof AniListError && error.status >= 400 && error.status < 500),
    },
  },
});

function NotFound() {
  usePageTitle('الصفحة غير موجودة');
  return (
    <main className="pt-24">
      <Message title="الصفحة غير موجودة" text="الرابط خاطئ أو أن الصفحة حُذفت.">
        <Link href="/" className={BUTTON}>
          العودة للرئيسية
        </Link>
      </Message>
    </main>
  );
}

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    // الأقواس ضرورية: scrollTo يرجع Promise في المتصفحات الحديثة، وReact يظنه دالة تنظيف.
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <ScrollToTop />
        <Navbar />
        <div className="min-h-dvh pb-28 md:pb-16">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/search" component={Search} />
            <Route path="/categories" component={Categories} />
            <Route path="/movies" component={Movies} />
            <Route path="/schedule" component={Schedule} />
            <Route path="/favorites" component={Favorites} />
            <Route path="/anime/:id" component={AnimePage} />
            <Route path="/watch/:id" component={Watch} />
            <Route component={NotFound} />
          </Switch>
        </div>
      </WouterRouter>
    </QueryClientProvider>
  );
}
