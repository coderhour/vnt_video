import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-spread-out-even-count';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const CHOICES = ['2091', '3382', '3383', '3384', '5473'];
const GREEN_D = '#0f7a37';
const INF = 1e6;

type St = 'plain' | 'green' | 'red' | 'violet' | 'amber' | 'grey' | 'dash' | 'flip';
const STY: Record<St, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  plain: { bg: C.card, bd: C.line, fg: C.ink },
  green: { bg: C.primary, bd: C.primary, fg: '#fff' },
  flip: { bg: C.primary, bd: C.violet, fg: '#fff' },
  red: { bg: '#fde8e8', bd: C.red, fg: C.red },
  violet: { bg: C.violetSoft, bd: C.violet, fg: C.ink },
  amber: { bg: '#fff3d6', bd: C.amber, fg: C.ink },
  grey: { bg: '#eceef4', bd: C.line, fg: C.muted },
  dash: { bg: 'transparent', bd: '#c7cbd8', fg: '#c7cbd8', dash: true },
};
const pick = (f: number, seq: [number, St][], def: St = 'plain'): St => {
  let r = def;
  for (const [a, s] of seq) if (f >= a) r = s;
  return r;
};
const sm = (x: number) => {
  const e = Math.max(0, Math.min(1, x));
  return e * e * (3 - 2 * e);
};

/** Centre x of cell i (1-based) in the 18-cell row, and in the 15-cell row. */
const px = (i: number) => 195 + 90 * (i - 1);
const vx = (i: number) => 285 + 90 * (i - 1);
const RY = 260;

const Cell: React.FC<{ x: number; y: number; s?: number; n: number | string; st?: St; op?: number; font?: number }> = ({ x, y, s = 80, n, st = 'plain', op = 1, font }) => {
  const y0 = STY[st];
  const ring = st === 'flip' ? `0 0 0 6px ${C.violetSoft}, 0 6px 18px rgba(123,97,255,0.45)` : st === 'green' ? '0 6px 18px rgba(12,194,129,0.35)' : '0 3px 10px rgba(30,40,80,0.06)';
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: s * 0.17, boxSizing: 'border-box', background: y0.bg, border: `${Math.max(4, s * 0.05)}px ${y0.dash ? 'dashed' : 'solid'} ${y0.bd}`, color: y0.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font ?? s * 0.55, fontWeight: 900, opacity: op, boxShadow: ring }}>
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

const Sfx: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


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

// ---------- shared pieces ----------

/** The number row (18 cells, or 15 for the variant). `st` gives each cell's state at the current frame. */
const NumRow: React.FC<{ n?: number; xf?: (i: number) => number; y?: number; st: (i: number) => St; s?: number; op?: number; start?: number; font?: number }> = ({ n = 18, xf = px, y = RY, st, s = 80, op = 1, start = -100, font = 44 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 10) * op;
  if (e <= 0) return null;
  return (
    <>
      {range(n).map((i) => (
        <Cell key={i} x={xf(i + 1)} y={y} s={s} n={i + 1} st={st(i + 1)} op={e} font={font} />
      ))}
    </>
  );
};

/** A red neighbour link across the gap between cell i and i + 1 (with a cross). */
const Link: React.FC<{ i: number; xf?: (i: number) => number; y?: number; start: number; out?: number }> = ({ i, xf = px, y = RY, start, out }) => (
  <>
    <Bridge x={(xf(i) + xf(i + 1)) / 2} y={y} start={start} out={out} />
    <Mk kind="no" x={(xf(i) + xf(i + 1)) / 2} y={y - 66} start={start + 6} size={52} out={out} />
  </>
);

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; out?: number; border?: string; bg?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 52, out, border = C.line, bg = C.card, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) ${s.transform ?? ''}`, opacity: o, background: bg, border: `5px solid ${border}`, borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

/** Balance scale. tilt > 0: the left pan ("even") is lower. */
const Scale: React.FC<{ cx: number; cy: number; tilt: number; start: number; out?: number; q?: boolean; L?: number; h?: number }> = ({ cx, cy, tilt, start, out, q, L = 260, h = 190 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const a = (tilt * Math.PI) / 180;
  const lx = cx - L * Math.cos(a);
  const ly = cy + L * Math.sin(a);
  const rx = cx + L * Math.cos(a);
  const ry = cy - L * Math.sin(a);
  const pan = (x: number, y: number, label: string, col: string) => (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line x1={x} y1={y} x2={x} y2={y + 40} stroke="#9aa1b3" strokeWidth={6} />
      </svg>
      <div style={{ position: 'absolute', left: x - 90, top: y + 40, width: 180, height: 84, borderRadius: 22, background: C.card, border: `6px solid ${col}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: o }}>{label}</div>
    </>
  );
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line x1={cx} y1={cy} x2={cx} y2={cy + h} stroke="#9aa1b3" strokeWidth={14} strokeLinecap="round" />
        <line x1={cx - 90} y1={cy + h} x2={cx + 90} y2={cy + h} stroke="#9aa1b3" strokeWidth={14} strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#5b6275" strokeWidth={14} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={16} fill="#5b6275" />
      </svg>
      {pan(lx, ly, 'even', C.primary)}
      {pan(rx, ry, 'odd', C.violet)}
      {q && <div style={{ position: 'absolute', left: cx - 60, top: cy - 110, width: 120, textAlign: 'center', fontSize: 88, fontWeight: 900, color: C.amber, opacity: o }}>?</div>}
    </>
  );
};

