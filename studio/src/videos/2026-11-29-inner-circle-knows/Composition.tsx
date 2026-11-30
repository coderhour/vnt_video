import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-inner-circle-knows';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MUT = C.muted;

// ---------- word timing (words.json: frame of each spoken word relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (nth occurrence; skip = which word of the phrase, -1 = last). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + (skip < 0 ? t.length - 1 : skip)][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- HTML building blocks ----------
const vis = (f: number, from: number, to = INF) => ease(f, from, 8) * (1 - ease(f, to - 8, 8));

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: vis(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: vis(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: vis(f, start, end) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end) }} />;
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

/** The answer box: an empty outlined box that fills with the value. */
const AnsBox: React.FC<{ x: number; y: number; show: number; fill?: number; value: string }> = ({ x, y, show, fill = INF, value }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const on = f >= fill;
  const p = on ? pop(f, fill) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 170, height: 104, boxSizing: 'border-box', borderRadius: 22, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MUT}`, background: on ? OK : '#fff', color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, show, 8), transform: `scale(${Math.min(1.15, p)})` }}>
      {on ? value : ''}
    </div>
  );
};

// ---------- question card and the choice row ----------
const CHOICES = [14, 17, 20, 26, 29];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>The legs of a right triangle {mk(m1, 'add up to 47')}. The circle inside the triangle {mk(m2, 'has radius 5')}. {mk(m3, 'What is the diameter of the circle through all three corners?')}</>
      ) : (
        <>The {mk(m1, 'two legs of a right triangle add up to 23')}. The circle inside the triangle {mk(m2, 'that touches all three sides has radius 3')}. {mk(m3, 'What is the diameter of the circle that passes through all three corners of the triangle?')}</>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; tags?: Record<number, [string, number]> }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, tags = {} }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const tag = tags[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MUT, marginRight: 10 }}>{LETTERS[i]}</span>{c}{green ? ' ✓' : ''}
            {tag && f >= tag[1] && (
              <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 8, color: RED, fontSize: 48, fontWeight: 900, lineHeight: 1.1, opacity: ease(f, tag[1], 8), textAlign: 'left' }}>
                {tag[0].split('|').map((t, k) => <div key={k}>{t}</div>)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the figure (SVG, base coordinates; Fig scales and moves the whole group) ----------
type V = [number, number];
type Pos = { s: number; tx: number; ty: number };
const Ca: V = [200, 620], Ap: V = [200, 470], Bp: V = [800, 620], Ip: V = [265.8, 554.2], Op: V = [500, 545];
const RI = 65.8, RO = 309.2;
const Tca: V = [200, 554.2], Tcb: V = [265.8, 620], Tab: V = [281.7, 490.4];
const P_BASE: Pos = { s: 1, tx: 0, ty: 0 };
const P_INTRO: Pos = { s: 1.1, tx: 410, ty: -120 };
const P_BIG: Pos = { s: 1.1, tx: 0, ty: -110 };
const P_MID: Pos = { s: 0.8, tx: 0, ty: -60 };
const P_TRY: Pos = { s: 0.52, tx: 0, ty: 300 };
const P_TRAP: Pos = { s: 0.62, tx: -22, ty: 250 };
const lerpPos = (a: Pos, b: Pos, k: number): Pos => ({ s: a.s + (b.s - a.s) * k, tx: a.tx + (b.tx - a.tx) * k, ty: a.ty + (b.ty - a.ty) * k });

const SC = createContext(1);
const Fig: React.FC<{ pos: Pos; children: React.ReactNode }> = ({ pos, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    <SC.Provider value={pos.s}>
      <g transform={`translate(${pos.tx},${pos.ty}) scale(${pos.s})`}>{children}</g>
    </SC.Provider>
  </svg>
);
type Win = { from?: number; to?: number; o?: number };
const alpha = (f: number, { from = 0, to = INF, o = 1 }: Win) => (from <= 0 && to >= INF ? o : vis(f, from, to) * o);

const Ln: React.FC<Win & { a: V; b: V; c: string; w?: number; dash?: string; draw?: number }> = ({ a, b, c, w = 6, dash, draw, ...win }) => {
  const f = useCurrentFrame();
  const s = useContext(SC);
  const al = alpha(f, win);
  if (al <= 0.01) return null;
  const p = draw ? ease(f, win.from ?? 0, draw) : 1;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={b[1] === a[1] ? a[1] : a[1] + (b[1] - a[1]) * p} stroke={c} strokeWidth={w / Math.max(s, 0.01) * s} strokeLinecap="round" strokeDasharray={dash} opacity={al} />;
};
const Ci: React.FC<Win & { c: V; r: number; col: string; w?: number; fill?: string }> = ({ c, r, col, w = 6, fill = 'none', ...win }) => {
  const f = useCurrentFrame();
  const al = alpha(f, win);
  if (al <= 0.01) return null;
  return <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={col} strokeWidth={w} opacity={al} />;
};
const Dt: React.FC<Win & { p: V; col: string; r?: number; ring?: number }> = ({ p, col, r = 10, ring = INF, ...win }) => {
  const f = useCurrentFrame();
  const al = alpha(f, win);
  if (al <= 0.01) return null;
  const k = ring < INF ? Math.min(1, Math.max(0, (f - ring) / 26)) : 1;
  return (
    <g opacity={al}>
      <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, win.from ?? 0))} fill={col} stroke="#fff" strokeWidth={3} />
      {ring < INF && k > 0 && k < 1 && <circle cx={p[0]} cy={p[1]} r={r + 40 * k} fill="none" stroke={col} strokeWidth={6} opacity={1 - k} />}
    </g>
  );
};
const Po: React.FC<Win & { pts: V[]; fill: string; stroke?: string; w?: number }> = ({ pts, fill, stroke, w = 4, ...win }) => {
  const f = useCurrentFrame();
  const al = alpha(f, win);
  if (al <= 0.01) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={al} />;
};
const Pa: React.FC<Win & { d: string; col: string; w?: number }> = ({ d, col, w = 5, ...win }) => {
  const f = useCurrentFrame();
  const al = alpha(f, win);
  if (al <= 0.01) return null;
  return <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={al} />;
};
/** Text in a figure: `sz` is the on-screen size in px whatever the figure's scale. */
const Tx: React.FC<Win & { p: V; t: string; col?: string; sz?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, t, col = C.ink, sz = 48, anchor = 'middle', ...win }) => {
  const f = useCurrentFrame();
  const s = useContext(SC);
  const al = alpha(f, win);
  if (al <= 0.01) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={sz / s} fontWeight={900} fill={col} textAnchor={anchor} opacity={al} stroke="#f6f7fb" strokeWidth={9 / s} paintOrder="stroke" strokeLinejoin="round" style={{ fontFamily: 'inherit' }}>
      {t}
    </text>
  );
};

/** A right-angle mark at corner P between unit directions u and v. */
const rmark = (P: V, u: V, v: V, n = 22) => `M${P[0] + u[0] * n} ${P[1] + u[1] * n} L${P[0] + (u[0] + v[0]) * n} ${P[1] + (u[1] + v[1]) * n} L${P[0] + v[0] * n} ${P[1] + v[1] * n}`;
const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const ABu: V = [0.970, 0.2425]; // unit along A -> B
const ABn: V = [0.2425, -0.970]; // unit normal, up-right

/** The triangle, the inner (green) and the outer (purple) circle, the square corner. */
const Base: React.FC<{ pulse?: boolean; outerFrom?: number; outerW?: number }> = ({ pulse = false, outerFrom = -100, outerW = 6 }) => {
  const f = useCurrentFrame();
  const inW = 6 + (pulse ? 3 + 3 * Math.sin(f / 7) : 0);
  const k = ease(f, outerFrom, 12);
  return (
    <>
      <polygon points={[Ap, Ca, Bp].map((p) => p.join(',')).join(' ')} fill="rgba(51,51,51,0.04)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={Ip[0]} cy={Ip[1]} r={RI} fill="rgba(12,194,129,0.12)" stroke={GRN} strokeWidth={inW} />
      <circle cx={Op[0]} cy={Op[1]} r={RO} fill="none" stroke={VIO} strokeWidth={outerW + 5 * k} opacity={0.55 + 0.45 * k} />
      <path d="M225 620 V595 H200" fill="none" stroke={C.ink} strokeWidth={4} />
    </>
  );
};
const ARC_UP = `M${Ap[0]} ${Ap[1]} A${RO} ${RO} 0 0 1 ${Bp[0]} ${Bp[1]}`;
const SQUARE: V[] = [Ca, Tca, Ip, Tcb];
// label spots (figure coordinates)
const L_CA: V = [166, 604]; // left of the piece of CA next to C
const L_CB: V = [268, 690]; // under the piece of CB next to C
const RT: V = [Ip[0] + RI, Ip[1]]; // radius to the right, into the open triangle

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig pos={P_INTRO}>
      <Base pulse outerFrom={wf(scene, 0, 'around')} />
    </Fig>
    <Label x={1500} y={760} start={0} size={48} color={MUT}>not to scale</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const legs = wf(scene, 1, 'add up to', 0, 0);
  const pulses = [wf(scene, 3, 'fourteen'), wf(scene, 3, 'seventeen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-six'), wf(scene, 3, 'twenty-nine')];
  return (
    <>
      <Fig pos={lerpPos(P_INTRO, P_BASE, k)}>
        <Base />
        <Ln a={Ca} b={Ap} c={GRN} w={14} from={wf(scene, 1, 'legs')} to={L3} />
        <Ln a={Ca} b={Bp} c={GRN} w={14} from={wf(scene, 1, 'legs')} to={L3} />
        <Tx p={[480, 706]} t="a + b = 23" col={GRN} from={legs} />
        <Ln a={Ip} b={RT} c={AMB} w={8} from={wf(scene, 2, 'radius')} draw={10} />
        <Tx p={[362, 600]} t="r = 3" col={AMB} anchor="start" from={wf(scene, 2, 'three', 1)} />
        <Tx p={[640, 210]} t="diameter = ?" col={VIO} from={wf(scene, 3, 'diameter')} />
      </Fig>
      <Label x={250} y={170} start={0} size={48} color={MUT}>not to scale</Label>
      <QCard x={920} y={130} w={960} m1={wf(scene, 1, 'two legs', 0, 0)} m2={wf(scene, 2, 'touches')} m3={wf(scene, 3, 'what')} />
      <ChoiceRow x={920} y={640} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Fig pos={P_BASE}>
        <Base />
        <Ln a={Ca} b={Ap} c={GRN} w={14} from={wf(scene, 0, 'legs')} />
        <Ln a={Ca} b={Bp} c={GRN} w={14} from={wf(scene, 0, 'legs')} />
        <Tx p={[160, 530]} t="legs" col={GRN} anchor="end" from={wf(scene, 0, 'legs')} />
        <Tx p={[520, 690]} t="legs" col={GRN} from={wf(scene, 0, 'legs')} />
        <Pa d="M232 620 V588 H200" col={AMB} w={9} from={wf(scene, 0, 'square')} to={wf(scene, 0, 'square') + 40} />
        <Ln a={Ap} b={Bp} c={VIO} w={14} from={wf(scene, 0, 'long')} />
        <Tx p={[560, 390]} t="hypotenuse" col={VIO} from={wf(scene, 0, 'hypotenuse')} />
        <Tx p={[560, 440]} t="(long side)" col={VIO} from={wf(scene, 0, 'hypotenuse')} />
      </Fig>
      <Label x={250} y={170} start={0} size={48} color={MUT}>not to scale</Label>
      <Card x={920} y={140} w={960} h={420} start={L1 - 4} />
      <Label x={970} y={158} center={false} start={wf(scene, 1, 'we know')} size={48} color={MUT}>We know</Label>
      <Eq x={970} y={222} start={wf(scene, 1, 'total')} tex={T`a + b = 23`} size={60} color={GRN} />
      <Label x={970} y={318} center={false} start={wf(scene, 1, 'small')} size={56} color={GRN} weight={900}>small radius 3</Label>
      <Label x={970} y={410} center={false} start={wf(scene, 1, 'we want')} size={48} color={MUT}>We want</Label>
      <Label x={970} y={470} center={false} start={wf(scene, 1, 'big')} size={56} color={VIO} weight={900}>big circle's diameter = ?</Label>
      <ChoiceRow x={920} y={600} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig pos={P_TRY}>
      <Base />
      <Tx p={[480, 706]} t="a + b = 23" col={GRN} />
      <Ln a={Ip} b={RT} c={AMB} w={8} />
      <Tx p={[330, 805]} t="r = 3" col={AMB} />
      <Tx p={[640, 210]} t="diameter = ?" col={VIO} />
    </Fig>
    <Label x={260} y={790} start={0} size={48} color={MUT}>not to scale</Label>
    <QCard x={480} y={130} w={900} />
    <ChoiceRow x={480} y={680} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the long side is a diameter ----------
const S1Diameter: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const aAt = wf(scene, 0, 'corners');
  const cAt = wf(scene, 0, 'square');
  return (
    <>
      <Fig pos={P_BIG}>
        <Base outerFrom={-100} outerW={1} />
        <Dt p={Ap} col={VIO} from={aAt} />
        <Dt p={Bp} col={VIO} from={aAt + 10} />
        <Dt p={Ca} col={VIO} from={cAt} ring={cAt} />
        <Pa d="M200 595 A25 25 0 0 1 225 620" col={AMB} w={9} from={wf(scene, 1, 'angle')} />
        <Pa d={ARC_UP} col={AMB} w={16} from={wf(scene, 1, 'arc')} />
        <Tx p={[500, 330]} t="180°" col={AMB} from={wf(scene, 2, 'one')} />
        <Tx p={[500, 388]} t="half the circle" col={AMB} from={wf(scene, 2, 'exactly')} />
        <Ln a={Ap} b={Bp} c={VIO} w={18} from={wf(scene, 3, 'long')} draw={14} />
        <Dt p={Op} col={AMB} r={15} from={wf(scene, 3, 'center')} ring={wf(scene, 3, 'center')} />
      </Fig>
      <Eq x={960} y={190} start={wf(scene, 1, 'half')} tex={T`\text{angle} = \dfrac{1}{2} \times \text{arc}`} size={60} />
      <EqSplit x={960} y={345} parts={[[T`90^\circ =`, wf(scene, 2, 'ninety')], [T`\dfrac{1}{2} \times`, wf(scene, 2, 'half')], [T`180^\circ`, wf(scene, 2, 'one')]]} size={60} lastColor={AMB} />
      <Chip x={960} y={500} start={wf(scene, 3, 'diameter')} color={VIO} size={56}>long side = diameter</Chip>
    </>
  );
};

// ---------- solution 1: the square corner ----------
const S1Corner: SceneComponent = ({ scene }) => {
  const d = [wf(scene, 0, 'touches'), wf(scene, 0, 'each'), wf(scene, 0, 'side')];
  const r = [wf(scene, 0, 'radius'), wf(scene, 0, 'to'), wf(scene, 0, 'touch')];
  const m = wf(scene, 1, 'right');
  const tabIn: V = [-ABn[0], -ABn[1]]; // from Tab toward I (down-left)
  return (
    <>
      <Fig pos={P_BIG}>
        <Base />
        <Dt p={Tca} col={AMB} from={d[0]} />
        <Dt p={Tcb} col={AMB} from={d[1]} />
        <Dt p={Tab} col={AMB} from={d[2]} />
        <Dt p={Ip} col={GRN} from={wf(scene, 0, 'draw')} />
        <Ln a={Ip} b={Tca} c={AMB} w={7} from={r[0]} draw={10} />
        <Ln a={Ip} b={Tcb} c={AMB} w={7} from={r[1]} draw={10} />
        <Ln a={Ip} b={Tab} c={AMB} w={7} from={r[2]} draw={10} />
        <Pa d={rmark(Tca, [1, 0], [0, -1], 20)} col={C.ink} w={4} from={m} />
        <Pa d={rmark(Tcb, [0, -1], [1, 0], 20)} col={C.ink} w={4} from={m + 5} />
        <Pa d={rmark(Tab, tabIn, ABu, 20)} col={C.ink} w={4} from={m + 10} />
        <Po pts={SQUARE} fill="rgba(12,194,129,0.30)" from={wf(scene, 2, 'box')} />
        <Tx p={L_CA} t="3" col={GRN} from={wf(scene, 2, 'three-by-three')} />
        <Tx p={L_CB} t="3" col={GRN} from={wf(scene, 2, 'three-by-three') + 6} />
        <Ln a={Ca} b={Tca} c={GRN} w={14} from={wf(scene, 3, 'piece')} />
        <Ln a={Ca} b={Tcb} c={GRN} w={14} from={wf(scene, 3, 'piece') + 5} />
      </Fig>
      <Chip x={960} y={190} start={m} color={AMB} soft size={48}>right angle at each touch point</Chip>
      <Chip x={960} y={310} start={wf(scene, 2, 'three-by-three')} color={GRN} soft size={56}>3 × 3 square</Chip>
      <Chip x={960} y={430} start={wf(scene, 3, 'three')} color={GRN} size={56}>each leg starts with 3</Chip>
    </>
  );
};

// ---------- solution 1: equal pieces ----------
const S1Pieces: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const eqA = wf(scene, 0, 'equal');
  const tick = (a: V, b: V, col: string, from: number) => {
    const m0 = mid(a, b);
    const n: V = [-0.2425, 0.970];
    const dx = Math.abs(b[0] - a[0]) < 0.01; // vertical piece -> horizontal tick
    const q: V = dx ? [1, 0] : n;
    return <Ln a={[m0[0] - q[0] * 14, m0[1] - q[1] * 14]} b={[m0[0] + q[0] * 14, m0[1] + q[1] * 14]} c={col} w={7} from={from} />;
  };
  // the kite (screen coordinates)
  const Ak: V = [1200, 230], Ik: V = [1200, 650], Pk: V = [1032, 566], Qk: V = [1368, 566];
  const kt = wf(scene, 1, 'join');
  const sh = wf(scene, 1, 'right', 0, 0);
  const KE = L3;
  const pk = (a: V, b: V, col: string, w = 7) => <Ln a={a} b={b} c={col} w={w} from={kt} to={KE} draw={14} />;
  const tkK = (a: V, b: V, from: number) => {
    const m0 = mid(a, b);
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    const n: V = [-dy / l, dx / l];
    return <Ln a={[m0[0] - n[0] * 16, m0[1] - n[1] * 16]} b={[m0[0] + n[0] * 16, m0[1] + n[1] * 16]} c={AMB} w={8} from={from} to={KE} />;
  };
  const xy = 0;
  void xy;
  const R = (v: number) => v;
  void R;
  const lx = (a: V, b: V, dist: number, flip = 1): V => {
    const m0 = mid(a, b);
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    return [m0[0] + (-dy / l) * dist * flip, m0[1] + (dx / l) * dist * flip];
  };
  return (
    <>
      <Fig pos={P_BIG}>
        <Base />
        <Dt p={Tca} col={AMB} r={7} />
        <Dt p={Tcb} col={AMB} r={7} />
        <Dt p={Tab} col={AMB} r={7} />
        <Ln a={Ip} b={Tca} c={AMB} w={4} o={0.5} />
        <Ln a={Ip} b={Tcb} c={AMB} w={4} o={0.5} />
        <Ln a={Ip} b={Tab} c={AMB} w={4} o={0.5} />
        {/* L1 */}
        <Po pts={[Ap, Tca, Ip]} fill="rgba(245,159,10,0.22)" from={sh} to={L3} />
        <Po pts={[Ap, Tab, Ip]} fill="rgba(245,159,10,0.22)" from={sh} to={L3} />
        <Ln a={Ap} b={Ip} c={AMB} w={6} dash="10 8" from={kt} to={L3} draw={14} />
        {/* L0 pieces at A */}
        <Ln a={Ap} b={Tca} c={AMB} w={14} from={wf(scene, 0, 'two')} />
        <Ln a={Ap} b={Tab} c={AMB} w={14} from={wf(scene, 0, 'two')} />
        {tick(Ap, Tca, C.ink, eqA)}
        {tick(Ap, Tab, C.ink, eqA)}
        {/* L3: the pieces at B and the letters */}
        <Ln a={Tab} b={Bp} c={BLU} w={14} from={wf(scene, 3, 'works')} />
        <Ln a={Tcb} b={Bp} c={BLU} w={14} from={wf(scene, 3, 'works')} />
        {tick(Tab, Bp, C.ink, wf(scene, 3, 'same'))}
        {tick(Tcb, Bp, C.ink, wf(scene, 3, 'same'))}
        <Tx p={[160, 524]} t="x" col={AMB} anchor="end" from={wf(scene, 3, 'x')} />
        <Tx p={[238, 432]} t="x" col={AMB} from={wf(scene, 3, 'x') + 6} />
        <Tx p={[550, 515]} t="y" col={BLU} from={wf(scene, 3, 'y')} />
        <Tx p={[533, 690]} t="y" col={BLU} from={wf(scene, 3, 'y') + 6} />
        {/* L4: legs */}
        <Ln a={Ca} b={Tca} c={GRN} w={14} from={wf(scene, 4, 'three')} />
        <Ln a={Ca} b={Tcb} c={GRN} w={14} from={wf(scene, 4, 'three')} />
        <Tx p={L_CA} t="3" col={GRN} from={wf(scene, 4, 'three')} />
        <Tx p={L_CB} t="3" col={GRN} from={wf(scene, 4, 'three')} />
      </Fig>
      {/* the kite: two right triangles sharing A-I */}
      <Fig pos={P_BASE}>
        <Po pts={[Ak, Pk, Ik]} fill="rgba(245,159,10,0.20)" from={sh} to={KE} />
        <Po pts={[Ak, Qk, Ik]} fill="rgba(123,97,255,0.16)" from={sh} to={KE} />
        {pk(Ak, Pk, C.ink)}
        {pk(Ak, Qk, C.ink)}
        {pk(Pk, Ik, GRN)}
        {pk(Qk, Ik, GRN)}
        <Ln a={Ak} b={Ik} c={AMB} w={11} from={wf(scene, 1, 'share')} to={KE} draw={12} />
        <Pa d={rmark(Pk, [0.447, -0.894], [0.894, 0.447], 26)} col={C.ink} w={4} from={kt + 14} to={KE} />
        <Pa d={rmark(Qk, [-0.447, -0.894], [-0.894, 0.447], 26)} col={C.ink} w={4} from={kt + 14} to={KE} />
        <Tx p={[1200, 740]} t="shared long side" col={AMB} from={wf(scene, 1, 'long')} to={KE} />
        <Tx p={lx(Pk, Ik, 36, -1)} t="3" col={GRN} from={wf(scene, 2, 'three')} to={KE} />
        <Tx p={lx(Qk, Ik, 36, 1)} t="3" col={GRN} from={wf(scene, 2, 'three') + 5} to={KE} />
        {tkK(Ak, Pk, wf(scene, 2, 'match'))}
        {tkK(Ak, Qk, wf(scene, 2, 'match'))}
      </Fig>
      {/* L4 / L5 rows */}
      <EqSplit x={940} y={190} parts={[[T`\text{long side} =`, wf(scene, 4, 'long')], [T`\textcolor{#f59f0a}{x} + \textcolor{#3c83f6}{y}`, wf(scene, 4, 'one')]]} size={60} />
      <EqSplit x={940} y={290} parts={[[T`\text{left leg} = 3 +`, wf(scene, 4, 'three')], [T`\textcolor{#f59f0a}{x}`, wf(scene, 4, 'plus', 1)]]} size={60} />
      <EqSplit x={940} y={390} parts={[[T`\text{bottom leg} = 3 +`, wf(scene, 4, 'three', 1)], [T`\textcolor{#3c83f6}{y}`, wf(scene, 4, 'plus', 2)]]} size={60} />
      <EqSplit x={940} y={560} parts={[[T`(3 + x) + (3 + y) =`, wf(scene, 5, 'legs')], [T`(x + y) +`, wf(scene, 5, 'long')], [T`6`, wf(scene, 5, 'six')]]} size={58} lastColor={GRN} />
      <EqSplit x={940} y={670} parts={[[T`(3 + x) + (3 + y) =`, wf(scene, 5, 'legs', 1)], [T`23`, wf(scene, 5, 'twenty-three')]]} size={58} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: reveal ----------
const S1Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const eight = wf(scene, 2, 'eight');
  // true-scale 8-15-17 triangle, 16 px per unit
  const c0: V = [1000, 790], a0: V = [1000, 790 - 128], b0: V = [1000 + 240, 790];
  const k = 1;
  void k;
  return (
    <>
      <Fig pos={P_MID}>
        <Base />
        <Ln a={Ap} b={Bp} c={VIO} w={18} from={wf(scene, 0, 'long')} />
      </Fig>
      <Eq x={940} y={170} start={wf(scene, 0, 'long')} tex={T`\text{long side} = \text{diameter}`} size={60} />
      <EqSplit x={940} y={285} parts={[[T`=\; 23 -`, wf(scene, 0, 'twenty-three')], [T`6 =`, wf(scene, 0, 'six')]]} size={64} />
      <AnsBox x={1330} y={286} show={wf(scene, 0, 'that\'s')} fill={L1 + 2} value="17" />
      <ChoiceRow x={940} y={450} greenAt={L1 + 2} />
      <Confetti x={1560} y={330} start={L1 + 2} seed={4} />
      <Chime start={end} />
      {/* L2: a real triangle */}
      <Fig pos={P_BASE}>
        <Po pts={[a0, c0, b0]} fill="rgba(51,51,51,0.05)" stroke={C.ink} w={5} from={wf(scene, 2, 'a')} />
        <Pa d={rmark(c0, [1, 0], [0, -1], 18)} col={C.ink} w={3} from={wf(scene, 2, 'a')} />
        <Tx p={[968, 726]} t="8" col={GRN} anchor="end" from={eight} />
        <Tx p={[1120, 835]} t="15" col={GRN} from={wf(scene, 2, 'fifteen')} />
        <Tx p={[1146, 700]} t="17" col={VIO} anchor="start" from={wf(scene, 2, 'seventeen')} />
      </Fig>
      <EqSplit x={1330} y={640} parts={[[T`8 +`, eight + 8], [T`15 -`, wf(scene, 2, 'minus')], [T`17 =`, wf(scene, 2, 'seventeen', 1)], [T`6`, wf(scene, 2, 'six')]]} size={56} lastColor={GRN} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const SQ0: V = [120, 240];
const SIDE = 552;
const K = SIDE / 23; // px per unit
const PW: V[] = [
  [SQ0[0] + 8 * K, SQ0[1]],
  [SQ0[0] + SIDE, SQ0[1] + 8 * K],
  [SQ0[0] + SIDE - 8 * K, SQ0[1] + SIDE],
  [SQ0[0], SQ0[1] + SIDE - 8 * K],
];
const SQC: V = [SQ0[0] + SIDE / 2, SQ0[1] + SIDE / 2];
// triangle 0 at the top-left corner: right angle at SQ0, legs to PW[0] (8 units) and PW[3] (15 units)
const TRI0: V[] = [SQ0, PW[0], PW[3]];
const TRI_COL = ['rgba(12,194,129,0.22)', 'rgba(123,97,255,0.20)', 'rgba(245,159,10,0.24)', 'rgba(60,131,246,0.20)'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lq = at(scene, 2), Ls = at(scene, 3), Le = at(scene, 6), Lt = at(scene, 7), Lc = at(scene, 8);
  const starts = [wf(scene, 0, 'four'), wf(scene, 0, 'triangle'), wf(scene, 0, 'copies'), wf(scene, 0, 'big')];
  const sqAt = wf(scene, 0, 'tilted square', 0, 1);
  const hi = f >= Ls && f < Le;
  // single triangle on the right: legs 8 and 15 at 30 px per unit
  const c2: V = [1000, 720], a2: V = [1000, 480], b2: V = [1450, 720];
  const i2: V = [1090, 630];
  const f1: V = [1000, 630], f2: V = [1090, 720], f3: V = [1132.4, 550.6];
  const sliceAt = wf(scene, 3, 'three');
  const dim = hi ? 0.35 : 1;
  const end6 = lineEnd(scene, 7);
  return (
    <>
      <Fig pos={P_BASE}>
        {/* the big square and the four triangles, each fading in at its final spot */}
        <Po pts={[SQ0, [SQ0[0] + SIDE, SQ0[1]], [SQ0[0] + SIDE, SQ0[1] + SIDE], [SQ0[0], SQ0[1] + SIDE]]} fill="#fff" stroke={MUT} w={5} from={1} />
        {[0, 1, 2, 3].map((i) => {
          if (f < starts[i]) return null;
          const o = i === 0 ? 1 : dim;
          return (
            <g key={i} transform={`rotate(${90 * i} ${SQC[0]} ${SQC[1]})`} opacity={ease(f, starts[i], 10) * o}>
              <polygon points={TRI0.map((p) => p.join(',')).join(' ')} fill={TRI_COL[i]} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
            </g>
          );
        })}
        <Pa d={`M${PW[0][0]} ${PW[0][1]} L${PW[1][0]} ${PW[1][1]} L${PW[2][0]} ${PW[2][1]} L${PW[3][0]} ${PW[3][1]} Z`} col={VIO} w={6} from={sqAt} />
        <Ln a={[SQ0[0], SQ0[1] - 30]} b={[SQ0[0] + SIDE, SQ0[1] - 30]} c={C.ink} w={6} from={wf(scene, 1, 'both')} draw={14} to={Lq} />
        <Tx p={[SQC[0], SQ0[1] - 52]} t="23" col={C.ink} from={wf(scene, 1, 'twenty-three')} to={Lq} />
        {/* L2: the tilted square's side is the long side */}
        <Ln a={PW[0]} b={PW[1]} c={VIO} w={14} from={wf(scene, 2, 'each')} to={Ls} />
        <Tx p={[690, 400]} t="long side" col={VIO} anchor="start" from={wf(scene, 2, 'long')} to={Ls} />
        <Tx p={[SQC[0], SQC[1] + 18]} t="(long side)²" col={VIO} sz={52} from={wf(scene, 2, 'squared')} to={Le} />
        <Tx p={[690, 610]} t="area 529" col={VIO} anchor="start" from={wf(scene, 1, 'five')} />
        {/* L3: one triangle and its slices (right side) */}
        <g transform="translate(0,70)">
        <Po pts={[a2, c2, b2]} fill="rgba(12,194,129,0.07)" stroke={C.ink} w={5} from={Ls} to={Le} />
        <Ci c={i2} r={90} col={GRN} w={5} from={Ls + 8} to={Le} />
        <Dt p={i2} col={GRN} r={9} from={Ls + 14} to={Le} />
        <Po pts={[a2, c2, i2]} fill="rgba(12,194,129,0.28)" from={sliceAt} to={Le} />
        <Po pts={[c2, b2, i2]} fill="rgba(245,159,10,0.30)" from={sliceAt + 6} to={Le} />
        <Po pts={[b2, a2, i2]} fill="rgba(123,97,255,0.26)" from={sliceAt + 12} to={Le} />
        <Ln a={i2} b={a2} c={C.ink} w={4} from={Ls + 24} to={Le} />
        <Ln a={i2} b={c2} c={C.ink} w={4} from={Ls + 24} to={Le} />
        <Ln a={i2} b={b2} c={C.ink} w={4} from={Ls + 24} to={Le} />
        <Ln a={i2} b={f1} c={AMB} w={8} from={sliceAt} to={Le} />
        <Ln a={i2} b={f2} c={AMB} w={8} from={sliceAt + 6} to={Le} />
        <Ln a={i2} b={f3} c={AMB} w={8} from={sliceAt + 12} to={Le} />
        <Tx p={[1045, 612]} t="3" col={AMB} from={sliceAt} to={Le} />
        <Tx p={[1122, 686]} t="3" col={AMB} from={sliceAt + 6} to={Le} />
        <Tx p={[1150, 618]} t="3" col={AMB} anchor="start" from={sliceAt + 12} to={Le} />
        </g>
      </Fig>
      <EqSplit x={960} y={190} parts={[[T`23^2 =`, wf(scene, 1, 'twenty-three', 1)], [T`529`, wf(scene, 1, 'five')]]} size={64} lastColor={VIO} end={Lq} />
      {/* L4-L5: slices -> perimeter */}
      <EqSplit x={960} y={150} parts={[[T`\text{slice} = \dfrac{1}{2} \times 3 \times \text{base}`, wf(scene, 4, 'one')]]} size={56} end={Le} />
      <EqSplit x={960} y={280} parts={[[T`1 \text{ triangle} = \dfrac{3}{2} \times \text{perimeter}`, wf(scene, 5, 'three')]]} size={56} end={Le} />
      <EqSplit x={960} y={415} parts={[[T`4 \text{ triangles} = 6 \times \text{perimeter}`, wf(scene, 5, 'four')]]} size={56} end={Le} />
      {/* L6: the equation */}
      <EqSplit x={940} y={190} parts={[[T`529 = \text{(long side)}^2 + 4 \text{ triangles}`, wf(scene, 6, 'so')]]} size={50} end={Lt} />
      <EqSplit x={940} y={290} parts={[[T`\text{(long side)}^2 + 6 \times \text{perimeter} = 529`, wf(scene, 6, 'six')]]} size={50} end={Lt} />
      <Chip x={940} y={410} start={wf(scene, 6, 'perimeter')} end={Lt} color={AMB} soft size={48}>perimeter = 23 + long side</Chip>
      {/* L7: test 17 */}
      <EqSplit x={960} y={190} parts={[[T`17^2`, wf(scene, 7, 'seventeen')], [T`{}+ 6`, wf(scene, 7, 'six')], [T`{}\times 40`, wf(scene, 7, 'forty')]]} size={64} end={Lc} />
      <EqSplit x={960} y={300} parts={[[T`= 289`, wf(scene, 7, 'two hundred eighty-nine')], [T`{}+ 240`, wf(scene, 7, 'two hundred forty')], [T`{}= 529 \;\checkmark`, wf(scene, 7, 'exactly')]]} size={64} lastColor={OK} end={Lc} />
      <Chip x={940} y={560} start={Lt} end={Lc} color={AMB} soft size={48}>perimeter = 23 + long side</Chip>
      <EqSplit x={940} y={660} parts={[[T`= 23 + 17 =`, wf(scene, 7, 'forty') - 10], [T`40`, wf(scene, 7, 'forty')]]} size={56} end={Lc} />
      <Chime start={end6} />
      {/* L8 */}
      <ChoiceRow x={920} y={400} start={Lc} greenAt={Lc} tags={{ 2: ['too big|> 529', wf(scene, 8, 'twenty')], 0: ['too small|< 529', wf(scene, 8, 'fourteen')] }} />
      <Eq x={920} y={600} start={wf(scene, 8, 'twenty')} tex={T`20^2 + 6 \times 43 = 658`} size={50} />
      <Eq x={920} y={675} start={wf(scene, 8, 'fourteen')} tex={T`14^2 + 6 \times 37 = 418`} size={50} />
      <Label x={920} y={755} center={false} start={wf(scene, 8, 'when')} size={48} color={VIO} weight={900} w={960}>Pick it when choices are easy to test</Label>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; from: number; to: number; children: React.ReactNode }> = ({ x, y, start, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = ease(f, from, 6) * (1 - ease(f, to - 6, 6));
  return <div style={{ position: 'absolute', left: x, top: y, width: 660, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (0.45 + 0.55 * on) }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const Ls = scene.lines.map((_, i) => at(scene, i));
  const x1 = 520, x2 = 1210, y1 = 130, y2 = 495;
  const sC = wf(scene, 0, 'twenty'), sE = wf(scene, 2, 'twenty-nine'), sD = wf(scene, 3, 'twenty-six'), sA = wf(scene, 6, 'fourteen');
  const six1 = wf(scene, 1, 'six') + 16;
  return (
    <>
      <Fig pos={P_TRAP}>
        <Base />
        <Po pts={SQUARE} fill="rgba(12,194,129,0.30)" from={Ls[1]} />
        {/* L1: the two pieces of three */}
        <Ln a={Ca} b={Tca} c={AMB} w={16} from={wf(scene, 1, 'piece')} />
        <Ln a={Ca} b={Tcb} c={AMB} w={16} from={wf(scene, 1, 'piece') + 4} />
        <Tx p={L_CA} t="3" col={AMB} from={wf(scene, 1, 'three')} to={Ls[2]} />
        <Tx p={L_CB} t="3" col={AMB} from={wf(scene, 1, 'three') + 4} to={Ls[2]} />
        {/* L5: the shortcut */}
        <Ln a={Ap} b={Bp} c={VIO} w={14} from={wf(scene, 5, 'straight')} to={Ls[6]} />
        <Pa d={`M${Ap[0]} ${Ap[1]} L${Ca[0]} ${Ca[1]} L${Bp[0]} ${Bp[1]}`} col={GRN} w={14} from={wf(scene, 5, 'two legs')} to={Ls[6]} />
        <Tx p={[500, 400]} t="shortcut" col={VIO} from={wf(scene, 5, 'shortcut')} to={Ls[6]} />
        <Tx p={[500, 470]} t="< 23" col={VIO} from={wf(scene, 5, 'twenty-three')} to={Ls[6]} />
        <Tx p={[500, 712]} t="legs = 23" col={GRN} from={wf(scene, 5, 'twenty-three')} to={Ls[6]} />
        {/* L6: a 3 on every side */}
        <Tx p={L_CA} t="3" col={RED} from={wf(scene, 6, 'all')} to={Ls[7]} />
        <Tx p={L_CB} t="3" col={RED} from={wf(scene, 6, 'three')} to={Ls[7]} />
        <Tx p={[500, 515]} t="3" col={RED} from={wf(scene, 6, 'sides')} to={Ls[7]} />
        {/* L7: only the legs touch the square */}
        <Po pts={SQUARE} fill="rgba(245,159,10,0.35)" from={Ls[7]} />
        <Tx p={[560, 455]} t="no 3-piece" col={MUT} from={wf(scene, 7, 'long')} />
        <Ln a={Ap} b={Bp} c={MUT} w={12} from={wf(scene, 7, 'long')} />
      </Fig>
      {/* C: 20 */}
      <TCard x={x1} y={y1} start={sC} from={sC - 4} to={Ls[2]}>
        <Chip x={24} y={12} start={sC} color={RED} size={56}>C: 20</Chip>
        <EqSplit x={24} y={92} parts={[[T`23 -`, wf(scene, 0, 'twenty-three')], [T`3 = 20`, wf(scene, 0, 'three')]]} size={56} />
        <Chip x={24} y={172} start={wf(scene, 0, 'just')} color={AMB} soft size={48}>only one radius</Chip>
        <EqSplit x={24} y={250} parts={[[T`\text{two radii: } 3 +`, wf(scene, 1, 'two', 1)], [T`3 =`, wf(scene, 1, 'radii')], [T`6`, wf(scene, 1, 'six')]]} size={52} />
      </TCard>
      <Strike x={x1 + 24} y={y1 + 54} w={200} start={six1} />
      {/* E: 29 */}
      <TCard x={x2} y={y1} start={sE} from={sE - 4} to={Ls[3]}>
        <Chip x={24} y={12} start={sE} color={RED} size={56}>E: 29</Chip>
        <EqSplit x={24} y={92} parts={[[T`23 +`, wf(scene, 2, 'twenty-three')], [T`6 = 29`, wf(scene, 2, 'six')]]} size={56} />
        <Chip x={24} y={190} start={wf(scene, 2, 'adding')} color={AMB} soft size={48}>if you add both radii</Chip>
      </TCard>
      {/* D: 26 */}
      <TCard x={x1} y={y2} start={sD} from={sD - 4} to={Ls[4]}>
        <Chip x={24} y={12} start={sD} color={RED} size={56}>D: 26</Chip>
        <EqSplit x={24} y={92} parts={[[T`23 +`, wf(scene, 3, 'twenty-three')], [T`3 = 26`, wf(scene, 3, 'three')]]} size={56} />
        <Chip x={24} y={190} start={wf(scene, 3, 'added')} color={AMB} soft size={48}>if you add one radius</Chip>
      </TCard>
      <Strike x={x2 + 24} y={y1 + 54} w={200} start={wf(scene, 4, 'impossible')} />
      <Strike x={x1 + 24} y={y2 + 54} w={200} start={wf(scene, 4, 'impossible') + 8} />
      {/* A: 14 */}
      <TCard x={x2} y={y2} start={sA} from={sA - 4} to={Ls[7]}>
        <Chip x={24} y={12} start={sA} color={RED} size={56}>A: 14</Chip>
        <Label x={24} y={96} center={false} w={610} start={wf(scene, 6, 'took')} size={48} color={AMB}>if you take a radius off every side</Label>
        <EqSplit x={24} y={236} parts={[[T`23 -`, wf(scene, 6, 'twenty-three')], [T`9 = 14`, wf(scene, 6, 'nine')]]} size={56} />
      </TCard>
      <Strike x={x2 + 24} y={y2 + 54} w={200} start={wf(scene, 7, 'only')} />
    </>
  );
};

// ---------- variant ----------
const VAR_CARD = (scene: Scene) => ({
  m1: wf(scene, 0, 'legs'),
  m2: wf(scene, 0, 'circle'),
  m3: wf(scene, 1, 'what'),
});
const Variant: SceneComponent = ({ scene }) => {
  const m = VAR_CARD(scene);
  return (
    <>
      <Fig pos={P_BASE}>
        <Base />
        <Tx p={[480, 706]} t="a + b = 47" col={GRN} from={wf(scene, 0, 'forty-seven')} />
        <Ln a={Ip} b={RT} c={AMB} w={8} from={wf(scene, 0, 'radius')} draw={10} />
        <Tx p={[362, 600]} t="r = 5" col={AMB} anchor="start" from={wf(scene, 0, 'five')} />
        <Tx p={[640, 210]} t="diameter = ?" col={VIO} from={wf(scene, 1, 'diameter')} />
      </Fig>
      <Label x={250} y={170} start={0} size={48} color={MUT}>not to scale</Label>
      <Chip x={920} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCard x={920} y={230} w={960} variant m1={m.m1} m2={wf(scene, 0, 'the', 1)} m3={m.m3} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig pos={P_TRY}>
      <Base />
      <Tx p={[480, 706]} t="a + b = 47" col={GRN} />
      <Ln a={Ip} b={RT} c={AMB} w={8} />
      <Tx p={[330, 805]} t="r = 5" col={AMB} />
      <Tx p={[640, 210]} t="diameter = ?" col={VIO} />
    </Fig>
    <Label x={260} y={790} start={0} size={48} color={MUT}>not to scale</Label>
    <QCard x={480} y={160} w={900} variant />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const L2 = at(scene, 2);
  return (
    <>
      <Fig pos={P_BIG}>
        <Base />
        <Po pts={SQUARE} fill="rgba(12,194,129,0.30)" from={wf(scene, 0, 'two', 0)} />
        <Ln a={Ca} b={Tca} c={GRN} w={14} from={wf(scene, 0, 'pieces')} />
        <Ln a={Ca} b={Tcb} c={GRN} w={14} from={wf(scene, 0, 'pieces')} />
        <Tx p={L_CA} t="5" col={GRN} from={wf(scene, 0, 'five')} />
        <Tx p={L_CB} t="5" col={GRN} from={wf(scene, 0, 'five') + 6} />
        <Ln a={Ap} b={Bp} c={VIO} w={18} from={wf(scene, 1, 'long')} />
      </Fig>
      <Chip x={960} y={170} start={wf(scene, 0, 'five')} color={GRN} soft size={56}>5 × 5 square</Chip>
      <EqSplit x={960} y={290} parts={[[T`5 + 5 =`, wf(scene, 0, 'five') + 10], [T`10`, wf(scene, 0, 'ten')]]} size={64} lastColor={GRN} />
      <Eq x={960} y={450} start={wf(scene, 1, 'long')} tex={T`\text{long side} = \text{diameter}`} size={60} />
      <EqSplit x={960} y={565} parts={[[T`=\; 47 -`, wf(scene, 1, 'forty-seven')], [T`10 =`, wf(scene, 1, 'ten')]]} size={64} />
      <AnsBox x={1330} y={566} show={wf(scene, 1, 'that\'s')} fill={L2 + 2} value="37" />
      <Confetti x={1640} y={330} start={L2 + 2} seed={7} />
      <Badge x={1700} y={330} value="37" start={L2 + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Fig pos={P_MID}>
        <Base />
        <Po pts={SQUARE} fill="rgba(12,194,129,0.30)" from={wf(scene, 0, 'legs')} to={L1} />
        <Ci c={Ip} r={RI} col={GRN} w={12} from={wf(scene, 0, 'small')} to={L1} />
        <Ci c={Op} r={RO} col={VIO} w={12} from={wf(scene, 1, 'circle')} />
        <Ln a={Ap} b={Bp} c={VIO} w={16} from={wf(scene, 1, 'long')} />
        <Pa d="M200 595 A25 25 0 0 1 225 620" col={AMB} w={9} from={wf(scene, 1, 'corners')} />
      </Fig>
      <Card x={700} y={200} w={1180} h={360} start={wf(scene, 0, 'big')} end={L1} color={GRN} />
      <Label x={760} y={225} center={false} start={wf(scene, 0, 'legs')} end={L1} size={64} weight={900} color={GRN}>leg + leg</Label>
      <Label x={760} y={325} center={false} start={wf(scene, 0, 'its')} end={L1} size={64} weight={900} color={VIO}>= long side</Label>
      <Label x={760} y={425} center={false} start={wf(scene, 0, 'plus')} end={L1} size={64} weight={900} color={GRN}>+ small circle's diameter</Label>
      <Card x={700} y={200} w={1180} h={250} start={L1} end={L2 + 500} color={VIO} />
      <Label x={760} y={230} center={false} start={wf(scene, 1, 'circle')} end={L2 + 500} size={64} weight={900}>circle through the corners</Label>
      <Label x={760} y={340} center={false} start={wf(scene, 1, 'long')} end={L2 + 500} size={64} weight={900} color={VIO}>diameter = long side</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep those compasses spinning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-diameter': S1Diameter,
  'sol1-corner': S1Corner,
  'sol1-pieces': S1Pieces,
  'sol1-reveal': S1Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale triangle, the green inner circle (3) and the big purple circle with a "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Wide', <span key="u" style={{ color: VIO }}>Around?</span>]}>
    <svg width={660} height={660} viewBox="165 170 670 700">
      <polygon points={[Ap, Ca, Bp].map((p) => p.join(',')).join(' ')} fill="rgba(51,51,51,0.05)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={Ip[0]} cy={Ip[1]} r={RI} fill="rgba(12,194,129,0.22)" stroke={GRN} strokeWidth={10} />
      <circle cx={Op[0]} cy={Op[1]} r={RO} fill="none" stroke={VIO} strokeWidth={14} />
      <path d="M232 620 V588 H200" fill="none" stroke={C.ink} strokeWidth={6} />
      <text x={266} y={584} fontSize={84} fontWeight={900} fill={GRN} textAnchor="middle" stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">3</text>
      <circle cx={Op[0]} cy={Op[1] - RO} r={52} fill={VIO} stroke="#fff" strokeWidth={6} />
      <text x={Op[0]} y={Op[1] - RO + 32} fontSize={96} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
