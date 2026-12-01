import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-four-couples-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const CP: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f59e0b', D: '#3b82f6' };
const colOf = (id: string) => CP[id[0]];
const RED = C.red;
const GREEN = C.green;
const GREY = '#9ca3af';
const NOMARK = 1e6;
const NEVER = 1e6;

const ramp = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : Math.min(1, Math.max(0, (f - a) / (b - a))));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, a: number, d = 16) => Math.sin(Math.PI * ramp(f, a, a + d));

// ---------- SVG pieces ----------
/** A person: a circle in the couple colour, white letter, small 1/2 subscript. */
const Person: React.FC<{ id: string; x: number; y: number; r?: number; op?: number; halo?: number; sub?: number; ring?: boolean }> = ({ id, x, y, r = 42, op = 1, halo = 0, sub = 1, ring }) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      {halo > 0 && <circle r={r * 1.3} fill="rgba(51,51,51,0.14)" stroke="#333" strokeWidth={4} opacity={halo} />}
      {ring ? <circle r={r - r * 0.08} fill="#fff" stroke={colOf(id)} strokeWidth={r * 0.16} /> : <circle r={r} fill={colOf(id)} />}
      <text textAnchor="middle" dominantBaseline="central" fill={ring ? colOf(id) : '#fff'} fontWeight={900} fontSize={r} x={sub > 0 && id.length > 1 ? -r * 0.12 : 0}>
        {id[0]}
        {id.length > 1 && sub > 0 && (
          <tspan fontSize={r * 0.62} dy={r * 0.22} dx={r * 0.04} opacity={sub}>
            {id[1]}
          </tspan>
        )}
      </text>
    </g>
  );

const Chair: React.FC<{ x: number; y: number; s?: number; op?: number }> = ({ x, y, s = 1, op = 1 }) => (
  <rect x={x - 60 * s} y={y - 55 * s} width={120 * s} height={110 * s} rx={22 * s} fill="#e5e7eb" opacity={op} />
);

/** Row of chairs: local pitch 180, centres x0 + 180*s*i, people 50*s above the chair centre. */
const Seats: React.FC<{
  seating: (string | null)[];
  x0: number;
  y0: number;
  s?: number;
  chairsOp?: number;
  pOp?: (i: number) => number;
  pDy?: (i: number) => number;
  halo?: (i: number) => number;
  sub?: number;
  children?: React.ReactNode;
}> = ({ seating, x0, y0, s = 1, chairsOp = 1, pOp, pDy, halo, sub = 1, children }) => (
  <g>
    {seating.map((_, i) => <Chair key={`c${i}`} x={x0 + 180 * s * i} y={y0} s={s} op={chairsOp} />)}
    {seating.map((id, i) =>
      id ? <Person key={id + i} id={id} x={x0 + 180 * s * i} y={y0 - 50 * s + (pDy?.(i) ?? 0)} r={42 * s} op={pOp?.(i) ?? 1} halo={halo?.(i) ?? 0} sub={sub} /> : null,
    )}
    {children}
  </g>
);

/** Red bracket under two neighbouring seats (a couple side by side). */
const Bracket: React.FC<{ x0: number; y0: number; s: number; i: number; op?: number }> = ({ x0, y0, s, i, op = 1 }) =>
  op <= 0 ? null : (
    <path
      d={`M${x0 + 180 * s * i - 46 * s} ${y0 + 68 * s} v${16 * s} H${x0 + 180 * s * (i + 1) + 46 * s} v${-16 * s}`}
      fill="none"
      stroke={RED}
      strokeWidth={Math.max(5, 9 * s)}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={op}
    />
  );

const Capsule: React.FC<{ x: number; y: number; w: number; h: number; c: string; op?: number; sw?: number }> = ({ x, y, w, h, c, op = 1, sw = 5 }) =>
  op <= 0 ? null : <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={CP[c] + '40'} stroke={CP[c]} strokeWidth={sw} opacity={op} />;

const TickMark: React.FC<{ x: number; y: number; r?: number; op?: number; s?: number }> = ({ x, y, r = 24, op = 1, s = 1 }) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <circle r={r} fill={GREEN} />
      <path d={`M${-r * 0.45} ${r * 0.02} L${-r * 0.1} ${r * 0.38} L${r * 0.5} ${-r * 0.36}`} stroke="#fff" strokeWidth={r * 0.26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const XMark: React.FC<{ x: number; y: number; r?: number; op?: number; s?: number }> = ({ x, y, r = 26, op = 1, s = 1 }) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <circle r={r} fill="#fff" stroke={RED} strokeWidth={4} />
      <path d={`M${-r * 0.5} ${-r * 0.5} L${r * 0.5} ${r * 0.5} M${r * 0.5} ${-r * 0.5} L${-r * 0.5} ${r * 0.5}`} stroke={RED} strokeWidth={r * 0.3} strokeLinecap="round" />
    </g>
  );

/** Round tally token: red "−" or green "+". */
const Tok: React.FC<{ x: number; y: number; sign: '−' | '+'; r?: number; op?: number; s?: number; text?: string; color?: string }> = ({ x, y, sign, r = 32, op = 1, s = 1, text, color }) =>
  op <= 0 || s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <circle r={r} fill={color ?? (sign === '−' ? RED : GREEN)} />
      <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={r * 1.2}>{text ?? sign}</text>
    </g>
  );

/** Circular flip arrow above a capsule. */
const FlipArrow: React.FC<{ x: number; y: number; op?: number; rot?: number; s?: number }> = ({ x, y, op = 1, rot = 0, s = 1 }) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <path d="M-26 6 A26 26 0 1 1 8 26" fill="none" stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <polygon points="8,40 8,12 30,26" fill="#333" />
    </g>
  );

// ---------- layout helpers ----------
const SP = 108; // left-panel pitch (0.6 scale of the 180 pitch)
const SLOT = (j: number) => 100 + SP * j;
const LY0 = 330; // left-panel row y

type Item = { k: 'p'; id: string } | { k: 'c'; c: string; flip?: number };
/** A row of items (people and glued capsules), one slot each. */
const ItemsRow: React.FC<{ items: Item[]; y: number; op?: number; itemOp?: (i: number) => number; halo?: (i: number) => number; slots?: boolean; r?: number }> = ({ items, y, op = 1, itemOp, halo, slots, r = 23 }) => (
  <g opacity={op}>
    {slots && items.map((_, i) => <rect key={`s${i}`} x={SLOT(i) - 50} y={y - 36} width={100} height={72} rx={14} fill="none" stroke={GREY} strokeWidth={3} strokeDasharray="8 7" />)}
    {items.map((it, i) => {
      const o = itemOp?.(i) ?? 1;
      if (it.k === 'p') return <Person key={i} id={it.id} x={SLOT(i)} y={y} r={r} op={o} halo={halo?.(i) ?? 0} />;
      const fl = it.flip ?? 0;
      return (
        <g key={i} opacity={o}>
          <Capsule x={SLOT(i)} y={y} w={104} h={r * 2 + 18} c={it.c} />
          <Person id={it.c + '1'} x={lerp(SLOT(i) - 26, SLOT(i) + 26, fl)} y={y} r={r} halo={halo?.(i) ?? 0} />
          <Person id={it.c + '2'} x={lerp(SLOT(i) + 26, SLOT(i) - 26, fl)} y={y} r={r} halo={halo?.(i) ?? 0} />
        </g>
      );
    })}
  </g>
);

