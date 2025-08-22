
import { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CalculatorForm from './components/CalculatorForm';
import ResultsDisplay from './components/ResultsDisplay';
import SleepInfo from './components/SleepInfo';
import LanguageSwitcher from './components/LanguageSwitcher';
import MobileNav from './components/MobileNav';
import Icon from './components/Icon';
import ThemeSwitcher from './components/ThemeSwitcher';
import { View, SleepTimeResult, SelectedTime, Theme, LangCode, Translations } from './types';
import {
  SLEEP_CYCLE_DURATION_MINUTES,
  DEFAULT_TIME_TO_FALL_ASLEEP_MINUTES,
  AVAILABLE_LANGUAGES,
  DEFAULT_LANG_CODE
} from './constants';

const LOCAL_STORAGE_KEY_THEME = 'sleep-calculator-theme';
const LOCAL_STORAGE_KEY_FALL_ASLEEP_TIME = 'sleep-calculator-fall-asleep-time';
const LOCAL_STORAGE_KEY_LANG = 'sleep-calculator-lang';

const getSleepScore = (cycles: number): number => {
  switch (cycles) {
    case 6: return 100;
    case 5: return 90;
    case 4: return 75;
    case 3: return 60;
    case 2: return 40;
    case 1: return 20;
    default: return 0;
  }
};

export default function App() {
  // State for UI and navigation
  const [view, setView] = useState<View>(View.Calculator);
  const [animationClass, setAnimationClass] = useState('view-fade-in');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  // State for settings
  const [theme, setTheme] = useState<Theme>('auto');
  const [langCode, setLangCode] = useState<LangCode>(DEFAULT_LANG_CODE);
  const [translations, setTranslations] = useState<Translations | null>(null);
  const [timeToFallAsleep, setTimeToFallAsleep] = useState<number>(DEFAULT_TIME_TO_FALL_ASLEEP_MINUTES);

  // State for calculator logic
  const [results, setResults] = useState<SleepTimeResult[]>([]);
  const [calculationType, setCalculationType] = useState<'bedtime' | 'wakeup'>('bedtime');
  const [originalQueryTime, setOriginalQueryTime] = useState<SelectedTime | Date | undefined>();

  // Effect for client-side hydration of settings from localStorage
  useEffect(() => {
    // Language
    const savedLang = localStorage.getItem(LOCAL_STORAGE_KEY_LANG) as LangCode;
    if (savedLang && AVAILABLE_LANGUAGES.some(l => l.code === savedLang)) {
      setLangCode(savedLang);
    }
    // Theme
    const storedTheme = (localStorage.getItem(LOCAL_STORAGE_KEY_THEME) as Theme) || 'auto';
    setTheme(storedTheme);
    // Fall Asleep Time
    const savedFallAsleepTime = localStorage.getItem(LOCAL_STORAGE_KEY_FALL_ASLEEP_TIME);
    if (savedFallAsleepTime !== null) {
      const parsed = parseInt(savedFallAsleepTime, 10);
      if (!isNaN(parsed) && parsed >= 0) {
        setTimeToFallAsleep(parsed);
      }
    }
  }, []);

  // Effect to load translations when language changes
  useEffect(() => {
    const loadTranslations = async () => {
      const fetchTranslations = async (code: LangCode) => {
        // Use an absolute path to ensure it's resolved from the site root
        const response = await fetch(`/locales/${code.toLowerCase()}.json`);
        if (!response.ok) {
          throw new Error(`Failed to fetch translations for ${code}`);
        }
        return response.json();
      };

      try {
        const newTranslations = await fetchTranslations(langCode);
        setTranslations(newTranslations);
        document.documentElement.lang = AVAILABLE_LANGUAGES.find(l => l.code === langCode)?.hreflang || 'en';
        if (newTranslations.pageTitle) {
          document.title = newTranslations.pageTitle;
        }
        document.body.setAttribute('data-prerender-status', 'ready');
      } catch (e) {
        console.error("Failed to load translations for", langCode, e);
        // Fallback to English if the selected language fails
        if (langCode !== 'EN') {
          try {
            const fallbackTranslations = await fetchTranslations('EN');
            setTranslations(fallbackTranslations);
            document.documentElement.lang = 'en';
            if (fallbackTranslations.pageTitle) {
              document.title = fallbackTranslations.pageTitle;
            }
            document.body.setAttribute('data-prerender-status', 'ready');
          } catch (fallbackError) {
             console.error("Failed to load fallback English translations", fallbackError);
          }
        }
      }
    };
    loadTranslations();
  }, [langCode]);

  // Effect to handle theme changes
  useEffect(() => {
    const root = window.document.documentElement;
    let effectiveTheme: 'light' | 'dark';
    if (theme === 'auto') {
      const hour = new Date().getHours();
      effectiveTheme = (hour >= 19 || hour < 7) ? 'dark' : 'light';
    } else {
      effectiveTheme = theme;
    }
    root.classList.toggle('dark', effectiveTheme === 'dark');
  }, [theme]);

  // Effect to handle scroll for header styling
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem(LOCAL_STORAGE_KEY_THEME, newTheme);
  };
  
  const handleLanguageChange = (code: LangCode) => {
    setLangCode(code);
    localStorage.setItem(LOCAL_STORAGE_KEY_LANG, code);
    setIsMobileNavOpen(false);
  };
  
  const handleSetTimeToFallAsleep = (minutes: number) => {
    setTimeToFallAsleep(minutes);
    localStorage.setItem(LOCAL_STORAGE_KEY_FALL_ASLEEP_TIME, String(minutes));
  };
  
  const changeView = (newView: View, newAnimation: string) => {
    if (view === newView) return;
    setAnimationClass('view-fade-out');
    setTimeout(() => {
      setView(newView);
      setAnimationClass(newAnimation);
      window.scrollTo(0, 0);
    }, 400);
  };

  const calculateTimes = (baseTime: Date, direction: 'subtract' | 'add'): SleepTimeResult[] => {
    const calculatedTimes: SleepTimeResult[] = [];
    for (let i = 6; i >= 1; i--) {
      const time = new Date(baseTime.getTime());
      const adjustment = i * SLEEP_CYCLE_DURATION_MINUTES * 60 * 1000;
      if (direction === 'subtract') {
        time.setTime(time.getTime() - adjustment);
      } else {
        time.setTime(time.getTime() + adjustment);
      }
      calculatedTimes.push({ time, cycles: i, sleepScore: getSleepScore(i) });
    }
    return direction === 'subtract' ? calculatedTimes : calculatedTimes.reverse();
  };

  const handleCalculateBedtime = (wakeUpTime: SelectedTime, fallAsleepMinutes: number) => {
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

  const handleCalculateWakeup = (fallAsleepMinutes: number) => {
    const now = new Date();
    const baseTime = new Date(now.getTime() + fallAsleepMinutes * 60 * 1000);
    
    setResults(calculateTimes(baseTime, 'add'));
    setCalculationType('wakeup');
    setOriginalQueryTime(now);
    handleSetTimeToFallAsleep(fallAsleepMinutes);
    changeView(View.Results, 'view-slide-in-up');
  };
  
  const handleBack = () => {
    changeView(View.Calculator, 'view-fade-in');
  };

  if (!translations) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--wc-bg-to)]">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-[var(--wc-accent-primary)]" role="status" aria-label="Loading..."></div>
      </div>
    );
  }

  return (
    <>
      <nav className={`main-nav fixed top-0 left-0 right-0 z-30 flex justify-end items-center p-4 ${isScrolled ? 'header--scrolled' : ''}`}>
         <div className="flex items-center gap-2 md:gap-4">
              <ThemeSwitcher theme={theme} onThemeChange={handleThemeChange} translations={translations} />
             <LanguageSwitcher
                availableLanguages={AVAILABLE_LANGUAGES}
                currentLangCode={langCode}
                onLanguageChange={handleLanguageChange}
                translations={translations}
             />
             <button 
                className="md:hidden text-[var(--wc-text-primary)] hover:text-[var(--wc-text-strong)]"
                onClick={() => setIsMobileNavOpen(true)}
                aria-label={translations.menuButtonLabel}
             >
                 <Icon type="fontawesome" name="fa-bars" size="text-xl" />
             </button>
         </div>
      </nav>

      <MobileNav 
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        availableLanguages={AVAILABLE_LANGUAGES}
        currentLangCode={langCode}
        onLanguageChange={handleLanguageChange}
        translations={translations}
      />
    
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Header translations={translations} />
        <div className={animationClass}>
          {view === View.Calculator && (
            <>
              <CalculatorForm 
                onCalculateBedtime={handleCalculateBedtime} 
                onCalculateWakeup={handleCalculateWakeup} 
                translations={translations}
                timeToFallAsleep={timeToFallAsleep}
                onTimeToFallAsleepChange={handleSetTimeToFallAsleep}
              />
              <SleepInfo translations={translations} />
            </>
          )}
          {view === View.Results && (
            <ResultsDisplay
              results={results}
              calculationType={calculationType}
              originalQueryTime={originalQueryTime}
              timeToFallAsleep={timeToFallAsleep}
              onBack={handleBack}
              translations={translations}
            />
          )}
        </div>
        <Footer translations={translations} />
      </main>
    </>
  );
}
