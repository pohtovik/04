import React, { useState, useRef, useEffect } from 'react';
import { Theme, Translations } from '@/types';
import Icon from '@/components/Icon';

interface ThemeSwitcherProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  translations: Translations;
}

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ theme, onThemeChange, translations }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const options: { name: Theme; label: string; icon: string }[] = [
    { name: 'light', label: translations.themeSwitcherLight, icon: 'light_mode' },
    { name: 'dark', label: translations.themeSwitcherDark, icon: 'dark_mode' },
    { name: 'auto', label: translations.themeSwitcherAuto, icon: 'brightness_auto' },
  ];

  // Close on click outside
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

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const togglePopover = () => setIsOpen(!isOpen);

  const handleThemeSelection = (newTheme: Theme) => {
    onThemeChange(newTheme);
    // Per spec, do not close popover on selection
  };
  
  const settingsIconColor = "text-[var(--wc-text-secondary)] dark:text-[var(--wc-text-primary)]";

  return (
    <div ref={wrapperRef} className="relative">
      <button
        onClick={togglePopover}
        className={`flex items-center justify-center w-10 h-10 rounded-lg 
                   bg-[var(--wc-card-bg)] ${settingsIconColor} border border-[var(--wc-card-border)]
                   hover:bg-[var(--wc-accent-secondary)] transition-colors duration-200`}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={translations.openThemeSettings}
        title={translations.openThemeSettings}
      >
        <Icon type="material" name="settings" size="text-xl" />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-auto origin-top-right rounded-xl p-1 z-50
                     bg-[var(--wc-card-bg)] dark:bg-[rgba(30,25,50,0.5)] dark:backdrop-blur-[10px]
                     border border-[var(--wc-card-border)] shadow-[0_4px_12px_rgba(0,0,0,0.1)]
                     dark:border-[rgba(255,255,255,0.1)]"
          role="dialog"
          aria-label="Theme settings"
        >
          <div className="flex items-center p-0.5 rounded-lg bg-[var(--wc-bg-from)] dark:bg-[rgba(13,11,26,0.7)]" role="radiogroup" aria-label="Theme switcher">
            {options.map((option) => (
              <button
                key={option.name}
                onClick={() => handleThemeSelection(option.name)}
                className={`relative px-2.5 py-1.5 rounded-md transition-colors duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-current focus-visible:ring-[var(--wc-accent-primary)]`}
                role="radio"
                aria-checked={theme === option.name}
                aria-label={option.label}
                title={option.label}
              >
                <span className={`relative z-10 flex items-center justify-center transition-colors duration-300
                  ${theme === option.name 
                      ? 'text-[var(--wc-accent-primary)] dark:text-white' 
                      : 'text-[var(--wc-text-secondary)] dark:text-[var(--wc-text-primary)] hover:text-[var(--wc-text-strong)]'
                  }`}>
                   <Icon type="material" name={option.icon} size="text-xl" ariaHidden={false} />
                </span>
                {theme === option.name && (
                   <span
                    className="absolute inset-0 z-0 bg-white dark:bg-[var(--wc-accent-primary)] rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-none animate-button-pop"
                   ></span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
