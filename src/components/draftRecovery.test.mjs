import test from 'node:test';
import assert from 'node:assert/strict';
import { watchOrders, refreshInterval } from './order/orderFreshness.js';
import { locate, locationMessage, uploadChange } from './onboarding/recovery.js';

test('customer updates refresh the list; leaving unsubscribes', () => {
  let listener, count = 0;
  const source = { subscribe(fn) { listener = fn; return () => { listener = null; }; } };
  const stop = watchOrders(source, 'customer', () => count++);
  listener({ type: 'update', data: { customer_email: 'other' } });
  assert.equal(count, 0);
  listener({ type: 'update', data: { customer_email: 'customer', status: 'ready' } });
  assert.equal(count, 1);
  stop();
  assert.equal(listener, null);
});
test('backup refresh runs for active orders only', () => {
  const interval = status => refreshInterval({ state: { data: [{ status }] } });
  for (const status of ['placed', 'preparing', 'ready', 'pending_payment']) assert.equal(interval(status), 15000);
  for (const status of ['picked_up', 'cancelled']) assert.equal(interval(status), false);
});
test('failed uploads leave existing entries intact; retry merges later edits', async () => {
  const file = {}, form = Object.freeze({ city: 'Houston', food_images: ['first'] });
  await assert.rejects(uploadChange(async () => { throw Error('offline'); }, file, 'food_images'));
  await assert.rejects(uploadChange(async () => ({}), file, 'food_images'));
  const apply = await uploadChange(async () => ({ file_url: 'second' }), file, 'food_images');
  assert.deepEqual(apply({ ...form, city: 'Austin' }), { city: 'Austin', food_images: ['first', 'second'] });
  assert.deepEqual(form.food_images, ['first']);
});
test('location errors explain recovery and allow a retry', async () => {
  await assert.rejects(locate(null));
  for (const [code, pattern] of [[1, /settings/], [2, /services/], [3, /timed out/]]) {
    await assert.rejects(locate({ getCurrentPosition: (_, fail) => fail({ code }) }), error => pattern.test(locationMessage(error)) && /city/.test(locationMessage(error)));
  }
  const coords = { latitude: 0, longitude: 2 };
  assert.deepEqual(await locate({ getCurrentPosition: done => done({ coords }) }), coords);
});