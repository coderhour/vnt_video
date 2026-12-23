import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-blue-before-second-red';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: trap cards / crosses / LOSE only
const MET = '#8d9ab3';
const RM = '#e2574c'; // red marble
const RMD = '#b73a30';
const BM = '#3b82f6'; // blue marble
const BMD = '#1f55c4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) for (const p of w.split('-')) out.push([p, f]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json); `skip` = index of the word inside the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame of the LAST word of a phrase (a fraction shows when its denominator is said). */
const wl = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => wf(s, i, phrase, toks(phrase).length - 1, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const fr = (n: string | number, d: string | number) => T`\dfrac{${n}}{${d}}`;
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Inline text that only appears when its word is spoken (its space is kept). */
const Rv: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at: a, color, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8), color, fontWeight: color ? 900 : undefined }}>{children}</span>;
};

// ---------- marbles, bag, tray ----------
const Marble: React.FC<{ x: number; y: number; r?: number; color: 'r' | 'b' | string; start?: number; end?: number; ghost?: boolean; scale?: number; dy?: number; ring?: string }> = ({
  x, y, r = 40, color, start = -1, end = INF, ghost = false, scale = 1, dy = 0, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const c = color === 'r' ? RM : color === 'b' ? BM : color;
  const d = color === 'r' ? RMD : color === 'b' ? BMD : color;
  const p = start < 0 ? 1 : Math.min(1.1, pop(f, start));
  const o = start < 0 ? 1 : ease(f, start, 5);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r + dy, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${p * scale})`, opacity: o * (1 - ease(f, end - 6, 6)),
      background: ghost ? 'transparent' : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${c} 50%, ${d} 100%)`,
      border: ghost ? `5px dashed ${c}` : ring ? `6px solid ${ring}` : 'none', boxShadow: ghost ? 'none' : '0 3px 8px rgba(30,40,80,0.25)' }} />
  );
};

const BAG_POS: [number, number][] = [[-80, -70], [30, -90], [110, -30], [-120, 10], [-20, 0], [75, 50], [-60, 90], [40, 125]];
const Bag: React.FC<{ cx: number; cy: number; s?: number; blues: number[]; n?: number; pulseRed?: number; pulseBlue?: number; appear?: (i: number) => number; gone?: Record<number, number> }> = ({
  cx, cy, s = 1, blues, n = 8, pulseRed = INF, pulseBlue = INF, appear, gone = {},
}) => {
  const f = useCurrentFrame();
  const pls = (a: number) => 1 + 0.28 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 22)));
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      <svg style={{ position: 'absolute', left: -200, top: -260 }} width={400} height={520} viewBox="-200 -260 400 520">
        <path d="M -62 -250 C -50 -205 -195 -160 -190 45 C -186 190 -110 252 0 252 C 110 252 186 190 190 45 C 195 -160 50 -205 62 -250 Z" fill="#ead9b6" stroke="#b79a60" strokeWidth={8} />
        <path d="M -68 -236 Q 0 -200 68 -236" fill="none" stroke="#b79a60" strokeWidth={10} strokeLinecap="round" />
        <path d="M -66 -252 L 66 -252" stroke="#b79a60" strokeWidth={14} strokeLinecap="round" />
      </svg>
      {BAG_POS.slice(0, n).map(([x, y], i) => {
        const b = blues.includes(i);
        const st = appear ? appear(i) : -1;
        const g = gone[i] ?? INF;
        return <Marble key={i} x={x} y={y} r={34} color={b ? 'b' : 'r'} start={st} end={g} scale={b ? pls(pulseBlue) : pls(pulseRed)} />;
      })}
    </div>
  );
};

