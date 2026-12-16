import React, { useEffect, useRef, useState } from 'react';
import { BellRing, Footprints } from 'lucide-react';
import { parseServerDate } from '@/lib/timeUtils';

// Buzz, beep and (if allowed) show a phone notification.
function ping(title, body) {
  if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]);
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) {
    const ctx = new Ctx();
    [0, 0.25, 0.5].forEach(t => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.2, ctx.currentTime + t);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.15);
    });
  }
  if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body });
}

export default function ReadyAlert({ order }) {
  const [, tick] = useState(0);
  const last = useRef({ status: order.status, ready_at: order.ready_at });

  useEffect(() => {
    const id = setInterval(() => tick(t => t + 1), 15000);
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const prev = last.current;
    if (order.status === 'ready' && prev.status !== 'ready') ping('Your order is ready!', `Walk up to ${order.truck_name || 'the truck'} and grab your food.`);
    else if (order.ready_at && order.ready_at !== prev.ready_at && order.status !== 'ready') ping('Almost ready, head back!', `${order.truck_name || 'The truck'} says your food is nearly done.`);
    last.current = { status: order.status, ready_at: order.ready_at };
  }, [order.status, order.ready_at, order.truck_name]);

  const isReady = order.status === 'ready';
  const minsLeft = order.ready_at ? Math.max(0, Math.ceil((parseServerDate(order.ready_at).getTime() - Date.now()) / 60000)) : null;
  if (!isReady && (minsLeft === null || order.status === 'picked_up')) return null;

  const Icon = isReady ? BellRing : Footprints;
  return (
    <div role="status" className="mb-6 p-4 rounded-3xl flex items-center gap-3 motion-safe:animate-pulse"
      style={{ background: isReady ? 'var(--cc-accent-2)' : 'rgba(var(--cc-warm-rgb),0.15)', border: isReady ? 'none' : '1px solid rgba(var(--cc-warm-rgb),0.5)' }}>
      <Icon className="w-7 h-7 flex-shrink-0" style={{ color: isReady ? 'var(--cc-black)' : 'var(--cc-warm)' }} />
      <div>
        <p className="font-display text-xl" style={{ color: isReady ? 'var(--cc-black)' : 'var(--cc-cream)' }}>
          {isReady ? 'Your food is ready. Walk up!' : minsLeft > 0 ? `Ready in about ${minsLeft} min` : 'Any second now'}
        </p>
        <p className="text-xs font-semibold" style={{ color: isReady ? 'var(--cc-black)' : 'var(--cc-ink-dim)' }}>
          {isReady ? `Show code #${order.pickup_code || ''} at the window` : 'Start heading back to the truck'}
        </p>
      </div>
    </div>
  );
}