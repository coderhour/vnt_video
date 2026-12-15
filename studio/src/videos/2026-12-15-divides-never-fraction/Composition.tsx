import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-divides-never-fraction';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;

// ---------- small helpers ----------
const At: React.FC<{ x: number; y: number; s: number; center?: boolean; right?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, s, center, right, w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', transform: center ? 'translateX(-50%)' : right ? 'translateX(-100%)' : undefined }}>
      <div style={fadeUp(f, s)}>{children}</div>
    </div>
  );
};
const Lab: React.FC<{ x: number; y: number; s: number; size?: number; color?: string; center?: boolean; right?: boolean; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, s, size = 48, color = C.ink, center, right, weight = 800, w, children }) => (
  <At x={x} y={y} s={s} center={center} right={right} w={w}>
    <span style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.25 }}>{children}</span>
  </At>
);
const TexAt: React.FC<{ x: number; y: number; s: number; tex: string; size?: number; color?: string; center?: boolean; right?: boolean }> = ({ x, y, s, tex, size = 56, color = C.ink, center, right }) => (
  <At x={x} y={y} s={s} center={center} right={right}>
    <Tex tex={tex} size={size} color={color} />
  </At>
);
/** Visible from frame `from` until `to` (fades out over 8 frames). */
const Win: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
};
const GWin: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={1 - ease(f, to - 8, 8)}>{children}</g>;
};
const Chip: React.FC<{ x: number; y: number; s: number; color?: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, s, color = GRN, soft, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}scale(${p})`, transformOrigin: center ? 'center' : 'left center', whiteSpace: 'nowrap', background: soft ? `${color}22` : color, color: soft ? color : '#fff', border: soft ? `3px solid ${color}` : undefined, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; color?: string }> = ({ x, y, w, h, s = 0, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `4px solid ${color}` : undefined, ...fadeUp(f, s, 10) }} />;
};
const Glow: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color?: string }> = ({ x, y, w, h, from, to = INF, color = GRN }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, background: `${color}22`, border: `4px solid ${color}`, opacity: o }} />;
};
const AnsPill: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 64, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: size, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** A term tile: index on top (`idx`, LaTeX), value inside. `ring` outlines it (purple = a zero remainder). */
const Tile: React.FC<{ x: number; y: number; s: number; idx?: string; val: React.ReactNode; w?: number; h?: number; ring?: string; ghost?: boolean; vsize?: number; opacity?: number }> = ({ x, y, s, idx, val, w = 190, h = 160, ring, ghost, vsize = 70, opacity = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${p})`, opacity: opacity * Math.min(1, p * 1.5), background: ring ? `${ring}1c` : C.card, border: `${ring ? 6 : 4}px ${ghost ? 'dashed' : 'solid'} ${ring ?? C.line}`, borderRadius: 24, boxShadow: ghost ? undefined : '0 4px 16px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
      {idx && <Tex tex={idx} size={46} color={MUT} />}
      <div style={{ fontSize: vsize, fontWeight: 900, lineHeight: 1.1, color: ghost ? MUT : C.ink }}>{val}</div>
    </div>
  );
};

/** Curved arrow from (x1,y1) to (x2,y2), bulging by `lift` px (negative = up). */
const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; lift: number; s: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, lift, s, color = VIO, w = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + (lift < 0 ? 0 : 0) + lift * 2 - (lift < 0 ? 0 : 0);
  const cx = mx, cy = (y1 + y2) / 2 + lift * 2;
  void my;
  const dx = x2 - cx, dy = y2 - cy;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const bx = x2 - ux * 24, by = y2 - uy * 24;
  return (
    <g opacity={p > 0 ? 1 : 0}>
      <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <polygon points={`${x2},${y2} ${bx - uy * 13},${by + ux * 13} ${bx + uy * 13},${by - ux * 13}`} fill={color} opacity={ease(f, s + 10, 6)} />
    </g>
  );
};

// ---------- question card (question / try1 / variant) ----------
const CHOICES = ['202', '203', '404', '405', '406'];
type QT = { a1: number; rule: number; goal: number; ac: number };
const QCard: React.FC<{ t: QT; hl?: { a1: [number, number]; rule: [number, number]; goal: [number, number] } }> = ({ t, hl }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={80} y={90} w={1340} h={730} s={Math.min(0, t.a1 - 10)} />
      {hl && (
        <>
          <Glow x={110} y={110} w={760} h={110} from={hl.a1[0]} to={hl.a1[1]} />
          <Glow x={110} y={235} w={960} h={190} from={hl.rule[0]} to={hl.rule[1]} />
          <Glow x={110} y={480} w={1280} h={170} from={hl.goal[0]} to={hl.goal[1]} />
        </>
      )}
      <TexAt x={140} y={125} s={t.a1} size={72} tex={T`a_1=1,\quad a_2=3`} />
      <TexAt x={140} y={250} s={t.rule} size={86} tex={T`a_{n+1}=\dfrac{a_n^2+2}{a_{n-1}}`} />
      <At x={140} y={492} s={t.goal}>
        <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.4 }}>
          How many of <Tex tex={T`a_1,a_2,\dots,a_{2025}`} size={62} />
          <br />
          are divisible by 11?
        </div>
      </At>
      <div style={{ position: 'absolute', left: 110, top: 690, display: 'flex', gap: 14 }}>
        {CHOICES.map((v, i) => (
          <div key={i} style={{ ...fadeUp(f, t.ac + i * 8, 10), width: 240, boxSizing: 'border-box', background: '#fff', border: `3px solid ${C.line}`, borderRadius: 18, padding: '8px 0', textAlign: 'center', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: MUT, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        ))}
      </div>
    </>
  );
};

