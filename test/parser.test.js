import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEnv, validateEnv, generateExample } from '../src/parser.js';

test('parseEnv parses keys, strips quotes, and ignores comments', () => {
  const raw = '# Database config\nPORT=3000\nAPI_KEY="secret_123"\nEMPTY_VAR=\n';
  const parsed = parseEnv(raw);
  assert.equal(parsed.get('PORT'), '3000');
  assert.equal(parsed.get('API_KEY'), 'secret_123');
  assert.equal(parsed.get('EMPTY_VAR'), '');
  assert.equal(parsed.size, 3);
});

test('validateEnv detects missing, empty, and extra keys', () => {
  const env = parseEnv('PORT=8080\nDB_URL=\nDEBUG=true');
  const example = parseEnv('PORT=\nDB_URL=\nJWT_SECRET=');
  const res = validateEnv(env, example);
  assert.equal(res.valid, false);
  assert.deepEqual(res.missing, ['JWT_SECRET']);
  assert.deepEqual(res.empty, ['DB_URL']);
  assert.deepEqual(res.extra, ['DEBUG']);
});

test('generateExample strips secret values', () => {
  const env = parseEnv('PORT=3000\nSECRET=my_token');
  const output = generateExample(env);
  assert.match(output, /PORT=\n/);
  assert.match(output, /SECRET=\n/);
  assert.doesNotMatch(output, /my_token/);
});
