import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-endless-circles-pizza-slice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const bump = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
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
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, pulse = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p * (1 + 0.1 * bump(f, pulse, 24))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tx: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode }> = ({ x, y, size = 52, fill = C.ink, anchor = 'middle', o = 1, children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={fill} textAnchor={anchor} opacity={o} stroke="#fff" strokeWidth={8} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Dot: React.FC<{ x: number; y: number; c?: string; o?: number; r?: number }> = ({ x, y, c = C.ink, o = 1, r = 9 }) => <circle cx={x} cy={y} r={r} fill={c} opacity={o} />;

// ---------- geometry: tip at the top, 52 px per unit, same scale on both axes ----------
const TX0 = 440, TY0 = 156, RAD = 624;
const SX = 312, SY = 540.4; // the straight sides end at (TX0 ± SX, TY0 + SY)
const rk = (k: number) => 208 / 3 ** (k - 1);
const cyk = (k: number) => TY0 + 2 * rk(k);
const SECTOR = `M${TX0},${TY0} L${TX0 - SX},${TY0 + SY} A${RAD},${RAD} 0 0 0 ${TX0 + SX},${TY0 + SY} Z`;
const YB = TY0 + RAD; // 780, lowest point of the arc
const HW = (y: number) => (y - TY0) * 0.57735; // half width of the 60 degree wedge at screen y
const KW = [5, 2, 1, 1, 1];
/** Where circle k touches the right side. */
const touchR = (k: number): [number, number] => [TX0 + 2 * rk(k) * 0.433, TY0 + 2 * rk(k) * 0.75];

type FigP = {
  s?: number; tx?: number; ty?: number; o?: number;
  n?: number; oneO?: number; restO?: number; hi?: number[]; outHi?: number;
  pizza?: number; shade?: number; hollow?: number; hollowOne?: boolean; red?: number; gaps?: number;
  arcO?: number; ext?: number; l12?: number; lq?: number; l60?: number;
  children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ s = 1, tx = 0, ty = 0, o = 1, n = 5, oneO = 1, restO = 1, hi = [0, 0, 0, 0, 0], outHi = 0, pizza = 0, shade = 0, hollow = 0, hollowOne = false, red = 0, gaps = 0, arcO = 1, ext = 0, l12 = 0, lq = 0, l60 = 0, children }) => {
  const sw = s < 1 ? 1 / s : 1;
  const lx = TX0 - SX - (TX0 - SX - 80) * ext, ly = TY0 + SY + (YB - TY0 - SY) * ext; // left corner, slides to (80, 780)
  const rx = TX0 + SX + (800 - (TX0 + SX)) * ext;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>
        <path d={SECTOR} fill="#fff" fillOpacity={0} />
        {pizza > 0 && (
          <g opacity={pizza}>
            <path d={SECTOR} fill="#ffe9a8" />
            <path d={`M${TX0 - 303},${TY0 + 524.8} A606,606 0 0 0 ${TX0 + 303},${TY0 + 524.8}`} fill="none" stroke="#d99a4e" strokeWidth={38} strokeLinecap="butt" />
          </g>
        )}
        {shade > 0 && <path d={SECTOR} fill={VIO} fillOpacity={0.1 * shade} />}
        {gaps > 0 && <path d={SECTOR} fill={AMB} fillOpacity={0.7 * gaps} />}
        {/* outline: arc (fades to a ghost when the flat side comes), straight sides, flat side */}
        <path d={`M${TX0 - SX},${TY0 + SY} A${RAD},${RAD} 0 0 0 ${TX0 + SX},${TY0 + SY}`} fill="none" stroke={C.ink} strokeWidth={6 * sw} strokeOpacity={arcO} strokeDasharray={arcO < 1 ? `${12 * sw} ${10 * sw}` : undefined} />
        {outHi > 0 && <path d={SECTOR} fill="none" stroke={AMB} strokeOpacity={0.55 * outHi} strokeWidth={16 * sw} strokeLinejoin="round" />}
        <path d={`M${lx},${ly} L${TX0},${TY0} L${rx},${ly}`} fill="none" stroke={C.ink} strokeWidth={6 * sw} strokeLinejoin="round" strokeLinecap="round" />
        {ext > 0 && <line x1={lx} y1={ly} x2={rx} y2={ly} stroke={C.ink} strokeWidth={6 * sw} strokeLinecap="round" />}
        {[1, 2, 3, 4, 5].map((k) => {
          const p = Math.min(1, Math.max(0, n - (k - 1)));
          if (p <= 0) return null;
          const r = rk(k) * (0.7 + 0.3 * p);
          const one = k === 1;
          const col = red > 0 && k >= 2 ? RED : one ? VIO : GRN;
          const holl = (one && hollowOne) || (!one && hollow > 0);
          const op = p * (one ? oneO : restO);
          return (
            <g key={k} opacity={op}>
              {hi[k - 1] > 0 && <circle cx={TX0} cy={cyk(k)} r={r + 6} fill="none" stroke={col} strokeOpacity={0.55 * hi[k - 1]} strokeWidth={Math.max(10, 0.3 * r)} />}
              {red > 0 && k >= 2 && <circle cx={TX0} cy={cyk(k)} r={r + 6} fill="none" stroke={RED} strokeOpacity={0.55 * red} strokeWidth={Math.max(8, 0.3 * r)} />}
              <circle cx={TX0} cy={cyk(k)} r={r} fill={holl ? '#fff' : gaps > 0 ? '#fff' : col} fillOpacity={holl ? 0 : gaps > 0 ? 0.9 : one ? 0.16 : 0.28} stroke={holl ? MET : col} strokeWidth={KW[k - 1] * sw * (holl ? 1.4 : 1)} strokeDasharray={holl ? `${8} ${6}` : undefined} />
            </g>
          );
        })}
        {l12 > 0 && <Tx x={232} y={420} o={l12}>12</Tx>}
        {lq > 0 && <Tx x={232} y={420} o={lq}>?</Tx>}
        {l60 > 0 && (
          <g opacity={l60}>
            <path d={`M${TX0 - 30},${TY0 + 52} A60,60 0 0 0 ${TX0 + 30},${TY0 + 52}`} fill="none" stroke={AMB} strokeWidth={5} />
            <Tx x={392} y={206} anchor="end" fill={AMB}>60°</Tx>
          </g>
        )}
        {children}
      </g>
    </svg>
  );
};

