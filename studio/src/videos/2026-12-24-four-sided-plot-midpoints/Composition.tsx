import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-sided-plot-midpoints';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const ON = -1000; // already on screen
const OFF = 1e9; // never
const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const AXIS = '#c3c9d6';

// ---------- word timing ----------
/** Scene-relative frame of a spoken phrase in line i (nth = 0 for the first time it is said). Hyphenated numbers stay whole. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Just after the last word of line i has been said. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
/** 1 between two frames, fading at both ends. */
const win = (f: number, a: number, b: number) => Math.min(ease(f, a, 8), 1 - ease(f, b, 8));

// ---------- geometry (maths coordinates, y up) ----------
const Q: Pt[] = [[0, 0], [10, 0], [8, 6], [2, 8]];
const R: Pt[] = [[0, 0], [12, 0], [10, 8], [2, 10]];
const midsOf = (p: Pt[]): Pt[] => p.map((a, i) => [(a[0] + p[(i + 1) % 4][0]) / 2, (a[1] + p[(i + 1) % 4][1]) / 2]);
const QM = midsOf(Q); // (5,0) (9,3) (5,7) (1,4)
const RM = midsOf(R); // (6,0) (11,4) (6,9) (1,5)
type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, u: number): Map => (p) => [ox + p[0] * u, oy - p[1] * u];
const LEFT = mk(200, 768, 72);
const LEFTV = mk(200, 768, 56);
const RIGHT = mk(1130, 655, 58);
const PX = 1070; // right panel
const name = (p: Pt) => `(${p[0]}, ${p[1]})`;

// ---------- drawing ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; p?: number; dash?: string; opacity?: number }> = ({ a, b, color, width = 8, p = 1, dash, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; s?: number; opacity?: number }> = ({ p, color, r = 13, s = 1, opacity = 1 }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke={C.bg} strokeWidth={4} opacity={opacity} />;

const Tick: React.FC<{ a: Pt; b: Pt; opacity: number }> = ({ a, b, opacity }) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [(-(b[1] - a[1]) / l) * 20, ((b[0] - a[0]) / l) * 20];
  const c: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return <Seg a={[c[0] - n[0], c[1] - n[1]]} b={[c[0] + n[0], c[1] + n[1]]} color={C.amber} width={9} opacity={opacity} />;
};

const four = (n: number): number[] => [n, n, n, n];
type PlotP = {
  pts?: Pt[];
  m?: Map;
  corners?: number[]; // dots + coordinate labels
  cornerLab?: number; // opacity of the coordinate labels
  sides?: number[];
  mids?: number[];
  midLab?: number[]; // coordinate labels of the midpoints
  inner?: number;
  innerFill?: number;
  innerOp?: number;
  ask?: number; // red "?" in the inner shape
  grid?: number;
  outlineOp?: number;
  axes?: boolean;
  children?: React.ReactNode; // between the fill and the dots
  over?: React.ReactNode;
};
/** The plot: axes, sides, midpoints and the midpoint shape. Every number is an appear-frame unless named …Op / …Lab. */
const Plot: React.FC<PlotP> = ({ pts = Q, m = LEFT, corners = four(ON), cornerLab = 1, sides = four(ON), mids = four(ON), midLab = four(OFF), inner = ON, innerFill = 0.3, innerOp = 1, ask = OFF, grid = OFF, outlineOp = 1, axes = true, children, over }) => {
  const f = useCurrentFrame();
  const s = pts.map(m);
  const M = midsOf(pts);
  const ms = M.map(m);
  const W = Math.max(...pts.map((p) => p[0]));
  const H = Math.max(...pts.map((p) => p[1]));
  const cOff: Pt[] = [[0, 44], [0, 44], [66, -36], [0, -36]];
  const mOff: Pt[] = [[0, 44], [28, 0], [36, -46], [-28, 0]];
  const mAnchor = ['middle', 'start', 'middle', 'end'] as const;
  const g = ease(f, grid, 20);
  const c = m([M.reduce((t, p) => t + p[0], 0) / 4, M.reduce((t, p) => t + p[1], 0) / 4]);
  return (
    <Stage>
      {g > 0 && (
        <g opacity={g}>
          {Array.from({ length: W + 1 }, (_, i) => <Seg key={`x${i}`} a={m([i, 0])} b={m([i, H])} color="#dfe3ec" width={3} />)}
          {Array.from({ length: H + 1 }, (_, i) => <Seg key={`y${i}`} a={m([0, i])} b={m([W, i])} color="#dfe3ec" width={3} />)}
        </g>
      )}
      {axes && <Seg a={m([0, 0])} b={m([W + 0.6, 0])} color={AXIS} width={5} />}
      {axes && <Seg a={m([0, 0])} b={m([0, H + 0.4])} color={AXIS} width={5} />}
      <Poly pts={ms} color={GRN} fill={GRN} fillOpacity={innerFill} width={9} progress={ease(f, inner, 24)} opacity={innerOp} />
      {children}
      {s.map((a, i) => <Seg key={i} a={a} b={s[(i + 1) % 4]} color={C.ink} width={9} p={ease(f, sides[i], 14)} opacity={outlineOp} />)}
      {over}
      {ms.map((p, i) => <Dot key={i} p={p} color={GRN} r={14} s={f < mids[i] ? 0 : pop(f, mids[i])} />)}
      {s.map((p, i) => <Dot key={i} p={p} color={C.ink} r={12} s={f < corners[i] ? 0 : pop(f, corners[i])} opacity={outlineOp} />)}
      {s.map((p, i) => <Lbl key={i} p={[p[0] + cOff[i][0], p[1] + cOff[i][1]]} text={name(pts[i])} opacity={ease(f, corners[i], 8) * cornerLab} />)}
      {ms.map((p, i) => <Lbl key={i} p={[p[0] + mOff[i][0], p[1] + mOff[i][1]]} text={name(M[i])} color="#0a9a66" anchor={mAnchor[i]} opacity={ease(f, midLab[i], 8)} />)}
      <Lbl p={c} text="?" color={C.red} size={130} opacity={ease(f, ask, 10)} />
    </Stage>
  );
};

