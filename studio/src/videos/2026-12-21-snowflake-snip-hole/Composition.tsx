import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { BrandMark } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-snowflake-snip-hole';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = '#e08a00'; // base / "3" colour
const MET = '#8a91a0';
const INK = C.ink;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken token run (tokens as in words.json, space separated) in line i; `skip` = index inside the run. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const mkW = (scene: Scene) => (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
const tc = (col: string, v: string | number) => T`\textcolor{${col}}{${v}}`;
const a3 = tc(AMB, 3);
const b2 = tc(BLU, 2);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = INK, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** A point name: italic secondary, so it reads as a point and not as a choice letter. */
const Pt: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the snowflake icon and scissors ----------
const Snow: React.FC<{ x: number; y: number; r: number; color: string; sw: number; opacity?: number }> = ({ x, y, r, color, sw, opacity = 1 }) => (
  <g transform={`translate(${x},${y})`} stroke={color} strokeWidth={sw} strokeLinecap="round" opacity={opacity} fill="none">
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <line x1={0} y1={0} x2={0} y2={-r} />
        <line x1={0} y1={-r * 0.55} x2={-r * 0.28} y2={-r * 0.82} />
        <line x1={0} y1={-r * 0.55} x2={r * 0.28} y2={-r * 0.82} />
      </g>
    ))}
  </g>
);

