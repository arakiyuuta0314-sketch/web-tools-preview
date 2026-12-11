import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename, dirname, join, resolve} from 'node:path';
import {buildPreviewVersions} from './build-preview-versions.mjs';

const root = mkdtempSync(join(tmpdir(), 'preview-build-'));
const write = (path, content) => writeFileSync(join(root, path), content);
const read = path => readFileSync(join(root, path), 'utf8');
const manifest = () => JSON.parse(read('demo/preview-version.json'));
const entries = [{id:'demo', entry:'demo/index.html', version:'Trial v1 & QA'}];
const build = () => buildPreviewVersions(root, entries);

try {
  mkdirSync(join(root, 'demo'));
  mkdirSync(join(root, 'app-030'));
  write('app-030/index.html', '<meta name="app030-preview-build" content="20261209.9">');
  write('preview-updater.js', '// shared script\n');
  write('demo/index.html', '<meta name="preview-build" content="0">\n' +
    '<script src="../preview-updater.js?_previewAsset=0"></script>\n' +
    '<link rel="stylesheet" href="./style.css?_previewAsset=0">\n' +
    '<script type="module" src="./app.mjs?_previewAsset=0"></script>\n' +
    '<small data-preview-version></small>\n');
  write('demo/style.css', '@import "./theme.css?_previewAsset=0";\n');
  write('demo/theme.css', 'body {color: blue}\n');
  write('demo/app.mjs', 'import "./dependency.mjs?_previewAsset=0";\n');
  write('demo/dependency.mjs', 'export const value = 1;\n');
  build();
  const first = manifest();
  assert.equal(first.build, 1);
  assert.match(read('demo/index.html'), /content="1"/);
  assert.match(read('demo/index.html'), /Trial v1 &amp; QA · Build 1/);
  assert.match(read('demo/index.html'), /style\.css\?_previewAsset=1/);
  assert.match(read('demo/app.mjs'), /dependency\.mjs\?_previewAsset=1/);
  assert.match(read('demo/style.css'), /theme\.css\?_previewAsset=1/);
  build();
  assert.deepEqual(manifest(), first);
  write('demo/dependency.mjs', 'export const value = 1;\r\n');
  build();
  assert.deepEqual(manifest(), first);
  write('demo/dependency.mjs', 'export const value = 2;\n');
  build();
  assert.equal(manifest().build, 2);
  assert.notEqual(manifest().revision, first.revision);
  assert.match(read('demo/app.mjs'), /dependency\.mjs\?_previewAsset=2/);
  assert.match(read('demo/index.html'), /content="2"/);
  write('demo/theme.css', 'body {color: red}\n');
  build();
  assert.equal(manifest().build, 3);
  write('preview-updater.js', '// changed shared script\n');
  build();
  assert.equal(manifest().build, 4);
  buildPreviewVersions(root,[{id:'app-030',entry:'app-030/index.html'}]);
  assert.throws(() => buildPreviewVersions(root,[{id:'new',entry:'app-030/index.html'}]), /register the shared/);
  rmSync(join(root, 'demo/preview-version.json'));
  assert.throws(build, /restore the last generated/);
  console.log('Preview generation: registration gate, idempotence, line ending normalization, dependency bumps and monotonic history passed.');
} finally {
  assert.equal(dirname(resolve(root)), resolve(tmpdir()));
  assert(basename(root).startsWith('preview-build-'));
  rmSync(root, {recursive:true,force:true});
}