/** Strip of totals: n = 1..18 in two rows of 9. `val(n)` = frame the value appears (or undefined: empty). */
const TOTALS = [2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765];
const stripPos = (n: number, y1: number, y2: number) => ({ x: 200 + 190 * ((n - 1) % 9), y: n <= 9 ? y1 : y2 });
const Strip: React.FC<{ y1: number; y2: number; val: (n: number) => number | undefined; hl?: (n: number) => St | undefined; start?: number; out?: number; boxLast?: number }> = ({ y1, y2, val, hl, start = -100, out, boxLast }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <>
      {range(18).map((i) => {
        const n = i + 1;
        const p = stripPos(n, y1, y2);
        const v = val(n);
        const shown = v !== undefined && f >= v;
        const h = hl ? hl(n) : undefined;
        const last = n === 18 && boxLast !== undefined && f >= boxLast;
        const bd = last ? C.green : h ? STY[h].bd : C.line;
        const bg = last ? '#e4f8ec' : h ? STY[h].bg : C.card;
        return (
          <div key={n} style={{ position: 'absolute', left: p.x - 88, top: p.y - 52, width: 176, height: 104, borderRadius: 22, boxSizing: 'border-box', background: bg, border: `${last || h ? 7 : 4}px ${shown || h ? 'solid' : 'dashed'} ${bd}`, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: C.muted }}>n = {n}</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: last ? GREEN_D : C.ink, marginTop: 4, opacity: shown ? ease(f, v as number, 8) : 0 }}>{TOTALS[i]}</div>
          </div>
        );
      })}
    </>
  );
};

const SetChip: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; border?: string; out?: number }> = ({ x, y, start, tex, size = 56, color = C.ink, border = C.line, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) ${s.transform ?? ''}`, opacity: o, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '6px 26px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- question / variant cards ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A subset of <Tex tex={T`\{1,2,\dots,18\}`} size={t} /> is <b style={{ color: C.primary }}>spread out</b> if no two of its numbers are consecutive. The empty set counts. How many spread-out subsets have an even number of elements?
    </div>
  );
};
const VariantCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${C.violet}`, ...fadeUp(f, start) }}>
      Same rule, now on <Tex tex={T`\{1,2,\dots,15\}`} size={t} />: how many spread-out subsets have an even number of elements?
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

// ---------- intro: parking spots ----------

const Car: React.FC<{ x: number; y: number; op?: number; tint?: string }> = ({ x, y, op = 1, tint = C.primary }) => (
  <svg width={56} height={72} viewBox="0 0 56 72" style={{ position: 'absolute', left: x - 28, top: y - 36, opacity: op }}>
    <rect x={4} y={2} width={48} height={68} rx={16} fill={tint} />
    <rect x={11} y={16} width={34} height={14} rx={5} fill="#d7f7ea" opacity={0.9} />
    <rect x={11} y={46} width={34} height={10} rx={5} fill="#d7f7ea" opacity={0.7} />
    <rect x={2} y={8} width={6} height={10} rx={3} fill="#333" />
    <rect x={48} y={8} width={6} height={10} rx={3} fill="#333" />
    <rect x={2} y={52} width={6} height={10} rx={3} fill="#333" />
    <rect x={48} y={52} width={6} height={10} rx={3} fill="#333" />
  </svg>
);

const Spots: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <>
    {range(18).map((i) => (
      <div key={i} style={{ position: 'absolute', left: px(i + 1) - 40, top: RY - 40, width: 80, height: 80, boxSizing: 'border-box', background: '#cfd3dc', borderLeft: '5px solid #fff', borderRight: '5px solid #fff', borderRadius: 6, opacity: op }} />
    ))}
    {range(18).map((i) => (
      <div key={i} style={{ position: 'absolute', left: px(i + 1) - 40, top: RY + 60, width: 80, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, opacity: op }}>{i + 1}</div>
    ))}
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cars: [number, number][] = [[2, l(0, 0.12)], [6, l(0, 0.3)], [9, l(0, 0.48)], [15, l(0, 0.64)]];
  const pulse = 1 + 0.07 * Math.sin(Math.max(0, f - l(1, 0.35)) / 4);
  return (
    <>
      <Spots />
      {cars.map(([n, a]) => {
        const e = sm((f - a) / 12);
        return f >= a ? <Car key={n} x={px(n)} y={RY - (1 - e) * 170} op={Math.min(1, e * 3)} /> : null;
      })}
      <Fx a={l(0, 0.82)} b={l(1, 0.05)}>
        <Car x={px(10)} y={RY} op={0.55} tint={C.red} />
      </Fx>
      <Link i={9} start={l(0, 0.86)} out={l(1, 0.05)} />
      <Tag x={960} y={430} start={l(0, 0.88)} center w={900} size={52} color={C.red} out={l(1, 0.05)}>side by side: not allowed</Tag>
      <Chip x={620} y={520} start={l(1, 0.1)} size={80} color={GREEN_D} border={C.primary}>4 cars</Chip>
      <div style={{ position: 'absolute', left: 1100, top: 450, width: 400, textAlign: 'center', transform: `scale(${pulse})`, fontSize: 110, fontWeight: 900, color: C.violet, opacity: ease(f, l(1, 0.4), 10) }}>EVEN?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 6, 22);
  return (
    <>
      <Spots op={1 - m} />
      {range(4).map((k) => [2, 6, 9, 15][k]).map((n) => <Car key={n} x={px(n)} y={RY} op={1 - m} />)}
      <NumRow st={() => 'plain'} op={m} start={0} />
      <QuestionCard x={100} y={380} w={1720} size={46} start={at(scene, 0, 0.05)} />
      <ChoiceRow x={150} y={700} size={52} start={(i) => at(scene, 2, 0.1 + i * 0.12)} />
    </>
  );
};

