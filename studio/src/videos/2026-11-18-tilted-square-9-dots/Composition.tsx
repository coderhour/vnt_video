import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-tilted-square-9-dots';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: dot (c, r), c = 0…6 left→right, r = 0…6 bottom→top; 100 px apart ----------
const mk = (ox: number, oy: number, u: number) => ([c, r]: Pt): Pt => [ox + u * c, oy - u * r];
const P = mk(220, 780, 100);

const Q: Pt[] = [[2, 1], [5, 2], [4, 5], [1, 4]];
const TWIN: Pt[] = [[4, 1], [1, 2], [2, 5], [5, 4]];
const INSIDE: Pt[] = range(3).flatMap((i) => range(3).map((j): Pt => [2 + j, 2 + i]));
const UNIT: Pt[] = [[2, 2], [3, 2], [3, 3], [2, 3]];
const UP2: Pt[] = [[2, 2], [4, 2], [4, 4], [2, 4]];
const MID2: Pt[] = [[3, 2], [4, 3], [3, 4], [2, 3]];
const T11 = MID2;
const T21: Pt[] = [[3, 1], [5, 2], [4, 4], [2, 3]];
const T22: Pt[] = [[3, 1], [5, 3], [3, 5], [1, 3]];
const T21IN: Pt[] = [[3, 2], [3, 3], [4, 2], [4, 3]];
const V: Pt[] = [[2, 0], [6, 2], [4, 6], [0, 4]];
const VMID: Pt[] = [[4, 1], [5, 4], [2, 5], [1, 2]];
const VIN: Pt[] = [[1, 3], [1, 4], [2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [4, 2], [4, 3], [4, 4], [4, 5], [5, 2], [5, 3]];
const QBOX: Pt[] = [[1, 1], [5, 1], [5, 5], [1, 5]];
const QTRI: Pt[][] = [[[1, 1], [2, 1], [1, 4]], [[2, 1], [5, 1], [5, 2]], [[5, 2], [5, 5], [4, 5]], [[4, 5], [1, 5], [1, 4]]];

const GREEN = C.primary;
const BLUE = C.blue;
const VIOLET = C.violet;
const RED = C.red;
const AMBER = C.amber;

const RULE = String.raw`\text{Area} = \text{inside} + \dfrac{\text{edge}}{2} - 1`;
const RULE_RED = String.raw`\text{Area} = \text{inside} + \dfrac{\text{edge}}{2} \mathbin{\textcolor{#ef4343}{-}} \textcolor{#ef4343}{1}`;

// ---------- building blocks ----------

type DotMark = { pts: Pt[]; color: string; from: number; step?: number; ring?: boolean; to?: number };

/** The 7×7 dot paper; marks light dots up (glow) or ring them. */
const Paper: React.FC<{ marks?: DotMark[] }> = ({ marks = [] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <g>
      {range(7).flatMap((r) =>
        range(7).map((c) => {
          const [cx, cy] = P([c, r]);
          const hits = marks.flatMap((m) => {
            const i = m.pts.findIndex((p) => p[0] === c && p[1] === r);
            if (i < 0) return [];
            const o = m.to === undefined ? 1 : 1 - ease(f, m.to, 8);
            return [{ m, s: pop(f, m.from + i * (m.step ?? 2), fps), o }];
          });
          return (
            <g key={`${c}-${r}`}>
              <circle cx={cx} cy={cy} r={9} fill={C.ink} />
              {hits.map((h, k) =>
                h.o <= 0 || h.s <= 0 ? null : h.m.ring ? (
                  <circle key={k} cx={cx} cy={cy} r={25} fill="none" stroke={h.m.color} strokeWidth={6} opacity={Math.min(1, h.s) * h.o} />
                ) : (
                  <g key={k} opacity={h.o}>
                    <circle cx={cx} cy={cy} r={24 * h.s} fill={h.m.color} opacity={0.22} />
                    <circle cx={cx} cy={cy} r={14 * h.s} fill={h.m.color} />
                  </g>
                ),
              )}
            </g>
          );
        }),
      )}
    </g>
  );
};

const SText: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ x, y, size = 40, color = C.ink, anchor = 'middle', opacity = 1, children }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={800} fontSize={size} textAnchor={anchor} dominantBaseline="middle" opacity={opacity}>
      {children}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity: number }> = ({ a, b, color, width = 8, opacity }) =>
  opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} />;

