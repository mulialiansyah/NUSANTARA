# PRD NUSANTARA v1.7

**AI-Powered Agricultural Supply Chain untuk Mitra Niaga**

| Item | Keterangan |
|---|---|
| Versi | 1.7 (draf untuk tim) |
| Tanggal | 23 Desember 2026 |
| Dasar dokumen | PRD NUSANTARA v1.6 (21 Desember 2026), yang berbasis v1.5 (20 Desember 2026), v1.4 (20 Desember 2026), v1.3 (19 Desember 2026), dan v1.2 (16 Desember 2026) |
| Kompetisi | Tech League 2026, cabang Software Development (GDG on Campus IPB University) |
| Tema | Agentic Era: Human-AI Collaboration in the Digital Economy |
| Subtema | Pertanian (konfirmasi aturan subtema ke narahubung masih perlu dilakukan) |
| Platform | Aplikasi web |
| Tim | 4 orang: PM, Backend, Frontend, Testing |
| Batas submission | 6 Januari 2027, pukul 23.59 WIB |

> **Cara membaca dokumen ini.** Fakta teknis dan status fitur diambil dari PRD v1.2 dan dilaporkan apa adanya oleh tim. Bagian bertanda **TODO** berisi hal yang belum punya bukti atau belum diverifikasi. Jangan diisi dengan angka perkiraan. Isi hanya dengan data yang sumbernya bisa dilacak.

---

## 0. Perubahan

### 0.1 Dari v1.6 ke v1.7

1. **Komoditas tidak lagi dibatasi tiga enum tetap** (tomat, cabai, sayuran). Ditambahkan master komoditas dinamis: Pembeli dan Petani dapat mengetik komoditas baru (mis. "Kentang"); master tumbuh otomatis saat permintaan atau listing disimpan. Spesifikasi di bagian 7.12.
2. Ditambahkan **T-11 Komoditas dinamis & agen pencocokan otomatis**: agen Mitra Niaga dipicu otomatis saat permintaan Pembeli baru dibuat dan saat listing Petani baru/diubah, mencocokkan pasokan, lalu menyusun rencana `PENDING_APPROVAL` (human-in-the-loop tetap di Mitra, Petani, dan Pembeli).
3. Ditambahkan status rencana `STALE` (gagal validasi saat Mitra menyetujui) dan status turunan permintaan **Menunggu Pasokan** (daftar pantau agen), beserta validasi ulang dan susun ulang otomatis.
4. Ditambahkan rancangan skema data, aturan pemicu agen, kontrak fungsi, dan spesifikasi antarmuka untuk prioritas 1 (shared mock store lintas role di frontend; backend belum diimplementasikan).
5. Skenario demonstrasi ditambah skenario komoditas baru **Kentang** (8.4) dan keputusan terbuka ditambah no. 19 dan 20.
6. **Dashboard Admin frontend diimplementasikan** (mock store `nusantara-admin-v1`): 7 halaman Overview, Pengguna, Transaksi, Komoditas, Monitoring AI, Audit Log, dan Reset Demo mengikuti spesifikasi 7.4 & 7.10.6 — status teks berwarna tanpa pill, tabel band, drawer kanan, dialog konfirmasi, dan ekspor CSV. Backend masih mengikuti keputusan terbuka no. 19.
7. **Semua halaman daftar diseragamkan ke pola halaman Pengguna**: tab status → baris kontrol berisi pencarian fungsional (menyaring baris di sisi klien, tetap tampil di ponsel) beserta filter dan tombol aksi utama → kartu tabel band dengan footer jumlah data. Baris kontrol memakai komponen bersama `ListToolbar`.
8. **Notifikasi hasil aksi berpindah dari banner ke toast**: pesan setuju/tolak/batal/simpan/gagal kini tampil sebagai kartu putih di pojok kanan bawah (`Toast`) bergaya referensi "success notification" — judul tebal, ikon ring berwarna aksen, dan **progress bar** di tepi bawahnya. Kartu tertutup tepat saat progress habis (±2,6 dtk berhasil, 4 dtk gagal), progress berhenti saat kursor di atasnya, dan dapat dibatalkan kapan saja selama progress masih berjalan. Warna aksen: hijau `#3ECB6F` (berhasil), merah `#E5484D` (gagal/ditolak), amber `#F5A524` (peringatan). Banner hanya dipakai untuk pesan yang perlu dibaca terus (mis. keterangan isian terisi otomatis).
9. **Filter periode Riwayat Penjualan menjadi dropdown kustom** (`PeriodePicker`): tombol pil `Semua / 30 hari / 7 hari` diganti dropdown berisi preset berlabel lengkap (Semua periode, Hari ini, Kemarin, 7 hari terakhir, 30 hari terakhir, Bulan ini, Bulan lalu) ditambah opsi **Kustom** dengan kalender rentang tanggal dua bulan (satu bulan di ponsel; tanggal setelah hari ini nonaktif). Kalender hanya muncul setelah **Kustom** dipilih: panel dijepit di tepi kiri tombol pemicu — mode preset tampil ramping (172px) seperti dropdown biasa, lalu saat Kustom panel melebar ke **kanan** menampilkan kolom preset (tidak bergeser) + kalender. Kartu ringkasan dan tabel mengikuti rentang terpilih; tanggal dibandingkan inklusif berdasarkan tanggal lokal.
10. **Riwayat Penjualan ikut pola halaman daftar**: `CardHead` diganti baris kontrol `ListToolbar` (pencarian fungsional "Cari mitra atau komoditas…" dengan dropdown periode tepat di sebelahnya), catatan "Hanya dapat dilihat…" dihapus, dan tabel memakai band header `#F7F7F4` + footer tengah "n transaksi". Pencarian menyaring tabel dan baris Total (AND dengan periode); kartu ringkasan mengikuti periode saja.
11. **Form Prediksi AI dirapikan**: baris input jadi grid (`Komoditas` + `Umur tanaman` + tombol aksi), select Komoditas diberi panah `ChevronDown`, spinner angka disembunyikan, dan kontrol **Mode demo** pindah dari kotak amber di pojok kanan menjadi strip kecil di bawah form (pemisah garis putus-putus, netral) supaya baris form fokus ke aksi utama. Placeholder idle diberi ikon `Sparkles`. `CardHead` (petani-v2) kini `flex-wrap`: di layar sempit elemen `right` (badge/link) turun ke baris sendiri rata kanan sehingga judul & sub tidak terjepit.
12. **Prakiraan cuaca Prediksi AI terhubung API + fallback prototipe**: field **Lokasi cuaca** (Jakarta, Bandung, Yogyakarta, Surabaya) ditambah di form. Modul `src/lib/weather.ts` memanggil API publik **Open-Meteo** (`precipitation_sum`, `weather_code`, suhu; 7 hari; timeout 8 dtk) dengan kontrak netral `HasilCuaca` agar mudah diganti endpoint BE (`/api/cuaca`). Kartu "Prakiraan Cuaca 7 Hari" kini dinamis (rentang mm, grafik, ringkasan, nama kota, jam ambil), Ringkasan Agen & tabel Sumber Data ikut data cuaca. Bila API gagal/offline, `cuacaDemo()` tampil sebagai **fallback prototipe** bertanda "Data simulasi (prototipe)" + catatan kegagalan API. Hasil + cuaca terakhir disimpan di `localStorage` (`nusantara-weather-v1`, 24 jam) sehingga refresh memulihkan hasil. Disclaimer menyebut data diambil langsung dari API Open-Meteo (belum lewat BE). Perbaikan mobile: kolom hasil diberi `min-w-0` dan tombol Terapkan boleh wrap (`PriButton` menerima `className`).
13. **Prediksi cuaca dipisah jadi halaman sendiri — `/petani/cuaca`** (rail petani: Cuaca di atas, "Prediksi AI" diganti label **Prediksi Panen & Harga**). Halaman Cuaca berisi: titik pantau aktif + **pencarian kota bebas** (Open-Meteo Geocoding, bahasa Indonesia), tombol **GPS Saya** (Geolocation API, pesan galat bila izin ditolak), chip kota populer, tombol Perbarui; kartu gelap **Kondisi lapangan terkini** (suhu, terasa, kelembapan, curah hujan, angin, arah); **Panduan & Anjuran Agronomi** 4 kartu (Penyemprotan, Pemupukan Tabur, Irigasi & Pengairan, Panen & Penjemuran) berstatus teks berwarna; **Prakiraan per Jam 24 jam** (scroll horizontal); **Prakiraan 7 Hari** (7 kartu: kondisi, suhu max/min, peluang hujan, mm, angin); tautan ke prediksi panen & harga. Data dari satu panggilan Open-Meteo (`current`, `hourly`, `daily`), kontrak `HasilCuaca` versi 2, fallback `cuacaDemo()` + banner prototipe, cache `localStorage` 24 jam. Halaman `/petani/prediksi-ai` kembali fokus Panen & Harga: field lokasi dihapus, kartu cuaca ringkas memakai titik pantau tersimpan dari halaman Cuaca + tautan "Lihat cuaca lengkap".
14. **Kartu panduan di halaman Cuaca dilabeli jujur**: judul jadi **"Panduan Otomatis"** + badge pill **Estimasi**, sub "Rekomendasi otomatis dari data suhu, kelembapan, angin & hujan — bukan keputusan agronom.", catatan kaki ambang sederhana, serta peringatan oranye "Data cuaca simulasi (prototipe) — panduan ini hanya contoh tampilan" saat fallback. Ambang dipusatkan di `AMBANG_ANJURAN` (`src/lib/weather.ts`); kontrak `Anjuran[]` netral siap dipindah ke layanan agronomi BE.
15. **Panduan Otomatis diringkas jadi 2 kartu generik**: **Penyemprotan** dan **Panen & Pengangkutan** — berlaku untuk semua komoditas (sayur, buah, biji-bijian). Istilah "Penjemuran" tidak lagi jadi judul; hanya muncul sebagai catatan untuk biji-bijian (padi/jagung). Kartu Pemupukan Tabur & Irigasi & Pengairan dihapus. Ambang: hujan ≥ 0,5 mm saat ini, hujan ≥ 15 mm dalam 48 jam, angin ≥ 20 km/j, peluang hujan < 40% untuk jendela aman.
16. **Card Kondisi lapangan terkini berlatar foto + overlay**: foto cuaca dari `public/images/cuaca/` (`cerah.jpg`, `berawan.jpg`, `mendung.jpg`, `hujan.jpg`, `badai.jpg`) dipetakan dari kode cuaca lewat `kategoriCuaca()` (`src/lib/weather.ts`); foto full-cover di dalam card `overflow-hidden` di bawah gradient hijau gelap (`rgba(15,26,18,0.42 → 0.72 → 0.9)`), kotak ringkasan & 4 statistik bergaya kaca (`border-white/15 bg-black/25 backdrop-blur-sm`), header & ikon aksen lime `#D0EE7C`. Fallback bertingkat: `mendung → berawan`, `badai → hujan`, lalu solid `#203320` bila file gagal dimuat.
17. **Hasil Prediksi Panen & Harga dirapikan & dibersihkan dari cuaca**: karena cuaca sudah punya halaman sendiri, kartu "Prakiraan Cuaca 7 Hari" (beserta state/fetch Open-Meteo, baris Sumber Data cuaca, klausa cuaca di Ringkasan Agen, dan disclaimer cuaca) dihapus dari `/petani/prediksi-ai`; tersisa 2 kartu estimasi (`lg:grid-cols-2`) + tautan kecil "Lihat halaman Cuaca →". `EstimationCard` footer kini `mt-auto` (rata bawah), nama komoditas pakai nama tampilan ("Tomat"), tabel Sumber Data lebih lega (`min-w 480px`, kolom Sampel `whitespace-nowrap`) dengan jam `pembaruan` mengikuti `runAt`, "Jejak Tool" jadi `<details>` collapsible (default tertutup), dan kartu "Terapkan ke Form Panen" memakai `CardHead` (ikon + judul) agar seragam.
18. **Jejak Tool dihapus dari halaman Prediksi Panen & Harga**: section `<details>` "Jejak Tool", konstanta `TOOLS`/`TOOLS_FALLBACK`, dan teks "memanggil empat tool" di sub judul / Ringkasan Agen dihilangkan — halaman berfokus pada Ringkasan Agen, Sumber Data, dan Terapkan (komponen `ToolTrace` di `petani-v2/ui.tsx` tetap ada untuk pemakaian lain).
19. **Layout kartu Prediksi Panen & Harga dirapikan (UI/UX)**: kartu input diberi judul **"Data Kebun"** (tidak lagi menduplikasi judul halaman) + ikon `Sprout`; **Ringkasan Agen** dan **Terapkan ke Form Panen** disejajarkan 2 kolom (`lg:grid-cols-[1.25fr_1fr]`) dengan tombol Terapkan **full-width**; **Sumber Data** dipindah ke bawah sebagai kartu **full-width** (tabel lega satu baris, `CardHead` seragam + sub "Dari mana angka prediksi ini berasal.", badge simulasi tidak diulang lewat prop `badge={false}`, footnote "Setiap angka bersumber dari data di atas; ringkasan teks disusun otomatis."); tautan ke halaman Cuaca diberi ikon `CloudSun`.
20. **Tiga kartu hasil Prediksi Panen & Harga digabung jadi satu kartu**: **Ringkasan Agen → Sumber Data → Terapkan ke Form Panen** kini satu kartu full-width dengan pemisah garis tipis per bagian (badge "Data simulasi" cukup sekali di header). Sumber Data ditampilkan sebagai 3 baris ringkas (keluaran + sumber + sampel) dengan "Diperbarui hari ini, HH.mm" satu info di kanan judul bagian (bukan kolom tabel); tombol Terapkan full-width dibatasi `sm:max-w-[420px]`. `SumberDataCard` tidak lagi dipakai di halaman ini.
21. **Bagian Sumber Data dihapus dari Prediksi Panen & Harga**: dianggap membingungkan pengguna — kartu gabungan kini hanya berisi Ringkasan Agen + Terapkan ke Form Panen (konstanta `SUMBER_DATA`, ikon `Database`, dan info "Diperbarui" ikut dibersihkan). Footnote estimasi di bawah kartu tetap ada.
22. **Card/bagian "Terapkan ke Form Panen" dihapus, tinggal tombol di luar kartu**: judul, deskripsi, dan catatan bagian Terapkan dihilangkan; tombol **"Terapkan Tanggal dan Harga ke Form Panen →"** dipindah ke luar di bawah kartu Ringkasan Agen, rata kanan di desktop dan full-width di mobile (tetap memanggil `terapkan()` → prefill tanggal 27 Des 2026 & harga Rp 13.000/kg lalu buka `/petani/panen`). Heading halaman tinggal `Data Kebun` dan `Ringkasan Agen`.
23. **Catatan estimasi dihapus & tautan cuaca dipindah**: paragraf "Estimasi didasarkan pada 128 sampel listing serupa…" dihapus dari bawah halaman; tautan "Butuh prakiraan cuaca 7 hari? Lihat halaman Cuaca →" pindah ke bawah kiri kartu Ringkasan Agen, sejajar satu baris dengan tombol Terapkan di kanan (di mobile: tautan di atas, tombol full-width di bawah).
24. **Halaman Admin Komoditas disamakan dengan pola daftar (Transaksi/Pengguna)**: ditambah `ListToolbar` di atas kartu — pencarian fungsional "Cari nama atau kode komoditas…" (filter `nama`/`kode`, case-insensitive). Tabel & footer memakai hasil filter; empty state baru "Tidak ada hasil pencarian" saat tidak cocok. Paragraf catatan "Master komoditas bersifat dinamis…" di bawah kartu dihapus (audit tetap di halaman Audit Log); drawer Ubah komoditas tidak berubah. Info "Menampilkan X dari Y komoditas" di kanan toolbar dihapus atas permintaan pengguna — toolbar cukup berisi pencarian.
25. **Tab status di halaman Monitoring AI**: di atas toolbar pencarian ditambah tab underline (`Tabs`) **Semua (n) · Sukses (n) · Fallback (n) · Gagal (n)** dengan jumlah run masing-masing status; tab menyaring tabel bersama pencarian (AND), footer mengikuti jumlah baris terlihat, dan empty state menyebut tab status. Tab bisa di-scroll horizontal di mobile.

