import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-next-door-coins-45-gaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const NEVER = 1e9;
const PUR = '#7b61ff';
const ORG = '#f59f0a';
const TEAL = '#0891b2';
const GRN = '#21c45d';
const RED = '#ef4343';
const GREY = '#d5d9e4';
const INK = C.ink;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------------------------------------------------------------- building blocks
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, style, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, ...style }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 52, color, box, center }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 170, top: y - 60, width: 340, height: 120, borderRadius: 60, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
      {value}
    </div>
  );
};

/** Round coin centred on (x, y). */
const Coin: React.FC<{ x: number; y: number; d?: number; color: string; start?: number; end?: number; dy?: number; fs?: number; children: React.ReactNode }> = ({ x, y, d = 150, color, start = -99, end, dy = 0, fs, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2 + dy, width: d, height: d, borderRadius: '50%', background: color, border: `${d * 0.06}px solid rgba(0,0,0,0.18)`, boxSizing: 'border-box', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? d * 0.34, fontWeight: 900, opacity: o, transform: `scale(${0.8 + 0.2 * o})`, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>
      {children}
    </div>
  );
};

/** A tile that is grey until `g` (green) or `r` (red); `q` = still a dashed "?" tile until that frame. */
const Tile: React.FC<{ x: number; y: number; w: number; h?: number; label?: string; fs?: number; g?: number; r?: number; start?: number; end?: number; q?: number }> = ({
  x, y, w, h = w, label, fs = 48, g = NEVER, r = NEVER, start = -99, end, q = -1,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const isQ = f < q;
  const red = f >= r;
  const green = f >= g;
  const t = Math.max(red ? r : -99, green ? g : -99, q > 0 && !isQ ? q : -99);
  const pulse = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 14)));
  const bg = isQ ? '#fff' : red ? RED : green ? GRN : GREY;
  const txt = isQ ? '?' : label;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w - 4, height: h - 4, boxSizing: 'border-box', background: bg, border: isQ ? `5px dashed ${RED}` : 'none', borderRadius: Math.min(14, w * 0.2), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: isQ ? RED : !red && !green ? '#6b7280' : '#fff', opacity: o, transform: `scale(${pulse})`, zIndex: pulse > 1.02 ? 2 : 0 }}>
      {txt ?? (red && !isQ ? <span style={{ fontSize: Math.min(40, w * 0.6) }}>✗</span> : null)}
      {txt && red && !isQ && <span style={{ position: 'absolute', right: 3, top: -2, fontSize: Math.min(26, w * 0.34) }}>✗</span>}
    </div>
  );
};

const Bar: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number }> = ({ x, y, w, h, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: h / 2, opacity: o }} />;
};

