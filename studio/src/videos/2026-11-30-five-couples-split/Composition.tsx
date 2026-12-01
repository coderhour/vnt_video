import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-five-couples-split';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const COL = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6', '#ec4899', '#64748b'];
const RED = C.red;
const GREEN = C.green;
const GREY = '#9ca3af';
const NOMARK = 1e6;
const CH = ['420', '540', '544', '545', '570'];
const NAMES: Record<number, string> = { 0: 'Mia', 1: 'Max', 2: 'Zoe', 3: 'Sam' };

// ---------- people ----------
// id = 2 * couple + (0 wife | 1 husband)
const Wf = (c: number) => 2 * c;
const Hf = (c: number) => 2 * c + 1;
type PosFn = (id: number) => Pt;
const mkPos = (x0: number, dx: number, yW: number, yH: number): PosFn => (id) => [x0 + dx * Math.floor(id / 2), id % 2 === 0 ? yW : yH];
const FULL = mkPos(560, 200, 330, 470); // r 44, pitch 200
const SOL = mkPos(140, 140, 300, 440); // r 36, pitch 140
const VAR = mkPos(460, 200, 330, 470);

const ramp = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : Math.min(1, Math.max(0, (f - a) / (b - a))));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- SVG pieces ----------
const linkD = (a: Pt, b: Pt, peak: number) => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  return `M${a[0]} ${a[1]} Q${mx} ${my + 2 * peak} ${b[0]} ${b[1]}`;
};

/** A pairing link between two people. Wife-wife links bow above the rows, husband-husband below, so none passes through a chip. */
const Link: React.FC<{ a: number; b: number; pos: PosFn; r: number; pitch: number; color?: string; w?: number; draw?: number; op?: number; dash?: string }> = ({
  a, b, pos, r, pitch, color = GREY, w = 8, draw = 1, op = 1, dash,
}) => {
  if (draw <= 0 || op <= 0) return null;
  const pa = pos(a);
  const pb = pos(b);
  let peak = 0;
  if (pa[1] === pb[1]) {
    const span = Math.max(1, Math.round(Math.abs(pa[0] - pb[0]) / pitch));
    peak = (24 + (span - 1) * (r + 26)) * (a % 2 === 0 ? -1 : 1);
  }
  return <path d={linkD(pa, pb, peak)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} pathLength={1} strokeDasharray={dash ?? `${draw} 1.01`} />;
};

const Chip: React.FC<{ p: Pt; c: number; role: 'W' | 'H'; r: number; name?: string; halo?: number; op?: number }> = ({ p, c, role, r, name, halo = 0, op = 1 }) => (
  <g opacity={op}>
    {halo > 0 && <circle cx={p[0]} cy={p[1]} r={r + r * 0.2} fill="rgba(51,51,51,0.2)" stroke="#333" strokeWidth={3} opacity={halo} />}
    {role === 'W' ? <circle cx={p[0]} cy={p[1]} r={r} fill={COL[c]} /> : <circle cx={p[0]} cy={p[1]} r={r - r * 0.07} fill="#fff" stroke={COL[c]} strokeWidth={r * 0.14} />}
    {name && (
      <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={r * 0.62} fontWeight={900} fill={role === 'W' ? '#fff' : '#333'}>
        {name}
      </text>
    )}
  </g>
);

const Bond: React.FC<{ pos: PosFn; c: number; r: number; op?: number; crack?: number; color?: string; dashed?: boolean }> = ({ pos, c, r, op = 1, crack = 0, color, dashed }) => {
  const [x, y1] = pos(Wf(c));
  const y2 = pos(Hf(c))[1];
  const top = y1 + r - 2;
  const bot = y2 - r + 2;
  const w = r * 0.3;
  const col = color ?? COL[c];
  if (dashed) {
    return (
      <g opacity={op}>
        <line x1={x} y1={top} x2={x} y2={bot} stroke={col} strokeWidth={w} strokeDasharray="10 8" />
      </g>
    );
  }
  const mid = (top + bot) / 2;
  const gap = crack * 9;
  return (
    <g opacity={op * (1 - crack * 0.45)}>
      <rect x={x - w / 2 - crack * 4} y={top} width={w} height={Math.max(0, mid - gap - top)} fill={col} rx={3} />
      <rect x={x - w / 2 + crack * 4} y={mid + gap} width={w} height={Math.max(0, bot - mid - gap)} fill={col} rx={3} />
    </g>
  );
};

