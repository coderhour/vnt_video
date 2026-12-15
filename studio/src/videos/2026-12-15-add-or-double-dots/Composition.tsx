import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-add-or-double-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const DARK = '#333333';
const RED = C.red;
const GREY = '#c9ccd1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (space-separated lowercase words, as in words.json) in line i; `skip` = word offset inside the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (nth ${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- the 10 x 10 dot grid ----------
const STEP = 64;
const GX = 180;
const GY = 194; // (1,1) is at (180, 770); (10,10) at (756, 194)
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
type DK = 'g1' | 'g2' | 'g4' | 'g8' | 'red' | 'ring' | 'ringv' | 'ringa';
type Dot = { a: number; b: number; s: number; k: DK; e?: number; from?: [number, number]; dur?: number };
type Arr = { a1: number; b1: number; a2: number; b2: number; s: number; c: string; e?: number };
const KCOL: Record<DK, string> = { g1: GRN, g2: VIO, g4: AMB, g8: DARK, red: RED, ring: GRN, ringv: VIO, ringa: AMB };

const stag = (list: [number, number][], start: number, gap: number, k: DK, e?: number): Dot[] => list.map(([a, b], i) => ({ a, b, s: start + i * gap, k, e }));
const ALL: [number, number][] = [];
for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) ALL.push([a, b]);
const pairsBy = (g: number) => ALL.filter(([a, b]) => gcd(a, b) === g);

type GridProps = { gx: number; gy: number; sc: number; dots?: Dot[]; arrows?: Arr[]; axes?: 'all' | 'ends' | 'none'; axesAt?: number; flash?: [number, number]; pulse?: [number, number][]; noStart?: boolean };
const Grid: React.FC<GridProps> = ({ gx, gy, sc, dots = [], arrows = [], axes = 'all', axesAt = 0, flash, pulse = [], noStart = false }) => {
  const f = useCurrentFrame();
  const X = (a: number) => gx + (a - 1) * STEP * sc;
  const Y = (b: number) => gy + (10 - b) * STEP * sc;
  const rg = Math.max(6, 9 * sc);
  const rc = Math.max(10, 13 * sc);
  const ax = ease(f, axesAt, 10);
  const fl = flash && f >= flash[0] && f < flash[1];
  const showN = (n: number) => axes === 'all' || (axes === 'ends' && (n === 1 || n === 10));
  const pulsing = pulse.some(([s, e]) => f >= s && f < e);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      {ALL.map(([a, b]) => (
        <circle key={`${a}-${b}`} cx={X(a)} cy={Y(b)} r={rg} fill={GREY} />
      ))}
      {axes !== 'none' &&
        Array.from({ length: 10 }, (_, i) => i + 1).filter(showN).map((n) => (
          <g key={n} opacity={ax}>
            <text x={X(n)} y={Y(1) + (sc >= 0.9 ? 56 : 44)} fontSize={48} fontWeight={fl ? 900 : 800} fill={fl ? VIO : '#8a91a0'} textAnchor="middle" dominantBaseline="central">{n}</text>
            <text x={X(1) - (sc >= 0.9 ? 34 : 26)} y={Y(n)} fontSize={48} fontWeight={fl ? 900 : 800} fill={fl ? VIO : '#8a91a0'} textAnchor="end" dominantBaseline="central">{n}</text>
          </g>
        ))}
      {arrows.map((ar, i) => {
        if (f < ar.s || (ar.e !== undefined && f >= ar.e)) return null;
        const p = ease(f, ar.s, 14);
        const x1 = X(ar.a1), y1 = Y(ar.b1), x2 = X(ar.a2), y2 = Y(ar.b2);
        const L = Math.hypot(x2 - x1, y2 - y1);
        const ux0 = (x2 - x1) / L, uy0 = (y2 - y1) / L;
        const sx = x1 + ux0 * 20 * sc, sy = y1 + uy0 * 20 * sc;
        const tx = x2 - ux0 * 22 * sc, ty = y2 - uy0 * 22 * sc;
        const far = Math.abs(ar.a2 - ar.a1) > 1 || Math.abs(ar.b2 - ar.b1) > 1;
        const horiz = Math.abs(ar.a2 - ar.a1) >= Math.abs(ar.b2 - ar.b1);
        const cxp = far ? (sx + tx) / 2 + (horiz ? 0 : -80) : (sx + tx) / 2;
        const cyp = far ? (sy + ty) / 2 + (horiz ? -80 : 0) : (sy + ty) / 2;
        const qx = sx + (cxp - sx) * p, qy = sy + (cyp - sy) * p;
        const ex = (1 - p) * (1 - p) * sx + 2 * (1 - p) * p * cxp + p * p * tx;
        const ey = (1 - p) * (1 - p) * sy + 2 * (1 - p) * p * cyp + p * p * ty;
        let ux = ex - qx, uy = ey - qy;
        const ul = Math.hypot(ux, uy) || 1;
        ux /= ul; uy /= ul;
        const hx = ex, hy = ey;
        const hs = 16;
        const px = -uy, py = ux;
        const fade = ar.e !== undefined ? 1 - ease(f, ar.e - 8, 8) : 1;
        return (
          <g key={i} opacity={fade}>
            <path d={`M ${sx} ${sy} Q ${qx} ${qy} ${ex} ${ey}`} fill="none" stroke={ar.c} strokeWidth={6} strokeLinecap="round" />
            <polygon points={`${hx + ux * hs},${hy + uy * hs} ${hx - ux * 2 + px * 11},${hy - uy * 2 + py * 11} ${hx - ux * 2 - px * 11},${hy - uy * 2 - py * 11}`} fill={ar.c} opacity={p > 0.7 ? 1 : 0} />
          </g>
        );
      })}
      {dots.map((d, i) => {
        if (f < d.s || (d.e !== undefined && f >= d.e)) return null;
        const p = pop(f, d.s);
        const t = d.from ? ease(f, d.s, d.dur ?? 22) : 1;
        const cx = d.from ? X(d.from[0]) + (X(d.a) - X(d.from[0])) * t : X(d.a);
        const cy = d.from ? Y(d.from[1]) + (Y(d.b) - Y(d.from[1])) * t : Y(d.b);
        const fade = d.e !== undefined ? 1 - ease(f, d.e - 8, 8) : 1;
        const col = KCOL[d.k];
        const isRing = d.k === 'ring' || d.k === 'ringv' || d.k === 'ringa';
        const r = rc * Math.min(1.15, p);
        const x = Math.max(4, 5 * sc);
        return (
          <g key={i} opacity={fade}>
            <circle cx={cx} cy={cy} r={r} fill={isRing ? '#fff' : col} stroke={isRing ? col : d.k === 'g8' ? '#8a91a0' : 'none'} strokeWidth={isRing ? 5 : 3} />
            {d.k === 'red' && (
              <>
                <line x1={cx - x} y1={cy - x} x2={cx + x} y2={cy + x} stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
                <line x1={cx - x} y1={cy + x} x2={cx + x} y2={cy - x} stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
              </>
            )}
          </g>
        );
      })}
      {!noStart && (
        <g>
          {pulsing && <circle cx={X(1)} cy={Y(1)} r={rc + (10 + 12 * (0.5 + 0.5 * Math.sin(f / 5))) * sc} fill="none" stroke={GRN} strokeWidth={4} opacity={0.6} />}
          <circle cx={X(1)} cy={Y(1)} r={rc} fill={GRN} />
        </g>
      )}
    </svg>
  );
};

