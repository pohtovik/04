
import React from 'react';

interface IconProps {
  type: 'fontawesome' | 'material';
  name: string;
  className?: string;
  ariaHidden?: boolean;
  ariaLabel?: string;
  size?: string; // e.g., 'text-xl', 'text-2xl' for material, or fa-lg, fa-2x for fontawesome
}

const Icon: React.FC<IconProps> = ({ type, name, className = '', ariaHidden = true, ariaLabel, size }) => {
  if (type === 'fontawesome') {
    return <i className={`fas ${name} ${size || ''} ${className}`} aria-hidden={ariaHidden} aria-label={ariaLabel}></i>;
  }
  if (type === 'material') {
    return <span className={`material-icons-outlined ${size || ''} ${className}`} aria-hidden={ariaHidden} aria-label={ariaLabel}>{name}</span>;
  }
  return null;
};

export default Icon;
