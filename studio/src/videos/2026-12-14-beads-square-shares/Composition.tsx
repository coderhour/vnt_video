import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-beads-square-shares';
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
const BLU = C.blue;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (whisper-aligned words.json); `off` shifts it. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}"#${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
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


// ---------- bead art ----------
const BEADS = [GRN, VIO, AMB, BLU, RED];

/** The glass bead jar (260x320 at scale 1) centred on (cx, cy). The label's font is `fs`, so label px = fs * s. */
const Jar: React.FC<{ cx: number; cy: number; s?: number; label?: string; fs?: number; labelAt?: number; start?: number; rot?: number }> = ({ cx, cy, s = 1, label, fs = 112, labelAt = 0, start = 0, rot = 0 }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(7);
  const beads = Array.from({ length: 34 }, (_, i) => ({ x: 24 + rnd() * 190, y: 150 + rnd() * 140, c: BEADS[i % 5] }));
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 130, top: cy - 160, width: 260, height: 320, transform: `rotate(${rot}deg) scale(${s * Math.min(1, pop(f, start))})`, transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', left: 40, top: 0, width: 180, height: 26, borderRadius: 10, background: '#b9c3da' }} />
      <div style={{ position: 'absolute', left: 14, top: 26, width: 232, height: 294, borderRadius: '28px 28px 64px 64px', border: '7px solid #9fb0d0', background: 'rgba(190, 215, 255, 0.28)', boxSizing: 'border-box' }} />
      {beads.map((b, i) => (
        <div key={i} style={{ position: 'absolute', left: b.x + 10, top: b.y + 10, width: 28, height: 28, borderRadius: '50%', background: b.c, boxShadow: 'inset -3px -3px 0 rgba(0,0,0,0.12)' }} />
      ))}
      {label && (
        <div style={{ position: 'absolute', left: 30, top: 118, width: 200, height: fs * 1.15, borderRadius: 20, background: '#fff', border: `5px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, opacity: ease(f, labelAt, 8) }}>
          {label}
        </div>
      )}
    </div>
  );
};

/** A share of n*n beads drawn as an n x n block (top-left at x, y), b px per bead. */
const Pile: React.FC<{ x: number; y: number; n: number; b: number; color?: string; start?: number; end?: number }> = ({ x, y, n, b, color = OK, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: n * b, height: n * b, transform: `scale(${k})`, transformOrigin: '50% 100%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n * n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: (i % n) * b + 1, top: Math.floor(i / n) * b + 1, width: b - 2, height: b - 2, borderRadius: '50%', background: color }} />
      ))}
    </div>
  );
};

/** A ragged heap of beads (not a square): w px wide, bottom-left at (x, y). */
const Heap: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; rows?: number }> = ({ x, y, w, start, end = INF, color = AMB, rows = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = w / rows;
  const rnd = mulberry32(Math.round(w) + rows);
  const beads: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let k = 0; k < rows - r; k++) beads.push([k * d + (r * d) / 2 + (rnd() - 0.5) * d * 0.25, (r + 1) * d * 0.86 + (rnd() - 0.5) * d * 0.12]);
  return (
    <div style={{ position: 'absolute', left: x, top: y - rows * d, width: w, height: rows * d, transform: `scale(${Math.min(1, pop(f, start))})`, transformOrigin: '50% 100%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {beads.map(([bx, by], i) => (
        <div key={i} style={{ position: 'absolute', left: bx + 1, top: rows * d - by, width: d - 2, height: d - 2, borderRadius: '50%', background: color }} />
      ))}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = true, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: ok ? OK : RED, transform: `scale(${Math.min(1.15, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{ok ? '✓' : '✗'}</div>;
};

// ---------- exponent dial ----------
const TR = 32;
const Dial: React.FC<{ cx: number; cy: number; prime: number; max: number; start: number; R?: number; ok?: Record<number, number>; bad?: Record<number, number>; glowAt?: number; fade?: number; end?: number }> = ({
  cx, cy, prime, max, start, R = 120, ok = {}, bad = {}, glowAt = INF, fade = 1, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const S = 2 * (R + TR + 10);
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: cx - S / 2, top: cy - S / 2, width: S, height: S, transform: `scale(${p})`, opacity: ease(f, start, 8) * fade * (1 - ease(f, end - 7, 7)) }}>
      <svg width={S} height={S} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={S / 2} cy={S / 2} r={R} fill="#fff" stroke="#d6dbe8" strokeWidth={14} />
      </svg>
      <div style={{ position: 'absolute', left: S / 2 - 52, top: S / 2 - 52, width: 104, height: 104, borderRadius: '50%', background: VT, border: `5px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, color: VIO }}>{prime}</div>
      {Array.from({ length: max + 1 }, (_, i) => {
        const th = ((225 - (i * 270) / max) * Math.PI) / 180;
        const x = S / 2 + R * Math.cos(th);
        const y = S / 2 - R * Math.sin(th);
        const isOk = ok[i] !== undefined && f >= ok[i];
        const isBad = bad[i] !== undefined && f >= bad[i];
        const glow = !isOk && !isBad && i === max && f >= glowAt;
        const g = glow ? 0.5 + 0.5 * Math.sin((f - glowAt) / 5) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x - TR, top: y - TR, width: 2 * TR, height: 2 * TR, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
            background: isOk ? OK : isBad ? NEU : '#fff', color: isOk ? '#fff' : isBad ? MET : C.ink,
            border: `5px solid ${isOk ? OK : glow ? AMB : isBad ? '#cfd4e2' : '#b9c3da'}`, boxShadow: glow ? `0 0 ${10 + 14 * g}px ${AMB}` : 'none',
            transform: `scale(${isOk ? 1 + 0.18 * Math.sin(Math.PI * Math.min(1, (f - ok[i]) / 14)) : 1})` }}>
            {i}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the choice chips ----------
const CHOICES = ['3', '4', '6', '8', '30'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; N?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, N = 720, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, <>{N === 720 ? 'positive divisors ' : 'divisors '}<Tex tex="d" size={sz} /> of <Tex tex={String(N)} size={sz} /></>)} make {mk(m2, <Tex tex={T`\dfrac{${N}}{d}`} size={sz} />)} {mk(m3, 'a perfect square')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq = wd(scene, 0, 'equally');
  const ghosts: [number, number][] = [[130, 900], [180, 1110], [230, 1360]];
  return (
    <>
      <Jar cx={560} cy={440} label="720" labelAt={wd(scene, 0, 'seven')} />
      {ghosts.map(([sz, x], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 600 - sz, width: sz, height: sz, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: MET, opacity: ease(f, eq + i * 12, 10), transform: `scale(${Math.min(1, pop(f, eq + i * 12))})`, transformOrigin: '50% 100%' }}>?</div>
      ))}
      <Chip x={1000} y={690} center start={wd(scene, 0, 'perfect')} color={VIO} soft size={54}>every share = a perfect square?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['three', 'four', 'six', 'eight', 'thirty'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Jar cx={560 - 390 * k} cy={440 - 205 * k} s={1 - 0.55 * k} label="720" />
      <Chip x={380} y={185} start={0} color={VIO} soft size={50}>every share = a perfect square?</Chip>
      <QCard y={330} w={1800} sz={52} m1={wd(scene, 1, 'positive')} m2={wd(scene, 2, 'over')} m3={wd(scene, 2, 'perfect')} />
      <ChoiceRow x={120} y={560} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const blocks: [number, number, string, string][] = [
    [400, 3, 'nine', T`9 = 3 \times 3`],
    [960, 5, 'twenty-five', T`25 = 5 \times 5`],
    [1520, 7, 'forty-nine', T`49 = 7 \times 7`],
  ];
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={345} size={48} />
      <Win from={0} to={L2}>
        <Jar cx={230} cy={600} s={0.55} label="720" fs={112} />
        <div style={{ position: 'absolute', left: 345, top: 560, fontSize: 90, fontWeight: 900, color: MET, opacity: ease(f, wd(scene, 0, 'number'), 8) }}>→</div>
        {[0, 1, 2].map((i) => (
          <Heap key={i} x={520 + i * 190} y={650} w={130} start={wd(scene, 0, 'number', 0, i * 12)} color={BEADS[i]} />
        ))}
        <Label x={1120} y={595} center={false} size={90} color={MET} start={wd(scene, 0, 'number', 0, 36)}>…</Label>
        <Label x={760} y={690} size={52} weight={900} color={VIO} start={wd(scene, 0, 'd')}>d = number of shares</Label>
        <Label x={1500} y={470} size={50} weight={900} color={GRN} start={wd(scene, 0, 'seven')}>beads per share</Label>
        <Eq x={1500} y={550} center start={wd(scene, 0, 'over')} tex={T`\dfrac{720}{d}`} size={90} color={GRN} />
      </Win>
      {blocks.map(([cx, n, w, tex]) => (
        <Win key={w} from={Math.max(L2, wd(scene, 1, w) - 2)}>
          <Pile x={cx - (n * 28) / 2} y={680 - n * 28} n={n} b={28} color={GRN} start={wd(scene, 1, w)} />
          <Eq x={cx} y={705} center start={wd(scene, 1, w)} tex={tex} size={60} />
        </Win>
      ))}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1700} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: flip it ----------
const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const ten = wd(scene, 0, 'ten');
  return (
    <>
      {/* L1: ten shares of 72 */}
      <Win from={0} to={L2}>
        <Jar cx={230} cy={540} s={0.75} label="720" />
        {Array.from({ length: 10 }, (_, i) => (
          <Heap key={i} x={470 + (i % 5) * 150} y={i < 5 ? 470 : 660} w={110} rows={4} start={ten + i * 3} color={BEADS[i % 5]} />
        ))}
        <EqSplit x={470} y={700} size={72} parts={[[T`720 \div 10 =`, wd(scene, 0, 'give')], [T`72`, wd(scene, 0, 'seventy-two')]]} />
        <Heap x={1380} y={590} w={190} start={wd(scene, 0, 'seventy-two', 1)} color={RED} rows={6} />
        <Label x={1475} y={290} size={76} weight={900} start={wd(scene, 0, 'seventy-two', 1)}>72</Label>
        <Mk x={1580} y={300} ok={false} size={90} start={wd(scene, 0, "isn't")} />
        <Label x={1475} y={640} size={52} weight={900} color={RED} start={wd(scene, 0, "isn't")}>not a square</Label>
      </Win>
      {/* L2: hunt for the share size */}
      <Win from={L2} to={L3}>
        <Chip x={560} y={300} start={wd(scene, 1, "don't")} color={MET} size={66}>→ hunt for d</Chip>
        <Strike x={540} y={337} w={560} start={wd(scene, 1, "don't", 0, 10)} />
        <Chip x={560} y={500} start={wd(scene, 1, 'hunt', 1)} color={OK} size={66}>→ hunt for the share size</Chip>
      </Win>
      {/* L3: share = square that divides 720 */}
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={250} center size={72} parts={[[W('share = a perfect square that divides'), L3], [T`720`, wd(scene, 2, 'seven')]]} />
        <Eq x={960} y={430} center start={wd(scene, 2, 'and')} tex={T`\text{share} \;\leftrightarrow\; d = \dfrac{720}{\text{share}}`} size={72} />
        <Chip x={960} y={650} center start={wd(scene, 2, 'exactly')} color={OK} size={56}>exactly one d</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4}>
        <EqSplit x={960} y={330} center size={86} parts={[[W('squares that divide'), wd(scene, 3, 'perfect')], [T`720`, wd(scene, 3, 'seven')]]} />
        <Chip x={960} y={520} center start={wd(scene, 3, 'count')} color={GRN} soft size={60}>count them!</Chip>
      </Win>
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

// ---------- solution 1: the list ----------
const RYL = (k: number) => 215 + k * 72;
const PB: Record<number, number> = { 1: 40, 2: 28, 3: 19, 4: 14, 6: 9, 12: 9 };
const ListRow: React.FC<{ k: number; sq: number; n: number; start: number; eqAt?: number; ansAt?: number; eq?: string; ans?: string; okAt?: number }> = ({ k, sq, n, start, eqAt, ansAt, eq, ans, okAt }) => (
  <>
    <Label x={120} y={RYL(k)} center={false} size={56} weight={900} color={OK} start={start}>{sq}</Label>
    {eq && eqAt !== undefined && <EqSplit x={290} y={RYL(k) - 2} size={60} parts={[[eq, eqAt], [ans ?? '', ansAt ?? eqAt]]} />}
    {okAt !== undefined && <Mk x={830} y={RYL(k) - 8} start={okAt} />}
    {okAt !== undefined && <Pile x={900} y={RYL(k) + 4} n={n} b={PB[n]} start={okAt} />}
  </>
);
const List: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L6 = at(scene, 5);
  const k144 = 7;
  const chipX = [1180, 1380, 1580, 1780];
  const chipAt = ['one', 'two', 'three', 'four'].map((x) => w(5, x));
  const shareAt = [w(6, 'seven'), w(6, 'three'), w(6, 'two'), w(6, 'one')];
  const shares = ['720', '360', '240', '180'];
  return (
    <>
      <Label x={120} y={150} center={false} size={56} weight={900} color={VIO} start={0}>squares that divide 720</Label>
      <ListRow k={0} sq={1} n={1} start={w(0, 'one')} okAt={w(0, 'works')} />
      <Label x={290} y={RYL(0) + 6} center={false} size={48} color={C.muted} start={w(0, 'everything')}>divides everything</Label>
      <ListRow k={1} sq={4} n={2} start={w(0, 'four')} eq={T`720 \div 4 =`} ans="180" eqAt={w(0, 'seven')} ansAt={w(0, 'one', 2)} okAt={w(0, 'one', 2, 8)} />
      <ListRow k={2} sq={9} n={3} start={w(1, 'nine')} eq={T`720 \div 9 =`} ans="80" eqAt={w(1, 'seven')} ansAt={w(1, 'eighty')} okAt={w(1, 'eighty', 0, 8)} />
      <ListRow k={3} sq={16} n={4} start={w(1, 'sixteen')} eq={T`720 \div 16 =`} ans="45" eqAt={w(1, 'gives', 0, -2)} ansAt={w(1, 'forty-five')} okAt={w(1, 'forty-five', 0, 8)} />
      {/* 25 fails */}
      <Label x={120} y={RYL(4)} center={false} size={56} weight={900} color={MET} start={w(2, 'twenty-five')}>25</Label>
      <Mk x={250} y={RYL(4) - 8} ok={false} start={w(2, 'fails')} />
      <Label x={330} y={RYL(4) + 6} center={false} size={48} color={RED} start={w(2, 'seven')}>720 has a single factor of 5</Label>
      <ListRow k={5} sq={36} n={6} start={w(2, 'thirty-six')} eq={T`720 \div 36 =`} ans="20" eqAt={w(2, 'gives', 0, -2)} ansAt={w(2, 'twenty')} okAt={w(2, 'twenty', 0, 8)} />
      {/* the grey row */}
      {[['49', 'forty-nine'], ['64', 'sixty-four'], ['81', 'eighty-one'], ['100', 'one'], ['121', 'twenty-one']].map(([n, word], i) => (
        <Label key={n} x={120 + [0, 105, 210, 315, 450][i]} y={RYL(6)} center={false} size={56} weight={900} color={MET} start={w(3, word)}>{n}</Label>
      ))}
      <Label x={770} y={RYL(6) + 6} center={false} size={48} color={RED} start={w(3, 'divide')}>don't divide 720</Label>
      <Mk x={700} y={RYL(6) - 8} ok={false} start={w(3, 'fail')} />
      {/* 144 */}
      <Label x={120} y={RYL(k144) + 20} center={false} size={56} weight={900} color={OK} start={w(4, 'one')}>144</Label>
      <EqSplit x={290} y={RYL(k144) + 18} size={60} parts={[[T`720 \div 144 =`, w(4, 'seven')], [T`5`, w(4, 'five')]]} />
      <Mk x={830} y={RYL(k144) + 10} start={w(4, 'works')} />
      <Pile x={900} y={RYL(k144) + 10} n={12} b={9} start={w(4, 'works')} />
      {/* bigger squares: quotient under 5 */}
      <Win from={L6}>
        <Label x={1480} y={170} size={56} weight={900} color={VIO} start={w(5, 'any')}>bigger squares?</Label>
        <EqSplit x={1480} y={235} center size={64} parts={[[T`\text{quotient} <`, w(5, 'quotient')], [T`5`, w(5, 'five')]]} />
        {chipX.map((cx, i) => (
          <Chip key={i} x={cx} y={355} center start={chipAt[i]} color={VIO} size={56}>{i + 1}</Chip>
        ))}
        {chipX.map((cx, i) => (
          <Eq key={i} x={cx} y={470} center start={shareAt[i]} tex={shares[i]} size={60} />
        ))}
        {chipX.map((cx, i) => (
          <Mk key={i} x={cx - 22} y={555} ok={false} start={w(6, 'none')} />
        ))}
        <Label x={1480} y={650} size={56} weight={900} color={RED} start={w(6, 'none')}>not a square</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: count ----------
const GOOD = [1, 4, 9, 16, 36, 144];
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const endSix = lineEnd(scene, 1);
  const six = at(scene, 1);
  const glow = (i: number) => 14 + i * 20;
  const ry = (i: number) => 225 + i * 72;
  const dAt = ['five', 'twenty', 'forty-five', 'eighty', 'one', 'seven'].map((x, i) => (i === 4 ? wd(scene, 2, 'one') : wd(scene, 2, x)));
  const dv = [5, 20, 45, 80, 180, 720];
  const sqs = [144, 36, 16, 9, 4, 1];
  const nn = [12, 6, 4, 3, 2, 1];
  return (
    <>
      <Win from={0} to={L3}>
        <Label x={120} y={150} center={false} size={56} weight={900} color={VIO} start={0}>squares that divide 720</Label>
        {GOOD.map((q, i) => {
          const on = f >= glow(i) && (i === 5 || f < glow(i + 1) || f >= six);
          return (
            <div key={q}>
              {on && <div style={{ position: 'absolute', left: 100, top: ry(i) - 8, width: 520, height: i === 5 ? 120 : 68, borderRadius: 20, background: 'rgba(245,159,10,0.18)', border: `5px solid ${AMB}` }} />}
              <Label x={130} y={ry(i)} center={false} size={56} weight={900} color={OK} start={0}>{q}</Label>
              <Mk x={310} y={ry(i) - 8} start={0} />
              <Pile x={400} y={ry(i) + 4} n={Math.sqrt(q)} b={PB[Math.sqrt(q)]} start={0} />
            </div>
          );
        })}
        <Confetti x={1480} y={330} start={six} seed={11} />
        <Badge x={1480} y={330} value="6" start={six} />
        <ChoiceRow x={880} y={570} size={56} greenAt={six} />
      </Win>
      <Chime start={endSix} />
      {/* L3: each square gives one d */}
      <Win from={L3}>
        {sqs.map((q, i) => {
          const cx = 280 + i * 300;
          return (
            <div key={q}>
              <Label x={cx} y={215} size={60} weight={900} color={OK} start={L3}>{q}</Label>
              <Pile x={cx - (nn[i] * [8, 14, 20, 26, 36, 48][i]) / 2} y={295} n={nn[i]} b={[8, 14, 20, 26, 36, 48][i]} start={L3} />
              <Label x={cx} y={430} size={64} weight={900} color={MET} start={dAt[i]}>↓</Label>
              <Jar cx={cx} cy={600} s={0.5} start={dAt[i]} />
              <Label x={cx} y={705} size={64} weight={900} start={dAt[i]}>{dv[i]}</Label>
            </div>
          );
        })}
        <Label x={960} y={790} size={52} weight={800} color={C.muted} start={L3}>d = number of shares</Label>
      </Win>
    </>
  );
};

// ---------- solution 2: even powers ----------
const DX = [400, 960, 1520];
const DCY = 590;
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L7 = at(scene, 6), L8 = at(scene, 7);
  const g = w(2, 'bigger');
  return (
    <>
      <Win from={0} to={L7}>
        <EqSplit x={960} y={150} center size={66} parts={[[T`720 =`, w(0, 'seven')], [T`2^4`, w(0, 'two')], [T`{}\times 3^2`, w(0, 'three')], [T`{}\times 5`, w(0, 'five')]]} />
        <Chip x={960} y={250} center soft color={VIO} size={52} start={w(1, 'perfect')}>perfect square ⇔ every prime has an even power</Chip>
        <Label x={960} y={340} size={52} weight={900} color={AMB} start={g}>powers no bigger than these</Label>
        <Dial cx={DX[0]} cy={DCY} prime={2} max={4} start={w(0, 'two')} glowAt={g} ok={{ 0: w(3, 'zero'), 2: w(3, 'two', 1), 4: w(3, 'four') }} bad={{ 1: w(3, 'zero'), 3: w(3, 'zero') }} />
        <Dial cx={DX[1]} cy={DCY} prime={3} max={2} start={w(0, 'three')} glowAt={g} ok={{ 0: w(4, 'zero'), 2: w(4, 'two') }} bad={{ 1: w(4, 'zero') }} />
        <Dial cx={DX[2]} cy={DCY} prime={5} max={1} start={w(0, 'five')} glowAt={g} ok={{ 0: w(5, 'zero') }} bad={{ 1: w(5, 'odd') }} />
        <Label x={DX[2] + 135} y={DCY + 62} size={48} weight={900} color={RED} start={w(5, 'odd')} center={false}>odd</Label>
        <Chip x={DX[0]} y={750} center start={w(3, 'three')} color={OK} size={50}>3 choices</Chip>
        <Chip x={DX[1]} y={750} center start={w(4, 'two', 1)} color={OK} size={50}>2 choices</Chip>
        <Chip x={DX[2]} y={750} center start={w(5, 'one', 1)} color={OK} size={50}>1 choice</Chip>
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={960} y={330} center size={120} parts={[[T`3`, w(6, 'three')], [T`{}\times 2`, w(6, 'two')], [T`{}\times 1`, w(6, 'one')], [T`= 6`, w(6, 'six')]]} lastColor={OK} />
        <Chip x={960} y={600} center start={w(6, 'same')} color={VIO} size={80}>Same answer!</Chip>
      </Win>
      <Win from={L8}>
        <Card x={300} y={260} w={1320} h={440} start={L8} color={VIO} />
        <Label x={960} y={300} start={L8 + 10} size={66} weight={900}>When to pick it</Label>
        <Label x={960} y={420} start={w(7, 'number')} size={62} weight={900} color={VIO}>the number is big</Label>
        <Label x={960} y={540} start={w(7, 'list')} size={62} weight={900} color={GRN}>→ don't list squares</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L1 = at(scene, 1), L2 = at(scene, 2), L6 = at(scene, 6);
  const eightAt = w(3, 'eight'), thirtyAt = w(6, 'thirty'), blkAt = w(3, 'eight', 0, 6);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{letter} · {val}</Chip>
  );
  const leaves = [0, 1, 2, 3, 4, 5, 6, 7];
  const LX = (k: number) => 1400 + (k - 3.5) * 85;
  const treeAt = w(4, 'two');
  const BX = [330, 650, 970];
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A', '3', w(0, 'three'), L1)}
      {hdr('B', '4', w(1, 'four'), eightAt)}
      {hdr('D', '8', eightAt, thirtyAt)}
      {hdr('E', '30', w(6, 'thirty'), INF)}
      {/* A */}
      <Win from={0} to={L1}>
        <Dial cx={480} cy={540} prime={2} max={4} start={w(0, 'three')} ok={{ 0: w(0, 'two'), 2: w(0, 'two', 0, 6), 4: w(0, 'two', 0, 12) }} bad={{ 1: w(0, 'two'), 3: w(0, 'two') }} />
        <Dial cx={1000} cy={540} prime={3} max={2} start={w(0, 'forget')} fade={0.3} />
        <Dial cx={1420} cy={540} prime={5} max={1} start={w(0, 'forget', 0, 8)} fade={0.3} />
        <Label x={1210} y={690} size={56} weight={900} color={RED} start={w(0, 'forget')}>forgot these</Label>
      </Win>
      {/* B */}
      <Win from={L1} to={L2}>
        <EqSplit x={150} y={300} size={72} parts={[[T`720 =`, w(1, 'seven')], [T`8`, w(1, 'eight')], [T`{}\times 9`, w(1, 'nine')], [T`{}\times 10`, w(1, 'ten')]]} />
        <EqSplit x={150} y={450} size={72} parts={[[T`10 = `, w(1, 'missed')], [<span key="c" style={{ display: 'inline-block', border: `6px solid ${RED}`, borderRadius: 999, padding: '0 22px', opacity: ease(f, w(1, 'two'), 8) }}><Tex tex="2" size={72} /></span>, w(1, 'missed')], [T`{}\times 5`, w(1, 'missed')]]} />
        <Label x={720} y={470} center={false} size={56} weight={900} color={RED} start={w(1, 'two')}>missed!</Label>
      </Win>
      <Win from={L2} to={eightAt}>
        <Eq x={150} y={290} start={w(2, 'cubed')} tex={rc(T`2^3`)} size={110} />
        <Dial cx={1250} cy={520} prime={2} max={3} start={w(2, 'power')} ok={{ 0: w(2, 'zero'), 2: w(2, 'two', 2) }} bad={{ 1: w(2, 'only'), 3: w(2, 'only') }} />
        <EqSplit x={150} y={600} size={80} parts={[[T`2`, w(2, 'two', 3)], [T`{}\times 2`, w(2, 'two', 4)], [T`= 4`, w(2, 'four')]]} lastColor={OK} />
      </Win>
      {/* D */}
      <Win from={eightAt} to={thirtyAt}>
        {[16, 9, 5].map((v, i) => {
          const at_ = [w(4, 'sixteen'), w(4, 'nine'), w(4, 'five')][i];
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: BX[i] - 100, top: 300, width: 200, height: 120, boxSizing: 'border-box', borderRadius: 24, background: VT, border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: f >= at_ ? C.ink : MET, opacity: ease(f, blkAt, 8), transform: `scale(${Math.min(1, pop(f, blkAt))})` }}>{f >= at_ ? v : '?'}</div>
              <Label x={BX[i]} y={435} center size={48} weight={900} color={VIO} start={w(4, 'divisor')}>← d</Label>
              <Label x={BX[i]} y={495} center size={48} weight={900} color={GRN} start={w(4, 'share')}>share →</Label>
            </div>
          );
        })}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2].map((lvl) => {
            const n = 2 ** (lvl + 1);
            return Array.from({ length: n }, (_, k) => {
              const px = lvl === 2 ? LX(Math.floor(k / 2) * 2 + 0.5 + 0) : 0;
              void px;
              const cxOf = (l: number, j: number) => 1400 + ((j + 0.5) / 2 ** l - 0.5) * 680;
              const cyOf = [290, 365, 455, 545];
              const p = ease(f, treeAt + lvl * 6, 8);
              const x1 = cxOf(lvl, Math.floor(k / 2)), y1 = cyOf[lvl];
              const x2 = cxOf(lvl + 1, k), y2 = cyOf[lvl + 1];
              return <line key={`${lvl}-${k}`} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={MET} strokeWidth={5} />;
            });
          })}
        </svg>
        <div style={{ position: 'absolute', left: 1400 - 14, top: 290 - 14, width: 28, height: 28, borderRadius: '50%', background: VIO, opacity: ease(f, treeAt, 6) }} />
        {leaves.map((k) => {
          const filled = (k === 3 && f >= w(5, 'five')) || (k === 6 && f >= w(5, 'eighty'));
          return (
            <div key={k} style={{ position: 'absolute', left: LX(k) - 38, top: 545, width: 76, height: 80, boxSizing: 'border-box', borderRadius: 14, background: filled ? '#fff' : NEU, border: `5px solid ${filled ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: k === 6 ? 50 : 56, fontWeight: 900, color: RED, opacity: ease(f, w(4, 'eight'), 8) }}>{filled ? (k === 3 ? '5' : '80') : ''}</div>
          );
        })}
        <Chip x={1640} y={205} center start={w(4, 'all')} color={VIO} size={52}>8 in all</Chip>
        <Mk x={LX(3) - 20} y={630} ok={false} size={56} start={w(5, 'five')} end={thirtyAt} />
        <Label x={LX(3)} y={700} size={48} weight={900} color={RED} start={w(5, "aren't")} w={300} end={thirtyAt}>not a square</Label>
        <div style={{ position: 'absolute', left: LX(7) - 38, top: 640, width: 76, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, w(5, 'four'), 8) }}>4</div>
        <div style={{ position: 'absolute', left: LX(6) - 38, top: 640, width: 76, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED, opacity: ease(f, w(5, 'thirty-six'), 8) }}>36</div>
        <Label x={LX(7) - 40} y={725} size={48} weight={900} color={RED} start={w(5, 'missed')} center end={thirtyAt}>missing!</Label>
      </Win>
      {/* E */}
      <Win from={thirtyAt}>
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 190 + (i % 10) * 80, top: 330 + Math.floor(i / 10) * 80, width: 48, height: 48, borderRadius: '50%', boxSizing: 'border-box', background: NEU, border: `5px solid ${i === 0 && f >= w(7, 'd') ? RED : '#b9c3da'}`, opacity: ease(f, w(6, 'every') + i * 1.4, 6) }} />
        ))}
        <EqSplit x={1040} y={370} size={64} parts={[[W('all divisors of'), w(6, 'divisor')], [T`720`, w(6, 'seven')]]} />
        <EqSplit x={190} y={640} size={72} parts={[[T`d = 1`, w(7, 'one')], [T`\rightarrow`, w(7, 'leaves')], [T`\text{share} =`, w(7, 'share')], [rc('720'), w(7, 'seven')]]} />
        <Mk x={1200} y={640} ok={false} size={80} start={w(7, 'not')} />
        <Label x={1300} y={655} center={false} size={56} weight={900} color={RED} start={w(7, 'not')}>not a square</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard w={1800} sz={60} y={310} N={1800} m1={wd(scene, 0, 'divisors')} m2={wd(scene, 0, 'over')} m3={wd(scene, 0, 'perfect')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard w={1780} sz={52} y={240} N={1800} />
    <Countdown scene={scene} seconds={5} x={1600} y={660} tick={TICK} />
  </>
);

