import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Arrow, Die, G, Sv, W, endV } from './kit';
import { Badge, Card, Chime, ERR, Eq, Fade, MarkIcon, OK, SLUG, Say, Strike, Tag, TICK } from './parts';

export { SLUG };

const GRN = C.primary; // match / stop
const PUR = C.violet; // still to come
const AMB = '#f59e0b'; // first roll
const INK2 = '#6b7280';
const GREY = '#dfe3ea';
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const pulse = (f: number, t: number, hold = 30) => ease(f, t, 8) * (1 - ease(f, t + hold, 12));
const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

// ---------- dice ----------
/** A die centred at (cx, cy): fades in at a, out at b; optional ring that grows in at ringAt. */
const D: React.FC<{ cx: number; cy: number; s?: number; v: number; a?: number; b?: number; ring?: string; ringAt?: number; rot?: number; fill?: string; dim?: number }> = ({ cx, cy, s = 100, v, a = -1, b, ring, ringAt, rot = 0, fill, dim = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b) * (1 - 0.6 * dim);
  if (o < 0.01) return null;
  const r = ring && ringAt !== undefined ? ease(f, ringAt, 10) : 0;
  return (
    <g opacity={o}>
      <Die x={cx - s / 2} y={cy - s / 2} s={s} v={v} rot={rot} fill={fill} />
      {r > 0.01 && <rect x={cx - s / 2 - 8} y={cy - s / 2 - 8} width={s + 16} height={s + 16} rx={s * 0.2 + 6} fill="none" stroke={ring} strokeWidth={Math.max(8, s * 0.07)} opacity={r} />}
    </g>
  );
};

/** A die that tumbles through faces until `land`, then shows `v`. */
const RollDie: React.FC<{ cx: number; cy: number; s?: number; v: number; a: number; land: number; b?: number; ring?: string; ringAt?: number }> = ({ cx, cy, s = 120, v, a, land, b, ring, ringAt }) => {
  const f = useCurrentFrame();
  const rolling = f < land;
  const face = rolling ? ((Math.floor(f / 3) * 5 + 2) % 6) + 1 : v;
  const k = ease(f, a, 10);
  const lift = rolling ? (1 - ease(f, a, Math.max(12, land - a))) * 90 : 0;
  const rot = rolling ? Math.sin(f / 2.2) * 14 : 0;
  return <D cx={cx} cy={cy - lift} s={s * (0.8 + 0.2 * k)} v={face} a={a} b={b} rot={rot} ring={ring} ringAt={ringAt} />;
};

const Blank: React.FC<{ cx: number; cy: number; s?: number; a?: number; b?: number; color?: string; ring?: string; ticks?: boolean }> = ({ cx, cy, s = 100, a = -1, b, color = '#c4cad6', ring, ticks }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  return (
    <g opacity={o}>
      <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill="#fff" stroke={ring ?? color} strokeWidth={ring ? 8 : 4} strokeDasharray={ring ? undefined : '10 8'} />
      {ticks && <path d={`M${cx - s * 0.22} ${cy + 4} L${cx - s * 0.06} ${cy + s * 0.2} L${cx + s * 0.24} ${cy - s * 0.2}`} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

/** Tile: purple square with a small die face (or a letter). */
const Tile: React.FC<{ s?: number; face?: number; letter?: string; color?: string; glow?: number }> = ({ s = 90, face, letter, color = PUR, glow = 0 }) => (
  <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ flex: '0 0 auto', overflow: 'visible' }}>
    {glow > 0 && <rect x={-6} y={-6} width={s + 12} height={s + 12} rx={s * 0.24} fill="none" stroke={AMB} strokeWidth={8} opacity={glow} />}
    <rect x={0} y={0} width={s} height={s} rx={s * 0.2} fill={color} />
    {face !== undefined && <Die x={s * 0.17} y={s * 0.17} s={s * 0.66} v={face} />}
    {letter && (
      <text x={s / 2} y={s * 0.72} textAnchor="middle" fontSize={s * 0.62} fontWeight={900} fill="#fff">
        {letter}
      </text>
    )}
  </svg>
);
const TileAt: React.FC<{ x: number; y: number; s?: number; face?: number; letter?: string; color?: string; a: number; b?: number; glow?: number }> = ({ x, y, s = 110, a, b, ...rest }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>
      <Tile s={s} {...rest} />
    </div>
  );
};

