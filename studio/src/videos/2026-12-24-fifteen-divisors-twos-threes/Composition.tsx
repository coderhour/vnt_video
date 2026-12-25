import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fifteen-divisors-twos-threes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const RED = C.red;
const EDGE = '#cfd4e2';

/** Scene-relative frame a fraction `t` of the way through line i (no word alignment: the lines are short). */
const q = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame near the end of line i (answer chimes go here, after the number is said). */
const lineEnd = (s: Scene, i: number) => q(s, i, 0.92);

const bc = (s: string | number) => T`\textcolor{#3c83f6}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const OKT = <span style={{ color: OK, fontSize: 56, fontWeight: 900 }}>✓</span>;
const NOT = <span style={{ color: RED, fontSize: 56, fontWeight: 900 }}>✗</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; op?: number }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; op?: number; dimAt?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, op = 1, dimAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * op * (1 - 0.6 * ease(f, dimAt, 10)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TrapCard: React.FC<{ x: number; y: number; title: string; start: number; act: [number, number][]; strikeAt: number; h?: number; children: React.ReactNode }> = ({ x, y, title, start, act, strikeAt, h = 280, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const on = act.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.4) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900, textDecoration: f >= strikeAt ? 'line-through 6px #fff' : 'none' }}>{title}</div>
      {children}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const n = <Tex tex="N" size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A positive integer {n} has {mk(m1, 'exactly 15 positive divisors')}. {mk(m2, <>Its only prime factors are 2 and 3, and both divide {n}</>)}. {mk(m3, <>What is the smallest possible value of {n}?</>)}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A number has {mk(m1, 'exactly 10 positive divisors')}. {mk(m2, 'Its only prime factors are 2 and 7, and both divide it')}. What is the smallest it can be?
    </div>
  );
};

const CHOICES = ['72', '144', '324', '432', '648'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A prime tile: the number on a coloured square. */
const PTile: React.FC<{ x: number; y: number; p: number; start?: number; size?: number; label?: string }> = ({ x, y, p, start = 0, size = 120, label }) => {
  const f = useCurrentFrame();
  const col = p === 2 ? BLU : p === 3 ? AMB : VIO;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.22, background: col, color: '#fff', fontSize: size * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.15)', ...fadeUp(f, start, 10) }}>
      {p}
      {label ? <div style={{ position: 'absolute', top: size + 10, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.ink }}>{label}</div> : null}
    </div>
  );
};

// ---------- the hero picture: a closed box "N = ?", three 2s and three 3s, 15 empty divisor slots ----------
const Hero: React.FC<{ p: number; slotsP?: number }> = ({ p, slotsP = 1 }) => (
  <div style={{ position: 'relative', width: 640, height: 560 }}>
    {Array.from({ length: 15 }, (_, i) => {
      const a = (i / 15) * Math.PI * 2 - Math.PI / 2;
      const k = Math.min(1, Math.max(0, slotsP * 15 - i));
      return <div key={`s${i}`} style={{ position: 'absolute', left: 320 + 275 * Math.cos(a) - 28, top: 280 + 235 * Math.sin(a) - 28, width: 56, height: 56, borderRadius: '50%', border: `5px dashed ${EDGE}`, background: '#fff', boxSizing: 'border-box', opacity: k }} />;
    })}
    <div style={{ position: 'absolute', left: 190, top: 160, width: 260, height: 240, borderRadius: 28, background: '#fff', border: `6px solid ${C.ink}`, boxSizing: 'border-box', boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }}>
      <div style={{ textAlign: 'center', fontSize: 76, fontWeight: 900, marginTop: 14 }}>N = ?</div>
    </div>
    {Array.from({ length: 6 }, (_, i) => {
      const ex = 212 + (i % 3) * 78, ey = 268 + Math.floor(i / 3) * 61;
      const k = Math.min(1, Math.max(0, p * 1.6 - i * 0.11));
      const e = 1 - (1 - k) * (1 - k);
      const sx = ex + (i % 2 ? 1 : -1) * 420, sy = ey - 40 - (i % 3) * 60;
      const two = i % 2 === 0;
      return (
        <div key={`t${i}`} style={{ position: 'absolute', left: sx + (ex - sx) * e, top: sy + (ey - sy) * e, width: 58, height: 58, borderRadius: 12, background: two ? BLU : AMB, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, k * 3), boxShadow: '0 3px 8px rgba(30,40,80,0.2)', transform: `rotate(${((i * 37) % 11) - 5}deg)` }}>{two ? 2 : 3}</div>
      );
    })}
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 570, top: 110, transform: 'scale(1.3)', transformOrigin: '0 0' }}>
      <Hero p={ease(f, 6, q(scene, 0, 0.7))} slotsP={ease(f, q(scene, 0, 0.45), 40)} />
    </div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((i) => q(scene, 4, 0.12 + i * 0.17));
  return (
    <>
      <QCard y={110} w={1800} sz={52} m1={q(scene, 1, 0.35)} m2={q(scene, 2, 0.05)} m3={q(scene, 3, 0.05)} />
      <Chip x={100} y={450} start={q(scene, 1, 0.5)} color={OK} size={64}>15 divisors</Chip>
      <PTile x={640} y={430} p={2} start={q(scene, 2, 0.3)} size={100} />
      <PTile x={780} y={430} p={3} start={q(scene, 2, 0.45)} size={100} />
      <Chip x={930} y={450} start={q(scene, 2, 0.7)} color={C.muted} size={56} soft>both divide N</Chip>
      <Chip x={1400} y={450} start={q(scene, 3, 0.4)} color={VIO} size={64}>smallest N?</Chip>
      <ChoiceRow x={100} y={640} size={56} start={q(scene, 4, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const divs = [1, 2, 3, 4, 6, 12];
  const cnt = divs.filter((_, i) => f >= q(scene, 0, 0.51 + i * 0.086)).length;
  return (
    <>
      <Label x={100} y={130} center={false} start={q(scene, 0, 0.05)} color={C.muted}>The divisors of 12</Label>
      {divs.map((d, i) => (
        <Chip key={d} x={100 + i * 190} y={230} start={q(scene, 0, 0.51 + i * 0.086)} color={GRN} size={64}>{d}</Chip>
      ))}
      <Chip x={1300} y={400} start={q(scene, 0, 0.51)} color={OK} soft size={64}>{cnt} {cnt === 1 ? 'divisor' : 'divisors'}</Chip>
      <Eq x={100} y={470} start={q(scene, 1, 0.1)} tex={T`N = ${bc(2)} \times \dots \times ${ac(3)} \times \dots`} size={76} />
      <Label x={100} y={600} center={false} start={q(scene, 1, 0.35)} color={C.muted}>at least one 2 and one 3</Label>
      <Chip x={100} y={700} start={q(scene, 1, 0.7)} color={VIO} size={60}>goal: smallest</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the divisor rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GX = 520, GY = 420, CW = 250, RH = 96;
  const vals = [[1, 2, 4], [3, 6, 12]];
  const cols = ['no 2s', 'one 2', 'two 2s'];
  const rows = ['no 3s', 'one 3'];
  const ca = [0, 1, 2].map((c) => q(scene, 1, 0.38 + c * 0.2));
  const ra = [0, 1].map((r) => q(scene, 2, 0.15 + r * 0.4));
  const cellAt = (r: number, c: number) => q(scene, 3, 0.08 + (r * 3 + c) * 0.07);
  return (
    <>
      <EqSplit x={100} y={150} size={84} parts={[[T`12 =`, q(scene, 0, 0.3)], [T`${bc('2')}^{2}`, q(scene, 0, 0.5)], [T`\times`, q(scene, 0, 0.7)], [T`${ac('3')}`, q(scene, 0, 0.75)]]} />
      {cols.map((t, c) => (
        <div key={t} style={{ position: 'absolute', left: GX + c * (CW + 8), top: GY - 80, width: CW, textAlign: 'center', fontSize: 52, fontWeight: 800, color: BLU, opacity: ease(f, ca[c], 8) }}>{t}</div>
      ))}
      {rows.map((t, r) => (
        <div key={t} style={{ position: 'absolute', left: GX - 250, top: GY + r * (RH + 8) + 18, width: 230, textAlign: 'right', fontSize: 52, fontWeight: 800, color: AMB, opacity: ease(f, ra[r], 8) }}>{t}</div>
      ))}
      {rows.map((_, r) => cols.map((_, c) => {
        const s = Math.max(ca[c], ra[r]) + 2;
        if (f < s) return null;
        const at_ = cellAt(r, c);
        return (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: GX + c * (CW + 8), top: GY + r * (RH + 8), width: CW, height: RH, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `4px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, s, 8) }}>
            {f >= at_ ? <span style={{ opacity: ease(f, at_, 6) }}>{vals[r][c]}</span> : null}
          </div>
        );
      }))}
      <EqSplit x={GX} y={690} size={68} parts={[[T`(${bc(2)} +1)`, q(scene, 3, 0.62)], [T`\times`, q(scene, 3, 0.7)], [T`(${ac(1)} +1)`, q(scene, 3, 0.72)], [T`= 6`, q(scene, 3, 0.82)]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: split fifteen ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = q(scene, 2);
  return (
    <>
      <Eq x={100} y={150} start={q(scene, 0, 0.3)} tex={T`(\text{?}+1) \times (\text{?}+1) = 15`} size={80} />
      <div style={{ position: 'absolute', left: 100, top: 300, opacity: ease(f, q(scene, 1, 0.35), 8) }}><Tex tex={T`1 \times 15`} size={80} color={f >= L3 ? C.muted : C.ink} /></div>
      <Strike x={90} y={345} w={310} start={q(scene, 2, 0.5)} />
      <div style={{ position: 'absolute', left: 700, top: 300, opacity: ease(f, q(scene, 1, 0.7), 8) }}><Tex tex={T`3 \times 5`} size={80} color={f >= L3 ? OK : C.ink} /></div>
      <Label x={100} y={420} center={false} start={q(scene, 2, 0.45)} color={RED}>a prime is missing</Label>
      <EqSplit x={100} y={560} size={80} parts={[[T`3 \to`, q(scene, 3, 0.45)], [T`${vc(2)}`, q(scene, 3, 0.72)]]} />
      <EqSplit x={700} y={560} size={80} parts={[[T`5 \to`, q(scene, 3, 0.45)], [T`${vc(4)}`, q(scene, 3, 0.85)]]} />
      <Chip x={1180} y={575} start={q(scene, 3, 0.2)} color={GRN} soft>− 1 each</Chip>
    </>
  );
};

// ---------- solution 1: which prime gets the four ----------
const Compare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = q(scene, 2), L4 = q(scene, 3);
  return (
    <>
      <Eq x={100} y={150} start={q(scene, 0, 0.4)} tex={T`${bc('2')}^{2} \times ${ac('3')}^{4}`} size={84} op={f >= L3 ? 0.4 : 1} />
      <Eq x={1000} y={150} start={q(scene, 0, 0.75)} tex={T`${bc('2')}^{4} \times ${ac('3')}^{2}`} size={84} />
      <EqSplit x={100} y={290} size={64} dimAt={L3} parts={[[T`= 4 \times 81 =`, q(scene, 1, 0.55)], [T`324`, q(scene, 1, 0.78)]]} />
      <EqSplit x={1000} y={290} size={64} parts={[[T`= 16 \times 9 =`, q(scene, 2, 0.5)], [T`${vc('?')}`, q(scene, 2, 0.9)]]} />
      <Eq x={1000} y={450} start={L4} tex={T`144`} size={150} color={OK} />
      <Confetti x={1350} y={520} start={lineEnd(scene, 3)} seed={144} />
      <Chime start={lineEnd(scene, 3)} />
      <ChoiceRow x={100} y={680} size={56} greenAt={L4} start={L4} />
    </>
  );
};

