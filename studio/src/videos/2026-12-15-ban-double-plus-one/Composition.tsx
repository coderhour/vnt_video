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

export const SLUG = '2026-12-15-ban-double-plus-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const LINE = '#cfd4e2';

// words.json: frame of each spoken word relative to its line; hyphenated numbers are split ("twenty-four" -> twenty, four).
type Words = Record<string, [string, number][]>;
const FLAT: Words = {};
for (const [k, v] of Object.entries(WORDS as unknown as Record<string, unknown>)) {
  if (!Array.isArray(v) || k.endsWith(':segs')) continue;
  const out: [string, number][] = [];
  for (const [w, fr] of v as [string, number][]) w.split('-').forEach((p, i) => out.push([p, fr + i * 8]));
  FLAT[k] = out;
}
const WS = (s: Scene, i: number) => FLAT[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}: ${ws.map((w) => w[0]).join(' ')}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number chips, arrows, count badges ----------
type Mk = [number, 'g' | 'x' | 'n'];
const stateAt = (marks: Mk[], f: number): ['g' | 'x' | 'n', number] => {
  let st: 'g' | 'x' | 'n' = 'n';
  let fr = 0;
  for (const [m, s] of marks) if (f >= m) { st = s; fr = m; }
  return [st, fr];
};

const NChip: React.FC<{ label: React.ReactNode; x: number; y: number; w?: number; h?: number; start?: number; end?: number; marks?: Mk[]; glow?: [number, number]; size?: number; soft?: string }> = ({
  label, x, y, w = 96, h = 84, start = 0, end = INF, marks = [], glow, size = 48, soft,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [st, fr] = stateAt(marks, f);
  const g = glow && f >= glow[0] && f < glow[1];
  const bg = st === 'g' ? OK : st === 'x' ? NEU : '#fff';
  const sq = w < 2 * h;
  const col = st === 'g' ? '#fff' : st === 'x' ? (sq ? C.ink : MET) : C.ink;
  const bd = g ? AMB : st === 'g' ? OK : soft ?? LINE;
  const sc = st !== 'n' ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - fr) / 14))) : 1;
  const xp = st === 'x' ? ease(f, fr, 10) : 0;
  const s = sq ? Math.round(h * 0.34) : Math.min(w, h) - 22;
  const xc = sq ? w - s / 2 - 8 : h / 2 + 4;
  const yc = sq ? s / 2 + 8 : h / 2;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: bg, color: col, border: `${g ? 8 : 5}px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1, pop(f, start)) * sc})`, opacity: ease(f, start, 6), boxShadow: g ? '0 0 22px rgba(245,159,10,0.6)' : '0 3px 10px rgba(30,40,80,0.10)' }}>
      {st === 'x' && sq ? <span style={{ opacity: 0.55, textDecoration: 'line-through', textDecorationColor: RED }}>{label}</span> : label}
      {st === 'x' && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -5, top: -5 }} opacity={0.85}>
          <g stroke={RED} strokeWidth={sq ? 6 : 7} strokeLinecap="round">
            <line x1={xc - s / 2} y1={yc - s / 2} x2={xc - s / 2 + s * xp} y2={yc - s / 2 + s * xp} />
            <line x1={xc + s / 2} y1={yc - s / 2} x2={xc + s / 2 - s * xp} y2={yc - s / 2 + s * xp} />
          </g>
        </svg>
      )}
    </div>
  );
};

/** A straight or bowed arrow that draws itself. */
const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; bow?: number; sw?: number; head?: boolean }> = ({
  x1, y1, x2, y2, start, end = INF, color = C.ink, bow = 0, sw = 8, head = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const cx = (x1 + x2) / 2;
  const cy = bow ? Math.min(y1, y2) - bow : (y1 + y2) / 2;
  const ang = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7), pointerEvents: 'none' }}>
      <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {head && p > 0.8 && <polygon points="0,0 -26,-14 -26,14" fill={color} transform={`translate(${x2} ${y2}) rotate(${ang})`} />}
    </svg>
  );
};

