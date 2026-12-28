import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  AMBER, AnsChip, ArcAt, AWAY_A, AWAY_B, Chip, Fig, FULL, GF, GREEN, Lbl, LENS, MAIN, MiniCut, NEVER, ORANGE, OK, PURP, PX, R, RED, RightMark, SCLIP, Seg,
  SLUG, SMALL, Tag, Ticks, TICK, VAR, VVIEW, ZOOM, geo, mixView, pulse, type G, type V,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const BLUEFILL = 'rgba(60,131,246,0.26)';
const T = String.raw;

// ---------- word timing (words.json) ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws when it isn't spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const WW = (s: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth);

// ---------- shared pieces ----------

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Parts: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x = PX, y, parts, size = 56, color = C.ink, end = NEVER }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, st], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

/** The labels of the bank-style figure: radii drawn away from the crossing points, the centers dashed, P and Q named. */
const AwayLabels: React.FC<{ g: G; a: number; b: number; d: number; ta: string; tb: string; td: string; pq?: number; glow?: [number, number, number]; offA?: number; dOff?: number }> = ({ g, a, b, d, ta, tb, td, pq = 0, glow = [0, 0, 0], offA = 76, dOff = 0 }) => {
  const ma: V = [g.A[0] + (AWAY_A[0] * g.R) / 2, g.A[1] + (AWAY_A[1] * g.R) / 2];
  const mb: V = [g.B[0] + (AWAY_B[0] * g.r) / 2, g.B[1] + (AWAY_B[1] * g.r) / 2];
  return (
    <>
      <Lbl x={ma[0] - 0.866 * offA} y={ma[1] + 0.5 * offA} tex={ta} size={56 + 14 * glow[0]} op={a} color={glow[0] > 0.3 ? GREEN : C.ink} />
      <Lbl x={mb[0] + 0.8 * 56} y={mb[1] + 0.6 * 56} tex={tb} size={56 + 14 * glow[1]} op={b} color={glow[1] > 0.3 ? PURP : C.ink} />
      <Lbl x={(g.A[0] + g.B[0]) / 2 + dOff} y={g.A[1] + 62} tex={td} size={56 + 14 * glow[2]} op={d} color={glow[2] > 0.3 ? C.red : C.ink} />
      <Lbl x={g.A[0] - 36} y={g.A[1] + 40} tex="P" size={56} op={pq} color={GREEN} halo={false} />
      <Lbl x={g.B[0] + 40} y={g.B[1] + 40} tex="Q" size={56} op={pq} color={PURP} halo={false} />
    </>
  );
};

const CH = ['10\\pi/3-4\\sqrt3', '10\\pi/3-2\\sqrt3', '14\\pi/3-4\\sqrt3', '16\\pi/3-4\\sqrt3', '14\\pi/3-2\\sqrt3'];
const PROMPT = 'Circle P has radius 2√3 and circle Q has radius 2. Their centers are 4 apart. What is the area of the shaded region inside both circles?';

const cardStyle: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: 48, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', boxSizing: 'border-box' };

const ChoiceChip: React.FC<{ i: number; x: number; y: number; w: number; t?: number }> = ({ i, x, y, w, t = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', background: t > 0.5 ? 'rgba(12,194,129,0.12)' : C.card, border: `5px solid ${t > 0.5 ? GREEN : 'transparent'}`, borderRadius: 22, opacity: 0.45 + 0.55 * t, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={48} />
  </div>
);

/** Question card + the five choices in the right panel (two columns). `lit` = frames at which each choice lights up (none: all shown plainly). */
const QPanel: React.FC<{ lit?: number[]; show?: number }> = ({ lit, show = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: show }}>
      <div style={{ ...cardStyle, left: PX - 20, top: 120, width: 920 }}>{PROMPT}</div>
      {CH.map((_, i) => <ChoiceChip key={i} i={i} x={PX - 20 + (i % 2) * 465} y={430 + Math.floor(i / 2) * 98} w={455} t={lit ? ease(f, lit[i], 10) : 1} />)}
    </div>
  );
};

/** Pause layout: question bar on top, small figure left, choices in a column, countdown right. */
const PausePanel: React.FC = () => (
  <>
    <div style={{ ...cardStyle, left: 40, top: 122, width: 1840 }}>{PROMPT}</div>
    {CH.map((_, i) => <ChoiceChip key={i} i={i} x={820} y={296 + i * 96} w={560} />)}
  </>
);

// ---------- intro ----------

