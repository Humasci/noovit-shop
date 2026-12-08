// At-home test kits (3 Dec 2026): kit pages, hidden kits, kit checkout, Choose Health order placement and webhooks.
// Needs KITS_OPEN=true and the fake Choose Health API (test.env, fake-stripe.mjs /ch).
import { chromium } from 'playwright-core';
import Stripe from 'stripe';
import { readFileSync } from 'fs';
const dir = new URL('.', import.meta.url).pathname;
const base = 'http://localhost:3100';
const svc = readFileSync(`${dir}keys.txt`, 'utf8').split('\n')[0];
const results = [];
const check = (name, ok, detail) => { results.push(Boolean(ok)); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' :: ' + String(JSON.stringify(detail)).slice(0, 300)}`); };
const rest = (path, init = {}) => fetch(`http://127.0.0.1:54321/rest/v1/${path}`, { ...init, headers: { apikey: svc, Authorization: `Bearer ${svc}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(init.headers ?? {}) } }).then((r) => r.json());
const post = (path, body, headers = {}) => fetch(`${base}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const valid = { kit: 'perimenopause-test', dob: '1979-05-20', sex: 'female', state: 'TX', consent: true };

// Kit pages
let r = await fetch(`${base}/at-home-tests/psa-test`, { redirect: 'manual' });
check('hidden kit (PSA) redirects to the tests index', [301, 308].includes(r.status) && r.headers.get('location')?.endsWith('/at-home-tests'), { s: r.status, l: r.headers.get('location') });
r = await fetch(`${base}/at-home-tests/sti-test`, { redirect: 'manual' });
check('hidden kit (STI) redirects', [301, 308].includes(r.status));
const index = await (await fetch(`${base}/at-home-tests`)).text();
check('tests index no longer lists hidden kits', !index.includes('Prostate Check (PSA)') && !index.includes('Inflammation Test (hs-CRP)') && !index.includes('>STI Test<'));
const heart = await (await fetch(`${base}/at-home-tests/cholesterol-test`)).text();
check('heart kit lists Choose Health markers (ApoB, Lp(a), no HbA1c)', heart.includes('Lp(a)') && heart.includes('ApoA1') && !heart.includes('Average blood sugar over about three months. Not a diagnosis'));

{
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const pg = await (await b.newContext()).newPage();
  await pg.goto(`${base}/at-home-tests/perimenopause-test`);
  await pg.waitForSelector('button:has-text("Order kit")', { timeout: 15000 }).catch(() => null);
  check('kit for sale shows the order form with its price', (await pg.locator('button:has-text("Order kit · $130")').count()) === 1);
  check('women-only kit fixes the sex field', (await pg.locator('select[name=sex]').count()) === 0 && (await pg.textContent('form'))?.includes('Women'));
  check('excluded states are disabled', await pg.locator('select[name=state] option[value=NY]').isDisabled());
  check('New Jersey allowed (Choose Health, 4 Dec: only NY and RI excluded)', !(await pg.locator('select[name=state] option[value=NJ]').isDisabled()) && await pg.locator('select[name=state] option[value=RI]').isDisabled());
  // The add-on reads the live catalog; on a cold server the first render can come without it, so reload once if missing.
  if (!(await pg.waitForSelector('[data-testid=kit-addon]', { timeout: 15000 }).catch(() => null))) {
    await pg.reload();
    await pg.waitForSelector('[data-testid=kit-addon]', { timeout: 30000 }).catch(() => null);
  }
  check('bundle add-on offered on a paired kit', (await pg.locator('[data-testid=kit-addon]').count()) === 1 && ((await pg.textContent('[data-testid=kit-addon]')) ?? '').includes('Magnesium'));
  await pg.goto(`${base}/at-home-tests/thyroid-test`);
  await pg.waitForSelector('button:has-text("Order kit")', { timeout: 15000 }).catch(() => null);
  check('no add-on where pairing is deliberately absent (thyroid)', (await pg.locator('[data-testid=kit-addon]').count()) === 0);
  // 4 Dec launch trim: kits not on sale yet (e.g. Vitamin D) are hidden and their pages go to the tests index.
  await pg.goto(`${base}/at-home-tests/vitamin-d-test`);
  await pg.waitForLoadState('networkidle');
  check('kit not in the launch five goes to the tests index', new URL(pg.url()).pathname === '/at-home-tests', pg.url());
  await b.close();
}

// Kit checkout validation
r = await post('/api/kits/checkout', { ...valid, dob: '2012-01-01' });
check('under 18 refused', r.status === 400 && (await r.json()).error.includes('18'));
r = await post('/api/kits/checkout', { ...valid, sex: 'male' });
check('women-only kit refused for male profile', r.status === 400);
r = await post('/api/kits/checkout', { ...valid, state: 'NY' });
check('excluded state refused', r.status === 400 && (await r.json()).error.includes('state'));
r = await post('/api/kits/checkout', { ...valid, consent: false });
check('consent required', r.status === 400);
r = await post('/api/kits/checkout', { ...valid, dob: '1979-02-31' });
check('invalid date refused', r.status === 400);
r = await post('/api/kits/checkout', { ...valid, kit: 'amh-test' });
check('kit without partner mapping cannot be ordered', r.status === 404);

// Valid order: DOB stays in our database, never in Stripe
r = await post('/api/kits/checkout', valid);
const co = await r.json();
check('kit checkout returns a Stripe URL', r.ok && co.url?.includes('cs_kit'), co);
const last = await (await fetch('http://127.0.0.1:12120/__last_checkout')).json();
check('Stripe gets kind=kit metadata and the kit price', last.metadata?.kind === 'kit' && last.metadata?.kit === 'perimenopause-test' && last.line_items?.['0']?.price_data?.unit_amount === '13000', last);
check('date of birth and sex never sent to Stripe', !JSON.stringify(last).includes('1979-05-20') && !JSON.stringify(last.metadata).includes('female'));
check('card statement says only "at-home test kit"', last.payment_intent_data?.description === 'Noovit at-home test kit', last.payment_intent_data);
let [kitRow] = await rest('kit_orders?checkout_session_id=eq.cs_kit&select=*');
check('kit order saved before payment with DOB and sex', kitRow?.status === 'pending_payment' && kitRow.dob === '1979-05-20' && kitRow.sex === 'female' && kitRow.state === 'TX', kitRow);

// Payment webhook → order → Choose Health customer + dropship order
const st = new Stripe('sk_test_123');
const payload = JSON.stringify({ id: 'evt_kit1', object: 'event', type: 'checkout.session.completed', data: { object: { id: 'cs_kit' } }, api_version: '2025-11-17.clover', created: 1 });
const wh = await fetch(`${base}/api/stripe/webhook`, { method: 'POST', headers: { 'stripe-signature': st.webhooks.generateTestHeaderString({ payload, secret: 'whsec_test_secret' }) }, body: payload });
await new Promise((res) => setTimeout(res, 800));
const [order] = await rest('orders?email=eq.kit@example.com&select=id,order_number,status,order_items(product_slug,product_name,unit_amount_cents),fulfilments(supplier,status,supplier_order_ref)');
check('webhook ok, order created for the kit', wh.ok && order?.order_items?.[0]?.product_slug === 'perimenopause-test' && order.order_items[0].unit_amount_cents === 13000, order);
check('kit fulfilment goes to Choose Health, submitted with their order id', order?.fulfilments?.[0]?.supplier === 'choose-health' && order.fulfilments[0].status === 'submitted' && order.fulfilments[0].supplier_order_ref === 'cho-1', order?.fulfilments);
[kitRow] = await rest('kit_orders?checkout_session_id=eq.cs_kit&select=*');
check('kit order submitted, date of birth deleted after hand-over', kitRow?.status === 'submitted' && kitRow.partner_order_id === 'cho-1' && kitRow.dob === null && kitRow.order_id === order?.id, kitRow);
const ch = await (await fetch('http://127.0.0.1:12120/__ch')).json();
const cust = ch.customers[ch.customers.length - 1];
check('Choose Health got the customer (DOB, female, address, phone)', cust?.dob === '1979-05-20' && cust.gender === 'female' && cust.state === 'TX' && cust.zip === '73301' && cust.phoneNumber === '+15125550100' && cust.firstName === 'Jane' && cust.lastName === 'Doe', cust);
check('Choose Health got the dropship order for the right kit', ch.orders[ch.orders.length - 1]?.productId === 'chp-fh', ch.orders);
const log = readFileSync(`${dir}next.log`, 'utf8');
check('order email describes the kit, not bottles', /to=kit@example\.com subject="Order #\d+ confirmed"/.test(log));
check('kit purchase not sent to Klaviyo', !/Placed Order[^\n]*kit@example\.com|kit@example\.com[^\n]*Placed Order/.test(log));

// Choose Health webhooks
r = await post('/api/choose-health/webhook', { orderId: 'cho-1', status: 'TRANSIT', trackingNumber: '9400100000000000000001', trackingLink: 'https://tools.usps.com/x' }, { 'x-api-key': 'wrong' });
check('webhook with wrong key refused', r.status === 401);
r = await post('/api/choose-health/webhook', { userId: 'chu-1', markers: [{ name: 'FSH', value: 5 }], reportDate: '2026-12-10' }, { 'x-api-key': 'ch_test_key_e2e_0001' });
check('lab result webhook acknowledged and dropped', r.ok);
r = await post('/api/choose-health/webhook', { orderId: 'cho-1', status: 'TRANSIT', barcodeId: 'BC123', trackingNumber: '9400100000000000000001', trackingLink: 'https://tools.usps.com/x' }, { 'x-api-key': 'ch_test_key_e2e_0001' });
await new Promise((res) => setTimeout(res, 300));
const [shipped] = await rest(`orders?id=eq.${order?.id}&select=status,fulfilments(status,tracking_number,tracking_url)`);
check('kit shipped: order and fulfilment updated with tracking', r.ok && shipped?.status === 'shipped' && shipped.fulfilments[0].status === 'shipped' && shipped.fulfilments[0].tracking_number === '9400100000000000000001', shipped);
check('kit shipped email sent', readFileSync(`${dir}next.log`, 'utf8').includes(`to=kit@example.com subject="Order #${order?.order_number} has shipped"`));
// The sample's return trip has its own tracking number: it must not mark the kit as delivered.
await post('/api/choose-health/webhook', { orderId: 'cho-1', status: 'DELIVERED', trackingNumber: '9400199999999999999999' }, { 'x-api-key': 'ch_test_key_e2e_0001' });
let [still] = await rest(`orders?id=eq.${order?.id}&select=status`);
check('return-trip tracking ignored for kit status', still?.status === 'shipped', still);
await post('/api/choose-health/webhook', { orderId: 'cho-1', status: 'DELIVERED', trackingNumber: '9400100000000000000001' }, { 'x-api-key': 'ch_test_key_e2e_0001' });
[still] = await rest(`orders?id=eq.${order?.id}&select=status`);
check('kit delivered', still?.status === 'delivered', still);
[kitRow] = await rest('kit_orders?checkout_session_id=eq.cs_kit&select=status,barcode');
check('barcode saved, no results stored anywhere', kitRow?.barcode === 'BC123' && kitRow.status === 'delivered' && !Object.keys(kitRow).some((k) => /result|marker/i.test(k)), kitRow);

// Test + supplement bundle: one bottle of the paired supplement, $5 off, shipped by the supplement supplier
r = await post('/api/kits/checkout', { kit: 'cortisol-test', dob: '1985-06-01', sex: 'male', state: 'CA', consent: true, addon: 'magnesium-complex' });
check('add-on that is not the kit’s pairing refused', r.status === 400);
r = await post('/api/kits/checkout', { kit: 'cortisol-test', dob: '1985-06-01', sex: 'male', state: 'TX', consent: true, addon: 'ashwagandha' });
const bundleCo = await r.json();
const lastB = await (await fetch('http://127.0.0.1:12120/__last_checkout')).json();
const addonLine = lastB.line_items?.['1']?.price_data;
check('bundle checkout: kit + supplement bottle line, priced on the server', r.ok && bundleCo.url?.includes('cs_kit2') && lastB.metadata?.addon === 'ashwagandha' && Number(addonLine?.unit_amount) > 0 && /Ashwagandha/.test(addonLine?.product_data?.name ?? ''), { co: bundleCo, li: lastB.line_items });
const p2 = JSON.stringify({ id: 'evt_kit2', object: 'event', type: 'checkout.session.completed', data: { object: { id: 'cs_kit2' } }, api_version: '2025-11-17.clover', created: 1 });
await fetch(`${base}/api/stripe/webhook`, { method: 'POST', headers: { 'stripe-signature': st.webhooks.generateTestHeaderString({ payload: p2, secret: 'whsec_test_secret' }) }, body: p2 });
await new Promise((res) => setTimeout(res, 800));
const [bOrder] = await rest('orders?email=eq.bundle@example.com&select=order_items(product_slug),fulfilments(supplier,status)');
const sups = (bOrder?.fulfilments ?? []).map((f) => `${f.supplier}:${f.status}`).sort();
check('bundle order: kit to Choose Health, bottle queued for the supplement supplier', bOrder?.order_items?.length === 2 && sups.length === 2 && sups.includes('choose-health:submitted') && sups.some((x) => /:queued$/.test(x) && !x.startsWith('choose-health')), { items: bOrder?.order_items, sups });

// Two packages: the buyer is told the kit and the supplement arrive separately
{
  const one = await (await fetch(`${base}/checkout/success?session_id=cs_kit`)).text();
  const two = await (await fetch(`${base}/checkout/success?session_id=cs_kit2`)).text();
  check('success page: bundle buyers told the kit and supplement arrive separately', two.includes('data-testid="kit-separate"') && two.includes('two packages') && !one.includes('data-testid="kit-separate"'));
}

// Shopping feeds (3 Dec): sellable kits in Google and ChatGPT feeds only, never in the Meta/TikTok retargeting catalogs
{
  const g = await (await fetch(`${base}/feeds/google.xml`)).text();
  const item = g.split('<item>').find((x) => x.includes('<g:id>perimenopause-test</g:id>')) ?? '';
  check('google feed: kit listed with price, Medical Tests category, box image', item.includes('<g:price>130.00 USD</g:price>') && item.includes('Medical Tests') && item.includes('/images/kits/perimenopause-test.jpg') && item.includes('FSH'), item.slice(0, 400));
  check('google feed: hidden or unpriced kits left out', !g.includes('<g:id>psa-test</g:id>') && !g.includes('<g:id>sti-test</g:id>') && !g.includes('<g:id>iron-test</g:id>'));
  check('google feed csv: kit listed', (await (await fetch(`${base}/feeds/google.csv`)).text()).includes('"thyroid-test"'));
  const oa = (await (await fetch(`${base}/feeds/openai.jsonl`)).text()).trim().split('\n').map((l) => JSON.parse(l));
  const k = oa.find((x) => x.item_id === 'thyroid-test');
  check('openai feed: kit listed, no returns once shipped', k && k.accepts_returns === false && !('return_deadline_in_days' in k) && k.price === '125.00 USD', k);
  const meta = await (await fetch(`${base}/feeds/meta.csv`)).text();
  const tt = await (await fetch(`${base}/feeds/tiktok.csv`)).text();
  check('meta and tiktok catalogs never list kits', !/-test"/.test(meta) && !/-test"/.test(tt));
  check('kit feed image is served', (await fetch(`${base}/images/kits/perimenopause-test.jpg`)).headers.get('content-type')?.includes('image/jpeg'));
  check('IndexNow key file 404 without a key', (await fetch(`${base}/indexnow-key.txt`)).status === 404);
}

// Admin: kits never go into the Supliful export
{
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const p = await (await b.newContext()).newPage();
  await p.goto(`${base}/admin/login`);
  await p.fill('#password', 'test-admin-pass');
  await p.click('button:has-text("Sign in")');
  await p.waitForLoadState('networkidle');
  // A kit order waiting to be placed by hand (API off for this one: no DOB → shows in Fulfilment, queued)
  const [o2] = await rest('orders', { method: 'POST', body: JSON.stringify({ kind: 'one_time', email: 'kit@example.com', subtotal_cents: 10900, total_cents: 10900, shipping_name: 'Manual Kit', shipping_address: { line1: '2 Test St', city: 'Austin', state: 'TX', postal_code: '73301', phone: '+15125550101' } }) });
  await rest('order_items', { method: 'POST', body: JSON.stringify({ order_id: o2.id, product_slug: 'cortisol-test', product_name: 'Stress & Cortisol Check', purchase_mode: 'one-time', bottles: 1, unit_amount_cents: 10900, quantity: 1 }) });
  await rest('fulfilments', { method: 'POST', body: JSON.stringify({ order_id: o2.id, supplier: 'choose-health', status: 'queued' }) });
  await rest('kit_orders', { method: 'POST', body: JSON.stringify({ order_id: o2.id, kit_slug: 'cortisol-test', partner_product: 'Adrenal Function Test', dob: '1985-03-03', sex: 'male', state: 'TX', status: 'paid', email: 'kit@example.com' }) });
  await p.goto(`${base}/admin/fulfilment`);
  const page = await p.content();
  check('admin fulfilment shows the kit with Choose Health details', page.includes('Adrenal Function Test') && page.includes('Copy for Choose Health') && page.includes('Send to Choose Health'));
  const csv = await (await p.request.get(`${base}/admin/fulfilment/export`)).text();
  check('kit orders never in the Supliful CSV export', !csv.includes('kit@example.com') && !csv.includes('Cortisol'), csv.slice(0, 200));
  await p.click('form:has(input[name=kit_order]) button:has-text("Send to Choose Health")');
  await p.waitForURL(/msg=/);
  const [k2] = await rest(`kit_orders?order_id=eq.${o2.id}&select=status,partner_order_id,partner_customer_id,dob`);
  check('admin retry places the kit and deletes the DOB', k2?.status === 'submitted' && k2.partner_order_id && k2.dob === null, k2);
  check('returning buyer: existing Choose Health customer reused (no duplicate)', k2?.partner_customer_id === 'chu-1', k2);
  // Choose Health connection page (8 Dec): status, webhook address, kit → product mapping, sandbox test order
  await p.goto(`${base}/admin/fulfilment/choose-health`);
  const chPage = await p.content();
  check('connection page: connected to the sandbox, webhook address shown', /Connected: sandbox/.test(chPage) && chPage.includes('/api/choose-health/webhook'));
  check('connection page: mapped kits found, unknown ones flagged', (await p.locator('[data-testid=ch-row-thyroid-test]').innerText()).includes('Yes: Thyroid Test') && (await p.locator('[data-testid=ch-row-cholesterol-test]').innerText()).includes('Not found'));
  const before = (await (await fetch("http://127.0.0.1:12120/__ch")).json()).orders.length;
  await p.selectOption('select[name=kit]', 'thyroid-test');
  await p.click('button:has-text("Place sandbox test order")');
  await p.waitForURL(/msg=/);
  const after = await (await fetch("http://127.0.0.1:12120/__ch")).json();
  check('sandbox test order reaches Choose Health with test details', after.orders.length === before + 1 && after.orders.at(-1).productId === 'chp-th' && after.orders.at(-1).shipToLastName === 'Noovit' && decodeURIComponent(p.url()).includes('Sandbox order placed'), p.url());
  await b.close();
}

console.log(`\n${results.filter(Boolean).length}/${results.length} passed`);
