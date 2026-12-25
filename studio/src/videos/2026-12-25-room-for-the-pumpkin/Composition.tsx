import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-room-for-the-pumpkin';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const END = 99999;

const BROWN = '#a16207';
const SKIP = '#dcfce7';
const PUR = '#7b61ff';
const ORANGE = '#f59e0b';
const CUT = '#333333';
const PX = 920;

// ---------- grid model: cell (r, c), row 1 on top, column 1 at the left ----------
type G = { n: number; s: number; x: number; y: number };
const G6: G = { n: 6, s: 100, x: 200, y: 220 };
const G5: G = { n: 5, s: 110, x: 200, y: 240 };
type K = 'w' | 'b' | 'x';
type CellSt = { k: K; sc?: number; dx?: number; dy?: number; op?: number };
const cx = (g: G, c: number) => g.x + g.s * (c - 1);
const cy = (g: G, r: number) => g.y + g.s * (r - 1);
const evenEven = (r: number, c: number) => r % 2 === 0 && c % 2 === 0;
const neat = (r: number, c: number): K => (evenEven(r, c) ? 'x' : 'b');
const WHITE: CellSt = { k: 'w' };
/** Cell becomes `to` at frame a (a little pop). */
const turn = (f: number, a: number, to: K, from: K = 'w'): CellSt => (f >= a ? { k: to, sc: 0.75 + 0.25 * pop(f, a) } : { k: from });

const Cell: React.FC<{ g: G; r: number; c: number } & CellSt> = ({ g, r, c, k, sc = 1, dx = 0, dy = 0, op = 1 }) => {
  const s = g.s;
  const x = cx(g, c) + dx;
  const y = cy(g, r) + dy;
  const m = s * 0.04;
  const mx = x + s / 2;
  const my = y + s / 2;
  return (
    <g opacity={op} transform={`translate(${mx} ${my}) scale(${sc}) translate(${-mx} ${-my})`}>
      <rect x={x + m} y={y + m} width={s - 2 * m} height={s - 2 * m} rx={s * 0.1} fill={k === 'b' ? BROWN : k === 'x' ? SKIP : '#fff'} stroke={k === 'b' ? '#7c4a05' : k === 'x' ? '#86efac' : '#c8c8c8'} strokeWidth={s * 0.035} />
      {k === 'x' && (
        <g stroke={PUR} strokeWidth={s * 0.09} strokeLinecap="round">
          <line x1={mx - s * 0.26} y1={my - s * 0.26} x2={mx + s * 0.26} y2={my + s * 0.26} />
          <line x1={mx + s * 0.26} y1={my - s * 0.26} x2={mx - s * 0.26} y2={my + s * 0.26} />
        </g>
      )}
    </g>
  );
};

const Cells: React.FC<{ g: G; st: (r: number, c: number) => CellSt }> = ({ g, st }) => (
  <>
    {range(g.n * g.n).map((i) => {
      const r = Math.floor(i / g.n) + 1;
      const c = (i % g.n) + 1;
      return <Cell key={i} g={g} r={r} c={c} {...st(r, c)} />;
    })}
  </>
);

/** Dark dashed cut lines between the 2 x 2 blocks; draw on with p. */
const Cuts: React.FC<{ g: G; p: number; op?: number }> = ({ g, p, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const w = g.n * g.s;
  const ks = range(g.n).filter((k) => k >= 1 && 2 * k < g.n);
  return (
    <g stroke={CUT} strokeWidth={6} strokeDasharray="16 10" strokeLinecap="round" opacity={op}>
      {ks.map((k) => (
        <g key={k}>
          <line x1={g.x + 2 * k * g.s} y1={g.y - 6} x2={g.x + 2 * k * g.s} y2={g.y - 6 + (w + 12) * p} />
          <line x1={g.x - 6} y1={g.y + 2 * k * g.s} x2={g.x - 6 + (w + 12) * p} y2={g.y + 2 * k * g.s} />
        </g>
      ))}
    </g>
  );
};

/** Outline around the h x w cells whose top-left cell is (r, c). */
const Block: React.FC<{ g: G; r: number; c: number; h?: number; w?: number; color?: string; op?: number; dashed?: boolean; sw?: number; dx?: number; dy?: number }> = ({ g, r, c, h = 2, w = 2, color = ORANGE, op = 1, dashed, sw = 10, dx = 0, dy = 0 }) =>
  op <= 0 ? null : <rect x={cx(g, c) + dx} y={cy(g, r) + dy} width={w * g.s} height={h * g.s} rx={14} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={dashed ? '16 10' : undefined} opacity={op} />;

const Pumpkin: React.FC<{ cx: number; cy: number; w: number; rot?: number; op?: number }> = ({ cx: x, cy: y, w, rot = 0, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    <ellipse cx={-w * 0.23} cy={0} rx={w * 0.25} ry={w * 0.38} fill="#ea580c" />
    <ellipse cx={w * 0.23} cy={0} rx={w * 0.25} ry={w * 0.38} fill="#ea580c" />
    <ellipse cx={0} cy={0} rx={w * 0.27} ry={w * 0.41} fill="#f97316" />
    <path d={`M ${-w * 0.03} ${-w * 0.4} q ${-w * 0.01} ${-w * 0.14} ${w * 0.06} ${-w * 0.18}`} stroke="#16a34a" strokeWidth={w * 0.09} fill="none" strokeLinecap="round" />
    <ellipse cx={-w * 0.08} cy={-w * 0.12} rx={w * 0.04} ry={w * 0.12} fill="#fdba74" opacity={0.7} />
  </g>
);

/** Pumpkin that drops onto the centre of cells (r, c) .. (r+1, c+1) at frame a. */
const Landing: React.FC<{ g: G; r: number; c: number; f: number; a: number; b?: number }> = ({ g, r, c, f, a, b = END }) => {
  const p = ease(f, a, 16);
  const op = ease(f, a, 6) * fadeTo(f, b, 0, 10);
  if (op <= 0) return null;
  return <Pumpkin cx={cx(g, c) + g.s} cy={cy(g, r) + g.s - (1 - p) * 260} w={g.s * 1.7} rot={(1 - p) * -14} op={op} />;
};

const Numbers: React.FC<{ g: G; op: number }> = ({ g, op }) =>
  op <= 0 ? null : (
    <g opacity={op} fontSize={48} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="middle">
      {range(g.n).map((i) => (
        <g key={i}>
          <text x={g.x - 50} y={cy(g, i + 1) + g.s / 2 + 2}>{i + 1}</text>
          <text x={cx(g, i + 1) + g.s / 2} y={g.y - 38}>{i + 1}</text>
        </g>
      ))}
    </g>
  );

// ---------- shared bits ----------
const vis = (f: number, a: number, b = END) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
const slot = (f: number, a: number, b = END): React.CSSProperties => ({ opacity: vis(f, a, b), transform: `translateY(${(1 - ease(f, a, 14)) * 24}px)` });
const bump = (f: number, a: number, d = 16) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / d)));