/** Round count badge (a count of numbers taken or crossed out). */
const Cnt: React.FC<{ x: number; y: number; v: string; start: number; end?: number; color?: string; d?: number }> = ({ x, y, v, start, end = INF, color = OK, d = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{v}</div>
  );
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; r?: number }> = ({ x, y, w, h, start, end = INF, color = AMB, r = 22 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: r, border: `7px solid ${color}`, background: 'rgba(245,159,10,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the number strip (visual A) ----------
const itemW = (l: string) => (l === '…' ? 64 : l === '⋯' ? 330 : Math.max(84, l.length * 30 + 40));
const stripLayout = (items: string[], cx: number, y: number, scale: number) => {
  const gap = 18;
  const total = items.reduce((a, l) => a + itemW(l), 0) + gap * (items.length - 1);
  let x = cx - (total * scale) / 2;
  const pos: Record<string, { x: number; y: number }> = {};
  const out = items.map((l) => {
    const w = itemW(l) * scale;
    const c = x + w / 2;
    x += w + gap * scale;
    pos[l] = { x: c, y };
    return { l, c, w: itemW(l) };
  });
  return { out, pos };
};
const Strip: React.FC<{ items: string[]; cx: number; y: number; scale?: number; start?: number; end?: number; marks?: Record<string, Mk[]> }> = ({ items, cx, y, scale = 1, start = 0, end = INF, marks = {} }) => {
  const { out } = stripLayout(items, cx, y, scale);
  return (
    <>
      {out.map(({ l, c, w }, i) =>
        l === '…' || l === '⋯' ? (
          <Label key={i} x={c} y={y - 30 * scale} start={start} end={end} size={Math.max(48, Math.round(56 * scale))} color={MET} weight={900}>{l === '…' ? '…' : '· · · · ·'}</Label>
        ) : (
          <NChip key={i} label={l} x={c} y={y} w={w * scale} h={84 * scale} size={48} start={start} end={end} marks={marks[l] ?? []} />
        ),
      )}
    </>
  );
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 40, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m3, 'largest number of elements')} in {mk(m1, <>a set <Tex tex="S" size={sz} /> of numbers from <Tex tex={T`\{1,2,\dots,100\}`} size={sz} /></>)} such that {mk(m2, <>whenever <Tex tex="k" size={sz} /> is in <Tex tex="S" size={sz} />, neither <Tex tex="2k" size={sz} /> nor <Tex tex="2k+1" size={sz} /></>)} is in <Tex tex="S" size={sz} />?
    </div>
  );
};
const CHOICES = [['A', '50'], ['B', '58'], ['C', '64'], ['D', '65'], ['E', '66']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{l}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the family tree (visual B) ----------
const rowOf = (k: number) => Math.floor(Math.log2(k));
const nodeX = (k: number) => {
  const r = rowOf(k);
  const n = 2 ** r;
  return 960 + (k - n - (n - 1) / 2) * [0, 440, 220, 110][r];
};
const BARS = [{ t: '16–31', w: 800 }, { t: '32–63', w: 1000 }, { t: '64–100', w: 1200 }];
const Tree: React.FC<{
  ys: number[]; bys: number[]; nodeAt: (k: number) => number; label?: (k: number, f: number) => string; barAt?: number; shadeRows?: number[]; shadeAt?: number;
  glow?: [number, number]; band?: number; lastBar?: [string, number]; marks?: Record<number, Mk[]>;
}> = ({ ys, bys, nodeAt, label = (k) => String(k), barAt = INF, shadeRows = [], shadeAt = INF, glow, band = INF, lastBar, marks = {} }) => {
  const f = useCurrentFrame();
  const ks = Array.from({ length: 15 }, (_, i) => i + 1);
  const ny = (k: number) => ys[rowOf(k)];
  const shaded = (r: number) => shadeRows.includes(r) && f >= shadeAt;
  const bx = (i: number) => 960 - BARS[i].w / 2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {ks.filter((k) => k > 1).map((k) => (
          <line key={k} x1={nodeX(k >> 1)} y1={ny(k >> 1) + 36} x2={nodeX(k)} y2={ny(k) - 36} stroke={LINE} strokeWidth={6} opacity={ease(f, nodeAt(k), 10)} />
        ))}
        {glow && f >= glow[0] && f < glow[1] && <line x1={nodeX(7)} y1={ny(7) + 36} x2={nodeX(14)} y2={ny(14) - 36} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={ease(f, glow[0], 8)} />}
        {f >= barAt && (
          <g opacity={ease(f, barAt, 12)} stroke={LINE} strokeWidth={4}>
            {ks.filter((k) => k >= 8).map((k) => <line key={k} x1={nodeX(k)} y1={ys[3] + 36} x2={nodeX(k)} y2={bys[0] - 28} />)}
            {[700, 960, 1220].map((x) => <line key={`a${x}`} x1={x} y1={bys[0] + 28} x2={x} y2={bys[1] - 28} />)}
            {[700, 960, 1220].map((x) => <line key={`b${x}`} x1={x} y1={bys[1] + 28} x2={x} y2={bys[2] - 28} />)}
          </g>
        )}
      </svg>
      {ks.map((k) => {
        const st = nodeAt(k);
        if (f < st) return null;
        const r = rowOf(k) + 1;
        const sh = shaded(r);
        const [ms, mf] = stateAt(marks[k] ?? [], f);
        const bg = ms === 'g' ? OK : ms === 'x' ? NEU : sh ? 'rgba(123,97,255,0.25)' : '#fff';
        const ring = glow && f >= glow[0] && f < glow[1] && (k === 7 || k === 14) ? RED : sh ? VIO : ms === 'g' ? OK : LINE;
        const xp = ms === 'x' ? ease(f, mf, 10) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: nodeX(k) - 36, top: ny(k) - 36, width: 72, height: 72, borderRadius: '50%', boxSizing: 'border-box', background: bg, border: `6px solid ${ring}`, color: ms === 'g' ? '#fff' : ms === 'x' ? MET : C.ink,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, st))})`, opacity: ease(f, st, 6) }}>
            {label(k, f)}
            {ms === 'x' && (
              <svg width={72} height={72} style={{ position: 'absolute', left: -6, top: -6 }}>
                <g stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={0.85}>
                  <line x1={14} y1={14} x2={14 + 44 * xp} y2={14 + 44 * xp} />
                  <line x1={58} y1={14} x2={58 - 44 * xp} y2={14 + 44 * xp} />
                </g>
              </svg>
            )}
          </div>
        );
      })}
      {f >= barAt &&
        BARS.map((b, i) => {
          const sh = shaded(5 + i);
          const isBand = i === 2 && f >= band;
          const text = i === 2 && lastBar && f >= lastBar[1] ? lastBar[0] : b.t;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: bx(i), top: bys[i] - 31, width: b.w, height: 62, boxSizing: 'border-box', borderRadius: 18, background: isBand ? 'rgba(33,196,93,0.22)' : sh ? 'rgba(123,97,255,0.25)' : '#fff', border: `6px solid ${isBand ? OK : sh ? VIO : LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, barAt, 12) }}>{text}</div>
              {i === 1 && f >= band && <div style={{ position: 'absolute', left: 1052, top: bys[1] - 31, width: bx(1) + b.w - 1052, height: 62, boxSizing: 'border-box', borderRadius: '0 18px 18px 0', background: 'rgba(33,196,93,0.28)', border: `6px solid ${OK}`, opacity: ease(f, band, 10) }} />}
            </div>
          );
        })}
    </>
  );
};

