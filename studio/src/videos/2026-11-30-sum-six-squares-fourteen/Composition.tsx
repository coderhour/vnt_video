import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-sum-six-squares-fourteen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GA = C.primary; // a / x
const VB = C.violet; // b / y
const OC = '#e8820c'; // c / z
const RED = C.red;
const OK = C.green;
const R3 = Math.sqrt(3);
const WIN = (2 * R3) / 3; // 2 root 3 / 3

const ca = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const cb = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const cc = (s: string) => T`\textcolor{#e8820c}{${s}}`;
const A = ca('a');
const B = cb('b');
const Cc = cc('c');
const ABC = T`${A}${B}${Cc}`;
const S3_3 = T`\sqrt{3}/3`;
const S23_3 = T`2\sqrt{3}/3`;
const S23_9 = T`2\sqrt{3}/9`;

// ---------- building blocks ----------
type EqProps = { x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; box?: string; fill?: string };
const Eq: React.FC<EqProps> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, box, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={box ? { border: `6px solid ${box}`, borderRadius: 24, padding: '6px 28px', background: fill ?? '#fff' } : undefined}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; gap?: number }> = ({ x, y, parts, size = 56, center = false, end = INF, gap = 12 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Snd: React.FC<{ from: number; src: string; volume?: number }> = ({ from, src, volume = 0.3 }) => (
  <Sequence from={Math.max(0, from)} durationInFrames={70} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, ...style }}>{children}</svg>
);

// ---------- Figure 1: the box ----------
const FX = 360;
const FY = 380;
const FW = 308;
const FH = 253;
const DX = 70;
const DY = -50;

const Hl: React.FC<{ x: number; y: number; hl: number; start: number; tex: string }> = ({ x, y, hl, start, tex }) => {
  const f = useCurrentFrame();
  const p = ease(f, hl, 18);
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fu, transform: `translateX(-50%) ${fu.transform}`, padding: '2px 14px', borderRadius: 12,
      backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>
      <Tex tex={tex} size={48} />
    </div>
  );
};

/** Isometric box 2.8 : 0.9 : 2.3 with edges x, y, z and two tags under it. */
const BoxFig: React.FC<{ start?: number; hl?: number; tags?: string[]; end?: number }> = ({ start = 0, hl = INF, tags = ['x+y+z=6', 'x^2+y^2+z^2=14'], end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <Svg>
        <polygon points={`${FX},${FY} ${FX + FW},${FY} ${FX + FW + DX},${FY + DY} ${FX + DX},${FY + DY}`} fill="#eaf8f2" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <polygon points={`${FX + FW},${FY} ${FX + FW + DX},${FY + DY} ${FX + FW + DX},${FY + FH + DY} ${FX + FW},${FY + FH}`} fill="#dfe3f2" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <rect x={FX} y={FY} width={FW} height={FH} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <g stroke={C.muted} strokeWidth={4} strokeDasharray="10 9" fill="none">
          <line x1={FX + DX} y1={FY + DY} x2={FX + DX} y2={FY + FH + DY} />
          <line x1={FX + DX} y1={FY + FH + DY} x2={FX + FW + DX} y2={FY + FH + DY} />
          <line x1={FX} y1={FY + FH} x2={FX + DX} y2={FY + FH + DY} />
        </g>
        {/* edge highlights */}
        <line x1={FX} y1={FY + FH} x2={FX + FW} y2={FY + FH} stroke={GA} strokeWidth={10} strokeLinecap="round" />
        <line x1={FX} y1={FY} x2={FX + DX} y2={FY + DY} stroke={VB} strokeWidth={10} strokeLinecap="round" />
        <line x1={FX} y1={FY} x2={FX} y2={FY + FH} stroke={OC} strokeWidth={10} strokeLinecap="round" />
        <text x={FX + FW / 2} y={FY + FH + 62} textAnchor="middle" fontSize={64} fontWeight={900} fill={GA}>x</text>
        <text x={FX + DX / 2 - 42} y={FY + DY / 2 - 6} textAnchor="middle" fontSize={64} fontWeight={900} fill={VB}>y</text>
        <text x={FX - 36} y={FY + FH / 2 + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={OC}>z</text>
      </Svg>
      <Hl x={FX + FW / 2 + 20} y={706} hl={hl} start={start + 8} tex={tags[0]} />
      <Hl x={FX + FW / 2 + 20} y={764} hl={hl} start={start + 14} tex={tags[1]} />
    </div>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ start: number; end?: number; variant?: boolean }> = ({ start, end = INF, variant = false }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}><Tex tex={s} size={52} /></span>;
  return (
    <div style={{ position: 'absolute', left: 900, top: 90, width: 960, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12) * (1 - ease(f, end - 8, 8)), transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      {variant ? (
        <>
          {t('x+y+z=6')}, {t('x^2+y^2+z^2=18')}. Largest {t('xyz')}?
        </>
      ) : (
        <>
          Real numbers {t('x')}, {t('y')} and {t('z')} satisfy {t('x+y+z=6')} and {t('x^2+y^2+z^2=14')}. What is the largest possible value of {t('xyz')}?
        </>
      )}
    </div>
  );
};

const CHOICE_TEX = [T`6-\dfrac{2\sqrt{3}}{9}`, '6', T`6+\dfrac{\sqrt{3}}{9}`, T`6+\dfrac{2\sqrt{3}}{9}`, T`6+\dfrac{\sqrt{3}}{3}`];
const CX = [900, 1220, 1540, 900, 1220];
const CY = [500, 500, 500, 660, 660];
const ChoiceRow: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICE_TEX.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: CX[i], top: CY[i], width: 300, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, whiteSpace: 'nowrap', background: '#fff', borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontWeight: 900,
          ...fadeUp(f, start + i * 4, 10), opacity: ease(f, start + i * 4, 10) * (1 - ease(f, end - 8, 8)) }}>
          <span style={{ color: VB, fontSize: 48 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={50} />
        </div>
      ))}
    </>
  );
};

