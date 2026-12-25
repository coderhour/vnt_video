import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fan-crossed-by-de';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = '#333333';
const VIO = '#7b61ff'; // lines from A
const GRN = '#0cc281'; // base lines BC, DE
const OK = C.green;
const RED = C.red;
const GREY = '#c4c9d6';
const BLU = '#3c83f6';
const NEUT = '#8d9ab3';
const cl = (x: number) => Math.max(0, Math.min(1, x));
const t = (s: Scene, i: number, k = 0) => at(s, i, k);

// ---------- the figure (1920x1080 base coordinates, y down) ----------
type Pt = [number, number];
const PA: Pt = [800, 150];
const BY = 790;
const DY = 450;
const KD = (DY - PA[1]) / (BY - PA[1]);
const FEET_MAIN = [260, 560, 780, 1080, 1460];
const FEET_VAR = [260, 480, 700, 930, 1180, 1460];
const foot = (x: number, base: 'BC' | 'DE'): Pt => (base === 'BC' ? [x, BY] : [PA[0] + (x - PA[0]) * KD, DY]);

type Paint = { ids: string[]; at: number; color: string; until?: number };
type Pulse = { ids: string[]; at: number; color?: string; gap?: number };
type TriHL = { a: number; b: number; base: 'BC' | 'DE'; at: number; until?: number; color: string; ghost?: boolean };
type Bar = { base: 'BC' | 'DE'; i: number; j: number; at: number; until?: number; color: string };
type Dot = { i: number; at: number; until?: number; color?: string };
type FigProps = {
  tx: number; ty: number; s: number; variant?: boolean; draw?: number; paints?: Paint[]; pulses?: Pulse[]; tris?: TriHL[]; bars?: Bar[]; dots?: Dot[];
  ext?: [number, number]; labelSize?: number; aOff?: [number, number]; noPQR?: boolean;
};

