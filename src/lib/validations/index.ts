import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
});

export const registerSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
  full_name: z.string().min(2, 'Введите имя'),
  phone: z.string().optional(),
});

export const restaurantSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Только строчные буквы, цифры и дефис'),
  description: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
  address: z.string().optional(),
  google_place_id: z.string().optional(),
});

export const branchSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Только строчные буквы, цифры и дефис'),
  address: z.string().optional(),
  phone: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  check_in_radius_meters: z.coerce.number().min(50).max(5000).optional(),
  timezone: z.string().optional(),
  work_start_time: z.string().optional(),
  work_end_time: z.string().optional(),
  weekly_hours_target: z.coerce.number().min(1).max(168).optional(),
});

export const hallSchema = z.object({
  name: z.string().min(1, 'Введите название зала'),
  description: z.string().optional(),
  floor: z.coerce.number().int().optional(),
  sort_order: z.coerce.number().int().optional(),
});

export const tableSchema = z.object({
  number: z.coerce.number().int().min(1, 'Номер стола обязателен'),
  capacity: z.coerce.number().int().min(1).optional(),
});

export const menuCategorySchema = z.object({
  name: z.string().min(1, 'Введите название категории'),
  description: z.string().optional(),
  sort_order: z.coerce.number().int().optional(),
});

export const menuItemSchema = z.object({
  category_id: z.string().uuid(),
  name: z.string().min(1, 'Введите название блюда'),
  description: z.string().optional(),
  price: z.coerce.number().min(0, 'Цена не может быть отрицательной'),
  image_url: z.string().optional(),
  weight: z.string().optional(),
  ingredients: z.string().optional(),
  is_spicy: z.boolean().default(false),
  is_available: z.boolean().default(true),
  sort_order: z.coerce.number().int().optional(),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  food_rating: z.coerce.number().int().min(1).max(5).optional(),
  service_rating: z.coerce.number().int().min(1).max(5).optional(),
  comment: z.string().optional(),
  customer_name: z.string().optional(),
  phone: z.string().optional(),
});

export const waiterCallSchema = z.object({
  table_id: z.string().uuid(),
  branch_id: z.string().uuid(),
  restaurant_id: z.string().uuid(),
});

export const staffSchema = z.object({
  full_name: z.string().min(2, 'Введите ФИО'),
  phone: z.string().min(5, 'Введите телефон'),
  role: z.enum(['waiter', 'cashier', 'administrator', 'manager', 'cook', 'bartender', 'host', 'courier']),
  pin_code: z.string().min(4).max(6).optional().or(z.literal('')),
  branch_id: z.string().uuid(),
});

export const staffCheckInSchema = z.object({
  identifier: z.string().min(1, 'Введите PIN или телефон'),
  branch_code: z.string().min(1),
  check_in_lat: z.number().optional(),
  check_in_lng: z.number().optional(),
  device_info: z.string().optional(),
});

export const shiftSchema = z.object({
  staff_id: z.string().uuid(),
  shift_date: z.string(),
  start_time: z.string(),
  end_time: z.string(),
});

export const telegramSettingsSchema = z.object({
  chat_id: z.string().min(1, 'Введите Chat ID'),
  bot_token: z.string().optional(),
  notify_reviews: z.boolean().default(true),
  notify_negative_reviews: z.boolean().default(true),
  notify_waiter_calls: z.boolean().default(true),
  notify_staff_checkin: z.boolean().default(false),
  notify_staff_late: z.boolean().default(true),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type RestaurantInput = z.infer<typeof restaurantSchema>;
export type BranchInput = z.infer<typeof branchSchema>;
export type HallInput = z.infer<typeof hallSchema>;
export type TableInput = z.infer<typeof tableSchema>;
export type MenuCategoryInput = z.infer<typeof menuCategorySchema>;
export type MenuItemInput = z.infer<typeof menuItemSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type WaiterCallInput = z.infer<typeof waiterCallSchema>;
export type StaffInput = z.infer<typeof staffSchema>;
export type StaffCheckInInput = z.infer<typeof staffCheckInSchema>;
export type ShiftInput = z.infer<typeof shiftSchema>;
export type TelegramSettingsInput = z.infer<typeof telegramSettingsSchema>;
