import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-tucked-circle-chain';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type FigP = { sc: number; ox: number; oy: number };
const pt = (g: FigP, x: number, y: number): [number, number] => [g.ox + g.sc * x, g.oy - g.sc * y];
const CIR: Record<string, [number, number, number]> = {
  A: [-1, 0, 1],
  B: [1, 0, 1],
  D: [0, 4 / 3, 2 / 3],
  E: [-1, 4 / 3, 1 / 3],
  F: [-16 / 11, 12 / 11, 2 / 11],
};
const COL: Record<string, string> = { A: GRN, B: GRN, D: VIO, E: OK, F: AMB };
const FILL: Record<string, string> = {
  A: 'rgba(12,194,129,0.14)',
  B: 'rgba(12,194,129,0.14)',
  D: 'rgba(123,97,255,0.14)',
  E: 'rgba(33,196,93,0.20)',
  F: 'rgba(245,159,10,0.22)',
};
const F1: FigP = { sc: 175, ox: 520, oy: 480 }; // solution scenes
const FQ: FigP = { sc: 100, ox: 1670, oy: 500 }; // question scenes, right column
const FZ: FigP = { sc: 330, ox: 800, oy: 740 }; // variant: 2x zoom on the top-left corner
const ZCLIP: [number, number, number, number] = [40, 120, 990, 700];

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; dim?: number }> = ({
  x, y, start, end = INF, tex, size = 56, color = INK, dim = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (1 - 0.55 * ease(f, dim, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 56, color = INK, lastColor, end = INF, dim = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 8, alignItems: 'center', opacity: (1 - ease(f, end - 7, 7)) * (1 - 0.55 * ease(f, dim, 10)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={i > 0 ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, weight = 800, center = true, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)),
      ...(bg ? { background: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: '2px 14px' } : {}) }}>{children}</div>
  );
};

/** White tag holding KaTeX (a label on the figure). */
const TexTag: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; color?: string; size?: number; center?: boolean }> = ({
  x, y, start, end = INF, tex, color = INK, size = 52, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.94)', border: `3px solid ${color}`, borderRadius: 18, padding: '4px 14px', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const NumB: React.FC<{ x: number; y: number; n: number; start: number; end?: number }> = ({ x, y, n, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 56, height: 56, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{n}</div>
  );
};

const Nb: React.FC<{ n: number }> = ({ n }) => (
  <span style={{ display: 'inline-flex', width: 50, height: 50, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 48, lineHeight: '50px', fontWeight: 900, alignItems: 'center', justifyContent: 'center' }}>{n}</span>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>{children}</svg>
);

/** A line segment that draws itself from a to b at `start`. */
const Seg: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; color?: string; w?: number; dash?: string; dur?: number }> = ({
  a, b, start, end = INF, color = INK, w = 6, dash, dur = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <Svg>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </Svg>
  );
};

const Dot: React.FC<{ p: [number, number]; start: number; end?: number; color?: string; r?: number; ring?: boolean }> = ({ p, start, end = INF, color = INK, r = 7, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.15, pop(f, start));
  return (
    <Svg>
      {ring ? <circle cx={p[0]} cy={p[1]} r={r * s} fill="#fff" stroke={color} strokeWidth={5} /> : <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} />}
    </Svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 115 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={T`\dfrac{2}{11}`} size={Math.round(72 * r / 115)} color="#fff" />
    </div>
  );
};

