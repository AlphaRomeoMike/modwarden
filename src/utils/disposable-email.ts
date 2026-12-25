import { isDisposableEmailDomain } from 'disposable-email-domains-js';
import type { Env } from '../types';

type DisposableEmailEnv = Pick<Env, 'ALLOW_DISPOSABLE_EMAIL' | 'DISPOSABLE_EMAIL_ALLOWLIST'>;

// The bundled list stores internationalised domains as punycode, so names are converted the way a browser does it.
function normalizeDomain(value: string): string {
  const domain = value.trim().toLowerCase();
  try {
    return new URL(`http://${domain}`).hostname.replace(/\.+$/, '');
  } catch {
    return domain;
  }
}

function isAllowlisted(domain: string, env: DisposableEmailEnv): boolean {
  return String(env.DISPOSABLE_EMAIL_ALLOWLIST || '')
    .split(',')
    .filter((entry) => entry.trim())
    .map((entry) => normalizeDomain(entry.replace('@', '')))
    .some((allowed) => domain === allowed || domain.endsWith(`.${allowed}`));
}

/** Checks a list bundled with the Worker. The address never leaves the server. */
export function isDisposableEmailBlocked(email: string, env: DisposableEmailEnv): boolean {
  if (String(env.ALLOW_DISPOSABLE_EMAIL || '').trim() === '1') return false;
  const domain = normalizeDomain(email.slice(email.lastIndexOf('@') + 1));
  return isDisposableEmailDomain(domain) && !isAllowlisted(domain, env);
}
