import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-half-cuts-meet-at-e';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NOW = -99;
const GRN = C.primary;
const FOUND = '#079a65'; // the primary green, dark enough for text
const VIO = C.violet;
const RED = C.red;
const AMB = '#d98200';
const BLU = C.blue;
const EDGE = '#5b6477';
const RX = 1110; // left edge of the right-hand column
const col = (c: string, t: string) => T`\textcolor{${c}}{${t}}`;
const half = (k: string) => T`\dfrac{${k}}{2}`;

/** Scene-relative frame of a spoken phrase in line i (words.json). Whole words only, so "six" never matches "thirty-six". Throws if missing. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};

/** In over 8 frames from s, out over 8 frames from e: back-to-back items cross-fade, never blink. */
const fade = (f: number, s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e, 8));
/** 0 → 1 → 0 once, from `start`. */
const bump = (f: number, start: number, dur = 28) => (f <= start || f >= start + dur ? 0 : Math.sin((Math.PI * (f - start)) / dur));

// ---------- text blocks ----------
type Part = [string, number];
/** One equation row; every part keeps its place and shows at its own frame. `strike` crosses the row out (wrong ideas only). */
const Eq: React.FC<{ x?: number; y: number; parts: Part[]; end?: number; size?: number; color?: string; strike?: number }> = ({ x = RX, y, parts, end = INF, size = 56, color = C.ink, strike = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end, 8) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 10), marginLeft: i ? 2 : 0, transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)` }}><Tex tex={t} size={size} color={color} /></span>)}
      {f >= strike && <span style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, borderRadius: 4, background: RED, transformOrigin: '0 50%', transform: `rotate(-4deg) scaleX(${ease(f, strike, 14)})` }} />}
    </div>
  );
};

const Label: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = RX, y, start, end = INF, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 1880 - x, lineHeight: 1.25, fontSize: size, fontWeight: 800, color, opacity: fade(f, start, end) }}>{children}</div>;
};

const Card: React.FC<{ y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ y, start, end = INF, color = C.line, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return <div style={{ position: 'absolute', left: RX, top: y, width: 760, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '18px 30px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, textWrap: 'balance', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>;
};

/** The one strong beat: "x = 87°" with a chime. */
const Reveal: React.FC<{ y: number; start: number; chime: number; value: string; choice?: string; choiceAt?: number }> = ({ y, start, chime, value, choice, choiceAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= start && <div style={{ position: 'absolute', left: RX, top: y, background: C.green, color: '#fff', borderRadius: 34, padding: '10px 40px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>}
      {choice && f >= choiceAt && <div style={{ position: 'absolute', left: RX + 440, top: y + 28, color: '#159a47', border: '5px solid #21c45d', background: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, choiceAt)})`, transformOrigin: '0 50%' }}>{choice}</div>}
    </>
  );
};

