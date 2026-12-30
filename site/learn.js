'use strict';
// The lessons are plain HTML in both languages. This only switches language, remembers ticks on this device, and prints.
let store={};try{store=localStorage;store.getItem('x')}catch{store={}}
const all=s=>[...document.querySelectorAll(s)],asked=new URLSearchParams(location.search).get('lang');
let lang=['en','fr'].includes(asked)?asked:['en','fr'].includes(store.lang)?store.lang:navigator.language?.startsWith('fr')?'fr':'en';
let ticks=new Set((store.ticks||'').split(',').filter(x=>/^\d$/.test(x)));
function draw(){
 document.documentElement.lang=lang;document.title=lang=='fr'?'Apprenez à vous protéger en ligne | Sentinelle boréale':'Learn to stay safe online | Boreal Sentinel';
 all('.lg').forEach(e=>e.hidden=e.lang!=lang);
 all('.ck input').forEach(e=>e.checked=ticks.has(e.dataset.i));
 all('.cn').forEach(e=>e.textContent=lang=='fr'?ticks.size+' sur 9 faits':ticks.size+' of 9 done');
}
// Set the language before the page appears, so nobody sees the wrong one flash by.
document.documentElement.lang=lang;
addEventListener('DOMContentLoaded',()=>{
all('.sw').forEach(b=>b.onclick=()=>{
 // Stay on the same lesson when the language changes.
 const at=location.hash.replace(/^#(en|fr)-/,'');lang=lang=='en'?'fr':'en';store.lang=lang;
 history.replaceState(null,'',location.pathname+(lang=='fr'?'?lang=fr':'')+(at?'#'+lang+'-'+at.replace('#',''):''));draw();document.querySelector('.lg:not([hidden]) .sw').focus()});
all('.ck input').forEach(e=>e.onchange=()=>{e.checked?ticks.add(e.dataset.i):ticks.delete(e.dataset.i);store.ticks=[...ticks].join();draw()});
all('.pr').forEach(b=>b.onclick=()=>print());
draw();
});