// ---------- number line ----------
const NX0 = 300;
const NS = 300;
const nx = (v: number) => NX0 + v * NS;
const NumLine: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  return (
    <>
      <Svg style={{ opacity: o }}>
        <line x1={nx(-0.2)} y1={y} x2={nx(4.2)} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(5).map((i) => <line key={i} x1={nx(i)} y1={y - 14} x2={nx(i)} y2={y + 14} stroke={C.ink} strokeWidth={6} />)}
      </Svg>
      {range(5).map((i) => (
        <div key={i} style={{ position: 'absolute', left: nx(i) - 40, top: y + 20, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>{i}</div>
      ))}
    </>
  );
};

// ---------- Figure 2: graph of f(c) = c^3 - c ----------
const gx = (c: number) => 580 + 300 * c;
const gy = (c: number) => 500 - 700 * (c ** 3 - c);
const CURVE = range(121).map((i) => { const c = -WIN + (2 * WIN * i) / 120; return `${i ? 'L' : 'M'}${gx(c).toFixed(1)} ${gy(c).toFixed(1)}`; }).join(' ');
const YMAX = gy(WIN); // 230.6
const YMIN = gy(-WIN); // 769.4

type GraphProps = { o?: number; draw?: number; line?: number; pulse?: number; shade?: number; low?: number; arrow?: number; hump?: number };
const Graph: React.FC<GraphProps> = ({ o = 1, draw = 1, line = 1, pulse = INF, shade = 0, low = 0, arrow = 0, hump = 0 }) => {
  const f = useCurrentFrame();
  const pr = f >= pulse ? 1 : 0;
  const r = 16 + (pr ? 7 * Math.sin((f - pulse) / 3) : 0);
  const halo = { paintOrder: 'stroke', stroke: C.bg, strokeWidth: 10, strokeLinejoin: 'round' } as React.CSSProperties;
  return (
    <Svg style={{ opacity: o }}>
      {/* axes */}
      <line x1={150} y1={500} x2={1010} y2={500} stroke={C.muted} strokeWidth={4} />
      <line x1={580} y1={100} x2={580} y2={800} stroke={C.muted} strokeWidth={4} />
      <text x={1000} y={455} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>c</text>
      <text x={612} y={140} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>f</text>
      {[-1, 1].map((c) => <line key={c} x1={gx(c)} y1={488} x2={gx(c)} y2={512} stroke={C.muted} strokeWidth={4} />)}
      <text x={gx(-1) + 14} y={566} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>−1</text>
      {hump > 0 && (
        <g opacity={hump}>
          <line x1={gx(-R3 / 3)} y1={488} x2={gx(-R3 / 3)} y2={512} stroke={C.ink} strokeWidth={5} />
          <text x={gx(-R3 / 3) + 22} y={566} textAnchor="start" fontSize={48} fontWeight={800} fill={C.ink} style={halo}>−√3/3</text>
        </g>
      )}
      <text x={gx(1) + 14} y={566} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>1</text>
      {[0.2, -0.2].map((v) => <line key={v} x1={568} y1={500 - 700 * v} x2={592} y2={500 - 700 * v} stroke={C.muted} strokeWidth={4} />)}
      <text x={604} y={500 - 700 * 0.2 + 16} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>0.2</text>
      <text x={556} y={500 + 700 * 0.2 + 16} textAnchor="end" fontSize={48} fontWeight={800} fill={C.muted} style={halo}>−0.2</text>
      {/* window ends */}
      <g stroke={C.muted} strokeWidth={4} strokeDasharray="12 10">
        <line x1={gx(-WIN)} y1={200} x2={gx(-WIN)} y2={800} />
        <line x1={gx(WIN)} y1={200} x2={gx(WIN)} y2={800} />
      </g>
      {/* never zone */}
      {shade > 0 && <rect x={150} y={100} width={860} height={YMAX - 100} fill={RED} fillOpacity={0.14 * shade} />}
      {/* curve */}
      <path d={CURVE} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {/* same-height line */}
      {line > 0 && <line x1={150} y1={YMAX} x2={150 + 860 * line} y2={YMAX} stroke={RED} strokeWidth={6} strokeDasharray="16 12" />}
      {line >= 1 && (
        <>
          <circle cx={gx(-R3 / 3)} cy={YMAX} r={r} fill={pr ? RED : C.ink} />
          <circle cx={gx(WIN)} cy={YMAX} r={r} fill={pr ? RED : C.ink} />
        </>
      )}
      {/* lowest points */}
      {low > 0 && (
        <>
          <circle cx={gx(R3 / 3)} cy={YMIN} r={22 * low} fill={RED} />
          <circle cx={gx(-WIN)} cy={YMIN} r={22 * low} fill={RED} />
        </>
      )}
      {/* too-high arrow, not to scale */}
      {arrow > 0 && (
        <g opacity={arrow}>
          <line x1={gx(0.2)} y1={YMAX - 20} x2={gx(0.2)} y2={YMAX - 20 - 90 * arrow} stroke={RED} strokeWidth={12} strokeLinecap="round" />
          <polygon points={`${gx(0.2) - 26},${YMAX - 100 * arrow} ${gx(0.2) + 26},${YMAX - 100 * arrow} ${gx(0.2)},${YMAX - 100 * arrow - 44}`} fill={RED} />
        </g>
      )}
    </Svg>
  );
};

