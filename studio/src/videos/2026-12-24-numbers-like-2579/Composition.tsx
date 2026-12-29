import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Confetti, Mark } from '../../lib/ui';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-numbers-like-2579';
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
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WSC: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  // hyphenated words ("fifty-six") count as separate words at the same frame
  return (WSC[key] ??= (WORDS as unknown as Words)[key].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, fr])));
};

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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={`{}${t}`} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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


// ---------- the mountain trail: each digit is a flag planted at its true height on a 1-9 altitude ruler ----------
type Tr = { ox: number; oy: number; dx: number; dy: number };
const TXk = (g: Tr, k: number) => g.ox + g.dx * k;
const TYd = (g: Tr, d: number) => g.oy - g.dy * d;
const PW = 76, PH = 62;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
const edgeEl = (f: number, key: string, a: [number, number], b: [number, number], t: number, color: string, w = 8, dash?: string) => {
  if (f < t) return null;
  const p = ease(f, t, 10);
  return <line key={key} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
};

type FlagO = { text?: string; fill?: string; stroke?: string; color?: string; dash?: boolean; op?: number };
/** A flag: a pole from the ground and a pennant carrying the digit, its centre at the digit's altitude d (may be fractional). */
const flagEl = (f: number, key: string, g: Tr, k: number, d: number, t: number, o: FlagO = {}) => {
  if (f < t) return null;
  const x = TXk(g, k), y = TYd(g, d);
  const s = Math.min(1.06, pop(f, t));
  return (
    <g key={key} opacity={ease(f, t, 6) * (o.op ?? 1)}>
      <line x1={x} y1={g.oy} x2={x} y2={y - PH / 2} stroke="#9aa6b8" strokeWidth={6} strokeLinecap="round" strokeDasharray={o.dash ? '10 10' : undefined} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={0} y={-PH / 2} width={PW} height={PH} rx={12} fill={o.fill ?? GRN} stroke={o.stroke ?? 'none'} strokeWidth={5} strokeDasharray={o.dash ? '10 8' : undefined} />
        <text x={PW / 2} y={3} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={o.color ?? '#fff'}>{o.text}</text>
      </g>
    </g>
  );
};
const emptyFlag: FlagO = { fill: '#fff', stroke: VIO, color: VIO, dash: true, text: '?' };

/** Ground, a faint mountain behind, the altitude ruler (labels) and light rungs. */
const Trail: React.FC<{ g: Tr; cols?: number; labels?: 'all' | 'ends' | 'none'; start?: number; end?: number }> = ({ g, cols = 4, labels = 'all', start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x0 = g.ox - 30, x1 = TXk(g, cols - 1) + PW + 40, H = 9 * g.dy, W = x1 - x0;
  return (
    <Svg>
      <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
        <path d={`M${x0} ${g.oy} L${x0 + W * 0.3} ${g.oy - H * 0.55} L${x0 + W * 0.45} ${g.oy - H * 0.4} L${x0 + W * 0.7} ${g.oy - H * 0.95} L${x1} ${g.oy} Z`} fill="rgba(12,194,129,0.07)" />
        {labels !== 'none' && Array.from({ length: 9 }, (_, i) => i + 1).map((d) => (
          <g key={d}>
            <line x1={x0} x2={x1} y1={TYd(g, d)} y2={TYd(g, d)} stroke="#e1e5ef" strokeWidth={3} />
            {(labels === 'all' || d === 1 || d === 9) && <text x={x0 - 18} y={TYd(g, d) + 2} textAnchor="end" dominantBaseline="central" fontSize={48} fontWeight={800} fill={MUT}>{d}</text>}
          </g>
        ))}
        <line x1={x0} x2={x1} y1={g.oy} y2={g.oy} stroke="#a9c9b8" strokeWidth={10} strokeLinecap="round" />
      </g>
    </Svg>
  );
};

/** Flags for a list of digits (column k), with green climb lines between neighbours; flag i appears at times[i]. */
const Flags: React.FC<{ g: Tr; digits: number[]; times: number[]; fill?: string }> = ({ g, digits, times, fill = GRN }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {digits.slice(1).map((d, i) => edgeEl(f, `e${i}`, [TXk(g, i) + PW / 2, TYd(g, digits[i])], [TXk(g, i + 1) + PW / 2, TYd(g, d)], times[i + 1] - 6, fill, 8))}
      {digits.map((d, i) => flagEl(f, `f${i}`, g, i, d, times[i], { text: String(d), fill }))}
    </Svg>
  );
};