// ---------- move chips ----------
const MoveRow: React.FC<{ x: number; y: number; start: number; end?: number; label: string; color: string; t1: string; t2: string; hot?: [number, number] }> = ({ x, y, start, end = INF, label, color, t1, t2, hot }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = hot && f >= hot[0] && f < hot[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: 56, fontWeight: 900, color, width: 215 }}>{label}</span>
      {[t1, t2].map((t, i) => (
        <span key={i} style={{ background: color, borderRadius: 999, padding: '6px 28px', boxShadow: h ? `0 0 0 8px ${color}44` : 'none', transform: h ? 'scale(1.06)' : 'none' }}>
          <Tex tex={t} size={52} color="#fff" />
        </span>
      ))}
    </div>
  );
};

// ---------- question card + choices ----------
const Hl: React.FC<{ win?: [number, number]; col: string; children: React.ReactNode }> = ({ win, col, children }) => {
  const f = useCurrentFrame();
  const on = win && f >= win[0] && f < win[1];
  return <span style={{ background: on ? `${col}33` : 'transparent', borderRadius: 12, padding: '0 8px', boxShadow: on ? `0 0 0 4px ${col}` : 'none' }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; k?: 2 | 3; w1?: [number, number]; w2?: [number, number]; w3?: [number, number]; w4?: [number, number] }> = ({ x, y, w, sz = 48, k = 2, w1, w2, w3, w4 }) => {
  const f = useCurrentFrame();
  const m = (t: string) => <Tex tex={t} size={sz + 4} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.42, ...fadeUp(f, 0, 10) }}>
      A point <Hl win={w1} col={GRN}>starts at {m('(1,1)')}</Hl>. A move sends {m('(x,y)')} to <Hl win={w2} col={GRN}>{m('(x+y,\\,y)')}, {m('(x,\\,x+y)')}</Hl>,{' '}
      <Hl win={w3} col={VIO}>{m(`(${k}x,\\,y)`)} or {m(`(x,\\,${k}y)`)}</Hl>. Counting the start, how many points {m('(a,b)')} with {m('a')} and {m('b')} integers{' '}
      <Hl win={w4} col={AMB}>from {m('1')} to {m('10')}</Hl> can the point reach?
    </div>
  );
};
const CHOICES = ['63', '82', '86', '91', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; ok?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], ok = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= ok;
        const gp = green ? pop(f, ok) : 1;
        const dim = f >= ok && !green ? 0.45 : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : C.line}`, borderRadius: 20, padding: '6px 22px', fontSize: size, fontWeight: 800, opacity: dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const MOVES_ADD: [string, string] = [T`(x+y,\,y)`, T`(x,\,x+y)`];
const MOVES_DBL: [string, string] = [T`(2x,\,y)`, T`(x,\,2y)`];
const MOVES_TRI: [string, string] = [T`(3x,\,y)`, T`(x,\,3y)`];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const jot = wf(scene, 0, 'number');
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" pulse={[[0, INF]]} />
      <MoveRow x={900} y={230} start={wf(scene, 0, 'adds')} label="add" color={GRN} t1={MOVES_ADD[0]} t2={MOVES_ADD[1]} />
      <MoveRow x={900} y={360} start={wf(scene, 0, 'doubles')} label="double" color={VIO} t1={MOVES_DBL[0]} t2={MOVES_DBL[1]} />
      {f >= jot && (
        <div style={{ position: 'absolute', left: 900, top: 560, transform: `scale(${pop(f, jot)})`, transformOrigin: '0 50%', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 999, padding: '10px 40px', fontSize: 60, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
          Your number?<span style={{ color: VIO, opacity: Math.floor(f / 12) % 2 ? 0 : 1 }}>|</span>
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = (i: number) => at(scene, i);
  const pulses = [wf(scene, 5, 'sixty-three'), wf(scene, 5, 'eighty-two'), wf(scene, 5, 'eighty-six'), wf(scene, 6, 'ninety-one'), wf(scene, 6, 'hundred')];
  return (
    <>
      <Grid gx={180 - 30 * k} gy={194 + 106 * k} sc={1 - 0.38 * k} axes="none" flash={[wf(scene, 4, 'from'), L(5)]} pulse={[[wf(scene, 1, 'starts'), L(2)]]} />
      <QCard x={580} y={110} w={1280} w1={[wf(scene, 1, 'starts'), L(2)]} w2={[L(2), L(3)]} w3={[L(3), L(4)]} w4={[wf(scene, 4, 'from'), L(5)]} />
      <ChoiceRow x={580} y={490} size={52} pulses={pulses} />
      <MoveRow x={580} y={600} start={wf(scene, 2, 'adds')} label="add" color={GRN} t1={MOVES_ADD[0]} t2={MOVES_ADD[1]} hot={[L(2), L(3)]} />
      <MoveRow x={580} y={690} start={wf(scene, 3, 'doubles')} label="double" color={VIO} t1={MOVES_DBL[0]} t2={MOVES_DBL[1]} hot={[L(3), L(4)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const grow = wf(scene, 1, 'never');
  const pass = wf(scene, 1, 'passes');
  const back = wf(scene, 1, 'comes');
  const X11 = GX + 10 * STEP;
  const Y5 = GY + 5 * STEP;
  const q = wf(scene, 0, 'which');
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" />
      <EqSplit x={900} y={200} parts={[[T`10\times10`, wf(scene, 0, 'ten by')], [T`=\ 100`, wf(scene, 0, 'one hundred')]]} size={72} lastColor={VIO} />
      <Label x={900} y={330} start={wf(scene, 0, 'dots')} end={L2} size={52} color={C.muted}>dots in all</Label>
      {f >= q && f < L2 && (
        <div style={{ position: 'absolute', left: 1080, top: 420, fontSize: 200, fontWeight: 900, color: VIO, opacity: ease(f, q, 8) * (1 - ease(f, L2 - 6, 6)), transform: `scale(${1 + 0.06 * Math.sin(f / 6)})` }}>?</div>
      )}
      <Chip x={900} y={620} start={grow} color={GRN} soft size={52}>numbers only grow ↑</Chip>
      {f >= pass && f < back + 40 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, pass, 8) * (1 - ease(f, back + 20, 20)) }}>
          <circle cx={X11 + 70} cy={Y5} r={13} fill={GREY} stroke="#8a91a0" strokeWidth={4} strokeDasharray="6 6" />
          <line x1={GX + 9 * STEP + 24} y1={Y5} x2={X11 + 38} y2={Y5} stroke="#8a91a0" strokeWidth={6} strokeLinecap="round" />
          <polygon points={`${X11 + 52},${Y5} ${X11 + 34},${Y5 - 11} ${X11 + 34},${Y5 + 11}`} fill="#8a91a0" />
          <text x={X11 + 70} y={Y5 - 50} fontSize={48} fontWeight={800} fill="#8a91a0" textAnchor="middle">11</text>
        </svg>
      )}
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1300} />
    <ChoiceRow x={60} y={480} size={52} />
    <Grid gx={110} gy={580} sc={0.5} axes="none" />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: what never changes ----------
const Keep: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t21 = wf(scene, 0, 'two one'), t23 = wf(scene, 0, 'two three'), t43 = wf(scene, 0, 'four three');
  const dots: Dot[] = [
    { a: 2, b: 1, s: t21, k: 'ring' },
    { a: 2, b: 3, s: t23, k: 'ring' },
    { a: 4, b: 3, s: t43, k: 'ring' },
    { a: 3, b: 3, s: wf(scene, 1, 'three', 0), k: 'ringa', e: wf(scene, 5, 'three') },
    { a: 3, b: 3, s: wf(scene, 5, 'three'), k: 'red' },
    { a: 5, b: 10, s: wf(scene, 5, 'five'), k: 'red' },
  ];
  const arrows: Arr[] = [
    { a1: 1, b1: 1, a2: 2, b2: 1, s: t21 - 14, c: GRN },
    { a1: 2, b1: 1, a2: 2, b2: 3, s: t23 - 14, c: GRN },
    { a1: 2, b1: 3, a2: 4, b2: 3, s: t43 - 14, c: VIO },
  ];
  const L2 = L(1);
  const qMark = wf(scene, 1, 'three', 0);
  const row = (y: number) => y;
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" dots={dots} arrows={arrows} />
      {/* L1 path rows */}
      <Win from={t21 - 6} to={L2}>
        <EqSplit x={900} y={row(250)} parts={[[T`(1,1)\to(2,1)`, t21]]} size={60} />
        <Chip x={1380} y={row(256)} start={t21} color={GRN} size={48}>add</Chip>
        <EqSplit x={900} y={row(370)} parts={[[T`(2,1)\to(2,3)`, t23]]} size={60} />
        <Chip x={1380} y={row(376)} start={t23} color={GRN} size={48}>add</Chip>
        <EqSplit x={900} y={row(490)} parts={[[T`(2,3)\to(4,3)`, t43]]} size={60} />
        <Chip x={1380} y={row(496)} start={t43} color={VIO} size={48}>double x</Chip>
      </Win>
      {/* L2 */}
      {qMark < INF && <Label x={GX + 2 * STEP - 12} y={GY + 7 * STEP - 66} start={qMark} end={wf(scene, 5, 'three')} size={64} color={AMB} weight={900}>?</Label>}
      <Label x={900} y={228} start={wf(scene, 1, 'greatest')} size={56} color={C.muted}>Greatest Common Factor</Label>
      <Chip x={900} y={118} start={wf(scene, 1, 'gcf')} color={VIO} size={64}>GCF</Chip>
      {/* L3 */}
      <EqSplit x={900} y={320} parts={[[T`\mathrm{GCF}(x,y)`, wf(scene, 2, 'x', 0)], [T`=`, wf(scene, 2, 'and')], [T`\mathrm{GCF}(x+y,\,y)`, wf(scene, 2, 'x', 1)]]} size={56} />
      {/* L4 */}
      <Chip x={900} y={450} start={wf(scene, 3, 'doubling')} color={VIO} size={48}>double</Chip>
      <Chip x={1130} y={450} start={wf(scene, 3, 'keeps')} color={GRN} soft size={48}>GCF × 1</Chip>
      <Chip x={1440} y={450} start={wf(scene, 3, 'doubles')} color={VIO} soft size={48}>GCF × 2</Chip>
      {/* L5 */}
      <EqSplit x={900} y={545} parts={[[T`\mathrm{GCF}=`, wf(scene, 4, 'gcf', 1)], [gc(1), wf(scene, 4, 'one', 1)], [T`,\ ${vc(2)}`, wf(scene, 4, 'two', 1)], [T`,\ \textcolor{#f5a524}{4}`, wf(scene, 4, 'four')], [T`,\ 8`, wf(scene, 4, 'eight')], [T`,\ \ldots`, wf(scene, 4, 'and')]]} size={60} />
      <Chip x={900} y={650} start={wf(scene, 4, 'power')} color={VIO} soft size={48}>power of two</Chip>
      {/* L6 */}
      <Chip x={900} y={745} start={wf(scene, 5, 'gcf')} color={RED} soft size={48}><Tex tex={T`(3,3)`} size={48} color={RED} /> GCF 3</Chip>
      <Chip x={1280} y={745} start={wf(scene, 5, 'five')} color={RED} soft size={48}><Tex tex={T`(5,10)`} size={48} color={RED} /> GCF 5</Chip>
    </>
  );
};

