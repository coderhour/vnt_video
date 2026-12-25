import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-nine-dots-triangle-shapes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ORANGE = C.amber;
const VIO = C.violet;
const GREEN = C.green;
const RED = C.red;
const INK = C.ink;

// ---------- board: dot (x, y) -> px (220 + 220x, 700 - 220y), y up ----------
const U = 220;
const P = (p: Pt): Pt => [220 + U * p[0], 700 - U * p[1]];
const d2 = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const tagOf = (a: Pt, b: Pt, c: Pt) => [d2(a, b), d2(b, c), d2(a, c)].sort((x, y) => x - y);
const tagS = (t: number[]) => t.join(' · ');
const cross = (a: Pt, b: Pt, c: Pt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const same = (a: Pt, b: Pt) => a[0] === b[0] && a[1] === b[1];
const ALL: Pt[] = [0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => [x, y] as Pt));
type Tri3 = [Pt, Pt, Pt];

// The eight shapes, in the order the shelf fills (tags are computed from the corners).
const SHAPES: Tri3[] = [
  [[0, 0], [1, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 1]],
  [[0, 0], [1, 0], [0, 2]],
  [[0, 0], [1, 0], [2, 2]],
  [[0, 0], [1, 1], [2, 0]],
  [[1, 0], [0, 1], [2, 2]],
  [[0, 0], [2, 0], [0, 2]],
  [[0, 0], [2, 0], [1, 2]],
];
const TAGS = SHAPES.map((s) => tagS(tagOf(...s)));

const Dot: React.FC<{ p: Pt; r?: number; color?: string; o?: number }> = ({ p, r = 13, color = INK, o = 1 }) => <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />;

const Board: React.FC<{ r?: number; grey?: Pt[]; o?: number }> = ({ r = 13, grey = [], o = 1 }) => (
  <g opacity={o}>
    {ALL.map((p) => {
      const g = grey.some((q) => same(q, p));
      return <Dot key={p.join()} p={P(p)} r={r} color={g ? '#c5c9d3' : INK} />;
    })}
  </g>
);

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 12, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Ring: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = GREEN, o = 1, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Triangle in dot coordinates. */
const Tri: React.FC<{ t: Tri3; color?: string; o?: number; dashed?: boolean; w?: number; fill?: string }> = ({ t, color = VIO, o = 1, dashed, w = 9, fill = VIO }) => (
  <Poly pts={t.map(P)} color={color} width={w} fill={fill} fillOpacity={0.16} opacity={o} dashed={dashed} />
);

const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {range(n).map((i) => {
        const c = (i - (n - 1) / 2) * 16;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 20} y1={cy + ux * 20} x2={cx + uy * 20} y2={cy - ux * 20} />;
      })}
    </g>
  );
};

