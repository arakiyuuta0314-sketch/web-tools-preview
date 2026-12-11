import {createHash} from 'node:crypto';
import {existsSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const app = realpathSync(join(root, 'diamond-dig'));
const entry = join(app, 'index.html');
const updater = realpathSync(join(root, 'preview-updater.js'));
const check = process.argv[2] === '--check';
if (process.argv.slice(2).join(' ') !== (check ? '--check' : '')) {
  throw Error('Usage: node prepare-diamond-preview.mjs [--check]');
}

const wrappers = new Map([
  ['mine.mjs', "import './mine-haul-v094.mjs';"],
  ['mine.css', "@import './mine-haul-v094.css';"],
  ['mine-effects.mjs', "export * from './mine-haul-effects-v094.mjs';"],
]);
for (const version of ['091', '092', '093']) {
  wrappers.set('mine-haul-v' + version + '.mjs', wrappers.get('mine.mjs'));
  wrappers.set('mine-haul-v' + version + '.css', wrappers.get('mine.css'));
  wrappers.set('mine-haul-effects-v' + version + '.mjs', wrappers.get('mine-effects.mjs'));
}

const meta = /<meta name="preview-build" content="(\d+)">/g;
const script = /<script src="\.\.\/preview-updater\.js(?:\?[^"]*)?"><\/script>/g;
const slot = /<small data-preview-version>[^<]*<\/small>/g;
const style = '<style id="diamond-preview-style">.kit-template [data-screen=home] [data-preview-version]{grid-column:2;grid-row:1;text-align:center;font-size:.6875rem;line-height:1.2;overflow-wrap:anywhere}</style>';
const aliases = /<!-- Preview build compatibility wrappers:[\s\S]*?-->/;
// The common builder follows these references and stamps the physical aliases.
// Keeping them in a comment avoids loading any wrapper on the canonical page.
const wrapperRefs = '<!-- Preview build compatibility wrappers:\n' +
  [...wrappers.keys()].map(name => '  "./' + name + '?_previewAsset=0"').join('\n') + '\n-->';
const reference = /(["'])(\.\.?\/[\w./-]+)(\?[^"'#\s]+)?\1/g;
const stamp = /^\?_previewAsset=\d+(?:-[a-f0-9]{16})?$/;
const textExtensions = new Set(['.html', '.mjs', '.js', '.css', '.svg', '.json', '.webmanifest']);
const manifest = check ? JSON.parse(readFileSync(join(app, 'preview-version.json'), 'utf8')) : null;
const updaterHash = check ? createHash('sha256')
  .update(readFileSync(updater, 'utf8').replace(/\r\n?/g, '\n')).digest('hex').slice(0, 16) : '';

function registerHTML(html) {
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const head = html.match(/<head>[\s\S]*?<\/head>/)?.[0];
  const header = html.match(/<section\b[^>]*\bdata-screen="home"[^>]*>\s*(<header\b[^>]*>[\s\S]*?<\/header>)/)?.[1];
  if (!head || !header || [...html.matchAll(meta)].length > 1 ||
      [...html.matchAll(script)].length > 1 || [...html.matchAll(slot)].length > 1) {
    throw Error('Unexpected diamond-dig index.html structure');
  }
  const tags = [];
  if (!head.match(meta)) tags.push('<meta name="preview-build" content="0">');
  if (!head.match(script)) tags.push('<script src="../preview-updater.js?_previewAsset=0"></script>');
  if (!head.includes(style)) tags.push(style);
  if (!head.match(aliases)) tags.push(wrapperRefs.replaceAll('\n', eol));
  if (tags.length) {
    if (!head.includes('<title>')) throw Error('Missing title in diamond-dig index.html');
    html = html.replace(head, head.replace('<title>', tags.join(eol) + eol + '<title>'));
  }
  if (!header.match(slot)) {
    if (!header.includes('<button')) throw Error('Missing settings button in diamond-dig home header');
    html = html.replace(header, header.replace('<button', '<small data-preview-version></small><button'));
  }
  return html;
}

const visited = new Set();
const changes = new Map();
function visit(path, fallback) {
  const exists = existsSync(path);
  if (exists) path = realpathSync(path);
  if (path === updater || visited.has(path)) return;
  if (!path.startsWith(app + sep)) throw Error('Dependency outside diamond-dig: ' + path);
  visited.add(path);
  if (!textExtensions.has(extname(path))) {
    if (!exists) throw Error('Missing dependency: ' + path);
    return;
  }
  const before = exists ? readFileSync(path, 'utf8') : undefined;
  let source = before ?? fallback;
  if (source === undefined) throw Error('Missing dependency: ' + path);
  if (path === entry) {
    source = registerHTML(source);
    if (check) {
      const build = Number([...source.matchAll(meta)][0][1]);
      const label = manifest.version.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      if (build !== manifest.build || build < 1 ||
          !source.includes('<small data-preview-version>' + label + ' · Build ' + build + '</small>')) {
        throw Error('Entry does not match diamond-dig/preview-version.json');
      }
      const registered = new Set([...source.match(aliases)[0].matchAll(reference)].map(([, , name]) => name));
      if ([...wrappers.keys()].some(name => !registered.has('./' + name))) {
        throw Error('Missing wrapper registration in diamond-dig index.html');
      }
    }
  }
  source = source.replace(reference, (_, quote, name, query) => {
    const target = join(dirname(path), name);
    const wrapper = path === entry ? wrappers.get(name.slice(2)) : undefined;
    visit(target, wrapper === undefined ? undefined : wrapper + '\n');
    if (check && query !== '?_previewAsset=' + manifest.build + (target === updater ? '-' + updaterHash : '')) {
      throw Error('Incorrect preview stamp in ' + path + ': ' + name);
    }
    if (query && !stamp.test(query) && !/^\?v=[\w.-]+$/.test(query)) {
      throw Error('Unexpected asset query in ' + path + ': ' + name + query);
    }
    return quote + name + (stamp.test(query) ? query : '?_previewAsset=0') + quote;
  });
  if (source !== before) changes.set(path, source);
}

visit(entry);
if (check && changes.size) throw Error('Diamond preview registration is incomplete');
for (const [path, source] of changes) writeFileSync(path, source);
console.log(check ? 'Diamond preview checked (' + visited.size + ' app files)' :
  'Diamond preview prepared (' + changes.size + ' files updated)');
