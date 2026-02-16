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

  /** Format a price in cents to display string */
  function formatPrice(amountCents: number, cur?: 'USD' | 'GEL'): string {
    const c = cur || currency;
    const amount = amountCents / 100;
    if (c === 'GEL') {
      return `${amount.toLocaleString('ka-GE', { minimumFractionDigits: 0 })} ₾`;
    }
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0 })}`;
  }

  return { currency, formatPrice };
}
