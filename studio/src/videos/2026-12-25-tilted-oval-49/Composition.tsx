import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-tilted-oval-49';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = '#0cc281'; // y
const VIO = '#7b61ff'; // x
const AMB = '#e08a00'; // z
const OK = C.green;
const RED = C.red;
const GREY = '#9aa0b0';
const GREEN_SOFT = 'rgba(12,194,129,0.14)';
const RED_SOFT = 'rgba(239,67,67,0.10)';
const VIO_SOFT = 'rgba(123,97,255,0.12)';
const X = T`\textcolor{#7b61ff}{x}`;
const Y = T`\textcolor{#0cc281}{y}`;
const Z = T`\textcolor{#e08a00}{z}`;
const EQ49 = T`${X}^2 + ${X}${Y} + ${Y}^2 = 49`;

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 44, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Pilltag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = VIO, size = 44, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; tex: string; size?: number }> = ({ x, y, start, out, color = GREEN, tex, size = 60 }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ border: `6px solid ${color}`, borderRadius: 22, padding: '8px 26px', background: color === VIO ? VIO_SOFT : GREEN_SOFT, display: 'inline-block' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fade>
);

const Chip: React.FC<{ x: number; y: number; start: number; out?: number; tex: string; color?: string; size?: number; dashed?: boolean; bg?: string }> = ({ x, y, start, out, tex, color = VIO, size = 50, dashed, bg }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 22, padding: '4px 22px', background: bg ?? 'rgba(255,255,255,0.8)' }}>
      <Tex tex={tex} size={size} color={color === GREY ? GREY : C.ink} />
    </div>
  </Fade>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XBadge: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const CheckBadge: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- the oval ----------
const SQ3 = Math.sqrt(3);
const curve = (ox: number, oy: number, u: number) => {
  const pts: string[] = [];
  for (let k = 0; k <= 180; k++) {
    const t = (k / 180) * 2 * Math.PI;
    const a = (7 / SQ3) * Math.cos(t);
    const b = 7 * Math.sin(t);
    pts.push(`${ox + (a - b) * u},${oy - (a + b) * u}`);
  }
  return 'M' + pts.join(' L') + ' Z';
};

// the 18 integer points, two on each of nine heights
const PTS: [number, number][] = [
  [7, 0], [-7, 0], [0, 7], [0, -7], [7, -7], [-7, 7],
  [8, -3], [8, -5], [-3, 8], [-5, 8], [3, -8], [5, -8], [-8, 3], [-8, 5],
  [5, 3], [3, 5], [-5, -3], [-3, -5],
];
const HEIGHTS = [0, 3, -3, 5, -5, 7, -7, 8, -8];

type Dot = { x: number; y: number; start: number; color?: string; label?: string; lx?: number; ly?: number; anchor?: 'start' | 'end' | 'middle' };
type HLine = { y: number; start: number; color: string; out?: number; glow?: boolean };

const Oval: React.FC<{ ox: number; oy: number; u: number; dots?: Dot[]; lines?: HLine[]; dimStart?: number; ticks?: boolean; ring?: { x: number; y: number; start: number }; r?: number }> = ({ ox, oy, u, dots = [], lines = [], dimStart, ticks = true, ring, r }) => {
  const f = useCurrentFrame();
  const dr = r ?? Math.max(6, u * 0.2);
  const sx = (x: number) => ox + x * u;
  const sy = (y: number) => oy - y * u;
  const grid: React.ReactNode[] = [];
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) grid.push(<circle key={`${i},${j}`} cx={sx(i)} cy={sy(j)} r={Math.max(1.6, u * 0.05)} fill="#c3c8d6" />);
  const dim = dimStart === undefined ? 0 : 0.6 * ease(f, dimStart, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {grid}
      <line x1={sx(-9.6)} y1={oy} x2={sx(9.6)} y2={oy} stroke="#9aa0b0" strokeWidth={3} />
      <line x1={ox} y1={sy(-9.6)} x2={ox} y2={sy(9.6)} stroke="#9aa0b0" strokeWidth={3} />
      <text x={sx(9.6) - 6} y={oy - 14} fontSize={Math.max(30, u)} fontWeight={900} fill={VIO} textAnchor="end">x</text>
      <text x={ox + 14} y={sy(9.6) + 22} fontSize={Math.max(30, u)} fontWeight={900} fill={GREEN}>y</text>
      {ticks && [5, -5].map((v) => (
        <g key={v}>
          <text x={sx(v)} y={oy + 40} fontSize={34} fontWeight={800} fill={C.muted} textAnchor="middle">{v}</text>
          <text x={ox - 14} y={sy(v) + 12} fontSize={34} fontWeight={800} fill={C.muted} textAnchor="end">{v}</text>
        </g>
      ))}
      <path d={curve(ox, oy, u)} fill="rgba(123,97,255,0.07)" stroke={VIO} strokeWidth={Math.max(4, u / 7)} strokeLinejoin="round" />
      {dim > 0 && <rect x={sx(-9.8)} y={oy + 2} width={u * 19.6} height={u * 9.8} fill="#f6f7fb" opacity={dim} />}
      {lines.map((l, i) => {
        const o = ease(f, l.start, 10) * (l.out === undefined ? 1 : 1 - ease(f, l.out, 10));
        if (o <= 0) return null;
        return (
          <g key={i} opacity={o}>
            {l.glow && <line x1={sx(-9.5)} y1={sy(l.y)} x2={sx(9.5)} y2={sy(l.y)} stroke={l.color} strokeWidth={Math.max(14, u * 0.45)} opacity={0.28} strokeLinecap="round" />}
            <line x1={sx(-9.5)} y1={sy(l.y)} x2={sx(9.5)} y2={sy(l.y)} stroke={l.color} strokeWidth={Math.max(4, u / 8)} strokeLinecap="round" />
          </g>
        );
      })}
      {dots.map((d, i) => {
        const s = pop(f, d.start, 30);
        if (s <= 0) return null;
        return (
          <g key={i} transform={`translate(${sx(d.x)} ${sy(d.y)}) scale(${s})`}>
            <circle r={dr} fill={d.color ?? VIO} stroke="#fff" strokeWidth={Math.max(2, dr / 4)} />
            {d.label && <text x={d.lx ?? 14} y={d.ly ?? -16} fontSize={48} fontWeight={900} fill={C.ink} textAnchor={d.anchor ?? 'start'} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">{d.label}</text>}
          </g>
        );
      })}
      {ring && ease(f, ring.start, 10) > 0 && <circle cx={sx(ring.x)} cy={sy(ring.y)} r={dr * 2.3} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, ring.start, 10)} />}
    </svg>
  );
};

