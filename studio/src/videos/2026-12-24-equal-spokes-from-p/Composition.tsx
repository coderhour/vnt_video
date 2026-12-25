import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-equal-spokes-from-p';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary, OK = C.green, VIO = C.violet, AMB = C.amber, RED = C.red, INK = C.ink;

// ---------- geometry (brief.md: P centre, radius 300; drawn PAB 26, PBC 38, so NOT to scale) ----------
type Pt = [number, number];
const PT: Record<string, Pt> = { P: [700, 540], A: [430.4, 671.5], B: [969.6, 671.5], C: [762.4, 246.6] };
const COL = { PAB: AMB, PBC: GRN, PCA: VIO } as const;
type TriK = keyof typeof COL;
const TRI: Record<TriK, string[]> = { PAB: ['P', 'A', 'B'], PBC: ['P', 'B', 'C'], PCA: ['P', 'C', 'A'] };
// angle tags: vertex V, between rays to a and b; text sits d px from V along the bisector
type TagK = 'PAB' | 'PAC' | 'PBA' | 'PBC' | 'PCB' | 'PCA';
const TAGS: Record<TagK, { V: string; a: string; b: string; d: number; tri: TriK }> = {
  PAB: { V: 'A', a: 'P', b: 'B', d: 215, tri: 'PAB' },
  PBA: { V: 'B', a: 'P', b: 'A', d: 215, tri: 'PAB' },
  PBC: { V: 'B', a: 'P', b: 'C', d: 200, tri: 'PBC' },
  PCB: { V: 'C', a: 'P', b: 'B', d: 190, tri: 'PBC' },
  PCA: { V: 'C', a: 'P', b: 'A', d: 195, tri: 'PCA' },
  PAC: { V: 'A', a: 'P', b: 'C', d: 195, tri: 'PCA' },
};
type Tag = { k: TagK; text: string; start: number; end?: number; color?: string; swap?: [number, string]; pulse?: number[] };
const tg = (k: TagK, text: string, start: number, o: Partial<Tag> = {}): Tag => ({ k, text, start, ...o });
type Fill = { k: TriK; start: number; end?: number };
type Hi = { a: string; b: string; start: number; end?: number; color?: string };

const useW = (f: number, start: number, end?: number, fade = 8) => ease(f, start, fade) * (end === undefined ? 1 : 1 - ease(f, end - 6, 6));
const unit = (p: Pt, q: Pt): Pt => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };

