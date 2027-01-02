import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { CreditCard, CheckCircle, AlertCircle, ExternalLink, Loader2 } from 'lucide-react';

const STATUS_CONFIG = {
  not_connected: {
    label: 'Connect Stripe',
    sub: 'Accept card payments from customers',
    color: 'var(--cc-accent)',
    bg: 'linear-gradient(135deg,var(--cc-accent),var(--cc-accent-3))',
    textColor: 'var(--cc-accent-deep)',
    icon: CreditCard,
  },
  onboarding_started: {
    label: 'Complete Stripe Setup',
    sub: 'Finish your payment account setup',
    color: 'var(--cc-amber)',
    bg: 'rgba(251,191,36,0.12)',
    textColor: 'var(--cc-amber)',
    icon: AlertCircle,
  },
  charges_enabled: {
    label: 'Payments Active',
    sub: 'Accepting payments — payouts setup needed',
    color: 'var(--cc-accent)',
    bg: 'rgba(var(--cc-accent-rgb),0.08)',
    textColor: 'var(--cc-accent)',
    icon: CheckCircle,
  },
  payouts_enabled: {
    label: 'Fully Connected',
    sub: 'Payments & payouts active',
    color: 'var(--cc-accent)',
    bg: 'rgba(var(--cc-accent-rgb),0.08)',
    textColor: 'var(--cc-accent)',
    icon: CheckCircle,
  },
};

export default function StripeConnectButton({ truck, onStatusUpdate }) {
  const [loading, setLoading] = useState(false);
  const [isTest, setIsTest] = useState(false);

  const status = truck?.stripe_onboarding_status || 'not_connected';
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.not_connected;
  const Icon = config.icon;
  const isFullyConnected = status === 'payouts_enabled';

  // Ask Stripe for the real status on load and whenever the vendor comes back
  // from the Stripe tab, so finished setups turn on without a manual refresh.
  useEffect(() => {
    if (!truck?.id) return;
    let active = true;
    const sync = async () => {
      try {
        const res = await base44.functions.invoke('stripeConnect', { action: 'check_status' });
        if (!active || !res.data?.status) return;
        setIsTest(!!res.data.is_test);
        if (res.data.status !== status && onStatusUpdate) onStatusUpdate(res.data.status);
      } catch { /* keep the last saved status */ }
    };
    sync();
    window.addEventListener('focus', sync);
    return () => { active = false; window.removeEventListener('focus', sync); };
  }, [truck?.id, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConnect = async () => {
    setLoading(true);
    const origin = window.location.origin;
    const res = await base44.functions.invoke('stripeConnect', {
      action: 'create_account_link',
      return_url: `${origin}/vendor`,
      refresh_url: `${origin}/vendor`,
    });
    if (res.data?.url) {
      // Must open in a new top-level tab — Stripe blocks iframe embedding (X-Frame-Options)
      window.open(res.data.url, '_blank', 'noopener,noreferrer');
    }
    setLoading(false);
  };

  const handleCheckStatus = async () => {
    if (!truck?.stripe_account_id) return;
    setLoading(true);
    const res = await base44.functions.invoke('stripeConnect', {
      action: 'check_status',
    });
    if (res.data && onStatusUpdate) onStatusUpdate(res.data.status);
    setLoading(false);
  };

  return (
    <div className="p-4 rounded-2xl" style={{ background: 'var(--cc-bg-2)', border: '1px solid rgba(var(--cc-line-rgb),0.2)' }}>
      <div className="flex items-center gap-2 mb-3">
        <p className="text-[10px] font-bold tracking-widest" style={{ color: 'var(--cc-ink-dim)' }}>STRIPE PAYMENTS</p>
        {isTest && (
          <span className="text-[9px] font-black px-2 py-0.5 rounded-full" style={{ background: 'rgba(251,191,36,0.15)', color: 'var(--cc-amber)' }}>
            TEST MODE
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: isFullyConnected ? 'rgba(var(--cc-accent-rgb),0.1)' : 'rgba(var(--cc-warm-rgb),0.08)' }}>
          <Icon className="w-5 h-5" style={{ color: config.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display text-sm" style={{ color: config.textColor }}>{config.label}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--cc-ink-dim)' }}>{config.sub}</p>
        </div>
      </div>

      {!isFullyConnected && (
        <button
          onClick={handleConnect}
          disabled={loading}
          className="w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-full font-display text-sm"
          style={{
            background: status === 'not_connected' ? 'linear-gradient(135deg,var(--cc-accent),var(--cc-accent-3))' : 'rgba(var(--cc-accent-rgb),0.1)',
            color: status === 'not_connected' ? 'var(--cc-accent-deep)' : 'var(--cc-accent)',
            border: status !== 'not_connected' ? '1px solid rgba(var(--cc-accent-rgb),0.3)' : 'none',
          }}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
          {loading ? 'Redirecting...' : status === 'not_connected' ? 'Connect Stripe Account' : 'Continue Stripe Setup'}
        </button>
      )}

      {status !== 'not_connected' && (
        <button onClick={handleCheckStatus} disabled={loading}
          className="w-full mt-2 py-2 rounded-full text-xs font-semibold"
          style={{ color: 'var(--cc-ink-dim)', background: 'transparent' }}>
          {loading ? 'Checking...' : 'Refresh status'}
        </button>
      )}
    </div>
  );
}