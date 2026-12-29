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

export const SLUG = '2026-12-24-next-bus-passes-eli';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;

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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const AMB = C.amber;
const BLU = C.blue;

// ---------- vehicles (a bus on the top lane, Eli and friends on the lane in front of it) ----------
const BusSvg: React.FC<{ w?: number; color?: string; ghost?: boolean }> = ({ w = 170, color = VIO, ghost = false }) => (
  <svg width={w} height={(w * 92) / 170} viewBox="0 0 170 92" style={{ overflow: 'visible' }}>
    <rect x={2} y={2} width={166} height={72} rx={16} fill={ghost ? '#fff' : color} fillOpacity={ghost ? 0.5 : 1} stroke={ghost ? color : 'none'} strokeWidth={5} strokeDasharray={ghost ? '10 8' : undefined} />
    {!ghost && (
      <>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={14 + i * 34} y={14} width={26} height={24} rx={5} fill="#fff" opacity={0.92} />)}
        <rect x={140} y={14} width={20} height={34} rx={5} fill="#fff" opacity={0.92} />
        <rect x={2} y={52} width={166} height={7} fill="#fff" opacity={0.45} />
      </>
    )}
    {[40, 130].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={74} r={16} fill={ghost ? '#fff' : INK} stroke={ghost ? color : 'none'} strokeWidth={4} />
        {!ghost && <circle cx={cx} cy={74} r={6} fill="#fff" />}
      </g>
    ))}
  </svg>
);
const EliSvg: React.FC<{ w?: number }> = ({ w = 110 }) => (
  <svg width={w} height={(w * 122) / 110} viewBox="0 -20 110 122" style={{ overflow: 'visible' }}>
    <g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={24} cy={76} r={22} />
      <circle cx={88} cy={76} r={22} />
      <path d="M24 76 L48 76 L40 42 M48 76 L78 44 L88 76 M78 44 L74 34" />
    </g>
    <g stroke={GRN} strokeWidth={10} strokeLinecap="round" fill="none">
      <path d="M42 40 L58 10 M58 12 L80 36 M42 40 L56 74" />
    </g>
    <circle cx={62} cy={-4} r={13} fill={GRN} />
  </svg>
);
const FriendSvg: React.FC<{ w?: number }> = ({ w = 60 }) => (
  <svg width={w} height={(w * 104) / 60} viewBox="0 -4 60 104" style={{ overflow: 'visible', filter: 'drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 0 2px #fff)' }}>
    <circle cx={30} cy={8} r={13} fill={BLU} />
    <g stroke={BLU} strokeWidth={10} strokeLinecap="round" fill="none">
      <path d="M30 22 L30 64 M30 64 L18 98 M30 64 L42 98 M30 32 L12 54 M30 32 L48 54" />
    </g>
  </svg>
);
type VK = 'bus' | 'eli' | 'friend';
/** A vehicle standing on ground line g, centred on x; fades in at `from`, out at `to`. */
const Veh: React.FC<{ kind: VK; x: number; g: number; s?: number; from?: number; to?: number; ghost?: boolean }> = ({ kind, x, g, s = 1, from = -99, to = INF, ghost }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  const [w, up] = kind === 'bus' ? [170, 90] : kind === 'eli' ? [110, 118] : [60, 102];
  return (
    <div style={{ position: 'absolute', left: x - (w * s) / 2, top: g - up * s, opacity: o }}>
      {kind === 'bus' ? <BusSvg w={w * s} ghost={ghost} /> : kind === 'eli' ? <EliSvg w={w * s} /> : <FriendSvg w={w * s} />}
    </div>
  );
};
const Road: React.FC<{ g: number; w?: number }> = ({ g, w = 1920 }) => (
  <div style={{ position: 'absolute', left: 0, top: g - 8, width: w, height: 72, background: '#e4e7f0' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 34, borderTop: '4px dashed #fff' }} />
  </div>
);
const Depot: React.FC<{ x: number; g: number }> = ({ x, g }) => (
  <svg style={{ position: 'absolute', left: x - 50, top: g - 76 }} width={100} height={80} viewBox="0 0 100 80">
    <polygon points="4,34 50,4 96,34" fill="#b9c0d4" />
    <rect x={14} y={34} width={72} height={42} fill="#cfd5e6" />
    <rect x={40} y={46} width={20} height={30} fill="#8d9ab3" />
  </svg>
);
/** Right-pointing arrow growing from x1 to x2, with an optional label. */
const Arr: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number; label?: string; lstart?: number; lx?: number; ly?: number }> = ({
  x1, x2, y, color, start, end = INF, label, lstart, lx, ly,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
        <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" />
        {p > 0.9 && <polygon points={`${x2 + 16},${y} ${x2 - 14},${y - 20} ${x2 - 14},${y + 20}`} fill={color} />}
      </svg>
      {label && <Label x={lx ?? (x1 + x2) / 2} y={ly ?? y - 62} start={lstart ?? start} end={end} size={48} color={color}>{label}</Label>}
    </>
  );
};
/** Horizontal bracket with end ticks. */
const Brk: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <line x1={x1} y1={y - 15} x2={x1} y2={y + 15} stroke={color} strokeWidth={9} strokeLinecap="round" />
      {p > 0.95 && <line x1={x2} y1={y - 15} x2={x2} y2={y + 15} stroke={color} strokeWidth={9} strokeLinecap="round" />}
    </svg>
  );
};
const VLine: React.FC<{ x: number; y1: number; y2: number; color: string; start: number; end?: number }> = ({ x, y1, y2, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={color} strokeWidth={7} strokeDasharray="16 12" />
    </svg>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; h?: number; color: string; start: number; end?: number; children?: React.ReactNode; lstart?: number; lend?: number }> = ({
  x, y, w, h = 80, color, start, end = INF, children, lstart = start + 8, lend = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 16), height: h, boxSizing: 'border-box', borderRadius: 16, background: color, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <span style={{ opacity: ease(f, lstart, 8) * (1 - ease(f, lend - 7, 7)) }}>{children}</span>
    </div>
  );
};

