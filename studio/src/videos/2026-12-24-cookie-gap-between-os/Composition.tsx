import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cookie-gap-between-os';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const GRN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const VT = 'rgba(123, 97, 255, 0.16)';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- geometry: a row of slots ----------
type Geo = { x0: number; y: number; pitch: number; w: number; h: number };
const sx = (g: Geo, i: number) => g.x0 + (i - 1) * g.pitch;
const cx = (g: Geo, i: number) => sx(g, i) + g.w / 2;
const G6: Geo = { x0: 130, y: 230, pitch: 200, w: 170, h: 120 }; // six slots, arcs above
const G7: Geo = { x0: 130, y: 330, pitch: 190, w: 160, h: 110 }; // seven slots

// ---------- small pieces ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- tiles and slots ----------
const Tile: React.FC<{ x: number; y: number; w: number; h: number; l: string; cookie?: boolean; o?: number; s?: number; rot?: number }> = ({ x, y, w, h, l, cookie = false, o = 1, s = 1, rot = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: h * 0.62, fontWeight: 900,
    background: cookie ? GRN : '#e8eaf1', color: cookie ? '#fff' : '#8a91a0', border: `5px solid ${cookie ? '#089866' : '#c9cfdd'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: o, transform: `scale(${s}) rotate(${rot}deg)` }}>
    {l}
    {cookie && [[0.13, 0.14], [0.8, 0.18], [0.17, 0.74], [0.82, 0.72]].map(([a, b], i) => (
      <div key={i} style={{ position: 'absolute', left: `${a * 100}%`, top: `${b * 100}%`, width: h * 0.1, height: h * 0.1, borderRadius: '50%', background: '#5a3a1f' }} />
    ))}
  </div>
);

/** Dashed slot frames with a number under each. */
const Slots: React.FC<{ g: Geo; n: number; start?: number; step?: number; ghost?: number; ghostEnd?: number; ghostColor?: string; nums?: boolean }> = ({ g, n, start = 0, step = 3, ghost, ghostEnd = INF, ghostColor = RED, nums = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n + (ghost ? 1 : 0)).map((k) => {
        const i = k + 1;
        const isGhost = i > n;
        const st = isGhost ? ghost! : start + k * step;
        if (f < st || (isGhost && f >= ghostEnd)) return null;
        const p = ease(f, st, 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: sx(g, i), top: g.y, width: g.w, height: g.h, boxSizing: 'border-box', borderRadius: 22, border: `4px dashed ${isGhost ? ghostColor : '#c9cfdd'}`, opacity: p }} />
            {nums && <div style={{ position: 'absolute', left: sx(g, i), top: g.y + g.h + 6, width: g.w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: isGhost ? ghostColor : C.muted, opacity: p }}>{i}</div>}
          </div>
        );
      })}
    </>
  );
};

const SlotTile: React.FC<{ g: Geo; i: number; l: string; cookie?: boolean; start: number; end?: number; fall?: number }> = ({ g, i, l, cookie, start, end = INF, fall = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return <Tile x={sx(g, i)} y={g.y - (1 - p) * fall} w={g.w} h={g.h} l={l} cookie={cookie} o={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} s={pop(f, start)} />;
};

/** Cookie that hops between slots: kf = [frame it starts moving, slot it lands on], the first entry is where it begins. */
const Hopper: React.FC<{ g: Geo; kf: [number, number][]; start: number; end?: number; l?: string }> = ({ g, kf, start, end = INF, l = 'O' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let k = 0;
  kf.forEach(([t], j) => { if (f >= t) k = j; });
  const prev = k > 0 ? kf[k - 1][1] : kf[0][1];
  const p = k > 0 ? ease(f, kf[k][0], 14) : 1;
  const x = lerp(sx(g, prev), sx(g, kf[k][1]), p);
  return <Tile x={x} y={g.y - Math.sin(p * Math.PI) * 70} w={g.w} h={g.h} l={l} cookie o={ease(f, start, 6) * (1 - ease(f, end - 7, 7))} s={pop(f, start)} />;
};

/** Arc over two slots, drawn from the left end. `lift` raises it so two arcs on the same pair don't overlap. */
const Arc: React.FC<{ g: Geo; a: number; b: number; start: number; end?: number; color?: string; dashed?: boolean; lift?: number; low?: boolean }> = ({ g, a, b, start, end = INF, color = OK, dashed = false, lift = 0, low = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cx(g, a), x2 = cx(g, b), y = g.y - 8;
  const H = low ? 0.16 * (x2 - x1) + 16 : 0.22 * (x2 - x1) + 20 + lift;
  const p = ease(f, start, 18);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * H} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={dashed ? '0.04 0.03' : 1} strokeDashoffset={dashed ? 0 : 1 - p} opacity={dashed ? p : 1} />
    </svg>
  );
};

/** Highlight box (partner place) on a slot. */
const Ring: React.FC<{ g: Geo; i: number; start: number; end?: number; color?: string }> = ({ g, i, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: sx(g, i) - 8, top: g.y - 8, width: g.w + 16, height: g.h + 16, boxSizing: 'border-box', borderRadius: 28, border: `8px solid ${color}`, background: `${color}22`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * pop(f, start)})` }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>✕</div>;
};

