import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-petals-in-square-6';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y grows UPWARD) ----------
// The square is [0, S] x [0, S] with (0, 0) at the bottom-left on screen. Each half circle has one side as
// its diameter (radius S/2) and bulges inward. A petal runs from a corner to the centre: it is the overlap
// of the two half circles on the sides that meet at that corner. Same picture as the bank figure; here the petals are the shaded part.

const D2R = Math.PI / 180;
type Mapper = (p: Pt) => Pt;

/** Maths coords → pixels: (ox, oy) is the square's bottom-left corner on screen, `unit` px per 1. */
export const plane = (ox: number, oy: number, unit: number): Mapper => (p) => [ox + p[0] * unit, oy - p[1] * unit];

/** Points on a circle from angle a0 to a1 (degrees, maths orientation). */
export const arc = (c: Pt, r: number, a0: number, a1: number, n = 64): Pt[] =>
  range(n + 1).map((i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * D2R;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });

export const path = (pts: Pt[], m: Mapper, close = true) => `M ${pts.map((p) => m(p).map((v) => v.toFixed(2)).join(' ')).join(' L ')}${close ? ' Z' : ''}`;

/** The four half circles: centre (midpoint of a side) and the angle range that stays inside the square. */
export const halves = (S: number) => {
  const r = S / 2;
  return [
    { c: [r, 0] as Pt, a0: 0, a1: 180 }, // bottom
    { c: [0, r] as Pt, a0: -90, a1: 90 }, // left
    { c: [r, S] as Pt, a0: 180, a1: 360 }, // top
    { c: [S, r] as Pt, a0: 90, a1: 270 }, // right
  ];
};

/** Petal k (corner k: bottom-left, bottom-right, top-right, top-left): lens of the two half circles meeting there. */
const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;
export const petal = (S: number, k: number): Pt[] => {
  const r = S / 2;
  const corner: Pt = [CORNERS[k][0] * S, CORNERS[k][1] * S];
  const mid: Pt = [r, r];
  // the two side midpoints next to this corner
  const cs: Pt[] = [[r, corner[1]], [corner[0], r]];
  const piece = (c: Pt, from: Pt, to: Pt) => {
    const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]) / D2R;
    let a1 = Math.atan2(to[1] - c[1], to[0] - c[0]) / D2R;
    while (a1 - a0 > 180) a1 -= 360;
    while (a1 - a0 < -180) a1 += 360;
    return arc(c, r, a0, a1, 40);
  };
  return [...piece(cs[0], corner, mid), ...piece(cs[1], mid, corner).slice(1)];
};

export const square = (S: number): Pt[] => [[0, 0], [S, 0], [S, S], [0, S]];

// colours: petals = violet, the rest of the square = white
const SHADE = C.violet;
const SHADE_OP = 0.45;
const HALF_COLORS = [C.blue, C.amber, C.primary, C.red];

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

const cue = (scene: Scene, i: number, t = 0, off = 0) => at(scene, i, t) + off;

// ---------- the figure ----------
export const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

type FigProps = {
  m: Mapper;
  S?: number;
  draw?: number[]; // progress of each half circle's arc (0…1)
  shade?: number; // opacity of the petal fill (0…1)
  petalHi?: number[]; // green highlight on each petal
  halfHi?: number[]; // coloured fill for each half circle
  sideLabel?: string;
  labelOpacity?: number;
  opacity?: number;
};

const Figure: React.FC<FigProps> = ({ m, S = 6, draw = [1, 1, 1, 1], shade = 1, petalHi = [0, 0, 0, 0], halfHi = [0, 0, 0, 0], sideLabel, labelOpacity = 1, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const H = halves(S);
  const petals = range(4).map((k) => path(petal(S, k), m));
  const sq = path(square(S), m);
  return (
    <g opacity={opacity}>
      <path d={sq} fill={C.card} />
      {petals.map((d, k) => <path key={k} d={d} fill={SHADE} opacity={SHADE_OP * shade} />)}
      {H.map((h, i) => (halfHi[i] > 0 ? <path key={i} d={path(arc(h.c, S / 2, h.a0, h.a1), m)} fill={HALF_COLORS[i]} opacity={0.22 * halfHi[i]} /> : null))}
      {petals.map((d, k) => (petalHi[k] > 0 ? <path key={k} d={d} fill={C.green} opacity={0.55 * petalHi[k]} /> : null))}
      {H.map((h, i) =>
        draw[i] > 0 ? (
          <path key={i} d={path(arc(h.c, S / 2, h.a0, h.a0 + (h.a1 - h.a0) * draw[i]), m, false)} fill="none" stroke={halfHi[i] > 0.5 ? HALF_COLORS[i] : C.ink} strokeWidth={halfHi[i] > 0.5 ? 7 : 5} strokeLinecap="round" />
        ) : null,
      )}
      <path d={sq} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {sideLabel && <Label p={[m([S / 2, 0])[0], m([0, 0])[1] + 46]} text={sideLabel} opacity={labelOpacity} />}
    </g>
  );
};

/** A maths line (KaTeX). */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

// The working figure used by most scenes: side 6 → 560 px, bottom-left at (200, 770).
const P = plane(200, 770, 560 / 6);
const PANEL = 880;

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(690, 800, 90);
  const t = wf(scene, 0, 'half circles');
  const draw = range(4).map((i) => ease(f, t + i * 9, 14));
  const shade = ease(f, wf(scene, 0, 'flower'), 14);
  const hi = ease(f, wf(scene, 0, 'petals'), 14);
  return (
    <>
      <Text x={960} y={140} w={1500} size={76} weight={900} align="center" style={fadeUp(f, 0)}>
        How big are the petals?
      </Text>
      <Stage>
        <Figure m={m} draw={draw} shade={shade} petalHi={[hi, hi, hi, hi]} />
      </Stage>
    </>
  );
};

