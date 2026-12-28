import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-fourteen-numbers-two-rows-of-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const T = String.raw;
const TOP = C.primary; // top row
const BOT = C.violet; // bottom row
const RED = C.red;
const NEU = '#e8eaf1';
const CHOICES = ['132', '429', '1430', '1716', '3432'];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word inside the phrase, `nth` = which match). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the maths of the lists (same as verify.py) ----------
const firstBad = (w: string) => {
  let d = 0;
  for (let i = 0; i < w.length; i++) {
    d += w[i] === 'T' ? 1 : -1;
    if (d < 0) return i + 1;
  }
  return 0;
};
const swapTB = (s: string) => s.replace(/[TB]/g, (c) => (c === 'T' ? 'B' : 'T'));
const flipW = (w: string) => w.slice(0, firstBad(w)) + swapTB(w.slice(firstBad(w)));
const EXW = 'TTBBBTBTTBTBTB'; // the example list
const FLIPPED = flipW(EXW);
const ANSW = 'TTBTBTTBBTBTBB'; // the grid 1 2 4 6 7 10 12 / 3 5 8 9 11 13 14
const tb = (c: string): 'T' | 'B' => (c === 'T' ? 'T' : 'B');
const cnt = (w: string, c: string) => w.split('').filter((x) => x === c).length;
if (firstBad(EXW) !== 5 || FLIPPED !== 'TTBBBBTBBTBTBT' || cnt(FLIPPED, 'T') !== 6 || firstBad(ANSW) !== 0 || cnt(ANSW, 'T') !== 7) throw new Error('lists');
const BADS = ['TBBBTTBTTBTTBB', EXW, 'TBTTBBBTBBTBTT'];
BADS.forEach((w) => {
  if (cnt(w, 'T') !== 7 || !firstBad(w) || cnt(flipW(w), 'T') !== 6) throw new Error(`bad list ${w}`);
});

// path map values: corner (i, j) = i tops, j bottoms (never above the diagonal)
const GV: Record<string, number> = {};
for (let j = 0; j < 8; j++) for (let i = j; i < 8; i++) GV[`${i},${j}`] = i === 0 && j === 0 ? 1 : (GV[`${i - 1},${j}`] ?? 0) + (GV[`${i},${j - 1}`] ?? 0);
if (GV['7,7'] !== 429 || GV['6,3'] !== 48) throw new Error('map');

// ---------- building blocks ----------
type Grid = { x: number; y: number; p: number; lens: number[] };
const cc = (g: Grid, r: number, c: number): Pt => [g.x + g.p * c + g.p / 2, g.y + g.p * r + g.p / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const Slots: React.FC<{ g: Grid; o?: number; glow?: [number, number] }> = ({ g, o = 1, glow }) => (
  <>
    {g.lens.flatMap((n, r) =>
      range(n).map((c) => {
        const [x, y] = cc(g, r, c);
        const hl = glow && glow[0] === r && glow[1] === c;
        return (
          <div
            key={`${r}-${c}`}
            style={{ position: 'absolute', left: x - (g.p - 12) / 2, top: y - (g.p - 12) / 2, width: g.p - 12, height: g.p - 12, borderRadius: 18, border: `4px dashed ${hl ? C.amber : '#b3bacb'}`, background: hl ? 'rgba(245,159,10,0.16)' : 'rgba(255,255,255,0.6)', boxSizing: 'border-box', opacity: o }}
          />
        );
      }),
    )}
  </>
);

const Tile: React.FC<{ p: number; at: Pt; v: string | number; col?: string; o?: number; ghost?: boolean; ring?: string; sc?: number }> = ({ p, at: [cx, cy], v, col = NEU, o = 1, ghost, ring, sc = 1 }) =>
  o <= 0 ? null : (
    <div
      style={{
        position: 'absolute', left: cx - (p - 12) / 2, top: cy - (p - 12) / 2, width: p - 12, height: p - 12, borderRadius: 18, boxSizing: 'border-box',
        background: ghost ? 'rgba(255,255,255,0.85)' : col, color: ghost || col === NEU ? C.ink : '#fff',
        border: ghost ? `4px dashed ${ring ?? RED}` : ring ? `6px solid ${ring}` : undefined,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, Math.round(p * 0.5)), fontWeight: 900,
        opacity: o, transform: `scale(${sc})`, boxShadow: ghost ? undefined : '0 4px 12px rgba(30,40,80,0.15)',
      }}
    >
      {v}
    </div>
  );

const TBChip: React.FC<{ k: 'T' | 'B' | '?'; at: Pt; o?: number; w?: number; h?: number; sc?: number }> = ({ k, at: [cx, cy], o = 1, w = 88, h = 84, sc = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 18, background: k === 'T' ? TOP : k === 'B' ? BOT : 'transparent', border: k === '?' ? '4px dashed #b3bacb' : undefined, boxSizing: 'border-box', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${sc})` }}>
      {k === '?' ? '' : k}
    </div>
  );

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Pill: React.FC<{ x: number; y: number; color: string; size?: number; o?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, color, size = 52, o = 1, center, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translate(-50%,-50%) ' : ''}scale(${0.8 + 0.2 * o})`, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.16)' }}>{children}</div>
  );

const Lab: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, o = 1, align = 'left', weight = 800, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0'}, -50%)`, fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>
  );

const TB: React.FC<{ s: string }> = ({ s }) => (
  <>
    {s.split('').map((c, i) => (c === 'T' ? <span key={i} style={{ color: TOP }}>T</span> : c === 'B' ? <span key={i} style={{ color: BOT }}>B</span> : <span key={i}>{c}</span>))}
  </>
);

