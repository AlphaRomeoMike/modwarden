import type { Env } from '../types';

type TurnstileEnv = Pick<Env, 'TURNSTILE_SITE_KEY' | 'TURNSTILE_SECRET_KEY'>;

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const SITEVERIFY_TIMEOUT_MS = 10_000;
const MAX_TOKEN_LENGTH = 2048;

// These mean the visitor's token was refused. Any other code is a problem the server's administrator should see.
const TOKEN_ERROR_CODES = new Set(['missing-input-response', 'invalid-input-response', 'timeout-or-duplicate']);

function readKeys(env: TurnstileEnv): { siteKey: string; secretKey: string } | null {
  const siteKey = String(env.TURNSTILE_SITE_KEY || '').trim();
  const secretKey = String(env.TURNSTILE_SECRET_KEY || '').trim();
  return siteKey && secretKey ? { siteKey, secretKey } : null;
}

/** The public site key, or null while the check is off. The check is on only when both keys are set. */
export function getTurnstileSiteKey(env: TurnstileEnv): string | null {
  return readKeys(env)?.siteKey ?? null;
}

/** Asks Cloudflare whether the token is good. Anything other than a clear yes blocks the sign-up. */
export async function isTurnstileBlocked(request: Request, token: unknown, env: TurnstileEnv): Promise<boolean> {
  const keys = readKeys(env);
  if (!keys) return false;
  if (typeof token !== 'string' || !token || token.length > MAX_TOKEN_LENGTH) return true;

  const form = new URLSearchParams({ secret: keys.secretKey, response: token });
  const clientIp = request.headers.get('CF-Connecting-IP');
  if (clientIp) form.set('remoteip', clientIp);

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    });
    const result = await response.json<{ success?: boolean; 'error-codes'?: string[] }>();
    if (response.ok && result.success === true) return false;

    const codes = result['error-codes'] ?? [];
    if (!codes.length || codes.some((code) => !TOKEN_ERROR_CODES.has(code))) {
      console.error('Turnstile could not check a sign-up:', response.status, codes);
    }
  } catch (error) {
    console.error('Turnstile could not be reached:', error instanceof Error ? error.name : 'unknown error');
  }
  return true;
}
