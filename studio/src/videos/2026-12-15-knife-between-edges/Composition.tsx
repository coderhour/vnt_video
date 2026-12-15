import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-knife-between-edges';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- geometry (affine projection from verify.py; base coordinates on the 1920x1080 frame) ----------
type Pt = [number, number];
type View = { cx: number; cy: number; s: number };
const A0: Pt = [1065, 300];
const B0: Pt = [855, 482];
const C0: Pt = [1142, 701];
const D0: Pt = [778, 596];
const M0: Pt = [960, 649];
const G0: Pt = [925, 593];
const ORG = '#f59f0a';
const SLC = '#ffb547';
const GREY = '#8a91a0';
const sc = (v: View, p: Pt): Pt => [v.cx + (p[0] - 960) * v.s, v.cy + (p[1] - 520) * v.s];
const lp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** The cut quadrilateral for CP = x (P on AC, Q on AD, R on BD, S on BC). */
const sliceAt = (x: number) => ({ P: lp(C0, A0, x / 6), Q: lp(A0, D0, (6 - x) / 6), R: lp(B0, D0, (6 - x) / 6), S: lp(C0, B0, x / 6) });
type Sl = ReturnType<typeof sliceAt>;
const quad = (s: Sl): Pt[] => [s.P, s.Q, s.R, s.S];
const pstr = (pts: Pt[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const NS = { vectorEffect: 'non-scaling-stroke' } as const;
const pls = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const mixV = (a: View, b: View, k: number): View => ({ cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, s: a.s + (b.s - a.s) * k });
const EDGE: Record<string, [Pt, Pt]> = { AB: [A0, B0], AC: [A0, C0], AD: [A0, D0], BC: [B0, C0], BD: [B0, D0], CD: [C0, D0] };

const FigSvg: React.FC<{ v: View; children: React.ReactNode }> = ({ v, children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    <g transform={`translate(${v.cx} ${v.cy}) scale(${v.s}) translate(-960 -520)`}>{children}</g>
  </svg>
);
const Seg: React.FC<{ a: Pt; b: Pt; c: string; w?: number; dash?: string; op?: number }> = ({ a, b, c, w = 6, dash, op = 1 }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} {...NS} />
);
const Edges: React.FC<{ gAB?: number; gCD?: number; base?: string; hot?: string[] }> = ({ gAB = 0, gCD = 0, base = '#333333', hot = [] }) => (
  <>
    {hot.map((k) => <Seg key={k} a={EDGE[k][0]} b={EDGE[k][1]} c={ORG} w={22} op={0.4} />)}
    {gAB > 0 && <Seg a={A0} b={B0} c={VIO} w={24} op={0.35 * gAB} />}
    {gCD > 0 && <Seg a={C0} b={D0} c={GRN} w={24} op={0.35 * gCD} />}
    <Seg a={A0} b={D0} c={base} dash="14 12" />
    <Seg a={A0} b={C0} c={base} />
    <Seg a={B0} b={C0} c={base} />
    <Seg a={B0} b={D0} c={base} />
    <Seg a={A0} b={B0} c={VIO} w={8} />
    <Seg a={C0} b={D0} c={GRN} w={8} />
  </>
);
const Face: React.FC<{ pts: Pt[]; c: string; op: number }> = ({ pts, c, op }) => (op > 0.01 ? <polygon points={pstr(pts)} fill={c} fillOpacity={op} /> : null);
const SliceShape: React.FC<{ pts: Pt[]; fill?: number; flash?: number }> = ({ pts, fill = 1, flash = 0 }) => (
  <polygon points={pstr(pts)} fill={SLC} fillOpacity={0.35 * fill} stroke={ORG} strokeWidth={4 + 6 * flash} strokeLinejoin="round" strokeOpacity={fill} {...NS} />
);
const Sheet: React.FC<{ pts: Pt[]; dy?: number; op?: number }> = ({ pts, dy = 0, op = 0.5 }) => {
  const c: Pt = [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2];
  const e = pts.map((p): Pt => [c[0] + (p[0] - c[0]) * 1.6, c[1] + (p[1] - c[1]) * 1.6 + dy]);
  return <polygon points={pstr(e)} fill="rgba(60,131,246,0.14)" stroke="#3c83f6" strokeWidth={3} strokeDasharray="10 8" opacity={op} {...NS} />;
};
const rmPts = (v: View, o: Pt, p1: Pt, p2: Pt, a = 24) => {
  const k = a / v.s;
  const u = (q: Pt): Pt => {
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy);
    return [(dx / l) * k, (dy / l) * k];
  };
  const [ax, ay] = u(p1);
  const [bx, by] = u(p2);
  return `${o[0] + ax},${o[1] + ay} ${o[0] + ax + bx},${o[1] + ay + by} ${o[0] + bx},${o[1] + by}`;
};
const RMark: React.FC<{ v: View; o: Pt; p1: Pt; p2: Pt; start: number; a?: number }> = ({ v, o, p1, p2, start, a }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <polyline points={rmPts(v, o, p1, p2, a)} fill="none" stroke="#333" strokeWidth={4} strokeLinejoin="miter" opacity={ease(f, start, 8)} {...NS} />;
};

/** Dot + label at a figure point; the label is HTML so it stays 52 px at any figure scale. */
const PtMark: React.FC<{ v: View; p: Pt; start: number; label?: string; dx?: number; dy?: number; color?: string; size?: number; end?: number; dot?: boolean }> = ({
  v, p, start, label, dx = 0, dy = 0, color = ORG, size = 52, end = INF, dot = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = sc(v, p);
  return (
    <>
      {dot && <div style={{ position: 'absolute', left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: '50%', background: color, border: '3px solid #fff', boxSizing: 'border-box', transform: `scale(${Math.min(1.2, pop(f, start))})`, boxShadow: '0 2px 8px rgba(30,40,80,0.3)' }} />}
      {label && <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%,-50%)', fontSize: size, fontWeight: 900, fontStyle: 'italic', color, opacity: ease(f, start, 8), lineHeight: 1 }}>{label}</div>}
    </>
  );
};
const VLabels: React.FC<{ v: View }> = ({ v }) => (
  <>
    <PtMark v={v} p={A0} start={0} label="A" dy={-46} color={C.ink} dot={false} />
    <PtMark v={v} p={B0} start={0} label="B" dx={-42} dy={-8} color={C.ink} dot={false} />
    <PtMark v={v} p={C0} start={0} label="C" dx={46} dy={22} color={C.ink} dot={false} />
    <PtMark v={v} p={D0} start={0} label="D" dx={-46} dy={22} color={C.ink} dot={false} />
  </>
);
/** The edge length on AB (violet), pulses when spoken. */
const EdgeNum: React.FC<{ v: View; text?: string; pulse?: number }> = ({ v, text = '6', pulse = 0 }) => {
  const [x, y] = sc(v, lp(A0, B0, 0.5));
  return <div style={{ position: 'absolute', left: x - 50, top: y - 42, transform: `translate(-50%,-50%) scale(${1 + 0.35 * pulse})`, fontSize: 68, fontWeight: 900, color: VIO, lineHeight: 1 }}>{text}</div>;
};

// ---------- question card and the five value chips (no letters) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Regular tetrahedron <Tex tex={T`ABCD`} size={sz} /> has {mk(m1, <>edge length <Tex tex="6" size={sz} /></>)}. A plane {mk(m2, <>parallel to both <Tex tex={T`\overline{AB}`} size={sz} /> and <Tex tex={T`\overline{CD}`} size={sz} /></>)} cuts the tetrahedron, and the cross-section has {mk(m3, <>area <Tex tex="8" size={sz} /></>)}. What is the length of a diagonal of the cross-section?
    </div>
  );
};
const CH = ['4', T`3\sqrt{2}`, T`2\sqrt{5}`, T`2\sqrt{6}`, '6'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; redAt?: [number, number]; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, redAt, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const red = redAt && redAt[0] === i && f >= redAt[1];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <Tex tex={c} size={52} color={green ? '#fff' : red ? RED : C.ink} />
            {green && <span style={{ fontSize: 52, fontWeight: 900, marginLeft: 10 }}>✓</span>}
            {red && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const TexChip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; tex: string; size?: number; soft?: boolean; center?: boolean }> = ({ x, y, start, end, color, tex, size = 52, soft = true, center = false }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} soft={soft} size={size} center={center}>
    <Tex tex={tex} size={size} color={soft ? color : '#fff'} />
  </Chip>
);
/** An SVG layer in screen coordinates. */
const Scr: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- intro ----------
const V_INTRO: View = { cx: 700, cy: 500, s: 1.35 };
const V_Q: View = { cx: 540, cy: 470, s: 1.05 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = quad(sliceAt(0.7));
  const glide = ease(f, 8, 95);
  const settle = ease(f, 100, 22);
  const lvl = wf(scene, 0, 'matching');
  const op = wf(scene, 0, 'opposite');
  const ed = wf(scene, 0, 'edges');
  return (
    <>
      <FigSvg v={V_INTRO}>
        <Edges gAB={ease(f, op, 10) * 0.9} gCD={ease(f, ed, 10) * 0.9} />
        <Sheet pts={sl} dy={-280 * (1 - glide)} op={ease(f, 0, 16) * 0.7} />
        <SliceShape pts={sl} fill={settle} />
      </FigSvg>
      <VLabels v={V_INTRO} />
      <EdgeNum v={V_INTRO} />
      <Label x={1220} y={300} center={false} size={64} weight={900} start={lvl}>Blade matches</Label>
      <Chip x={1220} y={410} start={op} color={VIO} size={62}>AB</Chip>
      <Chip x={1420} y={410} start={ed} color={GRN} size={62}>CD</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mixV(V_INTRO, V_Q, ease(f, 0, 26));
  const sl = quad(sliceAt(0.7));
  const six = wf(scene, 1, 'six');
  const ab = wf(scene, 2, 'a b');
  const cd = wf(scene, 2, 'c d');
  const L4 = at(scene, 3);
  const diag = wf(scene, 3, 'diagonal');
  const pulses = [wf(scene, 4, 'four'), wf(scene, 4, 'three'), wf(scene, 4, 'two', 0, 0, 1), wf(scene, 4, 'two', 0, 0, 2), wf(scene, 4, 'or six', 1)];
  return (
    <>
      <FigSvg v={v}>
        <Edges gAB={ease(f, ab, 10) * (1 - ease(f, L4, 10))} gCD={ease(f, cd, 10) * (1 - ease(f, L4, 10))} />
        <Sheet pts={sl} op={0.5} />
        <SliceShape pts={sl} flash={pls(f, wf(scene, 2, 'cross'), 36)} />
        {f >= diag && <Seg a={sl[0]} b={sl[2]} c={ORG} w={6} dash="12 10" op={ease(f, diag, 10)} />}
      </FigSvg>
      <VLabels v={v} />
      <EdgeNum v={v} pulse={pls(f, six)} />
      <QCard x={940} y={140} w={920} m1={wf(scene, 1, 'edge length')} m2={wf(scene, 2, 'parallel to both')} m3={wf(scene, 2, 'area eight')} />
      <ChoiceRow x={940} y={660} pulses={pulses} />
      <Chip x={540} y={735} center start={wf(scene, 2, 'area')} color={ORG} size={52}>area 8</Chip>
      <Chip x={190} y={520} center start={diag} color={ORG} soft size={52}>diagonal?</Chip>
    </>
  );
};

// ---------- asked ----------
const V_ASK: View = { cx: 400, cy: 480, s: 1.0 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = quad(sliceAt(0.7));
  const ab = wf(scene, 0, 'a b');
  const cd = wf(scene, 0, 'c d');
  const dg = wf(scene, 0, 'diagonal');
  return (
    <>
      <FigSvg v={V_ASK}>
        <Edges gAB={ease(f, ab, 10)} gCD={ease(f, cd, 10)} />
        <Sheet pts={sl} op={0.5} />
        <SliceShape pts={sl} />
        {f >= dg && <Seg a={sl[0]} b={sl[2]} c={ORG} w={6} dash="12 10" op={ease(f, dg, 10)} />}
      </FigSvg>
      <VLabels v={V_ASK} />
      <EdgeNum v={V_ASK} pulse={pls(f, wf(scene, 0, 'six'))} />
      <Chip x={800} y={180} start={wf(scene, 0, 'every edge')} color={GRN} soft size={52}>✓ edge 6</Chip>
      <Chip x={800} y={300} start={wf(scene, 0, 'the cut')} color={VIO} soft size={52}>✓ cut ∥ AB and ∥ CD</Chip>
      <Chip x={800} y={420} start={dg} color={ORG} soft size={52}>✓ find the diagonal</Chip>
      <ChoiceRow x={800} y={600} />
    </>
  );
};

// ---------- try1 ----------
const V_T1: View = { cx: 300, cy: 470, s: 0.9 };
const Pause: SceneComponent = ({ scene }) => {
  const sl = quad(sliceAt(0.7));
  return (
    <>
      <FigSvg v={V_T1}>
        <Edges />
        <SliceShape pts={sl} />
      </FigSvg>
      <VLabels v={V_T1} />
      <EdgeNum v={V_T1} />
      <QCard x={520} y={130} w={880} />
      <ChoiceRow x={520} y={690} />
      <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
    </>
  );
};

// ---------- solution 1: shape ----------
const V_S1: View = { cx: 640, cy: 490, s: 1.3 };
const ANS = sliceAt(2);
const sliceFor = (f: number, a = 6, d = 34) => sliceAt(0.7 + 1.3 * ease(f, a, d));
const ShapeScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = sliceFor(f);
  const q = quad(sl);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tAC = t(1, 'a c'), tAD = t(1, 'a d'), tBC = t(1, 'b c'), tBD = t(1, 'b d');
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const other = t(2, 'in the other');
  const gStart = t(2, 'cut runs');
  const cdW = t(2, 'c d', 0, 0, 2);
  const abW = t(2, 'a b');
  const par = t(3, 'parallelogram');
  const gOp = ease(f, t(2, 'a c d'), 14) * (1 - ease(f, other, 10)) * 0.18;
  const vOp = ease(f, other, 14) * (1 - ease(f, L4, 10)) * 0.18;
  const hot = [f >= tAC && f < tAD + 30 ? 'AC' : '', f >= tAD && f < tBC + 30 ? 'AD' : '', f >= tBC && f < tBD + 30 ? 'BC' : '', f >= tBD && f < L3 ? 'BD' : ''].filter(Boolean);
  const V = V_S1;
  const mid = (a: Pt, b: Pt): Pt => lp(a, b, 0.5);
  const sg = (a: Pt, b: Pt, c: string, start: number) => (f >= start ? <Seg a={a} b={b} c={c} w={9} op={ease(f, start, 8)} /> : null);
  const tagPt = (a: Pt, b: Pt, dx: number, dy: number): Pt => { const m = sc(V, mid(a, b)); return [m[0] + dx, m[1] + dy]; };
  const t1 = tagPt(sl.P, sl.Q, 0, -78), t2 = tagPt(sl.R, sl.S, 0, 78), t3 = tagPt(sl.P, sl.S, 235, 0), t4 = tagPt(sl.Q, sl.R, -235, 0);
  return (
    <>
      <FigSvg v={V}>
        <Face pts={[A0, C0, D0]} c={GRN} op={gOp} />
        <Face pts={[B0, C0, D0]} c={GRN} op={gOp} />
        <Face pts={[A0, B0, C0]} c={VIO} op={vOp} />
        <Face pts={[A0, B0, D0]} c={VIO} op={vOp} />
        <Edges hot={hot} />
        <SliceShape pts={q} flash={pls(f, par, 30)} />
        {sg(sl.P, sl.Q, GRN, gStart)}
        {sg(sl.R, sl.S, GRN, gStart)}
        {sg(sl.P, sl.S, VIO, other)}
        {sg(sl.Q, sl.R, VIO, other)}
      </FigSvg>
      <VLabels v={V} />
      <PtMark v={V} p={sl.P} start={tAC} label="P" dx={40} dy={0} />
      <PtMark v={V} p={sl.Q} start={tAD} label="Q" dx={55} dy={-18} />
      <PtMark v={V} p={sl.S} start={tBC} label="S" dx={34} dy={34} />
      <PtMark v={V} p={sl.R} start={tBD} label="R" dx={-40} dy={8} />
      {['AC', 'AD', 'BC', 'BD'].map((e, i) => (
        <Chip key={e} x={1060 + i * 190} y={230} start={[tAC, tAD, tBC, tBD][i]} color={ORG} soft size={54}>{e}</Chip>
      ))}
      <Chip x={725} y={385} center start={cdW} color={GRN} soft size={48}>∥ CD</Chip>
      <Chip x={640} y={705} center start={cdW} color={GRN} soft size={48}>∥ CD</Chip>
      <Chip x={t3[0]} y={t3[1] - 36} center start={abW} color={VIO} soft size={48}>∥ AB</Chip>
      <Chip x={t4[0]} y={t4[1] - 36} center start={abW} color={VIO} soft size={48}>∥ AB</Chip>
      <Chip x={1480} y={600} center start={par} color={ORG} size={72}>parallelogram</Chip>
    </>
  );
};

