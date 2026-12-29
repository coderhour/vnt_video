import React from 'react';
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

export const SLUG = '2026-12-24-n-squared-must-fit';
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

// ---------- prime tiles ----------
const PC: Record<string, string> = { '2': GRN, '3': VIO, '5': AMB, '7': TEAL, p: BLU, n: VIO };
const STEP = 92;
/** x of tile i in a row that starts at x0 and leaves a gap before tile `half`. */
const tx = (i: number, half = -1, x0 = 100, gap = 26) => x0 + i * STEP + (half >= 0 && i >= half ? gap : 0);
/** A prime tile at a fixed spot: pops in at `start`, glows from `lit` to `litEnd`, fades at `dim`. */
const Tl: React.FC<{ x: number; y: number; d: string; sz?: number; start?: number; lit?: number; litEnd?: number; dim?: number; c?: string }> = ({ x, y, d, sz = 72, start = 0, lit = INF, litEnd = INF, dim = INF, c }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (f >= dim ? 0.3 : 1), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>
      <DT d={d} c={c ?? PC[d]} sz={sz} glow={f >= lit && f < litEnd} />
    </div>
  );
};
const Vline: React.FC<{ x: number; y: number; h: number; start: number }> = ({ x, y, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 7, height: h * ease(f, start, 10), borderRadius: 4, background: C.ink }} />;
};
/** The 13 prime tiles of 2^6 x 3^4 x 5^3 (groups of 6, 4, 3) starting at x0. */
const BIG_N = [6, 4, 3];
const BIG_D = ['2', '3', '5'];
const bigTile = (i: number) => (i < 6 ? 0 : i < 10 ? 1 : 2);
const bigX = (i: number, x0 = 100, step = STEP) => x0 + i * step + bigTile(i) * 44;
const NUM = T`2^{6} \times 3^{4} \times 5^{3}`;
const NUM2 = T`2^{8} \times 3^{5} \times 7`;