// ---------- intro ----------
const TX5 = (i: number) => 285 + i * 280;
const Intro: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = ['1', '3', '11', '41'];
  return (
    <>
      <TexAt x={960} y={60} s={4} center size={100} tex={T`a_{n+1}=\dfrac{a_n^2+2}{a_{n-1}}`} />
      {vals.map((v, k) => (
        <Tile key={k} x={TX5(k)} y={400} s={c(0, 0.2 + k * 0.17)} idx={`a_${k + 1}`} val={v} w={230} h={200} vsize={92} />
      ))}
      <Lab x={TX5(2) + 115} y={620} s={c(0, 0.52)} center size={46} color={OK} weight={900}>whole ✓</Lab>
      <Lab x={TX5(3) + 115} y={620} s={c(0, 0.82)} center size={46} color={OK} weight={900}>whole ✓</Lab>
      <Tile x={TX5(4)} y={400} s={c(1, 0.1)} idx="a_5" val="?" w={230} h={200} vsize={92} ring={VIO} ghost />
      <Chip x={960} y={700} s={c(1, 0.3)} center color={VIO} soft size={58}>multiples of 11?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return <QCard t={{ a1: -30, rule: -30, goal: -30, ac: c(4, 0.35) }} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = ['1', '3', '11', '41', '153'];
  return (
    <>
      <Card x={80} y={90} w={1760} h={700} s={0} />
      <Glow x={150} y={140} w={470} h={170} from={c(0, 0.1)} />
      <TexAt x={385} y={150} s={c(0, 0.1)} center size={110} tex={T`a_{2025}`} />
      <Chip x={720} y={170} s={c(0, 0.3)} color={VIO} soft size={62}>divisible by 11?</Chip>
      {vals.map((v, k) => (
        <Tile key={k} x={150 + k * 214} y={440} s={c(0, 0.45 + k * 0.05)} idx={`a_${k + 1}`} val={v} w={190} opacity={1 - k * 0.14} />
      ))}
      <Lab x={1190} y={470} s={c(0, 0.6)} size={90} color={MUT} weight={900}>⋯</Lab>
      <Tile x={1450} y={440} s={c(0, 0.65)} idx="a_{2025}" val="?" w={300} ring={VIO} ghost />
      <Lab x={1390} y={640} s={c(0, 0.7)} center size={50} color={MUT}>2025 terms</Lab>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard t={{ a1: -30, rule: -30, goal: -30, ac: -30 }} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- sol1-list ----------
const LX = (i: number) => 360 + i * 250;
const Sol1List: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = ['1', '3', '11', '41', '153'];
  const starts = [0, 0, c(0, 0.85), c(1, 0.85), c(2, 0.9)];
  return (
    <>
      {vals.map((v, k) => <Tile key={k} x={LX(k)} y={90} s={starts[k] || 4 + k * 4} idx={`a_${k + 1}`} val={v} w={200} />)}
      <TexAt x={200} y={255} s={c(0, 0.3)} size={66} tex={T`a_3=\dfrac{3^2+2}{1}=11`} />
      <TexAt x={200} y={440} s={c(1, 0.3)} size={66} tex={T`a_4=\dfrac{11^2+2}{3}=\dfrac{123}{3}=41`} />
      <TexAt x={200} y={630} s={c(2, 0.3)} size={66} tex={T`a_5=\dfrac{41^2+2}{11}=\dfrac{1683}{11}=153`} />
    </>
  );
};

// ---------- sol1-wall ----------
const Sol1Wall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const x0 = c(1, 0.25);
  const p = ease(f, x0, 10);
  return (
    <>
      <TexAt x={960} y={90} s={c(0, 0.05)} center size={92} tex={T`a_5=\dfrac{a_4^2+2}{\boxed{a_3}}`} />
      <Tile x={420} y={400} s={c(0, 0.35)} idx="a_3" val="11" w={230} h={190} vsize={84} />
      <Stage>
        <Arc x1={665} y1={495} x2={885} y2={495} lift={0} s={c(0, 0.5)} color={MUT} />
      </Stage>
      <Lab x={775} y={420} s={c(0, 0.5)} center size={44} color={MUT} weight={800}>÷ 11</Lab>
      <Tile x={900} y={400} s={c(0, 0.6)} val="0" w={260} h={190} vsize={84} ring={VIO} />
      <Lab x={1030} y={610} s={c(0, 0.7)} center size={46} color={VIO} weight={900}>remainder ÷ 11</Lab>
      <Win from={c(1, 0)} to={INF}>
        <Lab x={1290} y={430} s={c(1, 0.1)} size={120} color={RED} weight={900}>÷ 0</Lab>
        <Stage>
          <g opacity={p}>
            <line x1={1560} y1={440} x2={1700} y2={580} stroke={RED} strokeWidth={16} strokeLinecap="round" />
            <line x1={1700} y1={440} x2={1560} y2={580} stroke={RED} strokeWidth={16} strokeLinecap="round" />
          </g>
        </Stage>
      </Win>
    </>
  );
};

