import React, { useState, useRef, useEffect } from 'react';
import { Language, LangCode, Translations } from '@/types';
import Icon from '@/components/Icon';

interface LanguageSwitcherProps {
  availableLanguages: Language[];
  currentLangCode: LangCode;
  onLanguageChange: (langCode: LangCode) => void;
  translations: Translations;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  availableLanguages,
  currentLangCode,
  onLanguageChange,
  translations
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const currentLanguage = availableLanguages.find(lang => lang.code === currentLangCode) || availableLanguages[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [wrapperRef]);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleSelectLanguage = (langCode: LangCode) => {
    onLanguageChange(langCode);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative hidden md:block">
      <button
        onClick={toggleDropdown}
        className="flex items-center justify-center px-3 py-2 rounded-md
                   bg-[var(--wc-card-bg)] text-[var(--wc-text-primary)] border border-[var(--wc-card-border)]
                   hover:bg-[var(--wc-accent-secondary)] transition-colors duration-200 text-sm"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={translations.selectLanguageDesktopLabel}
      >
        <span className="mr-1.5">{currentLanguage.code}</span>
        <Icon type="fontawesome" name="fa-chevron-down" className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} size="text-xs" />
      </button>
      {isOpen && (
        <ul
          className="absolute right-0 mt-2 w-48 origin-top-right rounded-md shadow-lg py-1
                     bg-[var(--wc-picker-bg)] border border-[var(--wc-card-border)] ring-1 ring-black ring-opacity-5 focus:outline-none z-50"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="language-toggle-btn"
        >
          {availableLanguages.map((lang) => (
            <li key={lang.code}>
              <button
                onClick={() => handleSelectLanguage(lang.code)}
                className={`block w-full text-left px-4 py-2 text-sm 
                           ${lang.code === currentLangCode 
                              ? 'bg-[var(--wc-accent-secondary)] text-[var(--wc-text-strong)] font-semibold' 
                              : 'text-[var(--wc-text-secondary)] hover:bg-[var(--wc-accent-secondary)] hover:text-[var(--wc-text-strong)]'}
                           transition-colors duration-150`}
                role="menuitem"
                aria-current={lang.code === currentLangCode ? "page" : undefined}
              >
                {lang.code} - {lang.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LanguageSwitcher;
