import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-box-360-least-wrap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GRN = C.primary;
const lf = (s: Scene, i: number, t = 0) => at(s, i, t);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, center = false, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.15, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 58, color = C.ink, center = false }) => (
  <Lab x={x} y={y} start={start} end={end} center={center}><Tex tex={tex} size={size} color={color} /></Lab>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, color = C.line, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>{children}</div>
  );
};

// ---------- the box (oblique drawing; w across, d deep, h tall; k px per unit) ----------
const FRONT = '#cdeee6';
const TOP = '#e0dbff';
const SIDE = '#e4e7ee';
const EDGE = '#5b6477';
const pp = (ps: [number, number][]) => ps.map((p) => `${p[0]},${p[1]}`).join(' ');
type BoxProps = {
  x: number; y: number; w: number; d: number; h: number; k: number; start?: number; end?: number; op?: number;
  labels?: [string, string, string] | null; lcol?: [string?, string?, string?]; lsize?: number; fills?: [string?, string?, string?]; ox?: number; oy?: number; q?: boolean;
};
/** (x, y) = bottom-left of the front face. `q` draws "?" on the three edges. */
const Bx: React.FC<BoxProps> = ({ x, y, w, d, h, k, start = 0, end = INF, op = 1, labels = null, lcol = [], lsize = 50, fills = [], ox = 0.5, oy = 0.34, q = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = w * k, H = h * k, dx = d * k * ox, dy = d * k * oy;
  const front: [number, number][] = [[x, y], [x + W, y], [x + W, y - H], [x, y - H]];
  const top: [number, number][] = [[x, y - H], [x + W, y - H], [x + W + dx, y - H - dy], [x + dx, y - H - dy]];
  const side: [number, number][] = [[x + W, y], [x + W + dx, y - dy], [x + W + dx, y - H - dy], [x + W, y - H]];
  const L = q ? ['?', '?', '?'] : labels;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points={pp(side)} fill={fills[2] ?? SIDE} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
        <polygon points={pp(top)} fill={fills[1] ?? TOP} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
        <polygon points={pp(front)} fill={fills[0] ?? FRONT} stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      {L && (
        <>
          <div style={{ position: 'absolute', left: x + W / 2, top: y + 6, transform: 'translateX(-50%)', fontSize: lsize, fontWeight: 900, color: lcol[0] ?? C.ink, whiteSpace: 'nowrap' }}>{L[0]}</div>
          <div style={{ position: 'absolute', left: x - 14, top: y - H / 2 - lsize * 0.6, transform: 'translateX(-100%)', fontSize: lsize, fontWeight: 900, color: lcol[2] ?? C.ink, whiteSpace: 'nowrap' }}>{L[2]}</div>
          <div style={{ position: 'absolute', left: x + W + dx / 2 + 18, top: y - dy / 2, fontSize: lsize, fontWeight: 900, color: lcol[1] ?? C.ink, whiteSpace: 'nowrap' }}>{L[1]}</div>
        </>
      )}
    </div>
  );
};

