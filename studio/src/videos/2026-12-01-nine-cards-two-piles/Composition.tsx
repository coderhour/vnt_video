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

export const SLUG = '2026-12-01-nine-cards-two-piles';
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
const BLU = C.blue;
const GREY = '#b8bfd1';
const PC = [GRN, VIO, AMB, BLU]; // pair colours: 1-9, 2-8, 3-7, 4-6

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of a spoken word in line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === word && seen++ === nth) return s.lines[i].from + fr;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- cards ----------
const CW = 120, CH = 170;
type CP = { v?: number | string; x: number; y: number; s?: number; flip?: number; bd?: string; bg?: string; ring?: string; o?: number; ghost?: boolean; ghostText?: string; rot?: number };
/** One playing card, top-left at (x, y), scale s (120x170 at s = 1, digit 80 px). flip 0..1 turns it face down. */
const Cd: React.FC<CP> = ({ v, x, y, s = 1, flip = 0, bd = '#cfd4e2', bg = '#fff', ring, o = 1, ghost = false, ghostText, rot = 0 }) => {
  const w = CW * s, h = CH * s;
  const sx = Math.abs(Math.cos(Math.PI * flip));
  const down = flip >= 0.5;
  const txt = v === undefined ? '' : String(v);
  const fs = 80 * s * (txt.length > 1 ? 0.84 : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o,
      transform: `scaleX(${sx}) rotate(${rot}deg)`, fontSize: fs, fontWeight: 900, color: C.ink,
      background: ghost ? 'transparent' : down ? `linear-gradient(135deg, ${VIO}, #5a43d6)` : bg,
      border: ghost ? `${5}px dashed ${GREY}` : down ? `${6 * s}px solid #fff` : `${Math.max(4, 6 * s)}px solid ${bd}`,
      boxShadow: ring ? `0 0 0 ${8 * s + 3}px ${ring}` : ghost ? 'none' : '0 4px 12px rgba(30,40,80,0.14)' }}>
      {ghost ? <span style={{ color: GREY, opacity: 0.8 }}>{ghostText ?? ''}</span> : down ? null : txt}
    </div>
  );
};

