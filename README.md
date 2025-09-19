# Library Reservation System

Sistem reservasi ruangan perpustakaan enterprise yang dibangun dengan Next.js 14+, TypeScript, Material-UI, dan Supabase.

## 🚀 Fitur Utama

### ✅ Sudah Diimplementasi
- ✅ Next.js 14+ dengan App Router dan TypeScript
- ✅ Material-UI v5 dengan tema perpustakaan custom
- ✅ Supabase authentication dengan role-based access control
- ✅ Database schema lengkap dengan Row Level Security
- ✅ Sistem user management (Admin, Staff, Member)
- ✅ Dark/Light mode toggle
- ✅ Dashboard admin dan user
- ✅ Kalender interaktif dengan FullCalendar
- ✅ Sistem notifikasi email dan WhatsApp
- ✅ Analytics dashboard dengan export
- ✅ Sistem approval workflow

### 🔄 Dalam Pengembangan
- 🔄 Room management system
- 🔄 Reservation booking interface
- 🔄 Search dan filter functionality
- 🔄 Security features dan validation
- 🔄 Testing dan optimization

## 🛠️ Tech Stack

- **Frontend**: Next.js 14+, TypeScript, Material-UI v5
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **State Management**: Zustand
- **Calendar**: FullCalendar
- **Charts**: Recharts
- **Email**: Nodemailer
- **PDF/Excel Export**: jsPDF, XLSX

## 📋 Prerequisites

- Node.js 18+
- npm atau yarn
- Akun Supabase

## 🚀 Setup dan Instalasi

### 1. Clone Repository
```bash
git clone <repository-url>
cd library-reservation-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Supabase

#### a. Buat Project Supabase
1. Kunjungi [supabase.com](https://supabase.com)
2. Buat project baru
3. Catat URL dan anon key dari project settings

#### b. Setup Database Schema
1. Buka Supabase Dashboard → SQL Editor
2. Copy dan paste isi file `database/setup.sql`
3. Jalankan query tersebut

#### c. Configure Environment Variables
Buat file `.env.local` di root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Library Reservation System

# Email Configuration (opsional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# WhatsApp API Configuration (opsional)
WHATSAPP_API_URL=your_whatsapp_api_url
WHATSAPP_API_TOKEN=your_whatsapp_api_token
```

### 4. Jalankan Development Server
```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`

## 👥 User Roles

### Admin
- Full access ke semua fitur
- Mengelola users dan roles
- Approve/reject reservations
- View analytics dan reports
- Manage rooms dan facilities

### Staff
- View semua reservations
- Approve/reject reservations
- View analytics (terbatas)
- Manage rooms (terbatas)

### Member (User Biasa)
- Buat dan view reservasi sendiri
- Edit profile
- View history reservasi
- Access dashboard personal

## 📁 Struktur Project

```
library-reservation-system/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── admin/             # Admin pages
│   │   ├── auth/              # Authentication pages
│   │   ├── api/               # API routes
│   │   └── dashboard/         # User dashboard
│   ├── components/            # Reusable components
│   │   ├── analytics/         # Analytics components
│   │   ├── calendar/          # Calendar components
│   │   └── layout/            # Layout components
│   ├── contexts/              # React contexts
│   ├── lib/                   # Utility libraries
│   ├── stores/                # Zustand stores
│   └── theme/                 # Material-UI theme
├── database/                  # Database schemas
├── public/                    # Static assets
└── README.md
```

## 🔧 API Routes

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### Reservations
- `GET /api/reservations` - Get reservations
- `POST /api/reservations` - Create reservation
- `PUT /api/reservations/[id]` - Update reservation
- `DELETE /api/reservations/[id]` - Delete reservation

### Rooms
- `GET /api/rooms` - Get rooms
- `POST /api/rooms` - Create room
- `PUT /api/rooms/[id]` - Update room
- `DELETE /api/rooms/[id]` - Delete room

### Notifications
- `POST /api/notifications/email` - Send email
- `POST /api/notifications/whatsapp` - Send WhatsApp

### Reports
- `POST /api/reports/export` - Export reports (Excel/PDF/CSV)

## 🎨 Tema dan Styling

Sistem menggunakan Material-UI v5 dengan tema custom perpustakaan:
- **Primary**: Deep Blue (#1976d2)
- **Secondary**: Forest Green (#4caf50)
- **Accent**: Warm Beige (#d4956b)
- **Typography**: Playfair Display (headings) + Roboto (body)

### Dark Mode Support
Aplikasi mendukung dark/light mode dengan penyimpanan preferensi di localStorage.

## 📊 Analytics & Reporting

### Dashboard Analytics
- Total reservations statistics
- Room utilization charts
- Monthly trends
- Popular booking times
- Institution statistics

### Export Features
- Excel (.xlsx)
- PDF (.pdf)
- CSV (.csv)

## 🔒 Security Features

### Row Level Security (RLS)
- Users hanya bisa akses data mereka sendiri
- Admins bisa akses semua data
- Staff bisa akses data terbatas

### Input Validation
- Client-side dan server-side validation
- SQL injection protection
- XSS protection

### Authentication
- JWT tokens
- Secure password hashing
- Session management

## 📱 Responsive Design

Aplikasi fully responsive dengan dukungan:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect GitHub repository ke Vercel
2. Set environment variables di Vercel dashboard
3. Deploy automatically

### Manual Deployment
```bash
# Build untuk production
npm run build

# Start production server
npm start
```

## 🤝 Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Support

Untuk support atau pertanyaan:
- Email: support@library-reservation.com
- GitHub Issues: [Create Issue](https://github.com/your-repo/issues)

## 🔄 Changelog

### v1.0.0 (Current)
- Initial release dengan fitur lengkap
- Next.js 14+ dengan App Router
- Supabase integration
- Material-UI v5 dengan custom theme
- Role-based access control
- Calendar integration
- Analytics dashboard
- Notification system

---

**Catatan**: Pastikan untuk menjalankan SQL schema di Supabase sebelum menjalankan aplikasi. Jika ada error saat register, periksa konfigurasi database dan environment variables.
