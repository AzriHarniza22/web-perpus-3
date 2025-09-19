# Database Setup Guide

Panduan lengkap untuk setup database Supabase untuk Library Reservation System.

## 📋 Prerequisites

1. Akun Supabase (https://supabase.com)
2. Project Supabase yang sudah dibuat
3. Akses ke Supabase Dashboard

## 🚀 Quick Setup

### Langkah 1: Buka SQL Editor
1. Login ke Supabase Dashboard
2. Pilih project Anda
3. Klik menu **SQL Editor** di sidebar kiri
4. Klik **New Query**

### Langkah 2: Jalankan Schema Database
1. Copy seluruh isi file `database/setup.sql`
2. Paste ke SQL Editor
3. Klik **Run** atau tekan **Ctrl+Enter**

### Langkah 3: Verifikasi Setup
Jalankan query berikut satu per satu untuk memastikan setup berhasil:

```sql
-- Check custom types
SELECT typname FROM pg_type WHERE typname IN ('user_role', 'room_type', 'reservation_status');

-- Check tables
SELECT tablename FROM pg_tables WHERE tablename IN ('profiles', 'rooms', 'reservations');

-- Check trigger
SELECT tgname FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Check RLS policies
SELECT tablename, policyname FROM pg_policies WHERE tablename IN ('profiles', 'rooms', 'reservations');
```

## 🔍 Detailed Setup Steps

### Step 1: Enable Extensions
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### Step 2: Create Custom Types
```sql
CREATE TYPE user_role AS ENUM ('admin', 'staff', 'member');
CREATE TYPE room_type AS ENUM (
  'library_theater',
  'aula_full',
  'aula_half',
  'inklusi_sosial',
  'ruang_rapat',
  'library_tour',
  'library_stage_outdoor'
);
CREATE TYPE reservation_status AS ENUM ('pending', 'approved', 'rejected', 'completed');
```

### Step 3: Create Tables
```sql
-- Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role DEFAULT 'member',
  institution TEXT,
  member_id TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rooms table
CREATE TABLE rooms (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  type room_type NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  description TEXT,
  facilities TEXT[] DEFAULT '{}',
  rules TEXT,
  images TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reservations table
CREATE TABLE reservations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE NOT NULL,
  event_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  estimated_guests INTEGER NOT NULL CHECK (estimated_guests > 0),
  institution TEXT NOT NULL,
  additional_notes TEXT,
  status reservation_status DEFAULT 'pending',
  rejection_reason TEXT,
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT valid_date_range CHECK (end_date >= start_date),
  CONSTRAINT valid_time_range CHECK (
    CASE
      WHEN start_date = end_date THEN end_time > start_time
      ELSE true
    END
  ),
  CONSTRAINT future_booking CHECK (start_date > CURRENT_DATE)
);
```

### Step 4: Create Indexes
```sql
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_rooms_type ON rooms(type);
CREATE INDEX idx_rooms_is_active ON rooms(is_active);
CREATE INDEX idx_reservations_user_id ON reservations(user_id);
CREATE INDEX idx_reservations_room_id ON reservations(room_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_date_range ON reservations(start_date, end_date);
```

### Step 5: Create Triggers
```sql
-- Updated at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reservations_updated_at BEFORE UPDATE ON reservations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Step 6: Enable Row Level Security
```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
```

### Step 7: Create RLS Policies
```sql
-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update all profiles" ON profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Rooms policies
CREATE POLICY "Anyone can view active rooms" ON rooms
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage all rooms" ON rooms
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Staff can view all rooms" ON rooms
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

-- Reservations policies
CREATE POLICY "Users can view their own reservations" ON reservations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own reservations" ON reservations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pending reservations" ON reservations
  FOR UPDATE USING (
    auth.uid() = user_id AND status = 'pending'
  );

CREATE POLICY "Admins can view all reservations" ON reservations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update all reservations" ON reservations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Staff can view all reservations" ON reservations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );

CREATE POLICY "Staff can update reservation status" ON reservations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'staff')
    )
  );
```

### Step 8: Create User Registration Trigger
```sql
-- Function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role, institution, phone, member_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'member'),
    COALESCE(NEW.raw_user_meta_data->>'institution', NULL),
    COALESCE(NEW.raw_user_meta_data->>'phone', NULL),
    COALESCE(NEW.raw_user_meta_data->>'member_id', NULL)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### Step 9: Create Conflict Detection Function
```sql
-- Function to check for reservation conflicts
CREATE OR REPLACE FUNCTION check_reservation_conflict(
  p_room_id UUID,
  p_start_date DATE,
  p_end_date DATE,
  p_start_time TIME,
  p_end_time TIME,
  p_reservation_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  conflict_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO conflict_count
  FROM reservations
  WHERE room_id = p_room_id
    AND status IN ('pending', 'approved')
    AND (p_reservation_id IS NULL OR id != p_reservation_id)
    AND (
      (start_date <= p_end_date AND end_date >= p_start_date)
      AND (
        (start_date < p_start_date OR end_date > p_end_date) OR
        (start_date = p_start_date AND end_date = p_end_date AND
         (start_time < p_end_time AND end_time > p_start_time)) OR
        (start_date = p_start_date AND end_date > p_end_date AND start_time < p_end_time) OR
        (start_date < p_start_date AND end_date = p_end_date AND end_time > p_start_time)
      )
    );

  RETURN conflict_count > 0;
END;
$$ LANGUAGE plpgsql;
```