const TAG = (f: number, key: string, x: number, y: number, t: number, text: string, color: string) =>
  f < t ? null : (
    <div key={key} style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.08, pop(f, t))})`, opacity: ease(f, t, 6), fontSize: 52, fontWeight: 900, color, background: '#fff', borderRadius: 16, padding: '0 14px', lineHeight: 1.2, boxShadow: '0 2px 8px rgba(30,40,80,0.14)', whiteSpace: 'nowrap' }}>{text}</div>
  );
const midTop = (g: Tr, k: number, d1: number, d2: number): [number, number] => [(TXk(g, k) + TXk(g, k + 1)) / 2 + PW / 2, (TYd(g, d1) + TYd(g, d2)) / 2];

// ---------- question card, choices, tiles ----------
const QTXT = (m1: number, m2: number) => (
  <>
    How many four-digit numbers have each digit {m1 >= INF ? <span>larger than the digit to its left</span> : <Mark on={m1}>larger than the digit to its left</Mark>}, {m2 >= INF ? <span>like 2579</span> : <Mark on={m2}>like 2579</Mark>}?
  </>
);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; children?: React.ReactNode }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children ?? QTXT(m1, m2)}
    </div>
  );
};
const CHOICES = ['84', '120', '126', '210', '252'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const TILE_W = 130, TILE_H = 150, TG = 12;
const Tiles: React.FC<{ digits: number[]; cx: number; y: number; scale?: number; times?: number[]; hot?: number; start?: number; end?: number; color?: string; redIdx?: number }> = ({ digits, cx, y, scale = 1, times, hot = INF, start = -100, end = INF, color = '#cfd4e2', redIdx = -1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = digits.length * TILE_W + (digits.length - 1) * TG;
  const h = hot < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hot) / 40))) : 0;
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, display: 'flex', gap: TG, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {digits.map((d, i) => {
        const t = times ? times[i] : -100;
        if (f < t) return <div key={i} style={{ width: TILE_W, height: TILE_H }} />;
        return (
          <div key={i} style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, background: NEU, border: `6px solid ${i === redIdx ? RED : h > 0.05 ? AMB : color}`, color: i === redIdx ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${Math.min(1.05, pop(f, t))})`, boxShadow: h > 0.05 ? `0 0 ${20 * h}px ${AMB}` : 'none' }}>{d}</div>
        );
      })}
    </div>
  );
};

// ---------- boxes whose content changes over time (slots, table cells), the digit strip ----------
type SS = { t: number; v: string; c?: string; fill?: string; tc?: string; dash?: boolean; x?: boolean };
const Slot: React.FC<{ x: number; y: number; w: number; h: number; states: SS[]; size?: number; start?: number; end?: number }> = ({ x, y, w, h, states, size = 64, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cur = [...states].sort((a, b) => a.t - b.t).filter((s) => f >= s.t).pop();
  const c = cur?.c ?? '#cfd4e2';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: cur?.fill ?? '#fff', border: `5px ${cur && !cur.dash ? 'solid' : 'dashed'} ${c}`, color: cur?.tc ?? C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      {cur?.v}
      {cur?.x && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h} opacity={ease(f, cur.t, 8)}>
          <line x1={14} y1={14} x2={w - 14} y2={h - 14} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          <line x1={w - 14} y1={14} x2={14} y2={h - 14} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
type Light = { t: number; g?: number[]; v?: number[]; s?: number[]; r?: number[] };
const Strip: React.FC<{ x: number; y: number; digits: number[]; lights?: Light[]; start?: number; end?: number; bw?: number; bh?: number; size?: number }> = ({ x, y, digits, lights = [], start = -100, end = INF, bw = 84, bh = 84, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const L = [...lights].sort((a, b) => a.t - b.t).filter((l) => f >= l.t).pop();
  return (
    <>
      {digits.map((d, i) => {
        let bd = '#cfd4e2', bg = NEU, tc: string = C.ink, op = 1;
        if (L) {
          if (L.s?.includes(d)) { bd = VIO; bg = VIO; tc = '#fff'; }
          else if (L.g?.includes(d)) { bd = GRN; bg = 'rgba(12,194,129,0.16)'; }
          else if (L.v?.includes(d)) { bd = VIO; bg = VT; }
          else if (L.r?.includes(d)) { bd = RED; bg = 'rgba(239,67,67,0.12)'; tc = RED; }
          else op = 0.3;
        }
        return (
          <div key={d} style={{ position: 'absolute', left: x + i * (bw + 12), top: y, width: bw, height: bh, boxSizing: 'border-box', borderRadius: 16, background: bg, border: `5px solid ${bd}`, color: tc, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * op * (1 - ease(f, end - 7, 7)) }}>{d}</div>
        );
      })}
    </>
  );
};
const Cell: React.FC<{ x: number; y: number; v: string | number; t: number; color?: string; fill?: string; w?: number; muted?: boolean }> = ({ x, y, v, t, color = GRN, fill = '#fff', w = 190, muted = false }) => {
  const f = useCurrentFrame();
  if (f < t) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 80, boxSizing: 'border-box', borderRadius: 18, background: fill, border: `4px solid ${muted ? '#cfd4e2' : color}`, color: muted ? MUT : C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t, 6), transform: `scale(${Math.min(1.08, pop(f, t))})` }}>{v}</div>
  );
};

