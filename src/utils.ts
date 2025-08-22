export const triggerHapticFeedback = (pattern: number | number[] = 5): void => {
  if (typeof window !== 'undefined' && 'vibrate' in window.navigator) {
    try {
      // Use navigator.vibrate, not window.navigator.vibrate in modern TS
      navigator.vibrate(pattern);
    } catch (e) {
      // This can happen if the user has disabled vibration in their browser or OS settings.
      // We don't need to log an error, as it's not a critical failure.
    }
  }
};

export const translate = (str: string | undefined, params: Record<string, string | number> = {}): string => {
  if (!str) {
    return '';
  }
  let result = str;
  for (const key in params) {
    result = result.replace(new RegExp(`{${key}}`, 'g'), String(params[key]));
  }
  return result;
};
