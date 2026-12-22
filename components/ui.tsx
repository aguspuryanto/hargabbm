'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FUELS, FUEL_COLOR, REGIONS } from '@/lib/data';
import { Icon } from './Icon';

export function TopBar({ title, back = '/', right }: { title: string; back?: string; right?: React.ReactNode }) {
  return (
    <header className="topbar">
      <Link href={back} className="icon-btn" aria-label="Kembali"><Icon name="back" size={24} /></Link>
      <h1>{title}</h1>
      <div className="topbar-right">{right}</div>
    </header>
  );
}

const NAV = [
  { href: '/', label: 'Beranda', icon: 'home', also: ['/kalkulator', '/anggaran', '/bandingkan'] },
  { href: '/harga', label: 'Harga', icon: 'chart', also: ['/lapor'] },
  { href: '/spbu', label: 'SPBU', icon: 'pin', also: [] },
  { href: '/pengaturan', label: 'Pengaturan', icon: 'settings', also: [] },
];
export function BottomNav() {
  const path = usePathname().replace(/(.)\/$/, '$1'); // build aplikasi memakai trailing slash
  return (
    <nav className="bottomnav" aria-label="Menu utama">
      {NAV.map(n => {
        const active = path === n.href || n.also.includes(path);
        return (
          <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined}>
            <Icon name={n.icon} size={26} className={`ic-${n.icon}`} />
            <span>{n.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Ikon tetes berwarna per jenis BBM (bukan logo resmi). */
export function FuelBadge({ fuel, size = 40 }: { fuel: string; size?: number }) {
  const c = FUEL_COLOR[fuel] ?? '#667085';
  return (
    <span className="fuel-badge" style={{ width: size, height: size, background: c + '1A', color: c }}>
      <Icon name="dropFill" size={size * 0.6} />
    </span>
  );
}

export function IntroCard({ icon, tone = 'blue', children }: { icon: string; tone?: string; children: React.ReactNode }) {
  return (
    <div className={`intro tone-${tone}`}>
      <span className="intro-icon"><Icon name={icon} size={30} /></span>
      <p>{children}</p>
    </div>
  );
}

export function Note({ icon = 'info', tone = 'blue', children }: { icon?: string; tone?: string; children: React.ReactNode }) {
  return (
    <div className={`note tone-${tone}`} role="note">
      <Icon name={icon} size={22} />
      <div>{children}</div>
    </div>
  );
}

function Select({ value, onChange, options, label, inline, fuelIcon }: {
  value: string; onChange: (v: string) => void; options: string[]; label: string; inline?: boolean; fuelIcon?: boolean;
}) {
  return (
    <label className={inline ? 'field field-inline' : 'field'}>
      <span className="field-label">{label}</span>
      <span className="select">
        {fuelIcon && <FuelBadge fuel={value} size={26} />}
        {!fuelIcon && !inline && <Icon name="pin" size={20} className="select-lead" />}
        <select value={value} onChange={e => onChange(e.target.value)}>
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
        <Icon name="down" size={18} className="select-caret" />
      </span>
    </label>
  );
}
export const RegionSelect = (p: { value: string; onChange: (v: string) => void; label?: string; inline?: boolean }) =>
  <Select {...p} label={p.label ?? 'Provinsi'} options={REGIONS} />;
export const FuelSelect = (p: { value: string; onChange: (v: string) => void; label?: string; inline?: boolean; options?: string[] }) =>
  <Select {...p} label={p.label ?? 'Jenis BBM'} options={p.options ?? FUELS} fuelIcon />;

export function NumField({ label, value, onChange, unit, inline, hint }: {
  label: string; value: string; onChange: (v: string) => void; unit: string; inline?: boolean; hint?: string;
}) {
  return (
    <label className={inline ? 'field field-inline' : 'field'}>
      <span className="field-label">
        {label}
        {hint && <span className="hint" title={hint}><Icon name="info" size={18} /></span>}
      </span>
      <span className="unit-input">
        <input inputMode="decimal" value={value} onChange={e => onChange(e.target.value.replace(/[^\d.,]/g, ''))} />
        <span>{unit}</span>
      </span>
    </label>
  );
}