/** A shape drawn corner to corner, then a faint ghost, then gone. */
const Shape: React.FC<{ pts: Pt[]; color: string; from: number; ghost?: number; hide?: number; dashed?: boolean; fill?: boolean; width?: number; dur?: number; opacity?: number }> = ({ pts, color, from, ghost, hide, dashed, fill = true, width = 6, dur = 26, opacity = 1 }) => {
  const f = useCurrentFrame();
  const g = ghost === undefined ? 0 : ease(f, ghost, 10);
  const h = hide === undefined ? 0 : ease(f, hide, 6);
  return <Poly pts={pts.map(P)} color={color} fill={fill ? color : undefined} width={width} dashed={dashed} progress={ease(f, from, dur)} opacity={opacity * (1 - 0.8 * g) * (1 - h)} />;
};

/** Staircase for a side: `dx` across, then `dy` up, from dot a. */
const Stair: React.FC<{ a: Pt; dx: number; dy: number; from: number; to?: number }> = ({ a, dx, dy, from, to }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 8));
  const p0 = P(a);
  const p1 = P([a[0] + dx, a[1]]);
  const p2 = P([a[0] + dx, a[1] + dy]);
  return (
    <g opacity={o}>
      <Seg a={p0} b={p1} color={AMBER} width={9} opacity={1} />
      <Seg a={p1} b={p2} color={AMBER} width={9} opacity={1} />
      <SText x={(p0[0] + p1[0]) / 2} y={p0[1] + 44} size={34} color={AMBER}>{`${dx} across`}</SText>
      <SText x={p1[0] + 20} y={(p1[1] + p2[1]) / 2} size={32} color={AMBER} anchor="start">{`${dy} up`}</SText>
    </g>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, start, end, size = 58, color, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, w = 900, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>{children}</div>
  );
};

