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
import WORDS from './words.json';

export const SLUG = '2026-12-28-husbands-apart-from-wives';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const CP: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f59e0b', D: '#3b82f6', F: '#9ca3af' };
const colOf = (id: string) => CP[id[0]];
const RED = C.red;
const GREEN = C.green;
const GREY = '#9ca3af';
const NEVER = 1e6;
const L_NOW = -1000;

const ramp = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : Math.min(1, Math.max(0, (f - a) / (b - a))));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, a: number, d = 16) => Math.sin(Math.PI * ramp(f, a, a + d));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (the nth match). A phrase that is not found throws. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, starting after the phrase `after` when given. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length && !found; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- SVG pieces ----------
/** A person: husband = solid circle (id ends in 1), wife = white circle with a coloured ring (id ends in 2). */
const Person: React.FC<{ id: string; x: number; y: number; r?: number; op?: number; halo?: number }> = ({ id, x, y, r = 42, op = 1, halo = 0 }) => {
  if (op <= 0) return null;
  const ring = id[1] === '2';
  return (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      {halo > 0 && <circle r={r * 1.3} fill="rgba(51,51,51,0.14)" stroke="#333" strokeWidth={4} opacity={halo} />}
      {ring ? <circle r={r - r * 0.08} fill="#fff" stroke={colOf(id)} strokeWidth={r * 0.16} /> : <circle r={r} fill={colOf(id)} />}
      {r >= 20 && (
        <text textAnchor="middle" dominantBaseline="central" fill={ring ? colOf(id) : '#fff'} fontWeight={900} fontSize={r * 1.1}>
          {id[0]}
        </text>
      )}
    </g>
  );
};

/** Floor spot: a flat grey ellipse. */
const Spot: React.FC<{ x: number; y: number; rx?: number; ry?: number; op?: number }> = ({ x, y, rx = 60, ry = 16, op = 1 }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#e5e7eb" opacity={op} />
);

/** Row of floor spots (pitch 180 * s), people stand 62 * s above each spot. */
const Spots: React.FC<{
  seating: (string | null)[];
  x0: number;
  y0: number;
  s?: number;
  spotsOp?: number;
  pOp?: (i: number) => number;
  pDx?: (i: number) => number;
  pDy?: (i: number) => number;
  halo?: (i: number) => number;
  children?: React.ReactNode;
}> = ({ seating, x0, y0, s = 1, spotsOp = 1, pOp, pDx, pDy, halo, children }) => (
  <g>
    {seating.map((_, i) => <Spot key={`c${i}`} x={x0 + 180 * s * i} y={y0} rx={60 * s} ry={16 * s} op={spotsOp} />)}
    {seating.map((id, i) =>
      id ? <Person key={id + i} id={id} x={x0 + 180 * s * i + (pDx?.(i) ?? 0)} y={y0 - 62 * s + (pDy?.(i) ?? 0)} r={42 * s} op={pOp?.(i) ?? 1} halo={halo?.(i) ?? 0} /> : null,
    )}
    {children}
  </g>
);

const Bracket: React.FC<{ x1: number; x2: number; y: number; op?: number }> = ({ x1, x2, y, op = 1 }) =>
  op <= 0 ? null : <path d={`M${x1} ${y} v16 H${x2} v-16`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;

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

/** Round tally token: red "-" or green "+", or a grey count. */
const Tok: React.FC<{ x: number; y: number; r?: number; op?: number; s?: number; text: string; color: string }> = ({ x, y, r = 32, op = 1, s = 1, text, color }) =>
  op <= 0 || s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <circle r={r} fill={color} />
      <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={r * 1.0}>{text}</text>
    </g>
  );

const FlipArrow: React.FC<{ x: number; y: number; op?: number; rot?: number }> = ({ x, y, op = 1, rot = 0 }) =>
  op <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
      <path d="M-26 6 A26 26 0 1 1 8 26" fill="none" stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <polygon points="8,40 8,12 30,26" fill="#333" />
    </g>
  );

const Tile: React.FC<{ x: number; y: number; ch: string; size?: number; op?: number; w?: number; halo?: number }> = ({ x, y, ch, size = 76, op = 1, w, halo = 0 }) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      {halo > 0 && <rect x={-(w ?? size) / 2 - 8} y={-size / 2 - 8} width={(w ?? size) + 16} height={size + 16} rx={20} fill="rgba(51,51,51,0.14)" stroke="#333" strokeWidth={4} opacity={halo} />}
      <rect x={-(w ?? size) / 2} y={-size / 2} width={w ?? size} height={size} rx={14} fill={CP[ch[0]]} />
      <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={size * 0.68}>{ch}</text>
    </g>
  );

// ---------- layout helpers ----------
const LY0 = 330; // left-panel row y
const P8 = (i: number) => 85 + 105 * i; // row of 8 people
const SL = (j: number) => 102 + 127 * j; // slots for people and glued pairs
const PR = 25; // left-panel person radius

type Item = { k: 'p'; id: string } | { k: 'c'; c: string; flip?: number };
/** A row of items (people and glued capsules), one slot each. */
const ItemsRow: React.FC<{ items: Item[]; y: number; op?: number; halo?: (i: number) => number; slots?: boolean }> = ({ items, y, op = 1, halo, slots }) => (
  <g opacity={op}>
    {slots && items.map((it, i) => it.k === 'p' && <rect key={`s${i}`} x={SL(i) - 50} y={y - 40} width={100} height={80} rx={14} fill="none" stroke={GREY} strokeWidth={3} strokeDasharray="8 7" />)}
    {items.map((it, i) => {
      if (it.k === 'p') return <Person key={i} id={it.id} x={SL(i)} y={y} r={PR} halo={halo?.(i) ?? 0} />;
      const fl = it.flip ?? 0;
      return (
        <g key={i}>
          <Capsule x={SL(i)} y={y} w={114} h={PR * 2 + 16} c={it.c} />
          <Person id={it.c + '1'} x={lerp(SL(i) - 27, SL(i) + 27, fl)} y={y} r={PR} halo={halo?.(i) ?? 0} />
          <Person id={it.c + '2'} x={lerp(SL(i) + 27, SL(i) - 27, fl)} y={y} r={PR} halo={halo?.(i) ?? 0} />
        </g>
      );
    })}
  </g>
);

// ---------- HTML pieces ----------
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; op?: number; center?: boolean; style?: React.CSSProperties }> = ({ x, y, tex, size = 60, color = C.ink, op = 1, center, style }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', opacity: op, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** Several KaTeX parts on one baseline, each fading in when its word is spoken. */
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 60, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center' }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 800, size = 48, color = C.ink, align = 'left', style, children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, ...style }}>{children}</div>
);

const PillTag: React.FC<{ x: number; y: number; color: string; op?: number; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, color, op = 1, size = 48, center, children }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - op) * 18}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: op }}>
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
const CHOICES = ['13{,}440', '13{,}824', '17{,}280', '24{,}024', '40{,}320'];
const ChoiceRow: React.FC<{ y: number; f: number; starts: number[]; pulses?: number[]; state?: Record<number, 'red' | 'green'> }> = ({ y, f, starts, pulses, state }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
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
            padding: '6px 22px',
            boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
            transform: `${fu.transform ?? ''} scale(${1 + pu * 0.14})`,
          }}
        >
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={56} />
        </div>
      );
    })}
  </div>
);

