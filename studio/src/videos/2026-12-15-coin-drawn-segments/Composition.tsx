import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-coin-drawn-segments';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const DASH = '#cfcfcf';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, fr]) => w.split(/[^a-z0-9']+/).filter(Boolean).map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A fraction with its own reveal frames for numerator and denominator (centred on cx). */
const Frac: React.FC<{ cx: number; y: number; n: string; d: string; ns: number; ds: number; size?: number; color?: string; end?: number }> = ({ cx, y, n, d, ns, ds, size = 110, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < ns || f >= end) return null;
  const bw = Math.max(n.length, d.length) * size * 0.6 + 40;
  return (
    <div style={{ position: 'absolute', left: cx - bw / 2, top: y, width: bw, textAlign: 'center', color, fontSize: size, fontWeight: 900, lineHeight: 1.05, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ opacity: ease(f, ns, 8), transform: `translateY(${(1 - ease(f, ns, 10)) * 12}px)` }}>{n}</div>
      <div style={{ height: size * 0.07, background: color, borderRadius: 6, margin: `${size * 0.06}px 0`, width: `${ease(f, ns, 10) * 100}%`, marginLeft: 'auto', marginRight: 'auto' }} />
      <div style={{ opacity: ease(f, ds, 8), transform: `translateY(${(1 - ease(f, ds, 10)) * 12}px)`, minHeight: size * 1.05 }}>{ds <= f ? d : ''}</div>
    </div>
  );
};

/** Italic violet point letter. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the four dots ----------
// Local frame 560 x 470: A top, B bottom-left, C bottom-right, D inside triangle ABC (not at the centre).
const P: [number, number][] = [[260, 0], [0, 470], [560, 430], [310, 290]];
const EDGES: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const LET = ['A', 'B', 'C', 'D'];
const eid = (a: number, b: number) => EDGES.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a));
type ES = 'on' | 'off' | 'x' | 'free' | 'hot' | 'red' | 'ok';
const stOf = (on: number[], as: ES = 'on'): ES[] => EDGES.map((_, i) => (on.includes(i) ? as : 'off'));

const Fig: React.FC<{
  x: number; y: number; s: number; st?: ES[]; labels?: boolean | number; blob?: number[]; blobStart?: number; rings?: Record<number, string>;
  start?: number; end?: number; bold?: boolean; plain?: boolean; pulseA?: number;
}> = ({ x, y, s, st = EDGES.map(() => 'off' as ES), labels = false, blob = [], blobStart = 0, rings = {}, start = 0, end = INF, bold = false, plain = false, pulseA = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u = 1 / s;
  const lw = (px: number) => Math.max(4, px * s) * u * (bold ? 1.35 : 1);
  const dotR = Math.max(8, 22 * s) * u * (bold ? 1.2 : 1);
  const blobR = Math.max(70, 26 * u);
  const blobO = ease(f, blobStart, 18);
  const labOff: [number, number, string][] = [[0, -40, 'middle'], [-34, 62, 'end'], [34, 62, 'start'], [38, -14, 'start']];
  const pulse = f >= pulseA && f < pulseA + 40 ? 1 + 0.5 * Math.sin(((f - pulseA) / 40) * Math.PI) : 0;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: (start <= 0 ? 1 : ease(f, start, 8)) * (1 - ease(f, end - 7, 7)) }} width={560 * s} height={470 * s} viewBox="0 0 560 470">
      {blob.length > 0 && (
        <g opacity={0.16 * blobO} stroke={VIO} fill={VIO} strokeLinecap="round">
          {blob.map((d) => <circle key={d} cx={P[d][0]} cy={P[d][1]} r={blobR * (0.6 + 0.4 * blobO)} stroke="none" />)}
          {blob.flatMap((a) => blob.filter((b) => b > a).map((b) => (
            <line key={`${a}${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} strokeWidth={blobR * 2 * (0.6 + 0.4 * blobO)} />
          )))}
        </g>
      )}
      {EDGES.map(([a, b], i) => {
        const [x1, y1] = P[a], [x2, y2] = P[b];
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const k = st[i];
        const solid = k === 'on' || k === 'hot' || k === 'red' || k === 'ok';
        const col = k === 'hot' ? AMB : k === 'red' ? RED : k === 'ok' ? OK : INK;
        const cx = Math.max(14, 17 * s) * u;
        return (
          <g key={i}>
            {!solid && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={bold ? '#aab0c0' : DASH} strokeWidth={Math.max(3, 3 * s) * u * (bold ? 1.8 : 1)} strokeDasharray={`${12 * u * Math.max(0.5, s)} ${12 * u * Math.max(0.5, s)}`} />}
            {solid && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={lw(8)} strokeLinecap="round" />}
            {k === 'free' && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={lw(8)} strokeLinecap="round" opacity={0.65 * (0.5 + 0.5 * Math.sin(f / 9 + i * 1.7))} />}
            {k === 'x' && (
              <g stroke={RED} strokeWidth={Math.max(4, 7 * s) * u} strokeLinecap="round">
                <line x1={mx - cx} y1={my - cx} x2={mx + cx} y2={my + cx} />
                <line x1={mx - cx} y1={my + cx} x2={mx + cx} y2={my - cx} />
              </g>
            )}
          </g>
        );
      })}
      {P.map(([px, py], d) => (
        <g key={d}>
          {rings[d] && <circle cx={px} cy={py} r={dotR + 14 * u * Math.max(0.5, s * 1.4)} fill="none" stroke={rings[d]} strokeWidth={Math.max(4, 6 * s) * u} />}
          {d === 0 && pulse > 0 && <circle cx={px} cy={py} r={dotR * (1 + pulse)} fill="none" stroke={VIO} strokeWidth={5 * u * Math.max(0.5, s)} opacity={0.7} />}
          <circle cx={px} cy={py} r={dotR} fill={d === 0 && !plain ? VIO : INK} />
        </g>
      ))}
      {labels && P.map(([px, py], d) => {
        if (typeof labels === 'number' && f < labels + d * 14) return null;
        const [ox, oy, an] = labOff[d];
        return <text key={d} x={px + ox * u * s} y={py + oy * u * s} textAnchor={an as 'middle'} fontSize={56 * u} fontWeight={900} fontStyle="italic" fill={VIO}>{LET[d]}</text>;
      })}
    </svg>
  );
};

/** A coin disc. face: '' (gold, spinning), 'H' (green) or 'T' (grey). */
const Coin: React.FC<{ x: number; y: number; r: number; face: string; spin?: number }> = ({ x, y, r, face, spin = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scaleX(${Math.max(0.08, Math.abs(spin))})`,
    background: face === 'H' ? OK : face === 'T' ? '#8a91a0' : '#f5c542', border: `${r / 8}px solid ${face === '' ? '#d9a21b' : 'rgba(255,255,255,0.6)'}`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
    {face}
  </div>
);

/** Tiny triangle icon on three dots (a triangle's connected drawings): edges listed by index 0..2 = ab, ac, bc. */
const TriIcon: React.FC<{ x: number; y: number; on: number[]; start: number }> = ({ x, y, on, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pts = [[55, 8], [8, 92], [102, 92]];
  const ed = [[0, 1], [0, 2], [1, 2]];
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})`, transformOrigin: '55px 50px' }} width={110} height={100} viewBox="0 0 110 100">
      {ed.map(([a, b], i) => (on.includes(i)
        ? <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={OK} strokeWidth={9} strokeLinecap="round" />
        : <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={DASH} strokeWidth={4} strokeDasharray="8 8" />))}
      {pts.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={10} fill={i === 0 ? VIO : INK} />)}
    </svg>
  );
};

