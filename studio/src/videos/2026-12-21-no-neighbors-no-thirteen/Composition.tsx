import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-21-no-neighbors-no-thirteen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const CHOICES = ['99', '238', '239', '377', '729'];
const GREEN_D = '#0f7a37';
const INF = 1e6;

// ---------- geometry ----------
const colX = (k: number) => 460 + 160 * (k - 1);
const TY = 330;
const BY = 490;
const rowX = (i: number) => 135 + 150 * (i - 1);
/** Position of box n (1..12): p = 0 in the single row, p = 1 in the ladder. */
const pos = (n: number, p: number) => {
  const k = n <= 6 ? n : 13 - n;
  const lx = colX(k);
  const ly = n <= 6 ? TY : BY;
  return { x: rowX(n) + (lx - rowX(n)) * p, y: TY + (ly - TY) * p, s: 130 + 10 * p };
};

type St = 'plain' | 'green' | 'red' | 'violet' | 'amber' | 'grey' | 'dash';
const STY: Record<St, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  plain: { bg: C.card, bd: C.line, fg: C.ink },
  green: { bg: C.primary, bd: C.primary, fg: '#fff' },
  red: { bg: '#fde8e8', bd: C.red, fg: C.red },
  violet: { bg: C.violetSoft, bd: C.violet, fg: C.ink },
  amber: { bg: '#fff3d6', bd: C.amber, fg: C.ink },
  grey: { bg: '#eceef4', bd: C.line, fg: C.muted },
  dash: { bg: 'transparent', bd: '#c7cbd8', fg: '#c7cbd8', dash: true },
};
/** The state in force at frame f: the last [from, state] with from <= f. */
const pick = (f: number, seq: [number, St][], def: St = 'plain'): St => {
  let r = def;
  for (const [a, s] of seq) if (f >= a) r = s;
  return r;
};
const within = (f: number, ranges: [number, number][]) => ranges.some(([a, b]) => f >= a && f < b);

// ---------- primitives ----------

const Cell: React.FC<{ x: number; y: number; s: number; n: number | string; st?: St; op?: number; font?: number }> = ({ x, y, s, n, st = 'plain', op = 1, font }) => {
  const y0 = STY[st];
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: s * 0.17, boxSizing: 'border-box', background: y0.bg, border: `${Math.max(4, s * 0.04)}px ${y0.dash ? 'dashed' : 'solid'} ${y0.bd}`, color: y0.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font ?? s * 0.5, fontWeight: 900, opacity: op, boxShadow: st === 'green' ? '0 6px 18px rgba(12,194,129,0.35)' : '0 3px 10px rgba(30,40,80,0.06)' }}>
      {n}
    </div>
  );
};

/** Fades its children in at `a` and out at `b` (scene frames). */
const Fx: React.FC<{ a?: number; b?: number; dur?: number; children: React.ReactNode }> = ({ a = -100, b = INF, dur = 10, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, dur) * (1 - ease(f, b, dur));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean; w?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, out, center, w = 1600 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const pos2: React.CSSProperties = center ? { left: x - w / 2, width: w, display: 'flex', justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform, ...pos2 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 48, w = 900, center, out, weight = 900, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Check or cross badge, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number; out?: number }> = ({ kind, x, y, start, size = 56, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
/** ✗ pinned to the top-right corner of a box. */
const Xc: React.FC<{ x: number; y: number; s: number; start: number; kind?: 'ok' | 'no'; out?: number }> = ({ x, y, s, start, kind = 'no', out }) => (
  <Mk kind={kind} x={x + s / 2 - 4} y={y - s / 2 + 4} start={start} size={52} out={out} />
);

/** Red link between two touching boxes: a short bar across the 20 px gap (never diagonal). */
const Bridge: React.FC<{ x: number; y: number; v?: boolean; start: number; op?: number; out?: number }> = ({ x, y, v, start, op = 1, out }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 8) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (e <= 0) return null;
  const w = v ? 30 : 46;
  const h = v ? 46 : 30;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 14, background: C.red, opacity: e * op, transform: `scale(${0.6 + 0.4 * e})`, boxShadow: '0 2px 8px rgba(239,67,67,0.4)' }} />;
};
const brH = (k: number, y: number) => ({ x: colX(k) + 80, y }); // gap between columns k and k+1
const brV = (k: number) => ({ x: colX(k), y: (TY + BY) / 2 }); // gap between top and bottom of column k