/** Small plain sector with the chain, tip at (x, y), radius R px. */
const MiniSlice: React.FC<{ x: number; y: number; R: number; fill?: string }> = ({ x, y, R, fill }) => {
  const k = R / RAD;
  return (
    <g>
      <path d={`M${x},${y} L${x - SX * k},${y + SY * k} A${R},${R} 0 0 0 ${x + SX * k},${y + SY * k} Z`} fill={fill ?? '#fff'} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {[1, 2, 3, 4].map((j) => <circle key={j} cx={x} cy={y + 2 * rk(j) * k} r={rk(j) * k} fill={j === 1 ? VIO : GRN} fillOpacity={0.3} stroke={j === 1 ? VIO : GRN} strokeWidth={j === 1 ? 4 : 2} />)}
    </g>
  );
};

/** Ruler marks on the middle line, y = guide height, text at the right edge of the figure. */
const Guide: React.FC<{ y: number; label: string; color: string; o: number; x?: number; dot?: boolean }> = ({ y, label, color, o, x = 905, dot = true }) => (
  <g opacity={o}>
    <line x1={TX0} y1={y} x2={880} y2={y} stroke={color} strokeWidth={4} strokeDasharray="10 8" />
    {dot && <Dot x={TX0} y={y} c={color} r={10} />}
    <Tx x={x} y={y + 18} anchor="start" fill={color}>{label}</Tx>
  </g>
);

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[]; start?: number }> = ({ x, y, w, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      A sector has {mk(g(0), 'radius 12')} and {mk(g(1), 'central angle 60°')}. {mk(g(2), 'Circle 1 touches both straight sides and the curved side.')} {mk(g(3), 'Circle 2 touches both straight sides and circle 1, nearer the corner.')} {mk(g(4), 'Each new circle does the same, forever.')} What is the {mk(g(5), 'total area of all the circles')}?
    </div>
  );
};
const CH = [T`16\pi`, T`18\pi`, T`\dfrac{64\pi}{3}`, T`24\pi`, T`\dfrac{81\pi}{2}`];
const Chip1: React.FC<{ i: number; green?: boolean; ring?: number }> = ({ i, green = false, ring = 0 }) => (
  <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : ring > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 10px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * ring})` }}>
    <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={48} color={green ? '#fff' : C.ink} />
    {green ? <span>✓</span> : null}
  </div>
);
/** All five choices, visible from the start; `rings[i]` = frame the choice is read aloud (it pulses then). */
const ChoiceRow: React.FC<{ x: number; y: number; rings?: number[] }> = ({ x, y, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1000, display: 'flex', flexWrap: 'nowrap', gap: 8, alignItems: 'center' }}>
      {CH.map((_, i) => (
        <div key={i} style={{ opacity: ease(f, 2 + i, 8) }}>
          <Chip1 i={i} ring={rings[i] === undefined ? 0 : bump(f, rings[i], 24)} />
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const BIGV = { s: 1.12, tx: 467, ty: -75 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'shrink');
  return (
    <>
      <Fig {...BIGV} pizza={1} hi={[1, 2, 3, 4, 5].map((k) => bump(f, a + 8 * (k - 1), 30))} />
      <Chip x={1450} y={430} start={wf(scene, 1, 'cover')} color={VIO} soft size={60}>covered: ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = ease(f, wf(scene, 2, 'circle one'), 40);
  const e2 = ease(f, wf(scene, 3, 'circle two'), 40);
  const e3 = ease(f, at(scene, 4, 0.3), 100);
  const t1 = wf(scene, 2, 'touches'), t2 = wf(scene, 3, 'touches');
  const p1 = bump(f, t1, 60), p2 = bump(f, t2, 60);
  const pts1 = [touchR(1), [2 * TX0 - touchR(1)[0], touchR(1)[1]], [TX0, YB]];
  const pts2 = [touchR(2), [2 * TX0 - touchR(2)[0], touchR(2)[1]], [TX0, cyk(2) + rk(2)]];
  return (
    <>
      <Fig n={e1 + e2 + 3 * e3} outHi={bump(f, wf(scene, 0, 'sector'), 50)} l12={ease(f, wf(scene, 0, 'twelve'), 10)} l60={ease(f, wf(scene, 1, 'sixty'), 10)}>
        {pts1.map(([x, y], i) => <Dot key={`a${i}`} x={x} y={y} c={AMB} r={9 + 7 * p1} o={f >= t1 ? 1 : 0} />)}
        {pts2.map(([x, y], i) => <Dot key={`b${i}`} x={x} y={y} c={AMB} r={9 + 7 * p2} o={f >= t2 ? 1 : 0} />)}
        <Tx x={TX0} y={cyk(1) + 18} fill={VIO} o={e1}>1</Tx>
        <Tx x={TX0} y={cyk(2) + 18} fill={GRN} o={e2}>2</Tx>
      </Fig>
      <QCard x={880} y={95} w={980} m={[wf(scene, 0, 'radius'), wf(scene, 1, 'central'), wf(scene, 2, 'touches'), wf(scene, 3, 'touches'), wf(scene, 4, 'forever'), wf(scene, 5, 'total')]} start={0} />
      <ChoiceRow x={880} y={640} rings={[wf(scene, 6, 'choice a'), wf(scene, 6, 'choice b'), wf(scene, 6, 'choice c'), wf(scene, 7, 'choice d'), wf(scene, 7, 'choice e')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'one chain');
  const h = (k: number) => bump(f, a + 14 * (k - 1), 36);
  return (
    <>
      <Fig hi={[1, 2, 3, 4, 5].map(h)} shade={ease(f, wf(scene, 1, 'inside'), 14)} l12={1} l60={1}>
        <Tx x={TX0} y={cyk(1) + 18} fill={VIO}>1</Tx>
        <Tx x={TX0} y={cyk(2) + 18} fill={GRN}>2</Tx>
      </Fig>
      <QCard x={880} y={95} w={980} start={-INF} />
      <ChoiceRow x={880} y={575} />
      <Chip x={900} y={730} start={wf(scene, 1, 'fits')} color={VIO} soft>all inside one slice</Chip>
    </>
  );
};

const SmallQ: React.FC = () => (
  <>
    <QCard x={60} y={130} w={1260} />
    <div style={{ position: 'absolute', left: 60, top: 590 }}><ChoiceRow x={0} y={0} /></div>
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.34} tx={1490} ty={55} />
    <SmallQ />
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ---------- sol1-tip ----------
const Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number, d = 10) => ease(f, t, d);
  const fade = 1 - ease(f, wf(scene, 0, 'biggest'), 24);
  const C1 = [TX0, cyk(1)], T1 = touchR(1);
  const tDeg = wf(scene, 1, 'thirty');
  const tRad = wf(scene, 2, 'radius'), tRight = wf(scene, 2, 'right angle');
  const tTri = wf(scene, 3, 'half'), tMir = wf(scene, 3, 'equilateral'), tLong = wf(scene, 3, 'long side'), tShort = wf(scene, 3, 'short side');
  const t2r = wf(scene, 4, 'two radii'), m1 = wf(scene, 5, 'starts'), m3 = wf(scene, 5, 'ends');
  const mir = [2 * T1[0] - C1[0], 2 * T1[1] - C1[1]];
  const mirO = o(tMir) * (1 - ease(f, at(scene, 4, 0.05), 10));
  return (
    <>
      <Fig restO={fade} oneO={1} l12={1} l60={1 - o(tDeg)}>
        <line x1={TX0} y1={TY0} x2={TX0} y2={YB} stroke={MET} strokeWidth={4} strokeDasharray="10 8" opacity={o(wf(scene, 1, 'line'))} />
        <Dot x={C1[0]} y={C1[1]} c={C.ink} o={o(wf(scene, 1, 'center'))} />
        <g opacity={o(tDeg)}>
          <path d={`M${TX0},${TY0 + 70} A70,70 0 0 0 ${TX0 - 35},${TY0 + 60.6}`} fill="none" stroke={AMB} strokeWidth={5} />
          <path d={`M${TX0},${TY0 + 70} A70,70 0 0 1 ${TX0 + 35},${TY0 + 60.6}`} fill="none" stroke={AMB} strokeWidth={5} />
          <Tx x={490} y={214} anchor="start" fill={AMB} o={1 - mirO}>30°</Tx>
          <Tx x={392} y={214} anchor="end" fill={AMB}>30°</Tx>
        </g>
        <line x1={C1[0]} y1={C1[1]} x2={T1[0]} y2={T1[1]} stroke={C.ink} strokeWidth={5} opacity={o(tRad)} />
        <path d={`M${T1[0] - 18 * 0.866},${T1[1] + 18 * 0.5} L${T1[0] - 18 * 0.866 - 18 * 0.5},${T1[1] + 18 * 0.5 - 18 * 0.866} L${T1[0] - 18 * 0.5},${T1[1] - 18 * 0.866}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o(tRight)} />
        <Dot x={T1[0]} y={T1[1]} c={AMB} o={o(tRad)} />
        <polygon points={`${TX0},${TY0} ${C1[0]},${C1[1]} ${T1[0]},${T1[1]}`} fill={AMB} fillOpacity={0.35 * o(tTri)} stroke={AMB} strokeWidth={5} strokeOpacity={o(tTri)} />
        <polygon points={`${TX0},${TY0} ${C1[0]},${C1[1]} ${mir[0]},${mir[1]}`} fill="none" stroke={AMB} strokeWidth={4} strokeDasharray="10 8" opacity={mirO} />
        {[260, 468].map((y) => <line key={y} x1={TX0 - 18} y1={y} x2={TX0 + 18} y2={y} stroke={C.ink} strokeWidth={6} opacity={o(t2r) * (1 - ease(f, m1 - 10, 10))} />)}
      </Fig>
      <Label x={900} y={110} start={tLong} end={t2r - 4} color={AMB} size={56} weight={900}>long side = 2 radii</Label>
      <Label x={900} y={200} start={tShort} end={t2r - 4} color={AMB} size={56} weight={900}>short side = 1 radius</Label>
      <Label x={900} y={250} start={t2r} end={m1 - 6} w={940} size={52} weight={900}>center = 2 radii from the tip</Label>
      <Svg>
        <Tx x={TX0 + 62} y={C1[1] - 62} fill={C.ink} o={o(tRad, 10)}>r</Tx>
        <Guide y={cyk(1) - rk(1)} label="1  starts" color={OK} o={o(m1)} />
        <Guide y={cyk(1)} label="2" color={C.ink} o={o(t2r)} />
        <Guide y={YB} label="3  ends" color={RED} o={o(m3)} />
      </Svg>
    </>
  );
};