const Scissors: React.FC<{ x: number; y: number; angle: number; k?: number }> = ({ x, y, angle, k = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${k})`}>
    <line x1={-30} y1={-18} x2={84} y2={8} stroke="#9aa0a6" strokeWidth={9} strokeLinecap="round" />
    <line x1={-30} y1={18} x2={84} y2={-8} stroke="#9aa0a6" strokeWidth={9} strokeLinecap="round" />
    <circle cx={-48} cy={-25} r={16} fill="none" stroke={RED} strokeWidth={8} />
    <circle cx={-48} cy={25} r={16} fill="none" stroke={RED} strokeWidth={8} />
    <circle cx={9} cy={0} r={6} fill="#555" />
  </g>
);

// ---------- the folded triangle OEK with the cut P-R ----------
type FigP = {
  ox: number; oy: number; s: number; k?: number; p0?: number; r0?: number; stack?: boolean; flash?: [number, number]; labels?: number;
  cut?: number; piece?: number; nudge?: number; lab6?: number; lab3?: number; lab2?: number; dim?: number; t3?: string; t2?: string;
  fs?: number; ns?: number; scis?: boolean; pulseO?: number; glow?: number; right?: boolean;
};
const Fig: React.FC<FigP> = ({
  ox, oy, s, k = 0, p0 = 0.70, r0 = 0.46, stack = false, flash, labels = 0, cut = INF, piece = INF, nudge = INF, lab6 = INF, lab3 = INF, lab2 = INF, dim = INF,
  t3 = '3', t2 = '2', fs = 52, ns = 56, scis = false, pulseO = INF, glow = INF, right = true,
}) => {
  const f = useCurrentFrame();
  const pp = lerp(p0, 0.5, k);
  const rr = lerp(r0, 1 / 3, k);
  const X = (m: number) => ox + m * s;
  const Y = (m: number) => oy - m * s;
  const O = [X(0), Y(0)], E = [X(1), Y(0)], K = [X(1), Y(1)], P = [X(pp), Y(0)], R = [X(rr), Y(rr)];
  const poly = (a: number[][]) => a.map((p) => p.join(',')).join(' ');
  const lo = ease(f, labels, 8);
  const n = ease(f, nudge, 10);
  const cp = ease(f, cut, 18);
  const pf = ease(f, piece, 10);
  const fl = flash && f >= flash[0] && f < flash[1] ? 0.5 + 0.5 * Math.sin(((f - flash[0]) / 8) * Math.PI) : 0;
  const lp = (a: number) => ({ opacity: ease(f, a, 8) });
  const gl = glow < INF ? 5 + 3 * Math.sin((f - glow) / 5) : 0;
  const ang = (Math.atan2(R[1] - P[1], R[0] - P[0]) * 180) / Math.PI;
  const dimOn = f >= dim;
  const baseY = oy + (dimOn ? 26 : 8) + ns * 0.8;
  return (
    <Svg>
      {stack && [3, 2, 1].map((i) => (
        <polygon key={i} points={poly([[O[0] - 7 * i, O[1] + 7 * i], [E[0] - 7 * i, E[1] + 7 * i], [K[0] - 7 * i, K[1] + 7 * i]])} fill="#fff" stroke={fl > 0 ? AMB : '#b8bfce'} strokeWidth={4 + 4 * fl} strokeLinejoin="round" />
      ))}
      <polygon points={poly([O, E, K])} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {right && <path d={`M${E[0] - 26},${E[1]} v-26 h26`} fill="none" stroke={INK} strokeWidth={3} />}
      {pulseO < INF && f >= pulseO && <circle cx={O[0]} cy={O[1]} r={14 + 10 * Math.sin(((f - pulseO) / 7) * Math.PI) ** 2} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - ease(f, pulseO + 40, 10)} />}
      {pf > 0 && (
        <g transform={`translate(${-16 * n},${16 * n})`}>
          <polygon points={poly([O, P, R])} fill={`rgba(12,194,129,${0.35 * pf})`} stroke={GRN} strokeWidth={4 + gl} strokeLinejoin="round" opacity={pf} />
        </g>
      )}
      {f >= lab2 && <line x1={R[0]} y1={R[1]} x2={R[0]} y2={lerp(R[1], O[1], ease(f, lab2, 14))} stroke={BLU} strokeWidth={5} strokeDasharray="10 8" />}
      {f >= dim && (
        <g stroke={AMB} strokeWidth={5} opacity={ease(f, dim, 10)}>
          <line x1={O[0]} y1={O[1] + 26} x2={P[0]} y2={P[1] + 26} />
          <line x1={O[0]} y1={O[1] + 14} x2={O[0]} y2={O[1] + 38} />
          <line x1={P[0]} y1={P[1] + 14} x2={P[0]} y2={P[1] + 38} />
        </g>
      )}
      {(cut < INF || scis) && (
        <line x1={P[0]} y1={P[1]} x2={lerp(P[0], R[0], cp)} y2={lerp(P[1], R[1], cp)} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      )}
      {scis && <Scissors x={P[0] + 6} y={P[1] - 6} angle={ang} k={s / 480 * 0.8 + 0.2} />}
      {/* point names */}
      <g fontSize={fs} fontWeight={900} fontStyle="italic" fill={VIO} opacity={lo}>
        <text x={O[0] - 10} y={O[1] + fs * 0.9} textAnchor="end">O</text>
        <text x={E[0] + 10} y={E[1] + fs * 0.9}>E</text>
        <text x={K[0] + 12} y={K[1] + fs * 0.45}>K</text>
        <text x={P[0] + 10} y={P[1] - 14}>P</text>
        <text x={R[0] - 8} y={R[1] - 10} textAnchor="end">R</text>
      </g>
      {/* lengths */}
      <g fontSize={ns} fontWeight={800} fill={INK}>
        <text x={E[0] + 10} y={(O[1] + K[1]) / 2 + ns * 0.35} style={lp(lab6)}>6</text>
        <text x={X(0.84)} y={oy + 8 + ns * 0.8} textAnchor="middle" style={lp(lab6)}>6</text>
        <text x={(O[0] + P[0]) / 2} y={baseY} textAnchor="middle" fill={AMB} style={lp(lab3)}>{t3}</text>
        <text x={R[0] - 12} y={(R[1] + O[1]) / 2 + ns * 0.35} textAnchor="end" fill={BLU} style={lp(lab2)}>{t2}</text>
      </g>
    </Svg>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x, y, w, sz = 48, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (i: number, ch: React.ReactNode) => (m[i] === undefined ? <span>{ch}</span> : <Mark on={m[i]}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      A 12 by 12 square of paper is {mk(0, <>folded in half, in half again</>)}, and then {mk(1, 'along a diagonal')}, to make the triangle <Pt>OEK</Pt> shown.{' '}
      <Pt>O</Pt> is the center of the square, and {mk(2, <><Pt>OE</Pt> = <Pt>EK</Pt> = 6</>)}. A straight cut is made through all the layers from <Pt>P</Pt> to <Pt>R</Pt>, where{' '}
      {mk(3, <><Pt>OP</Pt> = 3 and <Pt>R</Pt> is 2 above <Pt>OE</Pt></>)}. The piece at <Pt>O</Pt> falls out. After unfolding, what is the area of the hole?
    </div>
  );
};

const VALS = ['3', '6', '12', '24', '48'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; popAt?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, popAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...(popAt === undefined ? fadeUp(f, start, 8) : { opacity: ease(f, popAt, 8) }) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hole = wf(scene, 0, 'hole');
  return (
    <>
      <Fig ox={700} oy={770} s={450} stack labels={0} cut={-100} piece={-100} nudge={hole} scis />
      <Svg>
        <Snow x={800} y={400} r={64} color={BLU} sw={8} opacity={0.5 + 0.5 * ease(f, 0, 14)} />
      </Svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kk = ease(f, 0, 26);
  const w = mkW(scene);
  const pulses = [w(5, 'three'), w(5, 'six'), w(5, 'twelve'), w(5, 'twenty-four'), w(5, 'forty-eight')];
  const sq = (x: number, y: number, wd: number, h: number, start: number, key: string, children?: React.ReactNode) => (
    <div key={key} style={{ position: 'absolute', left: x, top: y, width: wd, height: h, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 6, background: '#fff', opacity: ease(f, start, 8), transform: `scale(${0.85 + 0.15 * ease(f, start, 10)})`, transformOrigin: '50% 50%' }}>{children}</div>
  );
  const t1 = w(1, 'twelve'), t2 = w(1, 'half', 0, 0), t3 = w(1, 'half', 0, 1), t4 = w(2, 'diagonal');
  const arrow = (x: number, y: number, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 56, fontWeight: 900, color: MET, opacity: ease(f, start, 8) }}>→</div>
  );
  return (
    <>
      <QCard x={60} y={112} w={1800} m={[w(1, 'folded'), w(2, 'along'), w(3, 'o'), w(4, 'p')]} start={24} />
      <ChoiceRow x={640} y={560} start={28} pulses={pulses} />
      <Fig ox={lerp(700, 190, kk)} oy={lerp(800, 790, kk)} s={lerp(480, 250, kk)} stack labels={0} cut={w(3, 'cut')} piece={w(4, 'piece')} nudge={w(4, 'piece') + 8}
        lab6={w(3, 'six')} lab3={w(4, 'three')} lab2={w(4, 'two')} pulseO={w(2, 'center')} />
      <Lbl x={70} y={705} start={w(2, 'center')} end={w(2, 'center') + 70} size={48} color={AMB} weight={900}>center</Lbl>
      {/* the fold sequence */}
      {sq(760, 700, 130, 130, t1, 's1')}
      <Lbl x={825} y={640} center start={t1} size={48} weight={800}>12</Lbl>
      <Lbl x={690} y={745} start={t1 + 6} size={48} weight={800}>12</Lbl>
      {arrow(900, 735, t2)}
      {sq(980, 765, 130, 65, t2, 's2')}
      {arrow(1140, 735, t3)}
      {sq(1220, 765, 65, 65, t3, 's3')}
      {arrow(1320, 735, t4)}
      {f >= t4 && (
        <svg width={120} height={120} style={{ position: 'absolute', left: 1400, top: 725, overflow: 'visible', opacity: ease(f, t4, 8) }}>
          <polygon points="4,116 116,116 116,4" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={4} y1={116} x2={116} y2={4} stroke={MET} strokeWidth={4} strokeDasharray="8 7" />
        </svg>
      )}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  const through = w(0, 'snipped');
  return (
    <>
      <Fig ox={150} oy={760} s={420} stack labels={0} cut={-100} piece={-100} flash={[through, through + 70]} />
      <Box x={780} y={200} w={1060} h={120} start={w(0, 'every')} color={VIO} />
      <Lbl x={830} y={236} start={w(0, 'every')} size={52} weight={800} w={970}>Every layer gets snipped</Lbl>
      <Box x={780} y={400} w={1060} h={190} start={w(1, 'goal')} color={GRN} />
      <Lbl x={830} y={432} start={w(1, 'goal')} size={52} weight={800} w={970}><span style={{ color: GRN }}>Goal:</span> the area of the hole after unfolding</Lbl>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={112} w={1230} start={0} />
    <ChoiceRow x={60} y={620} start={0} />
    <Fig ox={1130} oy={800} s={210} stack labels={0} cut={0} piece={0} lab6={0} lab3={0} lab2={0} fs={48} ns={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={380} tick={TICK} />
  </>
);

// ---------- solution 1: the piece ----------
const SolPiece: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const slide = ease(f, 14, 44);
  const tri = w(0, 'triangle');
  const one = w(3, 'three');
  return (
    <>
      <Fig ox={170} oy={750} s={400} k={slide} labels={0} piece={0} lab6={0} lab3={w(1, 'three')} lab2={w(1, 'two')} dim={w(1, 'base')} glow={tri} />
      <Pill x={780} y={140} start={16} end={130} color={VIO} soft size={48}>now to scale</Pill>
      <EqSplit x={780} y={220} parts={[[T`\text{base} =`, w(1, 'base')], [a3, w(1, 'three')]]} />
      <EqSplit x={780} y={320} parts={[[T`\text{height} =`, w(1, 'height')], [b2, w(1, 'two')]]} />
      <EqSplit x={780} y={450} size={64} parts={[[T`\dfrac{1}{2}`, w(2, 'one')], [T`\times ${a3}`, w(2, 'three')], [T`\times ${b2}`, w(2, 'two')], [T`= ${tc(GRN, 3)}`, w(2, 'is')]]} />
      <Pill x={780} y={640} start={one} color={GRN} size={52}>one layer: 3</Pill>
      <Pill x={780} y={740} start={w(3, 'layers')} color={VIO} soft size={52}>how many layers?</Pill>
    </>
  );
};

// ---------- solution 1: counting the layers (side view of the stack) ----------
const LBAR = 14, LGAP = 7;
const Stack: React.FC<{ x0: number; yBase: number; L0: number; folds: [number, number, number] }> = ({ x0, yBase, L0, folds }) => {
  const f = useCurrentFrame();
  const done = folds.filter((s, i) => f >= s + 26 && (i === 0 || f >= folds[i - 1])).length;
  const a = done; // active fold index
  const act = a < 3 ? ease(f, folds[a], 26) : 0;
  const started = a < 3 && f >= folds[a];
  const n = 2 ** done;
  const L = L0 / n;
  const col = BLU;
  const bars = (cnt: number, len: number, off = 0) => Array.from({ length: cnt }, (_, i) => (
    <rect key={i + off} x={x0} y={yBase - (i + 1) * (LBAR + LGAP) + LGAP} width={len} height={LBAR} rx={4} fill={col} />
  ));
  if (!started) return <Svg>{bars(n, L)}</Svg>;
  const yTop = yBase - n * (LBAR + LGAP) + LGAP;
  return (
    <Svg>
      {bars(n, L / 2)}
      <g transform={`rotate(${-180 * act} ${x0 + L / 2} ${yTop})`}>
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x={x0 + L / 2} y={yBase - (i + 1) * (LBAR + LGAP) + LGAP} width={L / 2} height={LBAR} rx={4} fill={VIO} />
        ))}
      </g>
      <circle cx={x0 + L / 2} cy={yTop} r={7} fill={AMB} />
    </Svg>
  );
};

const SolLayers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const f1 = w(0, 'first') - 6, f2 = w(1, 'doubles'), f3 = w(1, 'doubles', 0, 1);
  const c2 = w(0, 'two', 0, 0) + 0, c4 = w(1, 'four'), c8 = w(1, 'eight');
  const n = f >= c8 ? 8 : f >= c4 ? 4 : f >= c2 ? 2 : 0;
  const L5e = w(4, 'eight');
  const glow = f >= L5e ? 0.5 + 0.5 * Math.sin((f - L5e) / 4) : 0;
  const sqIcon = (x: number, y: number, st: number, tri?: boolean) => (
    <svg width={110} height={110} style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, st, 8) }}>
      {tri ? <polygon points="6,104 104,104 104,6" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : <rect x={6} y={6} width={98} height={98} fill="#fff" stroke={INK} strokeWidth={5} />}
    </svg>
  );
  return (
    <>
      <Stack x0={110} yBase={640} L0={560} folds={[f1, f2 - 6, f3 - 6]} />
      {n > 0 && (
        <div style={{ position: 'absolute', left: 780, top: 130, fontSize: 92, fontWeight: 900, color: INK, whiteSpace: 'nowrap', borderRadius: 24, padding: '0 24px', border: `6px solid ${f >= L5e ? `rgba(224,138,0,${0.35 + 0.65 * glow})` : 'transparent'}` }}>
          <span key={n} style={{ display: 'inline-block', transform: `scale(${pop(f, n === 2 ? c2 : n === 4 ? c4 : c8)})` }}><span style={{ color: n === 8 ? OK : INK }}>{n}</span> layers</span>
        </div>
      )}
      <Pill x={1300} y={150} start={f2} end={f2 + 70} color={VIO} size={52}>×2</Pill>
      <Pill x={1300} y={150} start={f3} end={f3 + 70} color={VIO} size={52}>×2</Pill>
      {sqIcon(780, 300, w(2, 'twelve'))}
      <EqSplit x={930} y={305} parts={[[T`12 \times 12`, w(2, 'twelve')], [T`= 144`, w(2, 'forty-four')]]} />
      {sqIcon(780, 450, w(3, 'half'), true)}
      <EqSplit x={930} y={455} parts={[[T`\dfrac{1}{2}`, w(3, 'half')], [T`\times 6`, w(3, 'six')], [T`\times 6`, w(3, 'six', 0, 1)], [T`= 18`, w(3, 'eighteen')]]} />
      <EqSplit x={930} y={650} size={68} parts={[[T`\dfrac{144}{18}`, w(4, 'over')], [T`= ${tc(OK, 8)}`, w(4, 'eight')]]} />
    </>
  );
};

// ---------- solution 1: eight triangles, 8 x 3 ----------
const TRI: [number, number][] = [[0, 0], [0, 130], [90, 90]]; // OPR turned so the tip O points up
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const xs = Array.from({ length: 8 }, (_, i) => 150 + i * 222);
  const yT = 560;
  const s0 = 12, s1 = w(0, 'eight', 0, 1) - 6;
  const prog = Math.min(1, Math.max(0, (f - s0) / (s1 - s0))) * 7;
  const fl = Math.floor(prog);
  const fr = prog - fl;
  const u = Math.min(7, fl + (fr < 0.35 ? 0 : (fr - 0.35) / 0.65));
  const mx = xs[0] + 222 * u;
  const eightAt = w(0, 'eight', 0, 1);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const tipDot = w(1, 'center');
  const poly = (x: number, y: number) => TRI.map(([a, b]) => `${x + a},${y + b}`).join(' ');
  const end = lineEnd(scene, 3);
  const dAt = w(3, 'd');
  return (
    <>
      <Svg>
        {xs.map((x, i) => {
          const passed = f >= s0 && u > i + 0.001 ? 1 : 0;
          const op = f >= eightAt ? 1 : passed ? 0.4 : 0;
          return op > 0 ? <polygon key={i} points={poly(x, yT)} fill={`rgba(12,194,129,${0.35 * (f >= eightAt ? 1.4 : 1)})`} stroke={GRN} strokeWidth={5} strokeLinejoin="round" opacity={op} /> : null;
        })}
        {f >= s0 && f < eightAt && <polygon points={poly(mx, yT)} fill="rgba(12,194,129,0.5)" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />}
        {/* arrows from every tip to the centre dot */}
        {f >= w(1, 'tip') && f < L3 + 6 && (
          <g opacity={ease(f, w(1, 'tip'), 10) * (1 - ease(f, L3 - 4, 10))}>
            {xs.map((x, i) => {
              const p = ease(f, w(1, 'tip') + i * 2, 20);
              const tx = x, ty = yT - 8, dx = 960, dy = 400;
              const ex = lerp(tx, dx, p), ey = lerp(ty, dy + 30, p);
              return <line key={i} x1={tx} y1={ty} x2={ex} y2={ey} stroke={VIO} strokeWidth={4} strokeLinecap="round" />;
            })}
            <circle cx={960} cy={400} r={16} fill={AMB} opacity={ease(f, tipDot - 6, 8)} />
          </g>
        )}
      </Svg>
      <Lbl x={1000} y={345} start={tipDot} end={L3} size={52} color={AMB} weight={900}>O = center</Lbl>
      <Pill x={110} y={420} start={eightAt} color={VIO} size={60}>× 8</Pill>
      <EqSplit x={620} y={275} size={96} parts={[[T`8`, w(2, 'eight')], [T`\times ${tc(AMB, 3)} =`, w(2, 'three')]]} />
      {f >= w(2, 'three') && f < L4 && (
        <div style={{ position: 'absolute', left: 1010, top: 272, width: 210, height: 130, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 22, opacity: ease(f, w(2, 'three'), 10) }} />
      )}
      {f >= L4 && (
        <div style={{ position: 'absolute', left: 1010, top: 272, width: 210, height: 130, boxSizing: 'border-box', background: OK, color: '#fff', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, L4))})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>24</div>
      )}
      {f >= L4 && <ChoiceRow x={470} y={130} popAt={w(3, 'choice')} greenAt={dAt} />}
      <Confetti x={1115} y={340} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: unfold and measure ----------
type Pt2 = [number, number];
type Item = { k: 'paper' | 'piece' | 'seg'; p: Pt2[] };
const flipIt = (it: Item, ax: 'd' | 'x' | 'y', c: number): Item => ({
  k: it.k,
  p: it.p.map(([x, y]): Pt2 => (ax === 'd' ? [(x + y) / 2 + (c * (x - y)) / 2, (x + y) / 2 - (c * (x - y)) / 2] : ax === 'x' ? [c * x, y] : [x, c * y])),
});
const OCT: Pt2[] = [[3, 0], [2, 2], [0, 3], [-2, 2], [-3, 0], [-2, -2], [0, -3], [2, -2]];

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const p1 = ease(f, w(0, 'cut', 0), 38);
  const p2 = ease(f, w(1, 'undo'), 30);
  const p3 = ease(f, w(1, 'then'), 30);
  const L4 = w(3, 'put');
  const zoom = ease(f, L4, 30);
  const u = lerp(50, 100, zoom);
  const OX = 700, OY = 480;
  const sx = (x: number) => OX + u * x, sy = (y: number) => OY - u * y;
  const pts = (a: Pt2[]) => a.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ');
  let items: Item[] = [
    { k: 'paper', p: [[0, 0], [6, 0], [6, 6]] },
    { k: 'piece', p: [[0, 0], [3, 0], [2, 2]] },
    { k: 'seg', p: [[0, 0], [6, 6]] },
  ];
  const flips: { ax: 'd' | 'x' | 'y'; p: number; extra?: Item }[] = [
    { ax: 'd', p: p1 },
    { ax: 'x', p: p2, extra: { k: 'seg', p: [[0, 0], [0, 6]] } },
    { ax: 'y', p: p3, extra: { k: 'seg', p: [[-6, 0], [6, 0]] } },
  ];
  for (const fl of flips) {
    if (fl.p <= 0) continue;
    if (fl.extra) items = [...items, fl.extra];
    const c = Math.cos(Math.PI * fl.p);
    items = [...items, ...items.map((it) => flipIt(it, fl.ax, c))];
  }
  const full = w(2, 'full');
  const octO = ease(f, full, 14);
  const fade = 1 - Math.min(1, zoom * 1.6);
  const eight = w(2, 'eight-sided');
  const boxAt = w(3, 'six');
  const T1: Pt2[] = [[3, 0], [3, 3], [2, 2]];
  const T2: Pt2[] = [[0, 3], [3, 3], [2, 2]];
  const corners: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const tAt = w(4, 'two');
  const moreAt = w(4, 'sit');
  const fourAt = w(6, 'four');
  const L6base = w(5, 'three'), L6h = w(5, 'one');
  const L8 = at(scene, 7);
  const L5 = at(scene, 4);
  const hole = ease(f, w(7, 'twenty-four'), 12);
  const gridO = ease(f, w(3, 'grid'), 14);
  const sixO = ease(f, boxAt, 8) * (1 - ease(f, L5, 10));
  return (
    <>
      <Svg>
        {/* the target square */}
        <rect x={sx(-6)} y={sy(6)} width={12 * u} height={12 * u} fill="none" stroke="#cfd4e2" strokeWidth={4} strokeDasharray="12 9" opacity={fade} />
        {/* unit grid */}
        {gridO > 0 && Array.from({ length: 7 }, (_, i) => i - 3).map((g) => (
          <g key={g} stroke="#d5d9e4" strokeWidth={2.5} opacity={gridO}>
            <line x1={sx(g)} y1={sy(-3)} x2={sx(g)} y2={sy(3)} />
            <line x1={sx(-3)} y1={sy(g)} x2={sx(3)} y2={sy(g)} />
          </g>
        ))}
        {items.filter((i) => i.k === 'paper').map((it, i) => (
          <polygon key={`a${i}`} points={pts(it.p)} fill="rgba(60,131,246,0.10)" stroke="#b8bfce" strokeWidth={3} opacity={fade} />
        ))}
        {items.filter((i) => i.k === 'piece').map((it, i) => (
          <polygon key={`b${i}`} points={pts(it.p)} fill={`rgba(12,194,129,${0.35 + 0.1 * hole})`} stroke={GRN} strokeWidth={3} strokeLinejoin="round" />
        ))}
        {items.filter((i) => i.k === 'seg').map((it, i) => (
          <line key={`c${i}`} x1={sx(it.p[0][0])} y1={sy(it.p[0][1])} x2={sx(it.p[1][0])} y2={sy(it.p[1][1])} stroke={MET} strokeWidth={3} strokeDasharray="10 8" opacity={fade} />
        ))}
        {octO > 0 && <polygon points={pts(OCT)} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={octO} />}
        {f >= eight && OCT.map(([x, y], i) => (
          <circle key={i} cx={sx(x)} cy={sy(y)} r={13 * Math.min(1, pop(f, eight + i * 4))} fill={VIO} opacity={1 - zoom} />
        ))}
        {/* the 6 x 6 box */}
        {f >= boxAt && <rect x={sx(-3)} y={sy(3)} width={6 * u} height={6 * u} fill="none" stroke={VIO} strokeWidth={7} opacity={ease(f, boxAt, 10)} />}
        {/* thin triangles outside the hole */}
        {corners.map(([cx, cy], i) => {
          const a = i === 0 ? ease(f, tAt, 12) * 0.32 : f >= moreAt ? ease(f, moreAt + i * 6, 10) * (f >= fourAt ? 0.32 : 0.16) : 0;
          if (a <= 0) return null;
          const m = (t: Pt2[]): Pt2[] => t.map(([x, y]) => [x * cx, y * cy]);
          return (
            <g key={i} fill={`rgba(239,67,67,${a})`} stroke={`rgba(239,67,67,${Math.min(1, a * 2.6)})`} strokeWidth={3}>
              <polygon points={pts(m(T1))} />
              <polygon points={pts(m(T2))} />
            </g>
          );
        })}
        {/* base 3 and height 1 on T1 */}
        {f >= L6base && <line x1={sx(3) + 8} y1={sy(0)} x2={sx(3) + 8} y2={sy(3)} stroke={AMB} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L6base, 10)} />}
        {f >= L6h && <line x1={sx(2)} y1={sy(2)} x2={sx(3)} y2={sy(2)} stroke={BLU} strokeWidth={6} strokeDasharray="9 7" opacity={ease(f, L6h, 8)} />}
        <g fontSize={56} fontWeight={800}>
          <text x={sx(0)} y={sy(3) - 20} textAnchor="middle" fill={VIO} opacity={sixO}>6</text>
          <text x={sx(3) + 28} y={sy(0) + 20} fill={VIO} opacity={sixO}>6</text>
          <text x={sx(3) + 34} y={sy(1.5) + 20} fill={AMB} opacity={ease(f, L6base, 10)}>3</text>
          <text x={sx(2.62)} y={sy(2) + 54} textAnchor="middle" fill={BLU} opacity={ease(f, L6h, 8)}>1</text>
        </g>
      </Svg>
      <Lbl x={1130} y={170} start={eight} end={L4 - 4} size={72} color={VIO} weight={900}>8 sides</Lbl>
      <EqSplit x={1130} y={170} parts={[[T`${tc(VIO, 6)} \times ${tc(VIO, 6)} =`, w(3, 'six', 0, 1)], [T`36`, w(3, 'thirty-six')]]} end={L8} />
      <EqSplit x={1130} y={275} parts={[[T`\dfrac{1}{2}`, w(5, 'half')], [T`\times ${a3}`, w(5, 'three')], [T`\times ${tc(BLU, 1)}`, w(5, 'one')]]} end={L8} />
      <EqSplit x={1130} y={445} parts={[[T`\text{two of them: }`, w(5, 'two')], [T`3`, w(5, 'make three', 1)]]} end={L8} />
      <EqSplit x={1130} y={550} parts={[[T`\text{each corner: }`, w(6, 'each')], [T`3`, w(6, 'three')]]} end={L8} />
      <EqSplit x={1130} y={655} parts={[[T`4 \times 3 =`, w(6, 'four')], [T`12`, w(6, 'twelve')]]} end={L8} />
      <EqSplit x={1130} y={280} size={72} parts={[[T`36`, w(7, 'thirty-six')], [T`- 12`, w(7, 'twelve')], [T`= ${tc(OK, 24)}`, w(7, 'twenty-four')]]} end={w(9, 'see')} />
      <Pill x={1130} y={375} start={w(7, 'same')} end={w(9, 'see')} color={OK} size={52}>✓ same answer</Pill>
      <Box x={1100} y={480} w={780} h={150} start={w(8, 'pick')} color={GRN} />
      <Lbl x={1140} y={504} start={w(8, 'pick')} size={48} weight={800} w={700}><span style={{ color: GRN }}>Solution 1:</span> piece × layers, the fast way</Lbl>
      <Box x={1100} y={660} w={780} h={150} start={w(9, 'see')} color={VIO} />
      <Lbl x={1140} y={684} start={w(9, 'see')} size={48} weight={800} w={700}><span style={{ color: VIO }}>Solution 2:</span> see the hole, check the layer count</Lbl>
    </>
  );
};

// ---------- traps ----------
const CX = (i: number) => 330 + i * 245;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const starts = [w(0, 'three'), w(1, 'six'), w(2, 'twelve'), -1, w(3, 'forty-eight')];
  const strikes = [w(0, 'just'), w(1, 'stopped'), w(2, 'skipped'), -1, w(3, 'forgot')];
  const L3c = w(2, 'four'), L4c = w(3, 'forgot'), L6 = w(5, 'a');
  return (
    <>
      {[0, 1, 2, 4].map((i) => {
        const st = starts[i];
        if (f < st) return null;
        const p = pop(f, st);
        const struck = f >= strikes[i];
        return (
          <div key={i} style={{ position: 'absolute', left: CX(i), top: 130, whiteSpace: 'nowrap', transform: `scale(${p})`, background: '#fff', border: `4px solid ${struck ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, color: struck ? RED : INK, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ marginRight: 14, opacity: 0.7 }}>{'ABCDE'[i]}</span>{VALS[i]}
            {struck && <div style={{ position: 'absolute', left: 10, top: 36, width: (ease(f, strikes[i], 12) * 100) + '%', maxWidth: 'calc(100% - 20px)', height: 8, background: RED, borderRadius: 4, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: CX(3), top: 130, whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, opacity: ease(f, 0, 8) }}>
        <span style={{ marginRight: 14 }}>D</span>24 ✓
      </div>
      <Box x={260} y={290} w={1400} h={250} start={w(0, 'just')} end={L6} color={RED} />
      <Box x={260} y={290} w={1400} h={250} start={L6} color={OK} />
      <Lbl x={960} y={370} center start={w(0, 'just')} end={w(1, 'stopped')} size={76} weight={900}><span style={{ color: RED }}>one layer</span> only: 3</Lbl>
      <Lbl x={960} y={440} center start={w(1, 'stopped')} end={L3c} size={52} color={RED} weight={800}>stopped after one fold</Lbl>
      <EqSplit x={960} y={330} center size={72} parts={[[T`2 \text{ layers}`, w(1, 'two')], [T`\times 3`, w(1, 'three')], [T`= 6`, w(1, 'three') + 6]]} end={L3c} />
      <EqSplit x={960} y={330} center size={72} parts={[[T`4 \text{ layers}`, L3c], [T`\times 3 = 12`, w(2, 'what')]]} end={L4c} />
      <Lbl x={960} y={440} center start={w(2, 'skipped')} end={L4c} size={52} color={RED} weight={800}>no diagonal fold</Lbl>
      <Lbl x={960} y={345} center start={L4c} end={L6} size={64} weight={900}><span style={{ color: RED }}>forgot</span> the <Tex tex={T`\dfrac{1}{2}`} size={64} /></Lbl>
      <EqSplit x={960} y={590} center size={64} parts={[[T`3 \times 2 =`, w(4, 'three')], [T`6`, w(4, 'six')]]} end={w(5, 'keep')} />
      <EqSplit x={960} y={700} center size={64} parts={[[T`6 \times 8 =`, w(4, 'six', 0, 1)], [T`${tc(RED, 48)}`, w(4, 'forty-eight')]]} end={w(5, 'keep')} />
      <Eq x={960} y={350} center start={L6} size={68} tex={T`\text{area} = \dfrac{1}{2} \times \text{base} \times \text{height}`} />
      {f >= w(5, 'half') && (
        <div style={{ position: 'absolute', left: 752, top: 366, width: 96, height: 140, borderRadius: '50%', border: `6px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, w(5, 'half'), 10) }} />
      )}
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ l1: number; l2: number }> = ({ l1, l2 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={640} y={130} w={720} h={330} start={0} color={VIO} />
      <div style={{ position: 'absolute', left: 680, top: 156, width: 650, fontSize: 48, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, l1, 10) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <svg width={96} height={96} style={{ flex: 'none' }}><rect x={5} y={5} width={86} height={86} fill="#fff" stroke={INK} strokeWidth={5} /></svg>
          <span><b>16 × 16</b>, folded half, half, diagonal.</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 680, top: 300, width: 650, fontSize: 48, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, l2, 10), transform: `translateY(${(1 - ease(f, l2, 10)) * 14}px)` }}>
        <Pt>OP</Pt> = 5, <Pt>R</Pt> is 2 above <Pt>OE</Pt>. Area of the hole?
      </div>
    </>
  );
};
const VarFig: React.FC<{ s: number; ox: number; oy: number; five: number; two: number }> = ({ s, ox, oy, five, two }) => (
  <Fig ox={ox} oy={oy} s={s} p0={0.7} r0={0.32} stack labels={0} cut={0} piece={0} lab3={five} lab2={two} t3="5" t2="2" right />
);
const Variant: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  return (
    <>
      <VarCard l1={w(0, 'sixteen')} l2={w(1, 'this')} />
      <VarFig s={380} ox={150} oy={790} five={w(1, 'five')} two={w(1, 'two')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard l1={0} l2={0} />
    <VarFig s={380} ox={150} oy={790} five={0} two={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={400} tick={TICK} />
  </>
);

const STAR: Pt2[] = [[5, 0], [2, 2], [0, 5], [-2, 2], [-5, 0], [-2, -2], [0, -5], [2, -2]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const boxAt = w(2, 'five');
  return (
    <>
      <VarFig s={300} ox={110} oy={700} five={0} two={0} />
      <EqSplit x={660} y={160} size={68} parts={[[T`\dfrac{1}{2}`, w(0, 'one')], [T`\times 5`, w(0, 'five')], [T`\times ${b2}`, w(0, 'two')], [T`= 5`, w(0, 'which')]]} />
      {f >= w(1, 'eight') && (
        <svg width={110} height={130} style={{ position: 'absolute', left: 660, top: 385, overflow: 'visible' }}>
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={8} y={118 - (i + 1) * 15} width={90} height={10} rx={4} fill={BLU} opacity={ease(f, w(1, 'eight') + i, 6)} />)}
        </svg>
      )}
      <EqSplit x={800} y={380} size={64} parts={[[T`3 \text{ folds}`, w(1, 'three')], [T`\to 8 \text{ layers}`, w(1, 'eight')]]} />
      <EqSplit x={660} y={560} size={80} parts={[[T`8`, w(2, 'eight')], [T`\times 5 =`, w(2, 'five')]]} />
      {f >= boxAt && f < L4 && <div style={{ position: 'absolute', left: 1080, top: 548, width: 190, height: 120, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 22, opacity: ease(f, boxAt, 10) }} />}
      {f >= L4 && (
        <div style={{ position: 'absolute', left: 1080, top: 548, width: 190, height: 120, boxSizing: 'border-box', background: OK, color: '#fff', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, L4))})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>40</div>
      )}
      {f >= L4 && (
        <Svg>
          <polygon points={STAR.map(([x, y]) => `${1560 + 30 * x},${660 - 30 * y}`).join(' ')} fill="rgba(12,194,129,0.35)" stroke={GRN} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, L4 + 6, 12)} />
        </Svg>
      )}
      {f >= L4 + 10 && <Lbl x={1560} y={820} center start={L4 + 10} size={48} color={GRN} weight={800}>the hole</Lbl>}
      <Confetti x={1175} y={610} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

/** Same card as lib/Brand SignOff, with a two-line closing text that keeps off the screen edges. */
const SignOffW: React.FC<{ start: number; text: string }> = ({ start, text }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg, opacity: ease(f, start, 14), alignItems: 'center', paddingTop: 250, textAlign: 'center' }}>
      <div style={fadeUp(f, start + 4)}>
        <BrandMark size={130} />
        <div style={{ fontSize: 54, fontWeight: 800, color: C.muted, marginTop: 50 }}>Your family AI Coach</div>
        <div style={{ fontSize: 54, fontWeight: 900, color: INK, marginTop: 20, whiteSpace: 'pre-line', lineHeight: 1.3 }}>{text}</div>
      </div>
      <Sequence from={start} layout="none">
        <Audio src={staticFile('brand/sfx/fs-817466.mp3')} volume={0.25} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const xs = [w(1, 'doubles'), w(1, 'doubles') + 14, w(1, 'doubles') + 28];
  return (
    <>
      <Pill x={420} y={200} start={w(0, 'piece')} color={GRN} size={60}>one layer's piece</Pill>
      <Lbl x={960 + 20} y={200} start={w(0, 'multiply')} size={72} weight={900}>×</Lbl>
      <Pill x={1080} y={200} start={w(0, 'number')} color={VIO} size={60}>number of layers</Pill>
      <Lbl x={960} y={390} center start={w(1, 'each')} size={60} weight={800}>each fold in half</Lbl>
      {[0, 1, 2].map((i) => (
        <Pill key={i} x={560 + i * 280} y={490} start={xs[i]} color={VIO} size={64}>×2</Pill>
      ))}
      <Lbl x={960} y={620} center start={w(1, 'three')} size={64} weight={900}>3 folds</Lbl>
      <Pill x={960} y={720} center start={w(1, 'eight')} color={OK} size={64}>8 layers</Pill>
      <SignOffW start={at(scene, 2, 0.25)} text={"Next snow day, fold a paper square three times,\nsnip near the center, and peek inside!"} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-piece': SolPiece,
  'sol1-layers': SolLayers,
  'sol1-answer': SolAnswer,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the folded triangle, the cut, the corner piece falling out. No answer, no octagon.
export const Thumb: React.FC = () => {
  const s = 400, ox = 90, oy = 470;
  const P: [number, number] = [ox + 0.70 * s, oy], R: [number, number] = [ox + 0.46 * s, oy - 0.46 * s];
  const E: [number, number] = [ox + s, oy], K: [number, number] = [ox + s, oy - s];
  const ang = (Math.atan2(R[1] - P[1], R[0] - P[0]) * 180) / Math.PI;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Falls', <span key="u" style={{ color: RED }}>Out?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560" style={{ overflow: 'visible' }}>
        <Snow x={310} y={250} r={250} color={BLU} sw={14} opacity={0.14} />
        {[3, 2, 1].map((i) => (
          <polygon key={i} points={`${ox - 9 * i},${oy + 9 * i} ${E[0] - 9 * i},${E[1] + 9 * i} ${K[0] - 9 * i},${K[1] + 9 * i}`} fill="#fff" stroke="#b8bfce" strokeWidth={5} strokeLinejoin="round" />
        ))}
        <polygon points={`${ox},${oy} ${E[0]},${E[1]} ${K[0]},${K[1]}`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <g transform="translate(-30,34)">
          <polygon points={`${ox},${oy} ${P[0]},${P[1]} ${R[0]},${R[1]}`} fill="rgba(12,194,129,0.5)" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
        </g>
        <line x1={P[0]} y1={P[1]} x2={R[0]} y2={R[1]} stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <Scissors x={P[0] + 10} y={P[1] - 8} angle={ang} k={1.35} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
