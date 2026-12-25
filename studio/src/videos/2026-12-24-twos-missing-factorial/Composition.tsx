import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-twos-missing-factorial';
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


// ---------- squares and blocks ----------
const tw = (n: number, s: number, g: number) => n * s + (n - 1) * g;

/** One unit square: grey, then green at frame `g` (shade gi), then red dashed at frame `red`. */
const Sq: React.FC<{ x: number; y: number; s: number; start?: number; g?: number; gi?: number; red?: number; mark?: string }> = ({ x, y, s, start = -20, g = INF, gi = 0, red = INF, mark }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const isG = f >= g, isR = f >= red;
  const k = isR ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - red) / 14)) : isG ? 1 + 0.1 * Math.sin(Math.PI * Math.min(1, (f - g) / 12)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: Math.round(s * 0.16), background: isR ? '#fff' : isG ? GREENS[gi] : NEU, border: isR ? `6px dashed ${RED}` : 'none', opacity: ease(f, start, 6), transform: `scale(${k})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, Math.round(s * 0.55)), fontWeight: 900, color: isR ? RED : '#fff' }}>
      {mark}
    </div>
  );
};

/** A block of n squares (n = 1, 2, 4, 8): successive halves turn green at greens[k]; the last square turns red at `red`. */
const Block: React.FC<{ x: number; y: number; s: number; gap?: number; n: number; greens?: number[]; red?: number; start?: number }> = ({ x, y, s, gap = 8, n, greens = [], red = INF, start = -20 }) => {
  const out: React.ReactNode[] = [];
  let idx = 0, rem = n, stage = 0;
  while (rem > 1) {
    const h = Math.floor(rem / 2);
    for (let j = 0; j < h; j++) out.push(<Sq key={idx + j} x={x + (idx + j) * (s + gap)} y={y} s={s} start={start} g={greens[stage] ?? INF} gi={Math.min(stage, 2)} />);
    idx += h; rem -= h; stage++;
  }
  out.push(<Sq key={idx} x={x + idx * (s + gap)} y={y} s={s} start={start} red={red} />);
  return <>{out}</>;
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

const MiniCard: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => <Card x={x} y={y} w={w} h={h} start={start} color={VIO} />;

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = -20, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '6'], ['B', '21'], ['C', '27'], ['D', '28'], ['E', '34']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number; green?: [number, number] }> = ({ cx, y, size, pulses = [], start = -20, green }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const gr = green && green[0] === i && f >= green[1];
        return (
          <div key={l} style={{ background: gr ? OK : C.card, color: gr ? '#fff' : C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: gr ? '#fff' : VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (a: number, b: number, c: number, lim: string) => (
  <>
    For how many integers <Tex tex="n" size={64} /> with <Mark on={a}><Tex tex={T`2\le n\le ${lim}`} size={64} /></Mark>, is <Tex tex="n!" size={64} /> divisible by <Mark on={b}><Tex tex={T`2^{n-2}`} size={76} /></Mark>?{' '}
    <Mark on={c}>(Here <Tex tex={T`n!=1\cdot2\cdot3\cdots n`} size={64} />.)</Mark>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = at(scene, 0, 0.45), L2 = at(scene, 1);
  const pulse = 1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - A) / 20)));
  const U = 15, X0 = 210;
  return (
    <>
      <Eq x={400} y={170} tex={T`100!`} start={-20} size={140} />
      <Label x={670} y={185} start={-10} size={110} weight={900} color={MET}>=</Label>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: '1320px 230px' }}>
        <Eq x={1320} y={190} tex={T`\textcolor{#0cc281}{2^{97}}\times(\text{odd number})`} start={-5} size={88} />
      </div>
      <Label x={X0} y={375} start={L2} size={56} center={false} weight={900}>100</Label>
      <Win from={L2 - 2}>
        <div style={{ position: 'absolute', left: X0, top: 445, width: 100 * U, height: 60, borderRadius: 14, background: NEU }} />
        <Label x={X0} y={535} start={L2 + 8} size={56} center={false} weight={900} color={GRN}>97 twos</Label>
        <div style={{ position: 'absolute', left: X0, top: 605, width: 97 * U, height: 60, borderRadius: 14, background: GRN }} />
        <Box x={X0 + 97 * U - 6} y={595} w={3 * U + 12} h={80} start={at(scene, 1, 0.55)} color={RED} dashed />
        <Label x={X0 + 97 * U + 20} y={690} start={at(scene, 1, 0.55)} size={60} color={RED} weight={900}>3 short</Label>
        <Label x={760} y={715} start={at(scene, 1, 0.8)} size={84} weight={900}>Luck?</Label>
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const pulses = [0.04, 0.2, 0.4, 0.62, 0.84].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard w={1800} sz={58}>{QTEXT(at(scene, 1, 0.2), at(scene, 2, 0.3), at(scene, 0, 0.45), '100')}</QCard>
      <ChoiceRow cx={960} y={560} size={76} start={L3 - 4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Eq x={960} y={170} tex={T`6! = 720 = 16 \times 45`} start={at(scene, 0, 0.3)} size={96} />
      <Win from={L1}>
        {[0, 1, 2, 3].map((i) => <NChip key={i} x={500 + i * 150} y={320} start={at(scene, 1, 0.1 + 0.08 * i)} w={110} h={110} bg={GRN}><span style={{ color: '#fff' }}>2</span></NChip>)}
        <Eq x={1110} y={325} tex={T`= 16`} start={at(scene, 1, 0.4)} size={84} center={false} />
        <Eq x={960} y={470} tex={T`6-2=4`} start={at(scene, 1, 0.55)} size={92} />
        <Tick x={960} y={580} start={at(scene, 1, 0.8)}>n = 6 counts</Tick>
      </Win>
      <Win from={L2}>
        <Chip x={960} y={680} start={at(scene, 2, 0.15)} color={VIO} size={56}>2s in n! ≥ n − 2</Chip>
        <Label x={960} y={785} start={at(scene, 2, 0.6)} size={56} color={VIO} weight={900}>= at most two short</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46}>{QTEXT(INF, INF, INF, '100')}</QCard>
    <ChoiceRow cx={680} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: halving ----------
const V2 = (k: number) => (k % 8 === 0 ? 3 : k % 4 === 0 ? 2 : k % 2 === 0 ? 1 : 0);
const SolHalve: SceneComponent = ({ scene }) => {
  const S = 100, G = 14, X0 = (1920 - tw(12, S, G)) / 2, TY = 200;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const tokens: React.ReactNode[] = [];
  for (let layer = 0; layer < 3; layer++) {
    let n = 0;
    for (let k = 1; k <= 12; k++) {
      if (V2(k) > layer) {
        tokens.push(<NChip key={`${k}-${layer}`} x={X0 + (k - 1) * (S + G) + (S - 62) / 2} y={TY + S + 14 + layer * 70} start={at(scene, 1 + layer, 0.1) + n * 5} w={62} h={62} bg={GRN} fs={48}><span style={{ color: '#fff' }}>2</span></NChip>);
        n++;
      }
    }
  }
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <NChip key={i} x={X0 + i * (S + G)} y={TY} start={at(scene, 0, 0.1 + 0.05 * i)} w={S} h={S} bg="#fff">{i + 1}</NChip>
      ))}
      {tokens}
      <Win from={0} to={L1}>
        <Eq x={960} y={580} tex={T`12! = 1\times2\times\cdots\times12`} start={at(scene, 0, 0.7)} size={76} />
      </Win>
      <Win from={L1} to={L2 + 30}><Eq x={960} y={545} tex={T`12 \to 6`} start={at(scene, 1, 0.5)} size={84} /></Win>
      <Win from={L2 + 30} to={L3 + 30}><Eq x={960} y={545} tex={T`12 \to 6 \to 3`} start={at(scene, 2, 0.5)} size={84} /></Win>
      <Win from={L3 + 30}><Eq x={960} y={545} tex={T`12 \to 6 \to 3 \to 1`} start={at(scene, 3, 0.55)} size={84} /></Win>
      <Win from={at(scene, 3, 0.35)} to={L4}><Label x={960} y={650} start={at(scene, 3, 0.35)} size={48} color={MET} weight={800}>half, rounded down</Label></Win>
      <Win from={L4}>
        <Eq x={560} y={665} tex={T`6+3+1=10`} start={at(scene, 4, 0.2)} size={84} />
        <Eq x={1330} y={665} tex={T`12-10=2`} start={at(scene, 4, 0.55)} size={84} />
        <Chip x={960} y={775} start={at(scene, 4, 0.8)} color={RED} size={56}>2 short</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: blocks ----------