const QCard: React.FC<{ x: number; y: number; w?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 900, size = 46, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

const CHOICES = ['6', '7', '8', '9', '10'];

const Counter: React.FC<{ x?: number; y?: number; text: string; color?: string }> = ({ x = 940, y = 160, text, color = GREEN }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 84, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{text}</div>
);

const SqIcon: React.FC<{ pts: Pt[]; ox: number; oy: number; u: number; color: string; dashed?: boolean }> = ({ pts, ox, oy, u, color, dashed }) => (
  <Poly pts={pts.map(mk(ox, oy, u))} color={color} fill={color} width={5} dashed={dashed} />
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (k: number) => at(scene, 0, k);
  return (
    <>
      <Stage>
        <Shape pts={Q} color={GREEN} from={0} dur={22} />
        <Shape pts={TWIN} color={VIOLET} from={t(0.45)} dashed fill={false} width={7} dur={16} />
        <Paper marks={[{ pts: INSIDE, color: GREEN, from: 4, step: 2 }, { pts: Q, color: BLUE, from: 24, step: 3, ring: true }]} />
        <g opacity={ease(f, t(0.62), 12)}>
          <SqIcon pts={Q} ox={940 - 28} oy={720 + 28} u={28} color={GREEN} />
          <SText x={1100} y={616} size={80} color={C.muted}>=</SText>
          <SqIcon pts={TWIN} ox={1150 - 28} oy={720 + 28} u={28} color={VIOLET} dashed />
        </g>
      </Stage>
      <Text x={940} y={170} w={800} size={110} weight={900} color={GREEN} style={fadeUp(f, 6, 12)}>9 inside</Text>
      <Note x={940} y={330} start={26} size={54} color={BLUE}>none on the sides</Note>
      <Note x={1300} y={575} start={t(0.7)} size={62} color={VIOLET} w={500}>same area?</Note>
    </>
  );
};

const QUESTION = (scene: Scene0, opts: { marks: boolean }) => {
  const m = (i: number, k: number) => (opts.marks ? at(scene, i, k) : 99999);
  return (
    <>
      A square has its <Mark on={m(0, 0.2)}>corners on dots</Mark>. The dots are <Mark on={m(0, 0.6)}>1 unit apart</Mark>.{' '}
      <Mark on={m(1, 0.05)}>No other dots on its sides</Mark>, and <Mark on={m(1, 0.5)}>exactly 9 dots inside</Mark>. <Mark on={m(2, 0.05)}>What is its area?</Mark>
    </>
  );
};
type Scene0 = Parameters<SceneComponent>[0]['scene'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Poly pts={Q.map(P)} color={C.muted} dashed progress={1} opacity={0.45} width={6} />
        <Paper />
        <SText x={520} y={400} size={150} color={C.muted} opacity={0.5}>?</SText>
        <g opacity={ease(f, at(scene, 0, 0.5), 12)}>
          <path d="M 720 150 V 140 H 820 V 150" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <SText x={770} y={112} size={44}>1</SText>
        </g>
      </Stage>
      <QCard x={940} y={150} style={fadeUp(f, 0, 10)}>{QUESTION(scene, { marks: true })}</QCard>
      <Choices x={940} y={560} start={() => 4} items={CHOICES} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const sides = range(4).map((i) => [P(Q[i]), P(Q[(i + 1) % 4])] as [Pt, Pt]);
  return (
    <>
      <Stage>
        <Shape pts={Q} color={GREEN} from={0} dur={14} />
        {sides.map(([a, b], i) => {
          const s = t(0, 0.15 + i * 0.17);
          const p = ease(f, s, 10);
          return <Seg key={i} a={a} b={[a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]} color={AMBER} width={12} opacity={p > 0 ? 1 - ease(f, s + 28, 12) * 0.7 : 0} />;
        })}
        <Paper marks={[{ pts: Q, color: BLUE, from: t(0, 0.6), step: 4, ring: true }, { pts: INSIDE, color: GREEN, from: t(1, 0.1), step: 2 }]} />
      </Stage>
      <Note x={940} y={200} start={t(0, 0.6)} size={52} color={BLUE} w={900}>dots only at the 4 corners</Note>
      <Pill x={940} y={380} color={GREEN} style={{ opacity: ease(f, t(1, 0.1), 10), transform: `scale(${pop(f, t(1, 0.1), 30)})`, transformOrigin: '0 50%', fontSize: 56, padding: '14px 40px' }}>inside: 9</Pill>
      <Pill x={940} y={520} color={VIOLET} style={{ opacity: ease(f, t(1, 0.55), 10), transform: `scale(${pop(f, t(1, 0.55), 30)})`, transformOrigin: '0 50%', fontSize: 56, padding: '14px 40px' }}>goal: area = ?</Pill>
    </>
  );
};

const makePause = (prompt: React.ReactNode, choices: boolean, paper?: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{paper}<Paper marks={paper ? undefined : []} /></Stage>
      <QCard x={940} y={130} size={38} style={{ padding: '24px 44px', ...fadeUp(f, 4) }}>{prompt}</QCard>
      {choices && <Choices x={940} y={430} start={() => 0} items={CHOICES} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.6)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2300} y={1154} tick={TICK} />
      </div>
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const cntStart = t(6, 0.4);
  const STEP = 4;
  const k = Math.max(0, Math.min(9, Math.floor((f - cntStart) / STEP) + 1));
  const segs: [number, number, string][] = [
    [t(1, 0.5), t(2, 0), 'inside: 0'],
    [t(3, 0.7), t(4, 0), 'inside: 1'],
    [t(4, 0.6), t(5, 0), 'inside: 4'],
    [cntStart, 1e9, `inside: ${k}`],
  ];
  const seg = segs.find(([a, b]) => f >= a && f < b);
  return (
    <>
      <Stage>
        <Shape pts={UNIT} color={GREEN} from={t(1, 0.3)} ghost={t(2, 0.3)} hide={t(3, 0)} />
        <Shape pts={UP2} color={GREEN} from={t(2, 0.3)} ghost={t(3, 0)} hide={t(4, 0)} />
        <Shape pts={T11} color={VIOLET} from={t(3, 0.15)} ghost={t(4, 0)} hide={t(5, 0)} />
        <Shape pts={T21} color={VIOLET} from={t(4, 0.15)} ghost={t(5, 0)} hide={t(6, 0)} />
        <Shape pts={T22} color={VIOLET} from={t(5, 0.3)} ghost={t(6, 0)} hide={t(6, 0.15)} />
        <Shape pts={Q} color={GREEN} from={t(6, 0.05)} />
        <Stair a={[3, 2]} dx={1} dy={1} from={t(3, 0.15)} to={t(4, 0)} />
        <Stair a={[3, 1]} dx={2} dy={1} from={t(4, 0.15)} to={t(5, 0)} />
        <Stair a={[3, 1]} dx={2} dy={2} from={t(5, 0.3)} to={t(6, 0)} />
        <Stair a={[2, 1]} dx={3} dy={1} from={t(6, 0.05)} to={t(6, 0.3)} />
        <Paper
          marks={[
            { pts: MID2, color: RED, from: t(2, 0.5), step: 3, to: t(3, 0.1) },
            { pts: [[3, 3]], color: GREEN, from: t(3, 0.7), to: t(4, 0) },
            { pts: T21IN, color: GREEN, from: t(4, 0.6), to: t(5, 0) },
            { pts: [[4, 2]], color: RED, from: t(5, 0.5), to: t(6, 0) },
            { pts: INSIDE, color: GREEN, from: cntStart, step: STEP },
          ]}
        />
        <XMark at={P([4, 2])} size={46} opacity={ease(f, t(5, 0.55), 8) * (1 - ease(f, t(6, 0), 8))} />
        {range(9).map((i) => (
          <Sequence key={i} from={cntStart + i * STEP} durationInFrames={10} layout="none">
            <Audio src={TICK} volume={0.15} />
          </Sequence>
        ))}
      </Stage>
      {seg && <Counter text={seg[2]} />}
      <Note x={940} y={160} start={t(1, 0.3)} end={t(1, 0.5)} size={60} color={C.muted}>1 × 1</Note>
      <Note x={940} y={330} start={t(2, 0.5)} end={t(3, 0.3)} size={56} color={RED}>✗ dots on sides</Note>
      <Pill x={940} y={460} color={VIOLET} style={{ opacity: ease(f, t(2, 0.75), 10) * (1 - ease(f, t(3, 0.4), 8)), fontSize: 52 }}>↻ tilt it</Pill>
      <Note x={940} y={330} start={t(5, 0.55)} end={t(6, 0)} size={56} color={RED}>✗ dot in the middle of a side</Note>
      <Check x={940} y={290} start={t(6, 0.8)}>our square</Check>
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const triColors = [0, 1, 2, 3].map((i) => ease(f, t(2, 0.3 + i * 0.15), 10));
  const hl = ease(f, t(3, 0.05), 10) * (1 - ease(f, t(5, 0), 8));
  const sideHl = ease(f, t(5, 0.25), 12);
  const bot = P([1, 1])[1] + 46;
  const lab = ease(f, t(0, 0.45), 10) * (1 - ease(f, t(2, 0), 10));
  return (
    <>
      <Stage>
        <Shape pts={Q} color={GREEN} from={0} dur={1} />
        <Shape pts={QBOX} color={C.muted} from={t(0, 0.1)} fill={false} width={5} dur={30} />
        {QTRI.map((tri, i) => (
          <Poly key={i} pts={tri.map(P)} color={RED} fill={RED} fillOpacity={0.3} width={3} progress={triColors[i]} opacity={i === 1 ? 1 : 1 - 0.55 * hl} />
        ))}
        <Poly pts={QTRI[1].map(P)} color={RED} fill={RED} fillOpacity={0.45} width={7} progress={hl} />
        <Seg a={P([2, 1])} b={P([5, 2])} color={AMBER} width={12} opacity={sideHl * (1 - ease(f, t(6, 0), 10))} />
        <Paper marks={[{ pts: INSIDE, color: GREEN, from: 0, step: 0 }]} />
        <g opacity={lab}>
          <SText x={(P([1, 1])[0] + P([2, 1])[0]) / 2} y={bot} size={44} color={C.ink}>1</SText>
          <SText x={(P([2, 1])[0] + P([5, 1])[0]) / 2} y={bot} size={44} color={C.ink}>3</SText>
        </g>
        <g opacity={hl}>
          <SText x={(P([2, 1])[0] + P([5, 1])[0]) / 2} y={bot} size={44} color={C.red}>3</SText>
          <SText x={P([5, 1])[0] + 40} y={(P([5, 1])[1] + P([5, 2])[1]) / 2} size={44} color={C.red}>1</SText>
        </g>
        <g opacity={ease(f, t(5, 0.25), 10) * (1 - ease(f, t(6, 0), 10))}>
          <SText x={(P([2, 1])[0] + P([5, 1])[0]) / 2} y={bot} size={44} color={C.red}>3</SText>
          <SText x={P([5, 1])[0] + 40} y={(P([5, 1])[1] + P([5, 2])[1]) / 2} size={44} color={C.red}>1</SText>
        </g>
      </Stage>
      <TexRow x={940} y={160} tex={String.raw`3 + 1 = 4`} start={t(0, 0.5)} end={t(5, 0)} />
      <TexRow x={940} y={260} tex={String.raw`4 \times 4 = 16`} start={t(1, 0.4)} end={t(5, 0)} />
      <Note x={940} y={350} start={t(2, 0.3)} end={t(5, 0)} size={48} color={RED}>4 triangles</Note>
      <TexRow x={940} y={440} tex={String.raw`\dfrac{3 \times 1}{2} = 1.5`} start={t(3, 0.5)} end={t(5, 0)} />
      <TexRow x={940} y={620} tex={String.raw`4 \times 1.5 = 6`} start={t(4, 0.15)} end={t(5, 0)} />
      <TexRow x={940} y={720} tex={String.raw`16 - 6 = 10`} start={t(4, 0.45)} end={t(5, 0)} color={C.green} />
      <TexRow x={940} y={200} tex={String.raw`\text{area} = \text{side} \times \text{side}`} start={t(5, 0.3)} size={54} />
      <TexRow x={940} y={300} tex={String.raw`= 3^2 + 1^2`} start={t(5, 0.7)} size={54} />
      <TexRow x={940} y={400} tex={String.raw`= 9 + 1 = 10`} start={t(6, 0.2)} color={C.green} />
      <Check x={1420} y={405} start={t(6, 0.6)}>{''}</Check>
      <Confetti x={1700} y={540} start={at(scene, 4, 0.85)} seed={7} />
      <Answer x={1700} y={540} value="10" start={at(scene, 4, 0.85)} chime={CHIME} />
      <Pill x={1580} y={690} color={C.green} style={{ fontSize: 40, opacity: ease(f, t(4, 0.9), 10) }}>Choice E</Pill>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const redNow = f >= t(7, 0.1) && f < t(8, 0);
  const q = ease(f, t(4, 0), 14);
  const wedges = ease(f, t(6, 0.25), 14);
  const merge = ease(f, t(6, 0.55), 26);
  const WR = 62;
  const wedgePts = (c: Pt, a: Pt, b: Pt) => {
    const p = P(c);
    const da = [P(a)[0] - p[0], P(a)[1] - p[1]];
    const db = [P(b)[0] - p[0], P(b)[1] - p[1]];
    const ang = (d: number[]) => Math.atan2(d[1], d[0]);
    let a0 = ang(da);
    let a1 = ang(db);
    while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI;
    while (a0 - a1 > Math.PI) a0 -= 2 * Math.PI;
    const n = 14;
    const arc = range(n + 1).map((i): Pt => [p[0] + WR * Math.cos(a0 + ((a1 - a0) * i) / n), p[1] + WR * Math.sin(a0 + ((a1 - a0) * i) / n)]);
    return `M ${p[0]} ${p[1]} L ${arc.map((q2) => q2.join(' ')).join(' L ')} Z`;
  };
  const cn = [0, 1, 2, 3].map((i) => ({ c: Q[i], a: Q[(i + 1) % 4], b: Q[(i + 3) % 4] }));
  const CX = 1600;
  const CY = 620;
  const DR = 100;
  const quad = ['M 0 0 L 100 0 A 100 100 0 0 1 0 100 Z', 'M 0 0 L 0 100 A 100 100 0 0 1 -100 0 Z', 'M 0 0 L -100 0 A 100 100 0 0 1 0 -100 Z', 'M 0 0 L 0 -100 A 100 100 0 0 1 100 0 Z'];
  const dirs: Pt[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const k = (1 - merge) * 30;
  return (
    <>
      <Stage>
        <Shape pts={UNIT} color={GREEN} from={t(2, 0.5)} hide={t(4, 0)} dur={16} />
        <Shape pts={Q} color={GREEN} from={t(4, 0)} dur={14} opacity={1 - 0.6 * wedges} />
        <Shape pts={TWIN} color={VIOLET} from={t(8, 0.35)} dashed fill={false} width={7} dur={16} />
        <Paper
          marks={[
            { pts: UNIT, color: BLUE, from: t(2, 0.6), step: 3, ring: true, to: t(4, 0) },
            { pts: INSIDE, color: GREEN, from: t(4, 0.1), step: 2 },
            { pts: Q, color: BLUE, from: t(4, 0.6), step: 3, ring: true },
          ]}
        />
        {wedges > 0 && cn.map((w, i) => <path key={i} d={wedgePts(w.c, w.a, w.b)} fill={VIOLET} opacity={0.8 * wedges * (1 - ease(f, t(7, 0), 8))} />)}
        <g transform={`translate(${CX} ${CY})`} opacity={wedges * (1 - ease(f, t(7, 0), 8))}>
          {quad.map((d, i) => (
            <path key={i} d={d} fill={VIOLET} opacity={0.85} stroke={C.bg} strokeWidth={3} transform={`translate(${dirs[i][0] * k} ${dirs[i][1] * k}) scale(${DR / 100})`} />
          ))}
        </g>
      </Stage>
      <Note x={940} y={130} start={t(0, 0.2)} size={78} color={VIOLET} weight={900}>Pick's rule</Note>
      <TexRow x={940} y={250} tex={redNow ? RULE_RED : RULE} start={t(1, 0.45)} size={58} />
      <Note x={940} y={440} start={t(2, 0.6)} end={t(4, 0)} size={52} color={BLUE}>inside 0, edge 4</Note>
      <TexRow x={940} y={520} tex={String.raw`0 + \dfrac{4}{2} - 1 = 1`} start={t(3, 0.45)} end={t(4, 0)} />
      {f < t(4, 0) && <Check x={1560} y={540} start={t(3, 0.8)}>{''}</Check>}
      <Note x={940} y={420} start={t(4, 0.2)} end={t(6, 0)} size={56} color={GREEN}>inside 9</Note>
      <Note x={1260} y={420} start={t(4, 0.6)} end={t(6, 0)} size={56} color={BLUE}>edge 4</Note>
      <TexRow x={940} y={510} tex={String.raw`9 + \dfrac{4}{2} - 1`} start={t(5, 0.25)} end={t(6, 0)} />
      <TexRow x={940} y={640} tex={String.raw`= 9 + 2 - 1 = 10`} start={t(5, 0.6)} end={t(6, 0)} color={C.green} />
      <Note x={940} y={410} start={t(6, 0.1)} end={t(7, 0)} size={44} color={VIOLET}>each corner: a quarter inside</Note>
      <TexRow x={1180} y={710} tex={String.raw`4 \times \tfrac{1}{4} = 1`} start={t(6, 0.8)} end={t(7, 0)} size={54} />
      <TexRow x={940} y={450} tex={String.raw`\dfrac{4}{2} = 2`} start={t(7, 0.15)} end={t(8, 0)} />
      <TexRow x={940} y={610} tex={String.raw`2 - 1 = 1`} start={t(7, 0.45)} end={t(8, 0)} />
      <Note x={1300} y={625} start={t(7, 0.6)} end={t(8, 0)} size={48} color={RED}>take one back</Note>
      <Note x={940} y={450} start={t(8, 0.2)} end={t(9, 0.3)} size={80} color={C.green} weight={900}>ANY such square → 10</Note>
      <Pill x={940} y={450} color={C.muted} style={{ opacity: ease(f, t(9, 0.2), 10), fontSize: 46 }}>hard to measure</Pill>
      <Pill x={940} y={560} color={GREEN} style={{ opacity: ease(f, t(9, 0.5), 10), fontSize: 46 }}>easy to count</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const card = (i: number, label: string, children: React.ReactNode, end?: number, col = C.red) => {
    const s = t(i, 0);
    const o = ease(f, s, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
    if (o <= 0) return null;
    return (
      <div style={{ position: 'absolute', left: 940, top: 270, width: 900, height: 380, boxSizing: 'border-box', background: C.card, border: `5px solid ${col}`, borderRadius: 32, padding: '28px 44px', opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 24}px)`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div style={{ display: 'inline-block', background: col, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 46, fontWeight: 900, marginBottom: 30 }}>{label}</div>
        <div>{children}</div>
      </div>
    );
  };
  const strike = ease(f, t(0, 0.6), 14);
  return (
    <>
      <Stage>
        <Shape pts={Q} color={GREEN} from={0} dur={10} opacity={0.8} hide={t(5, 0)} />
        <Paper marks={[{ pts: INSIDE, color: GREEN, from: 0, step: 0, to: t(5, 0) }, { pts: Q, color: BLUE, from: t(2, 0.5), step: 4, ring: true, to: t(5, 0) }]} />
        {ease(f, t(2, 0.55), 10) > 0 && <SText x={760} y={730} size={38} color={BLUE} opacity={ease(f, t(2, 0.55), 10) * (1 - ease(f, t(3, 0), 10))}>4 corners</SText>}
        {/* habit card: unit square */}
        <g opacity={ease(f, t(5, 0.3), 12)}>
          <Poly pts={UNIT.map(P)} color={GREEN} fill={GREEN} width={7} />
        </g>
      </Stage>
      <TexRow x={940} y={150} tex={String.raw`9 + 2 - 1 = 10`} start={4} size={50} style={{ opacity: 0.3 }} />
      {card(0, 'D · 9', (
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex={String.raw`\text{area} = \text{inside} = 9`} size={56} />
          <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, borderRadius: 5, background: RED, width: `${strike * 105}%` }} />
        </div>
      ), t(1, 0))}
      {card(1, 'C · 8', (
        <>
          <Tex tex={String.raw`9 + \dfrac{\textcolor{#ef4343}{0}}{2} - 1 = 8`} size={58} />
          <div style={{ fontSize: 44, fontWeight: 800, color: RED, marginTop: 14 }}>zero edge dots?</div>
        </>
      ), t(2, 0.35))}
      {card(2, '✓ C · fix', (
        <>
          <Tex tex={String.raw`9 + \dfrac{\textcolor{#3c83f6}{4}}{2} - 1`} size={58} />
          <div style={{ fontSize: 44, fontWeight: 800, color: BLUE, marginTop: 14 }}>4 corners are edge dots</div>
        </>
      ), t(3, 0), BLUE)}
      {card(3, 'B · 7', <Tex tex={String.raw`9 \mathbin{\textcolor{#ef4343}{-}} 2 = 7`} size={64} />, t(4, 0))}
      {card(4, 'A · 6', <Tex tex={String.raw`9 \mathbin{\textcolor{#ef4343}{-}} 2 - 1 = 6`} size={64} />, t(5, 0))}
      <Note x={940} y={300} start={t(5, 0)} size={60} color={C.ink} w={900}>Test on a 1 × 1 square first</Note>
      <Note x={940} y={375} start={t(5, 0.3)} size={40} color={C.muted} w={900}>0 inside, 4 edge, true area 1</Note>
      {[['D', '0'], ['C', '−1'], ['B', '−2'], ['A', '−3']].map(([l, v], i) => (
        <TexRow key={l} x={940} y={470 + i * 95} tex={`\\text{${l}}: ${v} \\neq 1`} start={t(5, 0.5 + i * 0.1)} size={54} color={C.red} />
      ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Paper /></Stage>
      <QCard x={940} y={190} size={52} style={fadeUp(f, 0, 10)}>
        Corners on dots. Exactly <Mark on={at(scene, 0, 0.55)}>1 more dot</Mark> on each side.
        <div style={{ marginTop: 20, ...fadeUp(f, at(scene, 1, 0), 10), opacity: ease(f, at(scene, 1, 0), 10) }}>
          <Mark on={at(scene, 1, 0.1)}>17 dots inside.</Mark> Area = ?
        </div>
      </QCard>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const rowsOut = t(3, 0);
  const tri: Pt[] = [[2, 0], [6, 0], [6, 2]];
  const tri5 = ease(f, t(4, 0.1), 14);
  const ic = mk(1640, 380, 30);
  return (
    <>
      <Stage>
        <Shape pts={V} color={VIOLET} from={t(3, 0.1)} dur={40} />
        <Poly pts={tri.map(P)} color={RED} fill={RED} fillOpacity={0.3} width={6} progress={tri5} />
        <Paper
          marks={[
            { pts: VIN, color: GREEN, from: t(3, 0.35), step: 2 },
            { pts: VMID, color: VIOLET, from: t(3, 0.55), step: 3 },
          ]}
        />
        <Stair a={[2, 0]} dx={4} dy={2} from={t(3, 0.6)} to={t(4, 0)} />
        <g opacity={ease(f, t(0, 0.2), 10) * (1 - ease(f, rowsOut, 10))}>
          <Poly pts={V.map(ic)} color={VIOLET} fill={VIOLET} width={4} />
          {V.map((p, i) => <circle key={`c${i}`} cx={ic(p)[0]} cy={ic(p)[1]} r={9} fill={BLUE} opacity={ease(f, t(0, 0.35), 8)} />)}
          {VMID.map((p, i) => <circle key={`m${i}`} cx={ic(p)[0]} cy={ic(p)[1]} r={9} fill={VIOLET} stroke="#fff" strokeWidth={3} opacity={ease(f, t(0, 0.65), 8)} />)}
        </g>
        <g opacity={tri5}>
          <SText x={(P([2, 0])[0] + P([6, 0])[0]) / 2} y={P([2, 0])[1] + 44} size={40} color={C.red}>4</SText>
          <SText x={P([6, 0])[0] + 34} y={(P([6, 0])[1] + P([6, 2])[1]) / 2} size={40} color={C.red}>2</SText>
        </g>
      </Stage>
      <TexRow x={940} y={170} tex={String.raw`\text{edge} = 4 + 4 = 8`} start={t(0, 0.25)} end={rowsOut} />
      <Pill x={940} y={290} color={BLUE} style={{ opacity: ease(f, t(0, 0.35), 10) * (1 - ease(f, rowsOut, 10)), fontSize: 38 }}>4 corners</Pill>
      <Pill x={1200} y={290} color={VIOLET} style={{ opacity: ease(f, t(0, 0.65), 10) * (1 - ease(f, rowsOut, 10)), fontSize: 38 }}>4 side dots</Pill>
      <TexRow x={940} y={400} tex={String.raw`17 + \dfrac{8}{2} - 1`} start={t(1, 0.25)} end={rowsOut} />
      <TexRow x={940} y={530} tex={String.raw`= 17 + 4 - 1 = 20`} start={t(2, 0.15)} end={rowsOut} color={C.green} />
      <TexRow x={940} y={470} tex={String.raw`4^2 + 2^2 = 16 + 4 = 20`} start={t(4, 0.35)} size={56} color={C.ink} />
      <Check x={1640} y={470} start={t(4, 0.8)}>{''}</Check>
      <Confetti x={1730} y={700} start={t(2, 0.85)} seed={11} />
      <Answer x={1730} y={700} value="20" start={t(2, 0.85)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  return (
    <>
      <Stage>
        <Shape pts={Q} color={GREEN} from={0} dur={14} />
        <Paper marks={[{ pts: INSIDE, color: GREEN, from: 2, step: 2 }, { pts: Q, color: BLUE, from: t(1, 0.1), step: 4, ring: true }]} />
      </Stage>
      <QCard x={940} y={170} style={fadeUp(f, 4, 12)}>
        <div style={{ fontSize: 44, fontWeight: 800, marginBottom: 16 }}>Straight sides, corners on dots:</div>
        <Tex tex={RULE} size={54} />
      </QCard>
      <Note x={940} y={470} start={t(1, 0.15)} size={52} color={BLUE}>corners = edge dots</Note>
      <SignOff start={t(2, 0.1)} text="Test Pick's rule yourself!" />
    </>
  );
};

const QSHORT = <>A square has its corners on dots. The dots are 1 unit apart. No other dots on its sides, and exactly 9 dots inside. What is its area?</>;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(QSHORT, true, <Poly pts={Q.map(P)} color={C.muted} dashed progress={1} opacity={0.45} width={6} />),
  sol1: Sol1,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(<>Corners on dots. Exactly 1 more dot on each side. 17 dots inside. What is its area?</>, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question square on dot paper with its 9 inside dots glowing. No answer, no numbers beyond the hook.
const TG = mk(70, 590, 90);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<div>9 Dots</div>, <div>Inside.</div>, <div style={{ color: C.red }}>Area?</div>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={Q.map(TG)} color={GREEN} fill={GREEN} fillOpacity={0.2} width={12} progress={1} />
      {range(7).flatMap((r) =>
        range(7).map((c) => {
          const [cx, cy] = TG([c, r]);
          const inside = INSIDE.some((p) => p[0] === c && p[1] === r);
          return inside ? (
            <g key={`${c}-${r}`}>
              <circle cx={cx} cy={cy} r={26} fill={GREEN} opacity={0.25} />
              <circle cx={cx} cy={cy} r={16} fill={GREEN} />
            </g>
          ) : (
            <circle key={`${c}-${r}`} cx={cx} cy={cy} r={11} fill={C.ink} />
          );
        }),
      )}
    </svg>
  </ThumbFrame>
);
