// ════════════════════════════════════════
// PLAN STORYBOARD — plan an animation from a blank page.
// Three plain tabs, opened in any order: Story (who, the one action, 2 to 4 key points), Script (narration), Sketch (frames).
// The left panel is only for writing and sketching; counts and checks sit on the right (#plan-side),
// above the score cards. Only checks no framework card covers are listed there.
// The script lives in the frames: each frame's "Said" is its part of the narration, so one source feeds
// both Script and Sketch, and the words (said + on screen) are what the score cards on the right read.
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
};
// [check text, short source label, full source name, url]
const C = (t, s, n, u) => ({ t, s, n, u });
const PLAN_PACE = 130;   // words a minute for calm health narration
const PLAN_STAGES = [
  { key:'story',  name:'Story' },
  { key:'script', name:'Script' },
  { key:'sketch', name:'Sketch' },
];
const planStageBy = key => PLAN_STAGES.find(s => s.key === key) || PLAN_STAGES[0];

const newScene = () => ({ shown:'', said:'', onscreen:'', img:'', alt:'', altMark:null, check:true });
const PLAN_EMPTY = () => ({ stage:'story', story:{ who:'', action:'', points:['', ''] }, scenes:[], sel:0, handoff:null });
let plan = PLAN_EMPTY();
try { const saved = JSON.parse(localStorage.getItem(PLAN_LS) || 'null'); if(saved) plan = Object.assign(plan, saved); } catch(e){}
(function planNorm(){
  delete plan.guided;                                              // earlier saves had a step-by-step switch
  const old = { draft:'script', board:'sketch', check:'sketch' };   // stages earlier saves may name
  plan.stage = old[plan.stage] || plan.stage;
  if(!PLAN_STAGES.some(s => s.key === plan.stage)) plan.stage = 'story';
  if(plan.handoff) plan.handoff = old[plan.handoff] || plan.handoff;
  if(plan.handoff && !PLAN_STAGES.some(s => s.key === plan.handoff)) plan.handoff = null;
  plan.story = Object.assign({ who:'', action:'', points:['', ''] }, plan.story || {});
  if(!Array.isArray(plan.story.points) || !plan.story.points.length) plan.story.points = ['', ''];
  plan.scenes = (Array.isArray(plan.scenes) ? plan.scenes : []).map(sc => Object.assign(newScene(), sc));
  plan.sel = Math.max(0, Math.min(plan.sel || 0, plan.scenes.length - 1));
  delete plan.done;                                                // earlier saves had reminder tick-boxes
})();
function planSave(){ try { localStorage.setItem(PLAN_LS, JSON.stringify(plan)); } catch(e){} }
const planBlank = sc => !(sc.shown.trim() || sc.said.trim() || sc.onscreen.trim() || sc.img);
// The storyboard opens with PLAN_BOARDS boards ready to fill; after that, boards can be deleted down to one
const PLAN_BOARDS = 5;
function planDefaultFrame(){
  if(plan.boards && plan.scenes.length) return;
  const n = plan.boards ? 1 : PLAN_BOARDS;
  while(plan.scenes.length < n) plan.scenes.push(newScene());
  plan.boards = true; planSave();
}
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
  if(window.planArt){ window.planArt = null; planArtSync(); }   // Clear emptied the artwork cards too: fill them again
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
  planArtOff();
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
  $('plan-steps').innerHTML = PLAN_STAGES.map(st =>
    '<li><button type="button" class="plan-step' + (plan.stage === st.key ? ' on' : '') + '"' + (plan.stage === st.key ? ' aria-current="true"' : '') + ' onclick="planGo(\'' + st.key + '\')">' +
      '<span class="plan-sname">' + st.name + '</span>' +
    '</button></li>').join('');
  renderPlanSide();
}
function planGo(key){ plan.stage = key; planSave(); renderPlanSteps(); renderPlanStage(); const h = $('plan-stage-h'); if(h) h.focus(); }

const planHint = (t, c) => '<p class="plan-hint">' + t + (c ? planSrcLink(c) : '') + '</p>';

