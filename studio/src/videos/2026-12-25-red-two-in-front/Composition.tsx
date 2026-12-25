import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-red-two-in-front';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const RC = '#ef4343'; // red marble
const BC = '#3b82f6'; // blue marble
const LEAD = '#333333';
const VIO = C.violet;
const OK = C.green;
const AMB = C.amber;
const MET = '#8d9ab3';
const BAD = C.red; // trap crosses

/** Frame (scene-relative) near the end of line i, for answer chimes. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
const stag = (t0: number, step: number, n: number) => Array.from({ length: n }, (_, k) => t0 + k * step);

// ---------- geometry of the lead graph ----------
type Geo = { x0: number; dx: number; y0: number; dy: number; n: number; lo: number; hi: number; tgt: number; r: number };
const G6: Geo = { x0: 180, dx: 120, y0: 560, dy: 90, n: 6, lo: -2, hi: 4, tgt: 2, r: 42 };
const G8: Geo = { x0: 180, dx: 95, y0: 560, dy: 65, n: 8, lo: -3, hi: 6, tgt: 3, r: 32 };
const gx = (g: Geo, k: number) => g.x0 + g.dx * k;
const gy = (g: Geo, l: number) => g.y0 - g.dy * l;
const MY = 805; // marble row y

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: BAD, transform: 'rotate(-3deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = '#d5d9e4' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Colored letters for a color order. */
const Ord: React.FC<{ s: string; size?: number; grey?: boolean }> = ({ s, size = 48, grey = false }) => (
  <span style={{ display: 'inline-flex', gap: size * 0.22, fontSize: size, fontWeight: 900 }}>
    {[...s].map((c, i) => <span key={i} style={{ color: grey ? MET : c === 'R' ? RC : BC }}>{c}</span>)}
  </span>
);
/** An order whose parts fade in one at a time. */
const OrdLine: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; grey?: boolean; end?: number; ring?: string; ringAt?: number }> = ({ x, y, parts, size = 48, grey = false, end = INF, ring, ringAt = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.22, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7), border: ring && f >= ringAt ? `5px solid ${ring}` : '5px solid transparent', borderRadius: 18, padding: '0 12px', marginLeft: -17 }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Ord s={t} size={size} grey={grey} /></span>)}
    </div>
  );
};

