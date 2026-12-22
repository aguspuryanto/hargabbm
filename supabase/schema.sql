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