const CardBox: React.FC<{ f: number; still?: boolean; children: React.ReactNode }> = ({ f, still, children }) => (
  <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(still ? f + 9999 : f, 0) }}>
    {children}
  </div>
);
const QCard: React.FC<{ f: number; marks?: [number, number]; still?: boolean }> = ({ f, marks = [NEVER, NEVER], still }) => (
  <CardBox f={f} still={still}>
    Four married couples stand in a row of 8 places. <Mark on={marks[0]}>No husband stands next to his own wife.</Mark> <Mark on={marks[1]}>How many orders</Mark> are possible?
  </CardBox>
);
const Legend: React.FC<{ y: number }> = ({ y }) => (
  <Lbl x={960} y={y} w={1100} align="center" color={C.muted} size={48}>solid = husband, ring = wife</Lbl>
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
        <Person id={c + '1'} x={x0 + pitch * k} y={y} r={34} />
        <TickMark x={x0 + pitch * k + 36} y={y - 30} r={20} s={pop(f, starts[k] + 4)} />
      </g>
    ))}
  </>
);

// ---------- scenes ----------
const INTRO_SEAT = ['A1', 'B1', 'C1', 'A2', 'D1', 'B2', 'D2', 'C2'];
const INTRO_X = (i: number) => 330 + 180 * i;
const COUPLE_SEATS: Record<string, [number, number]> = { A: [0, 3], B: [1, 5], C: [2, 7], D: [4, 6] };

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = ['A', 'B', 'C', 'D'];
  const times = [wf(scene, 0, 'couples'), wf(scene, 0, 'row'), wf(scene, 0, 'husband'), wf(scene, 0, 'wife')];
  const q = wf(scene, 1, 'fewer');
  const barIn = ease(f, wf(scene, 1, 'more'), 12);
  return (
    <>
      <Stage>
        <Spots seating={INTRO_SEAT} x0={330} y0={560} halo={(i) => pulse(f, times[L.indexOf(INTRO_SEAT[i][0])], 36)} />
        {L.map((c, k) => {
          const [a, b] = COUPLE_SEATS[c];
          const peak = 20 + 16 * (b - a);
          const x1 = INTRO_X(a);
          const x2 = INTRO_X(b);
          const d = `M${x1} 422 Q${(x1 + x2) / 2} ${422 - 2 * peak} ${x2} 422`;
          return <path key={c} d={d} fill="none" stroke={CP[c]} strokeWidth={8} strokeLinecap="round" opacity={f > times[k] ? 1 : 0} pathLength={1} strokeDasharray={`${ramp(f, times[k], times[k] + 16)} 1.01`} />;
        })}
        <g opacity={barIn}>
          <rect x={330} y={682} width={1260} height={40} rx={20} fill="#e5e7eb" />
          <rect x={956} y={662} width={8} height={80} rx={4} fill="#6b7280" />
        </g>
      </Stage>
      <Lbl x={330} y={598} w={600} style={{ opacity: barIn }}>all the orders</Lbl>
      <Lbl x={960} y={744} w={200} align="center" color={C.muted} style={{ opacity: barIn }}>half</Lbl>
      <PillTag x={1330} y={740} center color={C.violet} op={ease(f, q, 12)}>more or fewer?</PillTag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const drops = SEAT_Q.map((_, k) => t(1, 0.05 + 0.1 * k));
  const pul = [0.1, 0.3, 0.5, 0.7, 0.9].map((x) => t(3, x));
  return (
    <>
      <QCard f={f} still marks={[wf(scene, 2, 'no'), wf(scene, 2, 'how')]} />
      <Stage>
        <Spots
          seating={SEAT_Q}
          x0={QX}
          y0={QY}
          s={QS}
          spotsOp={ease(f, 0, 12)}
          pOp={(i) => ease(f, drops[i], 8)}
          pDx={(i) => -320 * (1 - ease(f, drops[i], 18))}
        />
      </Stage>
      <Legend y={578} />
      <ChoiceRow y={678} f={f} starts={[-99, -99, -99, -99, -99]} pulses={pul} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, wf(scene, 0, 'swap'), 20);
  const hop = Math.sin(Math.PI * sw);
  const ticks = sq(scene, 1, 'all four couples split');
  return (
    <>
      <QCard f={f} still />
      <Stage>
        <Spots
          seating={SEAT_Q}
          x0={QX}
          y0={QY}
          s={QS}
          pDx={(i) => (i === 1 ? 3 * 144 * sw : i === 4 ? -3 * 144 * sw : 0)}
          pDy={(i) => (i === 1 ? -70 * hop : i === 4 ? 70 * hop : 0)}
        />
        <CouplesApart y={618} x0={780} pitch={120} starts={ticks} f={f} />
      </Stage>
      <PillTag x={150} y={340} color={C.violet} op={ease(f, wf(scene, 0, 'eight'), 12)}>8 different people</PillTag>
      <PillTag x={1250} y={340} color={C.primary} op={ease(f, wf(scene, 0, 'new'), 12)}>new order</PillTag>
      <ChoiceRow y={678} f={f} starts={[-99, -99, -99, -99, -99]} />
    </>
  );
};

/** Pause scene: the ring sits to the right of the figure (scaled down), the card on top. */
const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    {children}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: '960px 540px' }}>
      <Countdown scene={scene} seconds={5} x={2440} y={420} tick={TICK} />
    </div>
  </>
);

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Pause scene={scene}>
      <QCard f={f} still />
      <Stage>
        <Spots seating={SEAT_Q} x0={QX} y0={QY} s={QS} />
      </Stage>
      <Legend y={578} />
      <ChoiceRow y={678} f={f} starts={[-99, -99, -99, -99, -99]} />
    </Pause>
  );
};

