import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pipes-close-one-by-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const MUT = C.muted;
const GREY = '#b4bbcb';
const WATER = '#5aa9ee';
const AMBER = '#f5b800';
const AMBER_TEXT = '#a86a00'; // readable on the light background
const NAMES = 'PQRSTU'; // pipe letters: not A-E, those are the answer choices
const SHUT = -60; // closed before the scene starts
const BAR_H = 66;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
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
/** Frames of a run of spoken words in order (after the phrase `after`, if given). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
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

// ---------- small building blocks ----------
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in when its frame comes (a result shows only when said). */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center' | 'right'; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, align = 'left', w = 900, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, solid = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Several text tokens on one line, each showing when spoken. */
const Run: React.FC<{ x: number; y: number; items: [React.ReactNode, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 800, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{t}</span>)}
    </div>
  );
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>
      {children}
    </span>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Big green reveal box (chime at `chime`, the end of the spoken line). */
const Reveal: React.FC<{ x: number; y: number; w: number; text: string; start: number; chime: number; size?: number }> = ({ x, y, w, text, start, chime, size = 96 }) => {
  const f = useCurrentFrame();
  const s = f < start ? 0 : pop(f, start);
  return (
    <>
      <Chime start={chime} />
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: OK, color: '#fff', borderRadius: 28, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
      )}
    </>
  );
};

// ---------- the question card and the choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; hl?: number[]; variant?: boolean }> = ({ x, y, w, hl = [], variant = false }) => {
  const h = (i: number) => hl[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {variant ? (
        <>
          Four identical pipes together fill an empty tank in <Hl on={h(0)}>8 hours</Hl>. All four are opened at the start. One pipe is closed at <Hl on={h(1)}>hour 3, another at hour 6, another at hour 9</Hl>. <Hl on={h(2)}>The last pipe keeps running.</Hl> <Hl on={h(3)}>How many hours from the start until the tank is full?</Hl>
        </>
      ) : (
        <>
          Six identical pipes together fill an empty tank in <Hl on={h(0)}>10 hours</Hl>. All six are opened at the start. One pipe is closed at <Hl on={h(1)}>hour 2, another at hour 4</Hl>, and so on, <Hl on={h(2)}>one every 2 hours, through hour 10</Hl>. <Hl on={h(3)}>The last pipe keeps running.</Hl> <Hl on={h(4)}>How many hours from the start until the tank is full?</Hl>
        </>
      )}
    </div>
  );
};

