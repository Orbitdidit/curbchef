import React, { useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import splashHtml from './splashHtml';

/**
 * Splash — the public welcome page signed-out visitors see at curbchef.app.
 * It is the old Netlify splash, rendered in an isolated iframe so its styles
 * never touch the app. The page talks to the app with postMessage:
 *   { cc: 'signin' }          → open Base44 sign-in
 *   { cc: 'go', path }        → open an app route (e.g. /onboard-truck)
 *   { cc: 'waitlist', email } → save a WaitlistEntry, reply with the result
 */
export default function Splash({ navigateToLogin }) {
  const frame = useRef(null);

  useEffect(() => {
    const onMessage = async (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      const d = e.data || {};
      if (d.cc === 'signin') navigateToLogin();
      if (d.cc === 'go' && typeof d.path === 'string' && d.path.startsWith('/')) window.location.assign(d.path);
      if (d.cc === 'waitlist') {
        let ok = false;
        try {
          const email = String(d.email || '').trim().toLowerCase();
          if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            const existing = await base44.entities.WaitlistEntry.filter({ email });
            const rows = Array.isArray(existing) ? existing : existing?.items || [];
            if (!rows.length) {
              await base44.entities.WaitlistEntry.create({ email, signup_source: 'hero', signup_date: new Date().toISOString() });
            }
            ok = true;
          }
        } catch {
          ok = false;
        }
        frame.current?.contentWindow?.postMessage({ cc: 'waitlist-result', ok }, '*');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [navigateToLogin]);

  return (
    <iframe
      ref={frame}
      title="CurbChef"
      srcDoc={splashHtml}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100dvh', border: 0, background: '#0C0D0E' }}
    />
  );
}
