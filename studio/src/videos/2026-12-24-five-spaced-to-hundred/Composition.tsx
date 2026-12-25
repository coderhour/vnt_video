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

export const SLUG = '2026-12-24-five-spaced-to-hundred';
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

// ---------- beads on a line: the middle one stays put, the others sit at equal steps ----------
type BL = [string, number, string?]; // label, start frame, colour override
const Beads: React.FC<{ cx: number; y: number; n: number; gap: number; d?: number; start?: number; end?: number; labels?: (BL | undefined)[]; glowAt?: number; fs?: number; track?: boolean }> = ({
  cx, y, n, gap, d = 120, start = 0, end = INF, labels = [], glowAt = INF, fs = 52, track = true,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const mid = (n - 1) / 2;
  const x = (i: number) => cx + (i - mid) * gap;
  const glow = f >= glowAt;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {track && <div style={{ position: 'absolute', left: x(0), top: y - 3, width: x(n - 1) - x(0), height: 6, borderRadius: 3, background: '#cfd3e6', opacity: ease(f, start, 10) }} />}
      {Array.from({ length: n }, (_, i) => {
        const st = start + i * 4;
        const lab = labels[i];
        const isMid = i === mid;
        const col = lab?.[2] ?? (isMid && glow ? GRN : VIO);
        const on = lab ? f >= lab[1] : false;
        const g = isMid && glow ? 0.5 + 0.5 * Math.sin((f - glowAt) / 6) ** 2 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x(i) - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', border: `${Math.max(5, d / 20)}px solid ${col}`,
            background: isMid && glow ? GT : VT, color: col, fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: ease(f, st, 6), transform: `scale(${pop(f, st)})`, boxShadow: isMid && glow ? `0 0 0 ${10 + 14 * g}px rgba(12,194,129,${0.18 + 0.2 * g})` : 'none' }}>
            {on ? lab![0] : ''}
          </div>
        );
      })}
    </div>
  );
};
const bx = (cx: number, gap: number, n: number, i: number) => cx + (i - (n - 1) / 2) * gap;

