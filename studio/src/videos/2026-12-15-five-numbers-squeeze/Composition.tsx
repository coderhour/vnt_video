import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-five-numbers-squeeze';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // L (low end)
const OK = C.green;
const VIO = C.violet; // H (high end)
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json = whisper-aligned frame of each word in its line). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const fmt = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

const tw = (f: number, pts: [number, number][]) =>
  interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });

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
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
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

// ---------- the number line ----------
type Num = number | ((f: number) => number);
const val = (n: Num | undefined, f: number, d = 0) => (n === undefined ? d : typeof n === 'function' ? n(f) : n);
type Dot = {
  v: Num; k?: Num; s: number; e?: number; col?: string; cols?: [number, string][];
  lab?: string; labS?: number; labE?: number; glow?: [number, number]; half?: boolean; q?: boolean; dim?: number; bob?: number; pulse?: number;
};
const NL: React.FC<{ cx: number; y: number; u: number; lo: number; hi: number; dots?: Dot[]; start?: number; end?: number; r?: number; wob?: [number, number]; ticks?: boolean }> = ({
  cx, y, u, lo, hi, dots = [], start = 0, end = INF, r = 26, wob, ticks = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const wk = wob ? 1 + 0.05 * Math.sin(Math.PI * clamp01((f - wob[0]) / (wob[1] - wob[0]))) * Math.sin((f - wob[0]) / 3) : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: cx + lo * u, top: y - 4, width: (hi - lo) * u, height: 8, borderRadius: 4, background: MET }} />
      {ticks && Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: cx + (lo + k) * u - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: lo + k === 0 ? '#5d6a86' : MET }} />
      ))}
      {dots.map((d, i) => {
        if (f < d.s || f >= (d.e ?? INF)) return null;
        const v = val(d.v, f);
        const k = val(d.k, f, 0);
        const X = cx + v * u * wk;
        const Y = y - r - 5 - k * (2 * r + 6) - (d.bob ? d.bob * Math.sin(f / 9 + i) : 0);
        const col = d.cols ? [...d.cols].reverse().find(([s]) => f >= s)?.[1] ?? d.col ?? BLU : d.col ?? BLU;
        const g = d.glow && f >= d.glow[0] && f < d.glow[1];
        const sc = Math.min(1, pop(f, d.s)) * (1 + (d.pulse && f >= d.pulse ? 0.14 * Math.sin((f - d.pulse) / 4) ** 2 : 0));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: X - r, top: Y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: col, opacity: (d.dim ?? 1), transform: `scale(${sc})`,
              clipPath: d.half ? 'inset(0 50% 0 0)' : undefined,
              boxShadow: g ? `0 0 0 8px rgba(245,159,10,0.55)` : '0 3px 10px rgba(30,40,80,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>
              {d.q ? '?' : ''}
            </div>
            {d.lab !== undefined && f >= (d.labS ?? d.s) && f < (d.labE ?? INF) && (
              <div style={{ position: 'absolute', left: X - 70, top: y + 22, width: 140, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.ink, opacity: ease(f, d.labS ?? d.s, 8) }}>{d.lab}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Bracket just above the dots from value a to value b. */
const Brk: React.FC<{ cx: number; u: number; a: Num; b: Num; y: number; start: number; end?: number; color?: string }> = ({ cx, u, a, b, y, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xa = cx + val(a, f) * u, xb = cx + val(b, f) * u;
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: xa, top: y, width: xb - xa, height: 8, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: xa - 4, top: y, width: 8, height: 26, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: xb - 4, top: y, width: 8, height: 26, borderRadius: 4, background: color }} />
    </div>
  );
};

/** A vertical post at value v (teal L / violet H). */
const Post: React.FC<{ cx: number; u: number; v: Num; y: number; color: string; label: string; start?: number; end?: number; h?: number; size?: number }> = ({ cx, u, v, y, color, label, start = 0, end = INF, h = 230, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = cx + val(v, f) * u;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: X - 5, top: y - h, width: 10, height: h + 28, borderRadius: 5, background: color, opacity: 0.55 }} />
      <div style={{ position: 'absolute', left: X - 150, top: y - h - 78, width: 300, textAlign: 'center', fontSize: size, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

const CED = [-4, -1, 0, 2, 3];

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Five real numbers {mk(m1, <>add to <Tex tex="0" size={sz} /></>)}, and {mk(m2, <>the sum of their squares is <Tex tex="30" size={sz} /></>)}. Let <Tex tex="D" size={sz} /> be {mk(m3, <>the largest of the five numbers minus the smallest</>)}. What is the smallest possible value of {mk(m4, <Tex tex="D^2" size={sz} />)}?
    </div>
  );
};
const CHOICES = ['20', '24', '25', '30', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; only?: number; onlyAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, only, onlyAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const dim = only !== undefined && i !== only ? 1 - 0.65 * ease(f, onlyAt, 10) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, opacity: dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const cedr = CED.map((v) => ({ v, s: -30, lab: fmt(v) }));
  return (
    <>
      <NL cx={960} y={640} u={110} lo={-6} hi={6} start={-30} dots={cedr} />
      <Label x={960} y={470} start={-30} size={54} color={C.muted}>Cedric&apos;s numbers</Label>
      <EqSplit x={500} y={190} parts={[[T`-4 + (-1) + 0 + 2 + 3 =`, wf(scene, 0, 'add')], [T`0`, wf(scene, 0, 'zero')]]} lastColor={OK} />
      <EqSplit x={500} y={300} parts={[[T`16 + 1 + 0 + 4 + 9 =`, wf(scene, 0, 'squares')], [T`30`, wf(scene, 0, 'thirty')]]} lastColor={VIO} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-four'), wf(scene, 3, 'twenty-five'), wf(scene, 3, 'thirty'), wf(scene, 3, 'thirty-six')];
  return (
    <>
      <NL cx={960} y={640 - 450 * k} u={110 - 50 * k} lo={-6} hi={6} r={26 - 6 * k} dots={CED.map((v) => ({ v, s: -30, lab: fmt(v), labE: 14 }))} />
      <QCard y={270} w={1800} sz={50} m1={wf(scene, 1, 'add to')} m2={wf(scene, 1, 'sum of their')} m3={wf(scene, 2, 'largest')} m4={wf(scene, 2, 'd squared')} />
      <ChoiceRow x={420} y={640} size={58} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const dl = [wf(scene, 0, 'minus four'), wf(scene, 0, 'minus one'), wf(scene, 0, 'zero'), wf(scene, 0, 'two'), wf(scene, 0, 'three')];
  const dots: Dot[] = CED.map((v, i) => ({ v, s: -30, lab: fmt(v), labS: dl[i] }));
  const b0 = wf(scene, 0, 'his d');
  const g = wf(scene, 1, 'squeeze');
  return (
    <>
      <NL cx={960} y={500} u={93} lo={-6} hi={6} start={-30} dots={dots} wob={[g + 20, g + 80]} />
      <Brk cx={960} u={93} a={-4} b={3} y={430} start={b0} />
      <EqSplit x={960} y={310} center parts={[[T`D =`, wf(scene, 0, 'his d')], [T`3`, wf(scene, 0, 'three', 0, 0, 0)], [T`-`, wf(scene, 0, 'minus minus')], [T`(-4)`, wf(scene, 0, 'four', 0, 0, 1)], [T`= 7`, wf(scene, 0, 'seven')]]} />
      <Chip x={960} y={620} center soft color={VIO} start={g} size={52}>Squeeze all 5 as close as we can</Chip>
      <Chip x={960} y={180} center soft color={AMB} start={wf(scene, 1, 'fractions')} size={52}>fractions and negatives allowed</Chip>
      <ChoiceRow x={420} y={740} size={50} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1290} sz={48} y={140} />
    <ChoiceRow x={60} y={520} size={50} />
    <NL cx={640} y={770} u={80} lo={-5} hi={4} start={-30} dots={CED.map((v) => ({ v, s: -30 }))} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: flip, zoom ----------
const FlipCard: React.FC<{ x: number; y: number; w: number; h: number; flipAt: number; front: React.ReactNode; back: React.ReactNode }> = ({ x, y, w, h, flipAt, front, back }) => {
  const f = useCurrentFrame();
  const p = ease(f, flipAt, 18);
  const isBack = p > 0.5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotateY(${p * 180}deg) scale(${Math.min(1, pop(f, 0))})`, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 78, fontWeight: 900, lineHeight: 1.2, padding: '0 40px', boxSizing: 'border-box' }}>
      <div style={{ transform: isBack ? 'rotateY(180deg)' : 'none' }}>{isBack ? back : front}</div>
    </div>
  );
};
const Flip: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const z = wf(scene, 1, 'double');
  const dots = (dbl: boolean): Dot[] => CED.map((v) => ({ v: dbl ? (f: number) => tw(f, [[z, v], [z + 34, 2 * v]]) : v, s: L2 }));
  return (
    <>
      <Win from={0} to={L2}>
        <FlipCard x={330} y={270} w={1260} h={330} flipAt={wf(scene, 0, 'fix')} front={<>Keep <Tex tex="D^2" size={78} /> as small as we can</>} back={<>Fix <Tex tex="D" size={78} />. How big can the squares get?</>} />
      </Win>
      <NL cx={960} y={330} u={75} lo={-8} hi={8} start={L2} dots={dots(false)} />
      <NL cx={960} y={700} u={75} lo={-8} hi={8} start={L2} dots={dots(true)} r={26} />
      <Chip x={460} y={450} center soft color={GRN} start={wf(scene, 1, 'sum stays')} size={52}>sum stays 0</Chip>
      <Chip x={960} y={450} center soft color={VIO} start={wf(scene, 1, 'd doubles')} size={52}>D ×2</Chip>
      <Chip x={1460} y={450} center soft color={AMB} start={wf(scene, 1, 'four times')} size={52}>squares ×4</Chip>
    </>
  );
};

// ---------- solution 1: push ----------
const Push: SceneComponent = ({ scene }) => {
  const cx = 700, u = 110, y = 600;
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4);
  const d1 = wf(scene, 0, 'down');
  const u1 = wf(scene, 0, 'higher one up', 2) - 10;
  const a2 = l2 + 4, b2 = l2 + 70, s0 = l3 + 10, sh = wf(scene, 3, 'shift all') - 6;
  const A: Num = (f) => tw(f, [[0, -4], [sh, -4], [sh + 50, -4.5]]);
  const B: Num = (f) => tw(f, [[0, -1], [d1, -1], [d1 + 30, -2], [a2, -2], [a2 + 46, -3.5], [b2, -3.5], [b2 + 34, -4], [sh, -4], [sh + 50, -4.5]]);
  const Cc: Num = (f) => tw(f, [[0, 0.5], [b2, 0.5], [b2 + 34, 1], [s0, 1], [s0 + 50, 3.5], [sh, 3.5], [sh + 50, 3]]);
  const D: Num = (f) => tw(f, [[0, 1], [u1, 1], [u1 + 30, 2], [a2, 2], [a2 + 46, 3.5], [sh, 3.5], [sh + 50, 3]]);
  const E: Num = (f) => tw(f, [[0, 3.5], [sh, 3.5], [sh + 50, 3]]);
  const dots: Dot[] = [
    { v: A, s: -30, col: GRN },
    { v: B, k: (f) => tw(f, [[b2 + 14, 0], [b2 + 34, 1]]), s: -30, cols: [[b2 + 20, GRN]], glow: [4, l1 - 8] },
    { v: Cc, k: (f) => tw(f, [[s0 + 30, 0], [s0 + 50, 2]]), s: -30, cols: [[s0 + 40, VIO]], glow: [l2 + 120, s0 + 20] },
    { v: D, k: (f) => tw(f, [[a2 + 28, 0], [a2 + 46, 1]]), s: -30, cols: [[a2 + 40, VIO]], glow: [4, l1 - 8] },
    { v: E, s: -30, col: VIO },
  ];
  const posL: Num = (f) => tw(f, [[0, -4], [sh, -4], [sh + 50, -4.5]]);
  const posH: Num = (f) => tw(f, [[0, 3.5], [sh, 3.5], [sh + 50, 3]]);
  const endPulse = wf(scene, 4, 'every number');
  // dots pulse on the posts at the end
  const pd = dots.map((d) => ({ ...d, pulse: endPulse }));
  const same = wf(scene, 0, 'same step');
  return (
    <>
      <NL cx={cx} y={y} u={u} lo={-5} hi={5} start={-30} dots={pd} />
      <Post cx={cx} u={u} v={posL} y={y} color={GRN} label="L" start={-30} />
      <Post cx={cx} u={u} v={posH} y={y} color={VIO} label="H" start={-30} />
      <Win from={same} to={l1}>
        {[[-2, -1], [1, 2]].map(([a, b], i) => (
          <div key={i} style={{ position: 'absolute', left: cx + a * u, top: y + 90, width: (b - a) * u, height: 10, borderRadius: 5, background: AMB }} />
        ))}
        <Label x={cx - 1.5 * u + 0} y={y + 110} size={50} color={AMB} start={same}>same step</Label>
      </Win>
      {/* L2 */}
      <Chip x={1330} y={190} start={wf(scene, 1, 'sum stays')} end={wf(scene, 2, 'one number stays')} color={GRN} soft size={50}>sum stays 0 {'✓'}</Chip>
      <EqSplit x={1330} y={330} end={wf(scene, 2, 'one number stays')} parts={[[T`1^2 + 2^2 =`, wf(scene, 1, 'one and two')], [T`5`, wf(scene, 1, 'five')]]} />
      <EqSplit x={1330} y={430} end={wf(scene, 2, 'one number stays')} parts={[[T`0^2 + 3^2 =`, wf(scene, 1, 'zero and three')], [T`9`, wf(scene, 1, 'nine')]]} lastColor={OK} />
      <Chip x={1330} y={540} start={wf(scene, 1, 'nine') + 6} end={wf(scene, 2, 'one number stays')} color={OK} size={52}>grows!</Chip>
      {/* L3 */}
      <Chip x={1330} y={330} start={wf(scene, 2, 'one number stays')} end={l3} color={VIO} soft size={52}>at most 1 inside</Chip>
      {/* L4 */}
      <Chip x={1330} y={190} start={wf(scene, 3, 'zero sum')} end={INF} color={GRN} soft size={50}>sum = 0 {'✓'}</Chip>
      <Label x={cx - 0.6 * u} y={y + 100} start={sh + 8} end={sh + 80} size={50} color={AMB}>{'←'} shift all five</Label>
      {/* L5 */}
      <EqSplit x={1330} y={330} parts={[[W('D: same'), wf(scene, 4, 'same')]]} />
      <EqSplit x={1330} y={430} parts={[[W('squares: not lower'), wf(scene, 4, 'squares')]]} />
      <Chip x={cx} y={730} center start={endPulse} color={OK} size={54}>every number at an end</Chip>
    </>
  );
};

// ---------- solution 1: the two splits ----------
const Splits: SceneComponent = ({ scene }) => {
  const cx = 800, u = 70, yT = 410, yB = 770;
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const z0 = wf(scene, 4, 'zooms');
  const t: Num = (ff) => tw(ff, [[z0, 1], [z0 + 40, 1.2247]]);
  const top: Dot[] = [
    { v: -3, k: 0, s: wf(scene, 1, 'minus three'), col: GRN }, { v: -3, k: 1, s: wf(scene, 1, 'minus three', 0, 14), col: GRN },
    { v: 2, k: 0, s: wf(scene, 1, 'copies of two', 1), col: VIO }, { v: 2, k: 1, s: wf(scene, 1, 'copies of two', 1, 10), col: VIO }, { v: 2, k: 2, s: wf(scene, 1, 'copies of two', 1, 20), col: VIO },
  ];
  const bot: Dot[] = [
    { v: (ff) => -4 * val(t, ff), k: 0, s: wf(scene, 3, 'minus four'), col: GRN },
    ...[0, 1, 2, 3].map((k) => ({ v: ((ff: number) => val(t, ff)) as Num, k, s: wf(scene, 3, 'four ones') + k * 8, col: VIO })),
  ];
  const dEnd = wf(scene, 4, 'grows');
  const L6 = L(5), L7 = L(6);
  const end7 = lineEnd(scene, 6);
  return (
    <>
      <Win from={0} to={L7 + 400}>
        <Label x={60} y={yT - 56} center={false} size={50} color={GRN} start={wf(scene, 0, 'two and three')}>2 low, 3 high</Label>
        <NL cx={cx} y={yT} u={u} lo={-5} hi={3} start={-30} dots={top} />
        <Brk cx={cx} u={u} a={-3} b={2} y={215} start={wf(scene, 4, 'd equal')} />
        <Label x={cx - 0.5 * u} y={125} start={wf(scene, 4, 'd equal')} size={56} weight={900}><Tex tex="D = 5" size={56} /></Label>
      </Win>
      <Win from={0} to={L6}>
        <Label x={60} y={yB - 56} center={false} size={50} color={VIO} start={wf(scene, 0, 'one and four')}>1 low, 4 high</Label>
        <NL cx={cx} y={yB} u={u} lo={-5} hi={3} start={-30} dots={bot} />
        <Brk cx={cx} u={u} a={(ff) => -4 * val(t, ff)} b={(ff) => val(t, ff)} y={525} start={wf(scene, 4, 'd equal')} />
        {f < dEnd - 8
          ? <Label x={cx - 1.5 * u} y={440} start={wf(scene, 4, 'd equal')} size={56} weight={900}><Tex tex="D = 5" size={56} /></Label>
          : <Label x={cx - 1.5 * u + 30} y={440} start={dEnd - 8} size={56} weight={900} color={RED}><Tex tex="D > 5" size={56} color={RED} /></Label>}
      </Win>
      {/* L1 chips */}
      <Chip x={1130} y={190} start={wf(scene, 0, 'five')} end={L(1)} color={C.muted} soft size={50}>5 numbers</Chip>
      <Chip x={1130} y={290} start={wf(scene, 0, 'one and four')} end={L(1)} color={VIO} soft size={52}>1 + 4</Chip>
      <Chip x={1130} y={390} start={wf(scene, 0, 'two and three')} end={L(1)} color={GRN} soft size={52}>2 + 3</Chip>
      <Chip x={1130} y={490} start={wf(scene, 0, 'three and two')} end={L(1)} color={C.muted} soft size={50}>3 + 2 = mirror</Chip>
      {/* L2 */}
      <EqSplit x={1130} y={190} end={L(5)} parts={[[T`2 \times (-3)`, wf(scene, 1, 'minus three')], [T`+ 3 \times 2`, wf(scene, 1, 'three copies')], [T`= 0`, wf(scene, 1, 'zero')]]} />
      {/* L3 */}
      <EqSplit x={1130} y={290} end={L(5)} parts={[[T`9`, wf(scene, 2, 'nine')], [T`+ 9`, wf(scene, 2, 'nine', 0, 0, 1)], [T`+ 4`, wf(scene, 2, 'four')], [T`+ 4`, wf(scene, 2, 'four', 0, 0, 1)], [T`+ 4`, wf(scene, 2, 'four', 0, 0, 2)], [T`= 30`, wf(scene, 2, 'thirty')]]} />
      <Chip x={1130} y={390} start={wf(scene, 2, 'exactly')} end={L(5)} color={OK} size={52}>{'✓'} exactly 30</Chip>
      {/* L4 */}
      <EqSplit x={1130} y={620} end={L(4) + 190} parts={[[T`16`, wf(scene, 3, 'sixteen')], [T`+ 4`, wf(scene, 3, 'four', 0, 0, 2)], [T`= 20`, wf(scene, 3, 'twenty')]]} />
      {/* L5 */}
      <EqSplit x={1130} y={510} end={L6} parts={[[W('squares: 30 vs 20'), wf(scene, 4, 'packs')]]} />
      <Chip x={1130} y={620} start={dEnd + 6} end={L6} color={AMB} size={52}>squares = 30</Chip>
      {/* L6 / L7 */}
      <ChoiceRow x={190} y={680} size={60} start={L6} greenAt={L7 + 36} />
      <Eq x={1500} y={180} start={L6 + 6} end={L7} tex={T`D^2 = ?`} size={100} center />
      <EqSplit x={1500} y={170} size={100} center parts={[[T`D^2 = 5^2 =`, L7 + 2], [T`25`, L7 + 2]]} lastColor={OK} />
      <Confetti x={1500} y={520} start={end7} seed={5} />
      <Badge x={1500} y={520} value="25" start={end7} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: the sandwich bound ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L5 = L(4), L7 = L(6), L8 = L(7), L9 = L(8), L10 = L(9);
  const cx = 960, u = 55, yl = 250;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const zeroAt = w(3, 'zero');
  const x0 = 260;
  const lineDots: Dot[] = [{ v: 0.5, s: -30, col: BLU, lab: undefined }];
  return (
    <>
      <Win from={0} to={L7}>
        <NL cx={cx} y={yl} u={u} lo={-5} hi={4} start={-30} dots={lineDots} r={22} />
        <Post cx={cx} u={u} v={-4} y={yl} color={GRN} label="L" start={w(0, 'l')} h={130} size={56} />
        <Post cx={cx} u={u} v={3.5} y={yl} color={VIO} label="H" start={w(0, 'h')} h={130} size={56} />
        <Label x={cx - 4 * u - 150} y={yl + 28} start={w(0, 'for low')} size={50} color={GRN}>L (low)</Label>
        <Label x={cx + 3.5 * u + 150} y={yl + 28} start={w(0, 'for high')} size={50} color={VIO}>H (high)</Label>
        <Label x={cx + 0.5 * u} y={yl - 140} start={w(1, 'x')} size={56} color={BLU} weight={900}><Tex tex="x" size={56} color={BLU} /></Label>
      </Win>
      {/* gaps on the line */}
      <Brk cx={cx} u={u} a={-4} b={0.5} y={yl - 70} start={w(1, 'x minus l')} end={L7} color={GRN} />
      <Brk cx={cx} u={u} a={0.5} b={3.5} y={yl - 70} start={w(1, 'h minus x')} end={L7} color={VIO} />
      {/* rows, phase A (lines 2-4) */}
      <Eq x={x0} y={380} start={w(1, 'x minus l')} end={L5} tex={T`x - L \ge 0`} />
      <Eq x={x0 + 700} y={380} start={w(1, 'h minus x')} end={L5} tex={T`H - x \ge 0`} />
      <Eq x={x0} y={470} start={w(2, 'product')} end={L5} tex={T`(x - L)(H - x) \ge 0`} />
      <Eq x={x0} y={560} start={w(2, 'multiply out')} end={L5} tex={T`x^2 \le (L + H)x - LH`} />
      <Eq x={x0} y={655} start={w(3, 'add that')} end={zeroAt + 4} tex={T`x_1^2 + \cdots + x_5^2 \le (L + H)(x_1 + \cdots + x_5) - 5LH`} size={56} />
      <Eq x={x0} y={655} start={zeroAt + 4} end={L5} tex={T`x_1^2 + \cdots + x_5^2 \le (L + H)\cdot ${rc('0')} - 5LH`} size={56} />
      <Eq x={x0} y={750} start={w(3, 'so thirty')} end={L5} tex={T`30 \le -5LH`} />
      {/* phase B (lines 5-6) */}
      <Eq x={x0} y={360} start={w(4, 'minus l')} end={L7} tex={T`-LH \ge 6`} />
      <Eq x={x0} y={445} start={w(4, 'd squared')} end={L7} tex={T`D^2 = (H - L)^2`} />
      <Eq x={x0} y={530} start={w(4, 'h plus l')} end={L7} tex={T`D^2 = (H + L)^2 - 4LH`} />
      <Chip x={x0 + 160} y={625} start={w(5, 'first square')} end={L7} color={OK} size={50}>{'↑'} never negative: {'≥'} 0</Chip>
      <Eq x={x0} y={725} start={w(5, 'four times six')} end={L8} tex={T`D^2 \ge 4 \times 6`} />
      <EqSplit x={x0 + 640} y={725} end={L8} parts={[[T`4 \times 6 =`, w(5, 'four times six', 2)], [T`24`, w(5, 'twenty-four')]]} lastColor={VIO} />
      {/* L7 conditions */}
      <Win from={L7} to={L8}>
        <Card x={260} y={200} w={1400} h={500} color={VIO} start={L7} />
        <Eq x={960} y={250} start={L7 + 4} tex={T`D^2 = 24 \text{ needs:}`} size={72} center />
        <Chip x={960} y={400} center soft color={VIO} start={w(6, 'every number')} size={58}>every number at an end</Chip>
        <Chip x={960} y={540} center soft color={GRN} start={w(6, 'h equal')} size={58}><Tex tex="H = -L" size={62} color={GRN} /></Chip>
      </Win>
      {/* L8: equal counts */}
      <Win from={L8} to={L9}>
        <NL cx={cx} y={560} u={110} lo={-5} hi={5} start={L8} ticks dots={[
          { v: -3, k: 0, s: L8, col: GRN }, { v: -3, k: 1, s: L8 + 4, col: GRN },
          { v: 3, k: 0, s: L8 + 8, col: VIO }, { v: 3, k: 1, s: L8 + 12, col: VIO },
          { v: 0.3, k: 0, s: L8 + 16, col: BLU, bob: 14, q: false },
        ]} />
        <Post cx={cx} u={110} v={-3} y={560} color={GRN} label="L" start={L8} h={200} size={56} />
        <Post cx={cx} u={110} v={3} y={560} color={VIO} label="H" start={L8} h={200} size={56} />
        <Label x={cx + 0.3 * 110} y={290} start={L8 + 20} size={72} weight={900} color={BLU}>?</Label>
        <Chip x={cx} y={190} center soft color={AMB} start={w(7, 'equal counts')} size={54}>equal counts?</Chip>
        <Chip x={cx} y={700} center color={RED} start={w(7, 'five is')} size={80} rot={-4}>5 is odd</Chip>
      </Win>
      {/* L9 */}
      <EqSplit x={400} y={230} end={L10} size={90} parts={[[T`24 < D^2`, w(8, 'twenty-four')], [T`\le 25`, w(8, 'twenty-five')]]} />
      <Label x={400} y={370} center={false} size={52} color={RED} start={w(8, 'twenty-four') + 20} end={L10}>24: impossible</Label>
      <Label x={400} y={450} center={false} size={52} color={OK} start={w(8, 'twenty-five') + 10} end={L10}>25: our line-up</Label>
      <ChoiceRow x={420} y={620} size={58} start={w(8, 'only')} end={L10} only={2} onlyAt={w(8, 'only', 0, 6)} greenAt={w(8, 'only')} />
      {/* L10 */}
      <Card x={300} y={190} w={1320} h={520} color={VIO} start={L10} />
      <Label x={960} y={235} start={L10 + 6} size={62} weight={900}>When to use it</Label>
      <Label x={960} y={350} start={w(9, 'timed test')} size={64} weight={900} color={VIO}>Timed test:</Label>
      <Label x={960} y={460} start={w(9, 'quick floor')} size={60} weight={900}>a quick floor</Label>
      <Label x={960} y={570} start={w(9, 'plus one', 0, 0)} size={60} weight={900} color={GRN}>+ one example near it</Label>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- traps ----------
const AX0 = 300, AXU = 30, AXY = 520;
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const a = 2.449, b = 2.739;
  const ptx = (v: number) => AX0 + v * AXU;
  const f = useCurrentFrame();
  const dotsB: Dot[] = [
    { v: -a, k: 0, s: w(0, 'two and a half'), col: GRN }, { v: -a, k: 1, s: w(0, 'two and a half', 0, 6), col: GRN }, { v: -a, k: 2, s: w(0, 'half', 0, 4), col: GRN, half: true },
    { v: a, k: 0, s: w(0, 'two and a half', 0, 10), col: VIO }, { v: a, k: 1, s: w(0, 'two and a half', 0, 16), col: VIO }, { v: a, k: 2, s: w(0, 'half', 0, 10), col: VIO, half: true },
  ];
  const dotsD: Dot[] = [
    { v: -b, k: 0, s: w(2, 'two numbers'), col: GRN }, { v: -b, k: 1, s: w(2, 'two numbers', 0, 8), col: GRN },
    { v: b, k: 0, s: w(2, 'each end'), col: VIO }, { v: b, k: 1, s: w(2, 'each end', 0, 8), col: VIO },
    { v: 0, k: 0, s: w(2, 'one at zero'), col: BLU, dim: f >= w(3, 'wastes') ? 0.4 : 1 },
  ];
  const cx = 1330, u = 85;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('B: 24', w(0, 'choice b'), L(2))}
      {hdr('D: 30', w(2, 'choice d'), L(4))}
      {hdr('A: 20', w(4, 'choice a'), L(5))}
      {hdr('E: 36', w(5, 'choice e'), INF)}
      {/* B */}
      <Win from={0} to={L(2)}>
        <NL cx={cx} y={560} u={u} lo={-4} hi={4} start={w(0, 'two and a half') - 10} dots={dotsB} />
        <Label x={cx - a * u} y={620} size={52} color={GRN} start={w(0, 'each end')}>2½</Label>
        <Label x={cx + a * u} y={620} size={52} color={VIO} start={w(0, 'each end', 0, 6)}>2½</Label>
        <EqSplit x={cx - a * u - 40} y={700} end={L(2)} parts={[[T`-\sqrt{6}`, w(1, 'root six', 0, 0)]]} />
        <EqSplit x={cx + a * u - 40} y={700} end={L(2)} parts={[[T`+\sqrt{6}`, w(1, 'root six', 0, 0)]]} />
        <Eq x={150} y={520} start={w(1, 'root six')} end={L(2)} tex={T`5 \times 6 = 30`} size={60} />
        <Eq x={150} y={610} start={w(1, 'root six', 0, 30)} end={L(2)} tex={T`D^2 = (2\sqrt{6})^2 = 24`} size={60} />
        <Chip x={150} y={420} start={w(1, 'five numbers')} rot={-3} color={RED} size={58}>5 can&apos;t split in half</Chip>
      </Win>
      {/* D */}
      <Win from={L(2)} to={L(4)}>
        <NL cx={cx} y={560} u={u} lo={-4} hi={4} start={L(2)} dots={dotsD} />
        <Label x={cx - b * u} y={620} size={56} start={w(3, 'an end')} color={GRN}>−a</Label>
        <Label x={cx + b * u} y={620} size={56} start={w(3, 'an end')} color={VIO}>a</Label>
        <Label x={cx} y={620} size={56} start={w(3, 'an end')} color={C.muted}>0</Label>
        <Label x={150} y={420} center={false} start={w(2, 'two numbers')} end={L(3)} size={56} color={C.muted}>2 + 1 + 2</Label>
        <EqSplit x={150} y={330} end={L(4)} parts={[[T`4`, w(3, 'four')], [T`\times a^2`, w(3, 'square')], [T`= 30`, w(3, 'thirty')]]} />
        <EqSplit x={150} y={430} end={L(4)} parts={[[T`D^2 = 4a^2 =`, w(3, 'd squared')], [T`30`, w(3, 'also')]]} />
        <Chip x={150} y={560} start={w(3, 'wastes')} end={L(4)} color={AMB} soft size={52}>wastes its square</Chip>
      </Win>
      {/* A and E share the D-squared axis */}
      <Win from={L(4)} to={INF}>
        <div style={{ position: 'absolute', left: AX0, top: AXY - 4, width: 40 * AXU, height: 8, borderRadius: 4, background: MET }} />
        {[0, 10, 20, 30, 40].map((v) => <div key={v} style={{ position: 'absolute', left: ptx(v) - 2, top: AXY - 14, width: 4, height: 28, background: MET }} />)}
        <Label x={ptx(40) + 20} y={AXY - 30} center={false} size={50} color={C.muted} start={L(4)}><Tex tex="D^2" size={56} color={C.muted} /></Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <div style={{ position: 'absolute', left: ptx(24) - 4, top: AXY - 130, width: 8, height: 160, background: VIO, borderRadius: 4, opacity: ease(f, w(4, 'floor'), 10) }} />
        <Label x={ptx(24)} y={AXY - 220} size={52} color={VIO} start={w(4, 'floor')}>floor 24</Label>
        <div style={{ position: 'absolute', left: ptx(20) - 24, top: AXY - 24, width: 48, height: 48, borderRadius: '50%', background: RED, transform: `scale(${pop(f, w(4, 'twenty'))})` }} />
        <Label x={ptx(20)} y={AXY + 40} size={56} color={RED} start={w(4, 'twenty')}>20</Label>
        <Chip x={960} y={680} center soft color={VIO} start={w(4, 'solution')} size={52}>from Solution 2</Chip>
      </Win>
      <Win from={L(5)} to={INF}>
        <div style={{ position: 'absolute', left: ptx(36) - 24, top: AXY - 24, width: 48, height: 48, borderRadius: '50%', background: AMB, transform: `scale(${pop(f, w(5, 'thirty-six'))})` }} />
        <Label x={ptx(36)} y={AXY + 40} size={56} color={AMB} start={w(5, 'thirty-six')}>36</Label>
        <Chip x={ptx(36)} y={AXY - 150} center soft color={AMB} start={w(5, 'happen')} size={52}>possible</Chip>
        <div style={{ position: 'absolute', left: ptx(25) - 24, top: AXY - 24, width: 48, height: 48, borderRadius: '50%', background: OK, transform: `scale(${pop(f, w(5, 'twenty-five'))})` }} />
        <Label x={ptx(25)} y={AXY + 40} size={56} color={OK} start={w(5, 'twenty-five')}>25</Label>
        <Chip x={960} y={680} center color={OK} start={w(5, 'smallest')} size={54}>not the smallest</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ scene: Scene; calm?: boolean }> = ({ scene, calm }) => {
  const f = useCurrentFrame();
  const g = (i: number, p: string, sk = 0) => (calm ? -30 : wf(scene, i, p, sk));
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EqSplit x={200} y={250} parts={[[W('7 real numbers'), g(0, 'seven')], [W('add to'), g(0, 'add')], [W('0,'), g(0, 'zero')], [W('and their squares add to'), g(0, 'and')], [W('12'), g(0, 'twelve')]]} size={72} />
      <EqSplit x={200} y={350} parts={[[W('Smallest possible'), calm ? -30 : g(1, 'smallest')], [T`D^2`, calm ? -30 : g(1, 'd squared')], [W('?'), calm ? -30 : g(1, 'now')]]} size={72} />
      <NL cx={660} y={700} u={100} lo={-6} hi={6} start={-30} r={36}
        dots={Array.from({ length: 7 }, (_, i) => ({ v: -3 + i, k: 2.1, s: calm ? -30 : g(0, 'seven') + i * 6, col: VIO, q: true, bob: 10 }))} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} calm />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3), L3 = at(scene, 2);
  const end = lineEnd(scene, 3);
  const cx = 1250, u = 90, y = 700;
  const dots: Dot[] = [
    ...[0, 1, 2].map((k) => ({ v: -4, k, s: w(0, 'three copies') + k * 10, col: GRN })),
    ...[0, 1, 2, 3].map((k) => ({ v: 3, k, s: w(0, 'four copies') + k * 10, col: VIO })),
  ];
  return (
    <>
      <NL cx={cx} y={y} u={u} lo={-6} hi={5} start={-30} dots={dots} />
      <Chip x={cx} y={150} center soft color={AMB} start={w(0, 'even')} end={L3} size={52}>most even split</Chip>
      <Chip x={cx} y={250} center color={VIO} start={w(0, 'four copies')} end={L3} size={56}>3 + 4</Chip>
      <Brk cx={cx} u={u} a={-4} b={3} y={430} start={w(1, 'd is')} />
      <EqSplit x={60} y={190} parts={[[T`3 \times (-4) + 4 \times 3 =`, w(1, 'sum')], [T`0`, w(1, 'zero')]]} lastColor={OK} size={56} />
      <Label x={cx - 0.5 * u} y={350} start={w(1, 'seven')} size={56} weight={900}><Tex tex="D = 7" size={56} /></Label>
      <EqSplit x={60} y={290} parts={[[T`48`, w(1, 'forty-eight')], [T`+ 36`, w(1, 'thirty-six')], [T`= 84`, w(1, 'eighty-four')]]} size={56} />
      <EqSplit x={60} y={390} parts={[[T`12`, w(2, 'twelve')], [T`= 84 \div 7`, w(2, 'seventh')]]} size={56} />
      <EqSplit x={60} y={490} end={L4} parts={[[T`D^2 = \dfrac{1}{7} \times`, w(2, 'one seventh')], [T`49`, w(2, 'forty-nine')], [T`= ?`, w(2, 'which is')]]} size={56} />
      <EqSplit x={60} y={490} parts={[[T`D^2 = \dfrac{1}{7} \times 49 =`, L4], [T`7`, L4]]} lastColor={OK} size={56} />
      <Chip x={1620} y={230} center color={OK} start={L4} size={80}>D² = 7</Chip>
      <Confetti x={1620} y={330} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  return (
    <>
      <Label x={960} y={220} start={w(0, 'fixed')} end={L2} size={72} weight={900}>Fixed sum of squares</Label>
      <Chip x={960} y={400} center start={w(0, 'push the')} end={L2} color={GRN} size={64}>push the numbers to both ends</Chip>
      <Label x={960} y={230} start={w(1, 'most')} end={L3 + 400} size={72} weight={900} color={GRN}>Pick the most even split</Label>
      <EqSplit x={960} y={380} center end={L3 + 400} size={78} parts={[[W('5 numbers'), w(1, 'five')], [T`\to`, w(1, 'that\'s')], [W('2 and 3'), w(1, 'two')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Push them to the edges!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-push': Push,
  'sol1-splits': Splits,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Cedric's line-up squeezed from both ends. No answer, no choices.
export const Thumb: React.FC = () => {
  const u = 80, cx = 380, y = 470; // number line; Cedric's five numbers at -4, -1, 0, 2, 3
  const X = (v: number) => cx + v * u;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Squeeze', 'Them', <span key="u" style={{ color: RED }}>Closer?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 620 }}>
        <div style={{ position: 'absolute', left: 0, top: 10, display: 'flex', gap: 16 }}>
          <div style={{ background: '#fff', border: `5px solid ${GRN}`, color: GRN, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>sum = 0</div>
          <div style={{ background: '#fff', border: `5px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>squares = 30</div>
        </div>
        <svg width={680} height={620} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={10} y1={y} x2={670} y2={y} stroke={MET} strokeWidth={10} strokeLinecap="round" />
          {CED.map((v) => (
            <circle key={v} cx={X(v)} cy={y - 40} r={34} fill={v === -4 ? GRN : v === 3 ? VIO : BLU} />
          ))}
          <path d={`M${X(-4)} ${y + 40} v 24 H ${X(3)} v -24`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M${X(-4) - 20} 270 h 120 m -26 -28 l 28 28 l -28 28`} fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${X(3) + 20} 270 h -120 m 26 -28 l -28 28 l 28 28`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 0, width: 680, top: 575, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.ink }}>D = ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void fmt;
void gc;
void vc;
