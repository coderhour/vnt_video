import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-flip-partner-machine';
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

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');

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


// ---------- machine pieces ----------
const fr = (a: string | number, b: string | number) => T`\dfrac{${a}}{${b}}`;
const ORG = AMB;
type Box = { x: number; y: number; w: number; h: number };

const Machine: React.FC<{ b: Box; label: string; start?: number; end?: number; glowAt?: number; size?: number }> = ({ b, label, start = 0, end = INF, glowAt = INF, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= glowAt ? Math.sin(Math.PI * Math.min(1, (f - glowAt) / 40)) : 0;
  return (
    <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, zIndex: 5, boxSizing: 'border-box', borderRadius: 36, background: '#f1eeff', border: `7px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 0 ${10 + 40 * g}px ${VIO}`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${1 + 0.04 * g})` }}>
      <Tex tex={label} size={size} />
    </div>
  );
};

/** A number card; `soft` = white with a coloured border. */
const NC: React.FC<{ x: number; y: number; tex: string; color: string; start: number; end?: number; w?: number; h?: number; size?: number; soft?: boolean; pulse?: number; z?: number }> = ({
  x, y, tex, color, start, end = INF, w = 150, h = 160, size = 52, soft = false, pulse = INF, z = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 30)) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: soft ? '#fff' : color, border: `5px solid ${color}`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, start)) * (1 + 0.14 * p)})`, boxShadow: `0 4px 12px rgba(30,40,80,0.16)${p ? `, 0 0 ${30 * p}px ${color}` : ''}` }}>
      <Tex tex={tex} size={size} color={soft ? color : '#fff'} />
    </div>
  );
};

/** One number goes into the machine and its output comes out the right side. */
const Feed: React.FC<{ b: Box; start: number; inTex: string; color: string; outTex: string; dur?: number; end?: number; outAt?: [number, number] }> = ({ b, start, inTex, color, outTex, dur = 40, end = INF, outAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const cy = b.y + b.h / 2 - 80;
  const inX = b.x - 330 + (330 + 20) * p;
  const q = ease(f, start + dur, dur);
  const outX = outAt ? b.x + b.w + (outAt[0] - b.x - b.w) * q : b.x + b.w - 160 + (160 + 40) * q;
  const outY = outAt ? cy + (outAt[1] - cy) * q : cy;
  return (
    <>
      {f < start + dur + 4 && <NC x={inX} y={cy} tex={inTex} color={color} start={start} end={start + dur + 4} />}
      {f >= start + dur && <NC x={outX} y={outY} tex={outTex} color={color} start={start + dur} end={end} soft />}
    </>
  );
};

const ECard: React.FC<{ x: number; y: number; w: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

// the 19 inputs, shortened with "…"
const SUMTEX = T`f\!\left(${fr(1, 10)}\right)+f\!\left(${fr(1, 9)}\right)+\cdots+f\!\left(${fr(1, 2)}\right)+f(1)+f(2)+\cdots+f(10)`;
const SUMTEX_Q = SUMTEX + T`= \;?`;
const GSUM = T`g\!\left(${fr(1, 7)}\right)+g\!\left(${fr(1, 6)}\right)+\cdots+g\!\left(${fr(1, 2)}\right)+g(1)+g(2)+\cdots+g(7) = \;?`;
const kindColor = (k: string) => (k === 'f' ? GRN : k === 'o' ? ORG : VIO);
type Slot = [string, string] | '…'; // [tex, kind]
const IN_ROW: Slot[] = [[fr(1, 10), 'f'], [fr(1, 9), 'f'], '…', [fr(1, 2), 'f'], ['1', 'o'], ['2', 'w'], '…', ['10', 'w']];
const SlotRow: React.FC<{ slots: Slot[]; y: number; start: number; step?: number; gap?: number; w?: number; end?: number; pulseAt?: number; mid?: number }> = ({ slots, y, start, step = 6, gap = 24, w = 150, end = INF, pulseAt = INF, mid = 960 }) => {
  const tot = slots.length * (w + gap) - gap;
  const x0 = mid - tot / 2;
  return (
    <>
      {slots.map((s, i) =>
        s === '…' ? (
          <Label key={i} x={x0 + i * (w + gap) + w / 2} y={y + 8} size={64} color={C.muted} start={start + i * step} end={end}>…</Label>
        ) : (
          <NC key={i} x={x0 + i * (w + gap)} y={y} w={w} tex={s[0]} color={kindColor(s[1])} start={start + i * step} end={end} pulse={s[1] === 'o' ? pulseAt : INF} />
        ),
      )}
    </>
  );
};

const CH: [string, string][] = [['A', fr(19, 4)], ['B', fr(17, 2)], ['C', fr(19, 2)], ['D', fr(21, 2)], ['E', fr(23, 2)]];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; end?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, start = 0, end = INF, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, t], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: 50, fontWeight: 800,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span>{l}</span><Tex tex={t} size={52} color={green ? '#fff' : C.ink} />{green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** Arc between two x positions above (up) or below a row at y. */
const Arc: React.FC<{ a: number; b: number; y: number; h: number; start: number; color: string; up?: boolean }> = ({ a, b, y, h, start, color, up = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16), s = up ? -1 : 1;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
      <path d={`M ${a} ${y} C ${a} ${y + s * h}, ${b} ${y + s * h}, ${b} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

/** A strip of equal pieces that fill in one by one. */
const Strip: React.FC<{ x: number; y: number; w: number; h?: number; cells: { tex: string; color: string; start: number }[]; end?: number }> = ({ x, y, w, h = 165, cells, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cw = w / cells.length;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', borderRadius: 18, overflow: 'hidden', border: `5px solid ${C.ink}`, boxSizing: 'border-box', opacity: 1 - ease(f, end - 7, 7) }}>
      {cells.map((c, i) => (
        <div key={i} style={{ width: cw, height: '100%', boxSizing: 'border-box', borderRight: i < cells.length - 1 ? `4px solid #fff` : 'none', background: f >= c.start ? c.color : '#eef0f6', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= c.start ? 1 : 0.6 }}>
          {f >= c.start && <Tex tex={c.tex} size={52} color="#fff" />}
        </div>
      ))}
    </div>
  );
};

