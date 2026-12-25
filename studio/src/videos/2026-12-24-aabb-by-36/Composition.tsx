import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-aabb-by-36';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const VT2 = 'rgba(123, 97, 255, 0.38)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const GT = 'rgba(12, 194, 129, 0.16)';
const vA = (s = 'A') => T`\textcolor{#7b61ff}{${s}}`;
const vB = (s = 'B') => T`\textcolor{#0cc281}{${s}}`;
const AABB = T`\overline{\textcolor{#7b61ff}{AA}\textcolor{#0cc281}{BB}}`;
const A0B = T`\overline{\textcolor{#7b61ff}{A}0\textcolor{#0cc281}{B}}`;

// ---------- the four digit tiles: front pair violet, back pair green ----------
const TW = 130, TH = 150, TF = 100;
type Ring = [string, number, number?];
const Tiles: React.FC<{ cx: number; y: number; s?: number; chars?: string[]; chars2?: string[]; swapAt?: number; starts?: number[]; start?: number; end?: number; rings?: Record<number, Ring> }> = ({
  cx, y, s = 1, chars = ['A', 'A', 'B', 'B'], chars2, swapAt = INF, starts, start = 0, end = INF, rings = {},
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const w = 4 * TW * s + 3 * 10 * s;
  const cs = chars2 && f >= swapAt ? chars2 : chars;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: TH * s, display: 'flex', gap: 10 * s, opacity: 1 - ease(f, end - 7, 7) }}>
      {cs.map((t, i) => {
        const st = starts ? starts[i] : start;
        const front = i < 2;
        const col = front ? VIO : GRN;
        const r = rings[i];
        const on = !!r && f >= r[1] && (r[2] === undefined || f < r[2]);
        const letter = /^[A-Z]$/.test(t);
        const p = pop(f, st);
        return (
          <div key={i} style={{ width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF * s, fontWeight: 900, fontStyle: letter ? 'italic' : 'normal',
            background: front ? VT : GT, color: col, border: `${Math.max(4, 6 * s)}px solid ${on ? r[0] : col}`, boxShadow: on ? `0 0 0 ${Math.max(4, 6 * s)}px ${r[0]}55` : 'none',
            opacity: ease(f, st, 6), transform: `scale(${p})` }}>{t}</div>
        );
      })}
    </div>
  );
};

/** Shows `a`, then `b` from frame `to`. */
const Swap: React.FC<{ to: number; a: string; b: string }> = ({ to, a, b }) => <>{useCurrentFrame() >= to ? b : a}</>;