const Fig: React.FC<{
  tags?: Tag[]; fills?: Fill[]; hi?: Hi[]; ticks?: { a: string; at: number }[];
  arc?: { text: string; start: number; color?: string; glow?: number; r?: number; swap?: [number, string] } | null;
  sw?: number; lab?: number; tagPx?: number; thumb?: boolean; spokeP?: number; triP?: number; cornerOnly?: boolean; bright?: boolean;
  children?: React.ReactNode;
}> = ({ tags = [], fills = [], hi = [], ticks = [], arc = null, sw = 6, lab = 54, tagPx = 48, thumb = false, spokeP = 1, triP = 1, children }) => {
  const f = useCurrentFrame();
  const P = PT.P;
  const line = (a: Pt, b: Pt, p: number) => [a[0], a[1], a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const pl = (ks: string[]) => ks.map((k) => PT[k].join(',')).join(' ');
  const tick = (a: string, col: string, w: number, h: number) => {
    const p = PT[a], q = a === 'P' ? PT.P : PT.P;
    void q;
    const m: Pt = [(P[0] + p[0]) / 2, (P[1] + p[1]) / 2];
    const [ux, uy] = unit(P, p);
    return <line x1={m[0] + uy * h} y1={m[1] - ux * h} x2={m[0] - uy * h} y2={m[1] + ux * h} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  };
  const wedge = (V: Pt, a: Pt, b: Pt, r: number) => {
    const a1 = Math.atan2(a[1] - V[1], a[0] - V[0]), a2 = Math.atan2(b[1] - V[1], b[0] - V[0]);
    const d = ((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    const mid = a1 + d / 2;
    const p1: Pt = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], p2: Pt = [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)];
    return { mid, path: `M ${V[0]} ${V[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`, arc: `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}` };
  };
  const cw = wedge(PT.C, PT.A, PT.B, arc?.r ?? 80);
  const lbl: Record<string, Pt> = { A: [388, 712], B: [1012, 712], C: [762, 196], P: [742, 515] };
  const spokes = ['A', 'B', 'C'];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, fontFamily: 'inherit' }}>
      {fills.map((fl, i) => <polygon key={i} points={pl(TRI[fl.k])} fill={COL[fl.k]} opacity={0.2 * useW(f, fl.start, fl.end, 12)} />)}
      {tags.map((t, i) => {
        const g = TAGS[t.k];
        const w = wedge(PT[g.V], PT[g.a], PT[g.b], 120);
        const col = t.color ?? COL[g.tri];
        const o = useW(f, t.start, t.end);
        const pu = (t.pulse ?? []).reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 30)))), 0);
        const V = PT[g.V];
        const x = V[0] + g.d * Math.cos(w.mid), y = V[1] + g.d * Math.sin(w.mid);
        const txt = t.swap && f >= t.swap[0] ? t.swap[1] : t.text;
        return (
          <g key={i} opacity={o}>
            <path d={w.path} fill={col} opacity={0.3 + 0.3 * pu} stroke={col} strokeWidth={3} />
            <text x={x} y={y + tagPx * 0.35} textAnchor="middle" fontSize={tagPx} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={11} paintOrder="stroke" transform={`translate(${x} ${y}) scale(${1 + 0.25 * pu}) translate(${-x} ${-y})`}>{txt}</text>
          </g>
        );
      })}
      {arc && (
        <g opacity={useW(f, arc.start)}>
          <path d={cw.path} fill={arc.color ?? INK} opacity={0.08 + 0.3 * (arc.glow !== undefined ? ease(f, arc.glow, 12) : 0)} />
          <path d={cw.arc} fill="none" stroke={arc.color ?? INK} strokeWidth={6} />
          <line x1={806} y1={318} x2={862} y2={318} stroke={arc.color ?? INK} strokeWidth={3} />
          <text x={900} y={318 + lab * 0.35} textAnchor="middle" fontSize={thumb ? 90 : lab + 8} fontWeight={900} fill={arc.color ?? INK} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">{arc.swap && f >= arc.swap[0] ? arc.swap[1] : arc.text}</text>
        </g>
      )}
      <polyline points={pl(['A', 'B', 'C', 'A'])} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={1800} strokeDashoffset={1800 * (1 - triP)} />
      {spokes.map((k) => { const [x1, y1, x2, y2] = line(P, PT[k], spokeP); return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={sw} strokeLinecap="round" />; })}
      {hi.map((h, i) => { const a = PT[h.a], b = PT[h.b]; return <line key={'h' + i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={h.color ?? GRN} strokeWidth={sw + 9} strokeLinecap="round" opacity={0.75 * useW(f, h.start, h.end)} />; })}
      {spokeP >= 1 && spokes.map((k) => {
        const fl = ticks.find((t) => t.a === k);
        const pu = fl ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - fl.at) / 28))) : 0;
        return <g key={'t' + k}>{pu > 0.02 ? tick(k, AMB, 8, 24) : tick(k, INK, thumb ? 11 : 4, thumb ? 30 : 18)}</g>;
      })}
      <circle cx={P[0]} cy={P[1]} r={thumb ? 14 : 9} fill={INK} opacity={ease(f, 0, 6)} />
      {Object.entries(lbl).filter(([k]) => !(thumb && k === 'P')).map(([k, p]) => (
        <text key={k} x={p[0]} y={p[1] + lab * 0.35} textAnchor="middle" fontSize={lab} fontWeight={900} fill={INK} fontStyle="italic">{k}</text>
      ))}
      {children}
    </svg>
  );
};

