import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import WORDS from './words.json';

export const SLUG = '2026-11-29-two-lifts-pass';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- maths helpers ----------
type P2 = [number, number];
/** floor and direction (+1 up, -1 down, 0 at a turn) of a lift of speed v in a shaft of height H at time t. */
const lift = (v: number, H: number, t: number): [number, number] => {
  const d = (v * t) % (2 * H);
  if (d < 1e-9) return [0, 0];
  if (Math.abs(d - H) < 1e-9) return [H, 0];
  return d < H ? [d, 1] : [2 * H - d, -1];
};

// ---------- the shaft (figure 1) ----------
const carY = (p: number) => 712 - p * 524;
const ArrowSvg: React.FC<{ x: number; y: number; len?: number; color: string; dir: 1 | -1; w?: number; o?: number }> = ({ x, y, len = 44, color, dir, w = 9, o = 1 }) => {
  // y = tail; the head is `len` above (dir 1) or below (dir -1)
  const hy = y - dir * len;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x} y1={y} x2={x} y2={hy} />
      <path d={`M ${x - 13} ${hy + dir * 15} L ${x} ${hy} L ${x + 13} ${hy + dir * 15}`} />
    </g>
  );
};
const SvgText: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; o?: number; children: React.ReactNode }> = ({ x, y, size = 60, color = C.ink, anchor = 'start', weight = 800, o = 1, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} fontFamily={NUNITO} opacity={o}>{children}</text>
  );

const Shaft: React.FC<{
  cx: number; cy: number; s: number; top: string; topAt?: number; botAt?: number;
  spA?: string; spAAt?: number; spB?: string; spBAt?: number; clock?: string; clockAt?: number;
  pA?: number; pB?: number; upAt?: number; glowAt?: number; turnAt?: number; turnEnd?: number;
}> = ({ cx, cy, s, top, topAt = INF, botAt = INF, spA, spAAt = INF, spB, spBAt = INF, clock, clockAt = INF, pA = 0, pB = 0, upAt = INF, glowAt = INF, turnAt = INF, turnEnd = INF }) => {
  const f = useCurrentFrame();
  const v = (a: number) => ease(f, a, 8);
  const glow = v(glowAt) * (0.55 + 0.45 * Math.sin(f / 4));
  const turn = ease(f, turnAt, 10) * (1 - ease(f, turnEnd, 10));
  const yA = carY(pA), yB = carY(pB);
  return (
    <g transform={`translate(${cx - 960 * s} ${cy - 480 * s}) scale(${s})`}>
      <rect x={860} y={180} width={200} height={600} rx={28} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={6} />
      <SvgText x={836} y={232} anchor="end" o={v(topAt)}>floor {top}</SvgText>
      <SvgText x={836} y={778} anchor="end" o={v(botAt)}>floor 0</SvgText>
      {glow > 0 && <>
        <rect x={874} y={yA - 6} width={82} height={72} rx={18} fill="none" stroke={GRN} strokeWidth={14} opacity={glow * 0.5} />
        <rect x={964} y={yB - 6} width={82} height={72} rx={18} fill="none" stroke={VIO} strokeWidth={14} opacity={glow * 0.5} />
      </>}
      <rect x={880} y={yA} width={70} height={60} rx={14} fill={GRN} />
      <rect x={970} y={yB} width={70} height={60} rx={14} fill={VIO} />
      <SvgText x={915} y={yA + 46} size={48} color="#fff" anchor="middle" weight={900}>A</SvgText>
      <SvgText x={1005} y={yB + 46} size={48} color="#fff" anchor="middle" weight={900}>B</SvgText>
      {v(upAt) > 0 && <>
        <ArrowSvg x={915} y={yA - 8} color={GRN} dir={1} o={v(upAt)} />
        <ArrowSvg x={1005} y={yB - 8} color={VIO} dir={1} o={v(upAt)} />
      </>}
      {spA && <SvgText x={838} y={497} size={64} color={GRN} anchor="end" o={v(spAAt)}>{spA}</SvgText>}
      {spB && <SvgText x={1082} y={497} size={64} color={VIO} o={v(spBAt)}>{spB}</SvgText>}
      {clock && v(clockAt) > 0 && (
        <g opacity={v(clockAt)}>
          <rect x={1092} y={188} width={238} height={92} rx={46} fill="#fff" stroke={C.line} strokeWidth={5} />
          <SvgText x={1211} y={254} size={64} anchor="middle" weight={900}>{clock}</SvgText>
        </g>
      )}
      {turn > 0 && <g opacity={turn} stroke={AMB} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 905 160 C 905 90 1015 90 1015 160" />
        <path d="M 995 142 L 1015 165 L 1037 142" />
        <path d="M 905 800 C 905 870 1015 870 1015 800" />
        <path d="M 883 818 L 905 795 L 925 818" />
      </g>}
    </g>
  );
};

// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A shaft has two lifts that move between {mk(g(0), 'floor 0 and floor 60')}, never stopping and {mk(g(1), 'turning around at once')} at the top and the bottom.{' '}
      <span style={{ color: GRN, fontWeight: 900 }}>Lift A</span> moves 4 floors per second and <span style={{ color: VIO, fontWeight: 900 }}>lift B</span> moves 5 floors per second.
      Both start at floor 0 at the same moment and go up. How many times in the first 100 seconds are the two lifts at {mk(g(2), 'the same floor')} while moving in {mk(g(3), 'opposite directions')}?
    </div>
  );
};
const CHOICES = ['5', '6', '7', '8', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = Math.min(1, f / Math.max(1, at(scene, 0, 1)));
  const pA = 0.45 * Math.sin(2 * Math.PI * u) ** 2;
  const pB = 0.7 * Math.sin(Math.PI * u) ** 2;
  const q = wf(scene, 0, 'pass each other');
  return (
    <>
      <Stage><Shaft cx={960} cy={500} s={0.95} top="60" topAt={0} botAt={0} pA={pA} pB={pB} /></Stage>
      <Chip x={1200} y={470} start={q} color={AMB} size={64}>↕ pass?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['five', 'six', 'seven', 'eight', 'nine'].map((w) => wf(scene, 4, w));
  const clockAt = wf(scene, 3, 'one hundred');
  return (
    <>
      <Stage>
        <Shaft cx={380} cy={500} s={0.75} top="60" topAt={0} botAt={0}
          spA="4 floors/s" spAAt={wf(scene, 1, 'four')} spB="5 floors/s" spBAt={wf(scene, 1, 'five')}
          clock="100 s" clockAt={clockAt} glowAt={wf(scene, 2, 'both start')} upAt={wf(scene, 2, 'both go up')}
          turnAt={wf(scene, 0, 'turning')} turnEnd={at(scene, 1)} />
      </Stage>
      <QCard x={720} y={150} w={1140} sz={46} m={[wf(scene, 0, 'between'), wf(scene, 0, 'turning around'), wf(scene, 3, 'same floor'), wf(scene, 3, 'opposite ways')]} />
      <ChoiceRow x={720} y={720} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cars = wf(scene, 0, 'meeting');
  const upAt = wf(scene, 0, 'goes up');
  const dnAt = wf(scene, 0, 'goes down');
  const barA = wf(scene, 1, 'from zero');
  const barB = wf(scene, 1, 'one hundred');
  const fill = interpolate(f, [barA + 6, barB + 10], [0, 1], clamp);
  return (
    <>
      <Label x={460} y={190} start={wf(scene, 0, 'we count')} size={72} weight={900}>What counts</Label>
      <Stage>
        <line x1={110} y1={640} x2={810} y2={640} stroke={MET} strokeWidth={6} strokeDasharray="16 14" opacity={ease(f, cars, 10)} />
        <g opacity={ease(f, cars, 10)}>
          <rect x={190} y={540} width={160} height={100} rx={20} fill={GRN} />
          <rect x={570} y={540} width={160} height={100} rx={20} fill={VIO} />
          <SvgText x={270} y={608} size={64} color="#fff" anchor="middle" weight={900}>A</SvgText>
          <SvgText x={650} y={608} size={64} color="#fff" anchor="middle" weight={900}>B</SvgText>
        </g>
        <ArrowSvg x={270} y={510} len={110} color={GRN} dir={1} w={14} o={ease(f, upAt, 8)} />
        <ArrowSvg x={650} y={400} len={110} color={VIO} dir={-1} w={14} o={ease(f, dnAt, 8)} />
        <rect x={960} y={520} width={800} height={44} rx={22} fill="#e8eaf1" />
        <rect x={960} y={520} width={800 * fill} height={44} rx={22} fill={GRN} />
      </Stage>
      <Chip x={460} y={720} center start={dnAt + 12} color={OK} size={64}>counts ✓</Chip>
      <Label x={1360} y={400} start={wf(scene, 1, 'watch the clock')} size={64} weight={900}>watch the clock</Label>
      <Label x={960} y={590} start={barA} size={64} center>0</Label>
      <Label x={1740} y={590} start={barB} size={64} center>100 s</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={160} />
    <ChoiceRow x={60} y={620} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- the zigzag graph (figure 2) ----------
const GX = (t: number) => 200 + 15 * t;
const GY = (fl: number) => 740 - 8 * fl;
const APTS: P2[] = [[0, 0], [15, 60], [30, 0], [45, 60], [60, 0], [75, 60], [90, 0], [100, 40]];
const BPTS: P2[] = [[0, 0], [12, 60], [24, 0], [36, 60], [48, 0], [60, 60], [72, 0], [84, 60], [96, 0], [100, 20]];
const AEXT: P2[] = [[100, 40], [105, 60], [110, 40]];
const BEXT: P2[] = [[100, 20], [108, 60], [110, 50]];
const clipPath = (pts: P2[], T: number) => {
  if (T <= 0) return '';
  const out: P2[] = [];
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][0] <= T) out.push(pts[i]);
    else {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      out.push([T, v0 + ((v1 - v0) * (T - t0)) / (t1 - t0)]);
      break;
    }
  }
  return 'M ' + out.map(([t, v]) => `${GX(t)} ${GY(v)}`).join(' L ');
};
const CROSS: P2[] = [40 / 3, 80 / 3, 40, 160 / 3, 200 / 3, 80, 280 / 3].map((t) => [t, lift(4, 60, t)[0]] as P2);
const CPX = (k: number): P2 => [GX(CROSS[k][0]), GY(CROSS[k][1])];
const GHOST: P2 = [GX(320 / 3), GY(lift(4, 60, 320 / 3)[0])];

const Graph: React.FC<{
  axesAt?: number; lt0?: number; lt100?: number; lf?: number; t15?: number; t30?: number; t12?: number;
  aT?: number; bT?: number; pulse?: [number, number]; ext?: number; ghostAt?: number;
}> = ({ axesAt = 0, lt0 = 0, lt100 = 0, lf = 0, t15 = INF, t30 = INF, t12 = INF, aT = 0, bT = 0, pulse, ext = INF, ghostAt = INF }) => {
  const f = useCurrentFrame();
  const ax = ease(f, axesAt, 24);
  const pl = pulse && f >= pulse[0] && f < pulse[1] ? 1 + 0.5 * Math.sin((f - pulse[0]) / 3) : 1;
  const e = ease(f, ext, 36);
  return (
    <Stage>
      <line x1={200} y1={740} x2={200 + 1540 * ax} y2={740} stroke={MET} strokeWidth={6} strokeLinecap="round" />
      <line x1={200} y1={740} x2={200} y2={740 - 520 * ax} stroke={MET} strokeWidth={6} strokeLinecap="round" />
      <SvgText x={200} y={206} size={48} color={C.muted} anchor="middle" o={ease(f, lf, 8)}>floor</SvgText>
      <SvgText x={182} y={756} size={52} anchor="end" o={ease(f, lf, 8)}>0</SvgText>
      <SvgText x={182} y={276} size={52} anchor="end" o={ease(f, lf, 8)}>60</SvgText>
      <SvgText x={950} y={800} size={48} color={C.muted} anchor="middle" o={ease(f, lt0, 8)}>time (seconds)</SvgText>
      <SvgText x={200} y={800} size={52} anchor="middle" o={ease(f, lt0, 8)}>0</SvgText>
      <SvgText x={1700} y={800} size={52} anchor="middle" o={ease(f, lt100, 8)}>100</SvgText>
      <line x1={1700} y1={740} x2={1700} y2={260} stroke={MET} strokeWidth={4} strokeDasharray="10 12" opacity={ease(f, lt100, 8) * 0.8} />
      <SvgText x={GX(15)} y={800} size={52} color={GRN} anchor="middle" o={ease(f, t15, 8)}>15</SvgText>
      <SvgText x={GX(30)} y={800} size={52} color={GRN} anchor="middle" o={ease(f, t30, 8)}>30</SvgText>
      <SvgText x={GX(12)} y={800} size={52} color={VIO} anchor="middle" o={ease(f, t12, 8)}>12</SvgText>
      {t12 < INF && <line x1={GX(12)} y1={740} x2={GX(12)} y2={GY(60)} stroke={VIO} strokeWidth={4} strokeDasharray="8 10" opacity={ease(f, t12, 8) * 0.7} />}
      {e > 0 && <>
        <path d={clipPath(AEXT, 100 + 10 * e)} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={0.6} />
        <path d={clipPath(BEXT, 100 + 10 * e)} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={0.6} />
      </>}
      {aT > 0 && <path d={clipPath(APTS, aT)} fill="none" stroke={GRN} strokeWidth={9 * pl} strokeLinecap="round" strokeLinejoin="round" />}
      {bT > 0 && <path d={clipPath(BPTS, bT)} fill="none" stroke={VIO} strokeWidth={9 * pl} strokeLinecap="round" strokeLinejoin="round" />}
      {f >= ghostAt && <circle cx={GHOST[0]} cy={GHOST[1]} r={40} fill="none" stroke={C.muted} strokeWidth={8} strokeDasharray="10 8" opacity={ease(f, ghostAt, 10)} />}
    </Stage>
  );
};

// ---------- sol1-graph ----------
const Sol1Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const t15 = wf(scene, 1, 'top at fifteen', 2), t30 = wf(scene, 1, 'zero at thirty', 2);
  const aT = interpolate(f, [wf(scene, 1, 'lift a takes'), t15 + 4, t30 + 4, t30 + 70], [0, 15, 30, 100], clamp);
  const bT = interpolate(f, [wf(scene, 2, 'lift b takes'), lineEnd(scene, 2)], [0, 100], clamp);
  return (
    <>
      <Graph axesAt={wf(scene, 0, 'graph both')} lf={wf(scene, 0, 'graph both') + 10} lt0={wf(scene, 0, 'from zero')} lt100={wf(scene, 0, 'one hundred')}
        t15={t15} t30={t30} aT={aT} bT={bT} pulse={[L3 + wf(scene, 3, 'exactly') - at(scene, 3), scene.frames]} />
      <EqSplit x={520} y={135} end={L3} parts={[[T`\dfrac{60}{4} =`, wf(scene, 1, 'sixty')], [T`15`, wf(scene, 1, 'fifteen seconds')]]} />
      <EqSplit x={1180} y={135} end={L3} parts={[[T`\dfrac{60}{5} =`, wf(scene, 2, 'sixty')], [T`12`, wf(scene, 2, 'twelve seconds')]]} />
      <Chip x={960} y={140} center start={wf(scene, 3, 'exactly')} color={AMB} size={54}>same floor = lines cross</Chip>
    </>
  );
};

