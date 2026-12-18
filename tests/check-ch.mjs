import { launch, sleep } from './cdp.mjs';
import { readFileSync } from 'fs';
// overlapping or clipped svg text in one chapter, across sizes, cases and every year in the figures
// usage: node check-ch.mjs file chapterId cases.json [reset-js]
const [,, file, ch, casesFile, reset=''] = process.argv;
const cases = JSON.parse(readFileSync(casesFile, 'utf8'));
const sizes=[[1720,1440],[1920,1080],[1366,768],[1147,960],[1280,720]];
const b = await launch(); const p = await b.newPage();
let bad=0;
await p.goto('file://'+file); await sleep(300);
const years = await p.eval(`Object.keys(FIG).map(Number)`);
for (const [W,H] of sizes){
  await p.viewport(W,H,1);
  for (const [nm,js] of cases) for (const yr of years) {
    await p.goto('file://'+file); await sleep(450);
    await p.eval(`state.year=${yr};${reset};${js};go('${ch}');document.querySelectorAll('.enter').forEach(e=>e.classList.remove('enter'))`); await sleep(160);
    const r = await p.eval(`(()=>{const st=document.querySelector('#ch-${ch} .stage').getBoundingClientRect();
      const T=[...document.querySelectorAll('#ch-${ch} svg text')].filter(t=>!t.closest('.hid')&&getComputedStyle(t).opacity!=='0').map(t=>({s:t.textContent,r:t.getBoundingClientRect()})).filter(o=>o.r.width);
      const out=[];T.forEach(o=>{if(o.r.right>st.right+3||o.r.left<st.left-3||o.r.top<st.top-3||o.r.bottom>st.bottom+3)out.push('CLIP '+o.s)});
      for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i].r,b=T[j].r;const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(ox>2&&oy>3)out.push(T[i].s+' | '+T[j].s);}
      const pn=document.querySelector('#ch-${ch} .panel');const po=pn&&pn.scrollWidth>pn.clientWidth+2?['PANEL WIDE']:[];
      return JSON.stringify(out.concat(po).slice(0,6))})()`);
    if (r!=='[]') { bad++; console.log(W+'x'+H, nm, yr, r); }
  }
}
console.log(bad ? bad+' problem cases' : 'no overlaps or clipping');
console.log(p.errors.length ? 'ERRORS:\n' + p.errors.join('\n') : 'no errors');
await p.close(); await b.close();
