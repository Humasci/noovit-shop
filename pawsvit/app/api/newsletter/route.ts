import { NextRequest, NextResponse } from 'next/server';
import { formLimited } from '@/lib/rate-limit';
import { dbConfigured } from '@/lib/config';
import { subscribe, welcome } from '@/lib/marketing/subscribers';
import { GOALS } from '@/lib/quiz';
import { addNotify } from '@/lib/marketing/notify';
import { getCatalog } from '@/lib/catalog/server';

export async function POST(req: NextRequest) {
  if (!dbConfigured()) return NextResponse.json({ error: 'Sign-up is not available yet.' }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  if (body.company) return NextResponse.json({ ok: true }); // honeypot

  const email = typeof body.email === 'string' ? body.email.trim().slice(0, 200) : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (formLimited(req, 'newsletter', email)) return NextResponse.json({ error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 });

  const launch = body.source === 'launch'; // pre-launch "coming soon" page
  const source = launch ? 'launch-waitlist' : body.source === 'quiz' ? 'quiz' : 'newsletter';
  // No welcome code before launch: there's no shop to use it in yet.
  // Coming-soon "Notify me" on a product page: keep which product they asked about (Admin → Subscribers).
  const product = launch && typeof body.product === 'string' && /^[a-z0-9-]{2,60}$/.test(body.product) ? body.product : undefined;
  // goal: the quiz concern from the pop-up, or for a product waitlist the product slug.
  const goal = product ? product : GOALS.some((g) => g.id === body.goal) ? (body.goal as string) : undefined;
  // The "Notify me" list keeps every product asked about (account page, launch emails).
  if (product && (await getCatalog()).some((p) => p.slug === product)) await addNotify(email, 'product', product);
  if (await subscribe(email, source, goal)) {
    // The launch waitlist gets nothing until the shop opens; everyone else gets the welcome email with the first-order code.
    await (launch ? null : welcome(email))?.catch((err) => console.error('Welcome email failed', err));
  }
  if (launch) return NextResponse.json({ ok: true, message: "You're on the list. We'll email you the day Pawsvit opens." });
  return NextResponse.json({ ok: true, message: "You're in! Check your inbox for your welcome code." });
}