const Reach: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const s37 = wf(scene, 0, 'three seven');
  const c1 = wf(scene, 1, 'three four'), c2 = wf(scene, 1, 'three one'), c3 = wf(scene, 1, 'two one'), c4 = wf(scene, 1, 'one one');
  const L3 = L(2), L4 = L(3), L5 = L(4);
  const up = wf(scene, 2, 'every');
  const dots: Dot[] = [
    { a: 3, b: 3, s: 0, k: 'red' },
    { a: 5, b: 10, s: 0, k: 'red' },
    { a: 3, b: 7, s: s37, k: 'ringv' },
    { a: 3, b: 4, s: c1, k: 'ring' },
    { a: 3, b: 1, s: c2, k: 'ring' },
    { a: 2, b: 1, s: c3, k: 'ring' },
    { a: 2, b: 3, s: wf(scene, 3, 'two three'), k: 'ring', e: INF },
    { a: 4, b: 6, s: wf(scene, 3, 'four six'), k: 'ringv' },
    { a: 4, b: 3, s: wf(scene, 3, 'double'), k: 'ringv' },
  ];
  const arrows: Arr[] = [
    { a1: 3, b1: 7, a2: 3, b2: 4, s: c1 - 10, c: AMB, e: up + 14 },
    { a1: 3, b1: 4, a2: 3, b2: 1, s: c2 - 10, c: AMB, e: up + 14 },
    { a1: 3, b1: 1, a2: 2, b2: 1, s: c3 - 10, c: AMB, e: up + 14 },
    { a1: 2, b1: 1, a2: 1, b2: 1, s: c4 - 10, c: AMB, e: up + 14 },
    { a1: 1, b1: 1, a2: 2, b2: 1, s: up + 6, c: GRN, e: L4 },
    { a1: 2, b1: 1, a2: 3, b2: 1, s: up + 16, c: GRN, e: L4 },
    { a1: 3, b1: 1, a2: 3, b2: 4, s: up + 26, c: GRN, e: L4 },
    { a1: 3, b1: 4, a2: 3, b2: 7, s: up + 36, c: GRN, e: L4 },
    { a1: 2, b1: 3, a2: 4, b2: 3, s: wf(scene, 3, 'double'), c: VIO },
    { a1: 4, b1: 3, a2: 4, b2: 6, s: wf(scene, 3, 'each'), c: VIO },
  ];
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" dots={dots} arrows={arrows} />
      <Chip x={900} y={190} start={wf(scene, 0, 'undo')} end={L3} color={VIO} soft size={52}>undo the moves</Chip>
      <Win from={c1 - 6} to={L4}>
        <EqSplit x={900} y={290} parts={[[T`(3,7)\to(3,4)`, c1]]} size={60} />
        <EqSplit x={900} y={380} parts={[[T`(3,4)\to(3,1)`, c2]]} size={60} />
        <EqSplit x={900} y={470} parts={[[T`(3,1)\to(2,1)`, c3]]} size={60} />
        <EqSplit x={900} y={560} parts={[[T`(2,1)\to(1,1)`, c4]]} size={60} />
      </Win>
      <Chip x={1400} y={296} start={wf(scene, 1, 'subtract')} end={L4} color={AMB} soft size={48}>subtract</Chip>
      <Chip x={1420} y={380} start={up + 6} end={L4} color={GRN} size={48}>add ↑</Chip>
      <EqSplit x={900} y={680} end={L4} parts={[[T`\mathrm{GCF}=1`, wf(scene, 2, 'gcf')], [T`\text{pair}\to`, wf(scene, 2, 'pair')], [T`(1,1)`, wf(scene, 2, 'one', 1)]]} size={60} lastColor={GRN} />
      {/* L4 */}
      <Chip x={900} y={190} start={wf(scene, 3, 'gcf')} end={INF} color={VIO} size={52}>GCF 2</Chip>
      <Win from={wf(scene, 3, 'two three') - 4}>
        <EqSplit x={900} y={290} parts={[[T`(2,3)\to(4,3)`, wf(scene, 3, 'double')]]} size={60} />
        <Chip x={1380} y={296} start={wf(scene, 3, 'double')} color={VIO} size={48}>double x</Chip>
        <EqSplit x={900} y={400} parts={[[T`(4,3)\to(4,6)`, wf(scene, 3, 'each')]]} size={60} />
        <Chip x={1380} y={406} start={wf(scene, 3, 'each')} color={VIO} size={48}>double y</Chip>
      </Win>
      {/* L5 */}
      <Chip x={900} y={520} start={wf(scene, 4, 'four')} color={AMB} size={52}>GCF 4</Chip>
      <Chip x={1170} y={520} start={wf(scene, 4, 'eight')} color={DARK} size={52}>GCF 8</Chip>
      <Chip x={1450} y={520} start={wf(scene, 4, 'double')} color={VIO} soft size={52}>×2 again</Chip>
    </>
  );
};