const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const tr = ease(f, w(0, 'no straight'), 44) * (1 - ease(f, at(s, 1, 0), 12));
  return (
    <>
      <Fig v={FULL} L={{ regionOp: 1, trace: tr, dots: 0 }} />
      <Chip x={PX + 100} y={400} start={w(1, 'area')} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex={T`\text{Area}=\;?`} size={72} /></Chip>
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const tA = w(0, 'radius two', 1), tB = w(0, 'circle q has radius two', 4), tD = w(0, 'four');
  const a = ease(f, tA, 18), b = ease(f, tB, 18), d = ease(f, tD, 16);
  const pq = Math.max(ease(f, w(0, 'circle p', 1), 8), 0);
  const qq = ease(f, w(0, 'circle q', 1), 8);
  const beat = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w(1, 'shaded')) / 30)));
  const lit = [w(2, 'choice a', 1), w(3, 'choice b', 1), w(4, 'choice c', 1), w(5, 'choice d', 1), w(6, 'choice e', 1)];
  return (
    <>
      <Fig v={FULL} L={{ awayA: a, awayB: b, dashAB: d, dots: 1, regionOp: 0.7 + 0.3 * beat }}
        html={(g) => (
          <>
            <AwayLabels g={g} a={a} b={b} d={d} ta="2\sqrt3" tb="2" td="4" pq={0} dOff={-70} />
            <Lbl x={g.A[0] - 36} y={g.A[1] + 40} tex="P" size={56} op={pq} color={GREEN} halo={false} />
            <Lbl x={g.B[0] + 40} y={g.B[1] + 40} tex="Q" size={56} op={qq} color={PURP} halo={false} />
          </>
        )} />
      <QPanel lit={lit} />
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const p = (a: number, b: number) => pulse(f, a, b);
  const g3: [number, number, number] = [p(w(0, 'radii'), w(0, 'radii', 0, 22)), p(w(0, 'and', 0, 0, 0), w(0, 'and', 0, 22)), p(w(0, 'centers'), w(0, 'centers', 0, 30))];
  const strong = ease(f, w(1, 'inside'), 16);
  const lensT = w(1, 'lens');
  return (
    <>
      <Fig v={FULL} L={{ awayA: 1, awayB: 1, dashAB: 1, dots: 1, regionOp: 0.7 + 0.3 * strong, bigGlow: g3[0], smGlow: g3[1], trace: ease(f, w(1, 'lens', 0, -20), 44) * (1 - ease(f, w(1, 'lens', 0, 40), 12)) }}
        svg={(g) => {
          const lx = g.px(2.9, 0)[0], ly = g.px(0, 1.55)[1];
          return <Seg a={[lx, ly - 70]} b={[lx, ly]} p={ease(f, lensT, 10)} color={ORANGE} w={6} />;
        }}
        html={(g) => (
          <>
            <AwayLabels g={g} a={1} b={1} d={1} ta="2\sqrt3" tb="2" td="4" pq={1} glow={g3} dOff={-70} />
            <Lbl x={g.px(2.9, 0)[0]} y={g.px(0, 1.55)[1] - 112} tex={T`\text{lens}`} size={60} color={ORANGE} op={ease(f, lensT, 10)} />
          </>
        )} />
      <QPanel />
      <Chip x={PX + 455} y={620} start={lensT} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex={T`\text{Lens area}=\;?`} size={48} /></Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={SMALL} clip={SCLIP} L={{ awayA: 1, awayB: 1, dashAB: 1, dots: 1, regionOp: 1 }} html={(g) => <AwayLabels g={g} a={1} b={1} d={1} ta="2\sqrt3" tb="2" td="4" offA={-80} dOff={-70} />} />
    <Lbl x={234} y={560} tex="P" size={56} color={GREEN} halo={false} />
    <Lbl x={504} y={574} tex="Q" size={56} color={PURP} halo={false} />
    <PausePanel />
    <Countdown scene={scene} seconds={5} x={1650} y={570} tick={TICK} />
  </>
);

// ---------- solution 1 ----------

const Triangle: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const l = (i: number, t = 0) => at(s, i, t);
  const { A, B, P, Q } = GF; // A big center, B small center, P top crossing point, Q bottom crossing point
  const B2: V = [2 * P[0] - B[0], 2 * P[1] - B[1]];
  const away = 1 - ease(f, l(0, 0.03), 14);
  const toP = ease(f, w(0, 'top'), 30);
  const tFlip = w(3, 'flip');
  const flip = ease(f, tFlip, 50);
  const s1 = 1 - 2 * flip;
  const Bm: V = [P[0] + s1 * (B[0] - P[0]), P[1] + s1 * (B[1] - P[1])];
  const gone = 1 - ease(f, l(5, 0), 14); // the flipped copy
  const fl = ease(f, tFlip, 6) * gone;
  const tBig = w(3, 'big new');
  const eq = ease(f, tBig, 12) * gone;
  const tEq = w(3, 'every side equal', 2);
  const t4 = w(3, 'equal to four', 2);
  const mir = ease(f, w(5, 'mirror'), 40);
  const s2 = 1 - 2 * mir;
  const Pm: V = [P[0], A[1] + s2 * (P[1] - A[1])];
  const t60 = w(4, 'sixty');
  const split = ease(f, w(4, 'thirty'), 12);
  const a60 = ease(f, t60, 12) * (1 - ease(f, w(4, 'cuts'), 8)) * gone;
  const l6 = ease(f, w(6, 'sixty'), 12);
  const hl = pulse(f, w(3, 'two root three'), w(3, 'two root three', 0, 26));
  const circ = 1 - 0.75 * ease(f, tFlip, 14);
  const old = 1 - l6; // the 30 / 60 labels give way to the joined arcs
  const m5 = ease(f, w(5, 'bottom'), 10);
  return (
    <>
      <Fig v={FULL} L={{ awayA: away, awayB: away, ab: ease(f, w(0, 'both'), 14), toP, triOp: ease(f, w(0, 'triangle'), 20), toQ: ease(f, w(5, 'mirror', 0, 30), 14), circOp: circ }}
        svg={() => (
          <>
            {fl > 0 && <polygon points={`${A} ${P} ${Bm}`} fill={BLUEFILL} opacity={fl} />}
            {eq > 0 && <polygon points={`${A} ${B} ${B2}`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" opacity={eq} />}
            {mir > 0 && <polygon points={`${A} ${Pm} ${B}`} fill={BLUEFILL} opacity={Math.min(1, mir * 4) * 0.8} />}
            <RightMark at={P} to1={A} to2={B} op={ease(f, w(2, 'right'), 10)} />
            <RightMark at={P} to1={A} to2={B2} op={ease(f, tFlip + 44, 10) * gone} />
            <Ticks a={A} b={B} op={ease(f, tEq, 10) * gone} />
            <Ticks a={A} b={B2} op={ease(f, tEq, 10) * gone} />
            <Ticks a={B} b={B2} op={ease(f, tEq, 10) * gone} />
            <Seg a={A} b={P} p={1} color={ORANGE} w={13} op={hl * gone} />
            <ArcAt c={A} r={80} a0={-30} a1={30} color={GREEN} w={10} op={l6} />
            <ArcAt c={B} r={70} a0={120} a1={240} color={PURP} w={10} op={l6} />
            <circle cx={Q[0]} cy={Q[1]} r={12} fill={C.ink} opacity={m5} />
          </>
        )}
        html={() => (
          <>
            <Lbl x={458} y={385} tex="2\sqrt3" op={ease(f, w(0, 'two root three'), 10) * (1 - ease(f, tBig - 10, 8))} />
            <Lbl x={735} y={445} tex="2" op={ease(f, w(0, 'sides two', 1), 10) * old} />
            <Lbl x={470} y={572} tex="4" op={ease(f, w(0, 'and four'), 10) * (1 - ease(f, w(5, 'bottom', 0, 20), 10))} />
            <Lbl x={415} y={338} tex="4" op={ease(f, t4, 10) * gone} />
            <Lbl x={820} y={310} tex="2+2" size={52} op={ease(f, tBig, 10) * (1 - ease(f, t4, 8)) * gone} />
            <Lbl x={830} y={310} tex="2+2=4" size={52} op={ease(f, t4, 10) * gone} />
            <Lbl x={458} y={465} tex="60^\circ" size={48} op={a60} />
            <Lbl x={630} y={470} tex="60^\circ" size={48} op={ease(f, t60, 12) * old} />
            <Lbl x={540} y={308} tex="60^\circ" size={48} op={ease(f, t60, 12) * gone} />
            <Lbl x={532} y={474} tex="30^\circ" size={48} op={split * old} />
            <Lbl x={476} y={411} tex="30^\circ" size={48} op={split * old * gone} />
            <Lbl x={532} y={546} tex="30^\circ" size={48} op={ease(f, w(5, 'both', 0, 30), 10) * old} />
            <Lbl x={630} y={550} tex="60^\circ" size={48} op={ease(f, w(5, 'both', 0, 30), 10) * old} />
            <Lbl x={290} y={510} tex="60^\circ" size={48} color={GREEN} op={l6} />
            <Lbl x={790} y={510} tex="120^\circ" size={48} color={PURP} op={l6} />
          </>
        )} />
      <Parts y={140} parts={[['2^2=4', w(1, 'four')], [',\\;(2\\sqrt3)^2=12', w(1, 'twelve')]]} />
      <Parts y={235} parts={[['4+12', w(1, 'plus', 0, -6)], ['=16', w(1, 'sixteen')]]} />
      <Parts y={330} parts={[['4^2', w(1, 'squared')], ['=16', w(1, 'sixteen', 0, 0, 1)]]} />
      <Tag x={PX} y={430} start={tFlip} size={48}>flip over the 2√3 side</Tag>
      <Tag x={PX} y={510} start={t60} size={48} color={C.primary}>equal sides, so 60° corners</Tag>
      <Parts y={610} parts={[['30^\\circ+30^\\circ', w(6, 'big')], ['=60^\\circ', w(6, 'sixty')]]} color="#0a6e4a" />
      <Parts y={700} parts={[['60^\\circ+60^\\circ', w(6, 'small')], ['=120^\\circ', w(6, 'one hundred twenty')]]} color="#5b3fd9" />
    </>
  );
};

const MiniShapes: React.FC<{ start: number[] }> = ({ start }) => {
  const f = useCurrentFrame();
  const U = 45, oy = 470;
  const gs = [geo(MAIN, { ox: 990, oy, U }), geo(MAIN, { ox: 1135, oy, U }), geo(MAIN, { ox: 1395, oy, U }), geo(MAIN, { ox: 1565, oy, U })];
  const sh: [string, string, string][] = [
    [gs[0].bigSl, 'rgba(12,194,129,0.55)', GREEN],
    [gs[1].smSl, 'rgba(123,97,255,0.55)', PURP],
    [gs[2].kite, 'rgba(51,51,51,0.10)', C.ink],
    [gs[3].lens, LENS, ORANGE],
  ];
  const sign = [['+', 1180], ['=', 1352], ['+', 1612]] as const;
  const cap = [['60^\\circ', 1068, GREEN], ['120^\\circ', 1270, PURP], [T`\text{kite}`, 1485, C.ink], [T`\text{lens}`, 1688, ORANGE]] as const;
  return (
    <>
      <Stage>
        {sh.map(([d, fill, st], i) => <path key={i} d={d} fill={fill} stroke={st} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, start[i], 12)} />)}
      </Stage>
      {sign.map(([t, x], i) => <Lbl key={i} x={x} y={oy} tex={t} size={64} op={ease(f, start[i + 1], 10)} halo={false} />)}
      {cap.map(([t, x, col], i) => <Lbl key={i} x={x} y={610} tex={t} size={52} color={col} op={ease(f, start[i] + 4, 10)} halo={false} />)}
    </>
  );
};