const CH = ['10', '20', '30', '32', '40'];
const Choices: React.FC<{ x: number; y: number; pulse?: number[]; ok?: number }> = ({ x, y, pulse = [], ok = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const p = pulse[i] === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - pulse[i]) / 40)) * Math.PI);
        const good = i === 2 && f >= ok;
        return (
          <div key={i} style={{ background: good ? OK : C.card, color: good ? '#fff' : C.ink, border: `4px solid ${good ? OK : p > 0.02 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Row of "hour N" chips; each shows at its frame. */
const HourChips: React.FC<{ x: number; y: number; hours: number[]; at: number[]; col?: boolean }> = ({ x, y, hours, at: ats, col = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', gap: col ? 14 : 16, alignItems: 'flex-start' }}>
      {hours.map((h, i) => (
        <div key={i} style={{ opacity: ease(f, ats[i], 8), transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, ats[i]))})`, whiteSpace: 'nowrap', background: '#fff', color: VIO, border: `4px solid ${VIO}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900 }}>hour {h}</div>
      ))}
    </div>
  );
};

// ---------- the tank ----------
/** Tank with pipes along the top. Pipe i is open (green, streaming) until closeAt[i], then grey. */
const Tank: React.FC<{ id: string; x: number; y: number; w: number; h: number; n?: number; closeAt?: number[]; level?: number; pipeH?: number; glow?: number; over?: number; miss?: number; letters?: boolean }> = ({ id, x, y, w, h, letters = true, n = 6, closeAt = [], level = 0.3, pipeH = 110, glow, over = 0, miss }) => {
  const f = useCurrentFrame();
  const px = (i: number) => x + (w * (i + 0.5)) / n;
  const top = y - pipeH;
  const surf = y + h * (1 - Math.min(level, 1));
  const g = glow === undefined ? 0 : ease(f, glow, 10);
  const pulse = glow === undefined ? 0 : 0.5 + 0.5 * Math.sin(((f - glow) / 30) * Math.PI * 2);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
      <defs>
        <clipPath id={`tk-${id}`}><rect x={x + 4} y={y} width={w - 8} height={h - 4} rx={26} /></clipPath>
      </defs>
      <rect x={px(0) - 28} y={top} width={px(n - 1) - px(0) + 56} height={26} rx={13} fill={GREY} />
      <rect x={x} y={y} width={w} height={h} rx={30} fill="#f4f7fb" />
      <g clipPath={`url(#tk-${id})`}>
        <rect x={x} y={surf} width={w} height={y + h - surf} fill={WATER} opacity={0.5} />
        <line x1={x} y1={surf} x2={x + w} y2={surf} stroke={WATER} strokeWidth={5} />
        {miss !== undefined && (
          <rect x={x + 10} y={y + 8} width={w - 20} height={h * (1 / 3) - 8} rx={14} fill="none" stroke={AMBER} strokeWidth={8} strokeDasharray="18 12" opacity={ease(f, miss, 12)} />
        )}
      </g>
      {Array.from({ length: n }, (_, i) => {
        const closed = ease(f, closeAt[i] ?? INF, 8);
        const open = 1 - closed;
        const cx = px(i);
        const last = i === n - 1 && glow !== undefined && f >= glow;
        return (
          <g key={i}>
            {letters && <text x={cx} y={top - 14} textAnchor="middle" fontSize={48} fontWeight={900} fill={last ? VIO : C.ink}>{NAMES[i]}</text>}
            <rect x={cx - 15} y={top + 22} width={30} height={pipeH - 22} fill={GREY} />
            <rect x={cx - 15} y={top + 22} width={30} height={pipeH - 22} fill={last ? VIO : GRN} opacity={open} />
            {open > 0.02 && <line x1={cx} y1={y + 4} x2={cx} y2={Math.max(y + 10, surf)} stroke={WATER} strokeWidth={10} strokeLinecap="round" strokeDasharray="16 12" strokeDashoffset={-f * 2.4} opacity={open} />}
            {last && g > 0 && <circle cx={cx} cy={y - 56} r={26 + 14 + 6 * pulse} fill="none" stroke={VIO} strokeWidth={8} opacity={g * 0.8} />}
            <circle cx={cx} cy={y - 56} r={26} fill="#fff" stroke={closed > 0.5 ? GREY : last ? VIO : GRN} strokeWidth={8} />
            {closed > 0.5 ? <rect x={cx - 13} y={y - 61} width={26} height={9} rx={4} fill={GREY} /> : <circle cx={cx} cy={y - 56} r={9} fill={last ? VIO : GRN} />}
          </g>
        );
      })}
      <rect x={x} y={y} width={w} height={h} rx={30} fill="none" stroke={C.ink} strokeWidth={8} />
      {over > 0 && (
        <>
          <rect x={x + 6} y={y - 34 * over} width={w - 12} height={34 * over + 6} rx={12} fill={WATER} opacity={0.6} />
          {[x - 22, x + w + 4].map((sx, k) => (
            <rect key={k} x={sx} y={y - 10} width={18} height={(h * 0.85) * over} rx={9} fill={WATER} opacity={0.7} />
          ))}
        </>
      )}
    </svg>
  );
};

// ---------- the bars (one row per pipe, all starting together) ----------
type Bar = { len: number; at: number; dur?: number; color?: string; label?: string; lat?: number; fade?: boolean; q?: number; hi?: [number, number][] };
const Bars: React.FC<{ id: string; x0: number; y0: number; pitch: number; h?: number; bars: Bar[]; names?: number; startLine?: boolean; end?: number }> = ({ id, x0, y0, pitch, h = BAR_H, bars, names, startLine, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <defs>
        <linearGradient id={`fd-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.55" stopColor={VIO} stopOpacity={1} />
          <stop offset="1" stopColor={VIO} stopOpacity={0} />
        </linearGradient>
      </defs>
      {startLine && <line x1={x0} y1={y0 - 24} x2={x0} y2={y0 + (bars.length - 1) * pitch + h + 24} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" opacity={0.5 * ease(f, bars[0].at, 8)} />}
      {bars.map((b, i) => {
        const y = y0 + i * pitch;
        const wdt = b.len * ease(f, b.at, b.dur ?? 14);
        const lo = b.lat === undefined ? 0 : ease(f, b.lat, 8);
        const qo = b.q === undefined ? 0 : ease(f, b.q, 8);
        return (
          <g key={i}>
            <text x={x0 - 36} y={y + h / 2} textAnchor="end" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.ink} opacity={ease(f, names === undefined ? b.at : names + i * 5, 8)}>{names === undefined ? '' : 'pipe '}{NAMES[i]}</text>
            {wdt > 1 && <rect x={x0} y={y} width={wdt} height={h} rx={14} fill={b.fade ? `url(#fd-${id})` : (b.color ?? GRN)} />}
            {(b.hi ?? []).map(([a, e], k) => f >= a && f < e && <rect key={k} x={x0 - 6} y={y - 6} width={b.len + 12} height={h + 12} rx={18} fill="none" stroke={AMBER} strokeWidth={8} opacity={ease(f, a, 6) * (1 - ease(f, e - 6, 6))} />)}
            {wdt > 1 && <circle cx={x0} cy={y + h / 2} r={Math.min(22, h * 0.32)} fill="#fff" stroke={C.ink} strokeWidth={6} />}
            {b.label && <text x={x0 + b.len + 16} y={y + h / 2 + 2} dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink} opacity={lo}>{b.label}</text>}
            {b.q !== undefined && <text x={x0 + b.len + 6} y={y + h / 2 + 2} dominantBaseline="central" fontSize={72} fontWeight={900} fill={VIO} opacity={qo}>?</text>}
          </g>
        );
      })}
    </svg>
  );
};