// the table: second digit | first digits | pairs above | numbers
const TCX = [1000, 1210, 1420, 1630];
const TCY = (r: number) => 140 + 85 * r; // r = 0 header, 1.. rows for second digit 2..8
const HEADS = ['2nd', '1st', 'pairs', 'total'];
type Row = { d: number; cells: [string | number, string | number, string | number, string | number]; t: [number, number, number, number]; muted?: boolean };
const Table: React.FC<{ head: number; rows: Row[] }> = ({ head, rows }) => (
  <>
    {HEADS.map((h, c) => <Cell key={h} x={TCX[c]} y={TCY(0)} v={h} t={head + c * 3} color={VIO} fill={VT} />)}
    {rows.map((r) => r.cells.map((v, c) => <Cell key={`${r.d}-${c}`} x={TCX[c]} y={TCY(r.d - 1)} v={v} t={r.t[c]} muted={r.muted} color={c === 0 ? VIO : c === 3 ? OK : GRN} />))}
  </>
);

// ---------- layouts ----------
const BIGT: Tr = { ox: 900, oy: 820, dx: 250, dy: 68 };
const SMALL: Tr = { ox: 230, oy: 820, dx: 130, dy: 36 };
const NOW: [number, number, number, number] = [-100, -100, -100, -100];
const MUT = '#8d9ab3';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = sq(scene, 0, 'two five seven nine');
  const ds = [2, 5, 7, 9];
  return (
    <>
      <Trail g={BIGT} />
      <Flags g={BIGT} digits={ds} times={d} />
      {[0, 1, 2].map((i) => {
        const m = midTop(BIGT, i, ds[i], ds[i + 1]);
        return TAG(f, `u${i}`, m[0] + 50, m[1] + 6, d[i + 1] + 4, '↑', GRN);
      })}
      <Chip x={60} y={300} start={wf(scene, 0, 'every digit')} color={GRN} soft size={52}>higher than the last one</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'eighty four'), wf(scene, 3, 'one hundred twenty'), wf(scene, 3, 'one hundred twenty', 0, 0, 1), wf(scene, 3, 'two hundred ten'), wf(scene, 3, 'two hundred fifty')];
  return (
    <>
      <Trail g={SMALL} labels="ends" />
      <Flags g={SMALL} digits={[2, 5, 7, 9]} times={NOW} />
      <Tiles digits={[2, 5, 7, 9]} cx={1250} y={500} hot={wf(scene, 1, 'like that')} />
      <QCard w={1800} sz={50} m1={wf(scene, 2, 'larger than')} m2={wf(scene, 1, 'like that')} />
      <ChoiceRow x={120} y={330} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Tr = { ...SMALL, oy: 790 };
  const fl = sq(scene, 0, 'two five five nine');
  const tUp = wf(scene, 0, 'goes up'), tFlat = wf(scene, 0, 'flat step');
  const zero = wf(scene, 1, 'zero'), cant = wf(scene, 1, 'and it');
  const third = f < fl[2] + 7 ? 7 : 5;
  const mm = midTop(g, 0, 2, 5), m2 = midTop(g, 2, 5, 9), m1 = midTop(g, 1, 5, 5);
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={316} size={48} />
      <Trail g={g} labels="ends" />
      <Svg>
        {f < fl[2] && edgeEl(f, 'b0', [TXk(g, 1) + PW / 2, TYd(g, 5)], [TXk(g, 2) + PW / 2, TYd(g, 7)], -100, GRN)}
        {f < fl[2] && edgeEl(f, 'c0', [TXk(g, 2) + PW / 2, TYd(g, 7)], [TXk(g, 3) + PW / 2, TYd(g, 9)], -100, GRN)}
        {edgeEl(f, 'a', [TXk(g, 0) + PW / 2, TYd(g, 2)], [TXk(g, 1) + PW / 2, TYd(g, 5)], -100, GRN)}
        {f >= fl[2] && edgeEl(f, 'b', [TXk(g, 1) + PW / 2, TYd(g, 5)], [TXk(g, 2) + PW / 2, TYd(g, 5)], tFlat, RED, 10)}
        {edgeEl(f, 'c', [TXk(g, 2) + PW / 2, TYd(g, 5)], [TXk(g, 3) + PW / 2, TYd(g, 9)], fl[3] - 6, GRN)}
        {flagEl(f, 'f0', g, 0, 2, -100, { text: '2', op: f >= zero ? 0.3 : 1 })}
        {flagEl(f, 'f1', g, 1, 5, -100, { text: '5' })}
        {flagEl(f, 'f2', g, 2, f < fl[2] ? 7 : 7 - (7 - 5) * Math.min(1, ease(f, fl[2], 14)), -100, { text: String(third), fill: f >= fl[2] + 10 ? RED : GRN })}
        {flagEl(f, 'f3', g, 3, 9, -100, { text: '9' })}
        {flagEl(f, 'z', g, 0, 0, zero, { text: '0', fill: '#fff', stroke: RED, color: RED })}
        {f >= cant && (
          <g opacity={ease(f, cant, 8)}>
            <line x1={TXk(g, 0) - 6} y1={TYd(g, 0) - 38} x2={TXk(g, 0) + PW + 6} y2={TYd(g, 0) + 38} stroke={RED} strokeWidth={9} strokeLinecap="round" />
            <line x1={TXk(g, 0) + PW + 6} y1={TYd(g, 0) - 38} x2={TXk(g, 0) - 6} y2={TYd(g, 0) + 38} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </g>
        )}
      </Svg>
      {TAG(f, 'u1', mm[0] + 14, mm[1] + 8, tUp, '↑', GRN)}
      {f < fl[2] && TAG(f, 'u3', midTop(g, 1, 5, 7)[0] + 14, midTop(g, 1, 5, 7)[1] + 8, tUp + 4, '↑', GRN)}
      {TAG(f, 'u2', m2[0] + 40, m2[1] + 8, tUp + 8, '↑', GRN)}
      {TAG(f, 'fl', m1[0], m1[1] - 80, tFlat, '✗', RED)}
      <Chip x={800} y={470} start={tUp} color={GRN} soft size={50}>every step goes up {'↑'}</Chip>
      <Chip x={800} y={585} start={tFlat} color={RED} soft size={50}>a flat step is out</Chip>
      <Chip x={800} y={700} start={zero} color={VIO} soft size={50}>first digit {'≠'} 0</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={318} size={48} />
    <Trail g={SMALL} labels="ends" />
    <Flags g={SMALL} digits={[2, 5, 7, 9]} times={NOW} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the sets ----------
const Sets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L1 = at(scene, 1);
  const pk = sq(scene, 0, 'eight three nine five');
  const picks = [8, 3, 9, 5];
  const lights: Light[] = pk.map((t, i) => ({ t, v: picks.slice(0, i + 1) }));
  const cl = sq(scene, 1, 'three five eight nine');
  const MID: Tr = { ox: 760, oy: 828, dx: 230, dy: 46 };
  const ds = [3, 5, 8, 9];
  const swap = cl[0];
  return (
    <>
      <Strip x={401} y={135} digits={[1, 2, 3, 4, 5, 6, 7, 8, 9]} lights={lights} bw={110} bh={90} size={56} />
      <Tiles digits={picks} cx={960} y={300} scale={0.7} times={pk} end={swap} />
      <Tiles digits={ds} cx={960} y={300} scale={0.7} start={swap} color={GRN} />
      <Trail g={MID} start={L1} />
      <Flags g={MID} digits={ds} times={cl} />
      <Chip x={1180} y={232} start={wf(scene, 1, 'any other')} end={L2} color={RED} soft size={50}>other orders step down</Chip>
      <Chip x={1260} y={250} start={wf(scene, 2, 'exactly one')} color={GRN} size={56}>1 set = 1 number</Chip>
    </>
  );
};

