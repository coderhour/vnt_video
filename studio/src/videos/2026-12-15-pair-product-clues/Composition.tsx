import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';
import WORDS from './words.json';

export const SLUG = '2026-12-15-pair-product-clues';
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
const BLU = C.blue;
const CLC = [BLU, GRN, AMB]; // clue 1 / 2 / 3 glow colours

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const k = ws.findIndex((w) => w[0] === after);
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + 1;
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

/** Colour every variable a-d in a KaTeX string brand purple (skips \commands). */
const P = (tex: string) => tex.replace(/\\[a-zA-Z]+|[a-d]/g, (m) => (m.startsWith('\\') ? m : T`\textcolor{#7b61ff}{${m}}`));
const px = (tex: string, size = 60, color: string = C.ink) => <Tex tex={P(tex)} size={size} color={color} />;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number, number?];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX (letters a-d turn purple). Third value = frame it glows. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; start?: number; end?: number; scaleIn?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF, scaleIn = 0,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 0, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${1 + scaleIn * (1 - ease(f, first, 14))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, hot], i) => {
        const h = hot !== undefined && f >= hot && f < hot + 45 ? 1 : 0;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink, borderRadius: 14, padding: 0, background: h ? 'rgba(245,159,10,0.28)' : 'transparent' }}>
            {typeof t === 'string' ? <Tex tex={P((/^\s*([+\-=]|\\times|\\to(?![a-z]))/.test(t) ? '{}' : '') + t + (/([+\-=]|\\times|\\to)\s*$/.test(t) ? '{}' : ''))} size={size} color={color} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = 28, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: `6px ${pad}px`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', opacity: 1 - ease(f, end - 7, 7) }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Fixed-size box (border `color`), used for brackets/braces. */
const Brace: React.FC<{ x: number; y: number; len: number; vertical?: boolean; start: number; color?: string }> = ({ x, y, len, vertical = false, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return vertical ? (
    <div style={{ position: 'absolute', left: x, top: y, width: 18, height: len * p, borderLeft: `6px solid ${color}`, borderTop: `6px solid ${color}`, borderBottom: `6px solid ${color}`, borderRadius: '8px 0 0 8px' }} />
  ) : (
    <div style={{ position: 'absolute', left: x, top: y, height: 18, width: len * p, borderLeft: `6px solid ${color}`, borderRight: `6px solid ${color}`, borderBottom: `6px solid ${color}`, borderRadius: '0 0 8px 8px' }} />
  );
};

// ---------- the four hidden numbers ----------
const TW = 120, TH = 190, TG = 14;
const TILES_W = 4 * TW + 3 * TG;
const Tiles: React.FC<{ x: number; y: number; scale?: number; start?: number; end?: number; fill?: Record<number, [string, number]>; shimmer?: boolean }> = ({
  x, y, scale = 1, start = 0, end = INF, fill = {}, shimmer = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: TG, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {['a', 'b', 'c', 'd'].map((l, i) => {
        const fl = fill[i];
        const filled = fl !== undefined && f >= fl[1];
        const glow = shimmer ? 6 + 8 * Math.sin(f / 6 + i) : 0;
        return (
          <div key={i} style={{ width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, background: VT, border: `6px solid ${VIO}`, boxShadow: `0 0 ${glow}px ${VIO}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 100, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: 1 }}>{l}</div>
            <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.05, color: filled ? OK : C.muted, transform: filled ? `scale(${Math.min(1.1, pop(f, fl![1]))})` : undefined }}>{filled ? fl![0] : '?'}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the three clues ----------
const CLUES = ['ab + cd = 38', 'ac + bd = 34', 'ad + bc = 43'];
const CLUES2 = ['ab + cd = 27', 'ac + bd = 18', 'ad + bc = 22'];
const ClueStack: React.FC<{ x: number; y: number; size?: number; w?: number; clues?: string[]; accent?: string; glow?: [number, number, number?][]; tick?: number; starts?: number[]; end?: number }> = ({
  x, y, size = 56, w = 500, clues = CLUES, accent = C.line, glow = [], tick = INF, starts = [0, 0, 0], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const h = size * 1.4;
  return (
    <>
      {clues.map((c, i) => {
        const on = glow.some(([k, s, e = INF]) => k === i && f >= s && f < e);
        const col = on ? CLC[i] : accent;
        const tk = f >= tick;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * (h + 10), width: w, height: h, boxSizing: 'border-box', background: on ? 'rgba(255,255,255,1)' : C.card, border: `5px solid ${col}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 16, padding: '0 16px', boxShadow: on ? `0 0 22px ${CLC[i]}` : '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, starts[i], 10), opacity: ease(f, starts[i], 10) * (1 - ease(f, end - 7, 7)) }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: CLC[i], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</div>
            <div style={{ whiteSpace: 'nowrap' }}>{px(c, size)}</div>
            {tk && <div style={{ marginLeft: 'auto', fontSize: 56, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.15, pop(f, tick))})` }}>✓</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card + the five value chips (no letters A-E: a, b, c, d are the unknowns) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({
  x = 60, y = 140, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF,
}) => {
  const f = useCurrentFrame();
  const tz = Math.max(sz, 56);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 10) }}>
      <div style={{ whiteSpace: 'nowrap' }}>{mk(m1, <>Positive integers {px('a, b, c', tz)} and {px('d', tz)} satisfy</>)}</div>
      <div style={{ whiteSpace: 'nowrap', display: 'flex', gap: 36, justifyContent: 'center' }}>
        {mk(m2, px('ab + cd = 38,', tz))}
        {mk(m3, px('ac + bd = 34,', tz))}
        {mk(m4 === INF ? INF : m4, px('ad + bc = 43.', tz))}
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>{mk(INF, <>What is {px('a + b + c + d', tz)}?</>)}</div>
    </div>
  );
};
const CHOICES = ['9', '12', '15', '17', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tiles x={570} y={150} scale={1.5} shimmer />
      <Chip x={1430} y={240} start={0} color={GRN} soft size={52}>Inez</Chip>
      <Chip x={960} y={470} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess the total!</Chip>
      {CLUES.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 100 + i * 580, top: 600, width: 560, height: 120, boxSizing: 'border-box', background: C.card, border: `5px solid ${CLC[i]}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `rotate(${(i - 1) * 3}deg)`, ...fadeUp(f, 10 + i * 8, 12) }}>
          {px(c, 64)}
        </div>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 18);
  const pulses = sq(scene, 4, 'nine twelve fifteen seventeen eighteen');
  return (
    <>
      <Tiles x={570 + (764 - 570) * k} y={150 + (620 - 150) * k} scale={1.5 - 0.75 * k} />
      <QCard w={1800} sz={56} start={14} m1={wf(scene, 1, 'positive')} m2={wf(scene, 2, 'a')} m3={wf(scene, 2, 'a', 0, 0, 1)} m4={wf(scene, 3, 'a')} />
      <ChoiceRow x={120} y={460} size={56} start={16} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={420} size={48} />
      <Chip x={100} y={520} start={wf(scene, 0, 'four')} color={GRN} soft size={52}>4 unknowns · 3 clues</Chip>
      <Chip x={800} y={520} start={wf(scene, 0, 'too')} color={RED} soft size={52}>too few?</Chip>
      <Tiles x={1500 - (TILES_W * 0.65) / 2} y={560} scale={0.65} start={l2} />
      <Brace x={1500 - (TILES_W * 0.65) / 2} y={560 + TH * 0.65 + 8} len={TILES_W * 0.65} start={wf(scene, 1, 'only')} />
      <Label x={1500} y={560 + TH * 0.65 + 40} center start={wf(scene, 1, 'only')} size={52}>we need only {px('a + b + c + d', 56)}</Label>
      <div style={{ position: 'absolute', opacity: f < 0 ? 0 : 0 }} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} y={140} />
    <ChoiceRow x={60} y={430} size={48} />
    <Tiles x={100} y={560} scale={0.75} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: add clues in pairs ----------
const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const X0 = 1000, Y0 = 400, a = 170, b = 130, c = 290, d = 350;
  const [ta, tb, tc, td] = sq(scene, 2, 'a b c d', 'rectangle');
  const tf = sq(scene, 2, 'pieces are exactly those');
  const [t1, t2, t3, t4] = sq(scene, 1, 'c d c d');
  const cells: { x: number; y: number; w: number; h: number; t: string; s: number }[] = [
    { x: X0, y: Y0, w: c, h: a, t: 'ac', s: tf[0] },
    { x: X0 + c, y: Y0, w: d, h: a, t: 'ad', s: tf[1] },
    { x: X0, y: Y0 + a, w: c, h: b, t: 'bc', s: tf[2] },
    { x: X0 + c, y: Y0 + a, w: d, h: b, t: 'bd', s: tf[3] },
  ];
  const fills = [GRN, AMB, AMB, GRN];
  const green = f >= w(3, 'whole');
  return (
    <>
      <ClueStack x={60} y={130} glow={[[1, w(0, 'two')], [2, w(0, 'three')]]} />
      {/* L1: the two sums */}
      <EqSplit x={620} y={150} end={L2} parts={[[T`34`, w(0, 'thirty-four')], [T`+ 43`, w(0, 'forty-three')], [T`= 77`, w(0, 'seventy-seven')]]} />
      <EqSplit x={620} y={230} end={L3} parts={[[T`ac`, t1, tf[0]], [T`+ ad`, t2, tf[1]], [T`+ bc`, t3, tf[2]], [T`+ bd`, t4, tf[3]], [T`= 77`, w(1, 'seventy-seven')]]} />
      {/* L3: area model */}
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, w(2, 'rectangle'), 10) }}>
        {cells.map((cl, i) => {
          const on = f >= cl.s;
          return (
            <div key={i} style={{ position: 'absolute', left: cl.x, top: cl.y, width: cl.w, height: cl.h, boxSizing: 'border-box', border: `5px solid ${green ? OK : '#b8bfd0'}`, background: on ? fills[i] + '33' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {on && <div style={{ transform: `scale(${Math.min(1.1, pop(f, cl.s))})` }}>{px(cl.t, 64)}</div>}
            </div>
          );
        })}
      </div>
      <Label x={X0 - 60} y={Y0 + a / 2 - 38} center start={ta} size={64}>{px('a', 64)}</Label>
      <Label x={X0 - 60} y={Y0 + a + b / 2 - 38} center start={tb} size={64}>{px('b', 64)}</Label>
      <Label x={X0 + c / 2} y={Y0 - 82} center start={tc} size={64}>{px('c', 64)}</Label>
      <Label x={X0 + c + d / 2} y={Y0 - 82} center start={td} size={64}>{px('d', 64)}</Label>
      <Brace x={X0 - 118} y={Y0} len={a + b} vertical start={w(2, 'tall')} />
      <Label x={X0 - 140 - 170} y={Y0 + (a + b) / 2 - 38} start={w(2, 'tall')} size={60}>{px('a + b', 60)}</Label>
      <Brace x={X0} y={Y0 + a + b + 10} len={c + d} start={w(2, 'wide')} />
      <Label x={X0 + (c + d) / 2} y={Y0 + a + b + 46} center start={w(2, 'wide')} size={60}>{px('c + d', 60)}</Label>
      {/* L4: the product */}
      <EqSplit x={620} y={230} start={L3} scaleIn={0.12} parts={[[T`(a + b)`, w(3, 'b')], [T`(c + d)`, w(3, 'd')], [T`= 77`, w(3, 'seventy-seven')]]} />
    </>
  );
};

// ---------- solution 1: the other two pairs ----------
const SolMore: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tot = sq(scene, 3, 'all three products');
  const rows = [150, 340, 540];
  return (
    <>
      <ClueStack x={60} y={130} glow={[[0, w(0, 'one'), at(scene, 1)], [2, w(0, 'three'), at(scene, 1)], [0, w(2, 'one'), at(scene, 3)], [1, w(2, 'two'), at(scene, 3)]]} />
      <EqSplit x={620} y={rows[0]} parts={[[T`(a + b)(c + d) = 77`, 0]]} />
      <EqSplit x={620} y={250} parts={[[T`38`, w(0, 'thirty-eight')], [T`+ 43`, w(0, 'forty-three')], [T`= 81`, w(0, 'eighty-one')]]} />
      <EqSplit x={620} y={rows[1]} parts={[[T`(a + c)`, w(1, 'c')], [T`(b + d)`, w(1, 'd')], [T`= 81`, w(1, 'd', 0, 8)]]} />
      <EqSplit x={620} y={450} parts={[[T`38`, w(2, 'thirty-eight')], [T`+ 34`, w(2, 'thirty-four')], [T`= 72`, w(2, 'seventy-two')]]} />
      <EqSplit x={620} y={rows[2]} parts={[[T`(a + d)`, w(2, 'd', 0, 0, 0)], [T`(b + c)`, w(2, 'c')], [T`= 72`, w(2, 'c', 0, 8)]]} />
      {rows.map((y, k) => (
        <div key={k}>
          <Label x={1320} y={y - 6} start={tot[k]} size={52} color={VIO}>factors add to</Label>
          <Label x={1320} y={y + 52} start={w(3, 'a')} size={56}>{px('a + b + c + d', 56)}</Label>
        </div>
      ))}
      <Chip x={1180} y={680} start={w(3, 'same')} color={OK} size={56}>same total!</Chip>
    </>
  );
};

// ---------- solution 1: factor ----------
const SolFactor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 3);
  const fillAt = w(3, 'eighteen');
  const rk = sq(scene, 5, 'thirty eighty-two'); // 30 and 82 times
  const e18 = w(5, 'eighteen');
  return (
    <>
      <EqSplit x={120} y={170} parts={[[T`77 =`, w(0, 'seventy-seven')], [T`7 \times`, w(0, 'seven')], [T`11`, w(0, 'eleven')]]} />
      <EqSplit x={120} y={260} parts={[[T`77 =`, w(0, 'one')], [T`1 \times`, w(0, 'one')], [T`77`, w(0, 'seventy-seven', 0, 0, 1)]]} />
      <Strike x={110} y={298} w={420} start={w(1, 'out')} />
      <Label x={120} y={350} start={w(1, 'positive')} size={52}>{px('a + b', 56)} with {px('a', 56)}, {px('b', 56)} ≥ 1</Label>
      <Chip x={120} y={440} start={w(1, 'least')} color={GRN} soft size={52}>each factor ≥ 2</Chip>
      <EqSplit x={120} y={560} size={72} parts={[[T`7`, w(2, 'seven', 0, 0, 1)], [T`+ 11 =`, w(2, 'eleven', 0, 0, 1)]]} />
      {f >= w(2, 'which') && f < fillAt && <div style={{ position: 'absolute', left: 480, top: 565, width: 110, height: 90, border: `6px dashed ${VIO}`, borderRadius: 16, opacity: ease(f, w(2, 'which'), 8) }} />}
      <EqSplit x={490} y={560} size={72} parts={[[T`18`, fillAt]]} color={OK} />
      <ChoiceRow x={300} y={740} size={48} greenAt={end} />
      <Win from={end} to={L4}>
        <Confetti x={1450} y={380} start={end} seed={7} />
        <Badge x={1450} y={380} value="18" start={end} />
      </Win>
      <Chime start={end} />
      {/* L5: two checks */}
      <Win from={L4 - 4} to={L5}>
        <EqSplit x={1000} y={160} parts={[[T`81 =`, w(4, 'eighty-one')], [T`9 \times 9`, w(4, 'nine')]]} />
        <EqSplit x={1000} y={240} parts={[[T`9 + 9 =`, w(4, 'both')], [T`18 \checkmark`, w(4, 'eighteen')]]} />
        <EqSplit x={1000} y={360} parts={[[T`72 =`, w(4, 'seventy-two')], [T`6 \times 12`, w(4, 'six')]]} />
        <EqSplit x={1000} y={440} parts={[[T`6 + 12 =`, w(4, 'both')], [T`18 \checkmark`, w(4, 'eighteen')]]} />
      </Win>
      {/* L6: all pairs of 81 */}
      <Win from={L5 - 4}>
        <EqSplit x={1000} y={140} parts={[[T`1 \times 81`, w(5, 'pairs')]]} />
        <EqSplit x={1000} y={240} parts={[[T`3 \times 27`, w(5, 'pairs', 0, 10)]]} />
        <EqSplit x={1000} y={340} parts={[[T`9 \times 9`, w(5, 'pairs', 0, 20)]]} />
        <Chip x={1450} y={144} start={rk[1]} color={C.muted} size={56}>82</Chip>
        <Chip x={1450} y={244} start={rk[0]} color={C.muted} size={56}>30</Chip>
        <Chip x={1450} y={344} start={e18} color={OK} size={56}>18</Chip>
        <div style={{ position: 'absolute', left: 990, top: 332, width: 650, height: 86, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 22, opacity: ease(f, w(5, 'only'), 10) }} />
        <Label x={1000} y={470} start={w(5, 'matches')} size={52} color={OK}>same 18 as {px('7 + 11', 56)}</Label>
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const aFill = w(2, 'two');
  const lE = lineEnd(scene, 3);
  return (
    <>
      <ClueStack x={60} y={130} tick={w(3, 'clues')} />
      <Tiles x={620} y={140} scale={0.75} fill={{ 0: ['2', aFill], 1: ['5', w(3, 'five')], 2: ['7', w(3, 'seven')], 3: ['4', w(3, 'four')] }} />
      {/* L1 */}
      <EqSplit x={620} y={340} parts={[[T`a + b = 7`, w(0, 'seven')]]} />
      <EqSplit x={620} y={420} parts={[[T`a + c = 9`, w(0, 'nine')]]} />
      <EqSplit x={620} y={500} parts={[[T`a + d = 6`, w(0, 'six')]]} />
      <Win from={w(0, 'seven')} to={L2}>
        <Chip x={940} y={346} start={w(0, 'seven')} color={VIO} soft size={48}>from 77</Chip>
        <Chip x={940} y={426} start={w(0, 'nine')} color={VIO} soft size={48}>from 81</Chip>
        <Chip x={940} y={506} start={w(0, 'six')} color={VIO} soft size={48}>from 72</Chip>
      </Win>
      <Label x={620} y={610} start={w(0, 'six')} end={at(scene, 1)} size={52} color={C.muted}>any pick works: the others just swap the letters</Label>
      {/* L2 */}
      <EqSplit x={620} y={600} parts={[[T`7`, w(1, 'seven')], [T`+ 9`, w(1, 'nine')], [T`+ 6`, w(1, 'six')], [T`= 22`, w(1, 'twenty-two')]]} />
      <EqSplit x={620} y={690} parts={[[T`a\ a\ a\ `, w(1, 'a')], [T`b\ c\ d`, w(1, 'b')]]} size={64} />
      {/* L3 */}
      <Win from={L2} to={L3}>
        <EqSplit x={1180} y={340} parts={[[T`(a + b + c + d)`, w(2, 'total')], [T`+ a`, w(2, 'a', 0, 0, 0)], [T`+ a`, w(2, 'twice')]]} size={56} />
        <EqSplit x={1180} y={430} parts={[[T`18 + 2a`, w(2, 'twice')], [T`= 22`, w(2, 'more')]]} size={60} />
        <EqSplit x={1180} y={540} parts={[[T`22`, w(2, 'twenty-two')], [T`- 18`, w(2, 'eighteen', 0, 0, 1)], [T`= 4`, w(2, 'four')]]} size={60} />
        <EqSplit x={1180} y={640} parts={[[T`a =`, w(2, 'so', 0, 0, 1)], [T`2`, w(2, 'two')]]} size={60} />
      </Win>
      <Win from={L3}>
        <EqSplit x={1180} y={340} size={72} parts={[[T`2`, aFill], [T`+ 5`, w(3, 'five')], [T`+ 7`, w(3, 'seven')], [T`+ 4`, w(3, 'four')], [T`= 18`, w(3, 'eighteen')]]} />
      </Win>
      <Win from={L4}>
        <Label x={1180} y={470} start={L4} size={52} color={VIO}>When to use it</Label>
        <Chip x={1180} y={550} start={w(4, 'when', 0, 0, 1)} color={GRN} soft size={48}>you need the numbers</Chip>
        <Chip x={1180} y={640} start={w(4, 'or')} color={GRN} soft size={48}>double-check the total</Chip>
      </Win>
      <Chime start={lE} />
      <div style={{ position: 'absolute', opacity: f < 0 ? 0 : 0 }} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w?: number; h?: number; head: string; start: number; act: [number, number][]; children: React.ReactNode }> = ({ x, y, w = 880, h = 310, head, start, act, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = act.some(([s, e]) => f >= s && f < e);
  const o = ease(f, start, 10) * (on ? 1 : 0.5);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 18, fontSize: 96, fontWeight: 900, color: RED }}>{head}</div>
      {children}
    </div>
  );
};
const Circle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ display: 'inline-block', border: `6px solid ${RED}`, borderRadius: '50%', padding: '0 14px' }}>{children}</span>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const L7 = scene.frames;
  const XL = 60, XR = 980, YT = 120, YB = 440;
  const OX = 220; // content x inside a card
  const rows = (k: number) => 14 + k * 66;
  return (
    <>
      <TCard x={XL} y={YT} head="9" start={w(0, 'nine')} act={[[L(0), L(1)], [L(2), L(3)]]}>
        <EqSplit x={OX} y={rows(0)} parts={[[T`81 =`, w(0, 'eighty-one')], [T`9 \times`, w(0, 'nine', 0, 0, 1)], [<Circle key="c">{px('9', 56)}</Circle>, w(0, 'nine', 0, 0, 2)]]} />
        <Label x={OX} y={rows(1) + 14} start={w(0, 'factor')} size={52} color={RED}>one factor = {px('a + c', 56, RED)} only</Label>
      </TCard>
      <TCard x={XR} y={YT} head="12" start={w(1, 'twelve')} act={[[L(1), L(2) + 160]]}>
        <EqSplit x={OX + 20} y={rows(0)} parts={[[T`72 =`, w(1, 'seventy-two')], [T`6 \times`, w(1, 'six')], [<Circle key="c">{px('12', 56)}</Circle>, w(1, 'twelve', 0, 0, 1)]]} />
        <Label x={OX + 20} y={rows(1) + 14} start={w(1, 'bigger')} size={52} color={RED}>the bigger factor</Label>
      </TCard>
      <TCard x={XL} y={YB} head="17" start={w(3, 'seventeen')} act={[[L(3), L(5)]]}>
        <EqSplit x={170} y={10} parts={[[T`72 =`, w(3, 'seventy-two')], [T`8 \times`, w(3, 'eight')], [T`9`, w(3, 'nine')]]} />
        <Chip x={558} y={16} start={w(3, 'closest')} color={RED} soft size={48} pad={12}>closest pair</Chip>
        <EqSplit x={170} y={96} parts={[[T`8 + 9 = 17`, w(3, 'closest')]]} />
        <EqSplit x={170} y={182} parts={[[T`77 \to`, w(4, "seventy-seven's")], [T`7 + 11 =`, w(4, 'add')], [T`18`, w(4, 'eighteen')]]} />
        <Chip x={558} y={102} start={w(4, 'not')} end={INF} color={RED} soft size={48} pad={12}>total = 17?</Chip>
        <Strike x={552} y={140} w={280} start={w(4, 'seventeen')} />
      </TCard>
      <TCard x={XR} y={YB} head="15" start={w(5, 'fifteen')} act={[[L(5), L7]]}>
        <EqSplit x={OX + 20} y={rows(0)} parts={[[T`(a + c)`, w(5, 'c')], [T`+ (a + d)`, w(5, 'd')]]} />
        <EqSplit x={OX + 20} y={rows(1)} parts={[[T`9`, w(5, 'nine')], [T`+ 6 = 15`, w(5, 'six')]]} />
        <EqSplit x={OX + 20} y={rows(2)} parts={[[T`a\ a`, w(6, 'a')], [<span key="m" style={{ display: 'inline-block', verticalAlign: 'middle', margin: '0 14px', width: 70, height: 56, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 14 }} />, w(6, 'skips')], [T`c\ d`, w(6, 'a')]]} />
        <Label x={OX + 20} y={rows(3) + 6} start={w(6, 'not')} size={48} color={RED}>not {px('a + b + c + d', 56, RED)}</Label>
      </TCard>
      <Label x={XL} y={768} start={w(2, 'each')} end={INF} size={52}>
        each factor = 2 numbers, like {px('a + c', 56)}, not all 4
      </Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
      <ClueStack x={100} y={240} size={64} w={600} clues={CLUES2} accent={VIO} starts={[w(1, 'first'), w(1, 'second'), w(2, 'third')]} />
      <Tiles x={960} y={260} scale={1.2} start={0} />
      <Label x={100} y={600} start={w(2, 'what')} size={72}>{px('a + b + c + d = {?}', 72)}</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={GRN} size={52}>Your turn!</Chip>
    <ClueStack x={100} y={240} size={64} w={600} clues={CLUES2} accent={VIO} />
    <Tiles x={800} y={260} scale={0.9} />
    <Label x={100} y={600} start={0} size={72}>{px('a + b + c + d = {?}', 72)}</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 4), L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const fillAt = w(3, 'fourteen');
  return (
    <>
      <ClueStack x={60} y={130} accent={VIO} clues={CLUES2} glow={[[0, w(0, 'one'), at(scene, 1)], [2, w(0, 'three'), at(scene, 1)], [1, w(4, 'two'), INF], [2, w(4, 'three'), INF]]} />
      <EqSplit x={620} y={150} parts={[[T`27`, w(0, 'twenty-seven')], [T`+ 22`, w(0, 'twenty-two')], [T`= 49`, w(0, 'forty-nine')]]} />
      <EqSplit x={620} y={235} size={60} parts={[[T`(a + c)`, w(0, 'c')], [T`(b + d)`, w(0, 'd')], [T`= 49`, w(0, 'd', 0, 8)]]} />
      <EqSplit x={620} y={340} parts={[[T`49 =`, w(1, 'forty-nine')], [T`7 \times 7`, w(1, 'seven')]]} />
      <EqSplit x={620} y={430} parts={[[T`49 =`, w(1, 'one')], [T`1 \times 49`, w(1, 'one')]]} />
      <Strike x={610} y={468} w={400} start={w(1, 'two')} />
      <Chip x={620} y={520} start={w(1, 'least')} color={GRN} soft size={52}>each factor ≥ 2</Chip>
      <EqSplit x={620} y={610} size={72} parts={[[T`7`, w(2, 'seven')], [T`+ 7 =`, w(2, 'seven', 0, 0, 1)]]} />
      {f >= w(2, 'which') && f < fillAt && <div style={{ position: 'absolute', left: 930, top: 615, width: 110, height: 90, border: `6px dashed ${VIO}`, borderRadius: 16, opacity: ease(f, w(2, 'which'), 8) }} />}
      <EqSplit x={940} y={610} size={72} parts={[[T`14`, fillAt]]} color={OK} />
      <Confetti x={1500} y={600} start={end} seed={14} />
      <Badge x={1500} y={600} value="14" start={end} />
      <Chime start={end} />
      <Win from={L4}>
        <EqSplit x={1300} y={150} parts={[[T`18`, w(4, 'eighteen')], [T`+ 22`, w(4, 'twenty-two')], [T`= 40`, w(4, 'forty')]]} />
        <EqSplit x={1300} y={235} parts={[[T`40 =`, w(4, 'four')], [T`4 \times 10`, w(4, 'ten')]]} />
        <EqSplit x={1300} y={320} parts={[[T`4 + 10 =`, w(4, 'four', 0, 0, 1)], [T`14 \checkmark`, w(4, 'fourteen')]]} />
      </Win>
      <div style={{ position: 'absolute', opacity: L3 < 0 ? 1 : 0 }} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const mini = [
    { x: 0, y: 0, w: 150, h: 120, t: 'ac' },
    { x: 150, y: 0, w: 190, h: 120, t: 'ad' },
    { x: 0, y: 120, w: 150, h: 150, t: 'bc' },
    { x: 150, y: 120, w: 190, h: 150, t: 'bd' },
  ];
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={100} y={170} start={w(0, 'add')} size={64} weight={900}>Add the clues in pairs</Label>
        <EqSplit x={100} y={290} parts={[[T`ac + ad + bc + bd`, w(0, 'sums')], [T`\to`, w(0, 'become')], [T`(a + b)(c + d)`, w(0, 'products', 0, 0, 1)]]} size={60} />
        <Label x={100} y={400} start={w(0, 'sums')} size={52} color={VIO}>sums of products → products of sums</Label>
        <div style={{ position: 'absolute', left: 760, top: 480, opacity: ease(f, w(0, 'sums'), 12) }}>
          {mini.map((m, i) => (
            <div key={i} style={{ position: 'absolute', left: m.x, top: m.y, width: m.w, height: m.h, boxSizing: 'border-box', border: `5px solid ${OK}`, background: (i === 0 || i === 3 ? GRN : AMB) + '33', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{px(m.t, 56)}</div>
          ))}
        </div>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Label x={100} y={170} start={w(1, 'every')} size={64} weight={900}>Same total in every product</Label>
        <EqSplit x={100} y={290} parts={[[T`(a + b) + (c + d) = a + b + c + d`, w(1, 'two')]]} size={60} />
        <EqSplit x={100} y={390} parts={[[T`(a + c) + (b + d) = a + b + c + d`, w(1, 'share')]]} size={60} />
        <EqSplit x={100} y={490} parts={[[T`(a + d) + (b + c) = a + b + c + d`, w(1, 'one')]]} size={60} />
        <Chip x={100} y={620} start={w(1, 'factor', 0, 0, 0)} color={GRN} soft size={56}>factor pairs pin it down</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy pairing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pair': SolPair,
  'sol1-more': SolMore,
  'sol1-factor': SolFactor,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four hidden numbers over the three clues. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Too Few', <span key="u" style={{ color: RED }}>Clues?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        {['a', 'b', 'c', 'd'].map((l) => (
          <div key={l} style={{ width: 130, height: 180, boxSizing: 'border-box', borderRadius: 22, background: VT, border: `6px solid ${VIO}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 96, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: 1 }}>{l}</div>
            <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, lineHeight: 1.05 }}>?</div>
          </div>
        ))}
      </div>
      {CLUES.map((c, i) => (
        <div key={i} style={{ background: C.card, border: `5px solid ${CLC[i]}`, borderRadius: 22, padding: '2px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{px(c, 64)}</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
