import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Language, LocalizedText } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getLocalized(text: LocalizedText | undefined, lang: Language): string {
  if (!text) return '';
  if (lang === 'bn') return text.bn || text.en;
  if (lang === 'hi') return text.hi || text.en;
  return text.en || text.bn;
}

