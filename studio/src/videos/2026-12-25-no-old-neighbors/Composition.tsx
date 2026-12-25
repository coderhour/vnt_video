import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-no-old-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const AMB = C.amber;
const GREY = '#b8bfd0';
const DARK = '#14352a';
const col = (k: number) => (k % 2 === 1 ? GRN : VIO);

// ---------- geometry ----------
const CX = 600;
const CY = 450;
const OFF6: [number, number][] = [[0, -270], [234, -135], [234, 135], [0, 270], [-234, 135], [-234, -135]];
const OFF5: [number, number][] = [[0, -270], [257, -83], [159, 218], [-159, 218], [-257, -83]];
/** chair i (clockwise from the top) of an n-chair table */
const cp = (i: number, n: 5 | 6 = 6, cx = CX, cy = CY, sc = 1): [number, number] => {
  const o = (n === 6 ? OFF6 : OFF5)[i];
  return [cx + o[0] * sc, cy + o[1] * sc];
};
const gapAt = (i: number, n: 5 | 6 = 6, cx = CX, cy = CY, sc = 1): [number, number] => {
  const a = cp(i, n, cx, cy, sc);
  const b = cp((i + 1) % n, n, cx, cy, sc);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
};
const WAIT = (k: number): [number, number] => [1060 + 150 * (k - 2), 430]; // friends 2..6
const WAITV = (k: number): [number, number] => [1060 + 150 * (k - 1), 430]; // friends 1..5

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Tx: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, s, e = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, opacity: ease(f, s, 8) * (1 - ease(f, e - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tt: React.FC<{ x: number; y: number; s: number; e?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, s, e = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, transform: `translateX(${center ? '-50%' : '0'})`, fontSize: size, fontWeight: weight, color, opacity: ease(f, s, 10) * (1 - ease(f, e - 7, 7)) }}>
      {children}
    </div>
  );
};

const Parts: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; end?: number }> = ({ x, y, parts, size = 56, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={c ?? C.ink} />
        </span>
      ))}
    </div>
  );
};

const Cd: React.FC<{ x: number; y: number; w: number; h: number; s?: number; e?: number; color?: string }> = ({ x, y, w, h, s = -10, e = INF, color = C.line }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s, 8) * (1 - ease(f, e - 7, 7)) }} />;
};

const Chip: React.FC<{ x: number; y: number; s: number; e?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, s, e = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, s))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, e - 7, 7), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number; vol?: number }> = ({ start, vol = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 150, top: y - 85, width: 300, height: 170, borderRadius: 42, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

const XMark: React.FC<{ x: number; y: number; s: number; e?: number; ok?: boolean; size?: number }> = ({ x, y, s, e = INF, ok = false, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const c = ok ? OK : RED;
  return (
    <svg width={size} height={size} viewBox="0 0 76 76" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, pop(f, s))})`, opacity: 1 - ease(f, e - 7, 7) }}>
      <circle cx={38} cy={38} r={35} fill="#fff" stroke={c} strokeWidth={5} />
      {ok ? <path d="M20 40 L33 53 L57 24" stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M22 22 L54 54 M54 22 L22 54" stroke={c} strokeWidth={9} strokeLinecap="round" />}
    </svg>
  );
};

/** curved arrow along a circle, angles in degrees (0 = right, y down); a1 < a0 runs counter-clockwise */
const RingArrow: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; s: number; e?: number; w?: number }> = ({ cx, cy, r, a0, a1, color, s, e = INF, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const rad = (a: number) => (a * Math.PI) / 180;
  const p = ease(f, s, 22);
  const d = Math.sign(a1 - a0);
  const pt = (a: number) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = d > 0 ? 1 : 0;
  const tx = -Math.sin(rad(a1)) * d;
  const ty = Math.cos(rad(a1)) * d;
  const L = Math.min(34, r * 0.45);
  const head = `M ${x1 - tx * L - ty * L * 0.6} ${y1 - ty * L + tx * L * 0.6} L ${x1} ${y1} L ${x1 - tx * L + ty * L * 0.6} ${y1 - ty * L - tx * L * 0.6}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, (e === INF ? 1e6 : e) - 7, 7) }}>
      <path d={`M ${x0} ${y0} A ${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.9 && <path d={head} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// ---------- friends and the table ----------
const DiscEl: React.FC<{ x: number; y: number; k: number; sc?: number; o?: number; ring?: string; lift?: number; blank?: boolean; r?: number; fs?: number }> = ({ x, y, k, sc = 1, o = 1, ring, lift = 0, blank = false, r, fs }) => {
  const rr = r ?? 52 * sc;
  const size = fs ?? Math.max(30, 62 * sc);
  const one = k === 1 && !blank;
  return (
    <div style={{ position: 'absolute', left: x - rr, top: y - rr - lift, width: rr * 2, height: rr * 2, boxSizing: 'border-box', borderRadius: '50%', background: blank ? '#fff' : col(k), border: blank ? `5px solid ${GREY}` : one ? `${Math.max(4, 7 * sc)}px solid ${DARK}` : `${Math.max(3, 5 * sc)}px solid #fff`, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: `${ring ? `0 0 0 ${Math.max(5, 9 * sc)}px ${ring}, ` : ''}0 ${3 + lift / 3}px ${8 + lift / 2}px rgba(30,40,80,${0.18 + lift / 200})` }}>
      {blank ? '' : k}
    </div>
  );
};

type Key = [number, number, number, number?]; // frame the hop starts, x, y, arc sign (-1 up)
const HOP = 16;
const posAt = (f: number, keys: Key[]): [number, number] => {
  let cur: [number, number] = [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    const [t, nx, ny, sg = -1] = keys[i];
    if (f < t) break;
    const u = Math.min(1, (f - t) / HOP);
    if (u < 1) {
      const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      return [cur[0] + (nx - cur[0]) * e, cur[1] + (ny - cur[1]) * e + sg * 46 * Math.sin(Math.PI * u)];
    }
    cur = [nx, ny];
  }
  return cur;
};