// ---------- solution 1: right angles ----------
const RightScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = V_S1;
  const q = quad(ANS);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const op = t(0, 'opposite'), ra = t(0, 'right angles'), tm = t(1, 'm');
  const tAM = t(2, 'a m'), tBM = t(2, 'b m'), tRt = t(2, 'right angles');
  const tTri = t(3, 'triangle'), tPer = t(3, 'perpendicular'), tIn = t(3, 'lies');
  const tSq = t(4, 'square on'), tRect = t(4, 'rectangle');
  const L2 = at(scene, 1);
  const sg = (a: Pt, b: Pt, c: string, start: number, dash?: string) => (f >= start ? <Seg a={a} b={b} c={c} w={dash ? 5 : 9} dash={dash} op={ease(f, start, 8)} /> : null);
  const glow = ease(f, op, 10) * (1 - ease(f, L2, 12));
  return (
    <>
      <FigSvg v={V}>
        <Face pts={[A0, B0, M0]} c={VIO} op={ease(f, tTri, 14) * 0.2} />
        <Edges gAB={glow + 0.4 * ease(f, tPer, 10)} gCD={glow + 0.4 * ease(f, tPer, 10)} />
        <SliceShape pts={q} fill={0.9} flash={pls(f, tRect, 30)} />
        {sg(ANS.P, ANS.Q, GRN, tSq)}
        {sg(ANS.R, ANS.S, GRN, tSq)}
        {sg(ANS.P, ANS.S, VIO, tSq)}
        {sg(ANS.Q, ANS.R, VIO, tSq)}
        {sg(A0, M0, GREY, tAM, '12 9')}
        {sg(B0, M0, GREY, tBM, '12 9')}
        <RMark v={V} o={M0} p1={A0} p2={C0} start={tRt} />
        <RMark v={V} o={M0} p1={B0} p2={D0} start={tRt + 6} />
        <RMark v={V} o={ANS.P} p1={ANS.Q} p2={ANS.S} start={tSq} a={20} />
        <RMark v={V} o={ANS.Q} p1={ANS.P} p2={ANS.R} start={tSq + 4} a={20} />
        <RMark v={V} o={ANS.R} p1={ANS.Q} p2={ANS.S} start={tSq + 8} a={20} />
        <RMark v={V} o={ANS.S} p1={ANS.R} p2={ANS.P} start={tSq + 12} a={20} />
      </FigSvg>
      <VLabels v={V} />
      <PtMark v={V} p={ANS.P} start={0} label="P" dx={40} />
      <PtMark v={V} p={ANS.Q} start={0} label="Q" dx={55} dy={-18} />
      <PtMark v={V} p={ANS.S} start={0} label="S" dx={34} dy={34} />
      <PtMark v={V} p={ANS.R} start={0} label="R" dx={-40} dy={8} />
      <PtMark v={V} p={M0} start={tm} label="M" dy={50} color={C.ink} />
      <TexChip x={1020} y={190} start={ra} color={VIO} tex={T`AB\perp CD`} />
      <TexChip x={1020} y={290} start={tAM} color={GRN} tex={T`AM\perp CD`} />
      <TexChip x={1020} y={390} start={tBM} color={GRN} tex={T`BM\perp CD`} />
      <TexChip x={1020} y={490} start={tPer} color={VIO} tex={T`CD\perp\text{ triangle }ABM`} />
      <TexChip x={1020} y={590} start={tIn} color={VIO} tex={T`AB\text{ lies inside}`} />
      <Chip x={1020} y={700} start={tRect} color={OK} size={72}>rectangle!</Chip>
    </>
  );
};

