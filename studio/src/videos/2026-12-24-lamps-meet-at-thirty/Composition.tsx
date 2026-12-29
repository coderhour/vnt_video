import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lamps-meet-at-thirty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const CA = C.blue; // lamp a
const CB = '#c47600'; // lamp b (dark amber: readable as text)
const LB = C.amber; // lamp b's glass and dots
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const GOLD = '#f5c518';
const MET = '#8d9ab3';

// ---------- word timing (words.json: hyphenated words are split, both halves get a frame) ----------
type Words = Record<string, [string, number][]>;
const FLAT: Record<string, [string, number][]> = {};
for (const [k, v] of Object.entries(WORDS as unknown as Words)) {
  if (k.endsWith(':segs')) continue;
  const out: [string, number][] = [];
  for (const [w, t] of v) {
    const parts = w.split('-').filter(Boolean);
    parts.forEach((p, j) => out.push([p, t + j * 8]));
  }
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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (others skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group shown from `from` to `to`: straight cuts, so one picture never fades to nothing before the next. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A light bulb. `on` 0..1 = glow; `dark` = the light that stays off (grey). */
const Bulb: React.FC<{ c: string; h: number; on?: number; dark?: boolean; style?: React.CSSProperties }> = ({ c, h, on = 0, dark = false, style }) => (
  <svg width={(h * 200) / 270} height={h} viewBox="0 0 200 270" style={{ overflow: 'visible', flex: 'none', ...style }}>
    {!dark && <circle cx={100} cy={100} r={104} fill={c} opacity={0.28 * on} />}
    <path d="M100 20 a80 80 0 0 0 -50 142 q14 14 14 38 h72 q0 -24 14 -38 a80 80 0 0 0 -50 -142z" fill="#fff" />
    <path d="M100 20 a80 80 0 0 0 -50 142 q14 14 14 38 h72 q0 -24 14 -38 a80 80 0 0 0 -50 -142z" fill={dark ? '#5b6377' : c} fillOpacity={dark ? 0.75 : 0.16 + 0.84 * on} stroke={dark ? '#5b6377' : c} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={72} cy={72} rx={16} ry={26} fill="#fff" opacity={dark ? 0.12 : 0.3 + 0.4 * on} transform="rotate(35 72 72)" />
    <rect x={62} y={208} width={76} height={18} rx={9} fill={MET} />
    <rect x={62} y={230} width={76} height={18} rx={9} fill={MET} />
    <rect x={80} y={252} width={40} height={14} rx={7} fill={MET} />
  </svg>
);
/** One blink: up fast, down slowly. */
const flash = (f: number, s: number, dur = 40) => ease(f, s, 4) * (1 - ease(f, s + dur * 0.4, dur * 0.6));

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ color: VIO }}>{children}</i>;
const NW: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;

