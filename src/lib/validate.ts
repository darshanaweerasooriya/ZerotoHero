import type { FormErrors, FormValues } from '../types';

/**
 * Turns the ways people type Sri Lankan numbers into one format (0771234567).
 * Accepts 077 123 4567, 0771234567, +94771234567, 94771234567, 771234567.
 * Returns null if it doesn't look like a real number.
 */
export function normalizePhone(raw: string): string | null {
  let s = raw.replace(/[\s\-().]/g, '');
  if (s.startsWith('+94')) s = '0' + s.slice(3);
  else if (s.startsWith('0094')) s = '0' + s.slice(4);
  else if (/^94\d{9}$/.test(s)) s = '0' + s.slice(2);
  else if (/^[1-9]\d{8}$/.test(s)) s = '0' + s;
  return /^0[1-9]\d{8}$/.test(s) ? s : null;
}

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,58}[\p{L}\p{M}.]$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate(v: FormValues, allowedGrades: number[]): FormErrors {
  const e: FormErrors = {};

  if (!allowedGrades.includes(Number(v.grade))) e.grade = allowedGrades[0] >= 2000 ? 'Please choose your A/L examination year.' : 'Please choose your grade.';

  const name = v.name.trim();
  if (!name) e.name = 'Please enter your name.';
  else if (!NAME_RE.test(name)) e.name = 'Use letters only, please (at least 3).';

  const city = v.city.trim();
  if (city.length < 2) e.city = 'Please enter your city or town.';

  const school = v.school.trim();
  if (school.length < 3) e.school = 'Please enter your school.';

  const phone = normalizePhone(v.phone);
  if (!v.phone.trim()) e.phone = 'Please enter your phone number.';
  else if (!phone) e.phone = 'That number doesn’t look right. Example: 0771234567';

  const parent = normalizePhone(v.parentPhone);
  if (!v.parentPhone.trim()) e.parentPhone = 'Please enter a parent’s number.';
  else if (!parent) e.parentPhone = 'That number doesn’t look right. Example: 0771234567';

  const email = v.email.trim();
  if (email && !EMAIL_RE.test(email)) e.email = 'That email doesn’t look right (you can leave it empty).';

  return e;
}

/** For the "Already registered?" form: both numbers must look like real phone numbers. */
export function validateLookup(phone: string, parentPhone: string): { phone?: string; parentPhone?: string } {
  const e: { phone?: string; parentPhone?: string } = {};
  if (!normalizePhone(phone)) e.phone = 'Enter the student’s phone number you registered with.';
  if (!normalizePhone(parentPhone)) e.parentPhone = 'Enter the parent’s number you registered with.';
  return e;
}
