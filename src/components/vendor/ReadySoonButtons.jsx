import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/use-toast';
import { Timer } from 'lucide-react';

// Lets the vendor give the customer a heads-up: "ready in X min, head back".
export default function ReadySoonButtons({ order }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [saving, setSaving] = React.useState(false);

  const send = async (mins) => {
    setSaving(true);
    await base44.entities.Order.update(order.id, { ready_at: new Date(Date.now() + mins * 60000).toISOString() });
    setSaving(false);
    toast({ title: `Customer told: ready in ${mins} min` });
    qc.invalidateQueries({ queryKey: ['vendor-orders'] });
  };

  return (
    <div className="flex items-center gap-2 mb-2">
      <Timer className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--cc-ink-dim)' }} />
      {[3, 5, 10].map(m => (
        <button key={m} onClick={() => send(m)} disabled={saving}
          className="flex-1 min-h-11 rounded-2xl text-xs font-bold"
          style={{ background: 'var(--cc-bg-3)', color: 'var(--cc-ink)', opacity: saving ? 0.6 : 1 }}>
          Ready in {m} min
        </button>
      ))}
    </div>
  );
}