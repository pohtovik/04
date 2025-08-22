import React from 'react';
import { Translations } from '@/types';
import Icon from '@/components/Icon';

interface SleepInfoProps {
  translations: Translations;
}

const SleepInfo: React.FC<SleepInfoProps> = ({ translations }) => {
  return (
    <div className="bg-[var(--wc-card-bg)] backdrop-blur-sm border border-[var(--wc-card-border)] rounded-3xl p-6 shadow-[var(--wc-card-shadow)] mb-10">
      {/* Moved subheading from Header to here */}
      <p className="text-base md:text-lg text-[var(--wc-text-secondary)] mb-6 text-center">
        {translations.subHeading}
      </p>
      
      <h2 className="flex items-center gap-2 text-xl md:text-2xl font-semibold mb-4 text-[var(--wc-text-header)]">
        <Icon type="material" name="lightbulb" className="text-[var(--wc-accent-primary)] text-2xl md:text-3xl" />
        {translations.sleepInfoTitle}
      </h2>
      <p className="mb-6 text-[var(--wc-text-secondary)] text-sm md:text-base">
        {translations.sleepInfoParagraph}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {translations.infoItems.map((item, index) => (
          <div key={index} className="flex gap-3 items-start">
            <Icon type="material" name={item.icon} className="text-[var(--wc-accent-primary)] text-2xl mt-1 shrink-0" />
            <div>
              <h3 className="font-semibold mb-1 text-[var(--wc-text-strong)] text-base md:text-lg">{item.title}</h3>
              <p className="text-[var(--wc-text-secondary)] text-xs md:text-sm">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SleepInfo;