function renderPlanStage(){
  planDefaultFrame();
  const st = planStageBy(plan.stage), key = st.key;
  let h = '<h3 class="plan-stage-h" id="plan-stage-h" tabindex="-1">' + st.name + '</h3>';
  if(key === 'story') h += planStoryHtml();
  else if(key === 'script') h += planScriptHtml();
  else h += planSheetHtml();
  // Pinned to the bottom of every tab
  h += '<div class="plan-next"><button type="button" class="btn btn-secondary plan-next-btn" onclick="$(\'plan-up-in\').click()" title="Word (.docx) or text (.txt, .md): one frame for each paragraph">Upload script</button>' +
    '<input type="file" id="plan-up-in" accept=".docx,.txt,.md" hidden onchange="planUpload(this)">' +
    '<button type="button" class="btn btn-primary plan-next-btn" onclick="planOpenInEvaluate()">Open script in Evaluate</button></div>';
  $('plan-stage').classList.toggle('is-script', key === 'script');
  $('plan-stage').innerHTML = h;
  planArtSync();
}

// The right panel, above the score cards: what is counted and what is left to tick for this stage
function planSideHtml(){
  const key = plan.stage;
  const n = plan.scenes.length, w = planWordCount(), sec = Math.round(w / PLAN_PACE * 60);
  const row = (l, v) => '<div class="plan-row"><dt>' + l + '</dt><dd>' + v + '</dd></div>';
  const length = row('Words', w) + row('Run time at a calm pace', w ? 'about ' + sec + ' s' : '0 s');
  if(key === 'script'){
    const s = plan.story;
    return '<h2 class="plan-side-h">Script length</h2><dl class="plan-rows">' + length + row('Scenes', plan.scenes.filter(x => !planBlank(x)).length) + '</dl>' +
      (s.who.trim() ? '<p class="plan-recap">For <b>' + pEsc(s.who.trim()) + '</b></p>' : '') +
      (s.action.trim() ? '<p class="plan-recap">After watching: <b>' + pEsc(s.action.trim()) + '</b></p>' : '');
  }
  return '<h2 class="plan-side-h">Storyboard</h2><dl class="plan-rows">' + row('Frames', n) + length + '</dl>' +
    '<div class="plan-cap-row row row-between"><h2 class="plan-side-h">Captions</h2>' +
      '<button type="button" class="btn btn-secondary" onclick="planCaptions()" aria-label="Download captions draft (.srt)">Download draft (.srt)</button></div>' +
    planHint('Made from what is said in your frames. Adjust the timing to your final audio.', C('', 'WCAG 1.2.2', 'WCAG 2.2, 1.2.2 Captions (Prerecorded)', PLAN_SRC.cap));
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
  // said only where PRISM gives no feedback, so nobody waits for suggestions
  return '<p class="plan-note">Just for you, to get your idea down. PRISM doesn’t check or score this tab.</p>' +
    '<label class="plan-f stack gap-tight"><span>Who is it for?</span>' +
      '<input class="plan-fld" type="text" value="' + pEsc(s.who) + '" oninput="planStory(\'who\',this.value)" placeholder="Adults newly prescribed a blood thinner"></label>' +
    '<label class="plan-f stack gap-tight"><span>What should they do after watching?</span>' +
      '<input class="plan-fld" type="text" value="' + pEsc(s.action) + '" oninput="planStory(\'action\',this.value)" placeholder="Take one pill every morning">' +
      planHint('One clear action is easier to remember than three.') + '</label>' +
    '<div class="plan-f stack gap-tight"><span id="plan-pts-l">Key points (2 to 4)</span>' +
      s.points.map((p, k) => '<div class="plan-point"><input class="plan-fld" type="text" aria-labelledby="plan-pts-l" aria-label="Key point ' + (k + 1) + '" value="' + pEsc(p) + '" oninput="planPoint(' + k + ',this.value)" placeholder="' + (k === 0 ? 'What the medicine does' : k === 1 ? 'When to take it' : 'Another point') + '">' +
        (s.points.length > 2 ? '<button type="button" class="btn btn-quiet" onclick="planPointDel(' + k + ')" aria-label="Remove key point ' + (k + 1) + '">Remove</button>' : '') + '</div>').join('') +
      planHint('Short chunks are easier to follow.') +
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
    if(!sc.shown.trim() && !sc.onscreen.trim() && !sc.img) plan.scenes.pop(); else sc.said = '';
  }
  for(let i = paras.length; i < plan.scenes.length; i++) plan.scenes[i].said = '';
  plan.sel = Math.max(0, Math.min(plan.sel, plan.scenes.length - 1));
  planSave(); planSyncSoon();
  renderPlanSteps();
}

