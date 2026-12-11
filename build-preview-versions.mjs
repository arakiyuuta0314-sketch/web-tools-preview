import {createHash} from 'node:crypto';
import {existsSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

// Existing catalog URLs only. Remove an entry when its preview is next updated.
const legacy = new Map([
  ['coin-jar', 'coin-jar'], ['myprof', 'myprof'], ['wish-note', 'wish-note'],
  ['hoshikuzu', 'hoshikuzu'], ['hanafuda', 'hanafuda'], ['number-sum', 'number-sum'],
  ['number-match', 'number-match'], ['line-connect', 'line-connect'],
  ['app-030', 'app-030'], ['diamond-dig', 'diamond-dig'],
]);
const buildMeta = /(<meta name="preview-build" content=")(\d+)(">)/g;
const versionSlot = /(<small data-preview-version>)[^<]*(<\/small>)/g;
const assetReference = /(["'])(\.\.?\/[\w./-]+)\?_previewAsset=\d+(?:-[a-f0-9]{16})?\1/g;
const textExtensions = new Set(['.html', '.css', '.js', '.mjs', '.svg', '.json', '.webmanifest']);
const text = path => readFileSync(path, 'utf8').replace(/\r\n?/g, '\n');
const escapeHTML = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inside = (base, path) => path.startsWith(base + sep);

export function buildPreviewVersions(root, entries) {
  root = realpathSync(root);
  const updater = join(root, 'preview-updater.js');
  const claimed = new Set();
  const outputs = [];
  for (const {id, entry, version} of entries) {
    const htmlPath = realpathSync(resolve(root, entry));
    const directory = dirname(htmlPath);
    if (!inside(root, htmlPath)) throw Error(id + ': preview entry must be within the repository');
    const html = text(htmlPath);
    const meta = [...html.matchAll(buildMeta)];
    if (!meta.length && !html.includes('name="preview-build"') &&
        legacy.get(id) === relative(root, directory) && htmlPath === join(directory, 'index.html')) continue;
    const updaterTag = '<script src="' + relative(directory, updater).split(sep).join('/') + '?_previewAsset=0"></script>';
    const normalizedHTML = html.replace(assetReference, (_, quote, asset) => quote + asset + '?_previewAsset=0' + quote);
    if (meta.length !== 1 || [...html.matchAll(versionSlot)].length !== 1 ||
        typeof version !== 'string' || !version.trim() ||
        !normalizedHTML.includes(updaterTag)) {
      throw Error(id + ': register the shared preview updater and version slot (docs/PREVIEW_UPDATES.md)');
    }
    if (claimed.has(directory)) throw Error(id + ': only one preview build per app directory');
    claimed.add(directory);

    const sources = new Map();
    function collect(path) {
      if (sources.has(path)) return;
      if (path !== updater && !inside(directory, path)) throw Error(id + ': dependency outside app: ' + path);
      let source = textExtensions.has(extname(path)) ? text(path) : readFileSync(path);
      if (path === htmlPath) {
        source = source.replace(buildMeta, (_, open, old, close) => open + '0' + close)
          .replace(versionSlot, '$1$2');
      }
      sources.set(path, source);
      if (typeof source === 'string' && path !== updater) {
        for (const [, , dependency] of source.matchAll(assetReference)) {
          collect(realpathSync(resolve(dirname(path), dependency)));
        }
      }
    }
    collect(htmlPath);
    const updaterRevision = createHash('sha256').update(sources.get(updater)).digest('hex').slice(0, 16);

    const hash = createHash('sha256');
    hash.update(JSON.stringify(version));
    const sourcePaths = new Map([...sources].map(([path, source]) =>
      [relative(root, path).split(sep).join('/'), source]));
    for (const path of [...sourcePaths.keys()].sort()) {
      const source = sourcePaths.get(path);
      const normalized = typeof source === 'string'
        ? source.replace(assetReference, (_, quote, asset) => quote + asset + '?_previewAsset=0' + quote)
        : source;
      hash.update(JSON.stringify([path,
        createHash('sha256').update(normalized).digest('hex')]));
    }
    const revision = hash.digest('hex');
    const manifestPath = join(directory, 'preview-version.json');
    const previous = existsSync(manifestPath) ? JSON.parse(text(manifestPath)) : null;
    if ((previous && (!Number.isSafeInteger(previous.build) || previous.build < 1 ||
        !/^[a-f0-9]{64}$/.test(previous.revision))) ||
        Number(meta[0][2]) > (previous?.build ?? 0)) {
      throw Error(id + ': restore the last generated preview-version.json before building');
    }
    const build = previous?.revision === revision ? previous.build : (previous?.build ?? 0) + 1;
    if (!Number.isSafeInteger(build)) throw Error(id + ': preview build number exceeds safe range');
    outputs.push([manifestPath, JSON.stringify({version, build, revision}, null, 2) + '\n']);
    for (const [path, source] of sources) {
      if (path === updater || typeof source !== 'string') continue;
      let stamped = source.replace(assetReference, (_, quote, asset) => {
        const suffix = resolve(dirname(path), asset) === updater ? '-' + updaterRevision : '';
        return quote + asset + '?_previewAsset=' + build + suffix + quote;
      });
      if (path === htmlPath) {
        stamped = stamped.replace(buildMeta, (_, open, old, close) => open + build + close)
          .replace(versionSlot, (_, open, close) => open + escapeHTML(version) + ' · Build ' + build + close);
      }
      outputs.push([path, stamped]);
    }
  }
  for (const [path, content] of outputs) {
    if (!existsSync(path) || text(path) !== content) writeFileSync(path, content);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  buildPreviewVersions(dirname(fileURLToPath(import.meta.url)), JSON.parse(readFileSync(0, 'utf8')));
}