type SC = React.FC<{ scene: Scene }>;

// ====================== scenes ======================
const Intro: SC = ({ scene }) => (
  <>
    <BoxFig />
    <QCard start={at(scene, 1, 0.1)} />
  </>
);

const Question: SC = ({ scene }) => (
  <>
    <BoxFig start={1} />
    <QCard start={1} />
    <ChoiceRow start={8} />
  </>
);

const Asked: SC = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <BoxFig start={1} hl={at(scene, 0, 0.35)} />
      <QCard start={1} />
      <ChoiceRow start={1} />
      <Chip x={1540} y={690} start={at(scene, 1, 0.35)} color={RED} soft>
        <span style={{ fontSize: 40, fontWeight: 900 }}>max</span>
        <Tex tex={T`xyz=\,?`} size={50} />
      </Chip>
    </>
  );
};

const Pause: SC = ({ scene }) => (
  <>
    <QCard start={1} />
    <ChoiceRow start={1} />
    <Countdown scene={scene} seconds={5} x={540} y={600} tick={TICK} />
  </>
);

const Shift: SC = ({ scene }) => {
  const nl = at(scene, 1, 0.05);
  const l3 = at(scene, 2, 0);
  const l4 = at(scene, 3, 0);
  const NY = 660;
  const f = useCurrentFrame();
  const arrow = (v: number, yy: number, col: string, lab: string, st: number) => {
    const p = ease(f, st, 14);
    return (
      <g opacity={p}>
        <line x1={nx(2)} y1={yy} x2={nx(2 + (v - 2) * p)} y2={yy} stroke={col} strokeWidth={9} strokeLinecap="round" />
        <circle cx={nx(v)} cy={NY} r={13} fill={col} />
        <line x1={nx(v)} y1={yy} x2={nx(v)} y2={NY} stroke={col} strokeWidth={4} strokeDasharray="8 8" />
        <text x={nx((2 + v) / 2)} y={yy - 14} textAnchor="middle" fontSize={50} fontWeight={900} fill={col}>{lab}</text>
      </g>
    );
  };
  return (
    <>
      {/* L1: check card */}
      <Card x={250} y={140} w={1420} h={130} start={0} end={l3} color={GA} />
      <EqSplit x={960} y={170} center size={50} end={l3} gap={84} parts={[[T`1+2+3=6\ \checkmark`, 4], [T`1+4+9=14\ \checkmark`, at(scene, 0, 0.3)], [T`1\cdot2\cdot3=6`, at(scene, 0, 0.6)]]} />
      <Chip x={960} y={320} center color={C.amber} soft start={at(scene, 0, 0.8)} end={l3}>biggest?</Chip>
      {/* L2: number line, average */}
      <NumLine y={NY} start={nl} />
      <Svg>
        {f >= nl + 8 && <circle cx={nx(2)} cy={NY} r={20 * pop(f, nl + 8)} fill={C.ink} />}
      </Svg>
      <Label x={nx(2)} y={470} start={nl + 14} end={l3} color={C.ink}>average 2</Label>
      <Eq x={nx(2)} y={540} center start={at(scene, 1, 0.5)} end={l3} tex={T`6\div3=2`} size={52} />
      {/* L3: shifts */}
      <Eq x={420} y={140} center start={l3} tex={`x=2+${A}`} size={60} />
      <Eq x={960} y={140} center start={at(scene, 2, 0.35)} tex={`y=2+${B}`} size={60} />
      <Eq x={1500} y={140} center start={at(scene, 2, 0.7)} tex={`z=2+${Cc}`} size={60} />
      <Svg>
        {arrow(2.8, 570, GA, 'a', l3 + 6)}
        {arrow(0.9, 500, VB, 'b', at(scene, 2, 0.4))}
        {arrow(2.3, 430, OC, 'c', at(scene, 2, 0.75))}
      </Svg>
      {/* L4: the sum is zero */}
      <EqSplit x={960} y={232} center size={60} end={at(scene, 3, 0.55)} parts={[[T`6+${A}+${B}+${Cc}=6`, l4]]} />
      <Eq x={960} y={225} center start={at(scene, 3, 0.55)} tex={T`${A}+${B}+${Cc}=0`} size={64} box={GA} />
    </>
  );
};

