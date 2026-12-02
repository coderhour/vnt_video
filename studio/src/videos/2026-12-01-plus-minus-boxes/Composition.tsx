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

export const SLUG = '2026-12-01-plus-minus-boxes';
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
/** Scene-relative frame of a spoken word (exact token from words.json, e.g. 'twenty-six'); several tokens = a phrase, first token's frame. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dimAt?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, dimAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * (1 - 0.6 * ease(f, dimAt, 8)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

/** Green answer pill (the ANSWER style: green; an impossible value is always red and struck). */
const Res: React.FC<{ x: number; y: number; text: string; start: number; end?: number; size?: number }> = ({ x, y, text, start, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '6px 56px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};
const QBox: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <span style={{ display: 'inline-block', minWidth: size * 1.1, textAlign: 'center', background: VT, border: `4px solid ${VIO}`, color: VIO, borderRadius: 16, fontSize: size, fontWeight: 900, lineHeight: 1.15 }}>?</span>
);

// ---------- the sign row: 1 [] 2 [] 3 ... ----------
const TW = 110, BW = 90, GP = 14, TH = 130;
const UNIT = TW + BW + 2 * GP;
const rowW = (n: number) => n * TW + (n - 1) * BW + 2 * (n - 1) * GP;
/** Tile centre x (px, unscaled) from the row's left edge. */
const tcx = (i: number) => i * UNIT + TW / 2;
type Sym = '?' | '+' | '−';
type Tint = 'vio' | 'amb' | 'red' | 'dim' | null;
const SignRow: React.FC<{
  n?: number; cx: number; y: number; scale?: number; fs?: number; start?: number; end?: number;
  box?: (j: number, f: number) => Sym; tile?: (i: number, f: number) => Tint; lead?: number; hotBox?: (j: number, f: number) => boolean;
}> = ({ n = 7, cx, y, scale = 1, fs = 96, start = 0, end = INF, box = () => '?', tile = () => null, lead = INF, hotBox = () => false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = rowW(n);
  return (
    <div style={{ position: 'absolute', left: cx - (w * scale) / 2, top: y, width: w, height: TH, display: 'flex', alignItems: 'center', gap: GP, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {f >= lead && (
        <div style={{ position: 'absolute', left: -78, top: 34, width: 62, height: 62, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, lead)})` }}>+</div>
      )}
      {Array.from({ length: 2 * n - 1 }, (_, k) => {
        if (k % 2 === 0) {
          const i = k / 2;
          const t = tile(i, f);
          const bg = t === 'vio' ? VT : t === 'amb' ? 'rgba(245,159,10,0.22)' : t === 'red' ? 'rgba(239,67,67,0.16)' : NEU;
          const bd = t === 'vio' ? VIO : t === 'amb' ? AMB : t === 'red' ? RED : '#cfd4e2';
          return (
            <div key={k} style={{ width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, background: bg, border: `6px solid ${bd}`, opacity: t === 'dim' ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: t === 'red' ? RED : C.ink }}>
              {i + 1}
            </div>
          );
        }
        const j = (k - 1) / 2;
        const s = box(j, f);
        const col = s === '+' ? GRN : s === '−' ? RED : VIO;
        const hot = hotBox(j, f);
        return (
          <div key={k} style={{ width: BW, height: BW, boxSizing: 'border-box', borderRadius: 18, border: `5px ${s === '?' ? 'dashed' : 'solid'} ${hot ? AMB : VIO}`, background: s === '?' ? 'transparent' : s === '+' ? 'rgba(12,194,129,0.14)' : 'rgba(239,67,67,0.14)', boxShadow: hot ? `0 0 22px ${AMB}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: col, marginLeft: 0 }}>
            {s}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number line (sums 0..27, results -26..28 in steps of 2) ----------
type Tick = { labAt?: number; labCol?: string; dotAt?: number; dotCol?: string; litAt?: number; crossAt?: number; redAt?: number; red?: string; pulse?: number; ring?: number; labStrike?: boolean };
const Line: React.FC<{ n: number; x0: number; step: number; y: number; text: (i: number) => string; spec?: Record<number, Tick>; start?: number; end?: number; r?: number; fs?: number; glow?: number }> = ({
  n, x0, step, y, text, spec = {}, start = 0, end = INF, r = 22, fs = 48, glow = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (i: number) => x0 + i * step;
  const grow = ease(f, start, 22);
  const g = ease(f, glow, 14);
  const els: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const t = spec[i] ?? {};
    const hh = 32 + 14 * g;
    els.push(<div key={`t${i}`} style={{ position: 'absolute', left: px(i) - 2, top: y - hh / 2, width: 4, height: hh, borderRadius: 2, background: g > 0.5 ? GRN : MET, opacity: px(i) - x0 <= (n - 1) * step * grow ? 1 : 0 }} />);
    if (t.dotAt !== undefined && f >= t.dotAt) {
      const lit = t.litAt === undefined || f >= t.litAt;
      els.push(<div key={`d${i}`} style={{ position: 'absolute', left: px(i) - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: lit ? (t.dotCol ?? GRN) : MET, transform: `scale(${Math.min(1.15, pop(f, t.dotAt))})`, boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }} />);
    }
    if (t.labAt !== undefined && f >= t.labAt) {
      els.push(<div key={`l${i}`} style={{ position: 'absolute', left: px(i), top: y - r - 14 - fs * 1.2, transform: 'translateX(-50%)', fontSize: fs, lineHeight: 1.2, fontWeight: 800, color: t.labCol ?? C.ink, opacity: ease(f, t.labAt, 8), whiteSpace: 'nowrap', ...(t.labStrike ? { fontWeight: 900, textDecoration: 'line-through', textDecorationThickness: 5 } : {}) }}>{text(i)}</div>);
    }
    if (t.crossAt !== undefined && f >= t.crossAt) {
      const s = Math.min(1.1, pop(f, t.crossAt)) * (1 + (t.pulse !== undefined && f >= t.pulse ? 0.3 * Math.sin(Math.PI * Math.min(1, (f - t.pulse) / 24)) : 0));
      const L = 2 * r + 10;
      els.push(
        <div key={`x${i}`} style={{ position: 'absolute', left: px(i) - L / 2, top: y - L / 2, width: L, height: L, transform: `scale(${s})` }}>
          {[45, -45].map((a) => <div key={a} style={{ position: 'absolute', left: 0, top: L / 2 - 5, width: L, height: 10, borderRadius: 5, background: RED, transform: `rotate(${a}deg)` }} />)}
        </div>,
      );
    }
    if (t.ring !== undefined && f >= t.ring) {
      const L = 2 * r + 36;
      els.push(<div key={`r${i}`} style={{ position: 'absolute', left: px(i) - L / 2, top: y - L / 2, width: L, height: L, borderRadius: '50%', border: `5px dashed ${RED}`, boxSizing: 'border-box', opacity: ease(f, t.ring, 8) }} />);
    }
    if (t.redAt !== undefined && f >= t.redAt) {
      els.push(<div key={`q${i}`} style={{ position: 'absolute', left: px(i), top: y + r + 12, transform: 'translateX(-50%)', fontSize: fs, lineHeight: 1.2, fontWeight: 900, color: RED, textDecoration: 'line-through', textDecorationThickness: 5, opacity: ease(f, t.redAt, 8), whiteSpace: 'nowrap' }}>{t.red ?? text(i)}</div>);
    }
  }
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0 - 12, top: y - 4, width: ((n - 1) * step + 24) * grow, height: 8, borderRadius: 4, background: MET }} />
      {els}
    </div>
  );
};

/** Mirror arcs under a number line (pixel x of both ends). */
const Arcs: React.FC<{ y: number; items: { a: number; b: number; at: number; col?: string; w?: number }[]; max?: number }> = ({ y, items, max = 150 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {items.map((it, k) => {
        if (f < it.at) return null;
        const d = Math.min(max, (it.b - it.a) * 0.09 + 6);
        const p = ease(f, it.at, 16);
        return <path key={k} d={`M ${it.a} ${y} A ${(it.b - it.a) / 2} ${d} 0 0 0 ${it.b} ${y}`} fill="none" stroke={it.col ?? VIO} strokeWidth={it.w ?? 5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.9} />;
      })}
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const SQ = T`1 \;\square\; 2 \;\square\; 3 \;\square\; 4 \;\square\; 5 \;\square\; 6 \;\square\; 7`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>A + or a − sign is put in each box</>)} of <Tex tex={SQ} size={sz} />, and the result is worked out. {mk(m2, 'How many different results are possible?')}
    </div>
  );
};
const CHOICES = ['14', '26', '27', '28', '64'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro / question / asked / pause ----------
const FLICK = (j: number, f: number): Sym => (['+', '−', '?'] as Sym[])[(Math.floor((f + j * 9) / (14 + j * 4)) + j) % 3];

const Intro: SceneComponent = ({ scene }) => (
  <>
    <SignRow cx={960} y={330} box={FLICK} />
    <Chip x={960} y={500} center start={wd(scene, 0, 'six')} color={VIO} soft size={56}>6 boxes</Chip>
    <Chip x={960} y={640} center start={wd(scene, 0, 'how')} color={GRN} size={68}>How many totals?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['fourteen', 'twenty-six', 'twenty-seven', 'twenty-eight', 'sixty-four'].map((w) => wd(scene, 2, w));
  return (
    <>
      <SignRow cx={960} y={330 - 170 * k} scale={1 - 0.25 * k} />
      <QCard y={290} w={1800} sz={52} m1={wd(scene, 1, 'plus')} m2={wd(scene, 2, 'how')} />
      <ChoiceRow x={120} y={620} size={56} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const g = wd(scene, 0, 'boxes');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={400} size={48} />
      <SignRow cx={960} y={500} scale={0.7} hotBox={(j, f) => f >= g + j * 7 && f < g + j * 7 + 26} lead={wd(scene, 0, 'one')} />
      <Label x={960} y={625} start={wd(scene, 0, 'six')} size={60}>6 boxes → 6 signs to choose</Label>
      <Label x={960} y={725} start={wd(scene, 0, 'one')} size={56}>the 1 in front has no box → always added</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <SignRow cx={520} y={620} scale={0.6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: start from all plus ----------
const SX0 = 66, SSTEP = 66, SY = 540;
const spx = (i: number) => SX0 + SSTEP * i;
const sumTxt = (i: number) => String(i);

const Start: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const plusAt = wd(scene, 0, 'plus');
  const swAt = wd(scene, 1, 'minus');
  const fiveAt = wd(scene, 1, 'five');
  const rowL = 960 - (rowW(7) * 0.6) / 2;
  const t5 = rowL + 0.6 * tcx(4);
  return (
    <>
      <SignRow cx={960} y={150} scale={0.6}
        box={(j, f) => (j === 3 && f >= swAt ? '−' : f >= plusAt + j * 5 ? '+' : '?')}
        tile={(i, f) => (f >= L4 ? (i === 0 ? 'dim' : 'vio') : i === 4 && f >= fiveAt ? 'red' : null)} />
      <EqSplit x={960} y={330} center size={64} dimAt={wd(scene, 1, 'minus')} parts={[
        [T`1 + 2`, wd(scene, 0, 'two')], [T`+ 3 + 4 + 5 + 6`, wd(scene, 0, 'way')], [T`+ 7 =`, wd(scene, 0, 'seven')], [T`28`, wd(scene, 0, 'twenty-eight')],
      ]} lastColor={GRN} />
      <Label x={330} y={345} size={48} color={MET} start={wd(scene, 1, 'minus')}>all plus</Label>
      <Chip x={t5 - 210} y={232} center soft color={RED} size={48} start={wd(scene, 1, 'lose')} end={L3}>−5 (lost)</Chip>
      <Chip x={t5 + 250} y={232} center soft color={RED} size={48} start={wd(scene, 1, 'take')} end={L3}>−5 (taken away)</Chip>
      <EqSplit x={960} y={440} center size={64} parts={[
        [W('drop ='), wd(scene, 2, 'drops')], [T`10`, wd(scene, 2, 'ten')], [T`= 2 \times 5`, wd(scene, 2, 'twice')],
      ]} end={L4} />
      <Card x={210} y={570} w={1500} h={120} start={wd(scene, 2, 'switch')} color={VIO} />
      <Label x={960} y={600} size={56} start={wd(scene, 2, 'switch')} end={L4}>switch numbers → total drops by 2 × (their sum)</Label>
      <Label x={960} y={600} size={56} start={L4 + 2}>result = 28 − 2 × (switched sum)</Label>
      <Chip x={550} y={232} center soft color={MET} size={48} start={L4 + 10}>no box</Chip>
      <Chip x={960} y={730} center color={VIO} size={56} start={wd(scene, 3, 'which')}>which switched sums?</Chip>
    </>
  );
};

// ---------- solution 1: the sums ----------
const sumsBase = (): Record<number, Tick> => {
  const s: Record<number, Tick> = {};
  for (let v = 0; v <= 13; v++) if (v !== 1) s[v] = { dotAt: -999, labAt: -999 };
  s[1] = { crossAt: -999, labAt: -999, labCol: RED, labStrike: true };
  return s;
};

const Sums: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const spec: Record<number, Tick> = {};
  spec[0] = { dotAt: wd(scene, 0, 'zero'), labAt: wd(scene, 0, 'zero') };
  spec[1] = { labAt: wd(scene, 0, 'one'), labCol: RED, labStrike: true, crossAt: wd(scene, 0, 'no') };
  const names2 = ['two', 'three', 'four', 'five', 'six', 'seven'];
  names2.forEach((nm, k) => { spec[k + 2] = { dotAt: wd(scene, 1, nm), labAt: wd(scene, 1, nm) }; });
  const l3: [number, string][] = [[8, 'eight'], [9, 'nine'], [10, 'ten']];
  l3.forEach(([v, nm]) => { spec[v] = { dotAt: wd(scene, 2, nm), labAt: wd(scene, 2, nm) }; });
  const l4: [number, string][] = [[11, 'eleven'], [12, 'twelve'], [13, 'thirteen']];
  l4.forEach(([v, nm]) => { spec[v] = { dotAt: wd(scene, 3, nm), labAt: wd(scene, 3, nm) }; });
  const ping = names2.map((nm) => wd(scene, 1, nm));
  return (
    <>
      <SignRow cx={960} y={150} scale={0.6}
        tile={(i, f) => {
          if (i === 0) return 'dim';
          const p = ping[i - 1];
          return f >= p && f < p + 20 ? 'amb' : 'vio';
        }} />
      <Line n={28} x0={SX0} step={SSTEP} y={SY} text={sumTxt} spec={spec} />
      <Label x={960} y={650} size={56} color={RED} start={wd(scene, 0, 'smallest')} end={L3}>smallest switch: 2</Label>
      {/* L3 */}
      <EqSplit x={420} y={650} center size={58} parts={[[T`8 =`, wd(scene, 2, 'eight')], [T`2 +`, wd(scene, 2, 'two')], [T`6`, wd(scene, 2, 'six')]]} />
      <EqSplit x={960} y={650} center size={58} parts={[[T`9 =`, wd(scene, 2, 'nine')], [T`2 +`, wd(scene, 2, 'two', 1)], [T`7`, wd(scene, 2, 'seven')]]} />
      <EqSplit x={1500} y={650} center size={58} parts={[[T`10 =`, wd(scene, 2, 'ten')], [T`3 +`, wd(scene, 2, 'three')], [T`7`, wd(scene, 2, 'seven', 1)]]} />
      {/* L4 */}
      <EqSplit x={420} y={745} center size={58} parts={[[T`11 =`, wd(scene, 3, 'eleven')], [T`4 +`, wd(scene, 3, 'four')], [T`7`, wd(scene, 3, 'seven')]]} />
      <EqSplit x={960} y={745} center size={58} parts={[[T`12 =`, wd(scene, 3, 'twelve')], [T`5 +`, wd(scene, 3, 'five')], [T`7`, wd(scene, 3, 'seven', 1)]]} />
      <EqSplit x={1500} y={745} center size={58} parts={[[T`13 =`, wd(scene, 3, 'thirteen')], [T`6 +`, wd(scene, 3, 'six')], [T`7`, wd(scene, 3, 'seven', 2)]]} />
      {/* L5 */}
      <Bracket x0={spx(0) - 20} x1={spx(13) + 20} y={425} start={wd(scene, 4, 'every')} />
      <Label x={(spx(0) + spx(13)) / 2} y={325} size={56} color={GRN} start={wd(scene, 4, 'every')}>all work, except 1</Label>
    </>
  );
};

/** A bracket over a span: horizontal bar with short ends going down. */
const Bracket: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; color?: string }> = ({ x0, x1, y, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * p, height: 22, boxSizing: 'border-box', borderTop: `8px solid ${color}`, borderLeft: `8px solid ${color}`, borderRight: p > 0.98 ? `8px solid ${color}` : 'none', borderRadius: 6 }} />;
};

