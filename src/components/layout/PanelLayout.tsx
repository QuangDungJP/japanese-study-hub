import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import DarkModeToggle from '@/components/theme/DarkModeToggle';

export interface PanelLink { name: string; href: string; icon: LucideIcon }
/** A section without a label is always visible; the others fold, and only the current one starts open. */
export interface PanelSection { label?: string; items: PanelLink[] }

interface PanelProps {
  home: string;
  roleLabel: string;
  sections: PanelSection[];
  footerLinks: PanelLink[];
}

const linkClass = 'flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors';
const idleClass = 'text-muted-foreground hover:bg-muted hover:text-foreground';

const PanelNav = ({ home, roleLabel, sections, footerLinks, onNavigate }: PanelProps & { onNavigate?: () => void }) => {
  const { pathname } = useLocation();
  const { signOut } = useAuth();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const isActive = (href: string) => pathname === href || (href !== home && pathname.startsWith(`${href}/`));

  const renderLink = ({ name, href, icon: Icon }: PanelLink) => (
    <Link
      key={href}
      to={href}
      onClick={onNavigate}
      aria-current={isActive(href) ? 'page' : undefined}
      className={cn(linkClass, isActive(href) ? 'bg-primary text-primary-foreground' : idleClass)}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{name}</span>
    </Link>
  );

  return (
    <>
      <Link to={home} onClick={onNavigate} className="flex items-center gap-2.5 border-b border-border p-4">
        <img src="/pwa-192x192.png" alt="" className="h-9 w-9 rounded-lg object-cover" />
        <span>
          <span className="block font-bold leading-tight text-foreground">TNQDO</span>
          <span className="text-xs text-muted-foreground">{roleLabel}</span>
        </span>
      </Link>

      <nav aria-label={roleLabel} className="flex-1 space-y-1 overflow-y-auto p-2">
        {sections.map(({ label, items }) => {
          if (!label) return <div key={items[0].href} className="space-y-0.5">{items.map(renderLink)}</div>;
          const open = toggled[label] ?? items.some((i) => isActive(i.href));
          return (
            <Collapsible key={label} open={open} onOpenChange={(v) => setToggled((t) => ({ ...t, [label]: v }))}>
              <CollapsibleTrigger className="flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted">
                {label}
                <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', !open && '-rotate-90')} />
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-0.5 pb-1 pl-2">{items.map(renderLink)}</CollapsibleContent>
            </Collapsible>
          );
        })}
      </nav>

      <div className="space-y-0.5 border-t border-border p-2">
        {footerLinks.map(renderLink)}
        <div className="flex items-center gap-1">
          <button
            onClick={() => { onNavigate?.(); signOut(); }}
            className={cn(linkClass, 'flex-1 text-destructive hover:bg-destructive/10')}
          >
            <LogOut className="h-4 w-4" /> Đăng xuất
          </button>
          <DarkModeToggle variant="compact" />
        </div>
      </div>
    </>
  );
};

/** Shell shared by /admin and /teacher. */
const PanelLayout = ({ children, ...nav }: PanelProps & { children: ReactNode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-background">
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 flex-col border-r border-border bg-card lg:flex">
        <PanelNav {...nav} />
      </aside>

      <header className="fixed left-0 right-0 top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-card px-3 lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Mở menu"><Menu className="h-5 w-5" /></Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-72 flex-col p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>{nav.roleLabel}</SheetTitle>
              <SheetDescription>Menu điều hướng</SheetDescription>
            </SheetHeader>
            <PanelNav {...nav} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="font-bold text-foreground">TNQDO</span>
        <span className="text-sm text-muted-foreground">{nav.roleLabel}</span>
      </header>

      <main className="min-w-0 px-3 pb-6 pt-[4.5rem] sm:px-4 lg:ml-60 lg:p-6 xl:p-8">{children}</main>
    </div>
  );
};

export default PanelLayout;
