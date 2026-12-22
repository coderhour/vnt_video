import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C as TH } from '../../lib/theme';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-22-triangle-on-three-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = TH.red;
const GREEN = TH.green;
const NAVY = '#1e3a8a';
const VIO = TH.violet;
const AMB = TH.amber;
const BLUE = TH.blue;
const S3 = Math.sqrt(3);

type Pt = [number, number];
const U = 90, OX = 260, OY = 410;
const pt = (x: number, y: number): Pt => [OX + U * x, OY - U * y];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const unit = (p: Pt, q: Pt): Pt => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
};
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const pstr = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');

// main figure: lines y = 3, 0, -2; A on the middle line, B on top, C on bottom
const A = pt(0, 0), B = pt(7 / S3, 3), C = pt(8 / S3, -2);
const M = mid(A, B);
const FOOT = mid(A, C); // foot of B's altitude
// variant: lines y = 2, 0, -1
const VB = pt(4 / S3, 2), VC = pt(5 / S3, -1);
const VM = mid(A, VB);
const YS = [3, 0, -2];
const VYS = [2, 0, -1];
const XL = 100, XR = 860;

const L = (scene: Parameters<SceneComponent>[0]['scene'], i: number, t = 0) => at(scene, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ------------------------------------------------------------------ building blocks
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const arcPath = (c: Pt, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] + r * Math.sin((a * Math.PI) / 180)}`;
  return `M ${p(a0)} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${p(a1)}`;
};
const cornerArc = (p: Pt, a: Pt, b: Pt, r: number) => {
  const a0 = (Math.atan2(a[1] - p[1], a[0] - p[0]) * 180) / Math.PI;
  let d = (Math.atan2(b[1] - p[1], b[0] - p[0]) * 180) / Math.PI - a0;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return arcPath(p, r, a0, a0 + d);
};

/** The three parallel lines. `glow` = index of a line that glows amber. */
const Lines: React.FC<{ ys: number[]; glow?: number; glowO?: number; o?: number }> = ({ ys, glow = -1, glowO = 0, o = 1 }) => (
  <g opacity={o}>
    {ys.map((y, i) => (
      <g key={i}>
        <line x1={XL} y1={pt(0, y)[1]} x2={XR} y2={pt(0, y)[1]} stroke="#222" strokeWidth={4} />
        {i === glow && glowO > 0 && <line x1={XL} y1={pt(0, y)[1]} x2={XR} y2={pt(0, y)[1]} stroke={AMB} strokeWidth={14} opacity={glowO * 0.8} strokeLinecap="round" />}
      </g>
    ))}
  </g>
);

const GapArrows: React.FC<{ ys: number[]; hi?: number; o?: number }> = ({ ys, hi = 0, o = 1 }) => {
  const x = 135;
  return (
    <g opacity={o}>
      {[0, 1].map((i) => {
        const y1 = pt(0, ys[i])[1], y2 = pt(0, ys[i + 1])[1];
        const col = hi > 0 ? AMB : '#8a91a0';
        return (
          <g key={i}>
            <line x1={x} y1={y1 + 4} x2={x} y2={y2 - 4} stroke={col} strokeWidth={4 + 4 * hi} />
            <line x1={x - 14} y1={y1} x2={x + 14} y2={y1} stroke={col} strokeWidth={4 + 3 * hi} />
            <line x1={x - 14} y1={y2} x2={x + 14} y2={y2} stroke={col} strokeWidth={4 + 3 * hi} />
          </g>
        );
      })}
    </g>
  );
};

/** Gap numbers beside the arrows. */
const GapNums: React.FC<{ ys: number[]; nums: [string, string]; start: number; hi?: number; end?: number }> = ({ ys, nums, start, hi = 0, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      {[0, 1].map((i) => {
        const y = (pt(0, ys[i])[1] + pt(0, ys[i + 1])[1]) / 2;
        return (
          <div key={i} style={{ position: 'absolute', left: 168, top: y, transform: 'translate(-50%,-50%)', opacity: o, background: hi > 0 ? 'rgba(245,159,10,0.28)' : 'transparent', borderRadius: 14, padding: '0 14px', fontSize: 56, fontWeight: 900, color: hi > 0 ? '#9a5b00' : TH.ink }}>
            {nums[i]}
          </div>
        );
      })}
    </>
  );
};

const Tri: React.FC<{ p: [Pt, Pt, Pt]; o?: number; fill?: string; fo?: number; stroke?: string; w?: number; dash?: string }> = ({ p, o = 1, fill = '#ffffff', fo = 0.0, stroke = NAVY, w = 7, dash }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <polygon points={pstr(p)} fill={fill} fillOpacity={fo || (fill === '#ffffff' ? 0.85 : fo)} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );

const Seg: React.FC<{ p: Pt; q: Pt; color: string; w?: number; o?: number; dash?: string; cap?: boolean }> = ({ p, q, color, w = 8, o = 1, dash, cap = true }) =>
  o <= 0 ? null : <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} strokeLinecap={cap ? 'round' : 'butt'} />;

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; both?: boolean }> = ({ a, b, color, w = 7, o = 1, dash, both }) => {
  if (o <= 0) return null;
  const [ux, uy] = unit(a, b);
  const head = (p: Pt, s: number) => {
    const bx = p[0] - s * ux * 28, by = p[1] - s * uy * 28;
    return `${p[0]},${p[1]} ${bx - uy * 13},${by + ux * 13} ${bx + uy * 13},${by - ux * 13}`;
  };
  const e: Pt = [b[0] - ux * 20, b[1] - uy * 20];
  const s: Pt = both ? [a[0] + ux * 20, a[1] + uy * 20] : a;
  return (
    <g opacity={o}>
      <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      <polygon points={head(b, 1)} fill={color} />
      {both && <polygon points={head(a, -1)} fill={color} />}
    </g>
  );
};

/** Right-angle box at p between unit directions u and v. */
const RA: React.FC<{ p: Pt; u: Pt; v: Pt; s?: number; color?: string; o?: number }> = ({ p, u, v, s = 26, color = TH.ink, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${p[0] + u[0] * s} ${p[1] + u[1] * s} L ${p[0] + (u[0] + v[0]) * s} ${p[1] + (u[1] + v[1]) * s} L ${p[0] + v[0] * s} ${p[1] + v[1] * s}`} fill="none" stroke={color} strokeWidth={4} opacity={o} />;