// ---------- question card and the choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many four-digit numbers of the form <Tex tex={AABB} size={sz} /> are {mk(m3, 'divisible by 36')}? For example, <Tex tex="3355" size={sz} /> has this form, and {mk(m2, <><Tex tex={vA()} size={sz} /> may equal <Tex tex={vB()} size={sz} /></>)}.
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '5'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A bordered number cell. */
const Cell: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; bg?: string; size?: number; dashed?: boolean; dim?: number; children: React.ReactNode }> = ({
  x, y, w, h = 84, start, end = INF, color = VIO, bg = '#fff', size = 52, dashed = false, dim = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, background: bg, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      opacity: ease(f, start, 6) * (f >= dim ? 0.4 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Tiles cx={700} y={330} s={1.2} starts={[4, 12, at(scene, 0, 0.3), at(scene, 0, 0.3) + 8]} />
    <Chip x={1120} y={385} start={at(scene, 0, 0.6)} color={VIO} size={80}>÷ 36 ?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 4, 0.35 + k * 0.12));
  return (
    <>
      <QCard y={140} w={1800} sz={46} m2={at(scene, 2, 0.55)} m3={at(scene, 3, 0.4)} />
      <Tiles cx={560} y={400} s={0.85} start={at(scene, 1, 0.3)} chars2={['3', '3', '5', '5']} swapAt={at(scene, 2, 0.05)} />
      <Chip x={1000} y={430} start={at(scene, 2, 0.6)} color={VIO} soft size={52}>A = B is allowed</Chip>
      <Chip x={1000} y={540} start={at(scene, 3, 0.45)} color={GRN} size={56}>divisible by 36: how many?</Chip>
      <ChoiceRow x={120} y={660} size={56} pulses={pulses} start={at(scene, 4, 0.1)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={46} y={140} />
      <ChoiceRow x={60} y={330} size={48} />
      <Tiles cx={500} y={470} s={1} start={0} />
      <Chip x={360} y={650} center start={at(scene, 0, 0.25)} color={VIO} soft size={46}>digit A</Chip>
      <Chip x={640} y={650} center start={at(scene, 0, 0.6)} color={GRN} soft size={46}>digit B</Chip>
      <Chip x={1000} y={500} start={L2 + 6} color={RED} soft size={64}>A = 0 ?</Chip>
      <Strike x={1000} y={540} w={290} start={at(scene, 1, 0.55)} />
      <Label x={1000} y={620} center={false} size={46} color={RED} start={at(scene, 1, 0.65)}>not a four-digit number</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} y={140} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: test for 4, test for 9 ----------
const Four: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <EqSplit x={100} y={170} size={72} parts={[[T`36 =`, at(scene, 0, 0.2)], [T`4 \times 9`, at(scene, 0, 0.55)]]} />
      <Chip x={100} y={300} start={at(scene, 1, 0.3)} end={L2} color={GRN} size={56}>no shared factor above 1</Chip>
      <Chip x={100} y={300} start={at(scene, 2, 0.1)} end={L3} color={VIO} soft size={52}>passes the test for 4 ✓</Chip>
      <Chip x={770} y={300} start={at(scene, 2, 0.4)} end={L3} color={GRN} soft size={52}>and for 9 ✓</Chip>
      <Chip x={1200} y={300} start={at(scene, 2, 0.75)} end={L3} color={OK} size={52}>divisible by 36</Chip>
      <Tiles cx={1480} y={170} s={0.7} start={L3 + 4} rings={{ 2: [GRN, L3 + 10], 3: [GRN, L3 + 10] }} />
      <Label x={1480} y={290} size={44} color={GRN} start={at(scene, 3, 0.4)}>last two digits</Label>
      <EqSplit x={100} y={450} size={64} parts={[[T`\overline{${vB('BB')}} =`, at(scene, 4, 0.1)], [T`11 \times ${vB()}`, at(scene, 4, 0.3)]]} />
      <Chip x={100} y={570} start={at(scene, 4, 0.65)} color={GRN} size={56}>B is a multiple of 4</Chip>
      {[0, 4, 8].map((b, k) => (
        <Chip key={b} x={100 + k * 330} y={700} start={at(scene, 5, 0.1 + k * 0.28)} color={GRN} soft size={56}>B = {b}</Chip>
      ))}
    </>
  );
};

