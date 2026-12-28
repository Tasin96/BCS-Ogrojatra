import { useEffect } from 'react';
import { AppLogo } from './AppLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 1300);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      role="dialog"
      aria-label="বিসিএস অগ্রযাত্রা"
      onClick={onComplete}
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#713B4B] px-6 text-white select-none"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#A65F70]/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#DDAEAD]/20 blur-3xl" />
      </div>

      <div className="relative flex flex-col items-center text-center animate-splash-rise">
        <div className="rounded-3xl border border-[#DDAEAD]/40 bg-white/10 p-3 shadow-2xl backdrop-blur-sm">
          <AppLogo size={84} />
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          বিসিএস অগ্রযাত্রা
        </h1>
        <p className="mt-1 text-sm font-medium tracking-wider text-[#F7EEE5]/85 uppercase">
          BCS Ogrojatra
        </p>
        <div className="mt-4 inline-flex items-center rounded-full bg-[#DDAEAD] px-4 py-1 text-sm font-semibold text-[#2B1D21]">
          প্রস্তুতি থেকে ক্যাডার
        </div>

        <div className="mt-8 h-1 w-44 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-full rounded-full bg-[#DDAEAD] animate-splash-progress" />
        </div>
      </div>
    </div>
  );
}
