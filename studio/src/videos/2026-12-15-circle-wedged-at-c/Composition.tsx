import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-circle-wedged-at-c';
const CHIME = `${SLUG}/sfx/fs-541985.mp3`;
const TICK = `${SLUG}/sfx/fs-668355.mp3`;

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const MET = '#8d9ab3';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

// ---------- geometry (main figure: 65 px per unit, A = (200, 700)) ----------
const S5 = Math.sqrt(5);
const SS = 14 - 6 * S5; // 0.5836
const SP = 65 * SS; // 37.9 px
const A0 = [200, 700], B0 = [720, 700], C0 = [720, 180], D0 = [200, 180];
const OC = [460, 505], OR = 325, MP = [460, 180], NP = [460, 700], QP = [460, 830];
const PC = [720 - SP, 180 + SP];
const TP = [OC[0] + ((PC[0] - OC[0]) * OR) / (OR + SP), OC[1] + ((PC[1] - OC[1]) * OR) / (OR + SP)];
const QQ = [PC[0], OC[1]]; // (8 - s, 3)
const LENS = { x: 900, y: 300, r: 150, k: 3, fx: 690, fy: 210 }; // zoom lens on corner C

// ---------- svg primitives ----------
const ZoomCtx = createContext(1);
const useZ = () => useContext(ZoomCtx);

