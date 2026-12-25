import assert from 'node:assert/strict';
import test from 'node:test';

import { unstable_readConfig } from 'wrangler';

import { buildConfigResponse } from '../src/config-response';

test('config enables the official Bitwarden desktop settings dialog', () => {
  const body = buildConfigResponse('https://vault.example.test');

  assert.equal(body.featureStates['desktop-ui-settings-dialog'], true);
  assert.equal(body.environment.vault, 'https://vault.example.test');
  assert.equal(body.object, 'config');
});

// Attachment and Send links carry access tokens in the query string, so recorded URLs must not include it.
for (const config of ['wrangler.toml', 'wrangler.kv.toml']) {
  test(`${config} removes query strings from recorded URLs`, () => {
    const { observability } = unstable_readConfig({ config }, { hideWarnings: true });

    assert.equal(observability?.redact_query_string, true);
  });
}