// ---------- solution 1: sides ----------
const V_S2: View = { cx: 400, cy: 480, s: 0.95 };
const FA: Pt = [1250, 250], FB: Pt = [1730, 250], FC: Pt = [1490, 665.7];
const FP = lp(FC, FA, 1 / 3), FS = lp(FC, FB, 1 / 3);
const FAP = lp(FC, FA, 2 / 3), FAQ = lp(FC, FB, 2 / 3); // face ACD flat: A is the bottom apex (FC spot), C and D on top
const SidesScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = V_S2;
  const q = quad(ANS);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4);
  const tP = t(0, 'p'), tS = t(0, 's'), tQ = t(0, 'q');
  const sg = (a: Pt, b: Pt, c: string, start: number) => (f >= start ? <Seg a={a} b={b} c={c} w={9} op={ease(f, start, 8)} /> : null);
  const triS = t(1, 'small equilateral');
  const tickF = (a: Pt, b: Pt, start: number, c: string) => {
    if (f < start) return null;
    const m = lp(a, b, 0.5);
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    const nx = -dy / l * 16, ny = dx / l * 16;
    return <line x1={m[0] - nx} y1={m[1] - ny} x2={m[0] + nx} y2={m[1] + ny} stroke={c} strokeWidth={6} strokeLinecap="round" opacity={ease(f, start, 8)} />;
  };
  const apq = at(scene, 3, 0.33);
  const RX = 1350, RY = 290, RW = 280, RH = 220;
  return (
    <>
      <FigSvg v={V}>
        <Edges />
        <SliceShape pts={q} fill={0.9} />
        {sg(ANS.P, ANS.S, VIO, at(scene, 2, 0.1))}
        {sg(ANS.P, ANS.Q, GRN, apq)}
      </FigSvg>
      <VLabels v={V} />
      <PtMark v={V} p={ANS.P} start={tP} label="P" dx={40} />
      <PtMark v={V} p={ANS.S} start={tS} label="S" dx={44} dy={0} />
      <PtMark v={V} p={ANS.Q} start={tQ} label="Q" dx={55} dy={-18} />
      <PtMark v={V} p={ANS.R} start={tQ + 6} dot />
      {/* flat face ABC */}
      <Win from={L1} to={L3}>
        <Scr>
          <polygon points={pstr([FA, FB, FC])} fill="#fff" stroke="#333" strokeWidth={5} strokeLinejoin="round" />
          <Seg a={FA} b={FB} c={VIO} w={9} />
          {f >= triS && <polygon points={pstr([FC, FP, FS])} fill={VIO} fillOpacity={0.25 * ease(f, triS, 12)} />}
          {f >= t(1, 'p s') && <Seg a={FP} b={FS} c={VIO} w={9} op={ease(f, t(1, 'p s'), 8)} />}
          {tickF(FC, FP, t(1, 'equilateral'), VIO)}{tickF(FP, FS, t(1, 'equilateral'), VIO)}{tickF(FC, FS, t(1, 'equilateral'), VIO)}
        </Scr>
        <Label start={0} x={FA[0] - 44} y={FA[1] - 58} size={56} weight={900} color={C.ink}><i>A</i></Label>
        <Label start={0} x={FB[0] + 44} y={FB[1] - 58} size={56} weight={900} color={C.ink}><i>B</i></Label>
        <Label start={0} x={FC[0]} y={FC[1] + 8} size={56} weight={900} color={C.ink}><i>C</i></Label>
        <Label start={0} x={FP[0] - 46} y={FP[1] - 28} size={52} weight={900} color={ORG}><i>P</i></Label>
        <Label start={0} x={FS[0] + 46} y={FS[1] - 28} size={52} weight={900} color={ORG}><i>S</i></Label>
        <EqSplit x={1130} y={578} parts={[[T`CP=x`, t(2, 'x')]]} size={56} color={C.ink} />
        <EqSplit x={1490} y={400} center parts={[[T`PS=x`, t(2, 'x', 0, 0, 1)]]} size={56} color={VIO} />
      </Win>
      {/* flat face ACD */}
      <Win from={L3} to={L4}>
        <Scr>
          <polygon points={pstr([FA, FB, FC])} fill="#fff" stroke="#333" strokeWidth={5} strokeLinejoin="round" />
          <Seg a={FA} b={FB} c={GRN} w={9} />
          {f >= apq && <polygon points={pstr([FC, FAP, FAQ])} fill={GRN} fillOpacity={0.25 * ease(f, apq, 12)} />}
          {f >= apq && <Seg a={FAP} b={FAQ} c={GRN} w={9} op={ease(f, apq, 8)} />}
          {tickF(FC, FAP, apq + 6, GRN)}{tickF(FAP, FAQ, apq + 6, GRN)}{tickF(FC, FAQ, apq + 6, GRN)}
        </Scr>
        <Label start={0} x={FA[0] - 44} y={FA[1] - 58} size={56} weight={900} color={C.ink}><i>C</i></Label>
        <Label start={0} x={FB[0] + 44} y={FB[1] - 58} size={56} weight={900} color={C.ink}><i>D</i></Label>
        <Label start={0} x={FC[0]} y={FC[1] + 8} size={56} weight={900} color={C.ink}><i>A</i></Label>
        <Label start={0} x={FAP[0] - 46} y={FAP[1] - 28} size={52} weight={900} color={ORG}><i>P</i></Label>
        <Label start={0} x={FAQ[0] + 46} y={FAQ[1] - 28} size={52} weight={900} color={ORG}><i>Q</i></Label>
        <EqSplit x={640} y={290} parts={[[T`PQ=AP`, t(3, 'equals')]]} size={56} />
        <EqSplit x={640} y={390} parts={[[T`AP=`, t(3, 'a p', 0, 0, 1)], [T`6-x`, t(3, 'six')]]} size={56} color={GRN} />
        <EqSplit x={640} y={490} parts={[[T`PQ=6-x`, t(3, 'minus', 1)]]} size={56} color={GRN} />
      </Win>
      {/* back to the rectangle */}
      <Win from={L4}>
        <Scr>
          <polygon points={`${RX},${RY} ${RX + RW},${RY} ${RX + RW},${RY + RH} ${RX},${RY + RH}`} fill={SLC} fillOpacity={0.3} />
          <Seg a={[RX, RY]} b={[RX + RW, RY]} c={GRN} w={9} />
          <Seg a={[RX, RY + RH]} b={[RX + RW, RY + RH]} c={GRN} w={9} />
          <Seg a={[RX, RY]} b={[RX, RY + RH]} c={VIO} w={9} />
          <Seg a={[RX + RW, RY]} b={[RX + RW, RY + RH]} c={VIO} w={9} />
        </Scr>
        <EqSplit x={RX + RW / 2} y={RY - 90} center parts={[[T`6-x`, t(4, 'two sides', 0, -6)]]} size={60} color={GRN} />
        <EqSplit x={RX + RW + 44} y={RY + RH / 2 - 40} parts={[[T`x`, t(4, 'two sides', 0, -6)]]} size={60} color={VIO} />
        <EqSplit x={RX + RW / 2} y={RY + RH + 60} center parts={[[T`x+(6-x)`, t(4, 'add')], [T`=6`, t(4, 'six')]]} size={60} />
      </Win>
    </>
  );
};

