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

export const SLUG = '2026-12-24-pens-for-fifty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const INK = C.ink;
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't spoken. */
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

// ---------- pens ----------
const PenShape: React.FC<{ color: string; marker?: boolean; ghost?: boolean }> = ({ color, marker, ghost }) => (
  <>
    <rect x={marker ? 6 : 10} y={4} width={marker ? 28 : 20} height={84} rx={marker ? 8 : 10} fill={ghost ? 'none' : color} stroke={ghost ? color : 'none'} strokeWidth={4} strokeDasharray={ghost ? '7 6' : undefined} />
    <polygon points={marker ? '10,88 30,88 24,114 16,114' : '10,88 30,88 20,116'} fill={ghost ? 'none' : INK} stroke={ghost ? color : 'none'} strokeWidth={4} strokeDasharray={ghost ? '7 6' : undefined} strokeLinejoin="round" />
    {!ghost && <rect x={marker ? 6 : 10} y={22} width={marker ? 28 : 20} height={8} fill="#fff" opacity={0.55} />}
  </>
);
const PenSvg: React.FC<{ h: number; color: string; marker?: boolean }> = ({ h, color, marker }) => (
  <svg width={h / 3} height={h} viewBox="0 0 40 120" style={{ display: 'block' }}><PenShape color={color} marker={marker} /></svg>
);
/** One pen centred at (x, y); it can fly in from `from` over `fly` frames. */
const PenAt: React.FC<{ x: number; y: number; h: number; color: string; start: number; end?: number; ghost?: boolean; marker?: boolean; from?: [number, number]; fly?: number }> = ({
  x, y, h, color, start, end = INF, ghost, marker, from, fly = 16,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = from ? ease(f, start, fly) : 1;
  const px = from ? from[0] + (x - from[0]) * e : x;
  const py = from ? from[1] + (y - from[1]) * e : y;
  return (
    <div style={{ position: 'absolute', left: px - h / 6, top: py - h / 2, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${from ? 1 : Math.min(1.1, pop(f, start))})` }}>
      <svg width={h / 3} height={h} viewBox="0 0 40 120" style={{ display: 'block' }}><PenShape color={color} marker={marker} ghost={ghost} /></svg>
    </div>
  );
};
/** A pack of ten pens. */
const Pack: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 224, height: 196, boxSizing: 'border-box', background: VT, border: `5px solid ${VIO}`, borderRadius: 24, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) }}>
      <svg width={214} height={186} viewBox="0 0 214 186">
        {Array.from({ length: 10 }, (_, i) => {
          const cx = 27 + (i % 5) * 40, cy = 50 + Math.floor(i / 5) * 86, h = 74;
          return <svg key={i} x={cx - h / 6} y={cy - h / 2} width={h / 3} height={h} viewBox="0 0 40 120"><PenShape color={VIO} /></svg>;
        })}
      </svg>
    </div>
  );
};

// ---------- the question card, choices, the three figure tiles ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Pens cost {mk(m1, '$1.20 each')}. At checkout, you get {mk(m2, '$1 off for every full $10')} of pens you buy. What is the {mk(m3, 'most pens')} Jay can buy with $50?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['41', '44', '45', '46', '50'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

type TileSpec = { marker?: boolean; price: string; off: string; per: string };
const PENS: TileSpec = { price: '$1.20', off: '$1', per: '$10' };
const MARKERS: TileSpec = { marker: true, price: '$1.50', off: '$2', per: '$20' };
/** The deal as three picture tiles: one item with its price tag, the sign, the $50 note. */
const Tiles: React.FC<{ x: number; y: number; t: [number, number, number]; spec: TileSpec }> = ({ x, y, t, spec }) => {
  const f = useCurrentFrame();
  const tile = (w: number, s: number, children: React.ReactNode, key: string) => (
    <div key={key} style={{ width: w, height: 200, boxSizing: 'border-box', background: '#fff', border: `5px solid ${LINE}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, s, 10) }}>{children}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 30 }}>
      {tile(370, t[0], <><PenSvg h={150} color={spec.marker ? GRN : VIO} marker={spec.marker} /><span style={{ fontSize: 68, fontWeight: 900 }}>{spec.price}</span></>, 'a')}
      {tile(470, t[1], <div style={{ textAlign: 'center', lineHeight: 1.2 }}><div style={{ fontSize: 64, fontWeight: 900, color: OK }}>{spec.off} off</div><div style={{ fontSize: 48, fontWeight: 800 }}>every full {spec.per}</div></div>, 'b')}
      {tile(290, t[2], <div style={{ background: 'rgba(33,196,93,0.16)', border: `4px solid ${OK}`, borderRadius: 14, padding: '6px 30px', fontSize: 80, fontWeight: 900 }}>$50</div>, 'c')}
    </div>
  );
};

