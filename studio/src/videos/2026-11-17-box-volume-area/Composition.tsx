import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-box-volume-area';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // edge 4
const VIO = C.violet; // edge b
const BLU = C.blue; // edge c
const AMB = C.amber;
const PINK = '#ec4899';
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---------- helpers ----------
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrameSafe();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
function useCurrentFrameSafe() {
  return useCurrentFrame();
}
/** Full-frame HTML layer that fades in at t (and out at `out`). */
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; t?: number; out?: number }> = ({ x, y, tex, size = 64, color = INK, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, w, align = 'left', children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15 }}>{children}</div>
  </H>
);
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: boolean }> = ({ p, text, color = INK, size = 56, anchor = 'middle', stroke = true }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} fontStyle={text.length === 1 && /[bc]/.test(text) ? 'italic' : 'normal'} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={stroke ? C.bg : 'none'} strokeWidth={stroke ? 9 : 0} strokeLinejoin="round">
    {text}
  </text>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; bg?: string }> = ({ x, y, w, children, border, size = 50, t = 0, out, bg = C.card }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '20px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Cross: React.FC<{ x: number; y: number; t: number; size?: number; out?: number }> = ({ x, y, t, size = 54, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; t: number; size?: number; out?: number }> = ({ x, y, t, size = 54, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- Figure X: the oblique box ----------
const poly = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
/** Lattice lines inside a parallelogram with origin o and edge vectors u, v (n and m cells). */
const Lattice: React.FC<{ o: Pt; u: Pt; v: Pt; n: number; m: number; color?: string; w?: number }> = ({ o, u, v, n, m, color = '#8fa0c8', w = 2.5 }) => (
  <g stroke={color} strokeWidth={w} opacity={0.8}>
    {rng(n + 1).map((i) => (
      <line key={`a${i}`} x1={o[0] + (u[0] * i) / n} y1={o[1] + (u[1] * i) / n} x2={o[0] + (u[0] * i) / n + v[0]} y2={o[1] + (u[1] * i) / n + v[1]} />
    ))}
    {rng(m + 1).map((j) => (
      <line key={`b${j}`} x1={o[0] + (v[0] * j) / m} y1={o[1] + (v[1] * j) / m} x2={o[0] + (v[0] * j) / m + u[0]} y2={o[1] + (v[1] * j) / m + u[1]} />
    ))}
  </g>
);
type Flash = { front?: number; top?: number; side?: number };
const BoxFig: React.FC<{
  x: number; // front face top-left
  y: number;
  w: number; // front width (edge c)
  h: number; // front height (edge 4)
  dx: number; // depth offset (edge b), drawn up-right
  dy: number;
  l4?: string;
  lb?: string;
  lc?: string;
  c4?: string;
  size?: number;
  glow?: number; // 0..1 extra glow on the short edge
  paper?: number; // 0..1 paper grid on all faces
  flash?: Flash;
  flashColor?: string;
  cells?: [number, number, number]; // paper grid cells (front-w, front-h, depth)
  hideLabels?: boolean;
}> = ({ x, y, w, h, dx, dy, l4, lb, lc, c4 = GRN, size = 56, glow = 0, paper = 0, flash = {}, flashColor = AMB, cells = [10, 4, 4], hideLabels = false }) => {
  const FR: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const TP: Pt[] = [[x, y], [x + w, y], [x + w + dx, y - dy], [x + dx, y - dy]];
  const SD: Pt[] = [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]];
  const ed = '#5b6275';
  return (
    <g>
      <polygon points={poly(TP)} fill="#eef0fb" stroke={ed} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={poly(SD)} fill="#dde2f4" stroke={ed} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={poly(FR)} fill="#fbfcff" stroke={ed} strokeWidth={5} strokeLinejoin="round" />
      {paper > 0 && (
        <g opacity={paper}>
          <Lattice o={[x, y]} u={[w, 0]} v={[0, h]} n={cells[0]} m={cells[1]} />
          <Lattice o={[x, y]} u={[w, 0]} v={[dx, -dy]} n={cells[0]} m={cells[2]} />
          <Lattice o={[x + w, y]} u={[dx, -dy]} v={[0, h]} n={cells[2]} m={cells[1]} />
        </g>
      )}
      {flash.front ? <polygon points={poly(FR)} fill={flashColor} opacity={0.55 * flash.front} /> : null}
      {flash.top ? <polygon points={poly(TP)} fill={flashColor} opacity={0.55 * flash.top} /> : null}
      {flash.side ? <polygon points={poly(SD)} fill={flashColor} opacity={0.55 * flash.side} /> : null}
      <line x1={x} y1={y} x2={x} y2={y + h} stroke={c4} strokeWidth={9 + 8 * glow} strokeLinecap="round" />
      <line x1={x + w + dx} y1={y - dy} x2={x + w + dx} y2={y + h - dy} stroke="none" />
      <line x1={x + w} y1={y + h} x2={x + w + dx} y2={y + h - dy} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={BLU} strokeWidth={9} strokeLinecap="round" />
      {glow > 0 && <line x1={x} y1={y} x2={x} y2={y + h} stroke={c4} strokeWidth={26} strokeLinecap="round" opacity={0.28 * glow} />}
      {!hideLabels && l4 && <Lbl p={[x - 40, y + h / 2]} text={l4} color={c4} size={size} />}
      {!hideLabels && lb && <Lbl p={[x + w + dx / 2 + 40, y + h - dy / 2 + 22]} text={lb} color={VIO} size={size} />}
      {!hideLabels && lc && <Lbl p={[x + w / 2, y + h + 46]} text={lc} color={BLU} size={size} />}
    </g>
  );
};

