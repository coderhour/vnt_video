import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-numbers-all-miss';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = '#0cc281';
const VIO = '#7b61ff';
const AMB = '#f5a524';
const RED = C.red;
const OK = C.green;
const GREY = '#e8eaf1';
const STAMP = [GRN, VIO, AMB, '#3c83f6'];
const DS = [2, 3, 5, 7];
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
const stays = (n: number, ds = DS) => ds.every((d) => n % d !== 0);
const PRIMES = Array.from({ length: 99 }, (_, i) => i + 2).filter((n) => Array.from({ length: n - 2 }, (_, j) => j + 2).every((d) => n % d));

// ---------- building blocks ----------
const Show: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, from, to = INF, size = 56, color = C.ink, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.2, opacity: p * (1 - ease(f, to - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; from: number; to?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, from, to = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, from)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, from, 6) * (1 - ease(f, to - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color: string; from: number; to?: number }> = ({ x, y, w, h, color, from, to = INF }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
  </Win>
);

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number; chime: number }> = ({ x, y, value, sub, start, chime }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
      </div>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

/** A number tile: free position, optional fill (`on` frame), red strike (`strike` frame). */
const NumTile: React.FC<{ x: number; y: number; w?: number; h?: number; n: string | number; from: number; to?: number; fill?: string; fillAt?: number; strike?: number; size?: number; ring?: string }> = ({
  x, y, w = 130, h = 100, n, from, to = INF, fill, fillAt = from, strike = INF, size = 56, ring,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 10), k = ease(f, fillAt, 8), s = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
      background: s > 0 ? 'rgba(239,67,67,0.12)' : fill && k > 0 ? fill : '#fff', color: s > 0.5 ? '#9aa0b4' : fill && k > 0.5 ? '#fff' : C.ink,
      border: `4px solid ${ring ?? (s > 0 ? RED : fill && k > 0 ? fill : '#cfd3e0')}`, opacity: p * (1 - ease(f, to - 7, 7)), transform: `scale(${0.85 + 0.15 * p})` }}>
      {n}
      <div style={{ position: 'absolute', left: 6, top: h / 2 - 5, width: (w - 12) * s, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />
    </div>
  );
};

type St = { fill?: string; ring?: string; strike?: number; fade?: boolean; fillAt?: number };
/** The 1..max grid, 10 per row (`crop` = [rows, cols] shows only a corner). */
const Grid: React.FC<{ x: number; y: number; t?: number; tw?: number; fs?: number; max?: number; from?: number; to?: number; crop?: [number, number]; st?: (n: number) => St | undefined }> = ({
  x, y, t = 72, tw = 78, fs, max = 100, from = 0, to = INF, crop, st,
}) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const tiles = [];
  for (let n = 1; n <= max; n++) {
    const r = Math.floor((n - 1) / 10), c = (n - 1) % 10;
    if (crop && (r >= crop[0] || c >= crop[1])) continue;
    const s = st?.(n) ?? {};
    const k = s.fill ? ease(f, s.fillAt ?? 0, 8) : 0, x2 = ease(f, s.strike ?? INF, 12);
    tiles.push(
      <div key={n} style={{ position: 'absolute', left: x + c * tw, top: y + r * t, width: tw - 6, height: t - 6, boxSizing: 'border-box', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (n > 99 ? 40 : 48), fontWeight: 800,
        background: x2 > 0 ? 'rgba(239,67,67,0.12)' : k > 0 ? s.fill : '#fff', color: x2 > 0.5 || s.fade ? '#a3a9bb' : k > 0.5 ? '#fff' : C.ink,
        border: `3px solid ${s.ring ?? (x2 > 0 ? RED : k > 0 ? s.fill : '#d5d9e6')}` }}>
        {n}
        {x2 > 0 && <div style={{ position: 'absolute', left: 4, top: (t - 6) / 2 - 3, width: (tw - 14) * x2, height: 6, borderRadius: 3, background: RED, transform: 'rotate(-35deg)', transformOrigin: '0 50%' }} />}
      </div>,
    );
  }
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{tiles}</div>;
};

