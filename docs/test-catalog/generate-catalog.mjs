import { globSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';

import Mocha from 'mocha';

const mocha = new Mocha();
for (const file of globSync('tests/**/*.spec.ts').sort()) {
  mocha.addFile(file);
}
await mocha.loadFilesAsync();

const tests = [];
mocha.suite.eachTest((test) => {
  const fullTitle = test.fullTitle();
  const tags = Array.from(fullTitle.matchAll(/(?:^|\s)@([\w-]+)(?=\s|$)/g), ([, tag]) => tag);
  tests.push({
    title: fullTitle.replace(/(?:^|\s)@[\w-]+(?=\s|$)/g, '').trim(),
    file: relative(process.cwd(), test.file),
    tags: [...new Set(tags)],
    profiles: ['android', 'ios'],
  });
});

if (!tests.length) throw new Error('No Mocha tests were collected.');
writeFileSync(
  new URL('catalog.json', import.meta.url),
  JSON.stringify({
    source: process.env.GITHUB_REPOSITORY && process.env.GITHUB_SHA
      ? `https://github.com/${process.env.GITHUB_REPOSITORY}/blob/${process.env.GITHUB_SHA}/`
      : null,
    tests,
  }),
);