// ---------- building blocks ----------
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 8px 30px rgba(33,196,93,0.4)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;
const NotScale: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Label x={x} y={y} start={start} size={48} weight={700} color={C.muted}>(figure not to scale)</Label>;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 5;

// ---------- question card and choices ----------
const CH = [40, 50, 55, 60, 70];
const LET = 'ABCDE';
const Q: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m?: number[]; a?: string; b?: string }> = ({ x = 1080, y = 140, w = 800, sz = 48, m = [], a = '20°', b = '30°' }) => {
  const f = useCurrentFrame();
  const mk = (i: number, ch: React.ReactNode) => (m[i] === undefined ? <span>{ch}</span> : <Mark on={m[i]}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 10) }}>
      Point <i>P</i> is inside triangle <i>ABC</i> with {mk(0, 'PA = PB = PC')}. If {mk(1, `∠PAB = ${a}`)} and {mk(2, `∠PBC = ${b}`)}, what is {mk(3, '∠ACB')} in degrees?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number; size?: number }> = ({ x, y, pulses = [], greenAt = INF, reds = {}, start = 0, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green || red ? '#fff' : C.muted, marginRight: 8 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 1080;
const G20 = (st: number, pulse = false): Tag[] => [tg('PAB', '20°', st, { pulse: pulse ? [st] : [] })];
const GIVEN = (): Tag[] => [tg('PAB', '20°', -20), tg('PBC', '30°', -20)];
const ALL_FILLS: Fill[] = [{ k: 'PAB', start: -20 }, { k: 'PBC', start: -20 }, { k: 'PCA', start: -20 }];
const QARC = { text: '?', start: -20, color: VIO };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void scene;
  return (
    <>
      <Fig spokeP={ease(f, 12, 30)} triP={ease(f, 40, 36)} tags={[tg('PAB', '20°', 76), tg('PBC', '30°', 84)]} arc={{ text: '?', start: 90, color: VIO }} />
      <Chip x={RX + 40} y={430} start={96} color={VIO} size={80}>How big is ∠C?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig tags={GIVEN().map((t, i) => ({ ...t, pulse: [L(2, i ? 0.55 : 0.2)] }))}
        ticks={[{ a: 'A', at: L(1, 0.5) }, { a: 'B', at: L(1, 0.58) }, { a: 'C', at: L(1, 0.66) }]}
        arc={{ ...QARC, start: -20, glow: L(3, 0.2) }} />
      <Q m={[L(1, 0.45), L(2, 0.1), L(2, 0.55), L(3, 0.15)]} />
      <ChoiceRow x={RX} y={480} start={L(4, 0)} pulses={[L(4, 0.2), L(4, 0.38), L(4, 0.5), L(4, 0.63), L(4, 0.8)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig fills={[{ k: 'PAB', start: L(0, 0.22) }, { k: 'PBC', start: L(0, 0.4) }, { k: 'PCA', start: L(0, 0.58) }]} tags={GIVEN()} arc={{ ...QARC, start: -20, glow: L(1, 0.2) }} />
      <Chip x={RX} y={250} start={L(1, 0.15)} color={VIO} soft size={56}>Goal: ∠ACB = ?</Chip>
      <NotScale x={RX} y={400} start={L(1, 0.62)} />
    </>
  );
};

const PauseSide: React.FC<{ y: number }> = ({ y }) => <Label x={RX + 10} y={y} w={330} start={0} size={60} weight={900}>Pause &amp; try it!</Label>;
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig tags={GIVEN()} arc={QARC} />
    <Q />
    <ChoiceRow x={RX} y={440} />
    <PauseSide y={620} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '1640px 692px' }}>
      <Countdown scene={scene} seconds={5} x={1640} y={722} tick={TICK} label={<span />} />
    </div>
  </>
);

