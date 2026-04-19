export type Locale = "en" | "ar";

export const DICTIONARY = {
  en: {
    nav: {
      home: "Home",
      services: "Services",
      caseStudies: "Case Studies",
      about: "About",
      contact: "Contact",
      getQuote: "Get a Quote",
    },
    hero: {
      kicker: "Industrial sourcing · China → Gulf",
      titlePart1: "AAC lines that actually run at",
      titlePart2: "45°C",
      titleTail: ".",
      description:
        "Custom AAC production lines and industrial machinery sourced from China and re-engineered for Gulf operating conditions. No thermal trips in August. No hidden derating. No drama at the port.",
      primaryCta: "Request a quote",
      secondaryCta: "See case studies",
    },
    stats: {
      vetted: "Chinese suppliers vetted",
      focus: "AAC sourcing focus",
      ambient: "Ambient-rated delivery",
      output: "Typical output gain, Gulf-adapted",
    },
    valueProps: {
      kicker: "Why Wasco",
      title: "Re-engineered, not re-sold.",
      body: "Most sourcing companies forward the supplier's catalog spec to the buyer verbatim. That works fine for standard Chinese conditions. Gulf operation is not that. We re-engineer the electrical, cooling, and hydraulic systems before shipping — not after the first thermal trip.",
      cards: [
        {
          title: "Gulf-adapted engineering",
          body: "IP55 electrical cabinets. Over-specced VFDs. Chilled-water post-cycle loops. Set up for 45°C ambient from day one.",
        },
        {
          title: "Supplier verification",
          body: "Every factory we work with is inspected in person — factory photos, registration documents, and live video calls before any payment leaves.",
        },
        {
          title: "Door-to-port logistics",
          body: "We handle the whole chain: supplier → warehouse → sea or air freight → port of destination. You receive clean paperwork and a tracking link per shipment.",
        },
      ],
    },
    cases: {
      kicker: "Evidence",
      title: "Selected deployments",
      all: "All case studies",
      read: "Read full case",
    },
    services: {
      kicker: "What we do",
      title: "The sourcing stack, end to end",
      items: [
        "Line specification & supplier shortlist",
        "Factory inspection & risk screening",
        "Gulf-climate engineering modifications",
        "Purchase, escrow, and freight consolidation",
        "Packing list, commercial invoice, certificates",
        "Sea or air freight to port of destination",
        "Client tracking link per shipment",
        "Installation support & spare parts",
      ],
      full: "Full service breakdown",
    },
    cta: {
      title: "Planning your next AAC line?",
      body: "Tell us your target capacity, destination, and timeline. We'll come back with a feasibility note and a short supplier shortlist.",
      button: "Start a quote",
    },
    footer: {
      company: "Company",
      engage: "Engage",
      reach: "Reach us",
      rights: "All rights reserved",
      tagline:
        "Custom AAC production lines and industrial machinery, sourced from China, engineered for the Gulf.",
    },
  },
  ar: {
    nav: {
      home: "الرئيسية",
      services: "الخدمات",
      caseStudies: "دراسات الحالة",
      about: "من نحن",
      contact: "تواصل معنا",
      getQuote: "اطلب عرض سعر",
    },
    hero: {
      kicker: "استيراد صناعي · الصين إلى الخليج",
      titlePart1: "خطوط AAC تعمل فعلياً على",
      titlePart2: "45°م",
      titleTail: ".",
      description:
        "خطوط انتاج AAC ومعدات صناعية مخصصة، من الصين، مُعاد هندستها لظروف الخليج. بدون توقفات حرارية في أغسطس. بدون هبوط خفي في الأداء. بدون مفاجآت في الميناء.",
      primaryCta: "اطلب عرض سعر",
      secondaryCta: "شاهد دراسات الحالة",
    },
    stats: {
      vetted: "مورد صيني مدروس",
      focus: "سنوات في سورسنج AAC",
      ambient: "درجة حرارة التشغيل المعتمدة",
      output: "زيادة الانتاج بالتكييف الخليجي",
    },
    valueProps: {
      kicker: "لماذا Wasco",
      title: "إعادة هندسة، لا مجرد إعادة بيع.",
      body: "أغلب شركات السورسنج تمرر مواصفات المورد كما هي للعميل. هذا يعمل في ظروف الصين القياسية، لكن ليس في ظروف الخليج. نحن نعيد هندسة النظام الكهربائي والتبريد والهيدروليك قبل الشحن — لا بعد أول توقف حراري.",
      cards: [
        {
          title: "هندسة مُكيّفة للخليج",
          body: "لوحات كهربائية IP55. محركات VFD بقدرة أعلى. دوائر تبريد مائية بعد الدورة. جاهزة لـ 45 درجة من اليوم الأول.",
        },
        {
          title: "تحقق من الموردين",
          body: "كل مصنع نعمل معه مفحوص شخصياً — صور المصنع، وثائق التسجيل، مكالمات فيديو حية قبل أي دفعة.",
        },
        {
          title: "لوجستيات من الباب للميناء",
          body: "ندير السلسلة كاملة: مورد → مستودع → شحن بحري أو جوي → ميناء الوصول. تستلم أوراق نظيفة ورابط تتبع لكل شحنة.",
        },
      ],
    },
    cases: {
      kicker: "الدليل",
      title: "مشاريع مختارة",
      all: "كل دراسات الحالة",
      read: "اقرأ الحالة الكاملة",
    },
    services: {
      kicker: "ما نقدمه",
      title: "منظومة السورسنج من البداية للنهاية",
      items: [
        "تحديد مواصفات الخط وقائمة الموردين",
        "فحص المصنع وتقييم المخاطر",
        "تعديلات هندسية لمناخ الخليج",
        "الشراء والضمان وتجميع الشحنات",
        "قائمة التعبئة والفاتورة التجارية والشهادات",
        "شحن بحري أو جوي لميناء الوصول",
        "رابط تتبع للعميل لكل شحنة",
        "دعم التركيب وقطع الغيار",
      ],
      full: "تفاصيل الخدمات كاملة",
    },
    cta: {
      title: "تخطط لخط AAC جديد؟",
      body: "أخبرنا عن الطاقة المطلوبة والوجهة والتوقيت. نرد بملاحظة جدوى وقائمة موردين مختصرة.",
      button: "ابدأ طلب السعر",
    },
    footer: {
      company: "الشركة",
      engage: "تواصل",
      reach: "للوصول إلينا",
      rights: "جميع الحقوق محفوظة",
      tagline:
        "خطوط انتاج AAC ومعدات صناعية مخصصة، من الصين، مُهندَسة للخليج.",
    },
  },
} as const;

export type Dict = typeof DICTIONARY.en;

export function getDict(locale: Locale): Dict {
  return DICTIONARY[locale] as Dict;
}