// ---------- sol1-big ----------
const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number) => ease(f, t, 10);
  const tCurved = wf(scene, 0, 'curved', 0, 0, 1), t12 = wf(scene, 0, 'twelve');
  const swing = ease(f, wf(scene, 0, 'and'), 36); // angle 30 -> 0 degrees
  const ang = (30 * (1 - swing) * Math.PI) / 180;
  const sx = TX0 + RAD * Math.sin(ang), sy = TY0 + RAD * Math.cos(ang);
  return (
    <>
      <Fig outHi={0} restO={0.3} l12={1} l60={0}>
        <path d={`M${TX0 - SX},${TY0 + SY} A${RAD},${RAD} 0 0 0 ${TX0 + SX},${TY0 + SY}`} fill="none" stroke={AMB} strokeWidth={14} strokeOpacity={0.6 * bump(f, tCurved, 60)} />
        <line x1={TX0} y1={TY0} x2={sx} y2={sy} stroke={AMB} strokeWidth={8} opacity={o(wf(scene, 0, 'and'))} strokeDasharray={swing < 1 ? '14 9' : undefined} />
        <line x1={TX0} y1={TY0} x2={TX0} y2={YB} stroke={AMB} strokeWidth={8} opacity={o(wf(scene, 0, 'is twelve'))} />
        <Tx x={TX0 - 22} y={500} anchor="end" fill={AMB} o={o(t12)}>12</Tx>
        <Dot x={TX0} y={cyk(1) - rk(1)} c={OK} o={1} />
        <Dot x={TX0} y={cyk(1)} c={C.ink} />
        <Dot x={TX0} y={YB} c={RED} />
      </Fig>
      <Svg>
        <Guide y={cyk(1) - rk(1)} label="1" color={OK} o={1} dot={false} />
        <Guide y={cyk(1)} label="2" color={C.ink} o={1} dot={false} />
        <Guide y={YB} label="3" color={RED} o={1} dot={false} />
      </Svg>
      <EqSplit x={1040} y={110} parts={[[T`3r=12`, wf(scene, 1, 'three')]]} size={60} />
      <EqSplit x={1040} y={200} parts={[[T`r=4`, wf(scene, 1, 'four')]]} size={60} lastColor={VIO} />
      <EqSplit x={1040} y={320} parts={[[T`\pi\times4^2`, wf(scene, 2, 'pi')], [T`=16\pi`, wf(scene, 2, 'sixteen')]]} size={60} lastColor={VIO} />
    </>
  );
};

