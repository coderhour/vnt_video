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

export const SLUG = '2026-12-01-root-barely-misses';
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** Frame of the nth exact spoken token (hyphenated numbers like "ninety-nine" included). */
const wh = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let c = 0;
  for (const [w, t] of ws) {
    if (w === word && c++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}"#${nth} not in line ${i} of ${s.id}`);
};

const MUT = C.muted;

// ---------- primitives ----------
const HL: React.FC<{ x0: number; x1: number; y: number; start?: number; end?: number; color?: string; h?: number; dur?: number }> = ({ x0, x1, y, start = 0, end = INF, color = MET, h = 8, dur = 22 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x0, top: y - h / 2, width: (x1 - x0) * ease(f, start, dur), height: h, borderRadius: h / 2, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; h?: number; w?: number; color?: string }> = ({ x, y, start, end = INF, h = 56, w = 8, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h * ease(f, start, 8), borderRadius: w / 2, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};
const Band: React.FC<{ x0: number; x1: number; y: number; h?: number; start: number; end?: number; color?: string; opacity?: number }> = ({ x0, x1, y, h = 36, start, end = INF, color = OK, opacity = 0.35 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x0, top: y - h / 2, width: x1 - x0, height: h, borderRadius: 10, background: color, opacity: opacity * ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }} />;
};
const Arrow: React.FC<{ x: number; y0: number; y1: number; start: number; end?: number; color?: string }> = ({ x, y0, y1, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const ye = y0 + (y1 - y0) * p;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x} y1={y0} x2={x} y2={ye - 14} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x},${ye} ${x - 18},${ye - 28} ${x + 18},${ye - 28}`} fill={color} opacity={p > 0.2 ? 1 : 0} />
    </svg>
  );
};
const Ring: React.FC<{ x: number; y: number; r: number; start: number; end?: number; color?: string }> = ({ x, y, r, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.8 + 0.2 * ease(f, start, 10)})` }} />;
};
const Stamp: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, border: `6px solid ${color}`, color, borderRadius: 16, padding: '4px 24px', fontSize: 52, fontWeight: 900, transform: `rotate(-5deg) scale(${pop(f, start)})`, whiteSpace: 'nowrap', background: '#fff' }}>{children}</div>;
};
/** Big answer card (the one strong motion beat). */
const BigAns: React.FC<{ cx: number; cy: number; value: string; start: number; w?: number }> = ({ cx, cy, value, start, w = 560 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - 110, width: w, height: 220, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['2401', '2402', '2499', '2501', '2601'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4, 8) }}>
      What is the {mk(m1, 'smallest whole number')} <Tex tex={vc('n')} size={sz} /> that is {mk(m2, 'not a perfect square')}, but has <Tex tex={T`\sqrt{n}`} size={sz} /> {mk(m3, 'less than 0.01 away from a whole number')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      Smallest whole number, not a perfect square, with <Tex tex={T`\sqrt{n}`} size={sz} /> less than <Tex tex={T`\dfrac{1}{20}`} size={sz} /> from a whole number?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 6, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MUT, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the intro figure: a number line, dots for roots, a magnifier on the one that barely misses ----------
const TICKS = [400, 780, 1160, 1540];
const LY = 520;
const Fig: React.FC<{ ff: number; ox?: number; oy?: number; s?: number; tags?: boolean; dotAt?: number; lensAt?: number; missAt?: number; qAt?: number }> = ({
  ff, ox = 0, oy = 0, s = 1, tags = true, dotAt = 16, lensAt = 85, missAt = 62, qAt = 127,
}) => {
  const plain: [number, number][] = [[590, 0], [970, 8], [1360, 16], [1700, 24]];
  const sx = 800 + (1182 - 800) * ease(ff, dotAt + 40, 26);
  const lens = ease(ff, lensAt, 14);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${ox}px, ${oy}px) scale(${s})`, transformOrigin: '0 0', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 160, top: LY - 4, width: 1600 * ease(ff, 0, 14), height: 8, borderRadius: 4, background: MET }} />
      {TICKS.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 5, top: LY - 32, width: 10, height: 64 * ease(ff, 4 + i * 3, 10), borderRadius: 5, background: MET }} />
      ))}
      {plain.map(([x, d], i) => (
        <div key={i} style={{ position: 'absolute', left: 160 + (x - 160) * ease(ff, dotAt + d, 24) - 16, top: LY - 16, width: 32, height: 32, borderRadius: '50%', background: 'rgba(123,97,255,0.55)', opacity: ease(ff, dotAt + d, 6) }} />
      ))}
      <div style={{ position: 'absolute', left: sx - 16, top: LY - 16, width: 32, height: 32, borderRadius: '50%', background: VIO, opacity: ease(ff, dotAt + 40, 6), boxShadow: '0 0 0 6px rgba(123,97,255,0.25)' }} />
      {ff >= lensAt && (
        <>
          <div style={{ position: 'absolute', left: 1160 - 38, top: LY - 38, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${AMB}`, opacity: lens }} />
          <div style={{ position: 'absolute', left: 1200 - 170, top: 330 - 170, width: 340, height: 340, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${AMB}`, background: '#fff', overflow: 'hidden', opacity: lens, transform: `scale(${0.6 + 0.4 * lens})`, transformOrigin: '50% 100%', boxShadow: '0 10px 30px rgba(30,40,80,0.14)' }}>
            <div style={{ position: 'absolute', left: 0, top: 170 - 4, width: 340, height: 8, background: MET }} />
            <div style={{ position: 'absolute', left: 1156 - 1030 - 6, top: 170 - 60, width: 12, height: 120, borderRadius: 6, background: MET }} />
            <div style={{ position: 'absolute', left: 1244 - 1030 - 24, top: 170 - 24, width: 48, height: 48, borderRadius: '50%', background: VIO, boxShadow: '0 0 0 8px rgba(123,97,255,0.25)' }} />
            {ff >= missAt + 30 && (
              <svg width={340} height={340} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(ff, missAt + 30, 10) }}>
                <path d={`M ${1156 - 1030} 262 v 14 H ${1244 - 1030} v -14`} fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          {tags && (
            <>
              <div style={{ position: 'absolute', left: 1244 - 40, top: 190, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 900, color: VIO, opacity: ease(ff, qAt, 10), transform: `scale(${0.7 + 0.3 * ease(ff, qAt, 12)})` }}>?</div>
              <div style={{ position: 'absolute', left: 1400, top: 300, fontSize: 52, fontWeight: 800, color: VIO, whiteSpace: 'nowrap', opacity: lens }}>Amina's root</div>
            </>
          )}
        </>
      )}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Fig ff={f} dotAt={wf(scene, 0, 'square root')} missAt={wh(scene, 0, 'barely')} lensAt={wh(scene, 0, 'barely') + 20} qAt={wh(scene, 0, 'guess')} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [
    wf(scene, 3, 'two thousand four hundred one'),
    wf(scene, 3, 'two thousand four hundred two'),
    wh(scene, 3, 'ninety-nine'),
    wf(scene, 3, 'two thousand five hundred one'),
    wf(scene, 3, 'two thousand six hundred one'),
  ];
  return (
    <>
      <Fig ff={1000} tags={false} ox={980 * k} oy={30 * k} s={1 - 0.5 * k} />
      <QCard y={400} w={1800} sz={50} m1={wh(scene, 1, 'smallest')} m2={wf(scene, 1, 'not a perfect')} m3={wf(scene, 2, 'less than')} />
      <ChoiceRow x={60} y={640} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const hi = 61; // highlighted centimeter
  const sx = 160 + hi * 16 + 8;
  const stick = wf(scene, 1, 'meter stick');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={340} size={48} />
      <Chip x={60} y={480} start={12} end={L2} color={GRN} soft size={48}>n is not a perfect square</Chip>
      <Chip x={60} y={600} start={wh(scene, 0, 'super')} end={L2} color={VIO} soft size={48}><Tex tex={T`\sqrt{n}`} size={48} color={VIO} /> close to a whole number, not on it</Chip>
      <Win from={0} to={L2}><Fig ff={1000} tags={false} ox={1000} oy={390} s={0.5} /></Win>
      <Win from={L2} to={INF}>
        <Label x={sx} y={450} start={wh(scene, 1, 'hundredth')} size={60}><Tex tex={T`0.01 = \dfrac{1}{100}`} size={60} color={OK} /></Label>
        <div style={{ position: 'absolute', left: 160, top: 600, width: 1600, height: 76, boxSizing: 'border-box', background: '#fff', border: `4px solid ${MET}`, borderRadius: 10, opacity: ease(f, stick, 12) }} />
        {Array.from({ length: 101 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 160 + i * 16 - 1, top: 600, width: 3, height: i % 10 === 0 ? 46 : 26, background: MET, opacity: ease(f, stick + (i % 50) * 0.3, 8) }} />
        ))}
        <div style={{ position: 'absolute', left: 160 + hi * 16, top: 600, width: 16, height: 76, background: AMB, opacity: ease(f, wh(scene, 1, 'hundredth'), 10) }} />
        <Label x={160} y={700} center={false} size={48} color={MUT} start={stick}>1 meter</Label>
        <Label x={sx} y={700} size={48} color={AMB} start={wf(scene, 1, 'single centimeter')}>1 cm</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={160} />
    <ChoiceRow x={60} y={430} size={48} start={0} />
    <Fig ff={1000} tags={false} ox={20} oy={470} s={0.5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: build a window ----------
const RX0 = 1020, RX1 = 1860, RC = 1440, EL = 1150, ER = 1730;
const SolWindow: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const first = wh(scene, 2, 'first');
  const sqE = wf(scene, 2, 'square both edges');
  const crumb = (label: boolean): React.ReactNode => (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>
      <Tex tex={T`+ \dfrac{1}{10000}`} size={48} color={MET} />
      {label && <span style={{ fontSize: 48, fontWeight: 800, color: MET }}>crumb</span>}
    </span>
  );
  return (
    <>
      {/* right: the k-line and the n-line */}
      <HL x0={RX0} x1={RX1} y={230} start={12} />
      <Tick x={RC} y={230} start={wh(scene, 0, 'k')} h={72} color={VIO} />
      <Label x={RC} y={268} start={wh(scene, 0, 'k')} size={72} color={VIO}><Tex tex={vc('k')} size={72} /></Label>
      <Tick x={EL} y={230} start={wf(scene, 1, 'k minus')} h={60} color={OK} />
      <Tick x={ER} y={230} start={wf(scene, 1, 'k plus')} h={60} color={OK} />
      <Band x0={EL} x1={ER} y={230} h={14} start={wh(scene, 1, 'between')} color={OK} opacity={0.6} />
      <Label x={EL} y={285} start={wf(scene, 1, 'k minus')} size={56}><Tex tex={T`k - \dfrac{1}{100}`} size={56} /></Label>
      <Label x={ER} y={285} start={wf(scene, 1, 'k plus')} size={56}><Tex tex={T`k + \dfrac{1}{100}`} size={56} /></Label>
      <Chip x={RC} y={455} center start={sqE} color={VIO} soft size={48}>square both edges</Chip>
      <Arrow x={EL} y0={440} y1={600} start={sqE + 4} />
      <Arrow x={ER} y0={440} y1={600} start={sqE + 4} />
      <HL x0={RX0} x1={RX1} y={640} start={sqE + 8} />
      <Tick x={EL} y={640} start={sqE + 24} h={60} color={OK} />
      <Tick x={ER} y={640} start={sqE + 24} h={60} color={OK} />
      <Tick x={RC} y={640} start={wh(scene, 3, 'squared')} h={72} color={VIO} />
      <Label x={RC} y={678} start={wh(scene, 3, 'squared')} size={56}><Tex tex={T`k^2`} size={56} /></Label>
      <Label x={ER} y={678} start={wh(scene, 4, 'plus', 0)} size={56}><Tex tex={T`k^2 + \dfrac{k}{50}`} size={56} /></Label>
      <Label x={EL} y={678} start={wh(scene, 5, 'minus')} size={56}><Tex tex={T`k^2 - \dfrac{k}{50}`} size={56} /></Label>
      <Band x0={EL} x1={ER} y={640} h={34} start={wh(scene, 5, 'minus')} color={OK} opacity={0.4} />
      {/* left: the words and the algebra */}
      <Chip x={60} y={180} start={wh(scene, 0, 'pick')} end={first} color={VIO} soft size={56}>k = a whole number</Chip>
      <EqSplit x={60} y={300} end={first} parts={[[T`k - \dfrac{1}{100} < \sqrt{n} < k + \dfrac{1}{100}`, wh(scene, 1, 'between')]]} size={56} />
      <EqSplit x={60} y={135} end={L4} parts={[[T`\left(k + \dfrac{1}{100}\right)^2`, first]]} size={56} />
      <EqSplit x={60} y={340} end={L4} parts={[[T`= k^2`, wh(scene, 3, 'k')], [T`+ \dfrac{2k}{100}`, wh(scene, 3, 'plus', 0)], [T`+ \dfrac{1}{10000}`, wh(scene, 3, 'plus', 1)]]} size={56} />
      <EqSplit x={60} y={170} parts={[[T`\dfrac{2k}{100}`, wf(scene, 4, 'two k')], [T`= \dfrac{k}{50}`, wf(scene, 4, 'k over fifty')]]} size={56} />
      <EqSplit x={60} y={340} parts={[[W('top edge:'), wf(scene, 4, 'top edge')], [T`k^2`, wh(scene, 4, 'k', 2)], [T`+ \dfrac{k}{50}`, wh(scene, 4, 'plus', 0)], [crumb(true), wh(scene, 4, 'crumb')]]} size={62} />
      <EqSplit x={60} y={540} parts={[[W('bottom:'), wf(scene, 5, 'bottom edge')], [T`k^2`, wh(scene, 5, 'squared')], [T`- \dfrac{k}{50}`, wh(scene, 5, 'minus')], [crumb(false), wh(scene, 5, 'crumb')]]} size={62} />
          </>
  );
};

// ---------- solution 1: why 50 ----------
const MX0 = 160, MX1 = 1760, MC = 960, MY = 290, SP = 400;
const SolFifty: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const grow = ease(f, wf(scene, 2, 'fifty over fifty'), 24);
  const half = SP * (0.8 + 0.2 * grow);
  const k50 = wh(scene, 2, 'fifty', 1); // "fifty squared"
  const t1 = wf(scene, 0, 'one above');
  const e3 = wh(scene, 3, 'ninety-nine');
  const tickLabel = (x: number, k: string, v: string, startK: number, extra?: React.ReactNode) => (
    <>
      <Label x={x} y={MY + 40} start={t1} end={startK} size={56}><Tex tex={k} size={56} /></Label>
      <Label x={x} y={MY + 40} start={startK} size={56} color={C.ink}>{extra ?? <Tex tex={v} size={56} />}</Label>
    </>
  );
  void tickLabel;
  return (
    <>
      <HL x0={MX0} x1={MX1} y={MY} start={0} />
      <Tick x={MC} y={MY} start={wh(scene, 0, 'squared')} h={72} color={VIO} />
      <Tick x={MC - SP} y={MY} start={t1} h={60} />
      <Tick x={MC + SP} y={MY} start={t1} h={60} />
      {/* window: grows from 0.8 to 1.0 of the tick spacing */}
      {f >= wh(scene, 0, 'window') && (
        <div style={{ position: 'absolute', left: MC - half, top: MY - 20, width: 2 * half, height: 40, borderRadius: 12, background: OK, opacity: 0.35 * ease(f, wh(scene, 0, 'window'), 14) }} />
      )}
      {/* tick labels: k -> 50 */}
      <Label x={MC} y={MY + 40} start={wh(scene, 0, 'squared')} end={wh(scene, 2, 'fifty', 1)} size={56}><Tex tex={T`k^2`} size={56} /></Label>
      <EqSplit x={MC} y={MY + 40} center parts={[[T`50^2`, wh(scene, 2, 'fifty', 1)], [T`= 2500`, wh(scene, 2, 'two')]]} size={56} />
      <Label x={MC - SP} y={MY + 40} start={t1} end={k50} size={56}><Tex tex={T`k^2 - 1`} size={56} /></Label>
      <Label x={MC - SP} y={MY + 40} start={k50} end={e3} size={56}><Tex tex={T`50^2 - 1`} size={56} /></Label>
      <Label x={MC - SP} y={MY + 40} start={e3} size={56} color={C.ink}><Tex tex={T`2499`} size={56} /></Label>
      <Label x={MC + SP} y={MY + 40} start={t1} end={k50} size={56}><Tex tex={T`k^2 + 1`} size={56} /></Label>
      <Label x={MC + SP} y={MY + 40} start={k50} size={56}><Tex tex={T`50^2 + 1`} size={56} /></Label>
      {/* L2: k < 50 */}
      <EqSplit x={160} y={450} end={L2} parts={[[T`k < 50`, wf(scene, 1, 'k is less')], [T`\Rightarrow \dfrac{k}{50} < 1`, wf(scene, 1, 'k over fifty')]]} size={60} />
      <Label x={MC} y={600} end={L2} start={wh(scene, 1, 'narrow')} size={52} color={RED}>too narrow to reach them</Label>
      {/* L3: k = 50 */}
      <Chip x={160} y={450} start={wf(scene, 2, 'k equals fifty')} end={L3} color={VIO} soft size={56}>k = 50</Chip>
      <EqSplit x={160} y={590} end={L3} parts={[[T`\dfrac{50}{50}`, wf(scene, 2, 'fifty over fifty')], [T`= 1`, wh(scene, 2, 'exactly')]]} size={60} />
      {/* zoom on the edges */}
      <Ring x={MC - SP} y={MY} r={44} start={L3 + 4} end={L4} color={AMB} />
      <Ring x={MC + SP} y={MY} r={44} start={L4 + 4} end={L5} color={AMB} />
      <Win from={L3} to={L6}>
        <Card x={80} y={450} w={860} h={370} start={L3} color={MET} />
        <HL x0={120} x1={900} y={640} start={L3 + 4} h={6} />
        <Band x0={400} x1={900} y={640} h={30} start={L3 + 8} color={OK} opacity={0.4} />
        <Tick x={400} y={640} start={L3 + 8} h={110} w={10} color={OK} />
        <Tick x={300} y={640} start={wh(scene, 3, 'ninety-nine', 1)} h={80} w={10} color={RED} />
        <Label x={400} y={450} start={wh(scene, 3, 'plus')} center={false} size={56}><Tex tex={T`2499 + \dfrac{1}{10000}`} size={56} /></Label>
        <Label x={300} y={690} start={wh(scene, 3, 'ninety-nine', 1)} size={56} color={RED}><Tex tex={rc('2499')} size={56} /></Label>
        <Chip x={640} y={705} center start={wh(scene, 3, 'outside')} color={RED} size={48}>outside</Chip>
      </Win>
      <Win from={L4} to={L6}>
        <Card x={980} y={450} w={860} h={370} start={L4} color={MET} />
        <HL x0={1020} x1={1800} y={640} start={L4 + 4} h={6} />
        <Band x0={1020} x1={1500} y={640} h={30} start={L4 + 8} color={OK} opacity={0.4} />
        <Tick x={1500} y={640} start={L4 + 8} h={110} w={10} color={OK} />
        <Tick x={1380} y={640} start={wh(scene, 4, 'one', 1)} h={80} w={10} color={OK} />
        <Label x={1200} y={450} start={wh(scene, 4, 'fifty')} size={56} center={false}><Tex tex={T`50^2 + 1 + \dfrac{1}{10000}`} size={56} /></Label>
        <Label x={1380} y={690} start={wh(scene, 4, 'one', 1)} size={56} color={OK}><Tex tex={T`50^2 + 1`} size={56} /></Label>
        <Chip x={1110} y={705} center start={wh(scene, 4, 'inside')} color={OK} size={48}>inside</Chip>
      </Win>
      {/* L7: the answer */}
      <BigAns cx={960} cy={560} value="2501" start={end} />
      <ChoiceRow x={400} y={760} size={48} start={end} greenAt={end} />
      <Confetti x={960} y={500} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: gap times sum ----------
const Sol2Product: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  return (
    <>
      {/* bars (right) */}
      <Label x={1320} y={190} center={false} start={wh(scene, 1, 'gap')} size={52} color={AMB}>gap</Label>
      <Band x0={1320} x1={1440} y={300} h={64} start={wh(scene, 1, 'gap')} color={AMB} opacity={0.95} />
      <Label x={1320} y={350} center={false} start={wh(scene, 1, 'multiply')} size={52} color={OK}>sum</Label>
      <Band x0={1320} x1={1840} y={460} h={64} start={wh(scene, 1, 'multiply')} color={OK} opacity={0.9} />
      <EqSplit x={1320} y={540} parts={[[T`\text{gap} \times \text{sum} = 1`, wh(scene, 2, 'just')]]} size={52} />
      {/* L1-L3 */}
      <Win from={0} to={L4}>
        <Label x={60} y={185} center={false} start={wf(scene, 0, 'one above')} size={52}>one above a perfect square</Label>
        <Chip x={60} y={275} start={wf(scene, 0, 'two thousand four hundred two')} color={VIO} size={72}>2402</Chip>
        <EqSplit x={60} y={410} parts={[[T`\text{gap} =`, wh(scene, 1, 'gap')], [T`\sqrt{2402}`, wh(scene, 1, 'root', 0)], [T`- 49`, wh(scene, 1, 'forty-nine', 0)]]} size={60} />
        <EqSplit x={60} y={510} parts={[[T`\times (`, wh(scene, 1, 'multiply')], [T`\sqrt{2402}`, wh(scene, 1, 'root', 1)], [T`+ 49 )`, wh(scene, 1, 'plus')]]} size={60} />
        <EqSplit x={60} y={615} parts={[[T`(\sqrt{2402} - 49)`, wh(scene, 2, 'difference')], [T`(\sqrt{2402} + 49)`, wh(scene, 2, 'sum')], [T`= 2402 - 49^2`, wh(scene, 2, 'two')]]} size={56} />
        <EqSplit x={60} y={715} parts={[[T`2402 - 49^2`, wh(scene, 2, 'minus')], [T`= 1`, wh(scene, 2, 'one')]]} size={56} lastColor={OK} />
        <Label x={1285} y={640} center={false} start={wf(scene, 2, 'difference times sum')} size={48} color={MUT}><Tex tex={T`(a-b)(a+b) = a^2 - b^2`} size={48} color={MUT} /></Label>
      </Win>
      {/* L4 */}
      <Win from={L4} to={INF}>
        <EqSplit x={60} y={190} parts={[[T`\text{gap} =`, wh(scene, 3, 'gap', 0)], [T`\dfrac{1}{\text{sum}}`, wh(scene, 3, 'one', 0)]]} size={60} />
        <EqSplit x={60} y={345} parts={[[T`\text{sum} \approx`, wh(scene, 3, 'sum', 1)], [T`98`, wh(scene, 3, 'ninety-eight', 0)]]} size={60} />
        <EqSplit x={60} y={450} parts={[[T`\text{gap} \approx`, wh(scene, 3, 'gap', 1)], [T`\dfrac{1}{98}`, wh(scene, 3, 'over', 1)]]} size={60} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={60} y={620} parts={[[T`\dfrac{1}{98}`, wh(scene, 4, 'one', 0)], [T`>`, wh(scene, 4, 'bigger')], [T`\dfrac{1}{100}`, wh(scene, 4, 'one', 2)]]} size={60} />
        <Chip x={860} y={640} start={wh(scene, 4, 'too')} color={RED} size={60}>Too far!</Chip>
      </Win>
    </>
  );
};

const Sol2Sides: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={60} y={180} parts={[[T`\text{sum}`, wh(scene, 0, 'sum')], [T`> 100`, wh(scene, 0, 'top')]]} size={64} />
    <Chip x={720} y={190} start={wh(scene, 0, 'near')} color={VIO} size={56}>whole number near 50</Chip>
    <EqSplit x={60} y={320} parts={[[T`50 +`, wh(scene, 1, 'fifty', 1)], [T`\sqrt{2499}`, wh(scene, 1, 'root')], [T`< 100`, wh(scene, 1, 'under')]]} size={64} />
    <Label x={60} y={415} center={false} start={wh(scene, 1, 'one')} size={56} color={MUT}><Tex tex={T`2499 = 50^2 - 1`} size={56} color={MUT} /></Label>
    <Chip x={1000} y={330} start={wh(scene, 1, 'miss')} color={RED} size={60}>Miss!</Chip>
    <EqSplit x={60} y={500} parts={[[T`50 +`, wh(scene, 2, 'fifty', 1)], [T`\sqrt{2501}`, wh(scene, 2, 'root')], [T`> 100`, wh(scene, 2, 'tops')]]} size={64} />
    <Label x={60} y={595} center={false} start={wh(scene, 2, 'one')} size={56} color={MUT}><Tex tex={T`2501 = 50^2 + 1`} size={56} color={MUT} /></Label>
    <Chip x={1000} y={510} start={wh(scene, 2, 'hit')} color={OK} size={60}>Hit!</Chip>
    <Chip x={60} y={710} start={wf(scene, 3, 'next to a perfect square')} color={VIO} soft size={52}>Next to a perfect square: gap × sum = 1</Chip>
  </>
);

// ---------- traps ----------
const CardTitle: React.FC<{ x: number; y: number; start: number; letter: string; value: string; end?: number }> = ({ x, y, start, letter, value, end }) => (
  <Chip x={x} y={y} start={start} end={end} color={RED} soft size={60}>{letter} {value}</Chip>
);
const TrapsSquares: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={190} w={820} h={560} start={0} />
    <Card x={1000} y={190} w={820} h={560} start={wh(scene, 1, 'e') - 4} />
    <CardTitle x={140} y={230} start={wh(scene, 0, 'a')} letter="A" value="2401" />
    <EqSplit x={140} y={370} parts={[[T`2401 =`, wh(scene, 0, 'is')], [T`49^2`, wh(scene, 0, 'forty-nine', 0)]]} size={60} />
    <EqSplit x={140} y={480} parts={[[T`\sqrt{2401} =`, wh(scene, 0, 'root')], [T`49`, wh(scene, 0, 'forty-nine', 1)]]} size={60} />
    <Strike x={130} y={277} w={290} start={wf(scene, 1, 'both are')} />
    <Stamp x={140} y={620} start={wf(scene, 1, 'perfect squares')}>perfect square</Stamp>
    <CardTitle x={1040} y={230} start={wh(scene, 1, 'e')} letter="E" value="2601" />
    <EqSplit x={1040} y={370} parts={[[T`2601 =`, wh(scene, 1, 'is')], [T`51^2`, wh(scene, 1, 'fifty-one')]]} size={60} />
    <Strike x={1030} y={277} w={290} start={wf(scene, 1, 'both are')} />
    <Stamp x={1040} y={620} start={wf(scene, 1, 'perfect squares')}>perfect square</Stamp>
  </>
);
const TrapsNear: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={170} w={870} h={660} start={0} />
    <Card x={990} y={170} w={870} h={660} start={wh(scene, 2, 'c') - 4} />
    {/* B */}
    <CardTitle x={100} y={205} start={wh(scene, 0, 'b')} letter="B" value="2402" />
    <EqSplit x={100} y={305} parts={[[T`2402 =`, wh(scene, 0, 'two')], [T`49^2 + 1`, wh(scene, 0, 'forty-nine')]]} size={60} />
    <EqSplit x={100} y={420} parts={[[T`\text{gap} \approx`, wh(scene, 1, 'misses')], [T`\dfrac{1}{98}`, wh(scene, 1, 'ninety-eight')]]} size={60} />
    <EqSplit x={100} y={590} parts={[[T`\dfrac{1}{98}`, wh(scene, 1, 'hair')], [T`>`, wh(scene, 1, 'more')], [T`\dfrac{1}{100}`, wh(scene, 1, 'one', 2)]]} size={60} />
    <Label x={100} y={755} center={false} start={wh(scene, 1, 'hair')} size={52} color={RED}>a hair more</Label>
    <Strike x={90} y={254} w={290} start={wh(scene, 1, 'hair')} />
    {/* C */}
    <CardTitle x={1030} y={205} start={wh(scene, 2, 'c')} letter="C" value="2499" />
    <Label x={1500} y={213} center={false} start={wh(scene, 2, 'sneaky')} size={52} color={AMB}>sneaky</Label>
    <EqSplit x={1030} y={305} parts={[[T`2499 =`, wh(scene, 2, 'ninety-nine')], [T`50^2 - 1`, wh(scene, 2, 'fifty')]]} size={60} />
    <EqSplit x={1030} y={410} parts={[[T`\text{sum}`, wh(scene, 3, 'sum')], [T`< 100`, wh(scene, 3, 'under')]]} size={60} />
    <EqSplit x={1030} y={510} parts={[[T`\text{gap} >`, wh(scene, 3, 'gap')], [T`\dfrac{1}{100}`, wh(scene, 3, 'one', 1)]]} size={60} />
    <EqSplit x={1030} y={655} parts={[[W('misses by about'), wh(scene, 4, 'misses')], [T`\dfrac{1}{1\,000\,000}`, wh(scene, 4, 'millionth')]]} size={62} />
    <Strike x={1020} y={254} w={290} start={wh(scene, 4, 'only')} />
  </>
);

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EqSplit x={420} y={200} parts={[[W('cutoff'), wh(scene, 0, 'cutoff')], [T`\dfrac{1}{20}`, wh(scene, 0, 'twentieth')], [W('instead of'), wh(scene, 0, 'instead')], [rc(T`\cancel{\dfrac{1}{100}}`), wh(scene, 0, 'hundredth')]]} size={84} />
    <VCard x={60} y={520} w={1800} sz={52} start={at(scene, 1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={270} w={1240} sz={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  return (
    <>
      <EqSplit x={60} y={180} parts={[[T`\text{sum}`, wh(scene, 0, 'sum')], [T`> 20`, wh(scene, 0, 'top')]]} size={64} />
      <Chip x={500} y={190} start={wh(scene, 0, 'ten')} color={VIO} size={56}>look near 10</Chip>
      <EqSplit x={60} y={320} parts={[[T`10 +`, wh(scene, 1, 'ten', 1)], [T`\sqrt{99}`, wh(scene, 1, 'ninety-nine')], [T`< 20`, wh(scene, 1, 'under')]]} size={64} />
      <Label x={60} y={415} center={false} start={wh(scene, 1, 'one')} size={56} color={MUT}><Tex tex={T`99 = 10^2 - 1`} size={56} color={MUT} /></Label>
      <Chip x={800} y={330} start={wh(scene, 1, 'miss')} color={RED} size={60}>Miss!</Chip>
      <EqSplit x={60} y={500} parts={[[T`10 +`, wh(scene, 2, 'ten', 1)], [T`\sqrt{101}`, wh(scene, 2, 'hundred')], [T`> 20`, wh(scene, 2, 'over')]]} size={64} />
      <Label x={60} y={595} center={false} start={wh(scene, 2, 'one')} size={56} color={MUT}><Tex tex={T`101 = 10^2 + 1`} size={56} color={MUT} /></Label>
      <Chip x={800} y={510} start={wh(scene, 2, 'hit')} color={OK} size={60}>Hit!</Chip>
      <BigAns cx={1450} cy={640} value="101" start={end} w={480} />
      <Confetti x={1450} y={560} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <EqSplit x={960} y={230} center end={L3 + 400} parts={[[T`\text{gap} =`, wh(scene, 0, 'gap')], [T`\dfrac{1}{\text{root} + \text{whole number}}`, wh(scene, 0, 'one')]]} size={72} />
      <Label x={960} y={470} start={wf(scene, 1, 'just above')} end={L3 + 400} size={64} weight={900}>just above a perfect square</Label>
      <Chip x={960} y={590} center start={wh(scene, 1, 'bigger')} end={L3 + 400} color={GRN} size={62}>bigger sum → closer</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy root hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-window': SolWindow,
  'sol1-fifty': SolFifty,
  'sol2-product': Sol2Product,
  'sol2-sides': Sol2Sides,
  'traps-squares': TrapsSquares,
  'traps-near': TrapsNear,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the magnified dot a hair off a whole-number tick. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Off by', <span key="u" style={{ color: RED }}>a Hair?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 90, top: 0, width: 400, height: 400, boxSizing: 'border-box', borderRadius: '50%', border: `10px solid ${AMB}`, background: '#fff', overflow: 'hidden', boxShadow: '0 10px 30px rgba(30,40,80,0.14)' }}>
        <div style={{ position: 'absolute', left: 0, top: 196, width: 400, height: 10, background: MET }} />
        <div style={{ position: 'absolute', left: 110, top: 100, width: 16, height: 200, borderRadius: 8, background: MET }} />
        <div style={{ position: 'absolute', left: 242, top: 177, width: 48, height: 48, borderRadius: '50%', background: VIO, boxShadow: '0 0 0 8px rgba(123,97,255,0.25)' }} />
      </div>
      <div style={{ position: 'absolute', left: 505, top: -6, fontSize: 96, fontWeight: 900, color: VIO }}><Tex tex={T`\sqrt{n}`} size={96} color={VIO} /></div>
      <div style={{ position: 'absolute', left: 0, top: 500, width: 660, height: 10, borderRadius: 5, background: MET }} />
      {[40, 230, 420, 610].map((x) => <div key={x} style={{ position: 'absolute', left: x - 6, top: 470, width: 12, height: 70, borderRadius: 6, background: MET }} />)}
      <div style={{ position: 'absolute', left: 230 - 36, top: 505 - 36, width: 72, height: 72, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${AMB}` }} />
      <div style={{ position: 'absolute', left: 238, top: 491, width: 28, height: 28, borderRadius: '50%', background: VIO }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
