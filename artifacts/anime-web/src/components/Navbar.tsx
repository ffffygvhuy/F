import { Link, useLocation } from 'wouter';
import { CalendarDays, Film, Grid, Heart, Home, Search, Send } from 'lucide-react';
import { SITE_NAME } from '@/hooks/usePageTitle';
import { botLink } from '@/lib/telegram';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/search', label: 'البحث', icon: Search },
  { href: '/movies', label: 'الأفلام', icon: Film },
  { href: '/categories', label: 'التصنيفات', icon: Grid },
  { href: '/schedule', label: 'المواعيد', icon: CalendarDays },
  { href: '/favorites', label: 'المفضلة', icon: Heart },
];

export function Navbar() {
  const [location] = useLocation();
  const telegram = botLink();

  const links = (className: string, iconClassName: string) =>
    NAV_LINKS.map(({ href, label, icon: Icon }) => {
      const isActive = location === href;
      return (
        <Link
          key={href}
          href={href}
          aria-current={isActive ? 'page' : undefined}
          className={cn(
            className,
            'font-medium transition-colors',
            isActive ? 'text-violet-300' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Icon className={iconClassName} />
          {label}
        </Link>
      );
    });

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-lg">
        <div className="container mx-auto flex h-16 items-center justify-between gap-6 px-4">
          <Link href="/" className="text-xl font-black" data-testid="link-logo">
            {SITE_NAME}
          </Link>
          <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-6 md:flex">
            {links('flex min-h-11 items-center gap-2 text-sm', 'h-4 w-4')}
          </nav>
          {telegram && (
            <a
              href={telegram}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 items-center gap-2 text-sm font-bold text-violet-300 hover:text-foreground"
            >
              <Send className="h-4 w-4" />
              بوت تيليجرام
            </a>
          )}
        </div>
      </header>

      <nav
        aria-label="التنقل السفلي"
        className="fixed inset-x-0 bottom-0 z-50 flex border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
      >
        {links('flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs', 'h-5 w-5')}
      </nav>
    </>
  );
}
