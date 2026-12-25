import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-nobody-gets-a-neighbor';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // person one
const VIO = C.violet; // good chord
const RED = C.red; // forbidden neighbor
const OK = C.green;
const AMB = C.amber;
const BLU = C.blue;
const GREY = '#b8bfd0';

// ---------- geometry ----------
const P8: [number, number][] = [[470, 230], [654, 306], [730, 490], [654, 674], [470, 750], [286, 674], [210, 490], [286, 306]];
const P6: [number, number][] = [[470, 230], [695, 360], [695, 620], [470, 750], [245, 620], [245, 360]];
const CX = 470;
const CY = 490;
const pt = (k: number, n = 8): [number, number] => (n === 8 ? P8 : P6)[k - 1];
const mid = (a: number, b: number, t = 0.5, n = 8): [number, number] => {
  const [x1, y1] = pt(a, n);
  const [x2, y2] = pt(b, n);
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
};
const out = (k: number, d = 74, n = 8): [number, number] => {
  const [x, y] = pt(k, n);
  const l = Math.hypot(x - CX, y - CY);
  return [x + ((x - CX) / l) * d, y + ((y - CY) / l) * d];
};
const ang = (k: number, n = 8) => ((-90 + (360 / n) * (k - 1)) * Math.PI) / 180;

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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, opacity: ease(f, s, 8) * (1 - ease(f, e - 7, 7)), ...(f < s + 12 ? { marginTop: (1 - ease(f, s, 10)) * 14 } : {}) }}>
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