// ---------- first-roll box ----------
const FirstBox: React.FC<{ a: number; b?: number; children?: React.ReactNode; puls?: number; label?: string }> = ({ a, b, children, puls = 0, label = 'first roll' }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.01) return null;
  const p = puls > 0 ? pulse(f, puls, 40) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 1665, top: 95, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `7px dashed ${AMB}`, background: `rgba(245,158,11,${0.08 + 0.2 * p})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, color: AMB, transform: `scale(${1 + 0.12 * p})` }}>
        {children}
      </div>
      <div style={{ position: 'absolute', left: 1590, top: 252, width: 300, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, color: AMB }}>{label}</div>
    </div>
  );
};

// ---------- spinner ----------
const SLICES = [2, 5, 8, 9];
const Spinner: React.FC<{ cx: number; cy: number; r: number; needle?: number }> = ({ cx, cy, r, needle }) => {
  const cols = ['#e9ecf4', '#dde1ec', '#e9ecf4', '#dde1ec'];
  return (
    <g>
      {SLICES.map((n, i) => {
        const a0 = ((-90 + 90 * i) * Math.PI) / 180;
        const a1 = ((-90 + 90 * (i + 1)) * Math.PI) / 180;
        const am = (a0 + a1) / 2;
        return (
          <g key={n}>
            <path d={`M${cx} ${cy} L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`} fill={cols[i]} stroke="#fff" strokeWidth={6} />
            <text x={cx + r * 0.6 * Math.cos(am)} y={cy + r * 0.6 * Math.sin(am) + r * 0.13} textAnchor="middle" fontSize={r * 0.36} fontWeight={900} fill={C.ink}>
              {n}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke="#c4cad6" strokeWidth={5} />
      {needle !== undefined && (
        <g transform={`rotate(${needle} ${cx} ${cy})`}>
          <path d={`M${cx - 12} ${cy} L${cx} ${cy - r * 0.9} L${cx + 12} ${cy} Z`} fill={C.ink} />
        </g>
      )}
      <circle cx={cx} cy={cy} r={16} fill={C.ink} />
    </g>
  );
};

// ---------- question card ----------
const Hl: React.FC<{ on?: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = on === undefined ? 0 : ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: (number | undefined)[]; start?: number }> = ({ x, y, w, size, marks = [], start = -10 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.35, padding: '20px 34px' }}>
    A fair six-sided die is rolled again and again until some roll shows{' '}
    <Hl on={marks[0]} color={C.primarySoft}>
      the same number as the roll just before it.
    </Hl>{' '}
    What is the{' '}
    <Hl on={marks[1]} color={C.violetSoft}>
      expected sum of all the rolls,
    </Hl>{' '}
    <Hl on={marks[2]} color="rgba(245,158,11,0.22)">
      including the last one?
    </Hl>
  </Card>
);
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.35, padding: '20px 34px' }}>
    A spinner has four equal slices, numbered 2, 5, 8 and 9. Spin until a spin shows the same number as the spin just before it. What is the expected sum of all the spins, including the last one?
  </Card>
);

const CH: React.ReactNode[] = ['7', '21', <Tex key="c" tex="\dfrac{49}{2}" size={64} />, '28', '42'];
const Choices: React.FC<{ x: number; y: number; size?: number; start?: number; pu?: (i: number) => number }> = ({ x, y, size = 64, start = -5, pu }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const p = pu ? pulse(f, pu(i), 36) : 0;
        return (
          <div key={i} style={{ minWidth: 190, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 20, padding: '10px 22px', fontSize: size, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: p > 0.02 ? `5px solid rgba(51,51,51,${p * 0.8})` : '5px solid transparent', transform: `scale(${1 + 0.07 * p})` }}>
            <span style={{ opacity: 0.55, fontSize: size * 0.6, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ================= intro =================
const Intro: SceneComponent = ({ scene }) => {
  const tTemp = W(scene, 0, 'twenty-one');
  const tWrong = W(scene, 0, 'wrong');
  const tMatch = W(scene, 1, 'in a row match');
  const tAvg = W(scene, 1, 'average total');
  const xs = [510, 810, 1110, 1410];
  return (
    <Bg>
      <Sv>
        {[4, 6, 1, 1].map((v, i) => (
          <D key={i} cx={xs[i]} cy={430} s={220} v={v} ring={GRN} ringAt={i >= 2 ? tMatch : undefined} />
        ))}
      </Sv>
      <Tag x={960} y={120} start={tTemp - 6} color={ERR} size={72} center>
        21?
      </Tag>
      <Strike x={850} y={173} w={220} start={tWrong} color={C.ink} />
      <Tag x={1260} y={590} start={tMatch + 6} color={GRN} size={56} center>
        stop
      </Tag>
      <Say x={960} y={730} start={tAvg} size={64} color={INK2} center>
        average total = ?
      </Say>
    </Bg>
  );
};

// ================= question =================
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [at(scene, 1, 0.45), at(scene, 2, 0.3), at(scene, 2, 0.75)];
  const landA = at(scene, 0, 0.6);
  const t1 = at(scene, 1, 0.1);
  const tm = W(scene, 1, 'same number');
  void f;
  return (
    <Bg>
      <QCard x={110} y={130} w={1700} size={50} marks={marks} />
      <Sv>
        <RollDie cx={300} cy={540} s={130} v={3} a={0} land={landA} b={t1} />
        <D cx={300} cy={540} s={130} v={3} a={t1 + 5} />
        <D cx={450} cy={540} s={130} v={3} a={tm} ring={GRN} ringAt={tm + 6} />
      </Sv>
      <Choices x={140} y={660} size={64} start={at(scene, 3, 0.02)} pu={(i) => [W(scene, 3, 'seven'), W(scene, 3, 'twenty-one'), W(scene, 3, 'forty-nine'), W(scene, 3, 'twenty-eight'), W(scene, 3, 'forty-two')][i]} />
    </Bg>
  );
};

// ================= asked =================
const Asked: SceneComponent = ({ scene }) => {
  const x1 = (i: number) => 420 + 130 * i;
  const t1 = W(scene, 1, 'then another three');
  const t1b = W(scene, 1, 'total of six');
  const t2 = W(scene, 2, 'two fives');
  const t2n = W(scene, 2, 'not in a row');
  const t2b = W(scene, 2, 'second two');
  const t2c = W(scene, 2, 'total of fifteen');
  const g1 = [3, 3];
  const g2 = [5, 1, 5, 2, 2];
  return (
    <Bg>
      <Say x={960} y={130} start={at(scene, 0, 0.1)} size={56} color={INK2} center>
        expected sum = average total over many games
      </Say>
      <Sv>
        {g1.map((v, i) => (
          <D key={i} cx={x1(i)} cy={340} s={100} v={v} a={t1 - 6 + i * 14} ring={GRN} ringAt={t1b} />
        ))}
        {g2.map((v, i) => (
          <D key={i} cx={x1(i)} cy={640} s={100} v={v} a={t2 - 6 + i * 12} ring={GRN} ringAt={i >= 3 ? t2b : undefined} />
        ))}
        <G a={t2n}>
          <path d={`M${x1(0)} ${570} Q${x1(1)} ${490} ${x1(2)} ${570}`} fill="none" stroke={INK2} strokeWidth={6} strokeDasharray="3 12" strokeLinecap="round" />
        </G>
      </Sv>
      <Eq x={720} y={300} start={t1b} tex="3 + 3 = 6" size={64} />
      <Tag x={x1(1)} y={440} start={t2n} color={INK2} size={44} center>
        not in a row
      </Tag>
      <Eq x={1020} y={600} start={t2c - 20} tex="5 + 1 + 5 + 2 + 2 = 15" size={60} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={110} y={130} w={1700} size={48} />
    <Choices x={140} y={395} size={64} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1540px 680px' }}>
      <Countdown scene={scene} seconds={5} x={1540} y={680} tick={TICK} />
    </div>
  </Bg>
);

// ================= fan (shared) =================
/** Fan of six branches from a die at (sx, sy) to six next-roll dice. */
const Fan: React.FC<{ sx: number; sy: number; x: number; y0: number; dy: number; s: number; a: number; b?: number; stopAt?: number; goAt?: number; tint?: number }> = ({ sx, sy, x, y0, dy, s, a, b, stopAt, goAt }) => {
  const f = useCurrentFrame();
  return (
    <G a={a} b={b}>
      {range(6).map((k) => {
        const cy = y0 + dy * k;
        const stop = k === 3 && stopAt !== undefined ? ease(f, stopAt, 10) : 0;
        const go = k !== 3 && goAt !== undefined ? ease(f, goAt, 10) : 0;
        return (
          <g key={k}>
            <line x1={sx} y1={sy} x2={x - s / 2 - 6} y2={cy} stroke={stop > 0.02 ? GRN : '#b7bfce'} strokeWidth={stop > 0.02 ? 9 : 5} />
            <Die x={x - s / 2} y={cy - s / 2} s={s} v={k + 1} />
            {stop > 0.02 && <rect x={x - s / 2 - 7} y={cy - s / 2 - 7} width={s + 14} height={s + 14} rx={s * 0.2 + 5} fill="none" stroke={GRN} strokeWidth={9} opacity={stop} />}
            {go > 0.02 && <Arrow x1={x + s / 2 + 14} y1={cy} x2={x + s / 2 + 70} y2={cy} color={PUR} o={go} w={8} />}
          </g>
        );
      })}
    </G>
  );
};

// ================= sol1-games =================
const SolGames: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const tFly = L(1, 0.2);
  const k = ease(f, tFly, 26);
  const fx = 325 + (1740 - 325) * k, fy = 480 + (170 - 480) * k - Math.sin(k * Math.PI) * 90;
  const tFan = W(scene, 2, 'six typical games');
  const tl = [W(scene, 3, 'one,'), W(scene, 3, 'two,'), W(scene, 3, 'three,'), W(scene, 3, 'four,'), W(scene, 3, 'five and'), W(scene, 3, 'six.')];
  const tStop = W(scene, 4, 'four is over');
  const tGo = W(scene, 4, 'other five');
  const dieY = (j: number) => 180 + 120 * j;
  return (
    <Bg>
      <Sv>
        <Fan sx={325} sy={480} x={760} y0={180} dy={120} s={95} a={tFan - 6} stopAt={tStop} goAt={tGo} />
        {/* an empty slot before the first die, and the die that just rolled */}
        <G a={-1}>
          <rect x={40} y={425} width={110} height={110} rx={22} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" />
        </G>
        <RollDie cx={260} cy={480} s={130} v={4} a={0} land={at(scene, 0, 0.55)} />
        {/* the flying copy */}
        {f >= tFly && k < 1 && <Die x={fx - 65} y={fy - 65} s={130} v={4} o={1 - ease(f, tFly + 14, 12)} rot={k * 20} />}
        {range(6).map((j) => {
          const p = pulse(f, tl[j], 22);
          return p > 0.02 ? <rect key={j} x={760 - 47 - 8} y={dieY(j) - 47 - 8} width={110} height={110} rx={26} fill="none" stroke={PUR} strokeWidth={9} opacity={p} /> : null;
        })}
      </Sv>
      <Say x={30} y={555} start={at(scene, 0, 0.7)} end={tFly} size={40} color={INK2}>
        nothing to match
      </Say>
      <Say x={260} y={565} start={tFly + 10} size={40} color={INK2} center>
        just rolled
      </Say>
      <FirstBox a={tFly + 24}>?</FirstBox>
      <Say x={1000} y={130} start={tFan} size={52} color={INK2}>
        6 typical games
      </Say>
      <div style={{ position: 'absolute', left: 900, top: 330, opacity: ease(f, tl[0] - 4, 10) }}>
        <EqSum tl={tl} />
      </div>
      <Tag x={870} y={505} start={tStop} color={GRN} size={48}>
        stop
      </Tag>
      <Tag x={900} y={680} start={tGo} color={PUR} size={48}>
        goes on
      </Tag>
    </Bg>
  );
};
const EqSum: React.FC<{ tl: number[] }> = ({ tl }) => {
  const f = useCurrentFrame();
  const parts = ['1', '+2', '+3', '+4', '+5', '+6'];
  const all = '1+2+3+4+5+6=21\\text{ points}';
  return (
    <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
      <div style={{ visibility: 'hidden' }}>
        <Tex tex={all} size={52} />
      </div>
      {[...parts, '=21\\text{ points}'].map((p, i) => {
        const v = ease(f, i < 6 ? tl[i] : tl[5] + 28, 8);
        const tex = [...parts, '=21\\text{ points}'].map((q, j) => (j === i ? q : `\\phantom{${q}}`)).join('');
        return v > 0.01 ? (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: v }}>
            <Tex tex={tex} size={52} color={i === 6 ? PUR : C.ink} />
          </div>
        ) : null;
      })}
    </div>
  );
};

// ================= sol1-same =================
const FACES = [1, 2, 3, 4, 5, 6];
const SHADES = ['#9b87ff', '#7b61ff', '#b3a5ff', '#6a4fe8', '#8d77ff', '#5a3fd6'];
const T: React.FC<{ n: number; same: number; s?: number; glow?: number; face?: number }> = ({ n, same, s = 84, glow = 0, face }) => <Tile s={s} face={face ?? n} color={same > 0.5 ? PUR : SHADES[n - 1]} glow={glow} />;
const Op: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 64, fontWeight: 700, margin: '0 4px' }}>{children}</span>;

const SolSame: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t1 = L(1);
  const t2 = L(2);
  const t3 = L(3);
  const t3a = W(scene, 3, 'Seven of them');
  const t4 = L(4);
  const tEq = W(scene, 4, 'all six averages');
  const same = ease(f, tEq, 18);
  const flip = f < t4 + 20 ? 4 : f < t4 + 55 ? 1 : f < t4 + 90 ? 6 : 2;
  const fanA = ease(f, L(0, 0.05), 10) * (1 - ease(f, t1 - 6, 10));
  const row = (nums: number[], lead: string, key: string, face4?: number) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 64, fontWeight: 700 }}>{lead}</span>
      <T n={4} same={same} face={face4} s={84} />
      <span style={{ fontSize: 64, fontWeight: 700 }}>= 21</span>
      {nums.map((n) => (
        <span key={`${key}${n}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Op>+</Op>
          <T n={n} same={same} />
        </span>
      ))}
    </div>
  );
  return (
    <Bg>
      {/* L0: the purple arrows get "+ ?" */}
      <div style={{ position: 'absolute', inset: 0, opacity: fanA }}>
        <Sv>
          {range(6).map((j) => (
            <g key={j}>
              <Die x={420} y={170 + 100 * j} s={80} v={j + 1} ring={j === 3 ? GRN : undefined} />
              {j !== 3 && <Arrow x1={520} y1={210 + 100 * j} x2={600} y2={210 + 100 * j} color={PUR} w={7} />}
            </g>
          ))}
        </Sv>
        {[0, 1, 2, 4, 5].map((j) => (
          <Say key={j} x={620} y={168 + 100 * j} start={L(0, 0.35 + 0.08 * j)} size={56} color={PUR}>
            + ?
          </Say>
        ))}
        <Tag x={540} y={478} start={L(0, 0.3)} color={GRN} size={44}>
          stop
        </Tag>
      </div>
      {/* L1: six tiles */}
      {FACES.map((n, j) => (
        <TileAt key={n} x={400 + 160 * j} y={190} s={110} face={n} color={same > 0.5 ? PUR : SHADES[j]} a={t1 + 6 * j} />
      ))}
      <Say x={960} y={275} start={t1 + 30} size={44} color={INK2} center>
        tile = average total still to come after that number
      </Say>
      {/* rows */}
      <Fade a={t2}>
        <div style={{ position: 'absolute', left: 150, top: 370 }}>{row([1, 2, 3, 5, 6], '6 ×', 'a')}</div>
        <Sv>
          {range(6).map((j) => (
            <Die key={j} x={190 + 100 * j} y={475} s={64} v={j + 1} ring={j === 3 ? GRN : undefined} />
          ))}
        </Sv>
        <Say x={830} y={480} start={t2 + 40} size={44} color={INK2}>
          4 stops, so no
        </Say>
        <div style={{ position: 'absolute', left: 1120, top: 468, opacity: ease(f, t2 + 40, 10) }}>
          <Tile s={64} face={4} color={PUR} />
        </div>
        <Say x={1200} y={480} start={t2 + 40} size={44} color={INK2}>
          on the right
        </Say>
      </Fade>
      <Fade a={t3}>
        <div style={{ position: 'absolute', left: 150, top: 590 }}>
          {row([1, 2, 3, 4, 5, 6], '7 ×', 'b', f < t4 + 20 ? undefined : flip)}
        </div>
        {f >= t3a && f < t3a + 40 && <div style={{ position: 'absolute', left: 130, top: 575, width: 1500, height: 110, border: `5px solid ${AMB}`, borderRadius: 30, opacity: pulse(f, t3a, 22) }} />}
      </Fade>
      <Say x={960} y={740} start={tEq} size={64} color={PUR} center>
        all equal
      </Say>
      <FirstBox a={-1}>?</FirstBox>
    </Bg>
  );
};

