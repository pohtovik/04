

import React from 'react';
import { SleepTimeResult, Translations } from '../types';
import { translate } from '../utils';

interface ResultCardProps {
  result: SleepTimeResult;
  translations: Translations;
  style?: React.CSSProperties;
}

export const formatTime = (date: Date, includeAmPmSpan: boolean = false): string => {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const minutesStr = minutes.toString().padStart(2, '0');
  const timeString = `${hours}:${minutesStr}`;
  
  if (includeAmPmSpan) {
    return `${timeString}<span class="text-xs font-semibold opacity-80 ml-1">${ampm}</span>`;
  }
  return `${timeString} ${ampm}`;
};


const ResultCard: React.FC<ResultCardProps> = ({ result, translations, style }) => {
  const { time, cycles, sleepScore } = result;

  let qualityClass = 'bg-[var(--wc-result-bad-bg)] text-[var(--wc-text-muted)]';
  let indicatorColor = 'bg-[var(--indicator-bad-color)]';
  let emoji = translations.resultCardEmojiShort;
  let qualityText = translations.resultCardQualityShort;

  if (cycles >= 5) { // 5 or 6 cycles
    qualityClass = 'bg-[var(--wc-result-best-bg)] text-[var(--wc-text-strong)]';
    indicatorColor = 'bg-[var(--indicator-good-color)]';
    emoji = translations.resultCardEmojiExcellent;
    qualityText = translations.resultCardQualityExcellent;
  } else if (cycles >= 3) { // 3 or 4 cycles
    qualityClass = 'bg-[var(--wc-result-good-bg)] text-[var(--wc-text-medium)]';
    indicatorColor = 'bg-[var(--indicator-ok-color)]';
    emoji = translations.resultCardEmojiGood;
    qualityText = translations.resultCardQualityGood;
  }
  
  const detailsTextColor = cycles >= 5 ? 'text-[var(--wc-text-medium)]' : (cycles >=3 ? 'text-[var(--wc-text-muted)]' : 'text-[var(--wc-text-muted)] opacity-80');

  const formattedTimeHtml = formatTime(time, true);
  const formattedTimeSr = formatTime(time, false);
  const sleepDurationHours = (cycles * 90 / 60).toFixed(1);

  return (
    <div
      className={`result-card flex flex-col items-center text-center p-3 md:p-4 rounded-xl w-full min-h-[9.5em] md:min-h-[10.5em] ${qualityClass} animate-card-fly-in`}
      role="listitem"
      style={style}
    >
      <div className="result-card__content w-full h-full flex flex-col items-center text-center">
        {/* Top part */}
        <div className="flex-grow flex flex-col items-center justify-center">
          <div className={`w-2.5 h-2.5 md:w-3 md:h-3 rounded-full mb-1.5 md:mb-2 ${indicatorColor}`} aria-hidden="true"></div>
          <span className="text-xl md:text-2xl mb-1 md:mb-1.5" aria-hidden="true">{emoji}</span>
          <p className="text-lg md:text-xl font-bold mb-0.5" dangerouslySetInnerHTML={{ __html: formattedTimeHtml }}></p>
          
          <div className={`flex flex-col items-center text-xs md:text-sm leading-tight ${detailsTextColor}`}>
            <span>{translate(translations.resultCardSleepCycles, { cycles })}</span>
            <span>{translate(translations.resultCardSleepDuration, { duration: sleepDurationHours })}</span>
          </div>
        </div>

        {/* Bottom part for score */}
        <div className={`mt-2 pt-2 border-t w-full ${cycles >= 5 ? 'border-white/20' : 'border-white/10'}`}>
          <div className={`text-xs uppercase tracking-wider font-medium ${detailsTextColor} opacity-80`}>
            {translations.resultCardSleepScoreLabel}
          </div>
          <div className="text-base font-bold text-[var(--wc-text-strong)]">
            {translate(translations.resultCardSleepScoreValue, { score: sleepScore })}
          </div>
        </div>
      </div>
      
      <span className="sr-only">
        {translate(translations.resultCardSrText, { time: formattedTimeSr, quality: qualityText, cycles, duration: sleepDurationHours, score: sleepScore })}
      </span>
    </div>
  );
};

export default ResultCard;