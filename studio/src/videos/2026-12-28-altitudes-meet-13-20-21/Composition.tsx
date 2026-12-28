import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-altitudes-meet-13-20-21';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#333333';
const RED = C.red;
const VIO = C.violet;
const GRN = C.primary;
const GRN_D = '#0a9e68';
const OKG = C.green;
const AMB = C.amber;
const BLU = C.blue;
const CAH = GRN; // AH
const CDH = VIO; // DH
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + u * dx, a[1] + u * dy];
};
const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
const W = (s: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth);

// ---------------------------------------------------------------- geometry (screen px, y down)
// Fig 1 (before the pause): OFF SCALE on purpose.
const A1: Pt = [526, 282];
const B1: Pt = [250, 780];
const C1: Pt = [850, 780];
const H1: Pt = [526, 600];
const D1: Pt = [526, 780];
const FB1 = foot(B1, A1, C1);
const FC1 = foot(C1, A1, B1);
// Fig 2 (solution 1, traps, recap): to scale, 42 px per unit, D at (328, 766).
const P2 = (x: number, y: number): Pt => [328 + 42 * x, 766 - 42 * y];
const A2 = P2(0, 12);
const B2 = P2(-5, 0);
const C2 = P2(16, 0);
const D2 = P2(0, 0);
const H2 = P2(0, 20 / 3);
const O2 = P2(5.5, 8 / 3);
const M2 = P2(5.5, 0);
const FB2 = foot(B2, A2, C2);
const FC2 = foot(C2, A2, B2);
// Fig 3 (solution 2): 32 px per unit, D at (330, 585).
const P3 = (x: number, y: number): Pt => [330 + 32 * x, 585 - 32 * y];
const A3 = P3(0, 12);
const B3 = P3(-5, 0);
const C3 = P3(16, 0);
const D3 = P3(0, 0);
const H3 = P3(0, 20 / 3);
const O3 = P3(5.5, 8 / 3);
const M3 = P3(5.5, 0);
const N3 = P3(8, 6);
const Pp3 = P3(-2.5, 6);
const R3 = (65 / 6) * 32;
const GM = foot(M3, N3, Pp3); // the perpendicular bisectors carried on to the copy's sides
const GN = foot(N3, M3, Pp3);
const GP = foot(Pp3, M3, N3);
// Fig 4 (variant): 30 px per unit, D at (720, 760).
const P4 = (x: number, y: number): Pt => [720 + 30 * x, 760 - 30 * y];
const A4 = P4(0, 15);
const B4 = P4(-20, 0);
const C4 = P4(8, 0);
const D4 = P4(0, 0);
const H4 = P4(0, 32 / 3);
const FB4 = foot(B4, A4, C4);

// ---------------------------------------------------------------- svg pieces
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; start?: number; end?: number; o?: number; dur?: number }> = ({ a, b, color = INK, w = 8, dash, start = -99, end, o = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vo} />;
};

const Dot: React.FC<{ p: Pt; start?: number; end?: number; color?: string; r?: number; pulse?: number }> = ({ p, start = -99, end, color = INK, r = 10, pulse }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (s <= 0.01) return null;
  const k = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <>
      {k > 0 && <circle cx={p[0]} cy={p[1]} r={r + 26 * k} fill={color} opacity={0.25 * k} />}
      <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />
    </>
  );
};