// ---------- solution 1: the count ----------
const Count: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const fill = sq(scene, 0, 'nine eight seven six');
  const vals = ['9', '8', '7', '6'];
  const t24 = sq(scene, 2, 'four three two one', 'picked in');
  const tOrd = wf(scene, 2, 'twenty four orders');
  const t126 = wf(scene, 4, 'one hundred twenty six');
  const end = lineEnd(scene, 4);
  const ords = [[3, 5, 8, 9], [8, 3, 9, 5], [5, 9, 3, 8], [9, 8, 5, 3]];
  const s0 = wf(scene, 2, 'same four');
  return (
    <>
      {vals.map((v, i) => <Slot key={i} x={360 + 210 * i} y={140} w={170} h={130} size={72} states={[{ t: fill[i], v, c: GRN, dash: false }]} />)}
      <EqSplit x={360} y={300} size={64} parts={[[T`9`, L1 + 2], [T`\times 8`, L1 + 4], [T`\times 7`, L1 + 6], [T`\times 6`, L1 + 8], [T`= 3024`, wf(scene, 1, 'three thousand')]]} />
      <EqSplit x={360} y={410} size={64} parts={[[T`4`, t24[0]], [T`\times 3`, t24[1]], [T`\times 2`, t24[2]], [T`\times 1`, t24[3]], [T`= 24`, tOrd]]} />
      {ords.map((o, i) => <Tiles key={i} digits={o} cx={1400} y={380} scale={0.8} start={s0 + i * 36} end={i === 3 ? L3 : s0 + (i + 1) * 36 + 4} />)}
      <Label x={1400} y={512} start={s0} end={L3} size={48} color={MUT}>same 4 digits, new order</Label>
      <Eq x={360} y={520} size={64} start={L3 + 20} end={t126} tex={T`3024 \div 24 =\;?`} />
      <Eq x={360} y={520} size={64} start={t126} tex={T`3024 \div 24 = ${gc(126)}`} />
      <ChoiceRow x={120} y={690} size={54} greenAt={wf(scene, 4, 'choice')} />
      <Confetti x={1700} y={540} start={end} seed={5} />
      <Badge x={1700} y={540} value="126" start={t126} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: fix the second digit ----------
const SX = (k: number) => 100 + 190 * k;
const SY = 150;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SOL: Pick<SS, 'c' | 'fill' | 'tc' | 'dash'> = { c: VIO, fill: VIO, tc: '#fff', dash: false };
const FIRST: Pick<SS, 'c' | 'dash'> = { c: GRN, dash: false };
const ABOVE: Pick<SS, 'c' | 'dash'> = { c: VIO, dash: true };

const Sol2: SceneComponent = ({ scene }) => {
  const sd = wf(scene, 0, 'second digit'), one = wf(scene, 0, "can't be one"), below = wf(scene, 0, 'below one');
  const s2 = wf(scene, 1, "it's two"), f1 = wf(scene, 1, 'must be one'), l2 = wf(scene, 1, 'last two'), t39 = wf(scene, 1, 'three to nine');
  const e0 = sq(scene, 2, 'seven six'), over = wf(scene, 2, 'over two'), t21 = wf(scene, 2, 'twenty one');
  const s3 = wf(scene, 3, "it's three"), two = wf(scene, 3, 'two first'), t49 = wf(scene, 3, 'four to nine'), sixd = wf(scene, 3, 'six digits'), t15 = wf(scene, 3, 'fifteen'), t30 = wf(scene, 3, "that's thirty", 1);
  const f = useCurrentFrame();
  return (
    <>
      <Slot x={SX(0)} y={SY} w={150} h={110} start={sd} states={[{ t: sd, v: '?', c: GRN, dash: true }, { t: f1, v: '1', ...FIRST }, { t: two, v: '1–2', ...FIRST }]} />
      <Slot x={SX(1)} y={SY} w={150} h={110} start={sd} states={[
        { t: sd, v: '?', c: VIO, dash: true }, { t: one, v: '1', c: RED, dash: false }, { t: one + 16, v: '1', c: RED, dash: false, x: true },
        { t: s2, v: '2', ...SOL }, { t: s3, v: '3', ...SOL }]} />
      <Slot x={SX(2)} y={SY} w={150} h={110} start={l2} states={[{ t: l2, v: '?', ...ABOVE }]} />
      <Slot x={SX(3)} y={SY} w={150} h={110} start={l2} states={[{ t: l2, v: '?', ...ABOVE }]} />
      <Svg>
        {f >= below && <line x1={SX(0)} y1={274} x2={SX(0) + 150} y2={274} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, below, 8)} />}
        {f >= l2 && <line x1={SX(2)} y1={274} x2={SX(3) + 150} y2={274} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, l2, 8)} />}
      </Svg>
      <Label x={SX(0) + 75} y={285} start={below} size={48} color={GRN} weight={900}>below</Label>
      <Label x={(SX(2) + SX(3) + 150) / 2} y={285} start={l2} size={48} color={VIO} weight={900}>above</Label>
      <Strip x={100} y={370} digits={range(1, 9)} start={sd} lights={[
        { t: one, r: [1] }, { t: s2, s: [2] }, { t: f1, s: [2], g: [1] }, { t: t39, s: [2], g: [1], v: range(3, 9) },
        { t: s3, s: [3] }, { t: two, s: [3], g: [1, 2] }, { t: t49, s: [3], g: [1, 2], v: range(4, 9) }]} />
      <EqSplit x={100} y={500} size={60} parts={[[T`7`, e0[0]], [T`\times 6`, e0[1]], [T`\div 2`, over], [T`= 21`, t21]]} />
      <EqSplit x={100} y={600} size={60} parts={[[T`6`, sixd], [T`\times 5`, sixd + 6], [T`\div 2`, sixd + 12], [T`= 15`, t15]]} />
      <EqSplit x={100} y={700} size={60} parts={[[T`2`, wf(scene, 3, 'pairs')], [T`\times 15`, wf(scene, 3, 'pairs', 0, 6)], [T`= 30`, t30]]} />
      <Table head={sd} rows={[
        { d: 2, cells: [2, 1, 21, 21], t: [s2, f1, t21, t21 + 6] },
        { d: 3, cells: [3, 2, 15, 30], t: [s3, two, t15, t30] }]} />
    </>
  );
};

