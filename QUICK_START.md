# 🚀 Quick Start Guide

Panduan cepat untuk menjalankan Library Reservation System dalam 5 menit!

## ⚡ Langkah Cepat

### 1. Setup Database (2 menit)
```bash
# 1. Buka Supabase Dashboard → SQL Editor
# 2. Copy & paste isi file database/setup.sql
# 3. Klik Run
```

### 2. Configure Environment (1 menit)
Edit file `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Jalankan Aplikasi (30 detik)
```bash
npm install
npm run dev
```

### 4. Akses Sistem
- **Homepage**: http://localhost:3000
- **Register**: http://localhost:3000/auth/register
- **Login**: http://localhost:3000/auth/login

## 🧪 Testing Cepat

### Jika Register Error, gunakan Quick Fix:
```sql
-- Jalankan di Supabase SQL Editor
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'admin@library.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

INSERT INTO profiles (id, email, full_name, role)
SELECT id, email, 'Administrator', 'admin'
FROM auth.users WHERE email = 'admin@library.com';
```

### Test Login:
- **Email**: admin@library.com
- **Password**: password123

## 🎯 Fitur yang Bisa Dicoba

### 1. User Registration & Login
- Register akun baru
- Login dengan credentials
- Role-based access (Admin/Staff/Member)

### 2. Room Management
- Lihat daftar ruangan (6 tipe ruangan tersedia)
- Filter berdasarkan kapasitas, fasilitas
- View detail ruangan dengan gambar

### 3. Reservation System
- Buat reservasi baru
- Pilih tanggal, waktu, ruangan
- Approval workflow (Pending → Approved/Rejected)

### 4. Calendar View
- Kalender interaktif bulanan/mingguan
- Click untuk detail reservasi
- Real-time availability

### 5. Dashboard & Analytics
- User dashboard dengan booking history
- Admin dashboard dengan statistics
- Export laporan ke Excel/PDF

### 6. Profile Management
- Update profile information
- View booking history
- Manage personal settings

## 🔧 Troubleshooting Cepat

### Error: "database error saving user"
**Solusi**: Jalankan Quick Fix SQL di atas

### Error: "Environment variables not found"
**Solusi**: Pastikan `.env.local` file ada dan terisi dengan benar

### Error: "Port 3000 already in use"
**Solusi**: Gunakan port lain
```bash
npm run dev -- -p 3001
```

### Error: "Module not found"
**Solusi**: Reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## 📚 Dokumentasi Lengkap

Untuk informasi lebih detail:
- **Setup Database**: `DATABASE_SETUP.md`
- **Troubleshooting**: `TROUBLESHOOTING.md`
- **Dokumentasi Lengkap**: `README.md`

## 🎉 Selamat!

Sistem Library Reservation sudah siap digunakan! 🚀

**Next Steps:**
1. Explore semua fitur yang tersedia
2. Test berbagai role (Admin, Staff, Member)
3. Customize tema dan konfigurasi sesuai kebutuhan
4. Deploy ke production environment

---

**💡 Tip**: Jika ada pertanyaan, cek dokumentasi atau buat issue di repository.