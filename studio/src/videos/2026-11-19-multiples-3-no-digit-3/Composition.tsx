import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-multiples-3-no-digit-3';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const MUT = '#8a91a0';
const TEAM = [GRN, VIO, AMB]; // remainder 0, 1, 2

// ---------- timing from the WAVs ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate by character share of the voiced time). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i. */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- small building blocks ----------
const oo = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 7, 7));

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: oo(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: oo(f, start, end) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; size?: number; color?: string; border?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, size = 48, color = C.ink, border, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '18px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.25, color, textAlign: center ? 'center' : 'left', border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: oo(f, start, end) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: oo(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = { n: React.ReactNode; t: number; label?: string; lt?: number; color?: string };
/** A row built piece by piece; a piece can carry a small label under it. */
const Build: React.FC<{ x: number; y: number; parts: Part[]; end?: number; gap?: number }> = ({ x, y, parts, end = INF, gap = 24 }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0].t) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => (
        <div key={i} style={{ position: 'relative', opacity: ease(f, p.t, 8), transform: `translateY(${(1 - ease(f, p.t, 10)) * 14}px)` }}>
          {p.n}
          {p.label !== undefined && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 86, textAlign: 'center', fontSize: 44, fontWeight: 900, color: p.color ?? MUT, opacity: ease(f, p.lt ?? p.t, 8) }}>{p.label}</div>
          )}
        </div>
      ))}
    </div>
  );
};
const tx = (tex: string, color: string = C.ink, size = 64) => <Tex tex={tex} size={size} color={color} />;

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Tally: React.FC<{ x: number; y: number; start: number; end?: number; big: string; label?: string; color?: string; size?: number }> = ({ x, y, start, end = INF, big, label, color = C.ink, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 260, boxSizing: 'border-box', textAlign: 'center', background: C.card, borderRadius: 26, padding: '10px 10px 14px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', transform: `scale(${pop(f, start)})`, opacity: oo(f, start, end) }}>
      <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.1, color, whiteSpace: 'nowrap' }}>{big}</div>
      {label && <div style={{ fontSize: 38, fontWeight: 800, color: MUT, lineHeight: 1.15 }}>{label}</div>}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the multiples board ----------
const BX = 120, BY = 150, PX = 133, PY = 88, TW = 125, TH = 80;
const NUMS = range(66).map((i) => 3 * (i + 1));
const pos = (n: number) => { const i = n / 3 - 1; return { x: BX + (i % 11) * PX, y: BY + Math.floor(i / 11) * PY }; };
const ctr = (n: number) => { const p = pos(n); return { x: p.x + TW / 2, y: p.y + TH / 2 }; };

type Stk = { n: number; t: number; two?: boolean };
type Mk = { n: number; t: number; end?: number; color?: string };
const digits = (n: number | string, dg: string, on: boolean) =>
  String(n).split('').map((ch, i) => (on && ch === dg ? <span key={i} style={{ color: AMB, textShadow: '0 0 12px rgba(245,165,36,0.95)' }}>{ch}</span> : <span key={i}>{ch}</span>));

