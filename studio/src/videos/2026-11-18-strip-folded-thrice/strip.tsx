import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ERR, GRN, VIO } from './parts';
import { useCurrentFrame } from 'remotion';

export const CREAM = '#f7e2a6';
export const GREYC = '#b4bac8';
export const EDGE = '#4a4535';

// ---------- the opened strip (top view) ----------
export type Mk = { pos: number; q?: number; dir?: 'D' | 'U'; at?: number; glow?: number; glowEnd?: number; ring?: string; off?: number; fill?: string };

const Arrow: React.FC<{ up?: boolean; color?: string }> = ({ up, color = '#fff' }) => (
  <g transform={up ? 'scale(1,-1)' : undefined} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d="M0 -15 L0 15 M-12 4 L0 16 L12 4" />
  </g>
);

export const Chip: React.FC<{ cx: number; cy: number; m: Mk; w?: number; fs?: number }> = ({ cx, cy, m, w = 60, fs = 46 }) => {
  const f = useCurrentFrame();
  const qo = m.q === undefined ? 0 : ease(f, m.q, 10);
  const dp = m.dir && m.at !== undefined ? ease(f, m.at, 10) : 0;
  const g = m.glow === undefined ? 0 : ease(f, m.glow, 8) * (m.glowEnd === undefined ? 1 - ease(f, m.glow + 24, 12) : 1 - ease(f, m.glowEnd, 10));
  const col = m.fill ?? (m.dir === 'D' ? GRN : VIO);
  const sc = 1 + 0.18 * g;
  return (
    <g transform={`translate(${cx + (m.off ?? 0)} ${cy}) scale(${sc})`}>
      {qo > 0 && dp < 1 && (
        <g opacity={qo * (1 - dp)}>
          <rect x={-w / 2} y={-30} width={w} height={60} rx={15} fill="#e8ebf2" stroke="#b9bfcc" strokeWidth={3} />
          <text y={15} textAnchor="middle" fontSize={fs} fontWeight={900} fill={C.muted}>?</text>
        </g>
      )}
      {dp > 0 && (
        <g opacity={dp} transform={`scale(${0.7 + 0.3 * dp})`}>
          <rect x={-w / 2} y={-30} width={w} height={60} rx={15} fill={col} stroke={m.ring ?? 'none'} strokeWidth={m.ring ? 6 : 0} />
          <Arrow up={m.dir === 'U'} />
        </g>
      )}
      {g > 0.02 && <rect x={-w / 2 - 8} y={-38} width={w + 16} height={76} rx={20} fill="none" stroke={m.dir ? (m.dir === 'D' ? GRN : VIO) : C.ink} strokeWidth={6} opacity={g} />}
    </g>
  );
};

