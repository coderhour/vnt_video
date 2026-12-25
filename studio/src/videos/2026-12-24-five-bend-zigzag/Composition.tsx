import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // top angle
const OK = C.green;
const VIO = C.violet; // bottom angle
const AMB = C.amber;
const RED = C.red;
const BLUE = C.blue;
const INK = C.ink;
const MET = '#8d9ab3';
const HELP = '#5b6478';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
// ---------- the figure (off-scale, brief.md) ----------
type Pt = [number, number];
const mRight = (p: Pt, d: number): Pt => [p[0] + d, p[1]];
const mLeft = (p: Pt, d: number): Pt => [p[0] - d, p[1]];

type View = { s: number; ox: number; oy: number };
const V0: View = { s: 1.15, ox: 150, oy: -60 }; // intro: big
const V1: View = { s: 1, ox: 0, oy: 0 }; // main
const VP: View = { s: 0.66, ox: 80, oy: 283 }; // pause cards
const VTR: View = { s: 0.42, ox: 30, oy: 280 }; // traps
const lerpV = (a: View, b: View, k: number): View => ({ s: a.s + (b.s - a.s) * k, ox: a.ox + (b.ox - a.ox) * k, oy: a.oy + (b.oy - a.oy) * k });
const VC = createContext<View>(V1);
const sc = (v: View, p: Pt): Pt => [v.ox + v.s * p[0], v.oy + v.s * p[1]];
/** label-distance scale: small figures pull their labels in */
const lof = (v: View) => Math.max(0.7, v.s);

const Fig: React.FC<{ v: View; children: React.ReactNode }> = ({ v, children }) => (
  <VC.Provider value={v}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
  </VC.Provider>
);

const vis = (f: number, start: number, end: number, op = 1) => op * ease(f, start, 8) * (1 - ease(f, end - 7, 7));
const pls = (f: number, ts?: number[]) => (ts && ts.length ? Math.max(0, ...ts.map((t) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 24))))) : 0);

type Common = { start?: number; end?: number; op?: number; pulses?: number[] };

const Seg: React.FC<Common & { a: Pt; b: Pt; color?: string; w?: number; dash?: string; grow?: number }> = ({ a, b, color = INK, w = 5, dash, grow = 0, start = -100, end = INF, op = 1, pulses }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [x1, y1] = sc(v, a);
  let [x2, y2] = sc(v, b);
  if (grow) {
    const g = ease(f, start, grow);
    x2 = x1 + (x2 - x1) * g;
    y2 = y1 + (y2 - y1) * g;
  }
  const p = pls(f, pulses);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w + 6 * p} strokeLinecap="round" strokeDasharray={dash} opacity={vis(f, start, end, op)} />;
};

const Txt: React.FC<Common & { x: number; y: number; children: React.ReactNode; size?: number; color?: string; italic?: boolean; weight?: number }> = ({
  x, y, children, size = 48, color = INK, italic = false, weight = 900, start = -100, end = INF, op = 1, pulses,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pls(f, pulses);
  const k = 1 + 0.25 * p;
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={color}
      stroke={C.bg} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={vis(f, start, end, op)} transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} style={{ fontFamily: 'inherit' }}>
      {children}
    </text>
  );
};

const Dot: React.FC<Common & { p: Pt; color?: string; r?: number }> = ({ p, color = INK, r = 10, start = -100, end = INF, op = 1, pulses }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [x, y] = sc(v, p);
  return <circle cx={x} cy={y} r={r + 8 * pls(f, pulses)} fill={color} opacity={vis(f, start, end, op)} />;
};