// ---------- the receipt ----------
type RV = [string, number, string?];
type RRow = { label: string; v: RV[]; glow?: number };
const Receipt: React.FC<{ x?: number; y?: number; w?: number; start?: number; end?: number; rows: RRow[]; border?: string }> = ({ x = 1340, y = 160, w = 520, start = 0, end = INF, rows, border = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${border}`, borderRadius: 28, padding: '6px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {rows.map((r, i) => {
        const act = r.v.filter(([, a]) => f >= a);
        const cur = act.length ? act[act.length - 1] : undefined;
        const g = r.glow !== undefined && f >= r.glow;
        return (
          <div key={i} style={{ height: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: i ? `4px dashed ${LINE}` : 'none', background: g ? 'rgba(12,194,129,0.18)' : 'transparent', borderRadius: 16, margin: '0 -14px', padding: '0 14px', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: INK }}>{r.label}</span>
            <span style={{ fontSize: 56, fontWeight: 900, color: cur?.[2] ?? INK, transformOrigin: '100% 50%', transform: `scale(${cur ? Math.min(1.1, pop(f, cur[1])) : 1})` }}>
              {cur && cur[0] && cur[2] === OK ? <span style={{ marginRight: 12 }}>✓</span> : null}{cur?.[0]}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the tag-total number line (to scale: 18 px per dollar) ----------
const AX = (t: number) => 100 + 18 * t;
const Axis: React.FC<{ y: number; ticks: number[]; start: number; end?: number }> = ({ y, ticks, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={AX(0)} y1={y} x2={AX(0) + (AX(60) - AX(0)) * p} y2={y} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {ticks.map((t) => <line key={t} x1={AX(t)} y1={y - 14} x2={AX(t)} y2={y + 14} stroke={INK} strokeWidth={6} opacity={ease(f, start + 6 + t / 3, 8)} />)}
      </svg>
      {ticks.map((t) => (
        <div key={t} style={{ position: 'absolute', left: AX(t) - 60, top: y + 18, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: INK, opacity: ease(f, start + 8 + t / 3, 8) }}>${t}</div>
      ))}
    </div>
  );
};
/** A "-$k" flag standing on the axis at tag total t. */
const Flag: React.FC<{ t: number; y: number; start: number; end?: number; text?: string }> = ({ t, y, start, end = INF, text = '−$1' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: AX(t) - 62, top: y - 132, width: 124, height: 132, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '50% 100%', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ height: 62, borderRadius: 14, background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{text}</div>
      <div style={{ width: 6, height: 70, background: OK, margin: '0 auto' }} />
    </div>
  );
};
/** The tag-total marker: a dot on the axis, a pointer and its label underneath. `pts` = [frame, value] keyframes. */
const Pin: React.FC<{ y: number; pts: [number, number][]; labs: [string, number, string?][]; start: number; end?: number }> = ({ y, pts, labs, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const v = interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const act = labs.filter(([, a]) => f >= a);
  const lab = act.length ? act[act.length - 1] : labs[0];
  const col = lab[2] ?? VIO;
  const x = AX(v);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={x} cy={y} r={20} fill={col} stroke="#fff" strokeWidth={5} />
        <polygon points={`${x},${y + 84} ${x - 22},${y + 116} ${x + 22},${y + 116}`} fill={col} />
      </svg>
      <div style={{ position: 'absolute', left: x - 110, top: y + 116, width: 220, textAlign: 'center', fontSize: 64, fontWeight: 900, color: col }}>{lab[0]}</div>
    </div>
  );
};
/** A thick segment of the axis from tag total a to b (b may run past 60 with an arrow head). */
const Seg: React.FC<{ y: number; a: number; b: number; start: number; end?: number; color?: string; head?: boolean }> = ({ y, a, b, start, end = INF, color = RED, head }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const x2 = AX(a) + (AX(b) - AX(a)) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={AX(a)} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={14} strokeLinecap="round" strokeDasharray={head ? '22 14' : undefined} />
      {head && p > 0.95 && <polygon points={`${x2 + 22},${y} ${x2 - 6},${y - 24} ${x2 - 6},${y + 24}`} fill={color} />}
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tF = wf(scene, 0, 'fifty');
  const tD = wf(scene, 0, 'discount');
  const tG = wf(scene, 0, 'grows');
  const tH = wf(scene, 0, 'how');
  const tP = wf(scene, 0, 'pens');
  return (
    <>
      <Chip x={460} y={420} center start={tF} color={OK} soft size={110}>$50</Chip>
      {[0, 1, 2, 3].map((i) => (
        <Chip key={i} x={1010} y={470 - i * 104} center start={[tD, tD + 10, tG - 6, tG + 6][i]} color={OK} size={56}>−$1</Chip>
      ))}
      <PenAt x={1480} y={400} h={230} color={VIO} start={tP} />
      <Label x={1650} y={330} start={tH} size={150} weight={900} color={RED}>?</Label>
      <Label x={1480} y={560} start={tH} size={72}>How many pens?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['forty one', 'forty four', 'forty five', 'forty six', 'fifty'].map((w) => wf(scene, 4, w));
  return (
    <>
      <QCard w={1800} sz={50} m1={wf(scene, 1, 'cost')} m2={wf(scene, 2, 'one')} m3={wf(scene, 3, 'most')} />
      <ChoiceRow x={60} y={440} size={56} pulses={pulses} start={60} />
      <Tiles x={60} y={590} t={[wf(scene, 1, 'cost'), wf(scene, 2, 'one'), wf(scene, 3, 'fifty')]} spec={PENS} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={350} size={48} />
      <Tiles x={60} y={470} t={[0, 0, 0]} spec={PENS} />
      <Chip x={60} y={710} start={wf(scene, 0, 'eighteen')} color={VIO} soft size={56}>$18 of pens</Chip>
      <Label x={462} y={726} center={false} start={wf(scene, 0, 'still')} size={52}>= one full $10 + $8</Label>
      <Label x={985} y={712} center={false} start={wf(scene, 0, 'just')} size={72}>→</Label>
      <Chip x={1080} y={710} start={wf(scene, 0, 'one')} color={OK} size={56}>$1 off</Chip>
      <Receipt x={1340} y={500} start={wf(scene, 1, 'price')} rows={[
        { label: 'tag total', v: [], glow: wf(scene, 1, 'tag') },
        { label: 'discount', v: [] },
        { label: 'Jay pays', v: [] },
      ]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <ChoiceRow x={60} y={450} size={48} />
    <Tiles x={60} y={580} t={[0, 0, 0]} spec={PENS} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the biggest tag total ----------
const SolTag: SceneComponent = ({ scene }) => {
  const Y = 520;
  const L3 = at(scene, 3);
  const tag50 = wf(scene, 0, 'fifty');
  const t55 = wf(scene, 2, 'fifty five');
  const t60 = wf(scene, 5, 'sixty');
  const t55b = wf(scene, 6, 'fifty five');
  const flagT = wf(scene, 1, 'five');
  return (
    <>
      <Axis y={Y} ticks={[0, 10, 20, 30, 40, 50, 60]} start={4} />
      {[10, 20, 30, 40, 50].map((t, i) => <Flag key={t} t={t} y={Y} start={flagT + i * 7} />)}
      <Flag t={60} y={Y} start={wf(scene, 4, 'sixty')} />
      <Seg y={Y} a={55} b={60} start={wf(scene, 4, 'more')} />
      <Seg y={Y} a={60} b={63.6} start={wf(scene, 5, 'bigger')} head />
      <Pin y={Y} start={tag50} pts={[[tag50, 50], [wf(scene, 2, 'go'), 50], [t55, 55], [t60 - 10, 55], [t60 + 8, 60], [wf(scene, 6, 'at most'), 60], [t55b, 55]]}
        labs={[['$50', tag50], ['$55', t55], ['$60', t60 + 8, RED], ['$55', t55b, OK]]} />
      <Receipt start={wf(scene, 0, 'tag')} rows={[
        { label: 'tag total', v: [['$50', tag50], ['$55', t55], ['$60', t60], ['$55', t55b]] },
        { label: 'discount', v: [['−$5', wf(scene, 1, 'comes')], ['', t60], ['−$6', wf(scene, 5, 'six')], ['−$5', t55b]] },
        { label: 'Jay pays', v: [['$50', wf(scene, 3, 'exactly fifty', 1), OK], ['', wf(scene, 4, 'over')], ['$54', wf(scene, 5, 'fifty four'), RED], ['$50', t55b, OK]] },
      ]} />
      <Chip x={100} y={270} start={wf(scene, 2, 'five')} end={L3} color={OK} soft size={56}>$5 left</Chip>
      <EqSplit x={100} y={250} size={72} parts={[[W('tag total ≤'), wf(scene, 6, 'at most', 1)], [W('$55'), t55b]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: count the pens ----------
const SolPens: SceneComponent = ({ scene }) => {
  const tTen = wf(scene, 0, 'ten');
  const tF = wf(scene, 0, 'forty');
  const t48 = wf(scene, 0, 'forty eight');
  const f = useCurrentFrame();
  const tAns = wf(scene, 4, 'forty five');
  const tHow = wf(scene, 3, 'how');
  const px = [80, 332, 584, 836];
  const ps = [tTen, tF, tF + 8, tF + 16];
  const tFive = wf(scene, 2, 'five');
  return (
    <>
      {px.map((x, i) => (
        <span key={i}>
          <Pack x={x} y={150} start={ps[i]} />
          <Label x={x + 112} y={352} start={i === 0 ? wf(scene, 0, 'twelve') : ps[i] + 6} size={56} color={VIO}>$12</Label>
        </span>
      ))}
      <EqSplit x={100} y={430} size={76} parts={[[W('4 × $12'), wf(scene, 0, 'cost', 0, -6, 1)], [W('= $48'), t48]]} lastColor={VIO} />
      <EqSplit x={100} y={520} size={76} parts={[[W('$55 − $48'), wf(scene, 1, 'fifty five')], [W('= $7'), wf(scene, 1, 'seven')]]} lastColor={OK} />
      {[0, 1, 2, 3, 4].map((i) => <PenAt key={i} x={1190 + i * 66} y={240} h={140} color={VIO} start={tFive + i * 6} />)}
      <Label x={1322} y={330} start={wf(scene, 2, 'six')} size={64} color={VIO}>$6</Label>
      <Chip x={1150} y={430} start={wf(scene, 2, 'one')} color={OK} soft size={56}>$1 left</Chip>
      <PenAt x={1690} y={240} h={140} color={RED} ghost start={wf(scene, 2, 'another')} />
      <Label x={1690} y={320} start={wf(scene, 2, 'another')} size={110} weight={900} color={RED}>✗</Label>
      <Label x={100} y={610} center={false} start={tHow} size={110} weight={900}>
        40 + 5 = {f >= tAns ? <span style={{ color: OK }}>45</span> : <span style={{ color: VIO }}>?</span>}
      </Label>
      <Confetti x={380} y={660} start={tAns} seed={5} />
      <ChoiceRow x={60} y={752} size={52} start={at(scene, 5)} greenAt={wf(scene, 5, 'choice')} />
      <Badge x={1500} y={700} value="C" start={wf(scene, 5, 'choice')} size={200} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: start close, then adjust ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const t41 = wf(scene, 0, 'forty one');
  const tFour = wf(scene, 2, 'four');
  const t45 = wf(scene, 6, 'forty five');
  return (
    <>
      <Receipt start={wf(scene, 0, 'cost')} rows={[
        { label: 'tag total', v: [['$49.20', wf(scene, 0, 'forty nine')], ['$54', wf(scene, 3, 'fifty four')], ['$55.20', wf(scene, 4, 'makes')], ['$54', t45]] },
        { label: 'discount', v: [['−$4', wf(scene, 1, 'comes')], ['', wf(scene, 3, 'fifty four')], ['−$5', wf(scene, 3, 'comes')]] },
        { label: 'Jay pays', v: [['$49', wf(scene, 3, 'forty nine'), OK], ['', wf(scene, 4, 'makes')], ['$50.20', wf(scene, 4, 'dollars'), RED], ['$49', t45, OK]] },
      ]} />
      <Chip x={100} y={170} start={t41} end={L[6]} color={VIO} size={64}>41 pens</Chip>
      <Chip x={100} y={300} start={wf(scene, 1, 'eighty')} end={L[3]} color={OK} soft size={56}>$4.80 left</Chip>
      {[0, 1, 2, 3].map((i) => <PenAt key={i} x={560 + i * 70} y={330} h={120} color={VIO} start={tFour + i * 8} from={[1150, 330]} end={L[6]} />)}
      <EqSplit x={100} y={420} size={68} end={L[6]} parts={[[W('4 × $1.20'), tFour], [W('= $4.80'), wf(scene, 2, 'pens')]]} lastColor={OK} />
      <PenAt x={900} y={330} h={120} color={RED} ghost start={wf(scene, 4, 'one')} end={L[6]} />
      <Label x={900} y={395} start={wf(scene, 4, 'pen')} end={L[6]} size={52} color={RED}>+1 pen</Label>
      <Chip x={100} y={540} start={wf(scene, 5, 'over')} end={L[6]} color={RED} size={56}>+$1.20</Chip>
      <Chip x={470} y={540} start={wf(scene, 5, 'most')} end={L[6]} color={OK} size={56}>−$1 at most</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(useCurrentFrame(), wf(scene, 5, 'climbing'), 10) * (1 - ease(useCurrentFrame(), L[6] - 7, 7)) }} width={1920} height={1080}>
        <line x1={1280} y1={470} x2={1280} y2={330} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <polygon points="1280,290 1250,336 1310,336" fill={RED} />
      </svg>
      <Label x={100} y={200} center={false} start={t45} size={110} weight={900} color={OK}>45 pens ✓</Label>
      <Card x={100} y={520} w={1160} h={270} start={L[7]} color={GRN} />
      <Label x={140} y={545} center={false} start={wf(scene, 7, 'when')} size={56}>When to pick this one:</Label>
      <Chip x={140} y={660} start={wf(scene, 7, 'guess')} color={VIO} size={56}>guess close</Chip>
      <Chip x={560} y={660} start={wf(scene, 7, 'fix')} color={OK} size={56}>fix it step by step</Chip>
    </>
  );
};

// ---------- traps: four red cards, all stay up ----------
const CW = 880, CH = 330;
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; tL: number; tV: number; children?: React.ReactNode }> = ({ x, y, start, letter, value, tL, tV, children }) => (
  <>
    <Card x={x} y={y} w={CW} h={CH} start={start} />
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH }}>
      <Chip x={30} y={16} start={tL} color={RED} size={56}>{letter}</Chip>
      <Chip x={150} y={16} start={tV} color={RED} size={56}>{value}</Chip>
      {children}
    </div>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const xs = [60, 980], ys = [150, 505];
  const strike = wf(scene, 4, 'only');
  return (
    <>
      {/* A 41 */}
      <TrapCard x={xs[0]} y={ys[0]} start={0} letter="A" value="41" tL={wf(scene, 0, 'choice a')} tV={wf(scene, 0, 'forty one')}>
        <EqSplit x={30} y={128} size={62} parts={[[W('41 × $1.20 = $49.20'), wf(scene, 0, 'forty one')]]} />
        <Label x={30} y={218} center={false} start={wf(scene, 0, 'forget')} size={52} color={RED}>no discount taken</Label>
      </TrapCard>
      {/* B 44 */}
      <TrapCard x={xs[1]} y={ys[0]} start={L[1]} letter="B" value="44" tL={wf(scene, 1, 'choice b')} tV={wf(scene, 1, 'forty four')}>
        <EqSplit x={30} y={128} size={62} parts={[[W('$4 off →'), wf(scene, 1, 'four')], [W('3 pens'), wf(scene, 2, 'three')]]} />
        <EqSplit x={30} y={218} size={62} parts={[[W('+ $0.80 change'), wf(scene, 2, 'eighty')], [W('→ 4 pens'), wf(scene, 2, 'buys four', 1)]]} lastColor={OK} />
      </TrapCard>
      {/* D 46 */}
      <TrapCard x={xs[0]} y={ys[1]} start={L[3]} letter="D" value="46" tL={wf(scene, 3, 'choice d')} tV={wf(scene, 3, 'forty six')}>
        <EqSplit x={30} y={128} size={62} parts={[[W('10% off every pen'), wf(scene, 3, 'ten')]]} />
        <EqSplit x={30} y={218} size={62} parts={[[W('46 pens: $55.20 − $5'), wf(scene, 4, 'would')], [W('= $50.20'), wf(scene, 4, 'dollars')]]} lastColor={RED} />
        {f >= strike && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={CW} height={CH}>
            <line x1={24} y1={164} x2={24 + 440 * ease(f, strike, 10)} y2={164} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </svg>
        )}
      </TrapCard>
      {/* E 50 */}
      <TrapCard x={xs[1]} y={ys[1]} start={L[5]} letter="E" value="50" tL={wf(scene, 5, 'choice e')} tV={wf(scene, 5, 'fifty')}>
        <EqSplit x={30} y={128} size={62} parts={[[W('$1 a pen?'), wf(scene, 5, 'one')]]} />
        <EqSplit x={30} y={218} size={62} parts={[[W('50 pens: $60 − $6'), wf(scene, 5, 'fifty', 0, 0, 1)], [W('= $54'), wf(scene, 5, 'fifty four')]]} lastColor={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant: markers ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t: [number, number, number] }> = ({ x, y, w, sz, t }) => (
  <>
    <Card x={x} y={y} w={w} h={sz * 4.7 + 26} start={0} color={LINE} />
    <Label x={x + 40} y={y + 22} center={false} start={t[0]} size={sz} weight={800}>Markers cost $1.50 each.</Label>
    <Label x={x + 40} y={y + 22 + sz * 1.45} center={false} start={t[1]} size={sz} weight={800}>You get $2 off for every full $20 of markers.</Label>
    <Label x={x + 40} y={y + 22 + sz * 2.9} center={false} start={t[2]} size={sz} weight={800}>What is the most markers you can buy with $50?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const t: [number, number, number] = [wf(scene, 0, 'markers'), at(scene, 1) + 2, at(scene, 2) + 2];
  return (
    <>
      <Chip x={60} y={138} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={60} y={250} w={1800} sz={56} t={t} />
      <Tiles x={60} y={590} t={[t[0], wf(scene, 1, 'two'), wf(scene, 2, 'fifty')]} spec={MARKERS} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={138} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={250} w={1240} sz={48} t={[0, 0, 0]} />
    <Tiles x={60} y={560} t={[0, 0, 0]} spec={MARKERS} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const Y = 520;
  const t54 = wf(scene, 1, 'fifty four');
  const t60 = wf(scene, 2, 'sixty');
  const tAns = wf(scene, 4, 'thirty six');
  return (
    <>
      <Win from={0} to={L[3]}>
        <Axis y={Y} ticks={[0, 20, 40, 60]} start={4} />
      </Win>
      <Win from={0} to={L[3]}>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 0, 'forty'), 12) }} width={1920} height={1080}>
          <rect x={AX(40)} y={Y - 28} width={AX(60) - AX(40)} height={56} fill="rgba(33,196,93,0.22)" rx={10} />
          <circle cx={AX(60)} cy={Y} r={18} fill="#fff" stroke={OK} strokeWidth={7} opacity={ease(f, wf(scene, 0, 'sixty'), 8)} />
        </svg>
        <Flag t={20} y={Y} start={wf(scene, 0, 'two')} text="−$2" />
        <Flag t={40} y={Y} start={wf(scene, 0, 'twenties')} text="−$2" />
        <Flag t={60} y={Y} start={t60} text="−$2" />
        <Seg y={Y} a={60} b={63.6} start={wf(scene, 2, 'bigger')} head />
        <Pin y={Y} start={t54} pts={[[t54, 54], [wf(scene, 2, 'at'), 54], [t60 + 6, 60]]} labs={[['$54', t54], ['$60', t60 + 6, RED]]} />
        <Receipt start={wf(scene, 0, 'four')} rows={[
          { label: 'tag total', v: [['$54', t54], ['$60', t60]] },
          { label: 'discount', v: [['−$4', wf(scene, 0, 'four')], ['−$6', wf(scene, 2, 'six')]] },
          { label: 'Jay pays', v: [['$50', wf(scene, 1, 'exactly fifty', 1), OK], ['', wf(scene, 2, 'at')], ['$54', wf(scene, 2, 'fifty four'), RED]] },
        ]} />
        <Label x={640} y={290} start={wf(scene, 2, 'too')} end={L[3]} size={72} color={RED}>too much</Label>
      </Win>
      <Win from={L[3]} to={INF}>
        <PenAt x={150} y={250} h={110} color={GRN} marker start={wf(scene, 3, 'two')} />
        <PenAt x={215} y={250} h={110} color={GRN} marker start={wf(scene, 3, 'two')} />
        <Label x={290} y={215} center={false} start={wf(scene, 3, 'three')} size={72} color={OK}>= $3</Label>
        <EqSplit x={620} y={215} size={80} parts={[[W('$54 ='), wf(scene, 3, 'fifty four')], [W('18 × $3'), wf(scene, 3, 'eighteen')]]} lastColor={VIO} />
        {Array.from({ length: 18 }, (_, i) => {
          const s = wf(scene, 3, 'eighteen') + i * 3;
          return <Chip key={i} x={100 + (i % 9) * 140} y={360 + Math.floor(i / 9) * 106} start={s} color={VIO} soft size={48}>$3</Chip>;
        })}
        <Label x={1420} y={420} center={false} start={wf(scene, 3, 'pairs')} size={64} color={VIO}>18 pairs</Label>
        <Label x={100} y={600} center={false} start={wf(scene, 3, "that's")} size={110} weight={900}>
          2 × 18 = {f >= tAns ? <span style={{ color: OK }}>36</span> : <span style={{ color: VIO }}>?</span>}
        </Label>
        <Badge x={1500} y={680} value="36" start={tAns} size={220} />
        <Confetti x={1500} y={680} start={tAns} seed={9} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={960} y={280} center size={100} parts={[[W('estimate'), wf(scene, 0, 'estimate')], [W('→'), wf(scene, 0, 'then')], [W('test nearby'), wf(scene, 0, 'test')]]} lastColor={GRN} />
    <Label x={960} y={470} start={wf(scene, 0, 'exact')} size={76} color={VIO}>with the exact rule</Label>
    <Label x={960} y={640} start={wf(scene, 1, 'watch')} size={80} color={INK}>watch the word <span style={{ color: RED }}>full</span></Label>
    <SignOff start={wf(scene, 1, 'keep', 0, -8)} text="Keep testing!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tag': SolTag,
  'sol1-pens': SolPens,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the $50 note, one pen with its tag, the sign. No receipt, no pen count, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spend it', <span key="u" style={{ color: RED }}>all?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ background: 'rgba(33,196,93,0.16)', border: `7px solid ${OK}`, borderRadius: 22, padding: '4px 70px', fontSize: 130, fontWeight: 900 }}>$50</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <PenSvg h={190} color={VIO} />
        <div style={{ background: '#fff', border: `6px solid ${LINE}`, borderRadius: 24, padding: '4px 36px', fontSize: 96, fontWeight: 900 }}>$1.20</div>
      </div>
      <div style={{ background: OK, color: '#fff', borderRadius: 24, padding: '10px 36px', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.15 }}>$1 off every<br />full $10</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