// ---------- solution 1: counting ----------
const CountCard: React.FC<{ x: number; y: number; n: number; c: number; s1: number; s2: number; end?: number }> = ({ x, y, n, c, s1, s2, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 186, height: 84, boxSizing: 'border-box', background: '#fff', border: `4px solid ${GRN}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${pop(f, s1)})`, opacity: ease(f, s1, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      <Tex tex={T`${n}\to`} size={52} />
      <span style={{ opacity: ease(f, s2, 6), display: 'inline-block', transform: `scale(${f >= s2 ? Math.min(1.1, pop(f, s2)) : 0})` }}><Tex tex={`${c}`} size={52} color={GRN} /></span>
    </div>
  );
};

const COPRIME_G1 = (n: number): [number, number][] => Array.from({ length: n - 1 }, (_, i) => i + 1).filter((k) => gcd(k, n) === 1).map((k) => [k, n]);
const G2: [number, number][] = [];
for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) if (gcd(a, b) === 1) G2.push([2 * a, 2 * b]);

const Count: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const nf: Record<number, number> = {
    2: wf(scene, 1, 'two'), 3: wf(scene, 1, 'three'), 4: wf(scene, 1, 'four'), 5: wf(scene, 1, 'five'), 6: wf(scene, 1, 'six'),
    7: wf(scene, 2, 'seven'), 8: wf(scene, 2, 'eight'), 9: wf(scene, 2, 'nine'), 10: wf(scene, 2, 'ten'),
  };
  const cf: Record<number, number> = {
    2: wf(scene, 1, 'has one'), 3: wf(scene, 1, 'has two', 0), 4: wf(scene, 1, 'has two', 1), 5: wf(scene, 1, 'has four'), 6: wf(scene, 1, 'has two', 2),
    7: wf(scene, 2, 'has six', 0), 8: wf(scene, 2, 'has four', 0), 9: wf(scene, 2, 'has six', 1), 10: wf(scene, 2, 'has four', 1),
  };
  const cnt: Record<number, number> = { 2: 1, 3: 2, 4: 2, 5: 4, 6: 2, 7: 6, 8: 4, 9: 6, 10: 4 };
  const flip = wf(scene, 3, 'flip');
  const L4 = L(3), L5 = L(4), L6 = L(5), L7 = L(6), L8 = L(7), L9 = L(8);
  let dots: Dot[] = [];
  for (let n = 2; n <= 10; n++) dots = dots.concat(stag(COPRIME_G1(n), nf[n] + 2, 3, 'g1'));
  const mirror: Dot[] = [];
  for (let n = 2; n <= 10; n++) for (const [k] of COPRIME_G1(n)) mirror.push({ a: n, b: k, s: flip, k: 'g1', from: [k, n], dur: 26 });
  dots = dots.concat(mirror);
  dots = dots.concat(stag(G2, wf(scene, 4, 'halve'), 3, 'g2'));
  const a44 = wf(scene, 6, 'four', 2), a48 = wf(scene, 6, 'eight'), a84 = wf(scene, 6, 'four', 3), a88 = wf(scene, 6, 'eight', 3);
  dots.push({ a: 2, b: 2, s: wf(scene, 5, 'one'), k: 'ringv', e: L7 });
  dots.push({ a: 4, b: 4, s: a44, k: 'g4' }, { a: 4, b: 8, s: a48, k: 'g4' }, { a: 8, b: 4, s: a84, k: 'g4' }, { a: 8, b: 8, s: a88, k: 'g8' });
  const colX = (i: number) => 890 + (i % 5) * 190;
  const cards = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const sumAt = wf(scene, 2, 'and');
  const done = (i: number) => L(i);
  void done;
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" dots={dots} />
      <Label x={900} y={170} start={wf(scene, 0, 'bigger')} end={L4} size={52} color={C.muted}>bigger number → partners</Label>
      <Win from={nf[2] - 4} to={L5}>
        {cards.map((n, i) => (
          <CountCard key={n} x={colX(i)} y={n <= 6 ? 250 : 346} n={n} c={cnt[n]} s1={nf[n]} s2={cf[n]} />
        ))}
      </Win>
      <EqSplit x={900} y={452} end={L5} parts={[[T`1{+}2{+}2{+}4{+}2{+}6{+}4{+}6{+}4`, sumAt], [T`=\ 31`, wf(scene, 2, 'thirty-one')]]} size={56} lastColor={GRN} />
      <EqSplit x={900} y={545} end={L5} parts={[[T`31\times2`, wf(scene, 3, 'so')], [T`=\ 62`, wf(scene, 3, 'sixty-two')]]} size={56} />
      <EqSplit x={900} y={630} end={L5} parts={[[T`62+1`, wf(scene, 3, 'plus')], [T`=\ 63`, wf(scene, 3, 'sixty-three')]]} size={56} lastColor={GRN} />
      <Chip x={900} y={730} start={wf(scene, 3, 'sixty-three')} end={L8} color={GRN} size={56}>GCF 1: 63</Chip>
      {/* L5-L6: GCF 2 */}
      <Label x={900} y={190} start={wf(scene, 4, 'halve')} end={L6} size={56}>halve both numbers</Label>
      <Chip x={900} y={290} start={wf(scene, 4, 'gcf', 1)} end={L6} color={GRN} soft size={52}>GCF 1 pair, up to 5</Chip>
      <EqSplit x={900} y={410} end={L7} parts={[[T`1+2+2+4`, wf(scene, 5, 'groups')], [T`=\ 9`, wf(scene, 5, 'nine', 0)]]} size={60} />
      <EqSplit x={900} y={510} end={L7} parts={[[T`9\times 2`, wf(scene, 5, 'nine', 1)], [T`+\ 1`, wf(scene, 5, 'plus')], [T`=\ 19`, wf(scene, 5, 'nineteen')]]} size={60} lastColor={VIO} />
      <Chip x={1230} y={730} start={wf(scene, 5, 'nineteen')} end={L8} color={VIO} size={56}>GCF 2: 19</Chip>
      {/* L7 */}
      <Chip x={900} y={190} start={wf(scene, 6, 'gcf')} end={L8} color={AMB} size={52}>GCF 4</Chip>
      <EqSplit x={1130} y={185} end={L8} parts={[[T`(4,4)`, wf(scene, 6, 'four', 2)], [T`;\ (4,8)`, a48], [T`;\ (8,4)`, a84]]} size={56} />
      <Chip x={900} y={300} start={wf(scene, 6, 'gcf', 1)} end={L8} color={DARK} size={52}>GCF 8</Chip>
      <EqSplit x={1130} y={295} end={L8} parts={[[T`(8,8)`, a88]]} size={56} />
      {/* L8-L9 */}
      <EqSplit x={900} y={400} parts={[[T`63`, L8 + 4], [T`+\ 19`, wf(scene, 7, 'plus', 0)], [T`+\ 3`, wf(scene, 7, 'three')], [T`+\ 1`, wf(scene, 7, 'one')], [T`=\ 86`, wf(scene, 8, 'eighty-six')]]} size={64} lastColor={OK} />
      <ChoiceRow x={900} y={560} size={48} start={wf(scene, 8, 'choice')} ok={wf(scene, 8, 'c')} />
      <Chime start={lineEnd(scene, 8)} />
      <div style={{ display: 'none' }}>{L9}</div>
    </>
  );
};

