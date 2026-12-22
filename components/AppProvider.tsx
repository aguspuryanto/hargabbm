'use client';
import { Capacitor } from '@capacitor/core';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_REGION, REGIONS, SEED, Price, rp } from '@/lib/data';
import { sync, flushReports } from '@/lib/store';

type Notif = NotificationPermission | 'unsupported';
type Ctx = {
  prices: Price[];
  region: string;
  setRegion: (r: string) => void;
  online: boolean;
  syncing: boolean;
  refresh: () => Promise<void>;
  /** Harga di wilayah pengguna yang berubah sejak sinkron terakhir. */
  changed: Price[];
  clearChanged: () => void;
  notif: Notif;
  enableNotif: () => Promise<Notif>;
  history: (region: string, fuel: string) => Price[];
  current: (region: string, fuel: string) => Price | undefined;
  latestDate: string;
};

const AppCtx = createContext<Ctx | null>(null);
export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp harus dipakai di dalam AppProvider');
  return c;
}

const savedRegion = () => {
  const r = localStorage.getItem('region');
  return r && REGIONS.includes(r) ? r : DEFAULT_REGION;
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [prices, setPrices] = useState<Price[]>(SEED);
  const [region, setRegionState] = useState(DEFAULT_REGION);
  const [online, setOnline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [changed, setChanged] = useState<Price[]>([]);
  const [notif, setNotif] = useState<Notif>('default');

  const refresh = useCallback(async () => {
    setSyncing(true);
    try {
      const r = await sync();
      setPrices(r.prices);
      setOnline(r.online);
      const mine = r.changed.filter(p => p.region === savedRegion());
      if (mine.length) {
        setChanged(mine);
        if ('Notification' in window && Notification.permission === 'granted') {
          const sw = await navigator.serviceWorker?.ready;
          sw?.showNotification('Harga BBM diperbarui', {
            body: mine.map(p => `${p.fuel}: ${rp(p.price)} (${p.effective_date})`).join('\n'),
            icon: '/icon-192.png',
          });
        }
      }
      await flushReports();
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    setRegionState(savedRegion());
    setNotif('Notification' in window ? Notification.permission : 'unsupported');
    // Service worker hanya di production: di dev, cache-nya bisa menyajikan HTML untuk chunk JS.
    // Di aplikasi Capacitor semua file sudah ada di perangkat, jadi tidak perlu service worker.
    if (Capacitor.isNativePlatform()) { /* lewati */ }
    else if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js');
    else navigator.serviceWorker?.getRegistrations().then(rs => rs.forEach(r => r.unregister()));
    refresh();
    window.addEventListener('online', refresh);
    return () => window.removeEventListener('online', refresh);
  }, [refresh]);

  const value = useMemo<Ctx>(() => {
    const today = new Date().toLocaleDateString('en-CA');
    const history = (r: string, f: string) =>
      prices.filter(p => p.region === r && p.fuel === f).sort((a, b) => b.effective_date.localeCompare(a.effective_date));
    const current = (r: string, f: string) => history(r, f).find(p => p.effective_date <= today);
    const latestDate = prices.reduce((m, p) => (p.effective_date <= today && p.effective_date > m ? p.effective_date : m), '');
    return {
      prices, region, online, syncing, refresh, changed, notif, history, current, latestDate,
      setRegion: r => { setRegionState(r); localStorage.setItem('region', r); },
      clearChanged: () => setChanged([]),
      enableNotif: async () => {
        if (!('Notification' in window)) return 'unsupported';
        const p = await Notification.requestPermission();
        setNotif(p);
        return p;
      },
    };
  }, [prices, region, online, syncing, refresh, changed, notif]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
