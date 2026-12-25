import { isbot } from 'isbot';
import type { Env } from '../types';

/**
 * Stops obvious scripts and automated browsers from registering. Both signals come from the client and can be
 * faked, so this only raises the effort. Nothing about the device is stored or logged.
 */
export function isAutomatedSignupBlocked(
  request: Request,
  automationDetected: unknown,
  env: Pick<Env, 'ALLOW_AUTOMATED_SIGNUP'>
): boolean {
  if (String(env.ALLOW_AUTOMATED_SIGNUP || '').trim() === '1') return false;
  const userAgent = (request.headers.get('User-Agent') || '').trim();
  return !userAgent || isbot(userAgent) || automationDetected === true;
}
