import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ExternalLink, MapPin, Send, UserCheck, UserPlus } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import TruckPoster from '@/components/truck/TruckPoster';

export default function UnclaimedProfile({ truck, isFollowing, onFollow, isPending }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const claimPath = `/onboard-truck?claim=${truck.id}`;

  const share = async () => {
    const url = `${window.location.origin}${claimPath}`;
    const text = `Is ${truck.name} your truck? Claim your free page on CurbChef:`;
    try {
      if (navigator.share) await navigator.share({ title: truck.name, text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); toast({ title: 'Claim link copied' }); }
    } catch { /* closed the share sheet */ }
  };

  return (
    <div className="cc-discovery min-h-screen pb-36 bg-discovery-bg">
      <div className="relative">
        <TruckPoster truck={truck} big className="min-h-[340px]" />
        <button onClick={() => navigate(-1)} aria-label="Back to trucks" className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] w-11 h-11 rounded-full flex items-center justify-center bg-discovery-dark text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider rounded-full px-3 py-1.5 border border-discovery-amber text-discovery-amber">Unclaimed listing</span>
          <button onClick={onFollow} disabled={isPending} className="min-h-11 px-4 rounded-full text-sm font-bold inline-flex items-center gap-2 border border-discovery-line bg-discovery-surface">
            {isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}{isFollowing ? 'Following' : 'Follow'}
          </button>
        </div>
        <p className="text-base leading-relaxed mt-4">{truck.description}</p>
        <p className="text-sm text-discovery-muted flex items-start gap-2 mt-4"><MapPin className="w-4 h-4 shrink-0 mt-0.5" /><span>Last listed near {truck.address}. Trucks move, so check with them before you go.</span></p>
        {truck.website_url && (
          <a href={truck.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 min-h-11 mt-2 text-sm font-bold" style={{ color: 'var(--cc-d-mint)' }}>Visit their page <ExternalLink className="w-4 h-4" /></a>
        )}

        <div className="cc-paper rounded-2xl p-5 mt-5">
          <h2 className="font-display text-3xl">No ordering here yet</h2>
          <p className="text-sm mt-2" style={{ color: 'var(--cc-d-paper-muted)' }}>{truck.name} hasn't joined CurbChef. Know the owner? Send them their page.</p>
          <button onClick={share} className="mt-4 min-h-11 px-5 rounded-full text-sm font-bold inline-flex items-center gap-2" style={{ background: '#0C0D0E', color: '#F4F3EF' }}><Send className="w-4 h-4" /> Send claim link</button>
        </div>

        <p className="text-xs text-discovery-muted mt-5 leading-relaxed">
          Listed from public information. CurbChef isn't affiliated with this business. Owner? Claim the page, or <Link to="/support" className="underline">ask us to change or remove it</Link>.
        </p>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center px-5 pb-6 pt-4 bg-discovery-bg">
        <a href={claimPath} className="cc-action w-full max-w-lg py-4 text-center text-base">This is my truck. Claim it</a>
      </div>
    </div>
  );
}
