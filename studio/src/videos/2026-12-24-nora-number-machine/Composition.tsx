import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nora-number-machine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // the halve lane
const OK = C.green;
const VIO = C.violet; // the add lane
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if it isn't there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let ok = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; ok = true; break; }
    }
    if (!ok) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

type P = [number, number];
const TW = 170, TH = 104;

// ---------- building blocks ----------
/** A number tile (all tiles the same size). `ghost` = a try that can't happen (dashed red); `strike` = frame a red line crosses it out. */
const Tile: React.FC<{ x: number; y: number; v: string; start: number; end?: number; color?: string; fill?: string; tc?: string; ghost?: boolean; strike?: number; ring?: number }> = ({
  x, y, v, start, end = INF, color = INK, fill = '#fff', tc, ghost = false, strike, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ringOn = ring !== undefined && f >= ring;
  const k = ringOn ? Math.min(1.1, pop(f, ring as number)) : 1;
  return (
    <div style={{ position: 'absolute', left: x - TW / 2, top: y - TH / 2, width: TW, height: TH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      background: fill, border: `5px ${ghost ? 'dashed' : 'solid'} ${ghost ? RED : ringOn ? OK : color}`, borderRadius: 24, fontSize: v.length > 3 ? 52 : 64, fontWeight: 900, color: tc ?? (ghost ? RED : INK),
      transform: `scale(${Math.min(1.08, pop(f, start)) * k})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: ringOn ? `0 0 0 10px rgba(33,196,93,0.35)` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {v}
      {strike !== undefined && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 9, marginTop: -4, background: RED, borderRadius: 5, transform: 'rotate(-32deg)', opacity: ease(f, strike, 6) }} />}
    </div>
  );
};

/** An arrow from tile a to tile b (clipped at the tile borders), optionally with a label pill on it. */
const Edge: React.FC<{ a: P; b: P; start: number; color: string; label?: string; lt?: number; dash?: boolean; end?: number }> = ({ a, b, start, color, label, lt = 0.5, dash, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const ta = Math.min(dx ? (TW / 2 + 8) / Math.abs(dx) : 9, dy ? (TH / 2 + 8) / Math.abs(dy) : 9);
  const p1: P = [a[0] + dx * ta, a[1] + dy * ta], p2: P = [b[0] - dx * ta, b[1] - dy * ta];
  const e = ease(f, start, 12);
  const q: P = [p1[0] + (p2[0] - p1[0]) * e, p1[1] + (p2[1] - p1[1]) * e];
  const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1;
  const u: P = [(p2[0] - p1[0]) / L, (p2[1] - p1[1]) / L];
  const n: P = [-u[1], u[0]];
  const head = `${q[0]},${q[1]} ${q[0] - u[0] * 26 + n[0] * 13},${q[1] - u[1] * 26 + n[1] * 13} ${q[0] - u[0] * 26 - n[0] * 13},${q[1] - u[1] * 26 - n[1] * 13}`;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
        <line x1={p1[0]} y1={p1[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={dash ? '16 12' : undefined} />
        <polygon points={head} fill={color} opacity={e} />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: a[0] + dx * lt, top: a[1] + dy * lt, transform: 'translate(-50%, -50%)', background: '#fff', border: `4px solid ${color}`, color, borderRadius: 999, padding: '0 16px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start + 6, 8) * (1 - ease(f, end - 7, 7)) }}>{label}</div>
      )}
    </>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The count badge on the left: a grey "?" until `at`, then the green number, a chime and confetti. */
const Counter: React.FC<{ qAt: number; at: number; value: string; end: number }> = ({ qAt, at: t, value, end }) => (
  <>
    <Dot x={250} y={330} value="?" start={qAt} color={MET} size={220} end={t} />
    <Badge x={250} y={330} value={value} start={t} />
    <Label x={250} y={470} start={t + 8} size={52} w={300}>starting numbers</Label>
    <Confetti x={250} y={330} start={t} seed={7} />
    <Chime start={end} />
  </>
);

// ---------- the machine ----------
/** Two lanes in a box, a "?" tile going in and (when `outV`) a tile coming out. `ev` / `od` = frame windows when a lane is lit. */
const Machine: React.FC<{ cx: number; cy: number; add: number; addAt?: number; ev?: [number, number]; od?: [number, number]; inAt?: number; outV?: string; outAt?: number; ph?: number; fs?: number; start?: number }> = ({
  cx, cy, add, addAt = 0, ev, od, inAt = 0, outV, outAt = INF, ph = 78, fs = 50, start = 0,
}) => {
  const f = useCurrentFrame();
  const bh = 2 * ph + 36;
  const lit = (w?: [number, number]) => !!w && f >= w[0] && f < w[1];
  const pill = (i: number, txt: string, col: string, on: boolean) => (
    <div style={{ position: 'absolute', left: cx - 220, top: cy - bh / 2 + 12 + i * (ph + 12), width: 440, height: ph, boxSizing: 'border-box', borderRadius: ph / 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap',
      background: on ? col : '#fff', color: on ? '#fff' : col, border: `5px solid ${col}`, transform: `scale(${on ? 1.04 : 1})` }}>{txt}</div>
  );
  const arrow = (x1: number, x2: number, o: number) => (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <line x1={x1} y1={cy} x2={x2 - 14} y2={cy} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x2},${cy} ${x2 - 22},${cy - 13} ${x2 - 22},${cy + 13}`} fill={INK} />
    </svg>
  );
  return (
    <>
      <div style={{ opacity: ease(f, start, 10) }}>
        <div style={{ position: 'absolute', left: cx - 260, top: cy - bh / 2, width: 520, height: bh, boxSizing: 'border-box', background: C.card, border: '5px solid #cfd4e2', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        {pill(0, 'even → ÷ 2', GRN, lit(ev))}
        {pill(1, f >= addAt ? `odd → + ${add}` : 'odd → + ?', VIO, lit(od))}
      </div>
      {arrow(cx - 415 + TW / 2 + 8, cx - 266, ease(f, inAt, 10))}
      {outV && arrow(cx + 266, cx + 415 - TW / 2 - 8, ease(f, outAt, 10))}
      <Tile x={cx - 415} y={cy} v="?" start={inAt} />
      {outV && <Tile x={cx + 415} y={cy} v={outV} start={outAt} />}
    </>
  );
};

// ---------- the backward tree ----------
type Kind = 'x2' | 'm5';
const KIDS = {
  n8: { p: 'n4', v: '8', kind: 'x2' }, g1: { p: 'n4', v: '−1', kind: 'm5', ghost: true },
  n16: { p: 'n8', v: '16', kind: 'x2' }, n3: { p: 'n8', v: '3', kind: 'm5' },
  n32: { p: 'n16', v: '32', kind: 'x2' }, n11: { p: 'n16', v: '11', kind: 'm5' }, n6: { p: 'n3', v: '6', kind: 'x2' }, g2: { p: 'n3', v: '3−5', kind: 'm5', ghost: true },
  n64: { p: 'n32', v: '64', kind: 'x2' }, n27: { p: 'n32', v: '27', kind: 'm5' }, n22: { p: 'n11', v: '22', kind: 'x2' }, n12: { p: 'n6', v: '12', kind: 'x2' }, n1: { p: 'n6', v: '1', kind: 'm5' },
} as const;
type K = keyof typeof KIDS;
type Pos = Partial<Record<'n4' | K, P>>;
type TimeMap = Partial<Record<K, number>>;
const MAINPOS: Pos = { n4: [1700, 510], n8: [1300, 510], g1: [1300, 720], n16: [900, 370], n3: [900, 660], n32: [500, 295], n11: [500, 445], n6: [500, 600], g2: [500, 750] };
// narrow copy for the trap scenes (a fifth column, a card on the right)
const TRAPPOS: Pos = { n4: [1130, 513], n8: [880, 513], n16: [630, 340], n3: [630, 685], n32: [380, 250], n11: [380, 430], n6: [380, 610], g2: [380, 760],
  n64: [130, 190], n27: [130, 310], n22: [130, 430], n12: [130, 550], n1: [130, 670] };
const KCOL: Record<Kind, string> = { x2: GRN, m5: VIO };
const KLAB: Record<Kind, string> = { x2: '× 2', m5: '− 5' };

/** The tree: `t[k]` = frame the tile k is said (it is not drawn before), `es[k]` = the frame its edge starts (default: a little before the tile). */
const Tree: React.FC<{ pos: Pos; t: TimeMap; es?: TimeMap; strike?: TimeMap; ring?: TimeMap; label?: boolean; t4?: number; g2?: string }> = ({ pos, t, es = {}, strike = {}, ring = {}, label = false, t4 = 0, g2 }) => (
  <>
    <Tile x={(pos.n4 as P)[0]} y={(pos.n4 as P)[1]} v="4" start={t4} />
    {(Object.keys(KIDS) as K[]).map((k) => {
      const kid = KIDS[k];
      const tk = t[k];
      const q = pos[k], p = pos[kid.p];
      if (tk === undefined || !q || !p) return null;
      const ghost = 'ghost' in kid;
      return (
        <div key={k}>
          <Edge a={p} b={q} start={Math.max(0, es[k] ?? tk - 8)} color={ghost ? RED : KCOL[kid.kind]} label={label ? KLAB[kid.kind] : undefined} lt={0.55} dash={ghost} />
          <Tile x={q[0]} y={q[1]} v={k === 'g2' && g2 ? g2 : kid.v} start={tk} ghost={ghost} strike={strike[k]} ring={ring[k]} />
        </div>
      );
    })}
  </>
);

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: string) => (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{c}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A machine takes a positive whole number. {mk(m1, 'If the number is even, the machine halves it.')} {mk(m2, 'If the number is odd, the machine adds 5 to it.')} Nora puts in a number, then {mk(m3, 'puts each output back in')}. {mk(m4, 'After 3 steps the output is 4.')} How many different numbers could Nora have started with?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['1', '2', '3', '4', '5'];
/** The five choices, all neutral (no tick, no colour) until the answer is explained. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tThree = wf(scene, 0, 'three');
  const tFour = wf(scene, 0, 'four');
  return (
    <>
      <Machine cx={960} cy={560} add={5} ph={96} fs={56} inAt={6} outV="4" outAt={tFour} />
      {[0, 1, 2].map((i) => {
        const on = f >= tThree + i * 10;
        return (
          <div key={i} style={{ position: 'absolute', left: 960 + (i - 1) * 130 - 46, top: 290, width: 92, height: 92, borderRadius: '50%', boxSizing: 'border-box', border: `5px solid ${VIO}`, background: on ? VIO : '#fff', color: on ? '#fff' : VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - tThree - i * 10) / 12)) : 1})`, opacity: ease(f, 8, 8) }}>{i + 1}</div>
        );
      })}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wf(scene, 4, w));
  const tEven = wf(scene, 2, 'even'), tOdd = wf(scene, 2, 'odd');
  const tBack = wf(scene, 3, 'back in'), t3 = wf(scene, 3, 'three'), t4 = wf(scene, 3, 'four');
  const cx = 960, cy = 728, ly = 622;
  const e = ease(f, tBack, 30);
  return (
    <>
      <QCard x={40} y={170} w={1840} sz={48} m1={tEven} m2={tOdd} m3={wf(scene, 3, 'each output')} m4={wf(scene, 3, 'after')} />
      <ChoiceRow x={40} y={500} size={48} pulses={pulses} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tBack, 6) }} width={1920} height={1080}>
        <path d={`M ${cx + 264} ${cy} H ${cx + 285} V ${ly} H ${cx - 415} V ${cy - TH / 2 - 26}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - e} />
        <polygon points={`${cx - 415},${cy - TH / 2 - 8} ${cx - 415 - 14},${cy - TH / 2 - 34} ${cx - 415 + 14},${cy - TH / 2 - 34}`} fill={VIO} opacity={e > 0.97 ? 1 : 0} />
      </svg>
      <Machine cx={cx} cy={cy} add={5} ph={78} fs={50} ev={[tEven, tOdd]} od={[tOdd, tBack]} outV="4" outAt={t4} />
      <Label x={cx} y={ly - 67} start={t3} size={52} color={VIO}>3 steps</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = sq(scene, 0, 'seven twelve six three');
  const tAdd = wf(scene, 0, 'add'), tH1 = wf(scene, 0, 'halve'), tH2 = wf(scene, 0, 'halve again');
  const X = [360, 720, 1080, 1440], Y = 700;
  const pts = X.map((x): P => [x, Y]);
  const tNot = wf(scene, 1, 'not four');
  const tFour2 = wf(scene, 1, 'four', 0, 0, 1);
  return (
    <>
      <QCard x={40} y={170} w={1840} sz={48} />
      <ChoiceRow x={40} y={500} size={48} />
      <Tile x={X[0]} y={Y} v="7" start={w[0]} />
      <Edge a={pts[0]} b={pts[1]} start={tAdd} color={VIO} label="+ 5" />
      <Tile x={X[1]} y={Y} v="12" start={w[1]} />
      <Edge a={pts[1]} b={pts[2]} start={tH1} color={GRN} label="÷ 2" />
      <Tile x={X[2]} y={Y} v="6" start={w[2]} />
      <Edge a={pts[2]} b={pts[3]} start={tH2} color={GRN} label="÷ 2" />
      <Tile x={X[3]} y={Y} v="3" start={w[3]} />
      <Label x={X[3]} y={Y + 62} start={tNot} size={56} color={RED}>not 4</Label>
      <Label x={600} y={Y + 62} start={tFour2 - 90} end={INF} size={56} color={INK}>Goal: ? → ? → ? → 4</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={150} w={1340} sz={48} />
    <ChoiceRow x={40} y={605} size={48} />
    <div style={{ position: 'absolute', left: 60, top: 716, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900 }}>
      <span>? →</span>
      {[['even → ÷ 2', GRN], ['odd → + 5', VIO]].map(([t, c]) => <span key={t} style={{ color: c, background: '#fff', border: `5px solid ${c}`, borderRadius: 999, padding: '2px 32px' }}>{t}</span>)}
      <span>→ 4 after 3 steps</span>
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: undo one step ----------
const Undo: SceneComponent = ({ scene }) => {
  const a: P = [1700, 510], b1: P = [1300, 380], b2: P = [1300, 640];
  return (
    <>
      <Tile x={a[0]} y={a[1]} v="4" start={wf(scene, 0, 'end')} />
      <Tile x={b1[0]} y={b1[1]} v="?" start={wf(scene, 1, 'before')} color={GRN} />
      <Edge a={a} b={b1} start={wf(scene, 1, 'double')} color={GRN} label="× 2" />
      <Label x={800} y={345} start={wf(scene, 2, 'always works')} size={56} color={GRN}>always works</Label>
      <Tile x={b2[0]} y={b2[1]} v="?" start={wf(scene, 3, 'before')} color={VIO} />
      <Edge a={a} b={b2} start={wf(scene, 3, 'five less')} color={VIO} label="− 5" />
      <Label x={800} y={575} start={wf(scene, 3, 'odd and positive')} size={56} color={VIO} w={620}>only if odd and positive</Label>
    </>
  );
};

// ---------- solution 1: the tree grows ----------
const Heads: React.FC<{ t: [number, number, number]; end?: number }> = ({ t, end }) => (
  <>
    {['1 back', '2 back', '3 back'].map((s, i) => <Label key={s} x={[1300, 900, 500][i]} y={165} start={t[i]} end={end} size={48} color={MET}>{s}</Label>)}
  </>
);
const Rows: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const t: TimeMap = {
    n8: wf(scene, 0, 'eight'), g1: wf(scene, 0, 'negative one'),
    n16: wf(scene, 1, 'sixteen'), n3: wf(scene, 1, 'five three', 1),
    n32: wf(scene, 2, 'thirty'), n11: wf(scene, 2, 'eleven'),
    n6: wf(scene, 3, 'from six', 1), g2: wf(scene, 3, 'minus five'),
  };
  const es: TimeMap = {
    n8: wf(scene, 0, 'double'), g1: wf(scene, 0, 'five less'),
    n16: wf(scene, 1, 'came from'), n3: wf(scene, 1, 'minus five'),
    n32: wf(scene, 2, 'came from'), n11: wf(scene, 2, 'minus five'),
    n6: wf(scene, 3, 'came from'), g2: wf(scene, 3, 'minus five'),
  };
  const strike: TimeMap = { g1: wf(scene, 0, 'not positive'), g2: wf(scene, 3, 'below zero') };
  return (
    <>
      <Heads t={[L[0], L[1], L[2]]} />
      <Tree pos={MAINPOS} t={t} es={es} strike={strike} label />
    </>
  );
};

// ---------- solution 1: count the starts ----------
const Count: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const t: TimeMap = { n8: 0, g1: 0, n16: 0, n3: 0, n32: 0, n11: 0, n6: 0, g2: 0 };
  const strike: TimeMap = { g1: 0, g2: 0 };
  const ring: TimeMap = { n32: wf(scene, 0, 'thirty'), n11: wf(scene, 0, 'eleven'), n6: wf(scene, 0, 'six') };
  const tThree = wf(scene, 1, 'three');
  const r1 = sq(scene, 2, 'thirty sixteen eight four'), r2 = sq(scene, 2, 'eleven sixteen eight four'), r3 = sq(scene, 2, 'six three eight four');
  const X = [620, 900, 1180, 1460], Ys = [280, 480, 680];
  const rows: [number[], string[], Kind[], number[]][] = [
    [r1, ['32', '16', '8', '4'], ['x2', 'x2', 'x2'], [0, 1, 2]], [r2, ['11', '16', '8', '4'], ['m5', 'x2', 'x2'], [0, 1, 2]], [r3, ['6', '3', '8', '4'], ['x2', 'm5', 'x2'], [0, 1, 2]],
  ];
  return (
    <>
      <Win from={0} to={L[2]}>
        <Heads t={[0, 0, 0]} />
        <Tree pos={MAINPOS} t={t} strike={strike} ring={ring} />
      </Win>
      <Counter qAt={wf(scene, 0, 'count')} at={tThree} value="3" end={lineEnd(scene, 1)} />
      {rows.map(([fr, vs, ks], r) => (
        <div key={r}>
          {vs.map((v, i) => (
            <div key={i}>
              {i > 0 && <Edge a={[X[i - 1], Ys[r]]} b={[X[i], Ys[r]]} start={fr[i] - 6} color={KCOL[ks[i - 1]]} />}
              <Tile x={X[i]} y={Ys[r]} v={v} start={fr[i]} />
            </div>
          ))}
        </div>
      ))}
    </>
  );
};

// ---------- solution 2: sort the moves ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tH = wf(scene, 0, 'halve'), tA = wf(scene, 0, 'add');
  const sx = [700, 960, 1220], sy = 660;
  const tAdd3 = wf(scene, 2, 'add'), tNo = wf(scene, 2, 'no'), tNeg = wf(scene, 2, 'negative one'), tH3 = wf(scene, 2, 'so');
  const o = sq(scene, 3, 'halve halve add halve halve add add add', 'two moves can be');
  const RX = [260, 450, 640], RY = [280, 430, 580, 730];
  const rows: [string[], number, number][] = [[['H', 'H', 'H'], o[0], o[1]], [['A', 'H', 'H'], o[2], o[3]], [['H', 'A', 'H'], o[4], o[5]], [['A', 'A', 'H'], o[6], o[7]]];
  const st = sq(scene, 4, 'thirty eleven six');
  const startV = ['32', '11', '6'];
  const mv = (c: string, x: number, y: number, s: number, extra: Partial<React.ComponentProps<typeof Tile>> = {}) => (
    <Tile key={`${x}-${y}`} x={x} y={y} v={c} start={s} color={c === 'H' ? GRN : VIO} {...extra} />
  );
  return (
    <>
      <Win from={0} to={o[0]}>
        <Chip x={620} y={170} center start={tH} color={GRN} size={56}>H = halve</Chip>
        <Chip x={1300} y={170} center start={tA} color={VIO} size={56}>A = add 5</Chip>
        <Label x={725} y={300} start={wf(scene, 1, 'odd')} size={64} center={false}>odd</Label>
        <Label x={862} y={300} start={wf(scene, 1, 'plus')} size={64} center={false}>+ 5</Label>
        <Label x={976} y={300} start={wf(scene, 1, 'even')} size={64} center={false}>= even</Label>
        <Chip x={960} y={440} center start={wf(scene, 1, 'must')} color={INK} soft size={56}>A → H</Chip>
        {sx.slice(0, 2).map((x, i) => <Tile key={i} x={x} y={sy} v="?" start={L[2]} color={MET} />)}
        <Tile x={sx[2]} y={sy} v="A" start={tAdd3} end={tH3} color={VIO} strike={tNo} />
        {mv('H', sx[2], sy, tH3, { fill: GRN, tc: '#fff' })}
        <Label x={sx[2]} y={sy + 70} start={tNeg} end={tH3} size={56} color={RED}>−1 + 5 = 4</Label>
      </Win>
      <Label x={RX[1]} y={150} start={o[0]} size={52} color={MET}>order of moves</Label>
      {rows.map(([cs, a, b], r) => (
        <div key={r}>
          {mv(cs[0], RX[0], RY[r], a)}
          {mv(cs[1], RX[1], RY[r], b)}
          <Tile x={RX[2]} y={RY[r]} v="H" start={a} color={MET} tc={MET} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: RX[0] - TW / 2, top: RY[3] - 5, width: RX[2] - RX[0] + TW, height: 10, background: RED, borderRadius: 5, transform: 'rotate(-3deg)', opacity: ease(useCurrentFrame(), o[7], 6) }} />
      {st.map((s, i) => (
        <Chip key={i} x={1010} y={RY[i] - 50} center start={s} color={INK} soft size={56}>start {startV[i]}</Chip>
      ))}
      <Label x={1550} y={330} start={L[5]} size={52} w={540}>Rules block some moves, so only a few orders are left.</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; chip: string; note: string }> = ({ from, to = INF, chip, note }) => (
  <>
    <Card x={1290} y={190} w={560} h={330} start={from} end={to} />
    <Label x={1570} y={225} start={from + 4} end={to} size={64} color={INK}>
      <span style={{ position: 'relative', whiteSpace: 'pre' }}>{chip}<span style={{ position: 'absolute', left: -14, right: -14, top: '46%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-24deg)' }} /></span>
    </Label>
    <Label x={1570} y={350} start={from + 12} end={to} size={52} color={RED} w={480}>{note}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const col4 = sq(scene, 5, 'sixty twenty twenty twelve one');
  const t: TimeMap = {
    n8: wf(scene, 0, 'eight'), n16: wf(scene, 1, 'sixteen'), n3: wf(scene, 1, 'and three', 1),
    n32: L[3], n11: L[3] + 6, n6: wf(scene, 3, 'just one'),
    g2: wf(scene, 3, 'negative two'),
    n64: col4[0], n27: col4[1], n22: col4[2], n12: col4[3], n1: col4[4],
  };
  const es: TimeMap = { n8: L[0] + 40, n16: wf(scene, 1, 'sixteen', 0, -10), n3: wf(scene, 1, 'and three', 0, -4), n32: L[3], n11: L[3] + 6, n6: wf(scene, 3, 'just one', 0, -10), g2: wf(scene, 3, 'minus five') };
  const strike: TimeMap = { g2: wf(scene, 3, 'positive') };
  const q3 = wf(scene, 2, 'both');
  const q5 = wf(scene, 4, 'too far');
  return (
    <>
      <Tree pos={TRAPPOS} t={t} es={es} strike={strike} g2="−2" />
      {/* L3: four empty tries; L5: five empty tries (dashed) until the numbers are said */}
      {(['n32', 'n11', 'n6', 'g2'] as K[]).map((k) => (
        <div key={k}>
          <Edge a={TRAPPOS[KIDS[k].p] as P} b={TRAPPOS[k] as P} start={q3} end={es[k]} color={RED} dash />
          <Tile x={(TRAPPOS[k] as P)[0]} y={(TRAPPOS[k] as P)[1]} v="?" start={q3} end={t[k]} ghost />
        </div>
      ))}
      {(['n64', 'n27', 'n22', 'n12', 'n1'] as K[]).map((k, i) => <Tile key={k} x={(TRAPPOS[k] as P)[0]} y={(TRAPPOS[k] as P)[1]} v="?" start={q5} end={col4[i]} ghost />)}
      <TrapCard from={L[0]} to={L[1]} chip="A  1" note="stopped 1 step back" />
      <TrapCard from={L[1]} to={L[2]} chip="B  2" note="stopped 2 steps back" />
      <TrapCard from={L[2]} to={L[4]} chip="D  4" note="16 and 3 both have 2 ways back" />
      <TrapCard from={L[4]} chip="E  5" note="went 4 steps back" />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; t0: number; t1: number; t2: number }> = ({ x, y, w, t0, t1, t2 }) => (
  <>
    <Card x={x} y={y} w={w} h={290} start={t0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 22} center={false} start={t0} size={54} weight={700}>Sam puts in a positive whole number.</Label>
    <Label x={x + 40} y={y + 108} center={false} start={t1} size={54} weight={900}>After 3 steps, the output is 10.</Label>
    <Label x={x + 40} y={y + 194} center={false} start={t2} size={54} weight={700}>How many different starts?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={270} w={1680} t0={at(scene, 1)} t1={wf(scene, 1, 'ten')} t2={wf(scene, 1, 'how')} />
    <Machine cx={960} cy={700} add={7} addAt={wf(scene, 0, 'seven')} od={[wf(scene, 0, 'seven'), at(scene, 1)]} ev={[wf(scene, 0, 'halves'), wf(scene, 0, 'but')]} outV="10" outAt={wf(scene, 1, 'ten')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={270} w={1300} t0={0} t1={0} t2={0} />
    <Machine cx={700} cy={700} add={7} addAt={0} outV="10" outAt={0} />
    <Countdown scene={scene} seconds={5} x={1680} y={640} tick={TICK} />
  </>
);

const VKIDS = {
  n20: { p: 'n10', v: '20', kind: 'x2' }, n3: { p: 'n10', v: '3', kind: 'm5' },
  n40: { p: 'n20', v: '40', kind: 'x2' }, n13: { p: 'n20', v: '13', kind: 'm5' }, n6: { p: 'n3', v: '6', kind: 'x2' },
  n80: { p: 'n40', v: '80', kind: 'x2' }, n33: { p: 'n40', v: '33', kind: 'm5' }, n26: { p: 'n13', v: '26', kind: 'x2' }, g13: { p: 'n13', v: '13−7', kind: 'm5', ghost: true }, n12: { p: 'n6', v: '12', kind: 'x2' },
} as const;
type VK = keyof typeof VKIDS;
const VPOS: Record<string, P> = { n10: [1680, 588], n20: [1330, 425], n3: [1330, 750], n40: [980, 295], n13: [980, 555], n6: [980, 750], n80: [630, 230], n33: [630, 360], n26: [630, 490], g13: [630, 620], n12: [630, 750] };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const t: Record<VK, number> = {
    n20: wf(scene, 0, 'twenty'), n3: wf(scene, 0, 'seven three', 1),
    n40: wf(scene, 1, 'forty'), n13: wf(scene, 1, 'or thirteen', 1), n6: wf(scene, 1, 'from six', 1),
    n80: wf(scene, 2, 'eighty'), n33: wf(scene, 2, 'thirty'),
    n26: wf(scene, 3, 'twenty'), g13: wf(scene, 3, 'thirteen minus', 0, 0),
    n12: wf(scene, 4, 'twelve'),
  };
  const es: Record<VK, number> = {
    n20: wf(scene, 0, 'step back'), n3: wf(scene, 0, 'minus seven'),
    n40: wf(scene, 1, 'came from'), n13: wf(scene, 1, 'or thirteen'), n6: wf(scene, 1, 'came only', 0, 0),
    n80: wf(scene, 2, 'came from'), n33: wf(scene, 2, 'or thirty'),
    n26: wf(scene, 3, 'came only'), g13: wf(scene, 3, 'thirteen minus'),
    n12: wf(scene, 4, 'came only'),
  };
  const tEven = wf(scene, 3, 'even'), tSix = wf(scene, 3, 'is six', 1);
  return (
    <>
      <Tile x={VPOS.n10[0]} y={VPOS.n10[1]} v="10" start={0} />
      {(Object.keys(VKIDS) as VK[]).map((k) => {
        const kid = VKIDS[k];
        const ghost = 'ghost' in kid;
        const p = VPOS[kid.p], q = VPOS[k];
        return (
          <div key={k}>
            <Edge a={p} b={q} start={Math.max(0, es[k])} color={ghost ? RED : KCOL[kid.kind]} label={q[0] >= 980 ? (kid.kind === 'x2' ? '× 2' : '− 7') : undefined} dash={ghost} />
            <Tile x={q[0]} y={q[1]} v={kid.v} start={t[k]} ghost={ghost} strike={ghost ? tEven : undefined} ring={q[0] < 980 && !ghost ? L[5] : undefined} />
          </div>
        );
      })}
      <Label x={60} y={650} start={tSix} center={false} size={52} color={RED} w={470}>13 − 7 = 6,<br />but 6 is even</Label>
      <Counter qAt={INF} at={L[5]} value="4" end={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const t0 = wf(scene, 0, 'backward');
  const t: TimeMap = {};
  (Object.keys(KIDS) as K[]).filter((k) => !['n64', 'n27', 'n22', 'n12', 'n1'].includes(k)).forEach((k) => { t[k] = t0 + 12 + 14 * ((1300 - (MAINPOS[k] as P)[0]) / 400); });
  const strike: TimeMap = { g1: t.g1 as number, g2: t.g2 as number };
  const tick = (c: number, y: number, col: string) => (
    <Dot x={y} y={182} value="✓" start={c} color={col} size={80} />
  );
  const rule = (txt: string, x: number, col: string) => (
    <Label x={x} y={150} center={false} start={L1} size={52} color={col}>{txt}</Label>
  );
  return (
    <>
      <Tree pos={MAINPOS} t={t} strike={strike} t4={t0} label />
      {rule('even → ÷ 2', 60, GRN)}
      {rule('odd → + 5', 620, VIO)}
      {tick(wf(scene, 1, 'would'), 440, GRN)}
      {tick(wf(scene, 1, 'would', 0, 24), 980, VIO)}
      <SignOff start={wf(scene, 2, 'keep') - 12} text="Keep tinkering!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-undo': Undo,
  'sol1-rows': Rows,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the machine with "?" going in and 4 coming out. No tree, no count, no answer.
const TT: React.FC<{ v: string }> = ({ v }) => (
  <div style={{ width: 104, height: 90, boxSizing: 'border-box', border: `6px solid ${INK}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: INK }}>{v}</div>
);
const TA: React.FC = () => <div style={{ fontSize: 48, fontWeight: 900, color: INK }}>→</div>;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['It Came', <span key="o" style={{ color: RED }}>Out 4</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <TT v="?" />
      <TA />
      <div style={{ width: 220, boxSizing: 'border-box', border: '6px solid #cfd4e2', borderRadius: 30, background: '#fff', padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ border: `6px solid ${GRN}`, color: GRN, borderRadius: 999, textAlign: 'center', fontSize: 56, fontWeight: 900, padding: '4px 0', whiteSpace: 'nowrap' }}>÷ 2</div>
        <div style={{ border: `6px solid ${VIO}`, color: VIO, borderRadius: 999, textAlign: 'center', fontSize: 56, fontWeight: 900, padding: '4px 0', whiteSpace: 'nowrap' }}>+ 5</div>
      </div>
      <TA />
      <TT v="4" />
    </div>
  </ThumbFrame>
);

export type { Scene };