const Arc: React.FC<{ x1: number; x2: number; y: number; dir: 1 | -1; h: number; start: number; tag: string; color?: string; out?: number; tagSize?: number }> = ({ x1, x2, y, dir, h, start, tag, color = C.red, out, tagSize = 52 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (p <= 0 || o <= 0) return null;
  const mid = (x1 + x2) / 2;
  const apex = y + dir * h * 0.75;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <path d={`M ${x1} ${y} C ${x1} ${y + dir * h}, ${x2} ${y + dir * h}, ${x2} ${y}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      <div style={{ position: 'absolute', left: mid - 120, width: 240, textAlign: 'center', top: dir === -1 ? apex - 68 : apex + 6, fontSize: tagSize, fontWeight: 900, color, opacity: o * ease(f, start + 8, 10), whiteSpace: 'nowrap' }}>{tag}</div>
    </>
  );
};

const Sfx: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The 12 boxes, morphing from a row (p = 0) to the 2 x 6 ladder (p = 1). */
const Boxes12: React.FC<{ pTop: number; pBot?: number; st: (n: number) => St; op?: (n: number) => number; start?: number; cell?: number; dy?: number }> = ({ pTop, pBot, st, op, start = -100, cell, dy = 0 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 10);
  if (e <= 0) return null;
  return (
    <>
      {range(12).map((i) => {
        const n = i + 1;
        const q = pos(n, n <= 6 ? pTop : pBot ?? pTop);
        return <Cell key={n} x={q.x} y={q.y + dy} s={cell ?? q.s} n={n} st={st(n)} op={e * (op ? op(n) : 1)} />;
      })}
    </>
  );
};

const ColRect: React.FC<{ k: number; start: number; out?: number; color?: string; dashed?: boolean; fill?: string }> = ({ k, start, out, color = C.violet, dashed, fill = C.violetSoft }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: colX(k) - 78, top: 245, width: 156, height: 330, borderRadius: 24, background: fill, border: dashed ? `5px dashed ${color}` : 'none', boxSizing: 'border-box', opacity: o }} />;
};

const Lab13: React.FC<{ k: number; start: number; out?: number }> = ({ k, start, out }) => (
  <Tag x={colX(k)} y={578} start={start} center w={140} size={54} color={C.muted} out={out}>13</Tag>
);

// ---------- question / variant cards ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      How many subsets of <Tex tex={T`\{1,2,\dots,12\}`} size={t} /> have no two consecutive integers and no two numbers with sum <Tex tex="13" size={t} />? The empty set counts.
    </div>
  );
};
const VariantCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${C.violet}`, ...fadeUp(f, start) }}>
      Subsets of <Tex tex={T`\{1,2,\dots,8\}`} size={t} />: no two consecutive, no two with sum <Tex tex="9" size={t} />. The empty set counts.
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: (i: number) => number; gap?: number }> = ({ x, y, size, start, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const EmptyChip: React.FC<{ x: number; y: number; start: number; cross?: number; size?: number }> = ({ x, y, start, cross, size = 64 }) => {
  const f = useCurrentFrame();
  const c = cross !== undefined && f >= cross;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start), background: c ? '#fde8e8' : C.card, border: `5px solid ${c ? C.red : C.green}`, borderRadius: 999, padding: '10px 38px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', textDecoration: c ? 'line-through' : 'none', textDecorationColor: C.red, textDecorationThickness: 7, color: c ? C.muted : C.ink }}>
      {'{ }'} = 1 subset
    </div>
  );
};

// ---------- table (Top | Bottom | Empty | Total) ----------

const TX = 1352;
const NW = 44;
const CW = 126;
const TW = NW + 4 * CW;
const colCx = (j: number) => TX + NW + CW * j + CW / 2;
const rowTop = (k: number, extra = 0) => 300 + 90 * (k - 1) + extra;
const HEADS = ['Top', 'Bottom', 'Empty', 'Total'];
const VCOL = [C.primary, C.blue, C.muted, C.ink];

