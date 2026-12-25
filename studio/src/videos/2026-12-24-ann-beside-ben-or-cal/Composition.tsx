import * as React from 'react';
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

export const SLUG = '2026-12-24-ann-beside-ben-or-cal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#e9ecef';
const GL = '#cfd4da';
const GR = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const SLATE = '#64748b';
const ORG = '#f5a524';

const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- the row of floor spots and the kids ----------
type G = { x0: number; y: number; s: number };
const sx = (g: G, i: number) => g.x0 + i * 204 * g.s; // left edge of spot i
const rowX = (n: number, s: number) => (1920 - ((n - 1) * 204 + 180) * s) / 2;

const KID: Record<string, { label: string; color: string }> = {
  A: { label: 'Ann', color: GR },
  B: { label: 'Ben', color: ORG },
  C: { label: 'Cal', color: VIO },
  D: { label: 'Dee', color: SLATE },
  E: { label: 'Eve', color: SLATE },
  F: { label: 'Fay', color: SLATE },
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

const VALS = ['36', '72', '84', '96', '120'];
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


// ---------- local helpers ----------
type Fl = { op?: number; ring?: boolean; glow?: number; ghost?: boolean };
/** Spots plus kids: `codes` has one char per spot, '.' = empty. */
const Row: React.FC<{ g: G; codes: string; flags?: Record<number, Fl> }> = ({ g, codes, flags = {} }) => (
  <g>
    <Spots g={g} n={codes.length} />
    {codes.split('').map((c, i) => (c === '.' ? null : <KidAt key={i} x={sx(g, i)} y={g.y} s={g.s} code={c} {...(flags[i] ?? {})} />))}
  </g>
);
/** Dashed highlight around one spot. */
const SpotRing: React.FC<{ g: G; i: number; op: number; color?: string }> = ({ g, i, op, color = VIO }) => (
  <rect x={sx(g, i) - 10} y={g.y - 10} width={200 * g.s} height={200 * g.s} rx={40 * g.s} fill="none" stroke={color} strokeWidth={9} strokeDasharray="22 14" opacity={op} />
);
/** A row of name chips (an order), left edge x. */
const Chips: React.FC<{ x: number; y: number; codes: string; op?: number }> = ({ x, y, codes, op = 1 }) => (
  <g opacity={op}>
    {codes.split('').map((c, i) => (
      <NameChip key={i} x={x + i * (CHW + 8)} y={y} code={c} />
    ))}
  </g>
);

type Item = { label: string; color: string; w: number };
/** Things to arrange (a glued block or a kid), popping in one by one. */
const Pieces: React.FC<{ x: number; y: number; items: Item[]; start: (i: number) => number; end?: number; h?: number }> = ({ x, y, items, start, end, h = 110 }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <>
      {items.map((it, i) => {
        const left = cx;
        cx += it.w + 16;
        const o = ease(f, start(i), 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: it.w, height: h, borderRadius: 28, background: it.color, color: '#fff', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
            {it.label}
          </div>
        );
      })}
    </>
  );
};
const BLK2: Item = { label: 'Ann Ben', color: GR, w: 270 };
const KC: Item = { label: 'Cal', color: VIO, w: 150 };
const KD: Item = { label: 'Dee', color: SLATE, w: 150 };
const KE: Item = { label: 'Eve', color: SLATE, w: 150 };
const KF: Item = { label: 'Fay', color: SLATE, w: 150 };