const CHOICES = ['9\\pi - 18', '18\\pi - 36', '18\\pi - 18', '36\\pi - 72', '36\\pi - 36'];
const choiceRow = () => CHOICES.map((c) => <Tex key={c} tex={c} size={56} />);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(1360, 580, 400 / 6);
  const pulse = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0);
  const arcs = pulse(wf(scene, 2, 'half circle'), wf(scene, 2, 'overlap'));
  const pet = pulse(wf(scene, 3, 'area'), cue(scene, 4));
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1190, background: C.card, borderRadius: 32, padding: '36px 48px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Inside a square with <Mark on={wf(scene, 1, 'side')}>side length 6</Mark>, a <Mark on={wf(scene, 2, 'half circle')}>semicircle is drawn inward on each side</Mark>, as shown. The semicircles overlap in{' '}
        <Mark on={wf(scene, 2, 'four petals')}>four petals</Mark>. What is the <Mark on={wf(scene, 3, 'total area')}>total area of the four shaded petals</Mark>?
      </div>
      <Stage>
        <Figure m={m} sideLabel="6" petalHi={[pet, pet, pet, pet]} />
        {halves(6).map((h, i) => <path key={i} d={path(arc(h.c, 3, h.a0, h.a1), m, false)} fill="none" stroke={HALF_COLORS[i]} strokeWidth={9} opacity={arcs} />)}
      </Stage>
      <Choices x={100} y={710} items={choiceRow()} start={(i) => cue(scene, 0, 0.2) + i * 5} />
    </>
  );
};

/** A fact row on the right panel: text plus maths. */
const Fact: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.primary} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dia = ease(f, wf(scene, 0, 'that side'), 12) * fadeTo(f, cue(scene, 2), 0);
  const rad = ease(f, wf(scene, 1, 'radius'), 14) * fadeTo(f, cue(scene, 2), 0);
  const tAll = wf(scene, 2, 'all four');
  const one = ease(f, wf(scene, 2, 'two half circles'), 12) * fadeTo(f, tAll, 0);
  const all = ease(f, tAll, 14);
  return (
    <>
      <Stage>
        <Figure m={P} halfHi={[Math.max(dia, one), one, 0, 0]} petalHi={[Math.max(one, all), all, all, all]} />
        <line x1={P([0, 0])[0]} y1={P([0, 0])[1]} x2={P([6, 0])[0]} y2={P([6, 0])[1]} stroke={C.blue} strokeWidth={12} strokeLinecap="round" opacity={dia} />
        <Label p={[P([3, 0])[0], P([0, 0])[1] + 46]} text="6" color={dia > 0.5 ? C.blue : C.ink} />
        <g opacity={rad}>
          <line x1={P([3, 0])[0]} y1={P([3, 0])[1]} x2={P([3, 3])[0]} y2={P([3, 3])[1]} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
          <circle cx={P([3, 0])[0]} cy={P([3, 0])[1]} r={11} fill={C.amber} />
          <Label p={P([3.45, 0.9])} text="3" color={C.amber} />
        </g>
      </Stage>
      <Fact y={250} start={wf(scene, 0, 'diameter')}>
        <span>Diameter</span>
        <Tex tex="= 6" size={56} color={C.blue} />
      </Fact>
      <Fact y={370} start={wf(scene, 1, 'three')}>
        <span>Radius</span>
        <Tex tex="= 3" size={56} color={C.amber} />
      </Fact>
      <Fact y={490} start={wf(scene, 2, 'overlap')}>
        <span>Petal = two half circles overlap</span>
      </Fact>
      <Fact y={610} start={tAll}>
        <span>Goal: all 4 petals</span>
      </Fact>
    </>
  );
};

