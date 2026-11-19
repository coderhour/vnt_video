import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import VOICED_RAW from './voiced.json';
import { Badge, Card, Chime, ChoiceChip, ChoiceRow, ERR, Eq, GRN, MarkIcon, OK, Say, SLUG, Tag, TICK, VIO } from './parts';

export { SLUG };

const VOICED = VOICED_RAW as Record<string, number[][]>;

// ---------- shared helpers ----------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [100, 125, 144, 150, 156];
const PX = 1120; // right panel x
const gT = (s: string) => `{\\color{#0cc281}${s}}`; // L things (green)
const vT = (s: string) => `{\\color{#7b61ff}${s}}`; // W things (purple)
const rT = (s: string) => `{\\color{#ef4343}${s}}`;

/** Frame where a phrase starts inside line i of the scene: character position mapped onto the voiced part of the WAV (silences from ffmpeg, voiced.json). */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const v = VOICED[line.file] ?? [[0, line.frames / 30]];
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let time = v[v.length - 1][1];
  for (const [x, y] of v) {
    if (rem <= y - x) {
      time = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(time * 30) + off;
};

const Q = (
  <>
    A rectangle has perimeter 50. Two lines parallel to its long sides and three lines parallel to its short sides cut it into 12 smaller rectangles. The perimeters of the 12 small
    rectangles add up to 170. What is the area of the large rectangle?
  </>
);

// ---------- the big rectangle with its 2 long (green, horizontal) and 3 short (purple, vertical) cuts ----------
type Box = { x: number; y: number; w: number; h: number };
const lerpBox = (a: Box, b: Box, p: number): Box => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });
const HF = [1 / 3, 2 / 3];
const VF = [0.25, 0.5, 0.75];
const BIG: Box = { x: 160, y: 200, w: 900, h: 360 }; // off-scale 2.5 : 1 (the true shape is 3 : 2)
const SCALE: Box = { x: 200, y: 180, w: 750, h: 500 }; // 15 by 10
const VAR: Box = { x: 160, y: 250, w: 640, h: 300 }; // off-scale variant (true 11 by 8)
const VSCALE: Box = { x: 180, y: 190, w: 660, h: 480 }; // 11 by 8
const gold = '#f59f0a';

type LitPiece = { r: number; c: number; o: number; color: string };

const Grid: React.FC<{
  box: Box;
  rows?: number; // 3 = 2 long cuts; 2 = 1 long cut (the variant)
  cols?: number; // 4 = 3 short cuts; 3 = 2 short cuts
  hS?: number[];
  vS?: number[];
  dur?: number;
  tint?: number;
  glowH?: number;
  glowV?: number;
  cutOp?: number;
  lit?: LitPiece[];
  trace?: number;
  glowBorder?: number;
  glowIdx?: number;
}> = ({ box, rows = 3, cols = 4, hS = [-99, -99], vS = [-99, -99, -99], dur = 16, tint = 1e9, glowH = 0, glowV = 0, cutOp = 1, lit = [], trace = 0, glowBorder = 0, glowIdx = -1 }) => {
  const f = useCurrentFrame();
  const { x, y, w, h } = box;
  const cw = w / cols;
  const ch = h / rows;
  const tp = ease(f, tint, 14);
  const per = 2 * (w + h);
  return (
    <Stage>
      <rect x={x} y={y} width={w} height={h} fill="#fff" />
      {tp > 0.01 &&
        range(rows).map((r) => range(cols).map((c) => <rect key={`t${r}-${c}`} x={x + c * cw} y={y + r * ch} width={cw} height={ch} fill={(r + c) % 2 ? C.violetSoft : C.primarySoft} opacity={tp} />))}
      {lit.map((p) => p.o > 0.01 && <rect key={`l${p.r}-${p.c}`} x={x + p.c * cw} y={y + p.r * ch} width={cw} height={ch} fill={p.color} opacity={p.o} />)}
      {range(rows - 1).map((i) => {
        const q = ease(f, hS[i], dur);
        if (q <= 0) return null;
        const yy = y + ((i + 1) / rows) * h;
        return (
          <g key={`h${i}`} opacity={cutOp}>
            {glowH > 0.01 && (glowIdx < 0 || glowIdx === i) && <line x1={x} y1={yy} x2={x + w * q} y2={yy} stroke={GRN} strokeWidth={30} opacity={0.35 * glowH} strokeLinecap="round" />}
            <line x1={x} y1={yy} x2={x + w * q} y2={yy} stroke={GRN} strokeWidth={8} />
          </g>
        );
      })}
      {range(cols - 1).map((j) => {
        const q = ease(f, vS[j], dur);
        if (q <= 0) return null;
        const xx = x + ((j + 1) / cols) * w;
        return (
          <g key={`v${j}`} opacity={cutOp}>
            {glowV > 0.01 && <line x1={xx} y1={y} x2={xx} y2={y + h * q} stroke={VIO} strokeWidth={30} opacity={0.35 * glowV} strokeLinecap="round" />}
            <line x1={xx} y1={y} x2={xx} y2={y + h * q} stroke={VIO} strokeWidth={8} />
          </g>
        );
      })}
      {glowBorder > 0.01 && <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={26} opacity={0.18 * glowBorder} />}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={8} />
      {trace > 0.005 && <rect x={x} y={y} width={w} height={h} fill="none" stroke="#4a5060" strokeWidth={18} opacity={0.55} strokeDasharray={`${per * trace} ${per}`} />}
    </Stage>
  );
};

