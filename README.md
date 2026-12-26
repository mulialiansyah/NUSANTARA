# NUSANTARA — Frontend + Flask Backend

Paket ini mempertahankan frontend Next.js yang diberikan dan menambahkan aplikasi backend Python Flask dengan Neon PostgreSQL.

## Komitmen kompatibilitas

Dokumen `PRD_NUSANTARA_v1.5.md` di dalam ZIP sebenarnya memuat PRD versi 1.7 dan `HANDOFF-BE.md` menjadi rujukan implementasi frontend. Stack backend pada PRD menyebut FastAPI, tetapi atas instruksi pemilik proyek, implementasi paket ini menggunakan Flask. Kontrak bisnis T-11, role, status, dan model domain diambil dari PRD/frontend sejauh tercakup.

- Folder `frontend/` berasal dari ZIP yang diberikan.
- Tidak ada file frontend yang sengaja diedit, dihapus, atau dipindahkan.
- Backend baru berada di `backend/`.
- Karena frontend harus tetap identik sesuai instruksi, form login/register dan store `localStorage` frontend **belum dihubungkan** ke API Flask. Backend API sudah disiapkan; integrasi frontend adalah tahap terpisah dan memang memerlukan perubahan terbatas pada pemanggilan data/auth frontend. Tanpa perubahan itu, UI akan tetap menampilkan mode pratinjau/local demo.

## Stack

- Frontend: Next.js 15, React 19, TypeScript (dipertahankan)
- Backend: Python 3.11+, Flask 3
- ORM/migrations: Flask-SQLAlchemy, Flask-Migrate/Alembic
- Database: Neon PostgreSQL melalui psycopg 3
- Auth: JWT pada cookie HttpOnly + CSRF protection + bcrypt + pencabutan sesi
- Deployment: GitHub + Vercel

## Jalankan backend lokal

1. Masuk ke folder backend:

   ```bash
   cd backend
   python -m venv .venv
   # Windows PowerShell: .venv\\Scripts\\Activate.ps1
   # Linux/macOS: source .venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env
   ```

2. Isi `.env` dengan connection string Neon. Ambil connection string pooled atau direct dari Neon; gunakan `sslmode=require`.

   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
   SECRET_KEY=buat-random-secret-panjang
   JWT_SECRET_KEY=buat-random-secret-berbeda
   FRONTEND_ORIGINS=http://localhost:3000
   ```

3. Inisialisasi migration pertama kali (sekali saja pada repository baru):

   ```bash
   flask --app run.py db init
   flask --app run.py db migrate -m "initial schema"
   flask --app run.py db upgrade
   ```

   Commit folder `migrations/` yang dihasilkan ke GitHub. Untuk deployment selanjutnya, jalankan `flask --app run.py db upgrade` sebagai langkah release sebelum traffic diarahkan ke versi baru. Jangan menjalankan `db.create_all()` pada production.

4. Isi katalog komoditas awal:

   ```bash
   flask --app run.py seed-commodities
   ```

5. Buat Admin pertama. Atur variabel environment berikut hanya di terminal/server, bukan di frontend atau Git:

   ```env
   ADMIN_NAME=Administrator NUSANTARA
   ADMIN_EMAIL=admin@domain-anda.id
   ADMIN_PHONE=08xxxxxxxxxx
   ADMIN_PASSWORD=password-random-minimal-12-karakter
   ```

   Lalu jalankan:

   ```bash
   flask --app run.py create-admin
   ```

6. Jalankan API:

   ```bash
   python run.py
   ```

   Health check: `http://127.0.0.1:5000/api/v1/health`.

## Deployment Vercel

### Backend (Vercel project terpisah

1. Push repository ini ke GitHub.
2. Buat project Vercel baru dari repository yang sama.
3. Atur **Root Directory** ke `backend`.
4. Tambahkan environment variables pada Vercel: `DATABASE_URL`, `SECRET_KEY`, `JWT_SECRET_KEY`, `FRONTEND_ORIGINS`, `JWT_ACCESS_TOKEN_EXPIRES_MINUTES`.
5. Deploy. File `backend/vercel.json` dan `backend/api/index.py` menjadi entry point Flask Python Function.
6. Setelah deploy, uji `/api/v1/health`.

