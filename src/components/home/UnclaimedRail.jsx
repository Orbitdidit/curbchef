import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import TruckPoster from '@/components/truck/TruckPoster';

/** Real Houston trucks that haven't joined yet. Owners can claim their page. */
export default function UnclaimedRail() {
  const { data: trucks = [] } = useQuery({
    queryKey: ['unclaimed-trucks'],
    queryFn: async () => {
      const page = await base44.entities.FoodTruck.filter({ is_unclaimed: true }, { limit: 50 });
      return page.items || page;
    },
    staleTime: 300000,
  });
  if (!trucks.length) return null;

  return (
    <section className="py-7" aria-label="Real Houston trucks not on CurbChef yet">
      <div className="px-5 mb-4">
        <p className="text-[10px] font-mono uppercase tracking-widest mb-1" style={{ color: 'var(--cc-d-mint)' }}>Real trucks · not on CurbChef yet</p>
        <h2 className="font-heading text-xl font-extrabold tracking-tight">Who should we get next?</h2>
      </div>
      <div className="flex gap-3 px-5 overflow-x-auto no-scrollbar pb-1">
        {trucks.map(t => (
          <Link key={t.id} to={`/truck/${t.id}`} className="w-40 flex-shrink-0 rounded-2xl overflow-hidden border border-discovery-line bg-discovery-surface">
            <TruckPoster truck={t} className="h-48" />
            <div className="p-3">
              <p className="text-xs text-discovery-muted flex items-center gap-1 truncate"><MapPin className="w-3 h-3 shrink-0" />{t.address}</p>
              <p className="text-xs font-bold mt-1.5 text-discovery-amber">Own it? Claim it</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