// ----- the ledger (sol1) -----
const LROW = (k: number) => 250 + 100 * k;
type LRow = { sign: '' | '−' | '+'; parts: Part[] };
const Ledger: React.FC<{ f: number; rows: LRow[]; formula?: number; glow?: number[] }> = ({ f, rows, formula = NEVER, glow = [] }) => (
  <>
    <TexAt x={960} y={150} tex="\text{good}=\text{all}-\text{bad}" size={56} op={ease(f, formula, 12)} style={{ transform: `translateY(${(1 - ease(f, formula, 12)) * 20}px)` }} />
    {rows.map((r, i) => {
      const o = ease(f, r.parts[0][1], 12);
      const g = glow[i] ?? 0;
      const tint = r.sign === '−' ? 'rgba(239,67,67,0.12)' : r.sign === '+' ? 'rgba(33,196,93,0.14)' : C.card;
      const col = r.sign === '−' ? RED : r.sign === '+' ? GREEN : C.ink;
      return (
        <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
          <div style={{ position: 'absolute', left: 940, top: LROW(i) - 10, width: 930, height: 90, boxSizing: 'border-box', borderRadius: 20, background: tint, border: `4px solid ${g > 0 ? C.violet : 'transparent'}`, boxShadow: g > 0 ? `0 0 ${26 * g}px rgba(123,97,255,${0.6 * g})` : 'none' }} />
          <div style={{ position: 'absolute', left: 950, top: LROW(i) - 4, width: 64, textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1.1, color: col }}>{r.sign}</div>
          <EqSplit x={1040} y={LROW(i) - 10} parts={r.parts} size={60} color={r.sign ? col : C.ink} />
        </div>
      );
    })}
  </>
);
/** The five rows of solution 1; `c[k]` = frame row k appears (NEVER = not yet). */
const S1ROWS = (c: number[], row0: Part[] = [['8!=40{,}320', L_NOW]]): LRow[] => [
  { sign: '', parts: row0 },
  { sign: '−', parts: [['40{,}320', c[1]]] },
  { sign: '+', parts: [['17{,}280', c[2]]] },
  { sign: '−', parts: [['3{,}840', c[3]]] },
  { sign: '+', parts: [['384', c[4]]] },
];

// ----- Solution 1 -----
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = [8, 7, 6, 5, 4, 3, 2, 1];
  const nAt = nums.map((_, k) => (k === 0 ? wf(scene, 0, 'eight') : k === 1 ? wf(scene, 0, 'seven') : wf(scene, 0, 'and', 0, 5 * (k - 2))));
  return (
    <>
      <Stage>
        {nums.map((_, i) => <Spot key={i} x={P8(i)} y={LY0} rx={46} ry={13} op={ease(f, 0, 12)} />)}
      </Stage>
      {nums.map((n, k) => (
        <React.Fragment key={n}>
          <div style={{ position: 'absolute', left: P8(k) - 40, top: LY0 + 24, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.violet, ...fadeUp(f, nAt[k], 10) }}>{n}</div>
          {k < 7 && <div style={{ position: 'absolute', left: P8(k) + 52 - 20, top: LY0 + 28, width: 40, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, nAt[k + 1], 8) }}>×</div>}
        </React.Fragment>
      ))}
      <Lbl x={85} y={170} w={800} color={C.muted} style={fadeUp(f, 6)}>8 different people, 8 places</Lbl>
      <Ledger f={f} rows={S1ROWS([0, NEVER, NEVER, NEVER, NEVER], [['8!', wf(scene, 1, 'eight')], ['=40{,}320', wf(scene, 1, 'forty')]])} />
    </>
  );
};

const SEAT_PLAN = ['A1', 'A2', 'B1', 'C1', 'D1', 'B2', 'D2', 'C2'];
const Sol1Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {SEAT_PLAN.map((_, i) => <Spot key={i} x={P8(i)} y={LY0 + 38} rx={46} ry={11} />)}
        {SEAT_PLAN.map((id, i) => <Person key={i} id={id} x={P8(i)} y={LY0} r={PR} op={ease(f, 0, 10)} />)}
        <Bracket x1={P8(0) - 34} x2={P8(1) + 34} y={LY0 + 52} op={ease(f, wf(scene, 1, 'couple'), 12)} />
      </Stage>
      <Lbl x={85} y={450} w={800} color={RED} style={fadeUp(f, wf(scene, 1, 'bad'))}>bad: at least one couple together</Lbl>
      <Ledger f={f} rows={S1ROWS([NEVER, NEVER, NEVER, NEVER, NEVER])} formula={wf(scene, 0, 'subtract')} />
    </>
  );
};

const ORDER1 = ['A1', 'B1', 'C1', 'D1', 'A2', 'B2', 'C2', 'D2'];
const ORDER2 = ['A1', 'A2', 'B1', 'C1', 'D1', 'B2', 'C2', 'D2'];
const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, wf(scene, 0, 'stands'), 26); // A2 slides next to A1
  const p2 = ease(f, wf(scene, 1, 'arrange'), 24); // compress to 7 slots
  const x7 = (id: string) => {
    const k = ORDER2.indexOf(id);
    if (id === 'A1') return SL(0) - 27;
    if (id === 'A2') return SL(0) + 27;
    return SL(k - 1);
  };
  const posX = (id: string) => lerp(lerp(P8(ORDER1.indexOf(id)), P8(ORDER2.indexOf(id)), p1), x7(id), p2);
  const capOp = ease(f, wf(scene, 0, 'glue'), 12);
  const capX = lerp(P8(0) + 52, SL(0), p2);
  const capW = lerp(173, 114, p2);
  const flipAt = wf(scene, 2, 'flip');
  const fl = ramp(f, flipAt, flipAt + 20) - ramp(f, flipAt + 24, flipAt + 44);
  const swap = Math.max(0, fl);
  const sx = (id: string) => (id === 'A1' ? lerp(posX('A1'), posX('A2'), swap) : id === 'A2' ? lerp(posX('A2'), posX('A1'), swap) : posX(id));
  const slotsOp = ease(f, wf(scene, 1, 'now'), 12);
  const same = wf(scene, 2, 'each');
  const doneFlip = wf(scene, 2, 'ten');
  const all4 = wf(scene, 3, 'forty');
  const glow = ease(f, all4 + 20, 12);
  return (
    <>
      <Stage>
        {ORDER1.map((_, i) => <Spot key={i} x={P8(i)} y={LY0 + 38} rx={46} ry={11} op={1 - p2} />)}
        {ORDER2.slice(0, 7).map((_, i) => i > 0 && <rect key={`s${i}`} x={SL(i) - 50} y={LY0 - 40} width={100} height={80} rx={14} fill="none" stroke={GREY} strokeWidth={3} strokeDasharray="8 7" opacity={slotsOp} />)}
        <Capsule x={capX} y={LY0} w={capW} h={PR * 2 + 16} c="A" op={capOp} />
        {ORDER1.map((id) => (
          <Person key={id} id={id} x={sx(id)} y={LY0} r={PR} halo={id[0] === 'A' ? pulse(f, wf(scene, 0, 'say'), 30) * (1 - p1) : 0} />
        ))}
        <FlipArrow x={SL(0)} y={LY0 - 78} op={ease(f, flipAt, 8)} rot={swap * 180} />
        {['B', 'C', 'D'].map((c, k) => {
          const x = 130 + 190 * k;
          const o = ease(f, same + 6 * k, 10);
          return (
            <g key={c} opacity={o}>
              <Capsule x={x} y={655} w={122} h={66} c={c} />
              <Person id={c + '1'} x={x - 29} y={655} r={PR} />
              <Person id={c + '2'} x={x + 29} y={655} r={PR} />
            </g>
          );
        })}
      </Stage>
      <EqSplit x={85} y={380} size={64} parts={[['7!', wf(scene, 1, 'factorial')], ['=5040', wf(scene, 1, 'five')]]} />
      <EqSplit x={85} y={460} size={64} parts={[['5040', wf(scene, 2, 'the')], ['\\times2', wf(scene, 2, 'two')], ['=10{,}080', doneFlip]]} />
      <Lbl x={85} y={550} w={500} color={C.muted} style={fadeUp(f, same)}>same for B, C, D:</Lbl>
      <TexAt x={640} y={613} tex="10{,}080" size={56} op={ease(f, wf(scene, 2, 'same'), 10)} />
      <EqSplit x={85} y={720} size={64} parts={[['4\\times10{,}080', wf(scene, 3, 'four')], ['=40{,}320', all4]]} />
      <Ledger f={f} rows={S1ROWS([0, all4 + 4, NEVER, NEVER, NEVER], [['8!=40{,}320', L_NOW]])} glow={[glow, glow]} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d="M1690 270 H1732 V372 H1690" fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={ease(f, all4 + 20, 10)} />
        <g transform="translate(1800 321)" opacity={ease(f, wf(scene, 3, 'something'), 8)}>
          <circle r={38} fill={RED} transform={`scale(${pop(f, wf(scene, 3, 'something'))})`} />
          <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={48}>?!</text>
        </g>
      </svg>
    </>
  );
};