const TRAY_X = 640;
const PITCH = 140;
const CELL = 112;
const cellX = (i: number) => TRAY_X + i * PITCH;
type TM = { i: number; color: 'r' | 'b'; from: number; to?: number };
const Tray: React.FC<{ y: number; n?: number; start?: number; marbles?: TM[]; grey?: number[]; greyAt?: number; ring?: Record<number, number> }> = ({
  y, n = 8, start = 0, marbles = [], grey = [], greyAt = INF, ring = {},
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const gr = grey.includes(i) ? ease(f, greyAt, 12) : 0;
        return <div key={i} style={{ position: 'absolute', left: cellX(i), top: y, width: CELL, height: CELL, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px solid ${ring[i] !== undefined && f >= ring[i] ? RED : '#cfd4e2'}`, opacity: 1 - 0.65 * gr }} />;
      })}
      {marbles.map((m, k) => {
        const cx = cellX(m.i) + CELL / 2;
        const gr = grey.includes(m.i) ? ease(f, greyAt, 12) : 0;
        const d = (1 - Math.min(1, ease(f, m.from, 10))) * -90;
        return <Marble key={k} x={cx} y={y + CELL / 2} r={42} color={m.color} start={m.from} end={m.to} dy={d} scale={1 - 0.2 * gr} />;
      })}
    </div>
  );
};

// ---------- the race track ----------
const BLUE_Y = 270;
const RED_Y = 400;
const FLAG_X = 1790;
const START_X = 640;
const BW = 340;
const RW = 520;
const Flag: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: FLAG_X, top: BLUE_Y - 70, width: 36, height: RED_Y - BLUE_Y + 140, borderRadius: 6, opacity: ease(f, start, 10), backgroundImage: 'repeating-conic-gradient(#333 0 25%, #fff 0 50%)', backgroundSize: '36px 36px', border: '3px solid #333' }} />
  );
};
const Lanes: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      {[BLUE_Y, RED_Y].map((y) => <div key={y} style={{ position: 'absolute', left: START_X - 20, top: y - 6, width: FLAG_X - START_X + 20, height: 12, borderRadius: 6, background: '#dfe3ee' }} />)}
      <Flag />
    </div>
  );
};
const BluePill: React.FC<{ left: number; opacity?: number }> = ({ left, opacity = 1 }) => (
  <div style={{ position: 'absolute', left, top: BLUE_Y - 48, width: BW, height: 96, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `6px solid ${BM}`, display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 18, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
    <div style={{ width: 56, height: 56, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${BM} 50%, ${BMD} 100%)` }} />
    any blue
  </div>
);
const mb = (c: string, d: string, filled: boolean) => (
  <div style={{ width: 56, height: 56, borderRadius: '50%', boxSizing: 'border-box', background: filled ? `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${c} 50%, ${d} 100%)` : 'transparent', border: filled ? 'none' : `5px dashed ${c}` }} />
);
const RedPill: React.FC<{ left: number; filled?: [boolean, boolean]; opacity?: number }> = ({ left, filled = [true, true], opacity = 1 }) => (
  <div style={{ position: 'absolute', left, top: RED_Y - 48, width: RW, height: 96, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `6px solid ${RM}`, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 18, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
    {mb(RM, RMD, filled[0])}
    {mb(RM, RMD, filled[1])}
    <span style={{ marginLeft: 8 }}>the 2nd red</span>
  </div>
);
const blueEnd = FLAG_X - 12 - BW;
const redEnd = FLAG_X - 12 - RW;

// ---------- question card + choices ----------
const CH: [string, string][] = [['5', '14'], ['3', '8'], ['39', '64'], ['9', '14'], ['3', '4']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: (number | undefined)[]; greenAt?: number; start?: number; end?: number; bad?: Record<number, [number, number]>; gap?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, bad = {}, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([n, d], i) => {
        const pv = pulses[i];
        const p = pv === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pv) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const b = bad[i] && f >= bad[i][0] && f < bad[i][1];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : b ? '#fdecec' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : b ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={fr(n, d)} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const QBox: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sec = wf(scene, 0, 'second');
  const q = wf(scene, 0, 'was');
  return (
    <>
      <Bag cx={330} cy={470} blues={[1, 4, 7]} />
      <Label x={330} y={770} start={0} size={56} weight={900} color={VIO}>Gloria</Label>
      <Tray y={600} start={4} />
      <div style={{ position: 'absolute', left: TRAY_X, top: 380, width: 3 * PITCH - 28, textAlign: 'center', fontSize: 200, fontWeight: 900, color: VIO, lineHeight: 1, opacity: ease(f, q, 10), transform: `scale(${0.85 + 0.15 * pop(f, q)})` }}>?</div>
      {f >= sec - 1 && (
        <div style={{ position: 'absolute', left: 1180, top: 400, display: 'flex', alignItems: 'center', gap: 30, opacity: ease(f, sec, 8), transform: `scale(${Math.min(1.08, pop(f, sec))})`, transformOrigin: '0 50%' }}>
          <div style={{ width: 190, height: 190, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: 'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)', border: '6px solid #fff' }}>STOP</div>
          <div style={{ position: 'relative', width: 100, height: 100 }}>
            <Marble x={50} y={50} r={50} color="r" />
          </div>
        </div>
      )}
      <Label x={1340} y={330} start={sec + 4} size={52} weight={900} color={RMD}>2nd red</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'five over', 0), wf(scene, 4, 'three over', 0, 0, 0), wf(scene, 4, 'thirty nine'), wf(scene, 5, 'nine over'), wf(scene, 5, 'three over')];
  return (
    <>
      <Bag cx={330 - 100 * k} cy={470 - 70 * k} s={1 - 0.3 * k} blues={[1, 4, 7]} pulseRed={wf(scene, 1, 'five red')} pulseBlue={wf(scene, 1, 'three blue')} />
      <QBox x={420} y={150} w={1440} sz={48}>
        A bag has {mk(wf(scene, 1, 'five red'), '5 red')} and {mk(wf(scene, 1, 'three blue'), '3 blue')} marbles. Marbles are drawn{' '}
        {mk(wf(scene, 2, 'one at a time'), 'one at a time without replacement')}. What is the probability that{' '}
        {mk(wf(scene, 3, 'that a blue', 1), 'a blue marble is drawn before the second red marble')}?
      </QBox>
      <ChoiceRow x={150} y={600} size={60} pulses={pulses} gap={26} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = wf(scene, 0, 'any blue');
  const r = wf(scene, 0, 'second red');
  const draw = wf(scene, 1, 'each draw');
  const lift = ease(f, draw, 26);
  return (
    <>
      <QBox x={60} y={125} w={1800} sz={52}>Chance a blue is drawn before the 2nd red?</QBox>
      <Bag cx={200} cy={520} s={0.55} blues={[1, 4, 7]} gone={{ 0: draw }} />
      {/* the drawn marble leaves the bag and never goes back */}
      <Lanes start={0} />
      <Win from={b} to={INF}><BluePill left={START_X} /></Win>
      <Win from={r} to={INF}><RedPill left={START_X} filled={[false, false]} /></Win>
      <Tray y={500} start={wf(scene, 1, 'putting back')} />
      <Marble x={156 + (cellX(0) + CELL / 2 - 156) * lift} y={481 + (556 - 481) * lift - 140 * Math.sin(Math.PI * lift)} r={42} color="r" start={draw} />
      <Label x={cellX(0) + 60} y={628} center={false} start={wf(scene, 1, 'no')} size={52} weight={900} color={VIO}>no putting back</Label>
      <ChoiceRow x={150} y={695} size={52} gap={26} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBox x={60} y={150} w={1260} sz={48}>
      A bag has 5 red and 3 blue marbles. Marbles are drawn one at a time without replacement. What is the probability that a blue marble is drawn before the second red marble?
    </QBox>
    <ChoiceRow x={60} y={660} size={56} gap={20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: play it out ----------
const Race: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  // blue runner: wins after L1 and after L3, resetting in between
  const T1 = L(1) + 17;
  const T3 = L(3) + 17;
  const j1 = wf(scene, 0, 'wins');
  const j3 = wf(scene, 2, 'then');
  const blueLeft = interpolate(f, [j1, j1 + 14, T1, T1 + 1, j3, j3 + 14, T3, T3 + 1], [START_X, blueEnd, blueEnd, START_X, START_X, blueEnd, blueEnd, START_X], clamp);
  const blueOp = interpolate(f, [T1 - 8, T1, T1 + 8, T3 - 8, T3, T3 + 8], [1, 0, 1, 1, 0, 1], clamp);
  const redGo = wf(scene, 3, 'second');
  const redLeft = interpolate(f, [redGo, redGo + 24], [START_X, redEnd], clamp);
  const fill1 = f >= wf(scene, 1, 'first red', 1);
  const fill2 = f >= redGo;
  const tags = (
    <>
      <Chip x={1440} y={BLUE_Y - 130} start={j1 + 14} end={T1} color={OK} size={52}>WIN</Chip>
      <Chip x={1440} y={BLUE_Y - 130} start={j3 + 14} end={T3} color={OK} size={52}>WIN</Chip>
      <Chip x={redEnd + RW - 150} y={RED_Y + 62} start={wf(scene, 3, 'lose')} color={RED} size={52}>LOSE</Chip>
      <Chip x={START_X} y={RED_Y + 62} start={wf(scene, 1, 'first red', 1)} end={wf(scene, 3, 'second')} color={RM} soft size={48}>1st red</Chip>
      <Chip x={START_X + 270} y={RED_Y + 62} start={wf(scene, 1, 'race')} end={wf(scene, 2, 'we')} color={MET} soft size={48}>still racing</Chip>
    </>
  );
  const ps = wf(scene, 4, 'settled');
  const two = wf(scene, 4, 'first two', 1);
  const nm = wf(scene, 4, 'nothing');
  const brk = (x0: number, x1: number, c: string, s: number) => (
    <div style={{ position: 'absolute', left: x0, top: 668, width: x1 - x0, height: 22, borderLeft: `8px solid ${c}`, borderRight: `8px solid ${c}`, borderBottom: `8px solid ${c}`, borderRadius: '0 0 16px 16px', boxSizing: 'border-box', opacity: ease(f, s, 10) }} />
  );
  return (
    <>
      <Bag cx={190} cy={520} s={0.6} blues={[1, 4, 7]} gone={{ 1: wf(scene, 0, 'blue'), 0: L(1) + 8, 4: wf(scene, 2, 'blue'), 2: L(3) + 6 }} />
      <Lanes />
      <BluePill left={blueLeft} opacity={blueOp} />
      <RedPill left={redLeft} filled={[fill1, fill2]} />
      {tags}
      <Tray y={540} greyAt={nm} grey={[2, 3, 4, 5, 6, 7]}
        marbles={[
          { i: 0, color: 'b', from: wf(scene, 0, 'blue'), to: L(1) + 8 },
          { i: 0, color: 'r', from: L(1) + 8 },
          { i: 1, color: 'b', from: wf(scene, 2, 'blue'), to: L(3) + 6 },
          { i: 1, color: 'r', from: L(3) + 6 },
        ]} />
      {brk(cellX(0), cellX(1) + CELL, OK, wf(scene, 4, 'within'))}
      {brk(cellX(2), cellX(7) + CELL, MET, nm)}
      <Label x={(cellX(0) + cellX(1) + CELL) / 2} y={698} start={wf(scene, 4, 'within')} size={52} weight={900} color={OK}>settled here</Label>
      <Label x={(cellX(2) + cellX(7) + CELL) / 2} y={700} start={nm} size={52} weight={900} color={MET}>doesn't matter</Label>
      <div style={{ position: 'absolute', left: 190, top: 770, width: 1700, textAlign: 'left', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', gap: 14 }}>
        <Rv at={ps}><span style={{ color: OK }}>settled</span> within the first</Rv>
        <Rv at={two} color={OK}>2</Rv>
        <Rv at={wf(scene, 4, 'draws')}><span style={{ color: OK }}>draws</span></Rv>
      </div>
    </>
  );
};

// ---------- solution 1: the tree ----------
const ROOT = [260, 430];
const B1 = [700, 230];
const R1 = [700, 600];
const B2 = [1140, 480];
const R2 = [1140, 720];
const Seg: React.FC<{ a: number[]; b: number[]; start: number; color?: string; faint?: boolean }> = ({ a, b, start, color = MET, faint }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0.01) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const x0 = a[0] + ux * 46, y0 = a[1] + uy * 46;
  const x1 = b[0] - ux * 50, y1 = b[1] - uy * 50;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: faint ? 0.35 : 1 }} width={1920} height={1080}>
      <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={faint ? '4 18' : undefined} />
    </svg>
  );
};
const Node: React.FC<{ p: number[]; color: 'r' | 'b' | 'root'; start: number }> = ({ p, color, start }) => {
  const f = useCurrentFrame();
  if (color === 'root') return <div style={{ position: 'absolute', left: p[0] - 30, top: p[1] - 30, width: 60, height: 60, borderRadius: '50%', background: MET, opacity: ease(f, start, 8) }} />;
  return <Marble x={p[0]} y={p[1]} r={44} color={color} start={start} />;
};

const Tree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const dim = 1 - 0.94 * ease(f, L(6), 12);
  const end = lineEnd(scene, 6);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
        <Node p={ROOT} color="root" start={0} />
        {/* L1 */}
        <Seg a={ROOT} b={B1} start={wf(scene, 0, 'blue first')} color={BM} />
        <Node p={B1} color="b" start={wf(scene, 0, 'blue first') + 8} />
        <Chip x={B1[0] - 80} y={120} start={wl(scene, 0, 'so three over eight', 0)} color={OK} size={52}>WIN</Chip>
        <Eq x={330} y={215} start={wl(scene, 0, 'three over eight')} tex={fr(3, 8)} size={64} color={BMD} center />
        {/* L2 */}
        <Seg a={ROOT} b={R1} start={L(1)} color={RM} />
        <Node p={R1} color="r" start={L(1) + 8} />
        <Eq x={420} y={600} start={wl(scene, 1, 'five over eight')} tex={fr(5, 8)} size={64} color={RMD} center />
        <Label x={300} y={770} center={false} start={wf(scene, 1, 'seven')} size={50} weight={900}>7 left:</Label>
        <Marble x={520} y={795} r={22} color="r" start={wf(scene, 1, 'four')} />
        <Label x={555} y={770} center={false} start={wf(scene, 1, 'four')} size={50} weight={900}>4 red</Label>
        <Marble x={730} y={795} r={22} color="b" start={wf(scene, 1, 'three')} />
        <Label x={765} y={770} center={false} start={wf(scene, 1, 'three')} size={50} weight={900}>3 blue</Label>
        {/* L3 */}
        <Seg a={R1} b={B2} start={L(2) + 14} color={BM} />
        <Node p={B2} color="b" start={L(2) + 22} />
        <Seg a={R1} b={R2} start={L(2) + 14} color={RM} faint />
        <Node p={R2} color="r" start={L(2) + 22} />
        <Label x={R2[0]} y={R2[1] + 52} start={L(2) + 30} size={48} weight={900} color={RED}>LOSE</Label>
        <Chip x={B2[0] - 80} y={B2[1] - 112} start={wl(scene, 2, 'three over seven')} color={OK} size={48}>WIN</Chip>
        <Eq x={880} y={440} start={wl(scene, 2, 'three over seven')} tex={fr(3, 7)} size={64} color={BMD} center />
        <EqSplit x={1230} y={350} parts={[[fr(5, 8), wf(scene, 2, 'five over eight')], [T`\times`, wf(scene, 2, 'times')], [fr(3, 7), wl(scene, 2, 'three over seven')], [T`= ${fr(15, 56)}`, wl(scene, 2, 'fifteen over fifty six')]]} lastColor={GRN} size={52} />
        {/* L4 */}
        <EqSplit x={800} y={175} parts={[[fr(3, 8) + '=', wf(scene, 3, 'three over eight')], [fr(21, 56), wl(scene, 3, 'twenty one over fifty six')]]} lastColor={GRN} size={56} />
        {/* L5 */}
        <EqSplit x={1230} y={515} parts={[[fr(21, 56), wl(scene, 4, 'twenty one')], [T`+`, wf(scene, 4, 'plus')], [fr(15, 56), wf(scene, 4, 'fifteen')], [T`= ${fr(36, 56)}`, wf(scene, 4, 'thirty six')]]} lastColor={GRN} size={52} />
        {/* L6 */}
        <Eq x={1230} y={665} start={wf(scene, 5, 'four')} tex={fr(T`36 \div 4`, T`56 \div 4`)} size={52} />
      </div>
      {/* L7 */}
      <Eq x={960} y={150} center start={L(6)} tex={T`= ${fr(9, 14)}`} size={150} color={OK} />
      <ChoiceRow x={150} y={560} size={60} start={L(6) + 6} greenAt={wf(scene, 6, 'choice d', 1)} gap={26} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: slots ----------
const SLOT = 130;
const SGAP = 16;
const SX0 = 384;
const SY = 250;
const sx = (i: number) => SX0 + i * (SLOT + SGAP) + SLOT / 2;
const sy = SY + SLOT / 2;
const Slots: React.FC<{ starts: number[]; end?: number }> = ({ starts, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {starts.map((s, i) => (
        <div key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <div style={{ position: 'absolute', left: sx(i) - SLOT / 2, top: SY, width: SLOT, height: SLOT, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: '5px solid #cfd4e2' }} />
          <div style={{ position: 'absolute', left: sx(i) - 40, top: SY + SLOT + 6, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{i + 1}</div>
        </div>
      ))}
    </div>
  );
};

type Arr = { from: number; blues: number[] };
const SlotMarbles: React.FC<{ arr: Arr[]; appear: number[]; end?: number }> = ({ arr, appear, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let a = 0;
  arr.forEach((x, k) => { if (f >= x.from) a = k; });
  return (
    <>
      {appear.map((s, i) => {
        const blue = arr[a].blues.includes(i);
        const prev = a > 0 ? arr[a - 1].blues.includes(i) : blue;
        const st = a > 0 && blue !== prev ? arr[a].from : s;
        const fly = 1 - ease(f, s, 16);
        return <Marble key={i} x={sx(i)} y={sy} r={46} color={blue ? 'b' : 'r'} start={st} dy={st === s ? fly * 300 : 0} end={end} />;
      })}
    </>
  );
};
const SHADES = ['#bcd7fd', '#78adfa', '#2f6ad6'];
const Trio: React.FC<{ x: number; y: number; order: number[]; start: number; to?: number; plain?: boolean; toX?: number; at2?: number }> = ({ x, y, order, start, plain = false, toX, at2 = INF }) => {
  const f = useCurrentFrame();
  const m = ease(f, at2, 18);
  const px = toX === undefined ? x : x + (toX - x) * m;
  const pl = ease(f, at2, 18);
  if (f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: y, display: 'flex', gap: 6, opacity: ease(f, start, 8) * (toX !== undefined && m >= 1 ? 0 : 1), transform: `scale(${Math.min(1, pop(f, start))})` }}>
      {order.map((o, k) => (
        <div key={k} style={{ width: 46, height: 46, borderRadius: '50%', background: plain ? BM : pl > 0.5 ? BM : SHADES[o], boxShadow: '0 2px 6px rgba(30,40,80,0.25)' }} />
      ))}
    </div>
  );
};
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

const Slots1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const s0 = wf(scene, 0, 'eight', 0);
  const starts = Array.from({ length: 8 }, (_, i) => s0 + i * 5);
  const rowEnd = wf(scene, 0, 'row');
  const appear = Array.from({ length: 8 }, (_, i) => rowEnd + i * 4);
  const arr: Arr[] = [{ from: 0, blues: [1, 4, 7] }, { from: wf(scene, 1, 'three'), blues: [0, 3, 5] }, { from: wf(scene, 1, 'those'), blues: [2, 6, 7] }, { from: wf(scene, 1, 'equally'), blues: [3, 4, 5] }];
  // L3: sweeps
  const finals = [2, 5, 7];
  const t0 = [wf(scene, 2, 'eight'), wf(scene, 2, 'seven'), wf(scene, 2, 'six')];
  const dd = [2, 3, 3];
  const settled: number[] = [];
  const sweeps = finals.map((fin, k) => {
    const free = Array.from({ length: 8 }, (_, i) => i).filter((i) => !settled.includes(i) && i !== fin).concat([fin]);
    settled.push(fin);
    return free;
  });
  const l3 = L(2) - 4;
  const sweepEl = sweeps.map((free, k) => {
    const done = f >= t0[k] + free.length * dd[k];
    const idx = Math.min(free.length - 1, Math.max(0, Math.floor((f - t0[k]) / dd[k])));
    return (
      <div key={k}>
        {f >= t0[k] && !done && free.slice(0, idx).map((s, j) => <Marble key={j} x={sx(s)} y={sy} r={46} color="b" ghost scale={0.8} />)}
        {f >= t0[k] && <Marble x={sx(free[idx])} y={sy} r={46} color="b" scale={done ? 1 : 1} />}
      </div>
    );
  });
  const cnt = [wf(scene, 2, 'eight'), wf(scene, 2, 'seven'), wf(scene, 2, 'six')];
  const L4 = L(3);
  const sixAt = wf(scene, 3, 'six', 0, 0, 1);
  return (
    <>
      <Slots starts={starts} />
      <SlotMarbles arr={arr} appear={appear} end={l3} />
      <Label x={960} y={500} start={wf(scene, 1, 'every')} end={L(2)} size={56} weight={900} color={VIO}>every way is equally likely</Label>
      {/* L3: placing the blues one at a time */}
      <Win from={l3} to={INF}>
        {sweepEl}
        {[0, 1, 2].map((k) => (
          <Chip key={k} x={[540, 960, 1380][k]} y={480} center start={cnt[k]} end={L4} color={VIO} soft size={52}>{[8, 7, 6][k]} choices</Chip>
        ))}
        <EqSplit x={120} y={620} parts={[[T`8`, cnt[0]], [T`{}\times 7`, cnt[1]], [T`{}\times 6`, cnt[2]], [T`= 336`, wf(scene, 2, 'three hundred', 0, 10)]]} lastColor={GRN} />
      </Win>
      {/* L4: the six orders collapse */}
      <Win from={L4 - 8} to={INF}>
        {PERMS.map((p, k) => (
          <Trio key={k} x={420 + k * 200} y={470} order={p} start={wf(scene, 3, 'six', 0, k * 7, 0) } toX={960 - 75} at2={sixAt} />
        ))}
        <Trio x={960 - 75} y={470} order={[0, 1, 2]} start={sixAt + 16} plain />
        <Label x={960} y={530} start={wf(scene, 3, 'counted')} end={sixAt} size={50} weight={900} color={VIO}>the same set, in 6 orders</Label>
        <EqSplit x={1000} y={620} parts={[[T`336`, wf(scene, 3, 'three hundred')], [T`{}\div 6`, sixAt], [T`= 56`, wf(scene, 3, 'is', 0, 0, 0) + 0]]} lastColor={GRN} />
      </Win>
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const slotStarts = Array.from({ length: 8 }, () => 0);
  const one = wf(scene, 0, 'one');
  const two = wf(scene, 0, 'two');
  const ring = (i: number, st: number) => <Marble key={i} x={sx(i)} y={sy} r={46} color="r" start={st} ring={RED} end={L(4)} />;
  const bl = [3, 5, 7];
  const lastAt = wf(scene, 1, 'last');
  const six = wf(scene, 1, 'six');
  const bx0 = sx(2) - SLOT / 2;
  const bx1 = sx(7) + SLOT / 2;
  const mid = (bx0 + bx1) / 2;
  return (
    <>
      <Slots starts={slotStarts} end={L(4)} />
      {ring(0, one)}
      {ring(1, two)}
      {/* L1 label */}
      <EqSplit x={960} y={470} center end={L(1) + 40} size={54} parts={[[W('lose: slots'), wf(scene, 0, 'slots')], [W('1'), one], [W('and'), wf(scene, 0, 'one and', 1)], [W('2'), two], [W('both red'), wf(scene, 0, 'both')]]} color={RED} />
      {/* L2 */}
      {bl.map((b, k) => <Marble key={b} x={sx(b)} y={sy} r={46} color="b" start={wf(scene, 1, 'sit') + k * 6} end={L(4)} />)}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, lastAt, 10) * (1 - ease(f, L(2), 10)) }} width={1920} height={1080}>
        <path d={`M ${bx0 + 6} 236 Q ${bx0 + 6} 214 ${bx0 + 30} 214 L ${mid - 30} 214 Q ${mid} 214 ${mid} 192 Q ${mid} 214 ${mid + 30} 214 L ${bx1 - 30} 214 Q ${bx1 - 6} 214 ${bx1 - 6} 236`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <EqSplit x={mid} y={120} center end={L(2)} size={54} parts={[[W('last'), lastAt], [W('6'), six], [W('slots'), wf(scene, 1, 'slots')]]} color={VIO} />
      <EqSplit x={150} y={520} end={wf(scene, 1, 'over')} size={56} parts={[[T`6`, wf(scene, 1, 'six', 0, 0, 1)], [T`\times 5`, wf(scene, 1, 'five')], [T`\times 4`, wf(scene, 1, 'four')]]} />
      <EqSplit x={150} y={480} size={56} parts={[[fr(T`6 \times 5 \times 4`, 6), wf(scene, 1, 'over')], [T`= 20`, wf(scene, 1, 'twenty')]]} lastColor={GRN} />
      {/* L3 */}
      <EqSplit x={150} y={655} size={52} parts={[[T`P(\text{lose}) =`, L(2) + 4], [fr(20, 56), wl(scene, 2, 'twenty over fifty six')], [T`= ${fr(5, 14)}`, wl(scene, 2, 'five over fourteen')]]} />
      {/* L4 */}
      <EqSplit x={1000} y={480} size={56} parts={[[T`1 -`, wf(scene, 3, 'one')], [fr(5, 14), wl(scene, 3, 'five over fourteen')], [T`= ${fr(9, 14)}`, wl(scene, 3, 'nine over fourteen')]]} lastColor={GRN} />
      <Chip x={1050} y={650} start={wf(scene, 3, 'same')} color={OK} size={52}>same answer</Chip>
      {/* L5 */}
      <Card x={300} y={130} w={1320} h={290} start={L(4)} color={VIO} />
      <Label x={960} y={150} start={wf(scene, 4, 'losing')} size={58} weight={900}>Losing is easy to spot?</Label>
      <Label x={960} y={235} start={wf(scene, 4, 'count')} size={54} weight={900} color={VIO}>count it, then subtract <Rv at={wf(scene, 4, 'from')} color={GRN}>from <Rv at={wf(scene, 4, 'one', 0, 0, 1)} color={GRN}>1</Rv></Rv></Label>
    </>
  );
};

// ---------- traps ----------
const Outline: React.FC<{ x: number; start: number }> = ({ x, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: 622, width: 240, height: 96, boxSizing: 'border-box', borderRadius: 48, border: `6px solid ${RED}`, opacity: ease(f, start, 8) }} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const bad = { 0: [0, L(1)], 1: [L(1), L(2)], 2: [L(2), L(4)], 4: [L(4), INF] } as Record<number, [number, number]>;
  const cx = 150;
  return (
    <>
      <ChoiceRow x={100} y={130} size={52} bad={bad} gap={26} />
      <Card x={100} y={300} w={1720} h={540} start={0} />
      {/* A */}
      <Eq x={cx} y={370} start={wl(scene, 0, 'five over fourteen')} end={L(1)} tex={fr(5, 14)} size={88} color={RED} />
      <Marble x={650} y={430} r={44} color="r" start={wf(scene, 0, 'two')} end={L(1)} />
      <Marble x={745} y={430} r={44} color="r" start={wf(scene, 0, 'reds')} end={L(1)} />
      <Label x={810} y={400} center={false} start={wf(scene, 0, 'first')} end={L(1)} size={58} weight={900}>reds first</Label>
      <Label x={cx} y={660} center={false} start={wf(scene, 0, 'losing')} end={L(1)} size={58} weight={900} color={RED}>the losing case</Label>
      {/* B */}
      <Eq x={cx} y={370} start={wl(scene, 1, 'three over eight')} end={L(2)} tex={fr(3, 8)} size={88} color={RED} />
      <Label x={650} y={410} center={false} start={wf(scene, 1, 'only')} end={L(2)} size={58} weight={900}>first marble blue only</Label>
      <Label x={cx} y={660} center={false} start={wf(scene, 1, 'misses')} end={L(2)} size={58} weight={900} color={RED}>missed path:</Label>
      <Marble x={760} y={688} r={36} color="r" start={wf(scene, 1, 'misses', 0, 6)} end={L(2)} />
      <Label x={815} y={658} center={false} start={wf(scene, 1, 'misses', 0, 12)} end={L(2)} size={58} weight={900}>→</Label>
      <Marble x={950} y={688} r={36} color="b" start={wf(scene, 1, 'misses', 0, 18)} end={L(2)} />
      {/* C */}
      <EqSplit x={cx} y={370} end={L(4)} parts={[[fr(5, 8), wl(scene, 2, 'five over eight')], [T`\times ${fr(5, 8)}`, wf(scene, 2, 'twice')], [T`= ${fr(25, 64)}`, wl(scene, 2, 'twenty five over sixty four')]]} color={RED} size={64} />
      <EqSplit x={cx} y={565} end={L(4)} parts={[[T`1 -`, wf(scene, 3, 'one')], [fr(25, 64), wf(scene, 3, 'that')], [T`= ${fr(39, 64)}`, wl(scene, 3, 'thirty nine over sixty four')]]} size={64} />
      <Win from={wf(scene, 2, 'put')} to={L(4) + 50}><Bag cx={1640} cy={520} s={0.42} blues={[1, 4, 7]} /></Win>
      <Marble x={1290} y={560} r={36} color="r" start={wf(scene, 2, 'put')} end={L(4) + 50} />
      <Label x={1340} y={490} center={false} start={wf(scene, 2, 'back')} end={L(4) + 50} size={90} weight={900} color={MET}>←</Label>
      <Label x={1290} y={650} center={false} start={wf(scene, 2, 'put')} end={L(4) + 50} size={52} weight={900} color={MET}>put back</Label>
      <Chip x={1180} y={730} start={wf(scene, 3, 'no')} end={L(4) + 50} color={RED} soft size={50}>no marble goes back</Chip>
      <Label x={1325} y={470} center={false} start={wf(scene, 3, 'no')} end={L(4) + 50} size={110} weight={900} color={RED}>✗</Label>
      {/* E */}
      <Eq x={cx} y={370} start={wl(scene, 4, 'three over four')} tex={fr(3, 4)} size={88} color={RED} />
      <Label x={cx} y={640} center={false} start={wf(scene, 4, 'two chances')} size={54} weight={900}>two chances of</Label>
      <Eq x={cx + 440} y={620} start={wl(scene, 4, 'three over eight')} tex={fr(3, 8)} size={64} />
      <EqSplit x={720} y={380} parts={[[fr(3, 8), wl(scene, 5, 'three over eight')], [T`+ ${fr(3, 8)}`, wl(scene, 5, 'three over eight', 0, 1)], [T`= ${fr(3, 4)}`, wl(scene, 5, 'three over eight', 14, 1)]]} size={64} />
      <Marble x={780} y={670} r={34} color="b" start={wf(scene, 5, 'counts')} />
      <Label x={825} y={640} center={false} start={wf(scene, 5, 'counts')} size={58} weight={900}>→</Label>
      <Marble x={920} y={670} r={34} color="b" start={wf(scene, 5, 'counts')} />
      <Outline x={735} start={wf(scene, 5, 'blue', 0, 0, 2)} />
      <Marble x={1062} y={670} r={34} color="b" start={wf(scene, 5, 'then')} />
      <Label x={1112} y={640} center={false} start={wf(scene, 5, 'then')} size={58} weight={900}>→</Label>
      <Marble x={1198} y={670} r={34} color="b" start={wf(scene, 5, 'then')} />
      <Outline x={1010} start={wf(scene, 5, 'blue', 0, 0, 3)} />
      <Label x={735} y={740} center={false} start={wf(scene, 5, 'counts')} size={54} weight={900} color={RED}>counted twice</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const four = wf(scene, 0, 'four');
  const three = wf(scene, 0, 'three');
  const third = wf(scene, 1, 'third');
  const L2 = at(scene, 1);
  const rs = [four, four + 6, four + 12, four + 18];
  const bs = [three, three + 6, three + 12];
  const ids: number[] = [];
  const red = [0, 2, 3, 5];
  const blue = [1, 4, 6];
  red.forEach((p, k) => (ids[p] = rs[k]));
  blue.forEach((p, k) => (ids[p] = bs[k]));
  return (
    <>
      <Bag cx={230} cy={400} s={0.7} n={7} blues={blue} appear={(i) => ids[i]} />
      <QBox x={420} y={150} w={1440} sz={48}>
        A new bag has <Rv at={four}>4 red</Rv> and <Rv at={three}>3 blue</Rv> marbles, drawn without replacement.{' '}
        <Rv at={L2}>What is the probability that a blue marble is drawn before the</Rv> <Rv at={third} color={VIO}>THIRD</Rv> <Rv at={L2}>red marble?</Rv>
      </QBox>
      <Chip x={420} y={560} start={third} color={RM} soft size={52}>
        {[0, 1, 2].map((k) => <span key={k} style={{ width: 50, height: 50, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, #fff8 0, #fff0 26%), radial-gradient(circle at 50% 50%, ${RM} 50%, ${RMD} 100%)`, display: 'inline-block' }} />)}
        <span style={{ color: C.ink }}>the 3rd red</span>
      </Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QBox x={60} y={150} w={1260} sz={48}>
      A new bag has 4 red and 3 blue marbles, drawn without replacement. What is the probability that a blue marble is drawn before the <span style={{ color: VIO, fontWeight: 900 }}>THIRD</span> red marble?
    </QBox>
    <Bag cx={200} cy={580} s={0.5} n={7} blues={[1, 4, 6]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const TX = 470;
  const TY = 210;
  const cell = (i: number) => TX + i * PITCH;
  const first = wf(scene, 0, 'first');
  return (
    <>
      <Win from={0} to={L(3)}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: cell(i), top: TY, width: CELL, height: CELL, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: '5px solid #cfd4e2' }} />
        ))}
        <div style={{ position: 'absolute', left: cell(0), top: TY + CELL + 10, width: 2 * PITCH + CELL, height: 22, boxSizing: 'border-box', borderLeft: `8px solid ${OK}`, borderRight: `8px solid ${OK}`, borderBottom: `8px solid ${OK}`, borderRadius: '0 0 16px 16px', opacity: ease(f, first, 10) }} />
        <Label x={cell(1) + CELL / 2} y={TY - 82} start={first} size={52} weight={900} color={OK}>settled here</Label>
        <Label x={1330} y={TY - 82} start={wf(scene, 0, 'all')} size={52} weight={900} color={RED}>lose = red, red, red</Label>
        {[0, 1, 2].map((k) => (
          <Marble key={k} x={cell(k) + CELL / 2} y={TY + CELL / 2} r={42} color="r" start={[wf(scene, 1, 'four'), wf(scene, 1, 'three'), wf(scene, 1, 'two')][k]} />
        ))}
        {[[4, 7], [3, 6], [2, 5]].map(([n, d], k) => (
          <Eq key={k} x={cell(k) + CELL / 2} y={TY + CELL + 58} center start={[wl(scene, 1, 'four over seven'), wl(scene, 1, 'three over six'), wl(scene, 1, 'two over five')][k]} tex={fr(n, d)} size={56} />
        ))}
      </Win>
      <EqSplit x={960} y={545} center end={L(3)} size={56} parts={[[fr(T`4 \times 3 \times 2`, T`7 \times 6 \times 5`), wf(scene, 2, 'multiply')], [T`= ${fr(24, 210)}`, wl(scene, 2, 'two hundred ten')]]} />
      <EqSplit x={960} y={710} center end={L(3)} size={56} parts={[[fr(24, 210) + '=', wf(scene, 2, 'which')], [fr(4, 35), wl(scene, 2, 'four over thirty five')]]} lastColor={GRN} />
      <EqSplit x={640} y={560} center parts={[[T`1 -`, wf(scene, 3, 'one')], [fr(4, 35), wf(scene, 3, 'take')]]} size={72} />
      <Eq x={1230} y={500} start={L(4)} tex={T`= ${fr(31, 35)}`} size={150} color={OK} center />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = wf(scene, 0, 'short');
  return (
    <>
      <Win from={0} to={wf(scene, 1, 'keep') + 8}>
        <Label x={960} y={190} start={wf(scene, 0, 'losing')} size={62} weight={900} color={RED}>Losing is one short story</Label>
        <Label x={960} y={300} start={wf(scene, 0, 'find')} size={62} weight={900} color={VIO}>find its chance</Label>
        <Label x={960} y={410} start={wf(scene, 0, 'take')} size={62} weight={900}>take it away from <Rv at={wf(scene, 0, 'one', 0, 0, 1)} color={GRN}>1</Rv></Label>
        <Marble x={640} y={650} r={42} color="r" start={s} />
        <Label x={720} y={615} center={false} start={s + 6} size={64} weight={900} color={MET}>→</Label>
        <Marble x={850} y={650} r={42} color="r" start={s + 12} />
        <Label x={930} y={615} center={false} start={s + 18} size={64} weight={900} color={MET}>→</Label>
        <Label x={1030} y={620} center={false} start={s + 24} size={60} weight={900} color={RED}>LOSE</Label>
      </Win>
      <SignOff start={wf(scene, 1, 'keep')} text="Keep your marbles!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-race': Race,
  'sol1-tree': Tree,
  'sol2-slots': Slots1,
  'sol2-flip': Flip,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the race. Blue vs the "2nd red" token toward a flag, the bag beside them. No fractions, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', <span key="u" style={{ color: VIO }}>Wins?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 560, top: 30, width: 44, height: 330, borderRadius: 6, backgroundImage: 'repeating-conic-gradient(#333 0 25%, #fff 0 50%)', backgroundSize: '44px 44px', border: '4px solid #333' }} />
      {[110, 270].map((y) => <div key={y} style={{ position: 'absolute', left: 20, top: y - 7, width: 540, height: 14, borderRadius: 7, background: '#dfe3ee' }} />)}
      <div style={{ position: 'absolute', left: 60, top: 110 - 62, width: 330, height: 124, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `8px solid ${BM}`, display: 'flex', alignItems: 'center', paddingLeft: 24, gap: 18, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${BM} 50%, ${BMD} 100%)` }} />
        blue
      </div>
      <div style={{ position: 'absolute', left: 30, top: 270 - 62, width: 440, height: 124, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `8px solid ${RM}`, display: 'flex', alignItems: 'center', paddingLeft: 22, gap: 10, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>
        {[0, 1].map((k) => <div key={k} style={{ width: 72, height: 72, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${RM} 50%, ${RMD} 100%)` }} />)}
        <span style={{ marginLeft: 8 }}>2nd</span>
      </div>
      <Bag cx={310} cy={480} s={0.5} blues={[1, 4, 7]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
