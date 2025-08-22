

export interface Language {
  name: string;
  code: string; // e.g., 'EN', 'RU'
  path: string; // e.g., '/en/' - original use, not for routing in this React app
  hreflang: string; // e.g., 'en', 'ru'
  isDefault?: boolean;
}

export type LangCode = Language['code'];
export type Theme = 'light' | 'dark' | 'auto';

export interface SleepTimeResult {
  time: Date;
  cycles: number;
  sleepScore: number;
}

export interface SelectedTime {
  hour: number; // 1-12
  minute: number; // 0-59
  ampm: 'AM' | 'PM';
}

export interface Translations {
  pageTitle: string;
  pageDescription: string;
  // Language Switcher
  selectLanguageDesktopLabel: string;
  selectLanguageMobileTitle: string;
  menuButtonLabel: string;
  closeMenuButtonLabel: string;
  // Theme Switcher
  openThemeSettings: string;
  themeSwitcherLight: string;
  themeSwitcherDark: string;
  themeSwitcherAuto: string;
  // Header Section
  mainHeading: string;
  subHeading: string;
  // Calculator Section
  calculatorSectionTitle: string;
  wakeUpTimeQuestion: string;
  timeToFallAsleepLabel: string;
  minutesUnit: string;
  calculateBedtimeButton: string;
  planningToSleepNowText: string;
  calculateWakeupButton: string;
  // Results Section
  resultsTitleBedtime: string;
  resultsTitleWakeup: string;
  resultsIntroBedtime: string;
  resultsIntroWakeup: string;
  resultsExplanation: string;
  backToCalculatorButton: string;
  // Calendar integration
  addCalendarReminderButton: string;
  calendarEventTitle: string;
  calendarEventDescription: string;
  // Result Card
  resultCardEmojiExcellent: string;
  resultCardEmojiGood: string;
  resultCardEmojiShort: string;
  resultCardQualityExcellent: string;
  resultCardQualityGood: string;
  resultCardQualityShort: string;
  resultCardSleepCycles: string;
  resultCardSleepDuration: string;
  resultCardSleepScoreLabel: string;
  resultCardSleepScoreValue: string;
  resultCardSrText: string;
  // Sleep Info Section
  sleepInfoTitle: string;
  sleepInfoParagraph: string;
  infoItems: { title: string; description: string; icon: string }[];
  // Footer
  footerText: string;
}

export enum View {
  Calculator,
  Results
}