const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; italic?: boolean; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 52, color = INK, anchor = 'start', weight = 800, italic = false, children,
}) => {
  const f = useCurrentFrame();
  const z = useZ();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size / z} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={color} textAnchor={anchor}
      opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} style={{ paintOrder: 'stroke', stroke: '#fff', strokeWidth: 9 / z, strokeLinejoin: 'round' }}>
      {children}
    </text>
  );
};
const Seg: React.FC<{ a: number[]; b: number[]; start?: number; end?: number; color?: string; w?: number; dash?: number; grow?: number; op?: number }> = ({
  a, b, start = 0, end = INF, color = INK, w = 6, dash, grow = 14, op = 1,
}) => {
  const f = useCurrentFrame();
  const z = useZ();
  if (f < start || f >= end) return null;
  const p = ease(f, start, grow);
  return (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w / z}
      strokeLinecap="round" strokeDasharray={dash ? `${dash / z} ${dash / z}` : undefined} opacity={op * (1 - ease(f, end - 7, 7))} />
  );
};
const Dot: React.FC<{ p: number[]; start?: number; end?: number; color?: string; r?: number; pulse?: boolean }> = ({ p, start = 0, end = INF, color = INK, r = 12, pulse = false }) => {
  const f = useCurrentFrame();
  const z = useZ();
  if (f < start || f >= end) return null;
  const g = ease(f, start, 26);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {pulse && f < start + 30 && <circle cx={p[0]} cy={p[1]} r={(r + 40 * g) / z} fill="none" stroke={color} strokeWidth={5 / z} opacity={1 - g} />}
      <circle cx={p[0]} cy={p[1]} r={(r / z) * Math.min(1.15, pop(f, start))} fill={color} />
    </g>
  );
};
const Ring: React.FC<{ c: number[]; r: number; start?: number; end?: number; color?: string; w?: number; dash?: number; fill?: string; op?: number }> = ({
  c, r, start = 0, end = INF, color = INK, w = 6, dash, fill = 'none', op = 1,
}) => {
  const f = useCurrentFrame();
  const z = useZ();
  if (f < start || f >= end) return null;
  return <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={color} strokeWidth={w / z} strokeDasharray={dash ? `${dash / z} ${dash / z}` : undefined} opacity={op * ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};
const Poly: React.FC<{ pts: number[][]; start?: number; end?: number; fill: string }> = ({ pts, start = 0, end = INF, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />;
};
const G: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 8) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

// ---------- the figure ----------
const Qchip: React.FC<{ c: number[]; end: number }> = ({ c, end }) => {
  const f = useCurrentFrame();
  const z = useZ();
  if (f >= end) return null;
  const s = 1 + 0.1 * Math.sin(f / 5);
  return (
    <g opacity={1 - ease(f, end - 6, 6)} transform={`translate(${c[0]} ${c[1]}) scale(${s})`}>
      <circle r={46 / 1} fill={RED} stroke="#fff" strokeWidth={5 / z} />
      <text y={20} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
    </g>
  );
};

/** Square + omega + corner circle + letters. Drawn in figure units (a lens re-draws it magnified). */
const FigBody: React.FC<{ uid: string; labels?: boolean; small?: number; qEnd?: number; glow?: number; omegaOp?: number }> = ({ uid, labels = true, small, qEnd = INF, glow, omegaOp = 1 }) => {
  const f = useCurrentFrame();
  const z = useZ();
  const r = small === undefined || f < small ? 0 : SP * ease(f, small, 18);
  const lbl = (x: number, y: number, dx: number, dy: number, t: string, anchor: 'start' | 'end') => (
    <Txt x={x + dx / z} y={y + dy / z} anchor={anchor} italic size={52}>{t}</Txt>
  );
  return (
    <>
      <defs>
        <clipPath id={`${uid}-up`}><rect x={0} y={0} width={1920} height={700} /></clipPath>
        <clipPath id={`${uid}-dn`}><rect x={0} y={700} width={1920} height={400} /></clipPath>
      </defs>
      <rect x={200} y={180} width={520} height={520} fill="#fff" stroke={INK} strokeWidth={5 / z} />
      <circle cx={OC[0]} cy={OC[1]} r={OR} fill="none" stroke={GRN} strokeWidth={7 / z} clipPath={`url(#${uid}-up)`} opacity={omegaOp} />
      <circle cx={OC[0]} cy={OC[1]} r={OR} fill="none" stroke={GRN} strokeWidth={7 / z} clipPath={`url(#${uid}-dn)`} opacity={0.3 * omegaOp} />
      {r > 0 && (
        <circle cx={720 - r} cy={180 + r} r={r} fill="rgba(123,97,255,0.18)" stroke={glow !== undefined && f >= glow ? OK : VIO} strokeWidth={(glow !== undefined && f >= glow ? 9 : 6) / z} />
      )}
      {labels && (
        <>
          {lbl(A0[0], A0[1], -22, 22, 'A', 'end')}
          {lbl(B0[0], B0[1], 22, 22, 'B', 'start')}
          {lbl(C0[0], C0[1], 22, -6, 'C', 'start')}
          {lbl(D0[0], D0[1], -22, -6, 'D', 'end')}
        </>
      )}
      {labels && <><line x1={744} y1={230} x2={722} y2={184} stroke={RED} strokeWidth={4 / z} opacity={f < qEnd ? 1 : 0} /><Qchip c={[790, 250]} end={qEnd} /></>}
    </>
  );
};

type FigProps = {
  tx?: number; ty?: number; sc?: number; labels?: boolean; small?: number; qEnd?: number; glow?: number; omegaOp?: number;
  lens?: [number, number]; lensExtra?: React.ReactNode; lensGlow?: number; children?: React.ReactNode;
};
const Lens: React.FC<{ from: number; to: number; glow?: number; small?: number; extra?: React.ReactNode; children?: React.ReactNode }> = ({ from, to, glow, small, extra, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = ease(f, from, 12) * (1 - ease(f, to - 8, 8));
  const lead = [LENS.x - 125, LENS.y - 83];
  const ringC = [LENS.fx, LENS.fy];
  const glowOn = glow !== undefined && f >= glow;
  return (
    <g opacity={o}>
      <defs><clipPath id="lensclip"><circle cx={LENS.x} cy={LENS.y} r={LENS.r} /></clipPath></defs>
      <circle cx={ringC[0]} cy={ringC[1]} r={LENS.r / LENS.k} fill="none" stroke={VIO} strokeWidth={4} strokeDasharray="10 8" />
      <line x1={ringC[0] + 36} y1={ringC[1] - 36} x2={lead[0]} y2={lead[1]} stroke={VIO} strokeWidth={4} />
      <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="#fff" />
      <g clipPath="url(#lensclip)">
        <g transform={`translate(${LENS.x} ${LENS.y}) scale(${LENS.k}) translate(${-LENS.fx} ${-LENS.fy})`}>
          <ZoomCtx.Provider value={LENS.k}>
            <FigBody uid="lens" labels={false} small={small} glow={glow} />
            {children}
            {extra}
          </ZoomCtx.Provider>
        </g>
      </g>
      <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="none" stroke={glowOn ? OK : VIO} strokeWidth={8} />
    </g>
  );
};
const Fig: React.FC<FigProps> = ({ tx = 0, ty = 0, sc = 1, labels = true, small, qEnd = INF, glow, omegaOp = 1, lens, lensExtra, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
      <ZoomCtx.Provider value={sc}>
        <FigBody uid="main" labels={labels} small={small} qEnd={qEnd} glow={glow} omegaOp={omegaOp} />
        {children}
      </ZoomCtx.Provider>
    </g>
    {lens && <Lens from={lens[0]} to={lens[1]} glow={glow} small={small} extra={lensExtra}>{children}</Lens>}
  </svg>
);

/** The big traced-over omega (bright overlay that draws once). */
const Trace: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + 80) return null;
  const L = 2 * Math.PI * OR;
  const p = ease(f, start, 50);
  return <circle cx={OC[0]} cy={OC[1]} r={OR} fill="none" stroke={GRN} strokeWidth={14} strokeDasharray={`${L * p} ${L}`} transform={`rotate(-90 ${OC[0]} ${OC[1]})`} opacity={1 - ease(f, start + 56, 20)} strokeLinecap="round" />;
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Parts of one row on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 8, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={/^\s*(\+|-|\\pm)/.test(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = INK, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={staticFile(CHIME)} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 28, padding: '10px 36px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>
  );
};

// ---------- question card + choice row ----------
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft},${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;
const Om = <Tex tex={T`\omega`} size={52} />;
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      <Hl on={m[0]}>Square <I>ABCD</I> has side length 8.</Hl>{' '}
      <Hl on={m[1]}>Circle {Om} passes through <I>A</I> and <I>B</I> and touches side <I>CD</I>.</Hl>{' '}
      <Hl on={m[2]}>A smaller circle sits in the corner at <I>C</I>: it touches sides <I>BC</I> and <I>CD</I> and touches {Om} from the outside.</Hl>{' '}
      <Hl on={m[3]}>What is the radius of the smaller circle?</Hl>
    </div>
  );
};
const CH = [T`14 - 6\sqrt{5}`, T`12 - 8\sqrt{2}`, T`1`, T`\sqrt{41} - 5`, T`2`];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; pulses?: number[]; only?: number[] }> = ({ x, y, w, pulses = [], only }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        if (only && !only.includes(i)) return null;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * clampN((f - pulses[i]) / 30));
        const lit = pulses[i] !== undefined && f >= pulses[i];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: C.card, border: `4px solid ${lit ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px 4px 10px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ background: '#e3e6ee', color: '#6b7385', fontSize: 48, fontWeight: 900, borderRadius: 12, padding: '0 14px' }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};
const clampN = (v: number) => Math.min(1, Math.max(0, v));

// ---------- label bundles on the main figure ----------
const Tri: React.FC<{ start: number; end?: number; l4?: number; l5?: number; faint?: boolean }> = ({ start, end = INF, l4 = INF, l5 = INF, faint = false }) => (
  <G from={start} to={end}>
    <g opacity={faint ? 0.4 : 1}>
      <Poly pts={[OC, QQ, PC]} fill="rgba(245,159,10,0.13)" start={start} />
      <Seg a={OC} b={QQ} color={AMB} w={7} start={start} />
      <Seg a={QQ} b={PC} color={AMB} w={7} start={start + 8} />
      <path d={`M ${QQ[0] - 18} ${QQ[1]} L ${QQ[0] - 18} ${QQ[1] - 18} L ${QQ[0]} ${QQ[1] - 18}`} fill="none" stroke={AMB} strokeWidth={4} />
    </g>
    {!faint && <Txt x={571} y={562} anchor="middle" color={AMB} start={l4}>4 − s</Txt>}
    {!faint && <Txt x={656} y={488} anchor="end" color={AMB} start={l5}>5 − s</Txt>}
  </G>
);
const Link: React.FC<{ start: number; lab?: number; labColor?: string; glow?: number }> = ({ start, lab = INF, labColor = INK, glow }) => {
  const f = useCurrentFrame();
  const g = glow !== undefined && f >= glow;
  return (
    <>
      <Seg a={OC} b={TP} color={g ? AMB : GRN} w={g ? 12 : 7} start={start} grow={20} />
      <Seg a={TP} b={PC} color={g ? AMB : VIO} w={g ? 12 : 7} start={start + 14} grow={8} />
      <Dot p={OC} start={start} color={INK} r={11} />
      <Dot p={TP} start={start + 18} color={INK} r={9} />
      <Txt x={548} y={338} anchor="end" color={labColor} start={lab}>5 + s</Txt>
    </>
  );
};
const Diag: React.FC<{ start: number }> = ({ start }) => <Seg a={C0} b={A0} color={MET} w={4} dash={14} start={start} grow={30} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const chip = wf(scene, 0, 'find its radius');
  return (
    <>
      <Fig tx={500} />
      <Chip x={1400} y={200} start={chip} color={VIO} soft size={56}>Radius = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const m = [wf(scene, 1, 'square'), wf(scene, 2, 'circle'), wf(scene, 3, 'a smaller'), wf(scene, 4, 'what is')];
  const pulses = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 5, 'choice e')];
  const sideAt = wf(scene, 1, 'side length');
  const bc = wf(scene, 3, 'b c');
  const cd = wf(scene, 3, 'c d');
  return (
    <>
      <Fig tx={500 * (1 - k)}>
        <Seg a={A0} b={B0} color={AMB} w={12} start={sideAt} end={sideAt + 50} />
        <Txt x={460} y={776} anchor="middle" color={AMB} start={wf(scene, 1, 'side length eight', 2)}>8</Txt>
        <Dot p={A0} color={VIO} pulse start={wf(scene, 2, 'through a', 1)} end={wf(scene, 3, 'a smaller') - 20} />
        <Dot p={B0} color={VIO} pulse start={wf(scene, 2, 'and b', 1)} end={wf(scene, 3, 'a smaller') - 20} />
        <Dot p={MP} color={VIO} pulse start={wf(scene, 2, 'touches')} end={wf(scene, 3, 'a smaller') - 20} />
        <Seg a={C0} b={B0} color={AMB} w={12} start={bc} end={bc + 45} />
        <Seg a={C0} b={D0} color={AMB} w={12} start={cd} end={cd + 45} />
      </Fig>
      <QCard x={860} y={120} w={1020} m={m} />
      <ChoiceRow x={860} y={590} w={1020} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tr = wf(scene, 0, 'omega');
  const hug = wf(scene, 1, 'hugs');
  return (
    <>
      <Fig>
        <Trace start={tr} />
        <Dot p={A0} color={VIO} pulse start={wf(scene, 0, 'both bottom')} />
        <Dot p={B0} color={VIO} pulse start={wf(scene, 0, 'both bottom', 0, 16)} />
        <Dot p={MP} color={VIO} pulse start={wf(scene, 0, 'grazes')} />
        <Seg a={C0} b={B0} color={AMB} w={12} start={hug} end={hug + 45} />
        <Seg a={C0} b={D0} color={AMB} w={12} start={hug} end={hug + 45} />
      </Fig>
      <QCard x={860} y={120} w={1020} m={[INF, INF, wf(scene, 1, 'the small circle'), wf(scene, 1, 'we want')]} />
      <ChoiceRow x={860} y={590} w={1020} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={10} ty={150} sc={0.5} qEnd={INF} />
    <QCard x={430} y={100} w={960} />
    <ChoiceRow x={430} y={580} w={960} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={staticFile(TICK)} />
  </>
);

// ---------- Solution 1: omega ----------
const SolOmega: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const slide = ease(f, w(1, 'sits on'), 40);
  const OY = 700 + (OC[1] - 700) * slide;
  const cancel = w(4, 'cancel');
  const k2 = (key: string, color = AMB) => <ChkK key={key} cancel={cancel} color={color} />;
  const L6 = at(scene, 5);
  const three = w(5, 'k is three', 2);
  const five = w(5, 'radius is five', 2);
  return (
    <>
      <Fig qEnd={0}>
        {/* L1: axes + coordinates */}
        <Seg a={[150, 700]} b={[790, 700]} color={VIO} w={5} start={w(0, 'use coordinates')} />
        <Seg a={[200, 750]} b={[200, 130]} color={VIO} w={5} start={w(0, 'use coordinates', 0, 8)} />
        <Dot p={A0} color={VIO} start={w(0, 'zero zero', 1)} />
        <Dot p={B0} color={VIO} start={w(0, 'eight zero', 1)} />
        <Txt x={250} y={782} anchor="end" color={VIO} start={w(0, 'zero zero', 1)}>(0, 0)</Txt>
        <Txt x={690} y={782} color={VIO} start={w(0, 'eight zero', 1)}>(8, 0)</Txt>
        {/* L2: x = 4 */}
        <Seg a={[460, 150]} b={[460, 840]} color={MET} w={5} dash={14} start={w(1, 'sits on')} grow={30} />
        <Txt x={478} y={265} color={MET} start={w(1, 'x equals four', 2)}>x = 4</Txt>
        <Dot p={[460, OY]} start={w(1, 'sits on')} color={INK} r={13} />
        {/* L3 */}
        <Seg a={NP} b={OC} color={VIO} w={7} start={w(2, 'height k')} />
        <Txt x={480} y={612} color={VIO} start={w(2, 'height k', 1)} end={three}>k</Txt>
        <Txt x={480} y={612} color={OK} start={three}>3</Txt>
        <Txt x={480} y={500} color={INK} start={w(2, 'height k')} end={three}>(4, k)</Txt>
        <Txt x={480} y={500} color={INK} start={three}>(4, 3)</Txt>
        <Seg a={OC} b={MP} color={GRN} w={7} start={w(2, 'eight minus k')} />
        <Txt x={480} y={350} color={GRN} start={w(2, 'eight minus k')} end={five}>8 − k</Txt>
        <Txt x={480} y={350} color={OK} start={five}>5</Txt>
        <Txt x={500} y={165} start={w(2, 'y equals eight', 2)}>y = 8</Txt>
        {/* L4 */}
        <Seg a={OC} b={A0} color={GRN} w={7} start={w(3, 'radius to a')} />
        <Txt x={345} y={540} anchor="end" color={GRN} start={w(3, 'eight minus k')} end={five}>8 − k</Txt>
        <Txt x={345} y={540} anchor="end" color={OK} start={five}>5</Txt>
        <Poly pts={[A0, NP, OC]} fill="rgba(123,97,255,0.16)" start={w(3, 'pythagoras')} />
        <Txt x={330} y={742} anchor="middle" color={VIO} start={w(3, 'four squared')}>4</Txt>
        <G from={w(5, 'three four five')}>
          <Seg a={A0} b={NP} color={OK} w={9} start={w(5, 'three four five')} />
          <Seg a={NP} b={OC} color={OK} w={9} start={w(5, 'three four five')} />
          <Seg a={OC} b={A0} color={OK} w={9} start={w(5, 'three four five')} />
        </G>
      </Fig>
      {/* right panel */}
      <Label x={1100} y={150} start={w(2, 'height k')} size={52} color={GRN}>circle ω: center (4, k)</Label>
      <Label x={1100} y={225} start={w(2, 'eight minus k')} size={52} color={GRN}>radius = 8 − k</Label>
      <EqSplit x={1100} y={330} parts={[[T`4^2 + k^2`, w(3, 'four squared')], [T`= (8-k)^2`, w(3, 'equals eight')]]} />
      <EqSplit x={1100} y={430} parts={[[T`16 +`, w(4, 'sixteen plus k')], [k2('a'), w(4, 'plus k', 1)], [T`= 64`, w(4, 'equals sixty-four')], [T`- 16k`, w(4, 'minus sixteen')], [T`+`, w(4, 'plus k squared', 0, 0, 1)], [k2('b'), w(4, 'plus k squared', 1, 0, 1)]]} />
      <EqSplit x={1100} y={530} parts={[[T`16k = 48`, w(5, 'sixteen k')]]} />
      <EqSplit x={1100} y={625} parts={[[T`k = 3`, three]]} lastColor={OK} />
      <Chip x={1100} y={730} start={w(5, 'three four five')} color={OK} size={56}>3 – 4 – 5 triangle</Chip>
      <Chime start={lineEnd(scene, 5) - 10} />
      <div style={{ display: 'none' }}>{L6}</div>
    </>
  );
};
/** A k^2 term: amber, then struck out in red and faded at `cancel`. */
const ChkK: React.FC<{ cancel: number; color: string }> = ({ cancel, color }) => {
  const f = useCurrentFrame();
  const on = f >= cancel;
  const dim = 1 - 0.55 * ease(f, cancel + 20, 14);
  return (
    <span style={{ opacity: dim }}>
      <Tex tex={on ? T`\textcolor{#ef4343}{\cancel{k^2}}` : T`\textcolor{${color}}{k^2}`} size={56} />
    </span>
  );
};