/** Horizontal bracket over [x1, x2] at y with a label above it. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x1, x2, y, start, end, color = INK, size = 48, children }) => (
  <>
    <Bar x={x1 + 4} y={y} w={x2 - x1 - 8} h={8} color={color} start={start} end={end} />
    <Lbl x={(x1 + x2) / 2} y={y - size - 14} w={400} center start={start} end={end} size={size} color={color}>{children}</Lbl>
  </>
);

// ---------------------------------------------------------------- question card + choices
const CH = ['45', '79', '89', '90', '109'];
const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number; w?: number; size?: number; dim?: boolean }> = ({ x, y, start, green, w = 300, size = 54, dim }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i;
        const lit = ease(f, start(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 24), top: y, width: w, height: 88, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', opacity: dim ? 0.45 + 0.55 * lit : 1, background: isG ? GRN : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? GRN : lit > 0.5 && dim ? PUR : C.line}`, transform: `scale(${1 + 0.06 * Math.sin(Math.PI * lit)})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

const QCard: React.FC<{ s: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ s, hl = true, x = 80, y = 125, w = 1760, size = 48 }) => {
  const h = (i: number, t: number) => (hl ? L(s, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Coins come in <b style={{ color: PUR }}>a</b> cents and <b style={{ color: ORG }}>a + 1</b> cents, for some whole number a &gt; 1. <Hl on={h(1, 0.3)}>Exactly 45 positive amounts</Hl> cannot be paid. What is the <Hl on={h(2, 0.3)}>largest</Hl> amount that cannot be paid?
    </div>
  );
};

const CoinPair: React.FC<{ x: number; y: number; d?: number; start?: number; end?: number; dy?: number }> = ({ x, y, d = 200, start = -99, end, dy }) => (
  <>
    <Coin x={x} y={y} d={d} color={PUR} start={start} end={end} dy={dy}>a¢</Coin>
    <Coin x={x + d * 1.25} y={y} d={d} color={ORG} start={start} end={end} dy={dy} fs={d * 0.27}>a + 1¢</Coin>
  </>
);

// ---------------------------------------------------------------- intro
const Gumballs = ['#ef4343', '#f59f0a', '#7b61ff', '#0cc281', '#3c83f6', '#e0529c'];
const GBALLS = [[-80, -40], [-20, -90], [50, -50], [-60, 40], [10, 10], [80, 30], [-10, 80], [-100, -100], [95, -110], [20, -150], [-90, 110]];
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bounce = (k: number) => {
    const x = (f - L(scene, 0, 0.15 + k * 0.18)) / 26;
    return x > 0 && x < 1 ? -Math.sin(x * Math.PI) * 60 : 0;
  };
  const t1 = L(scene, 1, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 235, top: 170, width: 300, height: 300, borderRadius: '50%', background: 'rgba(60,131,246,0.12)', border: '10px solid #3c83f6', boxSizing: 'border-box' }} />
      {GBALLS.map(([dx, dy], i) => (
        <div key={i} style={{ position: 'absolute', left: 385 + dx - 24, top: 320 + dy - 24, width: 48, height: 48, borderRadius: '50%', background: Gumballs[i % 6] }} />
      ))}
      <div style={{ position: 'absolute', left: 225, top: 470, width: 320, height: 300, borderRadius: 34, background: '#e0529c' }} />
      <div style={{ position: 'absolute', left: 345, top: 520, width: 80, height: 14, borderRadius: 7, background: '#333' }} />
      <div style={{ position: 'absolute', left: 300, top: 640, width: 170, height: 90, borderRadius: 18, background: '#6b2147' }} />
      <Coin x={800} y={480} d={190} color={PUR} dy={bounce(0)}>4¢</Coin>
      <Coin x={1030} y={480} d={190} color={ORG} dy={bounce(1)}>5¢</Coin>
      <div style={{ position: 'absolute', left: 1330, top: 140, width: 330, height: 170, borderRadius: 28, background: '#fff', border: '8px solid #333', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.12)' }}>11¢</div>
      <Lbl x={1495} y={110} start={t1 + 3} size={170} color={RED} w={200} center style={{ transform: `translateY(${(1 - ease(f, t1 + 3, 8)) * 12}px) scale(${pop(f, t1 + 3)})`, top: 123 }}>✗</Lbl>
      <Row x={1230} y={420} tex={T`4+4=8`} start={t1 + 30} />
      <Row x={1230} y={500} tex={T`4+5=9`} start={t1 + 42} />
      <Row x={1230} y={580} tex={T`5+5=10`} start={t1 + 54} />
      <Row x={1230} y={660} tex={T`4+4+4=12`} start={t1 + 66} />
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SceneComponent = ({ scene }) => {
  const pill = [0.12, 0.3, 0.48, 0.66, 0.86].map((t) => L(scene, 3, t));
  return (
    <>
      <QCard s={scene} />
      <CoinPair x={330} y={520} d={220} />
      <Choices x={80} y={680} start={(i) => pill[i]} dim />
    </>
  );
};

// ---------------------------------------------------------------- asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const pairs: [string, string, number, number][] = [['4¢', '5¢', 0.04, 0.34], ['6¢', '7¢', 0.36, 0.66], ['?', '?', 0.68, 1.0]];
  const dotAt = (i: number) => L(scene, 1, 0.3 + 0.5 * (i / 45));
  const stack = (x: number, color: string, label: string) => range(4).map((k) => (
    <Coin key={k} x={x} y={430 - k * 26} d={150} color={color} start={t1 + 4 + k * 5} fs={k === 3 ? 44 : 20}>{k === 3 ? label : ''}</Coin>
  ));
  return (
    <>
      {pairs.map(([a, b, s0, s1], i) => (
        <div key={i}>
          <Coin x={260} y={400} d={190} color={i < 2 ? PUR : '#9aa1b2'} start={L(scene, 0, s0)} end={L(scene, 0, s1)}>{a}</Coin>
          <Coin x={500} y={400} d={190} color={i < 2 ? ORG : '#9aa1b2'} start={L(scene, 0, s0)} end={L(scene, 0, s1)}>{b}</Coin>
        </div>
      ))}
      {stack(260, PUR, 'a¢')}
      {stack(500, ORG, 'a+1¢')}
      {range(45).map((i) => {
        const r = Math.floor(i / 9), c = i % 9;
        return <Tile key={i} x={960 + c * 76} y={210 + r * 76} w={76} start={dotAt(i)} r={-99} />;
      })}
      <Lbl x={1250} y={620} w={700} center start={L(scene, 1, 0.85)} size={64} color={RED}>45 can't be paid</Lbl>
      <div style={{ position: 'absolute', left: 960 + 8 * 76 - 12, top: 210 + 4 * 76 - 12, width: 100, height: 100, borderRadius: '50%', border: `8px solid ${PUR}`, boxSizing: 'border-box', opacity: ease(f, L(scene, 2, 0.1), 8) }} />
      <Lbl x={1740} y={270 + 4 * 76} start={L(scene, 2, 0.1)} size={90} color={PUR} w={120} center>?</Lbl>
    </>
  );
};

// ---------------------------------------------------------------- try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard s={scene} hl={false} x={80} y={125} w={1180} size={44} />
    <CoinPair x={220} y={470} d={170} />
    <Choices x={80} y={640} start={() => -99} w={230} size={46} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- sol1-small
const AX = (i: number) => 120 + (i - 1) * 84; // Strip A tile i, left edge
const ACX = (i: number) => AX(i) + 40;
export const Small: SceneComponent = ({ scene }) => {
  const g: Record<number, number> = { 4: L(scene, 1, 0.3), 5: L(scene, 1, 0.6) };
  [8, 9, 10].forEach((n, k) => (g[n] = L(scene, 2, 0.45 + 0.17 * k)));
  [12, 13, 14, 15].forEach((n, k) => (g[n] = L(scene, 3, 0.05 + 0.08 * k)));
  [16, 17, 18, 19, 20].forEach((n, k) => (g[n] = L(scene, 3, 0.45 + 0.1 * k)));
  const r: Record<number, number> = { 1: L(scene, 4, 0.2), 2: L(scene, 4, 0.27), 3: L(scene, 4, 0.34), 6: L(scene, 4, 0.5), 7: L(scene, 4, 0.57), 11: L(scene, 4, 0.8) };
  const sums: [string, number][] = [[T`4+4=8`, 0.45], [T`4+5=9`, 0.62], [T`5+5=10`, 0.79]];
  const brs: [number, number, string, number, number][] = [[4, 5, '1 coin', 1, 0.2], [8, 10, '2 coins', 2, 0.45], [12, 15, '3 coins', 3, 0.0], [16, 20, '4 coins', 3, 0.4]];
  return (
    <>
      <Coin x={170} y={190} d={110} color={PUR} start={L(scene, 0, 0.1)}>4¢</Coin>
      <Coin x={320} y={190} d={110} color={ORG} start={L(scene, 0, 0.3)}>5¢</Coin>
      {range(20).map((k) => (
        <Tile key={k} x={AX(k + 1)} y={350} w={84} h={96} label={String(k + 1)} g={g[k + 1] ?? NEVER} r={r[k + 1] ?? NEVER} />
      ))}
      <div style={{ position: 'absolute', left: AX(16) - 4, top: 340, width: 6, height: 116, background: '#333', borderRadius: 3, opacity: ease(useCurrentFrame(), L(scene, 3, 0.6), 8) }} />
      {brs.map(([a, b, lab, li, lt]) => (
        <Brace key={lab} x1={AX(a)} x2={AX(b) + 84} y={320} start={L(scene, li, lt)} color={PUR} size={48}>{lab}</Brace>
      ))}
      {sums.map(([t, tt], k) => (
        <Row key={k} x={260 + k * 480} y={560} tex={t} size={60} start={L(scene, 2, tt)} end={L(scene, 3, 0)} box={PUR} />
      ))}
      <Lbl x={960} y={680} w={1400} center start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={48} color={C.muted}>swap a 4 for a 5: one cent more</Lbl>
      {[[2, 0.1, '3'], [(6 + 7) / 2, 0.4, '2'], [11, 0.7, '1']].map(([c, t, lab]) => (
        <Lbl key={String(lab)} x={ACX(1) + (Number(c) - 1) * 84} y={475} w={84} center start={L(scene, 5, Number(t))} size={64} color={RED}>{lab}</Lbl>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- sol1-why  (a = 6 picture, labels only)
const WX = (i: number) => 100 + (i - 1) * 50;
const WCX = (i: number) => WX(i) + 23;
const WGREEN: [number, number][] = [[6, 7], [12, 14], [18, 21], [24, 28], [30, 35]];
const WRED: [number, number][] = [[1, 5], [8, 11], [15, 17], [22, 23], [29, 29]];
export const Why: SceneComponent = ({ scene }) => {
  const gT: Record<number, number> = {};
  WGREEN.forEach(([a, b], k) => range(b - a + 1).forEach((j) => (gT[a + j] = L(scene, 0, 0.08 + 0.17 * k + 0.01 * j))));
  const rT: Record<number, number> = {};
  WRED.forEach(([a, b], k) => range(b - a + 1).forEach((j) => (rT[a + j] = k === 0 ? L(scene, 3, 0.05 + 0.1 * j) : L(scene, 4, 0.05 + 0.15 * k))));
  const starts = [6, 12, 18, 24, 30];
  const names = ['a', '2a', '3a', '4a', '5a'];
  const labels = [T`a-1`, T`a-2`, T`a-3`, T`a-4`, '1'];
  return (
    <>
      {range(35).map((k) => (
        <Tile key={k} x={WX(k + 1)} y={420} w={50} h={80} g={gT[k + 1] ?? NEVER} r={rT[k + 1] ?? NEVER} />
      ))}
      {starts.map((s, k) => (
        <div key={s}>
          <Bar x={WX(s)} y={510} w={46} h={10} color={PUR} start={L(scene, 1, 0.05 + 0.1 * k)} />
          <Lbl x={WX(s) + 23} y={525} w={100} center start={L(scene, 1, 0.05 + 0.1 * k)} size={52} color={PUR}>{names[k]}</Lbl>
        </div>
      ))}
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          <Bar x={WX(starts[k]) + 20} y={350} w={WX(starts[k + 1]) - WX(starts[k]) - 6} h={10} color={k === 0 ? PUR : PUR} start={L(scene, 1, 0.2 + 0.18 * k)} end={L(scene, 2, 0)} />
          <Lbl x={(WX(starts[k]) + WX(starts[k + 1])) / 2 + 20} y={285} w={80} center start={L(scene, 1, 0.2 + 0.18 * k)} end={L(scene, 2, 0)} size={52} color={PUR}>a</Lbl>
        </div>
      ))}
      <Card x={80} y={580} w={840} start={L(scene, 0, 0.35)} end={L(scene, 1, 0.3)} size={48} color={PUR}>2 coins: 2 swaps → 3 amounts</Card>
      <Card x={980} y={580} w={840} start={L(scene, 0, 0.65)} end={L(scene, 1, 0.3)} size={48} color={PUR}>3 coins: 3 swaps → 4 amounts</Card>
      {/* line 2: one arrow split into block + gap */}
      <Bar x={WX(6)} y={350} w={WX(8) - WX(6)} h={14} color={GRN} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />
      <Bar x={WX(8)} y={350} w={WX(12) - WX(8) - 6} h={14} color={RED} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} />
      <Lbl x={(WX(6) + WX(8)) / 2} y={290} w={140} center start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={48} color={GRN}>block</Lbl>
      <Lbl x={(WX(8) + WX(12)) / 2} y={290} w={140} center start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} size={48} color={RED}>gap</Lbl>
      <Row x={160} y={600} tex={T`\text{block}+\text{gap}=a`} size={56} start={L(scene, 2, 0.25)} end={L(scene, 3, 0)} box={PUR} />
      <Row x={160} y={710} tex={T`\text{block}+1\ \Rightarrow\ \text{gap}-1`} size={56} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} box={RED} />
      {/* line 3-4: red runs */}
      <Brace x1={WX(1)} x2={WX(5) + 50} y={370} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} color={RED} size={52}>
        <Tex tex={T`1\ \dots\ a-1`} size={52} color={RED} />
      </Brace>
      <Row x={WCX(3)} y={620} tex={T`\text{count: }a-1`} size={56} start={L(scene, 3, 0.5)} end={L(scene, 4, 0.1)} color={RED} center />
      {WRED.map(([a, b], k) => (
        <Lbl key={k} x={(WX(a) + WX(b) + 46) / 2} y={350} w={150} center start={L(scene, 4, 0.05 + 0.15 * k)} size={52} color={RED}>
          <Tex tex={labels[k]} size={52} color={RED} />
        </Lbl>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: [number, number, number, number][] = [ // [add, total, line, t]
    [1, 1, 0, 0.42], [2, 3, 0, 0.55], [3, 6, 0, 0.68], [4, 10, 0, 0.8], [5, 15, 0, 0.92],
    [6, 21, 1, 0.08], [7, 28, 1, 0.25], [8, 36, 1, 0.42], [9, 45, 1, 0.62],
  ];
  const t2 = L(scene, 2, 0);
  const flip = ease(f, L(scene, 2, 0.7), 12);
  return (
    <>
      <Row x={110} y={120} tex={T`(a-1)+(a-2)+\dots+1=45`} size={72} start={L(scene, 0, 0.0)} />
      {steps.map(([add, total, li, t], k) => (
        <div key={k}>
          <Lbl x={110 + k * 190} y={300} w={170} center start={L(scene, li, t) - 6} size={50} color={C.muted}>+{add}</Lbl>
          <Lbl x={110 + k * 190} y={365} w={170} center start={L(scene, li, t)} size={68} color={total === 45 ? GRN : INK}>{total}</Lbl>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 110 + 8 * 190 - 93, top: 285, width: 186, height: 170, borderRadius: 45, border: `7px solid ${PUR}`, boxSizing: 'border-box', opacity: ease(f, L(scene, 1, 0.75), 8) }} />
      <Row x={160} y={510} tex={T`a-1=9`} size={72} start={t2} box={PUR} />
      <Row x={760} y={510} tex={T`a=10`} size={72} start={L(scene, 2, 0.35)} box={GRN} />
      <Coin x={1230} y={640} d={190} color={PUR} start={t2 + 8}>{flip < 0.5 ? 'a¢' : '10¢'}</Coin>
      <Coin x={1480} y={640} d={190} color={ORG} start={t2 + 8} fs={flip < 0.5 ? 50 : 62}>{flip < 0.5 ? 'a+1¢' : '11¢'}</Coin>
    </>
  );
};

// ---------------------------------------------------------------- sol1-last
const BX = (j: number) => 150 + j * 180;
const BASE = 640;
const Bars: React.FC<{ start: (j: number) => number; end?: (j: number) => number; shrink?: (j: number) => number; green?: boolean }> = ({ start, end, shrink, green = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(9).map((j) => {
        const len = 9 - j;
        const h = len * 48 * (1 - (shrink ? ease(f, shrink(j), 14) : 0));
        const e = end?.(j);
        return (
          <div key={j}>
            <Bar x={BX(j)} y={BASE - Math.max(h, 0)} w={90} h={Math.max(h, 1)} color={RED} start={start(j)} end={e} />
            {h > 20 && <Lbl x={BX(j) + 45} y={BASE - h - 62} w={90} center start={start(j)} end={e} size={52} color={RED}>{len}</Lbl>}
            {green && <Bar x={BX(j) + 90} y={BASE - 70} w={90} h={70} color={GRN} start={start(j) + 4} end={e} />}
            {green && <Lbl x={BX(j) + 135} y={BASE + 18} w={170} center start={start(j) + 4} end={e} size={48} color={C.muted}>{j + 1}</Lbl>}
            {green && j === 0 && <Lbl x={BX(0)} y={BASE + 80} w={600} start={start(0) + 4} end={e} size={48} color={C.muted}>green bar = coins</Lbl>}
          </div>
        );
      })}
    </>
  );
};
const BTX = (n: number) => 120 + (n - 78) * 70;
export const Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reveal = endOf(scene, 4);
  const sT = L(scene, 2, 0);
  const g: Record<number, number> = {};
  range(9).forEach((k) => (g[80 + k] = L(scene, 2, 0.1 + 0.03 * k)));
  range(10).forEach((k) => (g[90 + k] = L(scene, 2, 0.52 + 0.035 * k)));
  g[100] = L(scene, 3, 0.1);
  g[101] = L(scene, 3, 0.16);
  return (
    <>
      <Bars start={(j) => L(scene, 0, 0.08 + 0.09 * j)} end={() => sT} />
      <div style={{ position: 'absolute', left: BX(8) - 10, top: BASE - 48 - 72, width: 110, height: 132, borderRadius: 24, border: `8px solid ${PUR}`, boxSizing: 'border-box', opacity: ease(f, L(scene, 1, 0.1), 8) * (1 - ease(f, sT, 8)) }} />
      <Lbl x={BX(8) + 45} y={BASE - 250} w={300} center start={L(scene, 1, 0.1)} end={sT} size={52} color={PUR}>the 9th gap</Lbl>
      {/* Strip B: 78..101 */}
      <Lbl x={60} y={440} start={sT} size={56} color={C.muted}>…</Lbl>
      <Lbl x={1818} y={440} start={sT} size={56} color={C.muted}>…</Lbl>
      {range(24).map((k) => {
        const n = 78 + k;
        const red = n === 78 || n === 79 || n === 89;
        return <Tile key={n} x={BTX(n)} y={420} w={70} h={80} label={String(n)} fs={34} start={sT} g={g[n] ?? NEVER} r={red ? sT + 4 : NEVER} q={n === 89 ? reveal : -1} />;
      })}
      {[[80, 0.15, 340], [88, 0.4, 340], [90, 0.58, 340], [99, 0.88, 340]].map(([n, t, y]) => (
        <Lbl key={n} x={BTX(n) + 33} y={y} w={90} center start={L(scene, 2, t)} size={52} color={PUR}>{n}</Lbl>
      ))}
      <Lbl x={BTX(100) + 33} y={280} w={110} center start={L(scene, 3, 0.1)} size={52} color={PUR}>100</Lbl>
      <Row x={120} y={530} tex={T`8\text{ coins: }8\times10=80\ \text{to}\ 8\times11=88`} start={L(scene, 2, 0.15)} />
      <Row x={120} y={610} tex={T`9\text{ coins: }9\times10=90\ \text{to}\ 9\times11=99`} start={L(scene, 2, 0.6)} />
      <Row x={120} y={690} tex={T`10\text{ coins: }100\ \text{to}\ 110`} start={L(scene, 3, 0.1)} color={PUR} />
      <Row x={120} y={760} tex={T`11\text{ coins: }110\ \text{to}\ 121`} start={L(scene, 3, 0.45)} color={ORG} />
      <Lbl x={1000} y={700} start={L(scene, 3, 0.55)} size={48} color={C.muted}>they overlap: no more gaps</Lbl>
      <Lbl x={BTX(89) + 33} y={272} w={110} center start={reveal} size={60} color={RED}>89</Lbl>
      <Badge x={1520} y={620} value="89 · C" start={reveal} />
      <Confetti x={1520} y={620} start={reveal} seed={7} />
      <Chime start={reveal} />
    </>
  );
};

// ---------------------------------------------------------------- sol2-small (R4)
const RX0 = 380, RY0 = 220, RS = 110;
const R4G = new Set([0, 4, 5, 8, 9, 10]);
export const Small2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (n: number) => {
    if (n === 0) return L(scene, 1, 0.7);
    const idx = [4, 5, 8, 9, 10].indexOf(n);
    return L(scene, 1, 0.1 + 0.12 * idx);
  };
  const redT = (n: number) => L(scene, 3, 0.05 + 0.04 * n);
  // copy of the red staircase: lifts, half turn, lands, goes back
  const t0 = L(scene, 3, 0.45), t1 = L(scene, 3, 0.62), t2 = L(scene, 3, 0.8), t3 = L(scene, 3, 0.93);
  const turn = ease(f, t0, t1 - t0) * (1 - ease(f, t2, t3 - t2));
  const lift = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / (t1 - t0)))) * 0.1;
  const copyO = ease(f, t0 - 6, 8) * (1 - ease(f, t3, 8));
  const cx = RX0 + 2 * RS, cy = RY0 + 1.5 * RS;
  const reds = range(12).filter((n) => !R4G.has(n));
  return (
    <>
      {range(12).map((n) => {
        const r = Math.floor(n / 4), c = n % 4;
        return <Tile key={n} x={RX0 + c * RS} y={RY0 + r * RS} w={RS} label={String(n)} start={L(scene, 0, 0.05 + 0.06 * n)} g={R4G.has(n) ? t(n) : NEVER} r={R4G.has(n) ? NEVER : redT(n)} />;
      })}
      <Lbl x={RX0 + RS / 2 - 100} y={RY0 - 56} w={200} center start={L(scene, 1, 0.7)} size={48} color={GRN}>0 coins</Lbl>
      {/* green staircase outline + counts */}
      {[0, 1, 2].map((r) => (
        <div key={r}>
          <Bar x={RX0 - 18} y={RY0 + r * RS + 6} w={10} h={RS - 14} color={GRN} start={L(scene, 2, 0.1 + 0.2 * r)} />
          <Lbl x={RX0 - 80} y={RY0 + r * RS + 24} w={50} center start={L(scene, 2, 0.1 + 0.2 * r)} size={56} color={GRN}>{r + 1}</Lbl>
          <Lbl x={RX0 + 4 * RS + 40} y={RY0 + r * RS + 24} w={50} center start={L(scene, 3, 0.15 + 0.1 * r)} size={56} color={RED}>{3 - r}</Lbl>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1, height: 1, opacity: copyO, transformOrigin: `${cx}px ${cy}px`, transform: `translate(0, ${-lift * 100}px) rotate(${turn * 180}deg) scale(${1 + lift})`, pointerEvents: 'none' }}>
        {reds.map((n) => {
          const r = Math.floor(n / 4), c = n % 4;
          return <div key={n} style={{ position: 'absolute', left: RX0 + c * RS, top: RY0 + r * RS, width: RS - 4, height: RS - 4, borderRadius: 14, background: 'rgba(239,67,67,0.78)', border: '4px solid #fff', boxSizing: 'border-box' }} />;
        })}
      </div>
      <Row x={1000} y={300} tex={T`6+6=12\text{ squares}`} size={64} start={L(scene, 4, 0.1)} box={PUR} />
      <Row x={1000} y={430} tex={T`0,\ 1,\ 2,\ \dots,\ 11`} size={64} start={L(scene, 4, 0.5)} />
      <Lbl x={RX0 + 3 * RS + RS / 2 - 100} y={RY0 + 2 * RS + RS + 10} w={200} center start={L(scene, 4, 0.7)} size={44} color={RED}>last: red</Lbl>
    </>
  );
};

