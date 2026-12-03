// ════════════════════════════════════════
// PLAN FROM AN IDEA — a guided path from an idea to a finished piece.
// From Nati Chen's interview (TASKS-framework-gaps.md, T6 and T7): people don't know where in the
// design process the frameworks help, and most start with the words only. So the path names each
// stage, says which checks matter there, and sends the words to the studio at the stage where
// PRISM can check them (drafting or scripting).
// Uses the studio's globals: brief, setBrief, setMode, editor, saveVersion, analyze, fwManual,
// renderFwTopBar, escapeHtml, $.
// ════════════════════════════════════════
const PLAN_LS = 'pea.plan';
const PLAN_SRC = {
  cci:   'https://www.cdc.gov/ccindex/',
  pematp:'https://www.ahrq.gov/health-literacy/patient-education/pemat-p.html',
  pemav: 'https://www.ahrq.gov/health-literacy/patient-education/pemat-av.html',
  cap:   'https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html',
  ad:    'https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html',
  idd:   'https://stacks.cdc.gov/view/cdc/129950',
  con:   'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html',
  alt:   'https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html',
};
// [check text, short source label, full source name, url]
const C = (t, s, n, u) => ({ t, s, n, u });
const PLAN_FLOWS = {
  video: {
    label: 'video or animation', fws: ['pematav', 'cci', 'readability'],
    stages: [
      { key:'draft', name:'Script', auto:true,
        checks: [
          C('Everyday words; medical words explained', 'PEMAT-A/V 3, 4', 'PEMAT-A/V items 3 and 4 (AHRQ)', PLAN_SRC.pemav),
          C('Active voice', 'PEMAT-A/V 5', 'PEMAT-A/V item 5 (AHRQ)', PLAN_SRC.pemav),
          C('Names at least one action, and speaks to the viewer', 'PEMAT-A/V 20, 21', 'PEMAT-A/V items 20 and 21 (AHRQ)', PLAN_SRC.pemav),
          C('Ends with a summary', 'PEMAT-A/V 11', 'PEMAT-A/V item 11 (AHRQ)', PLAN_SRC.pemav),
        ] },
      { key:'board', name:'Storyboard',
        checks: [
          C('One idea or step per scene', 'CDC IDD/ELL 4', 'CDC product development tool for adults with IDD and extreme low literacy, item 4', PLAN_SRC.idd),
          C('Scenes follow a logical order', 'PEMAT-A/V 10', 'PEMAT-A/V item 10 (AHRQ)', PLAN_SRC.pemav),
          C('Each action is broken into small, clear steps', 'PEMAT-A/V 22', 'PEMAT-A/V item 22 (AHRQ)', PLAN_SRC.pemav),
          C('Words on screen are short and easy to read', 'PEMAT-A/V 13', 'PEMAT-A/V item 13 (AHRQ)', PLAN_SRC.pemav),
          C('Pictures are clear and uncluttered', 'PEMAT-A/V 18', 'PEMAT-A/V item 18 (AHRQ)', PLAN_SRC.pemav),
          C('At least one picture shows the main message', 'CCI 4', 'CDC Clear Communication Index, item 4', PLAN_SRC.cci),
          C('Captions planned for everything that is said', 'WCAG 1.2.2', 'WCAG 2.2, 1.2.2 Captions (Prerecorded)', PLAN_SRC.cap),
          C('Audio description planned for what is only shown', 'WCAG 1.2.5', 'WCAG 2.2, 1.2.5 Audio Description (Prerecorded)', PLAN_SRC.ad),
        ] },
    ],
  },
};

const PLAN_EMPTY = () => ({ stage:'draft', scenes:[], done:{}, handoff:null });
let plan = PLAN_EMPTY();
try { const saved = JSON.parse(localStorage.getItem(PLAN_LS) || 'null'); if(saved) plan = Object.assign(plan, saved); } catch(e){}
if(plan.stage !== 'draft' && plan.stage !== 'board') plan.stage = 'draft';   // older saves had Outline and Animation stages
function planSave(){ try { localStorage.setItem(PLAN_LS, JSON.stringify(plan)); } catch(e){} }
function planFlow(){ return PLAN_FLOWS.video; }
const planCheckId = (stageKey, i) => 'pc-video-' + stageKey + '-' + i;
const pEsc = s => escapeHtml(s || '');
const planLines = t => (t || '').split('\n').map(x => x.trim()).filter(Boolean);

