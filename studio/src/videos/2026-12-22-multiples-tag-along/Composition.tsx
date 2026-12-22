import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-multiples-tag-along';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GLOW = 'rgba(12, 194, 129, 0.6)';

/** Frame (scene-relative) just before the end of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};

// ---------- number tiles, arcs ----------
const ORG = C.amber;
const BLU = C.blue;
const BOSSC: Record<number, string> = { 2: GRN, 3: VIO, 4: ORG, 5: BLU };
type St = 'out' | 'in' | 'free' | 'grey' | 'outline';
type Pos = (n: number) => [number, number];
const P10: Pos = (n) => [240 + 160 * (n - 1), 400];
const PQ: Pos = (n) => [240 + 160 * (n - 1), 580];
const P8: Pos = (n) => [330 + 180 * (n - 1), 430];
const PB: Pos = (n) => (n <= 5 ? [240 + 160 * (n - 1), 260] : [240 + 160 * (n - 6), 520]);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const NTile: React.FC<{ n: number; x: number; y: number; s?: number; fs?: number; seq?: [number, St][]; start?: number; ring?: [string, number]; oc?: string }> = ({ n, x, y, s = 130, fs, seq = [], start = 0, ring, oc = GRN }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let k = -1;
  seq.forEach(([t], i) => { if (f >= t) k = i; });
  const st: St = k >= 0 ? seq[k][1] : 'out';
  const t0 = k >= 0 ? seq[k][0] : start;
  const bump = k > 0 || (k === 0 && t0 > start + 2) ? 0.1 * Math.sin(Math.PI * clamp01((f - t0) / 10)) : 0;
  const fz = fs ?? Math.round(s * 0.5);
  let bg = '#fff', bd = '5px solid #cfd4e0', col: string = C.ink, op = 1;
  if (st === 'in') { bg = GRN; bd = `5px solid ${GRN}`; col = '#fff'; }
  if (st === 'free') { bd = `5px dashed ${VIO}`; }
  if (st === 'grey') { bg = NEU; bd = '5px solid #e8eaf1'; col = '#b6bccb'; }
  if (st === 'outline') { bd = `6px solid ${oc}`; col = oc; }
  const sw = 0.5 + 0.5 * Math.sin((f - t0) / 9);
  return (
    <div style={{ opacity: op * ease(f, start, 6) }}>
      {ring && f >= ring[1] && (
        <div style={{ position: 'absolute', left: x - s / 2 - 12, top: y - s / 2 - 12, width: s + 24, height: s + 24, borderRadius: s * 0.22, border: `7px solid ${ring[0]}`, boxSizing: 'border-box', opacity: ease(f, ring[1], 8) }} />
      )}
      <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: bg, border: bd, color: col, fontSize: fz, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + bump})` }}>{n}</div>
      {st === 'free' && (
        <div style={{ position: 'absolute', left: x - 34, top: y + s / 2 + 16, width: 68, height: 34, borderRadius: 17, background: '#d5d9e4' }}>
          <div style={{ position: 'absolute', top: 4, left: 4 + 34 * sw, width: 26, height: 26, borderRadius: 13, background: VIO }} />
        </div>
      )}
    </div>
  );
};

const NTiles: React.FC<{ pos: Pos; ns?: number[]; s?: number; fs?: number; seqs?: Record<number, [number, St][]>; rings?: Record<number, [string, number]>; oc?: Record<number, string>; start?: number }> = ({ pos, ns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], s = 130, fs, seqs = {}, rings = {}, oc = {}, start = 0 }) => (
  <>
    {ns.map((n) => {
      const [x, y] = pos(n);
      return <NTile key={n} n={n} x={x} y={y} s={s} fs={fs} seq={seqs[n]} ring={rings[n]} oc={oc[n]} start={start} />;
    })}
  </>
);

type ArcP = { x1: number; y1: number; x2: number; y2: number; bx?: number; by?: number; start: number; color: string; dur?: number; w?: number; head?: boolean; op?: number; dimAt?: number; dimTo?: number; endAt?: number };
const Arc: React.FC<ArcP> = ({ x1, y1, x2, y2, bx = 0, by = 0, start, color, dur = 14, w = 9, head = true, op = 1, dimAt = INF, dimTo = 0.25, endAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const cx = (x1 + x2) / 2 + bx, cy = (y1 + y2) / 2 + by;
  const ang = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
  const o = op * (1 - ease(f, dimAt, 10) * (1 - dimTo)) * (1 - ease(f, endAt, 10));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} />
      {head && p > 0.85 && <polygon points="0,0 -30,-15 -30,15" fill={color} transform={`translate(${x2} ${y2}) rotate(${ang})`} />}
    </svg>
  );
};

/** Arc above a tile row from tile a to tile b. */
const RowArc: React.FC<{ pos: Pos; s: number; a: number; b: number; start: number; color?: string; dur?: number; w?: number; op?: number; dimAt?: number; endAt?: number; head?: boolean }> = ({ pos, s, a, b, start, color = GRN, dur = 14, w = 9, op = 1, dimAt, endAt, head = true }) => {
  const [x1, y] = pos(a);
  const [x2] = pos(b);
  const h = 50 + Math.abs(x2 - x1) * 0.12;
  return <Arc x1={x1} y1={y - s / 2 - 6} x2={x2} y2={y - s / 2 - 6} by={-2 * h} start={start} color={color} dur={dur} w={w} op={op} dimAt={dimAt} endAt={endAt} head={head} />;
};

