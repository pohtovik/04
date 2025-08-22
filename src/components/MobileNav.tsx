import React from 'react';
import { Language, LangCode, Translations } from '@/types';
import Icon from '@/components/Icon';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  availableLanguages: Language[];
  currentLangCode: LangCode;
  onLanguageChange: (langCode: LangCode) => void;
  translations: Translations;
}

const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  onClose,
  availableLanguages,
  currentLangCode,
  onLanguageChange,
  translations
}) => {
  if (!isOpen) return null;

  const handleSelectLanguage = (langCode: LangCode) => {
    onLanguageChange(langCode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-menu-title"
    >
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" aria-hidden="true" onClick={onClose}></div>
      <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm p-6 overflow-y-auto
                     bg-[var(--wc-bg-from)] border-l border-[var(--wc-card-border)] shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 id="mobile-menu-title" className="text-lg font-semibold text-[var(--wc-text-header)]">
            {translations.selectLanguageMobileTitle}
          </h2>
          <button
            type="button"
            className="-m-2.5 p-2.5 text-[var(--wc-text-primary)] hover:text-[var(--wc-text-strong)]"
            onClick={onClose}
            aria-label={translations.closeMenuButtonLabel}
          >
            <Icon type="fontawesome" name="fa-times" size="text-xl" />
          </button>
        </div>
        <ul role="menu" className="space-y-1">
          {availableLanguages.map((lang) => (
            <li key={lang.code}>
              <button
                onClick={() => handleSelectLanguage(lang.code)}
                className={`flex w-full items-center gap-x-3 rounded-md p-3 text-base leading-6 
                           ${lang.code === currentLangCode 
                              ? 'bg-[var(--wc-accent-secondary)] text-[var(--wc-text-strong)] font-semibold' 
                              : 'text-[var(--wc-text-primary)] hover:bg-[var(--wc-accent-secondary)] hover:text-[var(--wc-text-strong)]'}
                           transition-colors duration-150`}
                role="menuitem"
                aria-current={lang.code === currentLangCode ? "page" : undefined}
              >
                {lang.code} - {lang.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MobileNav;
