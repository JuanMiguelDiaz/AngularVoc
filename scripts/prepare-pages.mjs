import { copyFile, writeFile } from 'node:fs/promises';
const directory = new URL('../dist/angular-voc/browser/', import.meta.url);
await copyFile(new URL('index.html', directory), new URL('404.html', directory));
await writeFile(new URL('.nojekyll', directory), '');
console.log('GitHub Pages build ready in dist/angular-voc/browser (base: /AngularVoc/).');
