import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cheese-hidden-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#c9cdd9';

const bump = (f: number, s: number, d = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

/** Plain text label at a screen point. */
const At: React.FC<{ p: [number, number]; start: number; end?: number; size?: number; color?: string; dx?: number; dy?: number; children: React.ReactNode }> = ({ p, start, end = INF, size = 56, color = GRN, dx = 0, dy = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: p[0] + dx, top: p[1] + dy, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>{children}</div>
  );
};

// ---------- the isometric block of cheese ----------
type Pal = { t: string; r: string; l: string; line: string };
const CHEESE: Pal = { t: '#ffe58a', r: '#ffd24d', l: '#f2b92b', line: '#8a5a00' };
const WAX: Pal = { t: '#dcd3ff', r: '#c6baff', l: '#ad9eff', line: '#4b3a9e' };
type Core = { i: [number, number]; j: [number, number]; k: [number, number] };
type Vec = [number, number, number];

/** Projection of box coordinates (i, j, k) with edge lengths u = [ux, uy, uz] per unit; box centred at (cx, cy). */
const proj = (n: Vec, u: Vec, cx: number, cy: number) => {
  const oy = cy - ((n[0] * u[0] + n[1] * u[1]) * 0.5 - n[2] * u[2]) / 2;
  return (i: number, j: number, k: number): [number, number] => [cx + (i * u[0] - j * u[1]) * 0.866, oy + (i * u[0] + j * u[1]) * 0.5 - k * u[2]];
};
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');

/** n = cells per axis (1,1,1 = a plain block). grid = cell-line opacity, shell = cheese opacity, core = see-through inner block. */
const Cuboid: React.FC<{ n: Vec; u: Vec; cx: number; cy: number; pal?: Pal; grid?: number; shell?: number; core?: Core; coreOp?: number; topC?: (i: number, j: number) => string | undefined; op?: number }> = ({
  n, u, cx, cy, pal = CHEESE, grid = 1, shell = 1, core, coreOp = 0, topC, op = 1,
}) => {
  const P = proj(n, u, cx, cy);
  const sw = Math.max(2, Math.min(u[0], u[1], u[2]) / 22);
  const plain = n[0] === 1 && n[1] === 1 && n[2] === 1;
  const so = plain ? 1 : grid;
  const cell = (q: [number, number][], fill: string, key: string, fo = shell) => (
    <polygon key={key} points={pts(q)} fill={fill} fillOpacity={fo} stroke={pal.line} strokeOpacity={0.55 * so * shell + (plain ? 0.2 : 0)} strokeWidth={sw} strokeLinejoin="round" />
  );
  const faces: React.ReactNode[] = [];
  for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++) faces.push(cell([P(n[0], j, k), P(n[0], j + 1, k), P(n[0], j + 1, k + 1), P(n[0], j, k + 1)], pal.r, `r${j}-${k}`));
  for (let i = 0; i < n[0]; i++) for (let k = 0; k < n[2]; k++) faces.push(cell([P(i, n[1], k), P(i + 1, n[1], k), P(i + 1, n[1], k + 1), P(i, n[1], k + 1)], pal.l, `l${i}-${k}`));
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) faces.push(cell([P(i, j, n[2]), P(i + 1, j, n[2]), P(i + 1, j + 1, n[2]), P(i, j + 1, n[2])], topC?.(i, j) ?? pal.t, `t${i}-${j}`));
  const cf: React.ReactNode[] = [];
  if (core && coreOp > 0) {
    const [i0, i1] = core.i, [j0, j1] = core.j, [k0, k1] = core.k;
    const q = (a: [number, number][], fill: string, key: string) => <polygon key={key} points={pts(a)} fill={fill} fillOpacity={0.9 * coreOp} stroke="#fff" strokeOpacity={0.7 * coreOp} strokeWidth={sw} />;
    for (let i = i0; i < i1; i++) for (let k = k0; k < k1; k++) cf.push(q([P(i, j1, k), P(i + 1, j1, k), P(i + 1, j1, k + 1), P(i, j1, k + 1)], '#6a50ee', `cl${i}-${k}`));
    for (let j = j0; j < j1; j++) for (let k = k0; k < k1; k++) cf.push(q([P(i1, j, k), P(i1, j + 1, k), P(i1, j + 1, k + 1), P(i1, j, k + 1)], '#7b61ff', `cr${j}-${k}`));
    for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) cf.push(q([P(i, j, k1), P(i + 1, j, k1), P(i + 1, j + 1, k1), P(i, j + 1, k1)], '#9b86ff', `ct${i}-${j}`));
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op }} width={1920} height={1080}>
      <g>{cf}</g>
      <g>{faces}</g>
    </svg>
  );
};

