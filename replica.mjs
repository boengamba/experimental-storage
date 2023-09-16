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

export function repair(root, name) {
  const paths = fixturePaths(root, name);
  const existing = new Map();
  const missing = [];
  for (const file of paths) {
    try {
      const bytes = fs.readFileSync(file);
      const key = bytes.toString('base64');
      existing.set(key, [...(existing.get(key) || []), bytes]);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      missing.push(file);
    }
  }
  const quorum = [...existing.values()].find(copies => copies.length >= 2);
  if (!quorum) throw new Error('Two matching replicas are required');
  for (const file of missing) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, quorum[0], { flag: 'wx' });
  }
  return missing.length;
}

export function verify(root, name, expected) {
  return fixturePaths(root, name).every(target => fs.readFileSync(target).equals(expected));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , action, root, name, input] = process.argv;
  if (!root || !name) throw new Error('Usage: node replica.mjs put|repair|verify ROOT NAME [INPUT]');
  if (action === 'put') replicate(root, name, fs.readFileSync(input));
  else if (action === 'repair') console.log('Repaired copies:', repair(root, name));
  else if (action === 'verify') {
    if (!verify(root, name, fs.readFileSync(input))) throw new Error('Unexpected replica contents');
    console.log('READ VERIFIED');
  } else throw new Error('Unknown action');
}