const makePause = (S: number, prompt: string, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(200, 650, 430 / S);
  return (
    <>
      <Stage>
        <Figure m={m} S={S} sideLabel={String(S)} />
      </Stage>
      <Text x={1330} y={105} w={1000} size={52} weight={900} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1330} y={455} tick={TICK} />
      {choices && <Choices x={100} y={725} items={choiceRow()} start={(i) => 8 + i * 4} />}
    </>
  );
};

// ----- Solution 1 -----

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = ease(f, wf(scene, 1, 'four small'), 20);
  const hi = range(4).map((k) => ease(f, wf(scene, 2, 'exactly one') + k * 10, 10) * fadeTo(f, cue(scene, 3), 0));
  const z = ease(f, wf(scene, 3, 'bottom'), 30);
  const m = plane(200, 770, interpolate(z, [0, 1], [560 / 6, 500 / 3]));
  const clip = [m([0, 0]), m([3, 3])];
  const gone = fadeTo(f, wf(scene, 3, 'zoom'), 0);
  return (
    <>
      <Pill x={PANEL + 80} y={180} color={C.violet} style={{ ...fadeUp(f, wf(scene, 0, 'plan')), opacity: ease(f, wf(scene, 0, 'plan'), 12) * gone, fontSize: 48 }}>
        Plan: find one petal first
      </Pill>
      <Stage>
        <defs>
          <clipPath id="bl">
            <rect x={clip[0][0]} y={clip[1][1]} width={clip[1][0] - clip[0][0]} height={clip[0][1] - clip[1][1]} />
          </clipPath>
          <clipPath id="notbl">
            <path clipRule="evenodd" d={`M -10 -10 H 1930 V 1090 H -10 Z M ${clip[0][0]} ${clip[1][1]} H ${clip[1][0]} V ${clip[0][1]} H ${clip[0][0]} Z`} />
          </clipPath>
        </defs>
        {z <= 0 ? (
          <Figure m={m} petalHi={hi} />
        ) : (
          <>
            <g clipPath="url(#notbl)">
              <Figure m={m} opacity={1 - z} />
            </g>
            <g clipPath="url(#bl)">
              <Figure m={m} />
            </g>
          </>
        )}
        <g opacity={cut * (1 - z)}>
          <line x1={m([3, 0])[0]} y1={m([3, 0])[1]} x2={m([3, 6])[0]} y2={m([3, 6])[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" />
          <line x1={m([0, 3])[0]} y1={m([0, 3])[1]} x2={m([6, 3])[0]} y2={m([6, 3])[1]} stroke={C.ink} strokeWidth={4} strokeDasharray="14 10" />
        </g>
        <rect x={clip[0][0]} y={clip[1][1]} width={clip[1][0] - clip[0][0]} height={clip[0][1] - clip[1][1]} fill="none" stroke={C.green} strokeWidth={8} opacity={ease(f, wf(scene, 3, 'zoom'), 10)} />
        <Label p={[m([1.5, 0])[0], m([0, 0])[1] + 46]} text="3" opacity={cut} />
        <Label p={[m([0, 1.5])[0] - 44, m([0, 1.5])[1]]} text="3" opacity={cut} />
      </Stage>
      <Text x={PANEL + 80} y={350} w={950} size={52} weight={800} style={{ ...fadeUp(f, wf(scene, 1, 'each three')), opacity: ease(f, wf(scene, 1, 'each three'), 14) * gone }}>
        4 small squares, each 3 by 3
      </Text>
      <Text x={PANEL + 80} y={480} w={950} size={52} weight={800} color={C.green} style={{ ...fadeUp(f, wf(scene, 2, 'one petal')), opacity: ease(f, wf(scene, 2, 'one petal'), 14) * gone }}>
        One petal in each
      </Text>
    </>
  );
};

// The zoomed small square: maths coords 0…3, the same plane the zoom ends on.
const Z = plane(200, 770, 500 / 3);
const QB = [[3, 0] as Pt, ...arc([3, 0], 3, 180, 90)]; // bottom half circle's quarter
const QL = [[0, 3] as Pt, ...arc([0, 3], 3, -90, 0)]; // left half circle's quarter
const LENS = petal(6, 0);
const TRI: Pt[] = [[0, 0], [3, 0], [3, 3]];
const SLICE: Pt[] = arc([3, 0], 3, 180, 90); // closed back along the diagonal
const R45: Pt = [3 - 3 * Math.SQRT1_2, 3 * Math.SQRT1_2];

const Zoomed: React.FC<{ q: number; lens: number; diag: number; blue: number; triIn: number; away: number; slice: number; sector: number; triHi: number }> = ({ q, lens, diag, blue, triIn, away, slice, sector, triHi }) => {
  const shift = away * 140;
  return (
    <Stage>
      <path d={path(square(3), Z)} fill={C.card} />
      <path d={path(LENS, Z)} fill={SHADE} opacity={SHADE_OP * (1 - q)} />
      <path d={path(QB, Z)} fill={C.blue} opacity={0.18 * q * (1 - blue)} />
      <path d={path(QL, Z)} fill={C.amber} opacity={0.18 * q * (1 - blue)} />
      <path d={path(SLICE, Z)} fill={C.blue} opacity={0.4 * blue * (1 - slice)} />
      <path d={path(TRI, Z)} fill={C.blue} opacity={0.4 * blue * (1 - triIn)} />
      <path d={path(SLICE, Z)} fill={C.green} opacity={0.55 * slice} />
      <path d={path(arc([3, 0], 3, 180, 90), Z, false)} fill="none" stroke={q > 0.5 ? C.blue : C.ink} strokeWidth={q > 0.5 ? 8 : 5} />
      <path d={path(arc([0, 3], 3, -90, 0), Z, false)} fill="none" stroke={q > 0.5 && blue < 0.5 ? C.amber : C.ink} strokeWidth={q > 0.5 ? 8 : 5} />
      <path d={path(square(3), Z)} fill="none" stroke={C.ink} strokeWidth={6} />
      <line x1={Z([0, 0])[0]} y1={Z([0, 0])[1]} x2={Z([0, 0])[0] + (Z([3, 3])[0] - Z([0, 0])[0]) * diag} y2={Z([0, 0])[1] + (Z([3, 3])[1] - Z([0, 0])[1]) * diag} stroke={C.ink} strokeWidth={5} strokeDasharray="16 10" opacity={diag > 0 ? 1 : 0} />
      <path d={path(LENS, Z)} fill="none" stroke={C.green} strokeWidth={10} opacity={lens} />
      {triIn > 0 && away < 1 && (
        <g transform={`translate(${shift} ${shift * 0.6})`} opacity={triIn * (1 - away)}>
          <path d={path(TRI, Z)} fill={C.card} />
          <path d={path(TRI, Z)} fill={C.red} fillOpacity={0.18} stroke={C.red} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
      <g opacity={sector}>
        <path d={path(QB, Z)} fill={C.blue} fillOpacity={0.22} stroke={C.blue} strokeWidth={7} strokeLinejoin="round" />
        <line x1={Z([3, 0])[0]} y1={Z([3, 0])[1]} x2={Z(R45)[0]} y2={Z(R45)[1]} stroke={C.blue} strokeWidth={8} strokeLinecap="round" />
        <Label p={Z([2.43, 1.56])} text="3" color={C.blue} />
      </g>
      <g opacity={triHi}>
        <path d={path(TRI, Z)} fill={C.red} fillOpacity={0.14} stroke={C.red} strokeWidth={7} strokeLinejoin="round" />
      </g>
      <circle cx={Z([3, 0])[0]} cy={Z([3, 0])[1]} r={12} fill={C.blue} opacity={q} />
      <Label p={[Z([1.5, 0])[0], Z([0, 0])[1] + 46]} text="3" color={triHi > 0.5 ? C.red : C.ink} />
      <Label p={[Z([3, 0])[0] + 42, Z([3, 1.5])[1]]} text="3" color={triHi > 0.5 ? C.red : C.ink} />
    </Stage>
  );
};

const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, wf(scene, 0, 'two half circles'), 16);
  const lens = ease(f, wf(scene, 1, 'overlap'), 12) * fadeTo(f, cue(scene, 2), 0);
  const diag = ease(f, wf(scene, 1, 'diagonal'), 20);
  const blue = ease(f, wf(scene, 2, 'blue'), 12);
  const triIn = ease(f, wf(scene, 2, 'triangle'), 10);
  const away = ease(f, wf(scene, 2, 'under'), 18);
  const slice = ease(f, wf(scene, 3, 'exactly'), 14);
  const sector = ease(f, cue(scene, 4), 12) * fadeTo(f, cue(scene, 5), 0);
  const triHi = ease(f, cue(scene, 5), 12) * fadeTo(f, cue(scene, 6), 0);
  const early = fadeTo(f, cue(scene, 4), 0);
  const whole = wf(scene, 4, 'nine pi');
  const icon = ease(f, whole, 12);
  return (
    <>
      <Zoomed q={q} lens={lens} diag={diag} blue={blue} triIn={triIn} away={away} slice={slice} sector={sector} triHi={triHi} />
      <Pill x={PANEL + 60} y={150} color={C.violet} style={{ ...fadeUp(f, cue(scene, 0, 0.1)), fontSize: 48 }}>Zoom in: one small square</Pill>
      <Text x={PANEL + 60} y={260} w={980} size={52} weight={800} style={{ ...fadeUp(f, wf(scene, 1, 'two equal')), opacity: ease(f, wf(scene, 1, 'two equal'), 12) * early }}>
        Petal = <span style={{ color: C.green }}>2 equal slices</span>
      </Text>
      <Eq x={PANEL} y={380} start={wf(scene, 2, 'take')} opacity={early} color={C.green} tex="\text{slice} = {\color{#3c83f6}\text{quarter circle}} - {\color{#ef4343}\text{triangle}}" size={56} />
      <Eq x={PANEL} y={245} start={whole} color={C.ink} tex="\text{whole circle} = \pi \times 3^2 = 9\pi" size={56} />
      <Stage>
        <g opacity={icon}>
          <circle cx={1790} cy={285} r={62} fill={C.card} stroke={C.blue} strokeWidth={5} />
          <path d="M 1790 285 L 1728 285 A 62 62 0 0 1 1790 223 Z" fill={C.blue} opacity={0.45} />
        </g>
      </Stage>
      <Eq x={PANEL} y={345} start={wf(scene, 4, 'quarter')} color={C.blue} tex="\text{quarter circle} = \dfrac{9\pi}{4}" size={56} />
      <Eq x={PANEL} y={522} start={wf(scene, 5, 'nine')} color={C.red} tex="\text{triangle} = \dfrac{3 \times 3}{2} = \dfrac{9}{2}" size={56} />
      <Eq x={PANEL} y={700} start={wf(scene, 6, 'nine pi')} color={C.green} tex="\text{slice} = \dfrac{9\pi}{4} - \dfrac{9}{2}" size={56} />
      <Boxed x={PANEL - 24} y={690} w={530} h={164} start={wf(scene, 6, 'two')} />
    </>
  );
};

const PETAL_SPOTS: Pt[] = [[1.5, 1.5], [4.5, 1.5], [4.5, 4.5], [1.5, 4.5]];

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = range(4).map((k) => ease(f, cue(scene, 1) + k * 10, 10) * fadeTo(f, wf(scene, 3, 'eighteen'), 0));
  const reveal = wf(scene, 3, 'eighteen');
  const done = lineEnd(scene, 3);
  return (
    <>
      <Stage>
        <Figure m={P} sideLabel="6" petalHi={hi} />
        {PETAL_SPOTS.map((p, k) => <Label key={k} p={P(p)} text={`${k + 1}`} size={52} opacity={hi[k]} />)}
      </Stage>
      <Eq x={PANEL} y={130} start={wf(scene, 0, 'two slices')} tex="\text{petal} = 2\left(\dfrac{9\pi}{4} - \dfrac{9}{2}\right)" size={56} />
      <Eq x={PANEL + 150} y={306} start={wf(scene, 0, 'nine pi')} tex="= \dfrac{9\pi}{2} - 9" size={56} />
      <Eq x={PANEL} y={462} start={wf(scene, 2, 'multiply')} tex="\text{4 petals} = 4 \times \left(\dfrac{9\pi}{2} - 9\right)" size={56} color={C.green} />
      <Eq x={PANEL + 190} y={638} start={reveal} tex="= 18\pi - 36" size={76} color={C.green} />
      <Eq x={PANEL} y={765} start={wf(scene, 4, 'fifty')} tex="\approx 20.5 \approx 57\% \text{ of } 36" size={56} color={C.muted} />
      <Answer x={1755} y={690} value="B" chime={CHIME} start={done} />
      <Confetti x={1755} y={690} start={done} seed={5} />
    </>
  );
};

