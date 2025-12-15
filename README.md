# E-Arsip - Aplikasi Arsip Digital

Sistem Manajemen Naskah Dinas dan Arsip Digital untuk Pemerintah Daerah dengan kepatuhan penuh terhadap **Permendagri No. 1 Tahun 2023** tentang Tata Naskah Dinas dan **Permendagri No. 83 Tahun 2022** tentang Kode Klasifikasi Arsip.

## Fitur Utama

### Kepatuhan Permendagri No. 1 Tahun 2023
- ✅ Semua jenis naskah dinas (Arahan, Korespondensi, Khusus)
- ✅ Format sesuai Lampiran Permendagri
- ✅ Penomoran otomatis sesuai Pasal 23-24
- ✅ Tingkat keamanan naskah (Pasal 21-22)
- ✅ Tanda tangan elektronik (Pasal 38-40)
- ✅ Cap dinas elektronik

### Kepatuhan Permendagri No. 83 Tahun 2022
- ✅ Kode klasifikasi arsip lengkap (000-900)
- ✅ Jadwal retensi arsip (JRA)
- ✅ Penyusutan dan pemusnahan arsip

### Fitur Aplikasi
- 📝 Manajemen naskah dinas (buat, edit, hapus)
- 📋 Disposisi bertingkat dengan tracking
- 🔢 Penomoran surat otomatis
- ✍️ Tanda tangan & paraf elektronik
- 📊 Dashboard & statistik
- 🔐 Role-based access control (RBAC)
- 📁 Arsip dengan klasifikasi & retensi

## Tech Stack

### Backend
- Node.js + NestJS + TypeScript
- PostgreSQL + Prisma ORM
- Redis (caching)
- MinIO (file storage)
- JWT Authentication

### Frontend
- Next.js 14 + TypeScript
- Tailwind CSS + shadcn/ui
- React Query (data fetching)
- Zustand (state management)

## Prasyarat

- Node.js >= 18.0.0
- Docker & Docker Compose
- PostgreSQL 16+ (atau gunakan Docker)

## Cara Menjalankan

### 1. Clone dan Setup

```bash
# Clone repository
cd E-Arsip

# Copy environment file
cp .env.example .env
```

### 2. Jalankan Database dengan Docker

```bash
# Jalankan PostgreSQL, Redis, dan MinIO
docker-compose up -d
```

### 3. Setup Backend

```bash
# Install dependencies
cd backend
npm install

# Generate Prisma client
npm run db:generate

# Jalankan migrasi database
npm run db:migrate

# Seed data awal
npm run db:seed

# Jalankan development server
npm run dev
```

### 4. Setup Frontend

```bash
# Di terminal baru
cd frontend
npm install

# Jalankan development server
npm run dev
```

### 5. Akses Aplikasi

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api/docs
- MinIO Console: http://localhost:9001

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@pemda.go.id | password123 |
| Kepala Dinas | kadisdik@pemda.go.id | password123 |
| Kepala Bidang | kabid.paud@pemda.go.id | password123 |
| Staff | staff.disdik@pemda.go.id | password123 |
| Arsiparis | arsiparis@pemda.go.id | password123 |

## Struktur Project

```
E-Arsip/
├── backend/                 # NestJS Backend API
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── seed.ts         # Data seeder
│   └── src/
│       ├── modules/
│       │   ├── auth/       # Authentication & Authorization
│       │   ├── users/      # User management
│       │   ├── organizations/  # OPD management
│       │   ├── classifications/ # Klasifikasi arsip
│       │   ├── documents/  # Naskah dinas
│       │   ├── dispositions/ # Disposisi
│       │   └── letter-number/ # Penomoran surat
│       └── prisma/         # Database service
├── frontend/               # Next.js Frontend
│   └── src/
│       ├── app/            # Next.js App Router
│       ├── components/     # React Components
│       ├── lib/            # Utilities & API
│       └── stores/         # Zustand stores
├── docker-compose.yml      # Docker services
└── .env.example            # Environment template
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Get profile

### Documents (Naskah Dinas)
- `GET /api/v1/documents` - List dokumen
- `POST /api/v1/documents` - Buat dokumen
- `GET /api/v1/documents/:id` - Detail dokumen
- `PATCH /api/v1/documents/:id` - Update dokumen
- `POST /api/v1/documents/:id/submit` - Ajukan untuk approval
- `POST /api/v1/documents/:id/paraf` - Paraf dokumen
- `POST /api/v1/documents/:id/sign` - Tanda tangan
- `POST /api/v1/documents/:id/number` - Berikan nomor surat
- `POST /api/v1/documents/:id/archive` - Arsipkan

### Dispositions
- `GET /api/v1/dispositions/my` - Disposisi saya
- `POST /api/v1/dispositions` - Buat disposisi
- `PATCH /api/v1/dispositions/:id/read` - Tandai dibaca
- `PATCH /api/v1/dispositions/:id/process` - Tandai diproses
- `PATCH /api/v1/dispositions/:id/complete` - Tandai selesai

## Format Penomoran Surat

Sesuai Permendagri No. 1 Tahun 2023 Pasal 23-24:

```
[Kode OPD]/[Nomor Urut]/[Kode Klasifikasi]/[Bulan Romawi]/[Tahun]

Contoh: 400/125/400.1/III/2024
- 400: Kode OPD (Dinas Pendidikan)
- 125: Nomor urut surat
- 400.1: Kode klasifikasi (Pendidikan)
- III: Bulan (Maret)
- 2024: Tahun
```

## Jenis Naskah Dinas

### Naskah Arahan
- Peraturan Daerah
- Peraturan Kepala Daerah
- Peraturan Bersama
- Instruksi
- Surat Edaran
- SOP

### Naskah Korespondensi
- Surat Dinas
- Nota Dinas
- Memorandum
- Surat Undangan
- Surat Keterangan
- Surat Perintah
- Surat Tugas

### Naskah Khusus
- Surat Kuasa
- Berita Acara
- SKMT
- Surat Izin
- Perjanjian
- Laporan
- Telaahan Staf
- Pengumuman

## Kode Klasifikasi Arsip (Permendagri 83/2022)

| Kode | Urusan |
|------|--------|
| 000 | Umum |
| 100 | Pemerintahan |
| 200 | Politik |
| 300 | Keamanan dan Ketertiban |
| 400 | Kesejahteraan Rakyat |
| 500 | Perekonomian |
| 600 | Pekerjaan Umum |
| 700 | Pengawasan |
| 800 | Kepegawaian |
| 900 | Keuangan |

## License

MIT License - Silakan gunakan untuk keperluan pembelajaran dan pengembangan sistem pemerintahan.

## Kontribusi

Pull requests are welcome. Untuk perubahan besar, silakan buka issue terlebih dahulu.