// ---------- the figure ----------
type Win = [number, number];
const Fig: React.FC<{
  g: FigP;
  letters?: 'std' | 'zoom' | false;
  dots?: boolean;
  eAt?: number; // frame E draws in (default: never)
  fAt?: number;
  q?: boolean; // pulsing "?" pill in E's gap (until eAt)
  qf?: boolean; // "?" pill in F's gap (until fAt)
  qBump?: number[];
  qScale?: number;
  glow?: Record<string, Win>;
  faint?: string[]; // circles drawn at low opacity
  hide?: string[];
  bigDim?: boolean;
  clip?: [number, number, number, number];
  lw?: number;
  qOff?: number; // hide the E-gap pill until this frame
}> = ({ g, letters = false, dots = false, eAt = INF, fAt = INF, q = false, qf = false, qBump = [], qScale = 1, glow = {}, faint = [], hide = [], bigDim = false, clip, lw = 4, qOff = 0 }) => {
  const f = useCurrentFrame();
  const names = ['A', 'B', 'D', 'E', 'F'].filter((n) => !hide.includes(n));
  const eP = ease(f, eAt, 16);
  const fP = ease(f, fAt, 16);
  const [ox, oy] = pt(g, 0, 0);
  const lpos = (n: string): [number, number] => {
    const [x, y, r] = CIR[n];
    const [cx, cy] = pt(g, x, y);
    const R = r * g.sc;
    if (letters === 'zoom') {
      if (n === 'A') return [cx, cy - 0.3 * R];
      if (n === 'D') return [cx, cy + 0.45 * R];
      return [cx, cy];
    }
    if (n === 'A' || n === 'B') return [cx, cy + 0.62 * R];
    if (n === 'D') return [cx - 0.5 * R, cy + 0.1 * R];
    return [cx, cy];
  };
  const pulse = (bump: number[]) => bump.reduce((a, b) => a + 0.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - b) / 24))), 0);
  const qs = qScale * (1 + 0.06 * Math.sin(f / 7) + pulse(qBump));
  const pill = (x: number, y: number) => (
    <div style={{ position: 'absolute', left: x - 30 * qScale, top: y - 30 * qScale, width: 60 * qScale, height: 60 * qScale, borderRadius: 20 * qScale, background: AMB, color: '#fff', fontSize: 52 * qScale, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${qs / qScale})`, boxShadow: '0 0 0 6px rgba(245,159,10,0.28), 0 6px 16px rgba(30,40,80,0.2)' }}>?</div>
  );
  const drawn = (n: string) => (n === 'E' ? eP : n === 'F' ? fP : 1);
  return (
    <>
      <Svg>
        <defs>{clip && <clipPath id="figclip"><rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} rx={28} /></clipPath>}</defs>
        <g clipPath={clip ? 'url(#figclip)' : undefined}>
          <circle cx={ox} cy={oy} r={2 * g.sc} fill="none" stroke={INK} strokeWidth={lw} opacity={bigDim ? 0.25 : 1} />
          {names.map((n) => {
            const p = drawn(n);
            if (p <= 0.001) return null;
            const [x, y, r] = CIR[n];
            const [cx, cy] = pt(g, x, y);
            const gw = glow[n] ? ease(f, glow[n][0], 8) * (1 - ease(f, glow[n][1] - 8, 8)) : 0;
            return (
              <g key={n} opacity={faint.includes(n) ? 0.3 : 1}>
                {gw > 0.01 && <circle cx={cx} cy={cy} r={r * g.sc * p + 9} fill="none" stroke={COL[n]} strokeWidth={12} opacity={0.5 * gw} />}
                <circle cx={cx} cy={cy} r={r * g.sc * p} fill={FILL[n]} stroke={COL[n]} strokeWidth={lw} />
              </g>
            );
          })}
          {dots && names.filter((n) => n !== 'E' && n !== 'F').map((n) => {
            const [x, y] = CIR[n];
            const [cx, cy] = pt(g, x, y);
            return <circle key={n} cx={cx} cy={cy} r={5} fill={INK} />;
          })}
          {dots && <circle cx={ox} cy={oy} r={5} fill={INK} />}
        </g>
        {clip && <rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} rx={28} fill="none" stroke="#c9ceda" strokeWidth={6} />}
      </Svg>
      {letters &&
        names.map((n) => {
          const p = drawn(n);
          if (p < 0.9 || faint.includes(n)) return null;
          const [x, y, r] = CIR[n];
          if (r * g.sc < 38) return null;
          const [lx, ly] = lpos(n);
          if (clip && (lx < clip[0] || lx > clip[0] + clip[2] || ly < clip[1] || ly > clip[1] + clip[3])) return null;
          return (
            <div key={n} style={{ position: 'absolute', left: lx - 40, top: ly - 34, width: 80, textAlign: 'center', fontSize: 52, lineHeight: '68px', fontWeight: 900, fontStyle: 'italic', color: COL[n] }}>{n}</div>
          );
        })}
      {q && f < eAt && f >= qOff && (() => { const [x, y] = pt(g, CIR.E[0], CIR.E[1]); return pill(x, y); })()}
      {qf && f < fAt && (() => { const [x, y] = pt(g, CIR.F[0], CIR.F[1]); return pill(x, y); })()}
    </>
  );
};

// ---------- question card + choices ----------
const CARD_X = 40;
const CARD_W = 1400;
const CARD_Y = 110;
const CHIP_Y = 668;
const I: React.FC<{ n: 'A' | 'B' | 'D' | 'E'; children?: React.ReactNode }> = ({ n }) => <span style={{ color: COL[n], fontStyle: 'italic', fontWeight: 900 }}>{n}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m1?: number; m1b?: number; m2?: number; mD?: number; mE?: number }> = ({
  x = CARD_X, y = CARD_Y, w = CARD_W, sz = 48, m1 = INF, m1b = INF, m2 = INF, mD = INF, mE = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A large circle has {mk(m1, 'radius 2')}. Circles <I n="A" /> and <I n="B" /> {mk(m1b, 'each have radius 1')} and lie inside the large circle.{' '}
      {mk(m2, <>Circles <I n="A" /> and <I n="B" /> touch each other, and each touches the large circle from inside.</>)}{' '}
      {mk(mD, <>Circle <I n="D" /> lies inside the large circle, outside <I n="A" /> and <I n="B" />, and touches <I n="A" />, <I n="B" /> and the large circle.</>)}{' '}
      {mk(mE, <>Circle <I n="E" /> is different from <I n="B" />, lies inside the large circle, outside <I n="A" /> and <I n="D" />, and touches <I n="A" />, <I n="D" /> and the large circle.</>)}{' '}
      What is the radius of circle <I n="E" />?
    </div>
  );
};
const CHOICES = [T`\dfrac{1}{4}`, T`\dfrac{1}{3}`, T`\dfrac{2}{5}`, T`\dfrac{1}{2}`, T`\dfrac{2}{3}`];
/** Five fraction chips, no letters (circle names are A, B, D, E). */
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; size?: number; pulses?: number[]; checkAt?: number; dimAt?: number; end?: number }> = ({
  x, y, start = 0, size = 50, pulses = [], checkAt = INF, dimAt = INF, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 28)));
        const right = i === 1 && f >= checkAt;
        const dim = i !== 1 && f >= dimAt ? 0.4 * ease(f, dimAt, 10) : 0;
        const gp = right ? Math.min(1.12, pop(f, checkAt)) : 1;
        return (
          <div key={i} style={{ background: right ? OK : C.card, color: right ? '#fff' : INK, border: `4px solid ${right ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 30px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: 1 - dim, transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <Tex tex={c} size={size} color={right ? '#fff' : INK} />
            {right ? '✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The pause countdown, scaled down so the figure above it fits (heading stays >= 48 px). */
const PauseCount: React.FC<{ scene: Scene; x: number; top: number; k: number }> = ({ scene, x, top, k }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: `${x}px ${top}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={top + 260} tick={TICK} />
  </div>
);

// ---------- intro ----------
const FI: FigP = { sc: 175, ox: 900, oy: 480 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = wf(scene, 0, 'radius one');
  const fall = wf(scene, 0, 'fall for it');
  const k = Math.min(1, Math.max(0, (f - fall) / 14));
  const shake = Math.sin(f * 1.9) * 9 * (1 - k) * (f >= fall ? 1 : 0);
  const red = f >= fall;
  const [qx, qy] = pt(FI, -1, 4 / 3);
  return (
    <>
      <Fig g={FI} letters="std" q />
      <Seg a={[420, 395]} b={[qx - 34, qy + 16]} start={one + 6} color={red ? RED : INK} w={5} />
      {f >= one && (
        <div style={{ position: 'absolute', left: 110 + shake, top: 300, width: 310, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${red ? RED : INK}`, borderRadius: 30, padding: '10px 10px 6px', boxShadow: '0 6px 24px rgba(30,40,80,0.12)', opacity: ease(f, one, 8), transform: `scale(${Math.min(1.08, pop(f, one))})` }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: red ? RED : INK }}>Florian says</div>
          <Tex tex={T`\dfrac{1}{2}`} size={88} color={red ? RED : INK} />
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: FigP = { sc: FI.sc + (FQ.sc - FI.sc) * k, ox: FI.ox + (FQ.ox - FI.ox) * k, oy: FI.oy + (FQ.oy - FI.oy) * k };
  const tD = wf(scene, 3, 'circle d');
  const tE = wf(scene, 3, 'circle e');
  const pulses = [wf(scene, 4, 'one over four'), wf(scene, 4, 'one over three'), wf(scene, 4, 'two over five'), wf(scene, 4, 'one over two'), wf(scene, 4, 'two over three')];
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const O = pt(FQ, 0, 0);
  const t2 = wf(scene, 1, 'radius two');
  const t1 = wf(scene, 1, 'both radius');
  const tc = [wf(scene, 2, 'touch each'), wf(scene, 2, 'big circle'), wf(scene, 2, 'big circle', 0, 6)];
  const [Ax, Ay] = pt(FQ, -1, 0);
  const [Bx, By] = pt(FQ, 1, 0);
  return (
    <>
      <QCard m1={t2} m1b={t1} m2={wf(scene, 2, 'touch each')} mD={tD} mE={tE} />
      <ChoiceRow x={CARD_X} y={CHIP_Y} start={30} pulses={pulses} />
      <Fig g={g} letters={k > 0.95 ? 'std' : false} q glow={{ D: [tD, tD + 50] }} qBump={[tE + 10, tE + 60]} />
      {/* L2: radii 2 and 1 */}
      <Seg a={O} b={[O[0], O[1] + 200]} start={t2} color={INK} w={6} />
      <Label x={O[0] + 30} y={O[1] + 100} start={t2 + 6} size={52} center={false} bg>2</Label>
      <Seg a={[Ax, Ay]} b={[Ax - 100, Ay]} start={t1} color={GRN} w={6} />
      <Label x={Ax - 50} y={Ay - 70} start={t1 + 6} size={52} color={GRN} bg>1</Label>
      <Seg a={[Bx, By]} b={[Bx + 100, By]} start={t1 + 8} color={GRN} w={6} />
      <Label x={Bx + 50} y={By - 70} start={t1 + 14} size={52} color={GRN} bg>1</Label>
      {/* L3: contact dots */}
      <Dot p={O} start={tc[0]} color={VIO} r={11} ring end={L3 + 600} />
      <Dot p={[Ax - 100, Ay]} start={tc[1]} color={VIO} r={11} ring />
      <Dot p={[Bx + 100, By]} start={tc[2]} color={VIO} r={11} ring />
      {/* L4: E, not B */}
      <Chip x={1745} y={635} center start={wf(scene, 3, 'not b')} end={wf(scene, 3, 'touches', 0, 0, 1) + 20} color="#8a91a0" soft size={48}>not this one</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const b0 = wf(scene, 0, 'circle b');
  const bEnd = wf(scene, 0, 'we want');
  const tA = wf(scene, 0, 'touches a', 1);
  const tD = wf(scene, 0, 'a d', 1);
  const tB = wf(scene, 0, 'big circle');
  const eAt = wf(scene, 0, 'other one');
  const O = pt(FQ, 0, 0);
  const BD = pt(FQ, 0.4, 0.8);
  const B2 = pt(FQ, 2, 0);
  return (
    <>
      <QCard />
      <ChoiceRow x={CARD_X} y={CHIP_Y} start={0} />
      <Fig g={FQ} letters="std" q glow={{ B: [b0, bEnd], E: [eAt, eAt + 80] }} qBump={[eAt, eAt + 30]} />
      <Dot p={O} start={tA} color={RED} r={11} ring end={bEnd} />
      <Dot p={BD} start={tD} color={RED} r={11} ring end={bEnd} />
      <Dot p={B2} start={tB} color={RED} r={11} ring end={bEnd} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={CARD_X} y={CHIP_Y} start={0} />
    <Fig g={{ sc: 50, ox: 1670, oy: 235 }} q />
    <PauseCount scene={scene} x={1670} top={350} k={0.85} />
  </>
);

// ---------- solution 1 ----------
const Touch: SceneComponent = ({ scene }) => {
  const [Ox, Oy] = pt(F1, 0, 0);
  const [Ax] = pt(F1, -1, 0);
  const [Bx] = pt(F1, 1, 0);
  const o1 = wf(scene, 0, 'outside');
  const o2 = wf(scene, 0, 'inside');
  const zz = wf(scene, 1, 'zero zero');
  const am = wf(scene, 1, 'minus one zero');
  const bm = wf(scene, 1, "b's at");
  return (
    <>
      <Fig g={F1} letters="std" q />
      {/* L1: the two touching rules */}
      <Chip x={960} y={150} start={o1} color={VIO} soft>outside</Chip>
      <Diagram1 start={o1} lab={wf(scene, 0, 'radius')} />
      <Chip x={960} y={470} start={o2} color={VIO} soft>inside</Chip>
      <Diagram2 start={o2} lab={wf(scene, 0, 'big minus small')} />
      {/* L2: axes and points */}
      <Axes start={wf(scene, 1, 'put')} />
      <Dot p={[Ox, Oy]} start={zz} color={INK} />
      <TexTag x={Ox} y={Oy - 92} start={zz} tex="(0, 0)" size={48} />
      <TexTag x={Ax - 45} y={Oy - 92} start={am} tex="(-1, 0)" size={48} />
      <TexTag x={Bx + 45} y={Oy - 92} start={bm} tex="(1, 0)" size={48} />
      <Dot p={[Ax, Oy]} start={am} color={GRN} />
      <Dot p={[Bx, Oy]} start={bm} color={GRN} />
    </>
  );
};
const Axes: React.FC<{ start: number; yAxis?: boolean; yStart?: number; dashed?: boolean }> = ({ start, yAxis = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [Ox, Oy] = pt(F1, 0, 0);
  const o = ease(f, start, 14);
  return (
    <Svg>
      <g opacity={0.55 * o} stroke="#aab0bf" strokeWidth={3}>
        <line x1={Ox - 400} y1={Oy} x2={Ox + 400} y2={Oy} />
        {yAxis && <line x1={Ox} y1={Oy - 360} x2={Ox} y2={Oy + 350} />}
      </g>
    </Svg>
  );
};
const Diagram1: React.FC<{ start: number; lab: number }> = ({ start, lab }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 12);
  return (
    <>
      <Svg>
        <g opacity={o}>
          <circle cx={1300} cy={300} r={70} fill="rgba(12,194,129,0.14)" stroke={GRN} strokeWidth={5} />
          <circle cx={1475} cy={300} r={105} fill="rgba(123,97,255,0.14)" stroke={VIO} strokeWidth={5} />
          <line x1={1300} y1={300} x2={1475} y2={300} stroke={RED} strokeWidth={7} />
          <circle cx={1300} cy={300} r={6} fill={INK} />
          <circle cx={1475} cy={300} r={6} fill={INK} />
        </g>
      </Svg>
      <TexTag x={1400} y={118} start={lab} tex={T`r_1 + r_2`} color={RED} />
      <Seg a={[1400, 188]} b={[1378, 296]} start={lab} color={RED} w={4} dur={8} />
    </>
  );
};
const Diagram2: React.FC<{ start: number; lab: number }> = ({ start, lab }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 12);
  return (
    <>
      <Svg>
        <g opacity={o}>
          <circle cx={1400} cy={650} r={150} fill="none" stroke={INK} strokeWidth={5} />
          <circle cx={1490} cy={650} r={60} fill="rgba(12,194,129,0.14)" stroke={GRN} strokeWidth={5} />
          <line x1={1400} y1={650} x2={1490} y2={650} stroke={RED} strokeWidth={7} />
          <circle cx={1400} cy={650} r={6} fill={INK} />
          <circle cx={1490} cy={650} r={6} fill={INK} />
        </g>
      </Svg>
      <TexTag x={1735} y={618} start={lab} tex={T`R - r`} color={RED} />
      <Seg a={[1665, 650]} b={[1496, 650]} start={lab} color={RED} w={4} dur={8} />
    </>
  );
};

const SolD: SceneComponent = ({ scene }) => {
  const [Ox, Oy] = pt(F1, 0, 0);
  const [Ax] = pt(F1, -1, 0);
  const [Dx, Dy] = pt(F1, 0, 4 / 3);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const s0 = wf(scene, 0, 'radius s');
  const sev = wf(scene, 0, 'two minus');
  const a1 = wf(scene, 1, 'one across');
  const a2 = wf(scene, 1, 'two minus');
  const a3 = wf(scene, 1, 'one plus');
  const RX = 960;
  return (
    <>
      <Fig g={F1} letters="std" dots q />
      <Axes start={0} />
      {/* L1 */}
      <Seg a={[Dx, Dy]} b={[Dx + 117, Dy]} start={s0} color={VIO} w={6} end={L5} />
      <Label x={Dx + 160} y={Dy - 80} start={s0 + 6} size={48} color={VIO} center={false} bg end={L5}>radius <i>s</i></Label>
      <Seg a={[Ox, Oy]} b={[Dx, Dy]} start={sev} color={RED} w={8} end={L2 + 400} />
      <TexTag x={Ox + 60} y={(Oy + Dy) / 2 - 10} start={sev + 10} tex="2 - s" color={RED} end={L2 + 400} />
      {/* L2: the thin triangle */}
      <Seg a={[Ax, Oy]} b={[Ox, Oy]} start={a1} color={GRN} w={8} end={L5} />
      <TexTag x={(Ax + Ox) / 2} y={Oy + 18} start={a1 + 6} tex="1" color={GRN} end={L5} />
      <Seg a={[Ox, Oy]} b={[Dx, Dy]} start={a2} color={RED} w={8} end={L5} />
      <TexTag x={Ox + 60} y={(Oy + Dy) / 2 - 10} start={a2 + 8} tex="2 - s" color={RED} end={L5} />
      <Seg a={[Ax, Oy]} b={[Dx, Dy]} start={a3} color={VIO} w={8} end={L5} />
      <TexTag x={Ax - 30} y={(Oy + Dy) / 2 - 20} start={a3 + 8} tex="1 + s" color={VIO} end={L5} />
      <RightMark start={a1} end={L5} />
      {/* L3-L4: the equation */}
      <EqSplit x={RX} y={170} dim={L4 + 20} parts={[[T`1 + (2 - s)^2`, wf(scene, 2, 'one plus two')], [T`= (1 + s)^2`, wf(scene, 2, 'equals')]]} />
      <EqSplit x={RX} y={290} dim={wf(scene, 3, 'five')} parts={[[T`1 + 4 - 4s + \color{#ef4343}{\cancel{s^2}}`, L4 + 4], [T`= 1 + 2s + \color{#ef4343}{\cancel{s^2}}`, wf(scene, 3, 'cross', 0, 6)]]} />
      <EqSplit x={RX} y={410} parts={[[T`5 - 4s`, wf(scene, 3, 'five minus')], [T`= 1 + 2s`, wf(scene, 3, 'equals')]]} />
      <EqSplit x={RX} y={540} lastColor={OK} size={64} parts={[[T`s =`, wf(scene, 3, 's is')], [T`\dfrac{2}{3}`, wf(scene, 3, 'two over three')]]} />
      {/* L5 */}
      <TexTag x={Dx + 150} y={Dy + 20} start={wf(scene, 4, 'zero four')} tex={T`(0, 4/3)`} color={VIO} size={48} />
      <Label x={Dx + 160} y={Dy - 80} start={L5 + 2} size={48} color={VIO} center={false} bg>radius 2/3</Label>
    </>
  );
};
const RightMark: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [Ox, Oy] = pt(F1, 0, 0);
  return (
    <Svg>
      <path d={`M ${Ox - 24} ${Oy} L ${Ox - 24} ${Oy - 24} L ${Ox} ${Oy - 24}`} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, start + 6, 8)} />
    </Svg>
  );
};