const Lb: React.FC<{ p: Pt; text: string; off?: Pt; start?: number; end?: number; color?: string; size?: number }> = ({ p, text, off = [0, 0], start = -99, end, color = INK, size = 52 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const x = p[0] + off[0];
  const y = p[1] + off[1];
  const w = Math.max(size * 1.0, text.length * size * 0.55 + 26);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill="rgba(255,255,255,0.94)" />
      <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Right-angle mark at p between the directions toward u and v. */
const RA: React.FC<{ p: Pt; u: Pt; v: Pt; s?: number; start?: number; end?: number; color?: string; w?: number }> = ({ p, u, v, s = 26, start = -99, end, color = INK, w = 5 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const n = (t: Pt): Pt => {
    const dx = t[0] - p[0];
    const dy = t[1] - p[1];
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const a = n(u);
  const b = n(v);
  const d = `M ${p[0] + a[0] * s} ${p[1] + a[1] * s} L ${p[0] + (a[0] + b[0]) * s} ${p[1] + (a[1] + b[1]) * s} L ${p[0] + b[0] * s} ${p[1] + b[1] * s}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="miter" opacity={o} />;
};

const Poly: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, color, a = 0.2, start = -99, end, stroke, sw = 6, dash }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number }> = ({ a, b, color, start, end, w = 8 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 16);
  const vo = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 26;
  const hp = [q, [q[0] - h * Math.cos(ang - 0.45), q[1] - h * Math.sin(ang - 0.45)], [q[0] - h * Math.cos(ang + 0.45), q[1] - h * Math.sin(ang + 0.45)]];
  return (
    <g opacity={vo}>
      <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={hp.map((x) => x.join(',')).join(' ')} fill={color} />
    </g>
  );
};

/** n small chevrons across a segment's middle: the "parallel" mark. */
const Par: React.FC<{ a: Pt; b: Pt; n: number; t?: number; color: string; start: number; end?: number }> = ({ a, b, n, t = 0.5, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const m = lerp(a, b, t);
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const nx = -uy;
  const ny = ux;
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + ux * (i - (n - 1) / 2) * 20, m[1] + uy * (i - (n - 1) / 2) * 20];
        return <path key={i} d={`M ${c[0] - ux * 12 + nx * 14} ${c[1] - uy * 12 + ny * 14} L ${c[0] + ux * 12} ${c[1] + uy * 12} L ${c[0] - ux * 12 - nx * 14} ${c[1] - uy * 12 - ny * 14}`} />;
      })}
    </g>
  );
};

/** Equal-length tick across a segment's middle. */
const Tick: React.FC<{ a: Pt; b: Pt; n: number; color: string; start: number; end?: number }> = ({ a, b, n, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const m = mid(a, b);
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + ux * (i - (n - 1) / 2) * 16, m[1] + uy * (i - (n - 1) / 2) * 16];
        return <line key={i} x1={c[0] - uy * 16} y1={c[1] + ux * 16} x2={c[0] + uy * 16} y2={c[1] - ux * 16} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- html pieces
const TL: React.FC<{ p: Pt; tex: string; start?: number; end?: number; size?: number; color?: string }> = ({ p, tex, start = -99, end, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, background: 'rgba(255,255,255,0.94)', borderRadius: 18, padding: '0 12px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, w = 800, box, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: Math.max(48, size), fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }) }}>
      {children}
    </div>
  );
};

const PX = 1070; // right panel x
/** One KaTeX row; `parts` fade in one by one (each part when its words are spoken). */
const Eq: React.FC<{ x?: number; y: number; start?: number; end?: number; tex?: string; parts?: [string, number][]; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x = PX, y, start, end, tex, parts, size = 56, color = C.ink, box, edge }) => {
  const f = useCurrentFrame();
  const ps: [string, number][] = parts ?? [[tex ?? '', start ?? 0]];
  const s0 = ps[0][1];
  const o = vis(f, s0, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - F(f, s0, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      {ps.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: i === 0 ? 1 : F(f, s, 8), transform: i === 0 ? undefined : `translateY(${(1 - F(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const HOFF: Pt = [44, 4];

// ---------------------------------------------------------------- the question card and the choices
const CHOICES = ['\\dfrac{8}{3}', '\\dfrac{16}{3}', '\\dfrac{20}{3}', '\\dfrac{65}{6}', '\\dfrac{65}{3}'];
const ChGrid: React.FC<{ y: number; hi?: (number | undefined)[]; ok?: number[]; bad?: (number | undefined)[]; okAt?: number }> = ({ y, hi = [], ok = [], bad = [], okAt = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 810, display: 'flex', flexWrap: 'wrap', gap: 16, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const h = hi[i] === undefined ? 0 : F(f, hi[i]!, 8) * (1 - F(f, hi[i]! + 50, 14));
        const k = ok.includes(i) ? pop(f, okAt) : 0;
        const bd = bad[i] === undefined ? 0 : F(f, bad[i]!, 10);
        const bg = k > 0 ? OKG : bd > 0 ? RED : h > 0 ? C.primarySoft : '#fff';
        const white = k > 0 || bd > 0;
        return (
          <div key={i} style={{ width: 256, boxSizing: 'border-box', height: 140, background: bg, color: white ? '#fff' : C.ink, borderRadius: 20, padding: '0 16px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${h > 0 || k > 0 ? GRN : bd > 0 ? RED : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.05 * h + 0.06 * k})` }}>
            <span style={{ color: white ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
            {k > 0 && <span style={{ marginLeft: 'auto' }}>✓</span>}
            {bd > 0 && <span style={{ marginLeft: 'auto' }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; marks?: number[]; vari?: boolean }> = ({ x = PX, y = 90, w = 810, start = 0, marks = [], vari }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 10);
  if (o <= 0) return null;
  const T = (s: string) => <Tex tex={s} size={52} />;
  const Mk = (i: number, ch: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{ch}</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '18px 30px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o }}>
      {Mk(0, <>Triangle {T('ABC')} has {vari ? T('AB=25') : T('AB=13')}, {vari ? T('AC=17') : T('AC=20')} and {vari ? T('BC=28') : T('BC=21')}.</>)} {Mk(1, <>Its altitudes meet at {T('H')}.</>)} {Mk(2, <>What is {T('AH')}?</>)}
    </div>
  );
};

// ---------------------------------------------------------------- figure 1 (off scale): used before the pause
/** The off-scale triangle: `k` / (tx, ty) shrink it as one piece (labels grow so they stay 48 px+). */
const Fig1: React.FC<{ k?: number; tx?: number; ty?: number; sides?: (number | undefined)[]; altA?: number; altBC?: number; raA?: number; raBC?: number; hStart?: number; hPulse?: number; qMark?: number; ahGlow?: number }> = ({ k = 1, tx = 0, ty = 0, sides = [], altA, altBC, raA, raBC, hStart, hPulse, qMark, ahGlow }) => {
  const ls = 52 / k;
  const s = ls / 52;
  const sw = (n: number) => n / (k < 1 ? k * 1.2 : 1);
  return (
    <g transform={`translate(${tx} ${ty}) scale(${k})`}>
      <polygon points={[A1, B1, C1].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={sw(8)} strokeLinejoin="round" />
      <Lb p={A1} text="A" off={[-46 * s, -6 * s]} size={ls} />
      <Lb p={B1} text="B" off={[-48 * s, 34 * s]} size={ls} />
      <Lb p={C1} text="C" off={[48 * s, 34 * s]} size={ls} />
      {sides[0] !== undefined && <Lb p={mid(A1, B1)} text="13" off={[-64 * s, -10]} start={sides[0]} size={ls} />}
      {sides[1] !== undefined && <Lb p={mid(A1, C1)} text="20" off={[64 * s, -10]} start={sides[1]} size={ls} />}
      {sides[2] !== undefined && (k < 1 ? <Lb p={mid(B1, C1)} text="21" off={[0, 50 * s]} start={sides[2]} size={ls} /> : <Lb p={[640, 780]} text="21" off={[0, -44]} start={sides[2]} size={ls} />)}
      {altA !== undefined && <Seg a={A1} b={D1} color={INK} w={sw(6)} dash="16 12" start={altA} dur={16} />}
      {altBC !== undefined && (
        <>
          <Seg a={B1} b={FB1} color={INK} w={sw(6)} dash="16 12" start={altBC + 6} dur={16} />
          <Seg a={C1} b={FC1} color={INK} w={sw(6)} dash="16 12" start={altBC + 12} dur={16} />
        </>
      )}
      {raA !== undefined && <RA p={D1} u={B1} v={A1} start={raA} />}
      {raBC !== undefined && (
        <>
          <RA p={FB1} u={A1} v={B1} start={raBC} />
          <RA p={FC1} u={A1} v={C1} start={raBC} />
        </>
      )}
      {ahGlow !== undefined && <Seg a={A1} b={H1} color={CAH} w={sw(16)} start={ahGlow} />}
      {hStart !== undefined && (
        <>
          <Dot p={H1} start={hStart} color={INK} r={13} pulse={hPulse} />
          <Lb p={H1} text="H" off={[ls * 0.85, 4]} start={hStart} size={ls} />
        </>
      )}
      {qMark !== undefined && <Lb p={mid(A1, H1)} text="?" off={[-ls * 0.8, 0]} start={qMark} color={RED} size={ls} />}
    </g>
  );
};
const NotToScale: React.FC<{ x?: number; y?: number }> = ({ x = 550, y = 814 }) => (
  <text x={x} y={y} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" dominantBaseline="central">not to scale</text>
);

// ---------------------------------------------------------------- scenes: question
const Intro: SceneComponent = ({ scene }) => {
  const w = W(scene);
  return (
    <>
      <Stage>
        <Fig1 altA={2} altBC={2} hStart={w(0, 'crossing')} hPulse={w(0, 'crossing')} ahGlow={w(0, 'below')} qMark={w(0, 'how')} />
        <NotToScale />
      </Stage>
      <Tx x={PX} y={330} start={w(0, 'how')} size={72} w={800} box>How far <span style={{ color: RED }}>below</span> the top corner is H?</Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const hl = [w(3, 'eight over three'), w(3, 'sixteen over three'), w(4, 'twenty over three'), w(4, 'sixty five over six'), w(5, 'sixty five over three')];
  return (
    <>
      <Stage>
        <Fig1 sides={[w(1, 'thirteen'), w(1, 'twenty'), w(1, 'twenty one')]} altA={w(2, 'altitudes')} altBC={w(2, 'altitudes')} raA={w(2, 'meet')} raBC={w(2, 'meet')} hStart={w(2, 'h')} hPulse={w(2, 'h')} ahGlow={w(2, 'a h')} />
        <NotToScale />
      </Stage>
      <Eq x={50} y={330} start={w(2, 'a h')} tex={`${tc(CAH, 'AH')} = \\,?`} size={64} box />
      <QCard marks={[w(1, 'triangle'), w(2, 'its'), w(2, 'what')]} />
      <ChGrid y={530} hi={hl} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = W(scene);
  return (
    <>
      <Stage>
        <Fig1 sides={[-99, -99, -99]} altA={w(0, 'altitude')} raA={w(0, 'right angle')} altBC={w(1, 'altitudes')} raBC={w(1, 'meet')} hStart={w(1, 'meet at h', 2)} hPulse={w(1, 'meet at h', 2)} ahGlow={w(1, 'corner a', 1)} />
        <NotToScale />
      </Stage>
      <Tx x={40} y={190} start={w(0, 'altitude')} end={w(1, 'all')} size={52} color={GRN_D} w={330}>altitude</Tx>
      <Tx x={40} y={190} start={w(1, 'orthocenter')} size={52} color={GRN_D} w={420}>orthocenter</Tx>
      <QCard />
      <ChGrid y={530} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig1 k={0.62} tx={-84} ty={6} sides={[-99, -99, -99]} altA={-99} altBC={-99} raA={-99} raBC={-99} hStart={-99} ahGlow={-99} />
      <NotToScale x={257} y={624} />
    </Stage>
    <QCard />
    <ChGrid y={530} />
    <Countdown scene={scene} seconds={5} x={760} y={540} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- figure 2 (to scale): solution 1, traps, recap
const Tri2: React.FC<{ sides?: (number | undefined)[] }> = ({ sides = [] }) => (
  <>
    <polygon points={[A2, B2, C2].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <Lb p={A2} text="A" off={[-52, -4]} />
    <Lb p={B2} text="B" off={[-48, 34]} />
    <Lb p={C2} text="C" off={[46, 34]} />
    {sides[0] !== undefined && <Lb p={mid(A2, B2)} text="13" off={[-62, 0]} start={sides[0]} />}
    {sides[1] !== undefined && <Lb p={mid(A2, C2)} text="20" off={[50, -36]} start={sides[1]} />}
    {sides[2] !== undefined && <Lb p={mid(B2, C2)} text="21" off={[0, 46]} start={sides[2]} />}
  </>
);

const AnsChip: React.FC<{ at: number; letter: string; tex: string; y: number }> = ({ at: s, letter, tex, y }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'inline-flex', alignItems: 'center', gap: 16, background: OKG, color: '#fff', borderRadius: 24, padding: '14px 32px', fontSize: 52, fontWeight: 900, transform: `scale(${k})`, transformOrigin: 'left center', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
      <span style={{ fontSize: 48 }}>{letter}</span>
      <Tex tex={tex} size={60} color="#fff" />
      <span>✓</span>
    </div>
  );
};

/** Two right triangles as loose cards that slide back to back on their shared leg. */
const Cards: React.FC<{ k: number; yb: number; a: [number, number]; c: [number, number]; x1s: number; x2: number; hypA: string; hypC: string; startA: number; startC: number; slide: number; headA: string; headC: string; headEnd?: number }> = ({ k, yb, a, c, x1s, x2, hypA, hypC, startA, startC, slide, headA, headC, headEnd }) => {
  const f = useCurrentFrame();
  const X1 = x1s + (x2 - x1s) * ease(f, slide, 26);
  const A1c: Pt = [X1 - a[0] * k, yb];
  const R1: Pt = [X1, yb];
  const B1c: Pt = [X1, yb - a[1] * k];
  const R2: Pt = [x2, yb];
  const C2c: Pt = [x2 + c[0] * k, yb];
  const B2c: Pt = [x2, yb - c[1] * k];
  const sep = 1 - F(f, slide, 14);
  return (
    <>
      <Stage>
        <Poly pts={[A1c, R1, B1c]} color={GRN} a={0.3} stroke={GRN_D} sw={7} start={startA} />
        <Poly pts={[R2, C2c, B2c]} color={VIO} a={0.26} stroke={VIO} sw={7} start={startC} />
        <RA p={R1} u={A1c} v={B1c} s={24} start={startA + 8} />
        <RA p={R2} u={C2c} v={B2c} s={24} start={startC + 8} />
        <Lb p={mid(A1c, R1)} text={String(a[0])} off={[0, 46]} start={startA + 6} />
        <Lb p={mid(R2, C2c)} text={String(c[0])} off={[0, 46]} start={startC + 6} />
        <Lb p={mid(A1c, B1c)} text={hypA} off={[-46, -36]} start={startA + 6} />
        <Lb p={mid(C2c, B2c)} text={hypC} off={[50, -36]} start={startC + 6} />
        {sep > 0.01 && <Lb p={mid(R1, B1c)} text={String(a[1])} off={[44, 0]} start={startA + 6} end={slide} />}
        {sep > 0.01 && <Lb p={mid(R2, B2c)} text={String(c[1])} off={[-44, 0]} start={startC + 6} end={slide} />}
        {sep <= 0.01 && <Lb p={mid(R2, B2c)} text={String(c[1])} start={slide + 22} />}
      </Stage>
      <TL p={[X1 - a[0] * k + 40, yb - a[1] * k - 60]} tex={headA} start={startA} end={headEnd} />
      <TL p={[x2 + (c[0] * k) / 2 + 10, yb - c[1] * k - 60]} tex={headC} start={startC} end={headEnd} />
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const out = w(4, 'three');
  const f = useCurrentFrame();
  const dTime = w(0, 'foot d', 1);
  return (
    <>
      <Stage>
        <Tri2 sides={[w(2, 'thirteen'), w(2, 'twenty')]} />
        <Lb p={mid(B2, C2)} text="21" off={[0, 46]} start={w(3, 'twenty one')} end={out} />
        <Poly pts={[A2, B2, D2]} color={GRN} a={0.3} start={w(1, 'two right')} />
        <Poly pts={[D2, C2, A2]} color={VIO} a={0.24} start={w(1, 'right triangles', 1)} />
        <Seg a={A2} b={D2} color={INK} w={9} start={w(0, 'altitude')} dur={22} />
        <Seg a={A2} b={D2} color={INK} w={13} start={w(1, 'height')} />
        <RA p={D2} u={B2} v={A2} start={dTime} />
        <Lb p={D2} text="D" off={[34, 46]} start={dTime} />
        <Lb p={mid(A2, D2)} text="12" off={[52, -100]} start={w(4, 'twelve')} />
        <Lb p={mid(B2, D2)} text="5" off={[0, 46]} start={w(4, 'five')} />
        <Lb p={mid(D2, C2)} text="16" off={[0, 46]} start={w(4, 'sixteen')} />
      </Stage>
      <div style={{ opacity: 1 - F(f, out, 10) }}>
        <Cards k={20} yb={600} a={[5, 12]} c={[16, 12]} x1s={1210} x2={1500} hypA="13" hypC="20" startA={w(2, 'five')} startC={w(2, 'twelve', 0, 0, 1)} slide={w(3, 'back to back')} headEnd={w(3, 'back to back')} headA="(5,\ 12,\ 13)" headC="(12,\ 16,\ 20)" />
        <Tx x={1440} y={680} start={w(2, 'twenty')} end={w(3, 'back to back')} size={48} w={430} color={VIO}>= (3, 4, 5) × 4</Tx>
        <Eq x={1240} y={700} parts={[['5 + 16', w(3, 'five')], ['= 21', w(3, 'twenty one')]]} size={64} box />
      </div>
      <Tx x={PX} y={240} start={out} size={56} box>Three sides fix a triangle.</Tx>
    </>
  );
};

const Grid2: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 16);
  return (
    <g opacity={o}>
      {[-4, 0, 4, 8, 12, 16].map((x) => <line key={x} x1={P2(x, 0)[0]} y1={P2(0, 0)[1]} x2={P2(x, 0)[0]} y2={P2(0, 13)[1]} stroke={C.line} strokeWidth={3} />)}
      {[4, 8, 12].map((y) => <line key={y} x1={P2(-6, 0)[0]} y1={P2(0, y)[1]} x2={P2(17, 0)[0]} y2={P2(0, y)[1]} stroke={C.line} strokeWidth={3} />)}
      <line x1={P2(-6, 0)[0]} y1={D2[1]} x2={P2(17, 0)[0]} y2={D2[1]} stroke={C.muted} strokeWidth={4} />
      <line x1={D2[0]} y1={D2[1] + 8} x2={D2[0]} y2={P2(0, 13)[1]} stroke={C.muted} strokeWidth={4} />
    </g>
  );
};

const SolH: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const TR = P2(16, 12);
  const dh = mid(D2, H2);
  return (
    <>
      <Stage>
        <Grid2 start={w(0, 'origin')} />
        <polygon points={[A2, B2, C2].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <Seg a={A2} b={D2} color={INK} w={9} />
        <Dot p={D2} start={w(0, 'origin')} r={11} />
        <Lb p={D2} text="D" off={[34, 46]} />
        <Lb p={A2} text="A" off={[-52, -4]} />
        <Lb p={B2} text="B" off={[-52, -4]} />
        <Lb p={C2} text="C" off={[44, -4]} />
        <Lb p={B2} text="−5" off={[0, 46]} start={w(0, 'five')} color={VIO} />
        <Lb p={C2} text="16" off={[0, 46]} start={w(0, 'sixteen')} color={VIO} />
        <Lb p={A2} text="12" off={[64, -30]} start={w(0, 'twelve')} color={GRN_D} />
        {/* L1 H on AD, its height unknown */}
        <Dot p={H2} start={w(1, 'h')} r={13} color={INK} />
        <Lb p={H2} text="H" off={[-54, 16]} start={w(1, 'h')} />
        <Lb p={dh} text="?" off={[52, 0]} start={w(1, 'how high')} end={w(6, 'twenty over three')} color={RED} />
        {/* L2 the altitude from B */}
        <Seg a={B2} b={FB2} color={VIO} w={9} start={w(2, 'from b', 1)} dur={26} />
        <RA p={FB2} u={B2} v={A2} s={24} start={w(2, 'right angle')} />
        {/* L3 run and rise on AC */}
        <Seg a={A2} b={TR} color={AMB} w={6} dash="12 10" start={w(3, 'sixteen')} end={at(scene, 5, 0)} />
        <Seg a={TR} b={C2} color={AMB} w={6} dash="12 10" start={w(3, 'twelve')} end={at(scene, 5, 0)} />
        <Lb p={mid(A2, TR)} text="16" off={[0, -46]} start={w(3, 'sixteen')} end={at(scene, 5, 0)} color={AMB} />
        <Lb p={mid(TR, C2)} text="12" off={[50, 0]} start={w(3, 'twelve')} end={at(scene, 5, 0)} color={AMB} />
        {/* L5 walk five across, climb */}
        <Arrow a={B2} b={D2} color={GRN_D} start={w(5, 'walk')} w={9} />
        <Lb p={mid(B2, D2)} text="5" off={[0, -46]} start={w(5, 'five across')} color={GRN_D} />
        <Arrow a={D2} b={H2} color={GRN_D} start={w(5, 'climb')} w={9} />
        <Dot p={H2} start={w(5, 'twenty over three')} r={14} color={OKG} />
        {/* L6 the altitude from C */}
        <Seg a={C2} b={FC2} color={AMB} w={9} start={w(6, 'from c', 1)} dur={30} />
        <RA p={FC2} u={C2} v={A2} s={24} start={w(6, 'hits')} />
      </Stage>
      <TL p={[dh[0] + 84, dh[1]]} tex="\dfrac{20}{3}" start={w(6, 'twenty over three')} color={GRN_D} />
      <Eq y={100} parts={[['\\text{slope} = -\\dfrac{12}{16}', w(3, 'slope')], ['= -\\dfrac{3}{4}', w(3, 'three over four')]]} />
      <Eq y={260} start={w(4, 'four over three')} tex={'\\text{altitude slope} = \\dfrac{4}{3}'} />
      <Eq y={420} parts={[['\\text{climb} = 5 \\cdot \\dfrac{4}{3}', w(5, 'five times')], ['= \\dfrac{20}{3}', w(5, 'twenty over three')]]} />
      <Eq y={586} start={w(6, 'twenty over three')} tex={'DH = \\dfrac{20}{3}'} size={64} box edge={OKG} />
      <Tx x={PX} y={782} start={w(6, 'nice check')} size={48} color={OKG} w={800}>✓ C&apos;s altitude hits it too.</Tx>
    </>
  );
};

const Dist: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const dh = mid(D2, H2);
  const ah = mid(A2, H2);
  const done = lineEnd(scene, 2);
  return (
    <>
      <Stage>
        <Tri2 />
        <Seg a={A2} b={D2} color={INK} w={5} dash="14 10" />
        <RA p={D2} u={B2} v={A2} />
        <Lb p={D2} text="D" off={[34, 46]} />
        <Seg a={D2} b={H2} color={CDH} w={16} start={w(0, 'twenty over three')} />
        <Seg a={A2} b={H2} color={CAH} w={16} start={w(0, 'a h')} />
        <Dot p={H2} r={13} />
        <Lb p={H2} text="H" off={HOFF} />
        <Lb p={ah} text="?" off={[52, 0]} start={w(0, 'a h')} end={w(2, 'sixteen over three')} color={RED} />
        <Lb p={A2} text="12" off={[64, -30]} color={GRN_D} start={w(1, 'twelve')} end={w(2, 'thirty six')} />
        <Seg a={[490, 304]} b={[ah[0] + 14, ah[1]]} color={CAH} w={5} start={w(2, 'sixteen over three')} />
      </Stage>
      <TL p={[dh[0] + 84, dh[1]]} tex="\dfrac{20}{3}" start={w(0, 'twenty over three')} color={CDH} />
      <TL p={[540, 280]} tex="\dfrac{16}{3}" start={w(2, 'sixteen over three')} color={CAH} />
      <Eq y={150} parts={[['12', w(1, 'twelve')], ['= \\dfrac{36}{3}', w(1, 'thirty six')]]} />
      <Eq y={330} parts={[[`${tc(CAH, 'AH')} = \\dfrac{36 - 20}{3}`, w(2, 'thirty six')], ['= \\dfrac{16}{3}', w(2, 'sixteen over three')]]} size={64} box />
      <AnsChip at={w(2, 'choice b')} letter="B" tex="\dfrac{16}{3}" y={560} />
      <Chime at={done} />
    </>
  );
};

// ---------------------------------------------------------------- solution 2 (figure 3: the half-size copy)
const Tri3: React.FC = () => (
  <>
    <polygon points={[A3, B3, C3].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <Lb p={A3} text="A" off={[-52, -4]} />
    <Lb p={B3} text="B" off={[-48, 34]} />
    <Lb p={C3} text="C" off={[48, 34]} />
  </>
);

/** A curved arrow that grows along its path. */
const CurveArrow: React.FC<{ a: Pt; c: Pt; b: Pt; color: string; start: number; end?: number }> = ({ a, c, b, color, start, end }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 24);
  const vo = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || vo <= 0) return null;
  const ang = Math.atan2(b[1] - c[1], b[0] - c[0]);
  const h = 30;
  const hp = [b, [b[0] - h * Math.cos(ang - 0.45), b[1] - h * Math.sin(ang - 0.45)], [b[0] - h * Math.cos(ang + 0.45), b[1] - h * Math.sin(ang + 0.45)]];
  return (
    <g opacity={vo}>
      <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.97 && <polygon points={hp.map((x) => x.join(',')).join(' ')} fill={color} />}
    </g>
  );
};

const Copy: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const hi5 = w(5, 'a h');
  const bis = (p: Pt, t: number) => <Seg a={p} b={O3} color={BLU} w={7} start={t} />;
  return (
    <>
      <Stage>
        <Tri3 />
        <Lb p={O3} text="O" off={[0, 42]} start={w(0, 'circumcenter')} end={w(1, 'midpoints')} color={BLU} />
        <Lb p={O3} text="O" off={[96, -10]} start={w(1, 'midpoints')} color={BLU} />
        {/* L0 the circumcenter, three equal radii */}
        <Seg a={O3} b={A3} color={BLU} w={6} start={w(0, 'equally')} end={l2} />
        <Seg a={O3} b={B3} color={BLU} w={6} start={w(0, 'equally', 0, 6)} end={l2} />
        <Seg a={O3} b={C3} color={BLU} w={6} start={w(0, 'equally', 0, 12)} end={l2} />
        {([A3, B3, C3] as Pt[]).map((p, i) => <Tick key={i} a={O3} b={p} n={2} color={BLU} start={w(0, 'all three')} end={l2} />)}
        <Dot p={O3} start={w(0, 'circumcenter')} r={12} color={BLU} pulse={w(2, 'meet')} />
        {/* L1 midpoints, the half-size copy */}
        <Poly pts={[M3, N3, Pp3]} color={VIO} a={0.2} start={w(1, 'half size copy')} stroke={VIO} sw={8} />
        <Dot p={M3} start={w(1, 'midpoints')} r={11} color={VIO} />
        <Dot p={N3} start={w(1, 'midpoints', 0, 8)} r={11} color={VIO} />
        <Dot p={Pp3} start={w(1, 'midpoints', 0, 16)} r={11} color={VIO} />
        <Lb p={M3} text="M" off={[0, 46]} start={w(1, 'midpoints')} color={VIO} />
        <Lb p={N3} text="N" off={[46, 0]} start={w(1, 'midpoints', 0, 8)} color={VIO} />
        <Lb p={Pp3} text="P" off={[-46, 0]} start={w(1, 'midpoints', 0, 16)} color={VIO} />
        {/* L2 the lines at right angles through M, N, P */}
        {bis(M3, w(2, 'lines'))}
        {bis(N3, w(2, 'lines', 0, 8))}
        {bis(Pp3, w(2, 'lines', 0, 16))}
        <RA p={M3} u={O3} v={B3} s={22} start={w(2, 'right angles')} />
        <RA p={N3} u={O3} v={A3} s={22} start={w(2, 'right angles', 0, 8)} />
        <RA p={Pp3} u={O3} v={A3} s={22} start={w(2, 'right angles', 0, 16)} />
        {/* L3 parallel pairs; the lines carry on to the copy's sides */}
        <Par a={Pp3} b={N3} n={1} color={AMB} start={w(3, 'parallel')} />
        <Par a={B3} b={C3} n={1} t={0.8} color={AMB} start={w(3, 'parallel')} />
        <Par a={Pp3} b={M3} n={2} color={AMB} start={w(3, 'parallel', 0, 16)} />
        <Par a={A3} b={C3} n={2} t={0.2} color={AMB} start={w(3, 'parallel', 0, 16)} />
        <Par a={N3} b={M3} n={3} t={0.23} color={AMB} start={w(3, 'big')} />
        <Par a={A3} b={B3} n={3} t={0.8} color={AMB} start={w(3, 'big')} />
        <Seg a={O3} b={GM} color={BLU} w={7} start={w(3, 'these lines')} dur={20} />
        <Seg a={O3} b={GN} color={BLU} w={7} start={w(3, 'these lines', 0, 4)} dur={20} />
        <Seg a={O3} b={GP} color={BLU} w={7} start={w(3, 'these lines', 0, 8)} dur={20} />
        <RA p={GM} u={M3} v={Pp3} s={18} start={w(3, "copy's altitudes")} />
        <RA p={GN} u={N3} v={M3} s={18} start={w(3, "copy's altitudes")} />
        <RA p={GP} u={Pp3} v={M3} s={18} start={w(3, "copy's altitudes")} />
        {/* L4 A <-> M */}
        <CurveArrow a={A3} c={[300, 430]} b={M3} color={RED} start={w(4, 'plays')} end={l5} />
        {/* L5 AH and OM */}
        <Dot p={H3} start={hi5} r={12} />
        <Lb p={H3} text="H" off={[44, -38]} start={hi5} />
        <Seg a={A3} b={H3} color={CAH} w={16} start={hi5} />
        <Seg a={M3} b={O3} color={CAH} w={16} start={w(5, 'o m')} />
      </Stage>
      <Tx x={PX} y={130} start={w(0, 'equally')} end={w(1, 'join')} size={52} box><span style={{ color: BLU }}>O</span>: equally far from A, B, C</Tx>
      <Tx x={PX} y={130} start={w(1, 'midpoints')} end={l2} size={52} box>Midpoints <span style={{ color: VIO }}>M, N, P</span> make a half-size copy.</Tx>
      <Tx x={PX} y={130} start={w(2, 'right angles')} end={l3} size={52} box>All three lines meet at <span style={{ color: BLU }}>O</span>.</Tx>
      <Eq y={130} start={w(3, 'parallel')} end={l4} tex={'NP \\parallel BC'} />
      <Eq y={240} start={w(3, 'parallel', 0, 16)} end={l4} tex={'MP \\parallel AC'} />
      <Eq y={350} start={w(3, 'big')} end={l4} tex={'MN \\parallel AB'} />
      <Tx x={PX} y={480} start={w(3, 'these lines')} end={l4} size={52} w={800}>So those lines are the copy&apos;s altitudes.</Tx>
      <Tx x={PX} y={150} start={w(4, 'orthocenter')} end={l5} size={54} box w={800}><span style={{ color: BLU }}>O</span> = orthocenter of the copy</Tx>
      <Tx x={PX} y={400} start={w(4, 'm the midpoint')} end={l5} size={52} w={800}>M plays the role of A.</Tx>
      <Eq y={170} start={w(5, 'two times')} tex={`${tc(CAH, 'AH')} = 2 \\cdot ${tc(CAH, 'OM')}`} size={80} box edge={CAH} />
    </>
  );
};

const Calc: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l5 = at(scene, 5, 0);
  const circ = vis(f, w(0, 'circle'), undefined, 20);
  return (
    <>
      <Stage>
        <circle cx={O3[0]} cy={O3[1]} r={R3} fill="rgba(60,131,246,0.05)" stroke={BLU} strokeWidth={7} opacity={circ} />
        <Tri3 />
        <Dot p={O3} start={w(0, 'o m')} r={12} color={BLU} />
        <Lb p={O3} text="O" off={[44, 0]} start={w(0, 'o m')} color={BLU} />
        <Seg a={O3} b={A3} color={BLU} w={7} start={w(0, 'radius')} end={l3} />
        <Lb p={mid(O3, A3)} text="R" off={[-46, 0]} start={w(0, 'radius')} end={l3} color={BLU} />
        {/* L1 area */}
        <Seg a={A3} b={D3} color={INK} w={5} dash="12 10" start={w(1, 'twelve')} end={l3} />
        <Lb p={lerp(A3, D3, 0.74)} text="12" off={[-46, 0]} start={w(1, 'twelve')} end={l3} />
        <Lb p={mid(B3, C3)} text="21" off={[0, 46]} start={w(1, 'twenty one')} end={l3} />
        {/* L3 triangle OMB */}
        <Poly pts={[O3, M3, B3]} color={BLU} a={0.22} start={w(3, 'triangle')} />
        <Seg a={O3} b={M3} color={CAH} w={10} start={w(3, 'triangle', 0, 6)} />
        <Seg a={M3} b={B3} color={VIO} w={10} start={w(3, 'side')} />
        <Seg a={O3} b={B3} color={BLU} w={10} start={w(3, 'triangle', 0, 12)} />
        <Dot p={M3} start={w(3, 'triangle')} r={11} color={VIO} />
        <Lb p={M3} text="M" off={[0, 46]} start={w(3, 'triangle')} color={VIO} />
        <RA p={M3} u={O3} v={B3} s={24} start={w(3, 'right angle')} />
        {/* L5 AH = 2 OM */}
        <Dot p={H3} start={w(5, 'a h')} r={12} />
        <Lb p={H3} text="H" off={[44, -38]} start={w(5, 'a h')} />
        <Seg a={A3} b={H3} color={CAH} w={14} start={w(5, 'a h')} />
        <Seg a={M3} b={O3} color={CAH} w={14} start={w(5, 'double')} />
      </Stage>
      <TL p={[mid(M3, B3)[0], mid(M3, B3)[1] + 86]} tex="\dfrac{63}{6}" start={w(3, 'sixty three')} end={l5} color={VIO} />
      <TL p={[388, 446]} tex="\dfrac{65}{6}" start={w(3, 'triangle', 0, 12)} end={l5} color={BLU} />
      <Eq y={62} end={l5} parts={[['\\text{Area} = \\dfrac{1}{2}', w(1, 'one half')], ['\\cdot 21', w(1, 'twenty one')], ['\\cdot 12', w(1, 'twelve')], ['= 126', w(1, 'one hundred')]]} />
      <Eq y={222} start={w(2, 'three sides')} end={w(2, 'over four')} tex={'R = \\dfrac{13 \\cdot 20 \\cdot 21}{\\phantom{4 \\cdot 126}}'} />
      <Eq y={222} end={l5} parts={[['R = \\dfrac{13 \\cdot 20 \\cdot 21}{4 \\cdot 126}', w(2, 'over four')], ['= \\dfrac{65}{6}', w(2, 'sixty five over six')]]} />
      <Eq y={382} end={l5} parts={[['MB = \\dfrac{21}{2}', w(3, 'half of')], ['= \\dfrac{63}{6}', w(3, 'sixty three')]]} />
      <Eq y={545} end={l5} parts={[['65^2', w(4, 'sixty five')], ['- 63^2', w(4, 'sixty three')], ['= 16^2', w(4, 'sixteen')]]} />
      <Eq y={650} end={l5} parts={[[`${tc(CAH, 'OM')} =`, w(4, 'so o m')], ['\\dfrac{16}{6}', w(4, 'sixteen over six')]]} box />
      <Eq y={150} parts={[[`${tc(CAH, 'AH')} = 2 \\cdot \\dfrac{16}{6}`, w(5, 'double')], ['= \\dfrac{32}{6}', w(5, 'thirty two')], ['= \\dfrac{16}{3}', w(5, 'sixteen over three')]]} size={56} />
      <Tx x={PX} y={320} start={w(5, 'matches')} size={56} color={OKG} w={700}>✓ matches!</Tx>
      <div style={{ position: 'absolute', left: PX, top: 480, opacity: F(f, w(6, 'the triangle'), 12), transform: `translateY(${(1 - F(f, w(6, 'the triangle'), 14)) * 24}px)`, background: VIO, color: '#fff', borderRadius: 999, padding: '12px 32px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
        no nice grid? use O
      </div>
    </>
  );
};

// ---------------------------------------------------------------- traps
const Traps: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const bad = [w(1, 'is'), undefined, w(0, 'is'), w(2, 'is'), w(3, 'is')];
  const dh = mid(D2, H2);
  return (
    <>
      <Stage>
        <Tri2 />
        <Seg a={A2} b={D2} color={INK} w={5} dash="14 10" />
        <RA p={D2} u={B2} v={A2} />
        <Lb p={D2} text="D" off={[34, 46]} />
        <Dot p={H2} r={13} />
        <Lb p={H2} text="H" off={HOFF} />
        <Seg a={D2} b={H2} color={CDH} w={16} start={w(0, 'height')} end={l1} />
        <Seg a={M2} b={O2} color={BLU} w={14} start={w(1, 'o m')} end={l2} />
        <Dot p={O2} start={w(1, 'o m')} r={11} color={BLU} />
        <Lb p={O2} text="O" off={[44, 0]} start={w(1, 'o m')} color={BLU} />
        <Dot p={M2} start={w(1, 'o m')} r={11} color={VIO} />
        <Lb p={M2} text="M" off={[0, 46]} start={w(1, 'o m')} color={VIO} />
        <Seg a={A2} b={O2} color={AMB} w={12} start={w(2, 'is r', 1)} end={l3} />
      </Stage>
      <TL p={[dh[0] + 84, dh[1]]} tex="\dfrac{20}{3}" start={w(0, 'height')} end={l1} color={CDH} />
      <ChGrid y={110} bad={bad} ok={[1]} okAt={w(3, 'instead')} />
      <Eq y={435} start={w(0, 'is')} end={l1} tex={`${tc(CDH, 'DH')} = \\dfrac{20}{3}`} />
      <Tx x={PX} y={605} start={w(0, 'd h')} end={l1} size={52} color={RED} w={800}>That&apos;s DH, not AH.</Tx>
      <Eq y={435} end={l2} parts={[[`${tc(BLU, 'OM')} = \\dfrac{16}{6}`, w(1, 'o m')], ['= \\dfrac{8}{3}', w(1, 'eight over three', 0, 0, 1)]]} />
      <Tx x={PX} y={605} start={w(1, 'forgets')} end={l2} size={52} color={RED} w={800}>It forgets to double.</Tx>
      <Eq y={435} start={w(2, 'is r', 1)} end={l3} tex={`${tc(AMB, 'AO')} = R = \\dfrac{65}{6}`} />
      <Tx x={PX} y={605} start={w(2, 'not')} end={l3} size={52} color={RED} w={800}>That&apos;s A to O, not A to H.</Tx>
      <Eq y={435} start={w(3, 'doubled r')} tex={'2R = 2 \\cdot \\dfrac{65}{6} = \\dfrac{65}{3}'} />
      <Tx x={PX} y={605} start={w(3, 'instead')} size={52} color={RED} w={800}>It doubles R, not OM.</Tx>
    </>
  );
};

// ---------------------------------------------------------------- variant
const Variant: SceneComponent = ({ scene }) => {
  const w = W(scene);
  return <QCard x={560} y={300} w={800} start={w(0, 'your')} marks={[w(0, 'triangle'), w(1, 'its'), w(1, 'what')]} vari />;
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={PX} y={250} marks={[-99, -99, -99]} vari />
    <Countdown scene={scene} seconds={5} x={520} y={540} tick={TICK} />
  </>
);

const Tri4: React.FC = () => (
  <>
    <polygon points={[A4, B4, C4].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <Lb p={A4} text="A" off={[-30, -40]} />
    <Lb p={B4} text="B" off={[-48, 34]} />
    <Lb p={C4} text="C" off={[48, 34]} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const TR = P4(8, 15);
  const l4 = at(scene, 4, 0);
  const cardsOut = w(2, 'fifteen down');
  const done = lineEnd(scene, 5);
  return (
    <>
      <Stage>
        <Tri4 />
        <Seg a={A4} b={D4} color={INK} w={9} start={w(0, 'altitude')} dur={22} />
        <RA p={D4} u={B4} v={A4} start={w(0, 'its length')} />
        <Lb p={D4} text="D" off={[34, 46]} start={w(0, 'its length')} />
        <Lb p={mid(A4, D4)} text="15" off={[-52, 0]} start={w(0, 'fifteen')} />
        <Lb p={mid(B4, D4)} text="20" off={[0, 46]} start={w(0, 'twenty')} />
        <Lb p={mid(D4, C4)} text="8" off={[0, 46]} start={w(0, 'eight')} />
        {/* L2 AC: 8 across, 15 down; the altitude from B */}
        <Seg a={A4} b={TR} color={AMB} w={6} dash="12 10" start={w(2, 'eight across')} end={l4} />
        <Seg a={TR} b={C4} color={AMB} w={6} dash="12 10" start={w(2, 'fifteen down')} end={l4} />
        <Lb p={mid(A4, TR)} text="8" off={[0, -46]} start={w(2, 'eight across')} end={l4} color={AMB} />
        <Lb p={mid(TR, C4)} text="15" off={[50, 0]} start={w(2, 'fifteen down')} end={l4} color={AMB} />
        <Seg a={B4} b={FB4} color={VIO} w={9} start={w(2, 'from b', 1)} dur={26} />
        <RA p={FB4} u={B4} v={A4} s={24} start={w(2, 'from b', 1, 30)} />
        {/* L3 walk 20 across, climb */}
        <Arrow a={B4} b={D4} color={GRN_D} start={w(3, 'walk')} w={9} />
        <Arrow a={D4} b={H4} color={GRN_D} start={w(3, 'climb')} w={9} />
        <Dot p={H4} start={w(3, 'thirty two')} r={14} color={OKG} />
        <Lb p={H4} text="H" off={[-44, -28]} start={w(3, 'thirty two')} />
        {/* L4 AH */}
        <Seg a={A4} b={H4} color={CAH} w={14} start={w(4, 'forty five', 0, 0, 1)} />
      </Stage>
      <TL p={[780, 610]} tex="\dfrac{32}{3}" start={w(3, 'thirty two')} color={GRN_D} />
      <div style={{ opacity: 1 - F(f, cardsOut, 10) }}>
        <Cards k={14} yb={520} a={[20, 15]} c={[8, 15]} x1s={1360} x2={1620} hypA="25" hypC="17" startA={w(1, 'fifteen')} startC={w(1, 'eight')} slide={w(1, 'back to back')} headEnd={w(1, 'back to back')} headA="(15,\ 20,\ 25)" headC="(8,\ 15,\ 17)" />
        <Eq y={640} parts={[['20 + 8', w(1, 'back to back')], ['= 28', w(1, 'back to back', 0, 14)]]} size={64} box />
      </div>
      <Eq y={80} end={l4} start={w(2, 'fifteen down')} tex={'\\text{slope} = -\\dfrac{15}{8}'} />
      <Eq y={240} end={l4} start={w(2, 'eight over fifteen')} tex={'\\text{altitude slope} = \\dfrac{8}{15}'} />
      <Eq y={400} end={l4} parts={[['\\text{climb} = 20 \\cdot \\dfrac{8}{15}', w(3, 'twenty')], ['= \\dfrac{160}{15}', w(3, 'one hundred sixty')]]} />
      <Eq y={560} end={l4} start={w(3, 'thirty two')} tex={'= \\dfrac{32}{3}'} />
      <Eq y={150} parts={[['15', w(4, 'fifteen')], ['= \\dfrac{45}{3}', w(4, 'forty five')]]} />
      <Eq y={320} parts={[['45 - 32', w(4, 'forty five', 0, 0, 1)], ['= 13', w(4, 'thirteen')]]} />
      <Eq y={500} start={w(5, 'thirteen over three')} tex={`${tc(CAH, 'AH')} = \\dfrac{13}{3}`} size={72} box edge={OKG} />
      <Chime at={done} />
    </>
  );
};

// ---------------------------------------------------------------- recap
const Recap: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  return (
    <>
      <Stage>
        <Tri2 />
        <Seg a={A2} b={D2} color={INK} w={5} dash="14 10" />
        <RA p={D2} u={B2} v={A2} />
        <Dot p={D2} start={w(0, 'origin')} r={11} />
        <Lb p={D2} text="D" off={[34, 46]} />
        <Arrow a={D2} b={H2} color={CDH} start={w(0, 'how high')} w={11} />
        <Dot p={H2} start={w(0, 'h')} r={13} />
        <Lb p={H2} text="H" off={HOFF} start={w(0, 'h')} />
        <Seg a={A2} b={H2} color={CAH} w={14} start={w(1, 'a h')} />
        <Seg a={D2} b={H2} color={CDH} w={14} start={w(1, 'd h')} />
        <Dot p={O2} start={w(2, "o's")} r={11} color={BLU} />
        <Lb p={O2} text="O" off={[44, 0]} start={w(2, "o's")} color={BLU} />
        <Dot p={M2} start={w(2, "o's")} r={11} color={VIO} />
        <Lb p={M2} text="M" off={[0, 46]} start={w(2, "o's")} color={VIO} />
        <Seg a={M2} b={O2} color={CAH} w={14} start={w(2, "o's")} />
      </Stage>
      <Tx x={PX} y={170} start={w(0, 'put')} end={l1} size={52} box>Foot of an altitude at the <span style={{ color: GRN_D }}>origin</span>: how high is H?</Tx>
      <Tx x={PX} y={170} start={w(1, 'which piece')} end={l2} size={52} box>Which piece? <span style={{ color: GRN_D }}>AH</span> or <span style={{ color: VIO }}>DH</span></Tx>
      <Eq y={170} start={w(2, 'shortcut')} tex={`${tc(CAH, 'AH')} = 2 \\cdot ${tc(CAH, 'OM')}`} size={80} box edge={CAH} />
      <Tx x={PX} y={400} start={w(2, 'twice')} size={50} w={800}>A corner&apos;s distance to H is twice O&apos;s distance to the opposite side.</Tx>
      <SignOff start={w(3, 'you have')} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Split,
  'sol1-h': SolH,
  'sol1-dist': Dist,
  'sol2-copy': Copy,
  'sol2-calc': Calc,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 13-20-21 triangle (off scale), three dashed altitudes, a bold H and a "?" on AH. No D, no 12, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Far</span>, <span key="b" style={{ color: RED }}>Down?</span>]}>
    <svg viewBox="150 190 800 680" style={{ width: '100%', height: '100%' }}>
      <polygon points={[A1, B1, C1].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <line x1={A1[0]} y1={A1[1]} x2={D1[0]} y2={D1[1]} stroke={INK} strokeWidth={7} strokeDasharray="16 12" />
      <line x1={B1[0]} y1={B1[1]} x2={FB1[0]} y2={FB1[1]} stroke={INK} strokeWidth={7} strokeDasharray="16 12" />
      <line x1={C1[0]} y1={C1[1]} x2={FC1[0]} y2={FC1[1]} stroke={INK} strokeWidth={7} strokeDasharray="16 12" />
      <line x1={A1[0]} y1={A1[1]} x2={H1[0]} y2={H1[1]} stroke={CAH} strokeWidth={20} strokeLinecap="round" />
      <circle cx={H1[0]} cy={H1[1]} r={22} fill={INK} stroke="#fff" strokeWidth={5} />
      <Lb p={H1} text="H" off={[62, 6]} size={84} />
      <Lb p={A1} text="A" off={[-56, -6]} size={72} />
      <Lb p={B1} text="B" off={[-56, 34]} size={72} />
      <Lb p={C1} text="C" off={[56, 34]} size={72} />
      <Lb p={mid(A1, B1)} text="13" off={[-76, -6]} size={72} />
      <Lb p={mid(A1, C1)} text="20" off={[76, -6]} size={72} />
      <Lb p={[640, 780]} text="21" off={[0, -64]} size={72} />
      <text x={mid(A1, H1)[0] + 58} y={mid(A1, H1)[1] + 30} fill={RED} stroke="#fff" strokeWidth={16} paintOrder="stroke" strokeLinejoin="round" fontFamily={NUNITO} fontWeight={900} fontSize={100} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);