// ---------- Solution 1: small circle ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const sm = w(0, 'small circle');
  const rad = w(0, 'touches both sides');
  const lensExtra = (
    <>
      <Seg a={PC} b={[720, PC[1]]} color={VIO} w={5} start={rad} />
      <Seg a={PC} b={[PC[0], 180]} color={VIO} w={5} start={rad + 8} />
      <Txt x={701} y={PC[1] + 17} anchor="middle" color={VIO} start={w(0, 'radius s')}>s</Txt>
      <Txt x={PC[0] + 20} y={199} color={VIO} start={w(0, 'radius s', 0, 6)}>s</Txt>
    </>
  );
  return (
    <>
      <Fig small={sm} lens={[sm, INF]} lensExtra={lensExtra} qEnd={0}>
        <Diag start={w(1, 'on the diagonal')} />
        <Dot p={PC} start={w(1, 'that puts')} color={VIO} r={8} />
        <Link start={w(2, 'their centers')} lab={w(2, 'five plus s')} />
        <Tri start={w(3, 'draw a right triangle')} l4={w(3, 'four minus s')} l5={w(3, 'five minus s')} />
      </Fig>
      <EqSplit x={1090} y={160} parts={[[W('center'), w(1, 'that puts')], [T`(8-s,\ 8-s)`, w(1, 'eight minus s')]]} />
      <EqSplit x={1090} y={260} parts={[[W('distance'), w(2, 'their centers')], [T`= 5 + s`, w(2, 'five plus s')]]} />
      <EqSplit x={1090} y={400} parts={[[T`(4-s)^2`, w(4, 'four minus s')], [T`+ (5-s)^2`, w(4, 'five minus s')]]} />
      <EqSplit x={1090} y={485} parts={[[T`= (5+s)^2`, w(4, 'equals five plus s')]]} />
    </>
  );
};
const W = (t: string) => <span style={{ fontSize: 50, fontWeight: 800 }}>{t}</span>;

