// ════════════════════════════════════════
// PLAN STORYBOARD — plan an animation from a blank page.
// Guided: Story (who, the one action, 2 to 4 key points) → Script (narration) → Sketch (frames).
// The left panel is only for writing and sketching; counts and checks sit on the right (#plan-side),
// above the score cards. Only checks no framework card covers are listed there.
// Quick (the guide switched off): just the storyboard sheet — a frame for each scene, with its script,
// words on screen and a colour-contrast check.
// The script lives in the frames: each frame's "Said" is its part of the narration, so one source feeds
// both views, and the words (said + on screen) are what the score cards on the right read.
// Frameworks for animation only: PEMAT-A/V, Readability, UPL (window.PLAN_FWS; index.html fwAvailable).
// Uses the studio's globals: brief, setBrief, setMode, editor, saveVersion, analyze, fwManual, fwRatings,
// fwOpen, renderFwTopBar, contrastRatio, flashHint, escapeHtml, $.
// ════════════════════════════════════════
const PLAN_LS = 'pea.plan';
window.PLAN_FWS = ['pematav', 'readability', 'upl'];
const PLAN_SRC = {
  pemav: 'https://www.ahrq.gov/health-literacy/patient-education/pemat-av.html',
  cap:   'https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html',
  ad:    'https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html',
  con:   'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html',
};
// [check text, short source label, full source name, url]
const C = (t, s, n, u) => ({ t, s, n, u });
const PLAN_PACE = 130;   // words a minute for calm health narration
const PLAN_STAGES = [
  { key:'story',  name:'Story' },
  { key:'script', name:'Script' },
  { key:'sketch', name:'Sketch',
    checks: [
      Object.assign(C('Text and its background have enough contrast', 'WCAG 1.4.3', 'WCAG 2.2, 1.4.3 Contrast (Minimum)', PLAN_SRC.con), { id:'con' }),
      Object.assign(C('Captions planned for everything that is said', 'WCAG 1.2.2', 'WCAG 2.2, 1.2.2 Captions (Prerecorded)', PLAN_SRC.cap), { id:'cap' }),
      Object.assign(C('Audio description planned for what is only shown', 'WCAG 1.2.5', 'WCAG 2.2, 1.2.5 Audio Description (Prerecorded)', PLAN_SRC.ad), { id:'ad' }),
    ] },
];
const planStageBy = key => PLAN_STAGES.find(s => s.key === key) || PLAN_STAGES[0];
const PLAN_SKETCH = () => planStageBy('sketch').checks;

const newScene = () => ({ shown:'', said:'', onscreen:'', img:'', fg:'', bg:'' });
const PLAN_EMPTY = () => ({ guided:true, stage:'story', story:{ who:'', action:'', points:['', ''] }, scenes:[], sel:0, done:{}, handoff:null });
let plan = PLAN_EMPTY();
try { const saved = JSON.parse(localStorage.getItem(PLAN_LS) || 'null'); if(saved) plan = Object.assign(plan, saved); } catch(e){}
(function planNorm(){
  const old = { draft:'script', board:'sketch', check:'sketch' };   // stages earlier saves may name
  plan.stage = old[plan.stage] || plan.stage;
  if(!PLAN_STAGES.some(s => s.key === plan.stage)) plan.stage = 'story';
  if(plan.handoff) plan.handoff = old[plan.handoff] || plan.handoff;
  if(plan.handoff && !PLAN_STAGES.some(s => s.key === plan.handoff)) plan.handoff = null;
  plan.story = Object.assign({ who:'', action:'', points:['', ''] }, plan.story || {});
  if(!Array.isArray(plan.story.points) || !plan.story.points.length) plan.story.points = ['', ''];
  plan.scenes = (Array.isArray(plan.scenes) ? plan.scenes : []).map(sc => Object.assign(newScene(), sc));
  plan.sel = Math.max(0, Math.min(plan.sel || 0, plan.scenes.length - 1));
  plan.done = plan.done || {};
})();
function planSave(){ try { localStorage.setItem(PLAN_LS, JSON.stringify(plan)); } catch(e){} }
const planBlank = sc => !(sc.shown.trim() || sc.said.trim() || sc.onscreen.trim() || sc.img || sc.fg || sc.bg);
// The storyboard opens with PLAN_BOARDS boards ready to fill; after that, boards can be deleted down to one
const PLAN_BOARDS = 5;
function planDefaultFrame(){
  if(plan.boards && plan.scenes.length) return;
  const n = plan.boards ? 1 : PLAN_BOARDS;
  while(plan.scenes.length < n) plan.scenes.push(newScene());
  plan.boards = true; planSave();
}
const planCheckId = c => 'pc-sketch-' + c.id;
const pEsc = s => escapeHtml(s || '');
const planLines = t => (t || '').split('\n').map(x => x.trim()).filter(Boolean);
const planDefaults = () => { window.PLAN_FWS.forEach(k => { if(fwManual[k] === undefined) fwManual[k] = true; }); };

