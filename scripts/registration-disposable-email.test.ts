import assert from 'node:assert/strict';
import test, { before } from 'node:test';

import { isDisposableEmailBlocked } from '../src/utils/disposable-email';
import { createInvite, inviteStatus, login, register } from './registration-test-env';

before(async () => {
  // Also shows that the owner account is exempt.
  assert.equal((await register('owner@mailinator.com')).status, 200);
});

test('blocks temporary domains, however they are written', () => {
  for (const email of [
    'a@mailinator.com',
    'a@inbox.mailinator.com',
    'A@MailInator.COM',
    '  a@mailinator.com  ',
    'a@ mailinator.com',
    'a@mailinator.com.',
    'a@mailinator。com',
    '"a@example.com"@mailinator.com',
  ]) {
    assert.equal(isDisposableEmailBlocked(email, {}), true, email);
  }
});

test('accepts normal providers, look-alikes and mail alias services', () => {
  for (const email of [
    'a@gmail.com',
    'a@example.com',
    'a@my-mailinator.com',
    'a@mailinator.com.example.com',
    'mailinator.com@example.com',
    'a@duck.com',
    'a@mozmail.com',
    'a@privaterelay.appleid.com',
    'a@passmail.net',
    'a@simplelogin.com',
    'a@anonaddy.me',
  ]) {
    assert.equal(isDisposableEmailBlocked(email, {}), false, email);
  }
});

test('compares internationalised domains in both spellings', () => {
  const punycode = 'xn--5nx.cc';
  const unicode = '\u7075.cc';
  assert.equal(isDisposableEmailBlocked(`a@${punycode}`, {}), true);
  assert.equal(isDisposableEmailBlocked(`a@${unicode}`, {}), true);
  assert.equal(isDisposableEmailBlocked('a@m\u00fcnchen.de', {}), false);
  assert.equal(isDisposableEmailBlocked(`a@${punycode}`, { DISPOSABLE_EMAIL_ALLOWLIST: unicode }), false);
});

test('the allow-list accepts a domain and its subdomains only', () => {
  const env = { DISPOSABLE_EMAIL_ALLOWLIST: ' Mailinator.com , @yopmail.com,, ' };
  assert.equal(isDisposableEmailBlocked('a@mailinator.com', env), false);
  assert.equal(isDisposableEmailBlocked('a@inbox.mailinator.com', env), false);
  assert.equal(isDisposableEmailBlocked('a@yopmail.com', env), false);
  assert.equal(isDisposableEmailBlocked('a@guerrillamail.com', env), true);
  assert.equal(isDisposableEmailBlocked('a@mailinator.com', { DISPOSABLE_EMAIL_ALLOWLIST: 'inbox.mailinator.com' }), true);
  assert.equal(isDisposableEmailBlocked('a@mailinator.com', { DISPOSABLE_EMAIL_ALLOWLIST: ' , ' }), true);
});

test('only the value 1 turns the check off', () => {
  assert.equal(isDisposableEmailBlocked('a@mailinator.com', { ALLOW_DISPOSABLE_EMAIL: '1' }), false);
  assert.equal(isDisposableEmailBlocked('a@mailinator.com', { ALLOW_DISPOSABLE_EMAIL: '0' }), true);
});

test('refuses the registration without spending the invite', async () => {
  const inviteCode = createInvite();
  const { status, body } = await register('new@mailinator.com', { inviteCode });
  assert.equal(status, 400);
  assert.equal(body.ErrorModel.Message, 'Temporary email addresses cannot be used to register');
  assert.equal(body.error_description, body.ErrorModel.Message);
  assert.equal(inviteStatus(inviteCode), 'active');

  assert.equal((await register('new@example.com', { inviteCode })).status, 200);
});

test('the variables reach the registration endpoint', async () => {
  const allowlisted = await register('one@mailinator.com', {
    inviteCode: createInvite(),
    vars: { DISPOSABLE_EMAIL_ALLOWLIST: 'mailinator.com' },
  });
  assert.equal(allowlisted.status, 200);

  const switchedOff = await register('two@mailinator.com', { inviteCode: createInvite(), vars: { ALLOW_DISPOSABLE_EMAIL: '1' } });
  assert.equal(switchedOff.status, 200);
});

test('an existing account with a temporary address can still log in', async () => {
  const { status, body } = await login('owner@mailinator.com');
  assert.equal(status, 200);
  assert.ok(body.access_token);
});