// ---------- html pieces ----------
const TagPill: React.FC<{ tag: string; x: number; y: number; color?: string; size?: number; o?: number; style?: React.CSSProperties }> = ({ tag, x, y, color = VIO, size = 46, o = 1, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{tag}</div>
);

const Heading: React.FC<{ f: number; start: number; children: React.ReactNode; y?: number }> = ({ f, start, children, y = 96 }) => (
  <Text x={860} y={y} w={800} size={52} weight={900} color={VIO} style={fadeUp(f, start)}>
    {children}
  </Text>
);

const SideHead: React.FC<{ f: number; start: number; y?: number; x?: number }> = ({ f, start, y = 165, x = 860 }) => (
  <Text x={x} y={y} w={600} size={40} weight={800} color={C.muted} style={fadeUp(f, start)}>
    side length²
  </Text>
);

const Card: React.FC<{ x: number; y: number; w: number; color?: string; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, color = C.line, o = 1, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

// ---------- shelf: the shapes found so far ----------
const SHELF_X = 860;
const SHELF_Y = 178;
const Shelf: React.FC<{ f: number; appear: number[]; tint?: { at: number; colors: string[] }; hi?: { at: number; idx: number[] } }> = ({ f, appear, tint, hi }) => (
  <>
    {SHAPES.map((s, i) => {
      const t = appear[i];
      if (!(t < 1e8)) return null;
      const sc = t < 0 ? 1 : pop(f, t);
      if (sc <= 0) return null;
      const k = 56;
      const pts = s.map((p) => [24 + p[0] * k, 124 - p[1] * k] as Pt);
      const tc = tint && f >= tint.at ? tint.colors[i] : undefined;
      const flash = hi && hi.idx.includes(i) ? ease(f, hi.at, 6) * (1 - ease(f, hi.at + 22, 8)) : 0;
      return (
        <div key={i} style={{ position: 'absolute', left: SHELF_X + (i % 4) * 250, top: SHELF_Y + Math.floor(i / 4) * 225, width: 230, transform: `scale(${sc})`, textAlign: 'center' }}>
          <svg width={230} height={140} viewBox="0 0 230 140" style={{ display: 'block', background: flash > 0 ? `rgba(33,196,93,${0.25 * flash})` : 'transparent', borderRadius: 20, outline: tc ? `6px solid ${tc}` : undefined }}>
            <g transform="translate(34 0)">
              <Poly pts={pts} color={VIO} width={6} fill={VIO} fillOpacity={0.16} />
            </g>
          </svg>
          <div style={{ display: 'inline-block', marginTop: 6, background: C.card, border: `4px solid ${tc ?? VIO}`, borderRadius: 999, padding: '2px 10px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{TAGS[i]}</div>
        </div>
      );
    })}
  </>
);

// ---------- "try a third dot" machinery ----------
type Step = { t: number; side?: [Pt, Pt] | null; c?: Pt; rings?: Pt[]; note?: string };

const stateAt = (steps: Step[], f: number) => {
  let side: [Pt, Pt] | null = null;
  let cur: Step | undefined;
  let idx = -1;
  steps.forEach((s, i) => {
    if (s.t > f) return;
    if (s.side !== undefined) side = s.side;
    cur = s;
    idx = i;
  });
  return { side: side as [Pt, Pt] | null, cur, idx };
};

type Verdict = { kind: 'line' | 'small' | 'ok'; tag: string };
const judge = (side: [Pt, Pt], c: Pt, minOk: number): Verdict => {
  if (cross(side[0], side[1], c) === 0) return { kind: 'line', tag: '' };
  const tg = tagOf(side[0], side[1], c);
  return { kind: tg[0] < minOk ? 'small' : 'ok', tag: tagS(tg) };
};

/** Verdicts for every step that tries a dot (side carried forward). */
const verdicts = (steps: Step[], minOk: number) => {
  let side: [Pt, Pt] | null = null;
  return steps.map((s) => {
    if (s.side !== undefined) side = s.side;
    return s.c && side ? judge(side, s.c, minOk) : null;
  });
};

const shelfAppear = (steps: Step[], known: number, minOk: number): number[] => {
  const v = verdicts(steps, minOk);
  return TAGS.map((tag, i) => {
    if (i < known) return -100;
    const k = v.findIndex((x) => x && x.kind === 'ok' && x.tag === tag);
    return k < 0 ? 1e9 : steps[k].t + 12;
  });
};

const TryFig: React.FC<{ f: number; steps: Step[]; minOk: number }> = ({ f, steps, minOk }) => {
  const { side, cur } = stateAt(steps, f);
  if (!side) return null;
  const [a, b] = side.map(P);
  const c = cur?.c;
  const v = c ? judge(side, c, minOk) : null;
  const o = cur ? ease(f, cur.t, 6) : 1;
  return (
    <>
      {v && c && v.kind !== 'line' && <Tri t={[side[0], side[1], c]} o={v.kind === 'ok' ? o : 0.35 * o} color={v.kind === 'ok' ? VIO : C.muted} fill={v.kind === 'ok' ? VIO : C.muted} />}
      {v && c && v.kind === 'line' && (() => {
        const pts = [side[0], side[1], c].map(P).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
        return <Seg a={pts[0]} b={pts[2]} color={RED} w={8} o={0.6 * o} dash="4 14" />;
      })()}
      <Seg a={a} b={b} color={ORANGE} w={16} />
      {cur?.rings?.map((p) => <Ring key={p.join()} p={P(p)} o={ease(f, cur.t, 8)} />)}
      {c && v && v.kind === 'ok' && <Ring p={P(c)} o={o} />}
      {c && v && v.kind !== 'ok' && <XMark at={P(c)} opacity={o} />}
    </>
  );
};

const TryPill: React.FC<{ f: number; steps: Step[]; minOk: number; known: number; x?: number; y?: number }> = ({ f, steps, minOk, known, x = 860, y = 680 }) => {
  const { cur, idx } = stateAt(steps, f);
  const v = verdicts(steps, minOk);
  if (!cur || !cur.c || !v[idx]) return null;
  const vd = v[idx]!;
  const o = ease(f, cur.t, 6);
  if (vd.kind !== 'ok') return <TagPill tag={`✗ ${cur.note ?? (vd.kind === 'line' ? 'a straight line' : 'a side is too short')}`} x={x} y={y} color={RED} size={40} o={o} />;
  const seenBefore = TAGS.indexOf(vd.tag) < known || v.slice(0, idx).some((q) => q && q.kind === 'ok' && q.tag === vd.tag);
  return (
    <>
      <TagPill tag={vd.tag} x={x} y={y} o={o} />
      <Text x={x + 340} y={y + 6} w={400} size={44} weight={900} color={seenBefore ? ORANGE : GREEN} style={{ opacity: o }}>
        {seenBefore ? 'same!' : 'new!'}
      </Text>
    </>
  );
};

type TryProps = { scene: Scene; steps: Step[]; known: number; minOk?: number; heading: string; svg?: React.ReactNode; children?: React.ReactNode; shelf?: boolean; pill?: boolean; board?: boolean };
const TryScene: React.FC<TryProps> = ({ scene, steps, known, minOk = 0, heading, svg, children, shelf = true, pill = true, board = true }) => {
  const f = useCurrentFrame();
  const appear = shelfAppear(steps, known, minOk);
  return (
    <>
      <Stage>
        {board && <TryFig f={f} steps={steps} minOk={minOk} />}
        {board && <Board />}
        {svg}
      </Stage>
      <Heading f={f} start={at(scene, 0, 0.05)}>{heading}</Heading>
      <SideHead f={f} start={at(scene, 0, 0.5)} x={1420} y={108} />
      {shelf && <Shelf f={f} appear={appear} />}
      {pill && <TryPill f={f} steps={steps} minOk={minOk} known={known} />}
      {children}
    </>
  );
};
// extra shelf options need a custom shelf, so the sol1-four scene draws its own Shelf via `shelf={false}`.

const rest = (...skip: Pt[]) => ALL.filter((p) => !skip.some((q) => same(p, q)));

// ---------- scenes ----------
const SQUARES: Pt[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
const PLACES: Tri3[] = range(4).flatMap((omit) =>
  SQUARES.map((s) => {
    const cs: Pt[] = [[s[0], s[1]], [s[0] + 1, s[1]], [s[0] + 1, s[1] + 1], [s[0], s[1] + 1]];
    return cs.filter((_, i) => i !== omit) as Tri3;
  }),
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const idx = Math.min(9, Math.max(-1, Math.floor((f - 8) / 15)));
  const stamp = pop(f, at(scene, 1, 0.15));
  return (
    <>
      <Stage>
        {range(Math.max(0, idx)).map((k) => <Tri key={k} t={PLACES[k]} o={0.22} w={6} />)}
        {idx >= 0 && <Tri t={PLACES[idx]} />}
        <Board />
      </Stage>
      <Text x={860} y={190} w={900} size={190} weight={900} color={VIO} style={fadeUp(f, at(scene, 0, 0.35))}>
        76
      </Text>
      <Text x={1150} y={265} w={700} size={80} weight={800} style={fadeUp(f, at(scene, 0, 0.35))}>
        triangles
      </Text>
      <Text x={860} y={470} w={950} size={84} weight={900} style={fadeUp(f, at(scene, 0, 0.75))}>
        answer = 76?
      </Text>
      {stamp > 0 && (
        <div style={{ position: 'absolute', left: 1240, top: 440, transform: `rotate(-10deg) scale(${stamp})`, border: `10px solid ${RED}`, color: RED, borderRadius: 24, padding: '4px 36px', fontSize: 110, fontWeight: 900, background: 'rgba(255,255,255,0.9)' }}>
          TRAP
        </div>
      )}
    </>
  );
};

const QUESTION = 'The 9 points (x, y) with x and y each in {0, 1, 2} are marked. ';
const CHOICES = ['8', '11', '35', '76', '84'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulseK = 1 + 0.55 * ease(f, at(scene, 1, 0.2), 8) * (1 - ease(f, at(scene, 1, 0.6), 10));
  const lab = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Stage>
        <Board r={13 * pulseK} />
        {[0, 1, 2].map((i) => <Lbl key={`x${i}`} p={P([i, 0]).map((v, k) => (k === 1 ? v + 62 : v)) as Pt} text={String(i)} color={VIO} o={lab} />)}
        {[0, 1, 2].map((i) => <Lbl key={`y${i}`} p={P([0, i]).map((v, k) => (k === 0 ? v - 62 : v)) as Pt} text={String(i)} color={ORANGE} o={lab} />)}
        <Lbl p={[P([2, 0])[0] + 70, P([2, 0])[1] + 62]} text="x" color={VIO} o={lab} />
        <Lbl p={[P([0, 2])[0] - 62, P([0, 2])[1] - 62]} text="y" color={ORANGE} o={lab} />
      </Stage>
      <Card x={860} y={140} w={1000} o={ease(f, 4, 10)} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.36 }}>
        {QUESTION}
        <Mark on={at(scene, 2, 0.3)}>Two triangles count as the same if they have the same shape and size (one can be moved, turned or flipped onto the other).</Mark>{' '}
        <Mark on={at(scene, 3, 0.05)}>How many different triangles</Mark> have all three corners among the marked points?
      </Card>
      <Choices x={860} y={700} start={(i) => at(scene, 3, 0.55) + i * 7} items={CHOICES} />
    </>
  );
};

const PP: Tri3 = [[0, 0], [1, 0], [2, 1]];
const QQ: Tri3 = [[2, 2], [1, 2], [0, 1]];
const MM: Tri3 = [[2, 0], [1, 0], [0, 1]];

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [cx, cy] = P([1, 1]);
  const p0 = ease(f, at(scene, 0, 0.35), 55);
  const rot = 180 * (1 - p0);
  const lift = 1 + 0.07 * Math.sin(Math.PI * p0);
  const fl = ease(f, at(scene, 1, 0.3), 45);
  const sx = -1 + 2 * fl;
  const l1 = f >= at(scene, 1, 0);
  const done0 = ease(f, at(scene, 0, 0.85), 8);
  return (
    <>
      <Stage>
        <Tri t={PP} />
        {!l1 && <Tri t={QQ} color={ORANGE} fill={ORANGE} o={0.45} dashed />}
        {l1 && <Tri t={MM} color={ORANGE} fill={ORANGE} o={0.45} dashed />}
        {!l1 && (
          <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${lift}) translate(${-cx} ${-cy})`} opacity={0.85}>
            <Tri t={PP} color={ORANGE} fill={ORANGE} />
          </g>
        )}
        {l1 && (
          <g transform={`translate(${cx} 0) scale(${sx} ${lift}) translate(${-cx} 0)`} opacity={0.85}>
            <Tri t={PP} color={ORANGE} fill={ORANGE} />
          </g>
        )}
        <Board />
      </Stage>
      {!l1 && (
        <Text x={880} y={230} w={900} size={64} weight={800} style={fadeUp(f, at(scene, 0, 0.3))}>
          turn it, slide it
        </Text>
      )}
      {!l1 && (
        <Text x={880} y={340} w={900} size={110} weight={900} color={GREEN} style={{ opacity: done0 }}>
          = 1 triangle
        </Text>
      )}
      {l1 && (
        <Text x={880} y={230} w={900} size={64} weight={800} style={fadeUp(f, at(scene, 1, 0.1))}>
          flip it over
        </Text>
      )}
      {l1 && (
        <Text x={880} y={340} w={950} size={84} weight={900} color={VIO} style={fadeUp(f, at(scene, 1, 0.55))}>
          shapes, not places
        </Text>
      )}
    </>
  );
};

const PauseBoard: React.FC<{ prompt: string; children: React.ReactNode }> = ({ prompt, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={860} y={120} w={500} size={48} weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {children}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Board />
    </Stage>
    <PauseBoard prompt="How many different triangles?">
      <Choices x={860} y={730} start={(i) => 4 + i * 3} items={CHOICES} />
      <Countdown scene={scene} seconds={5} x={1620} y={470} tick={TICK} />
    </PauseBoard>
  </>
);

// ---- solution 1: tags ----
const TABLE = ['1^2 = 1', '2^2 = 4', '1^2 + 1^2 = 2', '2^2 + 1^2 = 5', '2^2 + 2^2 = 8'];

const SolTag: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAt = [at(scene, 2, 0.1), at(scene, 2, 0.55), at(scene, 3, 0.15), at(scene, 4, 0.1), at(scene, 4, 0.5)];
  const L5 = at(scene, 5, 0);
  type S = { t0: number; t1: number; a: Pt; b: Pt; legs?: Pt };
  const segs: S[] = [
    { t0: rowAt[0] - 8, t1: rowAt[1] - 8, a: [0, 0], b: [1, 0] },
    { t0: rowAt[1] - 8, t1: at(scene, 3, 0), a: [0, 0], b: [2, 0] },
    { t0: at(scene, 3, 0), t1: at(scene, 4, 0), a: [0, 0], b: [1, 1], legs: [1, 0] },
    { t0: at(scene, 4, 0), t1: rowAt[4] - 8, a: [0, 0], b: [2, 1], legs: [2, 0] },
    { t0: rowAt[4] - 8, t1: L5, a: [0, 0], b: [2, 2], legs: [2, 0] },
  ];
  const l0 = f < at(scene, 1, 0);
  const l5 = f >= L5;
  const tri = ease(f, at(scene, 5, 0.3), 12);
  const lbl = (p: Pt, q: Pt, t: string, o: number) => <Lbl p={away(P(p), P(q), P([1, 0.4]), 44)} text={t} color={VIO} o={o} />;
  return (
    <>
      <Stage>
        {l0 && (
          <>
            <Tri t={PP} o={ease(f, 4, 10)} />
            <Tri t={QQ} color={ORANGE} fill={ORANGE} o={ease(f, 4, 10)} />
            <Ticks p={P([0, 0])} q={P([1, 0])} n={1} color={INK} o={ease(f, at(scene, 0, 0.3), 8)} />
            <Ticks p={P([1, 0])} q={P([2, 1])} n={2} color={INK} o={ease(f, at(scene, 0, 0.45), 8)} />
            <Ticks p={P([0, 0])} q={P([2, 1])} n={3} color={INK} o={ease(f, at(scene, 0, 0.6), 8)} />
            <Ticks p={P([2, 2])} q={P([1, 2])} n={1} color={INK} o={ease(f, at(scene, 0, 0.3), 8)} />
            <Ticks p={P([1, 2])} q={P([0, 1])} n={2} color={INK} o={ease(f, at(scene, 0, 0.45), 8)} />
            <Ticks p={P([2, 2])} q={P([0, 1])} n={3} color={INK} o={ease(f, at(scene, 0, 0.6), 8)} />
          </>
        )}
        {segs.map((s, i) => {
          if (f < s.t0 || f >= s.t1) return null;
          const o = ease(f, s.t0, 8);
          return (
            <g key={i}>
              {s.legs && <Seg a={P(s.a)} b={P(s.legs)} color={INK} w={7} o={o} dash="3 14" />}
              {s.legs && <Seg a={P(s.legs)} b={P(s.b)} color={INK} w={7} o={o} dash="3 14" />}
              <Seg a={P(s.a)} b={P(s.b)} color={ORANGE} w={16} o={o} />
            </g>
          );
        })}
        {l5 && (
          <>
            <Tri t={PP} o={tri} />
            {lbl([0, 0], [1, 0], '1', tri)}
            {lbl([1, 0], [2, 1], '2', tri)}
            {lbl([0, 0], [2, 1], '5', tri)}
          </>
        )}
        <Board />
      </Stage>
      {l0 && (
        <Text x={860} y={240} w={950} size={64} weight={900} color={VIO} style={fadeUp(f, at(scene, 0, 0.7))}>
          3 sides match → same triangle
        </Text>
      )}
      <SideHead f={f} start={at(scene, 1, 0.1)} y={110} />
      {TABLE.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 860, top: 185 + i * 88, whiteSpace: 'nowrap', ...fadeUp(f, rowAt[i]) }}>
          <Tex tex={t} size={58} color={INK} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 860, top: 650, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.1)) }}>
        <Tex tex={'1,\\; 2,\\; 4,\\; 5,\\; 8'} size={70} color={VIO} />
      </div>
      <TagPill tag="1 · 2 · 5" x={1380} y={310} size={58} o={ease(f, at(scene, 5, 0.65), 10)} />
      <Text x={1380} y={250} w={400} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 5, 0.65), 10) }}>
        the tag
      </Text>
    </>
  );
};

const mk = (t: number, c: Pt, note?: string): Step => ({ t, c, note });

const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S1: [Pt, Pt] = [[0, 0], [1, 0]];
  const S2: [Pt, Pt] = [[1, 0], [1, 1]];
  const steps: Step[] = [
    { t: at(scene, 1, 0.08), side: S1, rings: rest(...S1) },
    mk(at(scene, 2, 0.2), [2, 0]),
    mk(at(scene, 3, 0.04), [0, 1]),
    mk(at(scene, 3, 0.3), [1, 1]),
    mk(at(scene, 3, 0.65), [2, 1]),
    mk(at(scene, 4, 0.04), [0, 2]),
    mk(at(scene, 4, 0.3), [1, 2]),
    mk(at(scene, 4, 0.65), [2, 2]),
    { t: at(scene, 5, 0.03), side: S2, c: [0, 0] },
    mk(at(scene, 5, 0.18), [2, 0]),
    mk(at(scene, 5, 0.31), [0, 1]),
    mk(at(scene, 5, 0.44), [2, 1]),
    mk(at(scene, 5, 0.57), [0, 2]),
    mk(at(scene, 5, 0.7), [2, 2]),
    mk(at(scene, 5, 0.83), [1, 2]),
  ];
  const appear = shelfAppear(steps, 0, 0);
  return (
    <TryScene scene={scene} steps={steps} known={0} heading="smallest number: 1" shelf={false}>
      <Shelf f={f} appear={appear} hi={{ at: at(scene, 5, 0.1), idx: [0, 1] }} />
      <Text x={860} y={730} w={1000} size={38} weight={700} color={C.muted} style={{ opacity: ease(f, at(scene, 1, 0.5), 10) * (1 - ease(f, at(scene, 2, 0.1), 10)) }}>
        any other outside step looks the same after a turn or flip of the grid
      </Text>
      <Text x={1380} y={680} w={500} size={56} weight={900} color={VIO} style={fadeUp(f, at(scene, 5, 0.9))}>
        4 so far
      </Text>
    </TryScene>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A: [Pt, Pt] = [[0, 0], [1, 1]];
  const B: [Pt, Pt] = [[1, 0], [0, 1]];
  const steps: Step[] = [
    { t: at(scene, 1, 0.03), side: A },
    mk(at(scene, 1, 0.1), [1, 0], '1 step from the middle'),
    mk(at(scene, 1, 0.22), [0, 1], '1 step from the middle'),
    mk(at(scene, 1, 0.34), [2, 1], '1 step from the middle'),
    mk(at(scene, 1, 0.46), [1, 2], '1 step from the middle'),
    mk(at(scene, 1, 0.58), [2, 2]),
    mk(at(scene, 1, 0.72), [2, 0]),
    mk(at(scene, 1, 0.86), [0, 2]),
    { t: at(scene, 2, 0.03), side: B, c: [0, 0], note: '1 step away' },
    mk(at(scene, 2, 0.14), [1, 1], '1 step away'),
    mk(at(scene, 2, 0.25), [2, 0], '1 step away'),
    mk(at(scene, 2, 0.36), [0, 2], '1 step away'),
    mk(at(scene, 2, 0.5), [2, 1]),
    mk(at(scene, 2, 0.64), [1, 2]),
    mk(at(scene, 2, 0.8), [2, 2]),
  ];
  const pair = ease(f, at(scene, 0, 0.45), 8) * (1 - ease(f, at(scene, 0, 0.95), 8));
  const m = [P([0.5, 0])[0], P([0.5, 0])[1]] as Pt;
  return (
    <TryScene
      scene={scene}
      steps={steps}
      known={4}
      minOk={2}
      heading="smallest number: 2"
      svg={
        <>
          <Seg a={P([0, 0])} b={P([1, 0])} color={RED} w={14} o={pair} />
          <XMark at={m} opacity={pair} />
        </>
      }
    >
      <Text x={1380} y={680} w={500} size={64} weight={900} color={VIO} style={fadeUp(f, at(scene, 3, 0.1))}>
        <Tex tex="4 + 2 = 6" size={64} color={VIO} />
      </Text>
    </TryScene>
  );
};

const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A: [Pt, Pt] = [[1, 0], [1, 2]];
  const B: [Pt, Pt] = [[0, 0], [2, 0]];
  const far: Pt[] = [[0, 2], [1, 2], [2, 2]];
  const steps: Step[] = [
    { t: at(scene, 1, 0.03), side: A },
    mk(at(scene, 1, 0.08), [1, 1]),
    mk(at(scene, 1, 0.2), [0, 0], 'too close to one end'),
    mk(at(scene, 1, 0.3), [2, 0], 'too close to one end'),
    mk(at(scene, 1, 0.4), [0, 1], 'too close to one end'),
    mk(at(scene, 1, 0.5), [2, 1], 'too close to one end'),
    mk(at(scene, 1, 0.6), [0, 2], 'too close to one end'),
    mk(at(scene, 1, 0.7), [2, 2], 'too close to one end'),
    { t: at(scene, 2, 0.03), side: B },
    mk(at(scene, 2, 0.08), [1, 0]),
    mk(at(scene, 2, 0.2), [0, 1], 'too close'),
    mk(at(scene, 2, 0.3), [1, 1], 'too close'),
    mk(at(scene, 2, 0.4), [2, 1], 'too close'),
    { t: at(scene, 2, 0.6), rings: far },
    mk(at(scene, 3, 0.05), [0, 2]),
    mk(at(scene, 3, 0.3), [2, 2]),
    mk(at(scene, 3, 0.55), [1, 2]),
    { t: at(scene, 4, 0.01), side: null },
  ];
  const appear = shelfAppear(steps, 6, 4);
  const l0 = f < at(scene, 1, 0) ? 1 : 0;
  const l4 = f >= at(scene, 4, 0) && f < at(scene, 5, 0);
  const o4 = (a: number, b: number) => ease(f, at(scene, 4, a), 8) * (1 - ease(f, at(scene, 4, b), 8));
  const mid = P([1, 1]);
  const svg = (
    <>
      {l0 > 0 && (
        <>
          <Seg a={mid} b={P([1, 0])} color={ORANGE} w={12} o={ease(f, at(scene, 0, 0.3), 8)} />
          <Lbl p={[mid[0] + 40, (mid[1] + P([1, 0])[1]) / 2 + 20]} text="1" color={ORANGE} o={ease(f, at(scene, 0, 0.35), 8)} />
          <Seg a={mid} b={P([0, 0])} color={ORANGE} w={12} o={ease(f, at(scene, 0, 0.55), 8)} />
          <Lbl p={[(mid[0] + P([0, 0])[0]) / 2 - 36, (mid[1] + P([0, 0])[1]) / 2 - 30]} text="2" color={ORANGE} o={ease(f, at(scene, 0, 0.6), 8)} />
          <XMark at={mid} opacity={ease(f, at(scene, 0, 0.8), 8)} />
        </>
      )}
      {l4 && (
        <>
          <Ring p={P([0, 0])} color={ORANGE} o={o4(0.05, 0.5)} />
          {[[2, 1], [1, 2], [2, 2]].map((p) => <Ring key={p.join()} p={P(p as Pt)} o={o4(0.12, 0.5)} />)}
          <Seg a={P([2, 1])} b={P([2, 2])} color={RED} w={8} o={o4(0.25, 0.5)} />
          <Seg a={P([1, 2])} b={P([2, 2])} color={RED} w={8} o={o4(0.25, 0.5)} />
          <Seg a={P([2, 1])} b={P([1, 2])} color={RED} w={8} o={o4(0.25, 0.5)} />
          <Lbl p={[P([2, 1.5])[0] + 36, P([2, 1.5])[1]]} text="1" color={RED} o={o4(0.28, 0.5)} />
          <Lbl p={[P([1.5, 2])[0], P([1.5, 2])[1] - 34]} text="1" color={RED} o={o4(0.28, 0.5)} />
          <Lbl p={[P([1.5, 1.5])[0] - 30, P([1.5, 1.5])[1] + 28]} text="2" color={RED} o={o4(0.28, 0.5)} />
          <Ring p={P([1, 0])} color={ORANGE} o={o4(0.55, 0.97)} />
          {[[0, 2], [2, 2]].map((p) => <Ring key={p.join()} p={P(p as Pt)} o={o4(0.6, 0.97)} />)}
          <Seg a={P([0, 2])} b={P([2, 2])} color={RED} w={8} o={o4(0.7, 0.97)} />
          <Lbl p={[P([1, 2])[0], P([1, 2])[1] - 34]} text="4" color={RED} o={o4(0.72, 0.97)} />
        </>
      )}
    </>
  );
  const ans = f >= at(scene, 6, 0);
  return (
    <TryScene scene={scene} steps={steps} known={6} minOk={4} heading="smallest number: 4" svg={svg} shelf={false} pill={!l4 && !ans}>
      <Shelf f={f} appear={appear} tint={{ at: at(scene, 5, 0.2), colors: [VIO, VIO, VIO, VIO, ORANGE, ORANGE, C.primary, C.primary] }} />
      {l4 && (
        <Text x={860} y={670} w={900} size={52} weight={900} color={VIO} style={{ opacity: o4(0.05, 0.99) }}>
          smallest number 5?
        </Text>
      )}
      {f >= at(scene, 5, 0) && !ans && (
        <div style={{ position: 'absolute', left: 860, top: 640, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.3)) }}>
          <Tex tex={'{\\color{#7b61ff}4} + {\\color{#f59f0a}2} + {\\color{#0cc281}2} = ?'} size={84} />
        </div>
      )}
      <Answer x={1700} y={750} value="8" start={at(scene, 6, 0.8)} chime={CHIME} />
      {ans && <Pill x={1240} y={730} color={GREEN} style={{ ...fadeUp(f, at(scene, 6, 0.75)), fontSize: 52 }}>Choice A</Pill>}
      <Confetti x={1700} y={750} start={at(scene, 6, 0.85)} seed={7} />
    </TryScene>
  );
};

// ---- solution 2: boxes ----
type BStep = { t: number; tri: Tri3; note?: string };
const bbox = (t: Tri3) => {
  const xs = t.map((p) => p[0]);
  const ys = t.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const colOf = (t: Tri3) => {
  const b = bbox(t);
  const w = b.x1 - b.x0;
  const h = b.y1 - b.y0;
  return w === 2 && h === 2 ? 2 : w * h === 2 ? 1 : 0;
};
const COLX = [880, 1210, 1540];
const BOXES: [number, number][] = [[1, 1], [2, 1], [2, 2]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: BStep[] = [
    { t: at(scene, 3, 0.1), tri: SHAPES[0] },
    { t: at(scene, 4, 0.05), tri: [[0, 0], [2, 0], [0, 1]] },
    { t: at(scene, 4, 0.35), tri: [[0, 0], [2, 0], [1, 1]] },
    { t: at(scene, 4, 0.65), tri: [[0, 0], [1, 0], [2, 1]] },
    { t: at(scene, 5, 0.08), tri: [[0, 0], [2, 2], [2, 0]] },
    { t: at(scene, 5, 0.42), tri: [[0, 0], [2, 2], [1, 0]] },
    { t: at(scene, 6, 0.1), tri: [[0, 0], [2, 0], [0, 2]] },
    { t: at(scene, 6, 0.3), tri: [[0, 0], [2, 0], [1, 2]] },
    { t: at(scene, 6, 0.5), tri: [[0, 0], [2, 1], [0, 2]] },
    { t: at(scene, 6, 0.7), tri: [[0, 0], [2, 1], [1, 2]] },
  ];
  // per-column tag lists (first appearance)
  const cols: { tag: string; t: number }[][] = [[], [], []];
  steps.forEach((s) => {
    const tag = tagS(tagOf(...s.tri));
    const c = colOf(s.tri);
    if (!cols[c].some((q) => q.tag === tag)) cols[c].push({ tag, t: s.t });
  });
  const cur = [...steps].reverse().find((s) => s.t <= f);
  const inL = (i: number) => f >= at(scene, i, 0) && f < at(scene, i + 1, 0);
  const early = f < at(scene, 3, 0);
  const L7 = at(scene, 7, 0);
  const fade = 1 - ease(f, L7, 12);
  const bx = (t: Tri3) => {
    const b = bbox(t);
    const a = P([b.x0, b.y1]);
    const z = P([b.x1, b.y0]);
    return { x: a[0], y: a[1], w: z[0] - a[0], h: z[1] - a[1] };
  };
  const P0: Tri3 = PP;
  const boxP = bx(P0);
  const touch = (i: number) => ease(f, at(scene, 2, 0.15 + 0.17 * i), 8);
  const ud = 70;
  const showCols = f >= at(scene, 1, 0.1);
  const stand = ease(f, at(scene, 1, 0.55), 22);
  const standOn = f >= at(scene, 1, 0.5) && f < at(scene, 1, 0.5) + 40;
  const counts: [number, string, number][] = [[0, '1', at(scene, 3, 0.8)], [1, '3', at(scene, 4, 0.95)], [2, '4', at(scene, 6, 0.9)]];
  const eight = TAGS;
  return (
    <>
      <Stage>
        <g opacity={fade}>
          {early && (
            <>
              <Tri t={P0} o={1} />
              <rect x={boxP.x} y={boxP.y} width={boxP.w} height={boxP.h} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="16 12" opacity={ease(f, at(scene, 0, 0.5), 12)} />
            </>
          )}
          {inL(2) && (
            <>
              <Seg a={[boxP.x, boxP.y + boxP.h]} b={[boxP.x, boxP.y]} color={C.primary} w={14} o={touch(0)} />
              <Seg a={[boxP.x, boxP.y + boxP.h]} b={[boxP.x + boxP.w, boxP.y + boxP.h]} color={C.primary} w={14} o={touch(1)} />
              <Seg a={[boxP.x + boxP.w, boxP.y + boxP.h]} b={[boxP.x + boxP.w, boxP.y]} color={C.primary} w={14} o={touch(2)} />
              <Seg a={[boxP.x, boxP.y]} b={[boxP.x + boxP.w, boxP.y]} color={C.primary} w={14} o={touch(3)} />
              <Ring p={P([0, 0])} color={ORANGE} o={ease(f, at(scene, 2, 0.8), 8)} r={34} />
            </>
          )}
          {f >= at(scene, 3, 0) && cur && (
            <>
              <Tri t={cur.tri} />
              {(() => {
                const b = bx(cur.tri);
                return <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="16 12" opacity={0.7} />;
              })()}
            </>
          )}
          <Board grey={f >= at(scene, 6, 0.01) && f < L7 ? [[2, 2]] : []} />
        </g>
      </Stage>
      <div style={{ opacity: fade }}>
        <SideHead f={f} start={at(scene, 1, 0.05)} y={88} />
        {showCols &&
          BOXES.map(([w, h], i) => (
            <div key={i}>
              <Text x={COLX[i]} y={150} w={300} size={52} weight={900} color={VIO} style={fadeUp(f, at(scene, 1, 0.1 + 0.15 * i))}>
                {w}×{h}
              </Text>
              <div style={{ position: 'absolute', left: COLX[i] + 4, top: 225, width: w * ud, height: h * ud, border: `6px solid ${INK}`, borderRadius: 6, boxSizing: 'content-box', ...fadeUp(f, at(scene, 1, 0.1 + 0.15 * i)) }} />
              {cols[i].map((c, k) => (
                <TagPill key={k} tag={c.tag} x={COLX[i]} y={400 + k * 80} size={48} o={ease(f, c.t + 8, 8)} />
              ))}
            </div>
          ))}
        {standOn && (
          <div style={{ position: 'absolute', left: COLX[1] + 4 + 35, top: 225 + 35 - 70, width: 70, height: 140, border: `6px solid ${ORANGE}`, background: 'rgba(245,159,10,0.15)', borderRadius: 6, boxSizing: 'content-box', transform: `rotate(${-90 * stand}deg)`, opacity: 1 - ease(f, at(scene, 1, 0.5) + 28, 10) }} />
        )}
        {counts.map(([c, n, t]) => (
          <Text key={c} x={COLX[c]} y={715} w={300} size={60} weight={900} color={C.primary} style={fadeUp(f, t)}>
            {n}
          </Text>
        ))}
        {cur && inL(5) && f >= at(scene, 5, 0.75) && (
          <Text x={860} y={800} w={1000} size={38} weight={700} color={C.muted} style={fadeUp(f, at(scene, 5, 0.75))}>
            the other dots off the diagonal repeat these two
          </Text>
        )}
      </div>
      {f >= L7 && (
        <>
          <div style={{ position: 'absolute', left: 100, top: 150, width: 1100, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            {eight.map((t, i) => (
              <TagPill key={i} tag={t} x={0} y={0} size={52} color={i < 4 ? VIO : i < 6 ? ORANGE : C.primary} style={{ position: 'static', ...fadeUp(f, at(scene, 7, 0.05 + 0.06 * i)) }} />
            ))}
          </div>
          <Text x={100} y={350} w={1700} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 7, 0.4))}>
            side length²
          </Text>
          <div style={{ position: 'absolute', left: 380, top: 440, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 7, 0.55)) }}>
            <Tex tex={'1 + 3 + 4 = 8\\;{\\color{#21c45d}\\checkmark}'} size={120} />
          </div>
        </>
      )}
      {f >= at(scene, 8, 0) && (
        <Card x={460} y={620} w={1000} color={C.primary} style={{ textAlign: 'center', fontSize: 60, fontWeight: 900, ...fadeUp(f, at(scene, 8, 0.1)) }}>
          Small grid → few boxes
        </Card>
      )}
    </>
  );
};

// ---- traps ----
const RedCard: React.FC<{ f: number; start: number; title: string; children?: React.ReactNode; h?: number }> = ({ f, start, title, children, h = 520 }) => (
  <Card x={860} y={130} w={960} color={RED} o={ease(f, start, 10)} style={{ height: h, boxSizing: 'border-box' }}>
    <div style={{ fontSize: 80, fontWeight: 900, color: RED }}>{title}</div>
    {children}
  </Card>
);

const SCROLL = ['1 · 1 · 1', '2 · 4 · 8', '5 · 5 · 8', '1 · 2 · 4', '4 · 4 · 4', '2 · 8 · 8', '1 · 5 · 5', '8 · 8 · 8', '4 · 5 · 8', '2 · 2 · 5'];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const board = f < L(5, 0);
  const lines: [Pt, Pt][][] = [
    [[[0, 0], [2, 0]], [[0, 1], [2, 1]], [[0, 2], [2, 2]]],
    [[[0, 0], [0, 2]], [[1, 0], [1, 2]], [[2, 0], [2, 2]]],
    [[[0, 0], [2, 2]], [[2, 0], [0, 2]]],
  ];
  const lt = [L(1, 0.12), L(1, 0.3), L(1, 0.48)];
  const n = Math.min(16, Math.max(0, Math.floor((f - L(2, 0.04)) / 9) + 1));
  const inL2 = f >= L(2, 0) && f < L(3, 0);
  const scroll = (f - L(3, 0.05)) * 2.3;
  const inL4 = f >= L(4, 0);
  const diag = [P([0, 0]), P([2, 2])];
  const ux = (diag[1][0] - diag[0][0]) / Math.hypot(diag[1][0] - diag[0][0], diag[1][1] - diag[0][1]);
  const uy = (diag[1][1] - diag[0][1]) / Math.hypot(diag[1][0] - diag[0][0], diag[1][1] - diag[0][1]);
  const e1: Pt = [diag[0][0] + ux * U, diag[0][1] + uy * U];
  const e2: Pt = [diag[1][0] - ux * U, diag[1][1] - uy * U];
  const o4 = ease(f, L(4, 0.15), 10);
  const place = PLACES[Math.max(0, n - 1)];
  const pairs: [string, Tri3][] = [['1 · 2 · 5', [[0, 0], [1, 0], [2, 1]]], ['1 · 4 · 5', [[0, 0], [1, 0], [0, 2]]], ['1 · 5 · 8', [[0, 0], [1, 0], [2, 2]]]];
  const k = 64;
  const y0 = (i: number) => 270 + i * 190 - 64;
  const drawT = (t: Tri3, ox: number, oy: number, flip: boolean, col: string, o: number) => (
    <Poly pts={t.map((p) => [ox + (flip ? -p[0] : p[0]) * k, oy - p[1] * k] as Pt)} color={col} width={7} fill={col} fillOpacity={0.18} opacity={o} />
  );
  return (
    <>
      <Stage>
        {board && (
          <>
            {inL2 && n > 0 && <Tri t={PLACES[n - 1]} o={0.9} />}
            {inL2 && range(Math.max(0, n - 1)).map((q) => <Tri key={q} t={PLACES[q]} o={0.1} w={4} />)}
            {lines.map((g, gi) => g.map(([a, b], li) => <Seg key={`${gi}${li}`} a={P(a)} b={P(b)} color={ORANGE} w={9} o={ease(f, lt[gi] + li * 4, 12) * (f < L(2, 0) ? 1 : 0)} />))}
            {inL4 && (
              <>
                <Seg a={diag[0]} b={diag[1]} color={ORANGE} w={14} o={o4} />
                <Seg a={diag[0]} b={e1} color={VIO} w={14} o={o4} />
                <Seg a={diag[1]} b={e2} color={VIO} w={14} o={o4} />
                <XMark at={[(e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2]} opacity={ease(f, L(4, 0.55), 8)} />
              </>
            )}
            <Board />
          </>
        )}
        {!board &&
          pairs.map(([tag, t], i) => {
            const y = 270 + i * 190;
            const o = ease(f, L(5, 0.3 + 0.15 * i), 10);
            return (
              <g key={i}>
                {drawT(t, 90, y, false, VIO, o)}
                {drawT(t, 650, y, true, ORANGE, o)}
                <XMark at={[590, y - 50]} opacity={ease(f, L(5, 0.45 + 0.15 * i), 8)} size={50} />
              </g>
            );
          })}
      </Stage>
      {f < L(2, 0) && f >= L(0, 0) && f < L(1, 0) && (
        <RedCard f={f} start={L(0, 0.05)} title="E · 84" h={330}>
          <div style={{ marginTop: 30, ...fadeUp(f, L(0, 0.45)) }}>
            <Tex tex={'(9 \\times 8 \\times 7) \\div 6 = 84'} size={64} />
          </div>
        </RedCard>
      )}
      {f >= L(1, 0) && f < L(3, 0) && (
        <RedCard f={f} start={L(1, 0.02)} title="D · 76" h={620}>
          <div style={{ marginTop: 14, ...fadeUp(f, L(1, 0.6)) }}>
            <Tex tex={'84 - 8 = 76'} size={64} />
          </div>
          {inL2 && (
            <div style={{ marginTop: 18, fontSize: 56, fontWeight: 900, color: VIO }}>
              <span style={{ fontSize: 100 }}>×{n}</span> places
            </div>
          )}
          {inL2 && (
            <div style={{ marginTop: 14, ...fadeUp(f, L(2, 0.8)) }}>
              <Tex tex={'4 \\times 4 = 16'} size={64} />
            </div>
          )}
        </RedCard>
      )}
      {f >= L(3, 0) && f < L(5, 0) && (
        <RedCard f={f} start={L(3, 0.02)} title="C · 35" h={620}>
          {f < L(4, 0) && (
            <div style={{ position: 'relative', height: 290, overflow: 'hidden', marginTop: 20 }}>
              <div style={{ position: 'absolute', left: 0, top: 290 - scroll }}>
                {SCROLL.map((s, i) => (
                  <div key={i} style={{ height: 78, fontSize: 56, fontWeight: 900 }}>{s}</div>
                ))}
              </div>
            </div>
          )}
          {f < L(4, 0) && (
            <div style={{ fontSize: 60, fontWeight: 900, color: RED, ...fadeUp(f, L(3, 0.8)) }}>35 lists</div>
          )}
          {f >= L(4, 0) && (
            <div style={{ marginTop: 20, ...fadeUp(f, L(4, 0.05)) }}>
              <div style={{ fontSize: 80, fontWeight: 900 }}>1 · 1 · 8</div>
              <div style={{ fontSize: 48, fontWeight: 700, marginTop: 14 }}>lengths: 1, 1, √8 ≈ 2.8</div>
              <div style={{ fontSize: 48, fontWeight: 700, marginTop: 6 }}>1 + 1 &lt; 2.8: can't meet</div>
            </div>
          )}
        </RedCard>
      )}
      {f >= L(5, 0) && (
        <RedCard f={f} start={L(5, 0.02)} title="B · 11" h={330}>
          <div style={{ marginTop: 24, ...fadeUp(f, L(5, 0.7)) }}>
            <Tex tex={'8 + 3 = 11'} size={72} />
          </div>
        </RedCard>
      )}
      {!board && pairs.map(([tag], i) => <TagPill key={i} tag={tag} x={270} y={y0(i)} size={48} o={ease(f, L(5, 0.3 + 0.15 * i), 10)} />)}
    </>
  );
};

// ---- variant ----
const CEN: Pt = [440, 480];
const HV: Pt[] = range(6).map((k) => [CEN[0] + 230 * Math.cos((k * Math.PI) / 3), CEN[1] - 230 * Math.sin((k * Math.PI) / 3)] as Pt);
const HEXC = { S: GREEN, M: ORANGE, L: VIO } as const;
const letter = (a: Pt, b: Pt) => {
  const r = Math.round((((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / 230 ** 2) * 10) / 10;
  return r === 1 ? 'S' : r === 3 ? 'M' : 'L';
};
const hexTag = (a: Pt, b: Pt, c: Pt) => [letter(a, b), letter(b, c), letter(a, c)].sort((x, y) => 'SML'.indexOf(x) - 'SML'.indexOf(y)).join(' · ');

const HexBoard: React.FC<{ o?: number; dots?: boolean }> = ({ o = 1, dots = true }) => (
  <g opacity={o}>
    <Poly pts={HV} color={C.line} width={8} />
    {dots && [...HV, CEN].map((p, i) => <Dot key={i} p={p} />)}
  </g>
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <HexBoard />
      </Stage>
      <Card x={860} y={140} w={1000} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, at(scene, 0, 0.15)) }}>
        Here is a regular hexagon. Its 6 corners and its center are marked: 7 dots. <Mark on={at(scene, 1, 0.3)}>How many different triangles have all three corners on these dots?</Mark> Two triangles are the same if one can be moved, turned or flipped onto the other.
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <HexBoard />
    </Stage>
    <PauseBoard prompt="How many different triangles on these 7 dots?">
      <Countdown scene={scene} seconds={5} x={1620} y={470} tick={TICK} />
    </PauseBoard>
  </>
);

const HexTri: React.FC<{ pts: Pt[]; o?: number; dashed?: boolean; color?: string }> = ({ pts, o = 1, dashed, color = VIO }) => (
  <Poly pts={pts} color={color} width={9} fill={color} fillOpacity={0.16} opacity={o} dashed={dashed} />
);

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [V0, V1, V2, V3, V4] = HV;
  const seg = (a: Pt, b: Pt, o: number, w = 12) => <Seg a={a} b={b} color={HEXC[letter(a, b) as 'S']} w={w} o={o} />;
  const mid = (a: Pt, b: Pt, dx: number, dy: number): Pt => [(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy];
  const cur = (() => {
    const list: { t: number; pts: Pt[] }[] = [
      { t: L(1, 0.6), pts: [CEN, V0, V1] },
      { t: L(2, 0.05), pts: [CEN, V0, V2] },
      { t: L(2, 0.6), pts: [CEN, V0, V3] },
      { t: L(3, 0.05), pts: [V0, V1, V2] },
      { t: L(4, 0.1), pts: [V0, V2, V4] },
      { t: L(4, 0.6), pts: [V0, V1, V3] },
    ];
    return [...list].reverse().find((s) => s.t <= f && f < L(5, 0));
  })();
  const flat = cur && cur.pts[1] === V0 && cur.pts[2] === V3;
  const fl = ease(f, L(3, 0.5), 26);
  const l0 = f < L(1, 0);
  const four = [hexTag(CEN, V0, V1), hexTag(CEN, V0, V2), hexTag(V0, V2, V4), hexTag(V0, V1, V3)];
  const tg = cur && !flat ? hexTag(cur.pts[0], cur.pts[1], cur.pts[2]) : '';
  const dup = f >= L(3, 0.2) && f < L(4, 0) ;
  const spokeO = (k: number) => ease(f, L(1, 0.05 + 0.07 * k), 8);
  return (
    <>
      <Stage>
        <HexBoard dots={false} />
        {l0 && (
          <>
            {seg(V0, V1, ease(f, L(0, 0.2), 8))}
            {seg(V0, V2, ease(f, L(0, 0.45), 8))}
            {seg(V0, V3, ease(f, L(0, 0.7), 8))}
            <Lbl p={mid(V0, V1, 50, -10)} text="S" color={GREEN} o={ease(f, L(0, 0.25), 8)} />
            <Lbl p={mid(V0, V2, 0, -34)} text="M" color={ORANGE} o={ease(f, L(0, 0.5), 8)} />
            <Lbl p={mid(V0, V3, 0, 40)} text="L" color={VIO} o={ease(f, L(0, 0.75), 8)} />
          </>
        )}
        {f >= L(1, 0) && f < L(5, 0) && HV.map((p, k) => <g key={k}>{seg(CEN, p, spokeO(k), 7)}</g>)}
        {cur && !flat && <HexTri pts={cur.pts} />}
        {flat && (
          <>
            <Seg a={V0} b={V3} color={RED} w={8} o={0.6} dash="4 14" />
            <XMark at={CEN} opacity={ease(f, L(2, 0.65), 8)} />
          </>
        )}
        {cur && cur.pts[2] === V3 && cur.pts[1] === V1 && <Seg a={V0} b={V3} color={VIO} w={14} o={ease(f, L(4, 0.75), 8)} />}
        {dup && (
          <HexTri pts={[V0, [V1[0] + (CEN[0] - V1[0]) * fl, V1[1] + (CEN[1] - V1[1]) * fl], V2]} color={ORANGE} o={0.85} />
        )}
        {[...HV, CEN].map((p, i) => <Dot key={i} p={p} />)}
      </Stage>
      <div style={{ opacity: 1 }}>
        <Pill x={860} y={110} color={GREEN} style={{ fontSize: 40 }}>S short</Pill>
        <Pill x={1090} y={110} color={ORANGE} style={{ fontSize: 40 }}>M medium</Pill>
        <Pill x={1380} y={110} color={VIO} style={{ fontSize: 40 }}>L long</Pill>
      </div>
      {cur && !flat && f < L(5, 0) && (
        <>
          <div style={{ position: 'absolute', left: 860, top: 290, display: 'flex', gap: 14, ...fadeUp(f, cur.t + 8) }}>
            {tg.split(' · ').map((l, i) => (
              <div key={i} style={{ background: HEXC[l as 'S'], color: '#fff', borderRadius: 18, padding: '0 28px', fontSize: 70, fontWeight: 900 }}>{l}</div>
            ))}
          </div>
          {f >= L(3, 0.2) && f < L(4, 0) && (
            <Text x={1250} y={300} w={500} size={60} weight={900} color={ORANGE} style={fadeUp(f, L(3, 0.2))}>
              same!
            </Text>
          )}
        </>
      )}
      {flat && <TagPill tag="✗ a straight line" x={860} y={300} color={RED} size={46} o={ease(f, L(2, 0.65), 8)} />}
      {f >= L(5, 0) && (
        <>
          <div style={{ position: 'absolute', left: 860, top: 400, width: 800, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            {four.map((t, i) => (
              <TagPill key={i} tag={t} x={0} y={0} size={56} style={{ position: 'static', ...fadeUp(f, L(5, 0.1 + 0.12 * i)) }} />
            ))}
          </div>
          <Text x={860} y={590} w={400} size={90} weight={900} color={VIO} style={fadeUp(f, L(5, 0.7))}>
            = ?
          </Text>
        </>
      )}
      <Answer x={1560} y={640} value="4" start={L(6, 0.8)} chime={CHIME} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L0 = at(scene, 0, 0);
  const k = 150;
  const loc = PP.map((p) => [(p[0] - 1) * k, -(p[1] - 0.33) * k] as Pt);
  const kf = (a: number[], v: number[]) => {
    const t = (f - L0) / 215;
    for (let i = 1; i < a.length; i++) if (t <= a[i]) return v[i - 1] + ((v[i] - v[i - 1]) * (t - a[i - 1])) / (a[i] - a[i - 1]);
    return v[v.length - 1];
  };
  const T = [0, 0.1, 0.3, 0.45, 0.6, 0.75, 0.9];
  const tx = kf(T, [0, 0, 330, 330, 330, 150, 0]);
  const ty = kf(T, [0, 0, 0, 0, 0, 40, 0]);
  const rot = kf(T, [0, 0, 0, 120, 120, 120, 120]);
  const sx = kf(T, [1, 1, 1, 1, -1, -1, -1]);
  const o = f < at(scene, 1, 0.3) ? 1 : 1 - ease(f, at(scene, 1, 0.3), 10);
  return (
    <>
      <Stage>
        <g transform={`translate(${470 + tx} ${480 + ty}) rotate(${rot}) scale(${sx} 1)`} opacity={o}>
          <Poly pts={loc} color={VIO} width={10} fill={VIO} fillOpacity={0.16} />
        </g>
      </Stage>
      <TagPill tag="1 · 2 · 5" x={1260} y={250} size={64} o={ease(f, 6, 10)} />
      <Text x={1260} y={190} w={500} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, 6, 10) }}>
        the tag stays put
      </Text>
      <Text x={1260} y={400} w={500} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, 6, 10) }}>
        side length²
      </Text>
      <Card x={420} y={600} w={1080} color={C.primary} o={ease(f, at(scene, 1, 0.1), 12)} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>
        3 side lengths (squared) = the tag
        <div style={{ color: VIO }}>count different tags</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tag': SolTag,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol1-four': SolFour,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the 3×3 dot board with two triangles, one the turned copy of the other, and a big "?". No answer, no tags. */
export const Thumb: React.FC = () => {
  const u = 190;
  const T = (p: Pt): Pt => [50 + u * p[0], 450 - u * p[1]];
  const poly = (t: Tri3, col: string) => <Poly pts={t.map(T)} color={col} width={12} fill={col} fillOpacity={0.2} />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same or', <span key="n" style={{ color: RED }}>New?</span>]}>
      <svg width={700} height={540} viewBox="0 0 700 540">
        {poly(PP, VIO)}
        {poly(QQ, ORANGE)}
        {ALL.map((p) => <circle key={p.join()} cx={T(p)[0]} cy={T(p)[1]} r={20} fill={INK} />)}
        <text x={590} y={290} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={260} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};
