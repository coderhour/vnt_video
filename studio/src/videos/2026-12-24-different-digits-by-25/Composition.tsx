import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-different-digits-by-25';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

// ---------- line timing (character position inside the spoken line) ----------
/** Scene-relative frame of a phrase in line i: its character position within the line's text. `skip` is unused. */
const wf = (s: Scene, i: number, phrase: string, _skip = 0, off = 0, nth = 0) => {
  const txt = s.lines[i].text.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) idx = txt.indexOf(phrase.toLowerCase(), idx + 1);
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + Math.round(((s.lines[i].frames - 14) * idx) / txt.length) + off;
};
/** Frame just after line i's last word (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;
const INKS = '#3d4a6b';
const SOIL = 'rgba(30, 40, 80, 0.10)';
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
type P2 = [number, number];
// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** A centred label that appears at `start` (and leaves at `end`); `pulse` = frame of a short grow-and-back. */
const Tag: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, start = -100, end = INF, size = 52, color = C.ink, weight = 800, pulse, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulse) / 24));
  const sc = (0.85 + 0.15 * ease(f, start, 10)) * (1 + 0.3 * pl);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sc})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** The length of one side of `tri`, written beside it. */

type SP = [React.ReactNode, number, string?];
/** A row of parts on one baseline; each part fades in at its own frame. Strings are KaTeX; `alt` replaces the part from `swapAt`. */
const EqS: React.FC<{ x: number; y: number; parts: SP[]; size?: number; ns?: number; color?: string; end?: number; swapAt?: number; gap?: number; op?: number }> = ({
  x, y, parts, size = 60, ns = 52, color = C.ink, end = INF, swapAt = INF, gap = 8, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', opacity: op * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s, alt], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ns, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={alt !== undefined && f >= swapAt ? alt : t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** A single KaTeX row that appears at `start`. */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => (
  <EqS x={x} y={y} parts={[[tex, start]]} size={size} color={color} end={end} />
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A dashed blank in an equation; at `start` the dashes fade and the green answer lands centred on it. */
const Blank: React.FC<{ v: string; start: number; size: number }> = ({ v, start, size }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'block', width: 220, height: 100 }}>
      <span style={{ position: 'absolute', inset: 0, border: `6px dashed ${INKS}`, borderRadius: 20, opacity: 1 - ease(f, start, 6) }} />
      {f >= start && (
        <span style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, lineHeight: 1.2, fontWeight: 900 }}>{v}</span>
      )}
    </span>
  );
};

