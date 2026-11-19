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

export const SLUG = '2026-11-18-digit-product-24';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.26)';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.24)';
const NEU = '#dfe3ee';
const RED = C.red;

/** Scene-relative frame of a spoken phrase in line i (from the WAV's speech timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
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
/** Frame (scene-relative) just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  return s.lines[i].from + ws[ws.length - 1][1] + 12;
};

const Fr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const grey = (s: string | number) => T`\textcolor{#b3b9c6}{${s}}`;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string | React.ReactNode; size?: number; color?: string; center?: boolean; dim?: number }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, dim,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (dim ?? 1) }}>
      {typeof tex === 'string' ? <Tex tex={tex} size={size} color={color} /> : tex}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; textColor?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, textColor, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: textColor ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Red line through a row (strike). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Cross: React.FC<{ cx: number; cy: number; r?: number; start: number; end?: number }> = ({ cx, cy, r = 70, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: cx - r, top: cy - r }} width={2 * r} height={2 * r} viewBox="0 0 100 100">
      <path d={`M10 10 L${10 + 80 * p} ${10 + 80 * p}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <path d={`M90 10 L${90 - 80 * p} ${10 + 80 * p}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={50} height={50} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


const BLU = C.blue;
const AMB = C.amber;
const MET = '#8d9ab3';

// ---------- extra building blocks ----------
/** Several Tex parts on one baseline, each fading in at its own frame (so a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = true, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** A number card. 2-digit tiles green, 3-digit tiles purple. `numAt` delays the number (the slot shows empty until then). */
const Tile: React.FC<{ x: number; y: number; n: string; start: number; end?: number; size?: number; color?: string; dashed?: boolean; numAt?: number; hot?: boolean; strikeAt?: number }> = ({
  x, y, n, start, end = INF, size = 52, color, dashed = false, numAt, hot = false, strikeAt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = color ?? (n.length >= 3 ? VIO : GRN);
  const w = Math.round(n.length * size * 0.6 + 52);
  const h = Math.round(size * 1.65);
  const p = pop(f, start);
  const showNum = numAt === undefined || f >= numAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: hot ? (n.length >= 3 ? VT : GT) : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? MET : col}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {showNum ? n : ''}
      {strikeAt !== undefined && f >= strikeAt && (
        <div style={{ position: 'absolute', left: -8, top: h / 2 - 8, width: (w + 16) * ease(f, strikeAt, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />
      )}
    </div>
  );
};

/** A digit set drawn as digit chips in a rounded group (never as curly braces). */
const SetGroup: React.FC<{ x: number; y: number; digits: number[]; start: number; end?: number; dashed?: boolean; hot?: number[]; color?: string; dim?: number; hotAt?: number }> = ({
  x, y, digits, start, end = INF, dashed = false, hot = [], color = VIO, dim = 1, hotAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const w = digits.length * 80 + 28;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 104, boxSizing: 'border-box', borderRadius: 30, border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? MET : color}`, background: dashed ? 'rgba(255,255,255,0.6)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
      transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {digits.map((d, i) => {
        const hl = hot.includes(i) && f >= hotAt;
        return (
          <div key={i} style={{ width: 66, height: 66, borderRadius: '50%', background: hl ? AMB : dashed ? '#eef0f6' : VT, color: hl ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>{d}</div>
        );
      })}
    </div>
  );
};

/** One round digit chip (a piece of 24, or a digit option). */
const Dig: React.FC<{ x: number; y: number; v: string; start: number; end?: number; color?: string; r?: number; ghost?: boolean; red?: boolean; size?: number }> = ({ x, y, v, start, end = INF, color = VIO, r = 36, ghost = false, red = false, size = 44 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: (ghost ? 0.3 : 1) * ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: red ? '#fff' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: ghost ? 'none' : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {v}
    </div>
  );
};

/** The locker door: grey-blue metal, vents, a window with three digit slots. */
const Locker: React.FC<{ x: number; y: number; h: number; digits?: string[]; start?: number; end?: number; op?: number; color?: string }> = ({ x, y, h, digits = ['?', '?', '?'], start = 0, end = INF, op = 1, color = '#cfd8e6' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = (h * 300) / 560;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * op * (1 - ease(f, end - 7, 7)) }} width={w} height={h} viewBox="0 0 300 560">
      <rect x={10} y={10} width={280} height={540} rx={26} fill={color} stroke={MET} strokeWidth={9} />
      <rect x={34} y={34} width={232} height={492} rx={16} fill="none" stroke={MET} strokeWidth={4} opacity={0.5} />
      {[60, 92, 124].map((vy) => <rect key={vy} x={70} y={vy} width={160} height={14} rx={7} fill={MET} />)}
      <rect x={45} y={190} width={210} height={100} rx={16} fill="#fff" stroke={MET} strokeWidth={6} />
      {digits.map((d, i) => <text key={i} x={87 + i * 63} y={262} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">{d}</text>)}
      <rect x={228} y={350} width={30} height={100} rx={13} fill={MET} />
      {[470, 498].map((vy) => <rect key={vy} x={70} y={vy} width={160} height={12} rx={6} fill={MET} />)}
    </svg>
  );
};

/** Maya: a simple girl icon. */
const Maya: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }} width={220} height={360} viewBox="0 0 220 360">
      <ellipse cx={110} cy={100} rx={70} ry={78} fill="#5a3d2b" />
      <path d="M30 355 Q30 185 110 185 Q190 185 190 355 Z" fill={VIO} />
      <circle cx={110} cy={108} r={52} fill="#f2c9a0" />
      <path d="M58 98 Q110 40 162 98 Q150 70 110 66 Q70 70 58 98 Z" fill="#5a3d2b" />
      <circle cx={92} cy={112} r={6} fill={C.ink} />
      <circle cx={128} cy={112} r={6} fill={C.ink} />
      <path d="M90 134 Q110 150 130 134" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; hl1?: number; hl2?: number; n?: string }> = ({ x = 60, y = 150, w, sz, hl1 = INF, hl2 = INF, n = '24' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      How many whole numbers {hl1 >= INF ? <span>from 1 to 999</span> : <Mark on={hl1}>from 1 to 999</Mark>} have digits whose {hl2 >= INF ? <span>product is {n}</span> : <Mark on={hl2}>product is {n}</Mark>}?
    </div>
  );
};
const CHOICES = ['19', '21', '24', '25', '27'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulse?: number }> = ({ x, y, size, pulse }) => {
  const f = useCurrentFrame();
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transformOrigin: '0 50%', ...fadeUp(f, 0, 8), transform: `${fadeUp(f, 0, 8).transform ?? ''} scale(${1 + 0.07 * pl})` }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** Plain card with a coloured border (trap cards, side cards). */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mult = wf(scene, 0, 'multiply');
  const t24 = wf(scene, 0, 'twenty four');
  return (
    <>
      <Locker x={250} y={190} h={620} />
      <Maya x={800} y={400} start={wf(scene, 0, 'maya')} />
      <Label x={910} y={770} start={wf(scene, 0, 'maya')} size={48} color={C.muted}>Maya</Label>
      <div style={{ position: 'absolute', left: 1010, top: 200, width: 760, height: 190, boxSizing: 'border-box', borderRadius: 70, background: '#fff', border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, mult, 10), transform: `scale(${0.9 + 0.1 * ease(f, mult, 12)})` }} />
      <div style={{ position: 'absolute', left: 960, top: 420, width: 34, height: 34, borderRadius: '50%', background: '#fff', border: `5px solid ${C.line}`, opacity: ease(f, mult, 10) }} />
      <div style={{ position: 'absolute', left: 925, top: 480, width: 22, height: 22, borderRadius: '50%', background: '#fff', border: `5px solid ${C.line}`, opacity: ease(f, mult, 10) }} />
      <EqSplit x={1390} y={255} size={56} parts={[[T`\square \times \square\,(\times \square) =`, mult], [T`24`, t24]]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const LX = (i: number) => 100 + i * 215;
  const first = wf(scene, 1, 'lockers');
  return (
    <>
      <QCard w={1800} sz={52} hl1={wf(scene, 0, 'from one to nine')} hl2={wf(scene, 0, 'product is twenty four')} />
      <ChoiceRow x={60} y={365} size={48} pulse={wf(scene, 1, 'here are the choices')} />
      <Locker x={LX(0)} y={520} h={290} />
      <Label x={LX(0) + 78} y={470} start={wf(scene, 0, 'numbers')} size={44} color={C.muted}>?</Label>
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <span key={i}>
          <Locker x={LX(i)} y={520} h={290} op={0.5} start={first + (i - 1) * 5} />
          <Label x={LX(i) + 78} y={470} start={first + (i - 1) * 5} size={44} color={C.muted}>?</Label>
        </span>
      ))}
      <Label x={1790} y={640} start={first + 40} size={80} weight={900} color={C.muted}>…</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tile = wf(scene, 1, 'one hundred twenty three');
  const goal = wf(scene, 2, 'count every');
  return (
    <>
      <QCard w={1800} sz={40} />
      <ChoiceRow x={60} y={262} size={38} />
      <Tile x={240} y={470} n="123" start={tile} size={64} />
      <Eq x={530} y={488} start={wf(scene, 1, 'one times two')} tex={T`\rightarrow`} size={80} color={C.muted} />
      <EqSplit x={640} y={480} center={false} size={72} parts={[[T`1 \times 2 \times 3 =`, wf(scene, 1, 'one times two')], [T`6`, wf(scene, 1, 'just six', 1)]]} />
      <Label x={640} y={600} start={wf(scene, 1, 'just six', 1) + 6} center={false} size={44} color={C.muted}>not our target</Label>
      <Chip x={160} y={720} start={goal} color={GRN} soft size={44}>count every number up to 999 whose digits multiply to 24</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} />
    <ChoiceRow x={60} y={430} size={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two digits ----------
const CX = [250, 960, 1620];
const Sol1Two: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const hd = (k: number) => wf(scene, 0, 'one two or three', [0, 1, 3][k]);
  const row = (n: number) => 280 + n * 100;
  return (
    <>
      {['1 digit', '2 digits', '3 digits'].map((t, k) => (
        <Chip key={k} x={CX[k]} y={180} center start={hd(k)} color={k === 2 ? VIO : GRN} soft size={52}>{t}</Chip>
      ))}
      <Label x={CX[0]} y={290} start={wf(scene, 1, 'the product is')} size={40}>product = the digit</Label>
      <Chip x={CX[0]} y={400} center start={wf(scene, 1, 'no digit is')} color={RED} size={52}>none</Chip>
      <Label x={CX[0]} y={490} start={wf(scene, 1, 'no digit is')} size={38} color={RED}>no digit is 24</Label>
      <Eq x={580} y={row(0)} start={wf(scene, 2, 'three times eight')} tex={T`3 \times 8 = 24`} color={GRN} />
      <Eq x={580} y={row(1)} start={wf(scene, 2, 'four times six')} tex={T`4 \times 6 = 24`} color={GRN} />
      <Eq x={580} y={row(2)} start={wf(scene, 3, 'two times twelve')} tex={T`2 \times 12 = 24`} />
      <Strike x={570} y={row(2) + 36} w={420} start={wf(scene, 3, "twelve isn't")} />
      <Label x={580} y={row(2) + 90} start={wf(scene, 3, "twelve isn't")} center={false} size={44} color={RED}>12 is not a digit</Label>
      <Tile x={960} y={row(0) - 8} n="38" start={wf(scene, 4, 'thirty eight')} size={48} />
      <Tile x={1090} y={row(0) - 8} n="83" start={wf(scene, 4, 'eighty three')} size={48} />
      <Tile x={960} y={row(1) - 8} n="46" start={wf(scene, 4, 'forty six')} size={48} />
      <Tile x={1090} y={row(1) - 8} n="64" start={wf(scene, 4, 'sixty four')} size={48} />
      <Chip x={CX[1]} y={720} center start={wf(scene, 4, "that's four")} color={GRN} size={52}>4 numbers</Chip>
    </>
  );
};

// ---------- solution 1: three digits ----------
const RUNGS = ['8', '7', '6', '5', '4', '3', '2 or less'];
const SKIPPED = [false, true, false, true, false, false, false];
const Ladder: React.FC<{ appear: number; lit: number[] }> = ({ appear, lit }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  return (
    <>
      {RUNGS.map((r, i) => {
        const on = f >= lit[i];
        const cur = on && f < (lit[i + 1] ?? INF) && !SKIPPED[i];
        const skip = on && SKIPPED[i];
        const done = on && !cur && !skip;
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: 190 + i * 92, width: 240, height: 70, boxSizing: 'border-box', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i === 6 ? 38 : 46, fontWeight: 900,
            background: cur ? GRN : '#fff', color: cur ? '#fff' : skip ? MET : done ? C.ink : MET, border: `5px solid ${cur || done ? GRN : C.line}`, opacity: ease(f, appear + i * 3, 8), boxShadow: cur ? '0 6px 18px rgba(12,194,129,0.35)' : 'none' } as React.CSSProperties}>
            {r}
            {skip && <div style={{ position: 'absolute', left: 20, right: 20, top: 29, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        );
      })}
    </>
  );
};

const FX = 1130, FY = [230, 360, 490, 620];
const Sol1Three: SceneComponent = ({ scene }) => {
  const rl = [wf(scene, 1, 'biggest digit eight'), wf(scene, 2, 'seven'), wf(scene, 2, 'biggest digit six'), wf(scene, 4, 'five'), wf(scene, 4, 'biggest digit four'), wf(scene, 5, 'biggest digit three'), wf(scene, 6, 'every digit two or less')];
  const g1 = wf(scene, 1, 'one and three', 2), g2 = wf(scene, 3, 'one and four', 2), g3 = wf(scene, 3, 'two and two', 2), g4 = wf(scene, 4, 'two and three', 2);
  const P1 = 300, P2 = 420, P3 = 570;
  const rows = (big: string, prod: string, s: number, e: number) => (
    <>
      <Eq x={360} y={P1} start={s} end={e} tex={T`${big} \times \square \times \square`} size={64} />
      <Eq x={360} y={P2} start={s + 14} end={e} tex={T`\square \times \square = ${prod}`} size={64} />
    </>
  );
  return (
    <>
      <Ladder appear={wf(scene, 0, 'list them neatly')} lit={rl} />
      <Label x={FX + 134} y={175} start={g1 - 20} size={40} color={C.muted}>digit sets</Label>
      {rows('8', '3', rl[0], rl[1])}
      <Dig x={400} y={P3} v="1" start={wf(scene, 1, 'one and three', 0)} end={rl[1]} color={BLU} />
      <Dig x={500} y={P3} v="3" start={wf(scene, 1, 'one and three', 2)} end={rl[1]} color={MET} />
      <Chip x={360} y={190} start={wf(scene, 2, "seven doesn't")} end={rl[3]} color={MET} soft size={42}>7 doesn't divide 24</Chip>
      {rows('6', '4', rl[2], rl[3])}
      <Dig x={400} y={P3} v="1" start={wf(scene, 3, 'one and four', 0)} end={rl[3]} color={BLU} />
      <Dig x={500} y={P3} v="4" start={wf(scene, 3, 'one and four', 2)} end={rl[3]} color={MET} />
      <Dig x={700} y={P3} v="2" start={wf(scene, 3, 'two and two', 0)} end={rl[3]} color={BLU} />
      <Dig x={800} y={P3} v="2" start={wf(scene, 3, 'two and two', 2)} end={rl[3]} color={BLU} />
      <Chip x={360} y={190} start={wf(scene, 4, "five doesn't")} end={rl[4]} color={MET} soft size={42}>5 doesn't divide 24</Chip>
      {rows('4', '6', rl[4], rl[5])}
      <Label x={360} y={505} start={wf(scene, 4, 'each four or less')} end={rl[5]} center={false} size={42} color={C.muted}>each 4 or less</Label>
      <Dig x={400} y={P3 + 20} v="2" start={wf(scene, 4, 'two and three', 0)} end={rl[5]} color={BLU} />
      <Dig x={500} y={P3 + 20} v="3" start={wf(scene, 4, 'two and three', 2)} end={rl[5]} color={MET} />
      {rows('3', '8', rl[5], rl[6])}
      <Dig x={400} y={P3} v="1" start={wf(scene, 5, 'using one two or three', 1)} end={rl[6]} color={BLU} />
      <Dig x={500} y={P3} v="2" start={wf(scene, 5, 'using one two or three', 2)} end={rl[6]} color={BLU} />
      <Dig x={600} y={P3} v="3" start={wf(scene, 5, 'using one two or three', 4)} end={rl[6]} color={MET} />
      <Chip x={720} y={P3 - 34} start={wf(scene, 5, 'no pair')} end={rl[6]} color={RED} size={46}>no pair</Chip>
      <EqSplit x={360} y={P1} center={false} size={70} parts={[[T`2 \times 2 \times 2 =`, wf(scene, 6, 'two times two')], [T`8`, wf(scene, 6, 'just eight')]]} />
      <Chip x={360} y={P2 + 20} start={wf(scene, 6, 'the most')} color={RED} soft size={44}>the most you can make: 8</Chip>
      <SetGroup x={FX} y={FY[0]} digits={[1, 3, 8]} start={g1} />
      <SetGroup x={FX} y={FY[1]} digits={[1, 4, 6]} start={g2} />
      <SetGroup x={FX} y={FY[2]} digits={[2, 2, 6]} start={g3} />
      <SetGroup x={FX} y={FY[3]} digits={[2, 3, 4]} start={g4} />
    </>
  );
};

// ---------- solution 1: orders ----------
const GX = [130, 520, 910, 1300], GY = 240;
const Sol1Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const six = wf(scene, 1, 'six ways');
  const bx = [690, 880, 1070];
  const hop = [wf(scene, 2, 'six can'), wf(scene, 2, 'go in'), wf(scene, 2, 'just three')];
  const hopI = hop.filter((t) => f >= t).length - 1;
  const swapT = wf(scene, 2, 'swapping them');
  const ans = wf(scene, 5, 'twenty five');
  const end = lineEnd(scene, 5);
  const slot = (i: number, txt: string, col: string, vis: boolean) =>
    vis ? <Dig key={i} x={bx[i] + 70} y={550} v={txt} start={0} color={col} r={52} size={62} /> : null;
  return (
    <>
      <Label x={130} y={165} start={wf(scene, 0, 'four digit sets')} center={false} size={42} color={C.muted}>4 digit sets</Label>
      <SetGroup x={GX[0]} y={GY} digits={[1, 3, 8]} start={wf(scene, 0, 'one three eight')} />
      <SetGroup x={GX[1]} y={GY} digits={[1, 4, 6]} start={wf(scene, 0, 'one four six')} />
      <SetGroup x={GX[2]} y={GY} digits={[2, 2, 6]} start={wf(scene, 0, 'two two six')} hot={[0, 1]} hotAt={swapT} />
      <SetGroup x={GX[3]} y={GY} digits={[2, 3, 4]} start={wf(scene, 0, 'two three four')} />
      {[0, 1, 3].map((g, k) => <Chip key={g} x={GX[g] + 134} y={GY + 118} center start={six + k * 8} color={GRN} soft size={44}>×6</Chip>)}
      {/* L1: three slots and the 3 x 2 x 1 count */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: bx[i], top: 480, width: 140, height: 140, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 20, background: '#fff', opacity: ease(f, wf(scene, 1, 'ordered'), 8) * (f < L2 ? 1 : 0) }} />
      ))}
      <Label x={bx[0] + 70} y={640} start={wf(scene, 1, 'three choices')} end={L2} size={42}>3 choices</Label>
      <Label x={bx[1] + 70} y={640} start={wf(scene, 1, 'two for')} end={L2} size={42}>2</Label>
      <Label x={bx[2] + 70} y={640} start={wf(scene, 1, 'then one')} end={L2} size={42}>1</Label>
      <Eq x={960} y={710} center start={wf(scene, 1, 'then one')} end={L2} tex={T`3 \times 2 \times 1 = 6`} size={72} />
      {/* L2: the two 2s are interchangeable; the 6 hops through the three spots */}
      {f >= L2 && f < L3 && [0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: bx[i], top: 480, width: 140, height: 140, boxSizing: 'border-box', border: `5px solid ${MET}`, borderRadius: 20, background: '#fff', opacity: ease(f, L2, 8) }} />
      ))}
      {f >= L2 && f < L3 && hopI < 0 && f >= wf(scene, 2, 'two twos') && (
        <>
          {slot(0, '2', BLU, true)}
          {slot(1, '2', BLU, true)}
        </>
      )}
      {f >= L2 && f < L3 && hopI >= 0 && [0, 1, 2].map((i) => slot(i, hopI === i ? '6' : '2', hopI === i ? AMB : BLU, true))}
      <Chip x={GX[2] + 134} y={175} center start={wf(scene, 2, 'changes nothing')} end={L3} color={GRN} size={44}>same!</Chip>
      <Label x={960} y={640} start={wf(scene, 2, 'just three')} end={L3} size={44} color={GRN}>3 spots</Label>
      <Chip x={GX[2] + 134} y={GY + 118} center start={wf(scene, 2, 'just three')} color={GRN} soft size={44}>×3</Chip>
      {/* L3: the three numbers */}
      <Tile x={540} y={500} n="226" start={wf(scene, 3, 'two hundred twenty six')} end={L4} size={64} />
      <Tile x={830} y={500} n="262" start={wf(scene, 3, 'two hundred sixty two')} end={L4} size={64} />
      <Tile x={1120} y={500} n="622" start={wf(scene, 3, 'six hundred twenty two')} end={L4} size={64} />
      {/* L4: three-digit total */}
      <EqSplit x={960} y={640} end={L5} size={76} parts={[[T`6 + 6 + 6 + 3 =`, wf(scene, 4, 'six plus six')], [T`21`, wf(scene, 4, 'twenty one')]]} lastColor={GRN} />
      {/* L5: add the two-digit numbers */}
      <Chip x={960} y={500} center start={wf(scene, 5, 'four two digit')} color={GRN} size={48}>4 two-digit numbers</Chip>
      <EqSplit x={960} y={640} size={76} parts={[[T`21 + 4 =`, wf(scene, 5, 'add the')], [T`25`, ans]]} lastColor={GRN} />
      <Confetti x={1560} y={600} start={end} seed={5} />
      <Badge x={1560} y={600} value="25" start={end} />
      <Chip x={1560} y={745} center start={end + 6} color={GRN} size={48}>choice D</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: share the factors ----------
type BS = { t: number; boxes: string[][]; vals: string[]; pool: string[]; bad?: boolean; ok?: boolean; hide?: boolean };
const BXS = [615, 875, 1135], BYS = 430, BWS = 170;
const OFF: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-40, 0], [40, 0]], 3: [[-40, -40], [40, -40], [0, 40]], 4: [[-40, -40], [40, -40], [-40, 40], [40, 40]],
};
const pc = (v: string) => (v === '3' ? AMB : v === '6' ? VIO : BLU);
const Boxes: React.FC<{ states: BS[]; start: number; end?: number; hover?: [number, number][]; hoverEnd?: number }> = ({ states, start, end = INF, hover = [], hoverEnd = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let st = states[0];
  for (const s of states) if (f >= s.t) st = s;
  if (st.hide) return null;
  const sc = 0.82 + 0.18 * ease(f, st.t, 7);
  const hv = hover.filter(([t]) => f >= t);
  return (
    <>
      {st.pool.map((v, i) => <Dig key={`p${i}`} x={960 + (i - (st.pool.length - 1) / 2) * 100} y={320} v={v} start={0} color={pc(v)} />)}
      {BXS.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: BYS, width: BWS, height: BWS, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${st.bad && i === 0 ? RED : st.ok && i === 0 ? C.green : MET}`, opacity: ease(f, start, 10) }}>
          {st.boxes[i].map((v, k) => {
            const [dx, dy] = OFF[st.boxes[i].length][k];
            return <div key={k} style={{ position: 'absolute', left: BWS / 2 - 6 + dx - 36, top: BWS / 2 - 6 + dy - 36, width: 72, height: 72, borderRadius: '50%', background: pc(v), color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})` }}>{v}</div>;
          })}
          {st.bad && i === 0 && <div style={{ position: 'absolute', left: 100, top: -64, width: 72, height: 72, borderRadius: '50%', border: `5px solid ${RED}`, background: '#fff', color: RED, fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>}
        </div>
      ))}
      {BXS.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: BYS + BWS + 12, width: BWS, textAlign: 'center', fontSize: 62, fontWeight: 900, color: st.bad && i === 0 ? RED : st.ok && i === 0 ? C.green : C.ink, opacity: ease(f, start + 6, 8) }}>
          {st.vals[i]}{st.bad && i === 0 ? ' ✗' : st.ok && i === 0 ? ' ✓' : ''}
        </div>
      ))}
      {hv.length > 0 && f < hoverEnd && hv.map(([, b], k) => (
        <Dig key={`h${k}`} x={BXS[b] + BWS / 2} y={BYS - 26} v="3" start={0} color={AMB} ghost={k < hv.length - 1} />
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w1 = (p: string, k = 0) => wf(scene, 1, p, k);
  const e: string[][] = [[], [], []];
  const states: BS[] = [
    { t: 0, boxes: e, vals: ['', '', ''], pool: [] },
    { t: w1('twenty four is', 3), boxes: e, vals: ['', '', ''], pool: ['2'] },
    { t: w1('two times two', 2), boxes: e, vals: ['', '', ''], pool: ['2', '2'] },
    { t: w1('times two times three', 1), boxes: e, vals: ['', '', ''], pool: ['2', '2', '2'] },
    { t: w1('times three', 1), boxes: e, vals: ['', '', ''], pool: ['2', '2', '2', '3'] },
    { t: wf(scene, 2, 'empty box'), boxes: e, vals: ['1', '1', '1'], pool: ['2', '2', '2', '3'] },
    // L3
    { t: wf(scene, 3, 'that box'), boxes: [['3'], [], []], vals: ['3', '1', '1'], pool: ['2', '2', '2'] },
    { t: wf(scene, 3, 'one two', 1), boxes: [['3', '2'], [], []], vals: ['6', '1', '1'], pool: ['2', '2'], ok: true },
    { t: wf(scene, 3, 'three times four'), boxes: [['3', '2'], [], []], vals: ['12', '1', '1'], pool: ['2', '2'], bad: true },
    // L4: the three stays alone
    { t: wf(scene, 4, 'stays alone'), boxes: [['3'], [], []], vals: ['3', '1', '1'], pool: ['2', '2', '2'] },
    { t: wf(scene, 4, 'three zero'), boxes: [['3'], ['2', '2', '2'], []], vals: ['3', '8', '1'], pool: [] },
    { t: wf(scene, 4, 'two one'), boxes: [['3'], ['2', '2'], ['2']], vals: ['3', '4', '2'], pool: [] },
    { t: wf(scene, 4, 'one two'), boxes: [['3'], ['2'], ['2', '2']], vals: ['3', '2', '4'], pool: [] },
    { t: wf(scene, 4, 'zero three'), boxes: [['3'], [], ['2', '2', '2']], vals: ['3', '1', '8'], pool: [] },
    // L5: the three takes a two
    { t: wf(scene, 5, 'takes a two'), boxes: [['3', '2'], [], []], vals: ['6', '1', '1'], pool: ['2', '2'] },
    { t: wf(scene, 5, 'two zero'), boxes: [['3', '2'], ['2', '2'], []], vals: ['6', '4', '1'], pool: [] },
    { t: wf(scene, 5, 'one one'), boxes: [['3', '2'], ['2'], ['2']], vals: ['6', '2', '2'], pool: [] },
    { t: wf(scene, 5, 'zero two'), boxes: [['3', '2'], [], ['2', '2']], vals: ['6', '1', '4'], pool: [] },
    { t: L(6), boxes: e, vals: ['', '', ''], pool: [], hide: true },
  ];
  const list4 = ['3-0', '2-1', '1-2', '0-3'], t4 = [wf(scene, 4, 'three zero'), wf(scene, 4, 'two one'), wf(scene, 4, 'one two'), wf(scene, 4, 'zero three')];
  const list5 = ['2-0', '1-1', '0-2'], t5 = [wf(scene, 5, 'two zero'), wf(scene, 5, 'one one'), wf(scene, 5, 'zero two')];
  const hov: [number, number][] = [[wf(scene, 2, 'picks'), 0], [wf(scene, 2, 'a box', 1), 1], [wf(scene, 2, 'three choices'), 2]];
  const two = [850, 1110];
  return (
    <>
      <Chip x={960} y={440} center start={wf(scene, 0, 'pieces of')} end={L(1)} color={GRN} size={72}>pieces of 24</Chip>
      <EqSplit x={960} y={170} end={L(6)} size={64} parts={[[T`24 =`, w1('twenty four is')], [T`2`, w1('two times', 0)], [T`\;\times\; 2`, w1('times two', 1)], [T`\;\times\; 2`, wf(scene, 1, 'times two', 1, 0, 1)], [T`\;\times\; 3`, w1('times three', 1)]]} />
      <Label x={960} y={720} start={w1('three digit boxes')} end={L(2)} size={46} color={C.muted}>3 boxes</Label>
      <Boxes states={states} start={w1('three digit boxes')} end={L(7)} hover={hov} hoverEnd={L(3)} />
      <Label x={960} y={720} start={wf(scene, 2, 'three choices', 1)} end={L(3)} size={46} color={C.muted}>3 choices</Label>
      <Eq x={1420} y={470} start={wf(scene, 3, 'three times four')} end={L(4)} tex={T`3 \times 4 = 12`} color={RED} size={56} />
      <Label x={1420} y={560} start={wf(scene, 3, 'too big')} end={L(4)} center={false} size={44} color={RED}>too big</Label>
      {list4.map((t, i) => <Label key={t} x={1420} y={430 + i * 80} start={t4[i]} end={L(5)} center={false} size={56} weight={900}>{t}</Label>)}
      <Chip x={1420} y={760} start={wf(scene, 4, 'four ways')} end={L(5)} color={GRN} size={50}>4 ways</Chip>
      {list5.map((t, i) => <Label key={t} x={1420} y={430 + i * 80} start={t5[i]} end={L(6)} center={false} size={56} weight={900}>{t}</Label>)}
      <Chip x={1420} y={700} start={wf(scene, 5, 'three ways')} end={L(6)} color={GRN} size={50}>3 ways</Chip>
      <EqSplit x={960} y={400} end={L(7)} size={96} parts={[[T`3 \times (4 + 3) =`, wf(scene, 6, 'three times')], [T`21`, wf(scene, 6, 'twenty one')]]} lastColor={GRN} />
      <Label x={960} y={560} start={wf(scene, 6, 'three digit numbers')} end={L(7)} size={48} color={C.muted}>three-digit numbers</Label>
      {/* L7: two boxes */}
      {two.map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 85, top: 340, width: 170, height: 170, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${MET}`, opacity: ease(f, L(7), 8) * (f < L(8) ? 1 : 0) }} />
      ))}
      <Dig x={two[0]} y={425} v="3" start={wf(scene, 7, 'two spots')} end={L(8)} color={AMB} />
      <Dig x={two[1]} y={425} v="3" start={wf(scene, 7, 'for the three')} end={L(8)} color={AMB} />
      <Label x={960} y={260} start={wf(scene, 7, 'two spots')} end={L(8)} size={50}>2 spots for the 3</Label>
      <Eq x={960} y={505} center start={wf(scene, 7, 'finish each')} end={L(8)} tex={T`\text{3 alone} \rightarrow 8`} size={44} color={C.muted} />
      <Eq x={960} y={560} center start={wf(scene, 7, 'finish each')} end={L(8)} tex={T`\text{3 with a 2} \rightarrow 6 \text{ and } 4`} size={44} color={C.muted} />
      <Label x={960} y={625} start={wf(scene, 7, 'two ways')} end={L(8)} size={50}>2 ways each</Label>
      <EqSplit x={960} y={695} end={L(8)} size={76} parts={[[T`2 \times 2 =`, wf(scene, 7, 'two ways')], [T`4`, wf(scene, 7, 'four just')]]} lastColor={GRN} />
      {/* L8 */}
      <Card x={420} y={250} w={1080} h={400} start={L(8)} color={VIO} />
      <Label x={960} y={320} start={L(8) + 10} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={410} start={wf(scene, 8, 'the list of')} size={62} weight={900} color={VIO}>the list gets long</Label>
      <Label x={960} y={510} start={wf(scene, 8, 'easy to miss')} size={48} color={C.muted}>and one set is easy to miss</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={205} start={s} end={e} color={RED} size={56}>{letter}<span style={{ opacity: 0.6 }}> </span>{val}</Chip>
  );
  const sx = [150, 440, 730, 1020];
  const boxes = wf(scene, 2, 'four sets');
  const six = wf(scene, 2, 'six orders');
  return (
    <>
      <Card x={100} y={170} w={1220} h={570} start={0} />
      {hdr('B', '21', wf(scene, 0, 'twenty one'), L1)}
      {hdr('A', '19', wf(scene, 1, 'nineteen'), L2)}
      {hdr('C', '24', wf(scene, 2, 'twenty four'), L4)}
      {hdr('E', '27', wf(scene, 4, 'twenty seven'), INF)}
      {/* B */}
      <Eq x={150} y={310} start={wf(scene, 0, 'counts only')} end={L1} tex={T`6 + 6 + 6 + 3 = 21`} />
      <Tile x={150} y={500} n="38" start={wf(scene, 0, 'four two digit')} end={L1} size={52} dashed numAt={wf(scene, 0, 'thirty eight')} hot />
      <Tile x={300} y={500} n={'\u00a0\u00a0'} start={wf(scene, 0, 'four two digit')} end={L1} size={52} dashed />
      <Tile x={450} y={500} n={'\u00a0\u00a0'} start={wf(scene, 0, 'four two digit') + 4} end={L1} size={52} dashed />
      <Tile x={600} y={500} n={'\u00a0\u00a0'} start={wf(scene, 0, 'four two digit') + 8} end={L1} size={52} dashed />
      <Label x={780} y={515} start={wf(scene, 0, 'forgets')} end={L1} center={false} size={50} color={RED}>forgot these</Label>
      {/* A */}
      <Eq x={150} y={310} start={wf(scene, 1, 'four plus six')} end={L2} tex={T`4 + 6 + 6 + 3 = 19`} />
      <SetGroup x={150} y={500} digits={[2, 3, 4]} start={wf(scene, 1, 'set two three four')} end={L2} dashed />
      <Label x={470} y={525} start={wf(scene, 1, 'missed')} end={L2} center={false} size={50} color={RED}>missed</Label>
      {/* C */}
      <Eq x={150} y={310} start={wf(scene, 2, 'four sets')} end={L4} tex={T`4\text{ sets} \times 6 = 24`} />
      <Strike x={140} y={346} w={600} start={wf(scene, 3, 'three orders')} end={L4} />
      {[[1, 3, 8], [1, 4, 6], [2, 2, 6], [2, 3, 4]].map((d, i) => (
        <div key={i}>
          <SetGroup x={sx[i]} y={473} digits={d} start={six + i * 4} end={L4} hot={i === 2 ? [0, 1] : []} hotAt={wf(scene, 3, 'same number')} />
          <Chip x={sx[i] + 134 - (i === 2 ? 70 : 0)} y={610} center start={six + 14 + i * 6} end={L4} color={GRN} soft size={46}>×6</Chip>
        </div>
      ))}
      <Strike x={sx[2] + 134 - 70 - 55} y={646} w={110} start={wf(scene, 3, 'three orders')} end={L4} />
      <Chip x={sx[2] + 134 + 70} y={610} center start={wf(scene, 3, 'three orders')} end={L4} color={GRN} soft size={46}>×3</Chip>
      <Chip x={sx[2] + 134} y={398} center start={wf(scene, 3, 'same number')} end={L4} color={AMB} size={44}>same number</Chip>
      {/* E */}
      <Eq x={150} y={310} start={wf(scene, 4, 'two times twelve')} tex={T`2 \times 12 = 24`} />
      <Strike x={140} y={346} w={470} start={wf(scene, 5, "twelve isn't")} />
      <Label x={650} y={315} start={wf(scene, 5, "twelve isn't")} center={false} size={44} color={RED}>12 is not a digit</Label>
      <Eq x={150} y={440} start={wf(scene, 4, 'three pairs')} tex={T`3\text{ pairs} \times 2 = 6`} />
      <Eq x={150} y={570} start={wf(scene, 4, 'plus')} tex={T`6 + 21 = 27`} />
    </>
  );
};