const Mirror: SceneComponent = ({ scene }) => {
  const spec = sumsBase();
  const labs = wd(scene, 0, 'twenty-seven');
  spec[27] = { labAt: labs };
  // L3
  spec[27].dotAt = wd(scene, 2, 'twenty-seven');
  spec[14] = { dotAt: wd(scene, 2, 'fourteen'), labAt: wd(scene, 2, 'fourteen') };
  const fillAt = wd(scene, 2, 'every');
  const items: { a: number; b: number; at: number; col?: string; w?: number }[] = [
    { a: spx(0), b: spx(27), at: wd(scene, 2, 'mirrors') },
    { a: spx(13), b: spx(14), at: wd(scene, 2, 'thirteen') },
  ];
  for (let s = 2; s <= 12; s++) {
    const t = fillAt + (s - 2) * 3;
    items.push({ a: spx(s), b: spx(27 - s), at: t, w: 3 });
    spec[27 - s] = { dotAt: t + 10 };
  }
  spec[26] = { crossAt: wd(scene, 3, 'switch') };
  items.push({ a: spx(1), b: spx(26), at: wd(scene, 3, 'mirror'), col: RED, w: 6 });
  const sw = wd(scene, 1, 'switch'), oth = wd(scene, 1, 'other');
  return (
    <>
      <SignRow cx={960} y={150} scale={0.6}
        tile={(i, f) => {
          if (i === 0) return 'dim';
          if (f >= sw && f < oth) return i === 1 || i === 5 ? 'amb' : 'vio';
          if (f >= oth) return i === 2 || i === 3 || i === 4 || i === 6 ? 'amb' : 'vio';
          return 'vio';
        }} />
      <EqSplit x={960} y={245} center size={60} parts={[[T`2 + 3 + 4 + 5 + 6 + 7`, wd(scene, 0, 'two')], [T`= 27`, wd(scene, 0, 'twenty-seven')]]} />
      <EqSplit x={960} y={335} center size={64} parts={[[W('new sum ='), wd(scene, 1, 'becomes')], [T`27`, wd(scene, 1, 'twenty-seven')], [W('− old sum'), wd(scene, 1, 'minus')]]} />
      <Line n={28} x0={SX0} step={SSTEP} y={SY} text={sumTxt} spec={spec} start={-100} />
      <Arcs y={SY + 34} items={items} />
      <Eq x={1640} y={745} center size={64} start={wd(scene, 3, 'one')} tex={T`27 - 1`} />
      <Label x={1150} y={745} size={64} color={RED} start={wd(scene, 3, 'impossible')}>Impossible!</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const spec: Record<number, Tick> = {};
  const slots: number[] = [];
  for (let v = 0; v < 28; v++) {
    if (v === 1 || v === 26) continue;
    spec[v] = { dotAt: -999 };
    slots.push(v);
  }
  const both = wd(scene, 1, 'both');
  spec[1] = { crossAt: -999, pulse: both };
  spec[26] = { crossAt: -999, pulse: both };
  const t0 = wd(scene, 0, 'each', 0, 6);
  const end = lineEnd(scene, 3);
  return (
    <>
      <ChoiceRow x={120} y={125} size={56} greenAt={L4} />
      <Line n={28} x0={SX0} step={SSTEP} y={330} text={sumTxt} spec={spec} start={-100} />
      {slots.map((v, k) => <Slot key={v} x={spx(v)} y={430} start={t0 + k * 3} />)}
      <Label x={960} y={585} size={60} start={wd(scene, 0, 'different')} end={L2}>different sums → different results</Label>
      <EqSplit x={960} y={585} center size={64} end={L3} parts={[[W('0 to 27'), wd(scene, 1, 'zero')], [W('→ 28 sums'), wd(scene, 1, 'twenty-eight')]]} />
      <Label x={960} y={690} size={60} color={RED} start={both} end={L3}>both gaps ×</Label>
      <EqSplit x={960} y={585} center size={64} end={L4} parts={[[W('28 sums − both gaps ='), wd(scene, 2, 'number')], [<QBox key="q" size={64} />, wd(scene, 2, 'is')]]} />
      <EqSplit x={960} y={585} center size={64} parts={[[W('28 sums − both gaps ='), L4], [<span key="a" style={{ color: OK, fontWeight: 900 }}>26</span>, L4]]} />
      <Res x={960} y={690} text="26 results" start={L4} />
      <Confetti x={960} y={600} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};
const Slot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 2, top: y - 82, width: 4, height: 70 * p, background: MET, borderRadius: 2 }} />
      <div style={{ position: 'absolute', left: x - 14, top: y - 16, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `18px solid ${MET}`, opacity: p, transform: 'translateY(-4px)' }} />
      <div style={{ position: 'absolute', left: x - 22, top: y + 8, width: 44, height: 44, borderRadius: 10, background: VIO, opacity: p, transform: `scale(${pop(f, start)})` }} />
    </>
  );
};