/** A line that slides from one segment to another. */
type Seg = [number, number, number, number];
const Slide: React.FC<{ from: Seg; to: Seg; a: number; color: string; dur?: number; w?: number; ghost?: number; op?: number }> = ({ from, to, a, color, dur = 22, w = 8, ghost = 1, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, dur);
  const s = from.map((v, i) => lerp(v, to[i], p));
  return (
    <>
      {ghost < 1 && <line x1={from[0]} y1={from[1]} x2={from[2]} y2={from[3]} stroke={color} strokeWidth={w} opacity={(1 - p * (1 - ghost)) * op} />}
      {p > 0.001 && ghost < 1 && <line x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke={color} strokeWidth={w} opacity={op} />}
      {ghost >= 1 && <line x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke={color} strokeWidth={w} opacity={op} />}
    </>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; o: number }> = ({ x1, y1, x2, y2, color, o }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => x2 + Math.cos(a + d) * 22;
  const hy = (d: number) => y2 + Math.sin(a + d) * 22;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * 10} y2={y2 - Math.sin(a) * 10} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${hx(Math.PI - 0.5)},${hy(Math.PI - 0.5)} ${hx(Math.PI + 0.5)},${hy(Math.PI + 0.5)}`} fill={color} />
    </g>
  );
};

/** KaTeX row that grows part by part (earlier parts never move). */
const EqSeq: React.FC<{ x: number; y: number; parts: string[]; starts: number[]; end?: number; size?: number; color?: string }> = ({ x, y, parts, starts, end, size = 56, color }) => {
  const f = useCurrentFrame();
  return (
    <>
      {parts.map((_, i) => {
        const tex = parts.slice(0, i + 1).join(' ') + (i < parts.length - 1 ? ` \\phantom{${parts.slice(i + 1).join(' ')}}` : '');
        const o = ease(f, starts[i], 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: i === 0 ? `translateY(${(1 - o) * 16}px)` : undefined }}>
            <Tex tex={tex} size={size} color={color} />
          </div>
        );
      })}
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 50, children }) => (
  <Card x={x} y={y} w={0} start={start} end={end} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, padding: '10px 28px' }}>
    {children}
  </Card>
);

const NotToScale: React.FC<{ x: number; y: number; end?: number }> = ({ x, y, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, 8, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 700, color: C.muted, opacity: o, whiteSpace: 'nowrap' }}>not to scale</div>;
};

const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -99, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  if (o < 0.003) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const pulse = (f: number, a: number, b: number, d = 8) => ease(f, a, d) * (1 - ease(f, b, d));

// ---------- intro ----------
const INTRO_BOX: Box = { x: 510, y: 300, w: 900, h: 360 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = ease(f, W(scene, 0, 'one big one'), 26);
  const gH = pulse(f, W(scene, 0, 'Their perimeters'), W(scene, 0, 'give away'));
  const gV = pulse(f, W(scene, 0, 'give away'), W(scene, 0, 'its area'), 8) * 1;
  const q = pop(f, W(scene, 0, 'area'));
  return (
    <Bg>
      <Grid box={INTRO_BOX} tint={-1} glowH={gH} glowV={gV} trace={tr} />
      <Chip x={560} y={720} start={W(scene, 0, 'Their perimeters')} color={GRN}>
        long cuts
      </Chip>
      <Chip x={1000} y={720} start={W(scene, 0, 'give away')} color={VIO}>
        short cuts
      </Chip>
      {q > 0 && (
        <div style={{ position: 'absolute', left: 960 - 85, top: 480 - 85, width: 170, height: 170, borderRadius: 85, background: '#fff', border: `8px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.ink, transform: `scale(${q})` }}>
          ?
        </div>
      )}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SM: Box = { x: 200, y: 540, w: 600, h: 240 };
  const box = lerpBox(INTRO_BOX, SM, ease(f, 0, 22));
  const hS = [at(scene, 1, 0.12), at(scene, 1, 0.12) + 10];
  const vS = [at(scene, 1, 0.55), at(scene, 1, 0.55) + 8, at(scene, 1, 0.55) + 16];
  const tint = at(scene, 2, 0.35);
  // L3: the 12 pieces flash once each in a seeded order
  const rnd = mulberry32(2222);
  const order = range(12).map((i) => [rnd(), i] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  const t0 = W(scene, 3, 'The perimeters');
  const lit: LitPiece[] = order.map((pi, k) => ({ r: Math.floor(pi / 4), c: pi % 4, o: 0.55 * pulse(f, t0 + k * 5, t0 + k * 5 + 8, 4), color: gold }));
  const pulseB = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.5) + 16);
  return (
    <Bg>
      <Card x={120} y={130} w={1680} start={4} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '18px 34px' }}>
        A rectangle has <Mark on={W(scene, 0, 'perimeter')}>perimeter 50</Mark>. <Mark on={W(scene, 1, 'Two lines')}>Two lines parallel to its long sides</Mark> and{' '}
        <Mark on={W(scene, 1, 'Three run')}>three lines parallel to its short sides</Mark> cut it into <Mark on={W(scene, 2, 'twelve')}>12 smaller rectangles</Mark>. The perimeters of the 12 small rectangles{' '}
        <Mark on={W(scene, 3, 'add up')}>add up to 170</Mark>. <Mark on={W(scene, 4, 'What is the area')}>What is the area of the large rectangle?</Mark>
      </Card>
      <ChoiceRow x={330} y={365} items={CH} size={48} start={() => 8} pulse={(i) => at(scene, 4, 0.6) + i * 3} />
      <Grid box={box} hS={hS} vS={vS} tint={tint} lit={lit} glowBorder={pulseB} />
      <Eq x={860} y={545} start={at(scene, 0, 0.45)} tex="P = 50" size={64} />
      <Chip x={860} y={635} start={at(scene, 2, 0.45)} color={C.ink}>
        12 pieces
      </Chip>
      <Chip x={860} y={730} start={W(scene, 3, 'one hundred')} size={46}>
        sum of 12 perimeters = 170
      </Chip>
      <NotToScale x={SM.x} y={SM.y + SM.h + 14} />
    </Bg>
  );
};

