import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { replicate, repair, fixturePaths } from './replica.mjs';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'repair-repeat-'));
try {
  replicate(root, 'sample', Buffer.from('demo'));
  fs.unlinkSync(fixturePaths(root, 'sample')[1]);
  assert.equal(repair(root, 'sample'), 1);
  assert.equal(repair(root, 'sample'), 0);
} finally { fs.rmSync(root, { recursive: true }); }