const Sol1Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items: Item[] = [{ k: 'c', c: 'A' }, { k: 'p', id: 'C1' }, { k: 'c', c: 'B', flip: 1 }, { k: 'p', id: 'D1' }, { k: 'p', id: 'C2' }, { k: 'p', id: 'D2' }];
  const a = wf(scene, 0, 'once for a');
  const b = wf(scene, 0, 'once for b');
  const back = wf(scene, 1, 'add');
  const rows = [
    { text: '−1', label: 'for A', color: CP.A, at: a, bg: RED },
    { text: '−1', label: 'for B', color: CP.B, at: b, bg: RED },
    { text: '+1', label: 'add back once', color: GREEN, at: back, bg: GREEN },
  ];
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0} op={ease(f, 0, 10)} halo={(i) => (i === 0 ? pulse(f, a, 24) : i === 2 ? pulse(f, b, 24) : 0)} />
        {rows.map((r, i) => (
          <Tok key={i} x={130} y={520 + 100 * i} text={r.text} color={r.bg} r={38} s={pop(f, r.at)} op={ease(f, r.at, 6)} />
        ))}
      </Stage>
      {rows.map((r, i) => (
        <Lbl key={i} x={200} y={494 + 100 * i} w={680} color={r.color} style={fadeUp(f, r.at + 4)}>{r.label}</Lbl>
      ))}
      <PillTag x={1405} y={640} center color={C.violet} op={ease(f, wf(scene, 1, 'inclusion'), 12)}>Inclusion–Exclusion</PillTag>
      <Ledger f={f} rows={S1ROWS([0, L_NOW, NEVER, NEVER, NEVER])} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fa0 = wf(scene, 0, 'times two flips');
  const fb0 = wf(scene, 0, 'times two flips', 1);
  const fa = ramp(f, fa0 + 10, fa0 + 28);
  const fb = ramp(f, fb0 + 10, fb0 + 28);
  const items: Item[] = [{ k: 'c', c: 'A', flip: fa }, { k: 'c', c: 'B', flip: fb }, { k: 'p', id: 'C1' }, { k: 'p', id: 'D1' }, { k: 'p', id: 'C2' }, { k: 'p', id: 'D2' }];
  const pairs = ['AB', 'AC', 'AD', 'BC', 'BD', 'CD'];
  const six = wf(scene, 1, 'six');
  const row = lineEnd(scene, 0);
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0} op={ease(f, 0, 10)} />
        <FlipArrow x={SL(0)} y={LY0 - 78} op={ease(f, fa0, 8)} rot={fa * 180} />
        <FlipArrow x={SL(1)} y={LY0 - 78} op={ease(f, fb0, 8)} rot={fb * 180} />
        {pairs.map((p, i) => {
          const x = 130 + 140 * i;
          const o = ease(f, six + 10 + 8 * i, 10);
          return (
            <g key={p} opacity={o}>
              <rect x={x - 62} y={600} width={124} height={64} rx={32} fill="#fff" stroke={GREY} strokeWidth={4} />
              <circle cx={x - 24} cy={632} r={18} fill={CP[p[0]]} />
              <circle cx={x + 24} cy={632} r={18} fill={CP[p[1]]} />
            </g>
          );
        })}
      </Stage>
      <EqSplit x={85} y={395} size={64} parts={[['6!', wf(scene, 0, 'factorial')], ['=720', wf(scene, 0, 'seven')]]} />
      <EqSplit x={85} y={485} size={64} parts={[['720', fa0], ['\\times2', fa0], ['\\times2', fb0], ['=2880', row]]} />
      <EqSplit x={85} y={700} size={64} parts={[['6\\times2880', six], ['=17{,}280', wf(scene, 1, 'seventeen')]]} />
      <Ledger f={f} rows={S1ROWS([0, L_NOW, wf(scene, 1, 'seventeen'), NEVER, NEVER])} />
    </>
  );
};

const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items: Item[] = [{ k: 'c', c: 'A' }, { k: 'p', id: 'D1' }, { k: 'c', c: 'B' }, { k: 'p', id: 'D2' }, { k: 'c', c: 'C' }];
  const one = wf(scene, 0, 'orders');
  const reds = sq(scene, 0, 'subtracted three times');
  const greens = [wf(scene, 0, 'added'), wf(scene, 0, 'three', 2), wf(scene, 0, 'times', 1)];
  const eq1 = lineEnd(scene, 0);
  const more = wf(scene, 1, 'once');
  const choices = ['ABC', 'ABD', 'ACD', 'BCD'];
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0 - 20} op={ease(f, 0, 10)} />
        <Tok x={100} y={440} text="1" color={GREY} r={31} s={pop(f, one)} op={ease(f, one, 6)} />
        {reds.map((a, i) => <Tok key={`r${i}`} x={190 + 70 * i} y={440} text="−" color={RED} r={31} s={pop(f, a)} op={ease(f, a, 6)} />)}
        {greens.map((a, i) => <Tok key={`g${i}`} x={410 + 70 * i} y={440} text="+" color={GREEN} r={31} s={pop(f, a)} op={ease(f, a, 6)} />)}
        <Tok x={100} y={540} text="−" color={RED} r={31} s={pop(f, more)} op={ease(f, more, 6)} />
      </Stage>
      <TexAt x={655} y={405} tex="=1" size={60} op={ease(f, eq1, 10)} color={C.muted} />
      <TexAt x={160} y={505} tex="1-1=0" size={60} op={ease(f, wf(scene, 1, 'more'), 10)} color={RED} />
      <EqSplit x={85} y={595} size={64} parts={[['5!', wf(scene, 1, 'five')], ['\\times8', wf(scene, 1, 'eight')], ['\\times4', wf(scene, 1, 'four')], ['=3{,}840', wf(scene, 2, 'three')]]} />
      <Lbl x={85} y={690} w={800} color={C.muted} style={fadeUp(f, wf(scene, 1, 'flips'))}>8 = 2×2×2 flips</Lbl>
      <Lbl x={85} y={750} w={300} color={C.muted} style={fadeUp(f, wf(scene, 1, 'choices'))}>4 choices:</Lbl>
      <div style={{ position: 'absolute', left: 410, top: 745, display: 'flex', gap: 12, opacity: ease(f, wf(scene, 1, 'choices'), 10) }}>
        {choices.map((c) => (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '2px 16px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {c.split('').map((ch, i) => <span key={i} style={{ color: CP[ch] }}>{ch}</span>)}
          </div>
        ))}
      </div>
      <Ledger f={f} rows={S1ROWS([0, L_NOW, L_NOW, wf(scene, 2, 'three'), NEVER])} />
    </>
  );
};

