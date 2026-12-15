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

export const SLUG = '2026-12-14-fives-race-sixes';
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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


// ---------- the race line ----------
const X0 = 120;
const X1 = 1800;
const AMBD = '#c27803';
const GOLD = '#fff3c4';
const F5 = [5, 10, 15, 20, 25, 30];
const S6 = [6, 12, 18, 24, 30];

type Band = { a: number; b: number; start: number; end?: number; label?: string; lab?: number; labEnd?: number; red?: boolean; green?: boolean; strike?: number };
type RL = {
  lo: number; hi: number; Y: number; k?: number; up?: number; dn?: number; labels?: boolean; labelOp?: number;
  fives: number[]; sixes: number[]; fc?: string; vc?: string;
  fOn?: Record<number, number>; vOn?: Record<number, number>; ghost?: boolean;
  fLab?: Record<number, string>; vLab?: Record<number, string>;
  marker?: [number, number][]; bands?: Band[];
  lanes?: [string, string, number, number]; end?: number;
};
const RaceLine: React.FC<RL> = (p) => {
  const f = useCurrentFrame();
  const { lo, hi, Y, k = 1, up = 160, dn = 160, labels = true, labelOp = 1, fc = GRN, vc: vcol = VIO } = p;
  if (f >= (p.end ?? INF)) return null;
  const step = (X1 - X0) / (hi - lo);
  const xo = (n: number) => X0 + (n - lo) * step;
  const dot = (n: number, start: number | undefined, cy: number, col: number | string, lab: string | undefined, above: boolean, key: string) => {
    const on = start ?? INF;
    const lit = f >= on;
    if (!lit && !p.ghost) return null;
    const t = f - on;
    return (
      <React.Fragment key={key}>
        <div style={{ position: 'absolute', left: xo(n) - 26, top: cy - 26, width: 52, height: 52, borderRadius: '50%', background: col as string, opacity: lit ? 1 : 0.18, transform: `scale(${lit ? Math.min(1.15, pop(f, on)) : 1})` }} />
        {lit && t < 24 && <div style={{ position: 'absolute', left: xo(n) - 26, top: cy - 26, width: 52, height: 52, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${col}`, opacity: 1 - t / 24, transform: `scale(${1 + t / 12})` }} />}
        {lit && labels && lab !== '' && (
          <div style={{ position: 'absolute', left: xo(n) - 150, width: 300, textAlign: 'center', whiteSpace: 'nowrap', top: above ? cy - 26 - 6 - 50 : cy + 26 + 6, fontSize: 48, lineHeight: '50px', fontWeight: 900, color: col as string, opacity: ease(f, on, 8) * labelOp }}>{lab ?? n}</div>
        )}
      </React.Fragment>
    );
  };
  const gy = Y - up;
  const vy = Y + dn;
  const mk = [...(p.marker ?? [])].filter((m) => f >= m[0]);
  const mN = mk.length ? mk[mk.length - 1][1] : null;
  const chipTop = Y - up + 34;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: `0px ${Y}px` }}>
      <div style={{ position: 'absolute', left: X0 - 24, top: Y - 4, width: X1 - X0 + 48, height: 8, borderRadius: 4, background: '#b6bdd0' }} />
      {Array.from({ length: hi - lo + 1 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: xo(lo + i) - 2, top: Y - 12, width: 4, height: 24, borderRadius: 2, background: '#b6bdd0' }} />
      ))}
      {p.lanes && (
        <>
          <div style={{ position: 'absolute', left: 30, top: gy - 30, fontSize: 52, fontWeight: 900, color: fc, opacity: ease(f, p.lanes[2], 10) }}>{p.lanes[0]}</div>
          <div style={{ position: 'absolute', left: 30, top: vy - 30, fontSize: 52, fontWeight: 900, color: vcol, opacity: ease(f, p.lanes[3], 10) }}>{p.lanes[1]}</div>
        </>
      )}
      {(p.bands ?? []).map((b, i) => {
        if (f < b.start || f >= (b.end ?? INF)) return null;
        const x1 = xo(b.a) - step / 2;
        const x2 = xo(b.b) + step / 2;
        const g = ease(f, b.start, 12);
        const col = b.red ? RED : b.green ? GRN : AMB;
        const lf = b.lab ?? b.start + 6;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x1, top: Y + 12, width: (x2 - x1) * g, height: 26, boxSizing: 'border-box', borderRadius: 8, background: b.red ? 'rgba(239,67,67,0.14)' : col, border: b.red ? `4px dashed ${RED}` : 'none' }} />
            {b.label && f < (b.labEnd ?? INF) && (
              <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 200, width: 400, textAlign: 'center', whiteSpace: 'nowrap', top: Y + 44, fontSize: 48, lineHeight: '56px', fontWeight: 900, color: b.red ? RED : b.green ? GRN : AMBD, opacity: ease(f, lf, 8) * (1 - ease(f, (b.labEnd ?? INF) - 6, 6)) }}>{b.label}</div>
            )}
            {b.strike !== undefined && f >= b.strike && (
              <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 80, top: Y + 66, width: 160 * ease(f, b.strike, 10), height: 9, borderRadius: 5, background: RED }} />
            )}
          </React.Fragment>
        );
      })}
      {p.fives.map((n) => dot(n, p.fOn?.[n], gy, fc, p.fLab?.[n], true, `f${n}`))}
      {p.sixes.map((n) => dot(n, p.vOn?.[n], vy, vcol, p.vLab?.[n], false, `v${n}`))}
      {mN !== null && (
        <>
          <div style={{ position: 'absolute', left: Math.min(xo(mN) - 80, 1715), width: 165, top: chipTop, height: 56, borderRadius: 14, background: C.ink, color: '#fff', fontSize: 48, lineHeight: '56px', fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap' }}>N = {mN}</div>
          <div style={{ position: 'absolute', left: xo(mN) - 20, top: chipTop + 58, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderTop: `28px solid ${C.ink}` }} />
        </>
      )}
    </div>
  );
};

const walk = (a: number, b: number, f0: number, f1: number): [number, number][] => {
  const n = Math.abs(b - a);
  const d = b > a ? 1 : -1;
  return Array.from({ length: n + 1 }, (_, i) => [Math.round(f0 + ((f1 - f0) * i) / Math.max(1, n)), a + d * i] as [number, number]);
};
const mkm = (...ks: [number, number][][]) => ks.flat().sort((x, y) => x[0] - y[0]);

const Scoreboard: React.FC<{ keys: [number, number, number][]; names?: [string, string] }> = ({ keys, names = ['Fives', 'Sixes'] }) => {
  const f = useCurrentFrame();
  const cur = [...keys].filter((q) => f >= q[0]).pop();
  if (!cur) return null;
  const [fr, g, v] = cur;
  const col = g > v ? GRN : g < v ? VIO : AMB;
  const bump = 1 + 0.18 * Math.max(0, 1 - (f - fr) / 12);
  return (
    <div style={{ position: 'absolute', right: 60, top: 126, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: ease(f, keys[0][0] - 6, 8) }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: GRN }}>{names[0]}</span>
      <span style={{ background: col, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 56, fontWeight: 900, transform: `scale(${bump})` }}>{g} : {v}</span>
      <span style={{ fontSize: 48, fontWeight: 900, color: VIO }}>{names[1]}</span>
    </div>
  );
};

const Fly: React.FC<{ txt: string; fx: number; fy: number; tx: number; ty: number; start: number; go: number; color?: string; size?: number }> = ({ txt, fx, fy, tx, ty, start, go, color = C.ink, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const q = ease(f, go, 18);
  return <div style={{ position: 'absolute', left: fx + (tx - fx) * q - 60, top: fy + (ty - fy) * q - size * 0.6, width: 120, textAlign: 'center', fontSize: size, lineHeight: 1.2, fontWeight: 900, color, opacity: ease(f, start, 6) }}>{txt}</div>;
};

const EqBox: React.FC<{ x: number; y: number; tex: string; start: number; ans?: string; ansAt?: number; size?: number; end?: number }> = ({ x, y, tex, start, ans, ansAt = INF, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = pop(f, ansAt);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} />
      <div style={{ width: 140, height: 90, boxSizing: 'border-box', borderRadius: 18, border: `6px ${f >= ansAt ? 'solid' : 'dashed'} ${f >= ansAt ? OK : '#b6bdd0'}`, background: f >= ansAt ? 'rgba(33,196,93,0.14)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: OK }}>
        {f >= ansAt && <span style={{ transform: `scale(${Math.min(1.25, q)})`, display: 'inline-block' }}>{ans}</span>}
      </div>
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES: [string, string][] = [['A', '14'], ['B', '80'], ['C', '85'], ['D', '86'], ['E', '100']];
const NI = <i style={{ fontWeight: 900 }}>N</i>;
const mkk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m1b?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m1b = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      For how many {mkk(m1, <>whole numbers {NI} from 1 to 100</>)} are there {mkk(m2, 'more multiples of 5 than multiples of 6')} among the numbers {mkk(m1b, <>from 1 to {NI}</>)}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      For how many {NI} from 1 to 50 are there more multiples of 4 than multiples of 5 among 1 to {NI}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{l}</span>
            {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const ALL5 = Object.fromEntries(F5.map((n) => [n, -60])) as Record<number, number>;
const ALL6 = Object.fromEntries(S6.map((n) => [n, -60])) as Record<number, number>;
const REAL: [number, number][] = [[1, 4], [6, 9], [12, 14], [18, 19], [24, 24]];
const TIES = ['4 ties', '4 ties', '3 ties', '2 ties', '1 tie'];
const realBands = (starts: number[], label?: string, extra: Partial<Band> = {}): Band[] => REAL.map(([a, b], i) => ({ a, b, start: starts[i], label, ...extra }));
const xo30 = (n: number) => X0 + (n - 1) * ((X1 - X0) / 29);
const BAND_C = (a: number, b: number) => (xo30(a) + xo30(b)) / 2;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const az = wf(scene, 0, 'fourteen');
  const tr = wf(scene, 0, 'trap');
  const t = Math.max(0, f - tr);
  const wob = t > 0 ? Math.sin(t * 0.8) * 6 * Math.max(0, 1 - t / 40) : 0;
  return (
    <>
      <RaceLine lo={1} hi={30} Y={580} fives={F5} sixes={S6} fOn={{ 5: -40 }} vOn={{ 6: -40 }} lanes={['×5', '×6', -20, -20]} />
      <div style={{ position: 'absolute', left: 560, top: 190, opacity: ease(f, az, 6), transform: `scale(${pop(f, az)}) rotate(${-4 + wob}deg)`, background: GOLD, border: `${t > 0 ? 10 : 0}px solid ${RED}`, borderRadius: 24, padding: '14px 52px', fontSize: 96, fontWeight: 900, color: RED, whiteSpace: 'nowrap', boxShadow: '0 10px 28px rgba(30,40,80,0.16)' }}>Aziz: 14?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'fourteen'), wf(scene, 3, 'eighty'), wf(scene, 3, 'eighty-five'), wf(scene, 3, 'eighty-six'), wf(scene, 3, 'one hundred')];
  return (
    <>
      <RaceLine lo={1} hi={30} Y={580 - 390 * e} k={1 - 0.4 * e} up={160 - 100 * e} dn={160 - 100 * e} labelOp={1 - ease(f, 0, 12)} fives={F5} sixes={S6} fOn={{ 5: -40 }} vOn={{ 6: -40 }} />
      <QCard x={60} y={300} w={1800} sz={50} start={12} m1={wf(scene, 1, 'whole number')} m1b={wf(scene, 1, 'up to')} m2={wf(scene, 2, 'more multiples')} />
      <ChoiceRow x={120} y={560} size={56} start={20} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = sq(scene, 0, 'five ten fifteen', 'a point');
  const v = sq(scene, 1, 'six twelve eighteen', 'sixes score');
  const goal = wf(scene, 1, 'we want');
  const dots = wf(scene, 0, 'and so on');
  return (
    <>
      <QCard w={1800} sz={48} y={140} start={0} />
      <ChoiceRow x={60} y={330} size={48} start={0} />
      <RaceLine lo={1} hi={30} Y={660} up={100} dn={100} fives={F5} sixes={S6} fOn={{ 5: g[0], 10: g[1], 15: g[2] }} vOn={{ 6: v[0], 12: v[1], 18: v[2] }} lanes={['×5', '×6', 0, wf(scene, 1, 'the sixes')]} />
      <div style={{ position: 'absolute', left: 1010, top: 516, fontSize: 64, fontWeight: 900, color: GRN, opacity: ease(f, dots, 10) }}>…</div>
      <Chip x={1180} y={440} start={goal} color={GRN} soft size={48}>Goal: fives &gt; sixes</Chip>
      <Label x={1180} y={525} start={goal + 10} size={48} center={false} color={C.muted}>a tie doesn&apos;t count</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={470} size={48} />
    <RaceLine lo={1} hi={30} Y={760} k={0.6} up={70} dn={70} labels={false} fives={F5} sixes={S6} fOn={ALL5} vOn={ALL6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Start: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t1 = w(1, 'one');
  const t4 = w(1, 'four');
  const t5 = w(2, 'five');
  const t6 = w(3, 'six');
  const t9 = w(3, 'nine');
  const marker = mkm([[w(0, 'one'), 1]], walk(1, 4, t1, t4), [[t5, 5]], [[t6, 6]], walk(6, 9, t6 + 10, t9));
  return (
    <>
      <Scoreboard keys={[[w(0, 'walk'), 0, 0], [t5, 1, 0], [t6, 1, 1]]} />
      <RaceLine lo={1} hi={30} Y={480} fives={F5} sixes={S6} ghost fOn={{ 5: t5 }} vOn={{ 6: t6 }} marker={marker}
        bands={[{ a: 1, b: 4, start: w(1, 'zero to zero'), label: '4 ties', lab: w(1, 'a tie') }, { a: 6, b: 9, start: w(3, 'one to one'), label: '4 ties', lab: w(3, 'tied') }]} />
    </>
  );
};

const Sol1More: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t10 = w(0, 'ten'), t12 = w(0, 'twelve'), t14 = w(0, 'fourteen');
  const t15 = w(1, 'fifteen'), t18 = w(1, 'eighteen'), t19 = w(1, 'nineteen');
  const t20 = w(2, 'twenty'), t24 = w(2, 'twenty-four');
  const t25 = w(3, 'twenty-five'), t30 = w(3, 'thirty');
  const marker = mkm([[0, 9]], walk(10, 12, t10, t12), walk(12, 14, t12, t14), walk(15, 18, t15, t18), walk(18, 19, t18, t19), [[t20, 20]], walk(20, 24, t20, t24), [[t25, 25]], walk(25, 30, t25, t30));
  const keys: [number, number, number][] = [[0, 1, 1], [t10, 2, 1], [t12, 2, 2], [t15, 3, 2], [t18, 3, 3], [t20, 4, 3], [t24, 4, 4], [t25, 5, 4], [t30, 6, 5]];
  return (
    <>
      <Scoreboard keys={keys} />
      <RaceLine lo={1} hi={30} Y={480} fives={F5} sixes={S6} ghost
        fOn={{ 5: -60, 10: t10, 15: t15, 20: t20, 25: t25, 30: t30 }} vOn={{ 6: -60, 12: t12, 18: t18, 24: t24, 30: t30 }} marker={marker}
        bands={[
          { a: 1, b: 4, start: -60, label: '4 ties' }, { a: 6, b: 9, start: -60, label: '4 ties' },
          { a: 12, b: 14, start: w(0, 'tie it'), label: '3 ties' }, { a: 18, b: 19, start: w(1, 'ties it'), label: '2 ties' }, { a: 24, b: 24, start: w(2, 'ties it'), label: '1 tie' },
          { a: 25, b: 30, start: w(4, 'twenty-five'), label: 'fives lead', green: true, lab: w(4, 'sixes keep') },
        ]} />
      <Label x={960} y={742} start={w(4, 'solution')} size={52} color={VIO}>why? → Solution 2</Label>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const Y = 420;
  const ROWY = 660;
  const slots = [160, 290, 420, 550, 680];
  const nums = sq(scene, 3, 'four four three two one');
  const cnts = ['4', '4', '3', '2', '1'];
  const L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const arcStart = at(scene, 1, 0.12);
  return (
    <>
      <RaceLine lo={1} hi={30} Y={Y} up={120} dn={120} fives={F5} sixes={S6} fOn={ALL5} vOn={ALL6} bands={REAL.map(([a, b]) => ({ a, b, start: -60 }))} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[1, 2, 3, 4, 5].map((k) => {
          const x1 = xo30(5 * k), x2 = xo30(6 * k);
          const y1 = Y - 120 + 26, y2 = Y + 120 - 26;
          const s = arcStart + (k - 1) * 20;
          return <path key={k} d={`M ${x1} ${y1} C ${x1} ${Y} ${x2} ${Y} ${x2} ${y2}`} pathLength={1} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={0.65} strokeDasharray={1} strokeDashoffset={1 - ease(f, s, 16)} />;
        })}
      </svg>
      <Chip x={600} y={128} center start={w(0, 'never')} color={GRN} size={48}>fives never trail</Chip>
      <Chip x={1180} y={128} center start={w(2, 'a tie')} color={AMB} size={48}>tie</Chip>
      <Chip x={1500} y={128} center start={w(2, 'a win')} color={GRN} size={48}>fives win</Chip>
      {REAL.map(([a, b], i) => (
        <Fly key={i} txt={cnts[i]} fx={BAND_C(a, b)} fy={Y + 70} tx={slots[i]} ty={ROWY + 44} start={nums[i]} go={nums[i] + 10} color={AMBD} />
      ))}
      {[1, 2, 3, 4].map((i) => <Label key={i} x={slots[i] - 65} y={ROWY} size={64} start={nums[i] - 8}>+</Label>)}
      <Label x={745} y={ROWY} size={64} start={w(3, 'makes')}>=</Label>
      <Label x={850} y={ROWY} size={64} start={w(3, 'fourteen')} color={AMBD}>14</Label>
      <EqBox x={1010} y={ROWY - 8} tex={T`100 - 14 =`} start={w(4, 'one hundred')} ans="86" ansAt={L5} />
      <ChoiceRow x={560} y={772} size={48} start={at(scene, 4)} greenAt={L5} />
      <Confetti x={1450} y={ROWY + 30} start={L5} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the growing gap ----------
const Dot: React.FC<{ x: number; y: number; color: string; start: number; label?: string; above: boolean }> = ({ x, y, color, start, label, above }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = f - start;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: '50%', background: color, transform: `scale(${Math.min(1.15, pop(f, start))})` }} />
      {t < 24 && <div style={{ position: 'absolute', left: x - 26, top: y - 26, width: 52, height: 52, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${color}`, opacity: 1 - t / 24, transform: `scale(${1 + t / 12})` }} />}
      {label !== '' && <div style={{ position: 'absolute', left: x - 150, width: 300, textAlign: 'center', whiteSpace: 'nowrap', top: above ? y - 82 : y + 32, fontSize: 48, lineHeight: '50px', fontWeight: 900, color, opacity: ease(f, start, 8) }}>{label}</div>}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const GY = 330, VY = 560, BY = 445;
  const L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6), L8 = at(scene, 7);
  const [g3, v3] = sq(scene, 0, 'fifteen eighteen');
  const [g4, v4] = sq(scene, 1, 'twenty twenty-four');
  const b3 = w(1, 'a gap');
  const b4 = w(1, 'a gap', 0, 0, 1);
  const c1 = at(scene, 2, 0.08), c2 = at(scene, 2, 0.32), c5 = at(scene, 2, 0.58);
  const Col = (k: number, gs: number, vs: number, bs: number, lab?: string, ls?: number) => {
    const gx = xo30(5 * k), vx = xo30(6 * k);
    const g = ease(f, bs, 22);
    return (
      <React.Fragment key={k}>
        <div style={{ position: 'absolute', left: gx - 2, top: GY + 26, width: 4, height: (BY - GY - 26) * g, background: AMB }} />
        <div style={{ position: 'absolute', left: gx - 2, top: BY - 6, width: (vx - gx + 4) * g, height: 12, borderRadius: 6, background: AMB }} />
        <div style={{ position: 'absolute', left: vx - 2, top: BY, width: 4, height: (VY - 26 - BY) * (g > 0.96 ? ease(f, bs + 20, 8) : 0), background: AMB }} />
        <Dot x={gx} y={GY} color={GRN} start={gs} above label={String(5 * k)} />
        <Dot x={vx} y={VY} color={VIO} start={vs} above={false} label={String(6 * k)} />
        {lab && <Label x={(gx + vx) / 2} y={BY - 78} start={ls ?? bs} size={56} color={AMBD}>{lab}</Label>}
      </React.Fragment>
    );
  };
  const mini = (lo: number, hi: number) => ({ lo, hi, Y: 540, dn: 200 });
  const L5start = w(4, 'fourth');
  const bars = sq(scene, 6, 'four four three two one');
  const BARS = [4, 4, 3, 2, 1];
  return (
    <>
      <Win from={0} to={L4}>
        <Label x={36} y={GY - 30} start={0} center={false} size={52} color={GRN}>×5</Label>
        <Label x={36} y={VY - 30} start={0} center={false} size={52} color={VIO}>×6</Label>
        {Col(3, g3, v3, b3, '3', w(1, 'three'))}
        {Col(4, g4, v4, b4, '4', w(1, 'of four', 1))}
        {Col(1, c1, c1 + 10, c1 + 20)}
        {Col(2, c2, c2 + 10, c2 + 20)}
        {Col(5, c5, c5 + 10, c5 + 20)}
      </Win>
      <Win from={L4} to={L5}>
        <RaceLine {...mini(16, 22)} fives={[20]} sixes={[18]} fOn={{ 20: w(3, 'twenty') }} vOn={{ 18: w(3, 'eighteen') }}
          bands={[{ a: 18, b: 19, start: w(3, 'tie'), label: 'tie' }]} />
        {[18, 19, 20].map((n) => <Label key={n} x={X0 + (n - 16) * 280} y={640} start={w(3, 'eighteen')} size={48} color={C.muted}>{String(n)}</Label>)}
        <Chip x={960} y={150} center start={w(3, 'bigger')} color={VIO} size={56}>bigger gap → shorter tie</Chip>
      </Win>
      <Win from={L5} to={L7}>
        <RaceLine {...mini(22, 31)} fives={[25, 30]} sixes={[24, 30]} fOn={{ 25: w(4, 'one number'), 30: w(4, 'thirty') }} vOn={{ 24: L5start, 30: w(4, 'thirty') }}
          fLab={{ 25: '', 30: '30' }} vLab={{ 24: '4th score', 30: '5th score' }}
          bands={[{ a: 24, b: 24, start: w(4, 'only one'), label: '1 tie' }]} />
        <Label x={xo30(1) + (X1 - X0) * (30 - 22) / 9 } y={582} start={w(4, 'none')} size={52} color={GRN}>none</Label>
        <Chip x={960} y={150} center start={w(5, 'five or more')} color={GRN} size={56}>gap ≥ 5 → fives score first</Chip>
      </Win>
      <Win from={L7} to={L8}>
        {BARS.map((n, i) => {
          const g = ease(f, bars[i], 14);
          return (
            <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: 300, top: 180 + i * 92, width: n * 80 * g, height: 66, borderRadius: 14, background: AMB }} />
              <Label x={300 + n * 80 + 20} y={180 + i * 92 + 4} start={bars[i] + 6} center={false} size={52} color={AMBD}>{String(n)}</Label>
            </React.Fragment>
          );
        })}
        <Label x={1000} y={330} start={w(6, 'fourteen')} center={false} size={110} color={AMBD}>= 14</Label>
      </Win>
      <Win from={L8}>
        <Label x={960} y={300} start={w(7, 'when')} size={80} weight={900}>When to use it?</Label>
        <Chip x={960} y={450} center start={w(7, 'the list')} color={VIO} soft size={56}>a long list, and you only need the pattern</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const Y = 430;
  const chips: [string, string, number, number, number, number][] = [['A', '14', 0, 2, 120, w(1, 'wrong question')], ['E', '100', 2, 3, 400, w(2, 'zero to zero')], ['C', '85', 3, 5, 680, w(4, 'six to five')], ['B', '80', 5, 7, 960, w(6, 'but')]];
  const rl = { lo: 1, hi: 30, Y, up: 130, dn: 130, fives: F5, sixes: S6 };
  const DASH: [number, number][] = [[1, 4], [6, 9], [12, 15], [18, 21], [24, 27]];
  const d0 = w(5, 'every tie');
  const r0 = w(6, 'ties', 0, 0, 1);
  const t30 = w(4, 'thirty');
  const real = REAL.map(([a, b], i) => ({ a, b, start: -60, label: TIES[i] }));
  return (
    <>
      {chips.map(([l, v, a, b, x, sk]) => {
        const on = f >= L(a) && f < L(b);
        return (
          <React.Fragment key={l}>
            <div style={{ position: 'absolute', left: x, top: 126, background: on ? RED : '#fff', color: on ? '#fff' : RED, border: `4px solid ${RED}`, borderRadius: 18, padding: '4px 26px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: on ? 1 : 0.35, transform: `scale(${on ? 1 + 0.06 * Math.sin(Math.min(1, (f - L(a)) / 14) * Math.PI) : 1})` }}>{l} {v}</div>
            <Strike x={x - 6} y={126 + 38} w={200} start={sk} />
          </React.Fragment>
        );
      })}
      <Win from={0} to={L(2)}>
        <RaceLine {...rl} fOn={ALL5} vOn={ALL6} bands={real} />
        <Chip x={1330} y={126} start={w(0, 'fourteen')} color={RED} soft size={52}>Aziz: 14</Chip>
        <Label x={330} y={706} start={w(0, 'fail')} size={56} weight={900} color={RED}>ties = fails</Label>
        <EqSplit x={1250} y={696} center parts={[[T`100 - 14 =`, w(1, 'one hundred')], [T`86`, w(1, 'one hundred', 0, 4)]]} size={64} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <RaceLine {...rl} fOn={ALL5} vOn={ALL6} marker={[[w(2, 'at one', 1), 1]]} />
        <Scoreboard keys={[[w(2, 'at one', 1), 0, 0]]} />
      </Win>
      <Win from={L(3)} to={L(5)}>
        <RaceLine {...rl} fOn={{ ...ALL5, 30: t30 }} vOn={{ ...ALL6, 30: t30 }} marker={[[t30, 30]]}
          bands={[...real, { a: 30, b: 30, start: w(3, 'thirty'), label: '30?', red: true, strike: w(4, 'six to five') }]} />
        <Scoreboard keys={[[w(4, 'six to five'), 6, 5]]} />
      </Win>
      <Win from={L(5)}>
        <RaceLine {...rl} fOn={ALL5} vOn={ALL6}
          bands={[...DASH.map(([a, b], i) => ({ a, b, start: d0 + i * 10, label: '4', red: true })), ...REAL.map(([a, b], i) => ({ a, b, start: r0 + i * 12 }))]} />
        <EqSplit x={140} y={706} parts={[[T`5 \times 4 =`, w(6, 'five')], [T`20`, w(6, 'twenty')]]} size={64} />
        <EqSplit x={800} y={706} parts={[[T`100 - 20 =`, w(6, 'one hundred')], [T`80`, w(6, 'eighty')]]} size={64} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Chip x={60} y={126} start={0} color={GRN} size={52}>Your turn!</Chip>
      <RaceLine lo={1} hi={20} Y={640} fives={[4, 8, 12, 16, 20]} sixes={[5, 10, 15, 20]} lanes={['×4', '×5', wf(scene, 0, 'four'), wf(scene, 0, 'five')]} />
      <VCard w={1800} sz={50} y={250} start={wf(scene, 1, 'for how many')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={126} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1240} sz={48} y={260} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const Y = 420, ROWY = 660;
  const x20 = (n: number) => X0 + (n - 1) * (1680 / 19);
  const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
  const t1 = w(0, 'one'), t3 = w(0, 'three');
  const t4 = w(1, 'at four', 1), t5 = w(1, 'five', 0, 0, 0), t8 = w(2, 'eight');
  const t10 = w(3, 'ten'), t11 = w(3, 'eleven'), t15 = w(3, 'fifteen'), t20 = w(3, 'twenty');
  const t12 = lerp(t11, t15, 0.25), t16 = lerp(t15, t20, 0.2);
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const marker = mkm(walk(1, 3, t1, t3), [[t4, 4]], walk(5, 8, t5, t8), walk(10, 11, t10, t11), walk(11, 15, t11, t15), walk(15, 20, t15, t20));
  const keys: [number, number, number][] = [[t1, 0, 0], [t4, 1, 0], [t5, 1, 1], [t8, 2, 1], [t10, 2, 2], [t12, 3, 2], [t15, 3, 3], [t16, 4, 3], [t20, 5, 4]];
  const VB: [number, number][] = [[1, 3], [5, 7], [10, 11], [15, 15]];
  const nums = sq(scene, 4, 'three three two one');
  const cnts = ['3', '3', '2', '1'];
  const slots = [160, 290, 420, 550];
  const end = lineEnd(scene, 5);
  const cx = (a: number, b: number) => (x20(a) + x20(b)) / 2;
  return (
    <>
      <Scoreboard keys={keys} names={['Fours', 'Fives']} />
      <RaceLine lo={1} hi={20} Y={Y} up={120} dn={120} fives={[4, 8, 12, 16, 20]} sixes={[5, 10, 15, 20]} marker={L4 > 0 ? marker.filter((m) => m[0] < L4 + 400) : marker}
        fOn={{ 4: t4, 8: t8, 12: t12, 16: t16, 20: t20 }} vOn={{ 5: t5, 10: t10, 15: t15, 20: t20 }} fLab={{ 12: '', 16: '' }}
        bands={[
          { a: 1, b: 3, start: w(0, 'nobody'), label: '3 ties', lab: w(0, 'three', 0, 0, 1), labEnd: L4 },
          { a: 5, b: 7, start: w(1, 'tie it'), label: '3 ties', lab: w(2, 'three ties'), labEnd: L4 },
          { a: 10, b: 11, start: t10, label: '2 ties', labEnd: L4 },
          { a: 15, b: 15, start: t15, label: '1 tie', labEnd: L4 },
        ]} />
      {VB.map(([a, b], i) => (
        <Fly key={i} txt={cnts[i]} fx={cx(a, b)} fy={Y + 70} tx={slots[i]} ty={ROWY + 44} start={nums[i]} go={nums[i] + 10} color={AMBD} />
      ))}
      {[1, 2, 3].map((i) => <Label key={i} x={slots[i] - 65} y={ROWY} size={64} start={nums[i] - 8}>+</Label>)}
      <Label x={645} y={ROWY} size={64} start={w(4, 'is nine')}>=</Label>
      <Label x={745} y={ROWY} size={64} start={w(4, 'nine')} color={AMBD}>9</Label>
      <EqBox x={1010} y={ROWY - 8} tex={T`50 - 9 =`} start={w(4, 'fifty')} ans="41" ansAt={L5} />
      <Confetti x={1450} y={ROWY + 30} start={L5} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={280} start={wf(scene, 0, 'when a')} end={L2} size={74} weight={900}>Holds almost always?</Label>
      <Label x={960} y={400} start={wf(scene, 0, 'count')} end={L2} size={74} weight={900} color={GRN}>Count the failures.</Label>
      <Label x={960} y={260} start={wf(scene, 1, 'take')} end={L3 + 400} size={74} weight={900} color={VIO}>…then subtract from the total</Label>
      <EqSplit x={960} y={420} center parts={[[T`100 - 14 =`, wf(scene, 1, 'fourteen')], [T`86`, wf(scene, 1, 'eighty-six')]]} size={96} lastColor={OK} end={L3 + 400} />
      <SignOff start={at(scene, 2, 0.1)} text="Race two counting teams tonight, and catch every tie. Happy scoring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Sol1Start,
  'sol1-more': Sol1More,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one race line 1-18, green fives above, violet sixes below, numerals on the dots. No bands, no answer.
export const Thumb: React.FC = () => {
  const X = 110;
  const S = 29;
  const xs = (n: number) => X + (n - 1) * S;
  const Y = 280;
  const nums = Array.from({ length: 18 }, (_, i) => i + 1);
  const dot = (n: number, y: number, col: string, above: boolean) => (
    <React.Fragment key={`${col}${n}`}>
      <div style={{ position: 'absolute', left: xs(n) - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: col }} />
      <div style={{ position: 'absolute', left: xs(n) - 60, width: 120, textAlign: 'center', top: above ? y - 22 - 66 : y + 22 + 4, fontSize: 60, lineHeight: '62px', fontWeight: 900, color: col }}>{n}</div>
    </React.Fragment>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Aziz', <span key="u">Says <span style={{ color: RED }}>14</span>?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, top: 150, fontSize: 64, fontWeight: 900, color: GRN }}>×5</div>
        <div style={{ position: 'absolute', left: 0, top: 360, fontSize: 64, fontWeight: 900, color: VIO }}>×6</div>
        <div style={{ position: 'absolute', left: X - 20, top: Y - 4, width: 17 * S + 40, height: 8, borderRadius: 4, background: '#b6bdd0' }} />
        {nums.map((n) => <div key={n} style={{ position: 'absolute', left: xs(n) - 2, top: Y - 10, width: 4, height: 20, background: '#b6bdd0' }} />)}
        {[5, 10, 15].map((n) => dot(n, 170, GRN, true))}
        {[6, 12, 18].map((n) => dot(n, 390, VIO, false))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void Eq;
void Card;
void Badge;
void VT;
void MET;
void NEU;
void gc;
void vc;
void rc;
void W;
void BAND_C;