// ---------- marbles ----------
type MP = { x: number; y: number; r: number; c: string; start?: number; end?: number; flipAt?: number; ring?: string; ringAt?: number; fromX?: number; fromY?: number };
const Marble: React.FC<MP> = ({ x, y, r, c, start = -1000, end = INF, flipAt, ring, ringAt = 0, fromX, fromY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const mv = fromX !== undefined && fromY !== undefined;
  const e = mv ? ease(f, start, 16) : 1;
  const px = mv ? fromX! + (x - fromX!) * e : x;
  const py = mv ? fromY! + (y - fromY!) * e : y;
  const p = mv ? 1 : Math.min(1, pop(f, start));
  let col = c;
  let sx = 1;
  if (flipAt !== undefined && f >= flipAt && c !== '?') {
    const q = Math.min(1, (f - flipAt) / 16);
    sx = Math.max(0.04, Math.abs(Math.cos(Math.PI * q)));
    if (q >= 0.5) col = c === 'R' ? 'B' : 'R';
  }
  const empty = col === '?';
  const ringOn = ring && f >= ringAt;
  return (
    <div style={{ position: 'absolute', left: px - r, top: py - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: empty ? '#fff' : col === 'R' ? RC : BC,
      border: empty ? '5px dashed #b7bdcc' : ringOn ? `7px solid ${ring}` : 'none', boxShadow: ringOn ? `0 0 0 6px ${ring}55` : '0 3px 10px rgba(30,40,80,0.18)',
      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.05, fontWeight: 900, transform: `scale(${p * sx}, ${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {empty ? '' : col}
    </div>
  );
};

/** The marble row under a lead graph: marble k sits under step k. */
const Row: React.FC<{ g: Geo; seq: string; starts?: number[]; end?: number; flips?: Record<number, number>; rings?: Record<number, [string, number]> }> = ({ g, seq, starts, end = INF, flips = {}, rings = {} }) => (
  <>
    {[...seq].map((c, k) => (
      <Marble key={k} x={gx(g, k) + g.dx / 2} y={MY} r={g.r} c={c} start={starts ? starts[k] : -1000} end={end} flipAt={flips[k]} ring={rings[k]?.[0]} ringAt={rings[k]?.[1]} />
    ))}
  </>
);

/** A free marble row (right panel). */
const BigRow: React.FC<{ x: number; y: number; r: number; step: number; seq: string; start?: number; end?: number; ring?: Record<number, string>; flips?: Record<number, number> }> = ({ x, y, r, step, seq, start = -1000, end = INF, ring = {}, flips = {} }) => (
  <>{[...seq].map((c, k) => <Marble key={k} x={x + k * step} y={y} r={r} c={c} start={start + k * 3} end={end} ring={ring[k]} flipAt={flips[k]} />)}</>
);

const Bag: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number }> = ({ x, y, w, h, start = -10, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#f6ecdc', border: '8px solid #b88a52', borderRadius: '50px 50px 90px 90px', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: w * 0.2, top: -34, width: w * 0.6, height: 40, background: '#b88a52', borderRadius: 20 }} />
    </div>
  );
};

// ---------- the lead graph ----------
const Graph: React.FC<{
  g: Geo; start?: number; end?: number; hi34?: number; tgtAt?: number;
  tints?: { ks: number[]; at: number; color: string }[];
  dots?: { k: number; l: number; at: number; color: string; r?: number; end?: number }[];
  cuts?: { k: number; at: number }[];
}> = ({ g, start = -40, end = INF, hi34 = INF, tgtAt, tints = [], dots = [], cuts = [] }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const lv = Array.from({ length: g.hi - g.lo + 1 }, (_, i) => g.lo + i);
  const small = g.n === 8;
  const xr = gx(g, g.n) + 20;
  const ta = tgtAt ?? start;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {tints.map((t, i) => t.ks.map((k) => (
        <rect key={`${i}-${k}`} x={gx(g, k) - g.dx * 0.4} y={gy(g, g.hi)} width={g.dx * 0.8} height={g.dy * (g.hi - g.lo)} rx={14} fill={t.color} opacity={ease(f, t.at, 12)} />
      )))}
      {lv.map((l) => <line key={l} x1={gx(g, 0) - 20} x2={xr} y1={gy(g, l)} y2={gy(g, l)} stroke={l === 0 ? MET : '#e3e6ee'} strokeWidth={l === 0 ? 4 : 2} />)}
      {Array.from({ length: g.n + 1 }, (_, k) => <line key={k} x1={gx(g, k)} x2={gx(g, k)} y1={gy(g, g.hi)} y2={gy(g, g.lo)} stroke="#eef0f6" strokeWidth={2} />)}
      {lv.filter((l) => small || Math.abs(l) <= 2 || f >= hi34).map((l) => (
        <text key={l} x={gx(g, 0) - 32} y={gy(g, l) + 15} textAnchor="end" fontSize={small ? 40 : 44} fontWeight={800} fill={MET}>{l < 0 ? `−${-l}` : l}</text>
      ))}
      {Array.from({ length: g.n }, (_, i) => <text key={i} x={gx(g, i + 1)} y={MY + 12} textAnchor="middle" fontSize={small ? 34 : 40} fontWeight={800} fill={MET}>{i + 1}</text>)}
      <text x={gx(g, 0) - 28} y={MY + 12} textAnchor="end" fontSize={40} fontWeight={800} fill={MET}>draws</text>
      <text transform={`translate(60 ${gy(g, 1)}) rotate(-90)`} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.ink}>red's lead</text>
      <g opacity={ease(f, ta, 14)}>
        <line x1={gx(g, 0)} x2={xr} y1={gy(g, g.tgt)} y2={gy(g, g.tgt)} stroke={VIO} strokeWidth={6} strokeDasharray="16 12" />
        <text x={gx(g, 0) + 12} y={gy(g, g.tgt) - 14} fontSize={44} fontWeight={900} fill={VIO}>{g.tgt} ahead</text>
      </g>
      {cuts.map((c, i) => <line key={i} x1={gx(g, c.k)} x2={gx(g, c.k)} y1={gy(g, g.hi)} y2={gy(g, g.lo)} stroke={LEAD} strokeWidth={5} strokeDasharray="10 10" opacity={ease(f, c.at, 10)} />)}
      {dots.map((d, i) => f >= d.at && f < (d.end ?? INF) && <circle key={i} cx={gx(g, d.k)} cy={gy(g, d.l)} r={(d.r ?? 18) * Math.min(1.2, pop(f, d.at))} fill={d.color} stroke="#fff" strokeWidth={4} />)}
    </svg>
  );
};

/** Steps `from`..`to` of a color order drawn as straight up/down segments, one at a time. */
const Steps: React.FC<{ g: Geo; seq: string; starts: number[]; from?: number; to?: number; color?: string; w?: number; dash?: boolean; op?: number; end?: number; dur?: number }> = ({
  g, seq, starts, from = 0, to = 99, color = LEAD, w = 10, dash = false, op = 1, end = INF, dur = 10,
}) => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [[gx(g, 0), gy(g, 0)]];
  let l = 0;
  for (const c of seq) { l += c === 'R' ? 1 : -1; pts.push([gx(g, pts.length), gy(g, l)]); }
  if (f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op * (1 - ease(f, end - 7, 7)) }}>
      {f >= starts[from] && <circle cx={pts[from][0]} cy={pts[from][1]} r={w * 0.6} fill={color} />}
      {[...seq].map((_, k) => {
        if (k < from || k >= to) return null;
        const pr = Math.max(0, Math.min(1, (f - starts[k]) / dur));
        if (pr <= 0) return null;
        const a = pts[k], b = pts[k + 1];
        return (
          <g key={k}>
            <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * pr} y2={a[1] + (b[1] - a[1]) * pr} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
            {pr >= 1 && <circle cx={b[0]} cy={b[1]} r={w * 0.6} fill={color} />}
          </g>
        );
      })}
    </svg>
  );
};

/** A dot that rides the first `n` steps of an order. */
const Token: React.FC<{ g: Geo; seq: string; n: number; start: number; dur: number; color: string }> = ({ g, seq, n, start, dur, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pts: [number, number][] = [[gx(g, 0), gy(g, 0)]];
  let l = 0;
  for (const c of seq) { l += c === 'R' ? 1 : -1; pts.push([gx(g, pts.length), gy(g, l)]); }
  const u = Math.max(0, Math.min(1, (f - start) / dur)) * n;
  const k = Math.min(n - 1, Math.floor(u));
  const q = u - k;
  const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * q;
  const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * q;
  return <div style={{ position: 'absolute', left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: color, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.3)' }} />;
};

const flipSeq = (s: string, c: number) => s.slice(0, c) + s.slice(c).replace(/./g, (ch) => (ch === 'R' ? 'B' : 'R'));

/** Order with the cut, a dashed ghost tail and the flipped tail, plus the marble row (flips staggered from t0). */
const FlipFig: React.FC<{ g: Geo; seq: string; cut: number; t0: number; end?: number }> = ({ g, seq, cut, t0, end = INF }) => {
  const nw = flipSeq(seq, cut);
  const n = seq.length;
  const flips: Record<number, number> = {};
  for (let k = cut; k < n; k++) flips[k] = t0 + 12 * (k - cut);
  const nst = Array.from({ length: n }, (_, k) => t0 + 20 + 12 * Math.max(0, k - cut));
  const gst = Array.from({ length: n }, () => t0);
  return (
    <>
      <Graph g={g} start={-40} end={end} hi34={-1} cuts={[{ k: cut, at: -40 }]} />
      <Steps g={g} seq={seq} starts={stag(-40, 0, n)} from={0} to={cut} end={end} />
      <Steps g={g} seq={seq} starts={gst} from={cut} to={n} color={MET} dash op={0.7} end={end} />
      <Steps g={g} seq={nw} starts={nst} from={cut} to={n} color={OK} w={12} end={end} />
      <Row g={g} seq={seq} flips={flips} end={end} />
    </>
  );
};

// ---------- question card, choices ----------
const INFN = INF;
const mk = (on: number, children: React.ReactNode) => (on >= INFN ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; variant?: boolean; m?: number[] }> = ({ x = 1000, y = 110, w, sz, variant = false, m = [INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant
        ? <>A bag has 4 red and 4 blue marbles. All eight are drawn one at a time at random without replacement. What is the probability that at some point, the number of red marbles drawn is <b>3 more</b> than the number of blue marbles drawn?</>
        : <>A bag has 3 red and 3 blue marbles. All six are drawn one at a time at random without replacement. What is the probability that {mk(m[0], <span style={{ fontWeight: 800 }}>at some point</span>)}, the number of red marbles drawn is {mk(m[1], <b>2 more</b>)} than the number of blue marbles drawn?</>}
    </div>
  );
};
const CHO = [T`\dfrac{1}{5}`, T`\dfrac{1}{4}`, T`\dfrac{3}{10}`, T`\dfrac{2}{5}`, T`\dfrac{1}{2}`];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, w, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHO.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', display: 'flex', alignItems: 'center', gap: 10, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={C.ink} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const BAGPOS: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
const Intro: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 1);
  const seq = 'RBRBRB';
  const st = stag(l2 + 8, 17, 6);
  const t1 = at(scene, 0, 0.5);
  return (
    <>
      <Graph g={G6} start={-40} />
      <Row g={G6} seq={seq} starts={st} />
      <Steps g={G6} seq={seq} starts={st} />
      <Eq x={1400} y={140} center start={-5} tex={T`\dfrac{1}{2}\,?`} size={90} />
      <Strike x={1290} y={252} w={220} start={t1} />
      <Chip x={1400} y={385} center start={t1 + 6} color={BAD} soft size={56}>✕ trap</Chip>
      <Bag x={1180} y={520} w={440} h={290} />
      {BAGPOS.map(([c, r], i) => <Marble key={i} x={1270 + 90 * c + 40} y={615 + 90 * r} r={38} c={i % 2 === 0 ? 'R' : 'B'} start={-5} />)}
      <Label x={950} y={440} center start={st[5] + 14} size={110} color={VIO} weight={900}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const seq = 'RBRBRB';
  const fl = stag(at(scene, 1) + 10, 18, 6);
  const pulses = [0.05, 0.22, 0.4, 0.6, 0.8].map((t) => at(scene, 3, t));
  return (
    <>
      <Bag x={200} y={230} w={480} h={340} />
      {[0, 1, 2].map((c) => <Marble key={`r${c}`} x={310 + 120 * c} y={360} r={46} c="R" start={-5} end={fl[2 * c]} />)}
      {[0, 1, 2].map((c) => <Marble key={`b${c}`} x={310 + 120 * c} y={480} r={46} c="B" start={-5} end={fl[2 * c + 1]} />)}
      <Chip x={330} y={610} center start={at(scene, 0, 0.4)} color={RC} size={52}>3 R</Chip>
      <Chip x={550} y={610} center start={at(scene, 0, 0.75)} color={BC} size={52}>3 B</Chip>
      {[...seq].map((c, k) => {
        const from = c === 'R' ? [310 + 120 * (k >> 1), 360] : [310 + 120 * (k >> 1), 480];
        return <Marble key={k} x={gx(G6, k) + 60} y={MY} r={42} c={c} start={fl[k]} fromX={from[0]} fromY={from[1]} />;
      })}
      {Array.from({ length: 6 }, (_, k) => <Marble key={`s${k}`} x={gx(G6, k) + 60} y={MY} r={42} c="?" start={at(scene, 1, 0.1) + k} end={fl[k] + 4} />)}
      <QCard w={880} sz={44} m={[at(scene, 2, 0.25), at(scene, 2, 0.7)]} />
      <ChoiceRow x={1000} y={630} w={880} size={48} pulses={pulses} start={at(scene, 3, -0.02)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 1), l3 = at(scene, 2);
  const seq = 'RRBRBB';
  const st = stag(l3 + 6, 15, 6);
  return (
    <>
      <Graph g={G6} start={-40} dots={[{ k: 2, l: 2, at: st[1] + 10, color: OK, r: 24 }]} />
      <EqSplit x={1000} y={130} size={60} parts={[[T`\text{lead} =`, at(scene, 0, 0.25)], [T`\text{reds} - \text{blues}`, at(scene, 0, 0.55)]]} />
      <Steps g={G6} seq="RB" starts={[at(scene, 1, 0.2), at(scene, 1, 0.55)]} end={l3 - 4} />
      <Row g={G6} seq="RB" starts={[at(scene, 1, 0.2), at(scene, 1, 0.55)]} end={l3 - 4} />
      <Chip x={1000} y={290} start={at(scene, 1, 0.2)} color={RC} size={56}>R  +1 ↑</Chip>
      <Chip x={1000} y={400} start={at(scene, 1, 0.55)} color={BC} size={56}>B  −1 ↓</Chip>
      <Steps g={G6} seq={seq} starts={st} />
      <Row g={G6} seq={seq} starts={st} />
      <Chip x={1000} y={520} start={st[1] + 12} color={OK} size={56}>✓ counts!</Chip>
      <Label x={1000} y={640} start={st[4]} size={48} color={C.muted}>it can drop again later</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1100} sz={44} />
    <ChoiceRow x={60} y={520} w={1100} size={48} />
    <Row g={G6} seq="??????" />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1100} sz={44} variant />
    <Row g={G8} seq="????????" />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Setup: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const slotSeq = 'RBBRRB';
  const rAt = [0.62, 0.76, 0.9];
  const rIdx = [0, 3, 4];
  return (
    <>
      <Win from={-5} to={L3 - 2}>
        {[...slotSeq].map((c, k) => (
          <React.Fragment key={k}>
            <Marble x={230 + 140 * k} y={400} r={56} c="?" start={-5 + k * 2} />
            {c === 'R' && <Marble x={230 + 140 * k} y={400} r={56} c="R" start={at(scene, 0, rAt[rIdx.indexOf(k)])} />}
          </React.Fragment>
        ))}
        <Label x={230} y={500} start={at(scene, 0, 0.55)} size={56} color={C.ink}>reds: pick 3 of 6 spots</Label>
        <EqSplit x={230} y={610} size={64} parts={[[T`\dfrac{6\cdot 5\cdot 4}{3\cdot 2\cdot 1}`, at(scene, 1, 0.1)], [T`= 20`, at(scene, 1, 0.62)]]} lastColor={OK} />
        <Chip x={900} y={650} start={at(scene, 1, 0.8)} color={OK} soft size={52}>orders, equally likely</Chip>
      </Win>
      <Graph g={G6} start={L3 - 6}
        tints={[
          { ks: [1, 3, 5], at: at(scene, 2, 0.45), color: 'rgba(138,145,160,0.22)' },
          { ks: [6], at: at(scene, 3, 0.2), color: 'rgba(138,145,160,0.22)' },
          { ks: [2, 4], at: at(scene, 4, 0.3), color: 'rgba(33,196,93,0.22)' },
        ]}
        dots={[
          { k: 1, l: 1, at: at(scene, 2, 0.55), color: MET }, { k: 3, l: 3, at: at(scene, 2, 0.65), color: MET }, { k: 5, l: -1, at: at(scene, 2, 0.75), color: MET },
          { k: 6, l: 0, at: at(scene, 3, 0.3), color: MET },
          { k: 2, l: 2, at: at(scene, 4, 0.35), color: OK, r: 22 }, { k: 4, l: 2, at: at(scene, 4, 0.55), color: OK, r: 22 },
        ]} />
      <Label x={1000} y={110} start={at(scene, 2, 0.1)} end={at(scene, 3, 0)} size={48} color={C.muted}>each draw: +1 or −1</Label>
      <Label x={1000} y={185} start={at(scene, 2, 0.45)} size={56}>the lead is odd</Label>
      <Label x={1000} y={255} start={at(scene, 2, 0.7)} end={at(scene, 3, 0)} size={48} color={C.muted}>so it goes even, odd, even, odd…</Label>
      <EqSplit x={1000} y={330} size={64} parts={[[T`3 - 3 = 0`, at(scene, 3, 0.3)]]} />
      <Label x={1000} y={420} start={at(scene, 3, 0.4)} size={52} color={C.muted}>after draw 6, the lead is 0</Label>
      <Chip x={1000} y={540} start={at(scene, 4, 0.3)} color={OK} size={56}>only draws 2 and 4</Chip>
    </>
  );
};

const COL1 = 1000, COL2 = 1440;
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const o1 = ['RRRBBB', 'RRBRBB', 'RRBBRB', 'RRBBBR'];
  const ws = [0.2, 0.37, 0.54, 0.71].map((t) => at(scene, 1, t));
  const wEnd = [...ws.slice(1), L3];
  const rr = [at(scene, 0, 0.3), at(scene, 0, 0.6)];
  const half = at(scene, 3, 0.5);
  const fastSt = (a: number) => stag(a, 6, 6);
  return (
    <>
      <Graph g={G6} start={-40} dots={[
        { k: 2, l: 2, at: rr[1] + 10, end: L3, color: OK, r: 22 }, { k: 2, l: 2, at: L4, end: L5, color: OK, r: 22 },
        { k: 4, l: 2, at: L3 + 70, end: L4 - 4, color: OK, r: 22 },
        { k: 4, l: 2, at: L5 + 34, end: at(scene, 4, 0.5), color: OK, r: 22 }, { k: 4, l: 2, at: at(scene, 4, 0.5) + 34, color: OK, r: 22 },
      ]} />
      {/* L1: R R locks in */}
      <Row g={G6} seq="RR" starts={rr} end={L2} />
      <Steps g={G6} seq="RR" starts={rr} end={L2} />
      <Chip x={COL1} y={130} start={at(scene, 0, 0.5)} color={OK} soft size={48}>first at draw 2</Chip>
      {/* L2: the lone R slides through slots 3..6 */}
      <Label x={COL1} y={225} start={L2 + 4} size={48}>left: <Ord s="RBBB" size={48} /></Label>
      {o1.map((o, j) => (
        <React.Fragment key={j}>
          <Win from={ws[j]} to={wEnd[j]}>
            <Row g={G6} seq={o} />
            <Steps g={G6} seq={o} starts={fastSt(ws[j] + 2)} dur={5} />
          </Win>
          <OrdLine x={COL1} y={310 + 80 * j} parts={[[o, ws[j] + 6]]} size={46} />
        </React.Fragment>
      ))}
      <Chip x={COL1} y={650} start={at(scene, 1, 0.9)} color={OK} size={52}>4 orders</Chip>
      {/* L3: three R and one B */}
      <Win from={L3} to={L4 - 4}>
        <Row g={G6} seq="RBRR" rings={{ 0: [OK, L3 + 30], 1: [OK, L3 + 30], 2: [OK, L3 + 30], 3: [OK, L3 + 30] }} />
        <Steps g={G6} seq="RBRR" starts={stag(L3 + 6, 14, 4)} />
      </Win>
      <Chip x={COL2} y={130} start={at(scene, 2, 0.1)} color={OK} soft size={48}>first at draw 4</Chip>
      <Label x={COL2} y={225} start={at(scene, 2, 0.5)} size={48}>3 R + 1 B</Label>
      {/* L4: two orders already counted */}
      <Win from={L4} to={half}>
        <Row g={G6} seq="RRBR" /><Steps g={G6} seq="RRBR" starts={stag(L4 + 4, 8, 4)} dur={6} />
      </Win>
      <Win from={half} to={L5}>
        <Row g={G6} seq="RRRB" /><Steps g={G6} seq="RRRB" starts={stag(half + 4, 8, 4)} dur={6} />
      </Win>
      <OrdLine x={COL2} y={310} parts={[['RRBR', L4 + 6]]} size={44} grey end={L5} />
      <Strike x={COL2 - 6} y={351} w={165} start={L4 + 16} end={L5} />
      <OrdLine x={COL2} y={380} parts={[['RRRB', half + 4]]} size={44} grey end={L5} />
      <Strike x={COL2 - 6} y={421} w={165} start={half + 14} end={L5} />
      <Label x={COL2} y={460} start={L4 + 50} end={L5} size={44} color={C.muted}>starts R R: counted</Label>
      {/* L5: B R R R B B and R B R R B B */}
      <Win from={L5} to={L5 + (at(scene, 4, 0.5) - L5)}>
        <Row g={G6} seq="BRRRBB" /><Steps g={G6} seq="BRRRBB" starts={stag(L5 + 4, 8, 6)} dur={6} />
      </Win>
      <Win from={at(scene, 4, 0.5)} to={INF}>
        <Row g={G6} seq="RBRRBB" /><Steps g={G6} seq="RBRRBB" starts={stag(at(scene, 4, 0.5) + 4, 8, 6)} dur={6} />
      </Win>
      <OrdLine x={COL2} y={310} parts={[['BRRR', at(scene, 4, 0.12)], ['BB', at(scene, 4, 0.32)]]} size={46} />
      <OrdLine x={COL2} y={390} parts={[['RBRR', at(scene, 4, 0.5)], ['BB', at(scene, 4, 0.66)]]} size={46} />
      <Chip x={COL2} y={480} start={at(scene, 4, 0.8)} color={OK} size={52}>2 orders</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const all = ['RRRBBB', 'RRBRBB', 'RRBBRB', 'RRBBBR', 'BRRRBB', 'RBRRBB'];
  return (
    <>
      {all.map((o, i) => <OrdLine key={i} x={140 + (i >= 4 ? 450 : 0)} y={220 + 100 * (i % 4)} parts={[[o, 4 + i * 3]]} size={50} />)}
      <Label x={140} y={140} start={0} size={48} color={OK}>the good orders</Label>
      <EqSplit x={1000} y={200} size={72} parts={[[T`4 + 2 =`, at(scene, 0, 0.1)], [T`6`, at(scene, 0, 0.4)]]} lastColor={OK} />
      <EqSplit x={1000} y={360} size={80} parts={[[T`\dfrac{6}{20}`, at(scene, 0, 0.75)], [T`= \dfrac{3}{10}`, L2 + Math.round(scene.lines[1].frames * 0.5)]]} lastColor={OK} />
      <Chip x={1000} y={600} start={L2 + Math.round(scene.lines[1].frames * 0.8)} color={OK} size={64}>C · 3/10</Chip>
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: the tree ----------
const Node: React.FC<{ x: number; y: number; w?: number; h?: number; l1: React.ReactNode; tex?: string; start: number; color?: string }> = ({ x, y, w = 580, h = 170, l1, tex, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div>{l1}</div>
      {tex && <Tex tex={tex} size={44} color={C.ink} />}
    </div>
  );
};
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string }> = ({ x1, y1, x2, y2, start, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L6 = s(5);
  const RR = <span><span style={{ color: RC }}>R</span> <span style={{ color: RC }}>R</span></span>;
  const BB = <span><span style={{ color: BC }}>B</span> <span style={{ color: BC }}>B</span></span>;
  return (
    <>
      <Node x={60} y={450} w={260} h={150} start={s(0, 0.1)} l1="start" tex={undefined} color={MET} />
      <Label x={190} y={532} center start={s(0, 0.4)} size={44} color={C.muted}>3 R, 3 B</Label>
      <Edge x1={320} y1={450} x2={420} y2={225} start={s(1, 0.05)} />
      <Node x={420} y={225} start={s(1, 0.2)} l1={RR} tex={T`\dfrac{3}{6}\cdot\dfrac{2}{5} = \dfrac{1}{5}`} />
      <Chip x={1030} y={185} start={s(1, 0.75)} end={L6} color={OK} size={48}>✓ 2 ahead</Chip>
      <Edge x1={320} y1={450} x2={420} y2={450} start={s(2, 0.05)} />
      <Node x={420} y={450} start={s(2, 0.2)} l1={BB} tex={T`\dfrac{3}{6}\cdot\dfrac{2}{5} = \dfrac{1}{5}`} />
      <Eq x={1030} y={350} start={s(2, 0.55)} end={L6} tex={T`-2 + 3 = 1`} size={56} />
      <Chip x={1030} y={425} start={s(2, 0.8)} end={L6} color={MET} soft size={44}>never 2 ahead</Chip>
      <Edge x1={320} y1={450} x2={420} y2={690} start={s(3, 0.05)} />
      <Node x={420} y={690} w={650} start={s(3, 0.15)} l1="one of each" tex={T`1 - \dfrac{1}{5} - \dfrac{1}{5} = \dfrac{3}{5}`} />
      <Label x={1030} y={535} start={s(3, 0.65)} size={44} color={C.ink}>lead 0, left: 2 R, 2 B</Label>
      <Edge x1={1070} y1={690} x2={1130} y2={690} start={s(4, 0.05)} />
      <Node x={1130} y={690} w={740} h={170} start={s(4, 0.2)} l1={RR} tex={T`\dfrac{2}{4}\cdot\dfrac{1}{3} = \dfrac{1}{6}`} color={OK} />
      <EqSplit x={1030} y={130} size={60} parts={[[T`\dfrac{3}{5}\cdot\dfrac{1}{6} = \dfrac{1}{10}`, s(5, 0.1)]]} />
      <EqSplit x={1030} y={330} size={56} parts={[[T`\dfrac{1}{10} + \dfrac{1}{5} = \dfrac{1}{10} + \dfrac{2}{10}`, s(5, 0.35)], [T`= \dfrac{3}{10}`, s(5, 0.8)]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 3 ----------
const Flip: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const O = 'RBRRBB', NW = 'RBRRRR';
  const hs = [s(0, 0.08), s(0, 0.28), s(0, 0.48), s(0, 0.68), 0, 0];
  const oldSt = [0, 0, 0, 0, s(1, 0.12), s(1, 0.3)];
  const ghost = [0, 0, 0, 0, s(2, 0.3), s(2, 0.3)];
  const newSt = [0, 0, 0, 0, s(2, 0.45), s(2, 0.62)];
  const fl4 = s(2, 0.12), fl5 = s(2, 0.3);
  const tSwap = INF;
  return (
    <>
      <Win from={-5} to={tSwap}>
        <Graph g={G6} start={-40} hi34={s(2, 0.4)} cuts={[{ k: 4, at: s(0, 0.78) }]}
          dots={[{ k: 4, l: 2, at: s(0, 0.8), color: OK, r: 22 }, { k: 6, l: 4, at: s(3, 0.3), color: OK, r: 26 }]} />
        <Steps g={G6} seq={O} starts={hs} to={4} />
        <Steps g={G6} seq={O} starts={oldSt} from={4} to={6} end={s(2, 0.32)} />
        <Steps g={G6} seq={O} starts={ghost} from={4} to={6} color={MET} dash op={0.7} />
        <Steps g={G6} seq={NW} starts={newSt} from={4} to={6} color={OK} w={12} />
        <Row g={G6} seq={O} starts={[hs[0], hs[1], hs[2], hs[3], s(1, 0.02), s(1, 0.05)]} flips={{ 4: fl4, 5: fl5 }} rings={{ 4: [AMB, s(1, 0.1)], 5: [AMB, s(1, 0.1)] }} />
      </Win>
      <Chip x={1000} y={150} start={s(0, 0.8)} end={tSwap} color={OK} soft size={50}>first time 2 ahead</Chip>
      <Label x={1000} end={tSwap} y={270} start={s(1, 0.05)} size={52}>3 R + 3 B, even</Label>
      <Label x={1000} end={tSwap} y={350} start={s(1, 0.45)} size={52}>drawn: 3 R, 1 B (+2)</Label>
      <Label x={1000} end={tSwap} y={430} start={s(1, 0.75)} size={52}>left: 0 R, 2 B (−2)</Label>
      <Eq x={1000} y={540} start={s(3, 0.15)} end={tSwap} tex={T`2 + 2 = 4`} size={72} />
      <Label x={1000} y={660} start={s(3, 0.5)} end={tSwap} size={60} color={OK} weight={900}>5 R + 1 B</Label>
    </>
  );
};

const PAIRS: [string, string][] = [['BRRRBB', 'BRRRRR'], ['RBRRBB', 'RBRRRR'], ['RRRBBB', 'RRBRRR'], ['RRBRBB', 'RRRBRR'], ['RRBBRB', 'RRRRBR'], ['RRBBBR', 'RRRRRB']];
const Back: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L3 = s(2), L4 = s(3), L5 = s(4);
  const A = 'RRRRBR', B = 'RRBBRB';
  const ast = stag(s(0, 0.2), 14, 6);
  const t0 = L3 + 10;
  const flips: Record<number, number> = {};
  for (let k = 2; k < 6; k++) flips[k] = t0 + 12 * (k - 2);
  const rowAt = (i: number) => s(3, 0.05 + 0.13 * i);
  return (
    <>
      <Graph g={G6} start={-40} hi34={-40} dots={[{ k: 2, l: 2, at: s(1, 0.4), color: OK, r: 22 }]} />
      <Steps g={G6} seq={A} starts={ast} end={L3 + 70} />
      <Steps g={G6} seq={A} starts={stag(t0, 0, 6)} from={2} color={MET} dash op={0.7} />
      <Steps g={G6} seq={B} starts={[0, 0, t0 + 20, t0 + 32, t0 + 44, t0 + 56]} from={2} color={OK} w={12} />
      <Row g={G6} seq={A} starts={ast} flips={flips} />
      <Token g={G6} seq={A} n={4} start={s(1, 0.12)} dur={s(1, 0.6) - s(1, 0.12)} color={VIO} />
      <Label x={1000} y={150} start={s(0, 0.25)} end={L4} size={56} color={OK} weight={900}>5 R + 1 B</Label>
      <Eq x={1000} y={260} start={s(1, 0.3)} end={L3} tex={T`0 \to 4`} size={64} />
      <Label x={1000} y={380} start={s(1, 0.5)} end={L3} size={52}>it must pass through 2</Label>
      <OrdLine x={1000} y={300} parts={[[A, s(2, 0.2)]]} size={56} end={L4} />
      <Label x={1020} y={385} start={s(2, 0.35)} end={L4} size={72} color={VIO}>⇄</Label>
      <OrdLine x={1000} y={490} parts={[[B, s(2, 0.45)]]} size={56} end={L4} />
      <Chip x={1000} y={620} start={s(2, 0.65)} end={L4} color={OK} size={52}>✓ good order</Chip>
      <Win from={L4} to={L5}>
        {PAIRS.map(([g1, p], i) => (
          <React.Fragment key={i}>
            <BigRow x={1020} y={160 + 82 * i} r={24} step={54} seq={g1} start={rowAt(i)} />
            <Label x={1370} y={132 + 82 * i} start={rowAt(i)} size={44} color={VIO}>⇄</Label>
            <BigRow x={1490} y={160 + 82 * i} r={24} step={54} seq={p} start={rowAt(i)} ring={{ [i]: AMB }} />
            <Label x={1830} y={134 + 82 * i} start={rowAt(i)} size={48} color={OK} weight={900}>{i + 1}</Label>
          </React.Fragment>
        ))}
      </Win>
      <EqSplit x={1000} y={650} size={56} parts={[[T`\dfrac{6}{20}`, s(3, 0.82)], [T`= \dfrac{3}{10}`, s(3, 0.88)]]} lastColor={OK} />
      <Card x={1020} y={230} w={780} h={260} start={L5 + 4} color={VIO} />
      <Label x={1410} y={280} center start={L5 + 8} size={64}>big bag?</Label>
      <Label x={1410} y={380} center start={L5 + 24} size={72} color={OK} weight={900}>flip the rest!</Label>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; tex: string; start: number; end?: number }> = ({ letter, tex, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 1040, top: 150, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: 80, fontWeight: 900, color: BAD }}>✕</span>
      <span style={{ fontSize: 60, fontWeight: 900, color: VIO }}>{letter}</span>
      <Tex tex={tex} size={64} color={C.ink} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const [L2, L3, L4, L5, L6, L7] = [s(1), s(2), s(3), s(4), s(5), s(6)];
  const A4 = ['RRRBBB', 'RRBRBB', 'RRBBRB', 'RRBBBR'];
  const B4 = ['BRRRBB', 'RBRRBB', 'RRBRBB', 'RRRBBB'];
  const cell = (i: number) => (i < 6 ? RC : i < 12 ? BC : '#c9cedb');
  const cellAt = (i: number) => s(6, i < 6 ? 0.12 : i < 12 ? 0.3 : 0.5);
  const bst = stag(L3 + 6, 14, 6);
  return (
    <>
      {/* A and B: the four R R orders */}
      <Card x={1000} y={130} w={880} h={520} start={0} end={L3} />
      <Head letter="A" tex={T`\dfrac{1}{5}`} start={4} end={L2} />
      <Head letter="B" tex={T`\dfrac{1}{4}`} start={L2 + 4} end={L3} />
      <EqSplit x={1040} y={340} size={72} parts={[[T`\dfrac{4}{20} = \dfrac{1}{5}`, s(0, 0.3)]]} end={L2} />
      <EqSplit x={1040} y={340} size={72} parts={[[T`\dfrac{5}{20} = \dfrac{1}{4}`, s(1, 0.3)]]} end={L3} />
      <Label x={1040} y={530} start={s(0, 0.55)} end={L2} size={52} color={C.muted}>only R R first</Label>
      <Label x={1040} y={530} start={s(1, 0.55)} end={L3} size={52} color={C.muted}>one order missed</Label>
      {A4.map((o, j) => <OrdLine key={j} x={140} y={200 + 85 * j} parts={[[o, s(0, 0.3 + 0.12 * j)]]} size={52} end={L3 - 4} ring={OK} ringAt={s(0, 0.3 + 0.12 * j)} />)}
      <Label x={140} y={545} start={s(1, 0.45)} end={L3 - 4} size={52} color={C.muted}>and one more: ?</Label>
      {/* B: a path that dips and still touches 2 */}
      <Win from={L3} to={L4}>
        <Graph g={G6} start={-40} dots={[{ k: 1, l: -1, at: bst[1], color: BC, r: 18 }, { k: 4, l: 2, at: bst[4], color: OK, r: 22 }]} />
        <Steps g={G6} seq="BRRRBB" starts={bst} />
        <Row g={G6} seq="BRRRBB" starts={bst} />
        <Label x={1040} y={300} start={s(2, 0.3)} size={52}>dips to −1, then touches 2</Label>
      </Win>
      {/* D: eight orders, two counted twice */}
      <Card x={1000} y={130} w={880} h={690} start={L4} end={L6} />
      <Head letter="D" tex={T`\dfrac{2}{5}`} start={L4 + 4} end={L6} />
      <EqSplit x={1040} y={330} size={60} parts={[[T`4 + 4 = 8`, s(3, 0.35)]]} end={L6} />
      <EqSplit x={1040} y={425} size={64} parts={[[T`\dfrac{8}{20} = \dfrac{2}{5}`, s(3, 0.8)]]} end={L6} />
      <EqSplit x={1040} y={600} size={64} parts={[[T`8 - 2 = 6`, s(4, 0.5)]]} lastColor={OK} end={L6} />
      <Label x={140} y={150} start={L4} end={L6 - 4} size={44} color={C.muted}>starts R R</Label>
      <Label x={560} y={150} start={s(3, 0.4)} end={L6 - 4} size={44} color={C.muted}>3 R in 4 draws</Label>
      {A4.map((o, j) => <OrdLine key={`a${j}`} x={140} y={220 + 85 * j} parts={[[o, L4 + 4 + j * 4]]} size={48} end={L6 - 4} ring={BAD} ringAt={j === 1 || j === 0 ? s(4, 0.1) : INF} />)}
      {B4.map((o, j) => <OrdLine key={`b${j}`} x={560} y={220 + 85 * j} parts={[[o.slice(0, 4), s(3, 0.4 + 0.1 * j)], [o.slice(4), s(3, 0.45 + 0.1 * j)]]} size={48} end={L6 - 4} ring={BAD} ringAt={j >= 2 ? s(4, 0.1) : INF} />)}
      <Chip x={140} y={590} start={s(4, 0.15)} end={L6} color={BAD} soft size={48}>counted twice</Chip>
      {/* E: one color always gets 2 ahead? */}
      <Card x={1000} y={130} w={880} h={700} start={L6} />
      <Head letter="E" tex={T`\dfrac{1}{2}`} start={L6 + 4} />
      <Label x={1040} y={340} start={s(5, 0.15)} end={L7} size={56} w={700}>one color always gets 2 ahead?</Label>
      <Label x={1790} y={330} start={s(5, 0.4)} end={L7} size={90} color={BAD}>✕</Label>
      {Array.from({ length: 20 }, (_, i) => (
        <Label key={i} x={1040 + 40 * i} y={340} start={cellAt(i)} size={10} weight={400}>
          <div style={{ width: 36, height: 100, borderRadius: 8, background: cell(i) }} />
        </Label>
      ))}
      <Label x={1040} y={455} start={s(6, 0.14)} size={44} color={RC} weight={900}>6 red</Label>
      <Label x={1290} y={455} start={s(6, 0.32)} size={44} color={BC} weight={900}>6 blue</Label>
      <Label x={1560} y={455} start={s(6, 0.52)} size={44} color={MET} weight={900}>8 neither</Label>
      <EqSplit x={1040} y={540} size={60} parts={[[T`6 + 6 + 8 = 20`, s(6, 0.7)]]} />
      <BigRow x={1070} y={770} r={34} step={90} seq="RBRBRB" start={s(6, 0.85)} />
      <Label x={1040} y={670} start={s(6, 0.85)} size={44} color={C.muted}>an order where nobody gets 2 ahead</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Bag x={1130} y={190} w={560} h={340} />
      {Array.from({ length: 8 }, (_, i) => <Marble key={i} x={1220 + 110 * (i % 4)} y={300 + 120 * Math.floor(i / 4)} r={42} c={i < 4 ? 'R' : 'B'} start={-5} />)}
      <Chip x={1280} y={560} center start={s(0, 0.45)} color={RC} size={52}>4 R</Chip>
      <Chip x={1540} y={560} center start={s(0, 0.8)} color={BC} size={52}>4 B</Chip>
      <Row g={G8} seq="????????" starts={stag(s(0, 0.2), 4, 8)} />
      <Graph g={G8} start={s(1, 0)} />
      <Label x={1010} y={660} start={s(1, 0.3)} size={60}>red is <span style={{ color: VIO, fontSize: 84, fontWeight: 900 }}>THREE</span> ahead</Label>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L3 = s(2), L4 = s(3);
  const O = 'RRRBRBBB', NW = 'RRRRBRRR';
  const hs = [s(0, 0.1), s(0, 0.25), s(0, 0.4), s(0, 0.55), 0, 0, 0, 0];
  const oldSt = [0, 0, 0, s(0, 0.6), s(0, 0.66), s(0, 0.72), s(0, 0.78), s(0, 0.86)];
  const ghost = [0, 0, 0, s(1, 0.1), s(1, 0.1), s(1, 0.1), s(1, 0.1), s(1, 0.1)];
  const newSt = [0, 0, 0, s(1, 0.14), s(1, 0.26), s(1, 0.38), s(1, 0.5), s(1, 0.62)];
  const flips: Record<number, number> = {};
  for (let k = 3; k < 8; k++) flips[k] = s(1, 0.08 + 0.1 * (k - 3));
  const rs = [hs[0], hs[1], hs[2], s(0, 0.5), s(0, 0.6), s(0, 0.66), s(0, 0.72), s(0, 0.78)];
  const j = Math.max(0, Math.min(7, Math.floor(((useCurrentFrame()) - L3 - 6) / ((s(2, 0.85) - L3 - 6) / 8))));
  return (
    <>
      <Win from={-5} to={L3}>
        <Graph g={G8} start={-40} cuts={[{ k: 3, at: s(0, 0.6) }]} dots={[{ k: 3, l: 3, at: s(0, 0.62), color: OK, r: 20 }, { k: 8, l: 6, at: s(1, 0.7), color: OK, r: 24 }]} />
        <Steps g={G8} seq={O} starts={hs} to={3} dur={9} />
        <Steps g={G8} seq={O} starts={oldSt} from={3} to={8} end={s(1, 0.12)} dur={9} />
        <Steps g={G8} seq={O} starts={ghost} from={3} to={8} color={MET} dash op={0.7} />
        <Steps g={G8} seq={NW} starts={newSt} from={3} to={8} color={OK} w={12} dur={9} />
        <Row g={G8} seq={O} starts={rs} flips={flips} />
        <Label x={1010} y={190} start={s(0, 0.45)} size={52}>drawn: 3 R, 0 B</Label>
        <Label x={1010} y={280} start={s(0, 0.8)} size={52}>left: 1 R, 4 B</Label>
        <Eq x={1010} y={400} start={s(1, 0.45)} tex={T`3 + 3 = 6`} size={64} />
        <Label x={1010} y={520} start={s(1, 0.8)} size={60} color={OK} weight={900}>7 R + 1 B</Label>
      </Win>
      <Win from={L3} to={INF}>
        <BigRow x={1050} y={190} r={36} step={92} seq={'RRRRRRRR'.split('').map((c, i) => (i === j ? 'B' : c)).join('')} ring={{ [j]: AMB }} />
        <Label x={1010} y={250} start={L3 + 10} size={60} color={AMB} weight={900}>spot {j + 1}</Label>
        <Chip x={1010} y={340} start={s(2, 0.8)} color={OK} size={56}>8 good orders</Chip>
        <EqSplit x={1000} y={465} size={60} parts={[[T`\dfrac{8\cdot 7\cdot 6\cdot 5}{4\cdot 3\cdot 2\cdot 1}`, s(3, 0.05)], [T`= 70`, s(3, 0.85)]]} end={L4 + 9999} />
      </Win>
      <EqSplit x={1000} y={655} size={60} parts={[[T`\dfrac{8}{70}`, s(4, 0.1)], [T`= \dfrac{4}{35}`, s(4, 0.7)]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L2 = s(1), L3 = s(2);
  return (
    <>
      <Win from={-5} to={L3}><FlipFig g={G6} seq="RBRRBB" cut={4} t0={s(0, 0.45)} /></Win>
      <Label x={1000} y={170} start={s(0, 0.2)} size={56} w={860}>stop at the first moment…</Label>
      <Label x={1000} y={260} start={s(0, 0.6)} size={64} color={OK} weight={900}>…flip the rest</Label>
      <Label x={1000} y={380} start={L2} size={44} color={C.muted}>good order</Label>
      <BigRow x={1020} y={490} r={40} step={96} seq="RBRRBB" start={L2 + 6} end={L3} />
      <Label x={1230} y={560} start={L2 + 30} end={L3} size={80} color={VIO}>⇄</Label>
      <BigRow x={1020} y={700} r={40} step={96} seq="RBRRRR" start={L2 + 30} end={L3} ring={{ 4: OK, 5: OK }} />
      <Label x={1020} y={760} start={L2 + 60} end={L3} size={44} color={C.muted}>its partner: easier to count</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-count': Count,
  'sol1-total': Total,
  sol2: Sol2,
  'sol3-flip': Flip,
  'sol3-back': Back,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three drawn marbles and a "?", the bag with the three left. No lead graph, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Breaks', <span key="u" style={{ color: RC }}>Away?</span>]}>
    <svg width={640} height={620} viewBox="0 0 640 620">
      <rect x={50} y={100} width={540} height={270} rx={70} fill="#f6ecdc" stroke="#b88a52" strokeWidth={10} />
      <rect x={210} y={66} width={220} height={36} rx={18} fill="#b88a52" />
      {['R', 'B', 'B'].map((c, i) => (
        <g key={i}>
          <circle cx={170 + i * 150} cy={235} r={62} fill={c === 'R' ? RC : BC} />
          <text x={170 + i * 150} y={260} textAnchor="middle" fontSize={72} fontWeight={900} fill="#fff">{c}</text>
        </g>
      ))}
      {['R', 'B', 'R'].map((c, i) => (
        <g key={i}>
          <circle cx={90 + i * 150} cy={520} r={62} fill={c === 'R' ? RC : BC} />
          <text x={90 + i * 150} y={545} textAnchor="middle" fontSize={72} fontWeight={900} fill="#fff">{c}</text>
        </g>
      ))}
      <circle cx={540} cy={520} r={62} fill="#fff" stroke="#b7bdcc" strokeWidth={7} strokeDasharray="14 10" />
      <text x={540} y={548} textAnchor="middle" fontSize={84} fontWeight={900} fill="#9aa3b5">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
