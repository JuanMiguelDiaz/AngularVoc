import { cp, rm } from 'node:fs/promises';
// Only run explicitly: replaces the tracked static publication, never source files.
const docs = new URL('../docs/', import.meta.url);
await rm(docs, { recursive: true, force: true });
await cp(new URL('../dist/angular-voc/browser/', import.meta.url), docs, { recursive: true });
console.log('Updated docs/. Review and commit these generated files to publish via branch-based Pages.');