const SolE: SceneComponent = ({ scene }) => {
  const [Ox, Oy] = pt(F1, 0, 0);
  const [Ax, Ay] = pt(F1, -1, 0);
  const [Dx, Dy] = pt(F1, 0, 4 / 3);
  const P = pt(F1, -1.15, 1.25); // the unknown placeholder
  const L2 = at(scene, 1);
  const RX = 1010;
  const t1 = wf(scene, 0, 'two minus');
  const t2 = wf(scene, 1, 'one plus');
  const t3 = wf(scene, 1, 'and two');
  return (
    <>
      <Fig g={F1} letters="std" dots />
      <Placeholder p={P} start={wf(scene, 0, 'now')} />
      <TexTag x={125} y={P[1] - 85} start={wf(scene, 0, 'x comma y')} tex="(x, y)" size={48} />
      <Seg a={[200, P[1] - 50]} b={[P[0] - 24, P[1] - 8]} start={wf(scene, 0, 'x comma y')} color={INK} w={3} dur={10} />
      <TexTag x={125} y={P[1] + 20} start={wf(scene, 0, 'radius r')} tex={T`\text{radius } r`} size={48} />
      <Seg a={[205, P[1] + 40]} b={[P[0] - 26, P[1] + 8]} start={wf(scene, 0, 'radius r')} color={INK} w={3} dur={10} />
      <Seg a={[Ox, Oy]} b={P} start={t1} color={RED} w={6} />
      <TexTag x={(Ox + P[0]) / 2 + 55} y={(Oy + P[1]) / 2 + 30} start={t1 + 8} tex="2 - r" color={RED} end={L2} />
      <NumB x={RX - 70} y={185} n={1} start={t1} />
      <Eq x={RX} y={170} start={t1} tex={T`x^2 + y^2 = (2 - r)^2`} />
      <Seg a={[Ax, Ay]} b={P} start={t2} color={GRN} w={6} />
      <TexTag x={Ax - 110} y={Ay - 135} start={t2 + 8} tex="1 + r" color={GRN} />
      <Seg a={[Dx, Dy]} b={P} start={wf(scene, 1, 'two over three')} color={VIO} w={6} />
      <TexTag x={Dx - 85} y={Dy + 55} start={wf(scene, 1, 'two over three') + 8} tex="2/3 + r" color={VIO} size={48} />
      <NumB x={RX - 70} y={295} n={2} start={t2} />
      <Eq x={RX} y={280} start={t2} tex={T`(x + 1)^2 + y^2 = (1 + r)^2`} />
      <NumB x={RX - 70} y={440} n={3} start={t3} />
      <EqSplit x={RX} y={395} parts={[[T`x^2 + \left(y - \dfrac{4}{3}\right)^2`, t3], [T`= \left(\dfrac{2}{3} + r\right)^2`, wf(scene, 1, 'two over three')]]} size={56} />
      <Chip x={RX} y={575} start={wf(scene, 1, 'three equations')} color={VIO}>3 equations</Chip>
    </>
  );
};
const Placeholder: React.FC<{ p: [number, number]; start: number; end?: number }> = ({ p, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg>
      <circle cx={p[0]} cy={p[1]} r={26} fill="none" stroke="#8a91a0" strokeWidth={4} strokeDasharray="8 7" opacity={0.7 * ease(f, start, 10) * (1 - ease(f, end - 10, 10))} />
    </Svg>
  );
};

