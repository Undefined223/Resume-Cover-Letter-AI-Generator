"use client";

import { createContext, useState, useEffect, useContext, ReactNode } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Loading from "../components/Loading";

interface Translations {
  [key: string]: any;
}

interface LanguageContextProps {
  language: string;
  changeLanguage: (newLang: string) => void;
  t: (key: string, vars?: Record<string, string>) => string;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const [translations, setTranslations] = useState<Translations>({});
  const [isLoading, setIsLoading] = useState(true);
  const [minLoadingDone, setMinLoadingDone] = useState(false);

  const getLang = (): string => {
    const lang = params?.lang;
    if (Array.isArray(lang)) return lang[0] || "en";
    return (lang as string) || "en";
  };

  const language = getLang();

  useEffect(() => {
    const loadTranslations = async () => {
      setIsLoading(true);
      try {
        let response = await fetch(`/locales/${language}.json`);
        if (!response.ok) {
          response = await fetch(`${window.location.origin}/locales/${language}.json`);
        }
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const data = await response.json();
        if (!data || typeof data !== "object") throw new Error("Invalid translation structure");

        setTranslations(data);
        document.documentElement.lang = language;
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
        localStorage.setItem("lang", language);
      } catch (error) {
        console.error("TRANSLATION LOAD ERROR:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTranslations();
  }, [language]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinLoadingDone(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const changeLanguage = (newLang: string) => {
    if (newLang === language) return;
    const newPath =
      pathname === "/"
        ? `/${newLang}`
        : pathname.replace(/^\/\w{2}(\/|$)/, `/${newLang}$1`);
    router.push(newPath);
  };

  const t = (key: string, vars?: Record<string, string>) => {
    if (isLoading) return key;
    const keys = key.split(".");
    let value: any = translations;
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) value = value[k];
      else return key;
    }
    if (typeof value === "string" && vars) {
      Object.entries(vars).forEach(([k, v]) => {
        value = value.replace(new RegExp(`{{\\s*${k}\\s*}}`, "g"), v);
      });
    }
    return value || key;
  };

  if (isLoading || !minLoadingDone) {
    return <Loading />;
  }

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t, isLoading }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
