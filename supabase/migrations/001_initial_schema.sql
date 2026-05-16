-- ============================================================================
-- Foodlink 2.1 — Initial Database Schema
-- Restaurant SaaS Platform
-- ============================================================================

-- ============================================================================
-- SECTION 1: CUSTOM ENUM TYPES
-- ============================================================================

CREATE TYPE user_role AS ENUM (
  'super_admin',
  'restaurant_admin',
  'branch_manager',
  'staff',
  'client'
);

CREATE TYPE staff_role AS ENUM (
  'waiter',
  'cashier',
  'administrator',
  'manager',
  'cook',
  'bartender',
  'host',
  'courier'
);

CREATE TYPE waiter_call_status AS ENUM (
  'pending',
  'accepted',
  'completed',
  'cancelled'
);

CREATE TYPE review_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'flagged'
);

CREATE TYPE review_sentiment AS ENUM (
  'positive',
  'negative',
  'neutral'
);

CREATE TYPE attendance_status AS ENUM (
  'checked_in',
  'on_break',
  'checked_out',
  'late',
  'absent'
);

CREATE TYPE check_in_method AS ENUM (
  'qr_code',
  'telegram',
  'web_app',
  'manual'
);

CREATE TYPE shift_status AS ENUM (
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
  'missed'
);

CREATE TYPE subscription_plan AS ENUM (
  'basic',
  'pro',
  'enterprise'
);

CREATE TYPE subscription_status AS ENUM (
  'active',
  'expired',
  'cancelled',
  'trial'
);

CREATE TYPE notification_type AS ENUM (
  'negative_review',
  'new_review',
  'waiter_call',
  'staff_check_in',
  'staff_late',
  'staff_check_out',
  'long_break'
);

-- ============================================================================
-- SECTION 2: UTILITY FUNCTIONS
-- ============================================================================

-- Automatically set updated_at on row modification
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-create a profile row when a new auth.users record is inserted
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- SECTION 3: TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 3.1 Profiles
-- ----------------------------------------------------------------------------
CREATE TABLE profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email      text UNIQUE NOT NULL,
  full_name  text,
  role       user_role NOT NULL DEFAULT 'client',
  avatar_url text,
  phone      text,
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.2 Restaurants
-- ----------------------------------------------------------------------------
CREATE TABLE restaurants (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id        uuid REFERENCES profiles(id) ON DELETE SET NULL,
  name            text NOT NULL,
  slug            text UNIQUE NOT NULL,
  description     text,
  logo_url        text,
  cover_url       text,
  phone           text,
  email           text,
  website         text,
  address         text,
  google_place_id text,
  is_active       boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.3 Branches
-- ----------------------------------------------------------------------------
CREATE TABLE branches (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id         uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name                  text NOT NULL,
  slug                  text NOT NULL,
  address               text,
  phone                 text,
  latitude              double precision,
  longitude             double precision,
  check_in_radius_meters integer NOT NULL DEFAULT 200,
  timezone              text NOT NULL DEFAULT 'Asia/Tashkent',
  is_active             boolean NOT NULL DEFAULT true,
  staff_qr_code         text UNIQUE,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),

  UNIQUE (restaurant_id, slug)
);