// ---------- solution 2: the even window ----------
const resTxt = (i: number) => { const v = -26 + 2 * i; return v < 0 ? `−${-v}` : String(v); };

const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const plusAt = wd(scene, 0, 'plus'), minAt = wd(scene, 1, 'minus');
  const spec: Record<number, Tick> = {};
  spec[27] = { dotAt: wd(scene, 0, 'twenty-eight'), labAt: wd(scene, 0, 'twenty-eight') };
  spec[0] = { dotAt: wd(scene, 1, 'twenty-six'), labAt: wd(scene, 1, 'twenty-six') };
  spec[26] = { crossAt: wd(scene, 4, 'twenty-six'), redAt: wd(scene, 4, 'twenty-six') };
  spec[1] = { crossAt: wd(scene, 5, 'twenty-four'), redAt: wd(scene, 5, 'twenty-four') };
  const sw = wd(scene, 6, 'every');
  for (let i = 2; i <= 25; i++) spec[i] = { dotAt: sw + (i - 2) * 2 };
  const x = (i: number) => SX0 + SSTEP * i;
  return (
    <>
      <SignRow cx={960} y={150} scale={0.6} box={(j, f) => (f >= minAt ? '−' : f >= plusAt + j * 4 ? '+' : '?')} />
      <EqSplit x={960} y={250} center size={64} end={at(scene, 1)} parts={[[T`1 + 2 + 3 + 4 + 5 + 6 + 7 =`, wd(scene, 0, 'all')], [T`28`, wd(scene, 0, 'twenty-eight')]]} lastColor={GRN} />
      <EqSplit x={960} y={250} center size={64} end={L3} parts={[[T`1 - 2 - 3 - 4 - 5 - 6 - 7 =`, wd(scene, 1, 'one')], [T`-26`, wd(scene, 1, 'twenty-six')]]} />
      <Label x={190} y={410} size={52} color={MET} start={wd(scene, 1, 'smallest')} end={L3}>smallest</Label>
      <Label x={1760} y={410} size={52} color={MET} start={wd(scene, 0, 'biggest')} end={L3}>biggest</Label>
      <Line n={28} x0={SX0} step={SSTEP} y={560} text={resTxt} spec={spec} glow={wd(scene, 2, 'even')} />
      {/* L3 */}
      <Label x={960} y={250} size={56} start={wd(scene, 2, 'switch')} end={L4}>switch → moves by twice a number → always even</Label>
      <Label x={960} y={650} size={56} color={GRN} start={wd(scene, 2, 'even')} end={L4}>even numbers only</Label>
      {/* L4 */}
      <Bracket x0={x(0) - 16} x1={x(27) + 16} y={425} start={wd(scene, 3, 'up')} end={L5} />
      <EqSplit x={960} y={320} center size={60} end={L5} parts={[[W('−26 to 28'), wd(scene, 3, 'minus')], [W('→ 28 even numbers'), wd(scene, 3, "that's")]]} />
      {/* L5 / L6 */}
      <Label x={1620} y={330} size={50} start={wd(scene, 4, 'two')} end={L6}>2 below the top</Label>
      <Label x={1180} y={730} size={50} color={RED} start={wd(scene, 4, 'needs')} end={L6}>needs a switch of 1: the 1 has no box</Label>
      <Label x={360} y={330} size={50} start={wd(scene, 5, 'two')} end={L7}>2 above the bottom</Label>
      <Label x={640} y={730} size={50} color={RED} start={wd(scene, 5, 'needs')} end={L7}>needs a 1 to switch back</Label>
      {/* L7 */}
      <Label x={960} y={265} size={60} start={wd(scene, 6, 'cross')} end={L8}>28 even numbers − both ×</Label>
      <Res x={960} y={350} text="26 results" start={wd(scene, 6, 'twenty-six')} end={L8} size={72} />
      {/* L8 */}
      <Chip x={960} y={250} center color={GRN} size={60} start={L8 + 4}>When to use it</Chip>
      <Label x={960} y={350} size={60} start={wd(scene, 7, 'numbers')} weight={900}>numbers in a row → no gaps in the middle</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; dimAt: number; value: string; children?: React.ReactNode }> = ({ x, y, w = 920, h = 345, start, dimAt, value, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 10)) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Chip x={24} y={16} start={start} color={RED} size={56}>{value}</Chip>
      {children}
    </div>
  );
};
const MX0 = 46, MSTEP = 31, MY = 225;