/** Two overlapping circles (Ben group, Cal group); the overlap lights up with `lens`. */
const Venn: React.FC<{ id: string; cl: number; cr: number; cy?: number; r?: number; opL?: number; opR?: number; lens?: number }> = ({ id, cl, cr, cy = 400, r = 190, opL = 1, opR = 1, lens = 0 }) => (
  <Stage>
    <defs>
      <clipPath id={id}>
        <circle cx={cl} cy={cy} r={r} />
      </clipPath>
    </defs>
    <circle cx={cl} cy={cy} r={r} fill="rgba(245,165,36,0.16)" stroke={ORG} strokeWidth={10} opacity={opL} />
    <circle cx={cr} cy={cy} r={r} fill="rgba(123,97,255,0.14)" stroke={VIO} strokeWidth={10} opacity={opR} />
    {lens > 0 && <circle cx={cr} cy={cy} r={r} fill={OK} opacity={0.55 * lens * opR} clipPath={`url(#${id})`} />}
  </Stage>
);
/** Circle label above the circle; the count shows later. */
const VLabel: React.FC<{ x: number; y?: number; text: string; count?: string; start: number; countAt?: number; color: string }> = ({ x, y = 125, text, count, start, countAt = 0, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 400, top: y, width: 800, textAlign: 'center', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, start, 12) }}>
      {text}
      {count && <span style={{ color: C.ink, opacity: ease(f, countAt, 12) }}>{`: ${count}`}</span>}
    </div>
  );
};