// ---------- sol1-count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L5 = at(scene, 5);
  const end4 = lineEnd(scene, 4);
  const nums = sq(scene, 3, 'one two three four five six', 'time line');
  const sevenAt = wf(scene, 4, 'seven');
  const crossAt = wf(scene, 1, 'first crossing');
  const ring = (k: number, start: number) => (
    <circle cx={CPX(k)[0]} cy={CPX(k)[1]} r={48} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, start, 8)} transform={`rotate(0)`} />
  );
  return (
    <>
      <Graph axesAt={-100} lf={0} lt0={0} lt100={0} t12={wf(scene, 1, 'at twelve', 1)} aT={100} bT={100} ext={wf(scene, 5, 'next crossing')} ghostAt={wf(scene, 5, 'next crossing') + 36} />
      <ChoiceRow x={960} y={125} size={46} greenAt={sevenAt} />
      {/* L1: the start */}
      <Stage>
        <circle cx={200} cy={740} r={26} fill="none" stroke={MET} strokeWidth={7} opacity={ease(f, wf(scene, 0, 'time zero'), 8) * (1 - ease(f, L1 - 6, 8))} />
        <ArrowSvg x={236} y={700} len={60} color={GRN} dir={1} o={ease(f, wf(scene, 0, 'both go up'), 8) * (1 - ease(f, L1 - 6, 8))} />
        <ArrowSvg x={270} y={700} len={60} color={VIO} dir={1} o={ease(f, wf(scene, 0, 'both go up'), 8) * (1 - ease(f, L1 - 6, 8))} />
        {ring(0, crossAt)}
        {CROSS.slice(0, 7).map((_, k) => null)}
        {/* L3: arrows at crossing 1 */}
        <ArrowSvg x={CPX(0)[0] + 70} y={CPX(0)[1] - 6} len={60} color={GRN} dir={1} o={ease(f, wf(scene, 2, 'one line goes up'), 8) * (1 - ease(f, wf(scene, 3, 'number') - 6, 8))} />
        <ArrowSvg x={CPX(0)[0] + 120} y={CPX(0)[1] - 70} len={60} color={VIO} dir={-1} o={ease(f, wf(scene, 2, 'other goes down'), 8) * (1 - ease(f, wf(scene, 3, 'number') - 6, 8))} />
      </Stage>
      <Chip x={300} y={128} start={wf(scene, 0, 'same direction')} end={L1} color={MET} soft size={52}>same direction ✗</Chip>
      <Chip x={300} y={128} start={wf(scene, 1, 'heads down')} end={L2} color={VIO} soft size={52}>B ↓</Chip>
      <Chip x={520} y={128} start={wf(scene, 1, 'still climbing')} end={L2} color={GRN} soft size={52}>A ↑</Chip>
      {/* L4: numbered badges */}
      {nums.map((s, k) => <Badge2 key={k} x={CPX(k)[0]} y={CPX(k)[1]} n={k + 1} start={s} />)}
      <Badge2 x={CPX(6)[0]} y={CPX(6)[1]} n={7} start={sevenAt} big />
      <Chime start={end4} />
      <Chip x={300} y={128} start={wf(scene, 5, 'choice c')} color={OK} size={56}>Answer: C, 7</Chip>
      <AfterTag start={wf(scene, 5, 'after one hundred')} />
      {f < L5 && null}
    </>
  );
};
const AfterTag: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 1708, top: 360, width: 168, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `4px solid ${MET}`, borderRadius: 28, padding: '6px 8px', fontSize: 48, fontWeight: 800, lineHeight: 1.1, color: C.muted, opacity: ease(f, start, 8) }}>after<br />100 s</div>
  );
};
const Badge2: React.FC<{ x: number; y: number; n: number; start: number; big?: boolean }> = ({ x, y, n, start, big = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  const r = big ? 46 : 36;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: big ? OK : AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 60 : 50, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 4px 14px rgba(30,40,80,0.25)' }}>{n}</div>
  );
};