### Step 10: Insert Sample Data
```sql
-- Insert sample rooms
INSERT INTO rooms (name, type, capacity, description, facilities, rules, images) VALUES
(
  'Library Theater',
  'library_theater',
  150,
  'Modern theater with state-of-the-art audio-visual equipment, perfect for presentations, seminars, and cultural events.',
  ARRAY['Proyektor', 'Sound System', 'Stage', 'AC', 'Microphone', 'Lighting System'],
  'No food or drinks allowed. Smoking is prohibited. Please maintain silence during events.',
  ARRAY['theater1.jpg', 'theater2.jpg', 'theater3.jpg']
),
(
  'Aula Gedung (Full)',
  'aula_full',
  350,
  'Large multipurpose hall suitable for conferences, exhibitions, and major events.',
  ARRAY['AC', 'Sound System', 'Catering Facility', 'Stage', 'Parking Area', 'WiFi'],
  'Catering must be arranged through approved vendors. Setup and cleanup required.',
  ARRAY['aula_full1.jpg', 'aula_full2.jpg']
),
(
  'Aula Gedung (Setengah)',
  'aula_half',
  175,
  'Half section of the main hall with flexible partitioning for medium-sized events.',
  ARRAY['AC', 'Sound System', 'Flexible Partisi', 'WiFi', 'Projector'],
  'Partition setup must be requested in advance. No permanent installations allowed.',
  ARRAY['aula_half1.jpg', 'aula_half2.jpg']
),
(
  'Ruang Inklusi Sosial',
  'inklusi_sosial',
  30,
  'Accessible meeting room designed for inclusive gatherings and community programs.',
  ARRAY['Wheelchair Accessible', 'Assistive Technology', 'AC', 'WiFi', 'Whiteboard'],
  'Priority given to community and accessibility programs. Assistive devices available upon request.',
  ARRAY['inklusi1.jpg', 'inklusi2.jpg']
),
(
  'Ruang Rapat',
  'ruang_rapat',
  20,
  'Professional meeting room equipped for business meetings and video conferences.',
  ARRAY['Video Conference', 'Whiteboard', 'AC', 'WiFi', 'Projector', 'Conference Table'],
  'Professional attire required. Video conference equipment must be tested before use.',
  ARRAY['rapat1.jpg', 'rapat2.jpg']
),
(
  'Library Stage Outdoor',
  'library_stage_outdoor',
  200,
  'Open-air stage perfect for outdoor events, cultural performances, and community gatherings.',
  ARRAY['Outdoor Stage', 'Sound System', 'Lighting', 'Weather Dependent'],
  'Weather dependent. Rain contingency plan required. Noise restrictions apply after 9 PM.',
  ARRAY['outdoor1.jpg', 'outdoor2.jpg', 'outdoor3.jpg']
);
```

## ✅ Verification Steps

### Test 1: Check Database Objects
```sql
-- Should return 3 rows
SELECT typname FROM pg_type WHERE typname IN ('user_role', 'room_type', 'reservation_status');

-- Should return 3 rows
SELECT tablename FROM pg_tables WHERE tablename IN ('profiles', 'rooms', 'reservations');

-- Should return 1 row
SELECT tgname FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Should return multiple rows
SELECT tablename, policyname FROM pg_policies WHERE tablename IN ('profiles', 'rooms', 'reservations');
```

### Test 2: Test User Registration
1. Coba register user baru dari aplikasi
2. Check apakah profile otomatis dibuat di table `profiles`
3. Verify bahwa user bisa login

### Test 3: Test Room Data
```sql
-- Should return 6 rows
SELECT name, type, capacity FROM rooms ORDER BY name;
```

## 🔧 Troubleshooting

### Error: "type 'user_role' does not exist"
**Solusi:** Jalankan ulang query untuk membuat custom types

### Error: "relation 'profiles' does not exist"
**Solusi:** Pastikan semua CREATE TABLE statements sudah dijalankan

### Error: "trigger 'on_auth_user_created' does not exist"
**Solusi:** Jalankan ulang CREATE TRIGGER statement

### Error: "policy already exists"
**Solusi:** Drop policy yang ada terlebih dahulu atau skip jika sudah ada

## 📞 Support

Jika mengalami masalah:
1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md) untuk solusi umum
2. Verify semua steps di atas sudah dijalankan dengan benar
3. Test dengan query verification yang disediakan

---

**🎉 Setelah setup database selesai, sistem Library Reservation siap digunakan!**