const Brace: React.FC<{ a: number; b: number; y: number; start: number; end?: number; color?: string; down?: boolean }> = ({ a, b, y, start, end = INF, color = C.ink, down = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const t = down ? -14 : 14;
  const bb = a + (b - a) * ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M ${a} ${y + t} L ${a} ${y} L ${bb} ${y} L ${bb} ${y + t}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const VBrace: React.FC<{ x: number; a: number; b: number; start: number; end?: number }> = ({ x, a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M ${x + 16} ${a} L ${x} ${a} L ${x} ${b} L ${x + 16} ${b}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const VMark: React.FC<{ x: number; y1: number; y2: number; start: number; label: string; ly: number; end?: number }> = ({ x, y1, y2, start, label, ly, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1) * ease(f, start, 14)} stroke={RED} strokeWidth={7} strokeDasharray="14 10" />
      </svg>
      <Label x={x} y={ly} start={start + 4} end={end} align="center" w={400} size={48} color={RED}>{label}</Label>
    </>
  );
};

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shut = wf(scene, 0, 'shut');
  return <Tank id="intro" x={560} y={400} w={800} h={340} closeAt={[shut, wf(scene, 0, 'off') + 4]} level={0.15 + 0.3 * ease(f, 0, 140)} />;
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = [wf(scene, 1, 'ten hours'), wf(scene, 2, 'closed at'), wf(scene, 3, 'one every'), wf(scene, 3, 'last pipe'), wf(scene, 4, 'how many')];
  const closes = [wf(scene, 2, 'hour two', 1), wf(scene, 2, 'hour four', 1), wf(scene, 3, "that's one", 1), wf(scene, 3, 'every two', 1), wf(scene, 3, 'hour ten', 1)];
  const pulse = [wf(scene, 5, 'ten'), wf(scene, 5, 'twenty'), wf(scene, 5, 'thirty'), wf(scene, 5, 'thirty two'), wf(scene, 5, 'forty')];
  const lastGlow = wf(scene, 3, 'last pipe');
  const lvl = 0.5 * ease(f, 0, 600); // off-scale on purpose (true: 40/60 at hour 10), so it has a note
  return (
    <>
      <QCard x={60} y={130} w={1240} hl={hl} />
      <Choices x={60} y={600} pulse={pulse} />
      <Tank id="q" x={1360} y={300} w={500} h={300} closeAt={closes} level={lvl} glow={lastGlow} />
      <Label x={1610} y={615} start={0} align="center" w={500} size={48}>not drawn to scale</Label>
      <HourChips x={60} y={730} hours={[2, 4, 6, 8, 10]} at={closes} />
    </>
  );
};

// ================================================================ asked (small bars figure at the right, off-scale: 30 px per hour, last bar 380 px)
const Asked: SceneComponent = ({ scene }) => {
  const X0 = 1405;
  const PX = 30;
  const [a1, a2, a3, a4, a5] = sq(scene, 0, 'two four six eight ten', 'close at hours');
  const last = wf(scene, 0, 'just one');
  const ends = [2, 4, 6, 8, 10];
  const bars: Bar[] = [a1, a2, a3, a4, a5].map((a, i) => ({ len: ends[i] * PX, at: a, dur: 12, label: String(ends[i]), lat: a + 10 }));
  bars.push({ len: 380, at: last, dur: 16, fade: true, q: last + 14 });
  const tl = wf(scene, 1, 'total time');
  return (
    <>
      <QCard x={60} y={130} w={1240} hl={[INF, INF, INF, INF, tl]} />
      <Choices x={60} y={600} />
      <Bars id="a" x0={X0} y0={180} pitch={82} h={56} bars={bars} startLine />
      <Brace a={X0} b={X0 + 380} y={700} start={tl} color={VIO} />
      <Label x={X0 + 190} y={715} start={tl + 8} align="center" w={480} size={48} color={VIO}>from the start</Label>
      <Label x={X0 + 190} y={770} start={a1} align="center" w={480} size={48}>not drawn to scale</Label>
    </>
  );
};

// ================================================================ pauses
const Pause: React.FC<{ scene: Scene; n: number; variant?: boolean }> = ({ scene, n, variant }) => (
  <>
    <QCard x={60} y={130} w={variant ? 1320 : 1240} variant={variant} />
    {!variant && <Choices x={60} y={600} />}
    <Tank id={`p${n}`} x={1450} y={250} w={380} h={68} n={n} pipeH={100} level={0.2} />
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} n={6} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} n={4} variant />;