// ----- Solution 2 -----

const SPOTS_1: Pt[] = [[3, 0.68], [0.68, 3], [3, 5.32], [5.32, 3]]; // in exactly one half circle
const TRIS: Pt[][] = [ // same order as halves(): bottom, left, top, right
  [[0, 0], [6, 0], [3, 3]],
  [[0, 0], [0, 6], [3, 3]],
  [[0, 6], [6, 6], [3, 3]],
  [[6, 0], [6, 6], [3, 3]],
];

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'add up');
  const step = 18;
  const lit0 = range(4).map((i) => ease(f, t0 + i * step, 8) * fadeTo(f, i < 3 ? t0 + (i + 1) * step : cue(scene, 1), 0, 8));
  const arcs = ease(f, t0, 8) * fadeTo(f, cue(scene, 3), 0);
  // L3: each triangle with its own half circle, one after the other
  const tT = wf(scene, 3, 'each triangle');
  const gap = Math.max(12, Math.floor((cue(scene, 4) - tT) / 4));
  const tri = range(4).map((i) => ease(f, tT + i * gap, 8) * fadeTo(f, i < 3 ? tT + (i + 1) * gap : cue(scene, 4), 0, 8));
  const tBT = cue(scene, 4);
  const tLR = wf(scene, 4, 'no spot');
  const bt = ease(f, tBT, 10) * fadeTo(f, tLR, 0, 8);
  const lr = ease(f, tLR, 10) * fadeTo(f, cue(scene, 5), 0);
  const lit = [Math.max(lit0[0], tri[0], bt), Math.max(lit0[1], tri[1], lr), Math.max(lit0[2], tri[2], bt), Math.max(lit0[3], tri[3], lr)];
  const diag = ease(f, wf(scene, 3, 'diagonals'), 16) * fadeTo(f, cue(scene, 5), 0);
  const centre = ease(f, wf(scene, 4, 'center'), 12) * fadeTo(f, cue(scene, 5), 0);
  const ones = ease(f, wf(scene, 5, 'white spots'), 12);
  const twos = ease(f, wf(scene, 5, 'twice'), 12);
  const top = fadeTo(f, cue(scene, 8), 0);
  const block = (a: number, b: number) => ease(f, a, 12) * fadeTo(f, b, 0);
  return (
    <>
      <Stage>
        <Figure m={P} sideLabel="6" halfHi={lit} shade={1 - 0.6 * arcs} />
        {halves(6).map((h, i) => <path key={i} d={path(arc(h.c, 3, h.a0, h.a1), P, false)} fill="none" stroke={HALF_COLORS[i]} strokeWidth={7} opacity={arcs * ease(f, t0 + i * step, 8)} />)}
        {TRIS.map((t, i) => (tri[i] > 0 ? <path key={i} d={path(t, P)} fill={HALF_COLORS[i]} fillOpacity={0.35} stroke={HALF_COLORS[i]} strokeWidth={6} strokeLinejoin="round" opacity={tri[i]} /> : null))}
        <g opacity={diag}>
          <line x1={P([0, 0])[0]} y1={P([0, 0])[1]} x2={P([6, 6])[0]} y2={P([6, 6])[1]} stroke={C.ink} strokeWidth={5} strokeDasharray="16 10" />
          <line x1={P([0, 6])[0]} y1={P([0, 6])[1]} x2={P([6, 0])[0]} y2={P([6, 0])[1]} stroke={C.ink} strokeWidth={5} strokeDasharray="16 10" />
        </g>
        {SPOTS_1.map((p, i) => <Label key={i} p={P(p)} text="1" color={C.blue} size={56} opacity={ones} />)}
        {PETAL_SPOTS.map((p, i) => <Label key={i} p={P(p)} text="2" color={C.ink} size={56} opacity={twos} />)}
        <circle cx={P([3, 3])[0]} cy={P([3, 3])[1]} r={28} fill="none" stroke={C.green} strokeWidth={9} opacity={centre} />
      </Stage>
      <Eq x={PANEL} y={135} start={wf(scene, 1, 'half circle')} opacity={top} tex="\text{half circle} = \dfrac{\pi \times 3^2}{2} = \dfrac{9\pi}{2}" size={56} />
      <Eq x={PANEL} y={295} start={wf(scene, 2, 'eighteen')} opacity={top} tex="4 \times \dfrac{9\pi}{2} = 18\pi" size={56} />
      <Text x={PANEL} y={455} w={1000} size={52} weight={800} style={{ opacity: block(wf(scene, 3, 'no gaps'), cue(scene, 5)) }}>
        No gaps: the whole square is covered
      </Text>
      <Text x={PANEL} y={550} w={1000} size={52} weight={800} style={{ opacity: block(wf(scene, 4, 'no spot'), cue(scene, 5)) }}>
        No spot is inside three of them
      </Text>
      <Text x={PANEL} y={450} w={420} size={52} weight={800} color={C.blue} style={{ opacity: block(wf(scene, 5, 'once'), cue(scene, 8)) }}>
        White: once
      </Text>
      <Text x={PANEL + 460} y={450} w={500} size={52} weight={800} style={{ opacity: block(wf(scene, 5, 'twice'), cue(scene, 8)) }}>
        Petals: twice
      </Text>
      <Eq x={PANEL} y={545} start={wf(scene, 6, 'eighteen')} opacity={top} tex="18\pi = \text{square} + \text{petals}" size={58} />
      <Eq x={PANEL} y={645} start={wf(scene, 7, 'thirty six')} opacity={top} tex="\text{square} = 6 \times 6 = 36" size={56} />
      <Eq x={PANEL} y={750} start={wf(scene, 7, 'eighteen')} opacity={top} tex="\text{petals} = 18\pi - 36" color={C.green} size={60} />
      <div style={{ position: 'absolute', left: PANEL, top: 320, width: 920, background: C.card, border: `6px solid ${C.amber}`, borderRadius: 28, padding: '30px 40px', fontSize: 56, fontWeight: 900, lineHeight: 1.35, ...fadeUp(f, cue(scene, 8, 0.1)) }}>
        Covers it all,<br />overlaps two at a time?<br /><span style={{ color: C.violet }}>Count twice!</span>
      </div>
    </>
  );
};

