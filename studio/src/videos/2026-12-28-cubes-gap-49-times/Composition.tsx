import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-cubes-gap-49-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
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
const EQCUBE = T`${X}^3 - ${Y}^3 = 49(${X} - ${Y})`;
const NEQ = T`${X} \ne ${Y}`;
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i. A phrase that is not there throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};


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


type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Inline item inside a flex row: keeps its place, fades in at frame t. */
const Ap: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, opacity: ease(f, t, 8), transform: `translateY(${(1 - ease(f, t, 10)) * 10}px)` }}>{children}</span>;
};

// ---------- a block cube with edge 8 ----------
const Cube: React.FC<{ e: number; label?: number }> = ({ e, label = 56 }) => {
  const a = e * 0.866, b = e * 0.5, px = a + 70, py = 2 * b + 20;
  const face = (ox: number, oy: number, ux: number, uy: number, vx: number, vy: number, fill: string, key: string) => {
    const g: React.ReactNode[] = [];
    for (let k = 1; k < 8; k++) {
      g.push(<line key={`u${k}`} x1={ox + (ux * k) / 8} y1={oy + (uy * k) / 8} x2={ox + (ux * k) / 8 + vx} y2={oy + (uy * k) / 8 + vy} stroke="#fff" strokeWidth={2} opacity={0.55} />);
      g.push(<line key={`v${k}`} x1={ox + (vx * k) / 8} y1={oy + (vy * k) / 8} x2={ox + (vx * k) / 8 + ux} y2={oy + (vy * k) / 8 + uy} stroke="#fff" strokeWidth={2} opacity={0.55} />);
    }
    return (
      <g key={key}>
        <polygon points={`${ox},${oy} ${ox + ux},${oy + uy} ${ox + ux + vx},${oy + uy + vy} ${ox + vx},${oy + vy}`} fill={fill} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
        {g}
      </g>
    );
  };
  const lab = (x: number, y: number) => (
    <text x={x} y={y} fontSize={label} fontWeight={900} fill={C.ink} textAnchor="middle" stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke">8</text>
  );
  return (
    <svg width={2 * a + 140} height={2 * b + e + 110} style={{ overflow: 'visible' }}>
      {face(px, py, -a, -b, 0, e, '#6a53e6', 'l')}
      {face(px, py, a, -b, 0, e, '#8f7bff', 'r')}
      {face(px, py, a, -b, -a, -b, '#b3a5ff', 't')}
      {lab(px - a / 2 - 36, py + e + b / 2 - 4 - b + 30)}
      {lab(px + a / 2 + 36, py + e + b / 2 - 4 - b + 30)}
      {lab(px - a - 40, py - b + e / 2 + 20)}
    </svg>
  );
};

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

const Oval: React.FC<{ ox: number; oy: number; u: number; dots?: Dot[]; lines?: HLine[]; dimStart?: number; ticks?: boolean; ring?: { x: number; y: number; start: number }; r?: number; drawAt?: number }> = ({ ox, oy, u, dots = [], lines = [], dimStart, ticks = true, ring, r, drawAt }) => {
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
          <text x={sx(v)} y={oy + 40} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">{v}</text>
          <text x={ox - 14} y={sy(v) - 10} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="end">{v}</text>
        </g>
      ))}
      <path d={curve(ox, oy, u)} pathLength={1} strokeDasharray={drawAt === undefined ? undefined : 1} strokeDashoffset={drawAt === undefined ? 0 : 1 - ease(f, drawAt, 45)} fill={`rgba(123,97,255,${drawAt === undefined ? 0.07 : 0.07 * ease(f, drawAt + 35, 15)})`} stroke={VIO} strokeWidth={Math.max(4, u / 7)} strokeLinejoin="round" />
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
const QCard: React.FC<{ x: number; y: number; w: number; size: number; eqSize: number; br?: boolean; m?: number[]; marks?: number[] }> = ({ x, y, w, size, eqSize, br, m = [INF, INF, INF], marks = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, -20) }}>
      <div>
        How many <Mark on={m[0]}>ordered pairs</Mark> of <Mark on={m[1]}>integers</Mark>{br ? <br /> : ' '}<Tex tex={`(${X}, ${Y})`} size={size + 6} /> with <Mark on={m[2]}><Tex tex={NEQ} size={size + 6} /></Mark> satisfy
      </div>
      <div style={{ textAlign: 'center', margin: '10px 0 6px', whiteSpace: 'nowrap' }}>
        <Mark on={marks[0]}><Tex tex={`${X}^3`} size={eqSize} /></Mark>{' '}
        <Mark on={marks[1]}><Tex tex={`{}- ${Y}^3`} size={eqSize} /></Mark>{' '}
        <Mark on={marks[2]}><Tex tex="= 49" size={eqSize} /></Mark>{' '}
        <Mark on={marks[3]}><Tex tex={`(${X} - ${Y})`} size={eqSize} /></Mark>
      </div>
    </div>
  );
};

