# Troubleshooting Guide

Panduan untuk mengatasi masalah umum dalam Library Reservation System.

## 🔧 Setup Issues

### Error: "Can't resolve '@mui/material-nextjs/v14-appRouter'"

**Solusi:**
```bash
npm install @mui/material-nextjs --legacy-peer-deps
```

### Error: "Can't resolve 'nodemailer'"

**Solusi:**
```bash
npm install nodemailer @types/nodemailer --legacy-peer-deps
```

### Error: "Can't resolve 'xlsx' atau 'jspdf'"

**Solusi:**
```bash
npm install xlsx jspdf html2canvas --legacy-peer-deps
```

## 🔐 Authentication Issues

### Error 500 saat Register: "database error saving user"

**Penyebab:**
1. Database schema belum dijalankan di Supabase
2. Trigger untuk membuat profile otomatis tidak berfungsi
3. Row Level Security policies bermasalah
4. Custom types belum dibuat

**Solusi Lengkap:**

#### 1. Setup Database Schema
1. Buka Supabase Dashboard → SQL Editor
2. Copy dan paste **SELURUH** isi file `database/setup.sql`
3. Jalankan query tersebut
4. Pastikan tidak ada error (semua query harus berhasil)

#### 2. Verifikasi Setup Database
Jalankan query berikut satu per satu di SQL Editor:

```sql
-- Check custom types
SELECT * FROM pg_type WHERE typname IN ('user_role', 'room_type', 'reservation_status');

-- Check tables
SELECT * FROM information_schema.tables WHERE table_name IN ('profiles', 'rooms', 'reservations');

-- Check trigger
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- Check function
SELECT * FROM pg_proc WHERE proname = 'handle_new_user';

-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename IN ('profiles', 'rooms', 'reservations');
```

#### 3. Periksa Environment Variables
Pastikan file `.env.local` memiliki konfigurasi yang benar:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

#### 4. Test Database Connection
Jalankan query berikut untuk memastikan database berfungsi:

```sql
-- Test basic queries
SELECT * FROM profiles LIMIT 1;
SELECT * FROM rooms LIMIT 1;
SELECT * FROM reservations LIMIT 1;

-- Test trigger function
SELECT handle_new_user();
```

#### 5. Manual Profile Creation (Fallback)
Jika trigger masih bermasalah, buat profile secara manual:

```sql
-- Ganti dengan data user yang baru register
INSERT INTO profiles (id, email, full_name, role, institution, phone, member_id)
VALUES (
  'user-uuid-here',
  'user@example.com',
  'User Name',
  'member',
  'Institution Name',
  '+628123456789',
  'MEMBER001'
);
```

#### 6. Reset Database (Development Only)
⚠️ **HATI-HATI**: Ini akan menghapus semua data

```sql
-- Drop existing objects
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();
DROP TABLE IF EXISTS reservations CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TYPE IF EXISTS reservation_status;
DROP TYPE IF EXISTS room_type;
DROP TYPE IF EXISTS user_role;

-- Jalankan ulang setup.sql
```

#### 7. Alternative: Disable RLS Temporarily
Untuk testing, Anda bisa disable RLS sementara:

```sql
-- ⚠️ Hanya untuk development!
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE rooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE reservations DISABLE ROW LEVEL SECURITY;
```

### Error: "User not found" setelah login

**Solusi:**
1. Pastikan trigger database berfungsi
2. Check apakah profile sudah dibuat di table `profiles`
3. Jika belum ada, buat manual menggunakan query di atas

### Error: "Invalid login credentials"

**Solusi:**
1. Pastikan email dan password benar
2. Check apakah email sudah dikonfirmasi (jika email confirmation aktif)
3. Reset password jika diperlukan

### Error: "User not found" setelah login

**Penyebab:** Profile tidak dibuat otomatis saat registrasi.

**Solusi:**
1. Pastikan trigger database berfungsi (lihat langkah di atas)
2. Atau buat profile secara manual di Supabase Dashboard → Table Editor

### Error: "Invalid login credentials"

**Penyebab:**
1. Email/password salah
2. User belum konfirmasi email (jika email confirmation aktif)

**Solusi:**
1. Periksa kembali email dan password
2. Jika email confirmation aktif, minta user untuk konfirmasi email terlebih dahulu
3. Atau disable email confirmation di Supabase Auth settings untuk development

## 🗄️ Database Issues

### Error: "relation 'profiles' does not exist"

**Solusi:**
Jalankan ulang schema database dari file `database/setup.sql`

### Error: "permission denied for table profiles"

**Penyebab:** Row Level Security (RLS) policy tidak dikonfigurasi dengan benar.

**Solusi:**
1. Pastikan RLS policies sudah dibuat dengan benar
2. Periksa apakah user sudah login dan memiliki session yang valid

### Error: "duplicate key value violates unique constraint"