const PauseScene = (seconds: number, variant?: boolean): SceneComponent => ({ scene }) => (
  <>
    {variant ? <VariantCard x={60} y={170} w={1330} size={42} start={-100} /> : <QuestionCard x={60} y={150} w={1330} size={40} start={-100} />}
    {!variant && <ChoiceRow x={60} y={560} size={44} gap={12} start={() => -100} />}
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const st = (n: number): St =>
    n === 3 ? pick(f, [[l(0, 0.1), 'green']]) : n === 5 ? pick(f, [[l(0, 0.1), 'green'], [l(0, 0.5), 'plain']]) : n === 4 ? pick(f, [[l(0, 0.55), 'green']]) : 'plain';
  return (
    <>
      <NumRow st={st} />
      <Arc x1={px(3)} x2={px(5)} y={RY - 50} dir={-1} h={90} start={l(0, 0.12)} tag="" color={C.green} out={l(0, 0.5)} />
      <Mk kind="ok" x={px(4)} y={RY - 125} start={l(0, 0.2)} size={64} out={l(0, 0.5)} />
      <Link i={3} start={l(0, 0.6)} />
      <Chip x={620} y={500} start={l(1, 0.35)} size={60} color={C.violet} border={C.violet}>size 0, 2, 4, …</Chip>
      <Chip x={620} y={620} start={l(1, 0.62)} size={60} color={GREEN_D} border={C.primary}>{'{ }'} → size 0</Chip>
      <Mk kind="ok" x={1000} y={620} start={l(1, 0.8)} size={64} />
    </>
  );
};

// ---------- solution 1 ----------

const TCX = (j: number) => 440 + 250 * j;
const SIZES = [0, 2, 4, 6, 8, 10];
const BIN = [T`\dbinom{17}{0}`, T`\dbinom{17}{2}`, T`\dbinom{15}{4}`, T`\dbinom{13}{6}`, T`\dbinom{11}{8}`, ''];
const VALS = ['1', '136', '1365', '1716', '165', '0'];
const SizeTable: React.FC<{ head: (j: number) => number; bin?: (j: number) => number | undefined; val?: (j: number) => number | undefined; hl?: number }> = ({ head, bin, val, hl }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={60} y={355} start={head(0)} size={46} color={C.muted}>size</Tag>
      <Tag x={60} y={595} start={head(0)} size={46} color={C.muted}>count</Tag>
      {SIZES.map((s, j) => (
        <Fragment key={s}>
          <div style={{ position: 'absolute', left: TCX(j) - 100, top: 330, width: 200, height: 76, borderRadius: 20, background: j === hl ? C.violetSoft : C.card, border: `5px solid ${j === hl ? C.violet : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...fadeUp(f, head(j)) }}>{s}</div>
          {bin && bin(j) !== undefined && BIN[j] && (
            <Eq x={TCX(j)} y={420} tex={BIN[j]} start={bin(j) as number} size={52} color={C.violet} center w={240} />
          )}
          <div style={{ position: 'absolute', left: TCX(j) - 110, top: 565, width: 220, height: 80, borderRadius: 20, boxSizing: 'border-box', border: `5px ${val && val(j) !== undefined && f >= (val(j) as number) ? 'solid' : 'dashed'} ${val && val(j) !== undefined && f >= (val(j) as number) ? C.primary : '#c7cbd8'}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: GREEN_D, opacity: ease(f, head(j) + 6, 8) }}>
            {val && val(j) !== undefined && f >= (val(j) as number) ? <span style={{ opacity: ease(f, val(j) as number, 8) }}>{VALS[j]}</span> : ''}
          </div>
        </Fragment>
      ))}
    </>
  );
};

const Sol1Start: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SizeTable head={(j) => l(0, 0.35 + j * 0.08)} val={(j) => (j === 0 ? l(1, 0.65) : undefined)} hl={undefined} />
      <SetChip x={TCX(0)} y={770} start={l(1, 0.2)} tex={T`\{\ \}`} size={64} border={C.primary} />
      <Tag x={TCX(0) + 140} y={745} start={l(1, 0.3)} size={46} color={C.muted}>the empty set</Tag>
    </>
  );
};

/** One token travelling from the top row (cell n) down to the squeezed row and shifting left by k. */
const DROP = 14;
const STEP = 9;
const tokPos = (f: number, a: number, b: number, n: number, k: number): { x: number; y: number } | null => {
  const Y0 = RY;
  const Y1 = 480;
  if (f < a) return null;
  if (f < b || b >= INF) {
    const t = f - a;
    if (t < DROP) return { x: px(n), y: Y0 + (Y1 - Y0) * sm(t / DROP) };
    const s = (t - DROP) / STEP;
    const idx = Math.min(k, Math.floor(s));
    const fr = idx >= k ? 0 : sm((s - idx - 0.25) / 0.75);
    return { x: px(n - idx) - 90 * fr, y: Y1 };
  }
  const t = f - b;
  const s = t / STEP;
  const idx = Math.min(k, Math.floor(s));
  const fr = idx >= k ? 0 : sm((s - idx - 0.25) / 0.75);
  const t2 = t - k * STEP;
  if (t2 >= DROP) return null;
  return { x: px(n - k + idx) + 90 * fr, y: t2 > 0 ? Y1 - (Y1 - Y0) * sm(t2 / DROP) : Y1 };
};