/** Tiny isometric sugar cube. */
const CubeIcon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 40 }) => {
  const a = s * 0.866;
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round" stroke="#7b8190" strokeWidth={3}>
      <polygon points={`0,${-s} ${a},${-s / 2} 0,0 ${-a},${-s / 2}`} fill="#fff" />
      <polygon points={`${-a},${-s / 2} 0,0 0,${s} ${-a},${s / 2}`} fill="#e2e6f2" />
      <polygon points={`${a},${-s / 2} 0,0 0,${s} ${a},${s / 2}`} fill="#cfd6ea" />
    </g>
  );
};

// ---------- the question card ----------
const QUESTION = 'A box has whole-number edge lengths, and its shortest edge is 4. Its volume, in cubic units, equals its surface area, in square units. How many different boxes like this are there?';
const QCard: React.FC<{ marks?: [number, number, number, number]; pulses?: number[]; x?: number; y?: number; w?: number }> = ({ marks, pulses, x = 70, y = 140, w = 1060 }) => {
  const f = useCurrentFrame();
  const m = marks ?? [99999, 99999, 99999, 99999];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 32px 26px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
        A box has <Mark on={m[0]}>whole-number edge lengths</Mark>, and its <Mark on={m[1]}>shortest edge is 4</Mark>. Its <Mark on={m[2]}>volume</Mark>, in cubic units, <Mark on={m[3]}>equals its surface area</Mark>, in square units. How many different boxes like this are there?
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 20 }}>
        {[1, 2, 3, 4, 5].map((c, i) => {
          const p = pulses ? pulse(f, pulses[i], 20) : 0;
          return (
            <div key={i} style={{ background: p > 0.05 ? `rgba(12,194,129,${0.12 + 0.3 * p})` : '#f1f3f9', border: p > 0.05 ? `4px solid ${GRN}` : '4px solid transparent', borderRadius: 16, padding: '6px 24px', fontSize: 48, fontWeight: 800, transform: `scale(${1 + 0.1 * p})` }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
    </div>
  );
};
/** The question squeezed into a one-line strip (asked scene). */
const QStrip: React.FC = () => (
  <div style={{ position: 'absolute', left: 70, top: 140, width: 1780, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: 48, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }}>
    Shortest edge 4, volume = surface area. How many boxes?
  </div>
);

// Figure X on the right of the question card (intro / question / try1)
const FX = { x: 1280, y: 480, w: 400, h: 150, dx: 120, dy: 120 };

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const paper = ease(f, s(0, 0.62), 22);
  return (
    <>
      <QCard />
      <Stage>
        <BoxFig {...FX} l4="4" lb="?" lc="?" paper={paper} />
        <G t={s(0, 0.36)}>
          <CubeIcon x={FX.x + 70} y={FX.y + 76} s={34} />
          <CubeIcon x={FX.x + 150} y={FX.y + 76} s={34} />
          <CubeIcon x={FX.x + 230} y={FX.y + 76} s={34} />
        </G>
      </Stage>
      <Tag x={1090} y={770} t={s(0, 0.4)} size={48}>cubes inside</Tag>
      <Tag x={1490} y={770} t={s(0, 0.7)} size={48}>squares outside</Tag>
      <Tag x={1395} y={756} t={s(0, 0.84)} size={64} color={OK}>=</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gl = pulse(f, s(1, 0.7), 40);
  return (
    <>
      <QCard marks={[s(1, 0.1), s(1, 0.65), s(2, 0.12), s(2, 0.4)]} pulses={[0.42, 0.56, 0.68, 0.8, 0.92].map((t) => s(3, t))} />
      <Stage>
        <BoxFig {...FX} l4="4" lb="?" lc="?" glow={gl} />
      </Stage>
      <Tag x={1130} y={770} t={s(2, 0.3)} size={56}>volume</Tag>
      <Tag x={1400} y={770} t={s(2, 0.3)} size={56} color={OK}>=</Tag>
      <Tag x={1470} y={770} t={s(2, 0.45)} size={56}>surface area</Tag>
    </>
  );
};

const AX = { x: 620, y: 470, w: 360, h: 160, dx: 80, dy: 80 };
const BX = { x: 1330, y: 470, w: 220, h: 160, dx: 128, dy: 128 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const lett = ease(f, s(0, 0.12), 14);
  return (
    <>
      <QStrip />
      <Stage>
        <BoxFig {...AX} l4="4" lb={lett > 0.5 ? 'b' : '?'} lc={lett > 0.5 ? 'c' : '?'} />
        <G t={s(1, 0.15)}>
          <BoxFig {...BX} l4="4" lb="c" lc="b" />
        </G>
      </Stage>
      <Tx x={110} y={300} tex="b \le c" t={s(0, 0.4)} size={72} color={VIO} />
      <Tx x={110} y={410} tex="b \ge 4" t={s(0, 0.68)} size={72} color={VIO} />
      <Tx x={110} y={520} tex="c \ge 4" t={s(0, 0.78)} size={72} color={BLU} />
      <Tag x={1146} y={510} t={s(1, 0.15)} size={80} color={OK}>=</Tag>
      <Tag x={1205} y={385} t={s(1, 0.3)} size={50} w={300} align="center" color={OK}>same box</Tag>
      <Card x={420} y={722} w={1080} size={50} t={s(1, 0.62)} border={GRN}>
        <span style={{ display: 'block', textAlign: 'center' }}>count each box once</span>
      </Card>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Countdown scene={scene} seconds={5} x={1500} y={620} tick={TICK} />
  </>
);

// ---------- Solution 1: setup ----------
const SX = { x: 150, y: 330, w: 260, h: 120, dx: 85, dy: 85 };
const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const fs = pulse(f, s(1, 0.44), 26);
  const ff = pulse(f, s(1, 0.62), 26);
  const ft = pulse(f, s(1, 0.8), 26);
  return (
    <>
      <Stage>
        <BoxFig {...SX} l4="4" lb="b" lc="c" size={52} flash={{ side: fs, front: ff, top: ft }} />
      </Stage>
      <Tx x={820} y={190} tex="\text{volume} = 4 \times b \times c = 4bc" t={s(0, 0.3)} size={64} />
      <Tx x={820} y={310} tex="\text{surface area} = 2(4b + 4c + bc)" t={s(2, 0.3)} size={64} />
      <Tx x={150} y={540} tex="4b \times 2" t={s(1, 0.5)} size={56} color={VIO} />
      <Tx x={150} y={620} tex="4c \times 2" t={s(1, 0.65)} size={56} color={BLU} />
      <Tx x={150} y={700} tex="bc \times 2" t={s(1, 0.82)} size={56} />
      <Tx x={820} y={440} tex="4bc = 2(4b + 4c + bc)" t={s(3, 0.1)} size={64} />
      <Tag x={820} y={525} t={s(3, 0.35)} size={48} color={GRN}>÷ 2</Tag>
      <Tx x={820} y={570} tex="2bc = 4b + 4c + bc" t={s(3, 0.5)} size={64} />
      <Tag x={820} y={655} t={s(4, 0.1)} size={48} color={GRN}>− bc on both sides</Tag>
      <H t={s(4, 0.45)}>
        <div style={{ position: 'absolute', left: 800, top: 722, background: C.card, border: `6px solid ${OK}`, borderRadius: 24, padding: '10px 34px' }}>
          <Tex tex="bc = 4b + 4c" size={72} color={OK} />
        </div>
      </H>
    </>
  );
};

// ---------- Solution 1: the list ----------
const Pinned: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: 1230, top: 140, background: C.card, border: `6px solid ${OK}`, borderRadius: 24, padding: '10px 30px' }}>
      <Tex tex="bc = 4b + 4c" size={64} color={OK} />
    </div>
  </H>
);
const ROWY = [250, 350, 450, 550, 650];
const Sol1Try: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const hl = ease(f, s(7, 0.1), 14);
  const row = (k: number, b: number, eq1: string, eq2: string | null, res: string | null, bad: string | null, i: number) => {
    const t0 = s(i, 0.28);
    return (
      <>
        {!bad && hl > 0 && <div style={{ position: 'absolute', left: 20, top: ROWY[k] - 8, width: 1200, height: 94, borderRadius: 20, background: `rgba(33,196,93,${0.14 * hl})`, border: `4px solid rgba(33,196,93,${0.7 * hl})` }} />}
        <Tx x={110} y={ROWY[k]} tex={`b = ${b}`} t={t0 - 6} size={48} color={VIO} />
        <Tx x={290} y={ROWY[k]} tex={eq1} t={t0} size={48} />
        {eq2 && <Tx x={630} y={ROWY[k]} tex={`\\rightarrow\\; ${eq2}`} t={s(i, 0.5)} size={48} />}
        {res && <Tx x={eq2 ? 935 : 640} y={ROWY[k]} tex={`\\rightarrow\\; ${res}`} t={s(i, 0.72)} size={48} color={OK} />}
        {bad && <Tag x={eq2 ? 950 : 650} y={ROWY[k] + 8} t={s(i, 0.75)} size={44} color={RED}>{bad}</Tag>}
        {bad ? <Cross x={34} y={ROWY[k] + 12} t={s(i, 0.78)} size={50} /> : <Tick x={34} y={ROWY[k] + 12} t={s(i, 0.88)} size={50} />}
      </>
    );
  };
  return (
    <>
      <Pinned />
      {row(0, 4, '4c = 16 + 4c', null, null, 'never equal', 0)}
      {row(1, 5, '5c = 20 + 4c', null, 'c = 20', null, 1)}
      {row(2, 6, '6c = 24 + 4c', '2c = 24', 'c = 12', null, 2)}
      {row(3, 7, '7c = 28 + 4c', '3c = 28', null, 'not whole', 3)}
      {row(4, 8, '8c = 32 + 4c', '4c = 32', 'c = 8', null, 4)}
      <Tx x={1260} y={300} tex="b \le c \Rightarrow 4b + 4c \le 8c" t={s(5, 0.55)} out={s(7, 0.0)} size={52} />
      <Tx x={1260} y={430} tex="b \ge 9 \Rightarrow bc \ge 9c > 8c" t={s(6, 0.2)} out={s(7, 0.0)} size={52} />
      <Tag x={1260} y={530} t={s(6, 0.45)} out={s(7, 0.0)} size={48} color={RED}>too big</Tag>
      <H t={s(6, 0.6)}>
        <div style={{ position: 'absolute', left: 20, top: 752, width: 1200, height: 8, borderRadius: 4, background: RED }} />
        <div style={{ position: 'absolute', left: 110, top: 772, fontSize: 48, fontWeight: 900, color: RED }}>b stops at 8</div>
      </H>
      {[['4 \\times 5 \\times 20', 300], ['4 \\times 6 \\times 12', 410], ['4 \\times 8 \\times 8', 520]].map(([tex, y], i) => (
        <H key={i} t={s(7, 0.15 + 0.15 * i)}>
          <div style={{ position: 'absolute', left: 1260, top: y as number, background: C.card, borderRadius: 20, padding: '8px 28px', border: `5px solid ${OK}`, boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }}>
            <Tex tex={tex as string} size={54} />
          </div>
        </H>
      ))}
      <Confetti x={1700} y={690} start={s(7, 0.9)} seed={7} />
      <Answer x={1700} y={690} value="C" start={s(7, 0.9)} chime={CHIME} />
      <Tag x={1260} y={655} t={s(7, 0.8)} size={64} color={OK}>3 boxes</Tag>
    </>
  );
};