/** A row of Tex parts that appear one after another. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; end?: number }> = ({ x, y, parts, size = 56, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={col ?? C.ink} />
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XMark: React.FC<{ x: number; y: number; s: number; e?: number; ok?: boolean; size?: number }> = ({ x, y, s, e = INF, ok = false, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const col = ok ? OK : RED;
  return (
    <svg width={size} height={size} viewBox="0 0 76 76" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, pop(f, s))})`, opacity: 1 - ease(f, e - 7, 7) }}>
      <circle cx={38} cy={38} r={35} fill="#fff" stroke={col} strokeWidth={5} />
      {ok ? <path d="M20 40 L33 53 L57 24" stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M22 22 L54 54 M54 22 L22 54" stroke={col} strokeWidth={9} strokeLinecap="round" />}
    </svg>
  );
};

// ---------- the round table ----------
type Ch = { a: number; b: number; c?: string; w?: number; s: number; e?: number; dash?: boolean; op?: number; shake?: boolean; nofill?: boolean };
type ArcT = { a: number; b: number; c: string; w?: number; op?: number; s: number; e?: number; pulse?: boolean };
type HlT = { k: number; c: string; s: number; e?: number; ring?: boolean };

const Board: React.FC<{ n?: 8 | 6; chords?: Ch[]; arcs?: ArcT[]; hl?: HlT[]; nums?: Record<number, number>; start?: number }> = ({ n = 8, chords = [], arcs = [], hl = [], nums = {}, start = -10 }) => {
  const f = useCurrentFrame();
  const R = 260;
  const live = (c: { s: number; e?: number }) => f >= c.s && f < (c.e ?? INF);
  const fillOf = (k: number) => {
    let col: string | null = null;
    for (const c of chords) if (live(c) && !c.dash && !c.nofill && (c.a === k || c.b === k)) col = c.c ?? VIO;
    return col;
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }}>
        <circle cx={CX} cy={CY} r={200} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={6} />
        {arcs.filter(live).map((a, i) => {
          const [x1, y1] = [CX + R * Math.cos(ang(a.a, n)), CY + R * Math.sin(ang(a.a, n))];
          const [x2, y2] = [CX + R * Math.cos(ang(a.b, n)), CY + R * Math.sin(ang(a.b, n))];
          const op = (a.op ?? 0.3) * ease(f, a.s, 10) * (1 - ease(f, (a.e ?? INF) - 7, 7)) * (a.pulse ? 0.55 + 0.45 * Math.sin((f - a.s) * 0.35) : 1);
          return <path key={i} d={`M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`} fill="none" stroke={a.c} strokeWidth={a.w ?? 92} strokeLinecap="round" opacity={op} />;
        })}
        {hl.filter(live).map((h, i) => {
          const [x, y] = pt(h.k, n);
          const o = ease(f, h.s, 10) * (1 - ease(f, (h.e ?? INF) - 7, 7));
          return h.ring ? <circle key={i} cx={x} cy={y} r={56} fill="none" stroke={h.c} strokeWidth={9} opacity={o} /> : <circle key={i} cx={x} cy={y} r={58} fill={h.c} opacity={0.32 * o} />;
        })}
        {chords.filter(live).map((c, i) => {
          const [x1, y1] = pt(c.a, n);
          const [x2, y2] = pt(c.b, n);
          const o = (c.op ?? 1) * ease(f, c.s, 8) * (1 - ease(f, (c.e ?? INF) - 6, 6));
          const sh = c.shake && f - c.s < 26 ? Math.sin((f - c.s) * 1.3) * 9 * (1 - (f - c.s) / 26) : 0;
          return (
            <line key={i} x1={x1 + sh} y1={y1} x2={x2 + sh} y2={y2} stroke={c.c ?? VIO} strokeWidth={c.w ?? 12} strokeLinecap="round" opacity={o}
              {...(c.dash ? { strokeDasharray: '16 14' } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - ease(f, c.s, 12) })} />
          );
        })}
      </svg>
      {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
        const [x, y] = pt(k, n);
        const fc = fillOf(k);
        const nf = nums[k] ?? -10;
        const sc = f < nf ? 1 : 1 + 0.18 * Math.max(0, 1 - (f - nf) / 10);
        return (
          <div key={k} style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, boxSizing: 'border-box', borderRadius: '50%', background: fc ?? '#fff', border: `5px solid ${fc ?? GREY}`, color: fc ? '#fff' : '#6b7280', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (f < nf ? 0.55 : 1), transform: `scale(${sc})`, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }}>
            {f >= nf ? k : ''}
          </div>
        );
      })}
    </>
  );
};

const Arrow: React.FC<{ a: [number, number]; b: [number, number]; color: string; s: number; e?: number }> = ({ a, b, color, s, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const p = ease(f, s, 14);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  const ex = a[0] + dx * p;
  const ey = a[1] + dy * p;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, (e === INF ? 1e6 : e) - 7, 7) }}>
      <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} stroke={color} strokeWidth={10} strokeLinecap="round" />
      {p > 0.9 && <path d={`M ${b[0] - ux * 30 - uy * 20} ${b[1] - uy * 30 + ux * 20} L ${b[0]} ${b[1]} L ${b[0] - ux * 30 + uy * 20} ${b[1] - uy * 30 - ux * 20}`} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// ---------- mini tables ----------
const Mini: React.FC<{ cx: number; cy: number; pairs: string; n?: 8 | 6; s: number; e?: number; sc?: number; red?: boolean; label?: string; sub?: string; ok?: number }> = ({ cx, cy, pairs, n = 8, s, e = INF, sc = 1, red = false, label, sub, ok }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const pr = pairs.split(' ').filter(Boolean).map((p) => [Number(p[0]), Number(p[1])]);
  const used = new Set(pr.flat());
  const q = (k: number): [number, number] => [90 * Math.cos(ang(k, n)), 90 * Math.sin(ang(k, n))];
  const o = ease(f, s, 8) * (1 - ease(f, e - 7, 7));
  return (
    <>
      <div style={{ position: 'absolute', left: cx - 110 * sc, top: cy - 110 * sc, width: 220 * sc, height: 220 * sc, opacity: o, transform: `scale(${Math.min(1.06, pop(f, s))})` }}>
        <svg width={220 * sc} height={220 * sc} viewBox="-110 -110 220 220">
          <circle r={72} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={4} />
          {pr.map(([a, b], i) => {
            const [x1, y1] = q(a);
            const [x2, y2] = q(b);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={red ? RED : a === 1 ? GRN : VIO} strokeWidth={a === 1 ? 10 : 8} strokeLinecap="round" />;
          })}
          {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
            const [x, y] = q(k);
            return <circle key={k} cx={x} cy={y} r={15} fill={used.has(k) ? (red ? RED : k === 1 || pr.some(([a, b]) => a === 1 && b === k) ? GRN : VIO) : '#fff'} stroke={used.has(k) ? '#fff' : GREY} strokeWidth={4} />;
          })}
        </svg>
      </div>
      {ok !== undefined && <XMark x={cx + 88 * sc} y={cy - 88 * sc} s={ok} ok size={56} />}
      {label && <Tt x={cx} y={cy - 110 * sc - 56} s={s} e={e} center size={46}>{label}</Tt>}
      {sub && <Tt x={cx} y={cy + 110 * sc - 4} s={s} e={e} center size={46} color={GRN}>{sub}</Tt>}
    </>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ marks?: number[]; s?: number }> = ({ marks = [], s = -10 }) => {
  const f = useCurrentFrame();
  const mk = (t: string, i: number) => (marks[i] === undefined ? t : <Mark on={marks[i]}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 860, top: 100, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, s, 8) }}>
      Eight people sit evenly spaced around a round table. They are split into {mk('4 pairs', 0)} at random, with all {mk('105 ways', 1)} equally likely. What is the probability that {mk('nobody is paired with a person sitting next to them', 2)}?
    </div>
  );
};

const CHO: [string, number, number, string][] = [
  ['A', 860, 610, T`\dfrac{625}{2401}`],
  ['B', 1090, 610, T`\dfrac{31}{105}`],
  ['C', 1290, 610, T`\dfrac{12}{35}`],
  ['D', 1480, 610, T`\dfrac{3}{7}`],
  ['E', 1630, 610, T`\dfrac{74}{105}`],
];
const Choices: React.FC<{ starts: number[] }> = ({ starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHO.map(([l, x, y, tex], i) => {
        if (f < starts[i]) return null;
        return (
          <div key={l} style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, background: C.card, borderRadius: 18, padding: '4px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, pop(f, starts[i]))})`, transformOrigin: '0 50%' }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{l}</span>
            <Tex tex={tex} size={52} />
          </div>
        );
      })}
    </>
  );
};

// ---------- the ledger (partner : ways) ----------
const RY = (k: number) => 170 + 95 * (k - 3);
const Ledger: React.FC<{ vals?: Record<number, [string, number]>; s?: number; brackets?: number; todo?: [number, number][]; e?: number }> = ({ vals = {}, s = -10, brackets, todo = [], e = INF }) => (
  <Win from={s} to={e}>
    <Cd x={1480} y={100} w={380} h={560} s={-100} />
    <Tt x={1500} y={118} s={-100} size={38} color={C.muted}>partner → ways</Tt>
    {[3, 4, 5, 6, 7].map((k) => (
      <div key={k}>
        <div style={{ position: 'absolute', left: 1500, top: RY(k), width: 64, height: 64, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
        <Tt x={1580} y={RY(k) + 4} s={-100} size={48} color={C.muted}>→</Tt>
        <Tt x={1660} y={RY(k) + 2} s={-100} e={vals[k] ? vals[k][1] : INF} size={56} color={C.muted}>?</Tt>
        {vals[k] && <Tx x={1660} y={RY(k) + 2} s={vals[k][1]} tex={vals[k][0]} size={60} color={GRN} />}
      </div>
    ))}
    {brackets !== undefined && (
      <WinSvg s={brackets}>
        <path d={`M1800 ${RY(3) + 32} H1846 V ${RY(7) + 32} H1800`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M1800 ${RY(4) + 32} H1822 V ${RY(6) + 32} H1800`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </WinSvg>
    )}
    {todo.map(([k, st]) => (
      <Chip key={k} x={1270} y={RY(k) + 2} s={st} color={AMB} soft size={44}>to do</Chip>
    ))}
  </Win>
);
const WinSvg: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, s, 12) }}>{children}</svg>;
};

const PROB = T`\text{probability} = \dfrac{\text{good pairings}}{105}`;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const strike = A(0, 0.62);
  const sp = ease(f, strike, 10);
  return (
    <>
      <Board
        chords={[
          { a: 3, b: 5, s: A(1, 0.12) },
          { a: 4, b: 7, s: A(1, 0.28) },
          { a: 6, b: 8, s: A(1, 0.42) },
          { a: 1, b: 2, s: A(1, 0.6), c: RED, w: 14, shake: true },
        ]}
      />
      <Tx x={1360} y={150} s={4} tex={T`\left(\dfrac{5}{7}\right)^{4}`} size={130} center />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={1170} y1={520} x2={1170 + 380 * sp} y2={520 - 330 * sp} stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={sp > 0 ? 1 : 0} />
      </svg>
      <Tt x={1360} y={650} s={A(0, 0.66)} size={90} center color={RED} weight={900}>wrong!</Tt>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board chords={[{ a: 1, b: 5, s: A(1, 0.55), c: GRN }, { a: 2, b: 6, s: A(1, 0.62) }, { a: 3, b: 8, s: A(1, 0.7) }, { a: 4, b: 7, s: A(1, 0.78) }]} />
      <QCard marks={[A(1, 0.2), A(1, 0.55), A(2, 0.35)]} />
      <Choices starts={[A(3, 0.35), A(3, 0.75), A(4, 0.3), A(4, 0.5), A(4, 0.75)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const nums: Record<number, number> = {};
  for (let k = 1; k <= 8; k++) nums[k] = A(1, 0.1 + 0.055 * (k - 1));
  return (
    <>
      <Board
        nums={nums}
        arcs={[{ a: 8, b: 1, c: AMB, w: 34, op: 0.7, s: A(1, 0.78), e: A(2, 0), pulse: true }]}
        chords={[
          { a: 1, b: 3, s: A(2, 0.1), e: A(2, 0.52) },
          { a: 1, b: 2, s: A(2, 0.52), e: A(3, 0), c: RED, w: 14 },
        ]}
      />
      <XMark x={mid(1, 3)[0] + 34} y={mid(1, 3)[1] - 34} s={A(2, 0.3)} e={A(2, 0.52)} ok />
      <XMark x={mid(1, 2)[0] + 24} y={mid(1, 2)[1] - 44} s={A(2, 0.66)} e={A(3, 0)} />
      <Tx x={900} y={330} s={A(3, 0.2)} tex={PROB} size={60} />
    </>
  );
};

const QCardPause: React.FC = () => (
  <>
    <QCard />
    <Choices starts={[-10, -10, -10, -10, -10]} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCardPause />
    <Countdown scene={scene} seconds={5} x={470} y={500} tick={TICK} />
  </>
);

const OTHERS = [3, 4, 5, 6, 7];

const Sol1Start: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const rays: Ch[] = [];
  for (const k of [2, 3, 4, 5, 6, 7, 8]) {
    const gone = k === 2 || k === 8 ? A(1, 0.45) : A(1, 0.55);
    rays.push({ a: 1, b: k, c: GREY, w: 6, dash: true, s: A(0, 0.2 + 0.05 * k), e: gone, op: 0.8, nofill: true });
  }
  for (const k of OTHERS) rays.push({ a: 1, b: k, c: GRN, w: 6, s: A(1, 0.5 + 0.04 * k), nofill: true, op: 0.85 });
  const qs = [2, 3, 4, 5, 6, 7, 8].map((k) => {
    const [x, y] = mid(1, k, 0.6);
    return <Tt key={k} x={x - 14} y={y - 30} s={A(0, 0.3 + 0.05 * k)} e={A(1, 0.45)} size={52} color={C.muted} weight={900}>?</Tt>;
  });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(useCurrentFrame(), A(2, 0.1), 12) }}>
        <line x1={CX} y1={170} x2={CX} y2={810} stroke={BLU} strokeWidth={7} strokeDasharray="22 16" strokeLinecap="round" />
      </svg>
      <Board hl={[{ k: 1, c: GRN, s: A(0, 0.1) }]} chords={rays} />
      {qs}
      <XMark x={out(2)[0]} y={out(2)[1]} s={A(1, 0.3)} />
      <XMark x={out(8)[0]} y={out(8)[1]} s={A(1, 0.36)} />
      <Arrow a={[262, 490]} b={[680, 490]} color={AMB} s={A(2, 0.4)} e={A(3, 0)} />
      <Arrow a={[318, 674]} b={[606, 674]} color={AMB} s={A(2, 0.68)} e={A(3, 0)} />
      <Ledger s={A(3, 0.05)} brackets={A(3, 0.45)} todo={[[5, A(3, 0.72)], [4, A(3, 0.78)], [3, A(3, 0.84)]]} />
    </>
  );
};

const SIX = ['15 26 37 48', '15 26 38 47', '15 27 36 48', '15 27 38 46', '15 28 36 47', '15 28 37 46'];
const COLX = [940, 1145, 1350];

const Sol1Five: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Board
        hl={[2, 3, 4].map((k) => ({ k, c: AMB, s: A(0, 0.55) })).concat([6, 7, 8].map((k) => ({ k, c: BLU, s: A(0, 0.55) })))}
        chords={[
          { a: 1, b: 5, c: GRN, w: 14, s: A(0, 0.2) },
          ...[6, 7, 8].map((k) => ({ a: 2, b: k, c: GREY, w: 6, dash: true, nofill: true, s: A(1, 0.1 + 0.04 * k), e: A(1, 0.42) })),
          { a: 2, b: 6, s: A(1, 0.42), e: A(3, 0) },
          { a: 3, b: 7, c: GREY, w: 6, dash: true, nofill: true, s: A(1, 0.5), e: A(1, 0.66) },
          { a: 3, b: 8, c: GREY, w: 6, dash: true, nofill: true, s: A(1, 0.5), e: A(1, 0.66) },
          { a: 3, b: 7, s: A(1, 0.66), e: A(3, 0) },
          { a: 4, b: 8, s: A(1, 0.78), e: A(3, 0) },
          { a: 2, b: 3, c: RED, w: 8, dash: true, nofill: true, s: A(3, 0.08), e: A(3, 0.3) },
          { a: 3, b: 4, c: RED, w: 8, dash: true, nofill: true, s: A(3, 0.28), e: A(3, 0.5) },
          { a: 2, b: 4, s: A(3, 0.5) },
          { a: 6, b: 7, c: RED, w: 8, dash: true, nofill: true, s: A(4, 0.04), e: A(4, 0.2) },
          { a: 7, b: 8, c: RED, w: 8, dash: true, nofill: true, s: A(4, 0.18), e: A(4, 0.34) },
          { a: 6, b: 8, s: A(4, 0.34) },
          { a: 3, b: 7, s: A(4, 0.62) },
        ]}
      />
      <XMark x={mid(2, 3)[0] + 54} y={mid(2, 3)[1] - 20} s={A(3, 0.12)} e={A(3, 0.3)} />
      <XMark x={mid(3, 4)[0] + 54} y={mid(3, 4)[1] + 20} s={A(3, 0.3)} e={A(3, 0.5)} />
      <XMark x={mid(6, 7)[0] - 54} y={mid(6, 7)[1] + 20} s={A(4, 0.08)} e={A(4, 0.2)} />
      <XMark x={mid(7, 8)[0] - 54} y={mid(7, 8)[1] - 20} s={A(4, 0.2)} e={A(4, 0.34)} />
      <Parts x={880} y={110} parts={[[T`3`, A(1, 0.2)], [T`\times 2`, A(1, 0.48)], [T`\times 1`, A(1, 0.74)], [T`= 6`, A(1, 0.85), GRN]]} />
      {SIX.map((p, i) => (
        <Mini key={p} cx={COLX[i % 3]} cy={i < 3 ? 345 : 565} pairs={p} s={A(1, 0.86) + i * 4} e={A(3, 0)} ok={A(2, 0.2 + 0.08 * i)} sc={0.95} />
      ))}
      <Mini cx={1160} cy={450} pairs="15 24 37 68" s={A(4, 0.6)} sc={0.95} label="same side" />
      <Parts x={880} y={700} parts={[[T`6`, A(4, 0.7)], [T`+ 1`, A(4, 0.8)], [T`= 7`, A(4, 0.9), GRN]]} />
      <Ledger vals={{ 5: [T`7`, A(4, 0.95)] }} />
    </>
  );
};

const OPT: [string, string, string[]][] = [
  ['5–7', '57', ['14 26 38 57', '14 28 36 57']],
  ['5–8', '58', ['14 26 37 58', '14 27 36 58']],
  ['6–8', '68', ['14 25 37 68', '14 27 35 68']],
];

const Sol1Four: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const rays: Ch[] = [];
  for (const a of [2, 3]) for (const b of [5, 6, 7, 8]) rays.push({ a, b, c: VIO, w: 5, dash: true, nofill: true, op: 0.7, s: A(1, 0.45 + 0.04 * (b - 4) + (a - 2) * 0.02), e: A(2, 0) });
  return (
    <>
      <Board
        hl={[2, 3].map((k) => ({ k, c: AMB, s: A(0, 0.6) })).concat([5, 6, 7, 8].map((k) => ({ k, c: BLU, s: A(0, 0.6) })))}
        chords={[{ a: 1, b: 4, c: GRN, w: 14, s: A(0, 0.25) }, { a: 2, b: 3, c: RED, w: 9, dash: true, nofill: true, s: A(1, 0.1) }, ...rays]}
      />
      <XMark x={mid(2, 3)[0] + 54} y={mid(2, 3)[1]} s={A(1, 0.25)} />
      <Tt x={880} y={105} s={A(2, 0.2)} w={580} size={50}>left over: a pair that isn't next door</Tt>
      {OPT.map(([lab, p, fin], i) => (
        <div key={lab}>
          <Mini cx={COLX[i]} cy={440} pairs={`14 ${p}`} s={A(3, 0.2 + 0.2 * i)} label={lab} sc={0.9} />
          {fin.map((q, j) => (
            <Mini key={q} cx={COLX[i] - 52 + 104 * j} cy={620} pairs={q} s={A(4, 0.08 + 0.1 * (i * 2 + j) / 2)} sc={0.47} />
          ))}
        </div>
      ))}
      <Parts x={880} y={720} parts={[[T`3`, A(4, 0.55)], [T`\times 2`, A(4, 0.66)], [T`= 6`, A(4, 0.8), GRN]]} />
      <Ledger vals={{ 5: [T`7`, -10], 4: [T`6`, A(4, 0.86)] }} />
    </>
  );
};

const Sol1Three: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const cards: [string, string, number][] = [['2–4', '13 24 57 68', 0], ['2–5', '13 25 47 68', 1], ['2–7', '13 27 46 58', 2], ['2–8', '13 28 46 57', 3]];
  return (
    <>
      <Board
        hl={[{ k: 2, c: AMB, s: A(0, 0.6) }, ...[4, 5, 6, 7, 8].map((k) => ({ k, c: BLU, s: A(0, 0.6) }))]}
        chords={[{ a: 1, b: 3, c: GRN, w: 14, s: A(0, 0.25) }, { a: 2, b: 6, s: A(1, 0.2), e: A(2, 0) },
          { a: 2, b: 4, s: A(2, 0.05) },
          { a: 5, b: 6, c: RED, w: 8, dash: true, nofill: true, s: A(2, 0.2), e: A(2, 0.34) },
          { a: 7, b: 8, c: RED, w: 8, dash: true, nofill: true, s: A(2, 0.2), e: A(2, 0.34) },
          { a: 5, b: 8, c: RED, w: 8, dash: true, nofill: true, s: A(2, 0.34), e: A(2, 0.48) },
          { a: 6, b: 7, c: RED, w: 8, dash: true, nofill: true, s: A(2, 0.34), e: A(2, 0.48) },
          { a: 5, b: 7, s: A(2, 0.5), e: A(3, 0) },
          { a: 6, b: 8, s: A(2, 0.5), e: A(3, 0) }]}
      />
      <Tt x={1157} y={120} s={A(1, 0.3)} center size={48}>2–6: 2 ways</Tt>
      <Mini cx={1055} cy={310} pairs="13 26 47 58" s={A(1, 0.4)} sc={0.9} />
      <Mini cx={1260} cy={310} pairs="13 26 48 57" s={A(1, 0.55)} sc={0.9} />
      <XMark x={mid(5, 6)[0] - 54} y={mid(5, 6)[1] + 20} s={A(2, 0.2)} e={A(2, 0.34)} />
      <XMark x={mid(6, 7)[0] - 54} y={mid(6, 7)[1] + 20} s={A(2, 0.34)} e={A(2, 0.48)} />
      {cards.map(([lab, p, i]) => (
        <div key={lab}>
          <Tt x={930 + 155 * i} y={462} s={A(2, 0.55 + 0.1 * i)} center size={46}>{lab}</Tt>
          <Mini cx={930 + 155 * i} cy={585} pairs={p} s={A(2, 0.55 + 0.1 * i)} sc={0.7} sub="1 way" />
        </div>
      ))}
      <Parts x={880} y={750} parts={[[T`2`, A(3, 0.1)], [T`+ 4`, A(3, 0.3)], [T`= 6`, A(3, 0.55), GRN]]} />
      <Ledger vals={{ 5: [T`7`, -10], 4: [T`6`, -10], 3: [T`6`, A(3, 0.62)] }} />
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const end = scene.lines[1].from + scene.lines[1].frames - 12;
  return (
    <>
      <Board chords={OTHERS.map((k) => ({ a: 1, b: k, c: GRN, w: 6, nofill: true, op: 0.85, s: -10 }))} hl={[{ k: 1, c: GRN, s: -10 }]} />
      <Ledger vals={{ 5: [T`7`, -10], 4: [T`6`, -10], 3: [T`6`, -10], 6: [T`6`, A(0, 0.2)], 7: [T`6`, A(0, 0.32)] }} brackets={A(0, 0.1)} />
      <Parts x={880} y={190} parts={[[T`6`, A(0, 0.48)], [T`+ 6`, A(0, 0.58)], [T`+ 7`, A(0, 0.68)], [T`+ 6`, A(0, 0.78)], [T`+ 6`, A(0, 0.88)]]} size={64} />
      <Tx x={880} y={290} s={A(1, 0.12)} tex={T`= 31`} size={90} color={GRN} />
      <Tx x={880} y={450} s={A(1, 0.45)} tex={T`\dfrac{31}{105}`} size={100} />
      <Answer x={1250} y={640} value="B" start={end} chime={CHIME} />
      <Confetti x={1250} y={560} start={end} seed={4} />
    </>
  );
};

const Sol2Start: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const steps = Array.from({ length: 8 }, (_, j) => j + 1);
  const st = (j: number) => A(2, 0.08 + 0.06 * (j - 1));
  const chords: Ch[] = [{ a: 1, b: 2, c: RED, w: 12, s: A(1, 0.1), e: A(2, 0.06) }];
  const arcs: ArcT[] = [{ a: 1, b: 2, c: RED, s: A(1, 0.1), e: A(2, 0.06) }];
  for (const j of steps) {
    const b = (j % 8) + 1;
    const e = j === 8 ? A(3, 0) : st(j + 1);
    chords.push({ a: j, b, c: RED, w: 12, s: st(j), e });
    arcs.push({ a: j, b, c: RED, s: st(j), e });
  }
  chords.push({ a: 1, b: 2, c: RED, w: 12, s: A(3, 0.4) }, { a: 3, b: 4, c: RED, w: 12, s: A(3, 0.4) }, { a: 5, b: 7, s: A(3, 0.5) }, { a: 6, b: 8, s: A(3, 0.5) });
  arcs.push({ a: 1, b: 2, c: RED, s: A(3, 0.4) }, { a: 3, b: 4, c: RED, s: A(3, 0.4) });
  return (
    <>
      <Board chords={chords} arcs={arcs} />
      <Parts x={880} y={110} parts={[[T`105`, A(0, 0.05)], [T`-`, A(0, 0.5), RED]]} size={64} />
      <Tt x={880} y={200} s={A(0, 0.5)} size={50} color={RED}>pairings with a neighbor pair</Tt>
      <Parts x={880} y={290} parts={[[T`5`, A(1, 0.45)], [T`\times 3`, A(1, 0.65)], [T`= 15`, A(1, 0.85), GRN]]} />
      {steps.map((j) => (
        <Tx key={j} x={880} y={410} s={st(j)} e={j === 8 ? INF : st(j + 1)} tex={T`\text{neighbor pair } ${j} \text{ of } 8`} size={54} color={RED} />
      ))}
      <Parts x={880} y={530} parts={[[T`8`, A(2, 0.62)], [T`\times 15`, A(2, 0.72)], [T`= 120`, A(2, 0.86), AMB]]} />
      <Tx x={880} y={620} s={A(3, 0.2)} tex={T`120 > 105`} size={84} color={AMB} />
      <Chip x={880} y={735} s={A(3, 0.45)} color={AMB} soft size={48}>removed twice</Chip>
    </>
  );
};

const CX1 = 880;
const CX2 = 980;
const CX3 = 1385;
const CX4 = 1650;
const Sol2Fix: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const end = scene.lines[7].from + scene.lines[7].frames - 12;
  const g6 = A(7, 0);
  const caps: ArcT[] = [];
  for (const [a, b] of [[3, 4], [4, 5], [5, 6], [6, 7], [7, 8]]) caps.push({ a, b, c: VIO, op: 0.22, s: A(0, 0.2 + 0.07 * (a - 3)), e: A(1, 0) });
  const par = (k: number) => (k % 2 === 1 ? BLU : AMB);
  const Rw = (y: number, k: number, s: number, ch: [string, number, string?] | null, chp: [string, number] | null, ch2: [string, number, number] | null, rest: [string, number] | null, tot: [string, number, string] | null) => (
    <>
      <Tx x={CX1} y={y} s={s} tex={`${k}`} size={56} />
      {ch && <Tx x={CX2} y={y} s={ch[1]} e={ch2 ? ch2[1] : INF} tex={ch[0]} size={56} />}
      {ch2 && <Tx x={CX2} y={y} s={ch2[1]} tex={ch2[0]} size={56} />}
      {chp && <Tx x={CX2} y={y} s={chp[1]} tex={chp[0]} size={56} />}
      {rest && <Tx x={CX3} y={y} s={rest[1]} tex={rest[0]} size={56} />}
      {tot && <Tx x={CX4} y={y} s={tot[1]} tex={tot[0]} size={56} color={tot[2]} />}
    </>
  );
  return (
    <>
      <Win to={g6 + 4}>
        <Board
          arcs={[
            { a: 1, b: 2, c: RED, s: A(0, 0.06), e: A(1, 0) },
            ...caps,
            { a: 1, b: 2, c: RED, s: A(4, 0.1), e: A(6, 0) },
            { a: 4, b: 5, c: RED, s: A(4, 0.2), e: A(6, 0) },
            { a: 6, b: 7, c: RED, s: A(4, 0.3), e: A(6, 0) },
            { a: 1, b: 2, c: RED, s: A(6, 0.05), e: A(6, 0.55), op: 0.3 },
          ]}
          chords={[
            { a: 1, b: 2, c: RED, w: 12, s: A(0, 0.06), e: A(1, 0) },
            { a: 1, b: 2, c: RED, w: 12, s: A(4, 0.1), e: A(6, 0) },
            { a: 4, b: 5, c: RED, w: 12, s: A(4, 0.2), e: A(6, 0) },
            { a: 6, b: 7, c: RED, w: 12, s: A(4, 0.3), e: A(6, 0) },
            ...[[1, 2], [3, 4], [5, 6], [7, 8]].map(([a, b]) => ({ a, b, c: RED, w: 12, s: A(6, 0.2), e: A(6, 0.55) })),
            ...[[2, 3], [4, 5], [6, 7], [8, 1]].map(([a, b]) => ({ a, b, c: RED, w: 12, s: A(6, 0.55) })),
          ]}
          hl={[
            { k: 3, c: GRN, ring: true, s: A(4, 0.6), e: A(6, 0) },
            { k: 8, c: GRN, ring: true, s: A(4, 0.6), e: A(6, 0) },
            ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => ({ k, c: par(k), s: A(5, 0.2), e: A(6, 0) })),
          ]}
        />
        <XMark x={mid(2, 3)[0] + 50} y={mid(2, 3)[1]} s={A(0, 0.6)} e={A(1, 0)} size={60} />
        <XMark x={mid(8, 1)[0] - 50} y={mid(8, 1)[1]} s={A(0, 0.62)} e={A(1, 0)} size={60} />
        <Chip x={350} y={560} s={A(4, 0.55)} e={A(6, 0)} color={VIO} soft size={42}>4 · even</Chip>
        <Chip x={560} y={148} s={A(4, 0.55)} e={A(6, 0)} color={VIO} soft size={44}>2 · even</Chip>
        <Tt x={870} y={700} s={A(5, 0.2)} e={A(6, 0)} size={44} color={BLU}>odd people: 1 3 5 7</Tt>
        <Tt x={870} y={760} s={A(5, 0.3)} e={A(6, 0)} size={44} color={AMB}>even people: 2 4 6 8</Tt>
        <Cd x={840} y={100} w={1020} h={560} />
        <Tt x={CX1 - 20} y={118} s={-10} size={38} color={C.muted}>fixed</Tt>
        <Tt x={CX2} y={118} s={-10} size={38} color={C.muted}>ways to choose</Tt>
        <Tt x={CX3 - 20} y={118} s={-10} size={38} color={C.muted}>rest pair up</Tt>
        <Tt x={CX4} y={118} s={-10} size={38} color={C.muted}>total</Tt>
        {Rw(190, 1, -10, [T`8`, -10], null, null, [T`15`, -10], [T`-120`, -10, RED])}
        {Rw(310, 2, A(0, 0.1), [T`8 \times 5 = 40`, A(0, 0.75)], null, [T`40 \div 2 = 20`, A(1, 0.2), 0], [T`3`, A(1, 0.62)], [T`+60`, A(2, 0.55), OK])}
        {Rw(440, 3, A(4, 0.5), null, [T`4 \times 4 = 16`, A(5, 0.6)], null, [T`1`, A(5, 0.8)], [T`-16`, A(5, 0.88), RED])}
        {Rw(560, 4, A(6, 0.1), null, [T`2`, A(6, 0.7)], null, [T`1`, A(6, 0.74)], [T`+2`, A(6, 0.8), OK])}
        <Tx x={880} y={690} s={A(2, 0.12)} e={A(3, 0)} tex={T`20 \times 3 = 60`} size={64} color={OK} />
        <Tx x={880} y={470} s={A(3, 0.45)} e={A(4, 0)} tex={T`-3 + 3 - 1 = -1`} size={64} color={RED} />
        <Mini cx={1000} cy={735} pairs="12 34 56 78" red s={A(6, 0.6)} sc={0.85} />
        <Mini cx={1260} cy={735} pairs="23 45 67 18" red s={A(6, 0.68)} sc={0.85} />
        <Tx x={1450} y={700} s={A(6, 0.82)} tex={T`2 \text{ rings}`} size={56} color={OK} />
      </Win>
      <Parts x={880} y={170} parts={[[T`105`, A(7, 0.05)], [T`- 120`, A(7, 0.2), RED], [T`+ 60`, A(7, 0.34), OK], [T`- 16`, A(7, 0.48), RED], [T`+ 2`, A(7, 0.62), OK], [T`= 31`, A(7, 0.8), GRN]]} size={66} />
      <Chime start={end} />
      <Cd x={880} y={560} w={980} h={150} s={A(8, 0.1)} color={GRN} />
      <Tt x={920} y={604} s={A(8, 0.12)} size={52} color={GRN} weight={900}>Bigger table → subtract, then fix</Tt>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const rays: Ch[] = [
    { a: 1, b: 2, c: RED, w: 8, dash: true, nofill: true, s: A(0, 0.5) },
    { a: 1, b: 8, c: RED, w: 8, dash: true, nofill: true, s: A(0, 0.5) },
    ...OTHERS.map((k) => ({ a: 1, b: k, c: GRN, w: 6, nofill: true, s: A(0, 0.55), op: 0.85 })),
  ];
  const e0 = A(2, 0);
  return (
    <>
      <Win to={e0 + 4}>
        <Board chords={rays} hl={[{ k: 1, c: GRN, s: A(0, 0.4) }]} />
        <XMark x={out(2)[0]} y={out(2)[1]} s={A(0, 0.56)} size={64} />
        <XMark x={out(8)[0]} y={out(8)[1]} s={A(0, 0.6)} size={64} />
      </Win>
      <Win to={A(2, 0)}>
        <Cd x={860} y={130} w={1000} h={470} color={RED} />
        <Chip x={890} y={160} s={-6} color={RED} size={52}>A</Chip>
        <Tx x={1000} y={150} s={-6} tex={T`\dfrac{625}{2401} = \dfrac{5}{7} \times \dfrac{5}{7} \times \dfrac{5}{7} \times \dfrac{5}{7}`} size={56} e={A(1, 0.5)} />
        <Tx x={1000} y={150} s={A(1, 0.5)} tex={T`\dfrac{625}{2401} = \dfrac{5}{7} \,\textcolor{#ef4343}{\cancel{\times}}\, \dfrac{5}{7} \,\textcolor{#ef4343}{\cancel{\times}}\, \dfrac{5}{7} \,\textcolor{#ef4343}{\cancel{\times}}\, \dfrac{5}{7}`} size={56} />
        <Chip x={900} y={330} s={A(0, 0.55)} e={A(1, 0)} color={OK} soft size={52}>one person: 5/7 ✓</Chip>
        <Tt x={900} y={430} s={A(1, 0.15)} size={52} color={RED} w={900}>the pairs affect each other</Tt>
      </Win>
      <Win from={A(2, 0)} to={A(3, 0)}>
        <Cd x={860} y={130} w={1000} h={500} color={RED} />
        <Chip x={890} y={160} s={A(2, 0)} color={RED} size={52}>C</Chip>
        <Tx x={1000} y={150} s={A(2, 0)} tex={T`\dfrac{12}{35} = \dfrac{36}{105}`} size={64} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 930 440 Q 1295 640 1660 440" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} pathLength={1} strokeDashoffset={1 - ease(useCurrentFrame(), A(2, 0.55), 18)} />
        </svg>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 930 + 105 * (k - 1) - 40, top: 400, width: 80, height: 80, boxSizing: 'border-box', borderRadius: '50%', background: k === 1 || k === 8 ? VIO : '#fff', border: `5px solid ${k === 1 || k === 8 ? VIO : GREY}`, color: k === 1 || k === 8 ? '#fff' : '#6b7280', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
        ))}
        <Tt x={1295} y={540} s={A(2, 0.7)} center size={46} color={C.ink}>allowed in a row, not at a round table</Tt>
      </Win>
      <Win from={A(3, 0)} to={A(4, 0)}>
        <Cd x={860} y={130} w={1000} h={480} color={RED} />
        <Chip x={890} y={160} s={A(3, 0)} color={RED} size={52}>D</Chip>
        <Tx x={1000} y={150} s={A(3, 0)} tex={T`\dfrac{3}{7} = \dfrac{45}{105}`} size={64} />
        <Tx x={900} y={340} s={A(3, 0.35)} tex={T`105 - 120 + 60 = 45`} size={64} />
        <Tx x={900} y={450} s={A(3, 0.65)} tex={T`\textcolor{#ef4343}{-\,16 + 2}\ \text{ missing}`} size={56} />
      </Win>
      <Win from={A(4, 0)}>
        <Cd x={860} y={130} w={1000} h={500} color={RED} />
        <Chip x={890} y={160} s={A(4, 0)} color={RED} size={52}>E</Chip>
        <Tx x={1000} y={150} s={A(4, 0)} tex={T`\dfrac{74}{105}`} size={64} />
        <Tt x={900} y={330} s={A(4, 0.3)} size={50}>at least one neighbor pair</Tt>
        <Tx x={900} y={430} s={A(4, 0.62)} tex={T`74 + 31 = 105`} size={68} />
      </Win>
    </>
  );
};

const VSTM = (
  <div style={{ position: 'absolute', left: 860, top: 120, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35 }}>
    Six people sit evenly spaced around a round table. They are split into 3 random pairs.
  </div>
);

const Variant: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Board n={6} />
      <div style={{ opacity: ease(f, A(0, 0.1), 10) }}>{VSTM}</div>
      <Tt x={880} y={440} s={A(1, 0.2)} size={62} color={VIO} weight={900}>15 pairings, equally likely</Tt>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board n={6} />
    <div style={{ position: 'absolute', left: 860, top: 120, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>
      Six people sit evenly spaced around a round table. They are split into 3 random pairs, with all 15 pairings equally likely.{' '}
      <span style={{ color: VIO, fontWeight: 800 }}>What is the probability that nobody is paired with a neighbor?</span>
    </div>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1360px 690px' }}>
      <Countdown scene={scene} seconds={5} x={1360} y={690} tick={TICK} />
    </div>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const end = scene.lines[3].from + scene.lines[3].frames - 12;
  const X = [990, 1250, 1510, 1770];
  return (
    <>
      <Board
        n={6}
        chords={[
          { a: 1, b: 4, c: GRN, w: 14, s: A(0, 0.15), e: A(1, 0) },
          { a: 2, b: 5, s: A(0, 0.4), e: A(0, 0.66) },
          { a: 3, b: 6, s: A(0, 0.4), e: A(0, 0.66) },
          { a: 2, b: 6, s: A(0, 0.66), e: A(1, 0) },
          { a: 3, b: 5, s: A(0, 0.66), e: A(1, 0) },
          { a: 1, b: 3, c: GRN, w: 14, s: A(1, 0.1), e: A(2, 0) },
          { a: 2, b: 5, s: A(1, 0.3), e: A(2, 0) },
          { a: 4, b: 6, s: A(1, 0.3), e: A(2, 0) },
          { a: 1, b: 5, c: GRN, w: 14, s: A(2, 0.1), e: A(3, 0) },
          { a: 2, b: 4, s: A(2, 0.3), e: A(3, 0) },
          { a: 3, b: 6, s: A(2, 0.3), e: A(3, 0) },
        ]}
      />
      <Mini n={6} cx={X[0]} cy={280} pairs="14 25 36" s={A(0, 0.5)} sc={0.9} />
      <Mini n={6} cx={X[1]} cy={280} pairs="14 26 35" s={A(0, 0.72)} sc={0.9} />
      <Tt x={(X[0] + X[1]) / 2} y={400} s={A(0, 0.8)} center size={52} color={GRN}>2 ways</Tt>
      <Mini n={6} cx={X[2]} cy={280} pairs="13 25 46" s={A(1, 0.5)} sc={0.9} />
      <Tt x={X[2]} y={400} s={A(1, 0.6)} center size={52} color={GRN}>1 way</Tt>
      <Mini n={6} cx={X[3]} cy={280} pairs="15 24 36" s={A(2, 0.5)} sc={0.9} />
      <Tt x={X[3]} y={400} s={A(2, 0.6)} center size={52} color={GRN}>1 way</Tt>
      <Parts x={920} y={500} parts={[[T`2`, A(3, 0.15)], [T`+ 1`, A(3, 0.3)], [T`+ 1`, A(3, 0.42)], [T`= 4`, A(3, 0.55), GRN]]} size={72} />
      <Tx x={920} y={620} s={A(3, 0.78)} tex={T`\text{probability} = \dfrac{4}{15}`} size={76} color={GRN} />
      <Chime start={end} />
      <Confetti x={1400} y={600} start={end} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board hl={[{ k: 1, c: GRN, s: A(0, 0.15) }]} chords={OTHERS.map((k, j) => ({ a: 1, b: k, c: GRN, w: 8, nofill: true, op: 0.9, s: A(0, 0.2 + 0.1 * j) }))} />
      <Cd x={880} y={230} w={900} h={170} s={A(0, 0.1)} color={GRN} />
      <Tt x={930} y={275} s={A(0, 0.12)} size={56} color={GRN} weight={900}>Follow one person's partner</Tt>
      <Cd x={880} y={470} w={900} h={170} s={A(1, 0.1)} color={RED} />
      <Tt x={930} y={515} s={A(1, 0.12)} size={56} color={RED} weight={900}>Subtract, then fix the repeats</Tt>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-start': Sol1Start,
  'sol1-five': Sol1Five,
  'sol1-four': Sol1Four,
  'sol1-three': Sol1Three,
  'sol1-total': Sol1Total,
  'sol2-start': Sol2Start,
  'sol2-fix': Sol2Fix,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the numbered 8-person table, one red neighbor pair, three purple pairs. No answer, no choices.
export const Thumb: React.FC = () => {
  const k = 0.78;
  const q = (i: number): [number, number] => [330 + (P8[i - 1][0] - CX) * k, 330 + (P8[i - 1][1] - CY) * k];
  const L = (a: number, b: number, c: string, w: number) => <line key={`${a}${b}`} x1={q(a)[0]} y1={q(a)[1]} x2={q(b)[0]} y2={q(b)[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who Sits</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Where?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={330} cy={330} r={200 * k} fill="#f3e3c7" stroke="#c9a86a" strokeWidth={8} />
          {L(3, 5, VIO, 12)}
          {L(4, 7, VIO, 12)}
          {L(6, 8, VIO, 12)}
          {L(1, 2, RED, 20)}
        </svg>
        {Array.from({ length: 8 }, (_, i) => i + 1).map((i) => {
          const red = i <= 2;
          return (
            <div key={i} style={{ position: 'absolute', left: q(i)[0] - 46, top: q(i)[1] - 46, width: 92, height: 92, boxSizing: 'border-box', borderRadius: '50%', background: red ? RED : VIO, border: '6px solid #fff', boxShadow: `0 0 0 5px ${red ? RED : VIO}`, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i}</div>
          );
        })}
      </div>
    </ThumbFrame>
  );
};
