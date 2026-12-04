// Takes the Studio screenshots for the PrismDemo video. Needs the local site on :5173.
//   node scripts/demo-capture.mjs      (run from video/)
import {open,sleep} from './cdp.mjs'; import fs from 'node:fs';
const OUT = new URL('../public/demo/', import.meta.url), R = {};
const file = n => decodeURIComponent(new URL(n + '.png', OUT).pathname).replace(/^\/([A-Z]:)/, '$1');
const start = async () => { const b = await open(1600, 880, 2);
  // light theme; the guide's closing "turn it off?" offer would cover later shots
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source:`try{localStorage.setItem('pea.theme','light'); if(!localStorage.getItem('prism.guide'))localStorage.setItem('prism.guide', JSON.stringify({offered:true}))}catch(e){}` });
  await b.go('http://localhost:5173/?studio'); return b; };
let b = await start();
const shot = async (n, wait = 900) => { await sleep(wait); await b.shot(file(n)); };
const rect = async (n, js) => { R[n] = await b.ev(`(()=>{const e=${js}; if(!e) return null; const r=e.getBoundingClientRect(); return [r.x,r.y,r.width,r.height].map(Math.round)})()`); };
const id = s => `document.getElementById('${s}')`, q = s => `document.querySelector('${s.replace(/'/g, "\\'")}')`;
const top = () => b.ev(`document.querySelectorAll('*').forEach(e=>{if(e.scrollTop)e.scrollTop=0}); window.scrollTo(0,0)`);

await shot('empty'); await b.ev(`openAbout()`); await shot('about'); await rect('about', id('about'));
await b.ev(`closeAbout()`); await sleep(500); await b.ev(`loadSamplePoster()`); await shot('poster', 6000);
await b.close();

b = await start();
await b.ev(`loadSample()`); await shot('handout', 1800);
await b.ev(`window.bb=(k,v)=>[...document.querySelectorAll('#brief-top-panel button[data-v="'+v+'"]')].find(x=>(x.getAttribute('onclick')||'').includes("setBrief('"+k+"'"))`);
await rect('briefBtn', id('brief-top-btn'));
await b.ev(`setTopPanel('brief',true)`); await shot('brief0'); await rect('patients', `bb('audience','patient')`); await rect('handoutBtn', `bb('format','handout')`);
await b.ev(`bb('audience','patient').click()`); await shot('brief1');
await b.ev(`bb('format','handout').click()`); await shot('brief2');
await b.ev(`setTopPanel('brief',false)`); await shot('picked', 1200); await shot('guide', 10500);
await rect('nudge', q('.nudge')); await rect('fwBtn', id('fw-top-btn'));
await b.ev(`setTopPanel('fw',true)`); await shot('frameworks', 1200);
await b.ev(`setTopPanel('fw',false)`); await b.ev(`document.querySelector('.nudge')?.remove()`); await top(); await shot('cards', 1500);

const para = re => `[...editor.querySelectorAll('p')].find(p=>/^${re}/.test(p.textContent))`;
await rect('para', para('Hypertension'));
const pt = await b.ev(`(()=>{const r=${para('Hypertension')}.getClientRects()[0];return [r.x+45,r.y+10]})()`); R.sentencePt = pt.map(Math.round);
await b.click(...pt); await shot('clicked', 1800); await rect('card', `${id('sug-1')}.closest('.issue')`); await rect('newBox', id('sug-new-1'));
// edit the wording in New, a couple of letters at a time
await b.ev(`${id('sug-new-1')}.focus()`); await sleep(500);
const full = await b.ev(`${id('sug-new-1')}.textContent`);
const from = 'High blood pressure is often without symptoms', to = 'High blood pressure often has no symptoms';
if (!full.startsWith(from)) throw new Error('unexpected text: ' + full);
const rest = full.slice(from.length), head = 'High blood pressure ';
const type = async t => b.ev(`{const e=${id('sug-new-1')}; e.textContent=${JSON.stringify('')}+${JSON.stringify(t)}; e.dispatchEvent(new Event('input',{bubbles:true}))}`);
await shot('type00', 600); await rect('cardEdit', `${id('sug-1')}.closest('.issue')`);
const typed = 'often has no symptoms'; let n = 1;
await type(head + rest); await shot('type01', 250); n = 2;
for (let i = 3; i < typed.length + 3; i += 3) { await type(head + typed.slice(0, i) + rest); await shot('type' + String(n++).padStart(2, '0'), 150); }
R.typeCount = n; await rect('apply', id('sug-apply-1')); await rect('newEdit', id('sug-new-1'));
await b.ev(`${id('sug-apply-1')}.click()`); await shot('applied', 1500);
await rect('paraNew', para('High blood pressure often')); await rect('toast', `[...document.querySelectorAll('body *')].find(e=>e.children.length===0&&/^Applied\\./.test(e.textContent.trim()))`);
await shot('settled', 7000); await rect('read', id('mod-read'));
await b.ev(`${id('mod-pemat')}.scrollIntoView({block:'start',inline:'nearest'})`); await shot('checklist', 1500);
await rect('pemat', id('mod-pemat')); await rect('checklists', id('mod-fwout'));
const met = `[...${id('mod-pemat')}.querySelectorAll('button')].find(x=>x.textContent.trim()==='Met' && x.getBoundingClientRect().y>400)`;
await rect('met', met); await b.ev(`${met}.click()`); await shot('checked', 900);
await top(); await shot('top', 1000); await rect('verBtn', id('ver-top'));
await b.ev(`${id('ver-top')}.click()`); await shot('history', 1200); await rect('history', id('ver-panel'));
await b.ev(`toggleVersions()`); await sleep(600); await top(); await shot('beforeExport', 1000); await rect('exportBtn', id('export-btn'));
await b.ev(`${id('export-btn')}.click()`); await shot('export', 1000); await rect('exportMenu', id('export-menu'));
await b.ev(`document.body.click()`); await sleep(600); await top(); await shot('beforePrivate', 800); await rect('privBtn', id('privacy-btn'));
await b.ev(`togglePrivacy(true)`); await shot('private', 900); await rect('priv', id('privacy-pop'));
if (b.errors.length) console.log('page errors', b.errors);
await b.close();
fs.writeFileSync(new URL('../src/demo-shots.json', import.meta.url), JSON.stringify(R));
console.log(JSON.stringify(R));