// ---------- the stadium loop (figure 3) ----------
const LR = 120, LTOP = 270, LBOT = 700, LSTR = LBOT - LTOP;
const LSEG = [(LR * Math.PI) / 2, LSTR, Math.PI * LR, LSTR, (LR * Math.PI) / 2];
const LTOT = LSEG.reduce((a, b) => a + b, 0);
/** point on the loop after lap fraction u, counter-clockwise (up the right side) from the bottom of the track. */
const loopPt = (u: number): P2 => {
  let s = (((u % 1) + 1) % 1) * LTOT;
  if (s < LSEG[0]) { const p = s / LR; return [960 + LR * Math.sin(p), LBOT + LR * Math.cos(p)]; }
  s -= LSEG[0];
  if (s < LSEG[1]) return [1080, LBOT - s];
  s -= LSEG[1];
  if (s < LSEG[2]) { const p = s / LR; return [960 + LR * Math.cos(p), LTOP - LR * Math.sin(p)]; }
  s -= LSEG[2];
  if (s < LSEG[3]) return [840, LTOP + s];
  s -= LSEG[3];
  const p = s / LR;
  return [960 - LR * Math.cos(p), LBOT + LR * Math.sin(p)];
};
const mirror = (p: P2): P2 => [1920 - p[0], p[1]];
const LOOP_CCW = 'M 960 820 A 120 120 0 0 0 1080 700 L 1080 270 A 120 120 0 0 0 840 270 L 840 700 A 120 120 0 0 0 960 820';
const LOOP_CW = 'M 960 820 A 120 120 0 0 1 840 700 L 840 270 A 120 120 0 0 1 1080 270 L 1080 700 A 120 120 0 0 1 960 820';

/** The track. `unfold` 0→1: the shaft's up trip slides right and its down trip slides left, then the two caps join them. */
const LoopTrack: React.FC<{ start: number; arrows?: boolean; shaftOnly?: boolean }> = ({ start, arrows = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 36);
  const pc = ease(f, start + 32, 24);
  if (f < start - 1) return null;
  const x1 = 960 + 120 * p, x2 = 960 - 120 * p;
  return (
    <Stage>
      <rect x={860} y={LTOP - 40} width={200} height={LSTR + 80} rx={28} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={6} opacity={(1 - p) * ease(f, start - 1, 4)} />
      <g stroke="#b7bfd3" strokeWidth={16} strokeLinecap="round" fill="none">
        <line x1={x1} y1={LTOP} x2={x1} y2={LBOT} />
        <line x1={x2} y1={LTOP} x2={x2} y2={LBOT} />
        <path d="M 1080 270 A 120 120 0 0 0 840 270" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pc} />
        <path d="M 1080 700 A 120 120 0 0 1 840 700" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pc} />
      </g>
      {(arrows || p > 0.2) && <>
        <ArrowSvg x={x1} y={LBOT - 130} len={90} color={GRN} dir={1} w={12} o={ease(f, start + 6, 10)} />
        <ArrowSvg x={x2} y={LTOP + 130} len={90} color={VIO} dir={-1} w={12} o={ease(f, start + 6, 10)} />
      </>}
    </Stage>
  );
};