// ---------- variant ----------
const VLocker = (x: number, y: number, h: number) => <Locker x={x} y={y} h={h} />;
const Variant: SceneComponent = ({ scene }) => {
  const s16 = wf(scene, 0, 'product is sixteen');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCard y={270} w={1800} sz={52} n="16" hl1={wf(scene, 0, 'from one to nine')} hl2={s16} />
      {VLocker(160, 500, 330)}
      <EqSplit x={560} y={590} center={false} size={72} parts={[[T`\square \times \square\,(\times \square) =`, s16], [T`16`, wf(scene, 0, 'sixteen')]]} />
      <Label x={560} y={730} start={wf(scene, 0, 'from one to nine')} center={false} size={48} color={C.muted}>from 1 to 999</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard y={250} w={1240} sz={46} n="16" />
    {VLocker(100, 500, 330)}
    <Eq x={440} y={600} start={0} tex={T`\square \times \square\,(\times \square) = 16`} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const RX = 1090;
  return (
    <>
      <Eq x={100} y={200} start={wf(scene, 0, 'two times eight')} tex={T`2 \times 8 = 16`} color={GRN} />
      <Tile x={500} y={192} n="28" start={wf(scene, 0, 'twenty eight')} size={48} />
      <Tile x={630} y={192} n="82" start={wf(scene, 0, 'eighty two')} size={48} />
      <Eq x={100} y={330} start={wf(scene, 0, 'four times four')} tex={T`4 \times 4 = 16`} color={GRN} />
      <Tile x={500} y={322} n="44" start={wf(scene, 0, 'forty four')} size={48} />
      <Tile x={630} y={322} n="44" start={wf(scene, 0, 'just once')} size={48} dashed strikeAt={wf(scene, 0, 'just once') + 4} />
      <Label x={760} y={342} start={wf(scene, 0, 'just once')} center={false} size={46} color={C.muted}>just once</Label>
      <SetGroup x={RX} y={200} digits={[1, 2, 8]} start={wf(scene, 1, 'one two eight')} />
      <Chip x={RX + 330} y={218} start={wf(scene, 1, 'six numbers')} color={GRN} soft size={46}>×6</Chip>
      <SetGroup x={RX} y={320} digits={[1, 4, 4]} start={wf(scene, 2, 'one four four')} hot={[1, 2]} hotAt={wf(scene, 2, 'repeat')} />
      <Chip x={RX + 330} y={338} start={wf(scene, 2, 'three numbers')} color={GRN} soft size={46}>×3</Chip>
      <SetGroup x={RX} y={440} digits={[2, 2, 4]} start={wf(scene, 2, 'two two four')} hot={[0, 1]} hotAt={wf(scene, 2, 'repeat')} />
      <Chip x={RX + 330} y={458} start={wf(scene, 2, 'three numbers') + 8} color={GRN} soft size={46}>×3</Chip>
      <EqSplit x={100} y={600} center={false} size={64} parts={[[T`6 + 3 + 3 =`, wf(scene, 3, 'six plus three')], [T`12`, wf(scene, 3, 'twelve')]]} />
      <EqSplit x={100} y={700} center={false} size={64} parts={[[T`12 + 3 =`, wf(scene, 3, 'add the')], [T`15`, wf(scene, 3, 'fifteen')]]} lastColor={GRN} />
      <Confetti x={1560} y={700} start={end} seed={7} />
      <Badge x={1560} y={700} value="15" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Label x={960} y={220} start={wf(scene, 0, 'split by')} end={L1 + 400} size={70} weight={900}>split by how many digits</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'list each')} end={L1 + 400} size={70} weight={900} color={GRN}>list each digit set</Label>
      <Label x={960} y={450} start={wf(scene, 0, 'biggest digit')} end={L1 + 400} size={56} weight={800} color={C.muted}>from the biggest digit down</Label>
      <Chip x={960} y={580} center start={wf(scene, 1, 'six when')} end={at(scene, 2, 0.05)} color={VIO} soft size={56}>all different → 6 orders</Chip>
      <Chip x={960} y={700} center start={wf(scene, 1, 'three when')} end={at(scene, 2, 0.05)} color={GRN} soft size={56}>exactly two match → 3 orders</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-two': Sol1Two,
  'sol1-three': Sol1Three,
  'sol1-orders': Sol1Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the locker and its three empty digit boxes. No digit sets, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Digits', 'Multiply', <span key="u" style={{ color: RED }}>to 24?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: 280, height: 520 }}>
        <svg width={280} height={520} viewBox="0 0 300 560">
          <rect x={10} y={10} width={280} height={540} rx={26} fill="#cfd8e6" stroke={MET} strokeWidth={9} />
          <rect x={34} y={34} width={232} height={492} rx={16} fill="none" stroke={MET} strokeWidth={4} opacity={0.5} />
          {[60, 92, 124].map((vy) => <rect key={vy} x={70} y={vy} width={160} height={14} rx={7} fill={MET} />)}
          <rect x={45} y={190} width={210} height={100} rx={16} fill="#fff" stroke={MET} strokeWidth={6} />
          {[0, 1, 2].map((i) => <text key={i} x={87 + i * 63} y={262} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>?</text>)}
          <rect x={228} y={350} width={30} height={100} rx={13} fill={MET} />
          {[470, 498].map((vy) => <rect key={vy} x={70} y={vy} width={160} height={12} rx={6} fill={MET} />)}
        </svg>
      </div>
      <div style={{ marginTop: 8 }}><Tex tex={T`\square \times \square\,(\times \square) = 24`} size={50} /></div>
      <div style={{ position: 'absolute', right: 0, top: 30, transform: 'rotate(8deg)', background: AMB, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 50, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>How many?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
