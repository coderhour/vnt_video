import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-cube-skew-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- projection (one formula everywhere) ----------

type V3 = [number, number, number];
type View = { yaw: number; pitch: number; s: number; cx: number; cy: number; c: V3 };
const rad = (d: number) => (d * Math.PI) / 180;
const proj = (p: V3, v: View): Pt => {
  const x = p[0] - v.c[0], y = p[1] - v.c[1], z = p[2] - v.c[2];
  const X = Math.cos(rad(v.yaw)) * x + Math.sin(rad(v.yaw)) * y;
  const Y1 = -Math.sin(rad(v.yaw)) * x + Math.cos(rad(v.yaw)) * y;
  return [v.cx + v.s * X, v.cy - v.s * (Math.cos(rad(v.pitch)) * z + Math.sin(rad(v.pitch)) * Y1)];
};

type Shape = {
  pts: Record<string, V3>;
  v: View;
  edges: string[];
  hidden: Set<string>;
  diag: string[]; // every non-edge segment
  names?: Record<string, string>;
  kind: (id: string) => number; // 0 edge, 1 face diagonal, 2 space diagonal
};

const CUBE_V: View = { yaw: 38, pitch: 20, s: 360, cx: 470, cy: 500, c: [0.5, 0.5, 0.5] };
const CUBE_PTS: Record<string, V3> = {
  A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1],
};
const EDGES = ['AB', 'BC', 'CD', 'AD', 'EF', 'FG', 'GH', 'EH', 'AE', 'BF', 'CG', 'DH'];
const FACED = ['AC', 'BD', 'EG', 'FH', 'AF', 'BE', 'DG', 'CH', 'AH', 'DE', 'BG', 'CF'];
const SPACED = ['AG', 'BH', 'CE', 'DF'];
const CUBE: Shape = {
  pts: CUBE_PTS, v: CUBE_V, edges: EDGES, hidden: new Set(['AD', 'CD', 'DH']), diag: [...FACED, ...SPACED],
  kind: (id) => {
    const a = CUBE_PTS[id[0]], b = CUBE_PTS[id[1]];
    return a.filter((x, i) => x !== b[i]).length - 1;
  },
};

const PRISM_V: View = { yaw: 22, pitch: 25, s: 360, cx: 470, cy: 500, c: [0.5, 0.29, 0.55] };
const PRISM_PTS: Record<string, V3> = {
  P: [0, 0, 0], Q: [1, 0, 0], R: [0.5, 0.87, 0], S: [0, 0, 1.1], T: [1, 0, 1.1], U: [0.5, 0.87, 1.1],
};
const PEDGES = ['PQ', 'QR', 'PR', 'ST', 'TU', 'SU', 'PS', 'QT', 'RU'];
const PDIAG = ['PT', 'QS', 'QU', 'RT', 'PU', 'RS'];
const PRISM: Shape = {
  pts: PRISM_PTS, v: PRISM_V, edges: PEDGES, hidden: new Set(['PR', 'QR', 'RU']), diag: PDIAG,
  names: { S: 'P′', T: 'Q′', U: 'R′' },
  kind: (id) => (PDIAG.includes(id) ? 1 : 0),
};

const KIND_C = [C.ink, C.violet, C.amber];
const GREEN = '#0cc281';
const PURPLE = '#7b61ff';
const AMBER = '#f59e0b';
const PANEL = 1010;
const BOX = { x0: 40, x1: 960, y0: 120, y1: 790 };

type SegOpt = { c?: string; w?: number; o?: number; p?: number };
type SegSpec = SegOpt & { id: string };
type DotSpec = { k: string | Pt; c?: string; r?: number; o?: number; ring?: boolean };
const stepIdx = (f: number, n: number, t: (i: number) => number) => { let c = 0; for (let i = 1; i < n; i++) if (f >= t(i)) c = i; return c; };
type FaceSpec = { k: string; c: string; o: number };

const lp = (f: number, scene: Scene, i: number, a: number, b: number) => interpolate(f, [at(scene, i, a), at(scene, i, b)], [0, 1], clamp);
const mid = (a: Pt, b: Pt, t = 0.5): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const meanPt = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

const lineT = (a: Pt, b: Pt, box = BOX): [number, number] => {
  let t0 = -1e9, t1 = 1e9;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const clip = (p: number, q: number) => {
    if (Math.abs(p) < 1e-9) { if (q < 0) { t0 = 1; t1 = 0; } return; }
    const r = q / p;
    if (p < 0) { if (r > t0) t0 = r; } else if (r < t1) t1 = r;
  };
  clip(-dx, a[0] - box.x0); clip(dx, box.x1 - a[0]); clip(-dy, a[1] - box.y0); clip(dy, box.y1 - a[1]);
  return [t0, t1];
};
const cross2 = (a1: Pt, b1: Pt, a2: Pt, b2: Pt): Pt | null => {
  const d1x = b1[0] - a1[0], d1y = b1[1] - a1[1], d2x = b2[0] - a2[0], d2y = b2[1] - a2[1];
  const den = d1x * d2y - d1y * d2x;
  if (Math.abs(den) < 1e-6) return null;
  const t = ((a2[0] - a1[0]) * d2y - (a2[1] - a1[1]) * d2x) / den;
  return [a1[0] + t * d1x, a1[1] + t * d1y];
};
const inBox = (p: Pt, box = BOX) => p[0] >= box.x0 && p[0] <= box.x1 && p[1] >= box.y0 && p[1] <= box.y1;

type Ext = { a: Pt; b: Pt; c: string; w: number };
/** Two stretched lines. `far` is drawn first; if their on-screen crossing is inside the stage the near line gets a bg halo (a gap in the far one). Never a dot. */
const ExtPair: React.FC<{ far: Ext; near: Ext; p: number; arrows?: number; box?: typeof BOX }> = ({ far, near, p, arrows = 0, box = BOX }) => {
  const one = (e: Ext, k: string) => {
    const [t0, t1] = lineT(e.a, e.b, box);
    const ta = 0 + t0 * p, tb = 1 + (t1 - 1) * p;
    const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1];
    const q = (t: number): Pt => [e.a[0] + dx * t, e.a[1] + dy * t];
    const s = q(ta), t = q(tb);
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const head = (pt: Pt, sgn: number) => {
      const bx = pt[0] - sgn * ux * 40, by = pt[1] - sgn * uy * 40;
      return `M ${pt[0] - sgn * ux * 2} ${pt[1] - sgn * uy * 2} L ${bx - uy * 22} ${by + ux * 22} L ${bx + uy * 22} ${by - ux * 22} Z`;
    };
    return (
      <g key={k}>
        <line x1={s[0]} y1={s[1]} x2={t[0]} y2={t[1]} stroke={e.c} strokeWidth={e.w} strokeLinecap="round" />
        {arrows > 0 && p > 0.95 && (
          <g opacity={arrows} fill={e.c}>
            <path d={head(t, 1)} />
            <path d={head(s, -1)} />
          </g>
        )}
      </g>
    );
  };
  const x = cross2(far.a, far.b, near.a, near.b);
  const halo = x !== null && inBox(x, box);
  const [n0, n1] = lineT(near.a, near.b, box);
  return (
    <>
      {one(far, 'far')}
      {halo && (
        <line x1={near.a[0] + (near.b[0] - near.a[0]) * n0 * p} y1={near.a[1] + (near.b[1] - near.a[1]) * n0 * p} x2={near.a[0] + (near.b[0] - near.a[0]) * (1 + (n1 - 1) * p)} y2={near.a[1] + (near.b[1] - near.a[1]) * (1 + (n1 - 1) * p)} stroke={C.bg} strokeWidth={near.w + 22} />
      )}
      {one(near, 'near')}
    </>
  );
};

