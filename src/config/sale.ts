/**
 * Central domain-sale configuration for homevisit.ai.
 *
 * NOTE BEFORE PRODUCTION DEPLOY:
 * Reconcile the Afternic listing price ($12,995 as of 30 Dec 2026) with
 * SellerHub ($9,995 Buy Now / $2,995 minimum offer), or replace `listingUrl`
 * with a Spaceship SellerHub checkout link.
 */
export const SALE_CONFIG = {
  domain: "homevisit.ai",
  listingUrl: "https://www.afternic.com/domain/homevisit.ai",
  listingProvider: "Afternic",
  buyNowUsd: "$9,995",
  minOfferUsd: "$2,995",
  contactEmail: "hello@newmanual.ca",
} as const;
