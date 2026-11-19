import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-point-in-rectangle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y grows UPWARD) ----------
// Bank figure: A bottom-left, B bottom-right, C top-right, D top-left, P inside. 1 unit = 38 px here.
// Gaps (verify.py, never shown as numbers): x = P to the left side, y = P to the right side,
// h = P above the bottom, k = P below the top.
type Corner = 'A' | 'B' | 'C' | 'D';
type Gap = 'x' | 'y' | 'h' | 'k';
const CORNERS: Corner[] = ['A', 'B', 'C', 'D'];
const GAPS: Gap[] = ['x', 'y', 'h', 'k'];

const MAIN = { w: 13.22, h: 14.41, p: [4.49, 2.2] as Pt };
const VAR = { w: 7.48, h: 8.02, p: [1.6, 1.2] as Pt };
const plane = (ox: number, oy: number, unit: number) => (p: Pt): Pt => [ox + p[0] * unit, oy - p[1] * unit];
const M = plane(150, 760, 38);
const VM = plane(150, 760, 66);
const PANEL = 900;

const GAPCOL: Record<Gap, string> = { x: C.violet, y: C.blue, h: C.primary, k: '#e0449b' };
const TINTS = [C.violet, C.blue, C.primary, '#e0449b'];
const PAIRCOL: Record<Corner, string> = { A: C.violet, C: C.violet, B: C.blue, D: C.blue };
const gx = (g: Gap) => `{\\color{${GAPCOL[g]}}${g}}`;
const X = gx('x');
const Y = gx('y');
const H = gx('h');
const K = gx('k');

const pls = (f: number, s: number, d = 24) => interpolate(f, [s, s + d / 2, s + d], [0, 1, 0], clamp);

const cpts = (w: number, h: number): Record<Corner, Pt> => ({ A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] });

// ---------- drawing helpers ----------

const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