// ---------- question cards ----------
/** Highlight sweep behind inline text (none without `start`). */
const Hi: React.FC<{ start?: number; color: string; children: React.ReactNode }> = ({ start = INF, color, children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: `linear-gradient(${color}, ${color}) no-repeat 0 0 / ${100 * ease(f, start, 14)}% 100%`, borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; s1: number; s2: number; h1?: number; h2?: number; vol?: number }> = ({ x, y, w, sz = 48, s1, s2, h1, h2, vol = 360 }) => (
  <Card x={x} y={y} w={w} start={s1}>
    <div style={{ fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
      A box has whole-number edge lengths and a volume of{' '}
      <Hi start={h1} color="rgba(123,97,255,0.22)"><span style={{ color: VIO, fontWeight: 900 }}>{vol}</span></Hi> cubic units.
    </div>
    <QSecond s={s2} sz={sz} h={h2} />
  </Card>
);
const QSecond: React.FC<{ s: number; sz: number; h?: number }> = ({ s, sz, h }) => {
  const f = useCurrentFrame();
  return <div style={{ fontSize: sz, fontWeight: 700, lineHeight: 1.3, marginTop: 10, ...fadeUp(f, s) }}>What is the <Hi start={h} color="rgba(239,67,67,0.18)"><span style={{ color: RED, fontWeight: 900 }}>smallest possible surface area</span></Hi>, in square units?</div>;
};
const CHOICES = ['312', '314', '324', '332', '348'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: '#fff', borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Cubes: React.FC<{ x: number; y: number; n: number; s: number; start: number }> = ({ x, y, n, s, start }) => {
  const f = useCurrentFrame();
  const cells: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if ((r === 3 && c < 6) || (r === 2 && c > 0 && c < 5) || (r === 1 && c > 1 && c < 4) || (r === 0 && c === 2)) cells.push([c, r]);
  return (
    <>
      {cells.slice(0, n).map(([c, r], i) => {
        const p = ease(f, start + i, 8);
        return <div key={i} style={{ position: 'absolute', left: x + c * s, top: y + r * s - (1 - p) * 40, width: s - 6, height: s - 6, borderRadius: 8, background: '#cdeee6', border: `4px solid ${GRN}`, opacity: p, boxSizing: 'border-box' }} />;
      })}
    </>
  );
};
const Paper: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start) }}>
      <svg width={380} height={260} viewBox="0 0 380 260">
        <rect x={20} y={60} width={300} height={170} rx={12} fill="#fff4d6" stroke={AMB} strokeWidth={6} />
        <ellipse cx={320} cy={145} rx={44} ry={85} fill="#ffe3a0" stroke={AMB} strokeWidth={6} />
        <ellipse cx={320} cy={145} rx={16} ry={32} fill="#fff" stroke={AMB} strokeWidth={5} />
        <path d="M60 100 L140 190 M120 80 L230 200 M200 80 L290 170" stroke={AMB} strokeOpacity={0.5} strokeWidth={8} strokeLinecap="round" />
      </svg>
    </div>
  );
};
const Intro: SceneComponent = () => (
  <>
    <Cubes x={90} y={300} n={19} s={78} start={2} />
    <Paper x={640} y={290} start={14} />
    <Bx x={1150} y={640} w={4} d={3} h={3} k={92} q start={26} lsize={90} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1240} s1={0} s2={0} h1={lf(scene, 1, 0.65)} h2={lf(scene, 2, 0.2)} />
    <ChoiceRow x={60} y={470} size={52} start={(i) => (i < 3 ? lf(scene, 3, 0.1 + i * 0.28) : lf(scene, 4, 0.05 + (i - 3) * 0.45))} />
    <Bx x={1420} y={560} w={3} d={3} h={3} k={92} q lsize={80} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = lf(scene, 1, 0.05);
  const un = ease(f, u, 14);
  return (
    <>
      {/* both volume 100; surfaces 160 and 130 = the paper widths x 4 */}
      <Bx x={120} y={560} w={10} d={5} h={2} k={52} start={2} />
      <Bx x={1020} y={560} w={5} d={5} h={4} k={52} start={2} />
      <Lab x={440} y={190} start={lf(scene, 0, 0.5)} size={50} color={VIO} center>same volume</Lab>
      <Lab x={1215} y={190} start={lf(scene, 0, 0.6)} size={50} color={VIO} center>same volume</Lab>
      <Win from={u}>
        <div style={{ position: 'absolute', left: 120, top: 625, width: 640 * un, height: 120, background: '#fff4d6', border: `6px solid ${AMB}`, borderRadius: 14, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 1020, top: 625, width: 520 * un, height: 120, background: '#fff4d6', border: `6px solid ${AMB}`, borderRadius: 14, boxSizing: 'border-box' }} />
        <Lab x={440} y={757} start={u + 8} size={46} color={AMB} center>more paper</Lab>
        <Lab x={1280} y={757} start={u + 8} size={46} color={AMB} center>less paper</Lab>
      </Win>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <QCard x={60} y={120} w={1180} s1={0} s2={0} vol={variant ? 108 : 360} />
    {!variant && <ChoiceRow x={60} y={450} size={48} start={() => 0} />}
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1, plan ----------
const Sol1Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => lf(scene, i, t);
  const g3 = ease(f, l(3), 12);
  const g4 = ease(f, l(4), 14);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const strip = g4 > 0 ? `rgba(123,97,255,${0.12 + 0.2 * g4})` : SIDE; // the four faces around the big ones
  return (
    <>
      {/* the box: shortest edge (depth here is the long one) */}
      <Bx x={330} y={640} w={9} d={7} h={4} k={34} start={2}
        labels={f >= l(0) ? ['', '', 'shortest'] : null} lcol={[undefined, undefined, VIO]} lsize={50}
        fills={[strip, g3 > 0 ? `rgba(12,194,129,${0.25 + 0.4 * g3 * pulse})` : '#fff', strip]} />
      <Win from={l(1)} to={l(2)}>
        <Eq x={800} y={150} start={l(1)} tex={String.raw`8\times 8\times 8=512>360`} size={62} />
        <Chip x={800} y={280} start={l(1, 0.6)} color={VIO} size={52}>shortest edge ≤ 7</Chip>
      </Win>
      <Win from={l(2)} to={l(3)}>
        {[1, 2, 3, 4, 5, 6, 7].map((n, i) => (
          <Lab key={n} x={820 + i * 150} y={190} start={l(2, 0.05 + i * 0.03)} size={72} center color={n === 7 ? C.muted : C.ink}>{n}</Lab>
        ))}
        <Strike x={1685} y={218} w={70} start={l(2, 0.55)} />
        <Lab x={1220} y={330} start={l(2, 0.55)} size={50} color={RED} center>7 doesn't divide 360</Lab>
      </Win>
      <Win from={l(3)} to={l(4)}>
        <Chip x={800} y={160} start={l(3, 0.1)} color={GRN} size={50}>two big faces: fixed</Chip>
        <Lab x={800} y={290} start={l(3, 0.4)} size={48} color={C.muted}>the other two edges: fixed product</Lab>
      </Win>
      <Win from={l(4)} to={l(5)}>
        <div style={{ position: 'absolute', left: 800, top: 180, width: 960 * g4, height: 130, background: 'rgba(123,97,255,0.16)', border: `5px solid ${VIO}`, borderRadius: 12, boxSizing: 'border-box' }} />
        <Lab x={800} y={330} start={l(4, 0.3)} size={48} color={VIO}>height = shortest edge</Lab>
        <Lab x={800} y={390} start={l(4, 0.6)} size={48} color={C.ink}>length = once around the big face</Lab>
      </Win>
      <Win from={l(5)}>
        {[[5, 12], [6, 10]].map(([a, b], r) => (
          <div key={r}>
            <div style={{ position: 'absolute', left: 800, top: 190 + r * 150, width: a * 40 * ease(f, l(5, 0.2 + r * 0.3), 14), height: 70, background: GRN, borderRadius: 12 }} />
            <div style={{ position: 'absolute', left: 800 + a * 40, top: 190 + r * 150, width: b * 40 * ease(f, l(5, 0.2 + r * 0.3), 14), height: 70, background: VIO, borderRadius: 12 }} />
            <Lab x={800 + (a + b) * 40 + 16} y={195 + r * 150} start={l(5, 0.4 + r * 0.3)} size={58} color={r ? OK : RED}><Tex tex={`${a}+${b}=${a + b}`} size={58} color={r ? OK : RED} /></Lab>
          </div>
        ))}
        <Lab x={800} y={100} start={l(5, 0.05)} size={48} color={C.muted}>both multiply to 60</Lab>
      </Win>
      <Chip x={800} y={560} start={l(6)} color={OK} size={54}>test only the closest pair</Chip>
    </>
  );
};