const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const fn = (i: number) => { const v = -26 + 2 * i; return v < 0 ? `−${-v}` : String(v); };
  // card 28
  const s28: Record<number, Tick> = {};
  const sw28 = wd(scene, 2, 'every');
  for (let v = 0; v < 28; v++) s28[v] = v === 1 || v === 26 ? { crossAt: wd(scene, 2, 'even'), pulse: wd(scene, 2, 'even', 0, 6), redAt: wd(scene, 2, 'even') } : { dotAt: sw28 + v * 2 };
  s28[0] = { dotAt: sw28, labAt: wd(scene, 2, 'zero') };
  s28[27] = { dotAt: sw28 + 54, labAt: wd(scene, 2, 'twenty-seven') };
  // card 27
  const s27: Record<number, Tick> = {};
  for (let v = 0; v < 28; v++) if (v !== 1 && v !== 26) s27[v] = { dotAt: -999 };
  s27[1] = { crossAt: wd(scene, 3, 'one'), redAt: wd(scene, 3, 'one') };
  s27[26] = { ring: wd(scene, 3, 'missed'), crossAt: wd(scene, 3, 'missed') };
  // card 14: results line, index = (value + 26) / 2
  const s14: Record<number, Tick> = {};
  const lit0 = wd(scene, 4, 'kept');
  const neg = wd(scene, 4, 'negative');
  for (let i = 13; i < 28; i++) s14[i] = i === 26 ? { crossAt: lit0, redAt: lit0 } : { dotAt: lit0 + (i - 13) * 2 };
  for (let i = 0; i < 13; i++) s14[i] = { dotAt: lit0 + 30, litAt: neg + i * 2 };
  s14[1] = { crossAt: neg + 2, redAt: neg + 2 };
  return (
    <>
      <TrapCard x={40} y={135} start={0} dimAt={L2} value="64">
        <EqSplit x={190} y={22} size={48} parts={[[T`2 \times 2 \times 2 \times 2 \times 2 \times 2`, wd(scene, 0, 'two')], [T`= 64`, wd(scene, 0, 'boxes')]]} />
        <Label x={24} y={100} center={false} size={48} start={wd(scene, 0, 'two')} end={at(scene, 1)}>6 boxes, 2 choices each</Label>
        <SignRow cx={24 + (rowW(7) * 0.45) / 2} y={105} scale={0.45} fs={108} start={wd(scene, 1, 'switching')}
          box={(j) => (j === 0 || j === 3 ? '−' : '+')} tile={(i) => (i === 1 || i === 4 ? 'red' : null)} />
        <SignRow cx={24 + (rowW(7) * 0.45) / 2} y={185} scale={0.45} fs={108} start={wd(scene, 1, 'or')}
          box={(j) => (j === 1 || j === 2 ? '−' : '+')} tile={(i) => (i === 2 || i === 3 ? 'red' : null)} />
        <Chip x={712} y={112} start={wd(scene, 1, 'fourteen')} color={RED} soft size={48}>−14</Chip>
        <Chip x={712} y={192} start={wd(scene, 1, 'fourteen')} color={RED} soft size={48}>−14</Chip>
        <Label x={24} y={268} center={false} size={52} color={VIO} start={wd(scene, 1, 'both')}>same result!</Label>
        <Strike x={180} y={48} w={620} start={wd(scene, 1, 'fourteen', 0, 10)} />
      </TrapCard>
      <TrapCard x={980} y={135} start={L2} dimAt={L3} value="28">
        <EqSplit x={190} y={22} size={64} parts={[[W('0 to 27 → 28'), wd(scene, 2, 'zero')]]} />
        <Strike x={180} y={50} w={400} start={wd(scene, 2, 'even')} />
        <Line n={28} x0={MX0} step={MSTEP} y={MY} text={sumTxt} spec={s28} r={11} fs={48} start={wd(scene, 2, 'every') - 4} />
      </TrapCard>
      <TrapCard x={40} y={495} start={L3} dimAt={L4} value="27">
        <EqSplit x={190} y={22} size={52} parts={[[T`28 - 1 = 27`, wd(scene, 3, 'twenty-seven')]]} />
        <Line n={28} x0={MX0} step={MSTEP} y={MY} text={sumTxt} spec={s27} r={11} fs={48} start={L3 + 4} />
        <Label x={800} y={MY + 40} size={48} color={RED} start={wd(scene, 3, 'missed')}>missed</Label>
      </TrapCard>
      <TrapCard x={980} y={495} start={L4} dimAt={INF} value="14">
        <EqSplit x={190} y={22} size={64} parts={[[W('results of 0 or more → 14'), wd(scene, 4, 'only')]]} />
        <Line n={28} x0={MX0} step={MSTEP} y={MY} text={fn} spec={s14} r={11} fs={48} start={L4 + 4} />
        <Label x={250} y={MY + 40} size={48} color={VIO} start={wd(scene, 4, 'count')}>count too!</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <SignRow n={5} cx={960} y={300} start={wd(scene, 0, 'turn')} />
    <Chip x={960} y={500} center start={wd(scene, 0, 'four')} color={VIO} soft size={56}>4 boxes</Chip>
    <Chip x={960} y={640} center start={wd(scene, 1, 'how')} color={GRN} size={68}>How many results?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <SignRow n={5} cx={640} y={300} scale={0.9} />
    <Chip x={640} y={500} center start={0} color={VIO} soft size={56}>4 boxes: + or −</Chip>
    <Chip x={640} y={640} center start={6} color={GRN} size={64}>How many results?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VX0 = 260, VSTEP = 100, VY = 500;
const vpx = (i: number) => VX0 + VSTEP * i;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const spec: Record<number, Tick> = {};
  spec[0] = { dotAt: wd(scene, 1, 'zero'), labAt: wd(scene, 1, 'zero') };
  spec[14] = { dotAt: wd(scene, 1, 'fourteen'), labAt: wd(scene, 1, 'fourteen') };
  const a2 = wd(scene, 2, 'two'), a5 = wd(scene, 2, 'five'), b6 = wd(scene, 2, 'six'), b9 = wd(scene, 2, 'nine');
  for (let v = 2; v <= 5; v++) { const t = Math.round(a2 + ((v - 2) * (a5 - a2)) / 3); spec[v] = { dotAt: t, labAt: t }; }
  for (let v = 6; v <= 9; v++) { const t = Math.round(b6 + ((v - 6) * (b9 - b6)) / 3); spec[v] = { dotAt: t, labAt: t, dotCol: VIO }; }
  const m0 = wd(scene, 2, 'mirrors');
  const items: { a: number; b: number; at: number; col?: string; w?: number }[] = [];
  [[0, 14], [2, 12], [3, 11], [4, 10]].forEach(([a, b], k) => {
    items.push({ a: vpx(a), b: vpx(b), at: m0 - 6 + k * 5, w: k === 0 ? 6 : 4 });
    if (b !== 14) spec[b] = { dotAt: m0 - 6 + k * 5 + 12 };
  });
  spec[1] = { labAt: wd(scene, 3, 'one'), labCol: RED, labStrike: true, crossAt: wd(scene, 3, "can't") };
  spec[13] = { crossAt: wd(scene, 3, 'neither') };
  return (
    <>
      <SignRow n={5} cx={960} y={130} scale={0.6} />
      <EqSplit x={960} y={235} center size={64} end={L2} parts={[[T`1 + 2 + 3 + 4 + 5 =`, wd(scene, 0, 'all')], [T`15`, wd(scene, 0, 'fifteen')]]} lastColor={GRN} />
      <Label x={960} y={325} size={60} start={wd(scene, 0, 'drops')} end={L2}>drop = 2 × (switched number)</Label>
      <EqSplit x={960} y={235} center size={64} end={L5} parts={[[T`2 + 3 + 4 + 5`, wd(scene, 1, 'two')], [T`= 14`, wd(scene, 1, 'fourteen')]]} />
      <Line n={15} x0={VX0} step={VSTEP} y={VY} text={(i) => String(i)} spec={spec} r={26} start={L2} />
      <Label x={vpx(3.5)} y={335} size={52} color={GRN} start={wd(scene, 2, 'singles')} end={L5}>singles</Label>
      <Label x={vpx(7.5)} y={335} size={52} color={VIO} start={wd(scene, 2, 'pairs')} end={L5}>pairs</Label>
      <Arcs y={VY + 40} items={items} />
      <Eq x={960} y={690} center size={64} start={wd(scene, 3, 'mirror')} end={L5} tex={T`14 - 1`} />
      <EqSplit x={620} y={690} center size={64} end={L6} parts={[[W('15 sums − both gaps ='), wd(scene, 4, 'fifteen')], [<QBox key="q" size={64} />, wd(scene, 4, 'gives')]]} />
      <EqSplit x={620} y={690} center size={64} parts={[[W('15 sums − both gaps ='), L6], [<span key="a" style={{ color: OK, fontWeight: 900 }}>13</span>, L6]]} />
      <Res x={1500} y={675} text="13 results" start={L6} />
      <Confetti x={1500} y={690} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'switching')} end={L2} size={74} weight={900}>Plus → minus:</Label>
      <Label x={960} y={350} start={wd(scene, 0, 'drops')} end={L2} size={64} weight={800}>the total drops by TWICE that number</Label>
      <Chip x={960} y={500} center start={wd(scene, 0, 'twice')} end={L2} color={GRN} size={62}>drop = 2 × (switched number)</Chip>
      <Label x={960} y={260} start={wd(scene, 1, 'list')} end={L3 + 400} size={74} weight={900} color={GRN}>List the sums you can switch</Label>
      <Label x={960} y={380} start={wd(scene, 1, 'hunt')} end={L3 + 400} size={64} weight={800}>Hunt for the gaps near the ends</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy flipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Start,
  'sol1-sums': Sums,
  'sol1-mirror': Mirror,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the sign row in two lines, mixed signs, "= ?". No answer, no choices.
