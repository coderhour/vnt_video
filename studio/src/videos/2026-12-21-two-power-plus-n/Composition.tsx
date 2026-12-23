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

export const SLUG = '2026-12-21-two-power-plus-n';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const TEAL = '#12a8bd';
const MET = '#8d9ab3';
const VT = 'rgba(123, 97, 255, 0.16)';

// ---------- word timing (words.json: frame of each spoken word, relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WSC = new Map<string, [string, number][]>();
/** Tokens of line i; hyphenated words ("twenty-six") are split into two tokens at the same frame. */
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  let r = WSC.get(key);
  if (!r) {
    r = [];
    for (const [w, f] of (WORDS as unknown as Words)[key]) for (const p of w.split('-')) r.push([p, f]);
    WSC.set(key, r);
  }
  return r;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word within the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- building blocks ----------
/** A fade/pop-in piece (inline); keeps its space before `at`, so rows never jump. */
const Fx: React.FC<{ at: number; end?: number; pp?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ at: a, end = INF, pp = false, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (1 - ease(f, end - 7, 7));
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', opacity: o, transform: pp ? `scale(${0.5 + 0.5 * Math.min(1.1, pop(f, a))})` : `translateY(${(1 - ease(f, a, 10)) * 12}px)`, ...style }}>{children}</span>
  );
};
/** An absolutely placed row of Fx pieces (left edge at x, or right edge at xr, or centred at x). */
const Rw: React.FC<{ x?: number; xr?: number; y: number; center?: boolean; gap?: number; children: React.ReactNode }> = ({ x, xr, y, center = false, gap = 14, children }) => (
  <div style={{ position: 'absolute', top: y, ...(xr !== undefined ? { right: 1920 - xr } : { left: x }), transform: center ? 'translateX(-50%)' : undefined, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>{children}</div>
);
const Tx: React.FC<{ sz?: number; c?: string; w?: number; children: React.ReactNode }> = ({ sz = 56, c = C.ink, w = 800, children }) => (
  <span style={{ fontSize: sz, fontWeight: w, color: c, lineHeight: 1.2 }}>{children}</span>
);
const Tk: React.FC<{ tex: string; sz?: number; c?: string }> = ({ tex, sz = 60, c = C.ink }) => <Tex tex={tex} size={sz} color={c} />;
/** A last-digit tile. */
const DT: React.FC<{ d: string; c: string; sz?: number; glow?: boolean; blank?: boolean }> = ({ d, c, sz = 64, glow = false, blank = false }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', width: sz * 1.15, height: sz * 1.3, borderRadius: sz * 0.22, background: blank ? '#fff' : c, border: blank ? `6px dashed ${c}` : 'none', color: '#fff', fontSize: sz, fontWeight: 900, boxShadow: glow ? `0 0 28px 6px ${c}` : '0 3px 10px rgba(30,40,80,0.18)' }}>{d}</span>
);
const Lead: React.FC<{ d: string; sz?: number }> = ({ d, sz = 64 }) => <span style={{ fontSize: sz, fontWeight: 900, color: MET }}>{d}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
/** A pill whose pieces are Fx children; `hot` fills it with its colour. */
const Pl: React.FC<{ x: number; y: number; color: string; start: number; hot?: number; end?: number; children: React.ReactNode }> = ({ x, y, color, start, hot = INF, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = ease(f, hot, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: h > 0.5 ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 900, color: h > 0.5 ? '#fff' : color, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hot) / 20)))})`, transformOrigin: '0 50%' }}>{children}</div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dash?: boolean }> = ({ x, y, w, h, color, start, end = INF, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 16, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};
const Big: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 200 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** "]" bracket + a count, right of a list. */
const Br: React.FC<{ x: number; y: number; h: number; n: string; start: number; color: string }> = ({ x, y, h, n, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.8 + 0.2 * pop(f, start)})`, transformOrigin: '0 50%' }}>
      <svg width={30} height={h} style={{ position: 'absolute', left: 0, top: 0 }}><path d={`M2,4 H24 V${h - 4} H2`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ position: 'absolute', left: 40, top: 0, height: h, display: 'flex', alignItems: 'center', fontSize: 72, fontWeight: 900, color }}>{n}</div>
    </div>
  );
};