// ---------- asked ----------
const ASK: Box = { x: 360, y: 250, w: 900, h: 360 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = ASK;
  const cY = b.y + b.h / 3;
  const slideG = W(scene, 1, 'Each line along');
  const slideV = W(scene, 1, 'Each line across');
  const snap = at(scene, 1, 0.97);
  const cOp = 1 - ease(f, snap, 10);
  const lw = 1 - ease(f, at(scene, 2, 0.02), 10);
  const rowsAt = W(scene, 2, 'Two cuts');
  const colsAt = W(scene, 2, 'three cuts');
  const prodAt = W(scene, 2, 'Three times four');
  return (
    <Bg>
      <Grid box={b} tint={-1} />
      <Stage>
        <Slide from={[b.x, cY, b.x + b.w, cY]} to={[b.x, b.y + b.h + 30, b.x + b.w, b.y + b.h + 30]} a={slideG} color={GRN} w={12} ghost={1} op={ease(f, slideG - 4, 4) * cOp} />
        <Slide from={[b.x + b.w / 4, b.y, b.x + b.w / 4, b.y + b.h]} to={[b.x - 30, b.y, b.x - 30, b.y + b.h]} a={slideV} color={VIO} w={12} ghost={1} op={ease(f, slideV - 4, 4) * cOp} />
      </Stage>
      <Fade a={at(scene, 0, 0.25)} b={at(scene, 2, 0.02)}>
        <div style={{ position: 'absolute', left: b.x + b.w / 2 - 30, top: b.y + b.h + 40, fontSize: 68, fontWeight: 900, color: GRN }}>L</div>
        <div style={{ position: 'absolute', left: b.x - 120, top: b.y + b.h / 2 - 45, fontSize: 68, fontWeight: 900, color: VIO }}>W</div>
      </Fade>
      <Eq x={1330} y={265} start={W(scene, 0, 'We want')} tex={`\\text{area} = ${gT('L')} \\times ${vT('W')}`} size={56} />
      {/* L2: rows and columns */}
      {range(3).map((r) => (
        <Say key={`r${r}`} x={b.x - 56} y={b.y + r * (b.h / 3) + b.h / 6 - 36} start={rowsAt + 10 + r * 5} size={60} color={GRN}>
          {r + 1}
        </Say>
      ))}
      {range(4).map((c) => (
        <Say key={`c${c}`} x={b.x + c * (b.w / 4) + b.w / 8} y={b.y - 80} start={colsAt + 10 + c * 5} size={60} color={VIO} center>
          {c + 1}
        </Say>
      ))}
      <Chip x={1330} y={380} start={rowsAt} color={GRN} size={46}>
        2 cuts → 3 rows
      </Chip>
      <Chip x={1330} y={480} start={colsAt} color={VIO} size={46}>
        3 cuts → 4 columns
      </Chip>
      <Eq x={1330} y={590} start={prodAt} tex="3 \times 4 = 12" size={72} />
    </Bg>
  );
};

// ---------- try1 (pause) ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1130} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '18px 30px' }}>
      {Q}
    </Card>
    <ChoiceRow x={120} y={470} items={CH} size={46} start={() => -10} />
    <Grid box={{ x: 160, y: 590, w: 550, h: 220 }} />
    <NotToScale x={760} y={770} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </Bg>
);

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = BIG;
  const trace = ease(f, W(scene, 0, 'Outside'), 40);
  const pairA = pulse(f, at(scene, 1, 0.05), at(scene, 2, 0.0));
  const lit: LitPiece[] = [
    { r: 0, c: 1, o: 0.4 * pairA, color: C.blue },
    { r: 1, c: 1, o: 0.4 * pairA, color: C.blue },
  ];
  const cuts5 = pulse(f, W(scene, 3, 'five cuts'), at(scene, 4, 0.0), 10);
  const slideA = W(scene, 4, 'Two long cuts');
  const slideB = W(scene, 4, 'three short cuts');
  const gone = ease(f, slideA, 4);
  const barY1 = 660;
  const barY2 = 790;
  const yCut = (i: number) => b.y + HF[i] * b.h;
  const xCut = (j: number) => b.x + VF[j] * b.w;
  const gBar = (i: number): Seg => [170 + i * 270, barY1, 170 + i * 270 + 220, barY1];
  const vBar = (j: number): Seg => [170 + j * 190, barY2, 170 + j * 190 + 100, barY2];
  return (
    <Bg>
      <Grid box={b} tint={-1} lit={lit} trace={trace} glowH={cuts5} glowV={cuts5} cutOp={1 - gone} />
      <NotToScale x={b.x} y={b.y + b.h + 14} end={slideA} />
      {/* L0 */}
      <Chip x={160} y={625} start={at(scene, 0, 0.1)} end={at(scene, 1, 0)} color={C.ink} size={44}>
        12 pieces
      </Chip>
      <Chip x={160} y={705} start={W(scene, 0, 'Outside')} end={at(scene, 1, 0)} color="#4a5060" size={44}>
        outside: counted once
      </Chip>
      <Eq x={730} y={696} start={W(scene, 0, 'fifty')} end={at(scene, 1, 0)} tex="50" size={72} />
      {/* L1: the shared wall */}
      <Stage>
        <Arrow x1={b.x + 1.5 * (b.w / 4)} y1={b.y + 0.08 * b.h} x2={b.x + 1.5 * (b.w / 4)} y2={yCut(0) - 18} color={C.blue} o={pairA} />
        <Arrow x1={b.x + 1.5 * (b.w / 4)} y1={b.y + 0.58 * b.h} x2={b.x + 1.5 * (b.w / 4)} y2={yCut(0) + 18} color={C.blue} o={pairA} />
      </Stage>
      <Tag x={b.x + 400} y={b.y + b.h + 50} start={at(scene, 1, 0.08)} end={at(scene, 2, 0.0)} color={C.blue} size={44}>
        counted by both
      </Tag>
      {/* L2 */}
      <EqSeq x={PX} y={200} parts={['170', '- \\, 50', '= \\, 120']} starts={[at(scene, 2, 0.02), W(scene, 2, 'minus'), W(scene, 2, 'is one hundred twenty')]} size={64} />
      <Say x={PX} y={285} start={W(scene, 2, "That's every cut")} size={38} color={C.muted}>
        cuts, counted twice
      </Say>
      {/* L3 */}
      <EqSeq x={PX} y={400} parts={['120', '\\div \\, 2', '= \\, 60']} starts={[at(scene, 3, 0.02), W(scene, 3, 'Half'), W(scene, 3, 'is sixty')]} size={64} />
      <Say x={PX} y={485} start={W(scene, 3, 'five cuts')} size={38} color={C.muted}>
        all 5 cuts
      </Say>
      {/* L4: the cuts slide off into L + L and W + W + W */}
      <Stage>
        {range(2).map((i) => (
          <Slide key={`g${i}`} from={[b.x, yCut(i), b.x + b.w, yCut(i)]} to={gBar(i)} a={slideA + i * 6} color={GRN} w={12} />
        ))}
        {range(3).map((j) => (
          <Slide key={`v${j}`} from={[xCut(j), b.y, xCut(j), b.y + b.h]} to={vBar(j)} a={slideB + j * 6} color={VIO} w={12} />
        ))}
      </Stage>
      <Fade a={slideA + 14}>
        <Say x={170 + 110} y={barY1 - 80} start={slideA + 14} size={56} color={GRN} center>L</Say>
        <Say x={170 + 270 + 110} y={barY1 - 80} start={slideA + 20} size={56} color={GRN} center>L</Say>
        <Say x={170 + 245} y={barY1 - 40} start={slideA + 17} size={64} color={C.ink} center>+</Say>
      </Fade>
      <Fade a={slideB + 14}>
        {range(3).map((j) => (
          <Say key={j} x={170 + j * 190 + 50} y={barY2 - 80} start={slideB + 14 + j * 5} size={56} color={VIO} center>W</Say>
        ))}
        <Say x={170 + 145} y={barY2 - 40} start={slideB + 17} size={64} color={C.ink} center>+</Say>
        <Say x={170 + 335} y={barY2 - 40} start={slideB + 22} size={64} color={C.ink} center>+</Say>
      </Fade>
      <Eq x={PX} y={600} start={W(scene, 4, 'two times L')} tex={`${gT('2L')} + ${vT('3W')} = 60`} size={72} />
    </Bg>
  );
};