const Solid: React.FC<{
  sh: Shape; v?: View; draw?: number; base?: number; web?: number; segs?: SegSpec[]; dots?: DotSpec[]; faces?: FaceSpec[];
  labels?: (k: string) => number; corners?: number; children?: React.ReactNode;
}> = ({ sh, v, draw = 1, base = 0.6, web = 0, segs = [], dots = [], faces = [], labels, corners, children }) => {
  const vv = v ?? sh.v;
  const P = (k: string): Pt => proj(sh.pts[k], vv);
  const ctr = proj(sh.v.c, vv);
  const cOn = corners ?? draw;
  return (
    <>
      {faces.map((fc) => fc.o > 0 && <polygon key={fc.k} points={fc.k.split('').map((k) => P(k).join(',')).join(' ')} fill={fc.c} opacity={fc.o} />)}
      {web > 0 && sh.diag.map((id) => <line key={id} x1={P(id[0])[0]} y1={P(id[0])[1]} x2={P(id[1])[0]} y2={P(id[1])[1]} stroke={KIND_C[sh.kind(id)]} strokeWidth={2.5} opacity={web} />)}
      {sh.edges.map((e) => {
        const a = P(e[0]), b = P(e[1]);
        const hid = sh.hidden.has(e);
        return <line key={e} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={base * draw} pathLength={1} strokeDasharray={hid ? '0.035 0.03' : 1} strokeDashoffset={hid ? 0 : 1 - draw} />;
      })}
      {segs.map((s) => {
        const p = s.p ?? 1;
        if (p <= 0.001 || (s.o ?? 1) <= 0) return null;
        const a = P(s.id[0]), b = P(s.id[1]);
        return <line key={s.id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={s.c ?? KIND_C[sh.kind(s.id)]} strokeWidth={s.w ?? 8} strokeLinecap="round" opacity={s.o ?? 1} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
      {Object.keys(sh.pts).map((k) => {
        const p = P(k);
        const o = cOn;
        return o > 0 ? <circle key={k} cx={p[0]} cy={p[1]} r={9} fill="#fff" stroke={C.ink} strokeWidth={3.5} opacity={o} /> : null;
      })}
      {dots.map((d, i) => {
        const p = typeof d.k === 'string' ? P(d.k) : d.k;
        return (d.o ?? 1) > 0 ? <circle key={i} cx={p[0]} cy={p[1]} r={d.r ?? 15} fill={d.c ?? C.red} stroke={d.ring ? C.ink : '#fff'} strokeWidth={4} opacity={d.o ?? 1} /> : null;
      })}
      {labels && Object.keys(sh.pts).map((k) => {
        const o = labels(k);
        if (o <= 0) return null;
        const p = P(k);
        const dx = p[0] - ctr[0], dy = p[1] - ctr[1];
        const L = Math.hypot(dx, dy) || 1;
        return <text key={k} x={p[0] + (dx / L) * 40} y={p[1] + (dy / L) * 40 + 2} opacity={o} fill="#555" fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>{sh.names?.[k] ?? k}</text>;
      })}
      {children}
    </>
  );
};

const faceCentre = (sh: Shape, key: string): Pt => meanPt(key.split('').map((k) => proj(sh.pts[k], sh.v)));
const FACES: [string, string[]][] = [
  ['ABFE', ['AF', 'BE']], ['DCGH', ['DG', 'CH']], ['ADHE', ['AH', 'DE']], ['BCGF', ['BG', 'CF']], ['ABCD', ['AC', 'BD']], ['EFGH', ['EG', 'FH']],
];
const SHEETS = ['ABGH', 'CDEF', 'ADGF', 'BCHE', 'AEGC', 'BFHD'];
// the quad outline order of each sheet (so the polygon is not self-crossing)
const SHEET_POLY: Record<string, string> = { ABGH: 'ABGH', CDEF: 'CDEF', ADGF: 'ADGF', BCHE: 'BCHE', AEGC: 'AEGC', BFHD: 'BFHD' };
const CENTRE = (): Pt => proj([0.5, 0.5, 0.5], CUBE_V);
const labelsAll = (f: number, start: number) => () => ease(f, start, 10);

// ---------- panel pieces ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 58, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; color: string; start: number; size?: number; w?: number; children: React.ReactNode; fg?: string }> = ({ x, y, color, start, size = 44, w, children, fg = '#fff' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: fg, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, start) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; border?: string; children: React.ReactNode }> = ({ x, y, w, h, start, border, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, padding: '18px 28px', boxShadow: '0 8px 24px rgba(30,40,80,0.09)', border: border ? `6px solid ${border}` : undefined, ...fadeUp(f, start) }}>{children}</div>
  );
};

const CHOICES = [['A', '24'], ['B', '174'], ['C', '180'], ['D', '186'], ['E', '210']];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CHOICES.map(([l, v], i) => (
        <div key={l} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 8, background: C.card, borderRadius: 20, padding: '10px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-flex', width: 46, height: 46, borderRadius: '50%', alignItems: 'center', justifyContent: 'center', background: C.violet, color: '#fff', fontSize: 30, fontWeight: 900 }}>{l}</span>
          <span style={{ fontSize: 46, fontWeight: 900 }}>{v}</span>
        </div>
      ))}
    </div>
  );
};

const HiText: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft},${C.primarySoft})`, backgroundSize: `${on * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>
);