const SolSub: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const x0 = 150;
  const sq = wf(scene, 0, 'squares');
  const sub = wf(scene, 0, 'second minus first');
  const can = wf(scene, 0, 'and x');
  const R = T`\color{#ef4343}`;
  return (
    <>
      {/* original rows, then expanded, then the squares struck */}
      <NumB x={x0 - 80} y={165} n={1} start={sq} />
      <NumB x={x0 - 80} y={265} n={2} start={sq} />
      <Eq x={x0} y={150} start={sq} end={sub} tex={T`x^2 + y^2 = (2 - r)^2`} />
      <Eq x={x0} y={250} start={sq} end={sub} tex={T`(x + 1)^2 + y^2 = (1 + r)^2`} />
      <Eq x={x0} y={150} start={sub} end={can} tex={T`x^2 + y^2 = 4 - 4r + r^2`} />
      <Eq x={x0} y={250} start={sub} end={can} tex={T`x^2 + 2x + 1 + y^2 = 1 + 2r + r^2`} />
      <Eq x={x0} y={150} start={can} tex={T`${R}{\cancel{x^2}} + ${R}{\cancel{y^2}} = 4 - 4r + ${R}{\cancel{r^2}}`} dim={L2} />
      <Eq x={x0} y={250} start={can} tex={T`${R}{\cancel{x^2}} + 2x + 1 + ${R}{\cancel{y^2}} = 1 + 2r + ${R}{\cancel{r^2}}`} dim={L2} />
      <Chip x={1330} y={190} start={sub} color={VIO} soft><Nb n={2} /> − <Nb n={1} /></Chip>
      {/* L2 */}
      <EqSplit x={x0} y={400} dim={L3} parts={[[T`2x + 1`, wf(scene, 1, 'two x')], [T`= 6r - 3`, wf(scene, 1, 'equals')]]} />
      <EqSplit x={x0} y={510} dim={L3} parts={[[T`x`, wf(scene, 1, 'so x')], [T`= 3r - 2`, wf(scene, 1, 'equals', 0, 0, 1)]]} lastColor={OK} />
      {/* L3 */}
      <Chip x={x0 - 10} y={635} start={wf(scene, 2, 'third minus first')} color={VIO} soft><Nb n={3} /> − <Nb n={1} /></Chip>
      <EqSplit x={x0 + 250} y={635} lastColor={OK} parts={[[T`y`, wf(scene, 2, 'gives')], [T`= 2 - 2r`, wf(scene, 2, 'equals')]]} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const RX = 905;
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const P = pt(F1, -1.15, 1.25);
  const [Ax, Ay] = pt(F1, -1, 0);
  const [Ex, Ey] = pt(F1, -1, 4 / 3);
  const [Dx, Dy] = pt(F1, 0, 4 / 3);
  const rev = L5 + 4;
  const end = lineEnd(scene, 4);
  return (
    <>
      <Fig g={F1} letters="std" dots q qOff={L4 + 20} eAt={rev} glow={{ B: [wf(scene, 2, 'circle b'), wf(scene, 2, 'circle b') + 50], E: [rev, rev + 60] }} />
      <Placeholder p={P} start={0} end={L4 + 12} />
      {/* L1 */}
      <Eq x={RX} y={140} start={wf(scene, 0, 'put')} tex={T`(3r - 2)^2 + (2 - 2r)^2 = (2 - r)^2`} size={56} dim={L3} />
      <EqSplit x={RX} y={225} dim={L3} parts={[[T`3r^2`, wf(scene, 0, 'three r')], [T`- 4r`, wf(scene, 0, 'four r')], [T`+ 1`, wf(scene, 0, 'plus one')], [T`= 0`, wf(scene, 0, 'equals zero')]]} />
      {/* L2 */}
      <EqSplit x={RX} y={310} dim={L5} parts={[[T`(3r - 1)`, wf(scene, 1, 'three r')], [T`(r - 1)`, wf(scene, 1, 'times r')], [T`= 0`, wf(scene, 1, 'equals zero')]]} />
      <Chip x={RX} y={395} start={wf(scene, 1, 'two roots')} color={VIO}>2 roots</Chip>
      {/* L3 */}
      <EqSplit x={RX} y={480} dim={L5} parts={[[T`r = 1`, wf(scene, 2, 'root r')], [T`\quad (x, y) = (1, 0)`, wf(scene, 2, 'at one zero')]]} />
      {/* L5 reveal */}
      <EqSplit x={RX + 700} y={470} size={64} lastColor={OK} parts={[[T`r =`, rev], [T`\dfrac{1}{3}`, rev + 4]]} />
      <ChoiceRow x={RX} y={705} start={L5} checkAt={rev + 4} dimAt={rev + 14} />
      {/* L6 */}
      <Dot p={[Ex, Ey]} start={wf(scene, 5, 'minus one')} color={OK} r={8} />
      <TexTag x={140} y={Ey - 100} start={wf(scene, 5, 'minus one')} tex={T`(-1, 4/3)`} color={OK} size={48} />
      <Seg a={[270, Ey - 85]} b={[Ex - 8, Ey - 8]} start={wf(scene, 5, 'minus one')} color={OK} w={3} dur={10} />
      <Seg a={[Ax, Ay]} b={[Ex, Ey]} start={wf(scene, 5, 'right above')} color={OK} w={6} dash="12 10" />
      <Seg a={[Ex, Ey]} b={[Dx, Dy]} start={wf(scene, 5, 'level with')} color={OK} w={6} dash="12 10" />
      <Glow start={wf(scene, 5, 'level with', 0, 26)} />
      <Chime start={end} />
    </>
  );
};
const Glow: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [Ax, Ay] = pt(F1, -1, 0);
  const [Dx, Dy] = pt(F1, 0, 4 / 3);
  const o = ease(f, start, 14) * 0.9;
  return (
    <Svg>
      <rect x={Ax} y={Dy} width={Dx - Ax} height={Ay - Dy} fill="rgba(33,196,93,0.22)" stroke={OK} strokeWidth={4} strokeDasharray="12 10" opacity={o} />
    </Svg>
  );
};