// ---------- the range ladder (visual C) ----------
const LX = 1130, LW = 420, LY0 = 170, SH = 88;
type LC = { label: string; a: number; b: number; from: number; to?: number; marks?: Mk[]; badge?: [string, number, string?]; glow?: [number, number]; late?: number };
const LadderChips: React.FC<{ chips: LC[]; x?: number; y0?: number }> = ({ chips, x = LX, y0 = LY0 }) => {
  const f = useCurrentFrame();
  return (
  <>
    {chips.map((c, i) => {
      const h = (c.b - c.a + 1) * SH - 12;
      const cy = y0 + c.a * SH + h / 2;
      return (
        <div key={i}>
          <NChip label={c.late !== undefined && f < c.late ? <span style={{ color: VIO }}>left</span> : c.label} x={x + LW / 2} y={cy} w={LW} h={h} start={c.from} end={c.to} marks={c.marks} glow={c.glow} />
          {c.badge && <Cnt x={x + LW + 62} y={cy} v={c.badge[0]} start={c.badge[1]} end={c.to} color={c.badge[2] ?? OK} />}
        </div>
      );
    })}
  </>
  );
};
const slotY = (s: number, y0 = LY0) => y0 + s * SH + (SH - 12) / 2;
/** A vertical bracket left of the ladder over slots a..b with its label on the left. */
const Brace: React.FC<{ a: number; b: number; start: number; end?: number; text: string; x?: number }> = ({ a, b, start, end = INF, text, x = LX - 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const top = LY0 + a * SH, hgt = (b - a + 1) * SH - 12;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top, width: 16, height: hgt * ease(f, start, 14), boxSizing: 'border-box', borderLeft: `8px solid ${VIO}`, borderTop: `8px solid ${VIO}`, borderBottom: `8px solid ${VIO}`, borderRadius: '10px 0 0 10px', opacity: 1 - ease(f, end - 7, 7) }} />
      <Label x={x - 24} y={top + hgt / 2 - 30} center={false} start={start} end={end} size={52} color={VIO} weight={900} w={0}>
        <span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>{text}</span>
      </Label>
    </>
  );
};
const AnsBox: React.FC<{ value: string; fillAt: number; size?: number }> = ({ value, fillAt, size = 72 }) => {
  const f = useCurrentFrame();
  const on = f >= fillAt;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 190, height: 100, boxSizing: 'border-box', borderRadius: 22, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? 'rgba(33,196,93,0.16)' : '#fff', fontSize: size, fontWeight: 900, color: OK, transform: `scale(${on ? pop(f, fillAt) : 1})` }}>
      {on ? value : ''}
    </span>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tagAt = wf(scene, 0, "lysander's");
  const pillAt = wf(scene, 0, 'call its size');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 230, textAlign: 'center', fontSize: 150, fontWeight: 900, opacity: ease(f, 0, 10) }}>
        <Tex tex={T`S = \{\ ?\ \}`} size={150} color={VIO} />
      </div>
      <Strip items={['1', '⋯', '100']} cx={960} y={600} scale={1.35} />
      <Chip x={480} y={740} center start={tagAt} color={VIO} soft size={56}>Lysander</Chip>
      <Chip x={1380} y={740} center start={pillAt} color={GRN} size={60}>Call its size!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'fifty'), wf(scene, 4, 'fifty eight'), wf(scene, 4, 'sixty four'), wf(scene, 5, 'sixty five'), wf(scene, 5, 'sixty six')];
  return (
    <>
      <QCard w={1840} m1={wf(scene, 1, 'a set')} m2={wf(scene, 2, 'whenever')} m3={wf(scene, 3, 'largest')} />
      <ChoiceRow x={40} y={340} pulses={pulses} />
      <Strip items={['1', '⋯', '100']} cx={960} y={640} scale={1} />
    </>
  );
};