const TableHead: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: TX, top: 226, width: TW, height: 62, display: 'flex', alignItems: 'center', ...fadeUp(f, start) }}>
      <div style={{ width: NW }} />
      {HEADS.map((h, j) => (
        <div key={h} style={{ width: CW, textAlign: 'center', fontSize: 36, letterSpacing: -1, fontWeight: 900, color: VCOL[j] }}>{h}</div>
      ))}
    </div>
  );
};
const TRow: React.FC<{ k: number; v: (string | null)[]; s: number[]; extra?: number; tint?: boolean; red?: boolean }> = ({ k, v, s, extra = 0, tint, red }) => {
  const f = useCurrentFrame();
  const top = rowTop(k, extra);
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top, width: TW, height: 80, borderRadius: 18, background: red ? '#fde8e8' : tint ? C.primarySoft : C.card, border: `3px solid ${red ? C.red : C.line}`, boxSizing: 'border-box', opacity: ease(f, Math.min(...s) - 4, 8) }} />
      <div style={{ position: 'absolute', left: TX, top, width: NW, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, Math.min(...s) - 4, 8) }}>{k}</div>
      {v.map((t, j) =>
        t === null ? null : (
          <div key={j} style={{ position: 'absolute', left: colCx(j) - CW / 2, top, width: CW, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: red && j === 3 ? C.red : VCOL[j], transform: `scale(${pop(f, s[j])})`, opacity: f >= s[j] ? 1 : 0 }}>{t}</div>
        ),
      )}
    </>
  );
};
const CellHl: React.FC<{ k: number; j: number; c: string; from: number; to?: number; extra?: number }> = ({ k, j, c, from, to = INF, extra = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 8) * (1 - ease(f, to, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: colCx(j) - (CW - 8) / 2, top: rowTop(k, extra) + 4, width: CW - 8, height: 72, borderRadius: 14, border: `6px solid ${c}`, boxSizing: 'border-box', background: `${c}22`, opacity: o }} />;
};
const TArrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; from: number; to?: number }> = ({ x1, y1, x2, y2, from, to = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 12);
  const o = p * (1 - ease(f, to, 8));
  if (o <= 0) return null;
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const a1 = ang + 2.6;
  const a2 = ang - 2.6;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <path d={`M ${x1} ${y1} L ${ex} ${ey}`} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${ex} ${ey} L ${ex + 24 * Math.cos(a1)} ${ey + 24 * Math.sin(a1)} M ${ex} ${ey} L ${ex + 24 * Math.cos(a2)} ${ey + 24 * Math.sin(a2)}`} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

// ---------- pills ----------

const Pills: React.FC<{ y: number; start: number; q?: { from: number }; nums?: { l: number; r: number }; win?: number; out?: number }> = ({ y, start, q, nums, win, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const w = win !== undefined ? ease(f, win, 10) : 0;
  const pill = (label: string, cx: number, col: string, winner: boolean) => (
    <div style={{ position: 'absolute', left: cx - 290, top: y, width: 580, textAlign: 'center', background: col, color: '#fff', borderRadius: 999, padding: '16px 0', fontSize: 56, fontWeight: 900, boxShadow: winner && w > 0 ? `0 0 ${40 * w}px ${C.green}` : '0 6px 16px rgba(30,40,80,0.12)', border: winner && w > 0 ? `8px solid ${C.green}` : '8px solid transparent', boxSizing: 'border-box' }}>{label}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {pill('No neighbors', 560, C.violet, true)}
      {pill('No sum of 13', 1360, C.blue, false)}
      {q && <div style={{ position: 'absolute', left: 860, width: 200, textAlign: 'center', top: y - 30, fontSize: 130, fontWeight: 900, color: C.amber, transform: `scale(${1 + 0.1 * Math.sin(Math.max(0, f - q.from) / 5)})`, opacity: ease(f, q.from, 10) }}>?</div>}
      {nums && (
        <>
          <Tag x={560} y={y + 125} start={nums.l} center w={500} size={96} color={C.violet}>377</Tag>
          <Tag x={1360} y={y + 125} start={nums.r} center w={500} size={96} color={C.blue}>729</Tag>
          <Tag x={960} y={y + 115} start={nums.r + 6} center w={200} size={110} color={C.ink}>&lt;</Tag>
        </>
      )}
      {win !== undefined && <Tag x={560} y={y + 270} start={win + 10} center w={600} size={56} color={GREEN_D}>stricter!</Tag>}
    </div>
  );
};

// ---------- scenes ----------

const row12 = (st: (n: number) => St, op?: (n: number) => number) => <Boxes12 pTop={0} st={st} op={op} />;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a34 = at(scene, 0, 0.18);
  const a58 = at(scene, 0, 0.45);
  const st = (n: number): St => ((n === 3 || n === 4) && f >= a34 + 8) || ((n === 5 || n === 8) && f >= a58 + 8) ? 'red' : 'plain';
  return (
    <>
      <Boxes12 pTop={0} st={st} />
      <Arc x1={rowX(3)} x2={rowX(4)} y={265} dir={-1} h={110} start={a34} tag="+1" />
      <Arc x1={rowX(5)} x2={rowX(8)} y={395} dir={1} h={150} start={a58} tag="= 13" />
      <Pills y={640} start={at(scene, 0, 0.7)} q={{ from: at(scene, 1, 0.1) }} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Boxes12 pTop={0} st={() => 'plain'} cell={84} dy={-170} />
    <QuestionCard x={100} y={250} w={1720} size={52} start={at(scene, 0, 0)} />
    <ChoiceRow x={110} y={640} size={56} start={(i) => at(scene, 2, 0.1 + i * 0.12)} />
  </>
);

const PauseScene = (seconds: number, variant?: boolean): SceneComponent => ({ scene }) => (
  <>
    {variant ? <VariantCard x={60} y={170} w={1330} size={42} start={-100} /> : <QuestionCard x={60} y={150} w={1330} size={40} start={-100} />}
    {!variant && <ChoiceRow x={60} y={470} size={46} gap={14} start={() => -100} />}
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const a34 = at(scene, 0, 0.12);
  const a58 = at(scene, 0, 0.5);
  const st = (n: number): St => ((n === 3 || n === 4) && f0(a34)) || ((n === 5 || n === 8) && f0(a58)) ? 'red' : 'plain';
  const f = useCurrentFrame();
  const f0 = (a: number) => f >= a + 8;
  const xs = (n: number) => rowX(n) + 65;
  return (
    <>
      <Boxes12 pTop={0} st={st} />
      <Arc x1={rowX(3)} x2={rowX(4)} y={265} dir={-1} h={110} start={a34} tag="+1" />
      <Arc x1={rowX(5)} x2={rowX(8)} y={395} dir={1} h={150} start={a58} tag="5 + 8 = 13" tagSize={56} />
      <Mk kind="no" x={xs(4)} y={265} start={a34 + 14} />
      <Mk kind="no" x={xs(8)} y={265} start={a58 + 14} />
      <EmptyChip x={620} y={660} start={at(scene, 1, 0.45)} />
      <Mk kind="ok" x={560} y={705} start={at(scene, 1, 0.7)} size={80} />
    </>
  );
};

const Ladder1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = at(scene, 1, 0.22);
  const pTop = ease(f, m, 34);
  const pBot = ease(f, m + 26, 40);
  // line 2: the six column sums, one at a time
  const t2 = [0.14, 0.32, 0.46, 0.57, 0.67, 0.76].map((t) => at(scene, 2, t));
  const cur = t2.reduce((r, a, i) => (f >= a ? i + 1 : r), 0);
  const eqEnd = at(scene, 2, 0.97);
  const hot = (n: number) => {
    const k = n <= 6 ? n : 13 - n;
    return cur === k && f < eqEnd;
  };
  const st = (n: number): St => {
    const k = n <= 6 ? n : 13 - n;
    if (f >= at(scene, 3, 0.55) && (n === 2 || n === 11)) return 'red';
    return hot(n) ? 'amber' : 'plain';
  };
  const ladderOn = pBot > 0.9;
  return (
    <>
      <Boxes12 pTop={pTop} pBot={pBot} st={st} />
      {range(6).map((i) => (
        <Lab13 key={i} k={i + 1} start={t2[i]} />
      ))}
      {cur > 0 && f < eqEnd && <Eq x={860} y={150} tex={`${cur}+${13 - cur}=13`} start={t2[cur - 1]} size={76} center w={800} color={C.violet} key={cur} />}
      <ColRect k={2} start={at(scene, 3, 0.2)} dashed fill="transparent" />
      <Tag x={colX(2)} y={168} start={at(scene, 3, 0.25)} center w={400} size={56} color={C.violet}>pick ≤ 1</Tag>
      <Bridge {...brV(2)} v start={at(scene, 3, 0.5)} />
      <Mk kind="no" x={colX(2) + 70 - 4} y={TY - 70 + 4} start={at(scene, 3, 0.55)} size={52} />
      <Mk kind="no" x={colX(2) + 70 - 4} y={BY - 70 + 4} start={at(scene, 3, 0.62)} size={52} />
      {ladderOn ? null : null}
    </>
  );
};

/** Plain ladder at full size with the 13 labels (the shared figure from sol1-touch on). */
const LadderFig: React.FC<{ st: (n: number) => St; op?: (n: number) => number; labels?: boolean }> = ({ st, op, labels = true }) => (
  <>
    <Boxes12 pTop={1} st={st} op={op} />
    {labels && range(6).map((i) => <Lab13 key={i} k={i + 1} start={-100} />)}
  </>
);

const Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const topPairs = [1, 2, 3, 4, 5]; // between col k and k+1, top row
  const sweepA = at(scene, 0, 0.55);
  const sweepB = at(scene, 1, 0.5);
  const diag = at(scene, 3, 0.7);
  const st = (n: number): St => {
    if (f >= at(scene, 2, 0.15) && f < at(scene, 3, 0) && (n === 6 || n === 7)) return 'red';
    if (f >= diag && (n === 1 || n === 11)) return 'green';
    if (f >= at(scene, 0, 0.3) && f < at(scene, 0, 0.9) && (n === 1 || n === 2)) return 'red';
    if (f >= at(scene, 1, 0.2) && f < at(scene, 1, 0.8) && (n === 7 || n === 8)) return 'red';
    return 'plain';
  };
  return (
    <>
      <LadderFig st={st} />
      <Bridge {...brH(1, TY)} start={at(scene, 0, 0.3)} />
      {topPairs.slice(1).map((k, i) => (
        <Bridge key={`t${k}`} {...brH(k, TY)} start={sweepA + i * 14} op={0.45} />
      ))}
      <Bridge {...brH(5, BY)} start={at(scene, 1, 0.2)} />
      {[4, 3, 2, 1].map((k, i) => (
        <Bridge key={`b${k}`} {...brH(k, BY)} start={sweepB + i * 12} op={0.45} />
      ))}
      <Bridge {...brV(6)} v start={at(scene, 2, 0.15)} />
      <Tag x={colX(6) + 120} y={380} start={at(scene, 2, 0.4)} size={44} color={C.red} out={at(scene, 3, 0)}>already banned</Tag>
      <Fx a={at(scene, 3, 0.05)}>
        <div style={{ position: 'absolute', left: 330, top: 690, width: 1260, height: 110, borderRadius: 30, background: C.card, border: `5px solid ${C.red}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
          Never pick two boxes that touch
        </div>
      </Fx>
      <Tag x={colX(1) + 190} y={190} start={diag + 4} size={44} color={GREEN_D}>diagonal 1 and 11: fine</Tag>
      <Mk kind="ok" x={colX(2) + 66} y={BY - 66} start={diag + 6} size={52} />
      <Fx a={at(scene, 4, 0.2)}>
        <div style={{ position: 'absolute', left: 1400, top: 300, width: 480, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.violet }}>6 columns</div>
        <div style={{ position: 'absolute', left: 1400, top: 410, width: 480, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted }}>a ladder</div>
      </Fx>
      <Fx a={at(scene, 4, 0.3)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 380 262 H 1340 M 380 558 H 1340" stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={0.35} />
        </svg>
      </Fx>
    </>
  );
};

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.35);
  const t2 = at(scene, 0, 0.55);
  const t3 = at(scene, 0, 0.75);
  const st = (n: number): St => {
    if (n === 1) return pick(f, [[t1, 'green'], [t2, 'plain']]);
    if (n === 12) return pick(f, [[t2, 'green'], [t3, 'plain']]);
    return 'plain';
  };
  const label = f >= t3 ? 'nothing' : f >= t2 ? 'bottom' : f >= t1 ? 'top' : '';
  return (
    <>
      <LadderFig st={st} op={(n) => (n === 1 || n === 12 ? 1 : 0.3)} />
      {label && <Tag key={label} x={colX(1)} y={168} start={label === 'top' ? t1 : label === 'bottom' ? t2 : t3} center w={400} size={56} color={C.violet}>{label}</Tag>}
      <TableHead start={at(scene, 1, 0)} />
      <TRow k={1} v={['1', '1', '1', '3']} s={[at(scene, 1, 0.22), at(scene, 1, 0.34), at(scene, 1, 0.46), at(scene, 1, 0.78)]} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 90;
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const st = (n: number): St => {
    if (f < l1) {
      if (n === 2) return 'green';
      if (n === 1) return f >= at(scene, 0, 0.45) ? 'red' : 'plain';
      if (n === 12) return f >= at(scene, 0, 0.6) ? 'amber' : 'plain';
    } else if (f < l2) {
      if (n === 11) return 'green';
      if (n === 12) return f >= at(scene, 1, 0.45) ? 'red' : 'plain';
      if (n === 1) return f >= at(scene, 1, 0.6) ? 'amber' : 'plain';
    } else if (f < l3) {
      if (n === 1 || n === 12) return f >= at(scene, 2, 0.5) ? 'amber' : 'plain';
      if (n === 2 || n === 11) return 'dash';
    }
    return 'plain';
  };
  const dim = (n: number) => ((n <= 2 || n >= 11) ? 1 : 0.25);
  const rule = f < l1 ? 'Top ← Bottom + Empty' : f < l2 ? 'Bottom ← Top + Empty' : 'Empty ← old Total';
  const ruleFrom = f < l1 ? at(scene, 0, 0.05) : f < l2 ? l1 + 4 : l2 + 4;
  const EX = 70; // row 2 sits lower here, so the arrows have room
  const sy = rowTop(1) + 80;
  const ty = rowTop(2, EX);
  return (
    <>
      <LadderFig st={st} op={dim} labels={false} />
      <Tag key={rule} x={colX(1) + 400} y={168} start={ruleFrom} center w={1000} size={58} color={C.violet}>{rule}</Tag>
      <Mk kind="no" x={colX(1) + 66} y={TY - 66} start={at(scene, 0, 0.45) + 4} size={52} out={l1} />
      <Mk kind="no" x={colX(1) + 66} y={BY - 66} start={at(scene, 1, 0.45) + 4} size={52} out={l2} />
      <Tag x={colX(1)} y={600} start={at(scene, 0, 0.5)} center w={500} size={44} color={C.red} out={l1}>top 1 touches top 2</Tag>
      <Tag x={colX(1)} y={600} start={at(scene, 1, 0.5)} center w={500} size={44} color={C.red} out={l2}>bottom 12 touches 11</Tag>
      <Tag x={colX(1)} y={600} start={at(scene, 2, 0.5)} center w={500} size={44} color={GREEN_D} out={l3}>column 1: anything</Tag>
      <TableHead start={-100} />
      <TRow k={1} v={['1', '1', '1', '3']} s={[-100, -100, -100, -100]} />
      {/* line 0: Top <- Bottom + Empty */}
      <CellHl k={1} j={1} c={C.amber} from={at(scene, 0, 0.3)} to={l1} />
      <CellHl k={1} j={2} c={C.amber} from={at(scene, 0, 0.4)} to={l1} />
      <CellHl k={2} j={0} c={C.green} from={at(scene, 0, 0.5)} to={l1} extra={EX} />
      <TArrow x1={colCx(1)} y1={sy} x2={colCx(0)} y2={ty} from={at(scene, 0, 0.55)} to={l1} />
      <TArrow x1={colCx(2)} y1={sy} x2={colCx(0)} y2={ty} from={at(scene, 0, 0.62)} to={l1} />
      {/* line 1: Bottom <- Top + Empty */}
      <CellHl k={1} j={0} c={C.amber} from={at(scene, 1, 0.3)} to={l2} />
      <CellHl k={1} j={2} c={C.amber} from={at(scene, 1, 0.38)} to={l2} />
      <CellHl k={2} j={1} c={C.green} from={at(scene, 1, 0.5)} to={l2} extra={EX} />
      <TArrow x1={colCx(0)} y1={sy} x2={colCx(1)} y2={ty} from={at(scene, 1, 0.55)} to={l2} />
      <TArrow x1={colCx(2)} y1={sy} x2={colCx(1)} y2={ty} from={at(scene, 1, 0.62)} to={l2} />
      {/* line 2: Empty <- old Total */}
      <CellHl k={1} j={3} c={C.amber} from={at(scene, 2, 0.3)} to={l3} />
      <CellHl k={2} j={2} c={C.green} from={at(scene, 2, 0.45)} to={l3} extra={EX} />
      <TArrow x1={colCx(3)} y1={sy} x2={colCx(2)} y2={ty} from={at(scene, 2, 0.55)} to={l3} />
      {/* line 3: the numbers */}
      <TRow k={2} extra={EX} v={['2', '2', '3', '7']} s={[at(scene, 3, 0.22), at(scene, 3, 0.4), at(scene, 3, 0.58), at(scene, 3, 0.85)]} />
      <Tag x={TX} y={ty + 100} start={at(scene, 3, 0.2)} size={46} color={C.primary} w={TW}>Top: 1 + 1 = 2</Tag>
      <Tag x={TX} y={ty + 160} start={at(scene, 3, 0.38)} size={46} color={C.blue} w={TW}>Bottom: 1 + 1 = 2</Tag>
      <Tag x={TX} y={ty + 220} start={at(scene, 3, 0.56)} size={46} color={C.muted} w={TW}>Empty: all 3</Tag>
    </>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ks = [at(scene, 0, 0), at(scene, 1, 0), at(scene, 2, 0), at(scene, 3, 0)]; // rows 3..6 start
  const lit = ks.reduce((r, a, i) => (f >= a ? i + 3 : r), 2); // columns lit so far
  const tot = at(scene, 4, 0.5);
  const ans = at(scene, 4, 0.88);
  return (
    <>
      <LadderFig st={() => 'plain'} labels={false} />
      {range(6).map((i) => (
        <ColRect key={i} k={i + 1} start={i < 2 ? -100 : ks[i - 2] + 6} fill={C.primarySoft} color={C.primary} />
      ))}
      <TableHead start={-100} />
      <TRow k={1} v={['1', '1', '1', '3']} s={[-100, -100, -100, -100]} />
      <TRow k={2} v={['2', '2', '3', '7']} s={[-100, -100, -100, -100]} />
      <TRow k={3} v={['5', '5', '7', '17']} s={[at(scene, 0, 0.1), at(scene, 0, 0.3), at(scene, 0, 0.5), at(scene, 0, 0.7)]} />
      <TRow k={4} v={['12', '12', '17', '41']} s={[at(scene, 1, 0.1), at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.75)]} />
      <TRow k={5} v={['29', '29', '41', '99']} s={[at(scene, 2, 0.1), at(scene, 2, 0.3), at(scene, 2, 0.55), at(scene, 2, 0.8)]} />
      <TRow k={6} v={['70', '70', '99', f >= tot ? '239' : null]} s={[at(scene, 3, 0.1), at(scene, 3, 0.4), at(scene, 3, 0.7), tot]} tint />
      <Tag x={colX(1)} y={600} start={ks[0]} size={46} color={C.muted} w={900}>{`${lit} columns`}</Tag>
      <Answer x={200} y={430} value="239" start={ans} chime={CHIME} />
    </>
  );
};