// ---------- sol1-spot ----------
const Sol1Spot: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = ['1', '3', '11', '41', '153'];
  const xs = (k: number) => 340 + k * 260;
  const cx = (k: number) => xs(k) + 100;
  const yb = 250 + 160;
  return (
    <>
      {vals.map((v, k) => (k === 4 ? null : <Tile key={k} x={xs(k)} y={250} s={2 + k} idx={`a_${k + 1}`} val={v} w={200} />))}
      <Tile x={xs(4)} y={250} s={2} idx="a_5" val="153" w={200} />
      <Stage>
        <GWin from={c(0, 0)} to={c(1, 0)}>
          <Arc x1={cx(1)} y1={yb} x2={cx(2)} y2={yb} lift={50} s={c(0, 0.15)} color={GRN} />
          <Arc x1={cx(0)} y1={yb} x2={cx(2) - 30} y2={yb} lift={80} s={c(0, 0.3)} color={VIO} />
        </GWin>
        <GWin from={c(1, 0)} to={c(2, 0)}>
          <Arc x1={cx(2)} y1={yb} x2={cx(3)} y2={yb} lift={50} s={c(1, 0.15)} color={GRN} />
          <Arc x1={cx(1)} y1={yb} x2={cx(3) - 30} y2={yb} lift={80} s={c(1, 0.3)} color={VIO} />
        </GWin>
      </Stage>
      <Win from={c(0, 0.1)} to={c(1, 0)}>
        <TexAt x={960} y={620} s={c(0, 0.45)} center size={100} tex={T`{\color{#0cc281}4\times 3}-{\color{#7b61ff}1}=11`} />
      </Win>
      <Win from={c(1, 0.1)} to={c(2, 0)}>
        <TexAt x={960} y={620} s={c(1, 0.3)} center size={100} tex={T`{\color{#0cc281}4\times 11}-{\color{#7b61ff}3}=41`} />
      </Win>
      <Lab x={xs(4) + 100} y={110} s={c(2, 0.15)} center size={110} color={VIO} weight={900}>?</Lab>
      <Lab x={960} y={560} s={c(2, 0.3)} center size={84} color={VIO} weight={900}>Is it luck?</Lab>
    </>
  );
};

// ---------- sol1-proof ----------
const PC = T`{\color{#0cc281}p}`;
const QC = T`{\color{#7b61ff}q}`;
const RC = T`{\color{#0cc281}r}`;
const Sol1Proof: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const px = (k: number) => 70 + k * 154;
  const rows = [
    { s: c(0, 0.45), tex: T`${PC}${RC}-${QC}^2=2` },
    { s: c(1, 0.4), tex: T`${QC}s-${RC}^2=2` },
    { s: c(2, 0.4), tex: T`${PC}${RC}-${QC}^2=${QC}s-${RC}^2` },
    { s: c(3, 0.4), tex: T`${PC}${RC}+${RC}^2=${QC}s+${QC}^2` },
    { s: c(4, 0.15), tex: T`${RC}(${PC}+${RC})=${QC}(${QC}+s)` },
    { s: c(4, 0.6), tex: T`\dfrac{${PC}+${RC}}{${QC}}=\dfrac{${QC}+s}{${RC}}` },
  ];
  const ys = [90, 208, 326, 444, 562, 678];
  return (
    <>
      <Lab x={70} y={118} s={3} size={46} color={MUT}>four terms in a row</Lab>
      {[PC, QC, RC, 's'].map((l, k) => (
        <Tile key={k} x={px(k)} y={190} s={4 + k * 3} val={<Tex tex={l} size={78} />} w={134} h={130} />
      ))}
      <Glow x={px(0) - 12} y={178} w={3 * 154 - 4} h={154} from={c(0, 0.15)} to={c(1, 0)} />
      <Glow x={px(1) - 12} y={178} w={3 * 154 - 4} h={154} from={c(1, 0.1)} to={c(2, 0)} color={VIO} />
      <Win from={c(0, 0.3)} to={c(1, 0)}>
        <TexAt x={70} y={380} s={c(0, 0.3)} size={60} tex={T`${RC}=\dfrac{${QC}^2+2}{${PC}}`} />
      </Win>
      <Win from={c(1, 0.25)} to={c(2, 0)}>
        <TexAt x={70} y={380} s={c(1, 0.25)} size={60} tex={T`s=\dfrac{${RC}^2+2}{${QC}}`} />
      </Win>
      {rows.map((r, k) => (
        <TexAt key={k} x={730} y={ys[k]} s={r.s} size={k === 5 ? 62 : 60} tex={r.tex} />
      ))}
    </>
  );
};