const Counter: React.FC<{ x: number; y: number; n: number; label?: string; start: number }> = ({ x, y, n, label, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, start) }}>
      <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900 }}>×{n}</span>
      {label && <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>{label}</span>}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const yaw = 30 + 8 * interpolate(f, [0, scene.frames - 4], [0, 1], clamp);
  const v = { ...CUBE_V, yaw };
  const P = (k: string) => proj(CUBE_PTS[k], v);
  const p = 0.6 * lp(f, scene, 0, 0.2, 0.95) + 0.4 * lp(f, scene, 1, 0, 0.6);
  const th = ease(f, at(scene, 0, 0.05), 12);
  const w = 5 + 8 * th;
  const gapOn = ease(f, at(scene, 1, 0.3), 12);
  const gm = mid(P('A'), P('E'));
  return (
    <>
      <Stage>
        <Solid sh={CUBE} v={v} draw={ease(f, 2, 20)} base={0.5} corners={ease(f, 2, 20) * 0.7}>
          <ExtPair far={{ a: P('E'), b: P('H'), c: PURPLE, w }} near={{ a: P('A'), b: P('B'), c: GREEN, w }} p={p * th} arrows={ease(f, at(scene, 1, 0.45), 10)} />
          <line x1={P('A')[0]} y1={P('A')[1] - 12} x2={P('E')[0]} y2={P('E')[1] + 12} stroke={C.muted} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" opacity={gapOn} />
          <text x={gm[0] - 62} y={gm[1]} opacity={gapOn} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>gap</text>
        </Solid>
      </Stage>
      <Chip x={PANEL} y={420} color={C.red} start={at(scene, 1, 0.35)} size={56}>never meet · not parallel</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number) => lp(f, scene, 1, 0.05 + i * 0.28, 0.3 + i * 0.28);
  const rows: [string, string, string, number][] = [['12', 'edges', C.ink, 0], ['12', 'face diagonals', C.violet, 1], ['4', 'space diagonals', AMBER, 2]];
  const segs: SegSpec[] = [
    ...EDGES.map((id, i) => ({ id, c: C.ink, w: 7, p: interpolate(g(0), [i / 12, (i + 1.6) / 12], [0, 1], clamp) })),
    ...FACED.map((id, i) => ({ id, c: PURPLE, w: 5, p: interpolate(g(1), [i / 12, (i + 1.6) / 12], [0, 1], clamp) })),
    ...SPACED.map((id, i) => ({ id, c: AMBER, w: 5, p: interpolate(g(2), [i / 4, (i + 1.5) / 4], [0, 1], clamp) })),
  ];
  const popAt = (k: string) => ease(f, at(scene, 0, 0.1 + 'ABCDEFGH'.indexOf(k) * 0.09), 6);
  return (
    <>
      <Stage>
        <Solid sh={CUBE} draw={1} base={0.35} corners={0} segs={segs} dots={'ABCDEFGH'.split('').map((k) => ({ k, c: '#fff', r: 11 * popAt(k), o: popAt(k), ring: true }))} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 110, width: 880, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={fadeUp(f, 4)}>8 corners</span>
        <span style={{ opacity: ease(f, at(scene, 1, 0.5), 10), color: C.violet }}> → 28 segments</span>
      </div>
      {rows.map(([n, t, c, i]) => (
        <div key={t} style={{ position: 'absolute', left: PANEL, top: 215 + i * 85, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, at(scene, 1, 0.05 + i * 0.28), 10) }}>
          <span style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 50, fontWeight: 900, minWidth: 72, textAlign: 'center' }}>{n}</span>
          <span style={{ fontSize: 48, fontWeight: 800 }}>{t}</span>
        </div>
      ))}
      <div style={{ position: 'absolute', left: PANEL, top: 500, width: 880, fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 12) }}>
        How many pairs of lines are <HiText on={ease(f, at(scene, 2, 0.45), 16)}>skew</HiText>?
      </div>
      <ChoiceRow x={PANEL} y={680} start={(i) => 20 + i * 4} />
    </>
  );
};

const AB_EH = (v: View = CUBE_V) => ({
  far: { a: proj(CUBE_PTS.E, v), b: proj(CUBE_PTS.H, v), c: PURPLE, w: 13 },
  near: { a: proj(CUBE_PTS.A, v), b: proj(CUBE_PTS.B, v), c: GREEN, w: 13 },
});

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { far, near } = AB_EH();
  const ext = lp(f, scene, 1, 0.15, 0.7);
  return (
    <>
      <Stage>
        <Solid sh={CUBE} base={0.5} web={0.28}>
          <ExtPair far={far} near={near} p={ext} arrows={ease(f, at(scene, 1, 0.7), 10)} />
        </Solid>
      </Stage>
      <Chip x={PANEL} y={150} color={C.violet} start={at(scene, 0, 0.35)} size={56}>not parallel</Chip>
      <Chip x={PANEL} y={270} color={C.violet} start={at(scene, 0, 0.7)} size={56}>never meet</Chip>
      <Text x={PANEL} y={430} w={880} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.8))}>both must be true</Text>
      <Chip x={PANEL} y={560} color={C.amber} start={at(scene, 1, 0.8)} size={64}>skew?</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.5} web={0.28} /></Stage>
      <Text x={PANEL} y={105} w={880} size={46} weight={800} style={fadeUp(f, 6)}>How many pairs of lines are skew?</Text>
      <Countdown scene={scene} seconds={5} x={1400} y={500} tick={TICK} />
      <ChoiceRow x={PANEL} y={770} start={(i) => 8 + i * 3} />
    </>
  );
};

const IconCard: React.FC<{ x: number; y: number; label: string; start: number; children: React.ReactNode }> = ({ x, y, label, start, children }) => (
  <Card x={x} y={y} w={270} h={270} start={start}>
    <svg viewBox="0 0 214 160" style={{ width: 214, height: 160 }}>{children}</svg>
    <div style={{ textAlign: 'center', fontSize: 46, fontWeight: 900, marginTop: 6 }}>{label}</div>
  </Card>
);

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.5} web={0.28} /></Stage>
      <Chip x={PANEL} y={115} color={C.violet} start={at(scene, 0, 0.3)} size={40} w={840}>count what is NOT skew, then subtract</Chip>
      <IconCard x={PANEL} y={250} label="parallel" start={at(scene, 1, 0.3)}>
        <line x1="20" y1="40" x2="190" y2="40" stroke={GREEN} strokeWidth="9" strokeLinecap="round" />
        <line x1="20" y1="110" x2="190" y2="110" stroke={GREEN} strokeWidth="9" strokeLinecap="round" />
      </IconCard>
      <IconCard x={PANEL + 295} y={250} label="meet" start={at(scene, 1, 0.55)}>
        <line x1="25" y1="130" x2="190" y2="30" stroke={PURPLE} strokeWidth="9" strokeLinecap="round" />
        <line x1="25" y1="30" x2="190" y2="130" stroke={AMBER} strokeWidth="9" strokeLinecap="round" />
        <circle cx="107" cy="80" r="14" fill={C.red} stroke="#fff" strokeWidth="4" />
      </IconCard>
      <IconCard x={PANEL + 590} y={250} label="skew" start={at(scene, 1, 0.8)}>
        <line x1="25" y1="30" x2="190" y2="130" stroke={AMBER} strokeWidth="9" strokeLinecap="round" />
        <line x1="25" y1="130" x2="190" y2="30" stroke="#fff" strokeWidth="26" />
        <line x1="25" y1="130" x2="190" y2="30" stroke={PURPLE} strokeWidth="9" strokeLinecap="round" />
      </IconCard>
      <Eq y={600} start={at(scene, 2, 0.45)} tex={'\\dfrac{28 \\times 27}{2} = 378'} size={64} />
      {void f}
    </>
  );
};