const Card: React.FC<{ x: number; y: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 880, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

const OPTS = ['19', '25', '27', '28', '29'];
const ChoiceRow: React.FC<{ x: number; y: number; f: number; start: (i: number) => number; pulse?: (i: number) => number; good?: number }> = ({ x, y, f, start, pulse, good }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
    {OPTS.map((o, i) => {
      const p = pulse ? bump(f, pulse(i)) : 0;
      const isGood = good === i;
      return (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isGood ? '#dcfce7' : p > 0 ? C.violetSoft : C.card, border: isGood ? `4px solid ${C.green}` : '4px solid transparent', borderRadius: 18, padding: '10px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <span style={{ transform: `scale(${1 + 0.12 * p})`, display: 'inline-block' }}>{o}</span>
          {isGood && <span style={{ color: C.green, marginLeft: 10 }}>✓</span>}
        </div>
      );
    })}
  </div>
);

const QTEXT = (on1: number, on2: number, on3: number) => (
  <>
    Cells of a <Mark on={on1}>6 × 6 grid</Mark> are chosen. What is the <Mark on={on2}>fewest</Mark> cells you must choose <Mark on={on2 + 8}>to be sure</Mark> that some <Mark on={on3}>2 × 2 square</Mark> of cells is all chosen?
  </>
);

// ---------- scenes ----------
const INTRO_B: [number, number][] = [[1, 1], [2, 5], [5, 2], [6, 6]];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = bump(f, at(scene, 0, 0.3), 24);
  return (
    <>
      <Stage>
        <Cells g={G6} st={(r, c) => { const i = INTRO_B.findIndex((p) => p[0] === r && p[1] === c); return i >= 0 ? turn(f, at(scene, 1, 0.12 + i * 0.15), 'b') : WHITE; }} />
        <rect x={1400} y={620} width={200} height={200} rx={14} fill="none" stroke={ORANGE} strokeWidth={8 + 6 * pl} strokeDasharray="16 10" />
        <Pumpkin cx={1500} cy={490 + 10 * Math.sin(f / 12)} w={240} rot={-8} />
      </Stage>
      <Text x={1630} y={690} w={260} size={60} weight={900} color={ORANGE} style={{ transform: `scale(${1 + 0.15 * pl})`, transformOrigin: 'left center', ...fadeUp(f, 8) }}>2 × 2</Text>
      <Text x={PX} y={220} w={760} size={64} weight={900} style={fadeUp(f, at(scene, 1, 0.1))}>How many to be <span style={{ color: C.red }}>SURE</span>?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cells g={G6} st={() => WHITE} />
      </Stage>
      <Card x={PX} y={170} w={900} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 4) }}>
        {QTEXT(at(scene, 0, 0.5), at(scene, 1, 0.3), at(scene, 1, 0.65))}
      </Card>
      <ChoiceRow x={PX} y={650} f={f} start={(i) => at(scene, 2, 0.05 + i * 0.05)} pulse={(i) => at(scene, 2, 0.1 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl: G = { n: 6, s: 70, x: 150, y: 290 };
  const gr: G = { n: 6, s: 70, x: 650, y: 290 };
  const LUCKY: [number, number][] = [[3, 3], [3, 4], [4, 3], [4, 4]];
  const FAR = INTRO_B;
  const t1 = at(scene, 1, 0.1);
  const pulse = bump(f, at(scene, 2, 0.5), 30);
  return (
    <>
      <Stage>
        <Cells g={gl} st={(r, c) => { const i = LUCKY.findIndex((p) => p[0] === r && p[1] === c); return i >= 0 ? turn(f, t1 + i * 8, 'b') : WHITE; }} />
        <Block g={gl} r={3} c={3} op={ease(f, t1 + 40, 8)} sw={8} />
        <Landing g={gl} r={3} c={3} f={f} a={t1 + 40} />
        <Cells g={gr} st={(r, c) => { const i = FAR.findIndex((p) => p[0] === r && p[1] === c); return i >= 0 ? turn(f, at(scene, 1, 0.55) + i * 8, 'b') : WHITE; }} />
        <rect x={gr.x - 14} y={gr.y - 14} width={448} height={448} rx={22} fill="none" stroke={PUR} strokeWidth={6 + 6 * pulse} opacity={ease(f, at(scene, 2, 0.35), 10)} />
      </Stage>
      <Pill x={PX} y={130} color={C.primary} style={fadeUp(f, 4)}>Hi, I'm Vantee</Pill>
      <Text x={150} y={740} w={420} size={56} weight={900} align="left" color={BROWN} style={fadeUp(f, t1 + 50)}>lucky</Text>
      <Text x={650} y={740} w={420} size={56} weight={900} align="left" color={PUR} style={fadeUp(f, at(scene, 1, 0.7))}>far apart</Text>
      <div style={{ position: 'absolute', left: 1130, top: 360, width: 640, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '26px 36px', fontSize: 60, fontWeight: 900, lineHeight: 1.2, background: C.card, ...fadeUp(f, at(scene, 2, 0.3)) }}>
        <span style={{ color: C.violet }}>EVERY</span> way of choosing
      </div>
    </>
  );
};

const makePause = (withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cells g={withChoices ? G6 : G5} st={() => WHITE} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1500} y={345} tick={TICK} />
      <Card x={860} y={585} w={1000} style={{ fontSize: 40, padding: '14px 40px', fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {withChoices ? <>Fewest cells you must choose to be sure some <b style={{ whiteSpace: 'nowrap' }}>2 × 2</b> square is all chosen?</> : <>5 × 5 grid. Fewest cells you must choose to be sure some <b style={{ whiteSpace: 'nowrap' }}>2 × 2</b> square is all chosen?</>}
      </Card>
      {withChoices && <ChoiceRow x={860} y={730} f={f} start={() => 0} />}
    </>
  );
};

const SCATTER: [number, number][] = [[1, 1], [1, 2], [2, 4], [3, 4], [3, 5], [4, 1], [5, 1], [5, 3], [5, 6], [6, 3], [6, 5], [2, 2]];

const Sol1Worst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cells g={G6} st={(r, c) => { const i = SCATTER.findIndex((p) => p[0] === r && p[1] === c); return i >= 0 ? turn(f, at(scene, 1, 0.1 + i * 0.05), 'b') : WHITE; }} />
      </Stage>
      <Text x={PX} y={200} w={900} size={66} weight={900} style={fadeUp(f, 4)}>Plan for the <span style={{ color: C.red }}>worst case</span></Text>
      <Text x={PX} y={330} w={900} size={54} weight={800} color="#4b5563" style={fadeUp(f, at(scene, 1, 0.15))}>most chosen, no full 2 × 2</Text>
      <Text x={PX} y={470} w={900} size={72} weight={900} color={BROWN} style={fadeUp(f, at(scene, 2, 0.1))}>chosen ↑</Text>
      <Text x={PX} y={570} w={900} size={72} weight={900} color={PUR} style={fadeUp(f, at(scene, 2, 0.3))}>skipped ↓</Text>
      <Text x={PX} y={700} w={900} size={64} weight={900} style={fadeUp(f, at(scene, 2, 0.6))}>fewest skipped = <span style={{ color: C.red }}>?</span></Text>
    </>
  );
};