const Slices: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const l = (i: number, t = 0) => at(s, i, t);
  const tZoom = l(4, 0);
  const zoom = ease(f, tZoom, 24);
  const v = mixView(FULL, ZOOM, zoom);
  const slide = ease(f, w(4, 'in place'), 40);
  const g0 = ease(f, w(0, 'cut a slice'), 20), p0 = ease(f, w(0, 'each circle'), 20);
  const bigOp = f < tZoom ? (f < l(1, 0) ? g0 * 0.55 : f < l(3, 0) ? 1 : 0.2) : 0.8;
  const smOp = f < tZoom ? (f < l(1, 0) ? p0 * 0.55 : f < l(3, 0) ? 0.18 : 1) : 0.8;
  const kite = ease(f, w(4, 'fill'), 36);
  const lensO = ease(f, w(4, 'lens'), 16);
  const rowsEnd = l(5, 0) - 2; // the slice areas stay up while the slices slide home
  return (
    <>
      <Fig v={v} L={{ bigSlOp: bigOp, smSlOp: smOp, bigDx: -60 * (1 - slide) * zoom, smDx: 60 * (1 - slide) * zoom, kiteP: kite, kiteFill: kite * 0.7, circOp: 0.6, awayA: 0, dots: 0, bigGlow: pulse(f, l(1, 0), l(1, 0.5)) }}
        svg={(g) => <path d={g.lens} fill={LENS} opacity={lensO} />}
        html={(g) => <Lbl x={g.px(2.73, 0)[0]} y={g.px(2.73, 0)[1]} tex="\times2" size={64} color={ORANGE} op={ease(f, w(4, 'twice'), 12)} />} />
      <Parts y={120} parts={[['\\pi(2\\sqrt3)^2', w(1, 'pi times')], ['=12\\pi', w(1, 'twelve')]]} end={rowsEnd} />
      <MiniCut cx={1060} cy={325} r={68} n={6} color={GREEN} start={w(2, 'sixty')} end={rowsEnd} />
      <Parts x={1170} y={215} parts={[['60^\\circ/360^\\circ', w(2, 'sixty')], ['=1/6', w(2, 'sixth')]]} end={rowsEnd} />
      <Parts x={1170} y={312} parts={[['\\dfrac16\\times12\\pi', w(2, 'one sixth', 0, 0, 1)], ['=2\\pi', w(2, 'two pi')]]} end={rowsEnd} color="#0a6e4a" />
      <MiniCut cx={1060} cy={625} r={68} n={3} color={PURP} start={w(3, 'one hundred twenty')} end={rowsEnd} />
      <Parts x={1170} y={470} parts={[['\\pi\\times2^2', w(3, 'area')], ['=4\\pi', w(3, 'four')]]} end={rowsEnd} />
      <Parts x={1170} y={562} parts={[['120^\\circ/360^\\circ', w(3, 'one hundred twenty')], ['=1/3', w(3, 'third')]]} end={rowsEnd} />
      <Parts x={1170} y={660} parts={[['\\dfrac13\\times4\\pi', w(3, 'so')], ['=\\dfrac{4\\pi}{3}', w(3, 'over three', 1)]]} end={rowsEnd} color="#5b3fd9" />
      {f >= l(5, 0) - 6 && <MiniShapes start={[w(5, 'two'), w(5, 'slices', 0, 3), w(5, 'kite'), w(5, 'lens')]} />}
    </>
  );
};