// ---------- solution 1, solve ----------
const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3, 0);
  const morph = ease(f, L3 + 4, 26);
  const box = lerpBox(BIG, SCALE, morph);
  const rowsOut = ease(f, L3 + 2, 10);
  const pauseEnd = at(scene, 3, PAUSE_150);
  const endL3 = at(scene, 3, 0.97);
  const hl = pulse(f, at(scene, 1, 0.02), at(scene, 2, 0));
  const row = (y: number, o = 1): React.CSSProperties => ({ position: 'absolute', left: PX, top: y, opacity: o });
  void row;
  return (
    <Bg>
      <Grid box={box} tint={-1} />
      <Fade b={L3 + 2}>
        <NotToScale x={BIG.x} y={BIG.y + BIG.h + 14} />
      </Fade>
      <Fade a={W(scene, 3, 'fifteen')}>
        <div style={{ position: 'absolute', left: SCALE.x + SCALE.w / 2 - 40, top: SCALE.y + SCALE.h + 18, fontSize: 68, fontWeight: 900, color: GRN }}>15</div>
      </Fade>
      <Fade a={W(scene, 3, 'times ten') + 8}>
        <div style={{ position: 'absolute', left: SCALE.x - 110, top: SCALE.y + SCALE.h / 2 - 45, fontSize: 68, fontWeight: 900, color: VIO }}>10</div>
      </Fade>
      {/* rows, fading out when the rectangle morphs */}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - rowsOut }}>
        <div style={{ position: 'absolute', left: PX - 30, top: 175, width: 510, height: 190, borderRadius: 24, background: C.violetSoft, border: `5px solid ${VIO}`, opacity: hl }} />
        <Eq x={PX} y={200} start={-99} tex={`${gT('2L')} + ${vT('3W')} = 60`} />
        <Eq x={PX} y={290} start={at(scene, 0, 0.35)} tex={`${gT('2L')} + ${vT('2W')} = 50`} />
        <Tag x={1620} y={204} start={W(scene, 1, 'one extra')} end={at(scene, 2, 0)} color={VIO} size={32}>
          one extra W
        </Tag>
        <EqSeq x={PX} y={400} parts={[vT('W'), '= \\, 60', '- \\, 50', '= \\, 10']} starts={[at(scene, 1, 0.45), W(scene, 1, 'sixty minus'), W(scene, 1, 'minus fifty'), W(scene, 1, 'W is ten')]} />
        <EqSeq x={PX} y={505} parts={[vT('2W'), '= \\, 20']} starts={[at(scene, 2, 0.02), W(scene, 2, 'is twenty')]} />
        <EqSeq x={PX} y={610} parts={[gT('2L'), '= \\, 50', '- \\, 20', '= \\, 30']} starts={[W(scene, 2, 'so two times L'), W(scene, 2, 'is fifty'), W(scene, 2, 'minus twenty'), W(scene, 2, 'which is thirty')]} />
        <EqSeq x={PX} y={715} parts={[gT('L'), '= \\, 15']} starts={[W(scene, 2, 'L is fifteen'), W(scene, 2, 'fifteen')]} />
      </div>
      {/* L3: the area */}
      <Eq x={PX} y={250} start={W(scene, 3, 'fifteen')} tex={`${gT('15')} \\times ${vT('10')}`} size={72} />
      <Eq x={PX + 295} y={250} start={pauseEnd} tex="= 150" size={72} />
      <Confetti x={1500} y={640} start={endL3 - 6} seed={42} />
      <Badge x={1500} y={640} start={endL3 - 4} text="D · 150" />
      <Chime at={endL3} />
      {/* L4: check */}
      <EqSeq x={PX} y={440} parts={[gT('15') + ' + ' + vT('10'), '= \\, 25', '= \\, 50 \\div 2']} starts={[at(scene, 4, 0.08), W(scene, 4, 'twenty-five'), W(scene, 4, 'half of fifty')]} size={60} />
    </Bg>
  );
};