// ── The Plan has its own workspace. What Evaluate a draft holds is set aside on the way in and put back
// on the way out, so its file is never scored in the Plan. Going to the editor from the Plan (planLeave)
// keeps the Plan's own material.
let planStash = null, planOwns = false, planHanding = false;
function planHasWords(){ return !!(editor.innerText.trim() || activeFileId); }
function planEnter(){
  if(planOwns) return;
  stashActive();
  planStash = { fileId: activeFileId, html: editor.innerHTML, format: brief.format };
  clearEditor();
  planOwns = true;
  const vb = document.querySelector('#brief-top-panel [data-v="video"]');
  if(brief.format !== 'video' && vb) setBrief('format', 'video', vb);
}
function planExit(){
  if(!planOwns || planHanding) return;
  if(!activeFileId && editor.innerText.trim()) saveVersion('Plan work');
  const st = planStash; planStash = null; planOwns = false; plan.handoff = null; planSave();
  if(st){
    if(st.fileId && fileHistory.some(f => f.id === st.fileId)) reopenFile(st.fileId);
    else { clearEditor(); editor.innerHTML = st.html; if(st.html.trim()) $('canvas-empty').style.display = 'none'; analyze(); }
    const vb = document.querySelector('#brief-top-panel [data-v="video"]');
    if(st.format !== 'video' && vb){
      if(!st.format) setBrief('format', 'video', vb);                        // clicking the lit button clears it
      else setBrief('format', st.format, document.querySelector('#brief-top-panel [data-v="' + st.format + '"]'));
    }
  }
}

function planSrcLink(c){
  return c.u ? ' <a class="plan-src" href="' + c.u + '" target="_blank" rel="noopener" title="' + pEsc(c.n) + '" aria-label="Source: ' + pEsc(c.n) + ' (opens in a new tab)">' + pEsc(c.s) + '</a>' : '';
}
// Items PRISM scores itself are listed, not ticked
function planAutoList(list){
  return '<ul class="plan-checks plan-auto">' + list.map(c => '<li><span>' + pEsc(c.t) + '</span>' + planSrcLink(c) + '</li>').join('') + '</ul>';
}
function planChecks(stageKey, list){
  return '<ul class="plan-checks">' + list.map((c, i) => {
    const id = planCheckId(stageKey, i), on = !!plan.done[id];
    return '<li><label><input type="checkbox" ' + (on ? 'checked ' : '') + 'onchange="planTick(\'' + id + '\', this.checked)"> <span>' + pEsc(c.t) + '</span></label>' + planSrcLink(c) + '</li>';
  }).join('') + '</ul>';
}
function planTick(id, on){ plan.done[id] = on; planSave(); renderPlanSteps(); }
function planStageChecks(st){ return st.auto ? [] : (st.checks || []); }
function planStatus(st){
  const list = planStageChecks(st), n = list.filter((c, i) => plan.done[planCheckId(st.key, i)]).length;
  return n === 0 ? '' : n === list.length ? 'Done' : n + ' of ' + list.length;
}

function renderPlan(){
  if(!$('plan')) return;
  renderPlanSteps();
  renderPlanStage();
}
function renderPlanSteps(){
  const fl = planFlow();
  // The score cards, Brief and Frameworks wait until the Plan holds words or a file to check
  $('stage').classList.toggle('plan-early', !planHasWords());
  $('plan-steps').innerHTML = fl.stages.map((st, i) =>
    '<li><button type="button" class="plan-step' + (plan.stage === st.key ? ' on' : '') + '"' + (plan.stage === st.key ? ' aria-current="step"' : '') + ' onclick="planGo(\'' + st.key + '\')">' +
      '<span class="plan-n">' + (i + 1) + '</span><span class="plan-sname">' + st.name + '</span>' +
      '<span class="plan-stat">' + planStatus(st) + '</span>' +
    '</button></li>').join('');
}
function planGo(key){ if(key !== plan.stage) planBoardStop(); plan.stage = key; planSave(); renderPlanSteps(); renderPlanStage(); const h = $('plan-stage-h'); if(h) h.focus(); }

function planDrop(label, sub){
  return '<button type="button" class="plan-drop" onclick="planUpload()"><span class="plan-drop-t">' + label + '</span><span class="plan-drop-s">' + sub + '</span></button>';
}

