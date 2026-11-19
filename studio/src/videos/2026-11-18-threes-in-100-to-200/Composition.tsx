import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-threes-in-100-to-200';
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

// ---------- towers ----------
type Lay = { color: string; cols: number[]; t: (c: number, k: number) => number; dim?: (c: number) => number; ghost?: (c: number) => number };
type TowerCfg = { n: number; x0: number; pitch: number; bw: number; base: number; bh: number };
const BP = 54; // block pitch
const TW1: TowerCfg = { n: 33, x0: 200, pitch: 44, bw: 36, base: 620, bh: 50 };
const TW5: TowerCfg = { n: 21, x0: 200, pitch: 70, bw: 58, base: 620, bh: 50 };
const colX = (c: TowerCfg, i: number) => c.x0 + i * c.pitch;
const blockTop = (c: TowerCfg, j: number) => c.base - BP * (j + 1);
const chipX = (c: TowerCfg) => c.x0 + c.n * c.pitch + 14;

const Towers: React.FC<{ cfg: TowerCfg; show: number; layers: Lay[]; labels?: { c: number; text: string; start: number; end?: number }[]; ringCols?: { c: number; h: number; color: string; start: number; end?: number }[] }> = ({ cfg, show, layers, labels = [], ringCols = [] }) => {
  const f = useCurrentFrame();
  const sh = vis(f, show);
  if (sh <= 0.01) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: cfg.x0 - 10, top: cfg.base, width: cfg.n * cfg.pitch + 10, height: 6, borderRadius: 3, background: '#c9cfdd', opacity: sh }} />
      {layers.map((ly, j) =>
        ly.cols.map((c, k) => {
          const o = ease(f, ly.t(c, k), 9) * (ly.dim ? ly.dim(c) : 1) * sh;
          const g = ly.ghost ? ly.ghost(c) * (1 - ease(f, ly.t(c, k), 6)) : 0;
          return (
            <div key={`${j}-${c}`}>
              {g > 0.01 && <div style={{ position: 'absolute', left: colX(cfg, c), top: blockTop(cfg, j), width: cfg.bw, height: cfg.bh, boxSizing: 'border-box', borderRadius: 8, border: `4px dashed ${ly.color}`, opacity: g * sh }} />}
              {o > 0.01 && <div style={{ position: 'absolute', left: colX(cfg, c), top: blockTop(cfg, j) + (1 - o) * -26, width: cfg.bw, height: cfg.bh, borderRadius: 8, background: ly.color, opacity: o }} />}
            </div>
          );
        }),
      )}
      {labels.map((l, i) => (
        <Txt key={i} x={colX(cfg, l.c) + cfg.bw / 2} y={cfg.base + 14} w={120} size={38} align="center" start={l.start} end={l.end} color={INK}>
          {l.text}
        </Txt>
      ))}
      {ringCols.map((r, i) => (
        <Ring key={i} x={colX(cfg, r.c) - 12} y={blockTop(cfg, r.h - 1) - 12} w={cfg.bw + 24} h={BP * r.h + 20} color={r.color} start={r.start} end={r.end} />
      ))}
    </>
  );
};
const LChip: React.FC<{ cfg: TowerCfg; j: number; text: string; start: number; end?: number; color?: string }> = ({ cfg, j, text, start, end, color }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: chipX(cfg), top: blockTop(cfg, j), height: cfg.bh, minWidth: 120, boxSizing: 'border-box', padding: '0 18px', borderRadius: 25, background: color ?? LAYER[j], color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateX(${(1 - o) * -14}px)` }}>
      {text}
    </div>
  );
};
const LegendRow: React.FC<{ x: number; y: number; color: string; start: number; end?: number; children: React.ReactNode }> = ({ x, y, color, start, end, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, fontSize: 33, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ width: 34, height: 34, borderRadius: 8, background: color }} />
      {children}
    </div>
  );
};
const LEG = [
  { c: G, t: 'multiple of 3 → 1st three', x: 40, y: 705 },
  { c: PU, t: 'multiple of 9 (9 = 3 × 3) → 2nd three', x: 40, y: 757 },
  { c: AMB, t: 'multiple of 27 (27 = 3 × 3 × 3) → 3rd three', x: 960, y: 705 },
  { c: PK, t: 'multiple of 81 (81 = 3 × 3 × 3 × 3) → 4th three', x: 960, y: 757 },
];

const GREEN1 = range(33);
const PURP1 = range(11).map((k) => 2 + 3 * k);
const AMB1 = [2, 11, 20, 29];
const PINK1 = [20];
const lab = (c: number, text: string, start: number, end?: number) => ({ c, text, start, end });

// ---------- VS cards (intro, sol2 recap) ----------
const Crown: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <svg width={s} height={s * 0.75} viewBox="0 0 80 60" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
    <path d="M6 52 L2 14 L22 30 L40 4 L58 30 L78 14 L74 52 Z" fill={AMB} stroke="#c98a0f" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);
const LX = 70, LW = 640, RX = 900, RW = 950, VY = 330;
const VsCards: React.FC<{ start: number; end?: number; mode: 'intro' | 'result'; tCount?: number; tCrown?: number; t49?: number }> = ({ start, end, mode, tCount = 0, tCrown = 0, t49 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={LX} y={VY} w={LW} start={start} end={end} color={mode === 'result' ? MUT : G} style={{ textAlign: 'center', padding: '28px 20px' }}>
        <Tex tex={T`1 \times 2 \times \cdots \times 99`} size={58} />
      </Card>
      <Card x={RX} y={VY} w={RW} start={start} end={end} color={G} style={{ textAlign: 'center', padding: '28px 20px', outline: mode === 'result' && f >= tCrown ? `8px solid ${OK}` : undefined, outlineOffset: 6 }}>
        <Tex tex={T`100 \times 101 \times \cdots \times 200`} size={58} />
      </Card>
      <Txt x={LX + LW + (RX - LX - LW) / 2} y={VY + 30} w={200} size={54} align="center" color={MUT} start={start} end={end}>
        VS
      </Txt>
      {mode === 'intro' && (
        <>
          <Txt x={LX + LW / 2} y={140} w={300} size={190} align="center" color={PU} start={start + 4} end={end}>
            ?
          </Txt>
          <Txt x={RX + RW / 2} y={140} w={300} size={190} align="center" color={PU} start={start + 8} end={end}>
            ?
          </Txt>
          <Txt x={960} y={600} w={1200} size={64} align="center" color={INK} start={start + 14} end={end}>
            How many 3s inside?
          </Txt>
        </>
      )}
      {mode === 'result' && (
        <>
          <Txt x={LX + LW / 2} y={VY + 190} w={640} size={110} align="center" color={MUT} start={tCount} end={end}>
            48 threes
          </Txt>
          <Txt x={RX + RW / 2} y={VY + 190} w={900} size={110} align="center" color={OK} start={t49} end={end}>
            49 threes
          </Txt>
          <Crown x={RX + RW / 2 - 70} y={VY - 120} s={140} o={vis(f, tCrown, end)} />
        </>
      )}
    </>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ scene: Scene; x: number; y: number; w: number; size: number; marks?: boolean }> = ({ scene, x, y, w, size, marks = true }) => {
  const f = useCurrentFrame();
  const M = (on: number, node: React.ReactNode) => (marks ? <Mark on={on}>{node}</Mark> : <>{node}</>);
  const tx = (s: string) => <Tex tex={s} size={size * 1.1} />;
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.6, padding: '16px 30px 26px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 8-style</div>
      <div>
        What is the {M(at(scene, 1, 0.55), 'largest')} whole number {tx('k')} such that {M(at(scene, 1, 0.3), tx('3^k'))} divides {M(at(scene, 0, 0.55), tx(T`100 \times 101 \times 102 \times \cdots \times 200`))}?
      </div>
      <span style={{ display: 'none' }}>{f}</span>
    </Card>
  );
};
const CH = ['33', '48', '49', '50', '97'];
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const t162 = a(0, wp(scene, 0, 'One hundred'));
  const tFour = a(0, wp(scene, 0, 'hides FOUR'));
  const three = (c: string) => T`\color{${c}}{3}`;
  return (
    <Bg>
      <TexAt x={960} y={150} center w={1700} tex={T`162 = 2 \times 3 \times 3 \times 3 \times 3`} start={t162} size={130} />
      <TexAt x={960} y={150} center w={1700} tex={T`162 = 2 \times ${three(G)} \times ${three(PU)} \times ${three(AMB)} \times ${three(PK)}`} start={tFour} size={130} still />
      <Txt x={960} y={420} w={1500} size={150} align="center" color={G} start={tFour}>four 3s!</Txt>
      <Txt x={960} y={640} w={1800} size={66} align="center" color={INK} start={a(0, 0.78)}>How many 3s in 100 × … × 200?</Txt>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  return (
    <Bg>
      <QCard scene={scene} x={60} y={160} w={1800} size={50} />
      <ChoiceRow x={60} y={560} size={64} start={0} pulseAt={(i) => w(2, ['thirty-three', 'forty-eight', 'forty-nine', 'fifty', 'ninety-seven'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ring = ease(f, a(1, 0.15), 18);
  return (
    <Bg>
      <TexAt x={960} y={170} center w={1500} tex={T`3^k = \underbrace{3 \times 3 \times \cdots \times 3}_{k\ \text{threes}}`} start={a(0, 0.12)} size={78} />
      <div style={{ position: 'absolute', left: 340, top: 160, width: 1240, height: 190, borderRadius: 24, boxSizing: 'border-box', border: `6px solid ${G}`, opacity: ring * (1 - ease(f, a(2, 0), 10)) }} />
      <Tag x={430} y={420} start={a(1, 0.3)} end={a(2, 0)} color={G} size={50}>k = how many 3s hide inside (repeats count)</Tag>
      <TexAt x={960} y={490} center w={1300} tex={T`18 = 2 \times \color{${G}}{3} \times \color{${G}}{3}`} start={a(2, 0.1)} size={96} />
      <Ring x={1010} y={480} w={330} h={120} color={G} start={a(2, 0.55)} r={30} />
      <Tag x={1060} y={625} start={a(2, 0.62)} color={G} size={52}>two 3s</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} x={60} y={160} w={1180} size={42} marks={false} />
    <ChoiceRow x={60} y={620} size={46} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1 ----------
const SX = 160, SP = 16, SBASE = 470;
const tickX = (n: number) => SX + (n - 100) * SP;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const fade = ease(f, a(0, wp(scene, 0, 'So only')), 14);
  const toTowers = a(3, wp(scene, 3, 'thirty-three multiples'));
  const stripO = 1 - ease(f, toTowers, 12);
  const cfg = TW1;
  const greenT = (c: number) => toTowers + 10 + c * 2;
  const labs = [lab(0, '102', toTowers + 4), lab(32, '198', toTowers + 4), lab(2, '108', a(4, wp(scene, 4, 'one hundred eight')))];
  return (
    <Bg>
      <div style={{ opacity: stripO }}>
        {range(101).map((i) => {
          const n = 100 + i;
          const m = n % 3 === 0;
          return <div key={n} style={{ position: 'absolute', left: tickX(n) - 3, top: SBASE - (m ? 70 : 34), width: 6, height: m ? 70 : 34, borderRadius: 3, background: m ? G : '#aeb5c4', opacity: m ? 1 : 1 - 0.65 * fade }} />;
        })}
        <div style={{ position: 'absolute', left: SX - 10, top: SBASE, width: 100 * SP + 20, height: 6, borderRadius: 3, background: '#c9cfdd' }} />
        <Txt x={tickX(100)} y={SBASE + 18} w={120} align="center" size={42} start={a(1, 0.05)}>100</Txt>
        <Txt x={tickX(200)} y={SBASE + 18} w={120} align="center" size={42} start={a(2, 0.05)}>200</Txt>
        <Txt x={tickX(102)} y={SBASE - 150} w={120} align="center" size={46} color={G} start={a(1, 0.3)}>102</Txt>
        <Txt x={tickX(198)} y={SBASE - 150} w={120} align="center" size={46} color={G} start={a(2, 0.3)}>198</Txt>
        <Ring x={tickX(102) - 22} y={SBASE - 100} w={44} h={110} color={G} start={a(1, 0.3)} r={12} />
        <Ring x={tickX(198) - 22} y={SBASE - 100} w={44} h={110} color={G} start={a(2, 0.3)} r={12} />
      </div>
      <Txt x={160} y={165} w={1200} size={60} color={G} start={a(0, wp(scene, 0, 'So only'))} end={toTowers}>only multiples of 3 matter</Txt>
      <TexAt x={160} y={560} tex={T`102 = 3 \times 34`} start={a(1, 0.55)} end={toTowers} size={72} />
      <TexAt x={1000} y={560} tex={T`198 = 3 \times 66`} start={a(2, 0.55)} end={toTowers} size={72} />
      <Rev x={160} y={160} pre={T`66 - 34 + 1 =`} tail="33" color={G} tTail={toTowers} start={a(3, 0.0)} end={a(4, 0.0)} size={80} />
      <Towers cfg={cfg} show={toTowers} layers={[{ color: G, cols: GREEN1, t: (c) => greenT(c) }]} labels={labs} ringCols={[{ c: 2, h: 1, color: INK, start: a(4, 0.1) }]} />
      <LChip cfg={cfg} j={0} text="×33" start={greenT(32) + 6} />
      {/* L4: 108 = 4 x 27 */}
      <TexAt x={160} y={160} tex={T`108 = 4 \times 27 = 4 \times \color{${G}}{3} \times \color{${G}}{3} \times \color{${G}}{3}`} start={a(4, 0.1)} size={72} />
      <Ring x={colX(cfg, 2) - 14} y={blockTop(cfg, 2) - 14} w={cfg.bw + 28} h={BP * 3 + 22} color={G} start={a(4, 0.45)} dashed r={14} />
      {/* L5: legend */}
      {LEG.slice(0, 3).map((l, i) => (
        <LegendRow key={i} x={l.x} y={l.y} color={l.c} start={a(5, i === 0 ? 0.02 : i === 1 ? wp(scene, 5, 'Multiples of nine') : wp(scene, 5, 'Multiples of twenty-seven'))}>
          {l.t}
        </LegendRow>
      ))}
    </Bg>
  );
};

// ---------- sol1-layers ----------
const SumRowItems = [
  { t: '33', color: G, w: 124, x: 200 },
  { t: '11', color: PU, w: 124, x: 430 },
  { t: '4', color: AMB, w: 62, x: 660 },
  { t: '1', color: PK, w: 62, x: 830 },
];
const SY = 160;
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cfg = TW1;
  const dropP = (k: number) => a(1, 0.5) + k * 5;
  const amberAt = [wp(scene, 2, 'one hundred eight,'), wp(scene, 2, 'one hundred thirty-five'), wp(scene, 2, 'one hundred sixty-two'), wp(scene, 2, 'one hundred eighty-nine')].map((t) => a(2, t));
  const tPink = a(3, wp(scene, 3, 'one hundred sixty-two'));
  const tSum = a(5, 0.1);
  const t49 = a(5, 194 / 250);
  const tC = a(5, 222 / 250);
  const tEnd = a(5, 240 / 250);
  const ok6 = a(6, 0);
  const labs = [
    lab(0, '102', -99),
    lab(2, '108', -99),
    lab(32, '198', -99),
    lab(11, '135', amberAt[1] + 4),
    lab(20, '162', amberAt[2] + 4),
    lab(29, '189', amberAt[3] + 4),
  ];
  const slide = (i: number) => ease(f, tSum + i * 6, 26);
  const chipRows = [0, 1, 2, 3];
  const plusAt = [a(5, 0.2), a(5, 0.3), a(5, 0.4)];
  const eqAt = a(5, 0.5);
  return (
    <Bg>
      <Towers
        cfg={cfg}
        show={-99}
        layers={[
          { color: G, cols: GREEN1, t: () => -99 },
          { color: PU, cols: PURP1, t: (c, k) => dropP(k), ghost: (c) => (c === 2 || c === 32 ? vis(f, a(0, 0.6)) : 0) },
          { color: AMB, cols: AMB1, t: (c, k) => amberAt[k] },
          { color: PK, cols: PINK1, t: () => tPink },
        ]}
        labels={labs}
        ringCols={[{ c: 20, h: 4, color: INK, start: a(6, 0.05) }]}
      />
      {/* chips at the end of their rows; they slide into the sum on L5 */}
      {chipRows.map((j) => {
        const txt = ['×33', '×11', '×4', '×1'][j];
        const st = [-99, a(1, 0.5) + 60, amberAt[3] + 20, tPink + 20][j];
        const p = j === 0 ? 0 : 0;
        void p;
        const sl = slide(j);
        const it = SumRowItems[j];
        const fromX = chipX(cfg), fromY = blockTop(cfg, j);
        const o = vis(f, st) * (1 - ease(f, ok6, 8));
        if (o <= 0.01) return null;
        return (
          <div key={j}>
            <div style={{ position: 'absolute', left: lerp(fromX, it.x, sl), top: lerp(fromY, SY, sl), height: lerp(cfg.bh, 110, sl), minWidth: lerp(120, it.w, sl), boxSizing: 'border-box', padding: '0 18px', borderRadius: 55, background: LAYER[j], color: '#fff', fontSize: lerp(38, 100, sl), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * (1 - sl), whiteSpace: 'nowrap' }}>{txt}</div>
            <div style={{ position: 'absolute', left: it.x, top: SY, width: it.w, height: 110, fontSize: 100, fontWeight: 900, color: LAYER[j], textAlign: 'center', lineHeight: '110px', opacity: o * sl }}>{it.t}</div>
          </div>
        );
      })}
      {/* legend: all four rows */}
      {LEG.map((l, i) => (
        <LegendRow key={i} x={l.x} y={l.y} color={l.c} start={i < 3 ? -99 : a(3, wp(scene, 3, 'Multiples of eighty-one'))}>
          {l.t}
        </LegendRow>
      ))}
      {/* L0 */}
      <TexAt x={160} y={SY} tex={T`108 = 9 \times 12`} start={a(0, 0.05)} end={a(1, 0)} size={64} />
      <TexAt x={1000} y={SY} tex={T`198 = 9 \times 22`} start={a(0, 0.55)} end={a(1, 0)} size={64} />
      <Ring x={colX(cfg, 2) - 8} y={blockTop(cfg, 1) - 8} w={cfg.bw + 16} h={cfg.bh + 16} color={PU} start={a(0, 0.3)} end={a(1, 0.4)} r={12} />
      <Ring x={colX(cfg, 32) - 8} y={blockTop(cfg, 1) - 8} w={cfg.bw + 16} h={cfg.bh + 16} color={PU} start={a(0, 0.8)} end={a(1, 0.4)} r={12} />
      {/* L1 */}
      <Rev x={160} y={SY} pre={T`22 - 12 + 1 =`} tail="11" color={PU} tTail={a(1, wp(scene, 1, 'is eleven'))} start={a(1, 0.05)} end={a(2, 0)} size={72} />
      {/* L2 */}
      <TexAt x={160} y={SY} tex={T`\text{multiples of } \color{${AMB}}{27}`} start={a(2, 0.02)} end={a(3, 0)} size={72} />
      {/* L3 */}
      <div style={{ opacity: vis(f, a(3, 0.05), a(4, 0)) }}>
        <div style={{ position: 'absolute', left: 40, top: blockTop(cfg, 0), width: 130, height: 50, borderRadius: 25, background: '#c9cfdd', color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>81</div>
        <Txt x={105} y={blockTop(cfg, 0) - 46} w={200} size={30} color={MUT} start={a(3, 0.12)} end={a(4, 0)} align="center">too small</Txt>
      </div>
      <TexAt x={160} y={SY} tex={T`162 = 2 \times \color{${PK}}{81}`} start={a(3, wp(scene, 3, 'two times'))} end={a(4, 0)} size={72} />
      {/* L4 */}
      <TexAt x={160} y={SY} tex={T`3 \times 81 = \color{${MUT}}{\cancel{243}} > 200`} start={a(4, 0.1)} end={a(5, 0)} size={72} />
      <Tag x={1000} y={SY + 8} start={a(4, 0.45)} end={a(5, 0)} color={RED} size={44}>too big</Tag>
      {/* L5: the sum row */}
      <Confetti x={1560} y={250} start={t49} seed={7} />
      {plusAt.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: [342, 572, 740][i], top: SY, width: 60, height: 110, fontSize: 100, fontWeight: 900, color: MUT, textAlign: 'center', lineHeight: '110px', opacity: vis(f, p, ok6) }}>+</div>
      ))}
      <div style={{ position: 'absolute', left: 905, top: SY, width: 90, height: 110, fontSize: 100, fontWeight: 900, color: MUT, textAlign: 'center', lineHeight: '110px', opacity: vis(f, eqAt, ok6) }}>=</div>
      <div style={{ position: 'absolute', left: 1010, top: SY - 6, width: 220, height: 120, fontSize: 112, fontWeight: 900, color: OK, textAlign: 'center', lineHeight: '120px', opacity: vis(f, t49, ok6), transform: `scale(${0.8 + 0.2 * pop(f, t49)})` }}>49</div>
      <Badge x={1580} y={250} text="C" start={tC} end={ok6} />
      <Chime at={tEnd} />
      {/* L6 */}
      <TexAt x={160} y={SY} tex={T`162 = 2 \times \color{${G}}{3} \times \color{${PU}}{3} \times \color{${AMB}}{3} \times \color{${PK}}{3}`} start={ok6 + 4} size={72} />
      <Tag x={1200} y={SY + 112} start={a(6, wp(scene, 6, 'four threes'))} color={PK} size={50}>four 3s</Tag>
    </Bg>
  );
};

// ---------- sol2 ----------
const COLY = 330;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, off = 0) => a(i, wp(scene, i, word, off));
  const e8 = a(8, 0);
  const e7 = a(7, 0.12);
  const L = 60, Rr = 1000;
  const R = (k: number) => COLY + 66 + k * 76;
  const row = (x: number, k: number, pre: string, tail: string, start: number, tTail: number, y0 = R(k)) => (
    <Rev key={pre + x} x={x} y={y0} pre={pre} tail={tail} tTail={tTail} start={start} end={e7} size={54} />
  );
  return (
    <Bg>
      <TexAt x={60} y={165} tex={T`1 \times 2 \times \cdots \times 200`} start={a(0, 0.1)} end={a(1, 0.1)} size={76} />
      <TexAt x={60} y={160} tex={T`(1 \times \cdots \times 99) \times (100 \times \cdots \times 200)`} start={a(1, 0.12)} end={a(2, 0)} size={58} />
      <TexAt x={60} y={160} tex={T`(1 \times \cdots \times 99) \times (\fcolorbox{${AMB}}{#ffffff}{$100$} \times \cdots \times 200)`} start={a(2, 0.05)} end={e8} size={58} />
      <Tag x={700} y={96} start={a(1, 0.35)} end={e8} color={G} size={40}>our product</Tag>
      <TexAt x={60} y={248} tex={T`\text{our 3s} = (\text{3s up to } 200) - (\text{3s up to } 99)`} start={a(1, 0.55)} end={e8} size={54} />
      <Tag x={900} y={330} start={a(2, 0.3)} end={a(3, 0)} color={AMB} size={50}>stop at 99, not 100</Tag>
      {/* left column: up to 200 */}
      <Txt x={L} y={COLY} w={700} size={50} color={PU} start={w(3, 'Two hundred')} end={e7}>up to 200</Txt>
      {row(L, 0, T`200 \div 3 \to`, '66', w(3, 'Two hundred'), w(3, 'sixty-six'))}
      <Txt x={L + 520} y={R(0) + 14} w={420} size={34} color={MUT} start={w(3, 'ignoring')} end={e7}>ignore the remainder</Txt>
      {row(L, 1, T`200 \div 9 \to`, '22', w(4, 'nine'), w(4, 'twenty-two'))}
      {row(L, 2, T`200 \div 27 \to`, '7', w(4, 'twenty-seven'), w(4, 'seven and two'))}
      {row(L, 3, T`200 \div 81 \to`, '2', w(4, 'eighty-one'), w(4, 'and two'))}
      {row(L, 4, T`66 + 22 + 7 + 2 =`, '97', a(5, 0.05), w(5, 'makes ninety-seven', 0.12), R(4) + 10)}
      <Ring x={L - 20} y={R(4) - 4} w={800} h={110} color={PU} start={w(5, 'makes ninety-seven', 0.12)} end={e7} r={20} />
      {/* right column: up to 99 */}
      <Txt x={Rr} y={COLY} w={700} size={50} color={RED} start={w(6, 'divided')} end={e7}>up to 99</Txt>
      {row(Rr, 0, T`99 \div 3 \to`, '33', w(6, 'divided by three'), w(6, 'thirty-three'))}
      {row(Rr, 1, T`99 \div 9 \to`, '11', w(6, 'nine,'), w(6, 'eleven'))}
      {row(Rr, 2, T`99 \div 27 \to`, '3', w(6, 'twenty-seven'), w(6, 'three and one'))}
      {row(Rr, 3, T`99 \div 81 \to`, '1', w(6, 'eighty-one'), w(6, 'and one'))}
      {row(Rr, 4, T`33 + 11 + 3 + 1 =`, '48', w(6, "That's"), w(6, 'forty-eight'), R(4) + 10)}
      <Ring x={Rr - 20} y={R(4) - 4} w={720} h={110} color={RED} start={w(6, 'forty-eight')} end={e7} r={20} />
      {/* L7 */}
      <Confetti x={1500} y={560} start={w(7, 'is forty-nine')} seed={13} />
      <Rev x={510} y={450} pre={T`97 - 48 =`} tail="49" color={OK} tTail={w(7, 'is forty-nine')} start={a(7, 0.15)} end={e8} size={130} />
      <Chime at={a(7, 0.9)} />
      {/* L8 */}
      <VsCards start={e8} end={a(9, 0)} mode="result" tCount={w(8, 'forty-eight')} tCrown={w(8, 'has forty-nine')} t49={w(8, 'has forty-nine')} />
      {/* L9 */}
      <Card x={100} y={230} w={780} start={a(9, 0.05)} color={G} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center' }}>
        <div style={{ color: G }}>Layers</div>
        <div style={{ fontSize: 40, color: MUT, marginTop: 8 }}>count each layer</div>
      </Card>
      <Card x={1040} y={230} w={780} start={a(9, 0.2)} color={PU} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center' }}>
        <div style={{ color: PU }}>Top minus bottom</div>
        <div style={{ fontSize: 40, color: MUT, marginTop: 8 }}>count to the end, take away the front</div>
      </Card>
      <Txt x={960} y={520} w={1700} size={56} color={INK} align="center" start={a(9, 0.45)}>first multiple awkward? → top minus bottom</Txt>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; letter: string; num: string; start: number; end?: number; note?: string }> = ({ x, y, w, letter, num, start, end, note }) => (
  <Card x={x} y={y} w={w} start={start} end={end} color={RED} style={{ height: 150, padding: '16px 30px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 96, fontWeight: 900, color: RED }}>{num}</div>
      {note && <div style={{ fontSize: 44, fontWeight: 800, color: INK }}>{note}</div>}
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cfg = TW1;
  const e0 = a(1, 0), e1 = a(2, 0), e2 = a(4, 0);
  const dimF = (c: number) => 0.22;
  const strikeD = ease(f, a(3, 0.05), 14);
  const slideS = ease(f, a(3, 0.3), 30);
  return (
    <Bg>
      {/* A */}
      <TrapCard x={60} y={160} w={560} letter="A" num="33" start={a(0, 0.05)} end={e0} />
      <Towers
        cfg={{ ...cfg, base: 660 }}
        show={a(0, 0.15)}
        layers={[
          { color: G, cols: GREEN1, t: () => -99 },
          { color: PU, cols: PURP1, t: () => -99, dim: dimF },
          { color: AMB, cols: AMB1, t: () => -99, dim: dimF },
          { color: PK, cols: PINK1, t: () => -99, dim: dimF },
        ]}
        labels={[lab(20, '162', a(0, wp(scene, 0, 'one hundred sixty-two')), e0)]}
      />
      <Ring x={colX(cfg, 20) - 12} y={660 - BP * 4 - 12} w={cfg.bw + 24} h={BP * 3 + 8} color={RED} dashed start={a(0, wp(scene, 0, 'It misses'))} end={e0} />
      <Tag x={colX(cfg, 20) + 60} y={660 - BP * 4 - 30} start={a(0, wp(scene, 0, 'It misses'))} end={e0} color={RED} size={44}>missed</Tag>
      {/* the towers must disappear at B: cover with an opaque fade */}
      <div style={{ position: 'absolute', left: 0, top: 130, width: 1920, height: 560, background: C.bg, opacity: ease(f, e0, 10) }} />
      {/* B */}
      <TrapCard x={60} y={160} w={560} letter="B" num="48" start={a(1, 0.05)} end={e1} />
      <TexAt x={140} y={400} tex={T`33 + 11 + 3 + 1 = 48`} start={a(1, 0.3)} end={e1} size={84} box={RED} />
      <Txt x={140} y={540} w={1500} size={52} color={RED} start={a(1, 0.45)} end={e1}>1 to 99 — the part we take away</Txt>
      {/* D */}
      <TrapCard x={60} y={160} w={560} letter="D" num="50" start={a(2, 0.05)} end={e2} />
      <TexAt x={140} y={350} tex={T`33 + 11 + 4 + \color{${PK}}{2} = 50`} start={a(2, 0.3)} end={e2} size={84} />
      <div style={{ position: 'absolute', left: 130, top: 350, width: 1000, height: 112, opacity: strikeD }}>
        <div style={{ position: 'absolute', left: 0, top: 54, width: 930 * strikeD, height: 8, borderRadius: 4, background: RED }} />
      </div>
      <Tag x={690} y={470} start={a(2, wp(scene, 2, 'eighty-one'))} end={e2} color={PK} size={46}>81</Tag>
      <Tag x={820} y={470} start={a(2, wp(scene, 2, 'one hundred sixty-two'))} end={e2} color={PK} size={46}>162</Tag>
      <Tag x={690} y={545} start={a(2, wp(scene, 2, 'top layer'))} end={e2} color={MUT} size={40}>top layer</Tag>
      {/* strip for 81 */}
      <div style={{ opacity: vis(f, a(3, 0.05), e2), position: 'absolute', inset: 0 }}>
        <div style={{ position: 'absolute', left: 700, top: 650, width: 900, height: 28, borderRadius: 14, background: G }} />
        <Txt x={700} y={690} w={140} size={46} align="center" start={a(3, 0.05)}>100</Txt>
        <div style={{ position: 'absolute', left: 1560, top: 640, width: 0, height: 0, borderTop: '24px solid transparent', borderBottom: '24px solid transparent', borderLeft: `40px solid ${G}` }} />
        <div style={{ position: 'absolute', left: lerp(1000, 440, slideS), top: 606, width: 130, height: 50, borderRadius: 25, background: PK, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>81</div>
        <svg width={70} height={70} viewBox="0 0 70 70" style={{ position: 'absolute', left: lerp(1000, 440, slideS) + 150, top: 596, opacity: ease(f, a(3, 0.3) + 30, 8) }}>
          <path d="M10 10 L60 60 M60 10 L10 60" stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
      </div>
      {/* E */}
      <TrapCard x={60} y={160} w={560} letter="E" num="97" start={a(4, 0.05)} />
      <TexAt x={140} y={350} tex={T`66 + 22 + 7 + 2 = 97`} start={a(4, 0.25)} size={84} box={RED} />
      <Txt x={140} y={490} w={1200} size={52} color={RED} start={a(4, 0.35)}>all of 1 to 200</Txt>
      <TexAt x={140} y={580} tex={T`-\ (1 \text{ to } 99)\ \text{forgotten}`} start={a(4, wp(scene, 4, 'forgot'))} size={64} color={RED} />
    </Bg>
  );
};

// ---------- variant / try2 ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={160} y={200} w={1600} start={0} color={PU} style={{ textAlign: 'center', padding: '36px 30px' }}>
        <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 14 }}>Your turn</div>
        <div style={{ opacity: vis(f, a(0, 0.3)) }}>
          <Tex tex={T`100 \times 101 \times \cdots \times 200`} size={84} />
        </div>
      </Card>
      <Txt x={960} y={500} w={1600} size={84} align="center" color={INK} start={a(1, 0.1)}>
        How many factors of <span style={{ color: PU, fontSize: 130 }}>5</span>?
      </Txt>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={60} y={200} w={1200} start={0} color={PU} style={{ textAlign: 'center', padding: '36px 30px' }}>
      <Tex tex={T`100 \times 101 \times \cdots \times 200`} size={66} />
      <div style={{ fontSize: 60, fontWeight: 800, marginTop: 20 }}>How many factors of <span style={{ color: PU, fontSize: 80 }}>5</span>?</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const V5 = range(21);
const VPURP = [0, 5, 10, 15, 20];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cfg = TW5;
  const greenT = (c: number) => a(1, 0.5) + c * 2;
  const wordsL2 = ['One hundred, one', 'one hundred twenty-five,', 'one hundred fifty,', 'one hundred seventy-five,', 'two hundred.'];
  const pT = wordsL2.map((w) => a(2, wp(scene, 2, w)));
  const tAmb = a(3, wp(scene, 3, 'which is'));
  const t27 = a(4, 128 / 182);
  const tEnd = a(4, 170 / 182);
  const sy = SY;
  const items = [
    { t: '21', color: G, x: 300, w: 124 },
    { t: '5', color: PU, x: 560, w: 62 },
    { t: '1', color: AMB, x: 740, w: 62 },
  ];
  const tSum = a(4, 0.08);
  const labs = [lab(0, '100', a(0, 0.05)), lab(5, '125', pT[1] + 4), lab(10, '150', pT[2] + 4), lab(15, '175', pT[3] + 4), lab(20, '200', a(0, 0.35))];
  return (
    <Bg>
      <Towers
        cfg={cfg}
        show={a(0, 0.02)}
        layers={[
          { color: G, cols: V5, t: (c) => greenT(c), ghost: (c) => (c === 0 || c === 20 ? vis(f, a(0, 0.3)) : 0) },
          { color: PU, cols: VPURP, t: (c, k) => pT[k] },
          { color: AMB, cols: [5], t: () => tAmb },
        ]}
        labels={labs}
      />
      <TexAt x={160} y={SY} tex={T`100 = 5 \times 20`} start={a(0, 0.12)} end={a(1, 0)} size={64} />
      <TexAt x={1000} y={SY} tex={T`200 = 5 \times 40`} start={a(0, 0.6)} end={a(1, 0)} size={64} />
      <Ring x={colX(cfg, 0) - 8} y={blockTop(cfg, 0) - 8} w={cfg.bw + 16} h={cfg.bh + 16} color={G} start={a(0, 0.3)} end={a(1, 0.4)} r={12} />
      <Ring x={colX(cfg, 20) - 8} y={blockTop(cfg, 0) - 8} w={cfg.bw + 16} h={cfg.bh + 16} color={G} start={a(0, 0.85)} end={a(1, 0.4)} r={12} />
      <Rev x={160} y={SY} pre={T`40 - 20 + 1 =`} tail="21" color={G} tTail={a(1, wp(scene, 1, 'is twenty-one'))} start={a(1, 0.05)} end={a(2, 0)} size={72} />
      <LChip cfg={cfg} j={0} text="×21" start={greenT(20) + 8} end={tSum + 40} />
      <LChip cfg={cfg} j={1} text="×5" start={pT[4] + 18} end={tSum + 40} />
      <LChip cfg={cfg} j={2} text="×1" start={tAmb + 20} end={tSum + 40} />
      <LegendRow x={60} y={705} color={PU} start={a(2, 0.02)}>25 = 5 × 5</LegendRow>
      <TexAt x={160} y={SY} tex={T`125 = 5 \times 5 \times 5`} start={a(3, 0.1)} end={a(4, 0)} size={72} />
      <TexAt x={160} y={SY + 100} tex={T`2 \times 125 = 250 > 200`} start={a(3, 0.5)} end={a(4, 0)} size={72} />
      {/* L4 sum */}
      <Confetti x={1500} y={300} start={t27} seed={31} />
      {items.map((it, j) => {
        const sl = ease(f, tSum + j * 6, 26);
        const fromX = chipX(cfg), fromY = blockTop(cfg, j);
        const o = vis(f, tSum - 30);
        return (
          <div key={j}>
            <div style={{ position: 'absolute', left: lerp(fromX, it.x, sl), top: lerp(fromY, sy, sl), height: lerp(cfg.bh, 110, sl), minWidth: lerp(120, it.w, sl), boxSizing: 'border-box', padding: '0 18px', borderRadius: 55, background: LAYER[j], color: '#fff', fontSize: lerp(38, 100, sl), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * (1 - sl) * ease(f, tSum - 30, 4), whiteSpace: 'nowrap' }}>{['×21', '×5', '×1'][j]}</div>
            <div style={{ position: 'absolute', left: it.x, top: sy, width: it.w, height: 110, fontSize: 100, fontWeight: 900, color: LAYER[j], textAlign: 'center', lineHeight: '110px', opacity: sl }}>{it.t}</div>
          </div>
        );
      })}
      {[460, 660].map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: sy, width: 60, height: 110, fontSize: 100, fontWeight: 900, color: MUT, textAlign: 'center', lineHeight: '110px', opacity: vis(f, a(4, 0.25 + i * 0.1)) }}>+</div>
      ))}
      <div style={{ position: 'absolute', left: 850, top: sy, width: 90, height: 110, fontSize: 100, fontWeight: 900, color: MUT, textAlign: 'center', lineHeight: '110px', opacity: vis(f, a(4, 0.5)) }}>=</div>
      <div style={{ position: 'absolute', left: 950, top: sy - 6, width: 220, height: 120, fontSize: 112, fontWeight: 900, color: OK, textAlign: 'center', lineHeight: '120px', opacity: vis(f, t27), transform: `scale(${0.8 + 0.2 * pop(f, t27)})` }}>27</div>
      <Chime at={tEnd} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const e = a(3, 0.1);
  const mini: TowerCfg = { n: 3, x0: 1380, pitch: 90, bw: 70, base: 300, bh: 50 };
  return (
    <Bg>
      <Card x={160} y={160} w={1600} start={a(0, 0.1)} end={e} color={G} style={{ fontSize: 54, fontWeight: 800, width: 1100, height: 130 }}>
        Count the <span style={{ color: G }}>3s</span> in layers
      </Card>
      <Towers
        cfg={mini}
        show={a(0, 0.3)}
        layers={[
          { color: G, cols: [0, 1, 2], t: (c) => a(0, 0.35) + c * 4 },
          { color: PU, cols: [1, 2], t: (c) => a(0, 0.5) + c * 4 },
          { color: AMB, cols: [2], t: () => a(0, 0.65) },
        ]}
      />
      <Card x={160} y={370} w={1600} start={a(1, 0.1)} end={e} color={AMB} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.45 }}>
        <div><span style={{ color: G }}>multiples of 3</span> → +1</div>
        <div><span style={{ color: PU }}>of 9</span> → +1 more</div>
        <div><span style={{ color: AMB }}>of 27</span> → +1 more, and so on…</div>
      </Card>
      <Card x={160} y={680} w={1600} start={a(2, 0.1)} end={e} color={PU} style={{ fontSize: 44, fontWeight: 800 }}>
        <Tex tex={T`\text{3s in } (\text{start} \ldots \text{end}) = (\text{3s up to end}) - (\text{3s before start})`} size={50} />
      </Card>
      <SignOff start={e} text="Go hunt for hidden 3s!" />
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
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: 162 hides four 3s ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="a"><span style={{ color: G }}>3s</span>?</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <rect x={20} y={110} width={660} height={400} rx={30} fill="#fff" stroke={G} strokeWidth={10} />
      <text x={350} y={250} fontSize={150} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">162</text>
      <text x={350} y={400} fontSize={92} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">
        {'= 2·'}
        <tspan fill={G}>3</tspan>·<tspan fill={PU}>3</tspan>·<tspan fill={AMB}>3</tspan>·<tspan fill={PK}>3</tspan>
      </text>
      <text x={350} y={480} fontSize={46} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="Nunito, sans-serif">in 100 × … × 200</text>
    </svg>
  </ThumbFrame>
);