/** Link arc below a tile row joining the members of a team. */
const TeamArc: React.FC<{ pos: Pos; s: number; a: number; b: number; start: number; color: string; depth?: number }> = ({ pos, s, a, b, start, color, depth }) => {
  const [x1, y] = pos(a);
  const [x2] = pos(b);
  const d = depth ?? 30 + Math.abs(x2 - x1) * 0.06;
  return <Arc x1={x1} y1={y + s / 2 + 8} x2={x2} y2={y + s / 2 + 8} by={2 * d} start={start} color={color} head={false} w={8} />;
};

/** Boss → follower arrows in the two-row layout. */
const DRAGS: [number, number][] = [[2, 4], [2, 6], [2, 8], [2, 10], [3, 6], [3, 9], [4, 8], [5, 10]];
const BossArrow: React.FC<{ a: number; b: number; start: number; dimAt?: number; w?: number; op?: number }> = ({ a, b, start, dimAt, w = 8, op = 1 }) => {
  const [xa, ya] = PB(a);
  const [xb, yb] = PB(b);
  if (b <= 5) return <Arc x1={xa} y1={ya - 71} x2={xb} y2={yb - 71} by={-110} start={start} color={BOSSC[a]} w={w} dimAt={dimAt} op={op} />;
  return <Arc x1={xa} y1={ya + 70} x2={xb} y2={yb - 72} start={start} color={BOSSC[a]} w={w} dimAt={dimAt} op={op} dur={12} />;
};

const Strike: React.FC<{ x: number; y: number; tex: string; size: number; start: number; strikeAt: number; color?: string }> = ({ x, y, tex, size, start, strikeAt, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', opacity: ease(f, start, 8), whiteSpace: 'nowrap', fontWeight: 800 }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={f >= strikeAt ? MET : color} />
        <div style={{ position: 'absolute', left: -6, top: '50%', height: 7, borderRadius: 4, background: RED, width: `calc(${ease(f, strikeAt, 8) * 100}% + 12px)` }} />
      </div>
    </div>
  );
};

const Switches: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - (n * 74) / 2, top: y, display: 'flex', gap: 14, opacity: ease(f, start, 8) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'relative', width: 60, height: 32, borderRadius: 16, background: '#d5d9e4' }}>
          <div style={{ position: 'absolute', top: 4, left: i % 2 ? 32 : 4, width: 24, height: 24, borderRadius: 12, background: VIO }} />
        </div>
      ))}
    </div>
  );
};

