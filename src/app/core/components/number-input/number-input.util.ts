import type { TemplateFormatNumber } from '../../constanta/number-template';
import { templateFormatNumber } from '../../constanta/number-template';

export function resolveNumberTemplate(
  formatKey: string | TemplateFormatNumber | undefined,
  fallback: TemplateFormatNumber,
): TemplateFormatNumber['template'] {
  if (typeof formatKey === 'string') {
    return templateFormatNumber.find((item) => item.key === formatKey)?.template ?? fallback.template;
  }
  if (formatKey) {
    return formatKey.template;
  }
  return fallback.template;
}

/** Izinkan hanya minus (awal), digit, dan satu pemisah desimal sesuai format aktif. */
export function sanitizeTypedText(
  text: string,
  thousandSep: string,
  decimalSep: string,
  allowNegative: boolean,
  maxDecimals: number,
): string {
  let normalized = text.replaceAll(thousandSep, '');
  const altDecimal = decimalSep === ',' ? '.' : ',';
  normalized = normalized.replaceAll(altDecimal, decimalSep);

  let result = '';
  let decimalUsed = false;
  let digitAfterDecimal = 0;

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i]!;
    if (char === '-' && allowNegative && result.length === 0) {
      result += char;
      continue;
    }
    if (char >= '0' && char <= '9') {
      if (decimalUsed && digitAfterDecimal >= maxDecimals) {
        continue;
      }
      if (decimalUsed) {
        digitAfterDecimal++;
      }
      result += char;
      continue;
    }
    if (maxDecimals > 0 && char === decimalSep && !decimalUsed) {
      decimalUsed = true;
      result += char;
    }
  }

  return result;
}

export function parseEditableNumber(
  text: string,
  thousandSep: string,
  decimalSep: string,
): number | null {
  const trimmed = text.trim();
  if (!trimmed || trimmed === '-') {
    return null;
  }

  const normalized = trimmed.replaceAll(thousandSep, '').replace(decimalSep, '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatEditableNumber(
  value: number,
  thousandSep: string,
  decimalSep: string,
  maxDecimals: number,
): string {
  const negative = value < 0;
  const abs = Math.abs(value);

  let formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });

  formatted = formatted
    .replace(/,/g, '__THOUSAND__')
    .replace(/\./g, '__DECIMAL__')
    .replace(/__THOUSAND__/g, thousandSep)
    .replace(/__DECIMAL__/g, decimalSep);

  return negative ? `-${formatted}` : formatted;
}

export function countSignificantUnits(text: string, upTo: number): number {
  let count = 0;
  const end = Math.min(upTo, text.length);
  for (let i = 0; i < end; i++) {
    const char = text[i]!;
    if ((char >= '0' && char <= '9') || char === '-') {
      count++;
    }
  }
  return count;
}

export function caretAfterFormat(formatted: string, significantBefore: number): number {
  if (significantBefore <= 0) {
    return 0;
  }

  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    const char = formatted[i]!;
    if ((char >= '0' && char <= '9') || char === '-') {
      seen++;
      if (seen >= significantBefore) {
        return i + 1;
      }
    }
  }
  return formatted.length;
}