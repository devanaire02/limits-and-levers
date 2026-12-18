import { launch, sleep } from './cdp.mjs';
import fs from 'fs';
// print each chapter the way Chrome's Print dialog would (page size from the page's CSS, background graphics off)
const [,, file, outDir] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const b = await launch(); const p = await b.newPage();
await p.viewport(1720, 1440, 1);
for (const ch of (process.argv[4]||'sheet,stack,irmaa,mega,magi,il').split(',')) {
  await p.goto('file://' + file); await sleep(900);
  await p.eval(`go('${ch}')`); await sleep(2600);
  await p.eval(`dispatchEvent(new Event('beforeprint'))`);
  await p.pdf(`${outDir}/${ch}.pdf`, { preferCSSPageSize: true, printBackground: false });
  await p.eval(`dispatchEvent(new Event('afterprint'))`); await sleep(300);
  console.log(ch, 'after print, picture is back to', await p.eval(`document.querySelector('#ch-${ch} svg')?.getAttribute('viewBox')||'(no svg)'`));
}
console.log(p.errors.length ? 'ERRORS:\n' + p.errors.join('\n') : 'no errors');
await p.close(); await b.close();