// ---------- solution 1 ----------
const SolPairs: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const y1 = L(3, 0.62);
  return (
    <>
      <Fig fills={[{ k: 'PAB', start: L(0, 0.2) }, { k: 'PBC', start: L(2, 0.05) }, { k: 'PCA', start: L(3, 0.05) }]}
        hi={[{ a: 'P', b: 'A', start: L(0, 0.35), end: L(1, 0.1) }, { a: 'P', b: 'B', start: L(0, 0.55), end: L(1, 0.1) }, { a: 'P', b: 'B', start: L(2, 0.1), end: L(2, 0.5) }, { a: 'P', b: 'C', start: L(2, 0.25), end: L(2, 0.5) }, { a: 'P', b: 'C', start: L(3, 0.1), end: L(3, 0.4) }, { a: 'P', b: 'A', start: L(3, 0.25), end: L(3, 0.4) }]}
        tags={[tg('PAB', '20°', -20, { pulse: [L(1, 0.1)] }), tg('PBA', '20°', L(1, 0.5)), tg('PBC', '30°', -20, { pulse: [L(2, 0.5)] }), tg('PCB', '30°', L(2, 0.72)), tg('PCA', 'y', y1), tg('PAC', 'y', L(3, 0.8))]}
        arc={QARC} />
      <EqSplit x={RX} y={200} size={48} parts={[[T`PA = PB`, L(0, 0.3)], [T`\Rightarrow\ \angle PAB = \angle PBA`, L(0, 0.55)]]} />
      <Chip x={RX} y={285} start={L(1, 0.1)} color={AMB} size={60}>20° and 20°</Chip>
      <EqSplit x={RX} y={400} size={48} parts={[[T`PB = PC`, L(2, 0.25)], [T`\Rightarrow\ \angle PBC = \angle PCB`, L(2, 0.5)]]} />
      <Chip x={RX} y={485} start={L(2, 0.7)} color={GRN} size={60}>30° and 30°</Chip>
      <EqSplit x={RX} y={600} size={48} parts={[[T`PC = PA`, L(3, 0.2)], [T`\Rightarrow\ \angle PCA = \angle PAC`, L(3, 0.45)]]} />
      <Chip x={RX} y={685} start={y1} color={VIO} size={60}>y and y</Chip>
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const y40 = L(2, 0.25);
  return (
    <>
      <Fig fills={ALL_FILLS} tags={[tg('PAB', '20°', -20), tg('PBA', '20°', -20), tg('PBC', '30°', -20), tg('PCB', '30°', -20), tg('PCA', 'y', -20, { swap: [y40, '40°'], pulse: [y40] }), tg('PAC', 'y', -20, { swap: [y40, '40°'], pulse: [y40] })]} arc={QARC} />
      <EqSplit x={RX} y={190} size={48} parts={[[T`20^\circ`, L(0, 0.3)], [T`+\,20^\circ`, L(0, 0.4)], [T`+\,30^\circ`, L(0, 0.5)], [T`+\,30^\circ`, L(0, 0.6)], [T`+\,y + y`, L(0, 0.7)]]} />
      <EqSplit x={RX} y={275} size={56} parts={[[T`=\,180^\circ`, L(0, 0.88)]]} />
      <EqSplit x={RX} y={390} size={56} parts={[[T`20 + 20 + 30 + 30 = 100`, L(1, 0.3)]]} />
      <EqSplit x={RX} y={480} size={56} parts={[[T`180 - 100 = 80`, L(1, 0.55)]]} />
      <EqSplit x={RX} y={570} size={56} parts={[[T`y + y = 80^\circ`, L(1, 0.8)]]} />
      <EqSplit x={RX} y={690} size={90} parts={[[T`y = 40^\circ`, y40]]} lastColor={VIO} />
    </>
  );
};