// ================================================================ solution 1: unit
const Unit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GX = 330, GY = 200, P = 80;
  const one = wf(scene, 0, 'one pipe');
  const same = wf(scene, 1, 'every');
  const six = wf(scene, 2, 'six pipes');
  const cells: { r: number; c: number; at: number }[] = [];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 10; c++) {
      let at0 = six + (r * 10 + c) * 0.9;
      if (r === 0 && c === 0) at0 = one;
      else if (r === 0 && c < 4) at0 = same + (c - 1) * 10;
      cells.push({ r, c, at: at0 });
    }
  const [t6, t10, t60] = [wf(scene, 2, 'six'), wf(scene, 2, 'ten hours'), wf(scene, 2, 'sixty')];
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {cells.map(({ r, c, at: a }) => {
          const o = ease(f, a, 8);
          return o > 0 ? <rect key={`${r}-${c}`} x={GX + c * P} y={GY + r * P} width={P - 8} height={P - 8} rx={12} fill={GRN} opacity={o * 0.9} /> : null;
        })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, six - 12, 12) }}><Tank id="u" x={1330} y={330} w={500} h={330} level={0.2 * ease(f, 0, 200)} /></div>
      <Label x={GX} y={128} start={wf(scene, 0, 'what one')} end={same} size={48}>1 pipe-hour = 1 pipe for 1 hour</Label>
      <Label x={GX} y={128} start={same} end={six} size={48}>every pipe-hour: same amount of water</Label>
      <VBrace x={GX - 24} a={GY} b={GY + 6 * P - 8} start={t6} />
      <Label x={GX - 36} y={GY + 190} start={t6 + 4} align="right" w={260} size={48}>6 pipes</Label>
      <Brace a={GX} b={GX + 10 * P - 8} y={GY + 6 * P + 20} start={t10} down />
      <Label x={GX + (10 * P - 8) / 2} y={GY + 6 * P + 36} start={t10 + 4} align="center" w={400} size={48}>10 hours</Label>
      <Eq x={1200} y={300} parts={[['6', t6], ['\\times\\, 10', t10], ['=\\, 60', t60]]} size={80} />
      <Label x={1200} y={430} start={wf(scene, 2, 'full tank')} size={56} color={OK}>pipe-hours = a full tank</Label>
    </>
  );
};

