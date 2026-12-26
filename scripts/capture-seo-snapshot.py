"""
Captures the rendered SEO head + main text of every sitemap route from the
running dev server into src/content/prerender-snapshot.json.

The raj-prerender Vite plugin bakes this snapshot into per-route static HTML
so crawlers without JavaScript see each page's own title/H1/JSON-LD.

Re-run after changing page titles, descriptions, H1s or main copy:
    python3 scripts/capture-seo-snapshot.py
"""
import asyncio, json, re
from pathlib import Path
from playwright.async_api import async_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
BASE = "http://localhost:8080"
OUT = ROOT / "src/content/prerender-snapshot.json"

paths = re.findall(r"<loc>https://raj\.ch([^<]*)</loc>", (ROOT / "public/sitemap.xml").read_text())
paths = [p or "/" for p in dict.fromkeys(paths)]
# Non-sitemap routes that still need their own static head (duplicates / noindex pages).
paths += ["/dokumente", "/auto", "/launch", "/prelaunch"]
import sys
if len(sys.argv) > 1:
    paths = sys.argv[1:]  # explicit paths (may include non-sitemap duplicates)

PRODUCT_ROUTES = {'/nexus', '/matrix', '/airpods-case'}
PRICE_COPY_ROUTES = PRODUCT_ROUTES | {'/', '/launch', '/prelaunch', '/produkte'}

def price_free_snapshot(out):
    """Source captures are templates, never a cache of Shopify prices.

    The Vite publication hook fills Product offers from a fresh Shopify request.
    Keep monetary copy out of static metadata/FAQ/noscript to avoid contradictions.
    """
    money = re.compile(r'(?:ab\s+)?CHF\s*\d+(?:[.,]\d+)?(?:\.?)?[.–—-]*(?:\s*statt\s*(?:CHF\s*)?\d+(?:[.,]\d+)?[.–—-]*)?')
    def clean(value):
        if isinstance(value, str):
            return money.sub('aktuellem Preis im Shop', value)
        if isinstance(value, list):
            return [clean(v) for v in value]
        if isinstance(value, dict):
            return {k: clean(v) for k, v in value.items()}
        return value
    for route, snap in out.items():
        faq_token = {'/nexus': '{{NEXUS_FAQ_PRICE}}', '/matrix': '{{MATRIX_FAQ_PRICE}}'}.get(route)
        faq_money = re.compile(r'CHF\s*\d+(?:[.,]\d+)?(?:\.–|[–—-])?')
        def faq_clean(value):
            if isinstance(value, str):
                # Only FAQ monetary answers, not product prices or metadata.
                return faq_money.sub(faq_token, value) if faq_token and re.search(r'\b(?:kostet|kosten)\b', value) else value
            if isinstance(value, list): return [faq_clean(v) for v in value]
            if isinstance(value, dict): return {k: faq_clean(v) for k, v in value.items()}
            return value

        for key in ('description', 'ogDescription', 'twitterDescription'):
            if route in PRICE_COPY_ROUTES and snap.get(key):
                # Do not retain a price sentence in the static fallback metadata.
                snap[key] = re.sub(r'\s*(?:Jetzt\s+)?(?:ab\s+)?CHF\s*\d+(?:[.,]\d+)?[.–—-]*[,\s]*', ' ', snap[key]).strip()
        if route in PRICE_COPY_ROUTES:
            # Monetary paragraphs belong to live React, not the crawler template.
            snap['blocks'] = [faq_clean(b) for b in snap['blocks'] if (not money.search(b['text']) or (faq_token and re.search(r'\b(?:kostet|kosten)\b', b['text']))) and not b['text'].upper().startswith('BLACK WEEK')]
        if route in PRICE_COPY_ROUTES:
            # Link labels keep their target but never a stored price.
            for item in snap.get('links', []):
                item['text'] = money.sub('', item['text']).strip(' ·–—-|')
            snap['links'] = [item for item in snap.get('links', []) if item['text']]
        schemas = []
        for raw in snap['jsonLd']:
            schema = json.loads(raw)
            if schema.get('@type') == 'Product':
                offer = schema.get('offers', {})
                product_url = schema.get('url') or (offer.get('url', '') if isinstance(offer, dict) else '')
                if any(product_url.rstrip('/').endswith(p) for p in PRODUCT_ROUTES):
                    for key in ('price', 'priceSpecification', 'priceValidUntil'):
                        offer.pop(key, None)
            if route in PRICE_COPY_ROUTES:
                schema = faq_clean(schema) if faq_token and schema.get('@type') == 'FAQPage' else clean(schema)
            schemas.append(json.dumps(schema, ensure_ascii=False, separators=(',', ':')))
        snap['jsonLd'] = schemas
    return out

