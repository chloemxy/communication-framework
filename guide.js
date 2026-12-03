/* Guided help: the "What to do" checklist and the next-step nudges, with one on/off setting.
 *
 * A nudge is a small bubble on the control to use next. It shows only when the visitor's own state
 * calls for it and they have paused for 8 seconds. Each fires once, at most 3 per visit; doing the
 * step retires it unseen. Switching guided help back on shows them again.
 * The choice and what has been seen stay in this browser (localStorage 'prism.guide').
 * Loaded after the page's own script: it reads brief, fwManual, vmScan and friends.
 */
(function(){
  'use strict';
  var KEY = 'prism.guide', IDLE = 8000, MAX = 3;
  var root = document.documentElement;
  if(/\bdemo-/.test(root.className)) return;

  var state = read();
  var shown = 0, pending = null, active = null, bubble = null, ringed = null, lastInput = Date.now();

  function read(){
    var s = null;
    try{ s = JSON.parse(localStorage.getItem(KEY)); }catch(e){}
    return { off: !!(s && s.off), offered: !!(s && s.offered), seen: (s && s.seen) || {} };
  }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){ /* storage blocked: lasts for this page only */ } }
  function retire(id){ if(!state.seen[id]){ state.seen[id] = 1; save(); } }

  function q(sel){ return document.querySelector(sel); }
  function briefSet(){ return !!(brief.audience || brief.format); }
  function pickedByHand(){ return Object.keys(fwManual).some(function(k){ return fwManual[k] === true; }); }
  function panelOpen(id){ var p = document.getElementById(id); return !!p && p.classList.contains('open'); }
  function scanned(){ return visualOn && vmScan.state === 'done' && vmScan.items.length > 0; }
  function count(n, one, many){ return n + ' ' + (n === 1 ? one : many); }

  // In the order of the flow: when several apply, the earliest wins
  var MOMENTS = [
    { id:'brief', target:'#brief-top-btn',
      when:function(){ return hasContent() && !briefSet(); },
      done:briefSet,
      text:function(){ return 'Say who this is for and what it is. Frameworks are suggested from that.'; } },
    { id:'frameworks', target:'#fw-top-btn',
      when:briefSet,
      done:function(){ return panelOpen('fw-top-panel') || pickedByHand(); },
      text:function(){
        var sel = selectedFrameworks(), n = briefPicks().filter(function(k){ return sel.indexOf(k) >= 0; }).length;   // only what the Brief ticked
        return n ? 'Your Brief ticked ' + count(n, 'framework', 'frameworks') + '. Open the list to check them.'
                 : 'Pick 2 or 3 frameworks to check against.';
      } },
    { id:'many', target:'#fw-top-btn',
      when:function(){ return pickedByHand() && selectedFrameworks().length >= 5; },
      done:function(){ return false; },
      text:function(){ return selectedFrameworks().length + ' frameworks are ticked, and each can add a card. 2 or 3 is a good start.'; } },
    { id:'contrast-fix', target:'#vm-scan .scan-top .scan-btn', also:'#mod-vcolour .mod-hdr',
      when:function(){ return scanned() && !vmScanApplied(); },
      done:vmScanApplied,
      text:function(){
        var n = vmScan.items.length;
        return count(n, 'line fails', 'lines fail') + ' contrast. Apply a fix line by line, or Apply all.';
      } },
    { id:'contrast-download', target:'#vm-scan .cr-dl button', also:'#mod-vcolour .mod-hdr',
      when:function(){ return scanned() && vmScanApplied() && !pdfDoc; },
      done:function(){ return false; },   // retired by the click on Download
      text:function(){ return 'Your fixes only show here so far. Download the fixed copy to keep them.'; } },
  ];

  // Plan storyboard has its own moments (plan: true)
  function sheet(){ return !plan.guided || plan.stage === 'sketch'; }
  function frame(){ return plan.scenes[plan.sel]; }
  function written(){ return plan.scenes.filter(function(f){ return f.said.trim(); }).length; }
  function started(){ return !!(plan.story.who.trim() || plan.story.action.trim() || plan.scenes.some(function(f){ return !planBlank(f); })); }
  MOMENTS.push(
    { id:'plan-audience', plan:true, target:'#brief-top-btn',
      when:function(){ return started() && !brief.audience; },
      done:function(){ return !!brief.audience; },
      text:function(){ return 'Pick the audience in the Brief, so the scores aim at the right readers.'; } },
    { id:'plan-script', plan:true, target:'#plan-stage .plan-next-btn',
      when:function(){ return plan.guided && plan.stage === 'story' && !!(plan.story.who.trim() && plan.story.action.trim()); },
      done:function(){ return planWordCount() > 0; },
      text:function(){ return 'Your story is set. Next, write what the narrator says.'; } },
    { id:'plan-sketch', plan:true, target:'#plan-stage .plan-next-btn',
      when:function(){ return plan.guided && plan.stage === 'script' && written() >= 2; },
      done:function(){ return plan.guided && plan.stage === 'sketch'; },
      text:function(){ return written() + ' scenes so far. When the script reads well, go on to Sketch.'; } },
    { id:'plan-contrast', plan:true, target:'#plan-stage .plan-cols', also:'#plan-stage .plan-frame-hd',
      when:function(){ var f = frame(); return sheet() && !!f && !f.fg && !f.bg && !!(f.said.trim() || f.onscreen.trim()); },
      done:function(){ return plan.scenes.some(function(f){ return f.fg || f.bg; }); },
      text:function(){ return 'Pick this frame’s text and background colours to check the contrast.'; } },
    { id:'plan-low', plan:true, target:'#plan-ratio', also:'#plan-stage .plan-frame-hd',
      when:function(){ var f = frame(), r = f && planRatio(f); return sheet() && !!r && r.c === 'bad'; },
      done:function(){ return false; },
      text:function(){ return 'This pair is hard to read. Try darker text or a lighter background.'; } }
  );
  function here(m){ return m.offer || !!m.plan === fwPlanning(); }

  // The one-time offer, after a first full check (all four steps ticked)
  var OFFER = { id:'offer', target:'#steps-btn', offer:true,
    when:function(){ var c = q('#steps-count'); return !!c && /^4 of 4$/.test(c.textContent); },
    done:function(){ return false; },
    text:function(){ return 'You’ve done a full check. Turn off guided help? You can turn it back on in the menu.'; } };

  function onScreen(el){
    if(!el || !el.getClientRects().length) return false;
    var r = el.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    if(x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    var hit = document.elementFromPoint(x, y);   // scrolled out of its panel, or covered
    return !!hit && (el.contains(hit) || (!!bubble && bubble.contains(hit)));
  }
  // The control itself, or, when it's further down its card, the card's heading (with "Show me")
  function find(m){
    var el = q(m.target);
    if(onScreen(el)) return el;
    el = m.also && q(m.also);
    return el && onScreen(el) ? el : null;
  }
  function showMe(m){
    var card = m.id.indexOf('contrast-') === 0 && q('#mod-vcolour');
    if(card && card.classList.contains('collapsed')) toggleCollapse('mod-vcolour');
    var el = q(m.target);
    if(el) el.scrollIntoView({ block:'center', inline:'nearest' });
  }
  // Nothing while the intro, a dialog, a menu or a panel is open
  function blocked(){
    return document.hidden || !!q('#intro, dialog[open], .pop:not([hidden]), .fw-topbar.open');
  }

  /* ── the bubble ── */
  function close(){
    if(bubble){ bubble.remove(); bubble = null; }
    if(ringed){ ringed.classList.remove('nudge-target'); ringed = null; }
  }
  function place(el){
    if(ringed !== el){ if(ringed) ringed.classList.remove('nudge-target'); ringed = el; }
    el.classList.add('nudge-target');             // re-added each time: cards re-draw their buttons
    var r = el.getBoundingClientRect(), w = bubble.offsetWidth, h = bubble.offsetHeight;
    var below = r.bottom + 12 + h <= innerHeight;
    var left = Math.max(8, Math.min(r.left, innerWidth - w - 8));
    bubble.style.left = left + 'px';
    bubble.style.top = (below ? r.bottom + 12 : r.top - h - 12) + 'px';
    bubble.classList.toggle('above', !below);
    bubble.style.setProperty('--arrow', Math.max(12, Math.min(r.left + r.width / 2 - left, w - 12)) + 'px');
  }
  function build(text, actions){
    close();
    bubble = document.createElement('div');
    bubble.className = 'nudge';
    bubble.setAttribute('role', 'status');
    var p = document.createElement('p'); p.textContent = text; bubble.appendChild(p);
    var row = document.createElement('div'); row.className = 'nudge-actions';
    actions.forEach(function(a){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'link-btn'; b.textContent = a[0];
      b.addEventListener('click', function(e){ e.stopPropagation(); a[1](); });
      row.appendChild(b);
    });
    bubble.appendChild(row);
    document.body.appendChild(bubble);
  }
  function dismiss(){ active = null; pending = null; close(); }
  function draw(m, el){
    var away = !el.matches(m.target);
    if(!bubble || bubble.dataset.away !== String(away)){
      var actions = m.offer
        ? [['Turn off', function(){ setOff(true); }], ['Keep it on', dismiss]]
        : [['Got it', dismiss], ['Turn off guided help', function(){ setOff(true); }]];
      if(away) actions.unshift(['Show me', function(){ showMe(m); }]);
      build(m.text(), actions);
      bubble.dataset.away = String(away);
    }
    place(el);
  }

  /* ── on / off ── */
  function sync(){
    root.classList.toggle('guide-off', state.off);
    var sw = document.querySelectorAll('[data-guide-switch]');
    for(var i = 0; i < sw.length; i++) sw[i].setAttribute('aria-checked', String(!state.off));
  }
  var note = false;   // the "it's off, here's the way back" bubble
  function setOff(off, from){
    state.off = off;
    if(!off){ state.seen = {}; shown = 0; }       // back on: the tips show again
    save(); dismiss(); note = false; sync();
    if(off && from !== 'menu'){
      toggleSteps(false);
      var menu = q('#site-menu-btn'); if(!menu) return;
      build('Guided help is off. Turn it back on in this menu.', [['OK', function(){ note = false; close(); }]]);
      note = true; place(menu); menu.focus();
    }
  }
  document.addEventListener('click', function(e){
    var sw = e.target.closest('[data-guide-switch]');
    if(sw){
      var inMenu = !!sw.closest('#site-menu-pop');
      if(inMenu) e.stopPropagation();             // the menu stays open, so the switch is seen to move
      setOff(!state.off, inMenu ? 'menu' : 'steps');
      return;
    }
    if(note){ note = false; close(); }
    if(e.target.closest('#vm-scan .cr-dl button')) retire('contrast-download');
    if(active && e.target.closest(active.target)){ dismiss(); }
  }, true);
  window.addEventListener('storage', function(e){ if(e.key === KEY || e.key === null){ state = read(); dismiss(); sync(); } });

  ['pointerdown', 'keydown', 'input', 'wheel', 'touchmove'].forEach(function(t){
    document.addEventListener(t, function(){ lastInput = Date.now(); }, { capture:true, passive:true });
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && (active || note)){ note = false; dismiss(); }
  });

  /* ── the clock: state is read, not hooked, so no feature has to know about nudges ── */
  function tick(){
    if(note) return;
    if(state.off) return;
    MOMENTS.forEach(function(m){
      if(here(m) && !state.seen[m.id] && m.done()){ retire(m.id); }   // only in its own view
    });
    if(active){
      if(active.done()){ dismiss(); return; }
      var el = find(active);
      if(blocked() || !here(active) || !active.when() || !el){ close(); return; }   // out of sight for now; back when it can be
      draw(active, el);
      return;
    }
    if(blocked()){ pending = null; return; }
    var next = null;
    if(shown < MAX) next = MOMENTS.find(function(m){ return !state.seen[m.id] && here(m) && m.when() && find(m); });
    if(!next && !state.offered && OFFER.when() && find(OFFER)) next = OFFER;
    if(!next){ pending = null; return; }
    var now = Date.now();
    if(!pending || pending.m !== next){ pending = { m:next, at:now }; return; }
    if(now - Math.max(pending.at, lastInput) < IDLE) return;
    active = next; pending = null;
    if(next.offer){ state.offered = true; save(); } else { shown++; retire(next.id); }
    draw(next, find(next));
  }

  sync();
  setInterval(tick, 500);
  window.addEventListener('resize', function(){ if(bubble && ringed) place(ringed); });
  document.addEventListener('scroll', function(){ if(active) tick(); else if(note && ringed) place(ringed); }, true);
})();