// ================================================================ solution 1: stages
const STAGE = [
  { h: '0 – 2', p: 6, tex: '6 \\times 2 = 12' },
  { h: '2 – 4', p: 5, tex: '5 \\times 2 = 10' },
  { h: '4 – 6', p: 4, tex: '4 \\times 2 = 8' },
  { h: '6 – 8', p: 3, tex: '3 \\times 2 = 6' },
  { h: '8 – 10', p: 2, tex: '2 \\times 2 = 4' },
];
const Stages: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // when each row's hours + pipes show, and when its product is said
  const hp = [wf(scene, 0, 'first two', 1), wf(scene, 1, 'next two', 1), wf(scene, 1, 'then four'), wf(scene, 2, 'three pipes'), wf(scene, 2, 'and two', 1)];
  const prod = [wf(scene, 0, 'twelve'), wf(scene, 1, 'ten more'), wf(scene, 1, 'pour eight', 1), wf(scene, 2, 'pour six', 1), wf(scene, 2, 'pour four', 1)];
  const six = wf(scene, 0, 'six pipes');
  const times = wf(scene, 0, 'six times');
  const inc = [12, 10, 8, 6, 4];
  const lvl = inc.reduce((s, v, i) => s + (v / 60) * ease(f, prod[i], 24), 0);
  const total = wf(scene, 3, 'forty');
  const closes = [wf(scene, 1, 'the next'), hp[2], hp[3], hp[4], wf(scene, 2, 'hour ten', 1)];
  const rowY = (k: number) => 205 + k * 88;
  const tot = [wf(scene, 3, 'twelve'), wf(scene, 3, 'plus ten', 1), wf(scene, 3, 'plus eight', 1), wf(scene, 3, 'plus six', 1), wf(scene, 3, 'plus four', 1)];
  return (
    <>
      <Label x={70} y={128} start={0} size={48} color={MUT}>hours</Label>
      <Label x={360} y={128} start={0} size={48} color={MUT}>pipes</Label>
      <Label x={640} y={128} start={0} size={48} color={MUT}>pipe-hours</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {STAGE.map((_, k) => <line key={k} x1={50} y1={rowY(k) - 8} x2={1130} y2={rowY(k) - 8} stroke={C.line} strokeWidth={4} opacity={ease(f, hp[k] - 4, 8)} />)}
      </svg>
      {STAGE.map((s, k) => (
        <div key={k}>
          <Label x={70} y={rowY(k)} start={hp[k]} size={56} w={260}>{s.h}</Label>
          <Label x={360} y={rowY(k)} start={k === 0 ? six : hp[k]} size={56} w={200} color={GRN}>{s.p}</Label>
          {k === 0 ? (
            <Eq x={640} y={rowY(0) + 2} parts={[['6 \\times 2', times], ['=\\, 12', prod[0]]]} size={60} />
          ) : (
            <Eq x={640} y={rowY(k) + 2} parts={[[s.tex, prod[k]]]} size={60} />
          )}
        </div>
      ))}
      <Eq x={70} y={670} parts={[['12', tot[0]], ['+\\,10', tot[1]], ['+\\,8', tot[2]], ['+\\,6', tot[3]], ['+\\,4', tot[4]], ['=\\, 40', total]]} size={64} lastColor={VIO} />
      <Label x={900} y={684} start={total + 10} size={48} color={VIO}>pipe-hours</Label>
      <Tank id="s" x={1330} y={330} w={500} h={330} closeAt={closes} level={lvl} />
      <Label x={1580} y={690} start={wf(scene, 3, "isn't full")} align="center" w={520} size={52} color={VIO}>not full yet!</Label>
    </>
  );
};