// ---------- a shaking row of the six COOKIE letters ----------
const ORD = [[0, 1, 2, 3, 4, 5], [3, 1, 5, 4, 2, 0], [1, 0, 3, 4, 5, 2], [4, 1, 3, 2, 5, 0]]; // tile ids per slot
const LET = 'COOKIE';
const Shuffle: React.FC<{ g: Geo; times: number[]; start?: number }> = ({ g, times, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let k = 0;
  times.forEach((t, j) => { if (f >= t) k = j; });
  const cur = ORD[k], prev = ORD[Math.max(0, k - 1)];
  const p = k > 0 ? ease(f, times[k], 18) : 1;
  const sh = Math.sin(p * Math.PI);
  return (
    <>
      {range(6).map((id) => {
        const a = prev.indexOf(id) + 1, b = cur.indexOf(id) + 1;
        const x = lerp(sx(g, a), sx(g, b), p) + Math.sin(f * 1.7 + id * 2) * 14 * sh;
        const y = g.y - sh * (id % 2 ? 60 : 30) + Math.sin(f * 1.3 + id) * 8 * sh;
        return <Tile key={id} x={x} y={y} w={g.w} h={g.h} l={LET[id]} cookie={id === 1 || id === 2} o={ease(f, start, 8)} rot={Math.sin(f * 1.1 + id) * 8 * sh} />;
      })}
    </>
  );
};

// ---------- the question card ----------
const Prompt: React.FC<{ x: number; y: number; w: number; size: number; s1: number; s2: number; mark?: number }> = ({ x, y, w, size, s1, s2, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s1) }}>
      <span>The letters of the word COOKIE are put in a random order. </span>
      <span style={{ opacity: ease(f, s2, 10) }}>
        What is the probability that there is <Mark on={mark}>exactly one letter between</Mark> the two O&apos;s?
      </span>
    </div>
  );
};

