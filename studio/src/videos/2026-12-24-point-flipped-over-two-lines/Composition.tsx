import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-point-flipped-over-two-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = C.ink;
const RED = C.red;
const OK = C.green;
const VIO = C.violet; // P
const AMB = C.amber; // the image of P
const GRN = C.primary; // Q
const GRID = '#c9ceda';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (skip = word of the phrase to use, nth = which occurrence). Throws if absent. */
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
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type Pt = [number, number];
type Fig = { ox: number; oy: number; R: number; m: number; ext: number };
const rd = (d: number) => (d * Math.PI) / 180;
/** Point at radius r, angle d (degrees, counterclockwise from line l, y up). */
const pp = (g: Fig, r: number, d: number): Pt => [g.ox + r * Math.cos(rd(d)), g.oy - r * Math.sin(rd(d))];
const FS = (m: number): Fig => ({ ox: 400, oy: 630, R: 300, m, ext: 200 }); // small off-scale figure (question, pause, variant)
const FB = (m: number, ext = 370): Fig => ({ ox: 470, oy: 500, R: 320, m, ext }); // big to-scale figure (solutions)
const ELL = (g: Fig, a: number): Pt => [g.ox + 300 * Math.cos(rd(a)), g.oy - 170 * Math.sin(rd(a))]; // where P drifts in the small figure
const P0 = ELL(FS(50), -17); // no angle between P, l and m in the pre-pause figure is nearest 70 (verify.py)
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
/** A flip moves straight across the mirror line (p to its image q), never along the circle. */
const mix = (p: Pt, q: Pt, k: number): Pt => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const NEVER = 99999;

// ---------- SVG primitives ----------
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = INK, w = 7, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;

const Txt: React.FC<{ p: Pt; o?: number; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'; italic?: boolean; children: React.ReactNode }> = ({ p, o = 1, size = 52, color = INK, anchor = 'middle', italic, children }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} textAnchor={anchor} dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fontStyle={italic ? 'italic' : undefined} fill={color} stroke={C.bg} strokeWidth={12} paintOrder="stroke" opacity={o}>{children}</text>
  );

const Dt: React.FC<{ p: Pt; color: string; start: number; r?: number; o?: number }> = ({ p, color, start, r = 15, o = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0 || o <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.max(0, s)} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
};

/** Arc a0 -> a1 (degrees) at radius r; `p` draws it progressively. `fill` makes a wedge from O. */
const ArcP: React.FC<{ g: Fig; r: number; a0: number; a1: number; color?: string; w?: number; p?: number; o?: number; fill?: boolean }> = ({ g, r, a0, a1, color = INK, w = 8, p = 1, o = 1, fill }) => {
  if (o <= 0 || p <= 0) return null;
  const p0 = pp(g, r, a0);
  const p1 = pp(g, r, a1);
  const sweep = a1 > a0 ? 0 : 1;
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const d = fill ? `M ${g.ox} ${g.oy} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${large} ${sweep} ${p1[0]} ${p1[1]} Z` : `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${large} ${sweep} ${p1[0]} ${p1[1]}`;
  return fill ? <path d={d} fill={color} opacity={o} /> : <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
};