// ---------- Solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L5 = at(scene, 4);
  const reveal = at(scene, 5);
  const end = lineEnd(scene, 5);
  const bigger = w(3, 'bigger than');
  const L4 = at(scene, 3);
  void f;
  return (
    <>
      <Fig small={-100} lens={[-100, INF]} qEnd={0} glow={end}>
        <Diag start={0} />
        <Link start={0} />
        <Tri start={0} faint />
      </Fig>
      <Win from={0} to={L5}>
        <EqSplit x={1090} y={130} parts={[[T`41`, w(0, 'forty-one')], [T`- 18s`, w(0, 'minus eighteen s')], [T`+ 2s^2`, w(0, 'plus two s squared')]]} />
        <EqSplit x={1090} y={210} parts={[[T`= 25`, w(0, 'equals twenty-five')], [T`+ 10s`, w(0, 'plus ten s')], [T`+ s^2`, w(0, 'plus s squared')]]} />
        <EqSplit x={1090} y={305} parts={[[T`s^2`, w(1, 's squared')], [T`- 28s`, w(1, 'minus twenty-eight s')], [T`+ 16`, w(1, 'plus sixteen')], [T`= 0`, w(1, 'equals zero')]]} />
        <EqSplit x={1090} y={395} parts={[[T`s = 14`, w(2, 'fourteen plus')], [T`\pm`, w(2, 'plus or minus')], [T`\sqrt{180}`, w(2, 'root one')]]} />
        <EqSplit x={1090} y={475} parts={[[T`\sqrt{180} =`, w(2, 'which is')], [T`6\sqrt{5}`, w(2, 'six root five')]]} />
        <Chip x={1090} y={565} start={w(3, 'twenty-seven')} color={RED} soft size={52}><Tex tex={T`14 + 6\sqrt{5} \approx 27`} size={56} color={RED} /></Chip>
        <Strike x={1092} y={602} w={500} start={bigger} />
        {/* comparison bars */}
        <Label x={1100} y={668} start={bigger} size={50} color={MET}>side of the square</Label>
        <div style={{ position: 'absolute', left: 1100, top: 735, width: 8 * 22, height: 30, borderRadius: 8, background: GRN, opacity: ease(f, bigger, 10) }} />
        <Label x={1100 + 8 * 22 + 14} y={722} start={bigger} size={52} color={GRN}>8</Label>
        <div style={{ position: 'absolute', left: 1100, top: 790, width: 27 * 22 * ease(f, bigger + 14, 18), height: 30, borderRadius: 8, background: RED, opacity: ease(f, bigger + 14, 10) }} />
        <Label x={1100 + 27 * 22 + 14} y={777} start={bigger + 20} size={52} color={RED}>27</Label>
      </Win>
      <Win from={L5} to={INF}>
        <div style={{ position: 'absolute', left: 1090, top: 190, opacity: ease(f, w(4, 'small circle'), 10) * (1 - ease(f, reveal - 2, 4)) }}>
          <div style={{ background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '8px 40px' }}><Tex tex={T`s = \ ?`} size={90} color={VIO} /></div>
        </div>
        <EqSplit x={1090} y={190} parts={[[T`s = 14`, reveal], [T`-`, reveal + 33], [T`6\sqrt{5}`, reveal + 38]]} size={90} lastColor={OK} color={OK} />
        <Confetti x={1850} y={235} start={end} seed={4} />
        <Chip x={1090} y={400} start={at(scene, 6, 0.1)} color={OK} size={52}>
          <span style={{ background: '#fff', color: OK, borderRadius: 10, padding: '0 12px' }}>A</span><Tex tex={T`14 - 6\sqrt{5}`} size={56} color="#fff" /> ✓
        </Chip>
        <Label x={1090} y={520} start={w(6, 'six tenths')} size={52} color={C.muted}>≈ 0.6</Label>
      </Win>
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2);
  const two = w(1, 'is two', 1);
  const ten = w(1, 'diameter is ten', 2);
  const lens = L3 + 6;
  return (
    <>
      <Fig small={L3} lens={[lens, INF]} qEnd={0}>
        <G from={0} to={L3 - 4}>
          <Seg a={MP} b={QP} color={VIO} w={7} start={w(0, 'diameter')} grow={30} />
          <Seg a={A0} b={B0} color={AMB} w={10} start={w(0, 'middle')} />
          <Dot p={NP} start={w(0, 'middle', 0, 14)} color={INK} />
          <Txt x={330} y={672} anchor="middle" color={AMB} start={w(1, 'four times four')}>4</Txt>
          <Txt x={590} y={672} anchor="middle" color={AMB} start={w(1, 'four times four', 2)}>4</Txt>
          <Txt x={478} y={445} color={VIO} start={w(1, 'eight times')}>8</Txt>
          <Txt x={478} y={778} color={RED} start={w(1, 'the rest')} end={two}>?</Txt>
          <Txt x={478} y={778} color={OK} start={two}>2</Txt>
          <Txt x={400} y={500} anchor="end" color={OK} start={ten}>10</Txt>
        </G>
        <G from={L3}>
          <Tri start={L3} l5={w(2, 'five minus s')} faint={false} />
          <Link start={L3 + 4} lab={w(2, 'five plus s')} glow={w(2, 'long side')} />
        </G>
      </Fig>
      <Win from={0} to={at(scene, 3) - 4}>
        <EqSplit x={1090} y={190} parts={[[T`4 \times 4`, w(1, 'four times four')], [T`= 8 \times`, w(1, 'eight times')], [T`?`, w(1, 'the rest')]]} end={two} />
        <EqSplit x={1090} y={190} parts={[[T`4 \times 4 = 8 \times`, two], [T`2`, two]]} lastColor={OK} />
        <EqSplit x={1090} y={300} parts={[[T`\text{diameter} = 10`, ten]]} lastColor={OK} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={1090} y={180} parts={[[T`(5+s)^2 - (5-s)^2`, w(3, 'differ by')]]} />
        <EqSplit x={1090} y={260} parts={[[T`= 10s - (-10s)`, w(3, 'differ by')]]} size={56} color={C.muted} />
        <EqSplit x={1090} y={340} parts={[[T`= 4 \cdot 5 \cdot s`, w(3, 'four')]]} />
        <EqSplit x={1090} y={420} parts={[[T`= 20s`, w(3, 'twenty')]]} />
        <EqSplit x={1090} y={530} parts={[[T`(4-s)^2`, w(4, 'four minus s')], [T`= 20s`, w(4, 'equals twenty s')]]} />
        <Chip x={1090} y={620} start={w(4, 'same equation')} color={GRN} soft size={52}>same equation as before!</Chip>
        <Win from={w(5, 'both radii')}>
          <div style={{ position: 'absolute', left: 1090, top: 640, width: 780, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '14px 30px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            Both radii on one leg:
            <div style={{ color: VIO, minHeight: 68, display: 'flex', gap: 44 }}><span style={{ opacity: ease(f, w(5, 'big plus small'), 8) }}>big + small</span><span style={{ opacity: ease(f, w(5, 'big minus small'), 8) }}>big − small</span></div>
          </div>
        </Win>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; chip: React.ReactNode; chipAt: number; strikeAt: number; sw?: number; h?: number; children?: React.ReactNode }> = ({ start, end, chip, chipAt, strikeAt, sw = 400, h = 420, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: 740, top: 150, width: 1120, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, chipAt, 8), color: RED, fontSize: 64, fontWeight: 900 }}>
        {chip}
      </div>
      <Strike x={26} y={62} w={sw} start={strikeAt} />
      {children}
    </div>
  );
};
const ChipB: React.FC<{ l: string; t: string }> = ({ l, t }) => (
  <>
    <span style={{ background: '#fdeaea', color: RED, fontSize: 48, fontWeight: 900, borderRadius: 12, padding: '0 14px' }}>{l}</span>
    <Tex tex={t} size={64} color={RED} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4)];
  const E = [S[1], S[2], S[3], S[4], scene.frames];
  const seg = (a: number[], b: number[], st: number, col = RED) => <Seg a={a} b={b} color={col} w={7} start={st} />;
  const tx = 0, ty = 90, sc = 0.8;
  return (
    <>
      <Fig tx={tx} ty={ty} sc={sc} qEnd={0} omegaOp={0}>
        {/* L1: inscribed circle instead of omega */}
        <G from={S[0]} to={E[0]}>
          <Ring c={[460, 440]} r={260} color={RED} w={7} dash={16} start={S[0] + 6} />
          <Ring c={OC} r={OR} color={GRN} w={7} op={0.35} start={S[0]} />
        </G>
        {/* L2: center at height 3, radius 4 */}
        <G from={S[1]} to={E[1]}>
          <Ring c={OC} r={260} color={RED} w={7} dash={16} start={S[1] + 6} />
          <Dot p={OC} start={S[1] + 6} color={RED} r={10} />
          <Seg a={[460, 245]} b={[460, 180]} color={RED} w={7} start={w(1, 'used radius four', 2)} />
        </G>
        {/* L3: C toward the center */}
        <G from={S[2]} to={E[2]}>
          <Ring c={OC} r={OR} color={GRN} w={7} start={S[2]} />
          {seg(C0, [663, 251.2], w(2, 'the gap'))}
          <Dot p={C0} start={w(2, 'the gap')} color={RED} r={10} />
        </G>
        {/* L4-5: radius 2 circle at (6, 6) */}
        <G from={S[3]} to={E[4] + 9999}>
          <Ring c={OC} r={OR} color={GRN} w={7} start={S[3]} />
          <circle cx={590} cy={310} r={130} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={7} opacity={ease(f, w(3, 'six six'), 10)} />
          <Dot p={[590, 310]} start={w(3, 'six six')} color={VIO} r={10} />
        </G>
        <G from={S[4]}>
          <clipPath id="ovl"><circle cx={OC[0]} cy={OC[1]} r={OR} /></clipPath>
          <circle cx={590} cy={310} r={130} fill="rgba(239,67,67,0.45)" clipPath="url(#ovl)" opacity={ease(f, w(4, 'radii add'), 12)} />
          <Seg a={[590, 310]} b={OC} color={AMB} w={7} start={w(4, 'root thirteen')} />
        </G>
      </Fig>
      <TrapCard start={S[0]} end={E[0]} chipAt={w(0, 'twelve')} strikeAt={w(0, 'inscribed')} sw={470} chip={<ChipB l="B" t={T`12 - 8\sqrt{2}`} />}>
        <Label x={40} y={200} start={w(0, 'the circle inscribed')} size={52}>circle inscribed in the square</Label>
        <Label x={40} y={290} start={w(0, 'inscribed')} size={52} color={RED}>not circle ω</Label>
      </TrapCard>
      <TrapCard start={S[1]} end={E[1]} chipAt={w(1, 'one', 0, 0)} strikeAt={w(1, 'used radius four')} sw={190} chip={<ChipB l="C" t={T`1`} />}>
        <Label x={40} y={200} start={w(1, 'height three', 1)} size={52}>center at height 3</Label>
        <Label x={40} y={290} start={w(1, 'used radius four', 2)} size={52} color={RED}>but radius 4: misses CD</Label>
      </TrapCard>
      <TrapCard start={S[2]} end={E[2]} chipAt={w(2, 'root forty-one')} strikeAt={w(2, 'the gap')} sw={400} chip={<ChipB l="D" t={T`\sqrt{41} - 5`} />}>
        <Label x={40} y={200} start={w(2, 'the gap')} size={52}>gap from C to the circle</Label>
        <Label x={40} y={290} start={w(2, 'as the radius')} size={52} color={RED}>is not the radius</Label>
      </TrapCard>
      <TrapCard start={S[3]} end={scene.frames} chipAt={w(3, 'with radius two')} strikeAt={w(3, 'fails')} sw={190} h={600} chip={<ChipB l="E" t={T`2`} />}>
        <Label x={40} y={200} start={w(3, 'six six')} size={52}>center would be at (6, 6)</Label>
        <Eq x={40} y={300} start={w(4, 'root thirteen')} tex={T`\text{distance} = \sqrt{13} < 4`} />
        <Eq x={40} y={410} start={w(4, 'radii add')} tex={T`2 + 5 = 7`} color={RED} />
        <Label x={40} y={510} start={w(4, 'radii add', 0, 20)} size={52} color={RED}>the circles overlap!</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant figure (rectangle 10 x 5, 60 px/unit) ----------
const VA = [220, 550], VB = [820, 550], VC = [820, 250], VD = [220, 250], VO = [520, 550], VR = 300;
const VFig: React.FC<{ sc?: number; tx?: number; ty?: number; circleAt?: number; qEnd?: number; small?: number; children?: React.ReactNode }> = ({ sc = 1, tx = 0, ty = 0, circleAt = INF, qEnd = INF, small, children }) => {
  const f = useCurrentFrame();
  const r = small === undefined || f < small ? 0 : 51.5 * ease(f, small, 18);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g transform={`translate(${tx} ${ty}) scale(${sc})`}>
        <ZoomCtx.Provider value={sc}>
          <defs>
            <clipPath id="vup"><rect x={0} y={0} width={1920} height={550} /></clipPath>
            <clipPath id="vdn"><rect x={0} y={550} width={1920} height={600} /></clipPath>
          </defs>
          <rect x={220} y={250} width={600} height={300} fill="#fff" stroke={INK} strokeWidth={5 / sc} />
          {f >= circleAt && (
            <g opacity={ease(f, circleAt, 14)}>
              <circle cx={VO[0]} cy={VO[1]} r={VR} fill="none" stroke={GRN} strokeWidth={7 / sc} clipPath="url(#vup)" />
              <circle cx={VO[0]} cy={VO[1]} r={VR} fill="none" stroke={GRN} strokeWidth={7 / sc} clipPath="url(#vdn)" opacity={0.3} />
            </g>
          )}
          {r > 0 && <circle cx={820 - r} cy={250 + r} r={r} fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={6 / sc} />}
          <Txt x={198} y={572} anchor="end" italic>A</Txt>
          <Txt x={842} y={572} italic>B</Txt>
          <Txt x={842} y={244} italic>C</Txt>
          <Txt x={198} y={244} anchor="end" italic>D</Txt>
          {f >= circleAt && qEnd > 0 && <Qchip c={[935, 285]} end={qEnd} />}
          {children}
        </ZoomCtx.Provider>
      </g>
    </svg>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const circ = w(1, 'a circle through');
  return (
    <>
      <VFig circleAt={circ} qEnd={INF}>
        <Txt x={520} y={622} anchor="middle" color={AMB} start={w(0, 'equal to ten', 2)}>10</Txt>
        <Txt x={850} y={420} color={AMB} start={w(0, 'equal to five', 2)}>5</Txt>
      </VFig>
      <Chip x={1000} y={160} start={0} color={GRN} size={64}>Your turn!</Chip>
      <Label x={1000} y={290} start={w(1, 'small circle')} size={52} color={VIO}>a small circle in corner C</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VFig sc={0.55} tx={-40} ty={190} circleAt={0}>
      <Txt x={520} y={622} anchor="middle" color={AMB}>10</Txt>
      <Txt x={850} y={420} color={AMB}>5</Txt>
    </VFig>
    <div style={{ position: 'absolute', left: 480, top: 140, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.38 }}>
      Rectangle <I>ABCD</I>: <I>AB</I> = 10, <I>BC</I> = 5. A circle through <I>A</I> and <I>B</I> touches <I>CD</I>. A small circle at <I>C</I> touches <I>BC</I>, <I>CD</I> and that circle. What is its radius?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={staticFile(TICK)} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const minus = w(3, 'take the minus sign');
  const zero = w(0, 'k is zero', 2);
  const X = 1000;
  const reveal = at(scene, 5);
  return (
    <>
      <VFig circleAt={0} qEnd={L4} small={L4}>
        <Dot p={VO} start={zero} color={INK} r={12} />
        <Seg a={VO} b={[520, 250]} color={VIO} w={7} start={w(0, 'radius five', 0, -6)} />
        <Txt x={538} y={420} color={VIO} start={w(0, 'radius five', 1)}>5</Txt>
      </VFig>
      <EqSplit x={X} y={140} parts={[[T`25 + k^2`, w(0, 'twenty-five plus')], [T`= (5-k)^2`, w(0, 'equals five minus k')]]} />
      <EqSplit x={X} y={225} parts={[[T`k = 0`, zero]]} />
      <EqSplit x={X} y={325} parts={[[T`(5-s)^2`, w(1, 'five minus s', 0, 0, 1)], [T`= 20s`, w(1, 'equals twenty s')]]} />
      <EqSplit x={X} y={410} parts={[[T`s^2`, w(2, 'that\'s s squared', 1)], [T`- 30s`, w(2, 'minus thirty s')], [T`+ 25`, w(2, 'plus twenty-five')], [T`= 0`, w(2, 'equals zero')]]} />
      <EqSplit x={X} y={510} parts={[[T`s = 15`, w(3, 'fifteen')], [T`\pm`, w(3, 'plus or minus')], [T`\sqrt{200}`, w(3, 'root two hundred')]]} />
      <EqSplit x={X} y={595} parts={[[T`\sqrt{200} =`, w(3, 'that\'s ten')], [T`10\sqrt{2}`, w(3, 'ten root two')]]} />
      <Chip x={X} y={690} start={minus} color={RED} soft size={52}><Tex tex={T`15 + 10\sqrt{2}`} size={56} color={RED} /></Chip>
      <Label x={1000} y={792} start={minus + 14} size={52} color={RED}>≈ 29: taller than the rectangle!</Label>
      <Strike x={X - 10} y={730} w={400} start={minus + 14} />
      <Win from={L4} to={reveal}>
        <div style={{ position: 'absolute', left: 1420, top: 690, opacity: ease(f, L4, 10), background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '0 30px' }}><Tex tex={T`s = \ ?`} size={56} color={VIO} /></div>
      </Win>
      <Win from={reveal}>
        <EqSplit x={1420} y={690} parts={[[T`s = 15`, reveal], [T`-`, reveal + 13], [T`10\sqrt{2}`, reveal + 33]]} size={56} color={OK} lastColor={OK} />
        <Confetti x={1790} y={640} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const r1 = w(0, 'corner');
  const r2 = w(0, 'touching circles');
  return (
    <>
      <Fig tx={-30} ty={150} sc={0.62} small={-100} qEnd={0}>
        <Diag start={r1} />
        <Link start={r2} />
      </Fig>
      <Win from={r1}>
        <div style={{ position: 'absolute', left: 560, top: 220, width: 1320, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 28, padding: '18px 36px', fontSize: 58, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(useCurrentFrame(), r1, 10) }}>
          Corner circle <span style={{ color: GRN }}>→</span> center on the diagonal
        </div>
      </Win>
      <Win from={r2}>
        <div style={{ position: 'absolute', left: 560, top: 400, width: 1320, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '18px 36px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Touching circles <span style={{ color: VIO }}>→</span> add the radii, then Pythagoras
        </div>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Slide a coin into a corner. Happy measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-omega': SolOmega,
  'sol1-small': SolSmall,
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

// YouTube thumbnail (`<slug>-thumb`): square + big circle, a red "?" in a magnifier at corner C. No small circle, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Squeezed In', <span key="u" style={{ color: RED }}>How Wide?</span>]}>
    <svg width={660} height={680} viewBox="110 130 740 760">
      <ZoomCtx.Provider value={0.9}>
        <FigBody uid="thumb" labels={false} qEnd={0} />
        <Txt x={460} y={776} anchor="middle" color={AMB} size={60} start={-10}>8</Txt>
        <circle cx={700} cy={230} r={118} fill="#fff" stroke={RED} strokeWidth={14} />
        <line x1={784} y1={314} x2={836} y2={366} stroke={RED} strokeWidth={22} strokeLinecap="round" />
        <text x={700} y={282} fontSize={150} fontWeight={900} fill={RED} textAnchor="middle">?</text>
      </ZoomCtx.Provider>
    </svg>
  </ThumbFrame>
);

export type { Scene };
