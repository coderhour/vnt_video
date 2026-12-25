import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-doubles-leaving-one';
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



// ---------- tiles ----------
type St = 'n' | 'g' | 'v' | 'r' | 'x';
const ST: Record<St, { bg: string; bd: string; fg: string }> = {
  n: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  g: { bg: 'rgba(12,194,129,0.2)', bd: GRN, fg: '#0a8a5c' },
  v: { bg: VT, bd: VIO, fg: VIO },
  r: { bg: '#fff', bd: RED, fg: RED },
  x: { bg: '#e6e8ef', bd: '#c3c8d6', fg: '#9aa1b3' },
};
const Tile: React.FC<{ x: number; y: number; w: number; h?: number; t: React.ReactNode; start: number; end?: number; st?: St; to?: St; toAt?: number; size?: number }> = ({
  x, y, w, h = w, t, start, end = INF, st = 'n', to, toAt = INF, size = 56,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sw = to !== undefined && f >= toAt;
  const s = ST[sw ? (to as St) : st];
  const q = sw ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - toAt) / 14)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap',
      background: s.bg, color: s.fg, border: `5px solid ${s.bd}`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, start)) * q})` }}>
      {t}
    </div>
  );
};

/** A row of tiles with an optional "×2" between neighbours; '…' is a narrow slot. */
const TileRow: React.FC<{ vals: (number | string)[]; cx: number; y: number; tw: number; gap: number; start: number; step?: number; arrow?: string; arrowAt?: number; arrowStep?: number; size?: number }> = ({
  vals, cx, y, tw, gap, start, step = 6, arrow, arrowAt = start, arrowStep = 8, size = 56,
}) => {
  const slots = vals.map((v) => (v === '…' ? 70 : tw));
  let x = cx - (slots.reduce((a, b) => a + b, 0) + gap * (vals.length - 1)) / 2;
  const out: React.ReactNode[] = [];
  vals.forEach((v, i) => {
    const w = slots[i];
    out.push(v === '…'
      ? <Label key={i} x={x + w / 2} y={y + tw * 0.18} size={size + 14} start={start + i * step}>…</Label>
      : <Tile key={i} x={x} y={y} w={w} h={tw} t={v} start={start + i * step} size={size} />);
    if (arrow && i < vals.length - 1) out.push(<Label key={`a${i}`} x={x + w + gap / 2} y={y + tw / 2 - 28} size={48} color={C.muted} start={arrowAt + i * arrowStep}>{arrow}</Label>);
    x += w + gap;
  });
  return <>{out}</>;
};

// ---------- the question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Consider the list 1, 2, 4, 8, 16, …, where each number is double the one before. How many of {mk(m1, 'the first 100 numbers')} {mk(m2, 'leave a remainder of 1 when divided by 7')}?
    </div>
  );
};
const CHOICES = ['32', '33', '34', '35', '50'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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

// ---------- places in brackets of three ----------
type Item = number[] | '…' | '|';
const PTW = 96, PG = 6, GP = 10, IG = 18;
const placeLayout = (spec: Item[], cx: number) => {
  const wd = (it: Item) => (it === '…' ? 90 : it === '|' ? 40 : it.length * PTW + (it.length - 1) * PG + 2 * GP);
  const total = spec.reduce((a, it) => a + wd(it), 0) + IG * (spec.length - 1);
  let x = cx - total / 2;
  return spec.map((it) => { const r = { it, x, w: wd(it) }; x += r.w + IG; return r; });
};
/** x centre of place n in a layout */
const placeX = (spec: Item[], cx: number, n: number) => {
  for (const { it, x } of placeLayout(spec, cx)) if (Array.isArray(it) && it.includes(n)) return x + GP + it.indexOf(n) * (PTW + PG) + PTW / 2;
  return cx;
};
const PlaceRow: React.FC<{ spec: Item[]; y: number; start: number; cx?: number; green?: Record<number, number>; grey?: number[]; red?: number[]; outline?: string }> = ({
  spec, y, start, cx = 960, green = {}, grey = [], red = [], outline = VIO,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {placeLayout(spec, cx).map(({ it, x, w }, gi) => {
        const s = start + gi * 5;
        if (it === '…') return <Label key={gi} x={x + w / 2} y={y + 6} size={70} start={s}>…</Label>;
        if (it === '|') return <div key={gi} style={{ position: 'absolute', left: x + 14, top: y - 24, width: 12, height: PTW + 2 * GP + 48, borderRadius: 6, background: RED, opacity: ease(f, s, 8) }} />;
        return (
          <React.Fragment key={gi}>
            <div style={{ position: 'absolute', left: x, top: y, width: w, height: PTW + 2 * GP, boxSizing: 'border-box', borderRadius: 24, border: `4px solid ${outline}`, opacity: 0.55 * ease(f, s, 8) }} />
            {it.map((n, k) => (
              <Tile key={n} x={x + GP + k * (PTW + PG)} y={y + GP} w={PTW} h={PTW} t={n} size={n > 99 ? 44 : 50} start={s + k}
                st={grey.includes(n) ? 'x' : red.includes(n) ? 'r' : 'n'} to={green[n] !== undefined ? 'g' : undefined} toAt={green[n] ?? INF} />
            ))}
          </React.Fragment>
        );
      })}
    </>
  );
};
const gr = (nums: number[], start: number, step = 5): Record<number, number> => Object.fromEntries(nums.map((n, i) => [n, start + i * step]));

// ---------- the 1 -> 2 -> 4 wheel ----------
const WN: [number, number][] = [[960, 330], [1210, 650], [710, 650]];
const Wheel: React.FC<{ start: number; arrows: [number, number, number]; tw?: number }> = ({ start, arrows }) => {
  const f = useCurrentFrame();
  const vals = [1, 2, 4];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <marker id="wh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={VIO} /></marker>
        </defs>
        {[0, 1, 2].map((i) => {
          const [ax, ay] = WN[i], [bx, by] = WN[(i + 1) % 3];
          const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, pad = 84;
          const L = len - 2 * pad;
          return <line key={i} x1={ax + ux * pad} y1={ay + uy * pad} x2={bx - ux * pad} y2={by - uy * pad} stroke={VIO} strokeWidth={9} strokeLinecap="round" markerEnd="url(#wh)"
            strokeDasharray={L} strokeDashoffset={(1 - ease(f, arrows[i], 14)) * L} opacity={ease(f, arrows[i], 5)} />;
        })}
      </svg>
      {vals.map((v, i) => <Tile key={v} x={WN[i][0] - 65} y={WN[i][1] - 65} w={130} t={v} size={72} start={start + i * 8} st={v === 1 ? 'g' : 'v'} />)}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <TileRow vals={[1, 2, 4, 8, 16, '…']} cx={960} y={290} tw={170} gap={90} start={0} step={9} arrow="×2" arrowAt={8} arrowStep={9} size={70} />
    <Chip x={960} y={600} center start={at(scene, 0, 0.55)} color={AMB} size={70}>÷ 7</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.85].map((t) => at(scene, 4, t));
  return (
    <>
      <TileRow vals={[1, 2, 4, 8, 16, '…']} cx={960} y={470} tw={120} gap={80} start={0} step={4} arrow="×2" arrowAt={at(scene, 2, 0.1)} arrowStep={8} size={52} />
      <QCard y={150} w={1800} sz={48} start={at(scene, 1, 0.1)} m1={at(scene, 3, 0.45)} m2={at(scene, 3, 0.7)} />
      <ChoiceRow x={120} y={690} size={60} start={at(scene, 4, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Dot: React.FC<{ x: number; y: number; start: number; color: string }> = ({ x, y, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }} />;
};
const Asked: SceneComponent = ({ scene }) => {
  const s0 = at(scene, 0, 0.08);
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const row = i < 7 ? 0 : i < 14 ? 1 : 2, col = i < 7 ? i : i < 14 ? i - 7 : i - 14;
        return <Dot key={i} x={260 + col * 80} y={260 + row * 100} start={s0 + i * 2} color={row < 2 ? VIO : AMB} />;
      })}
      <Label x={540} y={440} size={46} color={AMB} start={at(scene, 0, 0.6)}>2 left over</Label>
      <Eq x={1060} y={265} start={at(scene, 0, 0.5)} tex={T`16 = 2 \times 7 + 2`} size={72} />
      <Chip x={960} y={640} center start={at(scene, 1, 0.2)} color={GRN} size={64}>How many leave 1?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TOPS = [1, 2, 4, 8, 16, 32];
const REM = [1, 2, 4, 1, 2, 4];
const SX = (i: number) => 330 + i * 226; // tile left edge, tile width 190
const Sol1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const remStart = [L(1, 0.5), L(1, 0.65), L(1, 0.8), L(2, 0.5), L(3, 0.2), L(3, 0.7)];
  const topStart = [L(1, 0.15), L(1, 0.3), L(1, 0.45), L(2, 0.1), L(3, 0.05), L(3, 0.5)];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={960} y={230} size={58} weight={900} start={L(0, 0.1)}>the 100th number</Label>
        <Eq x={960} y={350} center start={L(0, 0.3)} tex={T`2 \times 2 \times 2 \times 2 \times \cdots \times 2`} size={80} />
        <Chip x={960} y={560} center start={L(0, 0.65)} color={RED} soft size={60}>gigantic!</Chip>
      </Win>
      <Win from={L(1)} to={L(5)}>
        {[0, 1].map((k) => <Card key={k} x={SX(3 * k) - 18} y={455} w={3 * 190 + 2 * 36 + 36} h={162} start={L(4, 0.1 + 0.15 * k)} color={k ? GRN : VIO} />)}
        {TOPS.map((v, i) => <Tile key={v} x={SX(i)} y={250} w={190} h={150} t={v} size={64} start={topStart[i]} />)}
        <Label x={160} y={525} size={48} color={C.muted} start={L(1, 0.4)}>÷ 7 leaves</Label>
        {REM.map((v, i) => <Tile key={i} x={SX(i)} y={470} w={190} h={130} t={v} size={64} start={remStart[i]} st={v === 1 ? 'g' : 'v'} />)}
        <Eq x={960} y={650} center start={L(2, 0.15)} end={L(3)} tex={T`8 = 7 + 1`} size={72} color={GRN} />
        <Eq x={960} y={650} center start={L(3, 0.35)} end={L(4)} tex={T`32 = 28 + 4`} size={72} />
        <Chip x={960} y={660} center start={L(4, 0.6)} color={VIO} size={58}>1, 2, 4, then again 1, 2, 4</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Label x={160} y={275} size={40} color={C.muted} start={L(5, 0.05)}>a number</Label>
        {[0, 1, 2].map((k) => <Tile key={k} x={330 + k * 138} y={250} w={130} h={110} t={7} size={56} start={L(5, 0.1 + 0.05 * k)} />)}
        <Tile x={330 + 3 * 138} y={250} w={130} h={110} t="r" size={56} st="v" start={L(5, 0.25)} />
        <Label x={160} y={505} size={40} color={C.muted} start={L(5, 0.5)}>its double</Label>
        {[0, 1, 2, 3, 4, 5].map((k) => <Tile key={k} x={330 + k * 138} y={480} w={130} h={110} t={7} size={56} start={L(5, 0.5 + 0.03 * k)} />)}
        <Tile x={330 + 6 * 138} y={480} w={268} h={110} t="2r" size={56} st="v" start={L(5, 0.75)} />
        <Label x={960} y={680} size={56} weight={900} color={VIO} start={L(5, 0.85)}>only the leftover matters</Label>
      </Win>
      <Win from={L(6)} to={INF}>
        <Wheel start={L(6, 0.02)} arrows={[L(6, 0.1), L(6, 0.3), L(6, 0.5)]} />
        <Label x={500} y={440} size={56} weight={900} color={GRN} start={L(6, 0.5)}>8 = 7 + 1</Label>
        <Label x={1560} y={470} size={52} color={C.muted} start={L(6, 0.75)}>round we go!</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: count ----------
const FULL: Item[] = [[1, 2, 3], [4, 5, 6], [7, 8, 9], '…', [97, 98, 99], [100]];
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  return (
    <>
      <PlaceRow spec={FULL} y={290} start={L(0, 0.05)} green={{ ...gr([1, 4, 7, 97], L(1, 0.15), 14), ...gr([100], L(2, 0.3)) }} />
      <Eq x={172} y={470} start={L(0, 0.5)} tex={T`33 \times 3 = 99`} size={68} />
      <Label x={172} y={575} center={false} size={46} color={C.muted} start={L(1, 0.5)}>one in each group leaves 1</Label>
      <Label x={placeX(FULL, 960, 100)} y={425} size={44} color={GRN} start={L(2, 0.4)}>left over</Label>
      <Eq x={172} y={650} start={L(3, 0.3)} end={end} tex={T`33 + 1 = ?`} size={68} />
      <Eq x={172} y={650} start={end} tex={T`33 + 1 = 34`} size={68} color={GRN} />
      <ChoiceRow x={120} y={765} size={52} start={L(4, 0)} greenAt={end} />
      {f >= end && <Confetti x={1560} y={620} start={end} seed={4} />}
      <Badge x={1560} y={620} value="34" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const DX = (k: number) => 170 + k * 125;
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slide = ease(f, L(2, 0.5), 22);
  const Dots = () => (
    <>
        {Array.from({ length: 13 }, (_, k) => (
          <Tile key={k} x={DX(k) - 45} y={700} w={90} h={90} t={k + 1} size={50} start={L(0, 0.3) + k * 2} to="g" toAt={[0, 3, 6, 9, 12].includes(k) ? L(3, 0.15 + 0.1 * [0, 3, 6, 9, 12].indexOf(k)) : INF} />
        ))}
        <Label x={DX(13) + 10} y={712} size={64} start={L(0, 0.5)}>…</Label>
        <Label x={DX(1)} y={625} size={50} color={VIO} start={L(4, 0.3)}>2</Label>
        <Label x={DX(2)} y={625} size={50} color={VIO} start={L(4, 0.5)}>4</Label>
        <Label x={960} y={565} size={44} color={C.muted} start={L(4, 0.2)} end={L(5)}>the two places between leave 2 and 4</Label>
    </>
  );
  return (
    <>
      <Chip x={960} y={170} center start={L(0, 0.2)} end={L(1)} color={GRN} size={64}>winner = leaves 1</Chip>
      <Win from={0} to={L(1)}><Dots /></Win>
      <Win from={L(3)} to={L(5)}><Dots /></Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={960} y={250} center start={L(1, 0.15)} tex={T`\times 2 \times 2 \times 2 = \times 8`} size={80} />
        <Eq x={960} y={420} center start={L(1, 0.65)} tex={T`8 = 7 + 1`} size={84} color={GRN} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Eq x={960} y={190} center start={L(2, 0.1)} tex={T`8n = 7n + n`} size={80} />
        {Array.from({ length: 8 }, (_, k) => (
          <div key={k} style={{ position: 'absolute', left: 300 + k * 150, top: 380 + (k < 7 ? 170 * slide : 0), opacity: k < 7 ? 1 - 0.6 * slide : 1 }}>
            <Tile x={0} y={0} w={140} h={110} t="n" size={56} start={L(2, 0.15 + 0.03 * k)} st={k < 7 ? 'n' : 'v'} />
          </div>
        ))}
        <Label x={825} y={690} size={52} color={C.muted} start={L(2, 0.55)}>7n: a multiple of 7, set aside</Label>
        <Label x={1420} y={305} size={52} color={VIO} start={L(2, 0.8)}>n is left</Label>
      </Win>
      <Win from={L(5)} to={L(7)}>
        {[1, 4, 7, '…', 97, 100].map((v, i) => (
          <React.Fragment key={i}>
            {v === '…' ? <Label x={300 + i * 260} y={250} size={70} start={L(5, 0.1 + 0.08 * i)}>…</Label>
              : <Tile x={300 + i * 260 - 70} y={230} w={140} h={110} t={v} size={56} st="g" start={L(5, 0.1 + 0.08 * i)} />}
            {i < 5 && <Label x={300 + i * 260 + 130} y={246} size={48} color={C.muted} start={L(5, 0.18 + 0.08 * i)}>+3</Label>}
          </React.Fragment>
        ))}
        <Eq x={960} y={430} center start={L(5, 0.55)} tex={T`99 \div 3 = 33`} size={72} />
        <Label x={960} y={540} size={48} color={C.muted} start={L(5, 0.55)}>99 places = 33 hops of 3</Label>
        <Eq x={960} y={650} center start={L(6, 0.3)} tex={T`1 + 33 = 34`} size={80} color={GRN} />
      </Win>
      <Win from={L(7)} to={INF}>
        <Card x={360} y={230} w={1200} h={420} start={L(7, 0.05)} color={VIO} />
        <Label x={960} y={290} size={64} weight={900} start={L(7, 0.2)}>Use hops when</Label>
        <Label x={960} y={410} size={72} weight={900} color={GRN} start={L(7, 0.45)}>winners are evenly spaced</Label>
        {[0, 1, 2, 3].map((k) => <Tile key={k} x={560 + k * 220} y={530} w={90} h={90} t="" st="g" start={L(7, 0.6 + 0.06 * k)} />)}
      </Win>
    </>
  );
};

// ---------- traps ----------
const SPEC_A: Item[] = [[1, 2, 3], '…', [94, 95, 96], [97], [98], [99], [100]];
const SPEC_D: Item[] = [[1, 2, 3], '…', [97, 98, 99], [100], '|', [101, 102, 103]];
const SPEC_E: Item[] = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('B  33', L(0, 0.05), L(1))}
      {hdr('A  32', L(1, 0.05), L(2))}
      {hdr('D  35', L(2, 0.05), L(3))}
      {hdr('E  50', L(3, 0.05), INF)}
      <Win from={L(0)} to={L(1)}>
        <PlaceRow spec={FULL} y={330} start={L(0, 0.05)} green={gr([1, 4, 7, 97], L(0, 0.15), 6)} />
        <Eq x={172} y={520} start={L(0, 0.3)} tex={T`33 \times 3 = 99`} size={64} />
        <PlaceRow spec={[[100]]} y={330} cx={placeX(FULL, 960, 100)} start={L(0, 0.55)} grey={[100]} outline={RED} />
        <Label x={placeX(FULL, 960, 100) - 50} y={460} size={44} color={RED} start={L(0, 0.7)}>forgotten!</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <PlaceRow spec={SPEC_A} y={330} start={L(1, 0.05)} green={{ ...gr([1], L(1, 0.1)), ...gr([97], L(1, 0.75)), ...gr([100], L(1, 0.85)) }} />
        <Eq x={172} y={520} start={L(1, 0.3)} tex={T`32 \times 3 = 96`} size={64} />
        <Label x={placeX(SPEC_A, 960, 96)} y={460} size={44} color={C.muted} start={L(1, 0.45)}>ends at 96</Label>
        <Label x={960} y={640} size={52} weight={900} color={GRN} start={L(1, 0.85)}>two more winners after 96</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <PlaceRow spec={SPEC_D} y={330} start={L(2, 0.05)} green={gr([1, 97, 100], L(2, 0.1), 8)} red={[103]} />
        <Label x={placeX(SPEC_D, 960, 100) + 105} y={495} size={44} color={RED} start={L(2, 0.5)}>the end</Label>
        <Label x={placeX(SPEC_D, 960, 103)} y={495} size={44} color={RED} start={L(2, 0.65)}>35th winner</Label>
        <Eq x={172} y={600} start={L(2, 0.55)} tex={T`103 > 100`} size={64} color={RED} />
      </Win>
      <Win from={L(3)} to={INF}>
        <PlaceRow spec={SPEC_E} y={330} start={L(3, 0.05)} green={gr([1, 4, 7], L(3, 0.5), 10)} />
        <Label x={1640} y={345} size={80} start={L(3, 0.15)}>½ ?</Label>
        <Strike x={1570} y={385} w={150} start={L(3, 0.3)} />
        <Label x={960} y={620} size={56} weight={900} color={GRN} start={L(3, 0.65)}>one tile in three</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileRow vals={[1, 3, 9, 27, '…']} cx={960} y={330} tw={170} gap={90} start={at(scene, 0, 0.2)} step={9} arrow="×3" arrowAt={at(scene, 0, 0.3)} arrowStep={9} size={70} />
    <Chip x={600} y={640} center start={at(scene, 1, 0.2)} color={VIO} size={56}>first 50 numbers</Chip>
    <Chip x={1280} y={640} center start={at(scene, 1, 0.5)} color={GRN} soft size={56}>÷ 13 leaves 1</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <TileRow vals={[1, 3, 9, 27, '…']} cx={700} y={290} tw={130} gap={80} start={0} step={3} arrow="×3" arrowAt={0} arrowStep={3} size={56} />
    <div style={{ position: 'absolute', left: 60, top: 520, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Each number is triple the one before. How many of the first 50 numbers leave a remainder of 1 when divided by 13?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const vals = [1, 3, 9, 27];
  const rs = [1, 3, 9, 1];
  const rStart = [L(0, 0.55), L(0, 0.7), L(0, 0.85), L(1, 0.45)];
  return (
    <>
      <Win from={0} to={L(2)}>
        {vals.map((v, i) => <Tile key={v} x={330 + i * 250} y={190} w={190} h={140} t={v} size={64} start={L(0, 0.1 + 0.1 * i)} />)}
        <Label x={160} y={395} size={48} color={C.muted} start={L(0, 0.5)}>÷ 13 leaves</Label>
        {rs.map((v, i) => <Tile key={i} x={330 + i * 250} y={360} w={190} h={120} t={v} size={64} st={v === 1 ? 'g' : 'v'} start={rStart[i]} />)}
        <Eq x={960} y={560} center start={L(1, 0.15)} tex={T`27 = 2 \times 13 + 1`} size={76} />
        <Chip x={960} y={700} center start={L(1, 0.65)} color={GRN} size={56}>starts over: 1, 3, 9, …</Chip>
      </Win>
      <Win from={L(2)} to={INF}>
        <Eq x={960} y={200} center start={L(2, 0.1)} tex={T`16 \times 3 = 48`} size={78} />
        <Label x={960} y={320} size={52} color={C.muted} start={L(2, 0.6)}>2 places left: 49 and 50</Label>
        {[49, 50].map((p, i) => (
          <React.Fragment key={p}>
            <Tile x={640 + i * 400} y={410} w={200} h={110} t={p} size={60} start={L(3, 0.05 + 0.1 * i)} />
            <Tile x={640 + i * 400} y={540} w={200} h={110} t={i ? 3 : 1} size={60} st={i ? 'v' : 'g'} start={L(3, 0.2 + 0.15 * i)} />
          </React.Fragment>
        ))}
        <Label x={440} y={575} size={40} color={C.muted} start={L(3, 0.2)}>leaves</Label>
        <Eq x={960} y={700} center start={L(3, 0.6)} end={end} tex={T`16 + 1 = ?`} size={72} />
        <Eq x={960} y={700} center start={end} tex={T`16 + 1 = 17`} size={72} color={GRN} />
      </Win>
      {f >= end && <Confetti x={1640} y={560} start={end} seed={7} />}
      <Badge x={1640} y={560} value="17" start={end} />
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
        <Wheel start={L(0, 0.05)} arrows={[L(0, 0.2), L(0, 0.35), L(0, 0.5)]} />
        <Label x={1560} y={400} w={520} size={54} weight={900} start={L(0, 0.3)}>write the remainders until they repeat</Label>
      </Win>
      <Win from={L(1)} to={INF}>
        <PlaceRow spec={FULL} y={290} start={L(1, 0.05)} green={gr([1, 4, 7, 97, 100], L(1, 0.2), 8)} />
        <Label x={960} y={520} size={60} weight={900} start={L(1, 0.55)}>count the full groups</Label>
        <Label x={960} y={630} size={60} weight={900} color={GRN} start={L(1, 0.75)}>then check the places left</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.6)} text="Keep doubling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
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

// YouTube thumbnail (`<slug>-thumb`): the doubling tiles and a "÷ 7" stamp. No remainders, no groups, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Doubling', <span key="u" style={{ color: RED }}>Forever?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {[1, 2, 4, 8, 16].map((v, i) => (
          <React.Fragment key={v}>
            <div style={{ width: 84, height: 120, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, background: NEU, color: C.ink, border: '6px solid #cfd4e2' }}>{v}</div>
            {i < 4 && <div style={{ fontSize: 30, fontWeight: 900, color: C.muted }}>×2</div>}
          </React.Fragment>
        ))}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)', whiteSpace: 'nowrap' }}>÷ 7</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
