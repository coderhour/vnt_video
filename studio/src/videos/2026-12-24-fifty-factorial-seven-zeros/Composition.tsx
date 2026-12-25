import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fifty-factorial-seven-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GREENS = ['#0a9e69', C.primary, '#5fe3b0'];

/** Frame (scene-relative) just before the end of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};



const NChip: React.FC<{ x: number; y: number; start: number; w?: number; h?: number; bg?: string; ring?: string; dim?: number; fs?: number; children: React.ReactNode }> = ({ x, y, start, w = 110, h = 80, bg = NEU, ring, dim = 1, fs = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: bg, border: ring ? `7px solid ${ring}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, opacity: ease(f, start, 6) * dim, transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, start))})` }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; dashed?: boolean }> = ({ x, y, w, h, start, color, dashed }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `7px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, opacity: ease(f, start, 8) }} />;
};


// ---------- primes, tokens, strips ----------
const PC: Record<number, string> = { 2: '#3b82f6', 3: VIO, 5: '#f97316', 7: '#14b8a6' };
const pcol = (p: number) => PC[p] ?? MET;

/** One prime factor token. */
const PT: React.FC<{ x: number; y: number; p: number; start: number; s?: number; ring?: string; dashed?: boolean; dim?: number; label?: string }> = ({ x, y, p, start, s = 64, ring, dashed, dim = 1, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: Math.round(s * 0.2), background: dashed ? '#fff' : pcol(p), border: dashed ? `5px dashed ${RED}` : ring ? `6px solid ${ring}` : 'none', color: dashed ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(s * 0.62), fontWeight: 900, opacity: ease(f, start, 6) * dim, transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, start))})` }}>
      {label ?? p}
    </div>
  );
};

/** A row of n tokens starting at x. */
const Toks: React.FC<{ x: number; y: number; p: number; n: number; start: number; step?: number; s?: number; gap?: number; ring?: string }> = ({ x, y, p, n, start, step = 3, s = 64, gap = 8, ring }) => (
  <>{Array.from({ length: n }, (_, i) => <PT key={i} x={x + i * (s + gap)} y={y} p={p} s={s} ring={ring} start={start + i * step} />)}</>
);

const SUP = [{ p: 2, t: '2 : 47' }, { p: 3, t: '3 : 22' }, { p: 5, t: '5 : 12' }, { p: 7, t: '7 : 8' }, { p: 11, t: '11 : 4' }, { p: 13, t: '13+ : ≤ 3' }];
const SX = [250, 520, 790, 1060, 1330, 1640];
/** Supply strip: starts[i] = frame chip i appears (-20 = from the start). */
const Strip: React.FC<{ y?: number; starts: number[]; only?: number[]; items?: { p: number; t: string }[]; xs?: number[] }> = ({ y = 165, starts, only, items = SUP, xs = SX }) => (
  <>
    {items.map((it, i) => (only && !only.includes(i)) ? null : <Chip key={i} x={xs[i]} y={y} start={starts[i]} color={pcol(it.p)} size={48}>{it.t}</Chip>)}
  </>
);

const Num: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; bg?: string; color?: string; ring?: string; dim?: number; fs?: number; dashed?: boolean; children: React.ReactNode }> = ({ x, y, w = 130, h = 90, start, bg = '#fff', color = C.ink, ring, dim = 1, fs = 52, dashed, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: bg, color, border: ring ? `7px ${dashed ? 'dashed' : 'solid'} ${ring}` : `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, opacity: ease(f, start, 6) * dim, transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, start))})` }}>
      {children}
    </div>
  );
};

const Under: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 14), height: 10, borderRadius: 5, background: VIO }} />;
};

/** Bar (a "number"): rounded rect, grey. */
const Bar: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h = 80, start = -20, color = NEU, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: color === NEU ? C.ink : '#fff', opacity: ease(f, start, 8) }}>{children}</div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = -20, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '7'], ['B', '25'], ['C', '27'], ['D', '54'], ['E', '64']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number; green?: [number, number]; lit?: (f: number) => number }> = ({ cx, y, size, pulses = [], start = -20, green, lit }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const li = lit ? lit(f) : -1;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const gr = green && green[0] === i && f >= green[1];
        const on = p > 0.05 || li === i;
        return (
          <div key={l} style={{ background: gr ? OK : C.card, color: gr ? '#fff' : C.ink, border: `4px solid ${on ? (li === i ? RED : VIO) : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: gr ? '#fff' : VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (a: number, b: number, c: number, d: number) => (
  <>
    <Mark on={a}>Here <Tex tex="n!" size={64} /> means <Tex tex={T`1\times2\times\cdots\times n`} size={64} />.</Mark>{' '}
    What is the <Mark on={b}>smallest base <Tex tex={T`b\ge2`} size={64} /></Mark> for which <Mark on={b}><Tex tex="50!" size={64} /></Mark>, written in base <Tex tex="b" size={64} />, ends in <Mark on={c}>exactly <Tex tex="7" size={64} /> zeros</Mark>?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = at(scene, 0, 0.1), B = at(scene, 0, 0.55), L2 = at(scene, 1);
  const pl = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - A) / 24)));
  const pr = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - B) / 24)));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pl})`, transformOrigin: '480px 300px' }}>
        <Label x={480} y={175} start={-20} size={60} color={VIO} weight={900}>a person writes it</Label>
        <Chip x={480} y={265} start={-20} color={VIO} size={64}>base 10</Chip>
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pr})`, transformOrigin: '1440px 300px' }}>
        <Label x={1440} y={175} start={-20} size={60} color={'#3b82f6'} weight={900}>a computer writes it</Label>
        <Chip x={1440} y={265} start={-20} color={'#3b82f6'} size={64}>base 2</Chip>
      </div>
      <Label x={960} y={400} start={-20} size={52} color={MET} weight={800}>one giant number</Label>
      <Bar x={60} y={480} w={230} start={-20}>…</Bar>
      <Bar x={1000} y={480} w={230} start={-20}>…</Bar>
      {Array.from({ length: 12 }, (_, i) => (
        <NChip key={i} x={300 + i * 54} y={480} start={L2 + i * 3} w={48} h={80} bg={OK} fs={44}><span style={{ color: '#fff' }}>0</span></NChip>
      ))}
      <Bar x={1240} y={480} w={620} start={L2 + 6} color={OK}>0 0 0 … 0 0 0</Bar>
      <Label x={620} y={600} start={L2 + 40} size={72} color={OK} weight={900}>12 zeros</Label>
      <Label x={1550} y={600} start={L2 + 56} size={72} color={OK} weight={900}>47 zeros</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const pulses = [0.04, 0.2, 0.4, 0.62, 0.84].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard w={1800} sz={58}>{QTEXT(at(scene, 0, 0.45), at(scene, 1, 0.2), at(scene, 2, 0.3), 0)}</QCard>
      <ChoiceRow cx={960} y={560} size={76} start={L3 - 4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Bar x={560} y={165} w={160} start={-20}>…</Bar>
      <Eq x={430} y={165} tex={T`50!`} start={-20} size={96} />
      <Label x={790} y={185} start={-20} size={56} color={MET} weight={800} center={false}>one giant number</Label>
      <Eq x={560} y={310} tex={T`\text{base }10 \to 12\ \text{zeros}`} start={b(0, 0.4)} size={72} />
      <Eq x={560} y={410} tex={T`\text{base }2 \to 47\ \text{zeros}`} start={b(0, 0.75)} size={72} />
      <Win from={b(1)}>
        <Eq x={560} y={510} tex={T`\text{base }? \to \textcolor{#21c45d}{\text{exactly }7\ \text{zeros}}`} start={b(1, 0.1)} size={72} />
        <NChip x={1260} y={340} start={b(1, 0.5)} w={260} h={96} bg="#fff"><span style={{ color: RED, fontSize: 48 }}>6 zeros</span></NChip>
        <Cross x={1530} y={388} start={b(1, 0.6)} size={80} />
        <NChip x={1260} y={460} start={b(1, 0.65)} w={260} h={96} bg="#fff"><span style={{ color: RED, fontSize: 48 }}>8 zeros</span></NChip>
        <Cross x={1530} y={508} start={b(1, 0.75)} size={80} />
      </Win>
      <Win from={b(2)}>
        <Label x={960} y={600} start={b(2, 0.1)} size={64} color={VIO} weight={900}>smallest</Label>
        <Under x={820} y={675} w={280} start={b(2, 0.2)} />
        <Chip x={640} y={730} start={b(2, 0.4)} color={VIO} soft size={52}>base ?</Chip>
        <Label x={960} y={718} start={b(2, 0.5)} size={80} color={VIO} weight={900}>←</Label>
        <Chip x={1280} y={730} start={b(2, 0.45)} color={MET} soft size={52}>base ?</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46}>{QTEXT(INF, INF, INF, 0)}</QCard>
    <ChoiceRow cx={680} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: idea ----------
