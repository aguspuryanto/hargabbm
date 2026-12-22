create table prices (
  region text not null, fuel text not null, price int not null check (price > 0),
  effective_date date not null, primary key (region, fuel, effective_date));
create table reports (
  id uuid primary key, region text not null check (length(region) <= 60), fuel text not null check (length(fuel) <= 30),
  price int not null check (price between 1000 and 100000),
  spbu text not null check (length(spbu) <= 200), note text check (length(note) <= 500),
  status text not null default 'pending', created_at timestamptz not null default now());
alter table prices enable row level security;
alter table reports enable row level security;
create policy "baca harga" on prices for select to anon using (true);
create policy "kirim laporan" on reports for insert to anon with check (status = 'pending');
grant select on prices to anon;
grant insert on reports to anon;

-- Laporan SPBU tutup / data salah dari pengguna (masuk antrean, diperiksa admin)
create table spbu_reports (
  id uuid primary key,
  spbu_id text not null check (length(spbu_id) <= 40),          -- id OSM, cth. node/123
  name text not null check (length(name) <= 80),
  lat double precision not null, lon double precision not null,
  reason text not null check (reason in ('tutup_permanen', 'tutup_sementara', 'data_salah')),
  note text check (length(note) <= 500),
  status text not null default 'pending',
  created_at timestamptz not null default now());

-- SPBU yang sudah dikonfirmasi admin. Dibaca aplikasi:
--   tutup_permanen / data_salah -> disembunyikan; tutup_sementara -> ditandai sampai tanggal "until".
create table spbu_closed (
  spbu_id text primary key,
  reason text not null check (reason in ('tutup_permanen', 'tutup_sementara', 'data_salah')),
  until date,
  note text,
  updated_at timestamptz not null default now());

alter table spbu_reports enable row level security;
alter table spbu_closed enable row level security;
create policy "kirim laporan spbu" on spbu_reports for insert to anon with check (status = 'pending');
create policy "baca spbu tutup" on spbu_closed for select to anon using (true);
grant insert on spbu_reports to anon;
grant select on spbu_closed to anon;
