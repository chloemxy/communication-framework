/* Dark mode toggle. Shared by every page; no dependencies.
 *
 * The site is dark by default (it does not follow the OS setting). One item in the site
 * menu (burger button) switches dark mode on and off; the choice is saved in localStorage 'pea.theme'.
 *
 * 1. Inline this snippet in <head> right after the two <meta> tags, BEFORE any stylesheet,
 *    so the first paint already has the chosen theme (no flash):
 *
 *    <script>(function(){var t;try{t=localStorage.getItem('pea.theme')}catch(e){}if(t!=='light')document.documentElement.setAttribute('data-theme','dark')})()</script>
 *
 *    Then design-system.css, and <script src="theme-switch.js" defer></script>.
 *
 * 2. Markup (in the site bar). Visible from the start, so an old cached copy of this file can't
 *    leave it hidden. In the site menu it is a plain item: the label names the mode it switches to.
 *
 *    <button type="button" class="btn btn-quiet theme-toggle" data-theme-toggle aria-pressed="false" title="Dark mode">
 *      <svg class="ts-ico" …aria-hidden="true" focusable="false">…</svg><span class="ts-lbl">Dark mode</span></button>   (the icon is optional)
 *
 * Switching adds .theme-switching to <html> for two frames, which turns transitions off
 * (design-system.css), so colours flip at once instead of cross-fading.
 */
(function(){
  'use strict';
  var KEY = 'pea.theme';
  var root = document.documentElement;

  function isDark(){ return root.getAttribute('data-theme') === 'dark'; }

  // The button names the mode it switches to: "Light" while dark, "Dark" while light (moon / sun icon)
  var ICON = function(n){ return '<use href="/icons.svg#' + n + '"/>'; };
  function sync(){
    var dark = isDark(), btns = document.querySelectorAll('[data-theme-toggle]');
    for(var i = 0; i < btns.length; i++){
      var b = btns[i], lbl = b.querySelector('.ts-lbl'), ico = b.querySelector('.ts-ico');
      b.hidden = false;
      b.removeAttribute('aria-pressed');
      b.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
      if(lbl) lbl.textContent = dark ? 'Light mode' : 'Dark mode';
      if(ico) ico.innerHTML = ICON(dark ? 'sun' : 'moon');
    }
  }

  // No cross-fade while the colours change: transitions off now, back on after the next paint
  var settleId = 0;
  function suppressTransitions(){
    root.classList.add('theme-switching');
    var id = ++settleId;
    var raf = window.requestAnimationFrame || function(f){ return setTimeout(f, 16); };
    raf(function(){ raf(function(){ if(id === settleId) root.classList.remove('theme-switching'); }); });
  }

  function apply(dark, save){
    if(dark !== isDark()) suppressTransitions();
    if(dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    if(save){
      try{ localStorage.setItem(KEY, dark ? 'dark' : 'light'); }catch(e){ /* storage blocked: the choice lasts for this page only */ }
    }
    sync();
  }

  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('[data-theme-toggle]') : null;
    if(!b) return;
    var next = !isDark();
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!document.startViewTransition || reduce){ apply(next, true); return; }
    // the new theme spreads out from the button in a circle
    var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--tx', x + 'px'); root.style.setProperty('--ty', y + 'px'); root.style.setProperty('--tr', far + 'px');
    root.classList.add('theme-reveal');
    var applied = false, once = function(){ if(!applied){ applied = true; apply(next, true); } };
    var vt = document.startViewTransition(once);
    if(vt.ready) vt.ready.catch(function(){});   // a skipped transition is fine: the theme still switches
    var done = function(){ root.classList.remove('theme-reveal'); };
    vt.finished.then(done, done);
    // backstop: a page that isn't painting never runs the transition; switch at once instead
    setTimeout(function(){ if(!applied){ try{ vt.skipTransition(); }catch(err){} once(); done(); } }, 150);
  });

  // Another tab or the other page changed the choice
  window.addEventListener('storage', function(e){ if(e.key === KEY || e.key === null) apply(e.newValue !== 'light', false); });

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
})();