const SolIdea: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const digs = ['8', '4', '2', '1'], bits = ['1', '1', '0', '0'];
  return (
    <>
      <Win from={0} to={b(1)}>
        <Eq x={960} y={250} tex={T`600 = 6 \times \textcolor{#21c45d}{10} \times \textcolor{#21c45d}{10}`} start={b(0, 0.15)} size={96} />
        <NChip x={780} y={430} start={b(0, 0.55)} w={110} h={110} bg="#fff">6</NChip>
        <NChip x={910} y={430} start={b(0, 0.7)} w={110} h={110} bg={OK}><span style={{ color: '#fff' }}>0</span></NChip>
        <NChip x={1040} y={430} start={b(0, 0.8)} w={110} h={110} bg={OK}><span style={{ color: '#fff' }}>0</span></NChip>
        <Label x={960} y={600} start={b(0, 0.85)} size={60} color={OK} weight={900}>each ten → one zero</Label>
      </Win>
      <Win from={b(1)} to={b(2)}>
        <Eq x={960} y={250} tex={T`N = (\text{rest}) \times b \times b \times \cdots \times b`} start={b(1, 0.1)} size={84} />
        <Eq x={960} y={400} tex={T`\ldots\,0\;0\;\cdots\;0`} start={b(1, 0.45)} size={100} color={OK} />
        <Chip x={960} y={560} start={b(1, 0.65)} color={VIO} size={60}>one b → one zero</Chip>
        <Label x={960} y={680} start={b(1, 0.8)} size={52} color={MET} weight={800}>in base b, multiplying by b adds a 0</Label>
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={960} y={200} tex={T`12 = 3 \times 2 \times 2`} start={b(2, 0.1)} size={88} />
        {digs.map((d, i) => <NChip key={i} x={690 + i * 140} y={320} start={b(2, 0.3 + 0.05 * i)} w={110} h={90} bg={NEU}>{d}</NChip>)}
        {bits.map((d, i) => <NChip key={i} x={690 + i * 140} y={425} start={b(2, 0.4 + 0.06 * i)} w={110} h={90} bg={i < 2 ? '#fff' : OK}><span style={{ color: i < 2 ? C.ink : '#fff' }}>{d}</span></NChip>)}
        <Box x={955} y={415} w={290} h={110} start={b(2, 0.75)} color={OK} />
        <Eq x={960} y={610} tex={T`8 + 4 = 12`} start={b(2, 0.55)} size={88} />
        <Label x={1100} y={530} start={b(2, 0.8)} size={52} color={OK} weight={900}>two zeros</Label>
        <Label x={960} y={740} start={b(2, 0.85)} size={56} color={'#3b82f6'} weight={900}>two 2s → two zeros</Label>
      </Win>
      <Win from={b(3)}>
        <Eq x={960} y={300} tex={T`50! = b\times b\times b\times b\times b\times b\times b\times(\text{rest})`} start={b(3, 0.15)} size={70} />
        <Chip x={960} y={460} start={b(3, 0.5)} color={VIO} size={60}>exactly seven b's</Chip>
        <Label x={960} y={590} start={b(3, 0.75)} size={56} color={RED} weight={900}>and the rest has no more b in it</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: supply ----------
const SolSupply: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const T5 = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
  const T7 = [7, 14, 21, 28, 35, 42, 49];
  return (
    <>
      <Strip starts={[b(3, 0.9), b(2, 0.9), b(1, 0.9), b(4, 0.9), b(5, 0.5), b(5, 0.8)]} />
      <Win from={0} to={b(1)}>
        <Eq x={960} y={420} tex={T`50! = 1 \times 2 \times \cdots \times 50`} start={b(0, 0.2)} size={96} />
        <Label x={960} y={580} start={b(0, 0.7)} size={64} color={VIO} weight={900}>count the primes inside</Label>
      </Win>
      <Win from={b(1)} to={b(2)}>
        {T5.map((v, i) => <Num key={v} x={210 + i * 150} y={290} w={130} start={b(1, 0.08 + 0.03 * i)}>{v}</Num>)}
        {T5.map((v, i) => <PT key={v} x={210 + i * 150 + 33} y={400} p={5} start={b(1, 0.2 + 0.03 * i)} />)}
        {[4, 9].map((i) => <PT key={i} x={210 + i * 150 + 33} y={480} p={5} start={b(1, 0.55)} />)}
        <Label x={960} y={600} start={b(1, 0.6)} size={52} color={MET} weight={800}>25 = 5 × 5 and 50 = 2 × 5 × 5 hold two 5s</Label>
        <Eq x={960} y={710} tex={T`10 + 2 = 12`} start={b(1, 0.78)} size={100} />
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={620} y={260} tex={T`\text{multiples of } 3:\ 16`} start={b(2, 0.1)} size={72} center={false} />
        <Eq x={620} y={370} tex={T`\text{multiples of } 9:\ 5`} start={b(2, 0.3)} size={72} center={false} />
        <Eq x={620} y={480} tex={T`\text{multiples of } 27:\ 1`} start={b(2, 0.5)} size={72} center={false} />
        <Eq x={960} y={640} tex={T`16 + 5 + 1 = 22`} start={b(2, 0.72)} size={100} />
      </Win>
      <Win from={b(3)} to={b(4)}>
        <Eq x={960} y={300} tex={T`50 \to 25 \to 12 \to 6 \to 3 \to 1`} start={b(3, 0.15)} size={92} />
        <Label x={960} y={430} start={b(3, 0.3)} size={52} color={MET} weight={800}>multiples of 2, 4, 8, 16, 32</Label>
        <Eq x={960} y={580} tex={T`25 + 12 + 6 + 3 + 1 = 47`} start={b(3, 0.7)} size={96} />
      </Win>
      <Win from={b(4)} to={b(5)}>
        {T7.map((v, i) => <Num key={v} x={330 + i * 160} y={290} w={130} start={b(4, 0.08 + 0.04 * i)}>{v}</Num>)}
        {T7.map((v, i) => <PT key={v} x={330 + i * 160 + 33} y={400} p={7} start={b(4, 0.25 + 0.04 * i)} />)}
        <PT x={330 + 6 * 160 + 33} y={480} p={7} start={b(4, 0.6)} />
        <Eq x={960} y={570} tex={T`49 = 7 \times 7`} start={b(4, 0.55)} size={72} />
        <Eq x={960} y={680} tex={T`7 + 1 = 8`} start={b(4, 0.8)} size={100} />
      </Win>
      <Win from={b(5)}>
        {[11, 22, 33, 44].map((v, i) => <Num key={v} x={540 + i * 220} y={290} w={150} start={b(5, 0.08 + 0.05 * i)}>{v}</Num>)}
        {[11, 22, 33, 44].map((v, i) => <PT key={v} x={540 + i * 220 + 43} y={400} p={11} start={b(5, 0.2 + 0.05 * i)} />)}
        <Label x={960} y={520} start={b(5, 0.45)} size={60} color={MET} weight={900}>prime 11: 4 times</Label>
        {[13, 26, 39].map((v, i) => <Num key={v} x={650 + i * 220} y={620} w={150} start={b(5, 0.6 + 0.05 * i)} bg={NEU}>{v}</Num>)}
        <Label x={960} y={740} start={b(5, 0.75)} size={60} color={MET} weight={900}>13 and up: at most 3</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: walk ----------
const ZC: Record<number, string> = { 2: '47', 3: '22', 4: '23', 5: '12', 6: '22', 7: '8', 8: '15', 9: '11', 10: '12', 11: '≤ 4', 12: '22', 13: '≤ 4', 14: '8', 15: '12', 16: '11', 17: '≤ 4', 18: '11', 19: '≤ 4', 20: '12', 21: '8', 22: '≤ 4', 23: '≤ 4', 24: '15', 25: '6', 26: '≤ 4' };
const GREY = [11, 13, 17, 19, 22, 23, 26], SEV = [7, 14, 21], FIV = [5, 10, 15, 20], TEN = [2, 3, 4, 6, 8, 9, 12, 16, 18, 24];
const SolWalk: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const GX = 40, GY = 250, W = 180, H = 108, GAP = 10;
  const tileXY = (n: number) => { const k = n - 2; return [GX + (k % 5) * (W + GAP), GY + Math.floor(k / 5) * (H + GAP)] as const; };
  // line index at which a tile gets its group colour, and which colour
  const info = (n: number): { at: number; bg: string; fg: string; ring?: string; crossed?: boolean } | null => {
    if (GREY.includes(n)) return { at: 0, bg: '#f1f2f6', fg: MET, ring: RED, crossed: true };
    if (SEV.includes(n)) return { at: 1, bg: pcol(7), fg: '#fff', ring: RED, crossed: true };
    if (n === 25) return { at: 3, bg: pcol(5), fg: '#fff', ring: RED, crossed: true };
    if (FIV.includes(n)) return { at: 2, bg: pcol(5), fg: '#fff', ring: RED, crossed: true };
    if (TEN.includes(n)) return { at: 4, bg: '#fff', fg: C.ink, ring: VIO };
    return null;
  };
  const tiles = [];
  for (let n = 2; n <= 26; n++) {
    const [x, y] = tileXY(n);
    const inf = info(n);
    const on = inf && f >= b(inf.at, 0.05);
    const final = n === 18 ? b(5, 0.5) : TEN.includes(n) ? b(6, 0.1 + 0.06 * TEN.indexOf(n)) : INF;
    const showCount = on && (!TEN.includes(n) || f >= final);
    const crossed = on && inf!.crossed && (inf!.at !== 3 || f >= b(3, 0.5)) && f >= b(inf!.at, 0.7) ;
    const dimTen = TEN.includes(n) && f >= b(6, 0.9);
    tiles.push(
      <div key={n} style={{ position: 'absolute', left: x, top: y, width: W, height: H, boxSizing: 'border-box', borderRadius: 18, background: on ? inf!.bg : '#fff', color: on ? inf!.fg : C.ink, border: on && inf!.ring && (crossed || dimTen || TEN.includes(n)) ? `6px solid ${crossed || dimTen ? RED : VIO}` : `3px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${on ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, (f - b(inf!.at, 0.05)) / 14)) : 1})` }}>
        <div style={{ fontSize: showCount ? 46 : 54, lineHeight: 1 }}>{n}</div>
        {showCount && <div style={{ fontSize: 48, lineHeight: 1.1, marginTop: 2 }}>{ZC[n]}</div>}
      </div>,
    );
  }
  const [qx, qy] = [GX + 5 * (W + GAP), GY + 4 * (H + GAP)];
  return (
    <>
      <Strip starts={[-20, -20, -20, -20, -20, -20]} />
      {tiles}
      <Num x={qx} y={qy} w={110} h={H} start={b(0, 0.1)} bg="#fff" ring={MET} dashed color={MET} fs={60}>?</Num>
      <Win from={b(0)} to={b(1)}>
        <Chip x={1530} y={400} start={b(0, 0.35)} color={MET} size={52}>prime 11+ → ≤ 4 zeros</Chip>
        <Cross x={1530} y={570} start={b(0, 0.7)} size={90} />
        <Label x={1530} y={680} start={b(0, 0.85)} size={48} color={MET} weight={800} w={620}>tile: base (left) and zeros in 50! (right)</Label>
      </Win>
      <Win from={b(1)} to={b(2)}>
        <Eq x={1530} y={330} tex={T`14 = 2 \times 7`} start={b(1, 0.2)} size={72} />
        <Label x={1530} y={440} start={b(1, 0.4)} size={52} color={pcol(7)} weight={900}>8 sevens fill 8 boxes</Label>
        <Label x={1530} y={520} start={b(1, 0.55)} size={48} color={MET} weight={800}>2s left over</Label>
        <Chip x={1530} y={640} start={b(1, 0.75)} color={RED} size={56}>8 zeros ✕</Chip>
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={1530} y={330} tex={T`20 = 2 \times 2 \times 5`} start={b(2, 0.2)} size={68} />
        <Label x={1530} y={440} start={b(2, 0.4)} size={52} color={'#3b82f6'} weight={900} w={620}>47 twos make 23 pairs</Label>
        <Label x={1530} y={540} start={b(2, 0.6)} size={52} color={pcol(5)} weight={900} w={620}>the 5s run out first</Label>
        <Chip x={1530} y={680} start={b(2, 0.75)} color={RED} size={56}>12 zeros ✕</Chip>
      </Win>
      <Win from={b(3)} to={b(4)}>
        <Eq x={1530} y={330} tex={T`25 = 5 \times 5`} start={b(3, 0.15)} size={80} />
        <Label x={1530} y={450} start={b(3, 0.3)} size={52} color={pcol(5)} weight={900} w={620}>12 fives → 6 pairs</Label>
        <Chip x={1530} y={620} start={b(3, 0.55)} color={RED} size={56}>6 zeros ✕</Chip>
      </Win>
      <Win from={b(4)} to={b(5)}>
        <Label x={1530} y={440} start={b(4, 0.2)} size={60} color={VIO} weight={900} w={620}>ten bases left: only 2s and 3s</Label>
      </Win>
      <Win from={b(5)} to={b(6)}>
        <Eq x={1530} y={330} tex={T`18 = 2 \times 3 \times 3`} start={b(5, 0.1)} size={72} />
        <Label x={1530} y={450} start={b(5, 0.3)} size={52} color={pcol(3)} weight={900} w={620}>22 threes → 11 pairs</Label>
        <Label x={1530} y={550} start={b(5, 0.5)} size={48} color={MET} weight={800}>twos left over</Label>
        <Chip x={1530} y={650} start={b(5, 0.65)} color={RED} size={56}>11 zeros ✕</Chip>
      </Win>
      <Win from={b(6)}>
        <Eq x={1530} y={300} tex={T`16 = 2^4:\ 47 \div 4 \to 11`} start={b(6, 0.1)} size={52} />
        <Eq x={1530} y={400} tex={T`24 = 2^3 \times 3:\ 47 \div 3 \to 15`} start={b(6, 0.3)} size={52} />
        <Chip x={1530} y={540} start={b(6, 0.7)} color={RED} size={60}>lowest: 11 zeros</Chip>
        <Label x={1530} y={650} start={b(6, 0.8)} size={52} color={RED} weight={900} w={620}>all ten are too many</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const flip = ease(f, b(0, 0.1), 16);
  const BW = 3 * 56 + 2 * 6 + 24, S = 56;
  const bx = (i: number) => 130 + i * (BW + 14);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Strip starts={[-20, -20, -20, -20, -20, -20]} />
      <Win from={0} to={b(1)}>
        <div style={{ position: 'absolute', left: 300, top: 300, width: 260, height: 180, borderRadius: 28, background: '#fff', border: flip < 0.5 ? `7px dashed ${MET}` : `7px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: flip < 0.5 ? MET : VIO, transform: `scaleX(${Math.abs(Math.cos(Math.PI * flip))})` }}>{flip < 0.5 ? '?' : '27'}</div>
        <Eq x={1180} y={290} tex={T`27 = 3 \times 3 \times 3`} start={b(0, 0.45)} size={92} />
        <Box x={1005} y={450} w={268} h={120} start={b(0, 0.6)} color={VIO} />
        {[0, 1, 2].map((i) => <PT key={i} x={1005 + 12 + i * (S + 28)} y={470} s={S + 20} p={3} start={b(0, 0.65 + 0.05 * i)} />)}
        <Label x={1180} y={620} start={b(0, 0.8)} size={52} color={VIO} weight={900}>one box = one zero</Label>
      </Win>
      <Win from={b(1)}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i}>
            <Box x={bx(i)} y={280} w={BW} h={S + 36} start={b(1, 0.05 + 0.08 * i)} color={f >= b(2, 0.3) ? OK : VIO} />
            {[0, 1, 2].map((j) => <PT key={j} x={bx(i) + 12 + j * (S + 6)} y={298} s={S} p={3} start={b(1, 0.05 + 0.08 * i + 0.01 * j)} />)}
          </div>
        ))}
        <PT x={bx(7) + 14} y={298} s={S} p={3} start={b(1, 0.7)} ring={RED} />
        <Label x={bx(7) + 42} y={390} start={b(1, 0.75)} size={48} color={RED} weight={900}>1 left</Label>
        <Eq x={960} y={470} tex={T`22 = 7 \times 3 + 1`} start={b(1, 0.5)} size={104} />
        <Win from={b(1)} to={b(2)}><Label x={960} y={600} start={b(1, 0.8)} size={56} color={VIO} weight={900}>7 full boxes</Label></Win>
      </Win>
      <Win from={b(2)}>
        <Tick x={760} y={610} start={b(2, 0.5)}>exactly 7 zeros</Tick>
        <ChoiceRow cx={960} y={715} size={64} green={[2, end]} />
        <Answer x={1560} y={600} value="27" start={end} chime={CHIME} />
        <Confetti x={1560} y={600} start={end} seed={7} />
      </Win>
    </>
  );
};

// ---------- solution 2: idea ----------
const Sol2Idea: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const drop = ease(f, b(2, 0.15), 18);
  const S = 72;
  const gauge = (x: number, y: number, w: number, col: string, start: number, lab: string, lx: number) => (
    <>
      <Bar x={x} y={y} w={Math.max(w * ease(f, start, 16), 1)} h={64} start={start} color={col} />
      <Label x={lx} y={y + 3} start={start} size={52} color={col} weight={900} center={false}>{lab}</Label>
    </>
  );
  return (
    <>
      <Win from={0} to={b(3)}>
        <Eq x={960} y={190} tex={T`54 = 2 \times 27 = 2 \times (3 \times 3 \times 3)`} start={b(0, 0.15)} size={80} />
        <div style={{ opacity: 1 - drop, transform: `translateY(${drop * 90}px)` }}>
          <Box x={540} y={300} w={100} h={110} start={b(0, 0.4)} color={pcol(2)} />
          <PT x={554} y={318} s={72} p={2} start={b(0, 0.45)} />
        </div>
        <Box x={700} y={300} w={3 * S + 2 * 8 + 36} h={110} start={b(0, 0.5)} color={VIO} />
        {[0, 1, 2].map((i) => <PT key={i} x={718 + i * (S + 8)} y={318} s={S} p={3} start={b(0, 0.55 + 0.05 * i)} />)}
      </Win>
      <Win from={b(1)} to={b(3)}>
        {gauge(540, 480, 47 * 12, pcol(2), b(1, 0.15), '2: 47 groups', 540 + 47 * 12 + 24)}
        {gauge(540, 580, 7 * 12, pcol(3), b(1, 0.4), '3 3 3: 7 groups', 540 + 7 * 12 + 24)}
        <Win from={b(1)} to={b(2)}><Chip x={960} y={700} start={b(1, 0.75)} color={OK} size={60}>54: 7 zeros</Chip></Win>
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={960} y={690} tex={T`54 \to 27:\ \text{still 7 zeros}`} start={b(2, 0.55)} size={72} />
      </Win>
      <Win from={b(3)} to={b(5)}>
        <Eq x={960} y={200} tex={T`60 = 2 \times 2 \times 3 \times 5`} start={b(3, 0.1)} size={80} />
        <Box x={300} y={340} w={190} h={110} start={b(3, 0.2)} color={pcol(2)} />
        <PT x={316} y={358} s={72} p={2} start={b(3, 0.25)} /><PT x={398} y={358} s={72} p={2} start={b(3, 0.28)} />
        <Box x={640} y={340} w={110} h={110} start={b(3, 0.3)} color={pcol(3)} />
        <PT x={658} y={358} s={72} p={3} start={b(3, 0.35)} />
        <Box x={980} y={340} w={110} h={110} start={b(3, 0.4)} color={pcol(5)} />
        <PT x={998} y={358} s={72} p={5} start={b(3, 0.45)} />
        <Label x={395} y={480} start={b(3, 0.5)} size={56} color={pcol(2)} weight={900}>23 groups</Label>
        <Label x={695} y={480} start={b(3, 0.58)} size={56} color={pcol(3)} weight={900}>22 groups</Label>
        <Label x={1035} y={480} start={b(3, 0.66)} size={56} color={pcol(5)} weight={900}>12 groups</Label>
        <Box x={966} y={326} w={138} h={140} start={b(3, 0.8)} color={RED} dashed />
        <Label x={1500} y={370} start={b(3, 0.8)} size={56} color={RED} weight={900} w={560}>the 5 runs out first: keep it</Label>
      </Win>
      <Win from={b(4)} to={b(5)}>
        <Eq x={960} y={580} tex={T`60 \to 5`} start={b(4, 0.1)} size={100} />
        <Label x={960} y={700} start={b(4, 0.35)} size={60} color={OK} weight={900}>12 zeros → 12 zeros</Label>
        <Label x={960} y={770} start={b(4, 0.65)} size={52} color={MET} weight={800}>and the base got smaller</Label>
      </Win>
      <Win from={b(5)}>
        <Label x={960} y={260} start={b(5, 0.1)} size={64} color={VIO} weight={900}>the smallest base is one prime:</Label>
        <Eq x={960} y={400} tex={T`p \times p \times \cdots \times p`} start={b(5, 0.3)} size={104} />
        <Eq x={960} y={560} tex={T`p,\ p^2,\ p^3,\ \ldots`} start={b(5, 0.55)} size={104} />
        <Label x={960} y={720} start={b(5, 0.75)} size={52} color={MET} weight={800}>a single copy counts too</Label>
      </Win>
    </>
  );
};

// ---------- solution 2: list ----------
const SolList: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={b(4)}>
        <Label x={300} y={170} start={b(0, 0.1)} size={52} color={MET} weight={900}>prime</Label>
        <Label x={640} y={170} start={b(0, 0.2)} size={52} color={MET} weight={900}>supply</Label>
        <Label x={1200} y={170} start={b(0, 0.3)} size={52} color={MET} weight={900}>group size → groups</Label>
        <Chip x={1700} y={175} start={b(0, 0.6)} color={OK} size={44}>target: 7 groups</Chip>
        <Num x={240} y={245} w={110} h={90} start={b(1, 0.05)} bg={pcol(2)} color="#fff">2</Num>
        <Eq x={640} y={255} tex="47" start={b(1, 0.05)} size={72} />
        <Eq x={1000} y={255} tex={T`47\div5\to9`} start={b(1, 0.1)} size={72} center={false} />
        <Eq x={1000} y={345} tex={T`47\div6\to7`} start={b(1, 0.5)} size={72} center={false} color={OK} />
        <Eq x={1480} y={345} tex={T`2^6=64`} start={b(1, 0.75)} size={72} center={false} color={OK} />
        <Num x={240} y={435} w={110} h={90} start={b(2, 0.05)} bg={pcol(3)} color="#fff">3</Num>
        <Eq x={640} y={445} tex="22" start={b(2, 0.05)} size={72} />
        <Eq x={1000} y={445} tex={T`22\div3\to7`} start={b(2, 0.3)} size={72} center={false} color={OK} />
        <Eq x={1480} y={445} tex={T`3^3=27`} start={b(2, 0.7)} size={72} center={false} color={OK} />
        <Num x={240} y={525} w={110} h={90} start={b(3, 0.05)} bg={pcol(5)} color="#fff">5</Num>
        <Eq x={640} y={535} tex="12" start={b(3, 0.05)} size={72} />
        <Eq x={1000} y={535} tex={T`12\to6`} start={b(3, 0.1)} size={72} center={false} color={RED} />
        <Num x={240} y={615} w={110} h={90} start={b(3, 0.4)} bg={pcol(7)} color="#fff">7</Num>
        <Eq x={640} y={625} tex="8" start={b(3, 0.4)} size={72} />
        <Eq x={1000} y={625} tex={T`8\to4`} start={b(3, 0.45)} size={72} center={false} color={RED} />
        <Label x={1480} y={575} start={b(3, 0.75)} size={56} color={RED} weight={900} center={false}>skip 7 ✕</Label>
        <Num x={240} y={705} w={110} h={80} start={b(3, 0.6)} bg={NEU} color={MET}>11+</Num>
        <Label x={1000} y={710} start={b(3, 0.65)} size={52} color={RED} weight={900} center={false}>at most 4 groups ✕</Label>
      </Win>
      <Win from={b(4)} to={b(5)}>
        <Eq x={600} y={330} tex={T`64`} start={b(4, 0.1)} size={150} color={MET} />
        <Label x={960} y={350} start={b(4, 0.2)} size={72} color={MET} weight={900}>vs</Label>
        <Eq x={1320} y={330} tex={T`27`} start={b(4, 0.3)} size={150} color={OK} />
        <Box x={1130} y={290} w={380} h={240} start={b(4, 0.5)} color={OK} />
        <Tick x={960} y={600} start={b(4, 0.7)}>same answer as the walk</Tick>
      </Win>
      <Win from={b(5)}>
        <Card x={260} y={250} w={1400} h={440} start={b(5)} color={VIO} />
        <Label x={960} y={320} start={b(5, 0.2)} size={72} color={VIO} weight={900}>Short list → walk up</Label>
        <Label x={960} y={435} start={b(5, 0.5)} size={72} color={OK} weight={900}>Long list → the scarce piece</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const T7 = [7, 14, 21, 28, 35, 42, 49];
  const head = (s: number, t: string) => <Label x={960} y={190} start={s} size={60} color={RED} weight={900}>{t}</Label>;
  const lit = (f: number) => (f < b(1) ? 0 : f < b(2) ? 1 : f < b(3) ? 3 : 4);
  return (
    <>
      <ChoiceRow cx={760} y={715} size={52} start={-20} lit={lit} />
      <Chip x={1640} y={730} start={b(0, 0.6)} color={OK} size={48}>27 → 7 zeros</Chip>
      <Win from={0} to={b(1)}>
        <Card x={170} y={160} w={1580} h={520} start={0} />
        {head(6, 'Choice A · 7')}
        {T7.map((v, i) => <Num key={v} x={440 + i * 160} y={270} w={130} start={b(0, 0.1 + 0.05 * i)}>{v}</Num>)}
        {T7.map((v, i) => <PT key={v} x={440 + i * 160 + 33} y={380} p={7} start={b(0, 0.35 + 0.04 * i)} />)}
        <PT x={440 + 6 * 160 + 33} y={460} p={7} start={b(0, 0.55)} ring={RED} />
        <Label x={1500} y={520} start={b(0, 0.6)} size={48} color={RED} weight={900} center={false}>49 = 7 × 7</Label>
        <Eq x={780} y={555} tex={T`7 + 1 = 8\ \text{zeros}`} start={b(0, 0.75)} size={88} color={RED} />
        <Cross x={1230} y={590} start={b(0, 0.85)} size={80} />
      </Win>
      <Win from={b(1)} to={b(2)}>
        <Card x={170} y={160} w={1580} h={520} start={b(1)} />
        {head(b(1) + 6, 'Choice B · 25')}
        <Eq x={960} y={280} tex={T`7\ \text{zeros} \times 2\ \text{fives} = 14\ \text{fives needed}`} start={b(1, 0.15)} size={72} />
        <Toks x={400} y={400} p={5} n={12} start={b(1, 0.4)} step={2} s={70} gap={10} />
        <PT x={400 + 12 * 80} y={400} s={70} p={5} start={b(1, 0.55)} dashed label="" />
        <PT x={400 + 13 * 80} y={400} s={70} p={5} start={b(1, 0.58)} dashed label="" />
        <Label x={880} y={500} start={b(1, 0.6)} size={52} color={pcol(5)} weight={900}>we have 12</Label>
        <Eq x={880} y={555} tex={T`\to 6\ \text{zeros}`} start={b(1, 0.8)} size={88} color={RED} />
        <Cross x={1180} y={590} start={b(1, 0.9)} size={80} />
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Card x={170} y={160} w={1580} h={520} start={b(2)} />
        {head(b(2) + 6, 'Choice D · 54')}
        <Eq x={960} y={300} tex={T`54 = 2 \times 27`} start={b(2, 0.15)} size={96} />
        <Tick x={620} y={440} start={b(2, 0.35)}>7 zeros</Tick>
        <Label x={1280} y={450} start={b(2, 0.55)} size={56} color={RED} weight={900}>smallest? ✕</Label>
        <Label x={960} y={580} start={b(2, 0.75)} size={52} color={MET} weight={800}>the 2 only makes it bigger</Label>
      </Win>
      <Win from={b(3)}>
        <Card x={170} y={160} w={1580} h={520} start={b(3)} />
        {head(b(3) + 6, 'Choice E · 64')}
        <Eq x={960} y={290} tex={T`64 = 2^6`} start={b(3, 0.1)} size={92} />
        <Eq x={700} y={420} tex={T`47\div6\to7`} start={b(3, 0.3)} size={80} />
        <Tick x={1260} y={430} start={b(3, 0.4)}>7 zeros</Tick>
        <Label x={760} y={560} start={b(3, 0.6)} size={56} color={RED} weight={900}>smallest? ✕</Label>
        <Eq x={1300} y={555} tex={T`\to\ 27 = 3^3`} start={b(3, 0.75)} size={88} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ = (a: number, c: number) => (
  <>
    What is the <Mark on={c}>smallest base</Mark> in which <Mark on={a}><Tex tex="30!" size={64} /></Mark> ends in <Mark on={c}>exactly <Tex tex="3" size={64} /> zeros</Mark>?
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard y={300} w={1800} sz={60} start={0}>{VQ(at(scene, 0, 0.5), at(scene, 1, 0.3))}</QCard>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard y={290} w={1240} sz={50}>{VQ(INF, INF)}</QCard>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const VS = [{ p: 2, t: '2 : 26' }, { p: 3, t: '3 : 14' }, { p: 5, t: '5 : 7' }, { p: 7, t: '7 : 4' }];
  const end = lineEnd(scene, 5);
  return (
    <>
      <Strip starts={[b(0, 0.7), b(0, 0.75), b(0, 0.8), b(0, 0.85)]} items={VS} xs={[420, 760, 1100, 1440]} />
      <Win from={0} to={b(1)}>
        <Eq x={960} y={290} tex={T`2:\ 15+7+3+1 = 26`} start={b(0, 0.1)} size={76} />
        <Eq x={960} y={400} tex={T`3:\ 10+3+1 = 14`} start={b(0, 0.25)} size={76} />
        <Eq x={960} y={510} tex={T`5:\ 6+1 = 7`} start={b(0, 0.4)} size={76} />
        <Eq x={960} y={620} tex={T`7:\ 4`} start={b(0, 0.55)} size={76} />
      </Win>
      <Win from={b(1)} to={b(2)}>
        <Eq x={960} y={320} tex={T`26\div7\to3`} start={b(1, 0.15)} size={100} color={OK} />
        <Eq x={960} y={470} tex={T`2^7=128`} start={b(1, 0.5)} size={100} />
        <Label x={960} y={610} start={b(1, 0.75)} size={52} color={MET} weight={800}>6 at a time still gives 4 groups</Label>
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={960} y={320} tex={T`14\div4\to3`} start={b(2, 0.15)} size={100} color={OK} />
        <Eq x={960} y={470} tex={T`3^4=81`} start={b(2, 0.5)} size={100} />
        <Label x={960} y={610} start={b(2, 0.75)} size={52} color={MET} weight={800}>3 at a time still gives 4 groups</Label>
      </Win>
      <Win from={b(3)} to={b(4)}>
        <Eq x={960} y={320} tex={T`7:\ 4\ \text{groups, then}\ 2`} start={b(3, 0.15)} size={84} color={RED} />
        <Eq x={960} y={470} tex={T`11+:\ \text{at most } 2`} start={b(3, 0.5)} size={84} color={RED} />
        <Cross x={1500} y={400} start={b(3, 0.75)} size={90} />
      </Win>
      <Win from={b(4)} to={b(5)}>
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Box x={430 + i * 280} y={290} w={188} h={110} start={b(4, 0.1 + 0.1 * i)} color={pcol(5)} />
            <PT x={448 + i * 280} y={308} s={72} p={5} start={b(4, 0.12 + 0.1 * i)} />
            <PT x={448 + i * 280 + 80} y={308} s={72} p={5} start={b(4, 0.14 + 0.1 * i)} />
          </div>
        ))}
        <PT x={430 + 3 * 280 + 20} y={308} s={72} p={5} start={b(4, 0.45)} ring={RED} />
        <Eq x={960} y={480} tex={T`5 \times 5`} start={b(4, 0.35)} size={96} />
        <Eq x={960} y={620} tex={T`7 = 3 \times 2 + 1`} start={b(4, 0.65)} size={100} />
      </Win>
      <Win from={b(5)}>
        <Eq x={400} y={330} tex={T`2^7 = 128`} start={b(5, 0.1)} size={84} />
        <Eq x={960} y={330} tex={T`3^4 = 81`} start={b(5, 0.25)} size={84} />
        <Eq x={1520} y={330} tex={T`5^2 = 25`} start={b(5, 0.75)} size={84} color={OK} />
        <Box x={1230} y={300} w={580} h={150} start={b(5, 0.85)} color={OK} />
        <Answer x={1520} y={600} value="25" start={end} chime={CHIME} />
        <Confetti x={1520} y={600} start={end} seed={11} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={b(1)}>
        <Eq x={330} y={290} tex={T`50! =`} start={b(0, 0.1)} size={92} />
        {Array.from({ length: 7 }, (_, i) => <NChip key={i} x={470 + i * 142} y={290} start={b(0, 0.2 + 0.07 * i)} w={130} h={100} bg={OK}><span style={{ color: '#fff' }}>27</span></NChip>)}
        <Eq x={1480} y={300} tex={T`(\text{rest})`} start={b(0, 0.7)} size={64} center={false} />
        <Label x={960} y={470} start={b(0, 0.75)} size={72} color={OK} weight={900}>7 copies → 7 zeros</Label>
      </Win>
      <Win from={b(1)}>
        <Box x={560} y={290} w={110} h={110} start={b(1, 0.1)} color={pcol(2)} />
        <PT x={578} y={308} s={72} p={2} start={b(1, 0.15)} />
        <Box x={720} y={290} w={110} h={110} start={b(1, 0.2)} color={pcol(3)} />
        <PT x={738} y={308} s={72} p={3} start={b(1, 0.25)} />
        <Box x={880} y={290} w={110} h={110} start={b(1, 0.3)} color={pcol(5)} />
        <PT x={898} y={308} s={72} p={5} start={b(1, 0.35)} />
        <Box x={860} y={270} w={150} h={150} start={b(1, 0.6)} color={RED} dashed />
        <Label x={1000} y={470} start={b(1, 0.65)} size={64} color={RED} weight={900}>the scarce piece decides</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': SolIdea,
  'sol1-supply': SolSupply,
  'sol1-walk': SolWalk,
  'sol1-answer': SolAnswer,
  'sol2-idea': Sol2Idea,
  'sol2-list': SolList,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 50! over a number bar ending in exactly seven glowing zeros, tag "base ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Which</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Base?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center' }}><Tex tex={T`50!`} size={200} /></div>
      <Bar x={0} y={290} w={130} h={100}>…</Bar>
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 140 + i * 74, top: 290, width: 68, height: 100, borderRadius: 16, background: OK, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 24px 6px rgba(33,196,93,0.55)` }}>0</div>
      ))}
      <div style={{ position: 'absolute', right: 0, top: 420, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 52, fontWeight: 900 }}>base ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