// ---------- solution 2 ----------
const BLK: [number, number][] = [];
for (const a of [3, 6, 9]) for (const b of [3, 6, 9]) BLK.push([a, b]);
const BLK5: [number, number][] = [[5, 5], [5, 10], [10, 5], [10, 10]];

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L4 = L(3);
  const s3 = wf(scene, 1, 'multiples', 0, 0, 0), s5 = wf(scene, 1, 'multiples', 1);
  const dots = [...stag(BLK, s3, 3, 'red'), ...stag(BLK5, s5, 4, 'red'), { a: 7, b: 7, s: wf(scene, 2, 'sevens'), k: 'red' as DK }];
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" dots={dots} />
      <Label x={900} y={180} start={wf(scene, 0, 'both')} end={L4} size={52}>both numbers share a factor of</Label>
      <Chip x={900} y={250} start={wf(scene, 0, 'three')} end={L4} color={RED} size={56}>3</Chip>
      <Chip x={1010} y={250} start={wf(scene, 0, 'five')} end={L4} color={RED} size={56}>5</Chip>
      <Chip x={1120} y={250} start={wf(scene, 0, 'seven')} end={L4} color={RED} size={56}>7</Chip>
      <EqSplit x={900} y={350} end={L4} parts={[[T`3\times3`, wf(scene, 1, 'three', 1)], [T`=\ 9`, wf(scene, 1, 'nine')]]} size={60} lastColor={RED} />
      <EqSplit x={900} y={440} end={L4} parts={[[T`2\times2`, wf(scene, 1, 'four')], [T`=\ 4`, wf(scene, 1, 'four')]]} size={60} lastColor={RED} />
      <EqSplit x={900} y={530} end={L4} parts={[[T`1\times1`, wf(scene, 2, 'one')], [T`=\ 1`, wf(scene, 2, 'dot')]]} size={60} lastColor={RED} />
      <Chip x={900} y={620} start={wf(scene, 2, 'fifteen')} end={L4} color={C.muted} soft size={52}>15 &gt; 10</Chip>
      <EqSplit x={900} y={720} end={L4} parts={[[T`9+4+1`, wf(scene, 2, 'that\'s')], [T`=\ 14`, wf(scene, 2, 'fourteen')]]} size={60} lastColor={RED} />
      <EqSplit x={900} y={400} parts={[[T`100`, wf(scene, 3, 'hundred', 0, 0, 0)], [T`-\ 14`, wf(scene, 3, 'fourteen')], [T`=\ 86`, wf(scene, 3, 'eighty-six')]]} size={80} lastColor={OK} />
      <Chime start={wf(scene, 3, 'again') + 16} />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};