const Sol1Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = proj(CUBE_PTS.A, CUBE_V);
  const l1 = at(scene, 1, 0.1);
  const sevenSegs: SegSpec[] = ['AB', 'AD', 'AE', 'AC', 'AF', 'AH', 'AG'].map((id, i) => ({ id, w: 9, p: ease(f, l1 + i * 7, 12) * fadeTo(f, at(scene, 3, 0), 0, 10) }));
  const stepT = (i: number) => at(scene, 3, 0.04 + i * 0.1);
  const cornerList = 'ABCDEFGH'.split('');
  const cur = stepIdx(f, 8, stepT);
  const stepping = f >= stepT(0) && f < at(scene, 4, 0);
  const l4 = at(scene, 4, 0);
  const sharedOn = ease(f, l4 + 6, 12);
  const glow = (k: string, o: number, r: number): DotSpec => ({ k, c: AMBER, r, o });
  const dots: DotSpec[] = [];
  if (f < at(scene, 3, 0)) dots.push(glow('A', ease(f, at(scene, 0, 0.05), 10), 20 + 3 * Math.sin(f / 5)));
  if (f >= at(scene, 0, 0.5) && f < l1 + 60) dots.push({ k: 'A', c: C.red, r: 15 });
  if (stepping) cornerList.forEach((k, i) => { if (i < cur) dots.push(glow(k, 0.28, 17)); else if (i === cur) dots.push(glow(k, 1, 21)); });
  const l0ab = ease(f, at(scene, 0, 0.35), 12) * fadeTo(f, l1 - 2, 0, 6);
  const segs: SegSpec[] = [...sevenSegs, { id: 'AB', c: GREEN, w: 11, o: l0ab }, { id: 'AD', c: PURPLE, w: 11, o: l0ab }];
  if (f >= l4) segs.push({ id: 'AB', c: GREEN, w: 12, o: ease(f, l4, 10) });
  const dots2 = f >= l4 ? [{ k: 'A', c: C.red, r: 16 } as DotSpec, { k: 'B', c: C.red, r: 16, o: sharedOn }] : dots;
  const lbl = labelsAll(f, 4);
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.5} web={0.15} segs={segs} dots={dots2} labels={lbl} /></Stage>
      <Eq y={115} start={0} tex={'\\dfrac{28 \\times 27}{2} = 378'} size={52} opacity={0.55} />
      <Chip x={PANEL} y={290} color={C.violet} start={at(scene, 1, 0.55)} size={50}>3 + 3 + 1 = 7</Chip>
      <Eq y={395} start={at(scene, 2, 0.45)} tex={'\\dfrac{7 \\times 6}{2} = 21'} size={60} />
      {stepping && <Counter x={PANEL} y={580} n={cur + 1} label="corners" start={stepT(0)} />}
      <Eq y={580} start={at(scene, 3, 0.7)} tex={'8 \\times 21 = 168'} size={62} x={PANEL + 330} />
      <Card x={PANEL} y={680} w={860} start={l4 + 8} border={C.red}>
        <div style={{ fontSize: 44, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>✗ same 2 corners = same segment</div>
      </Card>
      {void A}
    </>
  );
};

const DIRS: [string[], string, string][] = [
  [['AB', 'CD', 'EF', 'GH'], GREEN, 'across'],
  [['AD', 'BC', 'EH', 'FG'], PURPLE, 'back'],
  [['AE', 'BF', 'CG', 'DH'], AMBER, 'up'],
];

