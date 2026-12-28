import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-roots-of-p-of-p';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const HI = C.primary; // high root line: green
const LO = C.violet; // low root line: purple
const OK = C.green; // crossing dots
const BAD = C.red; // misses
const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- maths (same formulas as verify.py) ----------
// P(x) = x^2 + 4x + c = (x+2)^2 + c - 4; roots -2 +- t with t = sqrt(4-c); lowest value c-4 = -t^2.
const tOf = (c: number) => Math.sqrt(Math.max(0, 4 - c));
const fnC = (c: number) => (x: number) => (x + 2) ** 2 + c - 4;
/** x values where P(x) = k for P with constant c. */
const cross = (c: number, k: number): number[] => {
  const d = k - (c - 4);
  if (d < -1e-9) return [];
  if (d < 1e-9) return [-2];
  return [-2 - Math.sqrt(d), -2 + Math.sqrt(d)];
};

type Win = [number, number, number, number]; // x0, x1, y0, y1 (maths, y up)
type Box = [number, number, number, number]; // left, top, width, height (px)
type Mapper = (x: number, y: number) => Pt;
const mk = (b: Box, w: Win): Mapper => (x, y) => [b[0] + ((x - w[0]) / (w[1] - w[0])) * b[2], b[1] + b[3] - ((y - w[2]) / (w[3] - w[2])) * b[3]];
/** Window centred on (cx, cy) with equal units of u px on both axes. */
const winOf = (b: Box, cx: number, cy: number, u: number): Win => [cx - b[2] / u / 2, cx + b[2] / u / 2, cy - b[3] / u / 2, cy + b[3] / u / 2];

const MAIN_BOX: Box = [90, 130, 900, 690];
const MAIN_WIN = winOf(MAIN_BOX, -2, -1, 86);
const C2 = 2; // the generic drawn figure (never labelled)

/** A card with axes (y up) that clips what is drawn inside. */
const Pl: React.FC<{ id: string; box: Box; win: Win; opacity?: number; children: (P: Mapper) => React.ReactNode }> = ({ id, box, win, opacity = 1, children }) => {
  const P = mk(box, win);
  const [ax0, ay0] = P(win[0], 0);
  const [ax1] = P(win[1], 0);
  const [bx, by0] = P(0, win[2]);
  const [, by1] = P(0, win[3]);
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={id}>
          <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} />
        </clipPath>
      </defs>
      <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} fill={C.card} style={{ filter: 'drop-shadow(0 8px 24px rgba(30,40,80,0.08))' }} />
      <g clipPath={`url(#${id})`}>
        {win[2] < 0 && win[3] > 0 && <line x1={ax0} y1={ay0} x2={ax1} y2={ay0} stroke={C.muted} strokeWidth={3} />}
        {win[0] < 0 && win[1] > 0 && <line x1={bx} y1={by0} x2={bx} y2={by1} stroke={C.muted} strokeWidth={3} />}
        {children(P)}
      </g>
    </g>
  );
};

