/* What's new: the list behind "What's new" in the Studio's site menu.
   Add a line at the TOP when a practical feature or a bug fix visitors would notice ships.
   For now: features people use and fixes to them only (not privacy, hosting, search, look and feel).
   area: the feature or section that got better (shown as the tag), e.g. 'Contrast scan', 'Plan storyboard'.
   text: one plain sentence for visitors; say what changed or what was fixed.
   Bump the ?v= on this file's script tag in index.html.   date: 'YYYY-MM-DD' (newest first) */
window.PRISM_UPDATES = [
  { date:'2026-12-03', area:'Guided help',       text:'When you pause, a small tip points to the next step, in both Evaluate a draft and Plan storyboard. Turn it and the What to do list on or off in the menu.' },
  { date:'2026-12-03', area:'Frameworks',        text:'The frameworks your Brief suggests are now listed first and already ticked. Clear selection is in the Filter and Sort menus.' },
  { date:'2026-12-02', area:'Plan storyboard',  text:'Plan an animation from a blank page: story, a full-page script, then sketch frames with a contrast check. Turn the step-by-step guide off to work straight on the storyboard sheet.' },
  { date:'2026-12-02', area:'Contrast scan',     text:'Every line of text in an image is checked, with a ready fix you can apply and download.' },
  { date:'2026-11-17', area:'Fixes',             text:'Applying a fix made of several words no longer joins it to the next word.' },
  { date:'2026-11-17', area:'Colour and contrast', text:'A contrast fix is painted onto your poster, and you can download the fixed copy.' }
];

/* Features that moved, shown above the updates as "Where things moved".
   what: the feature as people knew it · where: its new place (short). Remove a line once people have had time to find it. */
window.PRISM_MOVED = [
  { what:'Studio, Framework Compass, About', where:'Menu' },
  { what:'Clear all',                        where:'Menu' },
  { what:'Dark / Light mode',                where:'Menu' }
];
