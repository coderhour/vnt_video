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

export const SLUG = '2026-12-24-plus-two-plus-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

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
// ---------- shared figure pieces ----------
const NTS: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = 0 }) => (
  <Label x={x} y={y} start={start} size={48} weight={700} color={C.muted}>not drawn to scale</Label>
);
const GL = 'rgba(12,194,129,0.16)';

/** Off-scale rectangle with its added border: top strip (+2 up) at `top`, side strip + corner (+3 across) at `side`. */
type PreO = { ox: number; oy: number; w: number; h: number; sw: number; th: number };
const Pre: React.FC<{ o: PreO; top: number; side: number; labels?: [string, string]; lside?: boolean; q?: [string, number, number][]; wid?: number; glow?: [number, number]; end?: number }> = ({
  o, top, side, labels, lside, q, wid, glow, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const { ox, oy, w, h, sw, th } = o;
  const W = w + sw;
  const a1 = ease(f, top, 10), a2 = ease(f, side, 10);
  const gl = glow && f >= glow[0] ? 0.5 + 0.5 * Math.sin(((f - glow[0]) / 14) * Math.PI) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={`${ox},${oy - th} ${ox + w},${oy - th} ${ox + w},${oy} ${ox},${oy}`} fill={VT} stroke={VIO} strokeWidth={6} opacity={a1 * (1 - a2)} />
        <polygon points={`${ox},${oy - th} ${ox + W},${oy - th} ${ox + W},${oy + h} ${ox + w},${oy + h} ${ox + w},${oy} ${ox},${oy}`} fill={VT} stroke={VIO} strokeWidth={6} strokeLinejoin="round" opacity={a2} />
        <rect x={ox} y={oy} width={w} height={h} fill={C.primarySoft} stroke={GRN} strokeWidth={7} />
        {glow && gl > 0 && <rect x={ox - 6} y={oy - 6} width={w + 12} height={h + 12} fill="none" stroke={OK} strokeWidth={10} opacity={gl} />}
        {wid !== undefined && f >= wid && (
          <>
            <line x1={ox - 20} y1={oy} x2={ox - 20} y2={oy + h} stroke={GRN} strokeWidth={10} strokeLinecap="round" opacity={ease(f, wid, 8)} />
            <line x1={ox - 46} y1={oy - th} x2={ox - 46} y2={oy + h} stroke={VIO} strokeWidth={10} strokeLinecap="round" opacity={ease(f, wid, 8)} />
          </>
        )}
      </svg>
      {labels && <Label x={lside ? ox - 62 : ox + w / 2} y={lside ? oy - th / 2 - 34 : oy - th - 74} start={top} size={56} color={VIO}>{labels[0]}</Label>}
      {labels && <Label x={lside ? ox + w + sw + 62 : ox + w + sw / 2} y={lside ? oy + h / 2 - 34 : oy + h + 8} start={side} size={56} color={VIO}>{labels[1]}</Label>}
      {q && q.map(([t, s, z], i) => <Label key={i} x={ox + w / 2} y={oy + h / 2 - z * 0.6} start={s} end={q[i + 1] ? q[i + 1][1] : INF} size={z} weight={900} color={GRN}>{t}</Label>)}
      {wid !== undefined && (
        <div style={{ position: 'absolute', left: ox - 70 - 220, width: 220, textAlign: 'right', top: oy + h / 2 - 34, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, wid, 10) }}>width</div>
      )}
    </div>
  );
};

/** Pre-pause pictures, one per size. */
const O_INTRO: PreO = { ox: 700, oy: 420, w: 520, h: 300, sw: 90, th: 40 };
const O_Q: PreO = { ox: 1500, oy: 320, w: 300, h: 180, sw: 54, th: 24 };
const O_PAUSE: PreO = { ox: 380, oy: 708, w: 280, h: 120, sw: 50, th: 22 };
const O_VQ: PreO = { ox: 1495, oy: 320, w: 300, h: 170, sw: 70, th: 36 };
const O_VP: PreO = { ox: 380, oy: 708, w: 280, h: 120, sw: 70, th: 30 };