const Curve: React.FC<{ fn: (x: number) => number; P: Mapper; win: Win; progress?: number; color?: string; width?: number }> = ({ fn, P, win, progress = 1, color = C.ink, width = 8 }) => {
  if (progress <= 0) return null;
  const N = 110;
  const d = range(N + 1)
    .map((i) => {
      const x = win[0] + ((win[1] - win[0]) * i) / N;
      const [px, py] = P(x, fn(x));
      return `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />;
};

const HLine: React.FC<{ P: Mapper; win: Win; y: number; color: string; opacity?: number; progress?: number; dash?: boolean; width?: number }> = ({ P, win, y, color, opacity = 1, progress = 1, dash = true, width = 7 }) => {
  if (opacity <= 0 || progress <= 0) return null;
  const [x0, py] = P(win[0], y);
  const [x1] = P(win[1], y);
  return <line x1={x0} y1={py} x2={x0 + (x1 - x0) * progress} y2={py} stroke={color} strokeWidth={width} strokeDasharray={dash ? '22 14' : undefined} opacity={opacity} />;
};

const Dot: React.FC<{ p: Pt; color: string; s?: number; r?: number; ring?: boolean }> = ({ p, color, s = 1, r = 15, ring }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={ring ? 'none' : color} stroke={ring ? color : C.card} strokeWidth={ring ? 6 : 4} />;

const Lbl: React.FC<{ p: Pt; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ p, color = C.ink, size = 48, anchor = 'middle', opacity = 1, children }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, size)} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {children}
    </text>
  );

const Cross: React.FC<{ p: Pt; opacity: number; size?: number }> = ({ p, opacity, size = 44 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={BAD} strokeWidth={12} strokeLinecap="round">
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

// ---------- text on the panel ----------
const PX = 1050; // right panel left edge
const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string; box?: string; w?: number }> = ({ y, tex, start, end, x = PX, size = 58, color = C.ink, box, w }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', width: w, transform: s.transform, opacity: o, ...(box && { border: `6px solid ${box}`, borderRadius: 20, padding: '4px 22px', marginLeft: -28 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
type Part = [string | React.ReactNode, number];
const Parts: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; box?: string }> = ({ x = PX, y, parts, size = 58, color = C.ink, end = INF, box }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'baseline', opacity: 1 - ease(f, end - 8, 8), ...(box && { border: `6px solid ${box}`, borderRadius: 20, padding: '4px 22px', marginLeft: -28 }) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={i ? t.replace(/^(?=[=+-])/, '{}') : t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; card?: boolean }> = ({ x, y, w = 800, start, end, color = C.ink, size = 50, children, card }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: Math.max(48, size), fontWeight: 800, lineHeight: 1.25, color, transform: s.transform, opacity: o, ...(card && { background: C.card, borderRadius: 26, padding: '22px 30px', boxSizing: 'border-box', boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }) }}>
      {children}
    </div>
  );
};

/** The question text in a white card (used by question / asked / try). */
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children?: React.ReactNode }> = ({ x, y, w, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

const CHOICE_TEX = ['0', '1', '2', '3', '4'];
const Chips: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICE_TEX.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 4, 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={60} />
        </div>
      ))}
    </div>
  );
};

const QT = <Tex tex="P(x)=x^2+4x+c" size={56} />;
const QEQ = <Tex tex="P(P(x))=0" size={56} />;

// ---------- the figure, driven by c ----------
type FigP = {
  c: number; box?: Box; win?: Win; id?: string; curve?: number; vtx?: number; vtxTxt?: string; vtxOp?: number;
  hi?: number; lo?: number; rootDots?: number; rootTxt?: [string, string]; rootOp?: number; hiDots?: number; loDots?: number;
  lineTxt?: [string, string]; lineOp?: number; thick?: boolean; ur?: number; r?: number; extra?: (P: Mapper) => React.ReactNode; wd?: number;
};
const Fig: React.FC<FigP> = ({ c, box = MAIN_BOX, win = MAIN_WIN, id = 'main', curve = 1, vtx = 0, vtxTxt, vtxOp = 0, hi = 0, lo = 0, rootDots = 0, rootTxt, rootOp = 0, hiDots = 0, loDots = 0, lineTxt, lineOp = 0, thick, r = 15, extra, wd = 7 }) => {
  const t = tOf(c);
  const hk = -2 + t;
  const lk = -2 - t;
  const lw = thick ? wd + 4 : wd;
  return (
    <Stage>
      <Pl id={id} box={box} win={win}>
        {(P) => (
          <>
            <HLine P={P} win={win} y={hk} color={HI} progress={hi} width={lw} />
            <HLine P={P} win={win} y={lk} color={LO} progress={lo} width={wd} />
            <Curve fn={fnC(c)} P={P} win={win} progress={curve} width={wd + 1} />
            <Dot p={P(hk, 0)} color={HI} s={rootDots} r={r} />
            <Dot p={P(lk, 0)} color={LO} s={rootDots} r={r} />
            {rootTxt && (
              <>
                <Lbl p={[P(hk, 0)[0] + 62, P(hk, 0)[1] + 50]} color={HI} opacity={rootOp} anchor="start">{rootTxt[0]}</Lbl>
                <Lbl p={[P(lk, 0)[0] - 20, P(lk, 0)[1] + 50]} color={LO} opacity={rootOp} anchor="end">{rootTxt[1]}</Lbl>
              </>
            )}
            <Dot p={P(-2, c - 4)} color={C.ink} s={vtx} r={r + 8} />
            {cross(c, hk).map((x, i) => <Dot key={`h${i}`} p={P(x, hk)} color={OK} s={hiDots} r={r} />)}
            {cross(c, lk).map((x, i) => <Dot key={`l${i}`} p={P(x, lk)} color={OK} s={loDots} r={r} />)}
            {lineTxt && (
              <>
                <Lbl p={[P(win[1] - 0.15, 0)[0], P(0, hk)[1] + 40]} color={HI} anchor="end" opacity={lineOp}>{lineTxt[0]}</Lbl>
                <Lbl p={[P(win[1] - 0.15, 0)[0], P(0, lk)[1] - 34]} color={LO} anchor="end" opacity={lineOp}>{lineTxt[1]}</Lbl>
              </>
            )}
            {vtxTxt && <Lbl p={[P(-2, 0)[0] + 28, P(0, c - 4)[1] + 62]} anchor="start" opacity={vtxOp}>{vtxTxt}</Lbl>}
            {extra?.(P)}
          </>
        )}
      </Pl>
    </Stage>
  );
};

/** The recurring result panel under a graph: shows a row of parts. */
const AnswerChip: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 190, top: y - 85, width: 380, height: 170, borderRadius: 85, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          1 · B
        </div>
      )}
    </>
  );
};

const Dial: React.FC<{ x: number; y: number; c: number; r?: number }> = ({ x, y, c, r = 70 }) => (
  <Stage>
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={C.card} stroke={C.line} strokeWidth={10} />
      <g transform={`rotate(${-120 + ((c + 3) / 7) * 240})`}>
        <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={C.violet} strokeWidth={12} strokeLinecap="round" />
      </g>
      <circle r={11} fill={C.violet} />
      <text x={r + 36} y={4} textAnchor="start" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={C.violet}>c</text>
    </g>
  </Stage>
);

// ---------- scenes ----------

// intro: two flat lines, each crossing the parabola twice (pairs); "exactly 3 solutions?"
const IBOX: Box = [60, 130, 900, 690];
const IWIN = winOf(IBOX, -2, -2, 86);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = wf(scene, 0, 'usually');
  const p2 = wf(scene, 0, 'pairs', -10);
  const e = wf(scene, 1, 'exactly');
  const th = wf(scene, 1, 'three');
  return (
    <>
      <Fig c={-1} box={IBOX} win={IWIN} id="intro" curve={ease(f, 0, 16)} hi={ease(f, p1 - 14, 12)} lo={ease(f, p2 - 14, 12)} hiDots={pop(f, p1, 30)} loDots={pop(f, p2, 30)} />
      <div style={{ position: 'absolute', left: 1010, top: 220, whiteSpace: 'nowrap', ...fadeUp(f, 0) }}><Tex tex="P(P(x))=0" size={120} /></div>
      <div style={{ position: 'absolute', left: 1010, top: 470, width: 800, height: 230, boxSizing: 'border-box', background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.violet, border: `8px solid ${C.violet}`, opacity: ease(f, e, 10), whiteSpace: 'nowrap' }}>
        exactly&nbsp;<span style={{ opacity: ease(f, th, 6) }}>3</span><span style={{ opacity: ease(f, th, 6) === 0 ? 0 : 1 }}>&nbsp;</span>solutions?
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={110} y={130} w={1700} size={54}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          Let <Mark on={wf(scene, 0, 'p')}><Tex tex="P(x)=x^2+4x+c" size={60} /></Mark>, where <Mark on={wf(scene, 0, 'where')}>c is a real number</Mark>.
        </div>
        <div>
          For <Mark on={wf(scene, 1, 'how')}>how many values of c</Mark> does <Mark on={wf(scene, 1, 'the', 0, 0)}><Tex tex="P(P(x))=0" size={58} /></Mark>
          {' '}have <Mark on={wf(scene, 2, 'exactly')}>exactly three different real solutions</Mark>?
        </div>
      </QCard>
      <Chips x={585} y={540} start={6} />
      <div style={{ position: 'absolute', left: 760, top: 700, textAlign: 'center', ...fadeUp(f, at(scene, 4)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 72, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
    </>
  );
};

// asked / try cards: question card + choices on the left
const AWIN = (b: Box) => winOf(b, -2, -1, 50);
const ABOX: Box = [1110, 130, 730, 500];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const keys: [number, number][] = [
    [0, 1], [wf(scene, 0, 'dial'), 1], [wf(scene, 0, 'each'), -1], [wf(scene, 0, 'setting', 20), 2.5], [wf(scene, 0, 'parabola', 10), -2], [wf(scene, 0, 'new', 10, 1), 1.5],
  ];
  const cc = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), clamp);
  const w = AWIN(ABOX);
  return (
    <>
      <QCard x={60} y={130} w={1010} size={48}>
        <div>{QT}</div>
        <div>
          For <Mark on={wf(scene, 1, 'how')}>how many values of c</Mark> does {QEQ} have <Mark on={wf(scene, 1, 'exactly')}>exactly three</Mark> different real solutions?
        </div>
      </QCard>
      <Chips x={60} y={640} start={0} />
      <Stage>
        <Pl id="asked" box={ABOX} win={w}>
          {(P) => <Curve fn={fnC(cc)} P={P} win={w} progress={ease(f, 0, 16)} />}
        </Pl>
      </Stage>
      <Dial x={1420} y={740} c={cc} />
    </>
  );
};

const Try: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard x={60} y={130} w={1010} size={48}>
        <div>{QT}</div>
        <div>For how many values of c does {QEQ} have exactly three different real solutions?</div>
      </QCard>
      <Chips x={60} y={640} start={0} />
      <Countdown scene={scene} seconds={5} x={1450} y={480} tick={TICK} />
    </>
  );
};

const Outside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const i1 = wf(scene, 1, 'something');
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 230, width: 880, height: 470, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }} />
      <div style={{ position: 'absolute', left: 130, top: 340, whiteSpace: 'nowrap', ...fadeUp(f, 8) }}>
        <Tex tex="\textcolor{#7b61ff}{P}\Big(\underbrace{P(x)}_{\text{inside}}\Big)=0" size={96} />
      </div>
      <Note x={130} y={730} w={800} start={wf(scene, 0, 'outside')} color={C.violet} size={52}>outside first, then inside</Note>
      <Eq y={170} tex="P(\text{something})=0" start={i1} />
      <Eq y={290} tex="\Downarrow" start={wf(scene, 1, 'only')} size={60} color={C.muted} />
      <Eq y={400} tex="\text{something is a root of } P" start={wf(scene, 1, 'that')} color={C.violet} />
      <Eq y={580} tex="P(x)=\text{a root of } P" start={wf(scene, 1, 'so')} box={C.primary} />
    </>
  );
};

// sol1-lines: sweeping flat line y = k across the generic parabola
const Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.1);
  const VK = C2 - 4;
  const tT = wf(scene, 2, 'touching');
  const bT = wf(scene, 2, 'below');
  const keys: [number, number][] = [[l1, 2.9], [l1 + 30, 1], [tT - 12, 1], [tT + 8, VK], [bT - 12, VK], [bT + 10, -4.2]];
  const k = interpolate(f, keys.map((a) => a[0]), keys.map((a) => a[1]), clamp);
  const on = ease(f, l1, 8);
  const n = cross(C2, k).length;
  const nShow = f >= wf(scene, 2, 'above') ? 1 : 0;
  return (
    <>
      <Fig
        c={C2} curve={ease(f, 2, 20)} vtx={pop(f, wf(scene, 2, 'lowest'), 30)}
        extra={(P) => (
          <>
            <HLine P={P} win={MAIN_WIN} y={k} color={C.amber} opacity={on} />
            {cross(C2, k).map((x, i) => <Dot key={i} p={P(x, k)} color={n === 1 ? C.amber : OK} s={on} />)}
            <Lbl p={[P(MAIN_WIN[0] + 0.15, 0)[0], P(0, k)[1] - 34]} color={C.amber} anchor="start" opacity={on}>y = k</Lbl>
          </>
        )}
      />
      <Eq y={150} tex="P(x)=k" start={at(scene, 0, 0.5)} />
      <div style={{ position: 'absolute', left: PX + 600, top: 120, fontSize: 130, fontWeight: 900, color: n === 0 ? BAD : n === 1 ? C.amber : OK, opacity: nShow * on }}>{n}</div>
      <Note x={PX} y={300} w={820} start={wf(scene, 2, 'above')} color={OK}>above the lowest point: 2</Note>
      <Note x={PX} y={400} w={820} start={tT} color={C.amber}>touching it: 1</Note>
      <Note x={PX} y={500} w={820} start={bT} color={BAD}>below it: 0</Note>
    </>
  );
};

// sol1-three: two root lines; low touches, high crosses
const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3);
  const cc = interpolate(f, [l3, l3 + 26], [C2, 0], clamp);
  const lift = ease(f, wf(scene, 0, 'draw'), 18);
  const hkOf = (c: number) => -2 + tOf(c);
  const lkOf = (c: number) => -2 - tOf(c);
  const mini: Box = [PX, 420, 560, 400];
  const mw = winOf(mini, -2, -2, 56);
  const gone = wf(scene, 3, 'point');
  const l2 = at(scene, 2);
  return (
    <>
      <Fig
        c={cc} id="three" curve={1} vtx={ease(f, wf(scene, 3, 'touch'), 6)}
        thick
        hi={f < wf(scene, 0, 'draw') ? 0 : ease(f, wf(scene, 0, 'flat'), 20)} lo={f < wf(scene, 0, 'draw') ? 0 : ease(f, wf(scene, 0, 'flat', 10), 20)}
        lineTxt={['high line', 'low line']} lineOp={ease(f, wf(scene, 0, 'high'), 10)}
        hiDots={pop(f, wf(scene, 3, 'crosses'), 30)} loDots={pop(f, wf(scene, 3, 'touch'), 30)}
        rootDots={f < wf(scene, 0, 'draw') ? ease(f, wf(scene, 0, 'roots'), 8) : 0}
        extra={(P) => (
          f >= wf(scene, 0, 'draw') && f < wf(scene, 0, 'flat', 20) ? (
            <>
              <Dot p={P(hkOf(cc), hkOf(cc) * lift)} color={HI} />
              <Dot p={P(lkOf(cc), lkOf(cc) * lift)} color={LO} />
            </>
          ) : null
        )}
      />
      <Note x={PX} y={130} w={830} start={wf(scene, 0, 'and')} color={C.muted} size={48}>different heights, so no shared x</Note>
      <Parts y={230} parts={[['\\text{each line: }', wf(scene, 1, 'each')], ['2', wf(scene, 1, 'two')], [',\\ 1', wf(scene, 1, 'one')], [',\\ 0', wf(scene, 1, 'zero')]]} end={l2} />
      <Parts y={310} parts={[['3', wf(scene, 1, 'three')], ['=2', wf(scene, 1, 'two', 0, 1)], ['+1', wf(scene, 1, 'one', 0, 1)]]} end={wf(scene, 3, 'crosses')} size={72} />
      {/* L2: if the high line only touched (a sketch, not our parabola) */}
      <Stage>
        <Pl id="mini" box={mini} win={mw} opacity={ease(f, l2, 10) * fadeTo(f, gone, 0, 10)}>
          {(P) => (
            <>
              <HLine P={P} win={mw} y={-1} color={HI} progress={ease(f, wf(scene, 2, 'high'), 14)} width={6} />
              <HLine P={P} win={mw} y={-3} color={LO} progress={ease(f, wf(scene, 2, 'low'), 14)} width={6} />
              <Curve fn={fnC(3)} P={P} win={mw} progress={ease(f, l2, 14)} width={7} />
              <Dot p={P(-2, -1)} color={OK} r={13} s={pop(f, wf(scene, 2, 'touched'), 30)} />
              <Cross p={P(0.3, -3)} opacity={ease(f, wf(scene, 2, 'miss'), 8)} size={44} />
            </>
          )}
        </Pl>
      </Stage>
      <Parts x={PX + 600} y={540} parts={[['1', wf(scene, 2, 'touched')], ['+0', wf(scene, 2, 'miss')]]} end={gone + 8} size={64} color={BAD} />
      <Parts y={200} parts={[['2+1=3', wf(scene, 3, 'twice')]]} size={92} box={C.green} />
    </>
  );
};

const Lowest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const VK = C2 - 4;
  return (
    <>
      <Fig
        c={C2} curve={1} vtx={ease(f, wf(scene, 1, 'lowest'), 8)} vtxTxt="c − 4" vtxOp={ease(f, wf(scene, 1, 'c'), 10)}
        extra={(P) => <HLine P={P} win={MAIN_WIN} y={VK} color={C.amber} progress={ease(f, wf(scene, 2, 'touches'), 18)} width={6} />}
      />
      <Parts y={125} parts={[['x^2+4x+c', wf(scene, 0, 'complete')]]} size={58} />
      <Parts y={220} parts={[['=(x+2)^2', wf(scene, 0, 'x')], ['+c-4', wf(scene, 0, 'c')]]} size={58} />
      <Eq y={330} tex="(x+2)^2\ge 0" start={wf(scene, 1, 'square')} color={C.violet} />
      <Parts y={440} parts={[['\\text{lowest value}', wf(scene, 1, 'lowest')], ['=c-4', wf(scene, 1, 'c')]]} />
      <Eq y={550} tex="c-4\text{ is a root of } P" start={wf(scene, 2, 'c')} color={C.amber} />
      <Eq y={675} tex="P(c-4)=0" start={wf(scene, 2, 'so', 0, 1)} size={72} box={C.green} />
    </>
  );
};

const SBOX: Box = [60, 130, 760, 690];
const SWIN = winOf(SBOX, -2, -1, 86);
const SX = 870;
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const VK = C2 - 4;
  const l2 = at(scene, 2);
  const simp = wf(scene, 1, 'to');
  return (
    <>
      <Fig c={C2} id="solve" box={SBOX} win={SWIN} curve={1} vtx={1} vtxTxt="c − 4" vtxOp={1} extra={(P) => <HLine P={P} win={SWIN} y={VK} color={C.amber} width={6} />} />
      <Parts x={SX} y={140} parts={[['(c-4)^2', wf(scene, 0, 'c')], ['+4(c-4)', wf(scene, 0, 'plus')], ['+c=0', wf(scene, 0, 'plus', 0, 1)]]} end={l2} size={56} />
      <Eq x={SX} y={250} tex="c^2-8c+16+4c-16+c=0" start={at(scene, 1, 0.02)} end={simp} size={56} />
      <Eq x={SX} y={250} tex="c^2-8c+\cancel{16}+4c-\cancel{16}+c=0" start={simp} end={l2} size={56} />
      <Eq x={SX} y={370} tex="c^2-3c=0" start={wf(scene, 1, 'it', 40)} end={l2} size={58} />
      <Eq x={SX} y={480} tex="c(c-3)=0" start={wf(scene, 1, 'times')} end={l2} size={64} />
      <Parts x={SX} y={600} parts={[['c=0', wf(scene, 1, 'zero')], ['\\text{ or }', wf(scene, 1, 'or')], ['c=3', wf(scene, 1, 'three', 0, 1)]]} size={64} box={C.green} />
      <Note x={SX} y={140} w={830} start={l2} color={C.amber} size={52} card>Not done yet!<br />Is it the LOW line?</Note>
      <div style={{ position: 'absolute', left: SX, top: 360, width: 380, height: 160, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 2, 'test'), 10) }}>
        <Tex tex="c=0:\ ?" size={64} color={C.ink} />
      </div>
      <div style={{ position: 'absolute', left: SX + 420, top: 360, width: 380, height: 160, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 2, 'values'), 10) }}>
        <Tex tex="c=3:\ ?" size={64} color={C.ink} />
      </div>
    </>
  );
};

// a small graph card: P(x) with constant c, parts appear by frame (0 = shown)
const GBOX_L: Box = [60, 150, 860, 460];
const GBOX_R: Box = [1000, 150, 860, 460];
type GT = { curve?: number; roots?: number; rootLbl?: number; vtx?: number; vtxLbl?: number; hi?: number; lo?: number; hiDots?: number; loDots?: number; op?: number };
const GCard: React.FC<{ id: string; box: Box; c: number; t: GT; rootTxt: [string, string]; vtxTxt: string; hiTouch?: boolean; opacity?: number }> = ({ id, box, c, t, rootTxt, vtxTxt, opacity = 1 }) => {
  const w = winOf(box, -2, -1.5, 56);
  const tt = tOf(c);
  const hk = -2 + tt;
  const lk = -2 - tt;
  return (
    <Stage>
      <Pl id={id} box={box} win={w} opacity={opacity}>
        {(P) => (
          <>
            <HLine P={P} win={w} y={hk} color={HI} progress={t.hi ?? 0} width={9} />
            <HLine P={P} win={w} y={lk} color={LO} progress={t.lo ?? 0} width={7} />
            <Curve fn={fnC(c)} P={P} win={w} progress={t.curve ?? 1} width={8} />
            <Dot p={P(hk, 0)} color={HI} s={t.roots ?? 0} r={14} />
            <Dot p={P(lk, 0)} color={LO} s={t.roots ?? 0} r={14} />
            <Lbl p={[P(hk, 0)[0] + (hk < 0 ? 72 : 40), P(hk, 0)[1] - 46]} color={HI} opacity={t.rootLbl ?? 0} anchor="start">{rootTxt[0]}</Lbl>
            <Lbl p={[P(lk, 0)[0] - 40, P(lk, 0)[1] - 46]} color={LO} opacity={t.rootLbl ?? 0} anchor="end">{rootTxt[1]}</Lbl>
            <Dot p={P(-2, c - 4)} color={C.ink} s={t.vtx ?? 0} r={22} />
            {cross(c, hk).map((x, i) => <Dot key={`h${i}`} p={P(x, hk)} color={OK} s={t.hiDots ?? 0} r={14} />)}
            {cross(c, lk).map((x, i) => <Dot key={`l${i}`} p={P(x, lk)} color={OK} s={t.loDots ?? 0} r={14} />)}
            <Lbl p={[P(-2, 0)[0] + 28, P(0, c - 4)[1] + 56]} anchor="start" opacity={t.vtxLbl ?? 0}>{vtxTxt}</Lbl>
          </>
        )}
      </Pl>
    </Stage>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc = (s: number) => pop(f, s, 30);
  const e = (s: number) => ease(f, s, 10);
  return (
    <>
      <GCard
        id="tl" box={GBOX_L} c={0} rootTxt={['0', '−4']} vtxTxt="−4"
        t={{
          curve: ease(f, wf(scene, 0, 'first'), 20), roots: sc(wf(scene, 0, 'roots')), rootLbl: e(wf(scene, 0, 'zero', 0, 1)), vtx: sc(wf(scene, 0, 'lowest')), vtxLbl: e(wf(scene, 0, 'four', 0, 1)),
          lo: ease(f, wf(scene, 1, 'low'), 16), hi: ease(f, wf(scene, 1, 'high'), 16), loDots: sc(wf(scene, 1, 'touches')), hiDots: sc(wf(scene, 1, 'crosses')),
        }}
      />
      <Parts x={90} y={640} parts={[['c=0\\!:\\ \\ P(x)=x^2+4x', wf(scene, 0, 'c')]]} size={58} />
      <Parts x={90} y={730} parts={[['2+1', wf(scene, 1, 'twice')], ['=3', wf(scene, 1, 'three')]]} size={72} color={C.green} />
      <Stage><Lbl p={[800, 780]} color={OK} size={90} opacity={e(wf(scene, 1, 'solutions'))}>✓</Lbl></Stage>
      <GCard
        id="tr" box={GBOX_R} c={3} rootTxt={['−1', '−3']} vtxTxt="−1" opacity={e(at(scene, 2))}
        t={{
          curve: ease(f, wf(scene, 2, 'next'), 20), roots: sc(wf(scene, 2, 'roots')), rootLbl: e(wf(scene, 2, 'one')), vtx: sc(wf(scene, 2, 'lowest')), vtxLbl: e(wf(scene, 2, 'one', 0, 1)),
          hi: ease(f, wf(scene, 3, 'high'), 16), lo: ease(f, wf(scene, 3, 'low'), 16), hiDots: sc(wf(scene, 3, 'touches')),
        }}
      />
      <Parts x={1000} y={640} parts={[['c=3\\!:\\ \\ P(x)=x^2+4x+3', wf(scene, 2, 'c')]]} size={58} />
      <Parts x={1000} y={730} parts={[['1+0', wf(scene, 3, 'misses')], ['=1', wf(scene, 3, 'one')]]} size={72} color={BAD} />
      <Stage><Cross p={[1790, 790]} opacity={e(wf(scene, 3, 'solution'))} size={64} /></Stage>
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, wf(scene, 0, 'only'), 0, 14);
  const end = lineEnd(scene, 0);
  return (
    <>
      <GCard id="al" box={GBOX_L} c={0} rootTxt={['0', '−4']} vtxTxt="−4" t={{ roots: 1, rootLbl: 1, vtx: 1, vtxLbl: 1, hi: 1, lo: 1, hiDots: 1, loDots: 1 }} />
      <GCard id="ar" box={GBOX_R} c={3} rootTxt={['−1', '−3']} vtxTxt="−1" opacity={out} t={{ roots: 1, rootLbl: 1, vtx: 1, vtxLbl: 1, hi: 1, lo: 1, hiDots: 1 }} />
      <Parts x={1000} y={200} parts={[['c=0', wf(scene, 0, 'zero')], ['\\text{ works}', wf(scene, 0, 'works')]]} end={INF} size={72} color={C.green} />
      <Parts x={1000} y={330} parts={[['1', wf(scene, 0, 'one')], ['\\text{ value of } c', wf(scene, 0, 'value')]]} size={72} />
      <AnswerChip x={1440} y={640} start={end} />
      <Confetti x={1440} y={620} start={end + 4} seed={5} />
    </>
  );
};

// sol2-name
const Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lowT = wf(scene, 0, 'low');
  const lowDot = wf(scene, 0, 'one');
  return (
    <>
      <Fig
        c={C2} id="name" curve={1} rootDots={pop(f, wf(scene, 0, 'roots'), 30)} vtx={ease(f, wf(scene, 1, 'lowest'), 8)}
        vtxTxt="c − 4" vtxOp={ease(f, wf(scene, 1, 'c'), 10)}
        rootTxt={['−2 + t', '−2 − t']} rootOp={ease(f, wf(scene, 3, 'plus'), 10)}
        extra={(P) => {
          const lk = -2 - tOf(C2);
          const pulse = 1 + 0.35 * Math.sin(Math.max(0, f - lowT) / 4) * (f >= lowT && f < lowDot + 50 ? 1 : 0);
          return f >= lowT && f < lowDot + 50 ? <Dot p={P(lk, 0)} color={LO} ring s={pulse * 1.6} r={20} /> : null;
        }}
      />
      <Note x={PX} y={130} w={800} start={wf(scene, 0, 'aim')} end={at(scene, 1)} color={C.violet} size={56}>aim at the LOW root</Note>
      <Parts y={130} parts={[['c-4<0', wf(scene, 1, 'negative')]]} />
      <Parts y={240} parts={[['t=\\sqrt{4-c}', wf(scene, 2, 'write')]]} color={C.violet} />
      <Eq y={350} tex="t^2=4-c" start={wf(scene, 2, 'then')} />
      <Parts y={460} parts={[['c-4', wf(scene, 2, 'c', 0, 1)], ['=-t^2', wf(scene, 2, 'minus', 0, 1)]]} />
      <Eq y={570} tex="t>0" start={wf(scene, 3, 'positive')} color={C.violet} />
      <Eq y={680} tex="(x+2)^2=t^2" start={wf(scene, 3, 'roots')} />
    </>
  );
};

const Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cc = interpolate(f, [wf(scene, 3, 'two'), wf(scene, 3, 'two', 28)], [C2, 0], clamp);
  const lk = (c: number) => -2 - tOf(c);
  const e = (s: number) => ease(f, s, 10);
  return (
    <>
      <Fig
        c={cc} id="solve2" curve={1} vtx={1} lo={ease(f, wf(scene, 0, 'low'), 14)} rootDots={1}
        extra={(P) => {
          const x = P(-2, 0)[0] + 70;
          const ya = P(0, cc - 4)[1];
          const yb = P(0, lk(cc))[1];
          return (
            <g opacity={e(wf(scene, 0, 'must')) * (cc > 0.01 ? 1 : 0)}>
              <line x1={x} y1={ya} x2={x} y2={yb} stroke={BAD} strokeWidth={8} strokeLinecap="round" />
              <Lbl p={[x + 24, (ya + yb) / 2]} color={BAD} anchor="start">gap</Lbl>
            </g>
          );
        }}
      />
      <Parts y={140} parts={[['-2-t', wf(scene, 0, 'minus', 0, 0)], ['=-t^2', wf(scene, 0, 'equal')]]} size={64} />
      <Parts y={260} parts={[['t^2', wf(scene, 1, 'squared')], ['-t', wf(scene, 1, 'minus')], ['-2', wf(scene, 1, 'two')], ['=0', wf(scene, 1, 'equals')]]} />
      <Parts y={380} parts={[['(t-2)', wf(scene, 2, 'minus')], ['(t+1)', wf(scene, 2, 'plus')], ['=0', wf(scene, 2, 'plus', 30)]]} end={wf(scene, 3, 'plus')} />
      <Parts y={380} parts={[['(t-2)', wf(scene, 3, 'plus', -8)], ['\\textcolor{#b7bcc9}{(t+1)}', wf(scene, 3, 'plus', -8)], ['=0', wf(scene, 3, 'plus', -8)]]} />
      <Eq y={500} tex="t+1>0" start={wf(scene, 3, 'plus')} color={C.violet} />
      <Parts y={620} parts={[['t=2', wf(scene, 3, 'two')]]} size={80} box={C.green} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end0 = lineEnd(scene, 0);
  const l1 = at(scene, 1);
  return (
    <>
      <Fig c={0} id="check" thick curve={1} vtx={1} hi={1} lo={1} lineTxt={['high line', 'low line']} lineOp={1} loDots={1} hiDots={ease(f, wf(scene, 1, 'crosses'), 6)} rootDots={1} />
      <Eq y={130} tex="t=2" start={-20} end={l1} color={C.violet} />
      <Parts y={225} parts={[['4-c', wf(scene, 0, 'four')], ['=2^2', wf(scene, 0, 'two')], ['=4', wf(scene, 0, 'four', 0, 1)]]} end={l1} />
      <Parts y={320} parts={[['c=0', wf(scene, 0, 'zero')]]} size={72} end={l1} color={C.violet} />
      <AnswerChip x={1450} y={520} start={end0} />
      <Parts y={150} parts={[['2', wf(scene, 1, 'two')], ['+1', wf(scene, 1, 'plus')], ['=3', wf(scene, 1, 'three')]]} size={88} color={C.green} />
      <Note x={PX} y={660} w={800} start={wf(scene, 2, 'use')} color={C.violet} size={52} card>Know WHICH root? Aim at it.</Note>
    </>
  );
};

// traps
const TrapTag: React.FC<{ start: number; end?: number; letter: string; val: string }> = ({ start, end, letter, val }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  return (
    <div style={{ position: 'absolute', left: 110, top: 130, background: BAD, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900, opacity: o }}>
      Choice {letter}: {val}
    </div>
  );
};

const Mini: React.FC<{ id: string; box: Box; c: number; start: number; k: number[]; dotAt: number; end: number }> = ({ id, box, c, start, k, dotAt, end }) => {
  const f = useCurrentFrame();
  const w = winOf(box, -2, c - 4 + 1.3, 58);
  return (
    <Stage>
      <Pl id={id} box={box} win={w} opacity={ease(f, start, 10) * fadeTo(f, end, 0, 10)}>
        {(P) => (
          <>
            {k.map((y, i) => <HLine key={i} P={P} win={w} y={y} color={i === 0 ? HI : LO} width={6} progress={ease(f, start + 8 + i * 6, 12)} />)}
            <Curve fn={fnC(c)} P={P} win={w} progress={ease(f, start, 14)} width={7} />
            {k.flatMap((y, i) => cross(c, y).map((x, j) => <Dot key={`${i}-${j}`} p={P(x, y)} color={OK} r={13} s={pop(f, dotAt, 30)} />))}
          </>
        )}
      </Pl>
    </Stage>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0);
  const b = at(scene, 1);
  const c2 = at(scene, 2);
  const d = at(scene, 3);
  const e = at(scene, 4);
  const gone = (s: number) => fadeTo(f, s - 2, 0, 10);
  const mb: Box = [1000, 200, 800, 470];
  return (
    <>
      <TrapTag start={wf(scene, 0, 'zero')} end={b} letter="A" val="0" />
      <Note x={120} y={280} w={800} start={wf(scene, 0, 'solutions')} end={b} size={56}>solutions come in pairs</Note>
      <Stage>{f >= a && f < b + 10 && <line x1={116} y1={318} x2={720} y2={318} stroke={BAD} strokeWidth={9} opacity={ease(f, wf(scene, 0, 'but', -6), 10) * gone(b)} />}</Stage>
      <Note x={120} y={440} w={800} start={wf(scene, 0, 'touch')} end={b} color={C.amber} size={56}>one touch gives one solution</Note>
      <Mini id="tm1" box={mb} c={C2} start={wf(scene, 0, 'but', -10)} k={[C2 - 4]} dotAt={wf(scene, 0, 'touch', -6)} end={b} />

      <TrapTag start={wf(scene, 1, 'two')} end={d} letter="C" val="2" />
      <Parts x={120} y={280} parts={[['c=0', wf(scene, 1, 'zero')], ['\\text{ and }', wf(scene, 1, 'and')], ['c=3', wf(scene, 1, 'three')]]} end={d} size={72} />
      <Eq x={120} y={420} tex="\Downarrow\ 2\text{ values?}" start={wf(scene, 1, 'three', 20)} end={d} size={64} color={BAD} />
      <Note x={120} y={560} w={820} start={c2} end={d} color={BAD} size={52}>but c = 3 fails</Note>
      <GCard id="tc3" box={[1000, 200, 800, 470]} c={3} rootTxt={['−1', '−3']} vtxTxt="−1" opacity={ease(f, c2, 10) * gone(d)}
        t={{ curve: ease(f, c2, 14), roots: 1, rootLbl: 1, vtx: 1, vtxLbl: 1, hi: ease(f, wf(scene, 2, 'wrong'), 14), lo: ease(f, wf(scene, 2, 'wrong'), 14), hiDots: pop(f, wf(scene, 2, 'touches'), 30) }} />
      <Parts x={1030} y={700} parts={[['1+0=1', wf(scene, 2, 'only')]]} end={d} size={72} color={BAD} />

      <TrapTag start={wf(scene, 3, 'three')} end={e} letter="D" val="3" />
      <Eq x={120} y={280} tex="3\text{ solutions}" start={wf(scene, 3, 'number', 0, 0)} end={e} size={64} />
      <Eq x={120} y={400} tex="\ne" start={wf(scene, 3, 'not')} end={e} size={80} color={BAD} />
      <Eq x={120} y={520} tex="3\text{ values of } c" start={wf(scene, 3, 'number', 0, 1)} end={e} size={64} />

      <GCard id="td" box={[1000, 200, 800, 470]} c={0} rootTxt={['0', '−4']} vtxTxt="−4" opacity={ease(f, wf(scene, 3, 'number'), 10) * gone(e)} t={{ vtx: 1, hi: 1, lo: 1, hiDots: 1, loDots: 1 }} />
      <Parts x={1030} y={700} parts={[['c=0\\!:\\ 3\\text{ solutions}', wf(scene, 3, 'solutions')]]} end={e} size={64} />

      <TrapTag start={wf(scene, 4, 'four')} letter="E" val="4" />
      <Eq x={120} y={300} tex="x^2+\boxed{4}x+c" start={wf(scene, 4, 'copied')} size={72} color={BAD} />
      <Note x={120} y={460} w={900} start={wf(scene, 4, 'front')} color={BAD} size={52}>just a number in the formula</Note>
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <QCard x={110} y={160} w={1700} size={56}>
      <div style={{ color: C.violet, fontWeight: 900 }}>Your turn!</div>
      <div><Tex tex="P(x)=x^2+12x+c" size={68} /></div>
      <div style={fadeUp(f, at(scene, 1, 0.05))}>
        <Tex tex="P(P(x))=0" size={58} /> has exactly three different real solutions.
        <div style={{ color: C.violet, fontWeight: 800 }}>What is <Tex tex="c" size={58} />?</div>
      </div>
    </QCard>
  );
};
const VTry: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={150} w={1000} size={50}>
      <div><Tex tex="P(x)=x^2+12x+c" size={64} /></div>
      <div><Tex tex="P(P(x))=0" size={56} /> has exactly three different real solutions.</div>
      <div style={{ color: C.violet, fontWeight: 800 }}>What is <Tex tex="c" size={56} />?</div>
    </QCard>
    <Countdown scene={scene} seconds={5} x={1450} y={520} tick={TICK} />
  </>
);

// variant: x^2 + 12x + c, sketch window shared by both cases
const VB: Box = [90, 130, 900, 690];
const VW = winOf(VB, -6, -6, 50);
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  const l5 = at(scene, 5);
  const e5 = lineEnd(scene, 5);
  const e = (s: number) => ease(f, s, 10);
  const vfn = (cc: number) => (x: number) => (x + 6) ** 2 + cc - 36;
  // case m = -4 (c = 32): roots -4, -8; lowest value -4. case m = -9 (c = 27): roots -3, -9; lowest value -9.
  const caseA = { c: 32, hk: -4, lk: -8 };
  const caseB = { c: 27, hk: -3, lk: -9 };
  const crossP = (cc: number, y: number) => {
    const d = y - (cc - 36);
    return d < -1e-9 ? [] : d < 1e-9 ? [-6] : [-6 - Math.sqrt(d), -6 + Math.sqrt(d)];
  };
  const sk = (cs: typeof caseA, id: string, op: number, st: number, rootsAt: number, loAt: number, linesAt: number, missAt: number) => (
    <Stage>
      <Pl id={id} box={VB} win={VW} opacity={op}>
        {(P) => (
          <>
            <HLine P={P} win={VW} y={cs.hk} color={HI} progress={ease(f, linesAt, 14)} width={7} />
            <HLine P={P} win={VW} y={cs.lk} color={LO} progress={ease(f, linesAt + 8, 14)} width={7} />
            <Curve fn={vfn(cs.c)} P={P} win={VW} progress={ease(f, st, 18)} width={8} />
            <Dot p={P(cs.hk, 0)} color={HI} s={pop(f, rootsAt, 30)} />
            <Dot p={P(cs.lk, 0)} color={LO} s={pop(f, loAt, 30)} />
            <Lbl p={[P(cs.hk, 0)[0] + 16, P(cs.hk, 0)[1] + 54]} color={HI} anchor="start" opacity={e(rootsAt)}>{String(cs.hk).replace('-', '−')}</Lbl>
            <Lbl p={[P(cs.lk, 0)[0] - 16, P(cs.lk, 0)[1] + 54]} color={LO} anchor="end" opacity={e(loAt)}>{String(cs.lk).replace('-', '−')}</Lbl>
            <Dot p={P(-6, cs.c - 36)} color={C.ink} r={23} s={e(linesAt)} />
            {crossP(cs.c, cs.hk).map((x, i) => <Dot key={`h${i}`} p={P(x, cs.hk)} color={OK} s={pop(f, missAt, 30)} />)}
            {crossP(cs.c, cs.lk).map((x, i) => <Dot key={`l${i}`} p={P(x, cs.lk)} color={OK} s={pop(f, missAt, 30)} />)}
          </>
        )}
      </Pl>
    </Stage>
  );
  return (
    <>
      {/* a generic parabola (c = 30: neither case) while m is found */}
      <Stage>
        <Pl id="va0" box={VB} win={VW} opacity={ease(f, 0, 10) * fadeTo(f, l3, 0, 10)}>
          {(P) => (
            <>
              <HLine P={P} win={VW} y={-6} color={C.amber} progress={ease(f, wf(scene, 1, 'root'), 16)} width={6} />
              <Curve fn={vfn(30)} P={P} win={VW} progress={ease(f, 2, 20)} />
              <Dot p={P(-6, -6)} color={C.ink} r={18} s={pop(f, wf(scene, 0, 'lowest'), 30)} />
              <Lbl p={[P(-6, 0)[0], P(0, -6)[1] + 56]} size={56} opacity={e(wf(scene, 0, 'm'))}>m</Lbl>
            </>
          )}
        </Pl>
      </Stage>
      {sk(caseA, 'va1', e(l3) * fadeTo(f, l4, 0, 10), l3, wf(scene, 3, 'four', 0, 1), wf(scene, 3, 'eight'), wf(scene, 3, 'eight', 6), wf(scene, 3, 'misses', -30))}
      {sk(caseB, 'va2', e(l4), l4, wf(scene, 4, 'three'), wf(scene, 4, 'nine', 0, 1), wf(scene, 4, 'nine', 6, 1), wf(scene, 4, 'touches', -30))}
      <Parts y={140} parts={[['P(x)=(x+6)^2+c-36', wf(scene, 0, 'square')]]} end={at(scene, 1)} size={56} />
      <Parts y={250} parts={[['m=c-36', wf(scene, 0, 'm')]]} end={at(scene, 1)} size={64} />
      <Parts y={360} parts={[['c=m+36', wf(scene, 0, 'c', 0, 1)]]} end={at(scene, 1)} size={64} color={C.violet} />
      <Eq y={140} tex="P(m)=m^2+12m+c=0" start={wf(scene, 1, 'must')} end={at(scene, 2)} size={56} />
      <Eq y={250} tex="m^2+12m+(m+36)=0" start={wf(scene, 1, 'put')} end={at(scene, 2)} size={56} />
      <Eq y={360} tex="m^2+13m+36=0" start={wf(scene, 1, 'thirteen')} end={at(scene, 2)} size={64} />
      <Eq y={140} tex="(m+4)(m+9)=0" start={wf(scene, 2, 'plus')} size={60} />
      <Parts y={250} parts={[['m=-4', wf(scene, 2, 'minus', 0, 0)], ['\\text{ or }', wf(scene, 2, 'or')], ['m=-9', wf(scene, 2, 'minus', 0, 1)]]} size={60} />
      <Eq y={380} tex="(x+6)^2-4=0" start={wf(scene, 3, 'roots')} end={l4} size={60} />
      <Eq y={490} tex="x=-4,\ -8" start={wf(scene, 3, 'eight')} end={l4} size={60} />
      <Note x={PX} y={600} w={830} start={wf(scene, 3, 'low', 0, 0)} end={l4} color={BAD} size={52}>low line y = −8: misses</Note>
      <Eq y={380} tex="(x+6)^2-9=0" start={wf(scene, 4, 'roots')} end={l5} size={60} />
      <Eq y={490} tex="x=-3,\ -9" start={wf(scene, 4, 'nine', 0, 1)} end={l5} size={60} />
      <Note x={PX} y={600} w={830} start={wf(scene, 4, 'touches')} end={l5} color={C.green} size={52}>low line y = −9: touches ✓</Note>
      <Parts y={380} parts={[['c=-9', wf(scene, 5, 'minus')], ['+36', wf(scene, 5, 'plus')], ['=27', wf(scene, 5, 'twenty')]]} size={80} box={C.green} />
      <Sequence from={e5} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.02), 0, 10);
  const card: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '30px 44px' };
  const rb: Box = [1030, 465, 730, 330];
  const rw = winOf(rb, -2, -2, 50);
  return (
    <div style={{ opacity: out }}>
      <div style={{ ...card, left: 110, top: 140, width: 820, height: 340, ...fadeUp(f, wf(scene, 0, 'solve')) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.primary }}>Step 1</div>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.25, marginTop: 14 }}>Solve the outside first:</div>
        <div style={{ marginTop: 28 }}><Tex tex="P(x)=\text{a root of } P" size={60} color={C.violet} /></div>
      </div>
      <div style={{ ...card, left: 980, top: 140, width: 830, height: 680, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.primary }}>Step 2</div>
        <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.25, marginTop: 10 }}>The LOW root must equal the lowest value of P.</div>
      </div>
      <Stage>
        <Pl id="rc" box={rb} win={rw} opacity={ease(f, at(scene, 1, 0.2), 12)}>
          {(P) => (
            <>
              <Curve fn={fnC(0)} P={P} win={rw} progress={ease(f, at(scene, 1, 0.25), 18)} width={7} />
              <HLine P={P} win={rw} y={0} color={HI} progress={ease(f, wf(scene, 1, 'low', 0), 14)} width={8} />
              <HLine P={P} win={rw} y={-4} color={LO} progress={ease(f, wf(scene, 1, 'low', 6), 14)} width={6} />
              {cross(0, 0).map((x, i) => <Dot key={i} p={P(x, 0)} color={OK} r={13} s={pop(f, wf(scene, 1, 'lowest'), 30)} />)}
              <Dot p={P(-2, -4)} color={C.ink} r={20} s={pop(f, wf(scene, 1, 'equal'), 30)} />
              <Dot p={P(-2, -4)} color={OK} r={12} s={pop(f, wf(scene, 1, 'equal'), 30)} />
            </>
          )}
        </Pl>
      </Stage>
    </div>
  );
};
const RecapEnd: SceneComponent = ({ scene }) => (
  <>
    <Recap scene={scene} />
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={7} />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-outside': Outside,
  'sol1-lines': Lines,
  'sol1-three': Three,
  'sol1-lowest': Lowest,
  'sol1-solve': Solve,
  'sol1-test': Test,
  'sol1-answer': Answer,
  'sol2-name': Name,
  'sol2-solve': Solve2,
  'sol2-check': Check,
  traps: Traps,
  'variant-q': VQ,
  try2: VTry,
  'variant-a': VA,
  recap: RecapEnd,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a dial and an unlabeled parabola with one flat line well above the vertex. No answer, no count.
export const Thumb: React.FC = () => {
  const box: Box = [10, 190, 640, 440];
  const win = winOf(box, -2, -1, 62);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Set the', <span key="d" style={{ color: C.red }}>Dial</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 660, textAlign: 'center' }}><Tex tex="x^2+4x+c" size={84} /></div>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Pl id="th" box={box} win={win}>
            {(P) => (
              <>
                <HLine P={P} win={win} y={0.9} color={HI} width={9} />
                <Curve fn={fnC(2)} P={P} win={win} width={11} />
                {cross(2, 0.9).map((x, i) => <Dot key={i} p={P(x, 0.9)} color={OK} r={20} />)}
              </>
            )}
          </Pl>
          <g transform="translate(540 500)">
            <circle r={52} fill={C.card} stroke={C.violet} strokeWidth={9} />
            <line x1={0} y1={0} x2={30} y2={-32} stroke={C.violet} strokeWidth={11} strokeLinecap="round" />
            <circle r={10} fill={C.violet} />
          </g>
          <text x={540} y={596} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.violet} paintOrder="stroke" stroke={C.card} strokeWidth={8}>c = ?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

