import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';
import WORDS from './words.json';

export const SLUG = '2026-12-24-point-p-three-lengths';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws if the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const pls = (f: number, s: number, d = 24) => interpolate(f, [s, s + d / 2, s + d], [0, 1, 0], clamp);

// ---------- geometry (maths coordinates, y grows UPWARD) ----------
// A bottom-left, B bottom-right, C top-right, D top-left, P inside. x/y = P to left/right side, h/k = P to bottom/top.
type Corner = 'A' | 'B' | 'C' | 'D';
type Gap = 'x' | 'y' | 'h' | 'k';
const CORNERS: Corner[] = ['A', 'B', 'C', 'D'];
/** at = where a length tag sits: t along P→corner, gap beside the segment (default: see mid). */
type Shape = { w: number; h: number; p: Pt; unit: number; pl: Pt; at?: Partial<Record<Corner, { t: number; gap: number }>> };
/** Off-scale (before the pauses): no labelled length used as a ruler gives the answer (verify.py). */
const OFF: Shape = { w: 7.6, h: 8.6, p: [3.2, 1.6], unit: 62, pl: [0, 46] };
/** The true shape for PA 2, PB 6, PC 9. */
const TRUE: Shape = { w: 7.24, h: 8.26, p: [1.41, 1.41], unit: 66, pl: [66, -24], at: { A: { t: 0.5, gap: 31 }, B: { t: 0.78, gap: 35 }, D: { t: 0.72, gap: 33 } } };
/** The true shape for the variant PA 3, PB 7, PD 9. */
const VAR: Shape = { w: 9.16, h: 10.47, p: [2.4, 1.8], unit: 52, pl: [62, -24], at: { C: { t: 0.56, gap: 54 } } };
const OX = 170;
const OY = 740;
const PANEL = 840;

const GAPCOL: Record<Gap, string> = { x: C.violet, y: C.blue, h: C.primary, k: '#e0449b' };
const TINTS = [C.violet, C.blue, C.primary, '#e0449b'];
const gx = (g: Gap) => `{\\color{${GAPCOL[g]}}${g}}`;
const X = gx('x');
const Y = gx('y');
const H = gx('h');
const K = gx('k');

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

