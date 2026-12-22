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