const CHOICES = ['64', '70', '87', '90', '93'];
const ChoiceRow: React.FC<{ y: number; pulse?: number; wrong?: [number, number, number][] }> = ({ y, pulse = INF, wrong = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, display: 'flex', gap: 12 }}>
      {CHOICES.map((c, i) => {
        const b = bump(f, pulse + i * 5);
        const bad = wrong.some(([k, s, e]) => k === i && f >= s && f < e);
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: bad ? '#fde8e8' : '#fff', border: `4px solid ${bad ? RED : b > 0.01 ? VIO : C.line}`, borderRadius: 18, padding: '8px 14px', fontSize: 52, fontWeight: 800, transform: `scale(${1 + 0.08 * b})` }}>
            <span style={{ color: bad ? RED : C.muted, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the trapezoid (coordinates from brief.md, measured by verify.py) ----------
type K = 'A' | 'B' | 'C' | 'D' | 'E';
type V = [number, number];
type Pts = Record<K, V>;
const F1: Pts = { A: [204, 630], B: [900, 630], C: [675, 320], D: [160, 320], E: [517, 630] }; // off-scale
const F2: Pts = { A: [266, 621], B: [900, 621], C: [758, 329], D: [160, 329], E: [576, 621] }; // true
const F3: Pts = { A: [238, 631], B: [900, 631], C: [761, 319], D: [160, 319], E: [559, 631] }; // variant, off-scale
const F4: Pts = { A: [331, 602], B: [900, 602], C: [837, 348], D: [160, 348], E: [638, 602] }; // variant, true

const dirOf = (p: V, q: V) => Math.atan2(q[1] - p[1], q[0] - p[0]);
const norm = (d: number) => (d > Math.PI ? d - 2 * Math.PI : d <= -Math.PI ? d + 2 * Math.PI : d);
const polar = (c: V, a: number, r: number): V => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const arcD = (c: V, a: number, b: number, r: number) => `${polar(c, a, r).join(',')} A${r},${r} 0 0 ${norm(b - a) > 0 ? 1 : 0} ${polar(c, b, r).join(',')}`;

/** An angle: filled wedge + optional label. `part` = [from, to] of the way from side a to side b (default the whole angle). */
type Ang = { v: K; a: K; b: K; part?: [number, number]; r?: number; lr?: number; text?: string; color: string; op?: number; start: number; end?: number; pill?: boolean };
type FigP = {
  pts: Pts; k?: number; ox?: number; oy?: number; tk?: number; sw?: number;
  de?: number; ce?: number; dur?: number; dim?: [number, number][];
  arcsD?: number; arcsC?: number; blinkD?: number; blinkC?: number;
  labA?: [string, number]; labB?: [string, number]; lift?: [number, number]; letterE?: number;
  x?: string; xStart?: number; xPulse?: number; xColor?: string; found?: [string, number];
  angs?: Ang[]; tint?: [number, number][]; sides?: [K, K, string, number, number][]; ext?: [number, number]; par?: number;
  note?: boolean; notePulse?: number;
};
const Fig: React.FC<FigP> = ({
  pts, k = 1.25, ox = -105, oy = -100, tk = 1, sw = 1, de = NOW, ce = NOW, dur = 24, dim = [], arcsD = NOW, arcsC = NOW, blinkD = INF, blinkC = INF,
  labA, labB, lift, letterE = NOW, x, xStart = NOW, xPulse = INF, xColor = VIO, found, angs = [], tint = [], sides = [], ext, par = NOW, note, notePulse = INF,
}) => {
  const f = useCurrentFrame();
  const P = (q: K): V => [ox + k * pts[q][0], oy + k * pts[q][1]];
  const [A, B, Cc, D, E] = (['A', 'B', 'C', 'D', 'E'] as K[]).map(P);
  const cutOp = 1 - 0.82 * Math.max(0, ...dim.map(([s, e]) => fade(f, s, e)));
  const cut = (p: V, start: number) => {
    const t = ease(f, start, dur);
    return t > 0 && <line x1={p[0]} y1={p[1]} x2={p[0] + (E[0] - p[0]) * t} y2={p[1] + (E[1] - p[1]) * t} stroke={VIO} strokeWidth={7 * sw} strokeLinecap="round" opacity={cutOp} />;
  };
  const halo: React.CSSProperties = { paintOrder: 'stroke', stroke: C.bg, strokeWidth: 8 * sw };
  const txt = (p: V, t: string, size: number, color: string, op: number, extra: React.SVGProps<SVGTextElement> = {}) =>
    op > 0 && <text x={p[0]} y={p[1]} fontSize={size * tk} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={op} style={halo} {...extra}>{t}</text>;
  const halves = (v: V, s1: V, s2: V, radii: number[], start: number, blink: number) => {
    const b = bump(f, blink, 40);
    const a1 = dirOf(v, s1), m = dirOf(v, E), a2 = dirOf(v, s2), g = 0.05;
    return f >= start && (
      <g stroke={VIO} strokeWidth={(5 + 6 * b) * sw} fill="none" opacity={ease(f, start, 10) * cutOp}>
        {radii.map((r) => <path key={r} d={`M${arcD(v, a1 + g * Math.sign(norm(m - a1)), m - g * Math.sign(norm(m - a1)), r)} M${arcD(v, m + g * Math.sign(norm(a2 - m)), a2 - g * Math.sign(norm(a2 - m)), r)}`} />)}
      </g>
    );
  };
  // while the half wedges at A and B are up, 110° and 64° move above them, so a half is never labelled with the whole angle
  const up = lift ? ease(f, lift[0], 14) * (1 - ease(f, lift[1], 14)) : 0;
  const mix = (p: V, q: V): V => [p[0] + (q[0] - p[0]) * up, p[1] + (q[1] - p[1]) * up];
  const isFound = !!found && f >= found[1];
  const xDir = dirOf(E, D) + norm(dirOf(E, Cc) - dirOf(E, D)) / 2;
  const arrow = (p: V, q: V) => {
    const m: V = [p[0] + (q[0] - p[0]) * 0.36, p[1]];
    return <path d={`M${m[0] - 12},${m[1] - 15} L${m[0] + 10},${m[1]} L${m[0] - 12},${m[1] + 15}`} stroke={EDGE} strokeWidth={6 * sw} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, par, 10)} />;
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {tint.map(([s, e], i) => f >= s && f < e + 8 && <polygon key={i} points={[D, E, Cc].map((p) => p.join(',')).join(' ')} fill={VIO} opacity={0.14 * fade(f, s, e)} />)}
        {ext && f >= ext[0] && f < ext[1] + 8 && ([[D, Cc], [A, B]] as [V, V][]).map(([p, q], i) => {
          const g = 45 * ease(f, ext[0], 16);
          return <line key={i} x1={p[0] - g} y1={p[1]} x2={q[0] + g} y2={q[1]} stroke={BLU} strokeWidth={5} strokeDasharray="14 10" opacity={fade(f, ext[0], ext[1])} />;
        })}
        {angs.map((w, i) => {
          if (f < w.start || f >= (w.end ?? INF) + 8) return null;
          const v = P(w.v), a0 = dirOf(v, P(w.a)), d = norm(dirOf(v, P(w.b)) - a0), [p0, p1] = w.part ?? [0, 1];
          return <path key={i} d={`M${v.join(',')} L${arcD(v, a0 + d * p0, a0 + d * p1, w.r ?? 80)} Z`} fill={w.color} opacity={(w.op ?? 0.35) * fade(f, w.start, w.end ?? INF)} />;
        })}
        <polygon points={[A, B, Cc, D].map((p) => p.join(',')).join(' ')} fill="none" stroke={EDGE} strokeWidth={8 * sw} strokeLinejoin="round" />
        {sides.map(([p, q, c, s, e], i) => f >= s && f < e + 8 && <line key={i} x1={P(p)[0]} y1={P(p)[1]} x2={P(q)[0]} y2={P(q)[1]} stroke={c} strokeWidth={14} strokeLinecap="round" opacity={fade(f, s, e)} />)}
        {f >= par && <>{arrow(D, Cc)}{arrow(A, B)}</>}
        {cut(D, de)}
        {cut(Cc, ce)}
        {halves(D, Cc, A, [62], arcsD, blinkD)}
        {halves(Cc, B, D, [46, 60], arcsC, blinkC)}
        {f >= letterE && <circle cx={E[0]} cy={E[1]} r={11 * sw} fill={VIO} opacity={ease(f, letterE, 8)} />}
        {x && f >= xStart && <path d={`M${arcD(E, dirOf(E, D), dirOf(E, Cc), 62 * sw)}`} stroke={isFound ? C.green : xColor} strokeWidth={6 * sw} fill="none" opacity={ease(f, xStart, 10)} />}
        {txt([D[0] - 6, D[1] - 44 * tk], 'D', 52, C.ink, 1)}
        {txt([Cc[0] + 6, Cc[1] - 44 * tk], 'C', 52, C.ink, 1)}
        {txt([A[0], A[1] + 46 * tk], 'A', 52, C.ink, 1)}
        {txt([B[0], B[1] + 46 * tk], 'B', 52, C.ink, 1)}
        {txt([E[0], E[1] + 46 * tk], 'E', 52, C.ink, ease(f, letterE, 8))}
        {labA && txt(mix(polar([A[0] + 20 * tk, A[1]], dirOf(A, D) + norm(dirOf(A, B) - dirOf(A, D)) / 2, 78 * tk), [A[0] + 25, A[1] - 130]), labA[0], 50, FOUND, ease(f, labA[1], 10))}
        {labB && txt(mix(polar(B, dirOf(B, A) + norm(dirOf(B, Cc) - dirOf(B, A)) / 2, 112 * tk), [B[0] - 105, B[1] - 108]), labB[0], 50, FOUND, ease(f, labB[1], 10))}
        {angs.map((w, i) => {
          if (!w.text || f < w.start || f >= (w.end ?? INF) + 8) return null;
          const v = P(w.v), a0 = dirOf(v, P(w.a)), d = norm(dirOf(v, P(w.b)) - a0), [p0, p1] = w.part ?? [0, 1];
          const p = polar(v, a0 + (d * (p0 + p1)) / 2, w.lr ?? 130), o = fade(f, w.start, w.end ?? INF);
          return (
            <g key={i} opacity={o}>
              {w.pill && <rect x={p[0] - 68} y={p[1] - 32} width={136} height={64} rx={32} fill="#fff" stroke={w.color} strokeWidth={4} />}
              {txt([p[0] + 4, p[1] + 2], w.text, 50, w.color === GRN ? FOUND : w.color, 1)}
            </g>
          );
        })}
        {x && txt(polar(E, xDir, (isFound ? 114 : 108) * tk), isFound ? found![0] : x, (isFound ? 60 : 68) * (1 + 0.35 * bump(f, isFound ? found![1] : xPulse)), isFound ? '#159a47' : xColor, ease(f, xStart, 10))}
      </svg>
      {note && <div style={{ position: 'absolute', left: 110, top: 762, fontSize: 48, fontWeight: 800, fontStyle: 'italic', color: '#6b7282', transform: `scale(${1 + 0.12 * bump(f, notePulse)})`, transformOrigin: '0 50%' }}>Not drawn to scale</div>}
    </>
  );
};
const GIVEN: Partial<FigP> = { labA: ['110°', NOW], labB: ['64°', NOW], x: 'x' };
const VGIVEN: Partial<FigP> = { labA: ['124°', NOW], labB: ['76°', NOW], x: '?' };

// the angles at D and C: whole, inner half (inside triangle DEC), outer half
const wholeD = (start: number, end = INF, text = '70°', color: string = GRN): Ang => ({ v: 'D', a: 'C', b: 'A', r: 90, lr: 145, text, color, start, end, pill: true });
const wholeC = (start: number, end = INF, text = '116°', color: string = GRN): Ang => ({ v: 'C', a: 'D', b: 'B', r: 90, lr: 145, text, color, start, end, pill: true });
const inD = (start: number, end = INF, text = '35°', lr = 160): Ang => ({ v: 'D', a: 'C', b: 'E', r: 90, lr, text, color: GRN, start, end });
const outD = (start: number, end = INF): Ang => ({ v: 'D', a: 'E', b: 'A', r: 90, lr: 160, text: '35°', color: GRN, start, end });
const inC = (start: number, end = INF, text = '58°'): Ang => ({ v: 'C', a: 'D', b: 'E', r: 90, lr: 128, text, color: GRN, start, end });
const outC = (start: number, end = INF): Ang => ({ v: 'C', a: 'E', b: 'B', r: 90, lr: 128, text: '58°', color: GRN, start, end });
/** A half at the bottom corners: its number inside the half wedge (its own entry, so it can come on its word). */
const halfA = (text: string, start: number, end: number): Ang => ({ v: 'A', a: 'B', b: 'D', part: [0, 0.5], op: 0, lr: 76, text, color: GRN, start, end });
const halfB = (text: string, start: number, end: number): Ang => ({ v: 'B', a: 'A', b: 'C', part: [0, 0.5], op: 0, lr: 105, text, color: GRN, start, end });
const pairAD = (start: number, end = INF): Ang[] => [{ v: 'A', a: 'D', b: 'B', r: 115, color: AMB, start, end }, { v: 'D', a: 'C', b: 'A', r: 115, color: AMB, start, end }];
const pairBC = (start: number, end = INF): Ang[] => [{ v: 'B', a: 'A', b: 'C', r: 140, color: BLU, start, end }, { v: 'C', a: 'D', b: 'B', r: 115, color: BLU, start, end }];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const w = (p: string, n = 0) => wf(s, 0, p, n);
  const corner = (v: K, a: K, b: K, start: number): Ang => ({ v, a, b, r: 110, color: VIO, op: 0.25, start });
  return <Fig pts={F1} k={1.5} ox={165} oy={-242} par={INF} de={w('half') - 8} ce={w('cuts') - 4} dur={28} letterE={w('e')} arcsD={INF} arcsC={INF} x="?" xStart={w('e')} xPulse={w('e') + 6}
    angs={[corner('D', 'C', 'A', w('two')), corner('C', 'D', 'B', w('corners'))]} />;
};

