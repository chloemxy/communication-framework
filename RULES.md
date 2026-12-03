# PRISM site rules

All rules for the site and the talk, gathered from CLAUDE.md, the global CLAUDE.md and project memory (2026-12-02).

## Workflow

1. **Don't build until told.** Show options in chat first (mockups or screenshots with the change sketched in). Change code only after Chloe picks one and says build / go.
2. **Don't deploy or publish until Chloe says "push".**
3. **"Push" goes all the way to Production.** Commit, pull, push the branch, open a PR into `master` and merge it. Without "push", nothing goes to GitHub.
4. **Log every change in `HISTORY.md`.** Newest first: date, branch, what and why, where it's deployed.
5. **Review on localhost.** `.claude/launch.json` "studio" serves the checked-out branch at http://localhost:5173.
6. **Graph first, then source.** Use the code-review-graph tools to narrow scope, then read the source. The source wins when they disagree. An empty graph result does not mean "does not exist".

**Learn from repeat requests.** When the same kind of fix is asked for a second time, add a standing rule here (and in CLAUDE.md or project memory) without being asked, apply it to every similar spot, and say what was added.

## Layout and typography (site and talk)

7. **One left edge for text.** Cards, borders, icons and list numbers hang outside it, in the margin. Use a negative margin equal to the container padding, or `position:absolute; right:100%` for numbers and icons. Text never moves in.
   - Borders line up too: boxes stacked in one column share one border edge, text on the text edge.
   - The header follows the same edges: logo with the left titles, menu icon with the right-most arrow.
   - **Nothing runs into anything else.** Keep visible padding between text, icons, arrows and dividers (8px between a label and its arrow); use flex or grid, in chat mockups too.
   - After building, measure at 1440, 1100, 800 and 375px wide.
8. **Hang opening quote marks.** The first letters line up, not the quote marks. Use `hanging-punctuation: first` plus a negative text-indent of about .4em on lines that start with “. Check the highlight box still covers the quote.
9. **One type treatment per block.**
   - At most 4 treatments on any slide, source line included.
   - Serif headline, sans for everything else at one size; hierarchy from white versus grey only.
   - No uppercase tags, italic serif lines, mid-size serif subheads or bold.
   - Count the treatments before showing any slide.
   - **Site screens too: three text styles in a content area** (title 20/600, heading 16/600, body 16 grey).
     Buttons, tags, toolbars and status colours keep their component styles. No bold lead-ins, no smaller
     second caption, and cut a line before inventing a style for it.

## Talk and presentation pages

10. **Readable from the back row.**
    - Size type and media from the viewport, use the full width, slide-like layout with the title at the top.
    - Cut small print rather than shrink it.
    - Demo screenshots and clips need slide-size callouts (about 36px titles, 28px lines at 1920×1080), a zoom, or narration.
    - Rule of thumb: 1 inch of letter height per 10 feet of viewing distance.
11. **Titles never overlap the background illustration.** Keep art in the free space, pinned to an edge and sized by slide height. Check at 16:9 and at the wide preview window.
12. **Credit every video or generated animation** at the bottom of its slide.
    - Bottom left, one row, never wrapped, same fixed spot on every slide.
    - Left edge lines up with the slide's text edge (2.5 units in, 1.5 units up).
    - Name the source, link it, and say if it is AI-generated.
    - Exception: screen recordings of PRISM itself need no credit.
13. **Say "14 frameworks" everywhere** in captions, headlines and script lines. A screen recording may show "of 11". The Verification slides (32 reviewed, 9 cut) keep their own numbers.

## Content baselines

14. **Talk opening is Chloe's verbatim text** (saved 2026-11-19). Change only what she asks. "Under 20 hours" must match the Go fast slide.

## Pending notes (not built; show options first)

- **Demo focus:** upload and edit, with a privacy mention. Walkthrough chapters 1-3, ending on privacy. Check the current privacy wording on the site before quoting it.
- **Before/after slide:** one example before and after PRISM. Check what `presentation/img/ba-{cci,grade,plan}-{before,after}.jpg` show before assuming they fit.