// ── The Plan has its own workspace. What Evaluate a draft holds is set aside on the way in and put back
// on the way out, so its file is never scored in the Plan. The Brief is locked to Video / animation.
let planStash = null, planOwns = false, planHanding = false;
// clearEditor also forgets the file list, History and the saved copy (it is what Clear uses). The Plan
// empties the editor without touching Evaluate's work, so those are put back.
function planClearEditor(){
  const fh = fileHistory.slice(), vs = versions.slice();
  clearEditor();
  fileHistory.push(...fh); versions.push(...vs);
  renderFileHistory(); if(typeof renderVersions === 'function') renderVersions();
  if(typeof syncVersionCount === 'function') syncVersionCount();
  if(typeof workStore !== 'undefined') workStore.save(true);
}
function planEnter(){
  if(planOwns) return;
  stashActive();
  planStash = { fileId: activeFileId, html: editor.innerHTML, format: brief.format };
  planClearEditor();
  planOwns = true;
  const vb = document.querySelector('#brief-top-panel [data-v="video"]');
  if(brief.format !== 'video' && vb) setBrief('format', 'video', vb);
  planDefaults();
  planSyncNow();
}
function planExit(){
  if(!planOwns || planHanding) return;
  planSyncNow();
  if(!activeFileId && editor.innerText.trim()) saveVersion('Plan work');
  const st = planStash; planStash = null; planOwns = false; plan.handoff = null; planSave();
  [fwManual, fwRatings, fwOpen].forEach(o => Object.keys(o).forEach(k => delete o[k]));   // the Plan's picks stay in the Plan
  if(st){
    if(st.fileId && fileHistory.some(f => f.id === st.fileId)) reopenFile(st.fileId);
    else { planClearEditor(); editor.innerHTML = st.html; if(st.html.trim()) $('canvas-empty').style.display = 'none'; analyze(); }
    const vb = document.querySelector('#brief-top-panel [data-v="video"]');
    if(st.format !== 'video' && vb){
      if(!st.format) setBrief('format', 'video', vb);                        // clicking the lit button clears it
      else setBrief('format', st.format, document.querySelector('#brief-top-panel [data-v="' + st.format + '"]'));
    }
  }
}
// Clear (top bar) wipes everything: the file set aside from Evaluate goes too, and the Plan starts again
function planClearStash(){ planStash = null; }
function planAfterClear(){
  const vb = document.querySelector('#brief-top-panel [data-v="video"]');
  if(brief.format !== 'video' && vb) setBrief('format', 'video', vb);
  planDefaults();
  renderPlan();
}

// ── What the score cards read: each frame's narration and its words on screen ──
let planSyncT = null;
function planWords(){
  const out = [];
  plan.scenes.forEach(sc => { planLines(sc.said).forEach(x => out.push(x)); if((sc.onscreen || '').trim()) out.push(sc.onscreen.trim()); });
  return out;
}
function planWordCount(){ return planWords().join(' ').split(/\s+/).filter(Boolean).length; }
function planSyncSoon(){ clearTimeout(planSyncT); planSyncT = setTimeout(planSyncNow, 380); }
function planSyncNow(){
  clearTimeout(planSyncT);
  if(!planOwns || planHanding) return;
  const w = planWords();
  if(w.length) { editor.innerHTML = w.map(x => '<p>' + pEsc(x) + '</p>').join(''); analyze(); }
  else if(editor.textContent.trim() || activeFileId) planClearEditor();
}
function planBoardStop(){ clearTimeout(planSyncT); }

