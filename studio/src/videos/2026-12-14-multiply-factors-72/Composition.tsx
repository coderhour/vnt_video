import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-multiply-factors-72';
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
          {typeof t === 'string' ? <Tex tex={i > 0 && /^\s*(\+|\\times)/.test(t) ? `{}${t}` : /(\\times|\+)\s*$/.test(t) ? `${t}{}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
const A_ = vc('a');
const B_ = vc('b');
const TEALSOFT = 'rgba(12, 194, 129, 0.14)';
const PX = 1090; // right panel x
const w = wf;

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

// ---------- the question card (no letters on the choices: a and b are the puzzle's unknowns) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w: ww, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The {mk(m1, 'product of all the positive factors of 72')} is written as {mk(m2, <Tex tex={T`2^{${A_}} \times 3^{${B_}}`} size={sz} />)}. What is {mk(m3, <Tex tex={T`${A_} + ${B_}`} size={sz} />)}?
    </div>
  );
};
const CHOICES = ['5', '12', '15', '30', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the calculator with its pile of 2 and 3 tiles ----------
const TILES = (() => {
  const r = mulberry32(11);
  return Array.from({ length: 20 }, (_, i) => ({ two: r() < 0.55, lx: 450 + r() * 1020, ly: 690 + r() * 125, rot: (r() - 0.5) * 70, sx: 800 + r() * 320, st: 118 + i * 3 }));
})();
const Calc: React.FC<{ tf: number; k?: number; crackAt: number }> = ({ tf, k = 0, crackAt }) => {
  const f = tf;
  const dim = ease(f, crackAt, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 520px', transform: `translate(${720 * k}px, ${-220 * k}px) scale(${1 - 0.6 * k})` }}>
      <div style={{ position: 'absolute', left: 520, top: 190, width: 880, height: 420, borderRadius: 48, background: '#dfe3ee', border: '6px solid #c3c9da', boxShadow: '0 12px 36px rgba(30,40,80,0.16)' }}>
        <div style={{ position: 'absolute', left: 36, top: 36, right: 36, height: 130, borderRadius: 24, background: '#f4fbf8', border: `5px solid ${TEAL}` }} />
        {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: 44 + c * 168, top: 200 + r * 54, width: 140, height: 38, borderRadius: 14, background: c === 4 ? TEAL : '#fff', boxShadow: '0 3px 6px rgba(30,40,80,0.12)' }} />
        )))}
      </div>
      <div style={{ opacity: 1 - k * 1.4 > 0 ? 1 - k * 1.4 : 0 }}>
        <EqSplit x={960} y={236} center size={52} parts={[[T`1 \times 2 \times 3 \times 4 \times 6 \times \cdots`, tf >= 9000 ? -100 : 6], [T`\times 72`, tf >= 9000 ? -100 : 73]]} color={C.ink} />
      </div>
      {f >= crackAt && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <polyline points="720,330 760,350 730,372 790,388 760,410" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={400} strokeDashoffset={400 * (1 - ease(f, crackAt, 12))} opacity={0.9} />
          <polyline points="1160,326 1120,352 1170,372 1110,398" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={400} strokeDashoffset={400 * (1 - ease(f, crackAt + 3, 12))} opacity={0.9} />
        </svg>
      )}
      {dim > 0 && <div style={{ position: 'absolute', left: 556, top: 226, width: 808, height: 130, borderRadius: 24, background: `rgba(244,251,248,${0.55 * dim})` }} />}
      {TILES.map((t, i) => {
        if (f < t.st) return null;
        const p = Math.min(1, (f - t.st) / 24);
        const x = t.sx + (t.lx - t.sx) * p;
        const y = 560 + (t.ly - 560) * p * p - 150 * Math.sin(Math.PI * p);
        return (
          <div key={i} style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 16, background: t.two ? TEAL : VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${t.rot * p}deg)`, boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>
            <span style={{ opacity: 1 - k * 2 > 0 ? 1 - k * 2 : 0 }}>{t.two ? '2' : '3'}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the factor table ----------
type Cfg = { nc: number; nr: number; cw: number; ch: number; gap: number; ox: number; oy: number };
const MAIN: Cfg = { nc: 4, nr: 3, cw: 170, ch: 120, gap: 14, ox: 300, oy: 320 };
const VAR: Cfg = { nc: 5, nr: 2, cw: 140, ch: 120, gap: 12, ox: 300, oy: 320 };
const gx = (g: Cfg, c: number) => g.ox + c * (g.cw + g.gap);
const gy = (g: Cfg, r: number) => g.oy + r * (g.ch + g.gap);
const gW = (g: Cfg) => g.nc * g.cw + (g.nc - 1) * g.gap;
const gH = (g: Cfg) => g.nr * g.ch + (g.nr - 1) * g.gap;
const val = (c: number, r: number) => 2 ** c * 3 ** r;
const SUP = ['⁰', '¹', '²', '³', '⁴'];

type Badge2 = { n: number; color: string; at: number } | null;
const FTable: React.FC<{
  g: Cfg; gridAt?: number; colAt?: (c: number) => number; rowAt?: (r: number) => number; cellAt?: (c: number, r: number) => number;
  lift?: boolean; cellStyle?: (c: number, r: number, f: number) => React.CSSProperties; badge?: (c: number, r: number) => Badge2; end?: number;
}> = ({ g, gridAt = -100, colAt = () => -100, rowAt = () => -100, cellAt = () => -100, lift = false, cellStyle, badge, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: g.nc }, (_, c) => (
        <div key={`h${c}`} style={{ position: 'absolute', left: gx(g, c), top: g.oy - 128, width: g.cw, textAlign: 'center', opacity: ease(f, colAt(c), 8), transform: `translateY(${(1 - ease(f, colAt(c), 10)) * 12}px)`, color: TEAL, fontWeight: 900, lineHeight: 1.05 }}>
          <div style={{ fontSize: 60 }}>{2 ** c}</div>
          <div style={{ fontSize: 50, opacity: 0.85 }}><Tex tex={T`2^{${c}}`} size={50} color={TEAL} /></div>
        </div>
      ))}
      {Array.from({ length: g.nr }, (_, r) => (
        <div key={`r${r}`} style={{ position: 'absolute', left: g.ox - 196, top: gy(g, r), width: 178, height: g.ch, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: ease(f, rowAt(r), 8), transform: `translateX(${(1 - ease(f, rowAt(r), 10)) * -14}px)`, color: VIO, fontWeight: 900, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 60 }}>× {3 ** r}</div>
          <div style={{ fontSize: 50, opacity: 0.85 }}><Tex tex={T`3^{${r}}`} size={50} color={VIO} /></div>
        </div>
      ))}
      {Array.from({ length: g.nr }, (_, r) => Array.from({ length: g.nc }, (_, c) => {
        const at0 = cellAt(c, r);
        const shown = f >= at0;
        const extra = cellStyle ? cellStyle(c, r, f) : {};
        const b = badge ? badge(c, r) : null;
        return (
          <div key={`${c}-${r}`} style={{ position: 'absolute', left: gx(g, c), top: gy(g, r), width: g.cw, height: g.ch, boxSizing: 'border-box', borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: lift ? 'flex-start' : 'center', paddingTop: lift ? 4 : 0,
            opacity: ease(f, gridAt, 10), background: shown ? '#fff' : 'rgba(255,255,255,0.35)', border: shown ? '4px solid #cfd4e2' : '4px dashed #d6dae6', boxShadow: shown ? '0 4px 14px rgba(30,40,80,0.08)' : 'none', ...extra }}>
            {shown && <div style={{ fontSize: lift ? 52 : 56, fontWeight: 900, lineHeight: lift ? 1 : 1.1, transform: `scale(${Math.min(1.08, pop(f, at0))})` }}>{val(c, r)}</div>}
            {b && f >= b.at && (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 4, display: 'flex', justifyContent: 'center', gap: 4 }}>
                {Array.from({ length: b.n }, (_, k) => (
                  <div key={k} style={{ width: 52, height: 52, borderRadius: '50%', background: b.color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, transform: `scale(${Math.min(1, pop(f, b.at + k * 4))})` }}>{b.color === TEAL ? 2 : 3}</div>
                ))}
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
    ? <div style={{ ...common, left: g.ox + idx * (g.cw + g.gap) - 10, top: g.oy - 10, width: g.cw + 20, height: gH(g) + 20 }} />
    : <div style={{ ...common, left: g.ox - 10, top: g.oy + idx * (g.ch + g.gap) - 10, width: gW(g) + 20, height: g.ch + 20 }} />;
};
const Tag: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, w: ww = 184, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.12, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 10}px)` }}>{children}</div>
  );
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number }> = ({ x1, y1, x2, y2, color, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (f < start) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const h = (a: number) => `${ex - 22 * Math.cos(ang - a)},${ey - 22 * Math.sin(ang - a)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g stroke={color} strokeWidth={8} fill={color} strokeLinecap="round">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        <polygon points={`${ex},${ey} ${h(0.5)} ${h(-0.5)}`} stroke="none" />
      </g>
    </svg>
  );
};
const Brace: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number }> = ({ x1, y1, x2, y2, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const horiz = y1 === y2;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={p}>
      <g stroke={color} strokeWidth={7} fill="none" strokeLinecap="round">
        {horiz ? <path d={`M${x1},${y1 + 14} L${x1},${y1} L${x2},${y1} L${x2},${y1 + 14}`} /> : <path d={`M${x1 - 14},${y1} L${x1},${y1} L${x1},${y2} L${x1 - 14},${y2}`} />}
      </g>
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const crack = w(scene, 0, 'only');
  const shake = f >= crack && f < crack + 14 ? Math.sin(f * 2.4) * 6 : 0;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${shake}px)` }}>
        <Calc tf={f} crackAt={crack} />
      </div>
      <Chip x={520} y={128} start={w(scene, 0, 'marlo')} color={VIO} soft size={52}>Marlo</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [w(scene, 3, 'five'), w(scene, 3, 'twelve'), w(scene, 3, 'fifteen'), w(scene, 3, 'thirty'), w(scene, 3, 'sixty')];
  return (
    <>
      <Calc tf={9999} k={k} crackAt={-100} />
      <QCard w={1360} sz={52} y={150} m1={w(scene, 1, 'multiply')} m2={w(scene, 2, 'two')} m3={w(scene, 2, 'what')} />
      <ChoiceRow x={60} y={440} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const blob = ease(f, w(scene, 0, 'giant'), 20);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={355} size={48} />
      {/* L1: a blurred giant product, two questions around it */}
      <div style={{ position: 'absolute', left: 660, top: 470, width: 600, height: 200, borderRadius: 100, background: `linear-gradient(90deg, ${TEAL}, ${VIO})`, filter: 'blur(26px)', opacity: 0.45 * blob }} />
      <div style={{ position: 'absolute', left: 660, top: 470, width: 600, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.muted, opacity: blob }}>?</div>
      <Chip x={80} y={520} start={w(scene, 0, 'twos', 0, -6)} color={TEAL} soft size={52}>how many 2s?</Chip>
      <Chip x={1330} y={520} start={w(scene, 0, 'threes', 0, -6)} color={VIO} soft size={52}>how many 3s?</Chip>
      {/* L2: what a and b count */}
      <Chip x={100} y={700} start={w(scene, 1, 'letter')} color={TEAL} soft size={52}><span><V>a</V> = number of 2s</span></Chip>
      <Chip x={800} y={700} start={w(scene, 1, 'letter', 0, 0, 1)} color={VIO} soft size={52}><span><V>b</V> = number of 3s</span></Chip>
      <Chip x={1500} y={700} start={w(scene, 1, 'add')} color={OK} size={56}><Tex tex={T`${A_} + ${B_}`} size={56} color="#fff" /></Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={160} />
    <ChoiceRow x={60} y={400} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: build the table ----------
const Build: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const cw = sq(scene, 3, 'one two four eight');
  const rw = sq(scene, 3, 'one three nine', 'times');
  const cells = sq(scene, 4, 'one two four eight three six twelve twenty-four nine eighteen thirty-six seventy-two');
  const six = at(scene, 5);
  const f = useCurrentFrame();
  const sparkAt = w(scene, 5, 'each');
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={960} y={170} center size={72} parts={[[T`72 =`, w(scene, 0, 'seventy-two')], [T`8 \times`, w(scene, 0, 'eight')], [T`9`, w(scene, 0, 'nine')]]} />
        <EqSplit x={960} y={280} center size={72} parts={[[T`= ${gc('2^{3}')}`, w(scene, 0, 'cubed')], [T`\times`, w(scene, 0, 'times', 0, 0, 1)], [vc('3^{2}'), w(scene, 0, 'squared')]]} />
        <EqSplit x={960} y={430} center size={64} parts={[[<span key="a">factor of 72 =</span>, w(scene, 1, 'factor')], [<span key="b" style={{ color: TEAL }}>(some 2s)</span>, w(scene, 1, 'twos')], [<span key="c">×</span>, w(scene, 1, 'times')], [<span key="d" style={{ color: VIO }}>(some 3s)</span>, w(scene, 1, 'some', 0, 0, 1)]]} />
        <EqSplit x={960} y={570} center size={64} parts={[[<span key="a" style={{ color: TEAL }}>2s used:</span>, w(scene, 2, 'use')], [<span key="b" style={{ color: TEAL }}>0,</span>, w(scene, 2, 'zero')], [<span key="c" style={{ color: TEAL }}>1,</span>, w(scene, 2, 'one')], [<span key="d" style={{ color: TEAL }}>2,</span>, w(scene, 2, 'two')], [<span key="e" style={{ color: TEAL }}>3</span>, w(scene, 2, 'three')], [<span key="f" style={{ color: TEAL }}>→ 4 choices</span>, w(scene, 2, 'four')]]} />
        <EqSplit x={960} y={680} center size={64} parts={[[<span key="a" style={{ color: VIO }}>3s used:</span>, w(scene, 2, 'and')], [<span key="b" style={{ color: VIO }}>0,</span>, w(scene, 2, 'zero', 0, 0, 1)], [<span key="c" style={{ color: VIO }}>1,</span>, w(scene, 2, 'one', 0, 0, 1)], [<span key="d" style={{ color: VIO }}>2</span>, w(scene, 2, 'two', 0, 0, 1)], [<span key="f" style={{ color: VIO }}>→ 3 choices</span>, w(scene, 2, 'three', 0, 0, 1)]]} />
      </Win>
      <FTable g={MAIN} gridAt={w(scene, 3, 'table')} colAt={(c) => cw[c]} rowAt={(r) => rw[r]} cellAt={(c, r) => cells[r * 4 + c]} />
      <Chip x={PX} y={250} start={w(scene, 3, 'across')} color={TEAL} soft size={52}>2s go across →</Chip>
      <Chip x={PX} y={350} start={w(scene, 3, 'down')} color={VIO} soft size={52}>3s go down ↓</Chip>
      {/* L6: counting the table */}
      <Brace x1={gx(MAIN, 0)} y1={178} x2={gx(MAIN, 3) + MAIN.cw} y2={178} color={TEAL} start={six} />
      <Label x={gx(MAIN, 0) + gW(MAIN) / 2} y={116} start={six} size={52} color={TEAL}>4 columns</Label>
      <Brace x1={gx(MAIN, 3) + MAIN.cw + 24} y1={MAIN.oy} x2={gx(MAIN, 3) + MAIN.cw + 24} y2={MAIN.oy + gH(MAIN)} color={VIO} start={w(scene, 5, 'three')} />
      <Label x={PX - 14} y={480} center={false} start={w(scene, 5, 'rows')} size={52} color={VIO}>3 rows</Label>
      <EqSplit x={PX} y={590} size={64} parts={[[T`4 \times 3 =`, w(scene, 5, 'times')], [T`12`, w(scene, 5, 'twelve')], [<span key="p">factors</span>, w(scene, 5, 'factors')]]} lastColor={C.ink} />
      <Label x={gx(MAIN, 0) + gW(MAIN) / 2} y={730} start={w(scene, 5, 'each')} size={52} color={OK}>each one shows up exactly once</Label>
      {Array.from({ length: 12 }, (_, i) => {
        const c = i % 4, r = Math.floor(i / 4);
        const s = sparkAt + 6 + i * 3;
        const p = ease(f, s, 16);
        if (f < s || p >= 1) return null;
        return <div key={i} style={{ position: 'absolute', left: gx(MAIN, c) - 8, top: gy(MAIN, r) - 8, width: MAIN.cw + 16, height: MAIN.ch + 16, borderRadius: 28, border: `6px solid ${OK}`, opacity: 1 - p, transform: `scale(${1 + 0.12 * p})` }} />;
      })}
    </>
  );
};

// ---------- solution 1: the twos ----------
const TWO_AT = (scene: Scene) => [w(scene, 1, 'no'), w(scene, 1, 'one', 0, 0, 1), w(scene, 1, 'two', 0, 0, 2), w(scene, 1, 'three', 0, 0, 1)];
const Twos: SceneComponent = ({ scene }) => {
  const tAt = TWO_AT(scene);
  const keys: [number, number][] = [[w(scene, 0, 'look'), 0], [w(scene, 1, 'column', 0, 0, 1), 1], [w(scene, 1, 'column', 0, 0, 2), 2], [w(scene, 1, 'column', 0, 0, 3), 3]];
  const colX = (c: number) => gx(MAIN, c) + (MAIN.cw - 184) / 2;
  const tags: React.ReactNode[] = ['0 twos', <>1 two<br />each</>, <>2 twos<br />each</>, <>3 twos<br />each</>];
  return (
    <>
      <FTable g={MAIN} gridAt={-100} colAt={() => -100} rowAt={() => -100} cellAt={() => -100} lift badge={(c) => (c >= 1 ? { n: c, color: TEAL, at: tAt[c] + 3 } : null)} />
      <Scan g={MAIN} dir="col" keys={keys} color={TEAL} />
      {tags.map((t, c) => <Tag key={c} x={colX(c)} y={gy(MAIN, 2) + MAIN.ch + 24} start={tAt[c]} color={TEAL}>{t}</Tag>)}
      {/* L3 */}
      <Brace x1={gx(MAIN, 3) + MAIN.cw + 24} y1={MAIN.oy} x2={gx(MAIN, 3) + MAIN.cw + 24} y2={MAIN.oy + gH(MAIN)} color={TEAL} start={w(scene, 2, 'three')} />
      <Chip x={PX - 20} y={650} start={w(scene, 2, 'three')} color={TEAL} soft size={50}>3 numbers per column</Chip>
      <EqSplit x={PX} y={200} size={60} parts={[[T`(0`, w(scene, 2, 'zero')], [T`+ 1`, w(scene, 2, 'one')], [T`+ 2`, w(scene, 2, 'two')], [T`+ 3)`, w(scene, 2, 'three', 0, 0, 1)], [T`\times 3`, w(scene, 2, 'three', 0, 0, 2)]]} />
      {/* L4 */}
      <EqSplit x={PX} y={310} size={60} parts={[[T`0 + 1 + 2 + 3 = 6`, w(scene, 3, 'six')]]} />
      <EqSplit x={PX} y={420} size={60} parts={[[T`6 \times 3 =`, w(scene, 3, 'times')], [gc('18'), w(scene, 3, 'eighteen')]]} />
      <Box x={PX} y={510} color={TEAL} parts={[[T`${A_} =`, w(scene, 3, 'a')], [gc('18'), w(scene, 3, 'eighteen', 0, 0, 1)]]} />
    </>
  );
};

// ---------- solution 1: the threes ----------
const Threes: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const rAt = [w(scene, 0, 'no'), w(scene, 0, 'one'), w(scene, 0, 'two')];
  const keys: [number, number][] = [[w(scene, 0, 'top'), 0], [w(scene, 0, 'middle'), 1], [w(scene, 0, 'bottom'), 2]];
  const rtags = ['0 threes', '1 three each', '2 threes each'];
  const grn = w(scene, 3, 'thirty');
  const end = lineEnd(scene, 3);
  return (
    <>
      <FTable g={MAIN} lift badge={(_, r) => (r >= 1 ? { n: r, color: VIO, at: rAt[r] + 3 } : null)} />
      <Scan g={MAIN} dir="row" keys={keys} color={VIO} />
      {rtags.map((t, r) => <Tag key={r} x={gx(MAIN, 3) + MAIN.cw + 40} y={gy(MAIN, r) + 30} w={400} start={rAt[r]} end={L2} color={VIO}>{t}</Tag>)}
      {/* L2 */}
      <Brace x1={gx(MAIN, 0)} y1={gy(MAIN, 2) + MAIN.ch + 22} x2={gx(MAIN, 3) + MAIN.cw} y2={gy(MAIN, 2) + MAIN.ch + 22} color={VIO} start={w(scene, 1, 'four')} />
      <Label x={gx(MAIN, 0) + gW(MAIN) / 2} y={gy(MAIN, 2) + MAIN.ch + 50} start={w(scene, 1, 'four')} size={52} color={VIO}>4 numbers per row</Label>
      <EqSplit x={PX} y={200} size={60} parts={[[T`(0`, w(scene, 1, 'zero')], [T`+ 1`, w(scene, 1, 'one')], [T`+ 2)`, w(scene, 1, 'two')], [T`\times 4`, w(scene, 1, 'four', 0, 0, 1)], [vc('= 12'), w(scene, 1, 'twelve')]]} />
      {/* L3 */}
      <Box x={PX} y={320} color={VIO} parts={[[T`${B_} =`, w(scene, 2, 'b')], [vc('12'), w(scene, 2, 'twelve')]]} />
      <EqSplit x={PX} y={450} size={60} parts={[[T`${A_} + ${B_} =`, w(scene, 2, 'a')], [T`18`, w(scene, 2, 'eighteen')], [T`+ 12`, w(scene, 2, 'twelve', 0, 0, 1)]]} />
      <ChoiceRow x={PX} y={720} size={56} start={L3} greenAt={grn} />
      {/* L4 */}
      <EqSplit x={PX} y={540} size={104} parts={[[T`= 30`, grn]]} lastColor={OK} />
      <Confetti x={1620} y={620} start={grn} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pair them up (rotate the table 180 degrees) ----------
const PAIRS: [number, number, number, number][] = [[0, 0, 3, 2], [1, 0, 2, 2], [0, 1, 3, 1], [2, 0, 1, 2], [1, 1, 2, 1], [3, 0, 0, 2]];
const PCOL = [TEAL, VIO, AMB, '#2f8bff', '#e254a8', '#6b7a99'];
const PNUM: [number, number][] = [[1, 72], [2, 36], [3, 24], [4, 18], [6, 12], [8, 9]];
const pairOf = (c: number, r: number) => PAIRS.findIndex(([a, b, d, e]) => (a === c && b === r) || (d === c && e === r));
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const g = MAIN;
  const t2 = (i: number, word: string) => w(scene, i, word);
  const glowAt = [t2(1, 'seventy-two'), t2(1, 'thirty-six'), t2(1, 'twenty-four'), t2(2, 'eighteen'), t2(2, 'twelve'), t2(2, 'nine')];
  const firstAt = [t2(1, 'one'), t2(1, 'two'), t2(1, 'three'), t2(2, 'four'), t2(2, 'six'), t2(2, 'eight')];
  return (
    <>
      <FTable g={g} lift cellStyle={(c, r, ff) => {
        const k = pairOf(c, r);
        return ff >= glowAt[k] && ff < L5 ? { border: `6px solid ${PCOL[k]}`, background: `${PCOL[k]}22` } : {};
      }} />
      {/* corner link on L1, then each pair's partner tag in place */}
      <Win from={w(scene, 0, 'partners')} to={L5}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${gx(g, 0)} ${gy(g, 0) + g.ch / 2} Q ${g.ox - 120} ${gy(g, 2) + g.ch + 150} ${gx(g, 3) + g.cw / 2} ${gy(g, 2) + g.ch + 6}`} fill="none" stroke="#8d9ab3" strokeWidth={8} strokeLinecap="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - ease(f, w(scene, 0, 'partners'), 30))} />
        </svg>
      </Win>
      {Array.from({ length: g.nr }, (_, r) => Array.from({ length: g.nc }, (_, c) => {
        const k = pairOf(c, r);
        if (f < firstAt[k]) return null;
        const px = gx(g, c) + g.cw / 2, py = gy(g, r) + g.ch / 2;
        const ww = g.cw - 14, hh = g.ch - 64;
        const col = f >= glowAt[k] ? PCOL[k] : '#8d9ab3';
        const sc = pop(f, firstAt[k]);
        return (
          <div key={`${c}${r}`} style={{ position: 'absolute', left: px - ww / 2, top: py + 32 - hh / 2, width: ww, height: hh, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${col}`, background: '#fff', color: col, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${sc})`, opacity: f < L5 ? 1 : 0 }}>
            {'×'}{val(PAIRS[k][0] === c && PAIRS[k][1] === r ? PAIRS[k][2] : PAIRS[k][0], PAIRS[k][0] === c && PAIRS[k][1] === r ? PAIRS[k][3] : PAIRS[k][1])}
          </div>
        );
      }))}
      {/* the pairs, one row each */}
      <Win from={0} to={L5}>
        {PNUM.map(([a, b], k) => (
          <EqSplit key={k} x={PX} y={176 + k * 82} size={64} parts={[[T`${a} \times`, firstAt[k]], [T`${b}`, glowAt[k]], [<span key="g" style={{ color: MET }}>= 72</span>, glowAt[k] + 6]]} />
        ))}
        <EqSplit x={PX} y={660} size={64} parts={[[T`12 \text{ factors} \to`, w(scene, 3, 'twelve')], [T`6 \text{ pairs}`, w(scene, 3, 'six')]]} />
        <EqSplit x={PX} y={748} size={72} parts={[[T`\text{product} = 72`, w(scene, 3, 'seventy-two', 0, 0, 1)]]} end={w(scene, 3, 'sixth') - 4} />
        <EqSplit x={PX} y={748} size={72} parts={[[T`\text{product} = 72^{6}`, w(scene, 3, 'sixth') - 4]]} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={INF}>
        <EqSplit x={PX} y={250} size={64} parts={[[T`72 =`, w(scene, 4, 'seventy-two')], [T`2^{3}`, w(scene, 4, 'cubed')], [T`\times`, w(scene, 4, 'times')], [T`3^{2}`, w(scene, 4, 'squared')]]} />
        <EqSplit x={PX} y={370} size={64} parts={[[T`72^{6} =`, w(scene, 4, 'sixth')], [gc('2^{18}'), w(scene, 4, 'eighteenth')], [T`\times`, w(scene, 4, 'times', 0, 0, 1)], [vc('3^{12}'), w(scene, 4, 'twelfth')]]} />
        <Chip x={1290} y={510} center start={w(scene, 5, 'eighteen')} color={TEAL} soft size={50}><Tex tex={T`\uparrow ${A_} = 18`} size={50} color={C.ink} /></Chip>
        <Chip x={1610} y={510} center start={w(scene, 5, 'twelve')} color={VIO} soft size={50}><Tex tex={T`\uparrow ${B_} = 12`} size={50} color={C.ink} /></Chip>
        <Card x={PX} y={640} w={780} h={190} start={w(scene, 5, 'pick')} color={OK} />
        <Label x={PX + 390} y={662} start={w(scene, 5, 'pick')} size={56} weight={900}>Know the factor count?</Label>
        <Label x={PX + 390} y={744} start={w(scene, 5, 'pick', 0, 12)} size={56} weight={900} color={OK}>Pair them!</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const hdr = (val: string, s: number) => <Chip x={150} y={185} start={s} color={RED} size={60}>{val}</Chip>;
  const X = 150;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {/* 12: the count */}
      <Win from={0} to={L2}>
        {hdr('12', w(scene, 0, 'twelve'))}
        <Label x={X} y={330} center={false} size={56} start={w(scene, 0, 'number')}>12 = how many factors</Label>
        <Label x={X} y={440} center={false} size={56} color={RED} start={w(scene, 0, 'but')}>but they ask for the product</Label>
      </Win>
      {/* 5: one factor only */}
      <Win from={L2} to={L4}>
        {hdr('5', w(scene, 1, 'five'))}
        <EqSplit x={X} y={310} size={64} parts={[[T`72 =`, w(scene, 1, 'seventy-two')], [T`2^{3}`, w(scene, 1, 'cubed')], [T`\times`, w(scene, 1, 'times')], [T`3^{2}`, w(scene, 1, 'squared')]]} />
        <EqSplit x={X} y={430} size={64} parts={[[T`3 + 2`, w(scene, 1, 'three', 0, 0, 1)], [T`= 5`, w(scene, 1, 'two', 0, 10, 1)]]} />
        <Label x={X} y={560} center={false} size={56} color={RED} start={w(scene, 2, 'just')}>just ONE factor</Label>
        <EqSplit x={X} y={660} size={64} parts={[[<span key="a">we need all</span>, w(scene, 2, 'we')], [<span key="b" style={{ color: OK }}>12</span>, w(scene, 2, 'twelve')], [<span key="c">multiplied</span>, w(scene, 2, 'multiplied')]]} />
      </Win>
      {/* 60: forgot to halve */}
      <Win from={L4} to={L6}>
        {hdr('60', w(scene, 3, 'sixty'))}
        <Win from={L4} to={L5}>
          <Eq x={X} y={300} start={w(scene, 3, 'seventy-two')} end={w(scene, 3, 'twelfth')} tex={T`72`} size={72} />
          <Eq x={X} y={300} start={w(scene, 3, 'twelfth')} tex={T`72^{12}`} size={72} />
          <Label x={X} y={440} center={false} size={56} color={RED} start={w(scene, 3, 'one')}>one 72 for every factor</Label>
        </Win>
        <Win from={L5} to={L6}>
          <EqSplit x={X} y={300} size={64} parts={[[T`72^{12} =`, w(scene, 4, 'two')], [gc('2^{36}'), w(scene, 4, 'thirty-sixth')], [T`\times`, w(scene, 4, 'times')], [vc('3^{24}'), w(scene, 4, 'twenty-fourth')]]} />
          <EqSplit x={X} y={420} size={64} parts={[[T`36 + 24 =`, w(scene, 4, 'twenty-fourth', 0, 8)], [T`60`, w(scene, 4, 'twenty-fourth', 0, 18)]]} />
          <Chip x={X} y={560} start={w(scene, 4, 'two', 0, 0, 1)} color={RED} soft size={56}>2 factors → one 72</Chip>
        </Win>
      </Win>
      {/* 15: halved twice */}
      <Win from={L6} to={INF}>
        {hdr('15', w(scene, 5, 'fifteen'))}
        <Win from={L6} to={at(scene, 6)}>
          <EqSplit x={X} y={290} size={76} parts={[[T`12`, w(scene, 5, 'twelve')], [T`\xrightarrow{\div 2} 6`, w(scene, 5, 'six')], [T`\xrightarrow{\div 2} 3`, w(scene, 5, 'three')]]} />
          <Eq x={X} y={450} start={w(scene, 5, 'seventy-two')} end={w(scene, 5, 'cubed')} tex={T`72`} size={72} />
          <Eq x={X} y={450} start={w(scene, 5, 'cubed')} tex={T`72^{3}`} size={72} />
        </Win>
        <Win from={at(scene, 6)} to={INF}>
          <EqSplit x={X} y={300} size={64} parts={[[T`72^{3} =`, w(scene, 6, 'two')], [gc('2^{9}'), w(scene, 6, 'ninth')], [T`\times`, w(scene, 6, 'times')], [vc('3^{6}'), w(scene, 6, 'sixth')]]} />
          <EqSplit x={X} y={420} size={64} parts={[[T`9 + 6 =`, w(scene, 6, 'nine')], [T`15`, w(scene, 6, 'six', 0, 8)]]} />
          <EqSplit x={X} y={560} size={72} color={OK} parts={[[T`6 \text{ pairs} \to 72^{6}`, w(scene, 6, 'six', 0, 0, 1)]]} />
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
      <Sp s={s[0]}>Multiply all the positive factors of </Sp><Sp s={s[1]}>48.</Sp>{' '}
      <Sp s={s[2]}>Write the product as <Tex tex={T`2^{${A_}} \times 3^{${B_}}`} size={sz} />.</Sp>{' '}
      <Sp s={s[3]}>What is <Tex tex={T`${A_} + ${B_}`} size={sz} />?</Sp>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={270} w={1800} sz={64} s={[w(scene, 0, 'multiply'), w(scene, 0, 'forty-eight'), w(scene, 1, 'write'), w(scene, 1, 'what')]} />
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
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L6 = at(scene, 5);
  const g = VAR;
  const cols = [37, 46, 55, 64, 73];
  const rows = [109, 119];
  const cells = Array.from({ length: 10 }, (_, i) => 130 + i * 4);
  const lastEnd = lineEnd(scene, 6);
  const bottom = w(scene, 3, 'bottom');
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <EqSplit x={960} y={220} center size={80} parts={[[T`48 =`, w(scene, 0, 'forty-eight')], [T`16`, w(scene, 0, 'sixteen')], [T`\times`, w(scene, 0, 'times')], [T`3`, w(scene, 0, 'three')]]} />
        <EqSplit x={960} y={380} center size={80} parts={[[T`= ${gc('2^{4}')}`, w(scene, 0, 'fourth')], [T`\times`, w(scene, 0, 'times', 0, 0, 1)], [vc('3'), w(scene, 0, 'three', 0, 0, 1)]]} />
      </Win>
      {/* L2-L5: the 5 x 2 table */}
      <FTable g={g} lift gridAt={w(scene, 1, 'table')} colAt={(c) => L2 + cols[c]} rowAt={(r) => L2 + rows[r]} cellAt={(c, r) => L2 + cells[r * 5 + c]}
        cellStyle={(c, r, f) => (r === 1 && f >= bottom && f < L6 ? { border: `6px solid ${VIO}`, background: VT } : {})} end={L6} />
      <Win from={L2} to={L3}>
        <EqSplit x={PX + 10} y={330} size={64} parts={[[T`5 \times 2 =`, w(scene, 1, 'ten', 0, -10)], [T`10`, w(scene, 1, 'ten')], [<span key="f">factors</span>, w(scene, 1, 'factors')]]} />
      </Win>
      <Win from={L3} to={L6}>
        <EqSplit x={PX} y={190} size={60} parts={[[T`(0`, w(scene, 2, 'zero')], [T`+ 1`, w(scene, 2, 'one')], [T`+ 2`, w(scene, 2, 'two')], [T`+ 3`, w(scene, 2, 'three')], [T`+ 4)`, w(scene, 2, 'four')], [T`\times 2`, w(scene, 2, 'two', 0, 0, 1)]]} />
        <EqSplit x={PX} y={290} size={60} parts={[[T`10`, w(scene, 2, 'ten')], [T`\times 2 =`, w(scene, 2, 'times')], [gc('20'), w(scene, 2, 'twenty')]]} />
        <Box x={PX} y={390} color={TEAL} parts={[[T`${A_} =`, w(scene, 2, 'twenty')], [gc('20'), w(scene, 2, 'twenty', 0, 2)]]} />
        <Box x={PX + 380} y={390} color={VIO} parts={[[T`${B_} =`, w(scene, 3, 'that\'s')], [vc('5'), w(scene, 3, 'five', 0, 0, 1)]]} />
        <EqSplit x={PX} y={540} size={60} parts={[[T`5 \text{ pairs} \to`, w(scene, 4, 'five')], [T`48^{5}`, w(scene, 4, 'fifth')]]} />
        <EqSplit x={PX} y={640} size={60} parts={[[T`48^{5} =`, w(scene, 4, 'two')], [gc('2^{20}'), w(scene, 4, 'twentieth')], [T`\times`, w(scene, 4, 'times')], [vc('3^{5}'), w(scene, 4, 'fifth', 0, 0, 1)]]} />
      </Win>
      {/* L6-L7 */}
      <Win from={L6} to={INF}>
        <EqSplit x={960} y={250} center size={90} parts={[[T`${A_} + ${B_} =`, w(scene, 5, 'a')], [T`20`, w(scene, 5, 'twenty')], [T`+`, w(scene, 5, 'plus', 0, 0, 1)], [T`5`, w(scene, 5, 'five')]]} />
        <EqSplit x={960} y={430} center size={150} parts={[[T`= 25`, w(scene, 6, 'twenty-five')]]} lastColor={OK} />
        <Confetti x={1500} y={560} start={w(scene, 6, 'twenty-five')} seed={9} />
      </Win>
      <Chime start={lastEnd} />
    </>
  );
};