// ---------- loop wheel ----------
const WR = 200, WD = 104;
const slotAng = (i: number) => -90 + 90 * i;
const Wheel: React.FC<{ cx: number; cy: number; digits: string[]; fill?: number[]; lit?: Record<number, [number, string]>; arrow?: [number, number][]; start?: number; end?: number; color?: string }> = ({
  cx, cy, digits, fill = [0, 0, 0, 0], lit = {}, arrow = [], start = 0, end = INF, color = VIO,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let ang = -90;
  let prev = -90;
  for (const [fr, i] of arrow) {
    if (f >= fr) { const t = -90 + 90 * i; ang = prev + (t - prev) * ease(f, fr, 14); prev = t; }
  }
  const arrowOn = arrow.length > 0 && f >= arrow[0][0];
  const ords = ['1st', '2nd', '3rd', '4th'];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={WR} fill="none" stroke="#d6d0ff" strokeWidth={10} strokeDasharray="4 20" strokeLinecap="round" />
        {[-45, 45, 135, 225].map((a) => {
          const px = cx + WR * Math.cos((a * Math.PI) / 180), py = cy + WR * Math.sin((a * Math.PI) / 180);
          return <polygon key={a} points="0,-20 18,14 -18,14" fill={color} transform={`translate(${px} ${py}) rotate(${a + 180})`} />;
        })}
        {arrowOn && (() => {
          const px = cx + (WR + 78) * Math.cos((ang * Math.PI) / 180), py = cy + (WR + 78) * Math.sin((ang * Math.PI) / 180);
          return <polygon points="0,-26 24,20 -24,20" fill={AMB} transform={`translate(${px} ${py}) rotate(${ang + 270})`} />;
        })()}
      </svg>
      {ords.map((o, i) => {
        const a = (slotAng(i) * Math.PI) / 180;
        return <div key={o} style={{ position: 'absolute', left: cx + 88 * Math.cos(a) - 50, top: cy + 88 * Math.sin(a) - 30, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>{o}</div>;
      })}
      {digits.map((d, i) => {
        const a = (slotAng(i) * Math.PI) / 180;
        const l = lit[i];
        const on = l && f >= l[0];
        const filled = f >= fill[i];
        const pl = on ? Math.sin(Math.PI * Math.min(1, (f - l[0]) / 24)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: cx + WR * Math.cos(a) - WD / 2, top: cy + WR * Math.sin(a) - WD / 2, width: WD, height: WD, boxSizing: 'border-box', borderRadius: '50%', background: on ? l[1] : VT, border: `6px solid ${on ? l[1] : color}`, color: on ? '#fff' : color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, transform: `scale(${1 + 0.18 * pl})`, boxShadow: on ? `0 0 26px ${l[1]}` : 'none' }}>
            <span style={{ opacity: filled ? ease(f, fill[i], 6) : 0 }}>{d}</span>
          </div>
        );
      })}
    </div>
  );
};
const slotXY = (cx: number, cy: number, i: number): [number, number] => [cx + WR * Math.cos((slotAng(i) * Math.PI) / 180), cy + WR * Math.sin((slotAng(i) * Math.PI) / 180)];
/** A tile that flies from one place to another (both are tile centres). */
const Fly: React.FC<{ d: string; from: [number, number]; to: [number, number]; at: number; dur?: number; c: string }> = ({ d, from, to, at: a, dur = 14, c }) => {
  const f = useCurrentFrame();
  if (f < a || f > a + dur + 1) return null;
  const p = ease(f, a, dur);
  const x = from[0] + (to[0] - from[0]) * p, y = from[1] + (to[1] - from[1]) * p - 60 * Math.sin(Math.PI * p);
  const s = 64;
  return <div style={{ position: 'absolute', left: x - s * 0.575, top: y - s * 0.65, width: s * 1.15, height: s * 1.3, borderRadius: s * 0.22, background: c, color: '#fff', fontSize: s, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.25)' }}>{d}</div>;
};

// ---------- the number grid ----------
const GX = 990, CW = 88, CH = 72;
type Cs = { bg?: string; fg?: string; bd?: string; op?: number; x?: boolean };
const Grid: React.FC<{ rows?: number; y0?: number; start?: number; end?: number; st: (n: number, f: number) => Cs; pulse?: Record<number, number> }> = ({ rows = 10, y0 = 104, start = 0, end = INF, st, pulse = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cells = [];
  for (let n = 1; n <= rows * 10; n++) {
    const s = st(n, f);
    const c = (n - 1) % 10, r = Math.floor((n - 1) / 10);
    const p = pulse[n] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[n]) / 22)));
    cells.push(
      <div key={n} style={{ position: 'absolute', left: GX + c * CW, top: y0 + r * CH, width: CW - 4, height: CH - 4, boxSizing: 'border-box', borderRadius: 14, background: s.bg ?? '#fff', border: `3px solid ${s.bd ?? '#e3e6ee'}`, color: s.fg ?? '#8d9ab3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, letterSpacing: n === 100 ? -3 : 0, opacity: s.op ?? 1, transform: `scale(${1 + 0.2 * p})`, zIndex: p > 0 ? 2 : 0 }}>
        {n}
        {s.x && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-14deg)' }} />}
      </div>,
    );
  }
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>{cells}</div>;
};
const cellXY = (n: number, y0 = 104): [number, number] => [GX + ((n - 1) % 10) * CW, y0 + Math.floor((n - 1) / 10) * CH];
const GOOD = (c: string): Cs => ({ bg: c, fg: '#fff', bd: c });
const BAD: Cs = { bg: '#eceef4', fg: '#b6bccb', bd: '#d5d9e4' };
const MISS: Cs = { bg: '#fde8e8', fg: RED, bd: '#f3b4b4' };

