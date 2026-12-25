import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corner-a-two-parts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;

// ---------- geometry (brief.md: a true picture for D = 24 degrees, labelled 20; NOT to scale) ----------
type Pt = [number, number];
const PT: Record<string, Pt> = { A: [472.3, 402.7], B: [204.6, 700], C: [740, 700], D: [1140, 700] };
const SEG: Record<string, [string, string]> = { AB: ['A', 'B'], AC: ['A', 'C'], CD: ['C', 'D'], BD: ['B', 'D'], AD: ['A', 'D'], BC: ['B', 'C'] };
const FILL: Record<string, { pts: string[]; color: string }> = {
  ACD: { pts: ['A', 'C', 'D'], color: VIO },
  ABC: { pts: ['A', 'B', 'C'], color: GRN },
};
type TagKey = 'D' | 'CAD' | 'ACB' | 'B' | 'BAC';
const TAGS: Record<TagKey, { v: string; r: [string, string]; rad: number; pos: Pt }> = {
  D: { v: 'D', r: ['C', 'A'], rad: 130, pos: [1245, 640] },
  CAD: { v: 'A', r: ['C', 'D'], rad: 150, pos: [800, 455] },
  ACB: { v: 'C', r: ['B', 'A'], rad: 100, pos: [575, 640] },
  B: { v: 'B', r: ['C', 'A'], rad: 110, pos: [345, 645] },
  BAC: { v: 'A', r: ['B', 'C'], rad: 130, pos: [310, 470] },
};
type Tag = { k: TagKey; text: string; start: number; end?: number; color?: string; pulse?: number[] };
const tg = (k: TagKey, text: string, start: number, color?: string, end?: number, pulse?: number[]): Tag => ({ k, text, start, end, color, pulse });
type Whole = { text: string; start: number; color?: string; pulse?: number[] };
type Fill = { k: 'ACD' | 'ABC'; start: number; end?: number };
type Hi = { seg: string; start: number; end?: number; color?: string };

const useW = (f: number, start: number, end?: number, fade = 8) => ease(f, start, fade) * (end === undefined ? 1 : 1 - ease(f, end - 6, 6));
const puls = (f: number, ps: number[] = []) => ps.reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 30)))), 0);

const arcPath = (V: Pt, p: Pt, q: Pt, r: number) => {
  const a1 = Math.atan2(p[1] - V[1], p[0] - V[0]);
  const a2 = Math.atan2(q[1] - V[1], q[0] - V[0]);
  const d = ((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return { mid: a1 + d / 2, sweep: d > 0 ? 1 : 0, p1: [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)] as Pt, p2: [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)] as Pt };
};

