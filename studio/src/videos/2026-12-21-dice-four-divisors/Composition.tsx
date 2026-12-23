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

export const SLUG = '2026-12-21-dice-four-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const PIP = '#7b61ff';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth occurrence of spoken token `tok` in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (let k = 0; k < ws.length; k++) {
    if (ws[k][0] === tok) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`token "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Scene-relative frame of the kth word of line i. */
const wi = (s: Scene, i: number, k: number) => s.lines[i].from + WS(s, i)[k][1];
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX; nodes are plain text (size*0.78 px, so use size >= 64). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; opacity?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: opacity * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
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
  return <div style={{ position: 'absolute', left: x, top: y - 5, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, opacity: 1 - ease(f, end - 8, 8) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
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

/** Pops in at `start` (optionally out at `end`); x,y = top-left of the child box. */
const At: React.FC<{ s: number; e?: number; x: number; y: number; rot?: number; slide?: number; children: React.ReactNode }> = ({ s, e = INF, x, y, rot = 0, slide = 0, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const p = pop(f, s);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, s, 6) * (1 - ease(f, e - 7, 7)), transform: `translateX(${(1 - ease(f, s, 14)) * slide}px) rotate(${rot}deg) scale(${slide ? 1 : p})` }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]],
};
/** White die, purple pips, rounded corners (24 px at size 100). */
const Die: React.FC<{ v: number; size: number; rot?: number; style?: React.CSSProperties }> = ({ v, size, rot = 0, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `rotate(${rot}deg)`, overflow: 'visible', filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.18))', ...style }}>
    <rect x={3} y={3} width={94} height={94} rx={24} fill="#fff" stroke="#d3d7e6" strokeWidth={3} />
    {PIPS[v].map(([r, c], i) => (
      <circle key={i} cx={26 + c * 24} cy={26 + r * 24} r={9} fill={PIP} />
    ))}
  </svg>
);
/** Eight-sided die: amber gem with its face number. */
const D8: React.FC<{ v: number | string; size: number; rot?: number; style?: React.CSSProperties }> = ({ v, size, rot = 0, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `rotate(${rot}deg)`, overflow: 'visible', filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.18))', ...style }}>
    <polygon points="50,2 94,26 94,74 50,98 6,74 6,26" fill={AMB} stroke="#d98200" strokeWidth={3} strokeLinejoin="round" />
    <polygon points="50,2 94,74 6,74" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={3} strokeLinejoin="round" />
    <text x={50} y={50} dominantBaseline="central" fontSize={Math.max(40, 4900 / size)} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Nunito, sans-serif">{v}</text>
  </svg>
);
/** An ordered roll: small die first, then the second die (a 6-sided die, or an 8-sided one when `big`). */
const Pair: React.FC<{ a: number; b: number; size?: number; big?: boolean; green?: boolean }> = ({ a, b, size = 76, big = false, green = false }) => (
  <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 12px', borderRadius: 22, background: green ? 'rgba(33,196,93,0.18)' : 'transparent' }}>
    <Die v={a} size={size} rot={-4} />
    {big ? <D8 v={b} size={size} rot={4} /> : <Die v={b} size={size} rot={4} />}
  </div>
);

// ---------- the question ----------
const CHOICES = [T`\dfrac{5}{36}`, T`\dfrac{2}{9}`, T`\dfrac{1}{4}`, T`\dfrac{5}{18}`, T`\dfrac{1}{3}`];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Mark on={m1}>Two fair six-sided dice</Mark> are rolled. What is the probability that the <Mark on={m2}>product</Mark> of the two numbers has <Mark on={m3}>exactly 4 positive divisors</Mark>?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.85) }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the times table ----------
const KEY = (r: number, c: number) => `${r}-${c}`;
const TimesTable: React.FC<{
  x0: number; y0: number; cell?: number; gridAt?: number; rowFill?: boolean;
  green?: Record<string, number>; ring?: Record<string, number>; cross?: Record<string, number>; red?: Record<string, number>; pulse?: Record<number, number>;
}> = ({ x0, y0, cell = 96, gridAt = -100, rowFill = false, green = {}, ring = {}, cross = {}, red = {}, pulse = {} }) => {
  const f = useCurrentFrame();
  const g = ease(f, gridAt, 14);
  const cells: React.ReactNode[] = [];
  for (let r = 1; r <= 6; r++) {
    for (let c = 1; c <= 6; c++) {
      const k = KEY(r, c);
      const fillAt = rowFill ? gridAt + 30 + (r - 1) * 7 + (c - 1) : -100;
      const shown = ease(f, fillAt, 6);
      const gr = green[k] !== undefined ? ease(f, green[k], 10) : 0;
      const rg = ring[k] !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ring[k]) / 34))) : 0;
      const pl = pulse[r * c] !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[r * c]) / 40))) : 0;
      const rd = red[k] !== undefined ? ease(f, red[k], 8) : 0;
      const cr = cross[k] !== undefined ? ease(f, cross[k], 10) : 0;
      const bg = gr > 0 ? `rgba(33,196,93,${0.1 + 0.3 * gr})` : rd > 0 ? `rgba(239,67,67,${0.2 * rd})` : pl > 0.02 ? `rgba(123,97,255,${0.28 * pl})` : '#fff';
      cells.push(
        <div key={k} style={{ position: 'absolute', left: x0 + c * cell, top: y0 + r * cell, width: cell - 6, height: cell - 6, boxSizing: 'border-box', borderRadius: 14, background: bg, border: `3px solid ${gr > 0 ? OK : rd > 0 ? RED : rg > 0.05 ? VIO : '#dfe2ee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.ink, transform: `scale(${1 + 0.12 * Math.max(rg, pl * 0.5)})` }}>
          <span style={{ opacity: shown }}>{r * c}</span>
          {cr > 0 && (
            <svg width={cell - 6} height={cell - 6} style={{ position: 'absolute', left: 0, top: 0 }}>
              <line x1={14} y1={14} x2={14 + (cell - 34) * cr} y2={14 + (cell - 34) * cr} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              <line x1={cell - 20} y1={14} x2={cell - 20 - (cell - 34) * cr} y2={14 + (cell - 34) * cr} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            </svg>
          )}
        </div>,
      );
    }
  }
  const hs = Math.round(cell * 0.74);
  return (
    <div style={{ opacity: g }}>
      {[1, 2, 3, 4, 5, 6].map((v) => (
        <div key={`h${v}`}>
          <div style={{ position: 'absolute', left: x0 + v * cell + (cell - 6 - hs) / 2, top: y0 + (cell - 6 - hs) / 2 }}><Die v={v} size={hs} /></div>
          <div style={{ position: 'absolute', left: x0 + (cell - 6 - hs) / 2, top: y0 + v * cell + (cell - 6 - hs) / 2 }}><Die v={v} size={hs} /></div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: x0, top: y0, width: cell - 6, height: cell - 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>×</div>
      {cells}
    </div>
  );
};

/** Dice + Sophie's notebook (intro; shrinks into the corner on the question). */
const IntroArt: React.FC<{ t?: { six: number; rolls: number; four: number; spot: number }; k: number }> = ({ t, k }) => {
  const f = useCurrentFrame();
  const settled = !t;
  const { six: sx, rolls: fr, four, spot } = t ?? { six: -100, rolls: -100, four: -100, spot: -100 };
  const b = settled ? -100 : 0;
  const s = 1 - 0.45 * k;
  const nb = settled ? 1 - Math.min(1, f / 12) : 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${200 * k}px, ${440 * k}px) scale(${s})` }}>
      <div style={{ position: 'absolute', left: 215, top: 340, ...fadeUp(f, b, 12) }}><Die v={4} size={230} rot={-5} /></div>
      <div style={{ position: 'absolute', left: 530, top: 345, ...fadeUp(f, b + 4, 12) }}><Die v={3} size={230} rot={4} /></div>
      <div style={{ position: 'absolute', left: 452, top: 400, fontSize: 90, fontWeight: 900, color: C.muted, ...fadeUp(f, b + 6, 12) }}>×</div>
      <div style={{ position: 'absolute', left: 790, top: 380, fontSize: 110, fontWeight: 900, color: C.ink, ...fadeUp(f, b + 8, 12) }}>= ?</div>
      <div style={{ position: 'absolute', left: 1030, top: 280, width: 760, height: 400, boxSizing: 'border-box', background: '#fffdf4', border: '6px solid #e5dcae', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', ...fadeUp(f, b, 12), opacity: nb * (settled ? 1 : ease(f, b, 12)) }}>
        <div style={{ position: 'absolute', left: 44, top: 30, fontSize: 60, fontWeight: 900 }}>Sophie</div>
        <svg width={120} height={120} viewBox="0 0 100 100" style={{ position: 'absolute', right: 30, top: 14 }}>
          <g transform="rotate(35 50 50)"><rect x={42} y={6} width={16} height={64} rx={4} fill={AMB} /><polygon points="42,70 58,70 50,92" fill="#f2d3a0" /><polygon points="46,82 54,82 50,92" fill="#444" /></g>
        </svg>
        <div style={{ position: 'absolute', left: 44, top: 140, opacity: ease(f, sx, 8), fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ color: VIO }}>6</span><span style={{ fontSize: 80 }}>rolls</span>
          <svg width={86} height={86} viewBox="0 0 54 54" style={{ opacity: ease(f, fr, 8) }}><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <div style={{ position: 'absolute', left: 44, top: 300, opacity: ease(f, four, 8), transform: `scale(${pop(f, four)})`, transformOrigin: '0 50%', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 62, fontWeight: 900 }}>4 divisors</div>
        {f >= spot && (
          <div style={{ position: 'absolute', left: 0, top: 0, width: 220, height: 320, transformOrigin: '80px 210px', transform: `scale(${pop(f, spot)})` }}>
            <div style={{ position: 'absolute', left: 14, top: 126, width: 130, height: 170, boxSizing: 'border-box', borderRadius: '50%', border: `10px solid ${RED}` }} />
            <div style={{ position: 'absolute', left: 118, top: 102, width: 76, height: 76, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>?</div>
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <IntroArt t={{ six: wd(scene, 0, 'six'), rolls: wd(scene, 0, 'rolls'), four: wd(scene, 0, 'four'), spot: wd(scene, 0, 'check') }} k={0} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0, 1, 2, 3, 4].map((j) => wi(scene, 3, [2, 5, 8, 11, 15][j]));
  return (
    <>
      <IntroArt k={k} />
      <Chip x={1340} y={690} start={20} color={VIO} soft size={52}>Sophie: 6 rolls?</Chip>
      <QCard y={170} w={1800} sz={52} m1={wd(scene, 1, 'two')} m2={wd(scene, 2, 'product')} m3={wd(scene, 2, 'exactly')} />
      <ChoiceRow x={60} y={430} size={58} pulses={pulses} gap={26} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, k: number) => wi(scene, i, k);
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={340} size={48} />
      {/* L1 */}
      <At s={wd(scene, 0, 'one')} x={90} y={505}><div style={{ display: 'flex', gap: 14 }}><Die v={2} size={96} rot={-5} /><Die v={5} size={96} rot={4} /></div></At>
      <Label x={540} y={523} center={false} start={wd(scene, 0, 'one')} size={50} color={VIO}>each die: 1 to 6</Label>
      <EqSplit x={90} y={630} size={72} parts={[[T`6 \times 6 =`, L(0, 10)], [T`36`, wd(scene, 0, 'thirty-six')]]} lastColor={GRN} />
      <Label x={560} y={650} center={false} start={wd(scene, 0, 'equally')} size={52} color={C.ink}>equally likely rolls</Label>
      {/* L2 */}
      <Chip x={90} y={755} start={wd(scene, 1, 'roll')} color={VIO} soft size={50}>roll</Chip>
      <Chip x={330} y={755} start={wd(scene, 1, 'multiply')} color={VIO} soft size={50}>multiply</Chip>
      <Chip x={680} y={755} start={wd(scene, 1, 'have')} color={VIO} soft size={50}>count divisors</Chip>
      <Chip x={1180} y={755} start={wd(scene, 1, 'four')} color={GRN} size={50}>need exactly 4</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={420} size={52} gap={14} />
    <div style={{ position: 'absolute', left: 120, top: 600 }}><div style={{ display: 'flex', gap: 24 }}><Die v={2} size={130} rot={-5} /><Die v={5} size={130} rot={4} /></div></div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: table ----------
const PROD_ROWS = [[1, 2, 3, 4, 5, 6], [8, 9, 10, 12, 15, 16], [18, 20, 24, 25, 30, 36]];
const NAMES: Record<number, string> = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 8: 'eight', 9: 'nine', 10: 'ten', 12: 'twelve', 15: 'fifteen', 16: 'sixteen', 18: 'eighteen', 20: 'twenty', 24: 'twenty-four', 25: 'twenty-five', 30: 'thirty', 36: 'thirty-six' };
const prodFrame = (scene: Scene, p: number) => (p <= 16 ? wd(scene, 1, NAMES[p]) : wd(scene, 2, NAMES[p]));

const SolTable: SceneComponent = ({ scene }) => {
  const grid = wd(scene, 0, 'build');
  const pulse: Record<number, number> = {};
  PROD_ROWS.flat().forEach((p) => { pulse[p] = prodFrame(scene, p); });
  const cellOne = wd(scene, 0, 'cell');
  return (
    <>
      <TimesTable x0={150} y0={150} gridAt={grid} rowFill pulse={pulse} ring={{ [KEY(3, 4)]: cellOne }} />
      <Label x={960} y={240} center={false} start={cellOne} end={wd(scene, 1, 'different') - 6} size={52} color={VIO}>one cell = one roll</Label>
      <Label x={960} y={170} center={false} start={wd(scene, 1, 'different')} size={52} color={VIO}>different products</Label>
      {PROD_ROWS.map((row, ri) => row.map((p, ci) => (
        <Chip key={p} x={970 + ci * 150} y={260 + ri * 120} start={prodFrame(scene, p)} color={VIO} soft size={56}>{p}</Chip>
      )))}
    </>
  );
};

// ---------- solution 1: test each product ----------
type TestCfg = { badge?: [string, number]; ok?: boolean; statusAt?: number; list?: [string, number][]; tag?: [string, number]; hi?: number };
const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const cfg: Record<number, TestCfg> = {
    1: { badge: ['1', w(0, 'divisor')], list: [['1', w(0, 'one', 1)]], statusAt: w(0, 'divisor') },
    2: { badge: ['2', w(0, 'divisors')], tag: ['prime', w(0, 'prime')], hi: w(0, 'two'), statusAt: w(0, 'divisors') },
    3: { badge: ['2', w(0, 'divisors')], tag: ['prime', w(0, 'prime')], hi: w(0, 'three'), statusAt: w(0, 'divisors') },
    5: { badge: ['2', w(0, 'divisors')], tag: ['prime', w(0, 'prime')], hi: w(0, 'five'), statusAt: w(0, 'divisors') },
    4: { badge: ['3', w(1, 'three')], list: [['1', w(1, 'one')], ['2', w(1, 'two')], ['4', w(1, 'four', 1)]], hi: w(1, 'four'), statusAt: w(1, 'three') },
    9: { badge: ['3', w(1, 'three')], hi: w(1, 'nine'), statusAt: w(1, 'three') },
    25: { badge: ['3', w(1, 'three')], hi: w(1, 'twenty-five'), statusAt: w(1, 'three') },
    6: { badge: ['4', w(2, 'four')], ok: true, statusAt: w(2, 'works'), list: [['1', w(2, 'one')], ['2', w(2, 'two')], ['3', w(2, 'three')], ['6', w(2, 'six', 1)]], hi: w(2, 'six') },
    8: { badge: ['4', w(2, 'eight', 1)], ok: true, statusAt: w(2, 'eight', 1), list: [['1', w(2, 'one', 1)], ['2', w(2, 'two', 1)], ['4', w(2, 'four', 1)], ['8', w(2, 'eight', 1)]], hi: w(2, 'eight') },
    10: { badge: ['4', w(3, 'ten', 1)], ok: true, statusAt: w(3, 'ten', 1), list: [['1', w(3, 'one')], ['2', w(3, 'two')], ['5', w(3, 'five')], ['10', w(3, 'ten', 1)]], hi: w(3, 'ten') },
    15: { badge: ['4', w(3, 'fifteen', 1)], ok: true, statusAt: w(3, 'fifteen', 1), list: [['1', w(3, 'one', 1)], ['3', w(3, 'three')], ['5', w(3, 'five', 1)], ['15', w(3, 'fifteen', 1)]], hi: w(3, 'fifteen') },
  };
  const bigAt = w(4, 'five');
  [12, 16, 18, 20, 24, 30, 36].forEach((p) => { cfg[p] = { badge: ['5+', bigAt], statusAt: bigAt, hi: p === 12 ? w(4, 'twelve') : undefined }; });
  const hiExtra: Record<number, number> = { 15: w(4, 'fifteen'), 25: w(4, 'twenty-five') };
  return (
    <>
      <Label x={960} y={150} start={0} size={52} color={VIO}>how many divisors?</Label>
      {PROD_ROWS.map((row, ri) => row.map((p, ci) => {
        const c = cfg[p] ?? {};
        const x = 60 + ci * 300, y = 225 + ri * 215;
        const st = c.statusAt !== undefined ? ease(f, c.statusAt, 10) : 0;
        const ok = c.ok && st > 0;
        const dim = !c.ok && st > 0;
        const hi = c.hi !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - c.hi) / 26))) : 0;
        const hx = hiExtra[p] !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hiExtra[p]) / 26))) : 0;
        const pulse = Math.max(hi, hx);
        return (
          <div key={p}>
            <div style={{ position: 'absolute', left: x, top: y, width: 270, height: 96, boxSizing: 'border-box', borderRadius: 24, background: ok ? `rgba(33,196,93,${0.1 + 0.25 * st})` : '#fff', border: `5px solid ${ok ? OK : pulse > 0.05 ? VIO : '#dfe2ee'}`, opacity: 1 - 0.55 * (dim ? st : 0), transform: `scale(${1 + 0.08 * pulse})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px 0 28px' }}>
              <span style={{ fontSize: 60, fontWeight: 900, color: C.ink }}>{p}</span>
              {c.badge && f >= c.badge[1] && (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 68, height: 68, boxSizing: 'border-box', padding: '0 8px', borderRadius: 34, fontSize: 48, fontWeight: 900, color: '#fff', background: c.ok ? OK : c.badge[0] === '5+' ? '#8d9ab3' : VIO, transform: `scale(${pop(f, c.badge[1])})` }}>{c.badge[0]}</span>
              )}
            </div>
            <div style={{ position: 'absolute', left: x - 10, top: y + 104, width: 290, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: c.ok ? '#139a45' : C.ink }}>
              {c.tag && <span style={{ opacity: ease(f, c.tag[1], 8), color: VIO }}>{c.tag[0]}</span>}
              {c.list && c.list.map(([t, s], i) => (
                <span key={i} style={{ opacity: ease(f, s, 6) }}>{i > 0 ? ', ' : ''}{t}</span>
              ))}
            </div>
          </div>
        );
      }))}
    </>
  );
};

