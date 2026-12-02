import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-goat-path-around-shed';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const ROPE = '#9a6b3f';
const INK2 = '#555555';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). skip = word inside the phrase, nth = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order. */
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

const sw = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.ease) });
const pulse = (f: number, a: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / dur)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- geometry (meters, math axes; tied at O = (0,0), shed = [0,s]^2) ----------
type G = { ox: number; oy: number; k: number; s: number; L: number };
type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const X = (g: G, x: number) => g.ox + g.k * x;
const Y = (g: G, y: number) => g.oy - g.k * y;
const polar = (g: G, cx: number, cy: number, r: number, a: number): Pt => [X(g, cx + r * Math.cos(rad(a))), Y(g, cy + r * Math.sin(rad(a)))];
const arcPts = (cx: number, cy: number, r: number, a0: number, a1: number): Pt[] => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt;
  });
};
const pathD = (g: G, pts: Pt[], swap = false) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(g, swap ? y : x).toFixed(1)},${Y(g, swap ? x : y).toFixed(1)}`).join(' ');
const bigPts = (g: G, a0 = 90, a1 = 360) => arcPts(0, 0, g.L, a0, a1);
const a1Pts = (g: G) => arcPts(0, g.s, g.L - g.s, 90, 0); // P_top -> T1 around the top-left corner
const a2Pts = (g: G) => arcPts(g.s, 0, g.L - g.s, 0, 90); // P_right -> T2 around the bottom-right corner

const MASTER: G = { ox: 960, oy: 470, k: 60, s: 4, L: 6 };
const VAR: G = { ox: 960, oy: 470, k: 60, s: 3, L: 4 };
const G_INTRO: G = { ox: 960, oy: 440, k: 78, s: 4, L: 6 };
const G_Q: G = { ox: 526, oy: 452, k: 48, s: 4, L: 6 };
const G_PAUSE: G = { ox: 235, oy: 420, k: 33, s: 4, L: 6 };
const G_TRAP: G = { ox: 420, oy: 440, k: 36, s: 4, L: 6 };
const G_REC: G = { ox: 700, oy: 470, k: 60, s: 4, L: 6 };

// ---------- svg pieces ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Shed: React.FC<{ g: G }> = ({ g }) => (
  <rect x={X(g, 0)} y={Y(g, g.s)} width={g.k * g.s} height={g.k * g.s} fill="#dddddd" stroke={INK2} strokeWidth={6} rx={4} />
);
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; op?: number; dash?: string }> = ({ a, b, color = ROPE, w = 8, op = 1, dash }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} strokeDasharray={dash} />
);
const Arc: React.FC<{ g: G; pts: Pt[]; p?: number; color?: string; w?: number; op?: number; swap?: boolean; dash?: string }> = ({ g, pts, p = 1, color = OK, w = 12, op = 1, swap = false, dash }) => {
  if (p <= 0) return null;
  const d = pathD(g, pts, swap);
  if (dash) return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * Math.min(1, p * 3)} />;
  return <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={op} />;
};
const GoatSvg: React.FC<{ x: number; y: number; s?: number; op?: number }> = ({ x, y, s = 1, op = 1 }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} opacity={op}>
    <circle r={38} fill="#fff" stroke="#6b4f3a" strokeWidth={5} />
    <path d="M-11,-14 C-26,-30 -16,-36 -8,-25" fill="none" stroke="#6b4f3a" strokeWidth={4.5} strokeLinecap="round" />
    <path d="M11,-14 C26,-30 16,-36 8,-25" fill="none" stroke="#6b4f3a" strokeWidth={4.5} strokeLinecap="round" />
    <ellipse cx={-17} cy={-7} rx={9} ry={4.5} fill="#efe3d0" stroke="#6b4f3a" strokeWidth={2.5} transform="rotate(-20 -17 -7)" />
    <ellipse cx={17} cy={-7} rx={9} ry={4.5} fill="#efe3d0" stroke="#6b4f3a" strokeWidth={2.5} transform="rotate(20 17 -7)" />
    <ellipse cx={0} cy={2} rx={14} ry={19} fill="#efe3d0" stroke="#6b4f3a" strokeWidth={3} />
    <circle cx={-6} cy={-3} r={2.8} fill="#333" />
    <circle cx={6} cy={-3} r={2.8} fill="#333" />
    <ellipse cx={0} cy={13} rx={6} ry={4} fill="#e0a8a0" />
    <path d="M-3,18 L0,30 L3,18 Z" fill="#efe3d0" stroke="#6b4f3a" strokeWidth={2} strokeLinejoin="round" />
  </g>
);
const Dot: React.FC<{ p: Pt; r?: number; color?: string }> = ({ p, r = 10, color = INK2 }) => <circle cx={p[0]} cy={p[1]} r={r} fill={color} />;

// ---------- html pieces ----------
const At: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; scale?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, scale = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${scale * (0.9 + 0.1 * ease(f, start, 8))})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Slot: React.FC<{ tex: string; fillAt: number; color?: string; size?: number }> = ({ tex, fillAt, color = OK, size = 60 }) => {
  const f = useCurrentFrame();
  const on = f >= fillAt;
  const p = on ? pop(f, fillAt) : 1;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 140, height: 84, boxSizing: 'border-box', borderRadius: 18, border: on ? 'none' : `5px dashed ${C.muted}`, background: on ? 'transparent' : '#fff', transform: `scale(${Math.min(1.1, p)})` }}>
      {on ? <Tex tex={tex} size={size} color={color} /> : null}
    </span>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- the shed labels ----------
type Dim = { s?: number; L?: number; pulseS?: number; pulseL?: number; endS?: number; endL?: number; ang?: number; size?: number };
const Dims: React.FC<{ g: G } & Dim> = ({ g, s = 0, L = 0, pulseS = INF, pulseL = INF, endS = INF, endL = INF, ang = 225, size = 50 }) => {
  const f = useCurrentFrame();
  const ps = 1 + 0.25 * pulse(f, pulseS);
  const pl = 1 + 0.25 * pulse(f, pulseL);
  const mid: Pt = [X(g, (g.L / 2) * Math.cos(rad(ang))), Y(g, (g.L / 2) * Math.sin(rad(ang)))];
  const off = 36 + size * 0.7;
  return (
    <>
      <At x={X(g, g.s / 2)} y={Y(g, 0) + 12 + size * 0.6} start={s} end={endS} size={size} scale={ps}>{g.s} m</At>
      <At x={X(g, g.s) + 20 + size * 0.9} y={Y(g, g.s / 2)} start={s} end={endS} size={size} scale={ps}>{g.s} m</At>
      <At x={mid[0] - off * 0.707} y={mid[1] - off * 0.707} start={L} end={endL} size={size} color={ROPE} scale={pl}>{g.L} m</At>
    </>
  );
};
const ShedText: React.FC<{ g: G; start?: number }> = ({ g, start = 0 }) => (
  <At x={X(g, g.s / 2)} y={Y(g, g.s / 2)} start={start} size={48} color="#777" weight={800}>shed</At>
);

/** The pre-pause figure: shed, taut rope to the goat at `ang`, labels. */
const Fig: React.FC<{ g: G; ang?: number; wiggle?: boolean; dim?: Dim; goatScale?: number }> = ({ g, ang = 225, wiggle = false, dim, goatScale }) => {
  const f = useCurrentFrame();
  const a = ang + (wiggle ? 2.4 * Math.sin(f / 4.5) : 0);
  const gp = polar(g, 0, 0, g.L, a);
  const o: Pt = [X(g, 0), Y(g, 0)];
  return (
    <>
      <Svg>
        <Shed g={g} />
        <Seg a={o} b={gp} w={Math.max(6, g.k / 8)} />
        <Dot p={o} r={Math.max(8, g.k / 7)} />
        <GoatSvg x={gp[0]} y={gp[1]} s={goatScale ?? Math.min(1.1, Math.max(0.8, g.k / 60))} />
      </Svg>
      <ShedText g={g} />
      <Dims g={g} s={0} L={0} size={g.k < 40 ? 48 : 50} ang={ang} {...dim} />
    </>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  const nb = ' ';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A goat is {mk(m1, 'tied to a corner of a square shed')} with {mk(m2, `sides of 4${nb}m`)}, using a {mk(m2, `6${nb}m rope`)}, as shown. The goat walks around the outside of the shed with {mk(m3, 'the rope always tight')}, {mk(m4, 'from one spot where it touches a wall of the shed to the other spot where it touches a wall')}. How long is the goat&rsquo;s path?
    </div>
  );
};
const CH = ['9', '10', '11', '12', '13'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const Choices: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; vertical?: boolean; start?: number; size?: number }> = ({
  x, y, pulses = [], greenAt = INF, vertical = false, start = 0, size = 48,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: vertical ? 8 : 12, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, transformOrigin: '0 50%' }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span>
            <Tex tex={`${c}\\pi`} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ================= intro =================
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G_INTRO} wiggle />
    <Chip x={1500} y={400} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
  </>
);

// ================= question =================
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 26);
  const g: G = { ...G_Q, ox: lerp(G_INTRO.ox, G_Q.ox, t), oy: lerp(G_INTRO.oy, G_Q.oy, t), k: lerp(G_INTRO.k, G_Q.k, t) };
  const pulses = [wf(scene, 4, 'nine'), wf(scene, 4, 'ten'), wf(scene, 4, 'eleven'), wf(scene, 4, 'twelve'), wf(scene, 4, 'thirteen')];
  return (
    <>
      <Fig g={g} wiggle={false} dim={{ pulseS: wf(scene, 2, 'four'), pulseL: wf(scene, 2, 'six') }} />
      <QCard x={920} y={130} w={960} m1={wf(scene, 1, 'tied')} m2={wf(scene, 2, 'four')} m3={wf(scene, 3, 'rope')} m4={wf(scene, 3, 'from')} />
      <Choices x={920} y={700} pulses={pulses} />
    </>
  );
};

// ================= asked =================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o: Pt = [X(G_Q, 0), Y(G_Q, 0)];
  const tie = wf(scene, 1, 'tied');
  const p = pulse(f, tie, 40);
  return (
    <>
      <Fig g={G_Q} />
      <Svg>
        {f >= tie ? <circle cx={o[0]} cy={o[1]} r={14 + 26 * p} fill="none" stroke={VIO} strokeWidth={6} opacity={0.3 + 0.7 * p} /> : null}
      </Svg>
      <At x={1380} y={190} start={4} size={60} weight={900} color={VIO}>What we know</At>
      <Card x={920} y={260} w={960} h={190} start={wf(scene, 0, 'length')} color={VIO} />
      <At x={1400} y={345} start={wf(scene, 0, 'length')} size={50} weight={800}>
        Goal: the <span style={{ color: OK }}>goat&rsquo;s path</span> length,
      </At>
      <At x={1400} y={400} start={wf(scene, 0, 'not')} size={50} weight={800} color={C.muted}>(not the rope)</At>
      <Card x={920} y={470} w={960} h={260} start={wf(scene, 1, 'square')} color={GRN} />
      <At x={1400} y={540} start={wf(scene, 1, 'square')} size={52} weight={800}>square shed, sides 4 m</At>
      <At x={1400} y={610} start={wf(scene, 1, 'six-meter')} size={52} weight={800}>rope 6 m,</At>
      <At x={1400} y={670} start={wf(scene, 1, 'tied')} size={52} weight={800}>tied at a corner</At>
    </>
  );
};

// ================= pause 1 =================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G_PAUSE} />
    <QCard x={500} y={120} w={850} />
    <Choices x={500} y={735} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ================= solution 1: the big swing =================
const BaseMaster: React.FC<{ g?: G; shedText?: boolean }> = ({ g = MASTER, shedText = true }) => (
  <>
    <Svg><Shed g={g} /></Svg>
    {shedText ? <ShedText g={g} /> : null}
  </>
);

const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MASTER;
  const O: Pt = [X(g, 0), Y(g, 0)];
  const L2 = at(scene, 1), L5 = at(scene, 4);
  // goat angle / rope length
  const grow = ease(f, 6, 40);
  let ang = 225;
  let p2 = 0;
  if (f >= L2 + 8) ang = lerp(225, 90, sw(f, L2 + 8, L2 + 40));
  if (f >= L2 + 86) {
    p2 = sw(f, L2 + 86, L2 + 172);
    ang = 90 + 270 * p2;
  }
  const len = g.L * (f < L2 ? grow : 1);
  const gp = polar(g, 0, 0, len, ang);
  const wedgeOn = wf(scene, 2, 'blocks');
  const three = wf(scene, 2, 'three');
  const wr = 1.3;
  const wedge = (a0: number, a1: number, r: number) => {
    const pts = arcPts(0, 0, r, a0, a1);
    return `M${O[0]},${O[1]} ` + pts.map(([x, y]) => `L${X(g, x).toFixed(1)},${Y(g, y).toFixed(1)}`).join(' ') + ' Z';
  };
  const sq4 = 0.4;
  const circleOn = wf(scene, 3, 'full');
  return (
    <>
      <BaseMaster />
      <Svg>
        {f >= L2 + 41 ? <Seg a={O} b={[X(g, 0), Y(g, g.L)]} color={ROPE} w={8} op={0.35} dash="14 12" /> : null}
        {f >= L2 + 160 ? <Seg a={O} b={[X(g, g.L), Y(g, 0)]} color={ROPE} w={8} op={0.35} dash="14 12" /> : null}
        <Arc g={g} pts={bigPts(g)} p={p2} />
        {f >= wedgeOn ? <path d={wedge(0, 90, wr)} fill="#8d95a3" opacity={0.65 * ease(f, wedgeOn, 10)} /> : null}
        {f >= wedgeOn ? <path d={`M${X(g, 0.5)},${Y(g, 0)} L${X(g, 0.5)},${Y(g, 0.5)} L${X(g, 0)},${Y(g, 0.5)}`} fill="none" stroke="#fff" strokeWidth={5} opacity={ease(f, wedgeOn + 10, 8)} /> : null}
        {f >= three ? <path d={wedge(90, 360, 1.15)} fill={GRN} opacity={0.2 * ease(f, three, 12)} /> : null}
        {f >= circleOn && f < L5 ? <circle cx={O[0]} cy={O[1]} r={g.k * g.L} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="16 14" opacity={ease(f, circleOn, 14) * (1 - ease(f, L5 - 8, 8))} /> : null}
        <Seg a={O} b={gp} w={8} />
        <Dot p={O} r={11} />
        <GoatSvg x={gp[0]} y={gp[1]} s={1} />
      </Svg>
      <Dims g={g} s={0} L={0} endL={L2} endS={circleOn} />
      <At x={X(g, -3.2)} y={Y(g, -0.85)} start={three} size={50} color={GRN}>3/4 turn</At>
      <EqSplit x={1400} y={300} parts={[[T`2\pi \times 6 =`, wf(scene, 3, 'two')], [T`12\pi`, wf(scene, 3, 'twelve')]]} />
      <EqSplit x={1400} y={430} parts={[[T`\dfrac{3}{4} \times`, wf(scene, 4, 'three')], [T`12\pi`, wf(scene, 4, 'twelve')], [T`= 9\pi`, wf(scene, 4, 'nine')]]} lastColor={OK} />
      <At x={X(g, -6.0) - 105} y={Y(g, 0) - 40} start={wf(scene, 4, 'nine')} size={64} color={OK} weight={900}><Tex tex={T`9\pi`} size={64} color={OK} /></At>
    </>
  );
};

// ================= solution 1: corner arcs =================
const SolCorner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MASTER;
  const s = g.s, r = g.L - g.s;
  const O: Pt = [X(g, 0), Y(g, 0)];
  const C1: Pt = [X(g, 0), Y(g, s)];
  const C2: Pt = [X(g, s), Y(g, 0)];
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const T1: Pt = polar(g, 0, s, r, 0);
  const T2: Pt = polar(g, s, 0, r, 90);
  // arc 1 sweep (line 3), arc 2 sweep (line 6)
  const sweep1 = sw(f, L[2] + 60, L[2] + 150);
  const sweep2 = sw(f, L[5] + 70, L[5] + 140);
  let gp: Pt;
  let ropeA: Pt[] = [];
  if (f < L[5]) {
    const a = 90 - 90 * sweep1;
    gp = polar(g, 0, s, r, a);
    ropeA = f < L[1] + 8 ? [O, polar(g, 0, 0, g.L, 90)] : [O, C1, gp];
  } else {
    const a = 90 * sweep2;
    gp = polar(g, s, 0, r, a);
    ropeA = [O, C2, gp];
  }
  const notYet = wf(scene, 0, 'nope');
  const touchesOn = wf(scene, 3, 'touches');
  const circ2 = wf(scene, 4, 'full');
  const right1 = wf(scene, 2, 'quarter');
  const right2 = wf(scene, 5, 'quarter');
  const ang = (cx: number, cy: number, a: Pt[]) => `M${a.map((p) => `${X(g, cx + p[0]).toFixed(1)},${Y(g, cy + p[1]).toFixed(1)}`).join(' L')}`;
  return (
    <>
      <BaseMaster shedText={false} />
      <At x={X(g, 2)} y={410} start={0} size={48} color="#777" weight={800}>shed</At>
      <Svg>
        <Arc g={g} pts={bigPts(g)} p={1} />
        {f >= L[1] + 8 && f < L[5] ? <Dot p={C1} r={11} color={C.ink} /> : null}
        {f >= L[5] + 55 ? <Dot p={C2} r={11} color={C.ink} /> : null}
        <Arc g={g} pts={a1Pts(g)} p={sweep1} />
        <Arc g={g} pts={a2Pts(g)} p={sweep2} />
        {ropeA.length ? <polyline points={ropeA.map((p) => p.join(',')).join(' ')} fill="none" stroke={ROPE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
        <Dot p={O} r={11} />
        {f >= right1 && f < L[3] ? <path d={ang(0, s, [[0, 0.5], [0.5, 0.5], [0.5, 0]])} fill="none" stroke={AMB} strokeWidth={6} opacity={ease(f, right1, 8)} /> : null}
        {f >= right2 ? <path d={ang(s, 0, [[0.5, 0], [0.5, 0.5], [0, 0.5]])} fill="none" stroke={AMB} strokeWidth={6} opacity={ease(f, right2, 8)} /> : null}
        {f >= touchesOn ? <circle cx={T1[0]} cy={T1[1]} r={20 + 8 * pulse(f, touchesOn, 30)} fill="none" stroke={AMB} strokeWidth={6} /> : null}
        {f >= touchesOn ? <line x1={C1[0]} y1={C1[1] + 12} x2={T1[0]} y2={T1[1] + 12} stroke={AMB} strokeWidth={6} /> : null}
        {f >= L[5] + 100 ? <circle cx={T2[0]} cy={T2[1]} r={18} fill="none" stroke={AMB} strokeWidth={6} /> : null}
        {f >= circ2 && f < L[5] ? <circle cx={C1[0]} cy={C1[1]} r={g.k * r} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, circ2, 12) * (1 - ease(f, L[5] - 8, 8))} /> : null}
        <GoatSvg x={gp[0]} y={gp[1]} />
      </Svg>
      <Chip x={1040} y={50} start={notYet} end={L[1]} color={RED} size={56}>Nope!</Chip>
      <At x={X(g, 0) - 60} y={Y(g, s / 2)} start={wf(scene, 1, 'four')} end={L[2]} size={50} color={ROPE}>4 m</At>
      <At x={X(g, 0) - 60} y={Y(g, s + r / 2)} start={wf(scene, 1, 'two')} end={L[2]} size={50} color={ROPE}>2 m</At>
      <At x={1340} y={205} start={touchesOn} end={L[4]} size={50} color={AMB} weight={900}>touches the wall</At>
      <At x={X(g, 2)} y={Y(g, s) + 68} start={wf(scene, 3, 'two')} end={L[4]} size={48} color={AMB}>2 m along</At>
      <At x={X(g, 4.7)} y={Y(g, 0) + 42} start={wf(scene, 5, 'two')} size={50} color={ROPE}>2 m</At>
      <At x={X(g, 0) + 108} y={C1[1] - 125} start={wf(scene, 4, 'just pi', 1)} size={64} weight={900}><Tex tex={T`\pi`} size={64} color={OK} /></At>
      <At x={X(g, s + r) + 20} y={Y(g, r) - 20} start={wf(scene, 5, 'pi again')} size={64} weight={900}><Tex tex={T`\pi`} size={64} color={OK} /></At>
      <EqSplit x={1400} y={250} parts={[[T`6 - 4 =`, wf(scene, 1, 'minus', 0, -4)], [T`2`, wf(scene, 1, 'two')]]} />
      <EqSplit x={1400} y={380} parts={[[T`2\pi \times 2 =`, wf(scene, 4, 'radius')], [T`4\pi`, wf(scene, 4, 'four')]]} />
      <EqSplit x={1400} y={510} parts={[[T`\dfrac{1}{4} \times 4\pi =`, wf(scene, 4, 'quarter')], [T`\pi`, wf(scene, 4, 'just pi', 1)]]} lastColor={OK} />
    </>
  );
};

// ================= solution 1: total =================
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MASTER;
  const [n1, n2, n3] = sq(scene, 0, 'pi pi pi');
  const L2 = at(scene, 1);
  const eleven = wf(scene, 2, 'eleven');
  const choiceC = wf(scene, 2, 'choice');
  const flash = (a: number) => 0.85 * pulse(f, a, 34);
  return (
    <>
      <BaseMaster />
      <Svg>
        <Arc g={g} pts={bigPts(g)} />
        <Arc g={g} pts={a1Pts(g)} />
        <Arc g={g} pts={a2Pts(g)} />
        <Arc g={g} pts={bigPts(g)} color={AMB} w={26} op={flash(wf(scene, 0, 'nine') - 4)} />
        <Arc g={g} pts={a1Pts(g)} color={AMB} w={26} op={flash(n2 - 8)} />
        <Arc g={g} pts={a2Pts(g)} color={AMB} w={26} op={flash(n3 - 8)} />
      </Svg>
      <EqSplit x={1330} y={280} parts={[[T`9\pi`, n1], [T`{}+ \pi`, n2], [T`{}+ \pi`, n3], [T`=`, L2 + 8], [<Slot key="s" tex={T`11\pi`} fillAt={eleven} />, L2 + 8]]} />
      <Choices x={1540} y={385} vertical greenAt={choiceC} size={48} />
      {f >= eleven ? <Confetti x={1620} y={330} start={eleven} seed={11} /> : null}
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ================= solution 2: fold it in half =================
const topPts = (g: G): Pt[] => [...arcPts(0, g.s, g.L - g.s, 0, 90), ...arcPts(0, 0, g.L, 90, 225)];
const lowPts = (g: G): Pt[] => [...arcPts(0, 0, g.L, 225, 360), ...arcPts(g.s, 0, g.L - g.s, 0, 90)];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MASTER;
  const O: Pt = [X(g, 0), Y(g, 0)];
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const mirrorOn = wf(scene, 0, 'mirror');
  const ghostOn = wf(scene, 0, 'across');
  const lowDim = f < L[1] ? 1 : f < wf(scene, 5, 'both') ? 1 - 0.78 * ease(f, L[1], 12) : 0.22 + 0.78 * ease(f, wf(scene, 5, 'both'), 14);
  const D: Pt = polar(g, 0, 0, g.L, 225);
  const up: Pt = polar(g, 0, 0, g.L, 90);
  const angOn = wf(scene, 2, 'diagonal');
  const f45 = wf(scene, 2, 'forty-five'), f90 = wf(scene, 2, 'ninety'), fUp = wf(scene, 2, 'up');
  const p45 = sw(f, f45 - 6, f45 + 18), p90 = sw(f, f90, fUp + 6);
  const rA = 1.45;
  const aw = arcPts(0, 0, rA, 225 - 45 * p45 - 90 * p90, 225);
  const wedge = `M${O[0]},${O[1]} ` + aw.map(([x, y]) => `L${X(g, x).toFixed(1)},${Y(g, y).toFixed(1)}`).join(' ') + ' Z';
  const flashA = 0.9 * pulse(f, L[4] + 4, 42);
  const eight = wf(scene, 3, 'three eighths', 0, 0, 1);
  return (
    <>
      <BaseMaster shedText={false} />
      <At x={1118} y={425} start={0} size={48} color="#777" weight={800}>shed</At>
      <Svg>
        <Arc g={g} pts={topPts(g)} />
        <Arc g={g} pts={lowPts(g)} op={lowDim} />
        <Arc g={g} pts={a1Pts(g)} color={AMB} w={26} op={flashA} />
        {f >= mirrorOn ? (
          <line x1={X(g, 5)} y1={Y(g, 5)} x2={lerp(X(g, 5), X(g, -5), ease(f, mirrorOn, 30))} y2={lerp(Y(g, 5), Y(g, -5), ease(f, mirrorOn, 30))} stroke={VIO} strokeWidth={6} strokeDasharray="18 12" />
        ) : null}
        {f >= ghostOn && f < L[1] ? (
          <g opacity={1 - ease(f, L[1] - 14, 12)}>
            <Arc g={g} pts={[...topPts(g), ...lowPts(g)]} p={ease(f, ghostOn, 36)} color={VIO} w={7} swap dash="4 14" />
          </g>
        ) : null}
        {f >= L[1] ? <circle cx={D[0]} cy={D[1]} r={16} fill="#fff" stroke={VIO} strokeWidth={6} /> : null}
        {f >= angOn ? <Seg a={O} b={D} w={7} /> : null}
        {f >= f90 ? <Seg a={O} b={up} w={7} /> : null}
        {f >= wf(scene, 2, 'left') && f < L[3] ? <Seg a={O} b={polar(g, 0, 0, 2.6, 180)} w={5} color={VIO} dash="10 10" /> : null}
        {f >= f45 - 6 && f < L[6] ? <path d={wedge} fill={AMB} opacity={0.22} /> : null}
        {f >= f45 - 6 && f < L[6] ? <Arc g={g} pts={aw} p={1} color={AMB} w={8} /> : null}
        <Dot p={O} r={11} />
      </Svg>
      <At x={800} y={540} start={f45} end={wf(scene, 2, 'one')} size={52} color={AMB} weight={900}>45°</At>
      <At x={850} y={352} start={f90} end={wf(scene, 2, 'one')} size={52} color={AMB} weight={900}>90°</At>
      <At x={745} y={395} start={wf(scene, 2, 'one')} end={L[6]} size={56} color={AMB} weight={900}>135°</At>
      <At x={745} y={462} start={eight} end={L[6]} size={52} color={AMB}>3/8 turn</At>
      <At x={1250} y={115} start={wf(scene, 4, 'add the pi', 2)} end={L[6]} size={56}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
          <Tex tex={T`\pi`} size={60} color={OK} />
          <span style={{ opacity: ease(f, wf(scene, 4, 'which is two', 2), 8) }}><Tex tex={T`= \dfrac{2\pi}{2}`} size={60} color={OK} /></span>
        </span>
      </At>
      <EqSplit x={1380} y={240} end={L[6]} parts={[[T`\dfrac{3}{8} \times 12\pi =`, wf(scene, 3, 'three eighths', 0, 0, 1)], [T`\dfrac{9\pi}{2}`, wf(scene, 3, 'nine')]]} />
      <EqSplit x={1380} y={420} end={L[6]} parts={[[T`\dfrac{9\pi}{2}`, wf(scene, 4, 'nine')], [T`{}+ \dfrac{2\pi}{2}`, wf(scene, 4, 'plus')], [T`= \dfrac{11\pi}{2}`, wf(scene, 4, 'eleven')]]} />
      <EqSplit x={1380} y={600} end={L[6]} parts={[[T`2 \times \dfrac{11\pi}{2} =`, wf(scene, 5, 'double')], [T`11\pi`, wf(scene, 5, 'eleven')]]} lastColor={OK} />
      <Chip x={1380} y={310} start={wf(scene, 6, 'solve')} color={VIO} size={56}>A mirror line?</Chip>
      <Chip x={1380} y={410} start={wf(scene, 6, 'solve')} color={VIO} size={56} soft>Solve half,</Chip>
      <Chip x={1380} y={510} start={wf(scene, 6, 'half')} color={VIO} size={56} soft>then double.</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ================= traps =================
const TrapHead: React.FC<{ letter: string; tex: string; start: number; end?: number }> = ({ letter, tex, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 870, top: 215, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
      <span style={{ fontSize: 60, fontWeight: 900, color: RED }}>Choice {letter}</span>
      <Tex tex={tex} size={68} color={RED} />
      <span style={{ width: 76, height: 76, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_TRAP;
  const O: Pt = [X(g, 0), Y(g, 0)];
  const s = g.s, r = g.L - g.s;
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const A0 = 0, A1 = L[2], B1 = L[3], E1 = L[5];
  const grp = f < A1 ? 'A' : f < B1 ? 'B' : f < E1 ? 'E' : 'D';
  const ring = (cx: number, cy: number, a0: number, a1: number) => arcPts(cx, cy, r, a0, a1);
  // E: half circles shrink to quarters on line 5
  const shrink = sw(f, wf(scene, 4, 'quarter'), wf(scene, 4, 'quarter', 0, 40));
  const e1 = lerp(-90, 0, shrink), e2 = lerp(180, 90, shrink);
  const qc = f >= wf(scene, 4, 'quarter', 0, 40) ? OK : RED;
  const drawE = ease(f, wf(scene, 3, 'half'), 26);
  // D
  const dDraw = sw(f, wf(scene, 5, 'full'), wf(scene, 5, 'full', 0, 36));
  const blockOn = wf(scene, 6, 'quarter');
  const backOn = wf(scene, 6, 'two');
  const wedge = `M${O[0]},${O[1]} ` + arcPts(0, 0, g.L, 0, 90).map(([x, y]) => `L${X(g, x).toFixed(1)},${Y(g, y).toFixed(1)}`).join(' ') + ' Z';
  const missingOn1 = wf(scene, 1, 'wrap');
  return (
    <>
      <Card x={820} y={180} w={1060} h={520} start={0} />
      <Svg>
        <Shed g={g} />
        {grp === 'A' ? (
          <>
            <Arc g={g} pts={bigPts(g)} p={sw(f, 4, 40)} />
            {f >= missingOn1 ? <Arc g={g} pts={a1Pts(g)} p={1} dash="12 12" op={0.85} /> : null}
            {f >= missingOn1 ? <Arc g={g} pts={a2Pts(g)} p={1} dash="12 12" op={0.85} /> : null}
          </>
        ) : null}
        {grp === 'B' ? (
          <>
            <Arc g={g} pts={bigPts(g)} />
            <Arc g={g} pts={a1Pts(g)} p={sw(f, wf(scene, 2, 'only'), wf(scene, 2, 'only', 0, 30))} />
            {f >= wf(scene, 2, 'two') ? <Arc g={g} pts={a2Pts(g)} p={1} dash="12 12" op={0.5 + 0.5 * pulse(f, wf(scene, 2, 'two'), 40)} /> : null}
          </>
        ) : null}
        {grp === 'E' ? (
          <>
            <Arc g={g} pts={bigPts(g)} />
            <Arc g={g} pts={ring(0, s, 90, e1)} p={drawE} color={qc} w={12} />
            <Arc g={g} pts={ring(s, 0, 0, e2)} p={drawE} color={qc} w={12} />
          </>
        ) : null}
        {grp === 'D' ? (
          <>
            {f >= blockOn ? <path d={wedge} fill="#8d95a3" opacity={0.5 * ease(f, blockOn, 14)} /> : null}
            <Arc g={g} pts={arcPts(0, 0, g.L, 90, 450)} p={dDraw} color={RED} w={12} />
            {f >= backOn ? <Arc g={g} pts={a1Pts(g)} color={OK} w={14} op={ease(f, backOn, 10)} /> : null}
            {f >= backOn ? <Arc g={g} pts={a2Pts(g)} color={OK} w={14} op={ease(f, backOn, 10)} /> : null}
          </>
        ) : null}
        <Dot p={O} r={8} />
      </Svg>
      <ShedText g={g} />
      {/* A */}
      <TrapHead letter="A" tex={T`9\pi`} start={0} end={A1} />
      <At x={1330} y={370} start={wf(scene, 0, 'big')} end={A1} size={52}>Just the big swing</At>
      <At x={1330} y={460} start={wf(scene, 0, 'both')} end={wf(scene, 1, 'wrap')} size={52} color={RED}>both corner arcs left out</At>
      <At x={1330} y={460} start={missingOn1} end={A1} size={52} color={OK}>A tight rope wraps a corner</At>
      <At x={1330} y={550} start={wf(scene, 1, 'past')} end={A1} size={52}>so the goat keeps walking</At>
      <At x={610} y={228} start={missingOn1 + 10} end={A1} size={48} color={OK}>missing!</At>
      <At x={705} y={345} start={missingOn1 + 16} end={A1} size={48} color={OK}>missing!</At>
      {/* B */}
      <TrapHead letter="B" tex={T`10\pi`} start={A1} end={B1} />
      <At x={1330} y={370} start={wf(scene, 2, 'only')} end={B1} size={52}>Only one corner arc</At>
      <At x={1330} y={460} start={wf(scene, 2, 'ends')} end={B1} size={52} color={RED}>Two ends, two corner arcs</At>
      <At x={705} y={345} start={wf(scene, 2, 'two')} end={B1} size={48} color={OK}>missing!</At>
      {/* E */}
      <TrapHead letter="E" tex={T`13\pi`} start={B1} end={E1} />
      <EqSplit x={880} y={340} end={E1} size={60} parts={[[T`9\pi`, wf(scene, 3, 'nine')], [T`{}+ 2\pi`, wf(scene, 3, 'plus')], [T`{}+ 2\pi`, wf(scene, 3, 'plus', 0, 0, 1)], [T`= 13\pi`, wf(scene, 3, 'pi', 0, 6, 3)]]} />
      <At x={1330} y={470} start={wf(scene, 3, 'half')} end={wf(scene, 4, 'one')} size={52} color={RED}>half circles at the corners</At>
      <At x={1330} y={470} start={wf(scene, 4, 'one')} end={E1} size={52}>turns wall to the next wall</At>
      <Chip x={1330} y={545} center start={wf(scene, 4, 'quarter')} end={E1} color={OK} soft size={54}>1/4 turn, not 1/2</Chip>
      {/* D */}
      <TrapHead letter="D" tex={T`12\pi`} start={E1} />
      <EqSplit x={880} y={340} size={60} parts={[[T`2\pi \times 6 =`, wf(scene, 5, 'full')], [T`12\pi`, wf(scene, 5, 'full', 0, 14)]]} lastColor={RED} end={INF} />
      <At x={1330} y={470} start={wf(scene, 5, 'shed')} end={L[6]} size={52}>as if the shed weren&rsquo;t there</At>
      <At x={1330} y={470} start={blockOn} size={52} color={RED}>The shed blocks a quarter</At>
      <At x={1330} y={560} start={backOn} size={52} color={OK}>two small arcs: only part back</At>
      <Chip x={470} y={135} start={blockOn + 4} color="#8d95a3" size={48}>blocked</Chip>
    </>
  );
};

// ================= variant =================
const G_VAR: G = { ox: 940, oy: 440, k: 100, s: 3, L: 4 };
const Variant: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  return (
    <>
      <Fig g={g} dim={{ s: wf(scene, 0, 'three'), pulseS: wf(scene, 0, 'three'), L: wf(scene, 0, 'four'), pulseL: wf(scene, 0, 'four') }} goatScale={1.2} />
      <Chip x={1480} y={650} center start={wf(scene, 1, 'how')} color={VIO} size={60}>How long is the path?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { ox: 420, oy: 380, k: 72, s: 3, L: 4 };
  return (
    <>
      <Fig g={g} dim={{ s: 0, L: 0 }} />
      <Chip x={60} y={150} start={0} color={OK} size={52}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 820, top: 190, width: 520, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
        Square shed, sides 3&nbsp;m. Rope 4&nbsp;m. How long is the goat&rsquo;s path?
      </div>
      <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
    </>
  );
};

// ================= variant answer =================
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const O: Pt = [X(g, 0), Y(g, 0)];
  const r = g.L - g.s;
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const p1 = sw(f, wf(scene, 0, 'three'), wf(scene, 0, 'radius', 0, 6));
  const p3 = sw(f, wf(scene, 2, 'each'), wf(scene, 2, 'each', 0, 30));
  const end = lineEnd(scene, 4);
  const ang = 90 + 270 * p1;
  const gp = polar(g, 0, 0, g.L, p1 > 0 ? ang : 225);
  const D = polar(g, 0, 0, g.L, 225);
  const rows = [180, 310, 490, 600, 200, 400];
  const ropeEnd = f < wf(scene, 0, 'three') ? D : gp;
  return (
    <>
      <BaseMaster g={g} />
      <Svg>
        <Arc g={g} pts={bigPts(g)} p={p1} />
        <Arc g={g} pts={arcPts(0, g.s, r, 90, 0)} p={p3} />
        <Arc g={g} pts={arcPts(g.s, 0, r, 0, 90)} p={p3} />
        <Seg a={O} b={ropeEnd} w={8} />
        <Dot p={O} r={11} />
        <GoatSvg x={ropeEnd[0]} y={ropeEnd[1]} />
      </Svg>
      <At x={880} y={Y(g, 0) + 95} start={wf(scene, 0, 'three')} size={50} color={GRN}>3/4 turn</At>
      <At x={1075} y={Y(g, g.s) - 75} start={wf(scene, 2, 'meter')} end={L[3]} size={50} color={ROPE}>1 m</At>
      <EqSplit x={60} y={rows[0]} parts={[[T`2\pi \times 4 =`, wf(scene, 0, 'two')], [T`8\pi`, wf(scene, 0, 'eight')]]} />
      <EqSplit x={60} y={rows[1]} parts={[[T`\dfrac{3}{4} \times 8\pi =`, wf(scene, 1, 'three')], [T`6\pi`, wf(scene, 1, 'six')]]} />
      <EqSplit x={60} y={rows[2]} parts={[[T`4 - 3 =`, wf(scene, 2, 'four')], [T`1`, wf(scene, 2, 'leaves one', 1)]]} />
      <EqSplit x={60} y={rows[3]} parts={[[T`\dfrac{1}{4} \times 2\pi \times 1 =`, wf(scene, 2, 'quarter')], [T`\dfrac{\pi}{2}`, wf(scene, 2, 'pi over two')]]} />
      <EqSplit x={1350} y={rows[4]} parts={[[T`\dfrac{\pi}{2} + \dfrac{\pi}{2} =`, wf(scene, 3, 'two')], [T`\pi`, wf(scene, 3, 'pi')]]} />
      <EqSplit x={1350} y={rows[5]} parts={[[T`6\pi`, wf(scene, 3, 'six')], [T`{}+ \pi =`, wf(scene, 3, 'plus')], [<Slot key="s" tex={T`7\pi`} fillAt={at(scene, 4)} />, wf(scene, 3, 'plus', 0, 12)]]} />
      {f >= L[4] ? <Confetti x={1450} y={680} start={end - 6} seed={7} /> : null}
      {f >= end ? (
        <div style={{ position: 'absolute', left: 1300, top: 600, background: OK, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, end)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          7π m
        </div>
      ) : null}
      <Chime start={end} />
    </>
  );
};

// ================= recap =================
const Recap: SceneComponent = ({ scene }) => {
  const g = G_REC;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <BaseMaster g={g} />
      <Svg>
        <Arc g={g} pts={bigPts(g)} color={GRN} />
        <Arc g={g} pts={a1Pts(g)} color={VIO} w={14} />
        <Arc g={g} pts={a2Pts(g)} color={AMB} w={14} />
        <Dot p={[X(g, 0), Y(g, 0)]} r={11} />
      </Svg>
      <Card x={1120} y={200} w={760} h={460} start={0} end={L2} color={GRN} />
      <At x={1500} y={280} start={wf(scene, 0, 'when')} end={L2} size={56} weight={900} color={VIO}>A tight rope</At>
      <At x={1500} y={345} start={wf(scene, 0, 'wraps')} end={L2} size={56} weight={900} color={VIO}>wraps a corner</At>
      <At x={1500} y={425} start={wf(scene, 0, 'leftover')} end={L2} size={56} weight={900}>&darr;</At>
      <At x={1500} y={505} start={wf(scene, 0, 'leftover')} end={L2} size={56} weight={900} color={GRN}>the leftover rope is the</At>
      <At x={1500} y={570} start={wf(scene, 0, 'new')} end={L2} size={56} weight={900} color={GRN}>new, shorter radius</At>
      <Card x={1120} y={230} w={760} h={380} start={L2} end={L3 + 400} color={VIO} />
      <At x={1500} y={330} start={wf(scene, 1, 'split')} end={L3 + 400} size={56} weight={900}>Split the path into arcs,</At>
      <At x={1500} y={420} start={wf(scene, 1, 'one')} end={L3 + 400} size={56} weight={900} color={VIO}>one per corner,</At>
      <At x={1500} y={520} start={wf(scene, 1, 'add')} end={L3 + 400} size={56} weight={900} color={GRN}>then add</At>
      <SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-big': SolBig,
  'sol1-corner': SolCorner,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): shed, 6 m rope, goat, dotted "?" trail. No answer, no arcs to the walls, no choices.
export const Thumb: React.FC = () => {
  const g: G = { ox: 300, oy: 255, k: 48, s: 4, L: 6 };
  const o: Pt = [X(g, 0), Y(g, 0)];
  const gp = polar(g, 0, 0, g.L, 225);
  const trail = arcPts(0, 0, g.L, 232, 300);
  const q = polar(g, 0, 0, g.L, 318);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Guess the', <span key="u" style={{ color: RED }}>Path!</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg width={640} height={640} viewBox="0 0 640 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={X(g, 0)} y={Y(g, g.s)} width={g.k * g.s} height={g.k * g.s} fill="#dddddd" stroke={INK2} strokeWidth={7} rx={4} />
          <Seg a={o} b={gp} w={10} />
          <path d={pathD(g, trail)} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 20" />
          <GoatSvg x={gp[0]} y={gp[1]} s={1.15} />
          <circle cx={o[0]} cy={o[1]} r={11} fill={INK2} />
        </svg>
        <div style={{ position: 'absolute', left: X(g, g.s / 2) - 60, top: Y(g, 0) + 10, fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>4 m</div>
        <div style={{ position: 'absolute', left: X(g, g.s) + 14, top: Y(g, g.s / 2) - 36, fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>4 m</div>
        <div style={{ position: 'absolute', left: 30, top: 285, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, color: ROPE }}>6 m</div>
        <div style={{ position: 'absolute', left: q[0] - 34, top: q[1] - 56, fontSize: 130, fontWeight: 900, color: AMB, transform: 'rotate(8deg)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void ease;
