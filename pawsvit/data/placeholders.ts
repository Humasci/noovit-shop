import { Expert, Review } from '@/types';

// Example trust content, shown only as a pre-launch guide (Settings → "Show placeholder trust content")
// and always labelled as a placeholder on the page. Never present these as real: publishing invented
// reviews or endorsements is illegal (FTC 16 CFR 465 and 255). Real reviews come from the admin
// (Reviews); real advisors go in data/content.ts (ADVISORS / VETS), with their consent.

// What to collect: first name + last initial, product, star rating, a specific outcome in their words,
// and whether they bought it (the "Verified Buyer" badge is only shown for matched orders).
export const PLACEHOLDER_REVIEWS: Review[] = [
  { id: 'p1', name: 'Emma & Biscuit', productSlug: 'dog-probiotic-chews', rating: 5, title: 'No more upset tummy', body: 'Biscuit has a sensitive stomach and these sorted him out within a week. He thinks they are treats.', date: '2026-09-20' },
  { id: 'p2', name: 'Dan & Luna', productSlug: 'dog-hip-joint-chews', rating: 5, title: 'Our 11-year-old is bouncing again', body: 'Luna is taking the stairs again and is keen on longer walks. Huge difference.', date: '2026-09-11' },
  { id: 'p3', name: 'Rachel & Miso', productSlug: 'cat-probiotic-powder', rating: 5, title: 'Even my picky cat eats it', body: 'Unflavored, so Miso does not notice it in her food. Litter box is much better.', date: '2026-08-30' },
  { id: 'p4', name: 'Tom & Archie', productSlug: 'dog-calming-chews', rating: 5, title: 'Fireworks night was calm', body: 'Gave two an hour before and Archie actually slept through it.', date: '2026-08-12' },
];

export const PLACEHOLDER_EXPERTS: Expert[] = [
  { name: 'Vet Advisor Name', credentials: 'DVM, Small Animal Practice', quote: 'Simple formulas at sensible doses, sized by weight.' },
  { name: 'Vet Advisor Name', credentials: 'DVM, Veterinary Nutritionist', quote: 'Ingredients chosen for pets, not borrowed from human products.' },
  { name: 'Vet Advisor Name', credentials: 'DVM, Feline Medicine', quote: 'Cats need their own formulas — and something they will actually eat.' },
];
