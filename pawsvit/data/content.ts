import { Expert, FAQ } from '@/types';

const u = (id: string, w = 1200, h?: number) => `https://images.unsplash.com/${id}?w=${w}${h ? `&h=${h}` : ''}&q=80&fit=crop`;

// Photos: the owner's pet photos in public/images/pets (carried over from Noovit Pets, 20 Nov: owner-supplied, Pexels/Unsplash
// licences) and Unsplash License photos by ID. Replace with Pawsvit's own shoot when there is one.
export const PET_IMAGES = {
  hero: '/images/pets/pet-health-at-home-test-kits.jpg', // woman relaxing on a sofa with her dog
  teaser: '/images/pets/pets-at-home-health-tests.jpg', // a dog and a cat side by side
  checks: '/images/pets/pets-urine-test-strips.jpg', // a cat and a small dog in a meadow
  vet: '/images/pets/dog-health-test.jpg', // a vet holding a small fluffy dog
  family: '/images/pets/best-pets-supplements.jpg', // a woman playing with her dog and cat
  care: '/images/pets/pet-care-shar-pei.jpg', // a shar-pei puppy resting its head on a hand
  dog: u('photo-1543466835-00a7907e9de1', 900),
  cat: u('photo-1514888286974-6c03e2ca1dba', 900),
  community: [
    u('photo-1548199973-03cce0bbc87b', 600, 900),
    u('photo-1574158622682-e40e69881006', 600, 900),
    u('photo-1583511655857-d19b40a7a54e', 600, 900),
    u('photo-1592194996308-7b43878e84a6', 600, 900),
    u('photo-1517849845537-4d257902454a', 600, 900),
  ],
};

// Generic section photos (kept under the old IMAGES name so Sections and the settings defaults keep working).
export const IMAGES = {
  hero: PET_IMAGES.hero,
  family: PET_IMAGES.family,
  dog: PET_IMAGES.dog,
  cat: PET_IMAGES.cat,
  nutrition: u('photo-1583511655857-d19b40a7a54e', 800),
  savings: u('photo-1548199973-03cce0bbc87b', 800),
  support: u('photo-1574158622682-e40e69881006', 800),
  results: u('photo-1517849845537-4d257902454a', 800),
  community: PET_IMAGES.community.map((src) => src.replace('w=600&h=900', 'w=600&h=600')),
};

export const TRUST_BAR = ['Dosed by Weight', 'Free US Shipping', '90-Day Guarantee', 'Cancel Anytime'];

export const GENERAL_FAQS: FAQ[] = [
  { q: 'Why should I trust Pawsvit with my pet’s health?', a: 'Every ingredient and amount is printed on the label, with no proprietary blends, and the dose for your pet’s weight is on the front. We keep health claims to what the evidence supports, and we always send health questions to your vet.' },
  { q: 'Do you offer a money-back guarantee?', a: "If the first jar you try of any product isn't right for your pet (picky eaters included), tell us within 90 days of delivery and we'll refund it, opened or not. No need to send it back. One refund per product per customer. Damaged, missing or wrong items are replaced free." },
  { q: 'Should I talk to my vet first?', a: 'Yes. Supplements are not a substitute for veterinary care. Check with your vet before starting any supplement, especially for puppies, kittens, senior pets, pregnant or nursing pets, and pets on medication or with a health condition.' },
  { q: 'How are Pawsvit products dosed?', a: 'By body weight, with the amount for your pet printed on the label. We never scale down a human product: pets need formulas made for them.' },
  { q: 'Can I give my pet human supplements?', a: 'No. Some human ingredients (xylitol, for one) are dangerous for pets, and doses differ. Use formulas made for dogs and cats.' },
  { q: 'Where are your products made?', a: 'By our contract manufacturing partner. We will list the facility certifications and batch test results on each product page as soon as we have the paperwork.' },
  { q: 'When will my order ship?', a: 'Orders usually ship within 2–5 business days, and delivery takes 2–4 business days after dispatch.' },
  { q: 'How do I track my order?', a: 'You will receive a tracking link by email as soon as your order ships.' },
  { q: 'Can I change or cancel my subscription?', a: 'Yes, anytime from My Account, with no fees. You can also skip the next order or pause there.' },
  { q: 'How can I contact customer service?', a: 'Use our contact form or email us. We reply within one business day.' },
];

export const SUBSCRIPTION_PERKS = [
  { title: 'Never Run Out', text: 'Your next supply arrives automatically, every 30, 60 or 90 days.', image: IMAGES.nutrition },
  { title: 'Save on Every Delivery', text: 'Subscriber pricing on every order, with free shipping.', image: IMAGES.savings },
  { title: 'Full Control', text: 'Skip, change or cancel online anytime. No fees, no phone calls.', image: IMAGES.support },
  { title: 'Daily Routine, Made Easy', text: 'Supplements work best when they are given every day. We make it automatic.', image: IMAGES.results },
];

// Real, consenting advisors only (name, credentials, photo).
// While empty, the panels show labelled placeholders (data/placeholders.ts) if Settings allows, else hide.
// The first advisor is the lead reviewer: their name appears on every guide, Journal post and product research panel
// listed in REVIEW_LOG, with the date they reviewed it, and links to their profile (/experts/<slug>).
// For Pawsvit this should be a licensed veterinarian (DVM), ideally a veterinary nutritionist. Show their real title.
export const ADVISORS: Expert[] = [];

// What the lead reviewer has actually reviewed, and when (YYYY-MM-DD). Only listed pages say "Reviewed by".
// Keys: 'guide:<guide slug>' (also shown on the matching product pages) and 'blog:<post slug>'.
export const REVIEW_LOG: Record<string, string> = {};

// Veterinarians who developed or reviewed the formulas (with written consent). Empty until real: the product pages
// and the homepage show no "vet formulated" claim while this is empty.
export const VETS: Expert[] = [];

export const PAYMENT_METHODS = ['Visa', 'Mastercard', 'Amex', 'Apple Pay', 'Google Pay']; // what Stripe Checkout shows (no PayPal / Shop Pay)