type TrayKind = 'pat' | 'table' | 'all';
const Tray: React.FC<{ x: number; y: number; w: number; h: number; label?: string; kind?: TrayKind; start?: number; end?: number }> = ({ x, y, w, h, label, kind = 'table', start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'pat' ? VIO : kind === 'all' ? OK : GREY;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${col}`, background: kind === 'pat' ? VT : 'rgba(255,255,255,0.7)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {label && <div style={{ position: 'absolute', left: 22, top: 6, fontSize: 48, fontWeight: 900, color: kind === 'table' ? C.muted : col }}>{label}</div>}
    </div>
  );
};

/** A curved arc over a row of cards between two x positions (peak `h` px above `y`). */
type ArcSpec = { x1: number; x2: number; h: number; color: string; start: number; glow?: number };
const Arcs: React.FC<{ y: number; arcs: ArcSpec[]; end?: number }> = ({ y, arcs, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {arcs.map((a, i) => {
        if (f < a.start) return null;
        const p = ease(f, a.start, 18);
        const g = a.glow !== undefined ? ease(f, a.glow, 10) : 0;
        return <path key={i} d={`M ${a.x1} ${y} Q ${(a.x1 + a.x2) / 2} ${y - 2 * a.h} ${a.x2} ${y}`} pathLength={1} fill="none" stroke={a.color} strokeWidth={8 + 4 * g} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.55 + 0.45 * g} />;
      })}
    </svg>
  );
};

/** Bracket over x1..x2 at height y. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <path d={`M ${x1} ${y + 18} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y + 18}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Ring (rounded rect) around a group, from x1..x2. */
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A pair chip "a + b". `dim` greys it from that frame; `check` adds a green tick. */
const PairChip: React.FC<{ x: number; y: number; a: number; b: number; color: string; start: number; end?: number; dim?: number; check?: number; size?: number }> = ({ x, y, a, b, color, start, end = INF, dim = INF, check = INF, size = 56 }) => {
  const f = useCurrentFrame();
  const c = f >= dim ? GREY : color;
  return (
    <>
      <Chip x={x} y={y} start={start} end={end} color={c} soft size={size}>{a} + {b}</Chip>
      <Tick x={x + 218} y={y - 14} start={check} end={end} size={52} />
    </>
  );
};

// ---------- question card and choices ----------
const MkC: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return f < on ? <span style={{ fontWeight: 700 }}>{children}</span> : <Mark on={on}>{children}</Mark>;
};
const mk = (on: number | undefined, children: React.ReactNode) => (on === undefined || on >= INF ? <span>{children}</span> : <MkC on={on}>{children}</MkC>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m[0], 'Cards numbered 1 to 9')} are on a table. {mk(m[1], 'Pat takes three cards.')} {mk(m[2], 'The mean of the three cards taken equals the mean of the six cards left')}, and {mk(m[3], 'the median of the six cards left is 5')}. {mk(m[4], 'How many different sets')} of three cards could Pat have taken?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m[0], 'Cards numbered 1 to 11')} are on a table. {mk(m[1], 'You take 3 cards.')} {mk(m[2], 'The mean of the 3 taken equals the mean of the 8 left')}, and {mk(m[3], 'the 8 left have a median of 6')}. {mk(m[4], 'How many different sets')} of 3 could you take?
    </div>
  );
};
const CHOICES = ['2', '3', '4', '6', '8'];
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
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.9, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Panel row of text parts (each fades in at its own frame). */
const PaneRow: React.FC<{ x: number; y: number; w: number; start: number; color: string; parts: [string, number][]; size?: number }> = ({ x, y, w, start, color, parts, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '12px 36px', fontSize: size, fontWeight: 800, whiteSpace: 'pre', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{t}</span>)}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wd(scene, 0, 'three');
  const TAKEN = [1, 5, 8]; // cards 2, 6, 9 go face down
  const REST = [0, 2, 3, 4, 6, 7];
  return (
    <>
      <Tray x={130} y={150} w={520} h={260} label="Pat" kind="pat" start={t0 - 6} />
      <Tray x={1030} y={150} w={760} h={260} label="Table" kind="table" start={t0 + 8} />
      {Array.from({ length: 9 }, (_, i) => {
        const ti = TAKEN.indexOf(i);
        const bx = 300 + i * 150;
        if (ti >= 0) {
          const p = ease(f, t0 + ti * 3, 24);
          const fl = ease(f, t0 + ti * 3, 16);
          return <Cd key={i} v={i + 1} x={lerp(bx, 232 + ti * 110, p)} y={lerp(420, 254, p)} s={lerp(1, 0.8, p)} flip={fl} />;
        }
        const ri = REST.indexOf(i);
        const p = ease(f, t0 + 16 + ri * 2, 24);
        return <Cd key={i} v={p < 0.5 ? i + 1 : undefined} x={lerp(bx, 1087 + ri * 110, p)} y={lerp(420, 254, p)} s={lerp(1, 0.8, p)} />;
      })}
      <Label x={840} y={190} start={wd(scene, 0, 'same')} size={130} weight={900}>=</Label>
      <Label x={390} y={440} start={wd(scene, 0, 'mean')} size={64} color={VIO}>mean = ?</Label>
      <Label x={1410} y={440} start={wd(scene, 0, 'mean')} size={64} color={C.muted}>mean = ?</Label>
      <Chip x={960} y={640} center start={wd(scene, 0, 'which')} color={VIO} size={72}>Which sets work?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 4, 'two'), wd(scene, 4, 'three', 1), wd(scene, 4, 'four'), wd(scene, 4, 'six'), wd(scene, 4, 'eight')];
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const bx = lerp(300 + i * 150, 580 + i * 86, k);
        return <Cd key={i} v={i + 1} x={bx} y={lerp(420, 130, k)} s={lerp(1, 0.6, k)} />;
      })}
      <QCard y={270} w={1800} sz={50} m={[wd(scene, 1, 'cards'), wd(scene, 1, 'pat'), at(scene, 2), wd(scene, 3, 'median'), wd(scene, 4, 'how')]} />
      <ChoiceRow x={120} y={690} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const cardX = (i: number) => 960 - 359 + i * 122;
  return (
    <>
      <Label x={100} y={140} start={0} center={false} size={64} weight={900}>What we know</Label>
      <Chip x={620} y={138} start={wd(scene, 0, 'two')} color={VIO} size={56}>2 clues</Chip>
      <PaneRow x={100} y={230} w={1720} start={wd(scene, 0, 'both')} color={GRN} parts={[['Taken pile mean = table pile mean', wd(scene, 0, 'both')]]} />
      <PaneRow x={100} y={350} w={1720} start={wd(scene, 0, 'six')} color={VIO} parts={[['6 cards left: median ', wd(scene, 0, 'six')], ['5', wd(scene, 0, 'five')]]} />
      {Array.from({ length: 6 }, (_, i) => (
        <Cd key={i} x={cardX(i)} y={520} s={0.9} o={ease(f, L2 + i * 3, 8)} />
      ))}
      <Bracket x1={cardX(2)} x2={cardX(3) + 108} y={488} start={wd(scene, 1, 'two')} />
      <EqSplit x={960} y={715} center size={64} parts={[[W('median = average of the '), wd(scene, 1, 'average')], [W('2 middle cards'), wd(scene, 1, 'two')]]} />
    </>
  );
};

