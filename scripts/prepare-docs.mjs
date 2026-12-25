import { cp, mkdtemp, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Only run explicitly: replaces the tracked static publication, never source files.
const docs = fileURLToPath(new URL('../docs', import.meta.url));
const staging = await mkdtemp(fileURLToPath(new URL('../.pages-', import.meta.url)));
const next = join(staging, 'next');
const previous = join(staging, 'previous');
let hasPrevious = false;

try {
  await cp(new URL('../dist/angular-voc/browser/', import.meta.url), next, { recursive: true });
  try {
    await rename(docs, previous);
    hasPrevious = true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  try {
    await rename(next, docs);
  } catch (error) {
    if (hasPrevious) {
      await rename(previous, docs);
      hasPrevious = false;
    }
    throw error;
  }

  hasPrevious = false;
  console.log('Updated docs/. Review and commit these generated files to publish via branch-based Pages.');
} finally {
  if (!hasPrevious) await rm(staging, { recursive: true, force: true });
}
