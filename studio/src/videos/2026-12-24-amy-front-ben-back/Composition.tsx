import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-amy-front-ben-back';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#e9ecef';
const GL = '#cfd4da';
const GR = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const SLATE = '#64748b';

const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- the row of floor spots and the kids ----------
type G = { x0: number; y: number; s: number };
const sx = (g: G, i: number) => g.x0 + i * 204 * g.s; // left edge of spot i
const rowX = (n: number, s: number) => (1920 - ((n - 1) * 204 + 180) * s) / 2;

const KID: Record<string, { label: string; color: string }> = {
  A: { label: 'Amy', color: GR },
  B: { label: 'Ben', color: VIO },
  W: { label: 'W', color: SLATE },
  X: { label: 'X', color: SLATE },
  Y: { label: 'Y', color: SLATE },
  Z: { label: 'Z', color: SLATE },
};

const XMark: React.FC<{ x: number; y: number; r?: number; color?: string; op?: number }> = ({ x, y, r = 20, color = RED, op = 1 }) => (
  <g opacity={op} stroke={color} strokeWidth={r * 0.45} strokeLinecap="round">
    <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
    <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
  </g>
);

const Spots: React.FC<{ g: G; n: number; op?: number; fills?: (string | undefined)[] }> = ({ g, n, op = 1, fills = [] }) => (
  <g opacity={op}>
    {Array.from({ length: n }, (_, i) => (
      <rect key={i} x={sx(g, i)} y={g.y} width={180 * g.s} height={180 * g.s} rx={30 * g.s} fill={fills[i] ?? GREY} stroke={fills[i] ? (fills[i] === C.primarySoft ? GR : VIO) : GL} strokeWidth={2} />
    ))}
  </g>
);

/** A kid standing on the spot whose top-left is (x, y). */
const KidAt: React.FC<{ x: number; y: number; s?: number; code: string; op?: number; ring?: boolean; glow?: number; ghost?: boolean }> = ({ x, y, s = 1, code, op = 1, ring, glow = 0, ghost }) => {
  const k = KID[code];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={ghost ? op * 0.5 : op}>
      {glow > 0 && <circle cx={90} cy={90} r={100} fill="none" stroke={VIO} strokeWidth={10} opacity={glow} />}
      <circle cx={90} cy={56} r={30} fill={ghost ? 'none' : k.color} stroke={k.color} strokeWidth={ghost ? 6 : 0} strokeDasharray={ghost ? '10 8' : undefined} />
      <path d="M14 170 Q14 98 90 98 Q166 98 166 170 Z" fill={ghost ? 'none' : k.color} stroke={k.color} strokeWidth={ghost ? 6 : 0} strokeDasharray={ghost ? '12 9' : undefined} />
      <text x={90} y={150} textAnchor="middle" fontSize={Math.max(50, 48 / s)} fontWeight={900} fill={ghost ? k.color : '#fff'} stroke={ghost ? undefined : k.color} strokeWidth={12} strokeLinejoin="round" paintOrder="stroke" fontFamily={NUNITO}>
        {k.label}
      </text>
      {ring && (
        <>
          <circle cx={90} cy={90} r={100} fill="none" stroke={RED} strokeWidth={10} />
          <XMark x={160} y={22} r={22} />
        </>
      )}
    </g>
  );
};