// ---------- pause scenes ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: totals ----------
const Mean: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const sweep = [w(0, 'one'), w(0, 'plus') + 8, w(0, 'two') + 4, w(0, 'all') + 2, w(0, 'way'), w(0, 'up') - 2, w(0, 'to') + 2, w(0, 'nine') - 2, w(0, 'nine') + 4];
  return (
    <>
      {/* L1: the row of nine, a sweep across 1..9 */}
      <Win from={0} to={L2}>
        {Array.from({ length: 9 }, (_, i) => {
          const lit = f >= sweep[i];
          const pulse = lit ? Math.max(0, 1 - (f - sweep[i]) / 40) : 0;
          return <Cd key={i} v={i + 1} x={472 + i * 110} y={170} s={0.8} bd={lit ? GRN : '#cfd4e2'} bg={lit ? 'rgba(12,194,129,0.14)' : '#fff'} ring={pulse > 0.05 ? `rgba(12,194,129,${0.5 * pulse})` : undefined} />;
        })}
        <EqSplit x={960} y={420} center size={84} parts={[[T`1 + 2 + \dots + 9 =`, w(0, 'one')], [T`45`, w(0, 'forty-five')]]} lastColor={GRN} />
      </Win>
      {/* L2: trays merge, 45 / 9 = 5 */}
      <Win from={L2} to={INF}>
        <Tray x={360} y={190} w={460} h={250} label="Pat" kind="pat" start={L2} />
        <Tray x={860} y={190} w={700} h={250} label="Table" kind="table" start={L2} />
        {[0, 1, 2].map((k) => <Cd key={k} x={400 + k * 110} y={290} s={0.8} flip={1} />)}
        {[0, 1, 2, 3, 4, 5].map((k) => <Cd key={k} x={880 + k * 112} y={290} s={0.8} />)}
        <Ring x={335} y={160} w={1250} h={310} start={w(1, 'all')} end={L3} color={OK} />
        <Label x={960} y={95} start={w(1, 'all')} end={L3} size={56} color={OK}>all 9 cards</Label>
        <Label x={590} y={458} start={L2 + 4} end={w(1, 'five')} size={56} color={VIO}>mean = ?</Label>
        <Label x={1210} y={458} start={L2 + 4} end={w(1, 'five')} size={56} color={C.muted}>mean = ?</Label>
        <Label x={590} y={458} start={w(1, 'five')} size={56} color={VIO}>mean = 5</Label>
        <Label x={1210} y={458} start={w(1, 'five')} size={56} color={C.muted}>mean = 5</Label>
      </Win>
      <EqSplit x={960} y={540} center size={80} parts={[[T`\dfrac{45}{9} =`, w(1, 'forty-five')], [T`5`, w(1, 'is')]]} lastColor={GRN} end={L3} />
      {/* L3 */}
      <EqSplit x={590} y={560} center size={72} parts={[[T`3 \times 5 =`, w(2, 'three', 1)], [T`15`, w(2, 'fifteen')]]} lastColor={VIO} />
      <EqSplit x={1210} y={560} center size={72} parts={[[T`6 \times 5 =`, w(2, 'six', 1)], [T`30`, w(2, 'thirty')]]} lastColor={C.muted} />
      <Label x={960} y={765} start={w(1, 'too')} end={L3} size={48} color={OK}>three cards at the mean + six cards at the mean = nine cards at the mean</Label>
      <Label x={590} y={680} start={w(2, 'fifteen')} size={56} color={VIO}>Pat's cards add to 15</Label>
      <Label x={1210} y={680} start={w(2, 'thirty')} size={56} color={C.muted}>the table adds to 30</Label>
    </>
  );
};