// ---------- two lamps and their timeline ----------
type Dot = [t: number, at: number, label?: boolean];
/** Row a above, row b below; a gold (or red) bar joins both rows when the lamps blink together. A lamp flashes at each of its dots. */
const Fig: React.FC<{
  y: number; gap?: number; lx?: number; x0: number; x1: number; end: number; la: React.ReactNode; lb: React.ReactNode; sz?: number;
  A?: Dot[]; B?: Dot[]; bars?: [t: number, at: number, color?: string][]; ticks?: [t: number, at: number, text?: string][]; hl?: [number, number]; flashes?: number[];
}> = ({ y, gap = 110, lx = 60, x0, x1, end, la, lb, sz = 52, A = [], B = [], bars = [], ticks = [], hl = [INF, INF], flashes = [] }) => {
  const f = useCurrentFrame();
  const X = (t: number) => x0 + ((x1 - x0) * t) / end;
  return (
    <>
      {[A, B].map((dots, i) => {
        const cy = y + i * gap, col = i ? CB : CA;
        const on = Math.max(0, flash(f, hl[i]), ...dots.map((d) => flash(f, d[1])), ...flashes.map((s) => flash(f, s)));
        return (
          <div key={i}>
            <Bulb c={i ? LB : CA} h={96} on={on} style={{ position: 'absolute', left: lx, top: cy - 48 }} />
            <div style={{ position: 'absolute', left: lx + 92, top: cy - sz * 0.65, fontSize: sz, lineHeight: 1.3, fontWeight: 900, whiteSpace: 'nowrap', color: col }}>{i ? lb : la}</div>
            <div style={{ position: 'absolute', left: x0 - 24, top: cy - 3, width: x1 - x0 + 48, height: 6, borderRadius: 3, background: '#c3c9d4' }} />
          </div>
        );
      })}
      {bars.map(([t, s, c = GOLD]) => {
        const p = ease(f, s, 10);
        return <div key={`b${t}`} style={{ position: 'absolute', left: X(t) - 8, top: y - 24, width: 16, height: (gap + 48) * p, borderRadius: 8, background: c }} />;
      })}
      {[A, B].map((dots, i) => dots.map(([t, s, label]) => {
        const cy = y + i * gap, p = ease(f, s, 6), col = i ? CB : CA;
        return (
          <div key={`${i}-${t}`} style={{ opacity: p }}>
            <div style={{ position: 'absolute', left: X(t) - 18, top: cy - 18, width: 36, height: 36, borderRadius: 18, background: i ? LB : CA, border: '3px solid #fff', boxSizing: 'border-box' }} />
            {label && <div style={{ position: 'absolute', left: X(t) - 50, width: 100, top: i ? cy + 28 : cy - 78, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: col }}>{t}</div>}
          </div>
        );
      }))}
      {ticks.map(([t, s, text]) => <Label key={`t${t}`} x={X(t)} y={y + gap + 24} start={s} size={48} weight={900}>{text ?? t}</Label>)}
    </>
  );
};
const EVA = <>every <V>a</V> s</>;
const EVB = <>every <V>b</V> s</>;

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; n: number; m1?: number; m2?: number }> = ({ x = 60, y = 128, w, sz = 48, n, m1 = INF, m2 = INF }) => {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36 }}>
      Two lamps blink every <V>a</V> and <V>b</V> seconds, where <V>a</V> and <V>b</V> are whole numbers with <NW>{mk(m1, <>2 ≤ <V>a</V> &lt; <V>b</V></>)}</NW>. Both blink at time 0 and {mk(m2, <>next blink together at <NW>{n} seconds</NW></>)}. How many pairs <NW>(<V>a</V>, <V>b</V>)</NW> are possible?
    </div>
  );
};
const CHOICES = ['6', '9', '12', '13', '18'];
/** Fixed-width chips, so the row never moves. `bad` = [frame, choice] steps: the wrong choice on show. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; bad?: [number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, bad = [] }) => {
  const f = useCurrentFrame();
  const cur = bad.filter(([s]) => f >= s).pop()?.[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const bg = green ? OK : cur === i ? RED : C.card;
        const lit = green || cur === i;
        return (
          <div key={i} style={{ position: 'relative', width: size * 2.9, boxSizing: 'border-box', textAlign: 'center', background: bg, color: lit ? '#fff' : C.ink, border: `4px solid ${lit ? bg : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 0', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p + (green ? 0.08 * ease(f, greenAt, 8) : 0)})` }}>
            <span style={{ color: lit ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green && <span style={{ position: 'absolute', right: -22, top: -30, width: 58, height: 58, borderRadius: 29, background: '#fff', border: `4px solid ${OK}`, boxSizing: 'border-box', color: OK, fontSize: 48, lineHeight: '48px', fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- divisor tiles, prime slots, pairs ----------
type Step = { f: number; a?: number; b?: number; bf?: number }; // from frame f: a (covers at f), b (covers at bf)
const stepAt = (steps: Step[], f: number): Step | undefined => steps.filter((s) => f >= s.f).pop();

/** Divisor tiles; the current a is blue, the current b amber. */
const Tiles: React.FC<{ nums: number[]; y: number; on?: number[]; steps?: Step[]; dim?: [number, number] }> = ({ nums, y, on = [], steps = [], dim }) => {
  const f = useCurrentFrame();
  const s = stepAt(steps, f);
  return (
    <>
      {nums.map((n, i) => {
        const isA = s?.a === n, isB = s?.b === n && f >= (s?.bf ?? s?.f ?? 0);
        const col = isA ? CA : isB ? CB : undefined;
        const o = ease(f, on[i] ?? -20, 8) * (dim && dim[0] === n ? 1 - 0.65 * ease(f, dim[1], 10) : 1);
        return <div key={n} style={{ position: 'absolute', left: 80 + i * 136, top: y, width: 116, height: 96, boxSizing: 'border-box', borderRadius: 20, background: col ?? '#fff', color: col ? '#fff' : C.ink, border: `4px solid ${col ?? '#c3c9d4'}`, textAlign: 'center', lineHeight: '88px', fontSize: 64, fontWeight: 900, opacity: o }}>{n}</div>;
      })}
    </>
  );
};

