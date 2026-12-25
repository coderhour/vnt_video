import { Fragment as Frag } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-sums-dodge-three-and-four';

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
const AMB = C.amber;
type P = [number, number];

// ---------- generic building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A sum with its verdict: ok = true shows a green check, false a red cross. */
const Sum: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; ok: boolean; size?: number }> = ({ x, y, start, end = INF, tex, ok, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', transform: `translate(-50%, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} />
      <span style={{ fontSize: size + 4, fontWeight: 900, color: col, transform: `scale(${pop(f, start + 8)})` }}>{ok ? '✓' : '✗'}</span>
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Pill centred on (x, y). */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, soft = true, size = 50, pulse, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start) * (1 + 0.14 * pl)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '2px 22px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Lock: React.FC<{ color?: string }> = ({ color = VIO }) => (
  <svg width={40} height={50} viewBox="0 0 40 50">
    <rect x={3} y={21} width={34} height={27} rx={6} fill={color} />
    <path d="M10 21 V14 a10 10 0 0 1 20 0 V21" stroke={color} strokeWidth={6} fill="none" />
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const Arc: React.FC<{ a: P; b: P; h: number; start: number; end?: number; color?: string; w?: number }> = ({ a, b, h, start, end = INF, color = RED, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const mx = (a[0] + b[0]) / 2;
  const cy = a[1] + 2 * h;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${a[0]} ${a[1]} Q ${mx} ${cy} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />
    </svg>
  );
};

const Seg: React.FC<{ a: P; b: P; start: number; end?: number; color?: string; w?: number; dash?: boolean }> = ({ a, b, start, end = INF, color = RED, w = 8, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? '0.04 0.03' : 1} strokeDashoffset={dash ? 0 : 1 - ease(f, start, 16)} />
    </svg>
  );
};

/** Shorten segment a-b by d at both ends (stop at the disc edges). */
const trim = (a: P, b: P, d: number): { a: P; b: P } => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: P = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return { a: [a[0] + u[0] * d, a[1] + u[1] * d], b: [b[0] - u[0] * d, b[1] - u[1] * d] };
};

const Chip: React.FC<{ x: number; y: number; n: React.ReactNode; col?: string; ring?: string; o?: number; w?: number; h?: number; size?: number }> = ({ x, y, n, col = GREY, ring, o = 1, w = 100, h = 72, size = 50 }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: ring ? `${ring}22` : '#fff', border: `5px solid ${ring ?? col}`, color: ring ?? C.ink,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, boxShadow: ring ? `0 0 0 6px ${ring}33` : '0 3px 10px rgba(30,40,80,0.08)' }}>
    {n}
  </div>
);

const Ball: React.FC<{ x: number; y: number; n: number | string; r?: number; col?: string; start?: number; end?: number; size?: number }> = ({ x, y, n, r = 50, col = VIO, start = -20, end = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `6px solid ${col}`, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
      transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{n}</div>
  );
};

// ---------- Grid10: 1..100, 10 x 10 ----------
const G0: P = [90, 180];
const CELL = 62;
const Grid10: React.FC<{ lit?: (n: number) => string | undefined; o?: number }> = ({ lit = () => undefined, o = 1 }) => (
  <>
    {range(100).map((i) => {
      const n = i + 1;
      const col = lit(n);
      return (
        <div key={n} style={{ position: 'absolute', left: G0[0] + (i % 10) * CELL, top: G0[1] + Math.floor(i / 10) * CELL, width: CELL - 4, height: CELL - 4, boxSizing: 'border-box', borderRadius: 10, background: col ? `${col}33` : '#fff', border: `3px solid ${col ?? '#d5dae6'}`, color: col ?? '#5b6475',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800, opacity: o }}>{n}</div>
      );
    })}
  </>
);

// ---------- Table12: 1..100 in rows of 12 ----------
const T0: P = [80, 170];
const TW = 76, TH = 68;
const tcell = (n: number): P => [T0[0] + ((n - 1) % 12) * TW, T0[1] + Math.floor((n - 1) / 12) * TH];
const Table12: React.FC<{ start?: number; lit?: (n: number) => string | undefined }> = ({ start = -20, lit = () => undefined }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  return (
    <div style={{ opacity: ease(f, start, 12) }}>
      {range(100).map((i) => {
        const n = i + 1;
        const [x, y] = tcell(n);
        const col = lit(n);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: TW - 4, height: TH - 4, boxSizing: 'border-box', borderRadius: 12, background: col ? `${col}33` : '#fff', border: `${col ? 5 : 3}px solid ${col ?? '#d5dae6'}`, color: col ?? '#5b6475',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: col ? 38 : 32, fontWeight: 900 }}>{n}</div>
        );
      })}
    </div>
  );
};

