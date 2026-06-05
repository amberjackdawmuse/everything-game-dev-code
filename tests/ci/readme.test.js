#!/usr/bin/env node
const assert = require('assert');
const { readRepoText, repoExists } = require('../lib/helpers');

assert.ok(repoExists('README.md'), 'README.md must exist at repository root.');
const readme = readRepoText('README.md');

const expectedSections = [
  '# Everything Game Dev Code',
  'agents/',
  'skills/',
  'commands/',
  'rules/',
  'docs/templates/',
  'docs/orchestration/',
  'manifests/',
  'schemas/',
];

for (const needle of expectedSections) {
  assert.ok(
    readme.includes(needle),
    `README.md should mention or document '${needle}'.`
  );
}

console.log('PASS ci/readme.test.js');
