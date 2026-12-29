import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nesting-doll-paint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const DOLLC = [GRN, VIO, AMB];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not there. */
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
/** Parts on one baseline, each in at its own frame (and out at its optional end). Strings are KaTeX. */
type Part = [string | React.ReactNode, number, number?];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, e = INF], i) => {
        if (f < s || f >= e) return null;
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 24, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Curved arrow from (x1,y1) down onto (x2,y2); the label sits above the arc. */
const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; H: number; start: number; color: string; end?: number; label?: React.ReactNode; lstart?: number; dur?: number }> = ({
  x1, y1, x2, y2, H, start, color, end = INF, label, lstart, dur = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const mx = (x1 + x2) / 2;
  const cy = Math.min(y1, y2) - H;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y1} Q ${mx} ${cy} ${x2} ${y2}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
        {p > 0.92 && <polygon points={`${x2},${y2 + 2} ${x2 - 13},${y2 - 20} ${x2 + 13},${y2 - 20}`} fill={color} />}
      </svg>
      {label && lstart !== undefined && <Label x={mx} y={0.25 * y1 + 0.5 * cy + 0.25 * y2 - 78} start={lstart} size={52} color={color}>{label}</Label>}
    </div>
  );
};

// ---------- the nesting doll (drawn once, scaled) ----------
const Doll: React.FC<{ x: number; base: number; h: number; color: string; start?: number; end?: number; lit?: number; paint?: number; id?: string; ring?: number }> = ({
  x, base, h, color, start = 0, end = INF, lit = 0, paint = 0, id = 'd', ring = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = h / 150;
  const a = ease(f, start, 10) * (0.45 + 0.55 * ease(f, lit, 8)) * (1 - ease(f, end - 7, 7));
  const body = 'M 10 148 C -2 110 6 82 22 70 L 78 70 C 94 82 102 110 90 148 Z';
  const shape = (fill: string, fo: number, key: string) => (
    <g key={key} opacity={fo}>
      <path d={body} fill={fill} />
      <circle cx={50} cy={38} r={32} fill={fill} />
    </g>
  );
  const rp = f >= ring ? Math.sin(Math.min(1, (f - ring) / 30) * Math.PI) : 0;
  return (
    <div style={{ position: 'absolute', left: x - 50 * s, top: base - h, width: 100 * s, height: h, opacity: a }}>
      <svg width={100 * s} height={h} viewBox="0 0 100 150" style={{ overflow: 'visible' }}>
        <defs>
          <clipPath id={`clip-${id}`}><rect x={-10} y={150 - 160 * paint} width={120} height={160 * paint} /></clipPath>
        </defs>
        {rp > 0 && (
          <g fill="none" stroke={VIO} strokeWidth={14} strokeLinejoin="round" opacity={rp}>
            <path d={body} />
            <circle cx={50} cy={38} r={32} />
          </g>
        )}
        {shape(color, 0.22, 'a')}
        {paint > 0 && <g clipPath={`url(#clip-${id})`}>{shape(color, 1, 'b')}</g>}
        <path d={body} fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={50} cy={38} r={32} fill="none" stroke={color} strokeWidth={4} />
        <rect x={20} y={62} width={60} height={14} rx={7} fill={color} />
        <circle cx={40} cy={36} r={3.5} fill={INK} />
        <circle cx={60} cy={36} r={3.5} fill={INK} />
        <path d="M 44 48 Q 50 53 56 48" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={50} cy={112} r={17} fill="#fff" fillOpacity={0.85} stroke={color} strokeWidth={3} />
      </svg>
    </div>
  );
};

const Lantern: React.FC<{ x: number; base: number; h: number; color: string; start?: number; end?: number }> = ({ x, base, h, color, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = h / 100;
  return (
    <div style={{ position: 'absolute', left: x - 30 * s, top: base - h, width: 60 * s, height: h, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={60 * s} height={h} viewBox="0 0 60 100" style={{ overflow: 'visible' }}>
        <rect x={6} y={14} width={48} height={72} rx={24} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={4} />
        <path d="M 30 14 Q 14 50 30 86 M 30 14 Q 46 50 30 86" fill="none" stroke={color} strokeWidth={3} />
        <rect x={16} y={6} width={28} height={10} rx={3} fill={color} />
        <rect x={16} y={84} width={28} height={10} rx={3} fill={color} />
        <path d="M 30 94 L 30 100" stroke={color} strokeWidth={4} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A set of nesting dolls all have the same shape. Each doll is {mk(m1, '2/3 as tall')} as the next larger doll. It takes {mk(m2, '81\u00a0mL of paint')} to cover the outside of the largest doll. How many mL does it take to cover the {mk(m3, 'third\u2011largest doll')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['16', '24', '27', '36', '54'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the pre-pause row of dolls (off scale on purpose: 100 : 85 : 72) ----------
const PH = [270, 230, 194];
const PX = [1160, 1475, 1750];
const PB = 830;
const NOTE = 'Dolls not drawn to scale';
const PreDolls: React.FC<{ s: number[]; lit?: number[]; ring?: number }> = ({ s, lit = [0, 0, 0], ring = INF }) => (
  <>
    {PH.map((h, i) => <Doll key={i} id={`p${i}`} x={PX[i]} base={PB} h={h} color={DOLLC[i]} start={s[i]} lit={lit[i]} ring={i === 2 ? ring : INF} />)}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const H = [330, 280, 238];
  const X = [620, 1000, 1330];
  const tPaint = wf(scene, 0, 'painted');
  return (
    <>
      {H.map((h, i) => (
        <Doll key={i} id={`i${i}`} x={X[i]} base={830} h={h} color={DOLLC[i]} start={2 + i * 4} paint={i === 0 ? ease(f, tPaint - 4, 32) : 0} />
      ))}
      <Label x={X[2]} y={830 - H[2] - 150} start={wf(scene, 0, 'smaller')} size={120} weight={900} color={VIO}>?</Label>
      <Label x={960} y={160} start={wf(scene, 0, 'how much paint')} size={60} color={INK}>How much paint?</Label>
      <Label x={1660} y={770} start={2} size={48} color={C.muted}>not to scale</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['sixteen', 'twenty four', 'twenty seven', 'thirty six', 'fifty four'].map((w) => wf(scene, 5, w));
  const t2 = wf(scene, 2, 'two over three');
  const t81 = wf(scene, 3, 'eighty one');
  const t3 = wf(scene, 4, 'third largest');
  return (
    <>
      <QCard w={1800} sz={48} m1={t2} m2={t81} m3={t3} />
      <ChoiceRow x={60} y={400} size={48} pulses={pulses} />
      <PreDolls s={[0, 0, 0]} />
      <Label x={60} y={520} center={false} start={0} size={48} color={C.muted}>{NOTE}</Label>
      <Label x={1324} y={690} start={t2} size={52} color={VIO}>×2/3</Label>
      <Label x={1618} y={720} start={wf(scene, 2, 'next larger')} size={52} color={VIO}>×2/3</Label>
      <Chip x={PX[0]} y={PB - PH[0] - 90} center start={t81} color={INK} soft size={50}>81 mL</Chip>
      <Chip x={PX[2]} y={PB - PH[2] - 90} center start={t3} color={VIO} soft size={50}>? mL</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tThird = wf(scene, 0, 'third in line');
  const tOne = wf(scene, 0, 'largest doll', 0);
  const tTwo = wf(scene, 0, 'doll as', 1);
  const tThree = wf(scene, 0, 'number one', 1);
  return (
    <>
      <QCard w={1800} sz={48} m3={0} />
      <ChoiceRow x={60} y={400} size={48} />
      <PreDolls s={[0, 0, 0]} lit={[0, 0, 0]} ring={tThird} />
      <Label x={60} y={520} center={false} start={0} size={48} color={C.muted}>{NOTE}</Label>
      <Label x={1324} y={690} start={0} size={52} color={VIO}>×2/3</Label>
      <Label x={1618} y={720} start={0} size={52} color={VIO}>×2/3</Label>
      <Chip x={PX[0]} y={PB - PH[0] - 90} center start={0} color={INK} soft size={50}>81 mL</Chip>
      <Chip x={PX[2]} y={PB - PH[2] - 90} center start={0} color={VIO} soft size={50}>? mL</Chip>
      <Dot x={PX[0]} y={PB - 68} value="1" start={tOne} color={GRN} size={84} />
      <Dot x={PX[1]} y={PB - 58} value="2" start={tTwo} color={VIO} size={84} />
      <Dot x={PX[2]} y={PB - 48} value="3" start={tThree} color={AMB} size={84} />
      <Label x={60} y={620} center={false} start={wf(scene, 1, 'heights')} size={60} color={VIO}>height × 2/3</Label>
      <Label x={60} y={700} center={false} start={wf(scene, 1, 'paint')} size={60} color={INK}>paint × ?</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={520} size={48} />
    {[190, 162, 137].map((h, i) => <Doll key={i} id={`q${i}`} x={[150, 360, 530][i]} base={830} h={h} color={DOLLC[i]} />)}
    <Label x={700} y={640} center={false} start={0} size={48} color={INK}>Largest: 81 mL</Label>
    <Label x={700} y={700} center={false} start={0} size={48} color={VIO}>Third-largest: ? mL</Label>
    <Label x={700} y={760} center={false} start={0} size={48} color={C.muted}>{NOTE}</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: patches ----------
/** An n×n patch of little squares; the cells count up one by one from `cstart`. */
const Grid: React.FC<{ n: number; x: number; y: number; cell: number; start: number; lines: number; cstart: number; cstep: number; color: string; end?: number }> = ({ n, x, y, cell, start, lines, cstart, cstep, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const L = n * cell;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: L, height: L, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n * n }, (_, k) => {
        const r = Math.floor(k / n), c = k % n;
        const on = f >= cstart + k * cstep;
        return (
          <div key={k} style={{ position: 'absolute', left: c * cell, top: r * cell, width: cell, height: cell, boxSizing: 'border-box', border: f >= lines ? `4px solid ${color}` : 'none', background: on ? `${color}33` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color }}>
            {on ? k + 1 : ''}
          </div>
        );
      })}
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', border: `8px solid ${color}`, borderRadius: 6 }} />
    </div>
  );
};
const D1 = { x: 300, h: 450 };
const D2 = { x: 620, h: 300 };
const SolPatch: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tZoom = wf(scene, 0, 'zoom');
  const tPatch = wf(scene, 0, 'tiny');
  const tSplit = wf(scene, 1, 'three', 0);
  const t3 = wf(scene, 1, 'three by three');
  const tNine = wf(scene, 1, 'nine');
  const tNext = wf(scene, 2, 'next');
  const tTwoThirds = wf(scene, 2, 'two over three');
  const tSame = wf(scene, 3, 'same patch');
  const tW = wf(scene, 3, 'two little squares wide');
  const tH = wf(scene, 3, 'two tall');
  const tThat = wf(scene, 3, "that's");
  const tFour = wf(scene, 3, 'four');
  const px1 = D1.x + 50, py1 = 830 - 170;
  const px2 = D2.x + 33, py2 = 830 - 113;
  return (
    <>
      <Doll id="s1" x={D1.x} base={830} h={D1.h} color={GRN} start={0} />
      <Doll id="s2" x={D2.x} base={830} h={D2.h} color={VIO} start={tNext} />
      {/* patch squares on the dolls, then the magnifier */}
      <Win from={tPatch} to={INF}>
        <div style={{ position: 'absolute', left: px1 - 30, top: py1 - 30, width: 60, height: 60, background: GRN, borderRadius: 6, boxShadow: '0 0 0 6px rgba(12,194,129,0.3)' }} />
      </Win>
      <Win from={tSame} to={INF}>
        <div style={{ position: 'absolute', left: px2 - 20, top: py2 - 20, width: 40, height: 40, background: VIO, borderRadius: 5, boxShadow: '0 0 0 5px rgba(123,97,255,0.3)' }} />
      </Win>
      <Win from={tZoom} to={L[2]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={px1} cy={py1} r={64} fill="none" stroke={INK} strokeWidth={10} />
          <line x1={px1 + 45} y1={py1 + 45} x2={px1 + 100} y2={py1 + 100} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <line x1={px1 + 62} y1={py1 - 20} x2={780} y2={420} stroke={GRN} strokeWidth={5} strokeDasharray="12 10" />
        </svg>
      </Win>
      {/* panel A: 3 by 3 */}
      <Grid n={3} x={800} y={220} cell={100} start={L[1]} lines={tSplit} cstart={t3 + 4} cstep={13} color={GRN} />
      <Label x={950} y={140} start={tSplit} size={56} color={GRN}>3</Label>
      <Label x={742} y={340} start={tSplit + 6} size={56} color={GRN}>3</Label>
      <EqSplit x={800} y={540} parts={[[T`3 \times 3 =`, t3], [T`9`, tNine]]} size={64} lastColor={GRN} />
      {/* arrow x 2/3 */}
      <Arc x1={1130} y1={360} x2={1370} y2={360} H={90} start={tTwoThirds} color={VIO} label={W('× 2/3')} lstart={tTwoThirds + 4} />
      {/* panel B: 2 by 2 of the same little squares */}
      <Grid n={2} x={1400} y={220} cell={100} start={tSame} lines={tSame + 8} cstart={tThat} cstep={5} color={VIO} />
      <Label x={1500} y={140} start={tW} size={56} color={VIO}>2</Label>
      <Label x={1640} y={280} start={tH} size={56} color={VIO}>2</Label>
      <EqSplit x={1400} y={450} parts={[[T`2 \times 2 =`, tThat], [T`4`, tFour]]} size={64} lastColor={VIO} />
      {/* 9 -> 4, paint x 4/9 */}
      <EqSplit x={800} y={650} parts={[[T`9`, L[4]], [T`\to`, wf(scene, 4, 'became')], [T`4`, wf(scene, 4, 'four')]]} size={64} />
      <Chip x={1080} y={645} start={wf(scene, 4, 'four over nine')} color={INK} soft size={56}>paint × 4/9</Chip>
    </>
  );
};

// ---------- solution 1: down the line ----------
const SX = [200, 610, 960];
const SH = [450, 300, 200];
const SolSteps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const t81 = wf(scene, 0, 'eighty one');
  const tIs9 = wf(scene, 1, 'is nine', 1);
  const t94 = wf(scene, 1, 'nine times four');
  const t36 = wf(scene, 1, 'thirty six');
  const u36 = wf(scene, 2, 'thirty six');
  const u4 = wf(scene, 2, 'is four', 1);
  const u44 = wf(scene, 2, 'four times four');
  const uQ = wf(scene, 2, 'four times four is', 3);
  const v16 = wf(scene, 3, 'sixteen');
  return (
    <>
      {SH.map((h, i) => <Doll key={i} id={`t${i}`} x={SX[i]} base={830} h={h} color={DOLLC[i]} lit={[0, L[1], L[2]][i]} />)}
      <Chip x={SX[0]} y={830 - SH[0] - 95} center start={t81} color={INK} soft size={50}>81 mL</Chip>
      <Chip x={SX[1]} y={830 - SH[1] - 95} center start={t36} color={INK} soft size={50}>36 mL</Chip>
      <Chip x={SX[2]} y={830 - SH[2] - 95} center start={u4} color={VIO} soft size={50} end={v16}>? mL</Chip>
      <Chip x={SX[2]} y={830 - SH[2] - 95} center start={v16} color={OK} size={50}>16 mL</Chip>
      <Arc x1={320} y1={330} x2={SX[1]} y2={425} H={40} start={wf(scene, 1, 'second')} color={VIO} label={W('× 4/9')} lstart={wf(scene, 1, 'second') + 4} />
      <Arc x1={730} y1={480} x2={SX[2]} y2={525} H={60} start={wf(scene, 2, 'one more step')} color={VIO} label={W('× 4/9')} lstart={wf(scene, 2, 'one more step') + 4} />
      <EqSplit x={1180} y={270} parts={[[T`81 \div 9 =`, wf(scene, 1, 'divided by nine', 2)], [T`9`, tIs9]]} size={64} />
      <EqSplit x={1180} y={380} parts={[[T`9 \times 4 =`, t94], [T`36`, t36]]} size={64} />
      <EqSplit x={1180} y={520} parts={[[T`36 \div 9 =`, wf(scene, 2, 'divided by nine', 2)], [T`4`, u4]]} size={64} />
      <EqSplit x={1180} y={630} parts={[[T`4 \times 4 =`, u44], [T`?`, uQ, v16], [T`16`, v16]]} size={64} lastColor={OK} />
      <Badge x={1700} y={420} value="A" start={wf(scene, 3, 'choice a')} size={200} />
      <Confetti x={1700} y={420} start={wf(scene, 3, 'choice a')} seed={4} />
      <Chime start={v16 + 6} />
    </>
  );
};

// ---------- solution 2: heights first ----------
const BX = [200, 400, 600];
const BH = [450, 300, 200];
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tTwo = wf(scene, 1, 'two steps');
  const tTT = wf(scene, 1, 'two over three');
  const tIt = wf(scene, 1, 'itself');
  const t22 = wf(scene, 2, 'two times two');
  const t49 = wf(scene, 2, 'four over nine');
  const t99 = wf(scene, 3, 'four over nine');
  const t1681 = wf(scene, 3, 'sixteen over eighty one');
  const bar = (i: number, start: number) => (
    <Win key={i} from={start} to={INF}>
      <div style={{ position: 'absolute', left: BX[i] - 45, top: 830 - BH[i], width: 90, height: BH[i], background: `${DOLLC[i]}55`, border: `6px solid ${DOLLC[i]}`, borderRadius: 16, boxSizing: 'border-box' }} />
    </Win>
  );
  return (
    <>
      {bar(0, 0)}
      {bar(1, tTwo)}
      {bar(2, wf(scene, 0, 'third'))}
      <Label x={BX[2] + 130} y={695} start={wf(scene, 0, 'height')} end={t49} size={64} weight={900} color={AMB}>?</Label>
      <Arc x1={BX[0]} y1={368} x2={BX[1]} y2={518} H={80} start={tTwo} color={VIO} label={W('× 2/3')} lstart={tTT} />
      <Arc x1={BX[1]} y1={518} x2={BX[2]} y2={618} H={80} start={tTwo + 9} color={VIO} label={W('× 2/3')} lstart={tIt} />
      <EqSplit x={1000} y={125} size={56} parts={[
        [T`\dfrac{2}{3}`, tTT], [T`\times \dfrac{2}{3}`, tIt],
        [T`= \dfrac{2 \times 2}{3 \times 3}`, t22], [T`= \dfrac{4}{9}`, t49],
      ]} />
      <Chip x={BX[2] + 65} y={695} start={t49} color={AMB} size={50}>4/9 as tall</Chip>
      <Chip x={1400} y={355} start={wf(scene, 3, 'width')} color={VIO} soft size={50}>width</Chip>
      <Chip x={1625} y={355} start={wf(scene, 3, 'height')} color={VIO} soft size={50}>height</Chip>
      <EqSplit x={1000} y={330} size={56} parts={[[T`\dfrac{4}{9} \times \dfrac{4}{9}`, t99], [T`= \dfrac{16}{81}`, t1681]]} />
      <EqSplit x={1000} y={535} size={56} parts={[
        [T`\dfrac{16}{81}`, L[4]], [T`\times 81`, wf(scene, 4, 'eighty one', 0, 0, 1)], [T`= 16`, wf(scene, 4, 'is sixteen', 1)],
      ]} lastColor={OK} />
      <Dot x={1500} y={605} value="✓" start={wf(scene, 4, 'answers match')} color={OK} size={110} />
      <Card x={1000} y={730} w={840} h={100} start={wf(scene, 5, 'many steps')} color={VIO} />
      <Label x={1040} y={746} center={false} start={wf(scene, 5, 'many steps')} size={52} color={INK} weight={800}>Many steps? Jump to the end.</Label>
    </>
  );
};

// ---------- traps ----------
const RY = [160, 284, 408, 532, 656];
const RV = ['81', '54', '36', '24', '16'];
const RD = ['start', 'step 1 · width ×2/3', 'step 1 · height ×2/3', 'step 2 · width ×2/3', 'step 2 · height ×2/3'];
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const rt = [wf(scene, 0, 'we multiplied'), wf(scene, 0, 'width'), wf(scene, 0, 'height'), wf(scene, 0, 'steps'), wf(scene, 0, 'four times')];
  const cards: { letter: string; v: string; t1: string; t2: string; row: number; end: number }[] = [
    { letter: 'E', v: '54', t1: 'Just 1 factor of 2/3:', t2: 'a height, not the paint.', row: 1, end: L[2] },
    { letter: 'D', v: '36', t1: 'Just 2 factors:', t2: 'the paint for doll 2, one step too early.', row: 2, end: L[3] },
    { letter: 'B', v: '24', t1: 'Just 3 factors:', t2: '2 steps × 2 directions = 4 factors.', row: 3, end: L[4] },
    { letter: 'C', v: '27', t1: '81 ÷ 3 = 27 reads', t2: '“third-largest” as “one third”.', row: -1, end: INF },
  ];
  return (
    <>
      {RV.map((v, i) => (
        <div key={i}>
          <Chip x={100} y={RY[i]} start={rt[i]} color={i === 4 ? OK : INK} soft size={56}>{v} mL</Chip>
          <Label x={370} y={RY[i] + 21} center={false} start={rt[i]} size={48} color={C.muted}>{RD[i]}</Label>
        </div>
      ))}
      <Label x={1000} y={250} center={false} start={wf(scene, 0, 'four times')} end={L[1]} size={64} color={OK}>4 factors of 2/3</Label>
      {cards.map((c, i) => {
        const s = L[i + 1];
        return (
          <div key={c.letter}>
            <Card x={1000} y={170} w={820} h={520} start={s} end={c.end} />
            <Chip x={1040} y={210} start={s + 4} end={c.end} color={RED} soft size={72}>{c.letter}  {c.v}</Chip>
            <Win from={s + 16} to={c.end}>
              <div style={{ position: 'absolute', left: 1030, top: 258, width: 240, height: 9, background: INK, borderRadius: 5, transform: 'rotate(-6deg)' }} />
            </Win>
            <Label x={1040} y={360} center={false} start={s + 8} end={c.end} w={740} size={52} color={INK}>{c.t1}</Label>
            <Label x={1040} y={440} center={false} start={s + 16} end={c.end} w={740} size={52} color={RED}>{c.t2}</Label>
            {c.row >= 0 && <Ring x={80} y={RY[c.row] - 10} w={880} h={120} start={s} end={c.end} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- variant: lanterns ----------
const LC = [GRN, VIO, AMB, C.blue];
const VCard: React.FC<{ w: number; sz: number; x: number; y: number; h: number; t1: number; t2: number; t3: number }> = ({ w, sz, x, y, h, t1, t2, t3 }) => (
  <>
    <Card x={x} y={y} w={w} h={h} start={0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 20} center={false} start={t1} size={sz} w={w - 80} weight={800}>Lanterns all have the same shape. Each is half as tall as the next larger one.</Label>
    <Label x={x + 40} y={y + 20 + sz * 2.7} center={false} start={t2} size={sz} w={w - 80} weight={800}>The largest needs 320 mL of paint.</Label>
    <Label x={x + 40} y={y + 20 + sz * 4.0} center={false} start={t3} size={sz} w={w - 80} weight={800}>How many mL for the fourth-largest?</Label>
  </>
);
const VH = [240, 204, 173, 146];
const VX = [300, 620, 870, 1060];
const Variant: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'lanterns');
  const t2 = wf(scene, 1, 'needs');
  const t3 = at(scene, 2);
  return (
    <>
      <VCard x={120} y={150} w={1680} h={330} sz={52} t1={t1} t2={t2} t3={t3} />
      {VH.map((h, i) => <Lantern key={i} x={VX[i]} base={830} h={h} color={LC[i]} start={wf(scene, 0, 'lanterns') + i * 6} />)}
      <Chip x={VX[0]} y={830 - VH[0] - 85} center start={wf(scene, 1, 'three hundred twenty')} color={INK} soft size={50}>320 mL</Chip>
      <Chip x={VX[3]} y={830 - VH[3] - 85} center start={wf(scene, 2, 'fourth largest')} color={VIO} soft size={50}>? mL</Chip>
      <Label x={1500} y={700} start={wf(scene, 0, 'half as tall')} size={56} color={VIO}>each half as tall</Label>
      <Label x={1500} y={780} start={t1} size={48} color={C.muted}>not to scale</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} h={330} sz={48} t1={0} t2={0} t3={0} />
    {[190, 162, 137, 116].map((h, i) => <Lantern key={i} x={[130, 340, 500, 620][i]} base={830} h={h} color={LC[i]} />)}
    <Label x={760} y={700} center={false} start={0} size={48} color={C.muted}>not to scale</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const TH = [400, 200, 100, 50];
const TX = [250, 620, 920, 1200];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const end = lineEnd(scene, 3);
  const t3 = wf(scene, 1, 'three steps');
  const tHalf = wf(scene, 0, 'half as wide');
  const tFourth = wf(scene, 0, 'one fourth');
  const n320 = wf(scene, 2, 'three hundred twenty');
  const n80 = wf(scene, 2, 'eighty');
  const n20 = wf(scene, 2, 'twenty', 0, 0, 1);
  const nQ = wf(scene, 2, 'and then');
  const t5 = wf(scene, 3, 'five');
  const GAP = [465, 785, 1067];
  return (
    <>
      {TH.map((h, i) => <Lantern key={i} x={TX[i]} base={830} h={h} color={LC[i]} />)}
      <Win from={0} to={L[1]}>
        <Grid n={2} x={1300} y={220} cell={100} start={tHalf} lines={tHalf + 6} cstart={tHalf + 14} cstep={6} color={GRN} />
        <Label x={1400} y={140} start={tHalf} size={56} color={GRN}>2</Label>
        <Label x={1242} y={280} start={tHalf + 6} size={56} color={GRN}>2</Label>
        <EqSplit x={1590} y={270} center parts={[[T`\to`, tFourth]]} size={72} color={INK} />
        <Grid n={1} x={1680} y={270} cell={100} start={tFourth} lines={tFourth} cstart={tFourth + 4} cstep={1} color={VIO} />
        <Label x={1730} y={390} start={tFourth} size={56} color={VIO}>1</Label>
        <Chip x={1560} y={480} center start={tFourth} color={INK} soft size={56}>paint ÷ 4</Chip>
      </Win>
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={GAP[i]} y={740} center start={t3 + i * 9} color={VIO} size={56}>÷ 4</Chip>
      ))}
      <Chip x={TX[0]} y={830 - TH[0] - 90} center start={n320} color={INK} soft size={50}>320 mL</Chip>
      <Chip x={TX[1]} y={830 - TH[1] - 90} center start={n80} color={INK} soft size={50}>80 mL</Chip>
      <Chip x={TX[2]} y={830 - TH[2] - 90} center start={n20} color={INK} soft size={50}>20 mL</Chip>
      <Chip x={TX[3]} y={830 - TH[3] - 130} center start={nQ} end={t5} color={VIO} soft size={50}>? mL</Chip>
      <Chip x={TX[3]} y={830 - TH[3] - 130} center start={t5} color={OK} size={50}>5 mL</Chip>
      <Badge x={1600} y={560} value="5" start={t5} size={220} />
      <Confetti x={1600} y={560} start={t5} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const tStep = wf(scene, 1, 'two steps');
  const tKeep = wf(scene, 2, 'keep');
  const sh = [360, 240, 160];
  const sx = [700, 1050, 1300];
  return (
    <>
      <EqSplit x={960} y={200} center size={72} end={tKeep} parts={[
        [T`\text{length} \times k`, wf(scene, 0, 'every length')], [T`\Rightarrow`, wf(scene, 0, 'area')], [T`\text{area} \times k^2`, wf(scene, 0, 'its square') - 20],
      ]} />
      {sh.map((h, i) => <Doll key={i} id={`r${i}`} x={sx[i]} base={820} h={h} color={DOLLC[i]} start={0} end={tKeep} />)}
      <Arc x1={sx[0]} y1={440} x2={sx[1]} y2={560} H={80} start={tStep} end={tKeep} color={VIO} label={W('step 1')} lstart={tStep} />
      <Arc x1={sx[1]} y1={560} x2={sx[2]} y2={640} H={80} start={tStep + 14} end={tKeep} color={VIO} label={W('step 2')} lstart={tStep + 14} />
      <SignOff start={tKeep} text="Keep on puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-patch': SolPatch,
  'sol1-steps': SolSteps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three dolls at off-scale heights, 81 mL on the largest, "?" on the third. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same shape,', <span key="p" style={{ color: RED }}>new size!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {[330, 280, 238].map((h, i) => <Doll key={i} id={`th${i}`} x={[135, 362, 555][i]} base={560} h={h} color={DOLLC[i]} start={-20} lit={-20} />)}
      <div style={{ position: 'absolute', left: 135 - 110, top: 560 - 330 - 100, width: 220, textAlign: 'center', fontSize: 64, fontWeight: 900, color: INK }}>81 mL</div>
      <div style={{ position: 'absolute', left: 555 - 60, top: 560 - 238 - 110, width: 120, textAlign: 'center', fontSize: 90, fontWeight: 900, color: RED }}>?</div>
      <div style={{ position: 'absolute', left: 0, top: 572, width: 640, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>not to scale</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
