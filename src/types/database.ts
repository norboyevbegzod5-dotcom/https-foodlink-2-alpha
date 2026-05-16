import type {
  UserRole,
  StaffRole,
  WaiterCallStatus,
  ReviewStatus,
  ReviewSentiment,
  AttendanceStatus,
  CheckInMethod,
  ShiftStatus,
  SubscriptionPlan,
  SubscriptionStatus,
  NotificationType,
} from './enums';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Restaurant {
  id: string;
  owner_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  google_place_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Branch {
  id: string;
  restaurant_id: string;
  name: string;
  slug: string;
  address: string | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  check_in_radius_meters: number;
  timezone: string;
  is_active: boolean;
  staff_qr_code: string | null;
  work_start_time: string | null;
  work_end_time: string | null;
  weekly_hours_target: number;
  created_at: string;
  updated_at: string;
}

export interface Hall {
  id: string;
  branch_id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  floor: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RestaurantTable {
  id: string;
  hall_id: string;
  branch_id: string;
  restaurant_id: string;
  number: number;
  code: string;
  capacity: number;
  qr_code_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface QRCode {
  id: string;
  table_id: string;
  branch_id: string;
  restaurant_id: string;
  qr_data: string;
  qr_image_url: string | null;
  scan_count: number;
  last_scanned_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuCategory {
  id: string;
  restaurant_id: string;
  branch_id: string | null;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  restaurant_id: string;
  branch_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  weight: string | null;
  ingredients: string | null;
  is_spicy: boolean;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  restaurant_id: string;
  branch_id: string;
  hall_id: string | null;
  table_id: string | null;
  rating: number;
  food_rating: number | null;
  service_rating: number | null;
  comment: string | null;
  customer_name: string | null;
  phone: string | null;
  status: ReviewStatus;
  sentiment: ReviewSentiment | null;
  created_at: string;
}

export interface WaiterCall {
  id: string;
  restaurant_id: string;
  branch_id: string;
  hall_id: string | null;
  table_id: string;
  status: WaiterCallStatus;
  assigned_staff_id: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface Staff {
  id: string;
  user_id: string | null;
  restaurant_id: string;
  branch_id: string;
  full_name: string;
  phone: string | null;
  role: StaffRole;
  avatar_url: string | null;
  pin_code: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StaffAttendance {
  id: string;
  staff_id: string;
  restaurant_id: string;
  branch_id: string;
  check_in_at: string;
  check_out_at: string | null;
  check_in_method: CheckInMethod;
  check_out_method: CheckInMethod | null;
  check_in_lat: number | null;
  check_in_lng: number | null;
  check_out_lat: number | null;
  check_out_lng: number | null;
  device_info: string | null;
  ip_address: string | null;
  selfie_url: string | null;
  status: AttendanceStatus;
  created_at: string;
}

export interface StaffBreak {
  id: string;
  attendance_id: string;
  staff_id: string;
  break_start: string;
  break_end: string | null;
  duration_minutes: number | null;
  created_at: string;
}

export interface Shift {
  id: string;
  restaurant_id: string;
  branch_id: string;
  staff_id: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  status: ShiftStatus;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  restaurant_id: string;
  branch_id: string | null;
  type: NotificationType;
  title: string;
  message: string | null;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface Subscription {
  id: string;
  restaurant_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  started_at: string;
  expires_at: string | null;
  max_branches: number;
  max_tables: number;
  max_staff: number;
  created_at: string;
  updated_at: string;
}

export interface TelegramSettings {
  id: string;
  restaurant_id: string;
  branch_id: string;
  chat_id: string;
  bot_token: string | null;
  is_active: boolean;
  notify_reviews: boolean;
  notify_negative_reviews: boolean;
  notify_waiter_calls: boolean;
  notify_staff_checkin: boolean;
  notify_staff_late: boolean;
  created_at: string;
  updated_at: string;
}

// Create types (omit auto-generated fields)
export type CreateRestaurant = Omit<Restaurant, 'id' | 'created_at' | 'updated_at' | 'is_active'>;
export type UpdateRestaurant = Partial<Omit<Restaurant, 'id' | 'created_at' | 'updated_at'>>;

export type CreateBranch = Omit<Branch, 'id' | 'created_at' | 'updated_at' | 'is_active' | 'staff_qr_code'>;
export type UpdateBranch = Partial<Omit<Branch, 'id' | 'created_at' | 'updated_at' | 'restaurant_id'>>;

export type CreateHall = Omit<Hall, 'id' | 'created_at' | 'updated_at' | 'is_active'>;
export type UpdateHall = Partial<Omit<Hall, 'id' | 'created_at' | 'updated_at' | 'restaurant_id' | 'branch_id'>>;

export type CreateTable = Omit<RestaurantTable, 'id' | 'created_at' | 'updated_at' | 'is_active' | 'code' | 'qr_code_url'>;
export type UpdateTable = Partial<Omit<RestaurantTable, 'id' | 'created_at' | 'updated_at' | 'restaurant_id' | 'branch_id' | 'hall_id' | 'code'>>;

export type CreateMenuCategory = Omit<MenuCategory, 'id' | 'created_at' | 'updated_at' | 'is_active'>;
export type UpdateMenuCategory = Partial<Omit<MenuCategory, 'id' | 'created_at' | 'updated_at' | 'restaurant_id'>>;

export type CreateMenuItem = Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>;
export type UpdateMenuItem = Partial<Omit<MenuItem, 'id' | 'created_at' | 'updated_at' | 'restaurant_id'>>;

export type CreateReview = Omit<Review, 'id' | 'created_at' | 'status' | 'sentiment'>;
export type CreateWaiterCall = Omit<WaiterCall, 'id' | 'created_at' | 'completed_at' | 'status' | 'assigned_staff_id'>;

export type CreateStaff = Omit<Staff, 'id' | 'created_at' | 'updated_at' | 'is_active'>;
export type UpdateStaff = Partial<Omit<Staff, 'id' | 'created_at' | 'updated_at' | 'restaurant_id'>>;

export type CreateShift = Omit<Shift, 'id' | 'created_at' | 'updated_at' | 'status'>;
export type UpdateShift = Partial<Omit<Shift, 'id' | 'created_at' | 'updated_at' | 'restaurant_id'>>;

// Extended types with relations
export interface MenuCategoryWithItems extends MenuCategory {
  menu_items: MenuItem[];
}

export interface BranchWithHalls extends Branch {
  halls: Hall[];
}

export interface RestaurantWithBranches extends Restaurant {
  branches: Branch[];
}

export interface StaffWithAttendance extends Staff {
  staff_attendance: StaffAttendance[];
}

export interface TableWithQR extends RestaurantTable {
  qr_codes: QRCode[];
  hall: Hall;
}