/** Dimension line from a to b with arrow heads; the label sits at lp. */
const Dim: React.FC<{ a: Pt; b: Pt; lp: Pt; color: string; opacity: number; label: string; boost?: number }> = ({ a, b, lp, color, opacity, label, boost = 0 }) => {
  if (opacity <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (q: Pt, d: number) => {
    const hh = (s: number) => [q[0] - d * 14 * Math.cos(ang + s), q[1] - d * 14 * Math.sin(ang + s)].join(' ');
    return `M ${hh(0.55)} L ${q[0]} ${q[1]} L ${hh(-0.55)}`;
  };
  return (
    <g opacity={opacity}>
      <g stroke={color} strokeWidth={5 + 6 * boost} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <path d={head(b, 1)} />
        <path d={head(a, -1)} />
      </g>
      <Label p={lp} text={label} color={color} size={52 + 14 * boost} />
    </g>
  );
};

type FigProps = {
  s: Shape;
  ox?: number;
  oy?: number;
  progress?: number;
  tags?: Partial<Record<Corner, string>>;
  tagCol?: Partial<Record<Corner, string>>;
  tagOp?: Partial<Record<Corner, number>>;
  tagSize?: number;
  hi?: Partial<Record<Corner, number>>;
  segCol?: Partial<Record<Corner, string>>;
  glow?: Partial<Record<Corner, number>>;
  glowCol?: Partial<Record<Corner, string>>;
  tints?: number[]; // BL, BR, TR, TL
  cross?: number;
  dims?: Partial<Record<Gap, number>>;
  pulse?: Partial<Record<Gap, number>>;
  tri?: number;
  rect?: number;
  pRing?: number;
  note?: boolean; // "not to scale"
};

const Fig: React.FC<FigProps> = ({ s, ox = OX, oy = OY, progress = 1, tags = {}, tagCol = {}, tagOp = {}, tagSize = 52, hi = {}, segCol = {}, glow = {}, glowCol = {}, tints = [], cross = 0, dims = {}, pulse = {}, tri = 0, rect = 0, pRing = 0, note = false }) => {
  const { w, h, p, unit } = s;
  const m = (q: Pt): Pt => [ox + q[0] * unit, oy - q[1] * unit];
  const cp: Record<Corner, Pt> = { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] };
  const P = m(p);
  const seg = Math.max(0, Math.min(1, progress * 1.5 - 0.5));
  const box = Math.min(1, progress * 1.5);
  const outline = `M ${CORNERS.map((c) => m(cp[c]).join(' ')).join(' L ')} Z`;
  const perim = 2 * (w + h) * unit;
  const off: Record<Corner, Pt> = { A: [-34, 36], B: [34, 36], C: [34, -36], D: [-34, -36] };
  const quads: Pt[][] = [
    [[0, 0], [p[0], 0], p, [0, p[1]]],
    [[p[0], 0], [w, 0], [w, p[1]], p],
    [p, [w, p[1]], [w, h], [p[0], h]],
    [[0, p[1]], p, [p[0], h], [0, h]],
  ];
  const lp = m([0, p[1]]);
  const rp = m([w, p[1]]);
  const bp = m([p[0], 0]);
  const tp = m([p[0], h]);
  // tag beside its segment, never on it: A and B above the line, C to the lower right, D to the right
  const mid = (c: Corner): Pt => {
    const q = m(cp[c]);
    const dx = q[0] - P[0];
    const dy = q[1] - P[1];
    const len = Math.hypot(dx, dy) || 1;
    let n: Pt = [-dy / len, dx / len];
    const flip = c === 'A' || c === 'B' ? n[1] > 0 : n[0] < 0;
    if (flip) n = [-n[0], -n[1]];
    const t = s.at?.[c]?.t ?? (c === 'A' ? 0.5 : 0.56);
    const gap = s.at?.[c]?.gap ?? (c === 'A' ? 38 : tagSize * 0.8);
    return [P[0] + dx * t + n[0] * gap, P[1] + dy * t + n[1] * gap];
  };
  const dy = oy + 38;
  const dx = ox - 44;
  return (
    <g>
      <path d={outline} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeDasharray={perim} strokeDashoffset={perim * (1 - box)} opacity={box > 0 ? 1 : 0} />
      <path d={outline} fill="none" stroke={C.primary} strokeWidth={14} strokeLinejoin="round" opacity={rect * 0.8} />
      {quads.map((q, i) => (tints[i] ?? 0) > 0 && <path key={i} d={`M ${q.map((z) => m(z).join(' ')).join(' L ')} Z`} fill={TINTS[i]} opacity={tints[i]} />)}
      {tri > 0 && <path d={`M ${m([0, 0]).join(' ')} L ${bp.join(' ')} L ${P.join(' ')} Z`} fill={C.violet} opacity={0.35 * tri} />}
      {cross > 0 && (
        <g stroke={C.muted} strokeWidth={4} strokeDasharray="14 11" opacity={0.9}>
          <line x1={lp[0]} y1={lp[1]} x2={lp[0] + (rp[0] - lp[0]) * cross} y2={lp[1]} />
          <line x1={bp[0]} y1={bp[1]} x2={bp[0]} y2={bp[1] + (tp[1] - bp[1]) * cross} />
        </g>
      )}
      {CORNERS.map((c) => {
        const q = m(cp[c]);
        const x2 = P[0] + (q[0] - P[0]) * seg;
        const y2 = P[1] + (q[1] - P[1]) * seg;
        const hv = hi[c] ?? 0;
        return (
          <g key={c}>
            <line x1={P[0]} y1={P[1]} x2={x2} y2={y2} stroke={segCol[c] ?? C.ink} strokeWidth={4} strokeLinecap="round" />
            {hv > 0 && <line x1={P[0]} y1={P[1]} x2={x2} y2={y2} stroke={segCol[c] ?? C.primary} strokeWidth={12} strokeLinecap="round" opacity={hv * 0.85} />}
          </g>
        );
      })}
      {CORNERS.map((c) => (glow[c] ?? 0) > 0 && <circle key={c} cx={m(cp[c])[0]} cy={m(cp[c])[1]} r={24} fill={glowCol[c] ?? C.primary} fillOpacity={0.22} stroke={glowCol[c] ?? C.primary} strokeWidth={6} opacity={glow[c]} />)}
      {/* the four gaps, drawn outside the rectangle so nothing crowds P */}
      <Dim a={[ox, dy]} b={[bp[0], dy]} lp={[(ox + bp[0]) / 2, dy + 38]} color={GAPCOL.x} opacity={dims.x ?? 0} label="x" boost={pulse.x} />
      <Dim a={[bp[0], dy]} b={[rp[0], dy]} lp={[(bp[0] + rp[0]) / 2, dy + 38]} color={GAPCOL.y} opacity={dims.y ?? 0} label="y" boost={pulse.y} />
      <Dim a={[dx, oy]} b={[dx, lp[1]]} lp={[dx - 40, (oy + lp[1]) / 2]} color={GAPCOL.h} opacity={dims.h ?? 0} label="h" boost={pulse.h} />
      <Dim a={[dx, lp[1]]} b={[dx, tp[1]]} lp={[dx - 40, (lp[1] + tp[1]) / 2]} color={GAPCOL.k} opacity={dims.k ?? 0} label="k" boost={pulse.k} />
      <circle cx={P[0]} cy={P[1]} r={11} fill={C.ink} opacity={seg > 0 ? 1 : 0} />
      {pRing > 0 && <circle cx={P[0]} cy={P[1]} r={16 + 14 * pRing} fill="none" stroke={C.violet} strokeWidth={6} opacity={pRing} />}
      {CORNERS.map((c) => (
        <Label key={c} p={[m(cp[c])[0] + off[c][0], m(cp[c])[1] + off[c][1]]} text={c} color={C.muted} opacity={seg} />
      ))}
      <Label p={[P[0] + s.pl[0], P[1] + s.pl[1]]} text="P" opacity={seg} />
      {CORNERS.map((c) => (tags[c] ? <Label key={c} p={mid(c)} text={tags[c] as string} size={tagSize} color={tagCol[c] ?? C.ink} opacity={(tagOp[c] ?? 1) * seg} /> : null))}
      {note && <Label p={[ox + (w * unit) / 2, oy + 62]} text="not to scale" color={C.muted} opacity={seg} />}
    </g>
  );
};

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Parts of one maths row, each fading in when it is said. */
const Row: React.FC<{ y: number; parts: [string, number][]; size?: number; color?: string; x?: number }> = ({ y, parts, size = 56, color = C.ink, x = PANEL }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', ...fadeUp(f, s) }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; color?: string; size?: number; x?: number; children: React.ReactNode }> = ({ y, start, color = C.ink, size = 52, x = PANEL, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={1040} size={size} weight={900} color={color} style={fadeUp(f, start)}>
      {children}
    </Text>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Fade: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => <div style={{ opacity: o }}>{children}</div>;

const CHOICES = ['5', '6', '7', '9', '13'];

/** A–E answer chips. `pulse(i)` 0..1 enlarges a chip; `state(i)` colours it (wrong = red, right = green). */
const ChipRow: React.FC<{ x: number; y: number; start?: number; pulse?: (i: number) => number; state?: (i: number) => 'wrong' | 'right' | null }> = ({ x, y, start = 0, pulse = () => 0, state = () => null }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const st = state(i);
        const border = st === 'wrong' ? C.red : st === 'right' ? C.green : 'transparent';
        return (
          <div key={c} style={{ position: 'relative', ...fadeUp(f, start, 10), transform: `scale(${1 + 0.16 * pulse(i)})`, background: C.card, borderRadius: 18, border: `6px solid ${border}`, padding: '8px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: st === 'wrong' ? C.red : st === 'right' ? C.green : C.ink }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {st && (
              <div style={{ position: 'absolute', top: -26, right: -20, width: 56, height: 56, borderRadius: '50%', background: st === 'wrong' ? C.red : C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {st === 'wrong' ? '✗' : '✓'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const NB = '\u00a0'; // keeps "PA = 2" on one line
const NUMTAGS = { A: '2', B: '6', C: '9' };
const ASK = { ...NUMTAGS, D: '?' };
const VTAGS = { A: '3', B: '7', D: '9', C: '?' };

const Card: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three');
  const last = wf(scene, 0, 'last');
  return (
    <>
      <Stage>
        <Fig s={OFF} note progress={ease(f, -8, 26)} tags={ASK} tagCol={{ D: C.amber }} tagOp={{ A: ease(f, three, 8), B: ease(f, three + 8, 8), C: ease(f, three + 16, 8), D: ease(f, last, 8) }} hi={{ D: ease(f, last, 10) }} segCol={{ D: C.amber }} />
      </Stage>
      <Note y={250} size={76} start={4}>Four corners.</Note>
      <Note y={370} size={76} start={three}>Three distances.</Note>
      <Note y={490} size={76} color={C.amber} start={last}>And PD = ?</Note>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 2, 'two'), wf(scene, 2, 'six'), wf(scene, 2, 'nine'), wf(scene, 2, 'what is')];
  const ch = ['five', 'six', 'seven', 'nine', 'thirteen'].map((w) => wf(scene, 3, w));
  const pin = wf(scene, 1, 'point p');
  return (
    <>
      <Pill x={PANEL} y={150} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 48 }}>
        AMC 8-style
      </Pill>
      <Card x={PANEL} y={260} w={1040}>
        <Mark on={pin}>Point P is inside rectangle ABCD</Mark>, as shown, with <Mark on={t[0]}>PA = 2, PB = 6 and PC = 9</Mark>. What is <Mark on={t[3]}>PD</Mark>?
      </Card>
      <ChipRow x={PANEL} y={650} pulse={(i) => pls(f, ch[i], 22)} />
      <Stage>
        <Fig
          s={OFF}
          note
          rect={pls(f, wf(scene, 1, 'rectangle'), 36)}
          tags={ASK}
          tagCol={{ D: C.amber }}
          hi={{ A: pls(f, t[0], 24), B: pls(f, t[1], 24), C: pls(f, t[2], 24), D: ease(f, t[3], 10) * 0.6 }}
          segCol={{ D: C.amber }}
          pRing={pls(f, pin, 36)}
        />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = wf(scene, 0, 'joined');
  const three = wf(scene, 1, 'three');
  const fourth = wf(scene, 1, 'fourth');
  const wOn = wf(scene, 2, 'no width');
  const hOn = wf(scene, 2, 'no height');
  const pOn = wf(scene, 2, 'no exact');
  return (
    <>
      <Stage>
        <Fig
          s={OFF}
          note
          tags={ASK}
          tagCol={{ D: C.amber }}
          hi={{ A: pls(f, l0, 36), B: pls(f, l0 + 8, 36), C: pls(f, l0 + 16, 36), D: Math.max(pls(f, l0 + 24, 36), ease(f, fourth, 10) * 0.7) }}
          segCol={{ D: C.amber }}
        />
        <line x1={OX} y1={OY} x2={OX + OFF.w * OFF.unit} y2={OY} stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={ease(f, wOn, 10) * 0.85} />
        <line x1={OX} y1={OY} x2={OX} y2={OY - OFF.h * OFF.unit} stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={ease(f, hOn, 10) * 0.85} />
      </Stage>
      <Fade o={fadeTo(f, three - 10, 0, 8)}>
        <Note y={190} start={l0}>4 segments from P</Note>
      </Fade>
      <Note y={190} start={three}>✓ PA, PB and PC are known</Note>
      <Eq y={310} start={fourth} size={76} color={C.amber} tex="PD = {?}" />
      <Note y={480} color={C.red} start={wOn}>width ?</Note>
      <Note y={580} color={C.red} start={hOn}>height ?</Note>
      <Note y={680} color={C.red} start={pOn}>where is P ?</Note>
    </>
  );
};

const makePause = (tags: Partial<Record<Corner, string>>, qc: Corner, question: React.ReactNode, chips: boolean): SceneComponent => ({ scene }) => (
  <>
    <Stage>
      <Fig s={OFF} note tags={tags} tagCol={{ [qc]: C.amber }} segCol={{ [qc]: C.amber }} />
    </Stage>
    <Card x={PANEL} y={115} w={1040} size={50}>
      {question}
    </Card>
    {chips && <ChipRow x={PANEL} y={330} />}
    <div style={{ transform: 'scale(0.76)', transformOrigin: '1340px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1340} y={chips ? 643 : 610} tick={TICK} />
    </div>
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = (i: number) => 0.2 * ease(f, L(scene, 1) + 20 + 14 * i, 12);
  const dX = wf(scene, 2, 'x');
  const dY = wf(scene, 2, 'y');
  const dH = wf(scene, 3, 'h');
  const dK = wf(scene, 3, 'k');
  const tri = ease(f, L(scene, 4), 12) * fadeTo(f, L(scene, 6));
  const bOn = wf(scene, 6, 'p b');
  const cOn = wf(scene, 6, 'p c');
  const dOn = wf(scene, 6, 'p d');
  const inset = ease(f, wf(scene, 4, 'crosses'), 12) * fadeTo(f, L(scene, 5));
  const legs = wf(scene, 4, 'legs');
  return (
    <>
      <Stage>
        <Fig
          s={TRUE}
          tags={ASK}
          tagCol={{ D: C.amber }}
          tints={[tint(0), tint(1) + 0.25 * pls(f, bOn), tint(2) + 0.25 * pls(f, cOn), tint(3) + 0.25 * pls(f, dOn)]}
          cross={ease(f, wf(scene, 0, 'flat'), 24)}
          dims={{ x: ease(f, dX, 12), y: ease(f, dY, 12), h: ease(f, dH, 12), k: ease(f, dK, 12) }}
          pulse={{ x: pls(f, dX), y: pls(f, dY), h: pls(f, dH), k: pls(f, dK) }}
          tri={tri}
          hi={{ A: ease(f, L(scene, 4), 12) * fadeTo(f, L(scene, 6)), B: pls(f, bOn, 30), C: pls(f, cOn, 30), D: pls(f, dOn, 30) }}
        />
        {/* enlarged bottom-left triangle (a sketch) */}
        <g opacity={inset}>
          <path d="M 1100 620 L 1480 620 L 1480 320 Z" fill={C.violet} fillOpacity={0.14} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 1450 620 L 1450 590 L 1480 590" fill="none" stroke={C.ink} strokeWidth={4} />
          <Label p={[1070, 640]} text="A" color={C.muted} />
          <Label p={[1515, 305]} text="P" />
          <Label p={[1262, 440]} text="2" size={60} />
          <Label p={[1290, 668]} text="x" size={64} color={GAPCOL.x} opacity={ease(f, legs, 10)} />
          <Label p={[1522, 475]} text="h" size={64} color={GAPCOL.h} opacity={ease(f, legs + 12, 10)} />
        </g>
      </Stage>
      <Fade o={fadeTo(f, dX - 14, 0, 10)}>
        <Note y={190} start={wf(scene, 0, 'flat')}>2 lines through P</Note>
        <Note y={290} start={wf(scene, 1, 'four')}>4 little rectangles</Note>
      </Fade>
      <Fade o={fadeTo(f, L(scene, 4), 0, 10)}>
        <Note y={190} color={GAPCOL.x} start={dX}>x: to the left side</Note>
        <Note y={290} color={GAPCOL.y} start={dY}>y: to the right side</Note>
        <Note y={420} color={GAPCOL.h} start={dH}>h: to the bottom</Note>
        <Note y={520} color={GAPCOL.k} start={dK}>k: to the top</Note>
      </Fade>
      <Eq y={180} start={wf(scene, 5, 'p a')} tex={`PA^2 = ${X}^2 + ${H}^2`} />
      <Eq y={300} start={bOn} tex={`PB^2 = ${Y}^2 + ${H}^2`} />
      <Eq y={420} start={cOn} tex={`PC^2 = ${Y}^2 + ${K}^2`} />
      <Eq y={540} start={dOn} tex={`PD^2 = ${X}^2 + ${K}^2`} />
    </>
  );
};

const ALL4 = { x: 0.9, y: 0.9, h: 0.9, k: 0.9 };

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1);
  const l2 = L(scene, 2);
  const l3 = L(scene, 3);
  const found = wf(scene, 6, 'seven');
  const chosen = wf(scene, 6, 'choice');
  const hiAC = ease(f, L(scene, 0), 10) * fadeTo(f, l1, 0, 10);
  const hiBD = ease(f, l1, 10) * fadeTo(f, l2, 0, 10);
  const hiAll = ease(f, l2, 10) * fadeTo(f, l3, 0, 10);
  const act = (on: boolean) => (on ? 1 : 0.4);
  const done = f >= found;
  return (
    <>
      <Stage>
        <Fig
          s={TRUE}
          cross={1}
          tints={[0.1, 0.1, 0.1, 0.1]}
          tags={{ ...NUMTAGS, D: done ? '7' : '?' }}
          tagCol={{ D: done ? C.green : C.amber }}
          dims={ALL4}
          hi={{ A: Math.max(hiAC, hiAll * 0.6), C: Math.max(hiAC, hiAll * 0.6), B: Math.max(hiBD, hiAll * 0.6), D: Math.max(hiBD, hiAll * 0.6, ease(f, found, 10)) }}
          segCol={{ A: C.violet, C: C.violet, B: C.blue, D: done ? C.green : C.blue }}
          glow={{ A: hiAC, C: hiAC, B: hiBD, D: hiBD }}
          glowCol={{ A: C.violet, C: C.violet, B: C.blue, D: C.blue }}
        />
      </Stage>
      <Fade o={fadeTo(f, l3)}>
        <Eq y={140} opacity={act(f < l1 || f >= l2)} start={0} tex={`PA^2 = ${X}^2 + ${H}^2`} />
        <Eq y={215} opacity={act(f >= l1)} start={0} tex={`PB^2 = ${Y}^2 + ${H}^2`} />
        <Eq y={290} opacity={act(f < l1 || f >= l2)} start={0} tex={`PC^2 = ${Y}^2 + ${K}^2`} />
        <Eq y={365} opacity={act(f >= l1)} start={0} tex={`PD^2 = ${X}^2 + ${K}^2`} />
        <Eq y={490} start={wf(scene, 0, 'p a')} color={C.violet} tex={`PA^2 + PC^2 = ${X}^2 + ${H}^2 + ${Y}^2 + ${K}^2`} />
        <Eq y={580} start={wf(scene, 1, 'p b')} color={C.blue} tex={`PB^2 + PD^2 = ${Y}^2 + ${H}^2 + ${X}^2 + ${K}^2`} />
        <Eq y={710} x={PANEL + 30} start={wf(scene, 2, 'p a')} size={60} tex="PA^2 + PC^2 = PB^2 + PD^2" />
        <Boxed x={PANEL} y={692} w={940} h={108} start={wf(scene, 2, 'equals')} />
      </Fade>
      <Fade o={ease(f, l3, 10)}>
        <Eq y={150} x={PANEL + 30} start={l3} tex="PA^2 + PC^2 = PB^2 + PD^2" />
        <Boxed x={PANEL} y={134} w={840} h={102} start={l3} />
      </Fade>
      <Row y={290} parts={[['2^2 = 4,', wf(scene, 3, 'two')], ['9^2 = 81,', wf(scene, 3, 'nine')], ['4 + 81 = 85', wf(scene, 3, 'add')]]} />
      <Row y={400} parts={[['6^2 = 36', wf(scene, 4, 'six')]]} />
      <Row y={510} parts={[['PD^2 = 85 - 36', wf(scene, 4, 'p d')], ['= 49', wf(scene, 4, 'forty')]]} />
      <Row y={620} parts={[['PD \\times PD', wf(scene, 5, 'p d')], ['= 49', wf(scene, 5, 'forty')]]} />
      <Eq y={730} start={found} size={68} color={C.green} tex="PD = 7" />
      <Confetti x={1700} y={690} start={chosen} seed={5} />
      <Answer x={1700} y={690} value="C" chime={CHIME} start={chosen} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const found = wf(scene, 7, 'seven');
  const chosen = lineEnd(scene, 7);
  const out2 = fadeTo(f, L(scene, 5));
  const pick = wf(scene, 8, 'when', 1); // the answer stays up through the question
  const end = fadeTo(f, pick);
  const cut1 = wf(scene, 2, 'cancels');
  const cut2 = wf(scene, 4, 'cancels');
  const hiAB = ease(f, wf(scene, 0, 'two bottom'), 10) * fadeTo(f, L(scene, 3), 0, 10);
  const hiDC = ease(f, L(scene, 3), 10) * fadeTo(f, L(scene, 5), 0, 10);
  const done = f >= found;
  return (
    <>
      <Stage>
        <Fig
          s={TRUE}
          cross={1}
          tints={[0.08, 0.08, 0.08, 0.08]}
          tags={{ ...NUMTAGS, D: done ? '7' : '?' }}
          tagCol={{ D: done ? C.green : C.amber }}
          dims={ALL4}
          pulse={{ h: pls(f, wf(scene, 1, 'h'), 30), x: pls(f, wf(scene, 1, 'x'), 24), y: pls(f, wf(scene, 1, 'y'), 24), k: pls(f, wf(scene, 3, 'k'), 30) }}
          hi={{ A: hiAB, B: hiAB, C: hiDC, D: Math.max(hiDC, ease(f, found, 10)) }}
          segCol={{ A: C.violet, B: C.blue, C: C.blue, D: done ? C.green : C.violet }}
          glow={{ A: hiAB, B: hiAB, C: hiDC, D: hiDC }}
          glowCol={{ A: C.violet, B: C.blue, C: C.blue, D: C.violet }}
        />
      </Stage>
      <Fade o={fadeTo(f, L(scene, 2) - 4, 0, 10)}>
        <Note y={190} start={wf(scene, 0, 'two bottom')}>Bottom corners: A and B</Note>
        <Note y={320} color={GAPCOL.h} start={wf(scene, 1, 'same')}>Same up part: h</Note>
        <Note y={420} start={wf(scene, 1, 'across')}>
          Across part: <span style={{ color: GAPCOL.x }}>x</span> for A, <span style={{ color: GAPCOL.y }}>y</span> for B
        </Note>
      </Fade>
      <Fade o={out2}>
        <Eq y={135} x={PANEL - 20} start={wf(scene, 2, 'p b')} tex={`PB^2 - PA^2 = (${Y}^2 + ${H}^2) - (${X}^2 + ${H}^2)`} />
        <div style={{ opacity: f < cut1 ? 1 : 0 }}>
          <Eq y={230} x={PANEL + 90} start={wf(scene, 2, 'p a')} tex={`= ${Y}^2 + ${H}^2 - ${X}^2 - ${H}^2`} />
        </div>
        <div style={{ opacity: f >= cut1 ? 1 : 0 }}>
          <Eq y={230} x={PANEL + 90} start={0} tex={`= ${Y}^2 + \\cancel{${H}^2} - ${X}^2 - \\cancel{${H}^2}`} />
        </div>
        <Eq y={325} x={PANEL + 90} start={wf(scene, 2, 'y squared')} color={C.blue} tex={`= ${Y}^2 - ${X}^2`} />
        <Eq y={460} x={PANEL - 20} start={wf(scene, 4, 'p c')} tex={`PC^2 - PD^2 = (${Y}^2 + ${K}^2) - (${X}^2 + ${K}^2)`} />
        <div style={{ opacity: f < cut2 ? 1 : 0 }}>
          <Eq y={555} x={PANEL + 90} start={wf(scene, 4, 'p d')} tex={`= ${Y}^2 + ${K}^2 - ${X}^2 - ${K}^2`} />
        </div>
        <div style={{ opacity: f >= cut2 ? 1 : 0 }}>
          <Eq y={555} x={PANEL + 90} start={0} tex={`= ${Y}^2 + \\cancel{${K}^2} - ${X}^2 - \\cancel{${K}^2}`} />
        </div>
        <Eq y={650} x={PANEL + 90} start={wf(scene, 4, 'y squared')} color={C.blue} tex={`= ${Y}^2 - ${X}^2`} />
      </Fade>
      <Fade o={end}>
        <Eq y={150} start={wf(scene, 5, 'gaps')} color={C.blue} tex="PB^2 - PA^2 = PC^2 - PD^2" />
        <Row y={280} parts={[['PB^2 - PA^2 = 36 - 4', wf(scene, 5, 'thirty six')], ['= 32', wf(scene, 5, 'thirty two')]]} />
        <Row y={400} parts={[['PC^2 - PD^2 = 81 - PD^2', wf(scene, 6, 'eighty one')], ['= 32', wf(scene, 6, 'thirty two')]]} />
        <Row y={520} parts={[['PD^2 = 81 - 32', wf(scene, 7, 'eighty one')], ['= 49', wf(scene, 7, 'forty')]]} />
        <Eq y={650} start={found} size={68} color={C.green} tex="PD = 7" />
        <Pill x={PANEL} y={770} color={C.green} style={{ ...fadeUp(f, chosen), fontSize: 48 }}>
          Same answer!
        </Pill>
        <Confetti x={1700} y={700} start={chosen} seed={8} />
        <Answer x={1700} y={700} value="C" chime={CHIME} start={chosen} />
      </Fade>
      <Note y={250} size={68} color={C.violet} start={pick + 8}>Pick it when you want</Note>
      <Note y={350} size={68} color={C.primary} start={wf(scene, 8, 'the number')}>the number fast</Note>
      <Note y={520} start={wf(scene, 8, 'two')}>Just 2 subtractions</Note>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => L(scene, i);
  const win = (a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);
  const xD = wf(scene, 2, 'too big');
  const xB = wf(scene, 3, 'too small');
  const xA = lineEnd(scene, 4);
  const xE = lineEnd(scene, 5);
  const ok = wf(scene, 6, 'eighty five');
  const state = (i: number) =>
    i === 2 ? (f >= ok ? 'right' : null) : f >= [xA, xB, 0, xD, xE][i] ? 'wrong' : null;
  const cOn = win(wf(scene, 0, 'nine'), wf(scene, 0, 'six'));
  const bOn = win(wf(scene, 0, 'six'), l(1));
  const a4 = win(l(4), l(5));
  const e5 = win(l(5), l(6));
  const good = f >= l(6);
  return (
    <>
      <ChipRow x={PANEL} y={150} start={6} state={state} />
      <Stage>
        <Fig
          s={TRUE}
          tags={{ ...NUMTAGS, D: good ? '7' : '?' }}
          tagCol={{ D: good ? C.green : C.amber }}
          hi={{ C: Math.max(cOn, a4 * 0.8), B: Math.max(bOn, a4 * 0.8), A: Math.max(a4 * 0.8, e5 * 0.8), D: e5 * 0.8 }}
          segCol={{ A: a4 + e5 > 0 ? C.red : C.ink, B: a4 + bOn > 0 ? C.red : C.ink, C: a4 + cOn > 0 ? C.red : C.ink, D: good ? C.green : e5 > 0 ? C.red : C.ink }}
          glow={{ C: cOn, B: bOn, D: Math.max(win(wf(scene, 0, 'not d'), l(1)), e5), A: e5 }}
          glowCol={{ C: C.red, B: C.red, D: C.amber, A: C.amber }}
        />
      </Stage>
      <Fade o={fadeTo(f, l(1))}>
        <Row y={310} color={C.red} size={60} parts={[['9 = PC', wf(scene, 0, 'nine')]]} />
        <Row y={420} color={C.red} size={60} parts={[['6 = PB', wf(scene, 0, 'six')]]} />
        <Note y={550} color={C.red} start={wf(scene, 0, 'not d')}>Corners C and B, not D</Note>
      </Fade>
      <Fade o={ease(f, l(1), 8) * fadeTo(f, l(4) + 34)}>
        <Note y={290} start={l(1)}>Check the balance:</Note>
        <Row y={380} color={C.green} size={60} parts={[['PB^2 + PD^2', wf(scene, 1, 'p b')], ['= 85', wf(scene, 1, 'eighty five')]]} />
        <Row y={510} color={C.red} parts={[['\\text{If } PD = 9{:}', wf(scene, 2, 'nine')], ['36 + 81', wf(scene, 2, 'thirty six')], ['= 117', wf(scene, 2, 'one hundred')]]} />
        <Note y={590} color={C.red} start={xD}>Too big!</Note>
        <Row y={680} color={C.red} parts={[['\\text{If } PD = 6{:}', wf(scene, 3, 'six')], ['36 + 36', wf(scene, 3, 'thirty six')], ['= 72', wf(scene, 3, 'seventy')]]} />
        <Note y={760} color={C.red} start={xB}>Too small!</Note>
      </Fade>
      <Fade o={fadeTo(f, l(6))}>
        <Row y={320} color={C.red} size={60} parts={[['2 + 9 - 6', wf(scene, 4, 'two plus')], ['= 5', wf(scene, 4, 'minus six')]]} />
        <Note y={420} color={C.red} start={wf(scene, 4, 'lengths')}>Lengths, not squares</Note>
        <Row y={560} color={C.red} size={60} parts={[['6 + 9 - 2', wf(scene, 5, 'six plus')], ['= 13', wf(scene, 5, 'minus two')]]} />
        <Note y={660} color={C.red} start={wf(scene, 5, 'paired')}>Pairs A with D, just lengths</Note>
      </Fade>
      <Row y={370} color={C.green} size={64} parts={[['36 + 49', wf(scene, 6, 'thirty six')], ['= 85 \\;\\checkmark', ok]]} />
      <Row y={500} color={C.green} size={64} parts={[['PD = 7', l(6) + 4]]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 1, 'three'), wf(scene, 1, 'seven'), wf(scene, 1, 'nine'), wf(scene, 1, 'what is')];
  return (
    <>
      <Stage>
        <Fig
          s={OFF}
          note
          progress={ease(f, wf(scene, 0, 'new'), 34)}
          tags={VTAGS}
          tagCol={{ C: C.amber }}
          tagOp={{ A: ease(f, t[0], 8), B: ease(f, t[1], 8), D: ease(f, t[2], 8), C: ease(f, t[3], 8) }}
          segCol={{ C: C.amber }}
          hi={{ C: ease(f, t[3], 10) * 0.7 }}
        />
      </Stage>
      <Pill x={PANEL} y={170} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 48 }}>
        Your turn!
      </Pill>
      <Eq y={300} start={t[0]} size={68} tex="PA = 3" />
      <Eq y={410} start={t[1]} size={68} tex="PB = 7" />
      <Eq y={520} start={t[2]} size={68} tex="PD = 9" />
      <Eq y={650} start={t[3]} size={76} color={C.amber} tex="PC = {?}" />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const found = wf(scene, 4, 'eleven');
  const done = lineEnd(scene, 4);
  const hiAC = ease(f, wf(scene, 0, 'across'), 10);
  const hiBD = ease(f, L(scene, 1), 10) * fadeTo(f, L(scene, 2), 0, 10);
  const got = f >= found;
  return (
    <>
      <Stage>
        <Fig
          s={VAR}
          tags={{ ...VTAGS, C: got ? '11' : '?' }}
          tagCol={{ C: got ? C.green : C.amber }}
          hi={{ A: hiAC, C: hiAC, B: hiBD, D: hiBD }}
          segCol={{ A: C.violet, C: got ? C.green : C.violet, B: C.blue, D: C.blue }}
          glow={{ A: hiAC * fadeTo(f, L(scene, 1), 0, 10), C: hiAC * fadeTo(f, L(scene, 1), 0, 10) }}
          glowCol={{ A: C.violet, C: C.violet }}
        />
      </Stage>
      <Eq y={150} x={PANEL + 30} start={wf(scene, 0, 'p a')} tex="PA^2 + PC^2 = PB^2 + PD^2" />
      <Boxed x={PANEL} y={134} w={840} h={102} start={wf(scene, 0, 'balances')} />
      <Row y={290} parts={[['7^2 + 9^2', wf(scene, 1, 'seven')], ['= 49 + 81', wf(scene, 1, 'forty')], ['= 130', wf(scene, 1, 'one hundred')]]} />
      <Row y={400} parts={[['3^2 = 9', wf(scene, 2, 'three')]]} />
      <Row y={510} parts={[['PC^2 = 130 - 9', wf(scene, 2, 'p c')], ['= 121', wf(scene, 2, 'one hundred')]]} />
      <Fade o={fadeTo(f, found - 8, 0, 8)}>
        <Eq y={620} start={wf(scene, 3, 'which')} tex="{?} \times {?} = 121" />
      </Fade>
      <Eq y={620} start={wf(scene, 4, 'eleven')} tex="11 \times 11 = 121" />
      <Eq y={730} start={found} size={68} color={C.green} tex="PC = 11" />
      <Confetti x={1700} y={680} start={done} seed={11} />
      <Answer x={1700} y={680} value="11" chime={CHIME} start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ac = ease(f, wf(scene, 0, 'opposite'), 12);
  const bd = ease(f, wf(scene, 0, 'balance'), 12);
  const eq = wf(scene, 1, 'p a');
  const bye = wf(scene, 2, 'go test');
  return (
    <>
      <div style={{ opacity: fadeTo(f, bye + 14) }}>
        <Stage>
          <Fig s={TRUE} cross={ease(f, wf(scene, 0, 'inside'), 20)} hi={{ A: ac, C: ac, B: bd, D: bd }} segCol={{ A: C.violet, C: C.violet, B: C.blue, D: C.blue }} />
        </Stage>
        <Pill x={PANEL} y={180} color={C.primary} style={{ ...fadeUp(f, 4), fontSize: 48 }}>
          The big idea
        </Pill>
        <Note y={300} size={68} start={wf(scene, 0, 'opposite')}>Opposite corners balance</Note>
        <Eq y={478} x={PANEL + 30} size={60} start={eq} tex="PA^2 + PC^2 = PB^2 + PD^2" />
        <Boxed x={PANEL} y={460} w={940} h={108} start={wf(scene, 1, 'equals')} />
        <Note y={640} color={C.violet} start={wf(scene, 1, 'square first')}>Square first, then balance!</Note>
      </div>
      <SignOff start={bye + 14} text="See you at the next one!" />
      <Confetti x={960} y={380} start={bye + 18} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(ASK, 'D', <>Point P is inside rectangle ABCD with PA{NB}={NB}2, PB{NB}={NB}6 and PC{NB}={NB}9. What is PD?</>, true),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(VTAGS, 'C', <>Point P is inside rectangle ABCD with PA{NB}={NB}3, PB{NB}={NB}7 and PD{NB}={NB}9. What is PC?</>, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the off-scale rectangle, P, 2, 6, 9 and "?" on PD, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How far', <span style={{ color: C.primary }}>to D?</span>]}>
    <svg viewBox="0 0 640 660" style={{ width: '100%', height: '100%' }}>
      <Fig s={OFF} ox={85} oy={600} tags={ASK} tagCol={{ D: C.amber }} tagSize={72} hi={{ D: 0.7 }} segCol={{ D: C.amber }} />
    </svg>
  </ThumbFrame>
);