const TT = 80, TB = 64;
const ThumbRow: React.FC<{ nums: number[]; signs: string[]; lead?: boolean; tail?: React.ReactNode }> = ({ nums, signs, lead = false, tail }) => {
  const box = (s: string, k: string) => (
    <div key={k} style={{ width: TB, height: TB, boxSizing: 'border-box', borderRadius: 16, border: `5px ${s === '?' ? 'dashed' : 'solid'} ${VIO}`, background: s === '+' ? 'rgba(12,194,129,0.16)' : s === '−' ? 'rgba(239,67,67,0.16)' : 'transparent', color: s === '+' ? GRN : s === '−' ? RED : VIO, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s}</div>
  );
  const out: React.ReactNode[] = [];
  if (lead) out.push(box(signs[0], 'lead'));
  nums.forEach((n, i) => {
    out.push(<div key={`n${i}`} style={{ width: TT, height: 104, boxSizing: 'border-box', borderRadius: 16, border: '5px solid #cfd4e2', background: NEU, fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>);
    const s = signs[i + (lead ? 1 : 0)];
    if (s !== undefined && i < nums.length - 1) out.push(box(s, `b${i}`));
  });
  if (tail) out.push(<span key="tail">{tail}</span>);
  return <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{out}</div>;
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Pick Your', <span key="u" style={{ color: RED }}>Signs!</span>]}>
    <div style={{ width: 660, marginLeft: -50, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 34 }}>
      <ThumbRow nums={[1, 2, 3, 4]} signs={['+', '−', '?']} />
      <div style={{ marginLeft: TB + 8 }}><ThumbRow nums={[5, 6, 7]} signs={['−', '+', '?']} lead tail={<span style={{ marginLeft: 6, background: AMB, color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>= ?</span>} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void Badge;
