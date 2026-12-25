import { staticFile, useCurrentFrame } from 'remotion';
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
import WORDS from './words.json';

export const SLUG = '2026-12-24-square-base-box-volume';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet; // bottom edge b
const BLU = C.blue; // height h
const AMB = C.amber; // leftover
const PINK = '#ec4899'; // corner
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};

// ---------- helpers ----------
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out >= INF ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
/** Full-frame HTML layer that fades in at t (and out at `out`). */
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out = INF, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out >= INF ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
/** KaTeX at (x, y); with `center`, x is the middle. */
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; t?: number; out?: number; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </H>
);
const Tag: React.FC<{ x: number; y: number; t?: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Panel: React.FC<{ x: number; y: number; t?: number; out?: number; border?: string; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, border = OK, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${border}`, borderRadius: 24, padding: '10px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center', transform: center ? 'translateX(-50%)' : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number }> = ({ p, text, color = INK, size = 56 }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} fontStyle={/^[bh]$/.test(text) ? 'italic' : 'normal'} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
    {text}
  </text>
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
const Tick: React.FC<{ x: number; y: number; t: number; size?: number }> = ({ x, y, t, size = 54 }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the oblique box ----------
const poly = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const Lattice: React.FC<{ o: Pt; u: Pt; v: Pt; n: number; m: number }> = ({ o, u, v, n, m }) => (
  <g stroke="#8fa0c8" strokeWidth={2.5} opacity={0.8}>
    {rng(n + 1).map((i) => (
      <line key={`a${i}`} x1={o[0] + (u[0] * i) / n} y1={o[1] + (u[1] * i) / n} x2={o[0] + (u[0] * i) / n + v[0]} y2={o[1] + (u[1] * i) / n + v[1]} />
    ))}
    {rng(m + 1).map((j) => (
      <line key={`b${j}`} x1={o[0] + (v[0] * j) / m} y1={o[1] + (v[1] * j) / m} x2={o[0] + (v[0] * j) / m + u[0]} y2={o[1] + (v[1] * j) / m + u[1]} />
    ))}
  </g>
);
/** (x, y) = front face top-left; front w (b) by h; depth edge (b) drawn up-right by (dx, dy). `open` = no lid. */
const BoxFig: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  dx: number;
  dy: number;
  lb?: string;
  lh?: string;
  size?: number;
  paper?: number; // paper grid on the faces (4 by 4 bottom, 3 high: no box that fits)
  paperFront?: boolean;
  open?: boolean;
  top?: number; // flash of the top face
  front?: number; // flash of the two visible sides
}> = ({ x, y, w, h, dx, dy, lb, lh, size = 56, paper = 0, paperFront, open, top = 0, front = 0 }) => {
  const FR: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const TP: Pt[] = [[x, y], [x + w, y], [x + w + dx, y - dy], [x + dx, y - dy]];
  const SD: Pt[] = [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]];
  const ed = '#5b6275';
  return (
    <g>
      <polygon points={poly(TP)} fill={open ? '#c9d0e8' : '#eef0fb'} stroke={ed} strokeWidth={5} strokeLinejoin="round" />
      {open && <polygon points={poly([[x, y], [x + dx, y - dy], [x + dx, y]])} fill="#a9b2d2" stroke={ed} strokeWidth={4} strokeLinejoin="round" />}
      <polygon points={poly(SD)} fill="#dde2f4" stroke={ed} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={poly(FR)} fill="#fbfcff" stroke={ed} strokeWidth={5} strokeLinejoin="round" />
      {paper > 0 && (
        <g opacity={paper}>
          <Lattice o={[x, y]} u={[w, 0]} v={[0, h]} n={4} m={3} />
          {!paperFront && <Lattice o={[x, y]} u={[w, 0]} v={[dx, -dy]} n={4} m={4} />}
          {!paperFront && <Lattice o={[x + w, y]} u={[dx, -dy]} v={[0, h]} n={4} m={3} />}
        </g>
      )}
      {top ? <polygon points={poly(TP)} fill={AMB} opacity={0.6 * top} /> : null}
      {front ? (
        <g opacity={0.5 * front}>
          <polygon points={poly(FR)} fill={GRN} />
          <polygon points={poly(SD)} fill={GRN} />
        </g>
      ) : null}
      <line x1={x} y1={y} x2={x} y2={y + h} stroke={BLU} strokeWidth={9} strokeLinecap="round" />
      <line x1={x + w} y1={y + h} x2={x + w + dx} y2={y + h - dy} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      {lh && <Lbl p={[x - 40, y + h / 2]} text={lh} color={BLU} size={size} />}
      {lb && <Lbl p={[x + w + dx / 2 + 40, y + h - dy / 2 + 22]} text={lb} color={VIO} size={size} />}
      {lb && <Lbl p={[x + w / 2, y + h + 46]} text={lb} color={VIO} size={size} />}
    </g>
  );
};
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
const QCard: React.FC<{ marks?: number[]; pulses?: number[] }> = ({ marks, pulses }) => {
  const f = useCurrentFrame();
  const m = marks ?? [INF, INF, INF, INF];
  return (
    <div style={{ position: 'absolute', left: 70, top: 140, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 32px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
        A box has a <Mark on={m[0]}>square bottom</Mark> and <Mark on={m[1]}>whole-number</Mark> edge lengths. The number of cubic units in its <Mark on={m[2]}>volume</Mark> equals the number of square units in its <Mark on={m[3]}>surface area</Mark>. What is the largest possible volume?
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 18 }}>
        {[216, 250, 256, 432, 576].map((c, i) => {
          const p = pulses ? pulse(f, pulses[i], 20) : 0;
          return (
            <div key={c} style={{ whiteSpace: 'nowrap', background: p > 0.05 ? `rgba(12,194,129,${0.12 + 0.3 * p})` : '#f1f3f9', border: `4px solid ${p > 0.05 ? GRN : 'transparent'}`, borderRadius: 16, padding: '4px 18px', fontSize: 48, fontWeight: 800, transform: `scale(${1 + 0.08 * p})` }}>
              <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Figure X beside the card: h drawn 0.75 b (off-scale on purpose)
const FX = { x: 1270, y: 420, w: 360, h: 270, dx: 130, dy: 130 };

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inside = wf(scene, 0, 'inside');
  const outside = wf(scene, 0, 'outside');
  return (
    <>
      <QCard />
      <Stage>
        <BoxFig {...FX} lb="?" lh="?" paper={ease(f, outside, 18)} />
        <G t={inside}>
          {[0, 1, 2].map((i) => (
            <CubeIcon key={i} x={FX.x + 90 + 90 * i} y={FX.y + 135} s={38} />
          ))}
        </G>
      </Stage>
      <Tag x={1290} y={770} t={inside} size={48} center>cubes inside</Tag>
      <Tag x={1475} y={770} t={outside} size={56} color={OK} center>=</Tag>
      <Tag x={1680} y={770} t={outside + 6} size={48} center>paper outside</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = wf(scene, 3, 'choices') - 24;
  return (
    <>
      <QCard marks={[wf(scene, 1, 'square'), wf(scene, 1, 'whole'), wf(scene, 2, 'volume'), wf(scene, 2, 'surface')]} pulses={[0, 6, 12, 18, 24].map((d) => c + d)} />
      <Stage>
        <BoxFig {...FX} lb="?" lh="?" />
      </Stage>
      <Tag x={1300} y={770} t={wf(scene, 2, 'volume')} size={52} center>volume</Tag>
      <Tag x={1450} y={770} t={wf(scene, 2, 'equals')} size={56} color={OK} center>=</Tag>
      <Tag x={1660} y={770} t={wf(scene, 2, 'surface')} size={52} center>surface area</Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = f >= wf(scene, 0, 'b');
  const h = f >= wf(scene, 0, 'h');
  return (
    <>
      <QCard />
      <Stage>
        <BoxFig {...FX} lb={b ? 'b' : '?'} lh={h ? 'h' : '?'} />
      </Stage>
      <Tag x={1500} y={775} t={wf(scene, 0, 'both')} size={48} color={VIO} center>b, h: whole numbers</Tag>
      <Panel x={600} y={720} t={wf(scene, 1, 'find')} center>
        every box that fits <span style={{ color: OK, opacity: ease(f, wf(scene, 1, 'pick'), 10) }}>→ biggest volume</span>
      </Panel>
    </>
  );
};

const SmallBox = { x: 1422, y: 684, w: 112, h: 84, dx: 42, dy: 42 };
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Stage>
      <BoxFig {...SmallBox} lb="b" lh="h" size={50} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1500} y={385} tick={TICK} />
  </>
);

// ---------- Solution 1: setup ----------
const SX = { x: 150, y: 370, w: 270, h: 200, dx: 100, dy: 100 };
const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTop = wf(scene, 1, 'top');
  const tSides = wf(scene, 1, 'four');
  const sq = f >= tSides ? 0 : ease(f, tTop, 10);
  const side = ease(f, tSides, 10) * (1 - ease(f, scene.lines[2].from, 10));
  return (
    <>
      <Stage>
        <BoxFig {...SX} lb="b" lh="h" size={52} top={sq} front={side} />
      </Stage>
      <Tx x={680} y={170} tex={T`\text{volume} = b \times b \times h`} t={wf(scene, 0, 'b')} />
      <Tx x={680} y={290} tex={T`\text{top, bottom:}\;\; b \times b`} t={tTop} />
      <Tx x={680} y={380} tex={T`\text{four sides:}\;\; b \times h`} t={tSides} />
      <Tx x={680} y={490} tex={T`\text{area} = 2\,b\cdot b + 4\,b\cdot h`} t={wf(scene, 2, 'two')} />
      <Tx x={680} y={610} tex={T`b\cdot b\cdot h = 2\,b\cdot b + 4\,b\cdot h`} t={wf(scene, 3, 'equal')} />
      <Tag x={1470} y={612} t={wf(scene, 3, 'divide')} size={56} color={GRN}>÷ b</Tag>
      <Panel x={680} y={715} t={wf(scene, 4, 'b')}>
        <Tex tex="bh = 2b + 4h" size={72} color={OK} />
      </Panel>
    </>
  );
};

// ---------- Solution 1: the list ----------
const Pinned: React.FC = () => (
  <Panel x={1390} y={140}>
    <Tex tex="bh = 2b + 4h" size={60} color={OK} />
  </Panel>
);
type RowP = { col: 0 | 1; k: number; b: number; steps: [string, number][]; res?: [string, number]; ok: boolean; mark: number; glow: number };
const Row: React.FC<RowP> = ({ col, k, b, steps, res, ok, mark, glow }) => {
  const f = useCurrentFrame();
  const x = col === 0 ? 46 : 1010;
  const y = 282 + 104 * k;
  const hl = ok ? ease(f, glow, 14) : 0;
  return (
    <>
      {hl > 0 && <div style={{ position: 'absolute', left: x - 6, top: y - 12, width: col === 0 ? 930 : 870, height: 98, boxSizing: 'border-box', borderRadius: 20, background: `rgba(33,196,93,${0.14 * hl})`, border: `4px solid rgba(33,196,93,${0.7 * hl})` }} />}
      <Tx x={x + (col === 0 ? 68 : 78)} y={y + 4} tex={`b = ${b}`} size={56} color={VIO} t={steps[0][1]} />
      {steps.map(([tex, t], i) => (
        <Tx key={tex} x={x + (col === 0 ? 258 : 295)} y={y + 4} tex={tex} size={56} t={t} out={steps[i + 1] ? steps[i + 1][1] - 8 : undefined} />
      ))}
      {res && <Tx x={x + (col === 0 ? (ok ? 676 : 650) : 580)} y={y + 4} tex={res[0]} size={56} color={ok ? OK : RED} t={res[1]} />}
      {ok ? <Tick x={x + 4} y={y + 8} t={mark} /> : <Cross x={x + 4} y={y + 8} t={mark} />}
    </>
  );
};
const Sol1Try: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = wf(scene, 8, 'so');
  const past = wf(scene, 8, 'passes');
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <Pinned />
      <Panel x={40} y={140} t={W(0, 'since')} border={VIO}>
        <Tex tex={T`bh > 4h`} size={56} />
        <span style={{ opacity: ease(f, W(0, 'least'), 10) }}><Tex tex={T`\;\Rightarrow b \ge 5`} size={56} /></span>
      </Panel>
      <Panel x={700} y={140} t={W(1, 'b h')} border={BLU}>
        <Tex tex={T`bh > 2b`} size={56} />
        <span style={{ opacity: ease(f, W(1, 'least'), 10) }}><Tex tex={T`\;\Rightarrow h \ge 3`} size={56} /></span>
      </Panel>
      <Row col={0} k={0} b={5} steps={[['5h = 10 + 4h', W(2, 'five', 1)]]} res={[T`h = 10`, W(2, 'so')]} ok mark={W(2, 'ten', 1) + 6} glow={W(2, 'ten', 1) + 6} />
      <Row col={0} k={1} b={6} steps={[['6h = 12 + 4h', W(3, 'six', 1)], ['2h = 12', W(3, 'two')]]} res={['h = 6', W(3, 'so')]} ok mark={W(3, 'six', 2) + 6} glow={W(3, 'six', 2) + 6} />
      <Row col={0} k={2} b={7} steps={[['7h = 14 + 4h', W(4, 'seven', 1)], ['3h = 14', W(4, 'three')]]} res={[T`\text{not whole}`, W(4, 'no')]} ok={false} mark={W(4, 'no')} glow={INF} />
      <Row col={0} k={3} b={8} steps={[['8h = 16 + 4h', W(5, 'eight', 1)], ['4h = 16', W(5, 'four h is')]]} res={['h = 4', W(5, 'so')]} ok mark={W(5, 'four', 2) + 6} glow={W(5, 'four', 2) + 6} />
      <Row col={1} k={0} b={9} steps={[['5h = 18', W(6, 'five')]]} res={[T`\text{not whole}`, W(6, 'eighteen')]} ok={false} mark={W(6, 'eighteen')} glow={INF} />
      <Row col={1} k={1} b={10} steps={[['6h = 20', W(6, 'six')]]} res={[T`\text{not whole}`, W(6, 'twenty')]} ok={false} mark={W(6, 'twenty')} glow={INF} />
      <Row col={1} k={2} b={11} steps={[['7h = 22', W(6, 'seven')]]} res={[T`\text{not whole}`, W(6, 'twenty', 1)]} ok={false} mark={W(6, 'twenty', 1)} glow={INF} />
      <Row col={1} k={3} b={12} steps={[['8h = 24', W(7, 'eight')]]} res={['h = 3', W(7, 'so')]} ok mark={W(7, 'three') + 6} glow={W(7, 'three') + 6} />
      <H t={past}>
        <div style={{ position: 'absolute', left: 1010, top: 692, width: 870, height: 8, borderRadius: 4, background: RED }} />
      </H>
      <Tx x={720} y={738} tex={T`b > 12,\, h = 3{:}`} size={56} t={past} />
      <Tx x={1160} y={738} tex={T`3b > 2b + 12`} size={56} color={RED} t={W(8, 'makes')} />
      <Tag x={1600} y={738} size={56} color={RED} t={W(8, 'too')}>too big!</Tag>
      <Panel x={360} y={730} t={done} center>
        <span style={{ color: OK }}>4 boxes fit</span>
      </Panel>
    </>
  );
};

// ---------- the four boxes, one scale ----------
const BOXES: { b: number; h: number; v: number }[] = [
  { b: 5, h: 10, v: 250 },
  { b: 6, h: 6, v: 216 },
  { b: 8, h: 4, v: 256 },
  { b: 12, h: 3, v: 432 },
];
const layout = (u: number, gap: number, x0: number) => {
  let x = x0;
  return BOXES.map((bx) => {
    const w = bx.b * u;
    const d = w * 0.35;
    const o = { x, w, h: bx.h * u, dx: d, dy: d, cx: x + (w + d) / 2 };
    x += w + d + gap;
    return o;
  });
};
const dimTex = (i: number) => T`${BOXES[i].b} \times ${BOXES[i].b} \times ${BOXES[i].h}`;
const BL = 640; // common floor of the box cards
const L1S = layout(34, 120, 82);
const Sol1Volumes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const show = [W(0, 'five'), W(0, 'six'), W(1, 'eight'), W(1, 'twelve')];
  const vol = [W(0, 'two'), W(0, 'two', 1), W(1, 'two'), W(2, 'four')];
  const d = W(2, 'd');
  const chk = W(3, 'squares');
  const sides = W(3, 'plus');
  return (
    <>
      <Stage>
        {L1S.map((o, i) => (
          <G key={i} t={show[i]}>
            <BoxFig x={o.x} y={BL - o.h} w={o.w} h={o.h} dx={o.dx} dy={o.dy} top={i === 3 && f >= chk ? ease(f, chk, 10) : 0} front={i === 3 ? ease(f, sides, 10) : 0} />
          </G>
        ))}
      </Stage>
      {L1S.map((o, i) => (
        <Tx key={i} x={o.cx} y={662} tex={dimTex(i)} size={56} t={show[i]} center />
      ))}
      {[0, 1, 2].map((i) => (
        <Tx key={i} x={L1S[i].cx} y={750} tex={`= ${BOXES[i].v}`} size={60} t={vol[i]} center />
      ))}
      <Tx x={L1S[3].cx} y={750} tex="= \,?" size={60} t={show[3]} out={vol[3] - 8} center />
      <Tx x={L1S[3].cx} y={742} tex="= 432" size={72} color={OK} t={vol[3]} center />
      <Confetti x={1600} y={260} start={d} seed={7} />
      <Answer x={1600} y={260} value="D" start={d} chime={CHIME} />
      <Tx x={70} y={150} tex={T`2 \times 144`} size={60} t={W(3, 'two')} />
      <Tx x={302} y={150} tex={T`{}+ 4 \times 36`} size={60} t={sides} />
      <Tx x={610} y={150} tex={T`= 288 + 144 = 432`} size={60} color={OK} t={W(3, 'thirty')} />
      <Tick x={1215} y={156} t={W(3, 'thirty') + 8} />
    </>
  );
};

// ---------- Figure R: the rectangle picture ----------
type RT = { outline: number; left: number; bottom: number; corner: number; rest: number };
/** Rectangle b wide, h tall (not to scale): left strip `sw` px wide, bottom strip `sh` px tall. */
const FigR: React.FC<{ x: number; y: number; W: number; Hh: number; sw: number; sh: number; t: RT; lw: string; lh: string; hot?: number }> = ({ x, y, W, Hh, sw, sh, t, lw, lh, hot = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t.outline, 20);
  const pl = ease(f, t.left, 14);
  const pb = ease(f, t.bottom, 14);
  const pc = ease(f, t.corner, 14);
  const pr = ease(f, t.rest, 14);
  const bx = x + sw;
  const by = y + Hh - sh;
  const per = 2 * (W + Hh);
  if (o <= 0) return null;
  return (
    <Stage>
      <rect x={bx} y={y} width={W - sw} height={Hh - sh} fill={AMB} opacity={0.35 * pr + 0.45 * hot} />
      <rect x={x} y={y} width={sw} height={Hh} fill={GRN} opacity={0.35 * pl} />
      <rect x={x} y={by} width={W} height={sh} fill={GRN} opacity={0.35 * pb} />
      <rect x={x} y={by} width={sw} height={sh} fill={PINK} opacity={0.8 * pc + 0.2 * hot} />
      <rect x={x} y={y} width={W} height={Hh} fill="none" stroke={INK} strokeWidth={6} strokeDasharray={per} strokeDashoffset={per * (1 - o)} strokeLinejoin="round" />
      {pl > 0 && <line x1={bx} y1={y} x2={bx} y2={y + Hh} stroke={GRN} strokeWidth={4} opacity={pl} />}
      {pb > 0 && <line x1={x} y1={by} x2={x + W} y2={by} stroke={GRN} strokeWidth={4} opacity={pb} />}
      <g opacity={o}>
        <Lbl p={[x + W / 2, y + Hh + 40]} text="b" color={VIO} />
        <Lbl p={[x - 40, y + Hh / 2]} text="h" color={BLU} />
      </g>
      {pl > 0 && <Lbl p={[x + sw / 2, y - 34]} text={lw} color={GRN} />}
      {pb > 0 && <Lbl p={[x + W + 36, by + sh / 2]} text={lh} color={GRN} />}
    </Stage>
  );
};

const RX = { x: 170, y: 230, W: 600, Hh: 450, sw: 200, sh: 100 };
const PAIRS: [number, number][] = [[1, 8], [2, 4], [4, 2], [8, 1]];
const PX = [975, 1220, 1450, 1700];
const U = 26;
const PairCards: React.FC<{ y: number; t: (i: number) => number; out?: number }> = ({ y, t, out }) => (
  <Stage>
    {PAIRS.map(([a, b], i) => (
      <G key={i} t={t(i)} out={out}>
        {rng(a).flatMap((c) => rng(b).map((r) => <rect key={`${c}-${r}`} x={PX[i] - (a * U) / 2 + c * U} y={y + r * U} width={U} height={U} fill={AMB} fillOpacity={0.4} stroke="#fff" strokeWidth={2.5} />))}
        <rect x={PX[i] - (a * U) / 2} y={y} width={a * U} height={b * U} fill="none" stroke={AMB} strokeWidth={5} />
      </G>
    ))}
  </Stage>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => scene.lines[i].from;
  const rt: RT = { outline: W(0, 'rectangle'), left: W(1, 'strip'), bottom: W(2, 'strip'), corner: W(3, 'corner'), rest: W(4, 'left') };
  const pairT = [W(6, 'one times eight'), W(6, 'two times four'), W(6, 'four times two'), W(6, 'eight times one')];
  const res = [W(7, 'five'), W(7, 'six'), W(7, 'eight'), W(7, 'twelve')];
  const card = W(8, 'try');
  return (
    <>
      <FigR {...RX} t={rt} lw="4" lh="2" hot={pulse(f, W(5, 'leftover'), 50)} />
      <Tx x={RX.x + 300} y={RX.y + 190} tex={T`\text{area} = bh`} t={W(0, 'area')} out={L(1)} center />
      <Tx x={RX.x + 100} y={RX.y + 140} tex="4h" color={GRN} t={W(1, 'four', 1)} center />
      <Tx x={RX.x + 400} y={RX.y + RX.Hh - 84} tex="2b" color={GRN} t={W(2, 'two', 1)} center />
      <Tx x={RX.x + 100} y={RX.y + RX.Hh - 84} tex="8" color={INK} t={W(3, 'eight')} center />
      <Tx x={RX.x + 400} y={RX.y + 200} tex={T`b - 4\text{ wide}`} color={VIO} t={W(4, 'b')} center />
      <Tx x={RX.x + 400} y={RX.y + 60} tex={T`h - 2\text{ tall}`} color={BLU} t={W(4, 'h')} center />

      <Panel x={960} y={420} t={W(3, 'corner')} out={L(5) - 8} border={PINK}>
        <Tex tex={T`4 \times 2 = 8`} size={64} />
        <div style={{ color: PINK }}>counted twice</div>
      </Panel>

      <Panel x={960} y={180} t={W(5, 'whole')} out={L(6) - 8}>
        <Tex tex="bh = 4h + 2b" size={68} color={OK} />
      </Panel>
      <Tag x={960} y={320} t={W(5, 'both')} out={L(6) - 8}>whole rectangle = both strips</Tag>
      <Tag x={960} y={400} t={W(5, 'so')} out={L(6) - 8} color={PINK}>corner was counted twice</Tag>
      <Tx x={960} y={500} tex={T`\text{leftover} = 8`} size={68} color={AMB} t={W(5, 'extra')} out={L(6) - 8} />

      <Panel x={1360} y={130} t={L(6)} out={card - 8} center>
        <Tex tex="(b - 4)(h - 2) = 8" size={64} color={OK} />
      </Panel>
      <PairCards y={285} t={(i) => pairT[i]} out={card - 8} />
      {PAIRS.map(([a, b], i) => (
        <Tx key={i} x={PX[i]} y={490} tex={T`${a} \times ${b}`} size={56} t={pairT[i]} out={card - 8} center />
      ))}
      {PAIRS.map(([a, b], i) => (
        <H key={i} t={res[i]} out={card - 8}>
          <div style={{ position: 'absolute', left: PX[i] - 110, width: 220, top: 580, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN }}>+4, +2 ↓</div>
          <div style={{ position: 'absolute', left: PX[i] - 110, width: 220, top: 660, textAlign: 'center' }}>
            <Tex tex={`(${a + 4},\\, ${b + 2})`} size={56} />
          </div>
        </H>
      ))}
      <Tag x={1360} y={760} t={W(7, 'add')} out={card - 8} size={48} color={C.muted} center>(b, h)</Tag>
      <Panel x={1360} y={250} t={card} w={920} center>
        <div>a product equals a sum</div>
        <div style={{ margin: '12px 0' }}>
          <Tex tex="bh = 2b + 4h" size={72} />
        </div>
        <div style={{ color: OK }}>4 boxes, none hiding</div>
      </Panel>
    </>
  );
};

// ---------- traps ----------
const Chip: React.FC<{ letter: string; val: string; t: number; out: number }> = ({ letter, val, t, out }) => (
  <Panel x={90} y={138} t={t} out={out} border={RED}>
    <span style={{ color: C.muted, marginRight: 16 }}>{letter}</span>
    <span style={{ fontSize: 72 }}>{val}</span>
  </Panel>
);
const L2S = layout(28, 150, 140);
const TBL = 620;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L = (i: number) => (i < 4 ? scene.lines[i].from : scene.frames + 20);
  const line = f >= L(3) ? 3 : f >= L(2) ? 2 : f >= L(1) ? 1 : 0;
  const lit = [[2, 3], [1], [0], [0, 1, 2]][line];
  const e = (i: number) => L(i + 1) - 6;
  return (
    <>
      <Stage>
        {L2S.map((o, i) => (
          <g key={i} opacity={lit.includes(i) || (line === 3 && i === 3) ? 1 : 0.28}>
            <BoxFig x={o.x} y={TBL - o.h} w={o.w} h={o.h} dx={o.dx} dy={o.dy} />
          </g>
        ))}
      </Stage>
      {L2S.map((o, i) => (
        <H key={i}>
          <div style={{ position: 'absolute', left: o.cx - 150, width: 300, top: 636, textAlign: 'center', whiteSpace: 'nowrap', opacity: lit.includes(i) || (line === 3 && i === 3) ? 1 : 0.28 }}>
            <Tex tex={dimTex(i)} size={56} />
            <div style={{ fontSize: 56, fontWeight: 900 }}>{BOXES[i].v}</div>
          </div>
        </H>
      ))}

      {/* E */}
      <Chip letter="E" val="576" t={W(0, 'choice')} out={e(0)} />
      <Tx x={650} y={180} tex={T`12 \times 12 \times 4`} size={72} t={W(0, 'pairs')} out={e(0)} />
      <H t={W(0, 'but')} out={e(0)}>
        <div style={{ position: 'absolute', left: 1022, top: 214, width: 76, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />
        <div style={{ position: 'absolute', left: 1150, top: 188, fontSize: 50, fontWeight: 900, color: GRN }}>height 4 → base 8</div>
      </H>
      <H t={W(0, 'goes')} out={e(0)}>
        <div style={{ position: 'absolute', left: L2S[2].cx - 165, top: 628, width: 330, height: 162, borderRadius: 24, border: `7px solid ${OK}` }} />
      </H>

      {/* A */}
      <Chip letter="A" val="216" t={W(1, 'choice')} out={e(1)} />
      <Tag x={650} y={190} t={W(1, 'cube')} out={e(1)} size={56}>stopped at the cube</Tag>
      <Tx x={1350} y={188} tex="216 < 432" size={72} color={RED} t={W(1, 'which')} out={e(1)} />

      {/* B */}
      <Chip letter="B" val="250" t={W(2, 'choice')} out={e(2)} />
      <Tag x={650} y={190} t={W(2, 'first')} out={e(2)} size={56}>stopped at the first box</Tag>

      {/* C */}
      <Chip letter="C" val="256" t={W(3, 'choice')} out={e(3)} />
      <Tag x={650} y={190} t={W(3, 'stopped')} out={e(3)} size={56}>stopped at base 8</Tag>
      <Tag x={L2S[3].cx} y={345} t={W(3, 'missed')} out={e(3)} color={RED} size={56} center>missed!</Tag>

      <Cross x={450} y={180} t={W(0, 'but')} out={e(0)} />
      <Cross x={450} y={180} t={W(1, 'isn\'t')} out={e(1)} />
      <Cross x={450} y={180} t={W(2, 'first')} out={e(2)} />
      <Cross x={450} y={180} t={W(3, 'missed')} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC = () => (
  <div style={{ position: 'absolute', left: 70, top: 150, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
    A box with <span style={{ color: RED, fontWeight: 900 }}>no lid</span> has a square bottom and whole-number edges. The number of cubic units in its volume equals the number of square units in its bottom and four sides. What is the largest possible volume?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Stage>
      <BoxFig {...FX} lb="b" lh="h" open />
    </Stage>
    <Tag x={1500} y={770} t={wf(scene, 0, 'lid')} color={RED} center>no lid</Tag>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Stage>
      <BoxFig {...SmallBox} lb="b" lh="h" size={50} open />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1500} y={385} tick={TICK} />
  </>
);

const VX3 = [910, 1290, 1670];
const VAnswer: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const rt: RT = { outline: W(1, 'strips'), left: W(1, 'four'), bottom: W(1, 'one'), corner: W(1, 'corner'), rest: W(1, 'leftover') };
  const pairs = ['1 \\times 4', '2 \\times 2', '4 \\times 1'];
  const pt = [W(2, 'one times four'), W(2, 'two times two'), W(2, 'four times one')];
  const sizes = ['(5,\\, 5)', '(6,\\, 3)', '(8,\\, 2)'];
  const st = [W(3, 'five'), W(3, 'six'), W(3, 'eight')];
  const win = W(5, 'one');
  return (
    <>
      <FigR x={130} y={260} W={460} Hh={340} sw={180} sh={60} t={rt} lw="4" lh="1" />
      <Tx x={450} y={420} tex="b - 4" color={VIO} t={W(1, 'leftover')} center />
      <Tx x={450} y={320} tex="h - 1" color={BLU} t={W(1, 'leftover')} center />
      <Panel x={360} y={700} t={W(1, 'corner')} border={PINK} center>
        <Tex tex={T`4 \times 1 = 4`} size={56} />
      </Panel>
      <Tx x={720} y={138} tex={T`b\cdot b\cdot h = b\cdot b + 4\,b\cdot h`} t={W(0, 'set')} />
      <Panel x={720} y={222} t={W(0, 'b times')}>
        <Tex tex="bh = b + 4h" size={64} color={OK} />
      </Panel>
      <Tx x={720} y={362} tex="(b - 4)(h - 1) = 4" size={64} color={OK} t={W(1, 'leftover')} />
      {pairs.map((p, i) => (
        <Tx key={p} x={VX3[i]} y={462} tex={p} t={pt[i]} center />
      ))}
      {sizes.map((p, i) => (
        <Tx key={p} x={VX3[i]} y={548} tex={p} color={VIO} t={st[i]} center />
      ))}
      <Tx x={VX3[0]} y={646} tex={T`5{\times}5{\times}5`} size={56} t={W(4, 'first')} center />
      <Tx x={VX3[0]} y={728} tex="= 125" size={60} t={W(4, 'one')} center />
      <Tx x={VX3[1]} y={646} tex={T`6{\times}6{\times}3`} size={56} t={W(4, 'first')} center />
      <Tx x={VX3[1]} y={728} tex="= 108" size={60} t={W(4, 'one', 1)} center />
      <Tx x={VX3[2]} y={646} tex={T`8{\times}8{\times}2`} size={56} t={W(4, 'eight', 1)} center />
      <Tx x={VX3[2]} y={728} tex="= \,?" size={60} t={W(4, 'eight', 1)} out={win - 8} center />
      <Tx x={VX3[2]} y={722} tex="= 128" size={72} color={OK} t={win} center />
      <Confetti x={1710} y={270} start={win} seed={11} />
      <Answer x={1710} y={270} value="128" start={win} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const W = (p: string) => wf(scene, 0, p);
  const out = scene.lines[1].from;
  const rt: RT = { outline: 4, left: W('strips'), bottom: W('strips'), corner: W('strips'), rest: W('leftover') };
  const steps: [string, number][] = [
    ['product = sum', W('product')],
    ['draw the strips', W('strips')],
    ['find the leftover', W('leftover')],
    ['list its factor pairs', W('factor')],
  ];
  return (
    <>
      <G out={out}>
        <FigR {...RX} t={rt} lw="4" lh="2" />
      </G>
      {steps.map(([text, t], i) => (
        <Panel key={text} x={1000} y={200 + 150 * i} w={760} t={t} out={out} border={i === 3 ? OK : '#d6dbe8'}>
          {text}
        </Panel>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Go measure a box!" />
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
  'sol1-volumes': Sol1Volumes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the box with "?" edges, unit cubes on top and a paper grid on the front. No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Inside', <span key="e" style={{ color: OK }}>=</span>, 'Outside?']}>
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      <BoxFig x={80} y={270} w={360} h={270} dx={140} dy={140} lb="?" lh="?" size={72} paper={0.9} paperFront />
      <CubeIcon x={230} y={180} s={48} />
      <CubeIcon x={350} y={180} s={48} />
      <CubeIcon x={470} y={180} s={48} />
    </svg>
  </ThumbFrame>
);
