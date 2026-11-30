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
      subTitle: "à¤¦à¤µà¤¾à¤ˆ à¤¸à¤¾à¤¥à¥€",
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
      getStarted: "Get Started â†’",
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
      explainButton: "Explain Medicine â†’",
      back: "â† Back",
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
      explainThis: "Explain this â†’",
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
      next: "Next â†’",
      back: "â† Back",
      finish: "Sign In to Get Started ðŸš€",
      signInNow: "Sign In with Google",
      skip: "Skip Tour",
    },
  },
  hindi: {
    nav: {
      title: "DawaiSathi",
      subTitle: "à¤¦à¤µà¤¾à¤ˆ à¤¸à¤¾à¤¥à¥€",
      howItWorks: "à¤¯à¤¹ à¤•à¥ˆà¤¸à¥‡ à¤•à¤¾à¤® à¤•à¤°à¤¤à¤¾ à¤¹à¥ˆ",
      languages: "à¤­à¤¾à¤·à¤¾à¤à¤‚",
      janAushadhi: "à¤œà¤¨ à¤”à¤·à¤§à¤¿",
      history: "à¤‡à¤¤à¤¿à¤¹à¤¾à¤¸",
      quickTour: "à¤µà¥‡à¤¬à¤¸à¤¾à¤‡à¤Ÿ à¤Ÿà¥‚à¤°",
      signIn: "à¤¸à¤¾à¤‡à¤¨ à¤‡à¤¨",
      openApp: "à¤à¤ª à¤–à¥‹à¤²à¥‡à¤‚",
      myHistory: "à¤®à¥‡à¤°à¤¾ à¤‡à¤¤à¤¿à¤¹à¤¾à¤¸",
      pharmacistPortal: "à¤«à¤¾à¤°à¥à¤®à¤¾à¤¸à¤¿à¤¸à¥à¤Ÿ à¤ªà¥‹à¤°à¥à¤Ÿà¤²",
      logout: "à¤²à¥‰à¤—à¤†à¤‰à¤Ÿ",
    },
    hero: {
      badge: "à¤¨à¤¿à¤ƒà¤¶à¥à¤²à¥à¤• Â· à¤ªà¥à¤°à¤®à¤¾à¤£à¤¿à¤¤ à¤®à¥‡à¤¡à¤¿à¤•à¤² à¤à¤†à¤ˆ Â· 11 à¤­à¤¾à¤°à¤¤à¥€à¤¯ à¤­à¤¾à¤·à¤¾à¤à¤‚",
      heading1: "à¤…à¤ªà¤¨à¥€ à¤¦à¤µà¤¾à¤ˆ à¤¸à¤®à¤à¥‡à¤‚",
      heading2: "à¤…à¤ªà¤¨à¥€ à¤°à¥‹à¤œà¤¼à¤®à¤°à¥à¤°à¤¾ à¤•à¥€ à¤­à¤¾à¤·à¤¾ à¤®à¥‡à¤‚",
      subheading:
        "à¤•à¥‹à¤ˆ à¤•à¤ à¤¿à¤¨ à¤®à¥‡à¤¡à¤¿à¤•à¤² à¤¶à¤¬à¥à¤¦ à¤¨à¤¹à¥€à¤‚à¥¤ à¤Ÿà¥ˆà¤¬à¤²à¥‡à¤Ÿ à¤¯à¤¾ à¤ªà¤°à¥à¤šà¥‡ à¤•à¥€ à¤«à¥‹à¤Ÿà¥‹ à¤–à¥€à¤‚à¤šà¥‡à¤‚ à¤”à¤° à¤–à¥à¤°à¤¾à¤•, à¤–à¤¾à¤¨à¥‡ à¤•à¤¾ à¤¸à¤¹à¥€ à¤¸à¤®à¤¯, à¤¦à¥à¤·à¥à¤ªà¥à¤°à¤­à¤¾à¤µ à¤¤à¤¥à¤¾ à¤¸à¤¸à¥à¤¤à¥€ à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤¦à¤µà¤¾à¤“à¤‚ à¤•à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤ªà¤¾à¤à¤‚à¥¤",
      getStarted: "à¤¶à¥à¤°à¥‚ à¤•à¤°à¥‡à¤‚ â†’",
    },
    getStartedModal: {
      title: "à¤¦à¤µà¤¾à¤ˆ à¤¸à¤¾à¤¥à¥€ à¤†à¤ªà¤•à¥€ à¤•à¥à¤¯à¤¾ à¤®à¤¦à¤¦ à¤•à¤° à¤¸à¤•à¤¤à¤¾ à¤¹à¥ˆ?",
      subtitle: "à¤¶à¥à¤°à¥‚ à¤•à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤¨à¥€à¤šà¥‡ à¤¦à¤¿à¤ à¤—à¤ à¤µà¤¿à¤•à¤²à¥à¤ªà¥‹à¤‚ à¤®à¥‡à¤‚ à¤¸à¥‡ à¤à¤• à¤šà¥à¤¨à¥‡à¤‚",
      explainTitle: "à¤¦à¤µà¤¾à¤ˆ à¤¸à¤®à¤à¥‡à¤‚ (Explain Medicine)",
      explainDesc:
        "à¤¦à¤µà¤¾ à¤•à¥à¤¯à¤¾ à¤¹à¥ˆ, à¤•à¤¿à¤¸ à¤¬à¥€à¤®à¤¾à¤°à¥€ à¤®à¥‡à¤‚ à¤•à¤¾à¤® à¤†à¤¤à¥€ à¤¹à¥ˆ, à¤•à¥ˆà¤¸à¥‡ à¤…à¤¸à¤° à¤•à¤°à¤¤à¥€ à¤¹à¥ˆ à¤”à¤° à¤•à¥ˆà¤¸à¥‡ à¤²à¥‡à¤¨à¤¾ à¤¹à¥ˆ - à¤ªà¥‚à¤°à¥€ à¤¸à¤¹à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€à¥¤",
      prescriptionTitle: "à¤ªà¤°à¥à¤šà¤¾ à¤¸à¥à¤•à¥ˆà¤¨ à¤•à¤°à¥‡à¤‚ (Scan Prescription)",
      prescriptionDesc:
        "à¤¡à¥‰à¤•à¥à¤Ÿà¤° à¤•à¥‡ à¤ªà¤°à¥à¤šà¥‡ à¤•à¥€ à¤«à¥‹à¤Ÿà¥‹ à¤–à¥€à¤‚à¤šà¤•à¤° à¤¸à¤­à¥€ à¤¦à¤µà¤¾à¤à¤‚ à¤”à¤° à¤‰à¤¨à¤•à¤¾ à¤¸à¤®à¤¯ à¤à¤• à¤¸à¤¾à¤¥ à¤¸à¤®à¤à¥‡à¤‚à¥¤",
      genericsTitle: "à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤¦à¤µà¤¾à¤‡à¤¯à¤¾à¤‚ à¤µ à¤¦à¤¾à¤® (Jan Aushadhi)",
      genericsDesc:
        "à¤¬à¥à¤°à¤¾à¤‚à¤¡à¥‡à¤¡ à¤¦à¤µà¤¾ à¤•à¤¾ à¤¸à¥‰à¤²à¥à¤Ÿ à¤œà¤¾à¤¨à¥‡à¤‚ à¤”à¤° 50% à¤¸à¥‡ 80% à¤¸à¤¸à¥à¤¤à¥€ à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤¦à¤µà¤¾ à¤–à¥‹à¤œà¥‡à¤‚à¥¤",
      nearbyTitle: "à¤¨à¤œà¤¼à¤¦à¥€à¤•à¥€ à¤¸à¥à¤µà¤¾à¤¸à¥à¤¥à¥à¤¯ à¤•à¥‡à¤‚à¤¦à¥à¤° (Nearby Healthcare)",
      nearbyDesc:
        "à¤…à¤ªà¤¨à¥‡ à¤†à¤¸-à¤ªà¤¾à¤¸ à¤•à¥‡ à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤•à¥‡à¤‚à¤¦à¥à¤°, à¤®à¥‡à¤¡à¤¿à¤•à¤² à¤¸à¥à¤Ÿà¥‹à¤° à¤”à¤° à¤…à¤¸à¥à¤ªà¤¤à¤¾à¤² à¤–à¥‹à¤œà¥‡à¤‚à¥¤",
      close: "à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚",
    },
    explainFlow: {
      chooseLanguageTitle: "à¤šà¤°à¤£ 1: à¤…à¤ªà¤¨à¥€ à¤­à¤¾à¤·à¤¾ à¤šà¥à¤¨à¥‡à¤‚",
      chooseLanguageSubtitle:
        "à¤†à¤ª à¤¦à¤µà¤¾ à¤•à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤•à¤¿à¤¸ à¤­à¤¾à¤·à¤¾ à¤®à¥‡à¤‚ à¤¸à¤®à¤à¤¨à¤¾ à¤šà¤¾à¤¹à¤¤à¥‡ à¤¹à¥ˆà¤‚?",
      chooseMethodTitle: "à¤šà¤°à¤£ 2: à¤¦à¤µà¤¾ à¤•à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤•à¥ˆà¤¸à¥‡ à¤¦à¥‡à¤‚à¤—à¥‡?",
      chooseMethodSubtitle:
        "à¤¦à¤µà¤¾ à¤•à¥‡ à¤ªà¥ˆà¤•à¥‡à¤Ÿ à¤•à¥€ à¤«à¥‹à¤Ÿà¥‹ à¤…à¤ªà¤²à¥‹à¤¡ à¤•à¤°à¥‡à¤‚ à¤¯à¤¾ à¤‰à¤¸à¤•à¤¾ à¤¨à¤¾à¤® à¤Ÿà¤¾à¤‡à¤ª à¤•à¤°à¥‡à¤‚",
      uploadPhotoTitle: "à¤¦à¤µà¤¾ à¤•à¥€ à¤«à¥‹à¤Ÿà¥‹ à¤…à¤ªà¤²à¥‹à¤¡ à¤•à¤°à¥‡à¤‚",
      uploadPhotoDesc:
        "à¤Ÿà¥ˆà¤¬à¤²à¥‡à¤Ÿ à¤¸à¥à¤Ÿà¥à¤°à¤¿à¤ª, à¤¸à¤¿à¤°à¤ª à¤•à¥€ à¤¶à¥€à¤¶à¥€ à¤¯à¤¾ à¤¡à¤¿à¤¬à¥à¤¬à¥‡ à¤•à¥€ à¤¸à¤¾à¤« à¤«à¥‹à¤Ÿà¥‹ à¤–à¥€à¤‚à¤šà¥‡à¤‚",
      typeMedicineTitle: "à¤¦à¤µà¤¾ à¤•à¤¾ à¤¨à¤¾à¤® à¤²à¤¿à¤–à¥‡à¤‚",
      typeMedicineDesc: "à¤¦à¤µà¤¾ à¤•à¤¾ à¤¬à¥à¤°à¤¾à¤‚à¤¡ à¤¨à¤¾à¤® à¤¯à¤¾ à¤¸à¥‰à¤²à¥à¤Ÿ à¤Ÿà¤¾à¤‡à¤ª à¤•à¤°à¥‡à¤‚ (à¤œà¥ˆà¤¸à¥‡ Lenol ER, Dolo, Augmentin)",
      placeholder: "à¤‰à¤¦à¤¾. Lenol ER, Dolo 650, Augmentin, Metformin...",
      explainButton: "à¤¦à¤µà¤¾à¤ˆ à¤¸à¤®à¤à¥‡à¤‚ â†’",
      back: "â† à¤µà¤¾à¤ªà¤¸",
      changeLanguage: "à¤­à¤¾à¤·à¤¾ à¤¬à¤¦à¤²à¥‡à¤‚",
    },
    tabs: {
      explain: "à¤¦à¤µà¤¾à¤ˆ à¤¸à¤®à¤à¥‡à¤‚",
      prescription: "à¤ªà¤°à¥à¤šà¤¾ à¤¸à¥à¤•à¥ˆà¤¨ à¤•à¤°à¥‡à¤‚",
      generics: "à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤¦à¤µà¤¾à¤à¤‚",
      nearby: "à¤¨à¤œà¤¼à¤¦à¥€à¤•à¥€ à¤¸à¥à¤µà¤¾à¤¸à¥à¤¥à¥à¤¯ à¤•à¥‡à¤‚à¤¦à¥à¤°",
    },
    janAushadhi: {
      title: "à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤œà¥‡à¤¨à¥‡à¤°à¤¿à¤• à¤¦à¤µà¤¾ à¤–à¥‹à¤œà¥‡à¤‚",
      subtitle:
        "2,439 à¤†à¤§à¤¿à¤•à¤¾à¤°à¤¿à¤• à¤ªà¥€à¤à¤®à¤¬à¥€à¤œà¥‡à¤ªà¥€ à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤œà¥‡à¤¨à¥‡à¤°à¤¿à¤• à¤¦à¤µà¤¾à¤à¤‚ à¤”à¤° à¤¸à¤°à¤•à¤¾à¤°à¥€ à¤¦à¤°à¥‡à¤‚",
      badge: "à¤¸à¤°à¤•à¤¾à¤°à¥€ PMBJP à¤®à¥‚à¤²à¥à¤¯ à¤¸à¥‚à¤šà¥€",
      placeholder:
        "à¤¬à¥à¤°à¤¾à¤‚à¤¡ à¤•à¤¾ à¤¨à¤¾à¤® (à¤œà¥ˆà¤¸à¥‡ Lenol ER, Dolo, Augmentin) à¤¯à¤¾ à¤¸à¥‰à¤²à¥à¤Ÿ à¤–à¥‹à¤œà¥‡à¤‚...",
      brandMatched: "à¤¬à¥à¤°à¤¾à¤‚à¤¡ à¤•à¥€ à¤ªà¤¹à¤šà¤¾à¤¨:",
      showingEquivalent: "à¤¸à¤¤à¥à¤¯à¤¾à¤ªà¤¿à¤¤ à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤œà¥‡à¤¨à¥‡à¤°à¤¿à¤• à¤¦à¤µà¤¾:",
      saveVsBranded: "à¤¬à¥à¤°à¤¾à¤‚à¤¡à¥‡à¤¡ à¤¸à¥‡ à¤¬à¤šà¤¤",
      didYouMean: "à¤•à¥à¤¯à¤¾ à¤†à¤ªà¤•à¤¾ à¤®à¤¤à¤²à¤¬ à¤¯à¤¹ à¤¥à¤¾:",
      viewAlternatives: "à¤…à¤¨à¥à¤¯ à¤¸à¥à¤Ÿà¥à¤°à¥‡à¤‚à¤¥ à¤”à¤° à¤ªà¥ˆà¤• à¤¦à¥‡à¤–à¥‡à¤‚",
      hideAlternatives: "à¤µà¤¿à¤•à¤²à¥à¤ª à¤›à¥à¤ªà¤¾à¤à¤‚",
      explainThis: "à¤‡à¤¸à¤•à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤¦à¥‡à¤–à¥‡à¤‚ â†’",
    },
    tour: {
      step1Title: "à¤•à¤¿à¤¸à¥€ à¤­à¥€ à¤¦à¤µà¤¾à¤ˆ à¤•à¥‹ à¤¸à¤°à¤² à¤¶à¤¬à¥à¤¦à¥‹à¤‚ à¤®à¥‡à¤‚ à¤¸à¤®à¤à¥‡à¤‚",
      step1Desc:
        "à¤•à¤¿à¤¸à¥€ à¤­à¥€ à¤¦à¤µà¤¾ à¤•à¤¾ à¤¨à¤¾à¤® (à¤œà¥ˆà¤¸à¥‡ Lenol ER, Dolo 650, Augmentin) à¤²à¤¿à¤–à¥‡à¤‚ à¤¯à¤¾ à¤Ÿà¥ˆà¤¬à¤²à¥‡à¤Ÿ à¤•à¥€ à¤«à¥‹à¤Ÿà¥‹ à¤–à¥€à¤‚à¤šà¥‡à¤‚à¥¤ à¤œà¤¾à¤¨à¥‡à¤‚ à¤•à¤¿ à¤¦à¤µà¤¾ à¤•à¤¿à¤¸ à¤•à¤¾à¤® à¤†à¤¤à¥€ à¤¹à¥ˆ, à¤¶à¤°à¥€à¤° à¤®à¥‡à¤‚ à¤•à¥ˆà¤¸à¥‡ à¤…à¤¸à¤° à¤•à¤°à¤¤à¥€ à¤¹à¥ˆ à¤”à¤° à¤•à¤¬ à¤²à¥‡à¤¨à¥€ à¤¹à¥ˆà¥¤",
      step2Title: "11 à¤­à¤¾à¤°à¤¤à¥€à¤¯ à¤­à¤¾à¤·à¤¾à¤“à¤‚ à¤®à¥‡à¤‚ à¤‰à¤ªà¤²à¤¬à¥à¤§",
      step2Desc:
        "à¤¹à¤¿à¤‚à¤¦à¥€, à¤…à¤‚à¤—à¥à¤°à¥‡à¤œà¥€, à¤¤à¤®à¤¿à¤², à¤¤à¥‡à¤²à¥à¤—à¥, à¤¬à¤‚à¤—à¤¾à¤²à¥€, à¤®à¤°à¤¾à¤ à¥€ à¤†à¤¦à¤¿ à¤®à¥‡à¤‚ à¤¬à¤¿à¤¨à¤¾ à¤•à¤¿à¤¸à¥€ à¤•à¤ à¤¿à¤¨ à¤®à¥‡à¤¡à¤¿à¤•à¤² à¤­à¤¾à¤·à¤¾ à¤•à¥‡ à¤¦à¤µà¤¾ à¤•à¥€ à¤¸à¤Ÿà¥€à¤• à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤ªà¤¢à¤¼à¥‡à¤‚ à¤¯à¤¾ à¤¸à¥à¤¨à¥‡à¤‚à¥¤",
      step3Title: "à¤¸à¥à¤®à¤¾à¤°à¥à¤Ÿ à¤ªà¤°à¥à¤šà¤¾ à¤¸à¥à¤•à¥ˆà¤¨à¤°",
      step3Desc:
        "à¤¡à¥‰à¤•à¥à¤Ÿà¤° à¤•à¥‡ à¤¹à¤¸à¥à¤¤à¤²à¤¿à¤–à¤¿à¤¤ à¤ªà¤°à¥à¤šà¥‡ à¤•à¥€ à¤«à¥‹à¤Ÿà¥‹ à¤–à¥€à¤‚à¤šà¥‡à¤‚à¥¤ à¤¦à¤µà¤¾à¤ˆ à¤¸à¤¾à¤¥à¥€ à¤•à¥à¤› à¤¹à¥€ à¤¸à¥‡à¤•à¤‚à¤¡ à¤®à¥‡à¤‚ à¤¸à¤­à¥€ à¤¦à¤µà¤¾à¤à¤‚, à¤–à¥à¤°à¤¾à¤• à¤”à¤° à¤¸à¤®à¤¯ à¤¨à¤¿à¤•à¤¾à¤²à¤•à¤° à¤¸à¤®à¤à¤¾ à¤¦à¥‡à¤—à¤¾à¥¤",
      step4Title: "à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤¸à¥‡ 80% à¤¤à¤• à¤¬à¤šà¤¤",
      step4Desc:
        "à¤®à¤¹à¤‚à¤—à¥€ à¤¬à¥à¤°à¤¾à¤‚à¤¡à¥‡à¤¡ à¤¦à¤µà¤¾ à¤•à¥‡ à¤¸à¤®à¤¾à¤¨ à¤¸à¥‰à¤²à¥à¤Ÿ à¤µà¤¾à¤²à¥€ à¤†à¤§à¤¿à¤•à¤¾à¤°à¤¿à¤• à¤ªà¥à¤°à¤§à¤¾à¤¨à¤®à¤‚à¤¤à¥à¤°à¥€ à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤œà¥‡à¤¨à¥‡à¤°à¤¿à¤• à¤¦à¤µà¤¾à¤à¤‚ à¤–à¥‹à¤œà¥‡à¤‚ à¤”à¤° à¤¹à¤° à¤®à¤¹à¥€à¤¨à¥‡ à¤­à¤¾à¤°à¥€ à¤¬à¤šà¤¤ à¤•à¤°à¥‡à¤‚à¥¤",
      step5Title: "à¤¨à¤œà¤¼à¤¦à¥€à¤•à¥€ à¤®à¥‡à¤¡à¤¿à¤•à¤² à¤¸à¥à¤Ÿà¥‹à¤° à¤µ à¤«à¤¾à¤°à¥à¤®à¤¾à¤¸à¤¿à¤¸à¥à¤Ÿ à¤¸à¤¹à¤¾à¤¯à¤¤à¤¾",
      step5Desc:
        "à¤¨à¤•à¥à¤¶à¥‡ à¤ªà¤° à¤¨à¤œà¤¼à¤¦à¥€à¤•à¥€ à¤œà¤¨ à¤”à¤·à¤§à¤¿ à¤•à¥‡à¤‚à¤¦à¥à¤° à¤”à¤° à¤®à¥‡à¤¡à¤¿à¤•à¤² à¤¸à¥à¤Ÿà¥‹à¤° à¤–à¥‹à¤œà¥‡à¤‚, à¤¯à¤¾ à¤•à¤¿à¤¸à¥€ à¤­à¥€ à¤¶à¤‚à¤•à¤¾ à¤•à¥‡ à¤¸à¤®à¤¾à¤§à¤¾à¤¨ à¤•à¥‡ à¤²à¤¿à¤ à¤ªà¥à¤°à¤®à¤¾à¤£à¤¿à¤¤ à¤«à¤¾à¤°à¥à¤®à¤¾à¤¸à¤¿à¤¸à¥à¤Ÿ à¤¸à¥‡ à¤¬à¤¾à¤¤ à¤•à¤°à¥‡à¤‚à¥¤",
      next: "à¤†à¤—à¥‡ à¤¬à¤¢à¤¼à¥‡à¤‚ â†’",
      back: "â† à¤ªà¥€à¤›à¥‡",
      finish: "à¤¶à¥à¤°à¥‚ à¤•à¤°à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤¸à¤¾à¤‡à¤¨ à¤‡à¤¨ à¤•à¤°à¥‡à¤‚ ðŸš€",
      signInNow: "Google à¤¸à¥‡ à¤¸à¤¾à¤‡à¤¨ à¤‡à¤¨ à¤•à¤°à¥‡à¤‚",
      skip: "à¤Ÿà¥‚à¤° à¤›à¥‹à¤¡à¤¼à¥‡à¤‚",
    },
  },
};