const Stamp: React.FC<{ x: number; y: number; d: number; from: number; to?: number; off?: boolean; size?: number }> = ({ x, y, d, from, to = INF, off, size = 56 }) => (
  <Chip x={x} y={y} from={from} to={to} color={off ? '#b9bdcc' : STAMP[DS.indexOf(d)]} size={size}>× {d}</Chip>
);

const Blank: React.FC<{ x: number; y: number; from: number; to: number; w?: number; h?: number }> = ({ x, y, from, to, w = 140, h = 110 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px dashed ${VIO}`, borderRadius: 20, boxSizing: 'border-box', opacity: ease(f, from, 8) }} />;
};

// ---------- scenes ----------
const stampRow = (s: Scene, from: number, to = INF) => DS.map((d, i) => <Stamp key={d} x={1000 + (i % 2) * 400} y={250 + Math.floor(i / 2) * 150} d={d} from={from + i * 8} to={to} size={72} />);

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Grid x={100} y={130} from={-20} />
    {stampRow(scene, 20)}
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <Grid x={100} y={130} from={-20} />
    <Show x={930} y={140} from={at(scene, 0, 0.2)} size={56} weight={700}>
      <div style={{ whiteSpace: 'normal', width: 940, lineHeight: 1.3 }}>
        How many whole numbers from 1 to 100 are <Mark on={at(scene, 2, 0.35)}>not</Mark> multiples of 2, 3, 5 or 7?
      </div>
    </Show>
    {[['A', 21], ['B', 22], ['C', 25]].map(([l, v], i) => (
      <Chip key={l} x={930 + i * 230} y={480} from={at(scene, 3, 0.05 + i * 0.3)} color={VIO} soft size={56}>{l}  {v}</Chip>
    ))}
    {[['D', 28], ['E', 78]].map(([l, v], i) => (
      <Chip key={l} x={930 + i * 230} y={610} from={at(scene, 4, 0.05 + i * 0.4)} color={VIO} soft size={56}>{l}  {v}</Chip>
    ))}
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Grid x={100} y={130} from={-20} st={(n) => (n === 11 ? { fill: GRN, fillAt: at(scene, 0, 0.05) } : n === 14 ? { fill: RED, fillAt: l1 + 6, strike: l1 + 6 } : undefined)} />
      <NumTile x={1000} y={150} w={200} h={140} n={11} size={90} from={at(scene, 0, 0.05)} to={l1} fill={GRN} />
      {DS.map((d, i) => (
        <Chip key={d} x={960 + i * 220} y={340} from={at(scene, 0, 0.35 + i * 0.1)} to={l1} color="#9aa0b4" soft size={52}>{d}: no</Chip>
      ))}
      <Chip x={1000} y={480} from={at(scene, 0, 0.75)} to={l1} color={GRN} size={64}>11 stays</Chip>
      <NumTile x={1000} y={150} w={200} h={140} n={14} size={90} from={l1 + 4} strike={at(scene, 1, 0.55)} />
      <Chip x={960} y={340} from={at(scene, 1, 0.15)} color={RED} size={52}>2: yes</Chip>
      <Chip x={1190} y={340} from={at(scene, 1, 0.35)} color={RED} size={52}>7: yes</Chip>
      <Chip x={1000} y={480} from={at(scene, 1, 0.6)} color={RED} size={64}>out</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Grid x={100} y={130} from={-20} />
    <Show x={930} y={140} from={0} size={52} weight={700}>
      <div style={{ whiteSpace: 'normal', width: 940, lineHeight: 1.3 }}>How many whole numbers from 1 to 100 are not multiples of 2, 3, 5 or 7?</div>
    </Show>
    <Countdown scene={scene} seconds={5} x={1380} y={545} tick={TICK} />
  </>
);

const Sol1Kind: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const row = [2, 3, 5, 7, 11, 13, 17, 19];
  return (
    <>
      {/* L0 */}
      {DS.map((d, i) => <Stamp key={d} x={400 + i * 290 - 60} y={170} d={d} from={4 + i * 6} to={l1} size={64} />)}
      <NumTile x={860} y={380} w={200} h={200} n="?" size={130} from={at(scene, 0, 0.5)} to={l1} ring={VIO} />
      <Show x={960} y={640} from={at(scene, 0, 0.6)} to={l1} center size={60}>what kind of number stays?</Show>
      {/* L1 */}
      <Card x={250} y={170} w={640} h={440} color={GRN} from={l1} to={l2} />
      <Card x={1030} y={170} w={640} h={440} color={VIO} from={at(scene, 1, 0.45)} to={l2} />
      <Chip x={570} y={210} center from={l1 + 6} to={l2} color={GRN} size={64}>prime</Chip>
      <Show x={570} y={350} center from={l1 + 14} to={l2} size={150}>13</Show>
      <Chip x={1350} y={210} center from={at(scene, 1, 0.5)} to={l2} color={VIO} size={60}>primes multiplied</Chip>
      <Show x={1350} y={370} center from={at(scene, 1, 0.6)} to={l2} size={84}>12 = 2 × 2 × 3</Show>
      {/* L2 */}
      {row.map((n, i) => (
        <NumTile key={n} n={n} x={150 + i * 190} y={260} w={150} from={l2 + i * 4} to={l3} fill={n > 7 ? GRN : undefined} fillAt={at(scene, 2, 0.5)} strike={n <= 7 ? at(scene, 2, 0.3) : INF} size={64} />
      ))}
      <Show x={1700} y={282} from={l2 + 30} to={l3} size={64} color={C.muted}>…</Show>
      <Show x={150} y={470} from={at(scene, 2, 0.35)} to={l3} size={56} color={RED}>2, 3, 5, 7 are out</Show>
      <Show x={150} y={570} from={at(scene, 2, 0.6)} to={l3} size={56} color={GRN}>11, 13, 17, … stay</Show>
      {/* L3 + L4 */}
      <Show x={960} y={150} center from={l3 + 4} size={120}>11 × 11 = 121</Show>
      <div style={{ position: 'absolute', left: 200, top: 400, width: 1000, height: 40, borderRadius: 20, background: GRN, opacity: ease(useCurrentFrame(), l3 + 20, 10) * (useCurrentFrame() >= l3 ? 1 : 0) }} />
      <Show x={200} y={455} from={l3 + 24} size={52} color={C.muted}>1</Show>
      <Show x={1130} y={455} from={l3 + 24} size={52} color={C.muted}>100</Show>
      <Chip x={1410} y={374} center from={at(scene, 3, 0.55)} color={RED} size={60}>121</Chip>
      <Show x={1410} y={475} center from={at(scene, 3, 0.7)} size={52} color={RED}>too big!</Show>
      <Chip x={960} y={650} center from={l4 + 8} color={VIO} size={60}>past 1: one prime bigger than 7</Chip>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const f = useCurrentFrame();
  return (
    <>
      {PRIMES.map((n, i) => {
        const r = Math.floor(i / 10), c = i % 10, small = n <= 7;
        const d = small ? ease(f, at(scene, 1, 0.5), 14) * 0 : 0;
        return (
          <NumTile key={n} n={n} x={210 + c * 150} y={130 + r * 125 + d} w={130} from={at(scene, 0, 0.05) + i * 2} fill={n > 7 && f >= l2 ? GRN : undefined} fillAt={l2 + 6}
            strike={small ? at(scene, 1, 0.45) : INF} size={56} />
        );
      })}
      <Chip x={210} y={525} from={at(scene, 0, 0.7)} to={l2} color={VIO} size={64}>25 primes</Chip>
      <Show x={210} y={510} from={at(scene, 2, 0.05)} size={90}>25 − 4 = <span style={{ color: OK }}>21</span></Show>
      <NumTile x={210} y={690} w={130} h={110} n={1} from={l3 + 10} fill={GRN} fillAt={at(scene, 3, 0.6)} size={64} />
      {DS.map((d, i) => <Chip key={d} x={400 + i * 230} y={705} from={at(scene, 3, 0.15 + i * 0.1)} color="#9aa0b4" soft size={48}>{d}: no</Chip>)}
      <Chip x={1330} y={705} from={at(scene, 3, 0.65)} color={GRN} size={52}>1 stays</Chip>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Show x={500} y={260} from={4} size={140}>21 + 1 =</Show>
      <Blank x={1060} y={270} from={10} to={l1} />
      <Badge x={1250} y={330} value="22" sub="numbers" start={at(scene, 1, 0.1)} chime={endOf(scene, 1) - 12} />
      <Chip x={960} y={640} center from={at(scene, 2, 0.1)} color={OK} size={80}>B  22 ✓</Chip>
    </>
  );
};

const Sol2Blocks: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const T30 = (n: number): St | undefined => (stays(n, [2, 3, 5]) ? (n === 7 ? { fill: GRN, ring: GRN } : { fill: GRN }) : { strike: l2 + 4 + n, fade: true });
  return (
    <>
      {DS.map((d, i) => <Stamp key={d} x={300 + i * 330} y={130} d={d} from={4 + i * 6} off={d === 7} size={56} />)}
      {[0, 1, 2].map((i) => (
        <Card key={i} x={300 + i * 480} y={300} w={420} h={160} color={VIO} from={at(scene, 1, 0.3 + i * 0.2)} to={l2} />
      ))}
      {['1–30', '31–60', '61–90'].map((t, i) => <Show key={t} x={510 + i * 480} y={345} center from={at(scene, 1, 0.35 + i * 0.2)} to={l2} size={64}>{t}</Show>)}
      <Show x={960} y={540} center from={at(scene, 1, 0.55)} to={l2} size={60} color={VIO}>2, 3, 5 all divide 30</Show>
      <Grid x={100} y={260} t={72} max={30} from={l2 - 4} st={(n) => (stays(n, [2, 3, 5]) ? { fill: GRN, fillAt: at(scene, 2, 0.45 + (n % 29) * 0.004) } : { strike: at(scene, 2, 0.15), fade: true })} />
      <Show x={930} y={270} from={at(scene, 2, 0.5)} size={72} color={GRN}>8 stay</Show>
      <Show x={930} y={380} from={at(scene, 2, 0.6)} size={52}>1, 7, 11, 13, 17, 19, 23, 29</Show>
      <Show x={100} y={560} from={l3 + 4} size={84}>3 × 8 = 24</Show>
      <NumTile x={700} y={555} w={120} h={100} n={91} from={at(scene, 3, 0.45)} fill={GRN} size={52} />
      <NumTile x={840} y={555} w={120} h={100} n={97} from={at(scene, 3, 0.55)} fill={GRN} size={52} />
      <Show x={700} y={670} from={at(scene, 3, 0.6)} size={48} color={C.muted}>90 + 1, 90 + 7</Show>
      <Show x={700} y={735} from={at(scene, 3, 0.7)} size={48} color={C.muted}>91–100 left over</Show>
      <Show x={1010} y={560} from={at(scene, 3, 0.8)} size={84}>24 + 2 = <span style={{ color: VIO }}>26</span></Show>
    </>
  );
};

const PROD = [[1, 7], [7, 49], [11, 77], [13, 91]];
const Sol2Seven: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  return (
    <>
      {DS.map((d, i) => <Stamp key={d} x={300 + i * 330} y={130} d={d} from={4 + i * 6} size={56} />)}
      <Show x={250} y={250} from={at(scene, 0, 0.45)} to={at(scene, 1, 0)} size={56}>7 × 2 = 14 <span style={{ color: RED }}>already out</span></Show>
      <Show x={250} y={330} from={at(scene, 0, 0.6)} to={at(scene, 1, 0)} size={56}>7 × 3 = 21 <span style={{ color: RED }}>already out</span></Show>
      <Show x={250} y={410} from={at(scene, 0, 0.75)} to={at(scene, 1, 0)} size={56}>7 × 11 = 77 <span style={{ color: GRN }}>still here</span></Show>
      <Chip x={250} y={520} from={at(scene, 0, 0.85)} to={at(scene, 1, 0)} color={VIO} size={60}>26 so far</Chip>
      {PROD.map(([k, v], i) => {
        const from = at(scene, 1, [0.02, 0.32, 0.55, 0.8][i]);
        return (
          <div key={k}>
            <Show x={250} y={250 + i * 105} from={from} size={70}>7 × {k} =</Show>
            <NumTile x={640} y={246 + i * 105} w={150} h={90} n={v} from={from + 6} strike={at(scene, 2, 0.65)} size={56} />
          </div>
        );
      })}
      <Show x={250} y={670} from={at(scene, 2, 0.1)} size={70}>7 × 17 = <span style={{ color: RED }}>119</span></Show>
      <Chip x={930} y={668} from={at(scene, 2, 0.35)} color={RED} size={52}>past 100</Chip>
      <Chip x={1100} y={250} from={at(scene, 2, 0.65)} to={l3} color={RED} size={64}>4 numbers go</Chip>
      <Show x={1100} y={330} from={l3 + 6} size={100}>26 − 4 = <span style={{ color: OK }}>22</span></Show>
      <Chip x={1100} y={470} from={at(scene, 3, 0.4)} color={OK} size={60}>It matches!</Chip>
    </>
  );
};

const K: St = { fill: GRN };
const survivor = (n: number) => n === 1 || (n > 7 && PRIMES.includes(n));
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const g = (a: number, b: number, st: (n: number) => St | undefined) => <Grid x={100} y={130} from={a} to={b} st={st} />;
  return (
    <>
      {/* A */}
      <Win from={L(0)} to={L(1)}>
        {g(L(0), L(1), (n) => (survivor(n) ? (n === 1 ? { ring: RED, fill: GRN, fillAt: INF } : K) : { fade: true }))}
        <Chip x={930} y={150} from={L(0) + 4} color={RED} size={60}>choice A: 21</Chip>
        <Show x={930} y={290} from={at(scene, 0, 0.3)} size={80}>25 − 4 = 21</Show>
        <Show x={930} y={420} from={at(scene, 0, 0.55)} size={56} color={RED}>tile 1 is left out</Show>
      </Win>
      {/* C */}
      <Win from={L(1)} to={L(2)}>
        {g(L(1), L(2), (n) => (PRIMES.includes(n) ? (n <= 7 ? { fill: AMB, fillAt: 0, strike: at(scene, 1, 0.45) } : { fill: AMB }) : n === 1 ? { fill: GRN, fillAt: at(scene, 1, 0.75) } : { fade: true }))}
        <Chip x={930} y={150} from={L(1) + 4} color={RED} size={60}>choice C: 25</Chip>
        <Show x={930} y={290} from={at(scene, 1, 0.1)} size={64}>all 25 primes</Show>
        <Show x={930} y={400} from={at(scene, 1, 0.45)} size={56} color={RED}>2, 3, 5, 7 must go</Show>
        <Show x={930} y={500} from={at(scene, 1, 0.75)} size={56} color={GRN}>1 must come in</Show>
      </Win>
      {/* D */}
      <Win from={L(2)} to={L(4)}>
        {g(L(2), L(4), (n) => (survivor(n) ? K : stays(n, [2, 3, 7]) ? { ring: AMB, fill: AMB, fillAt: L(3) + 6 } : { fade: true }))}
        <Chip x={930} y={150} from={L(2) + 4} color={RED} size={60}>choice D: 28</Chip>
        <Show x={930} y={290} from={at(scene, 2, 0.25)} size={56}>5s not crossed off</Show>
        <Show x={930} y={400} from={at(scene, 3, 0.2)} size={52} color={AMB}>5, 25, 55, 65, 85, 95</Show>
        <Show x={930} y={500} from={at(scene, 3, 0.75)} size={80}>22 + 6 = <span style={{ color: RED }}>28</span></Show>
      </Win>
      {/* E */}
      <Win from={L(4)}>
        {g(L(4), INF, (n) => (survivor(n) ? { fade: true } : { fill: RED, fillAt: L(4) + 4 }))}
        <Chip x={930} y={150} from={L(4) + 4} color={RED} size={60}>choice E: 78</Chip>
        <Show x={930} y={290} from={at(scene, 4, 0.1)} size={80}>100 − 22 = 78</Show>
        <Show x={930} y={420} from={at(scene, 4, 0.4)} size={56} color={RED}>78 are crossed off</Show>
        <Show x={930} y={510} from={at(scene, 4, 0.7)} size={56} color={GRN}>we want the ones that stay</Show>
      </Win>
    </>
  );
};

const VTXT = 'How many whole numbers from 1 to 50 are not multiples of 2, 3, 5 or 7?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Grid x={100} y={180} max={50} from={-20} />
    <Show x={930} y={170} from={at(scene, 0, 0.5)} size={100}>Stop at 50!</Show>
    <Show x={930} y={330} from={at(scene, 1, 0.1)} size={56} weight={700}><div style={{ whiteSpace: 'normal', width: 940, lineHeight: 1.3 }}>{VTXT}</div></Show>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Grid x={100} y={180} max={50} from={-20} />
    <Show x={930} y={130} from={0} size={50} weight={700}><div style={{ whiteSpace: 'normal', width: 940, lineHeight: 1.3 }}>{VTXT}</div></Show>
    <Countdown scene={scene} seconds={5} x={1380} y={545} tick={TICK} />
  </>
);

const P50 = PRIMES.filter((p) => p <= 50);
const VarAnswer: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={960} y={140} center from={at(scene, 0, 0.1)} color={VIO} size={64}>1, or a prime bigger than 7</Chip>
      {P50.map((n, i) => {
        const r = Math.floor(i / 8), c = i % 8, small = n <= 7;
        const d = small ? 0 : 0;
        return <NumTile key={n} n={n} x={420 + c * 150} y={270 + r * 125 + d} w={130} from={l1 + i * 2} fill={n > 7 && f >= l2 ? GRN : undefined} fillAt={l2 + 6} strike={small ? at(scene, 1, 0.5) : INF} size={56} />;
      })}
      <NumTile n={1} x={240} y={270} w={130} from={l2 + 4} fill={GRN} size={56} />
      <Show x={360} y={520} from={at(scene, 1, 0.6)} size={84}>15 − 4 = <span style={{ color: GRN }}>11</span></Show>
      <Show x={360} y={650} from={l2 + 14} size={84}>11 + 1 =</Show>
      <Blank x={800} y={655} from={l2 + 14} to={l3} />
      <Badge x={800} y={690} value="12" sub="numbers" start={at(scene, 3, 0.1)} chime={endOf(scene, 3) - 10} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Show x={960} y={190} center from={at(scene, 0, 0.1)} size={84}>What kind of number can stay?</Show>
    <Chip x={960} y={300} center from={at(scene, 1, 0.1)} color={VIO} size={64}>primes bigger than 7</Chip>
    <Show x={960} y={480} center from={at(scene, 1, 0.45)} size={100}>11 × 11 = 121 <span style={{ color: RED }}>&gt; 100</span></Show>
    <NumTile x={845} y={640} w={230} h={200} n={1} from={at(scene, 2, 0.05)} fill={GRN} size={130} />
    <SignOff start={at(scene, 2, 0.5)} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-kind': Sol1Kind,
  'sol1-count': Sol1Count,
  'sol1-answer': Sol1Answer,
  'sol2-blocks': Sol2Blocks,
  'sol2-seven': Sol2Seven,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a corner of the plain grid and the four stamps. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', <span key="u" style={{ color: RED }}>Stays?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Grid x={20} y={20} t={100} tw={100} fs={56} crop={[5, 6]} max={56} from={-20} />
      {DS.map((d, i) => <Stamp key={d} x={20 + i * 150} y={560} d={d} from={-20} size={44} />)}
    </div>
  </ThumbFrame>
);

export type { Scene };