// ---------- true-scale figure (50 px per cm): old 9 across x 6 up, new 12 x 8 ----------
type Txt = [string, number][];
const TS: React.FC<{ start: number; col?: { side: number; top: number; corner: number }; txt?: { side?: Txt; top?: Txt; corner?: Txt }; wl?: number; ll?: number; end?: number }> = ({
  start, col = { side: INF, top: INF, corner: INF }, txt = {}, wl = INF, ll = INF, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const pc: [string, number, string, number, number, number, number, string, Txt | undefined][] = [
    ['side', col.side, VIO, 610, 460, 150, 300, 'rgba(123,97,255,0.22)', txt.side],
    ['top', col.top, C.blue, 160, 360, 450, 100, 'rgba(60,131,246,0.22)', txt.top],
    ['corner', col.corner, C.amber, 610, 360, 150, 100, 'rgba(245,159,10,0.28)', txt.corner],
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={163} y={463} width={444} height={294} rx={6} fill={C.primarySoft} stroke={GRN} strokeWidth={7} />
        {pc.map(([k, c, cl, x, y, w, h, fl]) => (
          <rect key={k} x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={6} fill={f >= c ? fl : NEU} stroke={f >= c ? cl : MET} strokeWidth={6} />
        ))}
      </svg>
      {pc.map(([k, , cl, x, y, w, h, , tx]) => {
        const act = (tx ?? []).filter(([, s]) => f >= s);
        if (!act.length) return null;
        const [t, s] = act[act.length - 1];
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: 52, fontWeight: 900, color: cl, ...(k === 'side' ? { writingMode: 'vertical-rl' as const, transform: 'rotate(180deg)' } : {}), opacity: ease(f, s, 8) }}>{t}</div>
        );
      })}
      <Label x={112} y={580} start={wl} size={56} color={GRN}>6</Label>
      <Label x={385} y={768} start={ll} size={56} color={GRN}>9</Label>
    </div>
  );
};

