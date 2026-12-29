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

export const SLUG = '2026-12-24-one-digit-repeats-forever';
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
const TEAL = '#12a8bd';
const MET = '#8d9ab3';
const VT = 'rgba(123, 97, 255, 0.16)';

// ---------- word timing (words.json: frame of each spoken word, relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WSC = new Map<string, [string, number][]>();
/** Tokens of line i; hyphenated words ("twenty-six") are split into two tokens at the same frame. */
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  let r = WSC.get(key);
  if (!r) {
    r = [];
    for (const [w, f] of (WORDS as unknown as Words)[key]) for (const p of w.split('-')) r.push([p, f]);
    WSC.set(key, r);
  }
  return r;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word within the phrase, `nth` = which occurrence). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- building blocks ----------
/** A fade/pop-in piece (inline); keeps its space before `at`, so rows never jump. */
const Fx: React.FC<{ at: number; end?: number; pp?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ at: a, end = INF, pp = false, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (1 - ease(f, end - 7, 7));
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', opacity: o, transform: pp ? `scale(${0.5 + 0.5 * Math.min(1.1, pop(f, a))})` : `translateY(${(1 - ease(f, a, 10)) * 12}px)`, ...style }}>{children}</span>
  );
};
/** An absolutely placed row of Fx pieces (left edge at x, or right edge at xr, or centred at x). */
const Rw: React.FC<{ x?: number; xr?: number; y: number; center?: boolean; gap?: number; children: React.ReactNode }> = ({ x, xr, y, center = false, gap = 14, children }) => (
  <div style={{ position: 'absolute', top: y, ...(xr !== undefined ? { right: 1920 - xr } : { left: x }), transform: center ? 'translateX(-50%)' : undefined, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>{children}</div>
);
const Tx: React.FC<{ sz?: number; c?: string; w?: number; children: React.ReactNode }> = ({ sz = 56, c = C.ink, w = 800, children }) => (
  <span style={{ fontSize: sz, fontWeight: w, color: c, lineHeight: 1.2 }}>{children}</span>
);
const Tk: React.FC<{ tex: string; sz?: number; c?: string }> = ({ tex, sz = 60, c = C.ink }) => <Tex tex={tex} size={sz} color={c} />;
/** A last-digit tile. */
const DT: React.FC<{ d: string; c: string; sz?: number; glow?: boolean; blank?: boolean }> = ({ d, c, sz = 64, glow = false, blank = false }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', width: sz * 1.15, height: sz * 1.3, borderRadius: sz * 0.22, background: blank ? '#fff' : c, border: blank ? `6px dashed ${c}` : 'none', color: '#fff', fontSize: sz, fontWeight: 900, boxShadow: glow ? `0 0 28px 6px ${c}` : '0 3px 10px rgba(30,40,80,0.18)' }}>{d}</span>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
/** A pill whose pieces are Fx children; `hot` fills it with its colour. */
const Pl: React.FC<{ x: number; y: number; color: string; start: number; hot?: number; end?: number; children: React.ReactNode }> = ({ x, y, color, start, hot = INF, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = ease(f, hot, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: h > 0.5 ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 900, color: h > 0.5 ? '#fff' : color, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hot) / 20)))})`, transformOrigin: '0 50%' }}>{children}</div>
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
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; c?: string }> = ({ x, y, w, start, end = INF, c = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: c, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dash?: boolean }> = ({ x, y, w, h, color, start, end = INF, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 16, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};
const Big: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 200 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- tiles and trays ----------
const TW = 76, TH = 72;
const TileBox: React.FC<{ x: number; y: number; label: React.ReactNode; bg?: string; fg?: string; bd?: string; op?: number; sc?: number; dash?: boolean }> = ({ x, y, label, bg = '#fff', fg = C.ink, bd = '#d5d9e4', op = 1, sc = 1, dash = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 14, background: bg, border: `4px ${dash ? 'dashed' : 'solid'} ${bd}`, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: op, transform: `scale(${sc})`, boxShadow: dash ? 'none' : '0 3px 10px rgba(30,40,80,0.12)' }}>{label}</div>
);
type Tr = 'stop' | 'one' | 'long';
const TRS: Tr[] = ['stop', 'one', 'long'];
const ORD: Record<Tr, number[]> = { stop: [2, 4, 5, 8, 10, 16, 20], one: [3, 9, 6, 12, 15, 18], long: [7, 11, 13, 14, 17, 19] };
const TX0: Record<Tr, number> = { stop: 60, one: 670, long: 1280 };
const TCOL: Record<Tr, string> = { stop: MET, one: GRN, long: VIO };
const TNAME: Record<Tr, string> = { stop: 'stops', one: 'one digit repeats', long: 'longer block' };
const TRY = 575;
const rowXY = (n: number): [number, number] => [60 + (n - 2) * 95, 135];
const slotXY = (tr: Tr, k: number): [number, number] => [TX0[tr] + 15 + k * 79, TRY + 82];
const trOf = (n: number): Tr => (ORD.stop.includes(n) ? 'stop' : ORD.one.includes(n) ? 'one' : 'long');

/** The number tiles 2…20 in a row; they fly into the three trays. app(n) = frame a tile shows, lit[n] = [frame, colour], mv[n] = frame it leaves for its tray (<= -900: already there). */
const Board: React.FC<{ app?: (n: number) => number; lit?: Record<number, [number, string]>; mv?: Record<number, number>; trays?: Partial<Record<Tr, number>> }> = ({ app = () => -999, lit = {}, mv = {}, trays = {} }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (const tr of TRS) {
    const s = trays[tr];
    if (s === undefined) continue;
    out.push(
      <div key={tr} style={{ position: 'absolute', left: TX0[tr], top: TRY, width: 580, height: 178, boxSizing: 'border-box', borderRadius: 22, border: `4px solid ${TCOL[tr]}`, background: '#fff', opacity: ease(f, s, 10) }}>
        <div style={{ position: 'absolute', left: 20, top: 6, fontSize: 50, fontWeight: 900, color: TCOL[tr], whiteSpace: 'nowrap' }}>{TNAME[tr]}</div>
      </div>,
    );
  }
  for (let n = 2; n <= 20; n++) {
    const a = app(n);
    if (f < a) continue;
    const tr = trOf(n);
    const m = mv[n];
    const p = m === undefined ? 0 : m <= -900 ? 1 : ease(f, m, 14);
    const [x0, y0] = rowXY(n);
    const [x1, y1] = slotXY(tr, ORD[tr].indexOf(n));
    const l = lit[n];
    const lp = l && f >= l[0] ? Math.sin(Math.PI * Math.min(1, (f - l[0]) / 22)) : 0;
    const col = p > 0.5 ? TCOL[tr] : l && f >= l[0] ? l[1] : undefined;
    const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - 60 * Math.sin(Math.PI * p);
    out.push(<TileBox key={n} x={x} y={y} label={n} bg={col ?? '#fff'} fg={col ? '#fff' : C.ink} bd={col ?? '#d5d9e4'} op={ease(f, a, 6)} sc={1 + 0.2 * lp} />);
    if (tr === 'stop' && p >= 1) out.push(<div key={`x${n}`} style={{ position: 'absolute', left: x + 5, top: y + TH / 2 - 2, width: TW - 10, height: 4, borderRadius: 2, background: RED, transform: 'rotate(-25deg)' }} />);
  }
  return <>{out}</>;
};

/** Decimal digits: the repeating ones coloured. */
const rep = (pre: string, r: string, c = GRN) => T`${pre}\textcolor{${c}}{${r}\ldots}`;
const Dec: React.FC<{ x: number; y: number; lhs: string; rhs: string; a: number; b: number }> = ({ x, y, lhs, rhs, a, b }) => (
  <Rw x={x} y={y} gap={16}>
    <Fx at={a}><Tk tex={lhs} sz={64} /></Fx>
    <Fx at={b}><Tk tex={rhs} sz={64} /></Fx>
  </Rw>
);
/** A big digit tile. */
const Dg: React.FC<{ x: number; y: number; d: string; c: string; at: number }> = ({ x, y, d, c, at: a }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 116, borderRadius: 22, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: ease(f, a, 6), transform: `scale(${pop(f, a)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.15)' }}>{d}</div>;
};

