export function watchOrders(source, email, refresh) {
  if (!email) return;
  return source.subscribe(event => {
    if (event.type === 'delete' || !event.data?.customer_email || event.data.customer_email === email) refresh();
  });
}

export function refreshInterval(query) {
  return query.state.data?.some(o => ['placed', 'preparing', 'ready', 'pending_payment'].includes(o.status)) ? 15000 : false;
}