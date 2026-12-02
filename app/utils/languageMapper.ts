// Map locale codes to English language names for API
export const getLanguageNameInEnglish = (localeCode: string): string => {
  const languageMap: { [key: string]: string } = {
    en: "English",
    de: "German",
    uk: "Ukrainian",
    it: "Italian",
    zh: "Chinese",
    hi: "Hindi",
    es: "Spanish",
    fr: "French",
    ru: "Russian",
    pt: "Portuguese",
    ro: "Romanian",
    az: "Azerbaijani",
    nl: "Dutch",
  };

  return languageMap[localeCode] || "English"; // Default to English if locale not found
};

