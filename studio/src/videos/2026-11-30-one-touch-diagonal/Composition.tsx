import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-one-touch-diagonal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const MUT = '#c4c9d6';
const ABOVE = '#e0559a'; // pieces above the line

type Pt = [number, number];
type G = { c: number; ox: number; oy: number; n: number };
const px = (g: G, p: Pt): Pt => [g.ox + g.c * p[0], g.oy - g.c * p[1]];

const G5: G = { c: 115, ox: 170, oy: 780, n: 5 };
const G6: G = { c: 96, ox: 170, oy: 780, n: 6 };

// corners of the example paths (y up)
const GOOD: Pt[] = [[0, 0], [2, 0], [2, 4], [3, 4], [3, 5], [5, 5]];
const GOOD1: Pt[] = [[0, 0], [2, 0], [2, 2]];
const GOOD2: Pt[] = [[2, 2], [2, 4], [3, 4], [3, 5], [5, 5]];
const BAD: Pt[] = [[0, 0], [1, 0], [1, 1], [3, 1], [3, 5], [5, 5]];
const NEVER: Pt[] = [[0, 0], [5, 0], [5, 5]];

/** steps string (R/U) -> every lattice point visited */
const steps = (s: string): Pt[] => {
  const out: Pt[] = [[0, 0]];
  for (const ch of s) {
    const [x, y] = out[out.length - 1];
    out.push(ch === 'R' ? [x + 1, y] : [x, y + 1]);
  }
  return out;
};
const mir = (s: string) => s.replace(/[RU]/g, (c) => (c === 'R' ? 'U' : 'R'));
const spaced = (s: string) => s.split('').join(' ');

// ---------- timing ----------
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));
const cum = (pts: Pt[]) => {
  const l = [0];
  for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]));
  return l.map((v) => v / l[l.length - 1]);
};

// ---------- html blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number; r?: number }> = ({ x, y, value, start, end = INF, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (value.length > 2 ? 0.8 : 1), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
/** one slot card: "size k" + count (or ?) */
const Slot: React.FC<{ x: number; y: number; w?: number; label: string; value: string; start: number; fill?: number; end?: number }> = ({ x, y, w = 225, label, value, start, fill = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const done = f >= fill;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 120, boxSizing: 'border-box', background: '#fff', border: `5px solid ${done ? GRN : MUT}`, borderRadius: 24, textAlign: 'center', opacity: vis(f, start, end), transform: `scale(${done ? 1 + 0.12 * Math.max(0, 1 - (f - fill) / 10) : 1})` }}>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, lineHeight: 1.1, marginTop: 8 }}>{label}</div>
      <div style={{ fontSize: 56, fontWeight: 900, color: done ? GRN : MUT, lineHeight: 1.05 }}>{done ? value : '?'}</div>
    </div>
  );
};