// ── Rendering ──
function planSrcLink(c){
  return c.u ? ' <a class="plan-src" href="' + c.u + '" target="_blank" rel="noopener" title="' + pEsc(c.n) + '" aria-label="Source: ' + pEsc(c.n) + ' (opens in a new tab)">' + pEsc(c.s) + '</a>' : '';
}
function planChecks(list){
  return '<ul class="plan-checks">' + list.map(c => {
    const id = planCheckId(c), on = !!plan.done[id];
    return '<li><label><input type="checkbox" id="' + id + '" ' + (on ? 'checked ' : '') + 'onchange="planTick(\'' + id + '\', this.checked)"> <span>' + pEsc(c.t) + '</span></label>' + planSrcLink(c) + '</li>';
  }).join('') + '</ul>';
}
function planTick(id, on){ plan.done[id] = on; planSave(); renderPlanSteps(); const b = $(id); if(b) b.focus(); }
function planTicked(){ return PLAN_SKETCH().filter(c => plan.done[planCheckId(c)]).length; }
function planStatus(st){
  if(st.key === 'story'){
    const s = plan.story, n = (s.who.trim() ? 1 : 0) + (s.action.trim() ? 1 : 0) + (s.points.filter(p => p.trim()).length >= 2 ? 1 : 0);
    return n === 0 ? '' : n === 3 ? 'Done' : n + ' of 3';
  }
  if(st.key === 'sketch'){ const n = planTicked(), all = PLAN_SKETCH().length; return n === 0 ? '' : n === all ? 'Done' : n + ' of ' + all; }
  return '';
}

function renderPlan(){
  if(!$('plan')) return;
  planDefaults();
  renderPlanSteps();
  renderPlanStage();
  planSyncNow();
}
function renderPlanSteps(){
  planDefaultFrame();
  if(typeof syncGuide === 'function') syncGuide();   // What to do follows the plan
  $('plan').classList.toggle('plan-quick', !plan.guided);
  const sw = $('plan-guide');
  if(sw) sw.setAttribute('aria-checked', String(plan.guided));
  $('plan-steps').innerHTML = PLAN_STAGES.map((st, i) =>
    '<li><button type="button" class="plan-step' + (plan.stage === st.key ? ' on' : '') + '"' + (plan.stage === st.key ? ' aria-current="step"' : '') + ' onclick="planGo(\'' + st.key + '\')">' +
      '<span class="plan-n">' + (i + 1) + '</span><span class="plan-sname">' + st.name + '</span>' +
      '<span class="plan-stat">' + planStatus(st) + '</span>' +
    '</button></li>').join('');
  renderPlanSide();
}
function planGo(key){ plan.stage = key; planSave(); renderPlanSteps(); renderPlanStage(); const h = $('plan-stage-h'); if(h) h.focus(); }
function planToggleGuide(){ plan.guided = !plan.guided; planSave(); renderPlanSteps(); renderPlanStage(); }

const planHint = (t, c) => '<p class="plan-hint">' + t + (c ? planSrcLink(c) : '') + '</p>';

function renderPlanStage(){
  planDefaultFrame();
  const guided = plan.guided, key = guided ? plan.stage : 'sketch';
  const i = Math.max(0, PLAN_STAGES.findIndex(s => s.key === key)), st = PLAN_STAGES[i], next = PLAN_STAGES[i + 1];
  let h = '<h3 class="plan-stage-h" id="plan-stage-h" tabindex="-1">' + (guided ? st.name : 'Storyboard sheet') + '</h3>';
  if(key === 'story') h += planStoryHtml();
  else if(key === 'script') h += planScriptHtml();
  else h += planSheetHtml();
  // Pinned to the bottom so the way forward is always in the same place
  const open = '<button type="button" class="btn btn-primary plan-next-btn" onclick="planOpenInEvaluate()">Open script in Evaluate</button>';
  h += '<div class="plan-next">' +
    (guided && next ? '<button type="button" class="btn btn-primary plan-next-btn" onclick="planGo(\'' + next.key + '\')">Next: ' + next.name + ' <span aria-hidden="true">→</span></button>' : open) + '</div>';
  $('plan-stage').classList.toggle('is-script', key === 'script');
  $('plan-stage').innerHTML = h;
}

