import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-free-item-or-percent';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frame of the LAST word of a phrase: numbers show here, never before they are spoken. */
const wl = (s: Scene, i: number, phrase: string, nth = 0) => wf(s, i, phrase, phrase.split(/[^a-z0-9']+/i).filter(Boolean).length - 1, 0, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const W = (t: string) => <span>{t}</span>;
// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- posters, price tags, orders ----------
const DCOL = [VIO, GRN];
const DTXT = [['3+ items:', 'cheapest free'], ['$100 or more:', '20% off']];
const Poster: React.FC<{ d: 0 | 1; x: number; y: number; w?: number; h?: number; sz?: number; start?: number; op?: number; on?: number }> = ({ d, x, y, w = 440, h = 230, sz = 50, start = -99, op = 1, on = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = f >= on && f < on + 26 ? Math.sin((Math.PI * (f - on)) / 26) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: DCOL[d], border: `6px solid ${DCOL[d]}`, borderRadius: 26, overflow: 'hidden', textAlign: 'center', fontSize: sz, fontWeight: 900, lineHeight: 1.22, whiteSpace: 'nowrap', opacity: op * ease(f, start, 8), transform: `scale(${Math.min(1.05, start < 0 ? 1 : pop(f, start)) * (1 + 0.05 * p)})`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: DCOL[d], color: '#fff', padding: '4px 0' }}>Deal {d + 1}</div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', background: '#fff', borderRadius: '0 0 20px 20px' }}>
        <div>{DTXT[d][0]}</div>
        <div style={{ color: DCOL[d] }}>{DTXT[d][1]}</div>
      </div>
    </div>
  );
};

type Stop = [number, number, number]; // frame the move starts, centre x, top y
/** A price tag. All tags are the same size: nothing about them can be measured. `free` strikes the price. */
const Tag: React.FC<{ v: number | string; path: Stop[]; start?: number; end?: number; w?: number; h?: number; size?: number; pulses?: number[]; free?: number; op?: number; dash?: boolean; word?: boolean }> = ({
  v, path, start = -99, end = INF, w = 180, h = 110, size = 60, pulses = [], free = INF, op = 1, dash = false, word = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let [, cx, y] = path[0];
  for (const [a, nx, ny] of path.slice(1)) {
    const p = ease(f, a, 20);
    cx += (nx - cx) * p;
    y += (ny - y) * p;
  }
  const pa = pulses.find((a) => f >= a && f < a + 26);
  const p = pa === undefined ? 0 : Math.sin((Math.PI * (f - pa)) / 26);
  const fr = ease(f, free, 10);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, opacity: op * ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${(start < 0 ? 1 : Math.min(1.1, pop(f, start))) * (1 + 0.14 * p)})` }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 20, background: dash ? 'transparent' : '#fff', border: `5px ${dash ? 'dashed' : 'solid'} ${p > 0.01 ? C.amber : dash ? '#8d9ab3' : LINE}`, boxShadow: dash ? 'none' : '0 5px 14px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: INK }}>
        <span style={{ opacity: 1 - 0.45 * fr }}>{typeof v === 'number' ? `$${v}` : v}</span>
      </div>
      {!dash && h > 90 && <div style={{ position: 'absolute', left: w / 2 - 7, top: 7, width: 14, height: 14, borderRadius: '50%', background: LINE }} />}
      {fr > 0 && <div style={{ position: 'absolute', left: w * 0.12, top: h / 2 - 4, width: w * 0.76 * fr, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-14deg)' }} />}
      {fr > 0 && word && <div style={{ position: 'absolute', left: -30, width: w + 60, top: h + 2, textAlign: 'center', fontSize: 50, lineHeight: '62px', fontWeight: 900, color: VIO, opacity: fr }}>FREE</div>}
    </div>
  );
};

/** One order: a shopping bag drawn round its tags. */
const Bag: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; handle?: boolean }> = ({ x, y, w, h, start, end = INF, color = INK, handle = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 26, background: `${color}1c`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {handle && <div style={{ position: 'absolute', left: w / 2 - 66, top: -36, width: 120, height: 30, boxSizing: 'border-box', border: `6px solid ${color}`, borderBottom: 'none', borderRadius: '60px 60px 0 0' }} />}
    </div>
  );
};

/** Left column of the solutions: both posters, each with the most it can save (shown when spoken). */
const Board: React.FC<{ save: [[number, number], [number, number]]; dim?: [number, number, 0 | 1][]; on?: [number, number]; tag?: string }> = ({ save, dim = [], on = [INF, INF], tag = 'max saved' }) => {
  const f = useCurrentFrame();
  return (
    <>
      {([0, 1] as const).map((d) => {
        const y = 150 + d * 345;
        const [v, a] = save[d];
        const op = 1 - 0.65 * Math.max(0, ...dim.filter(([, , k]) => k === d).map(([p, q]) => ease(f, p, 10) * (1 - ease(f, q, 10))));
        return (
          <div key={d}>
            <Poster d={d} x={60} y={y} op={op} on={on[d]} />
            {f >= a && <div style={{ position: 'absolute', left: 60, top: y + 240, width: 440, height: 74, borderRadius: 20, background: DCOL[d], color: '#fff', textAlign: 'center', fontSize: 50, lineHeight: '74px', fontWeight: 900, whiteSpace: 'nowrap', opacity: op, transform: `scale(${a < 0 ? 1 : Math.min(1.06, pop(f, a))})` }}>{tag}: ${v}</div>}
          </div>
        );
      })}
    </>
  );
};

const PRICES = [40, 35, 30, 25, 10];
const VPRICES = [60, 50, 25, 20, 15];
const WORD = ['forty', 'thirty five', 'thirty', 'twenty five', 'ten'];
const VWORD = ['sixty', 'fifty', 'twenty five', 'twenty', 'fifteen'];
/** Centre x of tag i in the row right of the board. */
const RX = (i: number) => 760 + 230 * i;

// ---------- question card, choices ----------
const Hl: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = INF, children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ w?: number; m?: number[] }> = ({ w = 1800, m = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 128, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, 0, 8) }}>
      A store has two deals, and <Hl on={m[3]}>each order can use only one</Hl> of them. <Hl on={m[1]}>Deal 1: buy 3 or more items and the cheapest one is free.</Hl> <Hl on={m[2]}>Deal 2: spend 100 dollars or more and get 20% off.</Hl> Ivan buys items <Hl on={m[0]}>priced 40, 35, 30, 25 and 10 dollars.</Hl> <Hl on={m[4]}>He may split them</Hl> into separate orders. What is <Hl on={m[5]}>the least he can pay</Hl>, in dollars?
    </div>
  );
};
const VAL = ['110', '112', '114', '119', '130'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, gap = 22, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', opacity: ease(f, start, 8), display: 'flex', gap }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? 0.85 + 0.15 * pop(f, greenAt) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: 1 - ease(f, end - 7, 7), transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 90 90">
      <path d="M16 16 L74 74 M74 16 L16 74" stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tI = wf(scene, 0, 'five items');
  return (
    <>
      <Poster d={0} x={190} y={160} w={720} h={300} sz={68} />
      <Poster d={1} x={1010} y={160} w={720} h={300} sz={68} start={wf(scene, 0, 'store')} />
      {PRICES.map((v, i) => <Tag key={v} v={v} w={230} h={140} size={76} path={[[0, 960 + (i - 2) * 290, 520]]} start={tI + i * 4} />)}
      <Label x={960} y={705} start={wf(scene, 0, 'which')} size={80} weight={900} color={VIO}>Which plan costs the least?</Label>
    </>
  );
};

// ---------- question / asked: card, choices, posters left and right, tags between ----------
const QX = (i: number) => 960 + (i - 2) * 172;
const QStage: React.FC<{ m?: number[]; pulses?: number[]; tagP?: number[]; on?: [number, number]; children?: React.ReactNode }> = ({ m, pulses, tagP = [], on = [INF, INF], children }) => (
  <>
    <QCard m={m} />
    <ChoiceRow x={960} y={486} gap={40} pulses={pulses} />
    <Poster d={0} x={60} y={590} on={on[0]} />
    <Poster d={1} x={1420} y={590} on={on[1]} />
    {children}
    {PRICES.map((v, i) => <Tag key={v} v={v} w={152} h={96} size={56} path={[[0, QX(i), 606]]} pulses={tagP[i] === undefined ? [] : [tagP[i]]} />)}
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5);
  const tOne = wf(scene, 4, 'each order'), tSplit = wf(scene, 4, 'split');
  return (
    <QStage
      m={[wf(scene, 1, 'priced'), wf(scene, 2, 'deal one'), wf(scene, 3, 'deal two'), tOne, wf(scene, 4, 'he may'), wf(scene, 5, 'the least')]}
      tagP={WORD.map((w) => wf(scene, 1, w, 0, 0, w === 'thirty' ? 1 : 0))}
      on={[wf(scene, 2, 'deal one'), wf(scene, 3, 'deal two')]}
      pulses={['ten', 'twelve', 'fourteen', 'nineteen', 'thirty'].map((w) => wf(scene, 6, `one hundred ${w}`))}>
      <Bag x={526} y={590} w={868} h={128} start={tOne} end={tSplit + 2} handle={false} />
      <Label x={960} y={738} start={wf(scene, 4, 'only one')} end={tSplit + 2} size={52}>1 order, 1 deal</Label>
      <Bag x={526} y={590} w={344} h={128} start={tSplit} end={L5} handle={false} />
      <Bag x={878} y={590} w={516} h={128} start={tSplit} end={L5} handle={false} />
      <Label x={698} y={738} start={tSplit} end={L5} size={52}>1 order</Label>
      <Label x={1136} y={738} start={tSplit} end={L5} size={52}>1 order</Label>
      <Label x={960} y={738} start={wf(scene, 5, 'the least')} size={60} weight={900} color={VIO}>least total?</Label>
    </QStage>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <QStage>
    <Chip x={745} y={738} center start={wl(scene, 0, 'one hundred forty')} color={INK} soft size={52}>total $140</Chip>
    <Chip x={1165} y={738} center start={wf(scene, 1, 'how much')} color={VIO} size={52}>saved: ?</Chip>
  </QStage>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1270} />
    <ChoiceRow x={695} y={628} />
    {PRICES.map((v, i) => <Tag key={v} v={v} w={170} h={100} size={58} path={[[0, 695 + (i - 2) * 200, 734]]} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ---------- solution 1: the most each deal can save ----------
const Deals: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const t28 = wl(scene, 2, 'twenty eight');
  const tO = wf(scene, 5, 'order those');
  const above: [string, number][] = [['0 above', wf(scene, 4, 'none')], ['1 above', wf(scene, 4, 'only one')], ['2 above', wf(scene, 5, 'two')]];
  const pul = [
    [wf(scene, 4, 'the forty'), wf(scene, 5, 'the forty')],
    [wf(scene, 4, 'the thirty five'), wf(scene, 5, 'the thirty five')],
    [wf(scene, 5, 'the thirty')], [], [],
  ];
  const slotY = 480;
  return (
    <>
      <Board save={[[30, wl(scene, 6, 'thirty')], [28, wl(scene, 2, 'twenty eight', 1)]]} dim={[[0, L[3], 0], [L[3], INF, 1]]} on={[L[3] + 10, wf(scene, 0, 'deal two')]} />
      <Bag x={640} y={180} w={1160} h={150} start={wf(scene, 1, 'everything')} end={L[3]} color={GRN} />
      <Label x={1220} y={345} start={wf(scene, 1, 'one order')} end={L[3]} size={56} color={GRN}>one order</Label>
      <EqSplit x={1220} y={500} center end={L[3]} size={84} parts={[[T`20\%`, wf(scene, 2, 'twenty percent')], [T`\times\ 140`, wl(scene, 2, 'one hundred forty')], [T`= 28`, t28]]} lastColor={GRN} />
      {/* the free item needs two pricier ones */}
      <Bag x={860} y={460} w={720} h={210} start={wf(scene, 3, 'the free item')} end={L[4]} color={VIO} />
      <Tag v="?" path={[[0, 1440, slotY]]} start={wf(scene, 3, 'the free item')} end={L[4]} free={wf(scene, 3, 'the free item') + 8} />
      <Tag v="?" path={[[0, 990, slotY]]} start={wf(scene, 3, 'two others')} end={L[4]} dash />
      <Tag v="?" path={[[0, 1200, slotY]]} start={wf(scene, 3, 'two others') + 6} end={L[4]} dash />
      <Label x={1095} y={slotY + 116} start={wf(scene, 3, 'two others')} end={L[4]} size={50}>both cost more</Label>
      {above.map(([t, a], i) => <Label key={t} x={RX(i)} y={318} start={a} end={tO} size={52} color={i < 2 ? RED : VIO}>{t}</Label>)}
      {[0, 1].map((i) => <Cross key={i} x={RX(i)} y={440} start={wf(scene, 4, 'neither') + i * 5} end={tO} />)}
      {/* 40, 35, 30 in one order */}
      <Bag x={860} y={460} w={720} h={210} start={tO} color={VIO} />
      {PRICES.map((v, i) => <Tag key={v} v={v} path={i < 3 ? [[0, RX(i), 200], [tO, 1000 + i * 220, slotY]] : [[0, RX(i), 200]]} pulses={pul[i]} free={i === 2 ? wf(scene, 5, 'is free') : INF} />)}
      <EqSplit x={1220} y={715} center size={76} parts={[[T`3 + 3 = 6`, wf(scene, 6, 'two orders')], [W('items, but only 5'), wf(scene, 6, 'of three', 1)]]} />
    </>
  );
};

const Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const t3 = wf(scene, 0, 'at least three'), t2 = wf(scene, 0, 'two are left');
  const tP = wf(scene, 1, 'two priciest');
  const E2 = wf(scene, 2, 'thirty');
  const tM = wf(scene, 2, 'minus thirty'), tA = wl(scene, 3, 'one hundred ten');
  return (
    <>
      <Board save={[[30, -99], [28, -99]]} dim={[[L[2], INF, 1]]} on={[wf(scene, 2, 'thirty'), INF]} />
      <Bag x={570} y={200} w={650} h={150} start={t3} end={E2} color={VIO} />
      <Bag x={1290} y={200} w={440} h={150} start={t2} end={E2} color={GRN} />
      {[0, 1, 2].map((i) => <Tag key={i} v="" path={[[0, 690 + i * 205, 220]]} start={t3 + i * 5} end={E2} dash />)}
      {[0, 1].map((i) => <Tag key={i} v="" path={[[0, 1410 + i * 200, 220]]} start={t2 + i * 5} end={E2} dash />)}
      {[0, 1].map((i) => <Tag key={i} v={PRICES[i]} path={[[0, 1410 + i * 200, 220]]} start={tP + i * 6} end={E2} />)}
      <Label x={895} y={365} start={t3} end={E2} size={54} color={VIO}>Deal 1: 3 or more</Label>
      <Label x={1510} y={365} start={t2} end={E2} size={54} color={GRN}>at most 2 left</Label>
      <EqSplit x={1220} y={510} center end={E2} size={88} parts={[[T`40 + 35`, tP], [T`= 75`, wl(scene, 1, 'seventy five')], [T`< 100`, wl(scene, 1, 'one hundred')]]} />
      <Chip x={1220} y={670} center start={wf(scene, 1, 'short of')} end={E2} color={RED} size={58}>Deal 2 can't fit too</Chip>
      <EqSplit x={838} y={190} size={100} parts={[[T`140`, wl(scene, 2, 'one hundred forty')], [T`- \ 30`, tM], [T`=\ `, tM + 8], [f < tA ? T`\text{?}` : T`110`, tM + 12]]} lastColor={f < tA ? VIO : OK} />
      <Label x={1220} y={400} start={wf(scene, 2, 'thirty')} end={tA} size={68} weight={900} color={VIO}>best saving: $30</Label>
      <Confetti x={1220} y={500} start={tA} seed={11} />
      <Badge x={1220} y={500} value="110" start={tA} size={250} />
      <ChoiceRow x={1220} y={690} size={56} gap={14} start={tA} greenAt={wl(scene, 4, 'choice a')} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: price the plans ----------
const RY = (i: number) => 234 + i * 96;
/** Small tags of one plan: the first `n` are in the order with the deal, the rest are bought at full price. */
const Mini: React.FC<{ y: number; n: number; start: number; end?: number; color: string; free?: number; freeAt?: number }> = ({ y, n, start, end, color, free, freeAt = INF }) => (
  <>
    <Bag x={1222} y={y} w={n * 119 + 15} h={86} start={start} end={end} color={color} handle={false} />
    {PRICES.map((v, i) => <Tag key={v} v={v} w={110} h={68} size={48} word={false} start={start} end={end} path={[[0, 1289 + i * 119 + (i >= n ? 24 : 0), y + 9]]} free={i === free ? freeAt : INF} />)}
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const a = [wf(scene, 1, 'the ten'), wf(scene, 1, 'the twenty five'), wf(scene, 1, 'the thirty')];
  const p = [wl(scene, 1, 'one hundred thirty'), wl(scene, 1, 'one hundred fifteen'), wl(scene, 1, 'one hundred ten')];
  const aD2 = wf(scene, 2, 'deal two');
  const tBoth = wf(scene, 4, 'both deals'), tLow = wl(scene, 4, 'one hundred ten');
  const out = wf(scene, 3, 'out of'), lose = wf(scene, 3, 'loses');
  const rows: [React.ReactNode, number, [string, number][]][] = [
    [<>Deal 1, <b style={{ color: VIO }}>$10 free</b></>, a[0], [[T`140 - 10`, a[0] + 10], [T`= 130`, p[0]]]],
    [<>Deal 1, <b style={{ color: VIO }}>$25 free</b></>, a[1], [[T`140 - 25`, a[1] + 10], [T`= 115`, p[1]]]],
    [<>Deal 1, <b style={{ color: VIO }}>$30 free</b></>, a[2], [[T`140 - 30`, a[2] + 10], [T`= 110`, p[2]]]],
    [<>Deal 2, <b style={{ color: GRN }}>all five</b></>, aD2, [[T`140 - 28`, wl(scene, 2, 'minus twenty eight')], [T`= 112`, wl(scene, 2, 'one hundred twelve')]]],
  ];
  return (
    <>
      <Card x={60} y={142} w={1130} h={572} start={0} color={LINE} />
      <Label x={100} y={160} center={false} start={wf(scene, 0, 'plans')} size={52} color={C.muted}>Plan</Label>
      <Label x={570} y={160} center={false} start={wf(scene, 0, 'pricing')} size={52} color={C.muted}>Ivan pays</Label>
      <Chip x={1540} y={300} center start={wf(scene, 0, 'what could')} end={L[1]} color={VIO} size={56}>Deal 1: free item?</Chip>
      {f >= tLow && <div style={{ position: 'absolute', left: 76, top: RY(2) - 8, width: 1098, height: 88, borderRadius: 20, background: 'rgba(33,196,93,0.20)', opacity: ease(f, tLow, 10) }} />}
      {rows.map(([t, s, eq], i) => (
        <div key={i}>
          <Label x={100} y={RY(i) + 6} center={false} start={s} size={52} weight={700}>{t}</Label>
          <EqSplit x={570} y={RY(i) - 8} parts={eq} size={62} lastColor={i === 2 && f >= tLow ? OK : INK} />
        </div>
      ))}
      <Label x={100} y={RY(4) + 6} center={false} start={tBoth} size={52} weight={700}>Both deals</Label>
      <Label x={570} y={RY(4) + 6} center={false} start={wf(scene, 4, "don't fit")} size={52} color={RED}>don't fit</Label>
      <Dot x={1125} y={RY(2) + 38} value="✓" start={wf(scene, 4, 'matches')} color={OK} size={74} />
      {/* which tags are in the order with the deal */}
      <Mini y={RY(0) - 8} n={5} start={a[0]} end={L[3]} color={VIO} free={4} freeAt={a[0] + 8} />
      <Mini y={RY(1) - 8} n={4} start={a[1]} end={L[3]} color={VIO} free={3} freeAt={a[1] + 8} />
      <Mini y={RY(2) - 8} n={3} start={a[2]} end={L[3]} color={VIO} free={2} freeAt={a[2] + 8} />
      <Mini y={RY(3) - 8} n={5} start={aD2} end={L[3]} color={GRN} />
      <Mini y={RY(2) - 8} n={3} start={tLow} color={VIO} free={2} freeAt={tLow} />
      {/* one tag leaves the 20% order (cross-fades with the four rows) */}
      <Win from={L[3] - 7} to={L[4]}>
        <Bag x={1222} y={250} w={646} h={100} start={-99} color={GRN} />
        <Label x={1545} y={362} start={-99} size={52} color={GRN}>20% off</Label>
        {PRICES.map((v, i) => <Tag key={v} v={v} w={110} h={76} size={48} path={i === 3 ? [[0, 1307 + i * 119, 262], [out, 1545, 480]] : [[0, 1307 + i * 119, 262]]} />)}
        <Label x={1545} y={568} start={lose} size={52} color={RED}>full price again</Label>
        <Label x={1545} y={650} start={wf(scene, 3, 'any other')} size={52} weight={900}>so he pays more</Label>
      </Win>
      <Chip x={960} y={730} center start={wf(scene, 5, 'when there')} color={VIO} size={54}>Only a few plans? Price them all.</Chip>
    </>
  );
};

// ---------- traps ----------
const TX = (i: number, n: number) => 560 + i * 200 + (i >= n ? 70 : 0);
const TrapPlan: React.FC<{ l: string; v: string; n: number; from: number; to?: number; tL: number; tV: number; tBag: number; tX: number; color?: string; free?: number; children: React.ReactNode }> = ({ l, v, n, from, to = INF, tL, tV, tBag, tX, color = GRN, free = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null; // a straight cut from card to card: a fade would blink
  return (
    <>
      <Card x={60} y={142} w={1800} h={690} start={-99} />
      <Chip x={110} y={240} start={tL} color={RED} size={64}>{l}{f >= tV ? ` ${v}` : ''}</Chip>
      {f >= tX && <div style={{ position: 'absolute', left: 104, top: 282, width: 250 * ease(f, tX, 10), height: 10, borderRadius: 5, background: INK, transform: 'rotate(-8deg)' }} />}
      <Bag x={450} y={210} w={n * 200 + 20} h={free < INF ? 210 : 150} start={tBag} color={color} />
      {PRICES.map((p, i) => <Tag key={p} v={p} path={[[0, TX(i, n), 230]]} free={i === 4 ? free : INF} />)}
      {color === GRN && <Label x={450 + n * 100 + 10} y={372} start={tBag} size={54} color={GRN}>20% off</Label>}
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const b = wf(scene, 0, 'deal two');
  const toC = wl(scene, 1, 'one hundred fourteen'); // card B stays until here, so its result is up 2 s
  const c = wf(scene, 1, 'left the ten');
  const d = wf(scene, 3, 'just the three');
  const e = wf(scene, 5, 'deal one');
  return (
    <>
      <TrapPlan l="B" v="112" n={5} from={0} to={toC} tL={wf(scene, 0, 'choice b')} tV={wl(scene, 0, 'one hundred twelve')} tBag={b} tX={wf(scene, 0, "but it's")}>
        <EqSplit x={960} y={490} center size={84} parts={[[T`140 - 28`, wf(scene, 0, 'all five')], [T`= 112`, wl(scene, 0, 'all five items')]]} />
        <EqSplit x={960} y={640} center size={84} parts={[[T`112 - 110`, wf(scene, 0, "it's close")], [T`= 2`, wf(scene, 0, 'two dollars')], [W('too much'), wf(scene, 0, 'two dollars') + 4]]} lastColor={RED} />
      </TrapPlan>
      <TrapPlan l="C" v="114" n={4} from={toC} to={L[3]} tL={toC} tV={toC} tBag={c} tX={wf(scene, 2, 'add the ten')}>
        <Label x={TX(4, 4)} y={360} start={c} size={54} color={RED}>full price</Label>
        <EqSplit x={960} y={490} center size={84} parts={[[T`20\%\text{ off }130`, wl(scene, 2, 'one hundred thirty')], [T`= 104`, wl(scene, 2, 'one hundred four')]]} />
        <EqSplit x={960} y={640} center size={84} parts={[[T`104 + 10`, wl(scene, 2, 'add the ten')], [T`= 114`, wl(scene, 2, 'add the ten') + 6]]} lastColor={RED} />
      </TrapPlan>
      <TrapPlan l="D" v="119" n={3} from={L[3]} to={L[5]} tL={wf(scene, 3, 'choice d')} tV={wl(scene, 3, 'one hundred nineteen')} tBag={d} tX={wf(scene, 4, 'other two')}>
        <Label x={(TX(3, 3) + TX(4, 3)) / 2} y={372} start={d + 10} size={54} color={RED}>full price</Label>
        <EqSplit x={960} y={462} center size={74} parts={[[T`40 + 35 + 30 = 105`, wl(scene, 4, 'one hundred five')]]} />
        <EqSplit x={960} y={580} center size={74} parts={[[T`20\%\text{ off }105`, wf(scene, 4, 'becomes')], [T`= 84`, wl(scene, 4, 'eighty four')]]} />
        <EqSplit x={960} y={698} center size={74} parts={[[T`84 + 35`, wl(scene, 4, 'thirty five')], [T`= 119`, wl(scene, 4, 'thirty five') + 8]]} lastColor={RED} />
      </TrapPlan>
      <TrapPlan l="E" v="130" n={5} from={L[5]} tL={wf(scene, 5, 'choice e')} tV={wl(scene, 5, 'one hundred thirty')} tBag={e} tX={wf(scene, 5, 'only the ten')} color={VIO} free={wf(scene, 5, 'all five')}>
        <EqSplit x={960} y={500} center size={84} parts={[[T`140 - 10`, wf(scene, 5, 'all five') + 10], [T`= 130`, wl(scene, 5, 'all five items')]]} />
        <Label x={960} y={650} start={wf(scene, 5, 'only the ten')} size={64} color={RED}>only $10 saved</Label>
      </TrapPlan>
    </>
  );
};

// ---------- variant ----------
const RULE = 'One deal per order. You may split the items.';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Poster d={0} x={290} y={150} w={620} h={260} sz={58} />
    <Poster d={1} x={1010} y={150} w={620} h={260} sz={58} />
    {VPRICES.map((v, i) => <Tag key={v} v={v} w={220} h={130} size={72} path={[[0, 960 + (i - 2) * 270, 450]]} start={wf(scene, 0, VWORD[i], 0, 0, v === 20 ? 1 : 0)} />)}
    <Label x={960} y={612} start={wf(scene, 0, 'same two')} size={54} weight={700}>{RULE}</Label>
    <Label x={960} y={710} start={wf(scene, 1, 'what is')} size={76} weight={900} color={VIO}>What is the least you can pay?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Poster d={0} x={100} y={150} w={560} h={240} sz={54} />
    <Poster d={1} x={710} y={150} w={560} h={240} sz={54} />
    {VPRICES.map((v, i) => <Tag key={v} v={v} w={200} h={120} size={66} path={[[0, 685 + (i - 2) * 240, 440]]} />)}
    <Label x={685} y={600} start={-99} size={52} weight={700}>{RULE}</Label>
    <Label x={685} y={700} start={-99} size={68} weight={900} color={VIO}>What is the least you can pay?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const go = wf(scene, 2, 'sixty');
  const t3 = wf(scene, 3, 'other three');
  const tPay = wf(scene, 4, 'so you pay');
  const X2 = [700, 910, 1260, 1470, 1680];
  const t25 = wl(scene, 1, 'twenty five');
  return (
    <>
      <Board tag="alone saves" save={[[25, t25], [34, wl(scene, 0, 'thirty four')]]} dim={[[0, L[1], 0], [L[1], L[2], 1]]} on={[L[1] + 4, wf(scene, 0, 'deal two')]} />
      <Bag x={640} y={180} w={1160} h={150} start={wf(scene, 0, 'everything')} end={L[1]} color={GRN} />
      <EqSplit x={1220} y={420} center end={L[1]} size={72} parts={[[T`60 + 50 + 25 + 20 + 15`, wf(scene, 0, 'full price')], [T`= 170`, wl(scene, 0, 'one hundred seventy')]]} />
      <EqSplit x={1220} y={560} center end={L[1]} size={72} parts={[[T`20\% \times 170`, wf(scene, 0, 'deal two')], [T`= 34`, wl(scene, 0, 'thirty four')]]} lastColor={GRN} />
      {/* deal 1 alone: 60, 50, 25 in one order */}
      <Bag x={640} y={180} w={700} h={210} start={wf(scene, 1, 'deal one')} end={go} color={VIO} />
      <Label x={1220} y={420} start={wf(scene, 1, 'third highest')} end={go} size={58} color={VIO}>the third-highest price</Label>
      {/* both deals */}
      <Bag x={585} y={180} w={440} h={210} start={go} color={GRN} />
      <Bag x={1145} y={180} w={650} h={210} start={t3} color={VIO} />
      {VPRICES.map((v, i) => <Tag key={v} v={v} path={[[0, RX(i), 200], [go, X2[i], 200]]} free={i === 4 ? wf(scene, 3, 'is free') : i === 2 && f < go ? t25 : INF} />)}
      <EqSplit x={1220} y={500} center end={L[3]} size={80} parts={[[T`60 + 50`, wf(scene, 2, 'sixty')], [T`= 110`, wl(scene, 2, 'one hundred ten')], [W('that’s 100 or more'), wf(scene, 2, 'so those')]]} lastColor={GRN} />
      <Label x={805} y={405} start={wl(scene, 3, 'twenty two')} size={56} color={GRN}>saves $22</Label>
      <Label x={1470} y={405} start={wf(scene, 3, 'is free')} size={56} color={VIO}>saves $15</Label>
      <EqSplit x={1220} y={500} center end={L[4]} size={76} parts={[[T`20\% \times 110`, L[3] + 2], [T`= 22`, wl(scene, 3, 'twenty two')]]} lastColor={GRN} />
      <EqSplit x={600} y={510} center={false} size={76} parts={[[T`22`, wl(scene, 4, 'twenty two')], [T`+ \ 15`, wl(scene, 4, 'plus fifteen')], [T`= 37`, wl(scene, 4, 'thirty seven')], [W('saved'), wf(scene, 4, 'saved')]]} />
      <EqSplit x={600} y={660} center={false} size={88} parts={[[T`170 - 37 =\ `, tPay], [f < L[5] ? T`\text{?}` : T`133`, tPay + 6]]} lastColor={f < L[5] ? VIO : OK} />
      <Confetti x={1600} y={650} start={L[5]} seed={7} />
      <Badge x={1600} y={650} value="133" start={L[5]} size={250} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const tC = wf(scene, 0, 'compare');
  const tW = wf(scene, 0, 'different ways');
  const plan = (y: number, n: number, color: string, free: number, save: string, s: number) => (
    <>
      <Bag x={150} y={y} w={n * 200 + 20} h={free < INF ? 210 : 150} start={s} color={color} />
      {n < 5 && <Bag x={840} y={y} w={420} h={210} start={s} />}
      {PRICES.map((v, i) => <Tag key={v} v={v} path={[[0, 260 + i * 200 + (i >= n ? 90 : 0), y + 20]]} start={s + i * 2} free={i === 2 ? free : INF} />)}
      <Label x={1520} y={y + 30} start={tC} size={60} color={color}>{n < 5 ? 'Deal 1' : 'Deal 2'}</Label>
      <Label x={1520} y={y + 100} start={tC} size={72} weight={900} color={color}>{save}</Label>
    </>
  );
  return (
    <>
      <Card x={60} y={142} w={1800} h={690} start={0} color={LINE} />
      {plan(230, 3, VIO, tW + 14, 'saves $30', tW)}
      {plan(560, 5, GRN, INF, 'saves $28', tW + 20)}
      <SignOff start={at(scene, 1)} text="Check before you buy!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-deals': Deals,
  'sol1-both': Both,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the two posters face to face and five loose tags. No bag, no total, nothing struck out.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'one', <span key="w" style={{ color: RED }}>wins?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Poster d={0} x={0} y={20} w={320} h={270} sz={40} />
      <Poster d={1} x={340} y={20} w={320} h={270} sz={40} />
      {PRICES.map((v, i) => <Tag key={v} v={v} w={180} h={112} size={66} path={[[0, i < 2 ? 220 + i * 220 : 110 + (i - 2) * 220, i < 2 ? 325 : 450]]} />)}
    </div>
  </ThumbFrame>
);