const Fr: React.FC<{ k: number; keys: Key[]; sc?: number; s?: number; e?: number; dimAt?: number; dimEnd?: number; ringS?: number; ringE?: number; ringC?: string; lift?: [number, number] }> = ({ k, keys, sc = 1, s = -10, e = INF, dimAt, dimEnd = INF, ringS, ringE = INF, ringC = AMB, lift }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [x, y] = posAt(f, keys);
  const o = ease(f, s, 8) * (1 - ease(f, e - 8, 8)) * (dimAt === undefined ? 1 : 1 - 0.66 * ease(f, dimAt, 10) * (1 - ease(f, dimEnd, 10)));
  const ring = ringS !== undefined && f >= ringS && f < ringE ? ringC : undefined;
  const lf = lift ? 26 * ease(f, lift[0], 12) * (1 - ease(f, lift[1], 12)) : 0;
  return <DiscEl x={x} y={y} k={k} sc={sc} o={o} ring={ring} lift={lf} />;
};

const TableBg: React.FC<{ n?: 5 | 6; cx?: number; cy?: number; sc?: number; s?: number; glow?: { i: number; s: number; e?: number }[]; arc?: [number, number]; o?: number; cr?: number }> = ({ n = 6, cx = CX, cy = CY, sc = 1, s = -10, glow = [], arc, o = 1, cr }) => {
  const f = useCurrentFrame();
  const R = 270 * sc;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, s, 8) * o }}>
      <circle cx={cx} cy={cy} r={150 * sc} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={6} />
      {arc && f >= arc[0] && f < arc[1] && (() => {
        const [x1, y1] = cp(2, n, cx, cy, sc);
        const [x2, y2] = cp(4, n, cx, cy, sc);
        const op = (0.3 + 0.12 * Math.sin((f - arc[0]) * 0.3)) * ease(f, arc[0], 10) * (1 - ease(f, arc[1] - 8, 8));
        const [bx, by] = cp(3, n, cx, cy, sc);
        return <path d={`M ${x1} ${y1} A ${R} ${R} 0 0 1 ${bx} ${by} A ${R} ${R} 0 0 1 ${x2} ${y2}`} fill="none" stroke={AMB} strokeWidth={118 * sc} strokeLinecap="round" opacity={op} />;
      })()}
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = cp(i, n, cx, cy, sc);
        const g = glow.find((q) => q.i === i && f >= q.s && f < (q.e ?? INF));
        return <circle key={i} cx={x} cy={y} r={cr ?? 56 * sc} fill={g ? 'rgba(245,159,10,0.22)' : 'none'} stroke={g ? AMB : GREY} strokeWidth={g ? 8 : 5} strokeDasharray={g ? undefined : '12 10'} />;
      })}
    </svg>
  );
};

/** static seating: order[i] sits on chair i */
const Seat: React.FC<{ order: number[]; cx: number; cy: number; sc: number; o?: number; n?: 5 | 6; fs?: number; r?: number }> = ({ order, cx, cy, sc, o = 1, n = 6, fs, r }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: o }}>
    <TableBg n={n} cx={cx} cy={cy} sc={sc} cr={r ? r + 4 : undefined} />
    {order.map((k, i) => {
      const [x, y] = cp(i, n, cx, cy, sc);
      return <DiscEl key={i} x={x} y={y} k={k} sc={sc} fs={fs} r={r} />;
    })}
  </div>
);