const Dot: React.FC<{ p: P2; color: string; dashed?: boolean; o?: number; r?: number }> = ({ p, color, dashed = false, o = 1, r = 26 }) =>
  o <= 0 ? null : (
    <circle cx={p[0]} cy={p[1]} r={r} fill={dashed ? 'rgba(123,97,255,0.5)' : color} stroke={dashed ? color : '#fff'} strokeWidth={dashed ? 7 : 5} strokeDasharray={dashed ? '9 7' : undefined} opacity={o} />
  );

const Rings: React.FC<{ x: number; y: number; n: number; half?: boolean; cols: number; gap: number; fills: number[]; halfAt?: number; start: number; r?: number }> = ({ x, y, n, half = true, cols, gap, fills, halfAt = INF, start, r = 38 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {Array.from({ length: n + (half ? 1 : 0) }, (_, k) => {
        const cx = x + (k % cols) * gap, cy = y + Math.floor(k / cols) * gap;
        const isHalf = half && k === n;
        const fillP = isHalf ? ease(f, halfAt, 12) * 0.5 : ease(f, fills[k] ?? INF, 12);
        const circ = 2 * Math.PI * (r / 2);
        return (
          <g key={k} opacity={ease(f, start, 10)}>
            <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={8} />
            <circle cx={cx} cy={cy} r={r / 2} fill="none" stroke={isHalf ? AMB : OK} strokeWidth={r} strokeDasharray={`${circ * fillP} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`} />
            <circle cx={cx} cy={cy} r={r} fill="none" stroke={isHalf ? AMB : fillP > 0.5 ? OK : MET} strokeWidth={6} />
          </g>
        );
      })}
    </Stage>
  );
};

