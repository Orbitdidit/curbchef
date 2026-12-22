import React, { useCallback, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { watchOrders, refreshInterval } from '@/components/order/orderFreshness';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Package, ChefHat, CheckCircle, QrCode, ChevronRight, Star, ClipboardList } from 'lucide-react';
import { usePullToRefresh } from '@/hooks/usePullToRefresh';
import PullIndicator from '@/components/layout/PullIndicator';
import AssistantNudge from '@/components/assistant/AssistantNudge';

const statusConfig = {
  placed: { icon: Package, label:'Order Placed', color:'text-chart-4', step: 1 },
  preparing: { icon: ChefHat, label:'Preparing', color:'text-accent', step: 2 },
  ready: { icon: CheckCircle, label:'Ready for Pickup', color:'text-primary', step: 3 },
  picked_up: { icon: CheckCircle, label:'Picked Up', color:'text-muted-foreground', step: 4 },
  cancelled: { icon: Package, label:'Cancelled', color:'text-destructive', step: 0 },
};

export default function Orders() {
  const queryClient = useQueryClient();

  const email = useAuth().user?.email;
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['my-orders', email],
    enabled: !!email,
    queryFn: () => base44.entities.Order.filter({ customer_email: email }, '-created_date'),
    refetchInterval: refreshInterval,
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
  });

  const { data: nearbyTrucks = [] } = useQuery({
    queryKey: ['trucks-nearby'],
    queryFn: () => base44.entities.FoodTruck.filter({ is_approved: true },'-rating', 6),
  });

  const onRefresh = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ['my-orders'] }),
    [queryClient]
  );
  useEffect(() => watchOrders(base44.entities.Order, email, onRefresh), [email, onRefresh]);
  const { pullDist, refreshing } = usePullToRefresh({ onRefresh });

  const activeOrders = orders.filter(o => ['placed','preparing','ready'].includes(o.status));
  const pastOrders = orders.filter(o => ['picked_up','cancelled'].includes(o.status));

  return (
    <div className="min-h-screen pb-32" style={{ background:'var(--cc-bg-0)'}}>
      <PullIndicator pullDist={pullDist} refreshing={refreshing} />

      {/* Header */}
      <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 sticky top-0 z-10" style={{ background:'rgba(13,21,23,0.93)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(var(--cc-line-rgb),0.12)'}}>
        <h1 className="font-display text-xl" style={{ color:'var(--cc-ink)'}}>Orders</h1>
      </div>

      <div className="px-5 pt-5">
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor:'var(--cc-accent) transparent transparent transparent'}} />
        </div>
      ) : orders.length === 0 ? (
        <div>
          {/* Empty hero */}
          <div className="text-center py-10">
            <ClipboardList className="w-12 h-12 mb-3 mx-auto" style={{ color: 'var(--cc-ink-faint)' }} />
            <h2 className="font-display text-xl mb-1" style={{ color:'var(--cc-ink)'}}>No orders yet</h2>
            <p className="text-sm mb-5" style={{ color:'var(--cc-ink-dim)'}}>Find a truck and start your first order</p>
            <Link to="/">
              <button className="px-8 py-3.5 rounded-full font-display text-sm" style={{ background:'linear-gradient(135deg,var(--cc-accent),var(--cc-accent-3))', color:'var(--cc-accent-deep)', boxShadow:'0 0 20px rgba(var(--cc-accent-rgb),0.3)'}}>
                Browse Trucks Near You
              </button>
            </Link>
            <div className="mt-4">
              <AssistantNudge />
            </div>
          </div>

          {/* Nearby truck suggestions */}
          {nearbyTrucks.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] font-bold tracking-widest mb-3" style={{ color:'var(--cc-accent)'}}>TRUCKS NEAR YOU</p>
              <div className="flex flex-col gap-3">
                {nearbyTrucks.map(truck => (
                  <Link key={truck.id} to={`/truck/${truck.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-2xl" style={{ background:'var(--cc-bg-2)'}}>
                      <img src={truck.image_url ||'https://images.unsplash.com/photo-1565123409695-7b5ef63a2efb?w=200'}
                        alt={truck.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0"/>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-sm truncate" style={{ color:'var(--cc-ink)'}}>{truck.name}</p>
                        <p className="text-xs capitalize" style={{ color:'var(--cc-ink-dim)'}}>{truck.cuisine_type?.replace('_','')} • 15–20 min</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400"/>
                          <span className="text-xs font-bold" style={{ color:'var(--cc-ink)'}}>{truck.rating?.toFixed(1) ||'4.8'}</span>
                          {truck.status ==='open'&& <span className="ml-1 text-[10px] font-bold" style={{ color:'var(--cc-accent)'}}>● OPEN</span>}
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background:'linear-gradient(135deg,var(--cc-accent),var(--cc-accent-3))'}}>
                        <ChevronRight className="w-4 h-4" style={{ color:'var(--cc-accent-deep)'}} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {activeOrders.length > 0 && (
            <div className="mb-6">
              <h2 className="font-display text-xs tracking-widest mb-3" style={{ color:'var(--cc-accent)'}}>ACTIVE ORDERS</h2>
              <div className="space-y-3">
                {activeOrders.map(order => {
                  const config = statusConfig[order.status];
                  const StatusIcon = config.icon;
                  return (
                    <Link key={order.id} to={`/order/${order.id}`} className="block bg-card rounded-3xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-display text-sm">{order.truck_name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {order.items?.length} item{order.items?.length > 1 ?'s':''} · ${order.total?.toFixed(2)}
                          </p>
                        </div>
                        <div className={`flex items-center gap-1.5 ${config.color}`}>
                          <StatusIcon className="w-4 h-4"/>
                          <span className="text-xs font-bold">{config.label}</span>
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="flex gap-1">
                        {[1, 2, 3].map(step => (
                          <div
                            key={step}
                            className={`h-1 flex-1 rounded-full transition-all ${
                              step <= config.step ?'bg-primary':'bg-secondary'}`}
                          />
                        ))}
                      </div>
                      {order.status ==='ready'&& (
                        <div className="mt-3 flex items-center gap-2 bg-primary/10 rounded-xl px-3 py-2">
                          <QrCode className="w-4 h-4 text-primary"/>
                          <span className="text-xs font-bold text-primary">Pickup Code: {order.pickup_code}</span>
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {pastOrders.length > 0 && (
            <div>
              <h2 className="font-display text-xs tracking-widest mb-3 mt-6" style={{ color:'var(--cc-ink-dim)'}}>PAST ORDERS</h2>
              <div className="space-y-2">
                {pastOrders.map(order => (
                  <div key={order.id} className="bg-secondary/50 rounded-2xl p-3.5 flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-sm">{order.truck_name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">${order.total?.toFixed(2)} · {order.items?.length} items</p>
                    </div>
                    <span className="text-xs text-muted-foreground capitalize">{order.status?.replace('_','')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}