/** Dimension line from a to b with arrow heads and a maths label. */
const Dim: React.FC<{ a: Pt; b: Pt; color: string; opacity: number; label: string; lx?: number; ly?: number; size?: number; width?: number }> = ({ a, b, color, opacity, label, lx = 0, ly = 0, size = 52, width = 5 }) => {
  if (opacity <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (q: Pt, d: number) => {
    const hh = (s: number) => [q[0] - d * 16 * Math.cos(ang + s), q[1] - d * 16 * Math.sin(ang + s)].join(' ');
    return `M ${hh(0.55)} L ${q[0]} ${q[1]} L ${hh(-0.55)}`;
  };
  return (
    <g opacity={opacity}>
      <g stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <path d={head(b, 1)} />
        <path d={head(a, -1)} />
      </g>
      <Label p={[(a[0] + b[0]) / 2 + lx, (a[1] + b[1]) / 2 + ly]} text={label} color={color} size={size} />
    </g>
  );
};

type FigProps = {
  m: (p: Pt) => Pt;
  w: number;
  h: number;
  p: Pt;
  progress?: number;
  letters?: number;
  tags?: Partial<Record<Corner, string>>;
  tagCol?: Partial<Record<Corner, string>>;
  tagOp?: Partial<Record<Corner, number>>;
  tagSize?: number;
  hi?: Partial<Record<Corner, number>>; // highlighted segment amount 0..1
  segCol?: Partial<Record<Corner, string>>;
  segOp?: number;
  glow?: Partial<Record<Corner, number>>;
  glowCol?: Partial<Record<Corner, string>>;
  tints?: number[]; // BL, BR, TR, TL
  cross?: number;
  dims?: Partial<Record<Gap, number>>;
  pulse?: Partial<Record<Gap, number>>;
  tri?: number;
  rect?: number;
  pDot?: number;
  children?: React.ReactNode;
};

/** Rectangle ABCD with P joined to all four corners. Optional cross lines, tints and the four gaps x, y, h, k. */
const Fig: React.FC<FigProps> = ({ m, w, h, p, progress = 1, letters = 1, tags = {}, tagCol = {}, tagOp = {}, tagSize = 48, hi = {}, segCol = {}, segOp = 1, glow = {}, glowCol = {}, tints = [], cross = 0, dims = {}, pulse = {}, tri = 0, rect = 0, pDot = 1, children }) => {
  const cp = cpts(w, h);
  const P = m(p);
  const seg = Math.max(0, Math.min(1, progress * 1.5 - 0.5));
  const box = Math.min(1, progress * 1.5);
  const outline = [cp.A, cp.B, cp.C, cp.D].map(m);
  const outlineD = `M ${outline.map((q) => q.join(' ')).join(' L ')} Z`;
  const perim = 2 * (Math.abs(outline[1][0] - outline[0][0]) + Math.abs(outline[0][1] - outline[3][1]));
  const off: Record<Corner, Pt> = { A: [-34, 36], B: [34, 36], C: [34, -36], D: [-34, -36] };
  const quads: Pt[][] = [
    [[0, 0], [p[0], 0], [p[0], p[1]], [0, p[1]]],
    [[p[0], 0], [w, 0], [w, p[1]], [p[0], p[1]]],
    [[p[0], p[1]], [w, p[1]], [w, h], [p[0], h]],
    [[0, p[1]], [p[0], p[1]], [p[0], h], [0, h]],
  ];
  const lp = m([0, p[1]]);
  const rp = m([w, p[1]]);
  const bp = m([p[0], 0]);
  const tp = m([p[0], h]);
  const mid = (c: Corner): Pt => {
    const dx = m(cp[c])[0] - P[0];
    const dy = m(cp[c])[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const sgn = nx > 0 ? 1 : -1; // beside the line, never on it
    const gap = tagSize * 0.75;
    return [P[0] + dx * 0.62 + nx * sgn * gap, P[1] + dy * 0.62 + ny * sgn * gap];
  };
  return (
    <g>
      <path d={outlineD} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeDasharray={perim} strokeDashoffset={perim * (1 - box)} opacity={box > 0 ? 1 : 0} />
      <path d={outlineD} fill="none" stroke={C.primary} strokeWidth={14} strokeLinejoin="round" opacity={rect * 0.8} />
      {quads.map((q, i) => (tints[i] ?? 0) > 0 && <path key={i} d={`M ${q.map(m).map((z) => z.join(' ')).join(' L ')} Z`} fill={TINTS[i]} opacity={tints[i]} />)}
      {tri > 0 && <path d={`M ${m([0, 0]).join(' ')} L ${bp.join(' ')} L ${P.join(' ')} Z`} fill={C.violet} opacity={0.28 * tri} />}
      {cross > 0 && (
        <g stroke={C.muted} strokeWidth={4} strokeDasharray="14 11" opacity={0.9}>
          <line x1={lp[0]} y1={lp[1]} x2={lp[0] + (rp[0] - lp[0]) * cross} y2={lp[1]} />
          <line x1={bp[0]} y1={bp[1]} x2={bp[0]} y2={bp[1] + (tp[1] - bp[1]) * cross} />
        </g>
      )}
      {tri > 0 && (
        <g opacity={tri}>
          <path d={`M ${bp[0] - 18} ${bp[1]} L ${bp[0] - 18} ${bp[1] - 18} L ${bp[0]} ${bp[1] - 18}`} fill="none" stroke={C.ink} strokeWidth={4} />
          <line x1={m([0, 0])[0]} y1={bp[1]} x2={bp[0]} y2={bp[1]} stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
          <Label p={[(m([0, 0])[0] + bp[0]) / 2, bp[1] + 44]} text="x" color={C.violet} size={52} />
        </g>
      )}
      {CORNERS.map((c) => {
        const q = m(cp[c]);
        const x2 = P[0] + (q[0] - P[0]) * seg;
        const y2 = P[1] + (q[1] - P[1]) * seg;
        const hv = hi[c] ?? 0;
        return (
          <g key={c}>
            <line x1={P[0]} y1={P[1]} x2={x2} y2={y2} stroke={segCol[c] ?? C.ink} strokeWidth={4} strokeLinecap="round" opacity={segOp} />
            {hv > 0 && <line x1={P[0]} y1={P[1]} x2={x2} y2={y2} stroke={segCol[c] ?? C.primary} strokeWidth={12} strokeLinecap="round" opacity={hv * 0.85} />}
          </g>
        );
      })}
      {CORNERS.map((c) => (glow[c] ?? 0) > 0 && <circle key={c} cx={m(cp[c])[0]} cy={m(cp[c])[1]} r={34} fill={glowCol[c] ?? C.primary} fillOpacity={0.22} stroke={glowCol[c] ?? C.primary} strokeWidth={6} opacity={glow[c]} />)}
      {GAPS.map((g) => {
        const a = P;
        const b = g === 'x' ? lp : g === 'y' ? rp : g === 'h' ? bp : tp;
        return <Dim key={g} a={a} b={b} color={GAPCOL[g]} opacity={dims[g] ?? 0} label={g} lx={g === 'h' || g === 'k' ? -34 : 0} ly={g === 'x' || g === 'y' ? -38 : g === 'k' ? -110 : 0} width={5 + 6 * (pulse[g] ?? 0)} size={52 + 14 * (pulse[g] ?? 0)} />;
      })}
      <circle cx={P[0]} cy={P[1]} r={11} fill={C.ink} opacity={seg > 0 ? pDot : 0} />
      {CORNERS.map((c) => (
        <Label key={c} p={[m(cp[c])[0] + off[c][0], m(cp[c])[1] + off[c][1]]} text={c} color={C.muted} opacity={letters * seg} />
      ))}
      <Label p={[P[0] + 34, P[1] - 30]} text="P" opacity={letters * seg} />
      {CORNERS.map((c) => (tags[c] ? <Label key={c} p={mid(c)} text={tags[c] as string} size={tagSize} color={tagCol[c] ?? C.ink} opacity={(tagOp[c] ?? 1) * seg} /> : null))}
      {children}
    </g>
  );
};

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; opacity?: number; color?: string }> = ({ x, y, w, h, start, opacity = 1, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * opacity }} />;
};

