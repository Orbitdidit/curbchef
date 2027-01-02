import React from 'react';

const SKINS = [
  { bg: '#FF5B1F', ink: '#0C0D0E' },
  { bg: '#78FFC9', ink: '#0C0D0E' },
  { bg: '#E3D5BC', ink: '#0C0D0E' },
  { bg: '#1C1F22', ink: '#78FFC9' },
  { bg: '#F2BA62', ink: '#0C0D0E' },
  { bg: '#1C1F22', ink: '#FF5B1F' },
];

/** Type-only cover for trucks that haven't joined. We don't use their photos or logos. */
export default function TruckPoster({ truck, big = false, className = '' }) {
  const n = [...(truck.name || '')].reduce((s, c) => s + c.charCodeAt(0), 0);
  const skin = SKINS[n % SKINS.length];
  return (
    <div className={`relative overflow-hidden flex flex-col justify-between ${big ? 'p-6 pt-24' : 'p-4'} ${className}`} style={{ background: skin.bg, color: skin.ink }}>
      <span aria-hidden="true" className="absolute rounded-full" style={{ width: '130%', aspectRatio: 1, right: '-70%', bottom: '-45%', border: `${big ? 34 : 18}px solid currentColor`, opacity: 0.12 }} />
      <p className="relative font-mono text-[10px] uppercase tracking-[0.14em] font-bold">{truck.cuisine_type?.replace(/[_-]/g, ' ')}</p>
      <p className={`relative font-display break-words ${big ? 'text-6xl' : 'text-[1.7rem]'}`} style={{ lineHeight: 0.95 }}>{truck.name}</p>
    </div>
  );
}