const VDX = [360, 820, 1280];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const six = at(scene, 3);
  const end = lineEnd(scene, 3);
  const DY = 480;
  const sqs = [1, 4, 9, 25, 36, 100, 225, 900];
  const sqAt = [w(4, 'one'), w(4, 'four'), w(4, 'nine'), w(4, 'twenty-five'), w(4, 'thirty-six'), w(4, 'one', 1), w(4, 'two'), w(4, 'nine', 1)];
  const nx = [0, 100, 200, 300, 440, 590, 760, 950].map((v) => v);
  void nx;
  return (
    <>
      <EqSplit x={960} y={165} center size={66} parts={[[T`1800 =`, w(0, 'eight')], [T`2^3`, w(0, 'two')], [T`{}\times 3^2`, w(0, 'three')], [T`{}\times 5^2`, w(0, 'five')]]} />
      <Dial cx={VDX[0]} cy={DY} prime={2} max={3} start={w(0, 'two')} ok={{ 0: w(1, 'zero'), 2: w(1, 'two', 1) }} bad={{ 1: w(1, 'zero'), 3: w(1, 'zero') }} />
      <Dial cx={VDX[1]} cy={DY} prime={3} max={2} start={w(0, 'three')} ok={{ 0: w(1, 'three'), 2: w(1, 'three', 0, 8) }} bad={{ 1: w(1, 'three') }} />
      <Dial cx={VDX[2]} cy={DY} prime={5} max={2} start={w(0, 'five')} ok={{ 0: w(1, 'five'), 2: w(1, 'five', 0, 8) }} bad={{ 1: w(1, 'five') }} />
      {VDX.map((cx, i) => (
        <Chip key={i} x={cx} y={640} center start={[w(2, 'each'), w(2, 'each', 0, 14), w(2, 'primes')][i]} color={OK} size={50}>2 choices</Chip>
      ))}
      <Eq x={1640} y={300} center start={six} tex={T`2 \times 2 \times 2`} size={56} />
      <Confetti x={1640} y={540} start={six} seed={4} />
      <Badge x={1640} y={540} value="8" start={six} />
      <Chime start={end} />
      {sqs.map((q, i) => {
        const px = [90, 210, 330, 450, 610, 770, 960, 1180][i];
        return <Chip key={q} x={px + 20} y={760} start={sqAt[i]} color={GRN} soft size={56}>{q}</Chip>;
      })}
      <div style={{ display: 'none' }}>{L4 + L5}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={210} y={290} w={1500} h={400} start={0} color={GRN} />
        <Label x={960} y={330} start={wd(scene, 0, 'flip')} size={80} weight={900}>Flip it!</Label>
        <Label x={960} y={440} start={wd(scene, 0, 'count')} size={62} weight={800} color={GRN}>count the perfect squares</Label>
        <Label x={960} y={530} start={wd(scene, 0, 'divide')} size={62} weight={800} color={GRN}>that divide the number</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Card x={210} y={250} w={1500} h={480} start={L2} color={VIO} />
        <Dial cx={430} cy={490} prime={2} max={3} start={wd(scene, 1, 'give')} R={85} ok={{ 0: wd(scene, 1, 'even'), 2: wd(scene, 1, 'even', 0, 8) }} bad={{ 1: wd(scene, 1, 'even'), 3: wd(scene, 1, 'even') }} />
        <Label x={1170} y={330} start={wd(scene, 1, 'give')} size={60} weight={900} color={VIO}>an even power for each prime</Label>
        <Label x={1170} y={450} start={wd(scene, 1, 'up')} size={60} weight={800}>up to its power in the number</Label>
        <Label x={1170} y={570} start={wd(scene, 1, 'multiply')} size={62} weight={900} color={GRN}>multiply the choices</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy dividing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-list': List,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the jar pouring into three "?" piles, 720/d beside it. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Divisors', <span key="u" style={{ color: RED }}>Work?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '6px 36px', boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>
          <Tex tex={T`\dfrac{720}{d}`} size={104} color={C.ink} />
        </div>
      </div>
      <Jar cx={115} cy={450} s={0.8} label="720" fs={96} rot={-24} start={-30} labelAt={-30} />
      {[[100, 235], [124, 355], [148, 495]].map(([sz, x], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 560 - sz, width: sz, height: sz, boxSizing: 'border-box', border: `7px dashed ${VIO}`, borderRadius: 16, background: VT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz * 0.7, fontWeight: 900, color: VIO }}>?</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