// Upload a script written elsewhere: one frame a paragraph. Frames keep their pictures and notes
function planParas(text){
  const t = text.replace(/\r\n?/g, '\n').trim();
  return (/\n[ \t]*\n/.test(t) ? t.split(/\n[ \t]*\n+/) : t.split('\n'))
    .map(p => p.split('\n').map(l => l.replace(/^\s*(#{1,6}\s+|[-*+]\s+|>\s+)/, '').replace(/\*\*|__/g, '').trim()).filter(Boolean).join(' '))
    .filter(Boolean);
}
async function planUpload(inp){
  const f = inp.files && inp.files[0]; inp.value = ''; if(!f) return;
  if(!/\.(docx|txt|md)$/i.test(f.name)){ flashHint('Choose a .docx, .txt or .md file.'); return; }
  let paras;
  try { paras = planParas(/\.docx$/i.test(f.name) ? (await mammoth.extractRawText({ arrayBuffer:await f.arrayBuffer() })).value : await f.text()); }
  catch(e){ flashHint('Couldn’t read that file.'); return; }
  if(!paras.length){ flashHint('No text found in that file.'); return; }
  if(plan.scenes.some(sc => sc.said.trim()) && !confirm('Replace the narration you have with “' + f.name + '”? Frames keep their pictures and notes.')) return;
  plan.sel = 0;
  planScript(paras.join('\n\n'));
  if(plan.stage === 'story') planGo('script'); else renderPlanStage();
  flashHint(paras.length === 1 ? 'Added 1 paragraph.' : 'Added ' + paras.length + ' paragraphs, one per frame.');
}

// 3 Sketch / the Quick sheet: a filmstrip, and the open frame below it
function planSheetHtml(){
  const sc = plan.scenes[plan.sel], n = plan.scenes.length;
  const only = n === 1 && planBlank(plan.scenes[0]);   // the last empty board stays
  let h = '<ul class="plan-strip" aria-label="Frames">' + plan.scenes.map((s, k) =>
    '<li><button type="button" class="plan-fr' + (k === plan.sel ? ' on' : '') + '"' + (k === plan.sel ? ' aria-current="true"' : '') + ' onclick="planSel(' + k + ')" aria-label="Frame ' + (k + 1) + '"' +
      (s.img ? ' style="background-image:url(' + s.img + ')"' : '') + '><span class="plan-fr-n">' + (k + 1) + '</span></button>' +
      (only ? '' : '<button type="button" class="plan-fr-x" onclick="planSceneDel(' + k + ')" aria-label="Delete frame ' + (k + 1) + '" title="Delete frame ' + (k + 1) + '"><span aria-hidden="true">×</span></button>') + '</li>').join('') +
    '<li><button type="button" class="plan-fr plan-fr-add" onclick="planSceneAdd()" aria-label="Add a frame">Add</button></li></ul>';
  const k = plan.sel;
  h += '<div class="plan-frame"><div class="plan-frame-hd"><span class="plan-frame-n">Frame ' + (k + 1) + ' of ' + n + '</span></div>' +
    '<div class="plan-picwrap"><div class="plan-picbox"><button type="button" class="plan-pic' + (sc.img ? ' has' : '') + '" onclick="$(\'plan-pic-in\').click()">' +
      (sc.img ? '<img src="' + sc.img + '" alt="' + pEsc(sc.alt || 'Sketch for frame ' + (k + 1)) + '">' : '<span>Add a picture or sketch (optional)</span>') + '</button>' +
      (sc.img ? '<div class="vm-scan-layer plan-scan-layer" id="plan-scan-layer" aria-hidden="true"></div>' : '') + '</div>' +
      (sc.img ? '<label class="plan-artchk"><input type="checkbox" id="plan-artchk"' + (sc.check !== false ? ' checked' : '') + ' onchange="planArtCheck(this.checked)"><span>Check colours and alt text</span></label>' : '') +
      '<input type="file" id="plan-pic-in" accept="image/*" hidden onchange="planPic(this)">' +
      (sc.img ? '<button type="button" class="btn btn-quiet plan-pic-x" onclick="planPicDel()">Remove picture</button>' : '') + '</div>' +
    '<label class="plan-f stack gap-tight"><span>Shown</span><textarea class="plan-fld" rows="2" oninput="planScene(\'shown\',this.value)" placeholder="What the viewer sees, e.g. a pill bottle beside a cup of tea">' + pEsc(sc.shown) + '</textarea></label>' +
    '<div class="plan-shown">' + planHint('Your note. PRISM doesn’t check it. If viewers need it to follow along, say it in the narration.', C('', 'WCAG 1.2.5', 'WCAG 2.2, 1.2.5 Audio Description (Prerecorded)', PLAN_SRC.ad)) +
      '<button type="button" class="btn btn-secondary plan-act" id="plan-addsaid" onclick="planAddToSaid()"' + (sc.shown.trim() ? '' : ' hidden') + '>Add to Said</button></div>' +
    '<label class="plan-f stack gap-tight"><span>Said</span><textarea class="plan-fld" rows="3" oninput="planScene(\'said\',this.value)" placeholder="The narration for this frame">' + pEsc(sc.said) + '</textarea>' +
      planHint('What viewers hear. Captions are made from this.') + '</label>' +
    '<label class="plan-f stack gap-tight"><span>Title or label on screen</span><input class="plan-fld" type="text" value="' + pEsc(sc.onscreen) + '" oninput="planScene(\'onscreen\',this.value)" placeholder="A heading or key number, e.g. 1 pill every morning">' +
      planHint('Only extra text drawn in the frame. Leave blank if there is none.') + '</label>' + '</div>';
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
  if(field === 'shown'){ const b = $('plan-addsaid'); if(b) b.hidden = !v.trim(); }
  if(field === 'said' || field === 'onscreen'){ planSyncSoon(); renderPlanSteps(); }
}
// A picture is scaled down so a few frames fit in the browser's storage
function planPic(inp){
  const f = inp.files && inp.files[0]; if(!f || !/^image\//.test(f.type)) return;
  const rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, 960 / im.width), c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      Object.assign(plan.scenes[plan.sel], { img:c.toDataURL('image/jpeg', 0.72), alt:'', altMark:null, check:true }); planSave(); renderPlanStage(); renderPlanSide();
    };
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
}
function planPicDel(){ Object.assign(plan.scenes[plan.sel], { img:'', alt:'', altMark:null, check:true }); planSave(); renderPlanStage(); renderPlanSide(); }

// ── Audio description: what is only shown goes into the narration, to be reworded there ──
function planAddToSaid(){
  const sc = plan.scenes[plan.sel]; if(!sc) return;
  let add = planLines(sc.shown).join(' ');
  if(!add) return;
  if(!/[.!?]$/.test(add)) add += '.';
  const said = planLines(sc.said).join('\n');
  if(said.toLowerCase().includes(add.toLowerCase())){ flashHint('That is already in Said.'); return; }
  sc.said = said ? said + (/[.!?]$/.test(said) ? ' ' : '. ') + add : add;
  planSave(); renderPlanStage(); renderPlanSteps(); planSyncSoon();
  const t = document.querySelector('#plan-stage textarea[oninput*="\'said\'"]');
  if(t){ t.focus(); t.setSelectionRange(sc.said.length - add.length, sc.said.length); }
  flashHint('Added to Said. Reword it as you would say it.');
}

// ── Captions: a draft .srt from what is said, timed at the calm pace. Final timing needs the real audio ──
const PLAN_CAP_LINE = 42, PLAN_CAP_LINES = 2;
function planCaptionCues(){
  const cues = [];
  plan.scenes.forEach(sc => {
    // a cue never runs across two scenes or two sentences; long sentences split into two-line cues
    (planLines(sc.said).join(' ').match(/[^.!?]+[.!?]*["'”’)]*\s*/g) || []).forEach(sentence => {
      let lines = [''];
      const flush = () => { const t = lines.join('\n').trim(); if(t) cues.push(t); lines = ['']; };
      sentence.trim().split(/\s+/).filter(Boolean).forEach(word => {
        const cur = lines[lines.length - 1];
        if(!cur) lines[lines.length - 1] = word;
        else if((cur + ' ' + word).length <= PLAN_CAP_LINE) lines[lines.length - 1] = cur + ' ' + word;
        else if(lines.length < PLAN_CAP_LINES) lines.push(word);
        else { flush(); lines[0] = word; }
      });
      flush();
    });
  });
  return cues;
}
function planSrt(){
  const stamp = ms => {
    const p = (n, w) => String(n).padStart(w, '0');
    return p(Math.floor(ms / 3600000), 2) + ':' + p(Math.floor(ms / 60000) % 60, 2) + ':' + p(Math.floor(ms / 1000) % 60, 2) + ',' + p(ms % 1000, 3);
  };
  let at = 0;
  return planCaptionCues().map((t, i) => {
    const from = at;
    at += Math.max(1200, Math.round(t.split(/\s+/).length / PLAN_PACE * 60000));
    return (i + 1) + '\r\n' + stamp(from) + ' --> ' + stamp(at) + '\r\n' + t.replace(/\n/g, '\r\n') + '\r\n';
  }).join('\r\n');
}
function planCaptions(){
  const srt = planSrt();
  if(!srt){ flashHint('Write what is said first.'); return; }
  const url = URL.createObjectURL(new Blob([srt], { type:'application/x-subrip;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'captions-draft.srt';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  flashHint('Downloaded captions-draft.srt. Adjust the timing to your final audio.');
}

// ── Frame pictures in the artwork cards ──
// A picture on a frame is optional. When the open frame has one (and its checks are ticked), the studio's own
// Colour and contrast and Alt text cards read it: same canvas, palette, line scan and alt checks as Evaluate.
// The editor keeps holding the script, so the text scores are not affected.
window.planArt = null;                    // { sc, entry } while the cards are reading a frame picture
const planReads = new Map();              // picture → word boxes, so a frame is read once a session
function planArtWanted(){
  if(!planOwns || !fwPlanning() || plan.stage !== 'sketch') return null;
  const sc = plan.scenes[plan.sel];
  return sc && sc.img && sc.check !== false ? sc : null;
}
function planArtReset(){
  vmImage = null; vmPalette = []; vmPicked = []; vmPreviewFg = null; vmPreviewBg = null;
  cvdMode = 'none';
  document.querySelectorAll('#seg-cvd button').forEach(b => { const on = b.dataset.v === 'none'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  renderPalette(); renderContrastCard(); vmScanReset();
  Object.keys(altMark).forEach(k => delete altMark[k]);
  $('vm-alt-status').textContent = '';
}
function planArtOff(){
  if(!window.planArt) return;
  window.planArt = null;
  planArtReset();
  $('vm-alt').value = ''; vmAltChecks('');
  updateApplicability();
}
function planArtSync(){
  const sc = planArtWanted(), cur = window.planArt;
  if(!sc){ planArtOff(); return; }
  if(cur && cur.sc === sc && cur.entry.dataUrl === sc.img){ planArtMirror(); planArtBoxes(); return; }   // the stage redrew
  planArtReset();
  const art = window.planArt = { sc, entry:{ id:'plan-frame', kind:'image', name:'frame-' + (plan.sel + 1) + '.jpg', dataUrl:sc.img, alt:sc.alt || '' } };
  $('vm-alt').value = sc.alt || '';
  Object.assign(altMark, sc.altMark || {});
  vmAltChecks(sc.alt || ''); vmAltSync();
  updateApplicability();
  const im = new Image();
  im.onload = () => { if(window.planArt !== art) return; vmImage = im; drawArtwork({ sample:true }); planArtRead(art); };
  im.src = sc.img;
}
const planScanNote = t => { $('vm-scan').innerHTML = '<p class="vm-help">' + t + '</p>'; };
async function planArtRead(art){
  const img = art.entry.dataUrl;
  const show = words => {
    if(window.planArt !== art) return;
    art.entry.ocrWords = words;
    if(words.length) vmRunScan(art.entry);
    else planScanNote('No words found in this picture. Pick two palette colours below to check their contrast.');
  };
  if(planReads.has(img)){ show(planReads.get(img)); return; }
  planScanNote('Reading the words in this picture…');
  try {
    const worker = await getOcrWorker();
    const prep = ocrPrepare(vmImage);
    const r = await worker.recognize(prep);
    let second = null;
    try { second = await worker.recognize(ocrInverted(prep)); } catch(e){}
    let words;
    if(r.data.lines && (r.data.lines.length || (second && second.data.lines)))
      words = ocrLineBoxes(ocrMerge(ocrLines(r.data), second ? ocrLines(second.data) : []), prep, 0);
    else words = ocrWordBoxes(r.data, prep, 0);
    planReads.set(img, words);
    show(words);
  } catch(e){
    if(window.planArt === art) planScanNote('Couldn’t read the words in this picture. Pick two palette colours below to check their contrast.');
  }
}
// Contrast fixes and the colour-blind view are drawn on the studio canvas; the frame's picture shows the same
function planArtMirror(){
  const art = window.planArt, im = document.querySelector('#plan-stage .plan-pic img'), c = $('vm-canvas');
  if(!art || !im || !vmImage || !c.width) return;
  im.src = cvdMode !== 'none' || vmFixSwap() || vmScanApplied() ? c.toDataURL('image/jpeg', 0.85) : art.entry.dataUrl;
}
// The scan's numbered boxes, over the frame's picture
function planArtBoxes(){
  const layer = $('plan-scan-layer');
  if(!layer) return;
  layer.replaceChildren();
  if(!window.planArt) return;
  vmScan.items.forEach((it, i) => {
    const d = document.createElement('div');
    d.className = 'vm-scan-box' + (it.applied ? ' done' : '') + (vmScan.sel === i ? ' sel' : '');
    d.style.left = (it.box.x0 * 100) + '%'; d.style.top = (it.box.y0 * 100) + '%';
    d.style.width = ((it.box.x1 - it.box.x0) * 100) + '%'; d.style.height = ((it.box.y1 - it.box.y0) * 100) + '%';
    d.onclick = () => vmScanSel(i);
    const n = document.createElement('span'); n.className = 'vm-scan-n'; n.textContent = String(i + 1);
    d.appendChild(n);
    layer.appendChild(d);
  });
}
function planArtCheck(on){
  const sc = plan.scenes[plan.sel]; if(!sc) return;
  sc.check = on; planSave(); renderPlanStage();
  const b = $('plan-artchk'); if(b) b.focus();
}

// ── To the editor and back ──
function planOpenInEvaluate(){
  if(!planWords().length){ flashHint('Write the script first.'); return; }
  planSyncNow();
  planArtOff();
  saveVersion('Plan script');
  plan.handoff = plan.stage; planSave();
  $('canvas-empty').style.display = 'none';
  planHanding = true;
  try { setMode('evaluate', document.querySelector('#mode-toggle [data-m="evaluate"]')); } finally { planHanding = false; }
}
function planBackSync(){
  const b = $('plan-back');
  if(!b) return;
  const st = plan.handoff && planStageBy(plan.handoff);
  b.hidden = !st;
  if(st) b.textContent = 'Back to plan: ' + st.name;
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
