import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { QrCode, Star, Users, BarChart3, Bell, Shield } from 'lucide-react';

const features = [
  { icon: QrCode, title: 'QR Меню', desc: 'Уникальный QR-код на каждом столе с полным меню ресторана' },
  { icon: Star, title: 'Отзывы', desc: 'Собирайте отзывы прямо со столов и реагируйте мгновенно' },
  { icon: Bell, title: 'Вызов официанта', desc: 'Клиент вызывает официанта одним нажатием через QR' },
  { icon: Users, title: 'Управление персоналом', desc: 'Check-in/out сотрудников, смены, аналитика посещаемости' },
  { icon: BarChart3, title: 'Аналитика', desc: 'Детальная статистика по столам, отзывам и персоналу' },
  { icon: Shield, title: 'Безопасность', desc: 'Разграничение ролей, RLS, защита данных' },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            🍽️ FoodLink
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Войти</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Начать</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl mx-auto">
            Один QR-код для всего
            <span className="block text-primary mt-2">ресторанного сервиса</span>
          </h1>
          <p className="text-lg text-muted-foreground mt-6 max-w-2xl mx-auto">
            QR Меню, отзывы, вызов официанта, контроль персонала — 
            всё в одной SaaS-платформе для ресторанов.
          </p>
          <div className="flex justify-center gap-4 mt-8">
            <Button size="lg" asChild>
              <Link href="/register">Попробовать бесплатно</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="#features">Подробнее</Link>
            </Button>
          </div>
        </section>

        <section id="features" className="container mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold text-center mb-12">Возможности</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="border rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} FoodLink. Все права защищены.
        </div>
      </footer>
    </div>
  );
}
