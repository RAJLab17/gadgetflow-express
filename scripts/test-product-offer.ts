import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { productOfferPricing, faqOfferText } from '../src/lib/productOffer';
import { fetchSeoPrices, refreshSnapshotPrices } from './seo-product-pricing';
import { loadSnapshot, renderRouteHtml, normalizeRoute, renderRetiredHtml } from './prerender';
assert.equal(normalizeRoute('/index.html'), '/', 'Internal homepage path gets the homepage crawler snapshot');
const variant = (price: string, was?: string) => ({price: {amount: price, currencyCode: 'CHF'}, compareAtPrice: was ? {amount: was, currencyCode: 'CHF'} : null});
assert.equal(productOfferPricing(undefined), null, 'No Product until Shopify responds');
for (const price of ['', ' ', 'NaN', '-1', 'Infinity']) assert.equal(productOfferPricing(variant(price)), null);
assert.equal(productOfferPricing(variant('99.0'))?.price, '99.00', 'NEXUS current price');
assert.equal(productOfferPricing(variant('59.0'))?.price, '59.00', 'MATRIX string with two decimals');
assert.equal(productOfferPricing(variant('35.0'))?.price, '35.00', 'AirPods single price');
const promotion = productOfferPricing(variant('79', '99'));
assert.equal(promotion?.priceCurrency, 'CHF');
assert.equal(promotion?.priceValidUntil, '2026-11-30');
assert.deepEqual(promotion?.priceSpecification, {'@type':'UnitPriceSpecification', price:'99.00', priceCurrency:'CHF', priceType:'https://schema.org/StrikethroughPrice'});
assert.equal(productOfferPricing(variant('49'))?.priceSpecification, undefined, 'Removing Shopify comparison removes strikethrough');
assert.equal(productOfferPricing(variant('49'))?.priceValidUntil, undefined, 'Removing comparison removes campaign validity');
assert.equal(faqOfferText('Der RAJ NEXUS kostet {{NEXUS}}.', 'NEXUS', variant('99')), 'Der RAJ NEXUS kostet CHF 99.');
assert.equal(faqOfferText('Beide kosten {{MATRIX}}.', 'MATRIX', variant('59')), 'Beide kosten CHF 59.');
assert.equal(faqOfferText('Beide kosten {{MATRIX}}.', 'MATRIX', variant('61.50')), 'Beide kosten CHF 61.50.', 'FAQ follows a changed Shopify offer');
assert.equal(faqOfferText('Beide kosten {{MATRIX}}.', 'MATRIX', undefined), 'Der aktuelle Preis wird gerade aus dem Shop geladen.', 'Loading answer is never blank or an invented price');
const prices = await fetchSeoPrices();
const snapshot = loadSnapshot(process.cwd());
const refreshed = refreshSnapshotPrices(snapshot, prices);
for (const [route, expected] of Object.entries({'/nexus':'99.00','/matrix':'59.00','/airpods-case':'35.00'})) {
  const schema = refreshed[route].jsonLd.map(s=>JSON.parse(s)).find(s=>s['@type']==='Product');
  assert.equal(schema.offers.price, expected, route);
  assert.equal(schema.offers.priceCurrency, 'CHF');
  assert.ok(renderRouteHtml('<html><head><meta name="viewport" content="width=device-width"></head><body><noscript><div style="max-width:800px"></div></noscript></body></html>', refreshed[route]).includes(`CHF ${expected}`));
  assert.equal(snapshot[route].jsonLd.map(s=>JSON.parse(s)).find(s=>s['@type']==='Product').offers.price, undefined, 'Source snapshot contains no saved offer price');
}
for (const route of ['/nexus', '/matrix']) {
  const faq = refreshed[route].jsonLd.map(s=>JSON.parse(s)).find(s=>s['@type']==='FAQPage');
  const priceAnswer = faq.mainEntity.find((q:any)=> /\b(kostet|kosten)\b/.test(q.acceptedAnswer.text)).acceptedAnswer.text;
  assert.ok(priceAnswer.includes(`CHF ${Number(prices[route].price.amount)}`), 'FAQ same live price as Product offer');
  assert.ok(refreshed[route].blocks.some(b=>b.text === priceAnswer), 'Full FAQ price answer remains in bot HTML');
  assert.ok(!JSON.stringify(refreshed[route]).includes('_FAQ_PRICE}}'), 'No unfilled FAQ template');
}
const matrixProduct = snapshot['/matrix'].jsonLd.map(s=>JSON.parse(s)).find(s=>s['@type']==='Product');
assert.ok(matrixProduct.aggregateRating, 'MATRIX Product has an AggregateRating');
const matrixReviewCount = matrixProduct.aggregateRating.reviewCount;
assert.equal(matrixProduct.review.length, matrixReviewCount, 'All current MATRIX reviews are in Product JSON-LD');
const matrixBlocks = snapshot['/matrix'].blocks.map(b=>b.text);
assert.ok(!matrixBlocks.includes('Bewertungen werden geladen…'), 'MATRIX crawler HTML has no loading placeholder');
assert.ok(matrixBlocks.includes(String(matrixProduct.aggregateRating.ratingValue.toFixed(1))), 'MATRIX crawler HTML shows the average');
assert.ok(matrixBlocks.includes(`${matrixReviewCount} Bewertungen`), 'MATRIX crawler HTML shows the review count');
for (const review of matrixProduct.review) {
  assert.ok(matrixBlocks.includes(review.name), `MATRIX crawler HTML includes ${review.author.name}'s review title`);
  assert.ok(matrixBlocks.includes(review.reviewBody), `MATRIX crawler HTML includes ${review.author.name}'s review text`);
}
const apex = snapshot['/apex'];
assert.ok(apex.description?.endsWith('Voraussichtlich ab November 2027.'), 'APEX meta description has the new availability');
const apexProduct = apex.jsonLd.map(s=>JSON.parse(s)).find(s=>s['@type']==='Product');
assert.deepEqual(apexProduct.offers.map((o:any)=>o.price).sort((a:number,b:number)=>a-b), [69,75], 'APEX prices are unchanged');
for (const offer of apexProduct.offers) {
  assert.equal(offer.availability, 'https://schema.org/PreOrder');
  assert.equal(offer.availabilityStarts, '2027-11-01');
}
const llms = readFileSync('public/llms.txt', 'utf8');
assert.equal((llms.match(/Voraussichtlich ab November 2027/g)||[]).length, 3, 'All three APEX entries in llms.txt use the new availability');
assert.ok(llms.includes('## Last Updated\n26.12.2026'), 'llms.txt has today\'s date');
assert.ok(!JSON.stringify(snapshot).includes('Ende November 2026') && !llms.includes('Ende November 2026'), 'No old APEX availability remains');
assert.equal(snapshot['/shop'], undefined, 'No old shop crawler page');
const shopHtml = renderRetiredHtml('/shop')!;
assert.ok(shopHtml.includes('<meta http-equiv="refresh" content="0; url=/nexus" />'), '/shop refreshes to /nexus immediately');
assert.ok(shopHtml.includes('<link rel="canonical" href="https://raj.ch/nexus" />') && shopHtml.includes('content="noindex, follow"'), '/shop is noindex with NEXUS canonical');
assert.ok(!shopHtml.includes('ld+json') && !shopHtml.includes('<script'), '/shop has no JSON-LD or scripts');
assert.equal(shopHtml.replace(/<head>[\s\S]*<\/head>/, '').replace(/<[^>]+>/g, '').trim(), 'RAJ NEXUS ansehen', '/shop body is only the link');
const officeHtml = renderRetiredHtml('/kabelloses-laden-buero-schweiz')!;
assert.equal(snapshot['/kabelloses-laden-buero-schweiz'], undefined, 'Retired office page has no crawler copy');
assert.ok(officeHtml.includes('content="0; url=/kabelloses-laden-firmen-schweiz"') && officeHtml.includes('<link rel="canonical" href="https://raj.ch/kabelloses-laden-firmen-schweiz" />') && officeHtml.includes('content="noindex, follow"') && !officeHtml.includes('<script'), 'Office page refreshes to the company page, noindex');
const shell = '<html><head><meta name="viewport" content="width=device-width"></head><body><noscript><div style="max-width:800px"></div></noscript></body></html>';
const internalLinks = (route: string) => [...renderRouteHtml(shell, refreshed[route]).matchAll(/<a href="(\/[^"]*)"/g)].map(m => m[1]);
for (const route of ['/', '/nexus', '/matrix', '/airpods-case', '/qi2-erklaert', '/blog']) {
  const links = internalLinks(route);
  for (const target of ['/nexus', '/matrix', '/airpods-case', '/blog', '/faq', '/qi2-erklaert', '/magsafe-ladestation-schweiz', '/vergleich', '/kabelloses-laden-firmen-schweiz', '/impressum']) assert.ok(links.includes(target), `${route} crawler HTML links to ${target}`);
  assert.ok(!links.includes('/kabelloses-laden-buero-schweiz') && !links.includes('/shop'), 'No links to retired pages');
}
assert.ok(internalLinks('/matrix').filter(l => l === '/airpods-case').length >= 3, 'MATRIX links to the AirPods Case in menu, footer and content');
for (const [route, h1] of Object.entries({'/nexus':'RAJ NEXUS: 3-in-1 Qi2.2 Ladestation für iPhone, Apple Watch und AirPods','/matrix':'RAJ MATRIX: MagSafe Carbon-Hülle für iPhone 17 Pro und 18 Pro','/airpods-case':'RAJ MATRIX Carbon-Hülle für AirPods 4 und 5','/3-in-1-ladestation-iphone-apple-watch-airpods':'3-in-1 Ladestation für iPhone, Apple Watch und AirPods: worauf es ankommt'})) {
  const html = renderRouteHtml(shell, refreshed[route]);
  assert.equal(html.match(/<h1>/g)?.length, 1, `${route} has exactly one H1`);
  assert.ok(html.includes(`<h1>${h1}</h1>`), `${route} descriptive H1`);
}
assert.ok(!/beste/i.test(JSON.stringify(snapshot['/3-in-1-ladestation-iphone-apple-watch-airpods'])), 'No superlative on the 3-in-1 guide');
const retiredClaims = /90 Minuten|ca\. 90|1,5 Stunden|5x schneller|LAUNCH IN|Menschen haben/i;
assert.ok(!retiredClaims.test(JSON.stringify(snapshot)), 'No retired charging-time or launch claims in crawler HTML');
assert.throws(()=>refreshSnapshotPrices(snapshot, {}), /price missing/, 'Publication cannot fall back to stale prices');
console.log('Product offer rules and live publication pricing passed (99.00 / 59.00 / 35.00)');