#!/usr/bin/env node
const assert = require('assert');
const { readRepoText, repoExists } = require('../lib/helpers');

assert.ok(repoExists('scripts/setup-profile.js'), 'scripts/setup-profile.js must exist.');
const source = readRepoText('scripts/setup-profile.js');

const expectedMarkers = [
  'profile-resolution',
  'active_profile',
  'profile.json',
  'profile',
];

for (const marker of expectedMarkers) {
  assert.ok(
    source.includes(marker),
    `scripts/setup-profile.js should reference '${marker}' as part of the profile setup contract.`
  );
}

console.log('PASS scripts/setup-profile.test.js');
