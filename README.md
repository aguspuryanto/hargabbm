# Harga BBM

    npm install
    cp .env.example .env.local   # isi URL dan anon key Supabase (boleh kosong)
    npm run dev

1. Jalankan `supabase/schema.sql` di SQL Editor Supabase.
2. Tambah harga baru di tabel `prices` (nama wilayah dan BBM harus sama dengan `lib/data.ts`).
3. PWA butuh HTTPS (atau localhost).

Belum ada: push saat aplikasi tertutup (perlu Web Push/VAPID), pembatasan spam laporan,
penghapusan harga yang sudah tersinkron, panel admin.
Data SPBU disimpan statis di `public/spbu/` (per kotak 1°×1°, dari OpenStreetMap). Perbarui berkala dengan `npm run spbu`
(mengunduh semua SPBU Indonesia dari Overpass; jika server sibuk, coba lagi nanti).
Tile peta OpenStreetMap publik punya batas pemakaian; ganti penyedia jika trafik besar.

## Laporan SPBU tutup

Pengguna bisa melaporkan SPBU yang tutup atau datanya salah dari halaman Peta SPBU.
Laporan masuk ke tabel `spbu_reports` (status `pending`); SPBU baru berubah untuk semua pengguna setelah admin memeriksanya:

1. Cek laporan di Supabase (`spbu_reports`). Kolom `spbu_id` adalah id OpenStreetMap, buka di
   `https://www.openstreetmap.org/<spbu_id>` (cth. `node/4785469849`).
2. Jika benar, tambahkan baris di `spbu_closed`:
   - `tutup_permanen` / `data_salah` -> disembunyikan dari peta.
   - `tutup_sementara` (+ `until` opsional) -> ditandai "Tutup sementara" sampai tanggal itu.
3. Ubah juga status laporan menjadi `diterima` atau `ditolak`.
4. Sebaiknya perbaiki juga di OpenStreetMap (cth. tag `disused:amenity=fuel`), lalu `npm run spbu` agar data ikut bersih.

Belum ada pembatasan spam di server; perangkat yang sama hanya bisa melaporkan satu SPBU sekali.

## Aplikasi Android & iOS (Capacitor)

Isi web dibundel ke dalam aplikasi (static export ke `out/`), jadi aplikasi tetap jalan offline.
Build web untuk Vercel tidak terpengaruh; mode aplikasi hanya aktif dengan `BUILD_TARGET=capacitor`.

    npm run build:app          # build statis + salin ke android/ dan ios/
    npm run android            # buka di Android Studio -> Run / Build > Generate Signed Bundle
    npm run ios                # buka di Xcode (hanya macOS)

- Isi `NEXT_PUBLIC_SITE_URL` sebelum build: dipakai untuk tautan "Bagikan" (di aplikasi, origin = localhost).
- Android: butuh Android Studio (JDK 21 bawaan). iOS: butuh macOS + Xcode; jalankan `npm run build:app ios` di Mac.
- `appId` (`com.ezytekno.hargabbm` di `capacitor.config.ts`) tidak bisa diganti setelah terbit di store.
- Setiap perubahan kode web: jalankan ulang `npm run build:app`.
