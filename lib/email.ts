import 'server-only';
import { TEST_KITS } from '@/lib/tests';
import { formatPrice } from '@/lib/utils/format';
import { LEGAL_NAME, SITE_URL } from '@/lib/site';
import { EMAIL_LOGO_CID, EMAIL_LOGO_PNG_BASE64 } from '@/lib/email-logo';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

async function send(to: string, subject: string, html: string, headers?: Record<string, string>, replyTo?: string) {
  if (to.endsWith('@deleted.invalid')) return false; // personal data deleted on request (Admin → Customers)
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'Noovit <orders@noovit.com>';
  // Every email invites a reply, so replies go to the support inbox (orders@ is send-only).
  const reply = replyTo || process.env.EMAIL_REPLY_TO || 'hello@noovit.com';
  if (!key) {
    // Bodies hold sign-in links, so they are only printed outside production.
    const text = html.replace(/<a [^>]*href="([^"]+)"[^>]*>/g, ' [$1] ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
    const body = process.env.NODE_ENV === 'production' && !process.env.STRIPE_MOCK_PORT ? '' : `\n${text.replace(/\s+/g, ' ').trim()}`;
    console.log(`[email not configured] to=${to} subject="${subject}"${body}`);
    return process.env.NODE_ENV !== 'production' || Boolean(process.env.STRIPE_MOCK_PORT); // nothing was delivered in production
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from, to, subject, html, ...(headers ? { headers } : {}), reply_to: reply,
      // The logo travels inside the email (lib/email-logo.ts), so it shows even when the site's images can't be fetched.
      ...(html.includes(`cid:${EMAIL_LOGO_CID}`) ? { attachments: [{ filename: 'noovit-logo.png', content: EMAIL_LOGO_PNG_BASE64, content_id: EMAIL_LOGO_CID, content_type: 'image/png' }] } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  // log the domain only, never the full address (21 Nov audit)
  if (!res.ok) console.error(`Email to *@${String(to).split('@').pop()} failed: ${res.status} ${await res.text()}`);
  return res.ok;
}

// Email layout (24 Nov): the real logo as an image (Funnel Display can't load in email clients), navy rule, branded footer.
// Logo: public/brand/noovit-logo-email-2026-12.png (scripts/brand-kit.ts), 2× size shown at 132 × 33.
const LOGO = `<a href="${SITE_URL}" style="text-decoration:none"><img src="cid:${EMAIL_LOGO_CID}" width="132" height="33" alt="noovit" style="display:block;border:0;outline:none;height:33px;width:132px"/></a>`;
const layout = (body: string) => `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#1f2937;line-height:1.55">
  <div style="padding:8px 0 14px;border-bottom:2px solid #14213d;margin-bottom:20px">${LOGO}</div>
  ${body}
  <div style="margin-top:32px;padding-top:14px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280">
    Questions? Just reply to this email, or write to <a href="mailto:hello@noovit.com" style="color:#14213d">hello@noovit.com</a>.<br/>
    Noovit · Evidence-led wellness: supplements and at-home health tests<br/>${LEGAL_NAME}
  </div>
</div>`;

export interface EmailOrder {
  orderNumber: number;
  email: string;
  name?: string | null;
  totalCents: number;
  items: { name: string; bottles: number; quantity: number; frequencyDays?: number | null; unitCents?: number; kit?: boolean }[];
  accountUrl?: string; // signs the customer in and opens this order (7 days)
}

// Auto-renewal acknowledgment (ROSCA / California ARL): what renews, how often, for how much, and how to cancel.
function subscriptionTerms(items: EmailOrder['items']) {
  const subs = items.filter((i) => i.frequencyDays);
  if (!subs.length) return '';
  const lines = subs
    .map((i) => `<li>${esc(i.name)}: ${i.unitCents !== undefined ? `${formatPrice((i.unitCents * i.quantity) / 100)} ` : ''}every ${i.frequencyDays} days</li>`)
    .join('');
  return `<div style="margin:20px 0;padding:14px 16px;background:#f5f7f6;border-radius:12px;font-size:14px">
    <p style="margin:0 0 6px"><b>Your subscription</b></p>
    <ul style="margin:0 0 8px;padding-left:18px">${lines}</ul>
    <p style="margin:0">It renews automatically at these prices (plus any applicable tax) until you cancel. Your card is charged on each renewal date.
    You can change or cancel anytime before your next renewal at <a href="${SITE_URL}/account" style="color:#3a8069">${SITE_URL.replace(/^https?:\/\//, '')}/account</a>.</p>
  </div>`;
}

export function sendOrderConfirmation(order: EmailOrder) {
  const rows = order.items
    .map(
      (i) =>
        i.kit ? `<li>${esc(i.name)}: at-home test kit. It ships within a few days with a prepaid return envelope; results go to your secure results page, never to this email.</li>` : `<li>${esc(i.name)} — ${i.bottles} ${i.bottles === 1 ? 'bottle' : 'bottles'} × ${i.quantity}${
          i.frequencyDays ? ` (every ${i.frequencyDays} days)` : ''
        }</li>`
    )
    .join('');
  return send(
    order.email,
    `Order #${order.orderNumber} confirmed`,
    layout(`
      <h1 style="font-size:20px">Thanks${order.name ? `, ${esc(order.name.split(' ')[0])}` : ''}! Your order is confirmed.</h1>
      <p>Order <b>#${order.orderNumber}</b></p>
      <ul>${rows}</ul>
      ${order.items.some((i) => i.kit) && order.items.some((i) => !i.kit) ? '<p>Your order comes in two packages: the test kit from our lab partner and the supplement from our supplement partner. They ship separately, often a few days apart, and you get tracking for each.</p>' : ''}
      <p><b>Total: ${formatPrice(order.totalCents / 100)}</b></p>
      ${subscriptionTerms(order.items)}
      ${order.accountUrl ? `<p><a href="${esc(order.accountUrl)}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">View your order</a></p>` : ''}
      <p>We'll email you tracking details as soon as it ships. You can follow this order${order.items.some((i) => i.frequencyDays) ? ', and skip, pause or cancel your subscription,' : ''} in <a href="${SITE_URL}/account" style="color:#3a8069">your account</a> any time: no password, just this email address.${order.accountUrl ? ' The button above signs you straight in for the next 7 days.' : ''}</p>`)
  );
}

export function sendShippedEmail(to: string, orderNumber: number, carrier: string | null, trackingUrl: string | null, trackingNumber: string | null) {
  return send(
    to,
    `Order #${orderNumber} has shipped`,
    layout(`
      <h1 style="font-size:20px">Your order is on its way.</h1>
      <p>Order <b>#${orderNumber}</b>${carrier ? ` shipped with ${esc(carrier)}` : ' has shipped'}.</p>
      ${trackingNumber ? `<p>Tracking number: <b>${esc(trackingNumber)}</b></p>` : ''}
      ${trackingUrl ? `<p><a href="${esc(trackingUrl)}" style="color:#3a8069">Track your package</a></p>` : ''}
      <p style="font-size:13px;color:#6b7280">Order details and help: <a href="${SITE_URL}/account" style="color:#3a8069">your account</a>.</p>`)
  );
}

export function sendPortalLink(to: string, url: string) {
  return send(
    to,
    'Manage your Noovit subscription',
    layout(`
      <h1 style="font-size:20px">Manage your subscription</h1>
      <p>Use the secure link below to change or cancel your subscription, update your card and address, and view invoices. The link expires shortly.</p>
      <p><a href="${esc(url)}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Manage my subscription</a></p>
      <p style="font-size:12px;color:#6b7280">If you didn't request this, you can ignore this email.</p>`)
  );
}

// Passwordless sign-in link for the customer account page (lib/account).
export function sendAccountLink(to: string, url: string) {
  return send(
    to,
    'Your Noovit sign-in link',
    layout(`
      <h1 style="font-size:20px">Sign in to your account</h1>
      <p>Use the button below to see your orders, tracking and subscriptions. The link works for 30 minutes and signs in this browser only.</p>
      <p><a href="${esc(url)}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Open my account</a></p>
      <p style="font-size:12px;color:#6b7280">If you didn't ask for this, you can ignore this email. Nobody can sign in without this link.</p>`)
  );
}

export function sendPartnerWelcome(
  to: string,
  p: { name: string; code: string; discountPct: number; commissionPct: number; recurring: boolean; link: string; dashboard: string }
) {
  const btn = 'display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold';
  return send(
    to,
    'Your Noovit partner code and link',
    layout(`
      <h1 style="font-size:20px">Welcome to the Noovit partner program, ${esc(p.name.split(' ')[0])}</h1>
      ${p.discountPct > 0 ? `<p>Your code gives your audience <b>${p.discountPct}% off</b> their first order:</p>
      <p style="font-size:24px;font-weight:800;letter-spacing:2px;color:#14213d">${esc(p.code)}</p>` : ''}
      <p>Your personal link (it remembers your followers for 30 days and applies your code automatically):<br/>
      <a href="${esc(p.link)}" style="color:#3a8069">${esc(p.link)}</a></p>
      <p>You earn <b>${p.commissionPct}%</b> of each order you refer${p.recurring ? ', including every subscription renewal' : ''}, after discounts and refunds.</p>
      <p>Track clicks, orders and earnings any time on your private dashboard:</p>
      <p><a href="${esc(p.dashboard)}" style="${btn}">Open my dashboard</a></p>
      <p style="font-size:12px;color:#6b7280">Keep the dashboard link private. Please disclose the partnership in your posts (e.g. #ad), as the FTC requires.</p>`)
  );
}

// Marketing emails carry a postal address and one-click unsubscribe (CAN-SPAM; Gmail/Yahoo bulk-sender rules).
export interface MarketingFooter {
  unsubscribeUrl: string;
  oneClickUrl: string;
  address: string;
}

const marketingLayout = (body: string, f: MarketingFooter) =>
  layout(`${body}
  <p style="margin-top:32px;font-size:11px;color:#9ca3af">You're receiving this because you signed up at noovit.com.
  <a href="${esc(f.unsubscribeUrl)}" style="color:#9ca3af">Unsubscribe</a>${f.address ? `<br/>${esc(f.address)}` : ''}</p>`);

const unsubscribeHeaders = (f: MarketingFooter) => ({
  'List-Unsubscribe': `<${f.oneClickUrl}>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
});

export function sendNewsletterWelcome(to: string, code: string, f: MarketingFooter) {
  return send(
    to,
    code ? `Welcome to Noovit — here's ${code}` : 'Welcome to Noovit',
    marketingLayout(
      `<h1 style="font-size:20px">Welcome to Noovit</h1>
      <p>Thanks for joining. Expect nutrition tips, early access to new formulas and member-only offers — never spam.</p>
      ${code ? `<p>As promised, here's your welcome code for your first order:</p><p style="font-size:24px;font-weight:800;letter-spacing:2px;color:#14213d">${esc(code)}</p><p>Enter it at checkout.</p>` : ''}
      <p><a href="${SITE_URL}/shop" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Shop Noovit</a></p>`,
      f
    ),
    unsubscribeHeaders(f)
  );
}

const SENSITIVE_KIT_NAMES = new Set(TEST_KITS.filter((k) => k.sensitive).map((k) => k.name));

// Waitlist confirmation (20 Nov): at-home tests, optionally for one kit.
export function sendWaitlistConfirmation(to: string, kitName: string | undefined, f: MarketingFooter) {
  // Privacy (20 Nov): never name a sensitive kit (STI) in a subject line or body; inbox previews are visible to others.
  if (kitName && SENSITIVE_KIT_NAMES.has(kitName)) kitName = undefined;
  const what = kitName ? `the ${esc(kitName)}` : 'our at-home health tests';
  const subject = kitName ? `You're on the list: ${kitName}` : "You're on the list for Noovit at-home tests";
  const body = `<p>Thanks for your interest in ${what}. Kits are processed through our lab partner, Choose Health, and we'll email you the day kits are available, with the price and how it works.</p>
      <p>Until then, our free guides explain what each marker can and can't tell you.</p>
      <p><a href="${SITE_URL}/at-home-tests" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">See all at-home tests</a></p>
      <p style="font-size:12px;color:#6b7280">At-home tests are wellness screens, not a diagnosis.</p>`;
  return send(to, subject, marketingLayout(`<h1 style="font-size:20px">You're on the list</h1>${body}`, f), unsubscribeHeaders(f));
}

// Free programs (23 Nov): welcome for "Perimenopause, Decoded". The subject stays neutral (inbox previews are visible to
// others); week 1 and the starter kit follow from the program's email series.
export function sendProgramWelcome(to: string, program: 'perimenopause', f: MarketingFooter) {
  return send(
    to,
    'Welcome to your 6-week guide from Noovit',
    marketingLayout(
      `<h1 style="font-size:20px">You're in: Perimenopause, Decoded</h1>
      <p>Thanks for joining. Over the next six weeks you'll get one short email a week: what's changing, sleep, hot flashes, strength and bones, mood, and how to make your doctor's appointment count.</p>
      <p>Your printable starter kit (a 4-week symptom tracker and questions for your doctor) arrives tomorrow, and week 1 two days later.</p>
      <p>Every claim is sourced and graded. It's education, not medical advice.</p>
      <p><a href="${SITE_URL}/programs/${program}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">See the 6 weeks</a></p>`,
      f
    ),
    unsubscribeHeaders(f)
  );
}

// The program's weekly emails (lib/programs/perimenopause-emails.ts): body written there, wrapped in the marketing layout.
export function sendProgramEmail(to: string, subject: string, bodyHtml: string, f: MarketingFooter) {
  return send(to, subject, marketingLayout(bodyHtml, f), unsubscribeHeaders(f));
}

// Phone agent (Vapi) call report to the support inbox (app/api/vapi/webhook): summary, caller number, transcript.
// "Now open" notice for the Notify me list (lib/marketing/launch.ts): the products this person asked about, with links.
// Without items it's the general "Noovit is open" email for the launch list.
export interface RangeItem { name: string; spec: string; price: string; url: string }

// The "we're open" email (26 Nov; fuller launch version 14 Dec, owner: "prepare the launch email for the waitlist").
// People who asked about specific products get those listed; everyone else gets the range with dose and live price.
// Facts only (dose, size, price): no benefit claims, so no FDA disclaimer is needed.
export function openNoticeEmail(items: { name: string; url: string }[], range: RangeItem[], f: MarketingFooter) {
  const link = (u: string) => `${u}${u.includes('?') ? '&' : '?'}utm_source=email&utm_medium=launch&utm_campaign=we-are-open`;
  const list = items.map((i) => `<li style="margin:6px 0"><a href="${esc(link(i.url))}" style="color:#14213d;font-weight:bold">${esc(i.name)}</a></li>`).join('');
  const rangeRows = range
    .map(
      (r) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #e5e7eb"><a href="${esc(link(r.url))}" style="color:#14213d;font-weight:bold;text-decoration:none">${esc(r.name)}</a><br/><span style="font-size:13px;color:#6b7280">${esc(r.spec)}</span></td>
        <td style="padding:10px 0;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;font-weight:bold">${esc(r.price)}</td>
      </tr>`
    )
    .join('');
  const button = (href: string, label: string) =>
    `<a href="${esc(link(href))}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">${label}</a>`;
  const subject = items.length === 1 ? `${items[0].name} is now available` : items.length ? 'What you asked about is now available' : "We're open: every dose clearly labeled";
  const body = items.length
    ? `<h1 style="font-size:22px;margin:0 0 12px">It's here.</h1>
      <p>You asked us to tell you when ${items.length === 1 ? 'this was' : 'these were'} ready to order:</p>
      <ul style="padding-left:18px">${list}</ul>
      <p>Free US shipping on every order, subscribe and save, and a 90-day first-bottle guarantee.</p>
      <p style="margin:20px 0">${button(`${SITE_URL}/shop`, 'Shop now')}</p>`
    : `<h1 style="font-size:24px;margin:0 0 12px">We're open.</h1>
      <p>Thank you for waiting with us. Noovit is now taking orders: evidence-led supplements with the dose of every ingredient printed clearly on the label, and no proprietary blends.</p>
      <p style="margin:20px 0">${button(`${SITE_URL}/shop`, 'Visit the shop')}</p>
      <img src="${SITE_URL}/images/lineup-email-2026-12.jpg" width="560" alt="Noovit Magnesium Sleep+, Ashwagandha Calm+, Lion's Mane, CoQ10 and Turmeric Complex bottles" style="display:block;width:100%;max-width:560px;height:auto;border-radius:12px;margin:8px 0 20px"/>
      ${rangeRows ? `<h2 style="font-size:17px;margin:0 0 4px">The range</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px">${rangeRows}</table>` : ''}
      <div style="margin:24px 0;padding:16px 18px;background:#f5f3ef;border-radius:12px;font-size:14px">
        <p style="margin:0 0 6px"><b>Free US shipping</b> on every order.</p>
        <p style="margin:0 0 6px"><b>Subscribe and save</b> $5 a bottle, delivered every 30, 60 or 90 days. Skip or cancel anytime online.</p>
        <p style="margin:0"><b>90-day first-bottle guarantee:</b> if the first bottle of any product isn't right for you, we refund it, opened or not.</p>
      </div>
      <p>Not sure where to start? <a href="${esc(link(`${SITE_URL}/quiz`))}" style="color:#14213d;font-weight:bold">Take the 2-minute quiz</a> and we'll suggest up to three products for your goals, diet and routine.</p>
      <p>And if you have a question, just reply to this email. A real person reads every one.</p>`;
  return { subject, html: marketingLayout(body, f) };
}

export function sendOpenNotice(to: string, items: { name: string; url: string }[], f: MarketingFooter, range: RangeItem[] = []) {
  const { subject, html } = openNoticeEmail(items, range, f);
  return send(to, subject, html, unsubscribeHeaders(f));
}

export function sendCallReport(to: string, c: { caller: string; summary: string; transcript: string; endedReason: string; minutes: string }) {
  const lines = esc(c.transcript).replace(/\n/g, '<br/>');
  return send(
    to,
    `Phone call to Noovit Care from ${c.caller}`,
    layout(
      `<h1 style="font-size:20px">New phone call</h1>
      <p><b>From:</b> ${esc(c.caller)} · <b>Length:</b> ${esc(c.minutes)} · <b>Ended:</b> ${esc(c.endedReason)}</p>
      <h2 style="font-size:16px;margin:16px 0 6px">Summary</h2>
      <p>${esc(c.summary) || 'No summary.'}</p>
      <h2 style="font-size:16px;margin:16px 0 6px">Transcript</h2>
      <div style="font-size:13px;color:#374151;background:#f9fafb;border-radius:8px;padding:12px">${lines || 'No transcript.'}</div>
      <p style="font-size:12px;color:#6b7280">If this was a report of a side effect or reaction: reply to the caller, keep a copy of this email, and ask Claude whether it needs reporting to the FDA.</p>`
    )
  );
}

export function sendAbandonedCheckout(
  to: string,
  items: { name: string; quantity: number }[],
  totalCents: number,
  recoveryUrl: string,
  code: string,
  f: MarketingFooter
) {
  const rows = items.map((i) => `<li>${esc(i.name)} × ${i.quantity}</li>`).join('');
  return send(
    to,
    'You left something in your cart',
    marketingLayout(
      `<h1 style="font-size:20px">Still thinking it over?</h1>
      <p>Your cart is saved — pick up right where you left off.</p>
      <ul>${rows}</ul>
      <p><b>Total: ${formatPrice(totalCents / 100)}</b></p>
      ${code ? `<p>First order? Use <b>${esc(code)}</b> at checkout for your welcome discount.</p>` : ''}
      <p><a href="${esc(recoveryUrl)}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Complete my order</a></p>
      <p style="font-size:12px;color:#6b7280">Free shipping and a 90-day first-bottle guarantee on every product.</p>`,
      f
    ),
    unsubscribeHeaders(f)
  );
}

export function sendPaymentLink(to: string, name: string, url: string, items: { name: string; quantity: number }[]) {
  const rows = items.map((i) => `<li>${esc(i.name)} × ${i.quantity}</li>`).join('');
  return send(
    to,
    'Your Noovit order is ready to complete',
    layout(`
      <h1 style="font-size:20px">Hi${name ? ` ${esc(name.split(' ')[0])}` : ''}, your order is ready</h1>
      <p>We've prepared this order for you:</p>
      <ul>${rows}</ul>
      <p><a href="${esc(url)}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Review and pay securely</a></p>
      <p style="font-size:12px;color:#6b7280">This secure Stripe link expires in 24 hours.</p>`)
  );
}

// Reviewer programme: we send someone free product and ask for an honest review through their personal link.
export function sendReviewerInvite(to: string, firstName: string, products: string[], url: string) {
  const list = products.map((n) => `<li>${esc(n)}</li>`).join('');
  return send(
    to,
    'Your Noovit products, and a favour',
    layout(`
      <h1 style="font-size:20px">Hi ${esc(firstName)}, thank you for trying Noovit.</h1>
      <p>We've sent you, free of charge:</p>
      <ul style="padding-left:18px">${list}</ul>
      <p>Once you've used them for a couple of weeks, we'd love an honest review on our website. Good, bad or in between: we publish every rating. Your review will be marked as written from a free sample, as US law requires.</p>
      <p><a href="${esc(url)}" style="display:inline-block;background:#14213d;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Write my review</a></p>
      <p style="font-size:12px;color:#6b7280">Please describe your own experience only, and don't mention medical conditions or medicines: we can't publish health claims. The link is personal and works for 120 days.</p>`)
  );
}

export function sendReviewRequest(to: string, name: string | null, products: { name: string; url: string }[], f: MarketingFooter) {
  const rows = products
    .map(
      (p) =>
        `<li style="margin-bottom:8px">${esc(p.name)} — <a href="${esc(p.url)}" style="color:#3a8069;font-weight:bold">Write a review</a></li>`
    )
    .join('');
  return send(
    to,
    'How are you finding Noovit?',
    marketingLayout(
      `<h1 style="font-size:20px">Hi${name ? ` ${esc(name.split(' ')[0])}` : ''}, how's it going?</h1>
      <p>You've had your order for a little while now. We'd love to hear what you think — your review helps other people find what works for them.</p>
      <ul style="padding-left:18px">${rows}</ul>
      <p style="font-size:12px;color:#6b7280">Takes less than a minute. Honest reviews only — good or bad.</p>`,
      f
    ),
    unsubscribeHeaders(f)
  );
}

export function sendContactMessage(to: string, m: { name: string; email: string; topic: string; message: string }) {
  return send(
    to,
    `Contact form: ${m.topic} — ${m.name}`,
    layout(`<p><b>From:</b> ${esc(m.name)} &lt;${esc(m.email)}&gt;<br/><b>Topic:</b> ${esc(m.topic)}</p>
  <p style="white-space:pre-wrap">${esc(m.message)}</p>
  <p style="font-size:12px;color:#6b7280">Reply to this email to answer the customer directly.</p>`),
    undefined,
    m.email
  );
}