// The right panel, above the score cards: what is counted and what is left to tick for this stage
function planSideHtml(){
  const key = plan.guided ? plan.stage : 'sketch';
  const n = plan.scenes.length, w = planWordCount(), sec = Math.round(w / PLAN_PACE * 60);
  const row = (l, v) => '<div class="plan-row"><dt>' + l + '</dt><dd>' + v + '</dd></div>';
  const length = row('Words', w) + row('Run time at a calm pace', w ? 'about ' + sec + ' s' : '0 s');
  if(key === 'script'){
    const s = plan.story;
    return '<h2 class="plan-side-h">Script length</h2><dl class="plan-rows">' + length + row('Scenes', plan.scenes.filter(x => !planBlank(x)).length) + '</dl>' +
      (s.who.trim() ? '<p class="plan-recap">For <b>' + pEsc(s.who.trim()) + '</b></p>' : '') +
      (s.action.trim() ? '<p class="plan-recap">After watching: <b>' + pEsc(s.action.trim()) + '</b></p>' : '');
  }
  const pics = plan.scenes.filter(x => x.img).length;
  const low = plan.scenes.filter(x => (x.fg || x.bg) && planRatio(x).c === 'bad').length;
  return '<h2 class="plan-side-h">Storyboard</h2><dl class="plan-rows">' + row('Frames', n) + row('With a picture', pics + ' of ' + n) +
    (low ? row('Contrast below 3 to 1', low + (low === 1 ? ' frame' : ' frames')) : '') + length + '</dl>' +
    planChecks(PLAN_SKETCH());
}
function renderPlanSide(){
  const el = $('plan-side');
  if(!el) return;
  const h = planSideHtml();
  el.hidden = !h; el.innerHTML = h;
}

// 1 Story: three questions that give the later stages something to measure against
function planStoryHtml(){
  const s = plan.story;
  return '<label class="plan-f stack gap-tight"><span>Who is it for?</span>' +
      '<input class="plan-fld" type="text" value="' + pEsc(s.who) + '" oninput="planStory(\'who\',this.value)" placeholder="Adults newly prescribed a blood thinner"></label>' +
    '<label class="plan-f stack gap-tight"><span>What should they do after watching?</span>' +
      '<input class="plan-fld" type="text" value="' + pEsc(s.action) + '" oninput="planStory(\'action\',this.value)" placeholder="Take one pill every morning">' +
      planHint('One clear action is easier to remember than three.', C('', 'PEMAT-A/V 20', 'PEMAT-A/V item 20 (AHRQ)', PLAN_SRC.pemav)) + '</label>' +
    '<div class="plan-f stack gap-tight"><span id="plan-pts-l">Key points (2 to 4)</span>' +
      s.points.map((p, k) => '<div class="plan-point"><input class="plan-fld" type="text" aria-labelledby="plan-pts-l" aria-label="Key point ' + (k + 1) + '" value="' + pEsc(p) + '" oninput="planPoint(' + k + ',this.value)" placeholder="' + (k === 0 ? 'What the medicine does' : k === 1 ? 'When to take it' : 'Another point') + '">' +
        (s.points.length > 2 ? '<button type="button" class="btn btn-quiet" onclick="planPointDel(' + k + ')" aria-label="Remove key point ' + (k + 1) + '">Remove</button>' : '') + '</div>').join('') +
      planHint('Short chunks are easier to follow.', C('', 'PEMAT-A/V 8', 'PEMAT-A/V item 8 (AHRQ)', PLAN_SRC.pemav)) +
      (s.points.length < 4 ? '<div class="plan-actions"><button type="button" class="btn btn-secondary" onclick="planPointAdd()">Add a point</button></div>' : '') + '</div>';
}
function planStory(f, v){ plan.story[f] = v; planSave(); renderPlanSteps(); }
function planPoint(k, v){ plan.story.points[k] = v; planSave(); renderPlanSteps(); }
function planPointAdd(){ if(plan.story.points.length < 4){ plan.story.points.push(''); planSave(); renderPlanStage(); } }
function planPointDel(k){ plan.story.points.splice(k, 1); planSave(); renderPlanSteps(); renderPlanStage(); }