// ---------- solution 2: pair up the divisors ----------
const Arc: React.FC<{ x1: number; x2: number; y: number; ry: number; start: number; color?: string }> = ({ x1, x2, y, ry, start, color = AMB }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, 20);
  if (k <= 0) return null;
  const rx = (x2 - x1) / 2;
  const len = Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.05;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <path d={`M ${x1} ${y} A ${rx} ${ry} 0 0 1 ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = q(scene, 1), L3 = q(scene, 2), L4 = q(scene, 3), L5 = q(scene, 4), L6 = q(scene, 5), L7 = q(scene, 6);
  const divs = [1, 2, 3, 4, 6, 12];
  const cx = (i: number) => 260 + i * 240;
  const dx = (i: number) => 130 + i * 118;
  return (
    <>
      {/* L1: divisors of 12, paired */}
      <Win from={0} to={L2}>
        <Label x={100} y={140} center={false} start={q(scene, 0, 0.1)} color={C.muted}>Divisors of 12</Label>
        {divs.map((d, i) => (
          <div key={d} style={{ position: 'absolute', left: cx(i) - 50, top: 480, width: 100, height: 100, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, q(scene, 0, 0.25 + i * 0.02), 8) }}>{d}</div>
        ))}
        <Arc x1={cx(0)} x2={cx(5)} y={470} ry={230} start={q(scene, 0, 0.5)} />
        <Arc x1={cx(1)} x2={cx(4)} y={470} ry={150} start={q(scene, 0, 0.65)} />
        <Arc x1={cx(2)} x2={cx(3)} y={470} ry={70} start={q(scene, 0, 0.8)} />
      </Win>
      {/* L2: fifteen dots, seven arcs, the middle one loops */}
      <Win from={L2} to={L3}>
        {Array.from({ length: 15 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: dx(i) - 30, top: 580, width: 60, height: 60, borderRadius: '50%', background: i === 7 ? VIO : GRN, opacity: ease(f, L2 + 6 + i * 2, 8), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i === 7 ? <Tex tex="d" size={48} color="#fff" /> : null}</div>
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <Arc key={i} x1={dx(i)} x2={dx(14 - i)} y={570} ry={(14 - 2 * i) * 17} start={q(scene, 1, 0.3) + i * 8} />
        ))}
        <div style={{ position: 'absolute', left: dx(7) - 40, top: 632, width: 80, height: 80, borderRadius: '50%', border: `8px solid ${VIO}`, boxSizing: 'border-box', opacity: ease(f, q(scene, 1, 0.65), 10) }} />
        <Label x={dx(7)} y={725} start={q(scene, 1, 0.65)} color={VIO}>pairs with itself</Label>
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Eq x={960} y={250} center start={L3 + 4} tex={T`N = d \times d`} size={120} />
        <Chip x={960} y={470} center start={q(scene, 2, 0.6)} color={VIO} size={72}>a perfect square</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <Chip x={100} y={190} start={q(scene, 3, 0.2)} color={BLU} size={56}>has a 2</Chip>
        <Chip x={460} y={190} start={q(scene, 3, 0.35)} color={AMB} size={56}>has a 3</Chip>
        <Chip x={820} y={190} start={q(scene, 3, 0.5)} color={RED} soft size={56}>no other primes</Chip>
        <Eq x={560} y={420} center start={q(scene, 3, 0.75)} tex={T`d = 6`} size={100} />
        <Eq x={1260} y={420} center start={q(scene, 3, 0.9)} tex={T`d = 12`} size={100} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={INF}>
        <EqSplit x={100} y={170} size={72} parts={[[T`6^2 =`, q(scene, 4, 0.1)], [T`${bc('2')}^{2} \times ${ac('3')}^{2}`, q(scene, 4, 0.25)]]} />
        <EqSplit x={100} y={280} size={72} parts={[[T`3 \times 3 =`, q(scene, 4, 0.55)], [T`9`, q(scene, 4, 0.75)], [NOT, q(scene, 4, 0.85)]]} lastColor={RED} />
      </Win>
      {/* L6 */}
      <Win from={L6} to={INF}>
        <EqSplit x={100} y={410} size={72} parts={[[T`12^2 =`, q(scene, 5, 0.05)], [T`(${bc('2')}^{2} \times ${ac('3')})^{2} =`, q(scene, 5, 0.15)], [T`${bc('2')}^{4} \times ${ac('3')}^{2}`, q(scene, 5, 0.25)]]} />
        <EqSplit x={100} y={520} size={72} parts={[[T`5 \times 3 =`, q(scene, 5, 0.5)], [T`15`, q(scene, 5, 0.6)], [OKT, q(scene, 5, 0.65)]]} lastColor={OK} />
        <Eq x={1100} y={520} start={q(scene, 5, 0.85)} tex={T`N = 144`} size={84} color={OK} />
      </Win>
      <Chip x={960} y={700} center start={L7 + 20} color={GRN} soft size={56}>Odd count? Perfect square.</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const A = [0, 1, 2, 3, 4, 5].map((i) => q(scene, i));
  return (
    <>
      <TrapCard h={320} x={60} y={130} title="C  324" start={A[0]} act={[[A[0], A[1]]]} strikeAt={q(scene, 0, 0.8)}>
        <EqSplit x={30} y={105} size={64} parts={[[T`${bc('2')}^{2} \times ${ac('3')}^{4}`, q(scene, 0, 0.2)]]} />
        <EqSplit x={30} y={205} size={52} parts={[[T`3 \times 5 = 15`, q(scene, 0, 0.5)], [OKT, q(scene, 0, 0.6)]]} />
        <Label x={460} y={210} center={false} start={q(scene, 0, 0.8)} color={RED} size={48}>not the smallest</Label>
      </TrapCard>
      <TrapCard h={320} x={980} y={130} title="D  432" start={A[1]} act={[[A[1], A[4]]]} strikeAt={q(scene, 3, 0.6)}>
        <EqSplit x={30} y={105} size={64} parts={[[T`${bc('2')}^{4} \times ${ac('3')}^{3}`, q(scene, 1, 0.2)]]} />
        <EqSplit x={30} y={205} size={52} parts={[[T`5 \to 4`, q(scene, 2, 0.3)], [OKT, q(scene, 2, 0.4)], [T`3 \to 3`, q(scene, 2, 0.6)]]} />
        <Label x={500} y={210} center={false} start={q(scene, 2, 0.75)} color={RED} size={48}>forgot − 1</Label>
        <EqSplit x={430} y={110} size={52} parts={[[T`5 \times 4 = 20`, q(scene, 3, 0.4)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard h={320} x={60} y={470} title="E  648" start={A[4]} act={[[A[4], A[5]]]} strikeAt={q(scene, 4, 0.85)}>
        <EqSplit x={30} y={105} size={64} parts={[[T`${bc('2')}^{3} \times ${ac('3')}^{4}`, q(scene, 4, 0.35)]]} />
        <EqSplit x={30} y={205} size={52} parts={[[T`4 \times 5 = 20`, q(scene, 4, 0.8)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard h={320} x={980} y={470} title="A  72" start={A[5]} act={[[A[5], INF]]} strikeAt={q(scene, 5, 0.85)}>
        <EqSplit x={30} y={105} size={64} parts={[[T`${bc('2')}^{3} \times ${ac('3')}^{2}`, q(scene, 5, 0.35)]]} />
        <EqSplit x={30} y={205} size={52} parts={[[T`4 \times 3 = 12`, q(scene, 5, 0.75)]]} lastColor={RED} />
        <Label x={460} y={210} center={false} start={q(scene, 5, 0.9)} color={RED} size={48}>too few</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={170} w={1800} sz={56} m1={q(scene, 0, 0.5)} m2={q(scene, 1, 0.05)} />
    <Chip x={100} y={520} start={q(scene, 0, 0.55)} color={OK} size={72}>10 divisors</Chip>
    <PTile x={740} y={495} p={2} start={q(scene, 1, 0.25)} />
    <PTile x={900} y={495} p={7} start={q(scene, 1, 0.4)} />
    <Chip x={1120} y={520} start={q(scene, 1, 0.8)} color={VIO} size={72}>smallest?</Chip>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={50} y={150} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const L5 = q(scene, 4);
  const bar = (x: number, h: number, color: string, label: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 780 - h, width: 150, height: h, background: color, borderRadius: h < 30 ? '4px 4px 0 0' : '14px 14px 0 0', opacity: ease(f, start, 10), transformOrigin: '50% 100%', transform: `scaleY(${ease(f, start, 24)})` }}>
      <div style={{ position: 'absolute', top: -68, width: '100%', textAlign: 'center', fontSize: 56, fontWeight: 900, color }}>{label}</div>
    </div>
  );
  return (
    <>
      <EqSplit x={100} y={150} size={72} parts={[[T`1 \times 10`, q(scene, 0, 0.25)]]} />
      <Strike x={90} y={196} w={290} start={q(scene, 0, 0.7)} />
      <EqSplit x={520} y={150} size={72} parts={[[T`2 \times 5`, q(scene, 0, 0.33)], [OKT, q(scene, 0, 0.85)]]} />
      <EqSplit x={100} y={290} size={72} parts={[[T`2 - 1 =`, q(scene, 1, 0.3)], [T`${vc(1)}\quad`, q(scene, 1, 0.5)], [T`5 - 1 =`, q(scene, 1, 0.6)], [T`${vc(4)}`, q(scene, 1, 0.8)]]} />
      <EqSplit x={100} y={430} size={72} parts={[[T`2^{4} \times 7 =`, q(scene, 2, 0.35)], [T`16 \times 7 =`, q(scene, 2, 0.6)], [T`${vc('?')}`, q(scene, 2, 0.88)]]} />
      <Eq x={100} y={560} start={q(scene, 3, 0.3)} tex={T`112`} size={130} color={OK} />
      <Confetti x={700} y={560} start={end} seed={112} />
      <Chime start={end} />
      <EqSplit x={100} y={720} size={60} parts={[[T`2 \times 7^{4} =`, q(scene, 4, 0.3)], [T`4802`, q(scene, 4, 0.55)]]} lastColor={RED} />
      {bar(1300, (380 * 112) / 4802, OK, '112', L5 + 8)}
      {bar(1520, 380, RED, '4802', q(scene, 4, 0.55))}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = q(scene, 1), L3 = q(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <Chip x={100} y={260} start={q(scene, 0, 0.1)} color={OK} size={72}>15 divisors</Chip>
        <Label x={560} y={250} start={q(scene, 0, 0.3)} color={AMB} size={96}>→</Label>
        <PTile x={750} y={190} p={2} start={q(scene, 0, 0.4)} />
        <PTile x={1130} y={190} p={3} start={q(scene, 0, 0.55)} />
        <Eq x={810} y={360} center start={q(scene, 0, 0.6)} tex={T`${vc(5)}`} size={110} />
        <Eq x={1190} y={360} center start={q(scene, 0, 0.8)} tex={T`${vc(3)}`} size={110} />
        <Chip x={810} y={530} center start={L2 + 8} color={GRN} soft size={56}>− 1</Chip>
        <Chip x={1190} y={530} center start={L2 + 16} color={GRN} soft size={56}>− 1</Chip>
        <Eq x={810} y={650} center start={q(scene, 1, 0.65)} tex={T`${vc(4)}`} size={110} />
        <Eq x={1190} y={650} center start={q(scene, 1, 0.8)} tex={T`${vc(2)}`} size={110} />
      </Win>
      <Win from={L3} to={INF}>
        <Eq x={960} y={230} center start={L3 + 4} tex={T`${bc('2')}^{${vc(4)}} \times ${ac('3')}^{${vc(2)}}`} size={130} />
        <Chip x={960} y={470} center start={q(scene, 2, 0.4)} color={GRN} soft size={60}>bigger exponent → smaller prime</Chip>
      </Win>
      <SignOff start={q(scene, 3, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-split': Split,
  'sol1-compare': Compare,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the closed box N = ?, three 2s and three 3s, 15 empty slots. No exponents, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Number', <span key="u" style={{ color: RED }}>Is It?</span>]}>
    <div style={{ transform: 'scale(1.1)' }}><Hero p={1} /></div>
  </ThumbFrame>
);

export type { Scene };
