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

export const SLUG = '2026-12-24-k-over-forty-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // exactly 2 digits
const GREY = '#87919d'; // stops too soon
const DGREY = '#6b7480'; // grey, dark enough for text
const VIO = C.violet; // runs to 3 digits
const BLU = C.blue; // whole hundredths, blocks, steps of k
const RED = C.red;
const INK = C.ink;
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const frac = (a: string | number, b: string | number) => T`\dfrac{${a}}{${b}}`;

// ---------- building blocks ----------
type Part = [React.ReactNode, number, string?];
/** Parts on one row (y = its middle), each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; gap?: number }> = ({ x, y, parts, size = 64, center, end = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translate(${center ? '-50%' : '0'}, -50%)`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: c ?? INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={c ?? INK} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', lineHeight: 1.25, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 54, color = INK, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out from `to` (so two groups sharing a frame cross-fade). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to + 8) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from - 1, 8) * (1 - ease(f, to, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.52, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(12,194,129,0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Number tiles in rows. `look` gives each tile's state at frame f. */
type Look = { bg?: string; bd?: string; col?: string; o?: number; dash?: boolean; pulse?: number };
type Grid = { n: number; cols: number; x: number; y: number; sx: number; sy: number; w: number; h: number };
const Tiles: React.FC<{ g: Grid; look?: (k: number, f: number) => Look; start?: number }> = ({ g, look, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(1, g.n).map((k) => {
        const { bg = '#fff', bd = LINE, col = INK, o = 1, dash, pulse = INF } = look ? look(k, f) : {};
        const p = f >= pulse && f < pulse + 26 ? Math.sin((Math.PI * (f - pulse)) / 26) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: g.x + ((k - 1) % g.cols) * g.sx, top: g.y + Math.floor((k - 1) / g.cols) * g.sy, width: g.w, height: g.h, boxSizing: 'border-box', borderRadius: 14, background: bg, border: `5px ${dash ? 'dashed' : 'solid'} ${bd}`, color: col, opacity: o * ease(f, start + k * 0.5, 8),
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, letterSpacing: k > 99 ? -3 : undefined, lineHeight: 1, fontWeight: 900, transform: `scale(${1 + 0.18 * p})`, zIndex: p > 0.01 ? 2 : undefined }}>{k}</div>
        );
      })}
    </>
  );
};
const on = (c: string): Look => ({ bg: c, bd: c, col: '#fff' });
const TWO_ROWS = (y: number): Grid => ({ n: 40, cols: 20, x: 84, y, sx: 88, sy: 84, w: 80, h: 76 });
const wins = (k: number) => k % 4 === 2;