### 0.2 Dari v1.5 ke v1.6

1. Ditambahkan **T-10 Verifikasi asal foto QC** (kamera in-app, pembacaan EXIF/C2PA, deteksi foto AI) dengan spesifikasinya di bagian 7.11.
2. Keputusan terbuka ditambah no. 18 (provider API deteksi foto AI).

### 0.3 Dari v1.4 ke v1.5

1. Ditambahkan **bagian 7.10 Spesifikasi Antarmuka per Halaman**: komponen bersama, halaman umum, serta isi tiap tab untuk Petani, Mitra Niaga, Buyer, dan Admin (field form, kolom tabel, filter, badge status, notifikasi, *state*, dan dialog konfirmasi).
2. Ditambahkan kebutuhan data minimal per halaman (7.10.7) dan daftar *state* untuk desain Figma (7.10.8).
3. Setiap butir ditandai **(v1.2)** bila tertulis di PRD v1.2 dan **(usulan)** bila perlu dicocokkan dengan backend.
4. Keputusan terbuka ditambah no. 15 sampai 17.

### 0.4 Dari v1.3 ke v1.4

1. **Struktur navigasi dan fitur per role** (Mitra Niaga, Petani, Buyer, Admin) beserta tab dan hak akses, pada bagian 7.4 dan 7.5.
2. **Visualisasi data** ditambahkan sebagai T-07, rinciannya di bagian 7.6.
3. **Galeri foto QC yang rapi** ditambahkan sebagai T-08, rinciannya di bagian 7.7.
4. **Penempatan agen di antarmuka** beserta daftar *state* panel agen di bagian 7.8.
5. **Sumber data dan cara memvalidasi estimasi agen Petani** di bagian 7.9, termasuk ketentuan Open-Meteo dan label "Estimasi" (T-09).
6. Tech stack, metrik, risiko, jadwal, dan keputusan terbuka diperbarui.

### 0.5 Perubahan v1.3 (tetap berlaku)

1. Pelanggan utama dipertajam menjadi Mitra Niaga.
2. Hipotesis masalah dipersempit menjadi tiga, dengan tabel bukti yang harus dilengkapi.
3. Analisis solusi eksisting ditambahkan, dimulai dari JuruTani.
4. Klaim absolut dilunakkan menjadi hasil pengujian yang dilakukan.
5. Tambahan kecil T-01 sampai T-06 pada agen dan demo.
6. Tech stack lengkap, rencana kerja, dan checklist kepatuhan guidebook.
7. Fitur di luar inti dibekukan setelah tanggal freeze kode.
---

## 1. Ringkasan Eksekutif

NUSANTARA adalah aplikasi web rantai pasok hortikultura yang membantu **Mitra Niaga** (pengepul, distributor, pedagang grosir) memenuhi permintaan Buyer dengan mengonsolidasikan pasokan dari beberapa petani. Pada MVP, skenario demo memakai komoditas **tomat**, sedangkan skema master komoditas sudah mendukung tomat, cabai, dan sayuran.

Nilai pembeda utamanya adalah **agen AI yang bertindak, bukan hanya menjawab**:

- Agen membaca data faktual dari database lewat *tool calling*.
- Agen menghitung kekurangan pasokan dan menyusun proposal pengadaan multi-petani.
- Proposal berstatus `PENDING_APPROVAL` dan **hanya dieksekusi setelah disetujui manusia**. Stok divalidasi ulang saat persetujuan.
- Seluruh angka berasal dari *tool* di backend. LLM tidak menjadi sumber angka.
- Alur manual tetap berjalan bila LLM gagal atau kuota habis.

Pengguna pendukung: **Petani** (mengisi ketersediaan panen dan menyetujui penawaran), **Buyer** (mengajukan permintaan dan memverifikasi penerimaan), dan **Admin** (verifikasi akun, audit, reset demo).

---

## 2. Latar Belakang Masalah

### 2.1 Pernyataan masalah (fokus Mitra Niaga)

Mitra Niaga menjadi penghubung antara banyak petani kecil dan pembeli, tetapi bekerja dengan informasi yang terfragmentasi. Tiga hipotesis masalah yang dipilih untuk proposal:

| ID | Hipotesis | Dampak bagi Mitra Niaga | Metode validasi |
|---|---|---|---|
| H-03 | Informasi pasokan petani dan persediaan tidak terorganisasi, sehingga pengadaan bersifat reaktif | Sulit memenuhi permintaan mendadak, pengadaan terlambat | Wawancara pengepul atau distributor soal pencatatan dan alur pengadaan |
| H-04 | Pencatatan barang masuk dan keluar manual | Selisih stok, risiko dijual ganda (*double-booking*), margin tergerus | Audit alur catatan stok masuk dan keluar yang berjalan |
| H-02 | Keterlambatan penyaluran dan penanganan membuat hasil panen rusak atau tidak terserap | Susut pascapanen dan kerugian pendapatan | Observasi waktu tunggu dari panen sampai ke pengepul |

Hipotesis H-01, H-05, dan H-06 pada v1.2 (petani, Buyer, dan fragmentasi antaraktor) tetap dicatat sebagai konteks, tetapi bukan fokus proposal.

### 2.2 Bukti pendukung yang harus dilengkapi

Proposal bagian B mewajibkan data atau fakta lapangan. Tabel ini adalah daftar kerja, belum berisi data.

| Klaim yang akan ditulis | Jenis bukti | Sumber (URL, judul, tahun) | Status verifikasi |
|---|---|---|---|
| Fluktuasi harga komoditas hortikultura (tomat) merugikan pelaku rantai pasok | Data resmi (BPS, Kementan, Bapanas) atau jurnal terbuka | **TODO** | Belum |
| Susut pascapanen hortikultura | Jurnal atau laporan resmi | **TODO** | Belum |
| Pencatatan stok manual di tingkat pengepul | Wawancara 1 sampai 2 pengepul, atau studi terbuka | **TODO** | Belum |
| Peran pengepul dalam rantai pasok hortikultura Indonesia | Data resmi atau jurnal terbuka | **TODO** | Belum |

Aturan pengisian: setiap angka harus punya sumber yang bisa dibuka, dicek langsung oleh anggota tim, dan ditulis di daftar pustaka gaya IEEE. Jika data tidak ditemukan, tulis klaim secara kualitatif dan akui keterbatasannya. Wawancara tidak boleh menyimpan data pribadi asli di aplikasi. Data di aplikasi harus sintetis.

### 2.3 Batasan ruang lingkup masalah

- Komoditas demo: tomat. Skema mendukung cabai dan sayuran.
- Aktor transaksi: Petani, Mitra Niaga, Buyer. Transaksi langsung Petani ke Buyer berada di luar MVP.
- Pembayaran dan pengiriman dicatat manual (tanpa *payment gateway* dan tanpa integrasi ekspedisi).

---

## 3. Analisis Solusi Eksisting

### 3.1 JuruTani

Sumber: situs publik jurutani.com (beranda), diakses 19 Desember 2026. Halaman fitur lain dan fitur di balik login belum diperiksa.

| Aspek | JuruTani (dari beranda) | NUSANTARA |
|---|---|---|
| Fokus | Penyuluhan dan informasi petani: cuaca, harga pangan, konsultasi pakar, kursus, komunitas, berita | Operasional rantai pasok: pengadaan, QC, stok, penjualan |
| Pengguna utama | Petani | Mitra Niaga |
| AI | Asisten tanya jawab (Pucuk), foto daun, saran semprot dan pupuk | Agen dengan *tool calling*, proposal aksi, persetujuan manusia sebelum eksekusi |
| Marketplace | Ada Pasar Tani untuk transaksi hasil panen dan sarana tani | Transaksi melalui Mitra Niaga, bukan marketplace bebas |
| Perantara | Menonjolkan distribusi tanpa perantara | Mendigitalkan dan menertibkan peran perantara |
| Inventori dan QC | Tidak terlihat di beranda | Ledger *append-only*, *batch traceability*, QC, reservasi atomik |
| Platform | Web dan aplikasi Android | Web |
| Dukungan institusi | Berafiliasi dengan Kementan dan Polbangtan | MVP tim mahasiswa |

### 3.2 Posisi NUSANTARA

JuruTani dan NUSANTARA melayani sisi yang berbeda. JuruTani kuat di **informasi dan edukasi petani**. NUSANTARA fokus pada **eksekusi operasional Mitra Niaga** dengan agen yang bertindak dan kendali manusia yang eksplisit. Keduanya bersifat saling melengkapi, jadi proposal menggunakan bahasa netral dan tidak mengklaim lebih baik secara keseluruhan.

Jawaban untuk pertanyaan juri "kenapa memakai perantara?": pengepul sudah menjadi kenyataan rantai pasok hortikultura. NUSANTARA mendigitalkan perannya agar pengadaan, mutu, dan stok lebih tertib, bukan menghilangkannya. Transaksi langsung Petani ke Buyer dicatat sebagai pertimbangan Fase 2.

### 3.3 Solusi lain yang perlu dikaji

**TODO:** kaji 2 sampai 3 platform agritech atau rantai pasok lain, catat sumber dan tanggal akses, lalu tambahkan ke tabel 3.1. Tulis hanya fitur yang benar-benar terverifikasi di platform tersebut.

---

## 4. Tujuan Produk dan Kriteria Keberhasilan

### 4.1 Tujuan produk

1. Membantu Mitra Niaga memenuhi permintaan Buyer lewat analisis kekurangan pasokan dan konsolidasi multi-petani.
2. Menjaga integritas persediaan lewat ledger, QC terpisah, dan reservasi atomik.
3. Menjaga kendali manusia atas semua aksi yang mengubah data penting.
4. Menjaga kerahasiaan margin Mitra Niaga dan harga beli petani dari Buyer.
5. Tetap berfungsi saat layanan AI gagal (*graceful fallback*).

### 4.2 Metrik teknis (dari pengujian tim)

Status di bawah dilaporkan tim pada v1.2. Dokumen ini menuliskannya sebagai hasil pengujian yang dilakukan, bukan jaminan mutlak.

| Aspek | Indikator | Hasil pengujian yang dilaporkan |
|---|---|---|
| Alur utama | Skenario 500 kg tomat berjalan dari permintaan sampai selesai | Berjalan tanpa intervensi manual di database (pytest dan demo browser) |
| Integritas stok | Tidak ada stok negatif atau penawaran ganda pada stok tereservasi | Lolos uji konkurensi 2 *thread* dengan `SELECT ... FOR UPDATE` |
| Isolasi data | Pembatasan akses per role dan kerahasiaan margin | Lolos pytest RBAC dan isolasi DTO, tidak ditemukan kebocoran lintas role |
| Kepatuhan agen | Angka berasal dari *tool*, mutasi hanya setelah persetujuan | Tidak ditemukan pelanggaran pada pengujian yang dilakukan |
| Ketahanan | Alur manual tetap jalan saat LLM gagal atau koneksi bermasalah | *Fallback* manual berfungsi pada pengujian |

### 4.3 Metrik dampak (simulasi, perlu diukur)

Metrik ini diukur dengan membandingkan alur manual dan alur dengan agen pada data sintetis. Hasilnya harus ditulis sebagai hasil simulasi.

| Metrik | Cara ukur | Baseline (manual) | Dengan agen |
|---|---|---|---|
| Waktu menyusun rencana pengadaan untuk permintaan 500 kg | Stopwatch pada skenario yang sama, minimal 3 kali ulang | **TODO** | **TODO** |
| Kasus *double-booking* yang berhasil dicegah | Jumlah percobaan reservasi ganda pada uji konkurensi | **TODO** | **TODO** |
| Selisih stok antara catatan dan ledger | Rekonsiliasi di akhir skenario | **TODO** | **TODO** |
| Persentase keputusan agen yang ditolak atau diubah manusia | Hitung dari audit log selama uji coba | tidak berlaku | **TODO** |
| Ketepatan rentang estimasi harga (*backtest*) | Persentase harga aktual yang masuk rentang estimasi dan rata-rata selisihnya terhadap data historis publik | tidak berlaku | **TODO** |

Target angka ditetapkan setelah baseline terukur. Jangan menulis target sebelum ada pengukuran.

---

## 5. Persona dan Hak Akses

| Role | Peran | Fokus | Kewenangan data kunci |
|---|---|---|---|
| **Mitra Niaga** | **Pelanggan utama** | Agen pemenuhan, pengadaan petani, QC, ledger, penjualan ke Buyer | Mengelola pengadaan, stok, QC, dan penjualan milik sendiri. Tidak boleh mengubah transaksi mitra lain. |
| Petani | Pendukung (pasokan) | Mengisi ketersediaan panen, menyetujui penawaran, agen prediksi panen dan harga | Hanya mengelola listing dan penawaran milik sendiri. Agen hanya membaca sinyal pasar agregat anonim. |
| Buyer | Pendukung (permintaan) | Mengajukan permintaan, menyetujui atau menolak penawaran, verifikasi terima | Tidak boleh melihat harga beli petani, identitas petani pemasok, maupun margin Mitra. |
| Admin | Pengelola sistem | Verifikasi akun, monitoring, audit log, reset demo | Bukan pelaku transaksi. Akun dibuat lewat CLI atau seeding, tidak lewat registrasi publik. |

Akun baru berstatus `PENDING_VERIFICATION` sampai disetujui Admin. Akun `SUSPENDED` langsung diblokir pada permintaan API berikutnya lewat pengecekan status ke database.

---

## 6. Ruang Lingkup

### 6.1 Dalam lingkup (MVP)

