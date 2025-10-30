import { Languages } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage, t, isRTL } = useLanguage();

  return (
    <div className="relative">
      <button
        onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
        className={`flex items-center space-x-2 px-3 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-all duration-200 text-sm ${
          isRTL ? 'flex-row-reverse space-x-reverse' : ''
        }`}
        title={language === 'en' ? t('language.switch_to_arabic') : t('language.switch_to_english')}
      >
        <Languages className="w-4 h-4 text-gray-600" />
        <span className="text-gray-700 font-medium">
          {language === 'en' ? 'AR' : 'EN'}
        </span>
      </button>
    </div>
  );
}
