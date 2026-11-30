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
      badge: "Free · Verified Medical AI · 11 Indian Languages",
      heading1: "Understand Your Medicine",
      heading2: "In Your Everyday Language",
      subheading:
        "No medical jargon. No English required. Snap a photo of your tablet strip or prescription to get clear dosages, food guidelines, side effects, and cheap Jan Aushadhi generic alternatives.",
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
