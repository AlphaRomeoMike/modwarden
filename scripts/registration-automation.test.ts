import assert from 'node:assert/strict';
import test, { before, type TestContext } from 'node:test';

import { isAutomatedSignupBlocked } from '../src/utils/signup-automation';
import { isBrowserAutomated } from '../webapp/src/lib/automation-check';
import { createInvite, inviteStatus, login, register } from './registration-test-env';

const blocked = (userAgent: string, automationDetected?: unknown, vars = {}) =>
  isAutomatedSignupBlocked(new Request('https://vault.example.test', { headers: { 'User-Agent': userAgent } }), automationDetected, vars);

const FIREFOX = 'Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0';

before(async () => {
  // Also shows that the owner account is exempt.
  assert.equal((await register('owner@example.com', { userAgent: 'curl/8.5.0', body: { automationDetected: true } })).status, 200);
});

test('refuses scripts, headless browsers and a missing User-Agent', () => {
  for (const userAgent of [
    'curl/8.5.0',
    'python-requests/2.32.3',
    'node',
    'Go-http-client/2.0',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/140.0.0.0 Safari/537.36',
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    '',
  ]) {
    assert.equal(blocked(userAgent), true, userAgent);
  }
});

test('accepts the browsers and Bitwarden apps people use', () => {
  for (const userAgent of [
    FIREFOX,
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 OPR/124.0.0.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36',
    'Bitwarden_Mobile/2026.11.0 (release/standard) (Android 16; SDK 36; Model Pixel 8)',
    'Bitwarden_CLI/2026.11.0 (MACOS)',
  ]) {
    assert.equal(blocked(userAgent), false, userAgent);
  }
});

test('uses the web vault report only when it says yes', () => {
  assert.equal(blocked(FIREFOX, true), true);
  for (const report of [undefined, false, null, 'false']) assert.equal(blocked(FIREFOX, report), false);
});

test('only the value 1 turns the check off', () => {
  assert.equal(blocked('curl/8.5.0', true, { ALLOW_AUTOMATED_SIGNUP: '1' }), false);
  assert.equal(blocked('curl/8.5.0', true, { ALLOW_AUTOMATED_SIGNUP: 'no' }), true);
});

test('refuses the registration without spending the invite', async () => {
  const inviteCode = createInvite();
  for (const options of [{ userAgent: 'curl/8.5.0' }, { userAgent: null }, { body: { automationDetected: true } }]) {
    const { status, body } = await register('new@example.com', { inviteCode, ...options });
    assert.equal(status, 403);
    assert.equal(body.ErrorModel.Message, 'Automated registration is not allowed');
  }
  assert.equal(inviteStatus(inviteCode), 'active');

  assert.equal((await register('new@example.com', { inviteCode })).status, 200);
});

test('the variable reaches the registration endpoint', async () => {
  const { status } = await register('script@example.com', {
    inviteCode: createInvite(),
    userAgent: 'curl/8.5.0',
    vars: { ALLOW_AUTOMATED_SIGNUP: '1' },
  });
  assert.equal(status, 200);
});

test('login never looks at the device', async () => {
  assert.equal((await login('owner@example.com', { 'User-Agent': 'curl/8.5.0' })).status, 200);
});

function fakeBrowser(t: TestContext, options: { webdriver?: boolean; attributes?: string[]; window?: object } = {}) {
  const document = { documentElement: { getAttributeNames: () => options.attributes ?? ['lang'] } };
  const globals = { navigator: { webdriver: options.webdriver ?? false }, document, window: { document, ...options.window } };
  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() => (original ? Object.defineProperty(globalThis, name, original) : Reflect.deleteProperty(globalThis, name)));
  }
}

test('the web vault recognises automated browsers and makes no request', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', () => assert.fail('no request expected'));
  for (const [options, expected] of [
    [{}, false],
    [{ webdriver: true }, true],
    [{ attributes: ['lang', 'webdriver'] }, true],
    [{ window: { cdc_adoQpoasnfa76pfcZLmcfl_Promise: 1 } }, true],
  ] as const) {
    await t.test(JSON.stringify(options), async (sub) => {
      fakeBrowser(sub, options as Parameters<typeof fakeBrowser>[1]);
      assert.equal(await isBrowserAutomated(), expected);
    });
  }
  assert.equal(request.mock.callCount(), 0);
});