// ---------- Solution 1: check ----------
const CX = { x: 100, y: 470, w: 560, h: 120, dx: 60, dy: 60 };
const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const f1 = pulse(f, s(0, 0.49), 26); // 4 x 5 = 20 : the side face
  const f2 = pulse(f, s(0, 0.56), 26); // 4 x 20 = 80 : the front
  const f3 = pulse(f, s(0, 0.64), 26); // 5 x 20 = 100 : the top
  return (
    <>
      <Stage>
        <BoxFig {...CX} l4="4" lb="5" lc="20" flash={{ side: f1, front: f2, top: f3 }} />
        <G t={s(0, 0.32)}>
          <CubeIcon x={1620} y={246} s={34} />
        </G>
        <G t={s(0, 0.85)}>
          <rect x={962} y={706} width={64} height={64} fill="#fff" stroke="#7b8190" strokeWidth={4} />
          <path d="M962 738 H1026 M994 706 V770" stroke="#7b8190" strokeWidth={3} />
        </G>
      </Stage>
      <Tx x={960} y={210} tex="4 \times 5 \times 20 = 400" t={s(0, 0.23)} size={64} />
      <Tag x={1665} y={226} t={s(0, 0.32)} size={48}>400 cubes</Tag>
      <Tx x={960} y={330} tex="4 \times 5 = 20" t={s(0, 0.51)} size={58} color={VIO} />
      <Tx x={960} y={420} tex="4 \times 20 = 80" t={s(0, 0.57)} size={58} color={BLU} />
      <Tx x={960} y={510} tex="5 \times 20 = 100" t={s(0, 0.65)} size={58} />
      <Tx x={960} y={600} tex="2 \times (20 + 80 + 100) = 400" t={s(0, 0.75)} size={58} />
      <Tag x={1050} y={712} t={s(0, 0.85)} size={46}>400 squares</Tag>
      <H t={s(0, 0.92)}>
        <div style={{ position: 'absolute', left: 1360, top: 700, display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="400 = 400" size={64} color={OK} />
        </div>
      </H>
      <Tick x={1740} y={714} t={s(0, 0.93)} size={52} />
    </>
  );
};

// ---------- Figure R: the rectangle picture ----------
type RT = { outline: number; left: number; bottom: number; corner: number; rest: number; tags?: boolean };
/** Rectangle b wide, c tall; a strip `k` thick (4 or 6). (x, y) top-left, W x Hh in px, `u` px per unit of the strip. */
const FigR: React.FC<{ x: number; y: number; W: number; Hh: number; k: number; u: number; t: RT; sl: string; size?: number; sq?: number; hot?: number; labels?: boolean; cornerTag?: boolean }> = ({ x, y, W, Hh, k, u, t, sl, size = 56, sq = 0, hot = 0, labels = true, cornerTag = true }) => {
  const f = useCurrentFrame();
  const st = k * u;
  const o = ease(f, t.outline, 20);
  const pl = ease(f, t.left, 14);
  const pb = ease(f, t.bottom, 14);
  const pc = ease(f, t.corner, 14);
  const pr = ease(f, t.rest, 14);
  const lw = (W - st) * (1 - sq);
  const bx = x + st;
  const by = y + Hh - st;
  const per = 2 * (W + Hh);
  return (
    <>
      <Stage>
        <rect x={bx} y={y} width={lw} height={Hh - st} fill={AMB} opacity={0.35 * pr + 0.45 * hot} />
        <rect x={x} y={y} width={st} height={Hh} fill={GRN} opacity={0.35 * pl} />
        <rect x={x} y={by} width={W} height={st} fill={GRN} opacity={0.35 * pb} />
        <rect x={x} y={by} width={st} height={st} fill={PINK} opacity={0.6 * pc + 0.4 * hot} />
        <rect x={x} y={y} width={W} height={Hh} fill="none" stroke={INK} strokeWidth={6} strokeDasharray={per} strokeDashoffset={per * (1 - o)} strokeLinejoin="round" />
        {pl > 0 && <line x1={bx} y1={y} x2={bx} y2={y + Hh} stroke={GRN} strokeWidth={4} opacity={pl} />}
        {pb > 0 && <line x1={x} y1={by} x2={x + W} y2={by} stroke={GRN} strokeWidth={4} opacity={pb} />}
        {labels && (
          <g opacity={o}>
            <Lbl p={[x + W / 2, y + Hh + 40]} text="b" color={VIO} size={size} />
            <Lbl p={[x - 40, y + Hh / 2]} text="c" color={BLU} size={size} />
          </g>
        )}
        {pl > 0 && <Lbl p={[x + st / 2, y - 34]} text={sl} color={GRN} size={size} />}
        {pb > 0 && <Lbl p={[x + W + 36, by + st / 2]} text={sl} color={GRN} size={size} />}
      </Stage>
      {cornerTag && null}
    </>
  );
};

const RX = { x: 300, y: 190, W: 540, Hh: 520 };
const RT4 = (scene: Scene): RT => ({ outline: at(scene, 0, 0.3), left: at(scene, 1, 0.3), bottom: at(scene, 2, 0.3), corner: at(scene, 3, 0.4), rest: at(scene, 4, 0.5) });

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rt = RT4(scene);
  // L8: the leftover squashes to zero width and back
  const sq = 0;
  const lef = pulse(f, s(5, 0.69), 50);
  const cards: [string, number, number][] = [['1 \\times 16', 1, 16], ['2 \\times 8', 2, 8], ['4 \\times 4', 4, 4]];
  const U = 16;
  const cx = [980, 1310, 1640];
  const bs = [['5', '20'], ['6', '12'], ['8', '8']];
  const hd = s(7, 0.0);
  return (
    <>
      <FigR {...RX} k={4} u={30} t={rt} sl="4" sq={sq} hot={lef} />
      <Stage>
        <G t={s(0, 0.6)} out={s(4, 0.3)}>
          <rect x={RX.x + 250} y={RX.y + 150} width={0} height={0} />
        </G>
      </Stage>
      {/* area tags */}
      <Tx x={RX.x + 130} y={RX.y + 190} tex="\text{area} = bc" t={s(0, 0.65)} out={s(1, 0.3)} size={56} />
      <Tx x={RX.x + 14} y={RX.y + 330} tex="4c" t={s(1, 0.6)} size={56} color={GRN} />
      <Tx x={RX.x + 220} y={RX.y + RX.Hh - 98} tex="4b" t={s(2, 0.6)} size={56} color={GRN} />
      <H t={s(3, 0.55)} out={s(5, 0.0)}>
        <div style={{ position: 'absolute', left: 900, top: 650, background: C.card, border: `6px solid ${PINK}`, borderRadius: 24, padding: '10px 28px' }}>
          <Tex tex="4 \times 4 = 16" size={60} />
          <div style={{ fontSize: 44, fontWeight: 900, color: PINK }}>counted twice</div>
        </div>
      </H>
      <Tx x={RX.x + 220} y={RX.y + 280} tex="b - 4" t={s(4, 0.7)} out={s(7, 0)} size={56} color={VIO} />
      <Tx x={RX.x + 150} y={RX.y + 130} tex="c - 4" t={s(4, 0.7)} out={s(7, 0)} size={56} color={BLU} />
      {/* equation panel */}
      <H t={s(5, 0.06)} out={s(7, 0.0)}>
        <div style={{ position: 'absolute', left: 1000, top: 190, background: C.card, border: `6px solid ${OK}`, borderRadius: 24, padding: '10px 30px' }}>
          <Tex tex="bc = 4b + 4c" size={68} color={OK} />
        </div>
      </H>
      <Tag x={1000} y={316} t={s(5, 0.19)} out={s(7, 0.0)} size={46} color={INK}>whole rectangle = both strips</Tag>
      <Tag x={1000} y={368} t={s(5, 0.36)} out={s(7, 0.0)} size={46} color={PINK}>corner counted twice</Tag>
      <Tx x={1000} y={430} tex="\text{leftover} = 16" t={s(5, 0.69)} out={s(7, 0.0)} size={64} color={AMB} />
      <Tx x={1000} y={520} tex="(b - 4)(c - 4) = 16" t={s(6, 0.1)} out={s(7, 0.0)} size={68} color={OK} />
      <H t={s(6, 0.1)} out={s(7, 0.0)}>
        <div style={{ position: 'absolute', left: 970, top: 508, width: 770, height: 100, border: `6px solid ${OK}`, borderRadius: 24 }} />
      </H>
      {/* factor cards */}
      <H t={hd} out={s(9, 0.0)}>
        <div style={{ position: 'absolute', left: 960, top: 165, whiteSpace: 'nowrap' }}>
          <Tex tex="(b - 4)(c - 4) = 16" size={60} />
        </div>
      </H>
      <Stage>
        {cards.map(([, a, b], i) => (
          <G key={i} t={s(8, 0.35 + 0.17 * i)} out={s(9, 0.0)}>
            {rng(a).flatMap((c) => rng(b).map((r) => <rect key={`${c}-${r}`} x={cx[i] + c * U * 1.0 + 30} y={300 + r * U} width={U} height={U} fill={AMB} fillOpacity={0.4} stroke="#fff" strokeWidth={2.5} />))}
            <rect x={cx[i] + 30} y={300} width={a * U} height={b * U} fill="none" stroke={AMB} strokeWidth={5} />
          </G>
        ))}
      </Stage>
      {cards.map(([tex], i) => (
        <Tx key={i} x={cx[i] - 10} y={575} tex={tex} t={s(8, 0.4 + 0.17 * i)} out={s(9, 0.0)} size={56} />
      ))}
      <Tag x={960} y={246} t={s(7, 0.82)} out={s(9, 0.0)} size={44} color={C.muted}>smaller part = b − 4</Tag>
      {bs.map(([b, c], i) => (
        <H key={i} t={s(9, 0.18 + 0.2 * i)} out={s(9, 0.0)}>
          <div style={{ position: 'absolute', left: cx[i] - 10, top: 640 }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: GRN }}>+ 4 ↓</div>
          </div>
          <div style={{ position: 'absolute', left: cx[i] - 10, top: 696, whiteSpace: 'nowrap' }}>
            <Tex tex={`b = ${b}`} size={52} color={VIO} />
          </div>
          <div style={{ position: 'absolute', left: cx[i] - 10, top: 756, whiteSpace: 'nowrap' }}>
            <Tex tex={`c = ${c}`} size={52} color={BLU} />
          </div>
        </H>
      ))}
      <H t={s(8, 0.78)} out={s(9, 0.0)}>
        <div style={{ position: 'absolute', left: 1590, top: 165, background: OK, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 46, fontWeight: 900 }}>3 again ✓</div>
      </H>
      <Card x={940} y={260} w={920} size={50} t={s(9, 0.4)} border={GRN}>
        <div style={{ textAlign: 'center' }}>
          <div>a product equals a sum</div>
          <div style={{ margin: '8px 0' }}>
            <Tex tex="bc = 4b + 4c" size={64} />
          </div>
          <div style={{ color: OK }}>finds every box at once</div>
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Chip: React.FC<{ letter: string; val: string; t: number; out?: number; x?: number; y?: number; xt?: number }> = ({ letter, val, t, out, x = 90, y = 200, xt }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '16px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{letter}</span>
      {val}
    </div>
  </H>
);
const BoxCard: React.FC<{ x: number; y: number; tex: string; t: number; out?: number; grey?: boolean; hi?: boolean; note?: string }> = ({ x, y, tex, t, out, grey, hi, note }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: grey ? '#eceef3' : C.card, border: `5px solid ${hi ? OK : grey ? '#cfd3de' : '#d6dbe8'}`, borderRadius: 20, padding: '8px 26px', opacity: grey ? 0.75 : 1, boxShadow: '0 6px 20px rgba(30,40,80,0.06)' }}>
      <Tex tex={tex} size={56} color={grey ? C.muted : INK} />
    </div>
    {note && <div style={{ position: 'absolute', left: x, top: y + 98, fontSize: 44, fontWeight: 900, color: RED }}>{note}</div>}
  </H>
);
const MiniGrid: React.FC<{ x: number; y: number; a: number; b: number; u?: number; grey?: boolean }> = ({ x, y, a, b, u = 40, grey }) => (
  <g>
    {rng(a).flatMap((c) => rng(b).map((r) => <rect key={`${c}-${r}`} x={x + c * u} y={y + r * u} width={u} height={u} fill={grey ? '#c7cbd6' : AMB} fillOpacity={0.45} stroke="#fff" strokeWidth={3} />))}
    <rect x={x} y={y} width={a * u} height={b * u} fill="none" stroke={grey ? '#a5abbb' : AMB} strokeWidth={5} />
  </g>
);

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => s(i, 0.97);
  return (
    <>
      <Cross x={230} y={170} t={s(0, 0.88)} size={56} out={e(0)} />
      <Cross x={230} y={170} t={s(1, 0.88)} size={56} out={e(1)} />
      <Cross x={230} y={170} t={s(3, 0.9)} size={56} out={e(3)} />
      <Cross x={230} y={170} t={s(5, 0.92)} size={56} out={e(5)} />
      {/* L1: choice A */}
      <Chip letter="A" val="1" t={s(0, 0.02)} out={e(0)} />
      <Tx x={560} y={200} tex="b = c" t={s(0, 0.35)} out={e(0)} size={64} />
      <Tx x={560} y={310} tex="c \times c = 4c + 4c" t={s(0, 0.62)} out={e(0)} size={64} />
      <Tx x={560} y={420} tex="c = 8" t={s(0, 0.86)} out={e(0)} size={64} color={OK} />
      <BoxCard x={560} y={560} tex="4 \times 5 \times 20" t={s(0, 0.8)} out={e(0)} grey note="missed" />
      <BoxCard x={940} y={560} tex="4 \times 6 \times 12" t={s(0, 0.8)} out={e(0)} grey note="missed" />
      <BoxCard x={1320} y={560} tex="4 \times 8 \times 8" t={s(0, 0.8)} out={e(0)} hi />
      {/* L2: choice B */}
      <Chip letter="B" val="2" t={s(1, 0.02)} out={e(1)} />
      <Stage>
        <G t={s(1, 0.2)} out={e(1)}>
          <MiniGrid x={640} y={240} a={1} b={8} u={30} grey />
          <MiniGrid x={900} y={240} a={2} b={4} u={30} grey />
          <MiniGrid x={1160} y={240} a={4} b={4} u={30} />
        </G>
      </Stage>
      <Tx x={1100} y={420} tex="4 \times 4" t={s(1, 0.45)} out={e(1)} size={64} color={AMB} />
      <Tag x={820} y={560} t={s(1, 0.7)} out={e(1)} size={52} color={RED}>missed: both parts match</Tag>
      {/* L3 + L4: choice D */}
      <Chip letter="D" val="4" t={s(2, 0.02)} out={e(3)} />
      <Tx x={560} y={200} tex="b - 4 =" t={s(2, 0.3)} out={e(3)} size={64} />
      {[1, 2, 4, 8].map((v, i) => (
        <H key={v} t={s(2, 0.6 + 0.1 * i)} out={e(3)}>
          <div style={{ position: 'absolute', left: 840 + i * 150, top: 192, minWidth: 100, textAlign: 'center', background: v === 8 && s(3, 0) < 99999 ? C.card : C.card, border: `5px solid ${AMB}`, borderRadius: 20, padding: '4px 24px', fontSize: 62, fontWeight: 900 }}>{v}</div>
        </H>
      ))}
      <Tx x={560} y={330} tex="8 \times 2 = 16" t={s(3, 0.3)} out={e(3)} size={64} />
      <Tx x={560} y={440} tex="b = 12,\; c = 6" t={s(3, 0.6)} out={e(3)} size={64} color={OK} />
      <BoxCard x={560} y={580} tex="4 \times 6 \times 12" t={s(3, 0.8)} out={e(3)} hi note="the same box again" />
      {/* L5 + L6: choice E */}
      <Chip letter="E" val="5" t={s(4, 0.02)} out={e(5)} />
      <Tag x={560} y={200} t={s(4, 0.35)} out={e(5)} size={64} color={INK}>both orders</Tag>
      {['(1, 16)', '(16, 1)', '(2, 8)', '(8, 2)', '(4, 4)'].map((p, i) => (
        <Tx key={p} x={470 + i * 300} y={330} tex={p} t={s(5, 0.06 + 0.15 * i)} out={e(5)} size={60} color={i === 1 || i === 3 ? RED : INK} />
      ))}
      <Tag x={470} y={450} t={s(5, 0.75)} out={e(5)} size={46} color={RED}>same box as (1, 16)</Tag>
      <Tag x={1070} y={450} t={s(5, 0.8)} out={e(5)} size={46} color={RED}>same box as (2, 8)</Tag>
    </>
  );
};