const Squares: SC = ({ scene }) => (
  <>
    <Eq x={960} y={150} center start={4} tex={T`(2+${A})^2=4+4${A}+${A}^2`} size={64} />
    <EqSplit x={960} y={330} center size={58} parts={[
      [T`x^2+y^2+z^2=`, at(scene, 1, 0)],
      ['12', at(scene, 1, 0.25)],
      [T`+\,4\cdot0`, at(scene, 1, 0.5)],
      [T`+\,(${A}^2+${B}^2+${Cc}^2)`, at(scene, 1, 0.65)],
      ['=14', at(scene, 1, 0.9)],
    ]} />
    <Label x={680} y={430} start={at(scene, 1, 0.3)} size={48} color={C.muted}>3 × 4</Label>
    <Label x={1010} y={430} start={at(scene, 1, 0.55)} size={48} color={C.muted}>{'a+b+c = 0'}</Label>
    <Eq x={960} y={580} center start={at(scene, 2, 0.15)} tex={T`${A}^2+${B}^2+${Cc}^2=2`} size={72} box={GA} />
  </>
);

const Product: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 2, 0);
  const l5 = at(scene, 4, 0);
  const struck = f >= at(scene, 2, 0.1);
  return (
    <>
      <EqSplit x={960} y={130} center size={54} end={l5} parts={[
        [T`(2+${A})(2+${B})(2+${Cc})=8`, 4],
        [struck ? T`+\,\cancel{4(${A}+${B}+${Cc})}` : T`+\,4(${A}+${B}+${Cc})`, at(scene, 0, 0.45)],
        [T`+\,2(${A}${B}+${B}${Cc}+${Cc}${A})`, at(scene, 1, 0.15)],
        [T`+\,${ABC}`, at(scene, 1, 0.7)],
      ]} />
      <Label x={960} y={225} start={at(scene, 2, 0.2)} end={l5} size={48} color={C.muted}>{'that part is 4 × 0 = 0'}</Label>
      <Eq x={960} y={320} center start={at(scene, 2, 0.3)} end={l5} tex={T`(${A}+${B}+${Cc})^2=(${A}^2+${B}^2+${Cc}^2)+2(${A}${B}+${B}${Cc}+${Cc}${A})`} size={52} />
      <Eq x={960} y={430} center start={at(scene, 2, 0.65)} end={l5} tex={T`0=2+2(${A}${B}+${B}${Cc}+${Cc}${A})`} size={56} />
      <Eq x={960} y={560} center start={at(scene, 3, 0.05)} end={l5} tex={T`${A}${B}+${B}${Cc}+${Cc}${A}=-1`} size={60} />
      <Eq x={960} y={680} center start={at(scene, 3, 0.5)} end={l5} tex={T`xyz=8-2+${ABC}`} size={60} />
      <Eq x={960} y={290} center start={l5 + 2} tex={T`xyz=6+${ABC}`} size={132} color={GA} />
      <Chip x={960} y={560} center color={VB} start={at(scene, 4, 0.55)}>how big can abc get?</Chip>
      <Snd from={l3} src={TICK} volume={0.1} />
    </>
  );
};