EXTRACT = r"""(path) => {
  const m = (sel, attr='content') => document.head.querySelector(sel)?.getAttribute(attr) || null;
  const ld = [...document.head.querySelectorAll('script[type="application/ld+json"][data-rh]')]
    .map(s => s.textContent).filter(Boolean);
  const root = document.querySelector('main') || document.getElementById('root');
  const comparison = path === '/vergleich';
  const captureTable = comparison || path === '/magsafe-ladestation-schweiz';
  const reviewAverage = path === '/matrix' ? ', #bewertungen .mx-review-summary strong' : '';
  const faqAnswers = new Map(comparison ? ld.flatMap(raw => {
    const schema = JSON.parse(raw);
    return schema['@type'] === 'FAQPage' ? schema.mainEntity.map(q => [q.name, q.acceptedAnswer.text]) : [];
  }) : []);
  const skip = el => el.closest('header, footer, nav, [aria-hidden="true"], #matrix-shell, script, style, noscript');
  const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Internal links become site-relative paths; same-page anchors and mailto stay plain text.
  const linkHref = a => {
    const raw = a.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || /^(mailto|tel|javascript):/i.test(raw)) return null;
    const url = new URL(raw, location.href);
    if (url.origin === location.origin || /^(www\.)?raj\.ch$/.test(url.hostname)) {
      if (url.pathname === location.pathname && url.hash) return null;
      return url.pathname + url.hash;
    }
    return /^https?:$/.test(url.protocol) ? url.href : null;
  };
  const withLinks = node => {
    if (node.nodeType === 3) return escHtml(node.textContent);
    if (node.nodeType !== 1) return '';
    if (node.tagName === 'BR') return ' ';
    if (node.matches('[aria-hidden="true"], script, style, svg')) return '';
    const inner = [...node.childNodes].map(withLinks).join('');
    const href = node.tagName === 'A' && inner.trim() ? linkHref(node) : null;
    return href ? '<a href="' + escHtml(href) + '">' + inner.trim() + '</a>' : inner;
  };
  const BLOCKS = 'h1, h2, h3, p, li, summary';
  const blocks = []; let len = 0;
  for (const el of root.querySelectorAll('h1, h2, h3, p, li, details > summary' + reviewAverage + (captureTable ? ', table' : ''))) {
    if (skip(el)) continue;
    if (captureTable && el.tagName === 'TABLE') {
      const headers = [...el.querySelectorAll('thead th')].map(cell => cell.textContent.replace(/\s+/g, ' ').trim());
      blocks.push({ tag: 'p', text: headers.join(' | ') });
      for (const row of el.querySelectorAll('tbody tr')) {
        const cells = [...row.querySelectorAll('td')].map(cell => cell.textContent.replace(/\s+/g, ' ').trim());
        blocks.push({ tag: 'p', text: cells[0] + ': ' + cells.slice(1).map((value, i) => headers[i + 1] + ': ' + value).join(' | ') });
      }
      continue;
    }
    const t = (el.closest('details') ? el.textContent : el.innerText || '').replace(/\s+/g, ' ').trim();
    if (!t || t.length < 2) continue;
    if (blocks.length && blocks[blocks.length-1].text === t) continue;
    const block = { tag: el.tagName === 'SUMMARY' ? 'h3' : el.tagName.toLowerCase(), text: t };
    if (!el.closest('details') && el.querySelector('a[href]')) {
      const html = withLinks(el).replace(/\s+/g, ' ').trim();
      if (html.includes('<a href=')) block.html = html;
    }
    blocks.push(block);
    const answer = faqAnswers.get(t);
    if (answer) blocks.push({ tag: 'p', text: answer });
    len += t.length; if (len > 12000) break;
  }
  // Cards and buttons: links outside the captured text blocks.
  const links = []; const seenLinks = new Set();
  for (const a of root.querySelectorAll('a[href]')) {
    if (skip(a) || a.closest(BLOCKS)) continue;
    const href = linkHref(a);
    if (!href || !href.startsWith('/')) continue;
    // Text nodes joined with spaces (cards stack label lines); loading dots and counters are not labels.
    const parts = []; const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const part = walker.currentNode.textContent.replace(/\s+/g, ' ').trim();
      if (part && !/^\d+\s*%$/.test(part) && !walker.currentNode.parentElement.closest('[aria-hidden="true"], svg')) parts.push(part);
    }
    const text = (parts.join(' ').replace(/…/g, '').replace(/[\s·–—→›|]+$/, '').replace(/\s+/g, ' ').trim() || a.getAttribute('aria-label') || a.querySelector('img[alt]')?.getAttribute('alt') || '').trim();
    if (!text || seenLinks.has(href + '|' + text)) continue;
    seenLinks.add(href + '|' + text);
    links.push({ href, text: text.slice(0, 160) });
  }
  const h1 = [...document.querySelectorAll('h1')].map(h => (h.innerText||'').replace(/\s+/g,' ').trim()).find(Boolean) || null;
  return {
    title: document.title,
    description: m('meta[name="description"]'),
    robots: m('meta[name="robots"]'),
    canonical: m('link[rel="canonical"]', 'href'),
    ogTitle: m('meta[property="og:title"]'),
    ogDescription: m('meta[property="og:description"]'),
    ogUrl: m('meta[property="og:url"]'),
    ogImage: m('meta[property="og:image"]'),
    ogImageWidth: m('meta[property="og:image:width"]'),
    ogImageHeight: m('meta[property="og:image:height"]'),
    ogImageType: m('meta[property="og:image:type"]'),
    ogImageAlt: m('meta[property="og:image:alt"]'),
    ogType: m('meta[property="og:type"]'),
    twitterTitle: m('meta[name="twitter:title"]'),
    twitterDescription: m('meta[name="twitter:description"]'),
    twitterImage: m('meta[name="twitter:image"]'),
    h1, jsonLd: ld, blocks, links,
  };
}"""