// ---------- solution 1, list ----------
const COLS = [60, 290, 700, 1250];
const Hd: React.FC<{ start: number }> = ({ start }) => (
  <>
    {['shortest', 'other two', 'faces', 'surface'].map((t, i) => <Lab key={t} x={COLS[i]} y={120} start={start} size={42} color={C.muted}>{t}</Lab>)}
  </>
);
const TRow: React.FC<{ i: number; start: number; cells: string[]; bad?: boolean; hot?: boolean; last?: React.ReactNode }> = ({ i, start, cells, bad, hot, last }) => {
  const f = useCurrentFrame();
  const y = 190 + i * 105;
  return (
    <>
      {hot && f >= start && <div style={{ position: 'absolute', left: 30, top: y - 12, width: 1560, height: 98, borderRadius: 20, background: 'rgba(33,196,93,0.14)', border: `5px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, start, 10) }} />}
      {cells.map((c, j) => <Eq key={j} x={COLS[j]} y={y} start={start + j * 3} tex={c} size={54} color={bad && j === 3 ? RED : C.ink} />)}
      {last}
    </>
  );
};
const Sol1List: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => lf(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Hd start={2} />
      <TRow i={0} start={l(0, 0.05)} cells={['1', String.raw`\text{product }360`, String.raw`2\times 360=720`, String.raw`\times`]} bad />
      <TRow i={1} start={l(0, 0.2)} cells={['2', String.raw`\text{product }180`, String.raw`2\times 180=360`, String.raw`\times`]} bad />
      <TRow i={2} start={l(1)} cells={['3', String.raw`10\times 12`, '30,\\ 36,\\ 120', '372']} />
      <TRow i={3} start={l(2)} cells={['4', String.raw`9\times 10`, '36,\\ 40,\\ 90', '332']} />
      <TRow i={4} start={l(3)} cells={['5', String.raw`8\times 9`, '40,\\ 45,\\ 72', '314']} />
      <TRow i={5} start={l(4)} hot={f >= l(5)} cells={['6', String.raw`6\times 10`, '36,\\ 60,\\ 60', '']} last={
        <>
          <Eq x={COLS[3]} y={190 + 5 * 105} start={l(4, 0.3)} end={l(5)} tex={String.raw`(36+60+60)\times 2=`} size={50} />
          <Eq x={COLS[3]} y={190 + 5 * 105} start={l(5)} tex="312" size={64} color={OK} />
        </>
      } />
      <Badge x={1700} y={420} value="A" start={l(5)} />
      <Confetti x={1700} y={420} start={l(5)} seed={7} />
      <Chime start={lineEnd(scene, 5) - 20} />
    </>
  );
};

// ---------- solution 2 ----------
const Tile: React.FC<{ x: number; y: number; n: number; color?: string; start: number; sc?: number }> = ({ x, y, n, color = GRN, start, sc = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, borderRadius: 20, background: color, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start) * sc})`, opacity: ease(f, start, 6), boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>{n}</div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => lf(scene, i, t);
  const drop = ease(f, l(1, 0.35), 20);
  const rows: [number, string, string, string][] = [[5, String.raw`8\times 9=72`, '314', ''], [10, String.raw`6\times 6=36`, '312', ''], [15, String.raw`4\times 6=24`, '348', ''], [20, String.raw`3\times 6=18`, '396', '']];
  const stretch = ease(f, l(5), 40);
  return (
    <>
      <Win to={l(2) - 4}>
        {[2, 2, 2, 3, 3, 5].map((n, i) => {
          const five = n === 5;
          return <Tile key={i} x={five ? 800 - drop * 560 : 150 + i * 130} y={five ? 190 + drop * 345 : 190} n={n} color={n === 2 ? GRN : n === 3 ? VIO : AMB} start={l(0, 0.45 + i * 0.07)} />;
        })}
        <Lab x={150} y={330} start={l(0, 0.8)} size={50} color={C.muted}>2 × 2 × 2 × 3 × 3 × 5 = 360</Lab>
        <Win from={l(1)}>
          {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 150 + i * 330, top: 520, width: 280, height: 130, borderRadius: 22, border: `5px dashed ${i === 0 ? AMB : C.line}`, boxSizing: 'border-box' }} />)}
          <Lab x={150} y={680} start={l(1, 0.5)} size={46} color={AMB}>one edge holds the 5</Lab>
        </Win>
      </Win>
      <Win from={l(2) - 2}>
        <Lab x={120} y={130} start={l(2) - 2} size={40} color={C.muted}>edge with the 5</Lab>
        <Lab x={560} y={130} start={l(2) - 2} size={40} color={C.muted}>other two</Lab>
        <Lab x={1010} y={130} start={l(2) - 2} size={40} color={C.muted}>surface</Lab>
        {rows.map(([a, b, s], i) => {
          const st = l(2 + i);
          const hot = f >= l(6) && a === 10;
          return (
            <div key={a}>
              {hot && <div style={{ position: 'absolute', left: 90, top: 190 + i * 110 - 10, width: 1080, height: 96, borderRadius: 20, background: 'rgba(33,196,93,0.14)', border: `5px solid ${OK}`, boxSizing: 'border-box' }} />}
              <Eq x={140} y={190 + i * 110} start={st} tex={String(a)} size={58} />
              <Eq x={560} y={190 + i * 110} start={st + 4} tex={b} size={58} />
              <Eq x={1020} y={190 + i * 110} start={st + 8} tex={s} size={58} color={a === 10 && f >= l(3) ? OK : C.ink} />
            </div>
          );
        })}
      </Win>
      <Win from={l(5)}>
        <Bx x={1360} y={640} w={6 - 3 * stretch} d={6} h={10 + 10 * stretch} k={22} />
        <Lab x={1500} y={720} start={l(5, 0.3)} size={46} color={RED} center>longer, thinner: more paper</Lab>
      </Win>
      <Chip x={140} y={680} start={l(6, 0.35)} color={OK} size={46}>a prime that appears once: place it first</Chip>
    </>
  );
};

// ---------- traps ----------
const TB: Record<string, [number, number, number]> = { B: [8, 5, 9], C: [6, 5, 12], D: [9, 4, 10], E: [6, 4, 15], A: [6, 6, 10] };
const TK = 24;
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => lf(scene, i, t);
  const box = (key: string, x: number, from: number, to: number, labels?: [string, string, string], lcol?: [string?, string?, string?]) => {
    const [w, d, h] = TB[key];
    return <Bx x={x} y={700} w={w} d={d} h={h} k={TK} start={from} end={to} labels={labels ?? null} lcol={lcol} lsize={50} />;
  };
  return (
    <>
      <Win to={l(1)}>
        {['B', 'C', 'D', 'E'].map((k, i) => (
          <div key={k}>
            {box(k, 120 + i * 450, l(0, 0.25 + i * 0.12), INF)}
            <Lab x={120 + i * 450 + 100} y={750} start={l(0, 0.3 + i * 0.12)} size={54} center>{`${k}  ${CHOICES['ABCDE'.indexOf(k)]}`}</Lab>
          </div>
        ))}
      </Win>
      <Win from={l(1)} to={l(2)}>
        {box('B', 240, l(1), INF, ['8', '5', '9'])}
        <Eq x={800} y={300} start={l(1, 0.2)} tex={String.raw`5\times 8\times 9`} size={72} />
        <Eq x={800} y={430} start={l(1, 0.5)} tex={String.raw`\text{B}\ \ 314`} size={72} color={RED} />
      </Win>
      <Win from={l(2)} to={l(3)}>
        {box('B', 140, l(2), INF)}
        {box('A', 800, l(2), INF)}
        <Eq x={140} y={740} start={l(2, 0.05)} tex={String.raw`5+8+9=22`} size={52} />
        <Eq x={800} y={740} start={l(2, 0.35)} tex={String.raw`6+6+10=22`} size={52} />
        <Eq x={1280} y={300} start={l(2, 0.65)} tex="314" size={64} color={RED} />
        <Eq x={1280} y={400} start={l(2, 0.8)} tex="312" size={64} color={OK} />
        <Lab x={1280} y={510} start={l(2, 0.85)} size={44} color={C.muted}>same sum, not the same</Lab>
      </Win>
      <Win from={l(3)} to={l(4)}>
        {box('C', 140, l(3), INF, ['6', '5', '12'])}
        {box('B', 800, l(3, 0.5), INF, ['8', '5', '9'])}
        <Eq x={1450} y={200} start={l(3)} tex={String.raw`\text{C}\ \ 324`} size={64} color={RED} />
        <Eq x={1450} y={300} start={l(3, 0.1)} tex={String.raw`5\times 6\times 12`} size={50} />
        <Eq x={1450} y={400} start={l(3, 0.55)} tex={String.raw`5\times 8\times 9`} size={50} color={OK} />
        <Lab x={1450} y={500} start={l(3, 0.6)} size={44} color={OK}>closer edges</Lab>
      </Win>
      <Win from={l(4)} to={l(5)}>
        {box('D', 240, l(4), INF, ['9', '4', '10'], [undefined, RED, undefined])}
        <Eq x={800} y={300} start={l(4, 0.2)} tex={String.raw`4\times 9\times 10`} size={72} />
        <Eq x={800} y={410} start={l(4, 0.05)} tex={String.raw`\text{D}\ \ 332`} size={72} color={RED} />
        <Chip x={800} y={540} start={l(4, 0.55)} color={RED} size={50}>the 4 is too short</Chip>
      </Win>
      <Win from={l(5)}>
        {box('E', 240, l(5), INF, ['6', '4', '15'], [undefined, undefined, RED])}
        <Eq x={800} y={300} start={l(5, 0.2)} tex={String.raw`4\times 6\times 15`} size={72} />
        <Eq x={800} y={410} start={l(5, 0.05)} tex={String.raw`\text{E}\ \ 348`} size={72} color={RED} />
        <Chip x={800} y={540} start={l(5, 0.55)} color={RED} size={50}>the 15 is too long</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1500} sz={54} s1={lf(scene, 0)} s2={lf(scene, 1)} vol={108} />
    <Bx x={1100} y={715} w={3} d={3} h={3} k={55} q start={lf(scene, 0, 0.5)} lsize={70} />
  </>
);

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => lf(scene, i, t);
  return (
    <>
      <Eq x={100} y={120} start={l(0)} tex={String.raw`5\times 5\times 5=125>108`} size={60} />
      <Eq x={100} y={220} start={l(1)} end={INF} tex={String.raw`4:\ 27=1\times 27=3\times 9`} size={60} />
      <Chip x={1150} y={225} start={l(1, 0.7)} color={RED} size={44}>4 isn't the shortest</Chip>
      <Eq x={100} y={320} start={l(2)} tex={String.raw`3:\ 6\times 6\ \ 18+18+36=72`} size={60} color={OK} />
      <Eq x={100} y={420} start={l(3, 0.05)} tex={String.raw`2:\ 6\times 9\ \ 12+18+54=84`} size={60} />
      <Eq x={100} y={520} start={l(3, 0.55)} tex={String.raw`1:\ \text{one face}=108`} size={60} />
      <Eq x={1450} y={410} start={l(3, 0.4)} tex={String.raw`\times`} size={80} color={RED} />
      <Eq x={1450} y={510} start={l(3, 0.8)} tex={String.raw`\times`} size={80} color={RED} />
      <Eq x={100} y={650} start={l(4)} end={l(5)} tex={String.raw`72\times 2=`} size={72} />
      <Eq x={100} y={650} start={l(5)} tex={String.raw`72\times 2=144`} size={72} color={OK} />
      <Badge x={1350} y={720} value="144" start={l(5)} />
      <Confetti x={1350} y={720} start={l(5)} seed={11} />
      <Chime start={lineEnd(scene, 5) - 20} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Bx x={620} y={700} w={7} d={7} h={7} k={60} start={4} fills={[undefined, undefined, undefined]} />
      <Chip x={1290} y={300} start={lf(scene, 0, 0.45)} color={GRN} size={52}>edges close to equal</Chip>
      <Lab x={1290} y={420} start={lf(scene, 1, 0.1)} size={46} color={C.muted}>then check the close rivals</Lab>
      <SignOff start={at(scene, 1, 0.4)} text="Happy wrapping!" />
      {f < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': Sol1Plan,
  'sol1-list': Sol1List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a thin box and a chunky box, same volume. No edges, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Wrap It', <span key="u" style={{ color: RED }}>Tight?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 1200, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Bx x={140} y={500} w={10} d={5} h={2} k={80} start={-20} />
        <Bx x={300} y={1000} w={5} d={5} h={4} k={80} start={-20} />
        <Lab x={640} y={10} start={-20} size={170} color={VIO} center>360</Lab>
        <Lab x={1060} y={640} start={-20} size={300} color={RED} center>?</Lab>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