/** Maths parts left to right, each fading in at its own frame (strings are KaTeX). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 96, center, color = C.ink, end = 1e9 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', alignItems: 'center', gap: size * 0.2, whiteSpace: 'nowrap', color }}>
      {parts.map(([t, fr], i) => (
        <span key={i} style={{ opacity: ease(f, fr, 8) }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};

const Arrow: React.FC<{ pts: Pt[]; color: string; o?: number; w?: number; dash?: string }> = ({ pts, color, o = 1, w = 9, dash }) => {
  if (o <= 0) return null;
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hx = (r: number, da: number) => b[0] - Math.cos(ang + da) * r;
  const hy = (r: number, da: number) => b[1] - Math.sin(ang + da) * r;
  return (
    <g opacity={o}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />
      <polygon points={`${b[0]},${b[1]} ${hx(32, 0.5)},${hy(32, 0.5)} ${hx(32, -0.5)},${hy(32, -0.5)}`} fill={color} />
    </g>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>{children}</svg>
);

const Verdict: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 48px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>}
    </>
  );
};

// ---------- the question card (also on the asked / pause scenes) ----------
const Q_TEXT = (m: (k: number) => number) => (
  <>
    <Mark on={m(0)}>The numbers 1, 2, 3, …, 14</Mark> are placed in a <Mark on={m(1)}>2 × 7 grid</Mark>, one number in each cell. <Mark on={m(2)}>Every row increases from left to right</Mark> and{' '}
    <Mark on={m(3)}>every column increases from top to bottom</Mark>. <Mark on={m(4)}>In how many ways can this be done?</Mark>
  </>
);
const V_TEXT = (
  <>
    The numbers 1 to 9 fill a grid: the top row has 6 cells, the bottom row has 3 cells under the first 3. Every row increases from left to right and every column increases from top to bottom. In how many ways can this be done?
  </>
);
const QCard: React.FC<{ x?: number; y?: number; w?: number; o?: number; children: React.ReactNode }> = ({ x = 110, y = 124, w = 1700, o = 1, children }) => (
  <Card x={x} y={y} w={w} style={{ padding: '22px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxSizing: 'border-box', opacity: o }}>{children}</Card>
);
const QG: Grid = { x: 610, y: 560, p: 100, lens: [7, 7] };

// ---------- intro ----------
const G1: Grid = { x: 540, y: 250, p: 120, lens: [7, 7] };
const trayPos = (k: number): Pt => [G1.x + 120 * (k % 7) + 60, 620 + 120 * Math.floor(k / 7)];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, at(scene, 1, 0.1), 20);
  const t2 = lerp(trayPos(1), [1500, 570], lift);
  return (
    <>
      <Slots g={G1} />
      <Lab x={960} y={200} size={56} color={TOP} align="center" o={ease(f, at(scene, 0, 0.2), 10)}>→ bigger</Lab>
      <Lab x={1500} y={370} size={56} color={BOT} o={ease(f, at(scene, 0, 0.55), 10)}>↓ bigger</Lab>
      {range(14).map((k) => {
        const o = ease(f, 3 + k * 2, 8);
        if (k === 1) return <Tile key={k} p={120} at={lift > 0 ? t2 : trayPos(1)} v={2} o={o} sc={1 + 0.12 * lift} />;
        return <Tile key={k} p={120} at={trayPos(k)} v={k + 1} o={o} />;
      })}
      <div style={{ position: 'absolute', left: trayPos(1)[0] - 54, top: trayPos(1)[1] - 54, width: 108, height: 108, borderRadius: 18, border: '4px dashed #b3bacb', boxSizing: 'border-box', opacity: lift }} />
      <Lab x={1660} y={570} size={120} color={BOT} align="center" weight={900} o={ease(f, at(scene, 1, 0.3), 10)}>?</Lab>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = (k: number) => [wf(scene, 1, 'one to fourteen'), wf(scene, 1, 'two rows'), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1)][k];
  const rowA = ease(f, at(scene, 2, 0.2), 14);
  const colA = ease(f, at(scene, 3, 0.2), 14);
  const [rx0, ry] = cc(QG, 0, 0);
  const [rx1] = cc(QG, 0, 6);
  const [cx, cy0] = cc(QG, 0, 6);
  const [, cy1] = cc(QG, 1, 6);
  return (
    <>
      <QCard>{Q_TEXT(m)}</QCard>
      <Choices x={110} y={440} start={() => -30} items={CHOICES} />
      <Slots g={QG} o={ease(f, 8, 12)} />
      <Lab x={QG.x - 30} y={QG.y + 100} size={52} align="right" color={C.violet} o={ease(f, wf(scene, 1, 'two rows'), 10)}>2 rows</Lab>
      <Lab x={QG.x + 350} y={QG.y + 242} size={52} align="center" color={C.violet} o={ease(f, wf(scene, 1, 'seven columns'), 10)}>7 columns</Lab>
      <Svg>
        <Arrow pts={[[rx0 - 24, ry], [rx1 + 24, ry]]} color={TOP} o={rowA} />
        <Arrow pts={[[cx + 90, cy0 - 40], [cx + 90, cy1 + 40]]} color={BOT} o={colA} />
      </Svg>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const A: Pt = [520, 635];
  const B: Pt = [750, 635];
  const Cc: Pt = [520, 785];
  const p = 112;
  const o1 = ease(f, 6, 12);
  const o2 = ease(f, wf(scene, 0, 'right'), 10);
  const o3 = ease(f, wf(scene, 0, 'below'), 10);
  return (
    <>
      <QCard o={ease(f, 0, 10)}>{Q_TEXT(() => 1e9)}</QCard>
      <Choices x={110} y={440} start={() => 0} items={CHOICES} />
      <Tile p={p} at={A} v="?" o={o1} ring={C.violet} />
      <Tile p={p} at={B} v="?" o={o2} />
      <Tile p={p} at={Cc} v="?" o={o3} />
      <Lab x={635} y={A[1]} size={84} color={RED} align="center" weight={900} o={o2}>{'<'}</Lab>
      <Lab x={A[0]} y={710} size={84} color={RED} align="center" weight={900} o={o3}>
        <span style={{ display: 'inline-block', transform: 'rotate(90deg)' }}>{'<'}</span>
      </Lab>
      <Pill x={1370} y={710} color={C.violet} size={48} center o={ease(f, a(1, 0.1), 12)}>count every grid that follows both rules</Pill>
    </>
  );
};

// ---------- pause cards ----------
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g: Grid = variant ? { x: 120, y: 600, p: 100, lens: [6, 3] } : { x: 120, y: 625, p: 100, lens: [7, 7] };
  return (
    <>
      <QCard x={80} y={120} w={1160} o={ease(f, 4, 12)}>{variant ? V_TEXT : Q_TEXT(() => 1e9)}</QCard>
      {!variant && <Choices x={80} y={510} start={(i) => 10 + i * 4} items={CHOICES} />}
      <Slots g={g} />
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ---------- sol1-small ----------
const GS: Grid = { x: 200, y: 240, p: 130, lens: [3, 3] };
const trayS = (k: number): Pt => [200 + 130 * k + 65, 650];
const FIVE: [string, string][] = [['123', '456'], ['124', '356'], ['125', '346'], ['134', '256'], ['135', '246']];

const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const move = (k: number, to: Pt, t0: number) => lerp(trayS(k), to, ease(f, t0, 16));
  const t1 = a(1, 0.45);
  const tG = a(3, 0.15);
  const gh = ease(f, a(2, 0.3), 10) * (1 - ease(f, a(3, 0.05), 10));
  const bad = ease(f, a(4, 0.3), 12);
  const five = wf(scene, 5, 'five');
  const grids = a(5, 0.08);
  const fade = 1 - ease(f, grids - 12, 10);
  return (
    <>
      <div style={{ opacity: fade }}>
        <Slots g={GS} glow={f >= a(3, 0.5) ? [0, 1] : undefined} />
        {range(6).map((k) => {
          const [vx, vy] = k === 0 ? move(0, cc(GS, 0, 0), t1) : k === 1 ? move(1, cc(GS, 1, 0), tG) : k === 2 ? move(2, cc(GS, 1, 1), tG + 10) : trayS(k);
          const placed = (k === 0 && f >= t1) || (k === 1 && f >= tG) || (k === 2 && f >= tG + 10);
          const col = placed ? (k === 0 ? TOP : BOT) : NEU;
          return <Tile key={k} p={130} at={[vx, vy]} v={k + 1} col={col} o={ease(f, 4 + k * 4, 8)} />;
        })}
        <Tile p={130} at={cc(GS, 0, 1)} v="2" ghost ring={C.amber} o={gh} />
        <Tile p={130} at={cc(GS, 1, 0)} v="2" ghost ring={C.amber} o={gh * (1 - ease(f, tG - 6, 6))} />
        <Tile p={130} at={cc(GS, 0, 1)} v="4+" ghost o={bad} />
        <Lab x={660} y={285} size={56} color={RED} o={bad}>4 or more up here:</Lab>
        <Lab x={660} y={355} size={56} color={RED} o={bad}>✗ goes down</Lab>
      </div>
      {FIVE.map(([t, b], k) => {
        const o = ease(f, grids + k * 9, 10);
        const g: Grid = { x: 130 + 340 * k, y: 250, p: 76, lens: [3, 3] };
        return (
          <div key={k} style={{ opacity: o }}>
            {[t, b].map((row, r) => row.split('').map((d, c) => <Tile key={`${r}${c}`} p={76} at={cc(g, r, c)} v={d} col={r === 0 ? TOP : BOT} />))}
            <div style={{ position: 'absolute', left: g.x + 84, top: 440, width: 60, height: 60, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
          </div>
        );
      })}
      <Lab x={960} y={640} size={110} color={C.green} align="center" weight={900} o={pop(f, five)}>5 grids</Lab>
    </>
  );
};

// ---------- sol1-rule ----------
const trayR = (k: number): Pt => [960 + (k - 6.5) * 118, 650];
const chipPos = (k: number, y: number): Pt => [960 + (k - 6.5) * 118, y];
const GR = G1;
// tiles 1..5 land: [row, col]
const LAND: [number, number][] = [[0, 0], [0, 1], [1, 0], [0, 2], [1, 1]];
const FULL_TOP = [1, 2, 4, 6, 7, 10, 12];
const FULL_BOT = [3, 5, 8, 9, 11, 13, 14];

const Sol1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const land = (k: number) => a(1, 0.1 + k * 0.16);
  const placed = LAND.filter((_, k) => f >= land(k) + 14);
  const tops = placed.filter(([r]) => r === 0).length;
  const bots = placed.filter(([r]) => r === 1).length;
  const trayO = 1 - ease(f, a(4, 0.05), 10);
  const wi = ease(f, a(2, 0.15), 10) * (1 - ease(f, a(3, 0), 8));
  const bad7 = ease(f, a(2, 0.5), 10);
  const up = ease(f, a(3, 0.3), 12);
  const cnt1 = ease(f, a(4, 0.2), 12);
  const full = ease(f, a(5, 0), 12);
  const chipT = (k: number) => a(5, 0.2 + k * 0.045);
  const chipsStart = ease(f, a(5, 0.1), 10);
  return (
    <>
      <Slots g={GR} />
      {/* placed tiles 1..5 */}
      {LAND.map(([r, c], k) => {
        const p = ease(f, land(k), 14);
        const from = trayR(k);
        const pos = lerp(from, cc(GR, r, c), p);
        return <Tile key={k} p={120} at={f < land(k) ? from : pos} v={k + 1} col={p >= 1 ? (r === 0 ? TOP : BOT) : NEU} o={(ease(f, 4 + k * 6, 8)) * (1 - full)} />;
      })}
      {/* tray */}
      {range(14).slice(5).map((k) => <Tile key={k} p={118} at={trayR(k)} v={k + 1} o={ease(f, 4 + k * 6, 8) * trayO} />)}
      {/* carets: next free cell of each row */}
      {f < a(5, 0) && (
        <>
          <Lab x={cc(GR, 0, Math.min(tops, 6))[0]} y={GR.y - 28} size={52} color={TOP} align="center" >▼</Lab>
          <Lab x={cc(GR, 1, Math.min(bots, 6))[0]} y={GR.y + 240 + 28} size={52} color={BOT} align="center">▲</Lab>
        </>
      )}
      {/* what-if */}
      <Tile p={120} at={cc(GR, 0, 4)} v="6" ghost ring={RED} o={wi} />
      <Tile p={120} at={cc(GR, 0, 3)} v="7" ghost ring={RED} o={wi * bad7} />
      <Lab x={1420} y={300} size={52} color={C.amber} o={wi}>what if?</Lab>
      <Lab x={1420} y={390} size={72} color={RED} weight={900} o={wi * bad7}>7 &gt; 6 ✗</Lab>
      {/* bottom needs the cell above */}
      <Svg>
        <Arrow pts={[[cc(GR, 1, 1)[0] + 34, cc(GR, 1, 1)[1] - 4], [cc(GR, 0, 1)[0] + 34, cc(GR, 0, 1)[1] + 4]]} color={C.amber} o={up * (1 - full)} w={12} />
      </Svg>
      <Lab x={1420} y={370} size={52} color={C.amber} o={up * (1 - full)}>filled above first</Lab>
      {/* counters + rule */}
      <Lab x={960} y={620} size={64} align="center" color={C.ink} o={cnt1 * (1 - full)}>
        <span style={{ color: TOP }}>top 3</span> · <span style={{ color: BOT }}>bottom 2</span>
      </Lab>
      <div style={{ position: 'absolute', left: 960, top: 690, transform: 'translateX(-50%)', opacity: ease(f, a(4, 0.55), 12) * (1 - full), whiteSpace: 'nowrap' }}>
        <Tex tex={T`\text{bottom} \le \text{top}`} size={84} />
      </div>
      {/* the full grid, then the 14 chips */}
      {FULL_TOP.map((v, c) => <Tile key={`t${v}`} p={120} at={cc(GR, 0, c)} v={v} col={TOP} o={full} />)}
      {FULL_BOT.map((v, c) => <Tile key={`b${v}`} p={120} at={cc(GR, 1, c)} v={v} col={BOT} o={full} />)}
      {ANSW.split('').map((ch, k) => (
        <div key={k} style={{ opacity: chipsStart }}>
          <TBChip k={tb(ch)} at={chipPos(k, 600)} w={88} o={pop(f, chipT(k))} />
          <Lab x={chipPos(k, 600)[0]} y={690} size={48} color={C.muted} align="center" o={ease(f, chipT(k), 8)}>{k + 1}</Lab>
        </div>
      ))}
    </>
  );
};