// ================================================================ solution 1: finish
const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const need = wf(scene, 0, 'sixty');
  const twenty = wf(scene, 0, 'twenty');
  const only = wf(scene, 0, 'only one');
  const ten = wf(scene, 1, 'ten');
  const t30 = wf(scene, 2, 'thirty');
  const hrs = wf(scene, 2, 'hours');
  const lvl = (40 / 60) + (20 / 60) * ease(f, t30, 40);
  return (
    <>
      <Eq x={80} y={150} parts={[['60', need], ['-\\,40', need + 14], ['=\\, 20', twenty]]} size={76} />
      <Label x={640} y={162} start={wf(scene, 0, 'missing')} size={52} color={AMBER_TEXT}>pipe-hours missing</Label>
      <Run x={80} y={290} items={[['1 pipe left', only], [<span key="a" style={{ color: VIO }}>→ 20 more hours</span>, wf(scene, 0, 'twenty more')]]} size={56} />
      <Eq x={80} y={420} parts={[['10', ten], ['+\\,20', wf(scene, 1, 'those twenty', 1)], ['=\\, ?', wf(scene, 1, 'makes')]]} size={80} />
      <Reveal x={80} y={545} w={640} text="30 hours" start={t30} chime={hrs + 14} />
      <Confetti x={400} y={620} start={t30} seed={7} />
      <Choices x={80} y={712} ok={wf(scene, 2, 'choice c', 1)} />
      <Tank id="f" x={1330} y={330} w={500} h={330} closeAt={[SHUT, SHUT, SHUT, SHUT, SHUT]} level={lvl} miss={twenty} />
    </>
  );
};

