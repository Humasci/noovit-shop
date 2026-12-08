'use server';

import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/auth';
import { chooseHealthConfigured, chooseHealthSandbox, createCustomer, createOrder, productIdFor } from '@/lib/kits/choose-health';
import { PARTNER_KITS } from '@/lib/tests';

// Admin → Fulfilment → Choose Health (8 Dec 2026). A sandbox-only test order: proves keys, product names and webhooks
// work end to end before real customers buy. Uses made-up details and writes nothing to our database.
const back = (msg: string): never => redirect(`/admin/fulfilment/choose-health?msg=${encodeURIComponent(msg)}`);

export async function placeSandboxTestOrder(f: FormData) {
  await requireAdmin('fulfilment');
  if (!chooseHealthConfigured()) back('Choose Health is not connected yet: add the API address and key in Vercel.');
  if (!chooseHealthSandbox()) back('Test orders only run against the sandbox. With production keys, a test order would ship a real kit.');
  const kit = PARTNER_KITS.find((k) => k.slug === String(f.get('kit') ?? ''));
  if (!kit) back('Pick a kit to test.');
  let msg: string;
  try {
    const productId = await productIdFor(kit!.chooseHealth);
    const stamp = Date.now().toString(36);
    const person = { firstName: 'Test', lastName: 'Noovit', email: `sandbox+${stamp}@noovit.com`, phone: '+15125550100' };
    const address = { street: '100 Congress Ave', city: 'Austin', state: 'TX', zip: '78701' };
    const userId = await createCustomer({
      email: person.email, firstName: person.firstName, lastName: person.lastName, dob: '1985-01-01', gender: kit!.sex === 'male' ? 'male' : 'female',
      streetAddress: address.street, city: address.city, state: address.state, zip: address.zip, phoneNumber: person.phone,
    });
    const orderId = await createOrder({
      productId, shipToFirstName: person.firstName, shipToLastName: person.lastName, shipToEmail: person.email, shipToPhoneNumber: person.phone,
      shipToAddress: address.street, shipToCity: address.city, shipToState: address.state, shipToZip: address.zip,
    });
    msg = `Sandbox order placed for ${kit!.chooseHealth}: order ${orderId} (customer ${userId}). Nothing was saved on our side.`;
  } catch (err) {
    msg = `Sandbox test failed: ${err instanceof Error ? err.message : String(err)}`;
  }
  back(msg);
}
