import React from 'react';
import { Translations } from '@/types';

interface HeaderProps {
  translations: Translations;
}

const Header: React.FC<HeaderProps> = ({ translations }) => {
  return (
    <header className="text-center mb-8 md:mb-10 pt-12 md:pt-10"> {/* Added padding top for space from lang switcher */}
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium mb-2 tracking-tight leading-snug [word-spacing:.025em] text-[var(--wc-text-strong)]">
        {translations.mainHeading}
      </h1>
      {/* Subheading removed from here */}
    </header>
  );
};

export default Header;