const Lock: React.FC<{ x: number; y: number; color: string; s?: number; op?: number }> = ({ x, y, color, s = 1, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <circle r={20} fill="#fff" stroke={color} strokeWidth={3} />
    <path d="M-6 -3 V-8 a6 6 0 0 1 12 0 V-3" fill="none" stroke="#333" strokeWidth={3.2} strokeLinecap="round" />
    <rect x={-9} y={-3} width={18} height={13} rx={3} fill="#333" />
  </g>
);

/** A couple locked together: a curve in the couple colour with a lock on it. */
const Locked: React.FC<{ pos: PosFn; c: number; draw?: number; op?: number; s?: number }> = ({ pos, c, draw = 1, op = 1, s = 1 }) => {
  if (draw <= 0 || op <= 0) return null;
  const a = pos(Wf(c));
  const b = pos(Hf(c));
  const d = `M${a[0]} ${a[1]} Q${a[0] + 62} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`;
  return (
    <g opacity={op}>
      <path d={d} fill="none" stroke={COL[c]} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1.01`} />
      {draw > 0.9 && <Lock x={a[0] + 31} y={(a[1] + b[1]) / 2} color={COL[c]} s={s} />}
    </g>
  );
};

const XMark: React.FC<{ x: number; y: number; s?: number; op?: number; color?: string }> = ({ x, y, s = 1, op = 1, color = RED }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <circle r={26} fill="#fff" />
    <path d="M-15 -15 L15 15 M15 -15 L-15 15" stroke={color} strokeWidth={9} strokeLinecap="round" />
  </g>
);

type PartyProps = {
  pos: PosFn;
  r: number;
  n?: number;
  names?: boolean;
  op?: number;
  crack?: (c: number) => number;
  bondOp?: (c: number) => number;
  halo?: (id: number) => number;
  chipOp?: (id: number) => number;
  links?: React.ReactNode;
  over?: React.ReactNode;
  nameIds?: number[];
  labelSize?: number;
};
const Party: React.FC<PartyProps> = ({ pos, r, n = 5, names, op = 1, crack, bondOp, halo, chipOp, links, over, nameIds = [0, 1, 2, 3], labelSize = 38 }) => (
  <g opacity={op}>
    {Array.from({ length: n }, (_, c) => <Bond key={c} pos={pos} c={c} r={r} crack={crack?.(c) ?? 0} op={bondOp?.(c) ?? 1} />)}
    {links}
    {Array.from({ length: n * 2 }, (_, id) => (
      <Chip key={id} p={pos(id)} c={Math.floor(id / 2)} role={id % 2 === 0 ? 'W' : 'H'} r={r} halo={halo?.(id) ?? 0} op={chipOp?.(id) ?? 1} />
    ))}
    {names && nameIds.map((id) => {
      const p = pos(id);
      return (
        <text key={`n${id}`} x={p[0]} y={id % 2 === 0 ? p[1] - r - 14 : p[1] + r + 36} textAnchor="middle" fontSize={labelSize} fontWeight={900} fill={COL[Math.floor(id / 2)]}>
          {NAMES[id]}
        </text>
      );
    })}
    {over}
  </g>
);

const Tag: React.FC<{ x: number; y: number; text: string; color: string; s?: number; size?: number }> = ({ x, y, text, color, s = 1, size = 40 }) => {
  if (s <= 0) return null;
  const w = text.length * size * 0.62 + 36;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-size * 0.75} width={w} height={size * 1.5} rx={size * 0.75} fill={color} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill="#fff">{text}</text>
    </g>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; color?: string; op?: number; dash?: boolean; label?: string; labelSize?: number }> = ({ x, y, w, h, color = '#6b7280', op = 1, dash = true, label, labelSize = 44 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={22} fill="none" stroke={color} strokeWidth={5} strokeDasharray={dash ? '14 10' : undefined} />
      {label && <text x={x + w / 2} y={y + h + labelSize * 0.95} textAnchor="middle" fontSize={labelSize} fontWeight={900} fill={color}>{label}</text>}
    </g>
  );

const Dot: React.FC<{ x: number; y: number; id: number; r?: number }> = ({ x, y, id, r = 13 }) =>
  id % 2 === 0 ? <circle cx={x} cy={y} r={r} fill={COL[Math.floor(id / 2)]} /> : <circle cx={x} cy={y} r={r - 2} fill="#fff" stroke={COL[Math.floor(id / 2)]} strokeWidth={5} />;

/** Two person-dots joined: one pair of a pairing. */
const Capsule: React.FC<{ x: number; y: number; a: number; b: number; op?: number; color?: string }> = ({ x, y, a, b, op = 1, color = GREY }) => (
  <g opacity={op}>
    <rect x={x - 46} y={y - 24} width={92} height={48} rx={24} fill="#fff" stroke={color} strokeWidth={4} />
    <Dot x={x - 20} y={y} id={a} />
    <Dot x={x + 20} y={y} id={b} />
  </g>
);

// ---------- HTML pieces ----------
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; op?: number; center?: boolean; style?: React.CSSProperties }> = ({ x, y, tex, size = 52, color = C.ink, op = 1, center, style }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', opacity: op, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; text: string; color: string; op?: number; size?: number }> = ({ x, y, text, color, op = 1, size = 40 }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: op }}>
      {text}
    </div>
  );

// ---------- the question card + choices (question, asked, try1) ----------
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; pulses?: number[]; f: number; state?: Record<number, 'red' | 'green'> }> = ({ x, y, starts, pulses, f, state }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
    {CH.map((c, i) => {
      const pu = pulses ? Math.sin(Math.PI * ramp(f, pulses[i], pulses[i] + 16)) : 0;
      const st = state?.[i];
      return (
        <div
          key={c}
          style={{
            ...fadeUp(f, starts[i], 10),
            width: 176,
            background: st === 'red' ? 'rgba(239,67,67,0.12)' : st === 'green' ? 'rgba(33,196,93,0.18)' : C.card,
            border: `4px solid ${st === 'red' ? RED : st === 'green' ? GREEN : 'transparent'}`,
            borderRadius: 18,
            padding: '12px 0',
            fontSize: 48,
            fontWeight: 800,
            textAlign: 'center',
            boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
            transform: `${fadeUp(f, starts[i], 10).transform ?? ''} scale(${1 + pu * 0.14})`,
          }}
        >
          <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);

const QCard: React.FC<{ f: number; marks: number[] }> = ({ f, marks }) => (
  <div style={{ position: 'absolute', left: 860, top: 130, width: 1010, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
    <Mark on={marks[0]}>Five married couples</Mark> are at a party. The ten people are <Mark on={marks[1]}>split into 5 pairs</Mark>, with each person in{' '}
    <Mark on={marks[2]}>exactly one pair</Mark>. In how many ways can this be done so that <Mark on={marks[3]}>no pair is a married couple</Mark>?
  </div>
);

/** The small party shown beside the card (question / asked). */
const SmallParty: React.FC<{ op?: number; extra?: React.ReactNode }> = ({ op = 1, extra }) => (
  <g transform="translate(430 400) scale(0.7) translate(-960 -400)">
    <Party pos={FULL} r={44} op={op} />
    {extra}
  </g>
);

// ---------- scenes ----------
const INTRO_PAIRS: [number, number][] = [[Wf(0), Hf(1)], [Wf(1), Wf(3)], [Hf(0), Wf(2)], [Hf(2), Wf(4)], [Hf(3), Hf(4)]];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rand = mulberry32(11);
  const order = INTRO_PAIRS.map((p, i) => ({ p, k: rand() + i * 0.01 })).sort((a, b) => a.k - b.k);
  const crackAt = at(scene, 0, 0.6);
  return (
    <>
      <Text x={960} y={110} w={1500} size={72} weight={900} align="center" style={fadeUp(f, 0)}>
        Pair up 5 couples at random
      </Text>
      <Stage>
        <Party
          pos={FULL}
          r={44}
          crack={(c) => ramp(f, crackAt + c * 6, crackAt + c * 6 + 14)}
          links={order.map(({ p }, i) => <Link key={i} a={p[0]} b={p[1]} pos={FULL} r={44} pitch={200} draw={ramp(f, 14 + i * 22, 30 + i * 22)} />)}
        />
      </Stage>
      <Badge x={960} y={640} text="every couple split?" color={RED} op={ease(f, crackAt + 30, 12)} size={56} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [at(scene, 1, 0.1), at(scene, 1, 0.55), at(scene, 2, 0.05), at(scene, 2, 0.5)];
  const pulses = [0.02, 0.2, 0.4, 0.62, 0.82].map((t) => at(scene, 3, t));
  return (
    <>
      <Stage><SmallParty /></Stage>
      <QCard f={f} marks={marks} />
      <ChoiceRow x={860} y={560} starts={[0, 1, 2, 3, 4].map((i) => 8 + i * 4)} pulses={pulses} f={f} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0.1);
  const pairs = INTRO_PAIRS;
  const rev = [...pairs].reverse();
  return (
    <>
      <Stage>
        <SmallParty
          extra={
            <g opacity={ease(f, l2, 10)}>
              <path d="M560 330 Q675 400 560 470" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
              <XMark x={617} y={400} s={1.5 * pop(f, l2 + 4)} />
            </g>
          }
        />
        {pairs.map((p, i) => <Capsule key={`a${i}`} x={950 + i * 112} y={380} a={p[0]} b={p[1]} op={ease(f, at(scene, 0, 0.45) + i * 4, 8)} />)}
        {rev.map((p, i) => <Capsule key={`b${i}`} x={950 + i * 112} y={540} a={p[0]} b={p[1]} op={ease(f, at(scene, 0, 0.62) + i * 4, 8)} />)}
      </Stage>
      <TexAt x={880} y={140} tex="10 \text{ people} \to 5 \text{ pairs}" size={64} op={ease(f, at(scene, 0, 0.1), 12)} />
      <Text x={880} y={236} w={1000} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.3))}>
        the order of the pairs doesn't matter
      </Text>
      <TexAt x={880} y={423} tex="=" size={76} op={ease(f, at(scene, 0, 0.55), 10)} />
      <div style={{ position: 'absolute', left: 860, top: 620, width: 1000, background: C.card, border: `5px solid ${RED}`, borderRadius: 26, padding: '16px 30px', fontSize: 46, fontWeight: 900, color: RED, ...fadeUp(f, l2 + 8) }}>
        no one with their own spouse
      </div>
    </>
  );
};

const makePause = (prompt: React.ReactNode, extra?: React.ReactNode): SceneComponent => ({ scene }) => {
  return (
    <>
      {prompt}
      <Countdown scene={scene} seconds={5} x={430} y={560} tick={TICK} />
      {extra}
    </>
  );
};

const Try1: SceneComponent = (props) => {
  const f = useCurrentFrame();
  return makePause(
    <>
      <QCard f={f} marks={[NOMARK, NOMARK, NOMARK, NOMARK]} />
      <ChoiceRow x={860} y={560} starts={[0, 0, 0, 0, 0]} f={f} />
    </>,
  )(props);
};

// ----- Solution 1 -----
const ROW = (k: number): Pt => [120 + 75 * k, 360];
const TRAY = (p: number, side: number): Pt => [120 + 150 * p + 75 * side, 510];
const STEPS: { pair: [number, number]; pointer: number }[] = [
  { pointer: 0, pair: [0, 4] },
  { pointer: 1, pair: [1, 7] },
  { pointer: 2, pair: [2, 9] },
  { pointer: 3, pair: [3, 6] },
  { pointer: 5, pair: [5, 8] },
];

const RefTable: React.FC<{ f: number; starts: number[] }> = ({ f, starts }) => {
  const rows = [['8 people', '7·5·3·1 = 105'], ['6 people', '5·3·1 = 15'], ['4 people', '3·1 = 3'], ['2 people', '1']];
  return (
    <div style={{ position: 'absolute', left: 80, top: 735, display: 'grid', gridTemplateColumns: '560px 480px', gap: '0 0', lineHeight: 1.15, fontSize: 48, fontWeight: 800 }}>
      {rows.map(([a, b], i) => (
        <div key={a} style={{ ...fadeUp(f, starts[i], 10), whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted }}>{a}: </span>
          <span>{b}</span>
        </div>
      ))}
    </div>
  );
};
const REF_NOW = [0, 0, 0, 0];

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  // where each of the 10 chips is (row, or dropped into the tray once paired)
  const place = (k: number): Pt => {
    for (let s = 0; s < STEPS.length; s++) {
      const idx = STEPS[s].pair.indexOf(k);
      if (idx >= 0) {
        const when = [t(2, 0.05), t(3, 0.04), t(3, 0.3), t(3, 0.46), t(3, 0.56)][s];
        const p = ramp(f, when, when + 14);
        const a = ROW(k);
        const b = TRAY(s, idx);
        return [lerp(a[0], b[0], p), lerp(a[1], b[1], ease(f, when, 14))];
      }
    }
    return ROW(k);
  };
  const pairedAt = (k: number) => {
    for (let s = 0; s < STEPS.length; s++) if (STEPS[s].pair.includes(k)) return [t(2, 0.05), t(3, 0.04), t(3, 0.3), t(3, 0.46), t(3, 0.56)][s];
    return Infinity;
  };
  // glow schedule: [chip, on, off]
  const glows: [number, number, number][] = [];
  const glowSeq = (chips: number[], from: number, to: number, off: number) => chips.forEach((k, i) => glows.push([k, lerp(from, to, chips.length > 1 ? i / (chips.length - 1) : 0), off]));
  glowSeq([1, 2, 3, 4, 5, 6, 7, 8, 9], t(1, 0.22), t(1, 0.66), t(2, 0.04));
  glowSeq([2, 3, 5, 6, 8, 9, 7], t(2, 0.3), t(2, 0.68), t(3, 0.04));
  glowSeq([3, 5, 6, 8, 9], t(3, 0.1), t(3, 0.2), t(3, 0.3));
  glowSeq([5, 6, 8], t(3, 0.33), t(3, 0.4), t(3, 0.46));
  glowSeq([8], t(3, 0.5), t(3, 0.5), t(3, 0.56));
  // the chips with glow 7 after step 2: unpaired are 2,3,5,6,7,8,9 (1 holds the pointer)
  const ptrAt = [t(1, 0.2), t(2, 0.2), t(3, 0.1), t(3, 0.33), t(3, 0.5)];
  const ptrOff = [t(2, 0.05), t(3, 0.04), t(3, 0.3), t(3, 0.46), t(3, 0.56)];
  const ptr = STEPS.findIndex((_, s) => f >= ptrAt[s] && f < ptrOff[s]);
  const counters: [string, number, number][] = [['9', t(1, 0.72), t(2, 0.05)], ['7', t(2, 0.72), t(3, 0.04)], ['5', t(3, 0.2), t(3, 0.3)], ['3', t(3, 0.4), t(3, 0.46)], ['1', t(3, 0.52), t(3, 0.62)]];
  const counter = counters.find(([, a, b]) => f >= a && f < b);
  return (
    <>
      <Text x={100} y={175} w={800} size={48} weight={900} style={fadeUp(f, at(scene, 0, 0.4))}>All pairings (no rule)</Text>
      <Stage>
        {STEPS.map((s, i) => {
          const p = ramp(f, t(2, 0.05) + 0, 1);
          void p;
          const when = [t(2, 0.05), t(3, 0.04), t(3, 0.3), t(3, 0.46), t(3, 0.56)][i];
          const [a, b] = s.pair;
          return <line key={i} x1={TRAY(i, 0)[0]} y1={TRAY(i, 0)[1]} x2={TRAY(i, 1)[0]} y2={TRAY(i, 1)[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" opacity={ramp(f, when + 10, when + 18)} data-k={a + b} />;
        })}
        {Array.from({ length: 10 }, (_, k) => {
          const g = glows.filter(([c]) => c === k).reduce((m, [, on, off]) => Math.max(m, ramp(f, on, on + 6) * (1 - ramp(f, off, off + 6))), 0);
          return <Chip key={k} p={place(k)} c={Math.floor(k / 2)} role={k % 2 === 0 ? 'W' : 'H'} r={30} halo={g} op={ease(f, 4 + k * 2, 8)} />;
        })}
        {ptr >= 0 && <polygon points={`${ROW(STEPS[ptr].pointer)[0] - 18},${ROW(STEPS[ptr].pointer)[1] - 70} ${ROW(STEPS[ptr].pointer)[0] + 18},${ROW(STEPS[ptr].pointer)[1] - 70} ${ROW(STEPS[ptr].pointer)[0]},${ROW(STEPS[ptr].pointer)[1] - 44}`} fill="#333" />}
      </Stage>
      {counter && <Text x={450} y={590} w={300} size={84} weight={900} align="center" color={C.violet} style={fadeUp(f, counter[1], 8)}>{counter[0]}</Text>}
      <TexAt x={900} y={330} tex="9 \times 7 \times 5 \times 3 \times 1 = 945" size={64} op={ease(f, t(3, 0.62), 12)} />
      <RefTable f={f} starts={[t(4, 0.1), t(4, 0.35), t(4, 0.6), t(4, 0.8)]} />
      {void pairedAt}
    </>
  );
};

// ----- the ledger (sol1, traps) -----
const LY = (i: number) => 160 + 100 * i;
const LEDGER = [
  { sign: '', tex: '945', total: '945' },
  { sign: '−', tex: '5 \\times 105 = 525', total: '420' },
  { sign: '+', tex: '10 \\times 15 = 150', total: '570' },
  { sign: '−', tex: '10 \\times 3 = 30', total: '540' },
  { sign: '+', tex: '5 \\times 1 = 5', total: '545' },
  { sign: '−', tex: '1 \\times 1 = 1', total: '544' },
];
type LedgerProps = {
  f: number;
  rowAt: number[];
  totAt: number[];
  rowOp?: number[];
  glow?: number[];
  signGlow?: number;
  green5?: number;
  pins?: { row: number; letter: string; at: number; color: string }[];
  skipped?: { row: number; at: number }[];
};
const Ledger: React.FC<LedgerProps> = ({ f, rowAt, totAt, rowOp, glow, signGlow = 0, green5 = Infinity, pins = [], skipped = [] }) => (
  <>
    {LEDGER.map((r, i) => {
      const op = (rowOp?.[i] ?? 1);
      const g = glow?.[i] ?? 0;
      const isLast = i === 5;
      const green = isLast && f >= green5;
      return (
        <div key={i} style={{ opacity: op }}>
          <div style={{ position: 'absolute', left: 880, top: LY(i) - 6, width: 56, textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1, color: signGlow > 0 ? (r.sign === '+' ? GREEN : RED) : C.muted, ...fadeUp(f, rowAt[i], 10), transform: `scale(${1 + signGlow * 0.25})` }}>
            {r.sign}
          </div>
          <TexAt x={950} y={LY(i)} tex={r.tex} size={52} op={ease(f, rowAt[i], 10)} />
          <div
            style={{
              position: 'absolute', left: 1440, top: LY(i) - 8, width: 190, height: 76, borderRadius: 18, boxSizing: 'border-box',
              background: green ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${green ? GREEN : g > 0 ? C.violet : C.line}`,
              boxShadow: g > 0 ? `0 0 ${24 * g}px rgba(123,97,255,${0.55 * g})` : '0 4px 14px rgba(30,40,80,0.07)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: green ? GREEN : C.ink,
              opacity: ease(f, totAt[i], 10), transform: `scale(${1 + g * 0.1})`,
            }}
          >
            {r.total}
          </div>
        </div>
      );
    })}
    {pins.map((p) => (
      <div key={p.letter} style={{ position: 'absolute', left: 1700, top: LY(p.row) - 10, width: 80, height: 80, borderRadius: '50%', background: p.color, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, p.at)})` }}>
        {p.letter}
      </div>
    ))}
    {skipped.map((s) => (
      <div key={s.row} style={{ position: 'absolute', left: 1680, top: LY(s.row) + 4, fontSize: 38, fontWeight: 900, color: RED, ...fadeUp(f, s.at, 8) }}>skipped</div>
    ))}
  </>
);

const lockProgress = (f: number, a: number, b: number, k: number) => ramp(f, lerp(a, b, k / 5), lerp(a, b, k / 5) + 8);

const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const dArr = [0, 1, 2, 3, 4];
  // L3: the lock steps couple 1 -> 5; locked couple k is shown only while it is current
  const cur = (() => {
    if (f < t(2, 0.04)) return -1;
    const k = Math.floor(ramp(f, t(2, 0.04), t(2, 0.7)) * 4.999);
    return f < t(3, 0.1) ? k : -1;
  })();
  const l5 = t(4, 0.08);
  const one = f >= t(1, 0.25) && f < t(2, 0.04) ? 0 : cur;
  const pairingLinks = (
    <>
      <Link a={Wf(2)} b={Wf(3)} pos={SOL} r={36} pitch={140} draw={ramp(f, l5 + 14, l5 + 24)} />
      <Link a={Hf(2)} b={Wf(4)} pos={SOL} r={36} pitch={140} draw={ramp(f, l5 + 20, l5 + 30)} />
      <Link a={Hf(3)} b={Hf(4)} pos={SOL} r={36} pitch={140} draw={ramp(f, l5 + 26, l5 + 36)} />
    </>
  );
  return (
    <>
      <Stage>
        <Party pos={SOL} r={36} op={ease(f, 0, 10)} links={f >= l5 ? pairingLinks : null} />
        {one >= 0 && f < t(4, 0) && <Locked pos={SOL} c={one} draw={ramp(f, f < t(2, 0.04) ? t(1, 0.25) : lerp(t(2, 0.04), t(2, 0.7), one / 5), (f < t(2, 0.04) ? t(1, 0.25) : lerp(t(2, 0.04), t(2, 0.7), one / 5)) + 8)} />}
        <Box x={224} y={238} w={536} h={264} op={f >= t(1, 0.4) && f < t(2, 0.04) ? ease(f, t(1, 0.4), 10) : 0} label="105 ways" />
        {f >= l5 && dArr.slice(0, 2).map((c) => <Locked key={c} pos={SOL} c={c} draw={ramp(f, l5 + c * 8, l5 + c * 8 + 10)} />)}
        {f >= l5 && [0, 1].map((c) => <Tag key={c} x={SOL(Wf(c))[0]} y={210} text={'−1'} color={RED} s={pop(f, l5 + 34 + c * 14)} />)}
      </Stage>
      {cur >= 0 && f >= t(2, 0.04) && <Text x={420} y={560} w={300} size={72} weight={900} align="center" color={C.violet}>{`× ${cur + 1}`}</Text>}
      {f >= l5 && <Text x={420} y={540} w={700} size={52} weight={900} align="center" color={RED} style={fadeUp(f, l5 + 60)}>taken away twice</Text>}
      <Ledger f={f} rowAt={[t(0, 0.2), t(2, 0.35), 1e6, 1e6, 1e6, 1e6]} totAt={[t(0, 0.25), t(3, 0.55), 1e6, 1e6, 1e6, 1e6]} />
      <RefTable f={f} starts={REF_NOW} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const t1 = t(1, 0);
  const t3 = t(3, 0);
  const t4 = t(4, 0);
  const t5 = t(5, 0);
  const l5 = t(4, 0.45);
  // window helper: 1 while a <= f < b (short fades at both ends)
  const win = (a: number, b: number) => ramp(f, a, a + 8) * (1 - ramp(f, b - 6, b));
  const wA = win(0, t1); // L1: add back once
  const wB = win(t1, t3); // L2-L3: choose two couples
  const wC = win(t3 + 20, t4); // L4: three couples, tally
  const wD = win(t4, l5); // L5a: still counted
  const wE = win(l5, t5); // L5b: choose 3 = leave out 2
  const phase3 = f >= t3;
  const lk = phase3 ? [0, 1, 2] : [0, 1];
  const links2 = (
    <>
      <Link a={Wf(2)} b={Wf(3)} pos={SOL} r={36} pitch={140} />
      <Link a={Hf(2)} b={Wf(4)} pos={SOL} r={36} pitch={140} />
      <Link a={Hf(3)} b={Hf(4)} pos={SOL} r={36} pitch={140} />
    </>
  );
  const links3 = (
    <>
      <Link a={Wf(3)} b={Wf(4)} pos={SOL} r={36} pitch={140} />
      <Link a={Hf(3)} b={Hf(4)} pos={SOL} r={36} pitch={140} />
    </>
  );
  const pairs3: [number, number][] = [[0, 1], [0, 2], [1, 2]];
  const x3 = (c: number) => SOL(Wf(c))[0];
  const combos = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
  return (
    <>
      <Stage>
        <Party pos={SOL} r={36} links={phase3 ? links3 : links2} halo={(id) => (Math.floor(id / 2) >= 3 ? wE : 0)} />
        {lk.map((c) => <Locked key={c} pos={SOL} c={c} />)}
        {!phase3 && [0, 1].map((c) => <Tag key={c} x={x3(c)} y={210} text={'−1'} color={RED} />)}
        <Tag x={420} y={560} text="+1" color={GREEN} s={wA > 0 ? pop(f, t(0, 0.12)) * wA : 0} size={52} />
        <Box x={364} y={238} w={388} h={264} op={wB * ease(f, t(1, 0.62), 10)} label="15 ways" />
        {combos.map(([a, b], i) => {
          const cx = 130 + (i % 5) * 120;
          const cy = 662 + Math.floor(i / 5) * 40;
          return (
            <g key={i} opacity={ease(f, t(1, 0.35) + i * 3, 8) * wB}>
              <rect x={cx - 44} y={cy - 17} width={88} height={34} rx={17} fill="#fff" stroke={C.line} strokeWidth={3} />
              <circle cx={cx - 18} cy={cy} r={10} fill={COL[a]} />
              <circle cx={cx + 18} cy={cy} r={10} fill={COL[b]} />
            </g>
          );
        })}
        {phase3 && [0, 1, 2].map((c) => <Tag key={`m${c}`} x={x3(c)} y={210} text={'−1'} color={RED} s={pop(f, t(3, 0.12 + c * 0.1))} />)}
        {pairs3.map(([a, b], i) => (
          <g key={`p${i}`} transform={`translate(${170 + i * 230} 545)`} opacity={ease(f, t(3, 0.5 + i * 0.1), 8) * wC}>
            <circle cx={-86} cy={0} r={12} fill={COL[a]} />
            <circle cx={-60} cy={0} r={12} fill={COL[b]} />
            <Tag x={0} y={0} text="+1" color={GREEN} s={pop(f, t(3, 0.5 + i * 0.1))} size={44} />
          </g>
        ))}
        <Box x={508} y={238} w={244} h={264} op={f >= t5 ? ease(f, t(5, 0.1), 10) : 0} label="3 ways" />
      </Stage>
      <Text x={420} y={618} w={700} size={50} weight={900} align="center" color={GREEN} style={{ opacity: wA * ease(f, t(0, 0.2), 10) }}>add back once</Text>
      <TexAt x={80} y={492} tex="\dfrac{5 \times 4}{2} = 10" size={56} op={wB * ease(f, t(1, 0.2), 10)} />
      <TexAt x={80} y={595} tex="-3 + 3 = 0" size={60} op={wC * ease(f, t(3, 0.78), 10)} />
      <Text x={470} y={610} w={400} size={46} weight={900} color={C.muted} style={{ opacity: wC * ease(f, t(3, 0.78), 10) }}>taken away</Text>
      <Text x={420} y={560} w={760} size={50} weight={900} align="center" color={RED} style={{ opacity: wD }}>still counted, so remove it</Text>
      <TexAt x={80} y={545} tex="\text{choose } 3 = \text{leave out } 2" size={48} op={wE} />
      <Text x={420} y={625} w={600} size={56} weight={900} align="center" color={C.violet} style={{ opacity: wE * ease(f, l5 + 14, 10) }}>10 ways</Text>
      <Ledger f={f} rowAt={[0, 0, t(2, 0.3), t(5, 0.45), 1e6, 1e6]} totAt={[0, 0, t(2, 0.7), t(5, 0.75), 1e6, 1e6]} />
      <RefTable f={f} starts={REF_NOW} />
    </>
  );
};

const Sol1End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const l3 = t(2, 0.05);
  const l4 = t(3, 0.08);
  const four = f < l3;
  const glowSign = ease(f, t(0, 0.05), 10) * (1 - ramp(f, t(0, 0.7), t(0, 0.85)));
  const chimeAt = t(3, 0.88);
  return (
    <>
      <Stage>
        <Party pos={SOL} r={36} links={four ? <Link a={Wf(4)} b={Hf(4)} pos={SOL} r={36} pitch={140} /> : null} />
        {[0, 1, 2, 3].map((c) => <Locked key={c} pos={SOL} c={c} />)}
        {f >= l3 && <Locked pos={SOL} c={4} draw={ramp(f, l3, l3 + 12)} />}
        <Tag x={700} y={210} text="1 way" color={GREY} s={four ? pop(f, t(0, 0.55)) : 0} size={48} />
      </Stage>
      <Ledger f={f} rowAt={[0, 0, 0, 0, t(0, 0.55), t(2, 0.35)]} totAt={[0, 0, 0, 0, t(1, 0.55), t(3, 0.1)]} signGlow={glowSign} green5={l4} />
      {f >= l4 && (
        <>
          <div style={{ position: 'absolute', left: 345, top: 582, width: 140, height: 140, borderRadius: '50%', background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, transform: `scale(${pop(f, l4)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>544</div>
          <div style={{ position: 'absolute', left: 80, top: 495, display: 'flex', gap: 10, opacity: ease(f, l4, 10) }}>
            {CH.map((c, i) => (
              <div key={c} style={{ width: 150, textAlign: 'center', boxSizing: 'border-box', background: i === 2 ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${i === 2 ? GREEN : 'transparent'}`, borderRadius: 14, padding: '8px 0', fontSize: 48, fontWeight: 800, position: 'relative' }}>
                <span style={{ color: C.muted, fontSize: 34, marginRight: 6 }}>{'ABCDE'[i]}</span>
                {c}
                {i === 2 && (
                  <svg width={44} height={44} viewBox="0 0 54 54" style={{ position: 'absolute', right: -12, top: -22, transform: `scale(${pop(f, l4 + 14)})` }}>
                    <circle cx={27} cy={27} r={27} fill={GREEN} />
                    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      <Chime at={chimeAt} />
      <RefTable f={f} starts={REF_NOW} />
    </>
  );
};

// ----- Solution 2 -----
const ZY = (i: number) => 230 + 86 * i; // table row y (i = 0..5)
type TableProps = {
  f: number;
  ways: { i: number; at: number; tex: string; green?: boolean }[];
  choices: { i: number; at: number; text: string }[];
  q5?: boolean;
  six?: number;
  op?: number;
  glow5?: number;
};
const Table: React.FC<TableProps> = ({ f, ways, choices, q5 = true, six, op = 1, glow5 = 0 }) => (
  <div style={{ opacity: op }}>
    <div style={{ position: 'absolute', left: 880, top: 140, display: 'flex', fontSize: 36, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>
      <div style={{ width: 150 }}>couples</div>
      <div style={{ width: 245 }}>Mia's choices</div>
      <div style={{ width: 120 }}>ways</div>
    </div>
    <div style={{ position: 'absolute', left: 870, top: 196, width: 1000, height: 3, background: C.line }} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      if (i === 5 && six === undefined) return null;
      const w = ways.find((x) => x.i === i);
      const ch = choices.find((x) => x.i === i);
      const shown = i < 5 || (six !== undefined && f >= six);
      const rowOp = i === 5 ? ease(f, six ?? 1e6, 10) : 1;
      return (
        <div key={i} style={{ opacity: shown ? rowOp : 0 }}>
          <div style={{ position: 'absolute', left: 880, top: ZY(i), width: 100, fontSize: 52, fontWeight: 900, color: C.ink }}>{i + 1}</div>
          {ch && <div style={{ position: 'absolute', left: 1085, top: ZY(i), fontSize: 52, fontWeight: 900, color: C.violet, ...fadeUp(f, ch.at, 8) }}>{ch.text}</div>}
          {w && <TexAt x={1275} y={ZY(i) + 2} tex={w.tex} size={48} color={w.green ? GREEN : C.ink} op={ease(f, w.at, 10)} />}
          {i === 4 && q5 && !w && <div style={{ position: 'absolute', left: 1275, top: ZY(i), fontSize: 52, fontWeight: 900, color: C.muted }}>?</div>}
        </div>
      );
    })}
    {glow5 > 0 && <div style={{ position: 'absolute', left: 1248, top: ZY(4) - 8, width: 560, height: 84, borderRadius: 18, boxShadow: `0 0 ${30 * glow5}px rgba(33,196,93,${0.6 * glow5})`, border: `4px solid rgba(33,196,93,${glow5})` }} />}
  </div>
);

const SOL2_T = (scene: Scene) => {
  const t = (i: number, x: number) => at(scene, i, x);
  return t;
};

const Sol2Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = SOL2_T(scene);
  const sm = (n: number) => mkPos(0, 56, 0, 70); // mini party for thumbnails
  void sm;
  // thumbnails of 1, 2, 3 couples (L1), then the focus party (L2-L4)
  const thumbs: { n: number; x: number }[] = [{ n: 1, x: 110 }, { n: 2, x: 330 }, { n: 3, x: 620 }];
  const l1 = t(0, 0);
  const focusOp = (from: number, to: number) => ease(f, from, 10) * (1 - ramp(f, to, to + 10));
  // L2: one couple, L3: two couples, L4: two pairings side by side
  const P1 = mkPos(300, 200, 300, 440);
  const P2 = mkPos(250, 200, 300, 440);
  const P2L = mkPos(150, 130, 300, 440);
  const P2R = mkPos(520, 130, 300, 440);
  return (
    <>
      <Stage>
        {/* L1: five-couple party shrinks into the smaller parties */}
        <Party pos={SOL} r={36} op={(1 - ramp(f, l1 + 8, l1 + 34)) * 1} />
        {thumbs.map(({ n, x }, i) => (
          <g key={n} transform={`translate(${x} 330) scale(${0.75 * pop(f, l1 + 16 + i * 8)}) translate(${-(n - 1) * 70} ${-185})`} opacity={(1 - ramp(f, t(1, 0.02), t(1, 0.1))) * ramp(f, l1 + 14, l1 + 24)}>
            <Party pos={mkPos(0, 140, 300, 440)} r={36} n={n} />
          </g>
        ))}
        {/* L2: one couple */}
        <g opacity={focusOp(t(1, 0.05), t(2, 0.02))}>
          <Party pos={P1} r={44} n={1} names nameIds={[0, 1]} over={<g><path d="M300 300 Q410 370 300 440" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" /><XMark x={355} y={370} s={1.3} /></g>} />
        </g>
        {/* L3: two couples, Mia's options glow */}
        <g opacity={focusOp(t(2, 0.04), t(3, 0.02))}>
          <Party pos={P2} r={44} n={2} names halo={(id) => (id === 2 || id === 3 ? ease(f, t(2, 0.5), 10) : 0)} />
        </g>
        {/* L4: the two pairings */}
        <g opacity={ease(f, t(3, 0.05), 10)}>
          <Party pos={P2L} r={36} n={2} names links={<><Link a={0} b={2} pos={P2L} r={36} pitch={130} /><Link a={1} b={3} pos={P2L} r={36} pitch={130} /></>} />
          <Party pos={P2R} r={36} n={2} names links={<><Link a={0} b={3} pos={P2R} r={36} pitch={130} /><Link a={1} b={2} pos={P2R} r={36} pitch={130} /></>} />
          <text x={410} y={385} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.muted}>or</text>
        </g>
      </Stage>
      <Table f={f} ways={[{ i: 0, at: t(1, 0.55), tex: '0' }, { i: 1, at: t(3, 0.5), tex: '2' }]} choices={[{ i: 0, at: t(1, 0.6), text: '0' }, { i: 1, at: t(2, 0.7), text: '2' }]} />
    </>
  );
};

const Sol2Step: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = SOL2_T(scene);
  const others = (id: number) => id !== 0 && id !== 1;
  const l1 = t(0, 0.35);
  const l2 = t(1, 0.3);
  const l3 = t(2, 0.3);
  const l4 = t(3, 0.3);
  const l5 = t(4, 0.2);
  const case2 = f >= l4;
  const halo = (id: number) => {
    const a = f >= l1 && f < t(1, 0.05) ? ease(f, l1, 10) * (others(id) ? 1 : 0) : 0;
    const b = f >= l2 && f < t(2, 0.02) && (id === 1 || id === 2) ? ease(f, l2, 10) : 0;
    return Math.max(a, b);
  };
  const fakeOp = ease(f, l4 + 6, 12);
  const mx = SOL(Hf(0))[0];
  const zx = SOL(Wf(1))[0];
  const my = SOL(Hf(0))[1];
  const zy = SOL(Wf(1))[1];
  return (
    <>
      <Text x={80} y={150} w={500} size={52} weight={900} style={fadeUp(f, 4)}>5 couples</Text>
      <Stage>
        <Party
          pos={SOL}
          r={36}
          names
          halo={halo}
          links={
            <>
              <Link a={Wf(0)} b={Hf(1)} pos={SOL} r={36} pitch={140} draw={ramp(f, l2 - 12, l2)} />
              {!case2 && <Link a={Hf(0)} b={Wf(1)} pos={SOL} r={36} pitch={140} draw={ramp(f, l3, l3 + 12)} />}
            </>
          }
          over={
            <>
              <XMark x={SOL(Wf(0))[0]} y={(SOL(Wf(0))[1] + SOL(Hf(0))[1]) / 2} s={pop(f, l1 - 6)} />
              {case2 && (
                <g opacity={fakeOp}>
                  <defs>
                    <linearGradient id="fk" gradientUnits="userSpaceOnUse" x1={mx} y1={my} x2={zx} y2={zy}>
                      <stop offset="0.5" stopColor={COL[0]} />
                      <stop offset="0.5" stopColor={COL[1]} />
                    </linearGradient>
                  </defs>
                  <line x1={mx} y1={my} x2={zx} y2={zy} stroke="url(#fk)" strokeWidth={10} strokeDasharray="14 10" />
                </g>
              )}
            </>
          }
        />
        {/* L3: three couples left (a box), L5: three real + the fake one */}
        <Box x={346} y={236} w={406} h={268} color={C.violet} op={f >= l3 + 10 && !case2 ? ease(f, l3 + 10, 10) : 0} label="3-couple count" labelSize={40} />
        <Box x={346} y={236} w={406} h={268} color={C.violet} op={f >= l5 ? ease(f, l5, 10) : 0} label="" />
        {[Hf(0), Wf(1)].map((id) => <circle key={id} cx={SOL(id)[0]} cy={SOL(id)[1]} r={46} fill="none" stroke="#333" strokeWidth={4} strokeDasharray="10 8" opacity={fakeOp} />)}
        <text x={150} y={585} textAnchor="middle" fontSize={40} fontWeight={900} fill={C.violet} opacity={fakeOp}>fake couple</text>
      </Stage>
      {f >= t(0, 0.35) && f < t(1, 0.02) && <Text x={420} y={540} w={300} size={96} weight={900} align="center" color={C.violet} style={fadeUp(f, t(0, 0.6))}>8</Text>}
      {f >= l2 && f < l3 && <Text x={420} y={540} w={700} size={44} weight={900} align="center" color={C.muted} style={fadeUp(f, l2 + 10)}>Max and Zoe are left over</Text>}
      {f >= l5 && <Badge x={500} y={570} text="3 real + 1 fake" color={C.violet} op={ease(f, l5 + 10, 10)} size={44} />}
      {f >= l5 && <Text x={500} y={650} w={600} size={50} weight={900} align="center" color={C.violet} style={fadeUp(f, l5 + 14)}>4-couple count</Text>}
      {/* right panel: the two cases */}
      <div style={{ position: 'absolute', left: 860, top: 150, width: 1010, background: C.card, borderRadius: 26, padding: '18px 30px', boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, l3) }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: C.primary }}>Case 1: Max and Zoe pair up</div>
        <div style={{ fontSize: 42, fontWeight: 700 }}>3-couple count</div>
      </div>
      <div style={{ position: 'absolute', left: 860, top: 330, width: 1010, background: C.card, borderRadius: 26, padding: '18px 30px', boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, l4) }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: C.violet }}>Case 2: they do NOT pair up</div>
        <div style={{ fontSize: 42, fontWeight: 700 }}>fake couple: <span style={{ color: COL[0] }}>Max</span> + <span style={{ color: COL[1] }}>Zoe</span></div>
        <div style={{ fontSize: 42, fontWeight: 700, opacity: ease(f, l5 + 10, 10) }}>4-couple count: 3 real + 1 fake</div>
      </div>
      <TexAt x={880} y={640} tex="\text{ways}(5) = 8 \times [\,\text{ways}(3) + \text{ways}(4)\,]" size={48} op={ease(f, t(5, 0.35), 12)} />
    </>
  );
};

const Sol2Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = SOL2_T(scene);
  const l4 = t(3, 0.06);
  return (
    <>
      <TexAt x={80} y={150} tex="\text{ways}(5) =" size={48} />
      <TexAt x={80} y={225} tex="8 \times [\,\text{ways}(3) + \text{ways}(4)\,]" size={48} />
      <Text x={80} y={330} w={740} size={48} weight={800} color={C.violet} style={fadeUp(f, 6)}>
        ways = Mia's choices × (one size smaller + two sizes smaller)
      </Text>
      <Text x={80} y={600} w={740} size={50} weight={900} color={C.ink} style={fadeUp(f, t(4, 0.15))}>
        big numbers, or the next size too
      </Text>
      <Table
        f={f}
        glow5={f >= l4 ? ease(f, l4, 10) : 0}
        ways={[
          { i: 0, at: 0, tex: '0' },
          { i: 1, at: 0, tex: '2' },
          { i: 2, at: t(0, 0.5), tex: '4 \\times (2 + 0) = 8' },
          { i: 3, at: t(1, 0.5), tex: '6 \\times (8 + 2) = 60' },
          f >= l4 ? { i: 4, at: l4, tex: '8 \\times (60 + 8) = 544', green: true } : { i: 4, at: t(2, 0.3), tex: '8 \\times (60 + 8) = {?}' },
        ]}
        choices={[
          { i: 0, at: 0, text: '0' },
          { i: 1, at: 0, text: '2' },
          { i: 2, at: t(0, 0.25), text: '4' },
          { i: 3, at: t(1, 0.25), text: '6' },
          { i: 4, at: t(2, 0.05), text: '8' },
        ]}
      />
      <Chime at={t(3, 0.88)} />
    </>
  );
};

// ----- Traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const focus = f < t(1, 0) ? 5 : f < t(2, 0) ? 1 : f < t(3, 0) ? 2 : f < t(4, 0) ? 3 : 4;
  const l1 = f < t(1, 0);
  const rowOp = LEDGER.map((_, i) => (l1 ? 1 : 1 - 0.78 * ease(f, t(focus > 4 ? 4 : focus + 0, 0), 10) * (i > focus ? 1 : 0)));
  const glow = LEDGER.map((_, i) => (l1 ? Math.sin(Math.PI * ramp(f, t(0, 0.25) + i * 14, t(0, 0.25) + i * 14 + 30)) : 0));
  const state: Record<number, 'red' | 'green'> = {};
  if (f >= t(1, 0.3)) state[0] = 'red';
  if (f >= t(2, 0.3)) state[4] = 'red';
  if (f >= t(3, 0.3)) state[1] = 'red';
  if (f >= t(4, 0.3)) state[3] = 'red';
  const flash5 = f >= t(4, 0.45) ? 0.5 + 0.5 * Math.sin((f - t(4, 0.45)) * 0.35) : 0;
  const l5on = f >= t(4, 0);
  const row5 = l5on ? 1 : 0;
  const thumbPos = mkPos(1272, 36, LY(5) + 14, LY(5) + 52);
  return (
    <>
      <Ledger
        f={f}
        rowAt={[0, 0, 0, 0, 0, 0]}
        totAt={[0, 0, 0, 0, 0, 0]}
        rowOp={l5on ? [1, 1, 1, 1, 1, 1] : rowOp}
        glow={glow}
        green5={0}
        pins={[
          ...(f >= t(1, 0.3) ? [{ row: 1, letter: 'A', at: t(1, 0.3), color: RED }] : []),
          ...(f >= t(2, 0.3) ? [{ row: 2, letter: 'E', at: t(2, 0.3), color: RED }] : []),
          ...(f >= t(3, 0.3) ? [{ row: 3, letter: 'B', at: t(3, 0.3), color: RED }] : []),
          ...(f >= t(4, 0.3) ? [{ row: 4, letter: 'D', at: t(4, 0.3), color: RED }] : []),
          ...(f >= t(4, 0.7) ? [{ row: 5, letter: 'C', at: t(4, 0.7), color: GREEN }] : []),
        ]}
        skipped={f >= t(3, 0.55) && f < t(4, 0) ? [{ row: 4, at: t(3, 0.55) }, { row: 5, at: t(3, 0.62) }] : []}
      />
      {f >= t(4, 0.45) && (
        <Stage>
          <g opacity={Math.min(1, flash5 + 0.2)}>
            <Party pos={thumbPos} r={12} />
          </g>
          <rect x={868} y={LY(5) - 16} width={1010} height={96} rx={22} fill="none" stroke={GREEN} strokeWidth={5} opacity={flash5} />
        </Stage>
      )}
      {void row5}
      <div style={{ position: 'absolute', left: 80, top: 150, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {CH.map((c, i) => {
          const st = state[i] ?? (i === 2 && f >= t(4, 0.7) ? 'green' : undefined);
          return (
            <div key={c} style={{ ...fadeUp(f, 4 + i * 4, 10), width: 330, boxSizing: 'border-box', background: st === 'red' ? 'rgba(239,67,67,0.12)' : st === 'green' ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${st === 'red' ? RED : st === 'green' ? GREEN : 'transparent'}`, borderRadius: 20, padding: '12px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 14 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
    </>
  );
};

// ----- Variant -----
const VCard: React.FC<{ f: number; x: number; y: number; w: number; size: number }> = ({ f, x, y, w, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
    6 married couples, 12 people, 6 pairs. How many ways with no married pair?
  </div>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Party pos={VAR} r={44} n={6} op={ease(f, 0, 12)} />
      </Stage>
      <VCard f={f} x={210} y={590} w={1500} size={54} />
      {void scene}
    </>
  );
};

const Try2 = makePause(null);
const Try2Scene: SceneComponent = (props) => {
  const f = useCurrentFrame();
  const sp = mkPos(0, 200, 0, 140);
  return (
    <>
      {Try2(props)}
      <VCard f={f} x={860} y={170} w={1010} size={50} />
      <Stage>
        <g transform="translate(1080 560) scale(0.8)">
          <Party pos={sp} r={44} n={6} />
        </g>
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const l3 = t(2, 0.02);
  const tableOp = 1 - ramp(f, l3, l3 + 12);
  const sp = mkPos(70, 112, 300, 410);
  const longRows: { sign: string; tex: string; label?: string; a: number }[] = [
    { sign: '−', tex: '6 \\times 945', label: 'choose 1 couple', a: t(3, 0.1) },
    { sign: '+', tex: '15 \\times 105', label: 'choose 2 couples', a: t(3, 0.4) },
    { sign: '−', tex: '20 \\times 15', label: 'choose 3 couples', a: t(3, 0.7) },
    { sign: '+', tex: '15 \\times 3', a: t(4, 0.1) },
    { sign: '−', tex: '6', a: t(4, 0.4) },
    { sign: '+', tex: '1', a: t(4, 0.6) },
  ];
  const l5 = t(4, 0.72);
  return (
    <>
      <Stage>
        <Party pos={sp} r={28} n={6} />
      </Stage>
      <Text x={400} y={500} w={800} size={46} weight={900} align="center" color={C.muted} style={fadeUp(f, 4)}>6 couples</Text>
      {f >= t(1, 0.4) && <Badge x={400} y={600} text="6040" color={GREEN} op={ease(f, t(1, 0.5), 10)} size={64} />}
      <Table
        f={f}
        six={t(0, 0.5)}
        op={tableOp}
        ways={[
          { i: 0, at: 0, tex: '0' },
          { i: 1, at: 0, tex: '2' },
          { i: 2, at: 0, tex: '4 \\times (2 + 0) = 8' },
          { i: 3, at: 0, tex: '6 \\times (8 + 2) = 60' },
          { i: 4, at: 0, tex: '8 \\times (60 + 8) = 544' },
          ...(f >= t(1, 0.1) ? [{ i: 5, at: t(1, 0.1), tex: '10 \\times (544 + 60) = 6040', green: true }] : []),
        ]}
        choices={[0, 1, 2, 3, 4].map((i) => ({ i, at: 0, text: String([0, 2, 4, 6, 8][i]) })).concat([{ i: 5, at: t(0, 0.6), text: '10' }])}
      />
      {/* the long way */}
      <TexAt x={900} y={140} tex="11 \times 9 \times 7 \times 5 \times 3 \times 1 = 10395" size={50} op={ease(f, t(2, 0.5), 12)} />
      {longRows.map((r, i) => (
        <div key={i} style={{ opacity: ease(f, r.a, 10) }}>
          <div style={{ position: 'absolute', left: 900, top: 240 + i * 82 - 4, width: 50, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1, color: r.sign === '+' ? GREEN : RED }}>{r.sign}</div>
          <TexAt x={980} y={240 + i * 82} tex={r.tex} size={50} />
          {r.label && <div style={{ position: 'absolute', left: 1330, top: 240 + i * 82 + 8, fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{r.label}</div>}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 900, top: 240 + 6 * 82 + 10, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, l5, 10) }}>
        <div style={{ fontSize: 66, fontWeight: 900, color: GREEN, background: 'rgba(33,196,93,0.18)', border: `4px solid ${GREEN}`, borderRadius: 20, padding: '2px 34px' }}>6040</div>
        <div style={{ fontSize: 46, fontWeight: 900, color: GREEN }}>= same!</div>
      </div>
      <Chime at={t(1, 0.88)} />
      <Chime at={t(4, 0.88)} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 190, width: 1520, background: C.card, borderRadius: 32, padding: '34px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, t(0, 0.1)) }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 8 }}>Inclusion-exclusion</div>
        <Tex tex="\text{all} \;\color{#ef4343}{-}\; \text{1 couple} \;\color{#21c45d}{+}\; \text{2 couples} \;\color{#ef4343}{-}\; \cdots" size={60} />
        <div style={{ fontSize: 40, fontWeight: 800, marginTop: 8 }}>the signs keep flipping</div>
      </div>
      <div style={{ position: 'absolute', left: 200, top: 520, width: 1520, background: C.card, borderRadius: 32, padding: '34px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, t(1, 0.1)) }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 12 }}>The fake couple trick</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36, fontSize: 54, fontWeight: 900 }}>
          <svg width={170} height={110} viewBox="0 0 170 110">
            <defs>
              <linearGradient id="fk2" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0.5" stopColor={COL[0]} />
                <stop offset="0.5" stopColor={COL[1]} />
              </linearGradient>
            </defs>
            <circle cx={30} cy={55} r={26} fill={COL[0]} />
            <circle cx={140} cy={55} r={24} fill="#fff" stroke={COL[1]} strokeWidth={8} />
            <line x1={56} y1={55} x2={116} y2={55} stroke="url(#fk2)" strokeWidth={9} strokeDasharray="12 9" />
          </svg>
          <span>one big party = two smaller ones</span>
        </div>
      </div>
      <SignOff start={t(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Sol1Total,
  'sol1-one': Sol1One,
  'sol1-two': Sol1Two,
  'sol1-end': Sol1End,
  'sol2-small': Sol2Small,
  'sol2-step': Sol2Step,
  'sol2-build': Sol2Build,
  traps: Traps,
  variant: Variant,
  try2: Try2Scene,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + the party with five pairs, no answer.
const TP = mkPos(70, 125, 180, 400);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="n" style={{ color: C.red }}>420?</span>]}>
    <svg viewBox="0 0 640 580" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(0 20)">
        <Party
          pos={TP}
          r={48}
          links={INTRO_PAIRS.map((p, i) => <Link key={i} a={p[0]} b={p[1]} pos={TP} r={48} pitch={125} w={10} />)}
          over={<XMark x={TP(Wf(2))[0]} y={(TP(Wf(2))[1] + TP(Hf(2))[1]) / 2} s={1.5} />}
        />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
