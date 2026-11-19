import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import {
  Card, Chime, ChoiceRow, DARK, EdgeLabels, Eq, ERR, GhostCube, Iso, OK, P5, P7, PAINT, SLATE, SLUG, Say, Slice, Tag, TICK, TUN, Vis, WOOD,
  cl, inHidden, merge, mix, outsidePaint, pt, shift, tunnelPaint,
  type CellFx, type Proj, type SliceFx,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
    {children}
  </svg>
);

// ---------- the question card (right panel) ----------
const Q5 = [
  <>A 5 × 5 × 5 cube is built from unit cubes.</>,
  <>A 1 × 1 square tunnel goes straight through its middle, from the front face to the back face.</>,
  <>So 5 unit cubes are missing. The outside and the inside of the tunnel are painted.</>,
  <>Then the cubes are pulled apart. How many unit cubes have no paint?</>,
];
const Q7 = [
  <>A 7 × 7 × 7 cube of unit cubes has the same 1 × 1 square tunnel through its middle, from the front face to the back face.</>,
  <>The outside and the tunnel are painted. How many unit cubes have no paint?</>,
];
const QBlock: React.FC<{ sents: React.ReactNode[]; marks?: number[]; choices?: boolean; pulse?: number; s?: number; x?: number; y?: number; start?: number }> = ({
  sents, marks, choices = true, pulse, s = 1, x = 940, y = 120, start = 0,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 940, transformOrigin: '0 0', transform: `scale(${s})` }}>
    <Card x={0} y={0} w={940} start={start} style={{ position: 'relative', left: 0, top: 0, fontSize: 44, fontWeight: 600, lineHeight: 1.32 }}>
      {sents.map((t, i) => (
        <span key={i}>{marks ? <Mark on={marks[i]}>{t}</Mark> : t} </span>
      ))}
    </Card>
    {choices && (
      <div style={{ marginTop: 26 }}>
        <ChoiceRow x={0} y={0} flow start={start} pulse={pulse} />
      </div>
    )}
  </div>
);

