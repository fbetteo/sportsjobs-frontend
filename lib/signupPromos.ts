// Stripe promotion codes the signup funnel may apply. Email links pass one as
// `/signup?coupon=CODE`; anything unknown falls back to the default offer.
// `percentOff` drives the prices shown before checkout and must match Stripe.

export type SignupPromo = {
  code: string;
  percentOff: number;
};

export const DEFAULT_SIGNUP_PROMO: SignupPromo = { code: 'SPORTS25', percentOff: 25 };

const SIGNUP_PROMOS: SignupPromo[] = [
  DEFAULT_SIGNUP_PROMO,
  { code: 'NEWSLETTERPROMO', percentOff: 33 },
];

export function resolveSignupPromo(code: unknown): SignupPromo {
  const normalizedCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
  return SIGNUP_PROMOS.find((promo) => promo.code === normalizedCode) || DEFAULT_SIGNUP_PROMO;
}

export function getDiscountedPriceValue(priceValue: number, promo: SignupPromo) {
  return Math.round(priceValue * (100 - promo.percentOff)) / 100;
}
