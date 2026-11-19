import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-right-triangles-two-rows';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const ERR = C.red;
const OK = C.green;
const GREY = '#5b6275';

// ---------- geometry: dot (i, j), i across, j = 1 top row / 0 bottom row ----------
type P = [number, number];
type Fg = { x0: number; u: number; yb: number; n: number };
const F5: Fg = { x0: 560, u: 200, yb: 500, n: 5 };
const F6: Fg = { x0: 450, u: 180, yb: 500, n: 6 };
const S = (g: Fg, p: P): P => [g.x0 + g.u * p[0], g.yb - g.u * p[1]];

// ---------- building blocks ----------
/** Fades an svg group in at a, out at b. */
const G: React.FC<{ a?: number; b?: number; dim?: number; children: React.ReactNode }> = ({ a = 0, b = 1e9, dim, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10)) * (dim === undefined ? 1 : 1 - 0.7 * ease(f, dim, 10));
  if (o < 0.003) return null;
  return <g opacity={o}>{children}</g>;
};
/** Same, for html layers (positioned children). */
const H: React.FC<{ a?: number; b?: number; dim?: number; children: React.ReactNode }> = ({ a = 0, b = 1e9, dim, children }) => {
  const f = useCurrentFrame();
  const e = ease(f, a, 10);
  const o = e * (1 - ease(f, b, 10)) * (dim === undefined ? 1 : 1 - 0.7 * ease(f, dim, 10));
  if (o < 0.003) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - e) * 12}px)` }}>{children}</div>;
};

const Dots: React.FC<{ g: Fg }> = ({ g }) => (
  <g>
    {range(2).flatMap((j) =>
      range(g.n).map((i) => {
        const [x, y] = S(g, [i, j]);
        return <circle key={`${i}-${j}`} cx={x} cy={y} r={14} fill={C.ink} />;
      }),
    )}
  </g>
);
const Ring: React.FC<{ g: Fg; p: P; color: string; a?: number; b?: number; r?: number }> = ({ g, p, color, a, b, r = 32 }) => {
  const [x, y] = S(g, p);
  return (
    <G a={a} b={b}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={8} />
    </G>
  );
};
const DotNums: React.FC<{ g: Fg; a: number; b?: number; row?: number }> = ({ g, a, b, row = 1 }) => (
  <G a={a} b={b}>
    {range(g.n).map((i) => {
      const [x, y] = S(g, [i, row]);
      return (
        <text key={i} x={x} y={row === 1 ? y - 40 : y + 62} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">
          {i + 1}
        </text>
      );
    })}
  </G>
);

const unit = (a: P, b: P): P => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Little square at corner V between the directions to A and B. */
const RMark: React.FC<{ V: P; A: P; B: P; m?: number; color: string }> = ({ V, A, B, m = 34, color }) => {
  const ua = unit(V, A);
  const ub = unit(V, B);
  const p1 = [V[0] + m * ua[0], V[1] + m * ua[1]];
  const p2 = [p1[0] + m * ub[0], p1[1] + m * ub[1]];
  const p3 = [V[0] + m * ub[0], V[1] + m * ub[1]];
  return <path d={`M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} L${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" />;
};
/** Triangle with an optional square corner at vertex `corner`. */
const Tri: React.FC<{ g: Fg; pts: [P, P, P]; color: string; a?: number; b?: number; dim?: number; corner?: number; w?: number; fill?: number; m?: number }> = ({
  g, pts, color, a, b, dim, corner, w = 9, fill = 0.16, m = 34,
}) => {
  const q = pts.map((p) => S(g, p)) as [P, P, P];
  return (
    <G a={a} b={b} dim={dim}>
      <path d={`M${q[0][0]} ${q[0][1]} L${q[1][0]} ${q[1][1]} L${q[2][0]} ${q[2][1]} Z`} fill={color} fillOpacity={fill} stroke={color} strokeWidth={w} strokeLinejoin="round" />
      {corner !== undefined && <RMark V={q[corner]} A={q[(corner + 1) % 3]} B={q[(corner + 2) % 3]} color={color} m={m} />}
    </G>
  );
};
const Seg: React.FC<{ g: Fg; p: P; q: P; color: string; a?: number; b?: number; dim?: number; w?: number; dash?: boolean }> = ({ g, p, q, color, a, b, dim, w = 14, dash }) => {
  const [x1, y1] = S(g, p);
  const [x2, y2] = S(g, q);
  return (
    <G a={a} b={b} dim={dim}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} />
    </G>
  );
};
/** Upper semicircle over the diameter (p, q) on the bottom row; draws itself on. */
const Arc: React.FC<{ g: Fg; c: number; r: number; color: string; a: number; b?: number; dim?: number }> = ({ g, c, r, color, a, b, dim }) => {
  const f = useCurrentFrame();
  const [cx, cy] = S(g, [c, 0]);
  const R = r * g.u;
  const p = ease(f, a, 24);
  return (
    <G a={a} b={b} dim={dim}>
      <path d={`M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </G>
  );
};
const XM: React.FC<{ g: Fg; p: P; a: number; b?: number; size?: number }> = ({ g, p, a, b, size = 44 }) => {
  const [x, y] = S(g, p);
  return (
    <G a={a} b={b}>
      <g stroke={ERR} strokeWidth={11} strokeLinecap="round">
        <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
        <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
      </g>
    </G>
  );
};
/** Bracket under the bottom row between i0 and i1, with an optional label. */
const Bracket: React.FC<{ g: Fg; i0: number; i1: number; a: number; b?: number; label?: string; color?: string; y?: number; size?: number }> = ({ g, i0, i1, a, b, label, color = GREY, y = 540, size = 48 }) => {
  const x0 = S(g, [i0, 0])[0];
  const x1 = S(g, [i1, 0])[0];
  return (
    <G a={a} b={b}>
      <path d={`M${x0} ${y - 16} V${y} H${x1} V${y - 16}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {label && (
        <text x={x1 + 26} y={y + 14} fontSize={size} fontWeight={800} fill={color}>
          {label}
        </text>
      )}
    </G>
  );
};

const T: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; center?: boolean; a?: number; b?: number; dim?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, w = 460, size = 46, color = C.ink, center, a = 0, b, dim, weight = 800, children,
}) => (
  <H a={a} b={b} dim={dim}>
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.22, textAlign: center ? 'center' : 'left' }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; color: string; a?: number; b?: number; dim?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, a = 0, b, dim, size = 46, children }) => (
  <H a={a} b={b} dim={dim}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
/** Maths in the html layer; pieces appear one after another. */
const Eq: React.FC<{ x: number; y: number; size?: number; pieces: [string, number][]; b?: number; color?: string }> = ({ x, y, size = 60, pieces, b, color }) => {
  const f = useCurrentFrame();
  return (
    <H a={pieces[0][1]} b={b}>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', alignItems: 'center' }}>
        {pieces.map(([tex, a], i) => (
          <span key={i} style={{ opacity: ease(f, a, 8) }}>
            <Tex tex={tex} size={size} color={color} />
          </span>
        ))}
      </div>
    </H>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; a: number; color?: string; b?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (1 - (b === undefined ? 0 : ease(f, b, 10)));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, ...style }}>
      {children}
    </div>
  );
};

