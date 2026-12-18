// Moves the yearly figures between the page's built-in copy (the FIG block in index.html) and limits.json,
// the copy published in the shared figures repository (devanaire02/figures).
//   node tools/figures.mjs export [out.json]   writes the page's figures as limits.json (default ./limits.json)
//   node tools/figures.mjs import <limits.json> replaces the page's built-in copy with the published one
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const PAGE = path.join(here, '..', 'index.html');
const ABOUT = 'Yearly U.S. tax, retirement, Medicare and Social Security figures for Limits & Levers, by tax year. Amounts in U.S. dollars; rates as decimals. null means not yet published.';
const [mode, file] = process.argv.slice(2);
const html = fs.readFileSync(PAGE, 'utf8');
const start = html.indexOf('const FIG={'), end = html.indexOf('\n};', start);
if (start < 0 || end < 0) throw new Error('index.html: FIG block not found');
// arrays of numbers on one line, so a year reads like a table
const fmt = (o, ind) => JSON.stringify(o, null, 1).replace(/\[\s+([^\[\]{}]*?)\s+\]/g, (m, x) => '[' + x.split(/,\s+/).join(', ') + ']').replace(/\n/g, '\n' + ind);
const read = () => vm.runInNewContext('(' + html.slice(start + 'const FIG='.length, end + 2) + ')');

if (mode === 'export') {
  const years = read();
  const updated = Object.values(years).map(y => y.lastVerified).sort().pop();
  const out = file || 'limits.json';
  fs.writeFileSync(out, fmt({ about: ABOUT, updated, years }, '') + '\n');
  console.log(`${out}: years ${Object.keys(years).join(', ')}, updated ${updated}`);
} else if (mode === 'import' && file) {
  const { years } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const keys = Object.keys(years).sort();
  const body = keys.map(k => ` ${k}:${fmt(years[k], ' ')}`).join(',\n');
  fs.writeFileSync(PAGE, html.slice(0, start) + `const FIG={\n${body}\n};` + html.slice(end + 3));
  console.log(`index.html: built-in figures now ${keys.join(', ')}`);
} else {
  console.log('usage: node tools/figures.mjs export [out.json] | import <limits.json>');
  process.exit(1);
}