// ---------- sol1-ratio ----------
const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number) => ease(f, t, 10);
  const t2 = wf(scene, 0, 'now');
  const tEnds = wf(scene, 1, 'ends'), tThree = wf(scene, 2, 'three'), tThird = wf(scene, 2, 'one third'), tNin = wf(scene, 3, 'ninth');
  const hop = [0, 1, 2].map((i) => tThird + 16 * i);
  const hi = f < hop[0] ? -1 : f < hop[1] ? 1 : f < hop[2] ? 2 : 3;
  const sm = [cyk(2) - rk(2), cyk(2), cyk(2) + rk(2)]; // 225, 295, 364
  const bg = [cyk(1) - rk(1), cyk(1), cyk(1) + rk(1)]; // 364, 572, 780
  const grid = o(wf(scene, 3, 'one third'));
  return (
    <>
      <Fig n={1 + 4 * ease(f, t2, 40)} l12={0} l60={0} restO={1} hi={[0, hi === 1 ? bump(f, hop[0], 20) : 0, hi === 2 ? bump(f, hop[1], 20) : 0, hi === 3 ? bump(f, hop[2], 20) : 0, 0]}>
        <line x1={TX0} y1={TY0} x2={TX0} y2={YB} stroke={MET} strokeWidth={4} strokeDasharray="10 8" opacity={o(t2)} />
        {sm.map((y, i) => <g key={`s${i}`} opacity={o(wf(scene, 0, 'two') + 6 * i)}><Dot x={TX0} y={y} c={GRN} r={10} /><line x1={290} y1={y} x2={TX0} y2={y} stroke={GRN} strokeWidth={3} strokeDasharray="8 8" /><Tx x={270} y={y + 18} anchor="end" fill={GRN}>{String(i + 1)}</Tx></g>)}
        {f < wf(scene, 3, 'one third') && bg.map((y, i) => <Guide key={`b${i}`} y={y} label={String(i + 1)} color={VIO} o={o(wf(scene, 0, 'two') + 12 + 6 * i)} />)}
        <circle cx={TX0} cy={bg[0]} r={11 + 9 * bump(f, tEnds, 40)} fill="none" stroke={AMB} strokeWidth={6} opacity={o(tEnds)} />
      </Fig>
      <Win from={tEnds} to={tThree - 4}>
        <Chip x={940} y={110} start={tEnds + 2} color={AMB} soft>small ends = big starts</Chip>
      </Win>
      <Win from={tThree - 4} to={wf(scene, 3, 'one third') - 6}>
        <Eq x={940} y={110} start={tThree} tex={T`3\text{ small radii} = 1\text{ big radius}`} size={56} />
        <Eq x={1040} y={230} start={tThird} tex={T`\text{width}\times\dfrac13`} size={64} color={GRN} />
      </Win>
      {hi > 0 && f < wf(scene, 3, 'one third') - 6 && <Eq x={540} y={hi === 1 ? 240 : hi === 2 ? 148 : 100} start={hop[0]} tex={T`\times\dfrac13`} size={56} color={AMB} />}
      <Win from={wf(scene, 3, 'one third') - 6}>
        <EqSplit x={1000} y={110} parts={[[T`\dfrac13\times\dfrac13`, wf(scene, 3, 'one third')], [T`=\dfrac19`, tNin]]} size={60} lastColor={GRN} />
        <Svg>
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={1000 + c * 130} y={290 + r * 130} width={130} height={130} fill={r === 0 && c === 0 ? GRN : '#fff'} fillOpacity={r === 0 && c === 0 ? 0.55 * ease(f, tNin, 10) : 1} stroke={C.ink} strokeWidth={4} opacity={grid} />
          )))}
        </Svg>
        <Label x={1420} y={330} w={440} size={52} color={GRN} start={tNin + 4}>one cell of nine</Label>
      </Win>
    </>
  );
};

