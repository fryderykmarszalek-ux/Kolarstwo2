const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1180,height:820},reducedMotion:'reduce'});const p=await c.newPage();
await p.goto('http://127.0.0.1:8702/#pulpit');await p.evaluate(()=>document.fonts.ready);await p.click('.tp-bok-ja');await p.click('.tp-edytuj');
let najgorszy={zapas:1e9},zle=[],ruch=0,fs={};
for(let w=320;w<=1180;w+=(w<700?1:10)){await p.setViewportSize({width:w,height:820});const poz=new Set();
 for(const k of ['m','k','n']){ const r=await p.evaluate((k)=>{document.querySelector('[data-plec="'+k+'"]').click();
  const bar=document.querySelector('.tp-plec').getBoundingClientRect();const kr=[...document.querySelectorAll('.tp-plec-kropka')].map(x=>x.getBoundingClientRect());
  const t=[...document.querySelectorAll('.tp-plec button')].map(x=>{const g=x.getBoundingClientRect(),s=x.getAttribute('aria-checked')==='true'?1.12:1;return {l:g.left+2*s,r:g.right-2*s};});
  const odst=[t[0].l-bar.left, kr[0].left-t[0].r, t[1].l-kr[0].right, kr[1].left-t[1].r, t[2].l-kr[1].right, bar.right-t[2].r];
  return {min:Math.min(...odst),poz:[...document.querySelectorAll('.tp-plec button')].map(x=>x.offsetLeft+'/'+x.offsetWidth).join(','),fs:parseFloat(getComputedStyle(document.querySelector('.tp-plec button')).fontSize)};},k);
  if(r.min<najgorszy.zapas)najgorszy={zapas:r.min,w,k,fs:r.fs}; if(r.min<4)zle.push(w+k+':'+r.min.toFixed(1)); poz.add(r.poz); fs[w]=r.fs;}
 if(poz.size>1)ruch++;}
console.log('najmniejszy odstęp powiększonej opcji od kropki/krawędzi: '+najgorszy.zapas.toFixed(1)+' px (szer. '+najgorszy.w+', wybór '+najgorszy.k+', pismo '+najgorszy.fs.toFixed(1)+' px)');
console.log('miejsca poniżej 4 px: '+zle.length+(zle.length?' → '+zle.slice(0,9).join(' ')+' … '+zle.slice(-3).join(' '):''));
console.log('szerokości, na których opcje zmieniają położenie przy zmianie wyboru: '+ruch);
console.log('pismo: 320 → '+fs[320].toFixed(1)+', 375 → '+fs[375].toFixed(1)+', 393 → '+fs[393].toFixed(1)+', 430 → '+fs[430].toFixed(1)+', 820 → '+fs[820]+', 1180 → '+fs[1180]);await b.close();})()
