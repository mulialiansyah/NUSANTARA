# Handoff BE — NUSANTARA Frontend

Catatan untuk tim Backend yang melanjutkan proyek ini. Sumber kebenaran produk tetap
`PRD_NUSANTARA_v1.5.md` (termasuk changelog 0.1 dan keputusan backend no. 19).

## Menjalankan

```bash
cd frontend
npm ci
npm run dev        # http://localhost:3000
npm run build && npm start   # build produksi
```

- Next.js 15 (App Router) + Tailwind v4 + TypeScript. Tanpa API key / `.env`.
- `node_modules/` dan `.next/` sengaja tidak ikut di zip — jalankan `npm ci` sekali.
- Folder `backend/` masih kerangka kosong (belum ada kode).

## Struktur penting

| Lokasi | Isi |
|---|---|
| `frontend/src/app/` | Halaman per role: `petani/`, `mitra/`, `pembeli/`, `admin/`, landing/auth |
| `frontend/src/lib/shared-store.ts` | Data demo bersama + seed (`useSharedStore`) — localStorage `nusantara-shared-v1` |
| `frontend/src/lib/admin-store.ts` | Data demo admin + seed (`useAdminStore`) — localStorage `nusantara-admin-v1` |
| `frontend/src/lib/petani-store.ts` | Selector/turunan untuk petani + `setPrefill`/`consumePrefill` |
| `frontend/src/lib/weather.ts` | Integrasi cuaca (Open-Meteo) + fallback demo + cache |
| `frontend/src/components/` | `ui/` (Toast, ListToolbar, PeriodePicker), `petani-v2/`, `admin-v2/`, `mitra/`, `pembeli-v2/` |
| `frontend/public/images/` | Aset gambar (termasuk `cuaca/` untuk latar kartu kondisi terkini) |

Reset data demo: hapus key localStorage `nusantara-shared-v1`, `nusantara-admin-v1`,
`nusantara-weather-v1` lalu reload.

## 1. Cuaca — sudah API asli (Open-Meteo), siap dipindah ke BE

Halaman: `/petani/cuaca` (`src/app/petani/cuaca/page.tsx`).

Semua panggilan ada di `src/lib/weather.ts`:

| Fungsi | Endpoint sekarang | Catatan |
|---|---|---|
| `ambilCuaca(lokasi)` | `https://api.open-meteo.com/v1/forecast` (`current`, `hourly`, `daily`, `timezone=auto`, `forecast_days=7`) | timeout 8 dtk |
| `cariKota(query)` | `https://geocoding-api.open-meteo.com/v1/search` (`language=id`, `count=6`) | hasil bisa ambigu lintas provinsi — BE lebih baik pakai master wilayah Indonesia |
| `lokasiDariGps()` | `navigator.geolocation` di browser | kirim `lat/lon` ke BE untuk reverse-geocode |

Kontrak netral (jangan diubah agar UI tidak perlu dirombak):

```ts
LokasiCuaca { kode, nama, wilayah?, lat, lon }
HasilCuaca  { versi: 2, lokasi, saatIni, perJam[], hari[], sumber: "api" | "demo", diambilPada, ringkasan, elevasi? }
Anjuran     { judul, status: "disarankan" | "perhatian" | "tidak", teks, catatan }
```

- **Fallback prototipe**: `cuacaDemo(lokasi)` dipakai saat fetch gagal/offline; UI menandai
  `Data simulasi` + banner. `sumber: "api"` untuk data live.
- **Cache**: localStorage `nusantara-weather-v1`, berlaku 24 jam, validasi `versi: 2`.
- **Anjuran agronomi**: `anjuranAgronomi()` adalah heuristik ambang cuaca (`AMBANG_ANJURAN`),
  BUKAN data Open-Meteo — kartu berlabel "Panduan Otomatis / Estimasi". Cocok dipindah ke
  layanan agronomi BE dengan kontrak `Anjuran[]` yang sama.
- Foto latar kartu kondisi terkini: `public/images/cuaca/{cerah,berawan,mendung,hujan,badai}.jpg`
  dipilih via `kategoriCuaca(kodeWmo)`.

**Saran endpoint BE** (cukup ganti isi `ambilCuaca()` / `cariKota()`):
`GET /api/cuaca?lat=..&lon=..` → `HasilCuaca`; `GET /api/kota?q=..` → `LokasiCuaca[]`;
`GET /api/kota/reverse?lat=..&lon=..` untuk GPS. Jika BE proxy Open-Meteo/BMKG, simpan cache
& rate limit di server; FE tidak perlu berubah.

## 2. Prediksi Panen & Harga — masih konstanta demo

Halaman: `/petani/prediksi-ai` (`src/app/petani/prediksi-ai/page.tsx`).

- Form: komoditas + umur tanaman → hasil 2 kartu estimasi (Waktu Panen Optimal, Estimasi
  Harga Pasar) + Ringkasan Agen + tombol Terapkan.
- Angka hasil masih **konstanta di halaman** (bukan dari BE): tanggal `25–29 Des 2026`,
  rentang harga `Rp 12.000–14.500/kg`, harga listing contoh `Rp 12.500/kg`, prefill
  `tanggalPanen: "2026-12-27"` & `hargaPerKg: 13_000` (fungsi `terapkan()`).
- Mode demo (Hasil normal / Mode fallback / Galat agen) hanya pratinjau state UI.
- Saat BE siap: ganti konstanta dengan respons endpoint prediksi (mis. `POST /api/prediksi`)
  dan `setPrefill` diisi hasil nyata. Kontrak `PrefillPrediksi` ada di `shared-store.ts`.
- Halaman ini sudah tidak memanggil cuaca (cuaca dipisah ke `/petani/cuaca`).

## 3. Hal lain yang perlu diketahui

- **Status warna** hanya 3: hijau `#3E7A2E`, oranye `#D9A651`, merah `#B3261E` (teks, tanpa pill).
- **Toast** (`src/components/ui/Toast.tsx`): notifikasi hasil aksi, auto-dismiss + progress bar.
- **ListToolbar** (`src/components/ui/ListToolbar.tsx`): baris search+filter+aksi halaman daftar.
- **PeriodePicker** (`src/components/ui/PeriodePicker.tsx`): filter periode Riwayat Penjualan
  (preset + kalender rentang).
- Folder `.backup/` (rollback internal) tidak disertakan di zip handoff.
- Data demo tersebar di seed `shared-store.ts` (listing, penawaran, pesanan, permintaan,
  transaksi, komoditas) dan `admin-store.ts` (pengguna, audit, run agen AI).