// ---------- sol1-sum ----------
const Chain: React.FC<{ tx: number; ty: number; sc: number; sides?: boolean }> = ({ tx, ty, sc, sides = true }) => (
  <g>
    {sides && <path d={`M${tx - 0.57735 * 3 * rk(1) * sc},${ty + 3 * rk(1) * sc} L${tx},${ty} L${tx + 0.57735 * 3 * rk(1) * sc},${ty + 3 * rk(1) * sc}`} fill="none" stroke={C.ink} strokeWidth={Math.max(3, 6 * sc)} strokeLinejoin="round" />}
    {[1, 2, 3, 4, 5].map((k) => <circle key={k} cx={tx} cy={ty + 2 * rk(k) * sc} r={rk(k) * sc} fill={k === 1 ? VIO : GRN} fillOpacity={0.28} stroke={k === 1 ? VIO : GRN} strokeWidth={Math.max(1, 5 * sc / k)} />)}
  </g>
);
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number) => ease(f, t, 10);
  const tCover = wf(scene, 0, 'cover'), tLeft = wf(scene, 0, 'left'), tAgain = wf(scene, 0, 'again'), tNin0 = wf(scene, 0, 'ninth');
  const tOther = wf(scene, 1, 'other'), t8 = wf(scene, 1, 'eight');
  const cell = (i: number) => ease(f, i < 8 ? t8 + 5 * (i / 8) : tOther + 2, 8);
  const slide = ease(f, tCover, 24);
  const cp = ease(f, tAgain - 20, 36);
  const pz = ease(f, at(scene, 4, 0.02), 14);
  const gl = (k: number) => bump(f, tLeft + 8 * k, 30);
  // the six-slice inset
  const CX = 1460, CY = 640, CR = 170;
  const lit = ease(f, wf(scene, 4, 'sixth'), 10);
  const slicePath = (a0: number, a1: number) => {
    const p = (a: number) => [CX + CR * Math.sin(a), CY - CR * Math.cos(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${CX},${CY} L${x0},${y0} A${CR},${CR} 0 0 1 ${x1},${y1} Z`;
  };
  return (
    <>
      <Fig pizza={pz} l12={0} l60={0} restO={1 - ease(f, tAgain + 10, 8) * (1 - ease(f, wf(scene, 1, 'so') - 4, 8))} hi={[0, ...[1, 2, 3, 4].map((k) => (f >= tLeft && f < tAgain + 30 ? gl(k) : 0))]}>
        {/* L0: a card covers circle one, the rest is framed, a 1/3 copy of the chain lands on it */}
        <g opacity={slide * (1 - ease(f, wf(scene, 1, 'so') - 4, 8))}>
          <rect x={TX0 - 220 + (1 - slide) * 700} y={cyk(1) - rk(1) - 4} width={440} height={rk(1) * 2 + 8} rx={30} fill="#fff" fillOpacity={0.96} stroke={VIO} strokeWidth={6} />
          <Tx x={TX0 + (1 - slide) * 700} y={cyk(1) + 18} fill={VIO}>cover it</Tx>
        </g>
        <rect x={TX0 - 98} y={TY0 - 8} width={196} height={rk(1) + 22} rx={14} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={o(tLeft) * (1 - ease(f, wf(scene, 1, 'so') - 4, 8))} />
        <g opacity={ease(f, tAgain - 20, 8) * (1 - ease(f, wf(scene, 1, 'so') - 4, 8))} transform={`translate(${(1 - cp) * 380} ${(1 - cp) * 80})`}>
          <Chain tx={TX0} ty={TY0} sc={1 / 3} sides={false} />
        </g>
      </Fig>
      <Win from={tNin0 - 4} to={wf(scene, 1, 'so') - 4}>
        <Label x={570} y={228} start={tNin0} color={AMB} size={52}>1/9 of the chain</Label>
      </Win>
      <Win from={wf(scene, 1, 'so') - 4} to={wf(scene, 4, 'and') - 2}>
        <Svg>
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={940 + i * 100} y={110} width={100} height={110} fill={i < 8 ? VIO : GRN} fillOpacity={0.45 * cell(i)} stroke={C.ink} strokeWidth={4} opacity={cell(i)} />)}
        </Svg>
        <Label x={1130} y={236} start={t8} color={VIO} size={52}>circle one: 8</Label>
        <Label x={1560} y={236} start={tOther + 2} color={GRN} size={52}>the rest: 1</Label>
        <EqSplit x={940} y={330} parts={[[T`16\pi\div8`, wf(scene, 2, 'sixteen')], [T`=2\pi`, wf(scene, 2, 'two')]]} size={60} lastColor={GRN} />
        <Label x={1752} y={138} start={wf(scene, 2, 'two')} color={C.ink} size={52}>2π</Label>
        <EqSplit x={940} y={460} parts={[[T`9\times2\pi`, wf(scene, 3, 'nine')], [T`=18\pi`, wf(scene, 3, 'eighteen')]]} size={64} lastColor={OK} />
        {f >= wf(scene, 3, 'is b', 1) && <Badge x={1650} y={650} value="B" start={wf(scene, 3, 'is b', 1)} />}
      </Win>
      <Win from={wf(scene, 4, 'and') - 2}>
        <EqSplit x={940} y={100} parts={[[T`\pi\times12^2`, wf(scene, 4, 'whole circle')], [T`=144\pi`, wf(scene, 4, 'pi')]]} size={60} />
        <EqSplit x={940} y={200} parts={[[T`144\pi\div6`, wf(scene, 5, "that's")], [T`=24\pi`, wf(scene, 5, 'twenty-four')]]} size={60} lastColor={AMB} />
        <EqSplit x={940} y={325} parts={[[T`\dfrac{18\pi}{24\pi}`, wf(scene, 5, 'toppings')], [T`=\dfrac34`, wf(scene, 5, 'three quarters')]]} size={60} lastColor={OK} />
        <Svg>
          <g opacity={ease(f, wf(scene, 4, 'whole circle'), 10)}>
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={slicePath((i * Math.PI) / 3, ((i + 1) * Math.PI) / 3)} fill={i === 0 ? '#ffe9a8' : '#fff'} fillOpacity={i === 0 ? 0.25 + 0.75 * lit : 1} stroke={C.ink} strokeWidth={i === 0 ? 6 : 3} strokeOpacity={i === 0 ? 1 : 0.5} />)}
          </g>
        </Svg>
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number) => ease(f, t, 10);
  const tSwap = wf(scene, 0, 'swap'), tStr = wf(scene, 0, 'straight'), tTri = wf(scene, 1, 'equilateral'), tTall = wf(scene, 1, 'twelve');
  const tCut = wf(scene, 2, 'cut'), tThird = wf(scene, 3, 'third'), tTop = wf(scene, 3, 'top piece'), tCopy = wf(scene, 3, 'copy');
  const t9 = wf(scene, 4, 'ninth'), t89 = wf(scene, 4, 'eight');
  const tAgain = wf(scene, 5, 'again'), tAgain2 = wf(scene, 5, 'again', 0, 0, 1), tEach = wf(scene, 5, 'each');
  const cut1 = cyk(2) + rk(2), cut2 = cyk(3) + rk(3), cut3 = cyk(4) + rk(4);
  const ext = ease(f, tStr, 30);
  const slide = ease(f, tCopy, 40);
  const cpx = TX0 + 700 * (1 - slide), cpy = TY0 + 20 * (1 - slide);
  const sl = ease(f, tEach, 40);
  const strips = [
    { y0: cut1, y1: YB, cy: cyk(1), r: rk(1), tx: 1180, sc: 0.5, col: VIO },
    { y0: cut2, y1: cut1, cy: cyk(2), r: rk(2), tx: 1640, sc: 1.5, col: GRN },
  ];
  return (
    <>
      <Fig l12={ease(f, 0, 1) * (1 - o(tSwap))} l60={0} arcO={1 - 0.75 * ease(f, tSwap, 20)} ext={ext} restO={1}>
        <path d={`M${TX0 - HW(cut1)},${cut1} L${TX0 + HW(cut1)},${cut1} L${TX0},${TY0} Z`} fill={AMB} fillOpacity={0.3 * o(tTop)} />
        <line x1={TX0 - HW(YB)} y1={YB} x2={TX0 + HW(YB)} y2={YB} stroke={AMB} strokeWidth={5} strokeDasharray="14 10" opacity={o(tStr) * (1 - o(tTri))} />
        <g opacity={o(tTri)}>
          <Tx x={170} y={760} fill={AMB}>60°</Tx>
          <Tx x={710} y={760} fill={AMB}>60°</Tx>
          <Tx x={392} y={206} anchor="end" fill={AMB}>60°</Tx>
          <line x1={830} y1={TY0} x2={830} y2={YB} stroke={AMB} strokeWidth={6} />
          <line x1={816} y1={TY0} x2={844} y2={TY0} stroke={AMB} strokeWidth={6} />
          <line x1={816} y1={YB} x2={844} y2={YB} stroke={AMB} strokeWidth={6} />
        </g>
        <Tx x={850} y={480} anchor="start" fill={AMB} o={o(tTall)}>12</Tx>
        <g opacity={o(tCut)}>
          <line x1={TX0 - HW(cut1) - 26} y1={cut1} x2={TX0 + HW(cut1) + 26} y2={cut1} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" />
          <Dot x={TX0} y={cut1} c={AMB} r={11} />
        </g>
        <g opacity={o(tThird)}>
          <line x1={TX0 + HW(cut1) + 40} y1={cut1} x2={806} y2={cut1} stroke={MET} strokeWidth={4} strokeDasharray="10 8" />
          {[cut1, cyk(1)].map((y, i) => <line key={i} x1={812} y1={y} x2={848} y2={y} stroke={C.ink} strokeWidth={7} />)}
        </g>
        {f >= tCopy && f < t9 + 10 && (
          <polygon points={`${cpx},${cpy} ${cpx - HW(cut1)},${cpy + (cut1 - TY0)} ${cpx + HW(cut1)},${cpy + (cut1 - TY0)}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinejoin="round" opacity={o(tCopy) * (1 - ease(f, t9 + 4, 8))} />
        )}
        <line x1={TX0 - HW(cut2) - 18} y1={cut2} x2={TX0 + HW(cut2) + 18} y2={cut2} stroke={AMB} strokeWidth={4} strokeDasharray="12 9" opacity={o(tAgain)} />
        <line x1={TX0 - HW(cut3) - 14} y1={cut3} x2={TX0 + HW(cut3) + 14} y2={cut3} stroke={AMB} strokeWidth={4} strokeDasharray="8 6" opacity={o(tAgain2)} />
      </Fig>
      <Win from={tSwap} to={tTri}>
        <Chip x={900} y={200} start={wf(scene, 0, 'straight')} color={AMB} soft>a flat side, here</Chip>
      </Win>
      <Win from={tTri} to={tCut - 4}>
        <Chip x={940} y={200} start={tTri + 4} color={VIO} soft>equilateral triangle</Chip>
      </Win>
      <Win from={tThird} to={wf(scene, 7, 'sixteen') - 4}>
        <EqSplit x={940} y={85} parts={[[T`\text{top piece}=\dfrac19`, t9]]} size={56} />
        <EqSplit x={940} y={243} parts={[[T`\text{bottom strip}=\dfrac89`, t89]]} size={56} lastColor={VIO} />
      </Win>
      <Win from={tEach - 4} to={wf(scene, 7, 'sixteen') - 4}>
        <Svg>
          {strips.map((st, i) => {
            const X = (x: number) => (st.tx + (x - TX0) * st.sc) * sl + x * (1 - sl);
            const Y = (y: number) => (400 + (y - st.y0) * st.sc) * sl + y * (1 - sl);
            const rs = 1 + (st.sc - 1) * sl;
            return (
              <g key={i}>
                <polygon points={`${X(TX0 - HW(st.y0))},${Y(st.y0)} ${X(TX0 + HW(st.y0))},${Y(st.y0)} ${X(TX0 + HW(st.y1))},${Y(st.y1)} ${X(TX0 - HW(st.y1))},${Y(st.y1)}`} fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
                <circle cx={X(TX0)} cy={Y(st.cy)} r={st.r * rs} fill={st.col} fillOpacity={0.28} stroke={st.col} strokeWidth={4} />
              </g>
            );
          })}
        </Svg>
        <Chip x={1180} y={625} start={tEach + 30} color={AMB} soft>same picture</Chip>
      </Win>
      <Win from={wf(scene, 6, 'circle')} to={wf(scene, 7, 'sixteen') - 4}>
        <Label x={940} y={725} w={920} size={52} weight={900} color={VIO} start={wf(scene, 6, 'eight')}>circle one = 8/9 of all the circles</Label>
      </Win>
      <Win from={wf(scene, 7, 'sixteen') - 4} to={wf(scene, 8, 'choose') - 4}>
        <EqSplit x={940} y={250} parts={[[T`16\pi\div8\times9`, wf(scene, 7, 'sixteen')], [T`=18\pi`, wf(scene, 7, 'eighteen')]]} size={64} lastColor={OK} />
      </Win>
      <Win from={wf(scene, 8, 'choose') - 4}>
        <Chip x={960} y={250} start={wf(scene, 8, 'choose')} color={GRN} soft>Solution 1: add the endless chain</Chip>
        <Chip x={960} y={400} start={wf(scene, 8, 'one cut')} color={VIO} soft>Solution 2: cut off a smaller copy</Chip>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = 4, tC = at(scene, 1), tD = at(scene, 2), tE = at(scene, 3), tChk = at(scene, 4);
  const stage = f < tC ? 0 : f < tD ? 1 : f < tE ? 2 : f < tChk ? 3 : 4;
  const wide = wf(scene, 1, 'half'), arE = wf(scene, 1, 'half', 0, 16), eqC = wf(scene, 1, 'wide');
  const tThird = wf(scene, 2, 'one third'), tWid = wf(scene, 2, 'one third', 0, 0, 1), tStr = wf(scene, 2, 'last');
  const tSix = wf(scene, 3, 'six'), tSlice = wf(scene, 4, 'slice');
  const card = (a: number, b: number, letter: string) => (
    <>
      <Card x={900} y={120} w={960} h={520} start={a} end={b} />
      <Label x={940} y={140} size={72} weight={900} color={RED} start={a + 4} end={b}>{letter}</Label>
    </>
  );
  return (
    <>
      <Fig {...(stage === 3 ? { s: 0.65, tx: 154, ty: 55 } : {})} l12={stage === 3 ? 0 : 1} l60={0} hollow={stage === 0 ? 1 : 0} red={stage === 2 ? 0.5 + 0.5 * bump(f, tD + 30, 60) : 0} gaps={stage === 4 ? bump(f, tChk + 8, 60) * 0.8 + 0.2 : 0}>
        {/* a radius-6 circle that touches both sides has its center 12 from the tip */}
        {stage === 3 && <circle cx={TX0} cy={YB} r={312} fill={RED} fillOpacity={0.12} stroke={RED} strokeWidth={8} opacity={ease(f, tSix, 12)} />}
      </Fig>
      {stage === 3 && <Svg><Tx x={290} y={330}>12</Tx></Svg>}
      {/* A */}
      {card(tA, tC, 'A')}
      <EqSplit x={1040} y={150} parts={[[T`16\pi`, tA + 8]]} size={72} />
      <Label x={940} y={290} w={880} size={52} start={wf(scene, 0, 'only')} end={tC}>only circle 1 is counted</Label>
      <Label x={940} y={420} w={880} size={52} start={wf(scene, 0, 'leaves')} end={tC} color={RED}>all the smaller circles are missing</Label>
      {/* C */}
      {card(tC, tD, 'C')}
      <Eq x={1040} y={145} start={tC + 6} end={wide} tex={CH[2]} size={60} />
      <Eq x={1040} y={145} start={wide} end={tD} tex={T`\text{width}\times\dfrac12`} size={60} />
      <Eq x={1450} y={145} start={arE} end={tD} tex={T`\text{area}\times\dfrac14`} size={60} />
      <Label x={940} y={335} size={52} start={arE + 8} end={tD}>circle 1 = 3/4 of the total</Label>
      <Eq x={940} y={440} start={eqC + 8} end={tD} tex={T`16\pi\div3\times4=\dfrac{64\pi}{3}`} size={56} />
      {/* D */}
      {card(tD, tE, 'D')}
      <Eq x={1040} y={150} start={tD + 6} end={tThird} tex={CH[3]} size={72} />
      <Eq x={1040} y={145} start={tThird} end={tE} tex={T`\text{area}\times\dfrac13`} size={60} />
      <Strike x={1030} y={222} w={300} start={tWid} end={tE} />
      <Eq x={1450} y={145} start={tWid} end={tE} tex={T`\text{area}\times\dfrac19`} size={60} color={OK} />
      <Label x={940} y={335} size={52} start={tThird + 8} end={tE}>circle 1 = 2/3 of the total</Label>
      <Eq x={940} y={425} start={tStr} end={tE} tex={T`16\pi\div2\times3=24\pi`} size={56} />
      <Label x={940} y={535} w={880} size={52} start={tWid} end={tE} color={RED}>1/3 is for widths, not areas</Label>
      {/* E */}
      {card(tE, tChk, 'E')}
      <Eq x={1040} y={145} start={tE + 6} end={tSix} tex={CH[4]} size={60} />
      <Label x={1040} y={150} size={52} start={tSix} end={tChk}>first circle: radius 6, area 36π</Label>
      <Eq x={940} y={270} start={tSix + 10} end={tChk} tex={T`36\pi\div8\times9=\dfrac{81\pi}{2}`} size={56} />
      <Label x={940} y={470} w={880} size={52} start={wf(scene, 3, 'half')} end={tChk} color={RED}>it would poke out of the slice!</Label>
      {/* check */}
      <Card x={900} y={120} w={960} h={520} start={tChk} color={OK} />
      <Label x={940} y={150} w={880} size={60} weight={900} start={tSlice} color={AMB}>slice = 24π</Label>
      <Eq x={940} y={270} start={wf(scene, 4, 'twenty-four', 0, 16)} tex={T`\text{total}<24\pi`} size={64} color={OK} />
      <Label x={940} y={420} w={880} size={52} start={wf(scene, 4, 'circles')} color={RED}>D ✗  E ✗  (both too big)</Label>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; h: number; t: number[] }> = ({ x, y, w, h, t }) => (
  <>
    <Card x={x} y={y} w={w} h={h} start={t[0]} color={GRN} />
    <Label x={x + 40} y={y + 30} w={w - 80} size={52} weight={800} start={t[0] + 4}>Another 60° slice, same kind of endless chain.</Label>
    <Label x={x + 40} y={y + 175} w={w - 80} size={56} weight={900} color={VIO} start={t[1]}>All circles together: 72π</Label>
    <Label x={x + 40} y={y + 265} w={w - 80} size={56} weight={900} start={t[2]}>Radius of the slice = ?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig lq={1} l60={1} />
    <VarCard x={900} y={200} w={960} h={400} t={[wf(scene, 0, 'your'), wf(scene, 1, 'seventy-two'), wf(scene, 1, 'what')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig s={0.34} tx={1490} ty={55} />
    <VarCard x={60} y={125} w={1260} h={400} t={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number) => ease(f, t, 10);
  const t8 = wf(scene, 0, 'eight'), t9 = wf(scene, 0, 'total');
  const cell = (i: number) => ease(f, i < 8 ? t8 + 4 * (i / 8) : t9 - 4, 8);
  const tM = wf(scene, 3, 'three');
  const slice = (cx: number, R: number, tt: number, ra: string, ar: string) => (
    <g opacity={o(tt)}>
      <MiniSlice x={cx} y={130} R={R} />
      <Tx x={cx} y={130 + R + 65}>{ra}</Tx>
      <Tx x={cx} y={130 + R + 130} fill={VIO}>{ar}</Tx>
    </g>
  );
  return (
    <>
      <Fig lq={f < tM ? 1 : 0} l60={0} o={1 - ease(f, wf(scene, 4, 'twice') - 12, 8)} />
      <Win from={0} to={wf(scene, 1, 'seventy-two') - 6}>
        <Svg>
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={940 + i * 100} y={110} width={100} height={110} fill={i < 8 ? VIO : GRN} fillOpacity={0.45 * cell(i)} stroke={C.ink} strokeWidth={4} opacity={cell(i)} />)}
        </Svg>
        <Label x={1130} y={236} start={t8 + 6} color={VIO} size={52}>circle one: 8</Label>
        <Label x={1560} y={236} start={t9 - 4} color={GRN} size={52}>the rest: 1</Label>
        <Label x={1200} y={330} start={t9} size={52}>all 9 cells = 72π</Label>
      </Win>
      <Win from={wf(scene, 1, 'seventy-two') - 6} to={wf(scene, 2, 'eight') - 6}>
        <EqSplit x={940} y={110} parts={[[T`72\pi\div9`, wf(scene, 1, 'seventy-two')], [T`=8\pi`, wf(scene, 1, 'eight')]]} size={64} />
        <EqSplit x={940} y={240} parts={[[T`8\times8\pi`, wf(scene, 1, 'times')], [T`=64\pi`, wf(scene, 1, 'sixty-four')]]} size={64} lastColor={VIO} />
      </Win>
      <Win from={wf(scene, 2, 'eight') - 6} to={tM - 6}>
        <EqSplit x={940} y={110} parts={[[T`r^2=64`, wf(scene, 2, 'squared')]]} size={64} />
        <EqSplit x={940} y={240} parts={[[T`r=8`, wf(scene, 2, 'radius eight', 1)]]} size={64} lastColor={VIO} />
      </Win>
      <Win from={tM - 6} to={wf(scene, 4, 'twice') - 4}>
        <EqSplit x={940} y={110} parts={[[T`3\times8`, tM], [T`=24`, wf(scene, 3, 'twenty-four')]]} size={64} lastColor={OK} />
        <Svg>
          <Guide y={cyk(1) - rk(1)} label="1" color={OK} o={o(tM)} />
          <Guide y={cyk(1)} label="2" color={C.ink} o={o(tM + 4)} />
          <Guide y={YB} label="3" color={RED} o={o(tM + 8)} />
        </Svg>
        {f >= wf(scene, 3, 'twenty-four') && <Badge x={1600} y={450} value="24" start={wf(scene, 3, 'twenty-four')} />}
      </Win>
      <Win from={wf(scene, 4, 'twice') - 4}>
        <Svg>
          {slice(400, 230, wf(scene, 4, 'twice'), 'radius 12', '18π')}
          {slice(960, 460, wf(scene, 4, 'radius'), 'radius 24', '72π')}
        </Svg>
        <EqSplit x={1320} y={330} parts={[[T`4\times18\pi`, wf(scene, 4, 'four times', 0, 0, 1)], [T`=72\pi`, wf(scene, 4, 'seventy-two')]]} size={64} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSame = wf(scene, 0, 'same'), tFrac = wf(scene, 0, 'fraction');
  const hq = [rk(2), rk(3), rk(4)].map((r) => TY0 + 2 * r);
  const st = f < tSame + 10 ? 0 : f < tFrac ? 1 : 2;
  return (
    <>
      <Fig l12={0} l60={0} hi={[0, bump(f, tSame, 30), f >= tSame + 10 ? bump(f, tSame + 10, 30) : 0, f >= tFrac ? bump(f, tFrac, 30) : 0, 0]} />
      <Eq x={TX0 + 110} y={hq[st] - 60} start={wf(scene, 0, 'shrink')} end={at(scene, 1)} tex={T`\times\dfrac13`} size={56} color={AMB} />
      <Win from={0} to={at(scene, 1)}>
        <Card x={900} y={190} w={960} h={220} start={wf(scene, 0, 'same', 0, -6, 1)} color={GRN} />
        <Label x={940} y={230} w={880} size={56} weight={900} start={wf(scene, 0, 'same', 0, 0, 1)}>same corner, same fraction every time</Label>
      </Win>
      <Win from={at(scene, 1)} to={at(scene, 2)}>
        <Eq x={940} y={170} start={wf(scene, 1, 'find')} tex={T`\text{length}\times\dfrac13`} size={64} color={GRN} />
        <Eq x={940} y={360} start={wf(scene, 1, 'square')} tex={T`\text{area}\times\left(\dfrac13\right)^2=\dfrac19`} size={64} color={VIO} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-tip': Tip, 'sol1-big': Big, 'sol1-ratio': Ratio, 'sol1-sum': Sum,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pizza slice with all its circles. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Endless', <span key="u" style={{ color: RED }}>toppings!</span>]}>
    <svg width={640} height={640} viewBox="60 120 760 700">
      <path d={SECTOR} fill="#ffe9a8" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d={`M${TX0 - 303},${TY0 + 524.8} A606,606 0 0 0 ${TX0 + 303},${TY0 + 524.8}`} fill="none" stroke="#d99a4e" strokeWidth={38} />
      {[1, 2, 3, 4, 5].map((k) => <circle key={k} cx={TX0} cy={cyk(k)} r={rk(k)} fill={k === 1 ? VIO : GRN} fillOpacity={0.6} stroke={k === 1 ? VIO : GRN} strokeWidth={Math.max(2, 8 / k)} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
