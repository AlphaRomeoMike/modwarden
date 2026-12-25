import assert from 'node:assert/strict';
import test from 'node:test';

import { callWorker, createInvite, inviteStatus, register } from './registration-test-env';

// The first account becomes the owner, so the order of these tests matters.
test('the first account needs no invite and becomes the owner', async () => {
  const { status, body } = await register('owner@example.com');
  assert.equal(status, 200);
  assert.equal(body.role, 'admin');
});

test('later accounts need an invite', async () => {
  assert.equal((await register('second@example.com')).status, 403);

  const inviteCode = createInvite();
  const { status, body } = await register('second@example.com', { inviteCode });
  assert.equal(status, 200);
  assert.equal(body.role, 'user');
  assert.equal(inviteStatus(inviteCode), 'used');
});

test('the sign-up endpoints of the official apps are not supported', async () => {
  for (const path of ['/identity/accounts/register/send-verification-email', '/identity/accounts/register/finish']) {
    const { status } = await callWorker(path, { method: 'POST', body: '{}' });
    assert.equal(status, 501, path);
  }
});
