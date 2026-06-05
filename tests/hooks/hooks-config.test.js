#!/usr/bin/env node
const assert = require('assert');
const { readRepoJson } = require('../lib/helpers');

const config = readRepoJson('hooks/hooks.json');

assert.ok(config && typeof config === 'object', 'hooks config must be an object.');
assert.ok(config.hooks && typeof config.hooks === 'object', 'hooks config must contain a hooks object.');

const allowedPhases = new Set(['PreToolUse', 'PostToolUse', 'Stop', 'SessionStart', 'SessionEnd']);
for (const [phase, entries] of Object.entries(config.hooks)) {
  assert.ok(allowedPhases.has(phase), `Unexpected hook phase '${phase}'.`);
  assert.ok(Array.isArray(entries), `hooks.${phase} must be an array.`);
  for (const [index, entry] of entries.entries()) {
    assert.ok(entry && typeof entry === 'object', `hooks.${phase}[${index}] must be an object.`);
    assert.strictEqual(typeof entry.matcher, 'string', `hooks.${phase}[${index}].matcher must be a string.`);
    assert.ok(entry.matcher.length > 0, `hooks.${phase}[${index}].matcher must not be empty.`);
    assert.strictEqual(typeof entry.description, 'string', `hooks.${phase}[${index}].description must be a string.`);
    assert.ok(entry.description.length > 0, `hooks.${phase}[${index}].description must not be empty.`);
  }
}

console.log('PASS hooks/hooks-config.test.js');