// ---------- choices ----------
const CH: [string, string][] = [['A', '90'], ['B', '96'], ['C', '102'], ['D', '103'], ['E', '128']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number; hiAt?: number }> = ({ cx, y, size, pulses = [], start = 0, hiAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * clamp01((f - pulses[i]) / 30));
        const hi = i === 3 ? ease(f, hiAt, 8) : 0;
        return (
          <div key={l} style={{ background: hi > 0.5 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${hi > 0.5 ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p + 0.08 * hi})` }}>
            <span style={{ color: VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (on0: number, on2: number, on3: number) => (
  <>
    A set <i>S</i> of <Mark on={on0}>numbers from 1 to 10</Mark> follows this rule: whenever a number is in <i>S</i>, <Mark on={on2}>every multiple of it from 1 to 10</Mark> is also in <i>S</i>. How many such sets are there, <Mark on={on3}>including the empty set</Mark>?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const ts = [0.5, 0.6, 0.7, 0.8];
  const seqs: Record<number, [number, St][]> = { 2: [[at(scene, 0, 0.3), 'in']] };
  [4, 6, 8, 10].forEach((n, i) => { seqs[n] = [[at(scene, 0, ts[i]) + 12, 'in']]; });
  const pulse = (t: number) => 1 + 0.08 * Math.sin(Math.PI * clamp01((useCurrentFrame() - t) / 24));
  return (
    <>
      <NTiles pos={P10} seqs={seqs} />
      {[4, 6, 8, 10].map((n, i) => <RowArc key={n} pos={P10} s={130} a={2} b={n} start={at(scene, 0, ts[i])} />)}
      <Chip x={620} y={620} start={at(scene, 0, 0.8)} color={GRN} size={68}><span style={{ display: 'inline-block', transform: `scale(${pulse(L2 + 6)})` }}>More than 100</span></Chip>
      <Chip x={1320} y={620} start={at(scene, 0, 0.9)} color={VIO} soft size={68}><span style={{ display: 'inline-block', transform: `scale(${pulse(L2 + 16)})` }}>Fewer than 100</span></Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const seqs: Record<number, [number, St][]> = { 2: [[at(scene, 2, 0.45), 'in']] };
  [4, 6, 8, 10].forEach((n) => { seqs[n] = [[at(scene, 2, 0.6), 'outline']]; });
  const pulses = [0.1, 0.25, 0.4, 0.55, 0.7].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard x={60} y={165} w={1800} sz={54} start={0}>{QTEXT(at(scene, 0, 0.3), at(scene, 2, 0.35), at(scene, 3, 0.6))}</QCard>
      <NTiles pos={PQ} s={100} fs={52} seqs={seqs} start={at(scene, 0, 0.4)} />
      <ChoiceRow cx={960} y={700} size={64} start={L3} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const ts = [0.5, 0.62, 0.74, 0.86];
  const seqs: Record<number, [number, St][]> = { 2: [[at(scene, 0, 0.3), 'in'], [L1, 'out']] };
  [4, 6, 8, 10].forEach((n, i) => { seqs[n] = [[at(scene, 0, ts[i]) + 12, 'in'], [L1, n === 4 ? 'in' : 'out']]; });
  return (
    <>
      <NTiles pos={P10} seqs={seqs} />
      {[4, 6, 8, 10].map((n, i) => <RowArc key={n} pos={P10} s={130} a={2} b={n} start={at(scene, 0, ts[i])} endAt={L1} />)}
      <RowArc pos={P10} s={130} a={4} b={2} start={at(scene, 1, 0.5)} color={RED} />
      <Cross x={560} y={236} start={at(scene, 1, 0.62)} size={84} />
      <Label x={960} y={610} start={at(scene, 1, 0.7)} size={60} weight={900} color={RED} w={1600}>arrows point to multiples only</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={165} w={1240} sz={46}>{QTEXT(INF, INF, INF)}</QCard>
    <ChoiceRow cx={680} y={640} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one ----------
const SolOne: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const g = at(scene, 1, 0.6);
  const seqs: Record<number, [number, St][]> = { 1: [[at(scene, 0, 0.55), 'in'], [g, 'grey']] };
  for (let n = 2; n <= 10; n++) seqs[n] = [[at(scene, 0, 0.62 + 0.04 * (n - 2)) + 12, 'in']];
  return (
    <>
      <NTiles pos={P10} seqs={seqs} />
      {Array.from({ length: 9 }, (_, i) => i + 2).map((n) => <RowArc key={n} pos={P10} s={130} a={1} b={n} start={at(scene, 0, 0.62 + 0.04 * (n - 2))} dur={10} w={6} endAt={g} />)}
      <Chip x={960} y={600} start={at(scene, 1, 0.1)} color={OK} size={68}>1 set: the full set</Chip>
      <Label x={240} y={480} start={g} size={48} weight={900} color={MET}>1 stays out</Label>
    </>
  );
};

// ---------- solution 1: roles ----------
const SolRoles: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const a2 = [0.45, 0.58, 0.72, 0.87].map((t) => at(scene, 2, t));
  const seqs: Record<number, [number, St][]> = {
    1: [[0, 'grey']],
    2: [[at(scene, 2, 0.2), 'in']],
    3: [[at(scene, 3, 0.05), 'in']],
    4: [[a2[0] + 12, 'outline']],
    5: [[at(scene, 3, 0.7), 'in']],
    6: [[a2[1] + 12, 'outline']],
    8: [[a2[2] + 12, 'outline']],
    10: [[a2[3] + 12, 'outline']],
    9: [[at(scene, 3, 0.32) + 12, 'outline']],
  };
  const oc: Record<number, string> = { 4: GRN, 6: GRN, 8: GRN, 10: GRN, 9: VIO };
  const rings: Record<number, [string, number]> = { 3: [VIO, at(scene, 3, 0.05)], 4: [ORG, at(scene, 3, 0.42)], 5: [BLU, at(scene, 3, 0.7)] };
  // 8 is dragged by 2 first (green) then 4 shows its own arrow
  return (
    <>
      <NTiles pos={PB} seqs={seqs} oc={oc} rings={rings} />
      {[12, 14, 16, 18, 20].map((v, k) => (
        <Label key={v} x={PB(6 + k)[0]} y={600} start={at(scene, 0, 0.3 + 0.1 * k)} size={56} weight={900} color={RED}>
          <span style={{ textDecoration: 'line-through' }}>{v}</span>
        </Label>
      ))}
      <Label x={1000} y={600} center={false} start={at(scene, 0, 0.8)} size={52} weight={900} color={RED}>doubles are past 10</Label>
      <Label x={1000} y={490} center={false} start={at(scene, 1, 0.12)} size={58} weight={900} color={MET}>followers: 6 to 10</Label>
      <Label x={1000} y={230} center={false} start={at(scene, 1, 0.5)} size={58} weight={900} color={C.ink}>bosses: 2, 3, 4, 5</Label>
      {[4, 6, 8, 10].map((n, i) => <BossArrow key={n} a={2} b={n} start={a2[i]} dimAt={L3} />)}
      <BossArrow a={3} b={6} start={at(scene, 3, 0.2)} />
      <BossArrow a={3} b={9} start={at(scene, 3, 0.32)} />
      <BossArrow a={4} b={8} start={at(scene, 3, 0.55)} />
      <BossArrow a={5} b={10} start={at(scene, 3, 0.85)} />
    </>
  );
};

// ---------- solution 1: twelve ----------
const SolTwelve: SceneComponent = ({ scene }) => {
  const seqs: Record<number, [number, St][]> = { 1: [[0, 'grey']], 2: [[at(scene, 0, 0.4), 'in']] };
  const bad: [string, number][] = [[T`\{2\}`, 1050], [T`\{2, 3\}`, 1215], [T`\{2, 5\}`, 1420], [T`\{2, 3, 5\}`, 1670]];
  return (
    <>
      <NTiles pos={PB} seqs={seqs} />
      <BossArrow a={2} b={4} start={at(scene, 0, 0.15)} w={11} />
      <Cross x={790} y={195} start={at(scene, 0, 0.72)} size={72} />
      <Label x={1000} y={215} center={false} start={at(scene, 0, 0.6)} size={64} weight={900} color={RED}>2 in, 4 out ✗</Label>
      <Eq x={1400} y={330} tex={T`2^4 = 16`} start={at(scene, 1, 0.1)} size={92} />
      <Eq x={1400} y={470} tex={T`16 - 4 = 12`} start={at(scene, 1, 0.55)} size={92} color={OK} />
      {bad.map(([tx, x], i) => <Strike key={i} x={x} y={620} tex={tx} size={56} start={at(scene, 1, 0.4 + 0.04 * i)} strikeAt={at(scene, 1, 0.45 + 0.04 * i)} />)}
    </>
  );
};

// ---------- solution 1: table ----------
const dragged = (b: number[]) => {
  const d = new Set<number>();
  b.forEach((x) => { for (let m = x; m <= 10; m += x) d.add(m); });
  return d;
};
const stateFor = (n: number, b: number[]): St => {
  if (n === 1) return 'grey';
  const d = dragged(b);
  if (b.includes(n) || d.has(n)) return 'in';
  return n >= 6 ? 'free' : 'out';
};
const freeOf = (b: number[]) => { const d = dragged(b); return [6, 7, 8, 9, 10].filter((n) => !d.has(n)); };
const TY = (k: number) => 250 + 62 * k;

const TRow: React.FC<{ k: number; b: number[]; start: number; sStart: number; tex?: string }> = ({ k, b, start, sStart, tex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const fr = freeOf(b);
  const cell: React.CSSProperties = { position: 'absolute', top: TY(k), height: 62, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' };
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 1000, top: TY(k) + 60, width: 880, height: 2, background: C.line }} />
      <div style={{ ...cell, left: 1020, color: b.length ? C.ink : MET }}>{b.length ? b.join(', ') : 'none'}</div>
      <div style={{ ...cell, left: 1290, color: VIO }}>{fr.join(' ')}</div>
      <div style={{ ...cell, left: 1665, color: OK, opacity: ease(f, sStart, 8) }}>{f >= sStart ? (tex ? <Tex tex={tex} size={48} color={OK} /> : 2 ** fr.length) : ''}</div>
    </div>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const NO2: number[][] = [[], [3], [4], [5], [3, 4], [3, 5], [4, 5], [3, 4, 5]];
  const W2: number[][] = [[2, 4], [2, 3, 4], [2, 4, 5], [2, 3, 4, 5]];
  const rowT = (k: number) => (k === 0 ? at(scene, 1, 0.3) : k === 1 ? at(scene, 2, 0.2) : at(scene, 3, 0.0 + 0.09 * (k - 2)));
  const w2T = (j: number) => at(scene, 4, 0.3 + 0.16 * j);
  const events: [number, number[]][] = [[at(scene, 0, 0.4), [4]], [rowT(0), []], [rowT(1), [3]], ...NO2.slice(2).map((b, i) => [rowT(i + 2), b] as [number, number[]]), ...W2.map((b, j) => [w2T(j), b] as [number, number[]])];
  const seqs: Record<number, [number, St][]> = {};
  for (let n = 1; n <= 10; n++) seqs[n] = events.map(([t, b]) => [t, stateFor(n, b)] as [number, St]);
  return (
    <>
      <NTiles pos={PB} seqs={seqs} />
      <Label x={1020} y={170} center={false} start={at(scene, 0, 0.5)} size={48} weight={900} color={C.muted}>bosses in</Label>
      <Label x={1290} y={170} center={false} start={at(scene, 0, 0.5)} size={48} weight={900} color={C.muted}>free followers</Label>
      <Label x={1665} y={170} center={false} start={at(scene, 0, 0.5)} size={48} weight={900} color={C.muted}>sets</Label>
      <div style={{ position: 'absolute', left: 1000, top: 238, width: 880, height: 4, background: C.line }} />
      <Win from={0} to={L4}>
        {NO2.map((b, k) => <TRow key={k} k={k} b={b} start={rowT(k)} sStart={k === 0 ? at(scene, 1, 0.75) : k === 1 ? at(scene, 2, 0.7) : rowT(k) + 6} tex={k === 0 ? T`2^5 = 32` : k === 1 ? T`2^3 = 8` : undefined} />)}
        <Eq x={960} y={765} tex={T`32 + 8 + 16 + 16 + 4 + 4 + 8 + 2 = 90`} start={at(scene, 3, 0.72)} size={54} color={OK} />
      </Win>
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 1020, top: TY(0), height: 62, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>without 2:</div>
        <div style={{ position: 'absolute', left: 1665, top: TY(0), height: 62, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, color: OK }}>90</div>
        {W2.map((b, j) => <TRow key={j} k={j + 1} b={b} start={w2T(j)} sStart={w2T(j) + 6} />)}
        <Eq x={1440} y={TY(5) + 20} tex={T`4 + 2 + 4 + 2 = 12`} start={at(scene, 4, 0.8)} size={64} color={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const seqs: Record<number, [number, St][]> = {};
  return (
    <>
      <Eq x={960} y={170} tex={T`90 + 12 = 102`} start={at(scene, 0, 0.3)} size={130} />
      <Eq x={760} y={345} tex={T`102 + 1 = 103`} start={at(scene, 1, 0.3)} size={130} color={OK} />
      <Label x={760} y={540} start={at(scene, 1, 0.15)} size={56} weight={900} color={VIO}>+ 1 = the full set</Label>
      <ChoiceRow cx={960} y={680} size={72} start={L1} hiAt={lineEnd(scene, 1)} />
      <Answer x={1620} y={430} value="D" start={lineEnd(scene, 1)} chime={CHIME} />
      <Confetti x={1620} y={430} start={lineEnd(scene, 1)} seed={7} />
    </>
  );
};

// ---------- solution 2: in ----------
const Pairs: React.FC<{ cx: number; y: number; a: number; b: number; states: [boolean, boolean][]; start: number; step?: number; struck?: number }> = ({ cx, y, a, b, states, start, step = 10, struck }) => {
  const m = states.length;
  const gap = 56, pw = 178;
  return (
    <>
      {states.map(([sa, sb], i) => {
        const px = cx + (i - (m - 1) / 2) * (pw + gap);
        const st = start + i * step;
        return (
          <React.Fragment key={i}>
            <NTile n={a} x={px - 46} y={y} s={84} fs={48} seq={[[st, sa ? 'in' : 'out']]} start={st} />
            <NTile n={b} x={px + 46} y={y} s={84} fs={48} seq={[[st, sb ? 'in' : 'out']]} start={st} />
            {struck === i && <Cross x={px} y={y - 62} start={st + 14} size={64} />}
          </React.Fragment>
        );
      })}
    </>
  );
};

const SolIn: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const L2 = at(scene, 2);
  const seqs: Record<number, [number, St][]> = { 1: [[0, 'grey']], 2: [[at(scene, 0, 0.6), 'in']] };
  [4, 6, 8, 10].forEach((n, i) => { seqs[n] = [[at(scene, 1, 0.35 + 0.12 * i), 'in']]; });
  seqs[5] = [[L4, 'free']];
  seqs[7] = [[L4, 'free']];
  const rings: Record<number, [string, number]> = {
    2: [VIO, at(scene, 0, 0.55)],
    3: [VIO, at(scene, 2, 0.25)], 9: [VIO, at(scene, 2, 0.25)],
    5: [MET, at(scene, 2, 0.6)], 7: [MET, at(scene, 2, 0.85)],
  };
  return (
    <>
      <NTiles pos={P10} seqs={seqs} rings={rings} />
      <Label x={240} y={490} start={at(scene, 0, 0.3)} size={48} weight={900} color={MET}>1 stays out</Label>
      <Label x={400} y={235} start={at(scene, 0, 0.55)} size={60} weight={900} color={VIO}>split here</Label>
      <Chip x={60} y={165} center={false} start={at(scene, 1, 0.05)} color={GRN} size={64}>2 in</Chip>
      <TeamArc pos={P10} s={130} a={3} b={9} start={at(scene, 2, 0.3)} color={VIO} />
      <Win from={at(scene, 3, 0.05)} to={L4}>
        <Pairs cx={720} y={700} a={3} b={9} states={[[false, false], [false, true], [true, true], [true, false]]} start={at(scene, 3, 0.1)} step={Math.round(scene.lines[3].frames * 0.15)} struck={3} />
        <Label x={1470} y={640} start={at(scene, 3, 0.5)} size={64} weight={900} color={VIO}>3 ways</Label>
        <Label x={1470} y={730} start={at(scene, 3, 0.8)} size={48} weight={800} color={RED}>3 drags in 9</Label>
      </Win>
      <Label x={880} y={235} start={L4 + 8} size={60} weight={900} color={VIO}>×2</Label>
      <Label x={1200} y={235} start={L4 + 24} size={60} weight={900} color={VIO}>×2</Label>
      <Eq x={960} y={640} tex={T`3 \times 2 \times 2 = 12`} start={at(scene, 4, 0.6)} size={100} color={OK} />
    </>
  );
};

// ---------- solution 2: out ----------
const SolOut: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const T0 = at(scene, 0, 0.45);
  const seqs: Record<number, [number, St][]> = {
    1: [[0, 'grey']],
    3: [[at(scene, 3, 0.35), 'in'], [L(4), 'out']],
    6: [[at(scene, 3, 0.45), 'in'], [L(4), 'free']],
    9: [[at(scene, 3, 0.55), 'in'], [L(4), 'free']],
    7: [[L(5), 'free']],
  };
  const rings: Record<number, [string, number]> = {
    4: [ORG, T0], 8: [ORG, T0], 5: [BLU, T0 + 8], 10: [BLU, T0 + 8], 3: [VIO, T0 + 16], 6: [VIO, T0 + 16], 9: [VIO, T0 + 16], 7: [MET, T0 + 24],
  };
  const fr = (i: number) => Math.round(scene.lines[i].frames * 0.15);
  return (
    <>
      <NTiles pos={P10} seqs={seqs} rings={rings} />
      <Label x={240} y={490} start={at(scene, 0, 0.3)} size={48} weight={900} color={MET}>1 stays out</Label>
      <Chip x={60} y={165} center={false} start={at(scene, 0, 0.05)} color={C.ink} size={64}>2 out</Chip>
      <TeamArc pos={P10} s={130} a={4} b={8} start={T0} color={ORG} depth={85} />
      <TeamArc pos={P10} s={130} a={5} b={10} start={T0 + 8} color={BLU} depth={120} />
      <TeamArc pos={P10} s={130} a={3} b={6} start={T0 + 16} color={VIO} depth={50} />
      <TeamArc pos={P10} s={130} a={6} b={9} start={T0 + 20} color={VIO} depth={50} />
      <Win from={L(1)} to={L(2)}>
        <Pairs cx={640} y={710} a={4} b={8} states={[[false, false], [false, true], [true, true]]} start={at(scene, 1, 0.2)} step={fr(1)} />
        <Label x={1330} y={670} start={at(scene, 1, 0.65)} size={64} weight={900} color={ORG}>3 ways</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Pairs cx={640} y={710} a={5} b={10} states={[[false, false], [false, true], [true, true]]} start={at(scene, 2, 0.2)} step={fr(2)} />
        <Label x={1330} y={670} start={at(scene, 2, 0.65)} size={64} weight={900} color={BLU}>3 ways</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        {[3, 6, 9].map((n, i) => <NTile key={n} n={n} x={620 + i * 100} y={710} s={84} fs={48} seq={[[at(scene, 3, 0.6), 'in']]} start={at(scene, 3, 0.55)} />)}
        <Label x={1330} y={670} start={at(scene, 3, 0.7)} size={64} weight={900} color={VIO}>1 way</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <NTile n={3} x={190} y={700} s={84} fs={48} seq={[[0, 'out']]} start={at(scene, 4, 0.0)} />
        <Pairs cx={720} y={700} a={6} b={9} states={[[false, false], [true, false], [false, true], [true, true]]} start={at(scene, 4, 0.15)} step={fr(4)} />
        <Label x={1500} y={610} start={at(scene, 4, 0.55)} size={64} weight={900} color={VIO}>4 ways</Label>
        <Eq x={1500} y={675} tex={T`1 + 4 = 5`} start={at(scene, 4, 0.8)} size={84} color={VIO} />
      </Win>
      <Win from={L(5)}>
        <NTile n={7} x={780} y={710} s={84} fs={48} seq={[[0, 'out']]} start={at(scene, 5, 0.05)} />
        <NTile n={7} x={900} y={710} s={84} fs={48} seq={[[0, 'in']]} start={at(scene, 5, 0.1)} />
        <Label x={1330} y={670} start={at(scene, 5, 0.15)} size={64} weight={900} color={MET}>2 ways</Label>
      </Win>
      <Eq x={1200} y={165} tex={T`3 \times 3 \times 5 \times 2 = 90`} start={at(scene, 5, 0.6)} size={88} color={OK} />
    </>
  );
};

// ---------- solution 2: total ----------
const SolTotal2: SceneComponent = ({ scene }) => (
  <>
    <Eq x={960} y={190} tex={T`12 + 90 + 1 = 103`} start={at(scene, 0, 0.3)} size={140} color={OK} />
    <Card x={260} y={470} w={1400} h={330} start={at(scene, 1, 0.1)} color={VIO} />
    <Label x={960} y={520} start={at(scene, 1, 0.3)} size={72} weight={900} color={VIO} w={1300}>One number links the teams?</Label>
    <Label x={960} y={650} start={at(scene, 2, 0.15)} size={72} weight={900} color={GRN} w={1300}>Split on it, then multiply.</Label>
  </>
);

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; start: number; letter: string; value: string }> = ({ x, start, letter, value }) => (
  <>
    <Card x={x} y={165} w={580} h={440} start={start} />
    <Label x={x + 290} y={185} start={start + 4} size={88} weight={900} color={RED}>{letter} · {value}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const e = at(scene, 2, 0.1);
  return (
    <>
      <TrapCard x={60} start={at(scene, 0, 0.05)} letter="A" value="90" />
      <Eq x={350} y={330} tex={T`90 + \cancel{12} + \cancel{1}`} start={at(scene, 0, 0.3)} size={66} />
      <Label x={350} y={450} start={at(scene, 0, 0.55)} size={50} weight={800} color={RED} w={520}>no sets with 2: the full set has 2 too</Label>
      <TrapCard x={670} start={at(scene, 1, 0.05)} letter="C" value="102" />
      <Eq x={960} y={330} tex={T`103 - 1 = 102`} start={at(scene, 1, 0.3)} size={66} />
      <Label x={960} y={450} start={at(scene, 1, 0.55)} size={50} weight={800} color={RED} w={520}>forgot the full set</Label>
      <Label x={960} y={535} start={e} size={50} weight={800} color={RED} w={520}>or no empty set</Label>
      <NTiles pos={(n) => [330 + 140 * (n - 1), 690]} s={92} fs={48} start={at(scene, 2, 0.1)} />
      <Tick x={960} y={755} start={at(scene, 2, 0.45)}>the empty set counts!</Tick>
      <TrapCard x={1280} start={at(scene, 3, 0.05)} letter="E" value="128" />
      <Eq x={1570} y={280} tex={T`2^7 = 128`} start={at(scene, 3, 0.3)} size={72} />
      <Switches x={1570} y={395} n={7} start={at(scene, 3, 0.45)} />
      <Label x={1570} y={450} start={at(scene, 3, 0.7)} size={48} weight={800} color={RED} w={520}>✗ the rules tie numbers together</Label>
    </>
  );
};

// ---------- parity ----------
const Parity: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const seqs: Record<number, [number, St][]> = { 1: [[0, 'grey']], 7: [[at(scene, 1, 0.6), 'free']] };
  const rings: Record<number, [string, number]> = { 7: [VIO, at(scene, 0, 0.45)] };
  const boxes = ['90', '96', '102', '128'];
  return (
    <>
      <Chip x={1520} y={165} start={at(scene, 0, 0.05)} color={VIO} soft size={72}>B · 96 ?</Chip>
      <NTiles pos={P10} seqs={seqs} rings={rings} />
      <Label x={1295} y={245} start={at(scene, 0, 0.6)} size={56} weight={900} color={RED}>
        <span style={{ textDecoration: 'line-through' }}>14</span>
      </Label>
      <RowArc pos={P10} s={130} a={1} b={7} start={at(scene, 1, 0.3)} color={MET} dur={20} />
      <Win from={L2} to={L4}>
        <Eq x={600} y={555} tex={T`\{3, 6, 7, 9\}`} start={at(scene, 2, 0.15)} size={72} />
        <Eq x={1320} y={555} tex={T`\{3, 6, 9\}`} start={at(scene, 2, 0.3)} size={72} />
        <Label x={600} y={650} start={at(scene, 2, 0.35)} size={48} weight={800} color={VIO}>with 7</Label>
        <Label x={1320} y={650} start={at(scene, 2, 0.35)} size={48} weight={800} color={VIO}>without 7</Label>
        <Label x={960} y={565} start={at(scene, 2, 0.5)} size={56} weight={900} color={VIO}>pair</Label>
        <Label x={960} y={715} start={at(scene, 2, 0.65)} size={64} weight={900} color={VIO}>pairs: an even number of sets</Label>
        <Label x={960} y={790} start={at(scene, 3, 0.25)} size={64} weight={900} color={OK}>even + 1 (full set) = odd</Label>
      </Win>
      <Win from={L4}>
        {boxes.map((v, i) => {
          const s = at(scene, 4, 0.15 + 0.17 * i);
          return (
            <div key={v}>
              <Card x={175 + i * 320} y={580} w={290} h={200} start={s} color={RED} />
              <Label x={175 + i * 320 + 145} y={595} start={s} size={84} weight={900} color={RED}><span style={{ textDecoration: 'line-through' }}>{v}</span></Label>
              <Label x={175 + i * 320 + 145} y={700} start={s + 6} size={56} weight={900} color={RED}>even</Label>
            </div>
          );
        })}
        <Card x={175 + 4 * 320} y={580} w={290} h={200} start={at(scene, 5, 0.25)} color={OK} />
        <Label x={175 + 4 * 320 + 145} y={595} start={at(scene, 5, 0.25)} size={84} weight={900} color={OK}>103</Label>
        <Label x={175 + 4 * 320 + 145} y={700} start={at(scene, 5, 0.35)} size={56} weight={900} color={OK}>odd</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ = 'The numbers 1 to 8, same rule. How many sets are there, including the empty set?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1800} sz={50} start={0}>{VQ}</QCard>
    <NTiles pos={P8} ns={[1, 2, 3, 4, 5, 6, 7, 8]} s={150} fs={72} start={at(scene, 0, 0.3)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={165} w={1240} sz={50}>{VQ}</QCard>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const a = [0.55, 0.68, 0.82].map((t) => at(scene, 0, t));
  const ns = [1, 2, 3, 4, 5, 6, 7, 8];
  const seqs: Record<number, [number, St][]> = {
    1: [[0, 'grey']],
    2: [[at(scene, 0, 0.3), 'in'], [L2, 'out']],
    4: [[a[0] + 12, 'in'], [L2, 'out']],
    6: [[a[1] + 12, 'in'], [L2, 'out']],
    8: [[a[2] + 12, 'in'], [L2, 'out']],
    3: [[L1, 'free'], [L2, 'out']],
    5: [[L1 + 4, 'free'], [L2, 'out'], [L3, 'free']],
    7: [[L1 + 8, 'free'], [L2, 'out'], [L3, 'free']],
  };
  const rings: Record<number, [string, number]> = { 4: [ORG, at(scene, 2, 0.4)], 8: [ORG, at(scene, 2, 0.4)], 3: [VIO, at(scene, 2, 0.5)], 6: [VIO, at(scene, 2, 0.5)] };
  return (
    <>
      <NTiles pos={P8} ns={ns} s={150} fs={72} seqs={seqs} rings={rings} />
      {[4, 6, 8].map((n, i) => <RowArc key={n} pos={P8} s={150} a={2} b={n} start={a[i]} endAt={L2} />)}
      <Chip x={60} y={165} center={false} start={at(scene, 0, 0.05)} color={GRN} size={64}>2 in</Chip>
      <Win from={L2}><Chip x={60} y={165} center={false} start={L2} color={C.ink} size={64}>2 out</Chip></Win>
      <Win from={L1} to={L2}><Eq x={960} y={690} tex={T`2 \times 2 \times 2 = 8`} start={at(scene, 1, 0.6)} size={100} color={OK} /></Win>
      <TeamArc pos={P8} s={150} a={4} b={8} start={at(scene, 2, 0.4)} color={ORG} depth={70} />
      <TeamArc pos={P8} s={150} a={3} b={6} start={at(scene, 2, 0.5)} color={VIO} depth={50} />
      <Label x={1230} y={615} start={at(scene, 2, 0.7)} size={56} weight={900} color={ORG}>3 ways</Label>
      <Label x={960} y={590} start={at(scene, 2, 0.8)} size={56} weight={900} color={VIO}>3 ways</Label>
      <Win from={L3} to={L4}><Eq x={960} y={690} tex={T`3 \times 3 \times 2 \times 2 = 36`} start={at(scene, 3, 0.6)} size={100} color={OK} /></Win>
      <Win from={L4}>
        <Eq x={800} y={690} tex={T`8 + 36 + 1 = 45`} start={at(scene, 4, 0.3)} size={120} color={OK} />
        <Answer x={1740} y={650} value="45" start={lineEnd(scene, 4)} chime={CHIME} />
        <Tick x={1740} y={800} start={lineEnd(scene, 4) + 6}>odd ✓</Tick>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Card x={160} y={190} w={1600} h={470} start={at(scene, 0, 0.05)} color={GRN} />
      <Label x={960} y={225} start={at(scene, 0, 0.1)} size={70} weight={900} color={GRN} w={1440}>Decide the numbers that force others first</Label>
      <Label x={960} y={365} start={at(scene, 0, 0.55)} size={62} weight={800} w={1440}>Whatever isn't forced is a free choice</Label>
      <Label x={960} y={520} start={at(scene, 1, 0.2)} size={52} weight={900} color={VIO} w={1500}>One number links everything? Split on it, then multiply.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-one': SolOne,
  'sol1-roles': SolRoles,
  'sol1-twelve': SolTwelve,
  'sol1-table': SolTable,
  'sol1-total': SolTotal,
  'sol2-in': SolIn,
  'sol2-out': SolOut,
  'sol2-total': SolTotal2,
  traps: Traps,
  parity: Parity,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): ten number tiles, 2 pulls in 4, 6, 8, 10. No count, no choices, no answer.
export const Thumb: React.FC = () => {
  const pos: Pos = (n) => [30 + 66 * (n - 1), 340];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="u" style={{ color: VIO }}>100?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 660, height: 600, transform: 'scale(1)' }}>
          <NTiles pos={pos} s={62} fs={38} start={-30} seqs={{ 2: [[-30, 'in']], 4: [[-30, 'outline']], 6: [[-30, 'outline']], 8: [[-30, 'outline']], 10: [[-30, 'outline']] }} />
          {[4, 6, 8, 10].map((n) => <RowArc key={n} pos={pos} s={60} a={2} b={n} start={-30} w={12} />)}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
