import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-couples-never-across';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MAN = C.violet; // husbands
const WOM = C.primary; // wives
const AMB = '#f59e0b';
const BLU = '#2f80ed';
const RED = C.red;
const OK = C.green;
const NEU = '#e8eaf1';

const vis = (f: number, from: number, to = INF) => ease(f, from, 10) * (1 - ease(f, to - 8, 8));
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- text building blocks ----------
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: vis(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: vis(f, start, end) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the round table ----------
type Occ = { k: number; who: 'M' | 'W'; ch: string; from: number; to?: number; hot?: boolean };
type Mk = { k: number; kind: 'x' | 'ok' | 'ring' | 'amber'; from: number; to?: number };
type Chord = { a: number; b: number; color: string; from: number; to?: number; w?: number; dash?: boolean };
type Arc = { a: number; dir: 1 | -1; steps: number; color: string; from: number; to?: number; R?: number; label?: string };
type Badge = { k: number; text: string; color: string; from: number; to?: number };
type TP = {
  n?: number; cx?: number; cy?: number; s?: number; occ?: Occ[]; marks?: Mk[]; chords?: Chord[]; arcs?: Arc[]; badges?: Badge[];
  nums?: number; q?: boolean; rot?: (f: number) => number; hotNums?: number[];
};

const MEN = ['A', 'B', 'C', 'D', 'E'];
/** men A..E on chairs 1,3,5,7,9 (or the even chairs if `shift`) */
const allMen = (from = -30, to?: number, shift = 0): Occ[] =>
  MEN.map((ch, i) => ({ k: 2 * i + 1 + shift, who: 'M' as const, ch, from, to }));
const WIFE_OF = ['A', 'B', 'C', 'D', 'E'];
// filling 1: Ava 4, Dina 10, Bella 6, Eve 2, Cleo 8; filling 2: Ava 8, Cleo 2, Eve 6, Bella 10, Dina 4
const FILL1: [string, number][] = [['A', 4], ['D', 10], ['B', 6], ['E', 2], ['C', 8]];
const FILL2: [string, number][] = [['A', 8], ['C', 2], ['E', 6], ['B', 10], ['D', 4]];
const wives = (fill: [string, number][], from: (i: number) => number, to?: number): Occ[] =>
  fill.map(([ch, k], i) => ({ k, who: 'W' as const, ch, from: from(i), to }));

const TableG: React.FC<TP> = ({ n = 10, cx = 560, cy = 456, s = 1, occ = [], marks = [], chords = [], arcs = [], badges = [], nums = INF, q = false, rot, hotNums = [] }) => {
  const f = useCurrentFrame();
  const step = 360 / n;
  const r0 = rot ? rot(f) : 0;
  const ang = (k: number) => ((-90 + step * (k - 1)) * Math.PI) / 180;
  const angO = (k: number) => ((-90 + step * (k - 1) + r0) * Math.PI) / 180;
  const P = (k: number, R: number): [number, number] => [cx + s * R * Math.cos(ang(k)), cy + s * R * Math.sin(ang(k))];
  const letters = s >= 0.3;
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const active = (k: number) => occ.some((o) => o.k === k && f >= o.from - 1 && f < (o.to ?? INF));
  return (
    <g>
      <circle cx={cx} cy={cy} r={230 * s} fill="#f3f4fa" stroke="#e0e4f0" strokeWidth={3} />
      {chords.map((c, i) => {
        const o = vis(f, c.from, c.to);
        if (o <= 0.01) return null;
        const p = ease(f, c.from, 16);
        const [x0, y0] = P(c.a, 262), [x1, y1] = P(c.b, 262);
        return <line key={i} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={c.color} strokeWidth={(c.w ?? 10) * Math.max(s, 0.6)} strokeDasharray={c.dash === false ? undefined : '22 14'} strokeLinecap="round" opacity={o} />;
      })}
      {arcs.map((a, i) => {
        const o = vis(f, a.from, a.to);
        if (o <= 0.01) return null;
        const R = (a.R ?? 200) * s;
        const a0 = ang(a.a) + (a.dir * 5 * Math.PI) / 180;
        const tot = (a.dir * a.steps * step * Math.PI) / 180;
        const a1 = ang(a.a) + tot - (a.dir * 8 * Math.PI) / 180;
        const prog = ease(f, a.from, 18);
        const aEnd = a0 + (a1 - a0) * prog;
        const large = Math.abs(aEnd - a0) > Math.PI ? 1 : 0;
        const d = `M${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A${R} ${R} 0 ${large} ${a.dir > 0 ? 1 : 0} ${cx + R * Math.cos(aEnd)} ${cy + R * Math.sin(aEnd)}`;
        const mid = (a0 + a1) / 2;
        return (
          <g key={i} opacity={o}>
            <path d={d} fill="none" stroke={a.color} strokeWidth={9 * Math.max(s, 0.6)} strokeLinecap="round" markerEnd={prog > 0.95 ? `url(#ah${a.color.slice(1)})` : undefined} />
            {a.label && letters ? <text x={cx + (R - 46 * s) * Math.cos(mid)} y={cy + (R - 46 * s) * Math.sin(mid)} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={a.color}>{a.label}</text> : null}
          </g>
        );
      })}
      {ks.map((k) => {
        const [x, y] = P(k, 310);
        const woman = k % 2 === 0;
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={46 * s} fill="#fff" stroke={woman ? '#bfe9d7' : '#d7d0ff'} strokeWidth={4 * Math.max(s, 0.5)} strokeDasharray={`${10 * s} ${8 * s}`} />
            {q && woman && !active(k) && letters ? <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={52 * s} fontWeight={900} fill="#9fd9c0">?</text> : null}
          </g>
        );
      })}
      {occ.map((o, i) => {
        if (f < o.from - 1 || f >= (o.to ?? INF)) return null;
        const x = cx + s * 310 * Math.cos(angO(o.k)), y = cy + s * 310 * Math.sin(angO(o.k));
        const sc = pop(f, o.from) * (1 - ease(f, (o.to ?? INF) - 8, 8) * 0.3);
        const col = o.who === 'M' ? MAN : WOM;
        return (
          <g key={i} opacity={ease(f, o.from, 5) * (1 - ease(f, (o.to ?? INF) - 8, 8))} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={46 * s} fill={col} stroke={o.hot ? AMB : '#fff'} strokeWidth={o.hot ? 9 * Math.max(s, 0.5) : 5 * Math.max(s, 0.5)} />
            {letters ? <text textAnchor="middle" dominantBaseline="central" fontSize={50 * s} fontWeight={900} fill="#fff">{o.ch}</text> : null}
          </g>
        );
      })}
      {marks.map((m, i) => {
        const o = vis(f, m.from, m.to);
        if (o <= 0.01) return null;
        const [x, y] = P(m.k, 310);
        const sc = 0.7 + 0.3 * pop(f, m.from);
        if (m.kind === 'x') {
          const d = 22 * s;
          return (
            <g key={i} opacity={o} transform={`translate(${x} ${y}) scale(${sc})`}>
              <circle r={46 * s} fill="#fde8e8" stroke={RED} strokeWidth={7 * Math.max(s, 0.6)} />
              <path d={`M${-d} ${-d} L${d} ${d} M${d} ${-d} L${-d} ${d}`} stroke={RED} strokeWidth={10 * Math.max(s, 0.6)} strokeLinecap="round" />
            </g>
          );
        }
        const col = m.kind === 'ok' ? OK : m.kind === 'ring' ? MAN : AMB;
        return (
          <g key={i} opacity={o} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={55 * s} fill={m.kind === 'ok' ? 'rgba(33,196,93,0.2)' : 'none'} stroke={col} strokeWidth={9 * Math.max(s, 0.6)} strokeDasharray={m.kind === 'ring' ? `${16 * s} ${10 * s}` : undefined} />
          </g>
        );
      })}
      {badges.map((b, i) => {
        const o = vis(f, b.from, b.to);
        if (o <= 0.01) return null;
        const [x, y] = P(b.k, 310);
        return (
          <g key={i} opacity={o} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * pop(f, b.from)})`}>
            <circle r={36 * s} fill={b.color} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={46 * s} fontWeight={900} fill="#fff">{b.text}</text>
          </g>
        );
      })}
      {s >= 0.7 && nums < INF ? ks.map((k) => {
        const [x, y] = k === 1 ? [cx + s * 82, cy - s * 318] : k === n / 2 + 1 ? [cx + s * 82, cy + s * 318] : P(k, 402);
        const o = ease(f, nums + (k - 1) * 4, 10);
        const hot = hotNums.includes(k);
        return <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={900} fill={hot ? C.ink : C.muted} opacity={o}>{k}</text>;
      }) : null}
    </g>
  );
};

const ARROW_COLS = [AMB, BLU, WOM, MAN, RED, OK];
const Defs: React.FC = () => (
  <defs>
    {ARROW_COLS.map((c) => (
      <marker key={c} id={`ah${c.slice(1)}`} viewBox="0 0 7 7" markerWidth="26" markerHeight="26" refX="5" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">
        <path d="M0 0 L7 3.5 L0 7 Z" fill={c} />
      </marker>
    ))}
  </defs>
);
const Table: React.FC<TP> = (p) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    <Defs />
    <TableG {...p} />
  </svg>
);

// ---------- the wife-chair loop ----------
type LN = { t: 'W' | 'C'; ch: string };
const LOOP10: LN[] = [
  { t: 'W', ch: 'A' }, { t: 'C', ch: '4' }, { t: 'W', ch: 'D' }, { t: 'C', ch: '10' }, { t: 'W', ch: 'B' },
  { t: 'C', ch: '6' }, { t: 'W', ch: 'E' }, { t: 'C', ch: '2' }, { t: 'W', ch: 'C' }, { t: 'C', ch: '8' },
];
const LOOP8: LN[] = [
  { t: 'W', ch: 'A' }, { t: 'C', ch: '4' }, { t: 'W', ch: 'D' }, { t: 'C', ch: '2' },
  { t: 'W', ch: 'C' }, { t: 'C', ch: '8' }, { t: 'W', ch: 'B' }, { t: 'C', ch: '6' },
];
type Fill = { dir: 1 | -1; color: string; from: (w: number) => number; to?: number };
const Loop: React.FC<{
  nodes: LN[]; cx: number; cy: number; R: number; nodeIn: (i: number) => number; edgeIn: (i: number) => number;
  trace?: (i: number) => number; fills?: Fill[]; out?: number; hot?: { from: number; node: number; to?: number }; closeAt?: number;
}> = ({ nodes, cx, cy, R, nodeIn, edgeIn, trace, fills = [], out = INF, hot, closeAt }) => {
  const f = useCurrentFrame();
  const n = nodes.length;
  const pos = (i: number): [number, number] => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const g = 1 - ease(f, out - 8, 8);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, opacity: g }}>
      {nodes.map((_, i) => {
        const j = (i + 1) % n;
        const [x0, y0] = pos(i), [x1, y1] = pos(j);
        const p = ease(f, edgeIn(i), 14);
        if (p <= 0) return null;
        const tr = trace ? trace(j) : INF;
        const lit = i === n - 1 && closeAt !== undefined ? closeAt : tr;
        const on = ease(f, lit, 8);
        return (
          <g key={i}>
            <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke="#c3cadb" strokeWidth={7} strokeLinecap="round" />
            {on > 0 ? <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * on} y2={y0 + (y1 - y0) * on} stroke={AMB} strokeWidth={14} strokeLinecap="round" /> : null}
          </g>
        );
      })}
      {fills.map((fl, fi) => nodes.map((nd, i) => {
        if (nd.t !== 'W') return null;
        const fr = fl.from(i / 2);
        if (f < fr || f >= (fl.to ?? INF)) return null;
        const j = (i + fl.dir + n) % n;
        const [x0, y0] = pos(i), [x1, y1] = pos(j);
        const p = ease(f, fr, 12);
        return <line key={`${fi}-${i}`} x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={fl.color} strokeWidth={16} strokeLinecap="round" opacity={1 - ease(f, (fl.to ?? INF) - 8, 8)} />;
      }))}
      {nodes.map((nd, i) => {
        const [x, y] = pos(i);
        const st = nodeIn(i);
        if (f < st - 1) return null;
        const sc = pop(f, st);
        const lit = trace ? ease(f, trace(i), 8) : 0;
        const isHot = hot && hot.node === i && f >= hot.from && f < (hot.to ?? INF);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            {nd.t === 'W' ? (
              <>
                <circle r={42} fill={WOM} stroke={isHot ? AMB : lit > 0.5 ? AMB : '#fff'} strokeWidth={isHot || lit > 0.5 ? 10 : 5} />
                <text textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill="#fff">{nd.ch}</text>
              </>
            ) : (
              <>
                <rect x={-46} y={-32} width={92} height={64} rx={16} fill={lit > 0.5 ? '#fff4d9' : '#fff'} stroke={lit > 0.5 ? AMB : '#aab3c9'} strokeWidth={lit > 0.5 ? 8 : 5} />
                <text textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill={C.ink}>{nd.ch}</text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question card ----------
const CHOICES: [string, string][] = [['A', '12'], ['B', '24'], ['C', '48'], ['D', '96'], ['E', '480']];
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(245,158,11,0.38), rgba(245,158,11,0.38))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0.3 ? 900 : 700 }}>{children}</span>;
};
const CardBox: React.FC<{ start: number; x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ start, x, y, w, size, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3, opacity: ease(f, start, 12), transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      {children}
    </div>
  );
};
const QCard: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number; alt?: number; apart?: number; rot?: number }> = ({ start, x = 1000, y = 90, w = 860, size = 38, alt = INF, apart = INF, rot = INF }) => (
  <CardBox start={start} x={x} y={y} w={w} size={size}>
    Five married couples sit at a round table with 10 equally spaced chairs. Men and women <Hl on={alt}>alternate</Hl>, and no one sits <Hl on={apart}>next to their partner or directly across</Hl> from them. <Hl on={rot}>Rotations count as the same seating.</Hl> How many seatings are possible?
  </CardBox>
);
const ChoiceRow: React.FC<{ x: number; y: number; start: number; hl?: number[]; ok?: number; w?: number; size?: number }> = ({ x, y, start, hl = [], ok = INF, w = 160, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: ease(f, start, 12) }}>
      {CHOICES.map(([l, v], i) => {
        const on = hl[i] !== undefined && f >= hl[i] && f < hl[i] + 40;
        const good = i === 2 && f >= ok;
        return (
          <div key={l} style={{ width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: good ? 'rgba(33,196,93,0.2)' : '#fff', border: `5px solid ${good ? OK : on ? AMB : '#d9deea'}`, borderRadius: 20, padding: '6px 0', fontSize: size, fontWeight: 900, transform: `scale(${on || good ? 1.08 : 1})`, boxShadow: on ? `0 0 16px ${AMB}` : '0 3px 10px rgba(30,40,80,0.06)' }}>
            <span style={{ color: good ? OK : C.muted, fontSize: size * 0.7, marginRight: 8 }}>{l}</span>{v}{good ? <span style={{ color: OK }}> ✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const Pin: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: vis(f, start, end) }}>
      <path d="M50 52 L50 94" stroke="#7a8299" strokeWidth={7} strokeLinecap="round" />
      <circle cx={50} cy={30} r={26} fill={RED} stroke="#fff" strokeWidth={5} />
      <circle cx={42} cy={22} r={7} fill="rgba(255,255,255,0.6)" />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const pulse = at(scene, 0, 0.35);
  return (
    <>
      <Table occ={allMen()} q marks={[2, 10, 6].map((k, i) => ({ k, kind: 'x' as const, from: pulse + i * 8, to: L2 + 20 }))}
        chords={[{ a: 1, b: 6, color: RED, from: pulse + 16, to: L2 + 20 }]} />
      <Label x={1000} y={170} start={L2 + 4} size={72} weight={900} color={C.ink}>Guess first!</Label>
      <Chip x={1000} y={330} start={L2 + 22} color={MAN} size={96}>&gt; 100</Chip>
      <Label x={1380} y={345} start={L2 + 34} size={64} weight={900} color={C.muted}>or</Label>
      <Chip x={1480} y={330} start={L2 + 46} color={AMB} size={96}>&lt; 100</Chip>
      <Label x={1000} y={530} start={L2 + 60} size={56} weight={800} color={C.ink}>seatings with partners kept apart</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hl = [0.14, 0.46, 0.78].map((t) => L(3, t)).concat([0.2, 0.62].map((t) => L(4, t)));
  return (
    <>
      <Table occ={allMen()} q />
      <QCard start={0} alt={L(1, 0.2)} apart={L(1, 0.55)} rot={L(2, 0.05)} />
      <ChoiceRow x={1000} y={520} start={L(3, 0)} hl={hl} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L1 = L(1), L2 = L(2);
  const rot = (f: number) => 72 * ease(f, L1 + 30, 36) * (1 - ease(f, L2 - 12, 30));
  return (
    <>
      <Table occ={allMen()} q rot={rot}
        marks={[2, 10].map((k) => ({ k, kind: 'x' as const, from: L(2, 0.28) + 4, to: INF })).concat([{ k: 6, kind: 'x' as const, from: L(2, 0.62), to: INF }])}
        chords={[{ a: 1, b: 6, color: RED, from: L(2, 0.62), to: INF }]} />
      <Label x={1000} y={200} start={L1 + 40} end={L2 - 6} size={64} weight={900} w={860}>Spin the table:</Label>
      <Label x={1000} y={290} start={L1 + 70} end={L2 - 6} size={72} weight={900} color={OK} w={860}>= same seating</Label>
      <Chip x={1000} y={200} start={L2 + 6} color={MAN} size={46}>A · Adam, chair 1</Chip>
      <Label x={1000} y={330} start={L(2, 0.28)} size={60} weight={900} color={RED} w={860}>Both sides: chairs 2 and 10</Label>
      <Label x={1000} y={470} start={L(2, 0.62)} size={60} weight={900} color={RED} w={860}>Straight across: chair 6</Label>
      <Label x={1000} y={620} start={L(2, 0.8)} size={72} weight={900} color={C.ink} w={860}>3 chairs off limits</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <CardBox start={0} x={60} y={100} w={1800} size={40}>
      Five married couples sit at a round table with 10 equally spaced chairs. Men and women alternate, and no one sits next to their partner or directly across from them. Rotations count as the same seating. How many seatings are possible?
    </CardBox>
    <ChoiceRow x={60} y={345} start={0} />
    <Table occ={allMen()} q cx={330} cy={660} s={0.5} />
    <Countdown scene={scene} seconds={5} x={1350} y={625} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolPin: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const spin0 = L(1, 0.25);
  const rot = (f: number) => 72 * ease(f, spin0, 55);
  // initial seating: Ben 1, Carl 3, Dan 5, Eli 7, Adam 9; after a +72 degree spin Adam sits in chair 1
  const occ: Occ[] = [['B', 1], ['C', 3], ['D', 5], ['E', 7], ['A', 9]].map(([ch, k]) => ({ k: k as number, who: 'M' as const, ch: ch as string, from: -30, hot: ch === 'A' }));
  return (
    <>
      <Table occ={occ} q rot={rot} nums={L(2, 0.12)} hotNums={[1]} />
      <Pin x={1000} y={120} start={L(0, 0.5)} />
      <Label x={1140} y={150} start={L(0, 0.55)} size={64} weight={900} w={740}>Pin one person down</Label>
      <Chip x={1000} y={340} start={L(1, 0.05)} color={MAN} size={46}>A · Adam</Chip>
      <Label x={1000} y={470} start={L(1, 0.55)} size={60} weight={900} color={OK} w={860}>Adam lands in chair 1</Label>
      <Label x={1000} y={590} start={L(1, 0.8)} size={56} weight={900} w={860}>exactly 1 spin does it</Label>
      <Label x={1000} y={720} start={L(2, 0.2)} size={56} weight={900} w={860}>Chairs 1 to 10, clockwise</Label>
    </>
  );
};

const NAMES = ['Adam', 'Ben', 'Carl', 'Dan', 'Eli'];
const SolMen: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const odd = [3, 5, 7, 9];
  const occ: Occ[] = ([{ k: 1, who: 'M', ch: 'A', from: -30, hot: true }] as Occ[]).concat(
    odd.map((k, i) => ({ k, who: 'M' as const, ch: MEN[i + 1], from: L(2, 0.36 + 0.14 * i) })) as Occ[],
  );
  return (
    <>
      <Table occ={occ} q nums={-30} hotNums={[1]}
        marks={odd.map((k, i) => ({ k, kind: 'ring' as const, from: L(0, 0.45 + 0.08 * i), to: L(2, 0.36 + 0.14 * i) + 10 }))} />
      <Label x={1000} y={110} start={L(0, 0.2)} size={60} weight={900} w={860}>Men take the odd chairs:</Label>
      <Label x={1000} y={195} start={L(0, 0.55)} size={72} weight={900} color={MAN} w={860}>3, 5, 7, 9</Label>
      <Tx x={1000} y={330} start={L(1, 0.3)} tex={T`4\times3\times2\times1`} size={80} />
      <Tx x={1000} y={470} start={L(1, 0.78)} tex={T`=\ 24\ \text{orders}`} size={80} color={MAN} />
      {NAMES.slice(1).map((nm, i) => (
        <Chip key={nm} x={1000 + (i % 2) * 440} y={620 + Math.floor(i / 2) * 90} start={L(2, 0.34 + 0.14 * i)} color={MAN} size={44}>{MEN[i + 1]} · {nm} → {odd[i]}</Chip>
      ))}
      <Label x={1000} y={775} start={L(3, 0.1)} size={44} weight={800} color={C.muted} w={860}>other orders: same puzzle, new names</Label>
    </>
  );
};

const SolWives: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ALLOW: [string, string, number[]][] = [['Ava', 'A', [4, 8]], ['Bella', 'B', [6, 10]], ['Cleo', 'C', [2, 8]], ['Dina', 'D', [4, 10]], ['Eve', 'E', [2, 6]]];
  const rowStart = [L(1, 0.8), L(3, 0.05), L(3, 0.32), L(3, 0.58), L(3, 0.82)];
  const okMarks: Mk[] = [];
  // Ava's two chairs glow from line 1 until line 3; later wives each flash theirs
  ALLOW.forEach(([, , ks], i) => ks.forEach((k) => okMarks.push({ k, kind: 'ok', from: rowStart[i], to: i === 0 ? L(3, 0) : i < 4 ? rowStart[i + 1] : INF })));
  const rowFor = (i: number) => (
    <Tx key={i} x={1000} y={270 + i * 82} start={rowStart[i]} tex={T`\text{${ALLOW[i][0]}: }${ALLOW[i][2][0]}\text{ or }${ALLOW[i][2][1]}`} size={56} />
  );
  return (
    <>
      <Table occ={allMen()} q nums={-30}
        marks={[{ k: 2, kind: 'x', from: L(1, 0.2), to: L(3, 0) }, { k: 10, kind: 'x', from: L(1, 0.24), to: L(3, 0) }, { k: 6, kind: 'x', from: L(1, 0.5), to: L(3, 0) }, ...okMarks]}
        chords={[{ a: 1, b: 6, color: RED, from: L(1, 0.5), to: L(3, 0) }]} />
      {ALLOW.map(([nm, ch], i) => (
        <Chip key={nm} x={1000 + (i % 3) * 290} y={100 + Math.floor(i / 3) * 80} start={L(0, 0.2 + 0.13 * i)} color={WOM} size={44}>{ch} · {nm}</Chip>
      ))}
      {[0, 1, 2, 3, 4].map(rowFor)}
      <Tx x={1000} y={730} start={L(2, 0.35)} tex={T`5-3=2\ \text{chairs each}`} size={60} color={OK} />
    </>
  );
};

const SolLoop: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = 1440, cy = 470, R = 250;
  const trace = (i: number) => L(1, 0.04 + 0.085 * i);
  const closeAt = L(1, 0.93);
  const f1 = (w: number) => L(3, 0.1 + 0.2 * w);
  const flip = L(4, 0.12);
  const tracedChairs = [1, 3, 5, 7, 9].map((i) => ({ k: Number(LOOP10[i].ch), t: trace(i) }));
  return (
    <>
      <Table occ={[...allMen(), ...wives(FILL1, (i) => L(3, [0.12, 0.38, 0.55, 0.72, 0.88][i]), flip), ...wives(FILL2, (i) => flip + 14 + i * 8)]} nums={-30}
        marks={tracedChairs.map((c) => ({ k: c.k, kind: 'amber' as const, from: c.t, to: L(3, 0) }))} />
      <Loop nodes={LOOP10} cx={cx} cy={cy} R={R}
        nodeIn={(i) => L(0, 0.05 + 0.07 * i)} edgeIn={(i) => L(0, 0.35 + 0.05 * i)}
        trace={trace} closeAt={closeAt}
        hot={{ from: L(2, 0.6), node: 0, to: L(3, 0) }}
        fills={[
          { dir: 1, color: OK, from: f1, to: flip },
          { dir: -1, color: BLU, from: (w) => flip + 14 + [0, 4, 3, 2, 1][w] * 8 },
        ]} />
      <Label x={cx} y={cy - 50} start={L(2, 0.1)} end={L(4, 0.62)} size={80} weight={900} color={AMB} center>1 loop</Label>
      <Label x={cx} y={cy + 40} start={L(2, 0.6)} end={L(3, 0)} size={40} weight={800} color={C.ink} center>Ava picks,</Label>
      <Label x={cx} y={cy + 85} start={L(2, 0.6)} end={L(3, 0)} size={40} weight={800} color={C.ink} center>the rest is forced</Label>
      <Label x={cx} y={cy - 50} start={L(4, 0.66)} size={80} weight={900} color={OK} center>2 ways</Label>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Table occ={[...allMen(), ...wives(FILL1, () => -30)]} nums={-30} />
      <Tx x={1000} y={170} start={L(0, 0.3)} tex={T`24\times 2`} size={110} />
      <Tx x={1000} y={330} start={L(1, 0.4)} tex={T`=\ 48`} size={150} color={OK} />
      <ChoiceRow x={1000} y={600} start={L(1, 0.1)} ok={L(1, 0.7)} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2Rule: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(2);
  const bd = (k: number, text: string, color: string, from: number, to?: number): Badge => ({ k, text, color, from, to });
  return (
    <>
      <Table occ={allMen()} q nums={-30} hotNums={[1]}
        badges={[
          bd(2, '1', AMB, L(0, 0.3), L(1, 0.2)), bd(4, '3', AMB, L(0, 0.5), L(1, 0.7)), bd(6, '5', AMB, L(0, 0.72), L(1, 0.35)),
          bd(2, '1', RED, L(1, 0.2), L2), bd(6, '5', RED, L(1, 0.35), L2), bd(4, '3', OK, L(1, 0.7), L2),
        ]}
        marks={[{ k: 2, kind: 'x', from: L(1, 0.2), to: L2 }, { k: 6, kind: 'x', from: L(1, 0.35), to: L2 }]}
        arcs={[
          { a: 1, dir: 1, steps: 3, color: OK, from: L(2, 0.3), label: '3' },
          { a: 1, dir: -1, steps: 3, color: BLU, from: L(2, 0.5), label: '3' },
        ]} />
      <Label x={1000} y={140} start={L(0, 0.3)} end={L(1, 0.2)} size={60} weight={900} w={860}>distance 1, 3 or 5</Label>
      <Label x={1000} y={140} start={L(1, 0.2)} size={60} weight={900} w={860}><span style={{ color: RED }}>1 = next to</span></Label>
      <Label x={1000} y={235} start={L(1, 0.35)} size={60} weight={900} w={860}><span style={{ color: RED }}>5 = straight across</span></Label>
      <Label x={1000} y={330} start={L(1, 0.72)} size={64} weight={900} w={860}><span style={{ color: OK }}>3 = just right</span></Label>
      <Chip x={1000} y={480} start={L(2, 0.32)} color={OK} size={46}>3 clockwise → chair 4</Chip>
      <Chip x={1000} y={580} start={L(2, 0.52)} color={BLU} size={46}>3 counterclockwise → chair 8</Chip>
      <Label x={1000} y={710} start={L(2, 0.78)} size={60} weight={900} w={860}>Each wife picks on her own?</Label>
    </>
  );
};

const cw = (k: number, steps = 3) => ((k - 1 + steps + 100) % 10) + 1;
const Sol2Chain: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(2);
  const mk = (a: number, dir: 1 | -1, i: number, color: string, from: number, to?: number): Arc => ({ a, dir, steps: 3, color, from, to, R: 216 - i * 22 });
  const cwPairs: [number, string, number][] = [[1, 'A', 0.2], [3, 'B', 0.5], [5, 'C', 0.65], [7, 'D', 0.35], [9, 'E', 0.8]];
  const wOcc: Occ[] = [
    { k: 4, who: 'W', ch: 'A', from: L(0, 0.28), to: L2 },
    { k: 10, who: 'W', ch: 'D', from: L(1, 0.35), to: L2 },
    { k: 6, who: 'W', ch: 'B', from: L(1, 0.55), to: L2 },
    { k: 8, who: 'W', ch: 'C', from: L(1, 0.7), to: L2 },
    { k: 2, who: 'W', ch: 'E', from: L(1, 0.85), to: L2 },
  ];
  const arcs: Arc[] = [
    mk(1, 1, 0, OK, L(0, 0.2), L2),
    mk(7, -1, 3, BLU, L(0, 0.62), L(1, 0.3)),
    mk(7, 1, 3, OK, L(1, 0.3), L2),
    mk(3, 1, 1, OK, L(1, 0.5), L2),
    mk(5, 1, 2, OK, L(1, 0.65), L2),
    mk(9, 1, 4, OK, L(1, 0.8), L2),
  ];
  void cwPairs;
  const mini = (cxx: number, dir: 1 | -1): TP => ({
    cx: cxx, cy: 450, s: 0.5,
    occ: [...allMen(), ...wives(dir === 1 ? FILL1 : FILL2, () => L2 + 10)],
    arcs: [1, 3, 5, 7, 9].map((k, i) => ({ a: k, dir, steps: 3, color: dir === 1 ? OK : BLU, from: L2 + 4, R: 216 - i * 22 })),
  });
  return (
    <>
      <Win from={0} to={L2}>
        <Table occ={[...allMen(), ...wOcc]} nums={-30} arcs={arcs}
          marks={[{ k: 4, kind: 'amber', from: L(0, 0.78), to: L(1, 0.3) }, { k: 7, kind: 'amber', from: L(0, 0.55), to: L(1, 0.3) }]} />
        <Label x={1000} y={180} start={L(0, 0.35)} size={56} weight={900} w={860}>Adam (chair 1) → Ava, 3 clockwise</Label>
        <Label x={1000} y={330} start={L(0, 0.62)} size={56} weight={900} w={860} color={BLU}>Dan (chair 7), 3 the other way → chair 4 too!</Label>
        <Label x={1000} y={520} start={L(0, 0.88)} end={L(1, 0.3)} size={60} weight={900} w={860} color={RED}>chair 4 is taken</Label>
        <Label x={1000} y={520} start={L(1, 0.3)} end={L2} size={60} weight={900} w={860} color={OK}>Dina goes clockwise too</Label>
        <Label x={1000} y={660} start={L(1, 0.62)} end={L2} size={56} weight={900} w={860}>and so does everyone</Label>
      </Win>
      <Win from={L2}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Defs />
          <TableG {...mini(250, 1)} />
          <TableG {...mini(700, -1)} />
        </svg>
        <Label x={250} y={660} start={L2 + 10} size={46} weight={900} color={OK} center>all clockwise</Label>
        <Label x={700} y={660} start={L2 + 30} size={46} weight={900} color={BLU} center>all counterclockwise</Label>
        <Tx x={1000} y={300} start={L(2, 0.5)} tex={T`2\text{ ways}`} size={110} color={OK} />
        <Label x={1000} y={470} start={L(2, 0.75)} size={52} weight={900} w={860}>the same 2 as our loop</Label>
      </Win>
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const switchAt = L(0, 0.58);
  const ringR = 252;
  const L3 = L(3), L4 = L(4);
  const fr = useCurrentFrame();
  // ten rotated copies of one seating (small discs)
  const copies = Array.from({ length: 10 }, (_, j) => {
    const a = ((-90 + 36 * j) * Math.PI) / 180;
    return { j, x: 560 + ringR * Math.cos(a), y: 470 + ringR * Math.sin(a) };
  });
  return (
    <>
      <Win from={0} to={L3}>
        <Table occ={[...allMen(-30, switchAt), ...allMen(switchAt + 6, undefined, 1)]} nums={-30} />
      </Win>
      <Win from={L3}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
          {copies.map((c) => (
            <g key={c.j} opacity={ease(fr, L3 + 14 + c.j * 9, 8)}>
              <TableG cx={c.x} cy={c.y} s={0.2} rot={() => 36 * c.j} occ={[...allMen(-30).map((o) => ({ ...o, hot: o.ch === 'A' })), ...wives(FILL1, () => -30)]} />
            </g>
          ))}
        </svg>
        <Label x={560} y={415} start={L3 + 20} size={56} weight={900} color={C.ink} center>10 spins</Label>
        <Label x={560} y={485} start={L(3, 0.7)} size={46} weight={900} color={RED} center>all different</Label>
      </Win>
      <Label x={1000} y={110} start={L(0, 0.1)} size={52} weight={900} w={880}>men: odd or even chairs</Label>
      <Tx x={1640} y={95} start={L(0, 0.55)} tex={T`\to\ 2`} size={64} color={MAN} />
      <Tx x={1000} y={215} start={L(1, 0.2)} tex={T`5!=5\times4\times3\times2\times1=120`} size={56} />
      <Tx x={1000} y={335} start={L(2, 0.4)} tex={T`2\times120\times2=480`} size={72} color={C.ink} />
      <Label x={1000} y={470} start={L(3, 0.1)} end={L4} size={46} weight={800} w={860}>1 round seating = 10 numbered seatings</Label>
      <Tx x={1000} y={470} start={L(4, 0.25)} tex={T`480\div10=48`} size={96} color={OK} />
      <Chip x={1000} y={620} start={L(4, 0.62)} color={OK} size={52}>✓ matches!</Chip>
      <Label x={1000} y={705} start={L(5, 0.12)} size={46} weight={800} w={860}>pick this when a distance rule makes everyone move the same way</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; value: string; sum: string; sumAt: number; reason: string; reasonAt: number; w?: number }> = ({ y, start, letter, value, sum, sumAt, reason, reasonAt, w = 1000 }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, height: 170, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(239,67,67,0.12)', opacity: ease(f, start, 10), transform: `scale(${0.94 + 0.06 * pop(f, start)})` }}>
      <div style={{ position: 'absolute', left: 24, top: 36, background: 'rgba(239,67,67,0.12)', borderRadius: 18, padding: '4px 22px', fontSize: 50, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{letter} {value}</div>
      <div style={{ position: 'absolute', left: 250, top: 18, opacity: ease(f, sumAt, 10), whiteSpace: 'nowrap' }}><Tex tex={sum} size={56} /></div>
      <div style={{ position: 'absolute', left: 250, top: 104, fontSize: 42, fontWeight: 800, color: RED, opacity: ease(f, reasonAt, 10), whiteSpace: 'nowrap' }}>{reason}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = 1500, cy = 470;
  return (
    <>
      <TrapCard y={90} start={L(0, 0.1)} letter="E" value="480" sum={T`2\times120\times2=480`} sumAt={L(0, 0.55)} reason="forgot: spins are the same, so ÷ 10" reasonAt={L(1, 0.25)} />
      <TrapCard y={275} start={L(2, 0.12)} letter="B" value="24" sum={T`1\times120\times2\div10=24`} sumAt={L(2, 0.45)} reason="forgot the even chairs" reasonAt={L(2, 0.7)} />
      <TrapCard y={460} start={L(3, 0.12)} letter="D" value="96" sum={T`2\times120\times4\div10=96`} sumAt={L(3, 0.4)} reason="2 loops × 2 ways each?" reasonAt={L(3, 0.65)} />
      <TrapCard y={645} start={L(5, 0.12)} letter="A" value="12" sum={T`1\times120\times1\div10=12`} sumAt={L(5, 0.4)} reason="dropped both ×2" reasonAt={L(5, 0.65)} />
      <Win from={L(4, 0.0)} to={L(5, 0.0)}>
        <Loop nodes={LOOP10} cx={cx} cy={cy} R={210}
          nodeIn={(i) => L(4, 0.04 + 0.02 * i)} edgeIn={(i) => L(4, 0.25 + 0.02 * i)}
          trace={(i) => L(4, 0.4 + 0.045 * i)} closeAt={L(4, 0.88)} />
        <Label x={cx} y={cy - 50} start={L(4, 0.75)} size={72} weight={900} color={AMB} center>1 loop</Label>
        <Label x={cx} y={cy + 30} start={L(4, 0.82)} size={40} weight={900} color={C.ink} center>all 5 wives</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const MEN4 = (from = -30, ks = [1, 3, 5, 7], to?: number): Occ[] => ks.map((k, i) => ({ k, who: 'M' as const, ch: MEN[i], from, to }));
const VQ: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number }> = ({ start, x = 1000, y = 130, w = 860, size = 44 }) => (
  <CardBox start={start} x={x} y={y} w={w} size={size}>
    Four married couples sit at a round table with 8 chairs. Men and women alternate, and no one sits next to or directly across from their partner. Rotations count as the same. How many seatings?
  </CardBox>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Table n={8} occ={MEN4()} q />
    <VQ start={at(scene, 0, 0.2)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ start={0} x={60} y={110} w={1800} size={46} />
    <Table n={8} occ={MEN4()} q cx={400} cy={640} s={0.55} />
    <Countdown scene={scene} seconds={5} x={1350} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const L3 = L(3);
  const trace = (i: number) => L(3, 0.06 + 0.075 * i);
  const rowAt = [L(2, 0.5), L(2, 0.68), L(2, 0.8), L(2, 0.9)];
  const rows: [string, number[]][] = [['Ava', [4, 6]], ['Bella', [6, 8]], ['Cleo', [2, 8]], ['Dina', [2, 4]]];
  const men: Occ[] = [
    { k: 1, who: 'M', ch: 'A', from: L(0, 0.1), hot: true },
    { k: 3, who: 'M', ch: 'B', from: L(0, 0.42) },
    { k: 5, who: 'M', ch: 'C', from: L(0, 0.56) },
    { k: 7, who: 'M', ch: 'D', from: L(0, 0.7) },
  ];
  return (
    <>
      <Table n={8} occ={men} q nums={L(0, 0.04)} hotNums={[1]}
        chords={[{ a: 1, b: 5, color: RED, from: L(1, 0.2), to: L(2, 0.1) }]}
        marks={[
          { k: 5, kind: 'amber', from: L(1, 0.3), to: L(2, 0.1) },
          { k: 2, kind: 'x', from: L(2, 0.22), to: L3 }, { k: 8, kind: 'x', from: L(2, 0.3), to: L3 },
          { k: 4, kind: 'ok', from: L(2, 0.5), to: L3 }, { k: 6, kind: 'ok', from: L(2, 0.5), to: L3 },
          ...[4, 2, 8, 6].map((k, i) => ({ k, kind: 'amber' as const, from: trace(2 * i + 1), to: L(4, 0) })),
        ]} />
      <Tx x={1000} y={100} start={L(0, 0.76)} end={L(4, 0)} tex={T`3\times2\times1=6\ \text{orders}`} size={64} />
      <Label x={1000} y={260} start={L(1, 0.3)} end={L(2, 0)} size={56} weight={900} w={860} color={RED}>across from chair 1 is chair 5</Label>
      <Label x={1000} y={400} start={L(1, 0.5)} end={L(2, 0)} size={64} weight={900} w={860} color={C.ink}>Carl: a man!</Label>
      <Label x={1000} y={520} start={L(1, 0.72)} end={L(2, 0)} size={56} weight={900} w={860} color={OK}>the across rule never bites</Label>
      {rows.map(([nm, ks], i) => (
        <Tx key={nm} x={1000} y={250 + i * 90} start={rowAt[i]} end={L3} tex={T`\text{${nm}: }${ks[0]}\text{ or }${ks[1]}`} size={60} />
      ))}
      <Loop nodes={LOOP8} cx={1440} cy={540} R={200} out={L(4, 0)}
        nodeIn={(i) => L3 + 4 + i * 3} edgeIn={(i) => L3 + 4 + i * 3}
        trace={trace} closeAt={L(3, 0.7)} />
      <Label x={1440} y={495} start={L(3, 0.76)} end={L(4, 0)} size={64} weight={900} color={AMB} center>1 loop</Label>
      <Label x={1440} y={570} start={L(3, 0.84)} end={L(4, 0)} size={60} weight={900} color={OK} center>2 ways</Label>
      <Tx x={1000} y={300} start={L(4, 0.15)} tex={T`6\times2=12`} size={130} color={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Loop nodes={LOOP10} cx={480} cy={460} R={250}
          nodeIn={(i) => L(0, 0.05 + 0.03 * i)} edgeIn={(i) => L(0, 0.25 + 0.03 * i)}
          trace={(i) => L(0, 0.6 + 0.03 * i)} closeAt={L(0, 0.95)} />
        <Label x={1000} y={160} start={L(0, 0.1)} size={64} weight={900} w={860}>each person: <span style={{ color: WOM }}>2 spots</span></Label>
        <Label x={1000} y={270} start={L(0, 0.4)} size={64} weight={900} w={860}>each spot: <span style={{ color: MAN }}>2 people</span></Label>
        <Label x={1000} y={390} start={L(0, 0.75)} size={80} weight={900} w={860} color={AMB}>→ loops!</Label>
        <Label x={1000} y={540} start={L(1, 0.1)} size={64} weight={900} w={860}>each loop: <span style={{ color: OK }}>2 ways</span></Label>
        <Pin x={1000} y={650} start={L(1, 0.55)} size={110} />
        <Label x={1130} y={665} start={L(1, 0.6)} size={52} weight={900} w={760}>spinning isn't new: pin one person</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try that last puzzle again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pin': SolPin,
  'sol1-men': SolMen,
  'sol1-wives': SolWives,
  'sol1-loop': SolLoop,
  'sol1-total': SolTotal,
  'sol2-rule': Sol2Rule,
  'sol2-chain': Sol2Chain,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10-chair table, 5 men, empty women's chairs, one man's two neighbours and straight-across chair marked in red. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Over <span style={{ color: RED }}>100</span></span>, <span key="b">Ways?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: -20, width: 1920, height: 1080 }}>
        <Table occ={allMen(-30)} q cx={330} cy={340} s={0.88}
          marks={[2, 10, 6].map((k) => ({ k, kind: 'x' as const, from: -30 }))}
          chords={[{ a: 1, b: 6, color: RED, from: -30, w: 14 }]} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