1. Autentikasi (bcrypt dan JWT di cookie HttpOnly), verifikasi Admin, pencabutan sesi, RBAC 4 role.
2. Petani: pencatatan, edit, dan penarikan (`WITHDRAWN`) ketersediaan panen, foto bukti, persetujuan atau penolakan penawaran, agen prediksi panen dan harga.
3. Buyer: permintaan, pembatalan, perbandingan, persetujuan atau penolakan penawaran, pembatalan pra-kirim, verifikasi terima berfoto.
4. Mitra Niaga: pengadaan dari petani, penerimaan dan QC terpisah, ledger, penawaran ke Buyer, pesanan dan pengiriman manual.
5. Reservasi stok atomik dan pengurangan stok saat barang keluar.
6. **Agen Mitra Niaga**: analisis kesenjangan pasokan dan permintaan, konsolidasi multi-petani, proposal aksi dengan persetujuan manusia, *fallback* manual.
7. **Agen Petani**: prediksi jendela panen, prakiraan hujan 7 hari, estimasi rentang harga agregat anonim, tombol terapkan ke form (persetujuan eksplisit).
8. Notifikasi dalam aplikasi, dashboard Admin, audit log dengan ekspor CSV, reset demo 1 klik.

### 6.2 Tambahan kecil (T-01 sampai T-09, dikerjakan bertahap sebelum freeze)

| Kode | Tambahan | Tujuan | Catatan |
|---|---|---|---|
| T-01 | **Alasan di setiap rekomendasi agen** (misalnya mengapa Petani A dipilih) | Agen terasa bernalar dan mudah dijelaskan ke juri | Alasan dihasilkan dari data tool, bukan karangan LLM |
| T-02 | **Skenario susun ulang**: stok berubah sebelum persetujuan, validasi ulang gagal, agen menyusun ulang | Membuktikan perilaku adaptif | Fondasi validasi ulang sudah ada |
| T-03 | **Panel jejak keputusan**: durasi run, tool yang dipanggil, keputusan manusia | Transparansi dan bahan tanya jawab | Data audit sudah ada, tinggal ditampilkan |
| T-04 | **Login demo cepat** untuk akun dummy tiap role | Smoke test juri dan video satu take lebih mulus | Hanya akun hasil seeding, diberi label jelas |
| T-05 | **Indikator progres per langkah** saat agen berjalan | Menghindari kesan *hang* pada batas lunak 35 detik | Hanya sisi tampilan |
| T-06 | **Instruksi singkat opsional** ke agen (misalnya "utamakan petani terdekat") | Mendekatkan ke syarat menerima instruksi tingkat tinggi | Usulan, tim memutuskan setelah melihat sisa waktu |
| T-07 | **Grafik dan visualisasi data** (bar kebutuhan versus pasokan, stok, ledger, grafik Admin) | Data lebih mudah dipahami juri dan pengguna | Detail di 7.6. Butuh endpoint agregat dari Backend. Dikerjakan bertahap sesuai prioritas. |
| T-08 | **Unggah dan galeri foto QC yang rapi** | Bukti mutu mudah ditinjau dan dibandingkan | Detail di 7.7. Fitur foto sudah ada di v1.2, ini perapihan tampilan. |
| T-09 | **Label estimasi dan kartu sumber data** pada hasil agen Petani | Kejujuran dan keterlacakan hasil | Detail di 7.9. Termasuk atribusi Open-Meteo. |
| T-10 | **Verifikasi asal foto QC**: kamera in-app, pembacaan EXIF/C2PA, deteksi foto AI | Foto bukti QC berasal dari kamera, bukan screenshot, hasil edit, atau gambar AI | Detail di 7.11. Provider API deteksi AI dan API key belum diputuskan (keputusan terbuka no. 18). |
| T-11 | **Komoditas dinamis & agen pencocokan otomatis**: master komoditas tumbuh dari permintaan/listing; agen Mitra otomatis mencocokkan permintaan dengan listing Petani dan menyusun rencana `PENDING_APPROVAL` | Komoditas apa pun bisa diminta Pembeli (mis. Kentang) tanpa menunggu master; agen proaktif menangkap pasokan baru, keputusan tetap di manusia | Detail di 7.12. Prioritas 1 sudah jalan di frontend memakai shared mock store; backend belum diimplementasikan (keputusan terbuka no. 19). |

### 6.3 Di luar lingkup

Diagnosis penyakit lewat citra, IoT dan sensor lahan, *forecasting* harga jangka panjang, *payment gateway* dan escrow, integrasi ekspedisi dan GPS, optimasi rute, marketplace transaksi langsung Petani ke Buyer, serta fitur penyuluhan, kursus, komunitas, dan berita.

### 6.4 Aturan pembekuan

Setelah tanggal freeze internal (1 Januari 2027), tidak ada fitur baru. Hanya perbaikan *bug* dan perawatan sistem. Kode yang dikumpulkan pada 6 Januari 2027 bersifat final dan terkunci.

---

## 7. Kebutuhan Fungsional

### 7.1 Agen Mitra Niaga

**Masukan:** permintaan Buyer (komoditas, jumlah, grade, anggaran, jadwal) dan, bila T-06 dikerjakan, instruksi singkat dari Mitra.

**Langkah yang dilakukan agen (pemecahan tugas):**

1. Membaca permintaan Buyer.
2. Mengecek stok bebas dan stok tereservasi.
3. Menghitung kekurangan bersih di backend.
4. Memetakan pasokan petani yang tersedia.
5. Menyusun rencana konsolidasi multi-petani.
6. Menyimpan proposal berstatus `PENDING_APPROVAL` beserta alasan.

**Aturan perilaku:**

- Jika stok cukup, agen tidak membuat proposal pengadaan.
- Semua angka dihitung oleh *tool* backend. LLM hanya memilih langkah dan menjelaskan hasil.
- Aksi yang mengubah data hanya berjalan setelah persetujuan manusia, dan penegakannya ada di kode backend, bukan di *prompt*.
- Saat persetujuan, backend memvalidasi ulang stok dan pasokan. Jika gagal, aksi tidak dieksekusi dan agen dapat menyusun ulang (T-02).
- Jika LLM gagal atau kuota habis, sistem beralih ke analisis deterministik dan alur manual.

**Kapabilitas tool (nama persisnya mengikuti kode, tabel ini hanya pemetaan fungsi):**

| Fungsi | Jenis | Boleh mengubah data? |
|---|---|---|
| Membaca permintaan Buyer | Baca | Tidak |
| Mengecek stok bebas dan tereservasi | Baca | Tidak |
| Menghitung kekurangan bersih | Baca dan hitung | Tidak |
| Memetakan pasokan petani | Baca | Tidak |
| Menyusun proposal konsolidasi | Tulis ke antrean | Hanya membuat status `PENDING_APPROVAL` |
| Mengeksekusi proposal | Tulis berisiko | Hanya jika status disetujui manusia dan validasi ulang lolos |

### 7.2 Agen Petani

Memanggil empat *tool* secara paralel: `estimate_crop_harvest_window`, `get_market_price_signals`, `get_upcoming_demand_windows`, dan `get_external_weather_and_price_benchmark`. Hasil ditampilkan dalam tiga kartu (waktu panen, harga, cuaca 7 hari) dan jejak *tool*. Penerapan ke form panen adalah aksi persetujuan eksplisit oleh Petani. Agen ini tidak menyentuh transaksi secara otomatis.

Hasil agen Petani diperlakukan sebagai **estimasi pendukung keputusan** berbentuk rentang, bukan ramalan pasti. Sumber data, cara memvalidasi, dan aturan penampilan hasil ada di bagian 7.9.

Posisi dalam pitch: agen Petani adalah pendukung sisi pasokan. Fokus utama presentasi tetap agen Mitra Niaga.

### 7.3 Status penting dalam sistem

| Objek | Status |
|---|---|
| Akun | `PENDING_VERIFICATION`, `ACTIVE`, `SUSPENDED` |
| Komoditas (master) | aktif / nonaktif; entri baru otomatis dibuat dari permintaan atau listing (`dibuatDari`: `SEED`, `PERMINTAAN`, `LISTING`, `MANUAL`) |
| Proposal agen | `PENDING_APPROVAL`, `EXECUTED`, `REJECTED`, `STALE` (gagal validasi ulang; lihat 7.12) |
| Listing panen | termasuk `WITHDRAWN` |
| Permintaan Buyer | termasuk `CANCELLED`, `COMPLETED`; status turunan **Menunggu Pasokan** (belum ada rencana/pasokan cocok) — lihat 7.12 |
| Penawaran | termasuk `REJECTED`; penawaran beli hasil agen ditandai `sumber = AGEN` |
| Reservasi stok | termasuk `CONSUMED`, `RELEASED` |
| Jenis ledger | `IN_PURCHASE`, `QC_SHRINKAGE`, `DAMAGE_ADJUSTMENT`, `OUT_SALE` |
| Pembayaran (manual) | `UNPAID`, `PARTIAL`, `PAID` |
| Pengiriman (manual) | `PROCESSING`, `READY_TO_SHIP`, `SHIPPED`, `DELIVERED` |

Daftar status di atas mengikuti v1.2. Cocokkan dengan kode sebelum dipakai di proposal.

### 7.4 Struktur Navigasi dan Fitur per Role (usulan)

Daftar di bawah adalah usulan struktur menu untuk desain di Figma dan implementasi frontend. Rincian isi tiap halaman ada di bagian 7.10. Fitur dasarnya berasal dari v1.2. **Nama dan jumlah tab adalah usulan** dan harus dicocokkan dengan endpoint yang sudah ada di backend sebelum dikunci. Kolom Asal menandai apakah fitur sudah ada di v1.2 atau baru.

**Fitur umum semua role:** login, registrasi publik (hanya Petani, Mitra Niaga, dan Buyer atau Pembeli), status akun (`PENDING_VERIFICATION`, `ACTIVE`, `SUSPENDED`), notifikasi dalam aplikasi, profil, dan ubah kata sandi (tercatat di audit log).

**Catatan proposal.** Bagian C proposal meminta 3 sampai 5 fitur utama. Usulan lima fitur utama: (1) agen Mitra Niaga dengan persetujuan manusia, (2) konsolidasi pengadaan multi-petani, (3) *inventory ledger* dan QC terpisah, (4) reservasi stok atomik anti *double-booking*, (5) agen Petani untuk estimasi panen dan harga. Fitur lain (notifikasi, Admin, grafik) disebut sebagai pendukung.

#### Mitra Niaga (pelanggan utama)

| Tab | Isi | Aksi yang boleh | Asal |
|---|---|---|---|
| Beranda | Ringkasan stok, permintaan terbuka, peringatan masa simpan, notifikasi | Hanya melihat | v1.2 |
| Permintaan Buyer | Daftar permintaan terbuka dengan tab status (`Semua`, `Menunggu Pasokan`, `Menunggu Persetujuan`, `Disetujui`, `Ditolak`) dan **panel agen** (progres, jejak *tool*, proposal beserta alasan). Agen berjalan otomatis saat permintaan baru/listing baru (T-11) | Jalankan agen, setujui, tolak, atau ubah proposal | v1.2, otomatis (T-11) |
| Pengadaan | Pasokan petani yang tersedia, penawaran beli yang diajukan, status persetujuan petani, riwayat pengadaan | Cari pasokan, ajukan penawaran beli | v1.2 |
| Penerimaan dan QC | Form penerimaan, QC per grade, jumlah rusak dan susut, catatan, foto QC (7.7) | Catat penerimaan dan hasil QC | v1.2, tampilan dirapikan (T-08) |
| Inventori | Stok total, tereservasi, dan bebas, batch beserta jejak petani, ledger, peringatan masa simpan, grafik stok (7.6) | Lihat dan ekspor CSV (ledger tidak dapat diedit atau dihapus) | v1.2, grafik baru (T-07) |
| Penjualan | Penyusunan penawaran ke Buyer dari stok bebas | Buat penawaran (backend menolak jika melebihi stok bebas) | v1.2 |
| Pesanan dan Pengiriman | Ongkir manual, status pembayaran, status pengiriman, konfirmasi keluar gudang | Ubah status, konfirmasi barang keluar (ledger berkurang atomik) | v1.2 |
| Jejak Keputusan | Riwayat run agen dan keputusan manusia | Hanya melihat | Baru (T-03) |

Hak akses: mengelola pengadaan, stok, QC, dan penjualan **milik sendiri**. Tidak boleh mengubah transaksi mitra lain. Proposal agen hanya dieksekusi setelah ia menyetujui, dan stok divalidasi ulang saat itu.

#### Petani

| Tab | Isi | Aksi yang boleh | Asal |
|---|---|---|---|
| Beranda | Ringkasan listing aktif, penawaran masuk, notifikasi | Hanya melihat | v1.2 |
| Ketersediaan Panen | Form panen (komoditas bebas dengan autocomplete master + tambah baru, jumlah, tanggal, harga, foto), daftar listing dengan pencarian dan filter | Tambah, edit, tarik (`WITHDRAWN`) | v1.2, komoditas dinamis (T-11) |
| Prediksi AI | Tiga kartu (waktu panen, harga, cuaca 7 hari), ringkasan, jejak *tool*, kartu sumber data (7.9) | Jalankan agen, **Terapkan ke Form** | v1.2, label estimasi baru (T-09) |
| Penawaran Masuk | Penawaran beli dari Mitra Niaga | Setujui atau tolak | v1.2 |
| Riwayat Penjualan | Total volume terjual dan riwayat transaksi | Hanya melihat | v1.2 |

Hak akses: hanya listing dan penawaran **milik sendiri**. Edit atau tarik hanya untuk porsi yang belum terikat komitmen. Agen hanya membaca sinyal pasar agregat anonim, bukan data petani lain atau margin Mitra, dan tidak mengubah transaksi secara otomatis.

#### Buyer (Pembeli)

| Tab | Isi | Aksi yang boleh | Asal |
|---|---|---|---|
| Beranda | Ringkasan permintaan dan pesanan aktif, notifikasi | Hanya melihat | v1.2 |
| Permintaan Saya | Form permintaan (komoditas bebas dengan autocomplete master + tambah baru, jumlah, grade, anggaran maksimal, lokasi kirim, jadwal) dan daftarnya | Buat, batalkan (`CANCELLED`, selama belum menjadi pesanan aktif) | v1.2, komoditas dinamis (T-11) |
| Penawaran | Penawaran dari Mitra Niaga untuk dibandingkan | Setujui (memicu reservasi stok atomik) atau tolak (`REJECTED`) | v1.2 |
| Pesanan | Status pembayaran dan pengiriman, riwayat | Batalkan sebelum barang keluar (reservasi dilepas), verifikasi terima dengan foto dan catatan (`COMPLETED`) | v1.2 |

Hak akses: hanya permintaan dan pembelian **milik sendiri**. Tidak boleh melihat harga beli petani, identitas petani pemasok, maupun margin Mitra Niaga. Agen tidak tersedia untuk Buyer.

#### Admin (pendukung)

| Tab | Isi | Aksi | Asal |
|---|---|---|---|
| Overview | Statistik dan grafik (distribusi role, transaksi, rasio AI sukses versus *fallback*) | Hanya melihat | v1.2, grafik dirapikan (T-07) |
| Pengguna | Daftar akun dan filter role | Setujui, tolak, tangguhkan | v1.2 |
| Transaksi | Pengawasan transaksi | Hanya melihat | v1.2 |
| Komoditas | Master komoditas dan `shelf_life_days` | Kelola | v1.2 |
| Monitoring AI | Daftar run dan detail *tool* | Hanya melihat | v1.2 |
| Audit Log | Riwayat aksi | Ekspor CSV | v1.2 |
| Reset Demo | Mengembalikan data simulasi 500 kg tomat | Reset, dengan dialog konfirmasi di dalam halaman | v1.2 |