const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = [3, 7, 17, 41, 99, 239];
  const hl = (i: number): St => {
    if (f >= at(scene, 0, 0.62)) return i === 4 ? 'amber' : i === 3 ? 'violet' : i === 5 ? 'green' : 'plain';
    if (f >= at(scene, 0, 0.3)) return i === 3 ? 'amber' : i === 2 ? 'violet' : i === 4 ? 'plain' : 'plain';
    return i === 5 ? 'green' : 'plain';
  };
  return (
    <>
      {nums.map((n, i) => (
        <Fx key={n} a={-100 + i * 0}>
          <Cell x={310 + i * 260} y={270} s={190} n={n} st={hl(i)} font={n > 99 ? 76 : 84} />
        </Fx>
      ))}
      <Eq x={960} y={420} tex={T`2\times41+17=99`} start={at(scene, 0, 0.3)} size={64} color={C.muted} center out={at(scene, 0, 0.6)} />
      <Eq x={960} y={540} tex={T`2\times99+41=239`} start={at(scene, 0, 0.65)} size={96} color={GREEN_D} center />
    </>
  );
};

// ---- Solution 2

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chosen = [1, 2, 3, 5, 6];
  const cT = [0.25, 0.4, 0.52, 0.68, 0.82].map((t) => at(scene, 0, t));
  const aOn = at(scene, 1, 0.55);
  const bOn = at(scene, 1, 0.85);
  const aFlip = at(scene, 2, 0.2);
  const aBack = at(scene, 2, 0.42);
  const bFlip = at(scene, 2, 0.6);
  const bBack = at(scene, 2, 0.82);
  const st = (n: number): St => {
    if ([1, 11, 3].includes(n)) return within(f, [[aOn, aFlip], [aBack, INF]]) ? 'green' : 'plain';
    if ([12, 2, 10].includes(n)) return within(f, [[aFlip, aBack]]) ? 'green' : 'plain';
    if ([8, 6].includes(n)) return within(f, [[bOn, bFlip], [bBack, INF]]) ? 'green' : 'plain';
    if ([5, 7].includes(n)) return within(f, [[bFlip, bBack]]) ? 'green' : 'plain';
    return 'plain';
  };
  const outline = (x: number, w: number, s: number, label: string) => (
    <Fx a={s}>
      <div style={{ position: 'absolute', left: x, top: 236, width: w, height: 348, borderRadius: 28, border: `7px solid ${C.violet}`, boxSizing: 'border-box' }} />
      <Tag x={x + w / 2} y={168} start={s + 4} center w={300} size={52} color={C.violet}>{label}</Tag>
    </Fx>
  );
  return (
    <>
      {chosen.map((k, i) => (
        <ColRect key={k} k={k} start={cT[i]} />
      ))}
      <LadderFig st={st} labels={false} />
      {outline(386, 468, at(scene, 1, 0.1), 'block A')}
      {outline(1026, 308, at(scene, 1, 0.18), 'block B')}
      <Tag x={620} y={600} start={at(scene, 2, 0.32)} center w={300} size={64} color={C.violet}>×2</Tag>
      <Tag x={1180} y={600} start={at(scene, 2, 0.72)} center w={300} size={64} color={C.violet}>×2</Tag>
      <Tag x={940} y={168} start={at(scene, 1, 0.05)} center w={200} size={44} color={C.muted}>empty</Tag>
      <Tag x={860} y={700} start={at(scene, 3, 0.45)} center w={1000} size={64} color={C.violet}>2 × 2 = 4 ways</Tag>
      <Fx a={at(scene, 3, 0.15)}>
        <Tag x={1640} y={270} start={at(scene, 3, 0.15)} center w={480} size={44} color={C.muted}>one valid subset</Tag>
        <Eq x={1640} y={340} tex={T`\{1,3,6,8,11\}`} start={at(scene, 3, 0.2)} size={52} color={GREEN_D} center w={500} />
      </Fx>
    </>
  );
};

