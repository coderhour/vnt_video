import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const GA = C.violet; // Ann
export const BV = C.primary; // Ben
export const GRAY = '#dfe3ea';
export const INK2 = '#6b7280';

const SEGS: Record<string, number[][]> = {};

const segsOf = (scene: Scene, i: number) => SEGS[`${scene.id}:${i}`] ?? [[0, scene.lines[i].frames]];

/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
export const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in ${scene.id} line ${i}: ${t}`);
  const v = segsOf(scene, i);
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let time = v[v.length - 1][1];
  for (const [x, y] of v) {
    if (rem <= y - x) {
      time = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(time) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
export const endV = (scene: Scene, i: number, off = 0) => {
  const v = segsOf(scene, i);
  return scene.lines[i].from + v[v.length - 1][1] + off;
};
/** Frame where voiced part k of line i starts (k < 0 counts from the end): use after a <short pause>. */
export const segAt = (scene: Scene, i: number, k: number, off = 0) => {
  const v = segsOf(scene, i);
  return scene.lines[i].from + v[k < 0 ? v.length + k : k][0] + off;
};

export const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** SVG group that fades in at a (a < 0 = always) and out at b. */
export const G: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return <g opacity={o}>{children}</g>;
};

/** A KaTeX row revealed piece by piece, each piece on its word. Layers are the full row with the other pieces phantom, so nothing shifts. */
export const EqSteps: React.FC<{ x: number; y: number; pieces: { tex: string; at: number; color?: string }[]; size?: number; end?: number; center?: boolean; o?: number }> = ({ x, y, pieces, size = 62, end, center, o = 1 }) => {
  const f = useCurrentFrame();
  const all = pieces.map((p) => p.tex).join('');
  const out = (end === undefined ? 1 - 0 : 1 - ease(f, end, 10)) * o;
  if (out < 0.01 || f < pieces[0].at - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: out }}>
      <div style={{ visibility: 'hidden' }}>
        <Tex tex={all} size={size} />
      </div>
      {pieces.map((p, k) => {
        const v = ease(f, p.at, 10);
        if (v < 0.01) return null;
        const tex = pieces.map((q, j) => (j === k ? q.tex : `\\phantom{${q.tex}}`)).join('');
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: 0, opacity: v, transform: `translateY(${(1 - v) * 12}px)` }}>
            <Tex tex={tex} size={size} color={p.color ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.22], [0.73, 0.22], [0.27, 0.5], [0.73, 0.5], [0.27, 0.78], [0.73, 0.78]],
};

/** A die face (SVG). (x, y) is the top-left corner, s the side. */
export const Die: React.FC<{ x: number; y: number; s?: number; v: number; ring?: string; o?: number; rot?: number; fill?: string; pip?: string }> = ({ x, y, s = 100, v, ring, o = 1, rot = 0, fill = '#fff', pip = C.ink }) => {
  if (o < 0.01) return null;
  return (
    <g opacity={o} transform={`rotate(${rot} ${x + s / 2} ${y + s / 2})`}>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.2} fill={fill} stroke={ring ?? '#c4cad6'} strokeWidth={ring ? Math.max(6, s * 0.07) : 3} style={{ filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.12))' }} />
      {PIPS[v].map(([px, py], k) => (
        <circle key={k} cx={x + px * s} cy={y + py * s} r={s * 0.085} fill={pip} />
      ))}
    </g>
  );
};

/** Curved arrow along a cubic bezier with an arrowhead at the end; p draws it 0..1. */
export const CurveArrow: React.FC<{ d: string; end: [number, number]; ang: number; color?: string; p?: number; w?: number; len?: number }> = ({ d, end, ang, color = C.ink, p = 1, w = 9, len = 1400 }) => {
  if (p < 0.01) return null;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {p > 0.98 && (
        <g transform={`translate(${end[0]} ${end[1]}) rotate(${ang})`}>
          <path d="M-26 -18 L0 0 L-26 18" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** Straight arrow with a head. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; o?: number; w?: number }> = ({ x1, y1, x2, y2, color = C.ink, o = 1, w = 9 }) => {
  if (o < 0.01) return null;
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <g transform={`translate(${x2} ${y2}) rotate(${a})`}>
        <path d="M-26 -18 L0 0 L-26 18" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** A turn token: "A" (Ana, green) or "B" (Ben, purple), rounded square. */
export const Token: React.FC<{ x: number; y: number; who: 'A' | 'B'; s?: number; o?: number }> = ({ x, y, who, s = 90, o = 1 }) => {
  if (o < 0.01) return null;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.22} fill={who === 'A' ? GA : BV} />
      <text x={x + s / 2} y={y + s * 0.7} textAnchor="middle" fontSize={s * 0.6} fontWeight={900} fill="#fff">
        {who}
      </text>
    </g>
  );
};

/** Red cross mark (trap rejected). */
export const XMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 70 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p < 0.01) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};