// ---------- the path map ----------
const P = (i: number, j: number): Pt => [260 + 105 * i, 805 - 96 * j];
type Ring = [string, string, number, number?]; // corner, colour, start, end
const MapBase: React.FC<{ scene: Scene; t: Record<string, number>; greyAt: number; diagAt: number; rings?: Ring[] }> = ({ t, greyAt, diagAt, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <polygon points={`${P(0, 0)} ${P(0, 7)} ${P(7, 7)}`} fill="rgba(138,145,160,0.2)" opacity={ease(f, greyAt, 14)} />
      {range(8).map((i) => (
        <g key={i} opacity={ease(f, 2 + i * 2, 14)}>
          <line x1={P(i, 0)[0]} y1={P(i, 0)[1]} x2={P(i, i)[0]} y2={P(i, i)[1]} stroke="#cfd5e3" strokeWidth={4} />
          <line x1={P(i, i)[0]} y1={P(i, i)[1]} x2={P(7, i)[0]} y2={P(7, i)[1]} stroke="#cfd5e3" strokeWidth={4} />
        </g>
      ))}
      <line x1={P(0, 0)[0]} y1={P(0, 0)[1]} x2={P(7, 7)[0]} y2={P(7, 7)[1]} stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, diagAt, 14)} />
      {range(8).flatMap((i) => range(i + 1).map((j) => {
        const k = `${i},${j}`;
        const o = k in t ? ease(f, t[k], 8) : 0;
        return (
          <g key={k}>
            <circle cx={P(i, j)[0]} cy={P(i, j)[1]} r={8} fill="#b3bacb" opacity={ease(f, 8 + i * 2, 10) * (1 - o)} />
            {o > 0 && (
              <text x={P(i, j)[0]} y={P(i, j)[1]} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" opacity={o}>
                {GV[k]}
              </text>
            )}
          </g>
        );
      }))}
      {rings.map(([k, col, st, en]) => {
        const [i, j] = k.split(',').map(Number);
        return <circle key={k} cx={P(i, j)[0]} cy={P(i, j)[1]} r={44} fill="none" stroke={col} strokeWidth={7} opacity={ease(f, st, 10) * (1 - (en === undefined ? 0 : ease(f, en, 8)))} />;
      })}
    </Svg>
  );
};
const MapLabels: React.FC<{ o: number }> = ({ o }) => (
  <>
    <Lab x={1040} y={790} size={52} color={TOP} o={o}>top →</Lab>
    <Lab x={40} y={300} size={50} color={BOT} o={o}>bottom ↑</Lab>
  </>
);