const gapX = (g: number) => 380 + 160 * g;
const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // line 1: slide one block through every run
  const a = at(scene, 1, 0.22);
  const b = at(scene, 1, 0.82);
  const step = (b - a) / 21;
  const placements: { L: number; s: number }[] = [];
  for (let L = 1; L <= 6; L++) for (let s = 1; s <= 7 - L; s++) placements.push({ L, s });
  const idx = Math.max(0, Math.min(20, Math.floor((f - a) / step)));
  const cur = placements[idx];
  const sliding = f >= a && f < b + step * 1.5;
  const cum = [6, 11, 15, 18, 20, 21];
  const doneLens = cum.filter((c) => f >= a + c * step).length;
  const sumTex = [6, 5, 4, 3, 2, 1].slice(0, doneLens).join('+') + (doneLens === 6 ? '=21' : '');
  const sameLen = placements.slice(0, idx).filter((p) => p.L === cur.L);
  const blk = (s: number, L: number, fill: string, border?: string) => (
    <div style={{ position: 'absolute', left: colX(s) - 78, top: 245, width: 160 * L - 4, height: 330, borderRadius: 24, background: fill, border: border ? `7px solid ${border}` : 'none', boxSizing: 'border-box' }} />
  );
  const gapBlock = (g1: number, g2: number, from: number, out: number) => (
    <Fx a={from} b={out}>
      <div style={{ position: 'absolute', left: gapX(g1) + 6, top: 245, width: gapX(g2) - gapX(g1) - 12, height: 330, borderRadius: 24, background: C.violetSoft, border: `7px solid ${C.violet}`, boxSizing: 'border-box' }} />
    </Fx>
  );
  // gap ticks: lit ranges
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const lit = (g: number): boolean => {
    if ([0, 3].includes(g)) return f >= at(scene, 3, g === 0 ? 0.3 : 0.45) && f < l4;
    if ([0, 2, 3, 6].includes(g)) return f >= at(scene, 4, [0, 2, 3, 6].indexOf(g) * 0.12 + 0.08) && f < l5;
    if ([0, 1, 2, 3, 4, 6].includes(g)) return f >= at(scene, 5, [0, 1, 2, 3, 4, 6].indexOf(g) * 0.08 + 0.08);
    return false;
  };
  const tallyY = [300, 390, 480, 570];
  const tally = (i: number, label: string, v: string, s: number) => (
    <Fx a={s}>
      <div style={{ position: 'absolute', left: 1400, top: tallyY[i], width: 480, height: 76, borderRadius: 18, background: C.card, border: `3px solid ${C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12, fontSize: 40, fontWeight: 800 }}>
        <span style={{ width: 250, color: C.muted }}>{label}</span>
        <span style={{ fontSize: 52, fontWeight: 900, color: C.ink }}>{v}</span>
      </div>
    </Fx>
  );
  return (
    <>
      <LadderFig st={() => 'plain'} labels={false} />
      {/* line 1: the sliding block */}
      <Fx a={a} b={at(scene, 2, 0.1)}>
        {sliding && sameLen.map((p, i) => <div key={i}>{blk(p.s, p.L, 'rgba(123,97,255,0.12)')}</div>)}
        {sliding && blk(cur.s, cur.L, 'rgba(123,97,255,0.2)', C.violet)}
        <Tag x={860} y={596} start={a} center w={900} size={48} color={C.violet}>{`blocks ${cur.L} wide: ${7 - cur.L} ${7 - cur.L === 1 ? 'spot' : 'spots'}`}</Tag>
        <Eq x={860} y={680} tex={sumTex || '0'} start={a} size={72} center w={1000} color={doneLens === 6 ? GREEN_D : C.ink} />
      </Fx>
      {/* line 2: the seven gaps */}
      {range(7).map((g) => (
        <Fx key={g} a={at(scene, 2, 0.1 + g * 0.09)}>
          <div style={{ position: 'absolute', left: gapX(g) - 5, top: 250, width: 10, height: 320, borderRadius: 5, background: lit(g) ? C.violet : '#b8bdd0' }} />
          <div style={{ position: 'absolute', left: gapX(g) - 40, width: 80, textAlign: 'center', top: 585, fontSize: 48, fontWeight: 900, color: lit(g) ? C.violet : C.muted }}>{g}</div>
        </Fx>
      ))}
      {gapBlock(0, 3, at(scene, 3, 0.6), l4)}
      {gapBlock(0, 2, at(scene, 4, 0.55), l5)}
      {gapBlock(3, 6, at(scene, 4, 0.55), l5)}
      {gapBlock(0, 1, at(scene, 5, 0.6), INF)}
      {gapBlock(2, 3, at(scene, 5, 0.6), INF)}
      {gapBlock(4, 6, at(scene, 5, 0.6), INF)}
      <Tag x={860} y={680} start={at(scene, 3, 0.7)} center w={1000} size={52} color={C.violet} out={l4}>gaps 0 and 3: one block</Tag>
      <Eq x={860} y={670} tex={T`\binom{7}{4}=35`} start={at(scene, 4, 0.5)} size={80} center w={1000} out={l5} />
      <Fx a={at(scene, 5, 0.1)}>
        <Tag x={gapX(5)} y={640} start={at(scene, 5, 0.5)} center w={300} size={44} color={C.red}>skip</Tag>
      </Fx>
      <Tag x={860} y={690} start={at(scene, 5, 0.72)} center w={1000} size={72} color={C.violet}>7 ways</Tag>
      {tally(0, '0 blocks', '1', at(scene, 0, 0.5))}
      {tally(1, '1 block', '21', at(scene, 1, 0.9))}
      {tally(2, '2 blocks', '35', at(scene, 4, 0.7))}
      {tally(3, '3 blocks', '7', at(scene, 5, 0.85))}
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const piece = (tex: string, s: number) => (
    <div style={{ ...fadeUp(f, s), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={84} />
    </div>
  );
  const card = (x: number, c: string, title: string, sub: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 580, width: 800, height: 170, borderRadius: 28, background: C.card, border: `5px solid ${c}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, ...fadeUp(f, s) }}>
      <div style={{ fontSize: 58, fontWeight: 900, color: c }}>{title}</div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{sub}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 190, display: 'flex', justifyContent: 'flex-start', paddingLeft: 370, gap: 20 }}>
        {piece(T`1+21\times2`, at(scene, 0, 0.2))}
        {piece(T`{}+35\times4+{}7\times8`, at(scene, 1, 0.1))}
      </div>
      <Eq x={960} y={350} tex={T`=1+42+140+56=239`} start={at(scene, 2, 0.3)} size={92} color={GREEN_D} center />
      {card(100, C.violet, 'Table', 'good for long ladders', at(scene, 3, 0.35))}
      {card(1020, C.primary, 'Blocks', 'a check you can see', at(scene, 3, 0.6))}
    </>
  );
};