const Equal: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const NY = 770;
  const l4 = at(scene, 3, 0);
  const p4 = pop(f, l4 + 8);
  const dot = (v: number, yy: number, col: string) => <circle cx={nx(v)} cy={yy} r={20 * p4} fill={col} />;
  const m = 2 - R3 / 3; // 1.42
  const cv = 2 + WIN; // 3.15
  return (
    <>
      <Eq x={80} y={110} start={at(scene, 0, 0.1)} tex={T`${A}=${B}=t,\quad ${Cc}=-2t`} size={56} />
      <Eq x={80} y={225} start={at(scene, 1, 0.15)} tex={T`t^2+t^2+4t^2=6t^2=2`} size={56} />
      <Eq x={80} y={340} start={at(scene, 2, 0.1)} tex={T`t^2=\dfrac{1}{3},\quad t=\pm${S3_3}`} size={56} />
      <Eq x={980} y={110} start={at(scene, 3, 0.1)} tex={T`t=-${S3_3},\quad ${Cc}=${S23_3}`} size={56} />
      <Eq x={980} y={225} start={at(scene, 4, 0.15)} tex={T`${ABC}=t^2${Cc}=1/3\cdot${S23_3}`} size={56} />
      <Eq x={980} y={350} start={at(scene, 5, 0.1)} tex={T`${ABC}=${S23_9}`} size={64} box={GA} />
      <Eq x={80} y={520} start={at(scene, 5, 0.55)} tex={T`xyz=6+${S23_9}`} size={62} />
      <Chip x={720} y={525} start={at(scene, 5, 0.8)} color={C.amber} soft>max?</Chip>
      <NumLine y={NY} start={l4} />
      <Svg>
        {f >= l4 + 8 && (
          <>
            {dot(m, NY, GA)}
            {dot(m, NY - 46, VB)}
            {dot(cv, NY, OC)}
          </>
        )}
      </Svg>
      <Label x={nx(m) - 66} y={NY - 112} start={l4 + 14} size={56} color={GA}>x</Label>
      <Label x={nx(m) + 66} y={NY - 112} start={l4 + 14} size={56} color={VB}>y</Label>
      <Label x={nx(cv)} y={NY - 90} start={l4 + 14} size={56} color={OC}>z</Label>
    </>
  );
};

const Fix: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 4, 0);
  const tile = (x: number, col: string, lab: string, sub: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 220, width: 250, height: 250, borderRadius: 36, background: '#fff', border: `8px solid ${col}`, textAlign: 'center', ...fadeUp(f, st) }}>
      <div style={{ fontSize: 120, fontWeight: 900, color: col, lineHeight: '170px' }}>{lab}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: -16 }}>{sub}</div>
    </div>
  );
  const w7 = at(scene, 6, 0.1);
  return (
    <>
      {/* left panel */}
      {tile(120, GA, 'a', 'free', 4)}
      {tile(410, VB, 'b', 'free', 8)}
      {tile(700, OC, 'c', 'fixed', at(scene, 0, 0.45))}
      <Label x={560} y={520} start={at(scene, 0, 0.55)} size={56} color={OC}>fix c, look at a and b</Label>
      {/* window on the c line, L7 */}
      <Svg style={{ opacity: ease(f, w7, 12) }}>
        <rect x={250} y={690} width={620} height={26} fill={OC} fillOpacity={0.3} />
        <line x1={150} y1={703} x2={970} y2={703} stroke={C.ink} strokeWidth={6} />
        <circle cx={250} cy={703} r={16} fill={OC} />
        <circle cx={870} cy={703} r={16} fill={OC} />
      </Svg>
      <Label x={250} y={736} start={w7} size={48} color={OC}>{'−2√3/3'}</Label>
      <Label x={870} y={736} start={w7} size={48} color={OC}>{'2√3/3'}</Label>
      <Label x={560} y={620} start={w7} size={52} color={C.ink}>c lives here</Label>
      {/* right panel, rows to L4 */}
      <Eq x={1060} y={130} start={at(scene, 1, 0.1)} end={l5} tex={T`${A}+${B}=-${Cc}`} size={56} />
      <Eq x={1060} y={230} start={at(scene, 1, 0.55)} end={l5} tex={T`${A}^2+${B}^2=2-${Cc}^2`} size={56} />
      <Eq x={1060} y={340} start={at(scene, 2, 0.2)} end={l5} tex={T`2${A}${B}=${Cc}^2-(2-${Cc}^2)`} size={54} />
      <Eq x={1060} y={445} start={at(scene, 2, 0.65)} end={l5} tex={T`${A}${B}=${Cc}^2-1`} size={58} box={GA} />
      <Eq x={1060} y={575} start={at(scene, 3, 0.35)} end={l5} tex={T`${ABC}=${Cc}^3-${Cc}`} size={60} box={OC} />
      {/* rows L5..L7 */}
      <Eq x={1060} y={130} start={at(scene, 4, 0.45)} tex={T`(${A}-${B})^2\ge0`} size={60} />
      <Eq x={1060} y={240} start={at(scene, 5, 0.15)} tex={T`(${A}-${B})^2=(${A}+${B})^2-4${A}${B}`} size={52} />
      <Eq x={1060} y={340} start={at(scene, 5, 0.4)} tex={T`=${Cc}^2-4(${Cc}^2-1)=4-3${Cc}^2`} size={52} />
      <Eq x={1060} y={450} start={at(scene, 5, 0.75)} tex={T`${Cc}^2\le 4/3`} size={60} box={OC} />
      <Eq x={1060} y={600} start={w7} tex={T`-${S23_3}\le ${Cc}\le ${S23_3}`} size={52} box={OC} />
    </>
  );
};