function renderPlanStage(){
  const fl = planFlow(), i = Math.max(0, fl.stages.findIndex(s => s.key === plan.stage)), st = fl.stages[i];
  const next = fl.stages[i + 1];
  $('stage').classList.toggle('plan-early', !planHasWords());
  let h = '<h3 class="plan-stage-h" id="plan-stage-h" tabindex="-1">' + st.name + '</h3>';

  if(st.key === 'draft'){
    h += planDrop('Upload your script', 'Word, PDF or text') +
      '<div class="plan-actions row row-wrap"><button type="button" class="btn btn-quiet plan-alt" onclick="planToEditor()">Or write it in the editor</button></div>' +
      '<p class="plan-sub">PRISM checks</p>' + planAutoList(st.checks);
  }
  else {
    if(!plan.scenes.length) plan.scenes = planStarterScenes();
    const hasScript = !!planEditorLines().length && !planBoardLive;
    h += planDrop('Upload your storyboard', 'PDF or images') +
      '<p class="plan-sub">Or fill in the scenes here</p>' +
      '<div class="plan-scenes stack gap-group" role="list">' + plan.scenes.map((sc, k) =>
      '<div class="plan-scene" role="listitem">' +
        '<div class="plan-scene-hd row row-between"><span class="plan-scene-n">Scene ' + (k + 1) + '</span>' +
          '<button type="button" class="btn btn-quiet plan-scene-x" onclick="planSceneDel(' + k + ')" aria-label="Remove scene ' + (k + 1) + '">Remove</button></div>' +
        '<label class="plan-f stack gap-tight plan-scene-shown"><span>Shown</span><textarea rows="4" oninput="planScene(' + k + ',\'shown\',this.value)" placeholder="What the viewer sees, e.g. a person at a table with a blood pressure cuff on">' + pEsc(sc.shown) + '</textarea></label>' +
        '<label class="plan-f stack gap-tight plan-scene-said"><span>Said</span><textarea rows="2" oninput="planScene(' + k + ',\'said\',this.value)" placeholder="Narration or dialogue">' + pEsc(sc.said) + '</textarea></label>' +
        '<label class="plan-f stack gap-tight plan-scene-os"><span>Words on screen</span><input type="text" value="' + pEsc(sc.onscreen) + '" oninput="planScene(' + k + ',\'onscreen\',this.value)" placeholder="Caption or title, if any"></label>' +
      '</div>').join('') + '</div>' +
      '<div class="plan-actions row row-wrap"><button type="button" class="btn btn-secondary" onclick="planSceneAdd()">Add a scene</button>' +
      (hasScript ? '<button type="button" class="btn btn-secondary" onclick="planScenesFromScript()">Fill scenes from the script</button>' : '') +
      (planBoardLive ? '' : '<button type="button" class="btn btn-secondary" onclick="planBoardToEditor()">Check the storyboard words</button>') + '</div>' +
      (planBoardLive ? '<p class="plan-p plan-live" role="status">Scoring the storyboard words. The cards on the right update as you edit the scenes.</p>' : '') +
      '<p class="plan-sub">Check each scene</p>' + planChecks('board', st.checks);
  }
  // Pinned to the bottom of the plan so the way forward is always in the same place
  h += '<div class="plan-next"><span class="plan-next-pos">Stage ' + (i + 1) + ' of ' + fl.stages.length + '</span>' +
    (next ? '<button type="button" class="btn btn-primary plan-next-btn" onclick="planGo(\'' + next.key + '\')">Next: ' + next.name + ' <span aria-hidden="true">→</span></button>' : '') + '</div>';
  $('plan-stage').innerHTML = h;
}

// The editor is hidden in Plan mode (no innerText line breaks), so read it block by block
function planEditorLines(){
  const blocks = [...editor.querySelectorAll('p, li, h1, h2, h3, h4')].map(el => el.textContent.trim()).filter(Boolean);
  return blocks.length ? blocks : planLines(editor.textContent);
}
// One scene per paragraph of the script in the editor; without a script, one empty scene
function planStarterScenes(){
  const script = activeFileId ? [] : planEditorLines().slice(0, 20);
  if(script.length) return script.map(t => ({ shown:'', said:t, onscreen:'' }));
  return [{ shown:'', said:'', onscreen:'' }];
}
function planScenesFromScript(){
  if(plan.scenes.some(sc => sc.shown || sc.onscreen) && !confirm('Replace these scenes with one scene per paragraph of the script?')) return;
  plan.scenes = []; plan.scenes = planStarterScenes(); planSave(); renderPlanStage();
}
function planScene(k, field, v){ plan.scenes[k][field] = v; planSave(); planBoardResync(); }
function planSceneAdd(){ plan.scenes.push({ shown:'', said:'', onscreen:'' }); planSave(); renderPlanStage(); planBoardResync(); }
function planSceneDel(k){ plan.scenes.splice(k, 1); planSave(); renderPlanStage(); planBoardResync(); }