const bcOf = (c: number) => Math.floor((c - 1) / 2);
const BLOCKS = range(9).map((i) => ({ i, br: Math.floor(i / 3), bc: i % 3 }));

const Sol1Need: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cutP = ease(f, 10, 40);
  const fill = at(scene, 1, 0.1);
  const x1 = at(scene, 1, 0.6);
  const slide = bump(f, at(scene, 2, 0.35), 40) * 20;
  const st = (r: number, c: number): CellSt => {
    const inB1 = r <= 2 && c <= 2;
    const inB2 = r <= 2 && c >= 3 && c <= 4;
    const dx = inB1 ? -slide : inB2 ? slide : 0;
    let base: CellSt = WHITE;
    if (inB1) base = f >= x1 && r === 2 && c === 2 ? turn(f, x1, 'x', 'b') : turn(f, fill + (r - 1) * 4 + (c - 1) * 3, 'b');
    return { ...base, dx };
  };
  const numOp = (i: number) => (i === 0 ? fadeTo(f, fill, 0, 8) : 1) * ease(f, 20 + i * 4, 10);
  return (
    <>
      <Stage>
        <Cells g={G6} st={st} />
        <Cuts g={G6} p={cutP} />
        <g fontSize={56} fontWeight={900} fill="#c3c9d6" textAnchor="middle" dominantBaseline="middle">
          {BLOCKS.map((b) => (
            <text key={b.i} x={G6.x + (b.bc * 2 + 1) * 100} y={G6.y + (b.br * 2 + 1) * 100 + 2} opacity={numOp(b.i) * fadeTo(f, at(scene, 3, 0.2), 0, 8)}>{b.i + 1}</text>
          ))}
        </g>
        {BLOCKS.filter((b) => b.i > 0).map((b) => (
          <g key={b.i} opacity={ease(f, at(scene, 3, 0.3 + b.i * 0.05), 8)}>
            <rect x={G6.x + (b.bc * 2 + 1) * 100 - 56} y={G6.y + (b.br * 2 + 1) * 100 - 34} width={112} height={68} rx={20} fill="#fff" stroke={PUR} strokeWidth={4} />
            <text x={G6.x + (b.bc * 2 + 1) * 100} y={G6.y + (b.br * 2 + 1) * 100 + 3} fontSize={48} fontWeight={900} fill={PUR} textAnchor="middle" dominantBaseline="middle">×1</text>
          </g>
        ))}
      </Stage>
      <Text x={PX} y={200} w={880} size={64} weight={900} style={slot(f, at(scene, 0, 0.5), at(scene, 1))}>3 × 3 = 9 blocks</Text>
      <Text x={PX} y={200} w={880} size={60} weight={900} color={BROWN} style={slot(f, at(scene, 1, 0.1), at(scene, 2))}>a full block is <span style={{ color: C.red }}>not allowed</span></Text>
      <Text x={PX + 4} y={330} w={500} size={80} weight={900} color={C.red} style={{ ...slot(f, fill + 20, x1), transform: `scale(${0.8 + 0.2 * pop(f, fill + 20)})`, transformOrigin: 'left center' }}>full!</Text>
      <Text x={PX} y={470} w={880} size={52} weight={800} color={PUR} style={slot(f, x1 + 6, at(scene, 2))}>so it needs one skipped cell</Text>
      <Text x={PX} y={200} w={880} size={60} weight={900} style={slot(f, at(scene, 2, 0.1), at(scene, 3))}>no shared cell</Text>
      <Text x={PX} y={300} w={880} size={50} weight={800} color="#4b5563" style={slot(f, at(scene, 2, 0.4), at(scene, 3))}>one skip helps one block</Text>
      <div style={{ position: 'absolute', left: PX, top: 260, fontSize: 110, fontWeight: 900, color: PUR, whiteSpace: 'nowrap', ...slot(f, at(scene, 3, 0.35)) }}>skipped ≥ 9</div>
    </>
  );
};