// ---------- solution 2: add up the pieces ----------
const XB: Box = { x: 160, y: 170, w: 900, h: 360 };
const G = 16;
const BAR_Y0 = 600;
const BAR_P = 28;
const WB_X0 = 1150;
const WB_P = 30;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gp = ease(f, at(scene, 0, 0.1), 24);
  const g = G * gp;
  const cw = XB.w / 4;
  const ch = XB.h / 3;
  const px0 = (c: number) => XB.x + c * cw + g / 2;
  const px1 = (c: number) => XB.x + (c + 1) * cw - g / 2;
  const py0 = (r: number) => XB.y + r * ch + g / 2;
  const py1 = (r: number) => XB.y + (r + 1) * ch - g / 2;
  // slide schedule
  const topA = [W(scene, 1, 'four tops'), at(scene, 2, 0.02), W(scene, 2, 'Three rows'), W(scene, 2, 'Three rows') + 14, W(scene, 2, 'Three rows') + 28, W(scene, 2, 'Three rows') + 42];
  // bar k: 0 row0 tops, 1 row0 bottoms, 2 row1 tops, 3 row1 bottoms, 4 row2 tops, 5 row2 bottoms
  const lStart = [topA[0], topA[1], topA[2], topA[3], topA[4], topA[5]];
  const leftA = [W(scene, 3, 'three left'), at(scene, 4, 0.02)];
  const wFour = W(scene, 4, 'Four columns');
  // W bar k: 0 col0 left, 1 col0 right, 2 col1 left, 3 col1 right, ...
  const wStart = [leftA[0], leftA[1], wFour, wFour + 12, wFour + 24, wFour + 36, wFour + 48, wFour + 60];
  const segs: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const kTop = r * 2;
      const kBot = r * 2 + 1;
      const ex0 = XB.x + c * cw + 2; // contiguous bar x range
      const ex1 = XB.x + (c + 1) * cw - 2;
      segs.push(
        <Slide key={`t${r}${c}`} from={[px0(c), py0(r), px1(c), py0(r)]} to={[ex0, BAR_Y0 + kTop * BAR_P, ex1, BAR_Y0 + kTop * BAR_P]} a={lStart[kTop] + c * 3} color={GRN} w={12} ghost={0.22} dur={24} />,
        <Slide key={`b${r}${c}`} from={[px0(c), py1(r), px1(c), py1(r)]} to={[ex0, BAR_Y0 + kBot * BAR_P, ex1, BAR_Y0 + kBot * BAR_P]} a={lStart[kBot] + c * 3} color={GRN} w={12} ghost={0.22} dur={24} />,
      );
      const kL = c * 2;
      const kR = c * 2 + 1;
      const ey0 = XB.y + r * ch + 2;
      const ey1 = XB.y + (r + 1) * ch - 2;
      segs.push(
        <Slide key={`l${r}${c}`} from={[px0(c), py0(r), px0(c), py1(r)]} to={[WB_X0 + kL * WB_P, ey0, WB_X0 + kL * WB_P, ey1]} a={wStart[kL] + r * 3} color={VIO} w={12} ghost={0.22} dur={24} />,
        <Slide key={`r${r}${c}`} from={[px1(c), py0(r), px1(c), py1(r)]} to={[WB_X0 + kR * WB_P, ey0, WB_X0 + kR * WB_P, ey1]} a={wStart[kR] + r * 3} color={VIO} w={12} ghost={0.22} dur={24} />,
      );
    }
  }
  const row0 = pulse(f, W(scene, 1, 'Look at one row'), W(scene, 1, 'Its four tops') + 30, 10);
  const col0 = pulse(f, W(scene, 3, 'Now one column'), W(scene, 3, 'Its three left') + 30, 10);
  return (
    <Bg>
      <Stage>
        {range(3).map((r) => range(4).map((c) => <rect key={`p${r}${c}`} x={px0(c)} y={py0(r)} width={px1(c) - px0(c)} height={py1(r) - py0(r)} fill="#fff" />))}
        {row0 > 0.01 && <rect x={XB.x - 10} y={py0(0) - 8} width={XB.w + 20} height={ch - g + 16} rx={12} fill={C.primarySoft} stroke={GRN} strokeWidth={4} opacity={row0} />}
        {col0 > 0.01 && <rect x={px0(0) - 8} y={XB.y - 10} width={cw - g + 16} height={XB.h + 20} rx={12} fill={C.violetSoft} stroke={VIO} strokeWidth={4} opacity={col0} />}
        {segs}
      </Stage>
      <Say x={XB.x + XB.w + 28} y={BAR_Y0 - 40} start={W(scene, 1, 'full length')} size={64} color={GRN}>L</Say>
      <Say x={WB_X0 + 90} y={XB.y - 82} start={W(scene, 3, 'full width')} size={64} color={VIO}>W</Say>
      <Chip x={1120} y={640} start={W(scene, 2, 'each with')} color={GRN} size={50}>
        3 × 2 = 6
      </Chip>
      <Eq x={1120} y={740} start={W(scene, 2, 'six times L')} tex={`${gT('6L')}`} size={72} />
      <Chip x={1480} y={230} start={W(scene, 4, 'each with')} color={VIO} size={50}>
        4 × 2 = 8
      </Chip>
      <Eq x={1480} y={330} start={W(scene, 4, 'eight times W')} tex={`${vT('8W')}`} size={72} />
    </Bg>
  );
};