// ---------- question card and the five choices ----------
const PCard: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <PCard x={x} y={y} w={w} sz={sz}>
      Buses leave a depot {mk(m1, 'every 10 minutes')} and drive along a road {mk(m2, 'at 30 miles per hour')}. Eli bikes along the same road, away from the depot, {mk(m3, 'at 10 miles per hour')}. {mk(m4, 'How many minutes pass between one bus passing Eli and the next bus passing him?')}
    </PCard>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['5', '10', '12', '15', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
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

// ---------- Figure A: schematic road (no miles, no clock): three buses, equal spaces, Eli just ahead of one ----------
// Off scale on purpose. Ruler check (verify.py): the labelled space (bus B to bus C) is 400 px = 10 min, so 40 px/min; no pair of vehicles then reads as 15 (or any choice) minutes.
const FA = { xs: [460, 860, 1260], eli: 1385 };
const FigA: React.FC<{ g: number; bus?: [number, number, string?]; eli?: [number, number, string?]; gap?: [number, number, string]; note?: boolean; extra?: React.ReactNode }> = ({ g, bus, eli, gap, note = true, extra }) => {
  const e = g + 52;
  return (
    <>
      <Road g={g} />
      <Depot x={110} g={g} />
      <Label x={110} y={g - 140} start={0} size={48} color={C.muted}>depot</Label>
      {FA.xs.map((x) => <Veh key={x} kind="bus" x={x} g={g} />)}
      <Veh kind="eli" x={FA.eli} g={e} />
      {note && <Label x={1710} y={g - 140} start={0} size={48} color={C.muted}>not to scale</Label>}
      {bus && <Arr x1={FA.xs[0] - 60} x2={FA.xs[0] + 170} lx={FA.xs[0] + 25} y={g - 115} color={VIO} start={bus[0]} label={bus[2]} lstart={bus[1]} />}
      {eli && <Arr x1={FA.eli - 40} x2={FA.eli + 150} lx={FA.eli + 40} y={g - 75} color={GRN} start={eli[0]} label={eli[2]} lstart={eli[1]} ly={g - 140} />}
      {gap && (
        <>
          <Brk x1={FA.xs[1]} x2={FA.xs[2]} y={g - 102} start={gap[0]} color={AMB} />
          <Label x={(FA.xs[1] + FA.xs[2]) / 2} y={g - 175} start={gap[1]} size={48} color={AMB}>{gap[2]}</Label>
        </>
      )}
      {extra}
    </>
  );
};
/** Compact figure for the pause cards (no labels). */
const FigS: React.FC<{ g: number; s?: number }> = ({ g, s = 0.8 }) => (
  <>
    <Road g={g} w={1330} />
    {[170, 540, 910].map((x) => <Veh key={x} kind="bus" x={x} g={g} s={s} />)}
    <Veh kind="eli" x={1090} g={g + 52 * s} s={s} />
    <Label x={1170} y={g - 110} start={0} size={48} color={C.muted}>not to scale</Label>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tN = wf(scene, 0, 'next');
  const g = 600, s = 1.4;
  // steady speeds, bus : Eli = 30 : 10; bus 1 is level with Eli on "past", bus 2 follows 1280 px behind it
  const tP = wf(scene, 0, 'past');
  const xe = 665 + 3 * (f - tP), x1 = 665 + 9 * (f - tP), x2 = x1 - 1280;
  return (
    <>
      <Road g={g} />
      <Veh kind="bus" x={x1} g={g} s={s} />
      <Veh kind="bus" x={x2} g={g} s={s} />
      <Veh kind="eli" x={xe} g={g + 60} s={s} />
      <Label x={x2} y={300} start={tN + 8} size={130} weight={900} color={RED}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['five', 'ten', 'twelve', 'fifteen', 'twenty'].map((w) => wf(scene, 4, w));
  return (
    <>
      <FigA g={310} bus={[wf(scene, 1, 'drive'), wf(scene, 1, 'thirty'), '30 mph']} eli={[wf(scene, 2, 'away'), wf(scene, 2, 'ten'), '10 mph']} gap={[wf(scene, 1, 'every'), wf(scene, 1, 'ten'), '10 min']} />
      <QCard y={392} w={1800} sz={48} m1={wf(scene, 1, 'every')} m2={wf(scene, 1, 'at')} m3={wf(scene, 2, 'at')} m4={wf(scene, 3, 'how')} />
      <ChoiceRow x={60} y={716} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = 310;
  const tStart = wf(scene, 1, 'starts'), tStop = wf(scene, 1, 'stops');
  return (
    <>
      <FigA g={g} bus={[wf(scene, 0, 'buses'), 0]} eli={[wf(scene, 0, 'eli'), 0]} gap={[tStart, tStop, '? min']}
        extra={
          <>
            <Chip x={FA.xs[2]} y={g - 185} center start={tStart} color={GRN} size={48}>start</Chip>
            <Chip x={FA.xs[1]} y={g - 185} center start={tStop} color={RED} size={48}>stop</Chip>
          </>
        } />
      <QCard y={392} w={1800} sz={48} />
      <ChoiceRow x={60} y={716} size={56} />
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={138} w={1240} sz={48} />
    <ChoiceRow x={60} y={526} size={48} />
    <FigS g={720} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the space between two buses ----------
const Space: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const g = 640;
  const dx = 200 * ease(f, wf(scene, 3, 'same'), 55);
  const xa = 260 + dx, xb = 1260 + dx; // bus behind (just left the depot), bus ahead
  const tFive = wf(scene, 2, 'five', 0, 0, 1);
  const tAp = wf(scene, 0, 'apart');
  const tTwo = wf(scene, 0, 'two');
  const tS = wf(scene, 3, 'same');
  return (
    <>
      <Road g={g} />
      <Depot x={110} g={g} />
      <Label x={110} y={g + 72} start={0} size={48} color={C.muted}>depot</Label>
      <Win from={tTwo} to={L1}>
        {[xa, xb].map((x) => <div key={x} style={{ position: 'absolute', left: x - 108, top: g - 112, width: 216, height: 126, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 24 }} />)}
      </Win>
      <Veh kind="bus" x={xa} g={g} />
      <Veh kind="bus" x={xb} g={g} />
      <Brk x1={xa} x2={xb} y={g + 100} start={tAp} />
      <Label x={(xa + xb) / 2} y={g + 116} start={tAp} end={wf(scene, 1, 'ten')} size={60} color={AMB}>?</Label>
      <Label x={(xa + xb) / 2} y={g + 116} start={wf(scene, 1, 'ten')} end={tFive} size={60} color={AMB}>10 min</Label>
      <Label x={(xa + xb) / 2} y={g + 116} start={tFive} size={60} color={AMB}>5 miles</Label>
      <EqSplit x={560} y={210} center size={64} parts={[[T`10\text{ min} =`, wf(scene, 2, 'ten')], [T`\dfrac{1}{6}\text{ h}`, wf(scene, 2, 'sixth')]]} />
      <EqSplit x={1300} y={210} center size={64} parts={[[T`\dfrac{1}{6}\times`, wf(scene, 2, 'sixth', 0, 0, 1)], [T`30 =`, wf(scene, 2, 'thirty')], [T`5`, wf(scene, 2, 'five')]]} />
      <Arr x1={xa + 100} x2={xa + 340} y={g - 118} color={VIO} start={tS} />
      <Arr x1={xb + 100} x2={xb + 340} y={g - 118} color={VIO} start={tS} />
      <Label x={960} y={405} start={tS} size={60} color={VIO}>same speed</Label>
    </>
  );
};

// ---------- solution 1: the gain ----------
const Gain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = 610, e = 662;
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const run = ease(f, L[4] + 8, L[5] - L[4] - 8);
  const xb2 = 130 + 1500 * run, xb1 = 1130 + 1500 * run, xe = 1130 + 500 * run;
  const mv = L[4] + 8;
  const end = lineEnd(scene, 5);
  return (
    <>
      <Road g={g} />
      <Veh kind="bus" x={xb2} g={g} />
      <Veh kind="bus" x={xb1} g={g} to={L[5] + 10} />
      <Veh kind="eli" x={xe} g={e} />
      <Brk x1={130} x2={1130} y={g + 90} start={t(0, 'next')} end={mv} />
      <Label x={630} y={g + 106} start={t(0, 'five')} end={mv} size={60} color={AMB}>5 miles</Label>
      <Arr x1={240} x2={540} y={g - 44} color={VIO} start={t(1, 'bus')} end={mv} label="30 mph" lstart={t(1, 'thirty')} lx={360} ly={g - 120} />
      <Arr x1={1215} x2={1315} y={e - 50} color={GRN} start={t(1, 'but')} end={mv} label="10 mph" lstart={t(1, 'ten')} lx={1345} ly={g - 80} />
      <Label x={800} y={g - 125} start={t(1, 'one')} end={mv} size={52} color={C.ink}>in 1 hour</Label>
      <EqSplit x={430} y={150} center size={64} parts={[[T`30 - 10 =`, t(2, 'thirty')], [T`20\text{ mph}`, t(2, 'twenty')]]} />
      <EqSplit x={430} y={270} center size={64} parts={[[T`\dfrac{5}{20} =`, t(3, 'twenty')], [T`\dfrac{1}{4}\text{ h}`, t(3, 'one')]]} />
      <EqSplit x={1020} y={270} center size={64} parts={[[T`\dfrac{1}{4}\times`, t(4, 'one')], [T`60 =`, t(4, 'sixty')], [T`15\text{ min}`, t(5, 'fifteen')]]} />
      <Badge x={1500} y={260} value="15" start={L[5]} size={190} />
      <Confetti x={1500} y={260} start={L[5]} seed={5} />
      <Chip x={1500} y={395} center start={t(5, 'choice')} color={OK} size={52}>Choice D ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: no miles ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const g = 400, e = 452, M = 420, S = 1620;
  // d = px Eli has ridden from the mark. A bus does 3d, so the next one (10 min = 800 px of Eli's riding behind) starts 2400 px back:
  // it is at the mark when d = 800 and level with Eli when d = 1200. 10 min takes 90 frames, the last 5 min 45.
  const d = 800 * ease(f, L[1], 90) + 400 * ease(f, t(2, 'is'), 45);
  const xe = M + d, xb1 = M + 3 * d, xb2 = xb1 - 2400;
  const parts = [820, 1220];
  return (
    <>
      <Win from={0} to={L[5] + 40}>
        <VLine x={M} y1={205} y2={780} color={C.muted} start={t(0, 'mark')} />
        <VLine x={S} y1={205} y2={780} color={AMB} start={t(2, 'catch')} />
        <Label x={M} y={140} start={t(0, 'mark')} size={52} color={C.muted}>mark</Label>
        <Road g={g} />
        <Veh kind="bus" x={xb1} g={g} />
        <Veh kind="bus" x={xb2} g={g} />
        <Veh kind="eli" x={xe} g={e} />
        <Chip x={M} y={215} center start={t(1, 'minutes')} end={L[2]} color={AMB} size={48}>10 min</Chip>
        <Label x={S} y={140} start={t(2, 'catch')} size={52} color={AMB}>catch-up spot</Label>
        <Chip x={1020} y={250} center start={t(2, 'three')} color={VIO} size={52}>3× as fast</Chip>
        <Bar x={M} y={570} w={1200} color={GRN} start={t(2, 'needs')} lend={L[3]}>Eli's time</Bar>
        <Bar x={M} y={665} w={400} color={VIO} start={t(2, 'one')}>bus's time</Bar>
        <EqSplit x={850} y={672} parts={[[T`\dfrac{1}{3}`, t(2, 'third')]]} size={56} />
        {parts.map((x) => <div key={x} style={{ position: 'absolute', left: x - 4, top: 570, width: 8, height: 80, background: '#fff', opacity: ease(f, t(3, 'two'), 8) }} />)}
        <Brk x1={M} x2={1220} y={540} start={t(3, 'two')} />
        <Label x={820} y={470} start={t(3, 'ten')} size={56} color={AMB}>10 min</Label>
        {[620, 1020, 1420].map((x, i) => <Label key={x} x={x} y={585} start={t(4, 'five') + i * 6} size={56} color="#fff">5</Label>)}
        <Label x={1745} y={585} start={t(4, 'fifteen')} size={56} color={OK}>15 min</Label>
      </Win>
      <Win from={L[5]}>
        <Label x={960} y={290} w={1300} start={t(5, 'whole')} size={60}><div style={{ textAlign: 'center' }}>The bus is a whole number of times as fast as the bike</div></Label>
        <EqSplit x={960} y={500} center size={72} parts={[[T`30\text{ mph} =`, t(5, 'bus')], [T`3\times`, t(5, 'times')], [T`10\text{ mph}`, t(5, 'bike')]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ l: string; v: string; start: number; x?: number; at: number }> = ({ l, v, start, at: a, x = 60 }) => {
  const f = useCurrentFrame();
  return (
    <Chip x={x} y={140} start={start} color={RED} soft size={56}>
      <span style={{ color: VIO }}>{l}</span> {v}{f >= a && <span style={{ color: RED }}> ✗</span>}
    </Chip>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const g = 520, e = 572;
  // Trap B: in 10 minutes the buses go one space (600 px), Eli a third of that
  const ride = ease(f, t(1, 'rides'), 90);
  const spot = 820, xb = spot + 600 * ride, xa = xb - 600, xe = spot + 200 * ride;
  return (
    <>
      {/* B 10 */}
      <Win from={0} to={L[2]}>
        <Head l="B" v="10" start={t(0, 'ten')} at={t(1, 'more')} />
        <Road g={g} />
        <Veh kind="bus" x={xa} g={g} />
        <Veh kind="bus" x={xb} g={g} />
        <Veh kind="friend" x={spot} g={e} to={L[1]} />
        <Veh kind="eli" x={xe} g={e} from={L[1]} />
        <Brk x1={xa} x2={xb} y={g + 100} start={t(0, 'how')} />
        <Label x={(xa + xb) / 2} y={g + 116} start={t(0, 'how')} size={56} color={AMB}>10 min</Label>
        <Label x={spot} y={g - 165} start={t(0, 'standing')} end={L[1]} size={52} color={BLU}>standing still</Label>
        <Arr x1={xe + 75} x2={xe + 235} y={e - 50} color={GRN} start={t(1, 'rides')} />
        <Label x={xe} y={330} start={t(1, 'more')} size={60} color={RED}>more than 10 min</Label>
      </Win>
      {/* A 5 */}
      <Win from={L[2]} to={L[3]}>
        <Head l="A" v="5" start={t(2, 'five')} at={t(2, 'not')} />
      </Win>
      <Win from={L[2]} to={L[3] + 40}>
        <Road g={g} />
        <Veh kind="bus" x={300} g={g} />
        <Veh kind="bus" x={1300} g={g} />
        <Brk x1={300} x2={1300} y={g + 100} start={t(2, 'space')} />
        <Label x={800} y={g + 116} start={t(2, 'five', 0, 0, 1)} size={60} color={AMB}>5 miles</Label>
        <Label x={800} y={330} start={t(2, 'not')} size={64} color={RED}><span style={{ textDecoration: 'line-through' }}>5 minutes</span></Label>
      </Win>
      {/* E 20 */}
      <Win from={L[3]} to={L[4]}>
        <Head l="E" v="20" start={t(3, 'twenty')} at={t(3, 'time')} />
      </Win>
      <Win from={L[3] + 40} to={L[4] + 40}>
        <Label x={960} y={290} start={t(3, 'gains')} size={60} color={VIO}>how fast the bus gains on Eli</Label>
        <Chip x={640} y={430} center start={t(3, 'twenty', 0, 0, 1)} color={VIO} size={64}>20 mph</Chip>
        <Label x={640} y={540} start={t(3, 'speed')} size={56} color={VIO}>a speed</Label>
        <Chip x={1240} y={430} center start={t(3, 'time', 0, 0, 0)} color={RED} soft size={64}><span style={{ textDecoration: 'line-through' }}>20 min</span></Chip>
        <Label x={1240} y={540} start={t(3, 'time')} size={56} color={RED}>not a time</Label>
      </Win>
      {/* C 12 */}
      <Win from={L[4]}>
        <Head l="C" v="12" start={t(4, 'twelve')} at={t(4, 'soon')} />
        <EqSplit x={660} y={250} center size={64} parts={[[T`12\text{ min} =`, t(4, 'twelve', 0, 0, 1)], [T`\dfrac{1}{5}\text{ h}`, t(4, 'one')]]} />
        <EqSplit x={1360} y={250} center size={64} parts={[[T`\dfrac{1}{5}\times`, t(4, 'one', 0, 0, 1)], [T`20 =`, t(4, 'twenty')], [T`4`, t(4, 'four')]]} />
        <Win from={L[5]}>
          <Road g={650} />
          <Veh kind="bus" x={300} g={650} ghost />
          <Veh kind="bus" x={1100} g={650} />
          <Veh kind="eli" x={1300} g={702} />
          <Brk x1={300} x2={1100} y={750} start={t(5, 'gained')} />
          <Label x={700} y={764} start={t(5, 'four')} size={56} color={AMB}>4 miles</Label>
          <Brk x1={1100} x2={1300} y={750} start={t(5, 'one')} color={RED} />
          <Label x={1220} y={764} start={t(5, 'one')} size={56} color={RED}>1 mile</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[]; r?: number[] }> = ({ x, y, w, sz, m = [INF, INF, INF, INF], r = [-99, -99, -99] }) => {
  const f = useCurrentFrame();
  const sp = (i: number, c: React.ReactNode) => <span style={{ opacity: ease(f, r[i], 10) }}>{c}</span>;
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <PCard x={x} y={y} w={w} sz={sz}>
      {sp(0, <>Buses leave the depot {mk(m[0], 'every 15 minutes')} and drive {mk(m[1], 'at 40 miles per hour')}. </>)}
      {sp(1, <>Eli rides away from the depot {mk(m[2], 'at 15 miles per hour')}. </>)}
      {sp(2, mk(m[3], 'How many minutes pass between one bus passing him and the next?'))}
    </PCard>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={128} start={0} color={GRN} size={48}>Your turn!</Chip>
    <VCard x={60} y={240} w={1800} sz={52} m={[wf(scene, 0, 'every'), wf(scene, 0, 'forty'), wf(scene, 1, 'at'), wf(scene, 2, 'how')]} r={[wf(scene, 0, 'buses'), wf(scene, 1, 'eli'), wf(scene, 2, 'how')]} />
    <FigA g={720} bus={[wf(scene, 0, 'drive'), wf(scene, 0, 'forty'), '40 mph']} eli={[wf(scene, 1, 'away'), wf(scene, 1, 'fifteen'), '15 mph']} gap={[wf(scene, 0, 'every'), wf(scene, 0, 'fifteen'), '15 min']} />
    <Chip x={1710} y={648} center start={wf(scene, 2, 'between')} color={RED} size={56}>? min</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={128} start={0} color={GRN} size={48}>Your turn!</Chip>
    <VCard x={60} y={240} w={1240} sz={48} />
    <FigS g={740} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Win from={0} to={L[4]}>
        <EqSplit x={100} y={140} size={64} parts={[[T`15\text{ min} =`, t(0, 'fifteen')], [T`\dfrac{1}{4}\text{ h}`, t(0, 'one')]]} />
        <EqSplit x={100} y={335} size={64} parts={[[T`\dfrac{1}{4}\times`, t(0, 'one', 0, 0, 1)], [T`40 =`, t(0, 'forty')], [T`10\text{ miles}`, t(0, 'ten')]]} />
        <EqSplit x={100} y={550} size={64} parts={[[T`40 - 15 =`, t(1, 'forty')], [T`25\text{ mph}`, t(1, 'twenty five')]]} />
      </Win>
      <Win from={L[4]}>
        <EqSplit x={100} y={140} size={64} parts={[[T`\text{Eli: } \dfrac{2}{5}\times 15 =`, t(4, 'eli')], [T`6`, t(4, 'six')]]} />
        <EqSplit x={100} y={335} size={64} parts={[[T`\text{bus: } \dfrac{2}{5}\times 40 =`, t(4, 'bus')], [T`16`, t(4, 'sixteen')]]} />
        <EqSplit x={100} y={550} size={64} parts={[[T`16 - 6 =`, t(4, "that's")], [T`10\text{ miles more}`, t(4, 'ten')]]} />
      </Win>
      <EqSplit x={1000} y={140} size={64} parts={[[T`\dfrac{10}{25} =`, t(2, 'twenty five')], [T`\dfrac{2}{5}\text{ h}`, t(2, 'two')]]} />
      <EqSplit x={1000} y={335} size={64} parts={[[T`\dfrac{1}{5}\times`, t(2, 'one')], [T`60 =`, t(2, 'sixty')], [T`12`, t(2, 'twelve')]]} />
      <EqSplit x={1000} y={530} size={64} parts={[[T`\dfrac{2}{5}\times 60 =`, t(2, 'two', 0, 0, 1)], [T`24\text{ min}`, L[3]]]} />
      <Badge x={1720} y={610} value="24" start={L[3]} size={200} />
      <Confetti x={1720} y={610} start={L[3]} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const t = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const g = 600, e = 652;
  return (
    <>
      <Road g={g} />
      <Veh kind="bus" x={300} g={g} />
      <Veh kind="bus" x={1300} g={g} />
      <Veh kind="eli" x={1300} g={e} />
      <Brk x1={300} x2={1300} y={g + 100} start={t(0, 'space')} />
      <Label x={800} y={g + 116} start={t(0, 'space')} size={60} color={AMB}>space</Label>
      <Arr x1={400} x2={760} y={g - 45} color={VIO} start={t(0, 'how')} label="gain" lstart={t(0, 'gains')} ly={g - 130} />
      <Label x={960} y={98} start={t(1, 'same')} size={60} color={GRN}>same direction</Label>
      <EqSplit x={960} y={175} center size={64} parts={[[T`\text{gain} = \text{bus} - \text{bike}`, t(1, 'subtract')]]} />
      <EqSplit x={960} y={300} center size={64} parts={[[T`\text{time} = \dfrac{\text{space}}{\text{gain}}`, t(1, 'divide')]]} />
      <SignOff start={at(scene, 2, 0.05)} text="See you down the road!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-space': Space,
  'sol1-gain': Gain,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a bus ahead of Eli, a bus behind him, three tags. No miles between the buses, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Right', 'Behind', <span key="u" style={{ color: RED }}>You!</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26 }}>
        <BusSvg w={190} />
        <EliSvg w={120} />
        <BusSvg w={190} />
      </div>
      <div style={{ height: 16, width: 640, background: '#e4e7f0', borderRadius: 8, marginTop: -34 }} />
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, fontSize: 46, fontWeight: 900, color: '#fff' }}>
        <span style={{ background: AMB, borderRadius: 999, padding: '4px 26px' }}>every 10 min</span>
        <span style={{ background: VIO, borderRadius: 999, padding: '4px 26px' }}>30 mph</span>
        <span style={{ background: GRN, borderRadius: 999, padding: '4px 26px' }}>10 mph</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