const Nine: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5), L6 = at(scene, 6);
  const end = endOf(scene, 6);
  const rows: [number, number, string][] = [[0, 9, '9900'], [4, 5, '5544'], [8, 1, '1188']];
  return (
    <>
      <EqSplit x={100} y={170} size={64} parts={[[T`${vA()} + ${vA()} + ${vB()} + ${vB()}`, at(scene, 0, 0.15)], [T`= 2 \times (${vA()} + ${vB()})`, at(scene, 0, 0.6)]]} />
      <Tiles cx={1500} y={170} s={0.7} start={4} />
      <Chip x={100} y={290} start={at(scene, 1, 0.45)} color={GRN} size={56}>A + B is a multiple of 9</Chip>
      <EqSplit x={100} y={410} size={64} parts={[[T`9 + 9 = 18`, at(scene, 2, 0.3)]]} />
      <Strike x={100} y={450} w={330} start={at(scene, 2, 0.8)} />
      <Chip x={560} y={410} start={at(scene, 2, 0.75)} color={RED} soft size={52}>B can't be 9</Chip>
      <EqSplit x={100} y={530} size={64} parts={[[T`${vA()} + ${vB()} = 0`, at(scene, 3, 0.15)]]} />
      <Strike x={100} y={570} w={330} start={at(scene, 3, 0.4)} />
      <Chip x={560} y={530} start={at(scene, 3, 0.8)} color={OK} size={56}>A + B = 9</Chip>
      {rows.map(([b, a, n], k) => (
        <Chip key={n} x={80 + k * 600} y={650} start={at(scene, 4, 0.12 + k * 0.3)} color={OK} soft size={48}>B = {b}, A = {a}: {n}</Chip>
      ))}
      <Chip x={1400} y={300} start={L5 + 4} end={L6} color={VIO} size={64}>How many?</Chip>
      <Confetti x={1620} y={430} start={end} seed={4} />
      <Badge x={1620} y={430} value="C" sub="= 3" start={L6 + 6} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pull out an 11 ----------
const MULT = Array.from({ length: 25 }, (_, i) => 36 * (i + 3));
const Grid: React.FC<{ start: number; hi: number; end: number }> = ({ start, hi, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      {MULT.map((m, i) => {
        const d = String(m);
        const zero = d[1] === '0';
        const lit = f >= hi && zero;
        const dim = f >= hi && !zero;
        return (
          <div key={m} style={{ position: 'absolute', left: 1020 + (i % 5) * 164, top: 170 + Math.floor(i / 5) * 100, width: 150, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${lit ? OK : '#cfd4e2'}`, background: lit ? '#dff7e8' : '#fff',
            fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.35 : 1, transform: `scale(${lit ? 1 + 0.08 * pop(f, hi) : 1})` }}>
            {d[0]}<span style={{ color: lit ? OK : AMB }}>{d[1]}</span>{d[2]}
          </div>
        );
      })}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L6 = at(scene, 6);
  const prods: [string, string][] = [['108', '1188'], ['504', '5544'], ['900', '9900']];
  return (
    <>
      <EqSplit x={100} y={170} size={72} parts={[[T`3355 =`, at(scene, 0, 0.2)], [T`11 \times 305`, at(scene, 0, 0.55)]]} />
      <EqSplit x={100} y={290} size={72} parts={[[T`${AABB} =`, at(scene, 1, 0.1)], [T`11 \times ${A0B}`, at(scene, 1, 0.4)]]} />
      <EqSplit x={100} y={410} size={52} parts={[[T`= 1100${vA()} + 11${vB()}`, at(scene, 1, 0.75)]]} />
      <Chip x={100} y={530} start={at(scene, 2, 0.5)} color={GRN} size={56}>36 divides A0B</Chip>
      <Grid start={L3 + 6} hi={at(scene, 4, 0.5)} end={L6} />
      <Label x={1420} y={110} size={44} color={C.muted} start={at(scene, 3, 0.8)} end={L6}>25 multiples of 36</Label>
      {prods.map(([m, p], k) => (
        <Chip key={m} x={60 + k * 480} y={700} start={at(scene, 5, 0.15 + k * 0.28)} color={OK} soft size={48}>{m} × 11 = {p}</Chip>
      ))}
      <Chip x={1520} y={700} start={at(scene, 5, 0.85)} color={OK} size={52}>✓</Chip>
      <Chip x={1000} y={300} start={at(scene, 6, 0.3)} color={VIO} size={56}>Digits repeat in pairs?</Chip>
      <Chip x={1000} y={420} start={at(scene, 6, 0.6)} color={GRN} soft size={56}>Pull out an 11</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const ys = [180, 330, 480, 630];
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const nums = ['9900', '5544', '1188'];
  return (
    <>
      {ys.map((y, i) => <Card key={y} x={60} y={y} w={1800} h={125} start={L[i]} color={RED} />)}
      <Chip x={100} y={ys[0] + 22} start={L[0] + 6} color={RED} size={48}>Choice A: 1</Chip>
      <Chip x={480} y={ys[0] + 22} start={at(scene, 0, 0.4)} color={VIO} soft size={48}>9900</Chip>
      <Cell x={720} y={ys[0] + 20} w={190} start={at(scene, 0, 0.55)} color="#9aa3b8" dashed size={44}>?</Cell>
      <Cell x={930} y={ys[0] + 20} w={190} start={at(scene, 0, 0.6)} color="#9aa3b8" dashed size={44}>?</Cell>
      <Label x={1160} y={ys[0] + 38} center={false} size={44} color={RED} start={at(scene, 0, 0.8)}>stopped too soon</Label>

      <Chip x={100} y={ys[1] + 22} start={L[1] + 6} color={RED} size={48}>Choice B: 2</Chip>
      <Chip x={480} y={ys[1] + 22} start={at(scene, 1, 0.3)} color={VIO} soft size={48}>5544</Chip>
      <Chip x={700} y={ys[1] + 22} start={at(scene, 1, 0.35)} color={VIO} soft size={48}>1188</Chip>
      <Cell x={920} y={ys[1] + 20} w={230} start={at(scene, 1, 0.45)} end={at(scene, 1, 0.68)} color={RED} dashed size={44}>B = 0 ?</Cell>
      <Chip x={920} y={ys[1] + 22} start={at(scene, 1, 0.7)} color={OK} soft size={48}>9900</Chip>
      <Label x={1200} y={ys[1] + 38} center={false} size={44} color={RED} start={at(scene, 1, 0.45)}>B = 0 left out</Label>

      <Chip x={100} y={ys[2] + 22} start={L[2] + 6} color={RED} size={48}>Choice D: 4</Chip>
      {nums.map((n, k) => <Chip key={n} x={480 + k * 200} y={ys[2] + 22} start={at(scene, 2, 0.1 + k * 0.05)} color={VIO} soft size={48}>{n}</Chip>)}
      <Chip x={1120} y={ys[2] + 22} start={at(scene, 2, 0.45)} color="#9aa3b8" soft size={48}>0000</Chip>
      <Strike x={1120} y={ys[2] + 60} w={190} start={at(scene, 2, 0.75)} />

      <Chip x={100} y={ys[3] + 22} start={L[3] + 6} color={RED} size={48}>Choice E: 5</Chip>
      <EqSplit x={480} y={ys[3] + 28} size={56} parts={[[T`2 \times 9 = 18`, at(scene, 3, 0.4)]]} />
      <Chip x={960} y={ys[3] + 22} start={at(scene, 3, 0.7)} color={RED} size={48}>not 36</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tiles cx={700} y={330} s={1} start={4} />
    <Chip x={300} y={540} start={at(scene, 1, 0.6)} color={VIO} size={56}>How many are divisible by 12?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tiles cx={600} y={380} s={0.8} start={0} />
    <Chip x={160} y={560} start={0} color={VIO} size={56}>How many are divisible by 12?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5);
  const end = endOf(scene, 5);
  const rows: [number, number[], number][] = [[0, [3, 6, 9], 2], [4, [2, 5, 8], 2], [8, [1, 4, 7], 3]];
  return (
    <>
      <EqSplit x={100} y={170} size={64} parts={[[T`12 =`, at(scene, 0, 0.1)], [T`4 \times 3`, at(scene, 0, 0.3)]]} />
      {[0, 4, 8].map((b, k) => (
        <Chip key={b} x={100 + k * 330} y={290} start={at(scene, 0, 0.55 + k * 0.15)} color={GRN} soft size={52}>B = {b}</Chip>
      ))}
      <Chip x={100} y={400} start={at(scene, 1, 0.35)} color={VIO} size={56}>A + B is a multiple of 3</Chip>
      {rows.map(([b, as, line], r) => {
        const y = 500 + r * 100;
        const st = at(scene, line, 0.1 + (r === 1 ? 0.5 : 0));
        return (
          <Fragment key={b}>
            <Chip x={100} y={y} start={st} color={GRN} soft size={48}>B = {b}</Chip>
            {as.map((a, k) => (
              <Cell key={a} x={380 + k * 200} y={y} w={170} start={st + 8 + k * 6} color={VIO} bg={VT}>
                <Swap to={L5} a={`A = ${a}`} b={`${a}${a}${b}${b}`} />
              </Cell>
            ))}
          </Fragment>
        );
      })}
      <Confetti x={1560} y={600} start={end} seed={9} />
      <Badge x={1560} y={600} value="9" sub="total" start={L5 + 6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={160} y={230} w={1600} h={170} start={at(scene, 0, 0.25)} end={L2} color={GRN} />
      <EqSplit x={960} y={250} center end={L2} size={80} parts={[[T`36 =`, at(scene, 0, 0.3)], [T`4 \times 9`, at(scene, 0, 0.5)]]} />
      <Chip x={960} y={470} center start={at(scene, 0, 0.7)} end={L2} color={GRN} size={64}>pass every test</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-four': Four,
  'sol1-nine': Nine,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four digit tiles over "÷ 36". No numbers that work, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot them', <span key="u" style={{ color: RED }}>all</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      <Tiles cx={320} y={90} s={0.98} start={-100} />
      <div style={{ position: 'absolute', left: 0, top: 290, width: 640, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.ink }}>÷ 36</div>
    </div>
  </ThumbFrame>
);

void [VT2, NEU, Win, Strike];
export type { Scene };
