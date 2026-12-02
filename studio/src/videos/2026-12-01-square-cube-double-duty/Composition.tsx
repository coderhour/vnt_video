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

export const SLUG = '2026-12-01-square-cube-double-duty';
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
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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


/** Frame of the nth spoken word `w` (exact words.json token) in line i of the scene. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (let k = 0; k < ws.length; k++) {
    if (ws[k][0] === w) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`word "${w}" not in line ${i} of ${s.id}`);
};

const PUR = (s: string) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- number line ----------
const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; ends: [number, number]; marks?: [number, number][]; end?: number }> = ({ x0, x1, y, lo, hi, start, ends, marks = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {[lo, hi].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, ends[i], 8) }}>{v}</div>
      ))}
      {marks.map(([v, s]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{v}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- the two test cards ----------
type Glow = 'sq' | 'cu' | null;
/** Compact row of the two tests and the limit pill (all text >= 48 px). */
const Cards: React.FC<{ sq?: string; cu?: string; glow?: Glow; okSq?: number; okCu?: number; start?: number; end?: number; y?: number; pill?: boolean }> = ({
  sq = T`12n = \square^2`, cu = T`18n = \square^3`, glow = null, okSq = INF, okCu = INF, start = 0, end = INF, y = 125, pill = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const card = (x: number, label: string, tex: string, on: boolean, ok: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 590, height: 104, boxSizing: 'border-box', background: '#fff', border: `6px solid ${on ? GRN : C.line}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', boxShadow: on ? `0 0 ${14 + 8 * Math.sin(f / 7)}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 50, fontWeight: 900, color: on ? GRN : C.muted }}>{label}</span>
      <Tex tex={tex} size={58} />
      {f >= ok && <span style={{ fontSize: 64, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.1, pop(f, ok))})` }}>✓</span>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {card(150, 'Square', sq, glow === 'sq', okSq)}
      {card(766, 'Cube', cu, glow === 'cu', okCu)}
      {pill && <div style={{ position: 'absolute', left: 1382, top: y, width: 390, height: 104, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={T`n < 10000`} size={56} />
      </div>}
    </div>
  );
};

/** Big version: the two tests with the purple "n = ?" tile between them. */
const BigCards: React.FC<{ sq: string; cu: string; sqAt: number; cuAt: number; pillAt: number; tag?: string; y?: number }> = ({ sq, cu, sqAt, cuAt, pillAt, tag, y = 330 }) => {
  const f = useCurrentFrame();
  const card = (x: number, label: string, tex: string, at0: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 700, height: 320, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, at0, 12), transform: `translateY(${(1 - ease(f, at0, 14)) * 20}px)` }}>
      <span style={{ fontSize: 64, fontWeight: 900, color: GRN }}>{label}</span>
      <Tex tex={tex} size={96} />
    </div>
  );
  return (
    <>
      {card(100, 'Square test', sq, sqAt)}
      {card(1120, 'Cube test', cu, cuAt)}
      <div style={{ position: 'absolute', left: 860, top: y + 80, width: 200, height: 160, boxSizing: 'border-box', borderRadius: 30, background: VT, border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 6, 12) }}>
        <Tex tex={T`${vc('n')} = ${vc('?')}`} size={60} />
      </div>
      {tag && <Chip x={960} y={y - 80} center start={6} color={VIO} soft size={52}>{tag}</Chip>}
      <div style={{ position: 'absolute', left: 960, top: y + 390, transform: `translateX(-50%) scale(${pop(f, pillAt)})`, opacity: ease(f, pillAt, 8), background: '#fff', border: `6px solid ${C.line}`, borderRadius: 999, padding: '6px 54px' }}>
        <Tex tex={T`n < 10000`} size={72} />
      </div>
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; a?: [number, number]; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, a = [12, 18], m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many positive integers <V>n</V> {mk(m3, 'less than 10000')} make {mk(m1, <><Tex tex={`${a[0]}n`} size={sz} /> a perfect square</>)} and {mk(m2, <><Tex tex={`${a[1]}n`} size={sz} /> a perfect cube</>)}?
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '5'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- k strip ----------
const KStrip: React.FC<{ x: number; y: number; tw?: number; th?: number; appear?: number[]; green?: Record<number, number>; dimAt?: number }> = ({ x, y, tw = 90, th = 84, appear, green = {}, dimAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const k = i + 1;
        const s = appear ? appear[i] : 0;
        if (f < s) return null;
        const g = green[k] !== undefined && f >= green[k];
        const dim = f >= dimAt && green[k] === undefined;
        return (
          <div key={k} style={{ position: 'absolute', left: x + i * (tw + 8), top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
            background: g ? OK : '#fff', color: g ? '#fff' : C.ink, border: `5px solid ${g ? OK : '#cfd4e2'}`, opacity: ease(f, s, 6) * (dim ? 0.3 : 1), transform: `scale(${Math.min(1.1, pop(f, g ? green[k] : s))})` }}>
            {k}
          </div>
        );
      })}
    </>
  );
};

const Dots: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: `repeat(${n}, 30px)`, gap: 8, opacity: ease(f, start, 10) }}>
      {Array.from({ length: n * n }, (_, i) => <div key={i} style={{ width: 30, height: 30, borderRadius: '50%', background: GRN, opacity: ease(f, start + (i % n) * 2 + Math.floor(i / n) * 2, 6) }} />)}
    </div>
  );
};
const Blocks: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 220, opacity: ease(f, start, 10) }}>
      {L.map((z) => L.map((r) => L.map((c) => (
        <div key={`${z}${r}${c}`} style={{ position: 'absolute', left: c * 56 + z * 20, top: r * 56 + (2 - z) * 20, width: 52, height: 52, boxSizing: 'border-box', borderRadius: 8, background: [GRN, '#3fd6a0', '#9be9cf'][z], border: '3px solid #fff', zIndex: z, opacity: ease(f, start + z * 8 + r * 2 + c, 6) }} />
      ))))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <BigCards sq={T`12n = \square^2`} cu={T`18n = \square^3`} sqAt={wd(scene, 0, 'square')} cuAt={wd(scene, 0, 'cube')} pillAt={wd(scene, 0, 'ten')} tag="Basil" />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wd(scene, 2, w));
  return (
    <>
      <Cards />
      <QCard y={280} w={1800} sz={50} m1={wd(scene, 1, 'perfect')} m2={wd(scene, 1, 'perfect', 1)} m3={wd(scene, 2, 'less')} />
      <ChoiceRow x={120} y={560} size={56} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={340} size={48} />
      <Label x={100} y={480} center={false} size={52} color={GRN} start={wd(scene, 0, 'square')}>perfect square</Label>
      <EqSplit x={100} y={560} parts={[[T`6 \times 6 =`, wd(scene, 0, 'thirty-six')], [T`36`, wd(scene, 0, 'thirty-six')]]} size={72} lastColor={GRN} />
      <Dots x={560} y={500} n={6} start={wd(scene, 0, 'six')} />
      <Label x={1020} y={480} center={false} size={52} color={VIO} start={wd(scene, 1, 'cube')}>perfect cube</Label>
      <EqSplit x={1020} y={560} parts={[[T`3 \times 3 \times 3 =`, wd(scene, 1, 'twenty-seven')], [T`27`, wd(scene, 1, 'twenty-seven')]]} size={72} lastColor={VIO} />
      <Blocks x={1620} y={500} start={wd(scene, 1, 'three')} />
      <Chip x={960} y={700} center start={wd(scene, 1, 'same')} color={GRN} soft size={52}>same n, both tests</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list the cubes ----------
const Cubes: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const cand = Array.from({ length: 9 }, (_, i) => w(6, 'one') + i * 5);
  return (
    <>
      <Cards glow="cu" />
      {/* L1-L2 */}
      <Eq x={100} y={270} start={w(0, 'eighteen')} tex={T`18n = \square^3`} size={64} />
      <Eq x={100} y={355} start={w(1, 'eighteen')} tex={T`18 = 2 \times 3 \times 3`} size={64} />
      <Chip x={1040} y={270} start={w(1, 'two', 1)} end={L6} color={GRN} soft size={50}>has a 2</Chip>
      <Chip x={1380} y={270} start={w(1, 'three', 2)} end={L6} color={VIO} soft size={50}>has a 3</Chip>
      {/* L3 */}
      <Card x={1000} y={380} w={820} h={265} start={w(2, 'if')} end={L6} color={VIO} />
      <Label x={1030} y={395} center={false} w={760} size={48} start={w(2, 'if')} end={L6}>a prime that divides a cube divides the number being cubed</Label>
      <Chip x={1060} y={535} start={w(2, 'two')} end={L6} color={GRN} size={48}>2</Chip>
      <Chip x={1180} y={535} start={w(2, 'three')} end={L6} color={VIO} size={48}>3</Chip>
      {/* L4 */}
      <Eq x={100} y={445} start={w(3, 'six', 1)} tex={T`18n = (${vc('6k')})^3`} size={64} />
      <EqSplit x={100} y={530} parts={[[T`(6k)^3 =`, w(3, 'cubed', 0, 4)], [T`216k^3`, w(3, 'sixteen')]]} size={64} />
      {/* L5 */}
      <Eq x={100} y={615} start={w(4, 'divide')} tex={T`216 \div 18 = 12`} size={64} />
      <div style={{ position: 'absolute', left: 100, top: 705 }}>
        <Chip x={0} y={0} start={w(4, 'twelve')} color={VIO} soft size={56}><Tex tex={T`n = 12k^3`} size={64} color={VIO} /></Chip>
      </div>
      <PillPulse x={560} y={705} start={w(4, 'ten')} end={L6} />
      {/* L6 */}
      <EqSplit x={1000} y={280} parts={[[T`12 \times 9^3 =`, w(5, 'twelve')], [T`8748`, w(5, 'forty-eight')]]} size={60} />
      <Chip x={1000} y={370} start={w(5, 'forty-eight')} color={OK} size={48}>under 10000 ✓</Chip>
      <EqSplit x={1000} y={480} parts={[[T`12 \times 10^3 =`, w(5, 'twelve', 1)], [T`12000`, w(5, 'twelve', 2)]]} size={60} />
      <Chip x={1000} y={570} start={w(5, 'too')} color={RED} size={48}>&gt; 10000, too big</Chip>
      {/* L7 */}
      <KStrip x={940} y={690} appear={cand} />
      <Chip x={1390} y={785} center start={w(6, 'nine', 1)} color={GRN} size={52}>9 candidates</Chip>
    </>
  );
};
const PillPulse: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.sin(Math.PI * Math.min(1, (f - start) / 30));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: '#fff', border: `6px solid ${p > 0.05 ? AMB : C.line}`, borderRadius: 999, padding: '4px 36px', transform: `scale(${1 + 0.12 * p})`, opacity: ease(f, start, 6) }}>
      <Tex tex={T`n < 10000`} size={56} />
    </div>
  );
};

// ---------- solution 1: the square test ----------
const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L7 = at(scene, 6), L8 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const sqTiles = { 1: w(4, 'one', 1), 4: w(4, 'four'), 9: w(4, 'nine', 1) };
  const chips: [string, number][] = [['12', w(4, 'twelve')], ['768', w(4, 'sixty-eight')], ['8748', w(4, 'thousand')]];
  const pulse = f >= L7 && f < L8 ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L7) / 40))) : 1;
  return (
    <>
      <Cards glow="sq" okSq={w(5, 'squared')} okCu={w(5, 'cubed')} />
      <KStrip x={100} y={262} green={sqTiles} dimAt={w(4, 'squares')} />
      <EqSplit x={100} y={372} parts={[[T`12n = 12 \times 12k^3`, w(0, 'twelve')]]} size={60} />
      <Eq x={100} y={457} start={w(0, 'hundred')} tex={T`12n = 144k^3`} size={60} />
      <Eq x={100} y={542} start={w(1, 'hundred')} tex={T`144 = 12 \times 12`} size={60} />
      <Chip x={640} y={547} start={w(1, 'square')} color={OK} size={48}>square</Chip>
      <Chip x={1000} y={372} start={w(1, 'cubed')} end={w(4, 'one', 1)} color={VIO} soft size={50}><Tex tex={T`k^3`} size={56} color={VIO} /> must be a square ?</Chip>
      <Eq x={100} y={627} start={w(2, 'cubed')} tex={T`k^3 = k^2 \times k`} size={60} />
      <Chip x={620} y={632} start={w(2, 'squared')} color={OK} size={48}><Tex tex={T`k^2`} size={52} color="#fff" /> square</Chip>
      <Chip x={100} y={715} start={w(3, 'so')} color={GRN} soft size={50}><Tex tex={T`k^3`} size={54} color={GRN} /> is a square exactly when <Tex tex={T`k`} size={54} color={GRN} /> is</Chip>
      {/* L5 */}
      {/* L6 */}
      <Win from={w(5, 'check')} to={L8}>
        <EqSplit x={1000} y={480} parts={[[T`12 \times 12 =`, w(5, 'twelve', 1)], [T`144`, w(5, 'forty-four')]]} size={56} />
        <Eq x={1000} y={560} start={w(5, 'squared')} tex={T`144 = 12^2`} size={56} color={OK} />
        <EqSplit x={1000} y={640} parts={[[T`18 \times 12 =`, w(5, 'eighteen')], [T`216`, w(5, 'sixteen')]]} size={56} />
        <Eq x={1000} y={720} start={w(5, 'cubed')} tex={T`216 = 6^3`} size={56} color={OK} />
      </Win>
      {/* L7 */}
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '1250px 412px', transform: `scale(${pulse})` }}>
        {chips.map(([t, s], i) => (
          <Chip key={t} x={1000 + i * 190} y={372} start={s} color={OK} size={56}>{t}</Chip>
        ))}
      </div>
      <Chip x={1700} y={560} center start={w(6, 'so')} end={L8} color={AMB} size={100}>?</Chip>
      {/* L8 */}
      <Confetti x={1450} y={615} start={end} seed={3} />
      <Badge x={1450} y={615} value="3" start={end} />
      <ChoiceRow x={1000} y={780} size={48} start={L8} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the twos and threes ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L5 = at(scene, 6);
  return (
    <>
      <Win from={0} to={L5}>
        <EqSplit x={100} y={250} parts={[[T`12 = 2^2 \times 3`, w(0, 'twelve')]]} size={60} />
        <EqSplit x={1000} y={250} parts={[[T`18 = 2 \times 3^2`, w(0, 'eighteen')]]} size={60} />
        <Label x={100} y={345} center={false} size={52} color={GRN} start={w(1, 'twos')}>twos</Label>
        <Label x={1000} y={345} center={false} size={52} color={VIO} start={w(3, 'threes')}>threes</Label>
        {/* L2 */}
        <EqSplit x={100} y={420} parts={[[T`12n:\; ${vc('x')} + 2`, w(1, 'plus')]]} size={58} />
        <Chip x={500} y={425} start={w(1, 'even')} color={GRN} soft size={48}>even</Chip>
        <Chip x={100} y={510} start={w(1, 'even', 1)} color={GRN} soft size={48}><Tex tex={T`${vc('x')}`} size={52} color={GRN} /> is even</Chip>
        {/* L3 */}
        <EqSplit x={100} y={618} parts={[[T`18n:\; ${vc('x')} + 1`, w(2, 'plus')]]} size={58} />
        <Chip x={500} y={623} start={w(2, 'multiple')} color={VIO} soft size={48}>multiple of 3</Chip>
        <NumLine x0={100} x1={900} y={775} lo={0} hi={15} start={w(2, 'two')} ends={[INF, INF]}
          marks={[[2, w(2, 'two')], [8, w(2, 'eight')], [14, w(2, 'fourteen')]]} />
        {/* L4 */}
        <EqSplit x={1000} y={420} parts={[[T`12n:\; ${vc('y')} + 1`, w(3, 'plus')]]} size={58} />
        <Chip x={1400} y={425} start={w(3, 'even')} color={GRN} soft size={48}>even</Chip>
        <EqSplit x={1000} y={520} parts={[[T`18n:\; ${vc('y')} + 2`, w(3, 'plus', 1)]]} size={58} />
        <Chip x={1400} y={525} start={w(3, 'multiple')} color={VIO} soft size={48}>multiple of 3</Chip>
        {/* L4b */}
        <Chip x={1000} y={620} start={w(5, 'other')} color={AMB} soft size={48}>other primes: multiple of 6</Chip>
        <NumLine x0={1000} x1={1800} y={775} lo={0} hi={15} start={w(4, 'one')} ends={[INF, INF]}
          marks={[[1, w(4, 'one')], [7, w(4, 'seven')], [13, w(4, 'thirteen')]]} />
      </Win>
      {/* L5 */}
      <EqSplit x={100} y={270} parts={[[T`n = 2^2 \times 3`, w(6, 'two')], [T`{}\times t^6`, w(6, 'sixth')]]} size={64} />
      <Chip x={100} y={370} start={w(6, 'twelve', 1)} color={VIO} soft size={56}><Tex tex={T`n = 12t^6`} size={64} color={VIO} /></Chip>
      {/* L6 */}
      <Eq x={100} y={520} start={w(7, 'one')} tex={T`1^6 = 1`} size={64} />
      <Eq x={560} y={520} start={w(7, 'sixty-four')} tex={T`2^6 = 64`} size={64} />
      <Eq x={1060} y={520} start={w(7, 'twenty-nine')} tex={T`3^6 = 729`} size={64} color={OK} />
      <EqSplit x={1560} y={520} parts={[[T`4^6`, w(7, 'four')]]} size={64} />
      <Chip x={1560} y={620} start={w(7, 'too')} color={RED} size={48}>too big</Chip>
      {/* L7 */}
      <Chip x={960} y={740} center start={w(8, 'huge')} color={GRN} soft size={52}>huge limit: sixth powers grow fast</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const val = (x: number, y: number, t: string, s: number, color: string, end = INF, size = 56) => (
    <Chip x={x} y={y} start={s} end={end} color={color} size={size}>{t}</Chip>
  );
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A  1', w(0, 'a'), L(1))}
      {hdr('B  2', w(1, 'b'), L(3))}
      {hdr('D  4', w(3, 'd'), L(5))}
      {hdr('E  5', w(5, 'e'), INF)}
      {/* A */}
      {val(150, 330, '12', w(0, 'twelve'), OK, L(1))}
      <Label x={380} y={340} center={false} size={50} color={C.muted} start={w(0, 'smallest')} end={L(1)}>the smallest</Label>
      <Label x={150} y={470} center={false} size={52} color={RED} start={w(0, 'stopped')} end={L(1)}>stopped here</Label>
      {/* B */}
      {val(150, 330, '12', w(1, 'two'), OK, L(3))}
      {val(360, 330, '768', w(1, 'sixty-eight'), OK, L(3))}
      <Chip x={640} y={330} start={w(1, 'stops')} end={w(1, 'thousand')} color={C.muted} size={56}>8748</Chip>
      <Chip x={640} y={330} start={w(1, 'thousand')} end={L(3)} color={OK} size={56}>8748</Chip>
      <Label x={940} y={340} center={false} size={50} color={RED} start={w(1, 'thousand')} end={L(3)}>missed!</Label>
      <EqSplit x={150} y={470} end={L(3)} parts={[[T`12 \times 729 =`, w(2, 'seven')], [T`8748`, w(2, 'ten')]]} size={60} />
      <Eq x={150} y={570} start={w(2, 'under')} end={L(3)} tex={T`8748 < 10000`} size={60} color={OK} />
      {/* D */}
      {val(150, 330, '12', w(3, 'four'), OK, L(5))}
      {val(360, 330, '768', w(3, 'four'), OK, L(5))}
      {val(640, 330, '8748', w(3, 'four'), OK, L(5))}
      <Chip x={960} y={330} start={w(3, 'also')} end={L(5)} color={RED} size={56}>an extra one</Chip>
      <EqSplit x={150} y={470} end={L(5)} parts={[[T`12 \times 4096 =`, w(3, 'twelve')], [T`49152`, w(3, 'forty-nine')]]} size={60} />
      <Eq x={150} y={570} start={w(4, 'way')} end={L(5)} tex={T`${rc('49152')} > 10000`} size={60} />
      <Strike x={140} y={227} w={200} start={w(4, 'out')} end={L(5)} />
      {/* E */}
      <EqSplit x={150} y={330} parts={[[T`${vc('t')} = 5`, w(6, 'five')]]} size={64} />
      <EqSplit x={150} y={420} parts={[[T`12 \times 5^6`, w(6, 'twelve')]]} size={60} />
      <Chip x={150} y={520} start={w(6, 'hundred')} color={RED} size={52}>over 180,000</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <BigCards sq={T`3n = \square^2`} cu={T`2n = \square^3`} sqAt={wd(scene, 0, 'perfect')} cuAt={wd(scene, 0, 'cube')} pillAt={wd(scene, 1, 'ten')} y={370} />
    <Chip x={960} y={190} center start={wd(scene, 1, 'how')} color={GRN} size={64}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Cards sq={T`3n = \square^2`} cu={T`2n = \square^3`} y={265} pill={false} />
    <QCard w={1240} sz={48} y={430} a={[3, 2]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L4 = at(scene, 3), L6 = at(scene, 6);
  const end = lineEnd(scene, 7);
  return (
    <>
      <Cards sq={T`3n = \square^2`} cu={T`2n = \square^3`} glow={f < L4 ? 'cu' : 'sq'} />
      <Win from={0} to={L4}>
        {/* L1 */}
        <Eq x={100} y={270} start={w(0, 'two')} tex={T`2n = (2${vc('p')})^3`} size={60} />
        <Eq x={100} y={350} start={w(0, 'eight')} tex={T`(2p)^3 = 8p^3`} size={60} />
        <Chip x={100} y={435} start={w(0, 'four')} color={VIO} soft size={56}><Tex tex={T`n = 4p^3`} size={60} color={VIO} /></Chip>
        {/* L2 */}
        <Eq x={100} y={560} start={w(1, 'four')} tex={T`4p^3 < 10000`} size={60} />
        <Eq x={100} y={640} start={w(1, 'two')} tex={T`p^3 < 2500`} size={60} />
        <Chip x={100} y={725} start={w(1, 'thirteen')} color={GRN} size={52}><Tex tex={T`p \le 13`} size={56} color="#fff" /></Chip>
        {/* L3 */}
        <Eq x={1000} y={270} start={w(2, 'three')} tex={T`3n = 12p^3`} size={60} />
        <Eq x={1000} y={350} start={w(2, 'four')} tex={T`12p^3 = 4 \times 3p^3`} size={60} />
      </Win>
      <Win from={L4} to={L6}>
        <Eq x={100} y={270} start={L4} tex={T`12p^3 = 4 \times 3p^3`} size={60} />
        <Chip x={100} y={370} start={w(3, 'square')} color={OK} size={50}>4 is a square</Chip>
        <Chip x={100} y={470} start={w(3, 'three')} color={VIO} soft size={50}><Tex tex={T`3p^3`} size={54} color={VIO} /> must be a square</Chip>
        {/* L5 */}
        <Eq x={1000} y={270} start={at(scene, 4)} tex={T`3p^3 = 3p \times p^2`} size={60} />
        <Label x={1000} y={380} center={false} size={50} color={C.muted} start={w(5, 'then')}>p =</Label>
        <Chip x={1150} y={375} start={w(5, 'three', 1)} color={OK} size={56}>3</Chip>
        <Chip x={1300} y={375} start={w(5, 'twelve')} color={OK} size={56}>12</Chip>
        <Chip x={1470} y={375} start={w(5, 'twenty-seven')} color={RED} size={56}>27</Chip>
        <Label x={1000} y={470} center={false} size={48} color={C.muted} start={w(5, 'three', 1)}>3 × 1, 3 × 4, 3 × 9</Label>
        <Label x={1470} y={480} center={false} size={50} color={RED} start={w(5, 'past')}>past 13</Label>
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={100} y={280} parts={[[T`4 \times 3^3 =`, w(6, 'four')], [T`108`, w(6, 'eight')]]} size={64} />
        <EqSplit x={100} y={400} parts={[[T`4 \times 12^3 =`, w(6, 'four', 1)], [T`6912`, w(6, 'twelve', 1)]]} size={64} />
        <Chip x={100} y={540} start={w(6, 'eight')} color={OK} size={60}>108</Chip>
        <Chip x={360} y={540} start={w(6, 'twelve', 1)} color={OK} size={60}>6912</Chip>
        <Chip x={680} y={540} start={w(6, 'many')} color={AMB} size={60}>how many?</Chip>
      </Win>
      <Confetti x={1550} y={450} start={end} seed={7} />
      <Badge x={1550} y={450} value="2" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  return (
    <>
      <Label x={960} y={240} start={w(0, 'fixed')} end={L2} size={72} weight={900}>n = fixed part × a power</Label>
      <Label x={960} y={350} start={w(0, 'count')} end={L2} size={60} weight={800} color={C.muted}>count the powers under the limit</Label>
      <Label x={960} y={260} start={w(1, 'sixth')} end={L3 + 400} size={72} weight={900} color={GRN}>square AND cube = sixth power</Label>
      <Label x={960} y={370} start={w(1, 'pass')} end={L3 + 400} size={60} weight={800}>pass one test, then check the other</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cubes': Cubes,
  'sol1-squares': Squares,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two tests and the n tile. No answer, no choices.
export const Thumb: React.FC = () => {
  const card = (label: string, tex: string) => (
    <div style={{ width: 620, height: 150, boxSizing: 'border-box', background: '#fff', border: `7px solid ${GRN}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>
      <span style={{ fontSize: 52, fontWeight: 900, color: GRN }}>{label}</span>
      <Tex tex={tex} size={64} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Under', <span key="u" style={{ color: RED }}>10,000?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        {card('Square', T`12n = \square^2`)}
        <div style={{ background: VT, border: `7px solid ${VIO}`, borderRadius: 30, padding: '4px 44px' }}>
          <Tex tex={T`${vc('n')} = ${vc('?')}`} size={88} />
        </div>
        {card('Cube', T`18n = \square^3`)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