// ---------- question card and the choice row ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; vt?: boolean }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, vt = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many whole numbers <Tex tex="n" size={sz} /> {mk(m2, vt ? 'from 21 to 50' : 'from 2 to 20')} does <Tex tex="1/n" size={sz} /> repeat forever with a repeating part of {mk(m1, 'just one digit')}
      {vt ? '?' : <>, like {mk(m3, <Tex tex={T`1/6 = 0.1\overline{6}`} size={sz} />)}?</>}
    </div>
  );
};
const CH_ = ['2', '3', '5', '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH_.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stuck = wf(scene, 0, 'stuck');
  const one = wf(scene, 0, 'one');
  const T0 = 6;
  return (
    <>
      <Rw x={100} y={170}><Fx at={wf(scene, 0, 'decimals')}><Tx sz={68}>a decimal that never stops</Tx></Fx></Rw>
      <div style={{ position: 'absolute', left: 60, top: 330, width: 1740, height: 230, borderRadius: 40, background: '#f1f2f8', opacity: ease(f, 0, 8) }} />
      <Rw x={110} y={375}><Fx at={0}><Tx sz={120} w={900}>0.</Tx></Fx></Rw>
      {Array.from({ length: 11 }, (_, i) => {
        const a = T0 + i * 8;
        const g = i >= 4 ? ease(f, stuck, 8) : 0;
        const sc = i >= 4 ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - one - (i - 4) * 4) / 20))) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 290 + i * 125, top: 385, width: 110, height: 130, borderRadius: 24, boxSizing: 'border-box', background: g > 0.5 ? VIO : '#e1e4ee', color: g > 0.5 ? '#fff' : MET, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, a, 6), transform: `scale(${pop(f, a) * sc})` }}>?</div>
        );
      })}
      <Rw x={1675} y={400}><Fx at={0}><Tx sz={100} w={900} c={MET}>…</Tx></Fx></Rw>
      <Rw x={960} y={650} center><Fx at={wf(scene, 0, 'one digit', 1)}><Tx sz={64} c={VIO} w={900}>stuck on one digit, again and again</Tx></Fx></Rw>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'two'), wf(scene, 3, 'three'), wf(scene, 3, 'five'), wf(scene, 3, 'six'), wf(scene, 3, 'seven')];
  return (
    <>
      <QCard y={130} w={1800} sz={52} m1={wf(scene, 2, 'just')} m2={wf(scene, 1, 'from')} m3={wf(scene, 2, 'like')} />
      <ChoiceRow x={520} y={340} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const pt = wf(scene, 0, 'point');
  const six = wf(scene, 0, 'six');
  const X0 = 520, Y0 = 500, SP = 112;
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={385} size={48} />
      <Rw x={100} y={Y0 + 2}><Fx at={wf(scene, 0, 'six')}><Tk tex={T`1/6 =`} sz={80} /></Fx></Rw>
      <Rw x={400} y={Y0 + 4}><Fx at={wf(scene, 0, 'zero')}><Tx sz={90} w={900}>0.</Tx></Fx></Rw>
      <Dg x={X0} y={Y0} d="1" c={MET} at={pt + 8} />
      <Dg x={X0 + SP} y={Y0} d="6" c={GRN} at={six + 14} />
      <Dg x={X0 + 2 * SP} y={Y0} d="6" c={GRN} at={six + 24} />
      <Dg x={X0 + 3 * SP} y={Y0} d="6" c={GRN} at={six + 34} />
      <Rw x={X0 + 4 * SP + 10} y={Y0 + 4}><Fx at={wf(scene, 0, 'and')}><Tx sz={90} w={900} c={GRN}>…</Tx></Fx></Rw>
      <Label x={X0 + 50} y={640} center start={wf(scene, 0, 'once')} size={52} color={MET}>once</Label>
      <Label x={X0 + 2 * SP + 50} y={640} center start={wf(scene, 0, 'repeats')} size={52} color={GRN}>repeats</Label>
      <Chip x={100} y={735} start={wf(scene, 1, 'start')} color={AMB} size={50}>may start later</Chip>
      <Chip x={680} y={735} start={wf(scene, 1, 'single')} color={GRN} size={50}>one digit, over and over</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1240} sz={52} />
    <ChoiceRow x={60} y={520} size={52} />
    <Rw x={100} y={650}><Fx at={-999}><Tk tex={rep('1/6 = 0.1', '666')} sz={72} /></Fx></Rw>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sort and divide ----------