/** The strip seen from above, lying flat. Creases get a V notch once they have a direction. */
export const FlatStrip: React.FC<{ x0: number; yc: number; s: number; len: number; marks: Mk[]; start?: number; end?: number; T?: number; depth?: number; chipW?: number; fs?: number; ticks?: boolean; fill?: string; chipY?: number }> = ({
  x0, yc, s, len, marks, start = -10, end, T = 36, depth = 18, chipW = 60, fs = 46, ticks = true, fill = CREAM, chipY,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const hw = Math.min(20, s * 0.22);
  const d = (x: number) => {
    let v = 0;
    for (const m of marks) {
      if (!m.dir || m.at === undefined) continue;
      const cx = x0 + m.pos * s;
      const k = Math.max(0, 1 - Math.abs(x - cx) / hw);
      v += k * depth * ease(f, m.at, 12) * (m.dir === 'D' ? 1 : -1);
    }
    return v;
  };
  const xs: number[] = [x0];
  for (const m of [...marks].sort((a, b) => a.pos - b.pos)) {
    const cx = x0 + m.pos * s;
    xs.push(cx - hw, cx, cx + hw);
  }
  xs.push(x0 + len * s);
  const top = xs.map((x) => `${x},${yc - T / 2 + d(x)}`);
  const bot = [...xs].reverse().map((x) => `${x},${yc + T / 2 + d(x)}`);
  const cy = chipY ?? yc - T / 2 - 58;
  return (
    <g opacity={o}>
      <polygon points={[...top, ...bot].join(' ')} fill={fill} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
      {ticks &&
        marks.map((m, i) => (
          <line key={i} x1={x0 + m.pos * s} x2={x0 + m.pos * s} y1={yc - T / 2 - 22} y2={yc + T / 2 + 30} stroke={C.muted} strokeWidth={3.5} strokeDasharray="8 7" opacity={m.q === undefined && !m.dir ? 0 : 1} />
        ))}
      {marks.map((m, i) => (
        <Chip key={i} cx={x0 + m.pos * s} cy={cy} m={m} w={chipW} fs={fs} />
      ))}
    </g>
  );
};

// ---------- side view of the stack ----------
export const stackAfter = (n: number, init: boolean[] = [false]) => {
  let st = init;
  for (let i = 0; i < n; i++) st = [...st, ...[...st].reverse().map((b) => !b)];
  return st;
};

export type Hi = { layer: number; color: string; o: number; part?: 'l' | 'r' };

/** Edge-on stack. `k` folds are done; fold k+1 is `th` (0..1) of the way over (right half lifts up and lands on the left half). */
export const SideView: React.FC<{ x0: number; yb: number; s: number; L0: number; k: number; th: number; init?: boolean[]; pitch?: number; hi?: Hi[]; opacity?: number; fold?: { o: number }; thick?: number }> = ({
  x0, yb, s, L0, k, th, init = [false], pitch = 26, hi = [], opacity = 1, fold, thick = 10,
}) => {
  const st = stackAfter(k, init);
  const n = st.length;
  const L = L0 / 2 ** k;
  const px = x0 + (L / 2) * s;
  const yTop = yb - pitch * (n - 1);
  const py = yTop - 12;
  const ang = th * Math.PI;
  const rot = (x: number, y: number) => {
    const dx = x - px;
    const dy = py - y;
    return [px + dx * Math.cos(ang) - dy * Math.sin(ang), py - (dx * Math.sin(ang) + dy * Math.cos(ang))];
  };
  const seg = (A: number[], B: number[], nrm: number[], flip: boolean, key: string) => {
    const cs = flip ? -1 : 1;
    const o = thick * 0.55;
    const l = (c: number, col: string) => <line key={`${key}${col}`} x1={A[0] + nrm[0] * o * c} y1={A[1] + nrm[1] * o * c} x2={B[0] + nrm[0] * o * c} y2={B[1] + nrm[1] * o * c} stroke={col} strokeWidth={thick} strokeLinecap="butt" />;
    return [l(cs, CREAM), l(-cs, GREYC)];
  };
  const out: React.ReactNode[] = [];
  st.forEach((fl, j) => {
    const y = yb - pitch * j;
    const h = hi.find((q) => q.layer === j);
    if (h) {
      const A = [x0, y];
      const B = [px, y];
      if (h.part !== 'r') out.push(<line key={`hl${j}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={h.color} strokeWidth={thick + 20} strokeLinecap="round" opacity={0.4 * h.o} />);
      const R1 = rot(px, y);
      const R2 = rot(px + (L / 2) * s, y);
      if (h.part !== 'l') out.push(<line key={`hr${j}`} x1={R1[0]} y1={R1[1]} x2={R2[0]} y2={R2[1]} stroke={h.color} strokeWidth={thick + 20} strokeLinecap="round" opacity={0.4 * h.o} />);
    }
    out.push(...seg([x0, y], [px, y], [0, -1], fl, `l${j}`));
    const R1 = rot(px, y);
    const R2 = rot(px + (L / 2) * s, y);
    out.push(...seg(R1, R2, [-Math.sin(ang), -Math.cos(ang)], fl, `r${j}`));
    if (th > 0.02) out.push(<line key={`h${j}`} x1={px} y1={y} x2={R1[0]} y2={R1[1]} stroke={EDGE} strokeWidth={5} strokeLinecap="round" />);
  });
  return (
    <g opacity={opacity}>
      {fold && <line x1={px} x2={px} y1={yTop - 36 - (L / 2) * s * 0.12} y2={yb + 36} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" opacity={fold.o} />}
      {out}
    </g>
  );
};

/** Schedule of a fold animation: `steps` run in order; each is fold number `k` going th 0->1 (or 1->0 with rev). */
export type Step = { k: number; a: number; d: number; rev?: boolean };
export const foldAt = (f: number, steps: Step[]) => {
  let r = { k: steps[0].k, th: steps[0].rev ? 1 : 0 };
  for (const st of steps) {
    if (f >= st.a) {
      const e = ease(f, st.a, st.d);
      r = { k: st.k, th: st.rev ? 1 - e : e };
    }
  }
  return r;
};

/** A bracket over a span of x with a label. */
export const Bracket: React.FC<{ x1: number; x2: number; y: number; label?: string; start: number; end?: number; color?: string; size?: number; down?: boolean }> = ({ x1, x2, y, label, start, end, color = C.ink, size = 42, down }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const sg = down ? -1 : 1;
  return (
    <g opacity={o}>
      <path d={`M${x1} ${y + 16 * sg} L${x1} ${y} L${x2} ${y} L${x2} ${y + 16 * sg}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {label && (
        <text x={(x1 + x2) / 2} y={down ? y + 52 : y - 16} textAnchor="middle" fontSize={size} fontWeight={800} fill={color}>
          {label}
        </text>
      )}
    </g>
  );
};

/** A row of arrow chips (e.g. down, down, up) at x, y. */
export const ArrowRow: React.FC<{ x: number; y: number; dirs: ('D' | 'U')[]; at: (i: number) => number; gap?: number; end?: number; ring?: string[] }> = ({ x, y, dirs, at, gap = 76, end, ring }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <g opacity={o}>
      {dirs.map((d, i) => (
        <Chip key={i} cx={x + i * gap} cy={y} m={{ pos: 0, dir: d, at: at(i), ring: ring?.[i] }} />
      ))}
    </g>
  );
};

export { ERR, GRN, VIO, range, Stage };