const Board: React.FC<{ strikes?: Stk[]; marks?: Mk[]; dg?: string; green?: number; start?: number; end?: number; pulse?: { ns: number[]; t: number } }> = ({ strikes = [], marks = [], dg = '3', green, start = 0, end = INF, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: oo(f, start, end) }}>
      {NUMS.map((n) => {
        const p = pos(n);
        const st = strikes.find((s) => s.n === n && !s.two);
        const st2 = strikes.find((s) => s.n === n && s.two);
        const struck = !!st && f >= st.t;
        const gOn = green !== undefined && f >= green && !struck;
        const m = marks.find((k) => k.n === n && f >= k.t && f < (k.end ?? INF));
        const bump = pulse && pulse.ns.includes(n) && f >= pulse.t && f < pulse.t + 26 ? Math.sin(((f - pulse.t) / 26) * Math.PI) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: p.x, top: p.y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 800, color: struck ? '#9a8f8f' : C.ink, background: struck ? '#fdeeee' : gOn ? '#d6f5e5' : '#fff', border: m ? `6px solid ${m.color ?? AMB}` : gOn ? `3px solid ${C.green}` : '2px solid #e3e6ee', boxShadow: '0 2px 8px rgba(30,40,80,0.06)', transform: `scale(${1 + 0.16 * bump + (m ? 0.05 : 0)})`, zIndex: m || bump ? 2 : 1 }}>
            {digits(n, dg, struck)}
            {struck && st && <div style={{ position: 'absolute', left: 6, top: TH / 2 - 5, width: (TW - 12) * ease(f, st.t, 10), height: 10, borderRadius: 5, background: RED }} />}
            {st2 && f >= st2.t && <div style={{ position: 'absolute', left: 6, top: TH / 2 + 12, width: (TW - 12) * ease(f, st2.t, 10), height: 8, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

const Ghost: React.FC<{ x: number; y: number; n: string; start: number; end?: number; ok?: boolean }> = ({ x, y, n, start, end = INF, ok = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = ok ? C.green : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 800, color: ok ? C.ink : '#b88', background: '#fff', border: `4px dashed ${col}`, transform: `scale(${pop(f, start)})`, opacity: oo(f, start, end) }}>
      {n}
      <div style={{ position: 'absolute', right: -16, top: -18 }}>{ok ? <Tick x={0} y={0} start={start + 4} size={44} /> : <Cross x={0} y={0} start={start + 4} size={44} />}</div>
    </div>
  );
};

type SItem = { k: 'n' | 'h' | 'g'; s: string; t: number; end?: number };
/** A horizontal strip of numbers joined by "+30" hops. */
const Strip: React.FC<{ x: number; y: number; items: SItem[]; dg?: string }> = ({ x, y, items, dg = '3' }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <>
      {items.map((it, i) => {
        const w = it.k === 'h' ? 112 : 36 + 31 * it.s.length;
        const left = cx;
        cx += w + (it.k === 'h' ? 0 : 6);
        if (f < it.t || f >= (it.end ?? INF)) return null;
        return (
          <div key={i} style={{ position: 'absolute', left, top: y, width: w, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: it.k === 'h' ? 40 : 54, fontWeight: 800, color: it.k === 'h' ? VIO : it.k === 'g' ? '#b88' : C.ink, background: it.k === 'h' ? 'transparent' : '#fff', border: it.k === 'n' ? '3px solid #f1c9c9' : it.k === 'g' ? `3px dashed ${RED}` : 'none', borderRadius: 14, opacity: oo(f, it.t, it.end ?? INF), transform: `translateY(${(1 - ease(f, it.t, 10)) * 12}px)` }}>
            {it.k === 'h' ? it.s : digits(it.s, dg, true)}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ dg?: string }> = ({ dg = '3' }) => (
  <Card x={120} y={190} w={1130} start={0} size={72} border={dg === '7' ? VIO : undefined}>
    How many multiples of 3 from 1 to 200 have no digit <span style={{ color: RED }}>{dg}</span>?
  </Card>
);

const CH = ['13', '52', '53', '54', '66'];
const ChoiceRow: React.FC<{ x?: number; y?: number; lit?: number[]; win?: number; from?: number }> = ({ x = 120, y = 470, lit = [], win, from = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: ease(f, from, 10) }}>
      {CH.map((c, i) => {
        const l = lit[i];
        const bump = l !== undefined && f >= l && f < l + 26 ? Math.sin(((f - l) / 26) * Math.PI) : 0;
        const isWin = win !== undefined && f >= win && i === 2;
        return (
          <div key={i} style={{ background: isWin ? C.green : '#fff', color: isWin ? '#fff' : C.ink, border: bump > 0 ? `4px solid ${VIO}` : '4px solid transparent', borderRadius: 18, padding: '10px 24px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * bump + (isWin ? 0.08 * Math.min(1, (f - win!) / 6) : 0)})` }}>
            <span style={{ color: isWin ? '#fff' : MUT, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t66 = wf(scene, 0, 'sixty-six', 0);
  const stop = wf(scene, 0, 'stop there', 0);
  return (
    <>
      <Board start={0} />
      <Chip x={1010} y={52} center start={2} color={VIO} soft size={42}>multiples of 3 up to 200</Chip>
      <Tally x={1620} y={200} start={t66} big="66" label="multiples" color={GRN} />
      <Cross x={1620 + 260 - 52} y={200 - 34} start={stop} size={76} />
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow lit={['choice a', 'b is', 'c is', 'd is', 'e is'].map((p) => wf(scene, 1, p, 0) + 0)} />
  </>
);

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const cardY = 710;
  return (
    <>
      <Board strikes={[{ n: 36, t: w(1, 'thirty-six') }, { n: 135, t: w(1, 'one hundred thirty-five') }]}
        marks={[{ n: 12, t: w(0, 'twelve'), color: C.green }, { n: 42, t: w(0, 'forty-two'), color: C.green }]} />
      <Card x={120} y={cardY} w={250} h={100} start={w(0, 'twelve')} size={50} border={C.green} center>12 <span style={{ color: C.green }}>✓ in</span></Card>
      <Card x={400} y={cardY} w={250} h={100} start={w(0, 'forty-two')} size={50} border={C.green} center>42 <span style={{ color: C.green }}>✓ in</span></Card>
      <Card x={680} y={cardY} w={300} h={100} start={w(1, 'thirty-six')} size={50} border={RED} center>{digits(36, '3', true)} <span style={{ color: RED }}>✗ out</span></Card>
      <Card x={1010} y={cardY} w={350} h={100} start={w(1, 'one hundred thirty-five')} size={50} border={RED} center>{digits(135, '3', true)} <span style={{ color: RED }}>✗ out</span></Card>
      <Card x={1620} y={170} w={260} start={w(0, 'any number')} size={44} border={RED} center>Has a 3?<br />Out!</Card>
      <Card x={1620} y={400} w={260} start={w(1, 'we count')} size={44} border={GRN} center>Count the survivors</Card>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard dg="7" />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const SolAll: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const last = pos(198);
  return (
    <>
      <Board start={0} marks={[{ n: 198, t: w(1, 'one hundred ninety-eight'), end: at(scene, 1, 0.8), color: GRN }]} />
      <Chip x={120} y={715} start={w(0, 'count every')} end={at(scene, 1)} color={GRN} soft size={46}>1. Count all &nbsp; 2. Cross out the 3s</Chip>
      <Build x={120} y={705} parts={[
        { n: tx(T`3 \times 66`), t: w(1, 'three times', 0) },
        { n: tx(T`= 198`), t: w(1, 'one hundred ninety-eight', 0) },
      ]} />
      <Ghost x={last.x + PX} y={last.y} n="201" start={w(1, 'two hundred one', 0)} />
      <Label x={last.x + PX + TW / 2} y={last.y + TH + 18} start={w(1, 'too big', 0)} size={40} color={RED}>too big</Label>
      <Tally x={1620} y={170} start={w(1, 'so sixty-six', 0)} big="66" label="multiples" color={GRN} />
    </>
  );
};

const ONES = [3, 33, 63, 93, 123, 153, 183];
const SolOnes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const t = [w(2, 'three,'), w(2, 'thirty-three'), w(2, 'sixty-three'), w(2, 'ninety-three'), w(3, 'twenty-three'), w(3, 'fifty-three'), w(3, 'eighty-three')];
  const a = ctr(3), b = ctr(33);
  const ta = w(1, 'adding thirty', 0);
  const d = `M ${a.x} ${BY + 2} C ${a.x + 200} 100, ${b.x - 200} 100, ${b.x} ${BY + 2}`;
  const items: SItem[] = [];
  ONES.forEach((n, i) => {
    if (i > 0) items.push({ k: 'h', s: '+30', t: t[i] });
    items.push({ k: 'n', s: String(n), t: t[i] });
  });
  const tg = w(4, 'two hundred thirteen', 0);
  items.push({ k: 'h', s: '+30', t: tg }, { k: 'g', s: '213', t: tg });
  return (
    <>
      <Board strikes={ONES.map((n, i) => ({ n, t: t[i] }))} marks={[{ n: 3, t: w(0, 'like the number', 0), end: t[0], color: AMB }]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: oo(f, ta, at(scene, 2)) }}>
        <path d={d} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeDasharray={1500} strokeDashoffset={1500 * (1 - ease(f, ta, 22))} />
        <path d={`M ${b.x - 18} ${BY - 22} L ${b.x} ${BY + 2} L ${b.x + 18} ${BY - 22}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, ta + 18, 6)} />
      </svg>
      <Label x={(a.x + b.x) / 2} y={48} start={ta + 8} end={at(scene, 2)} size={50} color={GRN}>+30</Label>
      <Card x={1620} y={170} w={260} start={w(0, 'first, a three')} size={42} border={AMB} center>3 in the ones place</Card>
      <Chip x={1620} y={360} start={w(1, 'adding ten', 0)} color={MUT} soft size={44}>+10 ✗</Chip>
      <Chip x={1620} y={440} start={w(1, 'or twenty', 0)} color={MUT} soft size={44}>+20 ✗</Chip>
      <Strip x={120} y={705} items={items} />
      <Label x={1560} y={792} start={tg} size={38} color={RED}>too big</Label>
      <Tally x={1620} y={550} start={w(4, 'seven numbers', 0)} big="7" label="crossed out" color={RED} />
    </>
  );
};

const TENS = [30, 33, 36, 39, 132, 135, 138];
const SolTens: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const t = [w(0, 'thirty,'), w(0, 'thirty-three'), w(0, 'thirty-six'), w(0, 'thirty-nine'), w(1, 'thirty-two'), w(1, 'thirty-five'), w(1, 'thirty-eight')];
  const strikes: Stk[] = [...ONES.map((n): Stk => ({ n, t: -999 })), ...TENS.map((n, i): Stk => ({ n, t: t[i], two: n === 33 }))].filter((s, i, arr) => !(s.n === 33 && !s.two && arr.findIndex((q) => q.n === 33 && !q.two) !== i));
  const items: SItem[] = TENS.map((n, i) => ({ k: 'n' as const, s: String(n), t: t[i], end: at(scene, 2) }));
  const tS = w(2, 'four plus', 0);
  return (
    <>
      <Board strikes={strikes} />
      <Card x={1620} y={170} w={260} start={w(0, 'a three in the tens', 0)} size={42} border={AMB} center>3 in the tens place</Card>
      <Strip x={120} y={705} items={items} />
      <Eq x={120} y={705} start={tS} tex={T`4 + 3 = 7`} />
      <Chip x={700} y={715} start={w(2, 'and nothing', 0)} color={AMB} soft size={42}>no 3 in the hundreds up to 200</Chip>
      <Tally x={1620} y={400} start={w(2, 'is seven', 0)} big="7 + 7" color={RED} size={80} />
    </>
  );
};

const WITH3 = [3, 30, 33, 36, 39, 63, 93, 123, 132, 135, 138, 153, 183];
const AnsSlot: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const done = f >= t;
  return (
    <div style={{ minWidth: 110, textAlign: 'center', fontSize: 64, fontWeight: 900, color: done ? C.green : MUT, transform: `scale(${done ? 1 + 0.25 * Math.max(0, 1 - (f - t) / 14) : 1})`, lineHeight: 1.2 }}>
      {done ? '53' : '?'}
    </div>
  );
};
const SolCount: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const tR = segStart(scene, 4, 0);
  const strikes: Stk[] = [...WITH3.map((n) => ({ n, t: -999 })), { n: 33, t: -999, two: true }];
  const e = ctr(33);
  return (
    <>
      <Board strikes={strikes} green={tR} marks={[{ n: 33, t: w(0, 'thirty-three', 0), end: at(scene, 1), color: AMB }]} pulse={{ ns: WITH3, t: w(1, 'thirteen numbers', 0) }} />
      <Label x={1596} y={BY + 2} start={w(0, 'thirty-three', 0)} end={at(scene, 1)} size={38} color={AMB} center={false}>◀ ones list</Label>
      <Label x={1596} y={BY + 48} start={w(0, 'both lists', -6)} end={at(scene, 1)} size={38} color={VIO} center={false}>◀ tens list</Label>
      <Build x={120} y={700} end={at(scene, 2)} parts={[
        { n: tx(T`7 + 7`), t: w(1, 'seven plus', 0), label: '14', lt: w(1, 'is fourteen', 0), color: C.ink },
        { n: tx(T`- 1`), t: w(1, 'minus one', 0), label: '33', lt: w(1, 'for thirty-three', 0), color: AMB },
        { n: tx(T`= 13`, RED), t: w(1, 'thirteen numbers', 0) },
      ]} />
      <Build x={120} y={700} parts={[
        { n: tx(T`66 - 13`), t: w(2, 'sixty-six', 0) },
        { n: tx(T`=`), t: w(2, 'leaves', 0) },
        { n: <AnsSlot t={tR} />, t: w(2, 'leaves', 0) },
      ]} />
      <ChoiceRow x={300} y={790} win={tR} from={tR} />
      <Confetti x={1750} y={400} start={tR} seed={53} />
      <Badge x={1750} y={400} value="53" start={tR} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- Solution 2 ----------
const DX = 150, DY = 410;
const dpos = (d: number) => ({ x: DX + d * 130, y: DY });
const BOXY = 560, BOXW = 520;
const boxX = (r: number) => 120 + r * (BOXW + 50);
const slotInBox = (r: number, k: number) => ({ x: boxX(r) + 70 + k * 150, y: BOXY + 90 });
const TeamBox: React.FC<{ r: number; start: number; list: number[]; x?: number; y?: number; w?: number; size?: number; lit?: [number, number]; note?: string; noteT?: number; noteColor?: string }> = ({ r, start, x, y = BOXY, w = BOXW, list, size = 44, lit, note, noteT, noteColor }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = lit && f >= lit[0] && f < lit[1];
  return (
    <div style={{ position: 'absolute', left: x ?? boxX(r), top: y, width: w, height: 200, boxSizing: 'border-box', background: on ? `${TEAM[r]}22` : '#fff', border: `5px solid ${TEAM[r]}`, borderRadius: 24, opacity: ease(f, start, 10), transform: `scale(${on ? 1.04 : 1})`, boxShadow: on ? `0 0 30px ${TEAM[r]}88` : '0 4px 14px rgba(30,40,80,0.07)' }}>
      <div style={{ padding: '10px 22px', fontSize: size, fontWeight: 900, color: TEAM[r] }}>leave {['zero', 'one', 'two'][r]}</div>
      {note && noteT !== undefined && f >= noteT && <div style={{ position: 'absolute', right: 20, top: 10, fontSize: 40, fontWeight: 900, color: noteColor ?? MUT, opacity: ease(f, noteT, 8) }}>{note}</div>}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontSize: list.length > 3 ? 54 : 64, fontWeight: 900, letterSpacing: list.length > 3 ? 8 : 18, color: C.ink }}>{list.join(' ')}</div>
    </div>
  );
};

const DigitTile: React.FC<{ d: number; x: number; y: number; to?: { x: number; y: number }; t0?: number; out?: number; color?: string }> = ({ d, x, y, to, t0 = 0, out, color }) => {
  const f = useCurrentFrame();
  const p = to ? ease(f, t0, 18) : 0;
  const dropped = out !== undefined && f >= out;
  const q = out !== undefined ? ease(f, out, 14) : 0;
  const cx = x + (to ? (to.x - x) * p : 0);
  const cy = y + (to ? (to.y - y) * p : 0) + q * 40;
  const size = to ? 100 - 20 * p : 100;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 100, height: 100, transform: `scale(${size / 100})`, transformOrigin: '0 0', borderRadius: 18, background: color && p > 0.99 ? `${color}22` : '#fff', border: `4px solid ${p > 0.5 && color ? color : '#e3e6ee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, opacity: 1 - 0.65 * q, color: dropped ? RED : C.ink }}>
      {d}
      {dropped && <div style={{ position: 'absolute', left: 0, top: 44, width: 100, height: 10, background: RED, borderRadius: 5 }} />}
    </div>
  );
};

const Sol2Teams: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const tr: Record<number, number> = { 0: w(2, 'zero,'), 6: w(2, 'six'), 9: w(2, 'nine'), 1: w(2, 'one,'), 4: w(2, 'four'), 7: w(2, 'seven'), 2: w(2, 'two,'), 5: w(2, 'five'), 8: w(2, 'eight') };
  const team = (d: number) => d % 3;
  const slot = (d: number) => slotInBox(team(d), d < 3 ? 0 : d < 7 ? 1 : 2);
  const start = w(0, 'a number is', 0);
  const f = useCurrentFrame();
  const t3 = w(1, 'without three', 0);
  return (
    <>
      <Card x={120} y={175} w={1640} start={start} size={54} border={VIO} center>A number is a multiple of 3<br />when its digits add up to a multiple of 3.</Card>
      {[0, 1, 2].map((r) => <TeamBox key={r} r={r} start={w(1, "let's sort", 0)} list={[]} note="3 digits" noteT={w(3, 'exactly three', 0)} noteColor={TEAM[r]} />)}
      {range(10).map((d) => {
        const p = dpos(d);
        if (d === 3) return f >= w(0, 'digits add', 0) ? <div key={d} style={{ opacity: ease(f, w(0, 'digits add', 0), 10) }}><DigitTile d={d} x={p.x} y={p.y} out={t3} /></div> : null;
        return f >= w(0, 'digits add', 0) ? <div key={d} style={{ opacity: ease(f, w(0, 'digits add', 0), 10) }}><DigitTile d={d} x={p.x} y={p.y} to={slot(d)} t0={tr[d]} color={TEAM[team(d)]} /></div> : null;
      })}
      <Chip x={1480} y={420} start={w(1, 'nine digits', 0)} color={MUT} soft size={40}>9 digits left</Chip>
      {f >= w(3, 'lost the three', 0) && f < w(3, 'lost the three', 0) + 40 && (
        <div style={{ position: 'absolute', left: slotInBox(0, 3).x, top: slotInBox(0, 3).y - 50 - 60 * ease(f, w(3, 'lost the three', 0), 36), width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: RED, opacity: 1 - ease(f, w(3, 'lost the three', 0) + 14, 26), borderRadius: 14, border: `4px dashed ${RED}`, background: '#fff' }}>3</div>
      )}
    </>
  );
};

const SLX = 140, SLY = 215; // slots top-left
const Slot: React.FC<{ i: number; start: number; v?: string; color?: string; ghost?: boolean; end?: number }> = ({ i, start, v, color = MUT, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: SLX + i * 150, top: SLY, width: 130, height: 170, boxSizing: 'border-box', borderRadius: 22, background: v ? `${color}1f` : '#fff', border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: C.ink, opacity: ease(f, start, 10) }}>{v ?? ''}</div>
  );
};
const MiniBoxes: React.FC<{ start: number; lit?: [number, number][]; lists?: number[][]; x?: number; y?: number; end?: number }> = ({ start, lit = [], lists = [[0, 6, 9], [1, 4, 7], [2, 5, 8]], x = 780, y = 190, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {[0, 1, 2].map((r) => (
        <TeamBox key={r} r={r} start={start} x={x + r * 355} y={y} w={330} list={lists[r]} size={40} lit={lit[r]} />
      ))}
    </div>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const t0 = w(0, 'with two digits', 0);
  const e3 = at(scene, 4); // two-slot rows end here
  const L2 = at(scene, 2);
  // L2: tens colour steps, teams light in turn (tens team -> ones team)
  const step = Math.round((at(scene, 3) - L2) / 4);
  const seq = [[0, 0], [2, 1], [1, 2]]; // [tens team colour, ones box lit]
  const kk = f >= L2 + 8 && f < at(scene, 3) ? Math.min(2, Math.floor((f - L2 - 8) / Math.max(20, step))) : -1;
  const lit: [number, number][] = [[-1, -1], [-1, -1], [-1, -1]];
  const L1lit = w(1, 'only two', 0);
  lit[2] = [L1lit, L2];
  if (kk >= 0) lit[seq[kk][1]] = [L2 + 8 + kk * Math.max(20, step), L2 + 8 + (kk + 1) * Math.max(20, step)];
  const tensColor = f < L2 ? VIO : kk >= 0 ? TEAM[seq[kk][0]] : MUT;
  return (
    <>
      <Slot i={0} start={t0} end={e3} v={f >= w(1, 'is four', 0) ? (f >= L2 ? undefined : '4') : f >= w(0, 'like zero seven') ? '0' : undefined} color={f >= L2 ? tensColor : f >= w(1, 'is four', 0) ? VIO : MUT} />
      <Slot i={1} start={t0} end={e3} v={f < w(1, 'is four', 0) && f >= w(0, 'like zero seven') ? '7' : undefined} color={f >= L1lit && f < at(scene, 3) ? AMB : MUT} />
      <Label x={SLX + 65} y={SLY + 180} start={w(0, 'nine choices', 0)} end={e3} size={40} color={VIO}>9 choices</Label>
      <Slot i={0} start={e3} v="1" color={GRN} />
      <Slot i={1} start={e3} color={MUT} />
      <Slot i={2} start={e3} color={MUT} />
      <Chip x={SLX + 320} y={SLY - 60} start={w(4, 'adds one', 0)} color={GRN} soft size={40}>+1</Chip>
      <MiniBoxes start={at(scene, 1)} lit={lit} />
      <Chip x={1100} y={420} start={w(2, 'three choices', 0)} end={at(scene, 3)} color={AMB} soft size={44}>3 choices</Chip>
      {/* two-digit count */}
      <Eq x={140} y={520} start={w(3, 'nine times', 0)} end={e3} tex={T`9 \times 3 = 27`} />
      <Ghost x={680} y={520} n="00" start={w(3, 'that includes', 0)} end={e3} />
      <Label x={890} y={528} start={w(3, 'which isn', 0)} end={e3} center={false} size={40} color={RED}>not from 1 to 200</Label>
      <Eq x={140} y={625} start={w(3, 'so twenty-six', 0)} end={e3} tex={T`27 - 1 = 26`} />
      <Card x={1300} y={600} w={480} start={w(3, 'so twenty-six', 0)} size={46} border={GRN} center>1 to 99: <span style={{ color: GRN }}>26</span></Card>
      {/* three-digit count */}
      <Eq x={140} y={520} start={w(5, 'nine times', 0)} end={at(scene, 6)} tex={T`9 \times 3 = 27`} />
      <Card x={1300} y={705} w={480} start={w(5, 'twenty-seven again', 0)} size={46} border={GRN} center>100 to 199: <span style={{ color: GRN }}>27</span></Card>
      {/* 200 + total */}
      <Eq x={140} y={520} start={w(6, "two hundred's", 0)} end={w(6, 'twenty-six plus', 0)} tex={T`200:\ 2 + 0 + 0 = 2`} />
      <Cross x={820} y={528} start={w(6, "so it's out", 0)} end={w(6, 'twenty-six plus', 0)} size={64} />
      <Eq x={140} y={520} start={w(6, 'twenty-six plus', 0)} end={at(scene, 7)} tex={T`26 + 27 = 53`} color={C.green} size={72} />
      <Chip x={140} y={450} start={at(scene, 7, 0.1)} color={GRN} soft size={44}>Works because the teams are even (3 · 3 · 3)</Chip>
    </>
  );
};

// ---------- Traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; v: string; choice: string; children?: React.ReactNode }> = ({ x, y, start, v, choice, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 240, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 28, padding: '0 90px 0 30px', ...fadeUp(f, start) }}>
      <div style={{ textAlign: 'center', width: 190, flexShrink: 0 }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: MUT }}>Choice {choice}</div>
        <div style={{ fontSize: 104, fontWeight: 900, color: RED, lineHeight: 1 }}>{v}</div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4 }}>{children}</div>
      <Cross x={730} y={14} start={start + 6} size={52} />
    </div>
  );
};
const InText: React.FC<{ start: number; size?: number; color?: string; children: React.ReactNode }> = ({ start, size = 38, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.15, color, opacity: ease(f, start, 8) }}>{children}</div>;
};
const InEq: React.FC<{ start: number; tex: string; size?: number; color?: string }> = ({ start, tex, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 8), whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  return (
    <>
      <TrapCard x={120} y={160} start={w(0, 'sixty-six', 0)} v="66" choice="E">
        <InText start={w(0, 'counted the multiples', 0)}>counted, never crossed out</InText>
      </TrapCard>
      <TrapCard x={980} y={160} start={w(1, 'thirteen', 0)} v="13" choice="A">
        <InText start={w(1, 'counted the numbers', 0)}>counted the numbers WITH a 3</InText>
        <InText start={w(1, 'opposite', 0)} color={RED}>the opposite question</InText>
      </TrapCard>
      <TrapCard x={120} y={420} start={w(2, 'fifty-two', 0)} v="52" choice="B">
        <InText start={w(2, 'counted thirty-three', 0)} size={38}>33 counted twice</InText>
        <InEq start={w(2, 'sixty-six minus', 0)} tex={T`66 - 14 = 52`} size={52} color={RED} />
      </TrapCard>
      <TrapCard x={980} y={420} start={w(3, 'fifty-four', 0)} v="54" choice="D">
        <InText start={w(3, 'counted the number', 0)} size={38}>counted 00 in the team count</InText>
        <InEq start={w(3, 'twenty-seven plus', 0)} tex={T`27 + 27 = 54`} size={52} color={RED} />
      </TrapCard>
      <Card x={120} y={690} w={1680} start={w(4, 'when a number', 0)} size={52} border={GRN} center>On two lists? Cross it out <span style={{ color: GRN }}>only once</span>.</Card>
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard dg="7" />
  </>
);

const V7 = [27, 57, 87, 117, 147, 177];
const V7T = [72, 75, 78, 171, 174, 177];
const VarAns: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const tR = segStart(scene, 8, 0);
  const tA = [w(2, 'twenty-seven', 0), w(2, 'fifty-seven', 0), w(2, 'eighty-seven', 0), w(2, 'one hundred seventeen', 0), w(2, 'forty-seven', 0), w(2, 'seventy-seven', 0)];
  const tB = [w(3, 'seventy-two', 0), w(3, 'seventy-five', 0), w(3, 'seventy-eight', 0), w(4, 'seventy-one', 0), w(4, 'seventy-four', 0), w(4, 'seventy-seven', 0)];
  const all: Stk[] = [
    ...V7.map((n, i): Stk => ({ n, t: tA[i] })),
    ...V7T.map((n, i): Stk => ({ n, t: tB[i], two: n === 177 })),
  ];
  const strikes = all.filter((s, i) => !(s.n === 177 && !s.two && all.findIndex((q) => q.n === 177 && !q.two) !== i));
  const L1 = at(scene, 1);
  return (
    <>
      <MiniBoxes start={w(0, 'without seven', 0)} end={L1} x={420} y={250} lists={[[0, 3, 6, 9], [1, 4], [2, 5, 8]]} />
      <Chip x={950} y={500} center start={w(0, 'uneven', -10)} end={L1} color={RED} soft size={52}>4 vs 2: uneven</Chip>
      <Board start={L1} dg="7" strikes={strikes} green={tR} />
      <Ghost x={BX} y={705} n="7" start={w(1, 'seven and', 0)} end={at(scene, 2)} />
      <Ghost x={BX + 190} y={705} n="17" start={w(1, 'seventeen', 0)} end={at(scene, 2)} />
      <Label x={BX + 160} y={792} start={w(1, "aren't multiples", 0)} end={at(scene, 2)} size={38} color={RED}>not multiples</Label>
      <Strip x={BX + 410} y={705} dg="7" items={[{ k: 'h', s: '+30', t: w(1, 'jump by', 0), end: at(scene, 2) }, { k: 'n', s: '27', t: w(1, 'twenty-seven', 0), end: at(scene, 2) }]} />
      <Tally x={1620} y={170} start={w(2, 'six!', 0)} big="6" label="end in 7" color={RED} />
      <Tally x={1620} y={400} start={w(4, 'six more', 0)} big="6 + 6" color={RED} size={80} />
      <Build x={120} y={700} end={at(scene, 6)} parts={[
        { n: tx(T`6 + 6`), t: w(5, 'six plus', 0) },
        { n: tx(T`- 1`), t: w(5, 'minus one', 0), label: '177', lt: w(5, 'one hundred seventy-seven', 0), color: AMB },
        { n: tx(T`= 11`, RED), t: w(5, 'eleven', 0) },
      ]} />
      <Build x={120} y={700} parts={[
        { n: tx(T`66 - 11`), t: w(6, 'sixty-six', 0) },
        { n: tx(T`=`), t: w(6, 'leaves', 0) },
        { n: <div style={{ minWidth: 100, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.2, color: C.green }}><VAns t={tR} /></div>, t: w(6, 'leaves', 0) },
      ]} />
      <Confetti x={1750} y={720} start={tR} seed={55} />
      <Badge x={1750} y={720} value="55" start={tR} />
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};
const VAns: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  return <span style={{ color: f >= t ? C.green : MUT, display: 'inline-block', transform: `scale(${f >= t ? 1 + 0.25 * Math.max(0, 1 - (f - t) / 14) : 1})` }}>{f >= t ? '55' : '?'}</span>;
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={200} w={1600} start={wf(scene, 0, 'count everything', 0)} size={62} border={GRN} center>Count everything first, then cross out the ones that break the rule</Card>
    <Card x={160} y={470} w={1600} start={wf(scene, 1, 'watch for', 0)} size={62} border={VIO} center>On two lists? Only once.</Card>
    <SignOff start={at(scene, 2, 0.1)} text="Keep an eye out for sneaky 3s!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-ones': SolOnes,
  'sol1-tens': SolTens,
  'sol1-count': SolCount,
  'sol2-teams': Sol2Teams,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: a slice of the multiples board with the sneaky 3s glowing. No strikes, no totals, no answer.
export const Thumb: React.FC = () => {
  const ns = range(24).map((i) => 3 * (i + 1));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Spot the', 'Sneaky 3s']}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        {ns.map((n, i) => {
          const has = String(n).includes('3');
          return (
            <div key={n} style={{ position: 'absolute', left: (i % 6) * 110, top: Math.floor(i / 6) * 120, width: 102, height: 108, boxSizing: 'border-box', borderRadius: 18, background: has ? '#fff4dc' : '#fff', border: has ? `5px solid ${AMB}` : '3px solid #e3e6ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink, boxShadow: has ? '0 0 22px rgba(245,165,36,0.55)' : 'none' }}>
              {digits(n, '3', true)}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 240, top: 490, width: 180, height: 80, borderRadius: 40, background: RED, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