const QS = 'Five kids stand in a row. Ann must stand next to Ben or next to Cal (or both). How many orders are possible?';
const Q6 = 'Six kids stand in a row, with the same rule for Ann. How many orders are possible?';
const G5: G = { x0: 462, y: 420, s: 1 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const pulse = 0.7 + 0.3 * Math.sin(f / 5);
  const wave = (k: number) => Math.sin(f / 6 + k) * 14;
  return (
    <Bg>
      <Stage>
        <Row g={G5} codes="..A.." />
        <SpotRing g={G5} i={1} op={ease(f, t(0, 0.2), 12) * pulse} />
        <SpotRing g={G5} i={3} op={ease(f, t(0, 0.2), 12) * pulse} />
        <KidAt x={150} y={G5.y + wave(0)} s={0.85} code="B" op={ease(f, t(0, 0.1), 12)} />
        <KidAt x={1620} y={G5.y + wave(2)} s={0.85} code="C" op={ease(f, t(0, 0.4), 12)} />
      </Stage>
      <Pillbox x={560} y={250} start={t(0, 0.5)} size={56} bg={GR}>a buddy beside Ann</Pillbox>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const c = [0.2, 0.37, 0.56, 0.72, 0.88].map((p) => t(3, p));
  const win = (i: number) => W(c[i], i < 4 ? c[i + 1] : t(3, 1), f, 8);
  return (
    <Bg>
      <Card x={150} y={140} w={1620} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
        <Mark on={t(1, 0.55)}>Five kids</Mark> stand in a row. Ann must stand <Mark on={t(2, 0.1)}>next to Ben</Mark> or <Mark on={t(2, 0.4)}>next to Cal</Mark> (<Mark on={t(2, 0.7)}>or both</Mark>). How many orders are possible?
      </Card>
      <Stage>
        <Row g={{ ...G5, y: 400 }} codes="BADCE" />
      </Stage>
      <ChoiceRow x={470} y={680} show={(i) => t(3, 0.05 + i * 0.03)} hl={win} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const g: G = { x0: 462, y: 340, s: 1 };
  const m: G = { x0: 258, y: 210, s: 0.8 };
  const m2: G = { x0: 258, y: 470, s: 0.8 };
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const rows = [
    { codes: 'BA', y: 170, a: t(2, 0.1) },
    { codes: 'AC', y: 330, a: t(2, 0.4) },
    { codes: 'BAC', y: 490, a: t(2, 0.7) },
  ];
  return (
    <Bg>
      <Win a={0} b={t(1, 0)}>
        <Stage>
          <Row g={g} codes="ABCDE" flags={{ 3: { glow: pulse * ease(f, t(0, 0.15), 10) }, 4: { glow: pulse * ease(f, t(0, 0.3), 10) } }} />
        </Stage>
        <Pillbox x={sx(g, 3) - 80} y={250} start={t(0, 0.5)} bg={SLATE} size={48}>anywhere!</Pillbox>
      </Win>
      <Win a={t(1, 0)} b={t(2, 0)}>
        <Stage>
          <g opacity={ease(f, t(1, 0.08), 12)}>
            <Spots g={m} n={2} />
            <KidAt x={sx(m, 0)} y={m.y} s={m.s} code="A" />
            <KidAt x={sx(m, 1)} y={m.y} s={m.s} code="B" />
            <Link g={m} i={0} />
          </g>
          <g opacity={ease(f, t(1, 0.55), 12)}>
            <Spots g={m2} n={3} />
            <KidAt x={sx(m2, 0)} y={m2.y} s={m2.s} code="A" />
            <KidAt x={sx(m2, 1)} y={m2.y} s={m2.s} code="D" />
            <KidAt x={sx(m2, 2)} y={m2.y} s={m2.s} code="B" />
            <XMark x={sx(m2, 1) + 72} y={m2.y - 44} r={26} op={0.95} />
          </g>
        </Stage>
        <Pillbox x={700} y={265} start={t(1, 0.2)} bg={OK} size={52}>next to</Pillbox>
        <Pillbox x={900} y={525} start={t(1, 0.65)} bg={RED} size={52}>not next to</Pillbox>
      </Win>
      <Win a={t(2, 0)}>
        {rows.map((r, i) => {
          const gg: G = { x0: 300, y: r.y, s: 0.8 };
          return (
            <React.Fragment key={i}>
              <Stage>
                <g opacity={ease(f, r.a, 12)}>
                  <Spots g={gg} n={r.codes.length} />
                  {r.codes.split('').map((c, k) => (
                    <KidAt key={k} x={sx(gg, k)} y={gg.y} s={gg.s} code={c} />
                  ))}
                </g>
              </Stage>
              <Tick x={850} y={r.y + 45} start={r.a + 12} />
            </React.Fragment>
          );
        })}
      </Win>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      {QS}
    </Card>
    <ChoiceRow x={110} y={470} fs={48} gap={14} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: add, then take away the overlap ----------
const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const mv = ease(f, t(4, 0), 26);
  const cl = lerp(330, 560, mv);
  return (
    <Bg>
      <Venn id="v1" cl={cl} cr={1360} opL={ease(f, t(0, 0.2), 14)} opR={ease(f, t(4, 0.1), 14)} />
      <VLabel x={cl} text="Ann next to Ben" count="48" start={t(0, 0.25)} countAt={t(3, 0.8)} color={ORG} />
      <VLabel x={1360} text="Ann next to Cal" count="48" start={t(4, 0.1)} countAt={t(4, 0.75)} color={VIO} />
      <Win a={t(1, 0)} b={t(4, 0)}>
        <Pieces x={760} y={210} items={[BLK2, KC, KD, KE]} start={(i) => t(1, 0.2 + i * 0.13)} />
        <Pillbox x={760} y={345} start={t(1, 0.75)} bg={GR} size={44}>4 things</Pillbox>
        <TexAt x={760} y={440} tex="4 \times 3 \times 2 \times 1 = 24" start={t(2, 0.3)} size={64} />
        <Stage>
          <Chips x={760} y={600} codes="AB" op={ease(f, t(3, 0.1), 12)} />
          <text x={1085} y={655} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted} fontFamily={NUNITO} opacity={ease(f, t(3, 0.2), 12)}>⇄</text>
          <Chips x={1130} y={600} codes="BA" op={ease(f, t(3, 0.2), 12)} />
        </Stage>
        <TexAt x={760} y={700} tex="24 \times 2 = 48" start={t(3, 0.5)} size={64} />
      </Win>
    </Bg>
  );
};

const Sol1Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const mv = ease(f, 0, 30);
  const lens = ease(f, t(0, 0.5), 14) * (0.75 + 0.25 * Math.sin(f / 6));
  return (
    <Bg>
      <Venn id="v2" cl={lerp(560, 830, mv)} cr={lerp(1360, 1090, mv)} lens={lens} />
      <VLabel x={560} text="Ann next to Ben" count="48" start={0} color={ORG} />
      <VLabel x={1360} text="Ann next to Cal" count="48" start={0} color={VIO} />
      <Win a={t(1, 0)} b={t(2, 0)}>
        <Stage>
          <Chips x={300} y={700} codes="BAC" op={ease(f, t(1, 0.35), 12)} />
          <Chips x={1000} y={700} codes="CAB" op={ease(f, t(1, 0.65), 12)} />
        </Stage>
        <Say x={870} y={700} w={100} size={48} color={C.muted} start={t(1, 0.6)}>or</Say>
      </Win>
      <Win a={t(2, 0)} b={t(3, 0)}>
        <Pieces x={160} y={680} h={96} items={[{ label: 'Ben Ann Cal', color: GR, w: 360 }, KD, KE]} start={(i) => t(2, 0.1 + i * 0.1)} />
        <TexAt x={900} y={682} tex="3 \times 2 \times 1 = 6" start={t(2, 0.45)} size={56} />
        <TexAt x={1370} y={682} tex="6 \times 2 = 12" start={t(2, 0.75)} size={56} />
      </Win>
      <Say x={960} y={355} w={140} size={64} color={C.ink} start={t(2, 0.8)}>12</Say>
      <Pillbox x={620} y={690} start={t(3, 0.2)} size={48} bg={RED}>counted twice, take away once</Pillbox>
    </Bg>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const end = t(1, 0.55);
  const f = useCurrentFrame();
  return (
    <Bg>
      <TexAt x={300} y={270} tex="48 + 48 - 12 =" start={t(0, 0.05)} size={96} />
      <TexAt x={1090} y={270} tex="?" start={t(0, 0.7)} end={t(1, 0.2)} size={96} color={C.muted} />
      <TexAt x={1090} y={270} tex="84" start={t(1, 0.35)} size={96} color={OK} />
      <Say x={1290} y={285} w={400} size={72} color={OK} start={t(1, 0.45)} align="left">orders</Say>
      <ChoiceRow x={470} y={520} show={() => 0} hl={(i) => (i === 2 ? ease(f, end, 10) : 0)} hlColor={() => OK} />
      <Confetti x={1500} y={650} start={end} seed={7} />
      <Answer x={1500} y={650} value="C" start={end} chime={CHIME} />
    </Bg>
  );
};

// ---------- Solution 2: count what fails ----------
const GS: G = { x0: 462, y: 340, s: 1 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const flip = Math.floor(Math.max(0, f - t(1, 0.3)) / 24) % 2 === 0 ? 'D' : 'E';
  const pulse = 0.5 + 0.5 * Math.sin(f / 6);
  const arc = (x1: number, x2: number, y: number, cy: number) => `M${x1} ${y} Q${(x1 + x2) / 2} ${cy} ${x2} ${y}`;
  const cxs = (i: number) => sx(GS, i) + 90;
  return (
    <Bg>
      <Win a={0} b={t(4, 0)}>
        <Say x={960} y={150} w={900} size={64} color={RED} start={t(0, 0.1)}>Orders that fail</Say>
        <Say x={960} y={235} w={1200} size={44} color={C.muted} start={t(0, 0.5)} weight={700}>Ann has neither Ben nor Cal beside her</Say>
        <Stage>
          <Spots g={GS} n={5} />
          <KidAt x={sx(GS, 0)} y={GS.y} code="A" op={ease(f, t(0, 0.8), 12)} />
          <KidAt x={sx(GS, 4)} y={GS.y} code="A" ghost op={ease(f, t(3, 0.2), 12)} />
          {f >= t(1, 0.15) && <KidAt x={sx(GS, 1)} y={GS.y} code={flip} op={ease(f, t(1, 0.15), 8)} />}
        </Stage>
        <Pillbox x={sx(GS, 1) + 10} y={545} start={t(1, 0.5)} end={t(2, 0)} bg={SLATE} size={44}>2 choices</Pillbox>
        <Win a={t(2, 0.15)} b={t(3, 0)}>
          <Stage>
            <Bracket x1={sx(GS, 2)} x2={sx(GS, 4) + 180} y={GS.y + 215} label="3 kids, 6 ways" />
          </Stage>
        </Win>
        <TexAt x={462} y={680} tex="2 \times 6 = 12" start={t(2, 0.5)} size={64} />
        <TexAt x={462} y={770} tex="2 \times 12 = 24" start={t(3, 0.55)} size={64} />
      </Win>
      <Win a={t(4, 0)} b={t(6, 0)}>
        <Stage>
          <Row g={GS} codes="BDAEC" />
          <SpotRing g={GS} i={1} op={ease(f, t(4, 0.55), 12) * (0.6 + 0.4 * pulse)} />
          <SpotRing g={GS} i={3} op={ease(f, t(4, 0.55), 12) * (0.6 + 0.4 * pulse)} />
          <g opacity={ease(f, t(5, 0.1), 14)}>
            <path d={arc(cxs(1), cxs(3), GS.y - 6, 180)} fill="none" stroke={GR} strokeWidth={10} strokeLinecap="round" />
            <path d={arc(cxs(0), cxs(4), GS.y + 186, 640)} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
            <text x={960} y={230} textAnchor="middle" fontSize={56} fontWeight={900} fill={GR} fontFamily={NUNITO}>2</text>
            <text x={960} y={645} textAnchor="middle" fontSize={56} fontWeight={900} fill={VIO} fontFamily={NUNITO}>2</text>
          </g>
        </Stage>
        <Pillbox x={sx(GS, 1) - 40} y={250} start={t(4, 0.5)} end={t(5, 0)} bg={VIO} size={44}>Ann: spot 2, 3 or 4</Pillbox>
        <TexAt x={462} y={700} tex="2 \times 2 = 4" start={t(5, 0.45)} size={64} />
        <TexAt x={1000} y={700} tex="3 \times 4 = 12" start={t(5, 0.75)} size={64} />
      </Win>
      <Win a={t(6, 0)}>
        <TexAt x={300} y={220} tex="24 + 12 = 36" start={t(6, 0.3)} size={96} />
        <Say x={1020} y={236} w={500} size={52} color={RED} start={t(6, 0.6)} align="left">36 fail</Say>
        <TexAt x={300} y={420} tex="120 - 36 = 84" start={t(7, 0.45)} size={96} />
        <Tick x={1080} y={440} start={t(7, 0.75)} size={70} />
        <Say x={1180} y={440} w={500} size={56} color={OK} start={t(7, 0.8)} align="left">It matches!</Say>
      </Win>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; val: string; note: string }> = ({ y, start, letter, val, note }) => (
  <Card x={120} y={y} w={800} start={start} color={RED} style={{ fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
    <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{letter}</span>
    {val}
    <span style={{ color: C.muted, fontSize: 38, fontWeight: 700, marginLeft: 24 }}>{note}</span>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <TrapCard y={170} start={t(0, 0.2)} letter="A" val="36" note="orders that fail" />
      <TrapCard y={310} start={t(1, 0.2)} letter="B" val="72" note="120 − 48" />
      <TrapCard y={450} start={t(3, 0.2)} letter="D" val="96" note="48 + 48" />
      <TrapCard y={590} start={t(5, 0.2)} letter="E" val="120" note="all orders" />
      <Win a={t(2, 0)} b={t(3, 0)}>
        <Stage>
          <Chips x={1000} y={330} codes="ACDBE" op={ease(f, t(2, 0.15), 12)} />
        </Stage>
        <Say x={1000} y={425} w={800} size={44} color={C.muted} start={t(2, 0.3)} align="left" weight={700}>Ann is not next to Ben</Say>
        <Pillbox x={1000} y={500} start={t(2, 0.6)} bg={RED} size={48}>Cal ignored</Pillbox>
      </Win>
      <Win a={t(4, 0)} b={t(5, 0)}>
        <Stage>
          <Chips x={1000} y={330} codes="DBACE" />
          <Bracket x1={1148} x2={1436} y={440} label="Ben group" color={ORG} op={ease(f, t(4, 0.3), 12)} />
          <Bracket x1={1296} x2={1584} y={540} label="Cal group" color={VIO} op={ease(f, t(4, 0.6), 12)} />
        </Stage>
      </Win>
      <Win a={t(5, 0)}>
        <Stage>
          <Chips x={1000} y={330} codes="DAEBC" />
          <XMark x={1800} y={364} r={26} />
        </Stage>
        <Say x={1000} y={425} w={800} size={44} color={C.muted} start={t(5, 0.5)} align="left" weight={700}>Ann has no buddy here</Say>
      </Win>
    </Bg>
  );
};

// ---------- variant ----------
const G6: G = { x0: 360, y: 420, s: 1 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Stage>
        <Row g={G6} codes="ABCDEF" flags={{ 5: { op: ease(f, t(0, 0.45), 14) } }} />
      </Stage>
      <Pillbox x={360} y={260} start={t(0, 0.6)} bg={GR} size={52}>same rule for Ann</Pillbox>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={140} w={1100} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      {Q6}
    </Card>
    <Stage>
      <Row g={{ x0: 110, y: 500, s: 1 }} codes="ABCDEF" />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const reveal = t(6, 0.35);
  return (
    <Bg>
      <Win a={0} b={t(3, 0)}>
        <Pieces x={493} y={190} items={[BLK2, KC, KD, KE, KF]} start={(i) => t(0, 0.05 + i * 0.07)} />
        <TexAt x={493} y={420} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={t(0, 0.55)} size={64} />
        <TexAt x={493} y={520} tex="120 \times 2 = 240" start={t(1, 0.3)} size={64} />
        <TexAt x={493} y={620} tex="240 + 240 = 480" start={t(2, 0.5)} size={64} />
      </Win>
      <Win a={t(3, 0)}>
        <Pieces x={500} y={190} items={[{ label: 'Ben Ann Cal', color: GR, w: 380 }, KD, KE, KF]} start={(i) => t(3, 0.1 + i * 0.1)} />
        <Pillbox x={1420} y={205} start={t(3, 0.3)} bg={VIO} size={44}>2 ways</Pillbox>
        <TexAt x={500} y={420} tex="4 \times 3 \times 2 \times 1 = 24" start={t(3, 0.6)} size={64} />
        <TexAt x={500} y={520} tex="2 \times 24 = 48" start={t(4, 0.3)} size={64} />
        <EqReveal x={500} y={640} left="480 - 48 =" right="432" start={t(5, 0.1)} reveal={reveal} size={72} />
        <Confetti x={1650} y={600} start={t(6, 0.95)} seed={11} />
        <Answer x={1650} y={600} value="432" start={t(6, 0.95)} chime={CHIME} />
      </Win>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const mv = ease(f, t(1, 0), 30);
  const lens = ease(f, t(1, 0.35), 14);
  return (
    <Bg>
      <Win a={0} b={t(2, 0)}>
        <Venn id="v3" cl={lerp(560, 830, mv)} cr={lerp(1360, 1090, mv)} r={170} lens={lens} opL={ease(f, t(0, 0.1), 14)} opR={ease(f, t(0, 0.45), 14)} />
        <VLabel x={560} y={140} text="Ben group" start={t(0, 0.1)} color={ORG} />
        <VLabel x={1360} y={140} text="Cal group" start={t(0, 0.45)} color={VIO} />
        <Say x={960} y={330} w={200} size={110} color={GR} start={t(0, 0.65)} end={t(1, 0.1)}>+</Say>
        <Pillbox x={640} y={640} start={t(1, 0.4)} bg={RED} size={52}>take the overlap away once</Pillbox>
      </Win>
      <SignOff start={t(2, 0.1)} text="Find a buddy!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': Sol1One,
  'sol1-both': Sol1Both,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: Ann between two empty spots, Ben and Cal at the sides ----------
export const Thumb: React.FC = () => {
  const g: G = { x0: 462, y: 420, s: 1 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Ann’s', <span key="a" style={{ color: RED }}>Buddy?</span>]}>
      <svg viewBox="444 340 1032 340" style={{ width: 'calc(100% + 60px)', maxWidth: 'none', flex: 'none', transform: 'translateX(-35px)', height: '100%' }}>
        <Spots g={g} n={5} />
        <KidAt x={sx(g, 0)} y={g.y} code="B" />
        <KidAt x={sx(g, 2)} y={g.y} code="A" />
        <KidAt x={sx(g, 4)} y={g.y} code="C" />
        <SpotRing g={g} i={1} op={1} />
        <SpotRing g={g} i={3} op={1} />
      </svg>
    </ThumbFrame>
  );
};