// ---------- panel pieces ----------
type Part = [string | React.ReactElement, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ y: number; parts: Part[]; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, parts, x = PX, size = 60, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  return opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, height: size * 1.4, display: 'flex', alignItems: 'center', gap: size * 0.28, whiteSpace: 'nowrap', opacity, color, fontSize: 50, fontWeight: 800 }}>
      {parts.map(([t, start], i) => <div key={i} style={fadeUp(f, start, 10)}>{typeof t === 'string' ? <Tex tex={t} size={size} /> : t}</div>)}
    </div>
  );
};

const Card: React.FC<{ y: number; start: number; color?: string; h?: number; w?: number; x?: number; size?: number; children: React.ReactNode }> = ({ y, start, color = VIO, h, w = 800, x = PX, size = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 26, padding: '12px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const CHOICES = [14, 28, 42, 56, 112];
/** The five choices. `say(i)` = [from, to] while choice i is spoken; `ok` = the frame choice B turns green. */
const Choices: React.FC<{ x: number; y: number; start?: number; say?: (i: number) => [number, number]; ok?: number; w?: number; gap?: number; column?: boolean }> = ({ x, y, start = ON, say, ok = OFF, w = 150, gap = 12, column }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: column ? 'column' : 'row', gap, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const on = i === 1 && f >= ok;
        const hi = say ? win(f, ...say(i)) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: w, height: 82, boxSizing: 'border-box', background: on ? C.green : hi > 0.01 ? `rgba(245,159,10,${0.35 * hi})` : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {on && <span style={{ position: 'absolute', top: -74, left: 0, width: '100%', textAlign: 'center', fontSize: 64, color: C.green }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; text: string; start: number; chime: number }> = ({ x, y, text, start, chime }) => {
  const f = useCurrentFrame();
  const s = f < start ? 0 : pop(f, start);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 150, top: y - 75, width: 300, height: 150, borderRadius: 75, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};

/** Question card on the left (question + asked scenes). Fixed line breaks: a mark turning bold would re-wrap the text. */
const QCard: React.FC<{ start?: number; marks?: number[] }> = ({ start = ON, marks = four(OFF) }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 128, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A four-sided plot has <Mark on={marks[0]}>corners at<br />(0,&nbsp;0), (10,&nbsp;0), (8,&nbsp;6) and (2,&nbsp;8)</Mark>,<br /><Mark on={marks[1]}>joined in that order.</Mark>{' '}
      <Mark on={marks[2]}>Joining the<br />midpoints of its four sides makes a<br />smaller shape.</Mark>{' '}
      <Mark on={marks[3]}>What is the area of<br />the smaller shape?</Mark>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const mids = wf(scene, 0, 'middles');
  const ask = wf(scene, 0, 'how much');
  return (
    <>
      <Plot corners={[0, 5, 10, 15]} sides={[4, 10, 16, 22]} mids={[0, 5, 10, 15].map((k) => Math.max(mids, 30) + k)} inner={Math.max(mids, 30) + 20} ask={ask} />
      <Card y={340} start={ask} size={84} h={260} color={GRN}>
        <div style={{ textAlign: 'center', lineHeight: 1.15 }}>How much is <span style={{ color: '#0a9a66' }}>inside?</span></div>
      </Card>
    </>
  );
};

const LETTERS = ['a', 'b', 'c', 'd', 'e'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = ['zero zero', 'ten zero', 'eight six', 'two eight'].map((p) => wf(scene, 0, p));
  const j = wf(scene, 1, 'joined');
  const mid = wf(scene, 2, 'midpoints');
  const small = wf(scene, 2, 'smaller');
  const ask = wf(scene, 2, 'what');
  const ch = LETTERS.map((l) => wf(scene, 3, `choice ${l}`));
  return (
    <>
      <QCard start={2} marks={[wf(scene, 0, 'corners'), j, mid - 10, ask]} />
      <Plot m={RIGHT} corners={c} sides={[0, 14, 28, 42].map((k) => j + k)} mids={[0, 5, 10, 15].map((k) => mid + k)} inner={small} ask={ask} />
      <Choices x={60} y={735} w={200} gap={20} start={6} say={(i) => [ch[i], i < 4 ? ch[i + 1] - 8 : lineEnd(scene, 3)]} />
      <div style={{ position: 'absolute', left: 60, top: 628, background: GRN, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 50, fontWeight: 900, ...fadeUp(f, wf(scene, 4, 'hi')) }}>Hi, I’m Vantee!</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = wf(scene, 0, 'midpoint');
  const half = wf(scene, 0, 'exactly halfway');
  const small = wf(scene, 1, 'smaller');
  const a = RIGHT(Q[1]), b = RIGHT(Q[2]), c = RIGHT(QM[1]);
  const side = win(f, l0, scene.lines[1].from);
  const beat = 0.25 + 0.2 * Math.abs(Math.sin(Math.max(0, f - small) / 11)) * ease(f, small, 6);
  return (
    <>
      <QCard marks={[OFF, OFF, OFF, small]} />
      <Plot
        m={RIGHT}
        innerFill={beat}
        innerOp={1 - 0.75 * side}
        outlineOp={1 - 0.6 * ease(f, small, 12)}
        ask={small}
        over={
          <>
            <Seg a={a} b={b} color={C.amber} width={13} opacity={side} />
            <Tick a={a} b={c} opacity={win(f, half, scene.lines[1].from)} />
            <Tick a={c} b={b} opacity={win(f, half, scene.lines[1].from)} />
          </>
        }
      />
      <Choices x={60} y={735} w={200} gap={20} />
    </>
  );
};

const makePause = (v: boolean): SceneComponent => ({ scene }) => (
  <>
    <Plot pts={v ? R : Q} m={v ? LEFTV : LEFT} ask={ON} />
    <Card y={118} start={ON} h={200} size={48}>
      <div style={{ lineHeight: 1.2 }}>Join the midpoints of the four sides. What is the area of the <span style={{ color: '#0a9a66' }}>smaller shape?</span></div>
    </Card>
    {!v && <Choices x={PX} y={350} w={230} gap={14} column />}
    <Countdown scene={scene} seconds={5} x={v ? 1470 : 1620} y={588} tick={TICK} />
  </>
);

const Sol1Mid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'five zero');
  const t1 = wf(scene, 3, 'nine three');
  const t2 = wf(scene, 3, 'five seven');
  const t3 = wf(scene, 4, 'one four');
  const st = [wf(scene, 1, 'zero zero'), wf(scene, 2, 'ten zero'), wf(scene, 3, 'eight six'), wf(scene, 4, 'two eight')];
  const end = [st[1] - 6, st[2] - 6, st[3] - 6, lineEnd(scene, 4) + 20];
  const across = wf(scene, 2, 'halfway from ten');
  const nine = wf(scene, 2, 'nine');
  const up = wf(scene, 2, 'halfway from zero');
  const three = wf(scene, 2, 'three');
  const res = [t0, t1, t2, t3];
  const card = 1 - ease(f, st[2] - 8, 10);
  const M1 = LEFT(QM[1]);
  return (
    <>
      <Plot
        grid={wf(scene, 0, 'halfway across')}
        midLab={res}
        innerFill={0.14}
        over={
          <>
            {Q.map((p, i) => <Seg key={i} a={LEFT(p)} b={LEFT(Q[(i + 1) % 4])} color={C.amber} width={13} opacity={win(f, st[i], end[i])} />)}
            <Seg a={M1} b={LEFT([9, 0])} color={VIO} width={7} dash="4 16" p={ease(f, nine, 12)} opacity={card} />
            <Seg a={M1} b={LEFT([0, 3])} color={BLU} width={7} dash="4 16" p={ease(f, three, 16)} opacity={card} />
          </>
        }
      />
      <Card y={122} start={wf(scene, 0, 'go halfway')} h={150}>
        <div>Midpoint: <span style={{ color: VIO }}>halfway across</span>,</div>
        <div style={{ color: BLU }}>halfway up</div>
      </Card>
      {Q.map((p, i) => (
        <Eq key={i} y={294 + i * 82} size={58} parts={[[T`(${p[0]},\,${p[1]})\text{ to }(${Q[(i + 1) % 4][0]},\,${Q[(i + 1) % 4][1]})`, st[i]], [T`\rightarrow`, res[i]], [T`\textcolor{#0a9a66}{(${QM[i][0]},\,${QM[i][1]})}`, res[i]]]} />
      ))}
      <Eq y={650} size={62} color={VIO} opacity={card} parts={[[<span key="a">across:</span>, across], [T`10 \rightarrow`, across], [T`9`, nine], [T`\leftarrow 8`, across]]} />
      <Eq y={740} size={62} color={BLU} opacity={card} parts={[[<span key="u">up:</span>, up], [T`0 \rightarrow`, up], [T`3`, three], [T`\leftarrow 6`, up]]} />
    </>
  );
};

/** Two triangles left and right of the vertical cut, with height and widths (solution 1 and the variant). */
const Cut: React.FC<{ m: Map; M: Pt[]; cut: number; tall: number; wl: number; wr: number; nl: number; nr: number; left?: number; right?: number; together?: number; al?: number; ar?: number }> = ({ m, M, cut, tall, wl, wr, nl, nr, left = OFF, right = OFF, together = OFF, al = OFF, ar = OFF }) => {
  const f = useCurrentFrame();
  const [b, r, t, l] = M;
  const h = t[1] - b[1];
  const one = ease(f, together, 14);
  return (
    <>
      <Poly pts={[b, t, l].map(m)} color={VIO} fill={VIO} fillOpacity={0.3} width={0} opacity={ease(f, left, 12) * (1 - one)} />
      <Poly pts={[b, t, r].map(m)} color={BLU} fill={BLU} fillOpacity={0.3} width={0} opacity={ease(f, right, 12) * (1 - one)} />
      <Poly pts={M.map(m)} color={GRN} fill={GRN} fillOpacity={0.35} width={9} opacity={one} />
      <Seg a={m(b)} b={m(t)} color={C.red} width={9} p={ease(f, cut, 20)} />
      <Lbl p={m([b[0] + 0.45, h * 0.76])} text={`${h}`} color={C.red} size={60} opacity={ease(f, tall, 8)} />
      <Seg a={m([b[0], l[1]])} b={m(l)} color={VIO} width={7} dash="4 16" p={ease(f, wl, 14)} />
      <Lbl p={m([(b[0] + l[0]) / 2, l[1] + 0.52])} text={`${b[0] - l[0]}`} color={VIO} size={60} opacity={ease(f, nl, 8)} />
      <Seg a={m([b[0], r[1]])} b={m(r)} color={BLU} width={7} dash="4 16" p={ease(f, wr, 14)} />
      <Lbl p={m([(b[0] + r[0]) / 2, r[1] + 0.52])} text={`${r[0] - b[0]}`} color={BLU} size={60} opacity={ease(f, nr, 8)} />
      {al < OFF && <Lbl p={m([3.9, 2.9])} text="14" color={VIO} size={64} opacity={ease(f, al, 8)} />}
      {ar < OFF && <Lbl p={m([6.3, 2.1])} text="14" color={BLU} size={64} opacity={ease(f, ar, 8)} />}
    </>
  );
};

const Halo: React.FC<{ p: Pt; o: number }> = ({ p, o }) => (o <= 0.01 ? null : <circle cx={p[0]} cy={p[1]} r={22} fill="none" stroke={C.amber} strokeWidth={7} opacity={o} />);

const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r0 = wf(scene, 0, 'five zero');
  const r1 = wf(scene, 0, 'five seven');
  const cut = wf(scene, 1, 'line');
  const seven = wf(scene, 1, 'seven');
  const left = wf(scene, 2, 'left triangle');
  const wl = wf(scene, 2, 'back');
  const four4 = wf(scene, 2, 'four');
  const half = wf(scene, 3, 'half');
  const a14 = wf(scene, 3, 'fourteen');
  const right = wf(scene, 4, 'right triangle');
  const wr = wf(scene, 4, 'out');
  const fourR = wf(scene, 4, 'four');
  const again = wf(scene, 4, 'fourteen');
  const both = wf(scene, 5, 'two triangles');
  const ans = wf(scene, 6, 'twenty-eight');
  return (
    <>
      <Plot grid={ON} midLab={four(ON)} innerFill={0.14} outlineOp={0.45} cornerLab={0.45}
        over={<>
          <Cut m={LEFT} M={QM} cut={cut} tall={seven} wl={wl} wr={wr} nl={four4} nr={fourR} left={left} right={right} together={both} al={a14} ar={again} />
          <Halo p={LEFT(QM[0])} o={win(f, r0, cut + 20)} />
          <Halo p={LEFT(QM[2])} o={win(f, r1, cut + 20)} />
        </>}
      />
      <Confetti x={1740} y={560} start={ans + 4} seed={7} />
      <Eq y={128} color={C.red} size={62} parts={[[<span key="t">Cut:</span>, seven], [T`7 \text{ long}`, seven]]} />
      <Eq y={218} color={VIO} size={62} parts={[[<span key="t">Left:</span>, left], [T`4 \text{ wide}`, four4]]} />
      <Eq y={308} color={VIO} size={62} parts={[[T`7 \times 4 \div 2`, half], [T`= 14`, a14]]} />
      <Eq y={398} color={BLU} size={62} parts={[[<span key="t">Right:</span>, right], [T`4 \text{ wide}`, fourR], [T`\rightarrow 14`, again]]} />
      <Eq y={508} size={72} parts={[[T`14 + 14 =`, both], [f < ans ? T`\textcolor{#ef4343}{?}` : T`\textcolor{#16a34a}{28}`, both]]} />
      <Choices x={PX} y={724} start={scene.lines[5].from} ok={ans} />
      <Sequence from={lineEnd(scene, 6)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

/** Compact stacked fraction, 48 px digits (a KaTeX \\dfrac is 40 px taller and the rows collide). */
const Frac: React.FC<{ d: number }> = ({ d }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontSize: 48, fontWeight: 900, lineHeight: '48px' }}>
    <span>1</span>
    <span style={{ width: 42, height: 5, background: 'currentColor', borderRadius: 3 }} />
    <span>{d}</span>
  </span>
);
const HALF = <Frac d={2} />;
const QUART = <Frac d={4} />;
const fr: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 16 };

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = wf(scene, 0, 'exactly half');
  const d1 = wf(scene, 1, 'diagonal');
  const c1 = wf(scene, 1, 'one small');
  const small = wf(scene, 2, 'small');
  const wide = wf(scene, 2, 'half as wide');
  const tall = wf(scene, 2, 'half as tall');
  const quarter = wf(scene, 2, 'quarter');
  const tile = wf(scene, 2, 'so it');
  const opp = wf(scene, 3, 'two opposite');
  const q1 = wf(scene, 3, 'quarter');
  const d2 = wf(scene, 4, 'other');
  const last = wf(scene, 4, 'last two');
  const q2 = wf(scene, 4, 'quarter');
  const clipped = wf(scene, 4, 'half is');
  const stays = wf(scene, 4, 'half stays');
  const s = Q.map(LEFT), M = QM.map(LEFT);
  const first = 1 - ease(f, d2 - 4, 10);
  const panel = 1 - ease(f, opp - 12, 10);
  // the big triangle (0,0) (10,0) (8,6), drawn again on the right and tiled by four copies of the small one
  const P = mk(1140, 830, 62);
  const big: Pt[] = [[0, 0], [10, 0], [8, 6]];
  const copies: Pt[][] = [[[5, 0], [10, 0], [9, 3]], [[0, 0], [5, 0], [4, 3]], [[4, 3], [9, 3], [8, 6]], [[4, 3], [9, 3], [5, 0]]];
  const cols = [VIO, BLU, C.amber, C.red];
  return (
    <>
      <Plot
        innerFill={0.16 + 0.3 * Math.max(win(f, l0, d1 - 10), ease(f, stays, 12))}
        over={
          <>
            <Poly pts={[s[0], s[1], s[2]]} color={C.amber} fill={C.amber} fillOpacity={0.25} width={0} opacity={win(f, wf(scene, 1, 'each big'), c1)} />
            <Poly pts={[s[0], s[2], s[3]]} color={C.blue} fill={C.blue} fillOpacity={0.2} width={0} opacity={win(f, wf(scene, 1, 'each big'), c1)} />
            <Seg a={s[0]} b={s[2]} color={C.red} width={8} dash="18 16" p={ease(f, d1, 18)} opacity={first} />
            <Seg a={s[1]} b={s[3]} color={C.red} width={8} dash="18 16" p={ease(f, d2, 18)} opacity={1 - ease(f, clipped, 12)} />
            <Poly pts={[M[0], s[1], M[1]]} color={VIO} fill={VIO} fillOpacity={0.5} progress={ease(f, c1, 16)} />
            <Poly pts={[M[2], s[3], M[3]]} color={VIO} fill={VIO} fillOpacity={0.5} progress={ease(f, c1 + 10, 16)} />
            <Poly pts={[M[3], s[0], M[0]]} color={BLU} fill={BLU} fillOpacity={0.45} progress={ease(f, last, 16)} />
            <Poly pts={[M[1], s[2], M[2]]} color={BLU} fill={BLU} fillOpacity={0.45} progress={ease(f, last + 10, 16)} />
          </>
        }
      />
      <Card y={122} start={l0} h={126} color={GRN}>
        <div style={fr}><span style={{ color: '#0a9a66' }}>Inside</span> = {HALF} of the plot<span style={{ color: C.red, opacity: 1 - ease(f, stays, 8) }}>?</span></div>
      </Card>
      {panel > 0 && (
        <div style={{ opacity: panel }}>
          <Eq y={272} color={VIO} parts={[[<span key="s">Small one:</span>, small], [<span key="w" style={fr}>{HALF} wide,</span>, wide], [<span key="t" style={fr}>{HALF} tall</span>, tall]]} />
          <Eq y={386} color={VIO} parts={[[<span key="q" style={fr}>so {QUART} of the area</span>, quarter]]} />
          <Stage>
            <Poly pts={big.map(P)} color={C.ink} fill={C.card} fillOpacity={1} width={8} progress={ease(f, small - 10, 14)} />
            {copies.map((t, i) => <Poly key={i} pts={t.map(P)} color={cols[i]} fill={cols[i]} fillOpacity={0.35} width={6} progress={ease(f, i ? tile + i * 8 : small, 12)} />)}
          </Stage>
        </div>
      )}
      <Eq y={280} color={VIO} parts={[[<span key="a" style={fr}>These two corners:</span>, opp], [<span key="q" style={fr}>{QUART} of the plot</span>, q1]]} />
      <Eq y={398} color={BLU} parts={[[<span key="a" style={fr}>Last two corners:</span>, last], [<span key="q" style={fr}>{QUART} of the plot</span>, q2]]} />
      <Eq y={528} parts={[[<span key="a" style={fr}>Clipped: {QUART} + {QUART} = {HALF}</span>, clipped]]} />
      <Eq y={658} color="#0a9a66" parts={[[<span key="a" style={{ ...fr, fontSize: 60 }}>Inside stays: {HALF}</span>, stays]]} />
    </>
  );
};

const Sol2Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = LEFT;
  const box = wf(scene, 0, 'box');
  const ten = wf(scene, 0, 'ten');
  const eight = wf(scene, 0, 'eight');
  const eighty = wf(scene, 0, 'eighty');
  const tri = wf(scene, 1, 'triangle');
  const a8 = wf(scene, 1, 'eight', 1);
  const two = wf(scene, 2, 'two more');
  const by = wf(scene, 2, 'two by six');
  const six = wf(scene, 2, 'six each');
  const sq = wf(scene, 2, 'two by two');
  const a4 = wf(scene, 2, 'four');
  const sum = wf(scene, 2, 'twenty-four');
  const m0 = wf(scene, 3, 'eighty');
  const a56 = wf(scene, 3, 'fifty-six');
  const half = wf(scene, 3, 'half');
  const a28 = wf(scene, 3, 'twenty-eight');
  const dim = (p: Pt, t: string, start: number, color = C.ink) => <Lbl p={m(p)} text={t} color={color} size={54} opacity={ease(f, start, 8)} />;
  const shp = (pts: Pt[], start: number, color: string) => <Poly pts={pts.map(m)} color={color} fill={color} fillOpacity={0.4} width={6} progress={ease(f, start, 14)} />;
  return (
    <>
      <Plot axes={false} cornerLab={0} mids={four(half)} inner={half} innerFill={0.4}
        children={<Poly pts={([[0, 0], [10, 0], [10, 8], [0, 8]] as Pt[]).map(m)} color="#7d8598" width={7} dashed progress={ease(f, box, 14)} />}
        over={
          <>
            {shp([[0, 0], [0, 8], [2, 8]], tri, VIO)}
            {shp([[2, 8], [8, 8], [8, 6]], two, BLU)}
            {shp([[8, 6], [10, 6], [10, 0]], two + 10, BLU)}
            {shp([[8, 6], [10, 6], [10, 8], [8, 8]], sq, C.amber)}
            {dim([5, -0.6], '10', ten)}
            {dim([-0.5, 4], '8', eight)}
            {dim([1, 8.5], '2', wf(scene, 1, 'two'))}
            {dim([5, 8.5], '6', by)}
            {dim([10.45, 3], '6', by)}
            {dim([10.45, 7], '2', by)}
            {dim([9, 8.5], '2', by)}
            {dim([0.62, 6.75], '8', a8, VIO)}
            {dim([7.1, 7.4], '6', six, BLU)}
            {dim([9.42, 4.8], '6', six, BLU)}
            {dim([9, 7], '4', a4, '#b87400')}
            <Lbl p={m([5, 3.5])} text="28" color="#0a9a66" size={90} opacity={ease(f, a28, 8)} />
          </>
        }
      />
      <Eq y={122} size={58} parts={[[<span key="t">Box:</span>, box], [T`10 \times 8`, eight], [T`= 80`, eighty]]} />
      <Eq y={208} size={58} color={VIO} parts={[[T`2 \times 8 \div 2`, wf(scene, 1, 'area')], [T`= 8`, a8]]} />
      <Eq y={294} size={58} color={BLU} parts={[[T`2 \times 6 \div 2`, by], [T`= 6`, six], [<span key="t">each</span>, six]]} />
      <Eq y={380} size={58} color="#b87400" parts={[[T`2 \times 2`, sq], [T`= 4`, a4]]} />
      <Eq y={466} size={58} parts={[[<span key="t">Outside:</span>, a4 + 8], [T`8 + 6 + 6 + 4`, a4 + 8], [T`= 24`, sum]]} />
      <Eq y={552} size={58} parts={[[<span key="t">Plot:</span>, m0], [T`80 - 24`, m0], [T`= 56`, a56]]} />
      <Eq y={638} size={58} color="#0a9a66" parts={[[<span key="t">Inside:</span>, half], [T`56 \div 2`, half], [T`= 28`, a28]]} />
      <Card y={730} start={wf(scene, 4, 'when the')} h={98} color={C.amber} size={48}>
        <div style={{ whiteSpace: 'nowrap' }}>Plot’s area is easy? Halve it!</div>
      </Card>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; i: number; what: string; tex: string; texAt: number }> = ({ y, start, i, what, tex, texAt }) => {
  const f = useCurrentFrame();
  const s = f < start ? 0 : pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 800, height: 166, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.red}`, borderRadius: 26, padding: '0 26px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 8px 28px rgba(239,67,67,0.12)', transform: `scale(${s})`, transformOrigin: 'left center', opacity: Math.min(1, s * 2) }}>
      <div style={{ position: 'relative', flex: 'none', width: 176, height: 92, borderRadius: 20, background: 'rgba(239,67,67,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 52, fontWeight: 900 }}>
        <span style={{ color: C.red }}>{'ABCDE'[i]}</span>
        <span style={{ position: 'relative' }}>
          {CHOICES[i]}
          <span style={{ position: 'absolute', left: -6, right: -6, top: 34, height: 7, borderRadius: 4, background: C.red, transform: `rotate(-14deg) scaleX(${ease(f, start + 14, 12)})` }} />
        </span>
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>{what}</div>
        <div style={{ color: C.red, height: 78, ...fadeUp(f, texAt) }}><Tex tex={tex} size={56} /></div>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = ['d', 'a', 'c', 'e'].map((l, i) => wf(scene, i, `choice ${l}`));
  const lit = (i: number) => (i < 3 ? win(f, st[i], st[i + 1] - 8) : ease(f, st[3], 8));
  const poly = (pts: Pt[], color: string, o: number, fill = 0.4) => <Poly pts={pts.map(LEFT)} color={color} fill={color} fillOpacity={fill} width={6} opacity={o} />;
  const inside = wf(scene, 0, 'smaller shape');
  const tri = wf(scene, 1, "it's");
  const c14 = wf(scene, 2, 'fourteen');
  const clip = wf(scene, 2, 'clipped');
  return (
    <>
      <Plot innerFill={0.1 + 0.4 * win(f, inside, st[1] - 8)}
        over={
          <>
            {poly(Q, C.red, lit(0) * (1 - 0.7 * ease(f, inside, 10)), 0.3)}
            <Seg a={LEFT(QM[0])} b={LEFT(QM[2])} color={C.red} width={8} opacity={lit(1)} />
            {poly([QM[0], QM[2], QM[3]], C.red, lit(1) * ease(f, tri, 8))}
            <Lbl p={LEFT([3.4, 3.6])} text="14" color={C.red} size={76} opacity={lit(1) * ease(f, tri, 8)} />
            {poly([Q[0], QM[0], QM[1], Q[2], QM[2], QM[3]], C.red, lit(2) * ease(f, clip, 8), 0.3)}
            {poly([QM[0], Q[1], QM[1]], VIO, lit(2) * ease(f, clip, 8), 0.6)}
            {poly([QM[2], Q[3], QM[3]], VIO, lit(2) * ease(f, clip, 8), 0.6)}
            <Lbl p={[560, 180]} text="a quarter of the plot" color={VIO} anchor="start" opacity={lit(2) * ease(f, clip, 8)} />
            {poly(Q, C.red, lit(3), 0.3)}
            <Lbl p={LEFT([5, 3.5])} text="56" color={C.red} size={110} opacity={Math.max(lit(0) * (1 - ease(f, inside, 8)), lit(3))} />
          </>
        }
      />
      <TrapCard y={122} start={st[0]} i={3} what="the whole plot" tex={T`80 - 24 = 56`} texAt={wf(scene, 0, 'whole')} />
      <TrapCard y={300} start={st[1]} i={0} what="halved twice" tex={T`56 \div 2 \div 2 = 14`} texAt={wf(scene, 1, 'half')} />
      <TrapCard y={478} start={st[2]} i={2} what="only 2 corners cut off" tex={T`56 - 14 = 42`} texAt={c14} />
      <TrapCard y={656} start={st[3]} i={4} what="doubled, not halved" tex={T`56 \times 2 = 112`} texAt={wf(scene, 3, 'doubled')} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const c = ['zero zero', 'twelve zero', 'ten eight', 'two ten'].map((p) => wf(scene, 0, p));
  const mid = wf(scene, 1, 'midpoints');
  const ask = wf(scene, 1, 'what');
  return (
    <>
      <Plot pts={R} m={LEFTV} corners={c} sides={[c[1], c[2], c[3], c[3] + 16]} mids={[0, 5, 10, 15].map((k) => mid + k)} inner={mid + 16} ask={ask} />
      <Card y={118} start={wf(scene, 1, 'join')} h={200} size={48}>
        <div style={{ lineHeight: 1.2 }}>Join the midpoints of the four sides. What is the area of the <span style={{ color: '#0a9a66' }}>smaller shape?</span></div>
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ml = ['six zero', 'eleven four', 'six nine', 'one five'].map((p) => wf(scene, 0, p));
  const cut = wf(scene, 1, 'cut');
  const nine = wf(scene, 1, 'nine long');
  const reach = wf(scene, 2, 'one');
  const reach2 = wf(scene, 2, 'eleven');
  const five = wf(scene, 2, 'five');
  const each = wf(scene, 3, 'half');
  const two = wf(scene, 3, 'two of');
  const prod = wf(scene, 3, 'nine times five', 1);
  const ans = wf(scene, 4, 'forty-five');
  return (
    <>
      <Plot pts={R} m={LEFTV} midLab={ml} innerFill={0.16} outlineOp={0.5} cornerLab={0.5}
        over={<>
          <VarCut cut={cut} nine={nine} reach={reach} reach2={reach2} five={five} two={two} />
          <Halo p={LEFTV(RM[0])} o={win(f, wf(scene, 1, 'six zero'), cut + 10)} />
          <Halo p={LEFTV(RM[2])} o={win(f, wf(scene, 1, 'six nine'), cut + 10)} />
        </>}
      />
      <Confetti x={1470} y={800} start={ans + 4} seed={5} />
      <Eq y={140} size={64} color={C.red} parts={[[<span key="t">Cut:</span>, nine], [T`9 \text{ long}`, nine]]} />
      <Eq y={245} size={64} parts={[[<span key="t">Each triangle:</span>, five], [T`5 \text{ wide}`, five]]} />
      <Eq y={350} size={64} parts={[[<span key="t">Each area:</span>, each], [T`9 \times 5 \div 2`, each]]} />
      <Eq y={455} size={64} parts={[[<span key="t">Both:</span>, two], [T`9 \times 5 =`, prod], [f < ans ? T`\textcolor{#ef4343}{?}` : T`\textcolor{#16a34a}{45}`, prod]]} />
      <Badge x={1470} y={700} text="45" start={ans} chime={lineEnd(scene, 4)} />
    </>
  );
};
/** The variant's cut: both widths are said at once, so the dashed reaches draw first and the two 5s land together. */
const VarCut: React.FC<{ cut: number; nine: number; reach: number; reach2: number; five: number; two: number }> = ({ cut, nine, reach, reach2, five, two }) => {
  const f = useCurrentFrame();
  const m = LEFTV;
  return (
    <>
      <Poly pts={[RM[0], RM[2], RM[3]].map(m)} color={VIO} fill={VIO} fillOpacity={0.3} width={0} opacity={ease(f, reach, 12) * (1 - ease(f, two, 12))} />
      <Poly pts={[RM[0], RM[2], RM[1]].map(m)} color={BLU} fill={BLU} fillOpacity={0.3} width={0} opacity={ease(f, reach2, 12) * (1 - ease(f, two, 12))} />
      <Poly pts={RM.map(m)} color={GRN} fill={GRN} fillOpacity={0.35} width={9} opacity={ease(f, two, 12)} />
      <Seg a={m(RM[0])} b={m(RM[2])} color={C.red} width={9} p={ease(f, cut, 18)} />
      <Seg a={m([6, 5])} b={m([1, 5])} color={VIO} width={7} dash="4 16" p={ease(f, reach, 14)} />
      <Seg a={m([6, 4])} b={m([11, 4])} color={BLU} width={7} dash="4 16" p={ease(f, reach2, 14)} />
      <Lbl p={m([6.55, 6.6])} text="9" color={C.red} size={60} opacity={ease(f, nine, 8)} />
      <Lbl p={m([3.6, 5.65])} text="5" color={VIO} size={60} opacity={ease(f, five, 8)} />
      <Lbl p={m([8.4, 4.65])} text="5" color={BLU} size={60} opacity={ease(f, five, 8)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = wf(scene, 1, 'draw');
  const t = Math.max(0, f - w0) / 24;
  const k = ease(f, w0, 20);
  // small swings around the plot's corners: always four-sided, never crossing itself
  const pts = Q.map((p, i): Pt => [p[0] + k * 0.9 * Math.sin(t + i * 1.7) + (i === 0 ? 0.6 * k : i === 1 ? -0.6 * k : 0), p[1] + k * (i < 2 ? 0.7 * (1 - Math.cos(t + i)) : 0.7 * Math.sin(t * 1.2 + i * 2.1) - 0.5)]);
  const half = wf(scene, 0, 'half');
  return (
    <>
      <Plot pts={pts} axes={false} cornerLab={0} innerFill={0.2 + 0.3 * ease(f, half, 10)} />
      <Card y={270} start={wf(scene, 0, 'midpoints')} h={330} size={64} color={GRN}>
        <div>Any four-sided shape:</div>
        <div style={{ ...fr, color: '#0a9a66', marginTop: 14, ...fadeUp(f, half) }}>inside = <Tex tex={T`\dfrac{1}{2}`} size={72} /> the area</div>
      </Card>
      <SignOff start={wf(scene, 1, 'see you')} text="See you on the grid!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-mid': Sol1Mid,
  'sol1-cut': Sol1Cut,
  sol2: Sol2,
  'sol2-box': Sol2Box,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How', 'Much', <span key="i" style={{ color: C.red }}>Inside?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 540, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: 'scale(0.7) translate(-105px, -90px)' }}>
        <Plot ask={ON} innerFill={0.4} />
      </div>
    </div>
  </ThumbFrame>
);
