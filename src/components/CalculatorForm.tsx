import React, { useState } from 'react';
import TimePicker from '@/components/TimePicker/TimePicker';
import { DEFAULT_INITIAL_TIME } from '@/constants';
import { SelectedTime, Translations } from '@/types';
import Icon from '@/components/Icon';
import { triggerHapticFeedback } from '@/utils';

interface CalculatorFormProps {
  onCalculateBedtime: (wakeUpTime: SelectedTime, timeToFallAsleep: number) => void;
  onCalculateWakeup: (timeToFallAsleep: number) => void;
  translations: Translations;
  timeToFallAsleep: number;
  onTimeToFallAsleepChange: (minutes: number) => void;
}

const CalculatorForm: React.FC<CalculatorFormProps> = ({ 
  onCalculateBedtime, 
  onCalculateWakeup, 
  translations,
  timeToFallAsleep,
  onTimeToFallAsleepChange 
}) => {
  const [selectedTime, setSelectedTime] = useState<SelectedTime>(DEFAULT_INITIAL_TIME);

  const handleTimeToFallAsleepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    const newMinutes = isNaN(value) || value < 0 ? 0 : value;
    onTimeToFallAsleepChange(newMinutes);
  };

  const handleCalculateBedtimeClick = () => {
    triggerHapticFeedback();
    onCalculateBedtime(selectedTime, timeToFallAsleep);
  };

  const handleCalculateWakeupClick = () => {
    triggerHapticFeedback();
    onCalculateWakeup(timeToFallAsleep);
  };

  const primaryButtonClasses = `flex items-center justify-center w-full gap-2 px-6 py-3 rounded-lg font-semibold
                     bg-[var(--wc-accent-secondary)] border border-[var(--wc-card-border)] text-[var(--wc-accent-step)]
                     hover:brightness-110 transition-all duration-200 ease-in-out
                     shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-base md:text-lg
                     dark:bg-gradient-to-br dark:from-white/[.075] dark:to-white/[.2] dark:border-white/25
                     dark:text-white dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]
                     dark:hover:from-white/15 dark:hover:to-white/25 dark:hover:border-white/35`;

  return (
    <div className="bg-[var(--wc-card-bg)] backdrop-blur-sm border border-[var(--wc-card-border)] rounded-3xl p-6 shadow-[var(--wc-card-shadow)] mb-10">
      <div className="flex flex-col items-center mb-10">
        <h2 className="text-[var(--wc-accent-step)] text-xl md:text-2xl font-semibold mb-4 text-center">
          {translations.wakeUpTimeQuestion}
        </h2>
        <TimePicker selectedTime={selectedTime} onTimeChange={setSelectedTime} />
      </div>

      <div className="mb-6">
        <label htmlFor="timeToFallAsleep" className="block text-center text-[var(--wc-accent-step)] mb-2 text-base md:text-lg">
          {translations.timeToFallAsleepLabel}
        </label>
        <div className="flex items-center justify-center max-w-xs mx-auto">
          <input
            type="number"
            id="timeToFallAsleep"
            value={timeToFallAsleep}
            onChange={handleTimeToFallAsleepChange}
            min="0"
            max="120" // Reasonable max
            className="w-20 px-3 py-2 text-center rounded-l-lg border-r-0
                       bg-[var(--wc-input-bg)] text-[var(--wc-text-strong)] border border-[var(--wc-input-border)]
                       focus:outline-none focus:ring-2 focus:ring-[var(--wc-input-focus-ring)] focus:z-10 text-base"
            aria-label={translations.timeToFallAsleepLabel}
          />
          <span className="px-3 py-2 rounded-r-lg 
                         bg-[var(--wc-input-span-bg)] text-[var(--wc-text-primary)] border border-l-0 border-[var(--wc-input-border)] text-base">
            {translations.minutesUnit}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-4 max-w-sm mx-auto mt-8">
        <button
          onClick={handleCalculateBedtimeClick}
          className={primaryButtonClasses}
          aria-label={translations.calculateBedtimeButton}
        >
          <Icon type="fontawesome" name="fa-bed" className="text-xl" />
          <span>{translations.calculateBedtimeButton}</span>
        </button>
        
        <p className="text-center text-sm text-[var(--wc-text-secondary)]">
          {translations.planningToSleepNowText}
        </p>
        
        <button
          onClick={handleCalculateWakeupClick}
          className={primaryButtonClasses}
          aria-label={translations.calculateWakeupButton}
        >
          <Icon type="fontawesome" name="fa-bell" className="text-xl" />
          <span>{translations.calculateWakeupButton}</span>
        </button>
      </div>

      {/* --- Google AdSense Responsive Ad Unit ---
          To activate, uncomment the block below.
          IMPORTANT: Replace "ca-pub-YOUR_CLIENT_ID_HERE" with your AdSense Publisher ID
          and "YOUR_AD_SLOT_ID_HERE" with your Ad Unit ID.

      <div
        className="my-6 p-4 border-2 border-dashed border-[var(--wc-accent-secondary)] rounded-lg bg-[rgba(var(--wc-picker-bg-rgb),0.3)] flex items-center justify-center text-center"
        style={{ minHeight: '100px' }} // Adjust minHeight as needed
        aria-label="Advertisement area"
      >
        <div className="w-full">
          <ins className="adsbygoogle"
               style={{ display: 'block', width: '100%' }} // Ensure ins takes full width of container
               data-ad-client="ca-pub-YOUR_CLIENT_ID_HERE"
               data-ad-slot="YOUR_AD_SLOT_ID_HERE"
               data-ad-format="auto"
               data-full-width-responsive="true"></ins>
          <script>
               (adsbygoogle = window.adsbygoogle || []).push({});
          </script>
        </div>
      </div>
      --- End Google AdSense Ad Unit --- */}

    </div>
  );
};

export default CalculatorForm;
