// Opens the page (a local file or the published link) and checks every chapter at the sizes it's shown at:
// no script errors, no labels cut off at the picture's edge, every Present step, and which sites it asked for.
// usage: node tests/site.mjs [file-or-url] [--block-figures]
//   default target: ../index.html.  --block-figures makes limits.json fail, to check the page still opens on its built-in figures.
import { launch, sleep } from './cdp.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const block = args.includes('--block-figures');
const target = args.find(a => !a.startsWith('--')) || path.join(here, '..', 'index.html');
const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
// [width, height, zoom]: half an ultra-wide, a laptop, a small laptop, and half an ultra-wide at 150% browser zoom
const SIZES = [[1720, 1440, 1], [1920, 1080, 1], [1366, 768, 1], [1720, 1440, 1.5]];

const b = await launch(); const p = await b.newPage();
if (block) {
  await p.send('Fetch.enable', { patterns: [{ urlPattern: '*limits.json*' }] });
  p.on('Fetch.requestPaused', e => p.send('Fetch.failRequest', { requestId: e.requestId, errorReason: 'BlockedByClient' }));
}
let bad = 0;
for (const [W, H, z] of SIZES) {
  await p.viewport(Math.round(W / z), Math.round(H / z), z);
  await p.goto(url); await sleep(1800);
  const chapters = await p.eval(`CH.map(c=>c.id)`);
  for (const ch of chapters) {
    await p.eval(`go('${ch}');document.querySelectorAll('.enter').forEach(e=>e.classList.remove('enter'))`); await sleep(250);
    const r = await p.eval(`(()=>{const sec=document.querySelector('#ch-${ch}');const st=(sec.querySelector('.stage')||sec).getBoundingClientRect();
      const out=[...sec.querySelectorAll('svg text')].filter(t=>!t.closest('.hid')).map(t=>({s:t.textContent,r:t.getBoundingClientRect()})).filter(o=>o.r.width&&(o.r.right>st.right+3||o.r.left<st.left-3)).map(o=>'cut off: '+o.s);
      return JSON.stringify(out.slice(0,4))})()`);
    if (r !== '[]') { bad++; console.log(`${W}x${H} at ${z * 100}%`, ch, r); }
  }
  // Present: step through every chapter to its last step, then out
  for (const ch of chapters) {
    await p.eval(`go('${ch}');present(true)`); await sleep(300);
    const n = await p.eval(`beatsFor('${ch}').length`);
    const missed = [];
    for (let i = 1; i < n; i++) {
      const was = await p.eval(`state.beat`);
      await p.key('ArrowRight', { wait: 40 }); await sleep(950);
      if (await p.eval(`state.beat`) === was) missed.push(await p.eval(`'step '+state.beat+': lock '+lock+', present '+state.present+', focus '+document.activeElement.tagName`));
    }
    if (missed.length) console.log(`${W}x${H} at ${z * 100}%`, ch, 'key not taken at', missed.join('; '));
    const at = await p.eval(`state.beat`);
    if (n && at !== n) { bad++; console.log(`${W}x${H} at ${z * 100}%`, ch, `Present stopped at step ${at} of ${n}`); }
    await p.key('Escape'); await sleep(150);
  }
}
const figs = await p.eval(`JSON.stringify(Object.fromEntries(Object.entries(FIG).map(([y,v])=>[y,v.lastVerified])))+' showing '+state.year`);
console.log('figures:', figs);
console.log(bad ? bad + ' problems' : 'every chapter and Present step fits');
console.log(p.errors.length ? 'ERRORS:\n' + [...new Set(p.errors)].join('\n') : 'no errors');
console.log('asked for:', [...new Set(p.requests.filter(u => !u.startsWith('data:')).map(u => u.split('/').slice(0, 3).join('/') + (u.includes('limits.json') ? ' (limits.json)' : '')))].join('  '));
await p.close(); await b.close();
