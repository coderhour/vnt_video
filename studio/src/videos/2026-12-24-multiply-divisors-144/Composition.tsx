import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-multiply-divisors-144';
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
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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
          {typeof t === 'string' ? <Tex tex={i > 0 && /^\s*(\+|=|\\times)/.test(t) ? `{}${t}` : /(\\times|\+|=)\s*$/.test(t) ? `${t}{}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;


// ---------- vocabulary ----------
const TEAL = GRN;
const X_ = vc('x');
const Y_ = vc('y');
const TEALSOFT = 'rgba(12, 194, 129, 0.14)';
const PX = 1100; // right panel x
const w = wf;
const LET = ['A', 'B', 'C', 'D', 'E'];

const Box: React.FC<{ x: number; y: number; color: string; parts: Part[]; size?: number; end?: number }> = ({ x, y, color, parts, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const p = pop(f, parts[0][1]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', padding: '6px 28px', border: `6px solid ${color}`, borderRadius: 24, background: '#fff', transform: `scale(${Math.min(1, p)})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};

// ---------- the question card ----------
/** Mark switches the weight when it starts: hold its final weight and padding from the first frame, so the card never re-wraps. */
const mk = (f: number, on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : f <= on ? <span style={{ padding: '0 4px', fontWeight: 800 }}>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w: ww, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The {mk(f, m1, 'product of all the positive divisors of 144')} equals {mk(f, m2, <Tex tex={T`2^{${X_}} \times 3^{${Y_}}`} size={sz} />)}. <span style={{ whiteSpace: 'nowrap' }}>What is {mk(f, m3, <Tex tex={T`${X_} + ${Y_}`} size={sz} />)}?</span>
    </div>
  );
};
const CHOICES = ['6', '15', '30', '45', '90'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the treasure chest ----------
const Chest: React.FC<{ qAt: number; labAt: number; k?: number }> = ({ qAt, labAt, k = 0 }) => {
  const f = useCurrentFrame();
  const lab = ease(f, labAt, 10) * (1 - Math.min(1, k * 2));
  const q = pop(f, qAt);
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 520px', transform: `translate(${720 * k}px, ${-220 * k}px) scale(${1 - 0.6 * k})` }}>
      <div style={{ position: 'absolute', left: 560, top: 330, width: 800, height: 260, borderRadius: '0 0 36px 36px', background: '#b9824a', border: '6px solid #7d5428', boxSizing: 'border-box', boxShadow: '0 12px 36px rgba(30,40,80,0.18)' }} />
      <div style={{ position: 'absolute', left: 560, top: 210, width: 800, height: 130, borderRadius: '90px 90px 0 0', background: '#a06f3a', border: '6px solid #7d5428', boxSizing: 'border-box' }} />
      {[590, 1290].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: 238, width: 40, height: 352, background: '#f0b73b', opacity: 0.9 }} />)}
      <div style={{ position: 'absolute', left: 560, top: 440, width: 800, textAlign: 'center', fontSize: 48, fontWeight: 900, color: '#fff', opacity: lab, whiteSpace: 'nowrap' }}>divisors of 144, multiplied</div>
      <div style={{ position: 'absolute', left: 904, top: 284, width: 112, height: 112, borderRadius: '50%', background: '#f5c04a', border: '7px solid #b97d10', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: '#7d5428', transform: `scale(${Math.min(1.1, q)})` }}>?</div>
    </div>
  );
};

// ---------- the factor table ----------
type Cfg = { nc: number; nr: number; cw: number; ch: number; gap: number; ox: number; oy: number; rb: number };
const MAIN: Cfg = { nc: 5, nr: 3, cw: 150, ch: 128, gap: 14, ox: 240, oy: 260, rb: 3 };
const VAR: Cfg = { nc: 3, nr: 3, cw: 150, ch: 124, gap: 14, ox: 240, oy: 290, rb: 5 };
const gx = (g: Cfg, c: number) => g.ox + c * (g.cw + g.gap);
const gy = (g: Cfg, r: number) => g.oy + r * (g.ch + g.gap);
const gW = (g: Cfg) => g.nc * g.cw + (g.nc - 1) * g.gap;
const gH = (g: Cfg) => g.nr * g.ch + (g.nr - 1) * g.gap;
const val = (g: Cfg, c: number, r: number) => 2 ** c * g.rb ** r;

