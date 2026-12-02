/* Site menu: the burger button in the site bar. Shared by every page; no dependencies.
 *
 * Markup: <div class="site-menu" id="site-menu"> with <button id="site-menu-btn" aria-expanded="false" aria-controls="site-menu-pop">
 * and <div class="pop menu site-menu-pop" id="site-menu-pop" hidden> holding the items (a.btn / button.btn, .menu-sep between groups).
 * Choosing an item closes the menu; Escape and a click outside close it too. The first item takes focus when it opens.
 */
(function(){
  'use strict';
  var btn = document.getElementById('site-menu-btn'), pop = document.getElementById('site-menu-pop');
  if(!btn || !pop) return;
  function set(open){
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if(open){ var first = pop.querySelector('.btn:not([hidden])'); if(first) first.focus(); }
  }
  btn.addEventListener('click', function(e){ e.stopPropagation(); set(pop.hidden); });
  document.addEventListener('click', function(e){
    if(pop.hidden) return;
    if(!e.target.closest('#site-menu') || e.target.closest('#site-menu-pop .btn')) set(false);
  });
  document.addEventListener('keydown', function(e){
    if(pop.hidden) return;
    if(e.key === 'Escape'){ set(false); btn.focus(); return; }
    if(e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var items = Array.prototype.slice.call(pop.querySelectorAll('.btn:not([hidden])')), i = items.indexOf(document.activeElement);
    if(!items.length) return;
    e.preventDefault();
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  });
})();