async def main():
    out = json.loads(OUT.read_text()) if OUT.exists() else {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width": 1280, "height": 1800})
        for path in paths:
            page = await ctx.new_page()
            await page.goto(BASE + path, wait_until="domcontentloaded", timeout=60000)
            await expect(page.get_by_role("heading", level=1)).to_be_visible(timeout=15000)
            await expect(page.locator('link[rel="canonical"][data-rh]')).to_have_attribute("href", re.compile(r"^https://raj\.ch/"))
            if path in PRODUCT_ROUTES:
                # Never capture a half-loaded Product; fail instead of saving bad SEO.
                await page.wait_for_function("""() => [...document.head.querySelectorAll('script[type="application/ld+json"][data-rh]')].some(s => {
                  const schema = JSON.parse(s.textContent);
                  return schema['@type'] === 'Product' && /^\\d+\\.\\d{2}$/.test(schema.offers?.price);
                })""", timeout=30000)
            if path == '/matrix':
                # Reviews use the same approved query as NEXUS; wait until the
                # real MATRIX reviews and their summary have rendered.
                await expect(page.locator('#bewertungen .mx-review-summary')).to_be_visible(timeout=30000)
                count_text = await page.locator('#bewertungen .mx-review-summary p').inner_text()
                review_count = int(re.search(r'\d+', count_text).group())
                if review_count > 3:
                    await page.get_by_role('button', name=re.compile(r'^Alle \d+ Bewertungen anzeigen$')).click()
                await expect(page.locator('#bewertungen .mx-review')).to_have_count(review_count, timeout=15000)
            data = await page.evaluate(EXTRACT, path)
            out[path] = data
            print(path, "|", data["title"], "|", data["canonical"], "|", data["h1"])
            await page.close()
        await b.close()
    for retired in ('/shop', '/kabelloses-laden-buero-schweiz'):
        out.pop(retired, None)
    selected = {path: out[path] for path in paths}
    out.update(price_free_snapshot(selected))
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print("wrote", len(out), "routes")

asyncio.run(main())