// ---------- sol2 ----------
const KAP = 5; // simulated seconds per real second
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const unfold = wf(scene, 0, 'unfold');
  const dots0 = wf(scene, 2, 'each lift');
  const flip = wf(scene, 4, 'flip');
  const sim = Math.max(0, (KAP * (f - dots0)) / 30);
  const uA = (4 * sim) / 120, uB = (5 * sim) / 120;
  const fp = ease(f, flip, 24);
  const pA = loopPt(uA), pB0 = loopPt(uB), pB1 = mirror(pB0);
  const pB: P2 = [pB0[0] + (pB1[0] - pB0[0]) * fp, pB0[1] + (pB1[1] - pB0[1]) * fp];
  const dotsOn = f >= dots0 && f < L(6);
  const L6 = L(6), L7 = L(7), L8 = L(8), L9 = L(9);
  // L6: first meeting drawn as two arcs from the start
  const run = wf(scene, 6, 'run apart');
  const q = ease(f, run, 44);
  const arcs = f >= wf(scene, 6, 'start together') && f < L7;
  // L5: the real lifts
  const miniAt = wf(scene, 5, 'real lifts');
  const [fa, da] = lift(4, 60, sim), [fb, db] = lift(5, 60, sim);
  const meet = Math.max(0, 1 - Math.abs(((sim / (40 / 3)) % 1 + 1.5) % 1 - 0.5) * (40 / 3) / KAP * 30 / 9);
  const mShow = f >= miniAt && f < L6;
  const my = (fl: number) => 640 - (fl / 60) * 340;
  const fills = sq(scene, 8, 'each full lap one meeting seven', undefined).slice(0, 0);
  void fills;
  const ringStart = wf(scene, 8, 'seven and a half');
  const fa0 = wf(scene, 8, 'each full lap'), fa1 = wf(scene, 8, 'seven again');
  const ringFills = Array.from({ length: 7 }, (_, k) => fa0 + Math.round(((fa1 - fa0) * k) / 7));
  const flipped = f >= flip + 20;
  return (
    <>
      <LoopTrack start={unfold} />
      <Stage>
        {/* labels on the track */}
        {arcs && <>
          <path d={LOOP_CCW} fill="none" stroke={GRN} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={`${0.444 * q} 2`} />
          <path d={LOOP_CW} fill="none" stroke={VIO} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={`${0.556 * q} 2`} opacity={0.75} />
        </>}
        {dotsOn && <>
          <Dot p={pA} color={GRN} />
          <Dot p={pB} color={VIO} o={1 - fp} />
          <Dot p={pB} color={VIO} dashed o={fp} />
        </>}
        {arcs && <>
          <Dot p={f < run ? loopPt(0) : loopPt(0.444 * q)} color={GRN} />
          <Dot p={f < run ? loopPt(0) : mirror(loopPt(0.556 * q))} color={VIO} dashed />
        </>}
        {/* L4 markers */}
        <g opacity={ease(f, L(3), 10) * (1 - ease(f, flip - 4, 10))}>
          <line x1={840} y1={LBOT - (40 / 60) * LSTR} x2={1080} y2={LBOT - (40 / 60) * LSTR} stroke={AMB} strokeWidth={7} strokeDasharray="12 10" opacity={ease(f, wf(scene, 3, 'eighty') + 10, 10)} />
          <circle cx={1080} cy={LBOT - (40 / 60) * LSTR} r={14} fill={AMB} opacity={ease(f, wf(scene, 3, 'forty'), 8)} />
          <circle cx={840} cy={LBOT - (40 / 60) * LSTR} r={14} fill={AMB} opacity={ease(f, wf(scene, 3, 'eighty'), 8)} />
        </g>
        {/* L8 mini shaft */}
        {mShow && <g opacity={ease(f, miniAt, 10)}>
          <rect x={1490} y={270} width={180} height={420} rx={26} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={5} />
          <rect x={1502} y={my(fa)} width={74} height={56} rx={12} fill={GRN} />
          <rect x={1584} y={my(fb)} width={74} height={56} rx={12} fill={VIO} />
          <SvgText x={1539} y={my(fa) + 43} size={48} color="#fff" anchor="middle" weight={900}>A</SvgText>
          <SvgText x={1621} y={my(fb) + 43} size={48} color="#fff" anchor="middle" weight={900}>B</SvgText>
          {da !== 0 && <ArrowSvg x={1539} y={da > 0 ? my(fa) - 6 : my(fa) + 62} len={36} color={GRN} dir={da > 0 ? 1 : -1} w={8} />}
          {db !== 0 && <ArrowSvg x={1621} y={db > 0 ? my(fb) - 6 : my(fb) + 62} len={36} color={VIO} dir={db > 0 ? 1 : -1} w={8} />}
        </g>}
      </Stage>
      {mShow && flipped && <Label x={1580} y={715} start={miniAt} size={52} color={AMB}>
        <span style={{ opacity: Math.min(1, 0.25 + 3 * meet) }}>same floor</span>
      </Label>}
      {/* L2: sixty up / sixty down, 120 around */}
      <Label x={1112} y={460} center={false} start={wf(scene, 1, 'sixty')} end={L(2)} size={52} color={GRN}>60 up</Label>
      <Label x={808} y={460} center={false} start={wf(scene, 1, 'sixty', 0, 0, 1)} end={L(2)} size={52} color={VIO}><span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>60 down</span></Label>
      <EqSplit x={1300} y={270} end={L(3)} parts={[[T`60 + 60 =`, wf(scene, 1, 'sixty floors up')], [T`120`, wf(scene, 1, 'one hundred twenty')]]} />
      <Chip x={1300} y={400} start={wf(scene, 1, 'floors around')} end={L(3)} color={GRN} size={52}>120 floors around</Chip>
      {/* L4 text */}
      <Label x={1112} y={LBOT - (40 / 60) * LSTR - 90} center={false} start={wf(scene, 3, 'forty')} end={flip - 4} size={52} color={AMB}>40</Label>
      <Label x={808} y={LBOT - (40 / 60) * LSTR - 90} center={false} start={wf(scene, 3, 'eighty')} end={flip - 4} size={52} color={AMB}><span style={{ position: 'absolute', right: 0 }}>80</span></Label>
      <Chip x={1300} y={400} start={wf(scene, 3, 'eighty') + 12} end={flip - 4} color={AMB} size={52}>same floor</Chip>
      {/* L5 */}
      <Chip x={1300} y={300} start={wf(scene, 4, 'mirror')} end={miniAt - 4} color={VIO} soft size={52}>mirror twin</Chip>
      {/* L7 */}
      <Chip x={1300} y={300} start={wf(scene, 6, 'full lap')} end={L7} color={GRN} soft size={52}>A + twin = a full lap</Chip>
      <EqSplit x={1300} y={250} end={L9} parts={[[T`4 + 5 =`, wf(scene, 7, 'four plus five')], [T`9`, wf(scene, 7, 'nine floors')], [W('floors/s'), wf(scene, 7, 'a second')]]} size={64} />
      <EqSplit x={1300} y={350} end={L9} parts={[[T`9 \times 100 =`, wf(scene, 7, 'one hundred')], [T`900`, wf(scene, 7, 'nine hundred')]]} />
      <EqSplit x={1300} y={470} end={L9} parts={[[T`\dfrac{900}{120} =`, wf(scene, 8, 'nine hundred')], [T`7\tfrac{1}{2}`, wf(scene, 8, 'seven and a half')]]} />
      <Win to={L9}><Rings x={140} y={430} n={7} cols={4} gap={150} fills={ringFills} halfAt={wf(scene, 8, 'a half')} start={ringStart} /></Win>
      <Chip x={1300} y={640} start={fa1} end={L9} color={OK} size={60}>7 meetings</Chip>
      {/* L10 */}
      <Chip x={1300} y={300} start={wf(scene, 9, 'when would')} color={GRN} size={56}>When to use it</Chip>
      <Label x={1300} y={420} center={false} w={560} start={wf(scene, 9, 'too many')} size={56} weight={900}>too many zigzags to draw</Label>
    </>
  );
};