// ---------- svg blocks ----------
const Board: React.FC<{ g: G; lineAt?: number; labels?: boolean; dot?: number; dr?: number; sw?: number; end?: number; op?: number; from?: number }> = ({ g, lineAt = -30, labels = true, dot = 5, dr = 12, sw = 6, end = INF, op = 1, from = -INF }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const lp = ease(f, lineAt, 22);
  const [x0, y0] = px(g, [0, 0]);
  const [x1, y1] = px(g, [g.n, g.n]);
  const o = op * (1 - ease(f, end - 8, 8));
  return (
    <g opacity={o}>
      {Array.from({ length: g.n + 1 }, (_, i) => {
        const a = px(g, [i, 0]), b = px(g, [i, g.n]), c = px(g, [0, i]), d = px(g, [g.n, i]);
        return (
          <g key={i} stroke="#dfe3ec" strokeWidth={dot > 4 ? 2 : 1.5}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} />
          </g>
        );
      })}
      {lp > 0 && <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * lp} y2={y0 + (y1 - y0) * lp} stroke={VIO} strokeWidth={sw} strokeDasharray="16 12" strokeLinecap="round" />}
      {Array.from({ length: (g.n + 1) * (g.n + 1) }, (_, k) => {
        const x = k % (g.n + 1), y = Math.floor(k / (g.n + 1));
        const [cx, cy] = px(g, [x, y]);
        const diag = x === y && x > 0 && x < g.n;
        return diag ? <circle key={k} cx={cx} cy={cy} r={dr} fill="#fff" stroke={VIO} strokeWidth={dr > 8 ? 5 : 3} /> : <circle key={k} cx={cx} cy={cy} r={x === y ? dr * 0.8 : dot} fill={x === y ? VIO : '#aeb5c6'} />;
      })}
      {labels && (
        <g fontSize={40} fontWeight={900} fill={C.ink}>
          <text x={x0 - 28} y={y0 + 56}>(0,0)</text>
          <text x={x1 + 22} y={y1 - 6}>({g.n},{g.n})</text>
          {lp > 0.95 && <text x={x1 + 22} y={y1 + 44} fill={VIO}>y = x</text>}
        </g>
      )}
    </g>
  );
};
const Route: React.FC<{ g: G; pts: Pt[]; color?: string; start: number; dur?: number; end?: number; w?: number; op?: number; dash?: string }> = ({ g, pts, color = OK, start, dur = 40, end = INF, w = 9, op = 1, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = Math.min(1, (f - start) / Math.max(1, dur));
  const cu = cum(pts);
  return (
    <g opacity={op * (1 - ease(f, end - 8, 8))} strokeLinecap="round">
      {pts.slice(0, -1).map((a, i) => {
        const p = Math.max(0, Math.min(1, (t - cu[i]) / (cu[i + 1] - cu[i])));
        if (p <= 0) return null;
        const [ax, ay] = px(g, a);
        const [bx, by] = px(g, pts[i + 1]);
        return <line key={i} x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} />;
      })}
    </g>
  );
};
const Dot: React.FC<{ g: G; p: Pt; r?: number; color: string; start: number; end?: number; ring?: boolean; halo?: boolean; sw?: number }> = ({ g, p, r = 16, color, start, end = INF, ring = false, halo = false, sw = 7 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  const [cx, cy] = px(g, p);
  return (
    <g opacity={vis(f, start, end)}>
      {halo && <circle cx={cx} cy={cy} r={r + 12 + 7 * Math.sin((f - start) / 5)} fill={color} opacity={0.25} />}
      {ring ? <circle cx={cx} cy={cy} r={r * s} fill="none" stroke={color} strokeWidth={sw} /> : <circle cx={cx} cy={cy} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />}
    </g>
  );
};
const Num: React.FC<{ g: G; p: Pt; text: string; start: number; end?: number; size?: number; color?: string; bg?: string }> = ({ g, p, text, start, end = INF, size = 44, color = C.ink, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [cx, cy] = px(g, p);
  const s = pop(f, start);
  return (
    <g opacity={vis(f, start, end)} transform={`translate(${cx} ${cy}) scale(${s})`}>
      <circle r={size * 0.78} fill={bg} stroke={color} strokeWidth={4} />
      <text y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{text}</text>
    </g>
  );
};
const Cross: React.FC<{ g: G; p: Pt; size?: number; start: number; end?: number; color?: string }> = ({ g, p, size = 40, start, end = INF, color = MUT }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = px(g, p);
  const a = ease(f, start, 8);
  const h = size / 2;
  return (
    <g opacity={vis(f, start, end)} stroke={color} strokeWidth={9} strokeLinecap="round">
      <line x1={x - h} y1={y - h} x2={x - h + size * a} y2={y - h + size * a} />
      <line x1={x + h} y1={y - h} x2={x + h - size * a} y2={y - h + size * a} />
    </g>
  );
};
const Arrow: React.FC<{ g: G; a: Pt; b: Pt; color: string; start: number; end?: number; w?: number }> = ({ g, a, b, color, start, end = INF, w = 10 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const [ax, ay] = px(g, a);
  const [bx0, by0] = px(g, b);
  const bx = ax + (bx0 - ax) * p, by = ay + (by0 - ay) * p;
  const ang = Math.atan2(by0 - ay, bx0 - ax);
  const hx = (k: number) => bx - 30 * Math.cos(ang + k), hy = (k: number) => by - 30 * Math.sin(ang + k);
  return (
    <g opacity={vis(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={ax} y1={ay} x2={bx} y2={by} />
      <path d={`M ${hx(0.5)} ${hy(0.5)} L ${bx} ${by} L ${hx(-0.5)} ${hy(-0.5)}`} />
    </g>
  );
};
/** shaded rectangle between two lattice points */
const Shade: React.FC<{ g: G; a: Pt; b: Pt; color: string; start: number; end?: number }> = ({ g, a, b, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [ax, ay] = px(g, a);
  const [bx, by] = px(g, b);
  return <rect x={Math.min(ax, bx)} y={Math.min(ay, by)} width={Math.abs(bx - ax)} height={Math.abs(by - ay)} fill={color} opacity={0.2 * vis(f, start, end)} stroke={color} strokeWidth={4} strokeOpacity={vis(f, start, end)} rx={4} />;
};

/** A mini grid (m x m) with an optional route and a label under it. */
type MiniPath = { pts: Pt[]; color: string; start: number; dur?: number; w?: number; dash?: string; op?: number };
const Mini: React.FC<{ m: number; x: number; y: number; u: number; start: number; end?: number; paths?: MiniPath[]; label?: string; labelColor?: string; sub?: string; subColor?: string; labelStart?: number; touch?: Pt[] }> = ({ m, x, y, u, start, end = INF, paths = [], label, labelColor = C.ink, sub, subColor = C.muted, labelStart, touch = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g: G = { c: u, ox: x, oy: y + m * u, n: m };
  const o = vis(f, start, end);
  return (
    <>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <rect x={x} y={y} width={m * u} height={m * u} fill="#fff" stroke={MUT} strokeWidth={3} rx={4} />
        <Board g={g} lineAt={start} labels={false} dot={3} dr={7} sw={4} />
        {paths.map((p, i) => <Route key={i} g={g} pts={p.pts} color={p.color} start={p.start} dur={p.dur ?? 30} w={p.w ?? 9} dash={p.dash} op={p.op ?? 1} />)}
        {touch.map((p, i) => <Dot key={i} g={g} p={p} color={RED} start={start + 20} r={13} halo />)}
      </svg>
      {label && <div style={{ position: 'absolute', left: x, width: m * u, top: y + m * u + 10, textAlign: 'center', fontSize: 38, fontWeight: 900, color: labelColor, opacity: o * (labelStart === undefined ? 1 : ease(f, labelStart, 8)), whiteSpace: 'nowrap' }}>{label}</div>}
      {sub && <div style={{ position: 'absolute', left: x, width: m * u, top: y + m * u + 56, textAlign: 'center', fontSize: 38, fontWeight: 800, color: subColor, opacity: o, whiteSpace: 'nowrap' }}>{sub}</div>}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = tf(scene, 0, 'Never touch'), b = tf(scene, 0, 'touch it exactly once');
  return (
    <>
      <Svg>
        <Board g={G5} lineAt={-30} />
        <Route g={G5} pts={NEVER} color={BLU} start={a} dur={34} w={12} />
        <Route g={G5} pts={GOOD} color={OK} start={b} dur={44} w={12} />
        <Dot g={G5} p={[2, 2]} color={AMB} r={20} halo start={b + 22} />
      </Svg>
      <Chip x={1380} y={250} start={a + 4} color={BLU} size={68} center>Never touch</Chip>
      <Label x={1380} y={390} start={b} size={150} color={C.muted}>?</Label>
      <Chip x={1380} y={580} start={b + 8} color={OK} size={68} center>Touch once</Chip>
      <Chip x={1380} y={750} start={at(scene, 1, 0.5)} color={AMB} size={68} center>Guess now!</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ch = ['28', '40', '56', '84', '112'];
  const ph = ['twenty-eight', 'forty', 'fifty-six', 'eighty-four', 'one hundred twelve'];
  return (
    <>
      <Svg>
        <Board g={G5} lineAt={-30} />
      </Svg>
      <TexAt x={900} y={150} start={4} tex={String.raw`(0,0)\ \to\ (5,5)`} size={64} />
      <Label x={900} y={270} start={8} center={false} size={50}>Each step: 1 unit right or 1 unit up</Label>
      <Box x={900} y={380} w={960} start={12} color={VIO}>
        <div>How many paths touch <Tex tex="y=x" size={52} /> at exactly one point?</div>
        <div style={{ fontSize: 40, color: C.muted }}>(not counting the two ends)</div>
      </Box>
      <div style={{ position: 'absolute', left: 880, top: 650, display: 'flex', gap: 16 }}>
        {ch.map((c, i) => (
          <div key={i} style={{ ...fadeUp(f, 16+i*3, 10), background: '#fff', borderRadius: 18, padding: '12px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Svg>
        <Board g={G5} lineAt={-30} />
        <Route g={G5} pts={GOOD} color={OK} start={L1 + 6} dur={60} end={L2 + 2} w={11} />
        <Dot g={G5} p={[2, 2]} color={AMB} ring r={26} start={tf(scene, 1, 'only at two two')} end={L2 + 2} />
        <Route g={G5} pts={BAD} color={RED} start={L2 + 6} dur={60} w={11} />
        <Dot g={G5} p={[1, 1]} color={RED} ring r={26} start={tf(scene, 2, 'one one')} />
        <Dot g={G5} p={[3, 3]} color={RED} ring r={26} start={tf(scene, 2, 'three three')} />
      </Svg>
      <Chip x={1150} y={180} start={tf(scene, 0, 'five to the right')} color={BLU} size={60} center>5 × R (right)</Chip>
      <Chip x={1560} y={180} start={tf(scene, 0, 'five up')} color={VIO} size={60} center>5 × U (up)</Chip>
      <Label x={1355} y={290} start={tf(scene, 0, 'ten steps')} size={48} color={C.muted}>10 steps in all</Label>
      <Chip x={1350} y={430} start={tf(scene, 1, 'It counts')} color={OK} size={64} center>1 touch ✓</Chip>
      <Chip x={1350} y={580} start={tf(scene, 2, 'Two touches')} color={RED} size={64} center>2 touches ✗</Chip>
    </>
  );
};

const Pause = (g: G, n: number): SceneComponent => ({ scene }) => (
  <>
    <Svg>
      <Board g={g} lineAt={-30} />
    </Svg>
    <Box x={900} y={130} w={940} start={4} color={VIO}>
      <div>Paths <Tex tex={`(0,0)\\to(${n},${n})`} size={50} /></div>
      <div>How many touch <Tex tex="y=x" size={50} /> exactly once?</div>
    </Box>
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
  </>
);

const SolCut: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cutT = tf(scene, 0, 'cut each path');
  const pts: Pt[] = [[1, 1], [2, 2], [3, 3], [4, 4]];
  const ph = ['one one', 'two two', 'three three', 'four four'];
  return (
    <>
      <Svg>
        <Board g={G5} lineAt={-30} />
        <Route g={G5} pts={GOOD} color={OK} start={4} dur={36} end={cutT} w={11} />
        <Route g={G5} pts={GOOD1} color={GRN} start={cutT} dur={1} w={13} />
        <Route g={G5} pts={GOOD2} color={BLU} start={cutT} dur={1} w={13} />
        <Dot g={G5} p={[2, 2]} color={AMB} r={20} halo start={cutT} />
        {pts.map((p, i) => <Dot key={i} g={G5} p={p} color={AMB} ring r={24} start={tf(scene, 1, ph[i])} end={L2} />)}
      </Svg>
      <Label x={440} y={525} start={cutT + 6} end={L1} size={44} color={AMB} center={false}>cut here</Label>
      <Label x={440} y={650} start={cutT + 10} end={L3} size={42} color={GRN} center={false}>piece 1</Label>
      <Label x={290} y={380} start={cutT + 10} end={L3} size={42} color={BLU}>piece 2</Label>
      <Box x={900} y={150} w={950} start={cutT} end={L1} color={AMB}>
        <span style={{ color: GRN }}>piece 1</span> + <span style={{ color: BLU }}>piece 2</span>
      </Box>
      {pts.map((p, i) => (
        <Chip key={i} x={1000 + i * 230} y={330} start={tf(scene, 1, ph[i]) - 4} end={L2} color={AMB} size={52} soft>({p[0]},{p[1]})</Chip>
      ))}
      <Label x={1380} y={270} start={L1} end={L2} size={46} color={C.muted}>possible touch points</Label>
      <Box x={900} y={430} w={950} start={L2} end={L3} color={GRN}>Each piece goes line → line, with no touches in between</Box>
      <Label x={1380} y={150} start={L3} size={58} color={C.ink}>No-touch pieces</Label>
      {[1, 2, 3, 4].map((k) => <Slot key={k} x={900 + (k - 1) * 245} y={260} label={`size ${k}`} value="" start={L3 + 8 + k * 6} />)}
    </>
  );
};

const SIZES = ['RRRRUUUU', 'RRRURUUU', 'RRRUURUU', 'RRURRUUU', 'RRURURUU'];
const SolPieces: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const val = ['2', '2', '4', '10'];
  const fills = [at(scene, 1, 0.9), at(scene, 2, 0.92), at(scene, 5, 0.75), at(scene, 7, 0.8)];
  const slotX = (k: number) => 900 + k * 245;
  // L6 reveal times of the five pieces
  const t6 = (i: number) => L(6) + 18 + i * 26;
  const cnt = [0, 1, 2, 3, 4].filter((i) => f >= t6(i)).length;
  return (
    <>
      {[1, 2, 3, 4].map((k) => <Slot key={k} x={slotX(k - 1)} y={130} label={`size ${k}`} value={val[k - 1]} start={4} fill={fills[k - 1]} />)}
      {/* L0: crossing needs a diagonal dot */}
      <Mini m={3} x={330} y={330} u={125} start={L(0)} end={L(1)} label="R R U U U R" labelStart={L(0) + 20} paths={[{ pts: steps('RRUUUR'), color: RED, start: L(0) + 12, dur: 60 }]} touch={[[2, 2]]} />
      <Label x={1130} y={380} start={tf(scene, 0, 'without touching')} end={L(1)} size={48} color={RED} center={false}>passing the line means a touch</Label>
      <Chip x={1100} y={540} start={tf(scene, 0, 'stays below')} end={L(1)} color={GRN} size={52} center>stays below</Chip>
      <Chip x={1500} y={540} start={tf(scene, 0, 'stays above')} end={L(1)} color={ABOVE} size={52} center>stays above</Chip>
      {/* L1 size 1 */}
      <Label x={960} y={290} start={L(1)} end={L(2)} size={52}>size 1</Label>
      <Mini m={1} x={560} y={360} u={190} start={L(1)} end={L(2)} label="R U" sub="below" subColor={GRN} paths={[{ pts: steps('RU'), color: GRN, start: tf(scene, 1, 'right then up'), dur: 24 }]} />
      <Mini m={1} x={1090} y={360} u={190} start={L(1)} end={L(2)} label="U R" sub="above" subColor={ABOVE} labelStart={tf(scene, 1, 'up then right')} paths={[{ pts: steps('UR'), color: ABOVE, start: tf(scene, 1, 'up then right'), dur: 24 }]} />
      {/* L2 size 2 */}
      <Label x={960} y={290} start={L(2)} end={L(3)} size={52}>size 2</Label>
      <Mini m={2} x={520} y={350} u={150} start={L(2)} end={L(3)} label="R R U U" sub="below" subColor={GRN} paths={[{ pts: steps('RRUU'), color: GRN, start: L(2) + 20, dur: 36 }]} />
      <Mini m={2} x={1100} y={350} u={150} start={L(2)} end={L(3)} label="U U R R" sub="above" subColor={ABOVE} paths={[{ pts: steps('UURR'), color: ABOVE, start: tf(scene, 2, 'Or its mirror'), dur: 36 }]} />
      {/* L3 rule: first right, last up */}
      <Label x={560} y={290} start={L(3)} end={L(4)} size={52}>a piece below the line</Label>
      <Mini m={3} x={380} y={385} u={130} start={L(3)} end={L(4)} label="R R R U U U" paths={[{ pts: steps('RRRUUU'), color: GRN, start: L(3) + 4, dur: 8 }, { pts: [[0, 0], [1, 0]], color: AMB, start: tf(scene, 3, 'start with a right step'), dur: 12, w: 18 }, { pts: [[3, 2], [3, 3]], color: AMB, start: tf(scene, 3, 'end with an up step'), dur: 12, w: 18 }]} />
      <Chip x={1180} y={420} start={tf(scene, 3, 'start with a right step')} end={L(4)} color={AMB} size={54}>first step: right →</Chip>
      <Chip x={1180} y={560} start={tf(scene, 3, 'end with an up step')} end={L(4)} color={AMB} size={54}>last step: up ↑</Chip>
      {/* L4-L5 size 3 */}
      <Label x={960} y={290} start={L(4)} end={L(6)} size={52}>size 3</Label>
      <Mini m={3} x={150} y={370} u={110} start={L(4)} end={L(6)} label="R R R U U U" sub="below" subColor={GRN} paths={[{ pts: steps('RRRUUU'), color: GRN, start: L(4) + 20, dur: 36 }]} />
      <Mini m={3} x={560} y={370} u={110} start={L(4)} end={L(6)} label="R R U R U U" sub="below" subColor={GRN} paths={[{ pts: steps('RRURUU'), color: GRN, start: tf(scene, 4, 'Or right, right, up, right'), dur: 36 }]} />
      <Mini m={3} x={1020} y={370} u={110} start={L(5)} end={L(6)} label="U U U R R R" sub="above" subColor={ABOVE} paths={[{ pts: steps('UUURRR'), color: ABOVE, start: L(5) + 10, dur: 36 }]} />
      <Mini m={3} x={1430} y={370} u={110} start={L(5)} end={L(6)} label="U U R U R R" sub="above" subColor={ABOVE} paths={[{ pts: steps('UURURR'), color: ABOVE, start: L(5) + 30, dur: 36 }]} />
      {/* L6-L7 size 4 */}
      <Label x={330} y={290} start={L(6)} size={52}>size 4, below</Label>
      <Chip x={1100} y={285} start={L(6) + 20} color={GRN} size={50}>{`pieces: ${cnt}`}</Chip>
      {SIZES.map((s, i) => (
        <Mini key={i} m={4} x={90 + i * 360} y={380} u={78} start={t6(i) - 4} label={spaced(s)} labelColor={GRN}
          paths={[{ pts: steps(s), color: GRN, start: t6(i), dur: 22 }, { pts: steps(mir(s)), color: ABOVE, start: L(7) + 6 + i * 12, dur: 22, w: 7, dash: '2 12', op: 0.9 }]} />
      ))}
      <Label x={960} y={750} start={L(7) + 20} size={52} color={ABOVE}>mirrors above the line: 5 more → 10</Label>
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const counts = [2, 4, 4 + 0, 10]; void counts;
  const first = [2, 2, 4, 10], second = [10, 4, 2, 2];
  const starts = [L1, L3, L4, L5];
  const ends = [L3, L4, L5, L6 + 400];
  const rowT = [L1 + 90, L3 + 50, L4 + 90, L5 + 80];
  const res = [20, 8, 8, 20];
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Svg>
        <Board g={G5} lineAt={-30} />
        {[1, 2, 3, 4].map((k) => (
          <g key={k}>
            <Shade g={G5} a={[0, 0]} b={[k, k]} color={GRN} start={starts[k - 1]} end={k === 4 ? INF : starts[k]} />
            <Shade g={G5} a={[k, k]} b={[5, 5]} color={BLU} start={starts[k - 1]} end={k === 4 ? INF : starts[k]} />
            <Dot g={G5} p={[k, k]} color={AMB} r={21} halo start={starts[k - 1]} end={k === 4 ? INF : starts[k]} />
          </g>
        ))}
        {[1, 2, 3, 4].map((k) => (
          <g key={`n${k}`}>
            <Num g={G5} p={[k / 2, k / 2]} text={`${first[k - 1]}`} size={k === 1 ? 30 : 42} color={GRN} start={starts[k - 1] + 14} end={k === 4 ? INF : starts[k]} />
            <Num g={G5} p={[(k + 5) / 2, (k + 5) / 2]} text={`${second[k - 1]}`} size={42} color={BLU} start={starts[k - 1] + 20} end={k === 4 ? INF : starts[k]} />
          </g>
        ))}
      </Svg>
      <Box x={900} y={140} w={960} start={at(scene, 0, 0.35)} color={VIO}>any first piece × any second piece</Box>
      {[1, 2, 3, 4].map((k) => (
        <div key={k}>
          <TexAt x={940} y={270 + (k - 1) * 105} start={rowT[k - 1]} tex={String.raw`\text{touch }(${k},${k}):\ ${first[k - 1]}\times ${second[k - 1]}`} size={52} />
          <TexAt x={1530} y={270 + (k - 1) * 105} start={[L2, L3 + 110, L4 + 140, L5 + 130][k - 1]} tex={`=${res[k - 1]}`} size={56} color={GRN} />
        </div>
      ))}
      <TexAt x={940} y={705} start={L6 + 6} tex={String.raw`20+8+8+20`} size={62} />
      <TexAt x={1465} y={705} start={lineEnd(scene, 6) - 20} tex={String.raw`=56`} size={66} color={OK} />
      <Badge x={1775} y={745} value="C 56" start={lineEnd(scene, 6) - 6} r={85} />
      <Chime start={lineEnd(scene, 6) - 6} />
      {void ends}
    </>
  );
};

const TABLE: Record<string, number> = { '1,0': 1, '2,0': 1, '3,0': 1, '4,0': 1, '2,1': 1, '3,1': 2, '4,1': 3, '3,2': 2, '4,2': 5, '4,3': 5, '5,0': 1, '5,1': 4, '5,2': 9, '5,3': 14, '5,4': 14 };
const T5 = ['1,0', '2,0', '3,0', '4,0', '2,1', '3,1', '4,1', '3,2', '4,2', '4,3'];
const pk = (k: string): Pt => k.split(',').map(Number) as Pt;

const SolTable: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const when: Record<string, number> = {
    '1,0': tf(scene, 1, 'write a one'),
    '2,0': tf(scene, 3, 'Bottom row'), '3,0': tf(scene, 3, 'Bottom row', 8), '4,0': tf(scene, 3, 'Bottom row', 16),
    '2,1': tf(scene, 3, 'Next row'), '3,1': tf(scene, 3, 'then two'), '4,1': tf(scene, 3, 'then three'),
    '3,2': L(4) + 6, '4,2': tf(scene, 4, 'is five'), '4,3': tf(scene, 4, 'The top point'),
  };
  const hi: Pt[] = [[1, 0], [2, 1], [3, 2], [4, 3]];
  return (
    <>
      <Svg>
        <Board g={G5} lineAt={-30} />
        {[1, 2, 3, 4].map((k) => <Cross key={k} g={G5} p={[k, k]} size={34} color={RED} start={tf(scene, 2, 'The line itself') + k * 6} />)}
        <Arrow g={G5} a={[0, 0]} b={[0.82, 0]} color={BLU} start={L(1) + 6} end={L(2)} />
        {T5.map((k) => <Num key={k} g={G5} p={pk(k)} text={`${TABLE[k]}`} start={when[k]} size={40} color={k === '4,2' || k === '4,3' ? VIO : GRN} />)}
        {hi.map((p, i) => <Dot key={i} g={G5} p={p} ring r={36} color={AMB} sw={9} start={tf(scene, 5, 'one, one, two, five') + i * 14} end={L(6)} />)}
        <Arrow g={G5} a={[4, 3.25]} b={[4, 3.9]} color={AMB} start={tf(scene, 6, 'from four three')} />
      </Svg>
      <Box x={900} y={150} w={960} start={4} end={L(1)} color={VIO}>Listing gets slow. Use <b>one counting table</b>.</Box>
      <Box x={900} y={150} w={960} start={L(1)} end={L(2)} color={BLU}>First step is right: <b>1</b> at (1,0)</Box>
      <Box x={900} y={150} w={960} start={L(2)} end={L(3)} color={VIO}>
        <div>point = left + below</div>
        <div style={{ color: RED, fontSize: 42 }}>✗ the line is off limits</div>
      </Box>
      <Box x={900} y={150} w={960} start={L(3)} end={L(4)} color={GRN}>Row y=0: 1, 1, 1, 1<br />Row y=1: 1, 2, 3</Box>
      <Box x={900} y={150} w={960} start={L(4)} end={L(5)} color={GRN}>
        <div>(3,2) = 0 + 2 = 2</div>
        <div>(4,2) = 2 + 3 = 5</div>
        <div>(4,3) = 0 + 5 = 5</div>
      </Box>
      <Box x={900} y={150} w={960} start={L(5)} end={L(6)} color={AMB}>just under the line: 1, 1, 2, 5</Box>
      <Box x={900} y={150} w={960} start={L(6)} color={AMB}>
        <div>up from (4,3) to (4,4)</div>
        <div>size 4 below = <span style={{ color: GRN }}>5</span></div>
      </Box>
    </>
  );
};

const Sol2Flip: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const combos: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];
  const names = ['below, below', 'below, above', 'above, below', 'above, above'];
  return (
    <>
      {combos.map(([a, b], i) => {
        return <Mini key={i} m={5} x={110 + i * 450} y={260} u={62} start={tf(scene, 0, 'four versions') - 40 + i * 4} end={L1} label={names[i]} paths={[
          { pts: steps(a ? 'RRUU' : 'UURR'), color: GRN, start: tf(scene, 0, 'Each piece') + i * 10, dur: 20, w: 11 },
          { pts: (b ? steps('RRRUUU') : steps('UUURRR')).map(([x, y]): Pt => [x + 2, y + 2]), color: BLU, start: tf(scene, 0, 'Each piece') + i * 10 + 20, dur: 24, w: 11 },
        ]} />;
      })}
      <TexAt x={110} y={170} start={tf(scene, 0, 'Each piece')} end={L1} tex={String.raw`\text{touch at }(2,2)`} size={48} color={C.muted} />
      <Label x={960} y={650} start={tf(scene, 0, 'four versions')} end={L1} size={56}>each piece flips on its own: 2 × 2 = 4 versions</Label>
      <TexAt x={200} y={230} start={L1} tex={String.raw`1\cdot5+1\cdot2+2\cdot1+5\cdot1`} size={66} />
      <Label x={200} y={340} start={L1 + 20} center={false} size={40} color={C.muted}>below pieces, touch at (1,1), (2,2), (3,3), (4,4)</Label>
      <TexAt x={1110} y={230} start={tf(scene, 2, 'fourteen')} tex={String.raw`=14`} size={70} color={GRN} />
      <TexAt x={200} y={440} start={tf(scene, 2, 'Four times fourteen')} tex={String.raw`4\times14`} size={70} />
      <TexAt x={480} y={440} start={lineEnd(scene, 2) - 24} tex={String.raw`=56`} size={74} color={OK} />
      <Badge x={1500} y={640} value="C 56" start={lineEnd(scene, 2) - 6} r={110} />
      <Chime start={lineEnd(scene, 2) - 6} />
      <Box x={200} y={600} w={900} start={L3 + 10} color={BLU}>Too big to list? Use the table.</Box>
      {void L2}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const cards = [
    { ch: 'A', v: '28', tex: String.raw`14\times2=28`, note: 'flipped only one piece', x: 0, y: 120 },
    { ch: 'B', v: '40', tex: String.raw`20+20=40`, note: 'only touch points (1,1) and (4,4)', x: 860, y: 120 },
    { ch: 'D', v: '84', tex: String.raw`42+42=84`, note: 'stays on one side, any number of touches', x: 0, y: 480 },
    { ch: 'E', v: '112', tex: String.raw`56\times2=112`, note: 'doubled one extra time', x: 860, y: 480 },
  ];
  return (
    <>
      {cards.map((c, i) => (
        <Box key={c.ch} x={c.x + 200} y={c.y} w={800} h={320} start={at(scene, i, 0.05)} color={RED}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ color: RED, fontSize: 56, fontWeight: 900 }}>{c.ch}</span>
            <span style={{ fontSize: 56 }}>{c.v}</span>
            <span style={{ color: RED, fontSize: 56, marginLeft: 'auto' }}>✗</span>
          </div>
          <div style={{ marginTop: 6 }}><Tex tex={c.tex} size={58} /></div>
          <div style={{ fontSize: 38, color: C.muted, marginTop: 6, lineHeight: 1.2 }}>{c.note}</div>
        </Box>
      ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Board g={G6} lineAt={-30} />
    </Svg>
    <Box x={900} y={190} w={940} start={at(scene, 0, 0.3)} color={VIO}>
      <div style={{ textAlign: 'center' }}><Tex tex={String.raw`(0,0)\to(6,6)`} size={66} /></div>
      <div style={{ textAlign: 'center' }}>exactly one touch of <Tex tex="y=x" size={52} /></div>
    </Box>
    <Label x={1370} y={470} start={at(scene, 1, 0.2)} size={52} color={C.muted}>not counting the two ends</Label>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const colK = ['5,0', '5,1', '5,2', '5,3', '5,4'];
  const colT = [tf(scene, 0, 'one, four'), tf(scene, 0, 'one, four', 24), tf(scene, 0, 'nine'), tf(scene, 0, 'fourteen,'), tf(scene, 0, 'and fourteen')];
  const rows = [
    { t: String.raw`\text{(1,1)}:\ 2\times28`, r: '=56', a: tf(scene, 2, 'two times twenty-eight') },
    { t: String.raw`\text{(2,2)}:\ 2\times10`, r: '=20', a: tf(scene, 2, 'At two two') },
    { t: String.raw`\text{(3,3)}:\ 4\times4`, r: '=16', a: tf(scene, 3, 'four times four') },
    { t: String.raw`\text{(4,4)}:\ 10\times2`, r: '=20', a: tf(scene, 3, 'Then twenty') },
    { t: String.raw`\text{(5,5)}:\ 28\times2`, r: '=56', a: tf(scene, 3, 'fifty-six again') },
  ];
  const gone = L(5) - 4;
  const sizes = ['2', '2', '4', '10', '28'];
  return (
    <>
      <Svg>
        <Board g={G6} lineAt={-30} end={gone} />
        {[1, 2, 3, 4, 5].map((k) => <Cross key={k} g={G6} p={[k, k]} size={30} color={MUT} start={2} end={gone} />)}
        {T5.map((k) => <Num key={k} g={G6} p={pk(k)} text={`${TABLE[k]}`} start={4} end={gone} size={34} color={GRN} />)}
        {colK.map((k, i) => <Num key={k} g={G6} p={pk(k)} text={`${TABLE[k]}`} start={colT[i]} end={gone} size={34} color={VIO} />)}
        <Dot g={G6} p={[5, 4]} ring r={30} color={AMB} sw={8} start={tf(scene, 0, 'and fourteen') + 10} end={gone} />
        {/* back on the 5x5 grid */}
        <Board g={G5} lineAt={gone} from={gone} />
        <Route g={G5} pts={NEVER} color={BLU} start={L(5) + 20} dur={36} w={12} />
        <Route g={G5} pts={GOOD} color={OK} start={tf(scene, 6, 'but fifty-six')} dur={44} w={12} />
        <Dot g={G5} p={[2, 2]} color={AMB} r={20} halo start={tf(scene, 6, 'but fifty-six') + 24} />
      </Svg>
      {sizes.map((s, i) => <Slot key={i} x={900 + i * 190} y={130} w={172} label={`size ${i + 1}`} value={s} start={L(1)} fill={L(1) + (i === 4 ? tf(scene, 1, 'twenty-eight') - L(1) : 4)} end={gone} />)}
      <Label x={1380} y={280} start={L(1)} end={gone} size={46} color={C.muted}>size 5: 14 below + 14 above</Label>
      {rows.map((r, i) => (
        <div key={i}>
          <TexAt x={920} y={330 + i * 78} start={r.a} end={gone} tex={r.t} size={50} />
          <TexAt x={1500} y={330 + i * 78} start={r.a + 14} end={gone} tex={r.r} size={52} color={GRN} />
        </div>
      ))}
      <TexAt x={920} y={730} start={L(4) + 4} end={gone} tex={String.raw`56+20+16+20+56`} size={50} />
      <TexAt x={1600} y={730} start={lineEnd(scene, 4) - 20} end={gone} tex={String.raw`=168`} size={54} color={OK} />
      <Badge x={1760} y={500} value="168" start={lineEnd(scene, 4) - 6} end={gone} r={100} />
      <Chime start={lineEnd(scene, 4) - 6} />
      <Chip x={1330} y={240} start={L(5) + 40} color={BLU} size={58} center>never touch</Chip>
      <Chip x={1330} y={330} start={tf(scene, 6, 'So twenty-eight')} color={BLU} size={90} center soft>28</Chip>
      <Chip x={1330} y={480} start={tf(scene, 6, 'but fifty-six') - 6} color={OK} size={58} center>touch once</Chip>
      <Chip x={1330} y={570} start={tf(scene, 6, 'but fifty-six')} color={OK} size={90} center soft>56</Chip>
      <Chip x={1330} y={730} start={tf(scene, 6, 'Touching once wins')} color={OK} size={64} center>once wins, 2 : 1</Chip>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <Board g={G5} lineAt={-30} />
        <Route g={G5} pts={GOOD1} color={GRN} start={4} dur={26} w={11} />
        <Route g={G5} pts={GOOD2} color={BLU} start={20} dur={36} w={11} />
        <Dot g={G5} p={[2, 2]} color={AMB} r={20} halo start={at(scene, 0, 0.5)} />
      </Svg>
      <Box x={900} y={170} w={960} start={4} color={AMB}>
        Cut the path at its <b>touch point</b>
      </Box>
      <Box x={900} y={380} w={960} start={L2 + 2} color={GRN}>
        Count each piece, <b>multiply</b>, then <b>add</b> over every touch point
      </Box>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(G5, 5),
  'sol1-cut': SolCut,
  'sol1-pieces': SolPieces,
  'sol1-sum': SolSum,
  'sol2-table': SolTable,
  'sol2-flip': Sol2Flip,
  traps: Traps,
  variant: Variant,
  try2: Pause(G6, 6),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big 5x5 lattice, dashed diagonal, the one-touch path with a glowing gold touch dot.
export const Thumb: React.FC = () => {
  const g: G = { c: 108, ox: 56, oy: 590, n: 5 };
  const P = (p: Pt) => px(g, p).join(',');
  const [tx, ty] = px(g, [2, 2]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="r" style={{ color: VIO }}>Routes?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} viewBox="0 0 660 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={g.ox} y={g.oy - g.c * 5} width={g.c * 5} height={g.c * 5} fill="#fff" stroke="#c9cfdc" strokeWidth={4} />
          {Array.from({ length: 4 }, (_, i) => (
            <g key={i} stroke="#dfe3ec" strokeWidth={2}>
              <line x1={px(g, [i + 1, 0])[0]} y1={px(g, [i + 1, 0])[1]} x2={px(g, [i + 1, 5])[0]} y2={px(g, [i + 1, 5])[1]} />
              <line x1={px(g, [0, i + 1])[0]} y1={px(g, [0, i + 1])[1]} x2={px(g, [5, i + 1])[0]} y2={px(g, [5, i + 1])[1]} />
            </g>
          ))}
          <line x1={px(g, [0, 0])[0]} y1={px(g, [0, 0])[1]} x2={px(g, [5, 5])[0]} y2={px(g, [5, 5])[1]} stroke={VIO} strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" />
          <polyline points={GOOD.map(P).join(' ')} fill="none" stroke={OK} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={tx} cy={ty} r={42} fill={AMB} opacity={0.3} />
          <circle cx={tx} cy={ty} r={26} fill={AMB} stroke="#fff" strokeWidth={6} />
          {[[0, 0], [5, 5]].map((p, i) => <circle key={i} cx={px(g, p as Pt)[0]} cy={px(g, p as Pt)[1]} r={17} fill={C.ink} stroke="#fff" strokeWidth={4} />)}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
