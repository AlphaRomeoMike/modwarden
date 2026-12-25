import { DatabaseSync } from 'node:sqlite';

import worker from '../src/index';
import type { Env } from '../src/types';

const ORIGIN = 'https://vault.example.test';
const BROWSER_USER_AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const ENCRYPTED = '2.aXY=|ZGF0YQ==|bWFj';

const sqlite = new DatabaseSync(':memory:');

function prepare(sql: string, params: any[] = []) {
  return {
    bind: (...values: any[]) => prepare(sql, values),
    first: async () => sqlite.prepare(sql).get(...params) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...params) }),
    run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...params).changes) } }),
  };
}

// Node has no Workers cache, which the rate limit on public reads uses. This one never remembers anything.
Object.defineProperty(globalThis, 'caches', { value: { open: async () => ({ match: async () => undefined, put: async () => {} }) } });

const ctx = { waitUntil() {}, passThroughOnException() {} } as unknown as ExecutionContext;
let requestCount = 0;

/** Sends a request through the whole Worker. Each call uses a new IP, so rate limits stay out of the way. */
export async function callWorker(
  path: string,
  init: RequestInit,
  vars: Partial<Env> = {}
): Promise<{ status: number; body: any }> {
  const env = {
    DB: { prepare, batch: (statements: any[]) => Promise.all(statements.map((statement) => statement.run())) },
    JWT_SECRET: 'registration-test-secret-of-32-bytes',
    ...vars,
  } as unknown as Env;
  const headers = new Headers(init.headers);
  requestCount++;
  headers.set('CF-Connecting-IP', `10.0.${requestCount >> 8}.${requestCount & 255}`);
  const response = await worker.fetch(new Request(ORIGIN + path, { ...init, headers }), env, ctx);
  return { status: response.status, body: await response.json() };
}

/** Registers the way the web vault does. `userAgent: null` sends no User-Agent header. */
export function register(
  email: string,
  options: { inviteCode?: string; userAgent?: string | null; vars?: Partial<Env>; body?: Record<string, unknown> } = {}
) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Origin: ORIGIN };
  const userAgent = options.userAgent === undefined ? BROWSER_USER_AGENT : options.userAgent;
  if (userAgent !== null) headers['User-Agent'] = userAgent;
  return callWorker('/api/accounts/register', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email,
      masterPasswordHash: 'client-side-hash',
      key: ENCRYPTED,
      kdf: 0,
      kdfIterations: 600_000,
      keys: { publicKey: 'cHVibGlj', encryptedPrivateKey: ENCRYPTED },
      inviteCode: options.inviteCode,
      ...options.body,
    }),
  }, options.vars);
}

/** Logs in the way Bitwarden apps do, with the password hash that register() uses. */
export function login(email: string, headers: Record<string, string> = {}, vars: Partial<Env> = {}) {
  return callWorker('/identity/connect/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams({
      grant_type: 'password',
      username: email,
      password: 'client-side-hash',
      scope: 'api offline_access',
      client_id: 'web',
      deviceType: '9',
      deviceIdentifier: 'registration-test',
      deviceName: 'test',
    }).toString(),
  }, vars);
}

/** Creates an unused invite and returns its code. */
export function createInvite(): string {
  const code = crypto.randomUUID();
  const now = new Date().toISOString();
  const { id } = sqlite.prepare("SELECT id FROM users WHERE role = 'admin'").get() as { id: string };
  sqlite
    .prepare("INSERT INTO invites(code, created_by, expires_at, status, created_at, updated_at) VALUES(?, ?, ?, 'active', ?, ?)")
    .run(code, id, new Date(Date.now() + 3_600_000).toISOString(), now, now);
  return code;
}

export function inviteStatus(code: string): string {
  return (sqlite.prepare('SELECT status FROM invites WHERE code = ?').get(code) as { status: string }).status;
}