Jalankan migration dan seed dari lingkungan lokal/CI yang memiliki akses ke Neon sebelum aplikasi dipakai. Jangan mengandalkan proses startup serverless untuk membuat/mengubah schema.

### Frontend (Vercel project terpisah)

Buat project Vercel lain dari repository yang sama dan atur Root Directory ke `frontend`. Saat tahap integrasi frontend nanti, tambahkan `NEXT_PUBLIC_API_BASE_URL` yang menunjuk URL backend. Variabel `NEXT_PUBLIC_*` bukan tempat menyimpan secret.

### Catatan penting Vercel

Vercel Python Functions adalah runtime serverless, bukan proses Flask/Gunicorn yang hidup terus-menerus. Endpoint dibuat stateless dan database connection pool menggunakan `NullPool` saat `VERCEL` tersedia. Uji route catch-all dan koneksi Neon pada deployment preview sebelum production. Jika kebutuhan background worker, websocket, atau proses panjang muncul, komponen tersebut perlu layanan worker terpisah.

## API contract (v1)

Kecuali `health`, endpoint memerlukan cookie sesi JWT HttpOnly sesuai role. Untuk request mutasi (POST/PATCH/PUT/DELETE), kirim `X-CSRF-TOKEN` dengan nilai `csrf_token` dari respons login. Gunakan `credentials: "include"` dari frontend.

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | `/api/v1/health` | Publik | Health check |
| POST | `/api/v1/auth/register` | Publik | Registrasi Petani/Mitra/Pembeli; status pending |
| POST | `/api/v1/auth/login` | Publik | Login dan penerbitan JWT |
| GET | `/api/v1/auth/me` | Login | Profil akun aktif |
| POST | `/api/v1/auth/logout` | Login | Cabut sesi dan hapus cookie |
| GET/PATCH | `/api/v1/profile` | Login | Lihat/perbarui profil akun |
| GET/PUT | `/api/v1/auth/preferences` | Login | Preferensi pengguna |
| GET | `/api/v1/commodities` | Login | Katalog komoditas aktif |
| GET/POST/PATCH | `/api/v1/farmer/listings` | Petani | Listing panen |
| GET | `/api/v1/farmer/offers` | Petani | Penawaran dari mitra |
| GET | `/api/v1/farmer/history` | Petani | Riwayat penjualan/pengadaan yang disetujui |
| POST | `/api/v1/farmer/offers/{id}/decision` | Petani | Setujui/tolak penawaran |
| GET/POST | `/api/v1/buyer/requests` | Pembeli | Permintaan komoditas |
| POST | `/api/v1/buyer/requests/{id}/cancel` | Pembeli | Batalkan permintaan |
| GET | `/api/v1/buyer/offers` | Pembeli | Penawaran untuk permintaan milik sendiri |
| POST | `/api/v1/buyer/offers/{id}/decision` | Pembeli | Terima/tolak penawaran; penerimaan membuat order |
| GET | `/api/v1/partner/listings` | Mitra | Jelajahi listing petani |
| POST | `/api/v1/partner/listings/{id}/offers` | Mitra | Kirim penawaran ke petani |
| GET | `/api/v1/partner/farmer-offers` | Mitra | Riwayat penawaran ke petani |
| GET | `/api/v1/partner/requests` | Mitra | Permintaan pembeli yang terbuka |
| POST | `/api/v1/partner/requests/{id}/offers` | Mitra | Kirim penawaran kepada pembeli |
| GET/POST | `/api/v1/partner/proposals` | Mitra | Daftar/buat proposal pengadaan (auto-matching juga membuat proposal) |
| POST | `/api/v1/partner/proposals/{id}/decision` | Mitra | Setujui dengan validasi ulang atau tolak |
| POST | `/api/v1/partner/proposals/{id}/revise` | Mitra | Minta agen menyusun versi baru |
| GET | `/api/v1/partner/inventory` | Mitra | Lihat stok |
| POST | `/api/v1/partner/inventory/adjust` | Mitra | Penyesuaian stok |
| GET | `/api/v1/partner/procurements/pending-qc` | Mitra | Batch menunggu QC |
| POST | `/api/v1/partner/qc` | Mitra | Simpan hasil QC; stok baru tersedia jika PASS |
| GET | `/api/v1/partner/ledger` | Mitra | Ledger stok |
| GET | `/api/v1/orders` | Login | Daftar order sesuai role |
| PATCH | `/api/v1/orders/{id}/delivery` | Mitra/Admin | Perbarui pengiriman |
| POST | `/api/v1/orders/{id}/cancel` | Pembeli | Batalkan sebelum dikirim dan lepaskan reservasi |
| POST | `/api/v1/orders/{id}/receive` | Pembeli | Konfirmasi penerimaan |
| GET | `/api/v1/notifications` | Login | Notifikasi pribadi |
| POST | `/api/v1/notifications/read-all` | Login | Tandai notifikasi dibaca |
| GET | `/api/v1/admin/overview` | Admin | Ringkasan dashboard |
| GET | `/api/v1/admin/users` | Admin | Daftar pengguna |
| PATCH | `/api/v1/admin/users/{id}/status` | Admin | Verifikasi/tolak/tangguhkan akun |
| GET/POST | `/api/v1/admin/commodities` | Admin | Daftar semua / buat master komoditas |
| PATCH | `/api/v1/admin/commodities/{id}` | Admin | Perbarui master komoditas |
| GET | `/api/v1/admin/orders` | Admin | Monitoring order |
| GET | `/api/v1/admin/audit-logs` | Admin | Audit log |
| GET/POST | `/api/v1/admin/ai-logs` | Admin / Petani / Mitra | Monitoring dan pencatatan log AI |

