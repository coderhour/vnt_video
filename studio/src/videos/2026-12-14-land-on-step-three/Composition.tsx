import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-land-on-step-three';
const CHIME = `${SLUG}/sfx/fs-541985.mp3`; // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = `${SLUG}/sfx/fs-668355.mp3`;

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const NEU = '#e8eaf1';
const GRY = '#9aa3b8';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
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
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- text building blocks ----------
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.86, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={staticFileOf(CHIME)} volume={0.3} />
  </Sequence>
);
const staticFileOf = (p: string) => staticFile(p);

/** A line drawn between two points, growing from the first. */
const Link: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = GRY, w = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </svg>
  );
};

// ---------- the staircase (all SVG, absolute px) ----------
type Cfg = { n: number; sc: number; ox: number; oy: number };
type TokenSpec = { steps: number[]; at: number[]; color?: string; show?: number; hide?: number; dur?: number };
type ArcSpec = { a: number; b: number; start: number; end?: number; color?: string; dashed?: boolean; lift?: number };
type BadgeSpec = { step: number; text: string; start: number; dim?: boolean; pulse?: number };
type RingSpec = { step: number; start: number; color?: string; cross?: boolean };
type StairProps = {
  cfg: Cfg;
  start?: number;
  hl?: number[];
  dim?: number[];
  labels?: string[];
  labelColor?: string;
  glow?: { step: number; marks: [string, number][]; color?: string };
  tokens?: TokenSpec[];
  arcs?: ArcSpec[];
  badges?: BadgeSpec[];
  rings?: RingSpec[];
  sep?: { after: number; dx: number; start: number; end?: number };
  relabel?: { after: number; start: number; end?: number };
  view?: { x: number; y: number; w: number; h: number; pw: number; ph: number };
};

const Tok: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={color} stroke="#fff" strokeWidth={r * 0.14} />
    <circle cx={-r * 0.34} cy={-r * 0.2} r={r * 0.13} fill="#fff" />
    <circle cx={r * 0.34} cy={-r * 0.2} r={r * 0.13} fill="#fff" />
    <path d={`M ${-r * 0.4} ${r * 0.22} Q 0 ${r * 0.6} ${r * 0.4} ${r * 0.22}`} stroke="#fff" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" />
  </g>
);