const CHOICES = ['9', '12', '14', '18', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; pre?: boolean; good?: number; badAt?: Record<number, number>; goodAt?: number }> = ({ x, y, start, size = 52, pre, good, badAt = {}, goodAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((v, i) => {
        const g = good === i ? ease(f, goodAt, 8) : 0;
        const b = badAt[i] !== undefined && f >= badAt[i];
        const e = ease(f, start(i), 10);
        return (
          <div key={i} style={{ ...(pre ? { opacity: 0.35 + 0.65 * e } : fadeUp(f, start(i), 10)), background: g > 0 ? OK : C.card, color: g > 0 ? '#fff' : C.ink, border: `4px solid ${b ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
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
  const w = (p: string, nth = 0) => wf(scene, 0, p, 0, 0, nth);
  return (
    <>
      <Eq x={150} y={135} tex={EQCUBE} size={92} start={-20} />
      <Fade start={w('eight')} style={{ left: 170, top: 270 }}>
        <Cube e={230} />
      </Fade>
      <Fade start={w('five hundred twelve')} style={{ left: 880, top: 380, background: VIO, borderRadius: 30, padding: '18px 48px', boxShadow: '0 12px 30px rgba(30,40,80,0.15)' }}>
        <Tex tex={T`8^3 = 512`} size={100} color="#fff" />
      </Fade>
      <Fade start={w('eight', 1)} style={{ left: 940, top: 600, display: 'flex', alignItems: 'center', gap: 30 }}>
        <Tex tex={`${X} = 8`} size={100} />
        <span style={{ background: AMB, color: '#fff', borderRadius: 999, width: 100, height: 100, lineHeight: '100px', textAlign: 'center', fontSize: 76, fontWeight: 900 }}>?</span>
      </Fade>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m1 = wf(scene, 1, 'ordered');
  const m2 = wf(scene, 1, 'integers');
  const m3 = wf(scene, 1, 'different');
  const eqm = [wf(scene, 2, 'cubed'), wf(scene, 2, 'minus'), wf(scene, 2, 'equals'), wf(scene, 2, 'times')];
  const cs = sq(scene, 3, 'nine twelve fourteen eighteen twenty');
  return (
    <>
      <QCard x={150} y={140} w={1620} size={56} eqSize={96} br m={[m1, m2, m3]} marks={eqm} />
      <ChoiceRow x={150} y={640} start={(i) => cs[i]} pre />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, nth = 0) => wf(scene, 0, p, 0, 0, nth);
  const nx = (v: number) => 640 + v * 150;
  const tZero = w('zero'), tNeg = w('negative');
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
            const o = lit ? ease(f, v === 0 ? tZero : tNeg + (-v - 1) * 8, 10) : 0;
            return (
              <g key={v}>
                <circle cx={nx(v) - 160} cy={90} r={lit ? 22 : 14} fill={lit ? (v === 0 ? VIO : GREEN) : '#c3c8d6'} opacity={lit ? 0.3 + 0.7 * o : 1} />
                <text x={nx(v) - 160} y={170} fontSize={52} fontWeight={900} fill={lit && o > 0.5 ? C.ink : GREY} textAnchor="middle">{v < 0 ? `−${-v}` : v}</text>
              </g>
            );
          })}
        </svg>
      </Fade>
      <Pilltag x={150} y={130} start={tZero} size={48} color={VIO}>zero counts</Pilltag>
      <Pilltag x={520} y={130} start={tNeg} size={48} color={GREEN}>negatives count</Pilltag>
      {card(150, T`(7,\ 0)`, T`343 - 0 = 49 \times 7`, w('seven zero'))}
      <Fade start={w('two')} style={{ left: 770, top: 625, fontSize: 90, fontWeight: 900, color: RED }}>≠</Fade>
      {card(900, T`(0,\ 7)`, T`0 - 343 = 49 \times (-7)`, w('zero seven'))}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1240} size={48} eqSize={76} br />
    <ChoiceRow x={100} y={600} start={() => -20} size={48} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- sol1-factor ----------
const Factor: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const mult = wf(scene, 1, 'multiply'), cancel = wf(scene, 1, 'middle');
  const [xm, sqd] = [wf(scene, 1, 'minus'), wf(scene, 1, 'times')];
  const f = useCurrentFrame();
  const cx = (k: number) => 400 + k * 330;
  const cell = (k: number, row: number, tex: string, cancelled: boolean, keep: boolean) => (
    <Fade key={`${k}${row}`} start={mult + row * 14} out={L(2, 0)} style={{ left: cx(k), top: 330 + row * 100 }}>
      <Tex tex={cancelled && f >= cancel ? T`\textcolor{#ef4343}{\cancel{${tex}}}` : tex} size={58} color={keep && f >= cancel ? OK : C.ink} />
    </Fade>
  );
  const c2 = wf(scene, 2, 'divide');
  return (
    <>
      <EqSplit x={150} y={130} size={72} end={L(1, 0.02)} parts={[[T`${X}^3 - ${Y}^3 =`, -20], [T`\left(\;\;\;\;\;\;\right)\left(\;\;\;\;\;\;\;\;\;\;\;\right)`, wf(scene, 0, 'two')]]} />
      <EqSplit x={150} y={130} size={72} end={L(2, 0)} parts={[[T`${X}^3 - ${Y}^3 =`, L(1, 0)], [T`(${X} - ${Y})`, xm], [T`(${X}^2 + ${X}${Y} + ${Y}^2)`, sqd]]} />
      <Eq x={150} y={330} tex={T`${X} \cdot`} size={58} start={mult} out={L(2, 0)} />
      <Eq x={150} y={430} tex={T`-${Y} \cdot`} size={58} start={mult + 14} out={L(2, 0)} />
      {cell(0, 0, `${X}^3`, false, true)}
      {cell(1, 0, `{}+ ${X}^2${Y}`, true, false)}
      {cell(2, 0, `{}+ ${X}${Y}^2`, true, false)}
      {cell(1, 1, `{}- ${X}^2${Y}`, true, false)}
      {cell(2, 1, `{}- ${X}${Y}^2`, true, false)}
      {cell(3, 1, `{}- ${Y}^3`, false, true)}
      <Eq x={150} y={190} tex={T`(${X} - ${Y})(${X}^2 + ${X}${Y} + ${Y}^2) = 49(${X} - ${Y})`} size={72} start={L(2, 0)} out={c2} />
      <Eq x={150} y={190} tex={T`${rc(T`\cancel{(${X} - ${Y})}`)}(${X}^2 + ${X}${Y} + ${Y}^2) = 49${rc(T`\cancel{(${X} - ${Y})}`)}`} size={72} start={c2} out={L(3, 0)} />
      <Pilltag x={150} y={340} start={wf(scene, 2, 'different')} out={L(3, 0)} size={48} color={VIO}>x ≠ y</Pilltag>
      <Pilltag x={400} y={340} start={wf(scene, 2, 'zero')} out={L(3, 0)} size={48} color={GREEN}>x − y ≠ 0</Pilltag>
      <Fade start={L(3, 0)} style={{ left: 0, top: 0 }}>
        <Oval ox={550} oy={480} u={40} ticks={false} drawAt={L(3, 0.02)} />
      </Fade>
      <Boxed x={1000} y={200} start={L(3, 0.02)} tex={EQ49} size={66} />
    </>
  );
};

// ---------- sol1-square ----------
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const S = 110; // px per unit y; 2x = 2S
  const sqx = 720, sqy = 520;
  const tFour3 = wf(scene, 3, 'four'), tThree3 = wf(scene, 3, 'three');
  const slide = ease(f, tThree3, 24);
  const tile = (i: number) => {
    const x0 = 1180 + i * 120, y0 = 560;
    const tx = i === 0 ? x0 + (sqx + 2 * S - x0) * slide : x0;
    const ty = i === 0 ? y0 + (sqy + 2 * S - y0) * slide : y0;
    const sz = 100;
    return (
      <div key={i} style={{ position: 'absolute', left: tx, top: ty, width: sz, height: sz, background: GREEN, color: '#fff', borderRadius: 14, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
        <Tex tex="y^2" size={48} color="#fff" />
      </div>
    );
  };
  const area = (left: number, top: number, w: number, h: number, bg: string, tex: string, t: number) => (
    <Fade start={t} style={{ left: 0, top: 0 }}>
      <div style={{ position: 'absolute', left, top, width: w, height: h, boxSizing: 'border-box', background: bg, border: '3px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={tex} size={50} color="#fff" />
      </div>
    </Fade>
  );
  const sqp = sq(scene, 2, 'two four four plus');
  const [t2x, tFourA, tFourB, tPlus] = sqp;
  return (
    <>
      <Oval ox={340} oy={520} u={24} ticks={false} lines={[{ y: 2.5, start: wf(scene, 0, 'ask'), color: GREEN, glow: true }]} />
      <Pilltag x={150} y={130} start={wf(scene, 0, 'pick')} size={48} color={GREEN}>fix y, find x</Pilltag>
      <Eq x={660} y={130} tex={EQ49} size={54} start={-20} color={C.muted} />
      <Fade start={wf(scene, 1, 'half')} out={wf(scene, 1, 'multiply')} style={{ left: 660, top: 215, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Tex tex={T`${X}^2 + ${X}${Y} \;\to\; \left(${X} + \fcolorbox{#ef4343}{white}{$\dfrac{${Y}}{2}$}\right)^2`} size={48} />
      </Fade>
      <Eq x={660} y={350} tex={T`4${X}^2 + 4${X}${Y} + 4${Y}^2 = 196`} size={60} start={wf(scene, 1, 'four')} />
      <Note x={660} y={450} start={wf(scene, 1, 'four')} out={L(2, 0.05)} size={48} color={C.muted}>
        <Tex tex={T`4 \times 49 = 196`} size={50} color={C.muted} />
      </Note>
      <EqSplit x={660} y={232} size={52} parts={[[T`(2${X} + ${Y})^2 =`, sqp[0]], [T`4${X}^2`, sqp[1]], [T`{}+ 4${X}${Y}`, sqp[2]], [T`{}+ ${Y}^2`, sqp[3]]]} />
      {area(sqx, sqy, 2 * S, 2 * S, VIO, T`4x^2`, tFourA)}
      {area(sqx + 2 * S, sqy, S, 2 * S, '#9a86ff', T`2xy`, tFourB)}
      {area(sqx, sqy + 2 * S, 2 * S, S, '#9a86ff', T`2xy`, tFourB)}
      {area(sqx + 2 * S, sqy + 2 * S, S, S, GREEN, T`y^2`, tPlus)}
      <Fade start={t2x} style={{ left: 0, top: 0 }}>
        <div style={{ position: 'absolute', left: sqx + 60, top: sqy - 66, fontSize: 52 }}><Tex tex={`2${X}`} size={52} /></div>
        <div style={{ position: 'absolute', left: sqx + 2 * S + 32, top: sqy - 66 }}><Tex tex={Y} size={52} /></div>
        <div style={{ position: 'absolute', left: sqx - 66, top: sqy + 80 }}><Tex tex={`2${X}`} size={52} /></div>
        <div style={{ position: 'absolute', left: sqx - 50, top: sqy + 2 * S + 28 }}><Tex tex={Y} size={52} /></div>
      </Fade>
      <Fade start={tFour3} style={{ left: 1180, top: 450 }}>
        <Tex tex={T`4${Y}^2 = ${Y}^2 + ${Y}^2 + ${Y}^2 + ${Y}^2`} size={48} color={C.muted} />
      </Fade>
      {f >= tFour3 && [0, 1, 2, 3].map(tile)}
      <Fade start={wf(scene, 3, 'left')} style={{ left: 1300, top: 660 }}>
        <Tex tex={T`3${Y}^2`} size={64} color={RED} />
      </Fade>
      <Boxed x={1155} y={760} start={wf(scene, 3, 'equals')} tex={T`(2${X} + ${Y})^2 + 3${Y}^2 = 196`} size={56} />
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
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const T0: number[] = [w(2, 'zero'), w(3, 'one'), w(3, 'two'), w(4, 'three'), w(5, 'four'), w(5, 'five'), w(6, 'six'), w(6, 'seven'), w(7, 'eight'), w(7, 'nine')];
  const TV: number[] = [w(2, 'leaves'), w(3, 'one hundred'), w(3, 'one hundred', 1), w(4, 'one hundred'), w(5, 'one hundred'), w(5, 'one hundred', 1), w(6, 'eighty'), w(6, 'forty'), w(7, 'four'), w(7, 'goes')];
  const TR: number[] = [w(2, 'fourteen'), w(3, 'not'), w(3, 'squares'), w(4, 'thirteen'), w(5, 'no'), w(5, 'eleven'), w(6, 'no'), w(6, 'seven squared'), w(7, 'two squared'), w(7, 'below')];
  let cur = -1;
  T0.forEach((t, i) => { if (f >= t) cur = i; });
  const line: HLine[] = SCAN.map((s, i) => ({
    y: s.y,
    start: T0[i],
    out: i < SCAN.length - 1 ? T0[i + 1] : undefined,
    color: f >= TR[i] ? ('r' in s ? GREEN : GREY) : VIO,
    glow: f >= TR[i] && 'r' in s,
  }));
  const TY = 212, HH = 50, RH = 58;
  return (
    <>
      <Oval ox={550} oy={480} u={40} dimStart={w(1, 'same')} lines={line} />
      <Eq x={960} y={118} tex={T`(2${X}+${Y})^2 = 196 - 3${Y}^2`} size={48} start={L(0, 0.05)} />
      <Fade start={w(0, 'perfect')} out={L(1, 0)} style={{ left: 960, top: 215, background: GREEN, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 48, fontWeight: 900 }}>a perfect square</Fade>
      <Fade start={w(1, 'minus')} out={L(2, 0)} style={{ left: 960, top: 215 }}>
        <Tex tex={T`(-${Y})^2 = ${Y}^2`} size={60} />
      </Fade>
      <Fade start={w(1, 'test')} out={L(2, 0)} style={{ left: 960, top: 310, fontSize: 48, fontWeight: 800, color: C.muted }}>test y = 0 and up, then flip</Fade>
      {f >= T0[0] - 10 && (
        <>
          <Fade start={T0[0] - 6} style={{ left: 960, top: TY - 10, width: 900, height: HH, display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 130, textAlign: 'center' }}><Tex tex={Y} size={50} /></div>
            <div style={{ width: 280, textAlign: 'center' }}><Tex tex={T`196 - 3${Y}^2`} size={50} /></div>
          </Fade>
          {SCAN.map((s, i) => {
            const hit = 'r' in s;
            const top = TY + HH + i * RH;
            const g = hit ? ease(f, TR[i], 10) : 0;
            return (
              <div key={i}>
                {g > 0 && <div style={{ position: 'absolute', left: 950, top: top + 2, width: 920, height: RH - 4, borderRadius: 14, background: `rgba(33,196,93,${0.16 * g})` }} />}
                {cur === i && f < TR[i] && <div style={{ position: 'absolute', left: 950, top: top + 2, width: 920, height: RH - 4, borderRadius: 14, background: VIO_SOFT }} />}
                <Fade start={T0[i]} style={{ left: 960, top, width: 130, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tex tex={`${s.y}`} size={48} color={GREEN} />
                </Fade>
                <Fade start={TV[i]} style={{ left: 1090, top, width: 280, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tex tex={s.v} size={48} color={hit ? C.ink : GREY} />
                </Fade>
                <Fade start={TR[i]} style={{ left: 1390, top, width: 480, height: RH, display: 'flex', alignItems: 'center', gap: 14 }}>
                  {hit && <><Tex tex={`= ${s.r}^2`} size={48} color={OK} /><CheckBadge size={40} /></>}
                  {!hit && s.y < 9 && <XBadge size={40} />}
                  {!hit && s.y === 9 && <span style={{ fontSize: 48, fontWeight: 900, color: RED }}>below 0, stop</span>}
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
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const [a2, a13, a3] = [w(0, 'two'), w(0, 'thirteen'), w(0, 'three')];
  const [b1, b5, b2, b8] = [w(1, 'gives'), w(1, 'five'), w(1, 'minus'), w(1, 'eight')];
  return (
    <>
      <Oval
        ox={550} oy={480} u={40}
        lines={[{ y: 3, start: a3, color: GREEN, glow: true }]}
        dots={[
          { x: 5, y: 3, start: b5, label: '(5, 3)', lx: 16, ly: -16 },
          { x: -8, y: 3, start: b8, label: '(−8, 3)', lx: 16, ly: -16 },
        ]}
      />
      <Pilltag x={960} y={125} start={a3} size={48} color={GREEN}>y = 3</Pilltag>
      <EqSplit x={960} y={225} size={58} parts={[[T`2${X} + 3`, a2], [T`= 13`, a13]]} />
      <EqSplit x={960} y={325} size={58} parts={[[T`2${X} + 3`, w(0, 'or')], [T`= -13`, w(0, 'minus')]]} />
      <EqSplit x={1400} y={230} size={48} parts={[[T`2${X} = 10,`, b1], [T`${X} = 5`, b5]]} />
      <EqSplit x={1400} y={330} size={48} parts={[[T`2${X} = -16,`, b2], [T`${X} = -8`, b8]]} />
      <Chip x={1248} y={725} start={w(2, 'thirteen')} tex={T`3 \,\&\, 13`} color={VIO} size={48} />
      <Pilltag x={960} y={730} start={w(2, 'odd')} size={48} color={VIO}>both odd</Pilltag>
      <Eq x={960} y={440} tex={T`13 - 3 = 10`} size={54} start={w(2, 'difference')} />
      <Eq x={960} y={525} tex={T`-13 - 3 = -16`} size={54} start={w(2, 'difference', 0, 6)} />
      <Pilltag x={1420} y={437} start={w(2, 'even')} size={48} color={AMB}>even</Pilltag>
      <Pilltag x={1420} y={529} start={w(2, 'even', 0, 6)} size={48} color={AMB}>even</Pilltag>
      <Pilltag x={960} y={630} start={w(2, 'every')} size={48} color={AMB}>both even</Pilltag>
      <Chip x={1275} y={625} start={w(2, 'every', 0, 6)} tex={T`0 \,\&\, 14`} color={GREEN} size={48} />
      <Chip x={1530} y={625} start={w(2, 'every', 0, 14)} tex={T`8 \,\&\, 2`} color={GREEN} size={48} />
      <Chip x={1470} y={725} start={w(2, 'hit', 0, 4)} tex={T`5 \,\&\, 11`} color={VIO} size={48} />
      <Chip x={1692} y={725} start={w(2, 'works', 0, 4)} tex={T`7 \,\&\, 7`} color={VIO} size={48} />
    </>
  );
};

// ---------- sol1-count ----------
const byHeight = (y: number) => PTS.filter((p) => p[1] === y);
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const tl = [w(1, 'zero'), w(1, 'three'), w(1, 'three'), w(1, 'five'), w(1, 'five'), w(1, 'seven'), w(1, 'seven'), w(1, 'eight'), w(1, 'eight')];
  const dots: Dot[] = [];
  const d0 = w(2, 'two');
  HEIGHTS.forEach((y, k) => byHeight(y).forEach(([px, py], j) => dots.push({ x: px, y: py, start: d0 + 6 * k + 3 * j })));
  const end2 = lineEnd(scene, 2);
  const [n9, n2, n18] = sq(scene, 2, 'nine two eighteen');
  const [c0, c3, c5, c7, c8] = [w(1, 'zero'), w(1, 'three'), w(1, 'five'), w(1, 'seven'), w(1, 'eight')];
  const [e1, e3, e49] = [w(0, 'then'), w(0, 'three'), w(0, 'forty')];
  const no = w(0, 'no');
  return (
    <>
      <Oval
        ox={550} oy={480} u={40}
        lines={HEIGHTS.map((y, k) => ({ y, start: tl[k], color: GREEN }))}
        dots={dots}
        ring={{ x: 8, y: -3, start: w(3, 'eight') }}
      />
      <Pilltag x={960} y={125} start={w(0, 'equal')} out={L(1, 0)} size={52} color={VIO}>x = y</Pilltag>
      <EqSplit x={960} y={215} size={56} end={L(1, 0)} parts={[[T`${X}^2 + ${X}^2 + ${X}^2`, e1], [T`= 3${X}^2`, e3], [T`= 49`, e49]]} />
      <Fade start={no} out={L(1, 0)} style={{ left: 960, top: 255, width: 700, height: 8, background: RED, borderRadius: 4 }}>{null}</Fade>
      <Fade start={no} out={L(1, 0)} style={{ left: 1700, top: 205 }}><XBadge size={64} /></Fade>
      <Eq x={960} y={310} tex={T`3 \times 16 = 48`} size={54} start={no} out={L(1, 0)} color={C.muted} />
      <Eq x={960} y={385} tex={T`3 \times 25 = 75`} size={54} start={w(0, 'integer')} out={L(1, 0)} color={C.muted} />
      <EqSplit x={960} y={125} size={62} parts={[[T`0,`, c0], [T`\pm 3,`, c3], [T`\pm 5,`, c5], [T`\pm 7,`, c7], [T`\pm 8`, c8]]} />
      <Fade start={w(1, 'nine')} style={{ left: 960, top: 215, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 999, minWidth: 96, textAlign: 'center', padding: '2px 22px', fontSize: 62, fontWeight: 900 }}>9</div>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>heights</span>
      </Fade>
      <EqSplit x={960} y={330} size={78} parts={[[T`9`, n9], [T`\times 2`, n2], [T`= 18`, n18]]} />
      <Answer x={1700} y={330} value="18" start={end2} chime={CHIME} />
      <ChoiceRow x={960} y={470} start={() => -20} size={48} good={3} goodAt={end2} />
      <EqSplit x={960} y={570} size={50} parts={[[T`8^3 - (-3)^3`, w(3, 'works')], [T`= 512 + 27 = 539`, w(3, 'five')]]} />
      <EqSplit x={960} y={670} size={50} parts={[[T`49 \times (8 - (-3))`, w(3, 'both')], [T`= 49 \times 11 = 539`, w(3, 'five')]]} />
    </>
  );
};

// ---------- sol2-third ----------
const Third: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const slot = (left: number, c: string, tex: string, start: number) => (
    <Fade key={left} start={start} style={{ left, top: 130 }}>
      <div style={{ width: 150, height: 130, borderRadius: 24, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.15)' }}>
        <Tex tex={tex} size={80} color="#fff" />
      </div>
    </Fade>
  );
  const pz = sq(scene, 1, 'square x two plus');
  const r2 = sq(scene, 2, 'x y that');
  return (
    <>
      {slot(150, VIO, 'x', w(0, 'add'))}
      {slot(340, GREEN, 'y', w(0, 'helper'))}
      {slot(530, AMB, 'z', w(0, 'z'))}
      <EqSplit x={150} y={300} size={74} parts={[[`${X} + ${Y} + ${Z}`, w(0, 'three')], [T`= 0`, w(0, 'zero')]]} />
      <EqSplit x={150} y={430} size={64} parts={[[`${Z} =`, w(1, 'z')], [`-(${X} + ${Y})`, w(1, 'minus')]]} />
      <EqSplit x={150} y={540} size={56} parts={[[`${Z}^2 =`, pz[0]], [`${X}^2`, w(1, 'x', 1)], [`{}+ 2${X}${Y}`, w(1, 'two')], [`{}+ ${Y}^2`, pz[3]]]} />
      <Fade start={-20} style={{ left: 1000, top: 100, border: `5px solid ${VIO}`, borderRadius: 22, padding: '2px 24px', background: 'rgba(255,255,255,0.8)' }}>
        <Tex tex={EQ49} size={54} />
      </Fade>
      <Eq x={1000} y={230} tex={`${X}^2`} size={56} start={r2[0]} />
      <Eq x={1000} y={310} tex={`+\\ ${Y}^2`} size={56} start={r2[1]} />
      <Eq x={1000} y={390} tex={`+\\ ${Z}^2`} size={56} start={r2[2]} />
      <Fade start={w(2, 'we')} style={{ left: 1000, top: 470, width: 600, height: 4, background: C.ink }}>{null}</Fade>
      <Eq x={1000} y={490} tex={`= 2${X}^2 + 2${X}${Y} + 2${Y}^2`} size={56} start={w(2, 'two')} />
      <Eq x={1000} y={585} tex={`= 2(${X}^2 + ${X}${Y} + ${Y}^2)`} size={56} start={w(2, 'equation')} />
      <Boxed x={1000} y={690} start={w(3, 'twice')} out={w(3, 'ninety', 0, -2)} tex={T`= 2 \times 49`} size={66} />
      <Boxed x={1000} y={690} start={w(3, 'ninety', 0, -2)} tex={T`= 2 \times 49 = 98`} size={66} />
    </>
  );
};

// ---------- sol2-trios ----------
const Trios: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const bar = (left: number, top: number, wd: number, c: string, start: number) => (
    <Fade key={`${left}${top}`} start={start} style={{ left, top, width: wd, height: 56, background: c, borderRadius: 14 }}>{null}</Fade>
  );
  const S = 33;
  const sqs = 6 * S;
  const sx = 960, sy = 300;
  const row = (y: number, a: Part[], b: Part[], ok: boolean, tb: number) => (
    <>
      <EqSplit x={800} y={y} size={48} parts={a} />
      <EqSplit x={1415} y={y} size={48} color={ok ? C.ink : RED} parts={b} />
      <Fade start={tb} style={{ left: 1780, top: y + 2 }}>{ok ? <CheckBadge size={48} /> : <XBadge size={48} />}</Fade>
    </>
  );
  return (
    <>
      <Pilltag x={150} y={130} start={-20} size={48} color={VIO}>add to 0 · squares add to 98</Pilltag>
      {bar(150, 270, 520, VIO, w(0, 'numbers'))}
      {bar(150, 360, 220, GREEN, w(0, 'smaller'))}
      {bar(370, 360, 300, AMB, w(0, 'smaller', 0, 12))}
      <Eq x={150} y={450} tex={T`\text{biggest} = \text{small} + \text{small}`} size={54} start={w(0, 'add')} />
      <EqSplit x={960} y={125} size={54} parts={[[T`10^2`, w(1, 'ten')], [T`= 100 > 98`, w(1, 'hundred')]]} />
      <Fade start={w(1, 'too')} style={{ left: 1420, top: 130 }}><XBadge size={48} /></Fade>
      <Fade start={w(1, 'six')} style={{ left: 0, top: 0 }}>
        <div style={{ position: 'absolute', left: sx, top: sy, width: sqs, height: sqs, border: `5px solid ${C.ink}`, boxSizing: 'border-box', borderRadius: 8 }} />
        <div style={{ position: 'absolute', left: sx, top: sy, width: 4 * S, height: 4 * S, background: VIO, opacity: 0.85, borderRadius: 8, boxSizing: 'border-box', border: '4px solid #fff' }} />
        <div style={{ position: 'absolute', left: sx + 4 * S, top: sy + 4 * S, width: 2 * S, height: 2 * S, background: GREEN, opacity: 0.9, borderRadius: 8, boxSizing: 'border-box', border: '4px solid #fff' }} />
        <div style={{ position: 'absolute', left: sx + 20, top: sy + 40, fontSize: 50, fontWeight: 900, color: '#fff' }}><Tex tex="p^2" size={50} color="#fff" /></div>
        <div style={{ position: 'absolute', left: sx + 1.5 * S, top: sy - 72 }}><Tex tex="p" size={50} color={VIO} /></div>
        <div style={{ position: 'absolute', left: sx + 5 * S - 14, top: sy + sqs + 4 }}><Tex tex="q" size={50} color={GREEN} /></div>
      </Fade>
      <Eq x={1200} y={290} tex={T`p + q = 6`} size={50} start={w(1, 'six')} />
      <Eq x={1200} y={370} tex={T`p^2 + q^2 \le 36`} size={50} start={w(1, 'most')} />
      <Eq x={1200} y={450} tex={T`36 + 36 = 72 < 98`} size={50} start={w(1, 'thirty', 1)} />
      <Fade start={w(1, 'too', 1)} style={{ left: 1700, top: 455 }}><XBadge size={48} /></Fade>
      {row(580, [[T`98 - 7^2`, w(2, 'seven')], [T`= 49`, w(2, 'forty')], [T`= 0^2 + 7^2`, w(2, 'zero')]], [[T`0 + 7 = 7`, w(2, 'they')]], true, w(2, 'yes'))}
      {row(665, [[T`98 - 8^2`, w(3, 'eight')], [T`= 34`, w(3, 'thirty')], [T`= 5^2 + 3^2`, w(3, 'nine')]], [[T`5 + 3 = 8`, w(3, 'five', 1)]], true, w(3, 'yes'))}
      {row(750, [[T`98 - 9^2`, w(4, 'nine')], [T`= 17`, w(4, 'seventeen')], [T`= 4^2 + 1^2`, w(4, 'one')]], [[T`4 + 1 = 5 \ne 9`, w(4, 'four')]], false, w(4, 'no'))}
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
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const ax = 520, U = 50, oy0 = 130;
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
  const dd = w(3, 'pair');
  TRIOS.forEach((t, k) => t.pts.forEach(([x, y], j) => dots.push({ x, y, start: dd + 22 * k + 3 * j, color: t.color })));
  const card = (y: number, t: string, lit: boolean, start: number) => (
    <Fade start={start} style={{ left: 1050, top: y }}>
      <div style={{ border: `6px solid ${lit ? OK : C.line}`, background: lit ? 'rgba(33,196,93,0.14)' : C.card, borderRadius: 26, padding: '10px 36px', fontSize: 54, fontWeight: 900, color: lit ? C.ink : C.muted }}>{t}</div>
    </Fade>
  );
  const bx = (i: number, c: string, tex: string, n: string, tn: number, tb: number) => (
    <div key={i} style={{ textAlign: 'center' }}>
      <div style={{ ...fadeUp(f, tb, 10), width: 120, height: 110, borderRadius: 22, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={tex} size={66} color="#fff" /></div>
      <div style={{ ...fadeUp(f, tn, 10), fontSize: 56, fontWeight: 900, marginTop: 6, color: c }}>{n}</div>
    </div>
  );
  const flipA = w(1, 'flip');
  const flipB = w(1, 'flip', 1);
  const c2 = sq(scene, 2, 'three two one six');
  return (
    <>
      <Fade start={w(0, 'eight')} out={at(scene, 1, 0.05)} style={{ left: 0, top: 0 }}>
        <svg width={1000} height={560} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <line x1={ax - 280} y1={oy0 + 400} x2={ax + 420} y2={oy0 + 400} stroke="#9aa0b0" strokeWidth={4} />
          <circle cx={ax} cy={oy0 + 400} r={10} fill={C.ink} />
          <text x={ax} y={oy0 + 455} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">0</text>
          {arrow(ax, ax + 8 * U, oy0 + 250, VIO, w(0, 'eight'), '8')}
          {arrow(ax + 8 * U, ax + 3 * U, oy0 + 345, GREEN, w(0, 'five'), '−5')}
          {arrow(ax + 3 * U, ax, oy0 + 345, AMB, w(0, 'three'), '−3')}
        </svg>
      </Fade>
      <EqSplit x={150} y={190} size={60} parts={[[T`8,`, w(0, 'eight', 1)], [T`-5,`, w(0, 'minus')], [T`-3`, w(0, 'minus', 1)]]} />
      <Fade start={flipA} style={{ left: 520, top: 180 }}><Tex tex={T`\xrightarrow{\text{flip}}`} size={72} color={C.muted} /></Fade>
      <Fade start={flipA + 18} style={{ left: 720, top: 190 }}><Tex tex={T`-8,\ 5,\ 3`} size={60} /></Fade>
      <EqSplit x={150} y={330} size={60} parts={[[T`7,`, w(1, 'seven')], [T`-7,`, w(1, 'minus')], [T`0`, w(1, 'zero')]]} />
      <Fade start={flipB} style={{ left: 520, top: 320 }}><Tex tex={T`\xrightarrow{\text{flip}}`} size={72} color={C.muted} /></Fade>
      <Fade start={flipB + 14} style={{ left: 720, top: 330 }}><Tex tex={T`-7,\ 7,\ 0`} size={60} /></Fade>
      <Pilltag x={150} y={440} start={w(1, 'same')} size={48} color={AMB}>same trio</Pilltag>
      <Fade start={w(2, 'fill')} style={{ left: 1150, top: 125, display: 'flex', gap: 28 }}>
        {bx(0, VIO, 'x', '3', c2[0], -20)}{bx(1, GREEN, 'y', '2', c2[1], -20)}{bx(2, AMB, 'z', '1', c2[2], -20)}
      </Fade>
      <EqSplit x={1150} y={340} size={56} parts={[[T`3`, c2[0]], [T`\times 2`, c2[1]], [T`\times 1`, c2[2]], [T`= 6`, c2[3]]]} />
      <EqSplit x={1100} y={450} size={62} parts={[[T`3 \text{ trios}`, w(3, 'three')], [T`\times 6`, w(3, 'six')], [T`= 18`, w(3, 'eighteen')]]} />
      <Fade start={w(3, 'each')} style={{ left: 0, top: 0 }}>
        <Oval ox={1700} oy={683} u={17} ticks={false} dots={dots} r={7} />
      </Fade>
      {card(540, 'Scan y', false, w(4, 'pick'))}
      {card(660, 'Third number', true, w(4, 'when'))}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; children: React.ReactNode }> = ({ y, start, letter, children }) => (
  <Fade start={start} style={{ left: 150, top: y, width: 1620 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 44, background: RED_SOFT, border: `5px solid ${RED}`, borderRadius: 28, padding: '12px 30px', height: 112, boxSizing: 'border-box' }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 999, width: 70, height: 70, lineHeight: '70px', textAlign: 'center', fontSize: 48, fontWeight: 900, flex: 'none' }}>{letter}</span>
      {children}
    </div>
  </Fade>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const ch = [w(0, 'choice'), w(1, 'choice'), w(2, 'choice'), w(3, 'choice')];
  return (
    <>
      <ChoiceRow x={150} y={125} start={() => -20} size={48} badAt={{ 0: ch[0], 1: ch[1], 2: ch[2], 4: ch[3] }} />
      <TrapCard y={250} start={ch[0]} letter="A">
        <Ap t={w(0, 'pair')}>
          <span style={{ background: '#fff', border: `4px solid ${GREY}`, borderRadius: 40, padding: '0 26px' }}><Tex tex={T`(7,\ 0)\ \ (0,\ 7)`} size={52} /></span>
        </Ap>
        <Ap t={w(0, 'one', 0, 6)}><Tex tex={T`18 \div 2 = 9`} size={56} /></Ap>
      </TrapCard>
      <TrapCard y={380} start={ch[1]} letter="B">
        <Ap t={w(1, 'missing')}><Tex tex={T`6 + 6 = 12`} size={56} /></Ap>
        <Ap t={w(1, 'flip')}>
          <span style={{ border: `5px dashed ${RED}`, borderRadius: 18, padding: '0 16px' }}><Tex tex={T`-8,\ 5,\ 3`} size={50} color={RED} /></span>
          <span style={{ fontSize: 48, fontWeight: 800, color: RED }}>missing</span>
        </Ap>
      </TrapCard>
      <TrapCard y={510} start={ch[2]} letter="C">
        <Ap t={w(2, 'four')}><Tex tex={T`(7,\ 0)\ (-7,\ 0)\ (0,\ 7)\ (0,\ -7)`} size={48} color={GREY} /></Ap>
        <Ap t={w(2, 'zero')}><Tex tex={T`18 - 4 = 14`} size={56} /></Ap>
      </TrapCard>
      <TrapCard y={640} start={ch[3]} letter="E">
        <Ap t={w(3, 'seven')}>
          <Tex tex={T`7,\ -7,\ 0`} size={50} />
          <span style={{ fontSize: 60, fontWeight: 900 }}>=</span>
          <Tex tex={T`-7,\ 7,\ 0`} size={50} />
          <span style={{ fontSize: 48, fontWeight: 800, color: RED, marginLeft: 20 }}>the same trio</span>
        </Ap>
        <Ap t={w(3, 'twice')}>
          <Tex tex={T`4 \times 6 = 24`} size={54} />
        </Ap>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 0, 'twelve');
  return (
    <>
      <Fade start={wf(scene, 0, 'now')} out={tw} style={{ left: 0, top: 260, width: 1920, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 34, padding: '24px 70px', boxShadow: '0 10px 32px rgba(30,40,80,0.10)' }}>
          <Tex tex={T`${EQCUBE}`} size={104} />
        </div>
      </Fade>
      <Fade start={tw} style={{ left: 0, top: 260, width: 1920, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 34, padding: '24px 70px', boxShadow: '0 10px 32px rgba(30,40,80,0.10)' }}>
          <Tex tex={T`${X}^3 - ${Y}^3 = \textcolor{#f59f0a}{12}(${X} - ${Y})`} size={104} />
        </div>
      </Fade>
      <Fade start={wf(scene, 0, 'different')} style={{ left: 0, top: 480, width: 1920, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={NEQ} size={84} />
      </Fade>
      <Fade start={wf(scene, 0, 'how')} style={{ left: 0, top: 620, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 48, fontWeight: 700 }}>
        How many ordered pairs of integers&nbsp;<Tex tex={`(${X}, ${Y})`} size={54} />?
      </Fade>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fade start={-20} style={{ left: 100, top: 220 }}>
      <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 44px' }}>
        <Tex tex={T`${X}^3 - ${Y}^3 = 12(${X} - ${Y})`} size={84} />
      </div>
    </Fade>
    <Fade start={-20} style={{ left: 100, top: 440 }}>
      <Tex tex={NEQ} size={72} />
    </Fade>
    <Fade start={-20} style={{ left: 100, top: 560, fontSize: 48, fontWeight: 700 }}>
      How many ordered pairs of integers <Tex tex={`(${X}, ${Y})`} size={54} />?
    </Fade>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VROWS = [
  { y: 0, v: '48' }, { y: 1, v: '45' }, { y: 2, v: '36', r: 6 }, { y: 3, v: '21' }, { y: 4, v: '0', r: 0 },
];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const TY = 130, HH = 56, RH = 66;
  const hit = (s: { r?: number }) => s.r !== undefined;
  const rowT = [w(1, 'zero'), w(1, 'up'), w(1, 'up', 0, 8), w(1, 'to'), w(1, 'four')];
  const resT = [w(1, 'hits'), w(1, 'hits'), w(1, 'thirty'), w(1, 'hits', 0, 12), w(1, 'zero', 1)];
  const gone = L(4, 0);
  const strike = w(2, 'so');
  const chip = (x: number, y: number, t: number, tex: string, color: string, out?: number) => <Chip x={x} y={y} start={t} out={out} tex={tex} color={color} size={50} />;
  return (
    <>
      <Eq x={150} y={130} tex={T`${X}^2 + ${X}${Y} + ${Y}^2 = 12`} size={56} start={w(0, 'y')} out={L(2, 0)} />
      <Eq x={150} y={215} tex={T`4 \times 12 = 48`} size={56} start={w(0, 'four')} out={L(2, 0)} />
      <EqSplit x={150} y={300} size={56} end={L(2, 0)} parts={[[T`(2${X}+${Y})^2 =`, w(0, 'test')], [T`48`, w(0, 'forty')], [T`{}- 3${Y}^2`, w(0, 'minus', 1)]]} />
      <Fade start={rowT[0] - 6} out={gone} style={{ left: 1000, top: TY, width: 880, height: HH, display: 'flex', alignItems: 'center' }}>
        <div style={{ width: 160, textAlign: 'center' }}><Tex tex={Y} size={48} /></div>
        <div style={{ width: 300, textAlign: 'center' }}><Tex tex={T`48 - 3${Y}^2`} size={48} /></div>
      </Fade>
      {VROWS.map((s, i) => (
        <div key={i}>
          {hit(s) && f >= resT[i] && <div style={{ position: 'absolute', left: 990, top: TY + HH + i * RH + 2, width: 880, height: RH - 4, borderRadius: 14, background: GREEN_SOFT, opacity: ease(f, resT[i], 10) * (1 - ease(f, gone, 10)) }} />}
          <Fade start={rowT[i]} out={gone} style={{ left: 1000, top: TY + HH + i * RH, width: 880, height: RH, display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 160, textAlign: 'center' }}><Tex tex={`${s.y}`} size={48} color={GREEN} /></div>
            <div style={{ width: 300, textAlign: 'center' }}><Tex tex={s.v} size={48} color={hit(s) ? C.ink : GREY} /></div>
          </Fade>
          <Fade start={resT[i]} out={gone} style={{ left: 1460, top: TY + HH + i * RH, height: RH, display: 'flex', alignItems: 'center', gap: 14 }}>
            {hit(s) ? <><Tex tex={`= ${s.r}^2`} size={48} color={OK} /><CheckBadge size={40} /></> : <XBadge size={36} />}
          </Fade>
        </div>
      ))}
      <Pilltag x={150} y={130} start={w(2, 'when')} out={L(4, 0)} size={48} color={GREEN}>y = 2</Pilltag>
      <EqSplit x={150} y={220} size={52} end={L(4, 0)} parts={[[T`2${X} + 2 = 6`, w(2, 'x')], [T`\to ${X} = 2`, w(2, 'two', 1)]]} />
      <EqSplit x={150} y={310} size={52} end={L(4, 0)} parts={[[T`2${X} + 2 = -6`, w(2, 'or')], [T`\to ${X} = -4`, w(2, 'four')]]} />
      {chip(150, 400, w(2, 'two', 1), T`(2,\ 2)`, GREEN, strike)}
      <Fade start={strike} out={L(4, 0)} style={{ left: 150, top: 400 }}>
        <div style={{ border: `5px dashed ${RED}`, borderRadius: 22, padding: '4px 22px', background: RED_SOFT }}>
          <Tex tex={T`\textcolor{#ef4343}{\cancel{(2,\ 2)}}`} size={50} />
        </div>
      </Fade>
      <Pilltag x={400} y={405} start={w(2, 'equal')} out={L(4, 0)} size={48} color={RED}>x = y</Pilltag>
      {chip(150, 510, w(2, 'four'), T`(-4,\ 2)`, GREEN, L(4, 0))}
      <Pilltag x={620} y={405} start={w(2, 'out')} out={L(4, 0)} size={48} color={AMB}>the twist</Pilltag>
      <Pilltag x={150} y={630} start={w(3, 'when')} out={L(4, 0)} size={48} color={GREEN}>y = 4</Pilltag>
      <EqSplit x={400} y={640} size={52} end={L(4, 0)} parts={[[T`2${X} + 4`, w(3, 'two')], [T`= 0`, w(3, 'zero')], [T`\to ${X} = -2`, w(3, 'minus')]]} />
      {chip(150, 720, w(3, 'minus'), T`(-2,\ 4)`, GREEN, L(4, 0))}
      <Pilltag x={450} y={725} start={w(3, 'one')} out={L(4, 0)} size={48} color={AMB}>only one x</Pilltag>
      {chip(150, 330, L(4, 0), T`(-4,\ 2)`, GREEN)}
      {chip(420, 330, L(4, 0), T`(-2,\ 4)`, GREEN)}
      <Pilltag x={150} y={230} start={w(4, 'flip')} size={48} color={VIO}>flip the signs</Pilltag>
      {chip(150, 440, w(4, 'those'), T`(4,\ -2)`, VIO)}
      {chip(420, 440, w(4, 'pairs'), T`(2,\ -4)`, VIO)}
      <EqSplit x={150} y={570} size={64} parts={[[T`2 \times 2`, w(4, 'two')], [T`= 4`, w(4, 'four')]]} />
      <Answer x={1520} y={560} value="4" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const strike = T`${rc(T`\cancel{(${X} - ${Y})}`)}`;
  return (
    <>
      <Eq x={150} y={300} tex={T`${strike}(${X}^2 + ${X}${Y} + ${Y}^2) = 49${strike}`} size={80} start={w(0, 'divide')} out={L(1, 0)} />
      <Pilltag x={150} y={470} start={w(0, 'only')} out={L(1, 0)} size={54} color={VIO}>x ≠ y</Pilltag>
      <Fade start={L(1, 0)} style={{ left: 0, top: 0 }}>
        <Oval ox={500} oy={480} u={40} dots={ptsDots(() => -20)} />
      </Fade>
      <Pilltag x={960} y={150} start={w(1, 'fix')} size={54} color={GREEN}>fix y</Pilltag>
      <Eq x={960} y={290} tex={T`196 - 3${Y}^2 = \square^2`} size={76} start={w(1, 'hunt')} />
      <Pilltag x={960} y={470} start={w(1, 'perfect')} size={54} color={OK}>a perfect square</Pilltag>
      <SignOff start={L(2, 0.1)} text="Try the variant again!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-factor': Factor,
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

// YouTube thumbnail: a block cube with edges 8 beside the bare cubed equation. No answer, no factoring.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">512 Fits</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}><span style={{ color: RED }}>Here</span>?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <Cube e={210} label={64} />
      <div style={{ background: C.card, borderRadius: 28, padding: '14px 26px', boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }}>
        <Tex tex={EQCUBE} size={58} />
      </div>
    </div>
  </ThumbFrame>
);
