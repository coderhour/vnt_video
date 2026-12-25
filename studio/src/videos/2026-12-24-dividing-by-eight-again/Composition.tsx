import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-dividing-by-eight-again';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = '#0cc281'; // layer 1
const PU = '#7b61ff'; // layer 2
const AMB = '#f5a524'; // layer 3
const PK = '#e0479e'; // layer 4
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUT = C.muted;
const LAYER = [G, PU, AMB, PK];
const T = String.raw;

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.2 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);
/** fraction of the way through line i where `w` starts (by character position). */
const wp = (s: Scene, i: number, w: string, off = 0) => {
  const t = s.lines[i].text;
  return Math.min(0.97, Math.max(0, t.indexOf(w)) / Math.max(1, t.length) + off);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- html pieces ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = PU, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 48, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; center?: boolean; w?: number; still?: boolean }> = ({ x, y, tex, start, end, size = 64, color = INK, box, center, w = 1000, still }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  const inner = (
    <div style={{ display: 'inline-block', whiteSpace: 'nowrap', ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: still ? undefined : `translateY(${(1 - o) * 16}px)` }}>
      {inner}
    </div>
  );
};

/** A row whose last part (`tail`, the result) appears later than the rest, so no number shows before it is spoken. */
const Rev: React.FC<{ x: number; y: number; pre: string; tail: string; color?: string; tTail: number; start: number; end?: number; size?: number; box?: string }> = ({ x, y, pre, tail, color = INK, tTail, start, end, size = 64, box }) => (
  <>
    <TexAt x={x} y={y} tex={`${pre} \\textcolor{transparent}{${tail}}`} start={start} end={end} size={size} box={box} />
    <TexAt x={x} y={y} tex={`${pre} \\color{${color}}{${tail}}`} start={Math.max(tTail, start + 14)} end={end} size={size} box={box} still />
  </>
);

const Ring: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dashed?: boolean; r?: number }> = ({ x, y, w, h, color, start, end, dashed, r = 16 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: r, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: o, transform: `scale(${1.15 - 0.15 * o})` }} />;
};

/** Answer badge with optional chime frame (place after Confetti). */
const Badge: React.FC<{ x: number; y: number; w?: number; h?: number; fs?: number; text: React.ReactNode; start: number; end?: number }> = ({ x, y, w = 240, h = 240, fs = 120, text, start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h / 2, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- pieces ----------
const TH = 64;
const TileRow: React.FC<{ nums: number[]; x0: number; y: number; pitch: number; w: number; fs?: number; start: number; end?: number; fill?: (n: number, f: number) => string | undefined; op?: (n: number, f: number) => number }> = ({ nums, x0, y, pitch, w, fs = 40, start, end, fill, op }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, i) => {
        const c = fill?.(n, f);
        const o = ease(f, start + i, 8) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (op ? op(n, f) : 1);
        if (o <= 0.01) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: x0 + i * pitch, top: y, width: w, height: TH, boxSizing: 'border-box', borderRadius: 12, background: c ?? '#fff', border: `4px solid ${c ?? '#c9cfdd'}`, color: c ? '#fff' : INK, fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
            {n}
          </div>
        );
      })}
    </>
  );
};
const Blk: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dim?: number }> = ({ x, y, w, h, color, start, end, dim = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 9) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * dim;
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y + (1 - ease(f, start, 9)) * -26, width: w, height: h, borderRadius: 8, background: color, opacity: o }} />;
};
const Leg: React.FC<{ x: number; y: number; color: string; start: number; end?: number; children: React.ReactNode }> = ({ x, y, color, start, end, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ width: 38, height: 38, borderRadius: 9, background: color }} />
      {children}
    </div>
  );
};
const layerOf = (i: number) => (i < 12 ? G : i < 18 ? PU : i < 21 ? AMB : PK);

