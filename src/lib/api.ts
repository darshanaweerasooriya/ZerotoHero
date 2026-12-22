import { config } from '../config';
import type { LookupResult, Payload, RegisterResult } from '../types';

const TIMEOUT_MS = 25_000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Sends the registration to the Google Apps Script (the "backend" that writes to your Sheet).
 *
 * We post a plain-text body on purpose: that makes it a "simple" request, so the browser
 * doesn't need a CORS preflight, which Apps Script doesn't answer.
 */
export async function submitRegistration(payload: Payload): Promise<RegisterResult> {
  // No script URL yet (local development) -> pretend it worked so the UI can be tested.
  if (!config.scriptUrl) {
    await sleep(900);
    return { ok: true, link: 'https://chat.whatsapp.com/DEMO-GROUP-LINK', duplicate: false, demo: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(config.scriptUrl, {
      method: 'POST',
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, error: 'network' };
    return (await res.json()) as RegisterResult;
  } catch {
    return { ok: false, error: 'network' };
  } finally {
    clearTimeout(timer);
  }
}

/** "Already registered?" – asks the script for the group link + grade of this student. */
export async function lookupRegistration(phone: string, parentPhone: string): Promise<LookupResult> {
  if (!config.scriptUrl) {
    await sleep(700);
    return {
      ok: true,
      demo: true,
      items: [{ programme: 'al', grade: 2029, link: 'https://chat.whatsapp.com/DEMO-GROUP-LINK' }],
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(config.scriptUrl, {
      method: 'POST',
      body: JSON.stringify({ action: 'lookup', phone, parentPhone }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, error: 'network' };
    return (await res.json()) as LookupResult;
  } catch {
    return { ok: false, error: 'network' };
  } finally {
    clearTimeout(timer);
  }
}
