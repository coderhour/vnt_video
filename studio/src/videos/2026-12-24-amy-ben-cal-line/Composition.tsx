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

export const SLUG = '2026-12-24-amy-ben-cal-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#e9ecef';
const GL = '#cfd4da';
const GR = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const SLATE = '#64748b';
const ORG = '#f97316';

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
  C: { label: 'Cal', color: ORG },
  W: { label: 'Dee', color: SLATE },
  X: { label: 'Eli', color: SLATE },
  Y: { label: 'Fay', color: SLATE },
  w: { label: '', color: SLATE },
  x: { label: '', color: SLATE },
  y: { label: '', color: SLATE },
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
const Link: React.FC<{ g: G; i: number; j?: number; op?: number; w?: number }> = ({ g, i, j = i + 1, op = 1, w = 12 }) => {
  const a = sx(g, i) + 90 * g.s;
  const b = sx(g, j) + 90 * g.s;
  return <path d={`M${a} ${g.y + 6 * g.s} Q${(a + b) / 2} ${g.y - (56 + 24 * (j - i - 1)) * g.s} ${b} ${g.y + 6 * g.s}`} fill="none" stroke={OK} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

/** Rounded rectangle around spots i .. i+k-1; label sits below it. */
const BlockBox: React.FC<{ g: G; i: number; k: number; color?: string; label?: string; op?: number }> = ({ g, i, k, color = GR, label, op = 1 }) => {
  const x = sx(g, i) - 14 * g.s;
  const w = (k - 1) * 204 * g.s + 180 * g.s + 28 * g.s;
  const y = g.y - 14 * g.s;
  const h = 180 * g.s + 28 * g.s;
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={36 * g.s} fill={color === VIO ? C.violetSoft : color === RED ? 'rgba(239, 67, 67, 0.14)' : C.primarySoft} stroke={color} strokeWidth={9} />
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
      <rect x={x} y={y} width={w} height={h} rx={36 * a.s} fill={color === VIO ? C.violetSoft : color === RED ? 'rgba(239, 67, 67, 0.14)' : C.primarySoft} stroke={color} strokeWidth={9} />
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
type Piece = 'blk' | 'big' | 'C' | 'W' | 'X' | 'Y';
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

const VALS = ['96', '144', '192', '216', '240'];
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

const QA = 'Six people, including Amy, Ben and Cal, stand in a row. Amy must stand next to Ben, and Cal must not stand next to Amy. How many different orders are possible?';
const QV = 'Five people, including Amy, Ben and Cal, stand in a row. Amy must stand next to Ben, and Cal must not stand next to Amy. How many orders?';

/** A red bar between two neighbouring spots: "not next to". */
const RedBar: React.FC<{ g: G; i: number; op?: number }> = ({ g, i, op = 1 }) => {
  const x = sx(g, i) + 180 * g.s + 12 * g.s;
  return <rect x={x - 7} y={g.y + 20 * g.s} width={14} height={140 * g.s} rx={7} fill={RED} opacity={op} />;
};

// ---------- intro ----------
const GI: G = { x0: 360, y: 300, s: 1 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tt = [at(scene, 0, 0.3), at(scene, 0, 0.5), at(scene, 0, 0.7)];
  const xs = [560, 900, 1240];
  return (
    <Bg>
      <Stage>
        <rect x={320} y={260} width={1280} height={260} rx={40} fill="#fff" stroke={GL} strokeWidth={10} />
        <Spots g={GI} n={6} />
        {['A', 'B', 'C'].map((c, i) => (
          <KidAt key={c} x={xs[i]} y={580} code={c} op={ease(f, tt[i], 12)} />
        ))}
      </Stage>
      {xs.map((x, i) => (
        <Pillbox key={i} x={x + 150} y={590} start={tt[i] + 6} bg={SLATE} size={56}>?</Pillbox>
      ))}
    </Bg>
  );
};

// ---------- question ----------
const GQ: G = { x0: rowX(6, 0.85), y: 480, s: 0.85 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = [at(scene, 4, 0.05), at(scene, 4, 0.27), at(scene, 4, 0.5), at(scene, 4, 0.66), at(scene, 4, 0.82)];
  const win = (i: number) => W(c[i], i < 4 ? c[i + 1] : at(scene, 4, 1), f, 8);
  const tA = at(scene, 2, 0.05);
  const tC = at(scene, 2, 0.55);
  return (
    <Bg>
      <Card x={150} y={130} w={1620} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>
        <Mark on={at(scene, 1, 0.6)}>Six people</Mark>, including Amy, Ben and Cal, stand in a row. <Mark on={tA}>Amy must stand next to Ben</Mark>, and{' '}
        <Mark on={tC}>Cal must not stand next to Amy</Mark>. <Mark on={at(scene, 3, 0.1)}>How many different orders are possible?</Mark>
      </Card>
      <Stage>
        <Spots g={GQ} n={6} op={ease(f, at(scene, 1, 0.7), 12)} />
        <g opacity={ease(f, at(scene, 1, 0.7), 12)}>
          <Kids codes="ACwxBy" g={GQ} kfs={[{ t: -1, order: 'ACwxBy' }]} />
        </g>
        <Link g={GQ} i={0} j={4} op={ease(f, tA, 12)} />
        <RedBar g={GQ} i={0} op={ease(f, tC, 12)} />
      </Stage>
      <ChoiceRow x={350} y={700} show={(i) => 8 + i * 3} hl={win} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => at(scene, i, p);
  const m1: G = { x0: 300, y: 230, s: 0.9 };
  const m2: G = { x0: 1000, y: 230, s: 0.9 };
  const g: G = { x0: 360, y: 300, s: 1 };
  const nameAt = [t(1, 0.62), t(1, 0.5), t(1, 0.74)]; // Dee, Eli, Fay (voice: Fay, Eli, Dee)
  const codes: [string, number][] = [['w', 0], ['x', 1], ['y', 2]];
  const lbl = (c: string, k: number) => (f >= nameAt[k] ? c.toUpperCase() : c);
  return (
    <Bg>
      <Win a={0} b={t(1, 0)}>
        <Stage>
          <g opacity={ease(f, t(0, 0.1), 12)}>
            <Spots g={m1} n={2} />
            <KidAt x={sx(m1, 0)} y={m1.y} s={m1.s} code="C" />
            <KidAt x={sx(m1, 1)} y={m1.y} s={m1.s} code="A" />
            <XMark x={sx(m1, 0) + 188} y={m1.y - 20} r={30} />
          </g>
          <g opacity={ease(f, t(0, 0.55), 12)}>
            <Spots g={m2} n={2} />
            <KidAt x={sx(m2, 0)} y={m2.y} s={m2.s} code="C" />
            <KidAt x={sx(m2, 1)} y={m2.y} s={m2.s} code="B" />
          </g>
        </Stage>
        <Pillbox x={340} y={430} start={t(0, 0.35)} bg={RED} size={52}>not allowed</Pillbox>
        <Pillbox x={1070} y={430} start={t(0, 0.75)} bg={OK} size={52}>allowed</Pillbox>
        <Tick x={1375} y={262} start={t(0, 0.8)} size={80} />
      </Win>
      <Win a={t(1, 0)}>
        <Stage>
          <Spots g={g} n={6} />
          <KidAt x={sx(g, 1)} y={g.y} code="A" />
          <KidAt x={sx(g, 2)} y={g.y} code="B" />
          <KidAt x={sx(g, 3)} y={g.y} code="C" />
          {codes.map(([c, k]) => (
            <KidAt key={c} x={sx(g, [0, 4, 5][k])} y={g.y} code={lbl(c, k)} />
          ))}
        </Stage>
        <Pillbox x={820} y={190} start={t(1, 0.88)} bg={SLATE} size={52}>anywhere</Pillbox>
      </Win>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      {QA}
    </Card>
    <ChoiceRow x={110} y={500} fs={48} gap={14} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: glue, then take away ----------
const G6: G = { x0: 360, y: 300, s: 1 };
const G5: G = { x0: rowX(5, 1), y: 300, s: 1 };
const G4: G = { x0: rowX(4, 1), y: 300, s: 1 };
const Sol1Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [
    { t: -1, order: 'WAXBYC' },
    { t: t(0, 0.6), order: 'WABXYC', dur: 22, arcs: { B: -90, X: 90 } },
  ];
  const five: Piece[] = ['blk', 'C', 'W', 'X', 'Y'];
  const slotAt = [0.1, 0.28, 0.46, 0.64, 0.82];
  const act = slotAt.filter((p) => f >= t(2, p)).length - 1;
  return (
    <Bg>
      <Win a={0} b={t(1, 0.02)}>
        <Stage>
          <Spots g={G6} n={6} />
          <BlockBox g={G6} i={1} k={2} label="block" op={ease(f, t(0, 0.78), 12)} />
          <Kids codes="WABXYC" g={G6} kfs={kfs} flags={{ C: { op: 1 - 0.65 * W(t(0, 0.3), t(1, 0), f, 12) } }} />
          <Link g={G6} i={1} op={ease(f, t(0, 0.78), 10)} />
        </Stage>
        <Win a={0} b={t(0, 0.45)}>
          <Card x={560} y={600} w={800} start={0} color={RED} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center' }}>
            Cal not next to Amy
          </Card>
        </Win>
        <Pillbox x={1275} y={190} start={t(0, 0.5)} end={t(1, 0)} bg={SLATE} size={44}>rule off for now</Pillbox>
      </Win>
      <Win a={t(1, 0.02)}>
        <Stage>
          <Spots g={G5} n={5} />
          {five.map((p, i) => (
            <PieceAt key={i} g={G5} i={i} p={p} />
          ))}
          <Bracket x1={sx(G5, 1)} x2={sx(G5, 4) + 180} y={525} label="4 other people" op={W(t(1, 0.45), t(2, 0), f, 10)} />
        </Stage>
        <Pillbox x={G5.x0} y={205} start={t(1, 0.1)} bg={GR} size={48}>5 pieces</Pillbox>
        <Pillbox x={G5.x0 + 300} y={205} start={t(2, 0)} end={t(3, 0)} bg={SLATE} size={44}>choices left for each spot</Pillbox>
        {slotAt.map((p, i) => {
          const o = ease(f, t(2, p), 8) * (1 - ease(f, t(3, 0), 10));
          return (
            <div key={i} style={{ position: 'absolute', left: sx(G5, i), top: 500, width: 180, textAlign: 'center', fontSize: 84, fontWeight: 900, color: act === i ? GR : C.ink, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
              {5 - i}
            </div>
          );
        })}
        <Stage>
          {act >= 0 && f < t(3, 0) && <rect x={sx(G5, act) - 8} y={G5.y - 8} width={196} height={196} rx={38} fill="none" stroke={GR} strokeWidth={8} />}
        </Stage>
        <TexAt x={330} y={640} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={t(2, 0.55)} />
        <Win a={t(3, 0.05)}>
          <Stage>
            <NameChip x={440} y={520} code="A" />
            <NameChip x={440 + CHW + 8} y={520} code="B" />
            <text x={800} y={575} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted} fontFamily={NUNITO}>⇄</text>
            <NameChip x={870} y={520} code="B" />
            <NameChip x={870 + CHW + 8} y={520} code="A" />
          </Stage>
          <Pillbox x={1250} y={518} start={t(3, 0.2)} bg={OK} size={46}>2 ways</Pillbox>
        </Win>
        <TexAt x={330} y={730} tex="120 \times 2 = 240" start={t(3, 0.62)} />
        <Pillbox x={1000} y={738} start={t(3, 0.72)} bg={SLATE} size={44}>Amy and Ben together</Pillbox>
      </Win>
    </Bg>
  );
};

// ---------- Solution 1: the bad orders ----------
const Sol1Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [{ t: -1, order: 'WCABXY' }];
  const four: Piece[] = ['big', 'W', 'X'];
  const four4: Piece[] = ['big', 'W', 'X', 'Y'];
  void four;
  const mid = 330 + CHW + 8;
  return (
    <Bg>
      <Win a={0} b={t(3, 0)}>
        <Say x={960} y={130} w={1400} size={56} color={RED} start={0}>Bad orders: Cal touches Amy</Say>
        <Stage>
          <Spots g={G6} n={6} />
          <BlockBox g={G6} i={2} k={2} label={f < t(1, 0.5) ? 'block' : undefined} op={1 - ease(f, t(1, 0.5), 12)} />
          <BlockBox g={G6} i={1} k={3} color={VIO} label="block of 3" op={ease(f, t(1, 0.5), 12)} />
          <Kids codes="WCABXY" g={G6} kfs={kfs} flags={{ C: { ring: f >= t(0, 0.6) && f < t(1, 0.5) } }} />
          <Link g={G6} i={2} op={1 - ease(f, t(1, 0.5), 12)} />
        </Stage>
        <Stage>
          <Trio x={330} y={640} codes="CAB" op={ease(f, t(2, 0.15), 10)} />
          <Trio x={900} y={640} codes="BAC" op={ease(f, t(2, 0.4), 10)} />
        </Stage>
        <Win a={t(2, 0.6)}>
          <Stage>
            <rect x={mid - 6} y={632} width={CHW + 12} height={84} rx={26} fill="none" stroke={GR} strokeWidth={7} />
            <rect x={900 + CHW + 2} y={632} width={CHW + 12} height={84} rx={26} fill="none" stroke={GR} strokeWidth={7} />
          </Stage>
        </Win>
        <Pillbox x={1400} y={640} start={t(2, 0.7)} bg={VIO} size={48}>2 ways</Pillbox>
      </Win>
      <Win a={t(3, 0)}>
        <Stage>
          <Spots g={G4} n={4} />
          {four4.map((p, i) => (
            <PieceAt key={i} g={G4} i={i} p={i === 3 ? 'Y' : p} />
          ))}
          <Bracket x1={sx(G4, 1)} x2={sx(G4, 3) + 180} y={525} label="3 other people" op={W(t(3, 0.35), t(3, 0.9), f, 10)} />
        </Stage>
        <Pillbox x={G4.x0} y={205} start={t(3, 0.1)} bg={VIO} size={48}>4 pieces</Pillbox>
        <TexAt x={330} y={640} tex="4 \times 3 \times 2 \times 1 = 24" start={t(3, 0.65)} />
        <TexAt x={330} y={730} tex="24 \times 2 = 48" start={t(4, 0.4)} color={RED} />
        <Say x={900} y={752} w={600} size={48} color={RED} start={t(4, 0.65)} align="left">bad orders</Say>
      </Win>
    </Bg>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reveal = at(scene, 1, 0.3);
  const end = at(scene, 1, 0.75);
  return (
    <Bg>
      <TexAt x={960} y={290} tex="240 - 48 = ?" size={88} center start={0} end={reveal} />
      <EqReveal x={960} y={290} left="240 - 48 =" right="192" start={reveal - 2} reveal={reveal} size={88} center />
      <ChoiceRow x={350} y={600} show={() => 0} hl={(i) => (i === 2 ? ease(f, end, 10) : 0)} hlColor={() => OK} />
      <Confetti x={1560} y={440} start={end} seed={7} />
      <Answer x={1560} y={440} value="192" start={end} chime={CHIME} />
    </Bg>
  );
};

// ---------- Solution 2: where does Amy stand? ----------
const G2: G = { x0: 360, y: 250, s: 1 };
const Sol2End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [
    { t: -1, order: 'A_____' },
    { t: t(0, 0.7), order: '_____A', dur: 26, arcs: { A: -90 } },
    { t: t(1, 0.1), order: '____BA', dur: 8 },
    { t: t(2, 0.1), order: '___CBA', dur: 8 },
  ];
  return (
    <Bg>
      <Stage>
        <Spots g={G2} n={6} />
        <Kids codes="ABC" g={G2} kfs={kfs} flags={{ B: { op: ease(f, t(1, 0.1), 8) }, C: { op: ease(f, t(2, 0.1), 8) } }} />
        <Bracket x1={sx(G2, 0)} x2={sx(G2, 3) + 180} y={480} label="4 open spots" op={W(t(1, 0.4), t(2, 0), f, 10)} />
      </Stage>
      <Pillbox x={sx(G2, 0)} y={165} start={t(0, 0.35)} end={t(0, 0.7)} bg={VIO} size={44}>left end</Pillbox>
      <Pillbox x={1345} y={165} start={t(0, 0.8)} end={t(1, 0)} bg={VIO} size={44}>right end</Pillbox>
      <Pillbox x={875} y={165} start={t(2, 0.15)} bg={GR} size={44}>Cal is past Ben</Pillbox>
      <TexAt x={330} y={600} tex="4 \times 3 \times 2 \times 1 = 24" start={t(1, 0.65)} />
      <TexAt x={330} y={700} tex="2 \times 24 = 48" start={t(2, 0.55)} />
      <Pillbox x={900} y={706} start={t(2, 0.8)} bg={VIO} size={52}>ends 48</Pillbox>
    </Bg>
  );
};

const Sol2Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [
    { t: -1, order: '__A___' },
    { t: t(0, 0.55), order: '_BA___'.slice(0, 6), dur: 10 },
    { t: t(0, 0.82), order: '__AB__', dur: 22, arcs: { B: -80 } },
  ];
  const spot1 = f < t(1, 0.4) ? 'C' : f < t(1, 0.62) ? 'W' : f < t(1, 0.8) ? 'X' : 'Y';
  const spot1op = f < t(1, 0.1) ? 0 : f < t(1, 0.4) ? ease(f, t(1, 0.1), 6) * (1 - ease(f, t(1, 0.36), 6)) : ease(f, t(1, 0.4), 6);
  const rest = ease(f, t(2, 0.2), 10);
  const glow = W(t(0, 0), t(1, 0), f, 10) + W(t(3, 0.5), t(4, 0), f, 10);
  return (
    <Bg>
      <Stage>
        <Spots g={G2} n={6} />
        {[1, 2, 3, 4].map((i) => (
          <rect key={i} x={sx(G2, i) - 8} y={G2.y - 8} width={196} height={196} rx={38} fill="none" stroke={GR} strokeWidth={8} opacity={Math.min(1, glow) * 0.9} />
        ))}
        <Kids codes="AB" g={G2} kfs={kfs} flags={{ A: { op: ease(f, t(0, 0.3), 8) }, B: { op: ease(f, t(0, 0.55), 8) } }} />
        <KidAt x={sx(G2, 1)} y={G2.y} code={spot1} op={spot1op} ring={spot1 === 'C' && f < t(1, 0.4)} />
        <g opacity={rest}>
          <KidAt x={sx(G2, 0)} y={G2.y} code="W" />
          <KidAt x={sx(G2, 4)} y={G2.y} code="C" />
          <KidAt x={sx(G2, 5)} y={G2.y} code="X" />
        </g>
      </Stage>
      <Pillbox x={sx(G2, 2)} y={165} start={t(0, 0.62)} end={t(1, 0)} bg={OK} size={44}>2 ways</Pillbox>
      <Pillbox x={sx(G2, 1)} y={165} start={t(1, 0.5)} end={t(2, 0)} bg={VIO} size={44}>3 ways</Pillbox>
      <Pillbox x={sx(G2, 0)} y={165} start={t(2, 0.4)} end={t(3, 0)} bg={GR} size={44}>6 ways</Pillbox>
      <Win a={t(2, 0.45)} b={t(3, 0)}>
        <TexAt x={330} y={600} tex="3 \times 2 \times 1 = 6" start={0} />
      </Win>
      <Win a={0} b={t(4, 0)}>
        <TexAt x={330} y={570} tex="2 \times 3 \times 6 = 36" start={t(3, 0.1)} />
        <TexAt x={330} y={670} tex="36 \times 4 = 144" start={t(3, 0.5)} />
      </Win>
      <Pillbox x={900} y={680} start={t(3, 0.8)} end={t(4, 0)} bg={GR} size={52}>middle 144</Pillbox>
      <Pillbox x={380} y={470} start={t(3, 0.88)} bg={VIO} size={48}>ends 48</Pillbox>
      <Pillbox x={720} y={470} start={t(3, 0.95)} bg={GR} size={48}>middle 144</Pillbox>
      <EqReveal x={500} y={580} left="48 + 144 =" right="192" start={t(4, 0.1)} reveal={t(5, 0.05)} size={72} />
      <Tick x={1260} y={590} start={t(5, 0.3)} />
      <Chime at={t(5, 0.7)} />
      <Card x={140} y={700} w={1640} start={t(6, 0.5)} color={GR} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '10px 24px' }}>
        One person in every rule? Start with her spot.
      </Card>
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
    <div style={{ position: 'absolute', right: 190, top: 185, fontSize: 48, fontWeight: 800, color: OK }}>192 ✓</div>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const m1: G = { x0: 340, y: 330, s: 0.9 };
  const m2: G = { x0: 1060, y: 330, s: 0.9 };
  return (
    <Bg>
      <TrapCard letter="E" value="240" a={0} b={t(1, 0)}>
        <Card x={560} y={300} w={800} start={t(0, 0.2)} color={C.muted} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center' }}>
          <span style={{ opacity: 0.55 }}>Cal not next to Amy</span>
        </Card>
        <div style={{ position: 'absolute', left: 540, top: 352, width: 840 * ease(f, t(0, 0.3), 14), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)' }} />
        <TexAt x={960} y={500} tex="2 \times 120 = 240" start={t(0, 0.6)} size={84} center />
        <Pillbox x={600} y={650} start={t(0, 0.75)} bg={RED} size={52}>Cal's rule ignored</Pillbox>
      </TrapCard>
      <TrapCard letter="D" value="216" a={t(1, 0)} b={t(3, 0)}>
        <Stage>
          <Trio x={260} y={290} codes="CAB" op={ease(f, t(1, 0.3), 10)} />
          <Trio x={260} y={390} codes="BAC" op={0.3 * ease(f, t(1, 0.55), 10)} />
        </Stage>
        <Win a={t(1, 0.55)}>
          <Stage>
            <rect x={252} y={382} width={460} height={84} rx={26} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" />
            <XMark x={745} y={425} r={22} />
          </Stage>
        </Win>
        <Pillbox x={830} y={296} start={t(1, 0.7)} bg={RED} size={44}>mirror forgotten</Pillbox>
        <TexAt x={260} y={560} tex="240 - 24 = 216" start={t(2, 0.3)} size={72} />
        <Pillbox x={900} y={575} start={t(2, 0.6)} bg={RED} size={44}>24, not 48</Pillbox>
      </TrapCard>
      <TrapCard letter="B" value="144" a={t(3, 0)} b={t(4, 0)}>
        <Pillbox x={300} y={340} start={t(3, 0.3)} bg={GR} size={64}>middle 144</Pillbox>
        <div style={{ position: 'absolute', left: 860, top: 340, border: `6px dashed ${C.muted}`, borderRadius: 999, padding: '6px 28px', fontSize: 64, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, t(3, 0.55), 12) }}>
          ends 48
        </div>
        <Stage>
          <XMark x={1330} y={380} r={26} op={ease(f, t(3, 0.7), 10)} />
        </Stage>
        <Pillbox x={420} y={560} start={t(3, 0.8)} bg={RED} size={52}>Amy at an end: missed!</Pillbox>
      </TrapCard>
      <TrapCard letter="A" value="96" a={t(4, 0)}>
        <Stage>
          <Spots g={m1} n={2} />
          <KidAt x={sx(m1, 0)} y={m1.y} s={m1.s} code="A" op={ease(f, t(4, 0.3), 10)} />
          <KidAt x={sx(m1, 1)} y={m1.y} s={m1.s} code="B" op={ease(f, t(4, 0.3), 10)} />
          <g opacity={ease(f, t(5, 0.1), 12)}>
            <Spots g={m2} n={2} />
            <KidAt x={sx(m2, 0)} y={m2.y} s={m2.s} code="B" />
            <KidAt x={sx(m2, 1)} y={m2.y} s={m2.s} code="A" />
          </g>
        </Stage>
        <Pillbox x={350} y={540} start={t(4, 0.55)} bg={RED} size={44}>Amy on his left</Pillbox>
        <Pillbox x={1070} y={540} start={t(5, 0.2)} bg={OK} size={44}>Amy on his right</Pillbox>
        <TexAt x={960} y={650} tex="96 + 96 = 192" start={t(5, 0.55)} size={72} center />
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const GV: G = { x0: rowX(5, 1), y: 470, s: 1 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = at(scene, 1, 0.1);
  const tC = at(scene, 1, 0.55);
  return (
    <Bg>
      <Card x={150} y={130} w={1620} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <Mark on={at(scene, 0, 0.12)}>Five people</Mark>, including Amy, Ben and Cal, stand in a row. Amy must stand next to Ben, and Cal must not stand next to Amy. How many orders?
      </Card>
      <Stage>
        <Spots g={GV} n={5} op={ease(f, 8, 12)} />
        <g opacity={ease(f, 8, 12)}>
          <Kids codes="ACwBx" g={GV} kfs={[{ t: -1, order: 'ACwBx' }]} />
        </g>
        <Link g={GV} i={0} j={3} op={ease(f, tA, 12)} />
        <RedBar g={GV} i={0} op={ease(f, tC, 12)} />
      </Stage>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const g: G = { x0: 110, y: 520, s: 0.85 };
  return (
    <Bg>
      <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
        {QV}
      </Card>
      <Stage>
        <Spots g={g} n={5} />
        <Kids codes="ACwBx" g={g} kfs={[{ t: -1, order: 'ACwBx' }]} />
        <Link g={g} i={0} j={3} />
        <RedBar g={g} i={0} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant: the answer ----------
const G4v: G = { x0: rowX(4, 1), y: 250, s: 1 };
const G3v: G = { x0: rowX(3, 1), y: 250, s: 1 };
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const reveal = t(3, 0.3);
  const end = t(3, 0.6);
  return (
    <Bg>
      <Win a={0} b={t(1, 0)}>
        <Stage>
          <Spots g={G4v} n={4} />
          {(['blk', 'C', 'W', 'X'] as Piece[]).map((p, i) => (
            <PieceAt key={i} g={G4v} i={i} p={p} />
          ))}
        </Stage>
        <Pillbox x={G4v.x0} y={165} start={t(0, 0.2)} bg={GR} size={48}>4 pieces</Pillbox>
      </Win>
      <Win a={t(1, 0)}>
        <Stage>
          <Spots g={G3v} n={3} />
          {(['big', 'W', 'X'] as Piece[]).map((p, i) => (
            <PieceAt key={i} g={G3v} i={i} p={p} />
          ))}
        </Stage>
        <Pillbox x={G3v.x0} y={165} start={t(1, 0.1)} bg={RED} size={48}>3 pieces</Pillbox>
        <Pillbox x={G3v.x0 + 420} y={165} start={t(1, 0.2)} bg={VIO} size={44}>Amy in the middle</Pillbox>
      </Win>
      <TexAt x={160} y={520} tex="4 \times 3 \times 2 \times 1 = 24" start={t(0, 0.4)} size={56} />
      <TexAt x={160} y={610} tex="24 \times 2 = 48" start={t(0, 0.8)} size={56} />
      <TexAt x={1000} y={520} tex="3 \times 2 \times 1 = 6" start={t(1, 0.3)} size={56} />
      <TexAt x={1000} y={610} tex="6 \times 2 = 12" start={t(1, 0.65)} size={56} color={RED} />
      <TexAt x={160} y={745} tex="48 - 12 = ?" start={t(2, 0.15)} end={reveal} size={64} />
      <EqReveal x={160} y={745} left="48 - 12 =" right="36" start={reveal - 2} reveal={reveal} size={64} />
      <Confetti x={1740} y={650} start={end} seed={11} />
      <Answer x={1740} y={730} value="36" start={end} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const GR1: G = { x0: 100, y: 190, s: 0.9 };
const GR2: G = { x0: 100, y: 470, s: 0.9 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const slide = 1 - ease(f, t(1, 0.1), 22);
  return (
    <Bg>
      <Stage>
        <g opacity={ease(f, t(0, 0.05), 12)}>
          <Spots g={GR1} n={2} />
          <BlockBox g={GR1} i={0} k={2} />
          <KidAt x={sx(GR1, 0)} y={GR1.y} s={GR1.s} code="A" />
          <KidAt x={sx(GR1, 1)} y={GR1.y} s={GR1.s} code="B" />
          <Link g={GR1} i={0} />
        </g>
        <g opacity={ease(f, t(1, 0.1), 12)} transform={`translate(${slide * 700} 0)`}>
          <Spots g={GR2} n={3} />
          <BlockBox g={GR2} i={0} k={3} color={RED} />
          <KidAt x={sx(GR2, 0)} y={GR2.y} s={GR2.s} code="C" />
          <KidAt x={sx(GR2, 1)} y={GR2.y} s={GR2.s} code="A" />
          <KidAt x={sx(GR2, 2)} y={GR2.y} s={GR2.s} code="B" />
        </g>
      </Stage>
      <Card x={680} y={190} w={1140} start={t(0, 0.1)} color={OK} style={{ fontSize: 50, fontWeight: 800 }}>
        Glue the people who must be together
      </Card>
      <Card x={680} y={450} w={1140} start={t(1, 0.3)} color={RED} style={{ fontSize: 50, fontWeight: 800 }}>
        Glue the block that breaks the other rule, and take it away
      </Card>
      <SignOff start={t(2, 0.1)} text="Smile!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-glue': Sol1Glue,
  'sol1-bad': Sol1Bad,
  'sol1-total': Sol1Total,
  'sol2-end': Sol2End,
  'sol2-middle': Sol2Middle,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: Amy in the middle of the frame, Cal with a red bar toward her ----------
export const Thumb: React.FC = () => {
  const g: G = { x0: 360, y: 420, s: 1 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Not Beside', <span key="a" style={{ color: RED }}>Amy!</span>]}>
      <svg viewBox="540 340 840 300" style={{ width: '100%', height: '100%' }}>
        <rect x={330} y={390} width={1260} height={240} rx={40} fill="#fff" stroke={GL} strokeWidth={10} />
        <Spots g={g} n={6} />
        <Kids codes="AC" g={g} kfs={[{ t: -1, order: '__AC__' }]} />
        <RedBar g={g} i={2} />
      </svg>
    </ThumbFrame>
  );
};
