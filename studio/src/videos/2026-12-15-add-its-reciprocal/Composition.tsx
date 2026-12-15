import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-add-its-reciprocal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;
const AMB = C.amber;
const BLU = C.blue;

// ---------- small helpers ----------
const At: React.FC<{ x: number; y: number; s: number; center?: boolean; right?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, center, right, w, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', transform: center ? 'translateX(-50%)' : right ? 'translateX(-100%)' : undefined, ...style }}>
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
const Chip: React.FC<{ x: number; y: number; s: number; color?: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, s, color = GRN, soft, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}scale(${p})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: soft ? `${color}22` : color, color: soft ? color : '#fff', border: soft ? `3px solid ${color}` : undefined, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; color?: string }> = ({ x, y, w, h, s = 0, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `4px solid ${color}` : undefined, ...fadeUp(f, s, 10) }} />;
};
/** Soft highlight box, on from `from` to `to`. */
const Glow: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color?: string }> = ({ x, y, w, h, from, to = INF, color = GRN }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 22, background: `${color}22`, border: `4px solid ${color}`, opacity: o }} />;
};
const Pill: React.FC<{ x: number; y: number; s: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, s, color, size = 44, center, children }) => (
  <Chip x={x} y={y} s={s} color={color} soft size={size} center={center}>{children}</Chip>
);
/** Round-cornered answer badge with the chime at `start` (end of the answer line). */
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

// ---------- question card (question / try1) ----------
const QW = 1340;
type QT = { a1: number; rule: number; goal: number; ac: number; de: number };
const CHOICES = ['10', '13', '14', '15', '20'];
const QCard: React.FC<{ t: QT; hl?: { a1: [number, number]; rule: [number, number]; goal: [number, number]; abc: [number, number]; de: [number, number] } }> = ({ t, hl }) => (
  <>
    <Card x={100} y={120} w={QW} h={680} s={Math.min(0, t.a1 - 10)} />
    {hl && (
      <>
        <Glow x={150} y={155} w={440} h={110} from={hl.a1[0]} to={hl.a1[1]} />
        <Glow x={150} y={285} w={880} h={190} from={hl.rule[0]} to={hl.rule[1]} />
        <Glow x={150} y={520} w={1120} h={110} from={hl.goal[0]} to={hl.goal[1]} />
        <Glow x={158} y={636} w={644} h={110} from={hl.abc[0]} to={hl.abc[1]} />
        <Glow x={800} y={636} w={408} h={110} from={hl.de[0]} to={hl.de[1]} />
        <Lab x={1350} y={185} s={hl.a1[0]} center size={42} color={GRN} weight={900}>start</Lab>
        <Lab x={1350} y={345} s={hl.rule[0]} center size={42} color={GRN} weight={900}>rule</Lab>
        <Lab x={1350} y={555} s={hl.goal[0]} center size={42} color={GRN} weight={900}>goal</Lab>
      </>
    )}
    <TexAt x={190} y={160} s={t.a1} size={72} tex={T`a_1=1`} />
    <TexAt x={190} y={295} s={t.rule} size={80} tex={T`a_{n+1}=a_n+\dfrac{1}{a_n}`} />
    <At x={190} y={520} s={t.goal}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 58, fontWeight: 800 }}>
        Greatest integer ≤ <Tex tex={T`a_{100}`} size={68} /> ?
      </div>
    </At>
    <div style={{ position: 'absolute', left: 170, top: 650, display: 'flex', gap: 20 }}>
      <ChoiceRow t={t} />
    </div>
  </>
);
const ChoiceRow: React.FC<{ t: QT }> = ({ t }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, i < 3 ? t.ac + i * 6 : t.de + (i - 3) * 8, 10), width: 190, boxSizing: 'border-box', background: '#fff', border: `3px solid ${C.line}`, borderRadius: 18, padding: '10px 0', textAlign: 'center', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: MUT, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </>
  );
};

