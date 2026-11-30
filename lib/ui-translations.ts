export type SiteLanguage = "english" | "hindi";

export interface UiContent {
  nav: {
    title: string;
    subTitle: string;
    howItWorks: string;
    languages: string;
    janAushadhi: string;
    history: string;
    quickTour: string;
    signIn: string;
    openApp: string;
    myHistory: string;
    pharmacistPortal: string;
    logout: string;
  };
  hero: {
    badge: string;
    heading1: string;
    heading2: string;
    subheading: string;
    getStarted: string;
  };
  getStartedModal: {
    title: string;
    subtitle: string;
    explainTitle: string;
    explainDesc: string;
    prescriptionTitle: string;
    prescriptionDesc: string;
    genericsTitle: string;
    genericsDesc: string;
    nearbyTitle: string;
    nearbyDesc: string;
    close: string;
  };
  explainFlow: {
    chooseLanguageTitle: string;
    chooseLanguageSubtitle: string;
    chooseMethodTitle: string;
    chooseMethodSubtitle: string;
    uploadPhotoTitle: string;
    uploadPhotoDesc: string;
    typeMedicineTitle: string;
    typeMedicineDesc: string;
    placeholder: string;
    explainButton: string;
    back: string;
    changeLanguage: string;
  };
  tabs: {
    explain: string;
    prescription: string;
    generics: string;
    nearby: string;
  };
  janAushadhi: {
    title: string;
    subtitle: string;
    badge: string;
    placeholder: string;
    brandMatched: string;
    showingEquivalent: string;
    saveVsBranded: string;
    didYouMean: string;
    viewAlternatives: string;
    hideAlternatives: string;
    explainThis: string;
    pmbjpGeneric: string;
    noResults: string;
    clearSearch: string;
    loading: string;
  };
  landing: {
    statsBar: {
      languages: string;
      generics: string;
      responseTime: string;
      freeForever: string;
    };
    problem: {
      label: string;
      heading: string;
      p1: string;
      p2: string;
      cards: string[];
    };
    howItWorks: {
      label: string;
      heading1: string;
      heading2: string;
      subtitle: string;
      steps: { n: string; title: string; desc: string }[];
    };
    languagesSection: {
      label: string;
      heading: string;
      subtitle: string;
    };
    featuresSection: {
      label: string;
      heading: string;
      subtitle: string;
      highlightBadge: string;
      highlightTitle: string;
      highlightDesc: string;
      highlightItems: string[];
      freeBadge: string;
      cards: { title: string; desc: string }[];
    };
    cta: {
      heading: string;
      subtitle: string;
      button: string;
      disclaimer: string;
    };
    footer: {
      subtitle: string;
      disclaimer: string;
      privacy: string;
      terms: string;
      disclaimerLink: string;
      madeForIndia: string;
    };
  };
  app: {
    newSearch: string;
    quickGuide: string;
    history: string;
    myHistory: string;
    askPharmacist: string;
    pharmacistPortal: string;
    logout: string;
    account: string;
    step1of2: string;
    step2of2: string;
    continueToInput: string;
    languageLabel: string;
    examplesLabel: string;
    clear: string;
    nearbyTitle: string;
    nearbySubtitle: string;
    liveLocation: string;
    prescriptionAuthTitle: string;
    prescriptionAuthSubtitle: string;
    prescriptionAuthBadge: string;
  };
  authModal: {
    title: string;
    subtitle: string;
    mobileLabel: string;
    mobileOptional: string;
    continueGoogle: string;
    redirectingGoogle: string;
    quickTourBtn: string;
    continueViewing: string;
    securedVia: string;
    agreePrefix: string;
    terms: string;
    privacy: string;
    feature1: string;
    feature2: string;
    feature3: string;
    feature4: string;
  };
  tour: {
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
    step5Title: string;
    step5Desc: string;
    next: string;
    back: string;
    finish: string;
    signInNow: string;
    skip: string;
  };
}