const Sol1Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items: Item[] = [{ k: 'c', c: 'A' }, { k: 'c', c: 'B' }, { k: 'c', c: 'C' }, { k: 'c', c: 'D' }];
  const cols = [
    { tex: '1', label: 'counted', color: C.ink, at: wf(scene, 0, 'once') },
    { tex: '-4', label: 'singles', color: RED, at: wf(scene, 0, 'minus') },
    { tex: '+6', label: 'pairs', color: GREEN, at: wf(scene, 0, 'plus') },
    { tex: '-4', label: 'triples', color: RED, at: wf(scene, 0, 'minus', 1) },
  ];
  const neg = wf(scene, 0, 'negative');
  const add = wf(scene, 1, 'add');
  const f4 = wf(scene, 1, 'four');
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0} op={ease(f, 0, 10)} />
        <Tok x={470} y={620} text="+1" color={GREEN} r={40} s={pop(f, add)} op={ease(f, add, 6)} />
      </Stage>
      {cols.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 70 + 200 * i, top: 405, width: 190, textAlign: 'center', opacity: ease(f, c.at, 8), transform: `translateY(${(1 - ease(f, c.at, 10)) * 14}px)` }}>
          <Tex tex={c.tex} size={64} color={c.color} />
          <div style={{ fontSize: 48, fontWeight: 800, color: c.color === C.ink ? C.muted : c.color }}>{c.label}</div>
        </div>
      ))}
      <TexAt x={85} y={560} tex="=-1" size={64} color={RED} op={ease(f, neg, 10)} />
      <TexAt x={540} y={560} tex="-1+1=0" size={64} color={GREEN} op={ease(f, add + 10, 10)} />
      <EqSplit x={85} y={660} size={64} parts={[['4!', f4], ['\\times16', wf(scene, 1, 'sixteen')], ['=384', wf(scene, 1, 'three')]]} />
      <Lbl x={85} y={765} w={800} color={C.muted} style={fadeUp(f, wf(scene, 1, 'flips'))}>16 = 2×2×2×2 flips</Lbl>
      <Ledger f={f} rows={S1ROWS([0, L_NOW, L_NOW, L_NOW, wf(scene, 1, 'three')])} />
    </>
  );
};

const END_ROWS: { sign: '' | '−' | '+'; tex: string; label: string; at: (s: Scene) => number }[] = [
  { sign: '', tex: '40{,}320', label: 'all', at: (s) => wf(s, 0, 'combine') },
  { sign: '−', tex: '40{,}320', label: 'singles', at: (s) => wf(s, 0, 'singles') },
  { sign: '+', tex: '17{,}280', label: 'pairs', at: (s) => wf(s, 0, 'pairs') },
  { sign: '−', tex: '3{,}840', label: 'triples', at: (s) => wf(s, 0, 'triples') },
  { sign: '+', tex: '384', label: 'all four', at: (s) => wf(s, 0, 'four') },
];
const Sol1End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cancel = wf(scene, 1, 'cancel');
  const leaves = wf(scene, 1, 'leaves');
  const done = lineEnd(scene, 2);
  const third = wf(scene, 3, 'third');
  const barX = 960;
  const barW = 840;
  const fill = ease(f, third, 24) * 0.343;
  return (
    <>
      {END_ROWS.map((r, i) => {
        const a = r.at(scene);
        const y = 130 + 80 * i;
        const col = r.sign === '−' ? RED : r.sign === '+' ? GREEN : C.ink;
        const struck = i < 2 ? ease(f, cancel, 10) : 0;
        const keep = i >= 2 ? pulse(f, leaves, 30) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, a, 10), opacity: ease(f, a, 10) * (1 - 0.55 * struck) }}>
            <div style={{ position: 'absolute', left: 85, top: y + 10, width: 260, fontSize: 48, fontWeight: 800, color: i === 0 ? C.muted : col }}>{r.label}</div>
            <div style={{ position: 'absolute', left: 340, top: y - 2, width: 60, textAlign: 'center', fontSize: 70, fontWeight: 900, color: col }}>{r.sign}</div>
            <div style={{ position: 'absolute', left: 410, top: y, width: 400, textAlign: 'right', background: keep > 0 ? `rgba(123,97,255,${0.12 * keep})` : 'transparent', borderRadius: 14 }}>
              <Tex tex={r.tex} size={64} color={col} />
            </div>
            {i < 2 && <div style={{ position: 'absolute', left: 585, top: y + 44, width: 235 * struck, height: 8, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 85, top: 545, width: 730, height: 6, borderRadius: 3, background: '#6b7280', opacity: ease(f, wf(scene, 2, 'so'), 10) }} />
      <TexAt x={410} y={560} tex="=13{,}824" size={64} op={ease(f, wf(scene, 2, 'thirteen'), 12)} style={{ width: 400, textAlign: 'right' }} />
      <ChoiceRow y={720} f={f} starts={[-99, -99, -99, -99, -99]} state={f >= done ? { 1: 'green' } : undefined} />
      <Answer x={1400} y={240} value="B" start={done} chime={CHIME} />
      <div style={{ opacity: ease(f, wf(scene, 3, 'about'), 12) }}>
        <Lbl x={barX} y={400} w={300} color={C.muted}>all orders</Lbl>
        <Lbl x={barX + barW / 2} y={400} w={200} align="center" color={C.muted}>half</Lbl>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <rect x={barX} y={470} width={barW} height={40} rx={20} fill="#e5e7eb" />
          <rect x={barX} y={470} width={Math.max(0.01, barW * fill)} height={40} rx={20} fill={C.violet} />
          <rect x={barX + barW / 2 - 4} y={450} width={8} height={80} rx={4} fill="#6b7280" />
        </svg>
      </div>
      <TexAt x={barX} y={545} tex="\text{about }\dfrac13" size={60} op={ease(f, third, 12)} color={C.violet} />
      <PillTag x={1560} y={580} center color={C.violet} op={ease(f, wf(scene, 3, 'fewer'), 12)}>fewer than half</PillTag>
    </>
  );
};

// ----- Solution 2 -----
const WORD = ['B', 'A', 'C', 'D', 'A', 'C', 'B', 'D'];
const WORD_P = ['B1', 'A1', 'C1', 'D1', 'A2', 'C2', 'B2', 'D2'];

