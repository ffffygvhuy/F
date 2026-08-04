import { Link, useLocation } from 'wouter';
import { Search, Heart, Home, Grid, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

const NAV_LINKS = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/search', label: 'البحث', icon: Search },
  { href: '/categories', label: 'التصنيفات', icon: Grid },
  { href: '/favorites', label: 'المفضلة', icon: Heart },
];

export function Navbar() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on navigate
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <header 
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300 border-b",
        scrolled 
          ? "bg-background/80 backdrop-blur-lg border-border/50 shadow-sm" 
          : "bg-transparent border-transparent"
      )}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xl font-black text-primary hover:scale-105 transition-transform" data-testid="link-logo">
          <span className="text-2xl">🎌</span>
          <span className={cn(scrolled ? "text-foreground" : "text-white drop-shadow-md", "transition-colors")}>بوت الأنيمي</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(link => {
            const Icon = link.icon;
            const isActive = location === link.href || (link.href !== '/' && location.startsWith(link.href));
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
                  isActive 
                    ? "text-primary" 
                    : scrolled ? "text-muted-foreground" : "text-white/80 hover:text-white"
                )}
                data-testid={`link-nav-${link.href.replace('/', '') || 'home'}`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Mobile Toggle */}
        <button 
          className={cn("md:hidden p-2 -mr-2", scrolled ? "text-foreground" : "text-white")}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          data-testid="button-mobile-menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 inset-x-0 bg-background/95 backdrop-blur-xl border-b border-border shadow-lg py-4 px-4 flex flex-col gap-4 animate-in slide-in-from-top-2">
          {NAV_LINKS.map(link => {
            const Icon = link.icon;
            const isActive = location === link.href || (link.href !== '/' && location.startsWith(link.href));
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg text-base font-medium transition-colors",
                  isActive ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"
                )}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            )
          })}
        </div>
      )}
    </header>
  );
}