// ---------- sol1-ratio ----------
const Sol1Ratio: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = ['1', '3', '11', '41', '153'];
  const xs = (k: number) => 340 + k * 250;
  const wins = [
    { a: c(0, 0.04), b: c(0, 0.36), tex: T`\dfrac{1+11}{3}=\dfrac{12}{3}=4` },
    { a: c(0, 0.36), b: c(0, 0.68), tex: T`\dfrac{3+41}{11}=\dfrac{44}{11}=4` },
    { a: c(0, 0.68), b: c(1, 0), tex: T`\dfrac{11+153}{41}=\dfrac{164}{41}=4` },
  ];
  return (
    <>
      {vals.map((v, k) => <Tile key={k} x={xs(k)} y={120} s={2 + k} idx={`a_${k + 1}`} val={v} w={200} h={150} vsize={64} />)}
      {wins.map((w, k) => (
        <Glow key={k} x={xs(k) - 14} y={102} w={3 * 250 - 22} h={186} from={w.a} to={k === 2 ? c(1, 0) : w.b} />
      ))}
      {wins.map((w, k) => (
        <Win key={k} from={w.a} to={c(1, 0)}>
          <TexAt x={80 + k * 600} y={330} s={w.a + 6} size={54} tex={w.tex} />
        </Win>
      ))}
      <Win from={c(1, 0.05)} to={c(2, 0)}>
        <TexAt x={960} y={330} s={c(1, 0.1)} center size={118} tex={T`\dfrac{1+11}{3}=4`} />
      </Win>
      <Card x={400} y={400} w={1120} h={150} s={c(2, 0.1)} color={OK} />
      <TexAt x={960} y={430} s={c(2, 0.2)} center size={84} tex={T`a_{n+1}=4a_n-a_{n-1}`} />
    </>
  );
};

// ---------- sol1-mod ----------
const REM = [1, 3, 0, 8, 10, 10, 8, 0, 3, 1];
const MX = (k: number) => 110 + k * 170;
const WORK = [
  T`4\cdot 8-0=32\ \to\ 10`,
  T`4\cdot 10-8=32\ \to\ 10`,
  T`4\cdot 10-10=30\ \to\ 8`,
  T`4\cdot 8-10=22\ \to\ 0`,
  T`4\cdot 0-8=-8\ \to\ 3`,
  T`4\cdot 3-0=12\ \to\ 1`,
];
const Sol1Mod: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const starts = [c(0, 0.5), c(0, 0.85), c(1, 0.85), c(2, 0.9), ...range(6).map((k) => c(3, 0.12 + k * 0.15))];
  const slot = (from: number, to: number, tex: string, s: number) => (
    <Win key={tex} from={from} to={to}>
      <TexAt x={960} y={355} s={s} center size={80} tex={tex} />
    </Win>
  );
  return (
    <>
      <Lab x={110} y={62} s={2} size={46} color={MUT}>remainder ÷ 11</Lab>
      {REM.map((v, k) => (
        <Tile key={k} x={MX(k)} y={130} s={starts[k]} idx={`a_{${k + 1}}`} val={v} w={150} h={150} vsize={72} ring={v === 0 ? VIO : undefined} />
      ))}
      {slot(c(1, 0.05), c(2, 0), T`4\cdot 3-1=11\ \to\ 0`, c(1, 0.25))}
      {slot(c(2, 0.05), c(3, 0), T`4\cdot 0-3=-3\ \to\ -3+11=8`, c(2, 0.25))}
      {WORK.map((w, k) => slot(c(3, 0.03 + k * 0.15), k === 5 ? c(4, 0) : c(3, 0.03 + (k + 1) * 0.15), w, c(3, 0.03 + k * 0.15)))}
      {slot(c(4, 0.05), c(5, 0), T`4\cdot 1-3=1,\quad 4\cdot 1-1=3`, c(4, 0.1))}
      <Tile x={MX(0)} y={560} s={c(4, 0.35)} idx="a_{11}" val="1" w={150} h={150} vsize={72} />
      <Tile x={MX(1)} y={560} s={c(4, 0.5)} idx="a_{12}" val="3" w={150} h={150} vsize={72} />
      <Lab x={MX(2) + 30} y={600} s={c(4, 0.65)} size={56} color={GRN} weight={900}>same as a₁, a₂</Lab>
      <Glow x={MX(0) - 14} y={114} w={10 * 170 - 8} h={184} from={c(5, 0.1)} color={GRN} />
      <Lab x={960} y={400} s={c(5, 0.2)} center size={60} color={GRN} weight={900}>a block of 10 terms</Lab>
      <Lab x={MX(2) + 75} y={310} s={c(5, 0.5)} center size={52} color={VIO} weight={900}>place 3</Lab>
      <Lab x={MX(7) + 75} y={310} s={c(5, 0.7)} center size={52} color={VIO} weight={900}>place 8</Lab>
    </>
  );
};

