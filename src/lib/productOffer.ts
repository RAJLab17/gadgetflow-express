/** FAQ copy uses the exact same validated Shopify variant as the Product offer. */
export function faqOfferText(text: string, key: string, variant?: OfferVariant | null): string {
  if (!text.includes(`{{${key}}}`)) return text;
  const pricing = productOfferPricing(variant);
  if (!pricing) return 'Der aktuelle Preis wird gerade aus dem Shop geladen.';
  const value = Number(pricing.price);
  const label = `CHF ${Number.isInteger(value) ? value : value.toFixed(2)}`;
  return text.split(`{{${key}}}`).join(label);
}

/** SEO only: never turn an absent/invalid Shopify amount into a fallback price. */
export interface OfferVariant {
  price: { amount: string; currencyCode: string };
  compareAtPrice?: { amount: string; currencyCode: string } | null;
}

export function productOfferPricing(variant?: OfferVariant | null) {
  const raw = variant?.price.amount;
  if (!raw?.trim() || !variant || variant.price.currencyCode !== 'CHF') return null;
  const price = Number(raw);
  if (!Number.isFinite(price) || price < 0) return null;
  const comparisonRaw = variant.compareAtPrice?.amount;
  const comparison = comparisonRaw?.trim() ? Number(comparisonRaw) : NaN;
  return {
    price: price.toFixed(2),
    priceCurrency: 'CHF',
    ...(Number.isFinite(comparison) && comparison > price ? {
      priceValidUntil: '2026-11-30',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: comparison.toFixed(2),
        priceCurrency: 'CHF',
        priceType: 'https://schema.org/StrikethroughPrice',
      },
    } : {}),
  };
}