const Finish: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const l = (i: number, t = 0) => at(s, i, t);
  const e4 = ease(f, l(4, 0), 20);
  const v = mixView(ZOOM, FULL, ease(f, l(4, 0), 26));
  const gap = 8 * ease(f, w(1, 'two right triangles'), 12) * (1 - ease(f, w(3, 'two'), 14));
  const sl = 0.8 * (1 - ease(f, w(1, 'kite'), 14)) * (1 - e4);
  const kiteK = 1 - e4;
  const rowsEnd = w(4, 'over three', 1);
  return (
    <>
      <Fig v={v} L={{ bigSlOp: sl, smSlOp: sl, kiteFill: kiteK, kiteP: kiteK, kiteGap: gap, circOp: 0.6 + 0.4 * e4, regionOp: 1 }}
        svg={(g) => (
          <RightMark at={[g.P[0], g.P[1] - gap]} to1={g.A} to2={g.B} size={30} op={ease(f, w(1, 'right'), 10) * (1 - e4)} />
        )}
        html={(g) => (
          <>
            <Lbl x={g.px(1.5, 1.04)[0] - 48} y={g.px(1.5, 1.04)[1] - 54} tex="2\sqrt3" op={ease(f, w(1, 'two root three'), 10) * (1 - e4)} />
            <Lbl x={g.px(3.5, 0.86)[0] + 52} y={g.px(3.5, 0.86)[1] - 26} tex="2" op={ease(f, w(1, 'two', 0, 0, 1), 10) * (1 - e4)} />
          </>
        )} />
      <Parts y={125} parts={[[T`\text{lens}=`, w(0, 'lens')], [T`\text{both slices}`, w(0, 'both')], [T`{}-\text{kite}`, w(0, 'kite')]]} end={rowsEnd} color={ORANGE} />
      <Parts y={222} parts={[['\\dfrac12\\times2\\times2\\sqrt3', w(1, 'half')], ['=2\\sqrt3', w(1, "that's two", 1)]]} end={rowsEnd} />
      <Parts y={382} parts={[['2\\times2\\sqrt3', w(2, 'whole')], ['=4\\sqrt3', w(2, 'four')]]} end={rowsEnd} />
      <Parts y={482} parts={[['2\\pi', w(3, 'two')], ['=\\dfrac{6\\pi}{3}', w(3, 'six')]]} end={rowsEnd} />
      <Parts y={645} parts={[['\\dfrac{6\\pi}{3}+\\dfrac{4\\pi}{3}', w(3, 'so')], ['=\\dfrac{10\\pi}{3}', w(3, 'three', 0, 0, 1)]]} end={rowsEnd} />
      <Parts y={150} parts={[[T`\text{lens}=\dfrac{10\pi}{3}`, w(4, 'over three', 1)], ['{}-4\\sqrt3', w(4, 'root three', 1)]]} color={ORANGE} />
      <AnsChip x={PX + 20} y={330} start={w(4, 'answer')} chime={lineEnd(s, 4)} tex="10\pi/3-4\sqrt3" letter="A" />
    </>
  );
};

// ---------- solution 2 ----------

const tri3 = (a: V, b: V, c: V) => `M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')} Z`;
const HATCH = (
  <defs>
    <pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="18" stroke="#374151" strokeWidth="6" />
    </pattern>
  </defs>
);

