import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter, Link } from 'wouter';
import { Navbar } from '@/components/Navbar';
import { Home } from '@/pages/Home';
import { Search } from '@/pages/Search';
import { Categories } from '@/pages/Categories';
import { Favorites } from '@/pages/Favorites';
import { AnimePage } from '@/pages/AnimePage';

const queryClient = new QueryClient();

function NotFound() {
  return (
    <div className="min-h-screen pt-24 flex flex-col items-center justify-center text-center px-4">
      <div className="text-8xl mb-6">🏜️</div>
      <h2 className="text-3xl font-bold mb-4 text-foreground">الصفحة غير موجودة</h2>
      <p className="text-muted-foreground mb-8 text-lg">عذراً، يبدو أنك ضللت الطريق في الفضاء السحيق.</p>
      <Link href="/" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full font-bold transition-transform hover:scale-105 shadow-lg shadow-primary/20">
        العودة للرئيسية
      </Link>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/search" component={Search} />
      <Route path="/categories" component={Categories} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/anime/:id" component={AnimePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Navbar />
        <Router />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