**Penyebab:** User sudah terdaftar atau data duplikat.

**Solusi:**
1. Gunakan email yang berbeda
2. Hapus user lama jika perlu dari Supabase Auth users

## 🎨 UI/UX Issues

### Error: "Grid component issues"

**Solusi:** Pastikan menggunakan Grid tanpa `item` prop:

```tsx
// ❌ Salah
<Grid item xs={12}>

// ✅ Benar
<Grid xs={12}>
```

### Error: "Theme provider issues"

**Solusi:** Pastikan ThemeProvider wrap aplikasi dengan benar:

```tsx
import { ThemeProvider } from '@/contexts/ThemeContext'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

## 📧 Email/WhatsApp Issues

### Error: "Email configuration not found"

**Solusi:**
1. Email bersifat opsional, sistem akan berjalan tanpa email
2. Untuk mengaktifkan email, tambahkan konfigurasi SMTP di `.env.local`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### Error: "WhatsApp API error"

**Solusi:**
1. WhatsApp bersifat opsional
2. Untuk mengaktifkan WhatsApp, tambahkan konfigurasi API di `.env.local`:

```env
WHATSAPP_API_URL=your_whatsapp_api_url
WHATSAPP_API_TOKEN=your_whatsapp_api_token
```

## 🔄 Development Issues

### Error: "Module not found" untuk packages

**Solusi:**
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Error: "TypeScript compilation errors"

**Solusi:**
1. Periksa TypeScript errors di terminal
2. Pastikan semua imports benar
3. Restart development server: `npm run dev`

### Error: "Port 3000 already in use"

**Solusi:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

## 🚀 Production Issues

### Error: "Environment variables not found"

**Solusi:**
1. Pastikan semua environment variables sudah di-set di production
2. Untuk Vercel: Settings → Environment Variables
3. Untuk server lain: `.env.production` atau system environment variables

### Error: "Database connection failed"

**Solusi:**
1. Periksa Supabase URL dan keys
2. Pastikan database tidak dalam maintenance mode
3. Periksa network connectivity

## 📊 Analytics/Export Issues

### Error: "Chart rendering failed"

**Solusi:**
1. Pastikan data tersedia untuk chart
2. Periksa console untuk error JavaScript
3. Restart aplikasi

### Error: "Export failed"

**Solusi:**
1. Periksa permissions untuk file system (jika diperlukan)
2. Pastikan dependencies terinstall: `xlsx`, `jspdf`, `html2canvas`
3. Periksa console untuk error details

## 🔍 Debugging Tips

### 1. Check Browser Console
- Buka Developer Tools (F12)
- Periksa tab Console untuk error JavaScript
- Periksa tab Network untuk failed requests

### 2. Check Supabase Logs
- Buka Supabase Dashboard → Logs
- Periksa API logs untuk error details
- Periksa Database logs untuk query errors

### 3. Check Environment Variables
```bash
# Di terminal
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 4. Test Database Connection
```sql
-- Jalankan di Supabase SQL Editor
SELECT * FROM profiles LIMIT 1;
SELECT * FROM rooms LIMIT 1;
SELECT * FROM reservations LIMIT 1;
```

### 5. Clear Cache
```bash
# Clear Next.js cache
rm -rf .next

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## 📞 Getting Help

Jika masalah masih belum teratasi:

1. **Check GitHub Issues**: Cari masalah serupa yang sudah dilaporkan
2. **Create New Issue**: Laporkan masalah baru dengan detail lengkap
3. **Include Logs**: Sertakan error logs dan konfigurasi yang relevan
4. **Environment Info**: Sertakan versi Node.js, npm, dan OS

## 🚨 Emergency Fixes

### Reset Database (Development Only)
```sql
-- ⚠️ HATI-HATI: Ini akan menghapus semua data
DROP TABLE IF EXISTS reservations CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Jalankan ulang setup.sql
```

### Force User Creation (Development Only)
```sql
-- Buat user admin secara manual
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'admin@library.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);
```

#### 8. Quick Fix untuk Testing
Jika ingin cepat testing tanpa setup database lengkap:

```sql
-- 1. Disable RLS untuk profiles table
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- 2. Buat user admin manual
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'admin@library.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

-- 3. Buat profile untuk admin
INSERT INTO profiles (id, email, full_name, role)
SELECT id, email, 'Administrator', 'admin'
FROM auth.users WHERE email = 'admin@library.com';
```

**Testing Steps:**
1. Jalankan query di atas di Supabase SQL Editor
2. Restart aplikasi Next.js
3. Coba register user baru
4. Jika masih error, coba login dengan admin@library.com / password123

---

**Catatan**: Selalu backup data penting sebelum melakukan perubahan drastis pada database. Untuk production environment, konsultasikan dengan tim DevOps sebelum melakukan troubleshooting.
