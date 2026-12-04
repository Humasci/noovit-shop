// "Shop by concern" pages: /goals/<slug>. Each maps to a quiz goal, so products are matched with the quiz's own weights.
// Wording is structure/function only ("supports"), and points health questions to the vet. Draft copy: a vet should read it.
export interface GoalPage {
  slug: string;
  goal: string; // quiz goal id (lib/quiz.ts GOALS)
  name: string; // menu label
  title: string; // page H1
  intro: string;
  seoTitle: string;
  seoDescription: string;
}

export const GOAL_PAGES: GoalPage[] = [
  {
    slug: 'joints-mobility', goal: 'joints', name: 'Hips & Joints', title: 'Hip & joint supplements for dogs',
    intro: 'Support comfortable movement for senior, large-breed and active dogs, with glucosamine, chondroitin, MSM and green-lipped mussel dosed by body weight.',
    seoTitle: 'Dog Hip & Joint Supplements | Pawsvit',
    seoDescription: 'Hip and joint chews for dogs with glucosamine, chondroitin, MSM and green-lipped mussel, dosed by weight. Free US shipping, 90-day guarantee.',
  },
  {
    slug: 'digestion-gut-health', goal: 'gut', name: 'Digestion & Gut', title: 'Probiotics for dogs and cats',
    intro: 'Support healthy digestion and firm stools with probiotics made for dogs and cats, including an unflavored powder for picky eaters.',
    seoTitle: 'Probiotics for Dogs & Cats | Pawsvit',
    seoDescription: 'Probiotic chews for dogs and an unflavored probiotic powder for cats, dosed by weight. Free US shipping, subscribe & save.',
  },
  {
    slug: 'calm', goal: 'calm', name: 'Calm', title: 'Calming supplements for dogs',
    intro: 'Support calm during storms, car rides, vet visits and time alone, with L-theanine, chamomile and thiamine in a soft chew.',
    seoTitle: 'Calming Chews for Dogs | Pawsvit',
    seoDescription: 'Calming chews for dogs with L-theanine, chamomile and thiamine, dosed by weight. Free US shipping, 90-day guarantee.',
  },
  {
    slug: 'skin-coat', goal: 'skin', name: 'Skin & Coat', title: 'Skin & coat supplements for dogs',
    intro: 'Support skin moisture and a glossy coat with omega-3s from wild salmon oil, biotin and vitamin E.',
    seoTitle: 'Skin & Coat Chews for Dogs | Pawsvit',
    seoDescription: 'Skin and coat chews for dogs with wild salmon oil omega-3s, biotin and vitamin E. Free US shipping, 90-day guarantee.',
  },
  {
    slug: 'hairballs', goal: 'hairballs', name: 'Hairballs', title: 'Hairball & digestive support for cats',
    intro: 'Support hairball elimination and healthy digestion in cats, with psyllium, pumpkin and digestive enzymes in a salmon-flavored chew.',
    seoTitle: 'Hairball Chews for Cats | Pawsvit',
    seoDescription: 'Hairball and digestive chews for cats with psyllium, pumpkin and enzymes. Free US shipping, 90-day guarantee.',
  },
];

export const findGoal = (slug: string) => GOAL_PAGES.find((g) => g.slug === slug);