const PauseWrap: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`, transform: `scale(${k})` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const SLOT_X = 1400;
const SLOT_Y = 745;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t0 = L * 0.22;
  const step = L * 0.07;
  const pa = ease(f, L * 0.6, 28);
  const ta = ease(f, L * 0.82, 20);
  const w = (f - t0) / step; // drill depth in cubes
  const A = pt(P5, 2.5, w - 1.6, 2.5);
  const B = pt(P5, 2.5, w, 2.5);
  return (
    <Bg>
      <Iso
        p={P5}
        tunnel={(d) => f >= t0 + d * step}
        farDark={0.85 * ease(f, t0 + 4 * step, 8)}
        fx={(x, d, z) => {
          const sweep = cl(pa * 1.7 - 0.7 * ((x + d + (4 - z)) / 12));
          return merge(sweep > 0 ? outsidePaint(5, x, d, z, sweep) : {}, ta > 0 ? tunnelPaint(5, x, d, z, ta) : {});
        }}
      />
      {w > -1.7 && w < 5.6 && (
        <Svg o={ease(f, t0 - 8, 6) * (1 - ease(f, t0 + 5 * step, 8))}>
          <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#8a91a0" strokeWidth={16} strokeLinecap="round" />
          <circle cx={B[0]} cy={B[1]} r={12} fill={SLATE} />
        </Svg>
      )}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = [at(scene, 1, 0), at(scene, 2, 0), at(scene, 3, 0), at(scene, 4, 0)];
  const dash = ease(f, at(scene, 2, 0.5), 20) * 0.5;
  const A = pt(P5, 2.5, 0, 2.5);
  const B = pt(P5, 2.5, 5, 2.5);
  return (
    <Bg>
      <Iso p={P5} grey tunnel="open" />
      <Svg o={dash}>
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={DARK} strokeWidth={6} strokeDasharray="14 12" />
      </Svg>
      <EdgeLabels p={P5} pulse={at(scene, 1, 0.5)} />
      <Tag x={60} y={200} start={at(scene, 3, 0.1)}>5 missing</Tag>
      <QBlock sents={Q5} marks={mk} pulse={at(scene, 5, 0.05)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.4);
  const b = at(scene, 0, 0.66);
  const g = at(scene, 1, 0);
  return (
    <Bg>
      <Iso p={P5} grey tunnel="open" />
      <EdgeLabels p={P5} />
      <Vis b={g}>
        <Iso p={{ n: 1, ox: 1130, oy: 610, k: 0.52 }} fx={() => ({ front: mix(WOOD, PAINT, 1), left: '#bfa975', top: '#f8e8c4' })} />
        <Iso p={{ n: 1, ox: 1600, oy: 610, k: 0.52 }} fx={() => ({ front: mix(WOOD, TUN, 1), left: '#bfa975', top: '#f8e8c4' })} />
        <Say x={1130} y={630} start={a} center w={420} color={PAINT}>outside</Say>
        <Say x={1600} y={630} start={b} center w={420} color={TUN}>tunnel wall</Say>
        <Say x={940} y={125} start={Math.round(a * 0.7)} size={52}>Paint reaches a cube through a face.</Say>
      </Vis>
      <Vis a={g}>
        <Card x={940} y={250} w={940} start={g}>
          <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.25 }}>Count the cubes with no paint on any face</div>
        </Card>
        <div style={{ position: 'absolute', left: 1330, top: 560, width: 200, height: 200, borderRadius: '50%', background: SLATE, color: '#fff', fontSize: 140, fontWeight: 900, textAlign: 'center', lineHeight: '200px', ...fadeUp(f, g + 12) }}>?</div>
      </Vis>
    </Bg>
  );
};
// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Iso p={P5} grey tunnel="open" />
    <EdgeLabels p={P5} />
    <QBlock sents={Q5} s={0.62} x={930} y={120} />
    <PauseWrap scene={scene} x={1700} y={440} k={0.78} />
  </Bg>
);

// ---------- sol1 ----------
const PL: Proj = { n: 5, ox: 700, oy: 840, k: 0.88 };
const GX = -36;
const GY = -21;
const G0X = 1150;
const G0Y = 220;
const CELL = 100;
const isBare5 = (x: number, d: number, z: number) => (x === 1 || x === 3) && (z === 1 || z === 3) && d >= 1 && d <= 3;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const loaf = ease(f, at(scene, 0, 0.15), 34);
  const p13 = ease(f, at(scene, 2, 0.3), 20);
  const ring = ease(f, at(scene, 3, 0.45), 20);
  const orange = ease(f, at(scene, 5, 0.5), 20);
  const sp = ease(f, at(scene, 8, 0), 22);
  const gridIn = ease(f, at(scene, 1, 0.1), 16);
  const gridDim = 1 - 0.75 * (ease(f, at(scene, 2, 0), 10) - ease(f, at(scene, 3, 0), 10));
  const gridOut = ease(f, at(scene, 8, 0), 12);
  // grid cell fx
  const sideTimes = [0.4, 0.5, 0.6, 0.7].map((t) => at(scene, 5, t));
  const side: Record<string, [number, string]> = { '2,3': [sideTimes[0], '↑'], '2,1': [sideTimes[1], '↓'], '1,2': [sideTimes[2], '←'], '3,2': [sideTimes[3], '→'] };
  const gridFx = (x: number, z: number): SliceFx => {
    const isRing = x === 0 || x === 4 || z === 0 || z === 4;
    const o: SliceFx = {};
    if (isRing) {
      const k = ease(f, at(scene, 3, 0.45) + (x + z) * 2, 16);
      o.fill = mix(WOOD, PAINT, k);
    }
    const s = side[`${x},${z}`];
    if (s) {
      const k = ease(f, s[0], 12);
      if (k > 0) {
        o.fill = mix(WOOD, TUN, k);
        o.mark = s[1];
        o.markColor = '#fff';
      }
    }
    const corner = (x === 1 || x === 3) && (z === 1 || z === 3);
    if (corner) {
      const pu = Math.max(0, 1 - Math.abs(f - at(scene, 6, 0.55)) / 18);
      if (pu > 0.05) o.outline = DARK;
      if (f >= at(scene, 7, 0.45)) o.mark = '✓';
    }
    return o;
  };
  const sh = (d: number): [number, number] => [GX * d * loaf, GY * d * loaf];
  const labelOp = (1 - ease(f, at(scene, 3, 0), 10)) * ease(f, at(scene, 0, 0.5), 12);
  const dotsOn = ease(f, at(scene, 6, 0.3), 10) * (1 - ease(f, at(scene, 7, 0), 10));
  const rect5 = ease(f, at(scene, 4, 0.1), 14) * (1 - ease(f, at(scene, 5, 0), 10));
  const eq1 = ease(f, at(scene, 8, 0.3), 12);
  return (
    <Bg>
      <Iso
        p={PL}
        tunnel="open"
        farDark={0.85 * (1 - sp)}
        far={sh(4)}
        fx={(x, d, z): CellFx => {
          const [dx, dy] = sh(d);
          const base: CellFx = { dx, dy };
          const fl = d === 0 || d === 4 ? mix(WOOD, PAINT, p13) : WOOD;
          let fxo: CellFx = { ...base, base: fl };
          if (d >= 1 && d <= 3) {
            fxo = merge(fxo, ring > 0 ? outsidePaint(5, x, d, z, ring) : {}, orange > 0 ? tunnelPaint(5, x, d, z, orange) : {});
          }
          if (sp > 0) fxo = { ...fxo, o: isBare5(x, d, z) ? 1 : 1 - 0.9 * sp };
          return fxo;
        }}
      />
      <div style={{ opacity: labelOp }}>
        {range(5).map((d) => {
          const q = pt(PL, 5, d + 0.5, 5);
          const [dx, dy] = sh(d);
          return (
            <div key={d} style={{ position: 'absolute', left: q[0] + dx + 8, top: q[1] + dy - 50, width: 50, textAlign: 'center', fontSize: 46, fontWeight: 900, color: SLATE }}>
              {d + 1}
            </div>
          );
        })}
      </div>
      {/* flat slice */}
      <div style={{ position: 'absolute', inset: 0, opacity: gridIn * gridDim * (1 - gridOut), transform: `scale(${0.6 + 0.4 * gridIn})`, transformOrigin: '1000px 600px' }}>
        <Slice n={5} cell={CELL} x0={G0X} y0={G0Y} fx={gridFx} />
        <Svg o={rect5}>
          <rect x={G0X + CELL + 3} y={G0Y + CELL + 3} width={3 * CELL - 6} height={3 * CELL - 6} fill="none" stroke={DARK} strokeWidth={8} strokeDasharray="18 12" rx={10} />
        </Svg>
        <Svg o={dotsOn}>
          {[[2, 2], [3, 2], [2, 3], [3, 3]].map(([a, b]) => (
            <circle key={`${a}${b}`} cx={G0X + a * CELL} cy={G0Y + b * CELL} r={15} fill={DARK} stroke="#fff" strokeWidth={5} />
          ))}
        </Svg>
      </div>
      <Tag x={1000} y={150} start={at(scene, 2, 0.35)} end={at(scene, 3, 0)} color={PAINT}>front &amp; back: all painted</Tag>
      <Say x={SLOT_X} y={SLOT_Y} center start={at(scene, 1, 0.55)} end={at(scene, 2, 0)}>5 × 5, hole in the middle</Say>
      <Tag x={1190} y={150} start={at(scene, 3, 0.45)} end={at(scene, 4, 0)} color={PAINT}>on the outside</Tag>
      <Say x={SLOT_X} y={SLOT_Y} center start={at(scene, 4, 0.15)} end={at(scene, 4, 0.6)}>3 × 3 middle</Say>
      <Say x={SLOT_X} y={SLOT_Y} center start={at(scene, 4, 0.65)} end={at(scene, 5, 0)}>8 around the hole</Say>
      <Tag x={1040} y={150} start={at(scene, 5, 0.1)} end={at(scene, 6, 0)} color={TUN}>4 share a whole face</Tag>
      {(['above', 'below', 'left', 'right'] as const).map((w, i) => (
        <Say key={w} x={[1130, 1320, 1480, 1640][i]} y={SLOT_Y} center w={200} start={sideTimes[i]} end={at(scene, 6, 0)} color={TUN}>{w}</Say>
      ))}
      <Say x={SLOT_X} y={SLOT_Y} center start={at(scene, 6, 0.3)} end={at(scene, 7, 0)}>only an edge: no paint</Say>
      <Say x={SLOT_X} y={SLOT_Y} center start={at(scene, 7, 0.4)} end={at(scene, 8, 0)}>4 with no paint per slice</Say>
      {/* L9 */}
      <ChoiceRow x={940} y={130} start={at(scene, 8, 0)} state={(i) => (i === 1 && f >= at(scene, 8, 0.88) ? 'green' : undefined)} />
      <Say x={1400} y={310} center start={at(scene, 8, 0.05)} size={56} color={SLATE}>3 middle slices</Say>
      {eq1 > 0 && (
        <div style={{ position: 'absolute', left: 1030, top: 420, opacity: eq1 * (1 - ease(f, at(scene, 8, 0.7), 8)), whiteSpace: 'nowrap' }}>
          <Tex tex={'3 \\times 4'} size={130} />
        </div>
      )}
      <Eq x={1030} y={420} start={at(scene, 8, 0.7)} size={130} tex={'3 \\times 4 = {\\color{#21c45d}12}'} />
      <Chime at={at(scene, 8, 0.97)} />
    </Bg>
  );
};

// ---------- peel helpers (sol2, variant-answer) ----------
const PEEL_M = 0.9;
const peelCell = (p: Proj, pe: number, x: number, d: number, z: number): CellFx => {
  const n = p.n;
  const vx = x === 0 ? -1 : x === n - 1 ? 1 : 0;
  const vd = d === 0 ? -1 : d === n - 1 ? 1 : 0;
  const vz = z === 0 ? -1 : z === n - 1 ? 1 : 0;
  const m = pe * PEEL_M;
  const a = shift(p, vx * m, vd * m, vz * m);
  return { dx: a[0], dy: a[1], o: 1 - pe };
};
type PeelState = { pe: number; tun: number; ghost: number; pop: number; wall: (d: number) => number; wallFade: number; popFade: number };
/** Peeled shell, hidden block, tunnel highlight, popped tunnel cubes, orange wall cubes. */
const peelFx = (p: Proj, st: PeelState) => (x: number, d: number, z: number): CellFx => {
  const n = p.n;
  const c = Math.floor(n / 2);
  const isT = x === c && z === c;
  const hid = inHidden(n, x, d, z);
  if (!hid) {
    if (isT && st.tun > 0) {
      // tunnel cubes in the shell: ghosts
      const o = 0.55 * st.tun * (1 - st.ghost);
      return o < 0.01 ? { hide: true } : { base: '#9aa0ad', o };
    }
    return st.pe >= 1 ? { hide: true } : peelCell(p, st.pe, x, d, z);
  }
  if (isT) {
    if (st.pop > 0) {
      const a = shift(p, 0, -2.2 * st.pop, 0);
      const o = 1 - st.popFade;
      return o < 0.01 ? { hide: true } : { base: DARK, dx: a[0], dy: a[1], o };
    }
    return st.tun > 0 ? { base: mix(WOOD, DARK, st.tun) } : {};
  }
  const wallCell = (x === c || z === c) && Math.abs(x - c) + Math.abs(z - c) === 1;
  if (wallCell) {
    const w = st.wall(d);
    if (w > 0) {
      const o = 1 - st.wallFade;
      return o < 0.01 ? { hide: true } : { base: mix(WOOD, TUN, w), o };
    }
  }
  return {};
};

// ---------- sol2 ----------
const ROW_X = 1000;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = at(scene, 0, 0.3);
  const st: PeelState = {
    pe: ease(f, at(scene, 1, 0.1), 45),
    tun: ease(f, at(scene, 2, 0.3), 16),
    ghost: ease(f, at(scene, 3, 0.1), 14),
    pop: ease(f, at(scene, 3, 0.25), 26),
    wall: (d) => ease(f, at(scene, 4, 0.08 + 0.22 * (d - 1)), 14),
    wallFade: ease(f, at(scene, 6, 0.1), 22),
    popFade: ease(f, at(scene, 6, 0.1), 22),
  };
  return (
    <Bg>
      <Iso p={P5} tunnel={(d) => f < fill + (4 - d) * 4} farDark={0.85 * (1 - ease(f, fill, 10))} fx={peelFx(P5, st)} late={(x, d, z) => x === 2 && z === 2 && d >= 1 && d <= 3} />
      <GhostCube p={P5} o={ease(f, at(scene, 1, 0.3), 20) * 0.8} />
      <Tag x={ROW_X} y={165} start={at(scene, 0, 0.35)} end={at(scene, 1, 0.05)}>no tunnel (for now)</Tag>
      <Eq x={ROW_X} y={150} start={at(scene, 1, 0.8)} tex={'3 \\times 3 \\times 3 = 27'} />
      <Tag x={ROW_X} y={265} start={at(scene, 2, 0.35)}>5 long</Tag>
      <Tag x={ROW_X + 250} y={265} start={at(scene, 2, 0.65)}>3 inside</Tag>
      <Eq x={ROW_X} y={345} start={at(scene, 3, 0.4)} tex={'27 - 3'} />
      <Eq x={ROW_X} y={450} start={at(scene, 4, 0.6)} tex={'4 \\times 3 = 12'} />
      <Eq x={ROW_X} y={575} start={at(scene, 5, 0.35)} tex={'27 - 3 - 12 = {\\color{#21c45d}12}'} />
      <Tag x={ROW_X} y={715} start={at(scene, 6, 0.4)} end={at(scene, 7, 0)} color={SLATE}>4 columns × 3</Tag>
      <Card x={ROW_X - 40} y={690} w={900} start={at(scene, 7, 0.1)} style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.25 }}>
        Pick this one when the block without the tunnel is quick to count.
      </Card>
      <Chime at={at(scene, 5, 0.97)} />
    </Bg>
  );
};

// ---------- traps ----------
const PB: Proj = { n: 3, ox: 560, oy: 790 };
const TG0X = 1235;
const TG0Y = 262;
const TCELL = 130;
const isPlus3 = (x: number, z: number) => Math.abs(x - 1) + Math.abs(z - 1) === 1;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const red = [at(scene, 6, 0), -1, at(scene, 3, 0), at(scene, 1, 0), at(scene, 0, 0)];
  const pop2 = ease(f, at(scene, 1, 0.2), 24);
  const walls = ease(f, at(scene, 2, 0.5), 14);
  const dim = 1 - 0.82 * (ease(f, at(scene, 3, 0), 10) - ease(f, at(scene, 7, 0), 10) + ease(f, at(scene, 8, 0), 10) * 0);
  const plus3d = ease(f, at(scene, 7, 0.5), 14);
  const pop9 = ease(f, at(scene, 8, 0.5), 22);
  const end = ease(f, at(scene, 9, 0), 12);
  const sliceIn = ease(f, at(scene, 3, 0.1), 14) * (1 - ease(f, at(scene, 8, 0), 12));
  // slice fx
  const t5 = (t: number) => at(scene, 4, t);
  const six = ease(f, t5(0.55), 12);
  const ceil = ease(f, at(scene, 5, 0.25), 12);
  const plusOut = ease(f, at(scene, 7, 0.1), 12);
  const sliceFx = (x: number, z: number): SliceFx => {
    const o: SliceFx = {};
    const floor = x === 1 && z === 0;
    const right = x === 2 && z === 1;
    const ceiling = x === 1 && z === 2;
    const left = x === 0 && z === 1;
    if (f >= at(scene, 4, 0.35) && (floor || right)) o.fill = mix(WOOD, TUN, ease(f, t5(0.35), 10));
    if (ceil > 0 && (ceiling || left)) o.fill = mix(WOOD, TUN, ceil);
    if (six > 0 && !(x === 1 && z === 1) && !(floor || right) && !(ceil > 0 && (ceiling || left))) o.mark = '✓';
    if (plusOut > 0 && isPlus3(x, z)) o.outline = DARK;
    if (f >= at(scene, 7, 0.1) && x === 1 && z === 1) o.outline = DARK;
    return o;
  };
  const tw = at(scene, 3, 0.2);
  const hole = { x: TG0X + TCELL, y: TG0Y + TCELL };
  return (
    <Bg>
      <Iso
        p={PB}
        late={(x, d, z) => (x === 1 && z === 1 && (pop2 > 0 || pop9 > 0))}
        fx={(x, d, z): CellFx => {
          const isT = x === 1 && z === 1;
          const wall = isPlus3(x, z);
          let o: CellFx = {};
          if (isT) {
            const pp = Math.max(pop2 * (1 - ease(f, at(scene, 3, 0), 10)), pop9);
            const a = shift(PB, 0, -1.6 * pp, 0);
            o = { base: plus3d > 0 ? mix(WOOD, DARK, plus3d) : WOOD, dx: a[0], dy: a[1] };
            if (pop2 > 0.01 && f < at(scene, 3, 0)) o.base = WOOD;
            if (f >= at(scene, 3, 0) && f < at(scene, 7, 0.5)) o = { hide: true };
          }
          if (wall && walls > 0) o = { ...o, base: mix(WOOD, TUN, Math.max(walls, plus3d)) };
          else if (wall && plus3d > 0) o = { ...o, base: mix(WOOD, TUN, plus3d) };
          return { ...o, o: (o.o ?? 1) * (isT ? 1 : dim) };
        }}
      />
      <ChoiceRow x={940} y={120} start={0} state={(i) => (red[i] >= 0 && f >= red[i] ? 'red' : undefined)} pulse={undefined} />
      <Tag x={1000} y={300} start={at(scene, 0, 0.4)} end={at(scene, 1, 0)} color={ERR}>forgot the tunnel</Tag>
      <Tag x={1000} y={300} start={at(scene, 1, 0.35)} end={at(scene, 2, 0)} color={SLATE}>3 tunnel cubes out</Tag>
      <Tag x={1000} y={390} start={at(scene, 1, 0.7)} end={at(scene, 2, 0)} color={ERR}>walls not painted</Tag>
      <Eq x={1000} y={420} start={at(scene, 2, 0.15)} end={at(scene, 3, 0)} size={84} tex={'27 - 3 = 24'} />
      <Tag x={1000} y={300} start={at(scene, 2, 0.5)} end={at(scene, 3, 0)} color={TUN}>painted too!</Tag>
      {/* slice (3 x 3 middle) */}
      <div style={{ position: 'absolute', inset: 0, opacity: sliceIn }}>
        <Slice n={3} cell={TCELL} x0={TG0X} y0={TG0Y} fx={sliceFx} />
        {/* the hole's four sides */}
        <Svg>
          {[
            { k: 'floor', x1: hole.x, y1: hole.y + TCELL, x2: hole.x + TCELL, y2: hole.y + TCELL, show: true, vis: true },
            { k: 'right', x1: hole.x + TCELL, y1: hole.y, x2: hole.x + TCELL, y2: hole.y + TCELL, show: true, vis: true },
            { k: 'ceiling', x1: hole.x, y1: hole.y, x2: hole.x + TCELL, y2: hole.y, show: true, vis: false },
            { k: 'left', x1: hole.x, y1: hole.y, x2: hole.x, y2: hole.y + TCELL, show: true, vis: false },
          ].map((s) => {
            const okOrange = s.vis ? ease(f, at(scene, 3, 0.4), 12) : ceil;
            const grey = s.vis ? 0 : ease(f, at(scene, 3, 0.4), 12) * (1 - ceil);
            return (
              <g key={s.k}>
                <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#9aa0ad" strokeWidth={9} strokeDasharray="14 10" opacity={grey} />
                <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={TUN} strokeWidth={14} strokeLinecap="round" opacity={okOrange} />
              </g>
            );
          })}
        </Svg>
        {/* wall names around the grid */}
        <Say x={TG0X + 1.5 * TCELL} y={TG0Y - 56} center w={300} start={at(scene, 5, 0.3)} size={48} color={TUN}>ceiling</Say>
        <Say x={TG0X + 1.5 * TCELL} y={TG0Y + 3 * TCELL + 8} center w={300} start={at(scene, 5, 0.12)} size={48} color={TUN}>floor</Say>
        <Say x={TG0X - 84} y={TG0Y + 1.5 * TCELL - 30} center w={140} start={at(scene, 5, 0.45)} size={48} color={TUN}>left</Say>
        <Say x={TG0X + 3 * TCELL + 94} y={TG0Y + 1.5 * TCELL - 30} center w={160} start={at(scene, 5, 0.58)} size={48} color={TUN}>right</Say>
      </div>
      <Tag x={1215} y={745} start={at(scene, 3, 0.45)} end={at(scene, 4, 0)} color={SLATE}>2 walls you can see</Tag>
      <Say x={1430} y={745} center start={at(scene, 4, 0.1)} end={at(scene, 4, 0.33)}>8 around the hole</Say>
      <Say x={1430} y={745} center start={at(scene, 4, 0.36)} end={at(scene, 4, 0.55)} color={TUN}>2 painted</Say>
      <Say x={1430} y={745} center start={at(scene, 4, 0.57)} end={at(scene, 4, 0.78)}>6 with no paint</Say>
      <Eq x={1220} y={750} start={at(scene, 4, 0.8)} end={at(scene, 5, 0)} size={72} tex={'3 \\times 6 = 18'} />
      <Say x={1430} y={745} center start={at(scene, 5, 0.65)} end={at(scene, 6, 0)} color={TUN}>4 walls</Say>
      <Tag x={1150} y={745} start={at(scene, 6, 0.3)} end={at(scene, 7, 0)} color={ERR}>took the tunnel away twice</Tag>
      <Say x={1430} y={745} center start={at(scene, 7, 0.2)} end={at(scene, 7, 0.65)}>plus sign: 5</Say>
      <Eq x={1260} y={745} start={at(scene, 7, 0.75)} end={at(scene, 8, 0)} size={72} tex={'3 \\times 5 = 15'} />
      <Eq x={1000} y={330} start={at(scene, 8, 0.05)} end={at(scene, 8, 0.5)} size={96} tex={'27 - 15'} />
      <Eq x={1000} y={330} start={at(scene, 8, 0.52)} size={96} tex={'27 - 15 {\\color{#ef4343}\\,-\\,3} = 9'} />
      <Tag x={1000} y={490} start={at(scene, 8, 0.6)} color={ERR}>tunnel counted twice</Tag>
      {/* L10 habit */}
      <HabitCard scene={scene} o={end} />
    </Bg>
  );
};

const PairMini: React.FC<{ ox: number; oy: number; edge: boolean; start: number }> = ({ ox, oy, edge, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const p: Proj = { n: 2, ox, oy, k: 0.62 };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Iso
        p={p}
        fx={(x, d, z): CellFx => {
          if (d !== 0) return { hide: true };
          if (!edge) return x === 0 && z === 0 ? { base: TUN } : x === 1 && z === 0 ? { base: mix(WOOD, TUN, 0.55) } : { hide: true };
          return x === 0 && z === 0 ? { base: TUN } : x === 1 && z === 1 ? { base: WOOD } : { hide: true };
        }}
      />
      <div style={{ position: 'absolute', left: ox + 215, top: oy - 80, width: 110, height: 110, borderRadius: '50%', background: edge ? ERR : OK, color: '#fff', fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: '110px' }}>
        {edge ? '✗' : '✓'}
      </div>
    </div>
  );
};
const HabitCard: React.FC<{ scene: Scene; o: number }> = ({ scene, o }) => {
  if (o < 0.01) return null;
  const s = at(scene, 9, 0.05);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, background: C.bg }}>
      <Card x={130} y={140} w={1660} start={s} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>
        Paint reaches a cube only through a face. Touching at an edge doesn’t count.
      </Card>
      <PairMini ox={560} oy={690} edge={false} start={at(scene, 9, 0.45)} />
      <PairMini ox={1300} oy={690} edge start={at(scene, 9, 0.6)} />
      <Say x={620} y={745} start={at(scene, 9, 0.45)} center w={560} size={48} color={SLATE}>shares a face</Say>
      <Say x={1330} y={745} start={at(scene, 9, 0.6)} center w={560} size={48} color={SLATE}>touches at an edge</Say>
    </div>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Iso p={P7} grey tunnel="open" edge={1.2} />
    <EdgeLabels p={P7} pulse={at(scene, 0, 0.5)} />
    <QBlock sents={Q7} marks={[at(scene, 0, 0), at(scene, 1, 0)]} choices={false} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Iso p={P7} grey tunnel="open" edge={1.2} />
    <EdgeLabels p={P7} />
    <QBlock sents={Q7} choices={false} s={0.6} x={930} y={120} />
    <PauseWrap scene={scene} x={1700} y={520} k={0.8} />
  </Bg>
);

// ---------- variant-answer ----------
const V7 = 7;
const VCELL = 70;
const VG0X = 1155;
const VG0Y = 225;
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.78 * ease(f, at(scene, 4, 0), 12);
  const st: PeelState = {
    pe: ease(f, at(scene, 0, 0.12), 45),
    tun: ease(f, at(scene, 1, 0.3), 16),
    ghost: ease(f, at(scene, 1, 0.5), 14),
    pop: ease(f, at(scene, 1, 0.5), 26),
    wall: (d) => ease(f, at(scene, 2, 0.08 + 0.14 * (d - 1)), 12),
    wallFade: 0,
    popFade: 0,
  };
  const base = peelFx(P7, st);
  const rowsOut = 1 - ease(f, at(scene, 4, 0), 12);
  const gridIn = ease(f, at(scene, 4, 0.05), 14) * (1 - ease(f, at(scene, 6, 0), 12));
  const ringT = at(scene, 4, 0.35);
  const plusT = at(scene, 5, 0.2);
  const sliceFx = (x: number, z: number): SliceFx => {
    const o: SliceFx = {};
    const ring = x === 0 || x === 6 || z === 0 || z === 6;
    if (ring) o.fill = mix(WOOD, PAINT, ease(f, ringT + (x + z) * 1.5, 14));
    const plus = Math.abs(x - 3) + Math.abs(z - 3) === 1;
    if (plus && f >= plusT) o.fill = mix(WOOD, TUN, ease(f, plusT, 12));
    if (!ring && !plus && !(x === 3 && z === 3) && f >= at(scene, 5, 0.6)) o.mark = '✓';
    return o;
  };
  const strip = ease(f, at(scene, 6, 0.1), 14);
  const sliceStrip = (i: number) => (i === 0 || i === 6 ? mix(WOOD, PAINT, ease(f, at(scene, 6, 0.3), 14)) : WOOD);
  return (
    <Bg>
      <Iso p={P7} edge={1.2} tunnel="solid" fx={(x, d, z) => { const o = base(x, d, z); return dim < 1 ? { ...o, o: (o.o ?? 1) * dim } : o; }} late={(x, d, z) => x === 3 && z === 3 && d >= 1 && d <= 5} />
      <GhostCube p={P7} o={ease(f, at(scene, 0, 0.3), 20) * 0.8 * dim} />
      <div style={{ position: 'absolute', inset: 0, opacity: rowsOut }}>
        <Eq x={ROW_X} y={150} start={at(scene, 0, 0.75)} tex={'5 \\times 5 \\times 5 = 125'} />
        <Tag x={ROW_X} y={265} start={at(scene, 1, 0.2)}>7 long</Tag>
        <Tag x={ROW_X + 230} y={265} start={at(scene, 1, 0.5)}>5 inside</Tag>
        <Eq x={ROW_X} y={345} start={at(scene, 1, 0.8)} tex={'125 - 5'} />
        <Eq x={ROW_X} y={450} start={at(scene, 2, 0.6)} tex={'4 \\times 5 = 20'} />
        <Eq x={ROW_X} y={575} start={at(scene, 3, 0.35)} tex={'125 - 5 - 20 = {\\color{#21c45d}100}'} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: gridIn }}>
        <Slice n={7} cell={VCELL} x0={VG0X} y0={VG0Y} fx={sliceFx} fontSize={44} />
        <Svg o={ease(f, at(scene, 4, 0.7), 14)}>
          <rect x={VG0X + VCELL + 3} y={VG0Y + VCELL + 3} width={5 * VCELL - 6} height={5 * VCELL - 6} fill="none" stroke={DARK} strokeWidth={7} strokeDasharray="16 10" rx={8} />
        </Svg>
      </div>
      <Say x={SLOT_X} y={745} center start={at(scene, 4, 0.7)} end={at(scene, 5, 0)}>5 × 5 center</Say>
      <Tag x={1130} y={150} start={at(scene, 5, 0.2)} end={at(scene, 6, 0)} color={TUN}>plus sign: 5</Tag>
      <Eq x={1240} y={730} start={at(scene, 5, 0.45)} end={at(scene, 6, 0)} size={72} tex={'25 - 5 = 20'} />
      {strip > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: strip }}>
          <Svg>
            {range(7).map((i) => (
              <rect key={i} x={1010 + i * 120} y={330} width={100} height={140} rx={14} fill={sliceStrip(i)} stroke={DARK} strokeWidth={2} />
            ))}
          </Svg>
          <Tag x={1130} y={220} start={at(scene, 6, 0.1)}>7 slices</Tag>
          <Tag x={1130} y={500} start={at(scene, 6, 0.45)}>middle 5</Tag>
          <Eq x={1100} y={600} start={at(scene, 6, 0.65)} size={96} tex={'5 \\times 20 = {\\color{#21c45d}100}'} />
        </div>
      )}
      <Chime at={at(scene, 3, 0.97)} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => (
  <Card x={130} y={y} w={1660} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36, padding: '26px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>
    <div style={{ flex: '0 0 340px', height: 260 }} />
    <div>{children}</div>
  </Card>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 0, 0.1), 14);
  const b = ease(f, at(scene, 1, 0.1), 14);
  const so = 1 - ease(f, at(scene, 2, 0.1), 10);
  const MP: Proj = { n: 5, ox: 340, oy: 420, k: 0.38 };
  return (
    <Bg>
      <RecapRow y={130} start={at(scene, 0, 0.1)} icon={null}>
        Start with the hidden block: the cubes the outside paint can’t reach.
      </RecapRow>
      <RecapRow y={470} start={at(scene, 1, 0.1)} icon={null}>
        Then take away the tunnel, and every cube that shares a face with its walls.
      </RecapRow>
      <div style={{ opacity: a * so }}>
        <Iso p={MP} edge={1} tunnel="solid" fx={(x, d, z) => (inHidden(5, x, d, z) ? { base: WOOD } : { hide: true })} />
        <GhostCube p={MP} o={0.9} />
      </div>
      <div style={{ opacity: b * so }}>
        <Slice n={3} cell={72} x0={232} y0={520} fontSize={40} fx={(x, z) => (Math.abs(x - 1) + Math.abs(z - 1) === 1 ? { fill: TUN } : { fill: WOOD })} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the painted cube, tunnel glowing orange ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How many', 'stay', 'unpainted?']}>
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Iso
        p={P5}
        tunnel="open"
        edge={2.5}
        box={[200, 90, 740, 790]}
        fx={(x, d, z) => merge(outsidePaint(5, x, d, z, 1), tunnelPaint(5, x, d, z, 1))}
      />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox="200 90 740 790">
        <g transform="translate(700 235) rotate(30)">
          <rect x={-14} y={-130} width={28} height={110} rx={8} fill="#c9893c" stroke={DARK} strokeWidth={4} />
          <rect x={-22} y={-24} width={44} height={30} fill="#9aa0ad" stroke={DARK} strokeWidth={4} />
          <path d="M-22 6 L22 6 L16 56 L-16 56 Z" fill={PAINT} stroke={DARK} strokeWidth={4} />
        </g>
      </svg>
    </div>
  </ThumbFrame>
);