Hak akses: bukan pelaku transaksi. Akun Admin tidak dibuat lewat registrasi publik, hanya lewat CLI atau *seeding*.

### 7.5 Matriks Hak Akses

| Aksi | Petani | Mitra Niaga | Buyer | Admin |
|---|---|---|---|---|
| Membuat listing panen | Ya | Tidak | Tidak | Tidak |
| Membuat permintaan | Tidak | Tidak | Ya | Tidak |
| Melihat permintaan Buyer terbuka | Tidak | Ya | Hanya milik sendiri | Pengawasan |
| Menjalankan agen | Agen Petani | Agen Mitra | Tidak | Hanya monitoring |
| Menyetujui proposal agen | Tidak | Ya | Tidak | Tidak |
| Menyetujui penawaran beli dari Mitra | Ya | Mengajukan | Tidak | Tidak |
| Menyetujui penawaran jual ke Buyer | Tidak | Mengajukan | Ya | Tidak |
| Penerimaan dan QC | Tidak | Ya | Tidak | Tidak |
| Melihat dan mengekspor ledger | Tidak | Milik sendiri | Tidak | Belum ditetapkan di PRD |
| Melihat harga beli petani dan margin | Tidak | Ya | Tidak | Belum ditetapkan di PRD |
| Memverifikasi akun | Tidak | Tidak | Tidak | Ya |
| Reset demo | Tidak | Tidak | Tidak | Ya |

Prinsip implementasi:

- Rute dipisah per role (misalnya grup rute `(petani)`, `(mitra)`, `(buyer)`, `(admin)`) dengan *layout* dan menu masing-masing.
- Menyembunyikan menu bukan pengamanan. Penegakan hak akses tetap di backend. Frontend mengatur tampilan dan mengarahkan ulang saat API membalas 401 atau 403.
- Baris bertanda "Belum ditetapkan di PRD" harus diputuskan Backend dan PM, lalu dicatat di dokumen ini.

### 7.6 Visualisasi Data (T-07)

| Lokasi | Grafik | Sumber data | Prioritas |
|---|---|---|---|
| Kartu proposal agen (Mitra) | Bar bersegmen kebutuhan versus pasokan (stok bebas, Petani A, Petani B terhadap target 500 kg) | Keluaran *tool* agen | P1, cukup dengan Tailwind murni |
| Inventori (Mitra) | Bar bersegmen stok: total sama dengan bebas ditambah tereservasi | Saldo ledger | P1 |
| Kartu Prediksi AI (Petani) | Batang curah hujan 7 hari dan rentang harga | Keluaran *tool* agen | P1, di dalam kartu yang sudah ada |
| Inventori (Mitra) | Garis atau area pergerakan ledger (masuk, keluar, susut) | Ledger | P2 |
| Penerimaan dan QC (Mitra) | Bar susut dan rusak per batch | Data QC | P2 |
| Overview (Admin) | Donut distribusi role, bar transaksi per status, rasio AI sukses versus *fallback* | Agregat Admin | P2, dikerjakan terakhir |

Catatan teknis:

- Komponen grafik berupa *client component* (`"use client"`).
- Data grafik berasal dari endpoint agregat di backend. Frontend tidak menghitung dari data mentah.
- Setiap grafik punya *state* kosong, memuat, dan error.
- Informasi tidak boleh bergantung pada warna saja. Tampilkan label dan nilai.
- Jika memakai pustaka grafik, catat nama, versi, dan lisensinya untuk daftar di pitch deck, serta cek kompatibilitas dengan versi React yang dipakai Next.js 15.5.

### 7.7 Unggah dan Galeri Foto QC (T-08)

Aturan dasar dari v1.2: foto JPG, PNG, atau WEBP, maksimal 3 MB, divalidasi *magic bytes* di backend. Kualitas awal petani dan hasil QC Mitra Niaga dipisahkan, dan foto tersedia pada panen, QC, dan penerimaan Buyer.

**Unggah**

- Area *drag and drop* dan tombol kamera di ponsel.
- Pratinjau berbentuk grid, tombol hapus per foto, indikator progres, dan pesan error yang jelas.
- Validasi tipe dan ukuran di sisi klien untuk umpan balik cepat. Backend tetap pemeriksa utama.

**Galeri**

- Thumbnail seragam (rasio 1:1 atau 4:3, `object-cover`, sudut membulat).
- *Lightbox* saat foto diklik, dengan zoom dan navigasi antarfoto.
- Keterangan per foto: waktu, pengunggah, dan grade.
- Tab Panen, QC, dan Terima. Tampilan berdampingan foto Petani versus foto QC untuk memperjelas perbedaan mutu.
- Ringkasan QC di dekat galeri: jumlah diterima, rusak, susut, dan rincian grade.

**State yang didesain di Figma:** kosong, satu foto, banyak foto, sedang mengunggah, gagal, dan file terlalu besar.

**Catatan teknis dan kepatuhan**

- Jika memakai `next/image`, atur `remotePatterns`, atau gunakan `unoptimized` bila gambar melalui proxy.
- Tempat penyimpanan foto dan batas kapasitas layanan gratis belum ditetapkan di PRD (lihat keputusan terbuka no. 11).
- Foto untuk demo harus milik sendiri atau berlisensi, tanpa wajah atau data pribadi.

### 7.8 Penempatan Agen di Antarmuka

**Letak agen di arsitektur:** orkestrator agen berada di **backend**. Kunci API LLM tidak boleh ada di browser, dan aturan persetujuan harus ditegakkan di backend. Peran frontend ada tiga: memicu agen lewat proxy, menampilkan hasilnya, dan mengirim keputusan manusia ke API.

**Prinsip tampilan:** agen tampil sebagai alur kerja yang terlihat (langkah, proposal, persetujuan), bukan jendela *chat*. Guidebook menolak solusi yang hanya berbentuk tanya jawab.

**Mitra Niaga.** Pintu masuk ada di halaman detail permintaan Buyer, dengan tombol **Jalankan Agen** di header kartu permintaan. Panel agen berupa *drawer* sisi kanan atau *section* di bawah ringkasan permintaan. Penanda di luar panel: badge "Menunggu persetujuan" di daftar permintaan dan notifikasi.

```
Permintaan #123   500 kg Tomat Grade A, kirim Jumat       [Jalankan Agen]
Ringkasan: stok bebas 150 | tereservasi 0 | kurang 350

Panel Agen
  Langkah : [selesai] Baca permintaan  [selesai] Cek stok  [berjalan] Hitung kekurangan
  Proposal: Petani A 200 kg, Petani B 150 kg, beserta alasan tiap pilihan
  Bar     : [stok 150][Petani A 200][Petani B 150] dari target 500 kg
  Aksi    : [Tolak]  [Ubah]  [Setujui]
```

**Petani.** Pada tab Prediksi AI, atau di atas form ketersediaan panen: tiga kartu hasil, jejak *tool*, kartu sumber data, dan tombol **Terapkan ke Form**.

**Admin.** Tab Monitoring AI berisi daftar run, detail *tool*, dan grafik rasio sukses versus *fallback*.

**Buyer.** Tidak ada agen.

**State panel agen yang wajib didesain:** idle, berjalan (progres per langkah), menunggu persetujuan, ditolak, disetujui dan dieksekusi, validasi ulang gagal lalu susun ulang, *fallback* (banner "AI tidak tersedia" disertai analisis manual), dan error.

### 7.9 Sumber Data dan Validasi Estimasi Agen Petani (T-09)

**Prinsip.** Keluaran agen Petani adalah **estimasi pendukung keputusan berbentuk rentang**, bukan prediksi yang dijamin benar. Pada v1.2, *forecasting* harga berbasis model *machine learning* jangka panjang berada di luar lingkup.

**Sumber data**

| Keluaran | Sumber | Catatan |
|---|---|---|
| Waktu panen optimal | Umur tanaman atau tanggal tanam dari petani, serta konfigurasi komoditas di database (siklus panen, `shelf_life_days`) | Sumber angka siklus panen perlu dicantumkan (keputusan terbuka no. 12) |
| Estimasi harga | Sinyal pasar agregat anonim dari database aplikasi dan pita acuan harga musiman hortikultura nasional | Asal pita acuan perlu dicantumkan (keputusan terbuka no. 12) |
| Jendela permintaan | Permintaan Buyer terbuka di database | Data dari aplikasi sendiri |
| Cuaca 7 hari | Open-Meteo | Data eksternal, akurasi ditentukan model cuaca |
| Ringkasan dan alasan | Gemini | Hanya menjelaskan hasil *tool*, bukan sumber angka |

**Open-Meteo.** Data berasal dari model prakiraan layanan cuaca nasional. Paket gratis hanya untuk penggunaan non-komersial dengan batas kurang dari 10.000 panggilan per hari, data berlisensi CC BY 4.0, dan tautan atribusi "Weather data by Open-Meteo.com" wajib tampil. Penyedia tidak bertanggung jawab atas ketidakakuratan data, sehingga cuaca ditulis sebagai prakiraan. Ketentuan diperiksa dari situs resmi pada 20 Desember 2026, cek ulang sebelum submission.

**Lapisan validasi**

1. **Angka bersumber dari *tool*.** Uji otomatis memeriksa bahwa setiap angka di teks hasil ada pada keluaran *tool*. Angka tanpa sumber membuat uji gagal.
2. **Uji unit perhitungan deterministik**, misalnya tanggal tanam tertentu dengan siklus tertentu menghasilkan jendela panen yang diharapkan. Siklus panen diambil dari sumber resmi dan dicantumkan di daftar pustaka.
3. ***Backtest* harga** terhadap data historis publik yang sumber dan lisensinya jelas. Ukur persentase harga aktual yang masuk rentang estimasi dan rata-rata selisihnya. Angka hasil baru ditulis setelah benar-benar dihitung.
4. **Tinjauan lapangan** oleh satu atau dua petani atau penyuluh terhadap kewajaran rekomendasi, dicatat apa adanya.
5. **Kendali manusia.** Agen tidak mengubah transaksi. Petani harus menekan tombol Terapkan secara sadar.
6. ***Fallback* deterministik** saat LLM gagal.

**Aturan tampilan (tugas Frontend)**

- Tampilkan **rentang**, bukan satu angka tunggal.
- Beri label **"Estimasi"** pada setiap kartu hasil.
- Sediakan kartu **Sumber Data**: asal data, waktu pembaruan, dan jumlah sampel bila tersedia.
- Pasang tautan atribusi Open-Meteo pada kartu cuaca.
- Beri label **"Data simulasi"** yang jelas pada mode demo. Data harga dan permintaan saat demo berasal dari simulasi, bukan harga pasar sungguhan.
- Pertahankan jejak *tool* sebagai bukti bahwa angka berasal dari data.

**Jawaban untuk juri (isi sesuai kondisi sebenarnya).** Sistem memberi estimasi berbentuk rentang. Perhitungan dilakukan *tool* di backend dari data database, siklus tanam, dan prakiraan cuaca eksternal, sedangkan LLM hanya menjelaskan hasilnya. Setiap angka dapat ditelusuri ke keluaran *tool*, dan petani yang memutuskan penerapannya. Kalimat tentang pengujian dengan data historis hanya boleh disampaikan jika *backtest* sudah dikerjakan. Jika belum, sampaikan sebagai rencana pengembangan.

Keterbatasan ini ditulis di proposal bagian Kesimpulan dan Saran.

### 7.10 Spesifikasi Antarmuka per Halaman

Bagian ini merinci apa yang tampil di frontend. Penanda yang dipakai:

- **(v1.2)** berarti tertulis di PRD v1.2.
- **(usulan)** berarti usulan penyusun dokumen. Frontend dan Backend harus mencocokkannya dengan endpoint dan data yang ada sebelum dikunci sebagai kontrak.

#### 7.10.1 Komponen dan aturan bersama

| Komponen | Aturan |
|---|---|
| Kerangka halaman | Menu samping per role. Header berisi nama pengguna, role, lonceng notifikasi, dan tombol keluar (usulan) |
| Responsif | Desktop sebagai target utama. Tampilan Petani dan unggah foto harus nyaman di ponsel karena beban input petani dinilai tinggi (v1.2). Tabel lebar digulir horizontal di dalam wadahnya, bukan di seluruh halaman (usulan) |
| *State* umum | Memuat (kerangka *skeleton*), kosong (pesan dan tombol aksi), error (pesan dan tombol coba lagi), sesi berakhir (401, arahkan ke login), akses ditolak (403) (usulan) |
| Status akun | Halaman khusus untuk `PENDING_VERIFICATION` dan `SUSPENDED` (v1.2) |
| Dialog konfirmasi | Dibuat di dalam halaman, bukan dialog bawaan browser. Dipakai untuk setujui atau tolak proposal agen, setujui atau tolak penawaran, batalkan permintaan atau pesanan, tarik listing, konfirmasi barang keluar, tangguhkan akun, dan reset demo (usulan) |
| Badge status | Selalu berisi teks status, warna hanya pendukung. Nilai status mengikuti tabel 7.3. Pemetaan warna: hijau untuk aktif atau selesai, kuning untuk menunggu, merah untuk ditolak, dibatalkan, atau ditangguhkan, abu-abu untuk netral (usulan) |
| Notifikasi | Lonceng di header dengan jumlah belum dibaca dan daftar notifikasi (notifikasi dalam aplikasi lintas role, v1.2). Jenis yang diusulkan: penawaran baru, penawaran disetujui atau ditolak, proposal agen menunggu persetujuan, batch mendekati batas simpan (v1.2), akun diverifikasi atau ditangguhkan, status pesanan berubah, pesanan dibatalkan. Ada penanda sudah dibaca (usulan) |
| Tabel | Pencarian, filter, dan urutan. Paginasi untuk daftar panjang (usulan). Ekspor CSV untuk ledger dan audit log (v1.2). Pola baris kontrol di atas kartu tabel diseragamkan lewat komponen bersama `ListToolbar` (pencarian di kiri, filter, tombol aksi utama di kanan) — lihat 0.1 butir 7 |
| Formulir | Field wajib ditandai jelas. Validasi di sisi klien untuk umpan balik cepat dan pesan error dari backend tampil di dekat field. Tombol kirim nonaktif selama proses (usulan) |
| Foto | Aturan unggah dan galeri mengikuti 7.7 |
| Agen | Panel agen mengikuti 7.8 dan aturan hasil agen Petani mengikuti 7.9 |
| Aksesibilitas dasar | Kontras teks memadai, label pada setiap field, urutan fokus keyboard masuk akal, teks alternatif pada foto, informasi tidak bergantung pada warna saja (usulan) |
| Identitas visual | Hijau agritech NUSANTARA (v1.2) |

#### 7.10.2 Halaman umum

