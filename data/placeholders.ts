import { Expert, Review } from '@/types';

// Example trust content, shown only as a pre-launch guide (Settings → "Show placeholder trust content")
// and always labelled as a placeholder on the page. Never present these as real: publishing invented
// reviews or endorsements is illegal (FTC 16 CFR 465 and 255). Real reviews come from the admin
// (Reviews); real advisors go in data/content.ts (ADVISORS), with their consent.

// What to collect: first name + last initial, product, star rating, a specific outcome in their words,
// and whether they bought it (the "Verified Buyer" badge is only shown for matched orders).
export const PLACEHOLDER_REVIEWS: Review[] = [
  { id: 'r1', name: 'Hannah W.', productSlug: 'magnesium-complex', rating: 5, title: 'Sleeping through the night again', body: 'I take two after dinner and I am out within the hour. Waking up far less groggy than before.', date: '2026-09-14' },
  { id: 'r2', name: 'Marcus T.', productSlug: 'creatine', rating: 5, title: 'Clean and mixes instantly', body: 'No grit, no taste, no fillers. Lifts have gone up steadily over two months.', date: '2026-09-02' },
  { id: 'r3', name: 'Priya S.', productSlug: 'probiotic-complex', rating: 5, title: 'Bloating finally under control', body: 'Within two weeks my stomach felt calmer. I have tried a lot of probiotics and this is the one I am sticking with.', date: '2026-08-27' },
  { id: 'r4', name: 'Claire D.', productSlug: 'menopause-complex', rating: 5, title: 'Fewer night sweats', body: 'Noticeably fewer hot flushes after the first month and my mood feels steadier.', date: '2026-08-19' },
  { id: 'r5', name: 'James R.', productSlug: 'glucosamine-complex', rating: 5, title: 'Back to running', body: 'Knees feel much better on long runs. Easy subscription too.', date: '2026-08-08' },
  { id: 'r6', name: 'Sofia L.', productSlug: 'collagen-complex', rating: 5, title: 'Nails stopped breaking', body: 'My nails are stronger and my skin looks more hydrated. Capsules are small and easy to take.', date: '2026-07-30' },
];

// What to collect: full name, credential (RD, RDN, MSc, PhD), a short quote about a product or approach,
// a photo, written consent to be featured, and disclosure if they are paid.
export const PLACEHOLDER_EXPERTS: Expert[] = [
  { name: 'Advisor Name', credentials: 'Registered Dietitian, MSc', quote: 'Simple, well-dosed formulas you can actually stick to.' },
  { name: 'Advisor Name', credentials: 'Registered Dietitian', quote: 'Clear labels and forms the body can absorb.' },
  { name: 'Advisor Name', credentials: 'Sports Nutritionist', quote: 'Single-ingredient creatine done properly.' },
  { name: 'Advisor Name', credentials: "Women's Health Nutritionist", quote: 'Thoughtful support for every life stage.' },
  { name: 'Advisor Name', credentials: 'Clinical Nutritionist, PhD', quote: 'Evidence first, marketing second.' },
];
