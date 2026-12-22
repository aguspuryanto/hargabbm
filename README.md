# Harga BBM

Aplikasi gratis dari EzyTekno untuk mengecek harga BBM di 40 wilayah Indonesia, menghitung biaya perjalanan
dan anggaran bensin bulanan, membandingkan harga antarprovinsi, serta mencari SPBU terdekat.
Bisa dibuka dari browser HP tanpa instal (PWA), dan tersedia sebagai aplikasi Android/iOS lewat Capacitor.

> Bukan aplikasi resmi Pertamina. Harga bersumber dari pengumuman harga BBM Pertamina; lokasi SPBU dari OpenStreetMap.

## Fitur

| Halaman | URL | Isi |
| --- | --- | --- |
| Beranda | `/` | Ringkasan harga wilayah pengguna, banner, akses cepat ke fitur, tips hemat |
| Harga BBM | `/harga` | Harga semua BBM per wilayah, riwayat harga, bagikan ke WhatsApp |
| Kalkulator Perjalanan | `/kalkulator` | Kebutuhan liter dan biaya, perbandingan dengan BBM sejenis |
| Anggaran Bulanan | `/anggaran` | Pengeluaran per hari, bulan, dan tahun |
| Perbandingan Harga | `/bandingkan` | Harga satu BBM di semua wilayah, urut termurah |
| Peta SPBU | `/spbu` | SPBU dalam radius 5 km, rute ke Google Maps, lapor SPBU tutup |
| Pengaturan | `/pengaturan` | Wilayah utama, notifikasi, perbarui data, bagikan aplikasi |
| Lapor Harga | `/lapor` | Laporan harga yang berbeda di SPBU |

Aplikasi tetap jalan tanpa Supabase dan tanpa internet: harga awal ada di `lib/data.ts`, data SPBU di `public/spbu/`,
dan laporan disimpan di perangkat (IndexedDB) lalu dikirim saat online.

## Teknologi

Next.js 15 (App Router), React 19, TypeScript, CSS biasa (`app/globals.css`), Leaflet + tile OpenStreetMap,
Supabase (REST, tanpa SDK), service worker untuk offline, Capacitor 8 untuk Android/iOS.

## Menjalankan di komputer

Butuh Node.js 22 atau lebih baru.

    npm install
    cp .env.example .env.local     # isi variabel di bawah (boleh kosong untuk mencoba)
    npm run dev                    # http://localhost:3000

| Variabel | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase. Kosong = hanya data lokal. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key Supabase (aman di browser; akses dibatasi RLS). |
| `NEXT_PUBLIC_SITE_URL` | Alamat situs publik, cth. `https://bbmpintar.id`. Dipakai untuk sitemap, robots, dan tautan "Bagikan". |

Jangan jalankan `npm run build` saat `npm run dev` masih berjalan: keduanya memakai folder `.next` dan dev server
akan rusak (error `ChunkLoadError` / `Unexpected token '<'`). Jika terjadi: hentikan dev server, hapus `.next`, jalankan lagi.
`npm run build:app` aman dijalankan kapan saja (lihat bagian Capacitor).

Service worker hanya aktif di production. PWA ("Tambahkan ke Layar Utama") butuh HTTPS atau localhost.

## Supabase

Jalankan `supabase/schema.sql` di SQL Editor Supabase. Isinya:

| Tabel | Dibaca/ditulis aplikasi | Fungsi |
| --- | --- | --- |
| `prices` | dibaca | Harga BBM per wilayah dan tanggal berlaku |
| `reports` | ditulis | Laporan harga dari pengguna (status `pending`) |
| `spbu_reports` | ditulis | Laporan SPBU tutup / data salah (status `pending`) |
| `spbu_closed` | dibaca | SPBU yang sudah dikonfirmasi admin |

Pengguna anonim hanya bisa membaca `prices` dan `spbu_closed`, serta menambah laporan berstatus `pending` (RLS).

## Memperbarui data

### Harga BBM

Tambahkan baris baru di tabel `prices` (`region`, `fuel`, `price`, `effective_date`). Nama wilayah dan BBM harus
sama persis dengan `REGIONS` dan `FUELS` di `lib/data.ts`. Aplikasi memakai harga dengan tanggal berlaku terbaru
yang sudah lewat, jadi harga bisa diisi sebelum tanggal berlakunya. Harga lama tetap tampil sebagai riwayat.