// ---------- solution 1: count ----------
const GOOD: Record<string, [number, number][]> = {
  '6': [[1, 6], [6, 1], [2, 3], [3, 2]],
  '8': [[2, 4], [4, 2]],
  '10': [[2, 5], [5, 2]],
  '15': [[3, 5], [5, 3]],
};
const Tally: React.FC<{ x: number; y: number; n: string; text: string; start: number; textAt?: number }> = ({ x, y, n, text, start, textAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, start, 8), whiteSpace: 'nowrap' }}>
      <div style={{ minWidth: 96, height: 72, boxSizing: 'border-box', padding: '0 18px', borderRadius: 36, background: OK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
      <span style={{ fontSize: 56, fontWeight: 800, opacity: textAt === undefined ? 1 : ease(f, textAt, 8) }}>{text}</span>
    </div>
  );
};
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const green: Record<string, number> = {};
  const six = [w(0, 'one'), w(0, 'six', 2), w(0, 'two'), w(0, 'three', 1)];
  GOOD['6'].forEach(([r, c], i) => { green[KEY(r, c)] = six[i]; });
  const e8 = w(1, 'eight'), e10 = w(1, 'ten'), e15 = w(1, 'fifteen');
  GOOD['8'].forEach(([r, c]) => { green[KEY(r, c)] = e8; });
  GOOD['10'].forEach(([r, c]) => { green[KEY(r, c)] = e10; });
  GOOD['15'].forEach(([r, c]) => { green[KEY(r, c)] = e15; });
  const ring = { [KEY(2, 4)]: w(1, 'two'), [KEY(4, 2)]: w(1, 'four', 1) };
  const cnt = six.filter((s) => f >= s).length;
  const twice = w(1, 'twice');
  const ansAt = w(3, 'eighteen');
  const L3 = at(scene, 3);
  const sumAt = [w(2, 'four'), w(2, 'two'), w(2, 'two', 1), w(2, 'two', 2)];
  const last = lineEnd(scene, 3);
  return (
    <>
      <TimesTable x0={150} y0={150} green={green} ring={ring} />
      <Tally x={960} y={150} n="6" text={`${cnt} roll${cnt === 1 ? '' : 's'}`} start={w(0, 'six')} />
      <Tally x={960} y={216} n="8" text="2 rolls" start={e8} textAt={twice} />
      <Tally x={960} y={282} n="10" text="2 rolls" start={e10} textAt={twice} />
      <Tally x={960} y={348} n="15" text="2 rolls" start={e15} textAt={twice} />
      <EqSplit x={960} y={420} size={64} end={L3 + 400} parts={[[T`4`, sumAt[0]], [T`+ 2`, sumAt[1]], [T`+ 2`, sumAt[2]], [T`+ 2`, sumAt[3]], [T`= 10`, w(2, 'ten')]]} lastColor={GRN} />
      <EqSplit x={960} y={515} size={64} parts={[[T`\dfrac{10}{36}`, w(2, 'ten', 1)], [T`= \dfrac{5}{18}`, ansAt - 2]]} />
      <Chip x={1300} y={565} start={w(2, 'divide')} end={L3} color={VIO} soft size={52}>÷ 2 top and bottom</Chip>
      <div style={{ position: 'absolute', left: 940, top: 700 }}><ChoiceRow x={0} y={0} size={48} gap={12} greenAt={ansAt} /></div>
      <Confetti x={1620} y={560} start={ansAt} seed={3} />
      <Chime start={last} />
    </>
  );
};