const Fade: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => <div style={{ opacity: o }}>{children}</div>;

const CHOICES = ['11', '13', '15', '16', '19'];

/** A–E answer chips. `pulse(i)` 0..1 enlarges a chip; `state(i)` colours it (wrong = red, right = green). */
const ChipRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; state?: (i: number) => 'wrong' | 'right' | null; size?: number }> = ({ x, y, start, pulse = () => 0, state = () => null, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const st = state(i);
        const border = st === 'wrong' ? C.red : st === 'right' ? C.green : 'transparent';
        return (
          <div key={c} style={{ position: 'relative', ...fadeUp(f, start(i), 10), transform: `scale(${1 + 0.16 * pulse(i)})`, background: C.card, borderRadius: 18, border: `6px solid ${border}`, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: st === 'wrong' ? C.red : st === 'right' ? C.green : C.ink }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {st && (
              <div style={{ position: 'absolute', top: -26, right: -20, width: 52, height: 52, borderRadius: '50%', background: st === 'wrong' ? C.red : C.green, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {st === 'wrong' ? '✗' : '✓'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const NUMTAGS = { A: '5', B: '9', C: '15' };

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seg = ease(f, at(scene, 0, 0.3), 14);
  return (
    <>
      <Stage>
        <Fig m={M} {...MAIN} progress={ease(f, -8, 26)} tags={{ D: '?' }} tagCol={{ D: C.amber }} tagOp={{ D: seg }} hi={{ D: seg }} segCol={{ D: C.amber }} />
      </Stage>
      <Text x={PANEL} y={230} w={960} size={72} weight={900} style={fadeUp(f, 4)}>
        Three corner distances in…
      </Text>
      <Text x={PANEL} y={360} w={960} size={72} weight={900} color={C.amber} style={fadeUp(f, at(scene, 0, 0.35))}>
        …the fourth comes out.
      </Text>
      <Pill x={PANEL} y={540} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.62)), fontSize: 46 }}>
        No width? No height? No problem!
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => at(scene, 2, 0.05 + i * 0.2);
  return (
    <>
      <Pill x={PANEL - 120} y={160} color={C.violet} style={fadeUp(f, 0)}>
        AMC 8-style
      </Pill>
      <div style={{ position: 'absolute', left: PANEL - 120, top: 255, width: 1100, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={at(scene, 1, 0.3)}>Point P is inside rectangle ABCD.</Mark> <Mark on={at(scene, 2, 0.2)}>PA = 5, PB = 9 and PC = 15.</Mark> What is <Mark on={at(scene, 2, 0.8)}>PD</Mark>?
      </div>
      <ChipRow x={PANEL - 120} y={640} start={() => 0} pulse={(i) => pls(f, at(scene, 3, 0.1 + i * 0.16), 22)} />
      <Stage>
        <Fig
          m={M}
          {...MAIN}
          progress={1}
          rect={pls(f, at(scene, 1, 0.1), 40)}
          tags={{ ...NUMTAGS, D: '?' }}
          tagCol={{ D: C.amber }}
          tagOp={{ A: ease(f, t(0), 8), B: ease(f, t(1), 8), C: ease(f, t(2), 8), D: ease(f, t(3), 8) }}
          hi={{ A: pls(f, t(0), 18), B: pls(f, t(1), 18), C: pls(f, t(2), 18), D: Math.max(ease(f, t(3), 10), 0) * 0.6 }}
          segCol={{ D: C.amber }}
        />
        <circle cx={M(MAIN.p)[0]} cy={M(MAIN.p)[1]} r={16 + 14 * pls(f, at(scene, 1, 0.3), 36)} fill="none" stroke={C.violet} strokeWidth={6} opacity={pls(f, at(scene, 1, 0.3), 36)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.1);
  const l1 = at(scene, 1, 0.1);
  const sideRed = (s: number) => ease(f, s, 10);
  const wOn = at(scene, 2, 0.28);
  const hOn = at(scene, 2, 0.5);
  const pOn = at(scene, 2, 0.8);
  const bl = M([0, 0]);
  const br = M([MAIN.w, 0]);
  const tl = M([0, MAIN.h]);
  return (
    <>
      <Stage>
        <Fig m={M} {...MAIN} tags={{ ...NUMTAGS, D: '?' }} tagCol={{ D: C.amber }} hi={{ A: pls(f, l0, 36), B: pls(f, l0 + 6, 36), C: pls(f, l0 + 12, 36), D: Math.max(pls(f, l0 + 18, 36), ease(f, l1, 10) * 0.7) }} segCol={{ D: C.amber }} />
        <line x1={bl[0]} y1={bl[1]} x2={br[0]} y2={br[1]} stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={sideRed(wOn) * 0.85} />
        <line x1={bl[0]} y1={bl[1]} x2={tl[0]} y2={tl[1]} stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={sideRed(hOn) * 0.85} />
      </Stage>
      <Check x={PANEL} y={190} start={l1}>
        PA, PB and PC are known
      </Check>
      <Eq y={300} start={l1 + 10} size={72} color={C.amber} tex="PD = {?}" />
      <Text x={PANEL} y={470} w={960} size={50} weight={900} color={C.red} style={fadeUp(f, wOn)}>
        width ?
      </Text>
      <Text x={PANEL} y={555} w={960} size={50} weight={900} color={C.red} style={fadeUp(f, hOn)}>
        height ?
      </Text>
      <Text x={PANEL} y={640} w={960} size={50} weight={900} color={C.red} style={fadeUp(f, pOn)}>
        where is P ?
      </Text>
    </>
  );
};

const makePause = (fig: typeof MAIN, m: (p: Pt) => Pt, tags: Partial<Record<Corner, string>>, qCorner: Corner, tex: string, seconds: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig m={m} {...fig} tags={tags} tagCol={{ [qCorner]: C.amber }} />
      </Stage>
      <Countdown scene={scene} seconds={seconds} x={1380} y={450} tick={TICK} />
      <div style={{ position: 'absolute', left: 780, top: 745, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <Tex tex={tex} size={48} />
      </div>
    </>
  );
};

const NUMTAGSD = { ...NUMTAGS, D: '?' };

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cross = ease(f, at(scene, 0, 0.35), 24);
  const tint = (i: number) => 0.2 * ease(f, at(scene, 1, 0.1 + 0.22 * i), 12);
  const flash = (i: number, s: number) => 0.28 * pls(f, s, 24);
  const bOn = at(scene, 6, 0.3);
  const cOn = at(scene, 6, 0.55);
  const dOn = at(scene, 6, 0.8);
  const tri = ease(f, at(scene, 4, 0.1), 12) * fadeTo(f, at(scene, 5, 0.3));
  const tints = [tint(0) + flash(0, at(scene, 4, 0.1)) + flash(0, at(scene, 6, 0.0)) * 0, tint(1) + flash(1, bOn), tint(2) + flash(2, cOn), tint(3) + flash(3, dOn)];
  return (
    <>
      <Stage>
        <Fig
          m={M}
          {...MAIN}
          tags={NUMTAGSD}
          tagCol={{ D: C.amber }}
          tints={tints}
          cross={cross}
          dims={{ x: ease(f, at(scene, 2, 0.3), 12), y: ease(f, at(scene, 2, 0.65), 12), h: ease(f, at(scene, 3, 0.3), 12), k: ease(f, at(scene, 3, 0.7), 12) }}
          pulse={{ x: pls(f, at(scene, 2, 0.3), 24), y: pls(f, at(scene, 2, 0.65), 24), h: pls(f, at(scene, 3, 0.3), 24), k: pls(f, at(scene, 3, 0.7), 24) }}
          tri={tri}
          hi={{ A: pls(f, at(scene, 4, 0.05), 36) * 0.9, B: pls(f, bOn, 26), C: pls(f, cOn, 26), D: pls(f, dOn, 26) }}
        />
      </Stage>
      <Eq y={180} start={at(scene, 5, 0.3)} tex={`PA^2 = ${X}^2 + ${H}^2`} />
      <Eq y={290} start={bOn} tex={`PB^2 = ${Y}^2 + ${H}^2`} />
      <Eq y={400} start={cOn} tex={`PC^2 = ${Y}^2 + ${K}^2`} />
      <Eq y={510} start={dOn} tex={`PD^2 = ${X}^2 + ${K}^2`} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gone = fadeTo(f, at(scene, 3, 0));
  const l0 = at(scene, 0, 0);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const act = (on: boolean) => (on ? 1 : 0.4);
  const ac = f < l1;
  const bd = f >= l1 && f < l2;
  const all = f >= l2;
  const found = at(scene, 5, 0.55);
  const done = at(scene, 5, 0.93);
  const hiAC = ease(f, l0, 10) * fadeTo(f, l1, 0, 10);
  const hiBD = ease(f, l1, 10) * fadeTo(f, l2, 0, 10);
  const hiAll = ease(f, l2, 10) * fadeTo(f, at(scene, 3, 0), 0.0, 10);
  return (
    <>
      <Stage>
        <Fig
          m={M}
          {...MAIN}
          cross={1}
          tints={[0.1, 0.1, 0.1, 0.1]}
          tags={{ ...NUMTAGS, D: f >= found ? '13' : '?' }}
          tagCol={{ D: f >= found ? C.green : C.amber }}
          dims={{ x: 0.85, y: 0.85, h: 0.85, k: 0.85 }}
          hi={{ A: Math.max(hiAC, hiAll * 0.6), C: Math.max(hiAC, hiAll * 0.6), B: Math.max(hiBD, hiAll * 0.6), D: Math.max(hiBD, hiAll * 0.6, f >= found ? ease(f, found, 10) : 0) }}
          segCol={{ A: C.violet, C: C.violet, B: C.blue, D: f >= found ? C.green : C.blue }}
          glow={{ A: hiAC, C: hiAC, B: hiBD, D: hiBD }}
          glowCol={{ A: C.violet, C: C.violet, B: C.blue, D: C.blue }}
        />
      </Stage>
      <Fade o={gone}>
        <Eq y={170} size={44} start={l0} opacity={act(ac)} tex={`PA^2 = ${X}^2 + ${H}^2`} />
        <Eq y={240} size={44} start={l0} opacity={act(bd)} tex={`PB^2 = ${Y}^2 + ${H}^2`} />
        <Eq y={310} size={44} start={l0} opacity={act(ac)} tex={`PC^2 = ${Y}^2 + ${K}^2`} />
        <Eq y={380} size={44} start={l0} opacity={act(bd)} tex={`PD^2 = ${X}^2 + ${K}^2`} />
        <Eq y={480} size={48} start={at(scene, 0, 0.35)} color={C.violet} tex={`PA^2 + PC^2 = ${X}^2 + ${H}^2 + ${Y}^2 + ${K}^2`} />
        <Eq y={570} size={48} start={at(scene, 1, 0.35)} color={C.blue} tex={`PB^2 + PD^2 = ${Y}^2 + ${H}^2 + ${X}^2 + ${K}^2`} />
        <Eq y={680} size={56} start={at(scene, 2, 0.4)} tex="PA^2 + PC^2 = PB^2 + PD^2" />
        <Boxed x={PANEL - 24} y={664} w={880} h={104} start={at(scene, 2, 0.5)} />
      </Fade>
      <Eq y={180} size={50} start={at(scene, 3, 0.05)} tex="PA^2 + PC^2 = PB^2 + PD^2" />
      <Boxed x={PANEL - 24} y={164} w={840} h={96} start={at(scene, 3, 0.1)} />
      <Eq y={310} start={at(scene, 3, 0.35)} tex="5^2 + 15^2 = 25 + 225 = 250" />
      <Eq y={420} start={at(scene, 4, 0.12)} tex="PB^2 = 9^2 = 81" />
      <Eq y={520} start={at(scene, 4, 0.55)} tex="PD^2 = 250 - 81 = 169" />
      <Eq y={630} start={at(scene, 5, 0.1)} tex="13 \times 13 = 169" />
      <Eq y={730} start={found} size={62} color={C.green} tex="PD = 13" />
      <Fade o={1}>
        <Confetti x={1740} y={640} start={done} seed={5} />
        <Answer x={1740} y={640} value="B" chime={CHIME} start={done} />
      </Fade>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const found = at(scene, 7, 0.6);
  const done = at(scene, 7, 0.95);
  const out2 = fadeTo(f, at(scene, 5, 0));
  const end = fadeTo(f, at(scene, 8, 0));
  const cx1 = ease(f, at(scene, 2, 0.72), 12);
  const cx2 = ease(f, at(scene, 4, 0.72), 12);
  const hiAB = ease(f, at(scene, 0, 0.2), 10) * fadeTo(f, at(scene, 3, 0), 0, 10);
  const hiDC = ease(f, at(scene, 3, 0.05), 10) * fadeTo(f, at(scene, 5, 0), 0, 10);
  const pu = (g: Gap, s: number) => pls(f, s, 26);
  return (
    <>
      <Stage>
        <Fig
          m={M}
          {...MAIN}
          cross={1}
          tints={[0.08, 0.08, 0.08, 0.08]}
          tags={{ ...NUMTAGS, D: f >= found ? '13' : '?' }}
          tagCol={{ D: f >= found ? C.green : C.amber }}
          dims={{ x: 0.85, y: 0.85, h: 0.85, k: 0.85 }}
          pulse={{ h: pu('h', at(scene, 1, 0.3)), x: pu('x', at(scene, 1, 0.6)), y: pu('y', at(scene, 1, 0.8)), k: pu('k', at(scene, 3, 0.4)) }}
          hi={{ A: hiAB, B: hiAB, C: hiDC, D: Math.max(hiDC, f >= found ? ease(f, found, 10) : 0) }}
          segCol={{ A: C.violet, B: C.blue, C: C.blue, D: f >= found ? C.green : C.violet }}
          glow={{ A: hiAB, B: hiAB, C: hiDC, D: hiDC }}
          glowCol={{ A: C.violet, B: C.blue, C: C.blue, D: C.violet }}
        />
      </Stage>
      <Fade o={out2}>
        <Eq y={170} size={46} start={at(scene, 2, 0.3)} tex={`PB^2 - PA^2 = (${Y}^2 + ${H}^2) - (${X}^2 + ${H}^2)`} />
        <div style={{ opacity: 1 - cx1 }}>
          <Eq y={245} size={46} start={at(scene, 2, 0.5)} tex={`= ${Y}^2 + ${H}^2 - ${X}^2 - ${H}^2`} />
        </div>
        <div style={{ opacity: cx1 }}>
          <Eq y={245} size={46} start={0} tex={`= ${Y}^2 + \\cancel{${H}^2} - ${X}^2 - \\cancel{${H}^2}`} />
        </div>
        <Eq y={320} size={46} start={at(scene, 2, 0.8)} color={C.blue} tex={`= ${Y}^2 - ${X}^2`} />
        <Eq y={420} size={46} start={at(scene, 4, 0.3)} tex={`PC^2 - PD^2 = (${Y}^2 + ${K}^2) - (${X}^2 + ${K}^2)`} />
        <div style={{ opacity: 1 - cx2 }}>
          <Eq y={495} size={46} start={at(scene, 4, 0.5)} tex={`= ${Y}^2 + ${K}^2 - ${X}^2 - ${K}^2`} />
        </div>
        <div style={{ opacity: cx2 }}>
          <Eq y={495} size={46} start={0} tex={`= ${Y}^2 + \\cancel{${K}^2} - ${X}^2 - \\cancel{${K}^2}`} />
        </div>
        <Eq y={570} size={46} start={at(scene, 4, 0.8)} color={C.blue} tex={`= ${Y}^2 - ${X}^2`} />
      </Fade>
      <Fade o={end}>
        <Eq y={170} size={50} start={at(scene, 5, 0.05)} color={C.blue} tex="PB^2 - PA^2 = PC^2 - PD^2" />
        <Eq y={300} start={at(scene, 5, 0.4)} tex="PB^2 - PA^2 = 81 - 25 = 56" />
        <Eq y={410} start={at(scene, 6, 0.35)} tex="PC^2 - PD^2 = 225 - PD^2 = 56" />
        <Eq y={520} start={at(scene, 7, 0.1)} tex="PD^2 = 225 - 56 = 169" />
        <Eq y={630} start={found} size={62} color={C.green} tex="PD = 13" />
        <Pill x={PANEL} y={750} color={C.green} style={{ ...fadeUp(f, done), fontSize: 38 }}>
          Same answer!
        </Pill>
        <Confetti x={1740} y={700} start={done} seed={8} />
        <Answer x={1740} y={700} value="B" chime={CHIME} start={done} />
      </Fade>
      <Text x={PANEL} y={330} w={960} size={62} weight={900} color={C.violet} style={fadeUp(f, at(scene, 8, 0.15))}>
        Pick it when you want
      </Text>
      <Text x={PANEL} y={430} w={960} size={62} weight={900} color={C.primary} style={fadeUp(f, at(scene, 8, 0.5))}>
        the number fast
      </Text>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, h, p } = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  const wrongAt = [L(3, 0.92), Infinity, L(4, 0.92), L(6, 0.92), L(2, 0.55)];
  // chips A..E: A = 11 (line 3), B = 13 (correct, line 7), C = 15 (line 2), D = 16 (line 6), E = 19 (line 4)
  const wrongA = L(3, 0.92);
  const wrongC = L(2, 0.55);
  const wrongD = L(6, 0.92);
  const wrongE = L(4, 0.92);
  void wrongAt;
  const rightB = L(7, 0.5);
  const state = (i: number) => {
    if (i === 0) return f >= wrongA ? 'wrong' : null;
    if (i === 1) return f >= rightB ? 'right' : null;
    if (i === 2) return f >= wrongC ? 'wrong' : null;
    if (i === 3) return f >= wrongD ? 'wrong' : null;
    return f >= wrongE ? 'wrong' : null;
  };
  const win = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
  const l0 = win(L(0), L(1));
  const ghost = win(L(1, 0.05), L(3, 0));
  const ghostCD = win(L(1, 0.05), L(2, 0));
  const real = 1 - 0.75 * ghostCD;
  const abOn = win(L(2, 0.1), L(3, 0));
  const lens = win(L(3), L(4));
  const neigh = win(L(4), L(5));
  const chk = win(L(5), L(6));
  const big = win(L(6), L(7));
  const good = ease(f, L(7), 10);
  const mx = w / 2;
  const gp: Pt = [mx, 0.94];
  const gm = M(gp);
  const cp = cpts(w, h);
  const ghostSeg = (c: Corner, o: number) => <line key={c} x1={gm[0]} y1={gm[1]} x2={M(cp[c])[0]} y2={M(cp[c])[1]} stroke={C.red} strokeWidth={5} strokeDasharray="12 9" opacity={o} />;
  const gmid = (c: Corner): Pt => [(gm[0] + M(cp[c])[0]) / 2, (gm[1] + M(cp[c])[1]) / 2];
  const midTop = M([mx, h]);
  const midBot = M([mx, 0]);
  void p;
  return (
    <>
      <ChipRow x={PANEL - 20} y={165} size={46} start={(i) => 8 + i * 5} state={state} />
      <Stage>
        <Fig
          m={M}
          {...MAIN}
          segOp={Math.min(1, real)}
          tags={NUMTAGSD}
          tagCol={{ D: C.amber }}
          tagOp={{ A: 1 - ghostCD, B: 1 - ghostCD, C: 1 - ghostCD, D: 1 - ghostCD }}
          hi={{ C: Math.max(l0, lens * 0.8), A: Math.max(lens * 0.8, neigh), D: neigh, B: lens * 0.8 }}
          segCol={{ C: C.red, A: C.red, D: C.red, B: C.red }}
          glow={{ C: l0, D: Math.max(l0, neigh), A: neigh }}
          glowCol={{ C: C.red, D: C.amber, A: C.amber }}
        >
          <g opacity={ghost}>
            <line x1={midBot[0]} y1={midBot[1] + 14} x2={midTop[0]} y2={midTop[1] - 14} stroke={C.red} strokeWidth={5} strokeDasharray="14 10" />
            <circle cx={gm[0]} cy={gm[1]} r={11} fill={C.red} />
          </g>
          {ghostSeg('C', ghostCD)}
          {ghostSeg('D', ghostCD)}
          <Label p={gmid('C')} text="15" color={C.red} opacity={ghostCD} />
          <Label p={gmid('D')} text="15" color={C.red} opacity={ghostCD} />
          {ghostSeg('A', abOn)}
          {ghostSeg('B', abOn)}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL - 20, top: 330, whiteSpace: 'nowrap' }}>
        <div style={{ position: 'absolute', opacity: l0 }}>
          <Tex tex="PC = 15" size={60} color={C.red} />
          <div style={{ fontSize: 46, fontWeight: 800, color: C.red, marginTop: 24 }}>That's corner C, but we want corner D</div>
        </div>
        <div style={{ position: 'absolute', opacity: ghost * fadeTo(f, L(2, 0.05), 0, 10) }}>
          <Tex tex="PD = 15 = PC" size={60} color={C.red} />
          <div style={{ fontSize: 46, fontWeight: 800, color: C.red, marginTop: 24 }}>P would sit on the middle line</div>
        </div>
        <div style={{ position: 'absolute', opacity: abOn }}>
          <Tex tex="PA = PB \;?" size={60} color={C.red} />
          <div style={{ marginTop: 10 }}>
            <Tex tex="5 \neq 9" size={60} color={C.red} />
          </div>
        </div>
        <div style={{ position: 'absolute', opacity: lens }}>
          <Tex tex="5 + 15 - 9 = 11" size={60} color={C.red} />
          <div style={{ fontSize: 46, fontWeight: 800, color: C.red, marginTop: 24 }}>Lengths, not squares</div>
        </div>
        <div style={{ position: 'absolute', opacity: neigh }}>
          <Tex tex="9 + 15 - 5 = 19" size={60} color={C.red} />
          <div style={{ fontSize: 46, fontWeight: 800, color: C.red, marginTop: 24 }}>Neighbors A and D, just lengths</div>
        </div>
        <div style={{ position: 'absolute', opacity: chk }}>
          <Tex tex="PB^2 + PD^2 = 250" size={60} color={C.green} />
          <div style={{ marginTop: 14 }}>
            <Tex tex="25 + 225 = 250" size={60} />
          </div>
        </div>
        <div style={{ position: 'absolute', opacity: big }}>
          <Tex tex="16^2 = 256" size={60} color={C.red} />
          <div style={{ marginTop: 14 }}>
            <Tex tex="PB^2 + 16^2 = 81 + 256 = 337" size={56} color={C.red} />
          </div>
          <div style={{ fontSize: 46, fontWeight: 800, color: C.red, marginTop: 14 }}>Too big!</div>
        </div>
        <div style={{ position: 'absolute', opacity: good }}>
          <Tex tex="13^2 = 169" size={60} color={C.green} />
          <div style={{ marginTop: 14 }}>
            <Tex tex="81 + 169 = 250 \;\checkmark" size={60} color={C.green} />
          </div>
        </div>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = (i: number) => ease(f, at(scene, 1, i), 10);
  const l0 = at(scene, 0, 0.1);
  return (
    <>
      <Stage>
        <Fig
          m={VM}
          {...VAR}
          progress={ease(f, at(scene, 0, 0.35), 34)}
          tags={{ A: '2', B: '6', D: '7', C: '?' }}
          tagCol={{ C: C.amber }}
          tagOp={{ A: on(0.1), B: on(0.3), D: on(0.5), C: on(0.8) }}
          segCol={{ C: C.amber }}
          hi={{ C: ease(f, at(scene, 1, 0.8), 10) * 0.7 }}
        />
      </Stage>
      <Pill x={PANEL} y={170} color={C.violet} style={fadeUp(f, l0)}>
        Your turn!
      </Pill>
      <Eq y={300} start={at(scene, 1, 0.1)} size={64} tex="PA = 2" />
      <Eq y={400} start={at(scene, 1, 0.3)} size={64} tex="PB = 6" />
      <Eq y={500} start={at(scene, 1, 0.5)} size={64} tex="PD = 7" />
      <Eq y={620} start={at(scene, 1, 0.8)} size={72} color={C.amber} tex="PC = {?}" />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const found = at(scene, 3, 0.6);
  const done = at(scene, 3, 0.95);
  const hi = ease(f, at(scene, 0, 0.2), 10);
  return (
    <>
      <Stage>
        <Fig
          m={VM}
          {...VAR}
          tags={{ A: '2', B: '6', D: '7', C: f >= found ? '9' : '?' }}
          tagCol={{ C: f >= found ? C.green : C.amber }}
          hi={{ A: hi, C: hi, B: ease(f, at(scene, 1, 0.1), 10), D: ease(f, at(scene, 1, 0.1), 10) }}
          segCol={{ A: C.violet, C: f >= found ? C.green : C.violet, B: C.blue, D: C.blue }}
          glow={{ A: hi * fadeTo(f, at(scene, 1, 0), 0, 10), C: hi * fadeTo(f, at(scene, 1, 0), 0, 10) }}
          glowCol={{ A: C.violet, C: C.violet }}
        />
      </Stage>
      <Eq y={180} size={52} start={at(scene, 0, 0.45)} tex="PA^2 + PC^2 = PB^2 + PD^2" />
      <Eq y={290} start={at(scene, 1, 0.2)} tex="6^2 + 7^2 = 36 + 49 = 85" />
      <Eq y={400} start={at(scene, 2, 0.1)} tex="PA^2 = 2^2 = 4" />
      <Eq y={500} start={at(scene, 2, 0.5)} tex="PC^2 = 85 - 4 = 81" />
      <Eq y={610} start={at(scene, 3, 0.15)} tex="9 \times 9 = 81" />
      <Eq y={710} start={found} size={62} color={C.green} tex="PC = 9" />
      <Confetti x={1730} y={560} start={done} seed={11} />
      <Answer x={1730} y={560} value="9" chime={CHIME} start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Fig
            m={M}
            {...MAIN}
            cross={ease(f, at(scene, 0, 0.3), 20)}
            hi={{ A: ease(f, at(scene, 0, 0.4), 12), C: ease(f, at(scene, 0, 0.4), 12), B: ease(f, at(scene, 0, 0.7), 12), D: ease(f, at(scene, 0, 0.7), 12) }}
            segCol={PAIRCOL}
          />
        </Stage>
        <Pill x={PANEL} y={180} color={C.primary} style={fadeUp(f, 4)}>
          The big idea
        </Pill>
        <Text x={PANEL} y={290} w={960} size={62} weight={900} style={fadeUp(f, at(scene, 0, 0.4))}>
          Opposite corners balance
        </Text>
        <Eq y={470} size={58} start={at(scene, 1, 0.25)} tex="PA^2 + PC^2 = PB^2 + PD^2" />
        <Boxed x={PANEL - 24} y={452} w={900} h={104} start={at(scene, 1, 0.35)} />
        <Text x={PANEL} y={620} w={960} size={52} weight={800} color={C.violet} style={fadeUp(f, at(scene, 1, 0.65))}>
          Square first, then balance!
        </Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Go test it on graph paper, and see you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(MAIN, M, NUMTAGSD, 'D', 'PA = 5, \\; PB = 9, \\; PC = 15, \\; PD = {?}', 5),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(VAR, VM, { A: '2', B: '6', D: '7', C: '?' }, 'C', 'PA = 2, \\; PB = 6, \\; PD = 7, \\; PC = {?}', 5),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`2026-11-17-point-in-rectangle-thumb`, render.sh → poster.jpg): the rectangle, P, 5, 9, 15 and PD = ?, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No width.', <span style={{ color: C.primary }}>No height.</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Fig
        m={plane(100, 590, 38)}
        {...MAIN}
        tags={{ ...NUMTAGS, D: 'PD = ?' }}
        tagCol={{ D: C.amber }}
        tagSize={60}
        hi={{ D: 0.6 }}
        segCol={{ D: C.amber }}
      />
    </svg>
  </ThumbFrame>
);

export type { Scene };