// ---------- clock of remainders for 12 ----------
const CC: P = [480, 480];
const spot = (k: number, rad = 280, n = 12): P => [CC[0] + rad * Math.sin((2 * Math.PI * k) / n), CC[1] - rad * Math.cos((2 * Math.PI * k) / n)];
const BIG = [1, 5, 7, 11];
const Clock: React.FC<{ start: number; r?: (k: number) => number; col?: (k: number) => string; op?: (k: number) => number; fill?: (k: number) => string | undefined; label?: boolean; labelStart?: number; labelEnd?: number }> = ({
  start, labelEnd = INF, r = () => 44, col = () => GREY, op = () => 1, fill, label = true, labelStart,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 14) }} width={1920} height={1080}>
        <circle cx={CC[0]} cy={CC[1]} r={280} fill="none" stroke="#d5dae6" strokeWidth={6} />
      </svg>
      {range(12).map((k) => {
        const s = start + k * 3;
        if (f < s) return null;
        const [x, y] = spot(k);
        const rr = r(k);
        const fl = fill?.(k);
        return (
          <div key={k} style={{ position: 'absolute', left: x - rr, top: y - rr, width: 2 * rr, height: 2 * rr, boxSizing: 'border-box', borderRadius: '50%', background: fl ?? '#fff', border: `6px solid ${col(k)}`, color: fl ? '#fff' : col(k) === GREY ? C.ink : col(k),
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: op(k) * ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{k}</div>
        );
      })}
      {label && (
        <div style={{ position: 'absolute', left: CC[0] - 170, top: CC[1] - 62, width: 340, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: GREY, opacity: ease(f, labelStart ?? start + 40, 12) * (1 - ease(f, labelEnd - 6, 6)) }}>remainder<br />for 12</div>
      )}
    </>
  );
};

// ---------- question constants ----------
const CH = ['9', '10', '11', '12', '17'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid10 />
      <Tag x={1270} y={330} start={a(0, 0.25)} color={C.ink} size={84}>20 numbers?</Tag>
      <Label x={1270} y={420} start={a(0, 0.78)} size={120} color={RED} weight={900}>✗</Label>
      <Tag x={1090} y={620} start={a(1, 0.2)} color={RED} size={72}>÷3 ✗</Tag>
      <Tag x={1450} y={620} start={a(1, 0.5)} color={RED} size={72}>÷4 ✗</Tag>
    </>
  );
};