// ---------- question card and the choice row ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number; vt?: boolean }> = ({ x = 60, y, w, sz, m = INF, vt = false }) => {
  const f = useCurrentFrame();
  const num = <span style={{ whiteSpace: 'nowrap' }}><Tex tex={vt ? NUM2 : NUM} size={sz} /></span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many positive whole numbers <Tex tex="n" size={sz} /> is <Tex tex="n^2" size={sz} /> a factor of {m >= INF ? <span>{num}</span> : <Mark on={m}>{num}</Mark>}?
    </div>
  );
};
const CH_ = ['18', '24', '36', '70', '140'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: (number | undefined)[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CH_.map((c, i) => {
        const pa = pulses[i];
        const p = pa === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pa) / 26)));
        const green = i === 1 && f >= greenAt;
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
/** A pill of a coloured number (inline, pops in). */
const Np: React.FC<{ at: number; c: string; children: React.ReactNode }> = ({ at: a, c, children }) => (
  <Fx at={a} pp style={{ background: c, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 76, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{children}</Fx>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nn = wf(scene, 0, 'number');
  const sqf = wf(scene, 0, 'square');
  const fit = wf(scene, 0, 'fit');
  const shift = 150 * ease(f, fit, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 200 + shift, top: 380, display: 'flex', alignItems: 'center', gap: 22 }}>
        <Fx at={nn} pp><DT d="n" c={VIO} sz={120} /></Fx>
        <Fx at={sqf}><Tx sz={110} c={C.ink}>×</Tx></Fx>
        <Fx at={sqf} pp><DT d="n" c={VIO} sz={120} /></Fx>
      </div>
      <Box x={960} y={330} w={880} h={260} color={GRN} start={-10} dash />
      <Rw x={1400} y={400} center><Fx at={-10}><Tk tex={NUM} sz={90} /></Fx></Rw>
      <Fx at={wf(scene, 0, 'inside')} pp style={{ position: 'absolute', left: 1700, top: 270, width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 72, fontWeight: 900, justifyContent: 'center' }}>?</Fx>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'thirty'), wf(scene, 3, 'seventy'), wf(scene, 3, 'forty')];
  return (
    <>
      <QCard y={180} w={1800} sz={56} m={wf(scene, 1, 'sixth')} />
      <ChoiceRow x={420} y={520} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const swap = wf(scene, 2, 'equals');
  const g = sq(scene, 0, 'six four three');
  const tw = wf(scene, 1, 'twos'), fv = wf(scene, 1, 'fives');
  const BY = 440;
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={275} size={48} />
      <Box x={76} y={BY - 22} w={bigX(12) + 83 + 24 - 76} h={138} color={MET} start={g[0] - 6} dash />
      {Array.from({ length: 13 }, (_, i) => {
        const gi = bigTile(i);
        const first = i < 6 ? 0 : i < 10 ? 6 : 10;
        const lit = i < 2 ? tw : i >= 10 && i < 12 ? fv : INF;
        return <Tl key={i} x={bigX(i)} y={BY} d={BIG_D[gi]} start={g[gi] + (i - first) * 4} lit={lit} litEnd={L3} />;
      })}
      <Win from={L2} to={swap}>
        <Chip x={100} y={620} start={wf(scene, 1, 'equals')} color={VIO} size={56}>n = 10</Chip>
        <Rw x={470} y={622} gap={12}>
          <Fx at={wf(scene, 1, 'ten', 0, 0, 1)}><Tx sz={60}>10 =</Tx></Fx>
          <Fx at={wf(scene, 1, 'two')} pp><DT d="2" c={GRN} sz={56} /></Fx>
          <Fx at={wf(scene, 1, 'times')}><Tx sz={60}>×</Tx></Fx>
          <Fx at={wf(scene, 1, 'five')} pp><DT d="5" c={AMB} sz={56} /></Fx>
        </Rw>
        <Rw x={470} y={730} gap={12}>
          <Fx at={wf(scene, 1, 'squared')}><Tk tex={T`10^2 =`} sz={64} /></Fx>
          <Fx at={tw} pp><DT d="2" c={GRN} sz={56} /></Fx>
          <Fx at={tw + 8}><Tx sz={60}>×</Tx></Fx>
          <Fx at={tw + 8} pp><DT d="2" c={GRN} sz={56} /></Fx>
          <Fx at={fv}><Tx sz={60}>×</Tx></Fx>
          <Fx at={fv} pp><DT d="5" c={AMB} sz={56} /></Fx>
          <Fx at={fv + 8}><Tx sz={60}>×</Tx></Fx>
          <Fx at={fv + 8} pp><DT d="5" c={AMB} sz={56} /></Fx>
        </Rw>
        <Rw x={1180} y={735}><Fx at={wf(scene, 1, 'so ten counts')}><Tx sz={60} c={OK}>✓ counts</Tx></Fx></Rw>
      </Win>
      <Win from={L3} to={INF}>
        <Chip x={100} y={620} start={wf(scene, 2, 'equals')} color={TEAL} size={56}>n = 7</Chip>
        <Rw x={470} y={730} gap={12}>
          <Fx at={wf(scene, 2, 'squared')}><Tk tex={T`7^2 =`} sz={64} /></Fx>
          <Fx at={wf(scene, 2, 'sevens')} pp><DT d="7" c={TEAL} sz={56} /></Fx>
          <Fx at={wf(scene, 2, 'sevens')}><Tx sz={60}>×</Tx></Fx>
          <Fx at={wf(scene, 2, 'sevens')} pp><DT d="7" c={TEAL} sz={56} /></Fx>
        </Rw>
        <Rw x={940} y={735}><Fx at={wf(scene, 2, 'none')}><Tx sz={60} c={RED}>✗ no 7 here</Tx></Fx></Rw>
        <Rw x={1400} y={735}><Fx at={wf(scene, 2, 'so seven')}><Tx sz={60} c={RED}>7 is out</Tx></Fx></Rw>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={52} />
    <ChoiceRow x={60} y={440} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: double ----------
const Bounce: React.FC<{ x: number; y: number; start: number; d: string }> = ({ x, y, start, d }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1, (f - start) / 34);
  const dx = -230 * Math.sin(Math.PI * Math.min(1, p * 1.0)) * (p < 1 ? 1 : 0);
  return (
    <>
      <div style={{ position: 'absolute', left: x + dx, top: y, opacity: ease(f, start, 6) }}><DT d={d} c={BLU} sz={72} /></div>
      {f >= start + 30 && <div style={{ position: 'absolute', left: x + 6, top: y - 70, fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, start + 30, 6) }}>✗</div>}
    </>
  );
};
const SolDouble: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const c1 = wf(scene, 0, 'means'), c2 = wf(scene, 0, 'times n', 1);
  const single = wf(scene, 1, 'single two', 1), a2 = wf(scene, 1, 'has two', 1), b1 = wf(scene, 1, 'has two', 1, 0, 1), b2 = wf(scene, 1, 'four');
  const sqA = wf(scene, 1, 'square');
  const sqB = wf(scene, 1, 'square', 0, 0, 1);
  const gb = wf(scene, 2, 'big'), oth = wf(scene, 2, 'other');
  return (
    <>
      <Win from={0} to={L2}>
        <Rw x={100} y={200}>
          <Fx at={wf(scene, 0, 'squaring')}><Tk tex={T`n =`} sz={72} /></Fx>
          <Fx at={c1} pp><DT d="2" c={GRN} sz={72} /></Fx>
          <Fx at={c1 + 6}><Tx sz={64}>×</Tx></Fx>
          <Fx at={c1 + 6} pp><DT d="3" c={VIO} sz={72} /></Fx>
        </Rw>
        <Rw x={100} y={360}>
          <Fx at={wf(scene, 0, 'times')}><Tk tex={T`n \times n =`} sz={72} /></Fx>
          <Fx at={c1} pp><DT d="2" c={GRN} sz={72} /></Fx>
          <Fx at={c1 + 6}><Tx sz={64}>×</Tx></Fx>
          <Fx at={c1 + 6} pp><DT d="3" c={VIO} sz={72} /></Fx>
          <Fx at={c2}><Tx sz={64}>×</Tx></Fx>
          <Fx at={c2} pp><DT d="2" c={GRN} sz={72} /></Fx>
          <Fx at={c2 + 6}><Tx sz={64}>×</Tx></Fx>
          <Fx at={c2 + 6} pp><DT d="3" c={VIO} sz={72} /></Fx>
        </Rw>
        <Label x={100} y={520} start={wf(scene, 0, 'twice')} size={60} color={VIO} center={false}>each prime shows up twice as often</Label>
      </Win>
      <Win from={L2} to={oth}>
        <Rw x={100} y={200}>
          <Fx at={single}><Tk tex={T`n:`} sz={72} /></Fx>
          <Fx at={single} pp><DT d="2" c={GRN} sz={72} /></Fx>
          <Fx at={sqA} style={{ marginLeft: 30 }}><Tk tex={T`\to\; n^2:`} sz={72} /></Fx>
          <Fx at={a2} pp><DT d="2" c={GRN} sz={72} /></Fx>
          <Fx at={a2 + 6} pp><DT d="2" c={GRN} sz={72} /></Fx>
        </Rw>
        <Rw x={100} y={380}>
          <Fx at={wf(scene, 1, 'has two', 1, 0, 1)}><Tk tex={T`n:`} sz={72} /></Fx>
          <Fx at={b1} pp><DT d="2" c={GRN} sz={72} /></Fx>
          <Fx at={b1 + 6} pp><DT d="2" c={GRN} sz={72} /></Fx>
          <Fx at={sqB} style={{ marginLeft: 30 }}><Tk tex={T`\to\; n^2:`} sz={72} /></Fx>
          {[0, 1, 2, 3].map((k) => <Fx key={k} at={b2 + k * 3} pp><DT d="2" c={GRN} sz={72} /></Fx>)}
        </Rw>
      </Win>
      <Win from={oth} to={INF}>
        <Box x={76} y={270} w={bigX(12, 100, 72) + 64 + 24 - 76} h={113} color={MET} start={oth} dash />
        {Array.from({ length: 13 }, (_, i) => (
          <Tl key={i} x={bigX(i, 100, 72)} y={290} d={BIG_D[bigTile(i)]} sz={56} start={oth} />
        ))}
        <Label x={100} y={170} start={gb} size={56} color={C.ink} center={false}>the big number has only 2s, 3s and 5s</Label>
        <Bounce x={1380} y={288} start={wf(scene, 2, 'prime')} d="p" />
        <Label x={1380} y={430} start={wf(scene, 2, 'prime')} size={52} color={RED} center={false}>any other prime</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: each prime ----------
const CK = (x: number, y: number, start: number, txt: string, c: string, end = INF) => <Chip key={`${x}-${y}`} x={x} y={y} start={start} end={end} color={c} size={56} soft>{txt}</Chip>;
const SolEach: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const Y2 = 190, Y3 = 380, Y5 = 570;
  const two0 = wf(scene, 0, 'twos'), three0 = wf(scene, 2, 'threes'), five0 = wf(scene, 3, 'fives');
  const half2 = wf(scene, 0, 'half'), is3 = wf(scene, 0, 'is three', 1), most = wf(scene, 0, 'most');
  const half3 = wf(scene, 2, 'half'), is2 = wf(scene, 2, 'is two', 1), so3 = wf(scene, 2, 'so');
  const z2 = sq(scene, 1, 'zero one two three'), f4 = wf(scene, 1, 'four');
  const z3 = [wf(scene, 2, 'so n has zero', 3), wf(scene, 2, 'one'), wf(scene, 2, 'or two', 1)], t3 = wf(scene, 2, 'three');
  const z5 = [wf(scene, 4, 'no'), wf(scene, 4, 'one')], t5 = wf(scene, 4, 'two');
  const lc = (n: number, h: number) => 100 + (h * STEP - 9) / 2 + 0 * n;
  const rc2 = (n: number, h: number) => tx(h, h) + ((n - h) * STEP - 9) / 2;
  const CX = 760;
  return (
    <>
      {/* 2s */}
      {Array.from({ length: 6 }, (_, i) => <Tl key={`a${i}`} x={tx(i, 3)} y={Y2} d="2" start={two0 + i * 4} dim={i >= 3 ? most : INF} />)}
      <Vline x={tx(3, 3) - 16} y={Y2 - 6} h={106} start={half2} />
      <Label x={lc(6, 3)} y={Y2 + 104} start={is3} size={52} center color={GRN}>3</Label>
      <Label x={rc2(6, 3)} y={Y2 + 104} start={is3} size={52} center color={MET}>3</Label>
      <Win from={0} to={L2}>
        <Rw x={CX} y={Y2 + 14} gap={16}>
          <Fx at={most}><Tx sz={56}>n has at most</Tx></Fx>
          <Fx at={wf(scene, 0, 'three', 0, 0, 1)} pp><DT d="3" c={GRN} sz={56} /></Fx>
          <Fx at={wf(scene, 0, 'three', 0, 0, 1)}><Tx sz={56}>twos</Tx></Fx>
        </Rw>
      </Win>
      {[0, 1, 2, 3].map((k) => CK(CX + k * 120, Y2 + 12, z2[k], String(k), GRN))}
      <Chip x={CX + 520} y={Y2 + 12} start={f4} color={GRN} size={56}>4 choices</Chip>
      {/* 3s */}
      {Array.from({ length: 4 }, (_, i) => <Tl key={`b${i}`} x={tx(i, 2)} y={Y3} d="3" start={three0 + i * 4} dim={i >= 2 ? so3 : INF} />)}
      <Vline x={tx(2, 2) - 16} y={Y3 - 6} h={106} start={half3} />
      <Label x={lc(4, 2)} y={Y3 + 104} start={is2} size={52} center color={VIO}>2</Label>
      <Label x={rc2(4, 2)} y={Y3 + 104} start={is2} size={52} center color={MET}>2</Label>
      {[0, 1, 2].map((k) => CK(CX + k * 120, Y3 + 12, z3[k], String(k), VIO))}
      <Chip x={CX + 520} y={Y3 + 12} start={t3} color={VIO} size={56}>3 choices</Chip>
      {/* 5s */}
      {Array.from({ length: 3 }, (_, i) => <Tl key={`c${i}`} x={tx(i)} y={Y5} d="5" start={five0 + i * 4} dim={i >= 1 ? z5[1] : INF} />)}
      <Pl x={460} y={Y5 + 10} color={RED} start={wf(scene, 3, 'had')} end={z5[0]}>
        <Fx at={wf(scene, 3, 'two', 0, 0, 0)}>two 5s in n</Fx>
        <Fx at={wf(scene, 3, 'would')}>→ n² needs</Fx>
        <Fx at={wf(scene, 3, 'four')}>
          {[0, 1, 2, 3].map((k) => <span key={k} style={{ marginLeft: k ? 8 : 0 }}><DT d="5" c={AMB} sz={52} /></span>)}
        </Fx>
        <Fx at={wf(scene, 3, 'too')}>✗</Fx>
      </Pl>
      {[0, 1].map((k) => CK(CX + k * 120, Y5 + 12, z5[k], String(k), AMB))}
      <Chip x={CX + 520} y={Y5 + 12} start={t5} color={AMB} size={56}>2 choices</Chip>
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a4, a3, a2] = sq(scene, 0, 'four three two', 'fives');
  const ch = wf(scene, 1, 'choice');
  const tw = wf(scene, 1, 'twenty');
  const end = lineEnd(scene, 1);
  return (
    <>
      <ChoiceRow x={420} y={150} size={56} greenAt={ch} />
      <Rw x={960} y={280} center gap={30}>
        {([['2', a4, GRN, '4', 'twos'], ['3', a3, VIO, '3', 'threes'], ['5', a2, AMB, '2', 'fives']] as const).map(([d, a, c, n, w], k) => (
          <React.Fragment key={d}>
            {k > 0 && <Fx at={a} style={{ marginTop: 87 }}><Tx sz={76}>×</Tx></Fx>}
            <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <Fx at={wf(scene, 0, w)} pp><DT d={d} c={c} sz={56} /></Fx>
              <Np at={a} c={c}>{n}</Np>
            </span>
          </React.Fragment>
        ))}
        <Fx at={wf(scene, 0, 'is')} style={{ marginTop: 87, width: 190 }}><Tx sz={76} c={f >= tw ? OK : C.ink}>{f >= tw ? '= 24' : '= ?'}</Tx></Fx>
      </Rw>
      <Big x={960} y={680} value="24" d={240} start={tw} />
      <Confetti x={960} y={680} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const PAIRS: [number, number][] = [[1, 360], [2, 180], [3, 120], [4, 90], [5, 72], [6, 60], [8, 45], [9, 40], [10, 36], [12, 30], [15, 24], [18, 20]];
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L8 = at(scene, 7), L9 = at(scene, 8), L10 = wf(scene, 9, 'when', 0, 0, 1);
  const t = sq(scene, 0, 'three twos two threes one five');
  const e = [wf(scene, 1, 'eight'), wf(scene, 1, 'nine'), wf(scene, 1, 'five'), wf(scene, 1, 'three')];
  const pf = [sq(scene, 4, 'one two three four'), sq(scene, 5, 'five six eight nine'), sq(scene, 6, 'ten twelve fifteen eighteen')];
  const tl = [0, 1, 2, 3, 4, 5];
  const td = ['2', '2', '2', '3', '3', '5'];
  const ts = [t[1], t[1], t[1], t[3], t[3], t[5]];
  return (
    <>
      <Win from={0} to={L5}>
        {tl.map((i) => <Tl key={i} x={440 + i * 92 + (i > 2 ? 26 : 0) + (i > 4 ? 26 : 0)} y={170} d={td[i]} start={ts[i] - 10 + (i % 3) * 5} />)}
        <Label x={100} y={182} start={wf(scene, 0, 'biggest')} size={60}>biggest n:</Label>
        {/* 8, 9 and 5 sit under their own tiles */}
        {([[574, e[0], '8'], [715, e[1], T`\times`], [830, e[1], '9'], [925, e[2], T`\times`], [993, e[2], '5']] as const).map(([x, a, t], k) => (
          <Rw key={k} x={x} y={310} center><Fx at={a}><Tk tex={t} sz={72} /></Fx></Rw>
        ))}
        <Rw x={1060} y={310}><Fx at={e[3]}><Tk tex={T`= 360`} sz={72} c={VIO} /></Fx></Rw>
        <Win from={L3} to={L4}>
          <Rw x={100} y={470} gap={12}><Fx at={wf(scene, 2, 'every')}><Tk tex={T`n \text{ divides } 360`} sz={64} /></Fx></Rw>
        </Win>
        <Win from={L4} to={L5}>
          <Rw x={100} y={470} gap={16}>
            <Fx at={wf(scene, 3, 'no')}><Tx sz={56}>a factor of 360 has at most</Tx></Fx>
            <Fx at={wf(scene, 3, 'too')}><Tx sz={56} c={VIO}>three 2s, two 3s and one 5</Tx></Fx>
          </Rw>
          <Rw x={100} y={590}><Fx at={wf(scene, 3, 'every')}><Tx sz={60} c={OK}>✓ every factor works</Tx></Fx></Rw>
        </Win>
      </Win>
      <Win from={L5} to={L10}>
        <Label x={100} y={170} start={wf(scene, 4, 'pairs')} size={56} color={VIO} center={false}>factors of 360, in pairs</Label>
        {PAIRS.map(([a, b], k) => {
          const col = Math.floor(k / 4), row = k % 4;
          return (
            <Rw key={k} x={100 + col * 600} y={290 + row * 100}>
              <Fx at={pf[col][row]}><Tk tex={`${a} \\times ${b}`} sz={64} /></Fx>
            </Rw>
          );
        })}
        <Box x={1280} y={578} w={290} h={100} color={AMB} start={wf(scene, 7, 'after')} end={L9} />
        <Win from={L8} to={L9}>
          <Rw x={100} y={740} gap={16}>
            <Fx at={wf(scene, 7, 'after')}><Tx sz={56}>after 18, the next is</Tx></Fx>
            <Fx at={wf(scene, 7, 'twenty')} pp><Tx sz={64} c={AMB} w={900}>20</Tx></Fx>
            <Fx at={wf(scene, 7, 'already')}><Tx sz={56}>(already listed)</Tx></Fx>
          </Rw>
        </Win>
        <Win from={L9} to={INF}>
          <Rw x={960} y={722} center gap={14}>
            <Fx at={wf(scene, 8, 'twelve')}><Tk tex={T`12`} sz={76} /></Fx>
            <Fx at={wf(scene, 8, 'two')}><Tk tex={T`{}\times 2`} sz={76} /></Fx>
            <Fx at={wf(scene, 8, 'twenty')} pp><Tk tex={T`= 24`} sz={76} c={OK} /></Fx>
          </Rw>
        </Win>
      </Win>
      <Win from={L10} to={INF}>
        <Label x={960} y={300} start={L10} size={64} color={C.ink} center>Pick this one when</Label>
        <Label x={960} y={420} start={wf(scene, 9, 'biggest')} size={64} color={VIO} center>the biggest n is small enough</Label>
        <Label x={960} y={540} start={wf(scene, 9, 'list')} size={64} color={VIO} center>to list all its factors</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Nc: React.FC<{ x: number; y: number; start: number; bad?: number; c: string; children: React.ReactNode }> = ({ x, y, start, bad = INF, c, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const isBad = f >= bad;
  const col = isBad ? RED : c;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (isBad ? 0.75 : 1), background: isBad ? '#fff' : c, color: isBad ? col : '#fff', border: `4px solid ${col}`, borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900, minWidth: 40, textAlign: 'center', boxSizing: 'border-box', textDecoration: isBad ? 'line-through' : 'none' }}>{children}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = wf(scene, 3, 'counts'), L6 = at(scene, 5);
  const pulses = [wf(scene, 0, 'choice'), undefined, wf(scene, 2, 'choice'), wf(scene, 5, 'choice'), wf(scene, 3, 'choice')];
  const st = wf(scene, 0, 'stop');
  const [a3a, a3b, a2] = sq(scene, 0, 'three three two', 'twos');
  const [c4, c3, c3b] = sq(scene, 2, 'four three three', 'fives');
  const e = sq(scene, 3, 'seven five four', 'allowed');
  const sqd = wf(scene, 4, 'squared');
  const MX = [6, 4, 3];
  return (
    <>
      <ChoiceRow x={140} y={130} size={52} pulses={pulses} />
      {/* A */}
      <Win from={0} to={L3}>
        <Card x={100} y={250} w={1720} h={520} start={0} />
        <Rw x={160} y={298}>
          <Fx at={0}><Tx sz={56}>2s in n:</Tx></Fx>
        </Rw>
        {[0, 1, 2].map((k) => <Nc key={k} x={460 + k * 130} y={285} start={st + k * 8} c={GRN}>{k}</Nc>)}
        <Nc x={460 + 3 * 130} y={285} start={wf(scene, 1, 'three')} c={OK}>3</Nc>
        <Rw x={160} y={420} gap={12}>
          <Fx at={a3a}><Tk tex={T`3`} sz={72} /></Fx>
          <Fx at={a3b}><Tk tex={T`{}\times 3`} sz={72} /></Fx>
          <Fx at={a2}><Tk tex={T`{}\times 2 = 18`} sz={72} c={RED} /></Fx>
        </Rw>
        <Rw x={160} y={600} gap={16}>
          <Fx at={wf(scene, 1, 'three')}><Tx sz={56}>n has 3 twos</Tx></Fx>
          <Fx at={wf(scene, 1, 'six')}><Tx sz={56}>→</Tx></Fx>
          <Fx at={wf(scene, 1, 'six')}><Tk tex={T`n^2`} sz={60} /></Fx>
          <Fx at={wf(scene, 1, 'six')}><Tx sz={56}>has 6</Tx></Fx>
          <Fx at={wf(scene, 1, 'fits')} pp><Tx sz={60} c={OK}>✓ fits</Tx></Fx>
        </Rw>
      </Win>
      {/* C */}
      <Win from={L3} to={L4}>
        <Card x={100} y={250} w={1720} h={520} start={L3} />
        <Rw x={160} y={298}><Fx at={L3}><Tx sz={56}>5s in n:</Tx></Fx></Rw>
        {[0, 1, 2].map((k) => <Nc key={k} x={460 + k * 130} y={285} start={k === 2 ? wf(scene, 2, 'two') : L3 + k * 8} bad={k === 2 ? wf(scene, 2, 'fives', 0, 6) : INF} c={AMB}>{k}</Nc>)}
        <Rw x={160} y={420} gap={12}>
          <Fx at={c4}><Tk tex={T`4`} sz={72} /></Fx>
          <Fx at={c3}><Tk tex={T`{}\times 3`} sz={72} /></Fx>
          <Fx at={c3b}><Tk tex={T`{}\times 3 = 36`} sz={72} c={RED} /></Fx>
        </Rw>
        <Rw x={160} y={600}><Fx at={wf(scene, 2, 'fives', 0, 6)}><Tx sz={56} c={RED}>two 5s in n: n² needs four 5s, but we have 3</Tx></Fx></Rw>
      </Win>
      {/* E */}
      <Win from={L4} to={L6}>
        <Card x={100} y={250} w={1720} h={520} start={L4} />
        {[0, 1, 2].map((r) => (
          <React.Fragment key={r}>
            <Tl x={140} y={300 + r * 120} d={BIG_D[r]} sz={56} start={e[r]} />
            {Array.from({ length: MX[r] + 1 }, (_, k) => (
              <Nc key={k} x={260 + k * 105} y={290 + r * 120} start={e[r] + k * 3} bad={2 * k > MX[r] ? sqd : INF} c={PC[BIG_D[r]]}>{k}</Nc>
            ))}
          </React.Fragment>
        ))}
        <Rw x={1060} y={300} gap={16}>
          <Fx at={wf(scene, 3, 'factor')}><Tx sz={56}>factors of</Tx><span style={{ marginLeft: 16 }}><Tk tex={NUM} sz={60} /></span></Fx>
        </Rw>
        <Rw x={1060} y={430} gap={12}>
          <Fx at={e[0]}><Tk tex={T`7`} sz={72} /></Fx>
          <Fx at={e[1]}><Tk tex={T`{}\times 5`} sz={72} /></Fx>
          <Fx at={e[2]}><Tk tex={T`{}\times 4 = 140`} sz={72} c={RED} /></Fx>
        </Rw>
        <Label x={160} y={660} start={sqd} size={56} color={RED} center={false}>chips in red: n² would not fit</Label>
      </Win>
      {/* D */}
      <Win from={L6} to={INF}>
        <Card x={100} y={250} w={1720} h={520} start={L6} />
        <Rw x={960} y={340} center gap={14}>
          <Fx at={wf(scene, 5, 'half')}><Tk tex={T`\text{half the total: } 140 \div 2`} sz={68} /></Fx>
        </Rw>
        <Strike x={560} y={395} w={800} start={wf(scene, 5, 'but')} />
        <Rw x={960} y={500} center><Fx at={wf(scene, 5, 'cut')}><Tx sz={60} c={OK}>halve each prime's count</Tx></Fx></Rw>
        <Rw x={960} y={610} center><Fx at={wf(scene, 5, 'not')}><Tx sz={60} c={RED}>not the total</Tx></Fx></Rw>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard vt y={300} w={1800} sz={60} m={wf(scene, 0, 'eighth')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard vt y={170} w={1240} sz={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const z2a = wf(scene, 0, 'zero'), z2b = wf(scene, 0, 'four', 0, 0, 1);
  const z3 = sq(scene, 1, 'zero one two', 'so');
  const z7 = wf(scene, 2, 'no');
  const RY = [270, 400, 530];
  return (
    <>
      <Rw x={100} y={140}><Fx at={0}><Tk tex={NUM2} sz={64} /></Fx></Rw>
      <Tl x={100} y={RY[0] + 10} d="2" sz={64} start={wf(scene, 0, 'twos')} />
      {[0, 1, 2, 3, 4].map((k) => <Nc key={k} x={290 + k * 120} y={RY[0] + 8} start={z2a + ((z2b - z2a) * k) / 4} c={GRN}>{k}</Nc>)}
      <Chip x={950} y={RY[0] + 8} start={wf(scene, 0, 'five')} color={GRN} size={56}>5 choices</Chip>
      <Tl x={100} y={RY[1] + 10} d="3" sz={64} start={wf(scene, 1, 'threes')} />
      {[0, 1, 2].map((k) => <Nc key={k} x={290 + k * 120} y={RY[1] + 8} start={z3[k]} c={VIO}>{k}</Nc>)}
      <Chip x={950} y={RY[1] + 8} start={wf(scene, 1, 'three', 0, 0, 1)} color={VIO} size={56}>3 choices</Chip>
      <Tl x={100} y={RY[2] + 10} d="7" sz={64} start={wf(scene, 2, 'seven')} />
      <Nc x={290} y={RY[2] + 8} start={z7} c={TEAL}>0</Nc>
      <Chip x={950} y={RY[2] + 8} start={wf(scene, 2, 'one', 0, 0, 1)} color={TEAL} size={56}>1 choice</Chip>
      <Rw x={100} y={700} gap={14}>
        <Fx at={wf(scene, 3, 'five')}><Tk tex={T`5`} sz={76} /></Fx>
        <Fx at={wf(scene, 3, 'three')}><Tk tex={T`{}\times 3`} sz={76} /></Fx>
        <Fx at={wf(scene, 3, 'one')}><Tk tex={T`{}\times 1`} sz={76} /></Fx>
        <Fx at={wf(scene, 3, 'is')}><Swap at={wf(scene, 4, 'fifteen')} a={T`= \, ?`} b={T`= 15`} /></Fx>
      </Rw>
      <Confetti x={1560} y={520} start={end} seed={7} />
      <Big x={1560} y={520} value="15" d={260} start={wf(scene, 4, 'fifteen')} />
      <Chime start={end} />
    </>
  );
};

/** A KaTeX piece that turns from `a` into green `b` at frame `at`. */
const Swap: React.FC<{ at: number; a: string; b: string }> = ({ at: x, a, b }) => {
  const f = useCurrentFrame();
  return f >= x ? <Tk tex={b} sz={76} c={OK} /> : <Tk tex={a} sz={76} />;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = wf(scene, 1, 'choices'), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={140} start={wf(scene, 0, 'squaring')} size={60} weight={900} center>Squaring doubles every prime's count</Label>
        <Rw x={560} y={260}><Fx at={wf(scene, 0, 'halve')}><Tk tex={T`2^{6} \to 2^{3}`} sz={72} /></Fx></Rw>
        <Rw x={560} y={380}><Fx at={wf(scene, 0, 'each')}><Tk tex={T`3^{4} \to 3^{2}`} sz={72} /></Fx></Rw>
        <Rw x={560} y={500}><Fx at={wf(scene, 0, 'exponent')}><Tk tex={T`5^{3} \to 5^{1}`} sz={72} /></Fx></Rw>
        <Label x={1000} y={510} start={wf(scene, 0, 'round')} size={56} color={AMB} center={false}>round down</Label>
        <Label x={1000} y={270} start={wf(scene, 0, 'halve')} size={56} color={VIO} center={false}>halve each exponent</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={240} start={L2} size={60} weight={900} center>choices per prime (0 counts too)</Label>
        <Rw x={960} y={400} center gap={14}>
          <Fx at={wf(scene, 1, 'zero')}><Tk tex={T`4 \times 3 \times 2 = 24`} sz={84} c={OK} /></Fx>
        </Rw>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Dare to be square!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-double': SolDouble,
  'sol1-each': SolEach,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a squared n over the big number's box. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Will it', <span key="u" style={{ color: RED }}>fit?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <DT d="n" c={VIO} sz={110} />
        <span style={{ fontSize: 96, fontWeight: 900, color: C.ink }}>×</span>
        <DT d="n" c={VIO} sz={110} />
      </div>
      <div style={{ border: `8px dashed ${GRN}`, borderRadius: 28, padding: '28px 30px', background: '#fff' }}>
        <Tex tex={NUM} size={84} />
      </div>
      <div style={{ position: 'absolute', right: 0, top: 20, width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 74, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(10deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