export const UI_TRANSLATIONS: Record<SiteLanguage, UiContent> = {
  english: {
    nav: {
      title: "DawaiSathi",
      subTitle: "दवाई साथी",
      howItWorks: "How it works",
      languages: "Languages",
      janAushadhi: "Jan Aushadhi",
      history: "History",
      quickTour: "Quick Tour",
      signIn: "Sign in",
      openApp: "Open App",
      myHistory: "My History",
      pharmacistPortal: "Pharmacist Portal",
      logout: "Logout",
    },
    hero: {
      badge: "FREE · VERIFIED MEDICAL AI · 11 INDIAN LANGUAGES",
      heading1: "Understand Your Medicine",
      heading2: "In Your Everyday Language",
      subheading:
        "No medical jargon. No English required. Just clear, simple explanations.",
      getStarted: "Get Started →",
    },
    getStartedModal: {
      title: "How can DawaiSathi help you today?",
      subtitle: "Choose an option below to get started immediately",
      explainTitle: "Explain My Medicine",
      explainDesc:
        "Accurately learn what your medicine is, what it treats, how it works, and how to take it.",
      prescriptionTitle: "Scan Prescription",
      prescriptionDesc:
        "Take a photo of your doctor's handwritten slip to extract all medicines at once.",
      genericsTitle: "Jan Aushadhi Prices",
      genericsDesc:
        "Identify your brand medicine's active salt and find affordable government generic prices.",
      nearbyTitle: "Nearby Healthcare",
      nearbyDesc:
        "Locate nearby Jan Aushadhi Kendras, pharmacies, clinics, and emergency services.",
      close: "Close",
    },
    explainFlow: {
      chooseLanguageTitle: "Step 1: Choose Your Language",
      chooseLanguageSubtitle:
        "In which language would you like your medicine explanation?",
      chooseMethodTitle: "Step 2: How would you like to provide the medicine?",
      chooseMethodSubtitle:
        "Upload a photo of the packet or type the medicine name",
      uploadPhotoTitle: "Upload Medicine Photo",
      uploadPhotoDesc:
        "Take or upload a photo of the tablet strip, syrup bottle, or box",
      typeMedicineTitle: "Type Medicine Name",
      typeMedicineDesc: "Type any brand name or active generic formula (e.g. Lenol ER, Dolo, Augmentin)",
      placeholder: "e.g. Lenol ER, Dolo 650, Augmentin, Metformin...",
      explainButton: "Explain Medicine →",
      back: "← Back",
      changeLanguage: "Change Language",
    },
    tabs: {
      explain: "Explain Medicine",
      prescription: "Scan Prescription",
      generics: "Jan Aushadhi Generics",
      nearby: "Nearby Healthcare",
    },
    janAushadhi: {
      title: "Jan Aushadhi Generic Price Finder",
      subtitle:
        "Search 2,439 official PMBJP government generic medicines & MRPs",
      badge: "Official PMBJP Price List",
      placeholder:
        "Search brand (e.g. Lenol ER, Dolo, Augmentin), generic salt, or ingredient...",
      brandMatched: "Brand matched:",
      showingEquivalent: "Showing verified Jan Aushadhi generic equivalent for:",
      saveVsBranded: "Save vs branded",
      didYouMean: "Did you mean:",
      viewAlternatives: "View alternative strengths & packs",
      hideAlternatives: "Hide alternatives",
      explainThis: "Explain this →",
      pmbjpGeneric: "PMBJP Generic Medicine",
      noResults: "No matching Jan Aushadhi generic found for this query.",
      clearSearch: "Clear search",
      loading: "Searching official PMBJP catalog...",
    },
    landing: {
      statsBar: {
        languages: "Indian Languages",
        generics: "Jan Aushadhi Generics",
        responseTime: "Response Time",
        freeForever: "Free Forever",
      },
      problem: {
        label: "The Problem",
        heading: "73 crore Indians can't read their prescription",
        p1: "Most medicine labels, prescriptions, and leaflets in India are written in English — a language that the majority of patients don't fully read or understand.",
        p2: "This creates confusion, missed doses, and unnecessary spending. DawaiSathi bridges that gap — instantly, in your own mother tongue, with government generic alternatives.",
        cards: [
          "Indians don't read English fluently",
          "Official languages in India",
          "Medication errors from misunderstanding",
          "Time to get a clear explanation",
        ],
      },
      howItWorks: {
        label: "Simple Process",
        heading1: "From photo to understanding",
        heading2: "in 3 steps",
        subtitle: "Works for everyone. No medical knowledge required — completely free.",
        steps: [
          {
            n: "01",
            title: "Type or photograph",
            desc: "Type a medicine name, upload a blister strip photo, or scan a full multi-medicine prescription.",
          },
          {
            n: "02",
            title: "AI reads & checks generics",
            desc: "Our AI identifies the medicine, extracts its active salt, and matches cheaper PMBJP Jan Aushadhi generics.",
          },
          {
            n: "03",
            title: "Explained in your language",
            desc: "Get a clear, jargon-free explanation in any of 11 Indian languages — plus follow-up chat and nearby pharmacies.",
          },
        ],
      },
      languagesSection: {
        label: "11 Languages",
        heading: "One app. Every Indian tongue.",
        subtitle: "The same medicine, explained clearly — in whichever language your family speaks.",
      },
      featuresSection: {
        label: "Free Features",
        heading: "Completely free for every Indian family",
        subtitle: "Every AI medicine assistance tool on DawaiSathi is 100% free with unlimited explanations — no subscriptions, no paywalls, and no signup required to try.",
        highlightBadge: "₹0 · 100% Free Access",
        highlightTitle: "All AI medicine tools & pharmacist request workflow included",
        highlightDesc: "Use unlimited medicine explanations, photo & prescription scanning, follow-up AI chat, and generic comparisons without paying or creating an account. Sign in to sync cloud history or submit a free pharmacist request.",
        highlightItems: [
          "Unlimited medicine explanations",
          "All 11 Indian languages",
          "Prescription & strip photo OCR",
          "AI follow-up medicine chat",
          "Jan Aushadhi price finder",
          "Free pharmacist request flow",
        ],
        freeBadge: "Free",
        cards: [
          {
            title: "11 Indian Languages",
            desc: "Hindi, English, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, and Telugu.",
          },
          {
            title: "Smart Photo & Strip OCR",
            desc: "Point your camera at any blister strip, bottle, or box — works even when tilted or slightly blurry.",
          },
          {
            title: "Prescription Scanner",
            desc: "Upload an entire printed or handwritten prescription to extract and explain up to 8 medicines together.",
          },
          {
            title: "Jan Aushadhi Generic Savings",
            desc: "Matches 2,439 official PMBJP government generic medicines so you can compare affordable alternatives.",
          },
          {
            title: "Follow-up Medicine Chat",
            desc: "Ask follow-up questions about food timing, side effects, and precautions in your own language.",
          },
          {
            title: "Free Pharmacist Request",
            desc: "Request a free pharmacist callback or chat when pharmacists are online, plus locate nearby medical stores.",
          },
        ],
      },
      cta: {
        heading: "Ready to understand your medicine?",
        subtitle: "Join Indian families who now understand their prescriptions clearly — completely free, in their own language.",
        button: "Explain My Medicine",
        disclaimer: "Free, unlimited explanations · 11 Indian languages · Works instantly",
      },
      footer: {
        subtitle: "— Medicine Companion",
        disclaimer: "For information only — not medical advice. Always consult your doctor.",
        privacy: "Privacy",
        terms: "Terms",
        disclaimerLink: "Disclaimer",
        madeForIndia: "Made for India",
      },
    },
    app: {
      newSearch: "New search",
      quickGuide: "Quick Guide",
      history: "History",
      myHistory: "My History",
      askPharmacist: "Ask a Pharmacist",
      pharmacistPortal: "Pharmacist Portal",
      logout: "Logout",
      account: "Account",
      step1of2: "Step 1 of 2",
      step2of2: "Step 2 of 2",
      continueToInput: "Continue to Medicine Input →",
      languageLabel: "Language:",
      examplesLabel: "Examples:",
      clear: "Clear",
      nearbyTitle: "📍 Nearby Healthcare Places",
      nearbySubtitle: "Find Jan Aushadhi Kendras, pharmacies, clinics, and hospitals around you",
      liveLocation: "Live Location Search",
      prescriptionAuthTitle: "Sign in to Scan Prescriptions",
      prescriptionAuthSubtitle: "Prescription photo scanning requires a free DawaiSathi account. Sign in to extract and understand all your medicines.",
      prescriptionAuthBadge: "Account Required",
    },
    authModal: {
      title: "Sign in to DawaiSathi",
      subtitle: "Sync your medicine history & pharmacist chats",
      mobileLabel: "Mobile number",
      mobileOptional: "(optional — for pharmacist callbacks)",
      continueGoogle: "Continue with Google",
      redirectingGoogle: "Redirecting to Google…",
      quickTourBtn: "Take a quick 1-min interactive tour",
      continueViewing: "Continue viewing current result",
      securedVia: "Secured via Google OAuth 2.0",
      agreePrefix: "By continuing, you agree to our",
      terms: "Terms of Service",
      privacy: "Privacy Policy",
      feature1: "Unlimited AI medicine explanations",
      feature2: "Prescription & packaging photo scanner",
      feature3: "Synced search history on all devices",
      feature4: "Free verified pharmacist callbacks",
    },
    tour: {
      step1Title: "Search & Understand Any Medicine",
      step1Desc:
        "Type any brand name (e.g. Lenol ER, Dolo 650, Augmentin) or upload a photo of the tablet strip. Get clear explanations of what it treats, how it works, and when to take it.",
      step2Title: "11 Indian Languages Supported",
      step2Desc:
        "Read or listen to medicine explanations in Hindi, English, Tamil, Telugu, Bengali, Marathi, and more with zero confusing medical jargon.",
      step3Title: "Smart Prescription Scanner",
      step3Desc:
        "Snap a photo of your doctor's handwritten prescription slip. DawaiSathi extracts all medicines, dosages, and schedules in seconds.",
      step4Title: "Jan Aushadhi Generic Savings",
      step4Desc:
        "Find official Pradhan Mantri Jan Aushadhi generic alternatives matching your exact active ingredients and save up to 80% on medicine costs.",
      step5Title: "Nearby Pharmacies & Free Pharmacist Help",
      step5Desc:
        "Find nearby Jan Aushadhi Kendras and pharmacies on the map, or request a free callback from a certified pharmacist whenever you need help.",
      next: "Next →",
      back: "← Back",
      finish: "Sign In to Get Started 🚀",
      signInNow: "Sign In with Google",
      skip: "Skip Tour",
    },
  },
  hindi: {
    nav: {
      title: "DawaiSathi",
      subTitle: "दवाई साथी",
      howItWorks: "यह कैसे काम करता है",
      languages: "भाषाएं",
      janAushadhi: "जन औषधि",
      history: "इतिहास",
      quickTour: "वेबसाइट टूर",
      signIn: "साइन इन",
      openApp: "ऐप खोलें",
      myHistory: "मेरा इतिहास",
      pharmacistPortal: "फार्मासिस्ट पोर्टल",
      logout: "लॉगआउट",
    },
    hero: {
      badge: "निःशुल्क · प्रमाणित मेडिकल एआई · 11 भारतीय भाषाएं",
      heading1: "अपनी दवाई समझें",
      heading2: "अपनी रोज़मर्रा की भाषा में",
      subheading:
        "कोई कठिन मेडिकल शब्द नहीं। टैबलेट या पर्चे की फोटो खींचें और खुराक, खाने का सही समय, दुष्प्रभाव तथा सस्ती जन औषधि दवाओं की जानकारी पाएं।",
      getStarted: "शुरू करें →",
    },
    getStartedModal: {
      title: "दवाई साथी आपकी क्या मदद कर सकता है?",
      subtitle: "शुरू करने के लिए नीचे दिए गए विकल्पों में से एक चुनें",
      explainTitle: "दवाई समझें (Explain Medicine)",
      explainDesc:
        "दवा क्या है, किस बीमारी में काम आती है, कैसे असर करती है और कैसे लेना है - पूरी सही जानकारी।",
      prescriptionTitle: "पर्चा स्कैन करें (Scan Prescription)",
      prescriptionDesc:
        "डॉक्टर के पर्चे की फोटो खींचकर सभी दवाएं और उनका समय एक साथ समझें।",
      genericsTitle: "जन औषधि दवाइयां व दाम (Jan Aushadhi)",
      genericsDesc:
        "ब्रांडेड दवा का सॉल्ट जानें और 50% से 80% सस्ती सरकारी जन औषधि दवा खोजें।",
      nearbyTitle: "नज़दीकी स्वास्थ्य केंद्र (Nearby Healthcare)",
      nearbyDesc:
        "अपने आस-पास के जन औषधि केंद्र, मेडिकल स्टोर और अस्पताल खोजें।",
      close: "बंद करें",
    },
    explainFlow: {
      chooseLanguageTitle: "चरण 1: अपनी भाषा चुनें",
      chooseLanguageSubtitle:
        "आप दवा की जानकारी किस भाषा में समझना चाहते हैं?",
      chooseMethodTitle: "चरण 2: दवा की जानकारी कैसे देंगे?",
      chooseMethodSubtitle:
        "दवा के पैकेट की फोटो अपलोड करें या उसका नाम टाइप करें",
      uploadPhotoTitle: "दवा की फोटो अपलोड करें",
      uploadPhotoDesc:
        "टैबलेट स्ट्रिप, सिरप की शीशी या डिब्बे की साफ फोटो खींचें",
      typeMedicineTitle: "दवा का नाम लिखें",
      typeMedicineDesc: "दवा का ब्रांड नाम या सॉल्ट टाइप करें (जैसे Lenol ER, Dolo, Augmentin)",
      placeholder: "उदा. Lenol ER, Dolo 650, Augmentin, Metformin...",
      explainButton: "दवाई समझें →",
      back: "← वापस",
      changeLanguage: "भाषा बदलें",
    },
    tabs: {
      explain: "दवाई समझें",
      prescription: "पर्चा स्कैन करें",
      generics: "जन औषधि दवाएं",
      nearby: "नज़दीकी स्वास्थ्य केंद्र",
    },
    janAushadhi: {
      title: "जन औषधि जेनेरिक दवा खोजें",
      subtitle:
        "2,439 आधिकारिक पीएमबीजेपी सरकारी जेनेरिक दवाएं और सरकारी दरें",
      badge: "सरकारी PMBJP मूल्य सूची",
      placeholder:
        "ब्रांड का नाम (जैसे Lenol ER, Dolo, Augmentin) या सॉल्ट खोजें...",
      brandMatched: "ब्रांड की पहचान:",
      showingEquivalent: "सत्यापित जन औषधि जेनेरिक दवा:",
      saveVsBranded: "ब्रांडेड से बचत",
      didYouMean: "क्या आपका मतलब यह था:",
      viewAlternatives: "अन्य स्ट्रेंथ और पैक देखें",
      hideAlternatives: "विकल्प छुपाएं",
      explainThis: "इसकी जानकारी देखें →",
      pmbjpGeneric: "PMBJP जेनेरिक दवा",
      noResults: "इस खोज के लिए कोई जन औषधि जेनेरिक दवा नहीं मिली।",
      clearSearch: "खोज साफ़ करें",
      loading: "आधिकारिक PMBJP सूची में खोज रहे हैं...",
    },
    landing: {
      statsBar: {
        languages: "भारतीय भाषाएं",
        generics: "जन औषधि दवाएं",
        responseTime: "जवाब का समय",
        freeForever: "हमेशा निःशुल्क",
      },
      problem: {
        label: "समस्या",
        heading: "73 करोड़ भारतीय अपना मेडिकल पर्चा नहीं पढ़ पाते",
        p1: "भारत में ज़्यादातर दवाइयों के रैपर, पर्चे और जानकारी अंग्रेजी में होती है — एक ऐसी भाषा जिसे अधिकतर मरीज़ पूरी तरह पढ़ या समझ नहीं पाते।",
        p2: "इससे भ्रम, खुराक छूटने और बेवजह ज़्यादा खर्च की समस्या होती है। दवाई साथी इस दूरी को मिटाता है — तुरंत, आपकी अपनी मातृभाषा में और सस्ते सरकारी जेनेरिक विकल्पों के साथ।",
        cards: [
          "भारतीय अंग्रेजी धाराप्रवाह नहीं पढ़ पाते",
          "भारत की आधिकारिक भाषाएं",
          "गलतफहमी से होने वाली दवा संबंधी गलतियाँ",
          "सही जानकारी पाने का समय",
        ],
      },
      howItWorks: {
        label: "सरल प्रक्रिया",
        heading1: "फोटो से सही समझ तक",
        heading2: "सिर्फ 3 आसान चरणों में",
        subtitle: "सभी के लिए आसान। किसी मेडिकल ज्ञान की ज़रूरत नहीं — पूरी तरह मुफ़्त।",
        steps: [
          {
            n: "01",
            title: "नाम लिखें या फोटो खींचें",
            desc: "दवा का नाम टाइप करें, पत्ते की फोटो अपलोड करें, या डॉक्टर का पूरा पर्चा स्कैन करें।",
          },
          {
            n: "02",
            title: "AI पहचान और जेनेरिक मिलान",
            desc: "हमारा AI दवा को पहचानता है, उसका असली सॉल्ट निकालता है और सस्ते PMBJP जन औषधि विकल्प खोजता है।",
          },
          {
            n: "03",
            title: "आपकी अपनी भाषा में जानकारी",
            desc: "11 भारतीय भाषाओं में से किसी में भी सरल और स्पष्ट जानकारी पाएं — साथ में फॉलो-अप चैट और नज़दीकी मेडिकल स्टोर।",
          },
        ],
      },
      languagesSection: {
        label: "11 भाषाएं",
        heading: "एक ऐप। हर भारतीय भाषा।",
        subtitle: "वही दवा, सरल शब्दों में समझाई गई — जिस भी भाषा में आपका परिवार बात करता है।",
      },
      featuresSection: {
        label: "निःशुल्क सुविधाएं",
        heading: "हर भारतीय परिवार के लिए पूरी तरह मुफ़्त",
        subtitle: "दवाई साथी पर हर AI दवा सहायता सुविधा बिना किसी शुल्क के उपलब्ध है — न कोई सब्सक्रिप्शन, न कोई छुपा हुआ चार्ज।",
        highlightBadge: "₹0 · 100% निःशुल्क",
        highlightTitle: "सभी AI दवा टूल्स और फार्मासिस्ट सहायता शामिल",
        highlightDesc: "असीमित दवा जानकारी, फोटो और पर्चा स्कैनिंग, फॉलो-अप AI चैट और जेनेरिक कीमत तुलना का उपयोग बिना किसी शुल्क के करें।",
        highlightItems: [
          "असीमित दवा जानकारी",
          "सभी 11 भारतीय भाषाएं",
          "पर्चा और दवा पत्ते की फोटो स्कैन",
          "AI फॉलो-अप दवा चैट",
          "जन औषधि कीमत खोजक",
          "निःशुल्क फार्मासिस्ट सहायता",
        ],
        freeBadge: "मुफ़्त",
        cards: [
          {
            title: "11 भारतीय भाषाएं",
            desc: "हिंदी, अंग्रेजी, बंगाली, गुजराती, कन्नड़, मलयालम, मराठी, उड़िया, पंजाबी, तमिल और तेलुगु।",
          },
          {
            title: "स्मार्ट फोटो और स्ट्रिप OCR",
            desc: "दवा के पत्ते, शीशी या डिब्बे की फोटो खींचें — हल्की धुंधली या तिरछी फोटो पर भी काम करता है।",
          },
          {
            title: "पर्चा स्कैनर",
            desc: "छपे या हाथ से लिखे डॉक्टर के पूरे पर्चे को अपलोड करें और एक साथ 8 दवाओं की जानकारी पाएं।",
          },
          {
            title: "जन औषधि जेनेरिक बचत",
            desc: "2,439 आधिकारिक PMBJP सरकारी जेनेरिक दवाओं से मिलान कर सस्ते विकल्पों की तुलना करें।",
          },
          {
            title: "फॉलो-अप दवा चैट",
            desc: "खाने का समय, दुष्प्रभाव और सावधानियों से जुड़े सवाल अपनी भाषा में पूछें।",
          },
          {
            title: "निःशुल्क फार्मासिस्ट सहायता",
            desc: "जरूरत पड़ने पर फार्मासिस्ट से मुफ़्त कॉलबैक या चैट का अनुरोध करें और नज़दीकी स्टोर खोजें।",
          },
        ],
      },
      cta: {
        heading: "अपनी दवा को समझने के लिए तैयार हैं?",
        subtitle: "उन भारतीय परिवारों से जुड़ें जो अब अपने पर्चे और दवाओं को अपनी भाषा में स्पष्ट समझते हैं — पूरी तरह मुफ़्त।",
        button: "दवाई समझें",
        disclaimer: "निःशुल्क, असीमित जानकारी · 11 भारतीय भाषाएं · तुरंत परिणाम",
      },
      footer: {
        subtitle: "— आपका दवाई साथी",
        disclaimer: "केवल जानकारी के लिए — यह डॉक्टरी सलाह नहीं है। हमेशा अपने डॉक्टर से परामर्श लें।",
        privacy: "गोपनीयता",
        terms: "शर्तें",
        disclaimerLink: "अस्वीकरण",
        madeForIndia: "भारत के लिए निर्मित",
      },
    },
    app: {
      newSearch: "नई खोज",
      quickGuide: "त्वरित गाइड",
      history: "इतिहास",
      myHistory: "मेरा इतिहास",
      askPharmacist: "फार्मासिस्ट से पूछें",
      pharmacistPortal: "फार्मासिस्ट पोर्टल",
      logout: "लॉगआउट",
      account: "खाता",
      step1of2: "चरण 1 / 2",
      step2of2: "चरण 2 / 2",
      continueToInput: "दवा दर्ज करने पर जाएं →",
      languageLabel: "भाषा:",
      examplesLabel: "उदाहरण:",
      clear: "साफ़ करें",
      nearbyTitle: "📍 नज़दीकी स्वास्थ्य केंद्र",
      nearbySubtitle: "अपने आस-पास के जन औषधि केंद्र, मेडिकल स्टोर, क्लिनिक और अस्पताल खोजें",
      liveLocation: "लाइव लोकेशन खोज",
      prescriptionAuthTitle: "पर्चा स्कैन करने के लिए साइन इन करें",
      prescriptionAuthSubtitle: "पर्चा स्कैन करने के लिए मुफ़्त दवाई साथी खाता आवश्यक है। सभी दवाएं समझने के लिए साइन इन करें।",
      prescriptionAuthBadge: "खाता आवश्यक",
    },
    authModal: {
      title: "दवाई साथी में साइन इन करें",
      subtitle: "अपना दवा इतिहास और फार्मासिस्ट चैट सिंक करें",
      mobileLabel: "मोबाइल नंबर",
      mobileOptional: "(वैकल्पिक — फार्मासिस्ट कॉलबैक के लिए)",
      continueGoogle: "Google के साथ जारी रखें",
      redirectingGoogle: "Google पर जा रहे हैं…",
      quickTourBtn: "1 मिनट का इंटरैक्टिव टूर देखें",
      continueViewing: "वर्तमान परिणाम देखना जारी रखें",
      securedVia: "Google OAuth 2.0 द्वारा सुरक्षित",
      agreePrefix: "जारी रखकर, आप हमारी",
      terms: "सेवा की शर्तें",
      privacy: "गोपनीयता नीति",
      feature1: "असीमित AI दवा जानकारी",
      feature2: "पर्चा और दवा पैकेट फोटो स्कैनर",
      feature3: "सभी डिवाइस पर सिंक किया गया खोज इतिहास",
      feature4: "प्रमाणित फार्मासिस्ट से मुफ़्त कॉलबैक",
    },
    tour: {
      step1Title: "किसी भी दवाई को सरल शब्दों में समझें",
      step1Desc:
        "किसी भी दवा का नाम (जैसे Lenol ER, Dolo 650, Augmentin) लिखें या टैबलेट की फोटो खींचें। जानें कि दवा किस काम आती है, शरीर में कैसे असर करती है और कब लेनी है।",
      step2Title: "11 भारतीय भाषाओं में उपलब्ध",
      step2Desc:
        "हिंदी, अंग्रेजी, तमिल, तेलुगु, बंगाली, मराठी आदि में बिना किसी कठिन मेडिकल भाषा के दवा की सटीक जानकारी पढ़ें या सुनें।",
      step3Title: "स्मार्ट पर्चा स्कैनर",
      step3Desc:
        "डॉक्टर के हस्तलिखित पर्चे की फोटो खींचें। दवाई साथी कुछ ही सेकंड में सभी दवाएं, खुराक और समय निकालकर समझा देगा।",
      step4Title: "जन औषधि से 80% तक बचत",
      step4Desc:
        "महंगी ब्रांडेड दवा के समान सॉल्ट वाली आधिकारिक प्रधानमंत्री जन औषधि जेनेरिक दवाएं खोजें और हर महीने भारी बचत करें।",
      step5Title: "नज़दीकी मेडिकल स्टोर व फार्मासिस्ट सहायता",
      step5Desc:
        "नक्शे पर नज़दीकी जन औषधि केंद्र और मेडिकल स्टोर खोजें, या किसी भी शंका के समाधान के लिए प्रमाणित फार्मासिस्ट से बात करें।",
      next: "आगे बढ़ें →",
      back: "← पीछे",
      finish: "शुरू करने के लिए साइन इन करें 🚀",
      signInNow: "Google से साइन इन करें",
      skip: "टूर छोड़ें",
    },
  },
};