// ---------- asked ----------
const SI = ['1', '2', '3', '…', '7', '…', '14', '15', '…', '99', '100'];
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const SY = 660, SCL = 1.15;
  const { pos } = stripLayout(SI, 960, SY, SCL);
  const p7 = pos['7'], p14 = pos['14'], p15 = pos['15'];
  const t14 = wf(scene, 0, 'fourteen'), t15 = wf(scene, 0, 'fifteen');
  const marks: Record<string, Mk[]> = {
    '7': [[wf(scene, 0, 'seven'), 'g'], [wf(scene, 1, "can't", 0), 'x']],
    '14': [[t14, 'x'], [wf(scene, 1, 'fourteen'), 'g']],
    '15': [[t15, 'x'], [L2, 'n']],
  };
  return (
    <>
      <QCard w={1840} />
      <ChoiceRow x={40} y={340} />
      <Strip items={SI} cx={960} y={SY} scale={SCL} marks={marks} />
      <Arc x1={p7.x} y1={SY - 54} x2={p14.x} y2={SY - 54} start={t14 - 8} end={L2} color={RED} bow={110} />
      <Arc x1={p7.x} y1={SY - 54} x2={p15.x} y2={SY - 54} start={t15 - 8} end={L2} color={RED} bow={190} />
      <Arc x1={p14.x} y1={SY - 54} x2={p7.x} y2={SY - 54} start={wf(scene, 1, "can't", 0, -8)} color={RED} bow={110} />
      <Chip x={960} y={740} center start={wf(scene, 1, 'as big')} color={GRN} size={52}>
        <Tex tex="S" size={52} color="#fff" /> as big as possible
      </Chip>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => {
  const { pos } = stripLayout(SI, 700, 690, 0.85);
  return (
    <>
      <QCard w={1240} />
      <ChoiceRow x={60} y={410} />
      <Strip items={SI} cx={700} y={690} scale={0.85} marks={{ '7': [[0, 'g']], '14': [[0, 'x']], '15': [[0, 'x']] }} />
      <Arc x1={pos['7'].x} y1={640} x2={pos['14'].x} y2={640} start={0} color={RED} bow={70} />
      <Arc x1={pos['7'].x} y1={640} x2={pos['15'].x} y2={640} start={0} color={RED} bow={120} />
      <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
    </>
  );
};

// ---------- solution 1: tree ----------
const TY = [160, 260, 360, 460];
const TB = [560, 635, 710];
const Tr: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const n1 = wf(scene, 0, 'draw');
  const n2 = wf(scene, 0, 'two k'), n3 = wf(scene, 0, 'two k plus');
  const l1 = wf(scene, 1, 'one'), l2 = wf(scene, 1, 'two'), l3 = wf(scene, 1, 'three');
  const n4 = wf(scene, 1, 'four'), n5 = wf(scene, 1, 'five');
  const rest = wf(scene, 1, 'so on');
  const nodeAt = (k: number) => (k === 1 ? n1 : k === 2 ? n2 : k === 3 ? n3 : k === 4 ? n4 : k === 5 ? n5 : rest);
  const label = (k: number, f: number) => {
    if (k === 1) return f >= l1 ? '1' : 'k';
    if (k === 2) return f >= l2 ? '2' : '';
    if (k === 3) return f >= l3 ? '3' : '';
    return String(k);
  };
  return (
    <>
      <EqSplit x={60} y={190} size={60} parts={[[T`k \to`, wf(scene, 0, 'number k')], [T`2k,`, n2], [T`2k + 1`, n3]]} end={L2} />
      <Tree ys={TY} bys={TB} nodeAt={nodeAt} label={label} barAt={rest} glow={[wf(scene, 2, 'never'), L4]} band={wf(scene, 3, 'fifty one')} />
      <Chip x={1620} y={400} center start={wf(scene, 2, 'never')} end={L4} color={RED} soft size={52}>Never both!</Chip>
      <Label x={960} y={775} start={wf(scene, 3, 'over')} size={52} color={OK} weight={900}>children &gt; 100: none</Label>
      <Label x={1730} y={553} start={wf(scene, 3, 'fifty one')} size={56} color={OK} weight={900}>51–100</Label>
    </>
  );
};

