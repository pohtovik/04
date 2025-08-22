(function (React, ReactDOM) {
    'use strict';
  
    const { useState, useEffect, useRef, useCallback, StrictMode } = React;
  
    // --- From utils.ts ---
    const triggerHapticFeedback = (pattern = 5) => {
      if (typeof window !== 'undefined' && 'vibrate' in window.navigator) {
        try {
          navigator.vibrate(pattern);
        } catch (e) {
          // Silently fail if vibration is disabled.
        }
      }
    };
  
    const translate = (str, params = {}) => {
      if (!str) return '';
      let result = str;
      for (const key in params) {
        result = result.replace(new RegExp(`{${key}}`, 'g'), String(params[key]));
      }
      return result;
    };
  
    // --- From constants.ts ---
    const SLEEP_CYCLE_DURATION_MINUTES = 90;
    const DEFAULT_TIME_TO_FALL_ASLEEP_MINUTES = 15;
    const DEFAULT_INITIAL_TIME = { hour: 6, minute: 30, ampm: 'AM' };
    const AVAILABLE_LANGUAGES = [
        { name: 'English', code: 'EN', path: '/', hreflang: 'en', isDefault: true },
        { name: 'Русский', code: 'RU', path: '/ru/', hreflang: 'ru' },
        { name: 'Deutsch', code: 'DE', path: '/de/', hreflang: 'de' },
        { name: 'Français', code: 'FR', path: '/fr/', hreflang: 'fr' },
        { name: 'Italiano', code: 'IT', path: '/it/', hreflang: 'it' },
        { name: 'Español', code: 'ES', path: '/es/', hreflang: 'es' },
        { name: 'Português', code: 'PT', path: '/pt/', hreflang: 'pt' },
        { name: 'Nederlands', code: 'NL', path: '/nl/', hreflang: 'nl' },
        { name: 'Svenska', code: 'SV', path: '/se/', hreflang: 'sv' },
        { name: '中文', code: 'ZH', path: '/cn/', hreflang: 'zh-Hans' },
        { name: 'Bahasa Indonesia', code: 'ID', path: '/id/', hreflang: 'id' },
        { name: 'Tiếng Việt', code: 'VI', path: '/vn/', hreflang: 'vi' },
        { name: 'Türkçe', code: 'TR', path: '/tr/', hreflang: 'tr' },
        { name: 'Українська', code: 'UK', path: '/ua/', hreflang: 'uk' },
        { name: '日本語', code: 'JA', path: '/jp/', hreflang: 'ja' },
        { name: 'ไทย', code: 'TH', path: '/th/', hreflang: 'th' },
        { name: 'العربية', code: 'AR', path: '/ar/', hreflang: 'ar' },
        { name: 'Polski', code: 'PL', path: '/pl/', hreflang: 'pl' },
        { name: '한국어', code: 'KO', path: '/ko/', hreflang: 'ko' }
    ];
    const DEFAULT_LANG_CODE = AVAILABLE_LANGUAGES.find(lang => lang.isDefault)?.code || AVAILABLE_LANGUAGES[0].code;
  
    const View = { Calculator: 0, Results: 1 };
  
    // --- From components/Icon.tsx ---
    const Icon = ({ type, name, className = '', ariaHidden = true, ariaLabel, size }) => {
      if (type === 'fontawesome') {
        return React.createElement('i', {
          className: `fas ${name} ${size || ''} ${className}`,
          'aria-hidden': ariaHidden,
          'aria-label': ariaLabel,
        });
      }
      if (type === 'material') {
        return React.createElement('span', {
          className: `material-icons-outlined ${size || ''} ${className}`,
          'aria-hidden': ariaHidden,
          'aria-label': ariaLabel,
        }, name);
      }
      return null;
    };
  
    // --- From components/LanguageSwitcher.tsx ---
    const LanguageSwitcher = ({ availableLanguages, currentLangCode, onLanguageChange, translations }) => {
        const [isOpen, setIsOpen] = useState(false);
        const wrapperRef = useRef(null);
        const currentLanguage = availableLanguages.find(lang => lang.code === currentLangCode) || availableLanguages[0];

        useEffect(() => {
            function handleClickOutside(event) {
                if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                    setIsOpen(false);
                }
            }
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }, [wrapperRef]);

        const handleSelectLanguage = (langCode) => {
            onLanguageChange(langCode);
            setIsOpen(false);
        };

        return React.createElement('div', { ref: wrapperRef, className: "relative hidden md:block" },
            React.createElement('button', {
                onClick: () => setIsOpen(!isOpen),
                className: "flex items-center justify-center px-3 py-2 rounded-md bg-[var(--wc-card-bg)] text-[var(--wc-text-primary)] border border-[var(--wc-card-border)] hover:bg-[var(--wc-accent-secondary)] transition-colors duration-200 text-sm",
                'aria-expanded': isOpen,
                'aria-haspopup': "true",
                'aria-label': translations.selectLanguageDesktopLabel
            },
                React.createElement('span', { className: "mr-1.5" }, currentLanguage.code),
                React.createElement(Icon, { type: "fontawesome", name: "fa-chevron-down", className: `transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`, size: "text-xs" })
            ),
            isOpen && React.createElement('ul', {
                className: "absolute right-0 mt-2 w-48 origin-top-right rounded-md shadow-lg py-1 bg-[var(--wc-picker-bg)] border border-[var(--wc-card-border)] ring-1 ring-black ring-opacity-5 focus:outline-none z-50",
                role: "menu",
                'aria-orientation': "vertical",
            },
                ...availableLanguages.map(lang => React.createElement('li', { key: lang.code },
                    React.createElement('button', {
                        onClick: () => handleSelectLanguage(lang.code),
                        className: `block w-full text-left px-4 py-2 text-sm ${lang.code === currentLangCode ? 'bg-[var(--wc-accent-secondary)] text-[var(--wc-text-strong)] font-semibold' : 'text-[var(--wc-text-secondary)] hover:bg-[var(--wc-accent-secondary)] hover:text-[var(--wc-text-strong)]'} transition-colors duration-150`,
                        role: "menuitem",
                    }, `${lang.code} - ${lang.name}`)
                ))
            )
        );
    };

    // --- From components/MobileNav.tsx ---
    const MobileNav = ({ isOpen, onClose, availableLanguages, currentLangCode, onLanguageChange, translations }) => {
        if (!isOpen) return null;

        const handleSelectLanguage = (langCode) => {
            onLanguageChange(langCode);
            onClose();
        };

        return React.createElement('div', { className: "fixed inset-0 z-40 md:hidden", role: "dialog", 'aria-modal': "true" },
            React.createElement('div', { className: "fixed inset-0 bg-black/30 backdrop-blur-sm", 'aria-hidden': "true", onClick: onClose }),
            React.createElement('div', { className: "fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm p-6 overflow-y-auto bg-[var(--wc-bg-from)] border-l border-[var(--wc-card-border)] shadow-xl" },
                React.createElement('div', { className: "flex items-center justify-between mb-6" },
                    React.createElement('h2', { className: "text-lg font-semibold text-[var(--wc-text-header)]" }, translations.selectLanguageMobileTitle),
                    React.createElement('button', {
                        type: "button",
                        className: "-m-2.5 p-2.5 text-[var(--wc-text-primary)] hover:text-[var(--wc-text-strong)]",
                        onClick: onClose,
                        'aria-label': translations.closeMenuButtonLabel
                    }, React.createElement(Icon, { type: "fontawesome", name: "fa-times", size: "text-xl" }))
                ),
                React.createElement('ul', { role: "menu", className: "space-y-1" },
                    ...availableLanguages.map(lang => React.createElement('li', { key: lang.code },
                        React.createElement('button', {
                            onClick: () => handleSelectLanguage(lang.code),
                            className: `flex w-full items-center gap-x-3 rounded-md p-3 text-base leading-6 ${lang.code === currentLangCode ? 'bg-[var(--wc-accent-secondary)] text-[var(--wc-text-strong)] font-semibold' : 'text-[var(--wc-text-primary)] hover:bg-[var(--wc-accent-secondary)] hover:text-[var(--wc-text-strong)]'} transition-colors duration-150`,
                            role: "menuitem"
                        }, `${lang.code} - ${lang.name}`)
                    ))
                )
            )
        );
    };

    // --- From components/ThemeSwitcher.tsx ---
    const ThemeSwitcher = ({ theme, onThemeChange, translations }) => {
        const [isOpen, setIsOpen] = useState(false);
        const wrapperRef = useRef(null);
        const options = [
            { name: 'light', label: translations.themeSwitcherLight, icon: 'light_mode' },
            { name: 'dark', label: translations.themeSwitcherDark, icon: 'dark_mode' },
            { name: 'auto', label: translations.themeSwitcherAuto, icon: 'brightness_auto' },
        ];
        
        useEffect(() => {
            const handleClickOutside = (event) => {
                if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setIsOpen(false);
            };
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }, [wrapperRef]);
        
        return React.createElement('div', { ref: wrapperRef, className: "relative" },
            React.createElement('button', {
                onClick: () => setIsOpen(!isOpen),
                className: "flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--wc-card-bg)] text-[var(--wc-text-secondary)] dark:text-[var(--wc-text-primary)] border border-[var(--wc-card-border)] hover:bg-[var(--wc-accent-secondary)] transition-colors duration-200",
                'aria-expanded': isOpen, 'aria-haspopup': "true", 'aria-label': translations.openThemeSettings, title: translations.openThemeSettings
            }, React.createElement(Icon, { type: "material", name: "settings", size: "text-xl" })),
            isOpen && React.createElement('div', {
                className: "absolute right-0 mt-2 w-auto origin-top-right rounded-xl p-1 z-50 bg-[var(--wc-card-bg)] dark:bg-[rgba(30,25,50,0.5)] dark:backdrop-blur-[10px] border border-[var(--wc-card-border)] shadow-[0_4px_12px_rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)]",
                role: "dialog"
            },
                React.createElement('div', { className: "flex items-center p-0.5 rounded-lg bg-[var(--wc-bg-from)] dark:bg-[rgba(13,11,26,0.7)]", role: "radiogroup" },
                    ...options.map(option => React.createElement('button', {
                        key: option.name,
                        onClick: () => onThemeChange(option.name),
                        className: "relative px-2.5 py-1.5 rounded-md transition-colors duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-current focus-visible:ring-[var(--wc-accent-primary)]",
                        role: "radio",
                        'aria-checked': theme === option.name,
                        title: option.label
                    },
                        React.createElement('span', { className: `relative z-10 flex items-center justify-center transition-colors duration-300 ${theme === option.name ? 'text-[var(--wc-accent-primary)] dark:text-white' : 'text-[var(--wc-text-secondary)] dark:text-[var(--wc-text-primary)] hover:text-[var(--wc-text-strong)]'}` },
                            React.createElement(Icon, { type: "material", name: option.icon, size: "text-xl", ariaHidden: false })
                        ),
                        theme === option.name && React.createElement('span', { className: "absolute inset-0 z-0 bg-white dark:bg-[var(--wc-accent-primary)] rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-none animate-button-pop" })
                    ))
                )
            )
        );
    };

    // --- From components/TimePicker/TimeColumn.tsx ---
    const TimeColumn = ({ id, values, selectedValue, onValueChange, label, itemHeight = 44, columnHeight = 220, scrollBehavior = 'auto' }) => {
        const scrollRef = useRef(null);
        const itemRefs = useRef([]);
        const isWheelingRef = useRef(false);
        const paddingInItems = Math.max(0, Math.floor(((columnHeight - itemHeight) / 2) / itemHeight));

        const snapToValue = useCallback((val, behavior = 'smooth') => {
            const element = scrollRef.current;
            if (!element) return;
            const selectedIndex = values.findIndex(v => String(v) === String(val));
            if (selectedIndex !== -1) {
                const targetItem = itemRefs.current[selectedIndex + paddingInItems];
                if (targetItem) {
                    const offset = targetItem.offsetTop - element.offsetTop - (element.clientHeight / 2) + (targetItem.clientHeight / 2);
                    element.scrollTo({ top: offset, behavior });
                }
            }
        }, [values, paddingInItems]);

        useEffect(() => { itemRefs.current = Array(values.length + paddingInItems * 2).fill(null); }, [values, paddingInItems]);
        useEffect(() => { snapToValue(selectedValue, scrollBehavior); }, [selectedValue, scrollBehavior, snapToValue]);

        const handleScroll = useCallback(() => {
            if (isWheelingRef.current) return;
            const element = scrollRef.current;
            if (!element) return;
            const highlightCenterY = element.scrollTop + element.clientHeight / 2;
            let closestItemIndex = -1, minDistance = Infinity;
            itemRefs.current.forEach((item, index) => {
                if (item) {
                    const itemValueIndex = index - paddingInItems;
                    if (itemValueIndex >= 0 && itemValueIndex < values.length) {
                        const distance = Math.abs((item.offsetTop - element.offsetTop + item.clientHeight / 2) - highlightCenterY);
                        if (distance < minDistance) {
                            minDistance = distance;
                            closestItemIndex = itemValueIndex;
                        }
                    }
                }
            });
            if (closestItemIndex !== -1 && String(values[closestItemIndex]) !== String(selectedValue)) {
                onValueChange(values[closestItemIndex]);
            }
        }, [onValueChange, selectedValue, values, paddingInItems]);

        useEffect(() => {
            const element = scrollRef.current;
            if (!element) return;
            let scrollTimeout;
            const debouncedScrollHandler = () => {
                clearTimeout(scrollTimeout);
                scrollTimeout = window.setTimeout(() => { if (!isWheelingRef.current) handleScroll(); }, 150);
            };
            element.addEventListener('scroll', debouncedScrollHandler, { passive: true });
            return () => { clearTimeout(scrollTimeout); element.removeEventListener('scroll', debouncedScrollHandler); };
        }, [handleScroll]);

        useEffect(() => {
            const column = scrollRef.current;
            if (!column) return;
            const handleWheel = (e) => {
                e.preventDefault();
                isWheelingRef.current = true;
                const currentIndex = values.findIndex(v => String(v) === String(selectedValue));
                if (currentIndex === -1) { isWheelingRef.current = false; return; }
                let newIndex = currentIndex;
                if (e.deltaY > 0) newIndex = Math.min(values.length - 1, currentIndex + 1);
                else if (e.deltaY < 0) newIndex = Math.max(0, currentIndex - 1);
                if (newIndex !== currentIndex) { onValueChange(values[newIndex]); triggerHapticFeedback(1); }
                setTimeout(() => { isWheelingRef.current = false; }, 50);
            };
            column.addEventListener('wheel', handleWheel, { passive: false });
            return () => column.removeEventListener('wheel', handleWheel);
        }, [values, selectedValue, onValueChange, snapToValue]);
        
        const renderTimeValue = (indexInRefs, isSpacer) => {
            const actualValue = isSpacer ? null : values[indexInRefs - paddingInItems];
            const isSelected = !isSpacer && actualValue !== null && String(actualValue) === String(selectedValue);
            const handleClick = () => { if (!isSpacer && actualValue !== null) { onValueChange(actualValue); triggerHapticFeedback(5); } };
            
            return React.createElement('div', {
                key: isSpacer ? `spacer-${id}-${indexInRefs}` : `${id}-${actualValue}-${indexInRefs}`,
                ref: (el) => { itemRefs.current[indexInRefs] = el; },
                className: `flex items-center justify-center w-full shrink-0 text-center cursor-pointer select-none transition-all duration-200 ease-out h-[${itemHeight}px] min-h-[${itemHeight}px] ${isSpacer ? 'opacity-0 pointer-events-none' : 'opacity-70'} ${isSelected ? 'text-[var(--wc-picker-text-selected)] text-[1.5rem] md:text-[2rem] font-bold opacity-100' : 'text-[var(--wc-picker-text-default)] text-[1.125rem] md:text-[1.3rem]'} scroll-snap-align-center`,
                onClick: handleClick,
                role: "option",
                'aria-selected': !isSpacer && isSelected,
            }, isSpacer ? '00' : (typeof actualValue === 'number' && id.includes('minute')) ? String(actualValue).padStart(2, '0') : String(actualValue));
        };

        return React.createElement('div', {
            id: id, ref: scrollRef, className: "h-full w-[60px] md:w-[85px] overflow-y-scroll snap-y snap-mandatory no-scrollbar relative z-0",
            'aria-label': label, role: "listbox", tabIndex: 0,
        },
            ...Array(paddingInItems).fill(null).map((_, i) => renderTimeValue(i, true)),
            ...values.map((_, i) => renderTimeValue(i + paddingInItems, false)),
            ...Array(paddingInItems).fill(null).map((_, i) => renderTimeValue(i + values.length + paddingInItems, true))
        );
    };

    // --- From components/TimePicker/TimePicker.tsx ---
    const TimePicker = ({ selectedTime, onTimeChange, itemHeight = 44, pickerHeight = 220 }) => {
        const [animatedDisplayTime, setAnimatedDisplayTime] = useState(selectedTime);
        const [currentScrollBehavior, setCurrentScrollBehavior] = useState('auto');
        const initialAnimationAttemptedRef = useRef(false);
        
        useEffect(() => {
            if (initialAnimationAttemptedRef.current) return;
            initialAnimationAttemptedRef.current = true;

            if (selectedTime.hour === DEFAULT_INITIAL_TIME.hour && selectedTime.minute === DEFAULT_INITIAL_TIME.minute && selectedTime.ampm === DEFAULT_INITIAL_TIME.ampm) {
                setAnimatedDisplayTime({ hour: 1, minute: 0, ampm: 'AM' });
                const startTimer = setTimeout(() => {
                    setCurrentScrollBehavior('smooth');
                    setAnimatedDisplayTime(DEFAULT_INITIAL_TIME);
                    const endTimer = setTimeout(() => setCurrentScrollBehavior('auto'), 250);
                    return () => clearTimeout(endTimer);
                }, 50);
                return () => clearTimeout(startTimer);
            } else {
                setAnimatedDisplayTime(selectedTime);
                setCurrentScrollBehavior('auto');
            }
        }, []);

        useEffect(() => {
            if (initialAnimationAttemptedRef.current) {
                if (selectedTime.hour !== animatedDisplayTime.hour || selectedTime.minute !== animatedDisplayTime.minute || selectedTime.ampm !== animatedDisplayTime.ampm) {
                    setAnimatedDisplayTime(selectedTime);
                    setCurrentScrollBehavior('auto');
                }
            }
        }, [selectedTime, animatedDisplayTime]);
        
        const handleTimePartChange = (part) => {
            const newTime = { ...animatedDisplayTime, ...part };
            if (currentScrollBehavior === 'smooth') setCurrentScrollBehavior('auto');
            setAnimatedDisplayTime(newTime);
            onTimeChange(newTime);
        };
        
        return React.createElement('div', {
            className: "relative flex justify-center items-center gap-px p-2 rounded-xl bg-[var(--wc-picker-bg)] border border-[var(--wc-card-border)] shadow-[inset_0_2px_4px_0_rgba(0,0,0,0.2)] overflow-hidden w-[280px] md:w-[380px]",
            style: { height: `${pickerHeight}px` }
        },
            React.createElement('div', { className: "absolute inset-0 pointer-events-none z-[2] bg-[linear-gradient(to_bottom,var(--wc-picker-bg)_0%,transparent_30%,transparent_70%,var(--wc-picker-bg)_100%)]" }),
            React.createElement('div', { className: "absolute left-0 right-0 top-1/2 -translate-y-1/2 z-[1] pointer-events-none bg-[var(--wc-picker-highlight-bg)] border-t border-b border-[var(--wc-picker-highlight-border)]", style: { height: `${itemHeight}px` } }),
            React.createElement(TimeColumn, { id: "hours-column", values: Array.from({ length: 12 }, (_, i) => i + 1), selectedValue: animatedDisplayTime.hour, onValueChange: (h) => handleTimePartChange({ hour: Number(h) }), label: "Hours", itemHeight, columnHeight: pickerHeight, scrollBehavior: currentScrollBehavior }),
            React.createElement('span', { className: "text-[1.5rem] md:text-[2.2rem] font-bold text-[var(--wc-text-strong)] self-center z-[1] mx-0.5" }, ":"),
            React.createElement(TimeColumn, { id: "minutes-column", values: Array.from({ length: 60 }, (_, i) => i), selectedValue: animatedDisplayTime.minute, onValueChange: (m) => handleTimePartChange({ minute: Number(m) }), label: "Minutes", itemHeight, columnHeight: pickerHeight, scrollBehavior: currentScrollBehavior }),
            React.createElement(TimeColumn, { id: "ampm-column", values: ['AM', 'PM'], selectedValue: animatedDisplayTime.ampm, onValueChange: (a) => handleTimePartChange({ ampm: a }), label: "AM/PM", itemHeight, columnHeight: pickerHeight, scrollBehavior: currentScrollBehavior })
        );
    };

    // --- From components/CalculatorForm.tsx ---
    const CalculatorForm = ({ onCalculateBedtime, onCalculateWakeup, translations, timeToFallAsleep, onTimeToFallAsleepChange }) => {
        const [selectedTime, setSelectedTime] = useState(DEFAULT_INITIAL_TIME);
        
        return React.createElement('div', { className: "bg-[var(--wc-card-bg)] backdrop-blur-sm border border-[var(--wc-card-border)] rounded-3xl p-6 shadow-[var(--wc-card-shadow)] mb-10" },
            React.createElement('div', { className: "flex flex-col items-center mb-10" },
                React.createElement('h2', { className: "text-[var(--wc-accent-step)] text-xl md:text-2xl font-semibold mb-4 text-center" }, translations.wakeUpTimeQuestion),
                React.createElement(TimePicker, { selectedTime, onTimeChange: setSelectedTime })
            ),
            React.createElement('div', { className: "mb-6" },
                React.createElement('label', { htmlFor: "timeToFallAsleep", className: "block text-center text-[var(--wc-accent-step)] mb-2 text-base md:text-lg" }, translations.timeToFallAsleepLabel),
                React.createElement('div', { className: "flex items-center justify-center max-w-xs mx-auto" },
                    React.createElement('input', { type: "number", id: "timeToFallAsleep", value: timeToFallAsleep, onChange: (e) => onTimeToFallAsleepChange(isNaN(parseInt(e.target.value, 10)) ? 0 : parseInt(e.target.value, 10)), min: "0", max: "120", className: "w-20 px-3 py-2 text-center rounded-l-lg border-r-0 bg-[var(--wc-input-bg)] text-[var(--wc-text-strong)] border border-[var(--wc-input-border)] focus:outline-none focus:ring-2 focus:ring-[var(--wc-input-focus-ring)] focus:z-10 text-base" }),
                    React.createElement('span', { className: "px-3 py-2 rounded-r-lg bg-[var(--wc-input-span-bg)] text-[var(--wc-text-primary)] border border-l-0 border-[var(--wc-input-border)] text-base" }, translations.minutesUnit)
                )
            ),
            React.createElement('div', { className: "flex flex-col gap-4 max-w-sm mx-auto mt-8" },
                React.createElement('button', {
                    onClick: () => { triggerHapticFeedback(); onCalculateBedtime(selectedTime, timeToFallAsleep); },
                    className: "flex items-center justify-center w-full gap-2 px-6 py-3 rounded-lg font-semibold bg-[var(--wc-accent-secondary)] border border-[var(--wc-card-border)] text-[var(--wc-accent-step)] hover:brightness-110 transition-all duration-200 ease-in-out shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-base md:text-lg dark:bg-gradient-to-br dark:from-white/[.075] dark:to-white/[.2] dark:border-white/25 dark:text-white dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] dark:hover:from-white/15 dark:hover:to-white/25 dark:hover:border-white/35"
                }, React.createElement(Icon, { type: "fontawesome", name: "fa-bed", className: "text-xl" }), React.createElement('span', null, translations.calculateBedtimeButton)),
                React.createElement('p', { className: "text-center text-sm text-[var(--wc-text-secondary)]" }, translations.planningToSleepNowText),
                React.createElement('button', {
                    onClick: () => { triggerHapticFeedback(); onCalculateWakeup(timeToFallAsleep); },
                    className: "flex items-center justify-center w-full gap-2 px-6 py-3 rounded-lg font-semibold bg-[var(--wc-accent-secondary)] border border-[var(--wc-card-border)] text-[var(--wc-accent-step)] hover:brightness-110 transition-all duration-200 ease-in-out shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-base md:text-lg dark:bg-gradient-to-br dark:from-white/[.075] dark:to-white/[.2] dark:border-white/25 dark:text-white dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] dark:hover:from-white/15 dark:hover:to-white/25 dark:hover:border-white/35"
                }, React.createElement(Icon, { type: "fontawesome", name: "fa-bell", className: "text-xl" }), React.createElement('span', null, translations.calculateWakeupButton))
            )
        );
    };

    // --- From components/ResultCard.tsx ---
    const formatTime = (date, includeAmPmSpan = false) => {
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        const minutesStr = minutes.toString().padStart(2, '0');
        const timeString = `${hours}:${minutesStr}`;
        if (includeAmPmSpan) return `${timeString}<span class="text-xs font-semibold opacity-80 ml-1">${ampm}</span>`;
        return `${timeString} ${ampm}`;
    };

    const ResultCard = ({ result, translations, style }) => {
        const { time, cycles, sleepScore } = result;
        let qualityClass = 'bg-[var(--wc-result-bad-bg)] text-[var(--wc-text-muted)]',
            indicatorColor = 'bg-[var(--indicator-bad-color)]',
            emoji = translations.resultCardEmojiShort,
            qualityText = translations.resultCardQualityShort;

        if (cycles >= 5) {
            qualityClass = 'bg-[var(--wc-result-best-bg)] text-[var(--wc-text-strong)]';
            indicatorColor = 'bg-[var(--indicator-good-color)]';
            emoji = translations.resultCardEmojiExcellent;
            qualityText = translations.resultCardQualityExcellent;
        } else if (cycles >= 3) {
            qualityClass = 'bg-[var(--wc-result-good-bg)] text-[var(--wc-text-medium)]';
            indicatorColor = 'bg-[var(--indicator-ok-color)]';
            emoji = translations.resultCardEmojiGood;
            qualityText = translations.resultCardQualityGood;
        }

        const detailsTextColor = cycles >= 5 ? 'text-[var(--wc-text-medium)]' : 'text-[var(--wc-text-muted)] opacity-80';
        const formattedTimeHtml = formatTime(time, true);
        const formattedTimeSr = formatTime(time, false);
        const sleepDurationHours = (cycles * 90 / 60).toFixed(1);

        return React.createElement('div', {
            className: `result-card flex flex-col items-center text-center p-3 md:p-4 rounded-xl w-full min-h-[9.5em] md:min-h-[10.5em] ${qualityClass} animate-card-fly-in`,
            role: "listitem",
            style: style
        }, React.createElement('div', { className: "result-card__content w-full h-full flex flex-col items-center text-center" },
            React.createElement('div', { className: "flex-grow flex flex-col items-center justify-center" },
                React.createElement('div', { className: `w-2.5 h-2.5 md:w-3 md:h-3 rounded-full mb-1.5 md:mb-2 ${indicatorColor}`, 'aria-hidden': "true" }),
                React.createElement('span', { className: "text-xl md:text-2xl mb-1 md:mb-1.5", 'aria-hidden': "true" }, emoji),
                React.createElement('p', { className: "text-lg md:text-xl font-bold mb-0.5", dangerouslySetInnerHTML: { __html: formattedTimeHtml } }),
                React.createElement('div', { className: `flex flex-col items-center text-xs md:text-sm leading-tight ${detailsTextColor}` },
                    React.createElement('span', null, translate(translations.resultCardSleepCycles, { cycles })),
                    React.createElement('span', null, translate(translations.resultCardSleepDuration, { duration: sleepDurationHours }))
                )
            ),
            React.createElement('div', { className: `mt-2 pt-2 border-t w-full ${cycles >= 5 ? 'border-white/20' : 'border-white/10'}` },
                React.createElement('div', { className: `text-xs uppercase tracking-wider font-medium ${detailsTextColor} opacity-80` }, translations.resultCardSleepScoreLabel),
                React.createElement('div', { className: "text-base font-bold text-[var(--wc-text-strong)]" }, translate(translations.resultCardSleepScoreValue, { score: sleepScore }))
            )
        ), React.createElement('span', { className: "sr-only" }, translate(translations.resultCardSrText, { time: formattedTimeSr, quality: qualityText, cycles, duration: sleepDurationHours, score: sleepScore })));
    };

    // --- From components/ResultsDisplay.tsx ---
    const ResultsDisplay = ({ results, calculationType, originalQueryTime, timeToFallAsleep, onBack, translations }) => {
        const title = calculationType === 'bedtime' ? translations.resultsTitleBedtime : translations.resultsTitleWakeup;
        const iconName = calculationType === 'bedtime' ? 'bed' : 'alarm';

        let introText = "";
        if (originalQueryTime) {
            if (calculationType === 'bedtime' && originalQueryTime instanceof Object && 'hour' in originalQueryTime) {
                const queryDate = new Date();
                queryDate.setHours(originalQueryTime.ampm === 'PM' && originalQueryTime.hour !== 12 ? originalQueryTime.hour + 12 : (originalQueryTime.ampm === 'AM' && originalQueryTime.hour === 12 ? 0 : originalQueryTime.hour), originalQueryTime.minute, 0, 0);
                introText = translate(translations.resultsIntroBedtime, { wakeUpTime: formatTime(queryDate), fallAsleepMinutes: timeToFallAsleep });
            } else if (calculationType === 'wakeup' && originalQueryTime instanceof Date) {
                introText = translate(translations.resultsIntroWakeup, { currentTime: formatTime(originalQueryTime), fallAsleepMinutes: timeToFallAsleep });
            }
        }
        
        const handleAddToCalendar = () => {
            if (calculationType !== 'bedtime' || !results.length || !originalQueryTime || !('hour' in originalQueryTime)) return;
            const bestBedtimeResult = results[0]; 
            const bedtime = bestBedtimeResult.time;
            const reminderTime = new Date(bedtime.getTime() - 15 * 60 * 1000);
            const eventEndTime = new Date(reminderTime.getTime() + 30 * 60 * 1000);
            const toUTCString = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
            const wakeUpDate = new Date();
            const queryTime = originalQueryTime;
            let hour24 = queryTime.hour;
            if (queryTime.ampm === 'PM' && queryTime.hour !== 12) hour24 += 12;
            else if (queryTime.ampm === 'AM' && queryTime.hour === 12) hour24 = 0;
            wakeUpDate.setHours(hour24, queryTime.minute, 0, 0);
            const description = translate(translations.calendarEventDescription, {
                bedtime: formatTime(bedtime, false),
                wakeUpTime: formatTime(wakeUpDate, false)
            });
            const icsContent = [
                'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT',
                `DTSTART:${toUTCString(reminderTime)}`, `DTEND:${toUTCString(eventEndTime)}`,
                `SUMMARY:${translations.calendarEventTitle}`, `DESCRIPTION:${description}`,
                'END:VEVENT', 'END:VCALENDAR'
            ].join('\r\n');
            const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'sleep_reminder.ics');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        };
      
        return React.createElement('div', { className: "bg-[var(--wc-card-bg)] backdrop-blur-sm border border-[var(--wc-card-border)] rounded-3xl p-6 shadow-[var(--wc-card-shadow)] mb-10", 'aria-live': "polite" },
            React.createElement('h2', { className: "flex items-center justify-center gap-2 text-xl md:text-2xl font-semibold mb-4 text-center text-[var(--wc-text-header)]" },
                React.createElement(Icon, { type: "material", name: iconName, className: "text-[var(--wc-accent-primary)] text-2xl md:text-3xl" }),
                title
            ),
            introText && React.createElement('p', { className: "mb-6 text-center text-[var(--wc-text-secondary)] text-sm md:text-base", dangerouslySetInnerHTML: { __html: introText } }),
            React.createElement('div', { className: "grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 max-w-md mx-auto", role: "list" },
                ...results.map((result, index) => React.createElement(ResultCard, { key: index, result, translations, style: { animationDelay: `${100 + index * 75}ms` } }))
            ),
            calculationType === 'bedtime' && React.createElement('div', { className: "flex justify-center mt-6" },
                React.createElement('button', {
                    onClick: handleAddToCalendar,
                    className: "flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold bg-[var(--wc-accent-secondary)] border border-[var(--wc-card-border)] text-[var(--wc-accent-step)] hover:brightness-110 transition-all duration-200 ease-in-out shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs md:text-sm dark:bg-gradient-to-br dark:from-white/[.075] dark:to-white/[.2] dark:border-white/25 dark:text-white dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] dark:hover:from-white/15 dark:hover:to-white/25 dark:hover:border-white/35",
                    'aria-label': translations.addCalendarReminderButton
                },
                    React.createElement(Icon, { type: "material", name: "calendar_add_on", className: "text-lg" }),
                    React.createElement('span', null, translations.addCalendarReminderButton)
                )
            ),
            React.createElement('p', { className: "mt-6 text-center text-[var(--wc-text-secondary)] text-xs md:text-sm" }, translations.resultsExplanation),
            React.createElement('button', {
                onClick: onBack,
                className: "flex items-center justify-center gap-2 px-6 py-3 mt-6 mx-auto rounded-lg font-semibold bg-[var(--wc-accent-secondary)] text-[var(--wc-text-strong)] hover:bg-[var(--wc-accent-primary-hover)] transition-colors duration-200 ease-in-out shadow-md hover:shadow-lg text-sm md:text-base",
                'aria-label': translations.backToCalculatorButton,
            }, React.createElement(Icon, { type: "material", name: "arrow_back" }), React.createElement('span', null, translations.backToCalculatorButton))
        );
    };

    // --- From components/SleepInfo.tsx ---
    const SleepInfo = ({ translations }) => {
        return React.createElement('div', { className: "bg-[var(--wc-card-bg)] backdrop-blur-sm border border-[var(--wc-card-border)] rounded-3xl p-6 shadow-[var(--wc-card-shadow)] mb-10" },
            React.createElement('p', { className: "text-base md:text-lg text-[var(--wc-text-secondary)] mb-6 text-center" }, translations.subHeading),
            React.createElement('h2', { className: "flex items-center gap-2 text-xl md:text-2xl font-semibold mb-4 text-[var(--wc-text-header)]" },
                React.createElement(Icon, { type: "material", name: "lightbulb", className: "text-[var(--wc-accent-primary)] text-2xl md:text-3xl" }),
                translations.sleepInfoTitle
            ),
            React.createElement('p', { className: "mb-6 text-[var(--wc-text-secondary)] text-sm md:text-base" }, translations.sleepInfoParagraph),
            React.createElement('div', { className: "grid grid-cols-1 md:grid-cols-2 gap-6" },
                ...translations.infoItems.map((item, index) => React.createElement('div', { key: index, className: "flex gap-3 items-start" },
                    React.createElement(Icon, { type: "material", name: item.icon, className: "text-[var(--wc-accent-primary)] text-2xl mt-1 shrink-0" }),
                    React.createElement('div', null,
                        React.createElement('h3', { className: "font-semibold mb-1 text-[var(--wc-text-strong)] text-base md:text-lg" }, item.title),
                        React.createElement('p', { className: "text-[var(--wc-text-secondary)] text-xs md:text-sm" }, item.description)
                    )
                ))
            )
        );
    };

    // --- From components/Header.tsx ---
    const Header = ({ translations }) => {
        return React.createElement('header', { className: "text-center mb-8 md:mb-10 pt-12 md:pt-10" },
            React.createElement('h1', { className: "text-3xl sm:text-4xl lg:text-5xl font-medium mb-2 tracking-tight leading-snug [word-spacing:.025em] text-[var(--wc-text-strong)]" }, translations.mainHeading)
        );
    };

    // --- From components/Footer.tsx ---
    const Footer = ({ translations }) => {
        const currentYear = new Date().getFullYear();
        return React.createElement('footer', { className: "text-center text-xs sm:text-sm mt-10 text-[var(--wc-text-secondary)] pb-4" },
            React.createElement('p', null, translate(translations.footerText, { year: currentYear }))
        );
    };
  
    // --- From App.tsx ---
    const getSleepScore = (cycles) => {
        const scores = { 6: 100, 5: 90, 4: 75, 3: 60, 2: 40, 1: 20 };
        return scores[cycles] || 0;
    };
  
    function App() {
        const [view, setView] = useState(View.Calculator);
        const [animationClass, setAnimationClass] = useState('view-fade-in');
        const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
        const [isScrolled, setIsScrolled] = useState(false);
        
        const [theme, setTheme] = useState('auto');
        // Data is passed from WordPress via wp_localize_script
        const [translations] = useState(window.wpSleepCalculator.translations);
        const [langCode] = useState(window.wpSleepCalculator.initialLangCode);
        const [timeToFallAsleep, setTimeToFallAsleep] = useState(DEFAULT_TIME_TO_FALL_ASLEEP_MINUTES);

        const [results, setResults] = useState([]);
        const [calculationType, setCalculationType] = useState('bedtime');
        const [originalQueryTime, setOriginalQueryTime] = useState();

        useEffect(() => {
            const savedLang = localStorage.getItem('sleep-calculator-lang');
            if (savedLang && savedLang !== langCode && AVAILABLE_LANGUAGES.some(l => l.code === savedLang)) {
                const langInfo = AVAILABLE_LANGUAGES.find(l => l.code === savedLang);
                if (langInfo && window.location.pathname !== langInfo.path) {
                    window.location.pathname = langInfo.path;
                }
            }
            const storedTheme = localStorage.getItem('sleep-calculator-theme') || 'auto';
            setTheme(storedTheme);
            const savedFallAsleepTime = localStorage.getItem('sleep-calculator-fall-asleep-time');
            if (savedFallAsleepTime !== null) {
                const parsed = parseInt(savedFallAsleepTime, 10);
                if (!isNaN(parsed) && parsed >= 0) setTimeToFallAsleep(parsed);
            }
        }, []);
        
        useEffect(() => {
            const root = document.documentElement;
            let effectiveTheme = theme;
            if (theme === 'auto') {
                const hour = new Date().getHours();
                effectiveTheme = (hour >= 19 || hour < 7) ? 'dark' : 'light';
            }
            root.classList.toggle('dark', effectiveTheme === 'dark');
        }, [theme]);

        useEffect(() => {
            const handleScroll = () => setIsScrolled(window.scrollY > 0);
            window.addEventListener('scroll', handleScroll, { passive: true });
            handleScroll();
            return () => window.removeEventListener('scroll', handleScroll);
        }, []);

        const handleThemeChange = (newTheme) => {
            setTheme(newTheme);
            localStorage.setItem('sleep-calculator-theme', newTheme);
        };
        
        const handleLanguageChange = (code) => {
            const langInfo = AVAILABLE_LANGUAGES.find(l => l.code === code);
            if (langInfo) {
                localStorage.setItem('sleep-calculator-lang', code);
                window.location.pathname = langInfo.path;
            }
        };
        
        const handleSetTimeToFallAsleep = (minutes) => {
            setTimeToFallAsleep(minutes);
            localStorage.setItem('sleep-calculator-fall-asleep-time', String(minutes));
        };
        
        const changeView = (newView, newAnimation) => {
            if (view === newView) return;
            setAnimationClass('view-fade-out');
            setTimeout(() => {
                setView(newView);
                setAnimationClass(newAnimation);
                window.scrollTo(0, 0);
            }, 400);
        };

        const calculateTimes = (baseTime, direction) => {
            const calculatedTimes = [];
            for (let i = 6; i >= 1; i--) {
                const time = new Date(baseTime.getTime());
                const adjustment = i * SLEEP_CYCLE_DURATION_MINUTES * 60 * 1000;
                if (direction === 'subtract') time.setTime(time.getTime() - adjustment);
                else time.setTime(time.getTime() + adjustment);
                calculatedTimes.push({ time, cycles: i, sleepScore: getSleepScore(i) });
            }
            return direction === 'subtract' ? calculatedTimes : calculatedTimes.reverse();
        };

        const handleCalculateBedtime = (wakeUpTime, fallAsleepMinutes) => {
            const targetWakeUpDate = new Date();
            let hour24 = wakeUpTime.hour;
            if (wakeUpTime.ampm === 'PM' && wakeUpTime.hour !== 12) hour24 += 12;
            else if (wakeUpTime.ampm === 'AM' && wakeUpTime.hour === 12) hour24 = 0;
            targetWakeUpDate.setHours(hour24, wakeUpTime.minute, 0, 0);
            const baseTime = new Date(targetWakeUpDate.getTime() - fallAsleepMinutes * 60 * 1000);
            setResults(calculateTimes(baseTime, 'subtract'));
            setCalculationType('bedtime');
            setOriginalQueryTime(wakeUpTime);
            handleSetTimeToFallAsleep(fallAsleepMinutes);
            changeView(View.Results, 'view-slide-in-up');
        };

        const handleCalculateWakeup = (fallAsleepMinutes) => {
            const now = new Date();
            const baseTime = new Date(now.getTime() + fallAsleepMinutes * 60 * 1000);
            setResults(calculateTimes(baseTime, 'add'));
            setCalculationType('wakeup');
            setOriginalQueryTime(now);
            handleSetTimeToFallAsleep(fallAsleepMinutes);
            changeView(View.Results, 'view-slide-in-up');
        };
        
        if (!translations || Object.keys(translations).length === 0) {
            return React.createElement('div', { className: "flex items-center justify-center min-h-screen bg-[var(--wc-bg-to)]" },
                React.createElement('div', { className: "w-16 h-16 border-4 border-dashed rounded-full animate-spin border-[var(--wc-accent-primary)]" })
            );
        }

        return React.createElement(React.Fragment, null,
            React.createElement('nav', { className: `main-nav fixed top-0 left-0 right-0 z-30 flex justify-end items-center p-4 ${isScrolled ? 'header--scrolled' : ''}` },
                React.createElement('div', { className: "flex items-center gap-2 md:gap-4" },
                    React.createElement(ThemeSwitcher, { theme, onThemeChange: handleThemeChange, translations }),
                    React.createElement(LanguageSwitcher, { availableLanguages: AVAILABLE_LANGUAGES, currentLangCode: langCode, onLanguageChange: handleLanguageChange, translations }),
                    React.createElement('button', { className: "md:hidden text-[var(--wc-text-primary)] hover:text-[var(--wc-text-strong)]", onClick: () => setIsMobileNavOpen(true), 'aria-label': translations.menuButtonLabel },
                        React.createElement(Icon, { type: "fontawesome", name: "fa-bars", size: "text-xl" })
                    )
                )
            ),
            React.createElement(MobileNav, { isOpen: isMobileNavOpen, onClose: () => setIsMobileNavOpen(false), availableLanguages: AVAILABLE_LANGUAGES, currentLangCode: langCode, onLanguageChange: handleLanguageChange, translations }),
            React.createElement('main', { className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8" },
                React.createElement(Header, { translations }),
                React.createElement('div', { className: animationClass },
                    view === View.Calculator && React.createElement(React.Fragment, null,
                        React.createElement(CalculatorForm, { onCalculateBedtime: handleCalculateBedtime, onCalculateWakeup: handleCalculateWakeup, translations, timeToFallAsleep, onTimeToFallAsleepChange: handleSetTimeToFallAsleep }),
                        React.createElement(SleepInfo, { translations })
                    ),
                    view === View.Results && React.createElement(ResultsDisplay, { results, calculationType, originalQueryTime, timeToFallAsleep, onBack: () => changeView(View.Calculator, 'view-fade-in'), translations })
                ),
                React.createElement(Footer, { translations })
            )
        );
    }
  
    // --- Entry Point ---
    const container = document.getElementById('root');
    if (container) {
      const root = ReactDOM.createRoot(container);
      root.render(React.createElement(StrictMode, null, React.createElement(App, null)));
    }
  
})(window.React, window.ReactDOM);
