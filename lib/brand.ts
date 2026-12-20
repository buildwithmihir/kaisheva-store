/**
 * Brand-level theme content shown on every product page ("Why Choose" and "Our Promise").
 * Wording is taken from the merchant's own reference design. These are marketing CLAIMS:
 * keep only what Mark can prove with certificates / test reports before going live.
 * Icons are keys of ICONS in components/ThemeBits.tsx.
 */
export const whyChoose: { icon: string; title: string }[] = [
  { icon: "sprout", title: "Plant-Based Formulation" },
  { icon: "shield", title: "Dermatologically Tested" },
  { icon: "leaf", title: "Vegan & Cruelty-Free" },
  { icon: "clipboard", title: "Manufactured in GMP & ISO Certified Facility" },
  { icon: "factory", title: "Licensed Manufacturing" },
];
export const whyChooseNote = "We focus on clean beauty — free from harsh chemicals and unnecessary additives.";

export const promises: { icon: string; title: string; body?: string }[] = [
  { icon: "heart", title: "Ethical sourcing" },
  { icon: "flask", title: "Safe formulations", body: "Transparent manufacturing" },
];
