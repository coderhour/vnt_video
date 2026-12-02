import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-up-down-one-dollar';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- shared pieces ----------
const p_ = vc('p');
const S_ = vc('S');
const G = C.muted;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const CH = ['3', '4', '5', '8', '9'];

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m2b?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m2b = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      An item costs {mk(m1, <>a whole number of dollars, at most $100</>)}. A store {mk(m2, <>raises its price by <V>p</V>%</>)}, and later {mk(m2b, <>lowers the new price by <V>p</V>%</>)}, where <V>p</V> is {mk(m3, <>a whole number from 1 to 99</>)}. Now the item costs {mk(m4, <>exactly $1 less</>)} than at first. How many values of <V>p</V> are possible?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Header pill kept at the top of the first solution: what the shop does. */
const Header: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: 112, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, border: `4px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 50, fontWeight: 800, opacity: ease(f, start, 10) }}>
      up <V>p</V>%, then down <V>p</V>% <span style={{ color: RED }}>→ loses $1</span>
    </div>
  );
};

/** A price receipt for Elif's shop (rows fade in as spoken). */
const Receipt: React.FC<{ x: number; y: number; w: number; rows: { label: React.ReactNode; value: React.ReactNode; at: number; color?: string }[]; title?: React.ReactNode; titleAt?: number }> = ({ x, y, w, rows, title, titleAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `5px dashed ${C.line}`, borderRadius: 24, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, titleAt, 8) }}>
      {title && <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', borderBottom: `4px solid ${C.line}`, paddingBottom: 8, marginBottom: 12 }}>{title}</div>}
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, height: 76, fontSize: 52, fontWeight: 800, color: r.color ?? C.ink, opacity: ease(f, r.at, 8), transform: `translateY(${(1 - ease(f, r.at, 10)) * 12}px)` }}>
          <span>{r.label}</span>
          <span>{r.value}</span>
        </div>
      ))}
    </div>
  );
};

const DivChip: React.FC<{ x: number; y: number; v: number; start: number; color?: string; dim?: number; w?: number; end?: number }> = ({ x, y, v, start, color = '#cfd4e2', dim = 1, w, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ww = w ?? 28 * String(v).length + 30;
  const filled = color !== '#cfd4e2';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, height: 80, boxSizing: 'border-box', borderRadius: 20, background: filled ? color : NEU, border: `5px solid ${filled ? color : '#cfd4e2'}`, color: filled ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)) }}>{v}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAt = [wf(scene, 0, 'raises'), wf(scene, 0, 'cuts'), wf(scene, 0, 'losing')];
  const badge = wf(scene, 0, 'dollar');
  return (
    <>
      <Receipt x={560} y={190} w={800} title="Elif's shop" titleAt={0} rows={[
        { label: 'raise by ?%', value: <span style={{ color: OK }}>↑</span>, at: rowAt[0] },
        { label: 'cut by the same ?%', value: <span style={{ color: RED }}>↓</span>, at: rowAt[1] },
        { label: 'the item ends', value: <span style={{ color: RED }}>$1 lower</span>, at: rowAt[2] },
      ]} />
      <div style={{ position: 'absolute', left: 1460, top: 330, transform: `scale(${pop(f, badge)}) rotate(-6deg)`, opacity: ease(f, badge, 6), background: RED, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 92, fontWeight: 900, boxShadow: '0 8px 20px rgba(239,67,67,0.35)' }}>−$1</div>
      <Chip x={960} y={600} center start={wf(scene, 0, 'which percents')} color={VIO} size={64}>Which percents?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'five'), wf(scene, 4, 'eight'), wf(scene, 4, 'nine')];
  return (
    <>
      <QCard y={170} w={1800} sz={52} m1={wf(scene, 1, 'whole number of dollars')} m2={wf(scene, 2, 'raises')} m2b={wf(scene, 2, 'lowers')} m3={wf(scene, 3, 'whole number from')} m4={wf(scene, 3, 'exactly one dollar')} />
      <ChoiceRow x={120} y={580} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} />
    <ChoiceRow x={60} y={455} size={48} />
    <Chip x={100} y={550} start={wf(scene, 0, 'the starting price')} color={GRN} soft size={52}>start price: whole, at most $100</Chip>
    <Chip x={100} y={640} start={wf(scene, 0, 'and p')} color={VIO} soft size={52}>p: whole, from 1 to 99</Chip>
    <Chip x={100} y={730} start={wf(scene, 1, 'the trip')} color={RED} soft size={52}>up p%, then down p% → exactly $1 less</Chip>
  </>
);

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={650} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the round-trip loss ----------
const Trip: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Header />
      <Eq x={100} y={230} start={w(0, 'starting price')} tex={T`\text{start price}=${S_}\ \text{dollars}`} size={56} />
      <Eq x={100} y={350} start={w(1, 'up p percent')} tex={gc(T`\text{up }${p_}\%:\ \times\left(1+\dfrac{${p_}}{100}\right)`)} size={56} />
      <Eq x={100} y={510} start={w(1, 'down p percent')} tex={rc(T`\text{down }${p_}\%:\ \times\left(1-\dfrac{${p_}}{100}\right)`)} size={56} />
      <EqSplit x={1000} y={230} parts={[[T`(1+x)(1-x)=`, w(2, 'one plus a number')], [T`1-x^2`, w(2, 'one minus the number')]]} size={58} />
      <Eq x={1000} y={310} start={w(2, 'one minus the number')} tex={T`=1-x+x-x^2`} size={52} />
      <Label x={1000} y={385} center={false} size={48} color={G} start={w(2, 'a number')}>x is any number</Label>
      <EqSplit x={1000} y={440} parts={[[T`\left(\dfrac{${p_}}{100}\right)^2=`, w(3, 'p over one hundred')], [T`\dfrac{${p_}^2}{10000}`, w(3, 'p squared over')]]} size={58} />
      <Card x={980} y={630} w={880} h={195} start={w(4, 'takes away')} color={GRN} />
      <Eq x={1010} y={655} start={w(4, 'takes away')} tex={T`\text{loss}=${S_}\times\dfrac{${p_}^2}{10000}`} size={60} />
    </>
  );
};

// ---------- solution 1: solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const Lend = lineEnd(scene, 8);
  const dv = sq(scene, 4, 'one two four five ten twenty twenty-five fifty hundred', 'divisors of one hundred');
  const keep = sq(scene, 5, 'ten ten twenty twenty-five fifty');
  const DIV = [1, 2, 4, 5, 10, 20, 25, 50, 100];
  const wid = DIV.map((v) => 28 * String(v).length + 30);
  const GAPX = 22;
  const total = wid.reduce((a, b) => a + b, 0) + GAPX * 8;
  const x0 = 960 - total / 2;
  const xs = DIV.map((_, i) => x0 + wid.slice(0, i).reduce((a, b) => a + b, 0) + GAPX * i);
  const CY = 345;
  const kept = [4, 5, 6, 7];
  const greenAt = (i: number) => (kept.includes(i) ? keep[kept.indexOf(i) + 1] : INF);
  const dimAt = keep[0];
  const bl = xs[4], br = xs[7] + wid[7];
  const kcx = (bl + br) / 2;
  return (
    <>
      <Header />
      {/* L1-L4 algebra, gone when the divisors start */}
      <Win from={0} to={L(4)}>
        <EqSplit x={100} y={210} parts={[[T`${S_}\times\dfrac{${p_}^2}{10000}=`, w(0, 'that loss')], [T`1`, w(0, 'exactly one dollar')]]} size={58} />
        <EqSplit x={100} y={390} parts={[[T`${S_}\times ${p_}^2=`, w(0, 's times p squared')], [T`10000`, w(0, 'equals ten thousand')]]} size={58} />
        <EqSplit x={100} y={510} parts={[[T`${S_}\le100\Rightarrow ${p_}^2\ge`, w(1, 'at most one hundred')], [T`100`, w(1, 'at least one hundred')]]} size={58} />
        <EqSplit x={100} y={610} parts={[[T`${p_}\ge`, w(1, 'at least ten')], [T`10`, w(1, 'at least ten', 2)]]} size={58} />
        <Eq x={100} y={715} start={w(2, 'whole number')} tex={T`${S_}\ \text{whole}\Rightarrow ${p_}^2\mid10000`} size={58} />
        <EqSplit x={1000} y={210} parts={[[T`10000=`, w(3, 'ten thousand')], [T`100\times100`, w(3, 'one hundred times')]]} size={58} />
        <Eq x={1000} y={340} start={w(3, 'p squared divides')} tex={T`${p_}^2\mid100\times100`} size={58} />
        <Eq x={1000} y={450} start={w(3, 'when p divides')} tex={T`\iff ${p_}\mid100`} size={58} />
        <Label x={1000} y={540} center={false} size={48} color={G} start={w(3, 'when p divides')}>why? see Solution 2</Label>
      </Win>
      {/* L5-L9 divisor chips */}
      <Label x={960} y={205} start={w(4, 'divisors of')} end={L(5)} size={56}>divisors of 100</Label>
      {DIV.map((v, i) => (
        <DivChip key={v} x={xs[i]} y={CY} v={v} start={dv[i]} />
      ))}
      <Win from={L(5)} to={INF}>
        {DIV.map((v, i) => {
          const isKept = kept.includes(i);
          return (
            <div key={v}>
              {isKept && f >= greenAt(i) && <DivChip x={xs[i]} y={CY} v={v} start={greenAt(i)} color={OK} />}
              {!isKept && f >= dimAt && <div style={{ position: 'absolute', left: xs[i] - 4, top: CY - 4, width: wid[i] + 8, height: 88, borderRadius: 22, background: C.bg, opacity: 0.7 * ease(f, dimAt, 10) }} />}
            </div>
          );
        })}
        <Label x={kcx} y={235} end={L(7)} start={w(5, 'keep the ones')} size={56} color={GRN}>p from 10 to 99</Label>
        <div style={{ position: 'absolute', left: bl, top: 322, width: (br - bl) * ease(f, dimAt, 14), height: 10, borderRadius: 5, background: GRN }} />
        <Label x={xs[0] + (xs[3] + wid[3] - xs[0]) / 2} y={440} start={dimAt + 6} size={50} color={RED}>p &lt; 10</Label>
        <Label x={xs[8] + wid[8] / 2} y={440} start={dimAt + 10} size={50} color={RED}>p ≤ 99</Label>
      </Win>
      <Chip x={kcx} y={235} center start={L(7)} end={L(8)} color={VIO} size={60}>How many?</Chip>
      {/* L7 receipt check */}
      <Chip x={100} y={640} start={w(6, 'check p')} end={L(8)} color={VIO} soft size={56}>p = 10</Chip>
      <Win from={w(6, 'check p')} to={L(8)}>
        <Receipt x={560} y={540} w={1000} rows={[
          { label: 'a $100 item', value: '', at: w(6, 'one hundred dollar') },
          { label: 'goes up to', value: '$110', at: w(6, 'one hundred ten') },
          { label: 'then down $11, to', value: <span style={{ color: OK }}>$99</span>, at: w(6, 'eleven') },
        ]} />
      </Win>
      <Win from={L(8)} to={INF}>
        <ChoiceRow x={300} y={620} size={64} greenAt={w(8, 'choice b')} />
        <Confetti x={1620} y={700} start={w(8, 'choice b')} seed={5} />
        <Badge x={1620} y={700} value="4" start={w(8, 'four')} />
      </Win>
      <Chime start={Lend} />
    </>
  );
};

// ---------- solution 2: square prices ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const roots = sq(scene, 3, 'one two four five ten', "that's");
  const RT = [1, 2, 4, 5, 10];
  const rw = RT.map((v) => 28 * String(v).length + 30);
  const rx = RT.map((_, i) => 100 + rw.slice(0, i).reduce((a, b) => a + b, 0) + 20 * i);
  const price = sq(scene, 5, 'four sixteen twenty-five hundred', 'prices of');
  const pw = sq(scene, 5, 'fifty twenty-five twenty ten', 'p equals');
  const rows: [number, string, number][] = [[2, '4', 50], [4, '16', 25], [5, '25', 20], [10, '100', 10]];
  const ninety = sq(scene, 4, 'ninety-nine')[0];
  return (
    <>
      <Win from={0} to={L(5)}>
        <EqSplit x={100} y={200} parts={[[T`${S_}\times ${p_}\times ${p_}=`, w(0, 's times p')], [T`10000`, w(0, 'ten thousand')]]} size={58} />
        <EqSplit x={1000} y={200} parts={[[T`100\times100=`, w(0, 'one hundred times one hundred')], [T`10000`, w(0, 'one hundred times one hundred', 4)]]} size={58} />
        <Eq x={100} y={320} start={w(1, 'one hundred over')} tex={T`${S_}=\dfrac{100}{${p_}}\times\dfrac{100}{${p_}}`} size={58} />
        <Chip x={900} y={350} start={w(1, 'perfect square')} color={VIO} size={52}>perfect square!</Chip>
      </Win>
      <Win from={0} to={L(3)}>
        <Eq x={100} y={480} start={w(2, 'one hundred over')} tex={T`\dfrac{100}{${p_}}\ \text{must be whole}`} size={58} />
        <Label x={100} y={670} center={false} size={50} color={VIO} start={w(2, 'a fraction')}>a non-whole fraction, squared, is never whole</Label>
      </Win>
      <Win from={L(3)} to={L(5)}>
        {RT.map((v, i) => <DivChip key={v} x={rx[i]} y={510} v={v} start={roots[i]} color={i === 0 ? undefined : GRN} />)}
        <Label x={100} y={620} center={false} size={50} color={VIO} start={w(3, 'divides one hundred')}>√S divides 100</Label>
        <Label x={720} y={620} center={false} size={50} color={VIO} start={w(3, 'at most ten')}>√S ≤ 10</Label>
        <Strike x={rx[0] - 6} y={546} w={rw[0] + 12} start={ninety} />
        <EqSplit x={100} y={720} parts={[[T`${S_}=1\quad ${p_}=`, w(4, 'one dollar')], [T`100`, w(4, 'p equals one hundred', 2)]]} size={58} />
        <Chip x={700} y={725} start={ninety} color={RED} soft size={52}>p ≤ 99</Chip>
      </Win>
      <Win from={L(5)} to={INF}>
        {rows.map(([r, pr, pp], k) => (
          <EqSplit key={k} x={200} y={210 + k * 100} size={62} parts={[
            [T`\text{root }${r}\to`, price[k]], [T`\$${pr}`, price[k]], [T`\to ${p_}=${pp}`, pw[k]],
          ]} />
        ))}
        <Chip x={1450} y={330} center start={w(6, 'four again')} color={OK} size={84}>4 again!</Chip>
        <div style={{ position: 'absolute', left: 150, top: 650, width: 1620, boxSizing: 'border-box', background: VT, border: `5px solid ${VIO}`, borderRadius: 28, padding: '12px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, w(6, 'pick this way'), 10) }}>
          <span style={{ color: VIO }}>When to use it:</span> the product must hit a perfect square, like 10,000
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; h?: number; start: number; act: [number, number]; head: React.ReactNode; children: React.ReactNode }> = ({ x, y, h = 300, start, act, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= act[0] && f < act[1];
  const dim = on ? 1 : 0.4;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})` }}>
      <div style={{ position: 'absolute', left: 30, top: 8, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const X1 = 70, X2 = 990, Y1 = 160, Y2 = 485;
  const cumx = (vs: number[], x0: number, gap: number) => vs.map((_, i) => x0 + vs.slice(0, i).reduce((a, v) => a + 28 * String(v).length + 30, 0) + gap * i);
  const dv8 = [1, 2, 4, 5, 10, 20, 25, 50];
  const dv9 = [...dv8, 100];
  const x8 = cumx(dv8, 24, 10), x9 = cumx(dv9, 24, 8);
  const slot = 24 + 86 + 20 + 86 + 20;
  const t25 = sq(scene, 0, 'twenty-five')[0];
  return (
    <>
      <TrapCard x={X1} y={Y1} start={L(0)} act={[L(0), L(1)]} head={<>Choice A: 3</>}>
        <DivChip x={24} y={90} v={10} start={L(0) + 6} />
        <DivChip x={24 + 106} y={90} v={20} start={L(0) + 9} />
        <DivChip x={slot + 106} y={90} v={50} start={L(0) + 12} />
        <div style={{ position: 'absolute', left: slot, top: 90, width: 86, height: 80, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${G}`, opacity: f < t25 ? 1 : 0 }} />
        <DivChip x={slot} y={90} v={25} start={t25} color={AMB} w={86} />
        <Chip x={24} y={195} start={w(0, 'a multiple of ten')} color={RED} soft size={50}>not a multiple of 10</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={L(1)} act={[L(1), L(3)]} head={<>Choice C: 5</>}>
        <Eq x={30} y={78} start={w(1, 'p equals one hundred')} tex={T`${p_}=100`} size={58} />
        <Strike x={20} y={128} w={230} start={w(2, 'p has to')} />
        <EqSplit x={30} y={148} size={54} parts={[[T`\$1`, w(1, 'a one dollar')], [T`\to\$2`, w(1, 'doubles to two', 2)], [T`\to\$0`, w(1, 'drops to zero', 2)]]} />
        <Label x={30} y={222} center={false} size={50} start={w(2, 'that is one')}><span style={{ color: OK }}>$1 less ✓</span> <span style={{ color: RED }}>but p ≤ 99</span></Label>
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={L(3)} act={[L(3), L(5)]} h={335} head={<>Choice D: 8</>}>
        {dv8.map((v, i) => <DivChip key={v} x={x8[i]} y={75} v={v} start={w(3, 'every divisor') + i * 3} />)}
        <DivChip x={x8[0]} y={75} v={1} start={w(4, 'p equals one')} color={AMB} />
        <EqSplit x={24} y={152} size={54} parts={[[T`${S_}=10000\div1=`, w(4, 'would make')], [T`10000`, w(4, 'ten thousand')]]} />
        <Chip x={24} y={226} start={w(4, 'far over')} color={RED} soft size={50}>&gt; $100</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={L(5)} act={[L(5), INF]} h={335} head={<>Choice E: 9</>}>
        {dv9.map((v, i) => <DivChip key={v} x={x9[i]} y={90} v={v} start={w(5, 'all nine') + i * 4} />)}
        <Chip x={24} y={195} start={w(5, 'no limits')} color={RED} soft size={52}>no limits</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarRows: React.FC<{ s: Scene | null; y?: number }> = ({ s, y = 280 }) => {
  const t = (i: number, p: string) => (s ? wf(s, i, p) : 0);
  return (
    <>
      <Label x={100} y={y} center={false} size={56} start={s ? t(0, 'shop again') : 0}>Elif's shop again: up <V>p</V>%, then down <V>p</V>%</Label>
      <Label x={100} y={y + 100} center={false} size={56} color={RED} start={s ? t(0, 'one dollar') : 0}>→ exactly $1 less</Label>
      <Label x={100} y={y + 200} center={false} size={56} start={s ? t(1, 'at most four') : 0}>price: a whole number, at most $400</Label>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarRows s={scene} />
    <Chip x={100} y={620} start={wf(scene, 1, 'how many')} color={GRN} soft size={64}>How many values of <V>p</V>?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarRows s={null} />
    <Chip x={100} y={620} start={0} color={GRN} soft size={64}>How many values of <V>p</V>?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 4);
  const roots = sq(scene, 2, 'two four five ten twenty', 'roots');
  const ps = sq(scene, 2, 'fifty twenty-five twenty ten five', 'p equals');
  const T5: [number, number][] = [[2, 50], [4, 25], [5, 20], [10, 10], [20, 5]];
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={100} y={200} start={w(0, 'perfect square')} tex={T`${S_}=\left(\dfrac{100}{${p_}}\right)^2`} size={60} />
      <Label x={100} y={420} center={false} size={50} color={VIO} start={w(0, 'divides one hundred')}>root divides 100</Label>
      <Label x={100} y={490} center={false} size={50} color={RED} start={w(0, 'root one')}>root 1 is out</Label>
      <EqSplit x={100} y={590} parts={[[T`${S_}\le400\Rightarrow`, w(1, 'four hundred')], [T`\sqrt{${S_}}\le20`, w(1, 'twenty')]]} size={58} />
      {T5.map(([r, pp], k) => {
        const isNew = r === 20;
        return (
          <div key={k}>
            {isNew && <div style={{ position: 'absolute', left: 1000, top: 200 + k * 90 - 8, width: 560, height: 86, borderRadius: 22, background: 'rgba(245,159,10,0.16)', border: `5px solid ${AMB}`, opacity: ease(f, roots[k], 8) }} />}
            <EqSplit x={1030} y={200 + k * 90} size={58} parts={[[T`\text{root }${r}\to`, roots[k]], [T`${p_}=${pp}`, ps[k]]]} />
          </div>
        );
      })}
      <Chip x={1280} y={700} center start={w(3, 'the count')} color={VIO} size={60}>How many?</Chip>
      <Confetti x={1760} y={430} start={end} seed={9} />
      <Badge x={1760} y={430} value="5" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={100} y={200} w={1720} h={360} start={wf(scene, 0, 'the big idea')} end={L2} color={GRN} />
      <EqSplit x={150} y={230} end={L2} size={58} parts={[[T`\text{up }${p_}\%,\ \text{then down }${p_}\%`, wf(scene, 0, 'up p percent')]]} />
      <EqSplit x={150} y={340} end={L2} size={62} parts={[[T`\to\ \text{loses}\ \dfrac{${p_}^2}{10000}\ \text{of the price}`, wf(scene, 0, 'always loses')]]} />
      <Chip x={150} y={300} start={wf(scene, 1, 'set that loss')} end={L3 + 400} color={GRN} soft size={60}>loss = dollars lost</Chip>
      <Chip x={150} y={450} start={wf(scene, 1, 'keep only')} end={L3 + 400} color={VIO} soft size={60}>keep whole numbers inside the limits</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the checkout!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-trip': Trip,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: a shop receipt with an up row, a down row and a red -$1. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Where'd", <span key="u" style={{ color: RED }}>It Go?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 560, boxSizing: 'border-box', background: '#fff', border: `6px dashed ${C.line}`, borderRadius: 28, padding: '14px 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)', fontSize: 72, fontWeight: 900 }}>
        <div style={{ textAlign: 'center', borderBottom: `4px solid ${C.line}`, paddingBottom: 6 }}>Price <span style={{ color: VIO, fontStyle: 'italic' }}>S</span></div>
        <div style={{ color: OK, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span>↑ <i style={{ color: VIO }}>p</i>%</span></div>
        <div style={{ color: RED, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span>↓ <i style={{ color: VIO }}>p</i>%</span></div>
      </div>
      <div style={{ position: 'absolute', right: -10, bottom: 0, transform: 'rotate(-8deg)', background: RED, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 120, fontWeight: 900, boxShadow: '0 8px 20px rgba(239,67,67,0.4)' }}>−$1</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void gc;
void rc;
void W;
void Chime;