// ---------- question card and the choice row ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; vt?: boolean }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, vt = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  const base = vt ? 7 : 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many whole numbers <Tex tex="n" size={sz} /> {mk(m2, vt ? 'from 1 to 60' : 'from 1 to 100')} is {mk(m1, <Tex tex={`${base}^n + n`} size={sz} />)} a {mk(m3, 'multiple of 10')}?
    </div>
  );
};
const CH_ = ['5', '10', '20', '25', '50'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH_.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const gst = (marks: [number, number, Cs][]) => (n: number, f: number) => {
  let r: Cs = {};
  for (const [m, a, s] of marks) if (m === n && f >= a) r = s;
  return r;
};
const Ub: React.FC<{ start: number; color: string; text: string }> = ({ start, color, text }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 6, right: 6, bottom: -30, height: 22, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderBottom: `7px solid ${color}`, borderRadius: '0 0 12px 12px', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: '50%', top: '100%', transform: 'translateX(-50%)', marginTop: 40, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color }}>{text}</div>
    </div>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color: string; end?: number }> = ({ x, y, w, h = 44, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 20), height: h, borderRadius: 10, background: color }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = wf(scene, 0, 'sixty');
  const tw = wf(scene, 0, 'two');
  const pl = wf(scene, 0, 'plus');
  const en = wf(scene, 0, 'ends');
  const ze = wf(scene, 0, 'zero');
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 150, height: 150, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, sx, 6), transform: `scale(${pop(f, sx)})`, boxShadow: '0 10px 24px rgba(123,97,255,0.35)' }}>66</div>
      <Rw x={135} y={305} center><Fx at={wf(scene, 0, 'kendra')}><Tx sz={50} c={VIO}>Kendra</Tx></Fx></Rw>
      <Rw xr={1640} y={360}><Fx at={tw}><Tk tex={T`2^{66} = 73{,}786{,}976{,}294{,}838{,}206{,}464`} sz={64} /></Fx></Rw>
      <Rw xr={1640} y={460}><Fx at={pl}><Tk tex={T`+\;66`} sz={64} /></Fx></Rw>
      <div style={{ position: 'absolute', left: 560, top: 556, width: 1080, height: 7, borderRadius: 4, background: C.ink, opacity: ease(f, en, 8) }} />
      <Rw xr={1640} y={580} gap={4}>
        <Fx at={en}><Tk tex={T`73{,}786{,}976{,}294{,}838{,}206{,}53`} sz={64} c={MET} /></Fx>
        <Fx at={ze} pp><DT d="0" c={OK} glow /></Fx>
      </Rw>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'five'), wf(scene, 3, 'ten'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty', 0, 0, 1), wf(scene, 3, 'fifty')];
  return (
    <>
      <Win from={0} to={at(scene, 1)}>
        <Rw x={960} y={112} center gap={6}>
          <Tk tex={T`2^{66} + 66 = \ldots 206{,}53`} sz={58} />
          <DT d="0" c={OK} sz={58} glow />
        </Rw>
      </Win>
      <QCard y={235} w={1800} sz={52} m1={wf(scene, 1, 'power')} m2={wf(scene, 2, 'from')} m3={wf(scene, 2, 'multiple')} />
      <ChoiceRow x={520} y={520} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const only = wf(scene, 1, 'only');
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={320} size={48} />
      <Rw x={100} y={440} gap={16}>
        <Fx at={wf(scene, 0, 'multiple')}><Tx sz={60}>multiple of</Tx></Fx>
        <Fx at={wf(scene, 0, 'ten')}><Tx sz={60} c={VIO}>10</Tx></Fx>
        <Fx at={wf(scene, 0, 'ends')}><Tx sz={60}>= ends in</Tx></Fx>
        <Fx at={wf(scene, 0, 'zero')}><Tx sz={60}>…</Tx></Fx>
        <Fx at={wf(scene, 0, 'zero')} pp><DT d="0" c={OK} sz={60} /></Fx>
      </Rw>
      <Rw x={330} y={570} gap={14}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
          <Fx at={wf(scene, 1, 'two')}><Tx sz={60}>…</Tx></Fx>
          <Fx at={wf(scene, 1, 'two')} pp><DT d="" c={VIO} sz={60} blank /></Fx>
          <Fx at={wf(scene, 1, 'whole')}><Tx sz={60}>+</Tx></Fx>
          <Fx at={wf(scene, 1, 'numbers')}><Tx sz={60}>…</Tx></Fx>
          <Fx at={wf(scene, 1, 'numbers')} pp><DT d="" c={OK} sz={60} blank /></Fx>
          <Ub start={only} color={VIO} text="only these decide this" />
        </div>
        <Fx at={wf(scene, 1, 'the', 0, 0, 1)}><Tx sz={60}>=</Tx></Fx>
        <Fx at={wf(scene, 1, 'the', 0, 0, 1)}><Tx sz={60}>…</Tx></Fx>
        <Fx at={wf(scene, 1, 'sum')} pp><DT d="" c={MET} sz={60} blank /></Fx>
      </Rw>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={52} />
    <ChoiceRow x={60} y={440} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the last digits of the powers of 2 ----------
const PRY = (k: number) => 230 + k * 96;
const TX = 545;
const WCX = 1400, WCY = 450;
const Loop: SceneComponent = ({ scene }) => {
  const rows = [
    { tex: T`2^{1} =`, lead: '', d: '2', a: wf(scene, 1, 'two'), da: wf(scene, 1, 'two') },
    { tex: T`2^{2} =`, lead: '', d: '4', a: wf(scene, 1, 'four'), da: wf(scene, 1, 'four') },
    { tex: T`2^{3} =`, lead: '', d: '8', a: wf(scene, 1, 'eight'), da: wf(scene, 1, 'eight') },
    { tex: T`2^{4} =`, lead: '1', d: '6', a: wf(scene, 1, 'sixteen'), da: wf(scene, 1, 'ends in six', 2) },
    { tex: T`2^{5} =`, lead: '3', d: '2', a: wf(scene, 1, 'thirty'), da: wf(scene, 1, 'ends in two', 2) },
  ];
  const tf = sq(scene, 2, 'two four eight six', 'loops').map((x) => x);
  const dg = ['2', '4', '8', '6'];
  const arrow: [number, number][] = [[tf[0] + 8, 0], [tf[1] + 8, 1], [tf[2] + 8, 2], [tf[3] + 8, 3], [tf[3] + 40, 4]];
  const f = useCurrentFrame();
  const again = wf(scene, 1, 'again');
  return (
    <>
      <Label x={100} y={135} start={wf(scene, 0, 'list')} size={60}>powers of 2 → last digit</Label>
      {rows.map((r, k) => (
        <Rw key={k} x={100} y={PRY(k)}>
          <Fx at={r.a} style={{ width: 330, justifyContent: 'flex-end' }}><Tk tex={r.tex} sz={64} /></Fx>
          <Fx at={r.a} style={{ width: 50 }}>{r.lead && <Lead d={r.lead} />}</Fx>
          <Fx at={r.da} pp style={{ transform: k === 4 || k === 0 ? `scale(${1 + 0.15 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - again) / 20)))})` : undefined }}><DT d={r.d} c={VIO} glow={(k === 0 || k === 4) && f >= again && f < again + 40} /></Fx>
        </Rw>
      ))}
      <Label x={100} y={735} start={wf(scene, 2, 'double')} size={52} color={VIO}>double it, keep the last digit</Label>
      <Wheel cx={WCX} cy={WCY} digits={dg} fill={tf.map((x) => x + 14)} arrow={arrow} start={wf(scene, 2, 'loops')} />
      {tf.map((t, k) => (
        <Fly key={k} d={dg[k]} from={[TX, PRY(k) + 42]} to={slotXY(WCX, WCY, k)} at={t} c={VIO} />
      ))}
    </>
  );
};

const Even: SceneComponent = ({ scene }) => {
  const l2 = wf(scene, 1, 'four');
  const hot1 = wf(scene, 2, 'second');
  const hot2 = wf(scene, 3, 'fourth');
  return (
    <>
      <Rw x={60} y={150}>
        <Fx at={wf(scene, 0, 'two')}><Tk tex={T`2^n`} sz={64} /></Fx>
        <Fx at={wf(scene, 0, 'always')}><Tx sz={60}>is</Tx></Fx>
        <Fx at={wf(scene, 0, 'even')}><Tx sz={60} c={VIO}>even</Tx></Fx>
      </Rw>
      <Rw x={60} y={245}>
        <Fx at={wf(scene, 0, 'an')}><Tx sz={56}>even + n</Tx></Fx>
        <Fx at={wf(scene, 0, 'end')}><Tx sz={56}>ends in</Tx></Fx>
        <Fx at={wf(scene, 0, 'zero')} pp><DT d="0" c={OK} sz={56} /></Fx>
        <Fx at={wf(scene, 0, 'only')}><Tx sz={56}>→ n even</Tx></Fx>
      </Rw>
      <Pl x={60} y={370} color={AMB} start={l2} hot={hot1}>
        <span>n ÷ 4</span><span>leaves 2</span>
      </Pl>
      <Pl x={60} y={470} color={BLU} start={l2 + 8} hot={hot2}>
        <span>n ÷ 4</span><span>leaves 0</span>
      </Pl>
      <Rw x={470} y={378}><Fx at={wf(scene, 2, 'like')}><Tx sz={52} c={MET}>n = 2, 6, 10</Tx></Fx></Rw>
      <Rw x={470} y={478}><Fx at={wf(scene, 3, 'like')}><Tx sz={52} c={MET}>n = 4, 8, 12</Tx></Fx></Rw>
      <Rw x={60} y={590}>
        <Fx at={wf(scene, 2, 'two', 0, 0, 2)}><Tk tex={T`2^n`} sz={64} /></Fx>
        <Fx at={wf(scene, 2, 'ends')}><Tx sz={60}>ends in</Tx></Fx>
        <Fx at={wf(scene, 2, 'four')} pp><DT d="4" c={VIO} /></Fx>
      </Rw>
      <Rw x={60} y={690}>
        <Fx at={wf(scene, 3, 'two')}><Tk tex={T`2^n`} sz={64} /></Fx>
        <Fx at={wf(scene, 3, 'ends')}><Tx sz={60}>ends in</Tx></Fx>
        <Fx at={wf(scene, 3, 'six')} pp><DT d="6" c={VIO} /></Fx>
      </Rw>
      <Wheel cx={1450} cy={450} digits={['2', '4', '8', '6']} lit={{ 1: [hot1, AMB], 3: [hot2, BLU] }} />
    </>
  );
};

// ---------- solution 1: case 1 ----------
const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t26 = wf(scene, 2, 'twenty');
  const t46 = wf(scene, 3, 'forty');
  const t66 = wf(scene, 3, 'sixty');
  const t86 = wf(scene, 3, 'eighty');
  const kn = wf(scene, 3, "kendra's");
  const rest = wf(scene, 2, 'so');
  const marks: [number, number, Cs][] = [
    [6, wf(scene, 1, 'six does'), GOOD(OK)],
    [16, wf(scene, 2, "doesn't"), { ...BAD, x: true }],
    [26, t26, GOOD(OK)],
    [36, wf(scene, 2, 'thirty'), BAD],
    [56, rest, BAD], [76, rest, BAD], [96, rest, BAD],
    [46, t46, GOOD(OK)], [66, t66, GOOD(OK)], [86, t86, GOOD(OK)],
  ];
  const [jx, jy] = cellXY(66);
  return (
    <>
      <Grid st={gst(marks)} pulse={{ 66: kn, 6: wf(scene, 1, 'six does') }} />
      <Box x={GX + 5 * CW - 4} y={98} w={CW + 4} h={10 * CH + 10} color={VIO} dash start={wf(scene, 0, 'end in six', 2)} />
      <Rw x={60} y={135}>
        <Fx at={0}><span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900 }}>Case 1</span></Fx>
        <Fx at={wf(scene, 0, 'two')}><Tk tex={T`2^n`} sz={60} /></Fx>
        <Fx at={wf(scene, 0, 'ends')}><Tx sz={52}>ends in</Tx></Fx>
        <Fx at={wf(scene, 0, 'four')} pp><DT d="4" c={VIO} sz={56} /></Fx>
      </Rw>
      <Rw x={60} y={240}>
        <Fx at={wf(scene, 0, 'then')}><Tx sz={56}>n ends in</Tx></Fx>
        <Fx at={wf(scene, 0, 'end in six', 2)} pp><DT d="6" c={OK} sz={56} /></Fx>
      </Rw>
      <Rw x={60} y={345} gap={12}>
        <Fx at={wf(scene, 0, 'because four', 1)} pp><DT d="4" c={VIO} sz={56} /></Fx>
        <Fx at={wf(scene, 0, 'plus')}><Tx sz={56}>+</Tx></Fx>
        <Fx at={wf(scene, 0, 'plus six', 1)} pp><DT d="6" c={OK} sz={56} /></Fx>
        <Fx at={wf(scene, 0, 'makes')}><Tx sz={56}>=</Tx></Fx>
        <Fx at={wf(scene, 0, 'ten')}><Lead d="1" sz={56} /></Fx>
        <Fx at={wf(scene, 0, 'ten')} pp><DT d="0" c={OK} sz={56} glow /></Fx>
      </Rw>
      <Rw x={60} y={460}>
        <Fx at={wf(scene, 1, 'since six', 1)}><Tx sz={56}>6 =</Tx></Fx>
        <Fx at={wf(scene, 1, 'four plus two')}><Tx sz={56}>4</Tx></Fx>
        <Fx at={wf(scene, 1, 'plus two')}><Tx sz={56}>+</Tx></Fx>
        <Fx at={wf(scene, 1, 'plus two', 1)}><Tx sz={56}>2</Tx></Fx>
      </Rw>
      <Rw x={60} y={565}>
        <Fx at={wf(scene, 2, 'sixteen')}><Tx sz={56} c={MET}>16</Tx></Fx>
        <Fx at={wf(scene, 2, "it's")}><Tx sz={56} c={MET}>is a multiple of</Tx></Fx>
        <Fx at={wf(scene, 2, 'multiple of four', 2)}><Tx sz={56} c={MET}>4</Tx></Fx>
      </Rw>
      <Rw x={60} y={680} gap={0}>
        <Fx at={wf(scene, 3, 'six', 0, 0, 0)}><Tx sz={64} c={OK} w={900}>6</Tx></Fx>
        <Fx at={wf(scene, 3, 'twenty')}><Tx sz={64} c={OK} w={900}>, 26</Tx></Fx>
        <Fx at={t46}><Tx sz={64} c={OK} w={900}>, 46</Tx></Fx>
        <Fx at={t66}><Tx sz={64} c={OK} w={900}>, 66</Tx></Fx>
        <Fx at={t86}><Tx sz={64} c={OK} w={900}>, 86</Tx></Fx>
      </Rw>
      {f >= kn && (
        <div style={{ position: 'absolute', left: jx - 6, top: jy - 8, width: CW + 8, height: CH + 8, borderRadius: 18, border: `6px solid ${VIO}`, boxSizing: 'border-box', background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, kn)})`, zIndex: 5, boxShadow: '0 0 26px rgba(123,97,255,0.6)' }}>66</div>
      )}
    </>
  );
};

// ---------- solution 1: case 2 and the count ----------
const Six: SceneComponent = ({ scene }) => {
  const t = [wf(scene, 1, 'four'), wf(scene, 1, 'twenty'), wf(scene, 1, 'forty'), wf(scene, 1, 'sixty'), wf(scene, 1, 'eighty')];
  const c2 = [4, 24, 44, 64, 84];
  const c1 = [6, 26, 46, 66, 86];
  const ten = wf(scene, 3, 'ten');
  const end = lineEnd(scene, 3);
  const marks: [number, number, Cs][] = [
    ...c1.map((n): [number, number, Cs] => [n, 0, GOOD(OK)]),
    ...c2.map((n, k): [number, number, Cs] => [n, t[k], GOOD(TEAL)]),
    [14, wf(scene, 1, 'fourteen'), BAD],
    ...[34, 54, 74, 94].map((n): [number, number, Cs] => [n, wf(scene, 1, 'out'), BAD]),
  ];
  const order = [4, 6, 24, 26, 44, 46, 64, 66, 84, 86];
  const pulse: Record<number, number> = {};
  order.forEach((n, k) => { pulse[n] = ten + k * 4; });
  return (
    <>
      <Grid st={gst(marks)} pulse={pulse} />
      <Box x={GX + 3 * CW - 4} y={98} w={CW + 4} h={10 * CH + 10} color={TEAL} dash start={wf(scene, 0, 'end in four', 2)} />
      <Rw x={60} y={135}>
        <Fx at={0}><span style={{ background: TEAL, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900 }}>Case 2</span></Fx>
        <Fx at={wf(scene, 0, 'two', 0, 0, 1)}><Tk tex={T`2^n`} sz={60} /></Fx>
        <Fx at={wf(scene, 0, 'ends')}><Tx sz={52}>ends in</Tx></Fx>
        <Fx at={wf(scene, 0, 'in six', 1)} pp><DT d="6" c={VIO} sz={56} /></Fx>
      </Rw>
      <Rw x={60} y={235}>
        <Fx at={wf(scene, 0, 'then')}><Tx sz={56}>n ends in</Tx></Fx>
        <Fx at={wf(scene, 0, 'end in four', 2)} pp><DT d="4" c={TEAL} sz={56} /></Fx>
        <Fx at={wf(scene, 0, 'and')}><Tx sz={56}>and multiple of</Tx></Fx>
        <Fx at={wf(scene, 0, 'multiple of four', 2)}><Tx sz={56}>4</Tx></Fx>
      </Rw>
      <Rw x={60} y={345} gap={0}>
        <Fx at={0}><Tx sz={60} c={OK} w={900}>6, 26, 46, 66, 86</Tx></Fx>
      </Rw>
      <Rw x={60} y={445} gap={0}>
        <Fx at={t[0]}><Tx sz={60} c={TEAL} w={900}>4</Tx></Fx>
        <Fx at={t[1]}><Tx sz={60} c={TEAL} w={900}>, 24</Tx></Fx>
        <Fx at={t[2]}><Tx sz={60} c={TEAL} w={900}>, 44</Tx></Fx>
        <Fx at={t[3]}><Tx sz={60} c={TEAL} w={900}>, 64</Tx></Fx>
        <Fx at={t[4]}><Tx sz={60} c={TEAL} w={900}>, 84</Tx></Fx>
      </Rw>
      <Rw x={60} y={545}>
        <Fx at={wf(scene, 1, 'fourteen')}><Tx sz={52} c={RED}>14 leaves</Tx></Fx>
        <Fx at={wf(scene, 1, 'remainder two', 1)}><Tx sz={52} c={RED}>2</Tx></Fx>
      </Rw>
      <Br x={560} y={345} h={80} n="5" start={wf(scene, 2, 'five')} color={OK} />
      <Br x={560} y={445} h={80} n="5" start={wf(scene, 2, 'case')} color={TEAL} />
      <ChoiceRow x={40} y={680} size={48} start={ten} greenAt={ten} />
      <Confetti x={850} y={440} start={end} seed={4} />
      <Big x={850} y={440} value="10" start={ten} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one block of twenty ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L7 = at(scene, 6), L8 = at(scene, 7);
  const L3e = L3 + 30;
  const tTest = wf(scene, 2, 'test');
  const tOdd = wf(scene, 2, 'odd');
  const tAll = wf(scene, 6, 'one hundred');
  const miss = [2, 8, 10, 12, 14, 16, 18, 20];
  const mt = sq(scene, 5, 'two eight ten twelve fourteen sixteen eighteen twenty');
  const sm = sq(scene, 5, 'six four four eight eight two two six', 'sums');
  const five = wf(scene, 6, 'five');
  const marks: [number, number, Cs][] = [
    [4, wf(scene, 3, 'four'), GOOD(OK)],
    [6, wf(scene, 4, 'six'), GOOD(OK)],
    ...miss.map((n, k): [number, number, Cs] => [n, mt[k], MISS]),
  ];
  for (let k = 1; k <= 4; k++) { marks.push([20 * k + 4, five + 7 * k + 4, GOOD(OK)]); marks.push([20 * k + 6, five + 7 * k + 4, GOOD(OK)]); }
  const base = gst(marks);
  const st = (n: number, f: number): Cs => {
    const r = base(n, f);
    if (r.bg) return r;
    if (f >= tAll) return {};
    if (f >= tOdd && n <= 20 && n % 2 === 1) return { op: 0.22 };
    if (f >= tTest && n > 20) return { op: 0.22 };
    return {};
  };
  const e = wf(scene, 1, 'ten');
  const tw = wf(scene, 1, 'twenty');
  return (
    <>
      <Grid st={st} />
      {/* L1: the loop wheel */}
      <Wheel cx={480} cy={440} digits={['2', '4', '8', '6']} end={L3} />
      <Pl x={345} y={722} color={VIO} start={wf(scene, 0, 'every')} end={L3}>
        <span>every</span>
        <Fx at={wf(scene, 0, 'four')}>4</Fx>
      </Pl>
      {/* L2: every 10, every 20 */}
      <Box x={GX - 4} y={100} w={10 * CW + 4} h={CH + 6} color={AMB} start={e} end={L3e} />
      <Box x={GX - 14} y={90} w={10 * CW + 24} h={2 * CH + 26} color={VIO} start={tw} end={L3e} />
      <Rw xr={965} y={108}><Fx at={wf(scene, 1, 'every')} end={L3e}><Tx sz={52} c={AMB}>every</Tx></Fx><Fx at={e} end={L3e}><Tx sz={52} c={AMB}>10</Tx></Fx></Rw>
      <Rw xr={965} y={196}><Fx at={tw - 6} end={L3e}><Tx sz={52} c={VIO}>every</Tx></Fx><Fx at={tw} end={L3e}><Tx sz={52} c={VIO}>20</Tx></Fx></Rw>
      {/* L3-L6 */}
      <Win from={L3} to={L7}>
        <Rw x={60} y={150} gap={12}>
          <Fx at={tTest}><Tx sz={58}>test n =</Tx></Fx>
          <Fx at={wf(scene, 2, 'one')}><Tx sz={58}>1</Tx></Fx>
          <Fx at={wf(scene, 2, 'to')}><Tx sz={58}>to</Tx></Fx>
          <Fx at={wf(scene, 2, 'twenty', 0, 0, 1)}><Tx sz={58}>20</Tx></Fx>
        </Rw>
        <Rw x={60} y={235}><Fx at={tOdd}><Tx sz={52} c={MET}>odd n skipped</Tx></Fx></Rw>
        <Rw x={60} y={325} gap={12}>
          <Fx at={wf(scene, 3, 'four')}><Tx sz={58} c={VIO}>n = 4:</Tx></Fx>
          <Fx at={wf(scene, 3, 'sixteen')}><Tk tex="16" sz={64} /></Fx>
          <Fx at={wf(scene, 3, 'plus')}><Tk tex="+" sz={64} /></Fx>
          <Fx at={wf(scene, 3, 'plus four', 1)}><Tk tex="4" sz={64} /></Fx>
          <Fx at={wf(scene, 3, 'is')}><Tk tex="=" sz={64} /></Fx>
          <Fx at={wf(scene, 3, 'twenty')}><Lead d="2" sz={60} /></Fx>
          <Fx at={wf(scene, 3, 'twenty')} pp><DT d="0" c={OK} sz={60} glow /></Fx>
          <Fx at={wf(scene, 3, 'hit')} pp><span style={{ background: OK, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 50, fontWeight: 900, marginLeft: 12 }}>hit</span></Fx>
        </Rw>
        <Rw x={60} y={420} gap={12}>
          <Fx at={wf(scene, 4, 'six')}><Tx sz={58} c={VIO}>n = 6:</Tx></Fx>
          <Fx at={wf(scene, 4, 'sixty')}><Tk tex="64" sz={64} /></Fx>
          <Fx at={wf(scene, 4, 'plus')}><Tk tex="+" sz={64} /></Fx>
          <Fx at={wf(scene, 4, 'plus six', 1)}><Tk tex="6" sz={64} /></Fx>
          <Fx at={wf(scene, 4, 'is')}><Tk tex="=" sz={64} /></Fx>
          <Fx at={wf(scene, 4, 'seventy')}><Lead d="7" sz={60} /></Fx>
          <Fx at={wf(scene, 4, 'seventy')} pp><DT d="0" c={OK} sz={60} glow /></Fx>
          <Fx at={wf(scene, 4, 'hit')} pp><span style={{ background: OK, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 50, fontWeight: 900, marginLeft: 12 }}>hit</span></Fx>
        </Rw>
      </Win>
      <Win from={L3} to={sm[7] + 66}>
        {miss.map((n, k) => (
          <div key={n}>
            <Rw x={60 + k * 92 + 4} y={520}><Fx at={mt[k]} style={{ width: 84, justifyContent: 'center' }}><Tx sz={52} c={RED}>{n}</Tx></Fx></Rw>
            <Rw x={60 + k * 92 + 4} y={595}><Fx at={sm[k]} pp style={{ width: 84, justifyContent: 'center' }}><DT d={['6', '4', '4', '8', '8', '2', '2', '6'][k]} c={RED} sz={56} /></Fx></Rw>
          </div>
        ))}
        <Label x={60} y={695} start={wf(scene, 5, 'sums')} size={48} color={MET}>last digit of each sum</Label>
      </Win>
      {/* L7: five blocks */}
      {[0, 1, 2, 3, 4].map((j) => (
        <Box key={j} x={GX - 30} y={104 + 2 * CH * j + 4} w={14} h={2 * CH - 8} color={j % 2 ? TEAL : VIO} start={five + 7 * j} />
      ))}
      <Win from={L7}>
        <Rw x={60} y={150}>
          <Fx at={wf(scene, 6, 'two')}><Tx sz={60}>2</Tx></Fx>
          <Fx at={wf(scene, 6, 'hits')}><Tx sz={60}>hits per block</Tx></Fx>
        </Rw>
        <Rw x={60} y={235}>
          <Fx at={wf(scene, 6, 'one')}><Tx sz={60}>1 to 100 =</Tx></Fx>
          <Fx at={five}><Tx sz={60} c={VIO}>5</Tx></Fx>
          <Fx at={wf(scene, 6, 'blocks')}><Tx sz={60}>blocks of</Tx></Fx>
          <Fx at={wf(scene, 6, 'twenty')}><Tx sz={60}>20</Tx></Fx>
        </Rw>
        <Rw x={60} y={330} gap={16}>
          <Fx at={wf(scene, 6, 'two times')}><Tk tex={T`2 \times`} sz={72} /></Fx>
          <Fx at={wf(scene, 6, 'times five', 1)}><Tk tex="5" sz={72} /></Fx>
          <Fx at={wf(scene, 6, 'gives')}><Tx sz={72}>→</Tx></Fx>
          <Fx at={wf(scene, 6, 'same')} pp><span style={{ width: 150, height: 150, borderRadius: '50%', background: OK, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>10</span></Fx>
        </Rw>
      </Win>
      {/* L8 */}
      <Card x={60} y={575} w={880} h={240} start={L8} color={VIO} />
      <Rw x={100} y={590}><Fx at={wf(scene, 7, 'when')}><Tx sz={52} c={VIO} w={900}>When to use it</Tx></Fx></Rw>
      <Rw x={100} y={660}><Fx at={wf(scene, 7, 'two')}><Tx sz={50}>2 patterns, different speeds</Tx></Fx></Rw>
      <Rw x={100} y={730}><Fx at={wf(scene, 7, 'test')}><Tx sz={50} c={VIO} w={900}>→ test one shared cycle</Tx></Fx></Rw>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const X = 31; // a trap's last lines stay up 31 frames into the next line (>= 2 s on screen); its chip is replaced then
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={100} y={165} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const t4 = wf(scene, 5, 'four');
  const st = (n: number, f: number): Cs => {
    if (n % 4 === 0) {
      if (n % 10 === 4) return f >= t4 ? GOOD(OK) : { bg: '#fff4e0', bd: AMB, fg: AMB };
      return f >= t4 ? { bg: '#fff4e0', bd: AMB, fg: AMB, op: 0.3 } : { bg: '#fff4e0', bd: AMB, fg: AMB };
    }
    return { op: 0.3 };
  };
  return (
    <>
      <Card x={60} y={140} w={880} h={700} start={0} />
      {hdr('E  50', wf(scene, 0, 'fifty'), L3 + X)}
      {hdr('C  20', L3 + X + 1, L4 + X)}
      {hdr('A  5', L4 + X + 1, L5 + X)}
      {hdr('D  25', L5 + X + 1, INF)}
      {/* E */}
      <Win from={0} to={L3 + X}>
        <Rw x={100} y={280}><Fx at={wf(scene, 0, 'every')}><Tx sz={58}>every even n → 50</Tx></Fx></Rw>
        <Rw x={100} y={355}>
          <Fx at={wf(scene, 0, 'even', 0, 0, 1)}><Tx sz={50} c={MET}>even is needed,</Tx></Fx>
          <Fx at={wf(scene, 0, 'but')}><Tx sz={50} c={RED}>but not enough</Tx></Fx>
        </Rw>
        <Rw x={100} y={440} gap={12}>
          <Fx at={wf(scene, 1, 'n')}><Tk tex="n =" sz={60} /></Fx>
          <Fx at={wf(scene, 1, 'two')}><Tk tex="2" sz={60} /></Fx>
        </Rw>
        <Rw x={100} y={520} gap={12}>
          <Fx at={wf(scene, 1, 'four')}><Tk tex={T`2^2 =`} sz={60} /></Fx>
          <Fx at={wf(scene, 1, 'four')}><Tk tex="4" sz={60} /></Fx>
        </Rw>
        <Rw x={100} y={600} gap={12}>
          <Fx at={wf(scene, 1, 'plus')}><Tk tex="4 +" sz={60} /></Fx>
          <Fx at={wf(scene, 1, 'plus two', 1)}><Tk tex="2 =" sz={60} /></Fx>
          <Fx at={wf(scene, 1, 'six')} pp><DT d="6" c={RED} sz={56} /></Fx>
        </Rw>
        <Rw x={100} y={705}><Fx at={wf(scene, 1, 'no')}><Tx sz={52} c={RED}>no 0 at the end</Tx></Fx></Rw>
      </Win>
      {/* C */}
      <Win from={L3} to={L4 + X}>
        <Rw x={100} y={290}><Fx at={wf(scene, 2, 'two')}><Tx sz={56} c={RED}>1 → 200</Tx></Fx></Rw>
        <Bar x={100} y={365} w={760} start={wf(scene, 2, 'two')} color={RED} />
        <Rw x={100} y={470}><Fx at={wf(scene, 2, 'one hundred')}><Tx sz={56} c={OK}>1 → 100</Tx></Fx></Rw>
        <Bar x={100} y={545} w={380} start={wf(scene, 2, 'one hundred')} color={OK} />
      </Win>
      {/* A */}
      <Win from={L4} to={L5 + X}>
        <Rw x={100} y={300}><Fx at={wf(scene, 3, 'only')}><Tx sz={60} c={OK}>Case 1 ✓</Tx></Fx></Rw>
        <Rw x={100} y={410}><Fx at={wf(scene, 3, 'two')}><Tx sz={60} c={RED}>Case 2: missing</Tx></Fx></Rw>
      </Win>
      {/* D */}
      <Win from={L5} to={INF}>
        <Rw x={100} y={300}>
          <Fx at={wf(scene, 4, 'every')}><Tx sz={56}>every multiple of</Tx></Fx>
          <Fx at={wf(scene, 4, 'four')}><Tx sz={56}>4</Tx></Fx>
        </Rw>
        <Rw x={100} y={395}>
          <Fx at={wf(scene, 4, 'two')}><Tk tex={T`2^n`} sz={64} /></Fx>
          <Fx at={wf(scene, 4, 'ends')}><Tx sz={56}>ends in</Tx></Fx>
          <Fx at={wf(scene, 4, 'six')} pp><DT d="6" c={VIO} sz={60} /></Fx>
        </Rw>
      </Win>
      <Win from={L6} to={INF}>
        <Rw x={100} y={500}>
          <Fx at={wf(scene, 5, 'must')}><Tx sz={56}>n must also end in</Tx></Fx>
          <Fx at={t4} pp><DT d="4" c={OK} sz={60} /></Fx>
        </Rw>
      </Win>
      <Grid start={L6} st={st} />
      <Big x={500} y={700} value="5" d={190} start={wf(scene, 5, 'five')} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard vt y={300} w={1800} sz={60} m1={wf(scene, 0, 'seven')} m2={wf(scene, 0, 'from')} m3={wf(scene, 0, 'multiple')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard vt y={170} w={1240} sz={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant: seven to the n ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const fl = sq(scene, 0, 'seven nine three one', 'end in');
  const six = wf(scene, 5, 'six');
  const end = lineEnd(scene, 5);
  const h1 = wf(scene, 2, 'one');
  const h2 = wf(scene, 3, 'three');
  const a = [wf(scene, 2, 'thirteen'), wf(scene, 2, 'thirty'), wf(scene, 2, 'fifty')];
  const b = [wf(scene, 3, 'seven', 0, 0, 1), wf(scene, 3, 'twenty'), wf(scene, 3, 'forty')];
  const marks: [number, number, Cs][] = [
    ...[13, 33, 53].map((n, k): [number, number, Cs] => [n, a[k], GOOD(OK)]),
    ...[7, 27, 47].map((n, k): [number, number, Cs] => [n, b[k], GOOD(TEAL)]),
  ];
  const pulse: Record<number, number> = {};
  [7, 13, 27, 33, 47, 53].forEach((n, k) => { pulse[n] = wf(scene, 4, 'the') + k * 8; });
  return (
    <>
      <Grid rows={6} y0={110} st={gst(marks)} pulse={pulse} />
      <Wheel cx={420} cy={430} digits={['7', '9', '3', '1']} fill={fl} lit={{ 0: [h1, OK], 2: [h2, TEAL] }} />
      <Rw x={990} y={565}>
        <Fx at={wf(scene, 1, 'seven')}><Tk tex={T`7^n`} sz={60} /></Fx>
        <Fx at={wf(scene, 1, 'odd')}><Tx sz={52}>odd →</Tx></Fx>
        <Fx at={wf(scene, 1, 'must')}><Tx sz={52}>n odd</Tx></Fx>
      </Rw>
      <Pl x={990} y={650} color={OK} start={wf(scene, 1, 'four')} hot={h1}>
        <span>n ÷ 4</span><Fx at={wf(scene, 1, 'leaves')}>leaves</Fx><Fx at={wf(scene, 1, 'one')}>1</Fx>
      </Pl>
      <Pl x={990} y={745} color={TEAL} start={wf(scene, 1, 'or')} hot={h2}>
        <span>n ÷ 4 leaves</span><Fx at={wf(scene, 1, 'three')}>3</Fx>
      </Pl>
      <Rw x={1520} y={657} gap={0}>
        <Fx at={a[0]}><Tx sz={56} c={OK} w={900}>13</Tx></Fx>
        <Fx at={a[1]}><Tx sz={56} c={OK} w={900}>, 33</Tx></Fx>
        <Fx at={a[2]}><Tx sz={56} c={OK} w={900}>, 53</Tx></Fx>
      </Rw>
      <Rw x={1520} y={752} gap={0}>
        <Fx at={b[0]}><Tx sz={56} c={TEAL} w={900}>7</Tx></Fx>
        <Fx at={b[1]}><Tx sz={56} c={TEAL} w={900}>, 27</Tx></Fx>
        <Fx at={b[2]}><Tx sz={56} c={TEAL} w={900}>, 47</Tx></Fx>
      </Rw>
      <Win from={L3} to={L4}>
        <Rw x={110} y={700} gap={12}>
          <Fx at={wf(scene, 2, 'in seven', 1)} pp><DT d="7" c={VIO} sz={56} /></Fx>
          <Fx at={wf(scene, 2, 'so')}><Tx sz={56}>+</Tx></Fx>
          <Fx at={wf(scene, 2, 'in three', 1)} pp><DT d="3" c={OK} sz={56} /></Fx>
        </Rw>
      </Win>
      <Win from={L4} to={L5}>
        <Rw x={110} y={700} gap={12}>
          <Fx at={wf(scene, 3, 'in three', 1)} pp><DT d="3" c={VIO} sz={56} /></Fx>
          <Fx at={wf(scene, 3, 'so')}><Tx sz={56}>+</Tx></Fx>
          <Fx at={wf(scene, 3, 'in seven', 1)} pp><DT d="7" c={TEAL} sz={56} /></Fx>
        </Rw>
      </Win>
      <Confetti x={420} y={430} start={end} seed={7} />
      <Big x={420} y={430} value="6" d={280} start={six} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={wf(scene, 0, 'find')} end={L2} size={66} weight={900} center>Find where every pattern repeats at once</Label>
      <Label x={960} y={380} start={wf(scene, 0, 'count')} end={L2} size={62} weight={800} color={VIO} center>→ count the cycles in the range</Label>
      <Label x={960} y={290} start={wf(scene, 1, 'multiple')} end={L3} size={72} weight={900} center>Multiple of 10?</Label>
      <Label x={960} y={410} start={wf(scene, 1, 'last')} end={L3} size={62} weight={800} color={GRN} center>Only the last digits matter.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep chasing those last digits!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-loop': Loop,
  'sol1-even': Even,
  'sol1-four': Four,
  'sol1-six': Six,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 2^n + n, a long number ending in a glowing 0 tile and a "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count', <span key="u" style={{ color: VIO }}>Them All</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gridTemplateRows: 'repeat(10, 1fr)', gap: 4, opacity: 0.14 }}>
        {Array.from({ length: 100 }, (_, i) => <div key={i} style={{ background: i % 7 === 3 ? VIO : MET, borderRadius: 6 }} />)}
      </div>
      <div style={{ position: 'relative' }}><Tex tex={T`2^n + n`} size={150} /></div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 60, fontWeight: 900, color: '#5d6a85', letterSpacing: -1 }}>…838,206,53</span>
        <DT d="0" c={OK} sz={78} glow />
        <div style={{ position: 'absolute', right: -36, top: -64, width: 84, height: 84, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(10deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
