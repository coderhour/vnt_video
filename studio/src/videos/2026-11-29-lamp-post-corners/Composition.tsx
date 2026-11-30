import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';
import WORDS from './words.json';

export const SLUG = '2026-11-29-lamp-post-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red; // error red (trap cards)
const GREY = '#9aa3b2';
// the four paths (distinct from the error red): left, right, down, up
const PCOL = ['#e8590c', '#3b82f6', '#0cc281', '#f2b705'];
const PNAME = ['red', 'blue', 'green', 'gold'];
const col = (i: number) => PCOL[i];
/** a path colour word in KaTeX */
const cw = (i: number) => T`\textcolor{${PCOL[i]}}{\text{${PNAME[i]}}}`;
const sq2 = (i: number) => T`${cw(i)}^2`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const GQ = T`\textcolor{#8a91a0}{?^2}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((p, k): [string, number] => [p, fr + 4 * k]));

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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}: ${ws.map((w) => w[0]).join(' ')}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}: ${ws.map((x) => x[0]).join(' ')}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- generic building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (layout is reserved, so a later part may show first). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** Row of KaTeX that swaps to a second version at `swapAt` (no re-fade). */
const EqSwap: React.FC<{ x: number; y: number; start: number; swapAt: number; a: string; b: string; end?: number }> = ({ x, y, start, swapAt, a, b, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={f >= swapAt ? b : a} size={60} />
    </div>
  );
};

// ---------- the park figure ----------
type Cn = 'A' | 'B' | 'C' | 'D';
type Geo = { w: number; h: number; px: number; py: number }; // park size and post offset from A (y up), in park units
const BASE: Geo = { w: 900, h: 560, px: 240, py: 70 }; // drawn off-scale on purpose: P (540,750) in the brief
const VAR: Geo = { w: 900, h: 560, px: 300, py: 60 }; // P (600,760)
type LineCfg = { at: number; label?: string; labelAt?: number; dashed?: boolean; solidAt?: number; final?: string; pulse?: number; thick?: [number, number]; off?: number };
type GlowCfg = { c: Cn; from: number; to: number; color?: string };
type FillCfg = { pts: [number, number][]; from: number; to: number; dashed?: boolean; color?: string };
type PathCfg = { at: number[]; col: number[]; pulse?: number[][] };
type M = (x: number, y: number) => [number, number];
const VT = 'rgba(123, 97, 255, 0.18)';

const pulseVal = (f: number, t: number | undefined) => (t === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 26))));

const Park: React.FC<{
  geo: Geo; cx: number; cy: number; s: number; W?: number; H?: number; fs?: number; ls?: number; lw?: number;
  lines?: Partial<Record<Cn, LineCfg>>; paths?: PathCfg; glow?: GlowCfg[]; fills?: FillCfg[];
  letterColor?: Partial<Record<Cn, string>>; lineColor?: Partial<Record<Cn, string>>; postLabel?: boolean; hideLabels?: [number, number];
  children?: (m: M) => React.ReactNode;
}> = ({ geo, cx, cy, s, W = 1920, H = 1080, fs = 52, ls = 56, lw = 6, lines = {}, paths, glow = [], fills = [], letterColor = {}, lineColor = {}, postLabel = false, hideLabels, children }) => {
  const f = useCurrentFrame();
  const m: M = (x, y) => [cx + (x - geo.w / 2) * s, cy + (geo.h / 2 - y) * s];
  const P = m(geo.px, geo.py);
  const corner: Record<Cn, [number, number]> = { A: m(0, 0), B: m(geo.w, 0), C: m(geo.w, geo.h), D: m(0, geo.h) };
  const [tlx, tly] = m(0, geo.h);
  const feet: [number, number][] = [m(0, geo.py), m(geo.w, geo.py), m(geo.px, 0), m(geo.px, geo.h)];
  const U = Math.max(0.8, Math.min(1.1, s * 1.2));
  const lab = (c: Cn): React.CSSProperties => {
    const [x, y] = corner[c];
    const o = { A: [-ls * 1.05, 2], B: [14, 2], C: [14, -ls * 1.2], D: [-ls * 1.05, -ls * 1.2] }[c];
    return { position: 'absolute', left: x + o[0], top: y + o[1] };
  };
  const hide = hideLabels ? 1 - ease(f, hideLabels[0], 10) * ease(f, hideLabels[1], 1) : 1;
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={tlx} y={tly} width={geo.w * s} height={geo.h * s} rx={6} fill="#e3f4e8" stroke="#5aa874" strokeWidth={8} />
        {fills.map((fl, i) => {
          if (f < fl.from - 1 || f >= fl.to) return null;
          const o = ease(f, fl.from, 12) * (1 - ease(f, fl.to - 8, 8));
          const c0 = fl.color ?? VIO;
          return <polygon key={i} points={fl.pts.map((p) => m(p[0], p[1]).join(',')).join(' ')} fill={c0} fillOpacity={0.2 * o} stroke={c0} strokeOpacity={o} strokeWidth={4} strokeDasharray={fl.dashed ? '12 10' : undefined} />;
        })}
        {glow.map((g, i) => {
          if (f < g.from - 1 || f >= g.to) return null;
          const o = ease(f, g.from, 8) * (1 - ease(f, g.to - 8, 8)) * (0.75 + 0.25 * Math.sin(f / 3));
          const c0 = g.color ?? AMB;
          return <circle key={i} cx={corner[g.c][0]} cy={corner[g.c][1]} r={40} fill={c0} fillOpacity={0.22 * o} stroke={c0} strokeWidth={8} strokeOpacity={o} />;
        })}
        {(['A', 'B', 'C', 'D'] as Cn[]).map((c) => {
          const L = lines[c];
          if (!L || f < L.at) return null;
          const p = ease(f, L.at, 18);
          const [qx, qy] = corner[c];
          const solid = L.solidAt !== undefined && f >= L.solidAt;
          const th = L.thick && f >= L.thick[0] && f < L.thick[1] ? 1 : 0;
          const pv = pulseVal(f, L.pulse);
          const stroke = solid ? OK : lineColor[c] ?? (pv > 0.05 ? '#5b3fe0' : VIO);
          const wdt = (solid ? 10 : lw) + 8 * th + 8 * pv;
          const dashed = L.dashed && !solid;
          return (
            <line key={c} x1={P[0]} y1={P[1]} x2={dashed ? qx : P[0] + (qx - P[0]) * p} y2={dashed ? qy : P[1] + (qy - P[1]) * p}
              stroke={stroke} strokeWidth={wdt} strokeLinecap="round" strokeDasharray={dashed ? '18 14' : undefined} opacity={dashed ? p : 1} />
          );
        })}
        {paths && feet.map((ft, i) => {
          if (f < paths.at[i]) return null;
          const p = ease(f, paths.at[i], 16);
          const colored = f >= paths.col[i];
          const pv = Math.max(0, ...((paths.pulse ?? [])[i] ?? []).map((t) => pulseVal(f, t)));
          const stroke = colored ? PCOL[i] : GREY;
          const dx = P[0] - ft[0], dy = P[1] - ft[1];
          const d = Math.hypot(dx, dy) || 1;
          const u: [number, number] = [dx / d, dy / d];
          const v: [number, number] = i < 2 ? [0, 1] : [1, 0];
          const mk = 24;
          return (
            <g key={i}>
              <line x1={P[0]} y1={P[1]} x2={P[0] + (ft[0] - P[0]) * p} y2={P[1] + (ft[1] - P[1]) * p} stroke={stroke} strokeWidth={9 + 9 * pv} strokeLinecap="round" />
              {p > 0.98 && (
                <polyline points={`${ft[0] + u[0] * mk},${ft[1] + u[1] * mk} ${ft[0] + (u[0] + v[0]) * mk},${ft[1] + (u[1] + v[1]) * mk} ${ft[0] + v[0] * mk},${ft[1] + v[1] * mk}`} fill="none" stroke={stroke} strokeWidth={5} />
              )}
            </g>
          );
        })}
        {children?.(m)}
        {(['A', 'B', 'C', 'D'] as Cn[]).map((c) => (
          <circle key={c} cx={corner[c][0]} cy={corner[c][1]} r={11} fill={C.ink} />
        ))}
        {/* the lamp post: base dot exactly at P, pole, lamp head */}
        <circle cx={P[0]} cy={P[1] - 62 * U} r={34 * U} fill="#ffd23f" fillOpacity={0.3} />
        <line x1={P[0]} y1={P[1]} x2={P[0]} y2={P[1] - 56 * U} stroke="#475569" strokeWidth={8 * U} strokeLinecap="round" />
        <circle cx={P[0]} cy={P[1] - 62 * U} r={16 * U} fill="#ffd23f" stroke="#b8860b" strokeWidth={4} />
        <circle cx={P[0]} cy={P[1]} r={9 * U} fill={C.ink} />
      </svg>
      {(['A', 'B', 'C', 'D'] as Cn[]).map((c) => (
        <div key={c} style={{ ...lab(c), fontSize: ls, fontWeight: 900, lineHeight: 1.1, color: letterColor[c] ?? C.ink }}>{c}</div>
      ))}
      {postLabel && <div style={{ position: 'absolute', left: P[0] + 14 * U, top: P[1] + 4, fontSize: ls * 0.9, fontWeight: 900, color: C.ink }}>P</div>}
      {(['A', 'B', 'C', 'D'] as Cn[]).map((c) => {
        const L = lines[c];
        if (!L || !L.label) return null;
        const la = L.labelAt ?? L.at + 8;
        if (f < la) return null;
        const q = corner[c];
        const dx = q[0] - P[0], dy = q[1] - P[1];
        const d = Math.hypot(dx, dy) || 1;
        let n: [number, number] = [-dy / d, dx / d];
        if (c === 'A' || c === 'B' ? n[1] > 0 : n[0] < 0) n = [-n[0], -n[1]];
        const off = L.off ?? 46;
        const mx = (P[0] + q[0]) / 2 + n[0] * off, my = (P[1] + q[1]) / 2 + n[1] * off;
        const fin = L.solidAt !== undefined && f >= L.solidAt && L.final;
        const text = fin ? L.final : L.label;
        return (
          <div key={c} style={{ position: 'absolute', left: mx, top: my, transform: `translate(-50%, -50%) scale(${fin ? pop(f, L.solidAt!) : 1})`, opacity: ease(f, la, 8) * hide, whiteSpace: 'nowrap',
            background: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: '0 14px', fontSize: fs, fontWeight: 900, lineHeight: 1.25, color: fin ? OK : C.ink }}>
            {text}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and the five value chips (no letters: A-E would collide with the corner names) ----------
const bold = (t: string) => <span style={{ fontWeight: 900 }}>{t}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number }> = ({ x = 980, y = 130, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A lamp post stands inside a {mk(m1, <>rectangular park {bold('ABCD')}</>)}, with the corners labeled {mk(m2, 'in order')} around the park. The post is {mk(m3, <>2 m from {bold('A')}</>)}, {mk(m4, <>6 m from {bold('B')}</>)} and {mk(m5, <>9 m from {bold('C')}</>)}. {mk(m6, <>How far is it from {bold('D')}</>)}, in meters?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number }> = ({ x = 60, y = 200, w, sz = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <span style={{ color: C.primary, fontWeight: 900 }}>Your turn! </span>A new post stands inside another rectangular park {bold('ABCD')} (corners in order). It is 1 m from {bold('A')}, 7 m from {bold('B')} and 4 m from {bold('D')}. How far is it from {bold('C')}, in meters?
    </div>
  );
};
const CHOICES = [5, 7, 11, 13, 17];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const lineAt = (c: Cn, extra: Partial<LineCfg> = {}): LineCfg => ({ at: -60, ...extra, ...(c === 'D' ? {} : {}) });
/** The three measured lines (+ dashed ? to D) fully drawn, no labels (colored-path scenes keep their numbers in the rows). */
const quiet = (dLabel = true, dExtra: Partial<LineCfg> = {}): Partial<Record<Cn, LineCfg>> => ({
  A: lineAt('A'), B: lineAt('B'), C: lineAt('C'),
  D: { at: -60, dashed: true, ...(dLabel ? { label: '?', labelAt: -50, off: 0 } : {}), ...dExtra },
});
const SC = { s: 0.75, cx: 470, cy: 420 };
const RX = 900; // right panel x
const NOPATHS = undefined;
void NOPATHS;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'three park corners');
  return (
    <Park geo={BASE} cx={960} cy={470} s={1} lines={{
      A: { at: t, label: '2' }, B: { at: t + 8, label: '6' }, C: { at: t + 16, label: '9' },
      D: { at: wf(scene, 0, 'how far'), dashed: true, label: '?' },
    }} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const [ta, tb, tc] = sq(scene, 2, 'two six nine', 'post');
  const pulses = [wf(scene, 3, 'five'), wf(scene, 3, 'seven'), wf(scene, 3, 'eleven'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'seventeen')];
  const td = wf(scene, 3, 'how far');
  return (
    <>
      <Park geo={BASE} cx={960 - 460 * k} cy={470 - 70 * k} s={1 - 0.3 * k} fs={52} lines={{
        A: { at: -60, label: '2', pulse: ta }, B: { at: -60, label: '6', pulse: tb }, C: { at: -60, label: '9', pulse: tc },
        D: { at: -60, dashed: true, label: '?', pulse: td },
      }} />
      <QCard w={900} m1={wf(scene, 1, 'rectangular park')} m2={wf(scene, 2, 'in order')} m3={ta} m4={tb} m5={tc} m6={td} />
      <ChoiceRow x={980} y={620} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = wf(scene, 0, 'go around');
  const g1 = wf(scene, 0, 'edge', 0, 10);
  const between = wf(scene, 0, 'between');
  const [tw, tl, te] = [wf(scene, 1, 'how wide'), wf(scene, 1, 'how long'), wf(scene, 1, 'exactly')];
  const tag = (x: number, y: number, start: number, txt: string) => (
    <Chip x={x} y={y} start={start} color="#6b7385" soft size={48}>{txt}</Chip>
  );
  return (
    <>
      <Park geo={BASE} cx={500} cy={400} s={0.7} lines={{ A: { at: -60, label: '2' }, B: { at: -60, label: '6' }, C: { at: -60, label: '9' }, D: { at: -60, dashed: true, label: '?' } }}
        glow={[{ c: 'A', from: between, to: between + 70 }, { c: 'C', from: between + 4, to: between + 74 }]}>
        {(m) => {
          const pts = [m(0, 0), m(900, 0), m(900, 560), m(0, 560)];
          const p = ease(f, g0, Math.max(10, g1 - g0));
          const total = 3;
          const seg = Math.min(2, Math.floor(p * total));
          const segP = p * total - seg;
          const cur: [number, number] = [pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * segP, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * segP];
          const trail = [...pts.slice(0, seg + 1), cur].map((q) => q.join(',')).join(' ');
          if (f < g0 || f > between + 40) return null;
          const o = 1 - ease(f, between + 20, 20);
          return (
            <g opacity={o}>
              <polyline points={trail} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={cur[0]} cy={cur[1]} r={20} fill={AMB} stroke="#fff" strokeWidth={5} />
            </g>
          );
        }}
      </Park>
      <QCard w={900} />
      <ChoiceRow x={980} y={620} />
      {tag(100, 678, tw, 'width ?')}
      {tag(420, 678, tl, 'length ?')}
      {tag(100, 752, te, "post's exact spot ?")}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1100} />
    <ChoiceRow x={60} y={600} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

// ---------- solution 1: four paths ----------
const feetOf = (g: Geo): [number, number][] => [[0, g.py], [g.w, g.py], [g.px, 0], [g.px, g.h]];
void feetOf;

const SolPaths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BASE;
  const t0 = wf(scene, 0, 'walk'), t1 = wf(scene, 0, 'four');
  const pathAt = [0, 1, 2, 3].map((i) => t0 + Math.round(((t1 - t0 - 20) * i) / 3));
  const colAt = sq(scene, 1, 'red blue green gold');
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const tri = (pts: [number, number][], from: number, to: number, dashed = false): FillCfg => ({ pts, from, to, dashed });
  const P: [number, number] = [g.px, g.py];
  const row = (y: number, parts: Part[]) => <EqSplit x={RX} y={y} parts={parts} />;
  const slide = (m: M, from: [number, number], dx: number, up: boolean, start: number, end: number, ci: number) => {
    const p = ease(f, start, 26);
    if (f < start || f >= end) return null;
    const a = m(from[0] + dx * p, from[1]);
    const b = m(from[0] + dx * p, up ? g.h : 0);
    return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={PCOL[ci]} strokeWidth={9} strokeLinecap="round" strokeDasharray="4 14" opacity={0.85 * (1 - ease(f, end - 8, 8))} />;
  };
  return (
    <>
      <Park geo={g} {...SC} lines={{ ...quiet(true), A: lineAt('A', { thick: [L4, L5] }), B: lineAt('B', { thick: [L5, L6] }), C: lineAt('C', { thick: [L6, L7] }), D: { at: -60, dashed: true, label: '?', labelAt: -50, off: 0, thick: [L7, INF] } }}
        paths={{ at: pathAt, col: colAt }}
        glow={[{ c: 'A', from: L3, to: L5 }]}
        fills={[
          tri([P, [0, g.py], [0, 0]], L3, L5),
          tri([P, [g.w, g.py], [g.w, 0]], L5, L6),
          tri([P, [g.w, g.py], [g.w, g.h]], L6, L7),
          tri([P, [0, g.py], [0, g.h]], L7, INF, true),
        ]}>
        {(m) => (
          <>
            {slide(m, [g.px, g.py], -g.px, false, wf(scene, 2, 'by green'), L5, 2)}
            {slide(m, [g.px, g.py], g.w - g.px, false, wf(scene, 4, 'green'), L6, 2)}
            {slide(m, [g.px, g.py], g.w - g.px, true, wf(scene, 5, 'gold'), L7, 3)}
            {slide(m, [g.px, g.py], -g.px, true, wf(scene, 6, 'red'), INF, 3)}
          </>
        )}
      </Park>
      <Chip x={RX} y={150} start={t1} color={VIO} soft size={52}>4 paths</Chip>
      {[0, 1, 2, 3].map((i) => (
        <Chip key={i} x={RX + (i % 2) * 480} y={250 + Math.floor(i / 2) * 84} start={colAt[i]} color={PCOL[i]} size={50}>{PNAME[i]}: {['left', 'right', 'down', 'up'][i]}</Chip>
      ))}
      {row(470, [[T`2^2`, wf(scene, 3, 'two squared')], [T`= 4`, wf(scene, 3, 'four', 0, 0)], [T`= ${sq2(0)} + ${sq2(2)}`, wf(scene, 3, 'red squared')]])}
      {row(560, [[T`6^2`, wf(scene, 4, 'six squared')], [T`= 36`, wf(scene, 4, 'thirty six')], [T`= ${sq2(1)} + ${sq2(2)}`, wf(scene, 4, 'blue squared')]])}
      {row(650, [[T`9^2`, wf(scene, 5, 'nine squared')], [T`= 81`, wf(scene, 5, 'eighty one')], [T`= ${sq2(1)} + ${sq2(3)}`, wf(scene, 5, 'blue squared')]])}
      {row(740, [[T`${GQ}`, L7 + 4], [T`= ${sq2(0)} + ${sq2(3)}`, wf(scene, 6, 'red and gold')]])}
    </>
  );
};

// ---------- solution 1: the balance ----------
const KEY: Geo[] = [BASE, { w: 640, h: 620, px: 420, py: 230 }, { w: 960, h: 420, px: 140, py: 250 }, { w: 760, h: 560, px: 560, py: 120 }, BASE];
const lerpGeo = (a: Geo, b: Geo, t: number): Geo => ({ w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t, px: a.px + (b.px - a.px) * t, py: a.py + (b.py - a.py) * t });
const sm = (t: number) => t * t * (3 - 2 * t);

const Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end6 = lineEnd(scene, 5);
  // the stretch (L7): BASE -> shape -> shape -> shape -> BASE, each leg eased
  const dur = scene.lines[6].frames - 30;
  const u = Math.min(1, Math.max(0, (f - L7 - 14) / dur)) * (KEY.length - 1);
  const i0 = Math.min(KEY.length - 2, Math.floor(u));
  const geo = lerpGeo(KEY[i0], KEY[i0 + 1], sm(Math.min(1, Math.max(0, (u - i0) * 1.35 - 0.0))));
  const sevenAt = wf(scene, 5, 'seven');
  const redW = wf(scene, 1, 'red squared'), grW = wf(scene, 1, 'green squared'), blW = wf(scene, 1, 'blue squared'), goW = wf(scene, 1, 'gold squared');
  const [b3, g3, r3, o3] = [wf(scene, 2, 'blue'), wf(scene, 2, 'green'), wf(scene, 2, 'red'), wf(scene, 2, 'gold')];
  const paths: PathCfg = { at: [-60, -60, -60, -60], col: [-60, -60, -60, -60], pulse: [[redW, r3], [blW, b3], [grW, g3], [goW, o3]] };
  const pairs = wf(scene, 6, 'pairs balance');
  return (
    <>
      <Park geo={geo} {...SC} lines={{ A: lineAt('A'), B: lineAt('B'), C: lineAt('C'), D: { at: -60, dashed: f < L7, label: '?', labelAt: -50, off: 0, solidAt: f < L7 ? sevenAt : undefined, final: '7 m' } }}
        lineColor={f >= L7 ? { A: VIO, C: VIO, B: AMB, D: AMB } : {}}
        paths={paths}
        hideLabels={[L7, 0]}
        letterColor={f >= pairs ? { A: VIO, C: VIO, B: AMB, D: AMB } : {}}
        glow={[{ c: 'A', from: wf(scene, 0, 'corners across'), to: L2, color: VIO }, { c: 'C', from: wf(scene, 0, 'corners across') + 4, to: L2, color: VIO },
          { c: 'B', from: wf(scene, 2, 'other pair'), to: L4 }, { c: 'D', from: wf(scene, 2, 'other pair') + 4, to: L4 }]} />
      <Eq x={RX} y={160} start={wf(scene, 0, 'four plus')} end={L7} tex={T`4 + 81 = 85`} />
      <EqSplit x={RX} y={250} end={L4} parts={[[T`= ${sq2(0)}`, redW], [T`+ ${sq2(2)}`, grW], [T`+ ${sq2(1)}`, blW], [T`+ ${sq2(3)}`, goW]]} />
      <Eq x={RX} y={350} start={wf(scene, 2, 'blue and green')} end={L4} tex={T`PB^2 + PD^2`} />
      <EqSplit x={RX} y={430} end={L4} parts={[[T`= (${sq2(1)} + ${sq2(2)})`, b3]]} />
      <EqSplit x={RX} y={510} end={L4} parts={[[T`+ (${sq2(0)} + ${sq2(3)})`, r3]]} />
      <EqSplit x={RX} y={270} end={L7} parts={[[T`36 + ${GQ} = 85`, wf(scene, 3, 'eighty five minus thirty six', 0, -20)]]} />
      <EqSplit x={RX} y={370} end={L7} parts={[[T`${GQ} = 85 - 36`, wf(scene, 3, 'eighty five minus thirty six')]]} />
      <EqSplit x={RX} y={470} end={L7} parts={[[T`${GQ} = 49`, wf(scene, 4, 'forty nine')]]} />
      <EqSplit x={RX} y={570} end={L7} parts={[[T`7 \times 7 = 49`, wf(scene, 4, 'seven times seven')]]} />
      <ChoiceRow x={RX} y={720} greenAt={sevenAt} />
      {/* L7: the pairs balance badge */}
      <Win from={wf(scene, 6, 'any rectangle')}>
        <div style={{ position: 'absolute', left: RX, top: 230, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `5px solid ${C.line}`, padding: '24px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900, marginBottom: 14 }}>The pairs balance</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 60, fontWeight: 900 }}>
            <span style={{ background: VT, color: VIO, border: `4px solid ${VIO}`, borderRadius: 999, padding: '0 28px' }}>A + C</span>
            <span>=</span>
            <span style={{ background: 'rgba(245,159,10,0.18)', color: '#b9770a', border: `4px solid ${AMB}`, borderRadius: 999, padding: '0 28px' }}>B + D</span>
          </div>
        </div>
      </Win>
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const g1 = wf(scene, 1, 'green'), r1 = wf(scene, 1, 'red'), b1 = wf(scene, 1, 'blue');
  const go4 = wf(scene, 3, 'gold');
  const paths: PathCfg = { at: [-60, -60, -60, -60], col: [-60, -60, -60, -60], pulse: [[r1], [b1], [g1], [go4]] };
  return (
    <>
      <Park geo={BASE} {...SC} lines={quiet(true)} paths={paths}
        glow={[{ c: 'A', from: wf(scene, 0, 'two bottom'), to: L2 }, { c: 'B', from: wf(scene, 0, 'two bottom') + 4, to: L2 },
          { c: 'C', from: wf(scene, 3, 'corners c'), to: L5 }, { c: 'D', from: wf(scene, 3, 'corners c') + 4, to: L5 }]} />
      <Win to={L3}>
        <EqSplit x={RX} y={160} parts={[[T`2^2 = 4 = ${sq2(0)} + ${sq2(2)}`, wf(scene, 0, 'two bottom')]]} />
        <EqSplit x={RX} y={250} parts={[[T`6^2 = 36 = ${sq2(1)} + ${sq2(2)}`, wf(scene, 0, 'two bottom', 0, 40)]]} />
      </Win>
      <Win to={L6}>
        <EqSplit x={RX} y={160} parts={[[T`36 - 4`, wf(scene, 2, 'thirty six')], [T`= 32`, wf(scene, 2, 'thirty two')], [T`= ${sq2(1)} - ${sq2(0)}`, wf(scene, 2, 'blue squared')]]} />
        <EqSwap x={RX} y={250} start={wf(scene, 2, 'green cancels', 0, -6)} swapAt={wf(scene, 2, 'green cancels', 0, 10)}
          a={T`(${sq2(1)} + ${sq2(2)})`} b={T`(${sq2(1)} + \cancel{${sq2(2)}})`} />
        <EqSwap x={RX} y={340} start={wf(scene, 2, 'green cancels', 0, -6)} swapAt={wf(scene, 2, 'green cancels', 0, 10)}
          a={T`- (${sq2(0)} + ${sq2(2)})`} b={T`- (${sq2(0)} + \cancel{${sq2(2)}})`} />
        <EqSplit x={RX} y={450} parts={[[T`PC^2 - PD^2 = ${sq2(1)} - ${sq2(0)}`, wf(scene, 3, 'their gap')]]} />
        <EqSplit x={RX} y={560} parts={[[T`81 - ${GQ}`, wf(scene, 4, 'eighty one')], [T`= 32`, wf(scene, 4, 'thirty two')]]} />
        <EqSplit x={RX} y={660} parts={[[T`${GQ} = 49`, wf(scene, 4, 'forty nine')], [T`\to \; 7`, wf(scene, 4, 'seven')]]} lastColor={OK} />
      </Win>
      <Win from={L6}>
        <div style={{ position: 'absolute', left: RX, top: 250, width: 940, boxSizing: 'border-box', background: C.card, border: `5px solid ${OK}`, borderRadius: 30, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: OK, marginBottom: 10 }}>When to use it</div>
          <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>2 quick subtractions, no need to track all 4 colors</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCARD = { w: 880, h: 340 };
const TPOS: [number, number][] = [[60, 130], [980, 130], [60, 485], [980, 485]];
const TrapCard: React.FC<{ pos: number; start: number; val: number; bright: [number, number][]; end: number; children: React.ReactNode; strike?: number }> = ({ pos, start, val, bright, end, children, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = TPOS[pos];
  const act = bright.some(([a, b]) => f >= a && f < b);
  const dim = act ? 1 : 0.38;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TCARD.w, height: TCARD.h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o * dim, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 28, top: 16, background: RED, color: '#fff', borderRadius: 999, padding: '0 30px', fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>{val}</div>
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: 14, top: 44, width: (val > 9 ? 120 : 80) * ease(f, strike, 12), height: 10, borderRadius: 5, background: '#222', transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
      {children}
    </div>
  );
};
const CRow: React.FC<{ y: number; parts: Part[]; end?: number; size?: number }> = ({ y, parts, end = INF, size = 58 }) => <EqSplit x={30} y={y} parts={parts} size={size} end={end} />;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L8 = L(7);
  const wide = (i: number, a: string, b?: string) => [wf(scene, i, a), b ? wf(scene, i, b) : L(i + 1)] as [number, number];
  void wide;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const act11: [number, number][] = [[L(0), L(2)]];
  const act5: [number, number][] = [[L(2), L(4)]];
  const act13: [number, number][] = [[L(4), L(5)], [L(6), L(7)]];
  const act17: [number, number][] = [[L(5), L(7)]];
  const act17b: [number, number][] = [[L(5), L(6)], [L(6), L(7)]];
  void act17;
  return (
    <>
      <TrapCard pos={0} start={L(0)} val={11} bright={act11} end={L8}>
        <CRow y={104} parts={[[T`4 +`, w(0, 'thirty six')], [T`81 +`, w(0, 'thirty six')], [rc('36'), w(0, 'thirty six')], [T`= 121`, w(1, 'one hundred twenty one')]]} />
        <CRow y={180} parts={[[T`11^2 = 121`, w(1, 'eleven squared')]]} />
        <Label x={30} y={262} start={w(1, 'one hundred twenty one', 0, 30)} size={48} color={RED}>should be − 36</Label>
        <div style={{ position: 'absolute', left: 272, top: 126, width: 70 * ease(f, w(1, 'eleven squared', 0, 30), 14), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-1deg)', transformOrigin: '0 50%', opacity: f >= L(2) - 10 ? 1 : 1 }} />
      </TrapCard>
      <TrapCard pos={1} start={L(2)} val={5} bright={act5} end={L8}>
        <CRow y={104} parts={[[T`2 +`, w(2, 'two')], [T`9 -`, w(2, 'nine')], [T`6 =`, w(2, 'six')], [T`5`, w(2, 'six', 0, 12)]]} />
        <CRow y={180} parts={[[T`5^2 +`, w(3, 'five squared')], [T`36 =`, w(3, 'thirty six')], [T`61`, w(3, 'sixty one')]]} />
        <Label x={30} y={262} start={w(2, 'plain lengths')} size={48} color={RED}>lengths, not squares</Label>
        <Label x={640} y={190} start={w(3, 'eighty five')} size={52} color={RED} weight={900}>≠ 85</Label>
      </TrapCard>
      <TrapCard pos={2} start={L(4)} val={13} bright={act13} end={L8} strike={w(6, 'both are')}>
        <CRow y={104} parts={[[T`6 +`, w(4, 'six')], [T`9 -`, w(4, 'nine')], [T`2 =`, w(4, 'two')], [T`13`, w(4, 'two', 0, 12)]]} />
        <CRow y={180} parts={[[T`13^2 =`, w(6, 'thirteen squared')], [rc('169'), w(6, 'sixty nine')], [T`> 85`, w(6, 'eighty five')]]} />
        <Label x={30} y={262} start={w(4, 'wrong pair')} size={48} color={RED}>lengths + wrong pair</Label>
      </TrapCard>
      <TrapCard pos={3} start={L(5)} val={17} bright={act17b} end={L8} strike={w(6, 'both are')}>
        <CRow y={104} parts={[[T`2 +`, w(5, 'two')], [T`6 +`, w(5, 'six')], [T`9 =`, w(5, 'nine')], [T`17`, w(5, 'nine', 0, 12)]]} />
        <CRow y={180} parts={[[T`17 > 13`, w(6, 'both are')]]} />
        <Label x={330} y={190} start={w(6, 'both are')} size={48} color={RED}>even bigger</Label>
        <Label x={30} y={262} start={w(5, 'just added')} size={48} color={RED}>just added</Label>
      </TrapCard>
      {/* L8 */}
      <Win from={L8 - 2}>
        <div style={{ position: 'absolute', left: 360, top: 200, width: 1200, height: 520, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ position: 'absolute', left: 40, top: 28, background: OK, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 80, fontWeight: 900 }}>7 ✓</div>
          <Label x={40} y={150} start={w(7, 'square first')} size={60} color={OK} weight={900}>Square first, then balance</Label>
        </div>
        <EqSplit x={420} y={440} size={84} parts={[[T`49 + 36 = 85`, w(7, 'forty nine')], [gc('✓'), w(7, 'exactly')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const [t1, t7, t4] = sq(scene, 1, 'single seven four');
  return (
    <Park geo={VAR} cx={960} cy={470} s={1} lines={{
      A: { at: t1, label: '1' }, B: { at: t7, label: '7' }, D: { at: t4, label: '4' },
      C: { at: wf(scene, 1, 'how far'), dashed: true, label: '?' },
    }} />
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={170} w={1180} />
    <Countdown scene={scene} seconds={5} x={1580} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const eight = wf(scene, 4, 'eight');
  void L2;
  return (
    <>
      <Park geo={VAR} {...SC} lines={{
        A: { at: -60, label: '1' }, B: { at: -60, label: '7' }, D: { at: -60, label: '4' },
        C: { at: -60, dashed: true, label: '?', labelAt: -50, solidAt: eight, final: '8 m' },
      }} glow={[{ c: 'A', from: wf(scene, 0, 'partner'), to: L2, color: VIO }, { c: 'C', from: wf(scene, 0, 'partner'), to: L2, color: VIO }]} />
      <EqSplit x={RX} y={170} parts={[[T`1^2 +`, wf(scene, 1, 'one squared')], [T`${GQ} =`, wf(scene, 1, 'square of')], [T`7^2 +`, wf(scene, 1, 'seven squared')], [T`4^2`, wf(scene, 1, 'four squared')]]} />
      <EqSplit x={RX} y={280} parts={[[T`49 +`, wf(scene, 2, 'forty nine')], [T`16 =`, wf(scene, 2, 'sixteen')], [T`65`, wf(scene, 2, 'sixty five')]]} />
      <EqSplit x={RX} y={390} parts={[[T`${GQ} = 65 -`, wf(scene, 2, 'take away')], [T`1`, wf(scene, 2, 'one', 0, 0, 0)], [T`= 64`, wf(scene, 2, 'sixty four')]]} />
      <EqSplit x={RX} y={500} parts={[[T`8 \times 8 = 64`, wf(scene, 3, 'eight times eight')]]} />
      {f >= eight && (
        <div style={{ position: 'absolute', left: RX + 40, top: 620, background: OK, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, eight)})`, transformOrigin: '0 50%', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>8 m from C</div>
      )}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const diag = (a: string, b: string) => ({ A: { at: -60, color: a }, C: { at: -60, color: a }, B: { at: -60, color: b }, D: { at: -60, color: b } });
  void diag;
  const t1 = wf(scene, 0, 'two opposite'), t2 = wf(scene, 1, 'other two');
  return (
    <>
      <Win to={L3 + 400}>
        <Park geo={BASE} cx={470} cy={440} s={0.75} postLabel
          lines={{ A: { at: -60 }, B: { at: t2 - 10 }, C: { at: -60 }, D: { at: t2 - 10 } }}
          lineColor={{ A: VIO, C: VIO, B: '#d98305', D: '#d98305' }}
          letterColor={{ A: VIO, C: VIO, B: '#b9770a', D: '#b9770a' }}
          glow={[{ c: 'A', from: t1, to: L2, color: VIO }, { c: 'C', from: t1, to: L2, color: VIO }, { c: 'B', from: t2, to: L3, color: AMB }, { c: 'D', from: t2, to: L3, color: AMB }]} />
        <EqSplit x={RX} y={250} parts={[[T`\textcolor{#7b61ff}{PA^2 + PC^2}`, wf(scene, 0, 'squared distances')], [T`=`, t2], [T`\textcolor{#d98305}{PB^2 + PD^2}`, wf(scene, 1, 'same total')]]} size={64} />
        <Label x={RX} y={370} start={t2} size={56} color={C.ink}>opposite corners balance</Label>
        <Label x={RX} y={500} start={wf(scene, 1, 'square first')} size={64} color={C.primary} weight={900}>Square first, then balance!</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-paths': SolPaths,
  'sol1-balance': Balance,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the park with 2, 6, 9 and a dashed "?" to D. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fourth', <span key="u" style={{ color: RED }}>Corner?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Park geo={BASE} cx={310} cy={290} s={0.6} W={660} H={560} fs={60} ls={62} lw={9}
        lines={{ A: { at: -60, label: '2' }, B: { at: -60, label: '6' }, C: { at: -60, label: '9' }, D: { at: -60, dashed: true, label: '?' } }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
