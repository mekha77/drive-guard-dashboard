import { createContext, useContext, useEffect, useState } from 'react';
import { strings } from './strings';

const LanguageContext = createContext(null);

// English is the default. Arabic also flips the page to right-to-left.
export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(localStorage.getItem('lang') || 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = (next) => {
    localStorage.setItem('lang', next);
    setLangState(next);
  };

  const t = (key) => strings[lang]?.[key] ?? strings.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