// ---- Traps

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const st = (n: number): St => {
    if (f >= l(1) && f < l(2) && (n === 5 || n === 8)) return 'green';
    if (f >= l(3) && f < l(4) && (n === 1 || n === 2)) return 'green';
    return 'plain';
  };
  return (
    <>
      <Fx a={l(0)} b={l(1)}>
        <Tag x={960} y={120} start={l(0) + 4} center w={1400} size={56} color={C.red}>Choice B</Tag>
        <Eq x={960} y={230} tex={T`239-1=238`} start={at(scene, 0, 0.45)} size={120} color={C.red} center />
        <EmptyChip x={620} y={500} start={at(scene, 0, 0.4)} cross={at(scene, 0, 0.7)} size={72} />
      </Fx>
      <Fx a={l(1)} b={l(4)}>
        <Boxes12 pTop={1} st={st} />
        <ColRect k={5} start={-100} out={l(2)} dashed fill="transparent" color={C.red} />
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <ColRect key={k} k={k} start={l(2) + 4} out={l(3)} dashed fill="transparent" color={C.violet} />
        ))}
      </Fx>
      <Fx a={l(1)} b={l(2)}>
        <Tag x={960} y={120} start={l(1) + 4} center w={1600} size={64} color={C.red}>377: neighbor rule only</Tag>
      </Fx>
      <Fx a={l(2)} b={l(4)}>
        <Tag x={960} y={120} start={l(2) + 4} center w={1600} size={64} color={C.red}>729: thirteen rule only</Tag>
      </Fx>
      <Bridge {...brV(5)} v start={at(scene, 1, 0.55)} out={l(2)} />
      <Mk kind="no" x={colX(5) + 66} y={(TY + BY) / 2} start={at(scene, 1, 0.6)} out={l(2)} />
      <Bridge {...brH(1, TY)} start={at(scene, 3, 0.55)} out={l(4)} />
      <Mk kind="no" x={colX(1) + 80} y={TY - 80} start={at(scene, 3, 0.6)} out={l(4)} />
      <Eq x={960} y={620} tex={T`3\times3\times3\times3\times3\times3=3^6=729`} start={at(scene, 3, 0.2)} size={72} color={C.red} center out={l(4)} />
      <Pills y={330} start={l(4) + 4} q={undefined} nums={{ l: at(scene, 4, 0.5), r: at(scene, 4, 0.58) }} win={at(scene, 4, 0.66)} out={l(5)} />
      <Fx a={l(5)}>
        <Tag x={960} y={120} start={l(5) + 4} center w={1600} size={56} color={C.red}>Choice A: stopped one column early</Tag>
        {[3, 7, 17, 41, 99].map((n, i) => (
          <Cell key={n} x={310 + i * 220} y={370} s={180} n={n} st={i === 4 ? 'red' : 'plain'} font={72} />
        ))}
        <div style={{ position: 'absolute', left: 310 + 4 * 220 + 118, top: 270, width: 8, height: 200, borderRadius: 4, background: C.red }} />
        <Cell x={310 + 5 * 220} y={370} s={180} n="?" st="dash" font={80} />
        <Tag x={310 + 4 * 220} y={500} start={at(scene, 5, 0.5)} center w={500} size={48} color={C.red}>the table stops at 99</Tag>
      </Fx>
    </>
  );
};