// ---------- solution 2, solve ----------
const Sol2Solve: SceneComponent = ({ scene }) => {
  const b: Box = { x: 160, y: 230, w: 720, h: 288 };
  return (
    <Bg>
      <Grid box={b} />
      <NotToScale x={b.x} y={b.y + b.h + 14} />
      {/* L0..L2 rows */}
      <Eq x={PX} y={200} start={at(scene, 0, 0.2)} tex={`${gT('6L')} + ${vT('8W')} = 170`} />
      <Fade b={at(scene, 3, 0)}>
        <EqSeq x={PX} y={300} parts={[gT('L') + ' + ' + vT('W'), '= \\, 25']} starts={[at(scene, 1, 0.02), W(scene, 1, 'twenty-five')]} />
        <Say x={PX + 430} y={316} start={W(scene, 1, 'half of fifty')} size={38} color={C.muted}>50 ÷ 2</Say>
        <EqSeq x={PX} y={400} parts={[gT('6L') + ' + ' + vT('6W'), '= \\, 150']} starts={[W(scene, 1, 'Six times'), W(scene, 1, 'one hundred fifty')]} />
        <Say x={PX + 570} y={416} start={W(scene, 1, 'Six times')} size={38} color={C.muted}>6 × 25</Say>
        <EqSeq x={PX} y={510} parts={[vT('2W'), '= \\, 170', '- \\, 150', '= \\, 20']} starts={[W(scene, 2, 'leaves'), at(scene, 2, 0.02), W(scene, 2, 'minus'), W(scene, 2, 'which is twenty')]} />
        <EqSeq x={PX} y={620} parts={[vT('W'), '= \\, 10']} starts={[W(scene, 2, 'W is ten'), W(scene, 2, 'ten again')]} />
      </Fade>
      {/* L3 rows */}
      <EqSeq x={PX} y={300} parts={[gT('L'), '= \\, 25', '- \\, 10', '= \\, 15']} starts={[at(scene, 3, 0.04), W(scene, 3, 'twenty-five'), W(scene, 3, 'minus ten'), W(scene, 3, 'fifteen')]} end={at(scene, 4, 0)} />
      <EqSeq x={PX} y={415} parts={[gT('15') + ' \\times ' + vT('10'), '= \\, 150']} starts={[W(scene, 3, 'The area'), W(scene, 3, 'again')]} end={at(scene, 4, 0)} />
      <Fade a={W(scene, 3, 'again')} b={at(scene, 4, 0)}>
        <div style={{ position: 'absolute', left: PX, top: 545 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 800, color: OK }}>
            <MarkIcon ok size={60} start={W(scene, 3, 'again')} />
            same answer
          </div>
        </div>
      </Fade>
      <Card x={420} y={620} w={0} start={at(scene, 4, 0.02)} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: 54, fontWeight: 900 }}>
        count the pieces: no trick needed
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const CARD_W = 860;
const CARD_H = 312;
const CARDS = {
  A: { x: 60, y: 215, letter: 'A', v: 100, L: '20', W: '5', rw: 180, rh: 45 },
  C: { x: 980, y: 215, letter: 'C', v: 144, L: '16', W: '9', rw: 180, rh: 101 },
  E: { x: 60, y: 535, letter: 'E', v: 156, L: '13', W: '12', rw: 175, rh: 161 },
  B: { x: 980, y: 535, letter: 'B', v: 125, L: '12.5', W: '10', rw: 180, rh: 144 },
} as const;
const COL = 320; // right column offset inside a card
const TrapCard: React.FC<{ k: keyof typeof CARDS; start: number; strike?: number; children?: React.ReactNode; wOk?: number }> = ({ k, start, strike = 1e9, children, wOk = 1e9 }) => {
  const f = useCurrentFrame();
  const c = CARDS[k];
  const o = ease(f, start, 14) * (1 - 0.45 * ease(f, strike, 10));
  const sk = ease(f, strike, 12);
  const rx = c.x + 110;
  const ry = c.y + 110;
  const okNow = k === 'B' && f >= wOk;
  return (
    <>
      <div style={{ position: 'absolute', left: c.x, top: c.y, width: CARD_W, height: CARD_H, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${ERR}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }} />
      <div style={{ opacity: o }}>
        <ChoiceChip x={c.x + COL} y={c.y + 18} letter={c.letter} value={c.v} start={start} size={56} />
        <Stage>
          <rect x={rx} y={ry} width={c.rw} height={c.rh} fill={C.violetSoft} stroke={C.ink} strokeWidth={7} />
        </Stage>
        <div style={{ position: 'absolute', left: rx + c.rw / 2, top: ry - 70, fontSize: 52, fontWeight: 900, color: k === 'B' ? ERR : GRN, transform: 'translateX(-50%)' }}>{c.L}</div>
        <div style={{ position: 'absolute', left: rx - 14, top: ry + c.rh / 2, fontSize: 52, fontWeight: 900, color: okNow ? OK : VIO, transform: 'translate(-100%, -50%)' }}>{c.W}</div>
        {k === 'B' && <MarkIcon ok size={46} x={rx - 62} y={ry + c.rh / 2 + 36} start={wOk} />}
        {children}
      </div>
      {sk > 0.01 && (
        <Stage>
          <g stroke={ERR} strokeWidth={10} strokeLinecap="round" opacity={0.9}>
            <line x1={c.x + 20} y1={c.y + 20} x2={c.x + 20 + (CARD_W - 40) * sk} y2={c.y + 20 + (CARD_H - 40) * sk} />
            <line x1={c.x + CARD_W - 20} y1={c.y + 20} x2={c.x + CARD_W - 20 - (CARD_W - 40) * sk} y2={c.y + 20 + (CARD_H - 40) * sk} />
          </g>
        </Stage>
      )}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ex = (k: keyof typeof CARDS) => CARDS[k].x + COL;
  const ey = (k: keyof typeof CARDS) => CARDS[k].y;
  const sA = at(scene, 1, 0.98);
  const sC = at(scene, 2, 0.98);
  const sE = at(scene, 4, 0.98);
  const sB = at(scene, 6, 0.98);
  const habit = at(scene, 7, 0.02);
  const cardsOp = 1 - 0.85 * ease(f, habit, 12);
  const verdict = (k: keyof typeof CARDS, at0: number, word: string) => (
    <>
      <Eq x={ex(k)} y={ey(k) + 195} start={at0 - 10} tex={rT('\\neq 170')} size={52} />
      <Say x={ex(k) + 210} y={ey(k) + 205} start={at0} size={42} color={ERR}>{word}</Say>
    </>
  );
  return (
    <Bg>
      <div style={{ opacity: cardsOp }}>
        <Chip x={130} y={125} start={at(scene, 0, 0.15)} color={C.ink} size={44}>
          perimeter 50
        </Chip>
        <Eq x={700} y={115} start={W(scene, 0, 'Test each')} tex="6L + 8W \overset{?}{=} 170" size={64} />
        <TrapCard k="A" start={at(scene, 1, 0.02)} strike={sA}>
          <Eq x={ex('A')} y={ey('A') + 110} start={at(scene, 1, 0.3)} tex="6 \times 20 + 8 \times 5 = 160" size={46} />
          {verdict('A', W(scene, 1, 'Too small'), 'too small')}
        </TrapCard>
        <TrapCard k="C" start={at(scene, 2, 0.02)} strike={sC}>
          <Eq x={ex('C')} y={ey('C') + 110} start={at(scene, 2, 0.35)} tex="6 \times 16 + 8 \times 9 = 168" size={46} />
          {verdict('C', W(scene, 2, 'So close'), 'so close')}
        </TrapCard>
        <TrapCard k="E" start={at(scene, 3, 0.02)} strike={sE}>
          <Eq x={ex('E')} y={ey('E') + 110} start={at(scene, 4, 0.3)} tex="6 \times 13 + 8 \times 12 = 174" size={46} />
          {verdict('E', W(scene, 4, 'Too much'), 'too much')}
        </TrapCard>
        <TrapCard k="B" start={at(scene, 5, 0.02)} strike={sB} wOk={at(scene, 5, 0.3)}>
          <Eq x={ex('B')} y={ey('B') + 95} start={at(scene, 5, 0.55)} tex="12.5 \times 10 = 125" size={46} />
          <Eq x={ex('B')} y={ey('B') + 160} start={W(scene, 6, 'Twelve and a half')} tex="\tfrac{50}{4} = 12.5" size={46} />
          <Say x={ex('B') + 300} y={ey('B') + 172} start={W(scene, 6, 'a square')} size={32} color={C.muted}>a square's side</Say>
          <Eq x={ex('B')} y={ey('B') + 228} start={W(scene, 6, 'But L plus W')} tex={rT('12.5 + 10 \\neq 25')} size={46} />
        </TrapCard>
      </div>
      <Card x={380} y={330} w={1160} start={habit} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '30px 40px' }}>
        A perimeter alone can't pin down a rectangle. <span style={{ color: GRN }}>Let the second fact decide.</span>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VBOX: Box = { x: 200, y: 450, w: 640, h: 300 };
const VarCard: React.FC<{ scene: Scene; full?: boolean }> = ({ scene, full }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => (full ? -99 : at(scene, i, t));
  return (
    <Card x={120} y={125} w={1680} start={full ? -10 : 2} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '18px 34px' }}>
      <span style={{ opacity: ease(f, s(0, 0.2), 10) }}>A rectangle has perimeter 38.</span>{' '}
      <span style={{ opacity: ease(f, s(1, 0.05), 10) }}>One line parallel to its long sides and two lines parallel to its short sides cut it into 6 smaller rectangles.</span>{' '}
      <span style={{ opacity: ease(f, s(2, 0.05), 10) }}>The perimeters of the 6 small rectangles add up to 92. What is the area?</span>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCard scene={scene} />
    <Grid box={VBOX} rows={2} cols={3} hS={[at(scene, 1, 0.1), 1e9]} vS={[at(scene, 1, 0.35), at(scene, 1, 0.35) + 10, 1e9]} />
    <Eq x={900} y={470} start={at(scene, 0, 0.5)} tex="P = 38" size={64} />
    <Chip x={900} y={570} start={W(scene, 1, 'six pieces')} color={C.ink}>
      6 pieces
    </Chip>
    <NotToScale x={VBOX.x} y={VBOX.y + VBOX.h + 14} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCard scene={scene} full />
    <Grid box={{ x: 200, y: 450, w: 640, h: 300 }} rows={2} cols={3} />
    <Chip x={900} y={470} start={-10} color={C.ink}>
      P = 38
    </Chip>
    <NotToScale x={200} y={764} />
    <Countdown scene={scene} seconds={5} x={1500} y={620} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3, 0);
  const morph = ease(f, L3 + 2, 26);
  const box = lerpBox(VAR, VSCALE, morph);
  const rowsOut = ease(f, L3 + 2, 10);
  const endL = at(scene, 3, 0.97);
  const pauseEnd = at(scene, 3, PAUSE_88);
  const slide = at(scene, 1, 0.3);
  const barY = 640;
  const yC = VAR.y + VAR.h / 2;
  return (
    <Bg>
      <Grid box={box} rows={2} cols={3} tint={-1} cutOp={1 - ease(f, slide, 4) * (1 - morph)} />
      <Stage>
        <Slide from={[VAR.x, yC, VAR.x + VAR.w, yC]} to={[170, barY, 390, barY]} a={slide} color={GRN} w={12} op={1 - morph} />
        {range(2).map((j) => (
          <Slide key={j} from={[VAR.x + ((j + 1) / 3) * VAR.w, VAR.y, VAR.x + ((j + 1) / 3) * VAR.w, VAR.y + VAR.h]} to={[480 + j * 190, barY, 580 + j * 190, barY]} a={slide + 8 + j * 6} color={VIO} w={12} op={1 - morph} />
        ))}
      </Stage>
      <div style={{ opacity: 1 - morph }}>
        <Fade a={slide + 14}>
          <Say x={280} y={barY - 85} start={slide + 14} size={56} color={GRN} center>L</Say>
          <Say x={530} y={barY - 85} start={slide + 18} size={56} color={VIO} center>W</Say>
          <Say x={720} y={barY - 85} start={slide + 22} size={56} color={VIO} center>W</Say>
          <Say x={625} y={barY - 42} start={slide + 20} size={64} color={C.ink} center>+</Say>
          <Say x={430} y={barY - 42} start={slide + 14} size={64} color={C.ink} center>+</Say>
        </Fade>
      </div>
      <Fade b={slide}>
        <NotToScale x={VAR.x} y={VAR.y + VAR.h + 14} />
      </Fade>
      <Fade a={W(scene, 3, 'eleven')}>
        <div style={{ position: 'absolute', left: VSCALE.x + VSCALE.w / 2 - 40, top: VSCALE.y + VSCALE.h + 18, fontSize: 68, fontWeight: 900, color: GRN }}>11</div>
      </Fade>
      <Fade a={W(scene, 3, 'times eight') + 8}>
        <div style={{ position: 'absolute', left: VSCALE.x - 100, top: VSCALE.y + VSCALE.h / 2 - 45, fontSize: 68, fontWeight: 900, color: VIO }}>8</div>
      </Fade>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - rowsOut }}>
        <EqSeq x={PX} y={190} parts={['92', '- \\, 38', '= \\, 54']} starts={[at(scene, 0, 0.02), W(scene, 0, 'minus'), W(scene, 0, 'is fifty-four')]} size={64} />
        <Say x={PX} y={275} start={W(scene, 0, "That's the cuts")} size={38} color={C.muted}>cuts, counted twice</Say>
        <EqSeq x={PX} y={340} parts={['54', '\\div \\, 2', '= \\, 27']} starts={[at(scene, 1, 0.02), W(scene, 1, 'Half'), W(scene, 1, 'twenty-seven')]} size={64} />
        <Eq x={PX} y={440} start={W(scene, 1, 'L plus two W')} tex={`${gT('L')} + ${vT('2W')} = 27`} size={64} />
        <EqSeq x={PX} y={550} parts={[gT('L') + ' + ' + vT('W'), '= \\, 19']} starts={[W(scene, 2, 'L plus W'), W(scene, 2, 'nineteen')]} size={64} />
        <Say x={PX + 480} y={565} start={W(scene, 2, 'half of thirty-eight')} size={38} color={C.muted}>38 ÷ 2</Say>
        <EqSeq x={PX} y={665} parts={[vT('W'), '= \\, 27', '- \\, 19', '= \\, 8']} starts={[W(scene, 2, 'Twenty-seven'), W(scene, 2, 'Twenty-seven'), W(scene, 2, 'minus nineteen'), W(scene, 2, 'one W: eight')]} size={64} />
      </div>
      <EqSeq x={PX} y={230} parts={[gT('L'), '= \\, 19', '- \\, 8', '= \\, 11']} starts={[at(scene, 3, 0.06), W(scene, 3, 'nineteen'), W(scene, 3, 'minus eight'), W(scene, 3, 'eleven')]} size={64} />
      <Eq x={PX} y={350} start={W(scene, 3, 'The area is')} tex={`${gT('11')} \\times ${vT('8')}`} size={72} />
      <Eq x={PX + 260} y={350} start={pauseEnd} tex="= 88" size={72} />
      <Confetti x={1520} y={650} start={endL - 6} seed={88} />
      <Badge x={1520} y={650} start={endL - 4} text="88" />
      <Chime at={endL} />
    </Bg>
  );
};