const Stair: React.FC<StairProps> = (p) => {
  const f = useCurrentFrame();
  const { n, sc, ox, oy } = p.cfg;
  const X = (k: number) => ox + sc * (235 + 150 * k);
  const Y = (k: number) => oy + sc * (760 - 85 * k);
  const bot = oy + sc * 800;
  const start = p.start ?? 0;
  const sepOf = (k: number) => {
    const s = p.sep;
    if (!s || k <= s.after) return 0;
    return s.dx * ease(f, s.start, 16) * (s.end === undefined ? 1 : 1 - ease(f, s.end, 12));
  };
  const hl = p.hl ?? [];
  const dim = p.dim ?? [];
  const ks = Array.from({ length: n + 1 }, (_, k) => k);
  const gl = p.glow;
  const mark = gl ? [...gl.marks].filter(([, s]) => f >= s).pop() : undefined;
  const view = p.view;
  const svgProps = view
    ? { width: view.pw, height: view.ph, viewBox: `${view.x} ${view.y} ${view.w} ${view.h}`, style: { display: 'block' } as React.CSSProperties }
    : { width: 1920, height: 1080, viewBox: '0 0 1920 1080', style: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: ease(f, start, 10) } as React.CSSProperties };
  const lab = (k: number) => (p.labels ? p.labels[k] : k === 0 ? 'floor' : String(k));
  return (
    <svg {...svgProps}>
      {ks.map((k) => {
        const cx = X(k) + sepOf(k);
        const isGlow = gl?.step === k;
        const on = hl.includes(k);
        return (
          <g key={k} opacity={dim.includes(k) ? 0.4 : 1}>
            <rect x={cx - 75 * sc} y={Y(k)} width={150 * sc} height={bot - Y(k)} fill={isGlow ? 'rgba(12,194,129,0.25)' : on ? 'rgba(12,194,129,0.16)' : NEU} stroke="#cfd4e2" strokeWidth={4} />
            <line x1={cx - 75 * sc} y1={Y(k)} x2={cx + 75 * sc} y2={Y(k)} stroke={isGlow ? GRN : GRY} strokeWidth={isGlow ? 12 : 8} strokeLinecap="round" />
            <text x={k === 0 && sc < 0.7 ? cx - 10 : cx} y={k === 0 && sc < 0.7 ? bot + 52 : Y(k) + (k === 0 ? 50 : 60)} textAnchor="middle" fontSize={k === 0 ? 48 : 52} fontWeight={900} fill={p.labelColor ?? C.ink}>{lab(k)}</text>
            {p.relabel && k > p.relabel.after && (
              <text x={cx} y={Y(k) + 130} textAnchor="middle" fontSize={52} fontWeight={900} fill={VIO} opacity={ease(f, p.relabel.start, 14) * (p.relabel.end === undefined ? 1 : 1 - ease(f, p.relabel.end, 12))}>{k - p.relabel.after}</text>
            )}
          </g>
        );
      })}
      {p.sep && (
        <line x1={X(p.sep.after) + 75 * sc + p.sep.dx / 2} y1={Y(n) - 160 * sc - 50} x2={X(p.sep.after) + 75 * sc + p.sep.dx / 2} y2={bot + 14} stroke={VIO} strokeWidth={7} strokeDasharray="20 14" strokeLinecap="round"
          opacity={ease(f, p.sep.start, 14) * (p.sep.end === undefined ? 1 : 1 - ease(f, p.sep.end, 12))} />
      )}
      {gl && mark && (
        <text x={X(gl.step)} y={Y(gl.step) - (mark[0].length > 1 ? 118 : 108)} textAnchor="middle" fontSize={mark[0].length > 1 ? 52 : 92} fontWeight={900} fill={gl.color ?? GRN}
          opacity={ease(f, mark[1], 8)}>{mark[0]}</text>
      )}
      {(p.arcs ?? []).map((a, i) => {
        if (f < a.start || f >= (a.end ?? INF)) return null;
        const pr = a.dashed ? 1 : ease(f, a.start, 14);
        const x1 = X(a.a) + sepOf(a.a), y1 = Y(a.a) - 40 * sc - 8, x2 = X(a.b) + sepOf(a.b), y2 = Y(a.b) - 40 * sc - 8;
        const ctrl = (y1 + y2) / 2 - (a.lift ?? 220 * sc);
        const col = a.color ?? VIO;
        return (
          <g key={i} opacity={a.end === undefined ? 1 : 1 - ease(f, a.end - 7, 7)}>
            <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${ctrl} ${x2} ${y2}`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1}
              strokeDasharray={a.dashed ? '0.035 0.03' : `${pr} 1`} />
            {pr >= 1 && <circle cx={x2} cy={y2} r={11} fill={col} />}
          </g>
        );
      })}
      {(p.rings ?? []).map((r, i) => {
        if (f < r.start) return null;
        const cx = X(r.step) + sepOf(r.step), cy = Y(r.step) + 38;
        const s = pop(f, r.start);
        const col = r.color ?? RED;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
            <circle r={46} fill="none" stroke={col} strokeWidth={8} />
            {r.cross && <text x={58} y={-34} fontSize={64} fontWeight={900} fill={col}>✗</text>}
          </g>
        );
      })}
      {(p.tokens ?? []).map((t, i) => {
        if (f < (t.show ?? 0) || f >= (t.hide ?? INF)) return null;
        const dur = t.dur ?? 12;
        let j = -1;
        for (let m = 0; m < t.at.length; m++) if (f >= t.at[m]) j = m;
        const a = t.steps[Math.max(j, 0)];
        const b = j >= 0 ? t.steps[j + 1] : a;
        const e = j >= 0 ? ease(f, t.at[j], dur) : 0;
        const x = X(a) + (X(b) - X(a)) * e;
        const y = Y(a) + (Y(b) - Y(a)) * e - 38 * Math.max(sc, 0.7) - Math.sin(Math.PI * e) * (28 + 42 * Math.abs(b - a)) * Math.max(sc, 0.7);
        return <Tok key={i} x={x} y={y} r={34 * Math.max(sc, 0.7)} color={t.color ?? GRN} />;
      })}
      {(p.badges ?? []).map((b, i) => {
        if (f < b.start) return null;
        const cx = X(b.step) + sepOf(b.step), cy = Y(b.step) - 112 * Math.max(sc, 0.75);
        const w = Math.max(88, b.text.length * 34 + 52);
        const pl = b.pulse !== undefined ? 0.28 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - b.pulse) / 22))) : 0;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${Math.min(1.1, pop(f, b.start)) + pl})`} opacity={b.dim ? 0.5 : 1}>
            <rect x={-w / 2} y={-35} width={w} height={70} rx={35} fill={GRN} />
            <text y={19} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">{b.text}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- configs ----------
const SB: Cfg = { n: 6, sc: 0.85, ox: -50, oy: 20 };
const SB7: Cfg = { n: 7, sc: 0.7, ox: -60, oy: 130 };
const gX = (c: Cfg, k: number) => c.ox + c.sc * (235 + 150 * k);
const gY = (c: Cfg, k: number) => c.oy + c.sc * (760 - 85 * k);

// ---------- question card and choice chips ----------
const CH = [T`\dfrac{3}{13}`, T`\dfrac{1}{2}`, T`\dfrac{8}{13}`, T`\dfrac{9}{13}`, T`\dfrac{10}{13}`];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; mRead?: number[] }> = ({ x = 60, y = 150, w, sz = 48, mRead = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (mRead[i] === undefined ? <span>{c}</span> : <Mark on={mRead[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Lily picks {mk(1, 'at random')} one of all the ways to {mk(0, 'climb 6 steps')}, going up {mk(2, '1 or 2 steps each move')}. {mk(3, 'Every way is equally likely.')} What is the probability that she {mk(4, 'stands on step 3')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = 0, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? 1 + 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - greenAt) / 22))) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontWeight: 900, fontSize: 48, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <div style={{ position: 'absolute', top: -30, right: -24, width: 60, height: 60, borderRadius: '50%', background: OK, border: '4px solid #fff', color: '#fff', fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>}
          </div>
        );
      })}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = VIO, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};

// ---------- intro ----------
const SI: Cfg = { n: 6, sc: 1, ox: 100, oy: 0 };
const Intro: SceneComponent = () => (
  <Stair cfg={SI} glow={{ step: 3, marks: [['?', 0]] }}
    tokens={[
      { steps: [0, 1, 3, 5, 6], at: [8, 24, 40, 56], hide: 76 },
      { steps: [0, 2, 4, 5, 6], at: [80, 96, 112, 128], show: 76, color: VIO },
    ]}
    arcs={[{ a: 2, b: 4, start: 96, color: VIO }]} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cfg: Cfg = { n: 6, sc: 1 - 0.4 * k, ox: 100 - 116 * k, oy: 200 * k };
  const pulses = [
    wf(scene, 4, 'three over thirteen'), wf(scene, 4, 'one over two'), wf(scene, 4, 'eight over thirteen'),
    wf(scene, 4, 'nine over thirteen'), wf(scene, 4, 'ten over thirteen'),
  ];
  const mRead = [wf(scene, 1, 'six steps'), wf(scene, 2, 'at random'), wf(scene, 1, 'one or two'), wf(scene, 2, 'every way'), wf(scene, 3, 'stands on')];
  return (
    <>
      <Stair cfg={cfg} glow={{ step: 3, marks: [['?', 0]] }} tokens={[{ steps: [6], at: [], color: VIO }]} />
      <QCard x={800} y={150} w={1080} mRead={mRead} />
      <ChoiceRow x={800} y={520} size={56} pulses={pulses} gap={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const nums = sq(scene, 0, 'two one two one', 'like');
  const jump = sq(scene, 2, 'two to four');
  return (
    <>
      <Stair cfg={SB}
        glow={{ step: 3, marks: [['?', 0], ['stands here ✓', wf(scene, 1, 'ends there')], ['', L2]] }}
        tokens={[
          { steps: [0, 2, 3, 5, 6], at: nums.map((v) => v - 4), hide: L1 },
          { steps: [0, 1, 3], at: [L1 + 4, L1 + 24], show: L1, hide: L2 },
          { steps: [0, 2, 4], at: [L2 + 2, jump[1]], show: L2, dur: 14 },
        ]}
        arcs={[{ a: 2, b: 4, start: jump[1], color: VIO }]} />
      {['2', '1', '2', '1'].map((t, i) => <Dot key={i} x={1070 + i * 110} y={200} start={nums[i]}>{t}</Dot>)}
      <Label x={1070} y={320} start={wf(scene, 0, 'each different list')}>one list = one way</Label>
      <Label x={gX(SB, 3)} y={gY(SB, 3) - 270} center start={jump[2]} color={RED}>jumps over ✗</Label>
      <Label x={1070} y={470} start={wf(scene, 3, 'every way')} end={INF}>
        every <span style={{ color: GRN, fontSize: 64 }}>WAY</span> equally likely
      </Label>
      <div style={{ position: 'absolute', left: 1070, top: 590, width: 96, height: 96, borderRadius: '50%', background: AMB, border: '6px solid #d98a00', opacity: ease(useCurrentFrame(), wf(scene, 3, 'flip a coin'), 10) }} />
      <Strike x={1050} y={635} w={136} start={wf(scene, 3, 'flip a coin', 2)} />
      <Label x={1200} y={605} start={wf(scene, 3, 'flip a coin')} color={RED}>no coin flips</Label>
    </>
  );
};

const QStair: React.FC<{ n?: number }> = ({ n = 6 }) => {
  const cfg: Cfg = n === 6 ? { n: 6, sc: 0.45, ox: 888, oy: 400 } : { n: 7, sc: 0.45, ox: -12, oy: 400 };
  return <Stair cfg={cfg} glow={{ step: n === 6 ? 3 : 4, marks: [['?', 0]] }} />;
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={140} />
    <ChoiceRow x={60} y={540} size={56} />
    <QStair />
    <Countdown scene={scene} seconds={5} x={1690} y={590} tick={staticFileOf(TICK)} />
  </>
);

// ---------- solution 1: the ladder ----------
const LD = [1, 2, 3, 5, 8, 13];
const Ladder: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const bs = [
    wf(scene, 1, 'just one way'), wf(scene, 1, 'a single two', 2), wf(scene, 2, 'three ways', 0, -4),
    sq(scene, 4, 'five', 'three plus two')[0], sq(scene, 4, 'eight', 'five plus three')[0], sq(scene, 5, 'thirteen', 'eight plus five')[0],
  ];
  const X0 = 1060;
  const p2 = wf(scene, 1, 'one plus one');
  return (
    <>
      <Stair cfg={SB}
        badges={LD.map((v, i) => ({ step: i + 1, text: String(v), start: bs[i] }))}
        arcs={[
          { a: 3, b: 4, start: wf(scene, 3, 'one step'), end: L4, color: GRN, lift: 70 },
          { a: 2, b: 4, start: wf(scene, 3, 'or two'), end: L4, color: VIO },
        ]} />
      <Label x={X0} y={170} start={wf(scene, 0, 'count the ways')}>ways to reach each step</Label>
      {/* L2 */}
      <Label x={X0} y={270} start={wf(scene, 1, 'step two')} end={L3}>step 2</Label>
      <Eq x={X0 + 190} y={262} start={p2} end={L3} tex={T`1 + 1`} />
      <Eq x={X0 + 480} y={262} start={wf(scene, 1, 'a single two')} end={L3} tex={T`2`} />
      {/* L3 */}
      <Label x={X0} y={400} start={wf(scene, 2, 'step three')} end={L3}>step 3</Label>
      <Eq x={X0 + 190} y={390} start={wf(scene, 2, 'one plus one plus one')} end={L3} tex={T`1 + 1 + 1`} />
      <Eq x={X0 + 190} y={470} start={wf(scene, 2, 'one plus two')} end={L3} tex={T`1 + 2`} />
      <Eq x={X0 + 190} y={550} start={wf(scene, 2, 'two plus one')} end={L3} tex={T`2 + 1`} />
      {/* L4 rule */}
      <Label x={X0} y={270} start={wf(scene, 3, 'last move')} end={L4} w={800} size={48}>
        <span style={{ color: GRN }}>last move 1</span> comes from the step below, <span style={{ color: VIO }}>last move 2</span> from two below
      </Label>
      <Label x={X0} y={470} start={wf(scene, 3, 'add the ways')} end={L4} w={800} size={52} weight={900}>
        ways to a step = ways one below + ways two below
      </Label>
      {/* L5 */}
      <EqSplit x={X0} y={260} parts={[[T`3 + 2 =`, sq(scene, 4, 'three plus two')[0]], [T`5`, bs[3]]]} end={INF} />
      <EqSplit x={X0} y={360} parts={[[T`5 + 3 =`, sq(scene, 4, 'five plus three', 'step five')[0]], [T`8`, bs[4]]]} end={INF} />
      <EqSplit x={X0} y={460} parts={[[T`8 + 5 =`, sq(scene, 5, 'eight plus five')[0]], [T`13`, bs[5]]]} end={INF} />
      <Chip x={X0} y={590} start={wf(scene, 5, 'thirteen', 0, 0, 1)} color={GRN} size={56}>13 ways up</Chip>
    </>
  );
};

// ---------- solution 1: the split ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end6 = lineEnd(scene, 6);
  const fin = [1, 2, 3, 5, 8, 13].map((v, i) => ({ step: i + 1, text: String(v), start: -50, pulse: i === 2 ? wf(scene, 1, 'three ways') : undefined }));
  const LX = 1060, RX = 1560;
  const rowY = [330, 410, 490];
  const lst = [T`1 + 1 + 1`, T`1 + 2`, T`2 + 1`];
  const lw = wf(scene, 3, 'any first part');
  const climb = [1, 2, 1, 2];
  return (
    <>
      <Stair cfg={SB} badges={fin}
        hl={f < L4 ? (f >= L1 ? [0, 1, 2, 3] : []) : []}
        dim={f >= L1 && f < L2 ? [4, 5, 6] : []}
        sep={{ after: 3, dx: 54, start: wf(scene, 0, 'cut') }}
        relabel={{ after: 3, start: wf(scene, 2, 'fresh') }}
        tokens={[{ steps: [0, 1, 3, 4, 6], at: [L4 + 6, L4 + 26, L4 + 50, L4 + 70], show: L4, hide: L5 }]} />
      <Label x={LX} y={170} start={wf(scene, 0, 'cut')} end={L1}>cut at step 3</Label>
      {/* L2: lower part */}
      <Label x={LX} y={235} start={wf(scene, 1, 'floor to step three')} end={L4}>floor → 3</Label>
      {lst.map((t, i) => <Eq key={i} x={LX} y={rowY[i]} start={wf(scene, 1, 'three ways') + i * 7} end={L4} tex={t} />)}
      {/* L3: upper part */}
      <Label x={RX} y={235} start={wf(scene, 2, 'step three to step six')} end={L4}>3 → 6</Label>
      {lst.map((t, i) => <Eq key={i} x={RX} y={rowY[i]} start={wf(scene, 2, 'three ways again') + i * 7} end={L4} tex={t} />)}
      {/* L4: the 3 x 3 web */}
      {[0, 1, 2].map((i) => [0, 1, 2].map((j) => (
        <Link key={`${i}${j}`} x1={LX + 300} y1={rowY[i] + 36} x2={RX - 20} y2={rowY[j] + 36} start={lw + i * 24 + j * 3} end={L4} color={i === 0 ? GRN : i === 1 ? VIO : AMB} w={4} />
      )))}
      <EqSplit x={LX} y={585} end={L4} parts={[[T`3 \times 3 =`, wf(scene, 3, 'three times three')], [T`9`, wf(scene, 3, 'nine climbs')]]} />
      {/* L5: one climb cut in two */}
      <Win from={L4} to={L5}>
        <Label x={LX} y={170} start={0} size={52}>one climb:</Label>
        {climb.map((t, i) => <Dot key={i} x={LX + 280 + i * 100} y={160} start={L4 + 6 + i * 20}>{t}</Dot>)}
        <Eq x={LX} y={330} start={wf(scene, 4, 'cuts in')} tex={T`1 + 2 \quad | \quad 1 + 2`} />
        <Chip x={LX + 640} y={325} start={wf(scene, 4, 'cuts in', 0, 12)} color={OK} size={52}>✓</Chip>
        <Label x={LX} y={450} start={wf(scene, 4, 'only one way')} w={800}>each climb cuts one way</Label>
      </Win>
      {/* L6/L7 */}
      <Eq x={LX} y={230} start={wf(scene, 5, 'divide')} tex={T`\dfrac{\text{good ways}}{\text{all ways}}`} size={64} />
      <Eq x={LX + 520} y={248} start={wf(scene, 6, 'nine over thirteen')} tex={T`= \dfrac{9}{13}`} size={72} color={OK} />
      <ChoiceRow x={1030} y={700} size={48} greenAt={end6} gap={8} />
      <Confetti x={1580} y={760} start={end6} seed={7} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const X0 = 1060;
  const jump = wf(scene, 1, 'jump');
  const sq13 = Array.from({ length: 13 }, (_, i) => i);
  const sqs = wf(scene, 4, 'same nine');
  return (
    <>
      <Stair cfg={SB}
        tokens={[{ steps: [0, 2, 4], at: [at(scene, 1, 0.05), jump], show: at(scene, 1), dur: 14 }]}
        arcs={[{ a: 2, b: 4, start: jump, color: VIO }]}
        rings={[{ step: 3, start: jump + 10, cross: true }]}
        badges={[{ step: 2, text: '2', start: wf(scene, 2, 'two ways reach'), dim: true }]} />
      <Label x={X0} y={170} start={wf(scene, 0, 'miss')}>count the <span style={{ color: VIO }}>MISSES</span></Label>
      {/* L3 */}
      <Win from={wf(scene, 2, 'two ways reach')} to={L4}>
        <Label x={X0} y={270} start={0} size={52}>to step 2</Label>
        <Label x={X0 + 460} y={270} start={0} size={52}>4 to 6</Label>
      </Win>
      <Eq x={X0} y={350} start={wf(scene, 2, 'two ways reach')} end={L4} tex={T`1 + 1`} />
      <Eq x={X0} y={430} start={wf(scene, 2, 'two ways reach', 1, 6)} end={L4} tex={T`2`} />
      <Eq x={X0 + 460} y={350} start={wf(scene, 2, 'one plus one')} end={L4} tex={T`1 + 1`} />
      <Eq x={X0 + 460} y={430} start={wf(scene, 2, 'a single two')} end={L4} tex={T`2`} />
      {/* L4 */}
      <EqSplit x={X0} y={540} end={L4} parts={[[T`2 \times 2 =`, wf(scene, 3, 'two times two')], [T`4`, wf(scene, 3, 'is four')]]} />
      <Label x={X0} y={640} start={wf(scene, 3, 'jump over')} end={L4} color={VIO} w={800}>jumps over step 3</Label>
      {/* L5 */}
      <EqSplit x={X0} y={270} end={INF} parts={[[T`13 - 4 =`, wf(scene, 4, 'thirteen minus four')], [T`9`, wf(scene, 4, 'is nine')]]} />
      {sq13.map((i) => {
        const col = i < 9 ? OK : VIO;
        return <Sq key={i} x={X0 + i * 60} y={410} start={sqs + i * 3} color={col} />;
      })}
      {/* L6 */}
      <Chip x={X0} y={560} start={wf(scene, 5, 'when would you')} color={VIO} size={56}>When to use it</Chip>
      <Label x={X0} y={670} start={wf(scene, 5, 'when the misses')} w={800} size={52}>the misses are fewer and easier to list</Label>
    </>
  );
};
const Sq: React.FC<{ x: number; y: number; start: number; end?: number; color: string }> = ({ x, y, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 50, height: 50, borderRadius: 10, background: color, transform: `scale(${pop(f, start)})` }} />;
};

// ---------- traps ----------
const HEADS = [T`\dfrac{3}{13}`, T`\dfrac{1}{2}`, T`\dfrac{10}{13}`, T`\dfrac{8}{13}`];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = [0, at(scene, 3), at(scene, 5), at(scene, 7)];
  const gEnd = [at(scene, 3), at(scene, 5), at(scene, 7), INF];
  const cur = f >= g[3] ? 3 : f >= g[2] ? 2 : f >= g[1] ? 1 : 0;
  const strikeAt = [g[1] - 30, g[2] - 30, g[3] - 30, lineEnd(scene, 7) - 20];
  const BX = 60, BY = 325;
  const stair: Cfg = { n: 6, sc: 0.6, ox: 34, oy: 305 };
  const sq9 = Array.from({ length: 13 }, (_, i) => i);
  return (
    <>
      {HEADS.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: 60 + i * 450, top: 140, width: 420, height: 180, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: f >= g[i] ? (cur === i ? 1 : 0.4) : 0, transform: `translateY(${(1 - ease(f, g[i], 10)) * 14}px)` }}>
          <Tex tex={h} size={56} />
        </div>
      ))}
      {HEADS.map((_, i) => <Strike key={i} x={80 + i * 450} y={232} w={380} start={strikeAt[i]} />)}
      {/* body cards */}
      {[0, 1, 2, 3].map((i) => (
        <Win key={i} from={g[i]} to={gEnd[i]}>
          <div style={{ position: 'absolute', left: BX, top: BY, width: 1800, height: 515, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        </Win>
      ))}
      {/* 3/13 */}
      <Label x={120} y={390} size={64} start={wf(scene, 0, 'ways to reach')} end={g[1]} w={1600}>only the <span style={{ color: RED }}>ways UP</span> to step 3</Label>
      <Chip x={120} y={540} start={wf(scene, 1, 'three ways')} end={g[1]} color={VIO} size={64}>× 3 ways on</Chip>
      <EqSplit x={120} y={670} end={g[1]} parts={[[T`3 \times 3 =`, wf(scene, 2, 'multiply')], [T`9`, wf(scene, 2, 'multiply', 0, 40)]]} lastColor={OK} size={64} />
      {/* 1/2 */}
      <Box x={120} y={380} w={560} start={wf(scene, 3, 'lands')} end={wf(scene, 4, 'nine climbs')} label="lands" f={f} />
      <Box x={1000} y={380} w={560} start={wf(scene, 3, 'jumps over')} end={wf(scene, 4, 'nine climbs')} label="jumps" f={f} />
      <Eq x={840} y={400} start={wf(scene, 3, 'two cases')} end={wf(scene, 4, 'nine climbs')} tex={T`\dfrac{1}{2}`} size={80} center />
      {sq9.map((i) => (
        <Sq key={i} x={120 + i * 66} y={600} start={wf(scene, 4, i < 9 ? 'nine climbs' : 'four jump', 0, 0) + (i < 9 ? i : i - 9) * 3} end={g[2]} color={i < 9 ? OK : VIO} />
      ))}
      <Label x={120} y={690} start={wf(scene, 4, 'nine climbs')} end={g[2]} color={OK}>9 land</Label>
      <Label x={700} y={690} start={wf(scene, 4, 'four jump')} end={g[2]} color={VIO}>4 jump</Label>
      {/* 10/13 */}
      <Win from={g[2]} to={g[3]}>
        <Stair cfg={stair} labels={['1', '2', '3', '4', '5', '6', '7']} labelColor={RED} hl={[2]} />
      </Win>
      <Label x={820} y={370} start={wf(scene, 5, 'floor as step one')} end={g[3]} color={RED} w={950} size={52}>floor = "1" so every label shifts up</Label>
      <Label x={820} y={500} start={wf(scene, 6, 'step two')} end={g[3]} color={RED} w={950} size={52}>the "3" is really step 2</Label>
      <EqSplit x={820} y={590} end={g[3]} parts={[[T`2 \times 5 =`, wf(scene, 6, 'two ways up', 2) - 2], [T`10`, wf(scene, 6, 'is ten')]]} lastColor={RED} />
      <Label x={820} y={690} start={wf(scene, 6, 'two ways up')} end={g[3]} w={950} size={48}>2 ways up, 5 ways from 2 to 6</Label>
      {/* 8/13 */}
      <Win from={g[3]} to={INF}>
        <Stair cfg={stair} hl={[5]} labelColor={C.ink} />
      </Win>
      <EqSplit x={820} y={400} parts={[[T`8 \times 1 =`, wf(scene, 7, 'eight ways up')], [T`8`, wf(scene, 7, 'one way on')]]} lastColor={RED} />
      <Label x={820} y={520} start={wf(scene, 7, 'step five')} w={950} size={52} color={RED}>that is step 5's chance</Label>
    </>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; label: string; f: number }> = ({ x, y, w, start, end = INF, label, f }) => {
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${label === 'lands' ? OK : VIO}`, background: label === 'lands' ? 'rgba(33,196,93,0.12)' : 'rgba(123,97,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{label}</div>;
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; s2: number }> = ({ x, y, w, s2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Lily climbs 7 steps, going up 1 or 2 steps each move.
      <span style={{ opacity: ease(f, s2, 10) }}> Every way is equally likely. What is the probability that she stands on step 4?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const v1 = at(scene, 1);
  return (
    <>
      <Stair cfg={SB7} glow={{ step: 4, marks: [['?', wf(scene, 1, 'step four')]] }} />
      <VCard x={960} y={200} w={900} s2={v1} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} s2={0} />
    <QStair n={7} />
    <Countdown scene={scene} seconds={5} x={1690} y={590} tick={staticFileOf(TICK)} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const RX = 960;
  const bs = [1, 2, 3, 5, 8, 13].map((v, i) => ({ step: i + 1, text: String(v), start: 6 + i * 3 }));
  const t21 = sq(scene, 0, 'twenty-one')[0];
  const fr = sq(scene, 4, 'fifteen')[0];
  return (
    <>
      <Stair cfg={SB7}
        badges={[
          ...bs,
          { step: 7, text: '21', start: t21 },
        ]}
        sep={{ after: 4, dx: 46, start: wf(scene, 1, 'up to'), end: L3 }}
        relabel={{ after: 4, start: wf(scene, 1, 'from four'), end: L3 }}
        arcs={[{ a: 3, b: 5, start: wf(scene, 3, 'three ways to step three'), color: VIO, lift: 150 }]} />
      <EqSplit x={RX} y={190} parts={[[T`8 + 13 =`, sq(scene, 0, 'eight plus thirteen')[0]], [T`21`, t21]]} end={L1} />
      <Label x={RX} y={190} start={wf(scene, 1, 'up to step four')} end={L2} w={880} size={52}>up to 4: 5 ways</Label>
      <Label x={RX} y={290} start={wf(scene, 1, 'from four')} end={L2} w={880} size={52}>4 to 7: 3 ways</Label>
      <EqSplit x={RX} y={190} parts={[[T`5 \times 3 =`, sq(scene, 2, 'five times three')[0]], [T`15`, sq(scene, 2, 'fifteen')[0]]]} lastColor={OK} end={L4} />
      <EqSplit x={RX} y={330} parts={[[T`3 \times 2 =`, sq(scene, 3, 'times')[0] - 8], [T`6`, sq(scene, 3, 'is six')[1] ?? 0]]} end={L4} />
      <EqSplit x={RX} y={450} parts={[[T`21 - 6 =`, sq(scene, 3, 'twenty-one')[0]], [T`15`, sq(scene, 3, 'is fifteen')[1]]]} end={L4} />
      <EqSplit x={RX} y={250} size={96} parts={[[T`\dfrac{15}{21}`, fr]]} end={INF} />
      <Chip x={RX + 330} y={240} start={sq(scene, 4, 'top')[0]} color={VIO} size={52}>÷ 3</Chip>
      <Chip x={RX + 330} y={350} start={sq(scene, 4, 'bottom')[0]} color={VIO} size={52}>÷ 3</Chip>
      <EqSplit x={RX + 560} y={250} size={96} parts={[[T`= \dfrac{5}{7}`, wf(scene, 5, 'five over seven')]]} lastColor={OK} />
      <Chip x={RX + 600} y={470} start={end} color={OK} size={80}>5/7</Chip>
      <Confetti x={RX + 700} y={470} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={150} center start={wf(scene, 0, 'the big idea')} end={L3} size={64} weight={900}>Pass through a step:</Label>
      <Chip x={960} y={270} center start={wf(scene, 0, 'ways up to it')} end={L3} color={GRN} size={60}>(ways up to it)</Chip>
      <Label x={960} y={380} center start={wf(scene, 0, 'multiply')} end={L3} size={96} weight={900} color={VIO}>×</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'ways on from it')} end={L3} color={VIO} size={60}>(ways on from it)</Chip>
      <Label x={960} y={640} center start={wf(scene, 1, 'divide')} end={L3 + 400} size={72} weight={900} color={GRN}>÷ all the ways = probability</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you on the next climb!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ladder': Ladder,
  'sol1-split': Split,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 6-step staircase, step 3 glowing "?", a dashed arc over it. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Touch It', <span key="u" style={{ color: RED }}>or Jump?</span>]}>
    <Stair cfg={{ n: 6, sc: 1, ox: 0, oy: 0 }} glow={{ step: 3, marks: [['?', -10]] }}
      tokens={[{ steps: [2], at: [] }]}
      arcs={[{ a: 2, b: 4, start: 0, dashed: true, lift: 360 }]}
      view={{ x: 130, y: 130, w: 1120, h: 720, pw: 680, ph: 437 }} />
  </ThumbFrame>
);

export type { Scene };
void clamp;