const MB: Box = { x: 700, y: 240, w: 520, h: 220 };
const MS: Box = { x: 60, y: 150, w: 520, h: 170 }; // small machine, top left
const FL = T`f(x) = ${fr('x', 'x+1')}`;
const GL = T`g(x) = ${fr(1, 'x+1')}`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = at(scene, 0, 0.05);
  const ins: [string, string, string][] = [[fr(1, 10), GRN, '?'], [fr(1, 2), GRN, '?'], ['1', ORG, '?'], ['2', VIO, '?'], ['10', VIO, '?']];
  return (
    <>
      <Machine b={MB} label={FL} size={60} />
      {ins.map(([t, c, o], i) => <Feed key={i} b={{ ...MB, y: 260 }} start={s + i * 22} dur={28} inTex={t} color={c} outTex={o} outAt={[445 + i * 220, 600]} />)}
      {[0, 1, 2, 3].map((i) => <Label key={i} x={445 + i * 220 + 185} y={625} size={64} color={C.muted} start={s + (i + 1) * 22 + 56}>+</Label>)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.15, 0.55, 0.85].map((t) => L(5, t)).concat([0.2, 0.6].map((t) => L(6, t)));
  return (
    <>
      <Machine b={MS} label={FL} start={0} glowAt={L(2, 0.1)} size={52} />
      <Label x={700} y={205} center={false} size={48} color={C.muted} start={L(2, 0.5)}>x in, a fraction out</Label>
      <Eq x={960} y={345} center start={10} tex={SUMTEX_Q} size={48} />
      <SlotRow slots={IN_ROW} y={520} start={L(3, 0.1)} step={14} w={150} gap={24} />
      <ChoiceRow x={90} y={720} start={L(5)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const b = { ...MB, x: 560, y: 190 };
  return (
    <>
      <Machine b={b} label={FL} size={60} />
      <Feed b={b} start={L(0, 0.55)} inTex="2" color={VIO} outTex={fr(2, 3)} end={L(1, 0.05)} />
      <Eq x={960} y={470} center start={L(0, 0.85)} end={L(1, 0.05)} tex={T`f(2) = ${fr('2', '2+1')} = ${fr(2, 3)}`} size={72} />
      <Feed b={b} start={L(1, 0.3)} inTex={fr(1, 2)} color={GRN} outTex="?" />
      <Eq x={960} y={500} center start={L(1, 0.5)} tex={T`f\!\left(${fr(1, 2)}\right) = \;?`} size={72} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <ECard x={60} y={150} w={1740} start={0}><Tex tex={SUMTEX} size={48} /></ECard>
    <Label x={60} y={345} center={false} size={48} color={C.muted} start={4}>where <Tex tex={FL} size={48} /></Label>
    <ChoiceRow x={60} y={520} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: flip ----------
const Flip: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const halfF = fr(fr(1, 2), T`${fr(1, 2)}+1`);
  return (
    <>
      <Eq x={90} y={170} start={L(0, 0.45)} tex={halfF} size={76} />
      <Chip x={500} y={165} start={L(1, 0.45)} color={ORG} soft size={52}>× 2 top</Chip>
      <Chip x={500} y={255} start={L(1, 0.7)} color={ORG} soft size={52}>× 2 bottom</Chip>
      <Eq x={900} y={190} start={L(2, 0.35)} tex={T`= ${fr(1, '1+2')} = ${fr(1, 3)}`} size={76} />
      <Strip x={380} y={560} w={1080} h={165} cells={[
        { tex: fr(1, 3), color: VIO, start: L(3, 0.2) }, { tex: fr(1, 3), color: VIO, start: L(3, 0.28) }, { tex: fr(1, 3), color: GRN, start: L(3, 0.55) },
      ]} />
      <Eq x={740} y={395} center start={L(3, 0.2)} tex={T`f(2) = ${fr(2, 3)}`} size={54} color={VIO} />
      <Eq x={1280} y={395} center start={L(3, 0.55)} tex={T`f\!\left(${fr(1, 2)}\right) = ${fr(1, 3)}`} size={54} color={GRN} />
      <Chip x={920} y={770} center start={L(3, 0.85)} color={OK} size={56}>together = 1 whole</Chip>
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={90} y={150} start={L(0, 0.5)} tex={T`f(3) = ${fr(3, 4)}`} size={72} />
      <Eq x={90} y={355} start={L(1, 0.25)} tex={fr(fr(1, 3), T`${fr(1, 3)}+1`)} size={72} />
      <Chip x={500} y={355} start={L(1, 0.5)} color={ORG} soft size={52}>× 3 top</Chip>
      <Chip x={500} y={445} start={L(1, 0.55)} color={ORG} soft size={52}>× 3 bottom</Chip>
      <Eq x={900} y={345} start={L(1, 0.8)} tex={T`= ${fr(1, '1+3')} = ${fr(1, 4)}`} size={72} />
      <Strip x={380} y={575} w={900} h={165} cells={[
        { tex: fr(1, 4), color: VIO, start: L(2, 0.15) }, { tex: fr(1, 4), color: VIO, start: L(2, 0.22) }, { tex: fr(1, 4), color: VIO, start: L(2, 0.3) }, { tex: fr(1, 4), color: GRN, start: L(2, 0.6) },
      ]} />
      <Eq x={900} y={150} start={L(2, 0.75)} end={L(3)} tex={T`${fr(3, 4)} + ${fr(1, 4)} = 1`} size={64} color={GRN} />
      <Eq x={900} y={140} start={L(3, 0.4)} tex={T`${fr('n', 'n+1')} + ${fr(1, 'n+1')} = 1`} size={60} color={GRN} />
    </>
  );
};

// ---------- solution 1: count ----------
const ALL: [string, string][] = [
  ...[10, 9, 8, 7, 6, 5, 4, 3, 2].map((n) => [fr(1, n), 'f'] as [string, string]), ['1', 'o'],
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [String(n), 'w'] as [string, string]),
];
const CW = 86, CG = 8, CX0 = (1920 - (19 * CW + 18 * CG)) / 2;
const cx = (i: number) => CX0 + i * (CW + CG) + CW / 2;
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const Y = 270;
  return (
    <>
      {ALL.map(([t, k], i) => (
        <NC key={i} x={CX0 + i * (CW + CG)} y={Y} w={CW} h={145} size={48} tex={t} color={kindColor(k)} start={L(0, 0.02) + i * 2} pulse={i === 9 ? L(2, 0.1) : INF} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <Arc key={i} a={cx(i)} b={cx(18 - i)} y={Y - 6} h={50 + (18 - 2 * i) * 6} start={L(0, 0.3 + i * 0.07)} color={i % 2 ? GRN : VIO} />
      ))}
      <Eq x={60} y={435} start={L(1, 0.4)} end={L(3)} tex={T`9 \text{ pairs}`} size={64} color={C.muted} />
      <Eq x={330} y={435} start={L(1, 0.75)} end={L(3)} tex={T`9 \times 1 = 9`} size={68} />
      {f >= L(2, 0.1) && f < L(3) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <ellipse cx={cx(9)} cy={Y + 145} rx={36} ry={20} fill="none" stroke={ORG} strokeWidth={7} strokeDasharray={1} pathLength={1} strokeDashoffset={1 - ease(f, L(2, 0.25), 18)} />
        </svg>
      )}
      <Chip x={cx(9)} y={435} center start={L(2, 0.3)} end={L(3)} color={ORG} soft size={44}>no partner</Chip>
      <Eq x={1250} y={435} start={L(2, 0.65)} end={L(3)} tex={T`f(1) = ${fr(1, 2)}`} size={68} />
      <Eq x={960} y={455} center start={L(3, 0.1)} end={L(4, 0.3)} tex={T`${fr(18, 2)} + ${fr(1, 2)} = \;?`} size={72} />
      <Eq x={960} y={455} center start={L(4, 0.3)} tex={T`${fr(18, 2)} + ${fr(1, 2)} = ${fr(19, 2)}`} size={72} />
      <ChoiceRow x={90} y={715} start={L(3)} greenAt={end} />
      {f >= L(4) && <Confetti x={1500} y={700} start={end} seed={4} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const OUT: [string, string][] = [[fr(1, 11), 'f'], [fr(1, 10), 'f'], ['…', 'x'], [fr(1, 3), 'f'], [fr(1, 2), 'o'], [fr(2, 3), 'w'], ['…', 'x'], [fr(9, 10), 'w'], [fr(10, 11), 'w']];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const W2 = 176, G2 = 22, X0 = (1920 - (9 * W2 + 8 * G2)) / 2;
  const sx = (j: number) => X0 + j * (W2 + G2);
  return (
    <>
      {OUT.map(([t, k], j) => t === '…'
        ? <Label key={j} x={sx(j) + W2 / 2} y={190} size={64} color={C.muted} start={L(0, 0.15 + j * 0.03)}>…</Label>
        : <NC key={j} x={sx(j)} y={150} w={W2} h={160} tex={t} color={kindColor(k)} start={L(0, 0.15 + j * 0.03)} />)}
      {OUT.map(([, ], j) => {
        const [t, k] = OUT[8 - j];
        const tt = t === '…' ? t : t;
        return tt === '…'
          ? <Label key={'b' + j} x={sx(j) + W2 / 2} y={375} size={64} color={C.muted} start={L(0, 0.6 + j * 0.03)}>…</Label>
          : <NC key={'b' + j} x={sx(j)} y={330} w={W2} h={160} tex={t} color={kindColor(k)} start={L(0, 0.6 + j * 0.03)} />;
      })}
      {Array.from({ length: 9 }, (_, j) => (
        <Chip key={j} x={sx(j) + W2 / 2} y={510} center start={L(1, 0.4 + j * 0.05)} color={OK} soft size={46}>= 1</Chip>
      ))}
      <Win from={L(2)} to={L(3)}>
        <Eq x={960} y={640} center start={L(2, 0.4)} tex={T`${fr(1, 2)} + ${fr(1, 2)} = 1`} size={72} color={ORG} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={960} y={650} center start={L(3, 0.3)} tex={T`9 + 10 = 19 \text{ columns}`} size={72} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Eq x={560} y={640} center start={L(4, 0.15)} tex={T`2 \times \text{total} = 19`} size={72} />
        <Eq x={1330} y={625} center start={L(4, 0.6)} tex={T`\text{total} = ${fr(19, 2)}`} size={80} color={GRN} />
      </Win>
      <Win from={L(5)} to={INF}>
        <Label x={960} y={640} size={60} weight={900} start={L(5, 0.15)}>Pick this one when</Label>
        <Chip x={960} y={750} center start={L(5, 0.6)} color={VIO} size={56}>you don't want to track who's left</Chip>
      </Win>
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
      {hdr('B', L(0, 0.1), L(1))}
      {hdr('D', L(1, 0.05), L(2))}
      {hdr('E', L(2, 0.05), L(3))}
      {hdr('A', L(3, 0.05), INF)}
      {/* B */}
      <Eq x={300} y={185} start={L(0, 0.1)} end={L(1)} tex={T`8 + ${fr(1, 2)} = ${fr(17, 2)}`} size={72} color={RED} />
      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n, i) => (
        <NC key={n} x={190 + i * 170} y={470} w={140} h={100} tex={String(n)} color={n === 10 ? RED : VIO} start={L(0, 0.45 + i * 0.04)} end={L(1)} soft={n === 10} />
      ))}
      <Label x={190} y={380} center={false} size={50} color={VIO} start={L(0, 0.65)} end={L(1)}>8 pairs counted</Label>
      <Label x={190 + 8 * 170 + 70} y={600} size={46} color={RED} start={L(0, 0.9)} end={L(1)}>missed</Label>
      {/* D */}
      <Eq x={300} y={185} start={L(1, 0.1)} end={L(2)} tex={T`10 + ${fr(1, 2)} = ${fr(21, 2)}`} size={72} color={RED} />
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n, i) => (
        <NC key={n} x={190 + i * 150} y={470} w={125} h={100} tex={String(n)} color={n === 1 ? ORG : VIO} start={L(1, 0.35 + i * 0.03)} end={L(2)} />
      ))}
      <Label x={190} y={380} center={false} size={50} color={C.muted} start={L(1, 0.5)} end={L(2)}>10 pairs?</Label>
      <Chip x={330} y={620} center start={L(1, 0.7)} end={L(2)} color={RED} soft size={46}>no partner</Chip>
      {/* E */}
      <Eq x={300} y={185} start={L(2, 0.1)} end={L(3)} tex={T`11 + ${fr(1, 2)} = ${fr(23, 2)}`} size={72} color={RED} />
      {Array.from({ length: 11 }, (_, i) => (
        <NC key={i} x={190 + i * 140} y={470} w={120} h={100} tex={i < 9 ? '1' : '✗'} color={i < 9 ? OK : RED} start={L(2, 0.4 + i * 0.03)} end={L(3)} soft={i >= 9} size={48} />
      ))}
      <Label x={190} y={380} center={false} size={50} color={OK} start={L(2, 0.5)} end={L(3)}>only 9 pairs</Label>
      <Label x={190 + 9 * 140 + 130} y={600} size={46} color={RED} start={L(2, 0.8)} end={L(3)}>not there</Label>
      {/* A */}
      <Eq x={190} y={380} start={L(3, 0.3)} tex={T`19 \xrightarrow{\;\div 2\;} ${fr(19, 2)} \xrightarrow{\;\div 2\;} ${fr(19, 4)}`} size={76} />
      <Label x={190} y={620} center={false} size={50} color={RED} start={L(3, 0.7)}>cut 19 in half twice</Label>
    </>
  );
};

