import { useState, useRef, useEffect } from "react";
import { useBlackWeekCatalog } from "@/hooks/useBlackWeekCatalog";
import { amount, fillPrices } from "@/lib/livePrice";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { Plus, Minus } from "lucide-react";
import PremiumPageLayout from "@/components/PremiumPageLayout";

const faqData = [
  { question: "Was ist der RAJ NEXUS?", answer: "Der RAJ NEXUS ist ein 3-in-1 Wireless Charger der gleichzeitig ein iPhone, eine Apple Watch und AirPods kabellos lädt. Er ist Qi2.2-zertifiziert und stammt von der RAJ GmbH aus Weinfelden TG." },
  { question: "Was kostet der RAJ NEXUS in der Schweiz?", answer: "Der RAJ NEXUS kostet {{NEXUS}}. Im Paket sind NEXUS und USB-C Kabel, ohne Netzteil. Für volle Leistung brauchst du ein USB-C Netzteil mit mindestens 30 W." },
  { question: "Was ist der Unterschied zwischen Qi2 und Qi2.2?", answer: "Qi2.2 ist die Weiterentwicklung von Qi2 mit verbesserter Energieeffizienz, besserem Wärmemanagement und strengeren Sicherheitsprüfungen. Qi2 lädt iPhones mit bis zu 15 W, Qi2.2 mit bis zu 25 W – ab iPhone 16 mit iOS 26." },
  { question: "Wie schnell lädt der RAJ NEXUS mein iPhone?", answer: "Der RAJ NEXUS lädt laut Herstellerangabe mit bis zu 25 W. Wie viel dein iPhone nutzt, hängt vom Modell ab: Die Pro-Modelle ab iPhone 17 nehmen laut Apple bis zu 25 W auf, iPhone 16 und 16 Pro bis zu 22,5 W, das iPhone Air bis zu 20 W. Wie schnell es lädt, hängt zudem vom Netzteil, von der Temperatur und vom Akkustand ab. Du brauchst ein USB-C Netzteil mit mindestens 30 W." },
  { question: "Was ist Qi2 und was unterscheidet es von normalem Wireless Charging?", answer: "Das ursprüngliche Qi2 (Qi v2.0) ist ein Standard für kabelloses Laden mit Magnetausrichtung und bis zu 15 W Ladeleistung. Qi2.2 – offiziell «Qi2 25W» genannt – unterstützt bis zu 25 W bei kompatiblen Geräten." },
  { question: "Welche Geräte sind mit dem RAJ NEXUS kompatibel?", answer: "Der RAJ NEXUS ist kompatibel mit allen Qi2-zertifizierten Geräten — darunter iPhone 13 bis iPhone 17 sowie Android-Geräte mit Qi2-Unterstützung. Ältere Qi-Geräte werden ebenfalls unterstützt." },
  { question: "Kann ich mein Android-Gerät laden?", answer: "Ja. Alle Geräte mit Qi oder Qi2 funktionieren mit dem RAJ NEXUS. Die Ladegeschwindigkeit richtet sich nach den Spezifikationen deines Geräts." },
  { question: "Kann ich mein Samsung Mobile Phone laden?", answer: "Ja. Für optimale Ladeperformance und präzise Magnetausrichtung empfehlen wir eine kompatible magnetische Schutzhülle. Ohne magnetische Hülle ist das Laden möglich, jedoch mit eingeschränkter Effizienz." },
  { question: "Funktioniert der RAJ NEXUS mit einer Schutzhülle?", answer: "Ja — für das beste Ladeerlebnis empfehlen wir eine Qi2-kompatible Schutzhülle. Schlanke, nicht-metallische Hüllen funktionieren ebenfalls. Metallhüllen oder Hüllen mit Kreditkarten können die Ladefunktion beeinträchtigen." },
  { question: "Kann ich mehrere Geräte gleichzeitig laden?", answer: "Ja. Der RAJ NEXUS 3-in-1 lädt Smartphone, Smartwatch und kabellose Kopfhörer gleichzeitig — perfekt für den modernen Alltag." },
  { question: "Ist der RAJ NEXUS zertifiziert?", answer: "Ja. Der RAJ NEXUS trägt sowohl die CE-Zertifizierung als auch die WPC-Zertifizierung (Wireless Power Consortium) und erfüllt höchste Sicherheits- und Qualitätsstandards." },
  { question: "Welches Netzteil wird benötigt?", answer: "Für maximale Leistung empfehlen wir ein USB-C Netzteil mit mindestens 30 Watt. Das Netzteil ist nicht im Lieferumfang enthalten." },
  { question: "Wird RAJ in Zukunft weitere Produkte bringen?", answer: "Ja. RAJ steht für kontinuierliche Innovation im Bereich Premium Wireless Charging. Weitere Produkte sind bereits in Entwicklung — bleib über unseren Newsletter auf dem Laufenden und sei der Erste, der von neuen Launches erfährt." },
  
  { question: "Warum ist Qi2.2 besser als normales MagSafe?", answer: "MagSafe lädt iPhones mit bis zu 15W. Qi2.2 unterstützt bis zu 25W bei kompatiblen Geräten und bietet verbessertes Wärmemanagement — das Gerät bleibt kühler beim Laden. Zudem ist Qi2.2 ein offener Standard, der von allen WPC-Mitgliedern genutzt werden kann." },
  { question: "Wie unterscheidet sich der RAJ NEXUS von Belkin und Anker?", answer: "RAJ NEXUS ist Qi2.2-zertifiziert, Belkin und Anker setzen noch auf Qi2. Zudem bietet RAJ Support auf Deutsch direkt aus dem Thurgau. Der RAJ NEXUS kostet {{NEXUS}} — günstiger als Belkin (ab CHF 109) und Anker (ab CHF 129)." },
  { question: "Welches Netzteil empfiehlt RAJ für optimales Laden?", answer: "Wir empfehlen ein USB-C Netzteil mit mindestens 30W Power Delivery (PD). Ein 20W iPhone-Netzteil reicht für das iPhone allein, ist aber bei gleichzeitigem Laden aller drei Geräte nicht optimal." },
  { question: "Was bedeutet CE-Zertifizierung?", answer: "CE steht für Conformité Européenne und bestätigt, dass das Produkt alle europäischen Sicherheits- und Qualitätsstandards erfüllt. Der RAJ NEXUS ist CE-zertifiziert und entspricht allen geltenden EU- und Schweizer Normen." },
  { question: "Ist kabelloses Laden sicher für den Akku?", answer: "Ja. Moderne Qi2.2-Charger kommunizieren aktiv mit dem iPhone und passen die Ladeleistung automatisch an — das schont den Akku. Der RAJ NEXUS verfügt zudem über integrierten Überhitzungsschutz." },
  { question: "Unterstützt der RAJ NEXUS den iOS StandBy Modus?", answer: "Ja. Wenn du dein iPhone im Querformat auf den RAJ NEXUS legst, aktiviert sich automatisch der iOS StandBy Modus — mit Uhrzeit, Widgets oder Fotos auf dem Bildschirm." },
  { question: "Kann ich den RAJ NEXUS für mein Unternehmen bestellen?", answer: "Ja. Für Teams und Unternehmen bieten wir Mengenpreise an. Schreib uns direkt an founder@raj.ch — wir antworten innerhalb von 24 Stunden auf Deutsch." },
  { question: "Wohin wird der RAJ NEXUS geliefert?", answer: "Aktuell liefern wir innerhalb der Schweiz. Internationaler Versand ist für spätere Produktlinien geplant." },
  { question: "Wie lange ist die Garantie?", answer: "Der RAJ NEXUS kommt mit 3 Jahren Garantie gemäss Schweizer Recht. Bei Fragen oder Defekten: founder@raj.ch." },
];