const Outline: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number }> = ({ x, y, w: ww, h, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', borderRadius: 20, border: `7px solid ${color}`, opacity: ease(f, start, 8) }} />;
};
// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const cell = (c: number, r: number) => (
    <div key={`${c}${r}`} style={{ position: 'absolute', left: 340 + c * 110, top: 300 + r * 80, width: 100, height: 70, borderRadius: 14, background: '#fff', border: '4px solid #cfd4e2' }} />
  );
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={190} start={w(scene, 0, 'factors')} size={64} weight={900}>Factors pair up to make the number</Label>
        <Eq x={960} y={330} center start={w(scene, 0, 'product')} end={w(scene, 0, 'to')} tex={T`\text{product} = \text{number}`} size={84} />
        <Eq x={960} y={330} center start={w(scene, 0, 'to')} tex={T`\text{product} = \text{number}^{\text{half the factor count}}`} size={84} />
        <Chip x={960} y={560} center start={w(scene, 0, 'half')} color={VIO} soft size={64}><Tex tex={T`\text{e.g. } 72^{6}`} size={64} color={C.ink} /></Chip>
      </Win>
      <Win from={L2} to={INF}>
        {[0, 1, 2, 3].map((c) => [0, 1, 2].map((r) => cell(c, r)))}
        <Outline x={334} y={294} w={112} h={242} color={TEAL} start={w(scene, 1, 'twos')} />
        <Outline x={334} y={294} w={442} h={82} color={VIO} start={w(scene, 1, 'threes')} />
        <Label x={900} y={340} center={false} size={56} weight={900} color={TEAL} start={w(scene, 1, 'twos')}>2s: column by column</Label>
        <Label x={900} y={480} center={false} size={56} weight={900} color={VIO} start={w(scene, 1, 'threes')}>3s: row by row</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Build a factor table for your own age next. Have fun multiplying!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the calculator, "= 2^a x 3^b ?", a few tiles spilling out. No answer, no table, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only 2s', <span key="u">and <span style={{ color: VIO }}>3s?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 580 }}>
      <div style={{ position: 'absolute', left: -70, top: 20, width: 740, height: 400, borderRadius: 44, background: '#dfe3ee', border: '6px solid #c3c9da', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>
        <div style={{ position: 'absolute', left: 28, top: 28, right: 28, height: 230, borderRadius: 24, background: '#f4fbf8', border: `5px solid ${TEAL}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`1\!\times\!2\!\times\!3\!\times\!4\!\times\!6\!\times\!\cdots\!\times\!72`} size={48} color={C.ink} /></div>
          <Tex tex={T`= \textcolor{#0cc281}{2}^{\textcolor{#7b61ff}{a}} \times \textcolor{#7b61ff}{3}^{\textcolor{#7b61ff}{b}}`} size={92} color={C.ink} />
        </div>
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: 30 + c * 172, top: 280 + r * 42, width: 146, height: 30, borderRadius: 12, background: c === 3 ? TEAL : '#fff', boxShadow: '0 3px 6px rgba(30,40,80,0.12)' }} />
        )))}
      </div>
      <div style={{ position: 'absolute', right: -10, top: 300, width: 110, height: 110, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(10deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      {[['2', TEAL, 20, 450, -12], ['3', VIO, 110, 500, 14], ['2', TEAL, 215, 455, 8], ['3', VIO, 320, 505, -10], ['2', TEAL, 420, 450, 16], ['3', VIO, 520, 495, -8], ['2', TEAL, 585, 440, 10]].map(([t, col, x, y, rot], i) => (
        <div key={i} style={{ position: 'absolute', left: x as number, top: y as number, width: 76, height: 76, borderRadius: 18, background: col as string, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot}deg)`, boxShadow: '0 4px 10px rgba(30,40,80,0.22)' }}>{t}</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