// ---------- variant ----------
const VX = { x: 1260, y: 470, w: 400, h: 150, dx: 120, dy: 120 };
const VCard: React.FC = () => (
  <div style={{ position: 'absolute', left: 90, top: 200, width: 1000, background: C.card, borderRadius: 28, padding: '28px 36px', fontSize: 58, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
    Same question, but now the shortest edge is <span style={{ color: GRN, fontWeight: 900 }}>3</span>. How many boxes are there?
  </div>
);
const Variant: SceneComponent = () => (
  <>
    <VCard />
    <Stage>
      <BoxFig {...VX} l4="3" lb="b" lc="c" />
    </Stage>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Stage>
      <BoxFig x={300} y={630} w={400} h={120} dx={100} dy={100} l4="3" lb="b" lc="c" />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const VAX = { x: 150, y: 420, w: 260, h: 120, dx: 85, dy: 85 };
const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out3 = s(3, 0.0);
  const chips = ['1 \\times 36', '2 \\times 18', '3 \\times 12', '4 \\times 9', '6 \\times 6'];
  const rt: RT = { outline: s(3, 0.0), left: s(3, 0.05), bottom: s(3, 0.05), corner: s(3, 0.4), rest: s(3, 0.5) };
  return (
    <>
      <Stage>
        <G t={0} out={out3}>
          <BoxFig {...VAX} l4="3" lb="b" lc="c" size={52} />
        </G>
      </Stage>
      <Tx x={720} y={180} tex="\text{volume} = 3bc" t={s(0, 0.2)} out={out3} size={62} />
      <Tx x={720} y={270} tex="\text{surface area} = 2(3b + 3c + bc)" t={s(0, 0.5)} out={out3} size={62} />
      <Tx x={720} y={380} tex="3bc = 6b + 6c + 2bc" t={s(1, 0.3)} out={out3} size={62} />
      <H t={s(1, 0.7)} out={out3}>
        <div style={{ position: 'absolute', left: 700, top: 470, background: C.card, border: `6px solid ${OK}`, borderRadius: 24, padding: '10px 30px' }}>
          <Tex tex="bc = 6b + 6c" size={68} color={OK} />
        </div>
      </H>
      <Tx x={720} y={610} tex="b \le 6 \Rightarrow bc \le 6c < 6b + 6c" t={s(2, 0.2)} out={out3} size={58} color={RED} />
      <Tx x={720} y={700} tex="b \ge 7" t={s(2, 0.78)} out={out3} size={58} color={OK} />
      {/* Figure R small */}
      <FigR x={160} y={200} W={340} Hh={380} k={6} u={15} t={rt} sl="6" size={52} />
      <H t={s(3, 0.4)}>
        <div style={{ position: 'absolute', left: 120, top: 665, background: C.card, border: `6px solid ${PINK}`, borderRadius: 20, padding: '4px 20px' }}>
          <Tex tex="6 \times 6 = 36" size={52} />
        </div>
      </H>
      <Tx x={720} y={200} tex="(b - 6)(c - 6) = 36" t={s(3, 0.65)} size={68} color={OK} />
      {chips.map((c, i) => (
        <H key={i} t={s(4, 0.1 + 0.15 * i)}>
          <div style={{ position: 'absolute', left: 660 + i * 235, top: 340, background: C.card, border: `5px solid ${AMB}`, borderRadius: 20, padding: '8px 18px' }}>
            <Tex tex={c} size={52} />
          </div>
        </H>
      ))}
      <Tag x={660} y={430} t={s(5, 0.05)} size={46} color={GRN}>+ 6 ↓</Tag>
      <Tag x={1600} y={430} t={s(5, 0.05)} size={46} color={GRN}>+ 6 ↓</Tag>
      <Tx x={660} y={490} tex="3 \times 7 \times 42" t={s(5, 0.62)} size={54} />
      <Tx x={1140} y={490} tex="\ldots" t={s(5, 0.62)} size={54} color={C.muted} />
      <Tx x={1560} y={490} tex="3 \times 12 \times 12" t={s(5, 0.84)} size={54} />
      <Confetti x={1130} y={680} start={s(5, 0.9)} seed={11} />
      <Answer x={1130} y={680} value="5" start={s(5, 0.9)} chime={CHIME} />
      <Tag x={1275} y={650} t={s(5, 0.9)} size={64} color={OK}>boxes</Tag>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const rt: RT = { outline: 0, left: 4, bottom: 4, corner: 4, rest: 4 };
  const U = 18;
  const cards: [number, number, number][] = [[1, 16, 760], [2, 8, 1020], [4, 4, 1280]];
  return (
    <>
      <G t={0} out={s(1, 0.0)}>
        <FigR x={160} y={200} W={340} Hh={380} k={4} u={30} t={rt} sl="4" size={52} labels />
      </G>
      <Tx x={720} y={260} tex="bc = 4b + 4c" t={s(0, 0.4)} out={s(1, 0.0)} size={68} />
      <Tx x={720} y={420} tex="(b - 4)(c - 4) = 16" t={s(0, 0.7)} out={s(1, 0.0)} size={72} color={OK} />
      <Stage>
        {cards.map(([a, b, x], i) => (
          <G key={i} t={s(1, 0.15 + 0.15 * i)}>
            {rng(a).flatMap((c) => rng(b).map((r) => <rect key={`${c}-${r}`} x={x + 40 + c * U} y={280 + r * U} width={U} height={U} fill={AMB} fillOpacity={0.4} stroke="#fff" strokeWidth={2.5} />))}
            <rect x={x + 40} y={280} width={a * U} height={b * U} fill="none" stroke={AMB} strokeWidth={5} />
          </G>
        ))}
      </Stage>
      {cards.map(([a, b, x], i) => (
        <Tx key={i} x={x} y={590} tex={`${a} \\times ${b}`} t={s(1, 0.2 + 0.15 * i)} size={58} />
      ))}
      <Tag x={700} y={690} t={s(1, 0.65)} size={52} color={GRN}>smaller part first → each box once</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Go wrap some boxes!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-setup': Sol1Setup,
  'sol1-try': Sol1Try,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the box with edges 4 / ? / ?, a few sugar cubes on top and paper squares on the front. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Volume', <span key="a"><span style={{ color: OK }}>=</span> Surface</span>, 'Area?']}>
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      <BoxFig x={60} y={330} w={380} h={170} dx={140} dy={140} l4="4" lb="?" lc="?" size={72} paper={0.9} cells={[8, 4, 4]} />
      <CubeIcon x={190} y={196} s={46} />
      <CubeIcon x={300} y={176} s={46} />
      <CubeIcon x={410} y={196} s={46} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void Chime;
