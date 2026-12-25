import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-digit-product-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.26)';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.24)';
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const MET = '#8d9ab3';
const A = at;

// ---------- small building blocks ----------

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


const Frame: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 30, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** `□ × □ × □ × □ = tail`. Slot i shows digits[i] from fills[i]; hl = highlighted slot. Slot i sits at x + i * 1.7 * s. */
const Prod: React.FC<{ x: number; y: number; s: number; start?: number; end?: number; digits?: string[]; fills?: number[]; hl?: number[]; tail?: string; tailAt?: number; tailColor?: string; faint?: boolean }> = ({
  x, y, s, start = 0, end = INF, digits = [], fills = [], hl = [], tail, tailAt = start, tailColor = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sg = s * 0.7;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), fontSize: s * 0.55, fontWeight: 900 }}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.18, border: `5px ${digits[i] && f >= (fills[i] ?? 0) ? 'solid' : 'dashed'} ${hl.includes(i) ? AMB : digits[i] && f >= (fills[i] ?? 0) ? VIO : MET}`, background: hl.includes(i) ? 'rgba(245,166,35,0.22)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink }}>
            {digits[i] && f >= (fills[i] ?? 0) ? digits[i] : ''}
          </span>
          {i < 3 && <span style={{ width: sg, textAlign: 'center', color: C.muted }}>×</span>}
        </span>
      ))}
      {tail !== undefined && f >= tailAt && (
        <span style={{ marginLeft: sg * 0.3, color: C.muted, opacity: ease(f, tailAt, 8) }}>= <span style={{ color: tailColor }}>{tail}</span></span>
      )}
    </div>
  );
};

