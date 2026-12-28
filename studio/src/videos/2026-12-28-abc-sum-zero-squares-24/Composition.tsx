import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-abc-sum-zero-squares-24';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GA = C.primary; // a
const VB = C.violet; // b
const OC = '#e8820c'; // c
const RED = C.red;
const OK = C.green;

const ca = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const cb = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const cc = (s: string) => T`\textcolor{#e8820c}{${s}}`;
const A = ca('a');
const B = cb('b');
const Cc = cc('c');
const ABC = T`${A}${B}${Cc}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase). */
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

// ---------- Figure 1: number line, markers a, b, c ----------
const nvx = (v: number) => 468 + 76 * v;
const MARKS: [number, string, string][] = [[0.791, 'a', GA], [-3.791, 'b', VB], [3, 'c', OC]]; // a valid triple that is not the best one

const NumLine: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  return (
    <>
      <Svg style={{ opacity: o }}>
        <line x1={nvx(-5.1)} y1={y} x2={nvx(5.1)} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(11).map((i) => <line key={i} x1={nvx(i - 5)} y1={y - 14} x2={nvx(i - 5)} y2={y + 14} stroke={C.ink} strokeWidth={6} />)}
      </Svg>
      <div style={{ position: 'absolute', left: nvx(0) - 40, top: y + 20, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>0</div>
    </>
  );
};

const Dot: React.FC<{ x: number; y: number; col: string; letter: string; start: number; end?: number; lx?: number; ly?: number }> = ({ x, y, col, letter, start, end = INF, lx = 0, ly = 100 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <Svg><circle cx={x} cy={y} r={22 * pop(f, start)} fill={col} /></Svg>
      <Label x={x + lx} y={y - ly} start={start + 2} end={end} size={56} color={col}>{letter}</Label>
    </>
  );
};

const Markers: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <>
    {MARKS.map(([v, l, col], i) => <Dot key={l} x={nvx(v)} y={y} col={col} letter={l} start={start + i * 3} />)}
  </>
);

const Tag: React.FC<{ x: number; y: number; start: number; hl?: number; tex: string }> = ({ x, y, start, hl = INF, tex }) => {
  const f = useCurrentFrame();
  const p = ease(f, hl, 18);
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fu, transform: `translateX(-50%) ${fu.transform}`, padding: '2px 14px', borderRadius: 12,
      backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>
      <Tex tex={tex} size={52} />
    </div>
  );
};
const TAG1 = T`a+b+c=0`;
const TAG2 = T`a^2+b^2+c^2=24`;

// ---------- question card + choices ----------
const QCard: React.FC<{ start: number; hl?: number; variant?: boolean }> = ({ start, hl = INF, variant = false }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}><Tex tex={s} size={52} /></span>;
  const p = ease(f, hl, 18);
  return (
    <div style={{ position: 'absolute', left: 900, top: 106, width: 960, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: 52, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      Real numbers {t('a')}, {t('b')} and {t('c')} satisfy {t('a+b+c=0')} and {t(`a^2+b^2+c^2=${variant ? 96 : 24}`)}. What is{' '}
      <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>
        the largest possible value of {t('abc')}
      </span>
      ?
    </div>
  );
};

const CHOICE_TEX = ['0', '8', '16', '24', '32'];
const CX = [900, 1220, 1540, 900, 1220];
const CY = [500, 500, 500, 660, 660];
const ChoiceRow: React.FC<{ start: number; pulses?: number[] }> = ({ start, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICE_TEX.map((c, i) => {
        const pl = pulses[i] === undefined ? 0 : ease(f, pulses[i], 6) * (1 - ease(f, pulses[i] + 22, 10));
        return (
          <div key={i} style={{ position: 'absolute', left: CX[i], top: CY[i], width: 300, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, whiteSpace: 'nowrap', background: '#fff', borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontWeight: 900,
            border: `5px solid ${pl > 0.05 ? VB : 'transparent'}`, ...fadeUp(f, start + i * 4, 10), opacity: ease(f, start + i * 4, 10), transform: `scale(${1 + 0.06 * pl})` }}>
            <span style={{ color: VB, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </>
  );
};

// ---------- Figure 2: graph of f(c) = c^3 - 12c on [-4, 4] ----------
const gx = (c: number) => 580 + 90 * c;
const gy = (c: number) => 500 - 16 * (c ** 3 - 12 * c); // 16 px per unit of f, 90 px per unit of c
const CURVE = range(161).map((i) => { const c = -4 + (8 * i) / 160; return `${i ? 'L' : 'M'}${gx(c).toFixed(1)} ${gy(c).toFixed(1)}`; }).join(' ');
const HY = 244; // Y of f = 16
const LY = 756; // Y of f = -16

type GraphProps = { draw?: number; line?: number; pulse?: number; shade?: number; ticks?: number; xt?: number };
const Graph: React.FC<GraphProps> = ({ draw = 1, line = 0, pulse = INF, shade = 0, ticks = 0, xt = 0 }) => {
  const f = useCurrentFrame();
  const pr = f >= pulse ? 1 : 0;
  const r = 16 + (pr ? 7 * Math.sin((f - pulse) / 3) : 0);
  const halo = { paintOrder: 'stroke', stroke: C.bg, strokeWidth: 10, strokeLinejoin: 'round' } as React.CSSProperties;
  return (
    <Svg>
      <line x1={150} y1={500} x2={1010} y2={500} stroke={C.muted} strokeWidth={4} />
      <line x1={580} y1={130} x2={580} y2={800} stroke={C.muted} strokeWidth={4} />
      <text x={1000} y={455} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>c</text>
      <text x={600} y={175} fontSize={48} fontWeight={800} fill={C.muted} style={halo}>abc</text>
      <g stroke={C.muted} strokeWidth={4} strokeDasharray="12 10">
        <line x1={gx(-4)} y1={200} x2={gx(-4)} y2={800} />
        <line x1={gx(4)} y1={200} x2={gx(4)} y2={800} />
      </g>
      {ticks > 0 && (
        <g opacity={ticks}>
          <line x1={568} y1={HY} x2={592} y2={HY} stroke={C.muted} strokeWidth={4} />
          <line x1={568} y1={LY} x2={592} y2={LY} stroke={C.muted} strokeWidth={4} />
          <text x={556} y={HY - 8} textAnchor="end" fontSize={48} fontWeight={800} fill={C.muted} style={halo}>16</text>
          <text x={556} y={LY + 44} textAnchor="end" fontSize={48} fontWeight={800} fill={C.muted} style={halo}>−16</text>
        </g>
      )}
      {xt > 0 && (
        <g opacity={xt}>
          {[-2, 2].map((c) => <line key={c} x1={gx(c)} y1={488} x2={gx(c)} y2={512} stroke={C.muted} strokeWidth={4} />)}
          <text x={gx(-2)} y={568} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} style={halo}>−2</text>
          <text x={gx(2)} y={568} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} style={halo}>2</text>
        </g>
      )}
      {shade > 0 && <rect x={150} y={130} width={860} height={HY - 130} fill={RED} fillOpacity={0.14 * shade} />}
      <path d={CURVE} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {line > 0 && <line x1={150} y1={HY} x2={150 + 860 * line} y2={HY} stroke={RED} strokeWidth={6} strokeDasharray="16 12" />}
      {line >= 1 && (
        <>
          <circle cx={gx(-2)} cy={HY} r={r} fill={pr ? RED : C.ink} />
          <circle cx={gx(4)} cy={HY} r={r} fill={pr ? RED : C.ink} />
        </>
      )}
    </Svg>
  );
};

type SC = React.FC<{ scene: Scene }>;

// ====================== scenes ======================
const Intro: SC = ({ scene }) => (
  <>
    <NumLine y={600} start={0} />
    <Markers y={600} start={0} />
    <Tag x={468} y={250} start={wf(scene, 0, 'zero')} tex={TAG1} />
    <Tag x={468} y={325} start={wf(scene, 0, 'twenty')} tex={TAG2} />
    <Tag x={468} y={400} start={wf(scene, 1, 'product')} tex={T`abc=\,?`} />
    <QCard start={at(scene, 1, 0.02)} />
    <ChoiceRow start={at(scene, 1, 0.3)} />
  </>
);

const Question: SC = ({ scene }) => {
  const names = sq(scene, 2, 'zero eight sixteen twenty thirty');
  return (
    <>
      <NumLine y={600} start={1} />
      <Markers y={600} start={1} />
      <Tag x={468} y={250} start={1} tex={TAG1} />
      <Tag x={468} y={325} start={1} tex={TAG2} />
      <QCard start={1} hl={wf(scene, 1, 'largest')} />
      <ChoiceRow start={1} pulses={names} />
    </>
  );
};

const Asked: SC = ({ scene }) => {
  const [z, tw] = sq(scene, 0, 'zero twenty');
  return (
    <>
      <NumLine y={600} start={1} />
      <Markers y={600} start={1} />
      <Tag x={468} y={250} start={1} hl={z - 4} tex={TAG1} />
      <Tag x={468} y={325} start={1} hl={tw - 4} tex={TAG2} />
      <Tag x={468} y={400} start={wf(scene, 1, 'product')} tex={T`abc=\,?`} />
      <QCard start={1} />
      <ChoiceRow start={1} />
      <Chip x={1540} y={690} start={wf(scene, 1, 'biggest')} color={RED} soft>biggest?</Chip>
    </>
  );
};

const Pause: SC = ({ scene }) => (
  <>
    <NumLine y={762} start={1} />
    <Markers y={762} start={1} />
    <QCard start={1} />
    <ChoiceRow start={1} />
    <Countdown scene={scene} seconds={5} x={468} y={400} tick={TICK} />
  </>
);

// signs table
const SIGN_COL = [GA, VB, OC];
const SignRow: React.FC<{ y: number; start: number; signs: string[]; why: string; color: string; strike?: number; tick?: boolean }> = ({ y, start, signs, why, color, strike = INF, tick = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, strike, 12);
  return (
    <>
      <Card x={140} y={y} w={1000} h={120} start={start} color={tick ? OK : C.line} />
      <div style={{ position: 'absolute', left: 190, top: y + 10, display: 'flex', gap: 56, fontSize: 84, fontWeight: 900, lineHeight: '100px', opacity: ease(f, start + 4, 10) }}>
        {signs.map((g, i) => <span key={i} style={{ width: 64, textAlign: 'center', color: SIGN_COL[i] }}>{g === '-' ? '−' : '+'}</span>)}
      </div>
      <Label x={560} y={y + 32} start={strike === INF ? start + 8 : strike} size={52} color={color} center={false}>{why}</Label>
      <Svg style={{ opacity: p > 0 ? 1 : 0 }}>
        <line x1={180} y1={y + 102} x2={180 + 320 * p} y2={y + 102 - 84 * p} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </Svg>
      {tick && <Label x={1090} y={y + 30} start={start + 8} size={64} color={OK}>✓</Label>}
      {!tick && strike !== INF && <Label x={1090} y={y + 30} start={strike} size={64} color={RED}>✗</Label>}
    </>
  );
};

const Signs: SC = ({ scene }) => {
  const [pos, neg] = sq(scene, 1, 'positive negative');
  const one = wf(scene, 2, 'one negative');
  const prod = wf(scene, 2, 'product');
  const two = wf(scene, 2, 'two negatives');
  return (
    <>
      <Eq x={160} y={132} start={wf(scene, 0, 'positive')} tex={T`${ABC}>0`} size={64} />
      <Chip x={620} y={134} start={wf(scene, 0, 'none')} color={VB} soft>no zeros</Chip>
      <Eq x={1240} y={260} start={1} tex={TAG1} size={56} />
      <Eq x={1240} y={355} start={1} tex={TAG2} size={56} />
      <SignRow y={250} start={pos - 6} signs={['+', '+', '+']} why="sum > 0" color={RED} strike={pos + 14} />
      <SignRow y={400} start={neg - 6} signs={['-', '-', '-']} why="sum < 0" color={RED} strike={neg + 14} />
      <SignRow y={550} start={one - 6} signs={['-', '+', '+']} why="product < 0" color={RED} strike={prod + 6} />
      <SignRow y={700} start={two - 6} signs={['-', '-', '+']} why="product > 0" color={OK} tick />
      <Eq x={1200} y={712} start={wf(scene, 2, 'say')} tex={T`${A}<0,\ ${B}<0,\ ${Cc}>0`} size={56} box={GA} />
    </>
  );
};

const Equal: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const NY = 762;
  const NL = at(scene, 0, 0);
  const mAB = wf(scene, 3, 'is minus', 1);
  const mC = wf(scene, 3, 'c is four', 2);
  const d = (p: number, st: number) => (f >= st ? 22 * pop(f, st) : 0) * p;
  return (
    <>
      <EqSplit x={80} y={135} size={56} parts={[[T`${A}=${B}=t`, wf(scene, 0, 'both')], [T`,\ ${Cc}=-2t`, wf(scene, 0, 'c is minus')]]} />
      <EqSplit x={80} y={240} size={56} parts={[[T`t^2+t^2+4t^2`, wf(scene, 1, 't squared')], [T`=6t^2`, wf(scene, 1, 'six')], [T`=24`, wf(scene, 1, 'twenty')]]} />
      <EqSplit x={80} y={345} size={56} parts={[[T`t^2=4`, wf(scene, 2, 'is four', 1)], [T`,\ t=2\text{ or }{-2}`, wf(scene, 2, 't is two', 2)]]} />
      <EqSplit x={980} y={135} size={56} parts={[[T`t=-2`, mAB], [T`,\ ${Cc}=4`, mC]]} />
      <Eq x={980} y={240} start={wf(scene, 4, 'sum')} tex={T`-2-2+4=0`} size={56} />
      <EqSplit x={980} y={345} size={56} parts={[[T`4+4+16`, wf(scene, 4, 'four plus four')], [T`=24`, wf(scene, 4, 'twenty')]]} />
      <EqSplit x={980} y={470} size={60} parts={[[T`${ABC}=(-2)`, sq(scene, 5, 'minus')[0]], [T`(-2)`, sq(scene, 5, 'minus two times minus')[3]], [T`(4)`, sq(scene, 5, 'minus two times minus two times four')[6]], [T`=16`, wf(scene, 5, 'sixteen')]]} />
      <Chip x={980} y={640} start={wf(scene, 5, 'biggest')} color={C.amber} soft>biggest?</Chip>
      <NumLine y={NY} start={NL + 1} />
      <Svg>
        <circle cx={nvx(-2)} cy={NY} r={d(1, mAB)} fill={GA} />
        <circle cx={nvx(-2)} cy={NY - 46} r={d(1, mAB)} fill={VB} />
        <circle cx={nvx(4)} cy={NY} r={d(1, mC)} fill={OC} />
      </Svg>
      <Label x={nvx(-2) - 70} y={NY - 140} start={mAB + 2} size={56} color={GA}>a</Label>
      <Label x={nvx(-2) + 70} y={NY - 140} start={mAB + 2} size={56} color={VB}>b</Label>
      <Label x={nvx(4)} y={NY - 100} start={mC + 2} size={56} color={OC}>c</Label>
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
  const wx = (c: number) => 560 + 100 * c;
  const last4 = wf(scene, 6, 'and four', 1);
  return (
    <>
      {tile(120, GA, 'a', 'free', 4)}
      {tile(410, VB, 'b', 'free', 8)}
      {tile(700, OC, 'c', 'fixed', wf(scene, 0, 'fix'))}
      <Label x={560} y={520} start={wf(scene, 0, 'fix', 0, 14)} size={56} color={OC}>fix c, look at a and b</Label>
      <Svg style={{ opacity: ease(f, w7, 12) }}>
        <rect x={wx(-4)} y={690} width={800} height={26} fill={OC} fillOpacity={0.3} />
        <line x1={110} y1={703} x2={1010} y2={703} stroke={C.ink} strokeWidth={6} />
        <circle cx={wx(-4)} cy={703} r={16} fill={OC} />
        <circle cx={wx(4)} cy={703} r={16} fill={OC} />
      </Svg>
      <Label x={wx(-4)} y={740} start={wf(scene, 6, 'minus')} size={48} color={OC}>−4</Label>
      <Label x={wx(4)} y={740} start={last4} size={48} color={OC}>4</Label>
      <Label x={560} y={620} start={w7} size={52} color={C.ink}>c lives here</Label>
      {/* right panel, rows to L4 */}
      <Eq x={1060} y={130} start={wf(scene, 1, 'a plus b')} end={l5} tex={T`${A}+${B}=-${Cc}`} size={56} />
      <Eq x={1060} y={225} start={wf(scene, 1, 'a squared')} end={l5} tex={T`${A}^2+${B}^2=24-${Cc}^2`} size={56} />
      <Eq x={1060} y={330} start={wf(scene, 2, 'twice')} end={l5} tex={T`2${A}${B}=(${A}+${B})^2-(${A}^2+${B}^2)`} size={56} />
      <Eq x={1060} y={420} start={wf(scene, 2, 'minus')} end={l5} tex={T`=${Cc}^2-(24-${Cc}^2)=2${Cc}^2-24`} size={56} />
      <Eq x={1060} y={520} start={wf(scene, 2, 'c squared')} end={l5} tex={T`${A}${B}=${Cc}^2-12`} size={58} box={GA} />
      <Eq x={1060} y={650} start={wf(scene, 3, 'a b c')} end={l5} tex={T`${ABC}=${Cc}^3-12${Cc}`} size={60} box={OC} />
      {/* rows L4..L6 */}
      <Eq x={1060} y={130} start={wf(scene, 4, 'a minus b')} tex={T`(${A}-${B})^2\ge0`} size={60} />
      <Eq x={1060} y={240} start={wf(scene, 5, 'works out')} tex={T`(${A}-${B})^2=(${A}+${B})^2-4${A}${B}`} size={56} />
      <Eq x={1060} y={330} start={wf(scene, 5, 'forty', 0, -6)} tex={T`=${Cc}^2-4(${Cc}^2-12)`} size={56} />
      <EqSplit x={1060} y={420} size={56} parts={[[T`=48-3${Cc}^2`, wf(scene, 5, 'forty')], [T`\ge0`, wf(scene, 5, 'so c')]]} />
      <Eq x={1060} y={530} start={wf(scene, 5, 'sixteen')} tex={T`${Cc}^2\le16`} size={60} box={OC} />
      <EqSplit x={1060} y={660} size={56} parts={[[T`-4\le`, wf(scene, 6, 'minus')], [T`${Cc}\le`, wf(scene, 6, 'and')], [T`4`, last4]]} />
      <Label x={1060} y={780} start={last4 + 4} size={52} color={C.muted} center={false}>so c lives in the window</Label>
    </>
  );
};

const GraphScene: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  const draw = ease(f, l1 + 8, Math.max(20, Math.round(scene.lines[0].frames * 0.45)));
  const same = wf(scene, 0, 'same height');
  const lineP = ease(f, same - 8, 22);
  const l5 = at(scene, 5, 0);
  const endC = lineEnd(scene, 5);
  const [gAbove] = sq(scene, 5, 'above');
  const tickP = ease(f, wf(scene, 1, 'sixteen') - 4, 10);
  const struck = f >= wf(scene, 3, 'cancel');
  return (
    <>
      <Graph draw={draw} line={lineP} pulse={same + 12} shade={ease(f, gAbove, 14)} ticks={tickP} xt={ease(f, wf(scene, 2, 'plus'), 10)} />
      <Label x={gx(-4)} y={800} start={l1 + 20} size={48} color={C.muted}>−4</Label>
      <Label x={gx(4)} y={800} start={l1 + 20} size={48} color={C.muted}>4</Label>
      <Label x={gx(-2)} y={150} start={wf(scene, 2, 'plus', 0, 4)} end={l5} size={52} color={RED}>touches</Label>
      <Label x={gx(4)} y={150} start={wf(scene, 2, 'minus')} end={l5} size={52} color={RED}>meets</Label>
      {/* right panel */}
      <Eq x={1060} y={140} start={wf(scene, 1, 'subtract')} tex={T`${Cc}^3-12${Cc}-16`} size={58} />
      <Eq x={1060} y={235} start={wf(scene, 2, 'plus')} tex={T`=\,(${Cc}+2)^2`} size={58} />
      <Eq x={1060} y={330} start={wf(scene, 2, 'minus')} tex={T`\times\,(${Cc}-4)`} size={58} />
      <Label x={1440} y={238} center={false} start={wf(scene, 4, 'never')} size={56} color={OK}>≥ 0</Label>
      <Label x={1440} y={333} center={false} start={wf(scene, 4, 'never', 0, 0, 1)} size={56} color={RED}>≤ 0</Label>
      <Eq x={1060} y={450} end={l5} start={wf(scene, 3, 'multiply')} tex={T`(${Cc}^2+4${Cc}+4)(${Cc}-4)`} size={56} />
      <Eq x={1060} y={535} end={l5} start={wf(scene, 3, 'c squared')} tex={struck ? T`=${Cc}^3\;\cancel{-4${Cc}^2}\;\cancel{+4${Cc}^2}` : T`=${Cc}^3\;{-4${Cc}^2}\;{+4${Cc}^2}`} size={56} />
      <Eq x={1060} y={620} end={l5} start={wf(scene, 3, 'terms')} tex={T`\quad-16${Cc}+4${Cc}-16`} size={56} />
      <Eq x={1060} y={705} end={l5} start={wf(scene, 3, 'matches')} tex={T`=${Cc}^3-12${Cc}-16\ \checkmark`} size={56} />
      <EqSplit x={1060} y={480} size={62} parts={[[T`${ABC}\le`, wf(scene, 5, 'a b c')], [T`16`, wf(scene, 5, 'sixteen')]]} />
      <Chip x={1060} y={620} start={wf(scene, 5, 'choice')} color={OK}>
        <span>C</span>
        <Tex tex="16" size={50} color="#fff" />
        <span>✓</span>
      </Chip>
      <Snd from={endC} src={CHIME} volume={0.3} />
      <Chip x={1060} y={735} start={wf(scene, 6, 'good guess')} color={VB}>good guess → proof</Chip>
    </>
  );
};

// sol3: the no-graph proof
const Proof: SC = ({ scene }) => {
  const l3 = at(scene, 3, 0);
  const [, pp, , qq] = sq(scene, 0, 'minus p minus q');
  const endC = lineEnd(scene, 6);
  return (
    <>
      {/* L0-L2 */}
      <Eq x={1240} y={130} start={1} end={l3} tex={TAG1} size={56} />
      <Eq x={1240} y={225} start={1} end={l3} tex={TAG2} size={56} />
      <EqSplit x={120} y={130} end={l3} size={56} parts={[[T`${A}=-p`, pp], [T`,\ ${B}=-q`, qq], [T`,\ p,q>0`, qq + 8]]} />
      <Eq x={120} y={240} end={l3} start={wf(scene, 1, 'c is p')} tex={T`${Cc}=p+q`} size={56} />
      <Eq x={120} y={350} end={l3} start={wf(scene, 1, 'product')} tex={T`${ABC}=(-p)(-q)${Cc}=pq\cdot${Cc}`} size={56} />
      <Eq x={120} y={470} end={l3} start={wf(scene, 2, 'put')} tex={T`p^2+q^2+(p+q)^2=24`} size={56} />
      <Eq x={120} y={570} end={l3} start={wf(scene, 2, 'cut')} tex={T`2p^2+2q^2+2pq=24`} size={56} />
      <Eq x={120} y={670} end={l3} start={wf(scene, 2, 'twelve')} tex={T`p^2+q^2+pq=12`} size={60} box={GA} />
      {/* reference column from L3 */}
      <Eq x={80} y={130} start={l3 + 2} tex={T`${Cc}=p+q`} size={56} />
      <Eq x={80} y={230} start={l3 + 4} tex={T`${ABC}=pq\cdot${Cc}`} size={56} />
      <Eq x={80} y={330} start={l3 + 6} tex={T`p^2+q^2+pq=12`} size={56} />
      {/* L3 */}
      <Eq x={760} y={120} start={wf(scene, 3, 'p minus q')} tex={T`(p-q)^2\ge0`} size={56} />
      <Eq x={760} y={215} start={wf(scene, 3, 'at least')} tex={T`p^2+q^2\ge2pq`} size={56} />
      {/* L4 */}
      <Eq x={760} y={320} start={wf(scene, 4, 'three')} tex={T`3pq\le p^2+q^2+pq=12`} size={56} />
      <Eq x={760} y={415} start={wf(scene, 4, 'at most four', 2)} tex={T`pq\le4`} size={60} box={GA} />
      {/* L5 */}
      <EqSplit x={760} y={560} size={56} parts={[[T`${Cc}^2=p^2+2pq+q^2=12+pq`, wf(scene, 5, 'c squared')], [T`\le16`, wf(scene, 5, 'sixteen')]]} />
      <Eq x={760} y={660} start={wf(scene, 5, 'at most four', 2)} tex={T`${Cc}\le4`} size={60} box={OC} />
      {/* L6 */}
      <EqSplit x={80} y={480} size={56} parts={[[T`pq\cdot${Cc}\le4\times4`, wf(scene, 6, 'four times')], [T`=16`, wf(scene, 6, 'sixteen')]]} />
      <Eq x={80} y={610} start={wf(scene, 6, 'both')} tex={T`p=q=2`} size={64} box={OK} />
      <Snd from={endC} src={CHIME} volume={0.3} />
    </>
  );
};

// ---------- traps ----------
const TRAP_X = 530;
const TRAP_W = 860;
const TrapCard: React.FC<{ start: number; end?: number; title: string; children: React.ReactNode }> = ({ start, end = INF, title, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <Card x={TRAP_X} y={130} w={TRAP_W} h={650} start={start} end={end} />
      <div style={{ position: 'absolute', left: TRAP_X + 30, top: 156, opacity: ease(f, start + 4, 10) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 900, color: RED }}>
        <span style={{ fontSize: 48 }}>✗</span>
        <Tex tex={title} size={52} color={RED} />
      </div>
      {children}
    </>
  );
};

const Traps: SC = ({ scene }) => {
  const aEnd = at(scene, 1, 0);
  const bEnd = at(scene, 3, 0);
  const dEnd = at(scene, 4, 0);
  const X = TRAP_X + 40;
  return (
    <>
      <TrapCard start={4} end={aEnd} title={T`\text{A: }0`}>
        <Eq x={X} y={290} start={wf(scene, 0, 'one number')} end={aEnd} tex={T`0+\sqrt{12}-\sqrt{12}=0`} size={56} />
        <Eq x={X} y={410} start={wf(scene, 0, 'can happen')} end={aEnd} tex={T`0+12+12=24`} size={56} />
        <Eq x={X} y={540} start={wf(scene, 0, 'happen', 0, 20)} end={aEnd} tex={T`${ABC}=0`} size={64} box={RED} />
        <Eq x={X + 350} y={552} start={wf(scene, 0, 'sixteen')} end={aEnd} tex={T`<16`} size={64} />
      </TrapCard>
      <TrapCard start={aEnd} end={bEnd} title={T`\text{B: }8`}>
        <Eq x={X} y={290} start={wf(scene, 1, 'minus two')} end={bEnd} tex={T`(-2)(-2)(2)=8`} size={56} />
        <Eq x={X} y={420} start={wf(scene, 2, 'add up')} end={bEnd} tex={T`-2-2+2=-2\neq0`} size={56} />
        <Eq x={X} y={560} start={wf(scene, 2, 'twice')} end={bEnd} tex={T`${Cc}=4`} size={64} box={GA} />
      </TrapCard>
      <TrapCard start={bEnd} end={dEnd} title={T`\text{D: }24`}>
        <Eq x={X} y={300} start={wf(scene, 3, 'copying')} end={dEnd} tex={T`24=${A}^2+${B}^2+${Cc}^2`} size={56} />
        <Eq x={X} y={430} start={wf(scene, 3, 'the squares')} end={dEnd} tex={T`\text{not }${ABC}`} size={60} box={RED} />
        <Eq x={X} y={600} start={wf(scene, 3, 'the product', 0, -6)} end={dEnd} tex={T`\text{top}=16`} size={60} />
      </TrapCard>
      <TrapCard start={dEnd} title={T`\text{E: }32`}>
        <Eq x={X} y={250} start={wf(scene, 4, 'from')} tex={T`(-2,-2,4)`} size={56} />
        <Eq x={X} y={335} start={wf(scene, 4, 'four times')} tex={T`4\times8=32`} size={56} />
        <Eq x={X} y={420} start={wf(scene, 4, 'a squared')} tex={T`${A}^2+${B}^2=8`} size={56} />
        <Eq x={X} y={515} start={wf(scene, 5, 'a times b')} tex={T`${A}${B}=4`} size={56} />
        <Eq x={X} y={610} start={wf(scene, 5, 'just')} tex={T`${Cc}\cdot${A}${B}=4\times4=16`} size={60} box={GA} />
      </TrapCard>
    </>
  );
};

const Variant: SC = ({ scene }) => (
  <>
    <Tag x={468} y={300} start={1} hl={wf(scene, 0, 'zero')} tex={T`a+b+c=0`} />
    <Tag x={468} y={400} start={1} hl={wf(scene, 0, 'ninety')} tex={T`a^2+b^2+c^2=96`} />
    <QCard start={1} hl={wf(scene, 1, 'largest')} variant />
    <Chip x={900} y={530} start={wf(scene, 1, 'largest')} color={RED} soft>
      <span>biggest</span>
      <Tex tex={T`abc=\,?`} size={50} />
    </Chip>
  </>
);

const Pause2: SC = ({ scene }) => (
  <>
    <QCard start={1} variant />
    <Countdown scene={scene} seconds={5} x={468} y={440} tick={TICK} />
  </>
);

const VarAnswer: SC = ({ scene }) => {
  const l5 = wf(scene, 4, 'largest');
  const big = wf(scene, 4, 'one hundred');
  return (
    <>
      <Eq x={120} y={130} start={wf(scene, 0, 'make')} end={l5} tex={T`${A}=${B}=t,\ ${Cc}=-2t`} size={56} />
      <EqSplit x={120} y={230} end={l5} size={56} parts={[[T`6t^2`, wf(scene, 1, 'six')], [T`=96`, wf(scene, 1, 'ninety')]]} />
      <EqSplit x={120} y={330} end={l5} size={56} parts={[[T`t^2=16`, wf(scene, 1, 'is sixteen', 1)], [T`,\ t=-4`, wf(scene, 1, 'minus four')]]} />
      <Eq x={120} y={440} start={wf(scene, 2, 'c is eight', 2)} end={l5} tex={T`${Cc}=8`} size={56} />
      <EqSplit x={120} y={700} end={l5} size={56} parts={[[T`${ABC}=(-4)(-4)(8)`, wf(scene, 2, 'product')], [T`=16\times8`, wf(scene, 2, 'sixteen')], [T`=128`, wf(scene, 2, 'one hundred')]]} />
      <Eq x={1000} y={130} start={wf(scene, 3, 'same')} end={l5} tex={T`${A}${B}=${Cc}^2-48`} size={56} />
      <Eq x={1000} y={230} start={wf(scene, 3, 'subtract')} end={l5} tex={T`${Cc}^3-48${Cc}-128`} size={56} />
      <Eq x={1000} y={320} start={wf(scene, 3, 'plus')} end={l5} tex={T`=(${Cc}+4)^2(${Cc}-8)`} size={56} />
      <Eq x={1000} y={450} start={wf(scene, 4, 'here')} end={l5} tex={T`(${A}-${B})^2=192-3${Cc}^2\ge0`} size={56} />
      <Eq x={1000} y={560} start={wf(scene, 4, 'at most')} end={l5} tex={T`${Cc}^2\le64,\ ${Cc}\le8`} size={56} box={OC} />
      <Eq x={960} y={260} center start={big} tex={T`\max${ABC}=128`} size={130} color={GA} />
      <Eq x={960} y={480} center start={big + 8} tex={T`(-4,\ -4,\ 8)`} size={90} />
      <Snd from={lineEnd(scene, 2)} src={CHIME} volume={0.3} />
      <Snd from={lineEnd(scene, 4)} src={CHIME} volume={0.3} />
    </>
  );
};

const Recap: SC = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (y: number, st: number, col: string, n: number, text: string, tex: string) => (
    <div style={{ position: 'absolute', left: 140, top: y, width: 1640, height: 190, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${col}`, padding: '20px 40px', display: 'flex', alignItems: 'center', gap: 36, ...fadeUp(f, st) }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: col, color: '#fff', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '84px', flex: 'none' }}>{n}</div>
      <div style={{ fontSize: 50, fontWeight: 800, width: 500, lineHeight: 1.2, flex: 'none' }}>{text}</div>
      <Tex tex={tex} size={56} />
    </div>
  );
  return (
    <>
      {row(130, at(scene, 0, 0.05), GA, 1, 'fix c, use sum and product', T`${A}+${B}=-${Cc},\ ${A}${B}=${Cc}^2-12`)}
      {row(350, at(scene, 1, 0.05), VB, 2, 'a square is never negative', T`(${A}-${B})^2\ge0\ \Rightarrow\ -4\le${Cc}\le4`)}
      {row(570, at(scene, 2, 0.05), OC, 3, 'a squared factor proves it', T`(${Cc}+2)^2(${Cc}-4)\le0`)}
      <SignOff start={wf(scene, 2, 'happy', 0, -4)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-signs': Signs,
  'sol1-equal': Equal,
  'sol2-fix': Fix,
  'sol2-graph': GraphScene,
  sol3: Proof,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the number line with the markers a, b, c. No values, no answer, no choices, no graph.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Max', <span key="u" style={{ color: RED }}>Product?</span>]}>
    <svg width={640} height={560} viewBox="0 0 640 560">
      <line x1={20} y1={340} x2={620} y2={340} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      {range(11).map((i) => <line key={i} x1={40 + i * 56} y1={320} x2={40 + i * 56} y2={360} stroke={C.ink} strokeWidth={8} />)}
      {MARKS.map(([v, l, col]) => (
        <g key={l}>
          <circle cx={320 + 56 * v} cy={340} r={30} fill={col} />
          <text x={320 + 56 * v} y={250} textAnchor="middle" fontSize={120} fontWeight={900} fill={col}>{l}</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
