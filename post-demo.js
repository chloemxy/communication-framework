/* ?demo=post: the self-playing walkthrough for the PRISM Vision post. The real Studio runs itself
 * through the post's three steps on the built-in blood pressure sample, with a player bar under it.
 * Like the other demo modes, nothing is read from or saved to this browser's stored work.
 * Pause is always there, and any click or key in the Studio pauses too (WCAG 2.2.2). With reduced
 * motion it waits for Play. &step=2 or 3 opens at that step. */
(function(){
  'use strict';
  if (!/[?&]demo=post\b/.test(location.search)) return;

  var STEPS = ['Add your draft', 'Say who it’s for', 'Edit and check again'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $q = function(s){ return document.querySelector(s); };
  var spotted = null;

  function briefButton(key, val){
    return Array.prototype.find.call(document.querySelectorAll('#brief-top-panel button[data-v="' + val + '"]'),
      function(x){ return (x.getAttribute('onclick') || '').indexOf("setBrief('" + key + "'") !== -1; });
  }
  function pick(key, val){ var b = briefButton(key, val); if (b) setBrief(key, val, b); }
  function count(id){ var el = $q('#' + id + ' .stat-v'); return el ? el.textContent : ''; }
  function jargon(){ return (window._issues || []).findIndex(function(i){ return i.fixKind === 'jargon' && i.fix; }); }
  function jargonCard(){ var s = $q('#sug-' + jargon()); return s && s.closest('.issue'); }
  function fixedPara(){ return Array.prototype.find.call(editor.querySelectorAll('p'), function(p){ return /^Hypertension/.test(p.textContent); }); }

  // Brings the spotted piece into view inside whatever scrolls it, without moving the page sideways
  function reveal(el){
    for (var box = el.parentElement; box && box !== document.body; box = box.parentElement){
      var o = getComputedStyle(box).overflowY;
      if ((o === 'auto' || o === 'scroll') && box.scrollHeight > box.clientHeight + 1){
        var b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
        if (r.top < b.top || r.bottom > b.bottom) box.scrollTop += r.top - b.top - 16;
      }
    }
    var page = document.scrollingElement;
    if (page.scrollHeight > page.clientHeight + 1 && getComputedStyle(document.body).overflowY !== 'hidden'){
      var t = el.getBoundingClientRect(), room = innerHeight - bar.offsetHeight;
      if (t.top < 0 || t.bottom > room) window.scrollBy(0, t.top - 72);
    }
  }
  function spot(target){
    if (spotted) spotted.classList.remove('pd-spot');
    spotted = typeof target === 'function' ? target() : target ? $q(target) : null;
    if (spotted){ spotted.classList.add('pd-spot'); reveal(spotted); }
  }

  // Each action waits, then changes the Studio, writes the caption and rings the piece it is about
  var ACTIONS = [
    { s:0, wait:300,  say:'Start with a file, pasted text or a sample.', spot:'.ce-thumb' },
    { s:0, wait:2600, say:'This sample handout has some problems left in on purpose.', run:function(){ loadSample(); }, spot:'#canvas' },

    { s:1, wait:3600, say:'Next, say who it’s for.', run:function(){ setTopPanel('brief', true); }, spot:'#brief-top-btn' },
    { s:1, wait:1600, say:'The audience: patients.', run:function(){ pick('audience', 'patient'); }, spot:function(){ return briefButton('audience', 'patient'); } },
    { s:1, wait:1600, say:'The format: a handout.', run:function(){ pick('format', 'handout'); }, spot:function(){ return briefButton('format', 'handout'); } },
    { s:1, wait:1800, say:'The Brief picks the frameworks that fit. You can change them.', run:function(){ setTopPanel('brief', false); setTopPanel('fw', true); }, spot:'#fw-top-btn' },
    { s:1, wait:3800, say:'PRISM scores what it can measure. You rate the rest.', run:function(){ setTopPanel('fw', false); }, spot:'#rail-scroll' },

    { s:2, wait:3600, say:function(){ return 'Plain language finds ' + count('scan-err') + ' things to fix and ' + count('scan-warn') + ' to review.'; }, spot:'#mod-scan .scan-summary' },
    { s:2, wait:3200, say:'One is a medical term, with an everyday wording to consider.', spot:jargonCard },
    { s:2, wait:3600, say:'Apply it, or write your own. The draft is checked again.', run:function(){ var i = jargon(); if (i > -1) applyFix(i); }, spot:fixedPara },
    { s:2, wait:3600, say:'Every suggested change can also be applied at once, and undone in History.', spot:'#scan-fixall' },
    { s:2, wait:2400, say:function(){ return 'Checked again: ' + count('scan-err') + ' to fix and ' + count('scan-warn') + ' to review.'; }, run:function(){ applyAllFixes(); }, spot:'#mod-scan .scan-summary' },
    { s:2, wait:4200, say:'That’s the loop. Try it on your own draft.', spot:null, end:true }
  ];

  var bar = document.createElement('section');
  bar.className = 'pd-bar';
  bar.setAttribute('aria-label', 'Walkthrough');
  bar.innerHTML =
    '<div class="pd-row">' +
      '<div class="pd-steps" role="group" aria-label="Steps">' +
        STEPS.map(function(t, i){ return '<button type="button" class="btn btn-quiet" data-step="' + i + '" aria-pressed="false"><span class="pd-n">' + (i + 1) + '</span><span class="pd-t">' + t + '</span></button>'; }).join('') +
      '</div>' +
      '<div class="pd-controls">' +
        '<button type="button" class="btn btn-secondary" id="pd-play">Pause</button>' +
        '<a class="btn btn-primary" href="./?studio" target="_top">Try it yourself</a>' +
      '</div>' +
    '</div>' +
    '<p class="pd-say" id="pd-say" aria-live="polite"></p>';
  document.body.appendChild(bar);
  // Where the panels' column has its own scrollbar, the bar steps in by its width, so the right borders line up
  var stage = $q('#stage');
  if (stage) new ResizeObserver(function(){
    var w = stage.offsetWidth - stage.clientWidth;
    bar.style.marginRight = w ? 'calc(var(--pd-edge, 20px) + ' + w + 'px)' : '';
  }).observe(stage);

  var next = 0, timer = null, playing = false, ended = false;
  var playBtn = bar.querySelector('#pd-play');

  function label(){ playBtn.textContent = ended ? 'Replay' : playing ? 'Pause' : 'Play'; }
  function step(n){
    bar.querySelectorAll('[data-step]').forEach(function(b){
      var on = +b.dataset.step === n;
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', 'Step ' + (+b.dataset.step + 1) + ' of ' + STEPS.length + ': ' + STEPS[b.dataset.step]);
    });
  }
  function perform(a){
    if (a.run) a.run();
    step(a.s);
    $q('#pd-say').textContent = typeof a.say === 'function' ? a.say() : a.say;
    spot(a.spot);
    if (a.end){ ended = true; playing = false; label(); }
  }
  function schedule(){
    clearTimeout(timer);
    if (!playing || next >= ACTIONS.length) return;
    timer = setTimeout(function(){ perform(ACTIONS[next++]); schedule(); }, ACTIONS[next].wait);
  }
  function play(){ playing = true; label(); schedule(); }
  function pause(){ if (!playing) return; playing = false; clearTimeout(timer); label(); }
  function restart(n){
    var u = new URL(location.href);
    if (n) u.searchParams.set('step', n + 1); else u.searchParams.delete('step');
    location.replace(u.href);
  }
  // Runs everything before step n straight away, then shows the first line of that step
  function jump(n){
    var first = ACTIONS.findIndex(function(a){ return a.s === n; });
    if (first < next) return restart(n);          // going back starts the Studio clean
    pause();
    while (next <= first) perform(ACTIONS[next++]);
  }

  playBtn.addEventListener('click', function(){ if (ended) restart(0); else if (playing) pause(); else play(); });
  bar.querySelectorAll('[data-step]').forEach(function(b){
    b.addEventListener('click', function(){ var was = playing; jump(+b.dataset.step); if (was) play(); });
  });
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function(ev){
    document.addEventListener(ev, function(e){ if (e.isTrusted && !bar.contains(e.target)) pause(); }, { capture:true, passive:true });
  });

  var asked = +((location.search.match(/[?&]step=([23])\b/) || [])[1] || 1) - 1;
  perform(ACTIONS[next++]);
  if (asked) jump(asked);
  if (reduce) label(); else play();
})();