const GraphScene: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  const draw = ease(f, l1 + 8, Math.max(20, Math.round(scene.lines[0].frames * 0.45)));
  const lineP = ease(f, at(scene, 0, 0.62), 22);
  const pulse = at(scene, 0, 0.8);
  const shade = ease(f, at(scene, 4, 0.5), 14);
  const l6 = at(scene, 5, 0);
  const chime = Math.min(l6 + scene.lines[5].frames - 6, at(scene, 5, 0.93));
  return (
    <>
      <Graph draw={draw} line={lineP} pulse={pulse} shade={shade} hump={ease(f, at(scene, 2, 0.5), 10)} />
      <Label x={gx(-WIN)} y={805} start={l1 + 20} size={48} color={C.muted}>{'−2√3/3'}</Label>
      <Label x={gx(WIN)} y={805} start={l1 + 20} size={48} color={C.muted}>{'2√3/3'}</Label>
      <Label x={800} y={165} start={at(scene, 1, 0.3)} size={56} color={RED}>{'2√3/9'}</Label>
      <Label x={330} y={130} start={at(scene, 4, 0.6)} size={56} color={RED}>never</Label>
      {/* right panel */}
      <Eq x={1060} y={150} start={at(scene, 1, 0.45)} tex={T`${Cc}^3-${Cc}-${S23_9}`} size={60} />
      <Eq x={1060} y={255} start={at(scene, 2, 0.2)} tex={T`=\,(${Cc}+${S3_3})^2`} size={58} />
      <Eq x={1060} y={360} start={at(scene, 2, 0.55)} tex={T`\times\,(${Cc}-${S23_3})`} size={58} />
      <Label x={1600} y={265} center={false} start={at(scene, 3, 0.15)} size={56} color={OK}>{'≥ 0'}</Label>
      <Label x={1640} y={370} center={false} start={at(scene, 3, 0.6)} size={56} color={RED}>{'≤ 0'}</Label>
      <Eq x={1060} y={480} start={at(scene, 4, 0.25)} tex={T`${ABC}\le ${S23_9}`} size={62} box={GA} />
      <Eq x={1060} y={610} start={l6 + 6} tex={T`\max xyz=6+${S23_9}`} size={58} />
      <Chip x={1060} y={715} start={chime - 6} color={OK}>
        <span>D</span>
        <Tex tex={T`6+2\sqrt{3}/9`} size={50} color="#fff" />
        <span>✓</span>
      </Chip>
      <Snd from={chime} src={CHIME} volume={0.3} />
      <Chip x={810} y={42} start={at(scene, 6, 0.55)} color={VB}>guess → proof</Chip>
    </>
  );
};

const TRAP_X = 1000;
const TRAP_W = 860;
const TrapCard: React.FC<{ start: number; end?: number; title: string; children: React.ReactNode }> = ({ start, end = INF, title, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <Card x={TRAP_X} y={140} w={TRAP_W} h={620} start={start} end={end} />
      <div style={{ position: 'absolute', left: TRAP_X + 30, top: 166, opacity: ease(f, start + 4, 10) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 900, color: RED }}>
        <span style={{ fontSize: 48 }}>✗</span>
        <Tex tex={title} size={52} color={RED} />
      </div>
      {children}
    </>
  );
};

