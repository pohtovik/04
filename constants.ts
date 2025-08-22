

import { Language, LangCode } from './types';

export const SLEEP_CYCLE_DURATION_MINUTES = 90;
export const DEFAULT_TIME_TO_FALL_ASLEEP_MINUTES = 15;

export const DEFAULT_INITIAL_TIME = {
  hour: 6, // Ensure this is 6 for 6 AM
  minute: 30, // Ensure this is 30 for 6:30 AM
  ampm: 'AM' as 'AM' | 'PM', // Ensure this is AM
};

export const AVAILABLE_LANGUAGES: Language[] = [
  { name: 'English', code: 'EN', path: '/', hreflang: 'en', isDefault: true },
  { name: 'Русский', code: 'RU', path: '/ru/', hreflang: 'ru' },
  { name: 'Deutsch', code: 'DE', path: '/de/', hreflang: 'de' },
  { name: 'Français', code: 'FR', path: '/fr/', hreflang: 'fr' },
  { name: 'Italiano', code: 'IT', path: '/it/', hreflang: 'it' },
  { name: 'Español', code: 'ES', path: '/es/', hreflang: 'es' },
  { name: 'Português', code: 'PT', path: '/pt/', hreflang: 'pt' },
  { name: 'Nederlands', code: 'NL', path: '/nl/', hreflang: 'nl' },
  { name: 'Svenska', code: 'SV', path: '/se/', hreflang: 'sv' }, // Note: path /se/ for sweden, hreflang sv
  { name: '中文', code: 'ZH', path: '/cn/', hreflang: 'zh-Hans' }, // Simplified Chinese, path /cn/
  { name: 'Bahasa Indonesia', code: 'ID', path: '/id/', hreflang: 'id' },
  { name: 'Tiếng Việt', code: 'VI', path: '/vn/', hreflang: 'vi' },
  { name: 'Türkçe', code: 'TR', path: '/tr/', hreflang: 'tr' },
  { name: 'Українська', code: 'UK', path: '/ua/', hreflang: 'uk' }, // Note: path /ua/ for Ukraine, hreflang uk
  { name: '日本語', code: 'JA', path: '/jp/', hreflang: 'ja' },
  { name: 'ไทย', code: 'TH', path: '/th/', hreflang: 'th' },
  { name: 'العربية', code: 'AR', path: '/ar/', hreflang: 'ar' },
  { name: 'Polski', code: 'PL', path: '/pl/', hreflang: 'pl' },
  { name: '한국어', code: 'KO', path: '/ko/', hreflang: 'ko' }
];

export const DEFAULT_LANG_CODE: LangCode = AVAILABLE_LANGUAGES.find(lang => lang.isDefault)?.code || AVAILABLE_LANGUAGES[0].code;