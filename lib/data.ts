export const FUELS = ['Pertalite','Biosolar','Pertamax','Pertamax Turbo','Pertamax Green','Pertamina Dex','Dexlite'];
export type Price = { region: string; fuel: string; price: number; effective_date: string };

// [Pertamax, Turbo, Green, Dex, Dexlite]; 0 = tidak tercantum
const G: [number[], string][] = [
 [[16300,20000,0,25750,24200],'Aceh,Sumatera Utara,Jambi,Bengkulu,Sumatera Selatan,Bangka Belitung,Lampung,Kalimantan Barat,Kalimantan Tengah,Kalimantan Selatan,Kalimantan Timur,Sulawesi Utara,Gorontalo,Sulawesi Tengah,Sulawesi Tenggara,Sulawesi Selatan,Sulawesi Barat'],
 [[16650,20450,0,26300,24750],'Sumatera Barat,Riau,Kepulauan Riau,Kalimantan Utara'],
 [[15950,19600,16600,25200,23700],'DKI Jakarta,Banten,Jawa Barat,Jawa Tengah,DI Yogyakarta,Jawa Timur'],
 [[15950,19600,0,25200,23700],'Bali,Nusa Tenggara Barat,Nusa Tenggara Timur'],
 [[14950,0,0,0,22150],'FTZ Sabang'],
 [[15150,18550,0,23950,22500],'FTZ Batam'],
 [[16300,0,0,0,24200],'Maluku,Maluku Utara,Papua Selatan,Papua Pegunungan,Papua Tengah'],
 [[16300,20000,0,0,24200],'Papua'],
 [[16300,0,0,25750,24200],'Papua Barat,Papua Barat Daya'],
];
export const SEED: Price[] = G.flatMap(([p, names]) => names.split(',').flatMap(region => {
  const rows = [10000, 6800, ...p].flatMap((price, i) => price ? [{ region, fuel: FUELS[i], price, effective_date: '2026-09-01' }] : []);
  // Kenaikan Pertamax Green 2 September 2026 (Bisnis.com); verifikasi per wilayah
  if (p[2]) rows.push({ region, fuel: 'Pertamax Green', price: 19150, effective_date: '2026-09-02' });
  return rows;
}));
export const REGIONS = [...new Set(SEED.map(x => x.region))].sort();
export const DEFAULT_REGION = 'Jawa Timur';

/** Warna penanda tiap BBM (bukan logo resmi). */
export const FUEL_COLOR: Record<string, string> = {
  Pertalite: '#16A34A', Biosolar: '#F59E0B', Pertamax: '#155EEF', 'Pertamax Turbo': '#DC2626',
  'Pertamax Green': '#65A30D', 'Pertamina Dex': '#1F2937', Dexlite: '#0D9488',
};
/** BBM sejenis bisa saling dibandingkan di kalkulator. */
export const FUEL_GROUP: Record<string, 'bensin' | 'diesel'> = {
  Pertalite: 'bensin', Pertamax: 'bensin', 'Pertamax Turbo': 'bensin', 'Pertamax Green': 'bensin',
  Biosolar: 'diesel', Dexlite: 'diesel', 'Pertamina Dex': 'diesel',
};

export const rp = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID');
export const fmtDate = (d: string) =>
  new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
/** Terima "15,5" maupun "15.5"; kosong atau tidak valid = 0. */
export const num = (s: string) => Math.max(0, Number(s.replace(',', '.')) || 0);
/** Alamat situs publik untuk dibagikan (di aplikasi Capacitor, location.origin = localhost). */
export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || location.origin;