// ---- Variant

const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard x={100} y={190} w={1720} size={54} start={at(scene, 0, 0.1)} />
      {range(8).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 260 + i * 180, top: 520, ...fadeUp(f, at(scene, 1, 0.1 + i * 0.05)) }}>
          <div style={{ width: 150, height: 150, borderRadius: 26, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900 }}>{i + 1}</div>
        </div>
      ))}
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vx = (k: number) => 720 + 160 * (k - 1);
  const top = [1, 2, 3, 4];
  const bot = [8, 7, 6, 5];
  const totals = ['3', '7', '17', '41'];
  return (
    <>
      {top.map((n, i) => (
        <Cell key={n} x={vx(i + 1)} y={270} s={130} n={n} font={68} op={ease(f, at(scene, 0, 0.1 + i * 0.08), 8)} />
      ))}
      {bot.map((n, i) => (
        <Cell key={n} x={vx(i + 1)} y={420} s={130} n={n} font={68} op={ease(f, at(scene, 0, 0.35 + i * 0.08), 8)} />
      ))}
      {range(4).map((i) => (
        <Tag key={i} x={vx(i + 1)} y={496} start={at(scene, 0, 0.7 + i * 0.05)} center w={150} size={54} color={C.muted}>= 9</Tag>
      ))}
      {totals.map((t, i) => (
        <Fx key={t} a={at(scene, 1, 0.3 + i * 0.17)}>
          <Cell x={vx(i + 1)} y={640} s={110} n={t} font={t.length > 2 ? 52 : 60} st={i === 3 ? 'green' : 'plain'} />
        </Fx>
      ))}
      <Tag x={vx(1) - 330} y={615} start={at(scene, 1, 0.1)} size={44} color={C.muted} w={200}>totals</Tag>
      <Eq x={960} y={730} tex={T`1+10\times2+5\times4=41`} start={at(scene, 2, 0.45)} size={72} color={GREEN_D} center />
      <Eq x={1560} y={220} tex={T`\dbinom{5}{2}=10`} start={at(scene, 2, 0.5)} size={68} center w={400} />
      <Eq x={1560} y={440} tex={T`\dbinom{5}{4}=5`} start={at(scene, 2, 0.75)} size={68} center w={400} />
      <Answer x={260} y={400} value="41" start={at(scene, 3, 0.85)} chime={CHIME} />
    </>
  );
};

