import assert from 'node:assert/strict';
import test, { before, type TestContext } from 'node:test';

import { callWorker, createInvite, inviteStatus, login, register } from './registration-test-env';

const SITE_KEY = 'test-site-key';
const SECRET_KEY = 'test-secret-key';
const BOTH_KEYS = { TURNSTILE_SITE_KEY: SITE_KEY, TURNSTILE_SECRET_KEY: SECRET_KEY };
const REFUSED = 'Human verification failed';

function mockSiteverify(t: TestContext, answer: () => Response | Promise<Response>) {
  return t.mock.method(globalThis, 'fetch', async (_url: string, _init: RequestInit) => answer());
}

const accepted = () => Response.json({ success: true, 'error-codes': [] });
const rejected = (...codes: string[]) => () => Response.json({ success: false, 'error-codes': codes });

before(async () => {
  // The owner is exempt, and the site key is not offered yet, so wrong keys cannot block first-time setup.
  const bootstrap = await callWorker('/api/web-bootstrap', {}, BOTH_KEYS);
  assert.equal(bootstrap.body.turnstileSiteKey, null);
  assert.equal((await register('owner@example.com', { vars: BOTH_KEYS })).status, 200);
});

test('without both keys the check is off', async (t) => {
  const siteverify = mockSiteverify(t, () => assert.fail('no request expected'));
  for (const [index, vars] of [
    {},
    { TURNSTILE_SITE_KEY: SITE_KEY },
    { TURNSTILE_SECRET_KEY: SECRET_KEY },
    { TURNSTILE_SITE_KEY: SITE_KEY, TURNSTILE_SECRET_KEY: ' ' },
  ].entries()) {
    const { status } = await register(`off${index}@example.com`, { inviteCode: createInvite(), vars });
    assert.equal(status, 200, JSON.stringify(vars));
    assert.equal((await callWorker('/api/web-bootstrap', {}, vars)).body.turnstileSiteKey, null);
  }
  assert.equal(siteverify.mock.callCount(), 0);
});

test('the web vault gets the site key and never the secret', async () => {
  const { status, body } = await callWorker('/api/web-bootstrap', {}, BOTH_KEYS);
  assert.equal(status, 200);
  assert.equal(body.turnstileSiteKey, SITE_KEY);
  assert.ok(!JSON.stringify(body).includes(SECRET_KEY));
});

test('refuses a missing or malformed token without asking Cloudflare', async (t) => {
  const siteverify = mockSiteverify(t, accepted);
  const inviteCode = createInvite();
  for (const turnstileToken of [undefined, '', 1, ['token'], 'x'.repeat(2049)]) {
    const { status, body } = await register('new@example.com', { inviteCode, vars: BOTH_KEYS, body: { turnstileToken } });
    assert.equal(status, 403);
    assert.equal(body.ErrorModel.Message, REFUSED);
  }
  assert.equal(siteverify.mock.callCount(), 0);
  assert.equal(inviteStatus(inviteCode), 'active');
});

for (const [name, answer] of [
  ['a rejected token', rejected('invalid-input-response')],
  ['a used or expired token', rejected('timeout-or-duplicate')],
  ['a wrong secret', rejected('invalid-input-secret')],
  ['a server error', () => Response.json({ success: true }, { status: 500 })],
  ['an answer that is not JSON', () => new Response('<html>')],
  ['an answer without a clear yes', () => Response.json({ success: 'true' })],
  ['a network failure', () => Promise.reject(new TypeError('network failure'))],
] as const) {
  test(`refuses ${name} without spending the invite`, async (t) => {
    const siteverify = mockSiteverify(t, answer);
    const log = t.mock.method(console, 'error', () => {});
    const inviteCode = createInvite();
    const { status, body } = await register('new@example.com', {
      inviteCode,
      vars: BOTH_KEYS,
      body: { turnstileToken: 'visitor-token' },
    });
    assert.equal(status, 403);
    assert.equal(body.ErrorModel.Message, REFUSED);
    assert.equal(siteverify.mock.callCount(), 1);
    assert.equal(inviteStatus(inviteCode), 'active');
    assert.doesNotMatch(JSON.stringify([body, log.mock.calls.map((call) => call.arguments)]), /visitor-token|test-secret-key/);
  });
}

test('an accepted token creates the account', async (t) => {
  const siteverify = mockSiteverify(t, accepted);
  const inviteCode = createInvite();
  const { status } = await register('new@example.com', { inviteCode, vars: BOTH_KEYS, body: { turnstileToken: 'visitor-token' } });
  assert.equal(status, 200);
  assert.equal(inviteStatus(inviteCode), 'used');

  const [url, init] = siteverify.mock.calls[0].arguments;
  assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  const { remoteip, ...sent } = Object.fromEntries(init.body as URLSearchParams);
  assert.deepEqual(sent, { secret: SECRET_KEY, response: 'visitor-token' });
  assert.match(remoteip, /^10\.0\./);
});

test('the local checks run before the request to Cloudflare', async (t) => {
  const siteverify = mockSiteverify(t, accepted);
  const body = { turnstileToken: 'visitor-token' };
  await register('other@example.com', { vars: BOTH_KEYS, body });
  await register('other@mailinator.com', { inviteCode: createInvite(), vars: BOTH_KEYS, body });
  await register('other@example.com', { inviteCode: createInvite(), userAgent: 'curl/8.5.0', vars: BOTH_KEYS, body });
  assert.equal(siteverify.mock.callCount(), 0);
});

test('login needs no token', async (t) => {
  const siteverify = mockSiteverify(t, accepted);
  assert.equal((await login('owner@example.com', {}, BOTH_KEYS)).status, 200);
  assert.equal(siteverify.mock.callCount(), 0);
});