// 2 Script: one paragraph a scene, in a field that fills the panel. Counts and scores are on the right
function planScriptText(){ return plan.scenes.map(sc => (sc.said || '').replace(/\n[ \t]*\n/g, '\n')).join('\n\n').replace(/\n+$/, ''); }
function planScriptHtml(){
  return '<textarea class="plan-script" aria-label="Narration script" oninput="planScript(this.value)" placeholder="Write what the narrator says. A blank line starts a new scene.">' + pEsc(planScriptText()) + '</textarea>';
}
function planScript(v){
  const paras = v.split(/\n[ \t]*\n/).map(x => x.trim());
  while(paras.length && !paras[paras.length - 1]) paras.pop();
  paras.forEach((p, i) => { if(!plan.scenes[i]) plan.scenes[i] = newScene(); plan.scenes[i].said = p; });
  for(let i = plan.scenes.length - 1; i >= Math.max(paras.length, plan.boards ? PLAN_BOARDS : 0); i--){
    const sc = plan.scenes[i];
    if(!sc.shown.trim() && !sc.onscreen.trim() && !sc.img && !sc.fg && !sc.bg) plan.scenes.pop(); else sc.said = '';
  }
  for(let i = paras.length; i < plan.scenes.length; i++) plan.scenes[i].said = '';
  plan.sel = Math.max(0, Math.min(plan.sel, plan.scenes.length - 1));
  planSave(); planSyncSoon();
  renderPlanSteps();
}