const CH = ['6', '7', '8', '11', '22'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: number; pulseAt?: (i: number) => number }> = ({ x, y, size, start, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const fu = fadeUp(f, start + i * 2, 10);
        return (
          <div key={i} style={{ ...fu, background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ scene: Scene; x: number; y: number; w: number; size: number; marks?: boolean }> = ({ scene, x, y, w, size, marks = true }) => {
  const M = (on: number, node: React.ReactNode) => (marks ? <Mark on={on}>{node}</Mark> : <>{node}</>);
  const tx = (s: string) => <Tex tex={s} size={size * 1.1} />;
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.6, padding: '16px 30px 26px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 8-style</div>
      <div>Here {M(at(scene, 1, 0.55), tx(T`n!`))} means {tx(T`1 \times 2 \times \cdots \times n`)}.</div>
      <div>
        What is the {M(at(scene, 2, 0.55), 'largest')} whole number {tx('k')} such that {M(at(scene, 2, 0.6), tx(T`8^k`))} divides {M(at(scene, 2, 0.8), tx(T`25!`))}?
      </div>
    </Card>
  );
};
const EXPR = T`25! = 1 \times 2 \times 3 \times \cdots \times 25`;
const two = (c: string) => T`\color{${c}}{2}`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TexAt x={960} y={190} center w={1800} tex={EXPR} start={a(0, 0.02)} size={104} />
      <TexAt x={960} y={450} center w={1800} tex={T`\div 8 \;\;\; \div 8 \;\;\; \div 8 \;\;\cdots\;\; \color{${PU}}{?}`} start={a(0, wp(scene, 0, 'How many'))} size={130} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  return (
    <Bg>
      <QCard scene={scene} x={60} y={150} w={1800} size={50} />
      <ChoiceRow x={60} y={600} size={64} start={a(3, 0)} pulseAt={(i) => w(3, ['six', 'seven', 'eight', 'eleven', 'twenty-two'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TexAt x={960} y={190} center w={1800} tex={EXPR} start={a(0, 0.12)} size={96} />
      <TexAt x={960} y={405} center w={1800} tex={T`8^k = \underbrace{8 \times 8 \times \cdots \times 8}_{k\ \text{eights}}`} start={a(1, 0.1)} size={96} />
      <Tag x={470} y={735} start={a(1, 0.55)} color={PU} size={52}>k = how many 8s fit, nothing left over</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} x={60} y={150} w={1250} size={40} marks={false} />
    <ChoiceRow x={60} y={600} size={46} start={0} />
    <Countdown scene={scene} seconds={5} x={1580} y={540} tick={TICK} />
  </Bg>
);

// ---------- sol1 ----------
const X0 = 90, PIT = 70, TW = 64, TY = 620;
const N25 = range(25).map((i) => i + 1);
const Sol1: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tx = (n: number) => X0 + (n - 1) * PIT;
  const eights = [8, 16, 24];
  const rt = [a(0, wp(scene, 0, 'eight, sixteen')), a(0, wp(scene, 0, 'sixteen,')), a(0, wp(scene, 0, 'twenty-four'))];
  const t2 = a(1, 0.1);
  return (
    <Bg>
      <TileRow nums={N25} x0={X0} y={TY} pitch={PIT} w={TW} start={0} fill={(n, ff) => ((n === 2 || n === 4) && ff >= t2 ? G : undefined)} />
      {eights.map((n, i) => (
        <Ring key={n} x={tx(n) - 8} y={TY - 8} w={TW + 16} h={TH + 16} color={PU} start={rt[i]} end={a(1, 0.1)} r={14} />
      ))}
      <Ring x={tx(2) - 8} y={TY - 8} w={TW + 16} h={TH + 16} color={G} start={t2} end={a(2, 0)} r={14} />
      <Ring x={tx(4) - 8} y={TY - 8} w={TW + 16} h={TH + 16} color={G} start={t2 + 8} end={a(2, 0)} r={14} />
      <Card x={560} y={300} w={800} start={t2 + 10} end={a(2, 0)} color={G} style={{ textAlign: 'center' }}>
        <Tex tex={T`\color{${G}}{2} \times \color{${G}}{4} = 8`} size={100} />
      </Card>
      <TexAt x={960} y={170} center w={1600} tex={T`8 = ${two(G)} \times ${two(G)} \times ${two(G)}`} start={a(2, wp(scene, 2, 'eight is')) } size={104} />
      <Tag x={718} y={330} start={a(2, wp(scene, 2, 'Each eight'))} color={G} size={56}>one 8 = three 2s</Tag>
      <Txt x={960} y={440} w={1200} size={120} align="center" color={PU} start={a(3, 0.45)}>2s: ?</Txt>
      <span style={{ display: 'none' }}>{f}</span>
    </Bg>
  );
};

// ---------- sol1-layers ----------
const Layers: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const tx = (n: number) => X0 + (n - 1) * PIT;
  const LS = [[2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24], [4, 8, 12, 16, 20, 24], [8, 16, 24], [16]];
  const stag = [4, 9, 14, 0];
  const t0 = [a(0, 0.3), a(1, 0.3), a(2, 0.3), a(3, 0.1)];
  const legs: [number, number, string][] = [[100, 700, 'multiples of 2: 12 twos'], [980, 700, 'multiples of 4: 6 more'], [100, 760, 'multiples of 8: 3 more'], [980, 760, 'multiples of 16: 1 more']];
  const tSum = a(4, 0.05);
  return (
    <Bg>
      <TileRow nums={N25} x0={X0} y={TY} pitch={PIT} w={TW} start={0} />
      {LS.map((ns, j) => ns.map((n, k) => <Blk key={`${j}-${n}`} x={tx(n)} y={TY - 48 * (j + 1) - 4} w={TW} h={42} color={LAYER[j]} start={t0[j] + k * stag[j]} />))}
      {legs.map(([x, y, t], j) => (
        <Leg key={j} x={x} y={y} color={LAYER[j]} start={j === 1 ? a(1, wp(scene, 1, 'Six more')) : j === 2 ? a(2, wp(scene, 2, 'Three more')) : t0[j] + 6} end={tSum}>{t}</Leg>
      ))}
      <Txt x={1290} y={350} w={460} size={56} color={RED} start={a(3, 0.45)}>32 &gt; 25, stop</Txt>
      <Rev x={480} y={705} pre={T`\color{${G}}{12} + \color{${PU}}{6} + \color{${AMB}}{3} + \color{${PK}}{1} =`} tail={T`22`} color={INK} tTail={a(4, wp(scene, 4, 'twenty-two'))} start={tSum} size={84} />
    </Bg>
  );
};

// ---------- sol1-share ----------
const PX = (p: number) => 100 + (p % 4) * 340;
const PY = (p: number) => 330 + Math.floor(p / 4) * 140;
const Sol1Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tFly = a(2, 0.08);
  const tEnd = a(2, 0.8);
  const bw = 68, bh = 58;
  return (
    <Bg>
      {range(8).map((p) => (
        <div key={p} style={{ position: 'absolute', left: PX(p), top: PY(p), width: 300, height: 110, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${p === 7 && f >= a(3, 0) ? RED : '#b7bfd1'}`, opacity: vis(f, a(0, 0.1) + p * 3) }} />
      ))}
      {range(22).map((i) => {
        const pk = Math.floor(i / 3), sl = i % 3;
        const lx = 100 + i * 76, ly = 190;
        const fx = PX(pk) + 14 + sl * 92, fy = PY(pk) + 25;
        const p = ease(f, tFly + i * 3, 22);
        const shake = i === 21 && f >= a(3, 0.05) ? Math.sin((f - a(3, 0.05)) * 1.1) * 7 * (1 - ease(f, a(3, 0.05) + 30, 20)) : 0;
        return <Blk key={i} x={lerp(lx, fx, p) + shake} y={lerp(ly, fy, p)} w={bw} h={bh} color={layerOf(i)} start={a(0, 0.02) + i} />;
      })}
      <TexAt x={960} y={620} center w={1400} tex={T`22 \div 3 = \color{${PU}}{?}`} start={a(1, 0.1)} end={a(3, 0)} size={100} />
      <Txt x={960} y={630} w={1500} size={56} align="center" color={RED} start={a(3, 0.2)}>1 left over: not enough for an 8</Txt>
      <Confetti x={1650} y={420} start={tEnd} seed={11} />
      <Badge x={1650} y={430} w={320} h={180} fs={84} text="k = 7" start={tEnd} />
      <Tag x={1530} y={560} start={tEnd + 6} color={OK} size={52}>Choice B</Tag>
      <Chime at={tEnd} />
    </Bg>
  );
};

// ---------- sol2 ----------
const RY = [170, 280, 390, 500, 610];
const RN = [25, 12, 6, 3, 1];
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tEvenRow = (r: number) => a(r + 1, 0.1);
  const rowEnd = a(6, 0);
  const chain = [25, 12, 6, 3, 1];
  const chips = ['+12', '+6', '+3', '+1'];
  return (
    <Bg>
      {RN.map((n, r) => (
        <TileRow
          key={r}
          nums={range(n).map((i) => i + 1)}
          x0={X0}
          y={RY[r]}
          pitch={PIT}
          w={TW}
          start={r === 0 ? 0 : a(r, 0.25)}
          end={rowEnd}
          fill={(m, ff) => (m % 2 === 0 && ff >= tEvenRow(r) ? LAYER[r] : r > 0 ? LAYER[r - 1] : undefined)}
          op={r === 0 ? (m, ff) => (m % 2 === 1 ? 1 - 0.8 * ease(ff, a(0, 0.55), 14) : 1) : undefined}
        />
      ))}
      {chips.map((c, i) => (
        <Tag key={c} x={X0 + RN[i + 1] * PIT + 30} y={RY[i + 1] + 2} start={a(i + 1, 0.45)} end={rowEnd} color={LAYER[i]} size={44}>{c} {i === 3 ? 'two' : 'twos'}</Tag>
      ))}
      <Rev x={480} y={725} pre={T`\color{${G}}{12} + \color{${PU}}{6} + \color{${AMB}}{3} + \color{${PK}}{1} =`} tail={T`22`} color={INK} tTail={a(5, wp(scene, 5, 'twenty-two'))} start={a(5, 0.05)} end={rowEnd} size={84} />
      <TexAt x={960} y={230} center w={1800} tex={T`7 \times 3 = 21 \le 22 \;\checkmark`} start={a(6, 0.1)} end={a(7, 0)} size={110} color={OK} />
      <TexAt x={960} y={430} center w={1800} tex={T`8 \times 3 = 24 > 22`} start={a(6, wp(scene, 6, 'Eight eights'))} end={a(7, 0)} size={110} color={RED} />
      {chain.map((n, i) => (
        <Txt key={i} x={240 + i * 360} y={380} w={200} size={130} align="center" color={i === 0 ? INK : PU} start={a(7, wp(scene, 7, 'twenty-five') + i * 0.07)}>{n}</Txt>
      ))}
      {range(4).map((i) => (
        <Txt key={i} x={420 + i * 360} y={400} w={140} size={100} align="center" color={MUT} start={a(7, wp(scene, 7, 'twenty-five') + 0.035 + i * 0.07)}>→</Txt>
      ))}
      <Txt x={960} y={600} w={1500} size={56} align="center" color={MUT} start={a(7, 0.6)}>halve, drop the leftover</Txt>
      <span style={{ display: 'none' }}>{f}</span>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; val: string; tex: string; note: string }> = ({ x, y, start, letter, val, tex, note }) => (
  <Card x={x} y={y} w={880} start={start} color={RED} style={{ height: 270, padding: '14px 26px' }}>
    <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900, marginBottom: 8 }}>
      {letter} · {val} ✗
    </div>
    <div style={{ whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={56} />
    </div>
    <div style={{ fontSize: 40, fontWeight: 800, color: MUT, marginTop: 6 }}>{note}</div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TrapCard x={60} y={160} start={a(0, 0.05)} letter="A" val="6" tex={T`12 + 6 = 18,\; 18 \div 3 = 6`} note="stopped after the multiples of 4" />
      <TrapCard x={980} y={160} start={a(1, 0.05)} letter="C" val="8" tex={T`22 \div 3 \;\to\; 8 \text{ (rounded up)}`} note="the 8th pack holds just 1 block" />
      <TrapCard x={60} y={460} start={a(2, 0.05)} letter="D" val="11" tex={T`22 \div 2 = 11`} note="a pack of two 2s makes a 4, not an 8" />
      <TrapCard x={980} y={460} start={a(3, 0.05)} letter="E" val="22" tex={T`22 = \text{the number of 2s}`} note="each 8 costs three of them" />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={160} y={190} w={1600} start={0} color={PU} style={{ textAlign: 'center', padding: '36px 30px' }}>
        <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 14 }}>Your turn</div>
        <div style={{ opacity: vis(useCurrentFrame(), a(0, 0.3)) }}>
          <Tex tex={T`27^k \text{ divides } 30!`} size={100} />
        </div>
      </Card>
      <Txt x={960} y={520} w={1600} size={84} align="center" color={INK} start={a(1, 0.1)}>
        Largest whole number <span style={{ color: PU, fontSize: 110 }}>k</span>?
      </Txt>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={60} y={200} w={1200} start={0} color={PU} style={{ textAlign: 'center', padding: '36px 30px' }}>
      <Tex tex={T`27^k \text{ divides } 30!`} size={76} />
      <div style={{ fontSize: 56, fontWeight: 800, marginTop: 20 }}>Largest whole number <span style={{ color: PU, fontSize: 76 }}>k</span>?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1580} y={540} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VX0 = 70, VP = 60, VW = 54, VY = 600;
const N30 = range(30).map((i) => i + 1);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tx = (n: number) => VX0 + (n - 1) * VP;
  const M3 = range(10).map((i) => 3 * (i + 1));
  const M9 = [9, 18, 27];
  const tG = a(1, 0.12), tP = a(1, wp(scene, 1, 'three multiples')), tA = a(1, wp(scene, 1, 'one multiple'));
  const gone = a(3, 0);
  const tSum = a(3, 0.05);
  const tEnd = a(4, 0.85);
  const fillT = a(4, 0.05);
  const bs = 68, bh = 58;
  return (
    <Bg>
      <div style={{ opacity: 1 - ease(f, gone, 10) }}>
        <TileRow nums={N30} x0={VX0} y={VY} pitch={VP} w={VW} fs={36} start={0} />
        {M3.map((n, k) => <Blk key={`g${n}`} x={tx(n)} y={VY - 48} w={VW} h={42} color={G} start={tG + k * 8} />)}
        {M9.map((n, k) => <Blk key={`p${n}`} x={tx(n)} y={VY - 96} w={VW} h={42} color={PU} start={tP + k * 8} />)}
        <Blk x={tx(27)} y={VY - 144} w={VW} h={42} color={AMB} start={tA} />
      </div>
      <TexAt x={960} y={170} center w={1700} tex={T`27 = ${`\\color{${G}}{3}`} \times ${`\\color{${G}}{3}`} \times ${`\\color{${G}}{3}`}`} start={a(0, 0.05)} end={a(1, 0)} size={110} />
      <Tag x={702} y={320} start={a(0, 0.55)} end={a(1, 0)} color={G} size={56}>one 27 = three 3s</Tag>
      <Leg x={100} y={690} color={G} start={tG + 10} end={gone}>multiples of 3: 10 threes</Leg>
      <Leg x={100} y={750} color={PU} start={tP + 6} end={gone}>multiples of 9: 3 more</Leg>
      <Leg x={1000} y={690} color={AMB} start={tA + 6} end={gone}>27: 1 more</Leg>
      <TexAt x={960} y={290} center w={1700} tex={T`81 > 30 \;\; \text{stop}`} start={a(2, 0.2)} end={gone} size={104} color={RED} />
      <Rev x={120} y={190} pre={T`\color{${G}}{10} + \color{${PU}}{3} + \color{${AMB}}{1} =`} tail="14" tTail={a(3, wp(scene, 3, 'fourteen'))} start={tSum} size={84} />
      <TexAt x={960} y={190} tex={T`14 \div 3 = \color{${PU}}{?}`} start={a(3, wp(scene, 3, 'Pack'))} size={84} end={fillT} />
      {range(5).map((p) => (
        <div key={p} style={{ position: 'absolute', left: 100 + p * 290, top: 440, width: 260, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${p === 4 && f >= a(4, 0.7) ? RED : '#b7bfd1'}`, opacity: vis(f, a(3, 0.8) + p * 3) }} />
      ))}
      {range(14).map((i) => {
        const pk = Math.floor(i / 3), sl = i % 3;
        return <Blk key={i} x={100 + pk * 290 + 12 + sl * 80} y={440 + 20} w={bs} h={bh} color={i < 10 ? G : i < 13 ? PU : AMB} start={fillT + i * 5} />;
      })}
      <Txt x={1390} y={560} w={420} size={46} color={RED} align="center" start={a(4, 0.7)}>2 left over</Txt>
      <TexAt x={960} y={190} tex={T`14 \div 3 = \color{${OK}}{4}\ \text{r}\ 2`} start={fillT + 20} size={84} still />
      <Confetti x={1730} y={380} start={tEnd} seed={31} />
      <Badge x={1730} y={400} w={250} h={170} fs={80} text="k = 4" start={tEnd} />
      <Chime at={tEnd} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const e = a(2, 0.1);
  return (
    <Bg>
      <Card x={160} y={170} w={1600} start={a(0, 0.1)} end={e} color={G} style={{ textAlign: 'center' }}>
        <Tex tex={T`8 = ${two(G)} \times ${two(G)} \times ${two(G)}`} size={96} />
        <div style={{ fontSize: 48, fontWeight: 800, color: MUT, marginTop: 6 }}>so count the 2s in 25!</div>
      </Card>
      <Card x={160} y={470} w={1600} start={a(1, 0.1)} end={e} color={PU} style={{ textAlign: 'center' }}>
        <Tex tex={T`22 \div 3 = 7 \;\;\textcolor{${MUT}}{\text{(drop the leftover)}}`} size={84} />
      </Card>
      <SignOff start={e} text="Happy factoring!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-layers': Layers,
  'sol1-share': Sol1Share,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: 25! block and an 8-shaped cutter ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Then you're", <span key="a" style={{ color: RED }}>stuck?</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <rect x={20} y={150} width={520} height={340} rx={36} fill="#fff" stroke={G} strokeWidth={12} />
      <text x={280} y={375} fontSize={190} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">25!</text>
      <circle cx={520} cy={150} r={118} fill={PU} stroke="#fff" strokeWidth={10} />
      <text x={520} y={192} fontSize={130} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">8</text>
    </svg>
  </ThumbFrame>
);