const SolClose: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Fig fills={ALL_FILLS} tags={[tg('PAB', '20°', -20), tg('PBA', '20°', -20), tg('PBC', '30°', -20), tg('PCB', '30°', -20, { pulse: [L(0, 0.4)] }), tg('PCA', '40°', -20, { pulse: [L(0, 0.7)] }), tg('PAC', '40°', -20)]}
        arc={{ text: '?', start: -20, color: VIO, glow: L(0, 0.1), swap: [end, '70°'] }}>
        {null}
      </Fig>
      <Label x={RX} y={170} start={L(0, 0.15)} size={52} color={C.muted}>Corner C = 30° + y</Label>
      <EqSplit x={RX} y={260} size={60} parts={[[T`\angle ACB`, L(1, 0.05)], [T`= 30^\circ`, L(0, 0.5)], [T`+\,40^\circ`, L(1, 0.35)]]} />
      <EqSplit x={RX} y={370} size={110} parts={[[T`\angle ACB = 70^\circ`, L(2, 0.05)]]} lastColor={OK} />
      <ChoiceRow x={RX} y={550} start={L(2, 0)} greenAt={end} />
      <Confetti x={1700} y={795} start={end} seed={5} />
      <Badge x={1700} y={795} value="70°" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L7 = L(6);
  const l4 = L(3, 0.3);
  const fade30 = L(5, 0.25);
  const e30 = fade30 + 20;
  return (
    <>
      <Fig fills={ALL_FILLS} arc={{ text: '?', start: -20, color: VIO, glow: L(3, 0.1) }}
        tags={[tg('PAB', '20°', -20), tg('PBA', '20°', -20), tg('PBC', '30°', -20, { end: e30 }), tg('PCB', '30°', -20, { end: e30 }), tg('PCA', 'y', -20), tg('PAC', 'y', -20)]} />
      <Card x={RX} y={150} w={800} h={420} start={L(0, 0.35)} end={L(1, 0)} color={VIO} />
      <Label x={RX + 40} y={175} start={L(0, 0.4)} end={L(1, 0)} size={56} weight={900}>Three equal pairs</Label>
      <Chip x={RX + 40} y={255} start={L(0, 0.55)} end={L(1, 0)} color={AMB} size={60}>20° 20°</Chip>
      <Chip x={RX + 40} y={355} start={L(0, 0.72)} end={L(1, 0)} color={GRN} size={60}>30° 30°</Chip>
      <Chip x={RX + 40} y={455} start={L(0, 0.88)} end={L(1, 0)} color={VIO} size={60}>y y</Chip>
      <EqSplit x={RX} y={200} end={L(2, 0)} size={56} parts={[[T`\text{one of each pair}`, L(1, 0.15)]]} />
      <EqSplit x={RX} y={300} end={L(2, 0)} size={56} parts={[[T`180^\circ \div 2 = 90^\circ`, L(1, 0.5)]]} />
      <EqSplit x={RX} y={200} end={L7} size={60} parts={[[T`20 + 30 + y = 90`, L(2, 0.5)]]} />
      <Label x={RX} y={300} start={l4} end={L(4, 0)} size={52} color={VIO}>corner C = 30 + y</Label>
      <Label x={RX} y={380} start={L(3, 0.65)} end={L(4, 0)} size={52} color={AMB}>only the 20 is outside</Label>
      <EqSplit x={RX} y={390} end={L7} size={64} parts={[[T`\angle ACB = 90^\circ - 20^\circ`, L(4, 0.35)]]} />
      <EqSplit x={RX} y={470} end={L7} size={90} parts={[[T`= 70^\circ`, L(4, 0.8)]]} lastColor={OK} />
      <Label x={RX} y={590} start={fade30} end={L7} size={52} color={C.muted}>The 30° never mattered.</Label>
      <Card x={RX} y={560} w={800} h={260} start={L7} color={GRN} />
      <Label x={RX + 36} y={590} w={720} start={L(6, 0.3)} size={50} weight={900}>Pick this when you know the pair away from your corner.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const reds: Record<number, number> = { 0: L(0, 0.2), 1: L(1, 0.2), 3: L(2, 0.2), 2: L(5, 0.2) };
  const L6 = L(6);
  const CX = RX, CW = 800;
  return (
    <>
      <Fig fills={ALL_FILLS} arc={{ text: '?', start: -20, color: VIO }}
        tags={[tg('PAB', '20°', -20, { pulse: [L(2, 0.4)] }), tg('PBA', '20°', -20, { pulse: [L(1, 0.4)] }), tg('PBC', '30°', -20, { pulse: [L(1, 0.4)] }), tg('PCB', '30°', -20, { pulse: [L(6, 0.5)] }),
          tg('PCA', '40°', -20, { color: RED, end: L(1, 0) }), tg('PCA', '40°', L(1, 0), { pulse: [L(6, 0.5)] }), tg('PAC', '40°', -20, { pulse: [L(2, 0.4)] })]} />
      <ChoiceRow x={CX} y={140} reds={reds} />
      <Card x={CX} y={250} w={CW} h={400} start={0} end={L6} />
      <EqSplit x={CX + 30} y={290} end={L(1, 0)} size={56} parts={[[T`40^\circ = \angle PCA`, L(0, 0.35)]]} />
      <Label x={CX + 30} y={390} start={L(0, 0.7)} end={L(1, 0)} size={50} color={RED}>only part of corner C</Label>
      <EqSplit x={CX + 30} y={290} end={L(2, 0)} size={56} parts={[[T`\text{corner } B = 20^\circ + 30^\circ`, L(1, 0.35)]]} />
      <Label x={CX + 30} y={390} start={L(1, 0.65)} end={L(2, 0)} size={50} color={RED}>that is 50°, but at B</Label>
      <EqSplit x={CX + 30} y={290} end={L(3, 0)} size={56} parts={[[T`\text{corner } A = 20^\circ + 40^\circ`, L(2, 0.35)]]} />
      <Label x={CX + 30} y={390} start={L(2, 0.65)} end={L(3, 0)} size={50} color={RED}>that is 60°, but at A</Label>
      <Label x={CX + 30} y={290} start={L(3, 0.2)} end={L(5, 0)} size={52} weight={900} color={RED}>Equal lines ⇒ equilateral?</Label>
      <Chip x={CX + 30} y={390} start={L(4, 0.25)} end={L(5, 0)} color={RED} soft size={56}>all six = 30°?</Chip>
      <Label x={CX + 30} y={500} start={L(4, 0.6)} end={L(5, 0)} size={48} color={RED}>two of them are 20°</Label>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(3, 0.5), 10) * (1 - ease(f, L(5, 0) - 7, 7)) }}>
        {(() => { const c: Pt = [1750, 500], R = 85; const v = [0, 1, 2].map((k) => [c[0] + R * Math.sin((k * 2 * Math.PI) / 3), c[1] - R * Math.cos((k * 2 * Math.PI) / 3)]); return (<>
          <polygon points={v.map((p) => p.join(',')).join(' ')} fill="rgba(245,159,10,0.2)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {v.map((p, i) => <line key={i} x1={c[0]} y1={c[1]} x2={p[0]} y2={p[1]} stroke={INK} strokeWidth={4} />)}
          <line x1={c[0] - 100} y1={c[1] - 100} x2={c[0] + 100} y2={c[1] + 100} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, L(4, 0.55), 10)} /></>); })()}
      </svg>
      <EqSplit x={CX + 30} y={290} end={L6} size={56} parts={[[T`55^\circ + 20^\circ = 75^\circ`, L(5, 0.4)]]} />
      <Label x={CX + 30} y={390} start={L(5, 0.6)} end={L6} size={50} color={RED}>75° ≠ 90°</Label>
      <Card x={CX} y={250} w={CW} h={300} start={L6} color={GRN} />
      <Label x={CX + 36} y={280} w={CW - 70} size={54} weight={900} start={L(6, 0.35)}>Write every small angle on the picture, then add only the ones at your corner.</Label>
    </>
  );
};

