import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-double-quadruple-plus-one';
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
const NEU = '#e8eaf1';

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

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


// ---------- pieces ----------
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; kind?: 'g' | 'r' | 'n' | 'v'; size?: number; children: React.ReactNode }> = ({
  x, y, w = 330, h = 92, start, end = INF, kind = 'n', size = 56, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'g' ? OK : kind === 'r' ? RED : kind === 'v' ? VIO : '#cfd4e2';
  const bg = kind === 'g' ? 'rgba(33,196,93,0.16)' : kind === 'r' ? 'rgba(239,67,67,0.14)' : kind === 'v' ? VT : NEU;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${col}`, background: bg, color: kind === 'n' ? C.ink : col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap',
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; end?: number; color?: string }> = ({ x, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 36, height: 36, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};
/** A box around three dots (a group of 3), at x,y (top-left of the first dot slot). */
const Group: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; dots?: boolean }> = ({ x, y, start, end = INF, color = GRN, dots = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 12, top: y - 12, width: 156, height: 60, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />
      {dots && [0, 1, 2].map((k) => <Dot key={k} x={x + k * 48} y={y} start={start} end={end} color={color} />)}
    </>
  );
};
/** n groups of 3 dots in a row (each 172 wide), ending at x + 172 n. */
const Groups: React.FC<{ x: number; y: number; n: number; start: number; end?: number; step?: number }> = ({ x, y, n, start, end = INF, step = 3 }) => (
  <>{Array.from({ length: n }, (_, i) => <Group key={i} x={x + i * 172} y={y} start={start + i * step} end={end} />)}</>
);
const Loose: React.FC<{ x: number; y: number; n: number; start: number; end?: number; color?: string; step?: number; per?: number; pitch?: number }> = ({ x, y, n, start, end = INF, color = AMB, step = 4, per = 3, pitch = 48 }) => (
  <>{Array.from({ length: n }, (_, i) => <Dot key={i} x={x + (i % per) * 48} y={y + Math.floor(i / per) * pitch} start={start + i * step} end={end} color={color} />)}</>
);

const HeadCell: React.FC<{ x: number; y: number; tex: string; start: number; end?: number }> = ({ x, y, tex, start, end = INF }) => (
  <Eq x={x + 165} y={y} center start={start} end={end} tex={tex} size={60} color={C.muted} />
);
const COLX = [100, 500, 900];
const rowY = (i: number) => 275 + i * 108;
const Head: React.FC<{ a: string; b: string; start: number; end?: number }> = ({ a, b, start, end = INF }) => (
  <>
    <HeadCell x={COLX[0]} y={168} tex="p" start={start} end={end} />
    <HeadCell x={COLX[1]} y={168} tex={a} start={start} end={end} />
    <HeadCell x={COLX[2]} y={168} tex={b} start={start} end={end} />
  </>
);
type K = 'g' | 'r' | 'n';
/** One table row: p, then two values with their colours. */
const TRow: React.FC<{ i: number; vals: [React.ReactNode, React.ReactNode, React.ReactNode]; kinds: [K, K, K]; start: number; end?: number; gap?: number; sizes?: number[]; starts?: number[] }> = ({ i, vals, kinds, start, end = INF, gap = 10, sizes = [56, 56, 56], starts }) => (
  <>
    {vals.map((v, c) => (
      <Tile key={c} x={COLX[c]} y={rowY(i)} start={starts ? starts[c] : start + c * gap} end={end} kind={kinds[c]} size={sizes[c]}>{v}</Tile>
    ))}
  </>
);
const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => (
  <Chip x={x} y={y} start={start} end={end} color={OK} size={50}>✓</Chip>
);

const Machine: React.FC<{ y: number; start?: number; end?: number; scale?: number; outAt?: number }> = ({ y, start = 0, end = INF, scale = 1, outAt = 40 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: 200, opacity: o, transform: `scale(${scale})`, transformOrigin: '50% 0' }}>
      <div style={{ position: 'absolute', left: 260, top: 20, width: 190, height: 150, borderRadius: 28, background: VT, border: `6px solid ${VIO}`, color: VIO, fontSize: 110, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>p</div>
      <div style={{ position: 'absolute', left: 480, top: 40, fontSize: 90, fontWeight: 900, color: C.muted, opacity: ease(f, start + 10, 8) }}>→</div>
      <div style={{ position: 'absolute', left: 620, top: 0, width: 680, height: 190, borderRadius: 30, background: C.card, border: `6px solid ${GRN}`, color: GRN, fontSize: 88, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, start + 14, 10) }}>× 2, + 1</div>
      <div style={{ position: 'absolute', left: 1330, top: 40, fontSize: 90, fontWeight: 900, color: C.muted, opacity: ease(f, start + outAt, 8) }}>→</div>
      <div style={{ position: 'absolute', left: 1470, top: 20, width: 190, height: 150, borderRadius: 28, background: NEU, border: '6px solid #cfd4e2', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + outAt + 8, 8) }}>?</div>
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; minus?: boolean; start?: number }> = ({ x = 60, y = 150, w, sz, minus = false, start = 0 }) => {
  const f = useCurrentFrame();
  const s = minus ? '-' : '+';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      What is the sum of all primes <Tex tex="p" size={sz} /> for which <Tex tex={T`2p ${s} 1`} size={sz} /> and <Tex tex={T`4p ${s} 1`} size={sz} /> are both prime?
    </div>
  );
};
const CHOICES = ['3', '5', '8', '11', '14'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = () => <Machine y={340} />;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => at(scene, 2, t));
  return (
    <>
      <Machine y={340} start={0} end={at(scene, 1, 0.05)} />
      <QCard y={300} w={1800} sz={52} start={at(scene, 1, 0.1)} />
      <ChoiceRow x={120} y={640} size={60} start={at(scene, 1, 0.6)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <Chip x={100} y={400} start={L(0, 0.25)} color={VIO} soft size={52}>☐ <Tex tex="p" size={52} /> is prime</Chip>
      <Chip x={100} y={510} start={L(0, 0.55)} color={VIO} soft size={52}>☐ <Tex tex={T`2p + 1`} size={52} /> is prime</Chip>
      <Chip x={100} y={620} start={L(0, 0.85)} color={VIO} soft size={52}>☐ <Tex tex={T`4p + 1`} size={52} /> is prime</Chip>
      <Chip x={1000} y={510} start={L(1, 0.1)} color={GRN} size={56}>find every p</Chip>
      <Chip x={1000} y={620} start={L(1, 0.55)} color={GRN} soft size={56}>then add them up</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={510} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: test the small primes ----------
const Test: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const reds: [string, number, number][] = [['9', 0, 0], ['21', 1, 0], ['15', 0, 1], ['45', 1, 1]];
  return (
    <>
      <Head a={T`2p + 1`} b={T`4p + 1`} start={L(0, 0.3)} />
      {/* p = 2 */}
      <TRow i={0} vals={['2', '5', '9']} kinds={['n', 'g', 'r']} start={L(1, 0.05)} starts={[L(1, 0.05), L(1, 0.33), L(1, 0.82)]} />
      {/* p = 3 */}
      <TRow i={1} vals={['3', '7', '13']} kinds={['n', 'g', 'g']} start={L(2, 0.05)} starts={[L(2, 0.05), L(2, 0.35), L(2, 0.48)]} />
      <Tick x={1260} y={rowY(1) + 6} start={L(2, 0.6)} />
      {/* p = 5 */}
      <TRow i={2} vals={['5', '11', '21 = 3 × 7']} kinds={['n', 'g', 'r']} start={L(3, 0.05)} starts={[L(3, 0.05), L(3, 0.3), L(3, 0.6)]} sizes={[56, 56, 48]} />
      {/* p = 7 */}
      <TRow i={3} vals={['7', '15', '–']} kinds={['n', 'r', 'n']} start={L(4, 0.05)} starts={[L(4, 0.05), L(4, 0.6), L(4, 0.75)]} />
      {/* p = 11 */}
      <TRow i={4} vals={['11', '23', '45']} kinds={['n', 'g', 'r']} start={L(5, 0.05)} starts={[L(5, 0.05), L(5, 0.35), L(5, 0.6)]} />
      {f >= L(6, 0.1) && (
        <>
          {reds.map(([v, c, r], k) => (
            <Tile key={v} x={1420 + c * 240} y={300 + r * 130} w={220} h={100} start={L(6, 0.1 + k * 0.08)} kind="r" size={60}>{v}</Tile>
          ))}
          <Label x={1650} y={580} size={52} weight={900} color={RED} start={L(6, 0.5)}>multiples of 3</Label>
        </>
      )}
    </>
  );
};

// ---------- solution 1: why (remainders) ----------
const Why: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 8);
  const f = useCurrentFrame();
  return (
    <>
      {/* L0: p = groups of 3 and a few loose dots */}
      <Win from={0} to={L(1)}>
        {[0, 1, 2].map((c) => (
          <div key={c}>
            <Groups x={110 + c * 610} y={330} n={2} start={L(0, 0.15)} />
            <Loose x={470 + c * 610} y={330} n={c} start={L(0, 0.45 + c * 0.12)} per={3} />
            <Label x={300 + c * 610} y={440} size={56} weight={900} color={VIO} start={L(0, 0.45 + c * 0.12)}>{`remainder ${c}`}</Label>
          </div>
        ))}
        <Label x={960} y={190} size={60} weight={900} color={C.muted} start={L(0, 0.15)}>p = groups of 3 + loose dots</Label>
      </Win>
      {/* L1-L2: remainder 1 */}
      <Win from={L(1)} to={L(3)}>
        <Groups x={120} y={230} n={3} start={L(1, 0.05)} />
        <Loose x={660} y={230} n={1} start={L(1, 0.05)} />
        <Eq x={1480} y={206} start={L(1, 0.05)} tex="p" size={60} />
        <Groups x={120} y={380} n={6} start={L(1, 0.4)} step={2} />
        <Loose x={1180} y={380} n={2} start={L(1, 0.45)} per={3} />
        <Eq x={1480} y={356} start={L(1, 0.4)} tex={T`2p`} size={60} />
        <Groups x={120} y={530} n={6} start={L(1, 0.7)} step={0} />
        <Loose x={1180} y={530} n={2} start={L(1, 0.7)} />
        <Dot x={1276} y={530} start={L(1, 0.88)} color={RED} />
        <Eq x={1480} y={506} start={L(1, 0.7)} tex={T`2p + 1`} size={60} />
        <Group x={1180} y={530} start={L(2, 0.1)} dots={false} />
        <Chip x={120} y={670} start={L(2, 0.45)} color={GRN} size={54}><Tex tex={T`2p + 1`} size={54} color="#fff" /> is a multiple of 3</Chip>
      </Win>
      {/* L3-L4: remainder 2 */}
      <Win from={L(3)} to={L(5)}>
        <Loose x={120} y={230} n={2} start={L(3, 0.05)} per={2} />
        <Eq x={400} y={206} start={L(3, 0.05)} tex={T`p \to 2 \text{ loose}`} size={56} />
        {[0, 1, 2, 3].map((k) => <Loose key={k} x={120 + k * 140} y={380} n={2} start={L(3, 0.3 + k * 0.08)} per={2} />)}
        <Eq x={760} y={356} start={L(3, 0.3)} tex={T`4 \times 2 = 8`} size={56} />
        <Label x={1240} y={215} start={L(3, 0.1)} size={48} color={C.muted}>full groups of 3 stay groups</Label>
        <Loose x={120} y={520} n={9} start={L(3, 0.6)} step={3} pitch={70} />
        <Dot x={216} y={660} start={L(3, 0.6) + 24} color={RED} />
        <Eq x={400} y={510} start={L(3, 0.6)} tex={T`8 + 1 = 9`} size={56} />
        {[0, 1, 2].map((k) => <Group key={k} x={120} y={520 + k * 70} start={L(3, 0.75 + k * 0.04)} dots={false} />)}
        <Chip x={560} y={640} start={L(4, 0.45)} color={GRN} size={54}><Tex tex={T`4p + 1`} size={54} color="#fff" /> is a multiple of 3</Chip>
      </Win>
      {/* L5: both at least 5 */}
      <Win from={L(5)} to={L(6)}>
        <Eq x={400} y={240} start={L(5, 0.1)} tex={T`2p + 1 \ge 5`} size={72} />
        <Eq x={1000} y={240} start={L(5, 0.3)} tex={T`4p + 1 \ge 5`} size={72} />
        <Chip x={960} y={470} center start={L(5, 0.6)} color={RED} soft size={56}>a multiple of 3 that big is not prime</Chip>
      </Win>
      {/* L6: remainder 0 */}
      <Win from={L(6)} to={L(7)}>
        <Groups x={120} y={300} n={3} start={L(6, 0.15)} />
        <Chip x={120} y={430} start={L(6, 0.3)} color={VIO} soft size={52}>remainder 0</Chip>
        <Label x={620} y={560} size={56} weight={900} color={C.muted} start={L(6, 0.55)}>a prime in groups of 3: only</Label>
        <Tile x={1080} y={510} w={150} h={110} start={L(6, 0.8)} kind="g" size={72}>3</Tile>
      </Win>
      {/* L7: the one green row */}
      <Win from={L(7)} to={INF}>
        <Head a={T`2p + 1`} b={T`4p + 1`} start={L(7)} />
        <TRow i={0} vals={['3', '7', '13']} kinds={['g', 'g', 'g']} start={L(7, 0.1)} gap={10} />
        <Tick x={1260} y={rowY(0) + 6} start={L(7, 0.6)} />
      </Win>
      <ChoiceRow x={190} y={720} size={60} start={L(8)} greenAt={end} />
      {f >= L(8) && <Confetti x={1560} y={460} start={end} seed={5} />}
      <Badge x={1560} y={460} value="3" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const glow = f >= L(4, 0.4) ? 8 + 10 * Math.sin(f / 6) : 0;
  return (
    <>
      <Tile x={310} y={200} w={300} h={120} start={L(0, 0.2)} kind="v" size={60}><Tex tex={T`p - 1`} size={60} color={VIO} /></Tile>
      <Tile x={810} y={200} w={300} h={120} start={L(0, 0.45)} kind="v" size={60}><Tex tex="p" size={60} color={VIO} /></Tile>
      <Tile x={1310} y={200} w={300} h={120} start={L(0, 0.7)} kind="v" size={60}><Tex tex={T`p + 1`} size={60} color={VIO} /></Tile>
      {f >= L(4, 0.4) && <div style={{ position: 'absolute', left: 810, top: 200, width: 300, height: 120, borderRadius: 20, boxShadow: `0 0 ${glow}px ${OK}`, border: `6px solid ${OK}` }} />}
      {f >= L(1, 0.2) && <div style={{ position: 'absolute', left: 310, top: 350, width: 1300 * ease(f, L(1, 0.2), 20), height: 10, borderRadius: 5, background: AMB, opacity: 1 - ease(f, L(2) - 6, 6) * 0 }} />}
      <Label x={960} y={385} size={52} weight={900} color={AMB} start={L(1, 0.5)}>one of them is a multiple of 3</Label>
      <Eq x={960} y={520} center start={L(2, 0.3)} end={L(3)} tex={T`2(p - 1) + 3 = 2p + 1`} size={70} />
      <Eq x={960} y={520} center start={L(3, 0.3)} end={L(4)} tex={T`4(p + 1) - 3 = 4p + 1`} size={70} />
      <Strike x={310} y={252} w={300} start={L(4, 0.1)} />
      <Strike x={1310} y={252} w={300} start={L(4, 0.2)} />
      <Chip x={960} y={560} center start={L(4, 0.6)} color={OK} size={70}><Tex tex={T`p = 3`} size={70} color="#fff" /></Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('C  8', L(0, 0.1), L(1))}
      {hdr('B  5', L(1, 0.05), L(2))}
      {hdr('E  14', L(2, 0.05), L(3))}
      {hdr('D  11', L(3, 0.05), L(4))}
      {/* C: 3 + 5 */}
      <Eq x={150} y={330} start={L(0, 0.3)} end={L(1)} tex={T`3 + 5 = 8`} size={72} />
      <Tile x={150} y={480} w={200} start={L(0, 0.55)} end={L(1)} kind="n">5</Tile>
      <Tile x={400} y={480} w={200} start={L(0, 0.65)} end={L(1)} kind="g">11</Tile>
      <Tile x={650} y={480} w={380} start={L(0, 0.75)} end={L(1)} kind="r" size={50}>21 = 3 × 7</Tile>
      {/* B: only 5 */}
      <Eq x={150} y={330} start={L(1, 0.3)} end={L(2)} tex={T`\text{only } 5 ?`} size={72} />
      <Tile x={150} y={480} w={200} start={L(1, 0.55)} end={L(2)} kind="g">3</Tile>
      <Label x={400} y={494} center={false} size={50} color={C.muted} start={L(1, 0.6)} end={L(2)}>was already a winner</Label>
      {/* E: 3 + 11 */}
      <Eq x={150} y={330} start={L(2, 0.3)} end={L(3)} tex={T`3 + 11 = 14`} size={72} />
      <Tile x={150} y={480} w={200} start={L(2, 0.55)} end={L(3)} kind="n">11</Tile>
      <Tile x={400} y={480} w={200} start={L(2, 0.65)} end={L(3)} kind="g">23</Tile>
      <Tile x={650} y={480} w={200} start={L(2, 0.75)} end={L(3)} kind="r">45</Tile>
      {/* D: only 23 checked */}
      <Tile x={150} y={330} w={200} start={L(3, 0.3)} end={L(4)} kind="n">11</Tile>
      <Tile x={400} y={330} w={200} start={L(3, 0.4)} end={L(4)} kind="g">23</Tile>
      <Label x={650} y={344} center={false} size={50} color={C.muted} start={L(3, 0.45)} end={L(4)}>stopped here</Label>
      <Tile x={400} y={480} w={200} start={L(3, 0.75)} end={L(4)} kind="r">45</Tile>
      {/* check both */}
      <Tile x={150} y={300} w={380} start={L(4, 0.2)} kind="g"><Tex tex={T`2p + 1`} size={52} color={OK} />&nbsp;✓</Tile>
      <Tile x={600} y={300} w={380} start={L(4, 0.4)} kind="g"><Tex tex={T`4p + 1`} size={52} color={OK} />&nbsp;✓</Tile>
      <Chip x={150} y={470} start={L(4, 0.6)} color={RED} size={60}>check both</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const flip = L(0, 0.55);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Eq x={560} y={380} center start={0} end={flip} tex={T`2p + 1`} size={100} />
      <Eq x={1360} y={380} center start={0} end={flip} tex={T`4p + 1`} size={100} />
      <Eq x={560} y={380} center start={flip} tex={T`2p - 1`} size={100} color={RED} />
      <Eq x={1360} y={380} center start={flip} tex={T`4p - 1`} size={100} color={RED} />
      <Chip x={960} y={620} center start={L(1, 0.2)} color={GRN} size={54}>both prime, sum of all p?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard w={1240} sz={46} y={300} minus />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 6);
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L(1)}>
        <Chip x={960} y={120} center start={L(0, 0.02)} color={VIO} soft size={52}>remainder 1</Chip>
        <Eq x={960} y={250} center start={L(0, 0.25)} tex={T`4 \times 1 - 1 = 3`} size={84} />
        <Tile x={560} y={440} w={820} start={L(0, 0.8)} kind="r" size={56}><Tex tex={T`4p - 1`} size={56} color={RED} />&nbsp;is a multiple of 3</Tile>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Tile x={150} y={230} w={300} start={L(1, 0.1)} kind="n"><Tex tex={T`p = 7`} size={56} /></Tile>
        <Eq x={560} y={235} start={L(1, 0.35)} tex={T`4 \times 7 - 1 = 27`} size={72} />
        <Tile x={560} y={440} w={820} start={L(1, 0.7)} kind="r" size={56}><Tex tex={T`4p - 1`} size={56} color={RED} />&nbsp;fails</Tile>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={960} y={120} center start={L(2, 0.02)} color={VIO} soft size={52}>remainder 2</Chip>
        <Eq x={960} y={250} center start={L(2, 0.25)} tex={T`2 \times 2 - 1 = 3`} size={84} />
        <Tile x={560} y={440} w={820} start={L(2, 0.8)} kind="r" size={56}><Tex tex={T`2p - 1`} size={56} color={RED} />&nbsp;is a multiple of 3</Tile>
      </Win>
      <Win from={L(3)} to={INF}>
        <Head a={T`2p - 1`} b={T`4p - 1`} start={L(3)} />
        <TRow i={0} vals={['2', '3', '7']} kinds={['n', 'g', 'g']} start={L(3, 0.3)} gap={12} />
        <Tick x={1260} y={rowY(0) + 6} start={L(3, 0.8)} />
        <TRow i={1} vals={['3', '5', '11']} kinds={['n', 'g', 'g']} start={L(4, 0.6)} gap={12} />
        <Tick x={1260} y={rowY(1) + 6} start={L(4, 0.85)} />
        <Eq x={160} y={540} start={L(5, 0.4)} end={L(6, 0.05) + 7} tex={T`2 + 3`} size={84} />
        <Eq x={160} y={540} start={L(6, 0.05)} tex={T`2 + 3 = 5`} size={84} color={OK} />
      </Win>
      {f >= end && <Confetti x={1560} y={560} start={end} seed={9} />}
      <Badge x={1560} y={560} value="5" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(1), L3 = L(2);
  return (
    <>
      <Label x={960} y={190} start={L(0, 0.1)} end={L2} size={70} weight={900}>divide by 3 and look at the remainder</Label>
      {[0, 1, 2].map((c) => (
        <Chip key={c} x={480 + c * 480} y={380} center start={L(0, 0.45 + c * 0.2)} end={L2} color={VIO} soft size={60}>{`remainder ${c}`}</Chip>
      ))}
      <Label x={960} y={260} start={L2 + 6} end={L3 + 400} size={68} weight={900} color={RED}>A multiple of 3 can't be prime</Label>
      <Label x={960} y={370} start={at(scene, 1, 0.5)} end={L3 + 400} size={68} weight={900} color={GRN}>unless it is 3 itself</Label>
      <SignOff start={at(scene, 2, 0.5)} text="See you at the next prime hunt!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': Test,
  'sol1-why': Why,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): p goes to 2p + 1 and 4p + 1, each with "?". No tested values.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Double It,', <span key="u" style={{ color: RED }}>Quadruple?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, transform: 'scale(0.88)', transformOrigin: '100% 50%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ width: 150, height: 170, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, fontStyle: 'italic', background: VT, color: VIO, border: `6px solid ${VIO}` }}>p</div>
      <svg width={90} height={300} viewBox="0 0 90 300">
        <path d="M5 150 L80 55 M5 150 L80 245" stroke={C.muted} strokeWidth={10} strokeLinecap="round" fill="none" />
        <path d="M60 40 L82 55 L58 70 M58 230 L82 245 L60 260" stroke={C.muted} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        {['2p + 1', '4p + 1'].map((t) => (
          <div key={t} style={{ width: 330, height: 130, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: NEU, border: '6px solid #cfd4e2', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap' }}>
            {t}<span style={{ color: AMB }}>?</span>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