// sol2: the final row only after L4 starts (the earlier rows end at L4); Win-wrapped below via wrapper
const Sol2W: SceneComponent = (p) => <Sol2 {...p} />;

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; title: string; strikeAt: number; children?: React.ReactNode }> = ({ start, end, title, strikeAt, children }) => (
  <>
    <Box x={560} y={140} w={1300} h={560} start={start} end={end} />
    <Chip x={620} y={176} start={start + 4} end={end} color={RED} soft size={72}>{title}</Chip>
    <Strike x={600} y={232} w={300} start={strikeAt} end={end} />
    <Win from={start + 4} to={end}>{children}</Win>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const dots: Dot[] = [
    { a: 2, b: 2, s: wf(scene, 0, 'two', 0), k: 'g2', e: L(1) },
    { a: 8, b: 8, s: wf(scene, 1, 'keep'), k: 'g8', e: L(2) },
    ...stag(BLK, wf(scene, 2, 'multiples'), 3, 'red', L(4)),
    { a: 5, b: 5, s: wf(scene, 3, 'five', 0), k: 'red', e: L(4) },
    { a: 7, b: 7, s: wf(scene, 3, 'seven', 1), k: 'red', e: L(4) },
    { a: 3, b: 3, s: wf(scene, 4, 'three', 0), k: 'red' },
  ];
  // the D dots live through L3 and L4 (ends at L(4) = start of E)
  return (
    <>
      <Grid gx={50} gy={250} sc={0.8} axes="none" dots={dots} />
      <TrapCard start={0} end={L(1)} title="A · 63" strikeAt={wf(scene, 0, 'doubling')}>
        <Label x={620} y={320} start={wf(scene, 0, 'counts')} size={56}>counts only GCF 1 pairs</Label>
        <EqSplit x={620} y={430} parts={[[T`\textcolor{#7b61ff}{(2,2)}`, wf(scene, 0, 'two', 0)], [<span key="r" style={{ color: VIO, fontWeight: 900 }}>is reachable!</span>, wf(scene, 0, 'two', 0, 0, 8)]]} size={64} />
      </TrapCard>
      <TrapCard start={L(1)} end={L(2)} title="B · 82" strikeAt={wf(scene, 1, 'keep')}>
        <Label x={620} y={320} start={wf(scene, 1, 'stopped')} size={56}>stopped at GCF 2</Label>
        <EqSplit x={620} y={420} parts={[[T`63+19`, wf(scene, 1, 'gcf', 0, 0, 6)], [T`=\ 82`, wf(scene, 1, 'two')]]} size={64} />
        <Label x={620} y={540} start={wf(scene, 1, 'keep')} size={56} color={DARK} weight={900}>(8,8): double again!</Label>
      </TrapCard>
      <TrapCard start={L(2)} end={L(4)} title="D · 91" strikeAt={wf(scene, 3, 'out')}>
        <EqSplit x={620} y={320} parts={[[T`100-9`, wf(scene, 2, 'ninety-one')], [T`=\ 91`, wf(scene, 2, 'ninety-one', 0, 0, 6)]]} size={64} />
        <Label x={620} y={430} start={wf(scene, 2, 'only')} size={56}>blocks only multiples of 3</Label>
        <EqSplit x={620} y={540} parts={[[T`(5,5)`, wf(scene, 3, 'five', 0)], [T`(7,7)`, wf(scene, 3, 'seven', 1)], [<span key="b" style={{ color: RED, fontWeight: 900 }}>blocked too!</span>, wf(scene, 3, 'out')]]} size={64} />
      </TrapCard>
      <TrapCard start={L(4)} end={INF} title="E · 100" strikeAt={wf(scene, 4, 'never')}>
        <Label x={620} y={320} start={wf(scene, 4, 'counts')} size={56}>counts every dot</Label>
        <EqSplit x={620} y={430} parts={[[T`(3,3)`, wf(scene, 4, 'three', 0)], [<span key="n" style={{ color: RED, fontWeight: 900 }}>is never reached</span>, wf(scene, 4, 'never')]]} size={64} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" />
      <MoveRow x={900} y={230} start={wf(scene, 0, 'adding')} end={L2} label="add" color={GRN} t1={MOVES_ADD[0]} t2={MOVES_ADD[1]} />
      <MoveRow x={900} y={360} start={wf(scene, 0, 'triple')} end={L2} label="triple" color={VIO} t1={MOVES_TRI[0]} t2={MOVES_TRI[1]} />
      <Win from={L2}>
        <QCard x={880} y={120} w={980} k={3} />
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1300} k={3} />
    <Grid gx={110} gy={520} sc={0.7} axes="none" />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const G3: [number, number][] = [[3, 3], [3, 6], [6, 3], [3, 9], [9, 3], [6, 9], [9, 6]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const g1 = pairsBy(1).filter(([a, b]) => gcd(a, b) === 1);
  const dots: Dot[] = [
    ...stag(g1, wf(scene, 1, 'sixty-three'), 1, 'g1'),
    ...stag(G3, wf(scene, 1, 'divide'), 12, 'g2'),
    { a: 9, b: 9, s: wf(scene, 2, 'dot'), k: 'g4' },
  ];
  return (
    <>
      <Grid gx={GX} gy={GY} sc={1} axes="all" dots={dots} />
      <EqSplit x={900} y={190} parts={[[T`\mathrm{GCF}=`, wf(scene, 0, 'gcf')], [T`1`, wf(scene, 0, 'one')], [T`,\ 3`, wf(scene, 0, 'three', 1)], [T`,\ 9`, wf(scene, 0, 'nine')]]} size={64} />
      <Chip x={900} y={290} start={wf(scene, 0, 'power')} color={VIO} soft size={52}>power of three</Chip>
      <Chip x={900} y={400} start={wf(scene, 1, 'sixty-three')} color={GRN} size={56}>GCF 1: 63</Chip>
      <Chip x={900} y={500} start={wf(scene, 1, 'seven')} color={VIO} size={56}>GCF 3: 7</Chip>
      <Label x={900} y={602} start={wf(scene, 1, 'seven')} size={48} color={VIO} weight={800}>(1,1) (1,2) (2,1) (1,3)</Label>
      <Label x={900} y={662} start={wf(scene, 1, 'seven')} size={48} color={VIO} weight={800}>(3,1) (2,3) (3,2)</Label>
      <EqSplit x={900} y={750} parts={[[T`63`, wf(scene, 2, 'sixty-three')], [T`+\ 7`, wf(scene, 2, 'seven')], [T`+\ 1`, wf(scene, 2, 'one')], [T`=\ 71`, wf(scene, 3, 'seventy-one')]]} size={72} lastColor={OK} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const dots: Dot[] = [
    ...pairsBy(1).map(([a, b]): Dot => ({ a, b, s: 0, k: 'g1' })),
    ...pairsBy(2).map(([a, b]): Dot => ({ a, b, s: 0, k: 'g2' })),
    ...pairsBy(4).map(([a, b]): Dot => ({ a, b, s: 0, k: 'g4' })),
    ...pairsBy(8).map(([a, b]): Dot => ({ a, b, s: 0, k: 'g8' })),
  ];
  return (
    <>
      <Win to={L2}>
        <Grid gx={140} gy={200} sc={0.9} axes="none" dots={dots} />
        <Label x={880} y={230} start={wf(scene, 0, 'when')} size={72} weight={900}>Moves repeat?</Label>
        <Label x={880} y={340} start={wf(scene, 0, 'find')} size={60}>Find what they can&apos;t change.</Label>
        <Chip x={880} y={470} start={wf(scene, 0, 'here')} color={VIO} size={60}>here: the GCF</Chip>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Check the GCF first. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-keep': Keep,
  'sol1-reach': Reach,
  'sol1-count': Count,
  sol2: Sol2W,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the grey 10 x 10 grid, the green start dot and the four moves. No answer, no choices.
export const Thumb: React.FC = () => {
  const st = 44;
  const chip = (t: string, col: string) => (
    <span style={{ background: col, borderRadius: 999, padding: '4px 22px', whiteSpace: 'nowrap' }}>
      <Tex tex={t} size={48} color="#fff" />
    </span>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Reachable', 'or', <span key="l" style={{ color: RED }}>Not?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, marginTop: -30 }}>
        <svg width={10 * st + 50} height={10 * st + 50}>
          {ALL.map(([a, b]) => (
            <circle key={`${a}-${b}`} cx={36 + (a - 1) * st} cy={36 + (10 - b) * st} r={10} fill={GREY} />
          ))}
          <circle cx={36} cy={36 + 9 * st} r={20} fill={GRN} />
          <circle cx={36} cy={36 + 9 * st} r={30} fill="none" stroke={GRN} strokeWidth={5} opacity={0.6} />
        </svg>
        <div style={{ display: 'flex', gap: 14 }}>{chip(MOVES_ADD[0], GRN)}{chip(MOVES_ADD[1], GRN)}</div>
        <div style={{ display: 'flex', gap: 14 }}>{chip(MOVES_DBL[0], VIO)}{chip(MOVES_DBL[1], VIO)}</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