const CH = [T`\dfrac{2}{15}`, T`\dfrac{1}{5}`, T`\dfrac{4}{15}`, T`\dfrac{1}{3}`, T`\dfrac{2}{5}`];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CH.map((t) => <Tex key={t} tex={t} size={52} />)} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g: Geo = { x0: 310, y: 380, pitch: 220, w: 180, h: 150 };
  return <Shuffle g={g} times={[0, at(scene, 0, 0.28), at(scene, 0, 0.5), at(scene, 0, 0.72)]} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const g: Geo = { x0: 140, y: 400, pitch: 150, w: 130, h: 115 };
  return (
    <>
      <Prompt x={140} y={110} w={1640} size={46} s1={0} s2={0} mark={at(scene, 2, 0.45)} />
      <Shuffle g={g} times={[0, at(scene, 1, 0.1), at(scene, 1, 0.55)]} start={0} />
      <ChoiceRow x={140} y={640} start={(i) => at(scene, 3, 0.06 + i * 0.17)} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const g: Geo = { x0: 130, y: 360, pitch: 200, w: 170, h: 120 };
  const sample = 'KOEOCI';
  const br = g.y - 30;
  return (
    <>
      <Slots g={g} n={6} start={at(scene, 0, 0.3)} step={14} />
      {range(6).map((k) => <SlotTile key={k} g={g} i={k + 1} l={sample[k]} cookie={sample[k] === 'O'} start={L1 + k * 3} fall={120} />)}
      <Win from={at(scene, 1, 0.3)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${cx(g, 2)} ${br + 22} V ${br} H ${cx(g, 4)} V ${br + 22}`} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Win>
      <Label x={cx(g, 3)} y={br - 80} start={at(scene, 1, 0.35)} color={VIO}>O, one letter, O</Label>
      <Label x={960} y={650} start={at(scene, 1, 0.75)} color={C.ink}>any letter, anywhere in the row</Label>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => {
  const g: Geo = { x0: 60, y: 360, pitch: 150, w: 130, h: 115 };
  return (
    <>
      <Prompt x={60} y={110} w={1240} size={44} s1={0} s2={0} mark={0} />
      <Shuffle g={g} times={[0]} />
      <ChoiceRow x={60} y={580} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

// ---------- triangle of pairs ----------
const RC = [AMB, VIO, BLU, '#e0559c', '#14b8a6'];
const TX = 560, TY = 485, CW = 110, CHH = 68;
type CellStyle = [string, string] | null;
const Tri: React.FC<{ start: number; fill?: (a: number, b: number, f: number) => CellStyle; counts?: number[] }> = ({ start, fill, counts = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let idx = 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 130, width: 350, textAlign: 'right', top: TY - 8, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) }}>one O at →</div>
      <div style={{ position: 'absolute', left: TX + 5 * CW + 20, top: TY - 66, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) }}>← other O at</div>
      {range(5).map((k) => (
        <div key={`r${k}`} style={{ position: 'absolute', left: TX - 70, top: TY + k * CHH, width: 56, height: CHH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) }}>{k + 1}</div>
      ))}
      {range(5).map((k) => (
        <div key={`c${k}`} style={{ position: 'absolute', left: TX + k * CW, top: TY - 62, width: CW - 8, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) }}>{k + 2}</div>
      ))}
      {range(5).flatMap((r) => range(7).filter((b) => b > r + 1).map((b) => {
        const a = r + 1;
        const st = start + 4 + idx++ * 2;
        const s = fill?.(a, b, f) ?? [VT, VIO];
        return <div key={`${a}-${b}`} style={{ position: 'absolute', left: TX + (b - 2) * CW, top: TY + r * CHH, width: CW - 8, height: CHH - 8, boxSizing: 'border-box', borderRadius: 14, background: s[0], border: `4px solid ${s[1]}`, opacity: ease(f, st, 6), transform: `scale(${pop(f, st)})` }} />;
      }))}
      {counts.map((s, k) => s > 0 && (
        <div key={`n${k}`} style={{ position: 'absolute', left: TX + 5 * CW + 24, top: TY + k * CHH - 6, fontSize: 52, fontWeight: 900, color: RC[k], opacity: ease(f, s, 8) }}>{5 - k}</div>
      ))}
    </>
  );
};

// ---------- solution 1: count the pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const L0 = at(scene, 0), L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const rowT = [at(scene, 2, 0.3), at(scene, 2, 0.62), at(scene, 3, 0.05), at(scene, 3, 0.15), at(scene, 3, 0.25)];
  const letters = 'COOKIE';
  void L0; void L3;
  return (
    <>
      <Slots g={G6} n={6} start={0} step={2} />
      {range(6).map((k) => letters[k] !== 'O' && <SlotTile key={k} g={G6} i={k + 1} l={letters[k]} start={0} end={at(scene, 0, 0.3)} />)}
      <Hopper g={G6} kf={[[0, 2], [at(scene, 0, 0.35), 2], [at(scene, 0, 0.5), 5], [at(scene, 0, 0.65), 1], [at(scene, 0, 0.8), 4]]} start={0} end={L1 + 20} />
      <Hopper g={G6} kf={[[0, 3], [at(scene, 0, 0.4), 6], [at(scene, 0, 0.55), 3], [at(scene, 0, 0.7), 6], [at(scene, 0, 0.85), 2]]} start={0} end={L1 + 20} />
      <Tri start={L1} counts={rowT} fill={(a, _b, f) => { const k = a - 1; return rowT[k] > 0 && f >= rowT[k] ? [RC[k] + '44', RC[k]] : null; }} />
      <Eq x={1240} y={620} size={52} parts={[[T`5`, at(scene, 3, 0.3)], [T`+\,4`, at(scene, 3, 0.4)], [T`+\,3`, at(scene, 3, 0.5)], [T`+\,2`, at(scene, 3, 0.6)], [T`+\,1`, at(scene, 3, 0.7)], [T`=\,15`, at(scene, 3, 0.85)]]} lastColor={OK} />
      <Label x={1500} y={480} start={L2} size={44} color={C.muted}>pairs, row by row</Label>
    </>
  );
};

// ---------- solution 1: the good pairs ----------
const GOOD: [number, number][] = [[1, 3], [2, 4], [3, 5], [4, 6]];
const Good: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const T1 = [0.05, 0.28, 0.52, 0.76].map((t) => at(scene, 1, t));
  const e4 = endOf(scene, 4);
  return (
    <>
      <Slots g={G6} n={6} start={0} step={0} ghost={L2} ghostEnd={L3} />
      <SlotTile g={G6} i={2} l="?" start={0} end={L1} />
      <Hopper g={G6} kf={[[0, 1], [T1[1], 2], [T1[2], 3], [T1[3], 4], [at(scene, 2, 0.1), 5]]} start={0} end={L3} />
      <Hopper g={G6} kf={[[0, 3], [T1[1], 4], [T1[2], 5], [T1[3], 6]]} start={0} end={at(scene, 2, 0.1)} />
      <Label x={1480} y={470} start={0} end={L3} color={VIO} size={60}>2 apart</Label>
      {GOOD.map(([a, b], k) => <Arc key={k} g={G6} a={a} b={b} start={T1[k]} color={OK} low />)}
      <Arc g={G6} a={5} b={7} start={at(scene, 2, 0.45)} end={L3} color={RED} dashed low />
      <Cross x={cx(G6, 7)} y={G6.y + G6.h / 2} start={at(scene, 2, 0.7)} end={L3} />
      <Tri start={0} fill={(a, b, f) => { const k = GOOD.findIndex(([x, y]) => x === a && y === b); return k >= 0 && f >= T1[k] + 14 ? [OK + '55', OK] : null; }} />
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 1500, top: 480, fontSize: 60 }}><Tex tex={T`\dfrac{\text{good}}{\text{all}}\;=\;\dfrac{?}{15}`} size={60} /></div>
      </Win>
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 1500, top: 480, background: C.bg, padding: '0 20px 0 0' }}><Tex tex={T`\dfrac{\text{good}}{\text{all}}\;=\;\dfrac{4}{15}`} size={60} color={OK} /></div>
      </Win>
      <Answer x={1660} y={830} value="C" start={e4} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const e6 = endOf(scene, 6);
  const sx3 = [0.15, 0.55].map((t) => at(scene, 2, t));
  const s3 = [0.1, 0.3, 0.5, 0.7].map((t) => at(scene, 3, t));
  const first3: [number, number][] = [[1, 3], [2, 4], [5, 3], [6, 4]];
  return (
    <>
      <Slots g={G6} n={6} start={0} step={0} />
      <SlotTile g={G6} i={2} l="O" cookie start={at(scene, 0, 0.2)} end={L2} fall={200} />
      <SlotTile g={G6} i={6} l="O" cookie start={at(scene, 0, 0.62)} end={L2} fall={200} />
      <Chip x={130} y={470} start={at(scene, 1, 0.25)} end={L2} color={VIO}>6 places</Chip>
      <Chip x={500} y={470} start={at(scene, 1, 0.6)} end={L2} color={AMB}>then 5 places</Chip>
      {/* L2: first O in 3 or 4 */}
      <SlotTile g={G6} i={3} l="O" cookie start={L2} end={sx3[1]} fall={150} />
      <SlotTile g={G6} i={4} l="O" cookie start={sx3[1]} end={L3} fall={150} />
      <Ring g={G6} i={1} start={sx3[0] + 8} end={sx3[1]} />
      <Ring g={G6} i={5} start={sx3[0] + 14} end={sx3[1]} />
      <Ring g={G6} i={2} start={sx3[1] + 8} end={L3} />
      <Ring g={G6} i={6} start={sx3[1] + 14} end={L3} />
      <Chip x={130} y={470} start={at(scene, 2, 0.7)} end={L3} color={OK}>2 good places</Chip>
      {/* L3: first O in 1, 2, 5, 6 */}
      {first3.map(([a, b], k) => (
        <Win key={k} from={s3[k]} to={k < 3 ? s3[k + 1] : L4}>
          <SlotTile g={G6} i={a} l="O" cookie start={s3[k]} end={k < 3 ? s3[k + 1] : L4} fall={120} />
          <Ring g={G6} i={b} start={s3[k] + 8} end={k < 3 ? s3[k + 1] : L4} />
        </Win>
      ))}
      <Chip x={130} y={470} start={at(scene, 3, 0.08)} end={L4} color={OK}>1 good place</Chip>
      <Eq x={160} y={460} parts={[[T`6 \times 5 = 30`, at(scene, 4, 0.5)]]} />
      <Label x={760} y={480} start={at(scene, 4, 0.5)} size={44} color={C.muted} center={false}>ordered ways</Label>
      <Eq x={160} y={550} parts={[[T`2 \times 2`, at(scene, 5, 0.3)], [T`+\,4 \times 1`, at(scene, 5, 0.58)], [T`=\,8`, at(scene, 5, 0.85)]]} />
      <Label x={760} y={570} start={at(scene, 5, 0.3)} size={44} color={C.muted} center={false}>good ordered ways</Label>
      <Eq x={160} y={670} parts={[[T`\dfrac{8}{30}`, at(scene, 6, 0.1)], [T`=\,\dfrac{4}{15}`, at(scene, 6, 0.6)]]} lastColor={OK} size={64} />
      <Answer x={1640} y={720} value="C" start={e6} chime={CHIME} />
      <div style={{ display: 'none' }}>{L1 + L5 + L6}</div>
    </>
  );
};

// ---------- traps ----------
const GT: Geo = { x0: 130, y: 400, pitch: 200, w: 170, h: 120 };
const TrapTitle: React.FC<{ tex: string; start: number; end?: number }> = ({ tex, start, end }) => (
  <Win from={start} to={end}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 145, display: 'flex', justifyContent: 'center' }}><Tex tex={tex} size={72} /></div>
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const e = (i: number) => L[i + 1] ?? INF;
  return (
    <>
      <Card x={90} y={125} w={1740} h={695} start={L[0]} color={RED} />
      <Slots g={GT} n={6} start={0} step={0} />
      {/* D: side by side */}
      <TrapTitle tex={T`\text{D: }\dfrac{1}{3}=\dfrac{5}{15}`} start={L[0]} end={e(0)} />
      <Hopper g={GT} kf={[[L[0], 1], [at(scene, 0, 0.3), 2], [at(scene, 0, 0.42), 3], [at(scene, 0, 0.54), 4], [at(scene, 0, 0.66), 5]]} start={L[0]} end={e(0)} />
      <Hopper g={GT} kf={[[L[0], 2], [at(scene, 0, 0.3), 3], [at(scene, 0, 0.42), 4], [at(scene, 0, 0.54), 5], [at(scene, 0, 0.66), 6]]} start={L[0]} end={e(0)} />
      <Chip x={960} y={660} center start={at(scene, 0, 0.5)} end={e(0)} color={RED}>side by side: 0 letters between</Chip>
      {/* B: two letters between */}
      <TrapTitle tex={T`\text{B: }\dfrac{1}{5}=\dfrac{3}{15}`} start={L[1]} end={e(1)} />
      <Hopper g={GT} kf={[[L[1], 1], [at(scene, 1, 0.4), 2], [at(scene, 1, 0.55), 3]]} start={L[1]} end={e(1)} />
      <Hopper g={GT} kf={[[L[1], 4], [at(scene, 1, 0.4), 5], [at(scene, 1, 0.55), 6]]} start={L[1]} end={e(1)} />
      <Chip x={960} y={660} center start={at(scene, 1, 0.3)} end={e(1)} color={RED}>2 letters between: one too many</Chip>
      {/* A: 4 / 30 */}
      <TrapTitle tex={T`\text{A: }\dfrac{4}{30}=\dfrac{2}{15}`} start={L[2]} end={e(2)} />
      <Chip x={430} y={650} center start={at(scene, 2, 0.45)} end={e(2)} color={GRN} size={56}>4 pairs</Chip>
      <Chip x={1100} y={650} center start={at(scene, 2, 0.7)} end={e(2)} color={AMB} size={56}>30 ordered ways</Chip>
      {/* the arc 1-3 drawn twice */}
      <Win from={L[3]} to={e(3)}>
        <Ring g={GT} i={1} start={L[3]} color={VIO} />
      </Win>
      <Arc g={GT} a={1} b={3} start={at(scene, 3, 0.1)} end={e(3)} color={VIO} />
      <Arc g={GT} a={1} b={3} start={at(scene, 3, 0.45)} end={e(3)} color={AMB} lift={55} />
      <SlotTile g={GT} i={1} l="O" cookie start={L[3]} end={e(3)} />
      <SlotTile g={GT} i={3} l="O" cookie start={L[3]} end={e(3)} />
      <Chip x={130} y={660} start={at(scene, 3, 0.1)} end={e(3)} color={VIO}>1st O at place 1</Chip>
      <Chip x={620} y={660} start={at(scene, 3, 0.45)} end={e(3)} color={AMB}>1st O at place 3</Chip>
      <Chip x={1180} y={660} start={at(scene, 3, 0.7)} end={e(3)} color={RED}>same pair, twice</Chip>
      {/* E: place 1 has one side only */}
      <TrapTitle tex={T`\text{E: }\dfrac{6\times 2}{30}=\dfrac{12}{30}=\dfrac{2}{5}`} start={L[4]} />
      <SlotTile g={GT} i={1} l="O" cookie start={L[4]} />
      <Ring g={GT} i={3} start={at(scene, 4, 0.4)} />
      <Chip x={130} y={660} start={at(scene, 4, 0.55)} color={RED}>only one side has room</Chip>
    </>
  );
};

// ---------- variant ----------
const PZ = 'PUZZLES';
const G7s: Geo = { x0: 130, y: 400, pitch: 190, w: 160, h: 110 };
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win from={0}>
        <div style={{ position: 'absolute', left: 140, top: 110, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: 46, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          The letters of the word PUZZLES are put in a random order.{' '}
          <span style={{ opacity: 1 }}>What is the probability that there are <Mark on={at(scene, 1, 0.5)}>exactly three letters between</Mark> the two Z&apos;s?</span>
        </div>
      </Win>
      {range(7).map((k) => <SlotTile key={k} g={G7s} i={k + 1} l={PZ[k]} cookie={PZ[k] === 'Z'} start={at(scene, 0, 0.35) + k * 3} fall={100} />)}
      <div style={{ display: 'none' }}>{L1}</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g: Geo = { x0: 60, y: 360, pitch: 150, w: 130, h: 115 };
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: 44, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        The letters of the word PUZZLES are put in a random order. What is the probability that there are exactly three letters between the two Z&apos;s?
      </div>
      {range(7).map((k) => <Tile key={k} x={60 + k * 175} y={g.y} w={150} h={g.h} l={PZ[k]} cookie={PZ[k] === 'Z'} />)}
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const e4 = endOf(scene, 4);
  const A = [0.05, 0.38, 0.7].map((t) => at(scene, 2, t));
  return (
    <>
      <Slots g={G7} n={7} start={0} step={2} />
      {range(7).map((k) => <SlotTile key={k} g={G7} i={k + 1} l={PZ[k]} cookie={false} start={0} end={L1} />)}
      <Eq x={130} y={520} size={62} parts={[[T`6`, at(scene, 0, 0.32)], [T`+\,5`, at(scene, 0, 0.39)], [T`+\,4`, at(scene, 0, 0.49)], [T`+\,3`, at(scene, 0, 0.58)], [T`+\,2`, at(scene, 0, 0.67)], [T`+\,1`, at(scene, 0, 0.76)], [T`=\,21`, at(scene, 0, 0.86)]]} lastColor={OK} />
      <Hopper g={G7} kf={[[0, 1], [A[1], 2], [A[2], 3]]} start={L1} l="Z" />
      <Hopper g={G7} kf={[[0, 5], [A[1], 6], [A[2], 7]]} start={L1} l="Z" />
      <Chip x={1500} y={340} start={L1} color={VIO} size={56}>4 apart</Chip>
      {[[1, 5], [2, 6], [3, 7]].map(([a, b], k) => <Arc key={k} g={G7} a={a} b={b} start={A[k]} color={OK} />)}
      <Eq x={130} y={680} size={64} parts={[[T`\dfrac{3}{21}`, L3 + 6], [T`=\,\dfrac{1}{7}`, at(scene, 4, 0.3)]]} lastColor={OK} />
      <Answer x={1640} y={730} value="1/7" start={e4} chime={CHIME} />
      <div style={{ display: 'none' }}>{L2 + L4}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Win to={L2}>
        <Slots g={G6} n={6} start={0} step={0} />
        <Hopper g={G6} kf={[[0, 2], [at(scene, 0, 0.5), 1]]} start={at(scene, 0, 0.1)} end={L2} />
        <Hopper g={G6} kf={[[0, 5], [at(scene, 0, 0.5), 6], [at(scene, 0, 0.75), 3]]} start={at(scene, 0, 0.2)} end={L2} />
        <Win from={L1}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center' }}>
            <Tex tex={T`\dfrac{\text{good pairs}}{\text{all pairs}}`} size={88} />
          </div>
        </Win>
      </Win>
      <SignOff start={at(scene, 2, 0.5)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-good': Good,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): scrambled COOKIE with a "?" over the three letters between the O's. No arcs, no fractions, no answer.
export const Thumb: React.FC = () => {
  const L = 'COIEKO';
  const w = 98, p = 106;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Shaken', 'Snack', <span key="u" style={{ color: RED }}>Odds</span>]}>
      <div style={{ position: 'relative', width: 640, height: 330 }}>
        {L.split('').map((l, k) => <Tile key={k} x={k * p} y={150} w={w} h={150} l={l} cookie={l === 'O'} />)}
        <svg width={640} height={150} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${p + w / 2} 140 V 100 H ${5 * p + w / 2} V 140`} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 3 * p + w / 2 - 100, top: -25, width: 200, textAlign: 'center', fontSize: 100, fontWeight: 900, color: VIO }}>?</div>
      </div>
    </ThumbFrame>
  );
};

void [clamp, VT, Check];
export type { Scene };
