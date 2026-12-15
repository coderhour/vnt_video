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

export const SLUG = '2026-12-15-four-dots-hold-center';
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
const MET = '#8d9ab3';
const GREY = '#9aa3ad';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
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
const W = (t: string) => <span>{t}</span>;

// ---------- layout blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Ticks: React.FC<{ starts: number[] }> = ({ starts }) => (
  <>
    {starts.map((s, i) => (
      <Sequence key={i} from={s} durationInFrames={10} layout="none">
        <Audio src={TICK} volume={0.12} />
      </Sequence>
    ))}
  </>
);

const Ans: React.FC<{ at: number; tex: string; size: number }> = ({ at: t, tex, size }) => {
  const f = useCurrentFrame();
  if (f < t) return <Blank />;
  return <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.1, pop(f, t))})` }}><Tex tex={tex} size={size} color={OK} /></span>;
};
const Blank: React.FC = () => <span style={{ display: 'inline-block', width: 130, height: 8, borderRadius: 4, background: MET, alignSelf: 'flex-end', marginBottom: 14 }} />;

/** num/den fraction row whose numbers appear as spoken, then optional trailing parts. */
const Frac: React.FC<{ x: number; y: number; num: [string, number][]; den: [string, number]; bar: number; after?: Part[]; size?: number; end?: number }> = ({ x, y, num, den, bar, after = [], size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < num[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 14 }}>
          {num.map(([t, s], i) => (
            <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}><Tex tex={t} size={size} /></span>
          ))}
        </div>
        <div style={{ height: 6, borderRadius: 3, background: C.ink, width: '100%', margin: '6px 0', opacity: ease(f, bar, 8) }} />
        <span style={{ opacity: ease(f, den[1], 8), transform: `translateY(${(1 - ease(f, den[1], 10)) * 12}px)` }}><Tex tex={den[0]} size={size} /></span>
      </div>
      {after.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), fontSize: size }}>{typeof t === 'string' ? <Tex tex={t} size={size} /> : t}</span>
      ))}
    </div>
  );
};

// ---------- the 12-dot circle ----------
type G = { cx: number; cy: number; R: number; s: number };
const GA: G = { cx: 620, cy: 470, R: 300, s: 1 }; // big, left
const GQ: G = { cx: 480, cy: 520, R: 240, s: 0.8 }; // beside the question card
const EXA = [1, 4, 6, 10]; // gaps 3, 2, 4, 3
const EXB = [1, 3, 5, 7]; // gaps 2, 2, 2, 6: the side 7 -> 1 is a diameter
const TRI = [1, 4, 8];
const pos = (g: G, k: number, dr = 0): [number, number] => {
  const a = ((k - 1) * Math.PI) / 6;
  return [g.cx + (g.R + dr) * Math.sin(a), g.cy - (g.R + dr) * Math.cos(a)];
};
const dotR = (g: G) => Math.max(7, 14 * g.s);
const chR = (g: G) => Math.max(10, 20 * g.s);

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>{children}</svg>
);

type FigProps = {
  g: G; chosen?: number[]; at?: number; stagger?: number; quadAt?: number; quadColor?: string; glow?: number; dimCenter?: boolean; opacity?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ g, chosen = [], at: t0 = 0, stagger = 0, quadAt, quadColor = GRN, glow, dimCenter = false, opacity = 1, children }) => {
  const f = useCurrentFrame();
  const sorted = [...chosen].sort((a, b) => a - b);
  const cs = sorted.map((k) => pos(g, k));
  return (
    <Svg opacity={opacity}>
      <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke="#d3d8e2" strokeWidth={4} />
      {quadAt !== undefined && sorted.length >= 3 && (
        <polygon points={cs.map((p) => p.join(',')).join(' ')} fill={quadColor} fillOpacity={0.2 * ease(f, quadAt, 12)} stroke={quadColor} strokeOpacity={ease(f, quadAt, 12)} strokeWidth={5} strokeLinejoin="round" />
      )}
      {Array.from({ length: 12 }, (_, i) => i + 1).map((k) => {
        const [x, y] = pos(g, k);
        const ci = sorted.indexOf(k);
        const st = t0 + (ci >= 0 ? ci * stagger : 0);
        if (ci >= 0 && f >= st) {
          const p = Math.min(1.15, pop(f, st));
          return <circle key={k} cx={x} cy={y} r={chR(g) * p} fill={GRN} stroke="#fff" strokeWidth={4} />;
        }
        return <circle key={k} cx={x} cy={y} r={dotR(g)} fill={GREY} />;
      })}
      {glow !== undefined && f >= glow && (
        <circle cx={g.cx} cy={g.cy} r={Math.max(12, 10 * g.s) + 10 + 6 * Math.sin(f / 5)} fill="none" stroke={VIO} strokeWidth={5} strokeOpacity={0.55 * ease(f, glow, 10)} />
      )}
      <circle cx={g.cx} cy={g.cy} r={Math.max(12, 10 * g.s) * (dimCenter ? 0.8 : 1)} fill={VIO} opacity={dimCenter ? 0.3 : 1} />
      {children}
    </Svg>
  );
};

const Chord: React.FC<{ g: G; a: number; b: number; color: string; start: number; end?: number; w?: number; dash?: boolean }> = ({ g, a, b, color, start, end = INF, w = 9, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pos(g, a);
  const [x2, y2] = pos(g, b);
  const p = ease(f, start, 12);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 18' : undefined} opacity={1 - ease(f, end - 7, 7)} />;
};
const ArcS: React.FC<{ g: G; a: number; b: number; color: string; start: number; end?: number; w?: number }> = ({ g, a, b, color, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const span = (((b - a) % 12) + 12) % 12;
  const [x1, y1] = pos(g, a);
  const [x2, y2] = pos(g, a + span * ease(f, start, 14));
  const large = span * ease(f, start, 14) > 6 ? 1 : 0;
  return <path d={`M ${x1} ${y1} A ${g.R} ${g.R} 0 ${large} 1 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />;
};
const SText: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={Math.max(48, size)} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="middle" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>{children}</text>;
};
/** A number beside the arc a -> b (outside the circle). */
const ArcLabel: React.FC<{ g: G; a: number; b: number; color: string; start: number; end?: number; children: React.ReactNode }> = ({ g, a, b, color, start, end, children }) => {
  const span = (((b - a) % 12) + 12) % 12;
  const [x, y] = pos(g, a + span / 2, 58 * Math.max(0.9, g.s));
  return <SText x={x} y={y} start={start} end={end} color={color} size={56}>{children}</SText>;
};
const PtLabel: React.FC<{ g: G; k: number; start: number; end?: number; color?: string; dr?: number; children: React.ReactNode }> = ({ g, k, start, end, color = C.ink, dr = 52, children }) => {
  const [x, y] = pos(g, k, dr * Math.max(0.9, g.s));
  return <SText x={x} y={y} start={start} end={end} color={color}>{children}</SText>;
};
const Ring: React.FC<{ g: G; k: number; start: number; dur?: number; color?: string }> = ({ g, k, start, dur = 22, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const p = (f - start) / dur;
  const [x, y] = pos(g, k);
  return <circle cx={x} cy={y} r={chR(g) + 6 + 26 * p} fill="none" stroke={color} strokeWidth={7} opacity={1 - p} />;
};
const Cross: React.FC<{ g: G; k: number; start: number; end?: number }> = ({ g, k, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pos(g, k, 42 * Math.max(0.9, g.s));
  const d = 11;
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} stroke="#6b7280" strokeWidth={7} strokeLinecap="round">
      <line x1={x - d} y1={y - d} x2={x + d} y2={y + d} />
      <line x1={x - d} y1={y + d} x2={x + d} y2={y - d} />
    </g>
  );
};
const Walker: React.FC<{ g: G; start: number; step: number; n: number }> = ({ g, start, step, n }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = 1 + Math.max(0, Math.min(n, Math.floor((f - start) / step)));
  const [x, y] = pos(g, k, -44);
  const th = ((k - 1) * 30);
  return (
    <g transform={`translate(${x} ${y}) rotate(${th})`}>
      <polygon points="-17,-17 22,0 -17,17" fill={OK} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['31', '81', '93', '99', '105'];
const QTXT = (m1: number, m2: number, m3: number) => {
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      {mk(m1, 'Twelve points are equally spaced on a circle.')} Four of them are chosen so that {mk(m2, 'no two chosen points are next to each other')}. For how many such choices is the center of the circle {mk(m3, 'strictly inside')} the quadrilateral with these four corners?
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {QTXT(m1, m2, m3)}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Rule card (top right): every gap 2, 3, 4, 5 and the four gaps add to 12. `t` = frames for [head, 2, 3, 4, 5, line2, 12]. */
const RuleCard: React.FC<{ t?: number[]; six?: number; end?: number }> = ({ t, six = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const q = t ?? [-100, -100, -100, -100, -100, -100, -100];
  const sp = (i: number, s: React.ReactNode) => <span style={{ opacity: ease(f, q[i], 8) }}>{s}</span>;
  const first = t ? t[0] : 0;
  return (
    <div style={{ position: 'absolute', left: 1000, top: 125, width: 880, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 26, padding: '10px 30px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: ease(f, first, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div>{sp(0, 'every gap: ')}{sp(1, '2')}{sp(2, ', 3')}{sp(3, ', 4')}{sp(4, ', 5')}{f >= six && <span style={{ color: AMB, opacity: ease(f, six, 8) }}>, 6</span>}</div>
      <div>{sp(5, 'the four gaps add to ')}{sp(6, '12')}</div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const nb = wf(scene, 0, 'neighbors');
  return (
    <>
      <Fig g={GA} chosen={EXA} quadAt={0} glow={wf(scene, 0, 'surround')}>
        {[12, 2, 3, 5, 7, 9, 11].map((k) => <Cross key={k} g={GA} k={k} start={nb} />)}
      </Fig>
      <Chip x={1000} y={430} start={wf(scene, 0, 'your count')} color={VIO} size={72}>Your count?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const four = wf(scene, 2, 'four');
  const pulses = [wf(scene, 4, 'thirty-one'), wf(scene, 4, 'eighty-one'), wf(scene, 4, 'ninety-three'), wf(scene, 4, 'ninety-nine'), wf(scene, 4, 'one hundred five')];
  return (
    <>
      <Fig g={GQ} chosen={EXA} at={four} stagger={8} quadAt={wf(scene, 3, 'quadrilateral')} />
      <QCard x={860} y={150} w={1020} m1={wf(scene, 1, 'twelve')} m2={wf(scene, 2, 'no two')} m3={wf(scene, 3, 'strictly')} />
      <ChoiceRow x={860} y={670} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tB = wf(scene, 1, "can't");
  const tA = wf(scene, 1, 'truly');
  const inB = f >= tB && f < tA;
  const lab = wf(scene, 0, 'twelve');
  const nbr = wf(scene, 0, 'next');
  return (
    <>
      <Fig g={GQ} chosen={inB ? EXB : EXA} at={f >= tA ? tA : inB ? tB : 0} quadAt={0}>
        {f < L2 && (
          <>
            <PtLabel g={GQ} k={12} start={lab}>12</PtLabel>
            <PtLabel g={GQ} k={1} start={wf(scene, 0, 'one')}>1</PtLabel>
            <ArcS g={GQ} a={12} b={1} color={RED} start={nbr - 10} end={L2} w={16} />
          </>
        )}
        {inB && <Chord g={GQ} a={7} b={1} color={RED} start={tB} end={tA} w={12} />}
      </Fig>
      <QCard x={860} y={150} w={1020} />
      <ChoiceRow x={860} y={670} />
      <Label x={880} y={780} start={nbr} end={L2} color={RED}>neighbors too</Label>
      <Label x={880} y={780} start={tB + 4} end={tA} color={RED}>on a side: doesn&apos;t count</Label>
      <Label x={880} y={780} start={tA} color={OK}>inside ✓</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1260} />
    <ChoiceRow x={60} y={590} />
    <Fig g={{ cx: 1600, cy: 215, R: 100, s: 0.37 }} chosen={EXA} quadAt={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={585} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const ARCCOL = [GRN, VIO, AMB, BLU];
const Gaps: SceneComponent = ({ scene }) => {
  const w1 = wf(scene, 0, 'walk');
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const nums = sq(scene, 1, 'three two four three', 'are');
  const arcs: [number, number][] = [[1, 4], [4, 6], [6, 10], [10, 1]];
  const vals = ['3', '2', '4', '3'];
  return (
    <>
      <Fig g={GA} chosen={EXA} at={0} quadAt={L2 - 4}>
        <Walker g={GA} start={w1} step={9} n={12} />
        {arcs.map(([a, b], i) => (
          <g key={i}>
            <ArcS g={GA} a={a} b={b} color={ARCCOL[i]} start={nums[i] - 8} />
            <ArcLabel g={GA} a={a} b={b} color={ARCCOL[i]} start={nums[i]}>{vals[i]}</ArcLabel>
          </g>
        ))}
      </Fig>
      <Ticks starts={Array.from({ length: 12 }, (_, i) => w1 + 9 * (i + 1))} />
      <EqSplit x={1020} y={330} size={84} parts={[[T`3`, nums[0]], [T`+ 2`, nums[1]], [T`+ 4`, nums[2]], [T`+ 3`, nums[3]], [T`= 12`, wf(scene, 2, 'twelve')]]} lastColor={GRN} />
      <Chip x={1020} y={520} start={wf(scene, 2, 'at least')} color={VIO} soft size={60}>each gap ≥ 2</Chip>
      <Label x={1020} y={640} start={wf(scene, 2, 'full')} size={48} color={C.muted}>one full lap</Label>
    </>
  );
};

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L2 = L(1), L3 = L(2), L4 = L(3), L5 = L(4);
  const inB = f >= L3 && f < L5;
  const ruleT = [wf(scene, 4, 'every'), wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'five'), wf(scene, 4, 'four', 0, 0, 1), wf(scene, 4, 'twelve')];
  return (
    <>
      <Fig g={GA} chosen={inB ? EXB : EXA} at={f >= L5 ? L5 : inB ? L3 : 0} quadAt={0}>
        {/* L1: one side <-> one gap */}
        {f < L2 && (
          <>
            <Chord g={GA} a={4} b={6} color={AMB} start={wf(scene, 0, 'side')} end={L2} w={14} />
            <ArcS g={GA} a={4} b={6} color={AMB} start={wf(scene, 0, 'arc')} end={L2} w={18} />
          </>
        )}
        {/* L2: half the circle, a shorter gap keeps the center inside */}
        {f >= L2 && f < L3 && (
          <>
            <Chord g={GA} a={1} b={7} color={VIO} start={L2 + 2} end={L3} w={7} dash />
            <Chord g={GA} a={1} b={4} color={OK} start={wf(scene, 1, 'shorter')} end={L3} w={14} />
            <SText x={620 + 66} y={470 - 56} start={wf(scene, 1, 'shorter')} end={L3} color={OK} size={64}>✓</SText>
          </>
        )}
        {/* L3 / L4: example B */}
        {inB && <Chord g={GA} a={7} b={1} color={RED} start={wf(scene, 2, 'makes')} end={L5} w={14} />}
        {f >= L4 && f < L5 && (
          <>
            {([[1, 3], [3, 5], [5, 7]] as [number, number][]).map(([a, b], i) => (
              <ArcLabel key={i} g={GA} a={a} b={b} color={GRN} start={wf(scene, 3, 'at least')} end={L5}>2</ArcLabel>
            ))}
          </>
        )}
      </Fig>
      <Label x={1020} y={330} start={wf(scene, 0, 'one', 0, 0)} end={L2} color={AMB} w={860}>one side = one gap</Label>
      <Label x={1020} y={330} start={wf(scene, 1, 'six')} end={L3} color={VIO} w={860}>half the circle: 6 steps</Label>
      <Label x={1020} y={440} start={wf(scene, 1, 'shorter')} end={L3} color={OK} w={860}>center stays inside</Label>
      <EqSplit x={1020} y={330} size={72} parts={[[W('gap 6'), wf(scene, 2, 'six')], [W('= diameter'), wf(scene, 2, 'diameter')]]} end={L4} />
      <Label x={1020} y={440} start={wf(scene, 2, 'not')} end={L4} color={RED}>center on it: not allowed!</Label>
      <EqSplit x={1020} y={330} size={72} parts={[[T`2 + 2 + 2 =`, wf(scene, 3, 'at least')], [T`6`, wf(scene, 3, 'six', 0, 0, 1)]]} end={L5} />
      <EqSplit x={1020} y={450} size={72} parts={[[T`12 - 6 =`, wf(scene, 3, 'so')], [T`6`, wf(scene, 3, 'no')]]} end={L5} />
      <Label x={1020} y={570} start={wf(scene, 3, 'no')} end={L5} color={C.muted}>largest possible gap</Label>
      <RuleCard t={ruleT} />
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  return (
    <>
      <RuleCard />
      {/* L1 */}
      <EqSplit x={100} y={330} size={76} parts={[[T`5`, wf(scene, 0, 'five')], [T`+ 5`, wf(scene, 0, 'five', 0, 0, 1)], [T`+ 2`, wf(scene, 0, 'two', 0, 0, 1)], [T`+ 2`, wf(scene, 0, 'two', 0, 0, 2)], [rc('= 14'), wf(scene, 0, 'fourteen')]]} />
      <Label x={100} y={430} start={wf(scene, 0, 'too')} color={RED}>14 &gt; 12, too many</Label>
      {/* L2 */}
      <EqSplit x={100} y={560} size={72} parts={[[T`5`, wf(scene, 1, 'five')], [T`+ 3`, wf(scene, 1, 'three')], [T`+ 2`, wf(scene, 1, 'two')], [T`+ 2`, wf(scene, 1, 'two', 0, 0, 1)], [T`= 12`, wf(scene, 1, "that's")]]} lastColor={GRN} />
      <Label x={100} y={660} start={wf(scene, 1, 'seven')} color={C.muted}>the rest add to 7</Label>
      <Chip x={1100} y={330} start={wf(scene, 1, 'five', 0, 0, 1)} color={GRN} soft size={60}>5, 3, 2, 2</Chip>
      {/* L3 */}
      <Label x={100} y={760} start={wf(scene, 2, 'fours')} color={C.muted}>no 5: try 4s</Label>
      <Chip x={1100} y={440} start={wf(scene, 2, 'two', 0, 0, 1)} color={VIO} soft size={60}>4, 4, 2, 2</Chip>
      <Chip x={1100} y={550} start={wf(scene, 2, 'two', 0, 0, 2)} color={AMB} soft size={60}>4, 3, 3, 2</Chip>
      <Chip x={1100} y={660} start={wf(scene, 2, 'threes')} color={BLU} soft size={60}>3, 3, 3, 3</Chip>
    </>
  );
};

const PATS: [string, string][] = [['4, 4, 2, 2', '6'], ['4, 3, 3, 2', '12'], ['3, 3, 3, 3', '1']];
const PERMS = ['5322', '5232', '5223', '3522', '3252', '3225', '2532', '2352', '2325', '2253', '2235', '2523'];
const SIX = ['4422', '4242', '4224', '2442', '2424', '2244'];
const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'five');
  const chipT = [wf(scene, 1, 'four'), wf(scene, 1, 'four', 0, 0, 2), wf(scene, 1, 'all')];
  const valT = [wf(scene, 1, 'six'), wf(scene, 1, 'twelve'), wf(scene, 1, 'one', 0, 0, 0)];
  const c3 = sq(scene, 2, 'twelve six twelve one');
  return (
    <>
      <RuleCard />
      <Chip x={100} y={190} start={t0} color={GRN} soft size={60}>5, 3, 2, 2</Chip>
      {PERMS.map((p, i) => {
        const s = t0 + 6 * i;
        if (f < s) return null;
        const col = i % 3, row = Math.floor(i / 3);
        return (
          <div key={p} style={{ position: 'absolute', left: 100 + col * 170, top: 300 + row * 100, width: 150, height: 80, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${GRN}`, fontSize: 52, fontWeight: 900, letterSpacing: 4, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) }}>
            {p}
          </div>
        );
      })}
      <Label x={100} y={720} start={wf(scene, 0, 'twelve')} color={GRN}>12 orders</Label>
      {PATS.map(([p, v], i) => (
        <div key={p}>
          <Chip x={1000} y={300 + i * 110} start={chipT[i]} color={[VIO, AMB, BLU][i]} soft size={60}>{p}</Chip>
          <Label x={1420} y={305 + i * 110} start={valT[i]} size={64} color={C.ink}>= {v}</Label>
        </div>
      ))}
      {SIX.map((p, i) => {
        const s = valT[0] + 5 * i;
        const e = valT[1];
        if (f < s || f >= e) return null;
        const col = i % 2, row = Math.floor(i / 2);
        return (
          <div key={p} style={{ position: 'absolute', left: 1560 + col * 165, top: 290 + row * 80, width: 150, height: 64, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `4px solid ${VIO}`, fontSize: 48, fontWeight: 900, letterSpacing: 4, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) }}>
            {p}
          </div>
        );
      })}
      <EqSplit x={700} y={720} size={76} parts={[[T`12`, c3[0]], [T`+ 6`, c3[1]], [T`+ 12`, c3[2]], [T`+ 1`, c3[3]], [T`= 31`, wf(scene, 2, 'thirty-one')], [W('gap lists'), wf(scene, 2, 'gap')]]} lastColor={GRN} />
    </>
  );
};

const Start: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const dotsT = wf(scene, 0, 'point');
  const flash = [L2 + 14, L2 + 36, L2 + 58, L2 + 80];
  const lists = ['3, 2, 4, 3', '2, 4, 3, 3', '4, 3, 3, 2', '3, 3, 2, 4'];
  const frm = [1, 4, 6, 10];
  return (
    <>
      <RuleCard />
      <Fig g={GA} chosen={EXA} at={dotsT} stagger={10}>
        <SText x={pos(GA, 1)[0] + 40} y={pos(GA, 1)[1] - 8} start={wf(scene, 0, 'starting')} end={L2} color={VIO} anchor="start">start</SText>
        {frm.map((k, i) => (
          <g key={k}>
            <Ring g={GA} k={k} start={flash[i]} />
            <PtLabel g={GA} k={k} dr={92} start={flash[i]} end={flash[i] + 24} color={VIO}>start</PtLabel>
          </g>
        ))}
      </Fig>
      {/* L1 */}
      <Win from={0} to={L2}>
        <Chip x={1000} y={320} start={wf(scene, 0, 'list')} color={GRN} soft size={56}>list 3, 2, 4, 3</Chip>
        <Chip x={1000} y={420} start={wf(scene, 0, 'twelve')} color={VIO} soft size={56}>12 start spots</Chip>
        <EqSplit x={1000} y={530} size={76} parts={[[T`12 \times`, wf(scene, 0, 'twelve', 0, 0, 1)], [T`31`, wf(scene, 0, 'thirty-one')], [T`= 372`, wf(scene, 0, 'seventy-two')]]} />
      </Win>
      {/* L2 */}
      <Win from={L2} to={L3}>
        {lists.map((l, i) => (
          <Label key={i} x={1000} y={320 + i * 92} start={flash[i]} size={60}>{l}<span style={{ color: VIO, fontSize: 48 }}>{`  from ${frm[i]}`}</span></Label>
        ))}
        <Label x={1000} y={700} start={wf(scene, 1, 'four', 0, 0, 1)} size={84} color={VIO} weight={900}>×4</Label>
      </Win>
      {/* L3 / L4 */}
      <EqSplit x={1000} y={380} size={92} parts={[[T`372 \div 4 =`, L3], [<Ans key="a" at={L4} tex="93" size={110} />, wf(scene, 2, 'choices')]]} />
      <Confetti x={1560} y={560} start={end} seed={4} />
      <ChoiceRow x={1000} y={640} start={L3} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L3 = L(2), L4 = L(3), L5 = L(4), L6 = L(5), L7 = L(6);
  // L5: slide one bad shape through 12 positions
  const stepT = wf(scene, 4, 'six') + 33;
  const n = Math.max(0, Math.min(11, Math.floor((f - stepT) / 8)));
  const d = Math.floor(n / 2) + 1; // diameter d .. d+6
  const right = n % 2 === 0;
  const extras = right ? [d + 2, d + 4] : [d + 8, d + 10];
  const slideSet = [d, d + 6, ...extras].map((v) => ((v - 1) % 12) + 1);
  const slideOn = f >= stepT && f < L6;
  const ghosts = Array.from({ length: Math.floor(n / 2) }, (_, i) => i + 1);
  const row5 = [wf(scene, 4, 'diameters'), wf(scene, 4, 'two')];
  const FRAC_Y = 395;
  return (
    <>
      <RuleCard six={wf(scene, 0, 'six')} end={L7} />
      <Win from={0} to={L7}>
        <Fig g={GA} chosen={f >= L5 && slideOn ? slideSet : f >= L4 ? EXB : []} at={f >= stepT ? stepT : f >= L4 ? L4 : 0} quadAt={f >= L4 ? L4 : undefined} quadColor={f >= L4 ? RED : GRN} dimCenter={f < L4}>
          {f >= L4 && f < L5 && (
            <>
              <Chord g={GA} a={7} b={1} color={RED} start={wf(scene, 3, 'diameter')} end={L5} w={14} />
              <Ring g={GA} k={3} start={wf(scene, 3, 'squeezed')} color={AMB} />
              <Ring g={GA} k={5} start={wf(scene, 3, 'squeezed') + 6} color={AMB} />
            </>
          )}
          {slideOn && (
            <>
              {ghosts.map((gd) => <Chord key={gd} g={GA} a={gd} b={gd + 6} color="rgba(239,67,67,0.22)" start={0} w={7} />)}
              <Chord g={GA} a={d} b={d + 6} color={RED} start={0} w={14} />
            </>
          )}
        </Fig>
        {/* L2 */}
        <Chip x={1000} y={300} start={wf(scene, 1, 'six')} end={L3} color={AMB} soft size={60}>6, 2, 2, 2</Chip>
        <Label x={1000} y={400} start={wf(scene, 1, 'four')} end={L3} color={C.muted}>4 orders</Label>
        {['6222', '2622', '2262', '2226'].map((p, i) => (
          <Label key={p} x={1500} y={300 + i * 80} start={wf(scene, 1, 'orders') + i * 5} end={L3} size={64} color={C.ink}>
            {p.split('').map((ch, j) => <span key={j} style={{ color: ch === '6' ? AMB : C.ink, marginRight: 14 }}>{ch}</span>)}
          </Label>
        ))}
        {/* L3 */}
        <EqSplit x={1000} y={310} size={72} parts={[[T`35`, wf(scene, 2, 'thirty-five')], [W('lists'), wf(scene, 2, 'lists')]]} />
        <Label x={1400} y={320} start={wf(scene, 2, 'no', 0, 0, 0)} color={C.muted}>no neighbors</Label>
        <Frac x={1000} y={FRAC_Y} num={[['35', wf(scene, 2, 'thirty-five', 0, 0, 1)], [T`\times 12`, wf(scene, 2, 'twelve')]]} den={['4', wf(scene, 2, 'four')]} bar={wf(scene, 2, 'over')} after={[[T`= 105`, wf(scene, 2, 'one hundred five')]]} size={64} />
        {/* L5 */}
        <EqSplit x={1000} y={610} size={64} parts={[[T`6 \times`, row5[0]], [T`2`, row5[1]], [T`= 12`, wf(scene, 4, 'twelve')]]} lastColor={OK} />
        {slideOn && (
          <Label x={1450} y={610} start={stepT} end={L6} size={64} color={RED}>×{n + 1}</Label>
        )}
        {/* L6 */}
        <EqSplit x={1000} y={690} size={64} parts={[[T`105`, wf(scene, 5, 'one hundred five')], [T`- 12`, wf(scene, 5, 'twelve')], [T`= 93`, wf(scene, 5, 'ninety-three')]]} lastColor={OK} />
        <Chip x={1000} y={770} start={wf(scene, 5, 'same')} color={OK} size={48}>same answer ✓</Chip>
      </Win>
      {/* L7 */}
      <Label x={960} y={290} center start={wf(scene, 6, 'would')} size={72} weight={900}>When to use it</Label>
      <Chip x={960} y={440} center start={wf(scene, 6, 'bad')} color={VIO} size={56}>the bad cases are rare and easy to spot</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
type TrapDef = { x: number; y: number; head: string; line: number };
const TRAPS: TrapDef[] = [
  { x: 40, y: 135, head: 'A · 31', line: 0 },
  { x: 980, y: 135, head: 'E · 105', line: 1 },
  { x: 40, y: 495, head: 'D · 99', line: 2 },
  { x: 980, y: 495, head: 'B · 81', line: 3 },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CW = 900, CH = 335;
  const dim = (line: number) => {
    const s0 = at(scene, line), e = line + 1 < 4 ? at(scene, line + 1) : INF;
    const on = ease(f, s0, 8);
    return f >= s0 && f < e ? on : on * 0.38;
  };
  const head = (t: TrapDef) => (
    <>
      <div style={{ position: 'absolute', left: t.x, top: t.y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Chip x={t.x + 30} y={t.y + 22} start={at(scene, t.line)} color={RED} size={56}>
        {t.head}{f >= lineEnd(scene, t.line) ? ' ✗' : ''}
      </Chip>
    </>
  );
  const E = wf(scene, 1, 'keeps');
  const GE: G = { cx: 1730, cy: 330, R: 100, s: 0.37 };
  return (
    <>
      <Dim at={dim(0)}>
        {head(TRAPS[0])}
        <EqSplit x={70} y={250} size={68} parts={[[T`31`, wf(scene, 0, 'thirty-one')], [W('gap lists'), wf(scene, 0, 'gap')]]} />
        <Label x={70} y={345} start={wf(scene, 0, 'starting')} color={RED} size={50}>no starting point</Label>
        <Label x={70} y={405} start={wf(scene, 0, 'divide')} color={RED} size={50}>no ÷ 4</Label>
      </Dim>
      <Dim at={dim(1)}>
        {head(TRAPS[1])}
        <EqSplit x={1010} y={250} size={68} parts={[[T`105`, wf(scene, 1, 'one hundred five')], [W('choices'), wf(scene, 1, 'choice')]]} />
        <Label x={1010} y={345} start={E} color={RED} w={560} size={50}>keeps the 12 with the center on a side</Label>
        <Fig g={GE} chosen={EXB} at={E} quadAt={E}>
          <Chord g={GE} a={7} b={1} color={RED} start={E + 6} w={8} />
        </Fig>
      </Dim>
      <Dim at={dim(2)}>
        {head(TRAPS[2])}
        <EqSplit x={70} y={600} size={64} parts={[[T`105 - 6 = 99`, wf(scene, 2, 'removing')]]} />
        <Label x={70} y={690} start={wf(scene, 2, 'per')} color={RED} size={50}>1 per diameter?</Label>
        <Label x={70} y={755} start={wf(scene, 2, 'each')} color={OK} size={50}>each diameter has 2</Label>
      </Dim>
      <Dim at={dim(3)}>
        {head(TRAPS[3])}
        <EqSplit x={1010} y={600} size={64} parts={[[T`105 - 24 = 81`, wf(scene, 3, 'one hundred five')]]} />
        <EqSplit x={1010} y={680} size={64} parts={[[T`12 + 12 =`, wf(scene, 3, 'twice') - 10], [T`24`, wf(scene, 3, 'twenty-four')]]} />
        <Label x={1010} y={755} start={wf(scene, 3, 'twice')} color={RED} size={50}>taken away twice</Label>
      </Dim>
    </>
  );
};
const Dim: React.FC<{ at: number; children: React.ReactNode }> = ({ at: o, children }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: o > 0 ? Math.min(1, o) : 0 }}>{children}</div>
);

// ---------- variant ----------
const GV: G = { cx: 500, cy: 500, R: 260, s: 0.87 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} chosen={TRI} at={wf(scene, 0, 'three')} stagger={8} quadAt={wf(scene, 0, 'three') + 20} />
    <Chip x={960} y={200} start={wf(scene, 0, 'twelve')} color={GRN} soft size={56}>12 points</Chip>
    <Chip x={960} y={300} start={wf(scene, 0, 'choose')} color={VIO} soft size={56}>choose 3</Chip>
    <Chip x={960} y={400} start={wf(scene, 0, 'no')} color={AMB} soft size={56}>no neighbors</Chip>
    <Label x={960} y={540} start={wf(scene, 1, 'center')} w={880} size={56} color={C.ink}>center strictly inside the triangle?</Label>
    <Chip x={960} y={700} start={wf(scene, 1, 'how many')} color={GRN} size={64}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GV} chosen={TRI} quadAt={0} />
    <Chip x={940} y={260} start={0} color={GRN} soft size={48}>12 points</Chip>
    <Chip x={940} y={350} start={0} color={VIO} soft size={48}>choose 3</Chip>
    <Chip x={940} y={440} start={0} color={AMB} soft size={48}>no neighbors</Chip>
    <Label x={940} y={540} start={0} w={400} size={48}>center strictly inside?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={585} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const r = sq(scene, 0, 'three two five twelve');
  const l3 = [wf(scene, 2, 'ten'), wf(scene, 2, 'twelve'), wf(scene, 2, 'three')];
  return (
    <>
      <Card x={100} y={135} w={1160} h={110} start={0} color={VIO} />
      <EqSplit x={140} y={148} size={64} parts={[[W('3 gaps:'), r[0]], [W('each 2 to 5,'), wf(scene, 0, 'each')], [W('add to 12'), r[3]]]} />
      <Chip x={100} y={310} start={wf(scene, 1, 'five')} color={VIO} soft size={60}>5, 5, 2</Chip>
      <Label x={520} y={316} start={wf(scene, 1, 'orders')} size={60} color={C.ink}>= 3 orders</Label>
      <Chip x={100} y={430} start={wf(scene, 1, 'five', 0, 0, 2)} color={AMB} soft size={60}>5, 4, 3</Chip>
      <Label x={520} y={436} start={wf(scene, 1, 'orders', 0, 0, 1)} size={60} color={C.ink}>= 6 orders</Label>
      <Chip x={100} y={550} start={wf(scene, 1, 'four', 0, 0, 1)} color={BLU} soft size={60}>4, 4, 4</Chip>
      <Label x={520} y={556} start={wf(scene, 1, 'one', 0, 0, 0)} size={60} color={C.ink}>= 1 order</Label>
      <Label x={1000} y={330} start={l3[0]} size={72}>10 lists</Label>
      <Frac x={1000} y={430} num={[['10', l3[0] + 4], [T`\times 12`, l3[1]]]} den={['3', l3[2]]} bar={wf(scene, 2, 'divided')} after={[[T`=`, wf(scene, 2, 'gives')], [<Ans key="a" at={L4} tex="40" size={110} />, wf(scene, 2, 'gives')]]} size={72} />
      <Confetti x={1640} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const arcs: [number, number][] = [[1, 4], [4, 6], [6, 10], [10, 1]];
  const vals = ['3', '2', '4', '3'];
  const gt = wf(scene, 0, 'gaps');
  return (
    <>
      <Fig g={GA} chosen={EXA} quadAt={0}>
        {arcs.map(([a, b], i) => (
          <g key={i}>
            <ArcS g={GA} a={a} b={b} color={ARCCOL[i]} start={gt + i * 6} />
            <ArcLabel g={GA} a={a} b={b} color={ARCCOL[i]} start={gt + i * 6}>{vals[i]}</ArcLabel>
          </g>
        ))}
      </Fig>
      <Label x={1010} y={330} start={wf(scene, 0, 'describe')} end={L2} w={860} size={64} weight={900}>Describe points by the gaps between them</Label>
      <Label x={1010} y={250} start={wf(scene, 1, 'center')} end={L3 + 400} w={860} size={60} weight={900} color={VIO}>center strictly inside</Label>
      <Eq x={1010} y={335} start={wf(scene, 1, 'exactly')} end={L3 + 400} tex={T`\Leftrightarrow`} size={72} color={MET} />
      <Label x={1010} y={450} start={wf(scene, 1, 'every')} end={L3 + 400} w={860} size={60} weight={900} color={GRN}>every gap &lt; half the circle</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy circling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gaps': Gaps,
  'sol1-center': Center,
  'sol1-list': List,
  'sol1-orders': Orders,
  'sol1-start': Start,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 12-dot circle, a chord quadrilateral and the violet center. No numbers, no answer.
export const Thumb: React.FC = () => {
  const R = 215, cx = 300, cy = 290;
  const P = (k: number): [number, number] => [cx + R * Math.sin(((k - 1) * Math.PI) / 6), cy - R * Math.cos(((k - 1) * Math.PI) / 6)];
  const q = EXA.map(P);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Hold the', <span key="m" style={{ color: VIO }}>Middle?</span>]}>
      <svg width={600} height={580} viewBox="0 0 600 580">
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#c9cfdb" strokeWidth={6} />
        <polygon points={q.map((p) => p.join(',')).join(' ')} fill={GRN} fillOpacity={0.22} stroke={GRN} strokeWidth={9} strokeLinejoin="round" />
        {Array.from({ length: 12 }, (_, i) => i + 1).map((k) => {
          const [x, y] = P(k);
          const ch = EXA.includes(k);
          return <circle key={k} cx={x} cy={y} r={ch ? 24 : 15} fill={ch ? GRN : GREY} stroke={ch ? '#fff' : 'none'} strokeWidth={5} />;
        })}
        <circle cx={cx} cy={cy} r={38} fill={VIO} opacity={0.18} />
        <circle cx={cx} cy={cy} r={22} fill={VIO} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