// ================================================================ solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 360, PX = 40, Y0 = 200, P = 90;
  const ends = [2, 4, 6, 8, 10];
  const grow = sq(scene, 1, 'two four six eight ten', 'ran for');
  const [pairA0, pairA1] = [wf(scene, 2, 'two and'), wf(scene, 2, 'four and')];
  const plus = wf(scene, 2, 'plus the');
  const lastTen = wf(scene, 2, 'last ten', 1);
  const l3 = at(scene, 3), sixty = wf(scene, 3, 'sixty'), l5 = at(scene, 5), l6 = at(scene, 6);
  const t30 = wf(scene, 4, 'thirty');
  const hi: [number, number][][] = [[[pairA0, pairA1]], [[pairA1, plus]], [[pairA1, plus]], [[pairA0, pairA1]], [[lastTen - 6, l3]]];
  const bars: Bar[] = ends.map((e, i) => ({ len: e * PX, at: grow[i], dur: 12, label: String(e), lat: grow[i] + 10, hi: hi[i] }));
  bars.push({ len: 30 * PX, at: t30, dur: 70, color: VIO, label: '30 h', lat: t30 + 66 });
  return (
    <>
      <Bars id="s2" x0={X0} y0={Y0} pitch={P} bars={bars} names={wf(scene, 0, 'each pipe')} />
      <Eq x={1010} y={190} parts={[['2', pairA0], ['+\\,8', wf(scene, 2, 'eight')], ['=\\, 10', wf(scene, 2, 'make ten', 1)]]} size={64} end={sixty} />
      <Eq x={1010} y={290} parts={[['4', pairA1], ['+\\,6', wf(scene, 2, 'six')], ['=\\, 10', wf(scene, 2, 'make ten', 1, 0, 1)]]} size={64} end={sixty} />
      <Eq x={1010} y={390} parts={[['+\\,10', lastTen]]} size={64} end={sixty} />
      <Label x={1010} y={490} start={wf(scene, 2, 'thirty')} end={sixty} size={64} color={VIO}>30 pipe-hours</Label>
      <Eq x={1010} y={240} parts={[['60', sixty], ['-\\,30', wf(scene, 3, 'so')], ['=\\, 30', wf(scene, 3, 'other thirty', 1)]]} size={72} end={l5} />
      <Label x={1010} y={350} start={wf(scene, 3, 'must pour')} end={l5} size={48} color={MUT}>the last pipe pours the rest</Label>
      <Chip x={X0 + 16} y={Y0 + 5 * P + 3} start={wf(scene, 3, 'last pipe', 0, 0)} end={t30} color={VIO} size={48}>?</Chip>
      <Label x={940} y={Y0 + 4 * P + 4} start={wf(scene, 4, 'whole time')} end={l5} size={48} color={VIO}>it ran the whole time</Label>
      <VMark x={X0 + 10 * PX} y1={165} y2={Y0 + 5 * P + BAR_H + 30} start={wf(scene, 5, 'past hour')} label="hour 10" ly={104} />
      <Eq x={1010} y={240} parts={[['30', wf(scene, 5, 'thirty')], ['>\\,10', wf(scene, 5, 'past')]]} size={80} end={l6} />
      <Chip x={1010} y={350} start={wf(scene, 5, 'closings')} end={l6} color={OK} size={48}>✓ all closings come in time</Chip>
      <div style={{ position: 'absolute', left: 1010, top: 190, width: 850, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 24, padding: '14px 32px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, wf(scene, 6, 'when would'), 10), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        Know every pipe’s running time except one? Add the known ones, then subtract from the full tank.
      </div>
    </>
  );
};

// ================================================================ traps
const Strike: React.FC<{ x: number; y: number; start: number; w: number }> = ({ x, y, start, w }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 8, top: y + 50, width: w * ease(f, start, 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};
const TChip: React.FC<{ y: number; letter: string; v: string; start: number; strike: number }> = ({ y, letter, v, start, strike }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: y, opacity: ease(f, start, 8), background: C.card, border: `4px solid ${RED}`, borderRadius: 18, padding: '8px 24px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <span style={{ color: MUT, fontSize: 48, marginRight: 12 }}>{letter}</span>
        {v}
      </div>
      <Strike x={60} y={y} start={strike} w={180} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [150, 300, 450, 600];
  const poured = 32 + 30 * ease(f, wf(scene, 4, 'thirty'), 95); // hour 32: the last pipe's 32, then the others' 30
  return (
    <>
      <TChip y={rows[0]} letter="A" v="10" start={wf(scene, 0, 'choice')} strike={wf(scene, 0, 'all six')} />
      <Label x={300} y={rows[0] - 4} start={wf(scene, 0, 'all six')} size={52} color={RED}>all six pipes, none closed</Label>
      <Label x={300} y={rows[0] + 56} start={wf(scene, 0, 'fewer')} size={48} color={C.ink}>fewer pipes take longer</Label>

      <TChip y={rows[1]} letter="B" v="20" start={wf(scene, 1, 'choice')} strike={wf(scene, 1, 'only the')} />
      <Label x={300} y={rows[1] - 4} start={wf(scene, 1, 'only the')} size={52} color={RED}>only the time after hour 10</Label>
      <Label x={300} y={rows[1] + 56} start={wf(scene, 1, 'counts')} size={48} color={C.ink}>we count from the start</Label>

      <TChip y={rows[2]} letter="E" v="40" start={wf(scene, 2, 'choice')} strike={wf(scene, 2, 'pipe hours')} />
      <Label x={300} y={rows[2] - 4} start={wf(scene, 2, 'pipe hours')} size={52} color={RED}>pipe-hours in the tank at hour 10</Label>
      <Label x={300} y={rows[2] + 56} start={wf(scene, 2, 'water')} size={48} color={C.ink}>that’s water, not time</Label>

      <TChip y={rows[3]} letter="D" v="32" start={wf(scene, 3, 'choice')} strike={wf(scene, 3, 'too long')} />
      <Label x={300} y={rows[3] - 4} start={wf(scene, 3, 'too long')} size={52} color={RED}>too long: the tank would overflow</Label>
      <Eq x={300} y={rows[3] + 64} parts={[['32', wf(scene, 3, 'thirty two', 0, 0, 1)], ['+\\,30', wf(scene, 4, 'thirty')], ['=\\, 62 > 60', wf(scene, 4, 'sixty two')]]} size={64} lastColor={RED} />
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, wf(scene, 3, 'choice'), 10) }}><Tank id="tr" x={1460} y={660} w={380} h={150} closeAt={[SHUT, SHUT, SHUT, SHUT, SHUT]} level={poured / 60} over={Math.max(0, (poured - 60) / 2)} /></div>
    </>
  );
};