const Sol1Par: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = CUBE_V;
  const dirOn = (i: number) => ease(f, at(scene, 0, 0.1 + i * 0.28), 12);
  const l2 = at(scene, 2, 0);
  const edgeFade = fadeTo(f, l2, 0, 10);
  const segs: SegSpec[] = DIRS.flatMap(([ids, c], gi) => ids.map((id) => ({ id, c, w: 11, o: dirOn(gi) * edgeFade })));
  const pair = ease(f, at(scene, 2, 0.1), 12) * fadeTo(f, at(scene, 3, 0), 0, 10);
  segs.push({ id: 'AF', c: PURPLE, w: 11, o: pair }, { id: 'DG', c: PURPLE, w: 11, o: pair });
  const sp = ease(f, at(scene, 3, 0.1), 14);
  SPACED.forEach((id, i) => segs.push({ id, c: AMBER, w: 9, p: ease(f, at(scene, 3, 0.05 + i * 0.06), 14), o: fadeTo(f, at(scene, 4, 0), 0, 10) }));
  const arrow = (ids: string[], c: string, gi: number) => {
    const a = proj(CUBE_PTS[ids[0][0]], v), b = proj(CUBE_PTS[ids[0][1]], v);
    const m = mid(a, b, 0.5);
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L;
    const base: Pt = [m[0] + nx * 34, m[1] + ny * 34];
    return (
      <g key={gi} opacity={dirOn(gi) * edgeFade}>
        <path d={`M ${base[0] - dx / L * 34} ${base[1] - dy / L * 34} L ${base[0] + dx / L * 28} ${base[1] + dy / L * 28}`} stroke={c} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${base[0] + dx / L * 44} ${base[1] + dy / L * 44} L ${base[0] + dx / L * 20 - ny * 0 + nx * 14} ${base[1] + dy / L * 20 + ny * 14} L ${base[0] + dx / L * 20 - nx * 14} ${base[1] + dy / L * 20 - ny * 14} Z`} fill={c} />
      </g>
    );
  };
  return (
    <>
      <Stage>
        <Solid sh={CUBE} base={0.4} segs={segs} labels={labelsAll(f, 0)} dots={[{ k: CENTRE(), c: C.red, r: 15, o: sp * fadeTo(f, at(scene, 4, 0), 0, 10) }]}>
          {DIRS.map(([ids, c], gi) => arrow(ids, c, gi))}
        </Solid>
      </Stage>
      {DIRS.map(([ids, c, name], gi) => (
        <div key={name} style={{ position: 'absolute', left: PANEL, top: 110 + gi * 78, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: dirOn(gi) }}>
          <span style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: 40, fontWeight: 900, width: 190, textAlign: 'center' }}>{name}</span>
          <span style={{ fontSize: 46, fontWeight: 900, color: c, letterSpacing: 2 }}>{ids.join('  ')}</span>
        </div>
      ))}
      <Eq y={340} start={at(scene, 1, 0.1)} tex={'\\dfrac{4 \\times 3}{2} = 6'} size={58} />
      <Eq y={360} x={PANEL + 420} start={at(scene, 1, 0.55)} tex={'3 \\times 6 = 18'} size={58} />
      <Eq y={500} start={at(scene, 2, 0.5)} tex={'\\dfrac{12}{2} = 6'} size={58} />
      <Chip x={PANEL + 330} y={530} color={PURPLE} start={at(scene, 2, 0.15)} size={40}>AF ∥ DG</Chip>
      <Chip x={PANEL} y={660} color={C.muted} start={at(scene, 3, 0.55)} size={46}>0 parallel</Chip>
      <Eq y={740} start={at(scene, 4, 0.4)} tex={'18 + 6 = 24'} size={64} color={C.blue} />
    </>
  );
};

const Sol1Meet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stepT = (i: number) => at(scene, 1, 0.12 + i * 0.13);
  const cur = stepIdx(f, 6, stepT);
  const started = f >= stepT(0);
  const done1 = f >= at(scene, 2, 0);
  const faces: FaceSpec[] = FACES.map(([k], i) => ({ k, c: GREEN, o: !started ? 0 : done1 ? 0.12 : i < cur ? 0.12 : i === cur ? 0.3 * ease(f, stepT(i), 8) : 0 }));
  const segs: SegSpec[] = [];
  const dots: DotSpec[] = [];
  FACES.forEach(([k, ds], i) => {
    if (!started || i > cur || done1) return;
    ds.forEach((id) => segs.push({ id, c: i === cur ? PURPLE : PURPLE, w: i === cur ? 10 : 5, o: i === cur ? ease(f, stepT(i), 8) : 0.4 }));
    dots.push({ k: faceCentre(CUBE, k), c: C.red, r: i === cur ? 16 : 11, o: ease(f, stepT(i) + 3, 8) });
  });
  const sp = (i: number) => ease(f, at(scene, 2, 0.1 + i * 0.1), 12);
  if (done1) {
    FACES.forEach(([k]) => dots.push({ k: faceCentre(CUBE, k), c: C.red, r: 10, o: 0.4 }));
    SPACED.forEach((id, i) => segs.push({ id, c: AMBER, w: 9, p: sp(i) }));
    dots.push({ k: CENTRE(), c: C.red, r: 17, o: ease(f, at(scene, 2, 0.5), 10) });
  }
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.45} faces={faces} segs={segs} dots={dots} labels={labelsAll(f, 0)} /></Stage>
      <Chip x={PANEL} y={115} color={C.violet} start={at(scene, 0, 0.3)} size={44}>meet, but not at a corner</Chip>
      {started && !done1 && <Counter x={PANEL} y={260} n={cur + 1} label="faces" start={stepT(0)} />}
      {done1 && <Eq y={255} start={at(scene, 1, 0.95)} tex={'6 \\text{ faces} \\to 6'} size={58} />}
      <Eq y={400} start={at(scene, 2, 0.55)} tex={'\\dfrac{4 \\times 3}{2} = 6'} size={58} />
      <Eq y={580} start={at(scene, 3, 0.2)} tex={'6 + 6 = 12'} size={64} color={C.blue} />
      <Chip x={PANEL} y={710} color={C.primary} start={at(scene, 3, 0.65)} size={44}>all found? → Solution 2</Chip>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tc = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
  const parts = [
    { t: '378', c: C.ink, a: 0.1 },
    { t: '- 168', c: C.violet, a: 0.38 },
    { t: '- 24', c: C.blue, a: 0.62 },
    { t: '- 12', c: C.primary, a: 0.8 },
  ];
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.5} web={0.28} labels={labelsAll(f, 0)} /></Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 190, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
        {parts.map((p) => (
          <div key={p.t} style={fadeUp(f, at(scene, 0, p.a), 10)}><Tex tex={tc(p.c, p.t)} size={72} /></div>
        ))}
      </div>
      <Eq y={360} start={at(scene, 1, 0.1)} tex={'= 174'} size={84} color={C.green} />
      <Chip x={PANEL} y={560} color={C.violet} start={at(scene, 1, 0.55)} size={56}>B</Chip>
      <Answer x={PANEL + 420} y={640} value="174" start={at(scene, 1, 0.97)} chime={CHIME} />
      <Confetti x={PANEL + 420} y={640} start={at(scene, 1, 0.97)} seed={5} />
    </>
  );
};

const Sol2Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const segs: SegSpec[] = [];
  const dots: DotSpec[] = [];
  const faces: FaceSpec[] = [];
  if (f >= l2 && f < l3) {
    segs.push({ id: 'AB', c: GREEN, w: 12 }, { id: 'GH', c: PURPLE, w: 12 });
    ['A', 'B', 'G', 'H'].forEach((k, i) => dots.push({ k, c: C.red, r: 15, o: ease(f, at(scene, 2, 0.1 + i * 0.15), 8) }));
  } else if (f >= l3 && f < l4) {
    faces.push({ k: 'ABGH', c: GREEN, o: 0.22 * ease(f, l3, 14) });
    segs.push({ id: 'AB', c: GREEN, w: 12 }, { id: 'GH', c: GREEN, w: 12 });
    const m = ease(f, at(scene, 3, 0.6), 12);
    segs.push({ id: 'AG', c: AMBER, w: 9, o: m }, { id: 'BH', c: AMBER, w: 9, o: m });
    dots.push({ k: CENTRE(), c: C.red, r: 17, o: m });
  } else if (f >= l4) {
    const e = ease(f, l4, 12);
    faces.push({ k: 'ABE', c: C.amber, o: 0.3 * e }, { k: 'BEH', c: C.blue, o: 0.3 * e });
    segs.push({ id: 'AB', c: GREEN, w: 12, o: e }, { id: 'EH', c: PURPLE, w: 12, o: e }, { id: 'BE', c: C.muted, w: 6, o: e });
    ['A', 'B', 'E', 'H'].forEach((k) => dots.push({ k, c: C.red, r: 15, o: e }));
  }
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.45} faces={faces} segs={segs} dots={dots} labels={labelsAll(f, 0)} /></Stage>
      <Eq y={150} start={at(scene, 1, 0.3)} tex={'378 - 168 = 210'} size={66} />
      <Chip x={PANEL} y={310} color={C.violet} start={at(scene, 2, 0.1)} size={44}>4 different corners</Chip>
      {f >= l3 && f < l4 && (
        <>
          <Chip x={PANEL} y={430} color={GREEN} start={l3 + 6} size={46}>AB ∥ GH</Chip>
          <Chip x={PANEL} y={540} color={AMBER} start={at(scene, 3, 0.6)} size={46}>AG and BH cross</Chip>
          <Text x={PANEL} y={660} w={860} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 3, 0.75))}>one flat sheet</Text>
        </>
      )}
      {f >= l4 && (
        <>
          <Chip x={PANEL} y={430} color={C.red} start={l4 + 8} size={46}>not flat</Chip>
          <Chip x={PANEL} y={540} color={C.primary} start={at(scene, 4, 0.5)} size={46}>skew ✓</Chip>
        </>
      )}
    </>
  );
};

const PairCard: React.FC<{ x: number; y: number; label: string; kind: 0 | 1 | 2; color: string; start: number }> = ({ x, y, label, kind, color, start }) => {
  const pts: Pt[] = [[40, 30], [160, 30], [40, 120], [160, 120]];
  const pairs: [number, number][][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
  return (
    <Card x={x} y={y} w={270} h={270} start={start}>
      <svg viewBox="0 0 200 150" style={{ width: 200, height: 150, marginLeft: 10 }}>
        {pairs[kind].map(([a, b], i) => <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={i === 0 ? color : PURPLE} strokeWidth={8} strokeLinecap="round" />)}
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={11} fill="#fff" stroke={C.ink} strokeWidth={4} />)}
      </svg>
      <div style={{ textAlign: 'center', fontSize: 46, fontWeight: 900, marginTop: 8 }}>{label}</div>
    </Card>
  );
};

const Sol2Sheets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0), l5 = at(scene, 5, 0);
  const faces: FaceSpec[] = [];
  const segs: SegSpec[] = [];
  const dots: DotSpec[] = [];
  let counter: React.ReactNode = null;
  let tagEl: React.ReactNode = null;
  if (f < l1) {
    const stepT = (i: number) => at(scene, 0, 0.3 + i * 0.1);
    const cur = stepIdx(f, 6, stepT);
    FACES.forEach(([k], i) => faces.push({ k, c: GREEN, o: f < stepT(0) ? 0 : i < cur ? 0.13 : i === cur ? 0.3 * ease(f, stepT(i), 8) : 0 }));
    if (f >= stepT(0)) counter = <Counter x={PANEL} y={150} n={cur + 1} label="faces" start={stepT(0)} />;
  } else if (f < l2) {
    const stepT = (i: number) => at(scene, 1, 0.1 + i * 0.14);
    const cur = stepIdx(f, 6, stepT);
    SHEETS.forEach((k, i) => faces.push({ k: SHEET_POLY[k], c: PURPLE, o: f < stepT(0) ? 0 : i === cur ? 0.3 * ease(f, stepT(i), 8) : 0 }));
    if (f >= stepT(0)) {
      counter = <Counter x={PANEL} y={150} n={cur + 1} label="slicing rectangles" start={stepT(0)} />;
      tagEl = <Text x={PANEL} y={260} w={860} size={54} weight={900} color={PURPLE} style={{ letterSpacing: 4 }}>{SHEETS[cur]}</Text>;
      SHEETS[cur].split('').forEach((k) => dots.push({ k, c: C.red, r: 12 }));
    }
  } else if (f < l3) {
    const e = ease(f, l2, 12);
    faces.push({ k: 'ABC', c: C.amber, o: 0.3 * e }, { k: 'BCH', c: C.blue, o: 0.3 * e });
    ['A', 'B', 'C', 'H'].forEach((k) => dots.push({ k, c: C.red, r: 15, o: e }));
    tagEl = <Chip x={PANEL} y={150} color={C.red} start={l2 + 6} size={54}>not flat</Chip>;
  } else if (f < l4) {
    tagEl = null;
  } else if (f < l5) {
    FACES.slice(0, 1).forEach(([k]) => faces.push({ k, c: GREEN, o: 0.22 }));
    const m = (i: number) => ease(f, at(scene, 4, 0.15 + i * 0.22), 10);
    segs.push({ id: 'AB', c: GREEN, w: 11, o: m(0) }, { id: 'EF', c: GREEN, w: 11, o: m(0) }, { id: 'AE', c: PURPLE, w: 11, o: m(1) }, { id: 'BF', c: PURPLE, w: 11, o: m(1) }, { id: 'AF', c: AMBER, w: 9, o: m(2) }, { id: 'BE', c: AMBER, w: 9, o: m(2) });
    dots.push({ k: faceCentre(CUBE, 'ABFE'), c: C.red, r: 16, o: m(2) });
  } else {
    faces.push({ k: 'ABGH', c: PURPLE, o: 0.22 });
    const m = (i: number) => ease(f, at(scene, 5, 0.15 + i * 0.22), 10);
    segs.push({ id: 'AB', c: GREEN, w: 11, o: m(0) }, { id: 'GH', c: GREEN, w: 11, o: m(0) }, { id: 'AH', c: PURPLE, w: 11, o: m(1) }, { id: 'BG', c: PURPLE, w: 11, o: m(1) }, { id: 'AG', c: AMBER, w: 9, o: m(2) }, { id: 'BH', c: AMBER, w: 9, o: m(2) });
    dots.push({ k: CENTRE(), c: C.red, r: 16, o: m(2) });
  }
  const showCards = f >= l4;
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.45} faces={faces} segs={segs} dots={dots} labels={labelsAll(f, 0)} /></Stage>
      {counter}
      {tagEl}
      {f >= l3 && f < l4 && (
        <>
          <PairCard x={PANEL} y={150} label="12 | 34" kind={0} color={GREEN} start={at(scene, 3, 0.25)} />
          <PairCard x={PANEL + 295} y={150} label="13 | 24" kind={1} color={GREEN} start={at(scene, 3, 0.5)} />
          <PairCard x={PANEL + 590} y={150} label="14 | 23" kind={2} color={GREEN} start={at(scene, 3, 0.75)} />
        </>
      )}
      {showCards && (
        <>
          <Card x={PANEL} y={115} w={860} h={330} start={l4 + 4}>
            <div style={{ fontSize: 42, fontWeight: 900, color: GREEN }}>face</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ opacity: ease(f, at(scene, 4, 0.15), 8), color: GREEN }}><Tex tex={'AB \\parallel EF'} size={50} color={GREEN} /></div>
              <div style={{ opacity: ease(f, at(scene, 4, 0.37), 8), color: PURPLE }}><Tex tex={'AE \\parallel BF'} size={50} color={PURPLE} /></div>
              <div style={{ opacity: ease(f, at(scene, 4, 0.6), 8) }}><Tex tex={'AF \\times BE'} size={50} color={AMBER} /></div>
            </div>
          </Card>
          {f >= l5 && (
            <Card x={PANEL} y={470} w={860} h={330} start={l5 + 4}>
              <div style={{ fontSize: 42, fontWeight: 900, color: PURPLE }}>rectangle</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ opacity: ease(f, at(scene, 5, 0.15), 8) }}><Tex tex={'AB \\parallel GH'} size={50} color={GREEN} /></div>
                <div style={{ opacity: ease(f, at(scene, 5, 0.37), 8) }}><Tex tex={'AH \\parallel BG'} size={50} color={PURPLE} /></div>
                <div style={{ opacity: ease(f, at(scene, 5, 0.6), 8) }}><Tex tex={'AG \\times BH'} size={50} color={AMBER} /></div>
              </div>
            </Card>
          )}
        </>
      )}
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Solid sh={CUBE} base={0.5} web={0.28} labels={labelsAll(f, 0)} /></Stage>
      <Eq y={150} start={at(scene, 0, 0.55)} tex={'12 \\times 3 = 36'} size={66} />
      <Eq y={290} start={at(scene, 1, 0.1)} tex={'210 - 36 = 174'} size={66} color={C.green} />
      <Chip x={PANEL} y={430} color={C.green} start={at(scene, 1, 0.55)} size={48}>✓ same answer</Chip>
      <Chip x={PANEL + 450} y={440} color={C.violet} start={at(scene, 1, 0.8)} size={46}>B</Chip>
      <Answer x={PANEL + 730} y={430} value="174" start={at(scene, 1, 0.97)} chime={CHIME} />
      <Card x={PANEL} y={580} w={860} start={at(scene, 2, 0.4)}>
        <div style={{ fontSize: 42, fontWeight: 900, color: C.violet }}>When to pick this way</div>
        <div style={{ fontSize: 48, fontWeight: 800, marginTop: 4, lineHeight: 1.2 }}>flat groups of corners<br />are easy to list</div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = C.red;
  const cards: { l: string; sum: string; res: string; note: string; at: number; noteAt?: number; note2?: string; green?: boolean }[] = [
    { l: 'E', sum: '378 - 168', res: '210', note: 'forgot the parallel and crossing pairs', at: at(scene, 0, 0.35) },
    { l: 'D', sum: '378 - 168 - 24', res: '186', note: 'forgot the 12 crossing pairs', at: at(scene, 1, 0.25) },
    { l: 'C', sum: '168 + 12', res: '180', note: 'these MEET', at: at(scene, 2, 0.25), note2: 'the opposite of skew', noteAt: at(scene, 3, 0.05) },
    { l: 'A', sum: '18 + 6', res: '24', note: 'these are PARALLEL', at: at(scene, 3, 0.45) },
  ];
  const bAt = at(scene, 3, 0.85);
  const dim = ease(f, bAt - 8, 10);
  const cardEl = (c: (typeof cards)[number], i: number) => {
    const on = ease(f, c.at, 12);
    const x = 50 + (i % 3) * 620, y = 120 + Math.floor(i / 3) * 360;
    return (
      <div key={c.l} style={{ position: 'absolute', left: x, top: y, width: 580, height: 330, background: C.card, borderRadius: 28, border: `6px solid ${f >= c.at ? R : 'transparent'}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', padding: '14px 24px', opacity: on * (1 - 0.6 * dim), transform: `translateY(${(1 - on) * 24}px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ display: 'inline-flex', width: 60, height: 60, borderRadius: '50%', background: C.violet, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900 }}>{c.l}</span>
          <Tex tex={`= ${c.res}`} size={56} color={R} />
        </div>
        <div style={{ marginTop: 12, whiteSpace: 'nowrap' }}><Tex tex={`${c.sum}${c.sum.includes('-') || c.sum.includes('+') ? ` = ${c.res}` : ''}`} size={46} /></div>
        <div style={{ marginTop: 8, fontSize: 42, fontWeight: 800, color: C.muted, lineHeight: 1.2 }}>{c.note}</div>
        {c.note2 && <div style={{ fontSize: 42, fontWeight: 900, color: R, opacity: ease(f, c.noteAt ?? 0, 10), lineHeight: 1.2 }}>{c.note2}</div>}
        <div style={{ position: 'absolute', right: -18, top: -22, width: 56, height: 56, borderRadius: '50%', background: R, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on }}>✗</div>
      </div>
    );
  };
  const b = ease(f, bAt, 12);
  return (
    <>
      {cards.map(cardEl)}
      <div style={{ position: 'absolute', left: 50 + 620, top: 480, width: 580, height: 330, background: C.card, borderRadius: 28, border: `8px solid ${C.green}`, boxShadow: '0 12px 36px rgba(33,196,93,0.3)', padding: '14px 24px', opacity: b, transform: `scale(${0.9 + 0.1 * b})` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ display: 'inline-flex', width: 60, height: 60, borderRadius: '50%', background: C.green, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900 }}>B</span>
          <Tex tex={'= 174'} size={64} color={C.green} />
        </div>
        <div style={{ marginTop: 18, fontSize: 48, fontWeight: 900, color: C.green }}>✓ the skew pairs</div>
      </div>
    </>
  );
};