// plain block, drawn OFF scale on purpose (true edges would be 3 : 5 : 7); k scales the whole drawing
const plainU = (k = 1): Vec => [240 * k, 288 * k, 180 * k]; // i = 40 cm, j = 56 cm, vertical = 24 cm
const ONE: Vec = [1, 1, 1];
const Plain: React.FC<{ cx: number; cy: number; k?: number; pal?: Pal; op?: number }> = ({ cx, cy, k = 1, pal = CHEESE, op = 1 }) => (
  <Cuboid n={ONE} u={plainU(k)} cx={cx} cy={cy} pal={pal} op={op} />
);
/** Length labels on the plain block: vertical, i edge (front-left), j edge (front-right). */
const Lens: React.FC<{ cx: number; cy: number; k?: number; texts: [string, string, string]; hot?: number[]; start?: number; size?: number; color?: string; op?: number }> = ({ cx, cy, k = 1, texts, hot = [], start = 0, size = 52, color = VIO, op = 1 }) => {
  const f = useCurrentFrame();
  const P = proj(ONE, plainU(k), cx, cy);
  const pos: [number, number][] = [
    ((p) => [p[0] + 78, p[1]] as [number, number])(P(1, 0, 0.5)),
    ((p) => [p[0] - 24, p[1] + 52] as [number, number])(P(0.5, 1, 0)),
    ((p) => [p[0] + 40, p[1] + 52] as [number, number])(P(1, 0.5, 0)),
  ];
  return (
    <>
      {texts.map((t, a) => {
        const pulse = hot[a] === undefined ? 0 : bump(f, hot[a], 26);
        return (
          <div key={a} style={{ position: 'absolute', left: pos[a][0], top: pos[a][1], transform: `translate(-50%, -50%) scale(${1 + 0.3 * pulse})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 10) * op, textShadow: '0 0 6px #fff, 0 0 6px #fff' }}>{t}</div>
        );
      })}
    </>
  );
};

// ---------- question card and the five choices ----------
const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft},${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; m?: { dims?: number; largest?: number; nofaces?: number } }> = ({ x, y, w, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A <Mk on={m.dims ?? INF}>24 cm by 40 cm by 56 cm</Mk> block of cheese is cut into the <Mk on={m.largest ?? INF}>largest possible identical cubes</Mk> with whole-number edges. How many of the cubes <Mk on={m.nofaces ?? INF}>have no face on the outside</Mk> of the block?
    </div>
  );
};
const CHOICES = ['8', '15', '35', '90', '105'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; redAt?: (number | undefined)[]; start?: number; size?: number }> = ({ x, y, pulses = [], greenAt = INF, redAt = [], start = 0, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 1 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= (redAt[i] as number);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const BX = 480, BY = 470;

const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const P = proj(ONE, plainU(), 960, 470);
  const flick = (a: number, ph: number) => 0.25 + 0.55 * Math.abs(Math.sin((f + ph) / 9)) * (a);
  // dashed cut marks: a few irregular strokes, never a countable grid
  const t1 = [P(0.3, 0.2, 1), P(0.3, 0.9, 1)], t2 = [P(0.7, 0.1, 1), P(0.7, 0.75, 1)], t3 = [P(0.2, 0.55, 1), P(0.9, 0.55, 1)];
  const r1 = [P(1, 0.45, 0), P(1, 0.45, 1)], l1 = [P(0.6, 1, 0), P(0.6, 1, 1)], l2 = [P(0.25, 1, 0), P(0.25, 1, 1)];
  return (
    <>
      <Plain cx={960} cy={470} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[[t1, 0, 1], [t2, 20, 1], [t3, 40, 1], [r1, 10, 1], [l1, 30, 1], [l2, 50, 1]].map(([s, ph], i) => {
          const q = s as [number, number][];
          return <line key={i} x1={q[0][0]} y1={q[0][1]} x2={q[1][0]} y2={q[1][1]} stroke="#8a5a00" strokeWidth={6} strokeDasharray="16 14" strokeLinecap="round" opacity={flick(1, ph as number) * ease(f, 8 + i * 4, 10)} />;
        })}
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const pulses = [0.1, 0.32, 0.55, 0.72, 0.88].map((t) => at(scene, 4, t));
  const hot = [at(scene, 1, 0.55), at(scene, 1, 0.68), at(scene, 1, 0.82)];
  return (
    <>
      <Plain cx={lerp(960, 380, k)} cy={lerp(470, 400, k)} k={lerp(1, 0.9, k)} />
      <Lens cx={lerp(960, 380, k)} cy={lerp(470, 400, k)} k={lerp(1, 0.9, k)} texts={['24', '40', '56']} hot={hot} start={at(scene, 1, 0.45)} />
      <QCard x={760} y={130} w={1100} m={{ dims: at(scene, 1, 0.5), largest: L2, nofaces: L3 }} />
      <ChoiceRow x={760} y={540} pulses={pulses} start={L4 - 4} />
      <Win from={L2} to={L3}>
        <Cuboid n={ONE} u={[40, 40, 40]} cx={330} cy={745} />
        <Chip x={450} y={705} start={L2 + 10} color={GRN} soft size={48}>largest, identical</Chip>
      </Win>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const k = ease(f, L1, 20);
  return (
    <>
      <Plain cx={BX + 60} cy={BY} op={1 - 0.5 * k} />
      <Chip x={1000} y={250} start={at(scene, 0, 0.1)} color={GRN} soft size={56}>nothing left over</Chip>
      <Chip x={1000} y={400} start={at(scene, 0, 0.62)} color={VIO} soft size={56}>each length fits exactly</Chip>
      <Chip x={1000} y={580} start={at(scene, 1, 0.45)} color={VIO} size={56}>no face on the outside</Chip>
      {f >= L1 && <div style={{ position: 'absolute', left: BX + 60, top: BY - 70, transform: `translate(-50%, -50%) scale(${pop(f, L1)})`, fontSize: 190, fontWeight: 900, color: VIO, textShadow: '0 0 18px #fff, 0 0 18px #fff', lineHeight: 1 }}>?</div>}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} />
    <ChoiceRow x={60} y={560} />
    <Plain cx={1600} cy={215} k={0.35} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const G: Vec = [5, 7, 3]; // i = 40 cm / 8 = 5, j = 56 cm / 8 = 7, vertical = 24 cm / 8 = 3
const GU: Vec = [46, 46, 46];
const CORE: Core = { i: [1, 4], j: [1, 6], k: [1, 2] };
const GridLens: React.FC<{ cx: number; cy: number; start: number[]; texts?: [string, string, string]; color?: string; end?: number }> = ({ cx, cy, start, texts = ['3', '5', '7'], color = VIO, end = INF }) => {
  const P = proj(G, GU, cx, cy);
  const a = P(G[0], 0, G[2] / 2), b = P(G[0] / 2, G[1], 0), c = P(G[0], G[1] / 2, 0);
  return (
    <>
      <At p={[a[0] + 44, a[1] - 10]} start={start[0]} end={end} color={color}>{texts[0]}</At>
      <At p={[b[0] - 30, b[1] + 52]} start={start[1]} end={end} color={color}>{texts[1]}</At>
      <At p={[c[0] + 50, c[1] + 40]} start={start[2]} end={end} color={color}>{texts[2]}</At>
    </>
  );
};

const Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const sw = ease(f, at(scene, 3, 0.3), 18);
  const divs = [1, 2, 4, 8];
  const d0 = at(scene, 1, 0.55);
  const e8 = at(scene, 2, 0.05);
  return (
    <>
      <Plain cx={BX} cy={BY} op={1 - sw} />
      <Lens cx={BX} cy={BY} texts={['24', '40', '56']} op={1 - sw} />
      <Cuboid n={G} u={GU} cx={BX} cy={BY} op={sw} grid={1} />
      <GridLens cx={BX} cy={BY} start={[at(scene, 3, 0.35), at(scene, 3, 0.65), at(scene, 3, 0.95)]} />
      <Win from={0} to={L3}>
        <Label x={1000} y={170} center={false} start={at(scene, 0, 0.5)} size={56} color={C.muted}>a cube's edge divides</Label>
        <Eq x={1000} y={240} start={at(scene, 0, 0.62)} tex={T`24, \; 40, \; 56`} size={72} />
        <Label x={1000} y={360} center={false} start={L1} size={52} color={C.muted}>divides both 24 and 40:</Label>
        {divs.map((v, i) => (
          <Chip key={v} x={1000 + i * 170} y={445} start={d0 + i * 8} color={v === 8 && f >= e8 ? OK : VIO} soft={!(v === 8 && f >= e8)} size={64}>{v}</Chip>
        ))}
        <Eq x={1000} y={580} start={e8 + 6} tex={T`56 = 7 \times 8`} size={72} />
        <Chip x={1000} y={700} start={at(scene, 2, 0.62)} color={OK} size={60}>edge = 8 cm</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <Eq x={1000} y={190} start={at(scene, 3, 0.28)} tex={T`24 \div 8 = 3`} size={68} />
        <Eq x={1000} y={310} start={at(scene, 3, 0.52)} tex={T`40 \div 8 = 5`} size={68} />
        <Eq x={1000} y={430} start={at(scene, 3, 0.78)} tex={T`56 \div 8 = 7`} size={68} />
        <Eq x={1000} y={600} start={L4 + 8} tex={T`3 \times 5 \times 7`} size={96} color={VIO} />
        <Label x={1000} y={730} center={false} start={L4 + 22} size={52} color={C.muted}>cubes in the block</Label>
      </Win>
    </>
  );
};

const Peel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const coreK = ease(f, at(scene, 0, 0.4), 24);
  const P = proj(G, GU, BX, BY);
  const a = P(G[0], 0, G[2] / 2), b = P(G[0] / 2, G[1], 0), c = P(G[0], G[1] / 2, 0);
  const end = scene.lines[4].from + scene.lines[4].frames - 2;
  const ans = at(scene, 4, 0.05);
  const rows = [T`3 \to 1`, T`5 \to 3`, T`7 \to 5`];
  return (
    <>
      <Cuboid n={G} u={GU} cx={BX} cy={BY} shell={1 - 0.78 * coreK} core={CORE} coreOp={coreK} />
      {[[a[0] + 70, a[1] - 10], [b[0] - 50, b[1] + 52], [c[0] + 70, c[1] + 40]].map((p, i) => (
        <At key={i} p={[p[0], p[1]]} start={L1 + i * 8} end={L2} color={GRN}>− 2</At>
      ))}
      {rows.map((tx, i) => <Eq key={i} x={1000} y={170 + i * 120} start={at(scene, 2, 0.1 + i * 0.3)} tex={tx} size={72} color={i === 0 ? VIO : C.ink} />)}
      <Eq x={1000} y={560} start={L3 + 20} end={ans} tex={T`1 \times 3 \times 5 = ?`} size={72} />
      <Eq x={1000} y={560} start={ans} tex={T`1 \times 3 \times 5 = \textcolor{#21c45d}{15}`} size={72} />
      <ChoiceRow x={1000} y={760} size={44} start={ans - 4} greenAt={ans + 6} />
      <Badge x={1700} y={330} value="15" start={ans} />
      <Confetti x={1700} y={330} start={ans} seed={3} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L4}</span>
    </>
  );
};

// ---------- solution 2: slabs ----------
const SU: Vec = [44, 44, 44];
const SN: Vec = [5, 7, 1];
const Slabs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const spread = ease(f, at(scene, 0, 0.45), 30);
  const grey = ease(f, at(scene, 1, 0.55), 14);
  const m = ease(f, L2, 20);
  const ringA = at(scene, 3, 0.2), ringB = at(scene, 3, 0.5);
  const inner = ease(f, L4, 14);
  const ringOn = (i: number, j: number) => i === 0 || i === 4 || j === 0 || j === 6;
  const topM = (i: number, j: number) => {
    if (f >= L4 && !ringOn(i, j)) return `rgba(123,97,255,${0.35 + 0.55 * inner})`;
    if (f >= ringA && (i === 0 || i === 4)) return '#ffb14a';
    if (f >= ringB && (j === 0 || j === 6) && ringOn(i, j)) return '#ff8a3d';
    if (f >= at(scene, 2, 0.6) && ringOn(i, j)) return '#ffd9a0';
    return undefined;
  };
  const out = ease(f, L5, 12);
  const greySlab = () => GREY;
  const CY = 400;
  const slabs = [0, 1, 2].map((k) => {
    const cxk = k === 1 ? lerp(960, BX, m) : 960 + (k - 1) * 560 * spread;
    const cyk = k === 1 ? lerp(CY, 470, m) : CY;
    const dim = k === 1 ? 1 : 1 - m;
    return { k, cxk, cyk, dim: dim * (1 - out) };
  });
  // stacked: one block (cuboid k = 3 layers); spread: three flat slabs
  const stackedCx = 960, stackedCy = CY;
  return (
    <>
      {spread < 0.02 && <Cuboid n={[5, 7, 3]} u={SU} cx={stackedCx} cy={stackedCy} />}
      {spread >= 0.02 && slabs.map(({ k, cxk, cyk, dim }) => {
        // vertical position: slab k rests at height k*SU*(1-spread) above its own flat base so the slide starts from the stack
        const rise = (k - 1) * SU[2] * (1 - spread) * 1;
        return (
          <Cuboid key={k} n={SN} u={SU} cx={cxk} cy={cyk - rise}
            pal={(k === 0 || k === 2) && grey > 0 ? { t: GREY, r: '#aeb3c4', l: '#9aa0b4', line: '#5b6178' } : CHEESE}
            op={dim} topC={k === 1 ? topM : (k === 0 || k === 2) ? (grey > 0 ? greySlab : undefined) : undefined} />
        );
      })}
      <Win from={L1} to={L2}>
        <Label x={400} y={190} start={at(scene, 1, 0.3)} size={52} weight={900}>bottom</Label>
        <Label x={1520} y={190} start={at(scene, 1, 0.3)} size={52} weight={900}>top</Label>
        <Label x={960} y={190} start={at(scene, 1, 0.75)} size={52} weight={900} color={VIO}>middle</Label>
        <Label x={400} y={620} start={at(scene, 1, 0.3)} size={52} color={C.muted}>outside</Label>
        <Label x={1520} y={620} start={at(scene, 1, 0.3)} size={52} color={C.muted}>outside</Label>
        <Label x={960} y={620} start={at(scene, 1, 0.75)} size={52} color={VIO}>can hide some</Label>
      </Win>
      <Eq x={1000} y={170} start={at(scene, 2, 0.5)} tex={T`5 \times 7 = 35`} size={72} />
      <Eq x={1000} y={300} start={ringA} tex={T`2 \times 7 = 14`} size={64} color={AMB} />
      <Eq x={1000} y={410} start={ringB} tex={T`2 \times 3 = 6`} size={64} color="#e8741f" />
      <Eq x={1000} y={520} start={at(scene, 3, 0.8)} tex={T`14 + 6 = 20`} size={64} />
      <Eq x={1000} y={650} start={L4 + 6} tex={T`35 - 20 = \textcolor{#21c45d}{15}`} size={80} />
      {out > 0 && <Cuboid n={[5, 7, 3]} u={SU} cx={BX} cy={470} op={out} />}
      <Chip x={BX} y={700} center start={L5 + 20} color={VIO} size={52}>3 cubes thick</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const TX = (i: number) => 120 + i * 340;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const red = [at(scene, 0, 0.1), undefined, at(scene, 1, 0.1), at(scene, 3, 0.1), at(scene, 2, 0.1)] as (number | undefined)[];
  const topC = () => (f >= L1 + 20 ? 'rgba(239,67,67,0.55)' : undefined);
  return (
    <>
      {CHOICES.map((c, i) => {
        const r = red[i] !== undefined && f >= (red[i] as number);
        return (
          <div key={i} style={{ position: 'absolute', left: TX(i), top: 160, width: 310, textAlign: 'center', whiteSpace: 'nowrap', background: r ? RED : C.card, color: r ? '#fff' : C.ink, borderRadius: 22, padding: '8px 0', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', ...fadeUp(f, 0, 10) }}>
            <span style={{ color: r ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
      <Win from={0} to={L1}>
        <Cuboid n={ONE} u={[130, 130, 130]} cx={BX} cy={560} />
        <Chip x={900} y={560} start={at(scene, 0, 0.15)} color={RED} soft size={56}>8 cm = the edge</Chip>
        <Eq x={900} y={420} start={at(scene, 0, 0.6)} tex={T`8 \text{ cm} \ne \text{a number of cubes}`} size={56} />
      </Win>
      <Win from={L1} to={L2}>
        <Cuboid n={G} u={[34, 34, 34]} cx={BX} cy={560} topC={topC} />
        <Eq x={900} y={420} start={at(scene, 1, 0.5)} tex={T`5 \times 7 = 35`} size={72} />
        <Chip x={900} y={560} start={at(scene, 1, 0.65)} color={RED} soft size={52}>all on the outside</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Cuboid n={G} u={[34, 34, 34]} cx={BX} cy={560} />
        <Eq x={900} y={420} start={at(scene, 2, 0.45)} tex={T`3 \times 5 \times 7 = 105`} size={72} />
        <Chip x={900} y={560} start={at(scene, 2, 0.75)} color={RED} soft size={52}>every cube, hidden or not</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Cuboid n={G} u={[34, 34, 34]} cx={BX} cy={560} shell={0.3} core={CORE} coreOp={1} />
        <Eq x={900} y={420} start={at(scene, 3, 0.5)} tex={T`105 - 15 = 90`} size={72} />
        <Chip x={900} y={560} start={at(scene, 3, 0.62)} color={RED} soft size={52}>cubes that touch the outside</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={300} y={400} start={at(scene, 4, 0.2)} tex={T`3 - 1,\; 5 - 1,\; 7 - 1`} size={64} color={C.muted} />
        <Eq x={300} y={520} start={at(scene, 4, 0.5)} tex={T`2 \times 4 \times 6 = \textcolor{#ef4343}{48}`} size={80} />
        <Chip x={300} y={660} start={at(scene, 4, 0.7)} color={RED} soft size={52}>take two, not one</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const WaxCard: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const h = pause ? 0 : at(scene, 1, 0.1);
  return (
    <>
      <Plain cx={pause ? 440 : 480} cy={pause ? 470 : 470} k={0.9} pal={WAX} />
      <Lens cx={pause ? 440 : 480} cy={470} k={0.9} texts={['36', '45', '54']} start={pause ? 0 : at(scene, 0, 0.35)} />
      <div style={{ position: 'absolute', left: 900, top: pause ? 100 : 190, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        A block of wax, 36 cm by 45 cm by 54 cm, cut into the largest identical cubes. How many have <span style={{ fontWeight: 900, color: VIO }}>no outside face</span>?
      </div>
      <span style={{ display: 'none' }}>{h}</span>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <WaxCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <WaxCard scene={scene} pause />
    <Countdown scene={scene} seconds={5} x={1400} y={680} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const ans = at(scene, 3, 0.05);
  const end = scene.lines[3].from + scene.lines[3].frames - 2;
  const V4: Vec = [5, 6, 4];
  const core: Core = { i: [1, 4], j: [1, 5], k: [1, 3] };
  const ck = ease(f, L2, 22);
  return (
    <>
      <Eq x={100} y={170} start={at(scene, 0, 0.5)} tex={T`45 - 36 = 9`} size={72} />
      <Label x={100} y={268} center={false} start={at(scene, 0, 0.75)} size={38} color={C.muted}>the extra 9 is a whole number of edges</Label>
      <Eq x={100} y={320} start={at(scene, 1, 0.3)} tex={T`36 \div 9 = 4, \; 45 \div 9 = 5, \; 54 \div 9 = 6`} size={52} color={C.muted} />
      <Eq x={100} y={430} start={at(scene, 1, 0.6)} tex={T`4 \times 5 \times 6`} size={80} color={VIO} />
      <Eq x={100} y={570} start={L2 + 20} end={ans} tex={T`2 \times 3 \times 4 = ?`} size={80} />
      <Eq x={100} y={570} start={ans} tex={T`2 \times 3 \times 4 = \textcolor{#21c45d}{24}`} size={80} />
      <Win from={L1 + 20} to={INF}>
        <Cuboid n={V4} u={[40, 40, 40]} cx={1450} cy={400} shell={1 - 0.78 * ck} core={core} coreOp={ck} pal={WAX} />
      </Win>
      <Badge x={1450} y={700} value="24" start={ans} />
      <Confetti x={1450} y={700} start={ans} seed={9} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L3}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const b = ease(f, at(scene, 1, 0.15), 20);
  return (
    <>
      <Label x={960} y={200} start={at(scene, 0, 0.1)} end={L1} size={72} weight={900}>largest cube that fits</Label>
      <Chip x={960} y={340} center start={at(scene, 0, 0.55)} end={L1} color={VIO} soft size={62}>count in cubes, not cm</Chip>
      <Win from={L1} to={L2}>
        <Cuboid n={G} u={[40, 40, 40]} cx={560} cy={600} shell={1 - 0.78 * b} core={CORE} coreOp={b} />
        <Eq x={1100} y={420} start={at(scene, 1, 0.25)} tex={T`-2, \; -2, \; -2`} size={80} color={GRN} />
        <Label x={1100} y={560} center={false} start={at(scene, 1, 0.7)} size={72} weight={900}>then multiply</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-edge': Edge,
  'sol1-peel': Peel,
  sol2: Slabs,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the plain off-scale cheese block with a "?" in it. No grid, no core, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What\u2019s', <span key="o" style={{ color: RED }}>Inside?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: -(960 - 330), top: -(470 - 300), width: 1920, height: 1080 }}>
        <Plain cx={960} cy={470} k={1.1} />
        <div style={{ position: 'absolute', left: 960, top: 400, transform: 'translate(-50%, -50%)', fontSize: 240, fontWeight: 900, color: VIO, textShadow: '0 0 22px #fff, 0 0 22px #fff', lineHeight: 1 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