// ---------- sol1-count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const BX = 160, BW = 1400, BY = 270;
  const unit = BW / 2025;
  const nBlocks = 202;
  const grow = ease(f, c(0, 0.45), 40);
  const st = [1, 3, 0, 8, 10];
  return (
    <>
      <TexAt x={160} y={112} s={c(0, 0.1)} size={86} tex={T`2025=202\times 10+5`} />
      <Stage>
        <g opacity={ease(f, c(0, 0.4), 8)}>
          {range(nBlocks).map((k) => (k / nBlocks <= grow ? <rect key={k} x={BX + k * 10 * unit + 0.8} y={BY} width={10 * unit - 1.6} height={60} fill={k % 2 ? GRN : '#5fd8ac'} /> : null))}
          {grow >= 0.99 && range(5).map((k) => <rect key={k} x={BX + nBlocks * 10 * unit + k * unit + 1} y={BY} width={unit - 2} height={60} fill={VIO} opacity={ease(f, c(0, 0.8), 8)} />)}
        </g>
      </Stage>
      <Lab x={BX + 700} y={340} s={c(0, 0.55)} center size={46} color={GRN} weight={900}>202 blocks of 10</Lab>
      <Lab x={BX + BW + 30} y={275} s={c(0, 0.85)} size={46} color={VIO} weight={900}>+5</Lab>
      <TexAt x={160} y={405} s={c(1, 0.2)} size={80} tex={T`202\times 2=404`} />
      <Lab x={160} y={508} s={c(2, 0.0)} size={46} color={MUT}>the 5 extra terms: a₂₀₂₁ … a₂₀₂₅</Lab>
      {st.map((v, k) => (
        <Tile key={k} x={160 + k * 214} y={575} s={c(2, 0.1 + k * 0.08)} idx={`a_{${2021 + k}}`} val={v} w={190} h={150} vsize={70} ring={v === 0 ? VIO : undefined} />
      ))}
      <Lab x={160 + 2 * 214 + 95} y={735} s={c(2, 0.65)} center size={52} color={VIO} weight={900}>+1</Lab>
      <AnsPill x={1290} y={610} start={c(3, 0.82)}>405 → D</AnsPill>
    </>
  );
};

// ---------- sol2-starter ----------
const SX = (k: number) => 110 + k * 225;
const Sol2Starter: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const vals = [0, 1, 4, 15, 56, 209];
  const work = ['', '', T`4\cdot 1-0`, T`4\cdot 4-1`, T`4\cdot 15-4`, T`4\cdot 56-15`];
  const starts = [c(0, 0.4), c(0, 0.75), ...range(4).map((k) => c(1, 0.12 + k * 0.2))];
  return (
    <>
      <Lab x={760} y={62} s={c(0, 0.1)} size={46} color={MUT}>starter: start at 0 and 1</Lab>
      {vals.map((v, k) => (
        <Tile key={k} x={SX(k)} y={250} s={starts[k]} idx={`s_${k}`} val={v} w={190} h={150} vsize={72} ring={v === 0 || (v === 209 && true) ? VIO : undefined} />
      ))}
      {work.map((w, k) => (w ? <TexAt key={k} x={SX(k) + 95} y={430 + (k % 2) * 62} s={starts[k] + 8} center size={44} tex={w} /> : null))}
      <Win from={c(2, 0.2)} to={INF}>
        <Stage>
          <Arc x1={SX(0) + 95} y1={245} x2={SX(5) + 95} y2={245} lift={-60} s={c(2, 0.3)} color={VIO} />
        </Stage>
        <Lab x={(SX(0) + SX(5)) / 2 + 95} y={110} s={c(2, 0.4)} center size={56} color={VIO} weight={900}>5 steps</Lab>
      </Win>
      <TexAt x={960} y={640} s={c(2, 0.3)} center size={84} tex={T`209=11\times 19`} />
      {[1, 2, 3, 4].map((k) => (
        <Lab key={k} x={SX(k) + 95} y={565} s={c(3, 0.1 + k * 0.1)} center size={40} color={RED} weight={900}>not ÷ 11</Lab>
      ))}
    </>
  );
};