const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const toks = [
    { n: 3, k: 0, a: l(1, 0.1), b: l(4, 0.3) },
    { n: 7, k: 1, a: l(1, 0.3), b: l(4, 0.3) + 38 },
    { n: 9, k: 2, a: l(1, 0.5), b: l(4, 0.3) + 20 },
    { n: 15, k: 3, a: l(1, 0.7), b: l(4, 0.3) },
  ];
  const away = (n: number) => {
    const t = toks.find((q) => q.n === n);
    if (!t) return false;
    return f >= t.a && f < t.b + t.k * STEP + DROP;
  };
  const st = (n: number): St => {
    if (![3, 7, 9, 15].includes(n)) return 'plain';
    if (away(n)) return 'dash';
    return f >= l(0, 0.4) ? 'green' : 'plain';
  };
  const glow = f >= l(2, 0.25) && f < l(4, 0.3);
  const endX = (q: { n: number; k: number }) => px(q.n - q.k);
  return (
    <>
      <NumRow st={st} />
      <Fx a={l(1, 0)}>
        {range(15).map((i) => (
          <Cell key={i} x={px(i + 1)} y={480} n={i + 1} st="plain" op={0.8} font={36} />
        ))}
      </Fx>
      {toks.map((q) => {
        const p = tokPos(f, q.a, q.b, q.n, q.k);
        if (!p) return null;
        return <Cell key={q.n} x={p.x} y={p.y} n={q.n - (p.y >= 480 ? Math.round((px(q.n) - p.x) / 90) : 0)} st={glow ? 'flip' : 'green'} />;
      })}
      {toks.map((q, i) => (
        <Fragment key={q.n}>
          <Tag x={endX(q)} y={540} start={q.a + DROP + q.k * STEP} center w={120} size={46} color={C.violet} out={l(4, 0.05)}>{`−${q.k}`}</Tag>
          <Tag x={endX(q)} y={540} start={l(4, 0.05) + 4 + i * 2} center w={120} size={46} color={C.violet} out={l(4, 0.5)}>{`+${q.k}`}</Tag>
        </Fragment>
      ))}
      <Eq x={960} y={620} tex={T`\{3,6,7,12\}`} start={l(2, 0.25)} size={64} color={GREEN_D} center out={l(3, 0)} />
      <Fx a={l(3, 0.1)} b={l(4, 0.2)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${px(1) - 45} 585 V 610 H ${px(15) + 45} V 585`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Fx>
      <Eq x={960} y={650} tex={T`18-3=15`} start={l(3, 0.3)} size={72} color={C.violet} center out={l(4, 0.2)} />
      <SetChip x={960} y={730} start={l(4, 0.7)} tex={T`\text{size }4:\ \dbinom{15}{4}`} size={60} border={C.violet} />
    </>
  );
};

const Sol1Sizes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const head = () => -100;
  const bin = (j: number) => (j >= 1 && j <= 4 ? l(j - 1, 0.3) : undefined);
  const val = (j: number) => (j === 0 ? -100 : j >= 1 && j <= 4 ? l(j - 1, 0.78) : j === 5 ? l(4, 0.85) : undefined);
  const demoO = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const MS = 60;
  const mx = (i: number) => px(i);
  return (
    <>
      <SizeTable head={head} bin={bin} val={val} hl={f >= l(5) ? undefined : [0, 1, 2, 3, 4].filter((q) => f >= l(q)).length} />
      {/* L0 demo: 5, 9 -> 5, 8 */}
      <Fx a={l(0, 0.35)} b={l(1, 0)}>
        <Cell x={760} y={780} s={MS} n={5} st="green" font={34} />
        <Cell x={850} y={780} s={MS} n={f >= l(0, 0.6) ? 8 : 9} st={f >= l(0, 0.6) ? 'flip' : 'green'} font={34} />
        <Tag x={1000} y={758} start={l(0, 0.6)} size={46} color={C.violet} w={400}>slide back one: −1</Tag>
      </Fx>
      {/* L4: ten tokens on 1, 3, ..., 19 */}
      <Fx a={l(4, 0.1)} b={l(5, 0)}>
        {range(19).map((i) => (
          <Cell key={i} x={mx(i + 1)} y={770} s={72} n={i + 1} st={i + 1 === 19 ? (f >= l(4, 0.68) ? 'red' : 'plain') : 'plain'} font={48} op={i + 1 === 19 ? (f >= l(4, 0.68) ? 1 : 0) : 0.8} />
        ))}
        {range(9).map((k) => (
          <Fx key={k} a={l(4, 0.2 + k * 0.05)}>
            <Cell x={mx(2 * k + 1)} y={770} s={72} n={2 * k + 1} st="green" font={48} />
          </Fx>
        ))}
        <Tag x={960} y={690} start={l(4, 0.7)} center w={900} size={50} color={C.red}>the 10th needs spot 19</Tag>
      </Fx>
      {/* L5: the sum */}
      <Eq x={600} y={730} tex={T`1+136+1365+1716+165`} start={l(5, 0.1)} size={60} center w={1100} />
      <Eq x={1060} y={730} tex={T`=3383`} start={l(5, 0.78)} size={60} color={GREEN_D} />
      <Chip x={1640} y={765} start={l(5, 0.82)} size={64} color="#fff" border={C.green} bg={C.green}>C · 3383</Chip>
      <Sfx start={l(5, 0.93)} />
    </>
  );
};

// ---------- solution 2 ----------

const Sol2Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fill: Record<number, number> = { 1: l(1, 0.55), 2: l(1, 0.92), 3: l(4, 0.3), 4: l(4, 0.5), 5: l(4, 0.7) };
  for (let n = 6; n <= 18; n++) fill[n] = l(5, 0.04 + (n - 6) * 0.05);
  const hl = (n: number): St | undefined => {
    if (f >= l(5, 0.04 + 12 * 0.05) + 6) return undefined;
    if (n === 1 && f >= l(1, 0.1) && f < l(1, 0.62)) return 'violet';
    if (n === 2 && f >= l(1, 0.6) && f < l(2, 0)) return 'violet';
    return undefined;
  };
  const box = (x: number, col: string, a: string, b: string, s: number, o?: number) => (
    <Fx a={s} b={o}>
      <div style={{ position: 'absolute', left: x, top: 500, width: 760, height: 190, borderRadius: 28, background: C.card, border: `6px solid ${col}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: col }}>{a}</div>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>{b}</div>
      </div>
    </Fx>
  );
  return (
    <>
      <Strip y1={235} y2={365} val={(n) => fill[n]} hl={hl} boxLast={l(5, 0.8)} />
      <Tag x={960} y={440} start={l(0, 0.4)} center w={1500} size={52} color={C.muted} out={l(1, 0)}>all spread-out sets of 1 to n</Tag>
      <Fx a={l(1, 0.1)} b={l(2, 0)}>
        <Tag x={470} y={470} start={l(1, 0.1)} center w={700} size={52} color={C.violet}>n = 1</Tag>
        <SetChip x={340} y={590} start={l(1, 0.2)} tex={T`\{\ \}`} size={60} />
        <SetChip x={540} y={590} start={l(1, 0.3)} tex={T`\{1\}`} size={60} />
        <Tag x={470} y={660} start={l(1, 0.5)} center w={700} size={72} color={GREEN_D}>→ 2</Tag>
        <Tag x={1370} y={470} start={l(1, 0.62)} center w={700} size={52} color={C.violet}>n = 2</Tag>
        <SetChip x={1170} y={590} start={l(1, 0.7)} tex={T`\{\ \}`} size={60} />
        <SetChip x={1370} y={590} start={l(1, 0.78)} tex={T`\{1\}`} size={60} />
        <SetChip x={1570} y={590} start={l(1, 0.86)} tex={T`\{2\}`} size={60} />
        <Tag x={1370} y={660} start={l(1, 0.92)} center w={700} size={72} color={GREEN_D}>→ 3</Tag>
      </Fx>
      {box(110, C.primary, 'without n', 'the old count', l(2, 0.3), l(4, 0))}
      {box(1050, C.violet, 'with n', 'the count two back', l(3, 0.3), l(4, 0))}
      <Eq x={420} y={520} tex={T`2+3=5`} start={l(4, 0.3)} size={64} center w={400} color={C.violet} out={l(5, 0)} />
      <Eq x={960} y={520} tex={T`3+5=8`} start={l(4, 0.5)} size={64} center w={400} color={C.violet} out={l(5, 0)} />
      <Eq x={1500} y={520} tex={T`5+8=13`} start={l(4, 0.7)} size={64} center w={400} color={C.violet} out={l(5, 0)} />
      <Tag x={960} y={640} start={l(4, 0.75)} center w={1400} size={52} color={C.muted} out={l(5, 0)}>each count = the two before it</Tag>
    </>
  );
};