const Sol2Rest: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const d4 = wf(scene, 0, 'second digit four', 2), a3 = wf(scene, 0, 'three first'), p10 = wf(scene, 0, 'ten pairs'), t30 = wf(scene, 0, 'thirty again');
  const d5 = wf(scene, 1, 'second digit five', 2), a4 = wf(scene, 1, 'four times'), p6 = wf(scene, 1, 'times six', 1), t24 = wf(scene, 1, 'twenty four');
  const d6 = wf(scene, 1, 'second digit six', 2), a5 = wf(scene, 1, 'five times'), p3 = wf(scene, 1, 'times three', 1), t15 = wf(scene, 1, 'is fifteen', 1);
  const d7 = wf(scene, 2, 'second digit seven', 2), a6 = wf(scene, 2, 'six first'), p1 = wf(scene, 2, 'eight and nine'), t6 = wf(scene, 2, "that's six", 1);
  const d8 = wf(scene, 3, 'an eight'), j1 = wf(scene, 3, 'digit above'), need = wf(scene, 3, 'need two'), stop = wf(scene, 3, 'stop at seven');
  const sm = sq(scene, 4, 'twenty one thirty thirty twenty four fifteen six');
  const t126 = wf(scene, 4, 'twenty six'), add = wf(scene, 4, 'add up');
  const f = useCurrentFrame();
  return (
    <>
      <Slot x={SX(0)} y={SY} w={150} h={110} end={L4} states={[
        { t: a3, v: '1–3', ...FIRST }, { t: a4, v: '1–4', ...FIRST }, { t: a5, v: '1–5', ...FIRST }, { t: a6, v: '1–6', ...FIRST }, { t: d8, v: '1–7', ...FIRST }]} />
      <Slot x={SX(1)} y={SY} w={150} h={110} end={L4} states={[
        { t: d4, v: '4', ...SOL }, { t: d5, v: '5', ...SOL }, { t: d6, v: '6', ...SOL }, { t: d7, v: '7', ...SOL }, { t: d8, v: '8', ...SOL }]} />
      <Slot x={SX(2)} y={SY} w={150} h={110} end={L4} states={[{ t: d4, v: '?', ...ABOVE }, { t: j1, v: '9', c: VIO, dash: false }]} />
      <Slot x={SX(3)} y={SY} w={150} h={110} end={L4} states={[{ t: d4, v: '?', ...ABOVE }, { t: need, v: '?', c: RED, dash: false, x: true }]} />
      <Strip x={100} y={370} digits={range(1, 9)} start={d4} end={L4} lights={[
        { t: d4, s: [4] }, { t: a3, s: [4], g: range(1, 3) }, { t: p10, s: [4], g: range(1, 3), v: range(5, 9) },
        { t: d5, s: [5] }, { t: a4, s: [5], g: range(1, 4), v: range(6, 9) },
        { t: d6, s: [6] }, { t: a5, s: [6], g: range(1, 5), v: range(7, 9) },
        { t: d7, s: [7] }, { t: a6, s: [7], g: range(1, 6), v: [8, 9] },
        { t: d8, s: [8], g: range(1, 7) }, { t: j1, s: [8], g: range(1, 7), v: [9] }]} />
      <Label x={SX(2) + 170} y={SY + 150} start={need} end={L4} size={48} color={RED} weight={900}>need two!</Label>
      <Table head={-100} rows={[
        { d: 2, cells: [2, 1, 21, 21], t: NOW },
        { d: 3, cells: [3, 2, 15, 30], t: NOW },
        { d: 4, cells: [4, 3, 10, 30], t: [d4, a3, p10, t30] },
        { d: 5, cells: [5, 4, 6, 24], t: [d5, a4, p6, t24] },
        { d: 6, cells: [6, 5, 3, 15], t: [d6, a5, p3, t15] },
        { d: 7, cells: [7, 6, 1, 6], t: [d7, a6, p1, t6] },
        { d: 8, cells: [8, 7, 0, 0], t: [d8, j1, need, need + 8], muted: true }]} />
      {f >= stop && <div style={{ position: 'absolute', left: TCX[0] - 10, top: TCY(7) + 34, width: TCX[3] + 190 - TCX[0] + 20, height: 10, borderRadius: 5, background: RED, opacity: ease(f, stop, 8) * (1 - ease(f, L4 - 10, 8)) }} />}
      {f >= add && <div style={{ position: 'absolute', left: TCX[3] - 12, top: TCY(0) - 10, width: 214, height: 85 * 7 + 100, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${OK}`, opacity: ease(f, add, 10) }} />}
      <EqSplit x={100} y={260} size={60} parts={[[T`21`, sm[0]], [T`+ 30`, sm[2]], [T`+ 30`, sm[3]]]} />
      <EqSplit x={100} y={360} size={60} lastColor={OK} parts={[[T`+ 24`, sm[4]], [T`+ 15`, sm[6]], [T`+ 6`, sm[7]], [T`= 126`, t126]]} />
      <Card x={100} y={560} w={840} h={210} start={L5} color={GRN} />
      <Label x={520} y={600} start={L5} size={56} weight={900} w={760}>Check the big division with small numbers</Label>
    </>
  );
};

// ---------- traps: one red card each ----------
const TrapCard: React.FC<{ from: number; to?: number; head: string; t: number; children: React.ReactNode }> = ({ from, to = INF, head, t, children }) => (
  <>
    <Card x={100} y={140} w={1720} h={680} start={from} end={to} />
    <Chip x={140} y={170} start={t} end={to} color={RED} size={56}>{head}</Chip>
    <Win from={from} to={to}>{children}</Win>
  </>
);
const DIG10 = range(0, 9);
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const n = sq(scene, 0, 'nine eight seven six');
  const four = wf(scene, 0, 'four digits');
  const zero = wf(scene, 1, 'a zero', 1), out = wf(scene, 1, 'four digits');
  const rs = wf(scene, 2, 'really just'), short = wf(scene, 2, "too short");
  const th = wf(scene, 3, 'one hundred twenty', 0, 10), zr = wf(scene, 3, 'zero allowed');
  const clim = wf(scene, 4, 'once climbing'), fall = wf(scene, 4, 'once falling'), twice = wf(scene, 4, 'twice');
  const g9 = range(1, 9);
  return (
    <>
      <TrapCard from={0} to={L1} head="A  84" t={wf(scene, 0, 'eighty four')}>
        {[0, 1, 2].map((i) => <Slot key={i} x={300 + 200 * i} y={300} w={160} h={130} size={72} states={[{ t: n[i], v: String(9 - i), c: GRN, dash: false }]} />)}
        <Slot x={900} y={300} w={160} h={130} size={72} start={four} states={[{ t: four, v: '?', c: RED, dash: false, x: true }]} />
        <EqSplit x={300} y={500} size={64} parts={[[T`9`, n[0]], [T`\times 8`, n[1]], [T`\times 7`, n[2]], [T`\div 6`, n[3]], [T`= 84`, n[3] + 8]]} />
        <Label x={300} y={610} center={false} start={n[3]} size={50} color={MUT}>3 digits: 3 × 2 × 1 = 6 orders</Label>
        <Label x={1300} y={335} start={four} size={52} color={RED} weight={900}>only 3 digits</Label>
      </TrapCard>
      <TrapCard from={L1} to={L3} head="D  210" t={L1 + wf(scene, 1, 'two hundred ten') - L1}>
        <Win from={L1} to={L2}>
          <Strip x={430} y={300} digits={DIG10} start={L1 + 4} bw={94} bh={94} lights={[{ t: zero, g: g9, r: [0] }]} />
          <Label x={960} y={470} start={out} size={60} weight={900}>4 digits out of 10</Label>
          <Chip x={960} y={600} center start={zero + 10} color={RED} soft size={52}>zero allowed</Chip>
        </Win>
        <Win from={L2} to={L3}>
          <Tiles digits={[0, 3, 5, 8]} cx={960} y={290} redIdx={0} />
          <Eq x={960} y={520} center size={72} start={rs} tex={T`${rc('0')}358 = 358`} />
          <Chip x={960} y={680} center start={short} color={RED} size={56}>too short</Chip>
        </Win>
      </TrapCard>
      <TrapCard from={L3} to={L4} head="B  120" t={wf(scene, 3, 'one hundred twenty')}>
        {[0, 1, 2].map((i) => <Slot key={i} x={680 + 200 * i} y={290} w={160} h={130} size={72} start={th + i * 4} states={[{ t: th + i * 4, v: '?', c: GRN, dash: true }]} />)}
        <Strip x={430} y={470} digits={DIG10} start={zr} bw={94} bh={94} lights={[{ t: zr, g: g9, r: [0] }]} />
        <Chip x={960} y={640} center start={zr} color={RED} soft size={52}>3 digits, zero allowed</Chip>
      </TrapCard>
      <TrapCard from={L4} head="E  252" t={wf(scene, 4, 'two hundred fifty')}>
        <Tiles digits={[3, 5, 8, 9]} cx={560} y={300} scale={0.9} start={wf(scene, 4, 'two hundred fifty', 0, 10)} color={GRN} />
        <Tiles digits={[9, 8, 5, 3]} cx={1360} y={300} scale={0.9} start={fall - 10} color={VIO} />
        <Label x={560} y={470} start={clim} size={56} color={GRN} weight={900}>{'↑'} climbing</Label>
        <Label x={1360} y={470} start={fall} size={56} color={VIO} weight={900}>{'↓'} falling</Label>
        <Eq x={960} y={600} center size={72} start={twice} tex={T`126 + 126 = 252`} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VT7: Tr = { ox: 200, oy: 820, dx: 230, dy: 50 };
const VT7S: Tr = { ox: 150, oy: 820, dx: 120, dy: 36 };
const VQ = 'How many seven-digit numbers have each digit larger than the digit to its left?';
// no ruler and uneven steps, so the ? flags can't be read as digits (1234567)
const QH = [1.2, 1.9, 3.1, 3.8, 5.2, 5.9, 7.3];
const SevenEmpty: React.FC<{ g: Tr; t: number }> = ({ g, t }) => {
  const f = useCurrentFrame();
  return <Svg>{QH.map((h, k) => flagEl(f, `q${k}`, g, k, h, t + k * 4, emptyFlag))}</Svg>;
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50}>{VQ}</QCard>
    <Trail g={VT7} cols={7} labels="none" />
    <SevenEmpty g={VT7} t={wf(scene, 0, 'seven digit')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48}>{VQ}</QCard>
    <Trail g={VT7S} cols={7} labels="none" />
    <SevenEmpty g={VT7S} t={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const keep = wf(scene, 1, 'to keep'), leave = wf(scene, 1, 'leave out');
  const kept = [1, 2, 4, 5, 6, 8, 9];
  const e = sq(scene, 2, 'nine eight');
  const t72 = wf(scene, 2, 'seventy two'), half = wf(scene, 2, 'take half');
  const t36 = wf(scene, 3, 'thirty six');
  return (
    <>
      {kept.map((v, i) => <Slot key={i} x={480 + 140 * i} y={140} w={120} h={110} size={64} start={0} states={[{ t: 0, v: '?', c: GRN, dash: true }, { t: keep + i * 4, v: String(v), c: GRN, dash: false }]} />)}
      <Strip x={462} y={290} digits={range(1, 9)} start={wf(scene, 0, 'from one')} bw={100} bh={100} size={60} lights={[{ t: leave, g: kept, r: [3, 7] }]} />
      <Chip x={462} y={420} start={leave} color={VIO} soft size={52}>leave out 2</Chip>
      <EqSplit x={960} y={540} center size={72} parts={[[T`9`, e[0]], [T`\times 8`, e[1]], [T`= 72`, t72]]} />
      <Eq x={960} y={650} center size={72} start={half} end={t36} tex={T`72 \div 2 =\;?`} />
      <Eq x={960} y={650} center size={72} start={t36} tex={T`72 \div 2 = ${gc(36)}`} />
      <Confetti x={1700} y={600} start={end} seed={7} />
      <Badge x={1700} y={600} value="36" start={t36} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const snap = wf(scene, 0, 'one order');
  return (
    <>
      <Win from={0} to={L2}>
        <Tiles digits={[8, 3, 9, 5]} cx={960} y={260} end={snap} start={wf(scene, 0, 'big idea')} />
        <Tiles digits={[3, 5, 8, 9]} cx={960} y={260} start={snap} color={GRN} />
        <Label x={960} y={450} start={snap} size={56} color={GRN} weight={900}>one order climbs</Label>
        <Chip x={960} y={600} center start={wf(scene, 1, 'forget')} color={GRN} size={64}>1 set = 1 number</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sets: Sets,
  count: Count,
  sol2: Sol2,
  'sol2-rest': Sol2Rest,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: flags 2 5 7 9 climbing the trail, below them an empty trail with four ? flags. No answer, no choices, no count.
export const Thumb: React.FC = () => {
  const row = (oy: number, digits: (number | null)[]) => {
    const g: Tr = { ox: 60, oy, dx: 150, dy: 28 };
    const f = 1000;
    return (
      <g>
        <line x1={30} x2={720} y1={oy} y2={oy} stroke="#a9c9b8" strokeWidth={10} strokeLinecap="round" />
        {digits.slice(1).map((d, i) => (d === null || digits[i] === null ? null : <line key={i} x1={TXk(g, i) + PW / 2} y1={TYd(g, digits[i] as number)} x2={TXk(g, i + 1) + PW / 2} y2={TYd(g, d)} stroke={GRN} strokeWidth={10} strokeLinecap="round" />))}
        {digits.map((d, i) => flagEl(f, `t${i}`, g, i, d ?? i + 2, -1, d === null ? emptyFlag : { text: String(d) }))}
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Always', <span key="g" style={{ color: RED }}>Going Up</span>]}>
      <svg width={740} height={760} viewBox="0 0 740 760">
        {row(330, [2, 5, 7, 9])}
        {row(700, [null, null, null, null])}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
