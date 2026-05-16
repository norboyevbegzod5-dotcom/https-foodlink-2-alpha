'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Store, GitBranch, Star, Users, Bell, TableProperties, TrendingDown, TrendingUp,
  Clock, QrCode, CreditCard, BarChart3,
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Store, GitBranch, Star, Users, Bell, TableProperties, TrendingDown, TrendingUp,
  Clock, QrCode, CreditCard, BarChart3,
};

interface StatCard {
  title: string;
  value: string | number;
  description?: string;
  icon: string;
  trend?: { value: number; positive: boolean };
}

export function DashboardStats({ stats }: { stats: StatCard[] }) {
  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = iconMap[stat.icon];
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.description && (
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              )}
              {stat.trend && (
                <p className={`text-xs mt-1 ${stat.trend.positive ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.trend.positive ? '+' : ''}{stat.trend.value}% за неделю
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
