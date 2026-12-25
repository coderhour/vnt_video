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

export const SLUG = '2026-12-24-biggest-square-one-to-ten';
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
      <div style={{ fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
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
const MET = '#8d9ab3';
const PC: Record<number, string> = { 2: GRN, 3: VIO, 5: AMB, 7: MET };
const CP = (s: string) => T`${s}`;
const PROD = T`1 \cdot 2 \cdot 3 \cdots 10`;

// ---------- number tiles ----------
type TileMark = [string, number, number?];
const NumTiles: React.FC<{ x: number; y: number; nums?: number[]; w?: number; h?: number; size?: number; gap?: number; cols?: number; start?: number | number[]; fall?: number; dim?: Record<number, number>; marks?: Record<number, TileMark>; away?: Record<number, number> }> = ({
  x, y, nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], w = 130, h = 110, size = 64, gap = 14, cols = 99, start = 0, fall = 0, dim = {}, marks = {}, away = {},
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, i) => {
        const st = Array.isArray(start) ? start[i] : start + i * 3;
        if (f < st) return null;
        const col = i % cols, row = Math.floor(i / cols);
        const mk = marks[n];
        const on = !!mk && f >= mk[1] && (mk[2] === undefined || f < mk[2]);
        const dimmed = dim[n] !== undefined && f >= dim[n];
        const aw = away[n] !== undefined ? ease(f, away[n], 16) : 0;
        const p = pop(f, st);
        return (
          <div key={n} style={{ position: 'absolute', left: x + col * (w + gap) + aw * 120, top: y + row * (h + gap) - (1 - ease(f, st, 14)) * fall, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900,
            background: on ? VT : '#fff', color: on ? mk[0] : C.ink, border: `5px solid ${on ? mk[0] : '#c9cfdd'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, st, 6) * (dimmed ? 0.22 : 1) * (1 - aw), transform: `scale(${p})` }}>{n}</div>
        );
      })}
    </>
  );
};

/** One prime in the shelf: a round chip with the prime in it; `ring` = a count that is easy to miss, lit amber. */
const Pip: React.FC<{ x: number; y: number; p: number; start: number; end?: number; ring?: boolean; ghost?: boolean; size?: number }> = ({ x, y, p, start, end = INF, ring = false, ghost = false, size = 68 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = ring ? AMB : PC[p];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: ghost ? '#fff' : col, color: ghost ? col : '#fff', border: `${ring ? 8 : 4}px ${ghost ? 'dashed' : 'solid'} ${ring ? RED : col}`, boxShadow: ring ? '0 0 0 8px rgba(245,158,11,0.35)' : 'none',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, opacity: ghost ? 0.45 : ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>{p}</div>
  );
};
const pipsX = (x0: number, k: number, step = 72) => x0 + k * step;

// ---------- question card and the choices ----------
const QCard: React.FC<{ w: number; sz: number; y?: number; m1?: number; m2?: number }> = ({ w, sz, y = 140, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the largest whole number <Tex tex="m" size={sz} /> such that {mk(m2, <Tex tex="m^2" size={sz} />)} divides {mk(m1, <Tex tex={PROD} size={sz} />)}?
    </div>
  );
};
const CHOICES = ['180', '240', '360', '720', '1440'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 32px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {String.fromCharCode(65 + i)}: {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = at(scene, 0, 0.55);
  return (
    <>
      <NumTiles x={100} y={300} cols={5} fall={420} size={72} w={130} h={130} start={[4, 10, 16, 22, 28, 34, 40, 46, 52, 58]} />
      <Card x={1060} y={250} w={460} h={460} start={L} color={VIO} />
      <Label x={1290} y={390} size={150} color={VIO} weight={900} start={at(scene, 0, 0.7)}>?</Label>
      <Label x={1290} y={740} size={64} color={VIO} start={at(scene, 0, 0.8)}>m × m</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.35 + k * 0.12));
  return (
    <>
      <QCard y={140} w={1800} sz={46} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.45)} />
      <NumTiles x={100} y={330} start={at(scene, 1, 0.3)} />
      <Chip x={100} y={500} start={at(scene, 2, 0.6)} color={VIO} soft size={52}><Tex tex="m^2" size={52} color={VIO} /> divides the product</Chip>
      <Chip x={900} y={500} start={at(scene, 2, 0.8)} color={GRN} size={52}>largest m?</Chip>
      <ChoiceRow x={80} y={650} size={56} pulses={pulses} start={at(scene, 3, 0.1)} />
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
      <EqSplit x={100} y={470} size={72} parts={[[T`m = 2`, at(scene, 0, 0.12)], [T`\qquad 2^2 = 4`, at(scene, 0, 0.32)]]} />
      <Chip x={100} y={590} start={at(scene, 0, 0.55)} color={VIO} soft size={52}>4 divides the product ✓</Chip>
      <Chip x={1000} y={470} start={at(scene, 0, 0.85)} color={OK} size={52}>2 works</Chip>
      <Chip x={100} y={720} start={L2 + 4} color={AMB} size={60}>we want the LARGEST m</Chip>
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

// ---------- solution 1: count the primes ----------
type PrimeRow = { p: number; parts: [number, number][]; total: number; line: number };
const ROWS: PrimeRow[] = [
  { p: 2, parts: [[2, 1], [4, 2], [6, 1], [8, 3], [10, 1]], total: 8, line: 1 },
  { p: 3, parts: [[3, 1], [6, 1], [9, 2]], total: 4, line: 2 },
  { p: 5, parts: [[5, 1], [10, 1]], total: 2, line: 3 },
  { p: 7, parts: [[7, 1]], total: 1, line: 3 },
];
const rowY = (r: number) => 330 + r * 130;
const Primes: SceneComponent = ({ scene }) => (
  <>
    <NumTiles x={100} y={160} w={110} h={96} size={56} gap={12} start={4} />
    <Chip x={1340} y={175} start={at(scene, 0, 0.55)} color={GRN} soft size={44}>prime building blocks</Chip>
    {ROWS.map((r, k) => {
      const base = at(scene, r.line, k === 3 ? 0.62 : k === 2 ? 0.05 : 0.0);
      const CHF = [[0.18, 0.31, 0.45, 0.61, 0.75], [0.26, 0.45, 0.62]][k] ?? null;
      const PIPF = k === 0 ? [0.86, 0.93] : k === 1 ? [0.82, 0.92] : null;
      const dur = Math.round(scene.lines[r.line].frames * (k === 2 ? 0.5 : k === 3 ? 0.3 : 0.85));
      const y = rowY(k);
      return (
        <Fragment key={r.p}>
          <Pip x={100} y={y + 4} p={r.p} start={base} />
          {r.parts.map(([n, c], j) => (
            <Chip key={n} x={200 + j * 205} y={y} start={CHF ? at(scene, r.line, CHF[j]) : base + Math.round((dur * (j + 1)) / (r.parts.length + 2))} color={PC[r.p]} soft size={48}>{n} → {c}</Chip>
          ))}
          {Array.from({ length: r.total }, (_, i) => (
            <Pip key={i} x={pipsX(1275, i, 72)} y={y + 4} p={r.p} start={PIPF ? at(scene, r.line, PIPF[0] + ((PIPF[1] - PIPF[0]) * i) / (r.total - 1)) : base + Math.round(dur * (0.55 + (0.4 * i) / r.total))} />
          ))}
        </Fragment>
      );
    })}
  </>
);

// ---------- solution 1: halve ----------
const KEEP: Record<number, number> = { 2: 4, 3: 2, 5: 1, 7: 0 };
const Half: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4);
  return (
    <>
      <Win to={L3}>
        <EqSplit x={100} y={170} size={72} parts={[[T`6^2 =`, at(scene, 0, 0.15)], [T`\textcolor{#0cc281}{2}`, at(scene, 0, 0.3)], [T`\times`, at(scene, 0, 0.35)], [T`\textcolor{#7b61ff}{3}`, at(scene, 0, 0.45)], [T`\times`, at(scene, 0, 0.5)], [T`\textcolor{#0cc281}{2}`, at(scene, 0, 0.6)], [T`\times`, at(scene, 0, 0.65)], [T`\textcolor{#7b61ff}{3}`, at(scene, 0, 0.75)]]} />
        <Chip x={100} y={330} start={at(scene, 1, 0.15)} color={GRN} soft size={52}>6: one 2, one 3</Chip>
        <Chip x={800} y={330} start={at(scene, 1, 0.4)} color={VIO} soft size={52}>6²: two 2s, two 3s</Chip>
        <Chip x={100} y={460} start={at(scene, 1, 0.7)} color={AMB} size={56}>squaring doubles every count</Chip>
        <Chip x={100} y={600} start={at(scene, 2, 0.2)} color={VIO} size={56}>product count ÷ 2 = m count</Chip>
      </Win>
      {[2, 3, 5, 7].map((p, r) => {
        const tot = ROWS[r].total;
        const keep = KEEP[p];
        const y = 340 + r * 130;
        const st = r === 3 ? L4 : at(scene, 3, [0.0, 0.34, 0.68][r]);
        return (
          <Fragment key={p}>
            {Array.from({ length: tot }, (_, i) => (
              <Pip key={i} x={pipsX(100, i) + (i >= keep && keep > 0 ? 36 : 0)} y={y} p={p} start={st + i * 2} />
            ))}
            {r < 3 ? <Label x={pipsX(100, tot) + 80} y={y + 6} center={false} size={52} color={PC[p]} start={st + 22}>÷ 2 →</Label> : null}
            {Array.from({ length: keep }, (_, i) => (
              <Pip key={`k${i}`} x={1050 + i * 78} y={y} p={p} start={st + 30 + i * 4} />
            ))}
            {r < 3 ? <Label x={1050 + keep * 78 + 20} y={y + 6} center={false} size={52} color={PC[p]} start={st + 34}>in m</Label> : null}
          </Fragment>
        );
      })}
      <Chip x={1050} y={730} start={L4 + 20} color={MET} soft size={52}>m gets no 7</Chip>
    </>
  );
};

// ---------- solution 1: build m ----------
const Build: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <EqSplit x={100} y={170} size={72} parts={[[T`2^4 = 16`, at(scene, 0, 0.1)], [T`\qquad 3^2 = 9`, at(scene, 0, 0.4)], [T`\qquad 5`, at(scene, 0, 0.78)]]} />
      <EqSplit x={100} y={340} size={72} parts={[[T`16 \times 9`, at(scene, 1, 0.05)], [T`= 144`, at(scene, 1, 0.3)]]} />
      <EqSplit x={100} y={500} size={72} parts={[[T`144 \times 5 =`, at(scene, 1, 0.5)]]} />
      <ChoiceRow x={100} y={720} size={52} start={L2 + 4} greenAt={at(scene, 2, 0.75)} />
      <Badge x={1600} y={520} value="720" sub="m" start={L2 + 6} />
      <Confetti x={1600} y={520} start={L2 + 6} seed={4} />
      <Chime start={endOf(scene, 2) - 20} />
    </>
  );
};

// ---------- solution 2: group into squares ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const dim = { 1: L2 + 6, 4: at(scene, 2, 0.4), 9: at(scene, 2, 0.4), 2: at(scene, 2, 0.4), 8: at(scene, 2, 0.4) };
  const marks: Record<number, TileMark> = {
    4: [VIO, at(scene, 1, 0.08)], 9: [GRN, at(scene, 1, 0.35)], 2: [AMB, at(scene, 1, 0.62)], 8: [AMB, at(scene, 1, 0.62)],
    3: [VIO, L3 + 8], 6: [VIO, L3 + 8], 5: [GRN, at(scene, 3, 0.4)], 10: [GRN, at(scene, 3, 0.4)], 7: [RED, L4 + 6],
  };
  return (
    <>
      <NumTiles x={100} y={170} start={4} dim={dim} marks={marks} />
      <Chip x={1560} y={330} start={at(scene, 0, 0.5)} color={GRN} soft size={46}>squares</Chip>
      <EqSplit x={100} y={340} size={60} parts={[[T`4 = 2^2`, at(scene, 1, 0.1)], [T`\qquad 9 = 3^2`, at(scene, 1, 0.37)]]} />
      <EqSplit x={100} y={430} size={60} parts={[[T`2 \times 8`, at(scene, 1, 0.58)], [T`= 16`, at(scene, 1, 0.7)], [T`= 4^2`, at(scene, 1, 0.84)]]} />
      <Label x={1000} y={345} center={false} size={50} color={C.ink} start={L2 + 4} end={L3}>1 changes nothing</Label>
      <EqSplit x={100} y={530} size={60} parts={[[T`3 \times 6 = 18`, at(scene, 3, 0.1)], [T`\qquad 5 \times 10 = 50`, at(scene, 3, 0.32)]]} />
      <EqSplit x={100} y={620} size={60} parts={[[T`18 \times 50`, at(scene, 3, 0.58)], [T`= 900`, at(scene, 3, 0.76)], [T`= 30^2`, at(scene, 3, 0.92)]]} />
      <Chip x={1200} y={620} start={L4 + 10} end={L6} color={RED} soft size={48}>7 has no partner</Chip>
      <EqSplit x={100} y={730} size={64} parts={[[T`m =`, L5 + 4], [T`2 \times 3 \times 4 \times 30`, at(scene, 5, 0.25)], [T`= 720`, at(scene, 5, 0.8)]]} />
      <Chip x={1000} y={730} start={L6 + 6} color={VIO} size={46}>small numbers, easy squares</Chip>
      <Chime start={endOf(scene, 5) - 10} />
    </>
  );
};

// ---------- traps ----------
const EvenTrap: React.FC<{ nums: number[]; counts: number[]; extra: [number, number][]; x0: number; l0: number; chip: string; scene: Scene; chipAt: number }> = ({ nums, counts, extra, x0, l0, chip, scene, chipAt }) => (
  <>
    {nums.map((n, k) => (
      <Fragment key={n}>
        <NumTiles x={x0 + k * 270} y={290} nums={[n]} start={at(scene, l0, 0.05 + k * 0.1)} w={130} h={100} size={60} />
        {Array.from({ length: counts[k] }, (_, j) => (
          <Pip key={j} x={x0 + k * 270 + 31} y={420 + j * 80} p={nums[0] === 3 ? 3 : 2} start={at(scene, l0, 0.2 + k * 0.1)} />
        ))}
        {extra.filter(([kk]) => kk === k).map(([, fr], j) => (
          <Pip key={`e${j}`} x={x0 + k * 270 + 31} y={420 + (counts[k] + j) * 80} p={nums[0] === 3 ? 3 : 2} start={fr} ring />
        ))}
      </Fragment>
    ))}
    <Chip x={100} y={740} start={chipAt} color={RED} size={52}>{chip}</Chip>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const T2 = at(scene, 2), T4 = at(scene, 4), T6 = at(scene, 6);
  return (
    <>
      <Win to={T2}>
        <Chip x={100} y={165} start={0} color={RED} size={56}>Choice A: 180</Chip>
        <EvenTrap scene={scene} nums={[2, 4, 6, 8, 10]} counts={[1, 1, 1, 1, 1]} extra={[[1, at(scene, 1, 0.5)], [3, at(scene, 1, 0.7)], [3, at(scene, 1, 0.82)]]} x0={300} l0={0} chip="five 2s → m gets two" chipAt={at(scene, 1, 0.12)} />
      </Win>
      <Win from={T2} to={T4}>
        <Chip x={100} y={165} start={T2} color={RED} size={56}>Choice B: 240</Chip>
        <EvenTrap scene={scene} nums={[3, 6, 9]} counts={[1, 1, 1]} extra={[[2, at(scene, 3, 0.6)]]} x0={560} l0={2} chip="three 3s → m gets one" chipAt={at(scene, 3, 0.1)} />
      </Win>
      <Win from={T4} to={T6}>
        <Chip x={100} y={165} start={T4} color={RED} size={56}>Choice C: 360</Chip>
        <EvenTrap scene={scene} nums={[2, 4, 6, 8, 10]} counts={[1, 2, 1, 2, 1]} extra={[[3, at(scene, 5, 0.5)]]} x0={300} l0={4} chip="seven 2s → m gets three" chipAt={at(scene, 5, 0.12)} />
      </Win>
      <Win from={T6}>
        <Chip x={100} y={165} start={T6} color={RED} size={56}>Choice E: 1440</Chip>
        <EqSplit x={100} y={290} size={64} parts={[[T`m \text{ has } 2^5`, at(scene, 6, 0.1)]]} />
        <EqSplit x={100} y={400} size={64} parts={[[T`m^2 \text{ needs } 2^{10}`, at(scene, 6, 0.4)]]} />
        {Array.from({ length: 10 }, (_, i) => (
          <Pip key={i} x={160 + i * 100} y={540} p={2} start={at(scene, 6, 0.55 + i * 0.02)} ghost={i >= 8} ring={false} />
        ))}
        <Chip x={160} y={660} start={at(scene, 6, 0.8)} color={RED} size={52}>we only have eight 2s</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number }> = ({ w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 140, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Largest <Tex tex="m" size={50} /> with <Tex tex="m^2" size={50} /> dividing <Tex tex={T`1 \cdot 2 \cdot 3 \cdots 9`} size={50} />?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} end={4} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1800} />
    <NumTiles x={100} y={330} nums={[1, 2, 3, 4, 5, 6, 7, 8, 9]} start={at(scene, 0, 0.6)} />
    <Chip x={100} y={520} start={at(scene, 1, 0.5)} color={VIO} size={56}>stop at 9</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} />
    <NumTiles x={100} y={330} nums={[1, 2, 3, 4, 5, 6, 7, 8, 9]} w={110} h={96} size={56} gap={12} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  return (
    <>
      <NumTiles x={100} y={160} w={110} h={96} size={56} gap={12} start={0} away={{ 10: at(scene, 0, 0.3) }} />
      <Pip x={1330} y={175} p={2} start={at(scene, 0, 0.45)} end={L1} />
      <Pip x={1410} y={175} p={5} start={at(scene, 0, 0.6)} end={L1} />
      <Label x={1500} y={178} center={false} size={50} color={RED} start={at(scene, 0, 0.6)} end={L1}>gone</Label>
      {Array.from({ length: 7 }, (_, i) => (
        <Pip key={i} x={100 + i * 76 + (i >= 6 ? 20 : 0)} y={330} p={2} start={at(scene, 1, 0.03 + i * 0.04)} />
      ))}
      <Chip x={780} y={330} start={at(scene, 1, 0.4)} color={GRN} soft size={48}>3 pairs + 1</Chip>
      <EqSplit x={1130} y={325} size={60} parts={[[T`2^3 = 8`, at(scene, 1, 0.7)]]} />
      {Array.from({ length: 4 }, (_, i) => (
        <Pip key={i} x={100 + i * 76} y={460} p={3} start={at(scene, 2, 0.05 + i * 0.06)} />
      ))}
      <Chip x={440} y={460} start={at(scene, 2, 0.3)} color={VIO} soft size={48}>2 pairs</Chip>
      <EqSplit x={760} y={455} size={60} parts={[[T`3^2 = 9`, at(scene, 2, 0.4)]]} />
      <Pip x={100} y={590} p={5} start={at(scene, 2, 0.6)} />
      <Pip x={190} y={590} p={7} start={at(scene, 2, 0.7)} />
      <Label x={290} y={596} center={false} size={48} color={MET} start={at(scene, 2, 0.75)}>no pairs</Label>
      <EqSplit x={100} y={730} size={72} parts={[[T`8 \times 9 =`, L3 + 6]]} />
      <Badge x={1500} y={600} value="72" sub="m" start={L4 + 6} />
      <Confetti x={1500} y={600} start={L4 + 6} seed={7} />
      <Chime start={endOf(scene, 4) - 15} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const steps = ['count', 'halve', 'round down', 'multiply'];
  return (
    <>
      <Win to={L2}>
        {[2, 3, 5].map((p, k) => (
          <Fragment key={p}>
            <Card x={485 + k * 330} y={230} w={290} h={120} start={at(scene, 0, 0.25 + k * 0.15)} end={L1} color={PC[p]} />
            <Pip x={551 + k * 330} y={256} p={p} start={at(scene, 0, 0.3 + k * 0.15)} end={L1} />
            <Pip x={641 + k * 330} y={256} p={p} start={at(scene, 0, 0.36 + k * 0.15)} end={L1} />
          </Fragment>
        ))}
        <Chip x={960} y={430} center start={at(scene, 0, 0.75)} end={L1} color={GRN} size={60}>primes come in pairs</Chip>
        {steps.map((s, k) => (
          <Chip key={s} x={80 + k * 450} y={470} start={at(scene, 1, 0.1 + k * 0.2)} color={[GRN, VIO, AMB, OK][k]} size={52}>{k + 1}. {s}</Chip>
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep building squares!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-primes': Primes,
  'sol1-half': Half,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tiles 1 to 10 around an empty m × m square. No primes, no number in the square, no answer.
export const Thumb: React.FC = () => {
  const col = (ns: number[], x: number) => (
    <>
      {ns.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: x, top: i * 92, width: 100, height: 82, borderRadius: 16, background: '#fff', border: '5px solid #c9cfdd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>{n}</div>
      ))}
    </>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Hidden', <span key="u" style={{ color: RED }}>Square</span>]}>
      <div style={{ position: 'relative', width: 640, height: 470 }}>
        {col([1, 2, 3, 4, 5], 0)}
        <div style={{ position: 'absolute', left: 150, top: 0, width: 340, height: 340, boxSizing: 'border-box', border: `10px solid ${VIO}`, borderRadius: 24, background: VT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 200, fontWeight: 900, color: VIO }}>?</div>
        <div style={{ position: 'absolute', left: 150, top: 370, width: 340, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.ink }}>m × m</div>
        {col([6, 7, 8, 9, 10], 540)}
      </div>
    </ThumbFrame>
  );
};

void [VT2, NEU, Strike, CP, GT];
export type { Scene };
