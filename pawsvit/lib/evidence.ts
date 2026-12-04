import { FAQ } from '@/types';

// Product-page evidence: key trials as "vs placebo" bars, an honest "what to expect" timeline and extra FAQs.
// Numbers come only from sources already verified for the ingredient guide (lib/guides.ts), in the right species, never from unchecked
// research reports. Changes are shown as magnitudes ("fell by"), so bigger bars mean a bigger effect.

export interface TrialResult {
  label: string;
  unit: '%' | 'min';
  ours: number;
  placebo: number;
}
export interface Trial {
  title: string;
  design: string;
  results: TrialResult[];
  note?: string;
  source: { label: string; url: string };
}
export interface ProductEvidence {
  arm: string; // legend label for the active group
  trials: Trial[];
  caveat: string;
  timeline: { when: string; text: string }[];
  faqs: FAQ[];
}

// Empty until a vet-reviewed pet evidence file exists for a product (never reuse human trial data for pets).
export const EVIDENCE: Record<string, ProductEvidence> = {};

export const evidenceFor = (slug: string) => EVIDENCE[slug];