/** A bracket under the beads from x1 to x2 with a label. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; label: string; color?: string; size?: number }> = ({ x1, x2, y, start, end = INF, label, color = C.ink, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * ease(f, start, 16), height: 8, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: x1, top: y - 22, width: 8, height: 30, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: x2 - 8, top: y - 22, width: 8, height: 30, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + 18, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

/** Equal-gap arrows between neighbouring beads, optionally labelled; pulses at `pulse`. */
const Gaps: React.FC<{ cx: number; y: number; n: number; gap: number; d?: number; start: number; end?: number; label?: string; pulse?: number }> = ({ cx, y, n, gap, d = 120, start, end = INF, label, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 40)) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n - 1 }, (_, i) => {
        const x1 = bx(cx, gap, n, i) + d / 2 + 6, x2 = bx(cx, gap, n, i + 1) - d / 2 - 6;
        return (
          <div key={i} style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, textAlign: 'center', color: p > 0.05 ? RED : VIO, fontSize: 50 + 10 * p, fontWeight: 900, lineHeight: 1, transform: `scale(${1 + 0.15 * p})` }}>
            <div style={{ fontSize: 44, lineHeight: 1.1 }}>{label ?? ''}</div>
            <div style={{ height: 8, borderRadius: 4, background: p > 0.05 ? RED : VIO, marginTop: 4, position: 'relative' }}>
              <div style={{ position: 'absolute', right: -4, top: -9, width: 0, height: 0, borderTop: '13px solid transparent', borderBottom: '13px solid transparent', borderLeft: `20px solid ${p > 0.05 ? RED : VIO}` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Five different positive whole numbers are {mk(m2, 'evenly spaced')} and {mk(m3, <>add up to <Tex tex="100" size={sz} /></>)}. How many such sets of five numbers are there?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      SEVEN different positive whole numbers are evenly spaced and add up to <Tex tex="105" size={sz} />. How many such sets are there?
    </div>
  );
};
const CHOICES = ['8', '9', '10', '18', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A bordered cell. */
const Cell: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; bg?: string; size?: number; dashed?: boolean; children?: React.ReactNode }> = ({
  x, y, w, h = 84, start, end = INF, color = VIO, bg = '#fff', size = 52, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, background: bg, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const cx = 960, gap = 280, y = 440;
  return (
    <>
      <Beads cx={cx} y={y} n={5} gap={gap} />
      <Gaps cx={cx} y={y - 8} n={5} gap={gap} start={at(scene, 0, 0.3)} />
      <Bracket x1={bx(cx, gap, 5, 0)} x2={bx(cx, gap, 5, 4)} y={y + 110} start={at(scene, 0, 0.6)} label="= 100" />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const cx = 960, gap = 260, y = 520;
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.35 + k * 0.12));
  return (
    <>
      <QCard y={140} w={1800} sz={46} m2={at(scene, 1, 0.55)} m3={at(scene, 2, 0.4)} />
      <Beads cx={cx} y={y} n={5} gap={gap} d={110} start={at(scene, 1, 0.3)} />
      <Gaps cx={cx} y={y - 8} n={5} gap={gap} d={110} start={at(scene, 1, 0.6)} pulse={at(scene, 1, 0.6)} />
      <Bracket x1={bx(cx, gap, 5, 0)} x2={bx(cx, gap, 5, 4)} y={y + 100} start={at(scene, 2, 0.45)} label="= 100" size={56} />
      <ChoiceRow x={290} y={730} size={56} pulses={pulses} start={at(scene, 3, 0.1)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const cx = 960, gap = 260, y = 470;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const nums = ['3', '5', '7', '9', '11'];
  return (
    <>
      <QCard w={1800} sz={40} y={140} />
      <Beads cx={cx} y={y} n={5} gap={gap} d={110} labels={nums.map((t, i) => [t, at(scene, 0, 0.35 + i * 0.1)] as BL)} />
      <Gaps cx={cx} y={y - 8} n={5} gap={gap} d={110} start={at(scene, 0, 0.5)} label="+2" />
      <EqSplit x={420} y={600} end={L3} size={64} parts={[[T`3 + 5 + 7 + 9 + 11 = 35`, L2 + 8]]} />
      <Chip x={1530} y={600} start={at(scene, 1, 0.6)} end={L3} color={RED} size={64}>✗</Chip>
      <Chip x={300} y={610} start={L3 + 6} color={VIO} soft size={52}>smallest ≥ 1</Chip>
      <Chip x={780} y={610} start={at(scene, 2, 0.5)} color={GRN} soft size={52}>3 … 11</Chip>
      <Label x={1040} y={618} start={at(scene, 2, 0.55)} center={false} size={52}>↔</Label>
      <Chip x={1130} y={610} start={at(scene, 2, 0.55)} color={GRN} soft size={52}>11 … 3</Chip>
      <Chip x={1180} y={720} start={at(scene, 2, 0.75)} color={GRN} size={52}>same set</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} y={140} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: the middle number ----------
const Middle: SceneComponent = ({ scene }) => {
  const cx = 960, gap = 240, y = 480;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  return (
    <>
      <Beads cx={cx} y={y} n={5} gap={gap} glowAt={at(scene, 0, 0.5)} labels={[undefined, undefined, [ '20', L5, GRN ]]} />
      <Label x={bx(cx, gap, 5, 2)} y={y - 130} start={at(scene, 0, 0.5)} size={52} color={GRN}>middle</Label>
      <Label x={bx(cx, gap, 5, 1)} y={y + 85} start={at(scene, 1, 0.2)} size={46} color={VIO}>−1 step</Label>
      <Label x={bx(cx, gap, 5, 3)} y={y + 85} start={at(scene, 1, 0.45)} size={46} color={VIO}>+1 step</Label>
      <Label x={bx(cx, gap, 5, 0)} y={y + 85} start={at(scene, 2, 0.2)} size={46} color={VIO}>−2 steps</Label>
      <Label x={bx(cx, gap, 5, 4)} y={y + 85} start={at(scene, 2, 0.45)} size={46} color={VIO}>+2 steps</Label>
      <Chip x={960} y={y + 160} center start={at(scene, 1, 0.7)} end={L3} color={GRN} soft size={52}>they cancel</Chip>
      <Chip x={960} y={y + 160} center start={at(scene, 2, 0.7)} color={GRN} soft size={52}>they cancel too</Chip>
      <EqSplit x={100} y={170} size={64} parts={[[T`5 \times \text{middle} = 100`, at(scene, 3, 0.1)]]} />
      <EqSplit x={100} y={270} size={64} parts={[[T`100 \div 5 = 20`, at(scene, 3, 0.55)]]} />
    </>
  );
};

// ---------- solution 1: only the step can change ----------
const RY = (r: number) => 150 + (r - 1) * 64; // row r = 1..10
const ROWS: number[][] = [18, 16, 14, 12, 10, 8, 6, 4, 2, 0].map((a, i) => [0, 1, 2, 3, 4].map((k) => a + k * (i + 1)));
const Steps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = endOf(scene, 7);
  const rowStart: Record<number, number> = { 1: L(1, 0.5), 2: L(2, 0.5), 3: L(6, 0.05), 4: L(6, 0.12), 5: L(6, 0.19), 6: L(6, 0.26), 7: L(6, 0.33), 8: L(6, 0.4), 9: L(4, 0.35), 10: L(5, 0.3) };
  const cx = (k: number) => 290 + k * 170;
  return (
    <>
      {ROWS.map((vals, r) => {
        const n = r + 1;
        const st = rowStart[n];
        return (
          <Fragment key={n}>
            <Cell x={90} y={RY(n)} w={180} h={56} start={4 + r * 3} color={GRN} bg={GT} size={38}>step {n}</Cell>
            {vals.map((v, k) => (
              <Fragment key={k}>
                <Cell x={cx(k)} y={RY(n)} w={150} h={56} start={4 + r * 3} color="#c4c8da" dashed size={42} />
                {st !== undefined && (
                  <Cell x={cx(k)} y={RY(n)} w={150} h={56} start={st + k * 4} size={42} color={n === 10 ? RED : k === 2 ? GRN : VIO} bg={n === 10 ? 'rgba(239,67,67,0.1)' : k === 2 ? GT : VT}>{v}</Cell>
                )}
              </Fragment>
            ))}
          </Fragment>
        );
      })}
      <Strike x={280} y={RY(10) + 37} w={820} start={L(5, 0.75)} />
      <Chip x={1200} y={170} start={L(0, 0.35)} end={L(3)} color={VIO} soft size={52}>step = a whole number</Chip>
      <Chip x={1200} y={170} start={L(3, 0.55)} color={VIO} soft size={52}>smallest: −2 each time</Chip>
      <Cell x={cx(0) - 6} y={RY(1) - 6} w={162} h={64 * 2 - 2} start={L(3, 0.2)} color={VIO} bg="rgba(0,0,0,0)" />
      <EqSplit x={1200} y={250} end={L(5)} size={56} parts={[[T`2 \times 9 = 18`, L(4, 0.3)]]} />
      <EqSplit x={1200} y={250} end={L(6, 0.5)} size={56} color={RED} parts={[[T`2 \times 10 = 20`, L(5, 0.2)]]} />
      <EqSplit x={1200} y={330} end={L(5)} size={64} parts={[[T`20 - 18 = 2`, L(4, 0.55)]]} />
      <EqSplit x={1200} y={330} end={L(6, 0.5)} size={64} color={RED} parts={[[T`20 - 20 = 0`, L(5, 0.4)]]} />
      <Chip x={1200} y={330} start={L(6, 0.35)} end={L(7)} color={VIO} size={52}>steps 1, 2, … 9</Chip>
      <Chip x={1200} y={430} start={L(6, 0.7)} end={L(7)} color={GRN} soft size={52}>→ ? sets</Chip>
      <Confetti x={1560} y={500} start={end} seed={4} />
      <Badge x={1560} y={500} value="9" sub="sets" start={L(7, 0.2)} />
      <Chip x={1560} y={720} center start={L(7, 0.45)} color={OK} size={60}>Choice B ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: from the smallest ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const base = 740, bw = 120, bgp = 40, x0 = 120, S = 200, U = 48;
  const barX = (k: number) => x0 + k * (bw + bgp);
  const gone = L(5, 0.05);
  const strip = [2, 4, 6, 8, 10, 12, 14, 16, 18];
  const sx = (k: number) => 130 + k * 172;
  return (
    <>
      {f < gone + 8 && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, gone, 8) }}>
          {[0, 1, 2, 3, 4].map((k) => (
            <Fragment key={k}>
              <div style={{ position: 'absolute', left: barX(k), top: base - S, width: bw, height: S, borderRadius: 14, background: VIO, opacity: ease(f, L(0, 0.1 + k * 0.12), 8) * 0.9, transform: `scaleY(${ease(f, L(0, 0.1 + k * 0.12), 12)})`, transformOrigin: '50% 100%' }} />
              {Array.from({ length: k }, (_, j) => (
                <div key={j} style={{ position: 'absolute', left: barX(k), top: base - S - (j + 1) * U, width: bw, height: U - 4, borderRadius: 10, background: GRN, opacity: ease(f, L(1, 0.15 + (k + j) * 0.08), 8), transform: `translateY(${(1 - ease(f, L(1, 0.15 + (k + j) * 0.08), 12)) * -30}px)` }} />
              ))}
              {k > 0 && <Label x={barX(k) + bw / 2} y={base - S - k * U - 60} start={L(1, 0.2 + k * 0.1)} size={44} color={GRN}>{k}</Label>}
            </Fragment>
          ))}
          <Label x={barX(0) + bw / 2} y={base + 12} start={L(0, 0.5)} size={46} color={VIO}>smallest</Label>
          <EqSplit x={1000} y={400} size={64} end={L(2)} parts={[[T`1 + 2 + 3 + 4 = 10`, L(1, 0.65)]]} />
          <Label x={1000} y={500} start={L(1, 0.8)} end={L(2)} center={false} size={46} color={GRN}>10 steps in all</Label>
          <Chip x={920} y={400} start={L(4, 0.1)} color={GRN} soft size={52}>2 steps = an even number</Chip>
          <Chip x={920} y={510} start={L(4, 0.5)} color={VIO} size={52}>even + even = 20</Chip>
        </div>
      )}
      <EqSplit x={900} y={150} size={60} end={L(5)} parts={[[T`5 \times \text{smallest} + 10 \times \text{step} = 100`, L(2, 0.4)]]} />
      <EqSplit x={900} y={250} size={60} end={L(5)} parts={[[T`\text{smallest} + 2 \times \text{step} = 20`, L(3, 0.35)]]} />
      <Label x={130} y={330} start={L(5, 0.1)} center={false} size={56} color={VIO}>smallest number = 2, 4, 6, … 18</Label>
      {strip.map((v, k) => (
        <Cell key={v} x={sx(k)} y={400} w={150} h={100} start={L(5, 0.3 + k * 0.045)} color={VIO} bg={VT} size={56}>{v}</Cell>
      ))}
      <Cell x={sx(9)} y={400} w={150} h={100} start={L(5, 0.75)} color={RED} bg="rgba(239,67,67,0.1)" size={56}>20</Cell>
      <Strike x={sx(9) + 8} y={446} w={134} start={L(5, 0.85)} />
      <Label x={sx(9) + 75} y={520} start={L(5, 0.85)} size={46} color={RED}>step 0</Label>
      <Chip x={130} y={620} start={L(6, 0.2)} color={VIO} soft size={52}>count by twos</Chip>
      <Badge x={960} y={690} value="9" sub="sets" start={L(6, 0.55)} />
      <Chip x={1230} y={650} start={L(7, 0.55)} color={GRN} size={56}>no middle number</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; title: string; children?: React.ReactNode }> = ({ x, y, start, title, children }) => (
  <>
    <Card x={x} y={y} w={880} h={320} start={start} />
    <Chip x={x + 30} y={y + 22} start={start + 4} color={RED} size={52}>{title}</Chip>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const AX = 60, BX = 980, Y1 = 140, Y2 = 490;
  const zero = [0, 10, 20, 30, 40];
  return (
    <>
      <TCard x={AX} y={Y1} start={L(0, 0.0)} title="C · 10">
        {zero.map((v, k) => (
          <Cell key={v} x={AX + 30 + k * 168} y={Y1 + 130} w={150} h={90} start={L(0, 0.35 + k * 0.07)} size={52} color={k === 0 ? RED : VIO} bg={k === 0 ? 'rgba(239,67,67,0.12)' : VT}>{v}</Cell>
        ))}
        <Label x={AX + 440} y={Y1 + 240} start={L(0, 0.8)} size={44} color={RED}>step 10, zero isn't positive</Label>
      </TCard>
      <TCard x={BX} y={Y1} start={L(1, 0)} title="D · 18">
        <EqSplit x={BX + 270} y={Y1 + 28} size={56} parts={[[T`9 \times 2 = 18`, L(1, 0.2)]]} />
        {[2, 11, 20, 29, 38].map((v, k) => (
          <Cell key={v} x={BX + 30 + k * 168} y={Y1 + 130} w={150} h={90} start={L(1, 0.4 + k * 0.05)} size={52} color={VIO} bg={VT}>{v}</Cell>
        ))}
        <Label x={BX + 440} y={Y1 + 250} start={L(1, 0.7)} size={44} color={RED}>→ up and ← down: counted twice</Label>
      </TCard>
      <TCard x={AX} y={Y2} start={L(2, 0)} title="E · 20">
        <EqSplit x={AX + 30} y={Y2 + 110} size={72} parts={[[T`10 \times 2 = 20`, L(2, 0.25)]]} />
        <Label x={AX + 30} y={Y2 + 230} start={L(2, 0.6)} center={false} size={48} color={RED}>both slips together</Label>
      </TCard>
      <TCard x={BX} y={Y2} start={L(3, 0)} title="A · 8">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((v, k) => (
          <Cell key={v} x={BX + 30 + k * 90} y={Y2 + 118} w={80} h={70} start={L(3, 0.2 + k * 0.03)} size={48} dashed={v === 1} color={v === 1 ? RED : VIO} bg={v === 1 ? 'rgba(239,67,67,0.1)' : VT}>{v === 1 ? '' : v}</Cell>
        ))}
        <Label x={BX + 240} y={Y2 + 38} start={L(3, 0.5)} center={false} size={44} color={RED}>step 1 is missing</Label>
        <Win from={L(4, 0.2)}>
          {[18, 19, 20, 21, 22].map((v, k) => (
            <Cell key={v} x={BX + 30 + k * 108} y={Y2 + 215} w={98} h={76} start={L(4, 0.2 + k * 0.06)} size={48} color={GRN} bg={GT}>{v}</Cell>
          ))}
        </Win>
        <Label x={BX + 590} y={Y2 + 235} start={L(4, 0.6)} center={false} size={40} color={GRN}>← step 1</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const cx = 960, gap = 200, y = 440;
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Beads cx={cx} y={y} n={7} gap={gap} d={110} start={4} />
      <Gaps cx={cx} y={y - 8} n={7} gap={gap} d={110} start={at(scene, 0, 0.5)} />
      <Bracket x1={bx(cx, gap, 7, 0)} x2={bx(cx, gap, 7, 6)} y={y + 100} start={at(scene, 0, 0.7)} label="= 105" size={60} />
      <Chip x={960} y={700} center start={at(scene, 1, 0.3)} color={VIO} size={56}>How many sets?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const cx = 640, gap = 160, y = 560;
  return (
    <>
      <VCard w={1240} sz={44} y={140} />
      <Beads cx={cx} y={y} n={7} gap={gap} d={100} start={0} />
      <Bracket x1={bx(cx, gap, 7, 0)} x2={bx(cx, gap, 7, 6)} y={y + 90} start={0} label="= 105" size={56} />
      <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = 960, gap = 200, y = 570;
  const end = endOf(scene, 4);
  return (
    <>
      <Beads cx={cx} y={y} n={7} gap={gap} d={110} start={0} glowAt={L(0, 0.5)} labels={[undefined, undefined, undefined, ['15', L(0, 0.6), GRN]]} />
      <EqSplit x={100} y={170} size={64} parts={[[T`105 \div 7 = 15`, L(0, 0.1)]]} />
      <Bracket x1={bx(cx, gap, 7, 0)} x2={bx(cx, gap, 7, 3)} y={y + 100} start={L(1, 0.3)} label="−3 steps" color={VIO} size={52} />
      <EqSplit x={100} y={270} size={60} parts={[[T`15 - 12 = 3`, L(2, 0.25)]]} />
      <EqSplit x={100} y={350} end={L(3)} size={52} parts={[[T`3 \times 4 = 12`, L(2, 0.15)]]} />
      <EqSplit x={800} y={350} end={L(3)} size={52} parts={[[T`3 \times 5 = 15`, L(2, 0.6)]]} />
      <Chip x={620} y={275} start={L(2, 0.5)} color={OK} size={52}>✓</Chip>
      <EqSplit x={800} y={270} size={60} color={RED} parts={[[T`15 - 15 = 0`, L(2, 0.7)]]} />
      <Chip x={1290} y={275} start={L(2, 0.85)} color={RED} size={52}>✗</Chip>
      <Chip x={100} y={390} start={L(3, 0.2)} end={L(4)} color={VIO} soft size={52}>steps 1, 2, 3, 4</Chip>
      <Chip x={640} y={390} start={L(3, 0.6)} end={L(4)} color={GRN} soft size={52}>→ ? sets</Chip>
      <Confetti x={1640} y={340} start={end} seed={7} />
      <Badge x={1640} y={340} value="4" sub="sets" start={L(4, 0.1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cx = 960, y = 470;
  const g = 140 + 190 * ease(f, L(1, 0.15), 100);
  const x0 = bx(cx, g, 5, 0);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, L(2, 0), 8) }}>
        <Beads cx={cx} y={y} n={5} gap={g} d={110} start={0} glowAt={L(0, 0.3)} />
        <Chip x={cx} y={y + 120} center start={L(0, 0.5)} end={L(1)} color={GRN} size={64}>middle = average</Chip>
        <Chip x={cx} y={y + 120} center start={L(1, 0.2)} color={VIO} soft size={56}>step up until the smallest hits 0</Chip>
        <Label x={Math.min(x0, 300)} y={y - 170} start={L(1, 0.15)} size={52} color={RED}>0</Label>
        <div style={{ position: 'absolute', left: 297, top: y - 100, width: 6, height: 200, borderRadius: 3, background: RED, opacity: ease(f, L(1, 0.15), 10) }} />
      </div>
      <SignOff start={L(2, 0.1)} text="Happy stepping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-middle': Middle,
  'sol1-steps': Steps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five blank beads on a line, "= 100". No numbers on the beads, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Slide', 'Them', <span key="u" style={{ color: RED }}>Apart?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 470 }}>
      <Beads cx={330} y={150} n={5} gap={140} d={104} start={-100} />
      <Bracket x1={330 - 280} x2={330 + 280} y={290} start={-100} label="= 100" size={110} />
    </div>
  </ThumbFrame>
);

void [VT2, NEU, Win, Strike, AMB];
export type { Scene };