/** A curved arrow along radius r from angle a0 to a1 (drawn progressively, head at the end). */
const ArcArrow: React.FC<{ g: Fig; r: number; a0: number; a1: number; color: string; p?: number; o?: number }> = ({ g, r, a0, a1, color, p = 1, o = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const dir = a1 > a0 ? 1 : -1;
  const aHead = a0 + (a1 - a0) * p;
  const tip = pp(g, r, aHead);
  const back = pp(g, r, aHead - dir * 7);
  const tx = tip[0] - back[0];
  const ty = tip[1] - back[1];
  const l = Math.hypot(tx, ty);
  const ux = tx / l;
  const uy = ty / l;
  const hx = tip[0] + ux * 16;
  const hy = tip[1] + uy * 16;
  return (
    <g opacity={o}>
      <ArcP g={g} r={r} a0={a0} a1={aHead} color={color} w={12} />
      <polygon points={`${hx},${hy} ${tip[0] - uy * 18},${tip[1] + ux * 18} ${tip[0] + uy * 18},${tip[1] - ux * 18}`} fill={color} />
    </g>
  );
};

const TexLab: React.FC<{ p: Pt; tex: string; o?: number; size?: number; color?: string }> = ({ p, tex, o = 1, size = 56, color }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

type BaseT = { lines?: number; l?: number; m?: number; o?: number; ang?: number };
/** The two crossing lines with their labels. Every item has its own start frame (default: shown). */
const Base: React.FC<{ g: Fig; deg: string; arcR: number; labR: number; t?: BaseT; o?: number; mLow?: boolean; labA?: number; oA?: number; names?: [string, string] }> = ({ g, deg, arcR, labR, t = {}, o = 1, mLow, labA = g.m / 2, oA = 135, names = [T`\ell`, 'm'] }) => {
  const f = useCurrentFrame();
  const e = (s: number | undefined) => (s === undefined ? 1 : ease(f, s, 10));
  const a = pp(g, g.ext, 180);
  const b = pp(g, g.ext, 0);
  const mu = pp(g, g.ext, g.m);
  const md = pp(g, g.ext, g.m + 180);
  const ln = e(t.lines) * o;
  const OL = pp(g, 52, oA);
  return (
    <>
      <Stage>
        <Seg a={a} b={b} w={7} o={ln} p={t.lines === undefined ? 1 : ease(f, t.lines, 18)} />
        <Seg a={md} b={mu} w={7} o={ln} p={t.lines === undefined ? 1 : ease(f, t.lines, 18)} />
        <circle cx={g.ox} cy={g.oy} r={11} fill={INK} opacity={e(t.o ?? t.lines) * o} />
        <ArcP g={g} r={arcR} a0={0} a1={g.m} w={7} p={ease(f, t.ang ?? -99, 14)} o={o} />
        <Txt p={OL} o={e(t.o) * o}>O</Txt>
        <Txt p={pp(g, labR, labA)} size={48} o={e(t.ang) * o}>{deg}</Txt>
      </Stage>
      <TexLab p={[a[0] + (names[1] === 'm' ? 10 : -34), a[1] - 48]} tex={names[0]} o={e(t.l) * o} />
      <TexLab p={mLow ? [md[0] - 44, md[1] + 8] : [mu[0] + (names[1] === 'm' ? 42 : 62), mu[1] - 6]} tex={names[1]} o={e(t.m) * o} />
    </>
  );
};

// ---------- cards, chips, rows ----------
const QCard: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);
const L1 = () => <Tex tex={T`\ell`} size={50} />;
const M1 = () => <Tex tex="m" size={50} />;
const POQ = 'POQ';

/** The question card. `on` = frames where each of the 3 sentences is highlighted. */
const Question3: React.FC<{ on?: [number, number, number]; style?: React.CSSProperties }> = ({ on = [INF, INF, INF], style }) => (
  <QCard x={60} y={132} w={1800} style={style}>
    <Mark on={on[0]}>Lines <L1 /> and <M1 /> cross at point O and form a 35° angle.</Mark>{' '}
    <Mark on={on[1]}>Point P is reflected across <L1 />, and that image is reflected across <M1 /> to give point Q.</Mark>{' '}
    <Mark on={on[2]}>What is the measure of angle {POQ} in degrees?</Mark>
  </QCard>
);

const CH = [{ l: 'A', v: '35' }, { l: 'B', v: '55' }, { l: 'C', v: '70' }, { l: 'D', v: '110' }, { l: 'E', v: '145' }];
const Choices: React.FC<{ x: number; y: number; start: number; pulse?: number; hl?: number }> = ({ x, y, start, pulse = -1, hl = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => (
        <div key={c.l} style={{ background: i === hl ? OK : C.card, color: i === hl ? '#fff' : INK, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `6px solid ${i === pulse ? VIO : i === hl ? OK : 'transparent'}`, whiteSpace: 'nowrap', transform: i === hl ? 'scale(1.08)' : undefined }}>
          <span style={{ color: i === hl ? '#fff' : C.muted, fontSize: 48, marginRight: 8 }}>{c.l}</span>
          {c.v}
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = INK, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>{children}</div>;
};

type Part = [string | React.ReactNode, number];
/** A row of parts on one baseline; each part fades in at its own frame (a result shows only when said). Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 72, color = INK, lastColor }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1]))) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center' }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 56, fontWeight: 800, color: c }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={c} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Note x={960} y={627} start={-99} size={56}>Pause &amp; try it<span style={{ color: GRN }}>!</span></Note>
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={2203} y={917} tick={TICK} label="" />
    </div>
  </>
);

// ---------- the small off-scale figure (question, asked, pauses, variant) ----------
const SmallFig: React.FC<{ m: number; deg: string; t?: BaseT; p?: Pt; pStart?: number; note?: number; noteY?: number }> = ({ m, deg, t, p = P0, pStart, note, noteY = 416 }) => {
  const g = FS(m);
  const f = useCurrentFrame();
  return (
    <>
      <Base g={g} deg={deg} arcR={70} labR={135} t={t} />
      <Stage>
        <Dt p={p} color={VIO} start={pStart ?? -99} r={16} />
        <Txt p={[p[0] + 46, p[1]]} color={VIO} o={pStart === undefined ? 1 : ease(f, pStart + 4, 8)}>P</Txt>
      </Stage>
      <Note x={60} y={noteY} start={note ?? -99} color={C.muted} size={48}>not drawn to scale</Note>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tW = wf(s, 0, 'where');
  return (
    <>
      <Base g={FS(50)} deg="35°" arcR={70} labR={135} t={{ lines: wf(s, 0, 'crossing'), l: NEVER, m: NEVER, o: NEVER, ang: NEVER }} />
      <Stage>
        <Dt p={P0} color={VIO} start={wf(s, 0, 'point')} r={16} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 380, fontSize: 220, fontWeight: 900, color: VIO, opacity: ease(f, tW, 12), transform: `scale(${0.8 + 0.2 * pop(f, tW, 30)})` }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const t1 = at(s, 1, 0);
  const tc = (i: number, w: string) => wf(s, i, w);
  const f = useCurrentFrame();
  const spoken = [tc(4, 'thirty-five'), tc(4, 'fifty-five'), tc(4, 'seventy'), tc(4, 'one hundred ten'), tc(4, 'forty-five'), at(s, 4, 1)];
  const pulse = f < spoken[0] ? -1 : spoken.findIndex((x, i) => f >= x && f < spoken[i + 1]);
  return (
    <>
      <SmallFig m={50} deg="35°" t={{ lines: -99, l: tc(1, 'l'), m: tc(1, 'm'), o: tc(1, 'o'), ang: tc(1, 'thirty-five') }} pStart={tc(2, 'p')} note={tc(1, 'l')} />
      <Question3 on={[t1 + 10, at(s, 2, 0.05), at(s, 3, 0.05)]} style={fadeUp(f, t1 - 8, 10)} />
      <Choices x={960} y={392} start={t1 - 6} pulse={pulse} />
      <Chip x={960} y={500} start={tc(2, 'across l')} color={VIO}>1. across <Tex tex={T`\ell`} size={56} color="#fff" /></Chip>
      <Chip x={960} y={616} start={tc(2, 'across m')} color={VIO}>2. across <Tex tex="m" size={56} color="#fff" /></Chip>
      <Chip x={960} y={732} start={tc(3, 'angle')} color={GRN}>angle {POQ} = ?</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = FS(50);
  const tAny = wf(s, 1, 'anywhere');
  const th = ease(f, tAny, 70);
  const P = th > 0 ? ELL(g, -17 - 360 * th) : P0;
  const tMir = wf(s, 0, 'mirror');
  const tSame = wf(s, 0, 'same distance');
  const t1 = at(s, 1, 0);
  const mini = 1 - ease(f, t1, 10);
  const mx = 1405;
  const A: Pt = [1225, 665];
  const B: Pt = [1585, 665];
  const O = pp(g, 0, 0);
  return (
    <>
      <SmallFig m={50} deg="35°" p={P} />
      <Question3 />
      <Choices x={960} y={392} start={-99} />
      <div style={{ opacity: mini }}>
        <QCard x={960} y={500} w={890} style={{ height: 325, padding: 0 }}>{null}</QCard>
        <Stage>
          <Seg a={[mx, 520]} b={[mx, 808]} color={INK} w={8} dash="18 14" o={ease(f, at(s, 0, 0.02), 10)} />
          <Seg a={[A[0] + 30, A[1]]} b={[mx - 10, A[1]]} color={C.muted} w={6} o={ease(f, tSame, 10)} />
          <Seg a={[mx + 10, B[1]]} b={[B[0] - 30, B[1]]} color={C.muted} w={6} o={ease(f, tSame, 10)} />
          <Dt p={A} color={VIO} start={wf(s, 0, 'flipped')} r={20} />
          <Dt p={B} color={AMB} start={wf(s, 0, 'in a')} r={20} />
          <Txt p={[mx, 548]} size={48} o={ease(f, tMir, 10)}>mirror</Txt>
          <Txt p={[A[0], 600]} size={48} color={VIO} o={ease(f, wf(s, 0, 'flipped'), 10)}>dot</Txt>
          <Txt p={[B[0], 600]} size={48} color={AMB} o={ease(f, wf(s, 0, 'in a'), 10)}>image</Txt>
          <Txt p={[mx, 770]} size={48} o={ease(f, tSame, 10)}>same distance</Txt>
        </Stage>
      </div>
      <Stage>
        <circle cx={O[0]} cy={O[1]} r={24} fill="none" stroke={RED} strokeWidth={6} opacity={ease(f, wf(s, 1, 'but o'), 8)} />
      </Stage>
      <Note x={g.ox + 50} y={g.oy + 40} start={wf(s, 1, 'but o')} color={RED}>not O</Note>
      <Chip x={960} y={520} start={wf(s, 1, 'angle')} color={GRN}>angle {POQ} = ?</Chip>
    </>
  );
};

// Lines drawn at 75 (labelled 65): at 50 the wide angle would be drawn as exactly 130, the variant's answer.
const VFIG = { m: 75, deg: '65°', p: ELL(FS(75), -35), noteY: 322 };
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <SmallFig {...VFIG} t={{ l: NEVER, m: NEVER }} /> : <SmallFig m={50} deg="35°" />}
      {variant ? <VariantCard on={[0, 0]} /> : <Question3 />}
      {!variant && <Choices x={960} y={392} start={-99} />}
      <Pause scene={scene} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

/** The variant's statement (the 65 shows when said). */
const VariantCard: React.FC<{ on: [number, number]; n?: number }> = ({ on, n }) => {
  const f = useCurrentFrame();
  return (
    <QCard x={60} y={132} w={1800}>
      <span style={{ opacity: ease(f, on[0], 10) }}>Two lines cross at O and form an angle of </span>
      <span style={{ opacity: ease(f, n ?? on[0], 10), color: VIO, fontWeight: 900 }}>65°.</span>{' '}
      <span style={{ opacity: ease(f, on[1], 10) }}>P is reflected across one line, and that image is reflected across the other to give Q. What is angle {POQ}?</span>
    </QCard>
  );
};

const Sol1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = FB(35);
  const tC = wf(s, 0, 'handy spot');
  const tP = wf(s, 1, 'p');
  const t10u = wf(s, 1, 'ten');
  const tI = wf(s, 2, 'image');
  const t10d = wf(s, 2, 'ten');
  const tSl = at(s, 2, 0) + 4;
  const t45a = wf(s, 3, 'forty-five');
  const tQs = at(s, 4, 0) + 4;
  const tQ = wf(s, 4, 'q');
  const t45b = wf(s, 4, 'forty-five');
  const t25 = wf(s, 5, 'twenty-five');
  const t7 = at(s, 7, 0);
  const t5 = at(s, 5, 0);
  const lowO = 1 - 0.8 * ease(f, t5, 14);
  const pI = mix(pp(g, g.R, 10), pp(g, g.R, -10), ease(f, tSl + 2, 36));
  const pQ = mix(pp(g, g.R, -10), pp(g, g.R, 80), ease(f, tQs + 2, 38));
  const wedge = ease(f, wf(s, 6, 'together'), 14);
  const R = g.R;
  return (
    <>
      <Base g={g} deg="35°" arcR={185} labR={245} labA={21} />
      <Stage>
        <circle cx={g.ox} cy={g.oy} r={R} fill="none" stroke={GRID} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, tC, 16)} />
        <ArcP g={g} r={R * 0.8} a0={10} a1={80} color={VIO} o={0.16 * wedge} fill />
        {/* P */}
        <Seg a={pp(g, 0, 0)} b={pp(g, R, 10)} color={VIO} w={5} dash="10 10" o={0.7} p={ease(f, tP, 12)} />
        <ArcP g={g} r={130} a0={0} a1={10} color={VIO} p={ease(f, t10u, 12)} />
        <Dt p={pp(g, R, 10)} color={VIO} start={tP} r={17} />
        <Txt p={off(pp(g, R + 4, 10), 6, -52)} color={VIO} o={ease(f, tP + 4, 8)}>P</Txt>
        <Txt p={[880, 472]} size={48} color={VIO} o={ease(f, t10u, 8) * (1 - ease(f, at(s, 3, 0), 10))}>10°</Txt>
        {/* the image */}
        <g opacity={lowO}>
          <Seg a={pp(g, 0, 0)} b={pI} color={AMB} w={5} dash="10 10" o={0.7} p={ease(f, tSl, 6)} />
          <ArcP g={g} r={130} a0={0} a1={-10} color={AMB} p={ease(f, t10d, 12)} />
          <ArcP g={g} r={165} a0={-10} a1={35} color={AMB} p={ease(f, wf(s, 3, 'thirty-five'), 18)} />
          <Txt p={[885, 562]} size={48} color={AMB} o={ease(f, t10d, 8)}>10°</Txt>
          <Txt p={pp(g, 430, 0)} size={48} color={AMB} o={ease(f, t45a, 8)}>45°</Txt>
        </g>
        <Dt p={pI} color={AMB} start={tSl} r={17} o={0.35 + 0.65 * lowO} />
        <Txt p={off(pp(g, R + 4, -10), 6, 56)} color={AMB} o={ease(f, tI, 8) * (0.35 + 0.65 * lowO)}>P'</Txt>
        {/* Q */}
        <Seg a={pp(g, 0, 0)} b={pQ} color={GRN} w={5} dash="10 10" o={0.7} p={ease(f, tQs, 6)} />
        <ArcP g={g} r={165} a0={35} a1={80} color={GRN} p={ease(f, t45b - 10, 16)} />
        <Txt p={pp(g, 372, 57.5)} size={48} color={GRN} o={ease(f, t45b, 8)}>45°</Txt>
        <Dt p={pQ} color={GRN} start={tQs} r={17} />
        <Txt p={off(pp(g, R + 4, 80), 60, -10)} color={GRN} o={ease(f, tQ, 8)}>Q</Txt>
        {/* 25 */}
        <ArcP g={g} r={165} a0={10} a1={35} color={VIO} p={ease(f, t25 - 14, 16)} />
        <Txt p={pp(g, 430, 22.5)} size={48} color={VIO} o={ease(f, t25, 8)}>25°</Txt>
        <Txt p={pp(g, 212, 57)} size={52} color={OK} o={ease(f, t7, 8)}>70°</Txt>
      </Stage>
      <Eq x={990} y={190} parts={[['10', wf(s, 3, 'ten')], ['+\\,35', wf(s, 3, 'thirty-five')], ['=\\,45', t45a]]} lastColor={AMB} />
      <Eq x={990} y={330} parts={[['35', wf(s, 5, 'thirty-five')], ['-\\,10', wf(s, 5, 'minus ten', 1)], ['=\\,25', t25]]} lastColor={VIO} />
      <Eq x={990} y={470} parts={[['25', wf(s, 6, 'twenty-five')], ['+\\,45', wf(s, 6, 'forty-five')], ['=\\,70', t7]]} lastColor={OK} />
      <Choices x={990} y={725} start={-99} hl={f >= t7 ? 2 : -1} />
      <Confetti x={1230} y={770} start={t7} seed={7} />
      <Chime start={lineEnd(s, 7)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = FB(35);
  const gone = 1 - ease(f, at(s, 4, 0), 8);
  const X = 15;
  const R = g.R;
  const tP = wf(s, 0, 'p');
  const tx = wf(s, 0, 'x');
  const tF1 = at(s, 1, 0) + 8;
  const tI = wf(s, 1, 'image');
  const tx2 = wf(s, 1, 'x');
  const tF2 = at(s, 3, 0) + 10;
  const tQ = tF2 + 38;
  const t5 = at(s, 5, 0);
  const slide = ease(f, t5 + 140, 80);
  const a = X + 360 * slide;
  const pI = mix(pp(g, R, X), pp(g, R, -X), ease(f, tF1, 34));
  const pQ = mix(pp(g, R, -X), pp(g, R, 70 + X), ease(f, tF2, 36));
  const faded = 1 - 0.75 * ease(f, at(s, 4, 0), 12);
  const hide = 1 - ease(f, t5 + 124, 12);
  const wedgeO = ease(f, t5 + 128, 12);
  const Pa = pp(g, R, a);
  const inSlide = f >= t5 + 128;
  const Qpos = inSlide ? pp(g, R, a + 70) : pQ;
  const t70 = wf(s, 5, 'seventy', 0, 1);
  return (
    <>
      <Base g={g} deg="35°" arcR={185} labR={242} labA={24} mLow />
      <Stage>
        <circle cx={g.ox} cy={g.oy} r={R} fill="none" stroke={GRID} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, wf(s, 0, 'measure'), 16)} />
        <ArcP g={g} r={R * 0.8} a0={a} a1={a + 70} color={VIO} o={0.16 * wedgeO} fill />
        <Seg a={pp(g, 0, 0)} b={Pa} color={VIO} w={5} dash="10 10" o={0.7} p={ease(f, tP, 12)} />
        <ArcP g={g} r={130} a0={0} a1={X} color={VIO} p={ease(f, tx - 6, 14)} o={faded * hide} />
        <Txt p={pp(g, 440, X / 2)} size={48} color={VIO} italic o={ease(f, tx, 8) * faded * hide}>x°</Txt>
        <Dt p={Pa} color={VIO} start={tP} r={17} />
        <Txt p={off(Pa, 52, -4 + 44 * ease(f, at(s, 6, 0), 10))} color={VIO} o={ease(f, tP + 4, 8)}>P</Txt>
        <g opacity={hide}>
          <Seg a={pp(g, 0, 0)} b={pI} color={AMB} w={5} dash="10 10" o={0.7} p={ease(f, tF1, 8)} />
          <ArcP g={g} r={130} a0={0} a1={-X} color={AMB} p={ease(f, tx2 - 6, 14)} o={faded} />
          <Txt p={pp(g, 440, -X / 2)} size={48} color={AMB} italic o={ease(f, tx2, 8) * faded}>x°</Txt>
          <ArcP g={g} r={165} a0={-X} a1={35} color={AMB} p={ease(f, wf(s, 2, 'up'), 18)} o={faded} />
          <Txt p={pp(g, 455, 0)} size={48} color={AMB} o={ease(f, wf(s, 2, 'plus'), 8) * gone}>x + 35</Txt>
          <Dt p={pI} color={AMB} start={tF1} r={17} />
          <Txt p={[pI[0] + 6, pI[1] + 56]} color={AMB} o={ease(f, tI, 8)}>P'</Txt>
        </g>
        <Seg a={pp(g, 0, 0)} b={Qpos} color={GRN} w={5} dash="10 10" o={0.7} p={ease(f, tF2, 8)} />
        <ArcP g={g} r={165} a0={35} a1={70 + X} color={GRN} p={ease(f, wf(s, 3, 'far'), 18)} o={faded * hide} />
        <Txt p={pp(g, 262, 60)} size={48} color={GRN} o={ease(f, wf(s, 3, 'far'), 8) * gone * hide}>x + 35</Txt>
        <ArcP g={g} r={292} a0={0} a1={70 + X} color={GRN} p={ease(f, wf(s, 4, 'seventy'), 20)} o={hide} />
        <Txt p={pp(g, 232, 60)} size={48} color={GRN} o={ease(f, wf(s, 4, 'seventy'), 8) * hide}>70 + x</Txt>
        <Dt p={Qpos} color={GRN} start={tF2} r={17} />
        <Txt p={[Qpos[0] + 62, Qpos[1] + 4]} color={GRN} o={ease(f, tQ, 8)}>Q</Txt>
        {/* the turn */}
        <ArcArrow g={g} r={360} a0={a} a1={a + 70} color={GRN} p={ease(f, wf(s, 6, 'one turn'), 18)} o={1} />
        <Txt p={pp(g, 208, a + 41)} size={52} color={OK} o={ease(f, t70, 8)}>70°</Txt>
      </Stage>
      <Note x={990} y={150} start={wf(s, 0, 'ten')} end={at(s, 2, 0)} color={C.muted}>was 10° just lucky?</Note>
      <Eq x={990} y={250} parts={[['x', wf(s, 2, 'x')], ['+\\,35', wf(s, 2, 'thirty-five')]]} />
      <Eq x={990} y={380} parts={[['35', wf(s, 4, 'thirty-five', 0, 1)], ['+\\,35', wf(s, 4, 'thirty-five', 0, 2)], ['+\\,x', wf(s, 4, 'x')], ['=\\,70', wf(s, 4, 'seventy')], ['+\\,x', wf(s, 4, 'x', 0, 1)]]} />
      <Eq x={990} y={510} parts={[['(70 + x)', wf(s, 5, 'plus x', 1)], ['-\\,x', wf(s, 5, 'whatever x', 1)], ['=\\,70', t70]]} lastColor={OK} />
      <Eq x={990} y={640} parts={[['2 \\times 35', wf(s, 6, 'double')], ['=\\,70', wf(s, 6, 'between')]]} lastColor={OK} />
      <Eq x={990} y={150} parts={[[<span key="a" style={{ fontSize: 52 }}>2 flips</span>, wf(s, 6, 'two flips')], [<span key="b" style={{ fontSize: 52 }}>= 1 turn</span>, wf(s, 6, 'one turn')]]} />
    </>
  );
};