// ---------- recap ----------
const RBOX: Box = { x: 510, y: 420, w: 900, h: 360 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = pulse(f, at(scene, 0, 0.35), at(scene, 1, 0.0), 12);
  const lit: LitPiece[] = [range(4).map((c) => ({ r: 0, c, o: 0.35 * g, color: C.blue })), range(4).map((c) => ({ r: 1, c, o: 0.35 * g, color: gold }))].flat();
  return (
    <Bg>
      <Grid box={RBOX} tint={-1} lit={lit} glowH={g} glowIdx={0} />
      <Fade b={at(scene, 1, 0)}>
        <Card x={360} y={160} w={1200} start={at(scene, 0, 0.05)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
          Every cut is a wall shared by two pieces: it's counted twice.
        </Card>
      </Fade>
      <Card x={140} y={160} w={1640} start={at(scene, 1, 0.02)} style={{ textAlign: 'center', padding: '24px 30px' }}>
        <Tex tex={"\\text{pieces' total} = \\text{outside perimeter} + 2 \\times \\text{(all the cuts)}"} size={50} />
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep cutting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the big rectangle cut into 12 pieces, with a "?" ----------
export const Thumb: React.FC = () => {
  const x = 40;
  const y = 130;
  const w = 640;
  const h = 256;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">12 Pieces.</span>, <span key="b" style={{ color: ERR }}>Big Area?</span>]}>
      <svg viewBox="20 100 680 420" style={{ width: '100%', height: '100%' }}>
        <rect x={x} y={y} width={w} height={h} fill="#fff" />
        {range(3).map((r) => range(4).map((c) => <rect key={`${r}${c}`} x={x + (c * w) / 4} y={y + (r * h) / 3} width={w / 4} height={h / 3} fill={(r + c) % 2 ? C.violetSoft : C.primarySoft} />))}
        {HF.map((p) => <line key={p} x1={x} y1={y + p * h} x2={x + w} y2={y + p * h} stroke={GRN} strokeWidth={16} />)}
        {VF.map((p) => <line key={p} x1={x + p * w} y1={y} x2={x + p * w} y2={y + h} stroke={VIO} strokeWidth={16} />)}
        <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={14} />
        <circle cx={x + w / 2} cy={y + h / 2} r={78} fill="#fff" stroke={C.ink} strokeWidth={12} />
        <text x={x + w / 2} y={y + h / 2 + 46} textAnchor="middle" fontSize={130} fontWeight={900} fill={C.ink}>?</text>
        <text x={x + w / 2} y={y + h + 100} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>P = 50</text>
      </svg>
    </ThumbFrame>
  );
};

// pause lengths inside two lines (fraction of the line where the number after "<short pause>" starts); set from the WAVs
const PAUSE_150 = 0.675;
const PAUSE_88 = 0.87;
void OK;
void fadeUp;