// ---------- variant ----------
const VIN: Slot[] = [[fr(1, 7), 'f'], [fr(1, 6), 'f'], '…', [fr(1, 2), 'f'], ['1', 'o'], ['2', 'w'], '…', ['7', 'w']];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Machine b={{ x: 700, y: 170, w: 520, h: 200 }} label={GL} size={60} start={at(scene, 0, 0.2)} />
    <Eq x={960} y={400} center start={at(scene, 1, 0.05)} tex={GSUM} size={48} />
    <SlotRow slots={VIN} y={570} start={at(scene, 1, 0.15)} step={14} w={150} gap={34} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Eq x={60} y={235} start={0} tex={GSUM} size={48} />
    <Machine b={{ x: 60, y: 385, w: 520, h: 170 }} label={GL} size={52} />
    <SlotRow slots={VIN} y={600} start={0} step={0} w={130} gap={20} mid={650} />
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const VALL: [string, string][] = [
    ...[7, 6, 5, 4, 3, 2].map((n) => [fr(1, n), 'f'] as [string, string]), ['1', 'o'], ...[2, 3, 4, 5, 6, 7].map((n) => [String(n), 'w'] as [string, string]),
  ];
  const w = 100, g = 14, x0 = (1920 - (13 * w + 12 * g)) / 2;
  const px = (i: number) => x0 + i * (w + g) + w / 2;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={200} y={190} start={L(0, 0.1)} tex={T`g(2) = ${fr(1, '2+1')} = ${fr(1, 3)}`} size={72} />
        <EqSplit x={100} y={380} size={64} parts={[[T`g\!\left(${fr(1, 2)}\right) = ${fr(1, T`1\tfrac12`)}`, L(0, 0.45)], [T`= ${fr(T`1 \times 2`, T`1\tfrac12 \times 2`)}`, L(0, 0.75)], [T`= ${fr(2, 3)}`, L(0, 0.88)]]} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={300} y={150} size={52} weight={900} color={C.muted} start={L(1, 0.05)}>machine f</Label>
        <Label x={1500} y={150} size={52} weight={900} color={C.muted} start={L(1, 0.05)}>machine g</Label>
        <Eq x={140} y={220} start={L(1, 0.15)} tex={T`f(2) = ${fr(2, 3)}`} size={64} color={VIO} />
        <Eq x={140} y={380} start={L(1, 0.25)} tex={T`f\!\left(${fr(1, 2)}\right) = ${fr(1, 3)}`} size={64} color={GRN} />
        <Eq x={1200} y={220} start={L(1, 0.35)} tex={T`g(2) = ${fr(1, 3)}`} size={64} color={VIO} />
        <Eq x={1200} y={380} start={L(1, 0.45)} tex={T`g\!\left(${fr(1, 2)}\right) = ${fr(2, 3)}`} size={64} color={GRN} />
        {f >= L(1, 0.5) && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d="M 620 255 L 1170 405" stroke={AMB} strokeWidth={7} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, L(1, 0.5), 18)} />
            <path d="M 620 410 L 1170 255" stroke={AMB} strokeWidth={7} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, L(1, 0.55), 18)} />
          </svg>
        )}
        <Eq x={960} y={560} center start={L(1, 0.7)} tex={T`${fr(1, 'n+1')} + ${fr('n', 'n+1')} = 1`} size={72} />
      </Win>
      <Win from={L(2)} to={INF}>
        {VALL.map(([t, k], i) => <NC key={i} x={x0 + i * (w + g)} y={280} w={w} h={145} size={48} tex={t} color={kindColor(k)} start={L(2, 0.0) + i} />)}
        {Array.from({ length: 6 }, (_, i) => <Arc key={i} a={px(i)} b={px(12 - i)} y={274} h={50 + (12 - 2 * i) * 8} start={L(2, 0.15 + i * 0.08)} color={i % 2 ? GRN : VIO} />)}
        <Eq x={260} y={470} start={L(2, 0.45)} tex={T`6 \times 1 = 6`} size={68} />
        <Eq x={900} y={470} start={L(2, 0.7)} tex={T`g(1) = ${fr(1, 2)}`} size={60} />
        <Eq x={800} y={660} center start={L(3, 0.2)} end={L(4, 0.3)} tex={T`6 + ${fr(1, 2)} = \;?`} size={72} />
        <EqSplit x={800} y={660} center size={72} parts={[[T`6 + ${fr(1, 2)} = ${fr(13, 2)}`, L(4, 0.3)], [T`= 6\tfrac12`, L(4, 0.45)]]} />
      </Win>
      {f >= end && <Confetti x={1560} y={680} start={end} seed={7} />}
      <Badge x={1560} y={680} value="13/2" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <NC x={560} y={330} tex="2" color={VIO} start={L(0, 0.35)} />
        <NC x={1210} y={330} tex={fr(1, 2)} color={GRN} start={L(0, 0.45)} />
        <Arc a={635} b={1285} y={324} h={150} start={L(0, 0.55)} color={AMB} />
        <Chip x={960} y={520} center start={L(0, 0.75)} color={OK} size={56}>outputs add to 1</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <NC x={885} y={330} tex="1" color={ORG} start={L(1)} pulse={L(1, 0.3)} />
        <Chip x={960} y={520} center start={L(1, 0.4)} color={ORG} soft size={56}>an input left alone</Chip>
      </Win>
      <SignOff start={L(2, 0.6)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-why': Why,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the machine with two inputs going in and "?" coming out. No pair sum, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Comes', <span key="u" style={{ color: RED }}>Out?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {[[fr(1, 10), GRN, 40], ['10', VIO, 340]].map(([t, c, y], i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: (y as number) - 20, width: 150, height: 190, boxSizing: 'border-box', borderRadius: 22, background: c as string, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>
          <Tex tex={t as string} size={64} color="#fff" />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 150, top: 160, width: 340, height: 240, boxSizing: 'border-box', borderRadius: 36, background: '#f1eeff', border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={fr('x', 'x+1')} size={72} />
      </div>
      {[40, 340].map((y, i) => (
        <div key={i} style={{ position: 'absolute', left: 490, top: y - 20, width: 150, height: 190, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `6px solid ${i ? VIO : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: i ? VIO : GRN }}>?</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
