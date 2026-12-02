import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Confetti, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-01-gaps-five-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G5 = C.primary; // gap-5 lines
const G8 = C.violet; // gap-8 lines
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- geometry ----------
const LOOP = [1, 6, 11, 3, 8, 13, 5, 10, 2, 7, 12, 4, 9]; // loop order: +5, or -8 when too big
const posOf = (n: number) => LOOP.indexOf(n);
const ringPt = (k: number, n: number, cx: number, cy: number, r: number): Pt => {
  const a = ((-90 + (k * 360) / n) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const edgeColor = (k: number) => (LOOP[(k + 1) % 13] - LOOP[k] === 5 ? G5 : G8);
const CX = 560;
const CY = 470;
const RR = 300;

// ---------- drawing helpers ----------
const Edge: React.FC<{ a: Pt; b: Pt; color: string; p?: number; w?: number; gap?: number; o?: number; dash?: string }> = ({ a, b, color, p = 1, w = 9, gap = 36, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d;
  const uy = (b[1] - a[1]) / d;
  const x1 = a[0] + ux * gap;
  const y1 = a[1] + uy * gap;
  const x2 = b[0] - ux * gap;
  const y2 = b[1] - uy * gap;
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

type NodeSt = { fill?: string; stroke?: string; color?: string; o?: number; dashed?: boolean; s?: number };
const Node: React.FC<NodeSt & { p: Pt; label: string | number; r?: number; size?: number }> = ({ p, label, fill = C.card, stroke = C.ink, color = C.ink, o = 1, dashed = false, s = 1, r = 35, size = 50 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={r} fill={fill} stroke={stroke} strokeWidth={5} strokeDasharray={dashed ? '10 8' : undefined} />
      <text textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color}>
        {label}
      </text>
    </g>
  );

const CHOSEN: NodeSt = { fill: C.green, stroke: C.green, color: '#fff' };
const BAD: NodeSt = { fill: C.red, stroke: C.red, color: '#fff' };
const EMPTY: NodeSt = { fill: 'none', stroke: C.muted, color: C.muted, dashed: true };

/** The loop of 13 (nodes in loop order). */
const Loop: React.FC<{ cx?: number; cy?: number; r?: number; nodeR?: number; size?: number; w?: number; edgeP?: (k: number) => number; node?: (k: number) => NodeSt }> = ({
  cx = CX, cy = CY, r = RR, nodeR = 35, size = 50, w = 9, edgeP = () => 1, node = () => ({}),
}) => (
  <>
    {range(13).map((k) => (
      <Edge key={`e${k}`} a={ringPt(k, 13, cx, cy, r)} b={ringPt(k + 1, 13, cx, cy, r)} color={edgeColor(k)} p={edgeP(k)} w={w} gap={nodeR + 1} />
    ))}
    {range(13).map((k) => (
      <Node key={`n${k}`} p={ringPt(k, 13, cx, cy, r)} label={LOOP[k]} r={nodeR} size={size} {...node(k)} />
    ))}
  </>
);

/** An n-hour clock: hours 1..n clockwise, hour n at the top. */
const Clock: React.FC<{ n: number; cx?: number; cy?: number; r?: number; nodeR?: number; size?: number; node?: (h: number) => NodeSt }> = ({ n, cx = CX, cy = CY, r = RR, nodeR = 35, size = 50, node = () => ({}) }) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth={6} />
    {range(n).map((i) => (
      <Node key={i} p={ringPt(i + 1, n, cx, cy, r)} label={i + 1} r={nodeR} size={size} {...node(i + 1)} />
    ))}
  </>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 54, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Say: React.FC<{ y: number; start: number; x?: number; w?: number; size?: number; color?: string; out?: number; weight?: number; children: React.ReactNode }> = ({ y, start, x = 1000, w = 880, size = 54, color = C.ink, out, weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} color={color} weight={weight} style={{ ...s, opacity: o }}>
      {children}
    </Text>
  );
};

/** A row of number chips. */
const NumRow: React.FC<{ x: number; y: number; nums: number[]; start: number; color?: string; size?: number; out?: number }> = ({ x, y, nums, start, color = C.green, size = 50, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...s, opacity: o }}>
      {nums.map((n) => (
        <div key={n} style={{ minWidth: 76, textAlign: 'center', background: C.card, border: `4px solid ${color}`, borderRadius: 16, padding: '2px 12px', fontSize: size, fontWeight: 900, color: C.ink }}>
          {n}
        </div>
      ))}
    </div>
  );
};

type CellSt = { fill?: string; stroke?: string; color?: string; o?: number };
const stripPos = (x0: number, y0: number, cw: number, ch: number, cols: number, from = 1) => (n: number): Pt => [x0 + ((n - from) % cols) * cw + cw / 2, y0 + Math.floor((n - from) / cols) * ch + ch / 2];

/** A strip of numbers from..to in rows of `cols`. */
const Strip: React.FC<{ x0: number; y0: number; cw: number; ch: number; cols: number; from?: number; to: number; size?: number; cell?: (n: number) => CellSt; o?: number }> = ({
  x0, y0, cw, ch, cols, from = 1, to, size = 48, cell = (): CellSt => ({}), o = 1,
}) => {
  const pos = stripPos(x0, y0, cw, ch, cols, from);
  return (
    <g opacity={o}>
      {range(to - from + 1).map((i) => {
        const n = from + i;
        const [x, y] = pos(n);
        const st = cell(n);
        return (
          <g key={n} opacity={st.o ?? 1}>
            <rect x={x - cw / 2 + 4} y={y - ch / 2 + 4} width={cw - 8} height={ch - 8} rx={14} fill={st.fill ?? C.card} stroke={st.stroke ?? C.line} strokeWidth={4} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={size} fill={st.color ?? C.ink}>
              {n}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const Arc: React.FC<{ a: Pt; b: Pt; bend: number; color: string; p: number; w?: number }> = ({ a, b, bend, color, p, w = 7 }) => {
  if (p <= 0) return null;
  const mx = (a[0] + b[0]) / 2 + bend;
  const my = (a[1] + b[1]) / 2;
  return <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

const Ringed: React.FC<{ p: Pt; o: number; w: number; h: number; color?: string }> = ({ p, o, w, h, color = C.red }) =>
  o <= 0 ? null : <rect x={p[0] - w / 2} y={p[1] - h / 2} width={w} height={h} rx={20} fill="none" stroke={color} strokeWidth={8} opacity={o} />;

const Card: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode; size?: number }> = ({ x, y, w, start, children, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Q1 = 'Choose numbers from 1 to 50. No two may differ by 5 or by 8. What is the most you can choose?';

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const span = Math.max(40, L - 40);
  return (
    <>
      <Stage>
        <Loop edgeP={(k) => ease(f, 8 + (k * span) / 13, Math.max(8, span / 13))} />
      </Stage>
      <Say y={290} start={4} size={84} weight={900} w={880}>
        gaps of <span style={{ color: G5 }}>5</span> and <span style={{ color: G8 }}>8</span>
      </Say>
      <Say y={450} start={at(scene, 0, 0.55)} size={84} weight={900}>
        a loop of 13
      </Say>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sel = (n: number): CellSt => ({ stroke: C.line });
  return (
    <>
      <Card x={260} y={130} w={1400} start={4}>
        <span style={{ opacity: 1 }}>Choose numbers from 1 to 50.</span>
        <span> No two may differ by <b style={{ color: G5 }}>5</b> or by <b style={{ color: G8 }}>8</b>.</span>
        <span> What is the most you can choose?</span>
      </Card>
      <Choices x={300} y={370} start={(i) => at(scene, 3, 0.1 + i * 0.17)} items={['22', '23', '24', '25', '26']} />
      <Stage>
        <Strip x0={560} y0={480} cw={80} ch={64} cols={10} to={50} size={48} cell={sel} o={ease(f, at(scene, 1, 0.5), 12)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos = stripPos(460, 240, 100, 80, 10);
  const red = ease(f, at(scene, 1, 0.45), 10);
  const hl = ease(f, at(scene, 0, 0.35), 14);
  const cell = (n: number): CellSt => (n === 3 || n === 11 ? { fill: `rgba(239,67,67,${0.16 * red})`, stroke: red > 0.5 ? C.red : C.line, color: red > 0.5 ? C.red : C.ink } : { fill: hl > 0.3 ? C.primarySoft : C.card });
  return (
    <>
      <Say y={110} x={460} w={700} size={50} start={at(scene, 0, 0.05)}>
        Keep <span style={{ background: C.primarySoft, borderRadius: 8, padding: '0 8px' }}>as many as we can</span>
      </Say>
      <Pill x={1090} y={116} color={C.red} style={{ opacity: ease(f, at(scene, 0, 0.5), 10), fontSize: 44 }}>
        forbidden gaps: 5, 8
      </Pill>
      <Stage>
        <Strip x0={460} y0={240} cw={100} ch={80} cols={10} to={50} cell={cell} />
      </Stage>
      <Eq x={460} y={690} start={at(scene, 1, 0.55)} size={64} color={C.red} tex="11 - 3 = 8 \text{ apart}" />
    </>
  );
};

const makePause = (prompt: string, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={150} w={1050} start={4} size={50}>
        {prompt}
      </Card>
      {showChoices && <Choices x={100} y={560} start={() => 6} items={['22', '23', '24', '25', '26']} />}
      <Countdown scene={scene} seconds={5} x={1490} y={560} tick={TICK} />
    </>
  );
};

const Sol1Loop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nodeStart = (k: number) => (k === 0 ? at(scene, 1, 0.55) : k === 1 ? at(scene, 2, 0.3) : k === 2 ? at(scene, 2, 0.72) : k === 3 ? at(scene, 3, 0.85) : at(scene, 4, 0.04 + (k - 4) * 0.1));
  const closeAt = at(scene, 5, 0.12);
  const pulse = ease(f, at(scene, 5, 0.5), 12) * (1 - ease(f, at(scene, 5, 0.5) + 60, 20));
  return (
    <>
      <Stage>
        <Loop
          w={9 + 6 * pulse}
          edgeP={(k) => (k === 12 ? ease(f, closeAt, 10) : ease(f, nodeStart(k + 1), 8))}
          node={(k) => ({ o: k === 0 && f < nodeStart(0) ? 0 : ease(f, nodeStart(k), 6), s: 0.6 + 0.4 * pop(f, nodeStart(k)), fill: pulse > 0.3 ? C.primarySoft : C.card })}
        />
      </Stage>
      <Say y={120} start={at(scene, 0, 0.4)} size={50}>
        a line joins numbers <span style={{ color: G5 }}>5</span> or <span style={{ color: G8 }}>8</span> apart
      </Say>
      <Eq y={215} start={at(scene, 1, 0.12)} size={52} tex={`${cl('#0cc281', '+5')}\\text{, or if too big, }${cl('#7b61ff', '-8')}`} />
      <Eq y={310} start={at(scene, 2, 0.3)} tex={`${cl('#0cc281', '1 + 5 = 6')}`} />
      <Eq y={310} x={1400} start={at(scene, 2, 0.72)} tex={`${cl('#0cc281', '6 + 5 = 11')}`} />
      <Eq y={400} start={at(scene, 3, 0.1)} tex={`${cl('#ef4343', '11 + 5 = 16')}\\ \\text{too big}`} />
      <Eq y={490} start={at(scene, 3, 0.8)} tex={`${cl('#7b61ff', '11 - 8 = 3')}`} />
      <Eq y={580} start={at(scene, 5, 0.1)} tex={`${cl('#7b61ff', '9 - 8 = 1')}`} />
      <Say y={690} x={1000} start={at(scene, 5, 0.55)} size={54} color={C.primary}>
        one big loop of 13
      </Say>
    </>
  );
};

const Sol1Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pair = ease(f, at(scene, 1, 0.2), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const mid = (a: number, b: number): Pt => {
    const p = ringPt(a, 13, CX, CY, RR);
    const q = ringPt(b, 13, CX, CY, RR);
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  };
  const chosenAt = (j: number) => at(scene, 2, 0.08 + 0.145 * j);
  const emptyAt = (j: number) => at(scene, 2, 0.08 + 0.145 * j + 0.07);
  const clash = ease(f, at(scene, 3, 0.55), 8);
  const listOut = at(scene, 1, 0);
  const node = (k: number): NodeSt => {
    if (k === 0 || k === 1) {
      if (pair > 0.01) return { ...CHOSEN, o: 1 };
    }
    if (f >= at(scene, 2, 0)) {
      if (k === 12) return clash > 0.2 ? BAD : {};
      const j = Math.floor(k / 2);
      if (k % 2 === 0 && f >= chosenAt(j)) return CHOSEN;
      if (k % 2 === 1 && f >= emptyAt(j)) return EMPTY;
    }
    return {};
  };
  const listO = 1 - ease(f, listOut, 10);
  const pairs5 = range(8).map((i) => `(${i + 1},${i + 6})`);
  const pairs8 = range(5).map((i) => `(${i + 1},${i + 9})`);
  return (
    <>
      <Stage>
        <Loop node={node} />
        {pair > 0.01 && <XMark at={mid(0, 1)} size={50} opacity={pair} />}
        {clash > 0.01 && <XMark at={mid(12, 0)} size={50} opacity={clash} />}
      </Stage>
      <div style={{ opacity: listO }}>
        <Say y={130} start={at(scene, 0, 0.05)} size={48} color={G5}>
          gap 5: 8 pairs
        </Say>
        <Eq y={190} start={at(scene, 0, 0.1)} size={48} color={G5} tex={pairs5.slice(0, 4).join('\\ ')} />
        <Eq y={260} start={at(scene, 0, 0.2)} size={48} color={G5} tex={pairs5.slice(4).join('\\ ')} />
        <Say y={370} start={at(scene, 0, 0.45)} size={48} color={G8}>
          gap 8: 5 pairs
        </Say>
        <Eq y={430} start={at(scene, 0, 0.5)} size={48} color={G8} tex={pairs8.join('\\ ')} />
        <Eq y={540} start={at(scene, 0, 0.78)} size={66} tex={`${cl('#0cc281', '8')} + ${cl('#7b61ff', '5')} = 13\\ \\text{lines}`} />
      </div>
      <Say y={220} start={at(scene, 1, 0.3)} out={at(scene, 2, 0)} color={C.red} size={56}>
        neighbors can't both be chosen
      </Say>
      <Say y={220} start={at(scene, 2, 0.25)} size={52} out={at(scene, 3, 0)}>
        each chosen number needs an empty spot after it
      </Say>
      <Eq y={400} start={at(scene, 3, 0.05)} size={66} tex={'\\text{chosen} \\le \\text{empty}'} />
      <Eq y={520} start={at(scene, 3, 0.62)} size={60} tex={'13\\ \\text{spots} \\Rightarrow \\text{at most } 6'} />
    </>
  );
};

const Sol1Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 300;
  const cw = 100;
  const ch = 84;
  const y0 = 190;
  const tint = [C.primarySoft, C.violetSoft, 'rgba(60,131,246,0.14)'];
  const cell = (n: number): CellSt => {
    const row = Math.floor((n - 1) / 13);
    if (row === 3) return { o: 0.45 + 0.55 * ease(f, at(scene, 2, 0), 10) * 0 };
    return { fill: tint[row], stroke: [C.primary, C.violet, C.blue][row] };
  };
  const br = (row: number, start: number) => {
    const o = ease(f, start, 10);
    return (
      <div key={row} style={{ position: 'absolute', left: x0 + 13 * cw + 30, top: y0 + row * ch + 4, opacity: o, transform: `translateX(${(1 - o) * 20}px)` }}>
        <Tex tex="\le 6" size={56} color={C.green} />
      </div>
    );
  };
  return (
    <>
      <Stage>
        <Strip x0={x0} y0={y0} cw={cw} ch={ch} cols={13} to={50} cell={cell} />
      </Stage>
      {br(0, at(scene, 0, 0.7))}
      {br(1, at(scene, 1, 0.5))}
      {br(2, at(scene, 1, 0.85))}
      <Say y={y0 + 4 * ch + 40} x={x0} w={1300} size={50} start={at(scene, 0, 0.3)}>
        any 13 in a row make the same kind of loop
      </Say>
      <Eq x={x0} y={y0 + 4 * ch + 130} start={at(scene, 0, 0.6)} out={at(scene, 2, 0)} size={60} color={C.amber} tex={'1 \\to 14 \\to 27:\\ \\text{just add } 13'} />
      <Eq x={x0} y={y0 + 4 * ch + 130} start={at(scene, 2, 0.35)} size={84} color={C.green} tex={'3 \\times 6 = 18'} />
    </>
  );
};

const Sol1Tail: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 400;
  const step = 110;
  const yA = 190;
  const yB = 330;
  const posAt = (n: number): Pt => {
    const j = n - 40;
    if (n <= 44) return [x0 + j * step + 50, yA + 40];
    const t = n === 50 ? ease(f, at(scene, 1, 0.05), 20) : ease(f, at(scene, 1, 0.05 + 0.1 * (n - 45)), 14);
    if (n === 50) return [x0 + 10 * step + 50, yA + 40 + t * 50];
    return [x0 + j * step + 50 - 5 * step * t, yA + 40 + (yB - yA) * t];
  };
  const link = (n: number) => ease(f, at(scene, 1, 0.3 + 0.1 * (n - 40)), 10);
  return (
    <>
      <Stage>
        {range(11).map((i) => {
          const n = 40 + i;
          const [x, y] = posAt(n);
          const lone = n === 50;
          return (
            <g key={n}>
              <rect x={x - 46} y={y - 36} width={92} height={72} rx={14} fill={lone ? 'rgba(245,159,10,0.18)' : C.card} stroke={lone ? C.amber : C.line} strokeWidth={4} />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>
                {n}
              </text>
            </g>
          );
        })}
        {range(5).map((j) => (
          <line key={j} x1={x0 + j * step + 50} y1={yA + 78} x2={x0 + j * step + 50} y2={yB + 4} stroke={G5} strokeWidth={8} strokeLinecap="round" opacity={link(40 + j)} />
        ))}
      </Stage>
      <Say y={yA + 60 + 55} x={x0 + 5 * step + 40} w={400} size={48} color={G5} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.1)}>
        5 apart
      </Say>
      <Eq x={x0} y={500} start={at(scene, 2, 0.1)} size={58} tex={'5\\ \\text{pairs} + 1\\ \\text{alone}'} />
      <Eq x={x0} y={590} start={at(scene, 2, 0.5)} size={58} tex={'\\text{one from each pair} \\Rightarrow \\text{at most } 6'} />
      <Eq x={x0} y={690} start={at(scene, 3, 0.05)} size={66} tex={'18 + 6 = 24\\ \\text{at most}'} />
      <Say x={1500} y={600} w={300} size={150} color={C.amber} weight={900} start={at(scene, 3, 0.72)}>
        ?
      </Say>
    </>
  );
};

const Sol2Clock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cy = 480;
  const r = 270;
  const clockO = ease(f, at(scene, 1, 0.05), 12);
  const outer = (n: number): Pt => ringPt(n - 13, 13, CX, cy, r + 76);
  const wrapAt = (n: number) => at(scene, 2, 0.02 + 0.03 * (n - 14));
  const hl = (n: number) => (n === 14 ? ease(f, at(scene, 2, 0.3), 8) : n === 26 ? ease(f, at(scene, 2, 0.7), 8) : 0);
  const arc = (a: number, b: number, rad: number, ccw: boolean, p: number, color: string) => {
    if (p <= 0) return null;
    const A = ringPt(a, 13, CX, cy, rad);
    const B = ringPt(b, 13, CX, cy, rad);
    return <path d={`M ${A[0]} ${A[1]} A ${rad} ${rad} 0 ${ccw ? 0 : 1} ${ccw ? 0 : 1} ${B[0]} ${B[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
  };
  const a8 = ease(f, at(scene, 3, 0.2), 25);
  const a5 = ease(f, at(scene, 3, 0.5), 25);
  const hl1 = ease(f, at(scene, 4, 0.05), 10);
  return (
    <>
      <Stage>
        <g opacity={clockO}>
          <Clock n={13} cy={cy} r={r} node={(h) => (h === 1 && hl1 > 0.5 ? { fill: C.primarySoft, stroke: C.primary } : {})} />
        </g>
        {range(13).map((i) => {
          const n = 14 + i;
          const o = ease(f, wrapAt(n), 8);
          const h = hl(n);
          const [x, y] = outer(n);
          return (
            o > 0 && (
              <text key={n} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={h > 0.3 ? 52 : 48} fill={h > 0.3 ? C.amber : C.muted} opacity={o}>
                {n}
              </text>
            )
          );
        })}
        {arc(1, 9, r - 75, false, a8, G8)}
        {arc(1, 9, r - 75, true, a5, G5)}
      </Stage>
      <Eq y={230} start={at(scene, 0, 0.4)} size={104} out={at(scene, 4, 0)} tex={`${cl('#0cc281', '5')} + ${cl('#7b61ff', '8')} = 13`} />
      <Say y={360} start={at(scene, 1, 0.3)} size={54} out={at(scene, 4, 0)}>
        a clock with 13 hours
      </Say>
      <Eq y={440} start={at(scene, 2, 0.3)} size={54} out={at(scene, 4, 0)} color={C.amber} tex={'14 \\to \\text{hour } 1'} />
      <Eq y={520} start={at(scene, 2, 0.72)} size={54} out={at(scene, 4, 0)} color={C.amber} tex={'26 \\to \\text{hour } 13'} />
      <Eq y={610} start={at(scene, 3, 0.3)} size={54} out={at(scene, 4, 0)} tex={`${cl('#7b61ff', '+8')} = ${cl('#0cc281', '-5')}\\ \\text{(same spot)}`} />
      <Say y={700} start={at(scene, 3, 0.7)} size={48} out={at(scene, 4, 0)} color={C.red}>
        clash = hours 5 apart
      </Say>
      <Eq y={230} start={at(scene, 4, 0.1)} size={84} tex={'1,\\ 14,\\ 27,\\ 40'} color={C.green} />
      <Eq y={370} start={at(scene, 4, 0.45)} size={56} tex={'\\text{apart by } 13,\\ 26,\\ 39'} />
      <Say y={490} start={at(scene, 4, 0.75)} size={60} color={C.green} weight={900}>never clash</Say>
    </>
  );
};

const STAR = range(13).map((k) => [LOOP[k], LOOP[(k + 1) % 13]] as [number, number]);
const SHORT_CH = [[5, 10], [10, 2], [2, 7]];
const isShort = (a: number, b: number) => SHORT_CH.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const touches1213 = (a: number, b: number) => a >= 12 || b >= 12;

const clockCy = 480;
const clockR = 270;

const Sol2Star: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = (k: number) => ease(f, at(scene, 0, 0.04 + 0.052 * k), 8);
  const cut = ease(f, at(scene, 3, 0.55), 12);
  const col = ease(f, at(scene, 3, 0.8), 10);
  const smallOut = 1 - ease(f, at(scene, 2, 0), 10);
  const hp = (h: number) => ringPt(h, 13, CX, clockCy, clockR);
  const colX = (h: number) => 930 + (h - 1) * 70;
  const colAt = (h: number) => (h <= 11 ? at(scene, 2, 0.12 + 0.065 * (h - 1)) : at(scene, 3, 0.02 + 0.1 * (h - 12)));
  const gone = (h: number) => (h >= 12 ? cut : 0);
  return (
    <>
      <Stage>
        <circle cx={CX} cy={clockCy} r={clockR} fill="none" stroke={C.line} strokeWidth={6} />
        {STAR.map(([a, b], k) => {
          const dead = touches1213(a, b);
          const o = dead ? 1 - cut : 1;
          const color = col > 0.5 && !dead ? (isShort(a, b) ? G8 : G5) : G5;
          return <Edge key={k} a={hp(a)} b={hp(b)} color={color} p={draw(k)} o={o} gap={36} w={7} />;
        })}
        {range(13).map((i) => {
          const h = i + 1;
          const dead = h >= 12;
          return <Node key={h} p={hp(h)} label={h} fill={dead && cut > 0.3 ? '#eceef4' : C.card} color={dead && cut > 0.3 ? C.muted : C.ink} stroke={dead && cut > 0.3 ? C.muted : C.ink} />;
        })}
        {/* small copy of the loop */}
        <g opacity={smallOut}>
          <Loop cx={1600} cy={290} r={170} nodeR={32} size={48} w={6} edgeP={(k) => draw(k)} />
        </g>
        {/* hours table */}
        {range(13).map((i) => {
          const h = i + 1;
          const o = ease(f, colAt(h), 8);
          const nums = range(4).map((j) => h + 13 * j).filter((n) => n <= 50);
          const dead = h >= 12 ? gone(h) : 0;
          return (
            o > 0 && (
              <g key={h} opacity={o * (1 - 0.6 * dead)}>
                <text x={colX(h)} y={170} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.amber}>
                  {h}
                </text>
                {nums.map((n, j) => (
                  <text key={n} x={colX(h)} y={235 + j * 64} textAnchor="middle" fontFamily={NUNITO} fontWeight={700} fontSize={48} fill={C.ink}>
                    {n}
                  </text>
                ))}
                {dead > 0 && <line x1={colX(h) - 28} y1={150} x2={colX(h) + 28} y2={235 + 3 * 64 + 10} stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={dead} />}
              </g>
            )
          );
        })}
      </Stage>
      <Say y={70} x={930} w={440} size={48} color={C.muted} start={at(scene, 2, 0.05)}>
        hours
      </Say>
      {/* the 'hour' label sits over the table header row */}
      <Say y={540} start={at(scene, 0, 0.8)} out={at(scene, 2, 0)} size={54} color={C.amber}>
        same loop of 13!
      </Say>
      <Say y={630} start={at(scene, 1, 0.1)} out={at(scene, 2, 0)} size={48} w={880}>
        choose hours with no two joined, then keep every number on those hours
      </Say>
      <Say y={520} start={at(scene, 2, 0.5)} out={at(scene, 3, 0)} size={48} color={C.green}>
        hours 1 to 11: four numbers each
      </Say>
      <Say y={520} start={at(scene, 3, 0.2)} size={48} color={C.red} w={900}>
        hours 12, 13: only three, skip them
      </Say>
      <Say y={620} start={at(scene, 3, 0.85)} size={48} w={900}>
        chains: <span style={{ color: G8 }}>5-10-2-7</span> and <span style={{ color: G5 }}>4-9-1-6-11-3-8</span>
      </Say>
    </>
  );
};

const Sol2Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hp = (h: number) => ringPt(h, 13, CX, clockCy, clockR);
  const chosenAt: Record<number, number> = {
    5: at(scene, 0, 0.55), 2: at(scene, 0, 0.8),
    4: at(scene, 1, 0.45), 1: at(scene, 1, 0.58), 11: at(scene, 1, 0.71), 8: at(scene, 1, 0.84),
  };
  const lit = ease(f, at(scene, 2, 0.05), 12) * (1 - ease(f, at(scene, 2, 0.05) + 24, 12) * 0.5);
  const rowsOut = at(scene, 4, 0);
  const ans = at(scene, 3, 0.9);
  const rows = [
    [1, 2, 4, 5, 8, 11],
    [14, 15, 17, 18, 21, 24],
    [27, 28, 30, 31, 34, 37],
    [40, 41, 43, 44, 47, 50],
  ];
  const { fps } = useVideoConfig();
  const pp = pop(f, ans, fps);
  return (
    <>
      <Stage>
        <circle cx={CX} cy={clockCy} r={clockR} fill="none" stroke={C.line} strokeWidth={6} />
        {STAR.map(([a, b], k) => {
          if (touches1213(a, b)) return null;
          return <Edge key={k} a={hp(a)} b={hp(b)} color={isShort(a, b) ? G8 : G5} gap={36} w={7} o={0.55} />;
        })}
        {range(13).map((i) => {
          const h = i + 1;
          const t = chosenAt[h];
          const on = t !== undefined && f >= t;
          const dead = h >= 12;
          const st: NodeSt = on ? { ...CHOSEN, s: 1 + 0.12 * lit } : dead ? { fill: '#eceef4', color: C.muted, stroke: C.muted } : {};
          return <Node key={h} p={hp(h)} label={h} {...st} />;
        })}
      </Stage>
      {rows.map((r, i) => (
        <NumRow key={i} x={1000} y={130 + i * 82} nums={r} start={at(scene, 2, 0.25 + 0.15 * i)} out={rowsOut} />
      ))}
      <Eq y={470} start={at(scene, 2, 0.8)} size={66} out={rowsOut} tex={`6 \\times 4 = 24`} />
      {pp > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 590, width: 480, height: 170, borderRadius: 40, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pp})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          24 (C)
        </div>
      )}
      <Sequence from={ans} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1240} y={640} start={ans + 4} seed={5} />
      <Say y={160} start={at(scene, 4, 0.15)} size={52}>
        When the two gaps add up to a small number:
      </Say>
      <Say y={280} start={at(scene, 4, 0.5)} size={64} color={C.primary} weight={900}>
        use a clock!
      </Say>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aOut = at(scene, 2, 0);
  const bOut = at(scene, 4, 0);
  const strip1 = (x0: number, y0: number, to: number, chosen: (n: number) => boolean, bad: [number, number], when: number, color: string, label: string, cw = 100) => {
    const pos = stripPos(x0, y0, cw, 84, to);
    const red = ease(f, when, 12);
    return (
      <>
        <Strip x0={x0} y0={y0} cw={cw} ch={84} cols={to} to={to} cell={(n) => (chosen(n) ? { fill: 'rgba(33,196,93,0.2)', stroke: C.green } : { o: 0.5 })} />
        <Ringed p={pos(bad[0])} o={red} w={cw - 4} h={80} />
        <Ringed p={pos(bad[1])} o={red} w={cw - 4} h={80} />
        <Arc a={[pos(bad[0])[0], y0 + 84]} b={[pos(bad[1])[0], y0 + 84]} bend={0} color={color} p={red} />
        {red > 0 && (
          <text x={(pos(bad[0])[0] + pos(bad[1])[0]) / 2} y={y0 + 84 + 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={color} opacity={red}>
            {label}
          </text>
        )}
      </>
    );
  };
  const c26 = (n: number) => n <= 8 || (n >= 17 && n <= 24);
  const c25 = (n: number) => n % 10 >= 1 && n % 10 <= 5 && n !== 6;
  // ring example for the odd loop
  const ringNode = (k: number): NodeSt => (k % 2 === 0 && k <= 10 ? CHOSEN : k === 12 ? { fill: 'none', stroke: C.muted, color: C.muted, dashed: true } : EMPTY);
  const ringO = ease(f, at(scene, 4, 0.05), 12) * (1 - ease(f, at(scene, 5, 0), 10));
  const last = (n: number) => [40, 41, 43, 44, 47, 50].includes(n);
  const lastO = ease(f, at(scene, 6, 0.05), 12);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, aOut, 10) }}>
        <Pill x={110} y={140} color={C.red} style={{ fontSize: 90, padding: '6px 44px', opacity: ease(f, 2, 10) }}>26</Pill>
        <Eq x={420} y={140} start={at(scene, 0, 0.5)} size={56} tex={'1\\text{–}8,\\ 17\\text{–}24,\\ 33\\text{–}40,\\ 49\\text{–}50'} />
        <Eq x={420} y={240} start={at(scene, 0, 0.8)} size={66} color={C.red} tex={'8 + 8 + 8 + 2 = 26'} />
        <Stage>{strip1(300, 420, 10, c26, [1, 6], at(scene, 1, 0.55), C.red, '5 apart')}</Stage>
      </div>
      <div style={{ opacity: ease(f, aOut, 10) * (1 - ease(f, bOut, 10)) }}>
        <Pill x={110} y={140} color={C.red} style={{ fontSize: 90, padding: '6px 44px', opacity: ease(f, aOut, 10) }}>25</Pill>
        <Eq x={420} y={140} start={at(scene, 2, 0.4)} size={56} tex={'1\\text{–}5,\\ 11\\text{–}15,\\ 21\\text{–}25,\\ 31\\text{–}35,\\ 41\\text{–}45'} />
        <Eq x={420} y={240} start={at(scene, 2, 0.8)} size={66} color={C.red} tex={'5 \\times 5 = 25'} />
        <Stage>{strip1(190, 420, 15, (n) => n <= 5 || n >= 11, [3, 11], at(scene, 3, 0.6), C.red, '8 apart', 100)}</Stage>
      </div>
      <Stage>
        <g opacity={ringO}>
          <Loop cy={440} r={250} node={ringNode} />
        </g>
      </Stage>
      <Pill x={110} y={140} color={C.red} style={{ fontSize: 90, padding: '6px 44px', opacity: ease(f, at(scene, 4, 0.02), 10) * (1 - ease(f, at(scene, 5, 0), 10)) }}>25</Pill>
      <Eq y={110} start={at(scene, 4, 0.05)} out={at(scene, 5, 0)} size={60} tex={'50 \\div 2 = 25'} />
      <Say y={200} start={at(scene, 4, 0.1)} out={at(scene, 5, 0)} size={56} color={C.red}>
        half of 13 doesn't fit
      </Say>
      <Say y={330} start={at(scene, 4, 0.5)} out={at(scene, 5, 0)} size={50}>
        6 chosen, 7 not: the odd loop always wastes a spot
      </Say>
      <div style={{ opacity: ease(f, at(scene, 5, 0.05), 10) * (1 - ease(f, at(scene, 6, 0), 10)) }}>
        <Pill x={110} y={140} color={C.red} style={{ fontSize: 90, padding: '6px 44px' }}>23</Pill>
        <Eq x={420} y={150} start={at(scene, 5, 0.45)} size={70} tex={'50 \\times \\dfrac{6}{13} \\approx 23.08 \\to 23'} />
      </div>
      <Stage>
        <Strip x0={420} y0={330} cw={100} ch={84} cols={11} from={40} to={50} cell={(n) => (last(n) ? { fill: 'rgba(33,196,93,0.2)', stroke: C.green } : { o: 0.5 })} o={lastO} />
      </Stage>
      <Say x={420} y={460} w={1300} size={50} start={at(scene, 6, 0.1)}>
        40 to 50 still fits 6
      </Say>
      <Say x={420} y={560} w={1300} size={58} color={C.red} start={at(scene, 6, 0.6)}>
        <span style={{ textDecoration: 'line-through' }}>22</span> <span style={{ textDecoration: 'line-through' }}>23</span> too small
      </Say>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={260} y={130} w={1400} start={4}>
        <span>Choose numbers from 1 to 40.</span>
        <span style={{ opacity: ease(f, at(scene, 1, 0.05), 10) }}> No two may differ by <b style={{ color: G5 }}>3</b> or by <b style={{ color: G8 }}>4</b>. Most you can choose?</span>
      </Card>
      <Stage>
        <Strip x0={460} y0={400} cw={100} ch={84} cols={10} to={40} o={ease(f, 10, 12)} />
      </Stage>
    </>
  );
};

const Sol7Clock = { cx: 560, cy: 470, r: 280 };

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, r } = Sol7Clock;
  const hp = (h: number) => ringPt(h, 7, cx, cy, r);
  const order = [1, 4, 7, 3, 6, 2, 5, 1];
  const draw = (k: number) => ease(f, at(scene, 1, 0.1 + 0.1 * k), 8);
  const lit = (h: number) => (h <= 3 ? ease(f, at(scene, 4, 0.05 + 0.08 * h), 8) : 0);
  const out = at(scene, 4, 0);
  const x0 = 1000;
  const cellPos = (n: number): Pt => [x0 + (n - 36) * 100 + 50, 570];
  const pairs: [number, number][] = [[36, 39], [37, 40]];
  const pa = ease(f, at(scene, 3, 0.3), 14);
  const cellO = ease(f, at(scene, 3, 0.05), 10) * (1 - ease(f, out, 10));
  const rowsA = [[1, 2, 3, 8, 9, 10, 15, 16, 17], [22, 23, 24, 29, 30, 31, 36, 37, 38]];
  return (
    <>
      <Stage>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.line} strokeWidth={6} />
        {range(7).map((k) => (
          <Edge key={k} a={hp(order[k])} b={hp(order[k + 1])} color={G5} p={draw(k)} w={8} gap={41} />
        ))}
        {range(7).map((i) => {
          const h = i + 1;
          const l = lit(h);
          return <Node key={h} p={hp(h)} label={h} r={40} size={54} {...(l > 0.5 ? CHOSEN : {})} />;
        })}
        <g opacity={cellO}>
          {range(5).map((i) => {
            const n = 36 + i;
            const [x, y] = cellPos(n);
            return (
              <g key={n}>
                <rect x={x - 46} y={y - 36} width={92} height={72} rx={14} fill={n === 38 ? 'rgba(245,159,10,0.18)' : C.card} stroke={n === 38 ? C.amber : C.line} strokeWidth={4} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>
                  {n}
                </text>
              </g>
            );
          })}
          {pairs.map(([a, b], i) => (
            <Arc key={i} a={[cellPos(a)[0], cellPos(a)[1] + 42 + i * 16]} b={[cellPos(b)[0], cellPos(b)[1] + 42 + i * 16]} bend={0} color={G5} p={pa} />
          ))}
        </g>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.3)} size={80} out={out} tex={`${cl('#0cc281', '3')} + ${cl('#7b61ff', '4')} = 7`} />
      <Say y={270} start={at(scene, 1, 0.6)} size={50} out={out}>
        any 7 in a row: at most 3
      </Say>
      <Eq y={360} start={at(scene, 2, 0.3)} size={60} out={out} tex={'1\\text{–}35:\\ 5 \\times 3 = 15'} />
      <Say y={460} x={1000} start={at(scene, 3, 0.05)} size={48} out={out}>
        36 to 40: two pairs and 38 alone
      </Say>
      <Eq y={680} start={at(scene, 3, 0.6)} size={66} out={out} tex={'\\text{at most } 3 \\Rightarrow 15 + 3 = 18'} />
      <NumRow x={1000} y={170} nums={[1, 2, 3]} start={at(scene, 4, 0.2)} />
      <NumRow x={1000} y={250} nums={[8, 9, 10]} start={at(scene, 4, 0.35)} />
      <NumRow x={1000} y={330} nums={[15, 16, 17]} start={at(scene, 4, 0.5)} />
      <NumRow x={1380} y={170} nums={[22, 23, 24]} start={at(scene, 4, 0.6)} />
      <NumRow x={1380} y={250} nums={[29, 30, 31]} start={at(scene, 4, 0.7)} />
      <NumRow x={1380} y={330} nums={[36, 37, 38]} start={at(scene, 4, 0.8)} />
      <Say y={470} start={at(scene, 4, 0.5)} size={48}>
        hours 1, 2, 3: three in, four out
      </Say>
      <AnswerBadge x={1560} y={680} value="18" start={at(scene, 5, 0.92)} />
    </>
  );
};

const AnswerBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Loop edgeP={() => 1} />
      </Stage>
      <Say y={200} start={at(scene, 0, 0.1)} size={58}>
        forbidden gap <span style={{ color: C.muted }}>→</span> a line
      </Say>
      <Say y={300} start={at(scene, 0, 0.5)} size={58} color={C.primary}>
        find the loops
      </Say>
      <Say y={450} start={at(scene, 1, 0.1)} size={58}>
        cap each loop
      </Say>
      <Say y={550} start={at(scene, 1, 0.5)} size={48} w={900} color={C.violet}>
        repeat a pattern that hits the cap
      </Say>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(Q1, true),
  'sol1-loop': Sol1Loop,
  'sol1-cap': Sol1Cap,
  'sol1-blocks': Sol1Blocks,
  'sol1-tail': Sol1Tail,
  'sol2-clock': Sol2Clock,
  'sol2-star': Sol2Star,
  'sol2-build': Sol2Build,
  traps: Traps,
  variant: Variant,
  try2: makePause('Choose from 1 to 40. No two differ by 3 or by 4. Most you can choose?', false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the hidden loop, nothing chosen, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Hidden', <span style={{ color: C.violet }}>13 Loop</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Loop cx={340} cy={320} r={240} nodeR={42} size={44} w={13} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