/** Which primes n brings (12 = 2·2·3: one 2 fills the first slot, a 4 fills both). */
const brings = (n: number | undefined, primes: number[]) => {
  let r = n ?? 1;
  return primes.map((p) => { if (r % p) return false; r /= p; return true; });
};
/** One slot per prime: blue = a brings it, amber = b brings it, split = both do. */
const Slots: React.FC<{ x: number; y: number; S?: number; gap?: number; primes: number[]; on?: number[]; steps?: Step[]; pulse?: number[]; missAt?: number; tags?: boolean }> = ({ x, y, S = 170, gap = 26, primes, on = [], steps = [], pulse = [], missAt = INF, tags = true }) => {
  const f = useCurrentFrame();
  const s = stepAt(steps, f);
  const bf = s ? (s.b === undefined ? INF : s.bf ?? s.f) : INF;
  const a = brings(s?.a, primes), b = brings(s?.b, primes);
  return (
    <>
      {primes.map((p, i) => {
        const pa = a[i] ? 1 : 0;
        const pb = b[i] ? ease(f, bf, 6) : 0;
        const miss = f >= missAt && !a[i] && !b[i];
        const pl = pulse[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 26)));
        const lit = Math.max(pa, pb) > 0.5;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (S + gap), top: y, width: S, height: S, borderRadius: 28, overflow: 'hidden', background: miss ? 'rgba(239,67,67,0.12)' : '#fff', opacity: ease(f, on[i] ?? -20, 8), transform: `scale(${1 + 0.08 * pl})` }}>
            <div style={{ position: 'absolute', inset: 0, background: CA, opacity: pa }} />
            <div style={{ position: 'absolute', inset: 0, background: CB, opacity: pb, clipPath: a[i] ? 'polygon(100% 0, 100% 100%, 0 100%)' : undefined }} />
            <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 28, border: miss ? `8px dashed ${RED}` : pl > 0.01 ? `8px solid ${VIO}` : lit ? 'none' : '6px dashed #b4bccb' }} />
            <div style={{ position: 'absolute', inset: 0, textAlign: 'center', lineHeight: `${S}px`, fontSize: S * 0.55, fontWeight: 900, color: lit ? '#fff' : miss ? RED : C.muted }}>{p}</div>
          </div>
        );
      })}
      {tags && s?.a !== undefined && <NumTag x={x} y={y + S + 30} l="a" n={s.a} c={CA} />}
      {tags && s?.b !== undefined && f >= bf && <NumTag x={x + 300} y={y + S + 30} l="b" n={s.b} c={CB} />}
    </>
  );
};
const NumTag: React.FC<{ x: number; y: number; l: string; n: number; c: string }> = ({ x, y, l, n, c }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${c}`, color: c, borderRadius: 999, padding: '4px 34px', fontSize: 60, fontWeight: 900 }}><i>{l}</i> = {n}</div>
);

const PW = 330;
/** A pair chip (a, b), a in blue, b in amber. `bad` = frame it is struck out. */
const PairC: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number; size?: number; bad?: number; w?: number }> = ({ x, y, a, b, start, end = INF, size = 52, bad = INF, w = 300 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, bad, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: k > 0 ? '#fdeeee' : '#fff', border: `4px solid ${k > 0 ? RED : '#c3c9d4'}`, borderRadius: 20, padding: '2px 0', fontSize: size, lineHeight: 1.3, fontWeight: 900, opacity: ease(f, start, 6), transform: `scale(${0.9 + 0.1 * ease(f, start, 8)})` }}>
      (<span style={{ color: CA }}>{a}</span>, <span style={{ color: CB }}>{b}</span>)
      {k > 0 && <div style={{ position: 'absolute', left: 10, top: '50%', marginTop: -4, height: 8, width: (w - 28) * k, borderRadius: 4, background: RED }} />}
    </div>
  );
};
type PT = [a: number, b: number, at: number];
const Group: React.FC<{ y: number; title: React.ReactNode; titleAt: number; pairs: PT[]; count: string; countAt: number }> = ({ y, title, titleAt, pairs, count, countAt }) => (
  <>
    <Label x={820} y={y} start={titleAt} size={52} center={false} weight={900}>{title}</Label>
    {pairs.map(([a, b, s], i) => <PairC key={i} x={820 + (i % 3) * PW} y={y + 72 + Math.floor(i / 3) * 90} a={a} b={b} start={s} />)}
    <Chip x={1550} y={y - 20} start={countAt} color={VIO} size={48}>{count}</Chip>
  </>
);

// ---------- intro, question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b1 = wf(scene, 0, 'blink together'), go = wf(scene, 0, 'then'), b2 = wf(scene, 0, 'thirty');
  const p = Math.min(1, Math.max(0, (f - go) / (b2 - go)));
  const on = Math.max(flash(f, b1), ease(f, b2, 4));
  return (
    <>
      {[CA, LB].map((c, i) => <Bulb key={i} c={c} h={360} on={on} style={{ position: 'absolute', left: 500 + i * 650, top: 160 }} />)}
      <div style={{ position: 'absolute', left: 260, top: 640, width: 1400, height: 24, borderRadius: 12, background: '#d5d9e2' }} />
      <div style={{ position: 'absolute', left: 260, top: 640, width: 1400 * p, height: 24, borderRadius: 12, background: VIO }} />
      {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 260 + 1400 * i - 28, top: 624, width: 56, height: 56, borderRadius: 28, background: f >= (i ? b2 : b1) ? GOLD : '#b4bccb', border: '5px solid #fff', boxSizing: 'border-box' }} />)}
      <Label x={260} y={700} start={-20} size={64} weight={900}>0 s</Label>
      <Label x={1660} y={700} start={b2} size={64} weight={900}>30 s</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const zero = wf(scene, 3, 'zero'), thirty = wf(scene, 3, 'thirty');
  const f = useCurrentFrame();
  const la = wf(scene, 1, 'every a'), lb = wf(scene, 1, 'every b');
  return (
    <>
      <QCard w={1800} sz={52} n={30} m1={wf(scene, 2, 'smaller')} m2={wf(scene, 3, 'next blink')} />
      <ChoiceRow x={470} y={400} size={62} pulses={['six', 'nine', 'twelve', 'thirteen', 'eighteen'].map((w) => wf(scene, 4, w))} />
      <Fig y={590} gap={120} x0={520} x1={1740} end={30} la={<span style={{ opacity: ease(f, la, 10) }}>{EVA}</span>} lb={<span style={{ opacity: ease(f, lb, 10) }}>{EVB}</span>} hl={[la, lb]}
        A={[[0, zero], [30, thirty]]} B={[[0, zero], [30, thirty]]} bars={[[0, zero], [30, thirty]]} ticks={[[0, zero], [30, thirty, '30 s']]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'take two', 1), five = wf(scene, 0, 'and five', 1), ten = wf(scene, 0, 'at ten', 1);
  const f = useCurrentFrame();
  const la = f >= two ? 'every 2 s' : EVA, lb = f >= five ? 'every 5 s' : EVB;
  return (
    <>
      <QCard w={1800} n={30} m2={wf(scene, 0, 'first time')} />
      <ChoiceRow x={543} y={372} size={52} />
      <Fig y={562} gap={100} x0={520} x1={1740} end={30} la={la} lb={lb}
        A={[[0, -20], [30, -20], ...[2, 4, 6, 8].map((t): Dot => [t, two + 4 + t * 4, true]), [10, ten, true]]}
        B={[[0, -20], [30, -20], [5, five + 6, true], [10, ten, true]]}
        bars={[[0, -20], [30, -20], [10, ten, RED]]} ticks={[[0, -20], [30, -20, '30 s']]} />
      <Chip x={970} y={571} start={wf(scene, 0, 'too early')} color={RED} size={48}>10 s: too early!</Chip>
      <Label x={520} y={768} start={at(scene, 1)} size={48} center={false}><V>a</V> &lt; <V>b</V>:</Label>
      <PairC x={690} y={762} w={200} size={52} a={2} b={5} start={at(scene, 1)} />
      <PairC x={915} y={762} w={200} size={52} a={5} b={2} start={wf(scene, 1, 'each pair')} bad={wf(scene, 1, 'counts')} />
      <Label x={1145} y={768} start={wf(scene, 1, 'counts')} size={48} center={false}>same pair, not a new one</Label>
    </>
  );
};

const makePause = (n: number, choices: boolean): SceneComponent => ({ scene }) => (
  <>
    <QCard w={1220} n={n} />
    {choices ? <ChoiceRow x={60} y={438} size={56} /> : <Label x={60} y={450} start={0} size={56} color={VIO} center={false} weight={900}>Same rules. New meeting time!</Label>}
    <Fig y={620} x0={520} x1={1200} end={n} la={EVA} lb={EVB} A={[[0, -20], [n, -20]]} B={[[0, -20], [n, -20]]} bars={[[0, -20], [n, -20]]} ticks={[[0, -20], [n, -20, `${n} s`]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const DIV = [2, 3, 5, 6, 10, 15, 30];
const P30 = [2, 3, 5];
const TY = 138, SX = 80, SY = 400;
const Factored: React.FC<{ on?: number[] }> = ({ on = [-20, -20, -20, -20] }) => <EqSplit x={SX} y={278} size={76} parts={[[T`30 = {}`, on[0]], [T`2 \times {}`, on[1]], [T`3 \times {}`, on[2]], [T`5`, on[3]]]} />;

const Divisors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const prime = [wf(scene, 2, 'thirty'), ...sq(scene, 2, 'two three five')];
  const two = wf(scene, 4, 'two'), five = wf(scene, 4, 'five'), miss = wf(scene, 4, 'miss'), ten = wf(scene, 4, 'ten');
  const steps: Step[] = [{ f: two, a: 2, b: 5, bf: five }];
  const div = wf(scene, 0, 'must divide'), blink = wf(scene, 0, 'both lamps');
  return (
    <>
      <Tiles nums={DIV} y={TY} on={sq(scene, 1, 'two three five six ten fifteen thirty', 'divisors')} steps={steps} />
      <Label x={1060} y={TY + 14} start={wf(scene, 1, 'the divisors')} size={52} center={false} color={C.muted}>divisors of 30, from 2 up</Label>
      <Win from={0} to={L3}>
        <Fig y={330} x0={560} x1={1700} end={30} la={EVA} lb={EVB} A={[[0, -20], [30, blink + 8]]} B={[[0, -20], [30, blink + 8]]} bars={[[0, -20], [30, blink + 8]]} ticks={[[0, -20], [30, wf(scene, 0, 'thirty'), '30 s']]} />
        <EqSplit x={960} y={585} center size={72} parts={[[T`30 \div {\color{#3c83f6}a}`, div], [<span key="a" style={{ fontSize: 60 }}>→ no remainder</span>, div + 8]]} />
        <EqSplit x={960} y={700} center size={72} parts={[[T`30 \div {\color{#c47600}b}`, div + 8], [<span key="b" style={{ fontSize: 60 }}>→ no remainder</span>, div + 16]]} />
      </Win>
      <Win from={L3}>
        <Factored on={prime} />
        <Slots x={SX} y={SY} primes={P30} on={prime.slice(1)} pulse={sq(scene, 3, 'two three five')} steps={steps} missAt={miss} />
        <Label x={820} y={290} start={prime[1]} size={56} center={false} weight={900}>{f < at(scene, 3) ? 'one slot per prime' : <><V>a</V> and <V>b</V> together: fill every slot</>}</Label>
        <Chip x={820} y={390} start={wf(scene, 3, 'miss one')} color={RED} size={56}>one missing → they meet early</Chip>
        <Fig y={590} gap={100} lx={820} x0={1230} x1={1800} end={30} la={f < two ? EVA : 'every 2 s'} lb={f < five ? EVB : 'every 5 s'}
          A={[[0, -60], [30, -60], ...[2, 4, 6, 8].map((t): Dot => [t, two + t * 3]), [10, ten]]} B={[[0, -60], [30, -60], [5, five], [10, ten]]}
          bars={[[0, -60], [30, -60], [10, ten, RED]]} ticks={[[0, -60], [10, ten], [30, -60, '30 s']]} />
        <Chip x={1450} y={600} start={ten} color={RED} size={48}>meet at 10</Chip>
      </Win>
    </>
  );
};

const thirtyPairs = (s: Scene): PT[] => sq(s, 1, 'two three five six ten fifteen', 'others').map((t, i) => [DIV[i], 30, t]);
const BIS = <>with <V>b</V> = 30</>;
const Thirty: SceneComponent = ({ scene }) => {
  const b = wf(scene, 0, 'is thirty', 1), cov = wf(scene, 0, 'covers');
  const pairs = thirtyPairs(scene);
  const steps: Step[] = [{ f: b, b: 30, bf: b }, ...pairs.map(([a, , f]) => ({ f, a, b: 30, bf: -20 }))];
  const f = useCurrentFrame();
  return (
    <>
      <Tiles nums={DIV} y={TY} steps={steps} />
      <Factored />
      <Slots x={SX} y={SY} primes={P30} steps={f < cov ? [] : steps.map((s, i) => (i ? s : { ...s, bf: cov }))} />
      <Group y={272} title={BIS} titleAt={b} pairs={pairs} count="6 pairs" countAt={wf(scene, 1, 'six pairs')} />
      <Label x={820} y={390} start={cov} end={pairs[0][2]} size={56} center={false} weight={900}><V>b</V> brings all three primes</Label>
    </>
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5), end = lineEnd(scene, 5);
  const fifteen = wf(scene, 1, 'fifteen'), three = wf(scene, 1, 'three needs'), ten = wf(scene, 1, 'ten');
  const b6 = wf(scene, 2, 'six'), a6 = wf(scene, 2, 'six only'), t10 = wf(scene, 2, 'ten'), t15 = wf(scene, 2, 'fifteen');
  const l15 = wf(scene, 3, 'fifteen');
  const steps: Step[] = [
    { f: at(scene, 1), a: 2, b: 15, bf: fifteen }, { f: three, a: 3, b: 10, bf: ten },
    { f: at(scene, 2), a: 5, b: 6, bf: b6 }, { f: a6, a: 6, b: 10, bf: t10 }, { f: t15, a: 6, b: 15, bf: t15 },
    { f: at(scene, 3), a: 10, b: 15, bf: l15 },
  ];
  // the running step only shows its b once b is spoken
  const f = useCurrentFrame();
  const shown = steps.map((s) => (s.bf !== undefined && f < s.bf ? { ...s, b: undefined } : s));
  const pairs: PT[] = [[2, 15, fifteen], [3, 10, ten], [5, 6, b6], [6, 10, t10], [6, 15, t15], [10, 15, l15]];
  return (
    <>
      <Confetti x={380} y={480} start={end} seed={5} />
      <Win from={0} to={L5}>
        <Tiles nums={DIV} y={TY} steps={shown} dim={[30, wf(scene, 0, 'without')]} />
        <Factored />
        <Slots x={SX} y={SY} primes={P30} steps={shown} />
      </Win>
      <Win from={L5}>
        <ChoiceRow x={470} y={140} size={62} greenAt={wf(scene, 5, 'choice c', 1)} />
        <EqSplit x={80} y={430} size={110} parts={[[T`6 + 6 = {}`, L5], [f < L6 ? T`?` : T`12`, L5 + 40]]} lastColor={f < L6 ? VIO : OK} />
      </Win>
      <Group y={272} title={BIS} titleAt={-20} pairs={DIV.slice(0, 6).map((a): PT => [a, 30, -20])} count="6 pairs" countAt={-20} />
      <Group y={562} title="without 30" titleAt={wf(scene, 0, 'without')} pairs={pairs} count="6 pairs" countAt={wf(scene, 3, 'six more')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: Venn ----------
const CX = [390, 730], CY = 440, R = 250;
type Place = 0 | 1 | 2; // a only, both, b only
const SPOT = (pl: Place, i: number): [number, number] => [[255, 560, 865][pl], 335 + i * 105];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 5);
  // sol2 line 1: words.json bunches "three, and five" (91-95); real onsets read off the waveform
  const tok = [72, 86, 99];
  const reg = [wf(scene, 1, 'a only'), wf(scene, 1, 'in both', 1), wf(scene, 1, 'b only')];
  const times = sq(scene, 1, 'three three three twenty', 'both');
  const every = wf(scene, 2, 'get every');
  const states: [number, Place[]][] = [[every, [1, 1, 1]], [L4, [0, 2, 2]], [wf(scene, 3, 'orders', 0, 25), [2, 0, 0]], [wf(scene, 4, 'one and'), [2, 2, 2]]];
  const k = states.filter(([s]) => f >= s).length - 1;
  const val = (side: 0 | 2) => P30.reduce((v, p, i) => (states[k][1][i] === side || states[k][1][i] === 1 ? v * p : v), 1);
  const colX = [1200, 1390, 1580];
  const names = 1 - ease(f, every - 8, 8);
  const row = (i: number) => 440 + i * 105;
  const thirteen = wf(scene, 3, 'thirteen');
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          <clipPath id="ca"><circle cx={CX[0]} cy={CY} r={R} /></clipPath>
          <mask id="ma"><rect width={1920} height={1080} fill="#fff" /><circle cx={CX[1]} cy={CY} r={R} fill="#000" /></mask>
          <mask id="mb"><rect width={1920} height={1080} fill="#fff" /><circle cx={CX[0]} cy={CY} r={R} fill="#000" /></mask>
        </defs>
        <circle cx={CX[0]} cy={CY} r={R} fill={CA} opacity={0.1 + 0.4 * flash(f, reg[0], 60)} mask="url(#ma)" />
        <circle cx={CX[1]} cy={CY} r={R} fill={CB} opacity={0.1 + 0.4 * flash(f, reg[2], 60)} mask="url(#mb)" />
        <circle cx={CX[1]} cy={CY} r={R} fill={VIO} opacity={0.14 + 0.4 * flash(f, reg[1], 60)} clipPath="url(#ca)" />
        <circle cx={CX[0]} cy={CY} r={R} fill="none" stroke={CA} strokeWidth={8} />
        <circle cx={CX[1]} cy={CY} r={R} fill="none" stroke={CB} strokeWidth={8} />
      </svg>
      <div style={{ position: 'absolute', left: 150, top: 128, fontSize: 72, fontWeight: 900, color: CA }}><i>a</i></div>
      <div style={{ position: 'absolute', left: 930, top: 128, fontSize: 72, fontWeight: 900, color: CB }}><i>b</i></div>
      <div style={{ opacity: names }}>
        <Label x={250} y={408} start={reg[0]} size={52} weight={900}><i>a</i> only</Label>
        <Label x={560} y={408} start={reg[1]} size={52} weight={900}>both</Label>
        <Label x={870} y={408} start={reg[2]} size={52} weight={900}><i>b</i> only</Label>
      </div>
      {P30.map((p, i) => (
        <div key={p}>
          <Token p={p} x={colX[i]} y={180} o={ease(f, i ? tok[i] : tok[0], 8)} />
          {k >= 0 && (() => {
            const to = SPOT(states[k][1][i], i);
            const from = k === 0 ? [colX[i], 180] : SPOT(states[k - 1][1][i], i);
            const q = ease(f, states[k][0], 14);
            return <Token p={p} x={from[0] + (to[0] - from[0]) * q} y={from[1] + (to[1] - from[1]) * q} o={1} />;
          })()}
        </div>
      ))}
      <Label x={1390} y={260} start={wf(scene, 0, 'three options')} end={times[0]} size={56} weight={900} color={VIO}>3 options each</Label>
      {[0, 1, 2].map((i) => <EqSplit key={i} x={colX[i]} y={265} center size={76} parts={[[T`3`, times[i]]]} />)}
      {[0, 1].map((i) => <EqSplit key={i} x={(colX[i] + colX[i + 1]) / 2} y={265} center size={76} parts={[[T`\times`, times[i + 1]]]} />)}
      <EqSplit x={1650} y={265} size={76} parts={[[T`= 27`, times[3]]]} lastColor={VIO} />
      {f >= wf(scene, 2, 'thirty and') && (
        <>
          <NumTag x={160} y={718} l="a" n={val(0)} c={CA} />
          <NumTag x={690} y={718} l="b" n={val(2)} c={CB} />
        </>
      )}
      <PairC x={1100} y={row(0) - 4} a={30} b={30} start={wf(scene, 2, 'thirty and')} bad={wf(scene, 2, 'different')} />
      <EqSplit x={1425} y={row(0)} size={68} parts={[[T`27 - 1 = {}`, wf(scene, 2, 'so that')], [T`26`, wf(scene, 2, 'twenty six')]]} lastColor={VIO} />
      <Label x={1100} y={row(1) + 8} start={wf(scene, 3, 'both orders')} size={52} center={false} weight={900}>both orders</Label>
      <EqSplit x={1425} y={row(1)} size={68} parts={[[T`26 \div 2 = {}`, wf(scene, 3, 'halve')], [T`13`, thirteen]]} lastColor={VIO} />
      <PairC x={1100} y={row(2) - 4} a={1} b={30} start={wf(scene, 4, 'one and')} bad={wf(scene, 4, 'take it')} />
      <EqSplit x={1425} y={row(2)} size={68} parts={[[T`13 - 1 = {}`, wf(scene, 4, 'out')], [T`12`, L6]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
      <Chip x={1100} y={740} start={wf(scene, 6, 'many primes')} color={VIO} size={48}><span>many primes<span style={{ opacity: ease(f, wf(scene, 6, 'no prime'), 8) }}>, no repeats</span></span></Chip>
    </>
  );
};
const Token: React.FC<{ p: number; x: number; y: number; o: number }> = ({ p, x, y, o }) => (
  <div style={{ position: 'absolute', left: x - 48, top: y - 48, width: 96, height: 96, borderRadius: 48, background: VIO, color: '#fff', textAlign: 'center', lineHeight: '96px', fontSize: 60, fontWeight: 900, opacity: o }}>{p}</div>
);

// ---------- traps ----------
const EARLY = ['2-3', '2-5', '3-5', '2-6', '2-10', '3-6', '3-15', '5-10', '5-15'];
const ALL21 = DIV.flatMap((a, i) => DIV.slice(i + 1).map((b): [number, number] => [a, b]));
const Traps: SceneComponent = ({ scene }) => {
  const L = range(6).map((i) => (i === 4 ? wf(scene, 4, 'd') : at(scene, i))); // trap B's circled 2 stays up 2 s
  const f = useCurrentFrame();
  const six = wf(scene, 3, 'six and'), meet = wf(scene, 3, 'at thirty', 1), still = wf(scene, 3, 'still'), share = wf(scene, 3, 'they share');
  const mult = wf(scene, 1, 'that multiply');
  const row = [wf(scene, 2, 'two'), wf(scene, 2, 'three'), wf(scene, 2, 'five')];
  const nine = wf(scene, 5, 'nine of');
  return (
    <>
      <ChoiceRow x={470} y={128} size={62} bad={[[L[0], 0], [L[1], 1], [L[4], 3], [L[5], 4]]} />
      <Win from={-20} to={L[1]}>
        {DIV.slice(0, 6).map((a, i) => <PairC key={a} x={420 + (i % 3) * 370} y={300 + Math.floor(i / 3) * 130} a={a} b={30} start={-20} size={72} w={340} />)}
        <Chip x={960} y={600} center start={wf(scene, 0, 'six')} color={RED} size={64}>6: only the pairs with 30</Chip>
      </Win>
      <Win from={L[1]} to={L[3]}>
        {([[2, 15], [3, 10], [5, 6]] as const).map(([a, b], i) => (
          <div key={a}>
            <PairC x={300} y={300 + i * 120} a={a} b={b} start={row[i]} size={64} />
            <EqSplit x={660} y={306 + i * 120} size={72} parts={[[`${a} \\times ${b} = 30`, row[i] + 6]]} />
          </div>
        ))}
        <Win from={L[1]} to={mult}>
          {DIV.slice(0, 6).map((a, i) => <PairC key={a} x={300 + (i % 2) * 340} y={300 + Math.floor(i / 2) * 120} a={a} b={30} start={-20} size={64} />)}
        </Win>
        <Win from={mult} to={row[0]}><Label x={300} y={400} start={-20} size={64} center={false} weight={900}>only if <V>a</V> × <V>b</V> = 30</Label></Win>
        <Label x={1250} y={310} start={L[1]} size={60} center={false} weight={900}>6 with 30</Label>
        <Label x={1250} y={410} start={wf(scene, 1, 'only other')} size={60} center={false} weight={900}>+ 3 others</Label>
        <EqSplit x={1250} y={530} size={88} parts={[[T`6 + 3 = {}`, wf(scene, 1, 'only other')], [T`9`, wf(scene, 1, 'only other')]]} lastColor={RED} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Fig y={350} x0={560} x1={1700} end={30} la="every 6 s" lb="every 10 s"
          A={[0, 6, 12, 18, 24, 30].map((t, i): Dot => [t, six + i * 8, t > 0])} B={[0, 10, 20, 30].map((t, i): Dot => [t, six + 19 + i * 8, t > 0])}
          bars={[[0, six + 19], [30, meet]]} />
        <EqSplit x={140} y={610} size={72} parts={[[T`6 \times 10 = {}`, wf(scene, 3, 'multiply')], [T`60`, wf(scene, 3, 'sixty')]]} />
        <Chip x={140} y={720} start={meet} color="#8a6a00" size={56}>first meet at 30</Chip>
        <EqSplit x={1080} y={610} size={72} parts={[[T`6 = {}`, still], [<Ring key="r" at={share} />, still], [T`\times\, 3`, still]]} />
        <EqSplit x={1080} y={725} size={72} parts={[[T`10 = {}`, still + 8], [<Ring key="r" at={share} />, still + 8], [T`\times\, 5`, still + 8]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={960} y={300} center size={92} parts={[[T`12 + 1 = {}`, wf(scene, 4, 'thirteen') - 12], [T`13`, wf(scene, 4, 'thirteen')]]} lastColor={RED} />
        <PairC x={760} y={450} w={400} size={96} a={30} b={30} start={-20} bad={wf(scene, 4, 'must')} />
        <Label x={960} y={640} start={wf(scene, 4, 'a must')} size={64} weight={900} color={RED}><V>a</V> must be smaller than <V>b</V></Label>
      </Win>
      <Win from={L[5]}>
        {ALL21.map(([a, b], i) => <PairC key={i} x={84 + (i % 7) * 252} y={270 + Math.floor(i / 7) * 105} w={236} size={52} a={a} b={b} start={-20} bad={EARLY.includes(`${a}-${b}`) ? nine + EARLY.indexOf(`${a}-${b}`) * 3 : INF} />)}
        <EqSplit x={960} y={620} center size={92} parts={[[T`21`, wf(scene, 5, 'twenty one')], [T`{} - 9`, nine], [T`{} = 12`, wf(scene, 5, 'too early', 1)]]} lastColor={OK} />
        <Label x={960} y={745} start={nine} size={56} weight={900} color={RED}>9 pairs meet too early</Label>
      </Win>
    </>
  );
};
/** The shared 2, circled at `at`. */
const Ring: React.FC<{ at: number }> = ({ at: s }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 84, height: 84, lineHeight: 1, boxSizing: 'border-box', borderRadius: 42, border: `6px solid ${f >= s ? RED : 'transparent'}`, color: f >= s ? RED : C.ink }}><Tex tex="2" size={72} color={f >= s ? RED : C.ink} /></span>;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 0, 'twelve');
  return (
    <>
      <Label x={960} y={135} start={-20} size={72} weight={900} color={VIO}>Your turn!</Label>
      <QCard y={250} w={1800} sz={52} n={12} m2={wf(scene, 0, 'next blink')} />
      <Fig y={610} gap={120} x0={520} x1={1740} end={12} la={EVA} lb={EVB} A={[[0, -20], [12, tw]]} B={[[0, -20], [12, tw]]} bars={[[0, -20], [12, tw]]} ticks={[[0, -20], [12, tw, '12 s']]} />
    </>
  );
};

const DIV12 = [2, 3, 4, 6, 12];
const P12 = [2, 2, 3];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), end = lineEnd(scene, 5);
  const p1 = sq(scene, 1, 'two three four six', 'can be');
  const b12 = wf(scene, 1, 'twelve');
  const fac = [wf(scene, 2, 'twelve is'), ...sq(scene, 2, 'two two three', 'twelve is')];
  const four = wf(scene, 3, 'four'), three = wf(scene, 3, 'three or'), six = wf(scene, 3, 'six');
  const both = wf(scene, 2, 'both');
  const steps: Step[] = [{ f: b12, b: 12, bf: b12 }, ...p1.map((s, i) => ({ f: s, a: DIV12[i], b: 12, bf: -20 })), { f: at(scene, 2) }, { f: four, b: 4, bf: four }, { f: three, a: 3, b: 4, bf: -20 }, { f: six, a: 4, b: 6, bf: six }];
  const link = ease(f, both, 10);
  return (
    <>
      <Confetti x={380} y={480} start={end} seed={9} />
      <Tiles nums={DIV12} y={TY} on={sq(scene, 0, 'two three four six twelve', 'are')} steps={steps.map((s) => (f >= L5 ? { f: 0 } : s))} dim={[12, wf(scene, 2, 'without')]} />
      <Label x={800} y={TY + 14} start={wf(scene, 0, 'the divisors')} size={52} center={false} color={C.muted}>divisors of 12, from 2 up</Label>
      <Win from={fac[0]} to={L5}>
        <EqSplit x={SX} y={278} size={76} parts={[[T`12 = {}`, fac[0]], [T`2 \times {}`, fac[1]], [T`2 \times {}`, fac[2]], [T`3`, fac[3]]]} />
        <div style={{ position: 'absolute', left: SX - 16, top: SY - 16, width: 398, height: 202, boxSizing: 'border-box', borderRadius: 40, border: `8px solid ${VIO}`, opacity: link }} />
        <Slots x={SX} y={SY} primes={P12} on={fac.slice(1)} steps={steps} />
        <Label x={SX} y={720} start={both} size={52} center={false} weight={900} color={VIO}>one number brings both 2s</Label>
      </Win>
      <Win from={0} to={fac[0]}>
        <Fig y={420} lx={80} x0={f < b12 ? 560 : 400} x1={f < b12 ? 1700 : 680} end={12} la={f < b12 ? EVA : <V>a</V>} lb={f < b12 ? EVB : <V>b</V>} sz={f < b12 ? 52 : 64} A={[[0, -20], [12, -20]]} B={[[0, -20], [12, -20]]} bars={[[0, -20], [12, -20]]} ticks={[[0, -20], [12, -20, '12 s']]} />
      </Win>
      <Group y={272} title={<>with <V>b</V> = 12</>} titleAt={b12} pairs={p1.map((s, i): PT => [DIV12[i], 12, s])} count="4 pairs" countAt={wf(scene, 1, 'four pairs')} />
      <Group y={562} title="without 12" titleAt={wf(scene, 2, 'without')} pairs={[[3, 4, three], [4, 6, six]]} count="2 pairs" countAt={wf(scene, 3, 'two more')} />
      <Win from={L5}>
        <EqSplit x={80} y={430} size={110} parts={[[T`4 + {}`, L5], [T`2 = {}`, wf(scene, 4, 'two')], [f < L6 ? T`?` : T`6`, wf(scene, 4, 'makes')]]} lastColor={f < L6 ? VIO : OK} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'divide'), tog = wf(scene, 0, 'together'), cov = wf(scene, 0, 'cover all');
  return (
    <>
      <Win from={-20} to={at(scene, 1, 0.1) + 14}>
        <Fig y={230} x0={560} x1={1700} end={30} la="every 6 s" lb="every 10 s" A={[0, 6, 12, 18, 24, 30].map((t): Dot => [t, -60])} B={[0, 10, 20, 30].map((t): Dot => [t, -60])} bars={[[0, -20], [30, -20]]} ticks={[[0, -20], [30, -20, '30 s']]} />
        <EqSplit x={1040} y={500} size={76} parts={[[T`30 \div 6 = 5`, d]]} />
        <EqSplit x={1040} y={610} size={76} parts={[[T`30 \div 10 = 3`, d + 10]]} />
        <Label x={1040} y={730} start={cov} size={56} weight={900} center={false} color={OK}>all primes covered</Label>
        <Slots x={260} y={490} primes={P30} steps={f < tog ? [] : [{ f: tog, a: 6, b: 10, bf: cov }]} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Keep shining!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(30, true),
  'sol1-divisors': Divisors,
  'sol1-thirty': Thirty,
  'sol1-rest': Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(12, false),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two lamps and one empty timeline. No pairs, no divisors, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['When Do', 'They', <span key="s" style={{ color: RED }}>Sync?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 560 }}>
      {[CA, LB].map((c, i) => <Bulb key={i} c={c} h={330} on={1} style={{ position: 'absolute', left: 30 + i * 320, top: 20 }} />)}
      <div style={{ position: 'absolute', left: 50, top: 440, width: 520, height: 14, borderRadius: 7, background: MET }} />
      {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 50 + 520 * i - 26, top: 421, width: 52, height: 52, borderRadius: 26, background: GOLD, border: '5px solid #fff', boxSizing: 'border-box' }} />)}
      {['0 s', '30 s'].map((t, i) => <div key={t} style={{ position: 'absolute', left: -30 + 520 * i, width: 160, textAlign: 'center', top: 480, fontSize: 64, lineHeight: 1.1, fontWeight: 900 }}>{t}</div>)}
    </div>
  </ThumbFrame>
);