// ---------- solution 2 ----------
const F2: FigP = { sc: 140, ox: 400, oy: 480 };
const BendPill: React.FC<{ x: number; y: number; start: number; name: string; col: string; tex: string; italic?: boolean }> = ({ x, y, start, name, col, tex, italic = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${col}`, borderRadius: 44, padding: '8px 26px', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%' }}>
      <span style={{ fontSize: 52, fontWeight: 900, fontStyle: italic ? 'italic' : 'normal', color: col }}>{name}</span>
      <Tex tex={tex} size={56} />
    </div>
  );
};
const Arrows: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [Ox, Oy] = pt(F2, 0, 0);
  const R = 2 * F2.sc - 22;
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [Ox + R * Math.cos((a * Math.PI) / 180), Oy - R * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M ${x0} ${y0} A ${R} ${R} 0 0 0 ${x1} ${y1}`;
  };
  const o = ease(f, start, 14) * (1 - ease(f, end - 8, 8));
  const heads = [100, 220, 340].map((a1) => {
    const t = (a1 * Math.PI) / 180;
    const x = Ox + R * Math.cos(t), y = Oy - R * Math.sin(t);
    const dx = -Math.sin(t), dy = -Math.cos(t); // direction of travel (counter-clockwise on screen)
    const nx = -dy, ny = dx;
    return `${x + dx * 16},${y + dy * 16} ${x - dx * 6 + nx * 16},${y - dy * 6 + ny * 16} ${x - dx * 6 - nx * 16},${y - dy * 6 - ny * 16}`;
  });
  return (
    <Svg>
      <g opacity={o} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round">
        {[[20, 100], [140, 220], [260, 340]].map(([a, b], i) => <path key={i} d={arc(a, b)} />)}
      </g>
      <g opacity={o} fill={AMB}>
        {heads.map((h, i) => <polygon key={i} points={h} />)}
      </g>
    </Svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6);
  const RX = 740;
    const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const bigT = w(1, 'big circle');
  return (
    <>
      <Fig g={F2} letters="std" eAt={-100} glow={{ A: [w(2, "a's bend"), w(2, "d's bend")], D: [w(2, "d's bend"), w(2, 'all three')], B: [w(5, 'circle b'), w(5, 'bend three')], E: [w(5, 'circle e'), w(5, 'circle e') + 90] }} />
      <Arrows start={bigT} end={w(2, "a's bend")} />
      {/* L1 */}
      <Chip x={RX} y={88} start={w(0, "descartes'")} color={VIO} soft size={52}>Descartes' circle theorem</Chip>
      <EqSplit x={RX + 720} y={100} end={L7} size={52} parts={[[T`\text{bend} =`, w(0, 'bend')], [T`\dfrac{1}{\text{radius}}`, w(0, 'one over')]]} size={60} />
      {/* bend tags */}
      <BendPill x={RX} y={270} start={w(1, 'minus one over two')} name="big" col={INK} italic={false} tex={T`-\dfrac{1}{2}`} />
      <BendPill x={RX + 310} y={270} start={w(2, 'one')} name="A" col={GRN} tex="1" />
      <BendPill x={RX + 500} y={270} start={w(2, 'three over two')} name="D" col={VIO} tex={T`\dfrac{3}{2}`} />
      <BendPill x={RX + 740} y={270} start={w(5, 'bend three')} name="E" col={OK} tex="3" />
      {/* rows */}
      <EqSplit x={RX} y={435} end={L7} parts={[[T`-\dfrac{1}{2} + 1 + \dfrac{3}{2}`, w(2, 'all three')], [T`= 2`, w(2, 'to two', 0, -6)]]} />
      <EqSplit x={RX + 560} y={435} end={L7} parts={[[T`-\dfrac{1}{2}`, w(3, 'minus one over two')], [T`+ \dfrac{3}{2}`, w(3, 'plus three over two')], [T`- \dfrac{3}{4}`, w(3, 'minus three over four')], [T`= \dfrac{1}{4}`, w(3, 'one over four')]]} />
      <EqSplit x={RX} y={605} end={L7} parts={[[T`\text{new bend} = \text{sum} \pm 2\sqrt{\text{pair products}}`, w(4, 'new bend')]]} size={52} />
      <EqSplit x={RX} y={690} end={L7} parts={[[T`2 \pm 2\sqrt{\dfrac{1}{4}}`, w(4, 'twice')], [T`= 2 \pm 1`, w(4, "that's")]]} />
      <EqSplit x={RX + 550} y={680} end={L7} parts={[[T`2 - 1 = 1`, w(5, 'bend one')]]} />
      <EqSplit x={RX + 550} y={760} end={L7} parts={[[T`2 + 1 = 3`, w(5, 'bend three')]]} />
      <Chip x={RX + 880} y={735} start={w(5, 'radius one over three')} end={L7} color={OK}><Tex tex={T`r = 1/3`} size={48} color="#fff" /></Chip>
      {/* L7 */}
      <Card x={RX} y={255} w={1060} h={430} start={L7} color={VIO} />
      <Label x={RX + 530} y={310} start={L7 + 10} size={64} weight={900}>Four circles, all touching</Label>
      <Label x={RX + 530} y={440} start={w(6, 'four circles')} size={60} color={VIO} weight={900}>use the bends</Label>
      <Label x={RX + 530} y={560} start={w(6, 'each other')} size={52} color={C.muted}>every circle touches the others</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cards: [number, number][] = [[60, 125], [980, 125], [60, 480], [980, 480]];
  const CW = 880, CH = 335;
  const starts = [0, at(scene, 1), at(scene, 2), at(scene, 3)];
  const hdr = (i: number, txt: string) => <Chip x={cards[i][0] + 30} y={cards[i][1] + 20} start={starts[i]} color={RED} soft size={52}>{txt}</Chip>;
  const [x1, y1] = cards[0], [x2, y2] = cards[1], [x3, y3] = cards[2], [x4, y4] = cards[3];
  const mini: FigP = { sc: 50, ox: x2 + 170, oy: y2 + 215 };
  const mini4: FigP = { sc: 45, ox: x4 + 760, oy: y4 + 210 };
  const strike = (x: number, y: number, start: number) => <Strike x={x + 22} y={y + 58} w={135} start={start} />;
  return (
    <>
      {cards.map(([x, y], i) => <Card key={i} x={x} y={y} w={CW} h={CH} start={starts[i]} />)}
      {/* 1/2 */}
      {hdr(0, '1/2')}
      <EqSplit x={x1 + 30} y={y1 + 100} parts={[[T`-\dfrac{1}{2} + 1 + \dfrac{3}{2}`, w(0, 'adds up')], [T`= 2`, w(0, 'get two')]]} />
      <Label x={x1 + 30} y={y1 + 250} start={w(0, 'flips')} center={false} size={52}>flip 2 → 1/2</Label>
      <Chip x={x1 + 250} y={y1 + 20} start={w(0, 'skips')} color={RED} soft>± part skipped</Chip>
      {strike(x1, y1, w(0, 'skips', 0, 6))}
      {/* 2/3 */}
      {hdr(1, '2/3')}
      <Fig g={mini} glow={{ D: [w(1, 'circle d'), w(1, 'circle d') + 120] }} faint={['A', 'B']} lw={3} />
      <Chip x={x2 + 330} y={y2 + 125} start={w(1, 'radius of')} color={VIO} soft><span style={{ fontStyle: 'italic' }}>D</span>: radius 2/3</Chip>
      <Chip x={x2 + 330} y={y2 + 235} start={w(1, 'wrong circle')} color={RED}>wrong circle</Chip>
      {strike(x2, y2, w(1, 'wrong'))}
      {/* 1/4 */}
      {hdr(2, '1/4')}
      <EqSplit x={x3 + 30} y={y3 + 100} parts={[[T`-\dfrac{1}{2}`, w(2, 'sum of the')], [T`+ \dfrac{3}{2}`, w(2, 'pair')], [T`- \dfrac{3}{4}`, w(2, 'products')], [T`= \dfrac{1}{4}`, w(2, 'products', 0, 14)]]} />
      <Chip x={x3 + 30} y={y3 + 245} start={w(2, 'the radius')} color={RED}>that's not a radius</Chip>
      {strike(x3, y3, w(2, 'as the', 0, 4))}
      {/* 2/5 */}
      {hdr(3, '2/5')}
      <Fig g={mini4} bigDim lw={3} />
      <Chip x={x4 + 250} y={y4 + 20} start={w(3, 'dropped')} color={RED} soft>no big circle</Chip>
      <EqSplit x={x4 + 30} y={y4 + 100} parts={[[T`1 + \dfrac{3}{2}`, w(3, 'one plus three')], [T`= \dfrac{5}{2}`, w(3, 'three over two', 0, 4)]]} />
      <Label x={x4 + 30} y={y4 + 250} start={w(3, 'three over two', 1, 6)} center={false} size={52}>flip 5/2 → 2/5</Label>
      {strike(x4, y4, w(3, 'dropped', 0, 10))}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; start?: number }> = ({ y, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1080, top: y, width: 800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      Circle <span style={{ color: AMB, fontStyle: 'italic', fontWeight: 900 }}>F</span> touches <span style={{ color: GRN, fontStyle: 'italic', fontWeight: 900 }}>A</span>, <span style={{ color: OK, fontStyle: 'italic', fontWeight: 900 }}>E</span> and the big circle.{' '}
      <span style={{ color: AMB, fontStyle: 'italic', fontWeight: 900 }}>F</span> is not <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>D</span>. Radius of <span style={{ color: AMB, fontStyle: 'italic', fontWeight: 900 }}>F</span>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={FZ} letters="zoom" eAt={-100} qf clip={ZCLIP} glow={{ A: [wf(scene, 0, 'touches'), wf(scene, 0, 'and the')], E: [wf(scene, 0, 'e and', 0), wf(scene, 0, 'and the')] }} />
    <Chip x={1080} y={120} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={240} start={wf(scene, 0, 'tuck') - 10} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={FZ} letters="zoom" eAt={-100} qf clip={ZCLIP} />
    <VCard y={130} />
    <PauseCount scene={scene} x={1480} top={400} k={0.8} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const RX = 1060;
  const C2 = 1600;
  const L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  return (
    <>
      <Fig g={FZ} letters="zoom" eAt={-100} qf fAt={L6 + 4} clip={ZCLIP} glow={{ A: [w(0, 'for a'), w(0, 'and three')], E: [w(0, 'for e'), w(0, 'for e') + 50], D: [w(3, 'circle d'), w(3, 'circle d') + 70], F: [L6 + 4, L6 + 70] }} />
      <BendPill x={RX} y={95} start={w(0, 'minus one over two')} name="big" col={INK} italic={false} tex={T`-\dfrac{1}{2}`} />
      <BendPill x={RX + 330} y={95} start={w(0, 'for a')} name="A" col={GRN} tex="1" />
      <BendPill x={RX + 530} y={95} start={w(0, 'for e')} name="E" col={OK} tex="3" />
      <EqSplit x={RX} y={275} parts={[[T`-\dfrac{1}{2} + 1 + 3`, w(1, 'they add')], [T`= \dfrac{7}{2}`, w(1, 'seven over two')]]} />
      <EqSplit x={RX} y={440} parts={[[T`-\dfrac{1}{2}`, w(1, 'minus one over two')], [T`+ 3`, w(1, 'plus three')], [T`- \dfrac{3}{2}`, w(1, 'minus three over two')], [T`= 1`, w(1, "that's one")]]} />
      <EqSplit x={C2} y={290} parts={[[T`\sqrt{1}`, w(2, 'the root')], [T`= 1`, w(2, 'is one', 0, -6)]]} />
      <EqSplit x={C2} y={440} parts={[[T`\dfrac{7}{2}`, w(2, 'seven over two')], [T`\pm 2`, w(2, 'plus or minus two')]]} />
      <EqSplit x={RX} y={615} parts={[[T`\dfrac{7}{2} - 2`, w(3, 'minus two')], [T`= \dfrac{3}{2}`, w(3, 'three over two')]]} />
      <EqSplit x={RX + 440} y={615} parts={[[T`\dfrac{7}{2} + 2`, w(3, 'plus two')], [T`= \dfrac{11}{2}`, w(3, 'eleven over two')]]} />
      <Badge x={140} y={215} r={80} start={L6 + 6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const RX = 960;
  const rows: [number, string, string][] = [
    [w(0, 'touching circles'), '1', 'Touching circles'],
    [w(0, 'center distances'), '2', 'Centers: outside add, inside subtract'],
    [w(0, 'subtract'), '3', 'Subtract the equations: squares cancel'],
  ];
  return (
    <>
      <Fig g={F1} letters="std" eAt={-100} fAt={-100} />
      {rows.map(([s, n, t], i) => (
        <Chip key={n} x={RX} y={170 + i * 190} start={s} end={L2 + 400} color={i === 2 ? GRN : VIO} soft size={50}>
          <span style={{ fontWeight: 900 }}>{n}</span>
          <span style={{ whiteSpace: 'normal', display: 'inline-block', maxWidth: 780, lineHeight: 1.15 }}>{t}</span>
        </Chip>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-touch': Touch,
  'sol1-d': SolD,
  'sol1-e': SolE,
  'sol1-subtract': SolSub,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pre-pause figure with a glowing "?" in the corner gap. No E, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Squeeze', <span key="u" style={{ color: RED }}>It In?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Fig g={{ sc: 150, ox: 330, oy: 340 }} letters="std" q qScale={1.35} lw={6} />
    </div>
  </ThumbFrame>
);

export type { Scene };