/** A row of four boxes (no signs), spacing 220. */
const Boxes: React.FC<{ x: number; y: number; start: number; end?: number; content?: ([string, number, string?] | null)[]; hl?: number; faintOne?: number }> = ({ x, y, start, end = INF, content = [], hl = -1, faintOne = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3].map((i) => {
        const c = content[i];
        const shown = c && f >= c[1];
        return (
          <div key={i} style={{ position: 'absolute', left: i * 220, top: 0, width: 170, height: 170, boxSizing: 'border-box', borderRadius: 26, border: `5px ${shown ? 'solid' : 'dashed'} ${hl === i ? AMB : shown ? VIO : MET}`, background: hl === i ? 'rgba(245,166,35,0.22)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: shown ? (c![2] ?? C.ink) : '#b3b9c6' }}>
            {shown ? c![0] : f >= faintOne ? <span style={{ opacity: 0.45 }}>1</span> : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A small picture of four boxes with some marked: ones listed in `marks` hold a 2. */
const Pic: React.FC<{ x: number; y: number; marks: number[]; start: number; end?: number; txt?: string }> = ({ x, y, marks, start, end = INF, txt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const both = marks.length === 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ width: 64, height: 64, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${marks.includes(i) ? VIO : MET}`, background: marks.includes(i) ? VT : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: marks.length === 1 && marks.includes(i) ? 26 : 40, whiteSpace: 'nowrap', fontWeight: 900 }}>
          {marks.includes(i) ? (both ? '2×2' : '2') : ''}
        </div>
      ))}
      {txt && <span>{txt}</span>}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; hl1?: number; hl2?: number; n?: string }> = ({ x = 60, y = 150, w, sz, start = 0, hl1 = INF, hl2 = INF, n = '12' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      How many {hl1 >= INF ? <span>four-digit</span> : <Mark on={hl1}>four-digit</Mark>} whole numbers have digits whose {hl2 >= INF ? <span>product is {n}</span> : <Mark on={hl2}>product is {n}</Mark>}?
    </div>
  );
};
const CHOICES = ['24', '30', '36', '42', '48'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulse?: number }> = ({ x, y, size, start = 0, pulse }) => {
  const f = useCurrentFrame();
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transformOrigin: '0 50%', ...fadeUp(f, start, 8), transform: `${fadeUp(f, start, 8).transform ?? ''} scale(${1 + 0.07 * pl})` }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** Card with a coloured border (trap cards). */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A red cross over a spot. */
const Cross: React.FC<{ cx: number; cy: number; r?: number; start: number; end?: number }> = ({ cx, cy, r = 60, start, end = INF }) => {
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

/** Digit tile for the 1-9 row; `offAt` greys it out. */
const DigTile: React.FC<{ x: number; y: number; n: string; start: number; offAt: number; lit: boolean }> = ({ x, y, n, start, offAt, lit }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const off = !lit && f >= offAt;
  const on = lit && f >= offAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 110, boxSizing: 'border-box', borderRadius: 18, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: off ? 0.28 : 1,
      background: on ? GT : '#fff', border: `5px solid ${on ? GRN : MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{n}</div>
  );
};

const EmptyBox: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 170, height: 100, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 20 }} />;
};

/** One digit-set row: biggest digit, a bar, then the other three. */
const SetRow: React.FC<{ x: number; y: number; big: string; rest: number[]; start: number; end?: number; hot?: number[]; hotAt?: number }> = ({ x, y, big, rest, start, end = INF, hot, hotAt }) => (
  <>
    <Dig x={x + 44} y={y + 52} v={big} start={start} end={end} r={46} size={56} />
    <Label x={x + 112} y={y + 10} start={start} end={end} size={64} color={C.muted}>|</Label>
    <SetGroup x={x + 150} y={y} digits={rest} start={start} end={end} hot={hot} hotAt={hotAt} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Prod x={250} y={330} s={150} start={-12} tail="12" />
    <Label x={960} y={600} start={A(scene, 0, 0.75)} size={64} weight={900} color={GRN}>How many numbers?</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} start={A(scene, 1)} hl1={A(scene, 1, 0.25)} hl2={A(scene, 1, 0.65)} />
    <ChoiceRow x={60} y={365} size={48} start={A(scene, 2)} pulse={A(scene, 2, 0.1)} />
    <Prod x={300} y={580} s={130} tail="12" />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = A(scene, 1), L2 = A(scene, 2);
  return (
    <>
      <QCard w={1800} sz={40} />
      <ChoiceRow x={60} y={262} size={48} />
      <Prod x={250} y={460} s={120} end={L2} digits={['1', '1', '2', '5']} fills={[A(scene, 0, 0.3), A(scene, 0, 0.42), A(scene, 0, 0.54), A(scene, 0, 0.68)]} tail="10" tailAt={A(scene, 0, 0.85)} />
      <Cross cx={1500} cy={520} r={70} start={L1 + 6} end={L2} />
      <Chip x={250} y={650} start={L1 + 14} end={L2} color={RED} size={56}>10, not 12</Chip>
      <Eq x={250} y={480} start={L2} tex={T`1 \times 1 \times 2 \times \textcolor{#ef4343}{0} = 0`} size={80} />
      <Tile x={250} y={650} n="0" start={A(scene, 2, 0.25)} size={64} color={RED} />
      <Cross cx={1400} cy={520} r={70} start={A(scene, 2, 0.6)} />
      <Chip x={420} y={665} start={A(scene, 2, 0.6)} color={RED} soft size={50}>a 0 ruins it</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} />
    <ChoiceRow x={60} y={430} size={48} />
    <Prod x={80} y={620} s={100} tail="12" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: digit sets ----------
const Sol1Sets: SceneComponent = ({ scene }) => {
  const L1 = A(scene, 1), L2 = A(scene, 2), L3 = A(scene, 3), L4 = A(scene, 4), L5 = A(scene, 5), L6 = A(scene, 6);
  const RY = [345, 465, 585, 712];
  return (
    <>
      <Label x={960} y={120} start={0} size={56} weight={900} color={VIO}>Biggest digit first</Label>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d, i) => (
        <DigTile key={d} x={150 + i * 175} y={195} n={String(d)} start={L1 + i * 5} offAt={A(scene, 1, 0.62)} lit={[1, 2, 3, 4, 6].includes(d)} />
      ))}
      <SetRow x={150} y={RY[0]} big="6" rest={[1, 1, 2]} start={L2 + 20} />
      <Eq x={720} y={RY[0] + 14} start={A(scene, 2, 0.55)} tex={T`6 \times 2 = 12`} size={60} color={GRN} />
      <SetRow x={150} y={RY[1]} big="4" rest={[1, 1, 3]} start={L3 + 20} />
      <Eq x={720} y={RY[1] + 14} start={A(scene, 3, 0.55)} tex={T`4 \times 3 = 12`} size={60} color={GRN} />
      <SetRow x={150} y={RY[2]} big="3" rest={[1, 2, 2]} start={L4 + 20} />
      <Eq x={720} y={RY[2] + 14} start={A(scene, 4, 0.5)} tex={T`3 \times 4 = 12`} size={60} color={GRN} />
      <Tile x={1130} y={RY[2] + 8} n="4" start={A(scene, 4, 0.6)} size={44} strikeAt={A(scene, 4, 0.72)} />
      <Label x={1230} y={RY[2] + 22} start={A(scene, 4, 0.72)} center={false} size={40} color={RED}>no 4 allowed</Label>
      <Chip x={150} y={RY[3] + 6} start={L5 + 10} color={MET} soft size={56}>2 or 1</Chip>
      <Strike x={140} y={RY[3] + 48} w={250} start={A(scene, 5, 0.3)} />
      <Label x={560} y={RY[3] + 22} start={A(scene, 5, 0.45)} center={false} size={50} color={RED}>no 3 to be found</Label>
      <Frame x={110} y={RY[0] - 16} w={1440} h={RY[2] - RY[0] + 136} start={L6} />
      <Chip x={1700} y={RY[1] + 10} center start={L6 + 10} color={GRN} size={60}>3 sets</Chip>
    </>
  );
};

// ---------- solution 1: orders ----------
const SX = (i: number) => 330 + i * 255; // slot x of the s=150 Prod at x=330
const Sol1Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = A(scene, 1), L2 = A(scene, 2), L3 = A(scene, 3), L4 = A(scene, 4), L5 = A(scene, 5);
  const t2 = A(scene, 1, 0.14), s2 = A(scene, 1, 0.36), t6 = A(scene, 1, 0.46), s6 = A(scene, 1, 0.64), ones = A(scene, 1, 0.78);
  // the 2 tries every slot, then settles in slot 1; the 6 tries the three left, then settles in slot 3
  let hl: number[] = [];
  if (f >= t2 && f < s2) hl = [Math.floor((f - t2) / 8) % 4];
  else if (f >= s2 && f < s2 + 10) hl = [1];
  if (f >= t6 && f < s6) hl = [[0, 2, 3][Math.floor((f - t6) / 8) % 3]];
  else if (f >= s6 && f < s6 + 10) hl = [3];
  if (f >= A(scene, 2, 0.5) && f < L3) hl = [0, 2];
  const dig = ['1', '2', '1', '6'];
  const fills = [ones, s2, ones + 8, s6];
  return (
    <>
      {[['1', 0], ['1', 1], ['2', 2], ['6', 3]].map(([d, i]) => (
        <Tile key={i as number} x={500 + (i as number) * 150} y={200} n={d as string} start={A(scene, 0, 0.3) + (i as number) * 8} end={L3} size={64} />
      ))}
      <Prod x={330} y={400} s={150} start={A(scene, 0, 0.62)} end={L3} digits={dig} fills={fills} hl={hl} />
      <Chip x={SX(1) + 75} y={620} center start={s2} end={L3} color={GRN} soft size={56}>4 spots</Chip>
      <Chip x={SX(3) + 75} y={620} center start={s6} end={L3} color={GRN} soft size={56}>3 spots</Chip>
      <Eq x={1330} y={430} start={L2 + 6} end={L3} tex={T`4 \times 3 = 12`} size={64} color={GRN} />
      <Label x={SX(1)} y={740} start={A(scene, 2, 0.5)} end={L3} size={46} color={AMB}>swap the two 1s: same number</Label>
      <Label x={960} y={160} start={L3} size={46} color={C.muted}>one pair, two single digits</Label>
      <SetRow x={200} y={235} big="6" rest={[1, 1, 2]} start={L3 + 4} hot={[0, 1]} hotAt={L3 + 30} />
      <Chip x={900} y={245} start={L3 + 8} color={GRN} soft size={52}>12 orders</Chip>
      <SetRow x={200} y={395} big="4" rest={[1, 1, 3]} start={A(scene, 3, 0.35)} hot={[0, 1]} hotAt={A(scene, 3, 0.45)} />
      <Chip x={900} y={405} start={A(scene, 3, 0.4)} color={GRN} soft size={52}>12 orders</Chip>
      <SetRow x={200} y={555} big="3" rest={[1, 2, 2]} start={A(scene, 3, 0.6)} hot={[1, 2]} hotAt={A(scene, 3, 0.7)} />
      <Chip x={900} y={565} start={A(scene, 3, 0.65)} color={GRN} soft size={52}>12 orders</Chip>
      <EqSplit x={300} y={710} center={false} size={80} parts={[[T`3 \times 12 =`, L4 + 4], [T`36`, A(scene, 5, 0.08)]]} lastColor={GRN} />
      <EmptyBox x={760} y={708} start={L4 + 10} end={A(scene, 5, 0.08)} />
      <Confetti x={1560} y={560} start={A(scene, 5, 0.75)} seed={5} />
      <Badge x={1560} y={560} value="36" start={A(scene, 5, 0.1)} />
      <Chip x={1560} y={740} center start={A(scene, 5, 0.3)} color={GRN} size={56}>Answer: C</Chip>
      <Chime start={A(scene, 5, 0.75)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = A(scene, 1), L2 = A(scene, 2), L3 = A(scene, 3), L4 = A(scene, 4), L5 = A(scene, 5), L6 = A(scene, 6);
  const tryS = A(scene, 2, 0.35), settle = A(scene, 2, 0.62);
  const hl = f >= tryS && f < settle ? Math.floor((f - tryS) / 9) % 4 : f >= settle && f < settle + 10 ? 2 : -1;
  const row1 = [0, 1, 2, 3], row2 = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const px1 = (i: number) => 70 + i * 320, px2 = (i: number) => 70 + i * 300;
  return (
    <>
      <Chip x={120} y={170} start={0} end={L3} color={VIO} size={90}>12</Chip>
      <Eq x={330} y={170} start={A(scene, 1, 0.3)} end={L3} tex={T`= 2 \times 2 \times 3`} size={84} />
      <Chip x={120} y={170} start={L4} end={L5} color={VIO} size={90}>12</Chip>
      <Eq x={330} y={170} start={L4} end={L5} tex={T`= 2 \times 2 \times 3`} size={84} />
      <Dig x={440} y={330} v="2" start={A(scene, 1, 0.55)} end={L3} r={50} size={56} />
      <Dig x={580} y={330} v="2" start={A(scene, 1, 0.6)} end={L3} r={50} size={56} />
      <Dig x={720} y={330} v="3" start={A(scene, 1, 0.65)} end={L2} r={50} size={56} color={GRN} />
      <Boxes x={290} y={440} start={A(scene, 1, 0.78)} end={L3} hl={hl} faintOne={A(scene, 2, 0.15)} content={[null, null, ['3', settle, GRN], null]} />
      <Chip x={290 + 2 * 220 + 85} y={640} center start={settle} end={L3} color={GRN} soft size={56}>4 choices</Chip>
      <Label x={290 + 85} y={640} start={A(scene, 2, 0.15)} end={L3} size={44} color={C.muted}>empty box = 1</Label>
      <Label x={70} y={165} start={L3} end={L4} center={false} size={46} color={VIO}>both 2s in one box</Label>
      {row1.map((i) => <Pic key={i} x={px1(i)} y={235} marks={[i]} start={A(scene, 3, 0.1 + i * 0.07)} end={L4} />)}
      <Chip x={1400} y={170} start={A(scene, 3, 0.37)} end={L4} color={VIO} soft size={50}>4 ways</Chip>
      <Label x={70} y={350} start={A(scene, 3, 0.42)} end={L4} center={false} size={46} color={VIO}>two different boxes</Label>
      {row2.map((m, i) => <Pic key={i} x={px2(i)} y={440} marks={m} start={A(scene, 3, 0.45 + i * 0.07)} end={L4} />)}
      <Chip x={1450} y={330} start={A(scene, 3, 0.87)} end={L4} color={VIO} soft size={50}>6 ways</Chip>
      <Eq x={960} y={600} center start={A(scene, 3, 0.85)} end={L4} tex={T`4 + 6 = 10`} size={84} color={GRN} />
      <Boxes x={290} y={390} start={L4} end={L5} content={[null, null, ['12', A(scene, 4, 0.5), RED], null]} />
      <Dig x={290 + 2 * 220 + 85 - 40} y={325} v="2" start={A(scene, 4, 0.25)} end={L5} r={44} size={50} />
      <Dig x={290 + 2 * 220 + 85 + 40} y={325} v="2" start={A(scene, 4, 0.3)} end={L5} r={44} size={50} />
      <Cross cx={1500} cy={475} r={70} start={A(scene, 4, 0.6)} end={L5} />
      <Label x={960} y={620} start={A(scene, 4, 0.6)} end={L5} size={56} weight={900} color={RED}>12 is not a digit</Label>
      <Eq x={200} y={250} start={L5} tex={T`10 - 1 = 9`} size={96} />
      <Label x={780} y={280} start={A(scene, 5, 0.15)} center={false} size={44} color={C.muted}>minus the 12 box</Label>
      <Eq x={200} y={440} start={A(scene, 5, 0.4)} tex={T`4 \times 9 =`} size={96} />
      <Eq x={640} y={440} start={A(scene, 5, 0.7)} tex={T`36`} size={96} color={GRN} />
      <Label x={200} y={640} start={L6} center={false} size={46} color={C.muted}>few sets? list them. Many sets? share the pieces.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = A(scene, 1), L3 = A(scene, 3), L4 = A(scene, 4);
  const hdr = (letter: string, val: string, start: number, end: number) => (
    <Chip x={150} y={185} start={start} end={end} color={RED} size={56}>{letter}<span style={{ opacity: 0.6 }}> </span>{val}</Chip>
  );
  const sx = [150, 560, 970];
  return (
    <>
      <Card x={100} y={160} w={1700} h={650} start={0} />
      {hdr('A', '24', 0, L1)}
      {hdr('B', '30', L1, L3)}
      {hdr('D', '42', L3, L4)}
      {hdr('E', '48', L4, INF)}
      {/* A */}
      <SetGroup x={sx[0]} y={400} digits={[1, 1, 2, 6]} start={A(scene, 0, 0.3)} end={L1} />
      <SetGroup x={sx[1]} y={400} digits={[1, 1, 3, 4]} start={A(scene, 0, 0.4)} end={L1} />
      <SetGroup x={sx[2]} y={400} digits={[1, 2, 2, 3]} start={A(scene, 0, 0.5)} end={L1} dashed />
      <Label x={sx[2] + 174} y={520} start={A(scene, 0, 0.6)} end={L1} size={50} color={RED}>missed</Label>
      <Eq x={150} y={290} start={A(scene, 0, 0.6)} end={L1} tex={T`2 \times 12 = 24`} size={64} />
      {/* B */}
      <SetGroup x={sx[0]} y={390} digits={[1, 1, 2, 6]} start={L1 + 6} end={L3} />
      <SetGroup x={sx[1]} y={390} digits={[1, 1, 3, 4]} start={L1 + 10} end={L3} />
      <SetGroup x={sx[2]} y={390} digits={[1, 2, 2, 3]} start={L1 + 14} end={L3} />
      <Chip x={sx[0] + 174} y={510} center start={A(scene, 1, 0.3)} end={L3} color={GRN} soft size={44}>12</Chip>
      <Chip x={sx[1] + 174} y={510} center start={A(scene, 1, 0.4)} end={L3} color={GRN} soft size={44}>12</Chip>
      <Chip x={sx[2] + 174} y={510} center start={A(scene, 1, 0.5)} end={L3} color={RED} soft size={44}>6</Chip>
      <Eq x={150} y={280} start={A(scene, 1, 0.65)} end={L3} tex={T`12 + 12 + 6 = 30`} size={64} />
      <SetGroup x={150} y={640} digits={[1, 1, 2, 2]} start={A(scene, 2, 0.15)} end={L3} />
      <Chip x={520} y={655} start={A(scene, 2, 0.2)} end={L3} color={VIO} soft size={48}>two pairs: 6 orders</Chip>
      <Chip x={1050} y={655} start={A(scene, 2, 0.55)} end={L3} color={GRN} soft size={48}>our sets: one pair, 12 orders</Chip>
      {/* D */}
      <Label x={960} y={290} start={A(scene, 3, 0.1)} end={L4} size={46} color={C.muted}>multiples of 12</Label>
      <Tile x={250} y={380} n="12" start={A(scene, 3, 0.35)} end={L4} size={64} />
      <Tile x={500} y={380} n="24" start={A(scene, 3, 0.4)} end={L4} size={64} />
      <Tile x={750} y={380} n="36" start={A(scene, 3, 0.45)} end={L4} size={64} />
      <Tile x={1000} y={380} n="42" start={A(scene, 3, 0.6)} end={L4} size={64} color={RED} dashed strikeAt={A(scene, 3, 0.75)} />
      <Tile x={1250} y={380} n="48" start={A(scene, 3, 0.5)} end={L4} size={64} />
      <Chip x={960} y={620} center start={A(scene, 3, 0.75)} end={L4} color={RED} size={52}>42 is not a multiple of 12</Chip>
      {/* E */}
      <SetGroup x={250} y={330} digits={[1, 1, 3, 4]} start={A(scene, 4, 0.2)} />
      <Label x={705} y={335} start={A(scene, 4, 0.4)} size={72} color={C.muted}>=</Label>
      <SetGroup x={800} y={330} digits={[1, 1, 4, 3]} start={A(scene, 4, 0.35)} />
      <Chip x={700} y={470} center start={A(scene, 4, 0.5)} color={AMB} size={48}>same set</Chip>
      <Eq x={250} y={600} start={A(scene, 4, 0.6)} tex={T`4 \times 12 = 48`} size={72} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={295} w={1800} sz={52} n="8" hl1={A(scene, 0, 0.3)} hl2={A(scene, 0, 0.8)} />
    <Prod x={300} y={560} s={130} tail="8" tailAt={A(scene, 0, 0.85)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard y={275} w={1240} sz={46} n="8" />
    <Prod x={80} y={520} s={100} tail="8" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = A(scene, 1), L2 = A(scene, 2), L3 = A(scene, 3), L4 = A(scene, 4), L5 = A(scene, 5);
  const R = [190, 330, 470];
  return (
    <>
      <SetRow x={100} y={R[0]} big="8" rest={[1, 1, 1]} start={A(scene, 0, 0.3)} />
      <Chip x={660} y={R[0] + 14} start={A(scene, 0, 0.7)} color={GRN} soft size={50}>4 orders</Chip>
      <SetRow x={100} y={R[1]} big="4" rest={[1, 1, 2]} start={L1 + 10} />
      <Chip x={660} y={R[1] + 14} start={A(scene, 1, 0.55)} color={GRN} soft size={50}>12 orders</Chip>
      <SetRow x={100} y={R[2]} big="2" rest={[1, 2, 2]} start={L2 + 10} />
      <Chip x={660} y={R[2] + 14} start={A(scene, 2, 0.8)} color={GRN} soft size={50}>4 orders</Chip>
      {['1222', '2122', '2212', '2221'].map((n, i) => (
        <Tile key={n} x={1000 + i * 190} y={R[2] + 2} n={n} start={A(scene, 2, 0.4 + i * 0.1)} size={46} />
      ))}
      {['3', '5', '6', '7', '9'].map((n, i) => (
        <Tile key={n} x={150 + i * 130} y={620} n={n} start={L3 + i * 4} size={52} strikeAt={A(scene, 3, 0.35) + i * 3} />
      ))}
      <Label x={850} y={634} start={A(scene, 3, 0.4)} center={false} size={44} color={C.muted}>none of these divide 8</Label>
      <Eq x={150} y={735} start={A(scene, 3, 0.65)} tex={T`1 \times 1 \times 1 \times 1 = 1`} size={52} />
      <EqSplit x={800} y={728} center={false} size={60} parts={[[T`4 + 12 + 4 =`, L4 + 4], [T`20`, L5 + 4]]} lastColor={GRN} />
      <EmptyBox x={1235} y={722} start={L4 + 10} end={L5 + 4} />
      <Chime start={A(scene, 5, 0.75)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = A(scene, 1), L2 = A(scene, 2);
  const sg = A(scene, 2, 0.5);
  return (
    <>
      <Label x={960} y={150} start={A(scene, 0, 0.2)} end={L2} size={52} weight={900} color={VIO}>biggest digit on the left</Label>
      <SetRow x={400} y={230} big="6" rest={[1, 1, 2]} start={A(scene, 0, 0.45)} end={L2} />
      <SetRow x={400} y={350} big="4" rest={[1, 1, 3]} start={A(scene, 0, 0.6)} end={L2} />
      <SetRow x={400} y={470} big="3" rest={[1, 2, 2]} start={A(scene, 0, 0.75)} end={L2} />
      <Prod x={250} y={640} s={110} start={L1} end={L2} digits={['1', '2', '1', '6']} fills={[A(scene, 1, 0.72), A(scene, 1, 0.3), A(scene, 1, 0.78), A(scene, 1, 0.5)]} hl={[]} />
      <Label x={250} y={782} start={A(scene, 1, 0.25)} end={L2} center={false} size={40} color={AMB}>different digits first</Label>
      <Label x={800} y={782} start={A(scene, 1, 0.65)} end={L2} center={false} size={40} color={AMB}>the pair fills the rest</Label>
      <div style={{ position: 'absolute', left: 660, top: 330, width: 600, height: 280, borderRadius: 40, background: '#2c3a5c', boxShadow: '0 10px 30px rgba(30,40,80,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 150, fontWeight: 900, opacity: ease(useCurrentFrame(), L2, 10) * (1 - ease(useCurrentFrame(), sg - 6, 6)) }}>1126</div>
      <Eq x={960} y={650} center start={A(scene, 2, 0.25)} end={sg} tex={T`1 \times 1 \times 2 \times 6 = 12`} size={64} color={GRN} />
      <SignOff start={sg} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sets': Sol1Sets,
  'sol1-orders': Sol1Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): four digit slots with one "?" and "= 12". No digit set, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', 'List Them', <span key="u" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <Prod x={10} y={140} s={100} start={-30} digits={['?']} fills={[-30]} />
      <div style={{ position: 'absolute', left: 0, top: 330, fontSize: 130, fontWeight: 900, color: C.muted }}>= <span style={{ color: C.ink }}>12</span></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
