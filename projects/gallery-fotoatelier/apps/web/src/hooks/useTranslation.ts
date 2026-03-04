import { useAppStore } from '@/lib/store';
import { translations } from '@/i18n/translations';
import type { BilingualText, Language } from '@/types';

export function useTranslation() {
  const language = useAppStore((s) => s.language);
  const t = translations[language];

  /** Get localized string from a BilingualText object */
  function localize(text: BilingualText | undefined | null): string {
    if (!text) return '';
    return text[language] || text.en || '';
  }

  return { t, language, localize };
}

export function useCurrency() {
  const currency = useAppStore((s) => s.currency);
  const exchangeRate = useAppStore((s) => s.exchangeRate);

  /** Format a price in USD cents to display string, converting to GEL if needed */
  function formatPrice(amountCents: number, cur?: 'USD' | 'GEL'): string {
    const c = cur || currency;
    if (c === 'GEL') {
      const amount = (amountCents / 100) * exchangeRate;
      return `${amount.toLocaleString('ka-GE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ₾`;
    }
    const amount = amountCents / 100;
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0 })}`;
  }

  /** Get both GEL and USD formatted strings for dual display */
  function formatDual(amountCents: number): { primary: string; secondary: string } {
    const gelAmount = (amountCents / 100) * exchangeRate;
    const usdAmount = amountCents / 100;
    const gelStr = `${gelAmount.toLocaleString('ka-GE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ₾`;
    const usdStr = `$${usdAmount.toLocaleString('en-US', { minimumFractionDigits: 0 })}`;
    if (currency === 'GEL') return { primary: gelStr, secondary: usdStr };
    return { primary: usdStr, secondary: gelStr };
  }

  return { currency, formatPrice, formatDual, exchangeRate };
}