/** The two sketches of the last line: slices that fill a kite, slices that poke out of one (no numbers). */
const Sketches: React.FC<{ t1: number; t2: number; hot: number }> = ({ t1, t2, hot }) => {
  const f = useCurrentFrame();
  const a = geo(MAIN, { ox: 1060, oy: 470, U: 50 });
  const b = geo(VAR, { ox: 1480, oy: 470, U: 26 });
  const one = ease(f, t1, 12), two = ease(f, t2, 12);
  const sl = (g: G, o: number) => (
    <>
      <path d={g.bigSl} fill="rgba(12,194,129,0.5)" opacity={o} />
      <path d={g.smSl} fill="rgba(123,97,255,0.5)" opacity={o} />
      <path d={g.kite} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={o} />
    </>
  );
  return (
    <>
      <Stage>{sl(a, one)}{sl(b, two)}</Stage>
      <Lbl x={1160} y={640} tex={T`\text{they fit}`} size={52} op={one} halo={false} />
      <Lbl x={1160} y={715} tex={T`\text{Solution 1}`} size={48} color={GREEN} op={one} halo={false} />
      <Lbl x={1560} y={640} tex={T`\text{they poke out}`} size={52} color={RED} op={two} halo={false} />
      <Lbl x={1560} y={715} tex={T`\text{Solution 2}`} size={48} color={ORANGE} op={two * (0.5 + 0.5 * hot)} halo={false} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const l = (i: number, t = 0) => at(s, i, t);
  const v = mixView(FULL, ZOOM, ease(f, 4, 30));
  const tCut = w(0, 'straight');
  const cutP = ease(f, tCut, 22);
  const gap = 10 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tCut - 4) / 36)));
  const t1 = w(1, 'big slice'), t1b = w(1, 'small slice');
  const rightOn = pulse(f, t1, t1b);
  const leftOn = pulse(f, t1b, l(2, 0));
  const t2 = l(2, 0), t4 = l(4, 0), t5 = l(5, 0), t6 = l(6, 0), t7 = l(7, 0);
  const u2 = ease(f, w(2, 'this corner'), 10) * (1 - ease(f, t5, 10));
  const ghost = ease(f, w(2, 'equal sided'), 14) * (1 - ease(f, t5, 10));
  const lab3 = ease(f, w(3, 'one'), 10) * (1 - ease(f, t7, 8));
  const half = ease(f, w(4, 'root three'), 10) * (1 - ease(f, t5, 8));
  const whole = ease(f, w(4, 'two root three'), 12) * (1 - ease(f, t7, 8));
  const triA = ease(f, w(5, 'triangle'), 12) * (1 - ease(f, t6, 10));
  const triB = ease(f, w(6, 'triangle'), 12) * (1 - ease(f, t7, 10));
  const tieR = pulse(f, w(7, 'two pi'), w(7, 'and four'));
  const tieL = pulse(f, w(7, 'and four'), w(7, 'and four', 0, 70));
  return (
    <>
      <Fig v={v} L={{ regionOp: f < tCut ? 1 : 0, bigSlOp: 0.4 * rightOn, smSlOp: 0.4 * leftOn, circOp: 1, ab: u2 > 0 ? 1 : 0, dots: 0 }}
        svg={(g) => {
          const { A, B, P, Q } = g;
          const M = g.px(3, 0), Bp = g.px(2, 0);
          const rp = `M ${P[0]} ${P[1]} A ${g.R} ${g.R} 0 0 1 ${Q[0]} ${Q[1]} Z`;
          const lp = `M ${P[0]} ${P[1]} A ${g.r} ${g.r} 0 0 0 ${Q[0]} ${Q[1]} Z`;
          return (
            <>
              {HATCH}
              {f >= tCut && (
                <>
                  <path d={rp} fill={LENS} stroke={GREEN} strokeWidth={4 + 8 * (rightOn + tieR)} strokeLinejoin="round" transform={`translate(${gap} 0)`} />
                  <path d={lp} fill={LENS} stroke={PURP} strokeWidth={4 + 8 * (leftOn + tieL)} strokeLinejoin="round" transform={`translate(${-gap} 0)`} />
                  <Seg a={P} b={Q} p={cutP} color={C.ink} w={7} />
                </>
              )}
              <path d={tri3(A, P, Q)} fill="url(#hatch)" opacity={0.5 * rightOn} />
              <path d={tri3(B, P, Q)} fill="url(#hatch)" opacity={0.5 * leftOn} />
              <path d={tri3(A, P, Q)} fill={BLUEFILL} stroke={GREEN} strokeWidth={6} strokeLinejoin="round" opacity={triA} />
              <path d={tri3(B, P, Q)} fill="rgba(123,97,255,0.26)" stroke={PURP} strokeWidth={6} strokeLinejoin="round" opacity={triB} />
              <Seg a={A} b={M} color={C.ink} w={7} op={triA} /><RightMark at={M} to1={P} to2={A} size={26} op={triA} />
              <Seg a={B} b={M} color={C.ink} w={7} op={triB} /><RightMark at={M} to1={P} to2={B} size={26} op={triB} />
              <path d={tri3(B, P, M)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={u2} />
              <path d={tri3(Bp, P, M)} fill="rgba(123,97,255,0.16)" stroke={PURP} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" opacity={ghost} />
              <ArcAt c={B} r={50} a0={180} a1={240} color={PURP} w={9} op={ease(f, w(2, 'sixty'), 10) * (1 - ease(f, t5, 10))} />
              <RightMark at={M} to1={P} to2={B} size={26} op={ease(f, w(2, 'half'), 10) * (1 - ease(f, t5, 10))} />
              <Ticks a={P} b={B} op={ghost} /><Ticks a={P} b={Bp} op={ghost} /><Ticks a={Bp} b={B} op={ghost} />
              <Seg a={[B[0] + 60, P[1]]} b={[B[0] + 60, Q[1]]} p={whole} color={ORANGE} w={7} />
              <Seg a={[B[0] + 40, P[1]]} b={[B[0] + 80, P[1]]} p={whole} color={ORANGE} w={7} />
              <Seg a={[B[0] + 40, Q[1]]} b={[B[0] + 80, Q[1]]} p={whole} color={ORANGE} w={7} />
            </>
          );
        }}
        html={(g) => {
          const M = g.px(3, 0);
          return (
            <>
              <Lbl x={g.B[0] - 100} y={g.B[1] - 58} tex="60^\circ" size={48} color={PURP} op={ease(f, w(2, 'sixty'), 10) * (1 - ease(f, t5, 10))} />
              <Lbl x={(g.P[0] + g.B[0]) / 2 + 36} y={(g.P[1] + g.B[1]) / 2 - 22} tex="2" size={52} op={ease(f, w(2, 'two', 0, 0, 0), 10) * u2} />
              <Lbl x={(M[0] + g.B[0]) / 2} y={g.B[1] + 48} tex="1" size={56} op={lab3 * (1 - triA)} />
              <Lbl x={(g.A[0] + M[0]) / 2} y={g.A[1] + 48} tex="3" size={56} op={ease(f, w(3, 'three'), 10) * (1 - ease(f, t6, 8))} />
              <Lbl x={M[0] - 50} y={(g.P[1] + M[1]) / 2} tex="\sqrt3" size={56} op={half} />
              <Lbl x={g.B[0] + 150} y={g.B[1] + 60} tex="2\sqrt3" size={56} color={ORANGE} op={whole} />
            </>
          );
        }} />
      <Parts y={110} parts={[[T`\text{piece}=\text{slice}-\text{triangle}`, w(1, 'slice minus a triangle')]]} end={l(8, 0)} color={ORANGE} />
      <Parts y={190} parts={[[T`\text{half of }2`, w(3, 'so')], ['=1', w(3, 'one')]]} end={t5} />
      <Parts y={270} parts={[['4-1', w(3, 'leaves')], ['=3', w(3, 'three')]]} end={t5} />
      <Parts y={350} parts={[['\\sqrt{2^2-1^2}', w(4, 'pythagoras')], ['=\\sqrt3', w(4, 'root three')]]} end={t5} />
      <Parts y={440} parts={[['2\\times\\sqrt3', w(4, 'whole')], ['=2\\sqrt3', w(4, 'two root three', 0, 0, 0)]]} end={t5} />
      <Parts y={210} parts={[['\\dfrac12\\times2\\sqrt3\\times3', w(5, 'half')], ['=3\\sqrt3', w(5, 'three root three')]]} end={l(8, 0)} />
      <Parts y={365} parts={[['\\dfrac12\\times2\\sqrt3\\times1', w(6, 'half')], ['=\\sqrt3', w(6, 'root three', 0, 0, 1)]]} end={l(8, 0)} />
      <Parts y={545} parts={[['2\\pi', w(7, 'pi')], ['{}-3\\sqrt3', w(7, 'three root three')]]} end={l(9, 0)} color="#0a6e4a" />
      <Parts y={645} parts={[['\\dfrac{4\\pi}{3}', w(7, 'over three')], ['{}-\\sqrt3', w(7, 'root three', 1)]]} end={l(9, 0)} color="#5b3fd9" />
      <Parts y={160} parts={[['\\dfrac{6\\pi}{3}+\\dfrac{4\\pi}{3}-3\\sqrt3-\\sqrt3', w(8, 'add')]]} end={l(9, 0)} />
      <Parts y={330} parts={[['=\\dfrac{10\\pi}{3}', w(8, 'over three')], ['{}-4\\sqrt3', w(8, 'root three', 1)]]} end={l(9, 0)} color={ORANGE} />
      <Tag x={PX + 640} y={340} start={w(8, 'same')} size={90} color={OK} end={l(9, 0)}>✓</Tag>
      {f >= l(9, 0) - 4 && <Sketches t1={w(9, 'when')} t2={w(9, "don't")} hot={pulse(f, w(9, 'neatly'), w(9, 'neatly', 0, 40))} />}
    </>
  );
};

