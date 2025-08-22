import React from 'react';
import ResultCard from '@/components/ResultCard';
import { SleepTimeResult, SelectedTime, Translations } from '@/types';
import Icon from '@/components/Icon';
import { formatTime } from '@/components/ResultCard';
import { translate } from '@/utils';

interface ResultsDisplayProps {
  results: SleepTimeResult[];
  calculationType: 'bedtime' | 'wakeup';
  originalQueryTime?: SelectedTime | Date;
  timeToFallAsleep: number;
  onBack: () => void;
  translations: Translations;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  results,
  calculationType,
  originalQueryTime,
  timeToFallAsleep,
  onBack,
  translations
}) => {
  const title = calculationType === 'bedtime' ? translations.resultsTitleBedtime : translations.resultsTitleWakeup;
  const iconName = calculationType === 'bedtime' ? 'bed' : 'alarm';

  let introText = "";
  if (originalQueryTime) {
    if (calculationType === 'bedtime' && originalQueryTime instanceof Object && 'hour' in originalQueryTime) {
       const queryDate = new Date();
       queryDate.setHours(
        originalQueryTime.ampm === 'PM' && originalQueryTime.hour !== 12 ? originalQueryTime.hour + 12 : (originalQueryTime.ampm === 'AM' && originalQueryTime.hour === 12 ? 0 : originalQueryTime.hour), 
        originalQueryTime.minute, 0, 0
       );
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

    const toUTCString = (date: Date): string => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const wakeUpDate = new Date();
    const queryTime = originalQueryTime as SelectedTime;
    let hour24 = queryTime.hour;
    if (queryTime.ampm === 'PM' && queryTime.hour !== 12) hour24 += 12;
    else if (queryTime.ampm === 'AM' && queryTime.hour === 12) hour24 = 0;
    wakeUpDate.setHours(hour24, queryTime.minute, 0, 0);

    const description = translate(translations.calendarEventDescription, {
        bedtime: formatTime(bedtime, false),
        wakeUpTime: formatTime(wakeUpDate, false)
    });

    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        `DTSTART:${toUTCString(reminderTime)}`,
        `DTEND:${toUTCString(eventEndTime)}`,
        `SUMMARY:${translations.calendarEventTitle}`,
        `DESCRIPTION:${description}`,
        'END:VEVENT',
        'END:VCALENDAR'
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
  
  return (
    <div className="bg-[var(--wc-card-bg)] backdrop-blur-sm border border-[var(--wc-card-border)] rounded-3xl p-6 shadow-[var(--wc-card-shadow)] mb-10" aria-live="polite">
      <h2 className="flex items-center justify-center gap-2 text-xl md:text-2xl font-semibold mb-4 text-center text-[var(--wc-text-header)]">
        <Icon type="material" name={iconName} className="text-[var(--wc-accent-primary)] text-2xl md:text-3xl" />
        {title}
      </h2>
      {introText && <p className="mb-6 text-center text-[var(--wc-text-secondary)] text-sm md:text-base" dangerouslySetInnerHTML={{ __html: introText }}></p>}
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 max-w-md mx-auto" role="list">
        {results.map((result, index) => (
          <ResultCard 
            key={index} 
            result={result} 
            translations={translations}
            style={{ animationDelay: `${100 + index * 75}ms` }}
          />
        ))}
      </div>
      
      {calculationType === 'bedtime' && (
        <div className="flex justify-center mt-6">
          <button
            onClick={handleAddToCalendar}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold
                       bg-[var(--wc-accent-secondary)] border border-[var(--wc-card-border)] text-[var(--wc-accent-step)]
                       hover:brightness-110 transition-all duration-200 ease-in-out
                       shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-xs md:text-sm
                       dark:bg-gradient-to-br dark:from-white/[.075] dark:to-white/[.2] dark:border-white/25
                       dark:text-white dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]
                       dark:hover:from-white/15 dark:hover:to-white/25 dark:hover:border-white/35"
            aria-label={translations.addCalendarReminderButton}
          >
            <Icon type="material" name="calendar_add_on" className="text-lg" />
            <span>{translations.addCalendarReminderButton}</span>
          </button>
        </div>
      )}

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

      <p className="mt-6 text-center text-[var(--wc-text-secondary)] text-xs md:text-sm">
        {translations.resultsExplanation}
      </p>
      <button
        onClick={onBack}
        className="flex items-center justify-center gap-2 px-6 py-3 mt-6 mx-auto rounded-lg font-semibold
                   bg-[var(--wc-accent-secondary)] text-[var(--wc-text-strong)]
                   hover:bg-[var(--wc-accent-primary-hover)] transition-colors duration-200 ease-in-out
                   shadow-md hover:shadow-lg text-sm md:text-base"
        aria-label={translations.backToCalculatorButton}
      >
        <Icon type="material" name="arrow_back" />
        <span>{translations.backToCalculatorButton}</span>
      </button>
    </div>
  );
};

export default ResultsDisplay;