### Contoh request

Registrasi:

```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "phone": "081234567890",
  "password": "password-kuat-minimal-8",
  "role": "PETANI",
  "business_name": "Kelompok Tani Makmur",
  "address": "Lembang, Bandung Barat"
}
```

Login:

```json
{
  "email": "admin@example.com",
  "password": "password-admin"
}
```

Respons login berisi `csrf_token`, `expires_in`, dan `user`; access token hanya disimpan pada cookie HttpOnly. Simpan CSRF token sementara di memori frontend dan kirim sebagai `X-CSRF-TOKEN` untuk request mutasi. Jangan membaca atau menyimpan access token di JavaScript.

## Aturan keamanan yang diterapkan

- Admin tidak dapat dibuat melalui endpoint registrasi publik; dibuat melalui CLI.
- Registrasi publik hanya menerima PETANI, MITRA, dan PEMBELI (alias `BUYER` juga diterima).
- Akun baru berstatus `PENDING_VERIFICATION` dan tidak dapat login sampai Admin mengaktifkannya.
- Password di-hash menggunakan bcrypt (cost 12), tidak pernah disimpan plaintext.
- Access JWT disimpan dalam cookie HttpOnly; endpoint logout mencabut JTI token.
- Mutasi memakai perlindungan CSRF double-submit.
- API membatasi endpoint berdasarkan role dan memeriksa kepemilikan data.
- CORS hanya mengizinkan origin dari `FRONTEND_ORIGINS`.
- Secret hanya disimpan di environment variables.
- Audit log dicatat untuk aktivitas penting.

## Cakupan implementasi terhadap PRD v1.7

| Modul | Status dalam paket ini |
|---|---|
| Flask + Neon PostgreSQL model/domain | Fondasi tersedia; migration pertama harus digenerate dan diuji pada database lu |
| Auth, bcrypt, HttpOnly cookie, CSRF, logout/revocation, RBAC | Implementasi tersedia; perlu uji browser lintas domain dan konfigurasi cookie Vercel |
| Registrasi + verifikasi Admin | Implementasi tersedia; Admin dibuat melalui CLI |
| Master komoditas dinamis | Implementasi tersedia saat permintaan/listing disimpan |
| T-11 deterministic matching | Trigger request/listing, alokasi multi-listing, pending deduplication, proposal dan validasi ulang tersedia |
| Penawaran beli ke Petani + QC batch + inventory ledger | Fondasi alur tersedia |
| Penawaran jual ke Pembeli + reservasi stok + order/pengiriman | Fondasi alur tersedia; perlu uji integrasi penuh |
| Admin monitoring, audit, AI logs | Endpoint dasar tersedia |
| Agen Petani (forecasting), Gemini tool orchestration, weather proxy | Belum diimplementasikan |
| QC photo storage + EXIF/C2PA + AI image detection | Belum diimplementasikan; provider deteksi belum diputuskan di PRD |
| Dashboard analytics agregat, CSV export, reset demo | Belum lengkap |
| Proxy Next.js dan integrasi store/login frontend | Sengaja belum dilakukan agar semua file frontend asli tidak berubah |