const Question: React.FC<{ scene: Scene }> = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Grid10 />
      <div style={{ position: 'absolute', left: 770, top: 180, width: 1090, boxSizing: 'border-box', padding: '26px 34px', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        A set of whole numbers from <Mark on={a(0, 0.5)}>1 to 100</Mark>. The sum of <Mark on={a(1, 0.3)}>any two different elements</Mark> is divisible by <Mark on={a(1, 0.65)}>neither 3 nor 4</Mark>.
        <br />What is the <Mark on={a(2, 0.35)}>largest number of elements</Mark> in the set?
      </div>
      {CH.map((c, i) => {
        const s = a(3, 0.05 + i * 0.17);
        if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 770 + i * 220, top: 640, width: 200, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', gap: 12, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 24, padding: '8px 0', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, s)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Ball x={170} y={250} n={2} start={a(0, 0)} />
      <Ball x={340} y={250} n={5} start={a(0, 0.05)} />
      <Eq x={720} y={218} start={a(0, 0.3)} tex={T`2+5=7`} size={72} />
      <Tag x={1180} y={200} start={a(0, 0.55)} color={GREY} size={48}>÷3? no</Tag>
      <Tag x={1180} y={290} start={a(0, 0.7)} color={GREY} size={48}>÷4? no</Tag>
      <Label x={1560} y={225} start={a(0, 0.85)} size={110} color={OK} weight={900}>✓</Label>
      <Ball x={170} y={500} n={2} start={a(1, 0)} />
      <Ball x={340} y={500} n={6} col={GRN} start={a(1, 0.05)} />
      <Eq x={720} y={468} start={a(1, 0.3)} tex={T`2+6=8`} size={72} />
      <Tag x={1250} y={490} start={a(1, 0.55)} color={RED} size={60}>{'8 = 4 × 2'}</Tag>
      <Label x={1620} y={475} start={a(1, 0.75)} size={110} color={RED} weight={900}>✗</Label>
      <Tag x={960} y={720} start={a(2, 0.2)} color={VIO} size={60}>Biggest set where every pair passes</Tag>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; q: React.ReactNode; choices: boolean }> = ({ scene, q, choices }) => (
  <>
    <Label x={960} y={choices ? 135 : 150} start={-14} w={1700} size={52} weight={800}>{q}</Label>
    {choices && CH.map((c, i) => (
      <Chip key={i} x={310 + i * 325} y={260} w={270} h={84} size={52} n={<><span style={{ color: VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}</>} col={VIO} />
    ))}
    <Countdown scene={scene} seconds={5} x={960} y={choices ? 590 : 570} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices q={<>1 to 100: no two add up to a multiple of 3 or 4. Largest set?</>} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices={false} q={<>Numbers from 1 to 50: no two different ones may add up to a multiple of 6. Largest set?</>} />;

// -- bins of remainders
const Bin: React.FC<{ x: number; w: number; title: string; sub: string; nums: string[]; col: string; start: number; lock?: number; dim?: number; glow?: number }> = ({ x, w, title, sub, nums, col, start, lock, dim = 1, glow }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const gl = glow === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 30)));
  const cw = Math.min(104, (w - 30) / nums.length - 6);
  return (
    <div style={{ opacity: ease(f, start, 10) * dim }}>
      <div style={{ position: 'absolute', left: x - w / 2, top: 190, width: w, height: 330, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${col}`, boxShadow: gl > 0.02 ? `0 0 0 ${12 * gl}px ${col}55` : '0 6px 24px rgba(30,40,80,0.08)' }}>
        <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, color: col, marginTop: 14, lineHeight: 1.1 }}>{title}<br /><span style={{ color: GREY, fontSize: 48 }}>{sub}</span></div>
      </div>
      {nums.map((n, i) => (
        <Chip key={i} x={x - ((nums.length - 1) * (cw + 6)) / 2 + i * (cw + 6)} y={440} w={cw} h={72} n={n} col={col} size={n === '…' ? 44 : 50} o={ease(f, start + 4 + i * 3, 8)} />
      ))}
      {lock !== undefined && f >= lock && (
        <div style={{ position: 'absolute', left: x - 150, top: 574, width: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, fontSize: 48, fontWeight: 900, color: VIO, transform: `scale(${pop(f, lock)})` }}>
          <Lock />at most 1
        </div>
      )}
    </div>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const xs = [400, 960, 1520];
  const samples = [['3', '6', '9', '…'], ['1', '4', '7', '…'], ['2', '5', '8', '…']];
  const cols = [GREY, GRN, VIO];
  return (
    <>
      {xs.map((x, r) => (
        <Bin key={r} x={x} w={500} title={`remainder ${r}`} sub="(for 3)" nums={samples[r]} col={cols[r]} start={a(0, 0.2 + r * 0.2)} lock={r === 0 ? a(1, 0.55) : undefined} glow={r === 0 ? a(1, 0.55) : undefined} />
      ))}
      <Sum x={400} y={660} start={a(1, 0.2)} tex={T`3+6=9`} ok={false} size={64} />
      <Eq x={1240} y={575} start={a(2, 0.15)} tex={T`4+5=(3+1)+(3+2)`} size={56} />
      <Eq x={1240} y={655} start={a(2, 0.45)} tex={T`1+2=3`} size={64} color={RED} />
      <Arc a={[960, 187]} b={[1520, 187]} h={-60} start={a(2, 0.5)} />
      <Label x={960} y={775} start={a(3, 0.15)} size={52} color={VIO} w={1700}>one multiple of 3, then everyone in ONE bin</Label>
    </>
  );
};

const SolFour: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const xs = [240, 720, 1200, 1680];
  const samples = [['4', '8', '12'], ['1', '5', '9'], ['2', '6', '10'], ['3', '7', '11']];
  const cols = [GREY, GRN, VIO, '#3c83f6'];
  return (
    <>
      {xs.map((x, r) => (
        <Bin key={r} x={x} w={400} title={`remainder ${r}`} sub="(for 4)" nums={samples[r]} col={cols[r]} start={a(0, 0.05 + r * 0.06)} lock={r === 0 ? a(0, 0.6) : r === 2 ? a(1, 0.7) : undefined} glow={r === 0 ? a(0, 0.6) : r === 2 ? a(1, 0.7) : undefined} />
      ))}
      <Sum x={260} y={650} start={a(0, 0.25)} tex={T`4+8=12`} ok={false} size={60} />
      <Sum x={1200} y={650} start={a(1, 0.3)} tex={T`2+6=8`} ok={false} size={60} />
      <Eq x={1200} y={730} start={a(1, 0.5)} tex={T`2+2=4`} size={60} color={RED} />
      <Arc a={[720, 187]} b={[1680, 187]} h={-60} start={a(2, 0.4)} />
      <Sum x={1680} y={650} start={a(2, 0.25)} tex={T`1+3=4`} ok={false} size={60} />
    </>
  );
};

const SolGroup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hop = (k: number) => a(3, 0.18 + k * 0.085);
  const lit = (n: number) => (n % 12 === 1 && f >= hop((n - 1) / 12) ? GRN : undefined);
  return (
    <>
      <Win to={a(3, 0)}>
        {['multiple of 3: ?', 'multiple of 4: ?', 'remainder 2 for 4: ?'].map((s, i) => (
          <Tag key={i} x={480} y={220 + i * 120} start={a(0, 0.2 + i * 0.22)} color={VIO} size={52}>{s}</Tag>
        ))}
        <div style={{ position: 'absolute', left: 980, top: 150, width: 840, height: 400, boxSizing: 'border-box', borderRadius: 36, background: `${GRN}22`, border: `8px solid ${GRN}`, opacity: ease(f, a(0, 0.75), 12) }}>
          <div style={{ textAlign: 'center', fontSize: 80, fontWeight: 900, color: GRN, marginTop: 30 }}>main group</div>
        </div>
        <Tag x={1400} y={330} start={a(1, 0.2)} color={GRN} size={50}>same remainder for 3</Tag>
        <Tag x={1400} y={430} start={a(1, 0.6)} color={GRN} size={50}>same remainder for 4</Tag>
        <Label x={960} y={650} start={a(2, 0.2)} size={56} w={1700} color={C.ink}>difference: a multiple of 3 and of 4 → a multiple of 12</Label>
        <Label x={960} y={780} start={a(2, 0.7)} size={48} color={GREY}>(3 and 4 share no factor)</Label>
      </Win>
      <Table12 start={a(3, 0)} lit={lit} />
      <Eq x={1455} y={190} start={a(3, 0.15)} end={a(4, 0)} tex={T`1,13,25,\dots,97`} size={64} color={GRN} />
      <Label x={1455} y={190} start={a(4, 0.1)} size={92} color={GRN} weight={900}>9 numbers</Label>
      <Seg a={[48, 200]} b={[48, 850]} start={a(4, 0.35)} color={RED} w={10} />
      <Eq x={1455} y={330} start={a(4, 0.4)} tex={T`9\times12=108`} size={76} />
      <Label x={1455} y={440} start={a(4, 0.6)} size={52} color={RED} w={780}>1 to 100 is only 99 apart</Label>
      <Label x={1455} y={600} start={a(5, 0.25)} size={56} color={VIO} w={780} weight={900}>at most 9 + at most 3<br />= at most 12</Label>
    </>
  );
};

const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const LON: [number, number][] = [[9, a(2, 0.38)], [4, a(3, 0.1)], [10, a(4, 0.1)]];
  const SET = [1, 13, 25, 37, 49, 61, 73, 85, 97, 4, 9, 10];
  const lit = (n: number) => {
    if (n % 12 === 1) return GRN;
    const l = LON.find(([m]) => m === n);
    return l && f >= l[1] ? VIO : undefined;
  };
  const px = 1455;
  return (
    <>
      <Table12 lit={lit} />
      {LON.map(([n, s], i) => <Chip key={i} x={1160 + i * 295} y={210} w={220} h={84} size={60} n={f >= s + 14 ? n : '?'} col={f >= s + 14 ? VIO : GREY} ring={f >= s + 14 ? VIO : undefined} o={1} />)}
      <Win from={a(1, 0)} to={a(2, 0)}>
        <Eq x={px} y={340} start={a(1, 0.2)} tex={T`13=1+12`} size={68} />
        <Eq x={px} y={430} start={a(1, 0.4)} tex={T`25=1+12+12`} size={68} />
        <Label x={px} y={540} start={a(1, 0.65)} size={50} w={780} color={GREY}>{'12 = 3 × 4: the remainders stay the same'}</Label>
      </Win>
      <Win from={a(2, 0)} to={a(3, 0)}>
        <Sum x={px} y={380} start={a(2, 0.55)} tex={T`9+1=10`} ok size={72} />
      </Win>
      <Win from={a(3, 0)} to={a(4, 0)}>
        <Sum x={px} y={380} start={a(3, 0.5)} tex={T`4+1=5`} ok size={72} />
      </Win>
      <Win from={a(4, 0)} to={a(5, 0)}>
        <Eq x={px} y={350} start={a(4, 0.35)} tex={T`10=4+4+2`} size={68} />
        <Sum x={px} y={450} start={a(4, 0.65)} tex={T`10+1=11`} ok size={68} />
      </Win>
      <Win from={a(5, 0)} to={a(6, 0)}>
        <Sum x={px} y={340} start={a(5, 0.35)} tex={T`9+4=13`} ok size={64} />
        <Sum x={px} y={440} start={a(5, 0.55)} tex={T`4+10=14`} ok size={64} />
        <Sum x={px} y={540} start={a(5, 0.75)} tex={T`9+10=19`} ok size={64} />
      </Win>
      <Win from={a(6, 0)} to={a(7, 0)}>
        <Sum x={px} y={340} start={a(6, 0.25)} tex={T`1+13=14`} ok size={68} />
        <Label x={px} y={440} start={a(6, 0.4)} size={52} color={GREY}>{'14 = 3 × 4 + 2'}</Label>
        <Label x={px} y={520} start={a(6, 0.55)} size={52} color={GREY}>{'14 = 4 × 3 + 2'}</Label>
      </Win>
      <Win from={a(7, 0)}>
        {SET.map((n, i) => (
          <Chip key={n} x={1105 + (i % 6) * 122} y={340 + Math.floor(i / 6) * 90} w={108} h={74} n={n} col={i < 9 ? GRN : VIO} ring={i < 9 ? GRN : VIO} o={ease(f, a(7, 0.04 + i * 0.03), 8)} />
        ))}
        <Eq x={px} y={510} start={a(7, 0.45)} tex={T`9+3=12`} size={72} />
        <Tag x={px} y={690} start={a(7, 0.7)} color={OK} soft={false} size={80}>{'D  ·  12'}</Tag>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
      <Confetti x={px} y={690} start={lineEnd(scene, 7)} seed={7} />
    </>
  );
};

// -- Solution 2: the clock
const spotsSize = (f: number, from: number) => (k: number) => (BIG.includes(k) ? 44 + 12 * ease(f, from, 14) : 44 - 8 * ease(f, from, 14));
const Sol2Clock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = a(3, 0.05);
  const big = (k: number) => BIG.includes(k) && f >= g;
  const ride = (n: number, s: number, dur: number, rest: P) => {
    const turns = n; // n steps of 30 degrees from the top spot 0
    const p = ease(f, s, dur);
    const ang = (2 * Math.PI * turns * p) / 12;
    const [rx, ry] = [CC[0] + 280 * Math.sin(ang), CC[1] - 280 * Math.cos(ang)];
    const q = ease(f, s + dur, 14);
    return <Ball key={n} x={rx + (rest[0] - rx) * q} y={ry + (rest[1] - ry) * q} n={n} r={44} col={GRN} start={s} end={a(2, 0)} />;
  };
  const dbl = range(12);
  return (
    <>
      <Clock start={a(0, 0.1)} labelEnd={a(4, 0)} r={spotsSize(f, g)} col={(k) => (big(k) ? GRN : GREY)} op={(k) => (f >= g && !BIG.includes(k) ? 0.85 : 1)} />
      {ride(1, a(1, 0.02), 12, [860, 180])}
      {ride(13, a(1, 0.12), 34, [860, 280])}
      {ride(25, a(1, 0.26), 46, [860, 380])}
      <Win from={a(2, 0)} to={a(4, 0)}>
        {dbl.map((r) => {
          const x = r < 6 ? 1090 : 1490, y = 180 + (r % 6) * 82;
          const pass = [1, 5, 7, 11].includes(r);
          const s = a(3, 0.05 + r * 0.03);
          return (
            <Frag key={r}>
              <Label x={x} y={y} center={false} start={a(2, 0.2 + r * 0.05)} size={52} color={C.ink}>{`${r} → ${2 * r}`}</Label>
              <Label x={x + 240} y={y} center={false} start={s} size={52} color={pass ? OK : RED} weight={900}>{pass ? '✓' : '✗'}</Label>
            </Frag>
          );
        })}
        <Tag x={1455} y={730} start={a(3, 0.6)} color={RED} size={52}>{'spot 2:  2 + 14 = 16 ✗'}</Tag>
      </Win>
      {range(12).filter((k) => !BIG.includes(k)).map((k) => {
        const [x, y] = spot(k, 200);
        return <Label key={k} x={x} y={y - 24} start={a(3, 0.5 + k * 0.02)} end={a(4, 0)} size={48} color={GREY}>≤1</Label>;
      })}
      <Win from={a(4, 0)}>
        {[[1, 5], [1, 7], [1, 11], [5, 7], [5, 11], [7, 11]].map(([p, q], i) => (
          <Frag key={i}>
            <Sum x={1455} y={180 + i * 100} start={a(4, 0.1 + i * 0.13)} tex={`${p}+${q}=${p + q}`} ok={false} size={64} />
          </Frag>
        ))}
      </Win>
      {[[1, 5], [1, 7], [1, 11], [5, 7], [5, 11], [7, 11]].map(([p, q], i) => (
        <Seg key={i} {...trim(spot(p), spot(q), 62)} start={a(4, 0.1 + i * 0.13)} w={7} />
      ))}
    </>
  );
};

const Sol2Fit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const LIT = [0, 4, 6, 9, 10];
  const lit1 = a(1, 0);
  const pick = a(3, 0);
  const op = (k: number) => {
    if (k === 1) return 1;
    let o = 1;
    if (f >= lit1 && !LIT.includes(k)) o = 1 - 0.75 * ease(f, lit1, 10);
    if (f >= pick && [0, 6].includes(k)) o = 0.25;
    if (f >= a(4, 0) && f < a(5, 0)) o = [5, 7, 11, 1].includes(k) ? 1 : 0.25;
    return o;
  };
  const col = (k: number) => {
    if (k === 1) return VIO;
    if (f >= a(4, 0) && [5, 7, 11].includes(k)) return AMB;
    if (f >= pick && [4, 9, 10].includes(k)) return VIO;
    if (f >= a(2, 0) && f < pick && [0, 6, 9].includes(k)) return AMB;
    if (f >= lit1 && LIT.includes(k)) return VIO;
    return BIG.includes(k) ? GRN : GREY;
  };
  const r = (k: number) => (BIG.includes(k) ? 56 : 36);
  const counts: [number, number][] = [[1, 9], [5, 8], [7, 8], [11, 8]];
  return (
    <>
      <Clock start={-30} r={r} col={col} op={op} fill={(k) => (k === 1 || (f >= pick && [4, 9, 10].includes(k) && f < a(4, 0)) ? (k === 1 ? GRN : VIO) : undefined)} />
      {counts.map(([k, c], i) => {
        const [x, y] = spot(k, 385);
        return <Label key={k} x={x} y={y - 32} start={a(0, 0.1 + i * 0.12)} end={a(1, 0)} size={64} color={k === 1 ? GRN : GREY} weight={900}>{c}</Label>;
      })}
      <Win from={a(1, 0)} to={a(3, 0)}>
        {[0, 4, 6, 9, 10].map((k, i) => (
          <Sum key={k} x={1250} y={190 + i * 90} start={a(1, 0.15 + i * 0.13)} tex={`1+${k}=${1 + k}`} ok size={64} />
        ))}
        <Tag x={1450} y={730} start={a(2, 0.35)} color={AMB} size={52}>multiples of 3: just one</Tag>
      </Win>
      <Win from={a(3, 0)} to={a(4, 0)}>
        <Sum x={1250} y={240} start={a(3, 0.3)} tex={T`9+4=13`} ok size={64} />
        <Sum x={1250} y={340} start={a(3, 0.45)} tex={T`9+10=19`} ok size={64} />
        <Sum x={1250} y={440} start={a(3, 0.6)} tex={T`4+10=14`} ok size={64} />
        <Eq x={1450} y={600} start={a(3, 0.8)} tex={T`9+3=12`} size={72} />
      </Win>
      <Win from={a(4, 0)} to={a(5, 0)}>
        <Eq x={1450} y={200} start={a(4, 0.2)} tex={T`8+3=11`} size={80} color={AMB} />
        <Label x={1450} y={300} start={a(4, 0.25)} size={50} color={AMB} w={760}>spot 5, 7 or 11</Label>
        <Label x={1450} y={430} start={a(4, 0.5)} size={48} color={GREY} w={760}>loners: one multiple of 3, one multiple of 4, one with remainder 2 for 4</Label>
        <Label x={1450} y={640} start={a(4, 0.7)} size={48} color={GREY} w={760}>no big spot at all: at most 3</Label>
      </Win>
      <Win from={a(5, 0)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <Tag x={960} y={290} start={a(5, 0.15)} color={GRN} size={72}>{'1: prove a limit'}</Tag>
        <Tag x={960} y={470} start={a(5, 0.55)} color={VIO} size={72}>{'2: find the numbers'}</Tag>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const rows: { y: number; ch: string; v: string; start: number }[] = [
    { y: 175, ch: 'A', v: '9', start: a(0, 0.1) },
    { y: 330, ch: 'B', v: '10', start: a(1, 0.1) },
    { y: 485, ch: 'C', v: '11', start: a(2, 0.1) },
    { y: 640, ch: 'E', v: '17', start: a(3, 0.1) },
  ];
  const mini = (k: number): P => [1640 + 130 * Math.sin((2 * Math.PI * k) / 12), 360 - 130 * Math.cos((2 * Math.PI * k) / 12)];
  return (
    <>
      {rows.map((r) => (
        <Tag key={r.ch} x={150} y={r.y + 55} start={r.start} color={RED} size={56}>{`${r.ch} ${r.v}`}</Tag>
      ))}
      <Eq x={480} y={175} start={a(0, 0.3)} tex={T`9+0=9`} size={64} color={RED} />
      <Label x={720} y={190} center={false} start={a(0, 0.5)} size={48} color={RED}>loners forgotten</Label>
      <Eq x={480} y={330} start={a(1, 0.3)} tex={T`9+1=10`} size={64} color={RED} />
      <Label x={720} y={345} center={false} start={a(1, 0.5)} size={48} color={RED}>only one loner</Label>
      <Eq x={480} y={485} start={a(2, 0.2)} tex={T`9+2=11`} size={64} color={RED} />
      <Eq x={960} y={485} start={a(2, 0.55)} tex={T`8+3=11`} size={64} color={RED} />
      <Label x={1190} y={500} center={false} start={a(2, 0.65)} size={48} color={RED}>(spot 5)</Label>
      <Eq x={480} y={640} start={a(3, 0.25)} tex={T`9+8=17`} size={64} color={RED} />
      <Label x={720} y={655} center={false} start={a(3, 0.4)} size={48} color={RED}>spots 1 + 5</Label>
      <Win from={a(3, 0.3)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={1640} cy={360} r={130} fill="none" stroke="#d5dae6" strokeWidth={5} />
          {range(12).map((k) => {
            const [x, y] = mini(k);
            const on = k === 1 || k === 5;
            return <circle key={k} cx={x} cy={y} r={on ? 30 : 15} fill={on ? GRN : '#fff'} stroke={on ? GRN : GREY} strokeWidth={4} />;
          })}
        </svg>
        <Label x={1640} y={520} w={380} start={a(4, 0.1)} size={52} color={RED} weight={900}><>1 + 5 = 6<br />= 3 × 2 ✗</></Label>
      </Win>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 170, width: 1620, boxSizing: 'border-box', padding: '26px 40px', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, fontSize: 56, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
        Pick whole numbers from <Mark on={a(0, 0.3)}>1 to 50</Mark>. No two different numbers in the set may add up to <Mark on={a(0, 0.7)}>a multiple of 6</Mark>.
        <br />What is the <Mark on={a(1, 0.35)}>largest number of elements</Mark>?
      </div>
      <Sum x={430} y={560} start={a(0, 0.5)} tex={T`5+7=12`} ok={false} size={68} />
      <Sum x={960} y={560} start={a(0, 0.65)} tex={T`4+8=12`} ok={false} size={68} />
      <Sum x={1490} y={560} start={a(0, 0.8)} tex={T`5+8=13`} ok size={68} />
    </>
  );
};
const Variant2: SceneComponent = ({ scene }) => <Variant scene={scene} />;

const VC: P = [520, 470];
const vspot = (k: number, rad = 250): P => [VC[0] + rad * Math.sin((2 * Math.PI * k) / 6), VC[1] - rad * Math.cos((2 * Math.PI * k) / 6)];
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = lineEnd(scene, 4);
  const winners = [1, 2];
  const state = (k: number) => {
    if (f >= a(4, 0) && [0, 3].includes(k)) return VIO;
    if (f >= a(2, 0.6) && winners.includes(k)) return GRN;
    return GREY;
  };
  const px = 1390;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={VC[0]} cy={VC[1]} r={250} fill="none" stroke="#d5dae6" strokeWidth={6} />
      </svg>
      {range(6).map((k) => {
        const [x, y] = vspot(k);
        const faded = f >= a(2, 0.6) && [4, 5].includes(k);
        return (
          <div key={k} style={{ position: 'absolute', left: x - 52, top: y - 52, width: 104, height: 104, boxSizing: 'border-box', borderRadius: '50%', background: state(k) === GRN ? `${GRN}33` : '#fff', border: `6px solid ${state(k)}`, color: state(k) === GREY ? C.ink : state(k),
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: faded ? 0.3 : 1, transform: `scale(${pop(f, a(0, 0.02 + k * 0.03))})` }}>{k}</div>
        );
      })}
      <Label x={VC[0]} y={VC[1] - 36} start={-10} size={48} color={GREY}>{'remainder'}</Label>
      <Label x={VC[0]} y={VC[1] + 14} start={-10} size={48} color={GREY}>{'for 6'}</Label>
      {[0, 3].map((k) => {
        const [x, y] = vspot(k, 168);
        return <Win key={k} from={a(0, 0.3)}><div style={{ position: 'absolute', left: x - 20, top: y - 25 }}><Lock /></div></Win>;
      })}
      <Seg {...trim(vspot(1), vspot(5), 60)} start={a(1, 0.3)} end={a(2, 0.6)} />
      <Seg {...trim(vspot(2), vspot(4), 60)} start={a(1, 0.6)} end={a(2, 0.6)} />
      <Win from={a(0, 0)} to={a(1, 0)}>
        <Sum x={px} y={260} start={a(0, 0.45)} tex={T`6+12=18`} ok={false} size={72} />
        <Sum x={px} y={400} start={a(0, 0.7)} tex={T`3+9=12`} ok={false} size={72} />
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <Sum x={px} y={260} start={a(1, 0.3)} tex={T`1+5=6`} ok={false} size={72} />
        <Sum x={px} y={400} start={a(1, 0.6)} tex={T`2+4=6`} ok={false} size={72} />
      </Win>
      <Win from={a(2, 0)} to={a(3, 0)}>
        {[['1, 7, …, 49', '9', 1], ['5, 11, …, 47', '8', 5], ['2, 8, …, 50', '9', 2], ['4, 10, …, 46', '8', 4]].map(([s, c, k], i) => (
          <Label key={i} x={1130} y={190 + i * 110} center={false} start={a(2, 0.1 + i * 0.12)} size={52} color={winners.includes(k as number) && f >= a(2, 0.6) ? GRN : C.ink} weight={900}>{`${s}  →  ${c}`}</Label>
        ))}
      </Win>
      <Win from={a(3, 0)} to={a(4, 0)}>
        <Sum x={px} y={220} start={a(3, 0.3)} tex={T`1+2=3`} ok size={72} />
        <Sum x={px} y={350} start={a(3, 0.5)} tex={T`1+1=2`} ok size={64} />
        <Sum x={px} y={470} start={a(3, 0.65)} tex={T`2+2=4`} ok size={64} />
        <Label x={px} y={590} start={a(3, 0.7)} size={48} color={GREY}>same-group pairs</Label>
      </Win>
      <Win from={a(4, 0)}>
        {[['0+1=1'], ['0+2=2'], ['0+3=3'], ['3+1=4'], ['3+2=5']].map(([s], i) => (
          <Sum key={i} x={i < 3 ? 1230 : 1620} y={190 + (i % 3) * 100} start={a(4, 0.1 + i * 0.07)} tex={s} ok size={60} />
        ))}
        <Label x={1420} y={530} start={a(4, 0.45)} size={48} color={GREY}>(remainders only)</Label>
        <Eq x={1420} y={640} start={a(4, 0.6)} tex={T`9+9+1+1=20`} size={80} color={OK} />
      </Win>
      <Chime start={hit} />
      <Confetti x={1420} y={650} start={hit} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const SET = [1, 13, 25, 37, 49, 61, 73, 85, 97, 4, 9, 10];
  return (
    <>
      <Win to={a(1, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={330 + i * 28} y={230 + i * 28} width={220} height={150} rx={20} fill="#fff" stroke={GRN} strokeWidth={7} opacity={ease(f, a(0, 0.15 + i * 0.08), 8)} />
          ))}
        </svg>
        <Label x={480} y={470} start={a(0, 0.3)} size={72} color={GRN} weight={900}>many</Label>
        <div style={{ position: 'absolute', left: 1330, top: 240, transform: `scale(${3 * pop(f, a(0, 0.6))})`, transformOrigin: '0 0', opacity: ease(f, a(0, 0.6), 8) }}><Lock /></div>
        <Label x={1430} y={470} start={a(0, 0.7)} size={72} color={VIO} weight={900}>only one</Label>
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        {SET.map((n, i) => (
          <Chip key={n} x={510 + (i % 6) * 180} y={300 + Math.floor(i / 6) * 130} w={150} h={90} size={56} n={n} col={i < 9 ? GRN : VIO} ring={i < 9 ? GRN : VIO} o={ease(f, a(1, 0.1 + i * 0.05), 8)} />
        ))}
      </Win>
      <SignOff start={a(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-three': SolThree,
  'sol1-four': SolFour,
  'sol1-group': SolGroup,
  'sol1-build': SolBuild,
  'sol2-clock': Sol2Clock,
  'sol2-fit': Sol2Fit,
  traps: Traps,
  variant: Variant2,
  try2: Pause2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four balls on a square, all six pairs joined (green = passes, red = fails). No sums, no 12.
export const Thumb: React.FC = () => {
  const R = 80;
  const pts: Record<number, P> = { 2: [155, 155], 3: [485, 155], 7: [485, 485], 6: [155, 485] };
  const ln = (p: number, q: number, col: string) => <line key={`${p}${q}`} x1={pts[p][0]} y1={pts[p][1]} x2={pts[q][0]} y2={pts[q][1]} stroke={col} strokeWidth={16} strokeLinecap="round" />;
  const cross = (x: number, y: number) => (
    <g key={`${x}${y}`} stroke={RED} strokeWidth={16} strokeLinecap="round">
      <circle cx={x} cy={y} r={34} fill="#fff" stroke="none" />
      <line x1={x - 20} y1={y - 20} x2={x + 20} y2={y + 20} /><line x1={x + 20} y1={y - 20} x2={x - 20} y2={y + 20} />
    </g>
  );
  const at35 = (p: number, q: number, t: number): P => [pts[p][0] + (pts[q][0] - pts[p][0]) * t, pts[p][1] + (pts[q][1] - pts[p][1]) * t];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Can', <span key="a"><span style={{ color: RED }}>17</span> Fit?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        {ln(2, 3, OK)}{ln(3, 7, OK)}{ln(6, 7, OK)}
        {ln(2, 6, RED)}{ln(2, 7, RED)}{ln(3, 6, RED)}
        {cross(155, 320)}
        {cross(...at35(2, 7, 0.34))}
        {cross(...at35(3, 6, 0.66))}
        {Object.entries(pts).map(([n, [x, y]]) => (
          <g key={n}>
            <circle cx={x} cy={y} r={R} fill="#fff" stroke={VIO} strokeWidth={10} />
            <text x={x} y={y + 28} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={84} fill="#333">{n}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
