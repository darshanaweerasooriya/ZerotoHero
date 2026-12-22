import type { Programme } from './types';

export const config = {
  /** Set VITE_SCRIPT_URL in Netlify (or a local .env file). Empty = demo mode. */
  scriptUrl: (import.meta.env.VITE_SCRIPT_URL ?? '').trim(),
  whatsappNumber: '94704481593', // international format, no + sign
  phoneDisplay: '0704481593',
};

export const GRADES_BY_PROGRAMME: Record<Programme, number[]> = {
  al: [2029, 2028, 2027],
  ol: [6, 7, 8, 9, 10, 11],
};

export function gradeLabel(g: number): string {
  if (g >= 2000) return `${g} A/L`;
  if (g >= 12) return `Grade ${g} (A/L)`; // older registrations
  return `Grade ${g}`;
}

export const PROGRAMME_NAMES: Record<Programme, string> = { al: 'A/L ICT', ol: 'O/L ICT' };

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${config.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