const Sol1Map: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const w = (i: number, ph: string, skip = 0, off = 0) => wf(scene, i, ph, skip, off);
  const t: Record<string, number> = {};
  const set = (i: number, j: number, fr: number) => {
    const k = `${i},${j}`;
    t[k] = Math.min(t[k] ?? 1e9, fr);
  };
  // L2: the rule at (4, 2)
  const tl = w(2, 'left');
  const tb = w(2, 'below');
  set(3, 2, tl);
  set(4, 1, tb);
  set(4, 2, tb + 8);
  // L3 row j=0, L4 row j=1, L5 row j=2
  range(8).forEach((i) => set(i, 0, w(3, 'lowest row') + i * 6));
  sq(scene, 4, 'one two three four five six seven').forEach((fr, n) => set(n + 1, 1, fr));
  sq(scene, 5, 'two five nine fourteen twenty seven').forEach((fr, n) => set(n + 2, 2, fr));
  // L6: keep adding
  const k0 = w(6, 'keep');
  const ORD: [number, number][] = [[3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [4, 4], [5, 4], [6, 4], [7, 4], [5, 5], [6, 5], [7, 5], [6, 6]];
  ORD.forEach(([i, j], n) => set(i, j, k0 + n * 4));
  // L7 / L8
  const f132 = w(7, 'one hundred');
  set(7, 6, w(7, 'is four'));
  const f429 = w(8, 'four hundred');
  set(7, 7, f429);
  const ringT = w(6, 'the five', 1);
  const walk = ease(f, a(0, 0.4), Math.round(a(1, 0.3) - a(0, 0.4)));
  const mini: Grid = { x: 1580, y: 150, p: 84, lens: [3, 3] };
  const miniO = ease(f, a(0, 0.15), 12) * (1 - ease(f, a(2, 0.0), 10));
  const arrows = ['→', '→', '↑', '↑', '→', '↑'];
  const route: Pt[] = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [3, 3]].map(([i, j]) => P(i, j));
  const ruleO = ease(f, a(2, 0.05), 10) * (1 - ease(f, a(3, 0.6) - 8, 8));
  const sumO = ease(f, a(7, 0), 10) * (1 - ease(f, a(8, 0), 8));
  const pillO = ease(f, a(1, 0.1), 10);
  return (
    <>
      <MapBase scene={scene} t={t} greyAt={a(1, 0.4)} diagAt={a(1, 0.4)} rings={[['3,3', C.green, ringT], ['6,6', C.blue, f132, a(8, 0)], ['7,5', C.amber, w(7, 'two hundred'), a(8, 0)], ['7,6', C.green, w(7, 'is four'), w(8, 'last step') - 8]]} />
      <MapLabels o={ease(f, a(0, 0.1), 12)} />
      <Svg>
        <polyline points={route.map((p) => p.join(',')).join(' ')} fill="none" stroke={BOT} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - walk} opacity={(1 - ease(f, a(2, 0.0), 10))} />
        {/* the rule at (4,2): from the left and from below */}
        <g opacity={ruleO}>
          <Arrow pts={[[P(3, 2)[0] + 34, P(3, 2)[1]], [P(4, 2)[0] - 40, P(4, 2)[1]]]} color={C.blue} w={7} />
          <Arrow pts={[[P(4, 1)[0], P(4, 1)[1] - 34], [P(4, 2)[0], P(4, 2)[1] + 40]]} color={C.amber} w={7} />
          <circle cx={P(4, 2)[0]} cy={P(4, 2)[1]} r={42} fill="none" stroke={TOP} strokeWidth={6} />
        </g>
        <Arrow pts={[[P(7, 6)[0], P(7, 6)[1] - 26], [P(7, 7)[0], P(7, 7)[1] + 24]]} color={TOP} w={9} o={ease(f, w(8, 'last step'), 10)} />
      </Svg>
      {/* small grid walked as right, right, up, up, right, up */}
      <div style={{ opacity: miniO }}>
        {[[1, 2, 5], [3, 4, 6]].map((row, r) => row.map((v, c) => <Tile key={`${r}${c}`} p={84} at={cc(mini, r, c)} v={v} col={r === 0 ? TOP : BOT} />))}
        {arrows.map((s, n) => (
          <Lab key={n} x={1596 + n * 46} y={380} size={52} align="center" weight={900} color={s === '→' ? TOP : BOT} o={ease(f, a(0, 0.45) + ((n + 0.3) / 6) * (a(1, 0.3) - a(0, 0.45)), 8)}>{s}</Lab>
        ))}
      </div>
      <Pill x={1050} y={150} color={TOP} size={48} o={pillO}>top = step right →</Pill>
      <Pill x={1050} y={246} color={BOT} size={48} o={ease(f, a(1, 0.2), 10)}>bottom = step up ↑</Pill>
      <Eq x={1050} y={340} size={96} end={a(3, 0.6)} parts={[['5', tl], ['{}+ 4', tb], ['= 9', tb + 8]]} />
      <Lab x={518} y={517} size={60} color={C.green} align="right" weight={900} o={ease(f, w(6, 'small grid'), 10)}>5 grids</Lab>
      <div style={{ opacity: sumO }}>
        <Eq x={1120} y={350} size={88} parts={[['132', f132], ['+', w(7, 'plus')], ['297', w(7, 'two hundred')], ['= 429', w(7, 'is four')]]} />
      </div>
      <Verdict x={1500} y={620} start={lineEnd(scene, 8)}>B · 429</Verdict>
    </>
  );
};