const Stop: SceneComponent = ({ scene }) => {
  const names = [2, 4, 5, 8, 10, 16, 20];
  const words = ['two', 'four', 'five', 'eight', 'ten', 'sixteen', 'twenty'];
  const two = wf(scene, 0, 'two');
  const cross = wf(scene, 2, 'cross');
  const lit: Record<number, [number, string]> = {};
  const mv: Record<number, number> = {};
  names.forEach((n, k) => {
    lit[n] = [wf(scene, 2, words[k]), AMB];
    mv[n] = cross + k * 5;
  });
  return (
    <>
      <Dec x={100} y={225} lhs="1/4 =" rhs="0.25" a={wf(scene, 0, 'four')} b={wf(scene, 0, 'four') + 15} />
      <Rw x={100} y={320} gap={14}>
        <Fx at={wf(scene, 1, 'stops')}><Tx sz={60} c={MET}>stops when</Tx></Fx>
        <Fx at={wf(scene, 1, 'only')}><Tx sz={60}>only</Tx></Fx>
        <Fx at={wf(scene, 1, 'twos')}><Tx sz={60} c={AMB} w={900}>2s</Tx></Fx>
        <Fx at={wf(scene, 1, 'and')}><Tx sz={60}>and</Tx></Fx>
        <Fx at={wf(scene, 1, 'fives')}><Tx sz={60} c={AMB} w={900}>5s</Tx></Fx>
      </Rw>
      <Rw x={1000} y={225}><Fx at={wf(scene, 1, 'ten')}><Tk tex={T`10 = 2 \times 5`} sz={64} /></Fx></Rw>
      <Board app={(n) => two + Math.round((n - 2) * 1.4)} lit={lit} mv={mv} trays={{ stop: at(scene, 2) }} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const mult = [3, 6, 9, 12, 15, 18];
  const lit: Record<number, [number, string]> = {};
  const m0 = wf(scene, 0, 'multiples');
  mult.forEach((n, k) => { lit[n] = [m0 + k * 6, AMB]; });
  const mv: Record<number, number> = {};
  for (const n of ORD.stop) mv[n] = -999;
  const b0 = wf(scene, 0, 'both');
  mv[3] = b0; mv[9] = b0 + 6;
  mv[6] = wf(scene, 1, 'example');
  mv[12] = wf(scene, 1, 'repeats');
  const b2 = wf(scene, 2, 'both');
  mv[15] = b2; mv[18] = b2 + 6;
  const c1 = 100, c2 = 1000;
  return (
    <>
      <Dec x={c1} y={220} lhs="1/3 =" rhs={rep('0.', '333')} a={wf(scene, 0, 'one')} b={wf(scene, 0, 'threes')} />
      <Dec x={c2} y={220} lhs="1/9 =" rhs={rep('0.', '111')} a={wf(scene, 0, 'one', 0, 0, 1)} b={wf(scene, 0, 'ones')} />
      <Dec x={c1} y={310} lhs="1/6 =" rhs={rep('0.1', '666')} a={wf(scene, 1, 'one')} b={wf(scene, 1, 'too')} />
      <Dec x={c2} y={310} lhs="1/12 =" rhs={rep('0.08', '333')} a={wf(scene, 1, 'one', 0, 0, 1)} b={wf(scene, 1, 'is zero', 1)} />
      <Dec x={c1} y={400} lhs="1/15 =" rhs={rep('0.0', '666')} a={wf(scene, 2, 'one')} b={wf(scene, 2, 'is zero', 1)} />
      <Dec x={c2} y={400} lhs="1/18 =" rhs={rep('0.0', '555')} a={wf(scene, 2, 'one', 0, 0, 1)} b={wf(scene, 2, 'is zero', 1, 0, 1)} />
      <Board lit={lit} mv={mv} trays={{ stop: -999, one: 0 }} />
    </>
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const six = [7, 11, 13, 14, 17, 19];
  const ws = ['seven', 'eleven', 'thirteen', 'fourteen', 'seventeen', 'nineteen'];
  const lit: Record<number, [number, string]> = {};
  six.forEach((n, k) => { lit[n] = [wf(scene, 0, ws[k]), AMB]; });
  const mv: Record<number, number> = {};
  for (const n of [...ORD.stop, ...ORD.one]) mv[n] = -999;
  const h = wf(scene, 2, 'have');
  six.forEach((n, k) => { mv[n] = h + k * 6; });
  const dg = sq(scene, 1, 'one four two eight five seven', 'block');
  const bl = wf(scene, 2, 'blocks');
  const L4 = at(scene, 4), L3 = at(scene, 3);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Dec x={100} y={220} lhs="1/11 =" rhs={rep('0.', '0909', VIO)} a={wf(scene, 1, 'one')} b={wf(scene, 1, 'zero')} />
      <Dec x={900} y={220} lhs="1/7 =" rhs={rep('0.', '142857142857', VIO)} a={wf(scene, 1, 'one', 0, 0, 1)} b={dg[0]} />
      <Rw x={100} y={300}><Fx at={wf(scene, 1, 'nine')}><Tx sz={54} c={VIO}>block 09 (2 digits)</Tx></Fx></Rw>
      <Rw x={900} y={300}><Fx at={dg[5]}><Tx sz={54} c={VIO}>block 142857 (6 digits)</Tx></Fx></Rw>
      <Rw x={100} y={380} gap={36}>
        <Fx at={wf(scene, 2, 'long')}><Tx sz={54} c={MET}>digits per block:</Tx></Fx>
        <Fx at={bl}><Tx sz={56} c={VIO} w={900}>1/13: 6</Tx></Fx>
        <Fx at={bl + 10}><Tx sz={56} c={VIO} w={900}>1/14: 6</Tx></Fx>
        <Fx at={bl + 20}><Tx sz={56} c={VIO} w={900}>1/17: 16</Tx></Fx>
        <Fx at={bl + 30}><Tx sz={56} c={VIO} w={900}>1/19: 18</Tx></Fx>
        <Fx at={bl + 40}><Tx sz={50} c={MET}>(long division)</Tx></Fx>
      </Rw>
      <Rw x={100} y={470}><Fx at={wf(scene, 2, 'only')}><Tx sz={60} c={GRN} w={900}>only multiples of 3 made it</Tx></Fx></Rw>
      <Board lit={lit} mv={mv} trays={{ stop: -999, one: -999, long: h }} />
      <ChoiceRow x={60} y={770} size={48} start={L3} greenAt={wf(scene, 4, 'six')} />
      <Win from={L3} to={L4}>
        <Rw x={1000} y={775}><Tx sz={64} c={AMB} w={900}>count = ?</Tx></Rw>
      </Win>
      <Big x={1100} y={818} value="6" d={96} start={wf(scene, 4, 'six')} />
      <Confetti x={1100} y={818} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: build the bottoms ----------
const Sol2: SceneComponent = ({ scene }) => {
  const A = (i: number) => at(scene, i);
  const k3 = [wf(scene, 6, 'three', 0, 0, 1), wf(scene, 6, 'six'), wf(scene, 6, 'twelve'), wf(scene, 6, 'fifteen')];
  const m3 = [1, 2, 4, 5];
  const r3 = [3, 6, 12, 15];
  const k9 = [wf(scene, 7, 'nine', 0, 0, 1), wf(scene, 7, 'eighteen')];
  const r9 = [9, 18];
  const m9 = [1, 2];
  const prime: [number, number][] = [[3, wf(scene, 3, 'threes')], [3, wf(scene, 3, 'threes')], [2, wf(scene, 3, 'twos')], [5, wf(scene, 3, 'fives')], [2, wf(scene, 3, 'twos')], [5, wf(scene, 3, 'fives')]];
  const PC: Record<number, string> = { 2: AMB, 3: VIO, 5: BLU };
  const twoBig = wf(scene, 6, 'too');
  const nineBig = wf(scene, 7, 'too');
  const t8 = wf(scene, 8, 'six');
  return (
    <>
      {/* L0 */}
      <Win from={A(0)} to={A(1)}>
        <Rw x={960} y={250} center><Fx at={wf(scene, 0, 'almost')}><Tx sz={64} c={MET}>almost no dividing</Tx></Fx></Rw>
        <Rw x={960} y={380} center><Fx at={wf(scene, 0, 'what')}><Tx sz={72} c={VIO} w={900}>What is a one-digit repeat made of?</Tx></Fx></Rw>
      </Win>
      {/* L1: ninths (band A) */}
      <Win from={A(1)} to={A(3) + 14}>
        <Dec x={100} y={200} lhs="1/9 =" rhs={rep('0.', '111')} a={wf(scene, 1, 'ninth')} b={wf(scene, 1, 'ones')} />
        <Dec x={100} y={290} lhs="2/9 =" rhs={rep('0.', '222')} a={wf(scene, 1, 'ninths')} b={wf(scene, 1, 'twos')} />
        <Rw x={100} y={380} gap={16}>
          <Fx at={wf(scene, 1, 'so', 0, 0, 1)}><Tx sz={60} c={VIO} w={900}>one repeating digit</Tx></Fx>
          <Fx at={wf(scene, 1, 'means ninths', 1)}><Tx sz={60} c={VIO} w={900}>= ninths</Tx></Fx>
        </Rw>
      </Win>
      {/* L2: starts later (band B) */}
      <Win from={A(2)} to={A(4) + 3}>
        <Rw x={100} y={470}><Fx at={wf(scene, 2, 'divided')}><Tk tex={T`0.1\textcolor{${GRN}}{666\ldots} = 1.\textcolor{${GRN}}{666\ldots} \div 10`} sz={64} /></Fx></Rw>
        <Rw x={100} y={560}><Fx at={wf(scene, 2, 'ten', 0, 0, 1)}><Tk tex={T`10 = 2 \times 5`} sz={64} /></Fx></Rw>
      </Win>
      {/* L3: what n is built from (band A) */}
      <Win from={A(3)} to={A(5) + 34}>
        <Rw x={100} y={200} gap={10}>
          <Fx at={wf(scene, 3, 'n')}><Tk tex="n" sz={64} /></Fx>
          <Fx at={wf(scene, 3, 'divide')}><Tx sz={58}>divides</Tx></Fx>
          <Fx at={wf(scene, 3, 'nine')}><Tk tex="9" sz={64} /></Fx>
          <Fx at={wf(scene, 3, 'some')}><Tk tex={T`{}\times 10 \times 10 \cdots`} sz={64} /></Fx>
        </Rw>
        <Rw x={1000} y={200} gap={18}><Fx at={wf(scene, 3, 'tens')}><Tx sz={58} c={MET}>like</Tx><span style={{ width: 18 }} /><Tk tex="1/6 = 15/90" sz={64} c={MET} /></Fx></Rw>
        {prime.map(([p, a], i) => (
          <PTile key={i} x={100 + i * 90} y={300} p={p} at={a} c={PC[p]} />
        ))}
        <Rw x={660} y={305}><Fx at={wf(scene, 3, 'fives')}><Tx sz={64} c={MET}>…</Tx></Fx></Rw>
        <Rw x={100} y={395}><Fx at={wf(scene, 3, 'at')}><Tx sz={58} c={VIO} w={900}>at most two 3s</Tx></Fx></Rw>
      </Win>
      {/* L4: three or nine (band B) */}
      <Win from={A(4)} to={A(6) + 3}>
        <Rw x={100} y={470}><Fx at={wf(scene, 4, 'no')}><Tx sz={60} c={MET}>no 3 → stops</Tx></Fx></Rw>
        <Rw x={100} y={560} gap={14}>
          <Fx at={wf(scene, 4, 'three', 0, 0, 1)}><Tx sz={64} c={VIO} w={900}>3</Tx></Fx>
          <Fx at={wf(scene, 4, 'or')}><Tx sz={60}>or</Tx></Fx>
          <Fx at={wf(scene, 4, 'nine')}><Tx sz={64} c={VIO} w={900}>9</Tx></Fx>
          <Fx at={wf(scene, 4, 'times')}><Tx sz={64}>×</Tx></Fx>
          <Fx at={wf(scene, 4, 'only')}><Tx sz={60}>only</Tx></Fx>
          <Fx at={wf(scene, 4, 'twos')}><Tx sz={64} c={AMB} w={900}>2s</Tx></Fx>
          <Fx at={wf(scene, 4, 'and')}><Tx sz={60}>and</Tx></Fx>
          <Fx at={wf(scene, 4, 'fives')}><Tx sz={64} c={AMB} w={900}>5s</Tx></Fx>
        </Rw>
      </Win>
      {/* L5: moving the point (band A) */}
      <Win from={A(5)} to={A(6) + 34}>
        <Rw x={100} y={200}><Fx at={wf(scene, 5, 'works')}><Tk tex={T`1/12 = (1 \times 75)/(12 \times 75) = 75/900`} sz={64} /></Fx></Rw>
        <Rw x={100} y={290}><Fx at={wf(scene, 5, 'ninths')}><Tk tex={T`= (75/9) \div 100 = 8.\textcolor{${GRN}}{333\ldots} \div 100`} sz={64} /></Fx></Rw>
        <Rw x={100} y={380} gap={24}><Fx at={wf(scene, 5, 'with')}><Tx sz={58} c={VIO} w={900}>the point moves 2 places:</Tx></Fx><Fx at={wf(scene, 5, 'point')}><Tk tex={rep('0.08', '333')} sz={64} /></Fx></Rw>
      </Win>
      {/* L6: the 3 list (band A again, stays) */}
      {m3.map((m, i) => (
        <div key={m}>
          <Rw x={100 + i * 320} y={200}><Fx at={k3[i]}><Tk tex={`3 \\times ${m}`} sz={64} /></Fx></Rw>
          <Rw x={100 + i * 320 + 40} y={290}><Fx at={k3[i]} pp><Tx sz={72} c={GRN} w={900}>{r3[i]}</Tx></Fx></Rw>
        </div>
      ))}
      <Rw x={1400} y={200}><Fx at={wf(scene, 6, 'twenty four')}><Tk tex={T`3 \times 8 = 24`} sz={64} c={MET} /></Fx></Rw>
      <Strike x={1668} y={239} w={92} start={twoBig} />
      <Rw x={1400} y={290}><Fx at={twoBig}><Tx sz={56} c={RED}>too big</Tx></Fx></Rw>
      {/* L7: the 9 list (band B) */}
      {m9.map((m, i) => (
        <div key={m}>
          <Rw x={100 + i * 320} y={470}><Fx at={k9[i]}><Tk tex={`9 \\times ${m}`} sz={64} /></Fx></Rw>
          <Rw x={100 + i * 320 + 40} y={560}><Fx at={k9[i]} pp><Tx sz={72} c={GRN} w={900}>{r9[i]}</Tx></Fx></Rw>
        </div>
      ))}
      <Rw x={740} y={470}><Fx at={wf(scene, 7, 'thirty six')}><Tk tex={T`9 \times 4 = 36`} sz={64} c={MET} /></Fx></Rw>
      <Strike x={1008} y={509} w={92} start={nineBig} />
      <Rw x={740} y={560}><Fx at={nineBig}><Tx sz={56} c={RED}>too big</Tx></Fx></Rw>
      {/* L8: 4 + 2 = 6 */}
      <Rw x={100} y={685} gap={14}>
        <Fx at={wf(scene, 8, 'four')}><Tk tex="4" sz={84} c={GRN} /></Fx>
        <Fx at={wf(scene, 8, 'plus')}><Tk tex="+" sz={84} /></Fx>
        <Fx at={wf(scene, 8, 'two')}><Tk tex="2" sz={84} c={GRN} /></Fx>
        <Fx at={t8} pp><Tk tex="{}= 6" sz={84} /></Fx>
      </Rw>
      {/* L9: tip */}
      <Pl x={760} y={697} color={VIO} start={wf(scene, 9, 'long')} hot={wf(scene, 9, 'factoring')}>
        <span>long list</span>
        <Fx at={wf(scene, 9, 'factoring')}>→ factor</Fx>
      </Pl>
    </>
  );
};
const PTile: React.FC<{ x: number; y: number; p: number; at: number; c: string }> = ({ x, y, p, at: a, c }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <TileBox x={x} y={y} label={p} bg={c} bd={c} fg="#fff" op={ease(f, a, 6)} sc={Math.min(1.1, pop(f, a))} />;
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4);
  const X = 40;
  const hdr = (val: string, s: number, e: number) => <Chip x={100} y={160} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const stk = (s: number, e: number) => <Strike x={100} y={205} w={150} start={s} end={e} c={C.ink} />;
  const stopN = ORD.stop;
  const wallX = 100 + 9 * 92 - 9;
  const bx = (n: number) => 100 + (n - 2) * 92;
  const gs: [number, number][] = [[3, wf(scene, 3, 'three', 0, 0, 1)], [6, wf(scene, 3, 'six')], [9, wf(scene, 3, 'nine')]];
  const cs = [3, 9, 12, 15, 18];
  const cat = wf(scene, 4, 'five');
  const six = wf(scene, 4, "it's");
  return (
    <>
      <Card x={60} y={130} w={1800} h={620} start={0} />
      {hdr('E  7', wf(scene, 0, 'e'), L1 + X)}
      {stk(wf(scene, 0, 'stop'), L1 + X)}
      {hdr('A  2', L1 + X + 1, L3 + X)}
      {stk(wf(scene, 2, 'fine'), L3 + X)}
      {hdr('B  3', L3 + X + 1, L4 + X)}
      {stk(wf(scene, 3, 'nine'), L4 + X)}
      {hdr('C  5', L4 + X + 1, INF)}
      {stk(wf(scene, 4, 'counts'), INF)}
      {/* E: counted the decimals that stop */}
      <Win from={0} to={L1 + X}>
        <Rw x={100} y={260}><Fx at={wf(scene, 0, 'counted')}><Tx sz={58}>counted the ones that stop</Tx></Fx></Rw>
        {stopN.map((n, i) => <TileAt key={n} n={n} x={100 + i * 100} y={350} a={wf(scene, 0, 'decimals') + i * 4} c={MET} />)}
        <Rw x={100} y={470}><Fx at={wf(scene, 0, 'stop')}><Tx sz={60} c={RED} w={900}>they stop: they don’t repeat</Tx></Fx></Rw>
      </Win>
      {/* A: only 1/3 and 1/9 */}
      <Win from={L1} to={L3 + X}>
        <Dec x={100} y={260} lhs="1/3 =" rhs={rep('0.', '333')} a={wf(scene, 1, 'third')} b={wf(scene, 1, 'third') + 14} />
        <Dec x={900} y={260} lhs="1/9 =" rhs={rep('0.', '111')} a={wf(scene, 1, 'ninth')} b={wf(scene, 1, 'ninth') + 14} />
        <Rw x={100} y={350}><Fx at={wf(scene, 1, 'repeat')}><Tx sz={58} c={GRN} w={900}>they repeat right away</Tx></Fx></Rw>
        <Dec x={100} y={450} lhs="1/6 =" rhs={rep('0.1', '666')} a={wf(scene, 2, 'six')} b={wf(scene, 2, 'six') + 14} />
        <Rw x={100} y={540}><Fx at={wf(scene, 2, 'late')}><Tx sz={58} c={AMB} w={900}>starts late</Tx></Fx></Rw>
        <Rw x={560} y={540}><Fx at={wf(scene, 2, 'fine')}><Tx sz={58} c={GRN} w={900}>still counts</Tx></Fx></Rw>
      </Win>
      {/* B: stopped looking at ten */}
      <Win from={L3} to={L4 + X}>
        {Array.from({ length: 19 }, (_, i) => i + 2).map((n) => {
          const g = gs.find(([m]) => m === n);
          return <TileAt key={n} n={n} x={bx(n)} y={290} a={wf(scene, 3, 'looking')} c={g ? GRN : '#fff'} litAt={g ? g[1] : INF} dim={n > 10} />;
        })}
        <Wall x={wallX} y={260} start={wf(scene, 3, 'ten')} />
        <Rw x={wallX} y={400}><Fx at={wf(scene, 3, 'ten')}><Tx sz={56} c={RED} w={900}>stopped at 10</Tx></Fx></Rw>
        <Rw x={100} y={500} gap={0}>
          <Fx at={gs[0][1]}><Tx sz={64} c={GRN} w={900}>3</Tx></Fx>
          <Fx at={gs[1][1]}><Tx sz={64} c={GRN} w={900}>, 6</Tx></Fx>
          <Fx at={gs[2][1]}><Tx sz={64} c={GRN} w={900}>, 9</Tx></Fx>
        </Rw>
      </Win>
      {/* C: left out 6 */}
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 270, width: 640, height: 130, boxSizing: 'border-box', borderRadius: 22, border: `4px solid ${GRN}` }} />
        {cs.map((n, i) => <TileAt key={n} n={n} x={120 + [0, 2, 3, 4, 5][i] * 100} y={300} a={cat + i * 5} c={GRN} />)}
        <Rw x={100} y={440}><Fx at={wf(scene, 4, 'left')}><Tx sz={60} c={RED} w={900}>6 left out</Tx></Fx></Rw>
        <Slide n={6} from={[300, 480]} to={[220, 300]} a={six} />
        <Rw x={100} y={620}><Fx at={wf(scene, 4, 'range')}><Tx sz={58} c={GRN} w={900}>in the range: it counts</Tx></Fx></Rw>
      </Win>
    </>
  );
};
const TileAt: React.FC<{ n: number; x: number; y: number; a: number; c: string; litAt?: number; dim?: boolean }> = ({ n, x, y, a, c, litAt = INF, dim = false }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const on = f >= litAt || c === MET || c === GRN && litAt === INF;
  const col = on ? c : '#fff';
  return <TileBox x={x} y={y} label={n} bg={col} bd={on ? c : '#d5d9e4'} fg={on ? '#fff' : C.ink} op={ease(f, a, 6) * (dim ? 0.35 : 1)} />;
};
const Wall: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 12, height: 140 * ease(f, start, 12), borderRadius: 6, background: RED }} />;
};
const Slide: React.FC<{ n: number; from: [number, number]; to: [number, number]; a: number }> = ({ n, from, to, a }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, 16);
  return <TileBox x={from[0] + (to[0] - from[0]) * p} y={from[1] + (to[1] - from[1]) * p} label={n} bg={GRN} bd={GRN} fg="#fff" />;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard vt y={300} w={1800} sz={60} m1={wf(scene, 0, 'just')} m2={wf(scene, 0, 'from')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard vt y={170} w={1240} sz={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant: 21 to 50 ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const cols = [100, 540, 1010, 1480];
  const f3 = [[wf(scene, 1, 'eight'), wf(scene, 1, 'twenty four'), '3 \\times 8', '{}= 24'], [wf(scene, 1, 'ten'), wf(scene, 1, 'thirty'), '3 \\times 10', '{}= 30'], [wf(scene, 1, 'sixteen'), wf(scene, 1, 'forty eight'), '3 \\times 16', '{}= 48']] as const;
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const past = wf(scene, 2, 'past');
  return (
    <>
      <Rw x={100} y={150} gap={14}>
        <Fx at={wf(scene, 0, 'three')}><Tx sz={64} c={VIO} w={900}>3</Tx></Fx>
        <Fx at={wf(scene, 0, 'or')}><Tx sz={60}>or</Tx></Fx>
        <Fx at={wf(scene, 0, 'nine')}><Tx sz={64} c={VIO} w={900}>9</Tx></Fx>
        <Fx at={wf(scene, 0, 'times')}><Tx sz={64}>×</Tx></Fx>
        <Fx at={wf(scene, 0, 'only')}><Tx sz={60}>only</Tx></Fx>
        <Fx at={wf(scene, 0, 'twos')}><Tx sz={64} c={AMB} w={900}>2s</Tx></Fx>
        <Fx at={wf(scene, 0, 'and')}><Tx sz={60}>and</Tx></Fx>
        <Fx at={wf(scene, 0, 'fives')}><Tx sz={64} c={AMB} w={900}>5s</Tx></Fx>
      </Rw>
      {f3.map(([a, b, l, r], i) => (
        <Rw key={i} x={cols[i]} y={245} gap={14}>
          <Fx at={a}><Tk tex={l} sz={64} /></Fx>
          <Fx at={b} pp><Tk tex={r} sz={64} c={GRN} /></Fx>
        </Rw>
      ))}
      <Rw x={100} y={345} gap={14}>
        <Fx at={wf(scene, 2, 'four')}><Tk tex={T`9 \times 4`} sz={64} /></Fx>
        <Fx at={wf(scene, 2, 'thirty six')} pp><Tk tex="{}= 36" sz={64} c={GRN} /></Fx>
      </Rw>
      <Rw x={cols[1]} y={345} gap={14}>
        <Fx at={wf(scene, 2, 'five')}><Tk tex={T`9 \times 5`} sz={64} /></Fx>
        <Fx at={wf(scene, 2, 'forty five')} pp><Tk tex="{}= 45" sz={64} c={GRN} /></Fx>
      </Rw>
      <Rw x={cols[3]} y={245}><Fx at={wf(scene, 2, 'next')}><Tk tex={T`3 \times 20 = 60`} sz={64} c={MET} /></Fx></Rw>
      <Rw x={cols[2]} y={345}><Fx at={wf(scene, 2, 'ones')}><Tk tex={T`9 \times 8 = 72`} sz={64} c={MET} /></Fx></Rw>
      <Strike x={cols[3] + 300} y={284} w={92} start={past} />
      <Strike x={cols[2] + 268} y={384} w={92} start={past} />
      <Rw x={cols[3]} y={348}><Fx at={past}><Tx sz={56} c={RED}>past 50</Tx></Fx></Rw>
      {/* 21 and 27 */}
      <Rw x={100} y={450} gap={14}>
        <Fx at={wf(scene, 3, 'twenty one')}><Tx sz={64} c={MET} w={900}>21</Tx></Fx>
        <Fx at={wf(scene, 3, 'hides')}><Tk tex={T`{}= 3 \times {}`} sz={64} /></Fx>
        <Fx at={wf(scene, 3, 'seven')} pp><Tk tex={rcc('7')} sz={64} /></Fx>
      </Rw>
      <Strike x={100} y={488} w={84} start={wf(scene, 3, 'seven') + 10} />
      <Rw x={100} y={545} gap={14}>
        <Fx at={wf(scene, 3, 'twenty seven')}><Tx sz={64} c={MET} w={900}>27</Tx></Fx>
        <Fx at={wf(scene, 3, 'three')}><Tk tex={T`{}= 3 \times 3 \times 3`} sz={64} /></Fx>
      </Rw>
      <Strike x={100} y={583} w={84} start={wf(scene, 3, 'many')} />
      <Rw x={100} y={675} gap={14}>
        <Fx at={wf(scene, 4, 'lists')}><Tk tex="3 + 2 =" sz={84} /></Fx>
        <Fx at={wf(scene, 4, 'makes')} end={L5}><Tx sz={84} c={AMB} w={900}>?</Tx></Fx>
      </Rw>
      <Big x={600} y={740} value="5" d={140} start={L5} />
      <Confetti x={600} y={740} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};
const rcc = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'factor')} size={68} weight={900} center>Factor the bottom</Label>
      <Label x={960} y={290} start={wf(scene, 0, 'only')} size={62} weight={800} color={VIO} center>only 2s and 5s → stops</Label>
      <Label x={960} y={410} start={wf(scene, 1, 'three')} size={62} weight={800} center>3 or 9 × only 2s and 5s</Label>
      <Label x={960} y={500} start={wf(scene, 1, 'just')} size={66} weight={900} color={GRN} center>→ one digit repeats</Label>
      <Rw x={960} y={620} center gap={16}>
        <Fx at={wf(scene, 2, 'eighteen')}><Tk tex={T`1 \div 18 =`} sz={72} /></Fx>
        <Fx at={wf(scene, 2, 'paper')}><Tk tex={rep('0.0', '555')} sz={72} /></Fx>
      </Rw>
      <SignOff start={at(scene, 2, 0.8)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-stop': Stop,
  'sol1-three': Three,
  'sol1-rest': Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the example 1/6 = 0.1666… as a tape that runs off the edge. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Digit', <span key="u" style={{ color: VIO }}>Forever?</span>]}>
    <div style={{ position: 'relative', width: 660, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 26 }}>
      <Tex tex={T`1/6 =`} size={150} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, WebkitMaskImage: 'linear-gradient(to right, #000 78%, transparent 100%)', maskImage: 'linear-gradient(to right, #000 78%, transparent 100%)' }}>
        <span style={{ fontSize: 90, fontWeight: 900, color: C.ink }}>0.</span>
        {['1', '6', '6', '6', '6', '6'].map((d, i) => (
          <span key={i} style={{ width: 88, height: 110, borderRadius: 20, background: i === 0 ? MET : GRN, color: '#fff', fontSize: 78, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{d}</span>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