const QTEXT = 'How many right triangles have all three corners among these points?';
const QCard: React.FC<{ a: number; markAt?: number; text?: string }> = ({ a, markAt, text = QTEXT }) => (
  <Card x={300} y={548} w={1100} a={a} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.28 }}>
    {markAt === undefined ? text : <Mark on={markAt}>{text}</Mark>}
  </Card>
);
const CHOICES = [40, 43, 46, 52, 100];
const ChoiceRow: React.FC<{ y: number; a: number; hl?: number; hlAt?: number }> = ({ y, a, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hlAt, 10);
  return (
    <div style={{ position: 'absolute', left: 300, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hl === i;
        return (
          <div key={i} style={{ ...fadeUp(f, a + 6 * i, 10), background: on && h > 0 ? `rgba(33,196,93,${0.12 + 0.1 * h})` : C.card, border: on && h > 0 ? `5px solid ${OK}` : '5px solid transparent', borderRadius: 18, padding: '8px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: on && h > 0 ? OK : C.ink }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// one scene wrapper: svg layer first, then html layer
const Fig: React.FC<{ svg: React.ReactNode; children?: React.ReactNode }> = ({ svg, children }) => (
  <AbsoluteFill>
    <Stage>{svg}</Stage>
    {children}
  </AbsoluteFill>
);
const cue = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  return (
    <Fig
      svg={
        <>
          <Dots g={F5} />
          <Tri g={F5} pts={[[0, 0], [2, 0], [0, 1]]} color={GRN} corner={0} a={s(0, 0.2)} />
          <Tri g={F5} pts={[[2, 0], [4, 0], [3, 1]]} color={VIO} corner={2} a={s(0, 0.5)} />
        </>
      }
    >
      <Chip x={760} y={185} color={GRN} a={s(0, 0.25)}>straight-up side</Chip>
      <Chip x={1260} y={185} color={VIO} a={s(0, 0.5)}>no straight-up side</Chip>
      <T x={960} y={620} w={1500} size={76} weight={900} center a={s(0, 0.7)}>Which kind wins? Guess first!</T>
    </Fig>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  return (
    <Fig
      svg={
        <>
          <Dots g={F5} />
          <Bracket g={F5} i0={0} i1={1} a={s(1, 0.2)} y={258} color={GREY} />
          <G a={s(1, 0.2)}>
            <text x={660} y={238} fontSize={52} fontWeight={800} fill={GREY} textAnchor="middle">1</text>
          </G>
          <G a={s(1, 0.55)}>
            <path d="M1430 300 H1446 V500 H1430" fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <text x={1478} y={414} fontSize={52} fontWeight={800} fill={GREY}>1</text>
          </G>
        </>
      }
    >
      <T x={1060} y={118} w={800} size={52} center a={s(0, 0.2)}>10 points in 2 rows of 5</T>
      <QCard a={0} markAt={s(2, 0.3)} />
      <ChoiceRow y={724} a={4} />
    </Fig>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  return (
    <Fig
      svg={
        <>
          <Dots g={F5} />
          {/* L0: the square-corner symbol */}
          <G a={s(0, 0.25)}>
            <path d="M1520 260 V400 H1660" fill="none" stroke={ERR} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M1520 360 H1560 V400" fill="none" stroke={ERR} strokeWidth={7} strokeLinejoin="round" />
          </G>
          {/* L1: three dots in a row */}
          <Ring g={F5} p={[0, 1]} color={ERR} a={s(1, 0.3)} b={s(2, 0)} />
          <Ring g={F5} p={[1, 1]} color={ERR} a={s(1, 0.3)} b={s(2, 0)} />
          <Ring g={F5} p={[2, 1]} color={ERR} a={s(1, 0.3)} b={s(2, 0)} />
          <Seg g={F5} p={[0, 1]} q={[2, 1]} color={ERR} w={9} a={s(1, 0.35)} b={s(2, 0)} />
          {/* L2: two in a row + a lone dot */}
          <Ring g={F5} p={[1, 0]} color={GRN} a={s(2, 0.3)} />
          <Ring g={F5} p={[3, 0]} color={GRN} a={s(2, 0.3)} />
          <Ring g={F5} p={[2, 1]} color={VIO} a={s(2, 0.55)} />
        </>
      }
    >
      <Chip x={1640} y={440} color={ERR} a={s(0, 0.4)} size={52}>90°</Chip>
      <T x={1640} y={205} w={420} size={44} center a={s(0, 0.25)} color={ERR}>square corner</T>
      <T x={960} y={600} w={1500} size={54} center color={ERR} a={s(1, 0.45)} b={s(2, 0)}>✗ a line, not a triangle</T>
      <T x={960} y={600} w={1500} size={54} center a={s(2, 0.6)}>
        <span style={{ color: GRN }}>2 in one row</span> + <span style={{ color: VIO }}>1 lone dot</span>
      </T>
    </Fig>
  );
};

// ---------- pause scenes ----------
const Try1: SceneComponent = ({ scene }) => (
  <Fig svg={<Dots g={F5} />}>
    <QCard a={-20} />
    <ChoiceRow y={724} a={-40} />
    <Countdown scene={scene} seconds={5} x={1640} y={420} tick={TICK} />
  </Fig>
);

// ---------- case 1 ----------
const Case1: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  const k = [1, 2, 3, 4];
  return (
    <Fig
      svg={
        <>
          <Dots g={F5} />
          <Ring g={F5} p={[0, 0]} color={GRN} a={s(1, 0.3)} b={s(2, 0)} />
          <G a={s(1, 0.35)} b={s(2, 0)}>
            <RMark V={S(F5, [0, 0])} A={S(F5, [1, 0])} B={S(F5, [0, 1])} color={GRN} />
          </G>
          <Tri g={F5} pts={[[0, 0], [2, 0], [0, 1]]} color={GRN} corner={0} a={s(2, 0.15)} b={s(3, 0)} />
          {range(10).map((n) => (
            <Ring key={n} g={F5} p={[n % 5, Math.floor(n / 5)]} color={GRN} a={s(3, 0.02)} b={s(3, 0.35)} r={30} />
          ))}
          {k.map((n) => (
            <Tri key={n} g={F5} pts={[[0, 0], [n, 0], [0, 1]]} color={GRN} corner={0} a={s(3, 0.5 + 0.1 * n)} b={s(4, 0)} dim={n < 4 ? s(3, 0.6 + 0.1 * n) : undefined} fill={0.1} />
          ))}
        </>
      }
    >
      <T x={1080} y={150} w={1200} size={58} center a={s(0, 0.12)} b={s(1, 0)}>Where is the square corner?</T>
      <Chip x={640} y={640} color={GRN} a={s(0, 0.4)}>at a row dot</Chip>
      <Chip x={1280} y={640} color={VIO} a={s(0, 0.55)} dim={s(1, 0)}>at the lone dot</Chip>
      <Chip x={1620} y={190} color={GRN} a={s(1, 0.2)} b={s(2, 0)}>Case 1</Chip>
      <T x={1420} y={215} w={440} size={42} a={s(2, 0.5)} b={s(3, 0)}>must go straight up or down</T>
      <T x={1420} y={215} w={470} size={56} color={GRN} a={s(3, 0.08)} b={s(3, 0.45)}>10 choices</T>
      <T x={1420} y={215} w={470} size={56} color={GRN} a={s(3, 0.52)} b={s(4, 0)}>4 choices</T>
      <Eq x={1420} y={215} size={64} pieces={[['10 \\times 4', s(4, 0.05)], ['= \\,40', s(4, 0.32)]]} />
      <T x={1420} y={340} w={460} size={42} color={GREY} a={s(4, 0.55)}>one square corner each: no repeats</T>
    </Fig>
  );
};

// ---------- case 2 ----------
const ROWS: { label: string; t1: string; t2: string; ok: boolean }[] = [
  { label: '1 left, 1 right', t1: '\\text{sides } 2 + 2 = 4', t2: '\\text{long side } 2^2 = 4', ok: true },
  { label: '1 left, 2 right', t1: '\\text{sides } 2 + 5 = 7', t2: '\\text{long side } 3^2 = 9', ok: false },
  { label: '1 left, 3 right', t1: '\\text{sides } 2 + (9 + 1) = 12', t2: '\\text{long side } 4^2 = 16', ok: false },
  { label: '2 left, 2 right', t1: '\\text{sides } 5 + 5 = 10', t2: '\\text{long side } 4^2 = 16', ok: false },
];
const TRow: React.FC<{ n: number; a1: number; a2: number; b?: number; dim?: number; hl?: number }> = ({ n, a1, a2, b, dim, hl }) => {
  const f = useCurrentFrame();
  const r = ROWS[n];
  const y = 590 + 55 * n;
  const col = r.ok ? OK : ERR;
  return (
    <H a={a1} b={b} dim={dim}>
      {hl !== undefined && <div style={{ position: 'absolute', left: 310, top: y - 4, width: 1560, height: 60, borderRadius: 18, background: C.primarySoft, opacity: ease(f, hl, 10) }} />}
      <div style={{ position: 'absolute', left: 330, top: y + 6, width: 380, fontSize: 42, fontWeight: 800, color: GREY }}>{r.label}</div>
      <div style={{ position: 'absolute', left: 720, top: y, whiteSpace: 'nowrap' }}>
        <Tex tex={r.t1} size={46} />
      </div>
      <div style={{ position: 'absolute', left: 1330, top: y, whiteSpace: 'nowrap', opacity: ease(f, a2, 8) }}>
        <Tex tex={r.t2} size={46} color={col} />
      </div>
      <div style={{ position: 'absolute', left: 1810, top: y - 2, fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, a2 + 4, 8) }}>{r.ok ? '✓' : '✗'}</div>
    </H>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  const g = F5;
  const V = S(g, [0, 1]);
  const a1 = Math.atan2(S(g, [2, 0])[1] - V[1], S(g, [2, 0])[0] - V[0]);
  const a2 = Math.atan2(S(g, [4, 0])[1] - V[1], S(g, [4, 0])[0] - V[0]);
  const R = 90;
  const arc = `M${V[0] + R * Math.cos(a1)} ${V[1] + R * Math.sin(a1)} A${R} ${R} 0 0 0 ${V[0] + R * Math.cos(a2)} ${V[1] + R * Math.sin(a2)}`;
  return (
    <Fig
      svg={
        <>
          <Dots g={g} />
          <Ring g={g} p={[2, 1]} color={VIO} a={s(0, 0.4)} b={s(2, 0)} />
          {/* L1: a row dot straight below */}
          <Tri g={g} pts={[[2, 1], [2, 0], [4, 0]]} color={GRN} corner={1} a={s(1, 0.15)} b={s(2, 0)} />
          {/* L2: both on one side */}
          <Tri g={g} pts={[[0, 1], [2, 0], [4, 0]]} color={VIO} a={s(2, 0.1)} b={s(3, 0)} />
          <G a={s(2, 0.45)} b={s(3, 0)}>
            <path d={arc} fill="none" stroke={ERR} strokeWidth={9} strokeLinecap="round" />
          </G>
          {/* L3: steps left and right */}
          <Tri g={g} pts={[[2, 1], [0, 0], [3, 0]]} color={VIO} a={s(3, 0.1)} b={s(4, 0)} fill={0.1} />
          <Seg g={g} p={[2, 1]} q={[2, 0]} color={GREY} w={6} dash a={s(3, 0.2)} b={s(4, 0)} />
          <Bracket g={g} i0={0} i1={2} a={s(3, 0.35)} b={s(4, 0)} />
          <Bracket g={g} i0={2} i1={3} a={s(3, 0.6)} b={s(4, 0)} />
          {/* L4–L5: one step each way */}
          <Tri g={g} pts={[[2, 1], [1, 0], [3, 0]]} color={VIO} a={s(4, 0.05)} b={s(6, 0)} fill={0.1} />
          <Seg g={g} p={[2, 1]} q={[1, 0]} color={VIO} a={s(4, 0.1)} b={s(5, 0)} />
          <Seg g={g} p={[2, 1]} q={[2, 0]} color={GREY} w={6} dash a={s(4, 0.25)} b={s(5, 0)} />
          <Seg g={g} p={[2, 0]} q={[1, 0]} color={GREY} w={6} dash a={s(4, 0.25)} b={s(5, 0)} />
          <G a={s(5, 0.05)} b={s(6, 0)}>
            <RMark V={S(g, [2, 1])} A={S(g, [1, 0])} B={S(g, [3, 0])} color={VIO} />
          </G>
          <Bracket g={g} i0={1} i1={3} a={s(5, 0.45)} b={s(6, 0)} label="2" />
          {/* L6–L7: one left, two right */}
          <Tri g={g} pts={[[2, 1], [1, 0], [4, 0]]} color={VIO} a={s(6, 0.05)} b={s(8, 0)} fill={0.1} />
          <Seg g={g} p={[2, 1]} q={[4, 0]} color={VIO} a={s(6, 0.12)} b={s(7, 0)} />
          <Bracket g={g} i0={1} i1={4} a={s(7, 0.4)} b={s(8, 0)} label="3" />
          {/* L8: one left, three right */}
          <Tri g={g} pts={[[1, 1], [0, 0], [4, 0]]} color={VIO} a={s(8, 0.05)} b={s(9, 0)} fill={0.1} />
          <Bracket g={g} i0={0} i1={4} a={s(8, 0.5)} b={s(10, 0)} label="4" />
          {/* L9: two and two */}
          <Tri g={g} pts={[[2, 1], [0, 0], [4, 0]]} color={VIO} a={s(9, 0.05)} b={s(10, 0)} fill={0.1} />
          {/* L11: the winner */}
          <Tri g={g} pts={[[2, 1], [1, 0], [3, 0]]} color={VIO} corner={0} a={s(11, 0.2)} b={s(12, 0)} />
          {/* L12: slide the lone dot along the top row */}
          <DotNums g={g} a={s(12, 0.02)} b={s(13, 0)} />
          {[1, 2, 3].map((i, n) => (
            <Tri key={`u${i}`} g={g} pts={[[i, 1], [i - 1, 0], [i + 1, 0]]} color={VIO} a={s(12, 0.12 + 0.2 * n)} b={s(13, 0)} dim={n < 2 ? s(12, 0.32 + 0.2 * n) : undefined} fill={0.1} />
          ))}
          {[1, 2, 3].map((i, n) => (
            <G key={`m${i}`} a={s(12, 0.14 + 0.2 * n)} b={s(13, 0)} dim={n < 2 ? s(12, 0.32 + 0.2 * n) : undefined}>
              <RMark V={S(g, [i, 1])} A={S(g, [i - 1, 0])} B={S(g, [i + 1, 0])} color={VIO} />
            </G>
          ))}
          <XM g={g} p={[0, 1]} a={s(12, 0.72)} b={s(13, 0)} />
          <XM g={g} p={[4, 1]} a={s(12, 0.72)} b={s(13, 0)} />
          {/* L13: flipped */}
          {[1, 2, 3].map((i, n) => (
            <G key={`fl${i}`} a={s(13, 0.1 + 0.2 * n)} dim={n < 2 ? s(13, 0.3 + 0.2 * n) : undefined}>
              <path d={`M${S(g, [i, 0])[0]} ${S(g, [i, 0])[1]} L${S(g, [i - 1, 1])[0]} ${S(g, [i - 1, 1])[1]} L${S(g, [i + 1, 1])[0]} ${S(g, [i + 1, 1])[1]} Z`} fill={VIO} fillOpacity={0.1} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
              <RMark V={S(g, [i, 0])} A={S(g, [i - 1, 1])} B={S(g, [i + 1, 1])} color={VIO} />
            </G>
          ))}
        </>
      }
    >
      <Chip x={960} y={610} color={VIO} a={s(0, 0.15)} b={s(3, 0)}>Case 2: the square corner at the lone dot?</Chip>
      <Chip x={1650} y={385} color={GRN} a={s(1, 0.6)} b={s(2, 0)} size={40}>that's case 1</Chip>
      <T x={620} y={182} w={700} size={52} color={ERR} a={s(2, 0.5)} b={s(3, 0)}>✗ too narrow!</T>
      <T x={760} y={560} w={420} size={40} color={GREY} center a={s(3, 0.4)} b={s(4, 0)}>some steps left</T>
      <T x={1160} y={560} w={420} size={40} color={GREY} center a={s(3, 0.62)} b={s(4, 0)}>some steps right</T>
      <T x={1420} y={200} w={460} size={44} a={s(4, 0.15)} b={s(5, 0)}>1 across, 1 down</T>
      <Eq x={1420} y={290} size={50} pieces={[['\\text{side}^2 = 1 + 1 = 2', s(4, 0.4)]]} b={s(5, 0)} />
      <T x={1420} y={200} w={460} size={44} a={s(6, 0.15)} b={s(7, 0)}>2 across, 1 down</T>
      <Eq x={1420} y={290} size={50} pieces={[['4 + 1 = 5', s(6, 0.55)]]} b={s(7, 0)} />
      <TRow n={0} a1={s(5, 0.12)} a2={s(5, 0.6)} b={s(12, 0)} hl={s(11, 0.1)} />
      <TRow n={1} a1={s(7, 0.1)} a2={s(7, 0.55)} b={s(12, 0)} dim={s(11, 0)} />
      <TRow n={2} a1={s(8, 0.12)} a2={s(8, 0.6)} b={s(12, 0)} dim={s(11, 0)} />
      <TRow n={3} a1={s(9, 0.12)} a2={s(9, 0.5)} b={s(12, 0)} dim={s(11, 0)} />
      <T x={1420} y={200} w={460} size={44} a={s(10, 0.1)} b={s(11, 0)}>Longer splits don't fit 5 dots</T>
      <T x={1420} y={330} w={460} size={44} color={GREY} a={s(10, 0.5)} b={s(11, 0)}>flipped: same sums</T>
      <T x={960} y={640} w={1500} size={46} center color={ERR} a={s(12, 0.7)} b={s(13, 0)}>✗ no neighbor on one side</T>
      <Chip x={1650} y={290} color={VIO} a={s(12, 0.86)} b={s(13, 0)} size={64}>3</Chip>
      <Eq x={1420} y={290} size={64} pieces={[['3 + 3 = 6', s(13, 0.72)]]} />
    </Fig>
  );
};

// ---------- count ----------
const Count: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  return (
    <AbsoluteFill>
      <Eq x={330} y={190} size={110} pieces={[['\\textcolor{#0cc281}{40} + \\textcolor{#7b61ff}{6}', s(0, 0.05)], ['= 46', s(0, 0.58)]]} />
      <ChoiceRow y={680} a={s(0, 0.1)} hl={2} hlAt={s(0, 0.6)} />
      <Confetti x={1650} y={240} start={s(0, 0.84)} seed={17} />
      <Answer x={1650} y={240} value="C" start={s(0, 0.84)} chime={CHIME} />
      <T x={300} y={420} w={520} size={44} color={GRN} a={s(1, 0.1)}>with a straight-up side</T>
      <T x={300} y={520} w={520} size={44} color={VIO} a={s(1, 0.3)}>without one</T>
      <H a={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 840, top: 418, width: 40 * 12, height: 56, borderRadius: 14, background: GRN }} />
        <div style={{ position: 'absolute', left: 840 + 40 * 12 + 24, top: 410, fontSize: 56, fontWeight: 900, color: GRN }}>40</div>
      </H>
      <H a={s(1, 0.3)}>
        <div style={{ position: 'absolute', left: 840, top: 518, width: 6 * 12, height: 56, borderRadius: 14, background: VIO }} />
        <div style={{ position: 'absolute', left: 840 + 6 * 12 + 24, top: 510, fontSize: 56, fontWeight: 900, color: VIO }}>6</div>
      </H>
      <T x={1480} y={414} w={300} size={52} color={OK} a={s(1, 0.5)}>wins!</T>
    </AbsoluteFill>
  );
};

// ---------- circle ----------
const Circle: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  const g = F5;
  const th = (Math.PI * 60) / 180;
  const demo: P = [0.5 + 0.5 * Math.cos(th), 0.5 * Math.sin(th)];
  const dp = S(g, demo);
  return (
    <Fig
      svg={
        <>
          <Dots g={g} />
          {/* L0–L1: the idea */}
          <Seg g={g} p={[0, 0]} q={[1, 0]} color={GRN} a={s(0, 0.1)} b={s(2, 0)} />
          <Arc g={g} c={0.5} r={0.5} color={VIO} a={s(0, 0.4)} b={s(2, 0)} />
          <Tri g={g} pts={[[0, 0], [1, 0], demo]} color={VIO} corner={2} a={s(1, 0.3)} b={s(2, 0)} fill={0.1} w={6} />
          {/* L2: one step */}
          <Seg g={g} p={[0, 0]} q={[1, 0]} color={GRN} a={s(2, 0.05)} b={s(3, 0)} />
          <Arc g={g} c={0.5} r={0.5} color={VIO} a={s(2, 0.15)} b={s(3, 0)} />
          <XM g={g} p={[0.5, 1]} a={s(2, 0.55)} b={s(3, 0)} />
          {/* L3: two steps */}
          <Seg g={g} p={[1, 0]} q={[3, 0]} color={GRN} a={s(3, 0.05)} b={s(4, 0)} />
          <Arc g={g} c={2} r={1} color={VIO} a={s(3, 0.15)} b={s(4, 0)} />
          <Ring g={g} p={[2, 1]} color={OK} a={s(3, 0.55)} b={s(4, 0)} />
          {/* L4: three and four steps */}
          <Seg g={g} p={[0, 0]} q={[3, 0]} color={GRN} a={s(4, 0.05)} b={s(4, 0.5)} />
          <Arc g={g} c={1.5} r={1.5} color={VIO} a={s(4, 0.1)} b={s(4, 0.5)} />
          <XM g={g} p={[1.5 - Math.sqrt(1.25), 1]} a={s(4, 0.3)} b={s(4, 0.5)} size={36} />
          <XM g={g} p={[1.5 + Math.sqrt(1.25), 1]} a={s(4, 0.3)} b={s(4, 0.5)} size={36} />
          <Seg g={g} p={[0, 0]} q={[4, 0]} color={GRN} a={s(4, 0.55)} b={s(5, 0)} />
          <Arc g={g} c={2} r={2} color={VIO} a={s(4, 0.58)} b={s(5, 0)} />
          <XM g={g} p={[2 - Math.sqrt(3), 1]} a={s(4, 0.82)} b={s(5, 0)} size={36} />
          <XM g={g} p={[2 + Math.sqrt(3), 1]} a={s(4, 0.82)} b={s(5, 0)} size={36} />
          {/* L5: the three two-step pairs */}
          <DotNums g={g} a={s(5, 0.02)} row={0} />
          {[0, 1, 2].map((i) => (
            <G key={i}>
              <Seg g={g} p={[i, 0]} q={[i + 2, 0]} color={GRN} a={s(5, 0.12 + 0.17 * i)} dim={i < 2 ? s(5, 0.27 + 0.17 * i) : undefined} />
              <Arc g={g} c={i + 1} r={1} color={VIO} a={s(5, 0.14 + 0.17 * i)} dim={i < 2 ? s(5, 0.29 + 0.17 * i) : undefined} />
              <Ring g={g} p={[i + 1, 1]} color={OK} a={s(5, 0.26 + 0.17 * i)} />
            </G>
          ))}
        </>
      }
    >
      <T x={960} y={640} w={1500} size={46} center a={s(1, 0.15)} b={s(2, 0)}>
        <span style={{ color: VIO }}>on the circle</span> = square corner at the lone dot
      </T>
      <T x={dp[0] + 40} y={dp[1] - 90} w={420} size={36} color={VIO} a={s(1, 0.5)} b={s(2, 0)}>any point on the circle</T>
      <Eq x={1420} y={290} size={52} pieces={[['\\text{radius} = \\dfrac{1}{2}', s(2, 0.4)]]} b={s(3, 0)} />
      <T x={1420} y={450} w={460} size={44} color={ERR} a={s(2, 0.6)} b={s(3, 0)}>too small</T>
      <Eq x={1420} y={290} size={52} pieces={[['\\text{radius} = 1', s(3, 0.3)]]} b={s(4, 0)} />
      <T x={1420} y={430} w={460} size={44} color={OK} a={s(3, 0.6)} b={s(4, 0)}>✓ right on the dot</T>
      <T x={1420} y={215} w={460} size={52} a={s(4, 0.1)} b={s(4, 0.5)}>3 steps</T>
      <T x={1420} y={215} w={460} size={52} a={s(4, 0.58)} b={s(5, 0)}>4 steps</T>
      <T x={1420} y={215} w={460} size={52} color={GRN} a={s(5, 0.6)}>3 per row</T>
      <Eq x={1420} y={300} size={60} pieces={[['3 \\times 2 = 6', s(5, 0.8)]]} />
      <T x={960} y={640} w={1500} size={50} center a={s(6, 0.1)}>Rows farther apart? Use the circle test!</T>
    </Fig>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; a: number; letter: string; tex: string; note: string; h: number; extra?: React.ReactNode }> = ({ x, y, a, letter, tex, note, h, extra }) => (
  <Card x={x} y={y} w={780} a={a} color={ERR} style={{ height: h }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ width: 70, height: 70, borderRadius: '50%', background: ERR, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={tex} size={64} />
    </div>
    <div style={{ fontSize: 42, fontWeight: 700, color: GREY, marginTop: 14 }}>{note}</div>
    {extra}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <TrapCard x={300} y={170} a={s(0, 0.12)} letter="A" tex="40" note="stopped after case 1" h={200} />
      <TrapCard x={1100} y={170} a={s(1, 0.12)} letter="B" tex="40 + 3 = 43" note="forgot the flipped three" h={200} />
      <TrapCard x={300} y={410} a={s(2, 0.12)} letter="D" tex="40 + 12 = 52" note="counted the six twice:" h={290} extra={<div style={{ opacity: ease(f, s(2, 0.5), 10), marginTop: 6 }}><Tex tex="6 + 6 = 12" size={56} color={ERR} /></div>} />
      <TrapCard
        x={1100}
        y={410}
        a={s(3, 0.12)}
        letter="E"
        tex="100"
        note="every triangle"
        h={420}
        extra={
          <div style={{ marginTop: 8 }}>
            <div style={{ opacity: ease(f, s(4, 0.1), 10) }}>
              <Tex tex="4 + 3 + 2 + 1 = 10" size={54} color={ERR} />
            </div>
            <div style={{ opacity: ease(f, s(4, 0.55), 10), marginTop: 6 }}>
              <Tex tex="10 \times 5 \times 2 = 100" size={54} color={ERR} />
            </div>
          </div>
        }
      />
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VQ = 'Two rows of 6 dots, still 1 unit apart. How many right triangles now?';
const Variant: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  return (
    <Fig svg={<Dots g={F6} />}>
      <Card x={300} y={600} w={1080} a={s(0, 0.2)} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.28 }}>
        <Mark on={s(0, 0.5)}>{VQ}</Mark>
      </Card>
    </Fig>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Fig svg={<Dots g={F6} />}>
    <Card x={300} y={600} w={1080} a={-20} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.28 }}>
      {VQ}
    </Card>
    <Countdown scene={scene} seconds={5} x={1640} y={420} tick={TICK} />
  </Fig>
);
const VA: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  const g = F6;
  return (
    <Fig
      svg={
        <>
          <Dots g={g} />
          {range(12).map((n) => (
            <Ring key={n} g={g} p={[n % 6, Math.floor(n / 6)]} color={GRN} a={s(0, 0.05)} b={s(0, 0.55)} r={28} />
          ))}
          <Tri g={g} pts={[[2, 1], [1, 0], [3, 0]]} color={VIO} corner={0} a={s(1, 0.2)} b={s(2, 0)} m={30} />
          <DotNums g={g} a={s(2, 0.02)} />
          {[1, 2, 3, 4].map((i, n) => (
            <Tri key={i} g={g} pts={[[i, 1], [i - 1, 0], [i + 1, 0]]} color={VIO} a={s(2, 0.15 + 0.15 * n)} dim={n < 3 ? s(2, 0.3 + 0.15 * n) : undefined} fill={0.1} m={30} />
          ))}
          {[1, 2, 3, 4].map((i, n) => (
            <G key={`m${i}`} a={s(2, 0.17 + 0.15 * n)} dim={n < 3 ? s(2, 0.3 + 0.15 * n) : undefined}>
              <RMark V={S(g, [i, 1])} A={S(g, [i - 1, 0])} B={S(g, [i + 1, 0])} color={VIO} m={30} />
            </G>
          ))}
        </>
      }
    >
      <Eq x={330} y={596} size={60} pieces={[['12 \\times 5 = 60', s(0, 0.3)]]} />
      <T x={870} y={606} w={700} size={42} color={GREY} a={s(0, 0.3)}>12 dots, 5 partners each</T>
      <Eq x={330} y={664} size={60} pieces={[['4 \\times 2 = 8', s(2, 0.62)]]} />
      <T x={870} y={674} w={700} size={42} color={GREY} a={s(2, 0.5)}>4 per row, 2 rows</T>
      <Eq x={330} y={732} size={60} pieces={[['60 + 8', s(3, 0.06)], ['= 68', s(3, 0.84)]]} />
      <Confetti x={1620} y={720} start={s(3, 0.95)} seed={29} />
      <Answer x={1620} y={720} value="68" start={s(3, 0.95)} chime={CHIME} />
    </Fig>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = cue(scene);
  return (
    <AbsoluteFill>
      <Card x={260} y={220} w={1400} a={s(0, 0.1)} style={{ fontSize: 72, fontWeight: 900, textAlign: 'center', padding: '34px 40px' }}>
        Sort by where the <span style={{ color: ERR }}>square corner</span> sits.
      </Card>
      <Card x={260} y={470} w={1400} a={s(1, 0.1)} color={GRN} style={{ fontSize: 56, fontWeight: 800 }}>
        <span style={{ color: GRN }}>Straight-up sides:</span> quick count
      </Card>
      <Card x={260} y={640} w={1400} a={s(1, 0.5)} color={VIO} style={{ fontSize: 56, fontWeight: 800 }}>
        <span style={{ color: VIO }}>Slanted ones:</span> hunt separately
      </Card>
      <SignOff start={s(2, 0.1)} text="Keep counting carefully!" />
    </AbsoluteFill>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  case1: Case1,
  case2: Case2,
  count: Count,
  circle: Circle,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const u = 152;
  const P = (i: number, j: number): P => [42 + u * i, 360 - u * (j - 0.5)];
  const poly = (pts: P[]) => `M${pts.map((p) => p.join(' ')).join(' L')} Z`;
  const gr = [P(0, 0), P(2, 0), P(0, 1)];
  const vi = [P(2, 0), P(4, 0), P(3, 1)];
  const mark = (V: P, A: P, B: P, color: string) => <RMark V={V} A={A} B={B} m={30} color={color} />;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="r" style={{ color: ERR }}>right</span>, 'triangles?']}>
      <svg viewBox="0 0 690 600" style={{ width: '100%', height: '100%' }}>
        <path d={poly(gr)} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
        <path d={poly(vi)} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={14} strokeLinejoin="round" />
        {mark(gr[0], gr[1], gr[2], GRN)}
        {mark(vi[2], vi[0], vi[1], VIO)}
        {range(2).flatMap((j) => range(5).map((i) => <circle key={`${i}${j}`} cx={P(i, j)[0]} cy={P(i, j)[1]} r={23} fill={C.ink} />))}
      </svg>
    </ThumbFrame>
  );
};
