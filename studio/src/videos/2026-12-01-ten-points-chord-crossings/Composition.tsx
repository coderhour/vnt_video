import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-ten-points-chord-crossings';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = C.amber;
const MUT = C.muted;
const OK = C.green;
const GREY = '#9aa1b0';
const T = String.raw;

type Pt = [number, number];
type Geo = { cx: number; cy: number; r: number; n: number };
const pt = (g: Geo, k: number): Pt => {
  const th = (-90 + (360 / g.n) * (k - 1)) * (Math.PI / 180);
  return [g.cx + g.r * Math.cos(th), g.cy + g.r * Math.sin(th)];
};
const inter = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0];
  const b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};

const useO = (t: number, out?: number, dur = 10) => {
  const f = useCurrentFrame();
  return ease(f, t, dur) * (out === undefined ? 1 : fadeTo(f, out, 0, dur));
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

// ---------- the sample pairing S ----------
const S_PAIRS: [number, number][] = [[1, 6], [2, 4], [3, 8], [5, 7], [9, 10]];
const S_CROSS: [[number, number], [number, number]][] = [[[1, 6], [3, 8]], [[1, 6], [5, 7]], [[2, 4], [3, 8]]];

// ---------- big circle ----------
type Ch = { a: number; b: number; t: number; out?: number; color?: string; w?: number; op?: number; op2?: number; op2T?: number; dur?: number };
type Dot = { a: [number, number]; b: [number, number]; t: number; out?: number; pulse?: number; r?: number };
type Glow = { k: number; t: number; out?: number; color?: string };

const Circ: React.FC<{
  g: Geo;
  chords?: Ch[];
  dots?: Dot[];
  glow?: Glow[];
  dim?: { t: number; keep: number[] };
  labels?: boolean;
  lsz?: number;
  op?: number;
  thick?: number;
}> = ({ g, chords = [], dots = [], glow = [], dim, labels = true, lsz = 46, op = 1, thick = 1 }) => {
  const f = useCurrentFrame();
  const dimOf = (k: number) => (dim && !dim.keep.includes(k) ? 1 - 0.75 * ease(f, dim.t, 10) : 1);
  return (
    <Svg>
      <g opacity={op}>
        <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke={INK} strokeWidth={4 * thick} />
        {chords.map((c, i) => {
          if (f < c.t) return null;
          const [x1, y1] = pt(g, c.a);
          const [x2, y2] = pt(g, c.b);
          const p = ease(f, c.t, c.dur ?? 20);
          const base = c.op2T !== undefined && f >= c.op2T ? 1 - (1 - (c.op2 ?? 0.2)) * ease(f, c.op2T, 10) : 1;
          const o = (c.out === undefined ? 1 : fadeTo(f, c.out, 0, 6)) * (c.op ?? 1) * base;
          if (o <= 0) return null;
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c.color ?? VIO} strokeWidth={(c.w ?? 7) * thick} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={o} />
          );
        })}
        {glow.map((gl, i) => {
          const o = useO(gl.t, gl.out);
          if (o <= 0) return null;
          const [x, y] = pt(g, gl.k);
          return <circle key={i} cx={x} cy={y} r={30} fill={gl.color ?? AMB} fillOpacity={0.3 * o} stroke={gl.color ?? AMB} strokeWidth={6} opacity={o} />;
        })}
        {range(g.n).map((i) => {
          const [x, y] = pt(g, i + 1);
          return <circle key={i} cx={x} cy={y} r={14 * thick} fill={INK} opacity={dimOf(i + 1)} />;
        })}
        {labels &&
          range(g.n).map((i) => {
            const [x, y] = pt(g, i + 1);
            const [lx, ly] = [g.cx + ((x - g.cx) * (g.r + lsz + 12)) / g.r, g.cy + ((y - g.cy) * (g.r + lsz + 12)) / g.r];
            return (
              <text key={i} x={lx} y={ly + lsz * 0.35} textAnchor="middle" fontSize={lsz} fontWeight={800} fill={INK} opacity={dimOf(i + 1)}>
                {i + 1}
              </text>
            );
          })}
        {dots.map((d, i) => {
          if (f < d.t) return null;
          const [x, y] = inter(pt(g, d.a[0]), pt(g, d.a[1]), pt(g, d.b[0]), pt(g, d.b[1]));
          const o = (d.out === undefined ? 1 : fadeTo(f, d.out, 0, 8)) * ease(f, d.t, 6);
          const s = Math.min(pop(f, d.t), 1.1);
          const pr = d.pulse !== undefined && f >= d.pulse ? ((f - d.pulse) % 36) / 36 : -1;
          return (
            <g key={i} opacity={o}>
              {pr >= 0 && <circle cx={x} cy={y} r={14 + 34 * pr} fill="none" stroke={GRN} strokeWidth={6} opacity={1 - pr} />}
              <circle cx={x} cy={y} r={(d.r ?? 15) * s * thick} fill={GRN} stroke="#fff" strokeWidth={3} />
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

const BIG: Geo = { cx: 960, cy: 450, r: 300, n: 10 };
const sChords = (t0: number, step = 0, extra: Partial<Ch> = {}): Ch[] => S_PAIRS.map(([a, b], i) => ({ a, b, t: t0 + i * step, ...extra }));
const sDots = (t0: number, step = 0, extra: Partial<Dot> = {}): Dot[] => S_CROSS.map(([a, b], i) => ({ a, b, t: t0 + i * step, ...extra }));

// ---------- four-point mini circle ----------
const OFF: Pt[] = [[30, -167], [167, 30], [-85, 147], [-160, -58]];
const JOINS: [number, number][][] = [[[0, 1], [2, 3]], [[1, 2], [3, 0]], [[0, 2], [1, 3]]];
type JoinSpec = { j: number; t: number; out?: number; color?: string; colorT?: number; color2?: string; dotT?: number; tag?: string; tagT?: number; tagColor?: string; dur?: number };

const Mini: React.FC<{ cx: number; cy: number; s?: number; labels?: string[]; joins: JoinSpec[]; t: number; out?: number; box?: { t: number; out?: number } }> = ({
  cx, cy, s = 1, labels = ['A', 'B', 'C', 'D'], joins, t, out, box,
}) => {
  const f = useCurrentFrame();
  const o = useO(t, out);
  if (o <= 0) return null;
  const P = OFF.map(([x, y]): Pt => [cx + x * s, cy + y * s]);
  const lsz = 48;
  const bo = box ? useO(box.t, box.out) : 0;
  return (
    <Svg>
      <g opacity={o}>
        {box && bo > 0 && <rect x={cx - 235 * s} y={cy - 215 * s - 20} width={470 * s} height={430 * s + 100} rx={30} fill={GRN} fillOpacity={0.08 * bo} stroke={GRN} strokeWidth={6} opacity={bo} />}
        <circle cx={cx} cy={cy} r={170 * s} fill="none" stroke={INK} strokeWidth={4} />
        {joins.map((jn, i) => {
          if (f < jn.t) return null;
          const jo = jn.out === undefined ? 1 : fadeTo(f, jn.out, 0, 4);
          if (jo <= 0) return null;
          const col = jn.colorT !== undefined && f >= jn.colorT ? jn.color2 ?? VIO : jn.color ?? VIO;
          const p = ease(f, jn.t, jn.dur ?? 18);
          const ch = JOINS[jn.j];
          const dotP = jn.dotT !== undefined && f >= jn.dotT ? inter(P[ch[0][0]], P[ch[0][1]], P[ch[1][0]], P[ch[1][1]]) : null;
          return (
            <g key={i} opacity={jo}>
              {ch.map(([a, b], k) => (
                <line key={k} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
              ))}
              {dotP && <circle cx={dotP[0]} cy={dotP[1]} r={16 * Math.min(pop(f, jn.dotT!), 1.1)} fill={GRN} stroke="#fff" strokeWidth={3} />}
              {jn.tag && jn.tagT !== undefined && f >= jn.tagT && (
                <g transform={`translate(${cx} ${cy + 147 * s + 100}) scale(${Math.min(pop(f, jn.tagT), 1.06)})`}>
                  <rect x={-110} y={-34} width={220} height={68} rx={34} fill={jn.tagColor ?? GREY} />
                  <text y={17} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">{jn.tag}</text>
                </g>
              )}
            </g>
          );
        })}
        {P.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={13} fill={INK} />
        ))}
        {OFF.map(([x, y], i) => {
          const m = Math.hypot(x, y);
          const d = m * s + 46;
          return (
            <text key={i} x={cx + (x / m) * d} y={cy + (y / m) * d + lsz * 0.35} textAnchor="middle" fontSize={lsz} fontWeight={800} fill={INK}>
              {labels[i]}
            </text>
          );
        })}
      </g>
    </Svg>
  );
};

/** Three mini circles in a row, one join each. mode: 'cross' tags the criss-cross one, 'miss' the next-door ones (green). */
const Trio: React.FC<{ cy: number; s?: number; xs?: number[]; t: number[]; tagT?: number[]; out?: number; missGreen?: boolean; labels?: string[]; boxT?: number[]; boxOut?: (number | undefined)[] }> = ({
  cy, s = 1, xs = [480, 960, 1440], t, tagT, out, missGreen, labels, boxT, boxOut,
}) => {
  const tags = ['miss', 'miss', 'crosses'];
  return (
    <>
      {[0, 1, 2].map((j) => {
        const miss = j < 2;
        const col = missGreen ? (miss ? GRN : GREY) : miss ? GREY : VIO;
        return (
          <Mini
            key={j}
            cx={xs[j]}
            cy={cy}
            s={s}
            labels={labels}
            t={t[j]}
            out={out}
            box={boxT ? { t: boxT[j], out: boxOut?.[j] } : undefined}
            joins={[{ j, t: t[j] + 2, color: VIO, colorT: tagT ? tagT[j] : undefined, color2: col, dotT: !miss && !missGreen && tagT ? tagT[j] : undefined, tag: tags[j], tagT: tagT ? tagT[j] : undefined, tagColor: col }]}
          />
        );
      })}
    </>
  );
};

// ---------- text helpers ----------
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; t: number; out?: number }> = ({ x, y, tex, size = 64, color = INK, t, out }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TxtAt: React.FC<{ x: number; y: number; t: number; out?: number; size?: number; color?: string; weight?: number; align?: 'center' | 'left'; children: React.ReactNode }> = ({ x, y, t, out, size = 48, color = INK, weight = 800, align = 'center', children }) => {
  const o = useO(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%) translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, textAlign: align }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; t: number; out?: number; bg?: string; fg?: string; size?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, t, out, bg = GRN, fg = '#fff', size = 64, strike, children }) => {
  const f = useCurrentFrame();
  const o = useO(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(pop(f, t), 1.06)})`, opacity: o, whiteSpace: 'nowrap', background: bg, color: fg, borderRadius: 999, padding: '8px 38px', fontSize: size, fontWeight: 900, textDecoration: strike ? 'line-through' : 'none', textDecorationThickness: 8, textDecorationColor: RED, boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

// ---------- question card & choices ----------
const QS = [
  'Ten points sit on a circle.',
  'They are split at random into five pairs. Every pairing is equally likely.',
  'Each pair is joined by a chord, so we get five chords.',
  'What is the expected number of pairs of chords that cross each other?',
];
const QText: React.FC<{ t: number[]; x?: number; y?: number; w?: number; size?: number }> = ({ t, x = 80, y = 135, w = 920, size = 42 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', fontSize: size, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {QS.map((q, i) => (
        <div key={i} style={{ opacity: ease(f, t[i], 10), fontWeight: i === 3 ? 900 : 700, color: i === 3 ? INK : '#555', marginTop: i ? 8 : 0 }}>
          {q}
        </div>
      ))}
    </div>
  );
};

const CH = [T`\dfrac{5}{3}`, T`2`, T`\dfrac{5}{2}`, T`\dfrac{10}{3}`, T`5`];
const CRow: React.FC<{ x: number; y: number; w: number; t: number[]; size?: number; glowD?: number; soft?: boolean; gap?: number }> = ({ x, y, w, t, size = 56, glowD, soft, gap = 14 }) => {
  const f = useCurrentFrame();
  const g = glowD === undefined ? 0 : ease(f, glowD, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap, transform: 'translateY(-50%)' }}>
      {CH.map((c, i) => {
        const e = i === 3 ? g : 0;
        return (
          <div
            key={i}
            style={{
              opacity: ease(f, t[i], 10) * (soft && i !== 3 ? 0.55 : 1),
              background: e > 0 ? OK : C.card,
              color: e > 0 ? '#fff' : INK,
              borderRadius: 18,
              padding: '8px 18px',
              lineHeight: 1.1,
              fontSize: size,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              boxShadow: e > 0 ? '0 10px 30px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)',
              transform: `translateY(${(1 - ease(f, t[i], 10)) * 20}px) scale(${1 + e * 0.08})`,
            }}
          >
            <span style={{ color: e > 0 ? '#fff' : MUT, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ================= scenes =================
const Intro: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const step = (j: number, t: number, out?: number): JoinSpec => ({ j, t, out, dur: 1 });
  return (
    <>
      <Mini
        cx={960}
        cy={400}
        s={1.4}
        t={0}
        out={a(1, 0)}
        joins={[step(0, a(0, 0.05), a(0, 0.3)), step(1, a(0, 0.3), a(0, 0.55)), { j: 2, t: a(0, 0.55), out: a(0, 0.8), dur: 1, dotT: a(0, 0.55) }, step(0, a(0, 0.8), a(1, 0))]}
      />
      <Trio cy={390} t={[a(1, 0.05), a(1, 0.08), a(1, 0.11)]} tagT={[a(1, 0.3), a(1, 0.4), a(1, 0.5)]} />
      <Chip x={960} y={790} t={a(1, 0.55)} size={76}>1 in 3</Chip>
    </>
  );
};

const QG: Geo = { cx: 1400, cy: 450, r: 280, n: 10 };
const Question: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const glow = range(10).map((i) => ({ k: i + 1, t: a(0, 0.3) + i * 3, color: GRN, out: a(0, 0.3) + i * 3 + 14 }));
  return (
    <>
      <QText t={[a(0, 0.05), a(0, 0.1), a(0, 0.15), a(0, 0.2)]} />
      <Circ g={QG} lsz={44} glow={glow} chords={sChords(a(1, 0.3), 14).map((c, i) => ({ ...c, t: i < 3 ? a(1, 0.35 + 0.2 * i) : a(2, 0.15 + 0.3 * (i - 3)) }))} dots={sDots(a(3, 0.3), 12, { pulse: a(3, 0.45) })} />
      <Chip x={540} y={780} t={a(2, 0.7)} out={a(4, 0)} size={48} bg={VIO}>5 chords</Chip>
      <CRow x={80} y={760} w={920} t={[a(4, 0.1), a(4, 0.35), a(4, 0.6), a(5, 0.1), a(5, 0.4)]} />
    </>
  );
};

const AG = BIG;
const Asked: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const times = [a(1, 0.25), a(1, 0.5), a(1, 0.75)];
  const n = times.filter((x) => f >= x).length;
  return (
    <>
      <Circ g={AG} chords={sChords(0).map((c) => ({ ...c, op2T: a(2, 0.1), op2: c.a === 1 ? 1 : 0.3 }))} dots={sDots(0).map((d, i) => ({ ...d, t: times[i], out: a(2, 0.1) }))} />
      <TxtAt x={290} y={450} t={a(1, 0.1)} out={a(2, 0)} size={56} color={GRN}>crossings: {n}</TxtAt>
      <Chip x={1650} y={300} t={a(2, 0.3)} out={a(3, 0)} bg={VIO} size={48}>1 chord per point</Chip>
      <div style={{ position: 'absolute', left: 1400, top: 230, width: 460, boxSizing: 'border-box', textAlign: 'center', background: C.card, borderRadius: 28, padding: '18px 24px', fontSize: 48, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', ...fadeUp(f, a(3, 0.1)), opacity: ease(f, a(3, 0.1), 12) }}>
        <span style={{ color: GRN }}>expected</span> =<br />average over<br />all pairings
      </div>
    </>
  );
};

const TG: Geo = { cx: 1590, cy: 440, r: 180, n: 10 };
const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <QText t={[0, 0, 0, 0]} w={760} size={34} y={135} />
    <CRow x={80} y={780} w={760} t={[0, 0, 0, 0, 0]} size={44} gap={8} />
    <Circ g={TG} lsz={36} thick={0.8} chords={sChords(0)} dots={sDots(0)} />
    <Countdown scene={s} seconds={5} x={1070} y={470} tick={TICK} />
  </>
);

const COUNT_STEPS: { from: number; to: number[]; n: number }[] = [
  { from: 1, to: [2, 3, 4, 5, 6, 7, 8, 9, 10], n: 9 },
  { from: 2, to: [3, 4, 5, 7, 8, 9, 10], n: 7 },
  { from: 3, to: [5, 7, 8, 9, 10], n: 5 },
  { from: 5, to: [7, 9, 10], n: 3 },
  { from: 9, to: [10], n: 1 },
];
const Count: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const tIn = [a(1, 0.35), a(2, 0.05), a(2, 0.35), a(2, 0.6), a(2, 0.82)];
  const tLock = [a(1, 0.9), a(2, 0.3), a(2, 0.55), a(2, 0.78), a(2, 0.95)];
  const chords: Ch[] = [];
  COUNT_STEPS.forEach((st, i) => {
    st.to.forEach((b) => chords.push({ a: st.from, b, t: tIn[i], out: tLock[i], color: AMB, w: 4, op: 0.55, dur: 8 }));
    const [pa, pb] = S_PAIRS.find((p) => p[0] === st.from)!;
    chords.push({ a: pa, b: pb, t: tLock[i], color: VIO, w: 8 });
  });
  const fade = 1 - 0.93 * ease(f, a(3, 0.05), 12);
  return (
    <>
      <Circ g={BIG} chords={chords} op={fade} glow={COUNT_STEPS.map((st, i) => ({ k: st.from, t: tIn[i], out: tLock[i] + 8, color: AMB }))} />
      {COUNT_STEPS.map((st, i) => (
        <TxtAt key={i} x={150} y={220 + 100 * i} t={tIn[i] + 4} out={a(3, 0)} align="left" size={76} color={i === 0 ? INK : INK}>
          {i ? '× ' : ''}
          {st.n}
        </TxtAt>
      ))}
      <TxtAt x={960} y={450} t={a(3, 0.1)} size={30} color="transparent">.</TxtAt>
      <TexAt x={960} y={420} t={a(3, 0.15)} tex={T`9 \times 7 \times 5 \times 3 \times 1 = 945`} size={96} />
      <Chip x={960} y={600} t={a(3, 0.6)} bg={VIO} size={60}>945 pairings</Chip>
    </>
  );
};

const Four: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const keep = [2, 3, 4, 8];
  return (
    <>
      <Circ
        g={BIG}
        op={fadeTo(f, a(1, 0), 0, 8)}
        dim={{ t: a(0, 0.3), keep }}
        chords={sChords(0).map((c) => ({ ...c, op2T: a(0, 0.3), op2: keep.includes(c.a) && keep.includes(c.b) ? 1 : 0.15, out: a(1, 0) }))}
        dots={[{ a: [2, 4], b: [3, 8], t: a(0, 0.4), out: a(1, 0) }]}
        glow={keep.map((k, i) => ({ k, t: a(0, 0.3 + 0.08 * i), out: a(1, 0), color: GRN }))}
      />
      <Chip x={290} y={450} t={a(0, 0.6)} out={a(1, 0)} bg={VIO} size={52}>4 points</Chip>
      <Trio cy={400} t={[a(1, 0.1), a(1, 0.4), a(1, 0.7)]} tagT={[a(2, 0.15), a(2, 0.3), a(2, 0.55)]} />
    </>
  );
};

const GG = BIG;
const Groups: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const grp = [2, 4, 7, 9];
  const ways: [number, number][][] = [[[1, 3], [5, 6], [8, 10]], [[1, 6], [3, 8], [5, 10]], [[1, 10], [3, 5], [6, 8]]];
  const wt = [a(2, 0.05), a(2, 0.35), a(2, 0.65)];
  const wc: Ch[] = [];
  ways.forEach((w, i) => w.forEach(([x, y]) => wc.push({ a: x, b: y, t: wt[i], out: i < 2 ? wt[i + 1] : undefined, color: AMB, w: 6, op: 0.85 })));
  return (
    <>
      <Circ
        g={GG}
        glow={grp.map((k, i) => ({ k, t: a(0, 0.45 + 0.1 * i), color: GRN }))}
        chords={[{ a: 2, b: 7, t: a(1, 0.1), w: 8 }, { a: 4, b: 9, t: a(1, 0.3), w: 8 }, ...wc]}
        dots={[{ a: [2, 7], b: [4, 9], t: a(1, 0.55) }]}
      />
      <TexAt x={270} y={250} t={a(0, 0.4)} tex={T`\tbinom{10}{4} = 210`} size={80} />
      <TxtAt x={270} y={345} t={a(0, 0.6)} size={40} color={MUT}>groups of 4 points</TxtAt>
      <TexAt x={1650} y={300} t={a(2, 0.55)} tex={T`5 \times 3 \times 1 = 15`} size={56} />
      <TxtAt x={1650} y={380} t={a(2, 0.7)} size={40} color={MUT}>ways to pair the other 6</TxtAt>
      <div style={{ position: 'absolute', left: 1410, top: 520, width: 460, boxSizing: 'border-box', textAlign: 'center', background: C.card, borderRadius: 28, padding: '16px 20px', fontSize: 46, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', opacity: ease(useCurrentFrame(), a(3, 0.15), 12) }}>
        each group of 4<br />
        <span style={{ color: GRN }}>→ 15 crossings</span>
      </div>
    </>
  );
};

const Answer1: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TexAt x={960} y={200} t={a(0, 0.2)} tex={T`210 \times 15 = 3150`} size={90} />
      <TxtAt x={960} y={295} t={a(0, 0.5)} size={44} color={MUT}>total crossings, over all pairings</TxtAt>
      <TexAt x={960} y={480} t={a(1, 0.25)} out={a(2, 0.05)} tex={T`\dfrac{3150}{945}`} size={100} />
      <TexAt x={960} y={480} t={a(2, 0.2)} tex={T`\dfrac{3150 \div 315}{945 \div 315} = \dfrac{10}{3}`} size={90} />
      <CRow x={0} y={740} w={1920} size={64} gap={22} t={[a(3, 0.05), a(3, 0.1), a(3, 0.15), a(3, 0.2), a(3, 0.25)]} glowD={a(3, 0.7)} soft />
      <Sequence from={a(3, 0.93)} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const S2_PAIRS: [number, number][][] = [];
for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) S2_PAIRS.push([S_PAIRS[i], S_PAIRS[j]]);
const crosses = (p: [number, number], q: [number, number]) => (p[0] < q[0] && q[0] < p[1] && p[1] < q[1]) || (q[0] < p[0] && p[0] < q[1] && q[1] < p[1]);
const Split: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const g: Geo = { cx: 1560, cy: 430, r: 230, n: 10 };
  return (
    <>
      <Circ g={g} lsz={40} thick={0.9} chords={sChords(0)} dots={sDots(0)} />
      {S2_PAIRS.map(([p, q], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const t = a(0, 0.08 + 0.085 * i);
        const ok = crosses(p, q);
        return (
          <div key={i} style={{ position: 'absolute', left: 60 + 600 * col, top: 150 + 80 * row, width: 570, height: 68, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', background: ok ? 'rgba(33,196,93,0.16)' : C.card, border: `4px solid ${ok ? OK : C.line}`, borderRadius: 20, fontSize: 46, fontWeight: 800, opacity: ease(f, t, 8) }}>
            <span>{p[0]}–{p[1]} &amp; {q[0]}–{q[1]}</span>
            <span style={{ color: ok ? OK : RED, fontSize: 52 }}>{ok ? '✓' : '✗'}</span>
          </div>
        );
      })}
      <TexAt x={600} y={650} t={a(2, 0.2)} tex={T`\tbinom{5}{2} = 10 \text{ pairs}`} size={90} />
      <TxtAt x={960} y={780} t={a(1, 0.2)} size={46}>
        <span style={{ color: GRN }}>average</span> = chance(pair 1) + chance(pair 2) + … + chance(pair 10)
      </TxtAt>
    </>
  );
};

const Third: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const g: Geo = { cx: 600, cy: 450, r: 260, n: 10 };
  const keep = [2, 3, 4, 8];
  const other = (c: [number, number]): Ch => ({ a: c[0], b: c[1], t: 0, op: 0.45, w: 6, op2T: a(0, 0.3), op2: 1 });
  const sw1 = a(1, 0.25);
  const sw2 = a(1, 0.55);
  const back = a(2, 0.35);
  return (
    <>
      <Circ
        g={g}
        lsz={42}
        thick={0.9}
        glow={keep.map((k, i) => ({ k, t: a(0, 0.2 + 0.08 * i), color: GRN }))}
        chords={[
          other([1, 6]), other([5, 7]), other([9, 10]),
          { a: 2, b: 4, t: 0, out: sw1, w: 9 }, { a: 3, b: 8, t: 0, out: sw1, w: 9 },
          { a: 2, b: 3, t: sw1, out: sw2, w: 9, dur: 6 }, { a: 4, b: 8, t: sw1, out: sw2, w: 9, dur: 6 },
          { a: 2, b: 8, t: sw2, out: back, w: 9, dur: 6 }, { a: 3, b: 4, t: sw2, out: back, w: 9, dur: 6 },
          { a: 2, b: 4, t: back, w: 9, dur: 6 }, { a: 3, b: 8, t: back, w: 9, dur: 6 },
        ]}
        dots={[{ a: [2, 4], b: [3, 8], t: 0, out: sw1 }, { a: [2, 4], b: [3, 8], t: back + 4 }]}
      />
      <Trio
        cy={350}
        s={0.6}
        xs={[1090, 1390, 1690]}
        labels={['2', '3', '4', '8']}
        t={[a(0, 0.5), a(0, 0.6), a(0, 0.7)]}
        tagT={[a(2, 0.1), a(2, 0.2), a(2, 0.3)]}
        boxT={[sw1, sw2, back]}
        boxOut={[sw2, back, undefined]}
      />
      <Chip x={1390} y={170} t={a(1, 0.1)} out={a(3, 0)} bg="#fff" fg={INK} size={42}>1–6, 5–7, 9–10 stay put</Chip>
      <TxtAt x={1390} y={740} t={a(2, 0.3)} out={a(3, 0)} size={52}>3 equally likely, <span style={{ color: GRN }}>1 crosses</span></TxtAt>
      <TexAt x={1390} y={720} t={a(3, 0.2)} tex={T`\text{chance} = \dfrac{1}{3}`} size={80} color={GRN} />
    </>
  );
};

const Add2: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TexAt x={960} y={240} t={a(0, 0.25)} tex={T`10 \times \dfrac{1}{3} = \dfrac{10}{3}`} size={120} />
      <CRow x={0} y={540} w={1920} size={64} gap={22} t={[0, 0, 0, 0, 0].map((_, i) => a(0, 0.4 + 0.05 * i))} glowD={a(0, 0.75)} soft />
      <div style={{ position: 'absolute', left: 260, top: 680, width: 1400, textAlign: 'center', background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: 54, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', opacity: ease(useCurrentFrame(), a(1, 0.2), 12) }}>
        many yes/no pieces <span style={{ color: GRN }}>→ add the chances</span>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const R = (x: string) => T`{\color{#ef4343}${x}}`;
  const cards: { x: number; y: number; head: string; tex: string; notes: string[]; li: number }[] = [
    { x: 100, y: 130, head: 'A', tex: T`${R('5')} \times \dfrac{1}{3} = \dfrac{5}{3}`, notes: ['10 pairs, not 5'], li: 0 },
    { x: 990, y: 130, head: 'E', tex: T`10 \times ${R(T`\dfrac{1}{2}`)} = 5`, notes: ['only 1 of 3 joins crosses'], li: 1 },
    { x: 100, y: 490, head: 'C', tex: T`${R('5')} \times ${R(T`\dfrac{1}{2}`)} = \dfrac{5}{2}`, notes: ['10 pairs, not 5', 'only 1 of 3 joins crosses'], li: 2 },
    { x: 990, y: 490, head: 'B', tex: T`\dbinom{${R('4')}}{2} \times \dfrac{1}{3} = 6 \times \dfrac{1}{3} = 2`, notes: ['4 chords, not 5'], li: 3 },
  ];
  return (
    <>
      {cards.map((c, i) => (
        <div
          key={i}
          style={{ position: 'absolute', left: c.x, top: c.y, width: 830, height: 335, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 28, padding: '14px 28px', ...fadeUp(f, a(c.li, 0.05)), opacity: ease(f, a(c.li, 0.05), 12) }}
        >
          <div style={{ fontSize: 40, fontWeight: 900, color: RED }}>Choice {c.head}</div>
          <div style={{ marginTop: 10, whiteSpace: 'nowrap', opacity: ease(f, a(c.li, 0.25), 10) }}>
            <Tex tex={c.tex} size={54} />
          </div>
          {c.notes.map((n, j) => (
            <div key={j} style={{ marginTop: 8, fontSize: 40, fontWeight: 800, color: RED, opacity: ease(f, a(c.li, 0.5 + 0.15 * j), 10) }}>
              {n}
            </div>
          ))}
        </div>
      ))}
    </>
  );
};

const VG: Geo = { cx: 1400, cy: 450, r: 280, n: 12 };
const V_PAIRS: [number, number][] = [[1, 5], [2, 9], [3, 4], [6, 12], [7, 10], [8, 11]];
const VQS = ['12 points sit on a circle.', 'They are paired at random into 6 chords.', 'What is the expected number of pairs of chords that do NOT cross?'];
const VText: React.FC<{ t: number[]; w?: number; size?: number }> = ({ t, w = 920, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 32px', fontSize: size, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {VQS.map((q, i) => (
        <div key={i} style={{ opacity: ease(f, t[i], 10), fontWeight: i === 2 ? 900 : 700, color: i === 2 ? INK : '#555', marginTop: i ? 8 : 0 }}>
          {q}
        </div>
      ))}
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <VText t={[a(0, 0.05), a(0, 0.4), a(1, 0.05)]} />
      <Circ g={VG} lsz={44} chords={V_PAIRS.map(([x, y], i) => ({ a: x, b: y, t: a(0, 0.3 + 0.08 * i) }))} />
    </>
  );
};
const VT: Geo = { cx: 1560, cy: 440, r: 200, n: 12 };
const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <VText t={[0, 0, 0]} w={760} size={38} />
    <Circ g={VT} lsz={36} thick={0.8} chords={V_PAIRS.map(([x, y]) => ({ a: x, b: y, t: 0 }))} />
    <Countdown scene={s} seconds={5} x={1070} y={470} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const o1 = fadeTo(f, a(2, 0), 0, 10);
  return (
    <>
      <TexAt x={960} y={115} t={a(0, 0.2)} tex={T`\tbinom{6}{2} = 15 \text{ pairs}`} size={100} />
      <div style={{ opacity: o1 }}>
        <Trio cy={385} s={0.8} t={[a(1, 0.05), a(1, 0.08), a(1, 0.11)]} tagT={[a(1, 0.3), a(1, 0.45), a(1, 0.6)]} missGreen />
        <TexAt x={960} y={735} t={a(1, 0.7)} out={a(2, 0)} tex={T`\text{chance} = \dfrac{2}{3}`} size={80} color={GRN} />
      </div>
      <TexAt x={960} y={470} t={a(2, 0.2)} tex={T`15 \times \dfrac{2}{3} = 10`} size={130} color={OK} />
      <Sequence from={a(2, 0.93)} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 140, width: 1600, boxSizing: 'border-box', textAlign: 'center', background: C.card, borderRadius: 36, padding: '30px 40px', boxShadow: '0 10px 40px rgba(30,40,80,0.1)', ...fadeUp(f, a(0, 0.05)) }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: GRN, marginBottom: 10 }}>Key idea</div>
        <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.2 }}>Add up each piece's chance</div>
        <div style={{ fontSize: 50, fontWeight: 800, color: VIO, marginTop: 14, opacity: ease(f, a(0, 0.4), 12) }}>a crossing needs only its 4 points: 1 join in 3</div>
      </div>
      <Trio cy={600} s={0.68} xs={[500, 960, 1420]} t={[a(0, 0.5), a(0, 0.55), a(0, 0.6)]} tagT={[a(0, 0.7), a(0, 0.75), a(0, 0.8)]} out={a(1, 0.05)} />
      <SignOff start={a(1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-count': Count,
  'sol1-four': Four,
  'sol1-groups': Groups,
  'sol1-answer': Answer1,
  'sol2-split': Split,
  'sol2-third': Third,
  'sol2-add': Add2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10-point circle with the sample pairing and its crossings. No numbers, no answer.
const TF: Geo = { cx: 960, cy: 450, r: 300, n: 10 };
const ThumbFig: React.FC = () => (
  <svg width={640} height={640} viewBox="600 90 720 720">
    <circle cx={TF.cx} cy={TF.cy} r={TF.r} fill="none" stroke={INK} strokeWidth={8} />
    {S_PAIRS.map(([x, y], i) => {
      const p = pt(TF, x);
      const q = pt(TF, y);
      return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />;
    })}
    {range(10).map((i) => {
      const p = pt(TF, i + 1);
      return <circle key={i} cx={p[0]} cy={p[1]} r={20} fill={INK} />;
    })}
    {S_CROSS.map(([x, y], i) => {
      const p = inter(pt(TF, x[0]), pt(TF, x[1]), pt(TF, y[0]), pt(TF, y[1]));
      return <circle key={i} cx={p[0]} cy={p[1]} r={28} fill={GRN} stroke="#fff" strokeWidth={6} />;
    })}
  </svg>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Half the', <span key="t" style={{ color: RED }}>Time?</span>]}>
    <ThumbFig />
  </ThumbFrame>
);

export type { Scene };