// ---------- sol2-scale ----------
const Sol2Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = [0, 8, 10, 10, 8, 0];
  const B = ['0', '8', '32', '120', '448', '1672'];
  const bx = (k: number) => 400 + k * 230;
  const nx = (k: number) => 190 + k * 300; // number-line dots
  const nl = ['3', '8', '13', '18', '⋯', '2023'];
  const part1End = c(3, 0);
  const part2End = c(5, 0);
  return (
    <>
      <Win from={0} to={part1End}>
        <Lab x={40} y={355} s={3} w={340} size={46} color={VIO} weight={900}>remainder</Lab>
        {A.map((v, k) => (
          <Tile key={k} x={bx(k)} y={310} s={k < 2 ? c(0, 0.5 + k * 0.3) : c(2, 0.45 + (k - 2) * 0.12)} idx={`a_${k + 3}`} val={v} w={200} h={150} vsize={68} ring={v === 0 ? VIO : undefined} />
        ))}
        <Glow x={bx(0) - 12} y={296} w={2 * 230 - 8} h={178} from={c(0, 0.45)} to={c(1, 0)} color={GRN} />
      </Win>
      <Win from={c(1, 0)} to={c(2, 0.4)}>
        <TexAt x={960} y={120} s={c(1, 0.2)} center size={84} tex={T`4(8b)-8a=8(4b-a)`} />
      </Win>
      <Win from={c(2, 0.05)} to={part1End}>
        <Lab x={40} y={150} s={c(2, 0.08)} w={340} size={46} color={GRN} weight={900}>starter × 8</Lab>
        {B.map((v, k) => (
          <Tile key={k} x={bx(k)} y={125} s={c(2, 0.1 + k * 0.08)} val={v} w={200} h={110} vsize={60} />
        ))}
        {range(6).map((k) => (
          <Stage key={k}>
            <g opacity={ease(f, c(2, 0.42 + k * 0.06), 8)}>
              <line x1={bx(k) + 100} y1={242} x2={bx(k) + 100} y2={296} stroke={MUT} strokeWidth={5} strokeDasharray="8 8" />
            </g>
          </Stage>
        ))}
        <Lab x={40} y={235} s={c(2, 0.45)} w={340} size={40} color={MUT}>÷ 11, keep remainder</Lab>
      </Win>
      {/* number line */}
      <Win from={part1End} to={part2End}>
        <Stage>
          <line x1={nx(0) - 70} y1={470} x2={nx(5) + 90} y2={470} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {nl.map((_, k) => (k === 4 ? null : <circle key={k} cx={nx(k)} cy={470} r={k === 0 || k === 5 ? 18 : 15} fill={VIO} opacity={ease(f, c(3, 0.08 + k * 0.1), 10)} />))}
          {[0, 1, 2].map((k) => <Arc key={k} x1={nx(k)} y1={440} x2={nx(k + 1)} y2={440} lift={-45} s={c(3, 0.14 + k * 0.12)} color={GRN} w={6} />)}
          <Arc x1={nx(3)} y1={440} x2={nx(4) - 30} y2={440} lift={-45} s={c(3, 0.5)} color={GRN} w={6} />
          <Arc x1={nx(4) + 30} y1={440} x2={nx(5)} y2={440} lift={-45} s={c(3, 0.6)} color={GRN} w={6} />
        </Stage>
        {nl.map((t, k) => <Lab key={k} x={nx(k)} y={500} s={c(3, 0.08 + k * 0.1)} center size={54} color={k === 4 ? MUT : C.ink} weight={900}>{t}</Lab>)}
        {[0, 1, 2].map((k) => <Lab key={k} x={(nx(k) + nx(k + 1)) / 2} y={335} s={c(3, 0.2 + k * 0.12)} center size={46} color={GRN} weight={900}>+5</Lab>)}
        <Lab x={nx(5)} y={620} s={c(3, 0.75)} center size={44} color={MUT}>last zero ≤ 2025</Lab>
        <Lab x={nx(0)} y={620} s={c(3, 0.5)} center size={44} color={MUT}>first zero</Lab>
      </Win>
      <Win from={c(4, 0)} to={part2End}>
        <TexAt x={960} y={105} s={c(4, 0.1)} center size={76} tex={T`(2023-3)\div 5=404\ \text{jumps}`} />
        <TexAt x={960} y={195} s={c(4, 0.6)} center size={76} color={OK} tex={T`404+1=405`} />
        {/* fence posts */}
        <Stage>
          {[0, 1, 2].map((k) => (
            <rect key={k} x={760 + k * 200} y={690} width={16} height={86} rx={6} fill={VIO} opacity={ease(f, c(4, 0.7 + k * 0.05), 8)} />
          ))}
          {[0, 1].map((k) => (
            <g key={k} opacity={ease(f, c(4, 0.78 + k * 0.05), 8)}>
              <line x1={776 + k * 200} y1={740} x2={760 + (k + 1) * 200} y2={740} stroke={GRN} strokeWidth={8} />
            </g>
          ))}
        </Stage>
        <Lab x={560} y={700} s={c(4, 0.72)} right size={44} color={VIO} weight={900}>3 posts</Lab>
        <Lab x={1190} y={700} s={c(4, 0.82)} size={44} color={GRN} weight={900}>2 jumps</Lab>
      </Win>
      <Win from={c(5, 0)} to={INF}>
        <Card x={260} y={160} w={1400} h={440} s={c(5, 0.05)} color={GRN} />
        <Lab x={960} y={200} s={c(5, 0.15)} center size={60} color={GRN} weight={900}>Tip: when the cycle is long</Lab>
        <Lab x={960} y={300} s={c(5, 0.3)} center size={64} weight={900}>find the gap between zeros</Lab>
        <TexAt x={960} y={420} s={c(5, 0.5)} center size={72} tex={T`\text{zeros at }3,\ 8,\ 13,\ \dots`} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; title: string; children: React.ReactNode }> = ({ x, y, s, title, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={860} h={330} s={s} color={RED} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 14, ...fadeUp(f, s + 4), fontSize: 54, fontWeight: 900, color: RED }}>{title}</div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={50} y={105} s={c(0, 0.05)} title="A  202 ✗">
        <TexAt x={400} y={125} s={c(0, 0.3)} size={50} tex={T`8,\ 18,\ \dots,\ 2018`} />
        <TexAt x={80} y={200} s={c(0, 0.55)} size={58} tex={T`\dfrac{2018-8}{10}+1=202`} />
      </TrapCard>
      <TrapCard x={1010} y={105} s={c(1, 0.05)} title="B  203 ✗">
        <TexAt x={1360} y={125} s={c(1, 0.2)} size={50} tex={T`3,\ 13,\ \dots,\ 2023`} />
        <TexAt x={1040} y={200} s={c(1, 0.35)} size={58} tex={T`\dfrac{2023-3}{10}+1=203`} />
        <TexAt x={1040} y={340} s={c(1, 0.75)} size={54} color={OK} tex={T`202+203=405\ \checkmark`} />
      </TrapCard>
      <TrapCard x={50} y={470} s={c(2, 0.05)} title="C  404 ✗">
        <TexAt x={80} y={550} s={c(2, 0.2)} size={52} tex={T`\text{stops at }a_{2020}:\ 202\times 2=404`} />
        <Tile x={80} y={645} s={c(2, 0.5)} idx="a_{2023}" val="0" w={190} h={130} vsize={60} ghost ring={VIO} />
        <Lab x={290} y={680} s={c(2, 0.7)} size={46} color={RED} weight={900}>missed!</Lab>
      </TrapCard>
      <TrapCard x={1010} y={470} s={c(3, 0.05)} title="E  406 ✗">
        <TexAt x={1040} y={550} s={c(3, 0.15)} size={52} tex={T`203\text{ blocks}\times 2=406`} />
        <Tile x={1040} y={645} s={c(3, 0.4)} idx="a_{2023}" val="0" w={190} h={130} vsize={60} ring={VIO} />
        <Tile x={1260} y={645} s={c(3, 0.6)} idx="a_{2028}" val="0" w={190} h={130} vsize={60} ghost opacity={0.7} />
        <Lab x={1470} y={680} s={c(3, 0.75)} size={42} color={RED} weight={900}>✗ past 2025</Lab>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s0: number; s1: number; s2: number }> = ({ s0, s1, s2 }) => (
  <>
    <Card x={80} y={90} w={1340} h={610} s={Math.min(0, s0 - 10)} />
    <TexAt x={140} y={125} s={s0} size={72} tex={T`a_1=1,\quad a_2=2`} />
    <TexAt x={140} y={250} s={s1} size={86} tex={T`a_{n+1}=\dfrac{a_n^2+{\color{#7b61ff}3}}{a_{n-1}}`} />
    <At x={140} y={492} s={s2}>
      <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.4 }}>
        How many of <Tex tex={T`a_1,a_2,\dots,a_{50}`} size={62} />
        <br />
        are divisible by 7?
      </div>
    </At>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return <VCard s0={c(0, 0.25)} s1={c(0, 0.55)} s2={c(1, 0.1)} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s0={-30} s1={-30} s2={-30} />
    <Countdown scene={scene} seconds={5} x={1650} y={500} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e4 = c(5, 0);
  const st = ['0', '1', '4', '15', '56'];
  const nx = (k: number) => 190 + k * 300;
  const nl = ['3', '7', '11', '15', '⋯', '47'];
  return (
    <>
      <Win from={0} to={e4}>
        {['1', '2', '7'].map((v, k) => (
          <Tile key={k} x={110 + k * 230} y={140} s={k < 2 ? 2 + k * 3 : c(0, 0.85)} idx={`a_${k + 1}`} val={v} w={200} h={150} vsize={66} />
        ))}
        <Win from={0} to={c(1, 0)}>
          <TexAt x={850} y={165} s={c(0, 0.3)} size={68} tex={T`a_3=\dfrac{2^2+3}{1}=7`} />
        </Win>
        <Win from={c(1, 0)} to={INF}>
          <TexAt x={850} y={165} s={c(1, 0.3)} size={68} tex={T`\dfrac{1+7}{2}=4`} />
        </Win>
        <Card x={300} y={370} w={1220} h={140} s={c(2, 0.1)} color={OK} />
        <TexAt x={910} y={392} s={c(2, 0.2)} center size={74} tex={T`a_{n+1}=4a_n-a_{n-1}`} />
        <Lab x={110} y={535} s={c(3, 0.0)} size={46} color={MUT}>starter</Lab>
        {st.map((v, k) => (
          <Tile key={k} x={110 + k * 215} y={590} s={c(3, 0.12 + k * 0.1)} idx={`s_${k}`} val={v} w={190} h={150} vsize={66} ring={k === 4 ? VIO : undefined} />
        ))}
        {[1, 2, 3].map((k) => <Lab key={k} x={110 + k * 215 + 95} y={755} s={c(4, 0.15 + k * 0.2)} center size={40} color={RED} weight={900}>not ÷ 7</Lab>)}
        <TexAt x={1230} y={620} s={c(3, 0.6)} size={72} tex={T`56=7\times 8`} />
      </Win>
      <Win from={e4} to={INF}>
        <Stage>
          <line x1={nx(0) - 70} y1={410} x2={nx(5) + 90} y2={410} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {nl.map((_, k) => (k === 4 ? null : <circle key={k} cx={nx(k)} cy={410} r={16} fill={VIO} opacity={ease(f, c(5, 0.05 + k * 0.08), 10)} />))}
          {[0, 1, 2].map((k) => <Arc key={k} x1={nx(k)} y1={382} x2={nx(k + 1)} y2={382} lift={-45} s={c(5, 0.1 + k * 0.09)} color={GRN} w={6} />)}
          <Arc x1={nx(3)} y1={382} x2={nx(4) - 30} y2={382} lift={-45} s={c(5, 0.4)} color={GRN} w={6} />
          <Arc x1={nx(4) + 30} y1={382} x2={nx(5)} y2={382} lift={-45} s={c(5, 0.45)} color={GRN} w={6} />
        </Stage>
        {nl.map((t, k) => <Lab key={k} x={nx(k)} y={440} s={c(5, 0.05 + k * 0.08)} center size={54} color={k === 4 ? MUT : C.ink} weight={900}>{t}</Lab>)}
        {[0, 1, 2].map((k) => <Lab key={k} x={(nx(k) + nx(k + 1)) / 2} y={275} s={c(5, 0.15 + k * 0.09)} center size={46} color={GRN} weight={900}>+4</Lab>)}
        <Lab x={740} y={80} s={c(5, 0.1)} size={50} color={MUT}>zeros every 4 terms:</Lab>
        <TexAt x={700} y={540} s={c(5, 0.55)} center size={88} tex={T`\dfrac{47-3}{4}+1=12`} />
        <AnsPill x={1260} y={575} start={c(5, 0.82)}>12</AnsPill>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={110} w={1600} h={230} s={c(0, 0.05)} color={VIO} />
      <Lab x={960} y={150} s={c(0, 0.2)} center size={62} color={VIO} weight={900}>A rule that divides?</Lab>
      <Lab x={960} y={235} s={c(0, 0.45)} center size={62} weight={900}>Find what never changes.</Lab>
      <Card x={160} y={380} w={1600} h={440} s={c(1, 0)} color={GRN} />
      <TexAt x={960} y={395} s={c(1, 0.15)} center size={60} tex={T`\dfrac{\text{outside pair}}{\text{middle}}=4`} />
      <TexAt x={960} y={620} s={c(1, 0.5)} center size={66} color={GRN} tex={T`a_{n+1}=4a_n-a_{n-1}`} />
      <Lab x={960} y={715} s={c(1, 0.75)} center size={56} color={VIO} weight={900}>so the remainders repeat</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': Sol1List,
  'sol1-wall': Sol1Wall,
  'sol1-spot': Sol1Spot,
  'sol1-proof': Sol1Proof,
  'sol1-ratio': Sol1Ratio,
  'sol1-mod': Sol1Mod,
  'sol1-count': Sol1Count,
  'sol2-starter': Sol2Starter,
  'sol2-scale': Sol2Scale,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': Sol3,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the rule big, a row of term tiles 1 · 3 · 11 · 41 · 153 · ? (the 11 outlined). No answer.
export const Thumb: React.FC = () => {
  const tiles = ['1', '3', '11', '41', '153', '?'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Never a</span>, <span key="b" style={{ color: RED }}>fraction?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56, width: 660 }}>
        <div style={{ whiteSpace: "nowrap" }}><Tex tex={T`a_{n+1}=\dfrac{a_n^2+2}{a_{n-1}}`} size={84} /></div>
        <div style={{ display: 'flex', gap: 10 }}>
          {tiles.map((v, k) => (
            <div key={k} style={{ width: 100, height: 110, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `${v === '11' ? 8 : 4}px solid ${v === '11' ? GRN : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v === '153' ? 46 : 54, fontWeight: 900, color: v === '?' ? VIO : C.ink }}>
              {v}
            </div>
          ))}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