type Pill = { n: number; base: number; color: string; at: number } | null;
const FTable: React.FC<{
  g: Cfg; gridAt?: number; colAt?: (c: number) => number; rowAt?: (r: number) => number; cellAt?: (c: number, r: number) => number;
  lift?: boolean; cellStyle?: (c: number, r: number, f: number) => React.CSSProperties; pill?: (c: number, r: number) => Pill; end?: number;
}> = ({ g, gridAt = -100, colAt = () => -100, rowAt = () => -100, cellAt = () => -100, lift = false, cellStyle, pill, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: g.nc }, (_, c) => (
        <div key={`h${c}`} style={{ position: 'absolute', left: gx(g, c), top: g.oy - 136, width: g.cw, textAlign: 'center', opacity: ease(f, colAt(c), 8), transform: `translateY(${(1 - ease(f, colAt(c), 10)) * 12}px)`, color: TEAL, fontWeight: 900, lineHeight: 1.05 }}>
          <div style={{ fontSize: 60 }}>{2 ** c}</div>
          <div style={{ fontSize: 50, opacity: 0.85 }}><Tex tex={T`2^{${c}}`} size={50} color={TEAL} /></div>
        </div>
      ))}
      {Array.from({ length: g.nr }, (_, r) => (
        <div key={`r${r}`} style={{ position: 'absolute', left: g.ox - 196, top: gy(g, r), width: 178, height: g.ch, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: ease(f, rowAt(r), 8), transform: `translateX(${(1 - ease(f, rowAt(r), 10)) * -14}px)`, color: VIO, fontWeight: 900, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 60 }}>× {g.rb ** r}</div>
          <div style={{ fontSize: 50, opacity: 0.85 }}><Tex tex={T`${g.rb}^{${r}}`} size={50} color={VIO} /></div>
        </div>
      ))}
      {Array.from({ length: g.nr }, (_, r) => Array.from({ length: g.nc }, (_, c) => {
        const at0 = cellAt(c, r);
        const shown = f >= at0;
        const extra = cellStyle ? cellStyle(c, r, f) : {};
        const b = pill ? pill(c, r) : null;
        return (
          <div key={`${c}-${r}`} style={{ position: 'absolute', left: gx(g, c), top: gy(g, r), width: g.cw, height: g.ch, boxSizing: 'border-box', borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: lift ? 'flex-start' : 'center', paddingTop: lift ? 4 : 0,
            opacity: ease(f, gridAt, 10), background: shown ? '#fff' : 'rgba(255,255,255,0.35)', border: shown ? '4px solid #cfd4e2' : '4px dashed #d6dae6', boxShadow: shown ? '0 4px 14px rgba(30,40,80,0.08)' : 'none', ...extra }}>
            {shown && <div style={{ fontSize: lift ? 52 : 56, fontWeight: 900, lineHeight: lift ? 1 : 1.1, transform: `scale(${Math.min(1.08, pop(f, at0))})` }}>{val(g, c, r)}</div>}
            {b && f >= b.at && (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 4, display: 'flex', justifyContent: 'center' }}>
                <div style={{ height: 58, padding: '6px 18px 0', boxSizing: 'border-box', borderRadius: 29, lineHeight: 1, background: b.color, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, b.at))})` }}>
                  <Tex tex={T`${b.base}^{${b.n}}`} size={48} color="#fff" />
                </div>
              </div>
            )}
          </div>
        );
      }))}
    </div>
  );
};
/** A scanner bar over one column / row, sliding between [frame, index] keys. */
const Scan: React.FC<{ g: Cfg; dir: 'col' | 'row'; keys: [number, number][]; color: string; start?: number; end?: number }> = ({ g, dir, keys, color, start = keys[0][0], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let idx = keys[0][1];
  for (let i = 1; i < keys.length; i++) idx = idx + (keys[i][1] - idx) * ease(f, keys[i][0] - 10, 12);
  const common = { position: 'absolute' as const, boxSizing: 'border-box' as const, borderRadius: 26, border: `6px solid ${color}`, background: color === TEAL ? TEALSOFT : VT, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) };
  return dir === 'col'
    ? <div style={{ ...common, left: g.ox + idx * (g.cw + g.gap) - 10, top: g.oy - 6, width: g.cw + 20, height: gH(g) + 12 }} />
    : <div style={{ ...common, left: g.ox - 10, top: g.oy + idx * (g.ch + g.gap) - 6, width: gW(g) + 20, height: g.ch + 12 }} />;
};
const Tag: React.FC<{ x: number; y: number; w?: number; size?: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, w: ww = 150, size = 48, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.12, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 10}px)` }}>{children}</div>
  );
};
const Brace: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; down?: boolean }> = ({ x1, y1, x2, y2, color, start, down = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const horiz = y1 === y2;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={p}>
      <g stroke={color} strokeWidth={7} fill="none" strokeLinecap="round">
        {horiz ? <path d={down ? `M${x1},${y1 - 14} L${x1},${y1} L${x2},${y1} L${x2},${y1 - 14}` : `M${x1},${y1 + 14} L${x1},${y1} L${x2},${y1} L${x2},${y1 + 14}`} /> : <path d={`M${x1 - 14},${y1} L${x1},${y1} L${x1},${y2} L${x1 - 14},${y2}`} />}
      </g>
    </svg>
  );
};

