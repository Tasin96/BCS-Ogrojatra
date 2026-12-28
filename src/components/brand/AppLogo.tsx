import { cn } from '../../lib/cn';

interface AppLogoProps {
  size?: number;
  className?: string;
}

/**
 * Original geometric mark for BCS Ogrojatra (বিসিএস অগ্রযাত্রা):
 * an open book paired with an ascending path symbol representing
 * "প্রস্তুতি থেকে ক্যাডার" (From Preparation to Cadre).
 */
export function AppLogo({ size = 40, className }: AppLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect width="128" height="128" rx="28" fill="#713B4B" />
      <rect
        x="10"
        y="10"
        width="108"
        height="108"
        rx="22"
        stroke="#DDAEAD"
        strokeWidth="2.5"
        strokeOpacity="0.42"
      />
      <path
        d="M28 89C42 80 54 81 64 90C74 81 86 80 100 89V47C86 38 74 39 64 48C54 39 42 38 28 47V89Z"
        fill="#F7EEE5"
        fillOpacity="0.16"
        stroke="#F7EEE5"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path d="M64 48V90" stroke="#DDAEAD" strokeWidth="4" strokeLinecap="round" />
      <path d="M64 23L75 36H69V42H59V36H53L64 23Z" fill="#DDAEAD" />
      <path
        d="M39 60H52M39 70H49M76 60H89M79 70H89"
        stroke="#F7EEE5"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeOpacity="0.88"
      />
    </svg>
  );
}