// ---------- solution 1: solve ----------
const RectDraw: React.FC<{ cx: number; cy: number; w: number; h: number; hCol?: string; vCol?: string; diag?: number; fillLegs?: boolean; op?: number }> = ({ cx, cy, w, h, hCol = GRN, vCol = VIO, diag = -1, fillLegs = false, op = 1 }) => {
  const f = useCurrentFrame();
  const x0 = cx - w / 2, y0 = cy - h / 2;
  return (
    <Scr>
      <g opacity={op}>
        <polygon points={`${x0},${y0} ${x0 + w},${y0} ${x0 + w},${y0 + h} ${x0},${y0 + h}`} fill={SLC} fillOpacity={0.28} />
        {fillLegs && diag >= 0 && <polygon points={`${x0},${y0 + h} ${x0 + w},${y0} ${x0},${y0}`} fill={ORG} fillOpacity={0.3 * ease(f, diag, 12)} />}
        <Seg a={[x0, y0]} b={[x0 + w, y0]} c={hCol} w={9} />
        <Seg a={[x0, y0 + h]} b={[x0 + w, y0 + h]} c={hCol} w={9} />
        <Seg a={[x0, y0]} b={[x0, y0 + h]} c={vCol} w={9} />
        <Seg a={[x0 + w, y0]} b={[x0 + w, y0 + h]} c={vCol} w={9} />
        {diag >= 0 && f >= diag && <Seg a={[x0, y0 + h]} b={[x0 + w * ease(f, diag, 14), y0 + h - h * ease(f, diag, 14)]} c={RED} w={8} />}
      </g>
    </Scr>
  );
};
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const four = t(1, 'two and four');
  const k = ease(f, four, 18);
  const w = 280 + 80 * k, h = 220 - 40 * k;
  const cx = 1400, cy = 330;
  const x0 = cx - w / 2, y0 = cy - h / 2;
  const diag = t(2, 'diagonal');
  const end = lineEnd(scene, 5);
  return (
    <>
      <RectDraw cx={cx} cy={cy} w={w} h={h} diag={diag} fillLegs />
      {/* side labels: x and 6-x, then 2 and 4 */}
      <Label x={cx} y={cy - 32} size={52} weight={900} color={ORG} start={0} end={four}>area 8</Label>
      <Label x={cx} y={y0 - 84} size={60} weight={900} color={GRN} start={0} end={four}><Tex tex={T`6-x`} size={60} color={GRN} /></Label>
      <Label x={x0 + w + 54} y={cy - 40} size={60} weight={900} color={VIO} start={0} end={four}><Tex tex={T`x`} size={60} color={VIO} /></Label>
      <Label x={cx} y={y0 - 84} size={64} weight={900} color={GRN} start={four}>4</Label>
      <Label x={x0 + w + 54} y={cy - 42} size={64} weight={900} color={VIO} start={four}>2</Label>
      <EqSplit x={100} y={190} parts={[[T`x(6-x)`, t(0, 'x')], [T`=8`, t(0, 'equals eight', 1)]]} size={60} />
      <EqSplit x={100} y={290} parts={[[T`2+4=6`, four]]} size={60} />
      <EqSplit x={100} y={380} parts={[[T`2\times4=8`, four + 6]]} size={60} />
      <EqSplit x={100} y={490} parts={[[T`2^2+4^2=`, t(3, 'two')], [T`4+16`, t(3, 'is four', 1)], [T`=20`, t(3, 'twenty')]]} size={60} />
      <EqSplit x={100} y={600} parts={[[T`\sqrt{20}`, t(4, 'square root')], [T`=2\sqrt{5}`, at(scene, 5, 0)]]} size={64} lastColor={OK} />
      <ChoiceRow x={100} y={730} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cx = 1450, cy = 330, w = 320, h = 240;
  const x0 = cx - w / 2, y0 = cy - h / 2;
  const dg = t(1, 'diagonal');
  return (
    <>
      <RectDraw cx={cx} cy={cy} w={w} h={h} diag={dg} />
      <Label x={cx} y={y0 - 80} size={60} weight={900} color={GRN} start={t(0, 'x')}><Tex tex={T`x`} size={60} color={GRN} /></Label>
      <Label x={x0 + w + 46} y={cy - 40} size={60} weight={900} color={VIO} start={t(0, 'y')}><Tex tex={T`y`} size={60} color={VIO} /></Label>
      <Label x={cx - 70} y={cy - 30} size={60} weight={900} color={RED} start={dg + 10}><Tex tex={T`d`} size={60} color={RED} /></Label>
      <EqSplit x={100} y={180} parts={[[T`x+y`, t(0, 'x plus y')], [T`=6`, t(0, 'is six', 1)]]} size={60} />
      <EqSplit x={100} y={270} parts={[[T`xy`, t(0, 'x times y')], [T`=8`, t(0, 'is eight', 1)]]} size={60} />
      <EqSplit x={100} y={380} parts={[[T`d^2`, dg], [T`=x^2+y^2`, t(1, 'x squared')]]} size={60} />
      <EqSplit x={100} y={480} parts={[[T`(x+y)^2`, t(2, 'x plus y')], [T`=x^2+y^2`, t(2, 'is x squared', 1)], [T`+2xy`, t(2, 'plus two')]]} size={60} />
      <EqSplit x={100} y={600} parts={[[T`x^2+y^2=`, t(3, 'x squared')], [T`36`, t(3, 'thirty-six')], [T`-16`, t(3, 'sixteen')], [T`=20`, t(3, 'twenty')]]} size={60} />
      <EqSplit x={100} y={710} parts={[[T`d=\sqrt{20}`, t(4, 'root twenty')]]} size={68} color={OK} />
      <TexChip x={1130} y={560} start={t(3, 'thirty-six')} color={VIO} tex={T`6^2=36`} />
      <TexChip x={1500} y={560} start={t(3, 'sixteen')} color={GRN} tex={T`2\cdot8=16`} />
      <Chip x={1150} y={700} start={t(4, 'messy')} color={OK} size={52}>messy sides? use this</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; tex: string; strikeAt: number; chipAt?: number; children: React.ReactNode }> = ({ from, to = INF, tex, strikeAt, chipAt, children }) => (
  <Win from={from} to={to}>
    <Card x={100} y={140} w={1720} h={690} start={from} end={to} color={RED} />
    <TexChip x={160} y={175} start={chipAt ?? from + 4} color={RED} tex={tex} size={64} />
    <Strike x={150} y={212} w={tex.length > 6 ? 130 : 100} start={strikeAt} end={to} />
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const V3: View = { cx: 560, cy: 520, s: 1.25 };
  const mid = sliceAt(3);
  const midAt = t(1, 'middle');
  const sq = (cx: number, cy: number, sd: number) => `${cx - sd / 2},${cy - sd / 2} ${cx + sd / 2},${cy - sd / 2} ${cx + sd / 2},${cy + sd / 2} ${cx - sd / 2},${cy + sd / 2}`;
  return (
    <>
      {/* 4 */}
      <TrapCard from={0} to={L2} tex="4" chipAt={t(0, 'four')} strikeAt={t(0, 'square with')}>
        <Scr>
          {f >= t(0, 'a square') && <polygon points={sq(760, 500, 300)} fill={SLC} fillOpacity={0.3 * ease(f, t(0, 'a square'), 10)} stroke={ORG} strokeWidth={6} />}
          {f >= t(0, 'diagonal') && <Seg a={[610, 650]} b={[610 + 300 * ease(f, t(0, 'diagonal'), 14), 650 - 300 * ease(f, t(0, 'diagonal'), 14)]} c={RED} w={8} />}
        </Scr>
        <Label x={760} y={250} size={56} weight={900} start={t(0, 'a square')}>a square of area 8</Label>
        <TexChip x={1150} y={440} start={t(0, 'diagonal')} color={RED} tex={T`\text{diagonal}=4`} />
        <TexChip x={1150} y={560} start={t(0, 'area')} color={ORG} tex={T`\text{side}=\sqrt{8}`} />
      </TrapCard>
      {/* 3 root 2 */}
      <TrapCard from={L2} to={L3} tex={T`3\sqrt{2}`} chipAt={t(1, 'three root two', 0, 0)} strikeAt={t(1, 'gives')}>
        <FigSvg v={V3}>
          <Edges />
          <SliceShape pts={quad(mid)} fill={ease(f, midAt, 12)} />
        </FigSvg>
        <VLabels v={V3} />
        <TexChip x={1120} y={330} start={t(1, 'three by three')} color={ORG} tex={T`3\times3`} />
        <TexChip x={1120} y={450} start={t(1, 'area nine')} color={RED} tex={T`\text{area }9\neq8`} />
        <Chip x={1120} y={580} start={midAt} color={ORG} soft size={52}>only in the middle</Chip>
      </TrapCard>
      {/* 2 root 6 */}
      <TrapCard from={L3} to={L4} tex={T`2\sqrt{6}`} strikeAt={L3 + 125}>
        <FigSvg v={V3}>
          <Face pts={[B0, C0, D0]} c={RED} op={0.12 * ease(f, t(2, 'measured') , 10)} />
          <Edges />
          {f >= t(2, 'measured') && <Seg a={A0} b={lp(A0, G0, ease(f, t(2, 'measured'), 14))} c={RED} w={7} dash="12 9" />}
          <RMark v={V3} o={G0} p1={A0} p2={C0} start={t(2, 'height')} a={26} />
        </FigSvg>
        <VLabels v={V3} />
        <TexChip x={1100} y={330} start={t(2, 'height')} color={RED} tex={T`\text{height}=2\sqrt{6}`} />
        <Chip x={1100} y={470} start={t(2, 'instead')} color={VIO} soft size={52}>that's the height,</Chip>
        <Chip x={1100} y={570} start={t(2, 'instead')} color={VIO} soft size={52}>not the slice</Chip>
      </TrapCard>
      {/* 6 */}
      <TrapCard from={L4} tex="6" strikeAt={t(3, 'always')}>
        <Scr>
          <polygon points="1070,700 1430,700 1430,520 1070,520" fill={SLC} fillOpacity={0.28} />
          {f >= t(3, 'plus') && <polyline points="1070,700 1070,520 1430,520" fill="none" stroke={RED} strokeWidth={9} strokeDasharray="16 10" strokeLinecap="round" opacity={ease(f, t(3, 'plus'), 10)} />}
          {f >= t(3, 'a diagonal') && <Seg a={[1070, 700]} b={[1070 + 360 * ease(f, t(3, 'a diagonal'), 14), 700 - 180 * ease(f, t(3, 'a diagonal'), 14)]} c={OK} w={9} />}
        </Scr>
        <Label x={1030} y={580} size={60} weight={900} color={VIO} start={t(3, 'two plus')}>2</Label>
        <Label x={1250} y={431} size={60} weight={900} color={GRN} start={t(3, 'plus four', 1)}>4</Label>
        <TexChip x={190} y={470} start={t(3, 'two plus')} color={RED} tex={T`2+4=6`} />
        <Chip x={190} y={610} start={t(3, 'shorter')} color={OK} soft size={52}>diagonal: shorter than 2 + 4</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const V_VAR: View = { cx: 520, cy: 480, s: 1.2 };
const BLUE = '#3c83f6';
const VarFig: React.FC<{ v: View; diagAt: number }> = ({ v, diagAt }) => {
  const f = useCurrentFrame();
  const sl = quad(sliceAt(0.7));
  return (
    <>
      <FigSvg v={v}>
        <Edges base={BLUE} />
        <SliceShape pts={sl} />
        {f >= diagAt && <Seg a={sl[0]} b={sl[2]} c={ORG} w={6} dash="12 10" op={ease(f, diagAt, 10)} />}
      </FigSvg>
      <VLabels v={v} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eight = wf(scene, 0, 'eight');
  const dg = wf(scene, 1, 'diagonal');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VarFig v={V_VAR} diagAt={dg} />
      <EdgeNum v={V_VAR} text="8" pulse={f >= eight ? pls(f, eight) : 0} />
      <Chip x={1000} y={250} start={eight} color={VIO} soft size={60}>edge 8</Chip>
      <Chip x={1000} y={390} start={wf(scene, 1, 'fifteen')} color={ORG} soft size={60}>slice area 15</Chip>
      <Chip x={1000} y={530} start={dg} color={GRN} soft size={60}>diagonal?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarFig v={{ cx: 400, cy: 480, s: 1.1 }} diagAt={0} />
    <EdgeNum v={{ cx: 400, cy: 480, s: 1.1 }} text="8" />
    <Chip x={800} y={250} start={0} color={VIO} soft size={60}>edge 8</Chip>
    <Chip x={800} y={390} start={0} color={ORG} soft size={60}>slice area 15</Chip>
    <Chip x={800} y={530} start={0} color={GRN} soft size={60}>diagonal?</Chip>
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 3);
  const three = t(0, 'three'), five = t(0, 'five');
  const cx = 1400, cy = 360, w = 300, h = 180;
  const x0 = cx - w / 2, y0 = cy - h / 2;
  return (
    <>
      <RectDraw cx={cx} cy={cy} w={w} h={h} diag={t(2, 'diagonal')} fillLegs />
      <Label x={x0 + w + 46} y={cy - 34} size={64} weight={900} color={VIO} start={three}>3</Label>
      <Label x={cx} y={y0 - 84} size={64} weight={900} color={GRN} start={five}>5</Label>
      <EqSplit x={100} y={200} parts={[[T`x+y=8`, t(0, 'eight')]]} size={60} />
      <EqSplit x={100} y={300} parts={[[T`xy=15`, t(0, 'fifteen')]]} size={60} />
      <EqSplit x={100} y={400} parts={[[T`3+5=8`, three + 2]]} size={60} />
      <EqSplit x={100} y={500} parts={[[T`3\times5=15`, five + 2]]} size={60} />
      <EqSplit x={100} y={620} parts={[[T`3^2+5^2=`, t(1, 'three')], [T`9+25`, t(1, 'nine')], [T`=34`, t(1, 'thirty-four')]]} size={60} />
      <EqSplit x={100} y={740} parts={[[T`d=`, t(2, 'diagonal')], [T`\sqrt{34}`, t(3, 'square')]]} size={72} lastColor={OK} />
      <Confetti x={1400} y={620} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const V_REC: View = { cx: 520, cy: 480, s: 1.3 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = V_REC;
  const q = quad(ANS);
  const t = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const rect = t(0, 'rectangle');
  return (
    <>
      <FigSvg v={V}>
        <Edges gAB={0.8} gCD={0.8} />
        <SliceShape pts={q} />
        <Seg a={ANS.P} b={ANS.Q} c={GRN} w={9} />
        <Seg a={ANS.R} b={ANS.S} c={GRN} w={9} />
        <Seg a={ANS.P} b={ANS.S} c={VIO} w={9} />
        <Seg a={ANS.Q} b={ANS.R} c={VIO} w={9} />
        <RMark v={V} o={ANS.P} p1={ANS.Q} p2={ANS.S} start={rect} a={20} />
        <RMark v={V} o={ANS.Q} p1={ANS.P} p2={ANS.R} start={rect} a={20} />
        <RMark v={V} o={ANS.R} p1={ANS.Q} p2={ANS.S} start={rect} a={20} />
        <RMark v={V} o={ANS.S} p1={ANS.R} p2={ANS.P} start={rect} a={20} />
      </FigSvg>
      <VLabels v={V} />
      <Chip x={1000} y={230} start={t(0, 'a slice')} color={VIO} soft size={56}>slice ∥ two opposite edges</Chip>
      <Chip x={1000} y={360} start={rect} color={OK} size={80}>= rectangle</Chip>
      <EqSplit x={1000} y={560} parts={[[T`x+y=`, t(1, 'add up')], [T`\text{edge}`, t(1, 'edge')]]} size={72} color={GRN} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep carving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shape': ShapeScene,
  'sol1-right': RightScene,
  'sol1-sides': SidesScene,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tetrahedron with the pre-pause slice and a "?" diagonal. No answer, no choices.
export const Thumb: React.FC = () => {
  const sl = quad(sliceAt(0.7));
  const mp = lp(sl[0], sl[2], 0.5);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Cut', 'Between', <span key="u" style={{ color: RED }}>Two Edges</span>]}>
      <svg width={660} height={560} viewBox="700 275 520 441">
        <Seg a={A0} b={D0} c="#333" w={9} dash="16 12" />
        <Seg a={A0} b={C0} c="#333" w={9} />
        <Seg a={B0} b={C0} c="#333" w={9} />
        <Seg a={B0} b={D0} c="#333" w={9} />
        <Seg a={A0} b={B0} c={VIO} w={14} />
        <Seg a={C0} b={D0} c={GRN} w={14} />
        <polygon points={pstr(sl)} fill={SLC} fillOpacity={0.5} stroke={ORG} strokeWidth={9} strokeLinejoin="round" />
        <Seg a={sl[0]} b={sl[2]} c="#d97706" w={9} dash="16 12" />
        <text x={mp[0]} y={mp[1] - 34} fontSize={92} fontWeight={900} textAnchor="middle" fill={RED} style={{ fontFamily: 'inherit' }}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
