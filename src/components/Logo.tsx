import React from 'react';
import { HeartPulse } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ size = 'md' }) => {
  const iconBoxClass =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg'
      : size === 'lg'
        ? 'h-11 w-11 rounded-xl'
        : 'h-9 w-9 rounded-xl';

  const iconSizeClass =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

  const textClass =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${iconBoxClass} inline-flex items-center justify-center bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-sm shadow-sky-500/15`}
        aria-hidden="true"
      >
        <HeartPulse className={iconSizeClass} strokeWidth={2.2} />
      </span>
      <span
        className={`font-display ${textClass} font-bold tracking-tight text-slate-900`}
      >
        Viva<span className="text-sky-600">Bem</span>
      </span>
    </span>
  );
};