// ---------- HTML pieces ----------
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; op?: number; center?: boolean; style?: React.CSSProperties }> = ({ x, y, tex, size = 52, color = C.ink, op = 1, center, style }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', opacity: op, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Lbl: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 800, size = 44, color = C.ink, align = 'left', style, children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, ...style }}>{children}</div>
);

const PillTag: React.FC<{ x: number; y: number; color: string; op?: number; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, color, op = 1, size = 42, center, children }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - op) * 18}px)`, background: color, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: op }}>
      {children}
    </div>
  );

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Box: React.FC<{ x: number; y: number; w: number; h: number; border?: string; bg?: string; op?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, border = 'transparent', bg = C.card, op = 1, children, style }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `5px solid ${border}`, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: op, ...style }}>{children}</div>
  );

// ---------- the question card + choices ----------
const CHOICES = ['\\dfrac13', '\\dfrac{12}{35}', '\\dfrac37', '\\dfrac{16}{35}', '\\dfrac12'];
const ChoiceRow: React.FC<{ y: number; f: number; starts: number[]; pulses?: number[]; state?: Record<number, 'red' | 'green'> }> = ({ y, f, starts, pulses, state }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 26 }}>
    {CHOICES.map((c, i) => {
      const pu = pulses ? Math.sin(Math.PI * ramp(f, pulses[i], pulses[i] + 18)) : 0;
      const st = state?.[i];
      const fu = fadeUp(f, starts[i], 10);
      return (
        <div
          key={c}
          style={{
            ...fu,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: st === 'red' ? 'rgba(239,67,67,0.12)' : st === 'green' ? 'rgba(33,196,93,0.18)' : C.card,
            border: `4px solid ${st === 'red' ? RED : st === 'green' ? GREEN : 'transparent'}`,
            borderRadius: 20,
            padding: '8px 26px',
            boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
            transform: `${fu.transform ?? ''} scale(${1 + pu * 0.14})`,
          }}
        >
          <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={48} />
        </div>
      );
    })}
  </div>
);

const QCard: React.FC<{ f: number; marks: number[]; still?: boolean }> = ({ f, marks, still }) => (
  <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(still ? f + 9999 : f, 0) }}>
    <Mark on={marks[0]}>Four couples</Mark> sit in a row of <Mark on={marks[1]}>8 chairs</Mark> in a random order. What is the probability that <Mark on={marks[2]}>no couple sits next to each other</Mark>?
  </div>
);

const SEAT_Q = ['B1', 'A1', 'C2', 'D1', 'A2', 'C1', 'B2', 'D2'];
const QX = 456;
const QY = 520;
const QS = 0.8;

/** Four couple chips with a green check each (everyone is split up). */
const CouplesApart: React.FC<{ y: number; x0: number; pitch: number; starts: number[]; f: number }> = ({ y, x0, pitch, starts, f }) => (
  <>
    {['A', 'B', 'C', 'D'].map((c, k) => (
      <g key={c} opacity={ease(f, starts[k], 8)}>
        <Person id={c} x={x0 + pitch * k} y={y} r={34} />
        <TickMark x={x0 + pitch * k + 36} y={y - 30} r={20} s={pop(f, starts[k] + 4)} />
      </g>
    ))}
  </>
);

// ---------- scenes ----------
const INTRO_SEAT = ['A1', 'B1', 'C1', 'A2', 'D1', 'B2', 'D2', 'C2'];
const INTRO_X = (i: number) => 330 + 180 * i;
const COUPLE_SEATS: Record<string, [number, number]> = { A: [0, 3], B: [1, 5], C: [2, 7], D: [4, 6] };

const QuarterPill: React.FC<{ x: number; y: number; c: string; op?: number }> = ({ x, y, c, op = 1 }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * op})`, background: CP[c], color: '#fff', borderRadius: 40, padding: '2px 26px', opacity: op, boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>
      <Tex tex="\dfrac14" size={64} />
    </div>
  );

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const L = ['A', 'B', 'C', 'D'];
  const times = [t(0, 0.12), t(0, 0.42), t(0, 0.6), t(0, 0.78)];
  const px0 = [690, 950, 1210, 1470];
  const px1 = [500, 720, 940, 1160];
  const slide = ease(f, t(1, 0.08), 22);
  const cardIn = ease(f, t(1, 0.62), 14);
  const eqOp = 1 - cardIn;
  return (
    <>
      <QCard f={f - t(1, 0.62)} marks={[0, 0, 0, 0]} />
      <Stage>
        <Seats seating={INTRO_SEAT} x0={330} y0={520} halo={(i) => {
          const c = INTRO_SEAT[i][0];
          const k = L.indexOf(c);
          return pulse(f, times[k], 36);
        }} />
        {L.map((c, k) => {
          const [a, b] = COUPLE_SEATS[c];
          const peak = 20 + 16 * (b - a);
          const x1 = INTRO_X(a);
          const x2 = INTRO_X(b);
          const d = `M${x1} 422 Q${(x1 + x2) / 2} ${422 - 2 * peak} ${x2} 422`;
          return <path key={c} d={d} fill="none" stroke={CP[c]} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${ramp(f, times[k], times[k] + 16)} 1.01`} />;
        })}
        <CouplesApart y={700} x0={690} pitch={180} starts={[t(1, 0.6), t(1, 0.66), t(1, 0.72), t(1, 0.78)]} f={f} />
      </Stage>
      {L.map((c, k) => (
        <QuarterPill key={c} x={lerp(px0[k], px1[k], slide)} y={lerp(235, 200, slide)} c={c} op={ease(f, times[k] + 6, 10) * eqOp} />
      ))}
      {[610, 830, 1050].map((x, i) => (
        <TexAt key={x} x={x} y={165} tex="+" size={64} center op={slide * eqOp} style={{ transform: 'translateX(-50%)', fontWeight: 900 }} />
        ))}
      <TexAt x={1360} y={160} tex="=\;1" size={80} center op={ease(f, t(1, 0.34), 10) * eqOp} />
      <div style={{ position: 'absolute', left: 1520, top: 150, fontSize: 90, fontWeight: 900, color: GREY, ...fadeUp(f, t(1, 0.7)), opacity: eqOp * ease(f, t(1, 0.7), 10) }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const drops = SEAT_Q.map((_, k) => t(1, 0.05 + 0.1 * k));
  const pul = [0.07, 0.24, 0.44, 0.62, 0.85].map((x) => t(3, x));
  return (
    <>
      <QCard f={f} still marks={[t(1, 0.12), t(1, 0.55), t(2, 0.55), NOMARK]} />
      <Stage>
        <Seats
          seating={SEAT_Q}
          x0={QX}
          y0={QY}
          s={QS}
          chairsOp={ease(f, 0, 12)}
          pOp={(i) => ease(f, drops[i], 8)}
          pDy={(i) => -140 * (1 - ease(f, drops[i], 14))}
        />
      </Stage>
      <ChoiceRow y={678} f={f} starts={[8, 12, 16, 20, 24]} pulses={pul} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  return (
    <>
      <QCard f={f + 9999} marks={[0, 0, 0, 0]} />
      <Stage>
        <Seats seating={SEAT_Q} x0={QX} y0={QY} s={QS} />
        <CouplesApart y={618} x0={780} pitch={120} starts={[t(1, 0.3), t(1, 0.36), t(1, 0.42), t(1, 0.48)]} f={f} />
      </Stage>
      <PillTag x={150} y={345} color={C.violet} op={ease(f, t(0, 0.35), 12)} size={44}>8 different people, equally likely</PillTag>
      <div style={{ position: 'absolute', left: 1560, top: 330, background: C.card, border: `5px solid ${C.primary}`, borderRadius: 32, padding: '4px 34px', ...fadeUp(f, t(1, 0.55)) }}>
        <Tex tex="P=\dfrac{\text{good}}{\text{all}}" size={50} />
      </div>
      <ChoiceRow y={678} f={f} starts={[-99, -99, -99, -99, -99]} />
    </>
  );
};

/** Pause scene: ring in the middle (scaled down), the card on top. */
const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    {children}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '960px 540px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={471} tick={TICK} />
    </div>
  </>
);

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Pause scene={scene}>
      <QCard f={f + 9999} marks={[0, 0, 0, 0]} />
      <ChoiceRow y={678} f={f} starts={[-99, -99, -99, -99, -99]} />
    </Pause>
  );
};

// ----- the ledger (sol1) -----
const LROW = (k: number) => 250 + 100 * k;
const LEDG = [
  { sign: '', tex: '8!=40{,}320' },
  { sign: '−', tex: '4\\times10{,}080=40{,}320' },
  { sign: '+', tex: '6\\times2880=17{,}280' },
  { sign: '−', tex: '5!\\times8\\times4=3{,}840' },
  { sign: '+', tex: '4!\\times16=384' },
];
const Ledger: React.FC<{ f: number; starts: number[]; formula?: number; glow?: number[] }> = ({ f, starts, formula = NEVER, glow = [] }) => (
  <>
    <TexAt x={960} y={150} tex="\text{good}=\text{all}-\text{bad}" size={54} op={ease(f, formula, 12)} style={{ transform: `translateY(${(1 - ease(f, formula, 12)) * 20}px)` }} />
    {LEDG.map((r, i) => {
      const o = ease(f, starts[i], 12);
      const g = glow[i] ?? 0;
      const tint = r.sign === '−' ? 'rgba(239,67,67,0.12)' : r.sign === '+' ? 'rgba(33,196,93,0.14)' : C.card;
      const col = r.sign === '−' ? RED : r.sign === '+' ? GREEN : C.ink;
      return (
        <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
          <div style={{ position: 'absolute', left: 940, top: LROW(i) - 10, width: 930, height: 84, boxSizing: 'border-box', borderRadius: 20, background: tint, border: `4px solid ${g > 0 ? C.violet : 'transparent'}`, boxShadow: g > 0 ? `0 0 ${26 * g}px rgba(123,97,255,${0.6 * g})` : 'none' }} />
          <div style={{ position: 'absolute', left: 950, top: LROW(i) - 6, width: 64, textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1.1, color: col }}>{r.sign}</div>
          <TexAt x={1040} y={LROW(i)} tex={r.tex} size={52} color={r.sign ? col : C.ink} />
        </div>
      );
    })}
  </>
);
const L_NOW = -1000;

// ----- Solution 1 -----
const SEAT_PLAN = ['B1', 'A1', 'A2', 'C1', 'D1', 'B2', 'D2', 'C2'];

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const nums = [8, 7, 6, 5, 4, 3, 2, 1];
  const nAt = nums.map((_, k) => (k < 2 ? t(0, 0.3 + 0.12 * k) : t(0, 0.55 + 0.05 * (k - 2))));
  return (
    <>
      <Stage>
        <Seats seating={Array(8).fill(null)} x0={SLOT(0)} y0={LY0} s={0.6} chairsOp={ease(f, 0, 12)} />
      </Stage>
      {nums.map((n, k) => (
        <React.Fragment key={n}>
          <div style={{ position: 'absolute', left: SLOT(k) - 40, top: LY0 + 58, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.violet, ...fadeUp(f, nAt[k], 10) }}>{n}</div>
          {k < 7 && <div style={{ position: 'absolute', left: SLOT(k) + SP / 2 - 20, top: LY0 + 62, width: 40, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, nAt[k + 1], 8) }}>×</div>}
        </React.Fragment>
      ))}
      <Lbl x={100} y={170} size={46} color={C.muted} style={fadeUp(f, 6)}>8 different people, 8 chairs</Lbl>
      <Ledger f={f} starts={[t(1, 0.15), NEVER, NEVER, NEVER, NEVER]} />
    </>
  );
};

const Sol1Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const l2 = t(1, 0.05);
  return (
    <>
      <Stage>
        <Seats seating={SEAT_PLAN} x0={SLOT(0)} y0={LY0} s={0.6} pOp={() => ease(f, 0, 10)}>
          <Bracket x0={SLOT(0)} y0={LY0} s={0.6} i={1} op={ease(f, l2 + 8, 12)} />
        </Seats>
      </Stage>
      <Lbl x={100} y={450} w={800} size={46} color={RED} style={fadeUp(f, l2 + 14)}>bad: at least one couple together</Lbl>
      <Ledger f={f} starts={[L_NOW, NEVER, NEVER, NEVER, NEVER]} formula={t(0, 0.1)} />
    </>
  );
};

const ORDER1 = ['A1', 'B1', 'C1', 'D1', 'A2', 'B2', 'C2', 'D2'];
const ORDER2 = ['A1', 'A2', 'B1', 'C1', 'D1', 'B2', 'C2', 'D2'];
const ITEMS7 = ['A1', 'A2', 'B1', 'C1', 'D1', 'B2', 'C2', 'D2'];

const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const p1 = ease(f, t(0, 0.2), 26); // A2 slides next to A1
  const p2 = ease(f, t(1, 0.04), 24); // compress to 7 slots
  const x7 = (id: string) => {
    const k = ITEMS7.indexOf(id);
    if (id === 'A1') return SLOT(0) - 26;
    if (id === 'A2') return SLOT(0) + 26;
    return SLOT(k - 1);
  };
  const posX = (id: string) => {
    const a = SLOT(ORDER1.indexOf(id));
    const b = SLOT(ORDER2.indexOf(id));
    return lerp(lerp(a, b, p1), x7(id), p2);
  };
  const capOp = ease(f, t(0, 0.55), 12);
  const capX = lerp(lerp(SLOT(0) + SP / 2, SLOT(0) + SP / 2, 1), SLOT(0), p2);
  const capW = lerp(SP + 54, 104, p2);
  // flip: A1 and A2 swap places on line 3
  const fl = ramp(f, t(2, 0.12), t(2, 0.3)) - ramp(f, t(2, 0.3), t(2, 0.5)) * 1;
  const swap = Math.max(0, fl);
  const sx = (id: string) => (id === 'A1' ? lerp(posX('A1'), posX('A2'), swap) : id === 'A2' ? lerp(posX('A2'), posX('A1'), swap) : posX(id));
  const slotsOp = ease(f, t(1, 0.3), 12);
  const letters = ['B', 'C', 'D'];
  const calc = ease(f, t(1, 0.55), 12);
  return (
    <>
      <Stage>
        {ORDER1.map((_, i) => <Chair key={i} x={SLOT(i)} y={LY0 + 22} s={0.5} op={1 - p2} />)}
        {ITEMS7.slice(0, 7).map((_, i) => <rect key={`s${i}`} x={SLOT(i) - 50} y={LY0 - 38} width={100} height={76} rx={14} fill="none" stroke={GREY} strokeWidth={3} strokeDasharray="8 7" opacity={slotsOp} />)}
        <Capsule x={capX} y={LY0} w={capW} h={64} c="A" op={capOp} />
        {ORDER1.map((id) => (
          <Person key={id} id={id} x={sx(id)} y={LY0} r={23} halo={id[0] === 'A' ? pulse(f, t(0, 0.04), 30) * (1 - p1) : 0} />
        ))}
        <FlipArrow x={SLOT(0)} y={LY0 - 74} op={ease(f, t(2, 0.05), 8)} rot={swap * 180} />
        {/* the other couples get glued too */}
        {letters.map((c, k) => {
          const x = 190 + 170 * k;
          const o = ease(f, t(2, 0.62 + 0.08 * k), 10);
          return (
            <g key={c} opacity={o}>
              <Capsule x={x} y={730} w={104} h={64} c={c} />
              <Person id={c + '1'} x={x - 26} y={730} r={23} />
              <Person id={c + '2'} x={x + 26} y={730} r={23} />
            </g>
          );
        })}
      </Stage>
      <TexAt x={100} y={430} tex="7!=5040" size={64} op={ease(f, t(1, 0.5), 10)} />
      <TexAt x={100} y={520} tex="5040\times2=10{,}080" size={64} op={ease(f, t(2, 0.5), 10)} />
      <Lbl x={100} y={640} size={44} color={C.muted} style={fadeUp(f, t(2, 0.58))}>same for B, C, D:</Lbl>
      <TexAt x={640} y={695} tex="10{,}080" size={52} op={ease(f, t(2, 0.85), 10)} />
      <Lbl x={100} y={760} size={44} color={C.muted} style={{ opacity: calc }} >{''}</Lbl>
      <Ledger
        f={f}
        starts={[L_NOW, t(3, 0.1), NEVER, NEVER, NEVER]}
        formula={L_NOW}
        glow={[ease(f, t(3, 0.28), 12), ease(f, t(3, 0.28), 12)]}
      />
      <div style={{ position: 'absolute', left: 1480, top: LROW(0) - 22, width: 0, height: 0 }} />
      {/* "=" link between the two rows and the ?! badge */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d="M1700 270 H1742 V372 H1700" fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={ease(f, t(3, 0.3), 10)} />
        <g transform="translate(1800 321)" opacity={ease(f, t(3, 0.55), 8)}>
          <circle r={34} fill={RED} transform={`scale(${pop(f, t(3, 0.55))})`} />
          <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={42}>?!</text>
        </g>
        <text x={1771} y={310} fontSize={1} />
      </svg>
      <TexAt x={1752} y={272} tex="=" size={52} op={ease(f, t(3, 0.3), 10) * 0} />
    </>
  );
};

const Sol1Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const items: Item[] = [{ k: 'c', c: 'A' }, { k: 'p', id: 'C1' }, { k: 'c', c: 'B', flip: 1 }, { k: 'p', id: 'D1' }, { k: 'p', id: 'C2' }, { k: 'p', id: 'D2' }];
  const rows = [
    { sign: '−' as const, label: 'counted in A', c: 'A', at: t(0, 0.4) },
    { sign: '−' as const, label: 'counted in B', c: 'B', at: t(0, 0.72) },
    { sign: '+' as const, label: 'add back once', c: '', at: t(1, 0.2) },
  ];
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0} op={ease(f, 0, 10)} halo={(i) => (i === 0 ? pulse(f, t(0, 0.35), 24) : i === 2 ? pulse(f, t(0, 0.68), 24) : 0)} />
        {rows.map((r, i) => (
          <Tok key={i} x={130} y={500 + 100 * i} sign={r.sign} r={34} s={pop(f, r.at)} op={ease(f, r.at, 6)} text={i === 2 ? '+1' : undefined} color={undefined} />
        ))}
      </Stage>
      {rows.map((r, i) => (
        <Lbl key={i} x={190} y={474 + 100 * i} w={680} size={48} color={r.c ? CP[r.c] : GREEN} style={fadeUp(f, r.at + 4)}>
          {r.label}
        </Lbl>
      ))}
      <PillTag x={1410} y={770} center color={C.violet} op={ease(f, t(1, 0.55), 12)} size={44}>Inclusion–Exclusion</PillTag>
      <Ledger f={f} starts={[L_NOW, L_NOW, NEVER, NEVER, NEVER]} formula={L_NOW} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const fa = ramp(f, t(0, 0.5), t(0, 0.62));
  const fb = ramp(f, t(0, 0.7), t(0, 0.82));
  const items: Item[] = [{ k: 'c', c: 'A', flip: fa }, { k: 'c', c: 'B', flip: fb }, { k: 'p', id: 'C1' }, { k: 'p', id: 'D1' }, { k: 'p', id: 'C2' }, { k: 'p', id: 'D2' }];
  const pairs = ['AB', 'AC', 'AD', 'BC', 'BD', 'CD'];
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0} op={ease(f, 0, 10)} />
        <FlipArrow x={SLOT(0)} y={LY0 - 74} op={ease(f, t(0, 0.48), 8)} rot={fa * 180} />
        <FlipArrow x={SLOT(1)} y={LY0 - 74} op={ease(f, t(0, 0.68), 8)} rot={fb * 180} />
        {pairs.map((p, i) => {
          const x = 130 + 140 * i;
          const o = ease(f, t(1, 0.04 + 0.05 * i), 10);
          return (
            <g key={p} opacity={o}>
              <rect x={x - 62} y={540} width={124} height={64} rx={32} fill="#fff" stroke={GREY} strokeWidth={4} />
              <circle cx={x - 24} cy={572} r={18} fill={CP[p[0]]} />
              <circle cx={x + 24} cy={572} r={18} fill={CP[p[1]]} />
            </g>
          );
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 100, top: 430, display: 'flex', alignItems: 'center', gap: 22 }}>
        <TexAt x={0} y={0} tex="6!=720" size={64} op={ease(f, t(0, 0.2), 10)} style={{ position: 'relative', left: 0, top: 0 }} />
        <TexAt x={0} y={0} tex="\times2" size={64} op={ease(f, t(0, 0.52), 10)} style={{ position: 'relative', left: 0, top: 0 }} />
        <TexAt x={0} y={0} tex="\times2" size={64} op={ease(f, t(0, 0.72), 10)} style={{ position: 'relative', left: 0, top: 0 }} />
        <TexAt x={0} y={0} tex="=2880" size={64} op={ease(f, t(0, 0.86), 10)} style={{ position: 'relative', left: 0, top: 0 }} />
      </div>
      <TexAt x={100} y={680} tex="6\times2880=17{,}280" size={64} op={ease(f, t(1, 0.58), 10)} />
      <Ledger f={f} starts={[L_NOW, L_NOW, t(1, 0.7), NEVER, NEVER]} formula={L_NOW} />
    </>
  );
};

const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const items: Item[] = [{ k: 'c', c: 'A' }, { k: 'p', id: 'D1' }, { k: 'c', c: 'B' }, { k: 'p', id: 'D2' }, { k: 'c', c: 'C' }];
  const reds = [0.2, 0.32, 0.44].map((x) => t(0, x));
  const greens = [0.56, 0.68, 0.8].map((x) => t(0, x));
  const choices = ['ABC', 'ABD', 'ACD', 'BCD'];
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0 - 20} op={ease(f, 0, 10)} />
        {reds.map((a, i) => <Tok key={`r${i}`} x={100 + 70 * i} y={425} sign="−" r={29} s={pop(f, a)} op={ease(f, a, 6)} />)}
        {greens.map((a, i) => <Tok key={`g${i}`} x={340 + 70 * i} y={425} sign="+" r={29} s={pop(f, a)} op={ease(f, a, 6)} />)}
        <Tok x={100} y={520} sign="−" r={29} s={pop(f, t(1, 0.1))} op={ease(f, t(1, 0.1), 6)} />
      </Stage>
      <TexAt x={560} y={388} tex="=0" size={60} op={ease(f, t(0, 0.9), 10)} color={C.muted} />
      <TexAt x={160} y={485} tex="0-1=-1" size={60} op={ease(f, t(1, 0.2), 10)} color={RED} />
      <div style={{ position: 'absolute', left: 100, top: 590, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, t(1, 0.38), 10) }}>
        <Tex tex="5!\times8\times4" size={64} />
        <span style={{ opacity: ease(f, t(2, 0.2), 10) }}><Tex tex="=3{,}840" size={64} /></span>
      </div>
      <Lbl x={100} y={690} w={800} size={48} color={C.muted} style={fadeUp(f, t(1, 0.5))}>8 = 2×2×2 flips</Lbl>
      <Lbl x={100} y={750} w={300} size={48} color={C.muted} style={fadeUp(f, t(1, 0.7))}>4 choices:</Lbl>
      <div style={{ position: 'absolute', left: 440, top: 745, display: 'flex', gap: 12, opacity: ease(f, t(1, 0.7), 10) }}>
        {choices.map((c) => (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '2px 16px', fontSize: 44, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {c.split('').map((ch, i) => <span key={i} style={{ color: CP[ch] }}>{ch}</span>)}
          </div>
        ))}
      </div>
      <Ledger f={f} starts={[L_NOW, L_NOW, L_NOW, t(2, 0.35), NEVER]} formula={L_NOW} />
    </>
  );
};

const Sol1Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const items: Item[] = [{ k: 'c', c: 'A' }, { k: 'c', c: 'B' }, { k: 'c', c: 'C' }, { k: 'c', c: 'D' }];
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0} op={ease(f, 0, 10)} />
      </Stage>
      <TexAt x={100} y={450} tex="4!\times16=384" size={68} op={ease(f, t(0, 0.35), 10)} />
      <TexAt x={100} y={560} tex="16=2\times2\times2\times2" size={52} op={ease(f, t(0, 0.52), 10)} color={C.muted} />
      <Ledger f={f} starts={[L_NOW, L_NOW, L_NOW, L_NOW, t(0, 0.7)]} formula={L_NOW} />
    </>
  );
};

const END_PIECES: { tex: string; label: string; at: number }[] = [
  { tex: '40{,}320', label: 'all', at: 0.05 },
  { tex: '{\\color{#ef4343}-}\\;40{,}320', label: 'singles', at: 0.28 },
  { tex: '{\\color{#21c45d}+}\\;17{,}280', label: 'pairs', at: 0.5 },
  { tex: '{\\color{#ef4343}-}\\;3{,}840', label: 'triples', at: 0.7 },
  { tex: '{\\color{#21c45d}+}\\;384', label: 'all four', at: 0.88 },
];
const Sol1End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const done = t(3, 0.85);
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 140, display: 'flex', gap: 34, alignItems: 'flex-start' }}>
        {END_PIECES.map((p, i) => (
          <div key={i} style={{ ...fadeUp(f, t(0, p.at), 10), textAlign: 'center' }}>
            <Tex tex={p.tex} size={68} />
            <div style={{ fontSize: 38, fontWeight: 800, color: i === 0 ? C.muted : i % 2 === 1 ? RED : GREEN, marginTop: 6 }}>{p.label}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 130, top: 300, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, t(1, 0.3)) }}>
        <Tex tex="=13{,}824" size={84} />
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>good orders</span>
      </div>
      <TexAt x={130} y={432} tex="\dfrac{13{,}824}{40{,}320}=\dfrac{24}{70}" size={66} op={ease(f, t(2, 0.35), 12)} />
      <Lbl x={130} y={622} w={900} size={48} color={C.violet} style={fadeUp(f, t(2, 0.6))}>divide the top and the bottom by 576</Lbl>
      <TexAt x={690} y={432} tex="=\dfrac{12}{35}" size={66} op={ease(f, t(3, 0.45), 12)} />
      <ChoiceRow y={678} f={f} starts={[-99, -99, -99, -99, -99]} state={f >= done ? { 1: 'green' } : undefined} />
      <Answer x={1500} y={450} value="B" start={done} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----
const WORD = ['B', 'A', 'C', 'D', 'A', 'C', 'B', 'D'];
const Tile: React.FC<{ x: number; y: number; ch: string; size?: number; op?: number; w?: number }> = ({ x, y, ch, size = 76, op = 1, w }) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      <rect x={-(w ?? size) / 2} y={-size / 2} width={w ?? size} height={size} rx={14} fill={CP[ch[0]]} />
      <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={size * 0.68}>{ch}</text>
    </g>
  );

const Sol2Letters: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const seat = ['B1', 'A1', 'C1', 'D1', 'A2', 'C2', 'B2', 'D2'];
  const sub = 1 - ease(f, t(0, 0.4), 24);
  const tiles = WORD.map((_, i) => t(1, 0.12 + 0.07 * i));
  // 16 tiny rows: first partner filled / ring for each couple, bit k of n swaps it
  const grid = Array.from({ length: 16 }, (_, n) => {
    const seen: Record<string, number> = {};
    return WORD.map((ch) => {
      const k = 'ABCD'.indexOf(ch);
      const nth = (seen[ch] = (seen[ch] ?? -1) + 1);
      const swapped = ((n >> k) & 1) === 1;
      return { ch, ring: (nth === 0) === swapped };
    });
  });
  return (
    <>
      <Stage>
        <Seats seating={seat} x0={SLOT(0)} y0={LY0} s={0.6} sub={sub} />
        {WORD.map((ch, i) => <Tile key={i} x={SLOT(i)} y={470} ch={ch} op={ease(f, tiles[i], 8)} size={80} />)}
        {grid.map((row, n) => {
          const gx = 962 + 233 * (n % 4);
          const gy = 400 + 70 * Math.floor(n / 4);
          const o = ease(f, t(3, 0.1 + 0.045 * n), 8);
          return (
            <g key={n} opacity={o}>
              {row.map((p, i) => (
                <Person key={i} id={p.ch + (p.ring ? '2' : '1')} x={gx + 28 * i} y={gy} r={12} sub={0} ring={p.ring} />
              ))}
            </g>
          );
        })}
      </Stage>
      <Lbl x={100} y={540} w={800} size={46} color={C.muted} style={fadeUp(f, t(1, 0.3))}>a word, such as BACDACBD</Lbl>
      <TexAt x={960} y={180} tex="\dfrac{8!}{2\cdot2\cdot2\cdot2}=2520\text{ words}" size={56} op={ease(f, t(2, 0.55), 12)} />
      <TexAt x={962} y={690} tex="2\cdot2\cdot2\cdot2=16\text{ seatings per word}" size={48} op={ease(f, t(3, 0.7), 12)} />
      <PillTag x={1410} y={775} color={C.violet} op={ease(f, t(4, 0.35), 12)} size={44} center>every word equally likely</PillTag>
    </>
  );
};

const Sol2Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const rows = [
    { g: '1 glued', w: '\\dfrac{7!}{2\\cdot2\\cdot2}=630', n: '4', tot: '2520', at: t(0, 0.4) },
    { g: '2 glued', w: '\\dfrac{6!}{2\\cdot2}=180', n: '6', tot: '1080', at: t(1, 0.2) },
    { g: '3 glued', w: '\\dfrac{5!}{2}=60', n: '4', tot: '240', at: t(1, 0.45) },
    { g: '4 glued', w: '4!=24', n: '1', tot: '24', at: t(1, 0.7) },
  ];
  const RY = (i: number) => 285 + 150 * i;
  const done = t(4, 0.85);
  return (
    <>
      <Stage>
        <Tile x={140} y={190} ch="A" size={70} w={ease(f, t(0, 0.28), 14) > 0 ? 150 : 70} op={ease(f, t(0, 0.1), 12)} />
        {['B', 'B', 'C', 'C', 'D', 'D'].map((ch, i) => <Tile key={i} x={310 + 90 * i} y={190} ch={ch} size={70} op={ease(f, t(0, 0.1 + 0.03 * i), 10)} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 80, top: 238, fontSize: 34, fontWeight: 800, color: C.muted, display: 'flex', whiteSpace: 'nowrap', opacity: ease(f, t(0, 0.4), 10) }}>
        <div style={{ width: 280 }}>glued</div>
        <div style={{ width: 360 }}>words, one choice</div>
        <div style={{ width: 240 }}>choices</div>
        <div style={{ width: 200 }}>total</div>
      </div>
      {rows.map((r, i) => {
        const o = ease(f, r.at, 10);
        const glow = i === 0 ? ease(f, t(2, 0.6), 12) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
            <div style={{ position: 'absolute', left: 80, top: RY(i) + 20, fontSize: 44, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>{r.g}</div>
            <TexAt x={360} y={RY(i) + (i === 3 ? 18 : 0)} tex={r.w} size={48} />
            <TexAt x={740} y={RY(i) + 14} tex={`\\times\\,${r.n}`} size={48} />
            <TexAt x={960} y={RY(i) + 14} tex={`=\\,${r.tot}`} size={48} color={i === 0 && glow > 0 ? C.violet : C.ink} />
          </div>
        );
      })}
      <Lbl x={230} y={838} w={1100} size={48} color={C.violet} style={fadeUp(f, t(2, 0.6))}>4 × 630 = 2520: all the words again!</Lbl>
      <div style={{ position: 'absolute', left: 1290, top: 250, opacity: ease(f, t(2, 0.3), 12) }}><Tex tex="2520-4\times630+6\times180" size={42} /></div>
      <div style={{ position: 'absolute', left: 1290, top: 322, opacity: ease(f, t(3, 0.3), 12) }}><Tex tex="\;-4\times60+24" size={42} /></div>
      <TexAt x={1290} y={394} tex="=864\text{ good words}" size={46} op={ease(f, t(3, 0.75), 12)} />
      <Box x={1290} y={490} w={560} h={170} border={f >= done ? GREEN : 'transparent'} op={ease(f, t(4, 0.2), 12)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex="\dfrac{864}{2520}=\dfrac{12}{35}" size={56} />
      </Box>
      <Box x={1290} y={705} w={560} h={125} border={C.violet} op={ease(f, t(5, 0.3), 12)} style={{ padding: '10px 24px', display: 'flex', alignItems: 'center', fontSize: 38, fontWeight: 800, color: C.violet }}>
        only groups matter: no flips, smaller numbers
      </Box>
      <Stage>
        <TickMark x={1830} y={510} r={30} s={pop(f, done)} op={ease(f, done, 4)} />
      </Stage>
      <Chime at={done} />
    </>
  );
};

// ----- Traps -----
const TX = (v: number) => 300 + 1400 * v;
const TY = 455;
const TrapSums = [
  { v: 1, label: '1' },
  { v: 0, label: '0' },
  { v: 3 / 7, label: '\\dfrac37' },
  { v: 1 / 3, label: '\\dfrac13' },
  { v: 12 / 35, label: '\\dfrac{12}{35}' },
];
const STEPS_TEX = ['+1', '-1', '+\\dfrac37', '-\\dfrac{2}{21}', '+\\dfrac{1}{105}'];
const CARD_Y = 545;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const moves = [NEVER, t(1, 0.55), t(2, 0.3), t(3, 0.22), t(3, 0.88)];
  const mv = (k: number) => ease(f, moves[k], 16);
  let v = 1;
  for (let k = 1; k < 5; k++) v = lerp(v, TrapSums[k].v, mv(k));
  let idx = 0;
  for (let k = 1; k < 5; k++) if (f >= moves[k]) idx = k;
  const mOp = ease(f, t(0, 0.88), 10);
  const cardL = [t(1, 0.1), t(2, 0.1), t(3, 0.1)];
  const cardVis = (k: number) => ease(f, cardL[k], 10) * (1 - (k < 2 ? ease(f, cardL[k + 1] - 4, 8) : ease(f, t(4, 0.05), 8)));
  const bigAt = t(4, 0.12);
  const chip1 = t(5, 0.12);
  const chip2 = t(5, 0.45);
  const mini = ['A1', 'B1', 'C1', 'A2', 'D1', 'B2', 'D2', 'C2'];
  const stepAt = [0.42, 0.55, 0.66, 0.78, 0.9].map((x) => t(0, x));
  const CY = CARD_Y + 175; // vertical centre of the card figures
  const chipX = [1180, 1470];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 118, display: 'flex', justifyContent: 'center', gap: 22 }}>
        {STEPS_TEX.map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, stepAt[i], 10), background: i % 2 === 1 ? 'rgba(239,67,67,0.12)' : 'rgba(33,196,93,0.14)', border: `4px solid ${i % 2 === 1 ? RED : GREEN}`, borderRadius: 20, padding: '2px 22px', color: i % 2 === 1 ? RED : '#16a34a' }}>
            <Tex tex={s} size={50} />
          </div>
        ))}
      </div>
      <Stage>
        <g opacity={ease(f, t(0, 0.86), 10)}>
          <rect x={300} y={TY - 7} width={1400} height={14} rx={7} fill="#d1d5db" />
          <rect x={296} y={TY - 24} width={8} height={48} rx={4} fill="#6b7280" />
          <rect x={1696} y={TY - 24} width={8} height={48} rx={4} fill="#6b7280" />
        </g>
        <g opacity={ease(f, bigAt, 14)}>
          <rect x={TX(3 / 7)} y={TY - 135} width={1700 - TX(3 / 7)} height={215} rx={18} fill="rgba(239,67,67,0.12)" stroke={RED} strokeWidth={4} strokeDasharray="14 10" />
        </g>
        {TrapSums.map((s, k) => (k < idx && k !== 4 ? <circle key={k} cx={TX(s.v)} cy={TY} r={14} fill="none" stroke={C.violet} strokeWidth={4} opacity={0.5} /> : null))}
        <g opacity={mOp} transform={`translate(${TX(v)} ${TY})`}>
          <circle r={24} fill={idx === 4 ? GREEN : C.violet} />
          <polygon points="-14,-34 14,-34 0,-48" fill={idx === 4 ? GREEN : C.violet} />
        </g>
        {[0, 1].map((k) => {
          const a = k === 0 ? chip1 : chip2;
          const dy = -170 * (1 - ease(f, a, 16));
          return (
            <g key={k} opacity={ease(f, a, 6)} transform={`translate(${chipX[k]} ${TY - 75 + dy})`}>
              <XMark x={66} y={-48} r={24} s={pop(f, a + 14)} />
            </g>
          );
        })}
        <g opacity={ease(f, t(5, 0.75), 10)} transform={`translate(1625 ${TY - 75}) scale(${pop(f, t(5, 0.75))})`}>
          <circle r={34} fill="#facc15" stroke="#ca8a04" strokeWidth={5} />
          <circle r={24} fill="none" stroke="#ca8a04" strokeWidth={3} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={26} fontWeight={900} fill="#a16207">H|T</text>
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: TX(v), top: TY - 200, transform: 'translateX(-50%)', opacity: mOp, textAlign: 'center' }}>
        <Tex tex={TrapSums[idx].label} size={54} color={idx === 4 ? GREEN : C.violet} />
      </div>
      <Lbl x={270} y={TY + 36} w={60} size={44} color={C.muted} align="center" style={{ opacity: ease(f, t(0, 0.86), 10) }}>0</Lbl>
      <Lbl x={1670} y={TY + 36} w={60} size={44} color={C.muted} align="center" style={{ opacity: ease(f, t(0, 0.86), 10) }}>1</Lbl>
      <Lbl x={TX(3 / 7) + 20} y={TY + 95} w={500} size={46} color={RED} style={{ opacity: ease(f, bigAt + 6, 10) }}>too big</Lbl>
      {[0, 1].map((k) => {
        const a = k === 0 ? chip1 : chip2;
        const dy = -170 * (1 - ease(f, a, 16));
        return (
          <div key={k} style={{ position: 'absolute', left: chipX[k] - 70, top: TY - 133 + dy, opacity: ease(f, a, 6), background: C.card, border: `4px solid ${RED}`, borderRadius: 20, padding: '2px 22px', width: 140, textAlign: 'center', boxSizing: 'border-box' }}>
            <Tex tex={k === 0 ? '\\dfrac{16}{35}' : '\\dfrac12'} size={50} />
          </div>
        );
      })}
      <Lbl x={chipX[1] - 150} y={TY + 22} w={300} size={36} color="#a16207" align="center" style={fadeUp(f, t(5, 0.8))}>coin-flip guess</Lbl>

      <Box x={100} y={CARD_Y} w={1720} h={290} border={RED} op={cardVis(0)}>
        <div style={{ position: 'absolute', left: 36, top: 14, fontSize: 46, fontWeight: 900, color: RED }}>Stop after the singles</div>
        <TexAt x={36} y={90} tex="1-1=0" size={72} />
        <div style={{ position: 'absolute', left: 36, top: 190, fontSize: 42, fontWeight: 800, color: C.muted }}>impossible: good seatings exist</div>
        <div style={{ position: 'absolute', left: 900, top: 200, fontSize: 38, fontWeight: 800, color: GREEN }}>a good seating</div>
      </Box>
      <Box x={100} y={CARD_Y} w={1720} h={290} border={RED} op={cardVis(1)}>
        <div style={{ position: 'absolute', left: 36, top: 14, fontSize: 46, fontWeight: 900, color: RED }}>Stop after the pairs: choice C</div>
        <TexAt x={36} y={90} tex="1-1+\dfrac37=\dfrac37" size={72} />
        <div style={{ position: 'absolute', left: 900, top: 200, width: 880, fontSize: 38, fontWeight: 800, color: RED }}>3 couples glued, but still counted as good</div>
      </Box>
      <Box x={100} y={CARD_Y} w={1720} h={290} border={RED} op={cardVis(2)}>
        <div style={{ position: 'absolute', left: 30, top: 6, fontSize: 42, fontWeight: 900, color: RED }}>Skip the last step: choice A</div>
        <TexAt x={30} y={64} tex="\dfrac37-\dfrac{2}{21}=\dfrac{9}{21}-\dfrac{2}{21}=\dfrac{7}{21}=\dfrac13" size={48} op={ease(f, t(3, 0.2), 12)} />
        <TexAt x={30} y={174} tex="\dfrac13+\dfrac{1}{105}=\dfrac{36}{105}=\dfrac{12}{35}" size={48} op={ease(f, t(3, 0.85), 12)} />
        <TexAt x={1200} y={84} tex="-4+6-4=-1" size={56} op={ease(f, t(3, 0.55), 12)} color={RED} />
        <div style={{ position: 'absolute', left: 1200, top: 160, width: 480, fontSize: 36, fontWeight: 800, color: C.muted, opacity: ease(f, t(3, 0.6), 12) }}>all four glued: knocked out once too often</div>
      </Box>
      {/* card figures, drawn above the card boxes */}
      <Stage>
        <g opacity={cardVis(0)}>
          {mini.map((id, i) => <Person key={i} id={id} x={950 + 56 * i} y={CY - 25} r={24} sub={0} />)}
          <TickMark x={1440} y={CY - 25} r={26} s={pop(f, t(1, 0.4))} />
        </g>
        <g opacity={cardVis(1)}>
          {[
            { c: 'A', x: 1000 },
            { c: 'D1', x: 1100 },
            { c: 'B', x: 1200 },
            { c: 'D2', x: 1300 },
            { c: 'C', x: 1400 },
          ].map((it, i) =>
            it.c.length === 1 ? (
              <g key={i}>
                <Capsule x={it.x} y={CY - 25} w={92} h={56} c={it.c} />
                <Person id={it.c + '1'} x={it.x - 23} y={CY - 25} r={20} sub={0} />
                <Person id={it.c + '2'} x={it.x + 23} y={CY - 25} r={20} sub={0} />
              </g>
            ) : (
              <Person key={i} id={it.c} x={it.x} y={CY - 25} r={20} sub={0} />
            ),
          )}
          <TickMark x={1520} y={CY - 25} r={26} s={pop(f, t(2, 0.5))} />
          <XMark x={1520} y={CY - 25} r={30} s={pop(f, t(2, 0.62))} />
        </g>
      </Stage>
    </>
  );
};

// ----- Variant -----
const VX = (i: number) => 510 + 180 * i;
const SEAT_V = ['B1', 'A1', 'C1', 'B2', 'A2', 'C2'];
const VCard: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
    Your turn: <b>three couples</b> sit in a row of <b>6 chairs</b> in a random order. What is the probability that no couple sits next to each other?
  </div>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const drops = SEAT_V.map((_, k) => t(0, 0.35 + 0.08 * k));
  return (
    <>
      <VCard f={f} />
      <Stage>
        {SEAT_V.map((_, i) => <Chair key={i} x={VX(i)} y={520} op={ease(f, 8, 10)} />)}
        {SEAT_V.map((id, i) => <Person key={id} id={id} x={VX(i)} y={470 - 140 * (1 - ease(f, drops[i], 14))} op={ease(f, drops[i], 8)} />)}
      </Stage>
      <Lbl x={510} y={650} w={900} size={46} color={C.muted} style={fadeUp(f, t(1, 0.3))}>3 couples, 6 chairs, A, B and C</Lbl>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Pause scene={scene}>
      <VCard f={f + 9999} />
    </Pause>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const done = t(3, 0.88);
  const CYS = [165, 295, 425, 555];
  const row = (y: number, parts: string[], start: number) => (
    <g opacity={ease(f, start, 10)}>
      {parts.map((p, i) => {
        const x = 130 + 84 * parts.slice(0, i).reduce((a, q) => a + q.length, 0) + (p.length * 84) / 2 - 42;
        return <Tile key={i} x={x} y={y} ch={p[0]} size={62} w={p.length > 1 ? 84 * p.length - 22 : 62} />;
      })}
    </g>
  );
  const hi = ease(f, t(1, 0.6), 12);
  return (
    <>
      <Stage>
        {row(CYS[0], ['A', 'A', 'B', 'B', 'C', 'C'], t(0, 0.15))}
        {row(CYS[1], ['AA', 'B', 'B', 'C', 'C'], t(1, 0.04))}
        {row(CYS[2], ['AA', 'BB', 'C', 'C'], t(2, 0.04))}
        {row(CYS[3], ['AA', 'BB', 'CC'], t(2, 0.55))}
      </Stage>
      <TexAt x={760} y={CYS[0] - 50} tex="\dfrac{6!}{8}=90" size={46} op={ease(f, t(0, 0.5), 12)} />
      <TexAt x={760} y={CYS[1] - 50} tex="\dfrac{5!}{4}=30" size={46} op={ease(f, t(1, 0.3), 12)} />
      <TexAt x={1110} y={CYS[1] - 30} tex="\times3=90" size={46} op={ease(f, t(1, 0.5), 12)} />
      <div style={{ position: 'absolute', left: 1096, top: CYS[1] - 44, width: 250, height: 76, boxSizing: 'border-box', borderRadius: 20, border: `4px solid ${C.violet}`, boxShadow: `0 0 ${24 * hi}px rgba(123,97,255,${0.5 * hi})`, opacity: hi }} />
      <Lbl x={1380} y={CYS[1] - 24} w={440} size={40} color={C.violet} style={fadeUp(f, t(1, 0.75))}>the whole set again!</Lbl>
      <TexAt x={760} y={CYS[2] - 50} tex="\dfrac{4!}{2}=12" size={46} op={ease(f, t(2, 0.25), 12)} />
      <TexAt x={1110} y={CYS[2] - 30} tex="\times3=36" size={46} op={ease(f, t(2, 0.4), 12)} />
      <TexAt x={760} y={CYS[3] - 30} tex="3!=6" size={46} op={ease(f, t(2, 0.7), 12)} />
      <TexAt x={110} y={710} tex="90-90+36-6=30" size={60} op={ease(f, t(3, 0.3), 12)} />
      <TexAt x={860} y={665} tex="\dfrac{30}{90}=\dfrac13" size={62} op={ease(f, t(3, 0.7), 12)} />
      <Stage>
        <TickMark x={1240} y={735} r={32} s={pop(f, done)} op={ease(f, done, 4)} />
      </Stage>
      <Chime at={done} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const sg = [
    { s: '−', w: 'singles', c: RED },
    { s: '+', w: 'pairs', c: GREEN },
    { s: '−', w: 'triples', c: RED },
    { s: '+', w: '…', c: GREEN },
  ];
  return (
    <>
      <Box x={200} y={170} w={1520} h={290} op={ease(f, t(0, 0.1), 12)} style={{ display: 'flex', alignItems: 'center', gap: 50, padding: '0 50px', transform: `translateY(${(1 - ease(f, t(0, 0.1), 12)) * 24}px)` }}>
        <svg width={220} height={110} viewBox="0 0 220 110">
          <rect x={6} y={10} width={208} height={90} rx={45} fill={CP.A + '40'} stroke={CP.A} strokeWidth={7} />
          <circle cx={62} cy={55} r={34} fill={CP.A} />
          <circle cx={158} cy={55} r={34} fill={CP.A} />
          <text x={62} y={55} textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={36}>A</text>
          <text x={158} y={55} textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={36}>A</text>
        </svg>
        <div>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 6 }}>Keep them apart?</div>
          <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.2 }}>Glue them together, then count the bad seatings.</div>
        </div>
      </Box>
      <Box x={200} y={500} w={1520} h={250} op={ease(f, t(1, 0.1), 12)} style={{ transform: `translateY(${(1 - ease(f, t(1, 0.1), 12)) * 24}px)`, padding: '24px 50px' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 10 }}>Then fix the overlaps. The signs keep flipping:</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          {sg.map((g, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, ...fadeUp(f, t(1, 0.3 + 0.12 * i), 10) }}>
              <span style={{ fontSize: 84, fontWeight: 900, color: g.c, lineHeight: 1 }}>{g.s}</span>
              <span style={{ fontSize: 48, fontWeight: 900 }}>{g.w}</span>
            </div>
          ))}
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, t(1, 0.8), 10) }}>to the end</span>
        </div>
      </Box>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Sol1Total,
  'sol1-plan': Sol1Plan,
  'sol1-one': Sol1One,
  'sol1-overlap': Sol1Overlap,
  'sol1-two': Sol1Two,
  'sol1-three': Sol1Three,
  'sol1-four': Sol1Four,
  'sol1-end': Sol1End,
  'sol2-letters': Sol2Letters,
  'sol2-glue': Sol2Glue,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + a seated row (no couple adjacent), no answer.
const TH_SEAT = ['A', 'B', 'C', 'A', 'D', 'B', 'D', 'C'];
export const Thumb: React.FC = () => {
  const r = 36;
  const pitch = 83;
  const x = (i: number) => 38 + pitch * i;
  const y = 430;
  const arcs: { c: string; a: number; b: number; peak: number }[] = [
    { c: 'D', a: 4, b: 6, peak: 80 },
    { c: 'A', a: 0, b: 3, peak: 140 },
    { c: 'B', a: 1, b: 5, peak: 210 },
    { c: 'C', a: 2, b: 7, peak: 280 },
  ];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="n" style={{ color: C.red }}>3/7?</span>]}>
      <svg viewBox="0 0 660 560" style={{ width: '100%', height: '100%' }}>
        {arcs.map((a) => (
          <path key={a.c} d={`M${x(a.a)} ${y - r - 4} Q${(x(a.a) + x(a.b)) / 2} ${y - r - 4 - 2 * a.peak} ${x(a.b)} ${y - r - 4}`} fill="none" stroke={CP[a.c]} strokeWidth={12} strokeLinecap="round" />
        ))}
        {TH_SEAT.map((c, i) => <rect key={`c${i}`} x={x(i) - 38} y={y + 14} width={76} height={62} rx={16} fill="#e5e7eb" />)}
        {TH_SEAT.map((c, i) => <Person key={i} id={c} x={x(i)} y={y} r={r} sub={0} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