/** Glue link between two neighbouring spots i and i+1. */
const Link: React.FC<{ g: G; i: number; op?: number; w?: number }> = ({ g, i, op = 1, w = 12 }) => {
  const a = sx(g, i) + 90 * g.s;
  const b = sx(g, i + 1) + 90 * g.s;
  return <path d={`M${a} ${g.y + 6 * g.s} Q${(a + b) / 2} ${g.y - 56 * g.s} ${b} ${g.y + 6 * g.s}`} fill="none" stroke={OK} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

// ---------- moving kids: order strings (A Ann, B Ben, C Cal, W X Y Z) + keyframes ----------
type Pose = { x: number; y: number; s: number; op: number };
type KF = { t: number; order: string; dur?: number; arcs?: Record<string, number> };
const poseIn = (order: string, code: string, g: G, wait?: Record<string, Pose>): Pose | null => {
  const i = order.indexOf(code);
  if (i >= 0) return { x: sx(g, i), y: g.y, s: g.s, op: 1 };
  return wait?.[code] ?? null;
};
const poseAt = (kfs: KF[], code: string, g: G, f: number, wait?: Record<string, Pose>): Pose | null => {
  let k = 0;
  for (let j = 0; j < kfs.length; j++) if (kfs[j].t <= f) k = j;
  const cur = poseIn(kfs[k].order, code, g, wait);
  if (k === 0 || !cur) return cur;
  const prev = poseIn(kfs[k - 1].order, code, g, wait);
  if (!prev) return cur;
  const p = ease(f, kfs[k].t, kfs[k].dur ?? 18);
  const arc = (kfs[k].arcs?.[code] ?? 0) * Math.sin(Math.PI * p);
  return { x: lerp(prev.x, cur.x, p), y: lerp(prev.y, cur.y, p) + arc, s: lerp(prev.s, cur.s, p), op: 1 };
};
type Flag = { op?: number; ring?: boolean; glow?: number; ghost?: boolean };
const Kids: React.FC<{ codes: string; g: G; kfs: KF[]; wait?: Record<string, Pose>; flags?: Record<string, Flag> }> = ({ codes, g, kfs, wait, flags = {} }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {codes.split('').map((c) => {
        const p = poseAt(kfs, c, g, f, wait);
        if (!p) return null;
        const fl = flags[c] ?? {};
        return <KidAt key={c} x={p.x} y={p.y} s={p.s} code={c} op={fl.op ?? 1} ring={fl.ring} glow={fl.glow} ghost={fl.ghost} />;
      })}
    </g>
  );
};
const orderAt = (kfs: KF[], f: number) => {
  let k = 0;
  for (let j = 0; j < kfs.length; j++) if (kfs[j].t <= f) k = j;
  return kfs[k].order;
};

// ---------- html helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 900, size = 48, color = C.ink, start, end, weight = 800, align = 'center', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; center?: boolean; strike?: number }> = ({ x, y, tex, size = 64, start, end, color, center, strike = 0 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: center ? x - 800 : x, top: y, width: center ? 1600 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ position: 'relative' }}>
        <Tex tex={tex} size={size} color={color} />
        {strike > 0 && <div style={{ position: 'absolute', left: -12, top: '50%', width: `calc(${strike * 100}% + 24px)`, height: 9, marginTop: -4, borderRadius: 5, background: RED, transform: 'rotate(-1.5deg)' }} />}
      </div>
    </div>
  );
};