| Halaman | Isi | Catatan |
|---|---|---|
| Login | Identitas login dan kata sandi, tombol Masuk, tautan Daftar, serta tombol masuk akun demo per role (T-04) | Jenis identitas login (email atau nama pengguna) mengikuti backend. Tombol demo hanya memuat akun hasil *seeding* dengan label jelas (usulan) |
| Registrasi | Pilihan role (Petani, Mitra Niaga, Buyer), nama, kontak, kata sandi dan konfirmasinya, serta isian profil operasional sesuai role | Role Admin tidak tersedia (v1.2). Isian profil per role disesuaikan dengan backend (usulan) |
| Status akun | Pesan "menunggu verifikasi Admin" atau "akun ditangguhkan" | v1.2 |
| Profil | Ubah profil operasional dan ubah kata sandi (lama, baru, konfirmasi) | Perubahan kata sandi tercatat di audit log (v1.2) |

#### 7.10.3 Petani

**Beranda**

| Elemen | Rincian |
|---|---|
| Kartu ringkasan | Listing aktif, total volume tersedia, penawaran menunggu respons, total volume terjual (usulan) |
| Daftar | Penawaran masuk terbaru dan notifikasi (usulan) |

**Ketersediaan Panen**

| Elemen | Rincian |
|---|---|
| Form panen | Komoditas berupa combobox: pilih dari master atau ketik komoditas baru (mis. "Kentang"), lalu master bertambah otomatis saat listing disimpan (T-11, 7.12). Jumlah dalam kg, tanggal panen, harga penawaran per kg, kualitas awal menurut petani (grade), catatan, dan foto bukti opsional. Kualitas awal petani dipisahkan dari hasil QC Mitra (v1.2). Pilihan dan urutan field disesuaikan dengan backend (usulan) |
| Pengisian otomatis | Tanggal panen dan harga dapat terisi dari hasil agen lewat tombol Terapkan (v1.2) |
| Daftar listing | Pencarian dan filter (v1.2). Kolom yang diusulkan: komoditas, jumlah awal, sisa, harga, tanggal panen, status, aksi |
| Aksi | Edit dan tarik (`WITHDRAWN`) hanya untuk porsi yang belum terikat komitmen (v1.2) |
| *State* | Kosong (belum ada listing), mengunggah foto, foto gagal atau terlalu besar, simpan berhasil atau gagal |

**Prediksi AI**

| Elemen | Rincian |
|---|---|
| Input | Komoditas, umur tanaman (misalnya 64 hari) atau tanggal tanam (v1.2) |
| Tombol | "Prediksi Panen dan Harga" untuk komoditas terpilih (v1.2) |
| Hasil | Tiga kartu: Prediksi Waktu Panen Optimal, Estimasi Harga Pasar (Petani), Prakiraan Cuaca 7 Hari. Disusul ringkasan rekomendasi dan jejak 4 *tool* (v1.2) |
| Tambahan | Rentang pada angka, label "Estimasi", kartu Sumber Data, atribusi Open-Meteo, dan label "Data simulasi" pada mode demo (T-09, 7.9) |
| Aksi | **Terapkan Tanggal dan Harga ke Form Panen** (persetujuan Petani, v1.2) |
| *State* | Idle, berjalan, hasil, *fallback* (analisis deterministik), error |

**Penawaran Masuk**

| Elemen | Rincian |
|---|---|
| Daftar | Kolom yang diusulkan: Mitra pengaju, komoditas, jumlah, harga per kg, total, tanggal pengajuan, status |
| Aksi | Setujui atau tolak dengan dialog konfirmasi. Saat disetujui, sisa panen berkurang secara atomik (v1.2) |

**Riwayat Penjualan**

| Elemen | Rincian |
|---|---|
| Ringkasan | Total volume terjual (v1.2) |
| Daftar | Riwayat transaksi. Kolom yang diusulkan: tanggal, Mitra, komoditas, jumlah, nilai. Filter periode (usulan) |

#### 7.10.4 Mitra Niaga

**Beranda**

| Elemen | Rincian |
|---|---|
| Kartu ringkasan | Stok total, bebas, dan tereservasi (v1.2), jumlah permintaan terbuka, proposal menunggu persetujuan, penawaran menunggu respons (usulan) |
| Peringatan | Batch mendekati batas masa simpan (v1.2) |
| Daftar | Notifikasi terbaru |

**Permintaan Buyer**

| Elemen | Rincian |
|---|---|
| Daftar | Permintaan Buyer terbuka (v1.2). Kolom: pembeli (+ ID), komoditas, jumlah, anggaran, status (teks berwarna tanpa pill: oranye `#D9A651` untuk Menunggu Pasokan/Menunggu Persetujuan, hijau `#3E7A2E` untuk Disetujui, merah `#B3261E` untuk Ditolak), aksi Detail dan Lanjut ke Persetujuan. Tab status: Semua, Menunggu Pasokan, Menunggu Persetujuan, Disetujui, Ditolak dengan jumlah (T-11) |
| Filter | Status (tab) dan komoditas (usulan) |
| Detail permintaan | Drawer kanan: status agen (belum ada pasokan / rencana siap / disetujui / ditolak / gagal validasi), ringkasan kebutuhan (ID, pembeli, komoditas+grade, jumlah, anggaran, lokasi kirim, jadwal), stok bebas Mitra, kekurangan bersih, dan bilah progres terpenuhi dari stok. Tombol **Jalankan Agen** manual tetap tersedia sebagai cadangan |
| Panel agen | Header status, langkah-langkah, jejak *tool* (nama, status, durasi), kartu proposal berisi baris per petani (jumlah, harga per kg, subtotal) dan alasan tiap pilihan (T-01), bar kebutuhan versus pasokan (7.6), total biaya yang dihitung backend, peringatan jika validasi ulang gagal, serta tombol **Tolak**, **Ubah**, dan **Setujui** dengan dialog konfirmasi. Mitra dapat menolak atau mengubah proposal (v1.2). Batas pengubahan jumlah mengikuti pasokan petani (usulan) |
| *State* | Idle, berjalan, menunggu persetujuan, ditolak, disetujui dan dieksekusi, validasi ulang gagal lalu susun ulang, *fallback* dengan banner dan analisis manual, error (7.8) |

**Pengadaan**

| Elemen | Rincian |
|---|---|
| Pasokan Petani | Tabel pasokan yang tersedia (v1.2 menyebut pencarian pasokan petani). Kolom yang diusulkan: petani, komoditas, sisa kg, harga, tanggal panen, grade awal, aksi Ajukan Penawaran |
| Form penawaran beli | Jumlah (tidak melebihi sisa panen), harga per kg, catatan (usulan) |
| Penawaran Saya | Status penawaran dan persetujuan petani, riwayat pengadaan (v1.2) |

**Penerimaan dan QC**

| Elemen | Rincian |
|---|---|
| Pemilihan | Pilih pengadaan yang sudah disetujui petani (usulan) |
| Form | Jumlah diterima, rincian per grade (Grade A, Grade B, Grade C, Afkir), jumlah rusak atau susut, catatan, foto bukti QC opsional (v1.2) |
| Tampilan | Perbandingan kualitas awal petani dengan hasil QC (v1.2 memisahkan keduanya). Galeri foto mengikuti 7.7 |
| Verifikasi asal foto | Badge asal tiap foto (kamera asli, screenshot, tanpa jejak, AI terdeteksi, belum diverifikasi) dan ringkasan jumlah lolos atau gagal. Tombol **Simpan QC** nonaktif bila ada foto gagal verifikasi (7.11) (usulan) |
| Hasil | Sistem membuat batch berjejak petani dan baris ledger *append-only* (v1.2) |

**Inventori**

| Elemen | Rincian |
|---|---|
| Kartu stok | Total, tereservasi, dan bebas (v1.2) |
| Tabel batch | Kolom yang diusulkan: ID batch, komoditas, petani asal, jumlah awal, sisa, grade, tanggal masuk, batas simpan, badge peringatan masa simpan (v1.2) |
| Tabel ledger | Kolom yang diusulkan: waktu, batch, jenis (`IN_PURCHASE`, `QC_SHRINKAGE`, `DAMAGE_ADJUSTMENT`, `OUT_SALE`), jumlah, saldo, referensi. Filter dan ekspor CSV (v1.2). Tidak ada aksi ubah atau hapus |
| Grafik | Sesuai 7.6 |

**Penjualan**

| Elemen | Rincian |
|---|---|
| Form penawaran ke Buyer | Pilih permintaan, jumlah (backend menolak jika melebihi stok bebas, v1.2), harga jual per kg, total, catatan |
| Daftar penawaran | Status: menunggu, disetujui, ditolak (usulan) |
| Margin | Penayangan ringkasan margin untuk Mitra belum ditetapkan di PRD (keputusan terbuka no. 17). Margin tidak boleh terlihat oleh Buyer (v1.2) |

**Pesanan dan Pengiriman**

| Elemen | Rincian |
|---|---|
| Tabel pesanan | Kolom yang diusulkan: ID, Buyer, jumlah, nilai, ongkir, status pembayaran, status pengiriman |
| Aksi | Catat ongkir manual, ubah status pembayaran (`UNPAID`, `PARTIAL`, `PAID`), ubah status pengiriman (`PROCESSING`, `READY_TO_SHIP`, `SHIPPED`, `DELIVERED`), dan **Konfirmasi Keluar Gudang** dengan dialog. Konfirmasi memotong ledger secara atomik dan mengubah reservasi menjadi `CONSUMED` (v1.2) |

**Jejak Keputusan (T-03)**

| Elemen | Rincian |
|---|---|
| Tabel run | Waktu, permintaan, durasi, *tool* yang dipanggil, mode (AI atau *fallback*), keputusan manusia (setujui, tolak, ubah), dan pengambil keputusan (usulan) |
| Detail | Rincian langkah dan keluaran tiap *tool* |

#### 7.10.5 Buyer

**Beranda:** ringkasan permintaan aktif, penawaran menunggu keputusan, dan pesanan berjalan (usulan).

**Permintaan Saya**

| Elemen | Rincian |
|---|---|
| Form | Komoditas berupa combobox: pilih dari master atau ketik komoditas baru (mis. "Kentang") dengan petunjuk bahwa komoditas baru ditambahkan ke master saat disimpan (T-11, 7.12); jumlah kebutuhan, grade, anggaran maksimal, lokasi kirim, jadwal pengiriman (v1.2) |
| Daftar | Kolom yang diusulkan: ID, komoditas, jumlah, grade, anggaran, jadwal, status |
| Aksi | Batalkan (`CANCELLED`) selama belum menjadi pesanan aktif (v1.2), dengan dialog konfirmasi |

**Penawaran**

| Elemen | Rincian |
|---|---|
| Kartu perbandingan | Mitra Niaga, jumlah, harga per kg, total, jadwal, grade (usulan) |
| Yang **tidak** boleh tampil | Harga beli petani, identitas petani pemasok, dan margin internal Mitra (v1.2) |
| Aksi | **Setujui** (memicu reservasi stok atomik) atau **Tolak** (`REJECTED`), dengan dialog (v1.2) |

**Pesanan**

| Elemen | Rincian |
|---|---|
| Daftar dan detail | Status pembayaran, status pengiriman, ongkir, riwayat (usulan) |
| Aksi | Batalkan sebelum barang keluar gudang, reservasi dilepas menjadi `RELEASED` (v1.2) |
| Verifikasi terima | Form catatan dan foto bukti, hasilnya `COMPLETED` (v1.2) |

#### 7.10.6 Admin

| Tab | Isi | Catatan |
|---|---|---|
| Overview | Kartu metrik (distribusi role, transaksi, rasio AI sukses versus *fallback*) dan grafik (v1.2). Detail grafik di 7.6 | Dikerjakan terakhir |
| Pengguna | Pencarian dan filter role (v1.2). Kolom yang diusulkan: nama, role, status akun, tanggal daftar. Aksi setujui, tolak, tangguhkan dengan dialog | Penangguhan berlaku instan (v1.2) |
| Transaksi | Daftar pengawasan *read-only* (v1.2). Filter status dan periode (usulan) | Tanpa aksi ubah |
| Komoditas | Master komoditas dengan `shelf_life_days`, siklus panen, referensi grade, dan pita harga acuan musiman (v1.2). Form ubah (usulan) | Sumber angka perlu dicantumkan (keputusan terbuka no. 12) |
| Monitoring AI | Daftar run (agen, pengguna, mode, durasi, status) dan detail *tool* per run (v1.2) | Kolom tabel diusulkan |
| Audit Log | Tabel riwayat aksi dan ekspor CSV (v1.2). Kolom yang diusulkan: waktu, pelaku, aksi, objek | Filter pelaku, aksi, dan periode (usulan) |
| Reset Demo | Tombol reset data simulasi 500 kg tomat dengan dialog konfirmasi (v1.2) | Hanya untuk demo, beri label jelas |

**Status frontend (23 Desember 2026):** ketujuh tab di atas sudah menjadi halaman `/admin/*` dengan mock store lokal (`nusantara-admin-v1`, sinkron antar-tab) — daftar akun + aksi setujui/tolak/tangguhkan, transaksi read-only, ubah master komoditas lewat drawer, jejak tool per run, audit log + ekspor CSV, dan reset demo yang mengembalikan shared store lintas role. Semua aksi admin tercatat otomatis ke Audit Log. Nama endpoint dan penyimpanan final tetap menunggu Backend (keputusan terbuka no. 19).

#### 7.10.7 Kebutuhan data minimal per halaman (usulan kontrak Frontend dan Backend)

Nama *endpoint* dan *field* final ditentukan Backend. Tabel ini hanya daftar kebutuhan data dari sisi tampilan.

| Halaman | Data yang dibutuhkan |
|---|---|
| Semua halaman | Profil sesi (nama, role, status akun), jumlah notifikasi belum dibaca |
| Mitra, Permintaan Buyer (detail) | Data permintaan, stok bebas dan tereservasi, kekurangan bersih, daftar pasokan petani, riwayat run |
| Mitra, panel agen | Status run, langkah, daftar *tool* dengan status dan durasi, proposal beserta alasan, hasil validasi ulang, mode (AI atau *fallback*) |
| Mitra, Inventori | Saldo stok, daftar batch, ledger berhalaman, data agregat untuk grafik |
| Mitra, Pesanan | Daftar pesanan dengan status pembayaran, pengiriman, dan ongkir |
| Petani, Prediksi AI | Keluaran tiga kartu, rentang harga, prakiraan 7 hari, jejak *tool*, sumber data beserta waktu pembaruan, penanda data simulasi |
| Petani, Penawaran Masuk | Daftar penawaran dengan Mitra pengaju, jumlah, harga, status |
| Buyer, Penawaran | Daftar penawaran **tanpa** harga beli petani, identitas petani, dan margin |
| Foto (semua) | Daftar foto per objek dengan URL, waktu, pengunggah, dan jenis (panen, QC, terima) |
| Admin, Overview | Data agregat statistik dan grafik |
| Admin, Audit Log dan Monitoring AI | Daftar berhalaman dengan filter |

#### 7.10.8 Daftar *state* yang didesain di Figma