// ---------- solution 1: median ----------
const SX = (j: number) => 525 + j * 150;
const Median: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), LB = at(scene, 2);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const ords = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  // the 5 card: hover left, glide above the gap, bounce off, then fly to Pat's tray
  const appear = w(2, 'five');
  const toGap = w(2, 'then') + 4;
  const drop = w(3, 'between');
  const rise = drop + 16;
  const fly = w(3, 'take');
  let cx = 250, cy = 380;
  const g = ease(f, toGap, 24);
  cx = lerp(250, 900, g); cy = lerp(380, 190, g);
  const d1 = ease(f, drop, 8);
  const d2 = ease(f, rise, 14);
  cy = cy + 40 * d1 - 90 * d2;
  const fl = ease(f, fly, 22);
  cx = lerp(cx, 1475, fl); cy = lerp(cy, 250, fl);
  const sc = lerp(1, 0.8, fl);
  const hit = f >= drop + 8 && f < rise + 10;
  const showCard = f >= appear;
  return (
    <>
      <Tray x={1420} y={150} w={380} h={260} label="Pat" kind="pat" start={w(3, 'so')} />
      <Label x={960} y={150} start={w(0, 'six')} end={L2} size={64} weight={900}>6 cards left, small → big</Label>
      {Array.from({ length: 6 }, (_, j) => (
        <Cd key={j} x={SX(j)} y={380} o={ease(f, w(0, 'line') + j * 4, 10)} />
      ))}
      {ords.map((o, j) => <Label key={j} x={SX(j) + 60} y={565} start={w(0, 'small') + j * 5} size={48} color={C.muted}>{o}</Label>)}
      <Bracket x1={SX(2)} x2={SX(3) + 120} y={340} start={w(1, 'third')} end={LB} />
      <EqSplit x={960} y={250} center size={64} parts={[[W('average '), w(1, 'average')], [T`5`, w(1, 'five')]]} lastColor={AMB} end={LB} />
      <Label x={SX(2) + 60} y={625} start={w(1, 'below')} size={56} color={BLU}>&lt; 5</Label>
      <Label x={SX(3) + 60} y={625} start={w(1, 'above')} size={56} color={AMB}>&gt; 5</Label>
      {showCard && <Cd v={5} x={cx} y={cy} s={sc} o={ease(f, appear, 8)} bd={hit ? RED : fl > 0.9 ? GRN : '#cfd4e2'} ring={hit ? 'rgba(239,67,67,0.45)' : fl > 0.95 ? GRN : undefined} />}
      <EqSplit x={960} y={700} center size={92} parts={[[W('Pat takes the'), w(3, 'pat')], [W('5!'), w(3, 'five')]]} />
    </>
  );
};

