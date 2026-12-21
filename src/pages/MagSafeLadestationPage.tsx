import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Helmet } from "react-helmet-async";
import PremiumPageLayout from "@/components/PremiumPageLayout";
import { breadcrumbJsonLd } from "@/lib/schemas";

const PAGE_URL = "https://raj.ch/magsafe-ladestation-schweiz";
const TITLE = "MagSafe Ladestation & Ladegerät: Kaufberatung Schweiz | RAJ";
const DESCRIPTION = "MagSafe Ladestation kaufen: welches iPhone mit wie viel Watt lädt, welches Netzteil du brauchst und was Qi2 und Qi2.2 bedeuten. Ratgeber von RAJ.";
const HEADING = "MagSafe Ladestation für iPhone: worauf es beim Kauf ankommt";
const FAQ = [
  ["Lädt es auch durch die Hülle?", "Ja, durch dünne MagSafe-Hüllen. Dicke Hüllen, Kartenhalter und Metall unterbrechen das Laden."],
  ["Ist eine Qi2.2 Ladestation mit MagSafe kompatibel?", "Ja. Sie nutzt dieselbe magnetische Ausrichtung und hält iPhones ab iPhone 12 mit MagSafe. Das iPhone 16e hat kein MagSafe."],
  ["Wie bestelle ich bei RAJ in der Schweiz?", "Auf raj.ch mit TWINT, Karte oder Apple Pay. Der Versand mit der Post ist gratis und dauert 2 bis 3 Werktage. Du hast 30 Tage gratis Rückgabe."],
] as const;
const POWER_ROWS = [
  ["iPhone 18 Pro, 18 Pro Max, 17, 17 Pro, 17 Pro Max, 16 Plus, 16 Pro Max", "bis 25 W"],
  ["iPhone 16, 16 Pro", "22,5 W"],
  ["iPhone Air", "20 W"],
  ["iPhone 17e, iPhone 12 bis 15", "bis 15 W"],
  ["iPhone 12 mini, 13 mini", "bis 12 W"],
] as const;
const article = {
  "@context": "https://schema.org", "@type": "Article", headline: HEADING,
  description: DESCRIPTION, datePublished: "2026-05-03", dateModified: "2026-12-21",
  author: { "@type": "Organization", name: "RAJ" },
  publisher: { "@type": "Organization", name: "RAJ", url: "https://raj.ch" }, url: PAGE_URL,
  image: ["https://raj.ch/__l5e/assets-v1/97f0b3a9-fba5-4a82-b109-6c82e5582779/nexus-hero-v2-1200w.webp", "https://raj.ch/__l5e/assets-v1/cdddfd2f-1578-429b-ae0b-b80fb4355cd5/raj-nexus-share.jpg"],
};
const breadcrumb = breadcrumbJsonLd([
  { name: "Home", url: "https://raj.ch" }, { name: "Blog", url: "https://raj.ch/blog" },
  { name: "MagSafe Ladestation für iPhone", url: PAGE_URL },
]);
const headingClass = "text-2xl md:text-3xl font-light tracking-tight text-foreground mb-5";
const MagSafeLadestationPage = () => (
  <>
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(article)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      <script type="application/ld+json">{JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:FAQ.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))})}</script>
    </Helmet>
    <PremiumPageLayout title={TITLE} metaDescription={DESCRIPTION} canonical={PAGE_URL} eyebrow="Guide" heading={HEADING}
      intro={<p>Zuletzt aktualisiert: Dezember 2026. Dieser Ratgeber stammt von RAJ. Wir verkaufen selbst eine Ladestation, den RAJ NEXUS.</p>}>
      <div className="space-y-12 text-foreground/85 font-light leading-relaxed">
        <p>Eine MagSafe-kompatible Ladestation hält dein iPhone magnetisch in der richtigen Position und lädt es kabellos. Wie schnell das geht, hängt von drei Dingen ab: vom iPhone, vom Ladestandard und vom Netzteil.</p>
        <section><h2 className={headingClass}>MagSafe, Qi2 und Qi2.2 kurz erklärt</h2>
          <p>MagSafe ist das magnetische Ladesystem von Apple. Qi2 ist der offene Standard des Wireless Power Consortium mit derselben Idee: Magnete richten das iPhone aus. Qi2 lädt mit bis zu 15 W, Qi2.2 («Qi2 25W») mit bis zu 25 W. Achte bei einem MagSafe Ladegerät eines anderen Herstellers auf die Qi2- oder Qi2.2-Zertifizierung. Steht dort nur «magnetisch», frag nach.</p></section>
        <div className="h-px bg-border/60" />
        <section><h2 className={headingClass}>Welches iPhone lädt mit wie viel Watt?</h2>
          <p className="mb-4">Apple nennt für das eigene MagSafe Ladegerät diese Spitzenwerte (Stand 18. September 2026):</p>
          <table className="w-full text-left"><thead><tr><th scope="col" className="py-3 pr-4 font-medium">iPhone</th><th scope="col" className="py-3 font-medium">Spitzenleistung laut Apple</th></tr></thead>
            <tbody>{POWER_ROWS.map(([phone,power])=><tr key={phone} className="border-t border-border/60"><td className="py-3 pr-4">{phone}</td><td className="py-3">{power}</td></tr>)}</tbody></table>
          <p className="mt-4">Quelle: Apple Support, <a href="https://support.apple.com/en-us/105047" className="underline">https://support.apple.com/en-us/105047</a>. Das iPhone 16e hat kein MagSafe und lädt über normales Qi. Mit anderen Ladestationen können die Werte abweichen. Das iPhone senkt die Leistung, wenn es warm wird.</p></section>
        <div className="h-px bg-border/60" />
        <section><h2 className={headingClass}>Welches Netzteil brauchst du?</h2>
          <p>Für bis zu 25 W empfiehlt Apple ein USB-C Netzteil mit mindestens 30 W. Mit einem schwächeren Netzteil lädt das iPhone langsamer. Prüfe vor dem Kauf, ob ein Netzteil dabei ist.</p></section>
        <div className="h-px bg-border/60" />
        <section><h2 className={headingClass}>Einzelnes Ladegerät oder 3-in-1 Ladestation?</h2>
          <p>Lädst du nur das iPhone, reicht ein einzelnes MagSafe Ladegerät. Hast du auch eine Apple Watch und AirPods, ersetzt eine 3-in-1 Ladestation drei Kabel durch eines. Deine AirPods brauchen dafür ein Ladecase, das kabelloses Laden unterstützt.</p></section>
        <div className="h-px bg-border/60" />
        <section><h2 className={headingClass}>Der RAJ NEXUS im Überblick</h2>
          <p>Der RAJ NEXUS ist eine klappbare 3-in-1 Ladestation für iPhone, Apple Watch und AirPods. Er ist Qi2.2-zertifiziert und lädt das iPhone laut Herstellerangabe mit bis zu 25 W. Im Paket sind der RAJ NEXUS und ein USB-C Kabel, ein Netzteil ist nicht dabei. RAJ ist eine Schweizer Marke aus Weinfelden, mit 3 Jahren Garantie und Support auf Deutsch.</p>
          <div className="pt-4"><Link to="/nexus" className="inline-flex items-center gap-2 px-7 py-4 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium tracking-wide rounded-md">RAJ NEXUS ansehen<ArrowRight className="w-4 h-4" /></Link></div>
          <p className="mt-4"><Link to="/qi2-erklaert" className="underline">Qi2 und Qi2.2 im Detail</Link></p>
          <p><Link to="/vergleich" className="underline">3-in-1 Ladestationen im Vergleich</Link></p></section>
        <div className="h-px bg-border/60" />
        <section><h2 className={headingClass}>Häufige Fragen</h2>{FAQ.map(([q,a])=><div key={q} className="mb-5"><h3 className="font-medium text-foreground mb-2">{q}</h3><p>{a}</p></div>)}</section>
      </div>
    </PremiumPageLayout>
  </>
);
export default MagSafeLadestationPage;