const CARELESS: [number, number][] = [[1, 1], [1, 4], [1, 5], [3, 1], [3, 3], [3, 5], [5, 1], [5, 3], [5, 5]];
const NINE: [number, number][] = [[2, 2], [2, 4], [2, 6], [4, 2], [4, 4], [4, 6], [6, 2], [6, 4], [6, 6]];
const FR: [number, number][] = [[1, 1], [1, 2], [1, 3], [2, 2], [2, 3], [3, 1], [3, 3], [3, 4], [4, 4], [4, 5], [5, 5], [5, 1], [5, 2]];
const STEP5: [number, number][] = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]; // row (and column) pairs

const Sol1Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  const l5 = at(scene, 5);
  const st = (r: number, c: number): CellSt => {
    if (f < l1) return WHITE;
    if (f < l2) {
      const sk = CARELESS.some((p) => p[0] === r && p[1] === c);
      return sk ? turn(f, l1 + 6, 'x') : turn(f, l1 + 10 + ((r - 1) * 6 + c) * 2, 'b');
    }
    const i = NINE.findIndex((p) => p[0] === r && p[1] === c);
    return i >= 0 ? turn(f, l2 + 16 + i * 14, 'x') : WHITE;
  };
  // bands over the even rows / columns (L3), then the stepping bracket (L4)
  const bandOp = ease(f, l3, 8) * fadeTo(f, l5, 0.0, 12);
  const rowBand = (i: number) => ease(f, at(scene, 3, 0.1 + i * 0.1), 10);
  const colBand = (i: number) => ease(f, at(scene, 3, 0.45 + i * 0.1), 10);
  const glow = ease(f, at(scene, 3, 0.8), 10) * fadeTo(f, l4, 0, 8);
  const u4 = Math.min(0.999, Math.max(0, (f - l4 - 6) / (at(scene, 5) - l4 - 12)));
  const phase4 = f >= l4 && f < l5;
  const colsPhase = u4 >= 0.5;
  const idx4 = Math.min(4, Math.floor(((u4 * 2) % 1) * 5));
  const [pa, pb] = STEP5[idx4];
  const evenIdx = pb;
  const fi = Math.min(FR.length - 1, Math.max(0, Math.floor(((f - at(scene, 5, 0.05)) / (scene.lines[5].frames * 0.72)) * FR.length)));
  const fr = FR[fi];
  const frOn = f >= l5 && f < at(scene, 5, 0.8);
  const er = fr[0] % 2 === 0 ? fr[0] : fr[0] + 1;
  const ec = fr[1] % 2 === 0 ? fr[1] : fr[1] + 1;
  return (
    <>
      <Stage>
        <Cells g={G6} st={st} />
        <Cuts g={G6} p={1} op={fadeTo(f, l5, 0.35, 10)} />
        <Block g={G6} r={1} c={2} color={PUR} dashed sw={8} op={vis(f, 10, at(scene, 1, 0.05))} />
        <Block g={G6} r={1} c={2} op={ease(f, at(scene, 1, 0.55), 8) * fadeTo(f, l2, 0, 8)} />
        <Landing g={G6} r={1} c={2} f={f} a={at(scene, 1, 0.55)} b={l2} />
        <Numbers g={G6} op={ease(f, l3, 10)} />
        {[2, 4, 6].map((r, i) => <rect key={`r${r}`} x={G6.x - 6} y={cy(G6, r) - 4} width={612} height={108} rx={16} fill={C.violetSoft} stroke={PUR} strokeWidth={4} opacity={rowBand(i) * bandOp} />)}
        {[2, 4, 6].map((c, i) => <rect key={`c${c}`} x={cx(G6, c) - 4} y={G6.y - 6} width={108} height={612} rx={16} fill={C.violetSoft} stroke={PUR} strokeWidth={4} opacity={colBand(i) * bandOp} />)}
        {NINE.map((p, i) => <circle key={i} cx={cx(G6, p[1]) + 50} cy={cy(G6, p[0]) + 50} r={62} fill="none" stroke={ORANGE} strokeWidth={8} opacity={glow * (0.6 + 0.4 * Math.sin(f / 5 + i))} />)}
        {phase4 && (
          <g>
            {!colsPhase ? (
              <>
                <rect x={G6.x - 6} y={cy(G6, evenIdx) - 4} width={612} height={108} rx={16} fill={C.violetSoft} stroke="none" />
                <rect x={G6.x - 12} y={cy(G6, pa) - 10} width={624} height={212} rx={22} fill="none" stroke={PUR} strokeWidth={8} />
              </>
            ) : (
              <>
                <rect x={cx(G6, evenIdx) - 4} y={G6.y - 6} width={108} height={612} rx={16} fill={C.violetSoft} stroke="none" />
                <rect x={cx(G6, pa) - 10} y={G6.y - 12} width={212} height={624} rx={22} fill="none" stroke={PUR} strokeWidth={8} />
              </>
            )}
          </g>
        )}
        {frOn && (
          <g>
            <circle cx={cx(G6, ec) + 50} cy={cy(G6, er) + 50} r={58} fill="none" stroke={ORANGE} strokeWidth={9} />
            <Block g={G6} r={fr[0]} c={fr[1]} color={PUR} sw={9} />
          </g>
        )}
      </Stage>
      <Text x={PX} y={230} w={880} size={64} weight={900} style={slot(f, 14, l1)}>9 enough<span style={{ color: C.red }}>?</span></Text>
      <Text x={PX} y={230} w={880} size={56} weight={900} color={C.red} style={slot(f, l1 + 24, l2)}>a block across a cut is full!</Text>
      <Text x={PX} y={230} w={880} size={56} weight={900} style={slot(f, l2 + 4, l3)}>skip the bottom-right cell of each block</Text>
      <Text x={PX} y={230} w={880} size={60} weight={900} color={PUR} style={slot(f, l3 + 4, at(scene, 3, 0.45))}>rows 2, 4, 6</Text>
      <Text x={PX} y={230} w={880} size={60} weight={900} color={PUR} style={slot(f, at(scene, 3, 0.45), l4)}>columns 2, 4, 6</Text>
      <Text x={PX} y={230} w={880} size={52} weight={900} style={slot(f, l4 + 4, l5)}>two neighbors: <span style={{ color: PUR }}>one is even</span></Text>
      <Text x={PX} y={230} w={880} size={52} weight={900} style={slot(f, l5 + 4, at(scene, 5, 0.78))}>every 2 × 2 holds one ×</Text>
      <Text x={PX} y={230} w={880} size={66} weight={900} color={C.green} style={slot(f, at(scene, 5, 0.8))}>9 skips are enough</Text>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  const wig = Math.sin(f * 1.1) * 8 * bump(f, at(scene, 1, 0.45), 26);
  const st = (r: number, c: number): CellSt => {
    if (r === 4 && c === 4) {
      if (f < at(scene, 1, 0.45)) return { k: 'x' };
      if (f < l2 + 4) return { k: 'w', dx: wig };
      return turn(f, l2 + 4, 'b');
    }
    if (evenEven(r, c)) return { k: 'x' };
    return turn(f, at(scene, 0, 0.1) + ((r - 1) * 6 + c) * 4, 'b');
  };
  return (
    <>
      <Stage>
        <Cells g={G6} st={st} />
        <Block g={G6} r={3} c={3} op={ease(f, l3 + 20, 8) * fadeTo(f, l4 + 60, 1)} />
        <Landing g={G6} r={3} c={3} f={f} a={l3 + 20} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 200, whiteSpace: 'nowrap', ...slot(f, at(scene, 0, 0.45), l2) }}><Tex tex="36 - 9 = 27" size={80} /></div>
      <Text x={PX} y={340} w={880} size={64} weight={900} color={C.red} style={slot(f, at(scene, 1, 0.05), l2)}>27 can fail</Text>
      <Text x={PX} y={440} w={880} size={64} weight={900} style={slot(f, at(scene, 1, 0.6), l2)}>27 + one more</Text>
      <Text x={PX} y={200} w={880} size={68} weight={900} color={PUR} style={slot(f, l2 + 6)}>skipped: 8</Text>
      <Text x={PX} y={300} w={880} size={68} weight={900} color={C.red} style={slot(f, at(scene, 2, 0.5))}>8 &lt; 9 blocks</Text>
      <Text x={PX} y={420} w={880} size={46} weight={800} color="#4b5563" style={slot(f, at(scene, 3, 0.35))}>any 8 skips miss a block</Text>
      <div style={{ position: 'absolute', left: PX, top: 560, whiteSpace: 'nowrap', ...slot(f, at(scene, 4, 0.3)) }}><Tex tex="27 + 1 = 28" size={84} color={C.green} /></div>
      <Pill x={PX} y={700} color={C.green} style={slot(f, at(scene, 4, 0.5))}>Choice D</Pill>
      <Answer x={1700} y={700} value="28" chime={CHIME} start={at(scene, 4, 0.95)} />
      <Confetti x={1700} y={700} start={at(scene, 4, 0.95)} seed={28} />
    </>
  );
};