/** "0." and its digit slots; '' = an empty slot. */
const Slots: React.FC<{ d: string[]; size?: number; color?: string; dots?: boolean; strike?: { i: number; at: number } }> = ({ d, size = 90, color = GRN, dots, strike }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: size * 0.1, fontSize: size, fontWeight: 900, lineHeight: 1.15, color: INK }}>
      <span>0.</span>
      {d.map((v, i) => {
        const cut = strike?.i === i ? ease(f, strike.at, 10) : 0;
        return (
          <span key={i} style={{ position: 'relative', width: size * 0.8, height: size * 1.15, boxSizing: 'border-box', textAlign: 'center', borderRadius: size * 0.14, border: `5px ${cut ? 'dashed' : 'solid'} ${cut ? GREY : color}`, background: '#fff', lineHeight: `${size * 1.15 - 10}px`, color: cut ? GREY : INK }}>
            {v}
            {cut > 0 && <span style={{ position: 'absolute', left: '-8%', top: '46%', height: 9, width: `${116 * cut}%`, background: RED, borderRadius: 5, transform: 'rotate(-38deg)' }} />}
          </span>
        );
      })}
      {dots && <span>…</span>}
    </span>
  );
};
const StopSign: React.FC<{ size: number; text?: string }> = ({ size, text = 'STOP' }) => {
  const pts = range(0, 7).map((i) => { const a = ((22.5 + 45 * i) * Math.PI) / 180; return `${Math.cos(a) * 96},${Math.sin(a) * 96}`; }).join(' ');
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ display: 'block', flex: 'none' }}>
      <polygon points={pts} fill={RED} stroke="#fff" strokeWidth={8} />
      <text textAnchor="middle" dominantBaseline="central" y={4} fontSize={text === '?' ? 130 : 54} fontWeight={900} fill="#fff">{text}</text>
    </svg>
  );
};
const At: React.FC<{ x: number; y: number; start?: number; end?: number; popIn?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, popIn, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${popIn ? pop(f, start) : 1})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28 }}>{children}</div>;
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1, m2 }) => {
  const f = useCurrentFrame();
  const mk = (a: number | undefined, c: React.ReactNode) => <span style={{ whiteSpace: 'nowrap' }}>{a === undefined ? c : <Mark on={a}>{c}</Mark>}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35, ...fadeUp(f, -4, 8) }}>
      For how many whole numbers <Tex tex="k" size={sz} /> {mk(m1, <>from 1 to 40</>)} does <Tex tex={frac('k', 40)} size={sz} /> have {mk(m2, <>exactly 2 digits</>)} after the decimal point?
    </div>
  );
};
const VAL = [4, 8, 10, 12, 16];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; gap?: number; size?: number; pulses?: number[]; greenAt?: number; trap?: (f: number) => number }> = ({ x, y, w = 172, gap = 18, size = 50, pulses = [], greenAt = INF, trap }) => {
  const f = useCurrentFrame();
  const cur = trap ? trap(f) : -1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {VAL.map((v, i) => {
        const a = pulses[i];
        const p = a !== undefined && f >= a && f < a + 26 ? Math.sin((Math.PI * (f - a)) / 26) : 0;
        const green = i === 2 && f >= greenAt;
        const red = i === cur;
        return (
          <div key={i} style={{ position: 'relative', width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: green ? GRN : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${green ? GRN : red ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 0', lineHeight: 1.3, fontSize: size, fontWeight: 800, opacity: trap && !red ? 0.4 : 1, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: green || red ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{v}
            {green && (
              <svg width={56} height={56} viewBox="0 0 54 54" style={{ position: 'absolute', right: -20, top: -28, transform: `scale(${pop(f, greenAt)})` }}>
                <circle cx={27} cy={27} r={25} fill={C.green} stroke="#fff" strokeWidth={4} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 1 + Math.floor(f / 20);
  return (
    <>
      <At x={860} y={310}>
        <span style={{ width: 150, textAlign: 'center' }}><Tex tex={frac(k, 40)} size={110} /></span>
        <Tex tex="=" size={110} />
        <Slots d={['', '', '']} size={130} color={LINE} dots />
      </At>
      <At x={1540} y={310} start={wf(scene, 0, 'how soon')} popIn><StopSign size={210} text="?" /></At>
      <Tiles g={TWO_ROWS(560)} look={(n) => (n === k ? on(VIO) : {})} />
    </>
  );
};

// ---------- question, asked, pause ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1800} sz={60} m1={wf(scene, 1, 'from one')} m2={wf(scene, 2, 'exactly two')} />
    <Tiles g={TWO_ROWS(470)} />
    <ChoiceRow x={330} y={690} w={220} gap={40} size={60} pulses={['four', 'eight', 'ten', 'twelve', 'sixteen'].map((w) => wf(scene, 3, w))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const cut = wf(scene, 1, "don't count");
  const both = (x: number, d: string[], a: number, b: number) => (
    <>
      <At x={x - 130} y={752} start={a} end={L1}><Slots d={d} size={88} /></At>
      <Label x={x + 60} y={720} start={b} end={L1} color={GRN}>2 digits</Label>
    </>
  );
  return (
    <>
      <QCard y={128} w={1800} sz={50} />
      <ChoiceRow x={496} y={362} />
      <Tiles g={{ ...TWO_ROWS(462), sy: 78, h: 70 }} />
      <Win>{both(480, ['1', '2'], wf(scene, 0, 'zero'), wf(scene, 0, 'two digits'))}</Win>
      <Win>{both(1380, ['0', '7'], wf(scene, 0, 'zero', 1), wf(scene, 0, 'does too'))}</Win>
      <At x={620} y={752} start={L1 + 1}><Slots d={['3', '0']} size={88} strike={{ i: 1, at: cut }} /></At>
      <Eq x={795} y={752} size={76} parts={[['=', wf(scene, 1, 'is just')], [<Slots key="s" d={['3']} size={88} color={GREY} />, wf(scene, 1, 'zero', 2)]]} gap={40} />
      <Label x={1210} y={720} start={wf(scene, 1, 'one digit')} color={DGREY}>1 digit</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1260} sz={50} />
    <ChoiceRow x={84} y={432} w={210} gap={40} />
    <Tiles g={{ n: 40, cols: 10, x: 64, y: 552, sx: 126, sy: 68, w: 116, h: 62 }} />
    <Countdown scene={scene} seconds={5} x={1620} y={500} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const DEC = ['', '025', '05', '075', '1', '125', '15', '175', '2']; // digits of k/40 after the point
const TW = 410, TX = (c: number) => 95 + c * 440;
/** One big tile: k/40 = its decimal. `lead` = the first digit shows, `tail` = the later digits show. */
const Big: React.FC<{ k: number; y: number; start?: number; lead: number; tail: number; glow?: number; green?: number }> = ({ k, y, start = -99, lead, tail, glow = INF, green = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [a, ...rest] = DEC[k].split('');
  const g = f >= green;
  return (
    <div style={{ position: 'absolute', left: TX((k - 1) % 4), top: y, width: TW, height: 184, boxSizing: 'border-box', borderRadius: 26, background: g ? '#dff7ee' : '#fff', border: `6px solid ${g ? GRN : LINE}`, opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', paddingLeft: 24, gap: 14, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900 }}>
      <Tex tex={frac(k, 40)} size={56} />
      <span style={{ opacity: ease(f, Math.min(lead, tail), 6), display: 'flex', alignItems: 'center' }}>
        <Tex tex="=" size={58} />
        <span style={{ marginLeft: 14 }}>0.</span>
        {f >= lead ? <span>{a}</span> : <span style={{ width: 40, height: 62, boxSizing: 'border-box', border: `4px dashed ${GREY}`, borderRadius: 8, margin: '0 2px' }} />}
        {rest.length > 0 && <span style={{ opacity: ease(f, tail, 6), background: f >= glow ? 'rgba(245,159,10,0.32)' : 'transparent', borderRadius: 10 }}>{rest.join('')}</span>}
      </span>
    </div>
  );
};
const CNT = [3, 2, 3, 1];
const CCOL = [VIO, GRN, VIO, DGREY];
const Counts: React.FC<{ y: number; starts: number[] }> = ({ y, starts }) => (
  <>{CNT.map((n, c) => <Label key={c} x={TX(c) + TW / 2} y={y} center start={starts[c]} size={58} color={CCOL[c]}>{n} {n === 1 ? 'digit' : 'digits'}</Label>)}</>
);

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d1 = wf(scene, 1, 'zero');
  const step = wf(scene, 1, 'each step');
  const add = wf(scene, 1, 'adds');
  const d = [d1, wf(scene, 2, 'zero point'), wf(scene, 2, 'zero point', 1), wf(scene, 2, 'zero point', 2)];
  return (
    <>
      <Eq x={100} y={205} parts={[['40', wf(scene, 0, 'forty')], [T`\times`, wf(scene, 0, 'times')], ['25', wf(scene, 0, 'twenty-five')], ['=', wf(scene, 0, 'is one')], ['1000', wf(scene, 0, 'one thousand')]]} />
      <Eq x={960} y={205} parts={[[frac(1, 40), wf(scene, 0, 'one over')], ['=', wf(scene, 0, 'is twenty')], [frac(25, 1000), wf(scene, 0, 'twenty-five', 1)], ['=', d1], ['0.025', d1, VIO]]} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[0, 1, 2].map((c) => {
          const x1 = TX(c) + TW / 2 + 12, x2 = TX(c + 1) + TW / 2 - 12, s = step + c * 8, p = ease(f, s, 14);
          return f < s ? null : (
            <g key={c}>
              <path d={`M ${x1} 424 Q ${(x1 + x2) / 2} 330 ${x2} 418`} pathLength={1} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
              {p > 0.95 && <polygon points={`${x2 + 4},428 ${x2 - 26},416 ${x2 - 6},398`} fill={C.amber} />}
            </g>
          );
        })}
      </svg>
      {[0, 1, 2].map((c) => <Label key={c} x={TX(c) + TW + 15} y={302} center start={add + c * 4} size={52} color="#b87400">+0.025</Label>)}
      {[1, 2, 3, 4].map((k) => <Big key={k} k={k} y={436} lead={d[k - 1]} tail={d[k - 1]} green={k === 2 ? wf(scene, 3, 'only k') : INF} />)}
      <Counts y={632} starts={[wf(scene, 3, 'three'), wf(scene, 3, 'two'), wf(scene, 3, 'three', 1), wf(scene, 3, 'one')]} />
      <Chip x={TX(1) + TW / 2} y={716} center start={wf(scene, 3, 'only k')} color={GRN} size={54}>only <Tex tex="k=2" size={56} /></Chip>
    </>
  );
};

const BOARD: Grid = { n: 40, cols: 4, x: 112, y: 141, sx: 170, sy: 68, w: 156, h: 58 };
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 3) + 30; // rows 1-2 -> whole board
  const jump = wf(scene, 0, 'jump');
  const a4 = wf(scene, 0, 'four'), a1 = wf(scene, 0, 'zero point');
  const tail = wf(scene, 1, 'stays'), glow = wf(scene, 1, 'everything');
  const rep = wf(scene, 1, 'repeats');
  const d = [0, 1, 2, 3].map((n) => wf(scene, 2, 'zero point', n));
  const blk = wf(scene, 4, 'in blocks'), win = wf(scene, 4, 'one winner');
  const ans = wf(scene, 5, 'ten');
  const arrow = (x: number, s: number, c: string) => f >= s && (
    <g opacity={ease(f, s, 8)}>
      <line x1={x} y1={346} x2={x} y2={346 + 106 * ease(f, s, 14)} stroke={c} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x - 17},${444} ${x + 17},${444} ${x},${474}`} fill={c} opacity={ease(f, s + 10, 5)} />
    </g>
  );
  return (
    <>
      <Win to={sw}>
        {[1, 2, 3, 4].map((k) => <Big key={k} k={k} y={148} lead={-99} tail={-99} glow={glow} green={k === 2 ? -99 : INF} />)}
        {[5, 6, 7, 8].map((k) => <Big key={k} k={k} y={488} start={jump} lead={d[k - 5]} tail={tail} glow={tail} green={k === 6 ? rep : INF} />)}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2, 3].map((c) => <g key={c}>{arrow(TX(c) + 66, a4, BLU)}{arrow(TX(c) + 232, a1, C.amber)}</g>)}
        </svg>
        {[0, 1, 2, 3].map((c) => (
          <div key={c}>
            <Label x={TX(c) + 90} y={368} start={a4} size={54} color={BLU}>+4</Label>
            <Label x={TX(c) + 258} y={368} start={a1} size={54} color="#b87400">+0.1</Label>
          </div>
        ))}
        <Counts y={690} starts={[rep, rep, rep, rep]} />
      </Win>
      <Win from={sw}>
        <Confetti x={1360} y={510} start={ans} seed={10} />
        {range(0, 9).map((r) => <div key={r} style={{ position: 'absolute', left: 104, top: 137 + r * 68, width: 682, height: 66, borderRadius: 18, background: 'rgba(60,131,246,0.22)', opacity: ease(f, blk + r * 3, 8) }} />)}
        <Tiles g={BOARD} look={(k) => (wins(k) && f >= win + Math.floor(k / 4) * 3 ? on(GRN) : k === 40 && f >= wf(scene, 3, 'forty') ? on(GREY) : {})} />
        <Eq x={1360} y={250} center size={84} end={blk + 8} parts={[[frac(40, 40), wf(scene, 3, 'forty over')], ['=', wf(scene, 3, 'is just')], ['1', wf(scene, 3, 'one', 1)]]} />
        <Label x={1360} y={380} center start={wf(scene, 3, 'no digits')} end={blk + 8} size={64} color={DGREY}>0 digits after the point</Label>
        <Chip x={1360} y={510} center start={wf(scene, 3, 'still out')} end={blk + 8} color={DGREY} size={60}>still out</Chip>
        <Label x={1360} y={180} center start={blk + 8} size={64} color={BLU}>blocks of 4</Label>
        <Label x={1360} y={272} center start={win} size={64} color={GRN}>1 winner in each block</Label>
        <Badge x={1360} y={490} value="10" start={ans} />
        <ChoiceRow x={904} y={690} w={168} greenAt={wf(scene, 5, 'choice')} />
        <Chime start={lineEnd(scene, 5)} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const RX = (h: number) => 210 + h * 150, RY = 600;
const Pin: React.FC<{ h: number; k: number; start: number; land: number; color: string }> = ({ h, k, start, land, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, land - 8, 14);
  const x = RX(h);
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      <At x={x} y={405}><Tex tex={frac(k, 40)} size={60} color={color} /></At>
      <div style={{ position: 'absolute', left: x - 4, top: 485, width: 8, height: (RY - 485) * p, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x - 15, top: RY - 15, width: 30, height: 30, borderRadius: '50%', background: color, transform: `scale(${Math.min(1.2, pop(f, land))})` }} />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 3) + 6;
  const L2 = at(scene, 2);
  const whole = wf(scene, 0, 'whole');
  const mult = wf(scene, 4, 'multiples');
  const res = wf(scene, 5, 'ten', 1);
  const pul: Record<number, number> = { 2: wf(scene, 5, 'two'), 6: wf(scene, 5, 'six'), 10: wf(scene, 5, 'ten', 2), 38: wf(scene, 5, 'thirty') };
  return (
    <>
      <Win to={sw}>
        <Eq x={960} y={190} center size={66} parts={[[W('2 digits or fewer'), wf(scene, 0, 'two digits')], ['=', wf(scene, 0, 'means')], [W('whole hundredths'), whole, GRN]]} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={RX(0)} y1={RY} x2={RX(10)} y2={RY} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {range(0, 10).map((h) => <line key={h} x1={RX(h)} y1={RY - 26} x2={RX(h)} y2={RY + 26} stroke={f >= whole + h * 2 ? GRN : INK} strokeWidth={f >= whole + h * 2 ? 12 : 8} strokeLinecap="round" />)}
          {range(0, 10).map((h) => <text key={h} x={RX(h)} y={RY + 78} textAnchor="middle" fontSize={52} fontWeight={800} fill={INK}>{h}</text>)}
        </svg>
        <Label x={960} y={710} center start={0} size={54} color={DGREY}>hundredths</Label>
        <Pin h={5} k={2} start={wf(scene, 1, 'two')} land={wf(scene, 1, 'five')} color={GRN} />
        <Pin h={2.5} k={1} start={wf(scene, 2, 'one')} land={wf(scene, 2, 'two')} color={VIO} />
        <Eq x={1110} y={345} size={58} end={L2 + 6} parts={[[frac(2, 40), wf(scene, 1, 'two')], ['=', wf(scene, 1, 'is five')], [W('5 hundredths'), wf(scene, 1, 'five'), GRN]]} />
        <Label x={1110} y={450} start={wf(scene, 1, 'every even')} end={L2 + 6} size={58} color={GRN}>even <Tex tex="k" size={58} />: on a mark</Label>
        <Eq x={1110} y={345} size={58} parts={[[frac(1, 40), L2 + 6], ['=', wf(scene, 2, 'is two')], [T`2\dfrac{1}{2}`, wf(scene, 2, 'two'), VIO], [W('hundredths'), wf(scene, 2, 'hundredths'), VIO]]} />
        <Label x={1110} y={450} start={wf(scene, 2, 'odd')} size={58} color={VIO}>odd <Tex tex="k" size={58} />: a half left over</Label>
      </Win>
      <Win from={sw}>
        <Tiles g={TWO_ROWS(140)} look={(k) => {
          if (k % 2) return { o: 1 - 0.75 * ease(f, wf(scene, 3, 'even'), 10) };
          if (k % 4 === 0 && f >= mult + k / 2) return on(GREY);
          if (wins(k) && f >= res) return { ...on(GRN), pulse: pul[k] };
          return f >= wf(scene, 3, 'even') ? { bd: BLU, bg: '#e3edff' } : {};
        }} />
        <Eq x={110} y={385} size={64} parts={[[W('even numbers:'), wf(scene, 3, 'even')], [W('20'), wf(scene, 3, 'twenty'), BLU]]} />
        <Label x={110} y={470} start={wf(scene, 3, 'some stop')} end={mult} size={58} color={DGREY}>some stop too soon</Label>
        <Eq x={1240} y={398} size={58} parts={[[frac(4, 40), wf(scene, 4, 'four over')], ['=', wf(scene, 4, 'is one')], [frac(1, 10), wf(scene, 4, 'one tenth')]]} />
        <Eq x={110} y={500} size={64} parts={[[W('multiples of 4:'), mult], [W('10'), wf(scene, 4, 'ten'), DGREY]]} />
        <Label x={1130} y={484} start={wf(scene, 4, 'one digit')} size={58} color={DGREY}>1 digit, or none</Label>
        <Eq x={960} y={646} center size={96} parts={[['20', wf(scene, 5, 'twenty'), BLU], ['-', wf(scene, 5, 'minus')], ['10', wf(scene, 5, 'ten'), DGREY], ['=', wf(scene, 5, 'is ten')], ['10', res, GRN]]} />
        <Chip x={960} y={724} center start={wf(scene, 6, 'when the list')} color={BLU} soft size={54}>Use it when the list is too long</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sB = wf(scene, 2, 'b'), sD = wf(scene, 3, 'd'), sE = wf(scene, 4, 'e'); // chip, tiles and story switch on the choice's letter
  const cur = f < sB ? 0 : f < sD ? 1 : f < sE ? 3 : 4;
  const tens: Record<number, number> = { 10: wf(scene, 0, 'ten'), 20: wf(scene, 0, 'twenty'), 30: wf(scene, 0, 'thirty'), 40: wf(scene, 0, 'forty') };
  const p2 = wf(scene, 1, 'two'), p6 = wf(scene, 1, 'six');
  const miss = wf(scene, 2, 'missed'), d20 = wf(scene, 3, 'twenty'), d40 = wf(scene, 3, 'forty');
  const letIn = wf(scene, 3, 'let in'), cut = wf(scene, 3, 'zero', 1) + 8, three = wf(scene, 5, 'three');
  const look = (k: number): Look => {
    if (cur === 0) {
      if (tens[k] && f >= tens[k]) return on(k % 20 === 0 && f >= wf(scene, 1, k === 20 ? 'zero point' : 'one') ? RED : C.amber);
      if (k === 2 && f >= p2) return { bg: '#dff7ee', bd: GRN, dash: true, pulse: p2 };
      if (k === 6 && f >= p6) return { bg: '#dff7ee', bd: GRN, dash: true, pulse: p6 };
      return {};
    }
    if (cur === 1) return k === 10 || k === 30 ? (f >= miss ? { bg: '#fff', bd: RED, col: RED, dash: true, pulse: wf(scene, 2, k === 10 ? 'ten' : 'thirty') } : on(GRN)) : wins(k) ? on(GRN) : {};
    if (cur === 3) return wins(k) ? on(GRN) : (k === 20 && f >= d20) || (k === 40 && f >= d40) ? on(RED) : {};
    const red = k % 2 !== 0 && k % 5 !== 0; // k/40 can't be simplified
    return red ? on(f >= three ? VIO : RED) : {};
  };
  const Y1 = 545, Y2 = 710;
  return (
    <>
      <ChoiceRow x={330} y={136} w={220} gap={40} size={56} trap={() => cur} />
      <Tiles g={TWO_ROWS(262)} look={look} />
      <Win to={sB}>
        <Label x={960} y={500} center start={wf(scene, 0, 'four')} end={at(scene, 1)} size={64}>only 4 numbers tried</Label>
        <Eq x={260} y={Y1} parts={[[frac(20, 40), wf(scene, 1, 'twenty')], ['=', wf(scene, 1, 'is zero')], ['0.5', wf(scene, 1, 'zero point'), RED], [W('1 digit'), wf(scene, 1, 'zero point') + 10, RED]]} gap={24} />
        <Eq x={1060} y={Y1} parts={[[frac(40, 40), wf(scene, 1, 'forty over')], ['=', wf(scene, 1, 'is one')], ['1', wf(scene, 1, 'one'), RED], [W('0 digits'), wf(scene, 1, 'one') + 10, RED]]} gap={24} />
        <Label x={960} y={Y2 - 36} center start={wf(scene, 1, 'numbers')} size={60} color={GRN}>2, 6 and more: skipped!</Label>
      </Win>
      <Win from={sB} to={sD}>
        <Eq x={600} y={480} size={68} parts={[[W('10 right ones'), sB, GRN], [W('but 2 missed'), miss, RED]]} />
        <Eq x={600} y={660} center size={76} parts={[[frac(1, 4), wf(scene, 2, 'one fourth')], ['=', wf(scene, 2, 'one fourth') + 6], [frac(10, 40), wf(scene, 2, 'one fourth') + 6, GRN]]} />
        <Eq x={1320} y={660} center size={76} parts={[[frac(3, 4), wf(scene, 2, 'three fourths')], ['=', wf(scene, 2, 'three fourths') + 6], [frac(30, 40), wf(scene, 2, 'three fourths') + 6, GRN]]} />
      </Win>
      <Win from={sD} to={sE}>
        <Eq x={600} y={480} size={68} parts={[[W('10 right ones'), sD, GRN], [W('plus 2 more'), letIn, RED]]} />
        <Eq x={260} y={Y1 + 57} size={56} gap={24} parts={[[frac(20, 40), d20], ['=', d20 + 5], ['0.5', d20 + 5, RED], [W('1 digit'), d20 + 10, RED]]} />
        <Eq x={1060} y={Y1 + 57} size={56} gap={24} parts={[[frac(40, 40), d40], ['=', d40 + 5], ['1', d40 + 5, RED], [W('0 digits'), d40 + 10, RED]]} />
        <At x={800} y={Y2 + 50} start={wf(scene, 3, 'zero point')}><Slots d={['5', '0']} size={88} color={RED} strike={{ i: 1, at: cut }} /></At>
        <Label x={990} y={Y2 + 16} start={cut} size={60} color={RED}>still 1 digit</Label>
      </Win>
      <Win from={sE}>
        <Eq x={960} y={490} center size={68} parts={[[W('16'), wf(scene, 4, 'sixteen'), RED], [W("fractions that can't be simplified"), wf(scene, 4, 'fractions')]]} />
        <Eq x={960} y={632} center size={70} parts={[[frac(1, 40), wf(scene, 4, 'one over')], ['=', at(scene, 5)], ['0.025', at(scene, 5), VIO]]} />
        <Label x={960} y={735} center start={three} size={62} color={VIO}>every one: 3 digits</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
    <div style={{ position: 'absolute', left: 60, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35 }}>
      <Tex tex={frac('k', 200)} size={sz} />, for every whole number <Tex tex="k" size={sz} /> from 1 to 100
      <div style={{ marginTop: 14 }}>How many have exactly 2 digits after the decimal point?</div>
    </div>
);
const VFig: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <At x={x} y={y}>
    <Tex tex={frac('k', 200)} size={s * 0.85} />
    <Tex tex="=" size={s * 0.85} />
    <Slots d={['', '']} size={s} />
    <StopSign size={s * 1.4} text="?" />
  </At>
);
const Variant: SceneComponent = () => (
  <>
    <VCard w={1800} sz={62} />
    <VFig x={960} y={640} s={140} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1260} sz={54} />
    <VFig x={690} y={680} s={120} />
    <Countdown scene={scene} seconds={5} x={1620} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const even = wf(scene, 0, 'even'), odd = wf(scene, 1, 'odd'), mult = wf(scene, 2, 'multiples'), ans = wf(scene, 4, 'forty');
  const X = 1090;
  return (
    <>
      <Confetti x={1700} y={730} start={ans} seed={45} />
      <Tiles g={{ n: 100, cols: 10, x: 50, y: 136, sx: 99, sy: 68, w: 93, h: 61 }} look={(k) => {
        if (k % 2) return { o: 1 - 0.7 * ease(f, odd, 10), col: INK };
        if (k % 20 === 0 && f >= mult + k / 5) return on(GREY);
        return f >= ans ? on(GRN) : f >= even ? { bg: '#e3edff', bd: BLU } : {};
      }} />
      <Eq x={X} y={202} size={56} parts={[[frac(2, 200), wf(scene, 0, 'two')], ['=', wf(scene, 0, 'is one')], [frac(1, 100), wf(scene, 0, 'one hundredth')]]} />
      <Eq x={X} y={312} size={60} parts={[[W('even numbers:'), even], [W('50'), wf(scene, 0, 'fifty'), BLU]]} />
      <Label x={X} y={350} start={wf(scene, 1, 'needs')} size={54} color={VIO}>odd: needs a 3rd digit</Label>
      <Eq x={X} y={514} size={56} parts={[[frac(20, 200), wf(scene, 2, 'twenty')], ['=', wf(scene, 2, 'is one')], [frac(1, 10), wf(scene, 2, 'one tenth')]]} />
      <Eq x={X} y={628} size={60} parts={[[W('multiples of 20:'), mult], [W('5'), wf(scene, 2, 'five'), DGREY]]} />
      <Eq x={X} y={745} size={84} parts={[['50', wf(scene, 3, 'fifty'), BLU], ['-', wf(scene, 3, 'minus')], ['5', wf(scene, 3, 'five'), DGREY], ['=', wf(scene, 3, 'makes')]]} />
      <Badge x={1600} y={735} value="45" start={ans} size={150} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), away = wf(scene, 1, 'take away'), off = wf(scene, 2, 'keep') - 6;
  const place = wf(scene, 2, 'which place');
  const box = (x: number, name: string, c: string, hot: boolean) => (
    <>
      <div style={{ position: 'absolute', left: x - 70, top: 145, width: 140, height: 160, boxSizing: 'border-box', borderRadius: 22, border: `8px solid ${c}`, background: hot ? '#dff7ee' : '#fff' }} />
      <Label x={x} y={318} center start={-99} size={54} color={c === GRN ? GRN : DGREY}>{name}</Label>
    </>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 520, top: 120, fontSize: 170, fontWeight: 900, lineHeight: 1.15 }}>0.</div>
      {box(780, 'tenths', GREY, false)}
      {box(1090, 'hundredths', GRN, f >= place)}
      <At x={1330} y={225} start={wf(scene, 0, 'two digits')} popIn><StopSign size={190} /></At>
      <Chip x={600} y={430} center start={wf(scene, 0, 'whole hundredths')} color={GRN} size={58}>whole hundredths ✓</Chip>
      <Chip x={1320} y={430} center start={wf(scene, 0, 'not')} color={RED} soft size={58}>whole tenths ✗</Chip>
      {f >= L1 && range(0, 19).map((i) => {
        const p = i % 2 ? ease(f, away + i, 12) : 0;
        return <div key={i} style={{ position: 'absolute', left: 264 + i * 70, top: 580 + p * 26, width: 60, height: 60, borderRadius: 12, background: i % 2 ? (p > 0.5 ? GREY : GRN) : GRN, opacity: ease(f, L1 + i, 8) * (1 - 0.65 * p) }} />;
      })}
      <Eq x={960} y={742} center size={80} parts={[['20', wf(scene, 1, 'hundredths'), GRN], ['-', away], ['10', away + 4, DGREY], [W('(too soon)'), wf(scene, 1, 'too soon'), DGREY]]} />
      <SignOff start={off} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': First,
  'sol1-blocks': Blocks,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fraction, two slots, a stop sign. No count, no board, no even/odd hint.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Does', <span key="h" style={{ color: RED }}>0.50</span>, 'Count?']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Tex tex={frac('k', 40)} size={115} /><Tex tex="=" size={115} /><Slots d={['', '']} size={135} /></div>
      <div style={{ marginRight: 25 }}><StopSign size={210} /></div>
    </div>
  </ThumbFrame>
);