// ---------- solution 1: pairs ----------
const X9 = (i: number) => 472 + i * 110;
const X6 = (j: number) => 637 + j * 110;
const X7 = (j: number) => 582 + j * 110;
const PAIRS: [number, number][] = [[1, 9], [2, 8], [3, 7], [4, 6]];
const ARCH = [190, 145, 100, 55];
const ROW_Y = 560;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const chipT = [w(1, 'one'), w(1, 'two'), w(1, 'three'), w(1, 'four')];
  const tFly2 = w(2, 'two');
  const tFly8 = w(2, 'eight');
  const tClose = w(2, 'left') + 4;
  const tOpen = L[4] + 4;
  const six = [1, 3, 4, 6, 7, 9];
  const end = lineEnd(scene, 6);
  const pairColor = (v: number): string | undefined => {
    for (let k = 0; k < 4; k++) if (v === PAIRS[k][0] || v === PAIRS[k][1]) return PC[k];
    return undefined;
  };
  const colored = (v: number) => {
    const k = PAIRS.findIndex((p) => p[0] === v || p[1] === v);
    if (k < 0) return undefined;
    if (f >= L[1] + 0 && f < L[2] && f >= chipT[k]) return PC[k];
    if (f >= L[4] + 6 && f < L[5] && k !== 1) return PC[k];
    return undefined;
  };
  const trayY = 140;
  return (
    <>
      {/* Pat's tray, always there */}
      <Tray x={100} y={trayY} w={420} h={250} label="Pat" kind="pat" start={0} />
      <Cd v={5} x={262} y={trayY + 100} s={0.8} ring={GRN} bd={GRN} />
      <Cd x={152} y={trayY + 100} s={0.8} ghost o={1 - ease(f, tFly2, 4)} />
      <Cd x={372} y={trayY + 100} s={0.8} ghost o={1 - ease(f, tFly8, 4)} />
      {f >= tFly2 && <Cd v={2} x={lerp(X9(1), 152, ease(f, tFly2, 18))} y={lerp(ROW_Y, trayY + 100, ease(f, tFly2, 18))} s={0.8} />}
      {f >= tFly8 && <Cd v={8} x={lerp(X9(7), 372, ease(f, tFly8, 18))} y={lerp(ROW_Y, trayY + 100, ease(f, tFly8, 18))} s={0.8} />}
      <Tick x={545} y={260} start={w(3, 'works')} size={64} end={L[4]} />
      <EqSplit x={620} y={170} size={64} parts={[[T`5 + \square + \square =`, 0], [T`15`, 0]]} end={w(0, 'ten')} />
      <EqSplit x={620} y={265} size={64} parts={[[T`\square + \square =`, w(0, 'ten') - 4], [T`10`, w(0, 'ten')]]} lastColor={GRN} end={L[2]} />
      <EqSplit x={620} y={170} size={64} parts={[[T`15`, w(0, 'fifteen')], [T`{} - 5 =`, w(0, 'minus')], [T`10`, w(0, 'ten')]]} lastColor={GRN} end={L[2]} />
      <Win from={0} to={L[5]}>
      {Array.from({ length: 9 }, (_, i) => {
        const v = i + 1;
        if (v === 5) return <Cd key={i} x={X9(4)} y={ROW_Y} s={0.8} ghost ghostText="" o={1 - ease(f, tClose, 8)} />;
        if (v === 2 || v === 8) return f < (v === 2 ? tFly2 : tFly8) ? <Cd key={i} v={v} x={X9(i)} y={ROW_Y} s={0.8} bd={colored(v) ?? '#cfd4e2'} /> : null;
        const j = six.indexOf(v);
        const j7 = j + (j >= 3 ? 1 : 0);
        const x = lerp(lerp(X9(i), X6(j), ease(f, tClose, 22)), X7(j7), ease(f, tOpen, 16));
        return <Cd key={i} v={v} x={x} y={ROW_Y} s={0.8} bd={colored(v) ?? '#cfd4e2'} bg={colored(v) ? 'rgba(255,255,255,1)' : '#fff'} />;
      })}
      {/* L5: gap for the 5 */}
      <Cd x={X7(3)} y={ROW_Y} s={0.8} ghost ghostText="5" o={ease(f, tOpen + 8, 10) * (1 - ease(f, L[5], 8))} />
      {/* L2: pair arcs on the row of nine */}
      <Arcs y={ROW_Y - 6} end={L[2]} arcs={PAIRS.map(([a, b], k) => ({ x1: X9(a - 1) + 48, x2: X9(b - 1) + 48, h: ARCH[k], color: PC[k], start: chipT[k] + 4 }))} />
      {PAIRS.map(([a, b], k) => <PairChip key={k} x={310 + k * 330} y={725} a={a} b={b} color={PC[k]} start={chipT[k]} end={L[2]} />)}
      {/* L3 */}
      <Bracket x1={X6(2)} x2={X6(3) + 96} y={ROW_Y - 36} start={w(3, 'four')} end={L[4]} />
      <EqSplit x={1340} y={505} size={68} parts={[[T`\dfrac{4 + 6}{2} =`, w(3, 'four', 1)], [T`5`, w(3, 'five')]]} lastColor={GRN} end={L[4]} />
      {/* L4: mirror arcs around the 5 gap */}
      <Arcs y={ROW_Y - 6} end={L[5]} arcs={[[3, 7], [1, 9], [4, 6]].map(([a, b]) => {
        const ja = six.indexOf(a), jb = six.indexOf(b);
        const ja7 = ja + (ja >= 3 ? 1 : 0), jb7 = jb + (jb >= 3 ? 1 : 0);
        const col = a === 1 ? PC[0] : a === 3 ? PC[2] : PC[3];
        const h = a === 1 ? 190 : a === 3 ? 125 : 70;
        return { x1: X7(ja7) + 48, x2: X7(jb7) + 48, h, color: col, start: w(4, 'balanced') + (a === 4 ? 0 : a === 3 ? 8 : 16) };
      })} />
      <Label x={960} y={705} start={w(4, 'balanced')} end={L[5]} size={64} weight={900} color={GRN}>balanced around 5</Label>
      </Win>
      {/* L6: all four pairs get ticks */}
      <Win from={L[5]} to={INF}>
        {PAIRS.map(([a, b], k) => <PairChip key={k} x={150 + k * 360} y={440} a={a} b={b} color={PC[k]} start={L[5]} check={w(5, 'every') + k * 12} size={60} />)}
        <ChoiceRow x={150} y={650} size={60} greenAt={L[6]} />
      </Win>
      <Confetti x={1650} y={400} start={L[6]} seed={4} />
      <Badge x={1650} y={400} value="4" start={L[6]} />
      <Label x={1650} y={540} start={L[6]} size={64} weight={900} color={OK}>sets</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const WITH = [[1, 5, 9], [2, 5, 8], [3, 5, 7], [4, 5, 6]];
const WITHOUT = [[1, 6, 8], [2, 6, 7], [2, 4, 9], [3, 4, 8]];
const setTxt = (s: number[]) => `{${s.join(', ')}}`;
const RY2 = (k: number) => 330 + k * 72;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const withT = [w(1, 'one'), w(1, 'two'), w(1, 'three'), w(1, 'four')];
  const woT = [w(2, 'one'), w(2, 'two'), w(2, 'two', 1), w(2, 'three')];
  const failT = [w(5, 'five'), w(5, 'fails'), w(6, 'half', 0) + 4, w(6, 'fails')];
  // leftover rows
  const cardsA = [2, 3, 4, 5, 7, 9];
  const cardsB = [1, 3, 5, 6, 7, 8];
  const aT = [w(3, 'two'), w(3, 'three'), w(3, 'four'), w(3, 'five', 0), w(3, 'seven'), w(3, 'nine')];
  const LX = 150;
  const cx = (j: number) => LX + j * 112;
  const glow = w(7, 'testing');
  return (
    <>
      <Label x={100} y={140} start={w(0, 'list')} center={false} size={60} weight={900}>Every set of 3 that adds to 15</Label>
      <Chip x={1180} y={134} start={w(0, 'then')} color={VIO} size={52}>test the median</Chip>
      {/* with the 5 */}
      <Label x={100} y={245} start={0} center={false} size={56} weight={900} color={GRN}>{f >= L[1] ? 'with the 5' : ''}</Label>
      {WITH.map((s, k) => (
        <Win key={k} from={withT[k]} to={INF}>
          <div style={{ position: 'absolute', left: 90, top: RY2(k) - 6, width: 780, height: 70, borderRadius: 20, border: f >= glow ? `5px solid ${OK}` : '5px solid transparent', background: f >= glow ? 'rgba(33,196,93,0.14)' : 'transparent' }} />
          <div style={{ position: 'absolute', left: 120, top: RY2(k), fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>{setTxt(s)}</div>
        </Win>
      ))}
      {/* without the 5 */}
      <Label x={1000} y={245} start={L[2] + 4} center={false} size={56} weight={900} color={RED}>{f >= L[2] ? 'without the 5' : ''}</Label>
      {WITHOUT.map((s, k) => (
        <Win key={k} from={woT[k]} to={INF}>
          <div style={{ position: 'absolute', left: 1000, top: RY2(k), fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>{setTxt(s)}</div>
        </Win>
      ))}
      {/* highlight of the set being tested */}
      <Ring x={965} y={RY2(0) - 6} w={430} h={70} start={w(3, 'one')} end={L[6]} color={AMB} />
      <Ring x={965} y={RY2(2) - 6} w={430} h={70} start={w(6, 'two')} end={L[7]} color={AMB} />
      {WITHOUT.map((_, k) => <Cross key={k} x={1450} y={RY2(k) + 2} start={failT[k]} size={56} />)}
      {WITH.map((_, k) => <Tick key={k} x={800} y={RY2(k) + 2} start={glow + k * 6} size={56} />)}
      {/* leftover rows */}
      <Win from={L[3]} to={L[6]}>
        {cardsA.map((v, j) => <Cd key={j} v={v} x={cx(j)} y={640} s={0.8} o={ease(f, aT[j], 8)} />)}
        <Bracket x1={cx(2)} x2={cx(3) + 96} y={618} start={w(4, 'four')} color={AMB} />
        <Label x={1060} y={670} start={w(5, 'half') - 8} size={64} weight={900} color={RED}>median = 4½</Label>
      </Win>
      <Win from={w(6, 'leaves') - 4} to={L[7]}>
        {cardsB.map((v, j) => <Cd key={j} v={v} x={cx(j)} y={640} s={0.8} />)}
        <Bracket x1={cx(2)} x2={cx(3) + 96} y={618} start={w(6, 'five')} color={AMB} />
        <Label x={1000} y={670} start={w(6, 'half', 0) - 6} size={64} weight={900} color={RED}>5½</Label>
      </Win>
      <Chip x={960} y={710} center start={w(7, 'short')} color={GRN} size={56}>a short list → test every set</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const END = scene.frames;
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const SETS = [...WITH, ...WITHOUT];
  const PX = 80, PY = 130, PW = 1760, PH = 640;
  const head = (label: string, start: number, strikeAt: number) => (
    <>
      <Chip x={130} y={165} start={start} color={RED} soft size={56}>{label}</Chip>
      <Strike x={118} y={200} w={190} start={strikeAt} />
    </>
  );
  const cardsA = [1, 3, 5, 6, 7, 8];
  const cardsB = [1, 2, 5, 6, 7, 9];
  const six = (x: number, y: number, vals: (number | undefined)[], o: number, s = 0.7) => vals.map((v, j) => <Cd key={j} v={v} x={x + j * 94} y={y} s={s} o={o} />);
  return (
    <>
      {/* E: 8 */}
      <Panel x={PX} y={PY} w={PW} h={PH} start={0} end={L[2]} />
      {head('E · 8', 0, w(1, 'order'))}
      <Chip x={440} y={165} start={w(0, 'skip')} end={L[1]} color={RED} soft size={52}>skip the median clue</Chip>
      {SETS.map((s, k) => <Chip key={k} x={150 + (k % 4) * 420} y={300 + Math.floor(k / 4) * 100} start={w(0, 'eight', 1) + k * 3} end={L[1]} color={BLU} soft size={52}>{s.join(' + ')}</Chip>)}
      <EqSplit x={150} y={560} size={68} parts={[[T`8 \text{ sets add to}`, w(0, 'eight', 1)], [T`15`, w(0, 'fifteen')]]} end={L[1]} />
      {/* idx 1: both orders */}
      {PAIRS.map(([a, b], k) => (
        <div key={k}>
          <Chip x={150 + k * 330} y={300} start={k === 0 ? w(1, 'one') : w(1, 'also') + k * 5} end={L[2]} color={VIO} soft size={56}>{a}, {b}</Chip>
          <div style={{ opacity: 1 - 0.65 * ease(f, w(1, 'no'), 8) }}>
            <Chip x={150 + k * 330} y={420} start={k === 0 ? w(1, 'nine', 1) : w(1, 'also') + 18 + k * 5} end={L[2]} color={AMB} soft size={56}>{b}, {a}</Chip>
          </div>
          <Strike x={150 + k * 330 - 6} y={462} w={170} start={w(1, 'no')} end={L[2]} />
        </div>
      ))}
      <Label x={1700} y={360} start={w(1, 'eight')} end={L[2]} size={80} weight={900} color={RED}>= 8</Label>
      <Label x={960} y={600} start={w(1, 'but')} end={L[2]} size={64} weight={900} color={RED}>a set has no order</Label>

      {/* B: 3 */}
      <Panel x={PX} y={PY} w={PW} h={PH} start={L[2]} end={L[3]} />
      {head('B · 3', L[2], L[3] - 24)}
      {PAIRS.map(([a, b], k) => <PairChip key={k} x={190 + k * 400} y={330} a={a} b={b} color={PC[k]} start={L[2] + 4 + k * 3} end={L[3]} dim={k === 0 ? w(2, 'one', 1) : INF} size={60} />)}
      <Label x={290} y={430} start={w(2, 'one', 1)} end={L[3]} size={56} weight={900} color={RED}>missed</Label>

      {/* A: 2 */}
      <Panel x={PX} y={PY} w={PW} h={PH} start={L[3]} end={END} />
      {head('A · 2', L[3], L[5] - 4)}
      <Win from={L[3]} to={L[4]}>
        {Array.from({ length: 6 }, (_, j) => <Cd key={j} x={601 + j * 122} y={330} s={0.9} />)}
        <Ring x={601 + 2 * 122 - 12} y={318} w={132} h={177} start={w(3, 'third')} color={RED} />
        <Label x={960} y={545} start={w(3, 'median')} size={64} weight={900} color={RED}>median = 3rd card?</Label>
      </Win>
      <Label x={150} y={320} start={w(4, 'two')} center={false} size={56} weight={900}>{'{2, 4, 9}'}</Label>
      <Label x={150} y={500} start={w(4, 'three')} center={false} size={56} weight={900}>{'{3, 4, 8}'}</Label>
      <Win from={w(4, 'two')} to={INF}>{six(560, 295, cardsA, 1)}</Win>
      <Win from={w(4, 'three')} to={INF}>{six(560, 475, cardsB, 1)}</Win>
      {[295, 475].map((y, k) => (
        <div key={k}>
          <Ring x={560 + 2 * 94 - 8} y={y - 8} w={100} h={135} start={w(4, 'pass')} end={w(4, 'both')} color={RED} />
          <WideRing x={560 + 2 * 94 - 8} y={y - 8} start={w(4, 'both')} />
          <Cross x={1180} y={y + 30} start={w(4, 'cards') + k * 6} size={64} />
        </div>
      ))}

      {/* D: 6 */}
      <Panel x={PX} y={PY} w={PW} h={PH} start={L[5]} end={END} />
      {head('D · 6', w(5, 'six'), w(6, 'six'))}
      <EqSplit x={150} y={330} size={72} parts={[[T`\square + \square =`, w(5, 'must')], [T`10`, w(5, 'ten')]]} lastColor={GRN} />
      {PAIRS.map(([a, b], k) => <PairChip key={k} x={150 + k * 400} y={500} a={a} b={b} color={PC[k]} start={w(6, 'four') + k * 6} size={60} />)}
      <Label x={960} y={650} start={w(6, 'too')} size={72} weight={900} color={RED}>too many</Label>
    </>
  );
};
const WideRing: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return <div style={{ position: 'absolute', left: x, top: y, width: lerp(100, 194, p), height: 135, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${RED}` }} />;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      {Array.from({ length: 11 }, (_, i) => <Cd key={i} v={i + 1} x={438 + i * 96} y={230} s={0.7} o={ease(f, w(0, 'one') - 10 + i * 4, 8)} />)}
      <VCard y={400} w={1800} sz={52} m={[w(0, 'numbered'), w(0, 'you'), at(scene, 1), w(2, 'median'), w(3, 'how')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1240} sz={48} y={240} />
    {Array.from({ length: 11 }, (_, i) => <Cd key={i} v={i + 1} x={60 + i * 80} y={680} s={0.6} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const V11 = (i: number) => 524 + i * 80;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const flyT = w(1, 'taken');
  const pk = ease(f, flyT, 24);
  const chipT = [w(2, 'one'), w(2, 'two'), w(2, 'three'), w(2, 'four'), w(2, 'five')];
  const VP: [number, number][] = [[1, 11], [2, 10], [3, 9], [4, 8], [5, 7]];
  const VCOL = [GRN, VIO, AMB, BLU, '#ec4899'];
  const RYB = 470;
  return (
    <>
      <Win from={0} to={L2}>
        {Array.from({ length: 11 }, (_, i) => i === 5 ? (
          <Cd key={i} v={6} x={lerp(V11(i), 1192, pk)} y={lerp(135, 430, pk)} s={lerp(0.6, 0.8, pk)} ring={pk > 0.95 ? GRN : undefined} bd={pk > 0.95 ? GRN : '#cfd4e2'} />
        ) : <Cd key={i} v={i + 1} x={V11(i)} y={135} s={0.6} />)}
        <Tray x={1030} y={330} w={420} h={250} label="Pat" kind="pat" start={flyT - 16} />
        <EqSplit x={100} y={290} size={64} parts={[[T`1 + 2 + \dots + 11 =`, w(0, 'one')], [T`66`, w(0, 'sixty-six')]]} lastColor={GRN} />
        <EqSplit x={100} y={420} size={64} parts={[[T`\dfrac{66}{11} =`, w(0, 'sixty-six', 1)], [T`6`, w(0, 'six', 1)]]} lastColor={GRN} />
        <Chip x={560} y={460} start={w(0, 'both')} end={at(scene, 1)} color={GRN} soft size={52}>both means are 6</Chip>
        <EqSplit x={100} y={660} size={68} parts={[[T`3 \times 6 =`, w(1, 'three', 1)], [T`18`, w(1, 'eighteen')]]} lastColor={VIO} />
      </Win>
      <Win from={L2} to={INF}>
        <Tray x={100} y={140} w={420} h={250} label="Pat" kind="pat" start={L2} />
        <Cd v={6} x={262} y={240} s={0.8} ring={GRN} bd={GRN} />
        <EqSplit x={620} y={175} size={68} parts={[[T`\square + \square =`, w(2, 'add')], [T`12`, w(2, 'twelve')]]} lastColor={GRN} />
        {Array.from({ length: 11 }, (_, i) => i === 5 ? <Cd key={i} x={V11(i)} y={RYB} s={0.6} ghost ghostText={f >= L3 ? '6' : ''} /> : <Cd key={i} v={i + 1} x={V11(i)} y={RYB} s={0.6} />)}
        <Arcs y={RYB - 6} arcs={VP.map(([a, b], k) => ({ x1: V11(a - 1) + 36, x2: V11(b - 1) + 36, h: [136, 108, 80, 52, 26][k], color: VCOL[k], start: chipT[k] + 4, glow: L3 + 24 }))} />
        {VP.map(([a, b], k) => <PairChip key={k} x={150 + k * 330} y={620} a={a} b={b} color={VCOL[k]} start={chipT[k]} check={w(3, 'every') + k * 6} size={56} />)}
        <Label x={960} y={735} start={w(3, 'balanced')} size={64} weight={900} color={GRN}>balanced around 6</Label>
      </Win>
      <Confetti x={1620} y={330} start={L4} seed={7} />
      <Badge x={1620} y={330} value="5" start={L4} />
      <Label x={1620} y={470} start={L4} size={72} weight={900} color={OK}>sets</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'two')} end={L2} size={80} weight={900}>Two piles, one mean</Label>
      <Chip x={960} y={400} center start={wd(scene, 0, 'all')} end={L2} color={GRN} size={64}>the mean of ALL the cards</Chip>
      <Label x={960} y={240} start={wd(scene, 1, 'fixes')} end={L3 + 400} size={80} weight={900} color={GRN}>That fixes the total</Label>
      <Chip x={960} y={400} center start={wd(scene, 1, 'let')} end={L3 + 400} color={VIO} soft size={64}>the median pins down the rest</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy dealing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-mean': Mean,
  'sol1-median': Median,
  'sol1-pairs': Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three face-down cards in a pile, "mean = mean", the rest fanned. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two Fair', <span key="u" style={{ color: RED }}>Piles?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {[0, 1, 2].map((k) => <Cd key={k} x={200 + k * 22} y={20 + k * 14} s={1} flip={1} rot={-8 + k * 8} />)}
      <div style={{ position: 'absolute', left: 120, top: 235, background: AMB, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)', whiteSpace: 'nowrap' }}>mean = mean</div>
      {[2, 3, 4, 5, 7, 8].map((v, k) => {
        const a = -30 + k * 12;
        return <Cd key={v} x={30 + k * 100} y={390 + Math.abs(k - 2.5) * 14} s={0.9} rot={a} />;
      })}
    </div>
  </ThumbFrame>
);

export type { Scene };