// ================= sol1-solve =================
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const tT = W(scene, 0, 'Let T be');
  const t1 = L(1);
  const tw = W(scene, 1, 'twenty-one');
  const tf = W(scene, 1, 'five T');
  const t2 = L(2);
  const t3 = L(3);
  const tBox = W(scene, 3, 'The first roll');
  const k = ease(f, tT, 14);
  return (
    <Bg>
      <div style={{ opacity: 1 - ease(f, t1 - 8, 10) }}>
        {FACES.map((n, j) => (
          <div key={n} style={{ position: 'absolute', left: 400 + 160 * j - 55, top: 140 }}>
            <Tile s={110} face={k < 0.5 ? n : undefined} letter={k < 0.5 ? undefined : 'T'} />
          </div>
        ))}
        <Say x={960} y={290} start={tT + 6} size={52} color={PUR} center>
          T = average total still to come after any roll
        </Say>
      </div>
      {/* small fan on the left */}
      <Sv>
        <Fan sx={190} sy={450} x={330} y0={210} dy={90} s={64} a={t1 - 4} goAt={t1 + 10} />
      </Sv>
      <Eq x={700} y={250} start={t1 + 4} tex="6T = 21 + 5T" size={104} />
      <Tag x={715} y={420} start={tw} color={INK2} size={46}>
        21 = the six next rolls
      </Tag>
      <Tag x={715} y={510} start={tf} color={PUR} size={46}>
        5T = the five that go on
      </Tag>
      <Eq x={700} y={600} start={t2 + 6} tex="6T - 5T = 21" size={76} />
      <EqRev2 x={700} y={720} start={W(scene, 2, 'T is twenty-one')} />
      <Tag x={1400} y={725} start={t3 + 6} color={ERR} size={60}>
        21?
      </Tag>
      <FirstBox a={-1} puls={tBox}>
        ?
      </FirstBox>
    </Bg>
  );
};
const EqRev2: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Eq x={x} y={y} start={start} tex="T = 21\text{ points}" size={76} color={PUR} />;