// ---------------------------------------------------------------- sol2-big (R10)
const BRX = 160, BRY = 200, BS = 66;
export const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reveal = endOf(scene, 3);
  const lastT = L(scene, 1, 0.1);
  return (
    <>
      <Brace x1={BRX} x2={BRX + 10 * BS} y={BRY - 22} start={L(scene, 0, 0.02)} color={PUR} size={52}>a</Brace>
      {range(90).map((n) => {
        const r = Math.floor(n / 10), c = n % 10;
        const green = c <= r;
        const st = L(scene, 0, 0.05 + 0.1 * r);
        const isLast = n === 89;
        return <Tile key={n} x={BRX + c * BS} y={BRY + r * BS} w={BS} fs={30} start={st} label={n === 0 ? '0' : isLast && f >= reveal ? '89' : undefined} g={green ? st + 2 : NEVER} r={green ? NEVER : st + 2} q={isLast ? reveal : -1} />;
      })}
      <div style={{ position: 'absolute', left: BRX + 9 * BS - 8, top: BRY + 8 * BS - 8, width: BS + 12, height: BS + 12, borderRadius: 18, border: `7px solid ${PUR}`, boxSizing: 'border-box', opacity: ease(f, lastT, 8) }} />
      <Lbl x={BRX + 10 * BS + 20} y={BRY + 8 * BS - 6} start={lastT} end={reveal} size={64} color={PUR}>?</Lbl>
      <Lbl x={BRX + 10 * BS + 20} y={BRY + 8 * BS - 10} start={reveal} size={64} color={RED}>89</Lbl>
      <Lbl x={1020} y={200} start={L(scene, 2, 0.35)} end={L(scene, 4, 0)} size={64} color={RED}>45 red</Lbl>
      <Lbl x={1020} y={290} start={L(scene, 2, 0.7)} end={L(scene, 4, 0)} size={64} color={GRN}>45 green</Lbl>
      <Row x={1020} y={400} tex={T`45+45=90\text{ squares}`} size={60} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} />
      <Row x={1020} y={490} tex={T`0,\ 1,\ 2,\ \dots,\ 89`} size={60} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} />
      <Badge x={1400} y={740} value="89 · C" start={reveal} />
      <Confetti x={1400} y={740} start={reveal} seed={11} />
      <Chime start={reveal} />
      <Card x={1000} y={170} w={850} start={L(scene, 4, 0.1)} color={PUR} size={44}>
        <div><Tex tex={T`ab-a-b`} size={50} /></div>
        <div><Tex tex={T`=10\times11-10-11`} size={50} /></div>
        <div><Tex tex={T`=110-21=89`} size={50} /></div>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginTop: 6 }}>two coin sizes with no common factor</div>
      </Card>
      <Card x={1000} y={500} w={850} start={L(scene, 5, 0.1)} color={GRN} size={46}>Know the count, not the coins? Use the staircases.</Card>
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapCard: React.FC<{ s: Scene; i: number; letter: string; bad: React.ReactNode; good: React.ReactNode; extra?: React.ReactNode }> = ({ s, i, letter, bad, good, extra }) => {
  const a = L(s, i, 0.0);
  const e = i < 3 ? L(s, i + 1, 0) : undefined;
  return (
    <>
      <Lbl x={110} y={235} start={a} end={e} size={64} color={PUR}>Choice {letter}</Lbl>
      <Lbl x={110} y={330} start={L(s, i, 0.35)} end={e} size={54} color={RED}>✗ {bad}</Lbl>
      <Lbl x={110} y={420} start={L(s, i, 0.6)} end={e} size={54} color={GRN}>✓ {good}</Lbl>
      {extra}
    </>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 2, 0);
  const bX = (n: number) => 150 + (n - 78) * 120;
  return (
    <>
      <Choices x={80} y={130} start={() => -99} green={2} w={300} size={54} />
      <TrapCard s={scene} i={0} letter="A" bad="45 is how many amounts are missing" good="we want the largest one" />
      <TrapCard s={scene} i={1} letter="B" bad="79 is in an earlier gap" good="89 is in the last gap" extra={
        <>
          {range(12).map((k) => {
            const n = 78 + k;
            const red = n === 78 || n === 79 || n === 89;
            return <Tile key={n} x={bX(n)} y={560} w={120} h={110} label={String(n)} fs={48} start={L(scene, 1, 0.5)} end={e1} g={red ? NEVER : L(scene, 1, 0.55)} r={red ? L(scene, 1, 0.5) : NEVER} />;
          })}
          <Row x={1100} y={300} tex={T`79<89`} size={64} start={L(scene, 1, 0.75)} end={e1} box={PUR} />
        </>
      } />
      <TrapCard s={scene} i={2} letter="D" bad="squares 1 to 90" good="squares 0 to 89" extra={
        <Row x={110} y={540} tex={T`9\times10=90\ \text{can be paid}`} size={64} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} box={GRN} />
      } />
      <TrapCard s={scene} i={3} letter="E" bad="10 × 11 − 1 = 109" good="109 can be paid" extra={
        <Row x={110} y={540} tex={T`9\times11+10=99+10=109`} size={64} start={L(scene, 3, 0.65)} box={GRN} />
      } />
    </>
  );
};