-- ----------------------------------------------------------------------------
-- 3.4 Halls
-- ----------------------------------------------------------------------------
CREATE TABLE halls (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id     uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name          text NOT NULL,
  description   text,
  floor         integer NOT NULL DEFAULT 1,
  sort_order    integer NOT NULL DEFAULT 0,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.5 Restaurant Tables
-- ----------------------------------------------------------------------------
CREATE TABLE restaurant_tables (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hall_id       uuid NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
  branch_id     uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  number        integer NOT NULL,
  code          text UNIQUE NOT NULL,
  capacity      integer NOT NULL DEFAULT 4,
  qr_code_url   text,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  UNIQUE (hall_id, number)
);

-- ----------------------------------------------------------------------------
-- 3.6 QR Codes
-- ----------------------------------------------------------------------------
CREATE TABLE qr_codes (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id       uuid NOT NULL REFERENCES restaurant_tables(id) ON DELETE CASCADE,
  branch_id      uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  restaurant_id  uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  qr_data        text NOT NULL,
  qr_image_url   text,
  scan_count     integer NOT NULL DEFAULT 0,
  last_scanned_at timestamptz,
  is_active      boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.7 Menu Categories
-- ----------------------------------------------------------------------------
CREATE TABLE menu_categories (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id     uuid REFERENCES branches(id) ON DELETE CASCADE,
  name          text NOT NULL,
  description   text,
  sort_order    integer NOT NULL DEFAULT 0,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.8 Menu Items
-- ----------------------------------------------------------------------------
CREATE TABLE menu_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id   uuid NOT NULL REFERENCES menu_categories(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id     uuid REFERENCES branches(id) ON DELETE CASCADE,
  name          text NOT NULL,
  description   text,
  price         decimal(10,2) NOT NULL,
  image_url     text,
  weight        text,
  ingredients   text,
  is_spicy      boolean NOT NULL DEFAULT false,
  is_available  boolean NOT NULL DEFAULT true,
  sort_order    integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.9 Staff (defined before reviews/waiter_calls that reference it)
-- ----------------------------------------------------------------------------
CREATE TABLE staff (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid REFERENCES profiles(id) ON DELETE SET NULL,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id     uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  full_name     text NOT NULL,
  phone         text,
  role          staff_role NOT NULL,
  avatar_url    text,
  pin_code      text,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.10 Reviews
-- ----------------------------------------------------------------------------
CREATE TABLE reviews (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id  uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id      uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  hall_id        uuid REFERENCES halls(id) ON DELETE SET NULL,
  table_id       uuid REFERENCES restaurant_tables(id) ON DELETE SET NULL,
  rating         integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  food_rating    integer CHECK (food_rating >= 1 AND food_rating <= 5),
  service_rating integer CHECK (service_rating >= 1 AND service_rating <= 5),
  comment        text,
  customer_name  text,
  phone          text,
  status         review_status NOT NULL DEFAULT 'pending',
  sentiment      review_sentiment,
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.11 Waiter Calls
-- ----------------------------------------------------------------------------
CREATE TABLE waiter_calls (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id    uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id        uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  hall_id          uuid REFERENCES halls(id) ON DELETE SET NULL,
  table_id         uuid NOT NULL REFERENCES restaurant_tables(id) ON DELETE CASCADE,
  status           waiter_call_status NOT NULL DEFAULT 'pending',
  assigned_staff_id uuid REFERENCES staff(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  completed_at     timestamptz
);

-- ----------------------------------------------------------------------------
-- 3.12 Staff Attendance
-- ----------------------------------------------------------------------------
CREATE TABLE staff_attendance (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id        uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  restaurant_id   uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id       uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  check_in_at     timestamptz NOT NULL DEFAULT now(),
  check_out_at    timestamptz,
  check_in_method check_in_method NOT NULL,
  check_out_method check_in_method,
  check_in_lat    double precision,
  check_in_lng    double precision,
  check_out_lat   double precision,
  check_out_lng   double precision,
  device_info     text,
  ip_address      text,
  selfie_url      text,
  status          attendance_status NOT NULL DEFAULT 'checked_in',
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.13 Staff Breaks
-- ----------------------------------------------------------------------------
CREATE TABLE staff_breaks (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_id    uuid NOT NULL REFERENCES staff_attendance(id) ON DELETE CASCADE,
  staff_id         uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  break_start      timestamptz NOT NULL DEFAULT now(),
  break_end        timestamptz,
  duration_minutes integer,
  created_at       timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.14 Shifts
-- ----------------------------------------------------------------------------
CREATE TABLE shifts (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id     uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  staff_id      uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  shift_date    date NOT NULL,
  start_time    time NOT NULL,
  end_time      time NOT NULL,
  status        shift_status NOT NULL DEFAULT 'scheduled',
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.15 Notifications
-- ----------------------------------------------------------------------------
CREATE TABLE notifications (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id     uuid REFERENCES branches(id) ON DELETE CASCADE,
  type          notification_type NOT NULL,
  title         text NOT NULL,
  message       text,
  data          jsonb NOT NULL DEFAULT '{}',
  is_read       boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.16 Subscriptions
-- ----------------------------------------------------------------------------
CREATE TABLE subscriptions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE UNIQUE,
  plan          subscription_plan NOT NULL DEFAULT 'basic',
  status        subscription_status NOT NULL DEFAULT 'trial',
  started_at    timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz,
  max_branches  integer NOT NULL DEFAULT 1,
  max_tables    integer NOT NULL DEFAULT 10,
  max_staff     integer NOT NULL DEFAULT 5,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3.17 Telegram Settings
-- ----------------------------------------------------------------------------
CREATE TABLE telegram_settings (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id           uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  branch_id               uuid NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  chat_id                 text NOT NULL,
  bot_token               text,
  is_active               boolean NOT NULL DEFAULT true,
  notify_reviews          boolean NOT NULL DEFAULT true,
  notify_negative_reviews boolean NOT NULL DEFAULT true,
  notify_waiter_calls     boolean NOT NULL DEFAULT true,
  notify_staff_checkin    boolean NOT NULL DEFAULT false,
  notify_staff_late       boolean NOT NULL DEFAULT true,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now(),

  UNIQUE (restaurant_id, branch_id)
);

-- ============================================================================
-- SECTION 4: INDEXES
-- ============================================================================

-- profiles
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_is_active ON profiles(is_active);

-- restaurants
CREATE INDEX idx_restaurants_owner_id ON restaurants(owner_id);
CREATE INDEX idx_restaurants_slug ON restaurants(slug);
CREATE INDEX idx_restaurants_is_active ON restaurants(is_active);

-- branches
CREATE INDEX idx_branches_restaurant_id ON branches(restaurant_id);
CREATE INDEX idx_branches_slug ON branches(restaurant_id, slug);
CREATE INDEX idx_branches_is_active ON branches(is_active);

-- halls
CREATE INDEX idx_halls_branch_id ON halls(branch_id);
CREATE INDEX idx_halls_restaurant_id ON halls(restaurant_id);

-- restaurant_tables
CREATE INDEX idx_restaurant_tables_hall_id ON restaurant_tables(hall_id);
CREATE INDEX idx_restaurant_tables_branch_id ON restaurant_tables(branch_id);
CREATE INDEX idx_restaurant_tables_restaurant_id ON restaurant_tables(restaurant_id);
CREATE INDEX idx_restaurant_tables_code ON restaurant_tables(code);

-- qr_codes
CREATE INDEX idx_qr_codes_table_id ON qr_codes(table_id);
CREATE INDEX idx_qr_codes_branch_id ON qr_codes(branch_id);
CREATE INDEX idx_qr_codes_restaurant_id ON qr_codes(restaurant_id);
CREATE INDEX idx_qr_codes_is_active ON qr_codes(is_active);

-- menu_categories
CREATE INDEX idx_menu_categories_restaurant_id ON menu_categories(restaurant_id);
CREATE INDEX idx_menu_categories_branch_id ON menu_categories(branch_id);
CREATE INDEX idx_menu_categories_sort_order ON menu_categories(sort_order);

-- menu_items
CREATE INDEX idx_menu_items_category_id ON menu_items(category_id);
CREATE INDEX idx_menu_items_restaurant_id ON menu_items(restaurant_id);
CREATE INDEX idx_menu_items_branch_id ON menu_items(branch_id);
CREATE INDEX idx_menu_items_is_available ON menu_items(is_available);
CREATE INDEX idx_menu_items_sort_order ON menu_items(sort_order);

-- staff
CREATE INDEX idx_staff_user_id ON staff(user_id);
CREATE INDEX idx_staff_restaurant_id ON staff(restaurant_id);
CREATE INDEX idx_staff_branch_id ON staff(branch_id);
CREATE INDEX idx_staff_role ON staff(role);
CREATE INDEX idx_staff_is_active ON staff(is_active);

-- reviews
CREATE INDEX idx_reviews_restaurant_id ON reviews(restaurant_id);
CREATE INDEX idx_reviews_branch_id ON reviews(branch_id);
CREATE INDEX idx_reviews_table_id ON reviews(table_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_sentiment ON reviews(sentiment);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- waiter_calls
CREATE INDEX idx_waiter_calls_restaurant_id ON waiter_calls(restaurant_id);
CREATE INDEX idx_waiter_calls_branch_id ON waiter_calls(branch_id);
CREATE INDEX idx_waiter_calls_table_id ON waiter_calls(table_id);
CREATE INDEX idx_waiter_calls_status ON waiter_calls(status);
CREATE INDEX idx_waiter_calls_assigned_staff_id ON waiter_calls(assigned_staff_id);
CREATE INDEX idx_waiter_calls_created_at ON waiter_calls(created_at DESC);

-- staff_attendance
CREATE INDEX idx_staff_attendance_staff_id ON staff_attendance(staff_id);
CREATE INDEX idx_staff_attendance_restaurant_id ON staff_attendance(restaurant_id);
CREATE INDEX idx_staff_attendance_branch_id ON staff_attendance(branch_id);
CREATE INDEX idx_staff_attendance_status ON staff_attendance(status);
CREATE INDEX idx_staff_attendance_check_in_at ON staff_attendance(check_in_at DESC);

-- staff_breaks
CREATE INDEX idx_staff_breaks_attendance_id ON staff_breaks(attendance_id);
CREATE INDEX idx_staff_breaks_staff_id ON staff_breaks(staff_id);

-- shifts
CREATE INDEX idx_shifts_restaurant_id ON shifts(restaurant_id);
CREATE INDEX idx_shifts_branch_id ON shifts(branch_id);
CREATE INDEX idx_shifts_staff_id ON shifts(staff_id);
CREATE INDEX idx_shifts_shift_date ON shifts(shift_date);
CREATE INDEX idx_shifts_status ON shifts(status);

-- notifications
CREATE INDEX idx_notifications_restaurant_id ON notifications(restaurant_id);
CREATE INDEX idx_notifications_branch_id ON notifications(branch_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- subscriptions
CREATE INDEX idx_subscriptions_restaurant_id ON subscriptions(restaurant_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_expires_at ON subscriptions(expires_at);

-- telegram_settings
CREATE INDEX idx_telegram_settings_restaurant_id ON telegram_settings(restaurant_id);
CREATE INDEX idx_telegram_settings_branch_id ON telegram_settings(branch_id);

-- ============================================================================
-- SECTION 5: TRIGGERS
-- ============================================================================

-- 5.1 updated_at triggers for every table that has an updated_at column

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_restaurants_updated_at
  BEFORE UPDATE ON restaurants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_branches_updated_at
  BEFORE UPDATE ON branches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_halls_updated_at
  BEFORE UPDATE ON halls
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_restaurant_tables_updated_at
  BEFORE UPDATE ON restaurant_tables
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_qr_codes_updated_at
  BEFORE UPDATE ON qr_codes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_menu_categories_updated_at
  BEFORE UPDATE ON menu_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_menu_items_updated_at
  BEFORE UPDATE ON menu_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_staff_updated_at
  BEFORE UPDATE ON staff
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_shifts_updated_at
  BEFORE UPDATE ON shifts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_telegram_settings_updated_at
  BEFORE UPDATE ON telegram_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 5.2 Auto-create profile on new auth.users signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- SECTION 6: ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on every table
ALTER TABLE profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants       ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches          ENABLE ROW LEVEL SECURITY;
ALTER TABLE halls             ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes          ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories   ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff             ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews           ENABLE ROW LEVEL SECURITY;
ALTER TABLE waiter_calls      ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_attendance  ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_breaks      ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts            ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications     ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE telegram_settings ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Helper: check if the current user is a super_admin
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'super_admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---------------------------------------------------------------------------
-- Helper: check if the current user owns a given restaurant
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION is_restaurant_owner(r_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM restaurants
    WHERE id = r_id AND owner_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---------------------------------------------------------------------------
-- Helper: check if the current user is owner or a manager of a restaurant
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION is_restaurant_manager(r_id uuid)
RETURNS boolean AS $$
  SELECT is_restaurant_owner(r_id) OR EXISTS (
    SELECT 1 FROM staff
    WHERE restaurant_id = r_id
      AND user_id = auth.uid()
      AND role IN ('manager', 'administrator')
      AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---------------------------------------------------------------------------
-- 6.1 profiles
-- ---------------------------------------------------------------------------
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Super admins can view all profiles"
  ON profiles FOR SELECT
  USING (is_super_admin());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Super admins can update any profile"
  ON profiles FOR UPDATE
  USING (is_super_admin());

-- ---------------------------------------------------------------------------
-- 6.2 restaurants
-- ---------------------------------------------------------------------------
CREATE POLICY "Public can view active restaurants"
  ON restaurants FOR SELECT
  USING (is_active = true);

CREATE POLICY "Owners can view own restaurants"
  ON restaurants FOR SELECT
  USING (owner_id = auth.uid());

CREATE POLICY "Super admins can view all restaurants"
  ON restaurants FOR SELECT
  USING (is_super_admin());

CREATE POLICY "Authenticated users can create restaurants"
  ON restaurants FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Owners can update own restaurants"
  ON restaurants FOR UPDATE
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Super admins can update any restaurant"
  ON restaurants FOR UPDATE
  USING (is_super_admin());

CREATE POLICY "Owners can delete own restaurants"
  ON restaurants FOR DELETE
  USING (owner_id = auth.uid());

CREATE POLICY "Super admins can delete any restaurant"
  ON restaurants FOR DELETE
  USING (is_super_admin());

-- ---------------------------------------------------------------------------
-- 6.3 branches
-- ---------------------------------------------------------------------------
CREATE POLICY "Public can view active branches"
  ON branches FOR SELECT
  USING (is_active = true);

CREATE POLICY "Restaurant managers can view all branches"
  ON branches FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can create branches"
  ON branches FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update branches"
  ON branches FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete branches"
  ON branches FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.4 halls
-- ---------------------------------------------------------------------------
CREATE POLICY "Public can view active halls"
  ON halls FOR SELECT
  USING (is_active = true);

CREATE POLICY "Restaurant managers can view all halls"
  ON halls FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can create halls"
  ON halls FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update halls"
  ON halls FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete halls"
  ON halls FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.5 restaurant_tables
-- ---------------------------------------------------------------------------
CREATE POLICY "Public can view active tables"
  ON restaurant_tables FOR SELECT
  USING (is_active = true);

CREATE POLICY "Restaurant managers can view all tables"
  ON restaurant_tables FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can create tables"
  ON restaurant_tables FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update tables"
  ON restaurant_tables FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete tables"
  ON restaurant_tables FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.6 qr_codes
-- ---------------------------------------------------------------------------
CREATE POLICY "Public can view active QR codes"
  ON qr_codes FOR SELECT
  USING (is_active = true);

CREATE POLICY "Restaurant managers can view all QR codes"
  ON qr_codes FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can create QR codes"
  ON qr_codes FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update QR codes"
  ON qr_codes FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete QR codes"
  ON qr_codes FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.7 menu_categories
-- ---------------------------------------------------------------------------
CREATE POLICY "Public can view active menu categories"
  ON menu_categories FOR SELECT
  USING (is_active = true);

CREATE POLICY "Restaurant managers can view all menu categories"
  ON menu_categories FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can create menu categories"
  ON menu_categories FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update menu categories"
  ON menu_categories FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete menu categories"
  ON menu_categories FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.8 menu_items
-- ---------------------------------------------------------------------------
CREATE POLICY "Public can view available menu items"
  ON menu_items FOR SELECT
  USING (is_available = true);

CREATE POLICY "Restaurant managers can view all menu items"
  ON menu_items FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can create menu items"
  ON menu_items FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update menu items"
  ON menu_items FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete menu items"
  ON menu_items FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.9 reviews
-- ---------------------------------------------------------------------------
CREATE POLICY "Anyone can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Restaurant owners can view their reviews"
  ON reviews FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Super admins can view all reviews"
  ON reviews FOR SELECT
  USING (is_super_admin());

CREATE POLICY "Restaurant managers can update reviews"
  ON reviews FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.10 waiter_calls
-- ---------------------------------------------------------------------------
CREATE POLICY "Anyone can create waiter calls"
  ON waiter_calls FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Restaurant managers can view waiter calls"
  ON waiter_calls FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update waiter calls"
  ON waiter_calls FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.11 staff
-- ---------------------------------------------------------------------------
CREATE POLICY "Restaurant managers can view staff"
  ON staff FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Staff can view own record"
  ON staff FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Restaurant managers can create staff"
  ON staff FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update staff"
  ON staff FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete staff"
  ON staff FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.12 staff_attendance
-- ---------------------------------------------------------------------------
CREATE POLICY "Staff can insert own attendance"
  ON staff_attendance FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM staff
      WHERE staff.id = staff_attendance.staff_id
        AND staff.user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can view own attendance"
  ON staff_attendance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM staff
      WHERE staff.id = staff_attendance.staff_id
        AND staff.user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can update own attendance"
  ON staff_attendance FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM staff
      WHERE staff.id = staff_attendance.staff_id
        AND staff.user_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant managers can view attendance"
  ON staff_attendance FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can manage attendance"
  ON staff_attendance FOR ALL
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.13 staff_breaks
-- ---------------------------------------------------------------------------
CREATE POLICY "Staff can insert own breaks"
  ON staff_breaks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM staff
      WHERE staff.id = staff_breaks.staff_id
        AND staff.user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can view own breaks"
  ON staff_breaks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM staff
      WHERE staff.id = staff_breaks.staff_id
        AND staff.user_id = auth.uid()
    )
  );

CREATE POLICY "Staff can update own breaks"
  ON staff_breaks FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM staff
      WHERE staff.id = staff_breaks.staff_id
        AND staff.user_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant managers can view breaks"
  ON staff_breaks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM staff_attendance sa
      JOIN staff s ON s.id = sa.staff_id
      WHERE sa.id = staff_breaks.attendance_id
        AND is_restaurant_manager(sa.restaurant_id)
    )
  );

CREATE POLICY "Restaurant managers can manage breaks"
  ON staff_breaks FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM staff_attendance sa
      WHERE sa.id = staff_breaks.attendance_id
        AND is_restaurant_manager(sa.restaurant_id)
    )
  );

-- ---------------------------------------------------------------------------
-- 6.14 shifts
-- ---------------------------------------------------------------------------
CREATE POLICY "Restaurant managers can view shifts"
  ON shifts FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "Staff can view own shifts"
  ON shifts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM staff
      WHERE staff.id = shifts.staff_id
        AND staff.user_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant managers can create shifts"
  ON shifts FOR INSERT
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can update shifts"
  ON shifts FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

CREATE POLICY "Restaurant managers can delete shifts"
  ON shifts FOR DELETE
  USING (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.15 notifications
-- ---------------------------------------------------------------------------
CREATE POLICY "Restaurant owners can view own notifications"
  ON notifications FOR SELECT
  USING (is_restaurant_manager(restaurant_id));

CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can mark own notifications read"
  ON notifications FOR UPDATE
  USING (is_restaurant_manager(restaurant_id))
  WITH CHECK (is_restaurant_manager(restaurant_id));

-- ---------------------------------------------------------------------------
-- 6.16 subscriptions
-- ---------------------------------------------------------------------------
CREATE POLICY "Restaurant owners can view own subscription"
  ON subscriptions FOR SELECT
  USING (is_restaurant_owner(restaurant_id));

CREATE POLICY "Super admins can view all subscriptions"
  ON subscriptions FOR SELECT
  USING (is_super_admin());

CREATE POLICY "Super admins can create subscriptions"
  ON subscriptions FOR INSERT
  WITH CHECK (is_super_admin());

CREATE POLICY "Super admins can update subscriptions"
  ON subscriptions FOR UPDATE
  USING (is_super_admin());

CREATE POLICY "Super admins can delete subscriptions"
  ON subscriptions FOR DELETE
  USING (is_super_admin());

-- ---------------------------------------------------------------------------
-- 6.17 telegram_settings
-- ---------------------------------------------------------------------------
CREATE POLICY "Restaurant owners can view telegram settings"
  ON telegram_settings FOR SELECT
  USING (is_restaurant_owner(restaurant_id));

CREATE POLICY "Restaurant owners can create telegram settings"
  ON telegram_settings FOR INSERT
  WITH CHECK (is_restaurant_owner(restaurant_id));

CREATE POLICY "Restaurant owners can update telegram settings"
  ON telegram_settings FOR UPDATE
  USING (is_restaurant_owner(restaurant_id))
  WITH CHECK (is_restaurant_owner(restaurant_id));

CREATE POLICY "Restaurant owners can delete telegram settings"
  ON telegram_settings FOR DELETE
  USING (is_restaurant_owner(restaurant_id));

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