// ---- Recap

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = at(scene, 0, 0.35);
  const pT = ease(f, m, 34);
  const pB = ease(f, m + 24, 40);
  return (
    <>
      <Boxes12 pTop={pT} pBot={pB} st={() => 'plain'} />
      <Tag x={860} y={640} start={at(scene, 1, 0.15)} center w={1200} size={60} color={C.violet}>sum 13 → columns</Tag>
      <Tag x={860} y={740} start={at(scene, 1, 0.55)} center w={1200} size={60} color={GREEN_D}>neighbors → side by side</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-ladder': Ladder1,
  'sol1-touch': Touch,
  'sol1-first': First,
  'sol1-rule': Rule,
  'sol1-table': TableScene,
  'sol1-pattern': Pattern,
  'sol2-blocks': Blocks,
  'sol2-gaps': Gaps,
  'sol2-total': Total,
  traps: Traps,
  'var-q': VarQ,
  try2: PauseScene(5, true),
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 2 x 6 ladder with the two red links, no answer.
export const Thumb: React.FC = () => {
  const S = 86;
  const G = 14;
  const RG = 56;
  const W = 6 * S + 5 * G;
  const top = [1, 2, 3, 4, 5, 6];
  const bot = [12, 11, 10, 9, 8, 7];
  const cell = (n: number, x: number, y: number) => (
    <div key={n} style={{ position: 'absolute', left: x, top: y, width: S, height: S, borderRadius: 18, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{n}</div>
  );
  const cx = (k: number) => k * (S + G);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Rule Is', <span key="s" style={{ color: C.red }}>Stricter?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
        <div style={{ position: 'absolute', left: (660 - W) / 2, top: 200, width: W, height: 2 * S + RG }}>
          {top.map((n, k) => cell(n, cx(k), 0))}
          {bot.map((n, k) => cell(n, cx(k), S + RG))}
          <div style={{ position: 'absolute', left: cx(2) + S - 14, top: S / 2 - 18, width: G + 28, height: 36, borderRadius: 16, background: C.red }} />
          <div style={{ position: 'absolute', left: cx(4) + S / 2 - 18, top: S - 10, width: 36, height: RG + 20, borderRadius: 16, background: C.red }} />
          <div style={{ position: 'absolute', left: cx(2) + S - 60, top: -70, width: G + 120, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.red }}>+1</div>
          <div style={{ position: 'absolute', left: cx(4) - 50, top: 2 * S + RG + 8, width: S + 100, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>= 13</div>
        </div>
      </div>
    </ThumbFrame>
  );
};