const Pigeon: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={46} fill="#9ca3af" />
    <path d="M -70 -6 L -120 -34 L -112 14 Z" fill="#6b7280" />
    <circle cx={64} cy={-38} r={30} fill="#9ca3af" />
    <circle cx={74} cy={-44} r={6} fill="#333" />
    <path d="M 90 -36 L 120 -30 L 90 -24 Z" fill="#f59e0b" />
    <ellipse cx={-6} cy={4} rx={44} ry={26} fill="#6b7280" />
    <line x1={-10} y1={44} x2={-14} y2={78} stroke="#f59e0b" strokeWidth={8} strokeLinecap="round" />
    <line x1={16} y1={44} x2={20} y2={78} stroke="#f59e0b" strokeWidth={8} strokeLinecap="round" />
  </g>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  const l5 = at(scene, 5);
  const gap = 18 * (1 - ease(f, at(scene, 4, 0.1), 26)) * ease(f, 6, 16);
  const off = (c: number) => (bcOf(c) - 1) * gap;
  const offR = (r: number) => (Math.floor((r - 1) / 2) - 1) * gap;
  const drop = ease(f, at(scene, 3, 0.2), 18);
  const st = (r: number, c: number): CellSt => {
    const dx = off(c);
    const dy = offR(r);
    const middleBox = r >= 3 && r <= 4 && c >= 3 && c <= 4;
    const bottomRight = evenEven(r, c);
    let base: CellSt;
    if (f >= at(scene, 4, 0.1) && bottomRight) base = turn(f, at(scene, 4, 0.35) + ((r + c) % 5) * 4, 'x', middleBox && f < at(scene, 4, 0.3) ? 'b' : 'w');
    else if (!bottomRight) {
      const first = r <= 2 && c <= 2;
      base = turn(f, first ? at(scene, 1, 0.25 + ((r - 1) * 2 + c - 1) * 0.12) : at(scene, 2, 0.05 + (bcOf(c) + 3 * Math.floor((r - 1) / 2)) * 0.08), 'b');
    } else if (middleBox && f >= at(scene, 3, 0.2) + 16) base = turn(f, at(scene, 3, 0.2) + 16, 'b');
    else base = WHITE;
    return { ...base, dx, dy };
  };
  return (
    <>
      <Stage>
        <g transform={`translate(0 ${-gap * 0.67})`}>
        <Cells g={G6} st={st} />
        {/* the open slot in the first box */}
        <rect x={cx(G6, 2) + off(2) + 8} y={cy(G6, 2) + offR(2) + 8} width={84} height={84} rx={12} fill="none" stroke={PUR} strokeWidth={6} strokeDasharray="10 8" opacity={vis(f, at(scene, 1, 0.65), l2)} />
        {/* a 28th cell drops into the middle box */}
        {f >= at(scene, 3, 0.2) && f < at(scene, 3, 0.2) + 16 && <rect x={cx(G6, 4) + 4} y={cy(G6, 4) + 4 - (1 - drop) * 340} width={92} height={92} rx={10} fill={BROWN} stroke="#7c4a05" strokeWidth={3.5} />}
        <Block g={G6} r={3} c={3} op={ease(f, at(scene, 3, 0.2) + 16, 8) * fadeTo(f, l4, 0, 8)} />
        </g>
        <g opacity={ease(f, l5, 12) * fadeTo(f, at(scene, 6, 0.3), 0, 10)}>
          <Pigeon x={1340} y={470} s={1.2} />
        </g>
      </Stage>
      <Text x={PX} y={200} w={880} size={60} weight={900} style={slot(f, 14, l1)}>nine boxes, nothing shared</Text>
      <Text x={PX} y={200} w={880} size={68} weight={900} color={BROWN} style={slot(f, at(scene, 1, 0.65), l2)}>at most 3</Text>
      <div style={{ position: 'absolute', left: PX, top: 200, whiteSpace: 'nowrap', ...slot(f, at(scene, 2, 0.5), l3) }}><Tex tex="9 \times 3 = 27" size={84} /></div>
      <div style={{ position: 'absolute', left: PX, top: 200, whiteSpace: 'nowrap', ...slot(f, at(scene, 3, 0.45), l4) }}><Tex tex="28 > 27" size={84} color={C.red} /></div>
      <Text x={PX} y={300} w={880} size={52} weight={800} color={C.red} style={slot(f, at(scene, 3, 0.7), l4)}>one box gets its 4th cell: full!</Text>
      <Text x={PX} y={200} w={880} size={60} weight={900} color={PUR} style={slot(f, at(scene, 4, 0.4), l5)}>27 can fail: 3 in each box</Text>
      <Text x={PX} y={200} w={880} size={68} weight={900} color={PUR} style={slot(f, l5 + 6)}>Pigeonhole principle</Text>
      <Text x={PX} y={640} w={880} size={50} weight={800} color="#4b5563" style={slot(f, at(scene, 5, 0.5), at(scene, 6, 0.3))}>too many pigeons, not enough holes</Text>
      <Card x={PX} y={440} w={880} style={slot(f, at(scene, 6, 0.55))}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>Pick this one when</div>
        <div style={{ fontSize: 56, fontWeight: 900, marginTop: 8, lineHeight: 1.15 }}>Equal blocks, nothing left over</div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { n: 6, s: 70, x: 200, y: 300 };
  const l = (i: number, t = 0) => at(scene, i, t);
  // small-grid cell states per trap
  const frameSteps: [number, number][] = [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1]];
  const fi = Math.min(frameSteps.length - 1, Math.max(0, Math.floor(((f - l(3, 0.05)) / (scene.lines[3].frames * 0.6)) * frameSteps.length)));
  const fp = frameSteps[fi];
  const st = (r: number, c: number): CellSt => {
    if (f < l(1)) return turn(f, l(0, 0.3) + ((r - 1) * 6 + c) * 2, neat(r, c) as K);
    if (f < l(3)) {
      const k: K = r % 2 === 0 ? 'x' : 'b';
      return turn(f, l(1, 0.2) + (r - 1) * 6, k, f >= l(1) ? neat(r, c) : 'w');
    }
    return WHITE;
  };
  const showFrame = f >= l(3, 0.05) && f < l(4, 0.5);
  const e = (a: number, b = END) => slot(f, a, b);
  return (
    <>
      <ChoiceRow x={200} y={140} f={f} start={() => 0} good={3} />
      <Stage>
        <Cells g={g} st={st} />
        {showFrame && <Block g={g} r={fp[0]} c={fp[1]} color={PUR} sw={8} />}
      </Stage>
      {/* C */}
      <Text x={760} y={300} w={1000} size={56} weight={900} color={C.red} style={e(l(0, 0.05), l(1))}>Trap C: 27</Text>
      <div style={{ position: 'absolute', left: 760, top: 400, whiteSpace: 'nowrap', ...e(l(0, 0.35), l(1)) }}><Tex tex="36 - 9 = 27" size={80} /></div>
      <Text x={760} y={540} w={1000} size={54} weight={800} color="#4b5563" style={e(l(0, 0.65), l(1))}>no full block, so it can fail</Text>
      {/* A */}
      <Text x={760} y={300} w={1000} size={56} weight={900} color={C.red} style={e(l(1, 0.05), l(3))}>Trap A: 19</Text>
      <Text x={760} y={400} w={1000} size={54} weight={800} color={PUR} style={e(l(1, 0.3), l(3))}>rows 2, 4, 6 all skipped</Text>
      <div style={{ position: 'absolute', left: 760, top: 510, whiteSpace: 'nowrap', ...e(l(2, 0.15), l(3)) }}><Tex tex="18 + 1 = 19" size={80} /></div>
      <Text x={760} y={640} w={1000} size={54} weight={800} color={C.red} style={e(l(2, 0.6), l(3))}>18 skips &gt; 9 skips</Text>
      {/* B */}
      <Text x={760} y={300} w={1000} size={56} weight={900} color={C.red} style={e(l(3, 0.05), l(5))}>Trap B: 25</Text>
      <Text x={760} y={400} w={1000} size={54} weight={800} color={PUR} style={e(l(3, 0.15), l(5))}>5 across, 5 down</Text>
      <div style={{ position: 'absolute', left: 760, top: 510, whiteSpace: 'nowrap', ...e(l(3, 0.75), l(5)) }}><Tex tex="5 \times 5 = 25" size={80} /></div>
      <Text x={760} y={660} w={1000} size={60} weight={900} color={C.red} style={e(l(4, 0.15), l(5))}>25 blocks, not cells</Text>
      {/* E */}
      <Text x={760} y={300} w={1000} size={56} weight={900} color={C.red} style={e(l(5, 0.05), END)}>Trap E: 29</Text>
      <div style={{ position: 'absolute', left: 760, top: 390, whiteSpace: 'nowrap', ...e(l(5, 0.2), END) }}><Tex tex="36 - 8 = 28,\quad 28 + 1 = 29" size={72} /></div>
      <Text x={760} y={530} w={420} size={56} weight={900} color={C.muted} style={{ ...e(l(5, 0.45), END), textDecoration: 'line-through' }}>8 skips?</Text>
      <Text x={1200} y={530} w={620} size={56} weight={900} color={PUR} style={e(l(5, 0.6), END)}>9 blocks</Text>
      <Text x={760} y={680} w={1000} size={56} weight={900} color={C.green} style={e(l(6, 0.45), END)}>29 forces it, 28 already does</Text>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pop(f, 6);
  return (
    <>
      <Stage>
        <Cells g={G5} st={() => WHITE} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 160, fontSize: 150, fontWeight: 900, color: PUR, transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: 'left center', opacity: Math.min(1, p) }}>5 × 5</div>
      <Pill x={PX} y={350} color={C.violet} style={fadeUp(f, 14)}>Your turn</Pill>
      <Card x={PX} y={450} w={900} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, at(scene, 1, 0.05)) }}>
        What is the <Mark on={at(scene, 1, 0.25)}>fewest</Mark> cells you must choose <Mark on={at(scene, 1, 0.45)}>to be sure</Mark> some <Mark on={at(scene, 1, 0.65)}>2 × 2</Mark> square is all chosen?
      </Card>
    </>
  );
};

