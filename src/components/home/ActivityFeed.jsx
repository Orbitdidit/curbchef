import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, Star, ShoppingBag } from 'lucide-react';

import DemoBadge from '@/components/shared/DemoBadge';
import { uniqueByName } from '@/lib/uniqueByName';

// Generates a contextual activity feed from real app data
export default function ActivityFeed({ trucks }) {
  // One row per truck. Real trucks lead, live beats open, and demos always carry their tag.
  const real = uniqueByName([...trucks].sort((a, b) => Number(!!a.is_sample) - Number(!!b.is_sample) || Number(!!b.is_live) - Number(!!a.is_live)));
  const liveTrucks = real.filter(t => t.is_live).slice(0, 2);
  const openTrucks = real.filter(t => t.status ==='open' && !liveTrucks.includes(t));

  const events = [];

  liveTrucks.forEach(t => {
    events.push({
      id: `live-${t.id}`,
      icon: Flame,
      iconColor:'var(--cc-d-paper-accent)',
      iconBg:'rgba(var(--cc-warm-red-rgb),0.12)',
      text: <><span style={{ color:'var(--cc-on-cream)', fontWeight: 700 }}>{t.name}</span>{t.is_sample && <DemoBadge />} is <span style={{ color:'var(--cc-d-paper-accent)', fontWeight: 700 }}>LIVE</span></>,
      sub: t.live_description ||'Streaming now — tap to watch',
      href:'/live',
    });
  });

  openTrucks.slice(0, 2).forEach(t => {
    events.push({
      id: `open-${t.id}`,
      icon: ShoppingBag,
      iconColor:'var(--cc-teal-on-cream)',
      iconBg:'rgba(var(--cc-accent-rgb),0.1)',
      text: <><span style={{ color:'var(--cc-on-cream)', fontWeight: 700 }}>{t.name}</span>{t.is_sample && <DemoBadge />} is <span style={{ color:'var(--cc-teal-on-cream)', fontWeight: 700 }}>Open Now</span></>,
      sub: `${t.cuisine_type?.replace('_',' ')} · Accepting orders`,
      href: `/truck/${t.id}`,
    });
  });

  if (real.length > 0) {
    const top = real.filter(t => t.total_orders > 0 && !liveTrucks.includes(t) && !openTrucks.slice(0, 2).includes(t)).sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
    if (top) events.push({
      id: `top-${top.id}`,
      icon: Star,
      iconColor:'var(--cc-d-paper-accent)',
      iconBg:'rgba(251,191,36,0.1)',
      text: <><span style={{ color:'var(--cc-on-cream)', fontWeight: 700 }}>{top.name}</span>{top.is_sample && <DemoBadge />} is a crowd favorite</>,
      sub: `Rated ${top.rating?.toFixed(1) ||'5.0'} · ${top.total_orders} orders`,
      href: `/truck/${top.id}`,
    });
  }

  if (events.length === 0) return null;

  return (
    <div className="px-4">
      <p className="text-[10px] font-black tracking-widest mb-3" style={{ color:'var(--cc-d-paper-muted)'}}>WHAT'S HAPPENING</p>
      <div className="flex flex-col gap-0 rounded-2xl overflow-hidden" style={{ background:'var(--cc-cream-2)', border:'1px solid rgba(var(--cc-cream-line-rgb),0.2)'}}>
        {events.slice(0, 4).map((ev, i) => {
          const Icon = ev.icon;
          return (
            <Link key={ev.id} to={ev.href}>
              <div className="flex items-center gap-3 px-4 py-3.5 transition-colors active:bg-white/5" style={{ borderBottom: i < events.slice(0, 4).length - 1 ?'1px solid rgba(12,13,14,0.1)':'none'}}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: ev.iconBg }}>
                  <Icon className="w-4 h-4" style={{ color: ev.iconColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-snug" style={{ color:'var(--cc-on-cream-muted)'}}>{ev.text}</p>
                  <p className="text-xs mt-0.5 truncate" style={{ color:'var(--cc-d-paper-muted)'}}>{ev.sub}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}