const TrapRow: React.FC<{ y: number; letter: string; v: string; start: number; strike: number; children?: React.ReactNode }> = ({ y, letter, v, start, strike, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, strike, 10);
  if (f < start) return null;
  const col = s > 0.5 ? RED : INK;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: 140, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ position: 'absolute', left: 36, top: 28, width: 250, height: 84, boxSizing: 'border-box', border: `5px solid ${col}`, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 52, fontWeight: 900, color: col, opacity: 1 - 0.3 * s }}>
        <span style={{ fontSize: 48, color: s > 0.5 ? RED : C.muted }}>{letter}</span>
        {v}
        {s > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `calc(${s * 100}% + 12px)`, background: RED, borderRadius: 4 }} />}
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TrapRow y={140} letter="A" v="35" start={at(s, 0, 0)} strike={wf(s, 0, 'but')} />
      <Note x={400} y={177} start={wf(s, 0, 'angle')}>the angle between the lines</Note>
      <Note x={1180} y={177} start={wf(s, 0, 'turns')} color={OK}>turns twice as far</Note>
      <TrapRow y={300} letter="B" v="55" start={at(s, 1, 0)} strike={wf(s, 1, 'but')} />
      <Eq x={400} y={325} size={60} parts={[['90', wf(s, 1, 'ninety')], ['-\\,35', wf(s, 1, 'thirty-five')], ['=\\,55', wf(s, 1, 'thirty-five')]]} />
      <Note x={950} y={337} start={wf(s, 1, 'right')} color={RED}>no right angle is split</Note>
      <TrapRow y={460} letter="D" v="110" start={at(s, 2, 0)} strike={wf(s, 3, 'nothing')} />
      <Eq x={400} y={485} size={60} parts={[['180', wf(s, 2, 'one hundred eighty')], ['-\\,70', wf(s, 2, 'one hundred eighty')], ['=\\,110', wf(s, 2, 'one hundred eighty')]]} />
      <Note x={950} y={497} start={wf(s, 3, 'seventy')} color={RED}>70 is already angle {POQ}</Note>
      <TrapRow y={620} letter="E" v="145" start={at(s, 4, 0)} strike={wf(s, 5, "isn't")} />
      <Eq x={400} y={645} size={60} parts={[['180', wf(s, 4, 'one hundred eighty')], ['-\\,35', wf(s, 4, 'thirty-five')], ['=\\,145', wf(s, 4, 'thirty-five')]]} />
      <Note x={950} y={657} start={wf(s, 5, 'wide')} color={RED}>the wide angle between the lines</Note>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const n = wf(s, 0, 'sixty-five');
  return (
    <>
      <SmallFig {...VFIG} t={{ l: NEVER, m: NEVER, lines: wf(s, 0, 'lines'), o: wf(s, 0, 'o'), ang: n }} pStart={wf(s, 1, 'p')} note={at(s, 0, 0.1)} />
      <VariantCard on={[wf(s, 0, 'two'), at(s, 1, 0)]} n={n} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = FB(65, 345);
  const R = g.R;
  const tP = wf(s, 0, 'p');
  const t20a = wf(s, 0, 'twenty');
  const tI = wf(s, 0, 'image');
  const t20b = wf(s, 0, 'twenty', 0, 1);
  const tQ = wf(s, 1, 'q');
  const t85a = wf(s, 1, 'eighty-five');
  const t85b = wf(s, 1, 'eighty-five', 0, 1);
  const t45 = wf(s, 2, 'forty-five');
  const wedge = ease(f, wf(s, 3, 'is'), 14);
  const t130 = at(s, 4, 0);
  const pI = mix(pp(g, R, 20), pp(g, R, -20), ease(f, wf(s, 0, 'its'), 30));
  const tQs = wf(s, 1, 'so q');
  const pQ = mix(pp(g, R, -20), pp(g, R, 150), ease(f, tQs, 30));
  const faded = 1 - 0.75 * ease(f, at(s, 2, 0), 12);
  const answerAt = wf(s, 4, 'degrees');
  return (
    <>
      <Base g={g} deg="65°" arcR={185} labR={245} oA={212} names={[T`\text{1st}`, T`\text{2nd}`]} t={{ l: wf(s, 0, 'first'), m: wf(s, 1, 'second') }} />
      <Stage>
        <circle cx={g.ox} cy={g.oy} r={R} fill="none" stroke={GRID} strokeWidth={5} strokeDasharray="14 12" />
        <ArcP g={g} r={R * 0.8} a0={20} a1={150} color={VIO} o={0.16 * wedge} fill />
        <Seg a={pp(g, 0, 0)} b={pp(g, R, 20)} color={VIO} w={5} dash="10 10" o={0.7} p={ease(f, tP, 12)} />
        <Dt p={pp(g, R, 20)} color={VIO} start={tP} r={17} />
        <Txt p={off(pp(g, R + 4, 20), 6, -52)} color={VIO} o={ease(f, tP + 4, 8)}>P</Txt>
        <ArcP g={g} r={130} a0={0} a1={20} color={VIO} p={ease(f, t20a, 12)} o={faded} />
        <Txt p={pp(g, 405, 10)} size={48} color={VIO} o={ease(f, t20a, 8) * faded}>20°</Txt>
        <Seg a={pp(g, 0, 0)} b={pI} color={AMB} w={5} dash="10 10" o={0.7} p={ease(f, wf(s, 0, 'its'), 8)} />
        <ArcP g={g} r={130} a0={0} a1={-20} color={AMB} p={ease(f, t20b, 12)} o={faded} />
        <Txt p={pp(g, 405, -10)} size={48} color={AMB} o={ease(f, t20b, 8) * faded}>20°</Txt>
        <Dt p={pI} color={AMB} start={wf(s, 0, 'its')} r={17} o={0.35 + 0.65 * faded} />
        <Txt p={[pI[0] + 6, pI[1] + 56]} color={AMB} o={ease(f, tI, 8) * (0.35 + 0.65 * faded)}>P'</Txt>
        <ArcP g={g} r={165} a0={-20} a1={65} color={AMB} p={ease(f, wf(s, 1, 'up'), 18)} o={faded} />
        <Txt p={pp(g, 440, 0)} size={48} color={AMB} o={ease(f, t85a, 8) * faded}>85°</Txt>
        <Seg a={pp(g, 0, 0)} b={pQ} color={GRN} w={5} dash="10 10" o={0.7} p={ease(f, tQs, 8)} />
        <ArcP g={g} r={165} a0={65} a1={150} color={GRN} p={ease(f, t85b - 10, 18)} />
        <Txt p={pp(g, 372, 120)} size={48} color={GRN} o={ease(f, t85b, 8)}>85°</Txt>
        <Dt p={pQ} color={GRN} start={tQs} r={17} />
        <Txt p={[pQ[0] - 56, pQ[1] - 6]} color={GRN} o={ease(f, tQ, 8)}>Q</Txt>
        <ArcP g={g} r={165} a0={20} a1={65} color={VIO} p={ease(f, t45 - 14, 16)} />
        <Txt p={pp(g, 420, 38)} size={48} color={VIO} o={ease(f, t45, 8)}>45°</Txt>
        <Txt p={pp(g, 212, 107)} size={52} color={OK} o={ease(f, t130, 8)}>130°</Txt>
      </Stage>
      <Eq x={990} y={190} parts={[['20', wf(s, 1, 'twenty')], ['+\\,65', wf(s, 1, 'sixty-five')], ['=\\,85', t85a]]} lastColor={AMB} />
      <Eq x={990} y={320} parts={[['65', wf(s, 2, 'sixty-five')], ['-\\,20', wf(s, 2, 'minus twenty', 1)], ['=\\,45', t45]]} lastColor={VIO} />
      <Eq x={990} y={450} parts={[['45', wf(s, 3, 'forty-five')], ['+\\,85', wf(s, 3, 'eighty-five')], ['=\\,130', t130]]} lastColor={OK} />
      <Eq x={990} y={640} parts={[['2', wf(s, 5, 'double')], ['\\times\\,65', wf(s, 5, 'sixty-five')], ['=\\,130', wf(s, 5, 'just')]]} lastColor={OK} />
      <Confetti x={1700} y={560} start={answerAt} seed={11} />
      <Chime start={lineEnd(s, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g = FB(35);
  const R = 300;
  const tFlip = wf(s, 0, 'flip');
  const tMorph = wf(s, 0, 'turn');
  const tTwice = wf(s, 0, 'twice');
  const m = ease(f, tMorph, 18);
  return (
    <>
      <Base g={g} deg="35°" arcR={185} labR={242} labA={21} t={{ l: NEVER, m: NEVER }} />
      <Stage>
        <Dt p={pp(g, R, 10)} color={VIO} start={at(s, 0, 0.02)} r={17} />
        <Dt p={pp(g, R, -10)} color={AMB} start={tFlip - 10} r={17} />
        <Dt p={pp(g, R, 80)} color={GRN} start={tFlip + 10} r={17} />
        <ArcArrow g={g} r={355} a0={10} a1={-10} color={AMB} p={ease(f, tFlip, 14)} o={1 - m} />
        <ArcArrow g={g} r={355} a0={-10} a1={80} color={GRN} p={ease(f, tFlip + 16, 22)} o={1 - m} />
        <ArcArrow g={g} r={355} a0={10} a1={80} color={VIO} p={m} o={m} />
      </Stage>
      <Chip x={1000} y={200} start={tFlip} color={AMB} soft>flip</Chip>
      <Chip x={1200} y={200} start={tFlip + 16} color={GRN} soft>flip</Chip>
      <Chip x={1000} y={330} start={tMorph} color={VIO}>2 flips = 1 turn</Chip>
      <Eq x={1000} y={460} parts={[['\\text{turn} = 2 \\times 35^\\circ', tTwice]]} />
      <div style={{ opacity: ease(f, at(s, 1, 0), 10), position: 'absolute', left: 1000, top: 600 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ background: C.violetSoft, color: VIO, borderRadius: 18, padding: '6px 24px', opacity: ease(f, wf(s, 1, 'easy spot'), 8) }}>easy spot</span>
          <span style={{ opacity: ease(f, wf(s, 1, 'any spot'), 8) }}>→</span>
          <span style={{ background: C.primarySoft, color: '#0a8f60', borderRadius: 18, padding: '6px 24px', opacity: ease(f, wf(s, 1, 'any spot'), 8) }}>any spot</span>
        </div>
      </div>
      <SignOff start={at(s, 2, 0.1)} text="Keep flipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two crossing lines with 35° at O, the dot P and a "?" off to the side. No image point, no Q, no answer.
export const Thumb: React.FC = () => {
  const g: Fig = { ox: 200, oy: 400, R: 300, m: 35, ext: 230 };
  const O = pp(g, 0, 0);
  const P = pp(g, 220, 125);
  const lab = (p: Pt, s: string, c = INK, size = 76) => (
    <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={c} stroke={C.bg} strokeWidth={12} paintOrder="stroke">{s}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<div key="a">Where</div>, <div key="b">Does It</div>, <div key="c" style={{ color: RED }}>Land?</div>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Seg a={pp(g, 170, 180)} b={pp(g, 450, 0)} w={11} />
        <Seg a={pp(g, 200, 215)} b={pp(g, 480, 35)} w={11} />
        <ArcP g={g} r={100} a0={0} a1={35} w={9} />
        {lab(pp(g, 175, 17.5), '35°', INK, 54)}
        <circle cx={O[0]} cy={O[1]} r={15} fill={INK} />
        {lab([O[0] + 22, O[1] + 48], 'O')}
        <circle cx={P[0]} cy={P[1]} r={20} fill={VIO} stroke="#fff" strokeWidth={5} />
        {lab([P[0], P[1] - 52], 'P', VIO)}
        {lab([560, 560], '?', GRN, 190)}
      </svg>
    </ThumbFrame>
  );
};