// ---------- sol2: the flip ----------
const FX = (k: number) => 960 + (k - 6.5) * 120;
const FY = 440;
const Bar: React.FC<{ k0: number; k1: number; y: number; color: string; o: number }> = ({ k0, k1, y, color, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <line x1={FX(k0) - 48} x2={FX(k1) + 48} y1={y} y2={y} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={FX(k0) - 48} x2={FX(k0) - 48} y1={y - 16} y2={y} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={FX(k1) + 48} x2={FX(k1) + 48} y1={y - 16} y2={y} stroke={color} strokeWidth={9} strokeLinecap="round" />
    </g>
  );

const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const slotsO = ease(f, a(1, 0.05), 12);
  const flipT = (k: number) => wf(scene, 5, 'flip') + (k - 5) * 9;
  const letter = (k: number) => {
    const o = EXW[k];
    return k >= 5 && f >= flipT(k) ? (o === 'T' ? 'B' : 'T') : o;
  };
  const topsAt = wf(scene, 1, 'seven');
  const tIdx = EXW.split('').map((c, k) => (c === 'T' ? k : -1)).filter((k) => k >= 0);
  const showWord = f >= a(3, 0);
  const lists = ease(f, a(0, 0.05), 10) * (1 - ease(f, a(1, 0.0), 8));
  const cntShow = (k: number) => ease(f, a(3, 0.18 + k * 0.1), 8);
  const counts = range(5).map((k) => `${cnt(EXW.slice(0, k + 1), 'T')}:${cnt(EXW.slice(0, k + 1), 'B')}`);
  const l4 = ease(f, a(4, 0.05), 10);
  const flipping = f >= flipT(5) && f < flipT(13);
  const tot = l4 * (1 - ease(f, flipT(5) - 8, 8)); // 7 T, 7 B is only true before the flip
  return (
    <>
      <Lab x={960} y={300} size={80} align="center" weight={900} o={lists}>all lists − bad lists</Lab>
      <Eq x={960} y={150} center size={96} parts={[[T`\binom{14}{7}`, wf(scene, 2, 'fourteen')], [T`= 3432`, wf(scene, 2, 'three thousand')]]} end={a(3, 0)} />
      {range(14).map((k) => {
        const isT = EXW[k] === 'T';
        const tOn = showWord || (isT && f >= topsAt + tIdx.indexOf(k) * 5);
        const bOn = showWord || f >= a(2, 0.05);
        const kind = isT ? (tOn ? 'T' : '?') : bOn ? 'B' : '?';
        const shown = showWord ? tb(letter(k)) : kind;
        return <TBChip key={k} k={shown} at={[FX(k), FY]} o={slotsO} w={96} h={90} />;
      })}
      {range(14).map((k) => <Lab key={k} x={FX(k)} y={FY + 85} size={48} align="center" color={C.muted} o={slotsO * (1 - ease(f, a(3, 0), 8))}>{k + 1}</Lab>)}
      <Lab x={FX(0) - 40} y={FY + 170} size={52} color={TOP} o={ease(f, topsAt, 10) * (1 - ease(f, a(3, 0), 8))}>7 on top</Lab>
      {counts.map((c, k) => <Lab key={k} x={FX(k)} y={FY + 85} size={48} align="center" color={k === 4 ? RED : C.ink} o={cntShow(k)}>{c}</Lab>)}
      <Lab x={FX(5) - 40} y={FY + 85} size={52} color={C.muted} o={ease(f, a(3, 0.15), 10) * (1 - l4)}>tops : bottoms so far</Lab>
      <Svg>
        <line x1={(FX(4) + FX(5)) / 2} x2={(FX(4) + FX(5)) / 2} y1={FY - 62} y2={FY + 130} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, a(3, 0.55), 10)} />
        <Bar k0={0} k1={13} y={FY - 80} color={C.muted} o={tot} />
        <Bar k0={0} k1={4} y={FY + 150} color={C.amber} o={l4} />
        <Bar k0={5} k1={13} y={FY + 150} color={C.blue} o={ease(f, a(4, 0.55), 10)} />
      </Svg>
      <Lab x={960} y={FY - 130} size={60} align="center" o={tot}><TB s="7 T" />, <TB s="7 B" /></Lab>
      <Lab x={(FX(0) + FX(4)) / 2} y={FY + 215} size={60} align="center" o={l4} color={C.ink}><span style={{ color: TOP }}>2 T</span>, <span style={{ color: BOT }}>3 B</span></Lab>
      <Lab x={(FX(5) + FX(13)) / 2} y={FY + 215} size={60} align="center" o={flipping ? 0 : ease(f, a(4, 0.55), 10)} color={C.ink}>
        {f >= flipT(13) ? <><span style={{ color: TOP }}>4 T</span>, <span style={{ color: BOT }}>5 B</span></> : <><span style={{ color: TOP }}>5 T</span>, <span style={{ color: BOT }}>4 B</span></>}
      </Lab>
      <Lab x={960} y={FY + 330} size={56} align="center" color={C.muted} o={ease(f, a(5, 0.05), 10)}>first 5 stay · the rest flips</Lab>
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const flipBack = (k: number) => wf(scene, 2, 'flip') + (k - 5) * 8;
  const letter = (k: number) => (k >= 5 && f >= flipBack(k) ? EXW[k] : FLIPPED[k]);
  const back = f >= flipBack(13) + 6;
  const still = f < flipBack(5) || back ? 1 : 0; // no totals while chips are flipping
  const chipsO = 1 - ease(f, a(3, 0), 10);
  const l3 = ease(f, a(3, 0.05), 12);
  const sixT = wf(scene, 0, 'six');
  const exampleRows = BADS.map((w) => [w, flipW(w)]);
  const sq14 = (w: string, x0: number, y: number) =>
    w.split('').map((c, k) => <div key={k} style={{ position: 'absolute', left: x0 + k * 46, top: y, width: 40, height: 40, borderRadius: 8, background: c === 'T' ? TOP : BOT }} />);
  return (
    <>
      <div style={{ opacity: chipsO }}>
        {range(14).map((k) => <TBChip key={k} k={tb(letter(k))} at={[FX(k), FY]} w={96} h={90} />)}
        <Svg>
          <Bar k0={0} k1={13} y={FY - 80} color={C.muted} o={ease(f, sixT, 10)} />
          <Bar k0={0} k1={4} y={FY + 80} color={C.amber} o={ease(f, a(0, 0.08), 10)} />
          <Bar k0={5} k1={13} y={FY + 80} color={C.blue} o={ease(f, a(0, 0.25), 10)} />
        </Svg>
        <Lab x={(FX(0) + FX(4)) / 2} y={FY + 145} size={60} align="center" color={C.ink} o={ease(f, a(0, 0.08), 10)}><span style={{ color: TOP }}>2 T</span>, <span style={{ color: BOT }}>3 B</span></Lab>
        <Lab x={(FX(5) + FX(13)) / 2} y={FY + 145} size={60} align="center" color={C.ink} o={still * ease(f, a(0, 0.25), 10)}><span style={{ color: TOP }}>{back ? 5 : 4} T</span>, <span style={{ color: BOT }}>{back ? 4 : 5} B</span></Lab>
        <Lab x={960} y={FY - 130} size={64} align="center" o={still * ease(f, sixT, 10)}>
          <span style={{ color: TOP }}>{back ? 7 : 6} T</span>, <span style={{ color: BOT }}>{back ? 7 : 8} B</span>
        </Lab>
        <Lab x={540} y={FY + 290} size={110} align="center" o={ease(f, wf(scene, 1, 'eight'), 10) * (1 - ease(f, a(2, 0), 8))}>
          <Tex tex={T`8 > 6`} size={110} />
        </Lab>
        <Lab x={760} y={FY + 290} size={56} align="left" color={RED} o={ease(f, wf(scene, 1, 'row must'), 10) * (1 - ease(f, a(2, 0), 8))}>so the bottom must get ahead</Lab>
      </div>
      {/* bad lists <-> lists with 6 on top */}
      <div style={{ opacity: l3 }}>
        <Lab x={420} y={190} size={60} align="center" color={RED} weight={900}>bad lists</Lab>
        <Lab x={1500} y={190} size={60} align="center" color={C.blue} weight={900}>lists with 6 on top</Lab>
        {exampleRows.map(([bw, fw], r) => (
          <div key={r}>
            {sq14(bw, 100, 260 + r * 86)}
            {sq14(fw, 1176, 260 + r * 86)}
          </div>
        ))}
        <Svg>
          {exampleRows.map((_, r) => (
            <g key={r} opacity={ease(f, wf(scene, 3, 'match') + r * 8, 10)}>
              <line x1={780} x2={1150} y1={280 + r * 86} y2={280 + r * 86} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
              <polygon points={`1160,${280 + r * 86} 1128,${264 + r * 86} 1128,${296 + r * 86}`} fill={C.muted} />
              <polygon points={`770,${280 + r * 86} 802,${264 + r * 86} 802,${296 + r * 86}`} fill={C.muted} />
            </g>
          ))}
        </Svg>
        <Eq x={500} y={530} center size={96} parts={[[T`\binom{14}{6}`, wf(scene, 3, 'fourteen choose six')], [T`= 3003`, wf(scene, 3, 'three thousand three')]]} />
        <Eq x={1390} y={545} center size={84} parts={[['3432', wf(scene, 4, 'three thousand')], ['-', wf(scene, 4, 'minus')], ['3003', wf(scene, 4, 'three thousand three')], ['= 429', wf(scene, 4, 'is four', 1)]]} />
        <Pill x={960} y={770} color={C.violet} size={56} center o={ease(f, a(5, 0.35), 12)}>big grid? flip and subtract</Pill>
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; letter: string; value: string; note: React.ReactNode; o: number; children?: React.ReactNode }> = ({ x, letter, value, note, o, children }) =>
  o <= 0 ? null : (
    <Card x={x} y={140} w={410} h={450} border={RED} style={{ opacity: o, transform: `translateY(${(1 - o) * 24}px)`, textAlign: 'center' }}>
      <div style={{ position: 'absolute', left: 20, top: 16, width: 64, height: 64, borderRadius: "50%", background: RED, color: "#fff", fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 84, fontWeight: 900, color: RED, marginTop: 52 }}>{value}</div>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.ink, marginTop: 4, lineHeight: 1.2 }}>{note}</div>
      {children}
    </Card>
  );