const PRISM_PAIR = ['PQ', 'PR', 'PS', 'PT', 'PU'];
const PrismFig: React.FC<{ f: number; segs?: SegSpec[]; dots?: DotSpec[]; faces?: FaceSpec[]; draw?: number; extra?: React.ReactNode }> = ({ f, segs, dots, faces, draw = 1, extra }) => (
  <Stage>
    <Solid sh={PRISM} draw={draw} base={0.5} segs={segs} dots={dots} faces={faces} labels={() => ease(f, 0, 10)}>{extra}</Solid>
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number) => lp(f, scene, 1, 0.05 + i * 0.4, 0.45 + i * 0.4);
  const segs: SegSpec[] = [
    ...PEDGES.map((id, i) => ({ id, c: C.ink, w: 7, p: interpolate(g(0), [i / 9, (i + 1.6) / 9], [0, 1], clamp) })),
    ...PDIAG.map((id, i) => ({ id, c: PURPLE, w: 5, p: interpolate(g(1), [i / 6, (i + 1.6) / 6], [0, 1], clamp) })),
  ];
  return (
    <>
      <PrismFig f={f} segs={segs} draw={ease(f, 2, 22)} />
      <div style={{ position: 'absolute', left: PANEL, top: 110, width: 880, fontSize: 48, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 4) }}>
        Triangular prism, <b>6 corners</b>
      </div>
      <div style={{ position: 'absolute', left: PANEL, top: 180, fontSize: 52, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 1, 0.4), 10) }}>→ 15 segments</div>
      {[['9', 'edges', C.ink, 0], ['6', 'face diagonals', C.violet, 1]].map(([n, t, c, i]) => (
        <div key={t as string} style={{ position: 'absolute', left: PANEL, top: 290 + (i as number) * 90, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, at(scene, 1, 0.05 + (i as number) * 0.4), 10) }}>
          <span style={{ background: c as string, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 50, fontWeight: 900, minWidth: 72, textAlign: 'center' }}>{n}</span>
          <span style={{ fontSize: 48, fontWeight: 800 }}>{t}</span>
        </div>
      ))}
      <div style={{ position: 'absolute', left: PANEL, top: 540, width: 880, fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, at(scene, 2, 0.05)) }}>
        How many pairs of lines are <HiText on={ease(f, at(scene, 2, 0.5), 16)}>skew</HiText>?
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PrismFig f={f} />
      <Text x={PANEL} y={105} w={880} size={46} weight={800} style={fadeUp(f, 6)}>How many pairs of lines are skew?</Text>
      <Countdown scene={scene} seconds={5} x={1400} y={540} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l3 = at(scene, 3, 0);
  const segs: SegSpec[] = [];
  const dots: DotSpec[] = [];
  const faces: FaceSpec[] = [];
  if (f >= l1 && f < l3) {
    PRISM_PAIR.forEach((id, i) => segs.push({ id, c: i < 3 ? C.ink : PURPLE, w: 10, p: ease(f, at(scene, 1, 0.05 + i * 0.06), 12), o: fadeTo(f, l3, 0, 8) }));
    dots.push({ k: 'P', c: AMBER, r: 21, o: ease(f, l1, 8) });
  }
  const SIDES = ['PQTS', 'QRUT', 'RPSU'];
  const stepT = (i: number) => at(scene, 3, 0.1 + i * 0.2);
  const cur = stepIdx(f, 3, stepT);
  const sideOn = f >= stepT(0);
  if (sideOn) SIDES.forEach((k, i) => faces.push({ k, c: GREEN, o: i < cur ? 0.14 : i === cur ? 0.3 * ease(f, stepT(i), 8) : 0 }));
  const topTag = ease(f, at(scene, 3, 0.15), 10);
  return (
    <>
      <PrismFig f={f} segs={segs} dots={dots} faces={faces} extra={sideOn && <text x={420} y={140} opacity={topTag} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="middle">ends: only 3 corners</text>} />
      <Eq y={115} start={at(scene, 0, 0.5)} tex={'\\dfrac{15 \\times 14}{2} = 105'} size={56} />
      <Eq y={278} start={at(scene, 1, 0.45)} tex={'\\dfrac{5 \\times 4}{2} = 10'} size={56} />
      <Eq y={308} x={PANEL + 420} start={at(scene, 1, 0.78)} tex={'6 \\times 10 = 60'} size={56} />
      <Eq y={430} start={at(scene, 2, 0.4)} tex={'105 - 60 = 45'} size={60} />
      <Eq y={550} start={at(scene, 3, 0.75)} tex={'3 \\times 3 = 9'} size={60} />
      {sideOn && <Counter x={PANEL + 420} y={550} n={cur + 1} label="faces" start={stepT(0)} />}
      <Eq y={670} start={at(scene, 4, 0.2)} tex={'45 - 9 = 36'} size={66} color={C.green} />
      <Answer x={PANEL + 760} y={880} value="36" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0), 0, 12);
  return (
    <>
      <div style={{ opacity: out }}>
        <Card x={110} y={120} w={1700} h={190} start={at(scene, 0, 0.1)}>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.violet }}>The big idea</div>
          <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>skew = total − share a corner − parallel − crossing</div>
        </Card>
        <Card x={110} y={380} w={1700} h={430} start={at(scene, 1, 0.1)}>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.violet }}>The shortcut</div>
          <div style={{ fontSize: 54, fontWeight: 900 }}>not skew ⇔ the 4 corners lie flat</div>
          <svg viewBox="0 0 1000 250" style={{ width: 1000, height: 250, marginLeft: 330, marginTop: 4 }}>
            <polygon points="100,180 330,200 330,40 100,20" fill={GREEN} opacity={0.25} stroke={GREEN} strokeWidth={6} />
            <polygon points="560,200 920,200 920,40 560,40" fill={PURPLE} opacity={0.25} stroke={PURPLE} strokeWidth={6} />
            <line x1="560" y1="200" x2="920" y2="40" stroke={AMBER} strokeWidth={6} />
            <line x1="560" y1="40" x2="920" y2="200" stroke={AMBER} strokeWidth={6} />
            <circle cx="740" cy="120" r="12" fill={C.red} stroke="#fff" strokeWidth={4} />
          </svg>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Sol1Total,
  'sol1-share': Sol1Share,
  'sol1-par': Sol1Par,
  'sol1-meet': Sol1Meet,
  'sol1-answer': Sol1Answer,
  'sol2-flat': Sol2Flat,
  'sol2-sheets': Sol2Sheets,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

void range;
void Pill;
export type { Scene };

// YouTube thumbnail: a big cube with a faint web of all 28 segments; edge AB and edge EH stretched, no crossing dot, no numbers.
const TV: View = { yaw: 38, pitch: 20, s: 420, cx: 340, cy: 320, c: [0.5, 0.5, 0.5] };
const TBOX = { x0: 8, x1: 672, y0: 8, y1: 632 };
export const Thumb: React.FC = () => {
  const P = (k: string) => proj(CUBE_PTS[k], TV);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', 'Pairs?']}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Solid sh={CUBE} v={TV} base={0.6} web={0.3}>
          <ExtPair far={{ a: P('E'), b: P('H'), c: PURPLE, w: 20 }} near={{ a: P('A'), b: P('B'), c: GREEN, w: 20 }} p={1} box={TBOX} arrows={1} />
        </Solid>
      </svg>
    </ThumbFrame>
  );
};