// the 16 orders that match one word: bit k of n swaps couple k (first partner solid or ring)
const ORDER_GRID = Array.from({ length: 16 }, (_, n) => {
  const seen: Record<string, number> = {};
  return WORD.map((ch) => {
    const k = 'ABCD'.indexOf(ch);
    const nth = (seen[ch] = (seen[ch] ?? -1) + 1);
    const swapped = ((n >> k) & 1) === 1;
    return { ch, ring: (nth === 0) === swapped };
  });
});

const Sol2Letters: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const morph = ease(f, wf(scene, 0, 'one'), 24);
  const letters = sq(scene, 1, 'a b c d', 'letters');
  const sixteen = wf(scene, 3, 'each');
  const grid = ORDER_GRID;
  return (
    <>
      <Stage>
        {WORD_P.map((_, i) => <Spot key={i} x={P8(i)} y={LY0 + 38} rx={46} ry={11} op={1 - morph} />)}
        {WORD_P.map((id, i) => <Person key={`p${i}`} id={id} x={P8(i)} y={LY0} r={PR} op={1 - morph} />)}
        {WORD.map((ch, i) => <Tile key={`t${i}`} x={P8(i)} y={LY0} ch={ch} size={72} op={morph} halo={pulse(f, letters[Math.max(0, 'ABCD'.indexOf(ch))], 30) * (ch === 'A' || ch === 'B' || ch === 'C' || ch === 'D' ? 1 : 0)} />)}
        {grid.map((row, n) => {
          const gx = 932 + 230 * (n % 4);
          const gy = 400 + 70 * Math.floor(n / 4);
          const o = ease(f, sixteen + 3 * n, 8);
          return (
            <g key={n} opacity={o}>
              {row.map((p, i) => (
                <Person key={i} id={p.ch + (p.ring ? '2' : '1')} x={gx + 28 * i} y={gy} r={13} />
              ))}
            </g>
          );
        })}
      </Stage>
      <Lbl x={85} y={440} w={820} color={C.muted} style={fadeUp(f, wf(scene, 1, 'word'))}>a word: B A C D A C B D</Lbl>
      <EqSplit x={920} y={170} size={56} parts={[['\\dfrac{8!}{2\\cdot2\\cdot2\\cdot2}', wf(scene, 2, 'eight')], ['=2520\\text{ words}', wf(scene, 2, 'thousand')]]} />
      <EqSplit x={920} y={670} size={56} parts={[['2\\cdot2\\cdot2\\cdot2=16', wf(scene, 3, 'because')], ['\\text{orders per word}', wf(scene, 3, 'swap')]]} />
      <EqSplit x={920} y={755} size={56} parts={[['\\text{good orders}=\\text{good words}\\times16', wf(scene, 4, 'multiply')]]} />
    </>
  );
};