// ---------- intro ----------
const IX = (v: number) => 160 + v * 100;
const AY = 560;
const HOPS = [1, 2, 2.5, 2.9, 3.24];
const HOP_LABELS = [T`+\dfrac{1}{1}`, T`+\dfrac{1}{2}`, T`+\dfrac{1}{2.5}`, T`+\dfrac{1}{2.9}`];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hopAt = (k: number) => at(scene, 0, 0.04 + k * 0.1);
  const L2 = at(scene, 0, 0.62);
  const lx = [330, 520, 710, 900];
  return (
    <>
      <Stage>
        <line x1={IX(0)} y1={AY} x2={IX(16)} y2={AY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(17).map((v) => <line key={v} x1={IX(v)} y1={AY - 12} x2={IX(v)} y2={AY + 12} stroke={C.ink} strokeWidth={4} />)}
        {HOPS.slice(0, -1).map((a, k) => {
          const b = HOPS[k + 1];
          const wpx = (b - a) * 100;
          const h = Math.min(120, wpx * 1.1);
          const p = ease(f, hopAt(k), 12);
          const x1 = IX(a), x2 = IX(b), xm = (x1 + x2) / 2;
          const peak = AY - 18 - h;
          return (
            <g key={k} opacity={p}>
              <path d={`M ${x1} ${AY - 18} Q ${xm} ${AY - 18 - 2 * h} ${x2} ${AY - 18}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              <line x1={xm} y1={peak - 6} x2={lx[k]} y2={350} stroke={MUT} strokeWidth={3} strokeDasharray="6 6" />
            </g>
          );
        })}
        {HOPS.map((v, k) => {
          const p = pop(f, hopAt(k - 1 < 0 ? -1 : k - 1) + (k === 0 ? 0 : 8));
          return p > 0 ? <circle key={k} cx={IX(v)} cy={AY} r={(k === HOPS.length - 1 ? 18 : 14) * p} fill={k === HOPS.length - 1 ? GRN : VIO} /> : null;
        })}
        {/* dashed red line at 15 */}
        <line x1={IX(15)} y1={250} x2={IX(15)} y2={AY} stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={ease(f, L2 + 4, 10)} />
      </Stage>
      {range(17).map((v) => (
        <div key={v} style={{ position: 'absolute', left: IX(v) - 40, top: AY + 22, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: v === 15 && f >= L2 ? RED : C.ink }}>{v}</div>
      ))}
      {HOP_LABELS.map((tx, k) => <TexAt key={k} x={lx[k]} y={235} s={hopAt(k) + 8} center size={50} color={VIO} tex={tx} />)}
      <Lab x={IX(1)} y={AY - 95 - 120} s={hopAt(0)} center size={44} color={GRN} weight={900}>start</Lab>
      <Pill x={780} y={130} s={at(scene, 0, 0.45)} color={VIO} size={48}>↻ repeat 99 times</Pill>
      <Lab x={IX(15)} y={165} s={L2 + 4} center size={80} color={RED} weight={900}>15?</Lab>
      <Chip x={1250} y={340} s={at(scene, 0, 0.82)} color={VIO} size={68}>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <QCard
      t={{ a1: 0, rule: 2, goal: 4, ac: 6, de: 6 }}
      hl={{ a1: [c(1, 0.4), c(2, 0)], rule: [c(2, 0.3), c(3, 0)], goal: [c(3, 0.2), c(4, 0)], abc: [c(4, 0.05), c(5, 0)], de: [c(5, 0.05), c(5, 1)] }}
    />
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={100} y={120} w={1500} h={680} s={0} />
      <TexAt x={190} y={140} s={c(0, 0.1)} size={80} tex={T`a_{n+1}=a_n+{\color{#7b61ff}\dfrac{1}{a_n}}`} />
      <Glow x={705} y={110} w={150} h={260} from={c(0, 0.3)} to={INF} color={VIO} />
      <Lab x={740} y={375} s={c(0, 0.35)} center size={46} color={VIO} weight={900}>one over the term = its reciprocal</Lab>
      <At x={190} y={470} s={c(0, 0.7)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800 }}>
          99 steps: <Tex tex={T`a_1\to a_{100}`} size={68} />
        </div>
      </At>
      <Win from={c(1, 0)} to={INF}>
        <Lab x={190} y={640} s={c(1, 0.05)} size={52} color={GRN} weight={900}>round down</Lab>
        <TexAt x={520} y={625} s={c(1, 0.2)} size={90} tex={T`\lfloor a_{100}\rfloor`} />
        <TexAt x={900} y={640} s={c(1, 0.55)} size={70} color={MUT} tex={T`\lfloor 3.7\rfloor=3`} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard t={{ a1: -30, rule: -30, goal: -30, ac: -30, de: -30 }} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- sol1: the table ----------
const COLS = { n: [70, 70], a: [150, 300], step: [460, 320], sq: [790, 150], jump: [950, 450] } as const;
const cx = (k: keyof typeof COLS) => COLS[k][0] + COLS[k][1] / 2;
const ROW0 = 205;
const RH = 126;
const rowY = (r: number) => ROW0 + r * RH;
const SX = (v: number) => 300 + (v - 190) * 30; // 190..230 -> 300..1500
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cell = (k: keyof typeof COLS, r: number, s: number, tex: string, size = 50, color = C.ink) => (
    <div key={`${k}${r}`} style={{ position: 'absolute', left: COLS[k][0], top: rowY(r), width: COLS[k][1], height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, s) }}>
      <span style={{ lineHeight: 1, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></span>
    </div>
  );
  return (
    <>
      <Card x={55} y={105} w={1360} h={615} s={0} />
      {/* header */}
      <TexAt x={cx('n')} y={125} s={c(0, 0.3)} center size={56} tex="n" />
      <TexAt x={cx('a')} y={125} s={c(0, 0.4)} center size={56} tex="a_n" />
      <Lab x={cx('step')} y={128} s={c(0, 0.5)} center size={52}>step</Lab>
      <TexAt x={cx('sq')} y={125} s={c(0, 0.6)} center size={56} tex="a_n^2" />
      <Lab x={cx('jump')} y={128} s={c(0, 0.7)} center size={52}>jump</Lab>
      <div style={{ position: 'absolute', left: 75, top: 205, width: 1320, height: 3, background: C.line }} />
      {/* rows: n, a */}
      {cell('n', 0, c(1, 0.05), '1')}
      {cell('a', 0, c(1, 0.1), '1')}
      {cell('step', 0, c(1, 0.35), T`1/1=1`)}
      {cell('n', 1, c(1, 0.6), '2')}
      {cell('a', 1, c(1, 0.65), '2')}
      {cell('step', 1, c(2, 0.15), T`1/2`)}
      {cell('n', 2, c(2, 0.6), '3')}
      {cell('a', 2, c(2, 0.65), T`5/2=2.5`)}
      {cell('step', 2, c(3, 0.1), T`1/2.5=2/5`)}
      {cell('n', 3, c(3, 0.6), '4')}
      {cell('a', 3, c(3, 0.65), T`29/10=2.9`)}
      {/* line 5: the steps shrink */}
      <Glow x={COLS.step[0] + 10} y={rowY(0)} w={COLS.step[1] - 20} h={RH * 3 - 6} from={c(4, 0.1)} to={c(5, 0)} color={VIO} />
      <Win from={c(4, 0.2)} to={c(5, 0)}>
        <Lab x={cx('step')} y={rowY(3) + 25} s={c(4, 0.25)} center size={48} color={VIO} weight={900}>smaller ↓</Lab>
      </Win>
      {/* line 6: squares column glows */}
      <Glow x={COLS.sq[0]} y={115} w={COLS.sq[1]} h={605} from={c(5, 0.2)} to={c(6, 0)} color={GRN} />
      {/* line 7: squares */}
      {['1', '4', '6.25', '8.41'].map((v, r) => cell('sq', r, c(6, 0.1 + r * 0.22), v))}
      {/* line 8: jumps */}
      {[['+3', '2+1'], ['+2.25', '2+0.25'], ['+2.16', '2+0.16']].map(([v, ch], k) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: COLS.jump[0], top: rowY(k + 1), width: 150, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, c(7, 0.1 + k * 0.25)) }}>
            <Tex tex={v} size={50} />
          </div>
          <Chip x={COLS.jump[0] + 165} y={rowY(k + 1) + 22} s={c(7, 0.2 + k * 0.25)} color={AMB} soft size={44}><Tex tex={ch} size={48} color={AMB} /></Chip>
        </div>
      ))}
      {/* line 9: panel */}
      <Card x={1430} y={105} w={440} h={330} s={c(8, 0)} />
      <TexAt x={1470} y={130} s={c(8, 0.15)} size={56} tex={T`a_{100}^2\approx`} />
      <TexAt x={1470} y={215} s={c(8, 0.4)} size={56} tex={T`1+99\times2`} />
      <TexAt x={1470} y={310} s={c(8, 0.7)} size={72} color={BLU} tex={T`=199`} />
      {/* line 10: strip */}
      <Win from={c(9, 0)} to={INF}>
        <Stage>
          <line x1={SX(190)} y1={755} x2={SX(230)} y2={755} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={SX(196)} y1={740} x2={SX(196)} y2={770} stroke={BLU} strokeWidth={7} />
          <line x1={SX(225)} y1={740} x2={SX(225)} y2={770} stroke={RED} strokeWidth={7} />
          <circle cx={SX(199)} cy={755} r={ease(f, c(9, 0.45), 10) * 16} fill={BLU} />
        </Stage>
        <TexAt x={SX(196) + 10} y={782} s={c(9, 0.15)} right size={50} color={BLU} tex={T`14^2=196`} />
        <TexAt x={SX(225)} y={782} s={c(9, 0.3)} center size={50} color={RED} tex={T`15^2=225`} />
        <TexAt x={SX(199) + 15} y={782} s={c(9, 0.5)} center size={50} color={BLU} tex="199" />
      </Win>
      {/* line 11: a guess, not a proof */}
      <Pill x={1430} y={470} s={c(10, 0.15)} color={AMB} size={46}>guess: 14?</Pill>
      <Glow x={COLS.jump[0] + 5} y={rowY(1) + 2} w={COLS.jump[1] - 10} h={RH * 3 - 4} from={c(10, 0.35)} color={AMB} />
      <Pill x={1430} y={560} s={c(10, 0.4)} color={AMB} size={46}>+ extras?</Pill>
    </>
  );
};

// ---------- sol2-square ----------
const BX = 1110, BY = 470, BW = 300, BH = 150;
const RESULT = T`a_{n+1}^2=a_n^2+{\color{#21c45d}2}+{\color{#7b61ff}\dfrac{1}{a_n^2}}`;
const Sol2Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const out = c(4, 0);
  const cells: { r: number; k: number; tex: string; s: number; hi?: boolean }[] = [
    { r: 0, k: 0, tex: T`a^2`, s: c(2, 0.15) },
    { r: 0, k: 1, tex: T`a\cdot\dfrac{1}{a}=1`, s: c(2, 0.45), hi: true },
    { r: 1, k: 0, tex: T`\dfrac{1}{a}\cdot a=1`, s: c(2, 0.6), hi: true },
    { r: 1, k: 1, tex: T`\dfrac{1}{a^2}`, s: c(3, 0.1) },
  ];
  const bars = [0, 1, 2, 3, 4];
  const BAR_X = 130, BAR_Y = 350, BLW = 130, SLW = 24;
  const pairX = (j: number) => BAR_X + 110 + j * (BLW + SLW + 6);
  const block = (
    <div style={{ display: 'flex', gap: 6 }}>
      <div style={{ width: BLW, height: 120, borderRadius: 18, background: OK, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
      <div style={{ width: SLW, height: 120, borderRadius: 10, background: VIO }} />
    </div>
  );
  return (
    <>
      <Win from={0} to={out}>
        <TexAt x={100} y={125} s={c(0, 0.1)} size={56} tex={T`a_{n+1}=a_n+\dfrac{1}{a_n}`} />
        <TexAt x={100} y={275} s={c(0, 0.55)} size={56} tex={T`a_{n+1}^2=\left(a_n+\dfrac{1}{a_n}\right)^2`} />
        {/* the 2x2 box */}
        <Win from={c(1, 0)} to={INF}>
          <TexAt x={BX + BW / 2} y={BY - 165} s={c(1, 0.1)} center size={56} tex="a" />
          <TexAt x={BX + BW * 1.5} y={BY - 175} s={c(1, 0.2)} center size={56} tex={T`\dfrac{1}{a}`} />
          <TexAt x={BX - 60} y={BY + 40} s={c(1, 0.3)} center size={56} tex="a" />
          <TexAt x={BX - 60} y={BY + BH + 20} s={c(1, 0.4)} center size={56} tex={T`\dfrac{1}{a}`} />
          <Card x={BX} y={BY} w={BW * 2} h={BH * 2} s={c(1, 0.5)} />
        </Win>
        {cells.map((q) => (
          <div key={`${q.r}${q.k}`}>
            {q.hi && <Glow x={BX + q.k * BW + 8} y={BY + q.r * BH + 8} w={BW - 16} h={BH - 16} from={q.s} color={GRN} />}
            <div style={{ position: 'absolute', left: BX + q.k * BW, top: BY + q.r * BH, width: BW, height: BH, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, q.s) }}>
              <Tex tex={q.tex} size={52} />
            </div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: BX + BW, top: BY, width: 3, height: BH * 2, background: C.line }} />
        <div style={{ position: 'absolute', left: BX, top: BY + BH, width: BW * 2, height: 3, background: C.line }} />
        <TexAt x={100} y={470} s={c(2, 0.8)} size={64} color={GRN} tex={T`1+1=2`} />
        <Lab x={100} y={560} s={c(2, 0.85)} size={42} color={MUT}>the two middle boxes</Lab>
        <Win from={c(3, 0.3)} to={INF}>
          <TexAt x={100} y={630} s={c(3, 0.3)} size={56} tex={RESULT} />
          <Lab x={140} y={780} s={c(3, 0.45)} size={44} color={OK} weight={900}>+2 every step</Lab>
          <Lab x={590} y={780} s={c(3, 0.6)} size={44} color={VIO} weight={900}>tiny extra</Lab>
        </Win>
      </Win>
      {/* stack of 99 jumps */}
      <TexAt x={100} y={120} s={c(4, 0.02)} size={56} tex={RESULT} />
      <Win from={out} to={INF}>
        <At x={BAR_X} y={BAR_Y} s={c(4, 0.05)}>
          <div style={{ width: 100, height: 120, borderRadius: 18, background: BLU, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
        </At>
        {bars.map((j) => <At key={j} x={pairX(j)} y={BAR_Y} s={c(4, 0.12 + j * 0.1)}>{block}</At>)}
        <Lab x={pairX(5) + 40} y={BAR_Y + 15} s={c(4, 0.7)} center size={72} color={MUT} weight={900}>⋯</Lab>
        <At x={pairX(5) + 120} y={BAR_Y} s={c(4, 0.8)}>{block}</At>
        <Lab x={pairX(5) + 300} y={BAR_Y + 25} s={c(4, 0.9)} size={64} color={C.ink} weight={900}>× 99</Lab>
        <Lab x={BAR_X} y={BAR_Y - 70} s={c(4, 0.5)} size={42} color={OK} weight={900}>99 jumps: each a 2 block + a thin extra</Lab>
      </Win>
      <Win from={c(5, 0)} to={INF}>
        <TexAt x={130} y={520} s={c(5, 0.2)} size={56} tex={T`a_{100}^2=1+\underbrace{2+\cdots+2}_{99}+{\color{#7b61ff}(99\text{ extras})}`} />
      </Win>
      <Win from={c(6, 0)} to={INF}>
        <TexAt x={130} y={710} s={c(6, 0.15)} size={64} tex={T`a_{100}^2=199+{\color{#7b61ff}\text{extras}}`} />
      </Win>
    </>
  );
};

// ---------- sol2-trap ----------
const TX = (v: number) => 160 + (v - 190) * 40; // 190..230 -> 160..1760
const TAY = 750;
const Strip: React.FC<{ x: (v: number) => number; y: number; min: number; max: number; ticks: { v: number; color: string; tex: string; side: 'left' | 'center' | 'right'; s: number }[]; dots?: { v: number; tex: string; s: number }[]; from: number; to: number; to2?: number; bs: number; be: number; bright: number; label: React.ReactNode; extra?: React.ReactNode }> = ({ x, y, min, max, ticks, dots = [], from, to, bs, be, bright, label, extra }) => {
  const f = useCurrentFrame();
  const p = ease(f, bs, 12);
  const e = ease(f, be, 14);
  const rEnd = to + (bright - to) * e; // right edge value
  const open = e < 1;
  return (
    <>
      <Stage>
        <line x1={x(min)} y1={y} x2={x(max)} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {ticks.map((tk) => <line key={tk.v} x1={x(tk.v)} y1={y - 16} x2={x(tk.v)} y2={y + 16} stroke={tk.color} strokeWidth={8} />)}
      </Stage>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x(from), top: y - 84, width: (x(open ? max : rEnd) - x(from)) * p, height: 78, borderRadius: 14, lineHeight: 1, background: `${VIO}33`, border: `4px solid ${VIO}`, borderRight: open ? 'none' : `4px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' } as React.CSSProperties}>
          {label}
        </div>
      )}
      {ticks.map((tk) => (
        <TexAt key={tk.v} x={tk.side === 'left' ? x(tk.v) + 10 : tk.side === 'right' ? x(tk.v) - 10 : x(tk.v)} y={y + 30} s={tk.s} size={50} color={tk.color} center={tk.side === 'center'} right={tk.side === 'left'} tex={tk.tex} />
      ))}
      {dots.map((d) => (
        <div key={d.v}>
          <DotAt x={x(d.v)} y={y} s={d.s} />
          <TexAt x={x(d.v) - 10} y={y + 30} s={d.s} size={44} color={MUT} tex={d.tex} />
        </div>
      ))}
      {extra}
    </>
  );
};
const DotAt: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 13, top: y - 13, width: 26, height: 26, borderRadius: '50%', background: MUT, transform: `scale(${p})` }} />;
};
const Sol2Trap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const L9 = c(8, 0);
  const L11 = c(10, 0);
  const lab = <Tex tex={T`a_{100}^2`} size={46} color={VIO} />;
  return (
    <>
      <Strip
        x={TX} y={TAY} min={190} max={230} from={199} to={230} bs={c(0, 0.45)} be={c(6, 0.4)} bright={224.5} label={lab}
        ticks={[
          { v: 196, color: BLU, tex: T`14^2=196`, side: 'left', s: c(1, 0.1) },
          { v: 225, color: RED, tex: T`15^2=225`, side: 'center', s: c(0, 0.2) },
          { v: 199, color: BLU, tex: '199', side: 'center', s: c(0, 0.5) },
        ]}
        dots={[{ v: 202.03, tex: '202.03', s: c(9, 0.5) }]}
      />
      {/* left column: low side, then the squeeze */}
      <Win from={0} to={L11}>
        <TexAt x={100} y={115} s={c(0, 0.3)} size={58} tex={T`\text{extras}>0\;\Rightarrow\;a_{100}^2>199`} />
        <TexAt x={100} y={200} s={c(1, 0.1)} size={58} tex={T`199>196=14^2`} />
        <TexAt x={100} y={285} s={c(1, 0.5)} size={58} tex={T`\Rightarrow\;a_{100}>14`} />
        <TexAt x={100} y={375} s={c(6, 0.2)} size={58} tex={T`a_{100}^2\le199+25.5=224.5`} />
        <TexAt x={100} y={455} s={c(7, 0.1)} size={58} tex={T`224.5<225=15^2`} />
        <Pill x={690} y={470} s={c(7, 0.5)} color={AMB} size={40}>just barely!</Pill>
      </Win>
      {/* right column: high side */}
      <Win from={0} to={L9}>
        <TexAt x={1000} y={110} s={c(2, 0.2)} size={58} tex={T`\text{first extra: }\dfrac{1}{a_1^2}=1`} />
        <At x={1000} y={255} s={c(3, 0.15)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Tex tex={T`a_n\ge2`} size={56} />
            <Tex tex={T`(n\ge2)`} size={52} />
          </div>
        </At>
        <At x={1000} y={330} s={c(3, 0.45)}>
          <div style={{ display: 'flex', gap: 16 }}>
            {['2', '2.5', '2.9', '⋯'].map((v) => <span key={v} style={{ fontSize: 48, fontWeight: 900, color: GRN, background: `${GRN}18`, borderRadius: 14, padding: '2px 18px' }}>{v}</span>)}
          </div>
        </At>
        <TexAt x={1000} y={395} s={c(4, 0.15)} size={56} tex={T`\dfrac{1}{a_n^2}\le\dfrac{1}{4}`} />
        <TexAt x={1300} y={395} s={c(4, 0.6)} size={56} tex={T`98\times\dfrac14=24.5`} />
        <TexAt x={1460} y={330} s={c(4, 0.08)} size={48} color={MUT} tex={T`99-1=98`} />
        <TexAt x={1000} y={555} s={c(5, 0.2)} size={58} tex={T`\text{extras}\le1+24.5=25.5`} />
      </Win>
      {/* line 9: the answer */}
      <Win from={L9} to={INF}>
        <TexAt x={100} y={540} s={c(8, 0.1)} size={70} tex={T`14<a_{100}<15`} />
      </Win>
      <AnsPill x={720} y={545} start={c(8, 0.92)}>C · 14</AnsPill>
      {/* line 10: the computer's number */}
      <Win from={c(9, 0)} to={L11}>
        <Lab x={1000} y={250} s={c(9, 0.1)} size={46} color={MUT}>computer:</Lab>
        <TexAt x={1000} y={315} s={c(9, 0.2)} size={58} color={MUT} tex={T`a_{100}\approx14.21`} />
        <TexAt x={1000} y={420} s={c(9, 0.35)} size={58} color={MUT} tex={T`a_{100}^2\approx202.03`} />
      </Win>
      {/* line 11: which when */}
      <Card x={100} y={130} w={760} h={280} s={L11} color={AMB} />
      <Lab x={480} y={170} s={L11 + 4} center size={54} color={AMB} weight={900}>Table</Lab>
      <Lab x={480} y={260} s={L11 + 8} center size={56}>→ quick guess</Lab>
      <Card x={940} y={130} w={760} h={280} s={L11 + 10} color={GRN} />
      <Lab x={1320} y={170} s={L11 + 14} center size={54} color={GRN} weight={900}>Square it</Lab>
      <Lab x={1320} y={260} s={L11 + 18} center size={56}>→ proof</Lab>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; value: string; x1: number; children?: React.ReactNode }> = ({ x, y, s, letter, value, x1, children }) => (
  <>
    <Card x={x} y={y} w={860} h={330} s={s} color={RED} />
    <Chip x={x + 30} y={y + 22} s={s + 4} color={RED} size={44}>{letter} · {value}</Chip>
    <Win from={x1} to={INF}>
      <ExMark x={x + 770} y={y + 40} s={x1} />
    </Win>
    {children}
  </>
);
const ExMark: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  return (
    <svg width={64} height={64} style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={60} y={110} s={c(0, 0)} letter="A" value="10" x1={c(1, 0.8)}>
        <TexAt x={90} y={205} s={c(0, 0.3)} size={50} tex={T`1+99\times1=100=10^2`} />
        <Lab x={90} y={310} s={c(1, 0.3)} size={44} color={RED} weight={900}>but each jump is ≈ 2</Lab>
      </TrapCard>
      <TrapCard x={980} y={110} s={c(2, 0)} letter="B" value="13" x1={c(2, 0.85)}>
        <TexAt x={1010} y={205} s={c(2, 0.25)} size={50} tex={T`13^2=169<199`} />
        <Stage>
          <line x1={1010} y1={370} x2={1810} y2={370} stroke={C.ink} strokeWidth={5} opacity={ease(f, c(2, 0.4), 10)} />
        </Stage>
        <DotAt x={1010 + (169 - 160) * 16} y={370} s={c(2, 0.45)} />
        <DotAt x={1010 + (199 - 160) * 16} y={370} s={c(2, 0.55)} />
        <Lab x={1010 + 9 * 16} y={378} s={c(2, 0.5)} center size={44} color={RED} weight={900}>169</Lab>
        <Lab x={1010 + 39 * 16} y={378} s={c(2, 0.6)} center size={44} color={BLU} weight={900}>199</Lab>
      </TrapCard>
      <TrapCard x={60} y={470} s={c(3, 0)} letter="D" value="15" x1={c(4, 0.8)}>
        <TexAt x={90} y={565} s={c(3, 0.3)} size={50} tex={T`225-199=26`} />
        <Lab x={90} y={645} s={c(3, 0.6)} size={42} color={RED} weight={900}>so the extras must be ≥ 26</Lab>
        <TexAt x={90} y={715} s={c(4, 0.25)} size={50} tex={T`\text{extras}\le25.5<26`} />
      </TrapCard>
      <TrapCard x={980} y={470} s={c(5, 0)} letter="E" value="20" x1={c(6, 0.8)}>
        <TexAt x={1010} y={565} s={c(5, 0.2)} size={50} tex={T`20^2=400`} />
        <TexAt x={1010} y={650} s={c(5, 0.55)} size={50} tex={T`\dfrac{400-1}{99}\approx4`} />
        <Lab x={1410} y={690} s={c(5, 0.7)} size={40} color={RED} weight={900}>per jump</Lab>
        <Lab x={1380} y={575} s={c(6, 0.3)} size={42} color={RED} weight={900}>but jumps ≈ 2</Lab>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s?: number }> = ({ s = 0 }) => (
  <>
    <Card x={100} y={120} w={QW} h={640} s={s - 10} />
    <Lab x={190} y={150} s={s} size={54} color={GRN} weight={900}>Your turn!</Lab>
    <TexAt x={190} y={235} s={s + 6} size={76} tex={T`a_1=2`} />
    <TexAt x={190} y={355} s={s + 12} size={80} tex={T`a_{n+1}=a_n+\dfrac{1}{a_n}`} />
    <At x={190} y={590} s={s + 18}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 58, fontWeight: 800 }}>
        Greatest integer ≤ <Tex tex={T`a_{50}`} size={68} /> ?
      </div>
    </At>
  </>
);
const Variant: SceneComponent = ({ scene }) => <VCard s={Math.round(at(scene, 0, 0.25))} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s={-40} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VX = (v: number) => 160 + (v - 95) * (1600 / 30); // 95..125 -> 160..1760
const VarAnswer: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip
        x={VX} y={TAY} min={95} max={125} from={102} to={125} bs={c(1, 0.6)} be={c(4, 0.3)} bright={114.25} label={<Tex tex={T`a_{50}^2`} size={46} color={VIO} />}
        ticks={[
          { v: 100, color: BLU, tex: T`10^2=100`, side: 'left', s: c(2, 0.3) },
          { v: 121, color: RED, tex: T`11^2=121`, side: 'center', s: c(5, 0.1) },
          { v: 102, color: BLU, tex: '102', side: 'center', s: c(1, 0.7) },
        ]}
      />
      <At x={100} y={125} s={c(0, 0.15)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex={T`a_1^2=4`} size={60} />
          <span style={{ fontSize: 46, fontWeight: 900, color: GRN, background: `${GRN}18`, borderRadius: 999, padding: '4px 26px' }}>49 jumps</span>
        </div>
      </At>
      <TexAt x={100} y={235} s={c(1, 0.1)} size={58} tex={T`4+49\times2=102`} />
      <Lab x={640} y={248} s={c(1, 0.4)} size={44} color={VIO} weight={900}>+ extras</Lab>
      <TexAt x={100} y={340} s={c(2, 0.1)} size={58} tex={T`a_{50}^2>102>100=10^2`} />
      <At x={960} y={125} s={c(3, 0.15)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex={T`a_n\ge2`} size={56} />
          <Tex tex={T`\Rightarrow\;\dfrac{1}{a_n^2}\le\dfrac{1}{4}`} size={56} />
        </div>
      </At>
      <TexAt x={960} y={265} s={c(4, 0.1)} size={56} tex={T`49\times\dfrac14=12.25`} />
      <TexAt x={960} y={390} s={c(4, 0.55)} size={56} tex={T`a_{50}^2\le102+12.25=114.25`} />
      <TexAt x={960} y={470} s={c(5, 0.1)} size={56} tex={T`114.25<121=11^2`} />
      <AnsPill x={960} y={560} start={c(5, 0.92)} size={60}>Answer: 10</AnsPill>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={130} w={1600} h={240} s={0} color={VIO} />
      <At x={960} y={175} s={c(0, 0.2)} center>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, color: VIO }}>
          Rule adds <Tex tex={T`\dfrac{1}{a}`} size={72} color={VIO} /> ? Square it.
        </div>
      </At>
      <Card x={160} y={430} w={1600} h={300} s={c(1, 0)} color={GRN} />
      <TexAt x={960} y={460} s={c(1, 0.2)} center size={62} tex={T`a_{n+1}^2=a_n^2+2+{\color{#7b61ff}\text{small extra}}`} />
      <Lab x={960} y={565} s={c(1, 0.6)} center size={54} color={GRN} weight={900}>trap it between two squares</Lab>
      <TexAt x={960} y={650} s={c(1, 0.8)} center size={50} color={MUT} tex={T`k^2<a_{100}^2<(k+1)^2`} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol2-square': Sol2Square,
  'sol2-trap': Sol2Trap,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hops of shrinking size on an axis, "⋯ 99 steps ⋯", a_100 = ? and a dashed red marker at 15.
// No answer, no 14, no choices; the a_100 box is NOT on the axis.
export const Thumb: React.FC = () => {
  const u = 110;
  const px = (v: number) => 40 + (v - 1) * u;
  const AXY = 440;
  const pts = [1, 2, 2.5, 2.9, 3.245];
  const labs = ['+1', '+½', '+⅖', '+…'];
  const lxs = [px(1.5), px(2.25) + 6, px(2.7) + 12, px(3.07) + 22];
  const lys = [310, 250, 310, 250];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="h">Past <span style={{ color: RED }}>15?</span></span>]}>
      <div style={{ position: 'relative', width: 700, height: 640 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center' }}>
          <Tex tex={T`a_{n+1}=a_n+\dfrac{1}{a_n}`} size={50} />
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={700} height={640} viewBox="0 0 700 640">
          <line x1={10} y1={AXY} x2={690} y2={AXY} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${320} ${AXY - 14} l 14 28 M ${340} ${AXY - 14} l 14 28`} stroke={C.ink} strokeWidth={6} />
          {pts.slice(0, -1).map((a, k) => {
            const x1 = px(a), x2 = px(pts[k + 1]);
            const h = Math.min(70, (x2 - x1) * 0.9);
            return <path key={k} d={`M ${x1} ${AXY - 16} Q ${(x1 + x2) / 2} ${AXY - 16 - 2 * h} ${x2} ${AXY - 16}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />;
          })}
          {pts.map((v, k) => <circle key={k} cx={px(v)} cy={AXY} r={k === pts.length - 1 ? 17 : 14} fill={k === pts.length - 1 ? GRN : VIO} />)}
          <line x1={625} y1={160} x2={625} y2={AXY + 30} stroke={RED} strokeWidth={8} strokeDasharray="18 12" />
          <rect x={370} y={160} width={215} height={110} rx={26} fill="#fff" stroke={VIO} strokeWidth={7} />
        </svg>
        {labs.map((t, k) => (
          <div key={t} style={{ position: 'absolute', left: lxs[k] - 45, top: lys[k] - 40, width: 90, textAlign: 'center', fontSize: 50, fontWeight: 900, color: VIO }}>{t}</div>
        ))}
        <div style={{ position: 'absolute', left: 370, top: 172, width: 215, textAlign: 'center' }}>
          <Tex tex={T`a_{100}=?`} size={54} color={C.ink} />
        </div>
        <div style={{ position: 'absolute', left: 580, top: 92, width: 90, textAlign: 'center', fontSize: 62, fontWeight: 900, color: RED }}>15</div>
        <div style={{ position: 'absolute', left: 230, top: AXY + 48, width: 380, textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.ink }}>⋯ 99 steps ⋯</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