// ---------- blocks ----------
type Blk = { r: number; c: number; k: 'L' | 'corner' | 'old' | 'one'; at: number; lift?: number; end?: number };
const Blocks: React.FC<{ blocks: Blk[]; x0: number; y0: number; bw: number; bh: number }> = ({ blocks, x0, y0, bw, bh }) => {
  const f = useCurrentFrame();
  return (
    <>
      {blocks.map((b, i) => {
        if (f < b.at || (b.end !== undefined && f >= b.end + 7)) return null;
        const col = b.k === 'old' ? GRN : b.k === 'corner' ? C.amber : VIO;
        const bg = b.k === 'old' ? 'rgba(12,194,129,0.22)' : b.k === 'corner' ? 'rgba(245,159,10,0.30)' : 'rgba(123,97,255,0.22)';
        const lf = b.lift !== undefined ? ease(f, b.lift, 14) : 0;
        const out = b.end !== undefined ? 1 - ease(f, b.end, 7) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + b.c * bw + 4, top: y0 + b.r * bh + 4 - lf * 60, width: bw - 8, height: bh - 8, boxSizing: 'border-box', borderRadius: 12, background: bg, border: `5px solid ${col}`, opacity: Math.min(1, ease(f, b.at, 6)) * (1 - 0.7 * lf) * out, transform: `scale(${Math.min(1.05, pop(f, b.at))})` }} />
        );
      })}
    </>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rectangle's width is {mk(m1, 'increased by 2 cm and its length by 3 cm')}. The new rectangle is {mk(m2, 'similar')} to the old one, with width matching width, and its area is {mk(m3, '42 square cm larger')}. What was {mk(m4, 'the area of the old rectangle')}, in square centimeters?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['24', '42', '54', '96', '108'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; struck?: number[]; hi?: number[] }> = ({ x, y, size, pulses = [], greenAt = INF, struck = [], hi = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const sk = struck[i] !== undefined && f >= struck[i];
        const h = hi[i] !== undefined && f >= hi[i];
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : sk || h ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
            {sk && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rectangle's width grows by 3 cm and its length by 5 cm. The new rectangle is similar to the old one, with width matching width, and its area is 75 square cm larger. What was the old area?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Pre o={O_INTRO} top={wf(scene, 0, 'grew')} side={wf(scene, 0, 'grew')} q={[['?', wf(scene, 0, 'how big'), 150]]} />
    <NTS x={1005} y={770} start={0} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const tTwo = wf(scene, 1, 'grows by two', 2), tThree = wf(scene, 1, 'by three', 1);
  const tSim = wf(scene, 2, 'similar'), tMW = wf(scene, 2, 'matching width');
  const t42 = wf(scene, 3, 'forty two', 1), tWhat = wf(scene, 3, 'what was');
  const pulses = ['twenty four', 'forty two', 'fifty four', 'ninety six', 'one hundred eight'].map((p) => wf(scene, 4, p));
  return (
    <>
      <QCard w={1200} sz={48} m1={tTwo} m2={tSim} m3={t42} m4={tWhat} />
      <ChoiceRow x={60} y={560} size={48} pulses={pulses} />
      <Pre o={O_Q} top={tTwo} side={tThree} labels={['+2', '+3']} q={[['?', 0, 110], ['area = ?', tWhat, 60]]} wid={tMW} />
      <Chip x={1625} y={588} center start={tSim} color={GRN} size={48}>same shape</Chip>
      <Chip x={1625} y={682} center start={t42} color={VIO} size={48}>border: 42 larger</Chip>
      <NTS x={1650} y={778} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tMul = wf(scene, 0, 'multiplied'), tOld = wf(scene, 1, 'old area');
  const gl = f >= tOld ? 0.5 + 0.5 * Math.sin(((f - tOld) / 14) * Math.PI) : 0;
  return (
    <>
      <QCard w={1200} sz={48} />
      <ChoiceRow x={60} y={560} size={48} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={1470} y={190} width={240} height={140} fill={C.primarySoft} stroke={GRN} strokeWidth={7} />
        {gl > 0 && <rect x={1464} y={184} width={252} height={152} fill="none" stroke={OK} strokeWidth={10} opacity={gl} />}
        {f >= tMul && <rect x={1425} y={440} width={330} height={192} fill={VT} stroke={VIO} strokeWidth={7} opacity={ease(f, tMul, 10)} />}
      </svg>
      <Label x={1370} y={236} start={0} size={48} color={GRN}>old</Label>
      <Label x={1350} y={512} start={tMul} size={48} color={VIO}>new</Label>
      <Label x={1590} y={352} start={tMul} size={48} color={VIO}>↓ × same number</Label>
      <Label x={1590} y={216} start={tOld} size={90} weight={900} color={GRN}>?</Label>
      <NTS x={1590} y={680} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Pre o={O_PAUSE} top={0} side={0} labels={['+2', '+3']} lside q={[['?', 0, 80]]} />
    <NTS x={1150} y={730} />
    <Countdown scene={scene} seconds={5} x={1630} y={585} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Bar: React.FC<{ x: number; y: number; old: number; add: number; name: string; plus: string; tAdd: number; start?: number }> = ({ x, y, old, add, name, plus, tAdd, start = 0 }) => {
  const f = useCurrentFrame();
  const bx = (xx: number, w: number, bg: string, t: string, o: number) => (
    <div style={{ position: 'absolute', left: xx, top: y, width: w, height: 84, boxSizing: 'border-box', borderRadius: 14, background: bg, border: '4px solid #fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: o }}>{t}</div>
  );
  return (
    <>
      {bx(x, old, GRN, name, ease(f, start, 10))}
      {f >= tAdd && bx(x + old, add * ease(f, tAdd, 12), VIO, plus, ease(f, tAdd, 4))}
    </>
  );
};
const Ratio: SceneComponent = ({ scene }) => {
  const tGrew = wf(scene, 0, 'grew');
  return (
    <>
      <Bar x={690} y={160} old={280} add={280 / 3} name="width" plus="+2" tAdd={tGrew} />
      <Bar x={690} y={265} old={420} add={140} name="length" plus="+3" tAdd={tGrew} />
      <EqSplit x={960} y={385} center size={70} parts={[[T`\dfrac{2}{\text{width}} = \dfrac{3}{\text{length}}`, wf(scene, 1, 'two is')]]} />
      <EqSplit x={960} y={610} center size={64} parts={[[T`\text{width} : \text{length} = 2 : 3`, wf(scene, 2, 'ratio')]]} />
      <EqSplit x={960} y={730} center size={64} parts={[[T`2 \times \text{length} = 3 \times \text{width}`, wf(scene, 3, 'two lengths')]]} />
    </>
  );
};

const Strips: SceneComponent = ({ scene }) => {
  const tSide = wf(scene, 1, 'side strip'), tAcross = wf(scene, 1, 'three across'), tW = wf(scene, 1, 'three widths');
  const tTop = wf(scene, 2, 'top strip'), tTwoL = wf(scene, 2, 'two lengths'), tAgain = wf(scene, 2, 'three widths');
  const tCor = wf(scene, 3, 'corner'), tSix = wf(scene, 3, 'which is six', 2);
  return (
    <>
      <TS start={0} col={{ side: tSide, top: tTop, corner: tCor }}
        txt={{ side: [['3 across', tAcross], ['3 widths', tW]], top: [['2 tall', wf(scene, 2, 'two tall')], ['2 lengths', tTwoL], ['3 widths', tAgain]], corner: [['2×3', wf(scene, 3, 'two times three')], ['6', tSix]] }} />
      <EqSplit x={860} y={260} size={60} color={VIO} parts={[[W('side strip:'), tSide], [T`3 \times \text{width}`, wf(scene, 1, 'old width')], [T`{}= 3 \text{ widths}`, tW]]} />
      <EqSplit x={860} y={380} size={60} color={C.blue} parts={[[W('top strip:'), tTop], [T`2 \text{ lengths}`, tTwoL], [T`{}= 3 \text{ widths}`, tAgain]]} />
      <EqSplit x={860} y={500} size={60} color={C.amber} parts={[[W('corner:'), tCor], [T`2 \times 3`, wf(scene, 3, 'two times three')], [T`{}= 6`, tSix]]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const end = lineEnd(scene, 3);
  const w0 = wf(scene, 0, 'six widths'), w1 = wf(scene, 0, 'forty two');
  const w2 = wf(scene, 0, 'thirty six');
  const tW6 = wf(scene, 1, 'width is six'), t18 = wf(scene, 1, 'three widths make eighteen');
  const t18b = wf(scene, 1, 'two lengths make eighteen'), tL9 = wf(scene, 1, 'length is nine');
  const x = 860;
  return (
    <>
      <TS start={0} col={{ side: 0, top: 0, corner: 0 }}
        txt={{ side: [['3 widths', 0]], top: [['3 widths', 0]], corner: [['6', 0]] }}
        wl={wf(scene, 1, 'six')} ll={wf(scene, 1, 'nine')} />
      <EqSplit x={x} y={230} size={60} end={L[2] + 40} parts={[[T`6 \text{ widths}`, w0], [T`{}+ 6`, wf(scene, 0, 'plus')], [T`{}= 42`, w1]]} />
      <EqSplit x={x} y={330} size={60} end={L[2] + 40} parts={[[T`6 \text{ widths} = 36`, w2]]} />
      <EqSplit x={x} y={430} size={60} end={L[2] + 40} parts={[[T`\text{width} = 6`, tW6]]} />
      <EqSplit x={x} y={530} size={60} end={L[2] + 40} parts={[[T`3 \times 6 = 18`, t18]]} />
      <EqSplit x={x} y={630} size={60} end={L[2] + 40} parts={[[T`2 \times \text{length} = 18`, t18b]]} />
      <EqSplit x={x} y={730} size={60} end={L[2] + 40} parts={[[T`\text{length} = 9`, tL9]]} />
      <EqSplit x={1390} y={250} size={76} end={L[3]} parts={[[T`6 \times 9 = {}?`, wf(scene, 2, 'six times nine')]]} />
      <EqSplit x={1390} y={250} size={76} parts={[[T`6 \times 9 = 54`, L[3] + 2]]} lastColor={OK} />
      <Win from={L[3]}><ChoiceRow x={820} y={470} size={48} greenAt={wf(scene, 3, 'choice c')} /></Win>
      <Badge x={1620} y={700} value="54" start={L[3]} size={230} />
      <Confetti x={1620} y={700} start={L[3]} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: blocks (150 x 100 px each = 3 across, 2 tall, 50 px per cm) ----------
const BX = 160, BY = 360, BW = 150, BH = 100;
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const tBlock = wf(scene, 0, 'picture');
  const tGrid = wf(scene, 1, 'just like'), tStrip = wf(scene, 1, 'so the grid'), tRC = wf(scene, 1, 'rows');
  const t7 = wf(scene, 2, 'seven blocks');
  const tLift = wf(scene, 3, 'corner block');
  const tOld = wf(scene, 4, 'three by three');
  const blocks: Blk[] = [
    { r: 3, c: 0, k: 'one', at: tBlock, end: t7 },
    ...[0, 1, 2].map((c, i): Blk => ({ r: 0, c, k: 'L', at: t7 + i * 4 })),
    { r: 0, c: 3, k: 'corner', at: t7 + 12, lift: tLift },
    ...[1, 2, 3].map((r, i): Blk => ({ r, c: 3, k: 'L', at: t7 + 16 + i * 4 })),
    ...[1, 2, 3].flatMap((r) => [0, 1, 2].map((c): Blk => ({ r, c, k: 'old', at: tOld + (r - 1) * 5 + c * 3 }))),
  ];
  return (
    <>
      <Blocks blocks={blocks} x0={BX} y0={BY} bw={BW} bh={BH} />
      {/* why rows = columns: equal rows and columns keep the block's shape, a 1-row strip doesn't */}
      <Blocks blocks={[0, 1].flatMap((r) => [0, 1].map((c): Blk => ({ r, c, k: 'old', at: tGrid + (r * 2 + c) * 3, end: L[2] - 7 })))} x0={900} y0={170} bw={BW} bh={BH} />
      <Label x={1240} y={238} center={false} start={tGrid + 12} end={L[2]} size={56} color={GRN}>same shape ✓</Label>
      <Blocks blocks={[0, 1].map((c): Blk => ({ r: 0, c, k: 'one', at: tStrip + c * 3, end: L[2] - 7 }))} x0={900} y0={450} bw={BW} bh={BH} />
      <Label x={1240} y={466} center={false} start={tStrip + 8} end={L[2]} size={56} color={RED}>too long ✗</Label>
      <Label x={118} y={686} start={wf(scene, 0, 'two centimeters')} end={t7} size={56}>2</Label>
      <Label x={BX + BW / 2} y={766} start={wf(scene, 0, 'three across')} end={t7} size={56}>3</Label>
      <Chip x={900} y={630} start={tRC} end={L[2]} color={VIO} size={56}>rows = columns</Chip>
      <EqSplit x={900} y={250} size={64} end={L[3]} parts={[[T`2 \times 3 = 6`, wf(scene, 2, 'area six')]]} />
      <EqSplit x={900} y={370} size={64} end={L[4]} parts={[[T`42 \div 6 = 7`, t7]]} />
      <Label x={BX + 2 * BW} y={BY - 76} start={wf(scene, 2, 'new row')} end={L[3]} size={52} color={VIO}>new row</Label>
      <Label x={BX + 4 * BW + 175} y={BY + 2 * BH - 30} start={wf(scene, 2, 'new column')} end={L[3]} size={52} color={VIO}>new column</Label>
      <Label x={BX + 1.5 * BW} y={BY - 76} start={wf(scene, 3, 'three along')} end={L[4]} size={60} color={VIO}>3</Label>
      <Label x={BX + 4 * BW + 50} y={BY + 2 * BH - 30} start={wf(scene, 3, 'three up')} end={L[4]} size={60} color={VIO}>3</Label>
      <EqSplit x={900} y={300} size={80} end={L[5]} parts={[[T`9 \times 6 = {}?`, wf(scene, 4, 'nine blocks')]]} />
      <EqSplit x={900} y={300} size={80} parts={[[T`9 \times 6 = 54`, L[5] + 2]]} lastColor={OK} />
      <Badge x={1600} y={470} value="54" start={L[5]} size={230} />
      <Confetti x={1600} y={470} start={L[5]} seed={5} />
      <Card x={880} y={615} w={980} h={190} start={L[6]} color={GRN} />
      <Label x={920} y={648} start={L[6] + 4} size={52} center={false} w={900} weight={800}>Use blocks like this when you know how much each side grew.</Label>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const TFig: React.FC<{ oldW: number; oldH: number; tNew: number; border?: number; whole?: number; br?: [number, number] }> = ({ oldW, oldH, tNew, border = INF, whole = INF, br }) => {
  const f = useCurrentFrame();
  const x = 140, yb = 640, nw = 360, nh = 240;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= tNew && <rect x={x} y={yb - nh} width={nw} height={nh} fill={f >= whole ? 'rgba(123,97,255,0.35)' : VT} stroke={VIO} strokeWidth={6} opacity={ease(f, tNew, 10)} />}
        {f >= border && <polygon points={`${x},${yb - nh} ${x + nw},${yb - nh} ${x + nw},${yb} ${x + oldW},${yb} ${x + oldW},${yb - oldH} ${x},${yb - oldH}`} fill="rgba(123,97,255,0.5)" opacity={ease(f, border, 10)} />}
        {f < whole && <rect x={x} y={yb - oldH} width={oldW} height={oldH} fill="#fff" />}
        <rect x={x} y={yb - oldH} width={oldW} height={oldH} fill={C.primarySoft} stroke={GRN} strokeWidth={7} />
        {br && f >= br[0] && <line x1={x} y1={668} x2={x + oldW} y2={668} stroke={GRN} strokeWidth={10} strokeLinecap="round" opacity={ease(f, br[0], 8)} />}
        {br && f >= br[1] && <line x1={x} y1={742} x2={x + nw} y2={742} stroke={VIO} strokeWidth={10} strokeLinecap="round" opacity={ease(f, br[1], 8)} />}
      </svg>
      {br && <Label x={x + oldW / 2} y={674} start={br[0]} size={52} color={GRN}>9</Label>}
      {br && <Label x={x + nw / 2} y={748} start={br[1]} size={52} color={VIO}>12</Label>}
    </>
  );
};
const Dbl: React.FC<{ y: number; start: number; end: number }> = ({ y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 140, top: y, width: 270, height: 180, boxSizing: 'border-box', background: C.primarySoft, border: `7px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: GRN, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>54</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const X = 620;
  const tA42 = wf(scene, 1, 'not forty two'), tBo = wf(scene, 2, 'not the old'), tDw = wf(scene, 3, 'we want'), tEd = wf(scene, 4, 'doubled');
  return (
    <>
      <ChoiceRow x={60} y={150} size={56} hi={[L[0], L[2], INF, L[3], L[4]]} struck={[tA42, tBo, INF, tDw, tEd]} />
      <Win from={L[0]} to={L[2]}><TFig oldW={240} oldH={160} tNew={wf(scene, 1, 'six by nine')} /></Win>
      <EqSplit x={X} y={330} size={64} end={L[2]} parts={[[T`4 \times 6 = 24`, wf(scene, 0, 'four by six')]]} />
      <EqSplit x={X} y={430} size={64} end={L[2]} parts={[[T`4 : 6 = 2 : 3`, wf(scene, 0, 'right shape')]]} />
      <EqSplit x={X} y={530} size={64} end={L[2]} parts={[[T`6 \times 9`, wf(scene, 1, 'six by nine')], [T`{}= 54`, wf(scene, 1, 'fifty four')]]} />
      <EqSplit x={X} y={630} size={64} end={L[2]} parts={[[T`54 - 24 = 30`, wf(scene, 1, 'thirty more')]]} />
      <EqSplit x={X} y={730} size={72} color={RED} end={L[2]} parts={[[W('only 30 more,'), wf(scene, 1, 'only thirty')], [W('not 42'), tA42]]} />

      <Win from={L[2]} to={L[3]}><TFig oldW={270} oldH={180} tNew={L[2]} border={wf(scene, 2, 'extra area')} /></Win>
      <EqSplit x={X} y={330} size={64} end={L[3]} parts={[[T`\text{extra area} = 42`, wf(scene, 2, 'extra area')]]} />
      <Label x={X} y={450} center={false} start={wf(scene, 2, 'extra area')} end={L[3]} size={56} color={RED}>not the old area</Label>

      <Win from={L[3]} to={L[4]}><TFig oldW={270} oldH={180} tNew={L[3]} whole={wf(scene, 3, 'new area')} /></Win>
      <EqSplit x={X} y={330} size={64} end={L[4]} parts={[[T`8 \times 12 = 96`, wf(scene, 3, 'eight times twelve')]]} />
      <Label x={X} y={450} center={false} start={wf(scene, 3, 'new area')} end={L[4]} size={56} color={RED}>the whole new rectangle</Label>

      {/* two copies of the old 9 by 6 rectangle, 30 px per cm */}
      {[0, 1].map((i) => <Dbl key={i} y={330 + i * 200} start={wf(scene, 4, "you'd get") + i * 8} end={L[5]} />)}
      <EqSplit x={X} y={330} size={64} end={L[5]} parts={[[T`54 \times 2 = 108`, wf(scene, 4, "you'd get")]]} />
      <Label x={X} y={450} center={false} start={wf(scene, 4, 'if you')} end={L[5]} size={56} color={RED}>double the right answer</Label>

      <Win from={L[5]} to={INF}><TFig oldW={270} oldH={180} tNew={L[5]} br={[wf(scene, 5, 'old length'), wf(scene, 5, 'new length')]} /></Win>
      <EqSplit x={X} y={330} size={64} parts={[[T`9 \times 12`, wf(scene, 5, 'nine by twelve')], [T`{}= 108`, wf(scene, 5, 'one hundred eight')]]} />
      <Label x={X} y={450} center={false} start={wf(scene, 5, 'but')} size={56} color={RED}>old length × new length</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tThree = wf(scene, 0, 'grows by three', 2), tFive = wf(scene, 0, 'by five', 1);
  const tSim = wf(scene, 1, 'similar'), tMW = wf(scene, 1, 'matching width'), t75 = wf(scene, 2, 'seventy five'), tWhat = wf(scene, 2, 'what was');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={60} y={248} w={1200} sz={50} />
      <Pre o={O_VQ} top={tThree} side={tFive} labels={['+3', '+5']} q={[['?', 0, 110], ['area = ?', tWhat, 60]]} wid={tMW} />
      <Chip x={1625} y={588} center start={tSim} color={GRN} size={48}>same shape</Chip>
      <Chip x={1625} y={682} center start={t75} color={VIO} size={48}>border: 75 larger</Chip>
      <NTS x={1650} y={778} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={248} w={1200} sz={50} />
    <Pre o={O_VP} top={0} side={0} labels={['+3', '+5']} lside q={[['?', 0, 70]]} />
    <NTS x={1150} y={730} />
    <Countdown scene={scene} seconds={5} x={1630} y={585} tick={TICK} />
  </>
);

// ---------- variant answer (40 px per cm: block 200 x 120, new grid 3 x 3) ----------
const VX = 160, VY = 380, VW = 200, VH = 120;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t5 = wf(scene, 0, 'five blocks'), tLift = wf(scene, 1, 'corner block'), tOld = wf(scene, 2, 'two by two');
  const blocks: Blk[] = [
    { r: 2, c: 0, k: 'one', at: wf(scene, 0, 'blocks'), end: t5 },
    ...[0, 1].map((c, i): Blk => ({ r: 0, c, k: 'L', at: t5 + i * 4 })),
    { r: 0, c: 2, k: 'corner', at: t5 + 8, lift: tLift },
    ...[1, 2].map((r, i): Blk => ({ r, c: 2, k: 'L', at: t5 + 12 + i * 4 })),
    ...[1, 2].flatMap((r) => [0, 1].map((c): Blk => ({ r, c, k: 'old', at: tOld + (r - 1) * 5 + c * 3 }))),
  ];
  return (
    <>
      <Blocks blocks={blocks} x0={VX} y0={VY} bw={VW} bh={VH} />
      <Label x={118} y={650} start={wf(scene, 0, 'three by five')} end={t5} size={56}>3</Label>
      <Label x={VX + VW / 2} y={750} start={wf(scene, 0, 'three by five', 2)} end={t5} size={56}>5</Label>
      <EqSplit x={900} y={260} size={64} end={L[3]} parts={[[T`3 \times 5 = 15`, wf(scene, 0, 'area fifteen')]]} />
      <EqSplit x={900} y={380} size={64} end={L[3]} parts={[[T`75 \div 15 = 5`, t5]]} />
      <Label x={VX + VW} y={VY - 76} start={wf(scene, 1, 'two along')} end={L[2]} size={60} color={VIO}>2</Label>
      <Label x={VX + 3 * VW + 50} y={VY + VH + VH - 34} start={wf(scene, 1, 'two up')} end={L[2]} size={60} color={VIO}>2</Label>
      <Label x={118} y={VY + VH * 2 - 34} start={wf(scene, 2, 'six by ten')} size={56} color={GRN}>6</Label>
      <Label x={VX + VW} y={VY + 3 * VH + 8} start={wf(scene, 2, 'six by ten', 2)} size={56} color={GRN}>10</Label>
      <EqSplit x={900} y={300} size={80} end={L[4]} parts={[[T`6 \times 10 = {}?`, wf(scene, 3, 'six times ten')]]} />
      <EqSplit x={900} y={300} size={80} parts={[[T`6 \times 10 = 60`, L[4] + 2]]} lastColor={OK} />
      <Badge x={1500} y={600} value="60" start={L[4]} size={230} />
      <Confetti x={1500} y={600} start={L[4]} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'big idea')} end={L2 + 400} size={64}>The big idea</Label>
      <Card x={100} y={260} w={800} h={340} start={wf(scene, 0, 'ratio')} end={L2 + 400} color={GRN} />
      <Label x={500} y={290} start={wf(scene, 0, 'ratio')} end={L2 + 400} size={72} color={GRN}>ratio</Label>
      <EqSplit x={500} y={440} center size={64} end={L2 + 400} parts={[[T`\text{width} : \text{length} = 2 : 3`, wf(scene, 0, 'ratio')]]} />
      <Card x={1020} y={260} w={800} h={340} start={wf(scene, 0, 'extra area')} end={L2 + 400} color={VIO} />
      <Label x={1420} y={290} start={wf(scene, 0, 'extra area')} end={L2 + 400} size={72} color={VIO}>extra area</Label>
      <EqSplit x={1420} y={440} center size={64} end={L2 + 400} parts={[[T`6 \times \text{width} + 6 = 42`, wf(scene, 0, 'extra area')]]} />
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ratio': Ratio,
  'sol1-strips': Strips,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale rectangle with its border, "+2", "+3" and a "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Big', <span key="u" style={{ color: VIO }}>Before?</span>]}>
    <svg width={640} height={520} viewBox="0 0 640 520">
      <polygon points="60,164 529,164 529,426 460,426 460,195 60,195" fill={VT} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
      <rect x={60} y={195} width={400} height={231} fill={C.primarySoft} stroke={GRN} strokeWidth={10} />
      <text x={260} y={311} textAnchor="middle" dominantBaseline="central" fontSize={140} fontWeight={900} fill={GRN}>?</text>
      <text x={260} y={120} textAnchor="middle" fontSize={84} fontWeight={900} fill={VIO}>+2</text>
      <text x={495} y={500} textAnchor="middle" fontSize={84} fontWeight={900} fill={VIO}>+3</text>
      <text x={212} y={492} textAnchor="middle" fontSize={48} fontWeight={700} fill={C.muted}>not drawn to scale</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