/** The figure, drawn in figure coordinates inside one transformed group; `s` scales it, (ox, oy) is where B lands. */
const Fig: React.FC<{
  s: number; ox: number; oy: number;
  tags?: Tag[]; whole?: Whole | null; fills?: Fill[]; hi?: Hi[]; flash?: { seg: string; at: number }[]; disc?: { start: number; end?: number };
  sw?: number; lab?: number; tagPx?: number; thumb?: boolean; circle?: { v: string; at: number };
}> = ({ s, ox, oy, tags = [], whole = { text: '?', start: -20 }, fills = [], hi = [], flash = [], disc, sw = 5, lab = 52, tagPx = 50, thumb = false, circle }) => {
  const f = useCurrentFrame();
  const u = (n: number) => n / s;
  const pl = (ks: string[]) => ks.map((k) => PT[k].join(',')).join(' ');
  const tick = (a: string, b: string, k: number, col: string, w: number, hh: number) => {
    const [p, q] = [PT[a], PT[b]];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L;
    const h = hh + k * 5;
    return <line key={a + b} x1={mx - nx * h} y1={my - ny * h} x2={mx + nx * h} y2={my + ny * h} stroke={col} strokeWidth={u(w + k * 3)} strokeLinecap="round" />;
  };
  const WR = 80;
  const wa = arcPath(PT.A, PT.B, PT.D, WR);
  const WL: Pt = [600, 350];
  const lbl: Record<string, Pt> = { A: [425, 385], B: [160, 748], C: [740, 765], D: [1150, 765] };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, fontFamily: 'inherit' }}>
      <g transform={`translate(${ox - 204.6 * s} ${oy - 700 * s}) scale(${s})`}>
        {fills.map((fl, i) => <polygon key={i} points={pl(FILL[fl.k].pts)} fill={FILL[fl.k].color} opacity={0.18 * useW(f, fl.start, fl.end, 12)} />)}
        {disc && (
          <path d={`M ${PT.C[0] - 95} ${PT.C[1]} A 95 95 0 0 1 ${PT.C[0] + 95} ${PT.C[1]} Z`} fill={AMB} opacity={0.25 * useW(f, disc.start, disc.end, 10)} stroke={AMB} strokeWidth={u(4)} />
        )}
        {tags.map((tag, i) => {
          const t = TAGS[tag.k];
          const V = PT[t.v];
          const a = arcPath(V, PT[t.r[0]], PT[t.r[1]], t.rad);
          const col = tag.color ?? VIO;
          return <path key={'s' + i} d={`M ${V[0]} ${V[1]} L ${a.p1[0]} ${a.p1[1]} A ${t.rad} ${t.rad} 0 0 ${a.sweep} ${a.p2[0]} ${a.p2[1]} Z`} fill={col} opacity={(0.3 + 0.35 * puls(f, tag.pulse)) * useW(f, tag.start, tag.end)} stroke={col} strokeWidth={u(3)} />;
        })}
        <polyline points={pl(['A', 'B', 'D', 'A'])} fill="none" stroke={INK} strokeWidth={u(sw)} strokeLinejoin="round" />
        <line x1={PT.A[0]} y1={PT.A[1]} x2={PT.C[0]} y2={PT.C[1]} stroke={INK} strokeWidth={u(sw)} />
        {hi.map((h, i) => {
          const [p, q] = SEG[h.seg];
          return <line key={'h' + i} x1={PT[p][0]} y1={PT[p][1]} x2={PT[q][0]} y2={PT[q][1]} stroke={h.color ?? GRN} strokeWidth={u(sw + 8)} strokeLinecap="round" opacity={0.8 * useW(f, h.start, h.end)} />;
        })}
        {[['A', 'B', 'AB'], ['A', 'C', 'AC'], ['C', 'D', 'CD']].map(([a, b, n]) => {
          const fl = flash.find((x) => x.seg === n);
          const pu = fl ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - fl.at) / 28))) : 0;
          return pu > 0.02 ? tick(a, b, 1, AMB, 5, 15) : tick(a, b, 0, INK, thumb ? 10 : 3.5, thumb ? 22 : 15);
        })}
        {whole && (
          <g>
            <path d={`M ${wa.p1[0]} ${wa.p1[1]} A ${WR} ${WR} 0 0 ${wa.sweep} ${wa.p2[0]} ${wa.p2[1]}`} fill="none" stroke={whole.color ?? INK} strokeWidth={u(5)} opacity={useW(f, whole.start)} />
            {!thumb && <line x1={WL[0] - 10} y1={WL[1] + u(lab) * 0.7} x2={wa.p2[0]} y2={wa.p2[1] - 4} stroke={INK} strokeWidth={u(3)} strokeDasharray={`${u(9)} ${u(6)}`} opacity={useW(f, whole.start)} />}
            <text x={WL[0]} y={WL[1] + u(lab) * 0.35} textAnchor="middle" fontSize={u(lab) * (1 + 0.25 * puls(f, whole.pulse))} fontWeight={900} fill={whole.color ?? INK} opacity={useW(f, whole.start)} stroke="#f6f7fb" strokeWidth={u(10)} paintOrder="stroke">{whole.text}</text>
          </g>
        )}
        {tags.map((tag, i) => {
          if (!tag.text) return null;
          const t = TAGS[tag.k];
          const V = PT[t.v];
          const a = arcPath(V, PT[t.r[0]], PT[t.r[1]], t.rad);
          const col = tag.color ?? VIO;
          const mid: Pt = [V[0] + t.rad * Math.cos(a.mid), V[1] + t.rad * Math.sin(a.mid)];
          const [cx, cy] = thumb && tag.k === 'D' ? [1330, 640] as Pt : t.pos;
          const hw = u(tagPx) * 0.3 * tag.text.length + 4;
          const hh = u(tagPx) * 0.62;
          const sx = cx + Math.max(-hw, Math.min(hw, mid[0] - cx));
          const sy = cy + (mid[1] > cy ? hh : -hh);
          const k = 1 + 0.28 * puls(f, tag.pulse);
          return (
            <g key={'t' + i} opacity={useW(f, tag.start, tag.end)}>
              {!thumb && <line x1={sx} y1={sy} x2={mid[0]} y2={mid[1]} stroke={col} strokeWidth={u(3.5)} strokeDasharray={`${u(9)} ${u(6)}`} />}
              <text x={cx} y={cy + u(tagPx) * 0.35} textAnchor="middle" fontSize={u(tagPx)} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={u(11)} paintOrder="stroke"
                transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>{tag.text}</text>
            </g>
          );
        })}
        {!thumb && Object.entries(lbl).map(([k, p]) => (
          <text key={k} x={p[0]} y={p[1] + u(lab) * 0.35} textAnchor="middle" fontSize={u(lab)} fontWeight={900} fill={INK} fontStyle="italic">{k}</text>
        ))}
        {circle && (() => {
          const p = puls(f, [circle.at]);
          return p > 0.02 ? <circle cx={PT[circle.v][0]} cy={PT[circle.v][1]} r={30 + 40 * p} fill="none" stroke={VIO} strokeWidth={u(6)} /> : null;
        })()}
      </g>
    </svg>
  );
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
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
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = VIO, soft = false, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
  return <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
