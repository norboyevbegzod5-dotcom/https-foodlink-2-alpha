'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { signOut } from '@/app/actions/auth';
import { LayoutDashboard, Store, CreditCard, Users, BarChart3, LogOut, Shield } from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Обзор', icon: LayoutDashboard },
  { href: '/admin/restaurants', label: 'Рестораны', icon: Store },
  { href: '/admin/subscriptions', label: 'Подписки', icon: CreditCard },
  { href: '/admin/users', label: 'Пользователи', icon: Users },
  { href: '/admin/analytics', label: 'Аналитика', icon: BarChart3 },
];

export function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 border-r flex-col flex-shrink-0 sticky top-0 h-screen">
      <div className="p-4 border-b">
        <Link href="/admin" className="text-lg font-bold flex items-center gap-2">
          <Shield className="h-5 w-5" /> Super Admin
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
            <LogOut className="h-4 w-4 mr-2" /> Выйти
          </Button>
        </form>
      </div>
    </aside>
  );
}
