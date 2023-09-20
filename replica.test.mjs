import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fixturePaths, replicate, repair, verify } from './replica.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'replica-fixture-'));
try {
  const data = Buffer.from('verified sample');
  replicate(root, 'fixture', data);
  const [north, east] = fixturePaths(root, 'fixture');
  fs.unlinkSync(north);
  assert.equal(repair(root, 'fixture'), 1);
  assert.ok(verify(root, 'fixture', data));
  fs.writeFileSync(east, 'different');
  assert.equal(repair(root, 'fixture'), 0);
  assert.equal(verify(root, 'fixture', data), false);
  fs.unlinkSync(north);
  assert.throws(() => repair(root, 'fixture'), /matching/);
  assert.throws(() => fixturePaths(root, '../outside'));
} finally {
  fs.rmSync(root, { recursive: true });
}
