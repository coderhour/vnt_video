import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-cube-on-cube-no-paint';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const VIO = C.violet;
export const GRN = C.primary;
export const RED = C.red;
export const PAINT = 'rgba(123,97,255,0.55)';
export const BURIED = '#c9ceda';

// ---------------------------------------------------------------- isometric solid (x right-down, y left-down, z up)
type Pt = [number, number, number];
const proj = (p: Pt, u: number, ox: number, oy: number): string => `${ox + (p[0] - p[1]) * 0.866 * u},${oy + (p[0] + p[1]) * 0.5 * u - p[2] * u}`;

type Paint = number | [number, number, number]; // top, right, left
const pa = (p: Paint): [number, number, number] => (typeof p === 'number' ? [p, p, p] : p);

/** The three visible faces of a box of unit cubes (unit lines drawn), bareTop cells of the top face never take paint. */
export const BoxFaces: React.FC<{
  u: number; ox: number; oy: number; x0: number; y0: number; z0: number; sx: number; sy: number; sz: number;
  fill?: string; paint?: Paint; glow?: number; bareTop?: (i: number, j: number) => boolean; o?: number;
}> = ({ u, ox, oy, x0, y0, z0, sx, sy, sz, fill = '#fff', paint = 0, glow = 0, bareTop, o = 1 }) => {
  const [pt, pr, pl] = pa(paint);
  const faces: { key: string; pts: Pt[]; pv: number; dark: number; bare?: boolean }[] = [];
  for (let i = 0; i < sx; i++) for (let k = 0; k < sz; k++) {
    const x = x0 + i, z = z0 + k, Y = y0 + sy;
    faces.push({ key: `l${i}-${k}`, pts: [[x, Y, z], [x + 1, Y, z], [x + 1, Y, z + 1], [x, Y, z + 1]], pv: pl, dark: 0.1 });
  }
  for (let j = 0; j < sy; j++) for (let k = 0; k < sz; k++) {
    const y = y0 + j, z = z0 + k, X = x0 + sx;
    faces.push({ key: `r${j}-${k}`, pts: [[X, y, z], [X, y + 1, z], [X, y + 1, z + 1], [X, y, z + 1]], pv: pr, dark: 0.05 });
  }
  for (let i = 0; i < sx; i++) for (let j = 0; j < sy; j++) {
    const bare = bareTop?.(i, j) ?? false;
    const x = x0 + i, y = y0 + j, h = z0 + sz;
    faces.push({ key: `t${i}-${j}`, pts: [[x, y, h], [x + 1, y, h], [x + 1, y + 1, h], [x, y + 1, h]], pv: bare ? 0 : pt, dark: 0, bare });
  }
  return (
    <g opacity={o}>
      {faces.map((f) => {
        const pts = f.pts.map((p) => proj(p, u, ox, oy)).join(' ');
        return (
          <g key={f.key}>
            <polygon points={pts} fill={fill} stroke="#9aa3bd" strokeWidth={2} strokeLinejoin="round" />
            {f.dark > 0 && <polygon points={pts} fill={`rgba(0,0,0,${f.dark})`} />}
            {!f.bare && (f.pv > 0 || glow > 0) && <polygon points={pts} fill={`rgba(123,97,255,${Math.min(0.9, f.pv * 0.55 + glow * 0.15)})`} />}
          </g>
        );
      })}
    </g>
  );
};

/** The table: a flat slab under a cube of side n. */
export const Table: React.FC<{ n: number; u: number; ox: number; oy: number; o?: number }> = ({ n, u, ox, oy, o = 1 }) => {
  const a = -0.7, b = n + 0.7;
  const top: Pt[] = [[a, a, 0], [b, a, 0], [b, b, 0], [a, b, 0]];
  const dn: Pt[] = top.map((p) => [p[0], p[1], p[2] - 0.35]);
  const side = (p: Pt[], q: Pt[]) => [p[1], p[2], q[2], q[1]].map((r) => proj(r, u, ox, oy)).join(' ');
  return (
    <g opacity={o}>
      <polygon points={side(top, dn).replace(/^/, '')} fill="#d9c9a8" />
      <polygon points={[top[3], top[2], dn[2], dn[3]].map((r) => proj(r, u, ox, oy)).join(' ')} fill="#cdbb95" />
      <polygon points={top.map((r) => proj(r, u, ox, oy)).join(' ')} fill="#ecdfc4" stroke="#cdbb95" strokeWidth={2} />
    </g>
  );
};