// While the storyboard is being checked, the editor holds its words, so the score cards on the right
// re-score as scenes change. Not saved: leaving the stage or the Plan ends it, so a later edit
// never overwrites the editor without asking.
let planBoardLive = false, planBoardT = null;
function planBoardHtml(){
  return plan.scenes.map(sc => [sc.said, sc.onscreen].filter(x => (x || '').trim()).map(x => '<p>' + pEsc(x) + '</p>').join('')).join('') || '<p></p>';
}
function planBoardResync(){
  if(!planBoardLive) return;
  clearTimeout(planBoardT);
  planBoardT = setTimeout(() => { editor.innerHTML = planBoardHtml(); analyze(); }, 380);
}
function planBoardStop(){ planBoardLive = false; clearTimeout(planBoardT); }

// Turn on the flow's frameworks and score what the editor holds, without leaving the Plan:
// the cards are on the right, as in Evaluate a draft
function planScoreHere(){
  planFlow().fws.forEach(k => { fwManual[k] = true; });
  renderFwTopBar();
  analyze();
  const rail = $('rail-scroll');
  if(rail && window.matchMedia('(max-width: 1000px)').matches) rail.scrollIntoView({ behavior:'smooth', block:'start' });
}

// Into the editor, with a way back to the next stage of the Plan
function planLeave(){
  planBoardStop();
  const st = planFlow().stages, i = st.findIndex(s => s.key === plan.stage);
  plan.handoff = (st[i + 1] || st[i]).key; planSave();
  planHanding = true;
  try { setMode('evaluate', document.querySelector('#mode-toggle [data-m="evaluate"]')); } finally { planHanding = false; }
}
function planBackSync(){
  const b = $('plan-back');
  if(!b) return;
  const st = plan.handoff && planFlow().stages.find(s => s.key === plan.handoff);
  b.hidden = !st;
  if(st) b.textContent = 'Back to plan: ' + st.name;
}
function planBack(){
  if(plan.handoff) plan.stage = plan.handoff;
  planSave();
  setMode('plan', document.querySelector('#mode-toggle [data-m="plan"]'));
}
function planReset(){
  if(!confirm('Start over? This clears the scenes and ticks. The script or file stays.')) return;
  planBoardStop(); plan = PLAN_EMPTY(); planSave(); renderPlan();
}
// Write the script in the editor: it opens empty, with the script checks on
function planToEditor(){
  if(planHasWords() && !confirm('Replace what is in the editor? It is saved in History.')) return;
  if(editor.innerText.trim()) saveVersion('Before new script');
  planFlow().fws.forEach(k => { fwManual[k] = true; });
  planLeave();
  editor.innerHTML = '<p></p>';
  $('canvas-empty').style.display = 'none';
  renderFwTopBar();
  analyze();
  editor.focus();
}
// The storyboard's words (said + on screen) are scored in place; the script in the editor is saved as a version first
function planBoardToEditor(){
  if(!planBoardLive && editor.innerText.trim()){
    if(!confirm('Score the storyboard words instead of the script? The script is saved in History first.')) return;
    saveVersion('Before storyboard words');
  }
  editor.innerHTML = planBoardHtml();
  planBoardLive = true;
  saveVersion('Storyboard words');
  planScoreHere();
  renderPlanStage();
}
// Pick a file; once one is chosen it opens in the editor, with a way back to the Plan
function planUpload(){
  const inp = $('file-doc');
  const once = () => {
    inp.removeEventListener('change', once);
    if($('stage').classList.contains('is-plan') && inp.files && inp.files.length){
      planFlow().fws.forEach(k => { fwManual[k] = true; });
      planLeave();
    }
  };
  inp.addEventListener('change', once);
  inp.click();
}