const SolBlocks: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const S = 100, G = 12, X0 = 518;
  const gc = (k: number) => X0 + k * (S + G); // left of square k
  const centre = (a: number, c: number) => (gc(a) + gc(c) + S) / 2;
  const f = useCurrentFrame();
  return (
    <>
      {/* L1 recipe */}
      <Win from={0} to={b(1)}>
        <Eq x={960} y={290} tex={T`12 \to 6 \to 3 \to 1`} start={b(0, 0.2)} size={120} />
        <Label x={960} y={470} start={b(0, 0.55)} size={64} color={VIO} weight={900}>halve · round down · add</Label>
      </Win>
      {/* L2-L3 eight squares */}
      <Win from={b(1)} to={b(3)}>
        <Label x={330} y={320} start={b(1)} size={96} color={VIO} weight={900}>8</Label>
        <Block x={X0} y={300} s={S} gap={G} n={8} start={b(1)} greens={[b(1, 0.3), b(1, 0.55), b(1, 0.78)]} red={b(2, 0.25)} />
        <Label x={centre(0, 3)} y={415} start={b(1, 0.3)} size={64} color={GRN} weight={900}>4</Label>
        <Label x={centre(4, 5)} y={415} start={b(1, 0.55)} size={64} color={GRN} weight={900}>2</Label>
        <Label x={centre(6, 6)} y={415} start={b(1, 0.78)} size={64} color={GRN} weight={900}>1</Label>
        <Eq x={960} y={540} tex={T`4+2+1=7`} start={b(1, 0.82)} size={104} />
        <Label x={centre(7, 7)} y={205} start={b(2, 0.3)} size={60} color={RED} weight={900}>1 short</Label>
      </Win>
      {/* L4 table */}
      <Win from={b(3)} to={b(4)}>
        {[T`2 \to 1`, T`4 \to 2+1 = 3`, T`8 \to 4+2+1 = 7`, T`16 \to 8+4+2+1 = 15`].map((tx, k) => (
          <div key={k}>
            <Eq x={330} y={190 + k * 130} tex={tx} start={b(3, 0.08 + 0.2 * k)} size={84} center={false} />
            <Label x={1500} y={198 + k * 130} start={b(3, 0.14 + 0.2 * k)} size={60} color={RED} weight={900} center={false}>short: 1</Label>
          </div>
        ))}
      </Win>
      {/* L5-L6 twelve = 8 | 4 */}
      <Win from={b(4)} to={b(6)}>
        <Label x={460 + tw(8, 70, 8) / 2} y={165} start={b(4)} size={64} color={VIO} weight={900}>8</Label>
        <Label x={1156 + tw(4, 70, 8) / 2} y={165} start={b(4)} size={64} color={VIO} weight={900}>4</Label>
        <Block x={460} y={250} s={70} n={8} start={b(4)} greens={[b(4, 0.25), b(4, 0.5), b(4, 0.72)]} red={b(5, 0.25)} />
        <Block x={1156} y={250} s={70} n={4} start={b(4)} greens={[b(4, 0.25), b(4, 0.5)]} red={b(5, 0.25)} />
        <Label x={460 + tw(8, 70, 8) / 2} y={340} start={b(4, 0.85)} size={56} color={GRN} weight={900}>7 twos</Label>
        <Label x={1156 + tw(4, 70, 8) / 2} y={340} start={b(4, 0.85)} size={56} color={GRN} weight={900}>3 twos</Label>
      </Win>
      <Win from={b(4)} to={b(5)}>
        <Eq x={960} y={410} tex={T`6 = 4 + 2`} start={b(4, 0.25)} size={84} />
        <Eq x={960} y={515} tex={T`3 = 2 + 1`} start={b(4, 0.5)} size={84} />
        <Eq x={960} y={620} tex={T`1 = 1 + 0`} start={b(4, 0.72)} size={84} />
      </Win>
      <Win from={b(5)} to={b(6)}>
        <Eq x={960} y={470} tex={T`7+3=10`} start={b(5, 0.1)} size={110} />
        <Chip x={960} y={660} start={b(5, 0.55)} color={RED} size={60}>2 blocks → 2 short</Chip>
      </Win>
      {/* L7-L8 thirteen = 8 | 4 | 1 */}
      <Win from={b(6)} to={b(8)}>
        <Label x={454 + tw(8, 64, 6) / 2} y={165} start={b(6)} size={64} color={VIO} weight={900}>8</Label>
        <Label x={1068 + tw(4, 64, 6) / 2} y={165} start={b(6)} size={64} color={VIO} weight={900}>4</Label>
        <Label x={1402 + 32} y={165} start={b(6)} size={64} color={VIO} weight={900}>1</Label>
        <Block x={454} y={250} s={64} gap={6} n={8} start={b(6)} greens={[-1, -1, -1]} red={-1} />
        <Block x={1068} y={250} s={64} gap={6} n={4} start={b(6)} greens={[-1, -1]} red={-1} />
        <Sq x={1402} y={250} s={64} start={b(6)} red={b(7, 0.15)} />
        <Win from={b(6, 0.3)} to={b(7)}>
          <Eq x={1434} y={370} tex={T`1 \to 0`} start={b(6, 0.3)} size={84} />
          <Label x={1434} y={500} start={b(6, 0.6)} size={48} color={MET} weight={800}>half, rounded down</Label>
        </Win>
        <Win from={b(7)}>
          <Label x={1434} y={370} start={b(7, 0.15)} size={52} color={RED} weight={900}>0 twos, 1 short</Label>
          <Eq x={960} y={560} tex={T`7+3+0=10`} start={b(7, 0.5)} size={100} />
          <Label x={960} y={715} start={b(7, 0.75)} size={60} color={RED} weight={900}>13! has 10 twos: 3 short</Label>
        </Win>
      </Win>
      {/* L9 rule */}
      <Win from={b(8)} to={b(9)}>
        <Label x={960} y={230} start={b(8, 0.05)} size={64} weight={900}>Cut n into different powers of 2</Label>
        <Chip x={960} y={380} start={b(8, 0.45)} color={VIO} size={80}>shortage = number of blocks</Chip>
        <Label x={960} y={560} start={b(8, 0.75)} size={48} color={MET} weight={800}>(= the number of 1s of n in base 2)</Label>
      </Win>
      {/* L10 to-scale bars */}
      <Win from={b(9)}>
        {[[64, 'a'], [32, 'b'], [4, 'c']].map(([v, k], i) => {
          const U = 15, x = 190 + (i === 0 ? 0 : i === 1 ? 64 * U + 8 : 96 * U + 16);
          const st = b(9, 0.12 + 0.12 * i);
          const w = (v as number) * U;
          return (
            <div key={k as string}>
              <Label x={x + w / 2} y={235} start={st} size={64} color={VIO} weight={900}>{v}</Label>
              <div style={{ position: 'absolute', left: x, top: 320, width: w, height: 90, borderRadius: 14, background: GRN, opacity: ease(f, st, 8) }} />
              {f >= b(9, 0.45) && <div style={{ position: 'absolute', left: x + w - 22, top: 320, width: 22, height: 90, boxSizing: 'border-box', borderRadius: 8, background: '#fff', border: `5px dashed ${RED}`, opacity: ease(f, b(9, 0.45), 8) }} />}
            </div>
          );
        })}
        <Label x={960} y={470} start={b(9, 0.55)} size={60} color={RED} weight={900}>3 blocks, 3 short</Label>
        <Eq x={960} y={600} tex={T`100 - 3 = 97`} start={b(9, 0.7)} size={110} color={C.ink} />
        <Tick x={960} y={740} start={b(9, 0.88)}>exactly 97 twos</Tick>
      </Win>
    </>
  );
};