// ----- traps -----

/** Mini figure for trap card i (same order as the choices). */
const MiniFig: React.FC<{ i: number }> = ({ i }) => {
  const full = i === 4;
  const m = full ? plane(67, 193, 21) : plane(20, 240, 220 / 6);
  const sq = path(square(6), m);
  const petals = range(4).map((k) => path(petal(6, k), m));
  return (
    <svg width={260} height={260} viewBox="0 0 260 260">
      <path d={sq} fill={C.card} />
      {i === 2 && <path d={path([[0, 0], [6, 0], [6, 3], [0, 3]], m)} fill={C.red} opacity={0.3} />}
      {(i === 1 || i === 2 || i === 3) && petals.map((d, k) => <path key={k} d={d} fill={SHADE} opacity={0.55} />)}
      {i === 0 && range(4).map((k) => <path key={k} d={path(petal(6, k).slice(0, 41), m)} fill={C.red} opacity={0.6} />)}
      {full
        ? halves(6).map((h, k) => <path key={k} d={path(arc(h.c, 3, 0, 360), m)} fill={C.red} fillOpacity={0.14} stroke={C.red} strokeWidth={3} />)
        : halves(6).map((h, k) => <path key={k} d={path(arc(h.c, 3, h.a0, h.a1), m, false)} fill="none" stroke={C.ink} strokeWidth={3} />)}
      <path d={sq} fill="none" stroke={C.ink} strokeWidth={4} />
      {i === 3 && <rect x={65} y={90} width={130} height={80} rx={18} fill={C.card} stroke={C.red} strokeWidth={4} />}
      {i === 3 && <Label p={[130, 131]} text="× 2" size={64} color={C.red} />}
    </svg>
  );
};