- Semua halaman: memuat, kosong, error, sesi berakhir, akses ditolak
- Semua form: normal, error validasi, mengirim, berhasil, gagal
- Unggah dan galeri foto: kosong, satu foto, banyak foto, mengunggah, gagal, terlalu besar (7.7)
- Verifikasi asal foto: memuat, lolos, gagal (tanpa metadata), terindikasi AI, belum diverifikasi (7.11)
- Panel agen: idle, berjalan, menunggu persetujuan, ditolak, dieksekusi, validasi ulang gagal, *fallback*, error (7.8)
- Kartu hasil agen Petani: berjalan, hasil dengan label Estimasi, *fallback*, error (7.9)
- Dialog konfirmasi untuk setiap aksi berisiko pada 7.10.1
- Badge status untuk semua nilai pada 7.3
- Grafik: memuat, kosong, error (7.6)
- Tampilan ponsel untuk Petani, form panen, dan unggah foto

### 7.11 Verifikasi Asal Foto QC (T-10)

**Masalah.** Foto bukti QC bisa berasal dari mana saja: kamera langsung, tangkapan layar, hasil editan, atau gambar hasil AI. Panel QC perlu menunjukkan asal-usul setiap foto agar bukti mutu dapat dipercaya.

**Prinsip.** Verifikasi ini adalah **lapisan pencegah dan transparansi, bukan jaminan mutlak**. *Metadata* dapat dihapus atau dipalsukan oleh pihak yang paham. Keterbatasan ini ditulis apa adanya, tanpa klaim "tidak mungkin dipalsukan".

**Cara kerja:**

1. **Ambil foto lewat kamera in-app.** Slot foto memakai input kamera (`capture="environment"`) agar foto diambil langsung dari perangkat. Di desktop, pilih berkas tetap diperbolehkan dan tetap dinilai dari metadatanya.
2. **Baca metadatanya di klien** dengan pustaka `exifr`: EXIF (`DateTimeOriginal`, Make/Model, GPS, Software) dan manifest C2PA bila ada. Pembacaan di klien agar umpan balik cepat tanpa menunggu server.
3. **Deteksi foto AI lewat server.** Kunci API deteksi AI hanya berada di server (route handler), tidak pernah di browser. Nama provider, versi, dan API key belum diputuskan (**keputusan terbuka no. 18**).
4. **Tampilkan badge asal foto** pada setiap foto: selalu berisi teks, warna hanya pendukung.

| Badge | Kondisi |
|---|---|
| Kamera asli | EXIF lengkap: ada waktu pengambilan dan perangkat kamera |
| Screenshot | EXIF kosong atau penanda perangkat lunak tangkapan layar, dimensi sama dengan resolusi layar |
| Tanpa jejak | Tidak ada metadata sama sekali — kandidat hasil edit atau berkas yang metadatanya dihapus |
| AI terdeteksi | Hasil API deteksi foto AI melewati ambang yang ditetapkan |
| Belum diverifikasi | API deteksi AI belum dikonfigurasi atau pemeriksaan belum berjalan |

**Aturan tampilan (tugas Frontend):**

- Slot foto menampilkan pratinjau dan badge status begitu berkas dipilih, beserta rincian (misalnya merek perangkat dan waktu).
- Tombol **Simpan QC** nonaktif bila ada foto berstatus gagal verifikasi, disertai pesan yang menyebut sebabnya.
- Ringkasan verifikasi tampil dekat galeri: jumlah foto lolos dan gagal.
- Semua state dirancang di Figma: memuat, lolos, gagal (tanpa metadata), terindikasi AI, dan belum diverifikasi.

**Keamanan:** kunci API tidak boleh masuk ke repositori publik. Validasi tipe dan ukuran berkas tetap mengikuti bagian 7.7, dan backend tetap pemeriksa utama saat penyimpanan.

---

### 7.12 Komoditas Dinamis dan Agen Pencocokan Otomatis (T-11)

**Masalah.** Master komoditas tiga pilihan tetap (tomat, cabai, sayuran) membuat Pembeli tidak bisa meminta komoditas lain (mis. kentang) dan Petani tidak bisa mencatat panennya. Agen Mitra juga baru berjalan saat Mitra menekan tombol manual pada permintaan, sehingga pasokan baru dari Petani tidak pernah "menyapa" permintaan yang sedang menunggu.

**Prinsip.**

1. **Komoditas adalah data master, bukan enum di kode.** Tiga komoditas awal tetap di-seed, tetapi master dapat bertambah otomatis saat Pembeli membuat permintaan atau Petani mencatat listing dengan nama komoditas baru.
2. **Agen proaktif, manusia yang memutuskan.** Agen dipicu oleh kejadian (permintaan baru, listing baru/diubah) untuk mencocokkan pasokan dan **hanya** membuat rencana `PENDING_APPROVAL`. Tidak ada stok yang diambil sebelum Mitra menyetujui dan validasi ulang lolos.
3. **Tetap deterministik dan dapat dijelaskan.** Semua angka (kekurangan, alokasi, total biaya) dihitung dari data, bukan dari LLM. Alasan tiap alokasi disimpan bersama rencana.

#### 7.12.1 Master komoditas dinamis

- Identitas komoditas: `kode` kanonik hasil normalisasi nama (trim, rapikan spasi ganda, huruf besar — mis. "Kentang" → `KENTANG`, "Bawang Merah" → `BAWANG MERAH`) dan `nama` tampilan (title case — "Kentang").
- Field master: `kode`, `nama`, `satuan` (default `kg`), `shelf_life_days` (nullable; boleh diisi Admin belakangan), `dibuatDari` (`SEED`, `PERMINTAAN`, `LISTING`, `MANUAL`), `dibuatPada`.
- Komoditas baru dibuat otomatis saat data disimpan (bukan saat mengetik), sehingga input yang dibatalkan tidak mengotori master.
- Nama yang sama dengan kapitalisasi berbeda dianggap komoditas yang sama. Alias/variasi nama (mis. "Kentang Dieng") belum disatukan pada prioritas 1 (keputusan terbuka no. 20).
- Tipe `Komoditas` di kode bukan lagi union tiga literal, melainkan string kode kanonik; seluruh relasi (permintaan, listing, penawaran, batch) merujuk ke kode master.

#### 7.12.2 Pemicu agen (event-driven)

| Pemicu | Aksi agen |
|---|---|
| Pembeli membuat permintaan baru | Pastikan komoditas ada di master → hitung kekurangan bersih → cari listing cocok → buat rencana `PENDING_APPROVAL` + notifikasi Mitra, atau biarkan permintaan berstatus turunan **Menunggu Pasokan** + notifikasi ke Mitra |
| Petani membuat listing baru | Cocokkan listing baru dengan seluruh permintaan `OPEN` yang belum punya rencana `PENDING_APPROVAL` dan cocok komoditas + grade → buat rencana + notifikasi Mitra & Petani |
| Petani mengubah jumlah/harga/tanggal listing | Jalankan pencocokan ulang untuk permintaan yang masih menunggu pasokan |
| Petani menarik listing | Beri tahu Mitra; rencana yang memakai listing tersebut tidak langsung diubah, tetapi akan gagal validasi saat Mitra menyetujui |
| Pembeli membatalkan permintaan | Rencana `PENDING_APPROVAL` untuk permintaan itu menjadi `STALE` + notifikasi Mitra |
| Mitra menyetujui rencana tetapi validasi ulang gagal | Rencana menjadi `STALE`, agen otomatis menyusun ulang dari pasokan tersisa; jika tidak ada, permintaan kembali **Menunggu Pasokan** |
| Petani menolak penawaran beli hasil agen | Notifikasi ke Mitra; rencana berikutnya dapat disusun saat ada pemicu baru |

**Idempotensi & deduplikasi.**

- Maksimal satu rencana `PENDING_APPROVAL` per permintaan.
- Alokasi listing yang sudah dipakai rencana `PENDING_APPROVAL` lain atau penawaran beli agen berstatus `PENDING` dikurangkan dari stok tersedia listing, agar satu listing tidak dialokasikan ganda.
- Notifikasi "menunggu pasokan" hanya dikirim saat permintaan dibuat atau saat rencana gagal validasi tanpa pengganti — bukan setiap kali agen dipicu.

#### 7.12.3 Aturan pencocokan (deterministik)

1. Untuk tiap permintaan `OPEN` (urut ID terbaru lebih dulu):
   - `stokTerpakai = min(stok bebas Mitra untuk komoditas itu, jumlah permintaan)`
   - `kekurangan = jumlah - stokTerpakai`
   - Jika `kekurangan <= 0` → tidak perlu rencana pengadaan.
2. Kandidat: listing `ACTIVE`, `komoditas` sama, `grade` sama dengan permintaan, `sisa tersedia > 0` (setelah dikurangi alokasi pending pada 7.12.2).
3. Urutan prioritas: harga per kg termurah → tanggal panen tercepat → ID listing.
4. Ambil `min(tersedia, sisa kekurangan)` dari tiap kandidat hingga kekurangan tertutup; bila satu listing tidak cukup, rencana berisi beberapa petani (konsolidasi multi-petani).
5. Alasan per baris disimpan: stok tersisa & grade, harga per kg (termurah bila ada pembanding), tanggal panen, dan sisa yang tetap bebas.
6. Rencana menyimpan `kekuranganKg`, `stokMitraTerpakaiKg`, `tercakupKg`, `totalBiaya`, `versi` (mulai 1, bertambah tiap susun ulang untuk permintaan yang sama), `status`, `alasanStatus`, `dibuat`, `diputuskan`.

#### 7.12.4 Human-in-the-loop dan validasi ulang

- **Mitra** meninjau rencana di halaman Persetujuan: melihat alokasi per petani, alasan, total biaya, peringatan bila total melebihi anggaran Pembeli. Aksi: **Setujui**, **Tolak**, atau **Ubah rencana** (minta agen menyusun versi baru). Semua aksi destruktif memakai dialog/drawer konfirmasi.
- Saat Mitra menyetujui, sistem **validasi ulang**: permintaan masih `OPEN`; setiap listing masih `ACTIVE`, sisa tersedia ≥ jumlah alokasi, dan harga per kg tidak berubah.
  - Gagal → rencana menjadi `STALE` beserta alasan; notifikasi Mitra; agen otomatis menyusun rencana baru (versi berikutnya) dari pasokan yang masih tersedia. Bila tidak ada kandidat, permintaan kembali **Menunggu Pasokan**.
  - Lolos → rencana `EXECUTED`; sistem membuat penawaran beli `PENDING` ke tiap Petani (`sumber = AGEN`) dan notifikasi ke Petani. Notifikasi ke Mitra menyebut stok baru masuk setelah Petani setuju dan lolos QC.
- **Petani** menyetujui penawaran beli → sisa listing berkurang, transaksi masuk Riwayat Penjualan, listing `SOLD_OUT` bila habis; Mitra mendapat notifikasi untuk lanjut penerimaan & QC. Menolak → `REJECTED` + notifikasi Mitra.
- **Pembeli** tetap menyetujui penawaran jual dari Mitra seperti alur biasa (reservasi stok Mitra).

#### 7.12.5 Rancangan skema data (usulan backend — belum diimplementasikan)

Tabel utama (PostgreSQL/Prisma, usulan):

- `komoditas`: `id`, `kode` (unik), `nama`, `satuan`, `shelf_life_days` nullable, `status`, `dibuat_dari`, `dibuat_pada`.
- `permintaan`: tambah `komoditas_id` FK (ganti enum), `pembeli_id`, `jumlah_kg`, `grade`, `anggaran_maks`, `lokasi_kirim`, `jadwal_kirim`, `status`, `dibuat_pada`.
- `listing_panen`: tambah `komoditas_id` FK, `petani_id`, `jumlah_awal_kg`, `sisa_kg`, `harga_per_kg`, `tanggal_panen`, `grade_awal`, `status`, `terikat_komitmen`.
- `proposal_agen`: `id`, `permintaan_id` FK, `versi`, `status` (`PENDING_APPROVAL|EXECUTED|REJECTED|STALE`), `kekurangan_kg`, `stok_mitra_terpakai_kg`, `tercakup_kg`, `total_biaya`, `catatan_mitra`, `alasan_status`, `dibuat_pada`, `diputuskan_pada`; unique parsial: satu `PENDING_APPROVAL` per `permintaan_id`.
- `proposal_item`: `proposal_id`, `listing_id`, `petani_id`, `komoditas_id`, `jumlah_kg`, `harga_per_kg`, `subtotal`, `alasan` (JSON array string), `sisa_awal_kg`.
- `penawaran_beli` (penawaran masuk petani): tambah `sumber` (`AGEN|MANUAL`), `proposal_id` nullable, status `PENDING|APPROVED|REJECTED`.
- `notifikasi`: `pengguna_id`, `judul`, `detail`, `tone`, `dibaca`, `dibuat_pada` (dipakai untuk notifikasi Pembeli, Petani, Mitra).
- `stok_mitra` (sementara di MVP; idealnya turunan dari batch & reservasi): `mitra_id`, `komoditas_id`, `bebas_kg`, `tereservasi_kg`.

**Mock frontend saat ini (pengganti backend sementara):** satu shared store di `src/lib/shared-store.ts` disimpan pada `localStorage` key `nusantara-shared-v1` dan disinkronkan antar-tab lewat event `storage`. Bentuk state: `komoditas[]`, `permintaan[]`, `penawaran[]`, `pesanan[]`, `notifikasiPembeli[]`, `listings[]`, `penawaranMasuk[]`, `riwayat[]`, `notifikasiPetani[]`, `notifikasiMitra[]`, `proposals[]`, `stokMitra[]`, `prefill`. `reservation`/QC belum dipindahkan ke store ini (masih di halaman masing-masing).

#### 7.12.6 Kontrak fungsi (mock frontend → padanan backend)

| Fungsi (shared store) | Efek | Padanan backend |
|---|---|---|
| `createPermintaan(input)` | Pastikan komoditas (buat master bila baru), simpan permintaan `OPEN`, jalankan agen untuk permintaan itu, notifikasi Pembeli & Mitra | `POST /permintaan` + job/trigger `match-demand` |
| `createListing(input)` | Pastikan komoditas, simpan listing `ACTIVE`, jalankan agen untuk semua permintaan menunggu, notifikasi Petani & Mitra | `POST /listing-panen` + trigger `match-supply` |
| `updateListing(id, patch)` | Ubah listing, jalankan agen untuk permintaan menunggu | `PATCH /listing-panen/:id` + trigger |
| `withdrawListing(id)` | `WITHDRAWN`, notifikasi Petani & Mitra | `POST /listing-panen/:id/withdraw` |
| `cancelPermintaan(id)` | `CANCELLED`; rencana `PENDING_APPROVAL` → `STALE` | `POST /permintaan/:id/cancel` |
| `prosesKeputusanProposal(id, APPROVE\|REJECT)` | Validasi ulang → `EXECUTED` + buat penawaran beli `AGEN`; atau `STALE` + susun ulang otomatis | `POST /proposal/:id/approve` / `reject` (transaksi DB + row lock) |
| `mintaSusunUlangProposal(id, catatan)` | Tandai rencana lama ditolak, agen buat versi baru | `POST /proposal/:id/revise` |
| `putuskanPenawaranMasuk(id, APPROVED\|REJECTED)` | Setujui → sisa listing berkurang, riwayat transaksi bertambah, notifikasi Mitra; tolak → `REJECTED` | `POST /penawaran-beli/:id/approve` / `reject` |