const NotScale: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Label x={x} y={y} start={start} size={48} weight={700} color={C.muted}>(figure not to scale)</Label>;

const CH = [80, 90, 100, 110, 120];
const LET = 'ABCDE';
const Q: React.FC<{ w: number; x?: number; y?: number; sz?: number; m?: number[]; deg?: string; ask?: string }> = ({ w, x = 60, y = 135, sz = 48, m = [], deg = '20°', ask = '∠BAD' }) => {
  const f = useCurrentFrame();
  const mk = (i: number, ch: React.ReactNode) => (m[i] === undefined ? <span>{ch}</span> : <Mark on={m[i]}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      In triangle ABD, {mk(0, 'point C is on side BD')}, with {mk(1, 'AB = AC = CD')}. If {mk(2, <>∠ADB = {deg}</>)}, what is {mk(3, ask)} in degrees?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; tight?: boolean }> = ({ x, y, pulses = [], greenAt = INF, start = 0, tight = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: tight ? 8 : 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: tight ? '6px 10px' : '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const RedChoices: React.FC<{ x: number; y: number; reds: Record<number, number> }> = ({ x, y, reds }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const red = reds[i] !== undefined && f >= reds[i];
        return (
          <div key={i} style={{ background: red ? RED : C.card, color: red ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: red ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const RX = 1010;
const SOL = { s: 0.8, ox: 90, oy: 735 };
const NS = { x: 60, y: 150 };
const L = at;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <Fig s={1} ox={300} oy={715} tags={[tg('D', '20°', -20)]} whole={{ text: '?', start: -20, pulse: [L(scene, 0, 0.6)] }} tagPx={60} lab={56} />
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - 0.38 * k;
  const pul = [0.12, 0.3, 0.5, 0.7, 0.86].map((t) => L(scene, 4, t));
  return (
    <>
      <Fig s={s} ox={300 - 240 * k} oy={715 - 20 * k} tags={[tg('D', '20°', -20, VIO, undefined, [L(scene, 3, 0.2)])]}
        whole={{ text: '?', start: -20, pulse: [L(scene, 3, 0.8)] }}
        circle={{ v: 'C', at: L(scene, 1, 0.55) }}
        flash={[{ seg: 'AB', at: L(scene, 2, 0.45) }, { seg: 'AC', at: L(scene, 2, 0.6) }, { seg: 'CD', at: L(scene, 2, 0.8) }]} />
      <Q x={960} y={135} w={920} m={[L(scene, 1, 0.5), L(scene, 2, 0.4), L(scene, 3, 0.1), L(scene, 3, 0.75)]} />
      <ChoiceRow x={960} y={560} pulses={pul} start={L(scene, 4)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Q w={1800} />
    <ChoiceRow x={60} y={300} />
    <Fig s={0.8} ox={110} oy={745} tags={[tg('D', '20°', -20)]} fills={[{ k: 'ACD', start: L(scene, 0, 0.5) }, { k: 'ABC', start: L(scene, 0, 0.6) }]}
      hi={[{ seg: 'AC', start: L(scene, 0, 0.15), end: L(scene, 1) }]}
      whole={{ text: '?', start: -20, pulse: [L(scene, 1, 0.1)] }} />
    <NotScale x={1130} y={640} start={L(scene, 1, 0.55)} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Q w={1800} />
    <ChoiceRow x={60} y={300} />
    <Fig s={0.62} ox={90} oy={750} tags={[tg('D', '20°', -20)]} />
    <NotScale x={900} y={680} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Sol1Right: SceneComponent = ({ scene }) => (
  <>
    <Fig {...SOL} fills={[{ k: 'ACD', start: L(scene, 1, 0.1) }]}
      tags={[tg('D', '20°', -20, VIO, undefined, [L(scene, 0, 0.5)]), tg('CAD', '20°', L(scene, 2, 0.55), VIO, undefined, [L(scene, 2, 0.6)])]}
      hi={[{ seg: 'AC', start: L(scene, 1, 0.5), end: L(scene, 2) }, { seg: 'CD', start: L(scene, 1, 0.5), end: L(scene, 2) }]}
      flash={[{ seg: 'AC', at: L(scene, 1, 0.5) }, { seg: 'CD', at: L(scene, 1, 0.55) }]} circle={{ v: 'D', at: L(scene, 0, 0.5) }} />
    <NotScale {...NS} start={-20} />
    <Eq x={RX} y={200} parts={[[T`CA = CD`, L(scene, 1, 0.5)]]} />
    <Eq x={RX} y={310} parts={[[T`\angle CAD = \angle CDA`, L(scene, 2, 0.3)], [T`= 20^\circ`, L(scene, 2, 0.6)]]} />
    <Label x={RX} y={440} size={52} color={C.muted} start={L(scene, 2, 0.2)}>equal sides, equal angles across</Label>
  </>
);

const Sol1Outside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = [L(scene, 1, 0.45), L(scene, 1, 0.65)];
  void f;
  return (
    <>
      <Fig {...SOL} fills={[{ k: 'ACD', start: -20 }]}
        tags={[tg('D', '20°', -20, VIO, undefined, d), tg('CAD', '20°', -20, VIO, undefined, d),
          tg('ACB', '?', -20, AMB, L(scene, 1, 0.78), [L(scene, 0, 0.3)]), tg('ACB', '40°', L(scene, 1, 0.78), AMB, undefined, [L(scene, 1, 0.8), L(scene, 4, 0.5)])]}
        disc={{ start: L(scene, 3, 0.1) }} />
      <NotScale {...NS} start={-20} />
      <Eq x={RX} y={170} parts={[[T`\angle ACB =`, L(scene, 1, 0.1)], [T`20^\circ + 20^\circ`, L(scene, 1, 0.6)], [T`= 40^\circ`, L(scene, 1, 0.8)]]} size={56} />
      <Eq x={RX} y={280} parts={[[T`\angle ACD + 20^\circ + 20^\circ`, L(scene, 2, 0.3)], [T`= 180^\circ`, L(scene, 2, 0.7)]]} size={56} />
      <Eq x={RX} y={390} parts={[[T`\angle ACD + \angle ACB`, L(scene, 3, 0.3)], [T`= 180^\circ`, L(scene, 3, 0.7)]]} size={56} />
      <Eq x={RX} y={500} parts={[[T`\angle ACB = 20^\circ + 20^\circ`, L(scene, 4, 0.3)]]} size={56} lastColor={OK} />
      <Label x={RX} y={610} size={52} color={C.muted} start={L(scene, 3, 0.15)}>B, C, D: a straight line</Label>
    </>
  );
};

const Sol1Left: SceneComponent = ({ scene }) => (
  <>
    <Fig {...SOL} fills={[{ k: 'ABC', start: L(scene, 0, 0.1) }]}
      tags={[tg('D', '20°', -20), tg('CAD', '20°', -20), tg('ACB', '40°', -20, AMB, undefined, [L(scene, 0, 0.6)]), tg('B', '40°', L(scene, 0, 0.8), AMB, undefined, [L(scene, 0, 0.85)])]}
      hi={[{ seg: 'AB', start: L(scene, 0, 0.25), end: L(scene, 0, 0.7) }, { seg: 'AC', start: L(scene, 0, 0.25), end: L(scene, 0, 0.7) }]}
      flash={[{ seg: 'AB', at: L(scene, 0, 0.3) }, { seg: 'AC', at: L(scene, 0, 0.35) }]} />
    <NotScale {...NS} start={-20} />
    <Eq x={RX} y={200} parts={[[T`AB = AC`, L(scene, 0, 0.3)]]} />
    <Eq x={RX} y={310} parts={[[T`\angle B = \angle ACB`, L(scene, 0, 0.5)], [T`= 40^\circ`, L(scene, 0, 0.85)]]} />
  </>
);

const Sol1Close: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2);
  const L3 = L(scene, 2);
  return (
    <>
      <Fig {...SOL} tags={[tg('D', '20°', -20, VIO, undefined, [L(scene, 0, 0.65)]), tg('B', '40°', -20, AMB, undefined, [L(scene, 0, 0.5)])]}
        hi={[{ seg: 'AB', start: L(scene, 0, 0.05), color: AMB }, { seg: 'BD', start: L(scene, 0, 0.05), color: AMB }, { seg: 'AD', start: L(scene, 0, 0.05), color: AMB }]}
        whole={{ text: f >= L3 ? '120°' : '?', start: -20, color: f >= L3 ? OK : INK, pulse: [L3] }} />
      <NotScale {...NS} start={-20} />
      <Eq x={RX} y={170} parts={[[T`\angle B + \angle D`, L(scene, 0, 0.3)], [T`= 40^\circ + 20^\circ`, L(scene, 0, 0.6)], [T`= 60^\circ`, L(scene, 1, 0.1)]]} size={56} />
      <Eq x={RX} y={280} parts={[[T`\angle BAD = 180^\circ - 60^\circ`, L(scene, 1, 0.45)]]} size={56} />
      <Eq x={RX} y={390} size={110} parts={[[T`\angle BAD = 120^\circ`, L3]]} lastColor={OK} />
      <ChoiceRow x={RX} y={580} greenAt={end} start={L3} tight />
      <Confetti x={1700} y={790} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = L(scene, 5);
  const w120 = L(scene, 4, 0.1);
  return (
    <>
      <Fig {...SOL}
        tags={[tg('D', '20°', -20),
          tg('CAD', f >= L(scene, 1, 0.5) ? '20°' : '', L(scene, 0, 0.55)),
          tg('BAC', f >= L(scene, 3, 0.8) ? '100°' : '', L(scene, 0, 0.55), GRN, undefined, [L(scene, 3, 0.8)]),
          tg('B', '40°', L(scene, 2, 0.55), AMB), tg('ACB', '40°', L(scene, 2, 0.75), AMB)]}
        whole={{ text: f >= w120 ? '120°' : '?', start: -20, color: f >= w120 ? OK : INK, pulse: [w120] }} />
      <NotScale {...NS} start={-20} />
      <Eq x={RX} y={170} parts={[[T`\angle CAD = 20^\circ`, L(scene, 1, 0.5)]]} end={L6} />
      <Eq x={RX} y={280} parts={[[T`\angle B = \angle ACB = 40^\circ`, L(scene, 2, 0.6)]]} end={L6} size={56} />
      <Eq x={RX} y={390} parts={[[T`\angle BAC = 180^\circ - 80^\circ`, L(scene, 3, 0.3)], [T`= 100^\circ`, L(scene, 3, 0.75)]]} end={L6} size={56} />
      <Eq x={RX} y={500} parts={[[T`100^\circ + 20^\circ`, L(scene, 4, 0.05)], [T`= 120^\circ`, L(scene, 4, 0.35)]]} end={L6} size={56} lastColor={OK} />
      <Card x={RX} y={250} w={870} h={210} start={L6} color={GRN} />
      <Label x={RX + 36} y={280} w={800} size={60} weight={900} start={L(scene, 5, 0.45)}>Pick this when the small angles are already marked.</Label>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const CX = 1000, CW = 880;
  const L8 = L(scene, 7);
  const reds: Record<number, number> = { 2: L(scene, 0, 0.1), 0: L(scene, 2, 0.1), 1: L(scene, 5, 0.3), 3: L(scene, 6, 0.3) };
  return (
    <>
      <Fig {...SOL}
        tags={[tg('D', '20°', -20),
          tg('BAC', '100°', L(scene, 0, 0.3), RED, L(scene, 2), [L(scene, 0, 0.35)]),
          tg('CAD', '20°', L(scene, 1, 0.4), OK, L(scene, 2)),
          tg('B', '40°', L(scene, 2, 0.5), RED, L(scene, 4), [L(scene, 2, 0.55)]), tg('B', '40°', L(scene, 5, 0.05), AMB, L(scene, 7)), tg('D', '20°', -20), tg('ACB', '40°', L(scene, 2, 0.6), RED, L(scene, 4), [L(scene, 2, 0.65)])]}
        whole={{ text: '?', start: -20, pulse: [L(scene, 1, 0.5)] }} />
      <NotScale {...NS} start={-20} />
      <RedChoices x={CX} y={150} reds={reds} />
      <Card x={CX} y={260} w={CW} h={370} start={0} end={L8} />
      <Eq x={CX + 30} y={300} end={L(scene, 2)} size={56} parts={[[T`\angle BAC = 100^\circ`, L(scene, 0, 0.3)]]} />
      <Label x={CX + 30} y={410} size={52} color={RED} start={L(scene, 0, 0.7)} end={L(scene, 2)} w={CW - 60}>only part of the corner</Label>
      <Eq x={CX + 30} y={495} end={L(scene, 2)} size={56} parts={[[T`100^\circ + 20^\circ`, L(scene, 1, 0.45)]]} />
      <Eq x={CX + 30} y={300} end={L(scene, 4)} size={56} parts={[[T`40^\circ + 40^\circ`, L(scene, 2, 0.5)], [T`= 80^\circ`, L(scene, 2, 0.8)]]} />
      <Label x={CX + 30} y={410} size={52} color={RED} start={L(scene, 3, 0.1)} end={L(scene, 4)} w={CW - 60}>those are the angles at B and C</Label>
      <Eq x={CX + 30} y={300} end={L(scene, 5)} size={56} parts={[[T`\angle A + \angle B + \angle D = 180^\circ`, L(scene, 4, 0.35)]]} />
      <Eq x={CX + 30} y={400} end={L(scene, 5, 0.05)} size={56} parts={[[T`\angle B + \angle D = 60^\circ`, L(scene, 4, 0.7)]]} />
      <Eq x={CX + 30} y={400} end={L(scene, 6)} size={56} parts={[[T`40^\circ + 20^\circ`, L(scene, 5, 0.05)], [T`= 60^\circ`, L(scene, 5, 0.2)]]} />
      <Eq x={CX + 30} y={300} end={L(scene, 6)} size={56} parts={[[T`90^\circ + 60^\circ`, L(scene, 5, 0.35)], [T`= 150^\circ`, L(scene, 5, 0.75)]]} />
      <Label x={CX + 30} y={510} size={52} color={RED} start={L(scene, 5, 0.8)} end={L(scene, 6)}>not 180°</Label>
      <Eq x={CX + 30} y={300} end={L8} size={56} parts={[[T`110^\circ + 60^\circ`, L(scene, 6, 0.35)], [T`= 170^\circ`, L(scene, 6, 0.7)]]} />
      <Label x={CX + 30} y={410} size={52} color={RED} start={L(scene, 6, 0.75)} end={L8}>ten short</Label>
      <Card x={CX} y={260} w={CW} h={170} start={L8} color={GRN} />
      <Label x={CX + 36} y={290} w={CW - 70} size={56} weight={900} start={L(scene, 7, 0.3)}>Whole corner, or just a part?</Label>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig {...SOL} tags={[tg('D', '32°', -20, VIO, undefined, [L(scene, 0, 0.7)])]} whole={{ text: '?', start: -20, pulse: [L(scene, 1, 0.1)] }} />
      <NotScale {...NS} start={-20} />
      <Card x={RX} y={170} w={870} h={330} start={0} color={VIO} />
      <div style={{ position: 'absolute', left: RX + 34, top: 186, width: 800, fontSize: 52, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
        AB = AC = CD,<br />∠ADB = <span style={{ opacity: ease(f, L(scene, 0, 0.65), 8) }}>32°</span>.<br />∠BAD = <span style={{ color: VIO }}>?</span>
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Q w={1800} deg="32°" />
    <Fig s={0.62} ox={90} oy={750} tags={[tg('D', '32°', -20)]} />
    <NotScale x={900} y={680} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const w84 = L(scene, 3);
  const L5 = L(scene, 4);
  return (
    <>
      <Fig {...SOL}
        tags={[tg('D', '32°', -20), tg('CAD', '32°', L(scene, 0, 0.15), VIO, undefined, [L(scene, 0, 0.2)]), tg('ACB', '64°', L(scene, 0, 0.9), AMB, undefined, [L(scene, 0, 0.92)]),
          tg('B', '64°', L(scene, 1, 0.5), AMB, undefined, [L(scene, 1, 0.55)]),
          tg('BAC', f >= L5 ? '52°' : '', L5, GRN, undefined, [L5 + 10])]}
        whole={{ text: f >= w84 ? '84°' : '?', start: -20, color: f >= w84 ? OK : INK, pulse: [w84] }} />
      <NotScale {...NS} start={-20} />
      <Eq x={RX} y={170} parts={[[T`32^\circ + 32^\circ`, L(scene, 0, 0.5)], [T`= 64^\circ`, L(scene, 0, 0.9)]]} size={56} />
      <Eq x={RX} y={270} parts={[[T`\angle B = 64^\circ`, L(scene, 1, 0.4)]]} size={56} />
      <Eq x={RX} y={370} parts={[[T`64^\circ + 32^\circ`, L(scene, 2, 0.05)], [T`= 96^\circ`, L(scene, 2, 0.35)]]} size={56} />
      <Eq x={RX} y={470} parts={[[T`180^\circ - 96^\circ`, L(scene, 2, 0.6)]]} size={56} />
      <Eq x={RX} y={580} size={110} parts={[[T`\angle BAD = 84^\circ`, w84]]} lastColor={OK} end={L5} />
      <Eq x={RX} y={570} parts={[[T`\angle BAC = 180^\circ - 128^\circ = 52^\circ`, L5]]} size={50} />
      <Eq x={RX} y={670} parts={[[T`52^\circ + 32^\circ`, L5 + 6], [T`= 84^\circ`, L(scene, 4, 0.75)]]} size={56} lastColor={OK} />
      <Confetti x={1700} y={800} start={end} seed={9} />
      <Badge x={1700} y={790} value="84°" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L3 = L(scene, 2);
  const p = [0.08, 0.3, 0.55, 0.82].map((t) => L(scene, 1, t));
  return (
    <>
      <Fig {...SOL}
        tags={[tg('D', '20°', -20, VIO, undefined, [p[0]]), tg('CAD', '20°', p[1], VIO, undefined, [p[1]]), tg('ACB', '40°', p[2], AMB, undefined, [p[2]]), tg('B', '40°', p[3], AMB, undefined, [p[3]])]}
        whole={null} />
      <NotScale {...NS} start={-20} />
      <Card x={RX} y={170} w={870} h={460} start={0} end={L3} color={VIO} />
      <Label x={RX + 36} y={196} w={800} size={56} weight={900} start={L(scene, 0, 0.15)} end={L3}>Equal sides pass an angle along. An outside angle adds the two far ones.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Chase those angles!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  'sol1-right': Sol1Right, 'sol1-outside': Sol1Outside, 'sol1-left': Sol1Left, 'sol1-close': Sol1Close,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with ticks, 20 degrees and "?" on the whole corner. No answer, no filled halves.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Wide', <span key="b" style={{ color: VIO }}>Is It?</span>]}>
    <Fig s={0.58} ox={500} oy={590} tags={[tg('D', '20°', -20)]} whole={{ text: '?', start: -20 }} sw={9} lab={80} tagPx={90} thumb />
  </ThumbFrame>
);

export type { Scene };