// ---------- variant ----------
const VAR_TAGS = (): Tag[] => [tg('PAB', '27°', -20), tg('PBC', '22°', -20)];
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig tags={VAR_TAGS()} arc={QARC} />
      <Chip x={RX} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Q y={290} a="27°" b="22°" m={[L(0, 0.2), L(0, 0.45), L(0, 0.78), L(1, 0.15)]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig tags={VAR_TAGS()} arc={QARC} />
    <Q a="27°" b="22°" />
    <PauseSide y={560} />
    <Countdown scene={scene} seconds={5} x={1640} y={665} tick={TICK} label={<span />} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 2);
  const y41 = L(0, 0.8);
  return (
    <>
      <Fig fills={ALL_FILLS} tags={[tg('PAB', '27°', -20), tg('PBA', '27°', L(0, 0.3)), tg('PBC', '22°', -20), tg('PCB', '22°', L(0, 0.3)), tg('PCA', 'y', L(0, 0.5), { swap: [y41, '41°'], pulse: [y41] }), tg('PAC', 'y', L(0, 0.5), { swap: [y41, '41°'] })]}
        arc={{ text: '?', start: -20, color: VIO, glow: L(1, 0.5), swap: [L(2, 0.05), '63°'] }} />
      <EqSplit x={RX} y={190} size={54} parts={[[T`27 + 22 + y = 90`, L(0, 0.45)]]} />
      <EqSplit x={RX} y={285} size={70} parts={[[T`y = 41^\circ`, y41]]} lastColor={VIO} />
      <EqSplit x={RX} y={400} size={56} parts={[[T`\angle ACB = 22^\circ + 41^\circ`, L(1, 0.35)]]} />
      <EqSplit x={RX} y={500} size={100} parts={[[T`= 63^\circ`, L(2, 0.05)]]} lastColor={OK} />
      <EqSplit x={RX} y={650} size={56} parts={[[T`90^\circ - 27^\circ = 63^\circ`, L(3, 0.5)]]} />
      <Confetti x={1700} y={820} start={end} seed={9} />
      <Badge x={1700} y={820} value="63°" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cp = ease(f, L(2, 0.55), 50);
  const R = 300, len = 2 * Math.PI * R;
  return (
    <>
      <Fig fills={ALL_FILLS} tags={[tg('PAB', '20°', -20), tg('PBA', '20°', -20), tg('PBC', '30°', -20), tg('PCB', '30°', -20), tg('PCA', 'y', -20), tg('PAC', 'y', -20)]}
        arc={f >= L(2, 0.45) ? null : { text: '?', start: -20, color: VIO }}>
        <circle cx={PT.P[0]} cy={PT.P[1]} r={R} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray={len} strokeDashoffset={len * (1 - cp)} transform={`rotate(-90 ${PT.P[0]} ${PT.P[1]})`} opacity={ease(f, L(2, 0.5), 6)} />
        {f >= L(3, 0.1) && <polygon points={['A', 'B', 'C'].map((k) => PT[k].join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={14} strokeLinejoin="round" opacity={ease(f, L(3, 0.1), 10)} />}
      </Fig>
      <Card x={RX} y={170} w={800} h={290} start={L(0, 0.1)} end={L(2, 0)} color={VIO} />
      <Label x={RX + 36} y={196} w={730} size={52} weight={900} start={L(0, 0.15)} end={L(2, 0)}>Equal lines from a point: two equal sides, so the angles come in pairs.</Label>
      <EqSplit x={RX} y={520} end={L(2, 0)} size={64} parts={[[T`20 + 30 + y = 90`, L(1, 0.4)]]} />
      <Label x={RX} y={640} start={L(2, 0.2)} end={L(3, 0)} size={52} color={C.muted}>P at the center of a circle</Label>
      <Label x={RX} y={640} start={L(3, 0.1)} size={52} color={GRN}>P stays inside the triangle</Label>
      <SignOff start={at(scene, 3, 0.55)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  'sol1-pairs': SolPairs, 'sol1-sum': SolSum, 'sol1-close': SolClose, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): figure with ticks, 20°, 30° and a big "?" at C. No circle, no pairs, no 40 or 70.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", <span key="c">at <span style={{ color: VIO }}>C?</span></span>]}>
    <div style={{ position: 'relative', width: 700, height: 640, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-350px, -160px) scale(1)', transformOrigin: '0 0' }}>
        <Fig thumb sw={9} lab={74} tagPx={70} tags={GIVEN()} arc={{ text: '?', start: -20, color: VIO }} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
