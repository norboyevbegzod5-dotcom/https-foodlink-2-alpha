export type UserRole = 'super_admin' | 'restaurant_admin' | 'branch_manager' | 'staff' | 'client';

export type StaffRole = 'waiter' | 'cashier' | 'administrator' | 'manager' | 'cook' | 'bartender' | 'host' | 'courier';

export type WaiterCallStatus = 'pending' | 'accepted' | 'completed' | 'cancelled';

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'flagged';

export type ReviewSentiment = 'positive' | 'negative' | 'neutral';

export type AttendanceStatus = 'checked_in' | 'on_break' | 'checked_out' | 'late' | 'absent';

export type CheckInMethod = 'qr_code' | 'telegram' | 'web_app' | 'manual';

export type ShiftStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'missed';

export type SubscriptionPlan = 'basic' | 'pro' | 'enterprise';

export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'trial';

export type NotificationType =
  | 'negative_review'
  | 'new_review'
  | 'waiter_call'
  | 'staff_check_in'
  | 'staff_late'
  | 'staff_check_out'
  | 'long_break';

export const STAFF_ROLES: StaffRole[] = ['waiter', 'cashier', 'administrator', 'manager', 'cook', 'bartender', 'host', 'courier'];

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  waiter: 'Официант',
  cashier: 'Кассир',
  administrator: 'Администратор',
  manager: 'Менеджер',
  cook: 'Повар',
  bartender: 'Бармен',
  host: 'Хостес',
  courier: 'Курьер',
};

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  checked_in: 'На смене',
  on_break: 'На перерыве',
  checked_out: 'Ушёл',
  late: 'Опоздал',
  absent: 'Отсутствует',
};

export const SUBSCRIPTION_LIMITS: Record<SubscriptionPlan, { max_branches: number; max_tables: number; max_staff: number }> = {
  basic: { max_branches: 1, max_tables: 10, max_staff: 5 },
  pro: { max_branches: 5, max_tables: 50, max_staff: 30 },
  enterprise: { max_branches: 999, max_tables: 999, max_staff: 999 },
};