const PROMPT = <>In trapezoid ABCD, AB ∥ DC. Point E is on AB, segment DE cuts ∠ADC in half, and segment CE cuts ∠BCD in half. What is the value of x?</>;
const Prompt: React.FC = () => (
  <div style={{ position: 'absolute', left: RX, top: 122, width: 760, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 30px', fontSize: 49, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{PROMPT}</div>
);

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 20);
  return (
    <>
      <Fig pts={F1} k={1.5 - 0.25 * m} ox={165 - 270 * m} oy={-242 + 142 * m} note par={wf(s, 1, 'parallel')}
        sides={[['A', 'B', BLU, wf(s, 1, 'side'), at(s, 2) - 4], ['D', 'C', BLU, wf(s, 1, 'side', 1), at(s, 2) - 4]]}
        letterE={wf(s, 2, 'e')} de={wf(s, 2, 'segment')} arcsD={wf(s, 2, 'half')} ce={wf(s, 2, 'c e')} arcsC={wf(s, 2, 'half', 1)}
        labA={['110°', wf(s, 3, 'one hundred ten')]} labB={['64°', wf(s, 3, 'sixty-four')]} x="x" xStart={wf(s, 4, 'x')} xPulse={wf(s, 4, 'angle')} />
      <div style={fadeUp(f, 2, 10)}><Prompt /><ChoiceRow y={535} pulse={wf(s, 4, 'choices')} /></div>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <Fig pts={F1} {...GIVEN} note blinkD={wf(s, 0, 'split')} blinkC={wf(s, 0, 'two')} xPulse={wf(s, 1, 'x')} notePulse={wf(s, 1, 'not')} />
    <Prompt />
    <ChoiceRow y={535} />
    <Label y={660} start={wf(s, 1, 'goal')} size={60} color={VIO}>Goal: x = ?</Label>
  </>
);

const Pause: SceneComponent = ({ scene: s }) => (
  <>
    <Fig pts={F1} {...GIVEN} note />
    <Card y={122} start={NOW}>DE and CE cut ∠D and ∠C in half. What is x?</Card>
    <ChoiceRow y={325} />
    <Countdown scene={s} seconds={5} x={1490} y={655} tick={TICK} label={<span />} />
  </>
);

const Corners: SceneComponent = ({ scene: s }) => {
  const l1 = at(s, 1), l4 = at(s, 4);
  const d70 = wf(s, 3, 'seventy'), c116 = wf(s, 4, 'one hundred sixteen');
  const two = wf(s, 2, 'two'), right = wf(s, 4, 'right');
  return (
    <>
      <Fig pts={F2} {...GIVEN} tint={[[wf(s, 0, 'triangle'), l1]]} dim={[[l1, INF]]} ext={[wf(s, 1, 'sides'), at(s, 2)]}
        sides={[['A', 'B', BLU, wf(s, 1, 'a b'), at(s, 2)], ['D', 'C', BLU, wf(s, 1, 'd c'), at(s, 2)], ['A', 'D', AMB, wf(s, 1, 'side'), l4], ['B', 'C', BLU, right, INF]]}
        angs={[
          { ...inD(wf(s, 0, 'd', 1), l1, '?'), color: VIO, op: 0.2 }, { ...inC(wf(s, 0, 'c', 1), l1, '?'), color: VIO, op: 0.2 },
          ...pairAD(two, l4).map((a) => ({ ...a, end: a.v === 'D' ? d70 : l4 })), wholeD(d70),
          ...pairBC(wf(s, 4, 'works')).map((a) => ({ ...a, end: a.v === 'C' ? c116 : INF })), wholeC(c116),
        ]} />
      <Card y={150} start={wf(s, 0, 'triangle')} end={l1} color={VIO}>Find angles D and C in triangle DEC, then x.</Card>
      <Label y={135} start={wf(s, 1, 'sides')} color={BLU}>AB ∥ DC</Label>
      <Label y={205} start={wf(s, 1, 'side')} color={AMB}>AD crosses both lines</Label>
      <Eq y={345} parts={[[T`\angle A + \angle D`, two], [T`{}= 180^\circ`, wf(s, 2, 'one hundred')]]} />
      <Eq y={440} parts={[[T`\angle D = 180^\circ`, wf(s, 3, 'one hundred eighty')], [T`{}- 110^\circ`, wf(s, 3, 'minus')], [T`{}= ${col(FOUND, T`70^\circ`)}`, d70]]} />
      <Eq y={585} parts={[[T`\angle B + \angle C = 180^\circ`, wf(s, 4, 'same')]]} />
      <Eq y={680} parts={[[T`\angle C = 180^\circ`, wf(s, 4, 'one hundred eighty')], [T`{}- 64^\circ`, wf(s, 4, 'minus')], [T`{}= ${col(FOUND, T`116^\circ`)}`, c116]]} />
    </>
  );
};

const Halves: SceneComponent = ({ scene: s }) => {
  const h35 = wf(s, 0, 'thirty-five'), h58 = wf(s, 0, 'fifty-eight'), outer = wf(s, 1, 'thirty-five');
  const ans = wf(s, 4, 'eighty-seven');
  return (
    <>
      <Fig pts={F2} {...GIVEN} dim={[[NOW, wf(s, 0, 'cuts')]]} tint={[[wf(s, 1, 'triangle'), INF]]} found={['87°', ans]}
        angs={[wholeD(NOW, h35), wholeC(NOW, h58), inD(h35), outD(h35, outer), inC(h58), outC(h58, outer)]} />
      <Eq y={135} parts={[[T`\text{half of } 70^\circ`, wf(s, 0, 'half')], [T`{}= ${col(FOUND, T`35^\circ`)}`, h35]]} />
      <Eq y={225} parts={[[T`\text{half of } 116^\circ`, wf(s, 0, 'half', 1)], [T`{}= ${col(FOUND, T`58^\circ`)}`, h58]]} />
      <Eq y={350} parts={[[T`35^\circ + 58^\circ`, wf(s, 2, 'together')], [T`{}= 93^\circ`, wf(s, 2, 'ninety-three')]]} />
      <Eq y={440} parts={[[T`x + 93^\circ`, wf(s, 2, 'all')], [T`{}= 180^\circ`, wf(s, 2, 'one hundred')]]} />
      <Eq y={530} parts={[[T`x = 180^\circ`, wf(s, 3, 'x')], [T`{}- 93^\circ`, wf(s, 3, 'minus')]]} />
      <Reveal y={655} start={ans} chime={wf(s, 4, 'c') + 12} value="x = 87°" choice="Choice C" choiceAt={wf(s, 4, 'choice')} />
    </>
  );
};

/** Two sums in columns: ½A ½B ½D ½C over x (under ½A + ½B) ½D ½C. */
const COLX = [0, 72, 130, 202, 260, 332, 390, 462];
const Cell: React.FC<{ c: number; y: number; tex: string; start: number; out?: number; color?: string }> = ({ c, y, tex, start, out = INF, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: RX + COLX[c] * 1.15, top: y, height: 110, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - 0.78 * ease(f, out, 14)) }}><Tex tex={tex} size={56} color={color} /></div>;
};
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(s, i);
  const ad = wf(s, 1, 'a with d'), bc = wf(s, 1, 'b with c');
  const four = wf(s, 2, 'four'), hv = wf(s, 2, 'half');
  const dOut = wf(s, 4, 'half of d'), cOut = wf(s, 4, 'half of c'), eq = wf(s, 4, 'x must');
  const ans = wf(s, 6, 'eighty-seven'), h55 = wf(s, 5, 'fifty-five'), h32 = wf(s, 5, 'thirty-two');
  const halfWedge = (v: K, a: K, b: K, start: number, end: number, color: string, r = 110): Ang => ({ v, a, b, part: [0, 0.5], r, color, start, end, op: 0.4 });
  const pairs = (start: number, end: number) => [...pairAD(start, end), ...pairBC(start, end)];
  const y1 = 350, y2 = 508, y3 = 666;
  return (
    <>
      <Fig pts={F2} {...GIVEN} lift={[hv, l(7)]} found={['87°', ans]} tint={[[wf(s, 3, 'triangle'), l(5)]]}
        angs={[
          ...pairAD(ad, hv), ...pairBC(bc, hv),
          halfWedge('A', 'B', 'D', hv, l(7), GRN), halfWedge('B', 'A', 'C', hv, l(7), GRN, 140), halfWedge('D', 'C', 'A', hv, dOut, AMB), halfWedge('C', 'D', 'B', hv, cOut, BLU),
          halfA('55°', h55, l(7)), halfB('32°', h32, l(7)),
          ...pairs(wf(s, 7, 'angles'), INF).filter((a) => a.v === 'A' || a.v === 'B').map((a) => ({ ...a, color: GRN })),
        ]} />
      <Card y={130} start={wf(s, 0, 'shortcut')} end={l(1)} color={VIO}>Shortcut: use only the angles at A and B.</Card>
      <Eq y={106} end={l(5)} color={AMB} parts={[[T`A + D = 180^\circ`, ad]]} />
      <Eq y={176} end={l(5)} color={BLU} parts={[[T`B + C = 180^\circ`, bc]]} />
      <Eq y={246} end={l(5)} parts={[[T`A + B + C + D`, wf(s, 1, 'all')], [T`{}= 360^\circ`, wf(s, 1, 'three hundred')]]} />
      <Eq y={130} end={l(7)} parts={[[T`110^\circ \div 2`, wf(s, 5, 'half')], [T`{}= ${col(FOUND, T`55^\circ`)}`, h55]]} />
      <Eq y={222} end={l(7)} parts={[[T`64^\circ \div 2`, wf(s, 5, 'half', 1)], [T`{}= ${col(FOUND, T`32^\circ`)}`, h32]]} />
      <Card y={126} start={wf(s, 7, 'angles')} color={GRN}>Use it when the angles you know are at A and B.</Card>
      {f >= eq && <div style={{ position: 'absolute', left: RX - 14, top: y1 - 14, width: 232, height: 282, borderRadius: 24, background: C.violetSoft, opacity: ease(f, eq, 12) }} />}
      <Cell c={0} y={y1} tex={half('A')} start={four} /><Cell c={1} y={y1} tex="+" start={four} /><Cell c={2} y={y1} tex={half('B')} start={four} />
      <Cell c={3} y={y1} tex="+" start={four} out={dOut} /><Cell c={4} y={y1} tex={half('D')} start={four} out={dOut} />
      <Cell c={5} y={y1} tex="+" start={four} out={cOut} /><Cell c={6} y={y1} tex={half('C')} start={four} out={cOut} />
      <Cell c={7} y={y1} tex={T`= 180^\circ`} start={wf(s, 2, 'one hundred')} />
      <Cell c={1} y={y2} tex="x" color={VIO} start={wf(s, 3, 'x')} />
      <Cell c={3} y={y2} tex="+" start={wf(s, 3, 'plus')} out={dOut} /><Cell c={4} y={y2} tex={half('D')} start={wf(s, 3, 'half')} out={dOut} />
      <Cell c={5} y={y2} tex="+" start={wf(s, 3, 'plus', 1)} out={cOut} /><Cell c={6} y={y2} tex={half('C')} start={wf(s, 3, 'half', 1)} out={cOut} />
      <Cell c={7} y={y2} tex={T`= 180^\circ`} start={wf(s, 3, 'one hundred')} />
      <Eq y={y3} end={l(6)} parts={[[T`${col(VIO, 'x')} = \;`, eq], [half('A'), wf(s, 4, 'half of a')], [T`{}+ ${half('B')}`, wf(s, 4, 'plus')]]} />
      <Eq y={y3 + 22} size={66} parts={[[T`${col(VIO, 'x')} = 55^\circ`, l(6)], [T`{}+ 32^\circ`, wf(s, 6, 'plus')], [T`{}= ${col('#159a47', T`87^\circ`)}`, ans]]} />
      <Sequence from={wf(s, 6, 'again') + 12} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const l = (i: number) => at(s, i);
  const S = [0, 1, 2, 3].map((i) => (i ? l(i) : 6)), end = [l(1), l(2), l(3), INF];
  const no = (i: number, v: string, said: string, words: React.ReactNode, strike: number) => (
    <>
      <Card y={250} start={S[i]} end={end[i]} color={RED}>{words}</Card>
      <Eq y={480} end={end[i]} size={76} color={RED} parts={[[T`x = ${v}^\circ`, wf(s, i, said)]]} strike={strike} />
    </>
  );
  const l5 = l(5);
  return (
    <>
      <Fig pts={F2} {...GIVEN} dim={[[wf(s, 0, 'whole'), l(1)], [wf(s, 3, 'whole'), INF]]}
        angs={[
          wholeD(wf(s, 0, 'whole'), l(1)),
          inD(l(1), l(2)), inC(l(1), l(2)),
          { v: 'B', a: 'A', b: 'C', r: 140, color: RED, start: l(2), end: l(3) },
          wholeC(wf(s, 3, 'c'), l5, '?', RED), wholeD(wf(s, 3, 'd', 1), l5, '?', RED),
          wholeC(l5, INF, '116°', BLU), wholeD(l5, INF, '70°', AMB),
          ...pairAD(wf(s, 5, 'a with d')).filter((a) => a.v === 'A'), ...pairBC(wf(s, 5, 'b with c')).filter((a) => a.v === 'B'),
        ]} />
      <ChoiceRow y={130} wrong={[[1, S[0], end[0]], [4, S[1], end[1]], [0, S[2], end[2]], [3, S[3], end[3]]]} />
      {no(0, '70', 'seventy', <>70° is the whole angle at D: a stop on the way.</>, wf(s, 0, 'not'))}
      {no(1, '93', 'ninety-three', <>35° + 58° = 93° is only the two halves added.</>, wf(s, 1, 'stopped'))}
      {no(2, '64', 'sixty-four', <>64° is the angle at B, copied.</>, wf(s, 2, 'copied'))}
      <Label y={240} start={S[3]} color={RED}>Wrong idea:</Label>
      <Eq y={305} color={RED} size={62} parts={[[T`C + D`, wf(s, 3, 'c and d')], [T`{}= 180^\circ`, wf(s, 3, 'one hundred')]]} strike={wf(s, 5, 'but')} />
      <Eq y={480} end={l(4)} size={76} color={RED} parts={[[T`x = 90^\circ`, wf(s, 3, 'ninety')]]} />
      <Eq y={400} parts={[[T`\text{halves: } 180^\circ \div 2`, wf(s, 4, 'halves')], [T`{}= 90^\circ`, wf(s, 4, 'ninety')]]} />
      <Eq y={485} parts={[[T`x\text{: } 180^\circ - 90^\circ`, wf(s, 4, 'that')], [T`{}= 90^\circ`, wf(s, 4, 'ninety', 1)]]} />
      <Eq y={595} color={FOUND} parts={[[T`116^\circ + 70^\circ`, wf(s, 5, 'whole')], [T`{}= 186^\circ`, wf(s, 5, 'one hundred eighty-six')]]} />
      <Eq y={680} color={AMB} parts={[[T`A + D = 180^\circ`, wf(s, 5, 'a with d')]]} />
      <Eq y={760} color={BLU} parts={[[T`B + C = 180^\circ`, wf(s, 5, 'b with c')]]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Fig pts={F3} {...VGIVEN} note labA={['124°', wf(s, 0, 'one hundred')]} labB={['76°', wf(s, 0, 'seventy-six')]} xStart={wf(s, 1, 'e')} xPulse={wf(s, 1, 'between')} />
    <Card y={150} start={wf(s, 0, 'same')} color={VIO}>DE and CE cut ∠D and ∠C in half.</Card>
    <Eq y={350} size={66} color={FOUND} parts={[[T`\angle A = 124^\circ`, wf(s, 0, 'one hundred')]]} />
    <Eq y={445} size={66} color={FOUND} parts={[[T`\angle B = 76^\circ`, wf(s, 0, 'seventy-six')]]} />
    <Label y={570} start={wf(s, 1, 'what')} size={60} color={VIO}>What is ∠DEC?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene: s }) => (
  <>
    <Fig pts={F3} {...VGIVEN} note />
    <Card y={122} start={NOW} color={VIO}>∠A = 124°, ∠B = 76°. DE and CE cut ∠D and ∠C in half. What is ∠DEC?</Card>
    <Countdown scene={s} seconds={5} x={1490} y={635} tick={TICK} label={<span />} />
  </>
);

const VAns: SceneComponent = ({ scene: s }) => {
  const ans = wf(s, 2, 'one hundred');
  const c28 = wf(s, 3, 'twenty-eight'), c52 = wf(s, 3, 'fifty-two');
  return (
    <>
      <Fig pts={F4} {...VGIVEN} lift={[wf(s, 0, 'half'), at(s, 3)]} found={['100°', ans]} tint={[[wf(s, 3, 'triangle'), INF]]}
        angs={[
          { v: 'A', a: 'B', b: 'D', part: [0, 0.5], r: 110, color: GRN, start: wf(s, 0, 'half'), end: at(s, 3) },
          { v: 'B', a: 'A', b: 'C', part: [0, 0.5], r: 140, color: GRN, start: wf(s, 0, 'half', 1), end: at(s, 3) },
          halfA('62°', wf(s, 0, 'sixty-two'), at(s, 3)), halfB('38°', wf(s, 0, 'thirty-eight'), at(s, 3)),
          inD(c28, INF, '28°', 180), inC(c52, INF, '52°'),
        ]} />
      <Eq y={140} parts={[[T`\text{half of } 124^\circ`, wf(s, 0, 'half')], [T`{}= ${col(FOUND, T`62^\circ`)}`, wf(s, 0, 'sixty-two')]]} />
      <Eq y={235} parts={[[T`\text{half of } 76^\circ`, wf(s, 0, 'half', 1)], [T`{}= ${col(FOUND, T`38^\circ`)}`, wf(s, 0, 'thirty-eight')]]} />
      <Eq y={350} size={62} parts={[[T`62^\circ`, wf(s, 1, 'sixty-two')], [T`{}+ 38^\circ`, wf(s, 1, 'plus')], [T`{}= \; ?`, wf(s, 1, 'is')]]} end={ans} />
      <Eq y={350} size={62} parts={[[T`62^\circ + 38^\circ = ${col('#159a47', T`100^\circ`)}`, ans]]} />
      <Reveal y={460} start={ans} chime={wf(s, 2, 'degrees') + 16} value="∠DEC = 100°" />
      <Label y={650} start={wf(s, 3, 'check')} color={VIO}>Check with triangle DEC:</Label>
      <Eq y={730} parts={[[T`28^\circ`, c28], [T`{}+ 52^\circ`, wf(s, 3, 'plus')], [T`{}+ 100^\circ`, wf(s, 3, 'plus', 1)], [T`{}= 180^\circ`, wf(s, 3, 'one hundred eighty')]]} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const find = wf(s, 0, 'find'), cutAt = wf(s, 0, 'cut'), whole = wf(s, 1, 'keep');
  return (
    <>
      <Fig pts={F2} {...GIVEN} found={['87°', NOW]} dim={[[find, cutAt]]} blinkC={wf(s, 1, 'half')}
        sides={[['A', 'B', BLU, wf(s, 0, 'parallel'), cutAt], ['D', 'C', BLU, wf(s, 0, 'parallel'), cutAt]]}
        angs={[wholeC(find, cutAt), wholeD(find, cutAt), inD(cutAt, whole), outD(cutAt, whole), inC(cutAt), outC(cutAt), wholeD(whole)]} />
      <Card y={150} start={wf(s, 0, 'use')} color={BLU}>1. Parallel sides give the angles at C and D.</Card>
      <Card y={340} start={wf(s, 0, 'then')} color={VIO}>2. Cut them in half.</Card>
      <Card y={480} start={wf(s, 1, 'is')} color={GRN}>Always ask: the whole angle, or half of it?</Card>
      <SignOff start={at(s, 2, 0.1)} text="Label your halves!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-corners': Corners, 'sol1-halves': Halves,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VAns, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure, 110° and 64°, a red x at E. No numbers at C or D, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where the', <span key="u" style={{ color: RED }}>Cuts Meet</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig pts={F1} k={0.82} ox={-105} oy={-110} tk={1.15} sw={1.2} labA={['110°', NOW]} labB={['64°', NOW]} x="x" xColor={RED} />
    </div>
  </ThumbFrame>
);