const Traps: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const aEnd = at(scene, 2, 0);
  const bEnd = at(scene, 3, 0);
  const cEnd = at(scene, 4, 0);
  const lowP = ease(f, at(scene, 1, 0.15), 14) * (1 - ease(f, aEnd - 6, 6));
  const arrow = ease(f, at(scene, 5, 0.1), 16);
  const X = TRAP_X + 40;
  return (
    <>
      <Graph o={0.3} shade={0} low={lowP} arrow={arrow} />
      {/* A */}
      <TrapCard start={4} end={aEnd} title={'\\text{A: }6-2\\sqrt{3}/9'}>
        <Eq x={X} y={300} start={at(scene, 0, 0.3)} end={aEnd} tex={T`t=+${S3_3}`} size={56} />
        <Eq x={X} y={420} start={at(scene, 0, 0.6)} end={aEnd} tex={T`${Cc}=-${S23_3}`} size={56} />
        <Eq x={X} y={540} start={at(scene, 1, 0.1)} end={aEnd} tex={T`${ABC}=-${S23_9}`} size={60} box={RED} />
      </TrapCard>
      <Svg style={{ opacity: lowP }}>
        <line x1={384} y1={716} x2={256} y2={752} stroke={RED} strokeWidth={5} />
        <line x1={616} y1={716} x2={732} y2={752} stroke={RED} strokeWidth={5} />
      </Svg>
      <Label x={500} y={690} start={at(scene, 1, 0.2)} end={aEnd} size={56} color={RED}>smallest</Label>
      {/* B */}
      <TrapCard start={aEnd} end={bEnd} title={'\\text{B: }6'}>
        <Eq x={X} y={290} start={aEnd + 8} end={bEnd} tex={T`(1,2,3)\to(${A},${B},${Cc})`} size={56} />
        <Eq x={X} y={400} start={at(scene, 2, 0.45)} end={bEnd} tex={T`=(-1,0,1)`} size={56} />
        <Eq x={X} y={540} start={at(scene, 2, 0.6)} end={bEnd} tex={T`${ABC}=0`} size={64} box={RED} />
      </TrapCard>
      {/* C */}
      <TrapCard start={bEnd} end={cEnd} title={'\\text{C: }6+\\sqrt{3}/9'}>
        <Eq x={X} y={300} start={bEnd + 8} end={cEnd} tex={T`(${S3_3})^3=\sqrt{3}/9`} size={56} />
        <Eq x={X} y={430} start={at(scene, 3, 0.55)} end={cEnd} tex={T`${Cc}=2\cdot|t|`} size={56} />
        <Eq x={X} y={560} start={at(scene, 3, 0.75)} end={cEnd} tex={T`${ABC}=2\cdot\sqrt{3}/9=${S23_9}`} size={56} box={RED} />
      </TrapCard>
      {/* E */}
      <TrapCard start={cEnd} title={'\\text{E: }6+\\sqrt{3}/3'}>
        <Eq x={X} y={320} start={cEnd + 8} tex={T`${S3_3}=|t|`} size={60} />
        <Eq x={X} y={470} start={at(scene, 4, 0.55)} tex={T`\text{not }${ABC}`} size={60} box={RED} />
      </TrapCard>
      <Label x={gx(0.2) + 130} y={80} start={at(scene, 5, 0.2)} size={52} color={RED}>too high</Label>
    </>
  );
};

const Variant: SC = ({ scene }) => (
  <>
    <BoxFig start={1} tags={['x+y+z=6', 'x^2+y^2+z^2=18']} />
    <QCard start={1} variant />
    <Chip x={900} y={420} start={at(scene, 1, 0.3)} color={RED} soft>
      <span style={{ fontSize: 40, fontWeight: 900 }}>max</span>
      <Tex tex={T`xyz=\,?`} size={50} />
    </Chip>
  </>
);

const Pause2: SC = ({ scene }) => (
  <>
    <QCard start={1} variant />
    <Countdown scene={scene} seconds={5} x={540} y={600} tick={TICK} />
  </>
);