const Cross: React.FC<{ x: number; y: number; r?: number; color?: string; o?: number }> = ({ x, y, r = 50, color = RED, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={color} strokeWidth={16} strokeLinecap="round">
      <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} stroke="#fff" strokeWidth={26} />
      <line x1={x - r} y1={y + r} x2={x + r} y2={y - r} stroke="#fff" strokeWidth={26} />
      <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
      <line x1={x - r} y1={y + r} x2={x + r} y2={y - r} />
    </g>
  );

/** Maths label centred on a point. */
const TL: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; bg?: boolean }> = ({ x, y, tex, start, end, size = 48, color = TH.ink, bg }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', ...(bg ? { background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '0 12px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 54, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 18px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type RowItem = { tex: string; start: number; end?: number; size?: number; h: number; color?: string; box?: string };
/** Equation rows stacked top to bottom; every row keeps its slot, so nothing overlaps. */
const Rows: React.FC<{ x: number; y: number; items: RowItem[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
      {items.map((it, i) => {
        const o = win(f, it.start, it.end);
        return (
          <div key={i} style={{ height: it.h, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            <div style={it.box ? { border: `5px solid ${it.box}`, background: `${it.box}22`, borderRadius: 16, padding: '0 18px' } : undefined}>
              <Tex tex={it.tex} size={it.size ?? 52} color={it.color} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = TH.ink, size = 44, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, solid, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12 }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 46, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: TH.card, borderRadius: 24, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

/** Corner letter centred on a point. */
const CL: React.FC<{ p: Pt; dx: number; dy: number; ch: string; start: number; end?: number; color?: string }> = ({ p, dx, dy, ch, start, end, color = NAVY }) => (
  <Lbl x={p[0] + dx} y={p[1] + dy - 31} w={120} align="center" start={start} end={end} size={56} weight={900} color={color}>{ch}</Lbl>
);
const Corners: React.FC<{ a?: Pt; b?: Pt; c?: Pt; start: number; bdx?: number }> = ({ a = A, b = B, c = C, start, bdx = 42 }) => (
  <>
    <CL p={a} dx={-40} dy={-40} ch="A" start={start} />
    <CL p={b} dx={bdx} dy={-44} ch="B" start={start} />
    <CL p={c} dx={50} dy={38} ch="C" start={start} />
  </>
);

// ------------------------------------------------------------------ choices
const CH = ['\\dfrac{19\\sqrt3}{4}', '\\dfrac{25\\sqrt3}{4}', '\\dfrac{19\\sqrt3}{3}', '\\dfrac{25\\sqrt3}{3}', '\\dfrac{19\\sqrt3}{2}'];
type Mark = { i: number; color: string; from: number; to?: number };
const chipStyle = (o: number, color?: string): React.CSSProperties => ({
  opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', gap: 14, background: TH.card, borderRadius: 18, padding: '2px 16px',
  boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${color ?? 'transparent'}`, boxSizing: 'border-box',
});
const ChoicesRow: React.FC<{ start: (i: number) => number; marks?: Mark[]; y?: number }> = ({ start, marks = [], y = 688 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 290, top: y, display: 'flex', gap: 10 }}>
      {CH.map((t, i) => {
        const o = ease(f, start(i), 10);
        const m = marks.find((k) => k.i === i && win(f, k.from, k.to) > 0.5);
        return (
          <div key={i} style={chipStyle(o, m?.color)}>
            <span style={{ color: m?.color ?? TH.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={50} />
          </div>
        );
      })}
    </div>
  );
};
const ChoicesCol: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 8, opacity: o }}>
      {CH.map((t, i) => (
        <div key={i} style={{ ...chipStyle(1), minWidth: 330, padding: '0px 26px' }}>
          <span style={{ color: TH.muted, fontSize: 38, fontWeight: 900, width: 36 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={52} />
        </div>
      ))}
    </div>
  );
};
const ALL = (s: number) => () => s;

const Q_LINES = [
  'Three parallel lines are drawn.',
  'The middle line is 2 from one of the other lines, and 3 from the other.',
  'An equilateral triangle has one corner on each of the three lines.',
  'What is the area of the triangle?',
];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; starts: number[]; end?: number }> = ({ x, y, w, size, starts, end }) => {
  const f = useCurrentFrame();
  const o = win(f, starts[0], end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: TH.card, borderRadius: 24, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {Q_LINES.map((t, i) => <div key={i} style={{ opacity: ease(f, starts[i], 8), color: i === 3 ? NAVY : TH.ink }}>{t}</div>)}
    </div>
  );
};

// ------------------------------------------------------------------ shared figures
const Main: React.FC<{ tri?: number; gaps?: boolean; hi?: number; gapStart?: number; labels?: number; faint?: number }> = ({ tri = 1, gaps = true, hi = 0, gapStart = 0, labels = 0, faint }) => (
  <>
    <Layer>
      <Lines ys={YS} />
      {gaps && <GapArrows ys={YS} hi={hi} />}
      <Tri p={[A, B, C]} o={faint ?? tri} />
    </Layer>
    {gaps && <GapNums ys={YS} nums={['3', '2']} start={gapStart} hi={hi} />}
    <Corners start={labels} />
  </>
);

// ------------------------------------------------------------------ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = win(f, L(scene, 0, 0.35));
  const x = ease(f, L(scene, 1, 0.12), 10);
  const BX = 826;
  const yT = pt(0, 3)[1], yB = pt(0, -2)[1];
  return (
    <>
      <Layer>
        <Lines ys={YS} />
        <GapArrows ys={YS} />
        <Tri p={[A, B, C]} />
        <Arrow a={[BX, yT]} b={[BX, yB]} color={RED} dash="20 14" both o={br} w={8} />
        <Cross x={BX} y={(yT + yB) / 2} r={46} o={x} />
      </Layer>
      <GapNums ys={YS} nums={['3', '2']} start={0} />
      <Corners start={0} />
      <Lbl x={896} y={(yT + yB) / 2 - 90} start={L(scene, 0, 0.4)} size={66} color={RED} weight={900}>height = 5?</Lbl>
      <Chip x={896} y={(yT + yB) / 2 + 10} start={L(scene, 1, 0.05)} color={RED} solid size={64}>Trap!</Chip>
    </>
  );
};

// ------------------------------------------------------------------ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = win(f, L(scene, 1, 0.1), L(scene, 2, 0));
  const pulse = (i: number) => win(f, L(scene, 2, 0.05 + 0.3 * i), L(scene, 2, 0.4 + 0.3 * i));
  const r = 18 + 6 * Math.sin(f * 0.5);
  const st = [L(scene, 0, 0.05), L(scene, 1, 0.05), L(scene, 2, 0.05), L(scene, 3, 0.05)];
  const cs = (i: number) => L(scene, 3, 0.15 + i * 0.1);
  return (
    <>
      <Layer>
        <Lines ys={YS} />
        <GapArrows ys={YS} hi={hi} />
        <Tri p={[A, B, C]} />
        <Dot p={A} color={AMB} r={r} o={pulse(0)} />
        <Dot p={B} color={AMB} r={r} o={pulse(1)} />
        <Dot p={C} color={AMB} r={r} o={pulse(2)} />
      </Layer>
      <GapNums ys={YS} nums={['3', '2']} start={0} hi={hi} />
      <Corners start={0} />
      <QCard x={940} y={100} w={940} size={44} starts={st} />
      <ChoicesRow start={cs} />
    </>
  );
};

// ------------------------------------------------------------------ asked
const SA: Pt = [1020, 600], SB: Pt = [1280, 600], SC: Pt = [1150, 600 - 130 * S3], SF: Pt = [1150, 600];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pts: Pt[] = [A, B, C];
  const tickO = win(f, L(scene, 1, 0.15));
  const arcO = win(f, L(scene, 1, 0.5));
  const sTri = win(f, L(scene, 2, 0.05));
  const alt = win(f, L(scene, 3, 0.05));
  const half = win(f, L(scene, 3, 0.4));
  const tickSeg = (p: Pt, q: Pt, key: number) => {
    const m = mid(p, q);
    const [ux, uy] = unit(p, q);
    return <line key={key} x1={m[0] - uy * 18} y1={m[1] + ux * 18} x2={m[0] + uy * 18} y2={m[1] - ux * 18} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={tickO} />;
  };
  const tri3: [Pt, Pt][] = [[A, B], [B, C], [C, A]];
  const sTri3: [Pt, Pt][] = [[SA, SB], [SB, SC], [SC, SA]];
  return (
    <>
      <Layer>
        <Lines ys={YS} />
        <GapArrows ys={YS} />
        <Tri p={[A, B, C]} />
        {tri3.map(([p, q], i) => tickSeg(p, q, i))}
        {pts.map((p, i) => <path key={i} d={cornerArc(p, pts[(i + 1) % 3], pts[(i + 2) % 3], 40)} fill="none" stroke={VIO} strokeWidth={7} opacity={arcO} />)}
        <g opacity={sTri}>
          <polygon points={pstr([SA, SB, SC])} fill="#fff" stroke={NAVY} strokeWidth={7} strokeLinejoin="round" />
          {sTri3.map(([p, q], i) => {
            const m = mid(p, q);
            const [ux, uy] = unit(p, q);
            return <line key={i} x1={m[0] - uy * 16} y1={m[1] + ux * 16} x2={m[0] + uy * 16} y2={m[1] - ux * 16} stroke={VIO} strokeWidth={7} strokeLinecap="round" />;
          })}
        </g>
        <polygon points={pstr([SF, SB, SC])} fill={AMB} fillOpacity={0.3 * half} />
        <Seg p={SC} q={SF} color={AMB} w={7} dash="14 10" o={alt} />
        <RA p={SF} u={[1, 0]} v={[0, -1]} s={24} o={half} />
      </Layer>
      <GapNums ys={YS} nums={['3', '2']} start={0} />
      <Corners start={0} />
      <TL x={A[0] + 112} y={A[1] - 8} tex="60^\circ" size={48} color={VIO} start={L(scene, 1, 0.55)} />
      <TL x={1058} y={440} tex="s" size={54} start={L(scene, 2, 0.15)} />
      <TL x={1242} y={440} tex="s" size={54} start={L(scene, 2, 0.15)} />
      <TL x={1150} y={650} tex="s" size={54} start={L(scene, 2, 0.15)} end={L(scene, 3, 0.4)} />
      <TL x={1190} y={500} tex="h" size={54} color={AMB} start={L(scene, 3, 0.1)} />
      <TL x={1215} y={650} tex="s/2" size={54} start={L(scene, 3, 0.45)} end={L(scene, 3, 0.99)} />
      <TexRow x={1340} y={410} tex="h=\dfrac{\sqrt3}{2}s" size={58} start={L(scene, 2, 0.55)} />
      <Chip x={1340} y={575} start={L(scene, 3, 0.5)} color={AMB} size={42}>30-60-90 half</Chip>
      <TexRow x={960} y={95} tex="\text{Area}=\tfrac12\,s\,h=\dfrac{\sqrt3}{4}s^2" size={58} start={L(scene, 4, 0.35)} box={GREEN} />
      <Chip x={960} y={282} start={L(scene, 4, 0.6)} color={VIO} solid size={46}>goal: find <Tex tex="s^2" size={50} color="#fff" /></Chip>
      <ChoicesRow start={ALL(0)} />
    </>
  );
};

// ------------------------------------------------------------------ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Main gapStart={0} />
    <QCard x={940} y={90} w={520} size={32} starts={[0, 0, 0, 0]} />
    <ChoicesRow start={ALL(0)} />
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);

// ------------------------------------------------------------------ sol1
const AXY = [B[1] - 12, C[1] + 50];
const Axes: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  return (
    <g opacity={o}>
      <Arrow a={[OX, AXY[1]]} b={[OX, AXY[0] - 6]} color="#6b7280" w={4} />
      <Arrow a={[XL + 10, OY]} b={[XR, OY]} color="#6b7280" w={4} />
    </g>
  );
};
const AxisLbls: React.FC<{ start: number }> = ({ start }) => (
  <>
    <TL x={XR + 34} y={OY + 2} tex="x" size={48} color="#6b7280" start={start} />
  </>
);
const SolFig: React.FC<{ triO?: number; pts?: number; bc?: number; start?: number; bLbl?: string; cLbl?: string; ylab?: number; children?: React.ReactNode; layer?: React.ReactNode }> = ({ triO = 1, pts = 1, ylab = 0, start = 0, bLbl = '(b,\\,3)', cLbl = '(c,\\,-2)', children, layer }) => (
  <>
    <Layer>
      <Lines ys={YS} />
      <Axes start={start} />
      <Tri p={[A, B, C]} o={triO} />
      {layer}
      <Dot p={A} color={NAVY} o={1} />
      <Dot p={B} color={NAVY} o={pts} />
      <Dot p={C} color={NAVY} o={pts} />
    </Layer>
    <AxisLbls start={start} />
    <TL x={150} y={pt(0, 3)[1] + 40} tex="y=3" size={48} color={BLUE} start={ylab} />
    <TL x={150} y={pt(0, -2)[1] - 40} tex="y=-2" size={48} color={BLUE} start={ylab} />
    <TL x={A[0] - 70} y={A[1] + 38} tex="(0,\,0)" size={48} start={0} />
    {children}
  </>
);

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bc = win(f, L(scene, 2, 0.3));
  return (
    <>
      <SolFig start={L(scene, 0, 0.05)} triO={0.35 * bc + 0} pts={bc} ylab={L(scene, 1, 0.3)}>
        <TL x={B[0] + 190} y={B[1] + 42} tex="(b,\,3)" size={50} color={GREEN} start={L(scene, 2, 0.2)} />
        <TL x={C[0] - 110} y={C[1] + 44} tex="(c,\,-2)" size={50} color={VIO} start={L(scene, 2, 0.6)} />
        <CL p={A} dx={-40} dy={-40} ch="A" start={0} />
        <CL p={B} dx={44} dy={44} ch="B" start={0} />
        <CL p={C} dx={50} dy={38} ch="C" start={0} />
      </SolFig>
      <TexRow x={980} y={140} tex="A=(0,\,0)" size={64} start={L(scene, 0, 0.5)} />
      <TexRow x={980} y={260} tex="\text{top line: } y=3" size={60} color={BLUE} start={L(scene, 1, 0.3)} />
      <TexRow x={980} y={360} tex="\text{bottom line: } y=-2" size={60} color={BLUE} start={L(scene, 1, 0.65)} />
      <TexRow x={980} y={500} tex="B=(b,\,3)" size={64} color={GREEN} start={L(scene, 2, 0.3)} />
      <TexRow x={980} y={610} tex="C=(c,\,-2)" size={64} color={VIO} start={L(scene, 2, 0.7)} />
    </>
  );
};

const BX0: Pt = [B[0], A[1]], CX0: Pt = [C[0], A[1]], BT: Pt = [C[0], B[1]];
const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ab = win(f, L(scene, 0, 0.2));
  const ac = win(f, L(scene, 0, 0.6));
  const bc = win(f, L(scene, 2, 0.15));
  return (
    <>
      <SolFig ylab={0}
        layer={
          <>
            <polygon points={pstr([A, BX0, B])} fill={GREEN} fillOpacity={0.28 * ab} />
            <polygon points={pstr([A, CX0, C])} fill={VIO} fillOpacity={0.25 * ac} />
            <Seg p={A} q={BX0} color={GREEN} w={9} o={ab} cap={false} />
            <Seg p={BX0} q={B} color={GREEN} w={9} o={ab} cap={false} />
            <Seg p={CX0} q={C} color={VIO} w={9} o={ac} cap={false} />
            <Seg p={B} q={BT} color={AMB} w={9} o={bc} cap={false} />
            <Seg p={BT} q={C} color={AMB} w={9} o={bc} cap={false} />
            <RA p={BX0} u={[-1, 0]} v={[0, -1]} s={22} o={ab} />
            <RA p={CX0} u={[-1, 0]} v={[0, 1]} s={22} o={ac} />
            <RA p={BT} u={[-1, 0]} v={[0, 1]} s={22} o={bc} />
          </>
        }>
        <TL x={560} y={380} tex="b" size={52} color={GREEN} start={L(scene, 0, 0.35)} />
        <TL x={592} y={275} tex="3" size={52} color={GREEN} start={L(scene, 0, 0.35)} />
        <TL x={560} y={456} tex="c" size={52} color={VIO} start={L(scene, 0, 0.75)} />
        <TL x={628} y={518} tex="2" size={52} color={VIO} start={L(scene, 0, 0.75)} />
        <TL x={780} y={184} tex="c-b" size={52} color={AMB} start={L(scene, 2, 0.3)} bg />
        <TL x={725} y={370} tex="5" size={56} color={AMB} start={L(scene, 2, 0.5)} bg />
        <CL p={A} dx={-48} dy={-40} ch="A" start={0} />
        <CL p={B} dx={44} dy={44} ch="B" start={0} />
        <CL p={C} dx={50} dy={38} ch="C" start={0} />
      </SolFig>
      <Rows x={960} y={120} items={[
        { tex: 'AB^2=b^2+9', start: L(scene, 1, 0.1), h: 90, size: 64, color: GREEN },
        { tex: 'AC^2=c^2+4', start: L(scene, 1, 0.6), h: 90, size: 64, color: VIO },
        { tex: 'BC^2=(c-b)^2+25', start: L(scene, 3, 0.3), h: 90, size: 64, color: '#b36b00' },
      ]} />
    </>
  );
};

const Equations: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq1 = win(f, L(scene, 0, 0.15), L(scene, 1, 0));
  const eq2 = win(f, L(scene, 1, 0.15), L(scene, 2, 0));
  return (
    <>
      <SolFig
        layer={
          <>
            <Seg p={A} q={B} color={GREEN} w={13} o={Math.max(eq1, eq2)} />
            <Seg p={A} q={C} color={VIO} w={13} o={eq1} />
            <Seg p={B} q={C} color={AMB} w={13} o={eq2} />
          </>
        }>
        <TL x={B[0] + 190} y={B[1] + 42} tex="(b,\,3)" size={50} color={GREEN} start={0} />
        <TL x={C[0] - 110} y={C[1] + 44} tex="(c,\,-2)" size={50} color={VIO} start={0} />
        <CL p={A} dx={-48} dy={-40} ch="A" start={0} />
        <CL p={B} dx={44} dy={44} ch="B" start={0} />
        <CL p={C} dx={50} dy={38} ch="C" start={0} />
      </SolFig>
      <Rows x={940} y={90} items={[
        { tex: 'b^2+9=c^2+4', start: L(scene, 0, 0.15), h: 84 },
        { tex: 'c^2=b^2+5', start: L(scene, 0, 0.6), h: 84, box: GREEN },
        { tex: 'b^2+9=(c-b)^2+25', start: L(scene, 1, 0.1), h: 84 },
        { tex: '\\cancel{b^2}+9=c^2-2bc+\\cancel{b^2}+25', start: L(scene, 1, 0.45), h: 84 },
        { tex: '2bc=c^2+16', start: L(scene, 2, 0.3), h: 84, box: AMB },
        { tex: '2bc=(b^2+5)+16', start: L(scene, 3, 0.2), h: 84 },
        { tex: '2bc=b^2+21', start: L(scene, 3, 0.6), h: 84, box: GREEN },
      ]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => (
  <>
    <SolFig layer={<Tri p={[A, B, C]} o={1} />}>
      <TL x={B[0] + 190} y={B[1] + 42} tex="(b,\,3)" size={50} color={GREEN} start={0} />
      <TL x={C[0] - 110} y={C[1] + 44} tex="(c,\,-2)" size={50} color={VIO} start={0} />
      <CL p={A} dx={-48} dy={-40} ch="A" start={0} />
      <CL p={B} dx={44} dy={44} ch="B" start={0} />
      <CL p={C} dx={50} dy={38} ch="C" start={0} />
    </SolFig>
    <Rows x={940} y={80} items={[
      { tex: '4b^2c^2=(b^2+21)^2', start: L(scene, 0, 0.2), h: 84 },
      { tex: '4b^2(b^2+5)=b^4+42b^2+441', start: L(scene, 0, 0.65), h: 84 },
      { tex: '3b^4-22b^2-441=0', start: L(scene, 1, 0.55), h: 84, box: AMB },
      { tex: 'u=b^2:\\ 3u^2-22u-441=0', start: L(scene, 2, 0.12), h: 84 },
      { tex: '(3u-49)(u+9)=0', start: L(scene, 2, 0.6), h: 84 },
      { tex: '\\color{#ef4343}{\\cancel{u+9}=0}', start: L(scene, 3, 0.1), h: 84 },
      { tex: 'b^2=\\dfrac{49}{3}', start: L(scene, 3, 0.55), h: 130, box: GREEN },
    ]} />
    <Lbl x={1320} y={548} start={L(scene, 3, 0.15)} size={42} color={RED}>no square is −9</Lbl>
  </>
);

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fig = win(f, L(scene, 1, 0.9));
  return (
    <>
      <SolFig layer={<Tri p={[A, B, C]} o={1} />}>
        <TL x={B[0] + 190} y={B[1] + 42} tex="(b,\,3)" size={50} color={GREEN} start={0} />
        <TL x={C[0] - 110} y={C[1] + 44} tex="(c,\,-2)" size={50} color={VIO} start={0} />
        <CL p={A} dx={-48} dy={-40} ch="A" start={0} />
        <CL p={B} dx={44} dy={44} ch="B" start={0} />
        <CL p={C} dx={50} dy={38} ch="C" start={0} />
      </SolFig>
      <Rows x={940} y={120} items={[
        { tex: 's^2=b^2+9=\\dfrac{49}{3}+\\dfrac{27}{3}=\\dfrac{76}{3}', start: L(scene, 0, 0.2), h: 130 },
        { tex: '\\text{Area}=\\dfrac{\\sqrt3}{4}\\cdot\\dfrac{76}{3}=\\dfrac{19\\sqrt3}{3}', start: L(scene, 1, 0.1), h: 150, box: GREEN },
      ]} />
      <Chip x={960} y={470} start={L(scene, 1, 0.35)} color={VIO} size={44}>76 ÷ 4 = 19</Chip>
      <Answer x={1720} y={610} value="C" start={L(scene, 1, 0.88)} chime={CHIME} />
      <ChoicesRow start={ALL(0)} marks={[{ i: 2, color: GREEN, from: L(scene, 1, 0.88) }]} />
      <div style={{ opacity: fig * 0 }} />
    </>
  );
};

// ------------------------------------------------------------------ sol2
const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = win(f, L(scene, 1, 0.3));
  const alt = win(f, L(scene, 1, 0.6));
  const walk = ease(f, L(scene, 2, 0.25), 60);
  const uM = unit(M, B), vM = unit(M, C);
  const wp = lerp(M, C, walk);
  return (
    <>
      <Layer>
        <Lines ys={YS} />
        <GapArrows ys={YS} />
        <Tri p={[A, B, C]} />
        <Seg p={C} q={M} color={AMB} w={7} dash="16 11" o={alt} />
        <RA p={M} u={uM} v={vM} s={26} o={alt} />
        <Dot p={M} color={AMB} r={13} o={m} />
        <Seg p={M} q={wp} color={GREEN} w={11} o={win(f, L(scene, 2, 0.2)) * (walk > 0 ? 1 : 0)} />
        <Dot p={wp} color={GREEN} r={17} o={win(f, L(scene, 2, 0.2))} />
      </Layer>
      <GapNums ys={YS} nums={['3', '2']} start={0} />
      <CL p={A} dx={-40} dy={-40} ch="A" start={0} />
      <CL p={B} dx={44} dy={44} ch="B" start={0} />
      <CL p={C} dx={50} dy={38} ch="C" start={0} />
      <CL p={M} dx={-38} dy={-30} ch="M" start={L(scene, 1, 0.3)} color="#b36b00" />
      <Chip x={980} y={140} start={L(scene, 0, 0.3)} color={GREEN} solid size={50}>no squaring at all</Chip>
      <Chip x={980} y={270} start={L(scene, 1, 0.3)} color={AMB} size={46}>M = midpoint of <Tex tex="AB" size={48} /></Chip>
      <Chip x={980} y={380} start={L(scene, 1, 0.6)} color={AMB} size={46}>height from C hits M, at 90°</Chip>
      <Chip x={980} y={490} start={L(scene, 2, 0.2)} color={GREEN} size={46}>walk one height → C</Chip>
    </>
  );
};

const Sol2Step: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v0: Pt = [B[0] - A[0], B[1] - A[1]]; // px vector A->B
  const turn = ease(f, L(scene, 2, 0.15), 40);
  const phi = (turn * Math.PI) / 2;
  const rot: Pt = [v0[0] * Math.cos(phi) - v0[1] * Math.sin(phi), v0[0] * Math.sin(phi) + v0[1] * Math.cos(phi)];
  const g = ease(f, L(scene, 3, 0.1), 50);
  const sc = 1 - g * (1 - S3 / 2);
  const tail: Pt = lerp(A, M, g);
  const tip: Pt = [tail[0] + rot[0] * sc, tail[1] + rot[1] * sc];
  const a1 = win(f, L(scene, 0, 0.25));
  const half = win(f, L(scene, 1, 0.2));
  const turnO = win(f, L(scene, 2, 0.1));
  const ghost = win(f, L(scene, 2, 0.1)) * 0.35;
  const uM = unit(M, B), vM = unit(M, C);
  return (
    <>
      <Layer>
        <Lines ys={YS} />
        <GapArrows ys={YS} />
        <Tri p={[A, B, C]} />
        <Seg p={C} q={M} color="#9aa3b5" w={5} dash="14 10" o={win(f, L(scene, 3, 0.2)) * 0.7} />
        <RA p={M} u={uM} v={vM} s={24} o={win(f, L(scene, 3, 0.2)) * 0.7} />
        <Arrow a={A} b={B} color={AMB} o={a1 * (1 - ghost) + ghost} w={9} />
        <Arrow a={A} b={M} color={GREEN} o={half * (1 - turnO)} w={12} />
        <Dot p={M} color={GREEN} r={13} o={half} />
        <Arrow a={tail} b={tip} color={VIO} w={9} o={turnO} />
        <Dot p={tip} color={VIO} r={13} o={g > 0.98 ? 1 : 0} />
      </Layer>
      <GapNums ys={YS} nums={['3', '2']} start={0} />
      <CL p={A} dx={-40} dy={-40} ch="A" start={0} />
        <CL p={B} dx={44} dy={44} ch="B" start={0} />
        <CL p={C} dx={50} dy={38} ch="C" start={0} />
      <TL x={B[0] + 135} y={B[1] - 44} tex="(a,\,3)" size={50} color={AMB} start={L(scene, 0, 0.2)} />
      <TL x={350} y={170} tex="\text{a across, 3 up}" size={48} color="#b36b00" start={L(scene, 0, 0.4)} end={L(scene, 2, 0.05)} bg />
      <TL x={505} y={300} tex="M" size={50} color={GREEN} start={L(scene, 1, 0.3)} />
      <TL x={745} y={690} tex="\text{3 across, a down}" size={48} color={VIO} start={L(scene, 2, 0.55)} end={L(scene, 3, 0.15)} bg />
      <TL x={430} y={400} tex="\times\sqrt3/2" size={50} color={VIO} start={L(scene, 3, 0.35)} bg />
      <Rows x={960} y={100} items={[
        { tex: '\\overrightarrow{AB}=(a,\\ 3)', start: L(scene, 0, 0.25), h: 90, size: 56, color: '#b36b00' },
        { tex: 'M=\\left(\\dfrac a2,\\ \\dfrac32\\right)', start: L(scene, 1, 0.3), h: 150, size: 56, color: '#0a8a55' },
        { tex: '\\text{turned: }(3,\\ -a)', start: L(scene, 2, 0.3), h: 90, size: 56, color: VIO },
        { tex: '\\dfrac{\\sqrt3}{2}\\,(3,\\ -a)\\ \\text{from } M', start: L(scene, 3, 0.4), h: 140, size: 56, color: VIO },
      ]} />
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const uM = unit(M, B), vM = unit(M, C);
  const glow = win(f, L(scene, 1, 0.2));
  return (
    <>
      <Layer>
        <Lines ys={YS} glow={2} glowO={glow} />
        <GapArrows ys={YS} />
        <Tri p={[A, B, C]} />
        <Seg p={C} q={M} color={AMB} w={6} dash="14 10" />
        <RA p={M} u={uM} v={vM} s={24} />
        <Dot p={M} color={GREEN} r={12} />
        <Dot p={C} color={RED} r={14} o={glow} />
      </Layer>
      <GapNums ys={YS} nums={['3', '2']} start={0} />
      <CL p={A} dx={-40} dy={-40} ch="A" start={0} />
      <CL p={B} dx={44} dy={44} ch="B" start={0} />
      <CL p={C} dx={50} dy={38} ch="C" start={0} />
      <TL x={382} y={226} tex="M" size={50} color={GREEN} start={0} />
      <TL x={XL + 78} y={pt(0, -2)[1] + 34} tex="y=-2" size={48} color="#b36b00" start={L(scene, 1, 0.3)} />
      <TexRow x={940} y={70} tex="C\text{'s height}=\dfrac32-\dfrac{\sqrt3}{2}a" size={54} start={L(scene, 0, 0.35)} end={L(scene, 1, 0.1)} />
      <TexRow x={940} y={70} tex="\dfrac32-\dfrac{\sqrt3}{2}a=-2" size={56} start={L(scene, 1, 0.1)} end={L(scene, 5, 0)} box={AMB} />
      <TexRow x={940} y={260} tex="\dfrac{\sqrt3}{2}a=\dfrac72" size={56} start={L(scene, 2, 0.2)} end={L(scene, 2, 0.6)} />
      <TexRow x={940} y={260} tex="\dfrac{\sqrt3}{2}a=\dfrac72\ \Rightarrow\ a=\dfrac{7}{\sqrt3}" size={56} start={L(scene, 2, 0.6)} end={L(scene, 5, 0)} box={GREEN} />
      <TexRow x={940} y={440} tex="s^2=a^2+9=\dfrac{49}{3}+9=\dfrac{76}{3}" size={54} start={L(scene, 3, 0.3)} />
      <Chip x={1250} y={568} start={L(scene, 3, 0.75)} color={GREEN} solid size={44}>same! ✓</Chip>
      <TexRow x={940} y={650} tex="\text{Area}=\dfrac{19\sqrt3}{3}" size={58} start={L(scene, 4, 0.5)} box={GREEN} />
      <Card x={940} y={110} w={900} start={L(scene, 5, 0.3)} color={GREEN}>
        Two corners known?
        <div style={{ color: '#0a8a55' }}>→ midpoint + height</div>
      </Card>
    </>
  );
};

// ------------------------------------------------------------------ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => L(scene, i, 0);
  const yT = pt(0, 3)[1], yB = pt(0, -2)[1];
  // D
  const dBr = win(f, L(scene, 1, 0.08), L(scene, 3, 0));
  const dX = win(f, L(scene, 1, 0.8), L(scene, 3, 0));
  const alt = win(f, L(scene, 2, 0.2), t(3));
  const uF = unit(FOOT, B), vF = unit(FOOT, C);
  // B
  const P: Pt = pt(6, 3), Q: Pt = pt(6, -2), R: Pt = pt(6 - (5 * S3) / 2, 0.5);
  const gh = win(f, L(scene, 3, 0.2), L(scene, 5, 0));
  const bRay = win(f, L(scene, 4, 0.1), L(scene, 5, 0));
  // A
  const brace = win(f, L(scene, 6, 0.1), L(scene, 7, 0));
  const BXr = 740;
  const triFade = 1 - 0.55 * gh;
  return (
    <>
      <Layer>
        <Lines ys={YS} />
        <GapArrows ys={YS} />
        <Tri p={[A, B, C]} o={triFade} />
        {/* D */}
        <Arrow a={[826, yT]} b={[826, yB]} color={RED} dash="20 14" both o={dBr} w={8} />
        <Cross x={826} y={(yT + yB) / 2} r={40} o={dX} />
        <Seg p={B} q={FOOT} color={GREEN} w={10} o={alt} />
        <RA p={FOOT} u={uF} v={vF} s={24} o={alt} />
        <Dot p={FOOT} color={GREEN} r={11} o={alt} />
        {/* B ghost */}
        <polygon points={pstr([P, Q, R])} fill={RED} fillOpacity={0.08 * gh} stroke={RED} strokeWidth={7} strokeDasharray="18 12" opacity={gh} />
        <Seg p={R} q={[R[0], yT]} color={AMB} w={5} dash="10 8" o={bRay} />
        <Seg p={R} q={[R[0], yB]} color={AMB} w={5} dash="10 8" o={bRay} />
        <Seg p={[R[0] - 28, R[1]]} q={[R[0] - 28, OY]} color={RED} w={9} o={bRay} />
        <Dot p={R} color={RED} r={14 + 4 * Math.sin(f * 0.5)} o={bRay} />
        {/* A */}
        <Arrow a={[BXr, yT]} b={[BXr, yB]} color={RED} dash="18 12" both o={brace} w={8} />
        <Seg p={B} q={[BXr, yT]} color="#9aa3b5" w={4} dash="8 8" o={brace} />
        <Seg p={C} q={[BXr, yB]} color="#9aa3b5" w={4} dash="8 8" o={brace} />
      </Layer>
      <GapNums ys={YS} nums={['3', '2']} start={0} />
      <Corners start={0} />
      <Lbl x={862} y={(yT + yB) / 2 - 36} start={L(scene, 1, 0.15)} end={L(scene, 3, 0)} size={60} color={RED} weight={900}>5?</Lbl>
      <TL x={R[0] + 56} y={(yT + R[1]) / 2} tex="2\tfrac12" size={50} color="#b36b00" start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} bg />
      <TL x={R[0] + 56} y={(yB + R[1]) / 2} tex="2\tfrac12" size={50} color="#b36b00" start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} bg />
      <CL p={R} dx={-40} dy={-40} ch="R" color={RED} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} />
      <TL x={R[0] + 40} y={(R[1] + OY) / 2} tex="0.5" size={50} color={RED} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)} bg />
      <TL x={BXr + 50} y={(yT + yB) / 2} tex="5" size={60} color={RED} start={L(scene, 6, 0.2)} end={L(scene, 7, 0)} bg />
      {/* right panel */}
      <Chip x={960} y={90} start={t(1) + 4} end={t(2)} color={RED} solid size={52}>Choice D</Chip>
      <Rows x={960} y={190} items={[
        { tex: 'h=5', start: L(scene, 1, 0.12), end: L(scene, 2, 0), h: 84, color: RED },
        { tex: 's=\\dfrac{10}{\\sqrt3},\\ s^2=\\dfrac{100}{3}', start: L(scene, 1, 0.35), end: L(scene, 2, 0), h: 150 },
        { tex: '\\dfrac{\\sqrt3}{4}\\cdot\\dfrac{100}{3}=\\dfrac{25\\sqrt3}{3}', start: L(scene, 1, 0.6), end: L(scene, 2, 0), h: 150, color: RED },
      ]} />
      <Rows x={960} y={210} items={[
        { tex: 'h^2=\\dfrac34\\cdot\\dfrac{76}{3}=19', start: L(scene, 2, 0.5), end: t(3), h: 130, color: '#0a8a55' },
        { tex: 'h=\\sqrt{19}<5', start: L(scene, 2, 0.75), end: t(3), h: 100, color: '#0a8a55', box: GREEN },
      ]} />
      <Chip x={960} y={90} start={t(2)} end={t(3)} color={RED} solid size={52}>Choice D ✗</Chip>
      {/* B */}
      <Chip x={960} y={90} start={t(3) + 4} end={t(5)} color={RED} solid size={52}>Choice B</Chip>
      <Rows x={960} y={210} items={[
        { tex: 's=5', start: L(scene, 3, 0.3), end: t(5), h: 84, color: RED },
        { tex: '\\dfrac{\\sqrt3}{4}\\cdot25=\\dfrac{25\\sqrt3}{4}', start: L(scene, 3, 0.6), end: t(5), h: 150, color: RED },
      ]} />
      <Card x={960} y={500} w={860} start={L(scene, 4, 0.5)} end={t(5)} color={RED}>
        third corner R is not on the middle line
      </Card>
      {/* A */}
      <Chip x={960} y={90} start={t(5) + 4} end={t(7)} color={RED} solid size={52}>Choice A</Chip>
      <Rows x={960} y={210} items={[
        { tex: 's^2=19', start: L(scene, 5, 0.3), end: t(7), h: 84, color: RED },
        { tex: '\\dfrac{\\sqrt3}{4}\\cdot19=\\dfrac{19\\sqrt3}{4}', start: L(scene, 5, 0.6), end: t(7), h: 150, color: RED },
        { tex: 's\\ge5\\ \\Rightarrow\\ s^2\\ge25>19', start: L(scene, 6, 0.5), end: t(7), h: 90, color: RED, box: RED },
      ]} />
      {/* E */}
      <Chip x={960} y={90} start={t(7) + 4} color={RED} solid size={52}>Choice E</Chip>
      <Rows x={960} y={210} items={[
        { tex: 's^2=38', start: L(scene, 7, 0.2), h: 84, color: RED },
        { tex: '\\dfrac{\\sqrt3}{4}\\cdot38=\\dfrac{19\\sqrt3}{2}', start: L(scene, 7, 0.4), h: 150, color: RED },
        { tex: '38>\\dfrac{76}{3}\\approx25.3', start: L(scene, 7, 0.65), h: 160, color: RED, box: RED },
      ]} />
      <ChoicesRow start={ALL(0)} marks={[
        { i: 3, color: RED, from: L(scene, 1, 0.1), to: t(3) },
        { i: 1, color: RED, from: L(scene, 3, 0.1), to: t(5) },
        { i: 0, color: RED, from: L(scene, 5, 0.1), to: t(7) },
        { i: 4, color: RED, from: L(scene, 7, 0.1) },
      ]} />
    </>
  );
};

// ------------------------------------------------------------------ variant
const VQ_LINES = [
  'Your turn! Now the middle line is 2 from the top line and 1 from the bottom line.',
  'Again, an equilateral triangle has one corner on each line. What is its area?',
];
const VCard: React.FC<{ y: number; size: number; s0: number; s1: number }> = ({ y, size, s0, s1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 940, top: y, width: 940, boxSizing: 'border-box', background: TH.card, borderRadius: 24, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, s0, 8), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {VQ_LINES.map((t, i) => <div key={i} style={{ opacity: ease(f, i ? s1 : s0, 8) }}>{t}</div>)}
    </div>
  );
};
const VarFig: React.FC<{ hi?: number }> = ({ hi = 0 }) => (
  <>
    <Layer>
      <Lines ys={VYS} />
      <GapArrows ys={VYS} hi={hi} />
    </Layer>
    <GapNums ys={VYS} nums={['2', '1']} start={0} hi={hi} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = win(f, L(scene, 0, 0.5), L(scene, 1, 0));
  return (
    <>
      <VarFig hi={hi} />
      <VCard y={110} size={46} s0={L(scene, 0, 0.05)} s1={L(scene, 1, 0.05)} />
      <Lbl x={XL + 20} y={640} start={L(scene, 1, 0.3)} size={56} color={VIO}>one corner on each line</Lbl>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <VCard y={90} size={40} s0={0} s1={0} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = win(f, L(scene, 0, 0.05));
  const alt = win(f, L(scene, 0, 0.3));
  const uM = unit(VM, VB), vM = unit(VM, VC);
  return (
    <>
      <Layer>
        <Lines ys={VYS} />
        <GapArrows ys={VYS} />
        <Tri p={[A, VB, VC]} o={tri} />
        <Seg p={VC} q={VM} color={AMB} w={6} dash="14 10" o={alt} />
        <RA p={VM} u={uM} v={vM} s={24} o={alt} />
        <Dot p={VM} color={GREEN} r={12} o={alt} />
      </Layer>
      <GapNums ys={VYS} nums={['2', '1']} start={0} />
      <Corners a={A} b={VB} c={VC} start={L(scene, 0, 0.05)} />
      <TL x={VM[0] - 50} y={VM[1] - 24} tex="M" size={50} color={GREEN} start={L(scene, 0, 0.3)} />
      <Rows x={960} y={80} items={[
        { tex: '1-\\dfrac{\\sqrt3}{2}a=-1', start: L(scene, 0, 0.3), h: 150, box: AMB },
        { tex: 'a=\\dfrac{4}{\\sqrt3}', start: L(scene, 1, 0.1), h: 150 },
        { tex: 's^2=\\dfrac{16}{3}+4=\\dfrac{28}{3}', start: L(scene, 1, 0.5), h: 150, box: GREEN },
        { tex: '\\dfrac{\\sqrt3}{4}\\cdot\\dfrac{28}{3}=\\dfrac{7\\sqrt3}{3}', start: L(scene, 2, 0.3), h: 150, box: GREEN },
      ]} />
      <Answer x={1640} y={640} value="✓" start={L(scene, 2, 0.88)} chime={CHIME} />
    </>
  );
};

// ------------------------------------------------------------------ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T0: Pt = [160, 700], T1: Pt = [620, 700], T2: Pt = [390, 700 - 230 * S3];
  const TM: Pt = [390, 700];
  const key = win(f, L(scene, 0, 0.1));
  const gap = win(f, L(scene, 1, 0.1));
  return (
    <>
      <Layer>
        <polygon points={pstr([T0, T1, T2])} fill="#fff" stroke={NAVY} strokeWidth={7} strokeLinejoin="round" opacity={key} />
        <Seg p={T2} q={TM} color={AMB} w={8} dash="16 11" o={win(f, L(scene, 0, 0.5))} />
        <RA p={TM} u={[1, 0]} v={[0, -1]} s={26} o={win(f, L(scene, 0, 0.5))} />
        <Dot p={TM} color={GREEN} r={15} o={win(f, L(scene, 0, 0.35))} />
        <Dot p={T2} color={VIO} r={13} o={win(f, L(scene, 0, 0.4))} />
      </Layer>
      <TL x={TM[0] + 62} y={TM[1] + 44} tex="\text{midpoint}" size={46} color="#0a8a55" start={L(scene, 0, 0.35)} />
      <TL x={625} y={460} tex="\text{one height}" size={46} color="#b36b00" start={L(scene, 0, 0.55)} />
      <Card x={800} y={140} w={1000} start={L(scene, 0, 0.2)} color={GREEN}>
        Key idea
        <div style={{ fontSize: 52, color: '#0a8a55' }}>corner = midpoint of the opposite side, plus one height out</div>
      </Card>
      <div style={{ position: 'absolute', left: 800, top: 440, opacity: gap, fontSize: 84, fontWeight: 900, color: RED, whiteSpace: 'nowrap', transform: `translateY(${(1 - gap) * 14}px)` }}>
        <span style={{ textDecoration: 'line-through', textDecorationThickness: 9 }}>gap = height</span>
      </div>
      <Lbl x={800} y={560} start={L(scene, 1, 0.4)} size={46} color={TH.muted}>the outer lines are not a height here</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

// ------------------------------------------------------------------ wiring
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-sides': Sides,
  'sol1-equations': Equations,
  'sol1-solve': Solve,
  'sol1-answer': Answer1,
  'sol2-idea': Sol2Idea,
  'sol2-step': Sol2Step,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// ------------------------------------------------------------------ thumb
export const Thumb: React.FC = () => {
  const u = 70, ox = 140, oy = 268;
  const p = (x: number, y: number): Pt => [ox + u * x, oy - u * y];
  const ta = p(0, 0), tb = p(7 / S3, 3), tc = p(8 / S3, -2);
  const yT = p(0, 3)[1], yB = p(0, -2)[1], yM = p(0, 0)[1];
  const bx = 505;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Is It</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}><span style={{ color: RED }}>5</span> Tall?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        {[yT, yM, yB].map((y, i) => <line key={i} x1={20} y1={y} x2={640} y2={y} stroke="#222" strokeWidth={6} />)}
        <polygon points={pstr([ta, tb, tc])} fill="#fff" fillOpacity={0.9} stroke={NAVY} strokeWidth={12} strokeLinejoin="round" />
        <text x={64} y={(yT + yM) / 2 + 24} fontSize={70} fontWeight={900} fill={TH.ink} textAnchor="middle">3</text>
        <text x={64} y={(yM + yB) / 2 + 24} fontSize={70} fontWeight={900} fill={TH.ink} textAnchor="middle">2</text>
        <line x1={bx} y1={yT + 8} x2={bx} y2={yB - 8} stroke={RED} strokeWidth={10} strokeDasharray="26 16" />
        <polygon points={`${bx},${yT} ${bx - 20},${yT + 36} ${bx + 20},${yT + 36}`} fill={RED} />
        <polygon points={`${bx},${yB} ${bx - 20},${yB - 36} ${bx + 20},${yB - 36}`} fill={RED} />
        <text x={bx + 22} y={(yT + yB) / 2 + 30} fontSize={84} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">5?</text>
      </svg>
    </ThumbFrame>
  );
};
void Sequence;
void Audio;
void pop;
void ChoicesCol;