/** A small cube (m) centered on the top of a big cube (n). lift = how many units the small one floats above. */
export const Solid: React.FC<{
  n: number; m: number; u: number; ox: number; oy: number; lift?: number; paint?: Paint; glow?: number; table?: number; smallO?: number;
}> = ({ n, m, u, ox, oy, lift = 0, paint = 0, glow = 0, table = 1, smallO = 1 }) => {
  const off = (n - m) / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {table > 0 && <Table n={n} u={u} ox={ox} oy={oy} o={table} />}
      <BoxFaces u={u} ox={ox} oy={oy} x0={0} y0={0} z0={0} sx={n} sy={n} sz={n} paint={paint} glow={glow}
        bareTop={(i, j) => i >= off && i < off + m && j >= off && j < off + m} />
      {m > 0 && <BoxFaces u={u} ox={ox} oy={oy} x0={off} y0={off} z0={n + lift} sx={m} sy={m} sz={m} paint={paint} glow={glow} o={smallO} />}
    </svg>
  );
};

// ---------------------------------------------------------------- top-down layer grid
export type CellStyle = { fill?: string; stroke?: string; sw?: number; o?: number; dx?: number; dy?: number };
export const Grid: React.FC<{ n: number; cell: number; x: number; y: number; style: (i: number, j: number) => CellStyle; o?: number }> = ({ n, cell, x, y, style, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
    {Array.from({ length: n * n }, (_, k) => {
      const i = k % n, j = Math.floor(k / n);
      const s = style(i, j);
      return (
        <rect key={k} x={x + i * cell + (s.dx ?? 0) + 3} y={y + j * cell + (s.dy ?? 0) + 3} width={cell - 6} height={cell - 6} rx={10}
          fill={s.fill ?? '#fff'} stroke={s.stroke ?? '#9aa3bd'} strokeWidth={s.sw ?? 3} opacity={s.o ?? 1} />
      );
    })}
  </svg>
);
export const isRing = (n: number, i: number, j: number) => i === 0 || j === 0 || i === n - 1 || j === n - 1;

// ---------------------------------------------------------------- small helpers
export const Lab: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = C.ink, size = 44, w = 600, align = 'left', weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string }> = ({ x, y, start, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};

/** Running tally of clean cubes per layer. rows: [label, value, start frame]. */
export const Tally: React.FC<{ x: number; y: number; rows: [string, number, number][] }> = ({ x, y, rows }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Lab x={x} y={y} start={rows[0][2]} size={40} color={C.muted} w={520}>Clean cubes so far</Lab>
      {rows.map(([l, v, t], i) => {
        const o = ease(f, t, 10);
        return (
          <div key={l} style={{ position: 'absolute', left: x, top: y + 66 + i * 76, width: 520, display: 'flex', alignItems: 'center', gap: 20, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, fontSize: 44, fontWeight: 800 }}>
            <div style={{ width: 320 }}>{l}</div>
            <div style={{ background: v > 0 ? GRN : C.muted, color: '#fff', borderRadius: 999, minWidth: 70, textAlign: 'center', padding: '0 20px', fontSize: 48, fontWeight: 900 }}>{v}</div>
          </div>
        );
      })}
    </>
  );
};

/** The question text card. hlA / hlB = frames at which the two key phrases highlight. */
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; text: 'main' | 'variant'; hlA?: number; hlB?: number; o?: number }> = ({ x, y, w, size, text, hlA = NEVER, hlB = NEVER, o = 1 }) => {
  const f = useCurrentFrame();
  const Hl = ({ on, children }: { on: number; children: React.ReactNode }) => {
    const p = ease(f, on, 18);
    return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      {text === 'main' ? (
        <>A 2 × 2 × 2 cube is set on the center of the top of a 4 × 4 × 4 cube, as shown. The solid sits on a table, and <Hl on={hlA}>every outside face except the bottom is painted</Hl>. Then it is taken apart into 72 unit cubes. How many of the unit cubes <Hl on={hlB}>have no paint</Hl>?</>
      ) : (
        <>A 3 × 3 × 3 cube sits on the center of a 5 × 5 × 5 cube. <Hl on={hlA}>Every outside face except the bottom is painted</Hl>, and then it is all taken apart. How many unit cubes <Hl on={hlB}>have no paint</Hl>?</>
      )}
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show?: (i: number) => number }> = ({ x, y, size = 52, show = () => -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {[4, 8, 12, 16, 24].map((c, i) => {
        const o = ease(f, show(i), 10);
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
