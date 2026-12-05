/* What's new: the list behind "What's new" in the Studio's site menu.
   Add a line at the TOP when a practical feature or a bug fix visitors would notice ships.
   For now: features people use and fixes to them only (not privacy, hosting, search, look and feel).
   area: the feature or section that got better (shown as the tag), e.g. 'Contrast scan', 'Plan storyboard'.
   text: one plain sentence for visitors; say what changed or what was fixed.
   Bump the ?v= on this file's script tag in index.html.   date: 'YYYY-MM-DD' (newest first) */
window.PRISM_UPDATES = [
  { date:'2026-12-05', area:'Editor',           text:'Drag the divider as wide as you like and your text stretches to fit; double-click it to reset.' },
  { date:'2026-12-05', area:'Editor',           text:'Make your document’s text larger or smaller with the new − and + buttons above it.' },
  { date:'2026-12-05', area:'Editor',           text:'Wide screens no longer leave big empty margins around your text; the score cards get the extra room.' },
  { date:'2026-12-04', area:'Frameworks',       text:'Fixed suggested framework rows shifting when ticked or unticked, and lined up each checkbox with its name.' },
  { date:'2026-12-04', area:'Score cards',      text:'Score cards now sit in two columns at most, and each column scrolls on its own.' },
  { date:'2026-12-04', area:'Frameworks',       text:'Fixed the CCI and PEMAT cards staying hidden after the Brief ticked them.' },
  { date:'2026-12-04', area:'Export',           text:'Fixed the Export menu being cut off so only “Copy text” showed.' },
  { date:'2026-12-04', area:'Plain language',   text:'Click highlighted or underlined text to jump to its finding, which stays selected while you edit the sentence.' },
  { date:'2026-12-04', area:'Framework checklists', text:'Fixed text showing above the pinned framework name while you scroll a checklist.' },
  { date:'2026-12-04', area:'Editor',           text:'The toolbar above the text is gone. Undo, redo and Allow Grammarly are now under the text.' },
  { date:'2026-12-04', area:'Editor',           text:'Type / on a new line for a menu of headings and lists, with the keyboard shortcuts for Mac and Windows.' },
  { date:'2026-12-04', area:'Editor',           text:'Type # and a space for a title, ## for a heading or ### for a subheading. These and the list shortcuts replace the Style menu and list buttons.' },
  { date:'2026-12-04', area:'Editor',           text:'Type 1. or * and a space to start a list, and use Ctrl or ⌘ with B or I for bold and italic.' },
  { date:'2026-12-04', area:'Score cards',      text:'Fixed reading scores breaking onto two lines, and two cards scrolling sideways.' },
  { date:'2026-12-03', area:'Walkthrough',       text:'Watch the Studio run through three steps on a sample handout: add ?demo=post to the address.' },
  { date:'2026-12-03', area:'Plan storyboard',  text:'Upload a script you already have (Word or text) and get one frame for each paragraph.' },
  { date:'2026-12-03', area:'Plan storyboard',  text:'Download a draft caption file from your script, and add what a frame shows into the narration in one click.' },
  { date:'2026-12-03', area:'Plan storyboard',  text:'Parts that PRISM doesn’t check now say so, so you know not to wait for feedback there.' },
  { date:'2026-12-03', area:'Plan storyboard',  text:'Story, Script and Sketch are now plain tabs you can open in any order.' },
  { date:'2026-12-03', area:'Plan storyboard',  text:'Add a picture to a frame to check its colour contrast and write its alt text. Untick the checks for a rough sketch.' },
  { date:'2026-12-03', area:'Guided help',       text:'When you pause, a small tip points to the next step, in both Evaluate a draft and Plan storyboard. Turn it and the What to do list on or off in the menu.' },
  { date:'2026-12-03', area:'Frameworks',        text:'The frameworks your Brief suggests are now listed first and already ticked. Clear selection is in the Filter and Sort menus.' },
  { date:'2026-12-02', area:'Plan storyboard',  text:'Plan an animation from a blank page: story, a full-page script, then sketch frames with a contrast check.' },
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
