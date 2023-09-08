import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function fixturePaths(root, name) {
  if (!/^[a-z0-9][a-z0-9-]{0,47}$/.test(name)) throw new Error('Invalid fixture name');
  return ['north', 'east', 'west'].map(node => path.join(root, node, name));
}

export function replicate(root, name, payload) {
  if (payload.length > 1048576) throw new Error('Use a fixture below 1 MiB');
  for (const target of fixturePaths(root, name)) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, payload);
  }
}
