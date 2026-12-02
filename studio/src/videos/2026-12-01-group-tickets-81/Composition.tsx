import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { ease as easeM } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-group-tickets-81';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // adults
const VIO = C.violet; // children
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const GREY = '#c9cedb';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json: whisper words snapped to the WAV). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const A_ = gc('a');
const C_ = vc('c');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** One row built from parts, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; shake?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, shake = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const sh = shake ? Math.sin((f - start) * 1.7) * 10 * (1 - ease(f, start, 30)) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, 0) translateX(${sh}px) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Rect: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; fill?: string; r?: number }> = ({ x, y, w, h, start, end = INF, color, fill = 'transparent', r = 24 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, background: fill, borderRadius: r, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- persons, tags, receipt ----------
const KIND_COLOR = { a: GRN, c: VIO, g: GREY } as const;
type Kind = keyof typeof KIND_COLOR;
const AW = 60, AH = 130; // adult box
const Person: React.FC<{ x: number; y: number; kind: Kind; s?: number; scale?: number; color?: string }> = ({ x, y, kind, s = 1, scale = 1, color }) => {
  const k = kind === 'c' ? 0.72 : 1;
  const col = color ?? KIND_COLOR[kind];
  return (
    <svg width={AW * s} height={AH * s} viewBox={`0 0 ${AW} ${AH}`} style={{ position: 'absolute', left: x, top: y - AH * s, transform: `scale(${k * scale})`, transformOrigin: '50% 100%', overflow: 'visible' }}>
      <circle cx={30} cy={20} r={18} fill={col} />
      <rect x={8} y={44} width={44} height={86} rx={20} fill={col} />
    </svg>
  );
};

const Icon: React.FC<{ kind: 'a' | 'c'; h: number }> = ({ kind, h }) => (
  <svg width={h * 0.46} height={h} viewBox="0 0 60 130" style={{ transform: kind === 'c' ? 'scale(0.78)' : undefined, transformOrigin: '50% 100%', flexShrink: 0 }}>
    <circle cx={30} cy={20} r={18} fill={KIND_COLOR[kind]} />
    <rect x={8} y={44} width={44} height={86} rx={20} fill={KIND_COLOR[kind]} />
  </svg>
);

/** "Adult $12" / "Child $8" price tag; `to` swaps the price at a frame (old price struck, new price after an arrow). */
const PriceTag: React.FC<{ x: number; y: number; kind: 'a' | 'c'; price: number; start?: number; to?: { price: number; at: number }; end?: number }> = ({ x, y, kind, price, start = 0, to, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = KIND_COLOR[kind];
  const swapped = to && f >= to.at;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${col}`, borderRadius: 24, padding: '8px 28px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', ...fadeUp(f, start, 10), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Icon kind={kind} h={64} />
      <span style={{ color: col }}>{kind === 'a' ? 'Adult' : 'Child'}</span>
      <span style={{ textDecoration: swapped ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 5, opacity: swapped ? 0.55 : 1 }}>${price}</span>
      {to && swapped && <span style={{ color: OK, transform: `scale(${pop(f, to.at)})`, display: 'inline-block' }}>→ ${to.price}</span>}
    </div>
  );
};

const Receipt: React.FC<{ x: number; y: number; text: string; start?: number; hot?: number; size?: number }> = ({ x, y, text, start = 0, hot = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const isHot = f >= hot;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: '#fff', border: `5px dashed ${isHot ? RED : GREY}`, borderRadius: 14, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      🧾 {text}
    </div>
  );
};

// ---------- group of persons (steps through states, never tweens) ----------
type St = [number, number, number]; // [frame, adults, children]
const kindAt = (st: St, slot: number): 'a' | 'c' | null => (slot < st[1] ? 'a' : slot < st[1] + st[2] ? 'c' : null);
const Group: React.FC<{ x: number; y: number; s?: number; states: St[]; ring?: [number, number, number[]]; glow?: number; glowColor?: string }> = ({ x, y, s = 1, states, ring, glow = INF, glowColor = OK }) => {
  const f = useCurrentFrame();
  let cur = -1;
  states.forEach((st, i) => { if (f >= st[0]) cur = i; });
  if (cur < 0) return null;
  const pitch = 90 * s;
  const out = [];
  for (let slot = 0; slot < 14; slot++) {
    const k = kindAt(states[cur], slot);
    if (!k) continue;
    let idx = cur;
    while (idx > 0 && kindAt(states[idx - 1], slot) === k) idx--;
    const since = states[idx][0] + (idx === 0 ? slot : 0);
    if (f < since) continue;
    out.push(<Person key={slot} x={x + slot * pitch} y={y} kind={k} s={s} scale={Math.min(1.1, pop(f, since))} />);
  }
  const total = states[cur][1] + states[cur][2];
  return (
    <>
      {f >= glow && <div style={{ position: 'absolute', left: x - 18, top: y - AH * s - 14, width: total * pitch + 8, height: AH * s + 28, borderRadius: 24, background: 'rgba(33,196,93,0.14)', border: `5px solid ${glowColor}`, opacity: ease(f, glow, 10) }} />}
      {ring && f >= ring[0] && f < ring[1] && ring[2].map((sl) => (
        <div key={sl} style={{ position: 'absolute', left: x + sl * pitch - 8, top: y - AH * s - 12, width: AW * s + 16, height: AH * s + 24, border: `6px solid ${AMB}`, borderRadius: 20, opacity: ease(f, ring[0], 8) }} />
      ))}
      {out}
    </>
  );
};

// ---------- question card ----------
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = easeM(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 'inherit' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 130, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Adult tickets cost {mk(g(0), '12 dollars')} and child tickets cost {mk(g(1), '8 dollars')}. A group of {mk(g(2), '10 or more')} people gets {mk(g(3), '25% off the total')}. A group of adults and children paid {mk(g(4), 'exactly 81 dollars')}. {mk(g(5), 'How many different numbers of adults are possible?')}
    </div>
  );
};

const CHOICES = ['1', '2', '3', '4', '5'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; greenIdx?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, greenIdx = 3, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === greenIdx && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- table ----------
type Cell = [string, number];
type TRow = { cells: Cell[]; red?: number; green?: number; strike?: number };
const Tbl: React.FC<{ x: number; y: number; cols: number[]; colors?: string[]; headers: [string, number][]; rows: TRow[]; rowH?: number; hdrH?: number }> = ({ x, y, cols, colors = [], headers, rows, rowH = 80, hdrH = 90 }) => {
  const f = useCurrentFrame();
  const total = cols.reduce((a, b) => a + b, 0);
  const cx = (i: number) => x + cols.slice(0, i).reduce((a, b) => a + b, 0);
  return (
    <>
      {headers.map(([t, s], i) => f >= s && (
        <div key={i} style={{ position: 'absolute', left: cx(i), top: y, width: cols[i], height: hdrH - 14, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 10), whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={52} color={C.muted} />
        </div>
      ))}
      {rows.map((r, k) => {
        const first = Math.min(...r.cells.map((c) => c[1]));
        if (f < first) return null;
        const isRed = r.red !== undefined && f >= r.red;
        const isGreen = r.green !== undefined && f >= r.green;
        const ry = y + hdrH + k * rowH;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x - 12, top: ry, width: total + 24, height: rowH - 8, borderRadius: 18, boxSizing: 'border-box', background: isRed ? 'rgba(239,67,67,0.10)' : isGreen ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${isRed ? RED : isGreen ? OK : C.line}`, opacity: ease(f, first, 8) }} />
            {r.cells.map(([t, s], i) => f >= s && (
              <div key={i} style={{ position: 'absolute', left: cx(i), top: ry, width: cols[i], height: rowH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: colors[i] ?? C.ink, opacity: ease(f, s, 8) * (isRed && i > 0 ? 0.75 : 1), transform: `scale(${Math.min(1.08, pop(f, s))})` }}>{t}</div>
            ))}
            {r.strike !== undefined && f >= r.strike && <div style={{ position: 'absolute', left: x - 12, top: ry + (rowH - 8) / 2 - 5, width: (total + 24) * ease(f, r.strike, 12), height: 10, borderRadius: 5, background: RED }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const who = wd(scene, 0, 'who');
  return (
    <>
      <PriceTag x={100} y={250} kind="a" price={12} start={-10} />
      <PriceTag x={100} y={430} kind="c" price={8} start={-10} />
      <Receipt x={1330} y={330} text="Paid: $81" start={wd(scene, 0, 'eighty-one')} size={72} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i}>
          <Person x={760 + i * 85} y={450} kind="g" s={1} scale={1} />
          {f >= who + i * 3 && <div style={{ position: 'absolute', left: 760 + i * 85 + 8, top: 250, fontSize: 80, fontWeight: 900, color: VIO, transform: `scale(${pop(f, who + i * 3)})`, opacity: ease(f, who + i * 3, 6) }}>?</div>}
        </div>
      ))}
      <Chip x={960} y={600} center start={who} color={VIO} size={64}>Who could be in it?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wd(scene, 4, w));
  return (
    <>
      <PriceTag x={60} y={135} kind="a" price={12} />
      <PriceTag x={620} y={135} kind="c" price={8} />
      <Receipt x={1500} y={130} text="Paid: $81" />
      <QCard y={260} w={1800} sz={52} m={[wd(scene, 1, 'twelve'), wd(scene, 1, 'eight'), wd(scene, 2, 'ten'), wd(scene, 2, 'twenty-five'), wd(scene, 3, 'exactly'), wd(scene, 4, 'how')]} />
      <ChoiceRow x={60} y={700} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} />
    <ChoiceRow x={60} y={500} size={56} />
    <Chip x={60} y={660} start={wd(scene, 0, 'every')} color={VIO} soft size={56}>What we want: every possible number of adults</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: parity ----------
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = wd(scene, 2, 'discounted');
  const k = ease(f, flip, 14);
  const oddAt = wd(scene, 1, 'odd');
  return (
    <>
      <Receipt x={1500} y={110} text="Paid: $81" hot={wd(scene, 1, 'eighty-one')} />
      <Chip x={1690} y={230} center start={oddAt} color={RED} size={52} shake>odd</Chip>
      {/* the discount switch */}
      <div style={{ position: 'absolute', left: 60, top: 150, display: 'flex', alignItems: 'center', gap: 28, opacity: ease(f, wd(scene, 0, 'discount'), 10), transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flip) / 22)))})`, transformOrigin: '0 50%' }}>
        <div style={{ width: 130, height: 68, borderRadius: 34, background: k > 0.5 ? OK : GREY, position: 'relative', boxShadow: k > 0.5 ? '0 0 22px rgba(33,196,93,0.5)' : 'none' }}>
          <div style={{ position: 'absolute', top: 6, left: 6 + 62 * k, width: 56, height: 56, borderRadius: '50%', background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }} />
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: k > 0.5 ? OK : VIO, whiteSpace: 'nowrap' }}>{k > 0.5 ? 'discount: YES' : 'discount?'}</div>
      </div>
      <Label x={60} y={285} start={wd(scene, 0, 'without')} size={52}>Without it, full price:</Label>
      <PriceTag x={60} y={365} kind="a" price={12} start={wd(scene, 0, 'twelve')} />
      <PriceTag x={620} y={365} kind="c" price={8} start={wd(scene, 0, 'eight')} />
      <Chip x={60} y={490} start={wd(scene, 1, 'even')} color={GRN} size={48}>even</Chip>
      <Chip x={620} y={490} start={wd(scene, 1, 'even', 1)} color={GRN} size={48}>even</Chip>
      <EqSplit x={60} y={590} size={60} parts={[[T`\text{even}`, wd(scene, 1, 'even', 1)], [T`+\ \text{even} + \cdots`, wd(scene, 1, 'add')], [T`=\ \text{even}`, wd(scene, 1, 'even', 2)]]} />
      <Chip x={60} y={720} start={wd(scene, 2, 'ten')} color={VIO} soft size={56}>10 or more people</Chip>
    </>
  );
};

// ---------- solution 1: full price ----------
const Full: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const barOn = ease(f, 0, 12) * (1 - ease(f, L2 - 7, 7));
  return (
    <>
      <Receipt x={1500} y={110} text="Paid: $81" />
      <EqSplit x={60} y={135} size={64} parts={[[T`\text{pay} =`, wd(scene, 0, 'paid')], [T`\dfrac{3}{4}`, wd(scene, 0, 'three')], [T`\times\ \text{full price}`, wd(scene, 0, 'full')]]} />
      {f < L2 && (
        <div style={{ opacity: barOn }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 60 + i * 200, top: 330, width: 192, height: 96, borderRadius: 16, background: i < 3 ? 'rgba(12,194,129,0.28)' : '#e1e4ec', border: `5px solid ${i < 3 ? GRN : GREY}` }} />
          ))}
          <Label x={60 + 600 + 96} y={262} center start={0} size={52} color={C.muted}>25% off</Label>
        </div>
      )}
      <EqSplit x={60} y={300} size={64} parts={[[T`81 \div 3`, wd(scene, 1, 'eighty-one')], [T`= 27`, wd(scene, 1, 'twenty-seven')]]} />
      <EqSplit x={60} y={410} size={64} parts={[[T`27 \times 4`, wd(scene, 1, 'times')], [T`= 108`, wd(scene, 1, 'one')]]} />
      <Chip x={700} y={412} start={wd(scene, 1, 'full')} color={OK} soft size={52}>full price: $108</Chip>
      <EqSplit x={60} y={515} size={64} parts={[[T`12${A_}`, wd(scene, 2, 'twelve')], [T`+\ 8${C_}`, wd(scene, 2, 'eight')], [T`= 108`, wd(scene, 2, 'equals')]]} />
      <Chip x={880} y={523} start={wd(scene, 2, 'adults')} color={VIO} soft size={48}>
        <span style={{ color: GRN }}>a</span> = adults, <span style={{ color: VIO }}>c</span> = children
      </Chip>
      <Chip x={330} y={625} start={wd(scene, 3, 'four')} color={AMB} size={52}>÷ 4 ↓</Chip>
      <EqSplit x={60} y={705} size={64} parts={[[T`3${A_}`, wd(scene, 3, 'three')], [T`+\ 2${C_}`, wd(scene, 3, 'two')], [T`= 27`, wd(scene, 3, 'twenty-seven')]]} />
    </>
  );
};

// ---------- the pinned equation (list + check) and the table ----------
const TagBelow: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', top: 84, left: '50%', transform: `translateX(-50%) scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Pinned: React.FC<{ tags?: [number, number, number] }> = ({ tags }) => (
  <div style={{ position: 'absolute', left: 60, top: 120, display: 'flex', gap: 24, alignItems: 'flex-start' }}>
    {[
      [T`3${A_}`, tags ? tags[2] : INF, 'odd'],
      [T`+`, INF, ''],
      [T`2${C_}`, tags ? tags[0] : INF, 'even'],
      [T`=`, INF, ''],
      [T`27`, tags ? tags[1] : INF, 'odd'],
    ].map(([tex, at_, lab], i) => (
      <div key={i} style={{ position: 'relative' }}>
        <Tex tex={tex as string} size={64} />
        {(at_ as number) < INF && <TagBelow start={at_ as number} color={lab === 'even' ? GRN : AMB}>{lab}</TagBelow>}
      </div>
    ))}
  </div>
);

