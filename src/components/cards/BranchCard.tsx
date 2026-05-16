'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Branch } from '@/types/database';
import Link from 'next/link';

interface BranchCardProps {
  branch: Branch;
  onDelete?: (id: string) => void;
}

export function BranchCard({ branch, onDelete }: BranchCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div>
          <CardTitle className="text-base">
            <Link href={`/dashboard/branches/${branch.id}`} className="hover:underline">{branch.name}</Link>
          </CardTitle>
          <Badge variant={branch.is_active ? 'default' : 'secondary'} className="mt-1">
            {branch.is_active ? 'Активен' : 'Неактивен'}
          </Badge>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md h-8 w-8 hover:bg-accent hover:text-accent-foreground">
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Link href={`/dashboard/branches/${branch.id}/edit`} className="w-full">Редактировать</Link>
            </DropdownMenuItem>
            {onDelete && (
              <DropdownMenuItem className="text-destructive" onClick={() => onDelete(branch.id)}>Удалить</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        {branch.address && (<div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /><span>{branch.address}</span></div>)}
        {branch.phone && (<div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /><span>{branch.phone}</span></div>)}
        {branch.staff_qr_code && (<p className="text-xs font-mono">Staff QR: {branch.staff_qr_code}</p>)}
      </CardContent>
    </Card>
  );
}
