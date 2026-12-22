# BBM Pintar Indonesia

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