const TCOLS = [120, 300, 140];
const THEAD = (s: number): [string, number][] => [[T`a`, s], [T`27 - 3a`, s], [T`c`, s]];
const COLORS = [GRN, C.ink, VIO, C.ink];

const List: SceneComponent = ({ scene }) => {
  const r = (i: number, ws: [string, number][], vals: string[]): TRow => ({ cells: vals.map((v, k) => [v, ws[k][1]] as Cell) });
  const w = (i: number, word: string, nth = 0): number => wd(scene, i, word, nth);
  const rows: TRow[] = [
    r(0, [['', w(2, 'one')], ['', w(2, 'twenty-four')], ['', w(2, 'twelve')]], ['1', '24', '12']),
    r(0, [['', w(2, 'three')], ['', w(2, 'eighteen')], ['', w(2, 'nine')]], ['3', '18', '9']),
    r(0, [['', w(3, 'five')], ['', w(3, 'twelve')], ['', w(3, 'six')]], ['5', '12', '6']),
    r(0, [['', w(3, 'seven')], ['', w(3, 'six', 1)], ['', w(3, 'three')]], ['7', '6', '3']),
    r(0, [['', w(4, 'nine')], ['', w(4, 'zero')], ['', w(4, 'no')]], ['9', '0', '0']),
  ];
  return (
    <>
      <Receipt x={1500} y={110} text="Paid: $81" />
      <Pinned tags={[w(0, 'even'), w(0, 'odd'), w(0, 'odd', 1)]} />
      <Chip x={1000} y={330} start={w(1, 'odd')} color={VIO} soft size={56}>a is odd</Chip>
      <Chip x={1000} y={430} start={w(1, 'nine')} color={VIO} soft size={56}>3a ≤ 27 → a ≤ 9</Chip>
      <Tbl x={60} y={310} cols={TCOLS} colors={COLORS} headers={THEAD(w(1, 'list'))} rows={rows} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0): number => wd(scene, i, word, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const sizes = ['thirteen', 'twelve', 'eleven', 'ten', 'nine'].map((x, i) => w(0, x, i === 3 ? 1 : 0));
  const base: [string, string, string][] = [['1', '24', '12'], ['3', '18', '9'], ['5', '12', '6'], ['7', '6', '3'], ['9', '0', '0']];
  const people = ['13', '12', '11', '10', '9'];
  const adultsAt = ['one', 'three', 'five', 'seven'].map((x) => w(2, x));
  const rows: TRow[] = base.map((b, k) => ({
    cells: [...b.map((v) => [v, 0] as Cell), [people[k], sizes[k]] as Cell],
    red: k === 4 ? L2 : undefined,
    strike: k === 4 ? w(1, 'out') : undefined,
    green: k < 4 ? adultsAt[0] : undefined,
  }));
  const rowY = (k: number) => 310 + 90 + k * 80;
  return (
    <>
      <Receipt x={1500} y={110} text="Paid: $81" />
      <Pinned />
      <Tbl x={60} y={310} cols={[120, 290, 160, 380]} colors={COLORS} headers={[[T`a`, 0], [T`27 - 3a`, 0], [T`c`, 0], [T`\text{people} = a + c`, w(0, 'ten')]]} rows={rows} />
      <Chip x={1060} y={330} start={w(0, 'ten')} end={L3} color={VIO} soft size={56}>10 or more people</Chip>
      <Chip x={1060} y={rowY(4) + 6} start={w(1, 'nine')} end={L4} color={RED} size={52}>9 &lt; 10</Chip>
      <Chip x={1330} y={rowY(4) + 6} start={w(1, 'no')} color={RED} soft size={52} end={L4}>no children</Chip>
      {adultsAt.map((s, i) => {
        const t = ease(f, s, 16);
        const x = 100 + (1100 + i * 120 - 100) * t;
        const y = rowY(i) + 8 + (440 - rowY(i) - 8) * t;
        return f >= s && (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.2)', transform: `scale(${Math.min(1.1, pop(f, s))})` }}>
            {[1, 3, 5, 7][i]}
          </div>
        );
      })}
      <Win from={L4}>
        <ChoiceRow x={1020} y={560} size={56} greenAt={L4} />
        <FourBadge x={1450} y={750} start={L4} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const FourBadge: React.FC<{ x: number; y: number; start: number; v?: string }> = ({ x, y, start, v = '4' }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{v}</div>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0): number => wd(scene, i, word, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const states: St[] = [
    [w(1, 'nine'), 9, 0],
    [w(2, 'three'), 7, 3],
    [w(3, 'nine'), 9, 0],
    [w(3, 'seven'), 7, 3],
    [w(3, 'five'), 5, 6],
    [w(3, 'three'), 3, 9],
    [w(3, 'one'), 1, 12],
  ];
  const stepW = [w(3, 'nine'), w(3, 'seven'), w(3, 'five'), w(3, 'three'), w(3, 'one')];
  return (
    <>
      <Receipt x={1500} y={110} text="Paid: $81" />
      <PriceTag x={60} y={125} kind="a" price={12} to={{ price: 9, at: w(0, 'nine') }} />
      <PriceTag x={640} y={125} kind="c" price={8} to={{ price: 6, at: w(0, 'six') }} />
      <Chip x={1200} y={135} start={w(0, 'twenty-five')} color={AMB} size={52}>25% off</Chip>
      <EqSplit x={60} y={265} size={60} parts={[[T`9 \times 9`, w(1, 'cost')], [T`= 81`, w(1, 'eighty-one')]]} end={L5} />
      <Group x={90} y={560} states={states} ring={[w(2, 'two'), w(2, 'three'), [7, 8]]} />
      <Chip x={60} y={590} start={w(1, 'two')} end={L5} color={AMB} soft size={52}>2 adults → 3 children</Chip>
      <EqSplit x={60} y={715} size={60} parts={[[T`2 \times 9 = 18`, w(2, 'eighteen')]]} end={L4} />
      <EqSplit x={720} y={715} size={60} parts={[[T`3 \times 6 = 18`, w(2, 'three')]]} end={L4} />
      <Chip x={1330} y={725} start={w(2, 'one')} end={L4} color={OK} size={52}>+1 person</Chip>
      {/* L4: steps */}
      <Label x={60} y={680} start={stepW[0]} end={L5} size={52} color={C.muted}>adults</Label>
      {[9, 7, 5, 3, 1].map((v, i) => (
        <Label key={v} x={300 + i * 150} y={680} start={stepW[i]} end={L5} size={56} color={GRN} weight={900}>{v}{i < 4 ? ' →' : ''}</Label>
      ))}
      <Label x={60} y={755} start={stepW[0]} end={L5} size={52} color={C.muted}>group</Label>
      {[9, 10, 11, 12, 13].map((v, i) => (
        <Label key={v} x={300 + i * 150} y={755} start={stepW[i] + 4} end={L5} size={56} color={VIO} weight={900}>{v}{i < 4 ? ' →' : ''}</Label>
      ))}
      {/* L5 */}
      <EqSplit x={60} y={265} size={60} parts={[[T`9${A_} + 6${C_} = 81`, L5 + 4]]} end={INF} />
      <Chip x={720} y={270} start={w(4, 'threes')} color={VIO} soft size={52}>
        6<span style={{ color: VIO }}>c</span> is a multiple of 9 → <span style={{ color: VIO }}>c</span> comes in 3s
      </Chip>
      {/* L6 */}
      <Chip x={60} y={660} start={w(6, 'when')} color={GRN} size={52}>When to use it</Chip>
      <Chip x={60} y={745} start={w(6, 'discounted')} color={GRN} soft size={56}>discounted prices are whole numbers</Chip>
    </>
  );
};

// ---------- traps ----------
const TRAPS = [
  { l: 'E', v: '5' },
  { l: 'C', v: '3' },
  { l: 'A', v: '1' },
  { l: 'B', v: '2' },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0): number => wd(scene, i, word, nth);
  const starts = [0, at(scene, 2), at(scene, 3), at(scene, 4)];
  const ends = [at(scene, 2), at(scene, 3), at(scene, 4), INF];
  const vAt = [w(0, 'five'), w(2, 'three'), w(3, 'one'), w(4, 'two')];
  const hdr = (i: number) => (
    <Label x={540} y={150} start={starts[i]} size={64} color={RED} weight={900}>
      Choice {TRAPS[i].l}: <span style={{ opacity: ease(f, vAt[i], 8) }}>{TRAPS[i].v}</span>
    </Label>
  );
  // number line (card C)
  const x0 = 600, x1 = 1760, ly = 520;
  const ticks = [700, 1000, 1300, 1600];
  return (
    <>
      {TRAPS.map((t, i) => {
        if (f < starts[i]) return null;
        const active = f >= starts[i] && f < ends[i];
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: 140 + i * 185, width: 380, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: 80, fontWeight: 900, color: RED, opacity: (active ? 1 : 0.4) * ease(f, starts[i], 8), transform: `scale(${active ? 1 : 0.96})` }}>
            <span>{t.l}</span><span style={{ color: C.ink, opacity: ease(f, vAt[i], 8) }}>{t.v}</span>
          </div>
        );
      })}
      <Rect x={500} y={130} w={1380} h={720} start={0} color={RED} fill="#fff" />
      {/* E */}
      <Win from={0} to={ends[0]}>
        {hdr(0)}
        {[9, 7, 5, 3, 1].map((v, i) => (
          <Chip key={v} x={560 + i * 150} y={250} start={w(0, 'five') + i * 4} color={v === 9 ? RED : GRN} soft={v !== 9} size={56}>{v}</Chip>
        ))}
        <Chip x={540} y={390} start={w(0, 'children')} color={RED} soft size={52}>9 people, 0 children</Chip>
        <Chip x={540} y={500} start={w(1, 'discount')} color={RED} size={52}>9 &lt; 10: no discount</Chip>
        <EqSplit x={540} y={610} size={60} parts={[[T`\text{full price is even} \neq 81`, w(1, 'even')]]} />
      </Win>
      {/* C */}
      <Win from={starts[1]} to={ends[1]}>
        {hdr(1)}
        <Label x={540} y={250} start={w(2, 'ten')} size={52} color={C.muted}>group size</Label>
        {f >= w(2, 'ten') && (
          <div style={{ position: 'absolute', left: x0, top: ly - 5, width: (x1 - x0) * ease(f, w(2, 'ten'), 20), height: 10, borderRadius: 5, background: '#8d9ab3' }} />
        )}
        {ticks.map((tx, i) => f >= w(2, 'ten') + 8 + i * 3 && <div key={i} style={{ position: 'absolute', left: tx - 3, top: ly - 22, width: 6, height: 44, borderRadius: 3, background: '#8d9ab3' }} />)}
        <Label x={ticks[0]} y={ly + 34} center start={w(2, 'ten')} size={60} weight={900}>10</Label>
        <Rect x={ticks[0] + 24} y={ly - 40} w={x1 - ticks[0] - 24} h={80} start={w(2, 'more', 1)} color={RED} fill="rgba(239,67,67,0.18)" r={20} />
        <Label x={1250} y={ly - 130} center start={w(2, 'more', 1)} size={56} color={RED} weight={900}>more than 10</Label>
        {f >= w(2, 'ten', 2) && <div style={{ position: 'absolute', left: ticks[0] - 24, top: ly - 24, width: 48, height: 48, borderRadius: '50%', background: OK, transform: `scale(${pop(f, w(2, 'ten', 2))})`, boxShadow: '0 4px 12px rgba(33,196,93,0.5)' }} />}
        <Label x={1000} y={ly + 140} center start={w(2, 'counts')} size={56} color={OK} weight={900}>10 or more includes 10</Label>
      </Win>
      {/* A */}
      <Win from={starts[2]} to={ends[2]}>
        {hdr(2)}
        <Group x={600} y={430} s={0.7} states={[[w(3, 'ten'), 7, 3]]} />
        <Group x={600} y={555} s={0.7} states={[[w(3, 'bigger'), 5, 6]]} glow={w(3, 'groups', 1)} />
        <Group x={600} y={680} s={0.7} states={[[w(3, 'bigger') + 4, 3, 9]]} glow={w(3, 'count')} />
        <Group x={600} y={805} s={0.7} states={[[w(3, 'bigger') + 8, 1, 12]]} glow={w(3, 'too')} />
        <Label x={540} y={235} start={w(3, 'exactly')} end={w(3, 'bigger')} size={52} color={C.muted}>only this group size</Label>
        <Label x={540} y={235} start={w(3, 'bigger')} size={56} color={OK} weight={900}>bigger groups count too</Label>
      </Win>
      {/* B */}
      <Win from={starts[3]} to={ends[3]}>
        {hdr(3)}
        <EqSplit x={540} y={240} size={64} parts={[[T`2`, w(4, 'too')], [T`< 4`, w(4, 'four')]]} />
        {[[1, 12], [3, 9], [5, 6], [7, 3]].map(([a, c], k) => (
          <div key={k}>
            <Group x={600} y={420 + k * 120} s={0.6} states={[[w(4, 'found') + k * 5, a, c]]} />
            <Eq x={1400} y={375 + k * 120} start={w(4, 'eighty-one') + k * 5} tex={T`= \$81`} size={60} />
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- variant card (shared by variant and try2) ----------
const VarCard: React.FC<{ t?: number[] }> = ({ t = [0, 0, 0, 0, 0] }) => (
  <>
    <PriceTag x={60} y={140} kind="a" price={20} start={t[0]} />
    <PriceTag x={640} y={140} kind="c" price={12} start={t[1]} />
    <Chip x={60} y={300} start={t[2]} color={AMB} soft size={52}>12 or more: 25% off</Chip>
    <Receipt x={60} y={430} text="Paid: $141" start={t[3]} />
    <Label x={60} y={570} start={t[4]} size={60} weight={900}>How many different numbers of adults?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <VarCard t={[wd(scene, 0, 'twenty'), wd(scene, 0, 'twelve'), wd(scene, 0, 'twelve', 1), wd(scene, 1, 'one'), wd(scene, 1, 'how')]} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0): number => wd(scene, i, word, nth);
  const L6 = at(scene, 6);
  const flip = w(0, 'applies');
  const rows: TRow[] = [
    { cells: [['1', w(4, 'one')], ['42', w(4, 'forty-two')], ['14', w(4, 'fourteen')]] },
    { cells: [['4', w(4, 'four')], ['27', w(4, 'four') + 10], ['9', w(4, 'nine')]] },
    { cells: [['7', w(4, 'seven')], ['12', w(4, 'seven') + 10], ['4', w(4, 'four', 1)]], red: w(5, 'eleven', 1), strike: w(5, 'eleven', 1) + 4 },
  ];
  const withPeople: TRow[] = rows.map((r, k) => ({ ...r, cells: [...r.cells, [['15', '13', '11'][k], [w(5, 'fifteen'), w(5, 'thirteen'), w(5, 'eleven')][k]] as Cell] }));
  return (
    <>
      <Receipt x={1440} y={110} text="Paid: $141" />
      <PriceTag x={60} y={125} kind="a" price={20} to={{ price: 15, at: w(0, 'fifteen') }} />
      <PriceTag x={640} y={125} kind="c" price={12} to={{ price: 9, at: w(0, 'nine') }} />
      <Chip x={60} y={255} start={w(0, 'even')} color={GRN} size={48}>even</Chip>
      <Chip x={640} y={255} start={w(0, 'even') + 12} color={GRN} size={48}>even</Chip>
      <Chip x={1640} y={230} center start={w(0, 'odd')} color={RED} size={52} shake>odd</Chip>
      <Chip x={60} y={345} start={flip} color={OK} size={56}>discount: YES</Chip>
      <EqSplit x={1020} y={330} size={60} parts={[[T`15${A_}`, w(1, 'fifteen')], [T`+\ 9${C_}`, w(1, 'nine')], [T`= 141`, w(1, 'one')]]} />
      <Chip x={1530} y={410} start={w(2, 'three')} color={AMB} size={52}>÷ 3 ↓</Chip>
      <EqSplit x={1020} y={475} size={60} parts={[[T`5${A_}`, w(2, 'five')], [T`+\ 3${C_}`, w(2, 'three', 1)], [T`= 47`, w(2, 'forty-seven')]]} />
      <Tbl x={60} y={460} cols={[120, 300, 140, 260]} colors={COLORS} headers={[[T`a`, w(4, 'one')], [T`47 - 5a`, w(4, 'one')], [T`c`, w(4, 'one')], [T`\text{people}`, w(5, 'fifteen')]]} rows={f >= w(5, 'fifteen') - 1 ? withPeople : rows} />
      <Chip x={1020} y={565} start={w(3, 'only')} end={L6} color={VIO} size={52}>47 − 5a must split into 3s</Chip>
      <Chip x={1020} y={635} start={w(3, 'four')} end={L6} color={GRN} size={56}>a = 1, 4, 7</Chip>
      <Chip x={940} y={745} start={w(5, 'eleven', 1)} color={RED} size={52}>11 &lt; 12</Chip>
      <Win from={L6}>
        <FourBadge x={1350} y={670} start={L6} v="2" />
        <Label x={1350} y={790} center start={L6 + 6} size={56} color={OK} weight={900}>a = 1 or 4</Label>
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2, 0);
  const box = (y: number, start: number, children: React.ReactNode) => (
    <Win from={start} to={L3}>
      <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '24px 44px', fontSize: 60, fontWeight: 900, textAlign: 'center', lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
    </Win>
  );
  return (
    <>
      {box(180, wd(scene, 0, 'odd'), <>Even prices + odd total → <span style={{ color: GRN }}>the discount was used</span></>)}
      {box(480, wd(scene, 1, 'find'), <>Full price → whole-number pairs → <span style={{ color: VIO }}>check the size</span></>)}
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the show!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parity': Parity,
  'sol1-full': Full,
  'sol1-list': List,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): price tags, a receipt and grey "?" people. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Came', <span key="u" style={{ color: RED }}>Along?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {(['a', 'c'] as const).map((k) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: `5px solid ${KIND_COLOR[k]}`, borderRadius: 24, padding: '6px 22px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', alignSelf: 'flex-start' }}>
            <Icon kind={k} h={60} />
            <span style={{ color: KIND_COLOR[k] }}>{k === 'a' ? 'Adult' : 'Child'}</span>
            <span>${k === 'a' ? 12 : 8}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 370, top: 40, background: '#fff', border: `6px dashed ${GREY}`, borderRadius: 18, padding: '4px 30px', fontSize: 110, fontWeight: 900, transform: 'rotate(-3deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>$81</div>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i}>
          <Person x={10 + i * 90} y={530} kind="g" s={1.1} />
          <div style={{ position: 'absolute', left: 22 + i * 90, top: 350, fontSize: 80, fontWeight: 900, color: VIO }}>?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