// ---------- solution 1: swap ----------
const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = wf(scene, 1, 'swap');
  const cAt = wf(scene, 0, 'childless');
  const pAt = wf(scene, 0, 'parent');
  const inS = (green: boolean) => (green ? OK : NEU);
  const circle = (x: number, y: number, t: string, green: boolean, start: number) => (
    <div style={{ position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, borderRadius: '50%', background: inS(green), color: green ? '#fff' : MET, border: `6px solid ${green ? OK : LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>{t}</div>
  );
  const pg = f < swap;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={600} y1={385} x2={600} y2={505} stroke={f >= wf(scene, 0, 'only') && f < swap ? RED : LINE} strokeWidth={10} opacity={ease(f, pAt, 10)} />
      </svg>
      {circle(600, 330, 'P', pg, pAt)}
      {circle(600, 560, 'C', !pg, cAt)}
      <Label x={700} y={305} center={false} start={pAt} size={52} weight={800}>parent</Label>
      <Label x={700} y={535} center={false} start={cAt} size={52} weight={800}>child</Label>
      <Chip x={930} y={pg ? 295 : 525} start={wf(scene, 1, 'in the set')} color={OK} soft size={50}>in <Tex tex="S" size={50} color={OK} /></Chip>
      <Chip x={1500} y={330} center start={wf(scene, 2, 'keeps')} color={OK} size={50}>✓ same size, still legal</Chip>
      <Chip x={1500} y={560} center start={wf(scene, 2, 'taking')} color={VIO} size={50}>take every childless number</Chip>
    </>
  );
};

// ---------- solution 1: rounds ----------
const Rounds: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s2 = w(1, 'parents'), s3 = w(2, 'same'), s4 = w(3, 'cross'), s6 = w(5, 'take');
  const r1 = w(0, 'round');
  const chips: LC[] = [
    { label: '1–50', a: 0, b: 4, from: r1, to: s2 },
    { label: '51–100', a: 5, b: 5, from: r1, marks: [[w(0, 'hundred'), 'g']], badge: ['50', w(0, 'fifty numbers')] },
    { label: '1–24', a: 0, b: 3, from: s2, to: s3 },
    { label: '25–50', a: 4, b: 4, from: s2, marks: [[w(1, 'cross'), 'x']] },
    { label: '1–12', a: 0, b: 2, from: s3, to: s4, late: s4 },
    { label: '13–24', a: 3, b: 3, from: s3, glow: [w(2, 'thirteen'), L(3)], marks: [[w(3, 'twelve numbers'), 'g']], badge: ['12', w(3, 'twelve numbers')] },
    { label: '1–5', a: 0, b: 1, from: s4, to: s6, late: w(4, 'one to') },
    { label: '6–12', a: 2, b: 2, from: s4, marks: [[s4, 'x']] },
    { label: '1–2', a: 0, b: 0, from: s6, marks: [[w(5, 'out one', 1), 'x']] },
    { label: '3, 4, 5', a: 1, b: 1, from: s6, marks: [[w(5, 'five'), 'g']], badge: ['3', w(5, 'five')] },
  ];
  const t3 = w(4, "three's");
  const end7 = lineEnd(scene, 7);
  const boxAt = w(7, 'sixty five');
  return (
    <>
      <LadderChips chips={chips} />
      <Brace a={0} b={3} start={w(2, 'left over')} end={s4} text="left: 1–24" />
      <Brace a={0} b={1} start={w(4, 'left over')} end={s6} text="left: 1–5" />
      {/* L5: node 3 and its crossed-out children */}
      <Arc x1={480} y1={366} x2={360} y2={444} start={w(4, 'six')} end={L(6)} color={LINE} head={false} />
      <Arc x1={480} y1={366} x2={600} y2={444} start={w(4, 'seven')} end={L(6)} color={LINE} head={false} />
      <NChip label="3" x={480} y={330} w={96} start={t3} end={L(6)} glow={[w(4, 'childless'), s6]} />
      <NChip label="6" x={360} y={480} w={96} start={w(4, 'six')} end={L(6)} marks={[[w(4, 'crossed'), 'x']]} />
      <NChip label="7" x={600} y={480} w={96} start={w(4, 'seven')} end={L(6)} marks={[[w(4, 'crossed'), 'x']]} />
      <Chip x={480} y={650} center start={w(5, 'nothing')} end={L(6)} color={OK} soft size={52}>✓ nothing left</Chip>
      {/* L7-L8: the total */}
      <EqSplit x={60} y={560} size={72} parts={[[T`50\ +`, w(6, 'fifty')], [T`12\ +`, w(6, 'twelve')], [T`3\ =`, w(6, 'three')], [<AnsBox key="b" value="65" fillAt={boxAt} />, w(6, 'biggest')]]} />
      <ChoiceRow x={60} y={760} start={L(6)} greenAt={w(7, 'choice')} />
      <Confetti x={480} y={330} start={boxAt} seed={5} />
      <Badge x={480} y={330} value="65" start={boxAt + 4} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: pair them up ----------
const Pair: React.FC<{ a: number; start: number }> = ({ a, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const ya = slotY(a), yb = slotY(a + 1);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <path d={`M ${LX - 4} ${ya} H ${LX - 56} V ${ya + (yb - ya) * p} ${p > 0.95 ? `H ${LX - 22}` : ''}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      {p > 0.95 && <polygon points="0,0 -24,-14 -24,14" fill={VIO} transform={`translate(${LX - 8} ${yb})`} />}
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const chips: LC[] = [
    { label: '1–2', a: 0, b: 0, from: 0, marks: [[0, 'x']], badge: ['2', w(3, 'two two', 1), RED] },
    { label: '3, 4, 5', a: 1, b: 1, from: 0, marks: [[0, 'g']], badge: ['3', 0] },
    { label: '6–12', a: 2, b: 2, from: 0, marks: [[0, 'x']], badge: ['7', w(3, 'seven'), RED] },
    { label: '13–24', a: 3, b: 3, from: 0, marks: [[0, 'g']], badge: ['12', 0] },
    { label: '25–50', a: 4, b: 4, from: 0, marks: [[0, 'x']], badge: ['26', w(3, 'twenty six'), RED] },
    { label: '51–100', a: 5, b: 5, from: 0, marks: [[0, 'g']], badge: ['50', 0] },
  ];
  const p1 = w(1, 'pair');
  return (
    <>
      <LadderChips chips={chips} />
      {[0, 2, 4].map((a, i) => <Pair key={a} a={a} start={p1 + i * 10} />)}
      {/* L1 */}
      <Label x={420} y={280} start={w(0, 'sixty five')} end={L(2)} size={220} weight={900} color={OK}>65</Label>
      <Chip x={420} y={600} center start={w(0, 'beat')} end={L(2)} color={VIO} soft size={60}>Beat it?</Chip>
      {/* L3: two example pairs */}
      <NChip label="25" x={280} y={300} w={120} start={w(2, 'twenty five')} end={L(3)} />
      <NChip label="51" x={280} y={470} w={120} start={w(2, 'fifty one')} end={L(3)} />
      <Arc x1={280} y1={346} x2={280} y2={424} start={w(2, 'fifty one')} end={L(3)} color={VIO} />
      <NChip label="50" x={640} y={300} w={120} start={w(2, 'fifty with')} end={L(3)} />
      <NChip label="100" x={640} y={470} w={150} start={w(2, 'one hundred')} end={L(3)} />
      <Arc x1={640} y1={346} x2={640} y2={424} start={w(2, 'one hundred')} end={L(3)} color={VIO} />
      <Label x={880} y={340} start={w(2, 'so on')} end={L(3)} size={90} color={MET}>…</Label>
      <Chip x={460} y={640} center start={w(2, 'parent')} end={L(3)} color={VIO} soft size={52}>parent + child</Chip>
      <Chip x={460} y={740} center start={w(2, 'no number')} end={L(3)} color={MET} soft size={52}>no overlaps</Chip>
      {/* L4 */}
      <EqSplit x={60} y={320} size={66} end={L(4)} parts={[[T`26\ +`, w(3, 'twenty six')], [T`7\ +`, w(3, 'seven')], [T`2\ =`, w(3, 'two two', 1)], [T`35\ \text{pairs}`, w(3, 'thirty five')]]} />
      {/* L5 */}
      <Chip x={60} y={300} start={w(4, 'at most')} end={L(5)} color={VIO} soft size={54}>at most 1 from each pair</Chip>
      <EqSplit x={60} y={450} size={66} end={L(5)} parts={[[T`35\ \text{pairs}`, w(4, 'thirty five')], [T`\to\ 70\ \text{numbers}`, w(4, 'seventy')]]} />
      {/* L6 */}
      <Chip x={60} y={270} start={w(5, 'other')} end={L(6)} color={OK} soft size={54}>the other 30</Chip>
      <EqSplit x={60} y={400} size={72} end={L(6)} parts={[[T`35\ +`, w(5, 'thirty five')], [T`30\ =`, w(5, 'plus thirty', 1)], [T`65`, w(5, 'sixty five')]]} lastColor={OK} />
      <Chip x={60} y={560} start={w(5, 'our set')} end={L(6)} color={OK} size={56}>our set: 65 ✓</Chip>
      {/* L7 */}
      <Chip x={540} y={300} center start={w(6, 'when')} color={VIO} size={60}>When to use it</Chip>
      <Label x={540} y={420} start={w(6, 'prove')} size={52} weight={900}>to prove nobody can do better</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tabs: [string, string, number, number, number][] = [
    ['A', '50', w(0, 'fifty'), 0, L(2)],
    ['B', '58', w(2, 'fifty'), L(2), L(5)],
    ['C', '64', w(5, 'sixty four'), L(5), L(6)],
    ['E', '66', w(6, 'sixty six'), L(6), INF],
  ];
  const bAt = w(2, 'taking');
  const e1 = L(7);
  return (
    <>
      {tabs.map(([l, v, s, a, b], i) => {
        const act = f >= a && f < b;
        return (
          <div key={l} style={{ position: 'absolute', left: 960 + (i - 1.5) * 270 - 115, top: 150, width: 230, height: 76, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `6px solid ${act ? RED : LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
            opacity: f < s ? 0 : ease(f, s, 8) * (act ? 1 : 0.35), transform: `scale(${act ? 1 : 0.94})` }}>
            <span style={{ color: RED, marginRight: 14 }}>{l}</span>{v}
          </div>
        );
      })}
      {/* A */}
      <Win from={0} to={L(2)}>
        <NChip label="1–50" x={560} y={420} w={360} h={90} start={w(0, 'taking')} />
        <NChip label="51–100" x={1100} y={420} w={460} h={90} start={w(0, 'taking')} marks={[[w(0, 'hundred'), 'g']]} />
        <Cnt x={1420} y={420} v="50" start={w(0, 'hundred')} />
        <NChip label="1–24" x={560} y={600} w={360} h={90} start={w(1, 'one to')} soft={VIO} />
        <Chip x={1100} y={600} center start={w(1, 'fifteen')} color={OK} size={56}>+15 still fits</Chip>
      </Win>
      {/* B */}
      <Win from={L(2)} to={L(5)}>
        <Tree ys={[290, 380, 470, 560]} bys={[660, 730, 800]} nodeAt={() => bAt} barAt={bAt} shadeRows={[1, 3, 5, 7]} shadeAt={w(2, 'every other', 1)} lastBar={['64–100: 37', w(4, 'thirty seven')]} />
        <Ring x={960} y={290} w={120} h={110} start={w(3, 'one')} end={w(3, 'four')} />
        <Ring x={960} y={470} w={860} h={100} start={w(3, 'four')} end={w(3, 'sixteen')} />
        <Ring x={960} y={660} w={840} h={90} start={w(3, 'sixteen')} end={w(3, 'sixty four')} />
        <Ring x={960} y={800} w={1240} h={90} start={w(3, 'sixty four')} end={L(4)} />
        <Eq x={1560} y={250} tex="1" size={64} start={w(3, 'one plus')} />
        <Eq x={1560} y={325} tex={T`+\ 4`} size={64} start={w(3, 'plus four', 1)} />
        <Eq x={1560} y={400} tex={T`+\ 16`} size={64} start={w(3, 'plus sixteen', 1)} />
        <Eq x={1560} y={475} tex={T`+\ 37`} size={64} start={w(3, 'plus thirty seven', 1)} />
        <Eq x={1560} y={550} tex={T`=\ 58`} size={64} start={w(3, 'plus thirty seven', 2, 14)} color={RED} />
        <Chip x={1715} y={690} center start={w(4, 'fifty numbers')} color={OK} soft size={48}>51–100: 50</Chip>
      </Win>
      {/* C */}
      <Win from={L(5)} to={L(6)}>
        <NChip label="51–100" x={330} y={400} w={340} h={90} start={w(5, 'fifty')} marks={[[w(5, 'fifty'), 'g']]} />
        <Cnt x={500} y={350} v="50" start={w(5, 'fifty')} />
        <NChip label="13–24" x={760} y={400} w={340} h={90} start={w(5, 'twelve')} marks={[[w(5, 'twelve'), 'g']]} />
        <Cnt x={930} y={350} v="12" start={w(5, 'twelve')} />
        <NChip label="4, 5" x={1190} y={400} w={300} h={90} start={w(5, 'four and')} marks={[[w(5, 'four and'), 'g']]} />
        <Cnt x={1340} y={350} v="2" start={w(5, 'plus two', 1)} />
        <NChip label={<span>3 <span style={{ color: RED }}>?</span></span>} x={1590} y={400} w={220} h={90} start={w(5, 'round three', 1)} />
        <EqSplit x={960} y={560} size={72} center parts={[[T`50\ +`, w(5, 'fifty')], [T`12\ +`, w(5, 'twelve')], [T`2\ =`, w(5, 'plus two', 1)], [T`64`, w(5, 'plus two', 1, 12)]]} />
      </Win>
      {/* E */}
      <Win from={L(6)} to={INF}>
        <NChip label="13–25" x={960} y={420} w={420} h={90} end={e1} start={w(6, 'thirteen')} marks={[[w(6, 'thirteen'), 'g']]} />
        <NChip label="25" x={520} y={400} w={140} start={w(7, 'twenty five')} marks={[[w(7, 'stay out'), 'x']]} />
        <NChip label="51" x={520} y={620} w={140} start={w(7, 'fifty one')} marks={[[w(7, 'fifty one'), 'g']]} />
        <Arc x1={520} y1={448} x2={520} y2={572} start={w(7, 'twenty five')} color={RED} sw={12} head={false} />
        <EqSplit x={760} y={470} size={72} parts={[[T`2 \times 25 + 1 =`, w(7, 'two times')], [T`51`, w(7, 'fifty one', 0, 0, 1)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; y?: number }> = ({ w: wd, y = 270 }) => {
  const f = useCurrentFrame();
  const sz = 56;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: wd, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Same rule: whenever <Tex tex="k" size={sz} /> is in <Tex tex="S" size={sz} />, <Tex tex="2k" size={sz} /> and <Tex tex="2k + 1" size={sz} /> are not. Numbers 1 to 60. <span style={{ whiteSpace: 'nowrap' }}>Largest <Tex tex="S" size={sz} />?</span>
    </div>
  );
};
const Variant: SceneComponent = () => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={54}>Your turn!</Chip>
    <VCard w={1800} />
    <Strip items={['1', '⋯', '60']} cx={960} y={640} scale={1.2} start={10} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard w={1240} />
    <Strip items={['1', '⋯', '60']} cx={660} y={700} scale={1} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const v1 = w(0, 'cross'), v2 = w(1, 'take'), v3 = w(2, 'take');
  const fill = w(3, 'thirty nine');
  const chips: LC[] = [
    { label: '1–30', a: 0, b: 4, from: 0, to: v1 },
    { label: '31–60', a: 5, b: 5, from: 0, marks: [[w(0, 'thirty numbers'), 'g']], badge: ['30', w(0, 'thirty numbers')] },
    { label: '1–14', a: 0, b: 3, from: v1, to: v2, late: w(1, 'fourteen') },
    { label: '15–30', a: 4, b: 4, from: v1, marks: [[w(0, 'fifteen'), 'x']] },
    { label: '1–3', a: 0, b: 1, from: v2, to: v3, late: v3 },
    { label: '4–7', a: 2, b: 2, from: v2, marks: [[w(1, 'cross'), 'x']] },
    { label: '8–14', a: 3, b: 3, from: v2, marks: [[w(1, 'seven numbers'), 'g']], badge: ['7', w(1, 'seven numbers')] },
    { label: '1', a: 0, b: 0, from: v3, marks: [[w(2, 'out one', 1), 'x']] },
    { label: '2–3', a: 1, b: 1, from: v3, marks: [[w(2, 'two and three', 2), 'g']], badge: ['2', w(2, 'two and three', 2)] },
  ];
  return (
    <>
      <LadderChips chips={chips} />
      <Brace a={0} b={3} start={w(1, 'one to')} end={v3} text="left: 1–14" />
      <EqSplit x={60} y={330} size={72} parts={[[T`30\ +`, w(2, 'thirty plus')], [T`7\ +`, w(2, 'seven plus')], [T`2\ =`, w(2, 'plus two', 1)], [<AnsBox key="b" value="39" fillAt={fill} />, w(2, 'gives')]]} />
      <Confetti x={480} y={640} start={fill} seed={9} />
      <Badge x={480} y={640} value="39" start={fill + 4} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Chip x={960} y={230} center start={w(0, 'take')} color={GRN} size={60}>Take every number with no children</Chip>
      <Arc x1={960} y1={335} x2={960} y2={420} start={w(0, 'cross')} color={MET} />
      <Chip x={960} y={430} center start={w(0, 'cross')} color={RED} soft size={60}>Cross out their parents</Chip>
      <Arc x1={960} y1={535} x2={960} y2={620} start={w(0, 'repeat')} color={MET} />
      <Chip x={960} y={630} center start={w(0, 'repeat')} color={VIO} size={60}>Repeat</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tree': Tr,
  'sol1-swap': Swap,
  'sol1-rounds': Rounds,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the top of the family tree, a few numbers taken (green), their children crossed out. No answer.
const TN: Record<number, [number, number]> = { 1: [330, 70], 2: [180, 215], 3: [480, 215], 4: [100, 360], 5: [260, 360], 6: [400, 360], 7: [560, 360] };
const TE: [number, number][] = [[1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7]];
export const Thumb: React.FC = () => {
  const st = (k: number): 'g' | 'x' | 'n' => (k === 1 || k === 6 || k === 7 ? 'g' : k === 2 || k === 3 ? 'x' : 'n');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['1 to 100.', <span key="u" style={{ color: RED }}>Your Max?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          {TE.map(([a, b]) => <line key={`${a}${b}`} x1={TN[a][0]} y1={TN[a][1]} x2={TN[b][0]} y2={TN[b][1]} stroke={LINE} strokeWidth={9} />)}
        </svg>
        {Object.entries(TN).map(([k, [x, y]]) => {
          const s = st(Number(k));
          return (
            <div key={k} style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', background: s === 'g' ? OK : s === 'x' ? NEU : '#fff', border: `7px solid ${s === 'g' ? OK : LINE}`, color: s === 'g' ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>
              {s === 'x' ? <span style={{ opacity: 0.55, textDecoration: 'line-through', textDecorationColor: RED }}>{k}</span> : k}
              {s === 'x' && (
                <svg width={100} height={100} style={{ position: 'absolute', left: -7, top: -7 }}>
                  <g stroke={RED} strokeWidth={10} strokeLinecap="round"><line x1={58} y1={4} x2={92} y2={38} /><line x1={92} y1={4} x2={58} y2={38} /></g>
                </svg>
              )}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, width: 660, top: 470, textAlign: 'center', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <Tex tex={T`k \to 2k,\ 2k + 1`} size={64} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