/** Equation whose result appears later (the "=" stays glued to the left part). */
const EqReveal: React.FC<{ x: number; y: number; left: string; right: string; start: number; reveal: number; size?: number; center?: boolean; rightColor?: string }> = ({ x, y, left, right, start, reveal, size = 64, center, rightColor = OK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const r = ease(f, reveal, 10);
  return (
    <div style={{ position: 'absolute', left: center ? x - 800 : x, top: y, width: center ? 1600 : undefined, display: 'flex', justifyContent: center ? 'center' : undefined, gap: 22, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={left} size={size} />
      <span style={{ opacity: r, transform: `scale(${0.85 + 0.15 * r})` }}>
        <Tex tex={right} size={size} color={rightColor} />
      </span>
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start) }}>
      <svg width={size} height={size} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Pillbox: React.FC<{ x: number; y: number; start: number; end?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, bg = VIO, size = 44, children }) => {
  const f = useCurrentFrame();
  const a = end === undefined ? ease(f, start, 12) : W(start, end, f);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>{children}</div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const VALS = ['144', '192', '216', '240', '360'];
const ChoiceRow: React.FC<{ x: number; y: number; fs?: number; show: (i: number) => number; hl?: (i: number) => number; hlColor?: (i: number) => string; gap?: number }> = ({ x, y, fs = 56, show, hl = () => 0, hlColor = () => GR, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {VALS.map((v, i) => {
        const h = hl(i);
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, show(i), 10),
              background: h > 0 ? `color-mix(in srgb, ${hlColor(i)} ${Math.round(h * 22)}%, #fff)` : C.card,
              border: `5px solid ${h > 0 ? hlColor(i) : 'transparent'}`,
              borderRadius: 18,
              padding: `6px ${Math.round(fs * 0.34)}px`,
              fontSize: fs,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `translateY(${(1 - ease(f, show(i), 10)) * 24}px) scale(${1 + 0.07 * h})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: fs * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** Fades its children in at a and out at b. */
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = b === undefined ? ease(f, a, 12) : W(a, b, f);
  return <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

/** Brackets under spots i..j (pixel x of left and right edge). */
const Bracket: React.FC<{ x1: number; x2: number; y: number; label: string; color?: string; op?: number }> = ({ x1, x2, y, label, color = GR, op = 1 }) => (
  <g opacity={op}>
    <path d={`M${x1} ${y - 16} V${y} H${x2} V${y - 16}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    <text x={(x1 + x2) / 2} y={y + 56} textAnchor="middle" fontSize={48} fontWeight={800} fill={color} fontFamily={NUNITO}>
      {label}
    </text>
  </g>
);

// ---------- amy-front-ben-back pieces ----------
const g6: G = { x0: 360, y: 420, s: 1 };
const FILL6 = [C.primarySoft, C.primarySoft, C.primarySoft, C.violetSoft, C.violetSoft, C.violetSoft];
const FILL_V = [C.primarySoft, C.primarySoft, C.primarySoft, C.primarySoft, C.violetSoft, C.violetSoft];
const Q = 'Six kids stand in a row. Amy must be in one of the first three spots, Ben must be in one of the last three spots, and they must not stand next to each other. How many orders are possible?';
const QV = 'Six kids again. Amy must be in one of the first four spots. Ben must be in one of the last two. They still can’t stand next to each other. How many orders?';

/** Spot numbers under the row; zone = how many spots are Amy's (green), the rest violet. */
const NumRow: React.FC<{ g: G; n: number; zone: number; show: (i: number) => number; size?: number }> = ({ g, n, zone, show, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <text key={i} x={sx(g, i) + 90 * g.s} y={g.y + 180 * g.s + 52} textAnchor="middle" fontSize={size} fontWeight={900} fill={i < zone ? GR : VIO} fontFamily={NUNITO} opacity={ease(f, show(i), 10)}>
          {i + 1}
        </text>
      ))}
    </g>
  );
};

/** A grid of pairs: rows = Amy's spots, columns = Ben's spots. */
const PairGrid: React.FC<{ x: number; y: number; rows: number[]; cols: number[]; cell?: number; start: number; red?: [number, number]; redAt?: number; okAt?: number; pulse?: number }> = ({ x, y, rows, cols, cell = 120, start, red, redAt = 1e9, okAt = 1e9, pulse = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const gap = 8;
  const st = cell + gap;
  const r = ease(f, redAt, 10);
  const k = ease(f, okAt, 12);
  return (
    <g opacity={o}>
      {cols.map((c, j) => (
        <text key={'c' + j} x={x + j * st + cell / 2} y={y - 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={VIO} fontFamily={NUNITO}>{c}</text>
      ))}
      <text x={x + (cols.length * st - gap) / 2} y={y - 78} textAnchor="middle" fontSize={48} fontWeight={900} fill={VIO} fontFamily={NUNITO}>Ben</text>
      <text x={x - 20} y={y - 18} textAnchor="end" fontSize={48} fontWeight={900} fill={GR} fontFamily={NUNITO}>Amy</text>
      {rows.map((rr, i) => (
        <text key={'r' + i} x={x - 40} y={y + i * st + cell / 2 + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={GR} fontFamily={NUNITO}>{rr}</text>
      ))}
      {rows.map((_, i) =>
        cols.map((_, j) => {
          const bad = red && red[0] === i && red[1] === j;
          const fill = bad ? `color-mix(in srgb, ${RED} ${Math.round(r * 100)}%, ${C.primarySoft})` : `color-mix(in srgb, ${OK} ${Math.round(k * 45)}%, ${C.primarySoft})`;
          return <rect key={i + '-' + j} x={x + j * st} y={y + i * st} width={cell} height={cell} rx={22} fill={fill} stroke={bad && r > 0.5 ? RED : GR} strokeWidth={4 + pulse * 6} />;
        }),
      )}
      {red && r > 0.5 && <XMark x={x + red[1] * st + cell / 2} y={y + red[0] * st + cell / 2} r={32} color="#fff" op={r} />}
    </g>
  );
};

/** One row of the case list: "Amy k" then the Ben spots 4, 5, 6 (one may be crossed) and "= n". */
const ListRow: React.FC<{ x: number; y: number; k: 1 | 2 | 3; start: number; crossAt?: number; sumAt?: number; hot?: number }> = ({ x, y, k, start, crossAt = 1e9, sumAt = 1e9, hot = 0 }) => {
  const f = useCurrentFrame();
  const c = ease(f, crossAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) }}>
      <div style={{ width: 190, fontSize: 52, fontWeight: 900, color: GR }}>Amy {k}</div>
      {[4, 5, 6].map((n) => {
        const crossed = k === 3 && n === 4;
        return (
          <div key={n} style={{ position: 'relative', width: 84, height: 76, borderRadius: 18, background: crossed ? `color-mix(in srgb, ${RED} ${Math.round(c * 100)}%, ${VIO})` : VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: hot > 0 && crossed ? `0 0 0 ${6 * hot}px ${RED}` : undefined }}>
            {n}
            {crossed && c > 0.1 && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${c * 100}% + 12px)`, height: 9, marginTop: -4, borderRadius: 5, background: '#fff', transform: 'rotate(-14deg)' }} />}
          </div>
        );
      })}
      <div style={{ marginLeft: 8, opacity: ease(f, sumAt, 10) }}>
        <Tex tex={`= ${k === 3 ? 2 : 3}`} size={56} color={OK} />
      </div>
    </div>
  );
};

const Head: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => (
  <Win a={start} b={end}>
    <div style={{ position: 'absolute', left: 160, top: 130, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '6px 34px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ color: C.muted, fontSize: 52, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  </Win>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t = at(scene, 0, 0.35);
  const kfs: KF[] = [{ t: -1, order: 'A...B.' }];
  return (
    <Bg>
      <Stage>
        <Spots g={g6} n={6} />
        <Kids codes="AB" g={g6} kfs={kfs} />
      </Stage>
      <Pillbox x={1000} y={300} start={t} bg={RED} size={72}>?</Pillbox>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [{ t: -1, order: 'A...B.' }];
  const c = [0.2, 0.37, 0.56, 0.72, 0.88].map((p) => t(4, p));
  const win = (i: number) => W(c[i], i < 4 ? c[i + 1] : t(4, 1), f, 8);
  const fillOn = ease(f, t(2, 0.3), 14);
  return (
    <Bg>
      <Card x={150} y={130} w={1620} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <Mark on={t(1, 0.55)}>Six kids</Mark> stand in a row. Amy must be in one of the <Mark on={t(2, 0.2)}>first three spots</Mark>, Ben must be in one of the{' '}
        <Mark on={t(2, 0.6)}>last three spots</Mark>, and they <Mark on={t(3, 0.1)}>must not stand next to each other</Mark>. <Mark on={t(3, 0.7)}>How many</Mark> orders are possible?
      </Card>
      <Stage>
        <Spots g={g6} n={6} fills={fillOn > 0.5 ? FILL6 : []} />
        <Kids codes="AB" g={g6} kfs={kfs} />
      </Stage>
      <ChoiceRow x={350} y={680} show={(i) => t(4, 0.05 + i * 0.03)} hl={win} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g: G = { x0: 360, y: 190, s: 1 };
  const gw: G = { x0: 520, y: 650, s: 0.8 };
  const kfs: KF[] = [{ t: -1, order: 'WXYZ' }];
  const wait: Record<string, Pose> = {};
  const w = ease(f, t(1, 0.1), 14);
  return (
    <Bg>
      <Stage>
        <Spots g={g} n={6} fills={FILL6} />
        <NumRow g={g} n={6} zone={3} show={(i) => t(0, 0.1 + i * 0.12)} />
        <Bracket x1={sx(g, 0)} x2={sx(g, 2) + 180} y={g.y + 270} label="Amy" color={GR} op={ease(f, t(0, 0.4), 12)} />
        <Bracket x1={sx(g, 3)} x2={sx(g, 5) + 180} y={g.y + 270} label="Ben" color={VIO} op={ease(f, t(0, 0.75), 12)} />
        <g opacity={w}>
          <Kids codes="WXYZ" g={gw} kfs={kfs} wait={wait} />
        </g>
      </Stage>
      <Say x={960} y={g.y + 360} w={900} size={48} color={SLATE} start={t(1, 0.1)} end={undefined}>the other four kids</Say>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      {Q}
    </Card>
    <ChoiceRow x={110} y={500} fs={48} gap={14} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: pairs ----------
const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const top: G = { x0: 700, y: 90, s: 0.6 };
  const z: G = { x0: 980, y: 580, s: 0.8 };
  const pulse = W(t(2, 0.1), t(2, 0.5), f, 8) + W(t(2, 0.5), t(2, 0.9), f, 8);
  return (
    <Bg>
      <Stage>
        <Spots g={top} n={6} fills={FILL6} />
        <NumRow g={top} n={6} zone={3} show={() => 1} size={40} />
        <PairGrid x={400} y={430} rows={[1, 2, 3]} cols={[4, 5, 6]} start={t(1, 0.1)} red={[2, 0]} redAt={t(4, 0.3)} okAt={t(5, 0.35)} pulse={pulse} />
        <g opacity={W(t(3, 0), t(5, 0), f, 10)}>
          <Spots g={z} n={2} fills={[C.primarySoft, C.violetSoft]} />
          <g opacity={ease(f, t(4, 0.2), 12)}>
            <KidAt x={sx(z, 0)} y={z.y} s={z.s} code="A" />
            <KidAt x={sx(z, 1)} y={z.y} s={z.s} code="B" />
          </g>
          <line x1={sx(z, 0) + 144 + 9.5} x2={sx(z, 0) + 144 + 9.5} y1={z.y - 30} y2={z.y + 174} stroke={RED} strokeWidth={8} strokeDasharray="14 10" opacity={W(t(3, 0.4), t(4, 0.2), f, 12)} />
          <g opacity={ease(f, t(4, 0.3), 10)}>
            <rect x={sx(z, 0) - 12} y={z.y - 12} width={sx(z, 1) + 144 - sx(z, 0) + 24} height={168} rx={34} fill="none" stroke={RED} strokeWidth={10} />
            <XMark x={sx(z, 1) + 144 + 12} y={z.y - 12} r={22} />
          </g>
          <text x={sx(z, 0) + 72} y={z.y + 100} textAnchor="middle" fontSize={64} fontWeight={900} fill={GR} fontFamily={NUNITO} opacity={ease(f, t(3, 0.25), 10)}>3</text>
          <text x={sx(z, 1) + 72} y={z.y + 100} textAnchor="middle" fontSize={64} fontWeight={900} fill={VIO} fontFamily={NUNITO} opacity={ease(f, t(3, 0.6), 10)}>4</text>
        </g>
      </Stage>
      <Win a={t(0, 0.15)} b={t(1, 0)}>
        <Pillbox x={680} y={300} start={t(0, 0.2)} bg={GR} size={52}>Amy</Pillbox>
        <Pillbox x={1100} y={300} start={t(0, 0.35)} bg={VIO} size={52}>Ben</Pillbox>
      </Win>
      <TexAt x={1000} y={300} tex="3 \times 3 = 9" start={t(1, 0.5)} size={64} />
      <Win a={t(3, 0)} b={t(5, 0)}>
        <Pillbox x={840} y={480} start={t(3, 0.25)} bg={GR} size={44}>Amy’s last spot</Pillbox>
        <Pillbox x={1080} y={770} start={t(3, 0.6)} bg={VIO} size={44}>Ben’s first spot</Pillbox>
      </Win>
      <TexAt x={1000} y={380} tex="9 - 1 = 8" start={t(5, 0.3)} size={64} color={OK} />
    </Bg>
  );
};

// ---------- Solution 1: the rest ----------
const Sol1Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g: G = { x0: 360, y: 240, s: 1 };
  const wait: Record<string, Pose> = {
    W: { x: 560, y: 520, s: 0.8, op: 1 },
    X: { x: 760, y: 520, s: 0.8, op: 1 },
    Y: { x: 960, y: 520, s: 0.8, op: 1 },
    Z: { x: 1160, y: 520, s: 0.8, op: 1 },
  };
  const fl = [0.05, 0.25, 0.45, 0.65].map((p) => t(1, p));
  const kfs: KF[] = [
    { t: -1, order: 'A...B.' },
    { t: fl[0], order: 'AW..B.', dur: 14 },
    { t: fl[1], order: 'AWX.B.', dur: 14 },
    { t: fl[2], order: 'AWXYB.', dur: 14 },
    { t: fl[3], order: 'AWXYBZ', dur: 14 },
  ];
  const reveal = t(3, 0.3);
  const end = t(3, 0.95);
  return (
    <Bg>
      <Stage>
        <Spots g={g} n={6} />
        <Kids codes="ABWXYZ" g={g} kfs={kfs} wait={wait} />
      </Stage>
      <Pillbox x={360} y={140} start={t(0, 0.3)} bg={OK} size={46}>one of the 8 good pairs</Pillbox>
      {[1, 2, 3, 5].map((sp, i) => (
        <TexAt key={sp} x={sx(g, sp) + 90} y={440} tex={String(4 - i)} start={fl[i] + 12} size={72} center />
      ))}
      <Say x={1500} y={540} w={380} size={44} color={SLATE} start={fl[0]} end={t(2, 0)}>4 kids to pick from</Say>
      <TexAt x={160} y={690} tex="4 \times 3 \times 2 \times 1 = 24" start={t(1, 0.75)} size={56} />
      <EqReveal x={160} y={780} left="8 \times 24 =" right="192" start={t(2, 0.2)} reveal={reveal} size={64} />
      <Confetti x={1680} y={640} start={end} seed={7} />
      <Answer x={1680} y={700} value="B" start={end} chime={CHIME} />
      <Say x={1330} y={790} w={500} size={52} color={OK} start={reveal} align="left">192 orders</Say>
    </Bg>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <ListRow x={160} y={170} k={1} start={t(0, 0.4)} sumAt={t(1, 0.7)} />
      <ListRow x={160} y={310} k={2} start={t(0, 0.6)} sumAt={t(2, 0.7)} />
      <ListRow x={160} y={450} k={3} start={t(0, 0.8)} crossAt={t(3, 0.3)} sumAt={t(3, 0.8)} />
      <TexAt x={1020} y={230} tex="3 + 3 + 2 = 8" start={t(4, 0.1)} size={64} />
      <EqReveal x={1020} y={340} left="8 \times 24 =" right="192" start={t(4, 0.4)} reveal={t(4, 0.7)} size={64} />
      <Tick x={1700} y={350} start={t(4, 0.85)} />
      <Card x={160} y={650} w={1600} start={t(5, 0.3)} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center' }}>
        One person’s spot changes the next person’s choices
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const gs: G = { x0: 400, y: 330, s: 0.8 };
  const kd: KF[] = [{ t: -1, order: '..AB..' }];
  const e: G = { x0: 360, y: 270, s: 1 };
  const ke: KF[] = [
    { t: -1, order: '.A..B.' },
    { t: t(7, 0.3), order: '.B..A.', dur: 24, arcs: { A: -90, B: 90 } },
    { t: t(8, 0.05), order: 'AB....', dur: 24, arcs: { A: -90, B: 90 } },
  ];
  const kerr = ease(f, t(8, 0.45), 10);
  return (
    <Bg>
      {/* A */}
      <Head letter="A" value="144" start={0} end={t(3, 0)} />
      <Win a={t(0, 0.2)} b={t(3, 0)}>
        <TexAt x={160} y={290} tex="3 \times 2 = 6" start={t(1, 0.1)} size={56} />
        <TexAt x={160} y={380} tex="6 \times 24 = 144" start={t(1, 0.55)} size={56} color={RED} />
        <ListRow x={860} y={170} k={1} start={t(2, 0.05)} sumAt={t(2, 0.1)} />
        <ListRow x={860} y={300} k={2} start={t(2, 0.15)} sumAt={t(2, 0.2)} />
        <ListRow x={860} y={430} k={3} start={t(2, 0.25)} crossAt={t(2, 0.4)} sumAt={t(2, 0.4)} hot={W(t(2, 0.45), t(3, 0), f, 8)} />
        <Pillbox x={1500} y={450} start={t(2, 0.55)} bg={RED} size={44}>only here</Pillbox>
      </Win>
      {/* C */}
      <Head letter="C" value="216" start={t(3, 0)} end={t(4, 0)} />
      <Win a={t(3, 0)} b={t(4, 0)}>
        <Stage>
          <PairGrid x={1000} y={260} rows={[1, 2, 3]} cols={[4, 5, 6]} start={t(3, 0.1)} red={[2, 0]} redAt={t(3, 0.5)} cell={110} />
        </Stage>
        <TexAt x={160} y={290} tex="9 \times 24 = 216" start={t(3, 0.25)} size={56} color={RED} />
        <Pillbox x={160} y={400} start={t(3, 0.6)} bg={RED} size={44}>bad pair left in</Pillbox>
      </Win>
      {/* D */}
      <Head letter="D" value="240" start={t(4, 0)} end={t(6, 0)} />
      <Win a={t(4, 0)} b={t(6, 0)}>
        <Stage>
          <Spots g={gs} n={6} />
          <Kids codes="AB" g={gs} kfs={kd} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Link key={i} g={gs} i={i} op={i === 2 ? ease(f, t(4, 0.4), 10) : ease(f, t(5, 0.1 + i * 0.12), 10)} />
          ))}
        </Stage>
        <TexAt x={160} y={600} tex="5 \times 2 = 10" start={t(5, 0.5)} size={56} />
        <TexAt x={160} y={690} tex="10 \times 24 = 240" start={t(5, 0.8)} size={56} color={RED} />
      </Win>
      {/* E */}
      <Head letter="E" value="360" start={t(6, 0)} />
      <Win a={t(6, 0)}>
        <Stage>
          <Spots g={e} n={6} fills={FILL6} />
          <Kids codes="AB" g={e} kfs={ke} flags={{ B: { ring: kerr > 0.5 } }} />
        </Stage>
        <Pillbox x={620} y={500} start={t(6, 0.4)} end={t(7, 0)} bg={GR} size={44}>Amy before Ben</Pillbox>
        <Pillbox x={620} y={500} start={t(7, 0.3)} end={t(8, 0)} bg={VIO} size={44}>Ben before Amy</Pillbox>
        <TexAt x={160} y={600} tex="6 \times 5 \times 4 \times 3 \times 2 \times 1 = 720" start={t(7, 0.45)} end={t(8, 0)} size={52} />
        <TexAt x={160} y={690} tex="720 \div 2 = 360" start={t(7, 0.75)} end={t(8, 0)} size={56} color={RED} />
        <Pillbox x={900} y={520} start={t(8, 0.4)} bg={RED} size={48}>Ben in the first three!</Pillbox>
      </Win>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g: G = { x0: 360, y: 250, s: 1 };
  const a = ease(f, t(0, 0.5), 12);
  const b = ease(f, t(1, 0.3), 12);
  const fills = [0, 1, 2, 3, 4, 5].map((i) => (i < 4 ? (a > 0.5 ? C.primarySoft : undefined) : b > 0.5 ? C.violetSoft : undefined));
  return (
    <Bg>
      <Stage>
        <Spots g={g} n={6} fills={fills} />
        <NumRow g={g} n={6} zone={4} show={(i) => (i < 4 ? t(0, 0.3 + i * 0.1) : t(1, 0.2 + (i - 4) * 0.2))} />
      </Stage>
      <Pillbox x={360} y={130} start={t(0, 0.3)} bg={GR} size={48}>Amy: first four</Pillbox>
      <Pillbox x={1180} y={130} start={t(1, 0.25)} bg={VIO} size={48}>Ben: last two</Pillbox>
      <Pillbox x={620} y={560} start={t(1, 0.6)} bg={RED} size={52}>not next to each other</Pillbox>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      {QV}
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
  </Bg>
);

// ---------- variant: the answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const reveal = t(4, 0.3);
  const end = t(4, 0.55);
  return (
    <Bg>
      <Stage>
        <PairGrid x={400} y={230} rows={[1, 2, 3, 4]} cols={[5, 6]} start={t(0, 0.2)} red={[3, 0]} redAt={t(1, 0.35)} okAt={t(1, 0.8)} />
      </Stage>
      <TexAt x={900} y={230} tex="4 \times 2 = 8" start={t(0, 0.6)} size={64} />
      <TexAt x={900} y={330} tex="8 - 1 = 7" start={t(1, 0.7)} size={64} color={OK} />
      <TexAt x={900} y={430} tex="4 \times 3 \times 2 \times 1 = 24" start={t(2, 0.3)} size={56} />
      <EqReveal x={900} y={530} left="7 \times 24 =" right="168" start={t(3, 0.1)} reveal={reveal} size={64} />
      <Confetti x={1600} y={640} start={end} seed={13} />
      <Chime at={t(4, 0.95)} />
      <Say x={900} y={650} w={600} size={56} color={OK} start={reveal} align="left">168 orders</Say>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const m: G = { x0: 840, y: 650, s: 0.8 };
  const wait: Record<string, Pose> = {
    W: { x: 900, y: 400, s: 0.8, op: 1 },
    X: { x: 1060, y: 400, s: 0.8, op: 1 },
    Y: { x: 1220, y: 400, s: 0.8, op: 1 },
    Z: { x: 1380, y: 400, s: 0.8, op: 1 },
  };
  const kfs: KF[] = [
    { t: -1, order: 'A...B.' },
    { t: t(1, 0.3), order: 'AWXYBZ', dur: 26 },
  ];
  return (
    <Bg>
      <Stage>
        <PairGrid x={250} y={250} rows={[1, 2, 3]} cols={[4, 5, 6]} start={t(0, 0.1)} red={[2, 0]} redAt={t(0, 0.5)} okAt={t(0, 0.8)} />
        <Spots g={m} n={6} />
        <Kids codes="ABWXYZ" g={m} kfs={kfs} wait={wait} />
      </Stage>
      <Card x={800} y={150} w={1000} start={t(0, 0.1)} color={GR} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center' }}>
        People with rules first,<br />then drop the bad pairs
      </Card>
      <SignOff start={t(2, 0.1)} text="Find your spot!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Sol1Pairs,
  'sol1-rest': Sol1Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: six spots, three green and three violet, Amy at the left end, Ben at the right ----------
export const Thumb: React.FC = () => {
  const kfs: KF[] = [{ t: -1, order: 'A....B' }];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Mind the', <span key="a" style={{ color: RED }}>gap?</span>]}>
      <svg viewBox="340 330 1260 340" style={{ width: 'calc(100% + 60px)', maxWidth: 'none', flex: 'none', transform: 'translateX(-35px)', height: '100%' }}>
        <Spots g={g6} n={6} fills={FILL6} />
        <Kids codes="AB" g={g6} kfs={kfs} />
      </svg>
    </ThumbFrame>
  );
};