// ---------------------------------------------------------------- variant
const VCoins: React.FC<{ y: number; d?: number; start?: number; x?: number }> = ({ y, d = 190, start = -99, x = 400 }) => (
  <>
    <Coin x={x} y={y} d={d} color={PUR} start={start} fs={d * 0.27}>a¢</Coin>
    <Coin x={x + d * 1.3} y={y} d={d} color={ORG} start={start} fs={d * 0.24}>a+1¢</Coin>
    <Coin x={x + d * 2.6} y={y} d={d} color={TEAL} start={start} fs={d * 0.24}>a+2¢</Coin>
  </>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={130} w={1600} start={L(scene, 0, 0.05)} color={PUR} size={50}>Three coins: a, a + 1 and a + 2 cents</Card>
    <VCoins y={420} start={L(scene, 0, 0.3)} x={520} />
    <Card x={160} y={620} w={800} start={L(scene, 1, 0.1)} color={RED} size={54}>Exactly 16 can't be paid</Card>
    <Card x={1020} y={620} w={740} start={L(scene, 1, 0.6)} color={GRN} size={54}>largest = ?</Card>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={130} w={1100} start={-99} color={PUR} size={44}>Three coins: a, a + 1 and a + 2 cents</Card>
    <VCoins y={420} d={150} start={-99} x={200} />
    <Card x={80} y={600} w={1000} start={-99} color={RED} size={46}>Exactly 16 can't be paid. Largest = ?</Card>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- variant-answer
const CX = (i: number) => 100 + (i - 1) * 50;
export const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reveal = endOf(scene, 6);
  const t5 = L(scene, 5, 0);
  const g: Record<number, number> = {};
  [[8, 10, 0.1], [16, 20, 0.2], [24, 30, 0.3], [32, 34, 0.4]].forEach(([a, b, t]) => range(b - a + 1).forEach((j) => (g[a + j] = L(scene, 5, t + 0.02 * j))));
  const reds = new Set([1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15, 21, 22, 23, 31]);
  return (
    <>
      <Row x={110} y={110} tex={T`1\text{ coin: }a,\ a+1,\ a+2\ \ (3\text{ amounts})`} size={52} start={L(scene, 0, 0.08)} end={t5} />
      <Row x={110} y={200} tex={T`2\text{ coins: }2a\ \text{to}\ 2a+4\ \ (5\text{ amounts})`} size={52} start={L(scene, 0, 0.5)} end={t5} />
      <Row x={110} y={310} tex={T`\text{gaps: }a-1,\ a-3,\ a-5,\ \dots`} size={56} start={L(scene, 1, 0.1)} end={t5} color={RED} />
      {[T`2=2`, T`2+4=6`, T`2+4+6=12`, T`2+4+6+8=20`].map((t, k) => (
        <Row key={k} x={110} y={420 + k * 75} tex={t} size={52} start={L(scene, 2, 0.1 + 0.15 * k)} end={L(scene, 3, 0)} />
      ))}
      <Lbl x={900} y={560} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} size={64} color={INK}>12</Lbl>
      <Lbl x={1010} y={560} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} size={64} color={RED} style={{ textDecoration: 'line-through' }}>16</Lbl>
      <Lbl x={1130} y={560} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} size={64} color={INK}>20</Lbl>
      <Row x={110} y={460} tex={T`1+3+5+7=16\ \checkmark`} size={64} start={L(scene, 3, 0.2)} end={t5} box={GRN} />
      <Row x={110} y={620} tex={T`a-1=7`} size={64} start={L(scene, 4, 0.1)} end={t5} box={PUR} />
      <Coin x={760} y={660} d={150} color={PUR} start={L(scene, 4, 0.55)} end={t5}>8¢</Coin>
      <Coin x={940} y={660} d={150} color={ORG} start={L(scene, 4, 0.65)} end={t5}>9¢</Coin>
      <Coin x={1120} y={660} d={150} color={TEAL} start={L(scene, 4, 0.75)} end={t5}>10¢</Coin>
      {/* Strip C */}
      <Lbl x={1805} y={400} start={t5} size={56} color={C.muted}>…</Lbl>
      {range(34).map((k) => {
        const n = k + 1;
        return <Tile key={n} x={CX(n)} y={400} w={50} h={80} start={t5} g={g[n] ?? NEVER} r={reds.has(n) ? t5 + 4 : NEVER} q={n === 31 ? reveal : -1} fs={34} />;
      })}
      {[[24, 0.1], [30, 0.3], [32, 0.5]].map(([n, t]) => (
        <Lbl key={n} x={CX(n) + 21} y={330} w={90} center start={L(scene, 5, t)} end={reveal} size={52} color={PUR}>{n}</Lbl>
      ))}
      <Lbl x={CX(31) + 21} y={255} w={90} center start={reveal} size={60} color={RED}>31</Lbl>
      <Row x={110} y={550} tex={T`3\text{ coins: }24\ \text{to}\ 30`} size={56} start={L(scene, 5, 0.15)} />
      <Row x={110} y={635} tex={T`4\text{ coins: }32\ \text{to}\ 40`} size={56} start={L(scene, 5, 0.5)} />
      <Row x={110} y={720} tex={T`5\text{ coins: }40\ \text{to}\ 50`} size={56} start={L(scene, 5, 0.8)} color={C.muted} />
      <Lbl x={850} y={730} start={L(scene, 5, 0.85)} size={44} color={C.muted}>they touch: no more gaps</Lbl>
      <Badge x={1450} y={640} value="31" start={reveal} />
      <Confetti x={1450} y={640} start={reveal} seed={5} />
      <Chime start={reveal} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const glow = 1 + 0.07 * Math.sin(((f - L(scene, 1, 0.55)) / 12) * Math.PI) * (f > L(scene, 1, 0.55) ? 1 : 0);
  return (
    <>
      <Bars start={(j) => L(scene, 0, 0.1 + 0.09 * j)} end={() => t1} green={false} />
      <Row x={960} y={170} center tex={T`9+8+\dots+1=45\ \to\ 10¢\text{ and }11¢`} size={64} start={L(scene, 1, 0.05)} end={L(scene, 2, 0)} />
      <div style={{ position: 'absolute', left: 860, top: 380, width: 200, height: 200, borderRadius: 30, background: RED, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(scene, 1, 0.5), 10) * (1 - ease(f, L(scene, 2, 0), 8)), transform: `scale(${glow})`, boxShadow: `0 0 ${60 * (glow - 1) * 10}px ${RED}` }}>89</div>
      <Lbl x={960} y={620} w={900} center start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} size={52} color={RED}>the one-amount gap</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Small,
  'sol1-why': Why,
  'sol1-solve': Solve,
  'sol1-last': Last,
  'sol2-small': Small2,
  'sol2-big': Big,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: two coins above a strip of tiles with a "?" at the end. No numbers, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which', <span key="b" style={{ whiteSpace: 'nowrap' }}>Is <span style={{ color: RED }}>Last?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56 }}>
      <div style={{ display: 'flex', gap: 40 }}>
        <div style={{ width: 210, height: 210, borderRadius: '50%', background: PUR, border: '12px solid rgba(0,0,0,0.18)', boxSizing: 'border-box', color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>a¢</div>
        <div style={{ width: 210, height: 210, borderRadius: '50%', background: ORG, border: '12px solid rgba(0,0,0,0.18)', boxSizing: 'border-box', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>a+1¢</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {[RED, RED, GRN, GRN, GRN, GRN].map((c, i) => (
          <div key={i} style={{ width: 76, height: 110, borderRadius: 14, background: c, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c === RED ? '✗' : '✓'}</div>
        ))}
        <div style={{ width: 118, height: 150, borderRadius: 18, background: '#fff', border: `8px dashed ${RED}`, boxSizing: 'border-box', color: RED, fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