/** A labelled point: dot + Nunito-bold label at a screen offset. */
const PL: React.FC<Common & { p: Pt; label: string; dx: number; dy: number; color?: string; size?: number }> = ({ p, label, dx, dy, color = INK, size = 48, ...c }) => {
  const v = useContext(VC);
  const [x, y] = sc(v, p);
  return (
    <>
      <Dot p={p} color={color} {...c} />
      <Txt x={x + dx} y={y + dy} size={size} color={color} {...c}>{label}</Txt>
    </>
  );
};
const angOf = (v: View, at_: Pt, p: Pt) => {
  const [vx, vy] = sc(v, at_);
  const [px, py] = sc(v, p);
  return Math.atan2(py - vy, px - vx);
};
const wrap = (d: number) => ((d + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
/** Screen point at distance `dist` along the bisector of the angle at `at_` between rays to a and b (fraction t along the sweep). */
const bis = (v: View, at_: Pt, a: Pt, b: Pt, dist: number, t = 0.5): Pt => {
  const a1 = angOf(v, at_, a);
  const d = wrap(angOf(v, at_, b) - a1);
  const [vx, vy] = sc(v, at_);
  return [vx + dist * Math.cos(a1 + d * t), vy + dist * Math.sin(a1 + d * t)];
};

const Arc: React.FC<Common & { at: Pt; a: Pt; b: Pt; r: number; color: string; fill?: string; w?: number; dash?: string; ticks?: number[] }> = ({
  at: V, a, b, r, color, fill, w = 4, dash, ticks = [], start = -100, end = INF, op = 1, pulses,
}) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [vx, vy] = sc(v, V);
  const a1 = angOf(v, V, a);
  const d = wrap(angOf(v, V, b) - a1);
  const pt = (th: number, rr: number) => [vx + rr * Math.cos(th), vy + rr * Math.sin(th)];
  const [x1, y1] = pt(a1, r);
  const [x2, y2] = pt(a1 + d, r);
  const sw = d > 0 ? 1 : 0;
  const o = vis(f, start, end, op);
  const arc = `M ${x1} ${y1} A ${r} ${r} 0 0 ${sw} ${x2} ${y2}`;
  return (
    <g opacity={o}>
      {fill && <path d={`M ${vx} ${vy} L ${x1} ${y1} A ${r} ${r} 0 0 ${sw} ${x2} ${y2} Z`} fill={fill} />}
      <path d={arc} fill="none" stroke={color} strokeWidth={w + 4 * pls(f, pulses)} strokeLinecap="round" strokeDasharray={dash} />
      {ticks.map((t, i) => {
        const [tx1, ty1] = pt(a1 + d * t, r - 13);
        const [tx2, ty2] = pt(a1 + d * t, r + 13);
        return <line key={i} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke={color} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Poly: React.FC<Common & { pts: Pt[]; fill: string }> = ({ pts, fill, start = -100, end = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => sc(v, p).join(',')).join(' ')} fill={fill} opacity={vis(f, start, end, op)} />;
};

/** A bright zig-zag outline (the Z) that draws itself. */
const ZPath: React.FC<{ pts: Pt[]; color: string; start: number; dur?: number; end?: number; w?: number; op?: number }> = ({ pts, color, start, dur = 30, end = INF, w = 14, op = 0.5 }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  return (
    <polyline points={pts.map((p) => sc(v, p).join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} opacity={op * (1 - ease(f, end - 7, 7))} />
  );
};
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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fillBg?: boolean; pulse?: number }> = ({ x, y, w, h, start, end = INF, color = RED, fillBg = true, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pulse === undefined ? 1 : 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 20)));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fillBg ? '#fff' : 'transparent', border: `6px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${s})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Pn: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 800 }}>{children}</span>;
const It: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

export const SLUG = '2026-12-24-five-bend-zigzag';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const LEFT = '#0cc281';
const RIGHT = '#7b61ff';
// no GRN / VIO: those mean upper / lower piece
const PAIRC = ['#f59f0a', '#3c9cf6', '#e0529c', '#8a5a2b', '#1f3a93', '#8fb300'];

/** Frame of a phrase in line i, placed by its share of the line's characters (no word timings for this video). */
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const t = s.lines[i].text.toLowerCase();
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}: ${t}`);
  return at(s, i, k / t.length) + off;
};
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + s.lines[i].frames - 4);

// ---------- figures (off-scale, brief.md) ----------
const A: Pt = [300, 200];
const PP: Pt[] = [A, [500, 340], [350, 410], [500, 480], [350, 585], [500, 625], [390, 735]];
const Bp = PP[6];
const M_Y = 200, N_Y = 735, X0 = 160, X1 = 1000;
type Piece = { at: Pt; a: Pt; b: Pt; side: 'L' | 'R' };
/** the 12 pieces split by the helper lines: pair k = [piece, partner], one opens left, one right */
const PAIRS: [Piece, Piece][] = (() => {
  const ends = (i: number): Piece => ({ at: PP[i], a: mRight(PP[i], 100), b: PP[i === 0 ? 1 : 5], side: 'R' });
  const up = (i: number): Piece => ({ at: PP[i], a: PP[i - 1], b: i % 2 ? mLeft(PP[i], 100) : mRight(PP[i], 100), side: i % 2 ? 'L' : 'R' });
  const lo = (i: number): Piece => ({ at: PP[i], a: i % 2 ? mLeft(PP[i], 100) : mRight(PP[i], 100), b: PP[i + 1], side: i % 2 ? 'L' : 'R' });
  return [[ends(0), up(1)], [lo(1), up(2)], [lo(2), up(3)], [lo(3), up(4)], [lo(4), up(5)], [lo(5), ends(6)]];
})();
const hex2rgba = (h: string, a: number) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;

type ZP = {
  labels?: boolean; yText?: string; yColor?: string; labelOp?: number; wedges?: boolean;
  pY?: number[]; p45?: number[]; pEnds?: number[]; pA?: number[]; pB?: number[]; lblFrom?: number;
  drawFrom?: number; drawDur?: number; arrowL?: number; arrowR?: number; names?: number; fadeLines?: number;
  /** extra pulses for one vertex of PP: 0 = A, 1-5 = bends, 6 = B */
  pAt?: Record<number, number[]>;
};
/** Lines m and n, the zigzag, its seven angle arcs and labels. */
const Zig: React.FC<ZP> = ({ labels = true, yText = 'y°', yColor = RED, labelOp = 1, wedges = true, pY, p45, pEnds, pA, pB, lblFrom = -100, drawFrom = -100, drawDur = 1, arrowL = INF, arrowR = INF, pAt = {} }) => {
  const v = useContext(VC);
  const pu = (i: number, base: number[] = []) => [...base, ...(pAt[i] ?? [])];
  const L = Math.max(0.75, v.s);
  const f = useCurrentFrame();
  const n = PP.length - 1;
  const g = ease(f, drawFrom, drawDur); // 0..1 path growth
  const segEnd = (i: number): Pt => { const k = Math.min(1, Math.max(0, g * n - i)); return [PP[i][0] + (PP[i + 1][0] - PP[i][0]) * k, PP[i][1] + (PP[i + 1][1] - PP[i][1]) * k]; };
  const tri = (x: number, y: number, left: boolean, color: string, start: number) => {
    if (f < start) return null;
    const s = pop(f, start);
    const d = left ? -1 : 1;
    return <polygon points={`${x + 16 * d * s},${y} ${x - 14 * d * s},${y - 17 * s} ${x - 14 * d * s},${y + 17 * s}`} fill={color} />;
  };
  const bendLabel = (i: number) => {
    const isY = i % 2 === 1;
    const [x, y] = bis(v, PP[i], PP[i - 1], PP[i + 1], (isY ? 118 : 124) * L);
    return { isY, x, y };
  };
  return (
    <>
      <Seg a={[X0, M_Y]} b={[X1, M_Y]} w={5} />
      <Seg a={[X0, N_Y]} b={[X1, N_Y]} w={5} />
      {(() => {
        const [mx, my] = sc(v, [X0 - 42, M_Y - 4]);
        const [nx, ny] = sc(v, [X0 - 42, N_Y - 4]);
        return (<><Txt x={mx} y={my} italic weight={800}>m</Txt><Txt x={nx} y={ny} italic weight={800}>n</Txt></>);
      })()}
      {PP.slice(0, n).map((p, i) => <Seg key={i} a={p} b={segEnd(i)} w={6} start={drawFrom} />)}
      {PP.map((p, i) => (i === 0 || i === n ? <Dot key={i} p={p} r={11} /> : <Dot key={i} p={p} r={8} start={drawFrom + (i / n) * drawDur} />))}
      <Txt x={sc(v, A)[0] - 34} y={sc(v, A)[1] - 34} pulses={pA}>A</Txt>
      <Txt x={sc(v, Bp)[0] - 38} y={sc(v, Bp)[1] + 40} pulses={pB}>B</Txt>
      {wedges && (
        <>
          <Arc at={A} a={mRight(A, 100)} b={PP[1]} r={62 * L} color={INK} w={4} start={lblFrom} pulses={pEnds} op={labelOp} />
          <Arc at={Bp} a={mRight(Bp, 100)} b={PP[5]} r={62 * L} color={INK} w={4} start={lblFrom} pulses={pEnds} op={labelOp} />
          {[1, 2, 3, 4, 5].map((i) => {
            const isY = i % 2 === 1;
            return <Arc key={i} at={PP[i]} a={PP[i - 1]} b={PP[i + 1]} r={(isY ? 52 : 56) * L} color={isY ? yColor : INK} w={4} start={lblFrom} pulses={isY ? pY : p45} op={labelOp} />;
          })}
        </>
      )}
      {labels && (
        <>
          {(() => {
            const [ax, ay] = bis(v, A, mRight(A, 100), PP[1], 165 * L);
            const [bx, by] = bis(v, Bp, mRight(Bp, 100), PP[5], 140 * L);
            return (
              <>
                <Txt x={ax} y={ay} start={lblFrom} pulses={pu(0, pEnds)} op={labelOp}>25°</Txt>
                <Txt x={bx} y={by} start={lblFrom} pulses={pu(6, pEnds)} op={labelOp}>35°</Txt>
                {tri(ax + 85 * L, ay, false, RIGHT, arrowR)}
                {tri(bx + 85 * L, by, false, RIGHT, arrowR)}
              </>
            );
          })()}
          {[1, 2, 3, 4, 5].map((i) => {
            const { isY, x, y } = bendLabel(i);
            return (
              <g key={i}>
                <Txt x={x} y={y} size={isY ? 52 : 48} italic={isY && yText === 'y°'} color={isY ? yColor : INK} start={lblFrom} pulses={pu(i, isY ? pY : p45)} op={labelOp}>{isY ? yText : '45°'}</Txt>
                {isY ? tri(x - 80 * L, y, true, LEFT, arrowL) : tri(x + 78 * L, y, false, RIGHT, arrowR)}
              </g>
            );
          })}
        </>
      )}
    </>
  );
};

/** Dashed helper line through bend i */
const Helper: React.FC<{ i: number; start: number; end?: number; grow?: number; op?: number }> = ({ i, start, end, grow = 20, op = 1 }) => (
  <Seg a={[X0, PP[i][1]]} b={[X1, PP[i][1]]} color={HELP} w={4} dash="16 10" start={start} end={end} grow={grow} op={op} />
);
const PieceArc: React.FC<{ p: Piece; color: string; start: number; end?: number; r?: number; fillA?: number; pulses?: number[]; w?: number }> = ({ p, color, start, end, r = 56, fillA = 0.3, pulses, w = 4 }) => {
  const v = useContext(VC);
  return <Arc at={p.at} a={p.a} b={p.b} r={r * Math.max(0.75, v.s)} color={color} fill={hex2rgba(color, fillA)} start={start} end={end} pulses={pulses} w={w} />;
};

// ---------- question card + chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Lines <It>m</It> and <It>n</It> are {mk(m1, 'parallel')}. A zigzag path goes from <Pn>A</Pn> on <It>m</It> to <Pn>B</Pn> on <It>n</It>. The three angles marked {mk(m2, <><It>y</It>°</>)} are equal. What is the value of <It>y</It>?
    </div>
  );
};
const CHOICES = ['40', '45', '50', '55', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  return (
    <>
      <Fig v={V0}>
        <Zig lblFrom={Math.round(L * 0.35)} drawFrom={4} drawDur={Math.round(L * 0.5)} pY={[Math.round(L * 0.78)]} />
      </Fig>
      <Chip x={1180} y={420} start={tf(scene, 0, 'guess')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(V0, V1, ease(f, 0, 26));
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const ch = [0, 1, 2, 3, 4].map((k) => at(scene, 4, 0.42 + 0.115 * k));
  return (
    <>
      <Fig v={v}>
        <Zig lblFrom={-100} pEnds={[at(scene, 2, 0.45), at(scene, 2, 0.8)]} p45={[at(scene, 3, 0.3), at(scene, 3, 0.7)]} pY={[at(scene, 3, 0.15), at(scene, 3, 0.5), at(scene, 3, 0.88), at(scene, 4, 0.0)]} pA={[at(scene, 1, 0.4)]} pB={[at(scene, 1, 0.8)]} />
      </Fig>
      <QCard x={1070} y={130} w={810} sz={48} m1={tf(scene, 1, 'parallel')} m2={at(scene, 4, 0)} />
      <ChoiceRow x={1070} y={720} size={54} start={at(scene, 4, 0.35)} pulses={ch} />
      <span style={{ display: 'none' }}>{L2 + L4 + L5}</span>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Fig v={V1}>
        <Zig pEnds={[at(scene, 0, 0.72), at(scene, 0, 0.8)]} pY={[at(scene, 0, 0.3), at(scene, 0, 0.45), at(scene, 0, 0.58), L2 + 8]} p45={[at(scene, 0, 0.38), at(scene, 0, 0.52)]} />
      </Fig>
      <Label x={1080} y={150} start={2} center={false} size={56} weight={900}>Marked angles</Label>
      <Label x={1080} y={240} start={at(scene, 0, 0.1)} center={false} w={780} size={48}>every bend, plus the two ends</Label>
      <Chip x={1080} y={420} start={L2 + 4} color={RED} size={56}>the three <i>y</i>° are equal</Chip>
      <Eq x={1080} y={560} start={tf(scene, 1, 'Our goal')} tex={T`y = \;?`} size={80} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <Zig />
    </Fig>
    <QCard x={60} y={130} w={1240} sz={48} />
    <ChoiceRow x={820} y={700} size={48} gap={12} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: helper lines and Z shapes ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const hs = [1, 2, 3, 4, 5].map((i) => at(scene, 0, 0.45 + 0.1 * (i - 1)));
  const z1 = tf(scene, 3, 'angles in a z');
  const z2 = tf(scene, 3, 'so the upper');
  const a25 = bis(V1, A, mRight(A, 100), PP[1], 165); // on top of Zig's own 25°
  return (
    <>
      <Fig v={V1}>
        {/* helpers and Zs go under the labels, whose halo masks them */}
        {[1, 2, 3, 4, 5].map((i) => <Helper key={i} i={i} start={hs[i - 1]} grow={24} />)}
        {/* L3: a Z on segment A-P1, then on P1-P2 */}
        <ZPath pts={[mRight(A, 120), A, PP[1], mLeft(PP[1], 120)]} color={AMB} start={L3 + 4} dur={30} end={L3 + 70} w={14} />
        <ZPath pts={[mLeft(PP[1], 120), PP[1], PP[2], mRight(PP[2], 120)]} color={AMB} start={L3 + 76} dur={30} end={L4 + 6} w={14} />
        <Zig wedges={f < L2} pAt={{ 1: [tf(scene, 3, 'first y')], 2: [tf(scene, 4, 'first forty-five')] }} />
        {/* L2: each bend splits */}
        {[1, 2, 3, 4, 5].map((i) => {
          const [u, l] = [PAIRS[i - 1][1], PAIRS[i][0]];
          const t = L2 + 6 + (i - 1) * 8;
          return (<g key={i}><PieceArc p={u} color={GRN} start={t} end={i === 1 ? z2 + 4 : L5 + 8} /><PieceArc p={l} color={VIO} start={t + 4} end={L5 + 8} /></g>);
        })}
        {/* L4: 25 lights with A */}
        <PieceArc p={PAIRS[0][0]} color={PAIRC[0]} start={z1 + 10} r={62} fillA={0.45} w={5} />
        <PieceArc p={PAIRS[0][1]} color={PAIRC[0]} start={z2} r={62} fillA={0.45} w={5} />
        <Txt x={a25[0]} y={a25[1]} color={PAIRC[0]} start={z1 + 10}>25°</Txt>
        <Txt x={sc(V1, PP[1])[0] - 152} y={sc(V1, PP[1])[1] - 52} color={PAIRC[0]} start={z2}>25°</Txt>
        {/* L5: the matching runs down, each pair in one color */}
        {PAIRS.slice(1).map((pr, k) => {
          const t = L5 + 8 + Math.round(k * (scene.lines[4].frames * 0.15));
          return (<g key={k}><PieceArc p={pr[0]} color={PAIRC[k + 1]} start={t} r={62} fillA={0.45} w={5} /><PieceArc p={pr[1]} color={PAIRC[k + 1]} start={t + 6} r={62} fillA={0.45} w={5} /></g>);
        })}
      </Fig>
      <Label x={1080} y={150} start={at(scene, 0, 0.3)} center={false} w={780} size={48} color={C.muted}>helper lines: parallel to m and n</Label>
      <Label x={1080} y={300} start={L2 + 6} end={L5 + 8} center={false} size={52} color={GRN}>upper piece</Label>
      <Label x={1080} y={380} start={L2 + 12} end={L5 + 8} center={false} size={52} color={VIO}>lower piece</Label>
      <Label x={1080} y={520} start={L3 + 6} center={false} size={56} weight={900} color={AMB}>a Z: equal angles</Label>
      <Label x={1080} y={640} start={L5 + 8} center={false} w={780} size={52}>matching pairs, one color each</Label>
    </>
  );
};

// ---------- solution 1: left = right ----------
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = lineEnd(scene, 8);
  const segMid = (i: number): Pt => [(PP[i][0] + PP[i + 1][0]) / 2, (PP[i][1] + PP[i + 1][1]) / 2];
  // ~45 px off the segment, on its roomier side (6 also slides up, away from line n)
  const segOff: Pt[] = [[26, -37], [-19, -41], [-19, 41], [26, 37], [-12, 43], [48, 15]];
  const numbering = f >= L(2) && f < L(3);
  const showPieces = f >= L(3);
  const sumPulses = {
    1: [tf(scene, 5, 'y, plus y, plus')], 3: [tf(scene, 5, 'y, plus y.')], 5: [tf(scene, 5, 'y. that')],
    0: [tf(scene, 6, 'twenty-five')], 2: [tf(scene, 6, 'forty-five')], 4: [tf(scene, 6, 'forty-five, plus thirty')], 6: [tf(scene, 6, 'thirty-five')],
  };
  return (
    <>
      <Fig v={V1}>
        {showPieces && [1, 2, 3, 4, 5].map((i) => <Helper key={i} i={i} start={L(3)} grow={10} op={0.55} />)}
        <Zig labels={!numbering} wedges={!showPieces && !numbering} pAt={sumPulses} arrowL={L(0, 0.55)} arrowR={L(1, 0.5)} pY={[L(0, 0.55)]} p45={[L(1, 0.3)]} pEnds={[L(1, 0.6)]} />
        {/* L3: six numbered segments */}
        {PP.slice(0, 6).map((p, i) => {
          const m = segMid(i);
          const [x, y] = sc(V1, m);
          return <Txt key={i} x={x + segOff[i][0]} y={y + segOff[i][1]} size={48} color={AMB} start={L(2, 0.45 + 0.08 * i)} end={L(3)}>{i + 1}</Txt>;
        })}
        {/* L4: each pair flashes left (green) and right (purple) */}
        {PAIRS.map((pr, k) => {
          const t = L(3, 0.1 + 0.13 * k);
          const [lp, rp] = pr[0].side === 'L' ? [pr[0], pr[1]] : [pr[1], pr[0]];
          return (<g key={k}><PieceArc p={lp} color={LEFT} start={t} r={56} fillA={0.45} w={5} /><PieceArc p={rp} color={RIGHT} start={t + 4} r={56} fillA={0.45} w={5} /></g>);
        })}
      </Fig>
      <Label x={1080} y={130} start={L(4, 0.15)} center={false} size={54} weight={900}><span style={{ color: LEFT }}>opening left</span> = <span style={{ color: RIGHT }}>opening right</span></Label>
      <Eq x={1080} y={250} start={L(5, 0.05)} tex={T`${gc('y + y + y')} = 3y`} size={64} />
      <EqSplit x={1080} y={380} size={56} parts={[[vc('25 + 45 + 45 + 35'), L(6, 0.05)], [vc('= 150'), L(7, 0.05)]]} />
      <Eq x={1080} y={510} start={L(7, 0.35)} tex={T`3y = 150`} size={72} />
      <Eq x={1080} y={640} start={L(8, 0.0)} tex="y = 50" size={88} color={OK} />
      <Badge x={1640} y={620} value="50°" start={fin} />
      <Confetti x={1640} y={620} start={fin} seed={11} />
      <Chime start={fin} />
      <ChoiceRow x={1070} y={780} size={54} start={L(8, 0.0)} greenAt={fin} />
    </>
  );
};

// ---------- solution 2: test a choice ----------
const ROWS: [string, string, string, string][] = [['50°', '25', '25', ''], ['45°', '25', '20', ''], ['50°', '20', '30', ''], ['45°', '30', '15', ''], ['50°', '15', '35', '']];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // [upper, lower] times for each row
  const tm: [number, number][] = [
    [at(scene, 1, 0.3), at(scene, 1, 0.65)],
    [at(scene, 2, 0.25), at(scene, 2, 0.75)],
    [at(scene, 3, 0.3), at(scene, 3, 0.4)],
    [at(scene, 3, 0.72), at(scene, 3, 0.9)],
    [at(scene, 4, 0.3), at(scene, 4, 0.42)],
  ];
  const rowT = [at(scene, 1, 0.0), at(scene, 2, 0.0), at(scene, 3, 0.0), at(scene, 3, 0.62), at(scene, 4, 0.0)];
  const active = rowT.filter((t) => f >= t).length;
  const cur = Math.max(1, active);
  const tB = at(scene, 4, 0.55);
  const col = [1090, 1330, 1570];
  const hdr = at(scene, 0, 0.55);
  return (
    <>
      <Fig v={V1}>
        <Zig yText="50°" yColor={AMB} labelOp={0.9} pEnds={[tB]} />
        {[1, 2, 3, 4, 5].map((i) => (f >= rowT[i - 1] && f < (i < 5 ? rowT[i] : INF) ? <Arc key={i} at={PP[i]} a={PP[i - 1]} b={PP[i + 1]} r={62} color={AMB} fill="rgba(245,159,10,0.25)" w={6} /> : null))}
      </Fig>
      <Chip x={1080} y={120} start={at(scene, 0, 0.6)} color={AMB} size={56}>test <i>y</i> = 50</Chip>
      <Label x={col[0] + 100} y={235} start={hdr} size={44} color={C.muted} weight={800}>bend</Label>
      <Label x={col[1] + 100} y={235} start={hdr} size={44} color={GRN} weight={800}>upper</Label>
      <Label x={col[2] + 100} y={235} start={hdr} size={44} color={VIO} weight={800}>lower</Label>
      {ROWS.map((r, i) => (
        <div key={i}>
          <Label x={col[0] + 100} y={295 + i * 78} start={rowT[i]} size={56} weight={900} color={r[0] === '50°' ? AMB : INK}>{r[0]}</Label>
          <Label x={col[1] + 100} y={295 + i * 78} start={tm[i][0]} size={56} weight={900} color={GRN}>{r[1]}</Label>
          <Label x={col[2] + 100} y={295 + i * 78} start={tm[i][1]} size={56} weight={900} color={VIO}>{r[2]}</Label>
        </div>
      ))}
      <Chip x={1080} y={690} start={tB} color={OK} size={52}>35° = angle at B ✓</Chip>
      <Label x={1080} y={778} start={at(scene, 5, 0.3)} center={false} size={48} color={C.muted}>a way to double-check</Label>
      <span style={{ display: 'none' }}>{cur}</span>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; value: string; start: number; end?: number; children?: React.ReactNode }> = ({ y, value, start, end = INF, children }) => (
  <>
    <Box x={520} y={y} w={1360} h={160} start={start} end={end} />
    <Label x={600} y={y + 28} start={start + 4} end={end} center={false} size={92} weight={900} color={RED}>{value}</Label>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const y0 = 120, dy = 178;
  return (
    <>
      <Fig v={VTR}>
        <Zig labels={false} wedges={false} />
        {[2, 4].map((i) => {
          const [x, y] = sc(VTR, PP[i]);
          return (<g key={i}><Arc at={PP[i]} a={PP[i - 1]} b={PP[i + 1]} r={42} color={AMB} fill={hex2rgba(AMB, 0.4)} start={L(0, 0.3)} end={L(2)} /><Txt x={x + 112} y={y} start={L(0, 0.3)} end={L(2)}>45°</Txt></g>);
        })}
        {[PAIRS[0][0], PAIRS[5][1]].map((p, i) => <PieceArc key={i} p={p} color={AMB} fillA={0.4} start={L(2, 0.4)} end={L(3)} />)}
        <Txt x={sc(VTR, A)[0] + 135} y={sc(VTR, A)[1] + 29} start={L(2, 0.4)} end={L(3)}>25°</Txt>
        <Txt x={sc(VTR, Bp)[0] + 115} y={sc(VTR, Bp)[1] - 29} start={L(2, 0.4)} end={L(3)}>35°</Txt>
        {[1, 2, 3, 4, 5].map((i) => <Dot key={i} p={PP[i]} color={RED} r={15} start={L(3)} end={L(4)} pulses={[L(3, 0.3)]} />)}
      </Fig>
      <TrapCard y={y0} value="45" start={L(0)}>
        <Label x={880} y={y0 + 50} start={L(0, 0.3)} end={L(1, 0.2)} center={false} size={48} color={C.muted}>copied from the other bends</Label>
        <Eq x={880} y={y0 + 42} start={L(1, 0.2)} tex={T`3 \times 45 = 135 \ne 150`} size={64} />
      </TrapCard>
      <TrapCard y={y0 + dy} value="60" start={L(2)}>
        <Eq x={880} y={y0 + dy + 42} start={L(2, 0.5)} tex={T`25 + 35 = 60`} size={64} />
        <Label x={1500} y={y0 + dy + 50} start={L(3)} center={false} size={48} color={C.muted}>skips the bends</Label>
      </TrapCard>
      <TrapCard y={y0 + 2 * dy} value="40" start={L(4)}>
        <Eq x={880} y={y0 + 2 * dy + 42} start={L(4, 0.62)} tex={T`\text{at } B\text{: } 5 \ne 35`} size={64} />
      </TrapCard>
      <TrapCard y={y0 + 3 * dy} value="55" start={L(5)}>
        <Eq x={880} y={y0 + 3 * dy + 42} start={L(5, 0.6)} tex={T`\text{at } B\text{: } 50 \ne 35`} size={64} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VA: Pt = [300, 200];
const VP_: Pt[] = [VA, [630, 320], [370, 470], [630, 565], [370, 715]];
const VN = 715;
const VarFig: React.FC<{ bare?: boolean; pY?: number[]; pO?: number[]; pE?: number[]; arrows?: number; yText?: string }> = ({ bare = false, pY, pO, pE, arrows = INF, yText = 'y°' }) => {
  const v = useContext(VC);
  const L = Math.max(0.75, v.s);
  const f = useCurrentFrame();
  const Bv = VP_[4];
  const tri = (x: number, y: number, left: boolean, color: string) => {
    if (f < arrows) return null;
    const s = pop(f, arrows);
    const d = left ? -1 : 1;
    return <polygon points={`${x + 16 * d * s},${y} ${x - 14 * d * s},${y - 17 * s} ${x - 14 * d * s},${y + 17 * s}`} fill={color} />;
  };
  const endR = Math.max(200, 230 * v.s); // far enough out that 30° and 40° fit between the lines
  const [ax, ay] = bis(v, VA, mRight(VA, 100), VP_[1], endR);
  const [bx, by] = bis(v, Bv, mRight(Bv, 100), VP_[3], endR);
  const lab = (i: number) => bis(v, VP_[i], VP_[i - 1], VP_[i + 1], 115 * L);
  return (
    <>
      <Seg a={[X0, M_Y]} b={[X1, M_Y]} w={5} />
      <Seg a={[X0, VN]} b={[X1, VN]} w={5} />
      {!bare && (() => {
        const [mx, my] = sc(v, [X0 - 42, M_Y - 4]);
        const [nx, ny] = sc(v, [X0 - 42, VN - 4]);
        return (<><Txt x={mx} y={my} italic weight={800}>m</Txt><Txt x={nx} y={ny} italic weight={800}>n</Txt></>);
      })()}
      {VP_.slice(0, 4).map((p, i) => <Seg key={i} a={p} b={VP_[i + 1]} w={6} />)}
      {VP_.map((p, i) => <Dot key={i} p={p} r={10} />)}
      {!bare && (
        <>
          <Txt x={sc(v, VA)[0] - 34} y={sc(v, VA)[1] - 34}>A</Txt>
          <Txt x={sc(v, Bv)[0] - 38} y={sc(v, Bv)[1] + 40}>B</Txt>
        </>
      )}
      <Arc at={VA} a={mRight(VA, 100)} b={VP_[1]} r={62 * L} color={INK} pulses={pE} />
      <Arc at={Bv} a={mRight(Bv, 100)} b={VP_[3]} r={62 * L} color={INK} pulses={pE} />
      {[1, 2, 3].map((i) => <Arc key={i} at={VP_[i]} a={VP_[i - 1]} b={VP_[i + 1]} r={(i === 2 ? 56 : 52) * L} color={i === 2 ? INK : RED} pulses={i === 2 ? pO : pY} />)}
      <Txt x={ax} y={ay} pulses={pE}>30°</Txt>
      <Txt x={bx} y={by} pulses={pE}>40°</Txt>
      {tri(ax + 85 * L, ay, false, RIGHT)}
      {tri(bx + 85 * L, by, false, RIGHT)}
      {[1, 2, 3].map((i) => {
        const [x, y] = lab(i);
        return (
          <g key={i}>
            <Txt x={x} y={y} size={i === 2 ? 48 : 52} italic={i !== 2 && yText === 'y°'} color={i === 2 ? INK : RED} pulses={i === 2 ? pO : pY}>{i === 2 ? '60°' : yText}</Txt>
            {i === 2 ? tri(x + 78 * L, y, false, RIGHT) : tri(x - 80 * L, y, true, LEFT)}
          </g>
        );
      })}
    </>
  );
};
const VQ = (
  <>
    Lines <It>m</It> and <It>n</It> are parallel. A zigzag between them has three bends: <It>y</It>°, 60°, and <It>y</It>°. It makes 30° with <It>m</It> and 40° with <It>n</It>. What is <It>y</It>?
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig v={V1}>
      <VarFig pY={[at(scene, 0, 0.6), at(scene, 0, 0.9), at(scene, 1, 0.9)]} pO={[at(scene, 0, 0.75)]} pE={[at(scene, 1, 0.2), at(scene, 1, 0.55)]} />
    </Fig>
    <Chip x={1080} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 1080, top: 260, width: 790, boxSizing: 'border-box', fontSize: 48, fontWeight: 600, lineHeight: 1.36, background: C.card, borderRadius: 28, padding: '16px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{VQ}</div>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <VarFig />
    </Fig>
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36 }}>{VQ}</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = lineEnd(scene, 2);
  return (
    <>
      <Fig v={V1}>
        <VarFig arrows={L(0, 0.0)} />
      </Fig>
      <Label x={1080} y={140} start={L(0, 0.05)} center={false} size={52} weight={900}><span style={{ color: LEFT }}>opening left</span> = <span style={{ color: RIGHT }}>opening right</span></Label>
      <Eq x={1080} y={250} start={L(0, 0.1)} tex={gc('y + y')} size={64} />
      <Eq x={1080} y={380} start={L(0, 0.45)} tex={vc('30 + 60 + 40')} size={64} />
      <Eq x={1540} y={380} start={L(1, 0.1)} tex={vc('= 130')} size={64} />
      <Eq x={1080} y={510} start={L(1, 0.35)} tex={T`y = 130 \div 2`} size={72} />
      <Eq x={1080} y={640} start={L(2, 0)} tex="y = 65" size={88} color={OK} />
      <Badge x={1730} y={620} value="65°" start={fin} />
      <Confetti x={1730} y={620} start={fin} seed={5} />
      <Chime start={fin} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={V1}>
        <Zig pEnds={[tf(scene, 2, 'two end'), tf(scene, 2, 'angles')]} arrowL={L(0, 0.5)} arrowR={L(0, 0.6)} />
      </Fig>
      <Label x={1080} y={150} start={L(0, 0.4)} center={false} w={780} size={56} weight={900} color={GRN}>zigzag between parallel lines</Label>
      <Label x={1080} y={300} start={L(0, 0.75)} center={false} size={56} weight={800}>compare left and right</Label>
      <Chip x={1080} y={450} start={L(1, 0.2)} color={VIO} size={60}>left total = right total</Chip>
      <Label x={1080} y={580} start={L(2, 0.05)} center={false} size={50} color={C.muted}>and count the two end angles</Label>
      <SignOff start={tf(scene, 2, 'keep zigzagging')} text="Keep zigzagging!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Split,
  'sol1-add': Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the zigzag, big, 25° / 35° / 45° bends and three red y°. No helpers, no answer.
const VTH: View = { s: 1, ox: -45, oy: -170 };
export const Thumb: React.FC = () => {
  const lab = (i: number, d: number) => bis(VTH, PP[i], PP[i - 1], PP[i + 1], d);
  const [ax, ay] = bis(VTH, A, mRight(A, 100), PP[1], 150);
  const [bx, by] = bis(VTH, Bp, mRight(Bp, 100), PP[5], 135);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['3 equal angles.', <span key="u" style={{ color: RED }}>How big?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Fig v={VTH}>
          <Seg a={[130, M_Y]} b={[660, M_Y]} w={8} />
          <Seg a={[130, N_Y]} b={[660, N_Y]} w={8} />
          {PP.slice(0, 6).map((p, i) => <Seg key={i} a={p} b={PP[i + 1]} w={10} />)}
          {PP.map((p, i) => <Dot key={i} p={p} r={12} />)}
          <Arc at={A} a={mRight(A, 100)} b={PP[1]} r={60} color={INK} w={6} />
          <Arc at={Bp} a={mRight(Bp, 100)} b={PP[5]} r={60} color={INK} w={6} />
          {[1, 2, 3, 4, 5].map((i) => <Arc key={i} at={PP[i]} a={PP[i - 1]} b={PP[i + 1]} r={52} color={i % 2 ? RED : INK} w={6} />)}
          <Txt x={ax} y={ay} size={56}>25°</Txt>
          <Txt x={bx} y={by} size={56}>35°</Txt>
          {[1, 2, 3, 4, 5].map((i) => {
            const [x, y] = lab(i, i % 2 ? 125 : 120);
            return <Txt key={i} x={x} y={y} size={i % 2 ? 66 : 56} color={i % 2 ? RED : INK} italic={!!(i % 2)}>{i % 2 ? 'y°' : '45°'}</Txt>;
          })}
        </Fig>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