// ---------- traps ----------
const Dim: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.65 * ease(f, from, 10) }}>{children}</div>;
};
const Head: React.FC<{ x: number; y: number; start: number; letter: string; value: string }> = ({ x, y, start, letter, value }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x + 34, top: y + 10, fontSize: 72, fontWeight: 900, color: RED, opacity: ease(f, start, 8), lineHeight: 1.1 }}>{letter} <span style={{ color: C.ink }}>·</span> {value}</div>;
};
const CW = 880, CH = 340;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const D = [60, 140], E = [980, 140], B = [60, 490], A = [980, 490];
  const L3 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6);
  const badges = sq(scene, 5, 'seven crossings', undefined);
  void badges;
  const b0 = wf(scene, 5, 'seven crossings');
  const gap0 = wf(scene, 5, 'six gaps', 0, 0, 0);
  const bx = (k: number) => B[0] + 80 + 118 * k;
  const by = B[1] + 170;
  const barP = interpolate(f, [wf(scene, 6, 'six hundred'), wf(scene, 6, 'six hundred') + 24], [0, 1], clamp);
  return (
    <>
      {/* D */}
      <Dim from={L3}>
        <Card x={D[0]} y={D[1]} w={CW} h={CH} start={0} />
        <Head x={D[0]} y={D[1]} start={wf(scene, 0, 'eight')} letter="D" value="8" />
        <Stage>
          <circle cx={D[0] + 70} cy={D[1] + 128} r={28} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, wf(scene, 0, 'the start'), 8)} />
          <ArrowSvg x={D[0] + 56} y={D[1] + 128} len={26} color={GRN} dir={1} w={8} o={ease(f, wf(scene, 1, 'both lifts go up'), 8)} />
          <ArrowSvg x={D[0] + 84} y={D[1] + 128} len={26} color={VIO} dir={1} w={8} o={ease(f, wf(scene, 1, 'both lifts go up'), 8)} />
        </Stage>
        <Label x={D[0] + 130} y={D[1] + 90} center={false} size={56} start={wf(scene, 0, 'the start')} weight={900}>+ start?</Label>
        <Label x={D[0] + 410} y={D[1] + 94} center={false} size={50} color={RED} start={wf(scene, 1, 'same direction')}>same direction ✗</Label>
        <EqSplit x={D[0] + 34} y={D[1] + 160} parts={[[T`7\tfrac{1}{2} \to 8?`, wf(scene, 2, 'seven and a half')]]} />
        <Strike x={D[0] + 210} y={D[1] + 196} w={140} start={wf(scene, 2, 'half a lap')} />
        <Label x={D[0] + 34} y={D[1] + 262} center={false} size={50} color={RED} start={wf(scene, 2, 'half a lap')}>half a lap isn't a meeting</Label>
      </Dim>
      {/* E */}
      <Dim from={L5}>
        <Card x={E[0]} y={E[1]} w={CW} h={CH} start={L3} />
        <Head x={E[0]} y={E[1]} start={wf(scene, 3, 'nine')} letter="E" value="9" />
        <EqSplit x={E[0] + 34} y={E[1] + 110} parts={[[T`4 + 5 =`, wf(scene, 3, 'four plus five')], [T`9`, wf(scene, 3, 'combined')], [W('floors per second'), wf(scene, 3, 'speed')]]} size={64} />
        <Label x={E[0] + 34} y={E[1] + 195} center={false} size={50} color={RED} start={wf(scene, 3, 'a speed')}>a speed, not a count</Label>
        <EqSplit x={E[0] + 34} y={E[1] + 240} parts={[[T`9 \times 120 =`, wf(scene, 4, 'nine laps')], [T`1080`, wf(scene, 4, 'thousand eighty', 1)], [T`> 900`, wf(scene, 4, 'nine hundred')]]} size={58} />
      </Dim>
      {/* B */}
      <Dim from={L6}>
        <Card x={B[0]} y={B[1]} w={CW} h={CH} start={L5} />
        <Head x={B[0]} y={B[1]} start={wf(scene, 5, 'six')} letter="B" value="6" />
        {Array.from({ length: 7 }, (_, k) => {
          const s = b0 + 4 * k;
          return f < s ? null : (
            <div key={k} style={{ position: 'absolute', left: bx(k) - 34, top: by - 34, width: 68, height: 68, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s)})` }}>{k + 1}</div>
          );
        })}
        <Stage>
          {Array.from({ length: 6 }, (_, k) => {
            const s = gap0 + 5 * k;
            const x0 = bx(k) + 6, x1 = bx(k + 1) - 6, y = by + 52;
            return <path key={k} d={`M ${x0} ${y - 14} L ${x0} ${y} L ${x1} ${y} L ${x1} ${y - 14}`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, s, 8)} />;
          })}
        </Stage>
        <EqSplit x={B[0] + 34} y={B[1] + 255} parts={[[W('7 crossings,'), b0], [W('6 gaps'), gap0]]} size={64} color={RED} />
      </Dim>
      {/* A */}
      <Dim from={INF}>
        <Card x={A[0]} y={A[1]} w={CW} h={CH} start={L6} />
        <Head x={A[0]} y={A[1]} start={wf(scene, 6, 'five')} letter="A" value="5" />
        <EqSplit x={A[0] + 34} y={A[1] + 105} parts={[[T`5 \times 120 =`, wf(scene, 6, 'five laps')], [T`600`, wf(scene, 6, 'six hundred')]]} />
        <Stage>
          <rect x={A[0] + 34} y={A[1] + 215} width={760} height={40} rx={20} fill="#e8eaf1" opacity={ease(f, wf(scene, 6, 'six hundred'), 8)} />
          <rect x={A[0] + 34} y={A[1] + 215} width={760 * (600 / 900) * barP} height={40} rx={20} fill={RED} />
        </Stage>
        <Label x={A[0] + 34 + 760 * (600 / 900)} y={A[1] + 268} size={52} color={RED} start={wf(scene, 6, 'six hundred')}>600</Label>
        <Label x={A[0] + 794} y={A[1] + 268} size={52} start={wf(scene, 6, 'nine hundred')}>900</Label>
      </Dim>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Stage>
        <Shaft cx={960} cy={500} s={0.95} top="50" topAt={wf(scene, 0, 'fifty')} botAt={wf(scene, 0, 'zero')}
          spA="2 floors/s" spAAt={wf(scene, 0, 'two')} spB="3 floors/s" spBAt={wf(scene, 0, 'three')}
          clock="90 s" clockAt={wf(scene, 1, 'ninety')} upAt={wf(scene, 1, 'both start up')} />
      </Stage>
      <Chip x={1560} y={640} center start={wf(scene, 1, 'how many')} color={GRN} size={56}>How many passes?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Stage><Shaft cx={640} cy={490} s={0.85} top="50" topAt={0} botAt={0} spA="2 floors/s" spAAt={0} spB="3 floors/s" spBAt={0} clock="90 s" clockAt={0} upAt={0} /></Stage>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const unfold = wf(scene, 0, 'unfold');
  const d0 = L(1);
  const sim = Math.max(0, (8.3333 * (f - d0)) / 30);
  const pA = loopPt((2 * sim) / 100), pT = mirror(loopPt((3 * sim) / 100));
  const end = lineEnd(scene, 4);
  const rf0 = wf(scene, 3, 'full laps');
  const ringFills = [0, 1, 2, 3].map((k) => rf0 + 10 * k);
  return (
    <>
      <LoopTrack start={unfold} />
      <Stage>
        {f >= d0 && <>
          <Dot p={pA} color={GRN} />
          <Dot p={pT} color={VIO} dashed />
        </>}
      </Stage>
      <EqSplit x={1300} y={200} parts={[[T`50 + 50 =`, wf(scene, 0, 'fifty floors up')], [T`100`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={1300} y={300} parts={[[T`2 + 3 =`, wf(scene, 1, 'two plus three')], [T`5`, wf(scene, 1, 'five floors')], [W('floors/s'), wf(scene, 1, 'a second')]]} size={64} />
      <EqSplit x={1300} y={400} parts={[[T`5 \times 90 =`, wf(scene, 2, 'five times')], [T`450`, wf(scene, 2, 'four hundred fifty')]]} />
      <EqSplit x={1300} y={500} parts={[[T`\dfrac{450}{100} =`, wf(scene, 3, 'four hundred fifty')], [T`4\tfrac{1}{2}`, wf(scene, 3, 'four and a half')]]} />
      <Rings x={1340} y={730} n={4} cols={5} gap={100} fills={ringFills} halfAt={wf(scene, 3, 'a half')} start={wf(scene, 3, 'four and a half')} r={34} />
      <Chip x={130} y={420} start={wf(scene, 4, 'four')} color={OK} size={84}>4 passes</Chip>
      <Confetti x={460} y={440} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const a = wf(scene, 0, 'unfold');
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'big idea')} end={L2} size={72} weight={900}>Unfold a back-and-forth ride</Label>
      <Label x={960} y={290} start={wf(scene, 0, 'loop twice')} end={L2} size={60} weight={800} color={GRN}>into a loop twice the length of the trip</Label>
      <Stage>
        <g opacity={ease(f, a, 12) * (1 - ease(f, L2 - 6, 6))}>
          <rect x={560} y={430} width={110} height={330} rx={22} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={6} />
          <ArrowSvg x={590} y={650} len={140} color={GRN} dir={1} w={11} />
          <ArrowSvg x={640} y={540} len={140} color={VIO} dir={-1} w={11} />
          <path d="M 790 595 L 900 595 M 872 565 L 904 595 L 872 625" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(900 420) scale(0.46 0.5)" opacity={ease(f, a + 20, 12)}>
            <path d="M 960 820 A 120 120 0 0 0 1080 700 L 1080 270 A 120 120 0 0 0 840 270 L 840 700 A 120 120 0 0 0 960 820 Z" transform="translate(-840 -150)" fill="none" stroke="#b7bfd3" strokeWidth={28} strokeLinejoin="round" />
          </g>
        </g>
      </Stage>
      <Label x={960} y={220} start={wf(scene, 1, 'starting together')} end={L3 + 400} size={72} weight={900} color={GRN}>Start together at the bottom</Label>
      <Label x={960} y={340} start={wf(scene, 1, 'they pass')} end={L3 + 400} size={58} weight={800}>they pass each time their distances</Label>
      <Label x={960} y={420} start={wf(scene, 1, 'add up')} end={L3 + 400} size={58} weight={800}>add up to one more lap</Label>
      <Chip x={960} y={620} center start={wf(scene, 1, 'one more lap')} end={L3 + 400} color={VIO} soft size={62}>distances = one more lap</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you on the next floor!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-graph': Sol1Graph,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the shaft, car A going up, car B going down, a "?" between. No answer, no graph.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Up, Down…', <span key="u" style={{ color: RED }}>Cross?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <rect x={170} y={10} width={300} height={620} rx={44} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={8} />
      <rect x={196} y={480} width={118} height={100} rx={22} fill={GRN} />
      <rect x={326} y={130} width={118} height={100} rx={22} fill={VIO} />
      <text x={255} y={552} fontSize={78} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={NUNITO}>4</text>
      <text x={385} y={202} fontSize={78} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={NUNITO}>5</text>
      <ArrowSvg x={255} y={465} len={80} color={GRN} dir={1} w={20} />
      <ArrowSvg x={385} y={245} len={80} color={VIO} dir={-1} w={20} />
      <circle cx={320} cy={355} r={46} fill={AMB} />
      <text x={320} y={386} fontSize={82} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily={NUNITO}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
