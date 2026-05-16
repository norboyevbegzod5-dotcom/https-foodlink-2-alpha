'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { signOut } from '@/app/actions/auth';
import {
  LayoutDashboard,
  Store,
  GitBranch,
  DoorOpen,
  TableProperties,
  QrCode,
  UtensilsCrossed,
  Star,
  Bell,
  Users,
  Clock,
  CalendarDays,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  Menu,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Обзор', icon: LayoutDashboard },
  { href: '/dashboard/restaurants', label: 'Рестораны', icon: Store },
  { href: '/dashboard/branches', label: 'Филиалы', icon: GitBranch },
  { href: '/dashboard/halls', label: 'Залы', icon: DoorOpen },
  { href: '/dashboard/tables', label: 'Столы', icon: TableProperties },
  { href: '/dashboard/qr', label: 'QR Коды', icon: QrCode },
  { href: '/dashboard/menu', label: 'Меню', icon: UtensilsCrossed },
  { href: '/dashboard/reviews', label: 'Отзывы', icon: Star },
  { href: '/dashboard/waiter-calls', label: 'Вызовы', icon: Bell },
  { href: '/dashboard/staff', label: 'Персонал', icon: Users },
  { href: '/dashboard/staff/attendance', label: 'Посещаемость', icon: Clock },
  { href: '/dashboard/staff/report', label: 'Отчёт', icon: FileText },
  { href: '/dashboard/shifts', label: 'Смены', icon: CalendarDays },
  { href: '/dashboard/analytics', label: 'Аналитика', icon: BarChart3 },
  { href: '/dashboard/settings', label: 'Настройки', icon: Settings },
];

function NavContent({ pathname, userEmail }: { pathname: string; userEmail: string }) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <Link href="/dashboard" className="text-lg font-bold">
          🍽️ FoodLink
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
              pathname === item.href
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t p-4 space-y-3">
        <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
        <form action={signOut}>
          <Button variant="outline" size="sm" className="w-full" type="submit">
            <LogOut className="h-4 w-4 mr-2" />
            Выйти
          </Button>
        </form>
      </div>
    </div>
  );
}

export function DashboardSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b h-14 flex items-center px-4">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="inline-flex items-center justify-center rounded-md h-9 w-9 hover:bg-accent hover:text-accent-foreground">
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <NavContent pathname={pathname} userEmail={userEmail} />
          </SheetContent>
        </Sheet>
        <span className="ml-3 font-bold">🍽️ FoodLink</span>
      </div>
      <div className="lg:hidden h-14" />

      {/* Desktop */}
      <aside className="hidden lg:flex w-64 border-r flex-col flex-shrink-0 sticky top-0 h-screen">
        <NavContent pathname={pathname} userEmail={userEmail} />
      </aside>
    </>
  );
}
