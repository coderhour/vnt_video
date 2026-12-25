import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-eighteen-n-cube';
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;



/** Line start + fraction t of the line (scene-relative frame). */
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- pieces ----------
/** A plain block cube (three faces, no grid lines). */
const PlainCube: React.FC<{ x: number; y: number; s: number; start?: number; label?: string }> = ({ x, y, s, start = 0, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `scale(${p})`, opacity: ease(f, start, 8) }}>
      <svg width={s} height={s} viewBox="0 0 100 100">
        <polygon points="0,30 70,30 70,100 0,100" fill={GRN} />
        <polygon points="0,30 30,0 100,0 70,30" fill="#7ee8c0" />
        <polygon points="70,30 100,0 100,70 70,100" fill="#08986a" />
      </svg>
      {label && <div style={{ position: 'absolute', left: 0, top: s + 6, width: s, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{label}</div>}
    </div>
  );
};
const Arrow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 110, fontWeight: 900, color: MET, opacity: ease(f, start, 8) }}>→</div>;
};

type Slot = { t: string; at: number; miss?: boolean };
/** A tray of three prime slots; filled slots show the prime, `miss` ones drop in violet. */
const Tray: React.FC<{ x: number; y: number; start: number; color: string; slots: Slot[]; end?: number; label?: string; labelAt?: number }> = ({ x, y, start, color, slots, end = INF, label, labelAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ display: 'flex', gap: 14, padding: 14, borderRadius: 28, background: '#fff', border: `5px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        {slots.map((s, i) => {
          const on = f >= s.at;
          const bg = on ? (s.miss ? VIO : color) : 'transparent';
          return (
            <div key={i} style={{ width: 104, height: 104, boxSizing: 'border-box', borderRadius: 22, border: on ? 'none' : `4px dashed ${C.line}`, background: bg, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on ? ease(f, s.at, 6) : 1, transform: on ? `translateY(${s.miss ? (1 - ease(f, s.at, 14)) * -60 : 0}px) scale(${Math.min(1.1, pop(f, s.at))})` : 'none' }}>
              {on ? s.t : ''}
            </div>
          );
        })}
      </div>
      {label && f >= labelAt && <div style={{ fontSize: 52, fontWeight: 900, color, opacity: ease(f, labelAt, 8), whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

const CHOICES = ['1', '2', '3', '4', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.max(1, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many positive integers <V>n</V> {mk(m2, 'less than 200')} make {mk(m1, <><Tex tex="18n" size={sz} /> a perfect cube</>)}?
    </div>
  );
};

/** Row of unit tiles with a red wall: 1 ... 199 | 200. */
const Wall: React.FC<{ x0: number; x1: number; y: number; start: number; wallAt: number; wallLabel: string; lo?: string; hi?: string }> = ({ x0, x1, y, start, wallAt, wallLabel, lo = '1', hi = '199' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 5, width: (x1 - x0) * p, height: 10, borderRadius: 5, background: MET }} />
      <div style={{ position: 'absolute', left: x0 - 30, top: y + 22, width: 60, textAlign: 'center', fontSize: 50, fontWeight: 900 }}>{lo}</div>
      <div style={{ position: 'absolute', left: x1 - 160, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900 }}>{hi}</div>
      {f >= wallAt && (
        <>
          <div style={{ position: 'absolute', left: x1 - 6, top: y - 70, width: 12, height: 140 * ease(f, wallAt, 10), borderRadius: 6, background: RED }} />
          <div style={{ position: 'absolute', left: x1 - 60, top: y + 80, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: RED, opacity: ease(f, wallAt, 8) }}>{wallLabel}</div>
        </>
      )}
    </div>
  );
};

const Blocks: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 220, opacity: ease(f, start, 10) }}>
      {Ls.map((z) => Ls.map((r) => Ls.map((c) => (
        <div key={`${z}${r}${c}`} style={{ position: 'absolute', left: c * 56 + z * 20, top: r * 56 + (2 - z) * 20, width: 52, height: 52, boxSizing: 'border-box', borderRadius: 8, background: [GRN, '#3fd6a0', '#9be9cf'][z], border: '3px solid #fff', zIndex: z, opacity: ease(f, start + z * 8 + r * 2 + c, 6) }} />
      ))))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={380} y={330} center start={4} color={VIO} size={110}>?</Chip>
    <Arrow x={470} y={290} start={L(scene, 0, 0.25)} />
    <Chip x={960} y={310} center start={L(scene, 0, 0.25)} color={GRN} size={110}>× 18</Chip>
    <Arrow x={1130} y={290} start={L(scene, 0, 0.5)} />
    <PlainCube x={1380} y={235} s={300} start={L(scene, 0, 0.55)} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.1, 0.3, 0.5, 0.65, 0.85].map((t) => L(scene, 3, t));
  return (
    <>
      <QCard y={260} w={1800} sz={54} start={L(scene, 0, 0.1)} m1={L(scene, 1, 0.4)} m2={L(scene, 2, 0.3)} />
      <Eq x={960} y={470} center start={L(scene, 1, 0.6)} tex={T`18 \times ${vc('n')} = \text{a perfect cube}`} size={70} />
      <Chip x={960} y={600} center start={L(scene, 2, 0.4)} color={AMB} soft size={56}><Tex tex={T`n < 200`} size={60} /></Chip>
      <ChoiceRow x={300} y={745} size={56} start={L(scene, 3, 0)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} start={-20} />
    <Blocks x={140} y={400} start={L(scene, 0, 0.45)} />
    <EqSplit x={440} y={440} parts={[[T`3 \times 3 \times 3 =`, L(scene, 0, 0.55)], [T`27`, L(scene, 0, 0.85)]]} size={76} lastColor={VIO} />
    <Wall x0={160} x1={1500} y={700} start={L(scene, 1, 0.2)} wallAt={L(scene, 1, 0.6)} wallLabel="200" />
    <Chip x={1700} y={640} center start={L(scene, 1, 0.3)} color={VIO} soft size={50}>how many n?</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} start={-20} />
    <ChoiceRow x={60} y={470} size={48} start={-20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SolRoot: SceneComponent = ({ scene }) => {
  const e0 = L(scene, 4, 0);
  return (
    <>
      <Eq x={100} y={190} start={L(scene, 0, 0.35)} tex={T`18n = (${vc('?')})^3`} size={66} />
      <Eq x={100} y={290} start={L(scene, 1, 0.1)} tex={T`18 = 2 \times 3 \times 3`} size={66} />
      <Chip x={640} y={200} start={L(scene, 1, 0.5)} end={e0} color={GRN} soft size={50}>2 divides the cube</Chip>
      <Chip x={1200} y={200} start={L(scene, 1, 0.8)} end={e0} color={VIO} soft size={50}>3 divides the cube</Chip>
      <Card x={100} y={400} w={1100} h={250} start={L(scene, 2, 0)} end={e0} color={VIO} />
      <Eq x={140} y={430} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} tex={T`(${vc('?')})^3 = ${vc('?')} \times ${vc('?')} \times ${vc('?')}`} size={60} />
      <Label x={140} y={540} center={false} w={1020} size={46} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)}>one number, used three times: no new primes</Label>
      <Label x={140} y={420} center={false} w={1020} size={50} start={L(scene, 3, 0.05)} end={e0}>so they divide the number being cubed</Label>
      <Chip x={160} y={540} start={L(scene, 3, 0.5)} end={e0} color={GRN} size={50}>2</Chip>
      <Chip x={280} y={540} start={L(scene, 3, 0.6)} end={e0} color={VIO} size={50}>3</Chip>
      <Chip x={400} y={540} start={L(scene, 3, 0.7)} end={e0} color={AMB} soft size={50}>divides the ?</Chip>
      <Eq x={100} y={700} start={e0} tex={T`18n = (\text{multiple of } 6)^3`} size={66} />
      {[6, 12, 18].map((v, i) => <Chip key={v} x={1120 + i * 190} y={715} start={L(scene, 4, 0.45 + i * 0.12)} color={GRN} size={56}>{v}</Chip>)}
      <Label x={1720} y={715} center={false} size={56} color={C.muted} start={L(scene, 4, 0.8)}>…</Label>
    </>
  );
};

const SolList: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 5);
  return (
    <>
      <EqSplit x={100} y={180} parts={[[T`6^3 = 216`, L(scene, 0, 0.1)]]} size={60} />
      <EqSplit x={760} y={180} parts={[[T`216 \div 18 =`, L(scene, 0, 0.45)], [T`12`, L(scene, 0, 0.8)]]} size={60} />
      <EqSplit x={100} y={290} parts={[[T`12^3 = 1728`, L(scene, 1, 0.1)]]} size={60} />
      <EqSplit x={760} y={290} parts={[[T`1728 \div 18 =`, L(scene, 1, 0.5)], [T`96`, L(scene, 1, 0.8)]]} size={60} />
      <Eq x={100} y={400} start={L(scene, 2, 0.05)} tex={T`18^3 = 18 \times 18 \times 18`} size={60} />
      <EqSplit x={100} y={500} parts={[[T`\dfrac{18 \times 18 \times \cancel{18}}{\cancel{18}} =`, L(scene, 2, 0.4)], [T`18 \times 18 = 324`, L(scene, 2, 0.75)]]} size={58} />
      <Chip x={1180} y={410} start={L(scene, 3, 0.1)} color={RED} size={52}>324 &gt; 200</Chip>
      <Chip x={1180} y={520} start={L(scene, 3, 0.55)} color={AMB} soft size={50}>bigger cube → bigger n</Chip>
      <Chip x={1560} y={185} start={L(scene, 4, 0.1)} color={OK} size={64}>12</Chip>
      <Chip x={1560} y={295} start={L(scene, 4, 0.1)} color={OK} size={64}>96</Chip>
      <Chip x={1450} y={640} start={L(scene, 4, 0.6)} end={e} color={AMB} size={56}>how many?</Chip>
      <Confetti x={1500} y={765} start={e} seed={5} />
      <Badge x={1500} y={765} value="2" start={e} />
      <ChoiceRow x={100} y={700} size={48} start={L(scene, 5, 0)} greenAt={e} />
      <Chime start={e} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const x2 = lineEnd(scene, 1);
  const t2: Slot[] = [{ t: '2', at: L(scene, 1, 0.12) }, { t: '2', at: L(scene, 1, 0.6), miss: true }, { t: '2', at: L(scene, 1, 0.68), miss: true }];
  const t3: Slot[] = [{ t: '3', at: L(scene, 1, 0.3) }, { t: '3', at: L(scene, 1, 0.38) }, { t: '3', at: L(scene, 1, 0.85), miss: true }];
  return (
    <>
      <Tray x={100} y={200} start={L(scene, 0, 0.5)} color={GRN} slots={t2} label="2s" labelAt={L(scene, 1, 0.15)} />
      <Tray x={100} y={360} start={L(scene, 0, 0.55)} color={AMB} slots={t3} label="3s" labelAt={L(scene, 1, 0.35)} />
      <Chip x={620} y={215} start={L(scene, 0, 0.7)} color={VIO} soft size={50}>groups of 3</Chip>
      <Eq x={620} y={330} start={L(scene, 2, 0.1)} tex={T`2 \times 2 \times 3 = 12`} size={60} />
      <Tray x={100} y={540} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} color={VIO} slots={[0, 1, 2].map((k) => ({ t: 'p', at: L(scene, 3, 0.3 + k * 0.05) }))} />
      <Tray x={560} y={540} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} color={VIO} slots={[0, 1, 2].map((k) => ({ t: 'p', at: L(scene, 3, 0.55 + k * 0.05) }))} />
      <Label x={1040} y={565} center={false} size={50} color={C.muted} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)}>extras come in threes</Label>
      <PlainCube x={160} y={560} s={60} start={L(scene, 4, 0.3)} label="1" />
      <PlainCube x={340} y={540} s={110} start={L(scene, 4, 0.5)} label="8" />
      <PlainCube x={560} y={500} s={170} start={L(scene, 4, 0.7)} label="27" />
      <Label x={800} y={600} center={false} size={56} color={C.muted} start={L(scene, 4, 0.8)}>…</Label>
      <EqSplit x={1250} y={170} parts={[[T`12 \times 1 =`, L(scene, 5, 0.1)], [T`12`, L(scene, 5, 0.22)], [<span key="a" style={{ color: OK }}>✓</span>, L(scene, 5, 0.26)]]} size={56} />
      <EqSplit x={1250} y={250} parts={[[T`12 \times 8 =`, L(scene, 5, 0.4)], [T`96`, L(scene, 5, 0.52)], [<span key="a" style={{ color: OK }}>✓</span>, L(scene, 5, 0.56)]]} size={56} />
      <EqSplit x={1250} y={330} parts={[[T`12 \times 27 > 200`, L(scene, 5, 0.75)], [<span key="a" style={{ color: RED }}>✗</span>, L(scene, 5, 0.85)]]} size={56} />
      <Chip x={1250} y={430} start={L(scene, 6, 0.4)} color={OK} size={56}>2 values</Chip>
      <Chip x={1090} y={560} start={L(scene, 7, 0.45)} color={GRN} soft size={48}>Big numbers? Prime factors</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => L(scene, i, 0);
  const hdr = (v: string, i: number, e: number) => <Chip x={150} y={185} start={l(i)} end={e} color={RED} size={60}>{v}</Chip>;
  const ms = Array.from({ length: 16 }, (_, k) => (k + 1) * 12);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A  1', 0, l(1))}{hdr('C  3', 1, l(2))}{hdr('D  4', 2, l(3))}{hdr('E  16', 3, INF)}
      {/* A */}
      <Chip x={150} y={330} start={L(scene, 0, 0.2)} end={l(1)} color={OK} size={56}>12</Chip>
      <Chip x={330} y={330} start={L(scene, 0, 0.55)} end={l(1)} color={OK} size={56}>96</Chip>
      <Label x={150} y={470} center={false} size={52} color={RED} start={L(scene, 0, 0.3)} end={l(1)}>stopped at 12</Label>
      {/* C */}
      <Chip x={150} y={330} start={L(scene, 1, 0.05)} end={l(2)} color={OK} size={56}>12</Chip>
      <Chip x={330} y={330} start={L(scene, 1, 0.05)} end={l(2)} color={OK} size={56}>96</Chip>
      <Chip x={510} y={330} start={L(scene, 1, 0.2)} end={l(2)} color={RED} size={56}>324</Chip>
      <Eq x={150} y={470} start={L(scene, 1, 0.6)} end={l(2)} tex={T`${rc('324')} > 200`} size={64} />
      {/* D */}
      <EqSplit x={150} y={330} end={l(3)} parts={[[T`12 \times 64 =`, L(scene, 2, 0.4)], [T`768`, L(scene, 2, 0.7)]]} size={64} />
      <Eq x={150} y={440} start={L(scene, 2, 0.75)} end={l(3)} tex={T`${rc('768')} > 200`} size={64} />
      {/* E */}
      {ms.map((v, k) => <Chip key={v} x={150 + (k % 8) * 160} y={330 + Math.floor(k / 8) * 105} start={L(scene, 3, 0.1 + k * 0.03)} end={l(4)} color={GRN} soft size={48}>{v}</Chip>)}
      <Chip x={1500} y={355} start={L(scene, 3, 0.7)} end={l(4)} color={RED} size={60}>16</Chip>
      <Eq x={150} y={330} start={l(4)} tex={T`18 \times 24 = 432`} size={64} />
      <Wall x0={150} x1={1450} y={600} start={l(4)} wallAt={INF} wallLabel="" lo="" hi="" />
      <Label x={150 + 0} y={510} center={false} size={50} start={L(scene, 4, 0.3)}><Tex tex={T`7^3 = 343`} size={52} /></Label>
      <Label x={1000} y={510} center={false} size={50} start={L(scene, 4, 0.5)}><Tex tex={T`8^3 = 512`} size={52} /></Label>
      <Chip x={760} y={640} center start={L(scene, 4, 0.6)} color={RED} size={56}>432: not a cube</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Eq x={960} y={330} center start={L(scene, 0, 0.3)} tex={T`50 \times ${vc('n')} = \text{a perfect cube}`} size={80} />
    <Chip x={960} y={520} center start={L(scene, 1, 0.6)} color={AMB} soft size={64}><Tex tex={T`n < 600`} size={70} /></Chip>
    <Chip x={960} y={685} center start={L(scene, 1, 0.1)} color={GRN} size={64}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Eq x={100} y={300} start={-20} tex={T`50 \times ${vc('n')} = \text{a perfect cube}`} size={70} />
    <Chip x={100} y={420} start={-20} color={AMB} soft size={56}><Tex tex={T`n < 600`} size={60} /></Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 4);
  const t2: Slot[] = [{ t: '2', at: L(scene, 0, 0.15) }, { t: '2', at: L(scene, 0, 0.55), miss: true }, { t: '2', at: L(scene, 0, 0.6), miss: true }];
  const t5: Slot[] = [{ t: '5', at: L(scene, 0, 0.3) }, { t: '5', at: L(scene, 0, 0.35) }, { t: '5', at: L(scene, 0, 0.8), miss: true }];
  return (
    <>
      <Eq x={100} y={160} start={0} tex={T`50 \times n = \text{cube}`} size={52} />
      <Tray x={100} y={260} start={L(scene, 0, 0.1)} color={GRN} slots={t2} label="2s" labelAt={L(scene, 0, 0.15)} />
      <Tray x={100} y={420} start={L(scene, 0, 0.1)} color={AMB} slots={t5} label="5s" labelAt={L(scene, 0, 0.3)} />
      <Eq x={100} y={580} start={L(scene, 0, 0.85)} tex={T`2 \times 2 \times 5 = 20`} size={60} />
      <EqSplit x={1100} y={190} parts={[[T`20 \times 1 =`, L(scene, 1, 0.5)], [T`20`, L(scene, 1, 0.6)]]} size={56} />
      <EqSplit x={1100} y={280} parts={[[T`20 \times 8 =`, L(scene, 1, 0.7)], [T`160`, L(scene, 1, 0.85)]]} size={56} />
      <EqSplit x={1100} y={370} parts={[[T`20 \times 27 =`, L(scene, 2, 0.05)], [T`540`, L(scene, 2, 0.3)]]} size={56} />
      <Chip x={1560} y={375} start={L(scene, 2, 0.7)} color={OK} size={48}>&lt; 600 ✓</Chip>
      <EqSplit x={1100} y={460} parts={[[T`20 \times 64 =`, L(scene, 3, 0.05)], [T`1280`, L(scene, 3, 0.4)]]} size={56} lastColor={RED} />
      <Chip x={1630} y={465} start={L(scene, 3, 0.55)} color={RED} size={48}>too big</Chip>
      <Chip x={1100} y={570} start={L(scene, 3, 0.8)} end={e} color={AMB} size={56}>count = ?</Chip>
      <Confetti x={1450} y={700} start={e} seed={7} />
      <Badge x={1450} y={700} value="3" start={e} />
      <Chime start={e} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 2, 0);
  return (
    <>
      <Tray x={100} y={230} start={L(scene, 0, 0.3)} end={L2} color={GRN} slots={[0, 1, 2].map((k) => ({ t: '▪', at: L(scene, 0, 0.4 + k * 0.1) }))} />
      <Label x={640} y={255} center={false} size={64} weight={900} start={L(scene, 0, 0.5)} end={L2}>every prime: a group of 3</Label>
      <Label x={100} y={440} center={false} size={64} weight={900} color={GRN} start={L(scene, 1, 0.05)} end={L2}>fill the groups</Label>
      <Eq x={100} y={560} start={L(scene, 1, 0.5)} end={L2} tex={T`n = \text{smallest} \times 1,\; 8,\; 27,\; \dots`} size={70} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep on stacking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-root': SolRoot,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the x18 machine, ? in, plain cube out. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Goes', <span key="u" style={{ color: RED }}>In?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ background: VT, border: `7px solid ${VIO}`, borderRadius: 30, padding: '0 54px', fontSize: 100, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ fontSize: 70, fontWeight: 900, color: MET, lineHeight: 1 }}>↓</div>
      <div style={{ background: GRN, color: '#fff', borderRadius: 30, padding: '4px 54px', fontSize: 96, fontWeight: 900 }}>× 18</div>
      <div style={{ fontSize: 70, fontWeight: 900, color: MET, lineHeight: 1 }}>↓</div>
      <div style={{ position: 'relative', width: 190, height: 190 }}><PlainCube x={0} y={0} s={190} start={-20} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