// ---------- bins: drawings sorted by how many segments they have ----------
const BIN_X0 = 100, BIN_W = 230, BIN_GAP = 20;
const BinStrip: React.FC<{ y: number; start?: number; end?: number; counts?: Record<number, [string, number]>; never?: Record<number, number>; glow?: [number[], number]; open?: [number, number]; red?: [number[], number]; label?: boolean }> = ({
  y, start = 0, end = INF, counts = {}, never = {}, glow, open, red, label = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, opacity: o }}>
      {label && <div style={{ position: 'absolute', left: BIN_X0, top: y - 66, fontSize: 48, fontWeight: 800, color: C.muted }}>number of segments drawn</div>}
      {[0, 1, 2, 3, 4, 5, 6].map((k) => {
        const g = glow && glow[0].includes(k) ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow[1]) / 40))) : 0;
        const op = open && open[0] === k && f >= open[1];
        const rd = red && red[0].includes(k) && f >= red[1] ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - red[1]) / 36))) : 0;
        const nv = never[k] !== undefined && f >= never[k];
        const cnt = counts[k] && f >= counts[k][1] ? counts[k] : null;
        return (
          <div key={k} style={{ position: 'absolute', left: BIN_X0 + k * (BIN_W + BIN_GAP), top: y, width: BIN_W, height: 112, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px',
            background: nv ? '#eceef3' : rd > 0.05 ? 'rgba(239,67,67,0.14)' : '#fff', border: `5px solid ${rd > 0.05 ? RED : op ? AMB : g > 0.05 ? GRN : C.line}`, boxShadow: g > 0.05 ? `0 0 ${24 * g}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.06)', transform: `scale(${1 + 0.06 * Math.max(g, rd)})` }}>
            <span style={{ fontSize: 60, fontWeight: 900, color: nv ? C.muted : VIO }}>{k}</span>
            {nv && <span style={{ fontSize: 48, fontWeight: 800, color: C.muted, textDecoration: 'line-through', textDecorationColor: RED }}>never</span>}
            {cnt && <span style={{ fontSize: 64, fontWeight: 900, color: OK, opacity: ease(f, cnt[1], 8) }}>{cnt[0]}</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five value chips (no letters: the points are A, B, C, D) ----------
const CH = [T`\dfrac14`, T`\dfrac38`, T`\dfrac12`, T`\dfrac{19}{32}`, T`\dfrac58`];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 130, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>Four points <V>A</V>, <V>B</V>, <V>C</V>, <V>D</V></>)} are marked. Each of the {mk(m2, '6 segments')} joining two of them is drawn with {mk(m3, <>probability <Tex tex={T`\dfrac12`} size={56} />, independently</>)}. What is the probability that you can {mk(m4, 'travel from any of the four points to any other')} along drawn segments?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; reds?: [number, number][]; start?: number; end?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, reds = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const rd = reds.some(([k, s]) => k === i && f >= s);
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : rd ? 'rgba(239,67,67,0.13)' : C.card, color: green ? '#fff' : rd ? RED : C.ink, border: `4px solid ${green ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 28px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Tex tex={c} size={size} color="inherit" />
            {green && <span style={{ fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- triples of segments (bin 3) ----------
const combos = (n: number, k: number): number[][] => {
  const out: number[][] = [];
  const rec = (st: number, cur: number[]) => {
    if (cur.length === k) { out.push(cur); return; }
    for (let i = st; i < n; i++) rec(i + 1, [...cur, i]);
  };
  rec(0, []);
  return out;
};
const TRI = combos(6, 3);
const TRIANGLES = [[0, 1, 3], [0, 2, 4], [1, 2, 5], [3, 4, 5]];
const isTri = (t: number[]) => TRIANGLES.some((x) => x.join() === t.join());
const leftOut = (t: number[]) => [0, 1, 2, 3].find((d) => !t.some((e) => EDGES[e].includes(d))) ?? 0;
const CONN3 = TRI.filter((t) => !isTri(t));

const Cell: React.FC<{ x: number; y: number; t: number[]; start: number; redAt?: number; ringAt?: number; greenAt?: number; end?: number }> = ({ x, y, t, start, redAt = INF, ringAt = INF, greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tri = isTri(t);
  const red = tri && f >= redAt;
  const green = !tri && f >= greenAt;
  const st = stOf(t, red ? 'red' : green ? 'ok' : 'on');
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 130, boxSizing: 'border-box', borderRadius: 20, background: red ? 'rgba(239,67,67,0.10)' : '#fff', border: `5px solid ${red ? RED : green ? OK : C.line}`, opacity: ease(f, start, 8) }} />
      <Fig x={x + 43} y={y + 8} s={0.24} st={st} rings={tri && f >= ringAt ? { [leftOut(t)]: RED } : {}} start={start} plain />
    </>
  );
};

// ---------- intro ----------
const HEADS = [true, false, false, false, true, false];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0, off = 0) => wf(scene, 0, p, sk, off);
  const t0 = 38, step = 14;
  const s = 1.15, fx = 640, fy = 230;
  const st = EDGES.map((_, i) => (HEADS[i] && f >= t0 + step * i + 12 ? 'on' : 'off') as ES);
  const q = w('chance');
  return (
    <>
      <Fig x={fx} y={fy} s={s} st={st} />
      {EDGES.map(([a, b], i) => {
        const sT = t0 + step * i;
        if (f < sT) return null;
        const done = f >= sT + 12;
        const mx = fx + ((P[a][0] + P[b][0]) / 2) * s, my = fy + ((P[a][1] + P[b][1]) / 2) * s;
        return (
          <div key={i} style={{ opacity: done && !HEADS[i] ? 0.6 : 1 }}>
            <Coin x={mx} y={my} r={38} face={done ? (HEADS[i] ? 'H' : 'T') : ''} spin={done ? 1 : Math.cos(((f - sT) / 12) * Math.PI * 3)} />
          </div>
        );
      })}
      <Chip x={100} y={150} start={w('alaric')} color={VIO} soft>
        <span style={{ display: 'inline-block', width: 44, height: 44, borderRadius: '50%', background: '#f5c542', border: '5px solid #d9a21b', boxSizing: 'border-box' }} />
        Alaric
      </Chip>
      {f >= q && <div style={{ position: 'absolute', left: 1390, top: 250, width: 200, textAlign: 'center', fontSize: 300, fontWeight: 900, color: VIO, lineHeight: 1, opacity: ease(f, q, 10), transform: `scale(${1 + 0.07 * Math.sin((f - q) / 6)})` }}>?</div>}
      <Chip x={1490} y={640} center start={w('four dots')} color={VIO} soft>4 dots</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const fl = w(2, 'six segments');
  const flash = f >= fl && f < fl + 18;
  const pulses = [w(4, 'one over four'), w(4, 'three over eight'), w(4, 'one over two'), w(4, 'nineteen over'), w(4, 'five over eight')];
  return (
    <>
      <Fig x={640 - 490 * k} y={230 + 20 * k} s={1.15 - 0.4 * k} labels={w(1, 'a')} st={EDGES.map(() => (flash ? 'hot' : 'off') as ES)} />
      <QCard x={700} y={130} w={1180} m1={w(1, 'four points')} m2={w(2, 'six segments')} m3={w(2, 'chance one over two')} m4={w(3, 'travel from')} />
      <ChoiceRow x={700} y={650} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const draw = w(0, 'draw');
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={450} />
      <Win from={0} to={L2}>
        <Fig x={150} y={640} s={0.42} st={stOf(f >= draw ? [0] : [])} start={w(0, 'alaric')} />
        <Coin x={600} y={690} r={36} face="H" spin={f >= w(0, 'heads') ? 1 : 0.01} />
        <Chip x={660} y={650} start={w(0, 'heads')} color={OK} soft>Heads → draw it</Chip>
        <Coin x={600} y={790} r={36} face="T" spin={f >= w(0, 'tails') ? 1 : 0.01} />
        <Chip x={660} y={750} start={w(0, 'tails')} color="#8a91a0" soft>Tails → leave it out</Chip>
      </Win>
      <Win from={L2} to={INF}>
        <Fig x={180} y={640} s={0.4} st={stOf([2, 4, 3])} start={L2 + 4} plain />
        <Chip x={430} y={700} start={w(1, 'connected')} color={OK}>connected</Chip>
        <Fig x={1000} y={640} s={0.4} st={stOf([0, 5])} start={w(1, 'connected')} plain />
        <Chip x={1260} y={700} start={w(1, 'every')} color={RED}>not connected</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} />
    <ChoiceRow x={60} y={600} />
    <Fig x={900} y={620} s={0.4} plain />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const g0 = w(0, 'sixty four');
  return (
    <>
      <Win from={0} to={L2}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = w(0, 'six segments') + i * 3, b = w(0, 'two ways each') + i * 5;
          return (
            <div key={i} style={{ position: 'absolute', left: 100 + i * 165, top: 190, width: 150, height: 120, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: VIO, opacity: ease(f, a, 8), transform: `scale(${pop(f, a)})` }}>
              {f >= b ? <span style={{ opacity: ease(f, b, 6) }}>2</span> : <span style={{ display: 'inline-block', width: 70, height: 6, borderRadius: 3, background: INK }} />}
            </div>
          );
        })}
        <EqSplit x={100} y={380} size={110} parts={[[T`2^6 =`, w(0, 'two to the sixth')], [T`64`, g0]]} lastColor={VIO} />
        <div style={{ position: 'absolute', left: 1250, top: 180, display: 'grid', gridTemplateColumns: 'repeat(8, 40px)', gap: 6 }}>
          {Array.from({ length: 64 }, (_, i) => (
            <div key={i} style={{ width: 40, height: 40, borderRadius: 8, background: VIO, opacity: 0.85 * ease(f, g0 + i * 0.5, 6) }} />
          ))}
        </div>
        <Label x={1434} y={560} start={w(0, 'drawings')} color={VIO}>64 drawings</Label>
      </Win>
      <Win from={L2} to={L3}>
        {[[0], [0, 1, 4], [1, 2], [0, 1, 2, 5], [0, 1, 2, 3, 4, 5]].map((t, k) => (
          <Cell key={k} t={t} x={200 + k * 300} y={330} start={w(1, 'sort') + 20 + k * 10} />
        ))}
      </Win>
      <BinStrip y={660} start={w(1, 'sort')} label never={{ 0: w(2, 'zero'), 1: w(2, 'one'), 2: w(2, 'two') }} />
      <Win from={L3} to={INF}>
        <Fig x={140} y={225} s={0.6} st={stOf([0, 4])} rings={f >= w(2, 'zero') ? { 2: RED } : {}} start={w(2, 'four dots')} plain />
        <Label x={320} y={515} start={w(2, 'zero')} color={RED}>one dot alone</Label>
        <EqSplit x={640} y={330} size={64} parts={[[W('4 dots'), w(2, 'four dots')], [W('need at least'), w(2, 'at least')], [W('3 segments'), w(2, 'three segments')]]} />
      </Win>
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const base = w(0, "that's");
  return (
    <>
      <BinStrip y={140} counts={{ 3: ['16', w(2, 'work')] }} open={[3, w(0, 'exactly')]} />
      <EqSplit x={60} y={285} size={88} parts={[[T`\binom{6}{3} =`, w(0, 'six choose')], [T`20`, w(0, 'twenty')]]} />
      {TRI.map((t, k) => (
        <Cell key={k} t={t} x={620 + (k % 5) * 240} y={285 + Math.floor(k / 5) * 140} start={base + k * 2} redAt={w(1, 'triangle')} ringAt={w(1, 'fourth dot')} greenAt={w(2, 'sixteen')} />
      ))}
      <Label x={60} y={470} center={false} start={w(1, 'triangle')} color={RED}>triangle + lone dot</Label>
      <Label x={60} y={700} center={false} start={w(2, 'four triangles')} color={RED}>4 triangles</Label>
      <EqSplit x={60} y={570} size={72} parts={[[T`20 - 4 =`, w(2, 'so')], [T`16`, w(2, 'sixteen')]]} lastColor={OK} />
    </>
  );
};

const More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const ex = (edges: number[], t0: number): ES[] => EDGES.map((_, i) => (edges.includes(i) && f >= t0 + edges.indexOf(i) * 6 ? 'x' : 'off') as ES);
  const lone = ex([2, 4, 5], w(1, 'three segments'));
  const pairs = EDGES.map((_, i) => ((i === 0 || i === 5) ? 'on' : [1, 2, 3, 4].includes(i) && f >= w(1, 'four segments') + (i - 1) * 6 ? 'x' : 'off') as ES);
  return (
    <>
      <BinStrip y={140} counts={{ 3: ['16', 0], 4: ['15', w(3, 'fifteen')], 5: ['6', w(3, 'six ways')], 6: ['1', w(3, 'one way')] }} glow={[[4, 5, 6], w(0, 'four or more')]} />
      <Win from={0} to={L2}>
        <Chip x={960} y={330} center start={w(0, 'which')} color={VIO} soft>split → which segments are missing?</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={480} y={290} start={w(1, 'lonely')}>one lonely dot</Label>
        <Fig x={312} y={370} s={0.6} st={lone} rings={f >= w(1, 'lonely') ? { 3: RED } : {}} start={L2 + 2} plain />
        <Chip x={480} y={690} center start={w(1, 'three', 0, 12)} color={RED}>3 missing</Chip>
        <Label x={1440} y={290} start={w(1, 'two pairs')}>two pairs</Label>
        <Fig x={1272} y={370} s={0.6} st={pairs} start={w(1, 'two pairs')} plain />
        <Chip x={1440} y={690} center start={w(1, 'four', 0, 12)} color={RED}>4 missing</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={960} y={400} center start={w(2, 'at most')} color={VIO} soft size={56}>at most 3 segments left</Chip>
        <Chip x={960} y={560} center start={w(2, 'so four')} color={OK} size={56}>4 or more segments → always connected</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={640} y={300} size={88} parts={[[T`\binom{6}{4} =`, w(3, 'four segments')], [T`15`, w(3, 'fifteen')]]} />
        <EqSplit x={640} y={440} size={88} parts={[[T`\binom{6}{5} =`, w(3, 'five segments')], [T`6`, w(3, 'six ways')]]} />
        <EqSplit x={640} y={580} size={88} parts={[[T`\binom{6}{6} =`, w(3, 'all six')], [T`1`, w(3, 'one way')]]} />
      </Win>
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 2);
  return (
    <>
      <BinStrip y={140} counts={{ 3: ['16', 0], 4: ['15', 0], 5: ['6', 0], 6: ['1', 0] }} />
      <EqSplit x={100} y={270} size={88} parts={[[T`16`, w(0, 'sixteen')], [T`+ 15`, w(0, 'fifteen')], [T`+ 6`, w(0, 'six')], [T`+ 1`, w(0, 'one')], [T`= 38`, w(0, 'thirty eight')]]} />
      <Frac cx={520} y={390} n="38" d="64" ns={w(0, 'out of')} ds={w(0, 'sixty four')} size={100} />
      <Chip x={660} y={410} start={w(1, 'top')} color={VIO} soft>÷ 2</Chip>
      <Chip x={660} y={550} start={w(1, 'bottom')} color={VIO} soft>÷ 2</Chip>
      <Label x={900} y={450} start={w(1, 'is')} size={100}>=</Label>
      <Frac cx={1180} y={360} n="19" d="32" ns={w(2, 'nineteen')} ds={w(2, 'thirty two')} size={140} color={OK} />
      <ChoiceRow x={60} y={690} greenAt={end} />
      <Confetti x={1500} y={420} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- Solution 2: follow the piece with A ----------
const CX = [60, 680, 1300];
const CY = 330;
const CaseCard: React.FC<{ i: number; start: number; end?: number; title: string; titleAt?: number; y?: number }> = ({ i, start, end = INF, title, titleAt = start, y = CY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: CX[i], top: y, width: 560, height: 520, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />
      <Label x={CX[i] + 30} y={y + 16} center={false} start={titleAt} end={end} color={VIO} weight={900}>{title}</Label>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const cy = (c0: number) => Math.min(2, Math.floor(Math.max(0, f - c0) / 14));
  const cardsEnd = w(6, 'fall apart');
  // card 1
  const x1 = w(2, 'its three');
  const st1: ES[] = EDGES.map((_, i) => (i <= 2 ? (f >= x1 + i * 6 ? 'x' : 'off') : f >= w(2, 'the other') ? 'free' : 'off'));
  // card 2 (partner cycles B, C, D)
  const c2 = w(3, 'three partners');
  const p2 = [1, 2, 3][cy(c2)];
  const [q2, r2] = [1, 2, 3].filter((d) => d !== p2);
  const outs2 = [eid(0, q2), eid(0, r2), eid(p2, q2), eid(p2, r2)];
  const o2 = w(3, 'four outside');
  const st2: ES[] = EDGES.map((_, i) => (f < c2 ? 'off' : i === eid(0, p2) ? 'on' : outs2.includes(i) ? (f >= o2 + outs2.indexOf(i) * 6 ? 'x' : 'off') : f >= w(3, 'the last') ? 'free' : 'off'));
  // card 3 (left-out dot cycles B, C, D)
  const c3 = w(4, 'three ways');
  const out3 = [3, 2, 1][cy(c3)];
  const keep3 = [0, 1, 2, 3].filter((d) => d !== out3);
  const x3 = w(4, 'its three');
  const edges3 = EDGES.map((_, i) => i).filter((i) => EDGES[i].includes(out3));
  const st3: ES[] = EDGES.map((_, i) => (edges3.includes(i) && f >= x3 + edges3.indexOf(i) * 6 ? 'x' : 'off'));
  const L6 = L(5);
  const fourOf = w(5, 'four of');
  const sample = [[0, 1, 2], [0, 1], [0, 2], [1, 2]];
  const ls = w(1, 'one');
  return (
    <>
      <EqSplit x={100} y={150} size={64} parts={[[<span key="a" style={{ fontSize: 64 }}>connected =</span>, w(0, 'count')], [<span key="b" style={{ fontSize: 64 }}>all</span>, w(0, 'drawings')], [<span key="c" style={{ fontSize: 64, color: RED }}>− fall apart</span>, w(0, 'fall')]]} end={cardsEnd} />
      {/* L2: the piece holding A */}
      <Fig x={792} y={290} s={0.6} labels st={stOf([2, 5])} blob={[0, 2, 3]} blobStart={w(1, 'every dot')} pulseA={w(1, 'holding')} start={w(1, 'piece')} end={ls - 6} />
      <CaseCard i={0} start={ls} end={cardsEnd} title="1 dot" />
      <CaseCard i={1} start={w(1, 'two')} end={cardsEnd} title="2 dots" />
      <CaseCard i={2} start={w(1, 'three', 0, 0, 1)} end={cardsEnd} title="3 dots" />
      {/* card 1 */}
      <Win from={L(2)} to={cardsEnd}>
        <Fig x={CX[0] + 140} y={430} s={0.5} st={st1} blob={[0]} blobStart={L(2)} start={L(2)} />
        <Label x={CX[0] + 280} y={790} start={w(2, 'free')} size={48} color={C.muted}>each free one: 2 ways</Label>
        <EqSplit x={CX[0] + 280} y={700} center size={64} parts={[[W('free:'), w(2, 'free')], [T`8`, w(2, 'eight')]]} lastColor={OK} />
      </Win>
      {/* card 2 */}
      <Win from={L(3)} to={cardsEnd}>
        <Fig x={CX[1] + 140} y={430} s={0.5} st={st2} blob={f >= c2 ? [0, p2] : [0]} blobStart={L(3)} start={L(3)} />
        <Chip x={CX[1] + 330} y={CY + 10} start={c2} color={VIO} soft>× 3</Chip>
        <Label x={CX[1] + 280} y={672} start={c2 + 20} color={VIO}>must be drawn</Label>
        <EqSplit x={CX[1] + 280} y={745} center size={64} parts={[[T`3 \times 2 =`, w(3, 'the last')], [T`6`, w(3, 'six')]]} lastColor={OK} />
      </Win>
      {/* card 3 */}
      <Win from={L(4)} to={L6}>
        <Fig x={CX[2] + 140} y={430} s={0.5} st={st3} blob={keep3} blobStart={L(4)} rings={{ [out3]: RED }} start={L(4)} />
        <Chip x={CX[2] + 330} y={CY + 10} start={c3} color={VIO} soft>× 3</Chip>
      </Win>
      <Win from={L6} to={cardsEnd}>
        {sample.map((on, k) => (
          <TriIcon key={k} x={CX[2] + 130 + (k % 2) * 170} y={420 + Math.floor(k / 2) * 125} on={on} start={fourOf + k * 8} />
        ))}
        <Label x={CX[2] + 280} y={672} start={fourOf} color={VIO}>4 of 8 connect</Label>
        <EqSplit x={CX[2] + 280} y={745} center size={60} parts={[[T`3 \times 4 =`, w(5, 'three times')], [T`12`, w(5, 'twelve')]]} lastColor={OK} />
      </Win>
      {/* L7 / L8 */}
      <Win from={cardsEnd} to={INF}>
        <EqSplit x={500} y={260} size={96} parts={[[T`8`, cardsEnd], [T`+ 6`, cardsEnd], [T`+ 12`, cardsEnd], [T`= 26`, cardsEnd]]} />
        <EqSplit x={500} y={420} size={96} parts={[[T`64 - 26 =`, w(6, 'sixty four')], [T`38`, w(6, 'thirty eight')]]} lastColor={OK} />
        <Chip x={1330} y={440} start={w(6, 'same answer')} color={OK}>same answer!</Chip>
        <Chip x={960} y={640} center start={w(7, 'more dots')} color={VIO} soft size={56}>more dots → use this way</Chip>
        <Label x={960} y={740} start={w(7, 'sorting')} color={C.muted}>sorting by segments gets messy</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const reds: [number, number][] = [[0, w(0, 'one over four')], [2, w(2, 'one over two')], [4, w(5, 'five over eight')], [1, w(7, 'three over eight')]];
  const D = [1, 2, 3];
  return (
    <>
      <ChoiceRow x={60} y={140} reds={reds} />
      <Win from={0} to={L(1)}>
        <Frac cx={190} y={370} n="1" d="4" ns={w(0, 'one over four')} ds={w(0, 'one over four', 2)} size={96} />
        <Label x={340} y={470} start={w(0, 'is')} size={96}>=</Label>
        <Frac cx={560} y={370} n="16" d="64" ns={w(0, 'sixteen')} ds={w(0, 'sixty four')} size={96} />
        {CONN3.map((t, k) => (
          <Fig key={k} x={1000 + (k % 4) * 215 + 45} y={340 + Math.floor(k / 4) * 122} s={0.22} st={stOf(t, 'ok')} start={w(0, 'three segment') + k * 3} plain />
        ))}
      </Win>
      <BinStrip y={420} start={L(1)} end={L(2)} counts={{ 3: ['16', 0], 4: ['15', 0], 5: ['6', 0], 6: ['1', 0] }} red={[[4, 5, 6], w(1, 'four or more')]} />
      <Chip x={960} y={600} center start={w(1, 'four or more')} end={L(2)} color={RED} size={56}>missed!</Chip>
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={100} y={350} size={88} parts={[[T`4 \times`, w(2, 'four dots')], [T`8 =`, w(2, 'eight')], [T`32`, w(3, 'thirty two')]]} lastColor={RED} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        {[0, 1, 2, 3].map((d) => (
          <Fig key={d} x={120 + d * 440} y={520} s={0.38} st={EDGES.map((e) => (e.includes(d) ? 'x' : 'off') as ES)} rings={{ [d]: RED }} start={w(2, 'four dots') + d * 6} plain />
        ))}
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={100} y={500} size={88} parts={[[T`64 -`, w(3, 'sixty four')], [T`32 =`, w(3, 'thirty two')], [T`32`, w(3, 'thirty two', 0, 0, 1)]]} />
        <Fig x={1050} y={380} s={0.5} st={stOf([0, 5])} start={w(3, 'two pairs')} plain />
        <Chip x={1190} y={680} center start={w(3, 'no lonely')} color={RED}>no lonely dot</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Fig x={700} y={380} s={0.6} st={stOf([5])} rings={{ 0: RED, 1: RED }} start={w(4, 'drawings')} plain />
        <Chip x={870} y={710} center start={w(4, 'thrown out')} color={RED}>thrown out twice</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Label x={850} y={340} start={w(5, 'each lonely')}>each dot is lonely with chance</Label>
        {D.map((d, k) => (
          <div key={d}>
            <Label x={500 + k * 350} y={410} start={w(5, ['b', 'c', 'd'][k])} size={64}><V>{LET[d]}</V></Label>
            <Frac cx={500 + k * 350} y={500} n="1" d="8" ns={w(5, 'one over eight') + k * 6} ds={w(5, 'over eight', 1) + k * 6} size={100} />
          </div>
        ))}
      </Win>
      <Win from={L(6)} to={L(7)}>
        <EqSplit x={60} y={370} size={84} parts={[[T`1 -`, w(6, 'one minus')], [T`\dfrac38`, w(6, 'three over eight')], [T`=`, w(6, 'is five')], [T`\dfrac58`, w(6, 'five over eight')]]} />
        <Fig x={1000} y={420} s={0.5} labels rings={{ 0: RED }} start={w(6, 'but that')} />
        <Chip x={1140} y={700} center start={w(6, 'forgets')} color={RED}>forgotten</Chip>
        <Fig x={1500} y={420} s={0.5} st={stOf([0, 5])} start={w(6, 'two pairs')} plain />
        <Chip x={1640} y={700} center start={w(6, 'split')} color={RED}>split too</Chip>
      </Win>
      <Win from={L(7)} to={INF}>
        <EqSplit x={100} y={350} size={80} parts={[[T`\dfrac38 =`, w(7, 'three over eight')], [T`\dfrac{24}{64}`, w(7, 'twenty four')]]} />
        <EqSplit x={100} y={560} size={80} parts={[[T`16 +`, w(7, 'sixteen plus')], [T`15 =`, w(7, 'fifteen')], [T`31`, w(7, 'thirty one')]]} lastColor={RED} />
        <Chip x={1000} y={570} start={w(7, 'thirty one', 0, 6)} color={RED}>31 &gt; 24</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarQ: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Same coin flips. What is the chance you can travel from <V>A</V> to <V>B</V>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0, off = 0) => wf(scene, 0, p, sk, off);
  const tq = w('travel');
  return (
    <>
      <Chip x={100} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig x={300} y={290} s={1} labels={w('same four')} rings={f >= tq ? { 0: VIO, 1: VIO } : {}} start={w('same four')} />
      {f >= tq && <div style={{ position: 'absolute', left: 430 - 55, top: 525 - 55, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: `5px solid ${VIO}`, color: VIO, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tq, 8), transform: `scale(${pop(f, tq)})` }}>?</div>}
      {f >= w("what's") && <VarQ x={1000} y={360} w={830} sz={56} />}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarQ x={60} y={250} w={1250} sz={56} />
    <Fig x={420} y={520} s={0.62} labels rings={{ 0: VIO, 1: VIO }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const cardsEnd = w(4, 'fail');
  const bOut = w(0, 'outside');
  const ringB = f >= bOut ? { 1: RED } : {};
  // card 1
  const x1 = w(1, 'by itself');
  const st1: ES[] = EDGES.map((_, i) => (i <= 2 ? (f >= x1 + i * 6 ? 'x' : 'off') : f >= w(1, 'eight') - 30 ? 'free' : 'off'));
  // card 2: two mini figures
  const outs = (p: number) => EDGES.map((e, i) => (i === eid(0, p) ? 'on' : e.filter((d) => d === 0 || d === p).length === 1 ? (f >= w(2, 'four segments') + i * 3 ? 'x' : 'off') : f >= w(2, 'one left') ? 'free' : 'off') as ES);
  // card 3
  const x3 = w(3, 'three segments');
  const st3: ES[] = EDGES.map((e, i) => (e.includes(1) ? (f >= x3 + [0, 3, 4].indexOf(i) * 6 ? 'x' : 'off') : f >= w(3, 'four ways') ? 'free' : 'off'));
  return (
    <>
      <Label x={960} y={150} start={w(0, 'trip')} end={cardsEnd} size={56}>The trip fails when B is outside A’s piece</Label>
      <CaseCard i={0} start={0} end={cardsEnd} title="A alone" />
      <CaseCard i={1} start={0} end={cardsEnd} title="A + C or D" />
      <CaseCard i={2} start={0} end={cardsEnd} title="A + C + D" />
      <Win from={0} to={cardsEnd}>
        <Fig x={CX[0] + 140} y={430} s={0.5} st={st1} blob={[0]} blobStart={6} rings={ringB} start={6} />
        <Label x={CX[0] + 280} y={672} start={bOut} color={RED}>B outside</Label>
        <EqSplit x={CX[0] + 280} y={745} center size={72} parts={[[T`8`, w(1, 'eight')]]} lastColor={OK} />
        <Fig x={CX[1] + 140} y={430} s={0.5} st={stOf([])} blob={[0, 2]} blobStart={6} rings={ringB} start={6} end={L(2)} />
        <Fig x={CX[1] + 30} y={450} s={0.34} st={outs(2)} blob={[0, 2]} blobStart={L(2)} rings={{ 1: RED }} start={w(2, 'with c')} />
        <Fig x={CX[1] + 330} y={450} s={0.34} st={outs(3)} blob={[0, 3]} blobStart={L(2)} rings={{ 1: RED }} start={w(2, 'with d')} />
        <Label x={CX[1] + 280} y={625} start={w(2, 'two pieces')} color={VIO}>must be drawn</Label>
        <EqSplit x={CX[1] + 280} y={680} center size={48} parts={[[W('4 cut'), w(2, 'four segments')], [W('· 1 free'), w(2, 'one left')]]} />
        <EqSplit x={CX[1] + 280} y={750} center size={60} parts={[[T`2 \times 2 =`, w(2, 'two each')], [T`4`, w(2, 'so four')]]} lastColor={OK} />
        <Fig x={CX[2] + 168} y={420} s={0.4} st={st3} blob={[0, 2, 3]} blobStart={6} rings={ringB} start={6} />
        {[[0, 1, 2], [0, 1], [0, 2], [1, 2]].map((on, k) => (
          <TriIcon key={k} x={CX[2] + 25 + k * 132} y={625} on={on} start={w(3, 'four ways') + k * 8} />
        ))}
        <EqSplit x={CX[2] + 280} y={745} center size={72} parts={[[T`4`, w(3, 'four ways')]]} lastColor={OK} />
      </Win>
      <Win from={cardsEnd} to={INF}>
        <EqSplit x={500} y={250} size={96} parts={[[T`8`, cardsEnd], [T`+ 4`, cardsEnd], [T`+ 4`, cardsEnd], [T`= 16`, cardsEnd]]} />
        <EqSplit x={500} y={400} size={96} parts={[[T`64 - 16 =`, w(4, 'that leaves')], [T`48`, w(4, 'forty eight')]]} />
        <Frac cx={700} y={540} n="48" d="64" ns={w(4, 'over')} ds={w(4, 'sixty four', 0, 0, 0)} size={100} />
        <Label x={960} y={600} start={w(5, 'three')} size={100}>=</Label>
        <Frac cx={1250} y={520} n="3" d="4" ns={w(5, 'three')} ds={w(5, 'four')} size={150} color={OK} />
        <Confetti x={1650} y={500} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Win from={0} to={L2}>
        <Fig x={330} y={290} s={0.7} labels st={stOf([2, 5])} blob={[0, 2, 3]} blobStart={w(0, 'piece')} start={4} />
        <Label x={880} y={330} center={false} start={w(0, 'fall apart')} size={72} weight={900} color={RED}>Falls apart?</Label>
        <Label x={880} y={450} center={false} start={w(0, 'sort')} size={60} weight={800} w={900}>Sort by the piece holding <V>A</V>.</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Look at a subway map with a few lines closed, and see where you can still ride. Happy exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-three': Three,
  'sol1-more': More,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): four dots, a coin, a drawing that is NOT joined (C alone). No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Still in', <span key="u" style={{ color: RED }}>One Piece?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig x={50} y={50} s={0.95} st={stOf([0, 2, 4])} bold plain />
      <Coin x={540} y={110} r={62} face="H" />
    </div>
  </ThumbFrame>
);

export type { Scene };