#### 7.12.7 Spesifikasi antarmuka (prioritas 1)

- **Combobox komoditas** (Pembeli: Buat Permintaan Baru; Petani: Catat Panen Baru): input ketik bebas + daftar saran dari master (nama + kode); bila belum ada tampil opsi *"Tambah komoditas baru: {Nama}"* dan teks bantuan hijau *"Komoditas baru — '{Nama}' akan ditambahkan ke master saat disimpan."* Validasi minimal 2 huruf. Prediksi AI Petani memakai daftar master yang sama.
- **Mitra — Pesanan (`/mitra/permintaan`)**: tab `Semua · Menunggu Pasokan · Menunggu Persetujuan · Disetujui · Ditolak` berbasis status turunan; tabel band `#F7F7F4`; status teks berwarna tanpa pill sesuai aturan 3 warna; tombol Detail (drawer kanan berisi status agen, ringkasan permintaan, stok bebas, kekurangan bersih, progres) dan Lanjut ke Persetujuan (ke `/mitra/proposal?p=PROP-xxx`) atau Lihat Rencana; teks "Agen memantau pasokan" untuk daftar pantau.
- **Mitra — Persetujuan (`/mitra/proposal`)**: halaman daftar dengan tab `Semua · Menunggu Persetujuan · Disetujui · Ditolak · Gagal Validasi` + jumlah; tabel band `#F7F7F4` berkolom Rencana (ID, permintaan, versi), Pembeli (pembeli + komoditas/grade/jumlah), Alokasi (kg + jumlah/nama petani), Total biaya, Status (teks berwarna tanpa pill: oranye `#D9A651` Menunggu Persetujuan, hijau `#3E7A2E` Disetujui, merah `#B3261E` Ditolak/Gagal Validasi), Aksi (Detail + Tinjau untuk yang menunggu); footer `n rencana`. Klik Detail/Tinjau membuka **drawer kanan** (`?p=PROP-xxx` membuka drawer langsung, `?tab=STALE` memilih tab Gagal Validasi): header `✕` + pill status; isi scroll berisi pesan hasil aksi, banner status (Belum berlaku / Disetujui / Ditolak / Gagal Validasi + alasan), ringkasan permintaan, panel **Ringkasan rencana** berisi tiga baris rapi (Stok Mitra terpakai, Kekurangan, Total biaya petani) dengan pill `MENUTUP KEKURANGAN`/`KURANG X KG` di judul + peringatan melebihi anggaran Pembeli, kartu **Alokasi Petani** per petani (nama, listing & tanggal panen, jumlah kg, Rp/kg, subtotal, peringatan listing nonaktif) dengan alasan pemilihan dilipat di balik tautan "Kenapa pilih {petani}?" agar tidak padat, tautan ke tab Gagal Validasi; footer sticky berisi Tidak setuju, Ubah rencana, Ya, saya setujui (atau Tutup untuk rencana yang sudah diputuskan). Setiap aksi membuka **langkah di dalam drawer yang sama** (mode `tolak` / `setujui` / `ubah`) berisi judul, penjelasan, ringkasan rencana, dan tombol Batal (kembali ke detail) + aksi konfirmasi; tidak ada modal/popup kedua di atas drawer. `Esc` saat di langkah konfirmasi/ubah kembali ke detail, `Esc` di detail menutup drawer. Hasil gagal validasi menampilkan alasan dan otomatis berpindah ke rencana baru bila ada.
- **Mitra — Susun Ulang (`/mitra/susun-ulang`)**: digabung ke tab **Gagal Validasi** di halaman Persetujuan; rute lama diarahkan (redirect) ke `/mitra/proposal?tab=STALE`.
- **Mitra — Beranda**: hero, `StatTile` (stok bebas total, masih kurang untuk permintaan utama, jumlah rencana menunggu), checklist "Yang harus kamu lakukan" (setujui rencana per permintaan, tunggu jawaban petani, cek QC), dan daftar permintaan terbuka — semuanya dihitung dari shared store.
- **Mitra — Rail & Header**: badge Persetujuan = jumlah rencana `PENDING_APPROVAL`; lonceng notifikasi menampilkan jumlah belum dibaca + popover (daftar notifikasi, "Tandai semua dibaca", tautan ke permintaan).
- **Notifikasi**: Pembeli mendapat notifikasi saat permintaan dibuat; Petani mendapat notifikasi listing dibuat, penawaran beli baru dari agen, dan saat agen menemukan pasokannya; Mitra mendapat notifikasi permintaan baru, rencana siap, menunggu pasokan, gagal validasi/rencana baru, penawaran disetujui/ditolak petani, listing ditarik.

#### 7.12.8 Di luar prioritas 1 (ditunda)

- Draf penawaran jual otomatis dari Mitra ke Pembeli setelah QC (tetap manual pada prioritas 1).
- Alokasi adil untuk beberapa permintaan sekaligus (prioritas jadwal terdekat, antrean) dan penguncian baris di backend.
- Penyatuan alias/variasi nama komoditas, satuan selain kg, pengelolaan `shelf_life_days` oleh Admin.
- Integrasi QC/penerimaan ke shared store (saat ini halaman Stok & QC masih mock terpisah).
- Implementasi backend nyata (skema, endpoint, job pemicu) — lihat keputusan terbuka no. 19.

---

## 8. Skenario Demonstrasi

### 8.1 Kondisi awal (data sintetis, bisa diulang dengan Reset Demo)

Mitra Niaga memiliki stok bebas tomat 150 kg. Petani A memiliki listing 200 kg dan Petani B memiliki 250 kg.

### 8.2 Alur utama (500 kg tomat)

> Catatan implementasi mock frontend v1.7: akun Petani demo adalah satu petani (Pak Surya) dengan listing tomat 600 kg, sehingga rencana agen untuk REQ-1042 berisi 350 kg dari Pak Surya. Mekanisme konsolidasi multi-petani tetap didukung algoritma dan skema (7.12.3); angka Petani A/B di bawah adalah ilustrasi PRD.

1. Buyer membuat permintaan 500 kg tomat.
2. Mitra Niaga menjalankan agen pada permintaan itu.
3. Agen membaca data, menghitung kekurangan 350 kg, dan memetakan pasokan Petani A dan B.
4. Agen menyusun proposal (200 kg Petani A dan 150 kg Petani B) berstatus `PENDING_APPROVAL`, lengkap dengan alasan (T-01).
5. **Persetujuan 1:** Mitra Niaga meninjau dan menyetujui. Penawaran resmi tercipta.
6. **Persetujuan 2:** Petani A dan B menyetujui penawaran di dashboard masing-masing.
7. Mitra mencatat penerimaan dan QC (termasuk susut dan foto opsional). Sistem membuat batch dan baris ledger.
8. Mitra menawarkan 500 kg ke Buyer. **Persetujuan 3:** Buyer menyetujui dan sistem mengunci reservasi atomik.
9. Mitra mengonfirmasi barang keluar, ledger berkurang, reservasi menjadi `CONSUMED`. Buyer memverifikasi terima.

### 8.3 Skenario susun ulang (T-02)

Setelah proposal dibuat, stok atau listing berubah (misalnya Petani B menarik sebagian panen). Saat Mitra menyetujui, validasi ulang gagal, aksi tidak dieksekusi, lalu agen menyusun proposal baru. Bagian ini membuktikan bahwa persetujuan manusia bukan tombol formalitas.

### 8.4 Skenario komoditas baru: Kentang (T-11)

1. **Buyer** membuat permintaan baru: ketik komoditas "Kentang" (belum ada di master), 300 kg, Grade A, anggaran, jadwal kirim. Saat disimpan, master komoditas otomatis bertambah (`KENTANG` / "Kentang") dan permintaan berstatus `OPEN`.
2. **Agen Mitra** berjalan otomatis untuk permintaan itu: stok bebas Mitra untuk Kentang = 0, belum ada listing Petani → tidak ada rencana. Permintaan masuk daftar pantau (**Menunggu Pasokan**) dan Mitra mendapat notifikasi.
3. **Petani** mencatat panen Kentang 300 kg Grade A, harga Rp 15.000/kg, tanggal panen — memakai combobox yang sama (opsi tambah komoditas juga muncul bila Petani yang lebih dulu mengetik "Kentang").
4. **Agen Mitra** otomatis dipicu oleh listing baru: mencocokkan dengan permintaan Kentang yang menunggu pasokan dan menyusun rencana `PENDING_APPROVAL` (300 kg dari Petani tersebut, alasan, total biaya). Belum ada stok yang diambil. Mitra dan Petani mendapat notifikasi.
5. **Persetujuan 1 (Mitra):** membuka `/mitra/proposal?p=...`, meninjau alokasi, lalu Setujui. Sistem validasi ulang (listing masih aktif, sisa cukup, harga sama, permintaan masih `OPEN`). Jika lolos, rencana `EXECUTED` dan penawaran beli `PENDING` terkirim ke Petani. Jika gagal (mis. Petani menarik listing lebih dulu), rencana menjadi `STALE` dan agen menyusun ulang atau permintaan kembali Menunggu Pasokan.
6. **Persetujuan 2 (Petani):** Petani menyetujui penawaran beli di Penawaran Masuk → sisa listing berkurang, transaksi masuk Riwayat Penjualan; Mitra mendapat notifikasi untuk lanjut QC.
7. Alur berlanjut seperti biasa: penerimaan & QC, penawaran jual ke Pembeli, **Persetujuan 3 (Pembeli)**, pengiriman, verifikasi terima.

Skenario ini membuktikan agen Mitra bersifat proaktif: menangkap pasokan baru untuk permintaan yang belum terpenuhi, tanpa pernah mengambil stok atau mengirim penawaran tanpa persetujuan manusia.

### 8.5 Naskah video demonstrasi (target 2 menit 30 detik, satu *take*)

| Waktu | Isi |
|---|---|
| 0:00 - 0:20 | Masuk sebagai Mitra Niaga (login demo), tampilkan permintaan Buyer 500 kg |
| 0:20 - 1:10 | Jalankan agen, tampilkan progres, jejak tool, dan proposal beserta alasan |
| 1:10 - 1:40 | **Tolak atau ubah satu bagian proposal**, lalu setujui sisanya |
| 1:40 - 2:10 | Penerimaan dan QC, ledger bertambah, penawaran ke Buyer, reservasi |
| 2:10 - 2:30 | Barang keluar, ledger berkurang, verifikasi Buyer, panel jejak keputusan |

Syarat video: 90 detik sampai 3 menit, minimal 720p, rekaman layar satu *take* tanpa potongan yang menyembunyikan error, versi aplikasi sama dengan deployment dan repositori.

---

## 9. Arsitektur Sistem

```mermaid
flowchart LR
  FE[Frontend Next.js] --> PX[Route Handler Proxy]
  PX --> API[Backend FastAPI]
  API --> DB[(PostgreSQL Neon)]
  API --> AG[Orkestrator Agen]
  AG --> TL[Tool backend]
  TL --> DB
  AG --> LLM[Gemini API]
  AG --> OM[Open-Meteo]
```

```mermaid
sequenceDiagram
  participant M as Mitra Niaga
  participant A as Agen
  participant T as Tool backend
  participant D as Database
  M->>A: Jalankan agen untuk permintaan Buyer
  A->>T: Baca permintaan, stok, dan panen petani
  T->>D: Query
  D-->>T: Data faktual
  T-->>A: Hasil tool
  A->>M: Proposal PENDING_APPROVAL beserta alasan
  M->>T: Setujui atau tolak
  T->>D: Validasi ulang stok lalu eksekusi
  T-->>M: Hasil dan audit log
```

Prinsip rancangan:

- Orkestrasi agen dipisah menjadi tiga fase agar koneksi database tidak ditahan saat memanggil layanan eksternal.
- Backend menjadi satu-satunya pihak yang mengubah data. Agen hanya mengusulkan lewat tool.
- Frontend tidak membaca token. Status login diambil dari API karena token ada di cookie HttpOnly.

---

## 10. Tech Stack

Nilai pada kolom versi disalin dari PRD v1.2. Proposal wajib mencantumkan versi dan daftar dependency utama, jadi seluruh isian harus dicocokkan dengan `package.json`, `requirements.txt`, dan dokumentasi resmi sebelum dipakai.

### 10.1 Stack aplikasi

| Lapisan | Teknologi | Versi (sumber v1.2) | Peran |
|---|---|---|---|
| Frontend | Next.js (App Router), TypeScript | 15.5.29 | Dashboard 4 role, antarmuka persetujuan agen |
| Styling | Tailwind CSS | v4 | Gaya antarmuka dan token desain |
| Grafik | Komponen Tailwind murni untuk bar bersegmen. Pustaka grafik (kandidat Recharts atau Chart.js) bila perlu | **TODO** (pilih, cek versi dan lisensi) | Visualisasi pada bagian 7.6 |
| Akses data frontend | Drizzle ORM | **TODO** (cek `package.json`) | Skema 18 tabel |
| Proxy API | Route Handler Next.js `/api/v1/[...path]` | bagian dari Next.js | Meneruskan permintaan ke backend, *timeout* 90 detik |
| Pembacaan metadata foto | `exifr` | 7.1.3, lisensi MIT (dari `package.json`) | Membaca EXIF dan C2PA pada verifikasi asal foto di klien (7.11) |
| Deteksi foto AI | API pihak ketiga lewat Route Handler | **TODO** (provider, versi, dan API key belum diputuskan — keputusan terbuka no. 18) | Menandai foto hasil AI; kunci hanya di server |
| Backend | Python, FastAPI, uvicorn | **TODO** (cek `requirements.txt`) | 41 *endpoint*, RBAC, ledger, orkestrator agen |
| Driver database | psycopg 3 dengan `prepare_threshold=None` | **TODO** | Kompatibel dengan PgBouncer mode transaksi |
| Database | PostgreSQL di Neon (PgBouncer) | layanan terkelola | Data transaksi, ledger, audit log |
| Autentikasi | bcrypt, JWT di cookie HttpOnly | **TODO** | Sesi dan hash kata sandi |
| LLM | Google Gemini lewat `google-genai`, model `gemini-3.5-flash-lite`, `thinking_level: minimal` | `google-genai > 3.8.0` | Pemilihan tool dan penjelasan hasil |
| Data cuaca | Open-Meteo Forecast API | tanpa API key | Prakiraan hujan 7 hari. Gratis untuk penggunaan non-komersial dengan lisensi data CC BY 4.0 dan wajib atribusi |
| Pengujian | pytest | 12 skenario inti | RBAC, konkurensi, alur agen |
| CI | GitHub Actions | layanan | Pengujian otomatis |
| Hosting (rencana) | Vercel (frontend), Render atau Docker (backend), GitHub | layanan | *Deployment* gratis |

Catatan verifikasi:

- Nama model dan nomor versi di atas belum diverifikasi dari sumber resmi oleh penyusun dokumen ini. Cek langsung di dokumentasi Google dan registri paket.
- Kuota dan batas layanan gratis (Gemini, Neon, Render, Vercel) sering berubah. Cek ulang sebelum submission dan siapkan rencana jika kuota habis.
- Ketentuan Open-Meteo diperiksa dari situs dan repositori resminya pada 20 Desember 2026. Paket gratis hanya untuk penggunaan non-komersial dengan batas kurang dari 10.000 panggilan per hari, data berlisensi CC BY 4.0, dan tautan atribusi harus tampil di antarmuka. Jika produk dikomersialkan, gunakan paket berbayar. Cek ulang ketentuan sebelum submission.

### 10.2 Alat bantu pengembangan

| Alat | Kegunaan | Kewajiban |
|---|---|---|
| Figma (Dev Mode, MCP server bila dipakai) | Desain UI dan ekspor kode awal | Dideklarasikan di Surat Pernyataan Orisinalitas. Kode hasil ekspor harus dirapikan dan dipahami. |
| Alat bantu AI untuk coding atau dokumentasi | Brainstorming, debugging, refactoring, dokumentasi | Wajib dideklarasikan di Surat Pernyataan Orisinalitas |
| Git dan GitHub | Versi kode, bukti riwayat pengerjaan | Repositori publik, tanpa rahasia |

### 10.3 Daftar library dan lisensi (wajib di pitch deck)

Pitch deck final mewajibkan daftar library dan dependency utama beserta lisensinya.

| Library | Versi | Lisensi |
|---|---|---|
| **TODO** | **TODO** | **TODO** |

Isi dari file dependency dan repositori resmi masing-masing library. Jangan diisi dari ingatan.

---

## 11. Keamanan, Privasi, dan Kepatuhan Lomba

| Area | Ketentuan |
|---|---|
| Data pribadi | Seluruh data di aplikasi dan video berupa data sintetis atau open data berlisensi. Data nyata hanya dengan persetujuan tertulis. |
| Rahasia | Repositori publik tidak boleh memuat `.env` atau *API key*. Jika pernah ter-*commit*, ganti kuncinya. |
| Isolasi data | Buyer dan agen Petani tidak pernah menerima harga beli petani maupun margin Mitra. |
| Orisinalitas | Jika ada bagian dari proyek sebelum 7 Desember 2026, nyatakan di proposal bagian mana yang lama dan modul apa yang baru. Fitur agen (*tool calling*, alur otonom, persetujuan manusia) harus dibangun atau dikembangkan secara signifikan selama 7 Desember 2026 sampai 6 Januari 2027. Simpan riwayat *commit* sebagai bukti. |
| Deklarasi AI | Semua alat AI yang dipakai dicantumkan di Surat Pernyataan Orisinalitas. |
| Penguasaan kode | Semua anggota yang presentasi harus bisa menjelaskan kode, arsitektur, dan logika agen secara mendalam pada sesi tanya jawab. |
| Bahasa | Bahasa Indonesia yang baik dan benar. Istilah teknis asing dicetak miring. |

---

## 12. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Bukti masalah lemah | Nilai Identifikasi Masalah (20%) turun | Kerjakan tabel 2.2 lebih dulu, utamakan sumber resmi dan satu sampai dua wawancara |
| Agen Petani tampak tumpang tindih dengan platform informasi | Juri menganggap nilai tambah kecil | Posisikan sebagai pendukung pasokan dan fokus pitch ke agen Mitra Niaga |
| Pertanyaan "kenapa perantara" | Argumen lemah saat tanya jawab | Siapkan jawaban pada bagian 3.2 dan dukung dengan data |
| Kuota atau latensi LLM | Demo gagal | *Fallback* deterministik, batas waktu terukur, video cadangan |
| Layanan gratis tidur atau mati (*cold start*) | Juri gagal *smoke test* | Deploy lebih awal, uji akses, siapkan akun demo, dan pantau sampai 19 Januari 2027 |
| Anggota tidak menguasai kode | Nilai penguasaan teknis turun | Sesi *walkthrough* kode bersama sebelum submission |
| Scope melebar | Bug dan jadwal mundur | Aturan pembekuan pada bagian 6.4 |
| Klaim berlebihan | Kehilangan kredibilitas | Tulis hasil pengujian apa adanya, hindari kata "100%" dan "0" tanpa konteks |
| Koneksi database terputus | Error saat demo | Konfigurasi PgBouncer, pemisahan tiga fase agen, *keepalive*, dan proxy dengan *timeout* 90 detik |
| Estimasi harga atau panen dianggap prediksi pasti | Klaim berlebihan dan berpotensi menyesatkan petani | Tampilkan rentang, label "Estimasi", kartu sumber data, *backtest*, dan keterbatasan di proposal (bagian 7.9) |
| Ketentuan Open-Meteo tidak dipenuhi | Pelanggaran lisensi data | Tampilkan tautan atribusi, pakai hanya untuk non-komersial, pantau batas panggilan |
| Tambahan grafik dan galeri menggerus waktu inti | Alur inti belum stabil saat freeze | Kerjakan setelah panel agen stabil, mulai dari bar bersegmen tanpa pustaka, tunda grafik Admin |

---

## 13. Rencana Kerja dan Pembagian Peran

### 13.1 Peran

| Peran | Tanggung jawab utama |
|---|---|
| **PM** | Bukti masalah dan wawancara, proposal, poster, deklarasi AI, koordinasi jadwal, kontak narahubung, keputusan lingkup |
| **Backend** | API, RBAC, ledger dan reservasi, orkestrator agen, persetujuan dan validasi ulang, T-01 sampai T-03 sisi data |
| **Frontend** | Dashboard 4 role, antarmuka agen dan persetujuan, T-03 sampai T-05 sisi tampilan, verifikasi asal foto sisi tampilan (T-10), tangkapan layar, visual poster |
| **Testing** | Skenario uji dari PRD, data sintetis, uji RBAC dan konkurensi, uji agen (aksi tanpa persetujuan, kuota habis), cek *deployment*, perekaman video |

### 13.2 Jadwal sampai submission

| Tanggal | Fokus | Keluaran |
|---|---|---|
| 20 sampai 22 Des | Deploy dan uji akses dengan akun demo. Mulai pengumpulan bukti masalah. Cocokkan versi dan dependency. | URL aktif, tabel 2.2 terisi sebagian, daftar library |
| 23 sampai 28 Des | Kerjakan T-01 sampai T-05, lalu T-07 sampai T-09 sesuai prioritas. Pastikan alur Mitra stabil. | Alasan rekomendasi, skenario susun ulang, jejak keputusan, login demo, grafik dan galeri tahap awal |
| 29 sampai 31 Des | Stabilisasi, uji end-to-end, data sintetis realistis, ukur metrik pada 4.3 | Laporan uji dan hasil metrik |
| 1 Jan 2027 | **Freeze kode**, beri tag rilis, *walkthrough* kode bersama | Kode final |
| 2 sampai 4 Jan | Video satu *take*, poster, proposal final, README, Surat Orisinalitas | Seluruh berkas siap |
| 4 Jan | Batas akhir registrasi reguler, pastikan tim terdaftar | Status tim diterima |
| **5 Jan** | **Unggah semua berkas** di Dashboard Peserta | Bukti unggah |
| 6 Jan | Cadangan waktu. Batas resmi pukul 23.59 WIB, sistem menolak keterlambatan 1 menit. | Tidak dipakai |

### 13.3 Tanggal penting setelah submission

| Tanggal | Kegiatan |
|---|---|
| 7 sampai 10 Jan 2027 | Seleksi Preliminary |
| 11 Jan | Pengumuman finalis dan konfirmasi kehadiran sebelum pukul 23.59 WIB |
| 11 sampai 19 Jan | Voting Juara Favorit, aplikasi dan tautan preview harus tetap aktif |
| 12 Jan | Technical Meeting |
| 16 Jan | Batas unggah pitch deck pukul 23.59 WIB |
| 17 Jan | Presentasi final lewat Zoom (10 menit presentasi dan 10 menit tanya jawab) |
| 20 Jan | Pengumuman juara |
| 30 Jan | Awarding (offline) |

---

## 14. Checklist Kepatuhan Guidebook

### 14.1 Berkas Preliminary

- [ ] **Proposal Teknis** (PDF, maks 10 MB): struktur A sampai I, Times New Roman 12 (judul 14), spasi 1,5 rata kiri-kanan, margin kiri 4 cm dan lainnya 3 cm, A4 portrait, maks 10 halaman isi, daftar pustaka gaya IEEE maks 1 halaman, lampiran maks 5 halaman. Nama berkas `SoftDev_NamaTim_NamaKetua_Proposal`.
- [ ] Template cover dari tautan resmi panitia.
- [ ] **Poster** (JPG atau PNG, 1080 x 1350 piksel, rasio 4:5, maks 5 MB) memuat identitas tim, judul, arsitektur atau fitur utama, visual UI, dan QR Code ke preview. Nama berkas `SoftDev_NamaTim_NamaKetua_Poster`.
- [ ] **Surat Pernyataan Orisinalitas** (PDF, maks 2 MB, ditandatangani ketua dengan meterai). Nama berkas `SoftDev_NamaTim_NamaKetua_Orisinalitas`.
- [ ] **Tautan repositori publik** dengan README berisi: project header, key features, tech stack, system prerequisites, environment variables, getting started, usage example, demo credentials, license dan acknowledgments.
- [ ] **Tautan aplikasi berjalan** (live deployment) aktif sampai 19 Januari 2027 pukul 23.59 WIB, akun demo tersedia.
- [ ] **Video demonstrasi** 90 detik sampai 3 menit, di YouTube (*Unlisted*) atau Google Drive (*Anyone with the link*), aktif sampai 19 Januari 2027.

### 14.2 Isi proposal (pemetaan dari PRD ini)

| Bagian proposal | Sumber di dokumen ini |
|---|---|
| B. Latar belakang masalah | Bagian 2 |
| C. Solusi yang ditawarkan (3 sampai 5 fitur utama, keunggulan, peran agen dan manusia) | Bagian 1, 3, 6, 7 |
| D. Rancangan teknis (arsitektur, alur, spesifikasi AI, tech stack dan versi) | Bagian 7, 9, 10 |
| E. Rencana pengerjaan | Bagian 13 |
| F. Dampak dan keberlanjutan | Bagian 4.3 dan roadmap pasca-lomba |
| G. Kesimpulan dan saran | Bagian 12 (batasan) dan 6.3 (pengembangan lanjutan) |
| H. Daftar pustaka | Sumber pada tabel 2.2 dan 3.1 |
| I. Lampiran | 3 sampai 6 tangkapan layar, potongan kode maks 10 baris, diagram teknis |

Jika ada bagian proyek sebelum masa lomba, tambahkan deklarasi tertulis di proposal tentang bagian lama dan modul baru.

### 14.3 Tahap Final

- [ ] Pitch deck PDF (maks 20 MB, maks 15 slide di luar cover dan lampiran), memuat daftar library beserta lisensi dan deklarasi alat AI.
- [ ] Video demonstrasi cadangan siap.
- [ ] Semua penyaji bisa menjelaskan kode dan logika agen.
- [ ] Mentor atau dosen pembimbing tidak masuk ruang presentasi.

---

## 15. Keputusan Terbuka dan Catatan Verifikasi

| No | Hal | Pemilik | Status |
|---|---|---|---|
| 1 | Konfirmasi aturan subtema ke narahubung Software Development | PM | Belum |
| 2 | Bukti masalah dan wawancara (tabel 2.2) | PM | Belum |
| 3 | Versi dan lisensi seluruh dependency | Backend dan Frontend | Belum |
| 4 | Nama model dan kuota Gemini yang berlaku | Backend | Belum diverifikasi |
| 5 | Status deployment dan uji *cold start* | Backend dan Testing | Belum |
| 6 | Apakah T-06 (instruksi bebas) dikerjakan | Tim | Belum diputuskan |
| 7 | Riwayat commit yang membuktikan pengembangan fitur agen pada masa lomba | Backend | Belum dicek |
| 8 | Sumber data harga resmi untuk dirujuk di proposal | PM | Belum |
| 9 | Pustaka grafik atau Tailwind murni, beserta versi dan lisensinya | Frontend | Belum diputuskan |
| 10 | Endpoint agregat untuk data grafik | Backend | Belum |
| 11 | Tempat penyimpanan foto dan batas kapasitas layanan gratis | Backend | Belum ditetapkan di PRD |
| 12 | Asal pita acuan harga musiman dan siklus panen per komoditas | PM dan Backend | Belum |
| 13 | Rencana *backtest* estimasi harga dan sumber data historis publik | PM dan Testing | Belum |
| 14 | Nama dan jumlah tab final mengikuti endpoint yang tersedia | Frontend dan Backend | Belum |
| 15 | Kontrak data per halaman (nama *endpoint* dan *field* final) | Frontend dan Backend | Belum |
| 16 | Kolom tabel, filter, jenis notifikasi, dan aturan validasi form yang berstatus usulan pada 7.10 | Frontend dan Backend | Belum dicocokkan |
| 17 | Apakah Mitra Niaga melihat ringkasan margin sendiri di antarmuka | PM dan Backend | Belum ditetapkan di PRD |
| 18 | Provider API deteksi foto AI, API key, dan apakah verifikasi wajib atau opsional saat demo | Frontend dan Backend | Belum diputuskan |
| 19 | Implementasi backend untuk T-11 (tabel master komoditas, pemicu agen otomatis, endpoint proposal/keputusan, validasi ulang transaksional). Frontend saat ini memakai shared mock store di localStorage | Backend | Belum dikerjakan |
| 20 | Aturan normalisasi/alias nama komoditas (mis. "Kentang Dieng" vs "Kentang"), satuan selain kg, dan pengelolaan `shelf_life_days` oleh Admin | PM dan Backend | Belum diputuskan |

---

## 16. Riwayat Dokumen

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.2 | 16 Des 2026 | Production-hardened MVP, dual agent, 9 diagram arsitektur |
| 1.3 | 19 Des 2026 | Pelanggan utama Mitra Niaga, analisis solusi eksisting, tambahan T-01 sampai T-06, tech stack lengkap, rencana kerja dan checklist kepatuhan |
| 1.4 | 20 Des 2026 | Struktur tab dan fitur per role, matriks hak akses, penempatan agen di antarmuka, grafik, galeri foto QC, sumber data dan validasi estimasi agen Petani, pembaruan risiko, jadwal, dan keputusan terbuka |
| 1.5 | 20 Des 2026 | Spesifikasi antarmuka per halaman (7.10), kebutuhan data per halaman, daftar *state* untuk Figma, dan keputusan terbuka no. 15 sampai 17 |
| 1.6 | 21 Des 2026 | Verifikasi asal foto QC (T-10) beserta spesifikasinya di 7.11, penambahan baris data verifikasi pada 7.10.4 dan 7.10.8, baris tech stack terkait, serta keputusan terbuka no. 18 |
| 1.7 | 23 Des 2026 | T-11 komoditas dinamis & agen pencocokan otomatis (7.12), status rencana `STALE` dan permintaan Menunggu Pasokan, pembaruan spesifikasi UI 7.10.3–7.10.5, skenario Kentang (8.4), keputusan terbuka no. 19–20 |