const Sol2Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const wob = f >= l(1, 0.5) ? 6 * Math.sin((f - l(1, 0.5)) / 7) * Math.exp(-(f - l(1, 0.5)) / 60) : 0;
  return (
    <>
      <Eq x={960} y={190} tex={T`6765\div2=\ ?`} start={l(0, 0.25)} size={110} center />
      <Tag x={960} y={360} start={l(1, 0.15)} center w={1200} size={84} color={C.red}>6765 is odd</Tag>
      <Scale cx={960} cy={600} tilt={wob} start={l(1, 0.4)} q />
    </>
  );
};

const Sol2Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = l(1, 0.1);
  const st = (n: number): St => {
    // L1-L3: {3,6,9} and its partner with 1; L4: {2,7,11} and {2,4,7,11}; L5: all plain
    if (f >= l(5, 0)) return [2, 5, 8, 11, 14, 17].includes(n) ? 'amber' : 'plain';
    if (f >= l(4, 0)) {
      if (n === 2 || n === 7 || n === 11) return 'green';
      if (n === 3) return pick(f, [[l(4, 0.12), 'grey']]);
      if (n === 5) return pick(f, [[l(4, 0.3), 'dash']]);
      if (n === 4) return pick(f, [[l(4, 0.55), 'flip']]);
      return 'plain';
    }
    if (f >= A) {
      if (n === 3 || n === 6 || n === 9) return 'green';
      if (n === 2) return pick(f, [[l(1, 0.25), 'dash']]);
      if (n === 1) return pick(f, [[l(1, 0.55), 'flip'], [l(3, 0.55), 'dash'], [l(3, 0.8), 'plain']]);
    }
    return 'plain';
  };
  const cps = [1, 4, 7, 10, 13, 16];
  return (
    <>
      <NumRow st={st} />
      <Fx a={l(0, 0.2)} b={l(1, 0.05)}>
        <Chip x={560} y={520} start={l(0, 0.25)} size={64} color={GREEN_D} border={C.primary}>a set: size 3</Chip>
        <Tag x={960} y={500} start={l(0, 0.5)} center w={200} size={96} color={C.violet}>↔</Tag>
        <Chip x={1360} y={520} start={l(0, 0.55)} size={64} color={C.violet} border={C.violet}>partner: size 4</Chip>
      </Fx>
      {/* L1-L3 example */}
      <Fx a={l(1, 0.5)} b={l(4, 0)}>
        <Eq x={960} y={470} tex={f >= l(3, 0.5) ? T`\{1,3,6,9\}\ \to\ \{3,6,9\}` : T`\{3,6,9\}\ \to\ \{1,3,6,9\}`} start={-100} size={64} center />
      </Fx>
      <Tag x={px(1) + 20} y={350} start={l(1, 0.58)} center w={300} size={48} color={C.violet} out={l(3, 0)}>flip 1</Tag>
      <Tag x={px(1) + 60} y={350} start={l(3, 0.15)} center w={300} size={48} color={C.violet} out={l(4, 0)}>flip 1 back</Tag>
      <Tag x={px(2) + 50} y={405} start={l(1, 0.3)} center w={300} size={40} color={C.muted} out={l(2, 0)}>2 is empty</Tag>
      <Fx a={l(2, 0.15)} b={l(3, 0)}>
        <Tag x={960} y={580} start={l(2, 0.15)} center w={1400} size={54} color={GREEN_D}>2 missing → 1 is safe</Tag>
        <Tag x={960} y={670} start={l(2, 0.55)} center w={1400} size={54} color={C.violet}>size ±1</Tag>
      </Fx>
      <Fx a={l(3, 0.15)} b={l(4, 0)}>
        <Tag x={960} y={720} start={l(3, 0.4)} center w={1400} size={50} color={C.muted}>still no 2</Tag>
      </Fx>
      {/* L4 example */}
      <Fx a={l(4, 0.3)} b={l(5, 0)}>
        <Eq x={960} y={470} tex={f >= l(4, 0.55) ? T`\{2,4,7,11\}` : T`\{2,7,11\}`} start={-100} size={64} center />
        <Tag x={960} y={580} start={l(4, 0.32)} center w={1400} size={50} color={C.muted}>2 is in, so 3 is out; 5 is missing</Tag>
      </Fx>
      <Mk kind="no" x={px(3)} y={RY - 66} start={l(4, 0.15)} size={48} out={l(5, 0)} />
      <Tag x={px(4)} y={350} start={l(4, 0.58)} center w={300} size={48} color={C.violet} out={l(5, 0)}>flip 4</Tag>
      {/* L5 checkpoints */}
      {cps.map((c, k) => {
        const a = l(5, 0.1 + k * 0.1);
        const o = ease(f, a, 10);
        return (
          <Fragment key={c}>
            {o > 0 && <div style={{ position: 'absolute', left: px(c) - 52, top: RY - 52, width: 104, height: 104, borderRadius: 26, border: `7px solid ${C.violet}`, boxSizing: 'border-box', opacity: o }} />}
            {o > 0 && (
              <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
                <path d={`M ${px(c)} ${RY + 58} V ${RY + 84} H ${px(c + 1)} V ${RY + 58}`} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <Tag x={(px(c) + px(c + 1)) / 2} y={RY + 92} start={a + 4} center w={200} size={40} color={C.violet}>test</Tag>
          </Fragment>
        );
      })}
      <Tag x={960} y={520} start={l(5, 0.2)} center w={1700} size={52} color={C.violet}>if the test cell is out, flip the checkpoint</Tag>
    </>
  );
};

const LEFT = [2, 5, 8, 11, 14, 17];
const Sol2Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const st = (n: number): St => {
    const k = LEFT.indexOf(n);
    return k >= 0 ? pick(f, [[l(0, 0.45 + k * 0.08), 'green']]) : 'plain';
  };
  const tilt = 14 * sm((f - l(2, 0.3)) / 20);
  return (
    <>
      <NumRow st={st} />
      <Eq x={960} y={400} tex={T`\{2,5,8,11,14,17\}`} start={l(0, 0.5)} size={60} center out={l(1, 0)} />
      <Tag x={960} y={480} start={l(0, 0.85)} center w={1400} size={50} color={C.violet} out={l(1, 0)}>no checkpoint left → no partner</Tag>
      {range(18).map((i) => i + 1).filter((n) => !LEFT.includes(n)).map((n) => (
        <div key={n} style={{ position: 'absolute', left: px(n) - 22, top: RY + 54, width: 44, height: 10, borderRadius: 5, background: C.red, opacity: 0.55 * ease(f, l(1, 0.1 + n * 0.02), 8) }} />
      ))}
      <Tag x={960} y={360} start={l(1, 0.3)} center w={1400} size={48} color={C.red} out={l(2, 0)}>every other cell touches a green one</Tag>
      <Chip x={960} y={480} start={l(1, 0.55)} size={76} color={GREEN_D} border={C.primary} out={l(2, 0)}>6 → even</Chip>
      <Scale cx={1250} cy={560} tilt={tilt} start={l(2, 0.1)} out={l(3, 0)} />
      <Eq x={560} y={500} tex={T`\text{even}=\text{odd}+1`} start={l(2, 0.45)} size={64} center w={800} color={GREEN_D} out={l(3, 0)} />
      <Eq x={700} y={520} tex={T`\dfrac{6765+1}{2}`} start={l(3, 0.3)} size={90} center w={700} />
      <Eq x={1000} y={540} tex={T`=3383`} start={l(4, 0.35)} size={90} color={GREEN_D} />
      <Sfx start={l(4, 0.93)} />
    </>
  );
};