// ---------- solution 2: the two shapes ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L5 = at(scene, 5);
  const C1 = 520, C2 = 1440;
  const pairAt = [w(2, 'two', 1), w(2, 'two', 2), w(2, 'three', 1)];
  const pairs: [number, number][] = [[2, 3], [2, 5], [3, 5]];
  return (
    <>
      <EqSplit x={960} y={140} center size={66} parts={[[W('Exactly'), w(0, 'exactly')], [W('4'), w(0, 'four')], [W('divisors = ?'), w(0, 'divisors')]]} />
      <Card x={60} y={225} w={920} h={395} start={w(0, 'shapes')} />
      <Card x={1010} y={225} w={850} h={395} start={w(0, 'shapes', 0, 4)} color={GRN} />
      {/* L2 */}
      <Label x={C1} y={245} start={w(1, 'two')} size={52} color={VIO}>two different primes</Label>
      <Eq x={C1} y={305} center start={w(1, 'multiplied')} tex={T`p \times q`} size={72} />
      <EqSplit x={C1 - 190} y={395} parts={[[T`6 =`, w(1, 'six')], [T`2 \times 3`, w(1, 'six', 0, 8)]]} size={64} />
      {[['1', w(1, 'one')], ['2', w(1, 'two', 1)], ['3', w(1, 'three')], ['6', w(1, 'six', 1)]].map(([t, s], i) => (
        <Chip key={i} x={C1 - 240 + i * 125} y={482} start={s as number} color={VIO} soft size={52}>{t}</Chip>
      ))}
      <Label x={C2} y={245} start={w(1, 'prime')} size={52} color={GRN}>a prime cubed</Label>
      <Eq x={C2} y={305} center start={w(1, 'cubed')} tex={T`p^3`} size={72} />
      <EqSplit x={C2 - 250} y={395} parts={[[T`8 =`, w(1, 'eight')], [T`2 \times 2 \times 2`, w(1, 'eight', 0, 8)]]} size={64} />
      {/* L3: the ordered rolls */}
      <Win from={0} to={L5}>
        {pairs.map(([a, b], i) => (
          <At key={i} s={pairAt[i]} x={60 + i * 250} y={645}><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Pair a={a} b={b} size={64} /><span style={{ fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, w(2, 'orders'), 8) }}>×2</span></div></At>
        ))}
        <Chip x={820} y={650} start={w(2, 'six')} color={GRN} size={52}>6 rolls</Chip>
        <At s={w(3, 'one')} x={60} y={745}><Pair a={1} b={6} size={64} /></At>
        <EqSplit x={250} y={752} size={62} parts={[[T`6 =`, w(3, 'six', 1)], [T`2`, w(3, 'two')], [T`\times 3`, w(3, 'three')], [W('already'), w(3, 'three', 0, 10)]]} />
        <Chip x={735} y={755} start={w(3, 'two', 1)} color={GRN} size={52}>2 rolls</Chip>
        <At s={w(3, 'two', 2)} x={975} y={745}><Pair a={2} b={4} size={64} /></At>
        <At s={w(3, 'either')} x={1150} y={745}><Pair a={4} b={2} size={64} /></At>
        <Chip x={1330} y={752} start={w(3, 'order') + 4} color={GRN} size={52}>2 rolls, either order</Chip>
      </Win>
      {/* L4 */}
      <EqSplit x={1040} y={485} size={64} opacity={0.65} parts={[[T`27 =`, w(4, 'twenty-seven')], [T`3 \times`, w(4, 'need')], [T`${rc('9')}`, w(4, 'nine')]]} />
      <Label x={1040} y={555} center={false} start={w(4, 'so')} size={48} color={RED}>no 9 on a die</Label>
      <EqSplit x={1200} y={655} size={64} end={L5} parts={[[T`6`, w(4, 'six')], [T`+ 2`, w(4, 'two')], [T`+ 2`, w(4, 'two', 1)], [T`= 10`, w(4, 'ten')]]} lastColor={GRN} />
      {/* L5 */}
      <Chip x={70} y={650} start={w(5, 'pick')} color={VIO} size={50}>When to use it</Chip>
      <Chip x={540} y={650} start={w(5, 'divisors')} color={VIO} soft size={50}>a question counts divisors</Chip>
      <Chip x={70} y={745} start={w(5, 'find')} color={GRN} size={50}>find the shapes first</Chip>
    </>
  );
};