const LinkChip: React.FC<{ a: number; b: number; s: number; e?: number }> = ({ a, b, s, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const o = ease(f, s, 8) * (1 - ease(f, e - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 1060, top: 190, opacity: o, transform: `scale(${Math.min(1.05, pop(f, s))})`, transformOrigin: '0 50%' }}>
      <DiscEl x={52} y={52} k={a} r={42} fs={50} />
      <svg width={420} height={104} style={{ position: 'absolute', left: 60, top: 0 }}>
        <line x1={30} y1={52} x2={300} y2={52} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <XMark x={225} y={52} s={s} size={72} />
      <DiscEl x={398} y={52} k={b} r={42} fs={50} />
      <div style={{ position: 'absolute', left: 470, top: 20, fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>old neighbors</div>
    </div>
  );
};

// ---------- question card, choices ----------
const QTEXT = ['Six friends sit around a round table. They all stand up and sit down again at the same table so that ', 'no two people who were neighbors before are neighbors now', '. ', 'Two seatings are the same if one is a rotation of the other', '. How many new seatings are possible?'];
const QCard: React.FC<{ marks?: number[] }> = ({ marks = [] }) => {
  const f = useCurrentFrame();
  const mk = (t: string, i: number) => (marks[i] === undefined ? t : <Mark on={marks[i]}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1160, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {QTEXT[0]}
      {mk(QTEXT[1], 0)}
      {QTEXT[2]}
      {mk(QTEXT[3], 1)}
      {QTEXT[4]}
    </div>
  );
};
const CHO: [string, string][] = [['A', '2'], ['B', '3'], ['C', '6'], ['D', '8'], ['E', '12']];
const Choices: React.FC<{ pulse?: number[] }> = ({ pulse = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHO.map(([l, v], i) => {
        const p = pulse[i] === undefined ? 0 : Math.max(0, 1 - Math.abs(f - pulse[i] - 6) / 8);
        return (
          <div key={l} style={{ position: 'absolute', left: 60 + 228 * i, top: 620, width: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: C.card, borderRadius: 18, padding: '8px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', transform: `scale(${1 + 0.12 * p})`, border: `4px solid ${p > 0 ? VIO : 'transparent'}`, boxSizing: 'border-box', ...fadeUp(f, 0, 8) }}>
            <span style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>{l}</span>
            <span style={{ fontSize: 60, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const strike = A(1, 0.62);
  const sp = ease(f, strike, 10);
  return (
    <>
      <TableBg s={-10} />
      {[1, 2, 3, 4, 5, 6].map((k, i) => (
        <Fr key={k} k={k} keys={[[0, ...cp(i)]]} s={-10} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <XMark key={i} x={gapAt(i)[0]} y={gapAt(i)[1]} s={A(0, 0.5 + 0.07 * i)} />
      ))}
      <Tt x={1340} y={190} s={A(1, 0.1)} size={300} center color={C.ink} weight={900}>3</Tt>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={1190} y1={500 + 0} x2={1190 + 300 * sp} y2={500 - 300 * sp} stroke={RED} strokeWidth={20} strokeLinecap="round" opacity={sp > 0 ? 1 : 0} />
      </svg>
      <Tt x={1340} y={600} s={A(1, 0.66)} size={90} center color={RED} weight={900}>wrong!</Tt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const cx = 1560;
  const cy = 450;
  const sc = 0.62;
  return (
    <>
      <QCard marks={[A(1, 0.2), A(2, 0.25)]} />
      <Choices pulse={[A(3, 0.5), A(3, 0.6), A(3, 0.7), A(3, 0.8), A(3, 0.9)]} />
      <TableBg cx={cx} cy={cy} sc={sc} />
      {[1, 2, 3, 4, 5, 6].map((k, i) => (
        <Fr key={k} k={k} sc={sc} keys={[[0, ...cp(i, 6, cx, cy, sc)]]} lift={[A(0, 0.55 + 0.03 * i), INF]} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const t0 = A(3, 0.3);
  const rot = 60 * ease(f, t0, 24) * (1 - ease(f, t0 + 50, 24));
  const turning = f >= t0 - 2 && f < t0 + 100;
  return (
    <>
      <TableBg />
      {[1, 2, 3, 4, 5, 6].map((k) => {
        const a = ((-90 + 60 * (k - 1) + rot) * Math.PI) / 180;
        const nf = A(1, 0.12 + 0.11 * (k - 1));
        return <DiscEl key={k} x={CX + 270 * Math.cos(a)} y={CY + 270 * Math.sin(a)} k={k} blank={f < nf} o={ease(f, -10, 8)} ring={f >= nf && f < nf + 10 ? AMB : undefined} />;
      })}
      {[0, 5].map((i) => {
        const [x, y] = gapAt(i);
        const s1 = A(2, 0.45);
        return (
          <div key={i}>
            <Win from={s1} to={A(2, 0.72)}>
              <div style={{ position: 'absolute', left: x - 46, top: y - 46, width: 92, height: 92, borderRadius: '50%', background: 'rgba(245,159,10,0.35)', border: `6px solid ${AMB}` }} />
            </Win>
            <XMark x={x} y={y} s={A(2, 0.72)} e={turning ? t0 : INF} />
          </div>
        );
      })}
      <Chip x={1000} y={300} s={A(3, 0.45)} color={GRN} soft size={52}>turned = same seating</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Choices />
    <Countdown scene={scene} seconds={5} x={1560} y={430} tick={TICK} />
  </>
);

// the three case cards ("3 & 4" ...) live at the right
const CARDS = ['3 & 4', '3 & 5', '4 & 5'];
const CX3 = [1000, 1290, 1580];
const Cards: React.FC<{ starts: number[]; active?: number; ways?: (number | null)[]; e?: number }> = ({ starts, active = -1, ways = [], e = INF }) => (
  <Win from={starts[0] - 10} to={e}>
    {CARDS.map((t, i) => (
      <div key={i}>
        <Cd x={CX3[i]} y={620} w={250} h={110} s={starts[i]} color={i === active ? GRN : C.line} />
        <Tt x={CX3[i] + 125} y={640} s={starts[i]} size={60} center color={C.ink} weight={900}>{t}</Tt>
        {ways[i] !== null && ways[i] !== undefined && <Chip x={CX3[i] + 20} y={742} s={ways[i] as number} color={OK} size={48}>1 way</Chip>}
      </div>
    ))}
  </Win>
);

const Pin: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <svg width={64} height={80} viewBox="0 0 64 80" style={{ position: 'absolute', left: x - 32, top: y - 40, transform: `scale(${Math.min(1.1, pop(f, s))})` }}>
      <path d="M32 76 C32 76 8 46 8 28 A24 24 0 0 1 56 28 C56 46 32 76 32 76 Z" fill={RED} />
      <circle cx={32} cy={28} r={9} fill="#fff" />
    </svg>
  );
};

const Sol1Fix: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TableBg glow={[{ i: 1, s: A(2, 0.3), e: A(3, 0) }, { i: 5, s: A(2, 0.3), e: A(3, 0) }]} />
      <Fr k={1} keys={[[0, ...WAIT(2)], [A(0, 0.45), ...cp(0)]]} s={-10} />
      {[2, 3, 4, 5, 6].map((k) => (
        <Fr key={k} k={k} keys={[[0, ...WAIT(k)]]} dimAt={k === 2 || k === 6 ? A(1, 0.55) : undefined} ringS={k >= 3 && k <= 5 ? A(1, 0.7) : undefined} ringC={GRN} ringE={A(2, 0)} />
      ))}
      <Pin x={700} y={140} s={A(0, 0.75)} />
      <XMark x={WAIT(2)[0]} y={WAIT(2)[1] - 90} s={A(1, 0.4)} />
      <XMark x={WAIT(6)[0]} y={WAIT(6)[1] - 90} s={A(1, 0.45)} />
      <Cards starts={[A(3, 0.35), A(3, 0.55), A(3, 0.75)]} />
    </>
  );
};

type CaseCfg = {
  order: number[];
  moves: [number, number, number][]; // line, fraction, friend
  links: [number, number, number, number][]; // line, fraction, a, b
  arc?: [number, number, number, number]; // from line/frac, to line/frac
  tickLine: number;
  tickT: number;
  tracer: boolean;
  wayAt: [number, number];
  card: number;
};
const CaseScene = (cfg: CaseCfg): SceneComponent => ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const tl = cfg.tickLine;
  return (
    <>
      <TableBg arc={cfg.arc ? [A(cfg.arc[0], cfg.arc[1]), A(cfg.arc[2], cfg.arc[3])] : undefined} />
      <Fr k={1} keys={[[0, ...cp(0)]]} />
      {[2, 3, 4, 5, 6].map((k) => {
        const m = cfg.moves.find((q) => q[2] === k);
        const idx = cfg.order.indexOf(k);
        const oi = cfg.order.indexOf(k);
        const keys: Key[] = [[0, ...WAIT(k)]];
        if (m) keys.push([A(m[0], m[1]), ...cp(idx)]);
        const rs = cfg.tracer ? A(tl, 0.12 + 0.11 * oi) : undefined;
        return <Fr key={k} k={k} keys={keys} ringS={rs} ringE={rs === undefined ? undefined : rs + 16} />;
      })}
      {cfg.tracer && <Fr k={1} keys={[[0, ...cp(0)]]} ringS={A(tl, 0.12)} ringE={A(tl, 0.12) + 16} />}
      {cfg.links.map(([l, t, a, b], i) => (
        <LinkChip key={i} a={a} b={b} s={A(l, t)} e={A(l, t) + 80} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <XMark key={i} x={gapAt(i)[0]} y={gapAt(i)[1]} s={A(tl, cfg.tickT + (cfg.tracer ? 0.11 * i + 0.06 : 0.02 * i))} ok />
      ))}
      <Cards starts={[-10, -10, -10]} active={cfg.card} ways={[0, 1, 2].map((i) => (i < cfg.card ? -10 : i === cfg.card ? A(cfg.wayAt[0], cfg.wayAt[1]) : null))} />
    </>
  );
};
const Sol1A = CaseScene({ order: [1, 3, 5, 2, 6, 4], moves: [[0, 0.3, 3], [0, 0.55, 4], [1, 0.65, 2], [2, 0.5, 5], [2, 0.75, 6]], links: [[1, 0.3, 5, 6], [2, 0.15, 4, 5]], arc: [1, 0, 2, 0], tickLine: 3, tickT: 0.12, tracer: true, wayAt: [4, 0.3], card: 0 });
const Sol1B = CaseScene({ order: [1, 3, 6, 4, 2, 5], moves: [[0, 0.3, 3], [0, 0.55, 5], [1, 0.7, 4], [2, 0.45, 2], [2, 0.7, 6]], links: [[1, 0.2, 3, 4], [1, 0.4, 4, 5], [2, 0.1, 2, 3]], tickLine: 2, tickT: 0.82, tracer: false, wayAt: [2, 0.92], card: 1 });
const Sol1C = CaseScene({ order: [1, 4, 2, 6, 3, 5], moves: [[0, 0.3, 4], [0, 0.55, 5], [1, 0.65, 6], [2, 0.45, 3], [2, 0.7, 2]], links: [[1, 0.3, 2, 3], [2, 0.12, 3, 4]], tickLine: 2, tickT: 0.82, tracer: false, wayAt: [2, 0.92], card: 2 });

const O1 = [1, 3, 5, 2, 6, 4];
const O1F = [1, 4, 6, 2, 5, 3];
const Sol1Flip: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const q = ease(f, A(3, 0.0), 24);
  const sMain = 1 - 0.28 * q;
  const gx = 1450 - 150 * q;
  const gs = 0.72;
  const TA = A(1, 0.3);
  const TB = A(1, 0.62);
  const sw = (_k: number, a: number, b: number, t: number, sg: number): Key[] => [[0, ...cp(a)], [t, ...cp(b), sg]];
  return (
    <>
      <Cards starts={[-10, -10, -10]} ways={[-10, -10, -10]} e={A(1, 0)} />
      <Tt x={1330} y={260} s={A(0, 0.1)} e={A(0, 0.75)} size={170} center color={GREY} weight={900}>3?</Tt>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `translateX(${-150 * q}px) scale(${sMain})` }}>
        <TableBg s={A(0, 0.55)} />
        <Fr k={1} keys={[[0, ...cp(0)]]} s={A(0, 0.55)} />
        <Fr k={2} keys={[[0, ...cp(3)]]} s={A(0, 0.55)} />
        <Fr k={3} keys={sw(3, 1, 5, TA, -1)} s={A(0, 0.55)} />
        <Fr k={4} keys={sw(4, 5, 1, TA, 1)} s={A(0, 0.55)} />
        <Fr k={5} keys={sw(5, 2, 4, TB, -1)} s={A(0, 0.55)} />
        <Fr k={6} keys={sw(6, 4, 2, TB, 1)} s={A(0, 0.55)} />
        {Array.from({ length: 6 }, (_, i) => (
          <XMark key={i} x={gapAt(i)[0]} y={gapAt(i)[1]} s={A(2, 0.45 + 0.05 * i)} ok />
        ))}
      </div>
      <Win from={A(1, 0.05)}>
        <Seat order={O1} cx={gx} cy={450} sc={gs} o={0.6} fs={48} r={36} />
      </Win>
      <Chip x={960} y={120} s={A(2, 0.2)} color={VIO} soft size={46}>same two neighbors, other direction</Chip>
      <RingArrow cx={450} cy={450} r={132} a0={-60} a1={-330} color={VIO} s={A(3, 0.4)} />
      <RingArrow cx={1300} cy={450} r={132} a0={-120} a1={150} color={GRN} s={A(3, 0.5)} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const end = scene.lines[0].from + scene.lines[0].frames - 12;
  const cols = [400, 830, 1260];
  const D: [number[], number[]][] = [[O1, O1F], [[1, 3, 6, 4, 2, 5], [1, 5, 2, 4, 6, 3]], [[1, 4, 2, 6, 3, 5], [1, 5, 3, 6, 2, 4]]];
  return (
    <>
      {D.map(([a, b], i) => (
        <div key={i}>
          <Tt x={cols[i]} y={125} s={A(0, 0.05 + 0.1 * i)} center size={56} weight={900}>{CARDS[i]}</Tt>
          <Win from={A(0, 0.08 + 0.1 * i)}>
            <Seat order={a} cx={cols[i]} cy={355} sc={0.46} fs={48} r={34} />
          </Win>
          <Win from={A(0, 0.3 + 0.08 * i)}>
            <Seat order={b} cx={cols[i]} cy={680} sc={0.46} fs={48} r={34} />
          </Win>
        </div>
      ))}
      <Parts x={1480} y={250} parts={[[T`3`, A(0, 0.35)], [T`\times 2`, A(0, 0.5)], [T`= 6`, A(0, 0.78), GRN]]} size={96} />
      <Badge x={1660} y={560} text="C  6" start={end} />
      <Confetti x={1660} y={560} start={end} seed={4} />
    </>
  );
};

// ---------- the friend map ----------
const PI = Math.PI;
const MP = (k: number, p: number, cx = CX, cy = CY, sc = 1): [number, number] => {
  const th = ((-90 + 60 * (k - 1)) * PI) / 180;
  if (k % 2 === 1) return [cx + 270 * sc * Math.cos(th), cy + 270 * sc * Math.sin(th)];
  const t2 = th + PI * p;
  const r = 270 - 155 * p;
  return [cx + r * sc * Math.cos(t2), cy + r * sc * Math.sin(t2)];
};
type Edge = { a: number; b: number; c: string; s: number; e?: number; w?: number; dash?: boolean; op?: number };
const GEDGES: [number, number, string][] = [[1, 3, GRN], [3, 5, GRN], [5, 1, GRN], [2, 4, VIO], [4, 6, VIO], [6, 2, VIO], [1, 4, AMB], [3, 6, AMB], [2, 5, AMB]];
const MapView: React.FC<{ p?: number; edges: Edge[]; cx?: number; cy?: number; sc?: number; s?: number; e?: number; rings?: { k: number; s: number; e?: number; c?: string }[]; r?: number; fs?: number; o?: number }> = ({ p = 1, edges, cx = CX, cy = CY, sc = 1, s = -10, e = INF, rings = [], r = 44, fs = 52, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const op = ease(f, s, 8) * (1 - ease(f, e - 8, 8)) * o;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
        {edges.filter((d) => f >= d.s && f < (d.e ?? INF)).map((d, i) => {
          const [x1, y1] = MP(d.a, p, cx, cy, sc);
          const [x2, y2] = MP(d.b, p, cx, cy, sc);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={d.c} strokeWidth={(d.w ?? 12) * Math.max(0.6, sc)} strokeLinecap="round" opacity={(d.op ?? 1) * ease(f, d.s, 6) * (1 - ease(f, (d.e ?? INF) - 6, 6))} {...(d.dash ? { strokeDasharray: '14 14' } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - ease(f, d.s, 14) })} />;
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, opacity: op }}>
        {[1, 2, 3, 4, 5, 6].map((k) => {
          const [x, y] = MP(k, p, cx, cy, sc);
          const rg = rings.find((q) => q.k === k && f >= q.s && f < (q.e ?? INF));
          return <DiscEl key={k} x={x} y={y} k={k} r={r * sc} fs={fs * Math.max(0.6, sc)} ring={rg ? rg.c ?? AMB : undefined} />;
        })}
      </div>
    </>
  );
};
const HEX = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]];
const ALL = (s: number, gap = 6): Edge[] => GEDGES.map(([a, b, c], i) => ({ a, b, c, s: s + gap * i }));

const Token: React.FC<{ path: [number, number][]; s: number; e: number }> = ({ path, s, e }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const n = path.length - 1;
  const u = Math.min(n, Math.max(0, ((f - s) / (e - s)) * n));
  const i = Math.min(n - 1, Math.floor(u));
  const t = u - i;
  const x = path[i][0] + (path[i + 1][0] - path[i][0]) * t;
  const y = path[i][1] + (path[i + 1][1] - path[i][1]) * t;
  return <div style={{ position: 'absolute', left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: '#ffd23f', border: `5px solid ${DARK}`, boxSizing: 'border-box', opacity: ease(f, s, 6) }} />;
};

const Sol2Map: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sp = A(2, 0.3);
  const p = (() => {
    const u = Math.min(1, Math.max(0, (f - sp) / 75));
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  })();
  const final: [number, number][] = [1, 3, 5, 2, 6, 4, 1].map((k) => MP(k, 1));
  const edges: Edge[] = [
    { a: 1, b: 3, c: GRN, s: A(0, 0.55) },
    { a: 1, b: 4, c: AMB, s: A(1, 0.45) },
    { a: 1, b: 5, c: GRN, s: A(1, 0.6) },
    ...[[2, 4, VIO], [2, 5, AMB], [2, 6, VIO], [3, 5, GRN], [3, 6, AMB], [4, 6, VIO]].map(([a, b, c], i): Edge => ({ a: a as number, b: b as number, c: c as string, s: A(1, 0.76 + 0.04 * i) })),
  ];
  const hl = (cc: string, s: number, ks: [number, number][]): Edge[] => ks.map(([a, b]) => ({ a, b, c: cc, s, w: 30, op: 0.28 }));
  return (
    <>
      <MapView p={p} edges={[...edges, ...hl(GRN, A(3, 0.3), [[1, 3], [3, 5], [5, 1]]), ...hl(VIO, A(3, 0.55), [[2, 4], [4, 6], [6, 2]]), ...hl(AMB, A(3, 0.82), [[1, 4], [3, 6], [2, 5]])]} />
      <Tt x={1000} y={200} s={A(3, 0.3)} size={56} color={GRN} weight={900}>outside triangle</Tt>
      <Tt x={1000} y={290} s={A(3, 0.55)} size={56} color={VIO} weight={900}>inside triangle</Tt>
      <Tt x={1000} y={380} s={A(3, 0.82)} size={56} color={AMB} weight={900}>3 bridges</Tt>
      <Tt x={1000} y={500} s={A(4, 0.1)} size={56} color={C.ink} weight={900}>a seating = a round trip</Tt>
      <Token path={final} s={A(4, 0.38)} e={A(4, 0.95)} />
    </>
  );
};

const LOOPS: number[][] = [[1, 3, 5, 2, 6, 4], [1, 3, 6, 4, 2, 5], [1, 4, 2, 6, 3, 5]];
const SKIP: [number, number][] = [[3, 6], [1, 4], [2, 5]];
const loopEdges = (o: number[], s: number, skip: [number, number], w = 12): Edge[] => [
  ...o.map((k, i): Edge => ({ a: k, b: o[(i + 1) % 6], c: GRN, s, w, op: 1 })),
  { a: skip[0], b: skip[1], c: GREY, s, dash: true, w: 8 },
];

const Sol2Bridges: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = scene.lines[4].from + scene.lines[4].frames - 12;
  const path: [number, number][] = [1, 3, 5, 2, 6, 4, 1].map((k) => MP(k, 1));
  const t0 = A(0, 0.15);
  const t1 = A(0, 0.88);
  const u = Math.max(0, Math.min(6, ((f - t0) / (t1 - t0)) * 6));
  const cnt = (u >= 3 ? 1 : 0) + (u >= 6 ? 1 : 0);
  const main = A(4, 0);
  const sc3 = 0.55;
  const cs = [260, 690, 1120];
  return (
    <>
      <MapView e={main} edges={[
        ...GEDGES.map(([a, b, c]) => ({ a, b, c, s: -20, w: 10, op: 1, ...(a === 1 && b === 4 ? { e: A(2, 0.1) } : {}) } as Edge)),
        { a: 1, b: 4, c: GREY, s: A(2, 0.1), dash: true, w: 8 },
        { a: 5, b: 1, c: GRN, s: A(2, 0.45), w: 30, op: 0.4 },
        { a: 1, b: 3, c: GRN, s: A(2, 0.62), w: 30, op: 0.4 },
        { a: 3, b: 6, c: VIO, s: A(3, 0.15), w: 30, op: 0.4 },
        { a: 6, b: 4, c: VIO, s: A(3, 0.35), w: 30, op: 0.4 },
        { a: 4, b: 2, c: VIO, s: A(3, 0.5), w: 30, op: 0.4 },
        { a: 2, b: 5, c: VIO, s: A(3, 0.65), w: 30, op: 0.4 },
      ]} rings={[{ k: 1, s: A(2, 0.6), e: A(3, 0), c: AMB }]} />
      <Win from={A(0, 0.1)} to={A(1, 0)}>
        <Token path={path} s={t0} e={t1} />
      </Win>
      <Tt x={1000} y={160} s={A(0, 0.1)} e={A(1, 0)} size={64} color={AMB} weight={900}>crossings: {cnt}</Tt>
      <Chip x={1000} y={150} s={A(1, 0.1)} e={A(2, 0)} color={C.muted} soft size={40}>bridges used</Chip>
      {[['0', RED, 0.2], ['1', RED, 0.34], ['2', OK, 0.62], ['3', RED, 0.8]].map(([n, c, t], i) => (
        <Parts key={i} x={1000 + 215 * i} y={250} parts={[[`${n}\\;${c === OK ? '\\checkmark' : '\\times'}`, A(1, t as number), c as string]]} size={84} end={A(2, 0)} />
      ))}
      <Tt x={720} y={140} s={A(2, 0.62)} e={A(3, 0)} size={48} color={GRN} weight={900}>no bridge here</Tt>
      <Tt x={1000} y={200} s={A(2, 0.45)} e={A(3, 0)} size={52} color={GRN} weight={900}>in at 5, then 1, out at 3</Tt>
      <Tt x={1000} y={200} s={A(3, 0.1)} e={main} size={52} color={VIO} weight={900}>in at 6, then 4, out at 2</Tt>
      <Tt x={1000} y={320} s={A(3, 0.72)} e={main} size={96} color={GRN} weight={900}>1 loop</Tt>
      {LOOPS.map((o, i) => (
        <div key={i}>
          <MapView s={A(4, 0.1 + 0.14 * i)} edges={loopEdges(o, A(4, 0.1 + 0.14 * i), SKIP[i], 12)} cx={cs[i]} cy={340} sc={sc3} r={58} fs={80} />
          <Tt x={cs[i]} y={520} s={A(4, 0.2 + 0.14 * i)} center size={48} color={C.muted} weight={800}>skip {SKIP[i][0]}–{SKIP[i][1]}</Tt>
          <RingArrow cx={cs[i] - 65} cy={625} r={42} a0={-60} a1={200} color={GRN} s={A(4, 0.3 + 0.1 * i)} w={7} />
          <RingArrow cx={cs[i] + 65} cy={625} r={42} a0={240} a1={-20} color={VIO} s={A(4, 0.3 + 0.1 * i)} w={7} />
        </div>
      ))}
      <Parts x={1400} y={300} parts={[[T`3 \times 2`, A(4, 0.62), GRN], [T`= 6`, A(4, 0.88), GRN]]} size={84} end={A(5, 0)} />
      <Chime start={scene.lines[4].from + scene.lines[4].frames} vol={0.16} />
      <Cd x={260} y={705} w={1400} h={110} s={A(5, 0.2)} color={GRN} />
      <Tt x={960} y={727} s={A(5, 0.22)} center size={58} color={GRN} weight={900}>Can't sit together? Map who CAN.</Tt>
    </>
  );
};

// ---------- traps ----------
const Switch: React.FC<{ x: number; y: number; label: string; s: number; pickAt?: number; pick?: 'use' | 'skip' }> = ({ x, y, label, s, pickAt = INF, pick = 'use' }) => {
  const f = useCurrentFrame();
  const on = f >= pickAt;
  return (
    <Win from={s}>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900 }}>
        <span style={{ width: 130, color: AMB }}>{label}</span>
        {(['use', 'skip'] as const).map((m) => (
          <span key={m} style={{ padding: '2px 26px', borderRadius: 999, border: `4px solid ${on && pick === m ? OK : GREY}`, background: on && pick === m ? OK : '#fff', color: on && pick === m ? '#fff' : C.muted }}>{m}</span>
        ))}
      </div>
    </Win>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const mapCx = [900, 1250, 1600];
  return (
    <>
      <Cd x={120} y={115} w={1680} h={620} s={-10} color={RED} />
      {/* B */}
      <Win from={A(0, 0)} to={A(1, 0)}>
        <Tt x={190} y={145} s={A(0, 0)} size={110} color={RED} weight={900}>B  3</Tt>
        <Tx x={190} y={320} s={A(0, 0.3)} tex={T`3 \text{ loops} \times 1`} size={90} color={RED} />
        <Tx x={190} y={470} s={A(0, 0.72)} tex={T`3 \times 2 = 6`} size={90} color={GRN} />
      </Win>
      {/* A */}
      <Win from={A(1, 0)} to={A(2, 0)}>
        <Tt x={190} y={145} s={A(1, 0)} size={110} color={RED} weight={900}>A  2</Tt>
        <Tx x={190} y={470} s={A(1, 0.55)} tex={T`1 \times 2 = 2`} size={90} color={RED} />
        {LOOPS.map((o, i) => (
          <MapView key={i} s={A(1, 0.15 + 0.08 * i)} edges={loopEdges(o, A(1, 0.15 + 0.08 * i), SKIP[i], 12).map((d) => (i === 0 ? d : { ...d, c: GREY, op: 0.5 }))} cx={mapCx[i]} cy={340} sc={0.5} r={62} fs={80} o={i === 0 ? 1 : 0.4} />
        ))}
        <RingArrow cx={mapCx[0] - 65} cy={560} r={42} a0={-60} a1={200} color={GRN} s={A(1, 0.4)} w={7} />
        <RingArrow cx={mapCx[0] + 65} cy={560} r={42} a0={240} a1={-20} color={VIO} s={A(1, 0.4)} w={7} />
      </Win>
      {/* D */}
      <Win from={A(2, 0)} to={A(4, 0)}>
        <Tt x={190} y={145} s={A(2, 0)} size={110} color={RED} weight={900}>D  8</Tt>
        <Tx x={190} y={470} s={A(2, 0.55)} tex={T`2 \times 2 \times 2 = 8`} size={90} color={RED} />
        <Switch x={1000} y={170} label="1–4" s={A(2, 0.2)} />
        <Switch x={1000} y={270} label="3–6" s={A(2, 0.32)} />
        <Switch x={1000} y={370} label="2–5" s={A(2, 0.44)} />
        <Chip x={190} y={300} s={A(3, 0.1)} color={OK} size={52}>skip exactly one ✓</Chip>
        <Tt x={190} y={590} s={A(3, 0.45)} size={60} color={RED} weight={900}>3 used ✗   1 used ✗   0 used ✗</Tt>
      </Win>
      {/* E */}
      <Win from={A(4, 0)}>
        <Tt x={190} y={145} s={A(4, 0)} size={110} color={RED} weight={900}>E  12</Tt>
        <Tx x={190} y={320} s={A(4, 0.2)} tex={T`6 \times 2 = 12`} size={90} color={RED} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={180} y1={394} x2={180 + 600 * ease(f, A(4, 0.45), 14)} y2={394} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
        <Chip x={190} y={480} s={A(4, 0.6)} color={OK} size={52}>both directions already in</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const OLD5 = [1, 2, 3, 4, 5];
const VTEXT = 'Five friends sit around a round table. They all stand up and sit down again at the same table so that no two people who were neighbors before are neighbors now. ';
const VCard: React.FC<{ mark?: number }> = ({ mark }) => (
  <div style={{ position: 'absolute', left: 1000, top: 100, width: 850, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 600, lineHeight: 1.35 }}>
    {VTEXT}
    {mark === undefined ? 'Two seatings are the same if one is a rotation of the other.' : <Mark on={mark}>Two seatings are the same if one is a rotation of the other.</Mark>}
    {' How many new seatings are possible?'}
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Seat order={OLD5} n={5} cx={CX} cy={CY} sc={1} />
      {Array.from({ length: 5 }, (_, i) => (
        <XMark key={i} x={gapAt(i, 5)[0]} y={gapAt(i, 5)[1]} s={A(1, 0.4 + 0.08 * i)} />
      ))}
      <VCard mark={A(2, 0.3)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Seat order={OLD5} n={5} cx={CX} cy={CY} sc={1} />
    <VCard />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1425px 760px' }}>
      <Countdown scene={scene} seconds={5} x={1425} y={760} tick={TICK} />
    </div>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const end = scene.lines[4].from + scene.lines[4].frames;
  const NEW = [1, 3, 5, 2, 4]; // chair i holds NEW[i]
  const f = useCurrentFrame();
  const star: [number, number][] = [[1, 3], [3, 5], [5, 2], [2, 4], [4, 1]];
  const mv: Record<number, [number, number]> = { 1: [0, 0.12], 3: [0, 0.68], 4: [0, 0.86], 2: [1, 0.5], 5: [1, 0.75] };
  return (
    <>
      <TableBg n={5} glow={[]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {star.map(([a, b], i) => {
          const [x1, y1] = cp(a - 1, 5);
          const [x2, y2] = cp(b - 1, 5);
          const p = ease(f, A(3, 0.55 + 0.06 * i), 12);
          if (p <= 0) return null;
          return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={i % 2 ? VIO : GRN} strokeWidth={12} strokeLinecap="round" />;
        })}
      </svg>
      {[1, 2, 3, 4, 5].map((k) => {
        const [l, t] = mv[k];
        const keys: Key[] = [[0, ...WAITV(k)], [A(l, t), ...cp(NEW.indexOf(k), 5)], [A(3, 0.08 + 0.05 * k), ...cp(k - 1, 5)]];
        return <Fr key={k} k={k} keys={keys} dimAt={k === 2 || k === 5 ? A(0, 0.45) : undefined} dimEnd={A(mv[k][0], mv[k][1])} />;
      })}
      <XMark x={WAITV(2)[0]} y={WAITV(2)[1] - 90} s={A(0, 0.4)} e={A(0, 0.9)} />
      <XMark x={WAITV(5)[0]} y={WAITV(5)[1] - 90} s={A(0, 0.45)} e={A(0, 0.9)} />
      <LinkChip a={2} b={3} s={A(1, 0.1)} e={A(1, 0.7)} />
      <XMark x={gapAt(2, 5)[0]} y={gapAt(2, 5)[1]} s={A(2, 0.3)} e={A(3, 0.05)} ok />
      <Tt x={1000} y={170} s={A(3, 0.55)} size={56} color={C.ink} weight={900}>the loop is a star</Tt>
      <RingArrow cx={CX} cy={CY} r={335} a0={-80} a1={80} color={GRN} s={A(4, 0.2)} />
      <RingArrow cx={CX} cy={CY} r={335} a0={260} a1={100} color={VIO} s={A(4, 0.25)} />
      <Parts x={1100} y={300} parts={[[T`1 \times 2`, A(4, 0.45), GRN], [T`= 2`, A(4, 0.92), GRN]]} size={96} />
      <Badge x={1400} y={560} text="2" start={end} />
      <Confetti x={1400} y={560} start={end} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sp = A(0, 0.4);
  const u = Math.min(1, Math.max(0, (f - sp) / Math.max(20, scene.lines[0].frames * 0.5)));
  const p = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const edges: Edge[] = [
    ...HEX.map(([a, b], i): Edge => ({ a, b, c: RED, s: A(0, 0.05 + 0.05 * i), e: A(0, 0.42), w: 12 })),
    ...ALL(A(0, 0.5), 3),
  ];
  const keep: Edge[] = LOOPS[0].map((k, i): Edge => ({ a: k, b: LOOPS[0][(i + 1) % 6], c: GRN, s: A(1, 0.1), w: 30, op: 0.35 }));
  return (
    <>
      <MapView p={p} edges={[...edges, ...keep]} />
      <RingArrow cx={CX} cy={CY} r={335} a0={-80} a1={80} color={GRN} s={A(1, 0.35)} />
      <RingArrow cx={CX} cy={CY} r={335} a0={260} a1={100} color={VIO} s={A(1, 0.4)} />
      <Chip x={1000} y={330} s={A(1, 0.5)} color={GRN} size={56}>1 loop = 2 seatings</Chip>
      <Tt x={1000} y={160} s={A(0, 0.1)} e={A(0, 0.45)} size={56} color={RED} weight={900}>can't sit together</Tt>
      <Tt x={1000} y={160} s={A(0, 0.6)} size={56} color={GRN} weight={900}>CAN sit together</Tt>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-fix': Sol1Fix,
  'sol1-a': Sol1A,
  'sol1-b': Sol1B,
  'sol1-c': Sol1C,
  'sol1-flip': Sol1Flip,
  'sol1-answer': Sol1Answer,
  'sol2-map': Sol2Map,
  'sol2-bridges': Sol2Bridges,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the round table in the old order, a red X on each gap between old neighbors. No answer, no choices.
export const Thumb: React.FC = () => {
  const k = 0.78;
  const q = (i: number): [number, number] => [330 + OFF6[i][0] * k, 330 + OFF6[i][1] * k];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Pick New', <span key="u" style={{ color: RED }}>Chairs?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={330} cy={330} r={150 * k} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={8} />
        </svg>
        {OFF6.map((_, i) => {
          const [x, y] = q(i);
          return (
            <div key={i} style={{ position: 'absolute', left: x - 48, top: y - 48, width: 96, height: 96, boxSizing: 'border-box', borderRadius: '50%', background: VIO, border: '6px solid #fff', boxShadow: `0 0 0 5px ${VIO}`, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          );
        })}
        {OFF6.map((_, i) => {
          const a = q(i);
          const b = q((i + 1) % 6);
          const x = (a[0] + b[0]) / 2;
          const y = (a[1] + b[1]) / 2;
          return (
            <svg key={i} width={68} height={68} viewBox="0 0 76 76" style={{ position: 'absolute', left: x - 34, top: y - 34 }}>
              <circle cx={38} cy={38} r={35} fill="#fff" stroke={RED} strokeWidth={5} />
              <path d="M22 22 L54 54 M54 22 L22 54" stroke={RED} strokeWidth={9} strokeLinecap="round" />
            </svg>
          );
        })}
      </div>
    </ThumbFrame>
  );
};