const VX: [number, number][] = [[2, 2], [2, 4], [4, 2], [4, 4]];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const st = (r: number, c: number): CellSt => {
    const i = VX.findIndex((p) => p[0] === r && p[1] === c);
    if (i >= 0) {
      if (r === 4 && c === 4) return f >= l(5, 0.05) ? turn(f, l(5, 0.05), 'b', 'x') : turn(f, l(2, 0.1 + i * 0.1) + 0, 'x', 'w');
      return turn(f, l(2, 0.1 + i * 0.1), 'x');
    }
    return turn(f, l(4, 0.05) + (r * 5 + c) * 3, 'b');
  };
  // the other cells stay white until L4
  const st2 = (r: number, c: number): CellSt => (f < l(4) && !VX.some((p) => p[0] === r && p[1] === c) ? WHITE : st(r, c));
  const u3 = Math.min(0.999, Math.max(0, (f - l(3) - 6) / (l(4) - l(3) - 12)));
  const phase3 = f >= l(3) && f < l(4);
  const cols = u3 >= 0.5;
  const idx = Math.min(3, Math.floor(((u3 * 2) % 1) * 4));
  const pa = idx + 1; // pair starts at row/col idx+1; even one is idx+1 or idx+2 whichever is even
  const ev = pa % 2 === 0 ? pa : pa + 1;
  const left = ease(f, l(0, 0.5), 12);
  return (
    <>
      <Stage>
        <defs>
          <pattern id="hatch" width={20} height={20} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={20} stroke="#b9bfce" strokeWidth={6} />
          </pattern>
        </defs>
        <Cells g={G5} st={st2} />
        <rect x={G5.x} y={cy(G5, 5)} width={550} height={110} rx={14} fill="url(#hatch)" opacity={left * 0.8} />
        <rect x={cx(G5, 5)} y={G5.y} width={110} height={440} rx={14} fill="url(#hatch)" opacity={left * 0.8} />
        <Cuts g={G5} p={ease(f, 8, 30)} />
        {[1, 3].flatMap((r) => [1, 3].map((c) => <Block key={`${r}${c}`} g={G5} r={r} c={c} color={PUR} sw={7} op={ease(f, 12 + (r + c) * 4, 10) * fadeTo(f, l(1), 0.3, 10)} />))}
        <Numbers g={G5} op={ease(f, l(2, 0.6), 10)} />
        {phase3 && (
          !cols ? (
            <g>
              <rect x={G5.x - 6} y={cy(G5, ev) - 4} width={562} height={118} rx={16} fill={C.violetSoft} />
              <rect x={G5.x - 12} y={cy(G5, pa) - 10} width={574} height={230} rx={22} fill="none" stroke={PUR} strokeWidth={8} />
            </g>
          ) : (
            <g>
              <rect x={cx(G5, ev) - 4} y={G5.y - 6} width={118} height={562} rx={16} fill={C.violetSoft} />
              <rect x={cx(G5, pa) - 10} y={G5.y - 12} width={230} height={574} rx={22} fill="none" stroke={PUR} strokeWidth={8} />
            </g>
          )
        )}
      </Stage>
      <Text x={PX} y={200} w={880} size={56} weight={900} color={C.muted} style={slot(f, l(0, 0.55), l(1))}>left over: row 5 and column 5</Text>
      <div style={{ position: 'absolute', left: PX, top: 330, whiteSpace: 'nowrap', ...slot(f, l(0, 0.7), l(1)) }}><Tex tex="2 \times 2 = 4\ \text{blocks}" size={64} /></div>
      <div style={{ position: 'absolute', left: PX, top: 200, whiteSpace: 'nowrap', ...slot(f, l(1, 0.35), l(2)) }}><Tex tex="\text{skipped} \ge 4" size={84} /></div>
      <Text x={PX} y={200} w={880} size={56} weight={900} color={PUR} style={slot(f, l(2, 0.5), l(3))}>rows 2, 4 and columns 2, 4</Text>
      <Text x={PX} y={200} w={880} size={52} weight={900} style={slot(f, l(3, 0.05), l(4))}>two neighbors: <span style={{ color: PUR }}>one is even</span></Text>
      <div style={{ position: 'absolute', left: PX, top: 200, whiteSpace: 'nowrap', ...slot(f, l(4, 0.3), l(5)) }}><Tex tex="25 - 4 = 21" size={84} /></div>
      <Text x={PX} y={330} w={880} size={50} weight={800} color="#4b5563" style={slot(f, l(4, 0.55), l(5))}>21 chosen, no full block</Text>
      <Text x={PX} y={200} w={880} size={64} weight={900} color={C.red} style={slot(f, l(5, 0.2))}>3 skips &lt; 4 blocks</Text>
      <div style={{ position: 'absolute', left: PX, top: 330, whiteSpace: 'nowrap', ...slot(f, l(5, 0.62)) }}><Tex tex="21 + 1 = 22" size={84} color={C.green} /></div>
      <Answer x={1700} y={700} value="22" chime={CHIME} start={l(5, 0.97)} />
      <Confetti x={1700} y={700} start={l(5, 0.97)} seed={22} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2), 0, 12);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Cells g={G6} st={(r, c) => ({ k: neat(r, c) })} />
          <Cuts g={G6} p={ease(f, at(scene, 1, 0.45), 40)} />
        </Stage>
        <Text x={PX} y={200} w={880} size={56} weight={900} style={fadeUp(f, 6)}><span style={{ color: C.primary }}>1.</span> Most you can choose and still fail</Text>
        <Text x={PX} y={400} w={880} size={56} weight={900} style={fadeUp(f, at(scene, 1, 0.1))}><span style={{ color: C.primary }}>2.</span> Add one</Text>
        <Text x={PX} y={520} w={880} size={56} weight={900} style={fadeUp(f, at(scene, 1, 0.5))}><span style={{ color: C.primary }}>3.</span> Separate blocks prove it</Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(true),
  'sol1-worst': Sol1Worst,
  'sol1-need': Sol1Need,
  'sol1-nine': Sol1Nine,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 6 x 6 grid with 12 scattered chosen cells (no full block, no marks, no cuts), a pumpkin hovering over a corner.
const TB: [number, number][] = [[1, 1], [1, 2], [2, 2], [2, 4], [3, 4], [3, 5], [4, 1], [5, 1], [5, 3], [5, 6], [6, 3], [6, 5]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Room', <span key="a">for <span style={{ color: C.red }}>one?</span></span>]}>
    <svg viewBox="0 0 680 740" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(30 110)">
        {range(36).map((i) => {
          const r = Math.floor(i / 6) + 1;
          const c = (i % 6) + 1;
          const b = TB.some((p) => p[0] === r && p[1] === c);
          return <rect key={i} x={(c - 1) * 100 + 4} y={(r - 1) * 100 + 4} width={92} height={92} rx={12} fill={b ? BROWN : '#fff'} stroke={b ? '#7c4a05' : '#b6bcc9'} strokeWidth={5} />;
        })}
      </g>
      <Pumpkin cx={560} cy={150} w={220} rot={16} />
    </svg>
  </ThumbFrame>
);
