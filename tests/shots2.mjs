import { launch, sleep } from './cdp.mjs';
// usage: node shots2.mjs file out W H "step1;;step2;;..."  each step: "js|name" (screenshot named out-name.png after js) ; js may be "click:SELECTOR" or "key:KEY"
const [,, file, out, W='1720', H='1440', plan=''] = process.argv;
const b = await launch(); const p = await b.newPage();
await p.viewport(+W, +H, 1);
await p.goto('file://' + file); await sleep(1500);
for (const st of plan.split(';;').filter(Boolean)) {
  const [js, name, wait='2300'] = st.split('|');
  if (js.startsWith('click:')) await p.clickSel(js.slice(6));
  else if (js.startsWith('key:')) await p.key(js.slice(4));
  else if (js) await p.eval(js);
  await sleep(+wait);
  if (name) await p.screenshot(`${out}-${name}.png`);
}
const info = await p.eval(`JSON.stringify({ov:[...document.querySelectorAll('svg text')].filter(t=>{const r=t.getBoundingClientRect();return r.width&&(r.right>innerWidth-2||r.left<0)}).map(t=>t.textContent).slice(0,8)})`);
console.log(info);
console.log(p.errors.length ? 'ERRORS:\n' + p.errors.join('\n') : 'no errors');
console.log('requests:', [...new Set(p.requests.map(u => u.split('/').slice(0,3).join('/')))].join(' '));
await p.close(); await b.close();
