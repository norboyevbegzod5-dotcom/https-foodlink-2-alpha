'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Phone, MoreVertical } from 'lucide-react';
import { STAFF_ROLE_LABELS } from '@/types/enums';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Staff } from '@/types/database';

interface StaffCardProps {
  staff: Staff;
  onEdit?: (staff: Staff) => void;
  onDelete?: (id: string) => void;
}

export function StaffCard({ staff, onEdit, onDelete }: StaffCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="flex items-center gap-3">
          {staff.avatar_url ? (
            <img src={staff.avatar_url} alt={staff.full_name} className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="font-semibold text-primary">{staff.full_name[0]}</span>
            </div>
          )}
          <div>
            <CardTitle className="text-sm">{staff.full_name}</CardTitle>
            <Badge variant="secondary" className="mt-1 text-xs">{STAFF_ROLE_LABELS[staff.role]}</Badge>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md h-8 w-8 hover:bg-accent hover:text-accent-foreground">
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onEdit && (<DropdownMenuItem onClick={() => onEdit(staff)}>Редактировать</DropdownMenuItem>)}
            {onDelete && (<DropdownMenuItem className="text-destructive" onClick={() => onDelete(staff.id)}>Удалить</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        {staff.phone && (
          <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /><span>{staff.phone}</span></div>
        )}
      </CardContent>
    </Card>
  );
}