const NOTES = ['one slice per petal', 'the petals', 'took away half the square', 'doubled at the end', 'full circles'];
const APPROX = ['', '', '\\approx 38.5', '\\approx 41', '\\approx 77'];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wrongAt = [wf(scene, 0, 'nine pi'), -1, wf(scene, 1, 'eighteen'), wf(scene, 2, 'thirty'), wf(scene, 3, 'thirty')];
  const noteAt = [wf(scene, 0, 'one slice'), -1, wf(scene, 1, 'half of'), wf(scene, 2, 'doubled'), wf(scene, 3, 'full circles')];
  const rightAt = wf(scene, 4, 'bigger');
  const big = wf(scene, 4, 'more than');
  return (
    <>
      <div style={{ position: 'absolute', left: 87, top: 160, display: 'flex', gap: 24 }}>
        {CHOICES.map((c, i) => {
          const right = i === 1 && f >= rightAt;
          const wrong = i !== 1 && f >= wrongAt[i];
          const border = wrong ? C.red : right ? C.green : 'transparent';
          return (
            <div key={c} style={{ width: 330, ...fadeUp(f, 8 + i * 6, 12) }}>
              <div style={{ height: 424, background: C.card, borderRadius: 28, border: `6px solid ${border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
                <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 6 }}>{'ABCDE'[i]}</div>
                <div style={{ height: 84, display: 'flex', alignItems: 'center' }}>
                  <Tex tex={c} size={56} color={wrong ? C.red : right ? C.green : C.ink} />
                </div>
                <div style={{ opacity: i === 1 ? ease(f, rightAt, 12) : ease(f, wrongAt[i], 12) }}>
                  <MiniFig i={i} />
                </div>
                {(wrong || right) && (
                  <div style={{ position: 'absolute', top: -26, right: -20, width: 64, height: 64, borderRadius: '50%', background: wrong ? C.red : C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {wrong ? '✗' : '✓'}
                  </div>
                )}
              </div>
              <div style={{ marginTop: 14, height: 165, fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.12, color: i === 1 ? C.green : C.ink, ...fadeUp(f, i === 1 ? rightAt : noteAt[i]) }}>
                {NOTES[i]}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, big + Math.max(0, i - 2) * 8) }}>
                {APPROX[i] && <Tex tex={`${APPROX[i]} > 36`} size={56} color={C.red} />}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

// ----- variant -----

const P8 = plane(1150, 770, 540 / 8);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={200} color={C.violet} style={{ ...fadeUp(f, cue(scene, 0)), fontSize: 48 }}>Your turn!</Pill>
      <Text x={120} y={340} w={900} size={64} weight={900} style={fadeUp(f, wf(scene, 0, 'square'))}>
        A square with side 8
      </Text>
      <Text x={120} y={470} w={900} size={52} weight={700} style={fadeUp(f, wf(scene, 1, 'what'))}>
        Same four half circles inside. What is the total area of the four petals?
      </Text>
      <Stage>
        <Figure m={P8} S={8} sideLabel="8" draw={range(4).map((i) => ease(f, wf(scene, 1, 'half circles') + i * 8, 14))} shade={ease(f, wf(scene, 1, 'drawn'), 20)} labelOpacity={ease(f, wf(scene, 0, 'eight'), 10)} />
      </Stage>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = plane(200, 770, 560 / 8);
  const rad = ease(f, wf(scene, 0, 'radius'), 12);
  const done = lineEnd(scene, 3);
  return (
    <>
      <Stage>
        <Figure m={m} S={8} sideLabel="8" petalHi={range(4).map(() => ease(f, done, 12))} />
        <g opacity={rad}>
          <line x1={m([4, 0])[0]} y1={m([4, 0])[1]} x2={m([4, 4])[0]} y2={m([4, 4])[1]} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
          <circle cx={m([4, 0])[0]} cy={m([4, 0])[1]} r={11} fill={C.amber} />
          <Label p={m([4.6, 1.2])} text="4" color={C.amber} />
        </g>
      </Stage>
      <Eq x={PANEL} y={150} start={wf(scene, 0, 'four')} tex="\text{radius} = 4" color={C.amber} size={56} />
      <Eq x={PANEL} y={260} start={wf(scene, 1, 'sixteen')} tex="\pi \times 4^2 = 16\pi" size={56} />
      <Eq x={PANEL} y={370} start={wf(scene, 1, 'eight pi')} tex="\text{half circle} = 8\pi" size={56} />
      <Eq x={PANEL} y={480} start={wf(scene, 2, 'thirty')} tex="4 \times 8\pi = 32\pi" size={56} />
      <Eq x={PANEL} y={590} start={wf(scene, 2, 'eight times')} tex="\text{square} = 8 \times 8" size={56} />
      <Eq x={PANEL} y={715} start={wf(scene, 3, 'thirty')} tex="\text{petals} = 32\pi - 64" color={C.green} size={76} />
      <Answer x={1720} y={400} value="✓" chime={CHIME} start={done} />
      <Confetti x={1720} y={400} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, cue(scene, 2), 0);
  const m = plane(1320, 660, 380 / 6);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 170, width: 1640, height: 570, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 50, fontSize: 52, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 150, width: 1020, fontSize: 58, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, cue(scene, 0)) }}>
          Add up overlapping areas, and the overlap is counted twice.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 400, ...fadeUp(f, cue(scene, 1)) }}>
          <Tex tex="\text{overlap} = \text{shapes added} - \text{covered}" size={56} color={C.violet} />
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, cue(scene, 0, 0.4), 14) * cardOut}>
          <Figure m={m} />
          {SPOTS_1.map((p, i) => <Label key={i} p={m(p)} text="1" color={C.blue} size={48} />)}
          {PETAL_SPOTS.map((p, i) => <Label key={i} p={m(p)} text="2" size={48} />)}
        </g>
      </Stage>
      <SignOff start={wf(scene, 2, 'grab')} text="Happy drawing!" />
      <Confetti x={960} y={380} start={wf(scene, 2, 'happy')} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(6, 'Side 6: total area of the petals?', true),
  split: Split,
  slice: Slice,
  total: Total,
  count: Count,
  traps: Traps,
  variant: Variant,
  try2: makePause(8, 'Side 8: total area of the petals?', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): hook + the flower figure, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Measure the', <span style={{ color: C.red }}>Flower?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Figure m={plane(70, 560, 90)} sideLabel="6" />
    </svg>
  </ThumbFrame>
);