/** A wrapping note box (fixed width), for sentences. */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, w, start, end = INF, color, size = 52, soft = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 12}px)` }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = -100, end = INF, color = RED }) => {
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

const BLU = '#2f8cf0';
const TC = [GRN, VIO, AMB, BLU];
const DIGS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

// ---------- digit tiles ----------
/** One digit tile. `txt` empty = a dashed empty place. `at` = frame it appears, `end` when it leaves. */
const Tile: React.FC<{ x: number; y: number; txt?: string; color: string; at?: number; end?: number; size?: number; dim?: boolean; glow?: number; fill?: string; swapAt?: number; txt2?: string; color2?: string }> = ({
  x, y, txt = '', color, at: a = -100, end = INF, size = 130, dim = false, glow, fill, swapAt = INF, txt2, color2,
}) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  const sw = f >= swapAt;
  const t = sw && txt2 !== undefined ? txt2 : txt;
  const col = sw && color2 ? color2 : color;
  const gl = glow === undefined ? 0 : Math.sin(Math.PI * cl01((f - glow) / 30));
  const filled = t !== '';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: filled ? (fill ?? (dim ? '#e3e6ee' : col)) : '#fff', color: filled ? (dim ? '#9aa3b8' : '#fff') : col, border: filled ? '4px solid transparent' : `5px dashed ${col}`,
      fontSize: size * 0.62, fontWeight: 900, transform: `scale(${pop(f, a) * (1 + 0.12 * gl)})`, boxShadow: gl > 0.05 ? `0 0 0 ${10 * gl}px ${col}55` : '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, end - 7, 7) > 0 ? 1 - ease(f, end - 7, 7) : 1 }}>
      {t}
    </div>
  );
};
/** A row of tiles. */
const Row4: React.FC<{ x: number; y: number; items: { txt?: string; color: string; at?: number; glow?: number; fill?: string; swapAt?: number; txt2?: string; color2?: string }[]; size?: number; gap?: number; end?: number }> = ({ x, y, items, size = 130, gap = 40, end = INF }) => (
  <>{items.map((it, i) => <Tile key={i} x={x + i * (size + gap)} y={y} size={size} end={end} {...it} />)}</>
);

/** The digit tray 0-9. `dimAt[d]` = frame digit d greys out; `ring0` circles the 0; `lock` = [from, to] frames the 0 is locked. */
const Tray: React.FC<{ x: number; y: number; start: number; end?: number; dimAt?: Record<string, number>; ring0?: number; lock?: [number, number] }> = ({ x, y, start, end = INF, dimAt = {}, ring0 = INF, lock = [INF, INF] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const S = 110;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {DIGS.map((d) => {
        const dim = dimAt[d] !== undefined && f >= dimAt[d];
        const ring = d === '0' && f >= ring0;
        const locked = d === '0' && f >= lock[0] && f < lock[1];
        return (
          <div key={d} style={{ position: 'relative', width: S, height: S, boxSizing: 'border-box', borderRadius: 20, background: dim ? '#e3e6ee' : '#fff', color: dim ? '#9aa3b8' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900,
            border: `5px solid ${locked ? RED : ring ? AMB : dim ? 'transparent' : '#c9cfdf'}`, boxShadow: ring ? `0 0 0 ${8 * ease(f, ring0, 10)}px ${AMB}55` : 'none' }}>
            {d}
            {locked && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: RED, fontSize: 96, fontWeight: 900 }}>✗</div>}
          </div>
        );
      })}
    </div>
  );
};

/** An ending card: big ending on top, optional value line under it. */
const End: React.FC<{ x: number; y: number; w?: number; h?: number; ending: string; color: string; start: number; end?: number; val?: string; valAt?: number; val2?: string; val2At?: number; valColor?: string; struck?: number }> = ({
  x, y, w = 380, h = 190, ending, color, start, end = INF, val, valAt = start, val2, val2At = INF, valColor = C.ink, struck = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const v = val2 !== undefined && f >= val2At ? val2 : val;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
        opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>
        <div style={{ fontSize: 84, fontWeight: 900, color, lineHeight: 1 }}>{ending}</div>
        {v !== undefined && f >= valAt && <div style={{ fontSize: 56, fontWeight: 900, color: valColor, lineHeight: 1.1 }}>{v}</div>}
      </div>
      <Strike x={x + 20} y={y + h / 2 - 5} w={w - 40} start={struck} end={end} />
    </>
  );
};

// ---------- the question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; appear?: number; m1?: number; m2?: number; five?: boolean }> = ({ x = 60, y = 150, w, sz = 52, appear = -100, m1 = INF, m2 = INF, five }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, appear, 8) }}>
      How many {mk(m1, five ? 'five-digit numbers with five different digits' : 'four-digit numbers with four different digits')} are {mk(m2, 'divisible by 25')}?
    </div>
  );
};
const CHOICES = ['147', '150', '154', '168', '196'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulses[i]) / 26));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{String.fromCharCode(65 + i)}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Q = (n: number) => Array.from({ length: n }, (_, i) => ({ txt: '?', color: i < 4 ? TC[i] : RED, at: 6 + 7 * i }));

// ---------- intro ----------
const Intro: SceneComponent = () => (
  <>
    <Row4 x={485} y={400} items={Q(4)} size={200} gap={50} />
    <Chip x={960} y={230} center start={20} color={VIO} size={72}>÷ 25</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['forty-seven', 'fifty', 'fifty-four', 'sixty-eight', 'ninety-six'].map((w) => wf(scene, 2, w));
  return (
    <>
      <QCard x={60} y={150} w={1800} appear={4} m1={wf(scene, 1, 'four-digit')} m2={wf(scene, 1, 'divisible')} />
      <ChoiceRow x={60} y={470} size={64} pulses={pulses} start={wf(scene, 2, 'is it') - 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const e1 = at(scene, 1);
  const ok = (d: string, i: number) => ({ txt: d, color: TC[i] });
  return (
    <>
      <Row4 x={420} y={180} size={150} end={e1} items={['1', '3', '2', '5'].map((d, i) => ({ ...ok(d, i), at: 8 + 6 * i }))} />
      <Eq x={420} y={420} start={wf(scene, 0, 'twenty-five times')} end={e1} tex={T`1325 = 25 \times 53`} size={80} />
      <Chip x={1130} y={430} start={wf(scene, 0, 'counts') + 10} end={e1} color={OK} size={60}>✓ all different</Chip>
      <Row4 x={420} y={180} size={150} items={[ok('1', 0), { txt: '2', color: RED, at: e1 + 6 }, { txt: '2', color: RED, at: e1 + 12 }, ok('5', 3)].map((it, i) => ({ at: e1 + 4 * i, ...it }))} />
      <Eq x={420} y={420} start={wf(scene, 1, 'multiple of')} tex={T`1225 = 25 \times 49`} size={80} />
      <Chip x={1130} y={430} start={wf(scene, 1, 'two twos')} color={RED} size={60}>✗ two 2s</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1230} />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const EC = [RED, GRN, VIO, AMB]; // endings 00, 25, 50, 75
const ENDS = ['00', '25', '50', '75'];
const SolEnd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at(scene, 0, 0.55);
  return (
    <>
      <Eq x={140} y={170} start={wf(scene, 0, 'four twenty-fives')} tex={T`4 \times 25 = 100`} size={80} />
      <Row4 x={900} y={170} size={110} gap={26} items={[
        { color: INKS, at: wf(scene, 0, 'four twenty-fives') }, { color: INKS, at: wf(scene, 0, 'four twenty-fives') },
        { color: VIO, glow: g, at: wf(scene, 0, 'four twenty-fives') }, { color: VIO, glow: g, at: wf(scene, 0, 'four twenty-fives') },
      ]} />
      <Label x={1450} y={180} start={g} size={52} color={VIO}>last two places</Label>
      {ENDS.map((en, i) => (
        <End key={en} x={140 + i * 430} y={430} w={390} ending={en} color={EC[i]} start={wf(scene, 1, ['zero zero', 'twenty-five', 'fifty', 'seventy-five'][i], 0, 0, i === 1 ? 1 : 0)} struck={i === 0 ? wf(scene, 2, 'cross') : INF} />
      ))}
      <Label x={140} y={690} start={wf(scene, 2, 'three endings')} size={64} color={OK}>Three endings left: 25, 50, 75</Label>
    </>
  );
};

const SolFifty: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = at(scene, 0, 0.05);
  return (
    <>
      <Row4 x={200} y={240} size={140} gap={34} items={[{ color: GRN, at: 4, txt2: '1', swapAt: at(scene, 1, 0.02) }, { color: GRN, at: 8 }, { txt: '5', color: VIO, at: 12 }, { txt: '0', color: VIO, at: 16 }]} />
      <Tag x={270} y={195} start={wf(scene, 0, 'first digit')} size={72} color={GRN} pulse={wf(scene, 0, 'eight digits')}>8</Tag>
      <Tag x={444} y={195} start={at(scene, 1, 0.05)} size={72} color={GRN}>7</Tag>
      <Tray x={140} y={500} start={4} dimAt={{ '5': wf(scene, 0, 'five and zero'), '0': wf(scene, 0, 'zero are'), '1': at(scene, 1, 0.02) }} />
      <Eq x={1000} y={260} start={wf(scene, 1, 'eight times')} tex={T`8 \times 7 = 56`} size={76} />
      <Label x={140} y={680} start={wf(scene, 0, 'any of')} end={at(scene, 1)} size={52} color={INKS}>8 digits left for place 1</Label>
      <Label x={140} y={680} start={at(scene, 1, 0.05)} size={52} color={INKS}>one used: 7 left for place 2</Label>
    </>
  );
};

const SolOthers: SceneComponent = ({ scene }) => {
  const e = (n: number) => at(scene, n);
  const c4 = at(scene, 3, 0.55);
  return (
    <>
      <Win to={e(4)}>
        <Row4 x={200} y={240} size={140} gap={34} items={[
          { color: GRN, at: 4, txt2: '1', swapAt: e(2) + 8, fill: undefined }, { color: GRN, at: 8 }, { txt: '2', color: VIO, at: 12 }, { txt: '5', color: VIO, at: 16 }]} />
      </Win>
      <Win from={e(4)} to={e(5)}>
        <Row4 x={200} y={240} size={140} gap={34} items={[{ color: GRN, txt2: '1', swapAt: e(4) + 20 }, { color: GRN }, { txt: '7', color: AMB }, { txt: '5', color: AMB }]} />
      </Win>
      <Tag x={270} y={195} start={wf(scene, 1, 'seven choices')} end={e(5)} size={72} color={GRN}>7</Tag>
      <Tag x={444} y={195} start={wf(scene, 2, 'seven of')} end={e(5)} size={72} color={GRN}>7</Tag>
      <Tray x={140} y={470} start={4} end={e(5)}
        dimAt={{ '2': wf(scene, 0, 'two and five'), '5': wf(scene, 0, 'five are'), '1': e(2) + 8 }}
        ring0={wf(scene, 0, 'one of them')} lock={[wf(scene, 1, 'zero'), e(2) + 4]} />
      <Win from={e(4)} to={e(5)}>
        <Tray x={140} y={470} start={e(4)} dimAt={{ '7': -100, '5': -100, '1': e(4) + 20 }} ring0={e(4) + 30} />
      </Win>
      <Label x={140} y={640} start={wf(scene, 1, 'first digit')} end={e(2)} size={52} color={RED}>0 can't start a number</Label>
      <Label x={140} y={640} start={wf(scene, 2, 'zero is allowed')} end={e(5)} size={52} color={OK}>0 is fine in place 2</Label>
      <Eq x={1000} y={260} start={wf(scene, 3, 'seven times')} end={e(4)} tex={T`25: \; 7 \times 7 = 49`} size={64} />
      <Eq x={1000} y={260} start={wf(scene, 4, 'forty-nine')} end={e(5)} tex={T`75: \; 7 \times 7 = 49`} size={64} />
      <Win from={e(5)}>
        <EqS x={200} y={230} size={80} parts={[[T`56 + 49 + 49 =`, e(5) + 4], [<Blank key="b" v="154" start={at(scene, 6, 0.05)} size={80} />, e(5) + 14]]} gap={30} />
      </Win>
      <ChoiceRow x={60} y={590} size={64} start={e(6)} greenAt={lineEnd(scene, 6)} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const e = (n: number) => at(scene, n);
  const cards = [['25', GRN], ['50', VIO], ['75', AMB]] as const;
  return (
    <>
      <Note x={140} y={170} w={1500} start={wf(scene, 0, 'let zero go')} end={e(1)} color={VIO} size={60}>Let 0 go first for now</Note>
      <Win from={e(1)} to={e(7)}>
        {cards.map(([en, col], i) => (
          <End key={en} x={140 + i * 540} y={400} w={480} h={200} ending={en} color={col} start={e(1) + 6 * i} val="8 × 7 = 56" valAt={wf(scene, 1, 'eight choices')} />
        ))}
      </Win>
      <Eq x={140} y={680} start={wf(scene, 2, 'three times')} end={e(6)} tex={T`3 \times 56 = 168`} size={76} />
      <Win from={e(3)} to={e(7)}>
        <Row4 x={140} y={170} size={110} gap={20} items={[{ txt: '0', color: INKS, fill: '#cfd5e6', at: e(3) + 4 }, { txt: '1', color: INKS, fill: '#cfd5e6', at: e(3) + 8 }, { txt: '2', color: INKS, fill: '#cfd5e6', at: e(3) + 12 }, { txt: '5', color: INKS, fill: '#cfd5e6', at: e(3) + 16 }]} />
        <Tag x={315} y={320} start={wf(scene, 3, 'seven digits')} size={64} color={GRN}>7</Tag>
        <Label x={720} y={190} start={wf(scene, 3, 'zero is first')} size={52} color={RED}>a fake: 0 is first</Label>
      </Win>
      <Tag x={380} y={635} start={wf(scene, 4, 'seven fake')} end={e(7)} size={56} color={RED}>7 fakes</Tag>
      <Tag x={1460} y={635} start={wf(scene, 4, 'seven ending')} end={e(7)} size={56} color={RED}>7 fakes</Tag>
      <Tag x={920} y={635} start={wf(scene, 5, 'none')} end={e(7)} size={56} color={OK}>no fakes</Tag>
      <Eq x={1000} y={680} start={wf(scene, 4, 'seven fake')} end={e(6)} tex={T`7 + 7 = 14`} size={76} />
      <Eq x={140} y={680} start={e(6) + 4} end={e(7)} tex={T`168 - 14 = 154`} size={80} />
      <Note x={140} y={330} w={1600} start={e(7)} color={VIO} size={56}>Pick it when the fakes are quick to count.</Note>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const e = (n: number) => at(scene, n);
  const cardY = 380;
  const three = (to: number, from: number, vals: [string, string, string], v2?: [string, string, string], v2At = INF) => (
    <>
      {[['25', GRN], ['50', VIO], ['75', AMB]].map(([en, col], i) => (
        <End key={en} x={140 + i * 430} y={cardY} w={390} h={190} ending={en} color={col} start={from + 4 * i} end={to} val={vals[i]} valAt={from + 4 * i} val2={v2?.[i]} val2At={v2At} />
      ))}
    </>
  );
  return (
    <>
      {/* A 147 */}
      <Chip x={140} y={150} start={6} end={e(2)} color={RED} soft size={64}>A · 147 ✗</Chip>
      {three(e(2), 6, ['49', '49', '49'], ['49', '56', '49'], wf(scene, 1, 'so that ending'))}
      <Eq x={140} y={640} start={wf(scene, 0, 'forty-nine numbers')} end={e(1)} tex={T`3 \times 49 = 147`} size={72} />
      <Label x={140} y={640} start={wf(scene, 1, 'zero is already')} end={e(2)} size={56} color={RED}>50 is special: its 0 is used</Label>
      {/* B 150 */}
      <Chip x={140} y={150} start={e(2)} end={e(4)} color={RED} soft size={64}>B · 150 ✗</Chip>
      {three(e(4), e(2), ['50', '50', '50'], ['49', '56', '49'], wf(scene, 3, 'exact counts'))}
      <Eq x={140} y={640} start={wf(scene, 2, 'fifty numbers')} end={e(3)} tex={T`3 \times 50 = 150`} size={72} />
      <Label x={140} y={640} start={wf(scene, 3, 'exact counts')} end={e(4)} size={60} color={OK}>56 + 49 + 49, not 3 × 50</Label>
      {/* D 168 */}
      <Chip x={140} y={150} start={e(4)} end={e(6)} color={RED} soft size={64}>D · 168 ✗</Chip>
      <Row4 x={140} y={290} size={130} gap={26} end={e(6)} items={[
        { txt: '0', color: RED, at: wf(scene, 4, 'start with zero'), txt2: '0', swapAt: INF }, { txt: '1', color: INKS, at: wf(scene, 4, 'start with zero') + 5 }, { txt: '2', color: INKS, at: wf(scene, 4, 'start with zero') + 10 }, { txt: '5', color: INKS, at: wf(scene, 4, 'start with zero') + 15 }]} />
      <Eq x={140} y={500} start={wf(scene, 4, 'sixty-eight')} end={e(5)} tex={T`3 \times 56 = 168`} size={72} />
      <Eq x={140} y={500} start={wf(scene, 5, 'one hundred twenty-five')} end={e(6)} tex={T`0125 = 125 \text{ (3 digits)}`} size={72} />
      {/* E 196 */}
      <Chip x={140} y={150} start={e(6)} color={RED} soft size={64}>E · 196 ✗</Chip>
      {ENDS.map((en, i) => (
        <End key={en} x={140 + i * 430} y={cardY} w={390} h={190} ending={en} color={EC[i]} start={e(6) + 4 * i} val="49" valAt={wf(scene, 6, 'forty-nine')} struck={i === 0 ? wf(scene, 6, 'even zero zero') + 10 : INF} />
      ))}
      <Eq x={140} y={640} start={wf(scene, 6, 'all four')} tex={T`4 \times 49 = 196`} size={72} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Row4 x={505} y={330} size={150} gap={40} items={Q(5)} />
    <Chip x={960} y={200} center start={wf(scene, 0, 'longer')} color={VIO} size={72}>÷ 25</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1230} five />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const e = (n: number) => at(scene, n);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Row4 x={200} y={170} size={120} gap={26} items={[{ color: GRN, at: 4 }, { color: GRN, at: 8 }, { color: GRN, at: 12 }, { txt: '?', color: VIO, at: 16 }, { txt: '?', color: VIO, at: 20 }]} />
      <Chip x={1060} y={188} start={wf(scene, 0, 'three endings')} color={VIO} soft size={52}>ending: 25, 50 or 75</Chip>
      <EqS x={140} y={320} size={72} gap={0} parts={[[T`50{:}\;\;`, wf(scene, 1, 'ending fifty')], ['8', wf(scene, 1, 'eight choices')], [T`{}\times 7`, wf(scene, 1, 'seven')], [T`{}\times 6`, wf(scene, 1, 'six')], [T`{}= 336`, wf(scene, 1, 'three hundred')]]} />
      <EqS x={140} y={420} size={72} gap={0} parts={[[T`25{:}\;\;`, wf(scene, 2, 'ending twenty-five')], ['7', wf(scene, 2, 'seven choices')], [T`{}\times 7`, wf(scene, 2, 'then seven')], [T`{}\times 6`, wf(scene, 2, 'then six')], [T`{}= 294`, wf(scene, 2, 'two hundred')]]} />
      <EqS x={140} y={520} size={72} gap={0} parts={[[T`75{:}\;\;`, e(3) + 4], ['7', wf(scene, 3, 'seventy-five')], [T`{}\times 7`, wf(scene, 3, 'seventy-five')], [T`{}\times 6`, wf(scene, 3, 'seventy-five')], [T`{}= 294`, wf(scene, 3, 'two hundred')]]} />
      <EqS x={140} y={650} size={72} parts={[[T`336 + 294 + 294 =`, wf(scene, 3, 'add all')], [<Blank key="b" v="924" start={e(4) + 4} size={92} />, wf(scene, 3, 'add all') + 8]]} gap={30} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Note x={140} y={170} w={1500} start={wf(scene, 0, 'when a rule')} end={L3} color={GRN} size={60}>1 · Fix the ending</Note>
      <Note x={140} y={330} w={1500} start={wf(scene, 1, 'fill the first')} end={L3} color={VIO} size={60}>2 · Fill the first place</Note>
      <Note x={140} y={490} w={1500} start={wf(scene, 1, 'always ask')} end={L3} color={AMB} size={60}>3 · Is 0 still unused?</Note>
      <SignOff start={at(scene, 2, 0.1)} text="Save a quarter!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-end': SolEnd,
  'sol1-fifty': SolFifty,
  'sol1-others': SolOthers,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four different-coloured "?" tiles over a big "÷ 25". No ending, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 76 }}>Four Digits,</span>, <span key="b" style={{ fontSize: 76, color: RED }}>One Quarter</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 80, top: 20, width: 500, height: 200, borderRadius: 100, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900 }}>÷ 25</div>
      {TC.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 10 + i * 160, top: 300, width: 140, height: 160, borderRadius: 28, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 8px 20px rgba(30,40,80,0.18)' }}>?</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