const Sol2Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glue = wf(scene, 0, 'together');
  const RY = (i: number) => 207 + 162 * i;
  const rows = [
    { g: '1 glued', gAt: wf(scene, 0, 'glue'), parts: [['\\dfrac{7!}{2\\cdot2\\cdot2}', wf(scene, 0, 'seven')], ['=630', wf(scene, 0, 'six')]] as Part[], n: '4', nAt: wf(scene, 2, 'four') },
    { g: '2 glued', gAt: wf(scene, 1, 'two'), parts: [['\\dfrac{6!}{2\\cdot2}', wf(scene, 1, 'two')], ['=180', wf(scene, 1, 'one hundred')]] as Part[], n: '6', nAt: wf(scene, 2, 'six times') },
    { g: '3 glued', gAt: wf(scene, 1, 'three'), parts: [['\\dfrac{5!}{2}', wf(scene, 1, 'three')], ['=60', wf(scene, 1, 'sixty')]] as Part[], n: '4', nAt: wf(scene, 3, 'four') },
    { g: '4 glued', gAt: wf(scene, 1, 'all'), parts: [['4!', wf(scene, 1, 'four')], ['=24', wf(scene, 1, 'twenty')]] as Part[], n: '1', nAt: wf(scene, 3, 'add') },
  ];
  const done = lineEnd(scene, 4);
  return (
    <>
      <Stage>
        <Tile x={1035} y={175} ch="A" size={70} op={ease(f, 0, 12) * (1 - ease(f, glue, 12))} />
        <Tile x={1115} y={175} ch="A" size={70} op={ease(f, 0, 12) * (1 - ease(f, glue, 12))} />
        <Tile x={1075} y={175} ch="AA" size={70} w={160} op={ease(f, glue, 12)} />
        {['B', 'B', 'C', 'C', 'D', 'D'].map((ch, i) => <Tile key={i} x={1225 + 90 * i} y={175} ch={ch} size={70} op={ease(f, 0, 12)} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 116, fontSize: 48, fontWeight: 800, color: C.muted, display: 'flex', whiteSpace: 'nowrap', opacity: ease(f, rows[0].gAt, 10) }}>
        <div style={{ width: 240 }}>glued</div>
        <div style={{ width: 435 }}>words per choice</div>
        <div style={{ width: 200 }}>choices</div>
      </div>
      {rows.map((r, i) => (
        <React.Fragment key={i}>
          <div style={{ position: 'absolute', left: 60, top: RY(i) + 40, fontSize: 48, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap', opacity: ease(f, r.gAt, 10) }}>{r.g}</div>
          <EqSplit x={300} y={RY(i) + (i === 3 ? 30 : 0)} parts={r.parts} size={56} />
          <TexAt x={760} y={RY(i) + 28} tex={`\\times${r.n}`} size={56} op={ease(f, r.nAt, 10)} />
        </React.Fragment>
      ))}
      <EqSplit x={960} y={240} size={56} parts={[['2520', wf(scene, 2, 'subtract')], ['-4\\times630', wf(scene, 2, 'four')], ['+6\\times180', wf(scene, 2, 'add')]]} />
      <EqSplit x={960} y={330} size={56} parts={[['-4\\times60', wf(scene, 3, 'subtract')], ['+24', wf(scene, 3, 'add')]]} />
      <EqSplit x={960} y={420} size={56} parts={[['=864\\text{ good words}', wf(scene, 3, 'eight')]]} />
      <Box x={960} y={530} w={700} h={120} border={f >= done ? GREEN : 'transparent'} op={ease(f, wf(scene, 4, 'times'), 12)} style={{ display: 'flex', alignItems: 'center', paddingLeft: 36 }}>
        <EqSplit x={30} y={10} size={64} parts={[['864\\times16', wf(scene, 4, 'times')], ['=13{,}824', wf(scene, 4, 'thirteen')]]} />
      </Box>
      <Box x={960} y={680} w={900} h={140} border={C.violet} op={ease(f, wf(scene, 5, 'pick'), 12)} style={{ padding: '10px 28px', display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: C.violet, lineHeight: 1.2 }}>
        smaller numbers, flips at the end
      </Box>
      <Stage>
        <TickMark x={1735} y={590} r={32} s={pop(f, done)} op={ease(f, done, 4)} />
      </Stage>
      <Chime at={done} />
    </>
  );
};

// ----- Traps -----
const TrapCard: React.FC<{ op: number; title: string; children?: React.ReactNode }> = ({ op, title, children }) => (
  <Box x={100} y={120} w={1720} h={550} border={RED} op={op}>
    <div style={{ position: 'absolute', left: 36, top: 18, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{title}</div>
    {children}
  </Box>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 0, 'choice'), wf(scene, 1, 'choice'), wf(scene, 3, 'choice'), wf(scene, 4, 'choice')];
  const ends = [starts[1], starts[2], starts[3], NEVER];
  const vis = (k: number) => ease(f, starts[k], 10) * (1 - ease(f, ends[k] - 4, 8));
  const bad = ['A1', 'A2', 'B1', 'C1', 'D1', 'B2', 'D2', 'C2'];
  const t3 = [{ c: 'A' }, { id: 'D1' }, { c: 'B' }, { id: 'D2' }, { c: 'C' }];
  const stateOf = (): Record<number, 'red' | 'green'> => {
    const k = f >= starts[3] ? 3 : f >= starts[2] ? 2 : f >= starts[1] ? 1 : 0;
    return { [[4, 2, 0, 3][k]]: 'red' };
  };
  const c2 = wf(scene, 2, 'but');
  return (
    <>
      {/* E */}
      <TrapCard op={vis(0)} title="Choice E: rule ignored">
        <TexAt x={36} y={120} tex="8!=40{,}320" size={72} op={ease(f, wf(scene, 0, 'forty'), 10)} />
        <Lbl x={36} y={240} w={800} color={C.muted} style={fadeUp(f, wf(scene, 0, 'counts'))}>counts every order</Lbl>
        <Lbl x={860} y={310} w={800} color={RED} style={fadeUp(f, wf(scene, 0, 'forgets'))}>even a couple together!</Lbl>
      </TrapCard>
      {/* C (and its second step) */}
      <TrapCard op={vis(1)} title="Choice C: stopped after the pairs">
        <TexAt x={36} y={110} tex="40{,}320-40{,}320+17{,}280=17{,}280" size={64} op={ease(f, wf(scene, 1, 'seventeen'), 10)} />
        <div style={{ opacity: ease(f, c2, 10) }}>
          <TexAt x={790} y={258} tex="1-3+3=1" size={64} color={RED} op={ease(f, wf(scene, 2, 'counts'), 10)} />
          <Lbl x={36} y={380} w={1000} color={RED} style={fadeUp(f, wf(scene, 2, 'counts'))}>still counted as good</Lbl>
        </div>
      </TrapCard>
      <Stage>
        <g opacity={vis(0) * ease(f, wf(scene, 0, 'counts'), 10)}>
          {SEAT_PLAN.map((id, i) => <Person key={i} id={id} x={960 + 100 * i} y={330} r={34} />)}
          <Bracket x1={960 - 38} x2={1060 + 38} y={330 + 50} />
        </g>
        <g opacity={vis(1) * ease(f, c2, 10)} transform="translate(110 0)">
          <ItemsRow items={[{ k: 'c', c: 'A' }, { k: 'p', id: 'D1' }, { k: 'c', c: 'B' }, { k: 'p', id: 'D2' }, { k: 'c', c: 'C' }]} y={430} />
        </g>
      </Stage>
      {/* A */}
      <TrapCard op={vis(2)} title="Choice A: last step skipped">
        <TexAt x={36} y={120} tex="17{,}280-3{,}840=13{,}440" size={64} op={ease(f, wf(scene, 3, 'thirteen'), 10)} />
        <div style={{ position: 'absolute', left: 36, top: 270, opacity: ease(f, wf(scene, 3, 'last'), 10), display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ background: '#f3f4f6', borderRadius: 18, padding: '2px 26px', border: `4px dashed ${GREY}` }}>
            <Tex tex="+\,384" size={64} color={GREY} />
          </div>
          <span style={{ fontSize: 48, fontWeight: 800, color: RED }}>left out</span>
        </div>
      </TrapCard>
      {/* D */}
      <TrapCard op={vis(3)} title="Choice D: not a multiple of 16">
        <div style={{ position: 'absolute', left: 36, top: 130, opacity: ease(f, wf(scene, 4, 'groups'), 10) }}>
          <svg width={8 * 76} height={80} viewBox={`0 0 ${8 * 76} 80`}>
            {WORD.map((ch, i) => <Tile key={i} x={38 + 76 * i} y={40} ch={ch} size={66} />)}
          </svg>
        </div>
        <div style={{ position: 'absolute', left: 660, top: 128, fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, wf(scene, 4, 'groups'), 10) }}>→</div>
        <svg viewBox="0 0 1720 560" style={{ position: 'absolute', left: -5, top: -5, width: 1720, height: 560, overflow: 'visible' }}>
          {ORDER_GRID.map((row, n) => {
            const gx = 760 + 230 * (n % 4);
            const gy = 160 + 50 * Math.floor(n / 4);
            return <g key={n} opacity={ease(f, wf(scene, 4, 'groups') + 2 * n, 8)}>{row.map((p, i) => <Person key={i} id={p.ch + (p.ring ? '2' : '1')} x={gx + 26 * i} y={gy} r={11} />)}</g>;
          })}
        </svg>
        <Lbl x={36} y={235} w={600} color={C.violet} style={fadeUp(f, wf(scene, 4, 'sixteen'))}>16 orders per word</Lbl>
        <EqSplit x={36} y={330} size={64} parts={[['24{,}024\\div16', wf(scene, 5, 'divide')], ['=1501.5', wf(scene, 5, 'and')]]} lastColor={RED} />
        <Lbl x={36} y={440} w={1200} color={RED} style={fadeUp(f, wf(scene, 5, 'whole'))}>not a whole number of words</Lbl>
      </TrapCard>
      <ChoiceRow y={712} f={f} starts={[-99, -99, -99, -99, -99]} state={stateOf()} />
    </>
  );
};

