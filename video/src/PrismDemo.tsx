// The PRISM walkthrough for the Vision post: real Studio screenshots (public/demo, taken by
// scripts/demo-capture.mjs) with a moving camera, a spotlight, a cursor and on-screen text.
import { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import R from "./demo-shots.json";

const W = 1920, H = 860;                 // the screen area; the text band sits under it
const INK = "#15171d", YELLOW = "#f5cf4a", SOFT = "#d8dbe3";
const EASE = Easing.bezier(0.45, 0, 0.2, 1);
type Rect = number[];
type Move = [number, number, number, number, number?];   // start, scale, centre x, centre y, seconds

const r = (k: keyof typeof R) => R[k] as Rect;
const mid = (b: Rect) => [b[0] + b[2] / 2, b[1] + b[3] / 2];

// ── beats: start second, number, headline, line ──
const BEATS: [number, string, string, string][] = [
  [0, "1", "Will your patient understand it?", "PRISM checks health materials against published frameworks. Free and open source."],
  [7, "2", "Check a picture", "Posters and images: alt text, contrast and the words in the artwork."],
  [11, "2", "Or check words", "Handouts, pasted text and documents. We’ll follow this sample handout."],
  [15, "3", "Say who it’s for", "Pick an audience and a format. They set the targets."],
  [19, "3", "Follow the guide", "Guided help points to the next step: your suggested frameworks."],
  [24, "4", "Built on published evidence", "Sources include the CDC and AHRQ. Open any framework to read where it comes from."],
  [33, "5", "See every check in one view", "Scores for what can be measured. Checklists for your judgment."],
  [39, "6", "Click a sentence", "Plain language jumps to the matching suggestion."],
  [46, "7", "See why, then edit", "This one cites PEMAT-P item 4. Take the new wording, or make it your own."],
  [52, "7", "Apply, and undo any time", "Changed words turn green in your draft. Undo with Ctrl+Z or from History."],
  [57, "8", "See how easy it reads", "Reading ease and school grade, shown against a target for your reader."],
  [64, "9", "Add your own judgment", "Scan and mark each item. It’s optional: unrated items stay out of the score."],
  [71, "10", "Every change is kept", "Compare versions in History, and revert when you need to."],
  [77, "11", "Take it with you", "Copy the revised text, or download it to your own device."],
  [81, "12", "Private by design", "Your work is never uploaded. It stays in this browser."],
];
const END_AT = 85, TOTAL = 88;
export const PRISM_DEMO_FRAMES = TOTAL * 30;

// ── screen states: second, screenshot, crossfade seconds ──
const typing: [number, string, number][] = Array.from({ length: R.typeCount - 1 }, (_, i) =>
  [48.1 + i * 0.3, "type" + String(i + 1).padStart(2, "0"), 0]);
const SHOTS: [number, string, number][] = [
  [0, "empty", 0], [0.8, "about", 0.5], [7.3, "poster", 0.5], [11, "handout", 0.4],
  [15.8, "brief0", 0.25], [16.9, "brief1", 0.15], [17.9, "brief2", 0.15],
  [19.1, "picked", 0.35], [20.3, "guide", 0.3],
  [25, "frameworks", 0.35], [33.7, "cards", 0.35],
  [41.1, "clicked", 0.25], [47.4, "type00", 0.2], ...typing,
  [52.2, "applied", 0.25], [57, "settled", 0.5], [64.4, "checklist", 0.5], [69, "checked", 0.15],
  [71, "top", 0.4], [72.2, "history", 0.35], [77, "beforeExport", 0.35], [78.1, "export", 0.2],
  [81, "beforePrivate", 0.35], [82.1, "private", 0.2],
];

// ── camera: eases to each target; coordinates are the Studio's own (1600 × 880) ──
const CAMERA: Move[] = [
  [0, 0.977, 800, 440], [0.8, 1.11, 800, 440, 1], [2, 1.16, 800, 440, 5],
  [7, 0.977, 800, 440], [11, 1.2, 610, 440, 1.2],
  [15, 1.8, 440, 265], [19, 1.8, 1070, 250],
  [24.8, 1.45, 1190, 330], [28.5, 1.45, 1190, 440, 4],
  [33.2, 0.977, 800, 440, 1],
  [39, 1.3, 610, 500, 1], [43, 1.3, 820, 500, 1.2],
  [46, 1.8, 999, 505], [47.3, 1.55, 999, 540],
  [52.2, 1.5, 440, 570, 1],
  [57, 1.85, 1392, 320, 1], [59, 1.95, 1392, 320, 5],
  [64, 1.2, 1190, 400, 1], [67.2, 1.75, 1000, 470, 1.1],
  [71, 1.05, 800, 420, 0.8], [72.4, 1.25, 1200, 340, 1],
  [77, 1.6, 620, 250, 0.9], [78.4, 2.0, 560, 250, 1.4],
  [81, 1.4, 1250, 250, 0.9], [82.4, 1.8, 1300, 260, 1.3],
];

// ── spotlight: second, boxes to keep bright (none = no dimming) ──
const SPOT: [number, Rect[]][] = [
  [0, []], [8, [[20, 140, 772, 720]]], [15, []], [16, [[20, 73, 772, 314]]], [19, []],
  [20.5, [r("fwBtn"), r("nudge")]], [24.6, []], [26, [[808, 132, 772, 492]]], [33, []], [34.4, [[812, 130, 768, 730]]], [39, []],
  [39.9, [r("para")]], [41.4, [r("para"), r("card")]], [46, [r("card")]], [47.5, [r("cardEdit")]],
  [52, []], [52.8, [r("paraNew"), r("toast")]], [57, []], [57.9, [r("read")]], [64, []],
  [65, [[812, 57, 376, 690], r("checklists")]], [71, []], [72.8, [[1200, 2, 398, 560]]], [77, []],
  [78.3, [r("exportBtn"), r("exportMenu")]], [81, []], [82.3, [r("privBtn"), r("priv")]],
];

// ── cursor clicks: second of the click, point ──
const CLICKS: [number, number[]][] = [
  [15.7, mid(r("briefBtn")).map((v, i) => (i ? v : 400))], [16.8, mid(r("patients"))], [17.8, mid(r("handoutBtn"))],
  [24.9, [1520, 98]], [33.6, [1520, 98]], [41, r("sentencePt")], [47.3, [1000, 590]], [52.1, mid(r("apply"))],
  [68.9, mid(r("met"))], [72.1, mid(r("verBtn"))], [78, mid(r("exportBtn"))], [82, mid(r("privBtn"))],
];

const prog = (t: number, start: number, dur: number) =>
  interpolate(t, [start, start + Math.max(dur, 0.001)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

// A camera target as a transform that never shows past the edge of the screenshot
const place = (s: number, cx: number, cy: number) => {
  const fit = (c: number, full: number, img: number) => img <= full ? (full - img) / 2 : Math.min(0, Math.max(full - img, full / 2 - c * s));
  return { s, x: fit(cx, W, 1600 * s), y: fit(cy, H, 880 * s) };
};
const camera = (t: number) => CAMERA.reduce((cur, [at, s, cx, cy, dur = 0.9]) => {
  if (t < at) return cur;
  const to = place(s, cx, cy), p = prog(t, at, dur);
  return { s: mix(cur.s, to.s, p), x: mix(cur.x, to.x, p), y: mix(cur.y, to.y, p) };
}, place(CAMERA[0][1], CAMERA[0][2], CAMERA[0][3]));

const Spot = ({ boxes, s, opacity, id }: { boxes: Rect[]; s: number; opacity: number; id: string }) =>
  !boxes.length || opacity <= 0 ? null : (
    <svg width={1600} height={880} style={{ position: "absolute", inset: 0, opacity }}>
      <mask id={id}>
        <rect width={1600} height={880} fill="#fff" />
        {boxes.map((b, i) => <rect key={i} x={b[0]} y={b[1]} width={b[2]} height={b[3]} rx={8} fill="#000" />)}
      </mask>
      <rect width={1600} height={880} fill="rgba(16,18,24,.46)" mask={`url(#${id})`} />
      {boxes.map((b, i) => <rect key={i} x={b[0]} y={b[1]} width={b[2]} height={b[3]} rx={8} fill="none" stroke={YELLOW} strokeWidth={4 / s} />)}
    </svg>
  );

const Cursor = ({ t, cam }: { t: number; cam: { s: number; x: number; y: number } }) => {
  const i = CLICKS.findIndex(([at]) => t < at + 0.55);
  if (i < 0) return null;
  const [at, to] = CLICKS[i];
  if (t < at - 0.8) return null;
  const prev = CLICKS[i - 1];
  const from = prev && at - prev[0] < 2 ? prev[1] : [to[0] + 130, to[1] + 110];
  const p = prog(t, at - 0.75, 0.65);
  const x = cam.x + mix(from[0], to[0], p) * cam.s, y = cam.y + mix(from[1], to[1], p) * cam.s;
  const ring = prog(t, at, 0.45);
  const opacity = Math.min(prog(t, at - 0.8, 0.2), 1 - prog(t, at + 0.35, 0.2));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      {t >= at && <div style={{ position: "absolute", left: -44, top: -44, width: 88, height: 88, borderRadius: 44, border: `5px solid ${YELLOW}`,
        transform: `scale(${0.3 + ring * 0.9})`, opacity: 1 - ring }} />}
      <svg width={44} height={52} viewBox="0 0 22 26" style={{ position: "absolute", left: -3, top: -2, filter: "drop-shadow(0 3px 5px rgba(0,0,0,.35))",
        transform: `scale(${t >= at && t < at + 0.15 ? 0.88 : 1})` }}>
        <path d="M1.5 1 L1.5 20 L6.4 15.6 L9.8 23.6 L13.4 22 L10 14.3 L16.6 14.1 Z" fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Wordmark = ({ size }: { size: number }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.2, color: "#fff", display: "flex" }}>
    PR<span style={{ background: YELLOW, color: INK, padding: "0 .04em" }}>I</span>SM
  </div>
);

const useFont = () => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    const face = new FontFace("Public Sans", `url(${staticFile("demo/fonts/public-sans-normal-latin.woff2")})`, { weight: "100 900" });
    face.load().then((f) => { (document.fonts as any).add(f); continueRender(handle); });
  }, [handle]);
};