const buildFaqJsonLd = (faqData: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqData.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
});

const FAQItem = ({ item, isOpen, onToggle, index }: {
  item: typeof faqData[0]; isOpen: boolean; onToggle: () => void; index: number;
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => { if (contentRef.current) setHeight(contentRef.current.scrollHeight); }, [isOpen]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
      className="border-b border-border/60"
    >
      <button onClick={onToggle} className="w-full flex items-start justify-between gap-6 py-6 text-left group">
        <span className="text-base md:text-lg font-light text-foreground leading-snug group-hover:text-primary transition-colors">
          {item.question}
        </span>
        <span className="flex-shrink-0 mt-1 text-muted-foreground group-hover:text-primary transition-colors">
          {isOpen ? <Minus className="w-5 h-5" strokeWidth={1.25} /> : <Plus className="w-5 h-5" strokeWidth={1.25} />}
        </span>
      </button>
      <div
        style={{ height: isOpen ? height : 0 }}
        className="overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        <div ref={contentRef} className="pb-6 pr-10">
          <p className="text-muted-foreground leading-relaxed font-light">{item.answer}</p>
        </div>
      </div>
    </motion.div>
  );
};

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { nexus } = useBlackWeekCatalog();
  const liveFaq = faqData.map(f => ({ ...f, answer: fillPrices(f.answer, { NEXUS: amount(nexus?.price) }) }));

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(buildFaqJsonLd(liveFaq))}</script>
      </Helmet>
    <PremiumPageLayout
      title="FAQ – RAJ | Häufig gestellte Fragen"
      metaDescription="Häufig gestellte Fragen zu RAJ Wireless Charging Produkten. Alles über Qi2, Kompatibilität, Ladegeschwindigkeit und mehr."
      canonical="https://raj.ch/faq"
      eyebrow="Hilfe"
      heading="Häufige Fragen."
      intro="Antworten auf alles rund um RAJ und unsere Produkte."
    >
      <div>
        {liveFaq.map((item, index) => (
          <FAQItem
            key={index}
            item={item}
            isOpen={openIndex === index}
            onToggle={() => setOpenIndex(prev => prev === index ? null : index)}
            index={index}
          />
        ))}
      </div>
    </PremiumPageLayout>
    </>
  );
};

export default FAQPage;