const Fig: React.FC<FigProps> = ({ tx, ty, s, variant = false, draw, paints = [], pulses = [], tris = [], bars = [], dots = [], ext, labelSize = 56, aOff = [0, -50], noPQR = false }) => {
  const f = useCurrentFrame();
  const feet = variant ? FEET_VAR : FEET_MAIN;
  const tr = (p: Pt): Pt => [tx + s * p[0], ty + s * p[1]];
  const segs: Record<string, [Pt, Pt]> = {};
  feet.forEach((x, i) => { segs[`s${i}`] = [PA, [x, BY]]; });
  segs.BC = [[feet[0], BY], [feet[feet.length - 1], BY]];
  segs.DE = [foot(feet[0], 'DE'), foot(feet[feet.length - 1], 'DE')];
  const ids = Object.keys(segs);
  const xo = ext && f >= ext[0] && f < ext[1] ? ease(f, ext[0], 12) : 0;
  const colorOf = (id: string) => {
    let c = INK;
    for (const p of paints) if (p.ids.includes(id) && f >= p.at && (p.until === undefined || f < p.until)) c = p.color;
    return c;
  };
  const pulseOf = (id: string): [number, string] => {
    let v = 0;
    let col = 'rgba(51,51,51,0.28)';
    for (const p of pulses) {
      const k = p.ids.indexOf(id);
      if (k < 0) continue;
      const q = Math.sin(Math.PI * cl((f - (p.at + k * (p.gap ?? 0))) / 26));
      if (q > v) { v = q; col = p.color ?? col; }
    }
    return [v, col];
  };
  const prog = (id: string) => {
    if (draw === undefined) return 1;
    if (id === 'BC' || id === 'DE') return ease(f, draw + 40, 20);
    return ease(f, draw + Number(id.slice(1)) * 9, 30);
  };
  const lab = (p: Pt, dx: number, dy: number, text: string) => {
    const [x, y] = tr(p);
    return <text key={text} x={x + dx} y={y + dy} fontSize={labelSize} fontWeight={800} fill={INK} textAnchor="middle" dominantBaseline="central">{text}</text>;
  };
  const px = (i: number) => (variant ? ['', '', '', '', '', ''] : ['B', 'P', 'Q', 'R', 'C'])[i];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {tris.map((q, i) => {
        const pts = [PA, foot(feet[q.a], q.base), foot(feet[q.b], q.base)].map(tr);
        const inn = ease(f, q.at, 10);
        const out = q.until === undefined ? 0 : ease(f, q.until, 10);
        if (inn <= 0 || out >= 1) return null;
        return <polygon key={i} points={pts.map((p) => p.join(',')).join(' ')} fill={q.color} fillOpacity={0.2 * inn * (1 - out)} stroke={q.color} strokeOpacity={inn * (1 - out)} strokeWidth={9} strokeLinejoin="round" />;
      })}
      {ext && f >= ext[0] && f < ext[1] && (['BC', 'DE'] as const).map((b) => {
        const [a, c] = segs[b].map(tr);
        const o = ease(f, ext[0], 12);
        return <line key={`x${b}`} x1={a[0] - 120 * s} y1={a[1]} x2={c[0] + 120 * s} y2={c[1]} stroke={GRN} strokeWidth={5} strokeDasharray="14 12" opacity={0.8 * o} />;
      })}
      {ids.map((id) => {
        const [a, b] = segs[id].map(tr);
        const [pv, pc] = pulseOf(id);
        return pv > 0.02 ? <line key={`h${id}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={pc} strokeWidth={22 * pv} strokeLinecap="round" opacity={0.55} /> : null;
      })}
      {ids.map((id) => {
        const [a, b] = segs[id].map(tr);
        const [pv] = pulseOf(id);
        const p = prog(id);
        if (p <= 0) return null;
        return <line key={id} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={colorOf(id)} strokeWidth={4 + 5 * pv} strokeLinecap="round" />;
      })}
      {bars.map((b, i) => {
        if (f < b.at || (b.until !== undefined && f >= b.until)) return null;
        const [p, q] = [foot(feet[b.i], b.base), foot(feet[b.j], b.base)].map(tr);
        const o = ease(f, b.at, 8) * (b.until === undefined ? 1 : 1 - ease(f, b.until - 8, 8));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={b.color} strokeWidth={16} strokeLinecap="round" opacity={0.85 * o} />;
      })}
      {dots.map((d, i) => {
        if (f < d.at || (d.until !== undefined && f >= d.until)) return null;
        const [x, y] = tr(d.i < 0 ? PA : [feet[d.i], BY]);
        const pp = pop(f, d.at);
        const col = d.color ?? VIO;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={30 * Math.min(1, pp)} fill="none" stroke={col} strokeWidth={5} opacity={0.5} />
            <circle cx={x} cy={y} r={13 * Math.min(1.2, pp)} fill={col} stroke="#fff" strokeWidth={3} />
          </g>
        );
      })}
      {lab(PA, aOff[0], aOff[1], 'A')}
      {lab([feet[0], BY], -48, 24 + 15 * xo, 'B')}
      {lab([feet[feet.length - 1], BY], 48, 24 + 15 * xo, 'C')}
      {lab(foot(feet[0], 'DE'), -44, -40 * xo, 'D')}
      {lab(foot(feet[feet.length - 1], 'DE'), 44, -40 * xo, 'E')}
      {!variant && !noPQR && [1, 2, 3].map((i) => lab([feet[i], BY], 0, 50, px(i)))}
    </svg>
  );
};

const ALL_MAIN = ['s0', 's1', 's2', 's3', 's4'];
const paintMain = (at0 = 0): Paint[] => [{ ids: ALL_MAIN, at: at0, color: VIO }, { ids: ['BC', 'DE'], at: at0, color: GRN }];
const paintVar = (at0 = 0): Paint[] => [{ ids: ['s0', 's1', 's2', 's3', 's4', 's5'], at: at0, color: VIO }, { ids: ['BC', 'DE'], at: at0, color: GRN }];

const FQ = { s: 0.58, tx: -45, ty: 165 };
const FV = { s: 0.7, tx: -105, ty: 180 };

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tx, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: col }}>
            {typeof tx === 'string' ? <Tex tex={tx} size={size} color={col} /> : tx}
          </span>
        );
      })}
    </div>
  );
};
const Wd = (s: string) => <span>{s}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; pad?: string; minW?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, pad = '8px 28px', minW, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: minW ? 'center' : undefined, minWidth: minW, boxSizing: 'border-box', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, w: ww, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, whiteSpace: ww ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w: ww, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 140, top: y - 140, width: 280, height: 280, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, lineHeight: 1, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      <span style={{ fontSize: 48, fontWeight: 800, marginTop: 6 }}>triangles</span>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the value chips (no letters: A to E are points) ----------
const CHOICES = ['10', '15', '16', '20', '25'];
const ChipsRow: React.FC<{ size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QBlock: React.FC<{ x: number; y: number; w: number; sz: number; cardAt?: number; m3?: number; chips?: { pulses?: number[]; start?: number } }> = ({ x, y, w: ww, sz, cardAt = 0, m3 = INF, chips }) => {
  const f = useCurrentFrame();
  const L = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, cardAt, 8) }}>
        In triangle {L('ABC')}, points {L('P')}, {L('Q')} and {L('R')} lie on side {L('BC')}. Segments {L('AP')}, {L('AQ')} and {L('AR')} are drawn, and segment {L('DE')} joins side {L('AB')} to side {L('AC')}, parallel to {L('BC')}, as shown. {mk(m3, 'How many triangles of any size are in the figure?')}
      </div>
      {chips && <div style={{ marginTop: 22 }}><ChipsRow size={48} pulses={chips.pulses} start={chips.start ?? 6} /></div>}
    </div>
  );
};

// ---------- intro ----------
const INTRO = { s: 0.86, tx: 186, ty: 60 };
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig {...INTRO} draw={4} />
    <Chip x={1180} y={130} start={t(scene, 0, 0.6)} color={VIO} soft size={56}>How many triangles?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const pulses = [0.3, 0.42, 0.56, 0.7, 0.86].map((q) => t(scene, 5, q));
  return (
    <>
      <Fig s={lerp(INTRO.s, FQ.s)} tx={lerp(INTRO.tx, FQ.tx)} ty={lerp(INTRO.ty, FQ.ty)}
        dots={[0.5, 0.62, 0.74].map((q, i) => ({ i: i + 1, at: t(scene, 1, q), until: t(scene, 2) }))}
        pulses={[{ ids: ['s1', 's2', 's3'], at: t(scene, 2, 0.35), gap: 14 }, { ids: ['DE'], at: t(scene, 3, 0.2) }]} />
      <QBlock x={880} y={130} w={1000} sz={44} cardAt={t(scene, 0, 0.4)} m3={t(scene, 4, 0.05)} chips={{ pulses, start: t(scene, 5) }} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FQ} tris={[
      { a: 0, b: 4, base: 'BC', at: t(scene, 1, 0.12), until: t(scene, 1, 0.4), color: NEUT },
      { a: 0, b: 2, base: 'BC', at: t(scene, 1, 0.5), color: NEUT },
      { a: 1, b: 4, base: 'BC', at: t(scene, 1, 0.72), color: NEUT },
    ]} />
    <EqSplit x={900} y={170} parts={[[Wd('Any size counts'), t(scene, 0, 0.1)]]} size={64} />
    <EqSplit x={900} y={255} parts={[[Wd('if every side'), t(scene, 0, 0.45)], [Wd('is a drawn line'), t(scene, 0, 0.65)]]} size={64} />
    <Chip x={900} y={400} start={t(scene, 0, 0.8)} color={VIO} soft size={56}>all 3 sides drawn</Chip>
    <Chip x={900} y={520} start={t(scene, 1, 0.12)} color={NEUT} soft size={52}>they may overlap</Chip>
  </>
);

// ---------- pauses ----------
const FP = { s: 0.42, tx: 670, ty: 410 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FP} labelSize={48} aOff={[40, 4]} />
    <QBlock x={60} y={130} w={1260} sz={44} chips={{}} />
    <Countdown scene={scene} seconds={5} x={1580} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: where the bases sit ----------
const SolBase: SceneComponent = ({ scene }) => {
  const feetAt = [0.3, 0.42, 0.54, 0.66, 0.78].map((q) => t(scene, 0, q));
  const paints: Paint[] = [
    ...ALL_MAIN.map((id, i): Paint => ({ ids: [id], at: feetAt[i], color: VIO })),
    { ids: ['BC', 'DE'], at: t(scene, 2, 0.5), color: GRN },
  ];
  return (
    <>
      <Fig {...FQ} paints={paints} ext={[t(scene, 2, 0.55), t(scene, 3)]}
        pulses={[
          { ids: ['s1', 's2', 's3'], at: t(scene, 1, 0.35), gap: 10, color: 'rgba(239,67,67,0.55)' },
          { ids: ['BC', 'DE'], at: t(scene, 2, 0.3), gap: 14, color: 'rgba(12,194,129,0.55)' },
        ]}
        dots={[{ i: -1, at: t(scene, 1, 0.1), until: t(scene, 2), color: RED }]}
        tris={[{ a: 1, b: 3, base: 'BC', at: t(scene, 3, 0.35), color: BLU }, { a: 1, b: 3, base: 'DE', at: t(scene, 3, 0.55), color: BLU }]} />
      <Chip x={900} y={150} start={t(scene, 0, 0.3)} color={VIO} size={56}>5 lines from A</Chip>
      <Chip x={900} y={270} start={t(scene, 1, 0.35)} color={RED} soft size={52}>only meet at A</Chip>
      <Label x={900} y={390} w={980} start={t(scene, 2, 0.5)} size={52} color={GRN}>BC ∥ DE: they never meet</Label>
      <Label x={900} y={500} w={980} start={t(scene, 3, 0.3)} size={48} weight={900}>triangle = corner A + a base on BC or DE</Label>
      <Chip x={900} y={660} start={t(scene, 3, 0.35)} color={GRN} soft size={48}>base on BC</Chip>
      <Chip x={1260} y={660} start={t(scene, 3, 0.55)} color={GRN} soft size={48}>base on DE</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const end7 = t(scene, 6, 0.1);
  const pcs = [0, 1, 2, 3].map((i) => ({ i, at: t(scene, 0, 0.35 + 0.14 * i) }));
  const bars: Bar[] = [
    ...pcs.map((p): Bar => ({ base: 'BC', i: p.i, j: p.i + 1, at: p.at, until: t(scene, 1), color: GRN })),
    ...[0, 1, 2, 3].map((i): Bar => ({ base: 'DE', i, j: i + 1, at: t(scene, 4, 0.3 + 0.1 * i), until: t(scene, 5), color: GRN })),
  ];
  const steps: [number, number, number][] = [ // [a, b, frame]
    ...[0, 1, 2, 3].map((i): [number, number, number] => [i, i + 1, t(scene, 1, 0.12 + 0.1 * i)]),
    ...[0, 1, 2].map((i): [number, number, number] => [i, i + 2, t(scene, 1, 0.58 + 0.13 * i)]),
    [0, 3, t(scene, 2, 0.08)], [1, 4, t(scene, 2, 0.24)],
    [0, 4, t(scene, 2, 0.62)],
  ];
  const tris: TriHL[] = steps.map(([a, b, at0], i): TriHL => ({ a, b, base: 'BC', at: at0, until: i === steps.length - 1 ? at0 + 70 : at0 + 22, color: BLU }));
  const cols = ['BP', 'PQ', 'QR', 'RC'];
  return (
    <>
      <Fig {...FQ} paints={paintMain(0)} bars={bars} tris={tris} />
      <div style={{ position: 'absolute', left: 60, top: 745 }}><ChipsRow size={48} greenAt={end7} /></div>
      {cols.map((c, i) => (
        <Chip key={c} x={900 + i * 215} y={130} start={pcs[i].at} color={GRN} soft size={48} minW={190}>{c}</Chip>
      ))}
      <EqSplit x={900} y={225} parts={[[Wd('1 piece wide:'), t(scene, 1, 0.1)], ['4', t(scene, 1, 0.42)]]} size={64} lastColor={BLU} />
      <EqSplit x={900} y={300} parts={[[Wd('2 pieces wide:'), t(scene, 1, 0.58)], ['3', t(scene, 1, 0.9)]]} size={64} lastColor={BLU} />
      <EqSplit x={900} y={375} parts={[[Wd('3 pieces wide:'), t(scene, 2, 0.05)], ['2', t(scene, 2, 0.4)]]} size={64} lastColor={BLU} />
      <EqSplit x={900} y={450} parts={[[Wd('4 pieces wide:'), t(scene, 2, 0.58)], ['1', t(scene, 2, 0.9)]]} size={64} lastColor={BLU} />
      <EqSplit x={900} y={545} parts={[[Wd('BC:'), t(scene, 3, 0.1)], ['4', t(scene, 3, 0.2)], [T`{}+ 3`, t(scene, 3, 0.4)], [T`{}+ 2`, t(scene, 3, 0.55)], [T`{}+ 1`, t(scene, 3, 0.68)], [T`= 10`, t(scene, 3, 0.85)]]} size={62} lastColor={OK} />
      <EqSplit x={900} y={640} parts={[[Wd('DE:'), t(scene, 4, 0.6)], [T`4 + 3 + 2 + 1 = 10`, t(scene, 4, 0.78)]]} size={62} lastColor={OK} />
      <EqSplit x={900} y={735} size={66} parts={[['10', t(scene, 5, 0.05)], [T`{}+ 10`, t(scene, 5, 0.3)], [T`= 20`, end7]]} lastColor={OK} />
      <Chime start={t(scene, 6, 0.65)} />
    </>
  );
};

// ---------- solution 2: pair the lines ----------
const Sol2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FQ} paints={paintMain(0)}
      pulses={[{ ids: ['s0', 's1', 's2', 's3', 's4'], at: t(scene, 1, 0.1), gap: 6, color: 'rgba(123,97,255,0.5)' }]}
      tris={[
        { a: 1, b: 3, base: 'BC', at: t(scene, 0, 0.55), until: t(scene, 1), color: BLU },
        { a: 1, b: 3, base: 'BC', at: t(scene, 3, 0.1), until: t(scene, 3, 0.52), color: BLU },
        { a: 1, b: 3, base: 'DE', at: t(scene, 3, 0.55), until: t(scene, 4), color: BLU },
      ]} />
    <Label x={900} y={130} w={980} start={t(scene, 0, 0.2)} size={52} weight={900}>triangle = 2 lines from A + 1 base line</Label>
    <EqSplit x={900} y={250} parts={[['5', t(scene, 1, 0.28)], [T`{}\times 4`, t(scene, 1, 0.55)], [T`= 20`, t(scene, 1, 0.9)]]} />
    <Chip x={1330} y={252} start={t(scene, 1, 0.8)} color={VIO} soft size={44} minW={190}>AP · AR</Chip>
    <Chip x={1580} y={252} start={t(scene, 1, 0.9)} color={VIO} soft size={44} minW={190}>AR · AP</Chip>
    <EqSplit x={900} y={350} parts={[[T`20 \div 2`, t(scene, 2, 0.35)], [T`= 10 \text{ pairs}`, t(scene, 2, 0.7)]]} lastColor={OK} />
    <Label x={900} y={450} w={980} start={t(scene, 3, 0.15)} size={52}>one pair, closed off by BC or by DE</Label>
    <Chip x={900} y={540} start={t(scene, 3, 0.7)} color={BLU} size={52}>2 each</Chip>
    <EqSplit x={900} y={650} parts={[['10', t(scene, 4, 0.05)], [T`{}\times 2`, t(scene, 4, 0.2)], [T`= 20`, t(scene, 4, 0.6)]]} lastColor={OK} />
    <Chip x={900} y={735} start={t(scene, 5, 0.3)} color={OK} soft size={48} pad="10px 30px">when there are lots of lines</Chip>
  </>
);

// ---------- traps ----------
const FT = { s: 0.5, tx: -40, ty: 170 };
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; dimAt: number; children: React.ReactNode }> = ({ x, y, w: ww, h, start, dimAt, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const o = ease(f, start, 8) * (1 - 0.6 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};
const HeadChip: React.FC<{ x: number; y: number; value: string; start: number; strikeAt: number }> = ({ x, y, value, start, strikeAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= start && (
        <div style={{ position: 'absolute', left: x, top: y, border: `5px solid ${RED}`, borderRadius: 22, padding: '2px 28px', fontSize: 64, fontWeight: 900, color: RED, background: '#fff', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%' }}>{value}</div>
      )}
      <Strike x={x - 6} y={y + 62} w={value.length * 38 + 70} start={strikeAt} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const GH = 'rgba(239,67,67,1)';
  return (
    <>
      <Fig {...FT} paints={[...paintMain(0), { ids: ['DE'], at: t(scene, 0, 0.5), until: t(scene, 1), color: GREY }]}
        tris={[
          { a: 0, b: 3, base: 'BC', at: t(scene, 1, 0.45), until: t(scene, 2), color: GH, ghost: true },
          { a: 1, b: 4, base: 'BC', at: t(scene, 1, 0.55), until: t(scene, 2), color: GH, ghost: true },
          { a: 0, b: 3, base: 'DE', at: t(scene, 1, 0.65), until: t(scene, 2), color: GH, ghost: true },
          { a: 1, b: 4, base: 'DE', at: t(scene, 1, 0.75), until: t(scene, 2), color: GH, ghost: true },
          { a: 1, b: 3, base: 'BC', at: t(scene, 3, 0.3), until: t(scene, 4), color: BLU },
          { a: 1, b: 3, base: 'DE', at: t(scene, 3, 0.5), until: t(scene, 4), color: GRN },
        ]} />
      <TrapCard x={780} y={125} w={1100} h={215} start={t(scene, 0, 0.1)} dimAt={t(scene, 1)}>
        <HeadChip x={815} y={150} value="10" start={t(scene, 0, 0.1)} strikeAt={t(scene, 0, 0.6)} />
        <EqSplit x={1030} y={163} parts={[[T`\text{BC only: } 4+3+2+1 = 10`, t(scene, 0, 0.25)]]} size={50} />
        <Label x={815} y={255} start={t(scene, 0, 0.5)} size={50} color={RED}>all the triangles on DE are missing</Label>
      </TrapCard>
      <TrapCard x={780} y={355} w={1100} h={215} start={t(scene, 1, 0.08)} dimAt={t(scene, 2)}>
        <HeadChip x={815} y={380} value="16" start={t(scene, 1, 0.08)} strikeAt={t(scene, 1, 0.9)} />
        <EqSplit x={1030} y={388} parts={[[T`20 - 4 = 16`, t(scene, 1, 0.7)]]} />
        <Label x={815} y={485} start={t(scene, 1, 0.25)} size={50} color={RED}>skips the 3-piece triangles: 2 + 2</Label>
      </TrapCard>
      <TrapCard x={780} y={585} w={545} h={230} start={t(scene, 2, 0.22)} dimAt={INF}>
        <HeadChip x={815} y={610} value="15" start={t(scene, 2, 0.22)} strikeAt={t(scene, 4, 0.85)} />
        <Chip x={815} y={725} start={t(scene, 4, 0.6)} color={RED} size={48} pad="4px 22px">odd</Chip>
      </TrapCard>
      <TrapCard x={1345} y={585} w={535} h={230} start={t(scene, 2, 0.42)} dimAt={INF}>
        <HeadChip x={1380} y={610} value="25" start={t(scene, 2, 0.42)} strikeAt={t(scene, 4, 0.95)} />
        <Chip x={1380} y={725} start={t(scene, 4, 0.75)} color={RED} size={48} pad="4px 22px">odd</Chip>
      </TrapCard>
      <Chip x={60} y={650} start={t(scene, 3, 0.3)} end={t(scene, 4)} color={BLU} soft size={44} pad="6px 24px">same 2 lines from A</Chip>
      <Chip x={60} y={735} start={t(scene, 3, 0.6)} end={t(scene, 4)} color={OK} soft size={44} pad="6px 24px">partners come in twos</Chip>
      <Chip x={60} y={735} start={t(scene, 4, 0.2)} color={OK} size={52}>total = even</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FV} variant dots={[0.3, 0.42, 0.54, 0.66].map((q, i) => ({ i: i + 1, at: t(scene, 0, q), until: t(scene, 1) }))} />
    <Label x={960} y={260} w={900} start={t(scene, 0, 0.3)} size={60} weight={900}>4 points on BC</Label>
    <Label x={960} y={350} w={900} start={t(scene, 1, 0.05)} size={52} color={GRN}>DE still crosses the triangle</Label>
    <Chip x={960} y={500} start={t(scene, 1, 0.45)} color={VIO} soft size={60}>How many triangles?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FV} variant />
    <div style={{ position: 'absolute', left: 960, top: 135, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      4 points on BC, DE still there. How many triangles?
    </div>
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = t(scene, 4, 0.1);
  const bars: Bar[] = [
    ...[0, 1, 2, 3, 4].map((i): Bar => ({ base: 'BC', i, j: i + 1, at: t(scene, 0, 0.3 + 0.1 * i), until: t(scene, 1), color: GRN })),
    ...[0, 1, 2, 3, 4].map((i): Bar => ({ base: 'DE', i, j: i + 1, at: t(scene, 2, 0.25 + 0.1 * i), until: t(scene, 3), color: GRN })),
  ];
  return (
    <>
      <Fig {...FV} variant paints={paintVar(0)} bars={bars} />
      <EqSplit x={960} y={140} parts={[[Wd('5 pieces on BC'), t(scene, 0, 0.45)]]} size={64} />
      <EqSplit x={960} y={260} parts={[[Wd('BC:'), t(scene, 1, 0.05)], ['5', t(scene, 1, 0.15)], [T`{}+ 4`, t(scene, 1, 0.3)], [T`{}+ 3`, t(scene, 1, 0.45)], [T`{}+ 2`, t(scene, 1, 0.58)], [T`{}+ 1`, t(scene, 1, 0.7)], [T`= 15`, t(scene, 1, 0.88)]]} size={60} lastColor={OK} />
      <EqSplit x={960} y={390} parts={[[Wd('DE: also 5 pieces:'), t(scene, 2, 0.2)], ['15', t(scene, 2, 0.75)]]} size={60} lastColor={OK} />
      <EqSplit x={960} y={520} parts={[[T`2 \times 15`, t(scene, 3, 0.2)], [T`= 30`, end]]} size={66} lastColor={OK} />
      <Confetti x={1690} y={720} start={end} seed={42} />
      <Badge x={1690} y={720} value="30" start={end} />
      <Chime start={t(scene, 4, 0.7)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig {...FQ} paints={paintMain(0)} bars={[{ base: 'BC', i: 0, j: 4, at: t(scene, 0, 0.5), until: t(scene, 1), color: GRN }]} />
    <Label x={900} y={200} w={980} start={t(scene, 0, 0.2)} end={t(scene, 1, 0.8)} size={56} weight={900}>Count one base line.</Label>
    <Label x={900} y={330} w={980} start={t(scene, 0, 0.6)} end={t(scene, 1, 0.8)} size={56} color={VIO}>How many base lines?</Label>
    <SignOff start={t(scene, 1, 0.1)} text="See you soon!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-base': SolBase,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the plain figure, no fills, no number.
export const Thumb: React.FC = () => {
  const s = 0.5;
  const tx = 70 - 260 * s;
  const ty = 90 - 150 * s;
  const tr = (p: Pt): Pt => [tx + s * p[0], ty + s * p[1]];
  const segs: [Pt, Pt][] = [
    ...FEET_MAIN.map((x): [Pt, Pt] => [PA, [x, BY]]),
    [[260, BY], [1460, BY]],
    [foot(260, 'DE'), foot(1460, 'DE')],
  ];
  const lab = (p: Pt, dx: number, dy: number, text: string) => {
    const [x, y] = tr(p);
    return <text key={text} x={x + dx} y={y + dy} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{text}</text>;
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Spot Them', <span key="u" style={{ color: RED }}>All?</span>]}>
      <svg width={760} height={560} viewBox="0 0 760 560" style={{ margin: '0 -30px' }}>
        {segs.map((sg, i) => {
          const [a, b] = sg.map(tr);
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />;
        })}
        {lab(PA, 0, -48, 'A')}
        {lab([260, BY], -34, 28, 'B')}
        {lab([1460, BY], 34, 28, 'C')}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
