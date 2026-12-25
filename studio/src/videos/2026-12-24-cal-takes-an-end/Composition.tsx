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

export const SLUG = '2026-12-24-cal-takes-an-end';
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
  A: { label: 'Ann', color: GR },
  B: { label: 'Ben', color: GR },
  C: { label: 'Cal', color: VIO },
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

const Spots: React.FC<{ g: G; n: number; op?: number }> = ({ g, n, op = 1 }) => (
  <g opacity={op}>
    {Array.from({ length: n }, (_, i) => (
      <rect key={i} x={sx(g, i)} y={g.y} width={180 * g.s} height={180 * g.s} rx={30 * g.s} fill={GREY} stroke={GL} strokeWidth={2} />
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
      <text x={90} y={150} textAnchor="middle" fontSize={Math.max(50, 48 / s)} fontWeight={900} fill={ghost ? k.color : '#fff'} fontFamily={NUNITO}>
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

/** Rounded rectangle around spots i .. i+k-1; label sits below it. */
const BlockBox: React.FC<{ g: G; i: number; k: number; color?: string; label?: string; op?: number }> = ({ g, i, k, color = GR, label, op = 1 }) => {
  const x = sx(g, i) - 14 * g.s;
  const w = (k - 1) * 204 * g.s + 180 * g.s + 28 * g.s;
  const y = g.y - 14 * g.s;
  const h = 180 * g.s + 28 * g.s;
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={36 * g.s} fill={color === VIO ? C.violetSoft : C.primarySoft} stroke={color} strokeWidth={9} />
      {label && (
        <text x={x + w / 2} y={y + h + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={color} fontFamily={NUNITO}>
          {label}
        </text>
      )}
    </g>
  );
};

/** Same, from pixel poses (the box follows moving kids). */
const BoxAround: React.FC<{ a: Pose; b: Pose; color?: string; label?: string; op?: number }> = ({ a, b, color = GR, label, op = 1 }) => {
  const x = a.x - 14 * a.s;
  const w = b.x + 180 * b.s - a.x + 28 * a.s;
  const y = a.y - 14 * a.s;
  const h = 180 * a.s + 28 * a.s;
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={36 * a.s} fill={color === VIO ? C.violetSoft : C.primarySoft} stroke={color} strokeWidth={9} />
      {label && (
        <text x={x + w / 2} y={y + h + 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={color} fontFamily={NUNITO}>
          {label}
        </text>
      )}
    </g>
  );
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

// ---------- name chips (mini rows of orders) ----------
const CHW = 140;
const NameChip: React.FC<{ x: number; y: number; code: string; op?: number }> = ({ x, y, code, op = 1 }) => (
  <g opacity={op}>
    <rect x={x} y={y} width={CHW} height={68} rx={20} fill={KID[code].color} />
    <text x={x + CHW / 2} y={y + 49} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff" fontFamily={NUNITO}>
      {KID[code].label}
    </text>
  </g>
);
const Trio: React.FC<{ x: number; y: number; codes: string; op?: number; ring?: boolean }> = ({ x, y, codes, op = 1, ring }) => (
  <g opacity={op}>
    {codes.split('').map((c, i) => (
      <NameChip key={i} x={x + i * (CHW + 8)} y={y} code={c} />
    ))}
    {ring && (
      <>
        <rect x={x - 8} y={y - 8} width={3 * CHW + 16 + 16} height={84} rx={26} fill="none" stroke={RED} strokeWidth={7} />
        <XMark x={x + 3 * CHW + 16 + 10} y={y - 6} r={14} />
      </>
    )}
  </g>
);

// ---------- pieces rows (6, 5 or 4 "things") ----------
type Piece = 'blk' | 'big' | 'C' | 'W' | 'X' | 'Y' | 'Z';
const PieceAt: React.FC<{ g: G; i: number; p: Piece; op?: number; ring?: boolean; glow?: number }> = ({ g, i, p, op = 1, ring, glow }) => {
  const x = sx(g, i);
  if (p === 'blk' || p === 'big') {
    const big = p === 'big';
    const col = big ? VIO : GR;
    return (
      <g transform={`translate(${x} ${g.y}) scale(${g.s})`} opacity={op}>
        <rect width={180} height={180} rx={32} fill={col} />
        {big ? (
          <>
            <text x={90} y={86} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" fontFamily={NUNITO}>big</text>
            <text x={90} y={140} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" fontFamily={NUNITO}>block</text>
          </>
        ) : (
          <>
            <circle cx={58} cy={64} r={22} fill="#fff" />
            <circle cx={122} cy={64} r={22} fill="#fff" />
            <rect x={70} y={58} width={40} height={12} rx={6} fill="#fff" />
            <text x={90} y={146} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" fontFamily={NUNITO}>block</text>
          </>
        )}
        {ring && <circle cx={90} cy={90} r={100} fill="none" stroke={RED} strokeWidth={10} />}
      </g>
    );
  }
  return <KidAt x={x} y={g.y} s={g.s} code={p} op={op} ring={ring} glow={glow} />;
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

const VALS = ['240', '400', '480', '960', '1440'];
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

const Q7 = 'Seven kids stand in a row. Ann and Ben must stand next to each other, and Cal must stand at one of the ends. How many orders are possible?';
const Q6 = 'Six kids stand in a row. Ann and Ben must stand next to each other, and Cal must stand at one of the ends. How many orders?';

type Pt = { t: number; x: number; y: number; s: number };
/** Walks one token through keyframes (hop arc). */
const walk = (f: number, pts: Pt[]) => {
  let k = 0;
  for (let j = 0; j < pts.length; j++) if (pts[j].t <= f) k = j;
  if (k === 0) return pts[0];
  const p = ease(f, pts[k].t, 18);
  return { x: lerp(pts[k - 1].x, pts[k].x, p), y: lerp(pts[k - 1].y, pts[k].y, p) - Math.sin(Math.PI * p) * 70, s: lerp(pts[k - 1].s, pts[k].s, p) };
};

const Heart: React.FC<{ x: number; y: number; op?: number }> = ({ x, y, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(1.5)`} opacity={op}>
    <path d="M0 22 C-40 -6 -18 -34 0 -16 C18 -34 40 -6 0 22 Z" fill={RED} />
  </g>
);

// ---------- intro ----------
const G7: G = { x0: 258, y: 420, s: 1 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tC = at(scene, 0, 0.1);
  const tL = at(scene, 0, 0.5);
  const kfs: KF[] = [{ t: -1, order: 'CWABXYZ' }];
  return (
    <Bg>
      <Stage>
        <Spots g={G7} n={7} />
        <Kids codes="CWABXYZ" g={G7} kfs={kfs} flags={{ C: { glow: ease(f, tC, 14) * (0.75 + 0.25 * Math.sin(f / 5)) } }} />
        <Link g={G7} i={2} op={ease(f, tL, 12)} />
        <Heart x={sx(G7, 2) + 192} y={G7.y - 85} op={ease(f, tL + 6, 12)} />
      </Stage>
      <Pillbox x={258} y={300} start={tC} bg={VIO} size={48}>Cal wants an end</Pillbox>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = lerp(1, 0.85, ease(f, 0, 18));
  const g: G = { x0: lerp(258, rowX(7, 0.85), ease(f, 0, 18)), y: 420, s };
  const kfs: KF[] = [{ t: -1, order: 'CWABXYZ' }];
  const c = [at(scene, 4, 0.2), at(scene, 4, 0.37), at(scene, 4, 0.56), at(scene, 4, 0.72), at(scene, 4, 0.88)];
  const win = (i: number) => W(c[i], i < 4 ? c[i + 1] : at(scene, 4, 1), f, 8);
  const pulse = W(at(scene, 2, 0.3), at(scene, 2, 0.9), f, 10);
  return (
    <Bg>
      <Card x={150} y={150} w={1620} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <Mark on={at(scene, 1, 0.55)}>Seven kids</Mark> stand in a row. <Mark on={at(scene, 2, 0.15)}>Ann and Ben must stand next to each other</Mark>, and{' '}
        <Mark on={at(scene, 2, 0.6)}>Cal must stand at one of the ends</Mark>. <Mark on={at(scene, 3, 0.1)}>How many orders</Mark> are possible?
      </Card>
      <Stage>
        <Spots g={g} n={7} />
        <Kids codes="CWABXYZ" g={g} kfs={kfs} />
        <Link g={g} i={2} w={12 + pulse * 10} />
      </Stage>
      <ChoiceRow x={350} y={650} show={(i) => at(scene, 4, 0.05 + i * 0.03)} hl={win} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => at(scene, i, p);
  const m: G = { x0: 258, y: 210, s: 0.8 };
  const m2: G = { x0: 258, y: 410, s: 0.8 };
  const g: G = { x0: 258, y: 300, s: 1 };
  const sw = ease(f, t(2, 0.35), 26);
  const arc = Math.sin(Math.PI * sw) * 110;
  const kfs: KF[] = [{ t: -1, order: 'CWABXYZ' }];
  const wPose = poseAt(kfs, 'W', g, f)!;
  const xPose = poseAt(kfs, 'X', g, f)!;
  const endGlow = (i: number) => ease(f, t(1, 0.2 + i * 0.35), 10);
  return (
    <Bg>
      <Win a={0} b={t(1, 0)}>
        <Stage>
          <g opacity={ease(f, t(0, 0.08), 12)}>
            <Spots g={m} n={2} />
            <KidAt x={sx(m, 0)} y={m.y} s={m.s} code="A" />
            <KidAt x={sx(m, 1)} y={m.y} s={m.s} code="B" />
            <Link g={m} i={0} />
          </g>
          <g opacity={ease(f, t(0, 0.55), 12)}>
            <Spots g={m2} n={3} />
            <KidAt x={sx(m2, 0)} y={m2.y} s={m2.s} code="A" />
            <KidAt x={sx(m2, 1)} y={m2.y} s={m2.s} code="W" />
            <KidAt x={sx(m2, 2)} y={m2.y} s={m2.s} code="B" />
            <XMark x={780} y={m2.y + 72} r={30} op={0.95} />
          </g>
        </Stage>
        <Pillbox x={900} y={265} start={t(0, 0.2)} bg={OK} size={52}>next to</Pillbox>
        <Pillbox x={900} y={465} start={t(0, 0.65)} bg={RED} size={52}>not next to</Pillbox>
        <Tick x={780} y={262} start={t(0, 0.3)} />
      </Win>
      <Win a={t(1, 0)}>
        <Stage>
          <Spots g={g} n={7} />
          <Kids codes="CWABXYZ" g={g} kfs={kfs} flags={{ W: { op: 0 }, X: { op: 0 } }} />
          {[0, 6].map((i) => (
            <rect key={i} x={sx(g, i) - 8} y={g.y - 8} width={196} height={196} rx={38} fill="none" stroke={VIO} strokeWidth={9} opacity={endGlow(i === 0 ? 0 : 1) * W(0, t(2, 0), f, 8)} />
          ))}
          <g opacity={ease(f, t(1, 0.55), 12) * (1 - ease(f, t(2, 0), 8))}>
            <KidAt x={sx(g, 6) + 18} y={g.y - 150} s={0.8} code="C" ghost />
          </g>
          <KidAt x={wPose.x + (xPose.x - wPose.x) * sw} y={wPose.y - arc} code="W" />
          <KidAt x={xPose.x + (wPose.x - xPose.x) * sw} y={xPose.y + arc} code="X" />
          <Link g={g} i={2} />
        </Stage>
        <Pillbox x={sx(g, 0) - 40} y={g.y + 220} start={t(1, 0.2)} end={t(2, 0)} bg={VIO} size={46}>left end</Pillbox>
        <Pillbox x={sx(g, 6) - 70} y={g.y + 220} start={t(1, 0.55)} end={t(2, 0)} bg={VIO} size={46}>right end</Pillbox>
        <Pillbox x={1120} y={g.y - 100} start={t(2, 0.4)} bg={VIO}>new order!</Pillbox>
        <Card x={560} y={550} w={800} start={t(2, 0.5)} color={OK} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
          Count every order
        </Card>
      </Win>
      <ChoiceRow x={350} y={730} show={() => 0} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      {Q7}
    </Card>
    <ChoiceRow x={110} y={470} fs={48} gap={14} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: place Cal first ----------
const GC: G = { x0: 258, y: 330, s: 1 };
const Sol1Cal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const pts: Pt[] = [
    { t: -1, x: 1720, y: GC.y, s: 0.8 },
    { t: t(1, 0.05), x: sx(GC, 0), y: GC.y, s: 1 },
    { t: t(1, 0.4), x: sx(GC, 6), y: GC.y, s: 1 },
    { t: t(2, 0), x: sx(GC, 0), y: GC.y, s: 1 },
  ];
  const c = walk(f, pts);
  return (
    <Bg>
      <Stage>
        <Spots g={GC} n={7} />
        {[1, 2].map((k) => (
          <g key={k} opacity={0.35 * W(pts[k].t + 14, pts[k + 1 < pts.length ? k + 1 : k].t + 14, f, 8) * (k === 1 ? 1 : 0)}>
            <KidAt x={sx(GC, 0)} y={GC.y} code="C" ghost />
          </g>
        ))}
        <KidAt x={c.x} y={c.y} s={c.s} code="C" />
        <Bracket x1={sx(GC, 1)} x2={sx(GC, 6) + 180} y={GC.y + 250} label="6 spots" op={ease(f, t(2, 0.35), 12)} />
      </Stage>
      <Pillbox x={780} y={190} start={t(1, 0.7)} bg={OK} size={52}>2 ways</Pillbox>
      <Pillbox x={258} y={190} start={t(0, 0.5)} bg={VIO} size={48}>Cal first</Pillbox>
    </Bg>
  );
};

const G5: G = { x0: rowX(5, 1), y: 330, s: 1 };
const Sol1Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [
    { t: -1, order: 'CWAXBYZ' },
    { t: t(0, 0.55), order: 'CWABXYZ', dur: 22, arcs: { B: -90, X: 90 } },
  ];
  const five: Piece[] = ['blk', 'W', 'X', 'Y', 'Z'];
  const slotAt = [0.12, 0.28, 0.42, 0.56, 0.7];
  const act = slotAt.filter((p) => f >= t(2, p)).length - 1;
  return (
    <Bg>
      <Win a={0} b={t(1, 0.02)}>
        <Stage>
          <Spots g={GC} n={7} />
          <Kids codes="CWABXYZ" g={GC} kfs={kfs} />
          <Link g={GC} i={2} op={ease(f, t(0, 0.78), 10)} />
          <BlockBox g={GC} i={2} k={2} label="block" op={ease(f, t(0, 0.78), 12)} />
        </Stage>
      </Win>
      <Win a={t(1, 0.02)}>
        <Stage>
          <NameChip x={258} y={175} code="C" />
        </Stage>
        <Pillbox x={420} y={172} start={t(1, 0.05)} bg={SLATE} size={44}>at an end: 2 ways</Pillbox>
        <Stage>
          <Spots g={G5} n={5} />
          {five.map((p, i) => (
            <PieceAt key={i} g={G5} i={i} p={p} />
          ))}
        </Stage>
        <Pillbox x={G5.x0} y={252} start={t(1, 0.3)} bg={GR} size={44}>5 things</Pillbox>
        {slotAt.map((p, i) => {
          const o = ease(f, t(2, p), 8) * (1 - ease(f, t(3, 0), 10));
          return (
            <div key={i} style={{ position: 'absolute', left: sx(G5, i), top: 530, width: 180, textAlign: 'center', fontSize: 84, fontWeight: 900, color: act === i ? GR : C.ink, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
              {5 - i}
            </div>
          );
        })}
        <Stage>
          {act >= 0 && f < t(3, 0) && <rect x={sx(G5, act) - 8} y={G5.y - 8} width={196} height={196} rx={38} fill="none" stroke={GR} strokeWidth={8} />}
        </Stage>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 625, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, t(2, 0.05), 10) * (1 - ease(f, t(3, 0), 10)) }}>choices left for each spot</div>
        <EqReveal x={330} y={690} left="5 \times 4 \times 3 \times 2 \times 1 =" right="120" start={t(2, 0.5)} reveal={t(2, 0.88)} size={64} />
        <Win a={t(3, 0.1)}>
          <Stage>
            <NameChip x={440} y={570} code="A" />
            <NameChip x={440 + CHW + 8} y={570} code="B" />
            <text x={800} y={625} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted} fontFamily={NUNITO}>⇄</text>
            <NameChip x={870} y={570} code="B" />
            <NameChip x={870 + CHW + 8} y={570} code="A" />
          </Stage>
          <Pillbox x={1250} y={568} start={t(3, 0.55)} bg={OK} size={46}>2 ways</Pillbox>
        </Win>
      </Win>
    </Bg>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reveal = at(scene, 1, 0.1);
  const end = at(scene, 1, 0.95);
  return (
    <Bg>
      <EqReveal x={960} y={250} left="2 \times 120 \times 2 =" right="480" start={at(scene, 0, 0.05)} reveal={reveal} size={88} center />
      <Pillbox x={300} y={400} start={at(scene, 0, 0.3)} bg={VIO} size={44}>Cal's ends</Pillbox>
      <Pillbox x={640} y={400} start={at(scene, 0, 0.5)} bg={GR} size={44}>the five pieces</Pillbox>
      <Pillbox x={1080} y={400} start={at(scene, 0, 0.75)} bg={OK} size={44}>block flips</Pillbox>
      <ChoiceRow x={350} y={600} show={() => 0} hl={(i) => (i === 2 ? ease(f, end, 10) : 0)} hlColor={() => OK} />
      <Confetti x={1700} y={420} start={end} seed={7} />
      <Answer x={1700} y={420} value="480" start={end} chime={CHIME} />
    </Bg>
  );
};

// ---------- Solution 2: share out the places ----------
const G6: G = { x0: rowX(6, 1), y: 250, s: 1 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [{ t: -1, order: 'CWAXBYZ' }, { t: t(0, 0.6), order: 'CWABXYZ', dur: 22, arcs: { B: -90, X: 90 } }];
  const six: Piece[] = ['W', 'blk', 'X', 'C', 'Y', 'Z'];
  const stepT = [0.35, 0.46, 0.57, 0.68, 0.79, 0.9];
  const calIdx = stepT.filter((p) => f >= t(4, p)).length - 1;
  const calPts: Pt[] = [{ t: -1, x: sx(G6, 0), y: G6.y, s: 1 }, ...stepT.slice(1).map((p, i) => ({ t: t(4, p), x: sx(G6, i + 1), y: G6.y, s: 1 }))];
  const cal = walk(f, calPts);
  const ends = ease(f, t(7, 0.05), 12);
  const barBase = 620;
  const barH = 100;
  return (
    <Bg>
      {/* line 0: the 7-kid row, Cal's rule off */}
      <Win a={0} b={t(1, 0)}>
        <Stage>
          <Spots g={GC} n={7} />
          <Kids codes="CWABXYZ" g={GC} kfs={kfs} flags={{ C: { op: 1 - 0.65 * ease(f, t(0, 0.3), 12) } }} />
          <Link g={GC} i={2} op={ease(f, t(0, 0.78), 10)} />
          <BlockBox g={GC} i={2} k={2} label="block" op={ease(f, t(0, 0.78), 12)} />
        </Stage>
        <Pillbox x={258} y={175} start={0} bg={OK} size={44}>Ann and Ben together</Pillbox>
        <Pillbox x={1000} y={175} start={t(0, 0.3)} bg={SLATE} size={44}>
          <span style={{ textDecoration: 'line-through' }}>Cal at an end</span>
        </Pillbox>
      </Win>
      {/* lines 1-3: six pieces and the totals */}
      <Win a={t(1, 0)} b={t(4, 0)}>
        <Stage>
          <Spots g={G6} n={6} />
          {six.map((p, i) => (
            <PieceAt key={i} g={G6} i={i} p={p} />
          ))}
        </Stage>
        <Pillbox x={G6.x0} y={165} start={t(1, 0.2)} bg={GR} size={48}>6 things</Pillbox>
        <EqReveal x={330} y={500} left="6 \times 5 \times 4 \times 3 \times 2 \times 1 =" right="720" start={t(2, 0.05)} reveal={t(2, 0.8)} size={56} />
        <EqReveal x={330} y={610} left="720 \times 2 =" right="1440" start={t(3, 0.05)} reveal={t(3, 0.65)} size={56} />
        <Say x={900} y={632} w={800} size={40} color={C.muted} start={t(3, 0.75)} align="left" weight={700}>Ann and Ben together</Say>
      </Win>
      {/* lines 4-8: the six places */}
      <Win a={t(4, 0)}>
        <Stage>
          <Spots g={G6} n={6} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={sx(G6, i)} y={G6.y} width={180} height={180} rx={30} fill={i === 0 || i === 5 ? OK : 'none'} opacity={0.3 * ends * (i === 0 || i === 5 ? 1 : 0)} />
          ))}
          {[0, 5].map((i) => (
            <rect key={i} x={sx(G6, i) - 8} y={G6.y - 8} width={196} height={196} rx={38} fill="none" stroke={OK} strokeWidth={9} opacity={ends} />
          ))}
          {calIdx >= 0 && f < t(5, 0) && <KidAt x={cal.x} y={cal.y} code="C" />}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <text key={i} x={sx(G6, i) + 90} y={G6.y + 250} textAnchor="middle" fontSize={56} fontWeight={900} fill={VIO} fontFamily={NUNITO} opacity={ease(f, t(4, 0.05 + i * 0.03), 8)}>
              {i + 1}
            </text>
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const o = ease(f, t(5, 0.1 + i * 0.1), 12);
            const hot = i === 0 || i === 5;
            const col = f >= t(7, 0.05) ? (hot ? OK : GL) : VIO;
            return (
              <g key={i} opacity={o * (f >= t(7, 0.05) && !hot ? 0.45 : 1)}>
                <rect x={sx(G6, i)} y={barBase - barH * o} width={180} height={barH * o} rx={14} fill={col} opacity={0.85} />
                <text x={sx(G6, i) + 90} y={barBase - 30} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" fontFamily={NUNITO} opacity={ease(f, t(6, 0.5 + i * 0.05), 8)}>
                  240
                </text>
              </g>
            );
          })}
        </Stage>
        <Pillbox x={G6.x0} y={165} start={t(4, 0.1)} end={t(5, 0.2)} bg={VIO} size={44}>Cal's place</Pillbox>
        <Pillbox x={G6.x0} y={165} start={t(5, 0.25)} end={t(7, 0)} bg={GR} size={44}>same share for every place</Pillbox>
        <Win a={t(6, 0.05)} b={t(8, 0.1)}>
          <Win a={0} b={t(7, 0)}>
            <EqReveal x={330} y={650} left="1440 \div 6 =" right="240" start={t(6, 0.05)} reveal={t(6, 0.6)} size={56} />
          </Win>
          <Win a={t(7, 0)}>
            <EqReveal x={330} y={650} left="2 \\times 240 =" right="480" start={t(7, 0.2)} reveal={t(7, 0.65)} size={56} />
            <Tick x={1000} y={660} start={t(7, 0.8)} />
          </Win>
        </Win>
        <Chime at={t(7, 0.93)} />
        <Card x={140} y={730} w={1640} start={t(8, 0.45)} color={GR} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '10px 24px' }}>
          Special spot? Place that kid first.
        </Card>
      </Win>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; value: string; a: number; b?: number; children?: React.ReactNode }> = ({ letter, value, a, b, children }) => (
  <Win a={a} b={b}>
    <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, height: 660, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 190, top: 165, fontSize: 84, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
      <span style={{ color: C.muted, fontSize: 56, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
    <div style={{ position: 'absolute', right: 190, top: 185, fontSize: 48, fontWeight: 800, color: OK }}>480 ✓</div>
    {children}
  </Win>
);

/** Six place boxes (scaled), each with its 240. */
const GT: G = { x0: 540, y: 330, s: 0.7 };
const Boxes: React.FC<{ lit: (i: number) => number; color?: string }> = ({ lit, color = VIO }) => (
  <g>
    <Spots g={GT} n={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i}>
        <rect x={sx(GT, i)} y={GT.y} width={180 * GT.s} height={180 * GT.s} rx={30 * GT.s} fill={color} opacity={0.3 * lit(i)} />
        <rect x={sx(GT, i)} y={GT.y} width={180 * GT.s} height={180 * GT.s} rx={30 * GT.s} fill="none" stroke={color} strokeWidth={8} opacity={lit(i)} />
        <text x={sx(GT, i) + 90 * GT.s} y={GT.y + 90 * GT.s + 17} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>
          240
        </text>
      </g>
    ))}
  </g>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const GA: G = { x0: 422, y: 330, s: 0.8 };
  const stacks: [string, string][] = [['Cal left', 'Ann, Ben'], ['Cal left', 'Ben, Ann'], ['Cal right', 'Ann, Ben'], ['Cal right', 'Ben, Ann']];
  const nl = (v: number) => 300 + ((v - 330) / 180) * 1300;
  return (
    <Bg>
      {/* A */}
      <TrapCard letter="A" value="240" a={0} b={t(1, 0)}>
        <Stage>
          <Spots g={GA} n={7} />
          <rect x={sx(GA, 0) - 6} y={GA.y - 6} width={156} height={156} rx={26} fill="none" stroke={OK} strokeWidth={8} opacity={ease(f, t(0, 0.3), 10)} />
          <KidAt x={sx(GA, 0)} y={GA.y} s={0.8} code="C" op={ease(f, t(0, 0.25), 10)} />
          <rect x={sx(GA, 6) - 6} y={GA.y - 6} width={156} height={156} rx={26} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" opacity={ease(f, t(0, 0.62), 10)} />
          <KidAt x={sx(GA, 6)} y={GA.y} s={0.8} code="C" ghost op={ease(f, t(0, 0.65), 10)} />
        </Stage>
        <Pillbox x={400} y={560} start={t(0, 0.35)} bg={OK} size={44}>one end counted</Pillbox>
        <Pillbox x={1000} y={560} start={t(0, 0.7)} bg={RED} size={44}>the other end missed</Pillbox>
      </TrapCard>
      {/* D */}
      <TrapCard letter="D" value="960" a={t(1, 0)} b={t(3, 0)}>
        <Stage>
          <Boxes lit={(i) => (i >= 1 && i <= 4 ? ease(f, t(1, 0.3 + (i - 1) * 0.1), 10) : 0)} />
        </Stage>
        <Pillbox x={700} y={190} start={t(1, 0.15)} bg={RED} size={44}>Cal in the middle</Pillbox>
        <TexAt x={960} y={560} tex="4 \times 240 = 960" start={t(1, 0.7)} size={64} center />
        <TexAt x={960} y={660} tex="1440 - 480 = 960" start={t(2, 0.4)} size={64} center />
      </TrapCard>
      {/* E */}
      <TrapCard letter="E" value="1440" a={t(3, 0)} b={t(4, 0)}>
        <Stage>
          <Boxes lit={(i) => ease(f, t(3, 0.3 + i * 0.07), 10)} />
        </Stage>
        <Pillbox x={700} y={190} start={t(3, 0.15)} bg={RED} size={44}>Cal's rule left out</Pillbox>
        <TexAt x={960} y={560} tex="6 \times 240 = 1440" start={t(3, 0.7)} size={64} center />
      </TrapCard>
      {/* B */}
      <TrapCard letter="B" value="400" a={t(4, 0)}>
        <Win a={t(4, 0.05)} b={t(5, 0)}>
          <Stage>
            <circle cx={960} cy={450} r={110} fill={RED} />
            <text x={960} y={502} textAnchor="middle" fontSize={150} fontWeight={900} fill="#fff" fontFamily={NUNITO}>?</text>
          </Stage>
          <Say x={960} y={600} w={1300} size={52} color={C.ink} start={t(4, 0.45)}>no neat slip behind 400</Say>
        </Win>
        <Win a={t(5, 0)} b={t(6, 0)}>
          {stacks.map(([a, b], i) => (
            <div key={i} style={{ position: 'absolute', left: 175 + i * 400, top: 300, width: 370, height: 280, boxSizing: 'border-box', background: i < 2 ? C.violetSoft : C.primarySoft, border: `6px solid ${i < 2 ? VIO : GR}`, borderRadius: 28, textAlign: 'center', fontWeight: 800, fontSize: 48, color: C.ink, paddingTop: 16, opacity: ease(f, t(5, 0.12 + i * 0.12), 10), transform: `translateY(${(1 - ease(f, t(5, 0.12 + i * 0.12), 10)) * 20}px)` }}>
              <div>{a}</div>
              <div style={{ color: C.muted }}>{b}</div>
              <div style={{ fontSize: 96, fontWeight: 900, color: OK, lineHeight: 1.1 }}>120</div>
            </div>
          ))}
          <TexAt x={960} y={640} tex="4 \times 120 = 480" start={t(5, 0.75)} size={64} center />
        </Win>
        <Win a={t(6, 0)}>
          <Stage>
            <line x1={260} y1={470} x2={1660} y2={470} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
            {[360, 480].map((v, i) => (
              <g key={v} opacity={ease(f, t(6, 0.3 + i * 0.1), 10)}>
                <line x1={nl(v)} y1={440} x2={nl(v)} y2={500} stroke={OK} strokeWidth={10} strokeLinecap="round" />
                <text x={nl(v)} y={580} textAnchor="middle" fontSize={64} fontWeight={900} fill={OK} fontFamily={NUNITO}>{v}</text>
              </g>
            ))}
            <g opacity={ease(f, t(6, 0.55), 10)}>
              <circle cx={nl(400)} cy={470} r={22} fill={RED} />
              <text x={nl(400)} y={400} textAnchor="middle" fontSize={64} fontWeight={900} fill={RED} fontFamily={NUNITO}>400</text>
            </g>
          </Stage>
          <Pillbox x={560} y={640} start={t(6, 0.7)} bg={RED} size={46}>not a multiple of 120</Pillbox>
        </Win>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const G6v: G = { x0: rowX(6, 1), y: 440, s: 1 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kfs: KF[] = [{ t: -1, order: 'CWABXY' }];
  return (
    <Bg>
      <Card x={150} y={150} w={1620} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <Mark on={at(scene, 0, 0.12)}>Six kids</Mark> stand in a row. Ann and Ben must stand next to each other, and Cal must stand at one of the ends. How many orders?
      </Card>
      <Stage>
        <Spots g={G6v} n={6} op={ease(f, 8, 12)} />
        <g opacity={ease(f, 8, 12)}>
          <Kids codes="CWABXY" g={G6v} kfs={kfs} />
          <Link g={G6v} i={2} />
        </g>
      </Stage>
      <Pillbox x={300} y={680} start={at(scene, 0, 0.5)} bg={GR} size={44}>Ann, Ben: side by side</Pillbox>
      <Pillbox x={1040} y={680} start={at(scene, 0, 0.7)} bg={VIO} size={44}>Cal: at an end</Pillbox>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const g: G = { x0: 110, y: 480, s: 0.85 };
  const kfs: KF[] = [{ t: -1, order: 'CWABXY' }];
  return (
    <Bg>
      <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
        {Q6}
      </Card>
      <Stage>
        <Spots g={g} n={6} />
        <Kids codes="CWABXY" g={g} kfs={kfs} />
        <Link g={g} i={2} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant: the answer ----------
const G6a: G = { x0: rowX(6, 1), y: 270, s: 1 };
const G4v: G = { x0: rowX(4, 1), y: 330, s: 1 };
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const four: Piece[] = ['blk', 'W', 'X', 'Y'];
  const reveal = t(4, 0.1);
  const end = t(4, 0.95);
  return (
    <Bg>
      <Win a={0} b={t(1, 0)}>
        <Stage>
          <Spots g={G6a} n={6} />
          <Kids codes="CWABXY" g={G6a} kfs={[{ t: -1, order: 'CWABXY' }]} flags={{ C: { glow: ease(f, t(0, 0.1), 14) * (0.75 + 0.25 * Math.sin(f / 5)) } }} />
          <Link g={G6a} i={2} />
          <g opacity={ease(f, t(0, 0.45), 12)}>
            <KidAt x={sx(G6a, 5) + 18} y={G6a.y - 150} s={0.8} code="C" ghost />
          </g>
        </Stage>
        <Pillbox x={G6a.x0} y={500} start={t(0, 0.6)} bg={OK} size={52}>2 ways</Pillbox>
      </Win>
      <Win a={t(1, 0)}>
        <Stage>
          <NameChip x={G4v.x0} y={165} code="C" />
        </Stage>
        <Pillbox x={G4v.x0 + 160} y={162} start={t(1, 0.05)} bg={SLATE} size={44}>2 ways</Pillbox>
        <Stage>
          <Spots g={G4v} n={4} />
          {four.map((p, i) => (
            <PieceAt key={i} g={G4v} i={i} p={p} />
          ))}
        </Stage>
        <Pillbox x={G4v.x0} y={248} start={t(1, 0.4)} bg={GR} size={44}>4 things</Pillbox>
        <EqReveal x={160} y={540} left="4 \times 3 \times 2 \times 1 =" right="24" start={t(2, 0.05)} reveal={t(2, 0.7)} size={64} />
        <EqReveal x={160} y={650} left="2 \times 24 \times 2 =" right="96" start={t(3, 0.05)} reveal={reveal} size={72} />
        <Confetti x={1700} y={640} start={end} seed={11} />
        <Answer x={1700} y={640} value="96" start={end} chime={CHIME} />
      </Win>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g: G = { x0: rowX(7, 0.8), y: 640, s: 0.8 };
  const kfs: KF[] = [{ t: -1, order: 'CWAXBYZ' }, { t: t(0, 0.55), order: 'CWABXYZ', dur: 20, arcs: { B: -50, X: 50 } }, { t: t(1, 0.3), order: 'CWBAXYZ', dur: 22, arcs: { A: -60, B: 60 } }];
  return (
    <Bg>
      <Card x={160} y={170} w={1600} start={t(0, 0.1)} color={VIO} style={{ fontSize: 54, fontWeight: 800 }}>
        First place the kid with the special spot
      </Card>
      <Card x={160} y={310} w={1600} start={t(0, 0.55)} color={OK} style={{ fontSize: 54, fontWeight: 800 }}>
        Then glue the pair that must touch
      </Card>
      <Card x={160} y={450} w={1600} start={t(1, 0.1)} color={GR} style={{ fontSize: 54, fontWeight: 800 }}>
        Line up the pieces, and let the block flip
      </Card>
      <Stage>
        <g opacity={ease(f, t(0, 0.05), 12)}>
          <Spots g={g} n={7} />
          <Kids codes="CWABXYZ" g={g} kfs={kfs} />
          <Link g={g} i={2} op={ease(f, t(0, 0.7), 10)} />
        </g>
      </Stage>
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cal': Sol1Cal,
  'sol1-glue': Sol1Glue,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: seven kids, Ann + Ben linked in the middle, Cal on the right end ----------
export const Thumb: React.FC = () => {
  const g: G = { x0: 258, y: 420, s: 1 };
  const kfs: KF[] = [{ t: -1, order: 'WXABYZC' }];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who goes', <span key="a" style={{ color: RED }}>where?</span>]}>
      <svg viewBox="236 230 1460 400" style={{ width: '100%', height: '100%' }}>
        <Spots g={g} n={7} />
        <Kids codes="WXABYZC" g={g} kfs={kfs} flags={{ C: { glow: 0.9 } }} />
        <Link g={g} i={2} />
      </svg>
    </ThumbFrame>
  );
};