// ---------- traps ----------

const Badge: React.FC<{ letter: string; start: number; end: number }> = ({ letter, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: PX, top: 120, width: 100, height: 100, borderRadius: '50%', background: RED, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{letter}</div>;
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const l = (i: number, t = 0) => at(s, i, t);
  const e = (i: number) => (i + 1 < s.lines.length ? l(i + 1, 0) : s.frames);
  const on = (i: number) => ease(f, l(i, 0), 10) * (1 - ease(f, e(i) - 6, 8));
  const half = ease(f, w(0, 'one triangle'), 12) * (1 - ease(f, e(0) - 6, 8)) + ease(f, w(3, 'only half'), 12) * (1 - ease(f, e(3) - 6, 8));
  const box = ease(f, w(4, 'box'), 14);
  const sl = on(1) + on(2) + on(3);
  const xs = (g: G) => ({ x0: g.px(2, 0)[0], x1: g.px(2 * Math.sqrt(3), 0)[0], y0: g.px(0, Math.sqrt(3))[1], y1: g.px(0, -Math.sqrt(3))[1] });
  const vals = [['A', '3.5'], ['B', '7.01'], ['C', '7.7'], ['D', '9.8'], ['E', '11.2']] as const;
  const tA = w(5, 'about'), tX = w(5, 'more than seven');
  return (
    <>
      <Fig v={FULL} L={{ regionOp: f >= l(4, 0) ? 1 : 0.5, bigSlOp: sl, smSlOp: sl, kiteP: ease(f, w(0, 'kite'), 14) * on(0), dots: 0 }}
        svg={(g) => {
          const { x0, x1, y0, y1 } = xs(g);
          return (
            <>
              <Seg a={[430, 620]} b={[475, 535]} color={C.ink} w={7} op={on(1)} />
              <path d={tri3(g.A, g.P, g.B)} fill="rgba(245,158,11,0.75)" opacity={half} />
              <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 10" opacity={box} />
            </>
          );
        }}
        html={(g) => {
          const { x0, x1, y1 } = xs(g);
          return (
            <>
              <Lbl x={300} y={510} tex="60^\circ" size={48} color={GREEN} op={sl} />
              <Lbl x={790} y={510} tex="120^\circ" size={48} color={PURP} op={sl} />
              <Lbl x={(x0 + x1) / 2} y={y1 + 52} tex="\approx1.5" size={52} color={RED} op={ease(f, w(4, 'one and a half'), 10)} />
              <Lbl x={x0 - 84} y={g.A[1]} tex="\approx3.5" size={52} color={RED} op={ease(f, w(4, 'three and a half'), 10)} />
              <Lbl x={345} y={655} tex={T`\text{narrow slice}`} size={52} color={GREEN} op={on(1)} />
            </>
          );
        }} />
      <Badge letter="B" start={l(0, 0)} end={l(1, 0)} />
      <Parts y={250} parts={[['\\dfrac{10\\pi}{3}-{}', w(0, 'takes')], ['2\\sqrt3', w(0, 'two root three')]]} end={l(1, 0)} />
      <Tag x={PX} y={410} start={w(0, 'one triangle')} end={l(1, 0)} size={52} color={RED} w={880}>only one triangle: half of the kite</Tag>
      <Badge letter="C" start={l(1, 0)} end={l(2, 0)} />
      <Parts y={250} parts={[['\\dfrac13\\times12\\pi=4\\pi', w(1, 'swapped')], [',\\;\\dfrac16\\times4\\pi=\\dfrac{2\\pi}{3}', w(1, 'angles')]]} end={l(2, 0)} size={52} />
      <Parts y={410} parts={[['4\\pi+\\dfrac{2\\pi}{3}=\\dfrac{14\\pi}{3}', w(1, 'swapped', 0, 20)]]} end={l(2, 0)} />
      <Tag x={PX} y={580} start={w(1, 'narrow')} end={l(2, 0)} size={52} color={RED} w={880}>swapped: the BIG circle has the narrow 60° slice</Tag>
      <Badge letter="D" start={l(2, 0)} end={l(3, 0)} />
      <Parts y={250} parts={[['\\dfrac13\\times12\\pi=4\\pi', w(2, 'one hundred twenty')], [',\\;\\dfrac13\\times4\\pi=\\dfrac{4\\pi}{3}', w(2, 'for both')]]} end={l(3, 0)} size={52} />
      <Parts y={410} parts={[['4\\pi+\\dfrac{4\\pi}{3}=\\dfrac{16\\pi}{3}', w(2, 'both slices')]]} end={l(3, 0)} />
      <Tag x={PX} y={580} start={w(2, 'both slices')} end={l(3, 0)} size={52} color={RED} w={880}>120° for both slices</Tag>
      <Badge letter="E" start={l(3, 0)} end={l(4, 0)} />
      <Parts y={250} parts={[['\\dfrac{14\\pi}{3}-{}', w(3, 'swapped')], ['2\\sqrt3', w(3, 'only half')]]} end={l(4, 0)} />
      <Tag x={PX} y={420} start={w(3, 'swapped')} end={l(4, 0)} size={52} color={RED} w={880}>swapped angles</Tag>
      <Tag x={PX} y={495} start={w(3, 'only half')} end={l(4, 0)} size={52} color={RED} w={880}>and only half of the kite</Tag>
      <Parts y={140} parts={[['2\\sqrt3+2-4', w(4, 'box')], ['\\approx1.5', w(4, 'one and a half')]]} size={56} />
      <Parts y={235} parts={[['2\\sqrt3', w(4, 'and a half tall', 0, -50)], ['\\approx3.5', w(4, 'three and a half')]]} size={56} />
      <Parts y={345} parts={[['1.5\\times3.5<', w(5, 'less')], ['6', w(5, 'six')]]} size={60} color={ORANGE} />
      {vals.map(([k, v2], i) => {
        const t0 = i === 0 ? tA + 30 : tX + (i - 1) * 8;
        const o = ease(f, t0, 10);
        const strike = i === 0 ? 0 : ease(f, tX + 30, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: PX + (i % 2) * 450, top: 470 + Math.floor(i / 2) * 105, opacity: o, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: i === 0 ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${i === 0 ? OK : C.line}`, borderRadius: 22, padding: '4px 22px' }}>
            <Tex tex={`\\text{${k}}\\approx${v2}`} size={56} color={i === 0 ? '#0e8a45' : C.ink} />
            {i === 0 && <span style={{ color: OK, fontSize: 56, fontWeight: 900 }}>✓</span>}
            {i > 0 && strike > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 7, background: RED, borderRadius: 4, opacity: strike }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- variant ----------

const VPrompt = 'Both circles have radius 6, and each one passes through the other’s center. What is the area of the region inside both circles?';

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const a = ease(f, w(0, 'both'), 16), b = ease(f, w(0, 'radius'), 16), d = ease(f, w(0, 'each'), 14);
  const lb = ease(f, w(0, 'six'), 12), ld = ease(f, w(0, 'center'), 12);
  return (
    <>
      <Fig s={VAR} v={VVIEW} L={{ awayA: a, awayB: b, dashAB: d, dots: 1, regionOp: ease(f, w(1, 'both'), 16), trace: ease(f, w(1, 'inside'), 40) * (1 - ease(f, w(1, 'inside', 0, 70), 10)) }}
        html={(g) => <AwayLabels g={g} a={lb} b={lb} d={ld} ta="6" tb="6" td="6" offA={40} />} />
      <div style={{ ...cardStyle, left: PX - 20, top: 130, width: 920 }}>{VPrompt}</div>
      <Chip x={PX} y={510} start={w(1, 'area')} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex={T`\text{Area}=\;?`} size={64} /></Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig s={VAR} v={{ ...VVIEW, oy: 538 }} L={{ awayA: 1, awayB: 1, dashAB: 1, dots: 1, regionOp: 1 }} html={(g) => <AwayLabels g={g} a={1} b={1} d={1} ta="6" tb="6" td="6" offA={40} />} />
    <div style={{ ...cardStyle, left: 40, top: 122, width: 1840 }}>{VPrompt}</div>
    <Chip x={PX + 20} y={380} start={4} color={AMBER} bg="rgba(245,158,11,0.16)"><Tex tex={T`\text{Area}=\;?`} size={60} /></Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={610} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const l = (i: number, t = 0) => at(s, i, t);
  const g = geo(VAR, VVIEW);
  const { A, B, P, Q } = g;
  const M = g.px(3, 0);
  const e4 = ease(f, l(4, 0), 12);
  const away = 1 - ease(f, l(0, 0.03), 14);
  const t60 = w(1, 'sixty');
  const arcs = ease(f, w(1, 'twenty'), 12);
  const cut = ease(f, w(2, 'cut'), 22);
  const triOn = ease(f, w(3, 'each triangle'), 12) * (1 - e4);
  const pieceOn = pulse(f, w(4, 'piece'), w(4, 'two pieces'));
  return (
    <>
      <Fig s={VAR} v={VVIEW} L={{ awayA: away, awayB: away, ab: ease(f, w(0, 'centers'), 14), toP: ease(f, w(0, 'top'), 30), toQ: ease(f, w(1, 'doubles'), 20), triOp: ease(f, w(0, 'triangle'), 20) * (1 - e4), regionOp: ease(f, l(2, 0), 16), circOp: 1 }}
        svg={() => (
          <>
            <path d={tri3(A, P, Q)} fill={BLUEFILL} stroke={C.ink} strokeWidth={5} opacity={triOn} />
            <Seg a={P} b={Q} p={cut} color={C.ink} w={7} />
            <path d={g.lens} fill="none" stroke={ORANGE} strokeWidth={6 + 8 * pieceOn} opacity={e4} />
            <RightMark at={M} to1={P} to2={B} size={22} op={ease(f, w(2, 'pythagoras'), 10) * (1 - e4)} />
            <Ticks a={A} b={P} op={ease(f, w(0, 'equal sided'), 10) * (1 - e4)} /><Ticks a={P} b={B} op={ease(f, w(0, 'equal sided'), 10) * (1 - e4)} /><Ticks a={A} b={B} op={ease(f, w(0, 'equal sided'), 10) * (1 - e4)} />
            <ArcAt c={A} r={52} a0={-60} a1={60} color={GREEN} w={9} op={arcs * (1 - e4)} />
            <ArcAt c={B} r={52} a0={120} a1={240} color={PURP} w={9} op={arcs * (1 - e4)} />
          </>
        )}
        html={() => {
          const o60 = ease(f, t60, 10) * (1 - arcs);
          return (
            <>
              <Lbl x={368} y={380} tex="6" size={52} op={ease(f, w(0, 'six'), 10) * (1 - ease(f, l(1, 0), 10))} />
              <Lbl x={565} y={380} tex="6" size={52} op={ease(f, w(0, 'six'), 10) * (1 - ease(f, l(1, 0), 10))} />
              <Lbl x={466} y={565} tex="6" size={52} op={ease(f, w(0, 'six'), 10) * (1 - ease(f, l(1, 0), 10))} />
              <Lbl x={402} y={475} tex="60^\circ" size={48} op={o60} />
              <Lbl x={530} y={475} tex="60^\circ" size={48} op={o60} />
              <Lbl x={402} y={548} tex="60^\circ" size={48} op={ease(f, w(1, 'doubles'), 10) * (1 - arcs)} />
              <Lbl x={530} y={548} tex="60^\circ" size={48} op={ease(f, w(1, 'doubles'), 10) * (1 - arcs)} />
              <Lbl x={248} y={510} tex="120^\circ" size={48} color={GREEN} op={arcs * (1 - e4)} />
              <Lbl x={684} y={510} tex="120^\circ" size={48} color={PURP} op={arcs * (1 - e4)} />
              <Lbl x={(A[0] + M[0]) / 2} y={A[1] + 48} tex="3" size={52} op={ease(f, w(2, 'three'), 10) * (1 - e4)} />
              <Lbl x={(M[0] + B[0]) / 2} y={A[1] + 48} tex="3" size={52} op={ease(f, w(2, 'three'), 10) * (1 - e4)} />
              <Lbl x={M[0] + 66} y={(P[1] + M[1]) / 2} tex="3\sqrt3" size={52} op={ease(f, w(2, 'three root three'), 10) * (1 - e4)} />
              <Lbl x={M[0] + 76} y={(Q[1] + M[1]) / 2 + 45} tex="6\sqrt3" size={52} color={ORANGE} op={ease(f, w(3, 'six root three'), 10) * (1 - e4)} />
            </>
          );
        }} />
      <Parts y={140} parts={[['60^\\circ+60^\\circ', w(1, 'sixty')], ['=120^\\circ', w(1, 'one hundred twenty')]]} end={l(4, 0)} />
      <Parts y={235} parts={[['\\pi\\times6^2', w(1, 'so')], ['=36\\pi', w(1, 'thirty six')]]} end={l(4, 0)} />
      <Parts y={332} parts={[['\\dfrac13\\times36\\pi', w(1, 'one third')], ['=12\\pi', w(1, 'twelve')]]} end={l(4, 0)} />
      <Parts y={500} parts={[['\\sqrt{6^2-3^2}', w(2, 'pythagoras')], ['=\\sqrt{27}', w(2, 'half')], ['=3\\sqrt3', w(2, 'three root three')]]} end={l(4, 0)} size={52} />
      <Parts y={610} parts={[['\\dfrac12\\times6\\sqrt3\\times3', w(3, 'half')], ['=9\\sqrt3', w(3, 'nine')]]} end={l(4, 0)} />
      <Parts y={150} parts={[['12\\pi-{}', w(4, 'twelve')], ['9\\sqrt3', w(4, 'nine')]]} color={ORANGE} />
      <Parts y={260} parts={[['2\\times(12\\pi-9\\sqrt3)', w(4, 'two pieces')]]} />
      <AnsChip x={PX + 20} y={400} start={w(4, 'twenty four')} chime={lineEnd(s, 4)} tex="24\pi-18\sqrt3" letter="" />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = WW(s);
  const l = (i: number, t = 0) => at(s, i, t);
  const tCut = w(0, 'cut it in two');
  const cutP = ease(f, tCut, 20);
  const gap = 10 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tCut - 4) / 36)));
  const t1 = l(1, 0);
  const sl = ease(f, w(1, 'slices'), 14);
  const slide = ease(f, w(1, 'slices', 0, 6), 40);
  const kite = ease(f, w(1, 'fill'), 30);
  const gone = 1 - ease(f, t1, 12);
  return (
    <>
      <Fig v={ZOOM} L={{ regionOp: f < tCut ? 1 : 0, bigSlOp: 0.8 * sl, smSlOp: 0.8 * sl, bigDx: -60 * (1 - slide), smDx: 60 * (1 - slide), kiteP: kite, kiteFill: kite * 0.6, circOp: 0.7, dots: 0 }}
        svg={(g) => (
          <>
            {f >= tCut && (
              <g opacity={gone}>
                <path d={`M ${g.P[0]} ${g.P[1]} A ${g.R} ${g.R} 0 0 1 ${g.Q[0]} ${g.Q[1]} Z`} fill={LENS} stroke={GREEN} strokeWidth={5} transform={`translate(${gap} 0)`} />
                <path d={`M ${g.P[0]} ${g.P[1]} A ${g.r} ${g.r} 0 0 0 ${g.Q[0]} ${g.Q[1]} Z`} fill={LENS} stroke={PURP} strokeWidth={5} transform={`translate(${-gap} 0)`} />
                <Seg a={g.P} b={g.Q} p={cutP} color={C.ink} w={7} />
              </g>
            )}
            <path d={g.lens} fill={LENS} opacity={sl * 0.9} />
            <Seg a={g.A} b={g.P} p={ease(f, w(1, 'radii'), 16)} color={GREEN} w={9} />
            <Seg a={g.B} b={g.P} p={ease(f, w(1, 'radii'), 16)} color={PURP} w={9} />
            <RightMark at={g.P} to1={g.A} to2={g.B} size={30} op={ease(f, w(1, 'right angle'), 10)} />
          </>
        )} />
      <Parts y={300} parts={[[T`\text{piece}=\text{slice}-\text{triangle}`, w(0, 'slice minus')]]} end={t1} color={ORANGE} size={60} />
      <Tag x={PX} y={300} start={w(1, 'right angle')} size={56} color={GREEN} w={880}>Radii meet at 90°: the two slices fill a kite</Tag>
      <SignOff start={l(2, 0.05)} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-triangle': Triangle,
  'sol1-slices': Slices,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lens solid orange, "?" on a leader, 2√3 and 2 on radii drawn away from the crossing points. No answer.
export const Thumb: React.FC = () => {
  const g = geo(MAIN, { ox: 230, oy: 250, U: 62.5 });
  const lab = (x: number, y: number, t: string, col: string) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{t}</text>
  );
  const ea: V = [g.A[0] + AWAY_A[0] * g.R, g.A[1] + AWAY_A[1] * g.R];
  const eb: V = [g.B[0] + AWAY_B[0] * g.r, g.B[1] + AWAY_B[1] * g.r];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find This', <span key="w" style={{ color: C.red }}>Sliver</span>]}>
      <svg viewBox="0 0 650 500" style={{ width: '100%', height: '100%' }}>
        <circle cx={g.A[0]} cy={g.A[1]} r={g.R} fill="#fff" />
        <circle cx={g.B[0]} cy={g.B[1]} r={g.r} fill="#fff" />
        <path d={g.lens} fill="#f97316" />
        <circle cx={g.A[0]} cy={g.A[1]} r={g.R} fill="none" stroke={GREEN} strokeWidth={11} />
        <circle cx={g.B[0]} cy={g.B[1]} r={g.r} fill="none" stroke={PURP} strokeWidth={13} />
        <line x1={g.A[0]} y1={g.A[1]} x2={ea[0]} y2={ea[1]} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <line x1={g.B[0]} y1={g.B[1]} x2={eb[0]} y2={eb[1]} stroke={PURP} strokeWidth={7} strokeLinecap="round" />
        {lab((g.A[0] + ea[0]) / 2 - 62, (g.A[1] + ea[1]) / 2 + 20, '2√3', C.ink)}
        {lab((g.B[0] + eb[0]) / 2 + 40, (g.B[1] + eb[1]) / 2 + 14, '2', PURP)}
        <line x1={335} y1={190} x2={385} y2={232} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        <text x={315} y={105} fontFamily={NUNITO} fontWeight={900} fontSize={170} textAnchor="middle" dominantBaseline="central" fill={C.red} paintOrder="stroke" stroke="#fff" strokeWidth={10}>?</text>
      </svg>
    </ThumbFrame>
  );
};
