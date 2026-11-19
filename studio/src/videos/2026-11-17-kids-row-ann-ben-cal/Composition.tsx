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

export const SLUG = '2026-11-17-kids-row-ann-ben-cal';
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

const VALS = ['480', '720', '960', '1200', '1440'];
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

const Q7 = 'Seven kids stand in a row. Ann and Ben must stand next to each other, and Cal must not stand next to Ann or Ben. How many orders are possible?';
const Q6 = 'Six kids stand in a row. Ann and Ben must stand next to each other, and Cal must not stand next to Ann or Ben. How many orders?';

// ---------- intro ----------
const G1: G = { x0: 258, y: 420, s: 1 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tL = at(scene, 0, 0.3);
  const tR = at(scene, 0, 0.72);
  const kfs: KF[] = [{ t: -1, order: 'WABXCYZ' }];
  return (
    <Bg>
      <Stage>
        <Spots g={G1} n={7} />
        <Kids codes="WABXCYZ" g={G1} kfs={kfs} flags={{ C: { glow: ease(f, tR, 14) * (0.75 + 0.25 * Math.sin(f / 5)) } }} />
        <Link g={G1} i={1} />
      </Stage>
      <Win a={tL}>
        <div style={{ position: 'absolute', left: 430, top: 170, border: `10px solid ${RED}`, borderRadius: 36, background: '#fff', padding: '4px 44px', fontSize: 110, fontWeight: 900, color: RED }}>1440?</div>
      </Win>
      <Pillbox x={1040} y={330} start={tR} size={48}>Cal?</Pillbox>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = lerp(1, 0.85, ease(f, 0, 18));
  const g: G = { x0: lerp(258, rowX(7, 0.85), ease(f, 0, 18)), y: 420, s };
  const kfs: KF[] = [{ t: -1, order: 'WABXCYZ' }];
  const c = [at(scene, 4, 0.2), at(scene, 4, 0.37), at(scene, 4, 0.56), at(scene, 4, 0.72), at(scene, 4, 0.88)];
  const win = (i: number) => W(c[i], i < 4 ? c[i + 1] : at(scene, 4, 1), f, 8);
  const pulse = W(at(scene, 2, 0.3), at(scene, 2, 0.9), f, 10);
  return (
    <Bg>
      <Card x={150} y={150} w={1620} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <Mark on={at(scene, 1, 0.55)}>Seven kids</Mark> stand in a row. <Mark on={at(scene, 2, 0.25)}>Ann and Ben must stand next to each other</Mark>, and{' '}
        <Mark on={at(scene, 3, 0.1)}>Cal must not stand next to Ann or Ben</Mark>. How many orders are possible?
      </Card>
      <Stage>
        <Spots g={g} n={7} />
        <Kids codes="WABXCYZ" g={g} kfs={kfs} />
        <Link g={g} i={1} w={12 + pulse * 10} />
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
            <XMark x={sx(m2, 1) + 72} y={m2.y - 28} r={30} op={0.95} />
          </g>
        </Stage>
        <Pillbox x={900} y={265} start={t(0, 0.2)} bg={OK} size={52}>next to</Pillbox>
        <Pillbox x={900} y={465} start={t(0, 0.65)} bg={RED} size={52}>not next to</Pillbox>
      </Win>
      <Win a={t(1, 0)}>
        <Stage>
          <Spots g={g} n={7} />
          <Kids codes="CWABXYZ" g={g} kfs={kfs} flags={{ W: { op: 0 }, X: { op: 0 } }} />
          <BlockBox g={g} i={2} k={2} label="block" op={ease(f, t(1, 0.1), 12)} />
          <Link g={g} i={2} />
          <KidAt x={wPose.x + (xPose.x - wPose.x) * sw} y={wPose.y - arc} code="W" />
          <KidAt x={xPose.x + (wPose.x - xPose.x) * sw} y={xPose.y + arc} code="X" />
          <g opacity={W(t(1, 0.35), t(2, 0), f, 10)}>
            <Bracket x1={sx(g, 1) + 4} x2={sx(g, 1) + 176} y={g.y - 20} label="" />
          </g>
        </Stage>
        <Say x={sx(g, 1) + 90} y={g.y - 140} w={560} size={48} color={GR} start={t(1, 0.35)} end={t(2, 0)}>at least 1 kid</Say>
        <Pillbox x={1120} y={g.y - 90} start={t(2, 0.4)} bg={VIO}>new order!</Pillbox>
        <Card x={560} y={590} w={800} start={t(2, 0.5)} color={OK} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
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

// ---------- Solution 1: glue, then subtract ----------
const G7: G = { x0: 258, y: 300, s: 1 };
const G6: G = { x0: rowX(6, 1), y: 300, s: 1 };
const Sol1Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [
    { t: -1, order: 'WAXBYCZ' },
    { t: t(0, 0.6), order: 'WABXYCZ', dur: 22, arcs: { B: -90, X: 90 } },
  ];
  const six: Piece[] = ['blk', 'C', 'W', 'X', 'Y', 'Z'];
  const slotAt = [0.12, 0.28, 0.42, 0.56, 0.7, 0.84];
  const act = slotAt.filter((p) => f >= t(2, p)).length - 1;
  const flash = W(t(6, 0.45), t(6, 1.0), f, 10);
  const calDim = W(t(0, 0.3), t(1, 0), f, 12);
  return (
    <Bg>
      <Win a={0} b={t(1, 0.02)}>
        <Stage>
          <Spots g={G7} n={7} />
          <Kids codes="WABXYCZ" g={G7} kfs={kfs} flags={{ C: { op: 1 - 0.65 * calDim } }} />
          <Link g={G7} i={1} op={ease(f, t(0, 0.78), 10)} />
          <BlockBox g={G7} i={1} k={2} label="block" op={ease(f, t(0, 0.78), 12)} />
        </Stage>
        <Pillbox x={sx(G7, 5) - 40} y={190} start={t(0, 0.3)} end={t(1, 0)} bg={SLATE} size={44}>rule off for now</Pillbox>
      </Win>
      <Win a={t(1, 0.02)}>
        <Stage>
          <Spots g={G6} n={6} />
          {six.map((p, i) => (
            <PieceAt key={i} g={G6} i={i} p={p} ring={p === 'C' && flash > 0.01} />
          ))}
          <Bracket x1={sx(G6, 1)} x2={sx(G6, 5) + 180} y={525} label="5 other kids" op={W(t(1, 0.45), t(2, 0), f, 10)} />
        </Stage>
        <Pillbox x={G6.x0} y={205} start={t(1, 0.1)} end={t(4, 0)} bg={GR} size={48}>6 things</Pillbox>
        <Pillbox x={sx(G6, 1) - 30} y={205} start={t(6, 0.5)} bg={RED} size={44}>some break Cal's rule!</Pillbox>
        {/* slot choices */}
        {slotAt.map((p, i) => {
          const o = ease(f, t(2, p), 8) * (1 - ease(f, t(4, 0), 10));
          return (
            <div key={i} style={{ position: 'absolute', left: sx(G6, i), top: 500, width: 180, textAlign: 'center', fontSize: 84, fontWeight: 900, color: act === i ? GR : C.ink, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
              {6 - i}
            </div>
          );
        })}
        <Stage>
          {act >= 0 && f < t(4, 0) && <rect x={sx(G6, act) - 8} y={G6.y - 8} width={196} height={196} rx={38} fill="none" stroke={GR} strokeWidth={8} />}
        </Stage>
        <TexAt x={330} y={640} tex="6 \times 5 \times 4 \times 3 \times 2 \times 1 = 720" start={t(3, 0.3)} />
        {/* inside the block */}
        <Win a={t(4, 0.1)}>
          <Stage>
            <NameChip x={440} y={520} code="A" />
            <NameChip x={440 + CHW + 8} y={520} code="B" />
            <text x={800} y={575} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted} fontFamily={NUNITO}>⇄</text>
            <NameChip x={870} y={520} code="B" />
            <NameChip x={870 + CHW + 8} y={520} code="A" />
          </Stage>
          <Pillbox x={1250} y={518} start={t(4, 0.55)} bg={OK} size={46}>2 ways</Pillbox>
        </Win>
        <TexAt x={330} y={730} tex="720 \times 2 = 1440" start={t(5, 0.5)} />
        <Say x={1180} y={754} w={700} size={40} color={C.muted} start={t(5, 0.75)} align="left" weight={700}>orders with Ann and Ben together</Say>
        <Pillbox x={850} y={738} start={t(6, 0.1)} bg={VIO} size={44}>= choice E</Pillbox>
      </Win>
    </Bg>
  );
};

// ---------- Solution 1: the bad orders ----------
const GB: G = { x0: 258, y: 380, s: 1 };
const G5: G = { x0: rowX(5, 1), y: 380, s: 1 };
const Sol1Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [
    { t: -1, order: 'WCXABYZ' },
    { t: t(1, 0.12), order: 'WXCABYZ', dur: 20, arcs: { C: -90, X: 90 } },
  ];
  const touch = ease(f, t(1, 0.12) + 18, 8);
  const cPose = poseAt(kfs, 'C', GB, f)!;
  const five: Piece[] = ['big', 'W', 'X', 'Y', 'Z'];
  return (
    <Bg>
      <Win a={0} b={t(4, 0)}>
        <Say x={960} y={140} w={1400} size={56} color={RED} start={0}>Bad orders: Cal touches the block</Say>
        <Stage>
          <Spots g={GB} n={7} />
          <Kids codes="WXABYZ" g={GB} kfs={kfs} />
          <Link g={GB} i={3} />
          <KidAt x={cPose.x} y={cPose.y} code="C" ring={touch > 0.5} />
          <BlockBox g={GB} i={3} k={2} label={f < t(1, 0.45) ? 'block' : undefined} op={1} />
          <BlockBox g={GB} i={2} k={3} color={VIO} label="block of 3" op={ease(f, t(1, 0.45), 12)} />
          {/* ghost Cal on the right end */}
          <g opacity={ease(f, t(1, 0.7), 12) * (1 - ease(f, t(4, 0), 8))}>
            <KidAt x={sx(GB, 5) + 12} y={GB.y - 150} s={0.8} code="C" ghost />
            <XMark x={sx(GB, 5) + 84} y={GB.y - 78} r={44} op={ease(f, t(3, 0.3), 8)} />
          </g>
        </Stage>
        <Pillbox x={720} y={270} start={t(3, 0.55)} bg={SLATE} size={44}>nothing counted twice</Pillbox>
        {/* the four inside orders */}
        <Stage>
          {['CAB', 'CBA'].map((c, i) => <Trio key={c} x={230} y={670 + i * 86} codes={c} op={ease(f, t(2, 0.3 + i * 0.11), 10)} />)}
          {['ABC', 'BAC'].map((c, i) => <Trio key={c} x={800} y={670 + i * 86} codes={c} op={ease(f, t(2, 0.55 + i * 0.11), 10)} />)}
        </Stage>
        <TexAt x={1380} y={680} tex="2 \times 2 = 4" start={t(2, 0.86)} />
      </Win>
      <Win a={t(4, 0)}>
        <Stage>
          <Spots g={G5} n={5} />
          {five.map((p, i) => <PieceAt key={i} g={G5} i={i} p={p} />)}
          <Bracket x1={sx(G5, 1)} x2={sx(G5, 4) + 180} y={600} label="4 other kids" op={W(t(4, 0.45), t(5, 0), f, 10)} />
        </Stage>
        <Pillbox x={G5.x0} y={275} start={t(4, 0.1)} bg={VIO} size={48}>5 things</Pillbox>
        <TexAt x={330} y={650} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={t(5, 0.5)} />
        <TexAt x={330} y={745} tex="4 \times 120 = 480" start={t(6, 0.45)} />
        <Say x={900} y={766} w={600} size={48} color={RED} start={t(6, 0.7)} align="left">bad orders</Say>
      </Win>
    </Bg>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reveal = at(scene, 0, 0.6);
  const end = at(scene, 0, 0.86);
  return (
    <Bg>
      <EqReveal x={960} y={290} left="1440 - 480 =" right="960" start={at(scene, 0, 0.05)} reveal={reveal} size={88} center />
      <ChoiceRow x={350} y={600} show={() => 0} hl={(i) => (i === 2 ? ease(f, end, 10) : 0)} hlColor={() => OK} />
      <Confetti x={1560} y={440} start={end} seed={7} />
      <Answer x={1560} y={440} value="960" start={end} chime={CHIME} />
    </Bg>
  );
};

// ---------- Solution 2: the gaps ----------
const G2: G = { x0: 258, y: 250, s: 1 };
const WAIT2: Record<string, Pose> = {
  A: { x: 1180, y: 280, s: 0.8, op: 1 },
  B: { x: 1380, y: 280, s: 0.8, op: 1 },
  C: { x: 1580, y: 280, s: 0.8, op: 1 },
};
const Gaps: React.FC<{ codes: string; g: G; kfs: KF[]; wait: Record<string, Pose>; show: (k: number) => number; y: number }> = ({ codes, g, kfs, wait, show, y }) => {
  const f = useCurrentFrame();
  const ps = codes.split('').map((c) => poseAt(kfs, c, g, f, wait)!);
  const n = codes.length + 1;
  return (
    <g>
      {Array.from({ length: n }, (_, j) => {
        const k = j + 1;
        const x = k === 1 ? ps[0].x - 12 : k === n ? ps[n - 2].x + 180 * g.s + 12 : (ps[k - 2].x + 180 * g.s + ps[k - 1].x) / 2;
        const o = show(k);
        return (
          <g key={k} opacity={o}>
            <path d={`M${x - 20} ${y + 36} L${x} ${y} L${x + 20} ${y + 36} Z`} fill={VIO} />
            <text x={x} y={y + 100} textAnchor="middle" fontSize={56} fontWeight={900} fill={VIO} fontFamily={NUNITO}>
              {k}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const kfs: KF[] = [
    { t: -1, order: 'WXYZ' },
    { t: t(3, 0.25), order: 'WABXYZ', dur: 22, arcs: { A: -70, B: -70 } },
    { t: t(4, 0.2), order: 'WABXYCZ', dur: 22, arcs: { C: -70 } },
    { t: t(5, 0.12), order: 'WABCXYZ', dur: 18 },
    { t: t(5, 0.72), order: 'WABXYCZ', dur: 18 },
    { t: t(6, 0.25), order: 'WBAXYCZ', dur: 22, arcs: { A: -80, B: 80 } },
  ];
  const order = orderAt(kfs, f);
  const gapT = [0.1, 0.22, 0.34, 0.46, 0.58];
  const hide2 = ease(f, kfs[1].t, 8);
  const hide4 = ease(f, kfs[2].t, 8);
  const hideAll = ease(f, t(5, 0), 10);
  const trying = W(kfs[3].t + 16, kfs[4].t, f, 8);
  const swap = ease(f, kfs[5].t, 22);
  void swap;
  const aP = poseAt(kfs, 'A', G2, f, WAIT2)!;
  const bP = poseAt(kfs, 'B', G2, f, WAIT2)!;
  const inRow = order.includes('A');
  return (
    <Bg>
      <Stage>
        <Spots g={G2} n={order.length} />
        <Kids codes="WXYZABC" g={G2} kfs={kfs} wait={WAIT2} flags={{ C: { ring: trying > 0.5 } }} />
        {inRow && <BoxAround a={aP.x <= bP.x ? aP : bP} b={aP.x <= bP.x ? bP : aP} label="block" op={ease(f, kfs[1].t + 14, 10)} />}
        <Gaps codes="WXYZ" g={G2} kfs={kfs} wait={WAIT2} y={450} show={(k) => ease(f, t(2, gapT[k - 1] + 0.1), 8) * (1 - hideAll) * (k === 2 ? 1 - hide2 : k === 4 ? 1 - hide4 : 1)} />
      </Stage>
      <Say x={1150} y={470} w={400} size={52} color={VIO} start={t(2, 0.72)} end={t(3, 0)} align="left">5 gaps</Say>
      <Pillbox x={480} y={165} start={t(3, 0.6)} bg={GR} size={44}>5 choices</Pillbox>
      <Pillbox x={1180} y={165} start={t(4, 0.62)} bg={VIO} size={44}>4 choices</Pillbox>
      <Pillbox x={1180} y={165} start={t(5, 0.35)} end={t(5, 0.72)} bg={RED} size={44}>touching!</Pillbox>
      <Pillbox x={800} y={165} start={t(6, 0.55)} bg={OK} size={44}>2 ways</Pillbox>
      <TexAt x={160} y={620} tex="4 \times 3 \times 2 \times 1 = 24" start={t(1, 0.45)} size={56} />
      <EqReveal x={900} y={620} left="24 \times 5 \times 4 \times 2 =" right="960" start={t(7, 0.1)} reveal={t(7, 0.6)} size={56} />
      <Tick x={1700} y={632} start={t(7, 0.75)} />
      <Chime at={t(7, 0.9)} />
      <Card x={140} y={730} w={1640} start={t(8, 0.35)} color={GR} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '10px 24px' }}>
        Keep apart? Place everyone else first, then use the gaps.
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
    <div style={{ position: 'absolute', right: 190, top: 185, fontSize: 40, fontWeight: 800, color: OK }}>960 ✓</div>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const cyc = ['CAB', 'CBA', 'ABC', 'BAC', 'ACB', 'BCA'];
  const ci = Math.floor(Math.max(0, f - t(5, 0.3)) / 14) % 6;
  const six: [string, number, number][] = [['ABC', 0, 0], ['BAC', 1, 0], ['CAB', 2, 0], ['CBA', 0, 1], ['ACB', 1, 1], ['BCA', 2, 1]];
  const sixX = (c: number) => 215 + c * 520;
  const sixY = (r: number) => 310 + r * 92;
  const strike = ease(f, t(8, 0.55), 18);
  return (
    <Bg>
      {/* E */}
      <TrapCard letter="E" value="1440" a={0} b={t(1, 0)}>
        <TexAt x={960} y={380} tex="2 \times 720 = 1440" start={t(0, 0.45)} size={84} center />
        <Pillbox x={640} y={560} start={t(0, 0.7)} bg={RED} size={52}>forgot Cal's rule</Pillbox>
      </TrapCard>
      {/* A */}
      <TrapCard letter="A" value="480" a={t(1, 0)} b={t(2, 0)}>
        <TexAt x={960} y={380} tex="4 \times 120 = 480" start={t(1, 0.4)} size={84} center />
        <Pillbox x={560} y={560} start={t(1, 0.65)} bg={RED} size={52}>that's the BAD orders</Pillbox>
      </TrapCard>
      {/* D */}
      <TrapCard letter="D" value="1200" a={t(2, 0)} b={t(5, 0)}>
        <Stage>
          <Trio x={260} y={290} codes="CAB" op={ease(f, t(2, 0.3), 10)} />
          <rect x={260 + 3 * (CHW + 8) + 20} y={290} width={CHW} height={68} rx={20} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" />
          <g opacity={ease(f, t(3, 0.1), 10)}>
            <Trio x={260} y={380} codes="CBA" />
          </g>
          <g opacity={ease(f, t(4, 0.62), 10)}>
            <NameChip x={260 + 3 * (CHW + 8) + 20} y={290} code="C" />
          </g>
        </Stage>
        <Pillbox x={1180} y={296} start={t(4, 0.62)} bg={RED} size={44}>right end too!</Pillbox>
        <TexAt x={260} y={500} tex="2 \times 120 = 240" start={t(3, 0.6)} size={64} />
        <TexAt x={260} y={600} tex="1440 - 240 = 1200" start={t(4, 0.35)} size={64} />
      </TrapCard>
      {/* B */}
      <TrapCard letter="B" value="720" a={t(5, 0)}>
        <Win a={t(5, 0.05)} b={t(6, 0.05)}>
          <Stage>
            <rect x={470} y={330} width={980} height={110} rx={30} fill={C.violetSoft} stroke={VIO} strokeWidth={8} />
            <Trio x={640} y={350} codes={cyc[ci]} />
          </Stage>
        </Win>
        <Win a={t(6, 0.05)}>
          <Stage>
            {six.map(([c, col, row], i) => (
              <Trio key={c} x={sixX(col) + 20} y={sixY(row) - 40} codes={c} op={ease(f, t(6, 0.04 + i * 0.07), 8)} ring={(c === 'ACB' || c === 'BCA') && f >= t(8, 0.25)} />
            ))}
          </Stage>
        </Win>
        <TexAt x={200} y={460} tex="3 \times 2 \times 1 = 6" start={t(6, 0.5)} size={60} />
        <TexAt x={900} y={460} tex="6 \times 120 = 720" start={t(6, 0.78)} size={60} />
        <TexAt x={200} y={560} tex="1440 - 720 = 720" start={t(7, 0.4)} size={60} strike={strike} />
        <Pillbox x={900} y={568} start={t(8, 0.45)} bg={RED} size={42}>pair split: not in the 1440</Pillbox>
        <Card x={240} y={680} w={1440} start={t(9, 0.3)} color={GR} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', padding: '12px 24px' }}>
          Only take away orders you counted in the first place.
        </Card>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const G6v: G = { x0: rowX(6, 1), y: 440, s: 1 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kfs: KF[] = [{ t: -1, order: 'WABXCY' }];
  return (
    <Bg>
      <Card x={150} y={150} w={1620} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <Mark on={at(scene, 0, 0.12)}>Six kids</Mark> stand in a row. Ann and Ben must stand next to each other, and Cal must not stand next to Ann or Ben. How many orders?
      </Card>
      <Stage>
        <Spots g={G6v} n={6} op={ease(f, 8, 12)} />
        <g opacity={ease(f, 8, 12)}>
          <Kids codes="WABXCY" g={G6v} kfs={kfs} />
          <Link g={G6v} i={1} />
        </g>
      </Stage>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const g: G = { x0: 110, y: 480, s: 0.85 };
  const kfs: KF[] = [{ t: -1, order: 'WABXCY' }];
  return (
    <Bg>
      <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
        {Q6}
      </Card>
      <Stage>
        <Spots g={g} n={6} />
        <Kids codes="WABXCY" g={g} kfs={kfs} />
        <Link g={g} i={1} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant: the answer ----------
const G5v: G = { x0: rowX(5, 1), y: 250, s: 1 };
const G4v: G = { x0: rowX(4, 1), y: 250, s: 1 };
const G3g: G = { x0: 258, y: 330, s: 1 };
const WAITV: Record<string, Pose> = {
  A: { x: 900, y: 100, s: 0.8, op: 1 },
  B: { x: 1100, y: 100, s: 0.8, op: 1 },
  C: { x: 1300, y: 100, s: 0.8, op: 1 },
};
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const five: Piece[] = ['blk', 'C', 'W', 'X', 'Y'];
  const four: Piece[] = ['big', 'W', 'X', 'Y'];
  const kfs: KF[] = [
    { t: -1, order: 'WXY' },
    { t: t(6, 0.1), order: 'WABXY', dur: 22, arcs: { A: -70, B: -70 } },
    { t: t(6, 0.45), order: 'WABXCY', dur: 22, arcs: { C: -70 } },
    { t: t(6, 0.8), order: 'WBAXCY', dur: 22, arcs: { A: -80, B: 80 } },
  ];
  const order = orderAt(kfs, f);
  const aP = poseAt(kfs, 'A', G3g, f, WAITV)!;
  const bP = poseAt(kfs, 'B', G3g, f, WAITV)!;
  const hide2 = ease(f, kfs[1].t, 8);
  const hide4 = ease(f, kfs[2].t, 8);
  const reveal = t(4, 0.62);
  const end = t(4, 0.9);
  return (
    <Bg>
      {/* phase 1: glue, then subtract */}
      <Win a={0} b={t(5, 0)}>
        <Win a={0} b={t(2, 0)}>
          <Stage>
            <Spots g={G5v} n={5} />
            {five.map((p, i) => <PieceAt key={i} g={G5v} i={i} p={p} />)}
          </Stage>
          <Pillbox x={G5v.x0} y={165} start={t(0, 0.2)} bg={GR} size={48}>5 things</Pillbox>
        </Win>
        <Win a={t(2, 0)}>
          <Stage>
            <Spots g={G4v} n={4} />
            {four.map((p, i) => <PieceAt key={i} g={G4v} i={i} p={p} />)}
          </Stage>
          <Pillbox x={G4v.x0} y={165} start={t(2, 0.3)} bg={VIO} size={48}>4 things</Pillbox>
          <Pillbox x={G4v.x0 + 230} y={462} start={t(2, 0.5)} bg={SLATE} size={44}>4 inside orders</Pillbox>
        </Win>
        <TexAt x={160} y={570} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={t(0, 0.55)} size={56} />
        <TexAt x={160} y={655} tex="120 \times 2 = 240" start={t(1, 0.35)} size={56} />
        <TexAt x={1000} y={570} tex="4 \times 3 \times 2 \times 1 = 24" start={t(3, 0.15)} size={56} />
        <TexAt x={1000} y={655} tex="4 \times 24 = 96" start={t(3, 0.6)} size={56} />
        <Say x={1390} y={672} w={200} size={44} color={RED} start={t(3, 0.8)} align="left">bad</Say>
        <EqReveal x={160} y={745} left="240 - 96 =" right="144" start={t(4, 0.1)} reveal={reveal} size={64} />
        <Confetti x={1740} y={650} start={end} seed={11} />
        <Answer x={1740} y={730} value="144" start={end} chime={CHIME} />
      </Win>
      {/* phase 2: the gaps */}
      <Win a={t(5, 0.02)}>
        <Stage>
          <Spots g={G3g} n={order.length} />
          <Kids codes="WXYABC" g={G3g} kfs={kfs} wait={WAITV} />
          {order.includes('A') && <BoxAround a={aP.x <= bP.x ? aP : bP} b={aP.x <= bP.x ? bP : aP} label="block" op={ease(f, kfs[1].t + 14, 10)} />}
          <Gaps codes="WXY" g={G3g} kfs={kfs} wait={WAITV} y={560} show={(k) => ease(f, t(5, 0.55 + k * 0.08), 8) * (k === 2 ? 1 - hide2 : k === 3 ? 1 : 1) * (k === 3 ? 1 - hide4 : 1)} />
        </Stage>
        <TexAt x={160} y={690} tex="3 \times 2 \times 1 = 6" start={t(5, 0.35)} size={56} />
        <Pillbox x={sx(G3g, 1) + 20} y={255} start={t(6, 0.25)} end={t(6, 0.88)} bg={GR} size={42}>4 gaps</Pillbox>
        <Pillbox x={sx(G3g, 4) - 50} y={255} start={t(6, 0.6)} bg={VIO} size={42}>3 gaps</Pillbox>
        <Pillbox x={sx(G3g, 1) + 40} y={255} start={t(6, 0.88)} bg={OK} size={42}>2 ways</Pillbox>
        <TexAt x={160} y={770} tex="6 \times 4 \times 3 \times 2 = 144" start={t(7, 0.1)} size={56} />
        <Tick x={1050} y={780} start={t(7, 0.6)} />
        <Say x={1130} y={778} w={600} size={52} color={OK} start={t(7, 0.65)} align="left">It matches!</Say>
      </Win>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Card x={160} y={190} w={1600} start={t(0, 0.1)} color={OK} style={{ fontSize: 56, fontWeight: 800 }}>
        Glue the kids who must touch
      </Card>
      <Card x={160} y={340} w={1600} start={t(0, 0.55)} color={VIO} style={{ fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>
        → take away the orders where the third kid touches them
      </Card>
      <Card x={160} y={520} w={1600} start={t(1, 0.1)} color={GR} style={{ fontSize: 56, fontWeight: 800 }}>
        Or: line up everyone else, then use the gaps
      </Card>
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
  'sol1-glue': Sol1Glue,
  'sol1-bad': Sol1Bad,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: seven kids, Ann + Ben glued, Cal a spot away with a red "?" ----------
export const Thumb: React.FC = () => {
  const g: G = { x0: 258, y: 420, s: 1 };
  const kfs: KF[] = [{ t: -1, order: 'WXABYCZ' }];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Think it's", <span key="a" style={{ color: RED }}>1440?</span>]}>
      <svg viewBox="270 230 1380 400" style={{ width: 'calc(100% + 60px)', maxWidth: 'none', flex: 'none', transform: 'translateX(-35px)', height: '100%' }}>
        <Spots g={g} n={7} />
        <Kids codes="WXABYCZ" g={g} kfs={kfs} />
        <Link g={g} i={2} />
        <circle cx={sx(g, 5) + 90} cy={g.y - 62} r={54} fill={RED} />
        <text x={sx(g, 5) + 90} y={g.y - 38} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff" fontFamily={NUNITO}>?</text>
      </svg>
    </ThumbFrame>
  );
};