// ================================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 330;
  const c = [wf(scene, 1, 'hour three', 1), wf(scene, 1, 'hour six', 1), wf(scene, 1, 'hour nine', 1)];
  const last = wf(scene, 2, 'last pipe');
  const ends = [3, 6, 9];
  const bars: Bar[] = ends.map((e, i) => ({ len: e * 55, at: c[i], dur: 12, label: String(e), lat: c[i] + 10 }));
  bars.push({ len: 560, at: last, dur: 16, fade: true, q: last + 14 });
  const hl = [wf(scene, 0, 'eight hours'), wf(scene, 1, 'hour three'), wf(scene, 2, 'last pipe'), wf(scene, 2, 'how many')];
  return (
    <>
      <QCard x={60} y={130} w={1380} hl={hl} variant />
      <Bars id="v" x0={X0} y0={525} pitch={72} h={52} bars={bars} startLine />
      <Label x={1060} y={640} start={c[0]} size={48}>not drawn to scale</Label>
      <Tank id="v" x={1540} y={290} w={320} h={180} n={4} closeAt={c} level={0.5 * ease(f, 0, 500)} glow={last} />
      <HourChips x={1580} y={500} hours={[3, 6, 9]} at={c} col />
    </>
  );
};

// ================================================================ variant answer
const VarAnswer: SceneComponent = ({ scene }) => {
  const X0 = 930, PX = 40;
  const [three, six, nine] = sq(scene, 1, 'three six nine', 'ran');
  const t14 = wf(scene, 3, 'fourteen');
  const f14 = wf(scene, 4, 'fourteen');
  const mark = wf(scene, 4, 'hour nine');
  const bars: Bar[] = [3, 6, 9].map((e, i) => ({ len: e * PX, at: [three, six, nine][i], dur: 12, label: `${e} h`, lat: [three, six, nine][i] + 10 }));
  bars.push({ len: 14 * PX, at: f14, dur: 40, color: VIO, label: '14 h', lat: f14 + 40 });
  return (
    <>
      <Eq x={60} y={150} parts={[['4', wf(scene, 0, 'four')], ['\\times\\, 8', wf(scene, 0, 'eight')], ['=\\, 32', wf(scene, 0, 'thirty two')]]} size={72} />
      <Eq x={60} y={270} parts={[['3', three], ['+\\,6', six], ['+\\,9', nine], ['=\\, 18', wf(scene, 1, 'eighteen')]]} size={72} />
      <Eq x={60} y={390} parts={[['32', wf(scene, 2, 'thirty two')], ['-\\,18', wf(scene, 2, 'eighteen')], ['=\\, ?', wf(scene, 2, 'takes')]]} size={72} />
      <Reveal x={60} y={520} w={560} text="14 hours" start={t14} chime={wf(scene, 3, 'hours') + 14} />
      <Bars id="va" x0={X0} y0={180} pitch={90} bars={bars} />
      <VMark x={X0 + 9 * PX} y1={160} y2={180 + 3 * 90 + BAR_H + 20} start={mark} label="hour 9" ly={180 + 4 * 90 + 40} />
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'count'), b = wf(scene, 1, 'missing');
  const closes = [a + 6, a + 24, a + 42, a + 60, wf(scene, 0, 'missing')];
  const still = wf(scene, 1, 'still');
  // true pipe-hours at each closing, then the last pipe fills the missing 20
  const poured = interpolate(f, [0, ...closes, still, still + 60], [0, 12, 22, 30, 36, 40, 40, 60], clamp);
  return (
    <>
      <Chip x={90} y={200} start={a} color={GRN} size={64}>count pipe-hours</Chip>
      <Chip x={90} y={380} start={wf(scene, 0, 'how much')} color={AMBER_TEXT} size={64}>how much is missing?</Chip>
      <Chip x={90} y={560} start={b} color={VIO} size={64} solid>missing part = last pipe</Chip>
      <Tank id="r" x={1330} y={330} w={500} h={330} closeAt={closes} level={poured / 60} miss={closes[4]} glow={still} />
      <SignOff start={wf(scene, 2, 'happy')} text="Happy splashing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-unit': Unit,
  'sol1-stages': Stages,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a tank with six pipes, three of them shut (grey), water part way up. No hours, no bars, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Valves', <span key="u" style={{ color: RED }}>Off!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, overflow: 'hidden' }}>
      <Tank id="th" x={30} y={250} w={580} h={320} closeAt={[-60, -60, -60, INF, INF, INF]} level={0.45} pipeH={170} letters={false} />
    </div>
  </ThumbFrame>
);

export type { Scene };
