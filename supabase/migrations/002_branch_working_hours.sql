-- Add working hours to branches
ALTER TABLE branches ADD COLUMN IF NOT EXISTS work_start_time time DEFAULT '09:00';
ALTER TABLE branches ADD COLUMN IF NOT EXISTS work_end_time time DEFAULT '23:00';
ALTER TABLE branches ADD COLUMN IF NOT EXISTS weekly_hours_target integer DEFAULT 40;
