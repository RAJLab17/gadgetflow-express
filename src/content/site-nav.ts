/**
 * Single source for menu, footer and «Mehr erfahren» links.
 * Used by Header/Footer in the browser and by scripts/prerender.ts for the
 * crawler HTML, so both always carry the same internal links.
 */
export interface NavLink {
  label: string;
  href: string;
}

export const PRODUCT_LINKS: NavLink[] = [
  { label: "RAJ NEXUS", href: "/nexus" },
  { label: "RAJ MATRIX", href: "/matrix" },
  { label: "MATRIX AirPods Case", href: "/airpods-case" },
  { label: "RAJ APEX", href: "/apex" },
];

/** German menu labels for the crawler HTML (the browser menu is translated). */
export const HEADER_LINKS: NavLink[] = [
  { label: "RAJ", href: "/" },
  { label: "Produkt", href: "/produkte" },
  ...PRODUCT_LINKS,
  { label: "Ecosystem", href: "/#ecosystem" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
  { label: "Über uns", href: "/about" },
  { label: "Kontakt", href: "/kontakt" },
];

export const GUIDE_LINKS: NavLink[] = [
  { label: "Qi2 und Qi2.2 erklärt", href: "/qi2-erklaert" },
  { label: "MagSafe Ladestation: Kaufberatung", href: "/magsafe-ladestation-schweiz" },
  { label: "3-in-1 Ladestation für iPhone, Apple Watch und AirPods", href: "/3-in-1-ladestation-iphone-apple-watch-airpods" },
  { label: "iPhone StandBy und Ladestation", href: "/iphone-standby-ladestation-schweiz" },
  { label: "3-in-1 Ladestationen im Vergleich", href: "/vergleich" },
  { label: "Passt eine iPhone 17 Pro Hülle aufs 18 Pro?", href: "/blog/iphone-17-pro-huelle-iphone-18-pro" },
  { label: "Kabelloses Laden für Firmen", href: "/kabelloses-laden-firmen-schweiz" },
  { label: "Alle Artikel", href: "/blog" },
];

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: "Navigation",
    links: [
      { label: "RAJ NEXUS", href: "/nexus" },
      { label: "RAJ MATRIX", href: "/matrix" },
      { label: "MATRIX AirPods Case", href: "/airpods-case" },
      { label: "RAJ APEX", href: "/apex" },
      { label: "Alle Produkte", href: "/produkte" },
      { label: "Für Firmen", href: "/kabelloses-laden-firmen-schweiz" },
      { label: "Über uns", href: "/about" },
    ],
  },
  { title: "Ratgeber", links: GUIDE_LINKS },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Versand & Rückgabe", href: "/versand" },
      { label: "Kontakt", href: "/kontakt" },
      { label: "Manuals & Downloads", href: "/manuals" },
      { label: "Bewertungen", href: "/reviews" },
    ],
  },
  {
    title: "Dokumente & Rechtliches",
    links: [
      { label: "Produktdokumentation", href: "/manuals" },
      { label: "Datenschutz", href: "/datenschutz" },
      { label: "AGB", href: "/agb" },
      { label: "Impressum", href: "/impressum" },
    ],
  },
];

const guide = (href: string): NavLink => GUIDE_LINKS.find((l) => l.href === href)!;
const NEXUS: NavLink = { label: "RAJ NEXUS: 3-in-1 Ladestation", href: "/nexus" };
const MATRIX: NavLink = { label: "RAJ MATRIX: MagSafe Carbon-Hülle", href: "/matrix" };
const AIRPODS: NavLink = { label: "MATRIX AirPods Case", href: "/airpods-case" };

/** «Mehr erfahren»: three text links per page, never the page itself. */
export const MORE_LINKS: Record<string, NavLink[]> = {
  "/nexus": [guide("/qi2-erklaert"), guide("/magsafe-ladestation-schweiz"), guide("/vergleich")],
  "/matrix": [guide("/blog/iphone-17-pro-huelle-iphone-18-pro"), AIRPODS, NEXUS],
  "/airpods-case": [MATRIX, NEXUS, guide("/3-in-1-ladestation-iphone-apple-watch-airpods")],
  "/qi2-erklaert": [NEXUS, guide("/magsafe-ladestation-schweiz"), guide("/vergleich")],
  "/magsafe-ladestation-schweiz": [NEXUS, guide("/qi2-erklaert"), guide("/3-in-1-ladestation-iphone-apple-watch-airpods")],
  "/3-in-1-ladestation-iphone-apple-watch-airpods": [NEXUS, guide("/vergleich"), guide("/iphone-standby-ladestation-schweiz")],
  "/iphone-standby-ladestation-schweiz": [NEXUS, guide("/3-in-1-ladestation-iphone-apple-watch-airpods"), guide("/magsafe-ladestation-schweiz")],
  "/vergleich": [NEXUS, guide("/qi2-erklaert"), guide("/3-in-1-ladestation-iphone-apple-watch-airpods")],
  "/blog/iphone-17-pro-huelle-iphone-18-pro": [NEXUS, guide("/magsafe-ladestation-schweiz"), guide("/qi2-erklaert")],
  "/kabelloses-laden-firmen-schweiz": [NEXUS, guide("/3-in-1-ladestation-iphone-apple-watch-airpods"), guide("/vergleich")],
};