const Sol2When: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (x: number, c: string, title: string, sub: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 420, width: 800, height: 210, borderRadius: 28, background: C.card, border: `5px solid ${c}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, ...fadeUp(f, s) }}>
      <div style={{ fontSize: 64, fontWeight: 900, color: c }}>{title}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{sub}</div>
    </div>
  );
  return (
    <>
      {card(100, C.primary, 'Sizes', 'every count', at(scene, 0, 0.25))}
      {card(1020, C.violet, 'Pairing', 'the difference, fast', at(scene, 0, 0.55))}
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fx a={-100} b={l(2)}>
        <Tag x={960} y={150} start={4} center w={1600} size={60} color={C.red}>Choice B: 3382 = odd sets</Tag>
      </Fx>
      <Fx a={l(0, 0.3)} b={l(2)}>
        <Eq x={960} y={290} tex={T`18+560+2002+792+10=3382`} start={l(0, 0.35)} size={64} color={C.red} center />
      </Fx>
      <Scale cx={960} cy={560} tilt={-14 * sm((f - l(1, 0.35)) / 20)} start={l(1, 0.15)} out={l(2)} />
      <Tag x={960} y={790} start={l(1, 0.6)} center w={1400} size={52} color={C.red} out={l(2)}>the wrong side wins</Tag>
      <Fx a={l(2)} b={l(4)}>
        <Tag x={960} y={150} start={l(2) + 4} center w={1600} size={60} color={C.red}>Choice D: 3384</Tag>
        <Eq x={960} y={290} tex={T`3383+1=3384`} start={l(2, 0.3)} size={80} color={C.red} center />
        <SetChip x={640} y={470} start={l(2, 0.4)} tex={T`\{\ \}`} size={64} border={C.primary} />
        <SetChip x={960} y={470} start={l(2, 0.55)} tex={T`\{\ \}`} size={64} border={C.red} />
        <Tag x={800} y={560} start={l(2, 0.6)} center w={800} size={46} color={C.red}>counted twice</Tag>
      </Fx>
      <Fx a={l(3, 0.15)} b={l(4)}>
        <div style={{ position: 'absolute', left: 960 - 90, top: 470 - 6, width: 180, height: 12, borderRadius: 6, background: C.red, transform: 'rotate(-12deg)' }} />
        <SetChip x={960} y={670} start={l(3, 0.45)} tex={T`\text{size }0:\ 1\text{ set}`} size={56} border={C.primary} />
        <Mk kind="ok" x={1280} y={670} start={l(3, 0.6)} size={60} />
      </Fx>
      <Fx a={l(4)}>
        <Strip y1={330} y2={460} val={(n) => (n <= 18 ? -100 : undefined)} hl={(n) => (n === 17 && f >= l(4, 0.25) && f < l(5) ? 'amber' : undefined)} out={undefined} />
        <Tag x={960} y={150} start={l(4) + 4} center w={1600} size={60} color={C.red} out={l(5)}>Choice A: 2091</Tag>
        <Tag x={960} y={150} start={l(5) + 4} center w={1600} size={60} color={C.red}>Choice E: 5473</Tag>
      </Fx>
      <Eq x={960} y={610} tex={T`\dfrac{4181+1}{2}=2091`} start={l(4, 0.5)} size={72} color={C.red} center out={l(5)} />
      <Tag x={stripPos(17, 330, 460).x} y={535} start={l(4, 0.3)} center w={300} size={48} color={C.amber} out={l(5)}>1 to 17</Tag>
      <Eq x={960} y={730} tex={T`10946\div 2=5473`} start={l(5, 0.5)} size={64} color={C.red} center />
      <Fx a={l(5, 0.2)}>
        <div style={{ position: 'absolute', left: stripPos(19, 330, 590).x - 88 + 0, top: 590 - 52, width: 176, height: 104, borderRadius: 22, boxSizing: 'border-box', border: `7px dashed ${C.red}`, background: '#fde8e8', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: C.red }}>n = 19</div>
          <div style={{ fontSize: f >= l(5, 0.4) ? 44 : 56, fontWeight: 900, color: C.red }}>{f >= l(5, 0.4) ? '10946' : '?'}</div>
        </div>
        <Tag x={stripPos(19, 330, 590).x + 120} y={605} start={l(5, 0.35)} size={56} color={C.red} w={600}>1 to 19: one number too many</Tag>
      </Fx>
    </>
  );
};

// ---------- variant ----------

const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <NumRow n={15} xf={vx} st={() => 'plain'} start={-100} />
      <VariantCard x={100} y={400} w={1720} size={50} start={at(scene, 0, 0.1)} />
      {f < 0 && null}
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const VR = 450;
  const g = [2, 5, 8, 11, 14];
  const st = (n: number): St => {
    const k = g.indexOf(n);
    if (k >= 0) return pick(f, [[l(1, 0.25 + k * 0.1), 'green']]);
    return 'plain';
  };
  const tilt = -14 * sm((f - l(2, 0.35)) / 20);
  const bins = [T`\dbinom{16}{0}`, T`\dbinom{14}{2}`, T`\dbinom{12}{4}`, T`\dbinom{10}{6}`, T`\dbinom{8}{8}`];
  const vals = ['1', '91', '495', '210', '1'];
  const bx = (k: number) => 300 + 280 * k;
  return (
    <>
      <Strip y1={190} y2={320} val={() => -100} hl={(n) => (n === 15 && f >= l(0, 0.35) ? 'amber' : undefined)} />
      <Tag x={stripPos(15, 190, 320).x + 110} y={385} start={l(0, 0.45)} size={48} color={C.amber} center w={300}>1597</Tag>
      <NumRow n={15} xf={vx} y={VR + 40} st={st} start={l(0, 0.5)} />
      {[13, 15].map((n) => (
        <div key={n} style={{ position: 'absolute', left: vx(n) - 22, top: VR + 40 + 54, width: 44, height: 10, borderRadius: 5, background: C.red, opacity: 0.55 * ease(f, l(1, 0.75), 8) * (1 - ease(f, l(4, 0), 8)) }} />
      ))}
      <Tag x={vx(14)} y={VR + 40 + 80} start={l(1, 0.8)} center w={500} size={40} color={C.red} out={l(2, 0)}>13 and 15 touch 14</Tag>
      <Chip x={560} y={690} start={l(2, 0.2)} size={72} color={C.violet} border={C.violet} out={l(3, 0)}>5 → ODD</Chip>
      <Scale cx={1350} cy={650} tilt={tilt} start={l(2, 0.3)} out={l(3, 0)} L={200} h={130} />
      <Eq x={700} y={590} tex={T`\dfrac{1597-1}{2}`} start={l(3, 0.2)} size={90} center w={800} out={l(4, 0)} />
      <Eq x={1130} y={610} tex={T`=798`} start={l(3, 0.6)} size={90} color={GREEN_D} out={l(4, 0)} />
      <Sfx start={l(3, 0.93)} />
      {range(5).map((k) => (
        <Fragment key={k}>
          <Eq x={bx(k)} y={560} tex={bins[k]} start={l(4, 0.1 + k * 0.1)} size={50} center w={260} color={C.violet} />
          <Tag x={bx(k)} y={720} start={l(4, 0.15 + k * 0.1)} center w={260} size={60} color={C.ink}>{vals[k]}</Tag>
          {k < 4 && <Tag x={bx(k) + 140} y={720} start={l(4, 0.15 + k * 0.1)} center w={60} size={56} color={C.muted}>+</Tag>}
        </Fragment>
      ))}
      <Tag x={1700} y={710} start={l(5, 0.2)} center w={400} size={72} color={GREEN_D}>= 798 ✓</Tag>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const card = (y: number, c: string, text: string, s: number) => (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 190, borderRadius: 32, background: C.card, border: `6px solid ${c}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: c, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s) }}>{text}</div>
  );
  return (
    <>
      <NumRow st={(n) => ([2, 6, 9, 15].includes(n) ? 'green' : 'plain')} />
      {card(380, C.violet, 'Pair sets by adding or removing one number', l(0, 0.2))}
      {card(620, C.primary, 'Only the leftovers decide the difference', l(1, 0.05))}
      <SignOff start={l(1, 0.6)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-start': Sol1Start,
  'sol1-squeeze': Squeeze,
  'sol1-sizes': Sol1Sizes,
  'sol2-total': Sol2Total,
  'sol2-half': Sol2Half,
  'sol2-pair': Sol2Pair,
  'sol2-left': Sol2Left,
  'sol2-when': Sol2When,
  traps: Traps,
  'var-q': VarQ,
  try2: PauseScene(5, true),
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 18 cells snaked in two rows of 9, cars on 2, 6, 9, 15, a red link on 9-10.
export const Thumb: React.FC = () => {
  const S = 64;
  const G = 7;
  const W = 9 * S + 8 * G;
  const cx = (k: number) => k * (S + G);
  const RG = 150;
  const green = [2, 6, 9, 15];
  const cell = (n: number, x: number, y: number) => (
    <div key={n} style={{ position: 'absolute', left: x, top: y, width: S, height: S, borderRadius: 14, boxSizing: 'border-box', background: green.includes(n) ? C.primary : C.card, border: `4px solid ${green.includes(n) ? C.primary : n === 10 ? C.red : C.line}`, color: green.includes(n) ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{n}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Half of', <span key="s" style={{ color: C.red }}>6765?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
        <div style={{ position: 'absolute', left: (660 - W) / 2, top: 200, width: W, height: 2 * S + RG }}>
          {range(9).map((k) => cell(k + 1, cx(k), 0))}
          {range(9).map((k) => cell(18 - k, cx(k), S + RG))}
          <div style={{ position: 'absolute', left: cx(8) + S / 2 - 18, top: S - 10, width: 36, height: RG + 20, borderRadius: 16, background: C.red }} />
          <div style={{ position: 'absolute', left: cx(8) - 40, top: S + RG / 2 - 36, width: 72, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.red, textShadow: '0 0 6px #fff' }}>✗</div>
          <div style={{ position: 'absolute', left: -10, top: -86, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900 }}>ODD total!</div>
        </div>
      </div>
    </ThumbFrame>
  );
};