// ---------- solution 1: counting ----------
const SolCount: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 450, STEP = 150, CY = 340;
  const vals = [1, 2, 4, 8, 16, 32, 64];
  const ringOn = (i: number): string | undefined => {
    const w1 = f >= b(3, 0.45) && f < b(3, 0.72) && (i === 2 || i === 3);
    const w2 = f >= b(3, 0.72) && f < b(4) && (i === 1 || i === 2);
    return w1 || w2 ? VIO : undefined;
  };
  const slot = (x: number, w: number, label: React.ReactNode, color: string, grey = false, st = 0) => (
    <div style={{ position: 'absolute', left: x, top: 170, width: w, height: 100, boxSizing: 'border-box', background: grey ? '#eef0f5' : '#fff', border: `5px solid ${grey ? '#c9ceda' : color}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: grey ? MET : color, opacity: ease(f, st, 8), whiteSpace: 'nowrap' }}>{label}</div>
  );
  return (
    <>
      {slot(70, 600, f >= b(1, 0.9) ? '1 block = 6' : '1 block', GRN, false, 0)}
      {slot(700, 700, f >= b(3, 0.9) ? '2 different blocks = 21' : '2 different blocks', VIO, false, b(0, 0.2))}
      {slot(1430, 420, '3+ blocks ✗', RED, true, b(0, 0.5))}
      {vals.map((v, i) => {
        if (i === 0) {
          const st = b(2, 0.1);
          return <div key={v} style={{ transform: `translateX(${(1 - ease(f, st, 14)) * -300}px)` }}><NChip x={X0} y={CY} start={st} h={100} bg="#fde2e2" ring={ringOn(0)}>1</NChip></div>;
        }
        return <NChip key={v} x={X0 + i * STEP} y={CY} start={b(1, 0.1 + 0.09 * i)} h={100} bg="#d7f5ea" ring={ringOn(i)}>{v}</NChip>;
      })}
      <Win from={b(1, 0.85)} to={b(2)}><Label x={960} y={480} start={b(1, 0.85)} size={64} color={GRN} weight={900}>6 numbers</Label></Win>
      <Win from={b(2, 0.3)} to={b(3)}><Label x={960} y={480} start={b(2, 0.3)} size={52} color={RED} weight={800}>1 alone is out of range, but it can be a partner</Label></Win>
      <Win from={b(3)} to={b(4)}>
        <Eq x={620} y={500} tex={T`\dfrac{7\times6}{2}=21`} start={b(3, 0.15)} size={90} />
        <Win from={b(3, 0.45)} to={b(3, 0.72)}><Eq x={1400} y={540} tex={T`8+4=12`} start={b(3, 0.45)} size={88} color={VIO} /></Win>
        <Win from={b(3, 0.72)}><Eq x={1400} y={540} tex={T`4+2=6`} start={b(3, 0.72)} size={88} color={VIO} /></Win>
      </Win>
      <Win from={b(4)} to={b(5)}>
        <Eq x={960} y={530} tex={T`64+32=96\le100`} start={b(4, 0.1)} size={92} />
        <Label x={960} y={680} start={b(4, 0.55)} size={56} color={VIO} weight={900}>different pairs → different numbers</Label>
      </Win>
      <Win from={b(5)}>
        <Win from={b(5)} to={b(5, 0.6)}><Eq x={700} y={540} tex={T`6+21`} start={b(5, 0.1)} size={110} /></Win>
        <Win from={b(5, 0.6)}><Eq x={700} y={540} tex={T`6+21=27`} start={b(5, 0.6)} size={110} color={OK} /></Win>
        <ChoiceRow cx={700} y={730} size={56} green={[2, lineEnd(scene, 5)]} />
        <Answer x={1620} y={620} value="27" start={lineEnd(scene, 5)} chime={CHIME} />
        <Confetti x={1620} y={620} start={lineEnd(scene, 5)} seed={11} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const LEGEND = (st: number) => <Chip x={60} y={160} start={st} color={VIO} soft size={48} center={false}>shortage = n − (2s in n!)</Chip>;
const Sol2: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cols = [480, 960, 1440];
  const row = (y: number, vals: string[], st: number) => vals.map((v, i) => <Label key={i} x={cols[i]} y={y} start={st} size={72} weight={900} color={i === 1 ? GRN : i === 2 ? VIO : C.ink}>{v}</Label>);
  const T0 = 280;
  return (
    <>
      {LEGEND(-10)}
      <Win from={0} to={b(3)}>
        {['n', '2s in n!', 'shortage'].map((h, i) => <Label key={h} x={cols[i]} y={T0 - 20} start={b(0, 0.2)} size={48} color={MET} weight={800}>{h}</Label>)}
        {row(T0 + 50, ['2', '1', '1'], b(0, 0.45))}
        {row(T0 + 150, ['4', '3', '1'], b(0, 0.75))}
        {row(T0 + 250, ['5', '3', '2'], b(2, 0.2))}
        <Win from={b(1)} to={b(3)}>
          <Eq x={960} y={640} tex={T`5! = 4! \times 5`} start={b(1, 0.2)} size={84} />
          <Label x={960} y={745} start={b(1, 0.6)} size={52} color={RED} weight={800}>5 is odd: no new 2s</Label>
        </Win>
        <Win from={b(2)}>
          <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 900, opacity: ease(f, b(2, 0.3), 8) }}>
            <path d="M1700 385 L1700 535" stroke={VIO} strokeWidth={8} fill="none" />
            <path d="M1680 515 L1700 540 L1720 515" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <Label x={1790} y={430} start={b(2, 0.4)} size={72} color={VIO} weight={900}>+1</Label>
        </Win>
      </Win>
      <Win from={b(3)} to={b(5)}>
        <Eq x={960} y={250} tex={T`6!=1\cdot2\cdot3\cdot4\cdot5\cdot6`} start={b(3, 0.1)} size={76} />
        {[1, 2, 3, 4, 5, 6].map((k, i) => {
          const even = k % 2 === 0;
          const odd2 = f >= b(4, 0.15) && !even;
          return <NChip key={k} x={580 + i * 130} y={360} start={b(3, 0.05 + 0.04 * i)} w={110} h={110} bg={even && f >= b(3, 0.35) ? GRN : '#fff'} dim={odd2 ? 0.35 : 1}><span style={{ color: even && f >= b(3, 0.35) ? '#fff' : C.ink }}>{k}</span></NChip>;
        })}
        <Win from={b(3, 0.5)} to={b(4)}><Eq x={960} y={560} tex={T`3 \xrightarrow{\times 2} 6`} start={b(3, 0.55)} size={96} /></Win>
        <Win from={b(4)}>
          <Label x={960} y={490} start={b(4, 0.2)} size={48} color={MET} weight={800}>1, 3, 5 are odd: no 2s</Label>
          <Eq x={960} y={570} tex={T`2\cdot4\cdot6 = 2^{3}\times(1\cdot2\cdot3)`} start={b(4, 0.3)} size={76} />
          <Eq x={960} y={680} tex={T`= 2^{3}\times 3!`} start={b(4, 0.65)} size={84} />
        </Win>
      </Win>
      <Win from={b(5)}>
        <Eq x={960} y={290} tex={T`3 \to 6:\ +3`} start={b(5, 0.1)} size={84} />
        <Eq x={960} y={400} tex={T`2\text{s}:\ 1 \to 4:\ +3`} start={b(5, 0.3)} size={84} />
        <Label x={960} y={510} start={b(5, 0.55)} size={64} color={VIO} weight={900}>shortage 2 → 2, same!</Label>
        <Chip x={480} y={650} start={b(5, 0.7)} color={VIO} soft size={48}>even → next odd: +1</Chip>
        <Chip x={1380} y={650} start={b(5, 0.82)} color={VIO} soft size={48}>×2: same</Chip>
      </Win>
    </>
  );
};

// ---------- solution 2: doubling list ----------
const SolList: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 330, STEP = 150, Y0 = 280, DY = 82;
  const rows: number[][] = [[1, 2, 4, 8, 16, 32, 64]];
  for (let r = 1; r <= 6; r++) { const a: number[] = []; for (let v = 2 ** r + 1; v <= 100; v *= 2) a.push(v); rows.push(a); }
  const ringed = (k: number, j: number) => {
    const t0 = b(3, 0.15), t1 = b(3, 0.3), t2 = b(3, 0.45), t3 = b(3, 0.6), t4 = b(3, 0.8);
    const lit = f >= b(3) && f < b(4);
    if (!lit) return undefined;
    if (k === 2 && j === 3 && f >= t0) return GRN;
    if (k === 2 && j === 2 && f >= t1) return GRN;
    if (k === 2 && j === 1 && f >= t2) return GRN;
    if (k === 2 && j === 0 && f >= t3) return GRN;
    if (k === 0 && j === 2 && f >= t4) return GRN;
    return undefined;
  };
  const lab = (y: number, txt: string, st: number, color: string) => (
    f >= st ? <div style={{ position: 'absolute', left: 40, top: y, width: 270, textAlign: 'right', fontSize: 48, fontWeight: 900, color, opacity: ease(f, st, 8), whiteSpace: 'nowrap' }}>{txt}</div> : null
  );
  let n = 0;
  return (
    <>
      {LEGEND(-10)}
      {lab(Y0 + 8, 'shortage 1', b(0, 0.6), GRN)}
      {rows.map((arr, k) =>
        arr.map((v, j) => {
          let st: number;
          if (k === 0) st = b(0, 0.1 + 0.08 * j);
          else if (j === 0) st = b(1, 0.1 + 0.1 * k);
          else { n++; st = b(2, 0.04 + 0.027 * n); }
          return (
            <div key={`${k}-${j}`}>
              <NChip x={X0 + j * STEP} y={Y0 + k * DY} start={st} h={70} fs={48} bg={k === 0 ? '#d7f5ea' : 'rgba(123,97,255,0.16)'} dim={k === 0 && j === 0 ? 0.35 : 1} ring={ringed(k, j)}>{v}</NChip>
              {j < arr.length - 1 && f >= st + 6 && <div style={{ position: 'absolute', left: X0 + j * STEP + 112, top: Y0 + k * DY + 14, width: STEP - 114, textAlign: 'center', fontSize: 40, fontWeight: 900, color: MET, opacity: ease(f, st + 6, 8) }}>→</div>}
            </div>
          );
        }),
      )}
      {Array.from({ length: 6 }, (_, r) => lab(Y0 + (r + 1) * DY + 8, `${2 ** (r + 1)} + 1`, b(1, 0.1 + 0.1 * (r + 1)), VIO))}
      {rows.map((arr, k) => (k === 0 ? null : <Label key={k} x={1500} y={Y0 + k * DY + 4} start={b(2, 0.75 + 0.03 * k)} size={56} color={VIO} weight={900}>{7 - k}</Label>))}
      <Label x={1500} y={Y0 + 4} start={b(0, 0.8)} size={56} color={GRN} weight={900}>6</Label>
      <Win from={b(3)}>
        <MiniCard x={60} y={600} w={1380} h={245} start={b(3)} />
      </Win>
      <Win from={b(3)} to={b(4)}>
        <Eq x={750} y={612} tex={T`40 \xrightarrow{\div 2} 20 \xrightarrow{\div 2} 10 \xrightarrow{\div 2} 5`} start={b(3, 0.2)} size={66} />
        <Eq x={560} y={725} tex={T`5-1=4`} start={b(3, 0.7)} size={84} />
        <Tick x={1090} y={735} start={b(3, 0.85)}>4 is a power of 2</Tick>
      </Win>
      <Win from={b(4)} to={b(5)}>
        <Eq x={750} y={608} tex={T`6+5+4+3+2+1=21`} start={b(4, 0.1)} size={72} />
        <Eq x={520} y={708} tex={T`21+6=27`} start={b(4, 0.5)} size={84} color={OK} />
        <Tick x={1080} y={722} start={b(4, 0.8)}>same answer</Tick>
      </Win>
      <Win from={b(5)}>
        <Chip x={750} y={625} start={b(5, 0.1)} color={VIO} soft size={48}>Test one n → blocks</Chip>
        <Chip x={750} y={735} start={b(5, 0.4)} color={GRN} soft size={48}>Build the list → doubling</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const head = (st: number, txt: string) => (
    <>
      <Label x={230} y={185} start={st} size={64} color={RED} weight={900} center={false}>{txt}</Label>
      <Chip x={1330} y={190} start={st + 4} color={OK} soft size={48} center={false}>6 + 21 = 27</Chip>
    </>
  );
  const strip = (x: number, y: number, st: number) => (
    <>
      {[2, 4, 8, 16, 32, 64].map((v, i) => <NChip key={v} x={x + i * 150} y={y} start={st + i * 3} h={80} bg="#d7f5ea">{v}</NChip>)}
    </>
  );
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={b(1)}>
        <Card x={170} y={160} w={1580} h={650} start={0} />
        {head(6, 'Choice A · 6')}
        <Label x={960} y={290} start={b(0, 0.1)} size={60} color={RED} weight={900}>only powers of 2</Label>
        <Block x={690} y={380} s={80} n={4} greens={[-1, -1]} red={-1} start={b(0, 0.3)} />
        <Block x={690 + tw(4, 80, 8) + 70} y={380} s={80} n={2} greens={[-1]} red={-1} start={b(0, 0.3)} />
        <Eq x={960} y={510} tex={T`6 = 4 + 2`} start={b(0, 0.45)} size={88} />
        <Tick x={960} y={650} start={b(0, 0.7)}>two short: allowed</Tick>
      </Win>
      <Win from={b(1)} to={b(2)}>
        <Card x={170} y={160} w={1580} h={650} start={b(1)} />
        {head(b(1) + 6, 'Choice B · 21')}
        <Label x={960} y={290} start={b(1, 0.1)} size={60} color={RED} weight={900}>exactly two short only</Label>
        <Block x={612} y={370} s={80} n={8} greens={[-1, -1, -1]} red={-1} start={b(1, 0.25)} />
        <Eq x={960} y={510} tex={T`8!:\ 7 \ge 8-2=6`} start={b(1, 0.35)} size={88} />
        <Tick x={960} y={650} start={b(1, 0.65)}>one short is even better</Tick>
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Card x={170} y={160} w={1580} h={650} start={b(2)} />
        {head(b(2) + 6, 'Choice D · 28')}
        <Eq x={960} y={300} tex={T`6 + 21 + \textcolor{#ef4343}{1} = 28`} start={b(2, 0.2)} size={104} />
        <Chip x={620} y={470} start={b(2, 0.4)} color={RED} soft size={64}>n = 1</Chip>
        <Cross x={840} y={500} start={b(2, 0.55)} size={90} />
        <Eq x={1250} y={470} tex={T`2 \le n`} start={b(2, 0.6)} size={88} />
        <Label x={960} y={650} start={b(2, 0.75)} size={60} color={RED} weight={900}>the range starts at 2</Label>
      </Win>
      <Win from={b(3)}>
        <Card x={170} y={160} w={1580} h={650} start={b(3)} />
        {head(b(3) + 6, 'Choice E · 34')}
        {strip(530, 310, b(3, 0.1))}
        <div style={{ opacity: 0.5 }}>{strip(530, 420, b(3, 0.4))}</div>
        {f >= b(3, 0.55) && <div style={{ position: 'absolute', left: 520, top: 457, width: 880, height: 8, background: RED, borderRadius: 4, opacity: ease(f, b(3, 0.55), 8) }} />}
        <Eq x={960} y={560} tex={T`28 + 6 = 34`} start={b(3, 0.6)} size={100} />
        <Label x={960} y={700} start={b(3, 0.8)} size={60} color={RED} weight={900}>powers of 2 counted twice</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard y={300} w={1800} sz={58} start={0}>{QTEXT(at(scene, 1, 0.3), INF, INF, '40')}</QCard>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard y={290} w={1240} sz={46}>{QTEXT(INF, INF, INF, '40')}</QCard>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 530, STEP = 150;
  return (
    <>
      {[1, 2, 4, 8, 16, 32].map((v, i) => {
        if (i === 0) {
          const st = b(1, 0.1);
          return <div key={v} style={{ transform: `translateX(${(1 - ease(f, st, 14)) * -300}px)` }}><NChip x={X0} y={190} start={st} h={100} bg="#fde2e2">1</NChip></div>;
        }
        return <NChip key={v} x={X0 + i * STEP} y={190} start={b(0, 0.1 + 0.12 * i)} h={100} bg="#d7f5ea">{v}</NChip>;
      })}
      <Win from={b(0, 0.8)} to={b(1)}><Label x={960} y={320} start={b(0, 0.8)} size={64} color={GRN} weight={900}>5 numbers</Label></Win>
      <Win from={b(1)} to={b(3)}>
        <Eq x={560} y={400} tex={T`\dfrac{6\times5}{2}=15`} start={b(1, 0.3)} size={90} />
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={1380} y={420} tex={T`32+16=48>40`} start={b(2, 0.15)} size={80} color={RED} />
        <Eq x={960} y={640} tex={T`15-1=14`} start={b(2, 0.45)} size={100} />
        <Tick x={960} y={760} start={b(2, 0.75)}>next biggest: 32 + 8 = 40 fits</Tick>
      </Win>
      <Win from={b(3)}>
        <Win from={b(3)} to={b(3, 0.6)}><Eq x={800} y={470} tex={T`5+14`} start={b(3, 0.1)} size={130} /></Win>
        <Win from={b(3, 0.6)}><Eq x={800} y={470} tex={T`5+14=19`} start={b(3, 0.6)} size={130} color={OK} /></Win>
        <Answer x={1620} y={560} value="19" start={lineEnd(scene, 3)} chime={CHIME} />
        <Confetti x={1620} y={560} start={lineEnd(scene, 3)} seed={5} />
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
        <Label x={400 + tw(8, 80, 8) / 2} y={200} start={b(0, 0.05)} size={64} color={VIO} weight={900}>8</Label>
        <Label x={400 + tw(8, 80, 8) + 80 + tw(4, 80, 8) / 2} y={200} start={b(0, 0.05)} size={64} color={VIO} weight={900}>4</Label>
        <Block x={400} y={300} s={80} n={8} greens={[b(0, 0.2), b(0, 0.35), b(0, 0.5)]} red={b(0, 0.6)} />
        <Block x={400 + tw(8, 80, 8) + 80} y={300} s={80} n={4} greens={[b(0, 0.2), b(0, 0.35)]} red={b(0, 0.6)} />
        <Label x={960} y={450} start={b(0, 0.7)} size={80} color={RED} weight={900}>12! → 2 short</Label>
      </Win>
      <Win from={b(1)} to={b(1, 0.5)}><Eq x={960} y={320} tex={T`n! \div 2^{n-2}\ ?`} start={b(1, 0.05)} size={110} /></Win>
      <Win from={b(1, 0.5)}><Chip x={960} y={320} start={b(1, 0.5)} color={VIO} size={96}>1 or 2 blocks?</Chip></Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-halve': SolHalve,
  'sol1-blocks': SolBlocks,
  'sol1-count': SolCount,
  sol2: Sol2,
  'sol2-list': SolList,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 8 squares as a 4x2 grid, 7 green with a 2 and one red dashed "?". No answer, no rule.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Always', <span key="s" style={{ color: RED }}>Short?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {Array.from({ length: 8 }, (_, i) => {
        const x = 20 + (i % 4) * 150, y = 20 + Math.floor(i / 4) * 150;
        return i < 7 ? <Sq key={i} x={x} y={y} s={136} g={-1} gi={1} mark="2" /> : <Sq key={i} x={x} y={y} s={136} red={-100} mark="?" />;
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 340, textAlign: 'center' }}><Tex tex={T`8!`} size={170} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