const VarAnswer: SC = ({ scene }) => {
  const l5 = at(scene, 4, 0);
  return (
    <>
      <Eq x={120} y={130} start={at(scene, 0, 0.35)} end={l5} tex={T`${A}^2+${B}^2+${Cc}^2=18-12=6`} size={56} />
      <Eq x={120} y={240} start={at(scene, 1, 0.15)} end={l5} tex={T`0=6+2(${A}${B}+${B}${Cc}+${Cc}${A})\ \Rightarrow\ ${A}${B}+${B}${Cc}+${Cc}${A}=-3`} size={52} />
      <Eq x={120} y={350} start={at(scene, 1, 0.65)} end={l5} tex={T`xyz=8-6+${ABC}`} size={56} />
      <Eq x={120} y={460} start={at(scene, 2, 0.1)} end={l5} tex={T`xyz=2+${ABC}`} size={60} box={GA} />
      <Eq x={120} y={590} start={at(scene, 2, 0.4)} end={l5} tex={T`${A}=${B}=-1,\ ${Cc}=2:\ 1+1+4=6\ \checkmark\quad ${ABC}=2`} size={52} />
      <Eq x={120} y={720} start={at(scene, 3, 0.15)} end={l5} tex={T`${Cc}^3-3${Cc}-2=(${Cc}+1)^2(${Cc}-2)`} size={56} />
      <Label x={1480} y={725} center={false} start={at(scene, 3, 0.65)} end={l5} size={48} color={C.muted}>{'and c ≤ 2'}</Label>
      <Eq x={960} y={260} center start={l5 + 2} tex={T`\max xyz=4`} size={140} color={GA} />
      <Eq x={960} y={480} center start={l5 + 10} tex={T`(1,\ 1,\ 4)`} size={90} />
      <Snd from={Math.min(l5 + scene.lines[4].frames - 6, at(scene, 4, 0.93))} src={CHIME} volume={0.3} />
    </>
  );
};

const Recap: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (y: number, st: number, col: string, n: number, text: string, tex: string) => (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 190, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${col}`, padding: '20px 40px', display: 'flex', alignItems: 'center', gap: 36, ...fadeUp(f, st) }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: col, color: '#fff', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '84px', flex: 'none' }}>{n}</div>
      <div style={{ fontSize: 50, fontWeight: 800, width: 440, lineHeight: 1.2, flex: 'none' }}>{text}</div>
      <Tex tex={tex} size={48} />
    </div>
  );
  return (
    <>
      {row(130, at(scene, 0, 0.05), GA, 1, 'shift by the average', T`${A}+${B}+${Cc}=0`)}
      {row(350, at(scene, 1, 0.05), VB, 2, 'two numbers equal', T`2-${S3_3},\ 2-${S3_3},\ 2+${S23_3}`)}
      {row(570, at(scene, 2, 0.05), OC, 3, 'a squared factor proves it', T`(\ldots)^2\cdot(\ldots)`)}
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shift': Shift,
  'sol1-squares': Squares,
  'sol1-product': Product,
  'sol1-equal': Equal,
  'sol2-fix': Fix,
  'sol2-graph': GraphScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the box with x, y, z and two tags. No answer, no choices, no graph.
export const Thumb: React.FC = () => {
  const s = 1.0;
  const ox = 70;
  const oy = 150;
  const W = 400;
  const H = 330;
  const D = [90, -66];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Beat', <span key="u" style={{ color: RED }}>1×2×3?</span>]}>
      <svg width={620} height={660} viewBox="0 0 640 680">
        <g transform={`translate(${ox} ${oy}) scale(${s})`}>
          <polygon points={`0,0 ${W},0 ${W + D[0]},${D[1]} ${D[0]},${D[1]}`} fill="#eaf8f2" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={`${W},0 ${W + D[0]},${D[1]} ${W + D[0]},${H + D[1]} ${W},${H}`} fill="#dfe3f2" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <rect x={0} y={0} width={W} height={H} fill="#fff" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <g stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" fill="none">
            <line x1={D[0]} y1={D[1]} x2={D[0]} y2={H + D[1]} />
            <line x1={D[0]} y1={H + D[1]} x2={W + D[0]} y2={H + D[1]} />
            <line x1={0} y1={H} x2={D[0]} y2={H + D[1]} />
          </g>
          <line x1={0} y1={H} x2={W} y2={H} stroke={GA} strokeWidth={13} strokeLinecap="round" />
          <line x1={0} y1={0} x2={D[0]} y2={D[1]} stroke={VB} strokeWidth={13} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={H} stroke={OC} strokeWidth={13} strokeLinecap="round" />
          <text x={W / 2} y={H + 92} textAnchor="middle" fontSize={96} fontWeight={900} fill={GA}>x</text>
          <text x={D[0] / 2 - 56} y={D[1] / 2 - 4} textAnchor="middle" fontSize={96} fontWeight={900} fill={VB}>y</text>
          <text x={-52} y={H / 2 + 32} textAnchor="middle" fontSize={96} fontWeight={900} fill={OC}>z</text>
        </g>
        <text x={320} y={60} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>sum 6</text>
        <text x={320} y={656} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>squares 14</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
