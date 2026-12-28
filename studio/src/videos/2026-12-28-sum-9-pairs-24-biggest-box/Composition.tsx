import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-sum-9-pairs-24-biggest-box';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const CONT = -40; // already on screen when the scene starts
const GA = C.primary; // a / x
const VB = C.violet; // b / y
const OC = '#e8820c'; // c / z
const RED = C.red;
const OK = C.green;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const ca = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const cb = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const cc = (s: string) => T`\textcolor{#e8820c}{${s}}`;
const A = ca('a');
const B = cb('b');
const Cc = cc('c');
const ABC = T`${A}${B}${Cc}`;
const PAIRS = T`${A}${B}+${B}${Cc}+${Cc}${A}`;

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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
// ---------- Figure 1: the box (edges 4.43 x 1.07 x 3.50, drawn at 72 px per unit) ----------
const FX = 360;
const FY = 360;
const FW = 319;
const FH = 252;
const DX = 67;
const DY = -39;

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

type BoxProps = { start?: number; hl?: [number, number]; tags?: boolean; tagAt?: [number, number]; edges?: [number, number, number]; faces?: [number, number, number]; end?: number };
const BoxFig: React.FC<BoxProps> = ({ start = 0, hl = [INF, INF], tags = true, tagAt, edges, faces = [INF, INF, INF], end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  const ed = edges ?? [start, start, start];
  const ta = tagAt ?? [start + 8, start + 14];
  const p = ed.map((e) => ease(f, e, 14));
  const fa = faces.map((e) => 0.34 * ease(f, e, 10));
  return (
    <div style={{ opacity: o }}>
      <Svg>
        <polygon points={`${FX},${FY} ${FX + FW},${FY} ${FX + FW + DX},${FY + DY} ${FX + DX},${FY + DY}`} fill="#eaf8f2" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <polygon points={`${FX + FW},${FY} ${FX + FW + DX},${FY + DY} ${FX + FW + DX},${FY + FH + DY} ${FX + FW},${FY + FH}`} fill="#dfe3f2" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <rect x={FX} y={FY} width={FW} height={FH} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <rect x={FX} y={FY} width={FW} height={FH} fill={GA} fillOpacity={fa[0]} />
        <polygon points={`${FX + FW},${FY} ${FX + FW + DX},${FY + DY} ${FX + FW + DX},${FY + FH + DY} ${FX + FW},${FY + FH}`} fill={VB} fillOpacity={fa[1]} />
        <polygon points={`${FX},${FY} ${FX + FW},${FY} ${FX + FW + DX},${FY + DY} ${FX + DX},${FY + DY}`} fill={OC} fillOpacity={fa[2]} />
        <g stroke={C.muted} strokeWidth={4} strokeDasharray="10 9" fill="none">
          <line x1={FX + DX} y1={FY + DY} x2={FX + DX} y2={FY + FH + DY} />
          <line x1={FX + DX} y1={FY + FH + DY} x2={FX + FW + DX} y2={FY + FH + DY} />
          <line x1={FX} y1={FY + FH} x2={FX + DX} y2={FY + FH + DY} />
        </g>
        <line x1={FX} y1={FY + FH} x2={FX + FW * p[0]} y2={FY + FH} stroke={GA} strokeWidth={10} strokeLinecap="round" />
        <line x1={FX} y1={FY} x2={FX + DX * p[1]} y2={FY + DY * p[1]} stroke={VB} strokeWidth={10} strokeLinecap="round" />
        <line x1={FX} y1={FY} x2={FX} y2={FY + FH * p[2]} stroke={OC} strokeWidth={10} strokeLinecap="round" />
        <text x={FX + FW / 2} y={FY + FH + 62} textAnchor="middle" fontSize={64} fontWeight={900} fill={GA} opacity={p[0]}>x</text>
        <text x={FX + DX / 2 - 42} y={FY + DY / 2 - 6} textAnchor="middle" fontSize={64} fontWeight={900} fill={VB} opacity={p[1]}>y</text>
        <text x={FX - 36} y={FY + FH / 2 + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={OC} opacity={p[2]}>z</text>
      </Svg>
      {tags && <Hl x={FX + FW / 2 + 20} y={688} hl={hl[0]} start={ta[0]} tex="x+y+z=9" />}
      {tags && <Hl x={FX + FW / 2 + 20} y={760} hl={hl[1]} start={ta[1]} tex="xy+yz+zx=24" />}
    </div>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ start: number; end?: number; variant?: boolean; hl?: number; top?: number }> = ({ start, end = INF, variant = false, top = 90, hl = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}><Tex tex={s} size={52} /></span>;
  const p = ease(f, hl, 20);
  return (
    <div style={{ position: 'absolute', left: variant ? 480 : 900, top, width: 960, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12) * (1 - ease(f, end - 8, 8)), transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      {variant ? (
        <>
          {t('x+y+z=12')}, {t('xy+yz+zx=36')}. Largest {t('xyz')}?
        </>
      ) : (
        <>
          Real numbers {t('x')}, {t('y')} and {t('z')} satisfy {t('x+y+z=9')} and {t('xy+yz+zx=24')}. What is the{' '}
          <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>largest possible value of {t('xyz')}</span>?
        </>
      )}
    </div>
  );
};

const CHOICE_TEX = ['16', '18', '20', '24', '27'];
const ChoiceRow: React.FC<{ start: number; lit?: number[] }> = ({ start, lit }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICE_TEX.map((c, i) => {
        const on = lit && f >= lit[i] && f < lit[i] + 36;
        return (
          <div key={i} style={{ position: 'absolute', left: 900 + i * 195, top: 500, width: 180, height: 120, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, whiteSpace: 'nowrap', background: on ? C.primarySoft : '#fff', borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontWeight: 900,
            ...fadeUp(f, start + i * 4, 10), opacity: ease(f, start + i * 4, 10) }}>
            <span style={{ color: VB, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </>
  );
};

// ---------- number line 0..6 ----------
const NX0 = 300;
const NS = 240;
const nx = (v: number) => NX0 + v * NS;
const NumLine: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  return (
    <>
      <Svg style={{ opacity: o }}>
        <line x1={nx(-0.2)} y1={y} x2={nx(6.2)} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(7).map((i) => <line key={i} x1={nx(i)} y1={y - 14} x2={nx(i)} y2={y + 14} stroke={C.ink} strokeWidth={6} />)}
      </Svg>
      {range(7).map((i) => (
        <div key={i} style={{ position: 'absolute', left: nx(i) - 40, top: y + 20, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>{i}</div>
      ))}
    </>
  );
};

// ---------- Figure 2: graph of f(c) = c^3 - 3c on -2 <= c <= 2 ----------
const gx = (c: number) => 580 + 173 * c;
const gy = (c: number) => 500 - 135 * (c ** 3 - 3 * c);
const CURVE = range(121).map((i) => { const c = -2 + (4 * i) / 120; return `${i ? 'L' : 'M'}${gx(c).toFixed(1)} ${gy(c).toFixed(1)}`; }).join(' ');
const YMAX = gy(-1); // 230
const YMIN = gy(1); // 770

type GraphProps = { o?: number; draw?: number; line?: number; pulse?: number; shade?: number; two?: number };
const Graph: React.FC<GraphProps> = ({ o = 1, draw = 1, line = 1, pulse = INF, shade = 0, two = 0 }) => {
  const f = useCurrentFrame();
  const pr = f >= pulse && f < pulse + 75 ? 1 : 0;
  const r = 16 + (pr ? 7 * Math.sin((f - pulse) / 3) : 0);
  const halo = { paintOrder: 'stroke', stroke: C.bg, strokeWidth: 10, strokeLinejoin: 'round' } as React.CSSProperties;
  const lab = (x: number, y: number, t: string, anchor: 'middle' | 'end' = 'middle') => (
    <text x={x} y={y} textAnchor={anchor} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>{t}</text>
  );
  return (
    <Svg style={{ opacity: o }}>
      <line x1={150} y1={500} x2={1010} y2={500} stroke={C.muted} strokeWidth={4} />
      <line x1={580} y1={130} x2={580} y2={800} stroke={C.muted} strokeWidth={4} />
      <text x={1000} y={455} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>c</text>
      <text x={600} y={172} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>abc</text>
      {[-2, -1, 1, 2].map((c) => <line key={c} x1={gx(c)} y1={488} x2={gx(c)} y2={512} stroke={C.muted} strokeWidth={4} />)}
      {lab(gx(-2) - 14, 466, '−2', 'end')}
      {lab(gx(-1), 466, '−1')}
      {lab(gx(1), 566, '1')}
      {lab(gx(2) + 30, 566, '2')}
      {[-2, 2].map((v) => <line key={v} x1={568} y1={500 - 135 * v} x2={592} y2={500 - 135 * v} stroke={C.muted} strokeWidth={4} />)}
      {lab(556, YMIN + 16, '−2', 'end')}
      {two > 0 && <text x={556} y={YMAX + 56} textAnchor="end" fontSize={48} fontWeight={800} fill={RED} opacity={two} style={halo}>2</text>}
      <g stroke={C.muted} strokeWidth={4} strokeDasharray="12 10">
        <line x1={gx(-2)} y1={200} x2={gx(-2)} y2={800} />
        <line x1={gx(2)} y1={200} x2={gx(2)} y2={800} />
      </g>
      {shade > 0 && <rect x={150} y={130} width={860} height={YMAX - 130} fill={RED} fillOpacity={0.14 * shade} />}
      <path d={CURVE} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {line > 0 && <line x1={150} y1={YMAX} x2={150 + 860 * line} y2={YMAX} stroke={RED} strokeWidth={6} strokeDasharray="16 12" />}
      {line >= 1 && (
        <>
          <circle cx={gx(-1)} cy={YMAX} r={r} fill={pr ? RED : C.ink} />
          <circle cx={gx(2)} cy={YMAX} r={r} fill={pr ? RED : C.ink} />
        </>
      )}
    </Svg>
  );
};

type SC = React.FC<{ scene: Scene }>;

// ====================== scenes ======================
const Intro: SC = ({ scene }) => (
  <>
    <BoxFig
      edges={[wf(scene, 0, 'three edges'), wf(scene, 0, 'three edges') + 14, wf(scene, 0, 'three edges') + 28]}
      faces={[wf(scene, 0, 'three face'), wf(scene, 0, 'three face') + 10, wf(scene, 0, 'three face') + 20]}
      tagAt={[wf(scene, 0, 'nine'), wf(scene, 0, 'twenty four')]}
    />
    <QCard start={at(scene, 1)} />
    <ChoiceRow start={at(scene, 1) + 8} />
    <Chip x={1380} y={690} center start={wf(scene, 1, 'how big')} color={RED} soft>
      <span>volume</span>
      <Tex tex={T`=\,?`} size={50} />
    </Chip>
  </>
);

const Question: SC = ({ scene }) => (
  <>
    <BoxFig start={CONT} />
    <QCard start={CONT} hl={wf(scene, 1, 'largest')} />
    <ChoiceRow start={CONT} lit={[wf(scene, 2, 'sixteen'), wf(scene, 2, 'eighteen'), wf(scene, 2, 'twenty'), wf(scene, 2, 'twenty four'), wf(scene, 2, 'twenty seven')]} />
  </>
);

const Asked: SC = ({ scene }) => (
  <>
    <BoxFig start={CONT} hl={[wf(scene, 0, 'the sum'), wf(scene, 0, 'pair products')]} />
    <QCard start={CONT} />
    <ChoiceRow start={CONT} />
    <Chip x={1380} y={690} center start={wf(scene, 1, 'biggest')} color={RED} soft>
      <span style={{ fontSize: 48, fontWeight: 900 }}>max</span>
      <Tex tex={T`xyz=\,?`} size={50} />
    </Chip>
  </>
);

const Pause: SC = ({ scene }) => (
  <>
    <QCard start={CONT} />
    <ChoiceRow start={CONT} />
    <div style={{ position: 'absolute', inset: 0, transform: 'translate(-200px, 200px) scale(0.8)', transformOrigin: '0 0' }}>
      <BoxFig start={CONT} tags={false} />
    </div>
    <Countdown scene={scene} seconds={5} x={650} y={600} tick={TICK} />
  </>
);

const Shift: SC = ({ scene }) => {
  const nl = at(scene, 1, 0.05);
  const l3 = at(scene, 2, 0);
  const NY = 660;
  const f = useCurrentFrame();
  const avg = wf(scene, 1, 'is three', 1);
  const arrow = (v: number, yy: number, col: string, lab: string, st: number) => {
    const p = ease(f, st, 14);
    return (
      <g opacity={p}>
        <line x1={nx(3)} y1={yy} x2={nx(3 + (v - 3) * p)} y2={yy} stroke={col} strokeWidth={9} strokeLinecap="round" />
        <circle cx={nx(v)} cy={NY} r={13} fill={col} />
        <line x1={nx(v)} y1={yy} x2={nx(v)} y2={NY} stroke={col} strokeWidth={4} strokeDasharray="8 8" />
        <text x={nx((3 + v) / 2)} y={yy - 14} textAnchor="middle" fontSize={50} fontWeight={900} fill={col}>{lab}</text>
      </g>
    );
  };
  const sx = wf(scene, 2, 'three plus', 0, 0);
  const sy = wf(scene, 2, 'three plus', 0, 1);
  const sz = wf(scene, 2, 'three plus', 0, 2);
  const zero = wf(scene, 3, 'must be');
  return (
    <>
      <Card x={190} y={140} w={1540} h={130} start={0} end={l3} color={GA} />
      <EqSplit x={960} y={170} center size={50} end={l3} gap={84} parts={[[T`1+4+4=9\ \checkmark`, wf(scene, 0, 'one four')], [T`4+16+4=24\ \checkmark`, wf(scene, 0, 'both facts')], [T`1\cdot4\cdot4=16`, wf(scene, 0, 'is sixteen', 1)]]} />
      <Chip x={960} y={320} center color={C.amber} soft start={wf(scene, 0, 'the biggest')} end={l3}>biggest?</Chip>
      <NumLine y={NY} start={nl} />
      <Svg>
        {f >= avg && <circle cx={nx(3)} cy={NY} r={20 * pop(f, avg)} fill={C.ink} />}
      </Svg>
      <Label x={nx(3)} y={470} start={avg} end={l3} color={C.ink}>average 3</Label>
      <Eq x={nx(3)} y={540} center start={avg + 6} end={l3} tex={T`9\div3=3`} size={56} />
      <Eq x={420} y={140} center start={sx} tex={`x=3+${A}`} size={60} />
      <Eq x={960} y={140} center start={sy} tex={`y=3+${B}`} size={60} />
      <Eq x={1500} y={140} center start={sz} tex={`z=3+${Cc}`} size={60} />
      <Svg>
        {arrow(4.43, 570, GA, 'a', sx + 8)}
        {arrow(1.07, 500, VB, 'b', sy + 8)}
        {arrow(3.5, 430, OC, 'c', sz + 8)}
      </Svg>
      <EqSplit x={960} y={232} center size={60} end={wf(scene, 3, 'so')} parts={[[T`9+${A}+${B}+${Cc}=9`, wf(scene, 3, 'is nine', 1)]]} />
      <Eq x={960} y={225} center start={zero} tex={T`${A}+${B}+${Cc}=0`} size={64} box={GA} />
    </>
  );
};

const PCOL = { n: 610, a: 690, b: 860, c: 1030, p: 1200 };
const Pairs: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const r2 = wf(scene, 1, 'other two');
  const r3 = wf(scene, 1, 'same way');
  const zero = wf(scene, 2, 'is zero', 1);
  const cell = (x: number, y: number, tex: string, st: number) => <Eq x={x} y={y} start={st} tex={tex} size={56} />;
  const row = (y: number, lhs: string, cells: [number, string][], st: number[]) => (
    <>
      <Eq x={60} y={y} start={st[0]} tex={lhs} size={56} />
      {cells.map(([x, t], i) => <Fragment key={i}>{cell(x, y, t, st[i + 1])}</Fragment>)}
    </>
  );
  return (
    <>
      {row(120, T`(3+${A})(3+${B})=`, [[PCOL.n, '9'], [PCOL.a, `+3${A}`], [PCOL.b, `+3${B}`], [PCOL.p, `+${A}${B}`]],
        [wf(scene, 0, 'three plus a'), wf(scene, 0, 'is nine'), wf(scene, 0, 'three a'), wf(scene, 0, 'three b'), wf(scene, 0, 'a b')])}
      {row(230, T`(3+${B})(3+${Cc})=`, [[PCOL.n, '9'], [PCOL.b, `+3${B}`], [PCOL.c, `+3${Cc}`], [PCOL.p, `+${B}${Cc}`]], [r2, r2, r2, r2, r2])}
      {row(340, T`(3+${Cc})(3+${A})=`, [[PCOL.n, '9'], [PCOL.a, `+3${A}`], [PCOL.c, `+3${Cc}`], [PCOL.p, `+${Cc}${A}`]], [r3, r3, r3, r3, r3])}
      <Svg style={{ opacity: ease(f, wf(scene, 1, 'add all'), 10) }}>
        <line x1={590} y1={448} x2={1620} y2={448} stroke={C.ink} strokeWidth={5} />
      </Svg>
      {cell(PCOL.n, 462, '27', wf(scene, 1, 'twenty seven'))}
      <EqSplit x={690} y={462} size={56} parts={[[f >= zero ? T`+\,\cancel{6(${A}+${B}+${Cc})}` : T`+\,6(${A}+${B}+${Cc})`, wf(scene, 2, 'six')]]} />
      {cell(1120, 462, T`+\,${PAIRS}`, wf(scene, 3, 'new pairs'))}
      <Label x={980} y={560} start={zero} end={at(scene, 3, 0)} size={48} color={C.muted}>{'6 × 0 = 0'}</Label>
      <EqSplit x={960} y={575} center size={60} parts={[[T`27\,+`, wf(scene, 3, 'twenty seven')], [T`(${PAIRS})`, wf(scene, 3, 'new pairs')], [T`=24`, wf(scene, 3, 'twenty four')]]} />
      <Eq x={960} y={700} center start={wf(scene, 3, 'minus three')} tex={T`${PAIRS}=-3`} size={64} box={GA} />
      <Chip x={1330} y={710} start={wf(scene, 3, 'minus three')} color={VB}>new pairs</Chip>
    </>
  );
};

const Product: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const zero = wf(scene, 2, 'zero');
  const struck = f >= zero;
  const eighteen = wf(scene, 3, 'eighteen');
  return (
    <>
      <EqSplit x={960} y={110} center size={56} end={l3} parts={[
        [T`(3+${A})(3+${B})(3+${Cc})=`, wf(scene, 0, 'the product')],
        ['27', wf(scene, 0, 'twenty seven')],
        [struck ? T`+\,\cancel{9(${A}+${B}+${Cc})}` : T`+\,9(${A}+${B}+${Cc})`, wf(scene, 0, 'nine times')],
      ]} />
      <EqSplit x={960} y={235} center size={56} end={l3} parts={[
        [T`+\,3(${PAIRS})`, wf(scene, 1, 'three times')],
        [T`+\,${ABC}`, wf(scene, 1, 'last comes')],
      ]} />
      <Label x={960} y={420} start={wf(scene, 0, 'nine times')} end={at(scene, 2, 0)} size={48} color={C.muted}>one letter, two 3s: 3 × 3 = 9</Label>
      <Label x={960} y={500} start={wf(scene, 1, 'three times')} end={at(scene, 2, 0)} size={48} color={C.muted}>two letters, one 3: 3</Label>
      <Label x={960} y={345} start={zero} end={l3} size={48} color={C.muted}>{'that part is 9 × 0 = 0'}</Label>
      <Eq x={960} y={430} center start={wf(scene, 2, 'minus three')} end={l3} tex={T`${PAIRS}=-3`} size={60} />
      <EqSplit x={960} y={550} center size={60} end={l3} parts={[[T`3\cdot(-3)`, wf(scene, 2, 'three times')], [T`=-9`, wf(scene, 2, 'minus nine')]]} />
      <Eq x={960} y={480} center start={l3 + 2} end={eighteen} tex={T`27-9+${ABC}`} size={64} />
      <Eq x={960} y={290} center start={eighteen} tex={T`xyz=18+${ABC}`} size={132} color={GA} />
      <Eq x={960} y={480} center start={eighteen} tex={T`27-9+${ABC}`} size={64} />
      <Chip x={960} y={620} center color={VB} start={wf(scene, 3, 'how big')}>how big can abc get?</Chip>
      <Snd from={at(scene, 2, 0)} src={TICK} volume={0.1} />
    </>
  );
};

type Item = [string, string, number];
/** A row of terms, each with a small label under it, and a tail after them. */
const TermRow: React.FC<{ x: number; y: number; items: Item[]; tail: [string, number] }> = ({ x, y, items, tail }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 34, alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
      {items.map(([t, l, s], i) => (
        <div key={i} style={{ textAlign: 'center', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={56} />
          <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1 }}>{l}</div>
        </div>
      ))}
      <div style={{ opacity: ease(f, tail[1], 8) }}><Tex tex={tail[0]} size={56} /></div>
    </div>
  );
};

const Equal: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const NY = 770;
  const l6 = at(scene, 5, 0);
  const two = wf(scene, 5, 'two', 0, 0);
  const five = wf(scene, 5, 'five');
  const p4 = pop(f, two);
  const p5 = pop(f, five);
  const dot = (v: number, yy: number, col: string, p: number) => <circle cx={nx(v)} cy={yy} r={20 * p} fill={col} />;
  return (
    <>
      <EqSplit x={80} y={110} size={56} parts={[[T`${A}=${B}=t,`, wf(scene, 0, 'say a', 1)], [T`${Cc}=-2t`, wf(scene, 0, 'minus two t')]]} gap={30} />
      <TermRow x={80} y={225} items={[[T`t^2`, 'ab', wf(scene, 1, 't squared')], [T`-2t^2`, 'bc', wf(scene, 1, 'minus two t squared')], [T`-2t^2`, 'ca', wf(scene, 1, 'minus two t squared', 0, 1)]]} tail={[T`=-3t^2`, wf(scene, 1, "that's minus")]} />
      <Eq x={80} y={420} start={wf(scene, 2, 'equals minus')} tex={T`-3t^2=-3`} size={56} />
      <EqSplit x={80} y={530} size={56} gap={30} parts={[[T`t^2=1,`, wf(scene, 2, 'is one')], [T`t=1\ \text{or}\ {-1}`, wf(scene, 2, 'and t')]]} />
      <EqSplit x={980} y={110} size={56} gap={20} parts={[[T`t=-1,`, wf(scene, 3, 'take t')], [T`${A}=${B}=-1,`, wf(scene, 3, 'a and b')], [T`${Cc}=2`, wf(scene, 3, 'c is')]]} />
      <EqSplit x={980} y={225} size={56} gap={10} parts={[[T`${ABC}=(-1)(-1)(2)`, wf(scene, 4, 'minus one times')], [T`=2`, wf(scene, 4, "that's two")]]} />
      <NumLine y={NY} start={l6} />
      <Svg>
        {f >= two && (
          <>
            {dot(2, NY, GA, p4)}
            {dot(2, NY - 46, VB, p4)}
          </>
        )}
        {f >= five && dot(5, NY, OC, p5)}
      </Svg>
      <Label x={nx(2) - 66} y={NY - 112} start={two} size={56} color={GA}>x</Label>
      <Label x={nx(2) + 66} y={NY - 112} start={two} size={56} color={VB}>y</Label>
      <Label x={nx(5)} y={NY - 90} start={five} size={56} color={OC}>z</Label>
      <Eq x={980} y={360} start={wf(scene, 5, 'and five', 1)} tex={T`(2,\ 2,\ 5)`} size={64} />
      <EqSplit x={980} y={480} size={60} gap={14} parts={[[T`xyz=18+2`, wf(scene, 5, 'the product')], [T`=20`, wf(scene, 5, 'twenty')]]} />
      <Chip x={1620} y={490} start={wf(scene, 5, 'reach')} color={C.amber} soft>max?</Chip>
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
  const w7 = wf(scene, 6, 'between');
  return (
    <>
      {tile(120, GA, 'a', 'free', 4)}
      {tile(410, VB, 'b', 'free', 8)}
      {tile(700, OC, 'c', 'fixed', wf(scene, 0, 'fix c'))}
      <Label x={560} y={520} start={wf(scene, 0, 'look at')} size={56} color={OC}>fix c, look at a and b</Label>
      <Svg style={{ opacity: ease(f, w7, 12) }}>
        <rect x={250} y={690} width={620} height={26} fill={OC} fillOpacity={0.3} />
        <line x1={150} y1={703} x2={940} y2={703} stroke={C.ink} strokeWidth={6} />
        <circle cx={250} cy={703} r={16} fill={OC} />
        <circle cx={870} cy={703} r={16} fill={OC} />
      </Svg>
      <Label x={250} y={736} start={wf(scene, 6, 'minus two')} size={48} color={OC}>{'−2'}</Label>
      <Label x={870} y={736} start={wf(scene, 6, 'and two', 1)} size={48} color={OC}>{'2'}</Label>
      <Label x={560} y={620} start={w7} size={52} color={C.ink}>c lives here</Label>
      <Eq x={990} y={130} start={wf(scene, 1, 'is minus')} end={l5} tex={T`${A}+${B}=-${Cc}`} size={56} />
      <Eq x={990} y={235} start={wf(scene, 2, 'a b', 0, 0)} end={l5} tex={T`${A}${B}+${Cc}(${A}+${B})=${A}${B}-${Cc}^2=-3`} size={56} />
      <Eq x={990} y={345} start={wf(scene, 3, 'a b is')} end={l5} tex={T`${A}${B}=${Cc}^2-3`} size={58} box={GA} />
      <Eq x={990} y={475} start={wf(scene, 3, 'a b c equals')} end={l5} tex={T`${ABC}=${Cc}^3-3${Cc}`} size={60} box={OC} />
      <Eq x={990} y={130} start={wf(scene, 4, 'squared')} tex={T`(${A}-${B})^2\ge0`} size={60} />
      <Eq x={990} y={240} start={wf(scene, 5, 'that square')} tex={T`(${A}-${B})^2=(${A}+${B})^2-4${A}${B}`} size={56} />
      <Eq x={990} y={340} start={wf(scene, 5, 'twelve')} tex={T`=${Cc}^2-4(${Cc}^2-3)=12-3${Cc}^2`} size={56} />
      <Eq x={990} y={450} start={wf(scene, 5, 'at most')} tex={T`${Cc}^2\le 4`} size={60} box={OC} />
      <Eq x={990} y={600} start={w7} tex={T`-2\le ${Cc}\le 2`} size={60} box={OC} />
    </>
  );
};

const GraphScene: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  const draw = ease(f, l1 + 8, Math.max(20, Math.round(scene.lines[0].frames * 0.45)));
  const lineP = ease(f, wf(scene, 0, 'the hump'), 22);
  const pulse = wf(scene, 0, 'same height');
  const shade = ease(f, wf(scene, 4, 'above'), 14);
  const chime = lineEnd(scene, 5);
  return (
    <>
      <Graph draw={draw} line={lineP} pulse={pulse} shade={shade} two={ease(f, wf(scene, 1, 'subtract two', 1), 10)} />
      <Label x={330} y={144} start={wf(scene, 4, 'above')} size={56} color={RED}>never</Label>
      <Eq x={1060} y={150} start={wf(scene, 1, 'subtract')} tex={T`${Cc}^3-3${Cc}-2`} size={60} />
      <Eq x={1060} y={255} start={wf(scene, 2, 'plus one')} tex={T`=\,(${Cc}+1)^2`} size={58} />
      <Eq x={1060} y={360} start={wf(scene, 2, 'minus two')} tex={T`\times\,(${Cc}-2)`} size={58} />
      <Label x={1450} y={265} center={false} start={wf(scene, 3, 'never negative')} size={56} color={OK}>{'≥ 0'}</Label>
      <Label x={1450} y={370} center={false} start={wf(scene, 3, 'never positive')} size={56} color={RED}>{'≤ 0'}</Label>
      <Eq x={1060} y={480} start={wf(scene, 4, 'never goes')} tex={T`${ABC}\le 2`} size={62} box={GA} />
      <EqSplit x={1060} y={610} size={58} gap={16} parts={[[T`\max xyz=18+2`, wf(scene, 5, 'eighteen')], [T`=20`, wf(scene, 5, 'twenty')]]} />
      <Chip x={1060} y={715} start={chime - 6} color={OK}>
        <span>C</span>
        <Tex tex="20" size={50} color="#fff" />
        <span>✓</span>
      </Chip>
      <Snd from={chime} src={CHIME} volume={0.3} />
      <Chip x={810} y={42} start={wf(scene, 6, 'good guess')} color={VB}>guess → proof</Chip>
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
  const lowP = ease(f, wf(scene, 1, 'lowest point'), 14) * (1 - ease(f, aEnd - 6, 6));
  const X = TRAP_X + 40;
  return (
    <>
      <Graph o={0.3} />
      <TrapCard start={4} end={aEnd} title={'\\text{A: }16'}>
        <Eq x={X} y={300} start={wf(scene, 0, 'positive t')} end={aEnd} tex={T`t=1:\ ${A}=${B}=1,\ ${Cc}=-2`} size={56} />
        <Eq x={X} y={420} start={wf(scene, 0, 'four four')} end={aEnd} tex={T`(4,\ 4,\ 1)`} size={60} />
        <Eq x={X} y={540} start={wf(scene, 1, 'lowest point')} end={aEnd} tex={T`${ABC}=-2,\ 18-2=16`} size={58} box={RED} />
      </TrapCard>
      <Svg style={{ opacity: lowP }}>
        <circle cx={gx(-2)} cy={YMIN} r={20} fill={RED} />
        <circle cx={gx(1)} cy={YMIN} r={20} fill={RED} />
        <line x1={340} y1={672} x2={254} y2={748} stroke={RED} strokeWidth={5} />
        <line x1={530} y1={672} x2={728} y2={756} stroke={RED} strokeWidth={5} />
      </Svg>
      <Label x={435} y={602} start={wf(scene, 1, 'smallest')} end={aEnd} size={56} color={RED}>smallest</Label>
      <TrapCard start={aEnd} end={bEnd} title={'\\text{B: }18'}>
        <Eq x={X} y={300} start={wf(scene, 2, 'eighteen')} end={bEnd} tex={T`27-9=18`} size={60} />
        <Eq x={X} y={430} start={wf(scene, 2, 'adding')} end={bEnd} tex={T`\text{forgot }+\,${ABC}`} size={60} color={RED} />
        <Eq x={X} y={560} start={wf(scene, 2, 'but a b c')} end={bEnd} tex={T`${ABC}\ \text{can be }2`} size={60} box={GA} />
      </TrapCard>
      <TrapCard start={bEnd} end={cEnd} title={'\\text{D: }24'}>
        <Eq x={X} y={320} start={wf(scene, 3, 'pair total')} end={cEnd} tex={T`xy+yz+zx=24`} size={60} />
        <Eq x={X} y={470} start={wf(scene, 3, 'not all')} end={cEnd} tex={T`\text{not }xyz`} size={60} box={RED} />
      </TrapCard>
      <TrapCard start={cEnd} title={'\\text{E: }27'}>
        <Eq x={X} y={300} start={wf(scene, 4, 'three times')} tex={T`3\cdot3\cdot3=27`} size={60} />
        <Eq x={X} y={420} start={wf(scene, 4, 'the pairs')} tex={T`\text{pairs: }9+9+9=27`} size={56} />
        <Eq x={X} y={550} start={wf(scene, 4, 'not twenty')} tex={T`27\ne24`} size={60} box={RED} />
      </TrapCard>
    </>
  );
};

const Variant: SC = ({ scene }) => (
  <>
    <QCard start={1} variant top={240} />
    <Chip x={960} y={540} center start={wf(scene, 1, 'largest')} color={RED} soft>
      <span style={{ fontSize: 48, fontWeight: 900 }}>max</span>
      <Tex tex={T`xyz=\,?`} size={50} />
    </Chip>
  </>
);

const Pause2: SC = ({ scene }) => (
  <>
    <QCard start={1} variant />
    <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
  </>
);

const VarAnswer: SC = ({ scene }) => {
  const l6 = at(scene, 5, 0);
  return (
    <>
      <Eq x={80} y={120} start={wf(scene, 0, 'is four', 1)} end={l6} tex={T`12\div3=4`} size={56} />
      <Eq x={80} y={220} start={wf(scene, 0, 'forty eight')} end={l6} tex={T`3\cdot16=48`} size={56} />
      <Eq x={80} y={320} start={wf(scene, 0, 'plus the new')} end={l6} tex={T`48+(${PAIRS})=36`} size={56} />
      <Eq x={80} y={420} start={wf(scene, 1, 'minus twelve')} end={l6} tex={T`${PAIRS}=-12`} size={56} />
      <Eq x={80} y={520} start={wf(scene, 1, 'sixty four')} end={l6} tex={T`xyz=64+4(-12)+${ABC}=64-48+${ABC}`} size={56} />
      <Eq x={80} y={625} start={wf(scene, 2, 'sixteen')} end={l6} tex={T`xyz=16+${ABC}`} size={60} box={GA} />
      <Eq x={980} y={120} start={wf(scene, 2, 'minus three')} end={l6} tex={T`-3t^2=-12,\ t^2=4`} size={56} />
      <Eq x={980} y={220} start={wf(scene, 3, 'take t')} end={l6} tex={T`t=-2:\ ${A}=${B}=-2,\ ${Cc}=4`} size={56} />
      <Eq x={980} y={320} start={wf(scene, 3, 'then a')} end={l6} tex={T`${ABC}=16`} size={60} />
      <Eq x={80} y={770} start={wf(scene, 4, 'c cubed')} end={l6} tex={T`${Cc}^3-12${Cc}-16=(${Cc}+2)^2(${Cc}-4)`} size={56} />
      <Label x={1040} y={780} center={false} start={wf(scene, 4, 'times c')} end={l6} size={48} color={C.muted}>{'c ≤ 4, since 48 − 3c² ≥ 0'}</Label>
      <EqSplit x={960} y={260} center size={110} gap={30} parts={[[ca(T`\max xyz=16+16`), wf(scene, 5, 'largest product')], [ca('=32'), wf(scene, 5, 'thirty')]]} />
      <Eq x={960} y={480} center start={wf(scene, 5, 'and eight', 1)} tex={T`(2,\ 2,\ 8)`} size={90} />
      <Snd from={lineEnd(scene, 5)} src={CHIME} volume={0.3} />
    </>
  );
};

const Recap: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (y: number, st: number, col: string, n: number, text: string, tex: string, size = 56) => (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 190, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${col}`, padding: '20px 40px', display: 'flex', alignItems: 'center', gap: 36, ...fadeUp(f, st) }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: col, color: '#fff', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '84px', flex: 'none' }}>{n}</div>
      <div style={{ fontSize: 50, fontWeight: 800, width: 440, lineHeight: 1.2, flex: 'none' }}>{text}</div>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      {row(130, wf(scene, 0, 'shift'), GA, 1, 'shift by the average', T`x=\text{average}+${A},\ ${A}+${B}+${Cc}=0`)}
      {row(350, wf(scene, 1, 'two equal'), VB, 2, 'two numbers equal', T`\begin{array}{l}\text{largest }20:\ (2,2,5)\\ \text{smallest }16:\ (4,4,1)\end{array}`, 48)}
      {row(570, wf(scene, 2, 'squared factor'), OC, 3, 'a squared factor proves it', T`(${Cc}+1)^2(${Cc}-2)\le 0`)}
      <SignOff start={wf(scene, 2, 'you have')} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shift': Shift,
  'sol1-pairs': Pairs,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the box with x, y, z and two tags. No answer, no choices, no graph.
export const Thumb: React.FC = () => {
  const ox = 110;
  const oy = 150;
  const W = 400;
  const H = 330;
  const D = [90, -66];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Max', <span key="u" style={{ color: RED }}>Volume?</span>]}>
      <svg width={620} height={660} viewBox="0 0 640 680">
        <g transform={`translate(${ox} ${oy})`}>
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
        <text x={355} y={60} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>sum 9</text>
        <text x={355} y={656} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>pairs 24</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