// 3 Sketch / the Quick sheet: a filmstrip, and the open frame below it
function planRatio(sc){
  if(!sc.fg && !sc.bg) return null;
  const r = contrastRatio(sc.fg || '#000000', sc.bg || '#ffffff'), t = (Math.round(r * 10) / 10).toFixed(1) + ' to 1';
  return r >= 7 ? { t, v:'passes AAA', c:'ok' } : r >= 4.5 ? { t, v:'passes AA', c:'ok' } : r >= 3 ? { t, v:'large text only', c:'warn' } : { t, v:'too low', c:'bad' };
}
function planRatioHtml(sc){
  const r = planRatio(sc);
  return r ? '<span class="plan-ratio ' + r.c + '"><b>' + r.t + '</b>, ' + r.v + '</span>' : '<span class="plan-ratio">Pick both colours to check the contrast.</span>';
}
function planSheetHtml(){
  const sc = plan.scenes[plan.sel], n = plan.scenes.length;
  const only = n === 1 && planBlank(plan.scenes[0]);   // the last empty board stays
  let h = '<ul class="plan-strip" aria-label="Frames">' + plan.scenes.map((s, k) =>
    '<li><button type="button" class="plan-fr' + (k === plan.sel ? ' on' : '') + '"' + (k === plan.sel ? ' aria-current="true"' : '') + ' onclick="planSel(' + k + ')" aria-label="Frame ' + (k + 1) + '"' +
      (s.img ? ' style="background-image:url(' + s.img + ')"' : '') + '><span class="plan-fr-n">' + (k + 1) + '</span></button>' +
      (only ? '' : '<button type="button" class="plan-fr-x" onclick="planSceneDel(' + k + ')" aria-label="Delete frame ' + (k + 1) + '" title="Delete frame ' + (k + 1) + '"><span aria-hidden="true">×</span></button>') + '</li>').join('') +
    '<li><button type="button" class="plan-fr plan-fr-add" onclick="planSceneAdd()" aria-label="Add a frame">Add</button></li></ul>';
  const k = plan.sel;
  h += '<div class="plan-frame"><div class="plan-frame-hd row row-between"><span class="plan-frame-n">Frame ' + (k + 1) + ' of ' + n + '</span>' +
      (only ? '' : '<button type="button" class="btn btn-quiet" onclick="planSceneDel(' + k + ')" aria-label="Remove frame ' + (k + 1) + '">Remove</button>') + '</div>' +
    '<div class="plan-picwrap"><button type="button" class="plan-pic' + (sc.img ? ' has' : '') + '" onclick="$(\'plan-pic-in\').click()">' +
      (sc.img ? '<img src="' + sc.img + '" alt="Sketch for frame ' + (k + 1) + '">' : '<span>Add a picture or sketch</span>') + '</button>' +
      '<input type="file" id="plan-pic-in" accept="image/*" hidden onchange="planPic(this)">' +
      (sc.img ? '<button type="button" class="btn btn-quiet plan-pic-x" onclick="planPicDel()">Remove picture</button>' : '') + '</div>' +
    '<label class="plan-f stack gap-tight"><span>Shown</span><textarea class="plan-fld" rows="2" oninput="planScene(\'shown\',this.value)" placeholder="What the viewer sees, e.g. a pill bottle beside a cup of tea">' + pEsc(sc.shown) + '</textarea></label>' +
    '<label class="plan-f stack gap-tight"><span>Said</span><textarea class="plan-fld" rows="3" oninput="planScene(\'said\',this.value)" placeholder="The narration for this frame">' + pEsc(sc.said) + '</textarea>' +
      (plan.guided ? planHint('The same text as your script.') : '') + '</label>' +
    '<label class="plan-f stack gap-tight"><span>Words on screen</span><input class="plan-fld" type="text" value="' + pEsc(sc.onscreen) + '" oninput="planScene(\'onscreen\',this.value)" placeholder="Caption or title, if any"></label>' +
    '<div class="plan-f stack gap-tight"><span id="plan-col-l">Colour contrast</span><div class="plan-cols" role="group" aria-labelledby="plan-col-l">' +
      '<label class="plan-col"><span>Text</span><input type="color" value="' + (sc.fg || '#000000') + '" oninput="planScene(\'fg\',this.value)"></label>' +
      '<label class="plan-col"><span>Background</span><input type="color" value="' + (sc.bg || '#ffffff') + '" oninput="planScene(\'bg\',this.value)"></label>' +
      '<span id="plan-ratio" role="status">' + planRatioHtml(sc) + '</span></div>' + '</div></div>';
  return h;
}
function planSel(k){ plan.sel = k; planSave(); renderPlanStage(); }
function planSceneAdd(){ plan.scenes.push(newScene()); plan.sel = plan.scenes.length - 1; planSave(); renderPlanStage(); renderPlanSteps(); }
function planSceneDel(k){
  const sc = plan.scenes[k];
  if(!sc) return;
  if(!planBlank(sc) && !confirm('Delete frame ' + (k + 1) + '?')) return;
  plan.scenes.splice(k, 1);
  if(k < plan.sel) plan.sel--;
  plan.sel = Math.max(0, Math.min(plan.sel, plan.scenes.length - 1));
  planSave(); renderPlanStage(); renderPlanSteps(); planSyncSoon();
  const next = document.querySelectorAll('#plan-stage .plan-fr')[Math.min(k, plan.scenes.length - 1)];
  if(next) next.focus();
}
function planScene(field, v){
  const sc = plan.scenes[plan.sel]; if(!sc) return;
  sc[field] = v; planSave();
  if(field === 'said' || field === 'onscreen'){ planSyncSoon(); renderPlanSteps(); }
  if(field === 'fg' || field === 'bg'){ const el = $('plan-ratio'); if(el) el.innerHTML = planRatioHtml(sc); renderPlanSide(); }
}
// A picture is scaled down so a few frames fit in the browser's storage
function planPic(inp){
  const f = inp.files && inp.files[0]; if(!f || !/^image\//.test(f.type)) return;
  const rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, 640 / im.width), c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      plan.scenes[plan.sel].img = c.toDataURL('image/jpeg', 0.72); planSave(); renderPlanStage(); renderPlanSide();
    };
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
}
function planPicDel(){ plan.scenes[plan.sel].img = ''; planSave(); renderPlanStage(); renderPlanSide(); }

// ── To the editor and back ──
function planOpenInEvaluate(){
  if(!planWords().length){ flashHint('Write the script first.'); return; }
  planSyncNow();
  saveVersion('Plan script');
  plan.handoff = plan.guided ? plan.stage : 'sketch'; planSave();
  $('canvas-empty').style.display = 'none';
  planHanding = true;
  try { setMode('evaluate', document.querySelector('#mode-toggle [data-m="evaluate"]')); } finally { planHanding = false; }
}
function planBackSync(){
  const b = $('plan-back');
  if(!b) return;
  const st = plan.handoff && planStageBy(plan.handoff);
  b.hidden = !st;
  if(st) b.textContent = plan.guided ? 'Back to plan: ' + st.name : 'Back to plan';
}
function planBack(){
  // what was changed in the editor stays in History; the plan goes on from its own frames
  const w = planWords().join('\n');
  if(editor.innerText.trim() && editor.innerText.trim().replace(/\n+/g, '\n') !== w.trim()) saveVersion('Edited in Evaluate');
  if(plan.handoff) plan.stage = plan.handoff;
  planSave();
  setMode('plan', document.querySelector('#mode-toggle [data-m="plan"]'));
  planSyncNow();
}