export const PrismDemo = () => {
  useFont();
  const t = useCurrentFrame() / useVideoConfig().fps;
  const cam = camera(t);
  const si = SHOTS.reduce((n, [at], i) => (t >= at ? i : n), 0);
  const [shotAt, shot, fade] = SHOTS[si];
  const shotIn = fade ? prog(t, shotAt, fade) : 1;
  const hi = SPOT.reduce((n, [at], i) => (t >= at ? i : n), 0);
  const spotIn = prog(t, SPOT[hi][0], 0.45);
  const bi = BEATS.reduce((n, [at], i) => (t >= at ? i : n), 0);
  const [beatAt, num, head, line] = BEATS[bi];
  const beatEnd = BEATS[bi + 1]?.[0] ?? TOTAL;
  const textIn = prog(t, beatAt + 0.1, 0.5), textOut = bi === BEATS.length - 1 ? 0 : prog(t, beatEnd - 0.25, 0.25);
  const end = prog(t, END_AT, 0.7);
  const full = { width: 1600, height: 880, position: "absolute" as const, inset: 0 };
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: "'Public Sans', sans-serif" }}>
      <div style={{ position: "relative", width: W, height: H, overflow: "hidden", background: "#d9dce2" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 880, transformOrigin: "0 0",
          transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` }}>
          {si > 0 && shotIn < 1 && <Img src={staticFile(`demo/${SHOTS[si - 1][1]}.png`)} style={full} />}
          <Img key={shot} src={staticFile(`demo/${shot}.png`)} style={{ ...full, opacity: shotIn }} />
          {hi > 0 && <Spot id="spot-out" boxes={SPOT[hi - 1][1]} s={cam.s} opacity={1 - spotIn} />}
          <Spot id="spot-in" boxes={SPOT[hi][1]} s={cam.s} opacity={spotIn} />
        </div>
        <Cursor t={t} cam={cam} />
      </div>
      {/* text band: headline and line on one left edge, the number hangs in the margin */}
      <div style={{ position: "relative", height: 220, opacity: textIn * (1 - textOut), transform: `translateY(${(1 - textIn) * 16}px)` }}>
        <div style={{ position: "absolute", right: 1824, top: 48, fontSize: 56, lineHeight: "68px", fontWeight: 700, color: YELLOW }}>{num}</div>
        <div style={{ position: "absolute", left: 120, top: 48 }}>
          <div style={{ fontSize: 56, lineHeight: "68px", fontWeight: 700, color: "#fff" }}>{head}</div>
          <div style={{ fontSize: 34, lineHeight: "48px", marginTop: 8, color: SOFT }}>{line}</div>
        </div>
      </div>
      {end > 0 && (
        <AbsoluteFill style={{ background: INK, opacity: end }}>
          <div style={{ position: "absolute", left: 120, top: 280 }}>
            <Wordmark size={96} />
            <div style={{ fontSize: 56, lineHeight: "68px", fontWeight: 700, color: "#fff", marginTop: 56 }}>Try it on your own draft</div>
            <div style={{ fontSize: 56, lineHeight: "68px", fontWeight: 700, color: YELLOW }}>prismcheck.org</div>
          </div>
          <div style={{ position: "absolute", left: 120, bottom: 72, fontSize: 34, lineHeight: "48px", color: SOFT }}>
            Created and designed by Chloe Ma, GoInvo. Content expert: Sonia Seto, Sonia Seto Studios.
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