// ---------- traps ----------
const NAV = ['Sophie', 'A', 'B', 'C', 'E'];
const Nav: React.FC<{ starts: number[] }> = ({ starts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 140, display: 'flex', justifyContent: 'center', gap: 26 }}>
      {NAV.map((n, i) => {
        const act = f >= starts[i] && (i === 4 || f < starts[i + 1]);
        const done = i < 4 && f >= starts[i + 1];
        return (
          <div key={n} style={{ fontSize: 50, fontWeight: 900, padding: '2px 30px', borderRadius: 999, background: act ? VIO : '#fff', color: act ? '#fff' : done ? RED : C.muted, border: `4px solid ${act ? VIO : done ? RED : '#dfe2ee'}`, opacity: f >= starts[i] - 4 ? 1 : 0.45 }}>
            {n}{done ? ' ×' : ''}
          </div>
        );
      })}
    </div>
  );
};
const RollChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; color?: string; slide?: number }> = ({ x, y, a, b, start, color = VIO, slide = 0 }) => (
  <At s={start} x={x} y={y} slide={slide}>
    <div style={{ fontSize: 56, fontWeight: 900, color, background: '#fff', border: `4px solid ${color}`, borderRadius: 18, padding: '2px 26px', whiteSpace: 'nowrap' }}>{a} · {b}</div>
  </At>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const S = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 5), at(scene, 7)];
  const X = 40;
  const end = (k: number) => (k === 0 ? S[1] + 55 : k === 3 ? S[4] + 14 : k < 4 ? S[k + 1] + X : INF);
  const sophie: [number, number][] = [[2, 3], [3, 2], [2, 5], [5, 2], [3, 5], [5, 3]];
  const missed: [number, number, number][] = [[1, 6, w(1, 'one')], [6, 1, w(1, 'six', 1)], [2, 4, w(1, 'two')], [4, 2, w(1, 'four', 1)]];
  const tallyRow = (y: number, n: string, s: number, strikeAt: number, strikeEnd = INF) => (
    <>
      <Tally x={800} y={y} n={n} text="2 rolls" start={s} />
      <Strike x={912} y={y + 36} w={215} start={strikeAt} end={strikeEnd} />
    </>
  );
  // C grid
  const P = [2, 3, 5];
  const gx = (c: number) => 360 + c * 160, gy = (r: number) => 340 + r * 108;
  const diag = [w(6, 'two'), w(6, 'three', 1) - 4, w(6, 'five') - 4];
  // E table
  const cross: Record<string, number> = {};
  for (let i = 1; i <= 6; i++) cross[KEY(i, i)] = w(7, 'doubles') + 4 * i;
  return (
    <>
      <Nav starts={S} />
      {/* Sophie */}
      <Win from={0} to={end(0)}>
        <Card x={300} y={225} w={1320} h={470} start={0} color="#e5dcae" />
        <EqSplit x={350} y={245} size={66} parts={[[W("Sophie's"), 6], [W('6'), w(0, 'six')], [W('rolls'), w(0, 'six', 0, 6)]]} />
        {sophie.map(([a, b], i) => <RollChip key={i} x={370 + i * 200} y={350} a={a} b={b} start={w(0, 'two') + i * 7} />)}
        <Label x={380} y={470} center={false} start={w(1, 'missed')} size={52} color={OK}>missed:</Label>
        {missed.map(([a, b, s], i) => <RollChip key={i} x={620 + i * 210} y={470} a={a} b={b} start={s} color={OK} slide={80} />)}
        <EqSplit x={1145} y={585} center size={66} parts={[[W('the cube'), w(1, 'cube')], [W('8'), w(1, 'eight')]]} />
      </Win>
      {/* A */}
      <Win from={S[1]} to={end(1)}>
        {[[1, 6], [2, 3], [2, 4], [2, 5], [3, 5]].map(([a, b], i) => (
          <At key={i} s={w(2, 'each') + i * 6} x={190 + i * 310} y={265}>
            <div style={{ fontSize: 56, fontWeight: 900, color: VIO, background: '#fff', border: `4px solid ${VIO}`, borderRadius: 18, padding: '2px 26px', whiteSpace: 'nowrap' }}>{`{${a}, ${b}}`}</div>
          </At>
        ))}
        <Eq x={960} y={440} center start={w(2, 'thirty-six')} tex={T`\dfrac{5}{36}`} size={84} />
        <RollChip x={400} y={370} a={2} b={3} start={w(3, 'two')} color={GRN} />
        <RollChip x={620} y={370} a={3} b={2} start={w(3, 'three', 1)} color={GRN} />
        <Label x={960} y={700} start={w(3, 'different')} end={w(3, 'ten')} size={54} color={GRN}>different rolls</Label>
        <EqSplit x={960} y={700} center size={70} parts={[[W('10 cells,'), w(3, 'ten')], [W('not 5'), w(3, 'not')]]} lastColor={RED} />
      </Win>
      {/* B */}
      <Win from={S[2]} to={end(2)}>
        <EqSplit x={700} y={290} size={80} parts={[[T`\dfrac{8}{36} =`, w(4, 'eight')], [T`\dfrac{2}{9}`, w(4, 'nine')]]} />
        {tallyRow(540, '15', w(4, 'left'), w(4, 'fifteen'), w(4, 'or'))}
        {tallyRow(650, '8', w(4, 'forgot'), w(4, 'eight', 1))}
      </Win>
      {/* C */}
      <Win from={S[3]} to={end(3)}>
        {P.map((p, i) => (
          <div key={p}>
            <At s={w(5, 'primes')} x={gx(i) + 50} y={gy(-1) + 10}><div style={{ fontSize: 52, fontWeight: 900, color: VIO }}>{p}</div></At>
            <At s={w(5, 'primes')} x={gx(-1) + 70} y={gy(i) + 14}><div style={{ fontSize: 52, fontWeight: 900, color: VIO }}>{p}</div></At>
          </div>
        ))}
        {P.map((a, r) => P.map((b, c) => {
          const d = r === c ? diag[r] : INF;
          const rd = f >= d;
          return (
            <At key={`${r}${c}`} s={w(5, 'primes') + r * 3 + c} x={gx(c)} y={gy(r)}>
              <div style={{ width: 150, height: 96, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, background: rd ? 'rgba(239,67,67,0.16)' : '#fff', color: rd ? RED : C.ink, border: `4px solid ${rd ? RED : '#dfe2ee'}` }}>{a} · {b}</div>
            </At>
          );
        }))}
        <EqSplit x={960} y={250} size={70} parts={[[T`3 \times 3`, w(5, 'three')], [T`= 9`, w(5, 'nine')]]} />
        <EqSplit x={960} y={355} size={72} parts={[[T`\dfrac{9}{36} =`, w(5, 'nine')], [T`\dfrac{1}{4}`, w(5, 'four')]]} />
        <EqSplit x={960} y={570} size={64} parts={[[T`2 \times 2 = 4`, w(6, 'four')]]} />
        <Chip x={1400} y={575} start={w(6, 'three')} color={RED} size={50}>3 divisors</Chip>
        <EqSplit x={960} y={655} size={64} parts={[[T`3 \times 3`, diag[1]]]} />
        <EqSplit x={960} y={740} size={64} parts={[[T`5 \times 5`, diag[2]]]} />
        <Chip x={1280} y={660} start={w(6, 'fail')} color={RED} size={50}>fails</Chip>
        <Chip x={1280} y={745} start={w(6, 'fail', 0, 6)} color={RED} size={50}>fails</Chip>
      </Win>
      {/* E */}
      <Win from={S[4] + 14} to={INF}>
        <TimesTable x0={150} y0={240} cell={80} cross={cross} />
        <EqSplit x={1040} y={330} size={84} parts={[[T`\dfrac{10}{30} =`, w(7, 'ten')], [T`\dfrac{1}{3}`, w(7, 'three')]]} />
        <EqSplit x={1040} y={560} size={68} parts={[[W('doubles'), w(7, 'doubles')], [W('count!'), w(7, 'count')]]} lastColor={GRN} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 560, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A 6-sided die and an 8-sided die are rolled. What is the probability that the product has exactly 4 positive divisors?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={54}>Your turn!</Chip>
      <At s={w(0, 'six-sided')} x={400} y={270}><Die v={5} size={190} rot={-6} /></At>
      <At s={w(0, 'eight-sided')} x={1150} y={270}><D8 v={8} size={190} rot={5} /></At>
      <Label x={495} y={475} start={w(0, 'six-sided')} size={52} color={VIO}>6-sided</Label>
      <EqSplit x={1245} y={475} center size={66} parts={[[W('8-sided'), w(0, 'eight-sided')], [W('faces 1–8'), w(0, 'eight')]]} color={AMB} />
      {f >= w(1, 'what') - 2 && <VarCard start={w(1, 'what')} />}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={54}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 300, top: 250 }}><Die v={5} size={150} rot={-6} /></div>
    <div style={{ position: 'absolute', left: 520, top: 250 }}><D8 v={8} size={150} rot={5} /></div>
    <div style={{ position: 'absolute', left: 60, top: 480, width: 1150, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      A 6-sided die and an 8-sided die are rolled. What is the probability that the product has exactly 4 positive divisors?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Sparkle: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <At s={start} x={x} y={y}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 52, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>
      <svg width={52} height={52} viewBox="0 0 24 24"><path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill={AMB} /></svg>new!
    </div>
  </At>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 5);
  return (
    <>
      <EqSplit x={80} y={165} size={76} parts={[[T`6 \times 8 =`, w(0, 'six')], [T`48`, w(0, 'forty-eight')]]} />
      <At s={w(1, 'two')} x={80} y={285}><Die v={3} size={86} rot={-5} /></At>
      <EqSplit x={200} y={290} size={64} parts={[[T`\{2`, w(1, 'two', 1)], [T`, 3`, w(1, 'three')], [T`, 5`, w(1, 'five')], [T`\}`, w(1, 'five', 0, 4)]]} />
      <At s={w(1, 'and')} x={80} y={395}><D8 v={8} size={86} rot={5} /></At>
      <EqSplit x={200} y={400} size={64} parts={[[T`\{2`, w(1, 'two', 2)], [T`, 3`, w(1, 'three', 1)], [T`, 5`, w(1, 'five', 1)], [T`, 7`, w(1, 'seven')], [T`\}`, w(1, 'seven', 0, 4)]]} />
      <EqSplit x={80} y={535} size={68} parts={[[T`3 \times 4`, w(2, 'three')], [T`= 12`, w(2, 'twelve')]]} />
      <EqSplit x={80} y={640} size={68} parts={[[T`12 - 3 =`, w(2, 'minus')], [T`9`, w(2, 'nine')]]} lastColor={GRN} />
      {[2, 3, 5].map((p, i) => (
        <At key={p} s={w(2, 'same')} x={560 + i * 140} y={640}>
          <div style={{ fontSize: 52, fontWeight: 900, color: RED, background: 'rgba(239,67,67,0.12)', border: `4px solid ${RED}`, borderRadius: 16, padding: '2px 18px', whiteSpace: 'nowrap' }}>{p}·{p}</div>
        </At>
      ))}
      {/* right column */}
      <At s={w(3, 'one')} x={980} y={165}><Pair a={1} b={6} big /></At>
      <At s={w(3, 'six')} x={1180} y={165}><Pair a={6} b={1} big /></At>
      <Chip x={1400} y={175} start={w(3, 'two')} color={GRN} size={52}>2 rolls</Chip>
      <At s={w(3, 'two', 1)} x={980} y={290}><Pair a={2} b={4} big /></At>
      <At s={w(3, 'four', 1)} x={1180} y={290}><Pair a={4} b={2} big /></At>
      <At s={w(3, 'one', 1)} x={1380} y={290}><Pair a={1} b={8} big green /></At>
      <Sparkle x={1400} y={385} start={w(3, 'now')} />
      <Chip x={1590} y={300} start={w(3, 'three')} color={GRN} size={52}>3 rolls</Chip>
      <EqSplit x={1000} y={480} size={68} parts={[[T`9`, w(4, 'nine')], [T`+ 2`, w(4, 'two')], [T`+ 3`, w(4, 'three')], [T`= 14`, w(4, 'fourteen')]]} />
      <EqSplit x={1000} y={625} size={80} parts={[[T`\dfrac{14}{48}`, w(4, 'fourteen', 1)], [T`= \dfrac{7}{24}`, w(5, 'seven')]]} lastColor={OK} />
      <Chip x={1300} y={650} start={w(4, 'divide')} end={at(scene, 5)} color={VIO} soft size={52}>÷ 2 top and bottom</Chip>
      <Confetti x={1560} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={190} start={w(0, 'exactly')} end={L2} size={72} weight={900}>Exactly 4 divisors</Label>
      <Card x={140} y={330} w={760} h={250} start={w(0, 'two')} end={L2} />
      <Card x={1020} y={330} w={760} h={250} start={w(0, 'prime')} end={L2} color={GRN} />
      <Eq x={520} y={360} center start={w(0, 'multiplied')} end={L2} tex={T`p \times q`} size={80} />
      <Label x={520} y={490} start={w(0, 'two')} end={L2} size={52} color={VIO}>two different primes</Label>
      <Eq x={1400} y={360} center start={w(0, 'cubed')} end={L2} tex={T`p^3`} size={80} />
      <Label x={1400} y={490} start={w(0, 'prime')} end={L2} size={52} color={GRN}>a prime cubed</Label>
      <Label x={960} y={260} start={w(1, 'find')} end={L3 + 400} size={72} weight={900} color={GRN}>Find those products</Label>
      <Chip x={960} y={400} center start={w(1, 'count')} end={L3 + 400} color={VIO} soft size={62}>count every ORDERED roll</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-table': SolTable,
  'sol1-test': SolTest,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two white dice (4 and 3, product 12, not a winner) and "= ?" (hook "Sophie Says 6?"). No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Sophie', <span key="u">Says <span style={{ color: RED }}>6</span>?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Die v={4} size={230} rot={-6} />
        <span style={{ fontSize: 110, fontWeight: 900, color: C.muted }}>×</span>
        <Die v={3} size={230} rot={5} />
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)', whiteSpace: 'nowrap' }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