// ================= sol1-answer =================
const Frac: React.FC<{ big: string; sub: string; color: string; a: number; size?: number }> = ({ big, sub, color, a, size = 100 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={big} size={size} color={color} />
      <div style={{ fontSize: 44, fontWeight: 800, color, marginTop: 6 }}>{sub}</div>
    </div>
  );
};
/** 21 + 3.5 = result as ONE Tex (one baseline); labels sit under the numbers. */
const SumRow: React.FC<{ x: number; y: number; size: number; t: number; result?: string; ly?: number }> = ({ x, y, size, t, result = '= 24.5', ly }) => {
  const f = useCurrentFrame();
  const sz = size;
  const u = sz * 0.5; // digit width
  const w21 = 2 * u, wp = sz * 1.1, w35 = 3 * u * 0.8;
  const part = (tex: string, a: number) => (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, a, 12) }}>
      <Tex tex={tex} size={sz} />
    </div>
  );
  const ph = (s: string) => `\\phantom{${s}}`;
  const full = `\\textcolor{${PUR}}{21}+\\textcolor{${AMB}}{3.5}${result}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      <div style={{ visibility: 'hidden' }}>
        <Tex tex={full} size={sz} />
      </div>
      {part(`\\textcolor{${PUR}}{21}${ph('+3.5' + result)}`, t)}
      {part(`${ph('21')}+${ph('3.5' + result)}`, t + 6)}
      {part(`${ph('21+')}\\textcolor{${AMB}}{3.5}${ph(result)}`, t + 12)}
      {part(`${ph('21+3.5')}${result}`, t + 30)}
      <Say x={w21 / 2} y={ly ?? sz * 1.25} start={t} size={40} color={PUR} center>
        still to come
      </Say>
      <Say x={w21 + wp + w35 / 2 + sz * 0.75} y={ly ?? sz * 1.25} start={t + 12} size={40} color={AMB} center>
        first roll
      </Say>
    </div>
  );
};
const SolAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t0 = L(0);
  const t0b = W(scene, 0, 'three and a half');
  const t1 = L(1);
  const t2 = W(scene, 2, 'forty-nine');
  return (
    <Bg>
      <Eq x={150} y={170} start={t0} tex="\dfrac{1+2+3+4+5+6}{6} = \dfrac{21}{6} = \textcolor{#f59e0b}{3.5}" size={80} />
      <Sv>
        <G a={t0b}>
          <Arrow x1={1580} y1={250} x2={1655} y2={210} color={AMB} w={8} />
        </G>
      </Sv>
      <FirstBox a={-1}><Show a={t0b}>3.5</Show></FirstBox>
      <SumRow x={300} y={400} size={100} t={t1} />
      <Eq x={300} y={640} start={t2 - 24} tex="24.5 = \dfrac{49}{2}" size={92} />
      <Badge x={1500} y={760} start={endV(scene, 2, -14)} text="Answer C" />
      <Chime at={endV(scene, 2, -4)} volume={0.3} />
    </Bg>
  );
};
const Show: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 10) }}>{children}</span>;
};
const Fade2: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, a, 10) }}>{children}</div>;
};

// ================= sol2-rolls =================
const SolRolls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5);
  const tFrac = W(scene, 1, 'one over six');
  const tW1 = W(scene, 3, 'one roll for sure');
  const tW2 = W(scene, 3, 'Five times');
  const tMean = W(scene, 4, 'That means');
  const tSeven = W(scene, 5, 'seven rolls');
  const faces = [0, 1, 2, 3, 4, 5];
  const r1 = Math.max(0, 1 - ease(f, t3 - 6, 10)) * ease(f, t1, 10);
  return (
    <Bg>
      {/* L0 */}
      <Sv>
        {range(4).map((j) => (
          <Blank key={j} cx={500 + 160 * j} cy={470} s={110} a={L(0, 0.15 + 0.1 * j)} b={t1 - 4} ticks />
        ))}
      </Sv>
      <Say x={960} y={250} start={L(0, 0.05)} end={t1 - 4} size={72} color={PUR} center>
        count ROLLS
      </Say>
      <Say x={1200} y={540} start={L(0, 0.5)} end={t1 - 4} size={56} color={INK2}>
        one tick per roll
      </Say>
      {/* L1 */}
      <div style={{ position: 'absolute', inset: 0, opacity: r1 }}>
        <Sv>
          <Die x={235} y={335} s={130} v={4} />
          {faces.map((j) => (
            <Die key={j} x={655 + 110 * j} y={355} s={90} v={j + 1} ring={j === 3 ? GRN : undefined} />
          ))}
        </Sv>
        <Say x={300} y={485} start={t1 + 6} size={40} color={INK2} center>
          just rolled
        </Say>
        <div style={{ position: 'absolute', left: 1030 + 45, top: 490, transform: 'translateX(-50%)', opacity: ease(f, tFrac, 10) }}>
          <Tex tex="\dfrac{1}{6}" size={72} color={GRN} />
          <span style={{ fontSize: 44, fontWeight: 800, color: GRN, marginLeft: 14 }}>match</span>
        </div>
        <div style={{ position: 'absolute', left: 1530, top: 330, transform: 'translateX(-50%)', opacity: ease(f, tFrac + 40, 10), whiteSpace: 'nowrap' }}>
          <Tex tex="\dfrac{5}{6}" size={72} color={PUR} />
          <span style={{ fontSize: 44, fontWeight: 800, color: PUR, marginLeft: 14 }}>no match</span>
        </div>
      </div>
      {/* L2 */}
      <Eq x={960} y={110} start={t2 + 4} tex="W = \text{average rolls still to come}" size={64} color={PUR} center />
      {/* L3 */}
      <Card x={160} y={290} w={760} start={tW1} end={t4 - 6} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>1 roll for sure</div>
      </Card>
      <Card x={1000} y={290} w={760} start={tW2} end={t4 - 6} color={PUR} style={{ textAlign: 'center', height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex="\dfrac{5}{6}\text{ of the time: } W\text{ more}" size={56} />
      </Card>
      {/* L4 */}
      <div style={{ opacity: 1 - ease(f, t5 - 6, 10) }}>
        <Eq x={500} y={230} start={t4 + 4} tex="W = 1 + \dfrac{5}{6}\,W" size={64} />
        <Eq x={500} y={415} start={tMean - 20} tex="W - \dfrac{5}{6}\,W = 1" size={64} />
        <Eq x={500} y={600} start={tMean} tex="\dfrac{1}{6}\,W = 1" size={64} />
      </div>
      {/* L5 */}
      <Eq x={300} y={230} start={t5 + 4} tex="W = 6\text{ rolls}" size={76} color={PUR} />
      <Eq x={300} y={350} start={tSeven - 10} tex="1 + 6 = 7\text{ rolls}" size={76} />
      <Sv>
        {range(7).map((j) => (
          <Blank key={j} cx={240 + 130 * j} cy={620} s={100} a={tSeven} color={j === 0 ? AMB : '#c4cad6'} ring={j === 0 ? AMB : undefined} />
        ))}
      </Sv>
      <Say x={240} y={690} start={tSeven + 10} size={40} color={AMB} center>
        first roll
      </Say>
      <Tag x={1250} y={590} start={tSeven + 14} color={INK2} size={44}>
        on average
      </Tag>
    </Bg>
  );
};

// ================= sol2-sum =================
const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t1 = L(1), t2 = L(2), t3 = L(3);
  const tLast = W(scene, 1, 'after it lands');
  const xs = [400, 640, 880, 1120];
  const vs = [4, 6, 1, 1];
  const landT = vs.map((_, i) => t1 + 4 + i * 44);
  const tAir = L(0, 0.3);
  return (
    <Bg>
      <Sv>
        <RollDie cx={960} cy={270} s={150} v={2} a={0} land={9999} b={t1 - 4} />
      </Sv>
      <Say x={960} y={410} start={tAir} end={t1 - 4} size={64} color={AMB} center>
        fair: 3.5 on average
      </Say>
      <Sv>
        {vs.map((v, i) => (
          <RollDie key={i} cx={xs[i]} cy={270} s={150} v={v} a={landT[i] - 20} land={landT[i]} />
        ))}
      </Sv>
      <Tag x={xs[3]} y={360} start={tLast + 4} color={GRN} size={48} center>
        last roll
      </Tag>
      <Eq x={960} y={455} start={t2 + 30} tex="7 \times 3.5 = 24.5 = \dfrac{49}{2}" size={84} center />
      <MarkIcon ok x={1590} y={535} start={endV(scene, 2, -10)} size={80} />
      <Chime at={endV(scene, 2, -4)} volume={0.3} />
      <Tag x={960} y={700} start={t3 + 8} color={PUR} size={46} center>
        Use it when the average number of rolls is quick to find
      </Tag>
    </Bg>
  );
};

// ================= traps =================
const TrapCard: React.FC<{ x: number; y: number; a: number; letter: string; value: string; children?: React.ReactNode }> = ({ x, y, a, letter, value, children }) => (
  <Card x={x} y={y} w={820} start={a} color={ERR} style={{ height: 320, padding: 0 }}>
    <div style={{ position: 'absolute', left: 24, top: 18, background: ERR, color: '#fff', borderRadius: 22, padding: '4px 26px', fontSize: 60, fontWeight: 900 }}>
      <span style={{ opacity: 0.8, fontSize: 46, marginRight: 12 }}>{letter}</span>
      {value}
    </div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const tB = W(scene, 1, 'it still adds');
  const pxA = 110, pyA = 130, pxB = 990, pyB = 130, pxD = 110, pyD = 480, pxE = 990, pyE = 480;
  return (
    <Bg>
      <TrapCard x={pxA} y={pyA} a={L(0)} letter="A" value="7" />
      <TrapCard x={pxB} y={pyB} a={L(1)} letter="B" value="21" />
      <TrapCard x={pxD} y={pyD} a={L(2)} letter="D" value="28" />
      <TrapCard x={pxE} y={pyE} a={L(3)} letter="E" value="42" />
      <Sv>
        {range(7).map((j) => (
          <Blank key={j} cx={pxA + 90 + 100 * j} cy={pyA + 170} s={78} a={L(0, 0.2 + 0.05 * j)} />
        ))}
        {/* B: amber first die crossed out, then back */}
        <G a={L(1, 0.2)}>
          <Die x={pxB + 40} y={pyB + 150} s={96} v={3} fill="#fff" ring={AMB} />
        </G>
        {range(7).map((j) => (
          <D key={j} cx={pxE + 70 + 80 * j} cy={pyE + 160} s={64} v={6} a={L(3, 0.1 + 0.04 * j)} />
        ))}
        {range(8).map((j) => (
          <Blank key={j} cx={pxD + 60 + 90 * j} cy={pyD + 160} s={68} a={L(2, 0.05 + 0.04 * j)} color={j === 7 ? ERR : '#c4cad6'} ring={j === 7 ? ERR : undefined} />
        ))}
      </Sv>
      <Say x={pxA + 40} y={pyA + 240} start={L(0, 0.55)} size={48} color={ERR}>
        7 rolls, not points
      </Say>
      <Strike x={pxB + 30} y={pyB + 198} w={116} start={L(1, 0.3)} />
      <Eq x={pxB + 190} y={pyB + 165} start={L(1, 0.35)} end={tB - 4} tex="21 + \;?" size={64} />
      <Eq x={pxB + 190} y={pyB + 165} start={tB} tex="21 + 3.5" size={64} color={PUR} />
      <Eq x={pxD + 40} y={pyD + 220} start={L(2, 0.5)} tex="8 \times 3.5 = 28" size={52} />
      <Say x={pxD + 440} y={pyD + 230} start={L(2, 0.65)} size={48} color={INK2}>
        vs
      </Say>
      <Eq x={pxD + 510} y={pyD + 220} start={L(2, 0.65)} tex="7 \times 3.5" size={52} />
      <Eq x={pxE + 40} y={pyE + 220} start={L(3, 0.45)} tex="7 \times 6 = 42" size={52} />
      <Say x={pxE + 400} y={pyE + 230} start={L(3, 0.6)} size={48} color={INK2}>
        vs
      </Say>
      <Eq x={pxE + 470} y={pyE + 220} start={L(3, 0.6)} tex="7 \times 3.5" size={52} />
    </Bg>
  );
};

// ================= variant =================
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t1 = L(1), t2 = L(2);
  const needle = 40 + ease(f, 10, 140) * 700;
  return (
    <Bg>
      <Sv>
        <Spinner cx={520} cy={470} r={280} needle={needle} />
        <rect x={1050} y={330} width={150} height={150} rx={30} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 9" opacity={ease(f, t1, 10)} />
        <rect x={1330} y={330} width={150} height={150} rx={30} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 9" opacity={ease(f, t1 + 12, 10)} />
      </Sv>
      <Say x={1125} y={500} start={t1} size={40} color={INK2} center>
        just before
      </Say>
      <Say x={1405} y={500} start={t1 + 12} size={40} color={INK2} center>
        now
      </Say>
      <Say x={1265} y={365} start={t1 + 20} size={90} color={C.ink} center>
        =
      </Say>
      <Tag x={1265} y={600} start={t1 + 30} color={GRN} size={52} center>
        stop
      </Tag>
      <Say x={1000} y={700} start={t2} size={54} color={PUR}>
        expected sum of all spins = ?
      </Say>
      <Say x={1000} y={160} start={L(0, 0.55)} size={50} color={INK2}>
        4 equal slices
      </Say>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Sv>
      <Spinner cx={430} cy={380} r={210} />
    </Sv>
    <VCard x={760} y={110} w={1060} size={44} />
    <div style={{ position: 'absolute', left: 1665, top: 400, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `7px dashed ${AMB}` }} />
    <div style={{ position: 'absolute', left: 1590, top: 560, width: 300, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, color: AMB }}>first spin</div>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1150px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1150} y={640} tick={TICK} />
    </div>
  </Bg>
);

// ================= variant-sol =================
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, k = 0.02) => at(scene, i, k);
  const t0 = L(0);
  const tSum = W(scene, 0, 'twenty-four in all');
  const t1 = L(1);
  const t2 = L(2);
  const t3 = W(scene, 3, 'which is six');
  const t4 = L(4);
  const tThirty = W(scene, 4, 'is thirty');
  const vals = [2, 5, 8, 9];
  const e4 = t4 - 8;
  return (
    <Bg>
      <div style={{ opacity: 1 - ease(f, e4, 10) }}>
        <TileAt x={260} y={430} s={120} letter={f >= t1 ? '5' : '?'} color={AMB} a={t0} />
        <Say x={260} y={510} start={t1} size={36} color={INK2} center>
          say it was a 5
        </Say>
        <Sv>
          <G a={t0 + 14}>
            {vals.map((v, j) => (
              <g key={v}>
                <line x1={325} y1={430} x2={655} y2={230 + 140 * j} stroke={j === 1 && f >= t1 ? GRN : '#b7bfce'} strokeWidth={j === 1 && f >= t1 ? 9 : 5} />
              </g>
            ))}
          </G>
        </Sv>
        {vals.map((v, j) => (
          <div key={v} style={{ position: 'absolute', left: 660, top: 230 + 140 * j - 50, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: '4px solid #c4cad6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, opacity: ease(f, t0 + 20 + 12 * j, 10) }}>
            {v}
          </div>
        ))}
        <Sv>
          {vals.map((v, j) => {
            const o = ease(f, t1 + 6, 10);
            return j === 1 ? <rect key={j} x={652} y={230 + 140 * j - 58} width={116} height={116} rx={26} fill="none" stroke={GRN} strokeWidth={9} opacity={o} /> : <Arrow key={j} x1={775} y1={230 + 140 * j} x2={845} y2={230 + 140 * j} color={PUR} o={o} w={8} />;
          })}
        </Sv>
        <Tag x={772} y={345} start={t1 + 6} color={GRN} size={34}>
          stop
        </Tag>
        <Eq x={900} y={150} start={tSum - 30} tex="2 + 5 + 8 + 9 = 24" size={68} />
        <Say x={900} y={270} start={t1} size={52} color={PUR}>
          1 stops, 3 go on
        </Say>
        <Eq x={900} y={340} start={W(scene, 1, 'So four T')} tex="4T = 24 + 3T" size={84} />
        <Eq x={900} y={460} start={t2} tex="T = 24" size={84} color={PUR} />
        <Eq x={900} y={580} start={t3 - 20} tex="\dfrac{24}{4} = 6" size={76} color={AMB} />
      </div>
      <Eq x={960} y={400} start={tThirty - 10} tex="24 + 6 = 30" size={130} center />
      <FirstBox a={t0} puls={t2 + 20} label="first spin">
        <Show a={t3}>6</Show>
      </FirstBox>
      <Chime at={endV(scene, 4, -4)} volume={0.3} />
    </Bg>
  );
};

// ================= recap =================
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.05), t1 = at(scene, 1, 0), t2 = at(scene, 2, 0);
  const o = 1 - ease(f, t2 - 6, 10);
  return (
    <Bg>
      <div style={{ opacity: o }}>
        <Sv>
          <Fan sx={190} sy={450} x={330} y0={210} dy={90} s={64} a={t0} goAt={t0 + 20} stopAt={t0 + 20} />
        </Sv>
        <Eq x={700} y={250} start={t0 + 8} tex="6T = 21 + 5T" size={110} />
        <SumRow x={640} y={500} size={96} t={t1} ly={190} result={'= \\dfrac{49}{2}'} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-games': SolGames,
  'sol1-same': SolSame,
  'sol1-solve': SolSolve,
  'sol1-answer': SolAnswer,
  'sol2-rolls': SolRolls,
  'sol2-sum': SolSum,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[
      <span key="a">Twins?</span>,
      <span key="b">
        Game <span style={{ color: C.red }}>Over</span>
      </span>,
    ]}
  >
    <svg viewBox="0 0 680 260" style={{ width: '100%', height: '100%' }}>
      {[4, 6, 1, 1].map((v, i) => (
        <Die key={i} x={14 + 155 * i} y={60} s={135} v={v} />
      ))}
      <rect x={14 + 310 - 12} y={48} width={155 + 135 + 24} height={159} rx={34} fill="none" stroke={C.primary} strokeWidth={12} />
    </svg>
  </ThumbFrame>
);
void pop;
