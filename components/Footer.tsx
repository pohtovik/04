
import React from 'react';
import { Translations } from '../types';
import { translate } from '../utils';

interface FooterProps {
  translations: Translations;
}

const Footer: React.FC<FooterProps> = ({ translations }) => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="text-center text-xs sm:text-sm mt-10 text-[var(--wc-text-secondary)] pb-4">
      <p>{translate(translations.footerText, { year: currentYear })}</p>
    </footer>
  );
};

export default Footer;