const ptsDots = (start: (i: number) => number, color?: (i: number) => string): Dot[] => PTS.map(([x, y], i) => ({ x, y, start: start(i), color: color?.(i) }));

// ---------- question card, choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; eqSize: number; br?: boolean; m1?: number; marks?: number[] }> = ({ x, y, w, size, eqSize, br, m1 = 99999, marks = [99999, 99999, 99999, 99999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, -20) }}>
      <div>
        How many <Mark on={m1}>ordered pairs of integers</Mark>{br ? <br /> : ' '}<Tex tex={`(${X}, ${Y})`} size={size + 6} /> satisfy
      </div>
      <div style={{ textAlign: 'center', margin: '10px 0 6px', whiteSpace: 'nowrap' }}>
        <Mark on={marks[0]}><Tex tex={`${X}^2`} size={eqSize} /></Mark>{' '}
        <Mark on={marks[1]}><Tex tex={`+ ${X}${Y}`} size={eqSize} /></Mark>{' '}
        <Mark on={marks[2]}><Tex tex={`+ ${Y}^2`} size={eqSize} /></Mark>{' '}
        <Mark on={marks[3]}><Tex tex="= 49" size={eqSize} /></Mark>
      </div>
    </div>
  );
};

const CHOICES = ['6', '12', '14', '18', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; good?: number; badAt?: Record<number, number>; goodAt?: number }> = ({ x, y, start, size = 52, good, badAt = {}, goodAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((v, i) => {
        const g = good === i ? ease(f, goodAt, 8) : 0;
        const b = badAt[i] !== undefined && f >= badAt[i];
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0 ? OK : C.card, color: g > 0 ? '#fff' : C.ink, border: `4px solid ${b ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const tile = (left: number, bg: string, tex: string, start: number) => (
    <Fade start={start} style={{ left, top: 220 }}>
      <div style={{ background: bg, borderRadius: 30, padding: '30px 44px', boxShadow: '0 12px 30px rgba(30,40,80,0.15)' }}>
        <Tex tex={tex} size={78} color="#fff" />
      </div>
    </Fade>
  );
  return (
    <>
      <Oval ox={480} oy={575} u={29} ticks={false} />
      <Eq x={150} y={120} tex={EQ49} size={86} start={-20} />
      <Fade start={L(0, 0.3)} style={{ left: 980, top: 700, width: 880, fontSize: 48, fontWeight: 700, color: C.ink, whiteSpace: 'normal' }}><div style={{ width: 880 }}>How many ordered pairs of integers <Tex tex={`(${X}, ${Y})`} size={54} />?</div></Fade>
      {tile(980, RED, T`8^2 = 64`, L(1, 0.15))}
      {tile(1470, VIO, '49', L(1, 0.3))}
      <Eq x={1090} y={410} tex={T`64 > 49`} size={84} start={L(1, 0.5)} color={RED} />
      <Fade start={L(1, 0.72)} style={{ left: 1090, top: 560, display: 'flex', alignItems: 'center', gap: 30 }}>
        <Tex tex={`${X} = 8`} size={96} />
        <span style={{ background: AMB, color: '#fff', borderRadius: 999, width: 100, height: 100, lineHeight: '100px', textAlign: 'center', fontSize: 76, fontWeight: 900 }}>?</span>
      </Fade>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Oval ox={1500} oy={430} u={23} ticks={false} />
      <QCard x={100} y={140} w={1120} size={52} eqSize={84} br m1={L(1, 0.4)} marks={[L(2, 0.1), L(2, 0.35), L(2, 0.6), L(2, 0.85)]} />
      <ChoiceRow x={100} y={610} start={(i) => L(3, 0.15 + 0.17 * i)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const nx = (v: number) => 640 + v * 150;
  const card = (left: number, pair: string, sum: string, start: number) => (
    <Fade start={start} style={{ left, top: 560 }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '22px 38px', boxShadow: '0 8px 30px rgba(30,40,80,0.10)', textAlign: 'center' }}>
        <Tex tex={pair} size={64} />
        <div><Tex tex={sum} size={50} /></div>
      </div>
    </Fade>
  );
  return (
    <>
      <Fade start={-20} style={{ left: 160, top: 240 }}>
        <svg width={1000} height={200} style={{ overflow: 'visible' }}>
          <line x1={nx(-3.5) - 160} y1={90} x2={nx(3.5) - 160} y2={90} stroke="#9aa0b0" strokeWidth={6} />
          {[-3, -2, -1, 0, 1, 2, 3].map((v) => {
            const lit = v <= 0;
            const o = lit ? ease(useCurrentFrame(), L(0, 0.35 + (0 - v) * 0.12), 10) : 0;
            return (
              <g key={v}>
                <circle cx={nx(v) - 160} cy={90} r={lit ? 22 : 14} fill={lit ? (v === 0 ? VIO : GREEN) : '#c3c8d6'} opacity={lit ? 0.3 + 0.7 * o : 1} />
                <text x={nx(v) - 160} y={170} fontSize={52} fontWeight={900} fill={lit && o > 0.5 ? C.ink : GREY} textAnchor="middle">{v < 0 ? `−${-v}` : v}</text>
              </g>
            );
          })}
        </svg>
      </Fade>
      <Pilltag x={150} y={130} start={L(0, 0.3)} size={48} color={VIO}>zero counts</Pilltag>
      <Pilltag x={520} y={130} start={L(0, 0.6)} size={48} color={GREEN}>negatives count</Pilltag>
      {card(250, T`(7,\ 0)`, T`49 + 0 + 0 = 49`, L(1, 0.25))}
      <Fade start={L(1, 0.5)} style={{ left: 770, top: 625, fontSize: 90, fontWeight: 900, color: RED }}>≠</Fade>
      {card(900, T`(0,\ 7)`, T`0 + 0 + 49 = 49`, L(1, 0.5))}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1180} size={48} eqSize={72} />
    <ChoiceRow x={100} y={560} start={() => -20} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- sol1-square ----------
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const S = 100; // px per unit y; 2x = 2S
  const sqx = 720, sqy = 540;
  const slide = ease(f, L(3, 0.35), 24);
  const tile = (i: number) => {
    const x0 = 1180 + i * 120, y0 = 540;
    const tx = i === 0 ? x0 + (sqx + 2 * S - x0) * slide : x0;
    const ty = i === 0 ? y0 + (sqy + 2 * S - y0) * slide : y0;
    const sz = 100;
    return (
      <div key={i} style={{ position: 'absolute', left: tx, top: ty, width: sz, height: sz, background: GREEN, color: '#fff', borderRadius: 14, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
        <Tex tex="y^2" size={48} color="#fff" />
      </div>
    );
  };
  const area = (left: number, top: number, w: number, h: number, bg: string, tex: string) => (
    <div style={{ position: 'absolute', left, top, width: w, height: h, boxSizing: 'border-box', background: bg, border: '3px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={tex} size={50} color="#fff" />
    </div>
  );
  return (
    <>
      <Oval ox={340} oy={520} u={24} ticks={false} lines={[{ y: 2.5, start: L(0, 0.4), color: GREEN, glow: true }]} />
      <Pilltag x={150} y={130} start={L(0, 0.2)} size={48} color={GREEN}>fix y, find x</Pilltag>
      <Eq x={660} y={130} tex={EQ49} size={54} start={-20} color={C.muted} />
      <Fade start={L(1, 0.2)} out={L(1, 0.55)} style={{ left: 660, top: 215, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Tex tex={T`${X}^2 + ${X}${Y} \;\to\; \left(${X} + \fcolorbox{#ef4343}{white}{$\dfrac{${Y}}{2}$}\right)^2`} size={48} />
      </Fade>
      <Eq x={660} y={350} tex={T`4${X}^2 + 4${X}${Y} + 4${Y}^2 = 196`} size={60} start={L(1, 0.65)} />
      <Note x={660} y={450} start={L(1, 0.8)} out={L(2, 0.05)} size={46} color={C.muted}>
        <Tex tex={T`4 \times 49 = 196`} size={50} color={C.muted} />
      </Note>
      <Eq x={660} y={232} tex={T`(2${X} + ${Y})^2 = 4${X}^2 + 4${X}${Y} + ${Y}^2`} size={52} start={L(2, 0.15)} />
      <Fade start={L(2, 0.4)} style={{ left: 0, top: 0 }}>
        {area(sqx, sqy, 2 * S, 2 * S, VIO, T`4x^2`)}
        {area(sqx + 2 * S, sqy, S, 2 * S, '#9a86ff', T`2xy`)}
        {area(sqx, sqy + 2 * S, 2 * S, S, '#9a86ff', T`2xy`)}
        {area(sqx + 2 * S, sqy + 2 * S, S, S, GREEN, T`y^2`)}
        <div style={{ position: 'absolute', left: sqx + 60, top: sqy - 66, fontSize: 52 }}><Tex tex={`2${X}`} size={52} /></div>
        <div style={{ position: 'absolute', left: sqx + 2 * S + 32, top: sqy - 66 }}><Tex tex={Y} size={52} /></div>
        <div style={{ position: 'absolute', left: sqx - 66, top: sqy + 80 }}><Tex tex={`2${X}`} size={52} /></div>
        <div style={{ position: 'absolute', left: sqx - 50, top: sqy + 2 * S + 28 }}><Tex tex={Y} size={52} /></div>
      </Fade>
      <Fade start={L(3, 0.05)} style={{ left: 1180, top: 450 }}>
        <Tex tex={T`4${Y}^2 = ${Y}^2 + ${Y}^2 + ${Y}^2 + ${Y}^2`} size={48} color={C.muted} />
      </Fade>
      {f >= L(3, 0.05) && [0, 1, 2, 3].map(tile)}
      <Fade start={L(3, 0.7)} style={{ left: 1300, top: 660 }}>
        <Tex tex={T`3${Y}^2`} size={64} color={RED} />
      </Fade>
      <Boxed x={1180} y={760} start={L(4, 0.3)} tex={T`(2${X} + ${Y})^2 + 3${Y}^2 = 196`} size={56} />
    </>
  );
};

// ---------- sol1-scan ----------
const SCAN = [
  { y: 0, v: '196', r: 14 }, { y: 1, v: '193' }, { y: 2, v: '184' }, { y: 3, v: '169', r: 13 }, { y: 4, v: '148' },
  { y: 5, v: '121', r: 11 }, { y: 6, v: '88' }, { y: 7, v: '49', r: 7 }, { y: 8, v: '4', r: 2 }, { y: 9, v: '-47' },
];
const Scan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const T0: number[] = [L(2, 0.08), L(3, 0.04), L(3, 0.52), L(4, 0.05), L(5, 0.04), L(5, 0.52), L(6, 0.04), L(6, 0.52), L(7, 0.04), L(7, 0.62)];
  const TV: number[] = [L(2, 0.55), L(3, 0.3), L(3, 0.78), L(4, 0.5), L(5, 0.3), L(5, 0.8), L(6, 0.3), L(6, 0.8), L(7, 0.3), L(7, 0.85)];
  let cur = -1;
  T0.forEach((t, i) => { if (f >= t) cur = i; });
  const line: HLine[] = SCAN.map((s, i) => ({
    y: s.y,
    start: T0[i],
    out: i < SCAN.length - 1 ? T0[i + 1] : undefined,
    color: f >= TV[i] ? ('r' in s ? GREEN : GREY) : VIO,
    glow: f >= TV[i] && 'r' in s,
  }));
  const TY = 212, HH = 50, RH = 58;
  return (
    <>
      <Oval ox={550} oy={480} u={40} dimStart={L(1, 0.5)} lines={line} />
      <Eq x={960} y={118} tex={T`(2${X}+${Y})^2 = 196 - 3${Y}^2`} size={48} start={L(0, 0.3)} />
      <Fade start={L(0, 0.75)} style={{ left: 1520, top: 124, background: GREEN, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 38, fontWeight: 900 }}>a perfect square</Fade>
      <Fade start={L(1, 0.2)} out={L(2, 0)} style={{ left: 960, top: 215 }}>
        <Tex tex={T`(-${Y})^2 = ${Y}^2`} size={60} />
      </Fade>
      <Fade start={L(1, 0.55)} out={L(2, 0)} style={{ left: 960, top: 310, fontSize: 48, fontWeight: 800, color: C.muted }}>test y = 0 and up, then flip</Fade>
      {f >= L(2, 0) - 10 && (
        <>
          <Fade start={L(2, 0)} style={{ left: 960, top: TY - 10, width: 900, height: HH, display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 130, textAlign: 'center' }}><Tex tex={Y} size={50} /></div>
            <div style={{ width: 280, textAlign: 'center' }}><Tex tex={T`196 - 3${Y}^2`} size={50} /></div>
          </Fade>
          {SCAN.map((s, i) => {
            const hit = 'r' in s;
            const top = TY + HH + i * RH;
            const g = hit ? ease(f, TV[i], 10) : 0;
            return (
              <div key={i}>
                {g > 0 && <div style={{ position: 'absolute', left: 950, top: top + 2, width: 920, height: RH - 4, borderRadius: 14, background: `rgba(33,196,93,${0.16 * g})` }} />}
                {cur === i && f < TV[i] && <div style={{ position: 'absolute', left: 950, top: top + 2, width: 920, height: RH - 4, borderRadius: 14, background: VIO_SOFT }} />}
                <Fade start={T0[i]} style={{ left: 960, top, width: 130, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tex tex={`${s.y}`} size={48} color={GREEN} />
                </Fade>
                <Fade start={T0[i] + 4} style={{ left: 1090, top, width: 280, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tex tex={s.v.replace('-', '-')} size={48} color={hit ? C.ink : GREY} />
                </Fade>
                <Fade start={TV[i]} style={{ left: 1390, top, width: 480, height: RH, display: 'flex', alignItems: 'center', gap: 14 }}>
                  {hit && <><Tex tex={`= ${s.r}^2`} size={48} color={OK} /><CheckBadge size={40} /></>}
                  {!hit && s.y < 9 && <XBadge size={40} />}
                  {!hit && s.y === 9 && <><span style={{ fontSize: 40, fontWeight: 900, color: RED }}>below 0, stop</span></>}
                </Fade>
              </div>
            );
          })}
        </>
      )}
    </>
  );
};

// ---------- sol1-pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Oval
        ox={550} oy={480} u={40}
        lines={[{ y: 3, start: -20, color: GREEN, glow: true }]}
        dots={[
          { x: 5, y: 3, start: L(1, 0.3), label: '(5, 3)', lx: 16, ly: -16 },
          { x: -8, y: 3, start: L(1, 0.65), label: '(−8, 3)', lx: -4, ly: -60, anchor: 'middle' },
        ]}
      />
      <Pilltag x={960} y={125} start={-20} size={48} color={GREEN}>y = 3</Pilltag>
      <Eq x={960} y={225} tex={T`2${X} + 3 = 13`} size={58} start={L(0, 0.3)} />
      <Eq x={960} y={325} tex={T`2${X} + 3 = -13`} size={58} start={L(0, 0.65)} />
      <Eq x={1400} y={230} tex={T`2${X} = 10,\ ${X} = 5`} size={48} start={L(1, 0.2)} />
      <Eq x={1400} y={330} tex={T`2${X} = -16,\ ${X} = -8`} size={48} start={L(1, 0.55)} />
      <Eq x={960} y={440} tex={T`13 - 3 = 10`} size={54} start={L(2, 0.1)} />
      <Eq x={960} y={525} tex={T`-13 - 3 = -16`} size={54} start={L(2, 0.2)} />
      <Pilltag x={1420} y={455} start={L(2, 0.15)} size={46} color={AMB}>even</Pilltag>
      <Pilltag x={1420} y={540} start={L(2, 0.25)} size={46} color={AMB}>even</Pilltag>
      <Pilltag x={960} y={630} start={L(2, 0.4)} size={48} color={AMB}>both even</Pilltag>
      <Chip x={1260} y={625} start={L(2, 0.45)} tex={T`0 \,\&\, 14`} color={GREEN} size={48} />
      <Chip x={1530} y={625} start={L(2, 0.55)} tex={T`8 \,\&\, 2`} color={GREEN} size={48} />
      <Pilltag x={960} y={730} start={L(2, 0.65)} size={48} color={VIO}>both odd</Pilltag>
      <Chip x={1230} y={725} start={L(2, 0.7)} tex={T`3 \,\&\, 13`} color={VIO} size={48} />
      <Chip x={1460} y={725} start={L(2, 0.78)} tex={T`5 \,\&\, 11`} color={VIO} size={48} />
      <Chip x={1690} y={725} start={L(2, 0.86)} tex={T`7 \,\&\, 7`} color={VIO} size={48} />
    </>
  );
};

// ---------- sol1-count ----------
const byHeight = (y: number) => PTS.filter((p) => p[1] === y);
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const lineStart = (k: number) => L(0, 0.12 + 0.09 * k);
  const n = HEIGHTS.filter((_, k) => f >= lineStart(k)).length;
  const dots: Dot[] = [];
  HEIGHTS.forEach((y, k) => byHeight(y).forEach(([px, py], j) => dots.push({ x: px, y: py, start: L(1, 0.04 + 0.085 * k + 0.03 * j) })));
  const v = 2.2; // px per unit for the balance
  const h73 = ease(f, L(3, 0.3), 24);
  const colH = (73 - 24 * h73) * v;
  return (
    <>
      <Oval
        ox={550} oy={480} u={40}
        lines={HEIGHTS.map((y, k) => ({ y, start: lineStart(k), color: GREEN }))}
        dots={dots}
        ring={{ x: 8, y: -3, start: L(2, 0.35) }}
      />
      <Eq x={960} y={125} tex={T`0,\ \pm 3,\ \pm 5,\ \pm 7,\ \pm 8`} size={62} start={L(0, 0.08)} />
      <Fade start={L(0, 0.1)} style={{ left: 960, top: 215, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 999, minWidth: 96, textAlign: 'center', padding: '2px 22px', fontSize: 62, fontWeight: 900 }}>{n}</div>
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>heights</span>
      </Fade>
      <Eq x={960} y={330} tex={T`9 \times 2 = 18`} size={78} start={L(1, 0.5)} />
      <Answer x={1700} y={270} value="18" start={L(1, 0.93)} chime={CHIME} />
      <ChoiceRow x={960} y={470} start={() => -20} size={48} good={3} goodAt={L(1, 0.93)} />
      <Eq x={960} y={580} tex={T`${X} = 8,\ ${Y} = -3,\ ${X}${Y} = -24`} size={54} start={L(2, 0.3)} />
      <Eq x={960} y={690} tex={T`64 - 24 + 9 = 49`} size={64} start={L(3, 0.25)} />
      <Fade start={L(3, 0.2)} style={{ left: 1560, top: 600 }}>
        <svg width={300} height={280} style={{ overflow: 'visible' }}>
          <rect x={20} y={230 - colH} width={120} height={colH} rx={10} fill={VIO} />
          <line x1={0} y1={230} x2={300} y2={230} stroke="#9aa0b0" strokeWidth={4} />
          <g opacity={h73}>
            <rect x={170} y={232} width={110} height={24 * v} rx={10} fill={RED} />
            <text x={225} y={232 + 24 * v - 12} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle">−24</text>
          </g>
          <text x={80} y={230 - colH - 14} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle">{Math.round(73 - 24 * h73)}</text>
        </svg>
      </Fade>
    </>
  );
};

// ---------- sol2-third ----------
const Third: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const slot = (left: number, c: string, tex: string, start: number) => (
    <Fade key={left} start={start} style={{ left, top: 130 }}>
      <div style={{ width: 150, height: 130, borderRadius: 24, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.15)' }}>
        <Tex tex={tex} size={80} color="#fff" />
      </div>
    </Fade>
  );
  return (
    <>
      {slot(150, VIO, 'x', L(0, 0.15))}
      {slot(340, GREEN, 'y', L(0, 0.3))}
      {slot(530, AMB, 'z', L(0, 0.45))}
      <Eq x={150} y={300} tex={`${X} + ${Y} + ${Z} = 0`} size={74} start={L(0, 0.7)} />
      <Eq x={150} y={430} tex={`${Z} = -(${X} + ${Y})`} size={64} start={L(1, 0.15)} />
      <Eq x={150} y={540} tex={`${Z}^2 = ${X}^2 + 2${X}${Y} + ${Y}^2`} size={56} start={L(1, 0.5)} />
      <Eq x={1000} y={130} tex={`${X}^2`} size={56} start={L(2, 0.12)} />
      <Eq x={1000} y={215} tex={`+\\ ${Y}^2`} size={56} start={L(2, 0.22)} />
      <Eq x={1000} y={300} tex={`+\\ ${Z}^2`} size={56} start={L(2, 0.32)} color={C.ink} />
      <Fade start={L(2, 0.4)} style={{ left: 1000, top: 385, width: 600, height: 4, background: C.ink }}>{null}</Fade>
      <Eq x={1000} y={405} tex={`= 2${X}^2 + 2${X}${Y} + 2${Y}^2`} size={56} start={L(2, 0.5)} />
      <Eq x={1000} y={500} tex={`= 2(${X}^2 + ${X}${Y} + ${Y}^2)`} size={56} start={L(2, 0.75)} />
      <Boxed x={1000} y={610} start={L(3, 0.3)} tex={T`= 2 \times 49 = 98`} size={66} />
    </>
  );
};

// ---------- sol2-trios ----------
const Trios: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const bar = (left: number, top: number, w: number, c: string, start: number) => (
    <Fade key={`${left}${top}`} start={start} style={{ left, top, width: w, height: 56, background: c, borderRadius: 14 }}>{null}</Fade>
  );
  const S = 33;
  const sq = 6 * S;
  const sx = 960, sy = 300;
  const row = (y: number, a: string, b: string, ok: boolean, s1: number, s2: number) => (
    <>
      <Eq x={800} y={y} tex={a} size={48} start={s1} />
      <Fade start={s2} style={{ left: 1440, top: y, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Tex tex={b} size={48} color={ok ? C.ink : RED} />
        {ok ? <CheckBadge size={44} /> : <XBadge size={44} />}
      </Fade>
    </>
  );
  return (
    <>
      <Pilltag x={150} y={130} start={-20} size={46} color={VIO}>add to 0 · squares add to 98</Pilltag>
      {bar(150, 270, 520, VIO, L(0, 0.2))}
      {bar(150, 360, 220, GREEN, L(0, 0.45))}
      {bar(370, 360, 300, AMB, L(0, 0.6))}
      <Eq x={150} y={450} tex={T`\text{biggest} = \text{small} + \text{small}`} size={54} start={L(0, 0.8)} />
      <Fade start={L(1, 0.1)} style={{ left: 960, top: 125, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Tex tex={T`10^2 = 100 > 98`} size={54} color={C.ink} />
        <XBadge size={44} />
      </Fade>
      <Fade start={L(2, 0.1)} style={{ left: 0, top: 0 }}>
        <div style={{ position: 'absolute', left: sx, top: sy, width: sq, height: sq, border: `5px solid ${C.ink}`, boxSizing: 'border-box', borderRadius: 8 }} />
        <div style={{ position: 'absolute', left: sx, top: sy, width: 4 * S, height: 4 * S, background: VIO, opacity: 0.85, borderRadius: 8, boxSizing: 'border-box', border: '4px solid #fff' }} />
        <div style={{ position: 'absolute', left: sx + 4 * S, top: sy + 4 * S, width: 2 * S, height: 2 * S, background: GREEN, opacity: 0.9, borderRadius: 8, boxSizing: 'border-box', border: '4px solid #fff' }} />
        <div style={{ position: 'absolute', left: sx + 20, top: sy + 40, fontSize: 50, fontWeight: 900, color: '#fff' }}><Tex tex="p^2" size={50} color="#fff" /></div>
        <div style={{ position: 'absolute', left: sx + 1.5 * S, top: sy - 72 }}><Tex tex="p" size={50} color={VIO} /></div>
        <div style={{ position: 'absolute', left: sx + 5 * S - 14, top: sy + sq + 4 }}><Tex tex="q" size={50} color={GREEN} /></div>
      </Fade>
      <Eq x={1200} y={290} tex={T`p + q = 6`} size={50} start={L(2, 0.3)} />
      <Eq x={1200} y={370} tex={T`p^2 + q^2 \le 36`} size={50} start={L(2, 0.5)} />
      <Fade start={L(2, 0.7)} style={{ left: 1200, top: 450, display: 'flex', alignItems: 'center', gap: 14 }}>
        <Tex tex={T`36 + 36 = 72 < 98`} size={50} color={C.ink} />
        <XBadge size={44} />
      </Fade>
      {row(580, T`98 - 7^2 = 49 = 0^2 + 7^2`, T`0 + 7 = 7`, true, L(3, 0.1), L(3, 0.55))}
      {row(665, T`98 - 8^2 = 34 = 5^2 + 3^2`, T`5 + 3 = 8`, true, L(4, 0.1), L(4, 0.55))}
      {row(750, T`98 - 9^2 = 17 = 4^2 + 1^2`, T`4 + 1 = 5 \ne 9`, false, L(5, 0.1), L(5, 0.6))}
    </>
  );
};

// ---------- sol2-count ----------
const TRIOS: { pts: [number, number][]; color: string }[] = [
  { pts: [[8, -5], [8, -3], [-5, 8], [-3, 8], [-5, -3], [-3, -5]], color: VIO },
  { pts: [[-8, 5], [-8, 3], [5, -8], [3, -8], [5, 3], [3, 5]], color: GREEN },
  { pts: [[7, -7], [7, 0], [-7, 7], [-7, 0], [0, 7], [0, -7]], color: AMB },
];
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const ax = 520, U = 50;
  const arrow = (x1: number, x2: number, y: number, c: string, start: number, label: string) => {
    const p = ease(f, start, 14);
    const xe = x1 + (x2 - x1) * p;
    const dir = x2 > x1 ? 1 : -1;
    return (
      <g opacity={p > 0 ? 1 : 0}>
        <line x1={x1} y1={y} x2={xe} y2={y} stroke={c} strokeWidth={14} strokeLinecap="round" />
        <path d={`M${xe} ${y} l${-18 * dir} -18 M${xe} ${y} l${-18 * dir} 18`} stroke={c} strokeWidth={10} strokeLinecap="round" fill="none" />
        <text x={(x1 + xe) / 2} y={y - 26} fontSize={52} fontWeight={900} fill={c} textAnchor="middle" opacity={p}>{label}</text>
      </g>
    );
  };
  const dots: Dot[] = [];
  TRIOS.forEach((t, k) => t.pts.forEach(([x, y], j) => dots.push({ x, y, start: L(4, 0.12 + 0.28 * k + 0.035 * j), color: t.color })));
  const card = (y: number, t: string, lit: boolean, start: number) => (
    <Fade start={start} style={{ left: 960, top: y }}>
      <div style={{ border: `6px solid ${lit ? OK : C.line}`, background: lit ? 'rgba(33,196,93,0.14)' : C.card, borderRadius: 26, padding: '10px 36px', fontSize: 54, fontWeight: 900, color: lit ? C.ink : C.muted }}>{t}</div>
    </Fade>
  );
  const bx = (i: number, c: string, tex: string, n: string) => (
    <div key={i} style={{ textAlign: 'center' }}>
      <div style={{ width: 120, height: 110, borderRadius: 22, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={tex} size={66} color="#fff" /></div>
      <div style={{ fontSize: 56, fontWeight: 900, marginTop: 6, color: c }}>{n}</div>
    </div>
  );
  return (
    <>
      <Fade start={L(0, 0.05)} out={L(1, 0.05)} style={{ left: 0, top: 0 }}>
        <svg width={1000} height={420} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <line x1={ax - 280} y1={400} x2={ax + 420} y2={400} stroke="#9aa0b0" strokeWidth={4} />
          <circle cx={ax} cy={400} r={10} fill={C.ink} />
          <text x={ax} y={455} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle">0</text>
          {arrow(ax, ax + 8 * U, 250, VIO, L(0, 0.25), '8')}
          {arrow(ax + 8 * U, ax + 3 * U, 345, GREEN, L(0, 0.5), '−5')}
          {arrow(ax + 3 * U, ax, 345, AMB, L(0, 0.72), '−3')}
        </svg>
      </Fade>
      <Fade start={L(1, 0.15)} style={{ left: 150, top: 200, display: 'flex', alignItems: 'center', gap: 28 }}>
        <Tex tex={T`8,\ -5,\ -3`} size={60} />
        <Tex tex={T`\xrightarrow{\text{flip}}`} size={60} color={C.muted} />
        <Tex tex={T`-8,\ 5,\ 3`} size={60} />
      </Fade>
      <Fade start={L(2, 0.15)} style={{ left: 150, top: 330, display: 'flex', alignItems: 'center', gap: 28 }}>
        <Tex tex={T`7,\ -7,\ 0`} size={60} />
        <Tex tex={T`\xrightarrow{\text{flip}}`} size={60} color={C.muted} />
        <Tex tex={T`-7,\ 7,\ 0`} size={60} />
      </Fade>
      <Pilltag x={150} y={430} start={L(2, 0.55)} size={44} color={AMB}>same trio</Pilltag>
      <Fade start={L(3, 0.1)} style={{ left: 960, top: 125, display: 'flex', gap: 28 }}>
        {bx(0, VIO, 'x', '3')}{bx(1, GREEN, 'y', '2')}{bx(2, AMB, 'z', '1')}
      </Fade>
      <Eq x={1440} y={160} tex={T`3 \times 2 \times 1 = 6`} size={56} start={L(3, 0.55)} />
      <Eq x={960} y={370} tex={T`3 \text{ trios} \times 6 = 18`} size={62} start={L(4, 0.1)} />
      <Oval ox={1590} oy={690} u={17} ticks={false} dots={dots} r={7} />
      {card(500, 'Scan y', false, L(5, 0.1))}
      {card(630, 'Third number', true, L(5, 0.3))}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; children: React.ReactNode }> = ({ y, start, letter, children }) => (
  <Fade start={start} style={{ left: 150, top: y, width: 1620 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: RED_SOFT, border: `5px solid ${RED}`, borderRadius: 28, padding: '12px 30px', height: 112, boxSizing: 'border-box' }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 999, width: 70, height: 70, lineHeight: '70px', textAlign: 'center', fontSize: 48, fontWeight: 900, flex: 'none' }}>{letter}</span>
      {children}
    </div>
  </Fade>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <ChoiceRow x={150} y={125} start={() => -20} size={48} badAt={{ 0: L(0, 0.2), 1: L(1, 0.2), 2: L(2, 0.15), 4: L(3, 0.15) }} />
      <TrapCard y={250} start={L(0, 0.2)} letter="A">
        <Tex tex={T`7,\ -7,\ 0 \to 6 \text{ pairs}`} size={52} />
        <span style={{ border: `5px dashed ${GREY}`, borderRadius: 18, padding: '0 16px' }}><Tex tex={T`8,\ -5,\ -3`} size={48} color={GREY} /></span>
        <span style={{ border: `5px dashed ${GREY}`, borderRadius: 18, padding: '0 16px' }}><Tex tex={T`-8,\ 5,\ 3`} size={48} color={GREY} /></span>
        <span style={{ fontSize: 42, fontWeight: 800, color: GREY }}>not found</span>
      </TrapCard>
      <TrapCard y={380} start={L(1, 0.2)} letter="B">
        <Tex tex={T`6 + 6 = 12`} size={52} />
        <Tex tex={T`-8,\ 5,\ 3`} size={50} color={RED} />
        <span style={{ fontSize: 42, fontWeight: 800, color: RED }}>missing</span>
      </TrapCard>
      <TrapCard y={510} start={L(2, 0.15)} letter="C">
        <Tex tex={T`${Y} = 0,\ \pm3,\ \pm5,\ \pm7 \to 7 \times 2 = 14`} size={50} />
        <span style={{ border: `5px solid ${AMB}`, borderRadius: 18, padding: '2px 16px', fontSize: 44, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>y = ±8: +4 missed</span>
      </TrapCard>
      <TrapCard y={640} start={L(3, 0.15)} letter="E">
        <Tex tex={T`4 \times 6 = 24`} size={52} />
        <Tex tex={T`7,\ -7,\ 0`} size={48} />
        <span style={{ fontSize: 60, fontWeight: 900 }}>=</span>
        <Tex tex={T`-7,\ 7,\ 0`} size={48} />
        <span style={{ fontSize: 40, fontWeight: 800, color: RED }}>the same trio</span>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
    <Fade start={L(0, 0.2)} style={{ left: 0, top: 300, width: 1920, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 34, padding: '24px 70px', boxShadow: '0 10px 32px rgba(30,40,80,0.10)' }}>
        <Tex tex={T`${X}^2 + ${X}${Y} + ${Y}^2 = \textcolor{#f59f0a}{27}`} size={104} />
      </div>
    </Fade>
    <Fade start={L(0, 0.4)} style={{ left: 0, top: 560, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 48, fontWeight: 700 }}>
      How many ordered pairs of integers&nbsp;<Tex tex={`(${X}, ${Y})`} size={54} />?
    </Fade>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fade start={-20} style={{ left: 100, top: 250 }}>
      <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 44px' }}>
        <Tex tex={T`${X}^2 + ${X}${Y} + ${Y}^2 = 27`} size={84} />
      </div>
    </Fade>
    <Fade start={-20} style={{ left: 100, top: 470, fontSize: 48, fontWeight: 700 }}>
      How many ordered pairs of integers <Tex tex={`(${X}, ${Y})`} size={54} />?
    </Fade>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VROWS = [
  { y: 0, v: '108' }, { y: 1, v: '105' }, { y: 2, v: '96' }, { y: 3, v: '81', r: 9 }, { y: 4, v: '60' }, { y: 5, v: '33' }, { y: 6, v: '0', r: 0 },
];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const TY = 130, HH = 56, RH = 66;
  const hit = (s: { r?: number }) => s.r !== undefined;
  return (
    <>
      <Eq x={150} y={130} tex={T`4 \times 27 = 108`} size={56} start={L(0, 0.2)} out={L(2, 0)} />
      <Eq x={150} y={220} tex={T`(2${X}+${Y})^2 = 108 - 3${Y}^2`} size={56} start={L(0, 0.55)} out={L(5, 0)} />
      <Fade start={L(1, 0.02)} out={L(5, 0)} style={{ left: 1000, top: TY, width: 880, height: HH, display: 'flex', alignItems: 'center' }}>
        <div style={{ width: 160, textAlign: 'center' }}><Tex tex={Y} size={48} /></div>
        <div style={{ width: 300, textAlign: 'center' }}><Tex tex={T`108 - 3${Y}^2`} size={48} /></div>
      </Fade>
      {VROWS.map((s, i) => {
        const st = L(1, 0.06 + 0.12 * i);
        const out = L(5, 0);
        return (
          <Fade key={i} start={st} out={out} style={{ left: 1000, top: TY + HH + i * RH, width: 880, height: RH, display: 'flex', alignItems: 'center', background: hit(s) ? 'rgba(33,196,93,0.16)' : 'transparent', borderRadius: 14 }}>
            <div style={{ width: 160, textAlign: 'center' }}><Tex tex={`${s.y}`} size={48} color={GREEN} /></div>
            <div style={{ width: 300, textAlign: 'center' }}><Tex tex={s.v} size={48} color={hit(s) ? C.ink : GREY} /></div>
            {hit(s) ? <><Tex tex={`= ${s.r}^2`} size={48} color={OK} /><span style={{ width: 14 }} /><CheckBadge size={40} /></> : <XBadge size={36} />}
          </Fade>
        );
      })}
      <Eq x={150} y={330} tex={T`2${X} + 3 = 9 \to ${X} = 3`} size={52} start={L(2, 0.15)} out={L(4, 0)} />
      <Eq x={150} y={410} tex={T`2${X} + 3 = -9 \to ${X} = -6`} size={52} start={L(2, 0.5)} out={L(4, 0)} />
      <Chip x={150} y={500} start={L(2, 0.7)} out={L(4, 0)} tex={T`(3,\ 3)`} color={GREEN} size={50} />
      <Chip x={420} y={500} start={L(2, 0.85)} out={L(4, 0)} tex={T`(-6,\ 3)`} color={GREEN} size={50} />
      <Eq x={150} y={610} tex={T`2${X} + 6 = 0 \to ${X} = -3`} size={52} start={L(3, 0.2)} out={L(4, 0)} />
      <Chip x={150} y={700} start={L(3, 0.45)} out={L(4, 0)} tex={T`(-3,\ 6)`} color={GREEN} size={50} />
      <Pilltag x={420} y={705} start={L(3, 0.65)} out={L(4, 0)} size={44} color={AMB}>only one x</Pilltag>
      {[[3, 3], [-6, 3], [-3, 6]].map(([a, b], i) => (
        <Chip key={i} x={150 + i * 275} y={330} start={L(4, 0.02)} out={L(5, 0)} tex={`(${a},\\ ${b})`} color={GREEN} size={48} />
      ))}
      <Pilltag x={150} y={430} start={L(4, 0.15)} out={L(5, 0)} size={44} color={VIO}>flip the signs</Pilltag>
      {[[-3, -3], [6, -3], [3, -6]].map(([a, b], i) => (
        <Chip key={i} x={150 + i * 295} y={510} start={L(4, 0.3 + 0.1 * i)} out={L(5, 0)} tex={`(${a},\\ ${b})`} color={VIO} size={48} />
      ))}
      <Eq x={150} y={640} tex={T`3 \times 2 = 6`} size={64} start={L(4, 0.55)} out={L(5, 0)} />
      <Answer x={1520} y={560} value="6" start={L(4, 0.93)} chime={CHIME} />
      <Eq x={150} y={125} tex={T`6,\ -3,\ -3`} size={58} start={L(5, 0.05)} />
      <Eq x={560} y={125} tex={T`36 + 9 + 9 = 54 = 2 \times 27`} size={54} start={L(5, 0.12)} />
      {[[6, -3, -3], [-3, 6, -3], [-3, -3, 6]].map((t, i) => (
        <Chip key={i} x={150 + i * 410} y={250} start={L(5, 0.3 + 0.08 * i)} tex={t.join(',\\ ')} color={GREEN} size={52} />
      ))}
      <Note x={150} y={345} start={L(5, 0.4)} size={44}>the two −3s match: only 3 orders</Note>
      <Pilltag x={150} y={440} start={L(5, 0.55)} size={44} color={VIO}>flip</Pilltag>
      {[[-6, 3, 3], [3, -6, 3], [3, 3, -6]].map((t, i) => (
        <Chip key={i} x={150 + i * 410} y={520} start={L(5, 0.6 + 0.08 * i)} tex={t.join(',\\ ')} color={VIO} size={52} />
      ))}
      <Eq x={150} y={640} tex={T`3 + 3 = 6`} size={58} start={L(5, 0.8)} color={C.ink} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Oval ox={500} oy={480} u={40} dots={ptsDots(() => -20)} />
      <Eq x={960} y={250} tex={T`196 - 3${Y}^2 = \square^2`} size={76} start={L(0, 0.3)} />
      <Pilltag x={960} y={440} start={L(1, 0.15)} size={54} color={GREEN}>0</Pilltag>
      <Pilltag x={1130} y={440} start={L(1, 0.4)} size={54} color={RED}>−</Pilltag>
      <Pilltag x={1300} y={440} start={L(1, 0.65)} size={54} color={VIO}>flip</Pilltag>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-square': Square,
  'sol1-scan': Scan,
  'sol1-pairs': Pairs,
  'sol1-count': Count,
  'sol2-third': Third,
  'sol2-trios': Trios,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the tilted oval on its grid (no dots), "49" inside, a red 8² tile leaning on its edge.
export const Thumb: React.FC = () => {
  const u = 31, ox = 330, oy = 330;
  const grid: React.ReactNode[] = [];
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) grid.push(<circle key={`${i},${j}`} cx={ox + i * u} cy={oy - j * u} r={2.2} fill="#c3c8d6" />);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">64 Is</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}><span style={{ color: RED }}>Too Big</span>?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          {grid}
          <line x1={ox - 9.6 * u} y1={oy} x2={ox + 9.6 * u} y2={oy} stroke="#9aa0b0" strokeWidth={3} />
          <line x1={ox} y1={oy - 9.6 * u} x2={ox} y2={oy + 9.6 * u} stroke="#9aa0b0" strokeWidth={3} />
          <path d={curve(ox, oy, u)} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: ox - 60, top: oy - 50, fontSize: 100, fontWeight: 900, color: C.ink }}>49</div>
        <div style={{ position: 'absolute', left: 470, top: 360, transform: 'rotate(-14deg)', background: RED, color: '#fff', borderRadius: 26, padding: '6px 26px', boxShadow: '0 12px 28px rgba(30,40,80,0.25)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Tex tex="8^2" size={92} color="#fff" />
          <span style={{ fontSize: 80, fontWeight: 900 }}>?</span>
        </div>
      </div>
    </ThumbFrame>
  );
};