Data awal di `lib/data.ts` bertanggal 1–2 September 2026; perbarui juga file ini sesekali agar pengguna baru
(atau tanpa Supabase) tidak melihat harga lama.

Pengguna yang mengaktifkan notifikasi diberi tahu saat harga di wilayahnya berubah, ketika aplikasi dibuka.

### Data SPBU

Data SPBU disimpan statis di `public/spbu/<lat>_<lon>.json` (kotak 1°×1°, sekitar 3 KB per kotak; total ±5.700 SPBU).
Perbarui berkala (misalnya sebulan sekali):

    npm run spbu

Skrip mengunduh semua SPBU Indonesia dari Overpass API (OpenStreetMap). Jika server sibuk, coba lagi nanti.

## Tugas admin

### Laporan harga

Periksa tabel `reports`. Jika harga yang dilaporkan benar dan berlaku resmi, tambahkan ke `prices`.

### Laporan SPBU tutup

Pengguna bisa melaporkan SPBU yang tutup atau datanya salah dari halaman Peta SPBU. Laporan masuk ke
`spbu_reports`; peta baru berubah untuk semua pengguna setelah admin memeriksanya:

1. Buka laporan di `spbu_reports`. Kolom `spbu_id` adalah id OpenStreetMap; lihat di
   `https://www.openstreetmap.org/<spbu_id>` (cth. `node/4785469849`).
2. Jika benar, tambahkan baris di `spbu_closed`:
   - `tutup_permanen` atau `data_salah`: disembunyikan dari peta.
   - `tutup_sementara` (dengan `until` opsional): ditandai "Tutup sementara" sampai tanggal itu.
3. Ubah status laporan menjadi `diterima` atau `ditolak`.
4. Sebaiknya perbaiki juga di OpenStreetMap (cth. tag `disused:amenity=fuel`), lalu jalankan `npm run spbu`.

## Deploy web (Vercel)

Hubungkan repo ini ke Vercel dan isi ketiga variabel lingkungan di atas. Semua halaman dibuat statis saat build.

## Aplikasi Android & iOS (Capacitor)

Isi web dibundel ke dalam aplikasi (static export ke `out/`), jadi aplikasi tetap jalan offline.
Mode ini hanya aktif lewat `npm run build:app`; build web untuk Vercel tidak terpengaruh.

    npm run build:app          # build statis + salin ke android/ dan ios/
    npm run build:app android  # hanya Android
    npm run android            # buka di Android Studio -> Run, atau Build > Generate Signed Bundle
    npm run ios                # buka di Xcode (hanya macOS)

- `build:app` membangun di salinan sementara (`.cap-build/`) agar tidak mengganggu `npm run dev`.
- Isi `NEXT_PUBLIC_SITE_URL` sebelum build: di dalam aplikasi, origin-nya `localhost`.
- Android butuh Android Studio (JDK 21 bawaan). iOS butuh macOS + Xcode; jalankan `npm run build:app ios` di Mac.
- `appId` (`com.ezytekno.hargabbm` di `capacitor.config.ts`) tidak bisa diganti setelah terbit di store.
- Nama aplikasi native ada di `android/app/src/main/res/values/strings.xml` dan `ios/App/App/Info.plist`.
- Setiap perubahan kode web: jalankan ulang `npm run build:app`.

## Struktur folder

    app/                 halaman (page.tsx = metadata SEO, view.tsx = tampilan), globals.css, manifest, sitemap
    components/          AppProvider (state & sinkron), ui (komponen umum), Icon, SpbuMap
    lib/data.ts          daftar BBM, wilayah, dan harga awal
    lib/store.ts         sinkron Supabase, IndexedDB, antrean laporan offline
    public/spbu/         data SPBU per kotak
    public/sw.js         service worker (offline)
    scripts/             fetch-spbu.mjs (unduh data SPBU), build-app.mjs (build Capacitor)
    supabase/schema.sql  tabel dan aturan akses
    android/, ios/       proyek native Capacitor

## Belum tersedia

- Notifikasi saat aplikasi tertutup (perlu Web Push/VAPID).
- Panel admin; pemeriksaan laporan masih lewat dashboard Supabase.
- Pembatasan spam laporan di server (satu perangkat hanya bisa melaporkan satu SPBU sekali).
- Penghapusan harga yang sudah tersinkron ke perangkat pengguna.
- Tile peta OpenStreetMap publik punya batas pemakaian; ganti penyedia tile jika trafik besar.
