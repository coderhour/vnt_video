import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-01-couples-ten-chairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const MEN = C.primary; // men: green
const WOM = C.violet; // women: purple
const GRY = '#9aa0a6';
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const AMB = C.amber;
const BLU = C.blue;
const T = String.raw;
const LATE = 1e9;
const NAMES_W = ['Ava', 'Bella', 'Cleo', 'Dina', 'Eve'];
const NAMES_M = ['Adam', 'Ben', 'Carl', 'Dan', 'Eli'];
const LET = 'ABCDE';

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, textAlign: center ? 'center' : undefined, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 60, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={size} color={color} center={center} />
    </H>
  );
};
const Pl: React.FC<{ x: number; y: number; t: number; out?: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, bg, size = 46, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: bg, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number; vol?: number }> = ({ at: s, vol = 0.3 }) => (
  <Sequence from={Math.max(0, s)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Cross: React.FC<{ x: number; y: number; r?: number; color?: string; w?: number }> = ({ x, y, r = 26, color = RED, w = 9 }) => (
  <path d={`M ${x - r} ${y - r} L ${x + r} ${y + r} M ${x + r} ${y - r} L ${x - r} ${y + r}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
);

// ---------- the round table ----------
const chairPos = (n: number, k: number, R = 300): [number, number] => {
  const a = ((-90 + (360 / n) * (k - 1)) * Math.PI) / 180;
  return [R * Math.cos(a), R * Math.sin(a)];
};
type Per = { l: string; w: boolean; at: number; t?: number; op?: number; drop?: boolean };
type Mk = { c: number; kind: 'ban' | 'ok' | 'tint' | 'ghost'; t0: number; t1?: number; l?: string; col?: string; off?: number; w?: boolean; s?: number };

const Fig: React.FC<{
  n?: number;
  cx?: number;
  cy?: number;
  sc?: number;
  people?: Per[];
  marks?: Mk[];
  pulse?: number;
  nums?: boolean;
  under?: React.ReactNode;
  children?: React.ReactNode;
  op?: number;
}> = ({ n = 10, cx = 520, cy = 500, sc = 0.9, people = [], marks = [], pulse = LATE, nums = true, under, children, op = 1 }) => {
  const f = useCurrentFrame();
  const bump = Math.max(0, 1 - Math.abs(f - (pulse + 8)) / 14);
  const win = (m: Mk) => ease(f, m.t0, 8) * (m.t1 === undefined ? 1 : fadeTo(f, m.t1, 0, 8));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <g transform={`translate(${cx} ${cy}) scale(${sc})`}>
        <circle r={230} fill="#eceff6" />
        {under}
        {range(n).map((j) => {
          const k = j + 1;
          const [x, y] = chairPos(n, k);
          const [lx, ly] = chairPos(n, k, 396);
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={48} fill="#fff" stroke={GRY} strokeWidth={5} />
              {nums && (
                <text x={lx} y={ly + 19} textAnchor="middle" fontSize={56} fontWeight={800} fill={GRY} transform={`translate(${lx} ${ly}) scale(${1 + 0.35 * bump}) translate(${-lx} ${-ly})`}>
                  {k}
                </text>
              )}
            </g>
          );
        })}
        {marks.filter((m) => m.kind === 'tint').map((m, i) => {
          const [x, y] = chairPos(n, m.c);
          return <circle key={`t${i}`} cx={x} cy={y} r={48} fill={m.col ?? WOM} opacity={0.38 * win(m)} />;
        })}
        {marks.filter((m) => m.kind === 'ok' || m.kind === 'ban').map((m, i) => {
          const [x, y] = chairPos(n, m.c);
          const o = win(m);
          if (o <= 0) return null;
          return m.kind === 'ban' ? (
            <g key={`b${i}`} opacity={o}>
              <circle cx={x} cy={y} r={48} fill="rgba(239,67,67,0.14)" stroke={RED} strokeWidth={8} />
              <Cross x={x} y={y} />
            </g>
          ) : (
            <circle key={`o${i}`} cx={x} cy={y} r={60} fill="none" stroke={MEN} strokeWidth={7} strokeDasharray="16 11" opacity={o} />
          );
        })}
        {marks.filter((m) => m.kind === 'ghost').map((m, i) => {
          const [x, y] = chairPos(n, m.c);
          const o = win(m);
          if (o <= 0) return null;
          const s = m.s ?? 1;
          return (
            <g key={`g${i}`} opacity={0.5 * o} transform={`translate(${x + (m.off ?? 0)} ${y}) scale(${s})`}>
              <circle r={48} fill={m.w ? WOM : MEN} />
              <text y={18} textAnchor="middle" fontSize={54} fontWeight={900} fill="#fff">{m.l}</text>
            </g>
          );
        })}
        {people.map((p) => {
          const [x, y] = chairPos(n, p.at);
          let s = 1;
          let o = p.op ?? 1;
          let dy = 0;
          if (p.t !== undefined) {
            if (p.drop) {
              const e = ease(f, p.t, 16);
              dy = -(1 - e) * 130;
              o *= e;
            } else {
              s = f < p.t ? 0 : 0.6 + 0.4 * Math.min(1.15, pop(f, p.t));
            }
          }
          if (s <= 0 || o <= 0) return null;
          return (
            <g key={`${p.w ? 'w' : 'm'}${p.l}`} opacity={o} transform={`translate(${x} ${y + dy}) scale(${s})`}>
              <circle r={48} fill={p.w ? WOM : MEN} stroke="#fff" strokeWidth={4} />
              <text y={18} textAnchor="middle" fontSize={54} fontWeight={900} fill="#fff">{p.l}</text>
            </g>
          );
        })}
        {children}
      </g>
    </svg>
  );
};

/** red "no touching" X on the gap between two neighbouring chairs */
const NoTouch: React.FC<{ n?: number; a: number; b: number; o?: number }> = ({ n = 10, a, b, o = 1 }) => {
  if (o <= 0) return null;
  const [x1, y1] = chairPos(n, a);
  const [x2, y2] = chairPos(n, b);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const L = Math.hypot(mx, my);
  const x = (mx / L) * 300;
  const y = (my / L) * 300;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={30} fill="#fff" stroke={RED} strokeWidth={6} />
      <Cross x={x} y={y} r={15} w={8} />
    </g>
  );
};
const womenAt = (t0?: number, drop = false, ids = [0, 1, 2, 3, 4]): Per[] =>
  ids.map((j) => ({ l: LET[j], w: true, at: 2 * j + 1, t: t0 === undefined ? undefined : t0 + j * 4, drop }));

type St = [number, Record<string, number>];
/** men seated by stages: [frame, {letter: chair}]; a man pops in when he (re)appears in a new chair */
const menStages = (f: number, stages: St[], extra: Partial<Per> = {}): Per[] => {
  let idx = -1;
  stages.forEach((s, i) => {
    if (f >= s[0]) idx = i;
  });
  if (idx < 0) return [];
  const out: Per[] = [];
  Object.entries(stages[idx][1]).forEach(([l, c]) => {
    let j = idx;
    while (j > 0 && stages[j - 1][1][l] === c) j--;
    out.push({ l, w: false, at: c, t: stages[j][0], ...extra });
  });
  return out;
};

// ---------- allowed-chairs table ----------
const ALLOWED: [string, number[]][] = [
  ['Adam', [4, 6, 8]],
  ['Ben', [6, 8, 10]],
  ['Carl', [8, 10, 2]],
  ['Dan', [10, 2, 4]],
  ['Eli', [2, 4, 6]],
];
const AllowTbl: React.FC<{ x: number; y: number; t: number; size?: number; w?: number }> = ({ x, y, t, size = 40, w = 320 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 14);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: p, background: C.card, borderRadius: 24, padding: '14px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `translateY(${(1 - p) * 14}px)` }}>
      <div style={{ fontSize: size * 0.9, fontWeight: 800, color: C.muted, marginBottom: 4 }}>Allowed chairs</div>
      {ALLOWED.map(([nm, cs]) => (
        <div key={nm} style={{ display: 'flex', justifyContent: 'space-between', fontSize: size, fontWeight: 900, lineHeight: 1.32 }}>
          <span style={{ color: MEN }}>{nm}</span>
          <span style={{ whiteSpace: 'nowrap', letterSpacing: 2 }}>{cs.join(' ')}</span>
        </div>
      ))}
    </div>
  );
};

// ---------- question card + chips ----------
const CHOICES = ['1560', '2880', '3120', '3360', '10560'];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: [number, number, number] }> = ({ x, y, w, size, marks = [LATE, LATE, LATE] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
    <Mark on={marks[0]}>Five married couples</Mark> sit around a round table with 10 numbered chairs. Men and women sit in <Mark on={marks[1]}>alternate chairs</Mark>, and <Mark on={marks[2]}>no one sits next to their own partner</Mark>. In how many ways can they sit?
  </div>
);
const Chips: React.FC<{ x: number; y: number; starts: number[]; size?: number; green?: number; greenAt?: number; gap?: number }> = ({ x, y, starts, size = 44, green = -1, greenAt = LATE, gap = 18 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i], 10);
        const pl = Math.max(0, 1 - Math.abs(f - (starts[i] + 8)) / 14);
        const g = i === green && f >= greenAt;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + pl * 0.12})`, background: g ? OK : C.card, color: g ? '#fff' : INK, outline: pl > 0.1 ? `5px solid ${WOM}` : undefined, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {g && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};
const Tile: React.FC<{ x: number; y: number; l: string; s?: number; o?: number }> = ({ x, y, l, s = 100, o = 1 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={s} height={s} rx={s * 0.2} fill={l === 'X' ? MEN : l === 'L' ? BLU : AMB} />
    <text x={x + s / 2} y={y + s * 0.7} textAnchor="middle" fontSize={s * 0.62} fontWeight={900} fill="#fff">{l}</text>
  </g>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const marks: Mk[] = [
    ...[2, 10].map((c, j) => ({ c, kind: 'ban' as const, t0: k(0, 0.35 + j * 0.06) })),
    ...[4, 6, 8].map((c, j) => ({ c, kind: 'ok' as const, t0: k(0, 0.55 + j * 0.07) })),
  ];
  const adamP = ease(f, 6, 12);
  return (
    <>
      <Fig people={womenAt()} marks={marks} />
      <Svg>
        {range(5).map((i) => (
          <g key={i} transform={`translate(${1100 + i * 170} 410)`} opacity={ease(f, 4 + i * 3, 10)}>
            <circle r={52} fill={MEN} stroke={i === 0 ? AMB : '#fff'} strokeWidth={i === 0 ? 10 * adamP : 4} />
            <text y={19} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{LET[i]}</text>
            <text y={106} textAnchor="middle" fontSize={44} fontWeight={800} fill={i === 0 ? INK : C.muted}>{NAMES_M[i]}</text>
          </g>
        ))}
      </Svg>
      <Tag x={1490} y={190} t={k(0, 0.3)} size={64} center>5 chairs, only 2 banned</Tag>
      <Pl x={1490} y={590} t={k(1, 0.1)} bg={WOM} size={72}>Surprise!</Pl>
      <Tag x={1490} y={690} t={k(1, 0.3)} size={56} center color={RED}>
        Most seatings of the men
        <br />
        still FAIL
      </Tag>
    </>
  );
};

const QLEFT = { cx: 340, cy: 470, sc: 0.64 };
const Question: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  const marks: Mk[] = [];
  return (
    <>
      <Fig {...QLEFT} people={womenAt()} marks={marks} nums />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 }}>
        <QCard x={700} y={170} w={1180} size={48} marks={[k(0, 0.4), k(1, 0.5), k(2, 0.4)]} />
      </div>
      <Chips x={700} y={540} starts={[k(3, 0.05), k(3, 0.5), k(4, 0.05), k(4, 0.5), k(5, 0.1)]} size={46} gap={20} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  // example seating where every man touches his wife: Adam 2, Ben 4, Carl 6, Dan 8, Eli 10
  const r1 = ease(f, k(1, 0.3), 30) * (1 - ease(f, k(2, 0), 14));
  const shift = r1;
  const people: Per[] = [
    ...range(5).map((j) => ({ l: LET[j], w: true, at: 2 * j + 1 + shift })),
    ...range(5).map((j) => ({ l: LET[j], w: false, at: 2 * j + 2 + shift })),
  ];
  const [x10, y10] = chairPos(10, 10);
  const [x1, y1] = chairPos(10, 1);
  const arcP = ease(f, k(2, 0.45), 20);
  const pat = f >= k(2, 0) ? Math.max(0, 1 - Math.abs(((f - k(2, 0)) % 30) - 15) / 15) : 0;
  return (
    <>
      <Fig people={people} pulse={k(1, 0.1)}
        under={
          arcP > 0 && (
            <path d={`M ${x10} ${y10} A 300 300 0 0 1 ${x1} ${y1}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcP} stroke={AMB} strokeWidth={22} fill="none" strokeLinecap="round" />
          )
        }
      >
        {f >= k(2, 0.3) && range(5).map((j) => <NoTouch key={j} a={2 * j + 1} b={2 * j + 2} o={ease(f, k(2, 0.6 + j * 0.03), 8)} />)}
        <circle cx={0} cy={0} r={0} fill="none" opacity={pat} />
      </Fig>
      <Tag x={1400} y={220} t={k(1, 0.1)} out={k(2, 0)} size={56} color={C.muted} center>chairs are numbered</Tag>
      <Pl x={1400} y={330} t={k(1, 0.7)} out={k(2, 0)} bg={AMB} size={60}>new seating!</Pl>
      <Tag x={1400} y={230} t={k(2, 0.1)} size={60} center>M W M W M W …</Tag>
      <Tag x={1400} y={350} t={k(2, 0.5)} size={56} color={AMB} center>chair 10 touches chair 1</Tag>
      <Tag x={1400} y={470} t={k(2, 0.65)} size={52} color={RED} center>partners never touch</Tag>
      <Tag x={1400} y={560} t={k(2, 0.65)} size={44} color={C.muted} center>(this example breaks the rule)</Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig cx={260} cy={440} sc={0.5} people={womenAt()} nums />
    <QCard x={520} y={170} w={860} size={38} />
    <Chips x={520} y={560} starts={[0, 0, 0, 0, 0]} size={36} gap={12} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// women ---------------------------------------------------------------------
const Women: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const sw = k(0, 0.62);
  const odd = f < sw;
  const marks: Mk[] = [];
  if (f >= k(0, 0.3) && f < k(2, 0)) {
    range(10).forEach((j) => {
      const c = j + 1;
      const isOdd = c % 2 === 1;
      const purple = odd ? isOdd : !isOdd;
      marks.push({ c, kind: 'tint', t0: k(0, 0.3), col: purple ? WOM : MEN });
    });
  }
  const steps: [number, string][] = [
    [k(1, 0.08), T`5`],
    [k(1, 0.2), T`5\times4`],
    [k(1, 0.32), T`5\times4\times3`],
    [k(1, 0.44), T`5\times4\times3\times2`],
    [k(1, 0.56), T`5\times4\times3\times2\times1`],
    [k(1, 0.78), T`5\times4\times3\times2\times1=120`],
  ];
  const people = f >= k(2, 0.1) ? womenAt(k(2, 0.1), true) : [];
  return (
    <>
      <Fig people={people} marks={marks} />
      <Pl x={1440} y={180} t={k(0, 0.7)} bg={odd ? WOM : MEN} size={60}>2 choices</Pl>
      <Tag x={1440} y={275} t={k(0, 0.75)} out={k(1, 0)} size={44} color={C.muted} center>odd chairs or even chairs</Tag>
      <TS x={1000} y={300} steps={steps} size={68} />
      <Tag x={1000} y={420} t={k(1, 0.8)} size={52} color={WOM}>120 orders for the women</Tag>
      {range(5).map((j) => (
        <Tag key={j} x={1000 + (j % 3) * 290} y={540 + Math.floor(j / 3) * 80} t={k(2, 0.25 + j * 0.1)} size={48} color={WOM}>
          {NAMES_W[j]} {2 * j + 1}
        </Tag>
      ))}
      <Tag x={1000} y={720} t={k(3, 0.25)} size={44} color={C.muted}>other orders: same puzzle, new names</Tag>
    </>
  );
};

// men rule -------------------------------------------------------------------
const MenRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const marks: Mk[] = [
    ...[2, 10].map((c, j) => ({ c, kind: 'ban' as const, t0: k(1, 0.2 + j * 0.05) })),
    ...[4, 6, 8].map((c, j) => ({ c, kind: 'ok' as const, t0: k(1, 0.4 + j * 0.06) })),
  ];
  const [x6, y6] = chairPos(10, 6);
  const [x1, y1] = chairPos(10, 1);
  const dp = ease(f, k(1, 0.72), 18);
  const rows = 1 - ease(f, k(2, 0), 10);
  return (
    <>
      <Fig people={womenAt()} marks={marks}>
        {f >= k(1, 0.2) && (
          <>
            <NoTouch a={1} b={2} o={ease(f, k(1, 0.2), 8)} />
            <NoTouch a={10} b={1} o={ease(f, k(1, 0.25), 8)} />
          </>
        )}
        {dp > 0 && <line x1={x1} y1={y1 + 48} x2={x1 + (x6 - x1) * dp} y2={y1 + 48 + (y6 - y1 - 96) * dp} stroke={AMB} strokeWidth={7} strokeDasharray="18 12" />}
        {dp > 0.8 && (
          <g>
            <rect x={-20} y={-34} width={190} height={64} rx={16} fill="#fff" opacity={0.92} />
            <text x={75} y={14} textAnchor="middle" fontSize={50} fontWeight={900} fill={AMB}>across</text>
          </g>
        )}
      </Fig>
      <Svg>
        {range(5).map((i) => {
          const x = 1030 + i * 170;
          const o = ease(f, k(0, 0.15 + i * 0.1), 10) * rows;
          return (
            <g key={i} opacity={o}>
              <circle cx={x} cy={240} r={52} fill={WOM} />
              <text x={x} y={259} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{LET[i]}</text>
              <text x={x} y={346} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{NAMES_W[i]}</text>
              <circle cx={x} cy={470} r={52} fill={MEN} stroke={i === 0 && f >= k(1, 0) ? AMB : '#fff'} strokeWidth={i === 0 && f >= k(1, 0) ? 10 : 4} />
              <text x={x} y={489} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{LET[i]}</text>
              <text x={x} y={576} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{NAMES_M[i]}</text>
            </g>
          );
        })}
      </Svg>
      <Tag x={1450} y={680} t={k(1, 0.2)} out={k(2, 0)} size={48} color={RED} center>chairs 2 and 10 touch Ava</Tag>
      <AllowTbl x={1190} y={150} t={k(2, 0.1)} size={56} w={640} />
    </>
  );
};

// cases ---------------------------------------------------------------------
const CTBL = { x: 1460, y: 140 };
const CaseAcross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const A6 = { A: 6 };
  const stages: St[] = [
    [k(0, 0.25), A6],
    [k(4, 0.1), { ...A6, B: 8, E: 4 }],
    [k(4, 0.45), { ...A6, B: 8, E: 4, C: 2, D: 10 }],
    [k(4, 0.75), { ...A6, B: 8, E: 4, C: 10, D: 2 }],
    [k(5, 0.05), { ...A6, B: 8, E: 2, C: 10, D: 4 }],
    [k(5, 0.33), { ...A6, B: 10, E: 2, C: 8, D: 4 }],
    [k(5, 0.62), { ...A6, B: 10, E: 4, C: 8, D: 2 }],
  ];
  const marks: Mk[] = [
    ...[2, 4, 8, 10].map((c, j) => ({ c, kind: 'ok' as const, t0: k(0, 0.5 + j * 0.06), t1: k(1, 0.0) })),
    // Ben: 8/10 allowed, 2/4 banned
    { c: 2, kind: 'ban', t0: k(1, 0.35), t1: k(2, 0.0) },
    { c: 4, kind: 'ban', t0: k(1, 0.4), t1: k(2, 0.0) },
    { c: 8, kind: 'ghost', l: 'B', t0: k(1, 0.55), t1: k(2, 0.0) },
    { c: 10, kind: 'ghost', l: 'B', t0: k(1, 0.6), t1: k(2, 0.0) },
    // Eli: 2/4 allowed, 8/10 banned
    { c: 8, kind: 'ban', t0: k(2, 0.2), t1: k(3, 0.0) },
    { c: 10, kind: 'ban', t0: k(2, 0.25), t1: k(3, 0.0) },
    { c: 2, kind: 'ghost', l: 'E', t0: k(2, 0.4), t1: k(3, 0.0) },
    { c: 4, kind: 'ghost', l: 'E', t0: k(2, 0.45), t1: k(3, 0.0) },
    // Carl and Dan
    { c: 4, kind: 'ban', t0: k(3, 0.15), t1: k(4, 0.0), l: 'C' },
    { c: 8, kind: 'ban', t0: k(3, 0.4), t1: k(4, 0.0) },
  ];
  // grid of combos
  const cells = [
    { b: 8, e: 2, r: '1', t: k(5, 0.1) },
    { b: 8, e: 4, r: '2', t: k(4, 0.3) },
    { b: 10, e: 2, r: '1', t: k(5, 0.38) },
    { b: 10, e: 4, r: '1', t: k(5, 0.66) },
  ];
  const gp = ease(f, k(3, 0.05), 12);
  const hi = (i: number) => {
    if (f >= k(4, 0.05) && f < k(5, 0)) return i === 1;
    if (f >= k(5, 0.05) && f < k(5, 0.3)) return i === 0;
    if (f >= k(5, 0.33) && f < k(5, 0.6)) return i === 2;
    if (f >= k(5, 0.62)) return i === 3;
    return false;
  };
  return (
    <>
      <Fig people={[...womenAt(), ...menStages(f, stages)]} marks={marks} cx={440} sc={0.84}>
        {f >= k(4, 0.6) && f < k(5, 0.0) && <circle r={0} />}
      </Fig>
      <AllowTbl x={CTBL.x} y={CTBL.y} t={0} size={48} w={440} />
      <Tag x={1250} y={160} t={k(0, 0.3)} out={k(3, 0)} size={52} color={MEN} center>Adam in chair 6</Tag>
      <Tag x={1250} y={250} t={k(1, 0.5)} out={k(2, 0)} size={50} center>Ben: 8 or 10</Tag>
      <Tag x={1250} y={250} t={k(2, 0.4)} out={k(3, 0)} size={50} center>Eli: 2 or 4</Tag>
      <Tag x={1250} y={340} t={k(2, 0.75)} out={k(3, 0)} size={56} color={AMB} center>2 × 2 = 4 combos</Tag>
      {gp > 0 && (
        <div style={{ position: 'absolute', left: 920, top: 160, width: 520, opacity: gp }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginBottom: 10 }}>4 combos</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {cells.map((c, i) => {
              const p = ease(f, c.t, 10);
              return (
                <div key={i} style={{ background: hi(i) ? 'rgba(33,196,93,0.12)' : C.card, border: `5px solid ${hi(i) ? OK : C.line}`, borderRadius: 20, padding: '8px 18px', fontSize: 46, fontWeight: 900, lineHeight: 1.2 }}>
                  <div>Ben {c.b}</div>
                  <div>Eli {c.e}</div>
                  <div style={{ color: OK, opacity: p, height: 56 }}>{p > 0 ? `${c.r} way${c.r === '1' ? '' : 's'}` : ''}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <Tag x={1260} y={680} t={k(3, 0.2)} out={k(4, 0)} size={46} color={C.muted} center>Carl: not 4, 6 · Dan: not 6, 8</Tag>
      <Tag x={1260} y={680} t={k(4, 0.2)} out={k(5, 0)} size={46} color={C.muted} center>chairs 2, 10 left: C and D swap</Tag>
      <TS x={1260} y={715} steps={[[k(5, 0.85), T`2+3=5`]]} center size={72} color={OK} />
      <Tag x={1000} y={730} t={k(5, 0.85)} size={0.1} color="transparent">.</Tag>
    </>
  );
};

const CaseSide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const A4 = { A: 4 };
  const stages: St[] = [
    [k(0, 0.3), A4],
    [k(2, 0.15), { ...A4, E: 2 }],
    [k(2, 0.35), { ...A4, E: 2, D: 10 }],
    [k(2, 0.55), { ...A4, E: 2, D: 10, C: 8 }],
    [k(2, 0.75), { ...A4, E: 2, D: 10, C: 8, B: 6 }],
    [k(3, 0.1), { ...A4, E: 6 }],
    [k(3, 0.25), { ...A4, E: 6, D: 2 }],
    [k(3, 0.4), { ...A4, E: 6, D: 2, B: 8, C: 10 }],
    [k(3, 0.7), { ...A4, E: 6, D: 2, B: 10, C: 8 }],
    [k(4, 0.1), { ...A4, E: 6 }],
    [k(4, 0.25), { ...A4, E: 6, D: 10 }],
    [k(4, 0.45), { ...A4, E: 6, D: 10, C: 2 }],
    [k(4, 0.65), { ...A4, E: 6, D: 10, C: 2, B: 8 }],
    [k(5, 0.3), A4],
  ];
  // mirrored example for "Adam in 8": mirror of branch 3 is not needed on the table: show the swap of chairs 4 and 8
  const mir = ease(f, k(5, 0.35), 16);
  const marks: Mk[] = [
    ...[2, 6, 8, 10].map((c, j) => ({ c, kind: 'ok' as const, t0: k(0, 0.5 + j * 0.06), t1: k(1, 0.0) })),
    { c: 2, kind: 'ghost', l: 'E', t0: k(1, 0.15), t1: k(2, 0.0), off: -24, s: 0.6 },
    { c: 6, kind: 'ghost', l: 'E', t0: k(1, 0.2), t1: k(2, 0.0) },
    { c: 2, kind: 'ghost', l: 'D', t0: k(1, 0.55), t1: k(2, 0.0), off: 24, s: 0.6 },
    { c: 10, kind: 'ghost', l: 'D', t0: k(1, 0.6), t1: k(2, 0.0) },
    { c: 4, kind: 'tint', t0: k(5, 0.35), col: AMB },
    { c: 8, kind: 'ghost', l: 'A', t0: k(5, 0.55) },
  ];
  const branches = [
    { t: k(2, 0.2), l1: 'Eli 2 → Dan 10', l2: 'Carl 8, Ben 6', r: '1 way' },
    { t: k(3, 0.2), l1: 'Eli 6 → Dan 2', l2: 'Ben, Carl swap in 8, 10', r: '2 ways' },
    { t: k(4, 0.2), l1: 'Eli 6 → Dan 10', l2: 'Carl 2, Ben 8', r: '1 way' },
  ];
  const [x4, y4] = chairPos(10, 4);
  const [x8, y8] = chairPos(10, 8);
  return (
    <>
      <Fig people={[...womenAt(), ...menStages(f, stages)]} marks={marks} cx={440} sc={0.84}>
        {mir > 0 && (
          <>
            <line x1={0} y1={-352 * mir} x2={0} y2={352 * mir} stroke={AMB} strokeWidth={7} strokeDasharray="18 12" />
          </>
        )}
      </Fig>
      <AllowTbl x={CTBL.x} y={CTBL.y} t={0} size={48} w={440} />
      <Tag x={1250} y={160} t={k(0, 0.3)} out={k(1, 0)} size={52} color={MEN} center>Adam in chair 4</Tag>
      <Tag x={1170} y={160} t={k(1, 0.1)} out={k(2, 0)} size={46} center>Eli: 2 or 6 · Dan: 2 or 10</Tag>
      {branches.map((b, i) => {
        const p = ease(f, b.t, 12);
        return p > 0 ? (
          <div key={i} style={{ position: 'absolute', left: 920, top: 140 + i * 186, width: 520, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, background: C.card, borderRadius: 22, padding: '8px 24px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 800, lineHeight: 1.22 }}>
            <div>{b.l1}</div>
            <div>{b.l2}</div>
            <div style={{ color: OK, fontWeight: 900 }}>{b.r}</div>
          </div>
        ) : null;
      })}
      <TS x={1260} y={698} steps={[[k(5, 0.1), T`1+2+1=4`]]} center size={60} color={OK} />
      <Tag x={1700} y={716} t={k(5, 0.6)} size={48} color={AMB} center>Adam in 8: 4</Tag>
    </>
  );
};

// total ---------------------------------------------------------------------
const Sol1Total: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  const chime = k(2, 0.88);
  return (
    <>
      <Fig {...QLEFT} people={womenAt()} />
      <TS x={700} y={170} steps={[[k(0, 0.55), T`5+4+4=13`]]} size={84} />
      <Tag x={700} y={290} t={k(0, 0.6)} size={46} color={C.muted}>13 ways for the men</Tag>
      <TS x={700} y={370} steps={[[k(1, 0.4), T`2\times120\times13`]]} size={84} />
      <TS x={700} y={490} steps={[[k(2, 0.5), T`=3120`]]} size={96} color={OK} />
      <Chips x={640} y={660} starts={[0, 0, 0, 0, 0].map((_, i) => k(2, 0) + i * 3)} size={44} green={2} greenAt={chime} />
      <Chime at={chime} />
    </>
  );
};

// spin ----------------------------------------------------------------------
const WORD0 = ['X', 'X', 'R', 'L', 'X'];
const WORD1 = ['X', 'X', 'X', 'R', 'L'];
const MEN0 = [6, 8, 2, 10, 4]; // Adam..Eli
const FAMILY = ['XXRLX', 'XXXRL', 'LXXXR', 'RLXXX', 'XRLXX'];
const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const shift = 2 * ease(f, k(3, 0.3), 50);
  const renamed = f >= k(4, 0.25);
  const mO = ease(f, k(0, 0.2), 12);
  const people: Per[] = [
    ...range(5).map((j) => {
      const at_ = 2 * j + 1 + shift;
      const l = renamed ? LET[(((Math.round(at_) - 1) / 2) % 5 + 5) % 5] : LET[j];
      return { l, w: true, at: at_ };
    }),
    ...range(5).map((j) => ({ l: renamed ? LET[(j + 1) % 5] : LET[j], w: false, at: MEN0[j] + shift, op: mO })),
  ];
  const arrows = ease(f, k(0, 0.45), 14) * (1 - ease(f, k(3, 0.2), 10));
  const wives = range(5).map((j) => chairPos(10, 2 * j + 1));
  const husb = MEN0.map((c) => chairPos(10, c));
  const tagOn = ease(f, k(1, 0.55), 12);
  // word tiles
  const tilesIn = (i: number) => ease(f, k(2, 0.25 + i * 0.1), 10);
  const slide = ease(f, k(4, 0.5), 22);
  const tileOut = ease(f, k(5, 0.0), 10);
  const X0 = 990;
  const PITCH = 118;
  const exampleWord = (
    <g opacity={1 - tileOut}>
      {range(5).map((j) => {
        const to = (j + 1) % 5;
        const x = X0 + (j + (to - j) * slide * (j === 4 ? 0 : 1)) * PITCH;
        const o = j === 4 ? (slide < 0.5 ? 1 - slide * 2 : 0) : 1;
        return (
          <g key={j}>
            <Tile x={x} y={290} l={WORD0[j]} o={tilesIn(j) * o} />
          </g>
        );
      })}
      {slide > 0.4 && <Tile x={X0} y={290} l={WORD0[4]} o={Math.min(1, (slide - 0.4) / 0.6)} />}
      {range(5).map((j) => (
        <text key={j} x={X0 + j * PITCH + 50} y={436} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted} opacity={tilesIn(j)}>{LET[j]}</text>
      ))}
    </g>
  );
  // constants
  const consts = ['X', 'L', 'R'];
  const cOut = 1 - ease(f, k(6, 0.3), 10);
  // family stack
  const famIn = (i: number) => ease(f, k(6, 0.35 + i * 0.1), 10);
  const famOut = 1 - ease(f, k(7, 0.15), 10);
  // choices table
  const divs = [['1560', '6.5'], ['2880', '12'], ['3120', '13'], ['3360', '14'], ['10560', '44']];
  const resT = [0.0, 0.18, 0.34, 0.5, 0.66];
  const crossT = k(9, 0.85);
  return (
    <>
      <Fig people={people}>
        {arrows > 0 &&
          range(5).map((j) => {
            const [x1, y1] = wives[j];
            const [x2, y2] = husb[j];
            const d = Math.hypot(x2 - x1, y2 - y1);
            const ux = (x2 - x1) / d;
            const uy = (y2 - y1) / d;
            const ax = x2 - ux * 56;
            const ay = y2 - uy * 56;
            return (
              <g key={j} opacity={arrows * 0.85}>
                <line x1={x1 + ux * 56} y1={y1 + uy * 56} x2={ax} y2={ay} stroke="#aab0bd" strokeWidth={7} />
                <polygon points={`${ax + ux * 8},${ay + uy * 8} ${ax - ux * 22 - uy * 16},${ay - uy * 22 + ux * 16} ${ax - ux * 22 + uy * 16},${ay - uy * 22 - ux * 16}`} fill="#aab0bd" />
              </g>
            );
          })}
        {tagOn > 0 &&
          range(5).map((j) => {
            const a = MEN0[j] + shift;
            const [tx, ty] = chairPos(10, a, 200);
            return (
              <g key={j} opacity={tagOn}>
                <circle cx={tx} cy={ty} r={34} fill="#fff" stroke={WORD0[j] === 'X' ? MEN : WORD0[j] === 'L' ? BLU : AMB} strokeWidth={7} />
                <text x={tx} y={ty + 17} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK}>{WORD0[j]}</text>
              </g>
            );
          })}
      </Fig>
      <Svg>
        {exampleWord}
        {/* constants */}
        {consts.map((c, i) => {
          const p = ease(f, k(5, 0.3 + i * 0.2), 10) * tileOut * cOut;
          return (
            <g key={c} opacity={p}>
              {range(5).map((j) => <Tile key={j} x={X0 + j * 96} y={220 + i * 120} l={c} s={86} />)}
            </g>
          );
        })}
        {/* family */}
        {FAMILY.map((w, i) => (
          <g key={w} opacity={famIn(i) * famOut * (1 - (cOut < 1 ? 0 : 1))}>
            {w.split('').map((ch, j) => <Tile key={j} x={X0 + j * 90} y={170 + i * 100} l={ch} s={80} />)}
          </g>
        ))}
      </Svg>
      {/* legend L1 */}
      <H t={k(1, 0.1)} out={k(2, 0)}>
        <div style={{ position: 'absolute', left: 990, top: 190, fontSize: 52, fontWeight: 800, lineHeight: 1.5 }}>
          <div><span style={{ color: MEN, fontWeight: 900 }}>X</span> straight across from his wife</div>
          <div><span style={{ color: BLU, fontWeight: 900 }}>L</span> one chair left of across</div>
          <div><span style={{ color: AMB, fontWeight: 900 }}>R</span> one chair right of across</div>
        </div>
      </H>
      <Tag x={990} y={540} t={k(1, 0.7)} out={k(2, 0)} size={42} color={C.muted}>(from her seat, facing the table)</Tag>
      <Tag x={990} y={210} t={k(2, 0.1)} out={k(5, 0)} size={48} color={C.muted}>a 5-letter word, Adam to Eli</Tag>
      <Pl x={1400} y={520} t={k(3, 0.2)} out={k(4, 0.6)} bg={WOM} size={52}>spin: 2 chairs clockwise</Pl>
      <Pl x={1400} y={520} t={k(4, 0.3)} out={k(5, 0)} bg={AMB} size={52}>rename: Ava back in chair 1</Pl>
      <Tag x={1400} y={620} t={k(4, 0.55)} out={k(5, 0)} size={52} center>XXRLX → XXXRL</Tag>
      {consts.map((c, i) => (
        <Tag key={c} x={1490} y={235 + i * 120} t={k(5, 0.35 + i * 0.2)} out={k(6, 0.3)} size={48} color={C.muted}>↻ no change</Tag>
      ))}
      <Tag x={1470} y={380} t={k(6, 0.3)} out={k(7, 0.15)} size={44} color={C.muted}>everyone shifts<br />the same way:<br />no clash</Tag>
      <Tag x={990} y={700} t={k(6, 0.8)} out={k(7, 0.15)} size={46} color={C.muted}>5 different words, since 5 is prime</Tag>
      <TS x={990} y={170} steps={[[k(7, 0.3), T`13=3+5+5`]]} size={84} out={k(8, 0)} />
      <Tag x={990} y={300} t={k(7, 0.45)} out={k(8, 0)} size={48} color={MEN}>3 words that never change</Tag>
      <Tag x={990} y={380} t={k(7, 0.7)} out={k(8, 0)} size={48} color={WOM}>5 + 5: two families of five</Tag>
      {/* choices ÷ 240 */}
      {divs.map(([a, b], i) => {
        const ok = i === 2;
        const y = 180 + i * 100;
        const p = ease(f, k(8, 0.2 + i * 0.12), 10);
        const rp = ease(f, k(9, resT[i]), 8);
        const x = ease(f, crossT + i * 4, 8);
        return (
          <div key={i}>
            <H t={k(8, 0.2 + i * 0.12)}>
              <div style={{ position: 'absolute', left: 990, top: y + 6, fontSize: 40, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</div>
              <Tx x={1050} y={y} tex={`${a}\\div240`} size={56} />
            </H>
            {rp > 0 && (
              <div style={{ opacity: rp, position: 'absolute', left: 1050 + (a.length > 4 ? 400 : 355), top: y, fontSize: 56, fontWeight: 900 }}>
                <Tex tex={`=${b}`} size={56} color={ok && f >= crossT ? OK : INK} />
              </div>
            )}
            {!ok && x > 0 && <div style={{ position: 'absolute', left: 1730, top: y - 4, fontSize: 64, fontWeight: 900, color: RED, opacity: x }}>✗</div>}
            {ok && x > 0 && <div style={{ position: 'absolute', left: 1730, top: y - 4, fontSize: 64, fontWeight: 900, color: OK, opacity: x }}>✓</div>}
            {p < 0 && null}
          </div>
        );
      })}
      <Tag x={1000} y={720} t={k(9, 0.88)} size={0.1} color="transparent">.</Tag>
      <Pl x={1450} y={730} t={k(10, 0.3)} bg={AMB} size={50}>check a long count · cut choices</Pl>
    </>
  );
};

// traps ---------------------------------------------------------------------
const TrapCard: React.FC<{ x: number; t: number; head: string; tex: string; tex2: string; children?: React.ReactNode }> = ({ x, t, head, tex, tex2, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 14);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 130, width: 430, height: 590, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 28, overflow: 'hidden', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
      <div style={{ background: RED, color: '#fff', fontSize: 50, fontWeight: 900, padding: '10px 28px' }}>{head}</div>
      <div style={{ padding: '14px 22px' }}>
        <Tex tex={tex} size={52} />
        <div style={{ marginTop: 4 }}>
          <Tex tex={tex2} size={52} />
        </div>
        {children}
      </div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const note = (t: number, text: string, color = RED) => (
    <div style={{ opacity: ease(f, t, 12), fontSize: 42, fontWeight: 800, color, lineHeight: 1.2, marginTop: 10 }}>{text}</div>
  );
  const redP = ease(f, k(3, 0.2), 14);
  return (
    <>
      <TrapCard x={50} t={k(0, 0.1)} head="Choice A" tex={T`120\times13`} tex2={T`=1560`}>
        {note(k(1, 0.1), 'forgot ×2: the women could take the even chairs')}
      </TrapCard>
      <TrapCard x={500} t={k(2, 0.1)} head="Choice E" tex={T`2\times120\times44`} tex2={T`=10560`}>
        {note(k(2, 0.45), 'bans only ONE chair per man')}
        <svg width={380} height={150} viewBox="0 30 380 150">
          <circle cx={190} cy={90} r={46} fill={WOM} />
          <text x={190} y={108} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">A</text>
          <circle cx={60} cy={90} r={42} fill="#fff" stroke={RED} strokeWidth={7} opacity={ease(f, k(2, 0.5), 10)} />
          <path d="M 40 70 L 80 110 M 80 70 L 40 110" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, k(2, 0.5), 10)} />
          <circle cx={320} cy={90} r={42} fill="#fff" stroke={GRY} strokeWidth={5} strokeDasharray="10 8" />
          <text x={320} y={106} textAnchor="middle" fontSize={44} fontWeight={900} fill={RED} opacity={redP}>?</text>
        </svg>
        <div style={{ fontSize: 40, fontWeight: 800, color: RED, opacity: redP, marginTop: -8 }}>other side: open!</div>
      </TrapCard>
      <TrapCard x={950} t={k(4, 0.1)} head="Choice B" tex={T`240\times12`} tex2={T`=2880`}>
        {note(k(5, 0.1), 'a seating missed')}
      </TrapCard>
      <TrapCard x={1400} t={k(4, 0.3)} head="Choice D" tex={T`240\times14`} tex2={T`=3360`}>
        {note(k(5, 0.2), 'a seating counted twice')}
      </TrapCard>
      <Pl x={1175} y={745} t={k(5, 0.55)} bg={OK} size={50}>spin check: not 3 + fives</Pl>
    </>
  );
};

// variant -------------------------------------------------------------------
const VCARD = (x: number, y: number, w: number, size: number) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
    <span style={{ color: WOM }}>4 couples</span>, <span style={{ color: MEN }}>8 numbered chairs</span>, same rules. How many ways can they sit?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig n={8} />
      <H t={k(0, 0.15)}>{VCARD(990, 270, 860, 58)}</H>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig n={8} cx={300} cy={440} sc={0.52} />
    <div style={{ position: 'absolute', left: 0, top: 0 }}>{VCARD(560, 250, 760, 50)}</div>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const women = womenAt(k(1, 0.1), true, [0, 1, 2, 3]).map((p) => p);
  const A4 = { A: 4 };
  const stages: St[] = [
    [k(2, 0.1), A4],
    [k(2, 0.35), { ...A4, D: 2 }],
    [k(2, 0.55), { ...A4, D: 2, C: 8 }],
    [k(2, 0.75), { ...A4, D: 2, C: 8, B: 6 }],
    [k(3, 0.1), { A: 6 }],
    [k(3, 0.35), { A: 6, B: 8 }],
    [k(3, 0.55), { A: 6, B: 8, C: 2 }],
    [k(3, 0.75), { A: 6, B: 8, C: 2, D: 4 }],
  ];
  const marks: Mk[] = [
    ...[2, 8].map((c, j) => ({ c, kind: 'ban' as const, t0: k(1, 0.45 + j * 0.05), t1: k(2, 0.0) })),
    ...[4, 6].map((c, j) => ({ c, kind: 'ok' as const, t0: k(1, 0.6 + j * 0.06), t1: k(2, 0.0) })),
  ];
  const chime = k(4, 0.88);
  return (
    <>
      <Fig n={8} people={[...(f >= k(1, 0.1) ? women : []), ...menStages(f, stages)]} marks={marks} />
      <Tag x={1000} y={170} t={k(0, 0.1)} size={56} color={WOM}>2 choices</Tag>
      <TS x={1000} y={245} steps={[[k(0, 0.35), T`4\times3\times2\times1`], [k(0, 0.75), T`4\times3\times2\times1=24`]]} size={64} />
      <Tag x={1000} y={335} t={k(0, 0.78)} size={46} color={C.muted}>24 orders for the women</Tag>
      <Tag x={1000} y={420} t={k(1, 0.55)} out={k(2, 0)} size={48} color={RED}>chairs 2 and 8 touch Ava</Tag>
      <Tag x={1000} y={420} t={k(2, 0.1)} size={48}>Adam 4 → Dan 2 → Carl 8 → Ben 6</Tag>
      <Tag x={1000} y={500} t={k(3, 0.1)} size={48}>Adam 6 → Ben 8 → Carl 2 → Dan 4</Tag>
      <TS x={1000} y={600} steps={[[k(4, 0.1), T`2\times24\times2`], [k(4, 0.75), T`2\times24\times2=96`]]} size={76} color={OK} />
      <Tag x={1000} y={730} t={k(4, 0.1)} size={46} color={C.muted}>2 ways for the men</Tag>
      <Chime at={chime} />
    </>
  );
};

// recap ---------------------------------------------------------------------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, string, string][] = [
    ['1', 'Seat the women first', T`2\times120`],
    ['2', 'Adam-chair cases', T`5+4+4`],
    ['3', 'Spin check', T`13=3+5+5`],
  ];
  return (
    <>
      <Fig cx={420} sc={0.8} people={womenAt()} marks={[]} op={0.9} />
      <Tag x={1230} y={170} t={k(0, 0.05)} size={52} color={WOM} center>Seat one group first.</Tag>
      <Tag x={1230} y={240} t={k(0, 0.25)} size={52} color={MEN} center>Then count the other group's chairs</Tag>
      <Tag x={1230} y={310} t={k(0, 0.4)} size={52} color={MEN} center>with careful cases.</Tag>
      {rows.map(([n, lab, tex], i) => {
        const p = ease(f, k(0, 0.55 + i * 0.12), 12);
        return (
          <div key={n} style={{ position: 'absolute', left: 1000, top: 440 + i * 120, width: 840, height: 100, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 22 }}>
            <div style={{ width: 56, height: 56, borderRadius: 28, background: WOM, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            <div style={{ fontSize: 44, fontWeight: 800, flex: 1 }}>{lab}</div>
            <Tex tex={tex} size={52} />
          </div>
        );
      })}
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  women: Women,
  'men-rule': MenRule,
  'case-across': CaseAcross,
  'case-side': CaseSide,
  'sol1-total': Sol1Total,
  spin: Spin,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big round table, women purple, men green, red X on touching couples. No answer.
export const Thumb: React.FC = () => {
  const R = 235;
  const pos = (k: number): [number, number] => {
    const a = ((-90 + 36 * (k - 1)) * Math.PI) / 180;
    return [330 + R * Math.cos(a), 330 + R * Math.sin(a)];
  };
  const gap = (a: number, b: number): [number, number] => {
    const [x1, y1] = pos(a);
    const [x2, y2] = pos(b);
    const mx = (x1 + x2) / 2 - 330;
    const my = (y1 + y2) / 2 - 330;
    const L = Math.hypot(mx, my);
    return [330 + (mx / L) * R, 330 + (my / L) * R];
  };
  const bad: [number, number][] = [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spouses', "Can't", <span key="t" style={{ color: RED }}>Touch?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660">
        <circle cx={330} cy={330} r={170} fill="#eceff6" />
        {range(10).map((j) => {
          const k = j + 1;
          const [x, y] = pos(k);
          const w = k % 2 === 1;
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={50} fill={w ? WOM : MEN} stroke="#fff" strokeWidth={4} />
              <text x={x} y={y + 19} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{LET[Math.floor((k - 1) / 2)]}</text>
            </g>
          );
        })}
        {bad.map(([a, b], i) => {
          const [x, y] = gap(a, b);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={34} fill="#fff" stroke={RED} strokeWidth={8} />
              <path d={`M ${x - 18} ${y - 18} L ${x + 18} ${y + 18} M ${x + 18} ${y - 18} L ${x - 18} ${y + 18}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
