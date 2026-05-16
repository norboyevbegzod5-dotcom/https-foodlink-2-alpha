'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';

interface Props {
  branches: { id: string; name: string }[];
  selectedMonth: string;
  selectedBranchId: string;
}

export function StaffReportFilters({ branches, selectedMonth, selectedBranchId }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  function updateParams(key: string, value: string) {
    const params = new URLSearchParams();
    if (key === 'month') {
      params.set('month', value);
      if (selectedBranchId) params.set('branch_id', selectedBranchId);
    } else {
      params.set('month', selectedMonth);
      if (value) params.set('branch_id', value);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="space-y-1.5 flex-1">
            <Label htmlFor="month">Месяц</Label>
            <Input
              id="month"
              type="month"
              value={selectedMonth}
              onChange={(e) => updateParams('month', e.target.value)}
            />
          </div>
          <div className="space-y-1.5 flex-1">
            <Label>Филиал</Label>
            <Select value={selectedBranchId || 'all'} onValueChange={(v) => updateParams('branch_id', v === 'all' ? '' : (v ?? ''))}>
              <SelectTrigger>
                <SelectValue placeholder="Все филиалы" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все филиалы</SelectItem>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