// ----- Variant -----
const VX = (i: number) => 420 + 180 * i;
const SEAT_V = ['A1', 'B1', 'F1', 'C1', 'A2', 'B2', 'C2'];
const VCard: React.FC<{ f: number; marks?: [number, number]; still?: boolean }> = ({ f, marks = [NEVER, NEVER], still }) => (
  <CardBox f={f} still={still}>
    Your turn: <b>three couples and one friend</b> stand in a row of 7 places. <Mark on={marks[0]}>No couple stands together.</Mark> <Mark on={marks[1]}>How many orders</Mark> are possible?
  </CardBox>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drops = SEAT_V.map((_, k) => at(scene, 0, 0.3 + 0.08 * k));
  return (
    <>
      <VCard f={f} marks={[wf(scene, 1, 'no'), wf(scene, 1, 'how')]} />
      <Stage>
        {SEAT_V.map((_, i) => <Spot key={i} x={VX(i)} y={560} op={ease(f, 8, 10)} />)}
        {SEAT_V.map((id, i) => <Person key={id} id={id} x={VX(i)} y={498 - 140 * (1 - ease(f, drops[i], 14))} op={ease(f, drops[i], 8)} />)}
      </Stage>
      <Lbl x={960} y={620} w={1500} align="center" color={C.muted}>solid = husband, ring = wife, F = friend</Lbl>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Pause scene={scene}>
      <VCard f={f} still />
      <Stage>
        {SEAT_V.map((_, i) => <Spot key={i} x={VX(i)} y={560} />)}
        {SEAT_V.map((id, i) => <Person key={id} id={id} x={VX(i)} y={498} />)}
      </Stage>
      <Lbl x={960} y={620} w={1500} align="center" color={C.muted}>solid = husband, ring = wife, F = friend</Lbl>
    </Pause>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 1, 'glue');
  const c2 = wf(scene, 2, 'glue');
  const c3 = wf(scene, 3, 'glue');
  const done = lineEnd(scene, 4);
  const p = (id: string): Item => ({ k: 'p', id });
  const items: Item[] =
    f < c1 ? [p('A1'), p('B1'), p('F1'), p('C1'), p('A2'), p('B2'), p('C2')]
    : f < c2 ? [{ k: 'c', c: 'A' }, p('B1'), p('F1'), p('C1'), p('B2'), p('C2')]
    : f < c3 ? [{ k: 'c', c: 'A' }, { k: 'c', c: 'B' }, p('F1'), p('C1'), p('C2')]
    : [{ k: 'c', c: 'A' }, { k: 'c', c: 'B' }, { k: 'c', c: 'C' }, p('F1')];
  const fIdx = items.findIndex((it) => it.k === 'p' && it.id === 'F1');
  const rows: LRow[] = [
    { sign: '', parts: [['7!', wf(scene, 0, 'seven')], ['=5040', wf(scene, 0, 'five')]] },
    { sign: '−', parts: [['6!\\times2\\times3', wf(scene, 1, 'six')], ['=4320', wf(scene, 1, 'subtract')]] },
    { sign: '+', parts: [['5!\\times4\\times3', wf(scene, 2, 'five')], ['=1440', wf(scene, 2, 'then')]] },
    { sign: '−', parts: [['4!\\times8', wf(scene, 3, 'four')], ['=192', wf(scene, 3, 'subtract')]] },
  ];
  const fin = wf(scene, 4, 'that');
  return (
    <>
      <Stage>
        <ItemsRow items={items} y={LY0} slots halo={(i) => (i === fIdx ? pulse(f, wf(scene, 0, 'friend'), 40) : 0)} />
        {f >= c2 - 2 && f < c3 && ['AB', 'AC', 'BC'].map((pr, i) => {
          const x = 130 + 150 * i;
          const o = ease(f, wf(scene, 2, 'choices') + 6 * i, 10);
          return (
            <g key={pr} opacity={o}>
              <rect x={x - 62} y={540} width={124} height={64} rx={32} fill="#fff" stroke={GREY} strokeWidth={4} />
              <circle cx={x - 24} cy={572} r={18} fill={CP[pr[0]]} />
              <circle cx={x + 24} cy={572} r={18} fill={CP[pr[1]]} />
            </g>
          );
        })}
        <TickMark x={1700} y={795} r={32} s={pop(f, done)} op={ease(f, done, 4)} />
      </Stage>
      {f >= wf(scene, 0, 'friend') && f < c1 && <Lbl x={SL(2) - 150} y={LY0 + 60} w={300} align="center" color={C.muted}>never glued</Lbl>}
      <Ledger f={f} rows={rows} />
      <div style={{ opacity: ease(f, fin, 12) }}>
        <Box x={400} y={745} w={1240} h={100} border={f >= done ? GREEN : 'transparent'} />
        <EqSplit x={440} y={749} size={64} parts={[['5040-4320+1440-192', fin], ['=1968', wf(scene, 4, 'one')]]} />
      </div>
      <Chime at={done} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'first');
  const a1 = wf(scene, 1, 'then');
  const sg = [
    { s: '−', w: 'singles', c: RED, at: wf(scene, 1, 'singles') },
    { s: '+', w: 'pairs', c: GREEN, at: wf(scene, 1, 'pairs') },
    { s: '−', w: 'triples', c: RED, at: wf(scene, 1, 'triples') },
    { s: '+', w: '…', c: GREEN, at: wf(scene, 1, 'all') },
  ];
  return (
    <>
      <Box x={200} y={170} w={1520} h={290} op={ease(f, a0, 12)} style={{ display: 'flex', alignItems: 'center', gap: 50, padding: '0 50px', transform: `translateY(${(1 - ease(f, a0, 12)) * 24}px)` }}>
        <svg width={220} height={110} viewBox="0 0 220 110">
          <rect x={6} y={10} width={208} height={90} rx={45} fill={CP.A + '40'} stroke={CP.A} strokeWidth={7} />
          <circle cx={62} cy={55} r={34} fill={CP.A} />
          <circle cx={158} cy={55} r={30} fill="#fff" stroke={CP.A} strokeWidth={7} />
          <text x={62} y={55} textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight={900} fontSize={36}>A</text>
          <text x={158} y={55} textAnchor="middle" dominantBaseline="central" fill={CP.A} fontWeight={900} fontSize={36}>A</text>
        </svg>
        <div>
          <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginBottom: 6 }}>Keep them apart?</div>
          <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.2 }}>Glue them, count the bad orders.</div>
        </div>
      </Box>
      <Box x={200} y={500} w={1520} h={250} op={ease(f, a1, 12)} style={{ transform: `translateY(${(1 - ease(f, a1, 12)) * 24}px)`, padding: '24px 50px' }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginBottom: 10 }}>Then fix the overlaps:</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          {sg.map((g, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, ...fadeUp(f, g.at, 10) }}>
              <span style={{ fontSize: 84, fontWeight: 900, color: g.c, lineHeight: 1 }}>{g.s}</span>
              <span style={{ fontSize: 52, fontWeight: 900 }}>{g.w}</span>
            </div>
          ))}
          <span style={{ fontSize: 52, fontWeight: 800, color: C.muted, ...fadeUp(f, wf(scene, 1, 'end'), 10) }}>to the end</span>
        </div>
      </Box>
      <SignOff start={wf(scene, 2, 'see')} text="See you at the next one!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a row of people, an arc joining each couple, no answer.
const TH_SEAT = ['A1', 'B1', 'C1', 'A2', 'D1', 'B2', 'D2', 'C2'];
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
    <ThumbFrame chip="AMC 10 Practice" lines={['Keep Partners', <span key="n" style={{ color: C.red }}>Apart</span>]}>
      <svg viewBox="0 0 660 560" style={{ width: '100%', height: '100%' }}>
        {arcs.map((a) => (
          <path key={a.c} d={`M${x(a.a)} ${y - r - 4} Q${(x(a.a) + x(a.b)) / 2} ${y - r - 4 - 2 * a.peak} ${x(a.b)} ${y - r - 4}`} fill="none" stroke={CP[a.c]} strokeWidth={12} strokeLinecap="round" />
        ))}
        {TH_SEAT.map((_, i) => <ellipse key={`c${i}`} cx={x(i)} cy={y + 52} rx={38} ry={11} fill="#e5e7eb" />)}
        {TH_SEAT.map((id, i) => <Person key={i} id={id} x={x(i)} y={y} r={r} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