## Batasan yang perlu diketahui sebelum integrasi UI

1. Frontend yang diserahkan masih menggunakan `localStorage`; tidak ada fetch ke API Flask. Karena instruksi meminta kode frontend tidak diubah, paket ini sengaja mempertahankannya. Setelah lu menyetujui tahap integrasi, fungsi store/auth perlu diarahkan ke endpoint di atas. PRD juga mengusulkan Route Handler proxy Next.js `/api/v1/[...path]`; file proxy tersebut belum ditambahkan agar frontend asli tetap identik.
2. Matching T-11 saat ini membuat proposal per mitra aktif (satu proposal pending per pasangan permintaan/mitra) agar data multi-mitra tidak bercampur. PRD mock saat ini menggambarkan satu mitra; jika keputusan produk mengharuskan satu proposal global per permintaan, constraint dan algoritma perlu disesuaikan.
3. Upload foto belum memiliki object storage. API saat ini menerima URL foto (`photo_url`/`fotoTerima`); integrasi storage seperti Cloudinary/S3 perlu keputusan terpisah.
4. Pembayaran belum terhubung ke payment gateway. Status pembayaran masih field operasional, bukan bukti pembayaran.
5. AI forecasting, cuaca, dan deteksi foto QC belum dihubungkan ke provider eksternal. `ai_logs` hanya menyimpan hasil/metadata eksekusi.
6. Alur order dan proposal ini merupakan fondasi MVP; sebelum transaksi produksi, perlu review aturan bisnis, locking/atomic stock allocation, pembatalan, refund, dan audit finansial.
7. Satu permintaan pembeli saat ini ditandai selesai setelah satu penawaran diterima; pemenuhan parsial oleh beberapa mitra belum diimplementasikan.
8. Lupa kata sandi/email verification belum diimplementasikan karena frontend saat ini hanya menampilkan tautan placeholder.
9. Perlu pengujian integrasi di Neon/Vercel dan review keamanan sebelum dipakai untuk pengguna nyata.


## Mengaktifkan login akun demo (lokal)

1. Salin `backend/.env.example` menjadi `backend/.env`, lalu isi `DATABASE_URL`, `SECRET_KEY`, `JWT_SECRET_KEY`, dan `DEMO_PASSWORD`.
2. `DEMO_PASSWORD` harus minimal 12 karakter. Untuk pengujian, keempat akun demo memakai password yang sama dari variabel ini. Jangan gunakan password demo di production.
3. Dari folder `backend`, jalankan `flask --app run.py seed-demo-users`. Perintah ini membuat atau mereset empat akun demo menjadi `ACTIVE`:
   - `admin@demo.nusantara` (ADMIN)
   - `mitra@demo.nusantara` (MITRA)
   - `petani@demo.nusantara` (PETANI)
   - `buyer@demo.nusantara` (PEMBELI)
4. Pada folder `frontend`, salin `.env.local.example` menjadi `.env.local`. Pastikan `NEXT_PUBLIC_API_URL=http://localhost:5000`.
5. Jalankan backend di port 5000 dan frontend di port 3000. Login memanggil `/api/v1/auth/login`; setiap dashboard memeriksa sesi melalui `/api/v1/auth/me`.

Catatan: integrasi ini menghubungkan autentikasi dan proteksi akses dashboard. Data fitur/dashboard lain yang masih memakai store lokal belum otomatis tersinkron ke API. Registrasi frontend juga masih mode pratinjau.