// ---------- the half-turn: each factor and its partner ----------
type PairDef = [number, number, number, number];
const PCOL = [TEAL, VIO, AMB, '#2f8bff', '#e254a8', '#6b7a99', '#e0662f'];
const pairOf = (pairs: PairDef[], c: number, r: number) => pairs.findIndex(([a, b, d, e]) => (a === c && b === r) || (d === c && e === r));
const halfStyle = (pairs: PairDef[], glowAt: number[], mid: [number, number], midAt: number, end: number) => (c: number, r: number, f: number): React.CSSProperties => {
  if (f >= end) return {};
  if (c === mid[0] && r === mid[1]) return f >= midAt ? { border: `6px solid ${AMB}`, background: `${AMB}30` } : {};
  const k = pairOf(pairs, c, r);
  return k >= 0 && f >= glowAt[k] ? { border: `6px solid ${PCOL[k]}`, background: `${PCOL[k]}22` } : {};
};
/** The "× partner" tag in the lower half of each cell of a pair. */
const HalfTags: React.FC<{ g: Cfg; pairs: PairDef[]; firstAt: number[]; glowAt: number[]; mid: [number, number]; midAt: number; end: number }> = ({ g, pairs, firstAt, glowAt, mid, midAt, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const tag = (c: number, r: number, pc: number, pr: number, at0: number, col: string, key: string) => {
    if (f < at0) return null;
    return (
      <div key={key} style={{ position: 'absolute', left: gx(g, c) + 7, top: gy(g, r) + g.ch - 54, width: g.cw - 14, height: 50, boxSizing: 'border-box', borderRadius: 18, border: `3px solid ${col}`, background: '#fff', color: col, fontSize: 48, fontWeight: 900, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, at0)})` }}>
        ×{val(g, pc, pr)}
      </div>
    );
  };
  return (
    <>
      {pairs.map(([a, b, c2, d], k) => {
        const col = f >= glowAt[k] ? PCOL[k] : '#8d9ab3';
        return [tag(a, b, c2, d, firstAt[k], col, `a${k}`), tag(c2, d, a, b, firstAt[k], col, `b${k}`)];
      })}
      {tag(mid[0], mid[1], mid[0], mid[1], midAt, AMB, 'mid')}
    </>
  );
};

/** The line from 1 to its partner 144: around the outside of the table, over no number. */
const PairLink: React.FC<{ g: Cfg; start: number }> = ({ g, start }) => {
  const f = useCurrentFrame();
  const x = g.ox - 32, y = g.oy + g.ch / 2, b = g.oy + gH(g) + 40, e = gx(g, g.nc - 1) + g.cw / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${g.ox - 4} ${y} Q ${x} ${y} ${x} ${y + 34} L ${x} ${b - 34} Q ${x} ${b} ${x + 34} ${b} L ${e - 34} ${b} Q ${e} ${b} ${e} ${b - 32}`} fill="none" stroke="#8d9ab3" strokeWidth={8} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - ease(f, start, 30))} />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.max(0, Math.sin(f / 9));
  const shake = Math.sin(f * 2.6) * 5 * pulse;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translateX(${shake}px) rotate(${shake * 0.12}deg)`, transformOrigin: '960px 400px' }}>
      <Chest qAt={w(scene, 0, 'hiding')} labAt={w(scene, 0, 'divisor')} />
    </div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [w(scene, 3, 'six'), w(scene, 3, 'fifteen'), w(scene, 3, 'thirty'), w(scene, 3, 'forty-five'), w(scene, 3, 'ninety')];
  return (
    <>
      <Chest qAt={-100} labAt={-100} k={k} />
      <QCard w={1360} sz={52} y={150} m1={w(scene, 1, 'multiply')} m2={w(scene, 2, 'two')} m3={w(scene, 2, 'what')} />
      <ChoiceRow x={60} y={440} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const blob = ease(f, w(scene, 1, 'giant'), 20);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={355} size={48} />
      {/* L1: divisors are factors */}
      <Win from={0} to={L2}>
        <Chip x={80} y={520} start={w(scene, 0, 'factors')} color={TEAL} soft size={52}>divisors = factors</Chip>
        <Chip x={680} y={520} start={w(scene, 0, 'with')} color={OK} soft size={52}><Tex tex={T`144 \div 6 = 24`} size={52} color={C.ink} /> ✓</Chip>
        <Chip x={1300} y={520} start={w(scene, 0, 'left')} color={RED} soft size={52}><Tex tex={T`144 \div 5`} size={52} color={C.ink} /> ✗</Chip>
      </Win>
      {/* L2: a blurred giant product, two questions around it */}
      <div style={{ position: 'absolute', left: 660, top: 487, width: 600, height: 166, borderRadius: 100, background: `linear-gradient(90deg, ${TEAL}, ${VIO})`, filter: 'blur(26px)', opacity: 0.45 * blob }} />
      <div style={{ position: 'absolute', left: 660, top: 487, width: 600, height: 166, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.muted, opacity: blob }}>?</div>
      <Chip x={80} y={520} start={w(scene, 1, 'twos', 0, -6)} color={TEAL} soft size={52}>how many 2s?</Chip>
      <Chip x={1330} y={520} start={w(scene, 1, 'threes', 0, -6)} color={VIO} soft size={52}>how many 3s?</Chip>
      {/* L3: what x and y count */}
      <Chip x={100} y={700} start={w(scene, 2, 'letter')} color={TEAL} soft size={52}><span><V>x</V> = number of 2s</span></Chip>
      <Chip x={800} y={700} start={w(scene, 2, 'letter', 0, 0, 1)} color={VIO} soft size={52}><span><V>y</V> = number of 3s</span></Chip>
      <Chip x={1500} y={700} start={w(scene, 2, 'add')} color={OK} size={56}><Tex tex={T`x + y`} size={56} color="#fff" /></Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={160} />
    <ChoiceRow x={60} y={430} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: build the table ----------
const Build: SceneComponent = ({ scene }) => {
  const tableAt = w(scene, 2, 'the'); // holds the choice counts for 2 s
  const cw = sq(scene, 2, 'one two four eight sixteen', 'across');
  const rw = sq(scene, 2, 'one three nine', 'times');
  const cells = [...sq(scene, 3, 'one two four eight sixteen three six twelve twenty-four forty-eight'), ...sq(scene, 4, 'nine eighteen thirty-six seventy-two one')];
  const f = useCurrentFrame();
  const sparkAt = w(scene, 5, 'each');
  const g = MAIN;
  const bot = gy(g, 2) + g.ch + 14;
  return (
    <>
      <Win from={0} to={tableAt}>
        <EqSplit x={960} y={170} center size={72} parts={[[T`144 =`, w(scene, 0, 'one')], [T`16 \times`, w(scene, 0, 'sixteen')], [T`9`, w(scene, 0, 'nine')]]} />
        <EqSplit x={960} y={290} center size={72} parts={[[T`= ${gc('2^{4}')}`, w(scene, 0, 'fourth')], [T`\times`, w(scene, 0, 'times', 0, 0, 1)], [vc('3^{2}'), w(scene, 0, 'squared')]]} />
        <EqSplit x={960} y={470} center size={64} parts={[[<span key="a" style={{ color: TEAL }}>2s: </span>, w(scene, 1, 'uses')], [<span key="b" style={{ color: TEAL }}>0, 1, 2, 3, 4</span>, w(scene, 1, 'four')], [<span key="c" style={{ color: TEAL }}>→ 5 choices</span>, w(scene, 1, 'five')]]} />
        <EqSplit x={960} y={600} center size={64} parts={[[<span key="a" style={{ color: VIO }}>3s: </span>, w(scene, 1, 'and')], [<span key="b" style={{ color: VIO }}>0, 1, 2</span>, w(scene, 1, 'two', 0, 0, 0)], [<span key="c" style={{ color: VIO }}>→ 3 choices</span>, w(scene, 1, 'three')]]} />
      </Win>
      <FTable g={g} gridAt={tableAt} colAt={(c) => cw[c]} rowAt={(r) => rw[r]} cellAt={(c, r) => cells[r * 5 + c]} />
      <Chip x={PX} y={250} start={w(scene, 2, 'across')} color={TEAL} soft size={52}>2s go across →</Chip>
      <Chip x={PX} y={362} start={w(scene, 2, 'down')} color={VIO} soft size={52}>3s go down ↓</Chip>
      {/* L6: counting the table */}
      <Brace x1={gx(g, 0)} y1={bot} x2={gx(g, 4) + g.cw} y2={bot} color={TEAL} start={w(scene, 5, 'columns')} down />
      <Label x={gx(g, 0) + gW(g) / 2} y={bot + 14} start={w(scene, 5, 'columns')} size={52} color={TEAL}>5 columns</Label>
      <Brace x1={gx(g, 4) + g.cw + 24} y1={g.oy} x2={gx(g, 4) + g.cw + 24} y2={g.oy + gH(g)} color={VIO} start={w(scene, 5, 'three')} />
      <Label x={PX - 10} y={480} center={false} start={w(scene, 5, 'rows')} size={52} color={VIO}>3 rows</Label>
      <EqSplit x={PX} y={580} size={64} parts={[[T`5 \times 3 =`, w(scene, 5, 'rows')], [T`15`, w(scene, 5, 'fifteen')], [<span key="p">factors</span>, w(scene, 5, 'factors')]]} lastColor={C.ink} />
      <Label x={gx(g, 0) + gW(g) / 2} y={766} start={w(scene, 5, 'each')} size={52} color={OK}>each one shows up exactly once</Label>
      {Array.from({ length: 15 }, (_, i) => {
        const c = i % 5, r = Math.floor(i / 5);
        const s = sparkAt + 6 + i * 3;
        const p = ease(f, s, 16);
        if (f < s || p >= 1) return null;
        return <div key={i} style={{ position: 'absolute', left: gx(g, c) - 8, top: gy(g, r) - 8, width: g.cw + 16, height: g.ch + 16, borderRadius: 28, border: `6px solid ${OK}`, opacity: 1 - p, transform: `scale(${1 + 0.12 * p})` }} />;
      })}
    </>
  );
};

// ---------- solution 1: the twos ----------
const Twos: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const tAt = [w(scene, 1, 'no'), w(scene, 1, 'one', 0, 0, 1), w(scene, 1, 'two', 0, 0, 1), w(scene, 1, 'three'), w(scene, 1, 'four')];
  const keys: [number, number][] = [[w(scene, 0, 'look'), 0], [w(scene, 1, 'column'), 0], [w(scene, 1, 'column', 0, 0, 1), 1], [tAt[2], 2], [tAt[3], 3], [tAt[4], 4]];
  const S = sq(scene, 2, 'zero one two three four ten');
  const bot = gy(g, 2) + g.ch;
  return (
    <>
      <FTable g={g} lift pill={(c) => (c >= 1 ? { n: c, base: 2, color: TEAL, at: tAt[c] + 3 } : null)} />
      <Scan g={g} dir="col" keys={keys} color={TEAL} />
      {tAt.map((t, c) => <Tag key={c} x={gx(g, c)} y={bot + 18} size={72} start={t} color={TEAL}>{c}</Tag>)}
      <Label x={gx(g, 0) + gW(g) / 2} y={bot + 100} start={tAt[0] + 8} size={52} color={TEAL}>number of 2s in each factor</Label>
      {/* L3 */}
      <Brace x1={gx(g, 4) + g.cw + 24} y1={g.oy} x2={gx(g, 4) + g.cw + 24} y2={g.oy + gH(g)} color={TEAL} start={w(scene, 2, 'three', 0, 0, 1)} />
      <Chip x={PX} y={560} start={w(scene, 2, 'three', 0, 0, 1)} color={TEAL} soft size={50}>3 numbers per column</Chip>
      <EqSplit x={PX} y={200} size={60} parts={[[T`0`, S[0]], [T`+ 1`, S[1]], [T`+ 2`, S[2]], [T`+ 3`, S[3]], [T`+ 4`, S[4]], [T`= 10`, S[5]]]} />
      <EqSplit x={PX} y={310} size={60} parts={[[T`10 \times 3 =`, w(scene, 2, 'three', 0, 0, 1)], [gc('30'), w(scene, 2, 'thirty')]]} />
      <Box x={PX} y={420} color={TEAL} parts={[[T`${X_} =`, w(scene, 2, 'thirty', 0, 6)], [gc('30'), w(scene, 2, 'thirty', 0, 6)]]} />
    </>
  );
};

// ---------- solution 1: the threes ----------
const Threes: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const rAt = [w(scene, 0, 'no'), w(scene, 0, 'one', 0, 0, 0), w(scene, 0, 'two')];
  const keys: [number, number][] = [[w(scene, 0, 'top'), 0], [w(scene, 0, 'middle'), 1], [w(scene, 0, 'bottom'), 2]];
  const rtags = ['0 threes', '1 three each', '2 threes each'];
  const S = sq(scene, 1, 'zero one two three');
  const grn = w(scene, 3, 'forty-five');
  const end = lineEnd(scene, 3);
  const bot = gy(g, 2) + g.ch + 14;
  return (
    <>
      <FTable g={g} lift pill={(_, r) => (r >= 1 ? { n: r, base: 3, color: VIO, at: rAt[r] + 3 } : null)} />
      <Scan g={g} dir="row" keys={keys} color={VIO} />
      {rtags.map((t, r) => <Tag key={r} x={gx(g, 4) + g.cw + 40} y={gy(g, r) + 30} w={420} start={rAt[r]} end={w(scene, 1, 'each')} color={VIO}>{t}</Tag>)}
      {/* L2 */}
      <Win from={L2} to={L3}>
        <Brace x1={gx(g, 0)} y1={bot} x2={gx(g, 4) + g.cw} y2={bot} color={VIO} start={w(scene, 1, 'five')} down />
        <Label x={gx(g, 0) + gW(g) / 2} y={bot + 14} start={w(scene, 1, 'five')} size={52} color={VIO}>5 numbers per row</Label>
      </Win>
      <EqSplit x={PX} y={200} size={60} parts={[[T`0`, S[0]], [T`+ 1`, S[1]], [T`+ 2`, S[2]], [T`= 3`, S[3]]]} end={L3} />
      <EqSplit x={PX} y={310} size={60} parts={[[T`3 \times`, w(scene, 1, 'holds')], [T`5 =`, w(scene, 1, 'five')], [vc('15'), w(scene, 1, 'fifteen')]]} end={L3} />
      <Box x={PX} y={280} color={TEAL} parts={[[T`${X_} =`, w(scene, 2, 'x')], [gc('30'), w(scene, 2, 'thirty')]]} />
      <Box x={PX} y={415} color={VIO} parts={[[T`${Y_} =`, w(scene, 1, 'fifteen')], [vc('15'), w(scene, 1, 'fifteen')]]} />
      {/* L3 */}
      <EqSplit x={PX} y={545} size={60} parts={[[T`${X_} + ${Y_} =`, w(scene, 2, 'x')], [gc('30'), w(scene, 2, 'thirty')], [T`+ ${vc('15')}`, w(scene, 2, 'fifteen')]]} />
      {/* L4 */}
      <EqSplit x={PX} y={618} size={104} parts={[[T`= 45`, grn]]} lastColor={OK} />
      <ChoiceRow x={60} y={760} size={56} start={L4} greenAt={grn} />
      <Confetti x={1560} y={640} start={grn} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pair them up (turn the table half a turn) ----------
const PAIRS: PairDef[] = [[0, 0, 4, 2], [1, 0, 3, 2], [0, 1, 4, 1], [2, 0, 2, 2], [1, 1, 3, 1], [3, 0, 1, 2], [0, 2, 4, 0]];
const PNUM: [number, number][] = [[1, 144], [2, 72], [3, 48], [4, 36], [6, 24], [8, 18], [9, 16]];
const Sol2: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const firstAt = [w(scene, 1, 'one'), w(scene, 1, 'two'), w(scene, 1, 'three'), w(scene, 1, 'four'), w(scene, 2, 'six'), w(scene, 2, 'eight'), w(scene, 2, 'nine')];
  const glowAt = [w(scene, 1, 'forty-four'), w(scene, 1, 'seventy-two'), w(scene, 1, 'forty-eight'), w(scene, 1, 'thirty-six'), w(scene, 2, 'twenty-four'), w(scene, 2, 'eighteen'), w(scene, 2, 'sixteen')];
  const midAt = w(scene, 3, 'twelve');
  const root = w(scene, 6, 'root');
  // each result stays up into the next line
  const own = w(scene, 3, 'twelve'), worth = w(scene, 4, 'worth'), tip = w(scene, 6, 'perfect');
  const S4 = w(scene, 4, 'seven');
  return (
    <>
      <FTable g={g} lift cellStyle={(c, r, ff) => {
        if (ff >= L7) return c === 2 && r === 1 && ff >= root ? { border: `6px solid ${OK}`, background: `${OK}22` } : {};
        return halfStyle(PAIRS, glowAt, [2, 1], midAt, worth)(c, r, ff);
      }} />
      {/* L1: the corner link, then each pair's partner tag in place */}
      <Win from={w(scene, 0, 'partners')} to={worth}>
        <PairLink g={g} start={w(scene, 0, 'partners')} />
      </Win>
      <HalfTags g={g} pairs={PAIRS} firstAt={firstAt} glowAt={glowAt} mid={[2, 1]} midAt={w(scene, 3, 'twelve', 0, 60)} end={worth} />
      {/* the pairs, one row each */}
      <Win from={0} to={own}>
        {PNUM.map(([a, b], k) => (
          <EqSplit key={k} x={PX} y={170 + k * 84} size={64} parts={[[T`${a} \times`, firstAt[k]], [T`${b}`, glowAt[k]], [<span key="g" style={{ color: MET }}>= 144</span>, glowAt[k] + 6]]} />
        ))}
      </Win>
      {/* L4 */}
      <Win from={L4} to={worth}>
        <Chip x={1560} y={200} start={w(scene, 3, 'seven')} color={VIO} soft size={64}>7 pairs</Chip>
        <EqSplit x={PX} y={330} size={64} parts={[[T`12 \times 12`, w(scene, 3, 'twelve', 0, 60)], [T`= 144`, w(scene, 3, 'twelve', 0, 78)]]} />
        <EqSplit x={PX} y={460} size={64} parts={[[T`7 \times 2`, w(scene, 3, 'that')], [T`+ 1`, w(scene, 3, 'makes')], [T`= 15`, w(scene, 3, 'fifteen')], [<span key="f">factors</span>, w(scene, 3, 'factors')]]} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <EqSplit x={PX} y={200} size={64} parts={[[T`144 =`, w(scene, 4, 'worth')], [T`12 \times`, w(scene, 4, 'two')], [T`12`, w(scene, 4, 'twelves')]]} />
        <EqSplit x={PX} y={330} size={64} parts={[[T`7 \times 2`, S4], [T`+ 1`, w(scene, 4, 'one')], [T`= 15`, w(scene, 4, 'fifteenth')]]} />
        </Win>
      <Box x={PX} y={620} color={OK} parts={[[<span key="p">product =</span>, w(scene, 4, 'twelve')], [T`12^{15}`, w(scene, 4, 'fifteenth')]]} end={tip} />
      {/* L6 */}
      <Win from={L6} to={tip}>
        <EqSplit x={PX} y={200} size={64} parts={[[T`12 =`, w(scene, 5, 'twelve')], [gc('2^{2}'), w(scene, 5, 'squared')], [T`\times`, w(scene, 5, 'times')], [vc('3'), w(scene, 5, 'three')]]} />
        <EqSplit x={PX} y={330} size={64} parts={[[T`12^{15} =`, w(scene, 5, 'so')], [gc('2^{30}'), w(scene, 5, 'thirtieth')], [T`\times`, w(scene, 5, 'times', 0, 0, 1)], [vc('3^{15}'), w(scene, 5, 'fifteenth')]]} />
        <Chip x={1290} y={470} center start={w(scene, 5, 'same')} color={TEAL} soft size={50}><Tex tex={T`\uparrow ${X_} = 30`} size={50} color={C.ink} /></Chip>
        <Chip x={1620} y={470} center start={w(scene, 5, 'counts')} color={VIO} soft size={50}><Tex tex={T`\uparrow ${Y_} = 15`} size={50} color={C.ink} /></Chip>
      </Win>
      {/* L7: the tip */}
      <Win from={L7} to={INF}>
        <Card x={PX} y={230} w={740} h={330} start={w(scene, 6, 'perfect')} color={OK} />
        <Label x={PX + 370} y={262} start={w(scene, 6, 'perfect')} size={56} weight={900}>A perfect square?</Label>
        <EqSplit x={PX + 370} y={380} center size={84} parts={[[T`\sqrt{144} = 12`, root]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TRAP: Cfg = { ...MAIN, ox: 170, oy: 330 };
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4);
  const hdr = (v: string, s: number) => <Chip x={150} y={190} start={s} color={RED} size={60}>{v}</Chip>;
  const X = 150;
  const sixAt = w(scene, 1, 'six', 0, 6);
  const oneAt = w(scene, 2, 'one');
  const allAt = w(scene, 2, 'all');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {/* 30 and 15: only half the job */}
      <Win from={0} to={sixAt}>
        <Chip x={X} y={200} start={w(scene, 0, 'thirty')} color={RED} size={60}>30</Chip>
        <Label x={400} y={212} center={false} size={56} start={w(scene, 0, 'counts')}>counts only the 2s</Label>
        <Strike x={395} y={254} w={560} start={w(scene, 0, 'twos', 0, 12)} />
        <Chip x={X} y={340} start={w(scene, 0, 'fifteen')} color={RED} size={60}>15</Chip>
        <Label x={400} y={352} center={false} size={56} start={w(scene, 0, 'only', 0, 0, 1)}>counts only the 3s</Label>
        <Strike x={395} y={394} w={560} start={w(scene, 0, 'threes', 0, 12)} />
        <EqSplit x={X} y={540} size={80} parts={[[gc('30'), w(scene, 0, 'we')], [T`+ ${vc('15')}`, w(scene, 0, 'we', 0, 4)]]} />
        <Label x={X} y={680} center={false} size={56} color={OK} start={w(scene, 0, 'we')}>we need both</Label>
      </Win>
      {/* 6: just 144 itself */}
      <Win from={L2} to={L4}>
        {hdr('6', sixAt)}
        <EqSplit x={330} y={194} size={64} parts={[[T`4 + 2 = 6`, w(scene, 1, 'threes')]]} />
      </Win>
      <Win from={L2} to={at(scene, 2)}>
        <EqSplit x={X} y={400} size={96} parts={[[T`144 =`, w(scene, 1, 'forty-four')], [gc('2^{4}'), w(scene, 1, 'four')], [T`\times`, w(scene, 1, 'and')], [vc('3^{2}'), w(scene, 1, 'two')]]} />
      </Win>
      <Win from={at(scene, 2)} to={L4}>
        <FTable g={TRAP} cellStyle={(c, r, f) => (f >= allAt ? { border: `6px solid ${OK}`, background: `${OK}22` } : c === 4 && r === 2 && f >= oneAt ? { border: `6px solid ${AMB}`, background: `${AMB}33` } : {})}
          colAt={() => INF} rowAt={() => INF} />
        <Label x={PX + 20} y={330} center={false} size={56} color={RED} start={w(scene, 2, 'just')}>just ONE factor</Label>
        <EqSplit x={PX + 20} y={450} size={64} parts={[[<span key="a">all</span>, allAt], [<span key="b" style={{ color: OK }}>15</span>, w(scene, 2, 'fifteen')], [<span key="c">multiplied</span>, w(scene, 2, 'multiplied')]]} />
      </Win>
      {/* 90: forgot to halve */}
      <Win from={L4} to={INF}>
        {hdr('90', w(scene, 3, 'ninety'))}
        <EqSplit x={330} y={194} size={64} parts={[[T`60 + 30 = 90`, w(scene, 3, 'factor', 0, 4)]]} />
        <Win from={L4} to={w(scene, 4, 'pair')}>
          <Eq x={X} y={300} start={w(scene, 3, 'forty-four')} end={w(scene, 3, 'fifteenth')} tex={T`144`} size={72} />
          <Eq x={X} y={300} start={w(scene, 3, 'fifteenth')} tex={T`144^{15}`} size={72} />
          <Label x={X} y={420} center={false} size={56} color={RED} start={w(scene, 3, 'one', 0, 0, 1)}>one 144 for every factor</Label>
          <EqSplit x={X} y={540} size={64} parts={[[T`144^{15} =`, w(scene, 3, 'every')], [gc('2^{60}'), w(scene, 3, 'every', 0, 4)], [T`\times`, w(scene, 3, 'every', 0, 8)], [vc('3^{30}'), w(scene, 3, 'every', 0, 12)]]} />
        </Win>
        <Win from={L5} to={INF}>
          <EqSplit x={X} y={300} size={72} parts={[[T`9 \times 16`, w(scene, 4, 'pair')], [T`= 144`, w(scene, 4, 'forty-four')]]} />
          <Chip x={X} y={460} start={w(scene, 4, 'everything')} color={RED} soft size={56}>2 factors → one 144</Chip>
          <Label x={X} y={600} center={false} size={56} color={RED} start={w(scene, 4, 'twice')}>every 144 counted twice</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Sp: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, s, 8) }}>{children}</span>;
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; s: number[] }> = ({ x, y, w: ww, sz, s }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, s[0], 10) }}>
      <Sp s={s[0]}>Multiply all the positive divisors of </Sp><Sp s={s[1]}>100.</Sp>{' '}
      <Sp s={s[2]}>The product equals <Tex tex={T`2^{${X_}} \times 5^{${Y_}}`} size={sz} />.</Sp>{' '}
      <Sp s={s[3]}>Now what is <Tex tex={T`${X_} + ${Y_}`} size={sz} />?</Sp>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={270} w={1800} sz={64} s={[w(scene, 0, 'multiply'), w(scene, 0, 'hundred'), w(scene, 1, 'equals', 0, -20), w(scene, 1, 'what', 0, -10)]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={250} w={1300} sz={56} s={[0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VPAIRS: PairDef[] = [[0, 0, 2, 2], [1, 0, 1, 2], [2, 0, 0, 2], [0, 1, 2, 1]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = VAR;
  const VX = 900;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const colAt = (c: number) => w(scene, 0, 'columns') + c * 6;
  const rowAt = (r: number) => w(scene, 0, 'rows') + r * 6;
  const cells = Array.from({ length: 9 }, (_, i) => Math.min(w(scene, 0, 'rows') + 6 + i * 3, L2 - 4));
  const cAt = [w(scene, 1, 'zero'), w(scene, 1, 'one'), w(scene, 1, 'two')];
  const rAt = [w(scene, 2, 'fives'), w(scene, 2, 'work'), w(scene, 2, 'same')];
  const bot = gy(g, 2) + g.ch;
  const S = sq(scene, 1, 'zero one two three');
  const firstAt = [0, 1, 2, 3].map((k) => w(scene, 3, 'four') + k * 8);
  const glowAt = firstAt.map((a) => a + 10);
  const midAt = w(scene, 3, 'ten');
  const lastEnd = lineEnd(scene, 5);
  const N9 = sq(scene, 4, 'nine plus nine');
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <EqSplit x={1400} y={300} center size={80} parts={[[T`100 =`, w(scene, 0, 'is')], [gc('2^{2}'), w(scene, 0, 'squared')], [T`\times`, w(scene, 0, 'times')], [vc('5^{2}'), w(scene, 0, 'squared', 0, 0, 1)]]} />
      </Win>
      {/* L1-L5: the 3 x 3 table */}
      <FTable g={g} lift gridAt={w(scene, 0, 'table')} colAt={colAt} rowAt={rowAt} cellAt={(c, r) => cells[r * 3 + c]}
        cellStyle={(c, r, f) => (f >= L4 ? halfStyle(VPAIRS, glowAt, [1, 1], midAt, L5)(c, r, f) : {})} end={L5} />
      <HalfTags g={g} pairs={VPAIRS} firstAt={firstAt} glowAt={glowAt} mid={[1, 1]} midAt={midAt} end={L5} />
      {/* L2: the 2s, column by column */}
      <Scan g={g} dir="col" keys={[[cAt[0], 0], [cAt[1], 1], [cAt[2], 2]]} color={TEAL} end={L3} />
      {cAt.map((t, c) => <Tag key={c} x={gx(g, c)} y={bot + 18} size={72} start={t} end={L3} color={TEAL}>{c}</Tag>)}
      <EqSplit x={VX} y={230} size={64} parts={[[T`0`, S[0]], [T`+ 1`, S[1]], [T`+ 2`, S[2]], [T`= 3`, S[3]]]} end={L3} />
      <EqSplit x={VX} y={340} size={64} parts={[[T`3 \times`, w(scene, 1, 'times')], [T`3 =`, w(scene, 1, 'three', 0, 0, 1)], [gc('9'), w(scene, 1, 'nine')]]} end={L3} />
      <Box x={VX} y={450} color={TEAL} parts={[[T`${X_} =`, w(scene, 1, 'nine')], [gc('9'), w(scene, 1, 'nine')]]} end={L5} />
      {/* L3: the 5s, row by row */}
      <Scan g={g} dir="row" keys={[[rAt[0], 0], [rAt[1], 1], [rAt[2], 2]]} color={VIO} end={L4} />
      {rAt.map((t, r) => <Tag key={r} x={gx(g, 2) + g.cw + 22} y={gy(g, r) + 22} w={90} size={72} start={t} end={L4} color={VIO}>{r}</Tag>)}
      <EqSplit x={VX} y={230} size={64} parts={[[T`3 \times 3 =`, w(scene, 2, 'same')], [vc('9'), w(scene, 2, 'nine')]]} end={L4} />
      <Box x={VX + 330} y={450} color={VIO} parts={[[T`${Y_} =`, w(scene, 2, 'nine')], [vc('9'), w(scene, 2, 'nine')]]} end={L5} />
      {/* L4: pairs */}
      <EqSplit x={VX} y={230} size={64} parts={[[T`4 \times 2`, firstAt[0]], [T`+ 1`, w(scene, 3, 'alone')], [T`= 9`, w(scene, 3, 'nine')]]} end={L5} />
      <EqSplit x={VX} y={590} size={64} parts={[[T`\text{product} = 10^{9}`, w(scene, 3, 'tens')]]} end={L5} />
      <EqSplit x={VX} y={710} size={56} parts={[[T`10 =`, w(scene, 3, 'each')], [gc('2'), w(scene, 3, 'two')], [T`\times`, w(scene, 3, 'and')], [vc('5'), w(scene, 3, 'five')]]} end={L6} />
      {/* L5-L6 */}
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={250} center size={90} parts={[[T`${X_} + ${Y_} =`, N9[0] - 4], [gc('9'), N9[0]], [T`+`, N9[1]], [vc('9'), N9[2]]]} />
        <EqSplit x={960} y={430} center size={150} parts={[[T`= 18`, w(scene, 5, 'eighteen')]]} lastColor={OK} />
        <Confetti x={1500} y={560} start={w(scene, 5, 'eighteen')} seed={9} />
      </Win>
      <Chime start={lastEnd} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const L2 = at(scene, 1);
  const root = w(scene, 0, 'root');
  const link = w(scene, 0, 'pair');
  return (
    <>
      <Win from={0} to={L2}>
        <FTable g={g} colAt={() => INF} rowAt={() => INF} cellStyle={(c, r) => (c === 2 && r === 1 && f >= root ? { border: `6px solid ${AMB}`, background: `${AMB}30` } : {})} />
        <PairLink g={g} start={link} />
        <Label x={PX} y={250} center={false} start={link} size={56} weight={900}>pairs multiply to 144</Label>
        <Chip x={PX} y={400} start={root} color={AMB} soft size={60}><Tex tex={T`\sqrt{144} = 12`} size={60} color={C.ink} /></Chip>
      </Win>
      <Win from={L2} to={INF}>
        <FTable g={g} />
        <Scan g={g} dir="col" keys={[[w(scene, 1, 'twos'), 0], [w(scene, 1, 'column'), 2], [w(scene, 1, 'column', 0, 0, 1), 4]]} color={TEAL} end={w(scene, 1, 'threes')} />
        <Scan g={g} dir="row" keys={[[w(scene, 1, 'threes'), 0], [w(scene, 1, 'row'), 1], [w(scene, 1, 'row', 0, 0, 1), 2]]} color={VIO} />
        <Label x={PX} y={300} center={false} size={56} weight={900} color={TEAL} start={w(scene, 1, 'twos')}>2s: column by column</Label>
        <Label x={PX} y={440} center={false} size={56} weight={900} color={VIO} start={w(scene, 1, 'threes')}>3s: row by row</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-build': Build,
  'sol1-twos': Twos,
  'sol1-threes': Threes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the closed chest, tagged so the product doesn't read as a factorial. No answer, no table, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What\u2019s', <span key="u" style={{ color: RED }}>Inside?</span>]}>
    <div style={{ position: 'relative', width: 780, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 150, width: 780, height: 360, borderRadius: '0 0 40px 40px', background: '#b9824a', border: '7px solid #7d5428', boxSizing: 'border-box', boxShadow: '0 12px 30px rgba(30,40,80,0.2)' }} />
      <div style={{ position: 'absolute', left: 0, top: 20, width: 780, height: 140, borderRadius: '100px 100px 0 0', background: '#a06f3a', border: '7px solid #7d5428', boxSizing: 'border-box' }} />
      {[70, 670].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: 56, width: 42, height: 454, background: '#f0b73b', opacity: 0.9 }} />)}
      <div style={{ position: 'absolute', left: 120, top: 36, width: 540, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: '#fff', color: C.ink, borderRadius: 999, padding: '4px 28px', fontSize: 56, fontWeight: 900, border: `5px solid ${TEAL}` }}>divisors of 144</span>
      </div>
      <div style={{ position: 'absolute', left: 316, top: 140, width: 124, height: 124, borderRadius: '50%', background: '#f5c04a', border: '8px solid #b97d10', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: '#7d5428' }}>?</div>
      <div style={{ position: 'absolute', left: 0, top: 268, width: 780, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`1\!\times\!2\!\times\!3\!\times\!\cdots\!\times\!144`} size={56} color="#fff" /></div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`= 2^{x} \times 3^{y}`} size={96} color="#fff" /></div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