/** Small path map icon: n x n corners, a ring on the top right corner, optionally a path that crosses the diagonal. */
const MiniMap: React.FC<{ n: number; cross?: boolean; style?: React.CSSProperties }> = ({ n, cross, style }) => {
  const s = 176 / n;
  const q = (i: number, j: number): Pt => [20 + i * s, 205 - j * s];
  return (
    <svg width={230} height={230} viewBox="0 0 230 230" style={{ position: 'absolute', left: 90, top: 216, ...style }}>
      <polygon points={`${q(0, 0)} ${q(0, n - 1)} ${q(n - 1, n - 1)}`} fill="rgba(138,145,160,0.25)" />
      {range(n).flatMap((i) => range(n).map((j) => (i >= j || cross ? <circle key={`${i}${j}`} cx={q(i, j)[0]} cy={q(i, j)[1]} r={5} fill="#b3bacb" /> : null)))}
      <line x1={q(0, 0)[0]} y1={q(0, 0)[1]} x2={q(n - 1, n - 1)[0]} y2={q(n - 1, n - 1)[1]} stroke={RED} strokeWidth={4} strokeDasharray="10 8" />
      {cross ? (
        <polyline points={[[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3], [3, 3]].map(([i, j]) => q(Math.min(i, n - 1), Math.min(j, n - 1)).join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <circle cx={q(n - 1, n - 1)[0]} cy={q(n - 1, n - 1)[1]} r={16} fill="none" stroke={RED} strokeWidth={7} />
      )}
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const barW = 1500;
  const bar = ease(f, wf(scene, 4, 'three thousand three'), 24);
  const half = ease(f, a(4, 0.1), 12);
  return (
    <>
      <TrapCard x={60} letter="A" value="132" note="2 × 6 grid" o={ease(f, a(0, 0.06), 12)}><MiniMap n={7} /></TrapCard>
      <TrapCard x={500} letter="C" value="1430" note="2 × 8 grid" o={ease(f, a(1, 0.06), 12)}><MiniMap n={9} /></TrapCard>
      <TrapCard x={940} letter="E" value="3432" note="all lists" o={ease(f, a(2, 0.06), 12)}><MiniMap n={4} cross /></TrapCard>
      <TrapCard x={1380} letter="D" value="1716" note={<span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>half are bad</span>} o={ease(f, a(3, 0.06), 12)}>
        <div style={{ fontSize: 52, fontWeight: 800, color: C.muted, marginTop: 40 }}>3432 ÷ 2</div>
      </TrapCard>
      <div style={{ opacity: half }}>
        <div style={{ position: 'absolute', left: 210, top: 670, width: barW, height: 76, borderRadius: 18, background: '#d6dbe8', boxShadow: '0 6px 20px rgba(30,40,80,0.1)', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: barW * 0.875, top: 0, bottom: 0, right: 0, background: C.green, opacity: bar }} />
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: barW * 0.875 * bar, background: RED }} />
        </div>
        <Lab x={230} y={708} size={52} color="#fff" o={bar}>3003 bad</Lab>
        <Lab x={210 + barW - 8} y={708} size={52} color="#fff" align="right" o={bar > 0.95 ? 1 : 0}>429</Lab>
        <div style={{ position: 'absolute', left: 210 + barW / 2 - 3, top: 650, width: 6, height: 116, background: C.ink }} />
        <Lab x={210 + barW / 2} y={800} size={52} align="center" o={half}>half = 1716</Lab>
        <Lab x={210 + barW} y={636} size={48} align="right" color={C.muted} o={half}>all 3432 lists</Lab>
      </div>
    </>
  );
};

// ---------- variant ----------
const GV6: Grid = { x: 660, y: 540, p: 100, lens: [6, 3] };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard o={ease(f, 2, 12)}>{V_TEXT}</QCard>
      <Slots g={GV6} o={ease(f, wf(scene, 0, 'six cells'), 12)} />
      {range(9).map((k) => (
        <Tile key={k} p={100} at={[150 + 96 * (k % 3), 590 + 92 * Math.floor(k / 3)]} v={k + 1} o={ease(f, a(1, 0.05) + k * 4, 8)} />
      ))}
      <Lab x={1560} y={640} size={64} color={C.violet} align="center" weight={900} o={ease(f, a(1, 0.5), 12)}>how many ways?</Lab>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const w = (i: number, ph: string, skip = 0) => wf(scene, i, ph, skip);
  const t: Record<string, number> = {};
  range(7).forEach((i) => range(Math.min(i, 3) + 1).forEach((j) => { t[`${i},${j}`] = a(1, 0) + (i + j) * 3; })); // the map from solution 1
  t['5,3'] = w(1, 'twenty eight');
  t['6,2'] = w(1, 'plus');
  t['6,3'] = w(1, 'is forty', 1);
  const route: Pt[] = [[0, 0], [6, 0], [6, 3]].map(([i, j]) => P(i, j));
  const walk = ease(f, a(0, 0.35), Math.round(0.5 * scene.lines[0].frames));
  return (
    <>
      <MapBase scene={scene} t={t} greyAt={0} diagAt={0} rings={[['5,3', C.blue, w(1, 'left')], ['6,2', C.amber, w(1, 'below')], ['6,3', C.green, t['6,3']]]} />
      <Svg>
        <polyline points={route.map((p) => p.join(',')).join(' ')} fill="none" stroke={BOT} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - walk} opacity={1 - ease(f, a(1, 0) - 8, 8)} />
      </Svg>
      <MapLabels o={1} />
      <Pill x={1040} y={150} color={TOP} size={48} o={ease(f, a(0, 0.3), 10)}>6 steps right →</Pill>
      <Pill x={1040} y={246} color={BOT} size={48} o={ease(f, a(0, 0.5), 10)}>3 steps up ↑</Pill>
      <Eq x={1040} y={352} size={84} parts={[['28', t['5,3']], ['{}+ 20', t['6,2']], ['= 48', t['6,3']]]} end={a(2, 0)} />
      <Eq x={1040} y={352} size={84} parts={[[T`\binom{9}{3} - \binom{9}{2}`, a(2, 0.02)]]} />
      <Eq x={1040} y={492} size={84} parts={[['= 84', w(2, 'eighty four')], ['{}- 36', w(2, 'thirty six')], ['= 48', w(2, 'forty eight')]]} />
      <Lab x={1040} y={640} size={48} color={C.muted} o={ease(f, a(2, 0.35), 12)}>flipped lists: 2 on top,</Lab>
      <Lab x={1040} y={694} size={48} color={C.muted} o={ease(f, a(2, 0.35), 12)}>7 on the bottom</Lab>
      <Answer x={1750} y={738} value="48" start={lineEnd(scene, 2)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const g: Grid = { x: 765, y: 250, p: 130, lens: [3, 3] };
  const s1 = 1 - ease(f, a(1, 0) - 2, 10);
  const row = ease(f, a(1, 0.02), 10);
  const tileY = 330;
  return (
    <>
      <div style={{ opacity: s1 }}>
        <Slots g={g} />
        <Tile p={130} at={cc(g, 0, 0)} v={1} col={TOP} o={ease(f, 6, 10)} />
        <Tile p={130} at={cc(g, 0, 1)} v="2" ghost ring={C.amber} o={ease(f, wf(scene, 0, 'next to'), 10)} />
        <Tile p={130} at={cc(g, 1, 0)} v="2" ghost ring={C.amber} o={ease(f, wf(scene, 0, 'below'), 10)} />
      </div>
      {ANSW.split('').map((ch, k) => (
        <div key={k}>
          <Tile p={118} at={chipPos(k, tileY)} v={k + 1} o={row} />
          <TBChip k={tb(ch)} at={chipPos(k, tileY + 100)} w={88} o={pop(f, a(1, 0.15 + k * 0.04))} />
        </div>
      ))}
      <Lab x={960} y={600} size={66} align="center" weight={900} o={ease(f, a(2, 0.05), 12)}>
        <span style={{ background: C.violetSoft, borderRadius: 24, padding: '6px 28px', color: C.violet }}>rows + columns</span>
        <span style={{ margin: '0 26px', color: C.muted }}>→</span>
        <span style={{ background: C.primarySoft, borderRadius: 24, padding: '6px 28px', color: TOP }}>bottom never ahead</span>
      </Lab>
      <SignOff start={a(3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-small': Sol1Small,
  'sol1-rule': Sol1Rule,
  'sol1-map': Sol1Map,
  'sol2-flip': Sol2Flip,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the empty 2 x 7 grid with the 1 placed, two arrows, loose tiles 2, 3, 4 and a "?". No answer.
export const Thumb: React.FC = () => {
  const g: Grid = { x: 20, y: 130, p: 86, lens: [7, 7] };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Fill This', <span key="g" style={{ color: RED }}>Grid</span>]}>
      <svg viewBox="0 0 690 520" width={660} height={497}>
        <foreignObject x={0} y={0} width={690} height={520}>
          <div style={{ position: 'relative', width: 690, height: 520 }}>
            <Slots g={g} />
            <Tile p={86} at={cc(g, 0, 0)} v={1} col={TOP} />
            {[2, 3, 4].map((v, k) => <Tile key={v} p={92} at={[70 + k * 104, 400]} v={v} />)}
            <Lab x={470} y={400} size={140} color={RED} align="center" weight={900}>?</Lab>
          </div>
        </foreignObject>
        <Arrow pts={[[40, 90], [610, 90]]} color={TOP} w={11} />
        <Arrow pts={[[654, 136], [654, 300]]} color={BOT} w={11} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
