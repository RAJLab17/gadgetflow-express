// Shared JSON-LD schema builders for use via react-helmet-async <Helmet>.
// Keep page-specific schemas page-local; reusable building blocks live here.

export const ORG = { "@type": "Organization", name: "RAJ" } as const;
export const PUBLISHER = {
  "@type": "Organization",
  name: "RAJ",
  url: "https://raj.ch",
} as const;

export const PRODUCT_NEXUS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "RAJ NEXUS 3-in-1 Wireless Charger",
  description:
    "Premium 3-in-1 wireless charging station for iPhone, Apple Watch, and AirPods. Qi2.2 certified with up to 25W fast charging. Foldable, adjustable design.",
  image: ["https://raj.ch/__l5e/assets-v1/97f0b3a9-fba5-4a82-b109-6c82e5582779/nexus-hero-v2-1200w.webp", "https://raj.ch/__l5e/assets-v1/cdddfd2f-1578-429b-ae0b-b80fb4355cd5/raj-nexus-share.jpg"],
  brand: { "@type": "Brand", name: "RAJ" },
  manufacturer: {
    "@type": "Organization",
    name: "RAJ GmbH",
    url: "https://raj.ch",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Weinfelden",
      addressRegion: "Thurgau",
      postalCode: "8570",
      addressCountry: "CH",
    },
  },
  sku: "RAJ-NEXUS-001",
  category: "Electronics > Chargers > Wireless Chargers",
  material: "Premium aluminum and silicone",
  color: "Black / Gold",
  weight: { "@type": "QuantitativeValue", value: "200", unitCode: "GRM" },
  additionalProperty: [
    { "@type": "PropertyValue", name: "Certification", value: "Qi2.2 Certified" },
    { "@type": "PropertyValue", name: "CE Certified", value: "Yes" },
    {
      "@type": "PropertyValue",
      name: "Charging Speed",
      value: "Up to 25W for iPhone 16 and newer with iOS 26 (15W for older models), 5W (Apple Watch), 5W (AirPods)",
    },
    {
      "@type": "PropertyValue",
      name: "Compatibility",
      value: "iPhone 12/13/14/15/16/17 Series, Apple Watch Series 1-10, AirPods Pro/3/4",
    },
    { "@type": "PropertyValue", name: "Design", value: "Foldable, adjustable angle" },
    { "@type": "PropertyValue", name: "Country of Brand", value: "Switzerland" },
  ],
  offers: {
    "@type": "Offer",
    url: "https://raj.ch/nexus",
    priceCurrency: "CHF",
    validFrom: "2026-01-01",
    availability: "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@type": "Organization", name: "RAJ GmbH" },

    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "CH",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 30,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: "https://schema.org/FreeReturn",
    },
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "CHF" },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "CH" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "d" },
        transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 3, unitCode: "d" },
      },
    },
  },
};

export const FAQ_NEXUS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Was ist der RAJ NEXUS?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Der RAJ NEXUS ist ein 3-in-1 Wireless Charger der gleichzeitig ein iPhone, eine Apple Watch und AirPods kabellos lädt. Er ist Qi2.2-zertifiziert und stammt von der RAJ GmbH aus Weinfelden TG.",
      },
    },
    {
      "@type": "Question",
      name: "Was kostet der RAJ NEXUS in der Schweiz?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Den aktuellen Preis des RAJ NEXUS findest du auf raj.ch/nexus. Im Paket sind NEXUS und USB-C Kabel, ohne Netzteil.",
      },
    },

    {
      "@type": "Question",
      name: "Was ist der Unterschied zwischen Qi2 und Qi2.2?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Qi2.2 ist die Weiterentwicklung von Qi2 mit verbesserter Energieeffizienz, besserem Wärmemanagement und strengeren Sicherheitsprüfungen. Qi2 lädt iPhones mit bis zu 15 W, Qi2.2 mit bis zu 25 W – ab iPhone 16 mit iOS 26.",
      },
    },
    {
      "@type": "Question",
      name: "Ist der RAJ NEXUS mit meinem iPhone kompatibel?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Der RAJ NEXUS ist kompatibel mit allen iPhones von iPhone 12 bis iPhone 18, einschliesslich iPhone 13, 14, 15, 16, 17 und 18 Serie. Auch Apple Watch Series 1-10 und AirPods Pro/3/4 mit kabellosem Ladecase werden unterstützt.",
      },
    },
    {
      "@type": "Question",
      name: "Wo kann ich den RAJ NEXUS kaufen?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Der RAJ NEXUS ist ausschliesslich über raj.ch erhältlich – direkt von RAJ, ohne Zwischenhändler. Versand innerhalb der Schweiz.",
      },
    },
    {
      "@type": "Question",
      name: "Wie schnell lädt der RAJ NEXUS mein iPhone?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Der RAJ NEXUS lädt laut Herstellerangabe mit bis zu 25 W. Wie viel dein iPhone nutzt, hängt vom Modell ab: Die Pro-Modelle ab iPhone 17 nehmen laut Apple bis zu 25 W auf, iPhone 16 und 16 Pro bis zu 22,5 W, das iPhone Air bis zu 20 W. iPhones ab iPhone 12 mit MagSafe laden ebenfalls, aber je nach Modell langsamer. Du brauchst ein USB-C Netzteil mit mindestens 30 W.",
      },
    },
  ],
};

/** Build a BreadcrumbList JSON-LD for any page. */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** Build an Article JSON-LD for blog/article pages. */
export function articleJsonLd(opts: {
  headline: string;
  url: string;
  datePublished?: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    datePublished: opts.datePublished ?? "2026-05-02",
    dateModified: opts.dateModified ?? "2026-05-02",
    author: ORG,
    publisher: PUBLISHER,
    url: opts.url,
  };
}

/** Generic Product JSON-LD builder (for non-NEXUS catalogue items). */
export function productJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  image?: string;
  sku?: string;
  category?: string;
  price?: string;
  priceCurrency?: string;
  availability?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: opts.name,
    description: opts.description,
    image: opts.image ?? "https://raj.ch/og-image.webp",
    brand: { "@type": "Brand", name: "RAJ" },
    manufacturer: PUBLISHER,
    sku: opts.sku,
    category: opts.category ?? "Electronics > Chargers",
    offers: {
      "@type": "Offer",
      url: opts.url,
      priceCurrency: opts.priceCurrency ?? "CHF",
      price: opts.price,
      availability: opts.availability ?? "https://schema.org/PreOrder",
      itemCondition: "https://schema.org/NewCondition",
      seller: PUBLISHER,
    },
  };
}

/** WebPage JSON-LD for legal / informational pages. */
export function webPageJsonLd(opts: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    isPartOf: { "@type": "WebSite", name: "RAJ", url: "https://raj.ch" },
    publisher: PUBLISHER,
    inLanguage: "de-CH",
  };
}
