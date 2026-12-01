import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-binary-score-function';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // win step: x2, +1 point
const VIO = C.violet; // lose step: x2+1, -1 point
const RED = C.red; // traps only
const OK = C.green;
const GREY = '#9aa3b5';
const tG = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const tV = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const tOK = T`\;\textcolor{#21c45d}{\checkmark}`;

// ---------- building blocks ----------
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), ...style }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

type Part = [string, number];
/** KaTeX parts on one baseline, each appearing at its own frame. Centered on x unless `left`. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; left?: boolean; end?: number }> = ({ x, y, parts, size = 64, left = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${left ? '0' : '-50%'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};

const NodeC: React.FC<{ x: number; y: number; n: number | string; start: number; end?: number; s?: number; ring?: string; fill?: string }> = ({ x, y, n, start, end = INF, s = 1, ring, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const wide = String(n).length >= 3;
  const r = (wide ? 60 : 54) * s;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: fill, border: `${ring ? 7 : 4}px solid ${ring ?? C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: (wide ? 52 : 56) * s, fontWeight: 900, color: C.ink, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {n}
    </div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number; r?: number; pulse?: number; dur?: number }> = ({
  x1, y1, x2, y2, color, start, end = INF, r = 54, pulse = INF, dur = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const sx = x1 + ux * (r + 4), sy = y1 + uy * (r + 4);
  const fx = x2 - ux * (r + 6), fy = y2 - uy * (r + 6);
  const p = ease(f, start, dur);
  const ex = sx + (fx - sx) * p, ey = sy + (fy - sy) * p;
  const bump = f >= pulse && f < pulse + 24 ? Math.sin(((f - pulse) / 24) * Math.PI) : 0;
  const w = 8 + bump * 8;
  const hs = 26 + bump * 8;
  const nx = -uy, ny = ux;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={sx} y1={sy} x2={ex - ux * hs * 0.6} y2={ey - uy * hs * 0.6} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.15 && <polygon points={`${ex},${ey} ${ex - ux * hs + nx * hs * 0.55},${ey - uy * hs + ny * hs * 0.55} ${ex - ux * hs - nx * hs * 0.55},${ey - uy * hs - ny * hs * 0.55}`} fill={color} />}
    </svg>
  );
};

/** W (green) / L (purple) tile, centered on (x, y). `dim`: [replay starts, lights up] dims it in between. */
const StepTile: React.FC<{ x: number; y: number; k: string; start: number; size?: number; dim?: [number, number]; end?: number }> = ({ x, y, k, start, size = 90, dim, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let o = 1, sc = pop(f, start);
  if (dim) {
    if (f >= dim[0] && f < dim[1]) o = 0.28;
    if (f >= dim[1]) sc = 1 + 0.25 * Math.max(0, Math.sin(Math.min(1, (f - dim[1]) / 14) * Math.PI));
  }
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size * 0.22, background: k === 'W' ? GRN : VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${sc})`, opacity: o * ease(f, start, 6), boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
      {k}
    </div>
  );
};

/** Binary digit tile: lead = grey 1, 0 = green (win), 1 = purple (lose). */
const DigitTile: React.FC<{ x: number; y: number; d: string; start: number; lead?: boolean; w?: number; h?: number; end?: number }> = ({ x, y, d, start, lead = false, w = 100, h = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = lead ? GREY : d === '0' ? GRN : VIO;
  const bg = lead ? '#eceef3' : d === '0' ? '#dcf7ee' : '#ece8ff';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: bg, border: `6px solid ${col}`, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: h * 0.62, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {d}
    </div>
  );
};

/** A row of binary digits ("1" first = leading). Returns tiles centered on cx. */
const Digits: React.FC<{ cx: number; y: number; bits: string; starts: number[]; w?: number; h?: number; gap?: number; end?: number }> = ({ cx, y, bits, starts, w = 100, h = 120, gap = 10, end = INF }) => {
  const n = bits.length, step = w + gap, x0 = cx - ((n - 1) * step) / 2;
  return (
    <>
      {bits.split('').map((d, i) => (
        <DigitTile key={i} x={x0 + i * step} y={y} d={d} lead={i === 0} start={starts[i]} w={w} h={h} end={end} />
      ))}
    </>
  );
};

const Badge: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; children: React.ReactNode; radius?: number }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', radius = 30, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: radius, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', fontWeight: 900 }}>
      {children}
    </div>
  );
};

// ---------- board (intro, question, asked) ----------
const Board: React.FC<{ cx: number; cy: number; s?: number; chips?: boolean; pulseG?: number; pulseP?: number; two?: number; three?: number; start?: number }> = ({ cx, cy, s = 1, chips = true, pulseG = INF, pulseP = INF, two = INF, three = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const dx = 240 * s, dy = 260 * s, r = 54 * s;
  const n1: [number, number] = [cx, cy], n2: [number, number] = [cx - dx, cy + dy], n3: [number, number] = [cx + dx, cy + dy];
  const pill = (x: number, y: number, txt: string, key: string, st: number) => (
    f >= st ? (
      <div key={key} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, st)})`, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{txt}</div>
    ) : null
  );
  return (
    <>
      <Arrow x1={n1[0]} y1={n1[1]} x2={n2[0]} y2={n2[1]} color={GRN} start={start} r={r} pulse={pulseG} />
      <Arrow x1={n1[0]} y1={n1[1]} x2={n3[0]} y2={n3[1]} color={VIO} start={start} r={r} pulse={pulseP} />
      <NodeC x={n1[0]} y={n1[1]} n={1} start={start} s={s} />
      <NodeC x={n2[0]} y={n2[1]} n={2} start={start} s={s} />
      <NodeC x={n3[0]} y={n3[1]} n={3} start={start} s={s} />
      {chips && (
        <>
          <Chip x={(n1[0] + n2[0]) / 2 - 190 * s} y={(n1[1] + n2[1]) / 2} start={start + 4} color={GRN} size={52}>×2 +1</Chip>
          <Chip x={(n1[0] + n3[0]) / 2 + 205 * s} y={(n1[1] + n3[1]) / 2} start={start + 4} color={VIO} size={52}>×2+1 −1</Chip>
          {pill(n1[0], n1[1] - r - 56, 'f = 1', 'a', start + 8)}
          {pill(n2[0], n2[1] + r + 56, f >= two ? 'f = 2' : 'f = ?', 'b', start + 8)}
          {pill(n3[0], n3[1] + r + 56, f >= three ? 'f = 0' : 'f = ?', 'c', start + 8)}
        </>
      )}
    </>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ starts: number[]; marks?: [number, number]; variant?: boolean; y?: number; sz?: number }> = ({ starts, marks = [INF, INF], variant = false, y = 130 }) => {
  const f = useCurrentFrame();
  const row = (i: number, el: React.ReactNode) => (
    <div style={{ ...fadeUp(f, starts[i], 12), whiteSpace: 'nowrap', marginBottom: 6 }}>{el}</div>
  );
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, starts[0], 10) }}>
      {row(0, <Tex tex={T`f(1)=1`} size={62} />)}
      {row(1, <Tex tex={tG(T`f(2n)=f(n)+1`)} size={62} />)}
      {row(2, <Tex tex={tV(T`f(2n+1)=f(n)-1`)} size={62} />)}
      <div style={{ ...fadeUp(f, starts[3], 12), fontSize: 50, fontWeight: 700, lineHeight: 1.45, marginTop: 6 }}>
        {variant ? 'Same f. For how many ' : 'For how many positive integers '}
        <Mark on={marks[0]}><Tex tex={T`n<256`} size={52} /></Mark> {variant ? 'is ' : 'is '}
        <Mark on={marks[1]}><Tex tex={variant ? T`f(n)=0` : T`f(n)=1`} size={52} /></Mark>?
      </div>
    </div>
  );
};

const VALS = ['20', '28', '29', '36', '64'];
const ChoiceRow: React.FC<{ cx: number; y: number; starts: number[]; hl?: { i: number; from: number; to?: number; color: string }; check?: number; size?: number }> = ({ cx, y, starts, hl, check = INF, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {VALS.map((v, i) => {
        const lit = hl && hl.i === i && f >= hl.from && f < (hl.to ?? INF);
        const ok = i === 2 && f >= check;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: ok ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${ok ? OK : lit ? hl!.color : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', color: lit ? hl!.color : C.ink, transform: `scale(${ok ? 1 + 0.12 * Math.max(0, Math.sin(Math.min(1, (f - check) / 16) * Math.PI)) : 1})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            {v}
            {ok && <span style={{ color: OK }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const allAt = (n: number, s = 0) => Array.from({ length: n }, () => s);

// ---------- group cards ----------
const XS = [300, 740, 1180, 1620];
const GroupCards: React.FC<{ y?: number; titles: string[]; counts: string[]; fills: number[]; lit?: boolean[]; color?: string; start?: number }> = ({ y = 700, titles, counts, fills, lit, color = GRN, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {titles.map((t, i) => {
        const on = !lit || lit[i];
        const col = lit ? (on ? color : GREY) : color;
        return (
          <div key={i} style={{ position: 'absolute', left: XS[i] - 190, top: y - 100, width: 380, height: 200, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${col}`, opacity: ease(f, start, 10) * (on ? 1 : 0.4), boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 50, fontWeight: 800, color: col, marginBottom: 4 }}>{t}</div>
            {f >= fills[i] ? (
              <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, color: C.ink, transform: `scale(${pop(f, fills[i])})` }}>{counts[i]}</div>
            ) : (
              <div style={{ width: 120, height: 92, border: `5px dashed ${C.line}`, borderRadius: 18 }} />
            )}
          </div>
        );
      })}
    </>
  );
};

// frame helpers: a count revealed `back` frames before the end of line i (so the spoken number is on screen), chime at the end
const lateCue = (s: Scene, i: number, back: number) => s.lines[i].from + Math.max(2, s.lines[i].frames - back);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  return (
    <>
      <Board cx={960} cy={300} s={1} start={0} pulseG={at(scene, 0, 0.18)} pulseP={at(scene, 0, 0.55)} />
      <Win from={L2} to={INF}>
        <Label x={1560} y={150} start={L2} size={64} style={{ opacity: ease(f, L2, 10) }}>
          <Tex tex={T`n<256,\ f(n)=1\ ?`} size={64} />
        </Label>
      </Win>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <Board cx={1555} cy={250} s={0.75} chips={false} start={0} />
      <QCard starts={[L2 + 4, L3, at(scene, 2, 0.5), L4]} marks={[at(scene, 3, 0.4), at(scene, 3, 0.7)]} />
      <ChoiceRow cx={650} y={680} starts={[0.12, 0.3, 0.46, 0.62, 0.8].map((t) => at(scene, 4, t))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  return (
    <>
      <Board cx={380} cy={300} s={0.8} start={0} two={at(scene, 2, 0.7)} three={at(scene, 3, 0.7)} />
      <SmallToBig start={at(scene, 0, 0.25)} />
      <Win from={L2} to={INF}>
        <Eq x={850} y={290} left parts={[[tG(T`f(2n)=f(n)+1`), at(scene, 1, 0.2)]]} size={56} />
        <Label x={1560} y={296} start={at(scene, 1, 0.3)} size={50} color={GRN} center={false}>doubling: +1</Label>
        <Eq x={850} y={390} left parts={[[tV(T`f(2n+1)=f(n)-1`), at(scene, 1, 0.55)]]} size={56} />
        <Label x={1560} y={396} start={at(scene, 1, 0.65)} size={50} color={VIO} center={false}>plus one: −1</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Eq x={850} y={500} left parts={[[T`2=1\times2\ \Rightarrow\ ` + tG(T`f(2)=1+1=2`), L3 + 6]]} size={52} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={850} y={600} left parts={[[T`3=1\times2+1\ \Rightarrow\ ` + tV(T`f(3)=1-1=0`), L4 + 6]]} size={52} />
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={1180} y={760} start={L5 + 4} color={GRN} soft size={52}>
          <Tex tex={T`n=1,2,\dots,255\ \text{with}\ f(n)=1`} size={52} />
        </Chip>
      </Win>
    </>
  );
};
const SmallToBig: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 850, top: 150, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={T`f(\text{smaller})`} size={56} />
      <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>→</span>
      <Tex tex={T`f(n)`} size={56} />
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard starts={allAt(4)} />
    <ChoiceRow cx={650} y={680} starts={allAt(5)} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: walk the steps ----------
const PX = [260, 620, 980, 1340, 1700];
const PY = 360;
const PN = [1, 2, 5, 11, 22];
const PK = ['W', 'L', 'L', 'W'];

const SolPath: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  // build right to left: node i (0..4) appears, arrow i (between node i and i+1) draws, tile on arrow
  const nodeAt = [at(scene, 3, 0.55), at(scene, 3, 0.05), at(scene, 2, 0.3), at(scene, 1, 0.3), 0];
  const arrAt = [at(scene, 3, 0.5), at(scene, 3, 0.1), at(scene, 2, 0.35), at(scene, 1, 0.35)];
  const rowAt = [L2 + 8, L3 + 8, at(scene, 3, 0.02) + 4, at(scene, 3, 0.5) + 4];
  const rowTex = [T`22=11\times2`, T`11=2\times5+1`, T`5=2\times2+1`, T`2=1\times2`];
  const rowCol = [GRN, VIO, VIO, GRN];
  const lit = [at(scene, 4, 0.22), at(scene, 4, 0.45), at(scene, 4, 0.65), at(scene, 4, 0.85)];
  const chip = [at(scene, 5, 0.1), at(scene, 5, 0.3), at(scene, 5, 0.45), at(scene, 5, 0.58), at(scene, 5, 0.72)];
  const chipV = ['1', '2', '1', '0', '1'];
  const dotP = ease(f, L5 + 4, Math.max(10, L6 - L5 - 14));
  const dotX = PX[0] + (PX[4] - PX[0]) * dotP;
  return (
    <>
      {PX.slice(0, 4).map((x, i) => (
        <Arrow key={`a${i}`} x1={x} y1={PY} x2={PX[i + 1]} y2={PY} color={PK[i] === 'W' ? GRN : VIO} start={arrAt[i]} />
      ))}
      {PX.map((x, i) => (
        <NodeC key={`n${i}`} x={x} y={PY} n={PN[i]} start={nodeAt[i]} ring={f >= chip[4] && i === 4 ? OK : undefined} />
      ))}
      {PX.slice(0, 4).map((x, i) => (
        <StepTile key={`t${i}`} x={(x + PX[i + 1]) / 2} y={PY} k={PK[i]} start={arrAt[i] + 8} dim={[L5, lit[i]]} />
      ))}
      {PX.slice(0, 4).map((x, i) => (
        <Label key={`l${i}`} x={(x + PX[i + 1]) / 2} y={PY + 52} start={arrAt[i] + 12} size={46} color={PK[i] === 'W' ? GRN : VIO}>
          {PK[i] === 'W' ? '×2' : '×2+1'}
        </Label>
      ))}
      <Win from={L2} to={L5}>
        {rowTex.map((t, i) => (
          <Eq key={i} x={200} y={500 + i * 82} left parts={[[tex(t, rowCol[i]), rowAt[i]]]} size={62} />
        ))}
      </Win>
      {/* L5: a dot walks forwards */}
      {f >= L5 + 4 && f < L6 && (
        <div style={{ position: 'absolute', left: dotX - 18, top: PY - 118, width: 36, height: 36, borderRadius: '50%', background: C.amber, boxShadow: '0 4px 12px rgba(245,159,10,0.5)' }} />
      )}
      {/* L6: score chips */}
      {PX.map((x, i) => (
        <Chip key={`c${i}`} x={x} y={PY + 150} start={chip[i]} color={i === 4 ? OK : C.ink} soft={i !== 4} size={48}>
          {i === 4 && f >= chip[4] ? 'f(22)=1' : chipV[i]}
        </Chip>
      ))}
      <Eq x={960} y={560} end={L7} parts={[[T`1`, chip[0]], [tG(T`+1`), chip[1]], [tV(T`-1`), chip[2]], [tV(T`-1`), chip[3]], [tG(T`+1`), chip[4]], [T`=1`, chip[4] + 8]]} size={72} />
      {/* L7: halving */}
      <Eq x={960} y={650} parts={[[T`22\to11\to5\to2\to1`, L7 + 14]]} size={70} />
      <Label x={960} y={750} start={L7 + 30} size={50} color={C.muted}>halve it, drop any remainder</Label>
    </>
  );
};
const tex = (t: string, col: string) => (col === GRN ? tG(t) : col === VIO ? tV(t) : t);

// ---------- solution 1: the rule ----------
const CHAIN = [1, 3, 7, 15, 31, 63, 127, 255];
const SolRule: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const cx = (i: number) => 170 + i * 225;
  const ct = (i: number) => at(scene, 4, 0.12 + i * 0.095);
  return (
    <>
      <Win from={0} to={L4}>
        <Eq x={960} y={150} parts={[[T`f(n)=1+` + tG(T`\text{wins}`) + T`-` + tV(T`\text{losses}`), 4]]} size={80} />
      </Win>
      <Win from={L2} to={L4}>
        <Label x={100} y={340} start={L2} size={54} color={GRN} center={false}>wins</Label>
        <Label x={100} y={430} start={L2} size={54} color={VIO} center={false}>losses</Label>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i}>
            <StepTile x={400 + i * 72} y={366} k="W" size={60} start={L2 + 6 + i * 3} />
            <StepTile x={400 + i * 72} y={456} k="L" size={60} start={L2 + 8 + i * 3} />
          </div>
        ))}
        <Eq x={860} y={360} left parts={[[T`\text{wins}=\text{losses}\ \Rightarrow\ f(n)=1`, at(scene, 1, 0.35)]]} size={62} />
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={600} parts={[[T`\text{steps}=\text{wins}+\text{losses}=\text{even}`, at(scene, 2, 0.4)]]} size={64} />
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={240} parts={[[T`n\ \to\ 2n\ \ \text{or}\ \ 2n+1`, L4 + 8]]} size={84} />
        <Chip x={960} y={470} start={at(scene, 3, 0.5)} color={C.amber} size={64}>each step is at least ×2</Chip>
      </Win>
      <Win from={L5} to={L7}>
        <Label x={960} y={190} start={L5 + 6} size={56} color={VIO}>seven lose steps in a row</Label>
        {CHAIN.slice(0, 7).map((x, i) => (
          <Arrow key={`ca${i}`} x1={cx(i)} y1={360} x2={cx(i + 1)} y2={360} color={VIO} start={ct(i + 1) - 4} r={i + 1 === 7 ? 60 : 54} />
        ))}
        {CHAIN.map((n, i) => (
          <NodeC key={`cn${i}`} x={cx(i)} y={360} n={n} start={i === 0 ? L5 + 4 : ct(i)} ring={i === 7 && f >= ct(7) + 6 ? OK : undefined} />
        ))}
        <Chip x={cx(7)} y={500} start={ct(7) + 8} color={OK} soft size={48}>✓ &lt; 256</Chip>
      </Win>
      <Win from={L6} to={L7}>
        <Badge x={960} y={620} w={900} h={130} start={L6 + 10} color={RED}>
          <Tex tex={T`8\text{ steps}\ \ge\ 2^8=256`} size={64} />
        </Badge>
        <Label x={1500} y={725} start={at(scene, 5, 0.45)} size={52} color={RED}>too big</Label>
        <Chip x={620} y={760} start={at(scene, 5, 0.65)} color={GRN} size={56}>at most 7 steps</Chip>
      </Win>
      <GroupCards titles={['0 steps', '2 steps', '4 steps', '6 steps']} counts={['', '', '', '']} fills={[INF, INF, INF, INF]} start={L7 + 4} />
      <Label x={960} y={340} start={L7 + 14} size={64}>balanced paths have an even number of steps</Label>
    </>
  );
};

// ---------- solution 1: counting ----------
const CSTR = ['WWLL', 'WLWL', 'WLLW', 'LWWL', 'LWLW', 'LLWW'];
const CNUM = [19, 21, 22, 25, 26, 28];
const StrRow: React.FC<{ cx: number; y: number; s: string; start: number; size?: number; end?: number }> = ({ cx, y, s, start, size = 72, end = INF }) => (
  <>
    {s.split('').map((k, i) => (
      <StepTile key={i} x={cx + (i - (s.length - 1) / 2) * (size + 8)} y={y} k={k} size={size} start={start + i * 2} end={end} />
    ))}
  </>
);
const SolCount: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const fills = [at(scene, 0, 0.7), at(scene, 1, 0.88), at(scene, 2, 0.85), at(scene, 5, 0.85)];
  const gx = [400, 960, 1520];
  const sumAt = lateCue(scene, 6, 52);
  const endAt = lateCue(scene, 6, 14);
  return (
    <>
      <GroupCards titles={['0 steps', '2 steps', '4 steps', '6 steps']} counts={['1', '2', '6', '20']} fills={fills} start={0} />
      <Win from={0} to={L2}>
        <NodeC x={300} y={380} n={1} start={4} />
        <Label x={760} y={354} start={at(scene, 0, 0.35)} size={64} center={false}>
          <Tex tex={T`n=1`} size={72} />
        </Label>
      </Win>
      <Win from={L2} to={L3}>
        {/* W L : 1 -> 2 -> 5 ; L W : 1 -> 3 -> 6 */}
        {[0, 1].map((p) => {
          const xs = p === 0 ? [300, 560, 820] : [1100, 1360, 1620];
          const ks = p === 0 ? ['W', 'L'] : ['L', 'W'];
          const ns = p === 0 ? [1, 2, 5] : [1, 3, 6];
          const st = at(scene, 1, 0.38 + p * 0.3);
          return (
            <div key={p}>
              {[0, 1].map((i) => (
                <Arrow key={i} x1={xs[i]} y1={330} x2={xs[i + 1]} y2={330} color={ks[i] === 'W' ? GRN : VIO} start={st + i * 8} />
              ))}
              {xs.map((x, i) => (
                <NodeC key={i} x={x} y={330} n={ns[i]} start={st + i * 8 - 2} />
              ))}
              {[0, 1].map((i) => (
                <StepTile key={`t${i}`} x={(xs[i] + xs[i + 1]) / 2} y={330} k={ks[i]} size={70} start={st + i * 8 + 6} />
              ))}
            </div>
          );
        })}
      </Win>
      <Win from={L3} to={L5}>
        {CSTR.map((s, i) => {
          const cx = gx[i % 3], y = i < 3 ? 190 : 400;
          return (
            <div key={i}>
              <StrRow cx={cx} y={y} s={s} start={at(scene, 2, 0.3 + i * 0.09)} />
              <Label x={cx} y={y + 52} start={at(scene, 3, 0.22 + i * 0.12)} size={60} color={CNUM[i] === 22 && f >= at(scene, 3, 0.22 + 2 * 0.12) ? GRN : C.ink} style={{ fontWeight: 900 }}>
                {CNUM[i]}
              </Label>
              {CNUM[i] === 22 && f >= at(scene, 3, 0.22 + 2 * 0.12) + 10 && (
                <div style={{ position: 'absolute', left: cx - 62, top: y + 44, width: 124, height: 80, border: `6px solid ${GRN}`, borderRadius: 40, boxSizing: 'border-box' }} />
              )}
            </div>
          );
        })}
      </Win>
      <Win from={L5} to={L6}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 960 + (i - 2.5) * 130;
          const filled = [0, 2, 4].indexOf(i);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x - 50, top: 250, width: 100, height: 100, boxSizing: 'border-box', border: `5px dashed ${C.line}`, borderRadius: 22 }} />
              {filled >= 0 && <StepTile x={x} y={300} k="W" size={100} start={at(scene, 4, 0.5 + filled * 0.14)} />}
            </div>
          );
        })}
        <Label x={960} y={400} start={at(scene, 4, 0.2)} size={56}>choose 3 of the 6 spots for the wins</Label>
      </Win>
      <Win from={L6} to={L7}>
        <Eq x={960} y={190} parts={[[T`\dfrac{6\times5\times4}{3\times2\times1}`, L6 + 8], [T`=20`, fills[3] - 2]]} size={84} />
      </Win>
      <Win from={L7} to={INF}>
        <Eq x={560} y={170} parts={[[T`1+2+6+20`, L7 + 6], [T`=29`, sumAt]]} size={90} />
        <ChoiceRow cx={960} y={400} starts={allAt(5, L7 + 10)} check={endAt} size={56} />
        <Confetti x={1500} y={230} start={endAt} seed={29} />
      </Win>
      <Chime start={endAt} />
    </>
  );
};

// ---------- solution 2: base two ----------
const Sol2: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7, L8, L9, L10] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => at(scene, i));
  const f = useCurrentFrame();
  // slide helper: tile slides in from the right over 18 frames
  const slide = (start: number) => (1 - ease(f, start, 18)) * 90;
  const TX = (i: number) => 790 + i * 110;
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={340} start={4} size={140} color={VIO}>base 2</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Eq x={100} y={180} left parts={[[T`5=`, L2 + 4]]} size={72} />
        <Digits cx={TX(1)} y={225} bits="101" starts={[L2 + 8, L2 + 12, L2 + 16]} />
        <Label x={TX(3) - 20} y={236} start={L2 + 16} size={40} color={C.muted} center={false}>two</Label>
        <Eq x={100} y={340} left parts={[[T`5\times2=10=`, at(scene, 1, 0.3)]]} size={72} />
        <Digits cx={TX(1)} y={385} bits="101" starts={[at(scene, 1, 0.3), at(scene, 1, 0.3), at(scene, 1, 0.3)]} />
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${slide(at(scene, 1, 0.45))}px)` }}>
          <DigitTile x={TX(3)} y={385} d="0" start={at(scene, 1, 0.45)} />
        </div>
        <Label x={TX(4) + 10} y={396} start={at(scene, 1, 0.45)} size={40} color={C.muted} center={false}>two</Label>
        <Chip x={1600} y={385} start={at(scene, 1, 0.65)} color={C.amber} soft size={52}>
          <Tex tex={T`37\times10=37` + tG(T`0`)} size={52} />
        </Chip>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={100} y={500} left parts={[[T`5\times2+1=11=`, L3 + 4]]} size={62} />
        <Digits cx={TX(1)} y={545} bits="101" starts={[L3 + 8, L3 + 8, L3 + 8]} />
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${slide(at(scene, 2, 0.3))}px)` }}>
          <DigitTile x={TX(3)} y={545} d="1" start={at(scene, 2, 0.3)} />
        </div>
        <Label x={TX(4) + 10} y={556} start={at(scene, 2, 0.3)} size={40} color={C.muted} center={false}>two</Label>
      </Win>
      {/* L4-L5: 22 = 10110 */}
      <Win from={L4} to={L6}>
        <Eq x={430} y={500} left parts={[[T`22=`, L4 + 4]]} size={80} />
        <Digits cx={960} y={560} bits="10110" starts={[0.28, 0.36, 0.44, 0.52, 0.6].map((t) => at(scene, 3, t))} gap={10} />
        <Label x={960 + 55} y={650} start={at(scene, 3, 0.78)} size={46} color={C.muted}>after the leading 1</Label>
        <div style={{ position: 'absolute', left: 960 - 275 + 110 - 4, top: 624, width: 440 + 16, height: 10, borderRadius: 6, background: C.line, opacity: ease(f, at(scene, 3, 0.78), 8) }} />
      </Win>
      <Win from={L5} to={L6}>
        {PX.slice(0, 4).map((_, i) => {
          const sx = 360 + i * 300;
          return <Arrow key={i} x1={sx} y1={250} x2={sx + 300} y2={250} color={PK[i] === 'W' ? GRN : VIO} start={L5 + 2} />;
        })}
        {[0, 1, 2, 3, 4].map((i) => (
          <NodeC key={i} x={360 + i * 300} y={250} n={PN[i]} start={L5 + 2} />
        ))}
        {PK.map((k, i) => (
          <StepTile key={i} x={510 + i * 300} y={250} k={k} start={L5 + 6} />
        ))}
        {/* connectors letter -> digit */}
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          {PK.map((k, i) => {
            const t0 = at(scene, 4, 0.14 + i * 0.12);
            const p = ease(f, t0, 12);
            const x1 = 510 + i * 300, y1 = 300, x2 = 960 + (i + 1 - 2) * 110, y2 = 500;
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={k === 'W' ? GRN : VIO} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />;
          })}
        </svg>
        <Chip x={560} y={760} start={at(scene, 4, 0.62)} color={GRN} size={52}>0 = win</Chip>
        <Chip x={1100} y={760} start={at(scene, 4, 0.78)} color={VIO} size={52}>1 = lose</Chip>
      </Win>
      <Win from={L6} to={L7}>
        <Eq x={960} y={200} parts={[[T`f(n)=1\ \iff`, L6 + 6]]} size={92} />
        <Label x={960} y={350} start={at(scene, 5, 0.3)} size={56}>after the leading 1, the digits have</Label>
        <Eq x={960} y={450} parts={[[tG(T`\#\,0\text{s}`) + T`\ =\ ` + tV(T`\#\,1\text{s}`), at(scene, 5, 0.55)]]} size={100} />
      </Win>
      <Win from={L7} to={L8}>
        <Eq x={100} y={170} left parts={[[T`256=`, L7 + 4]]} size={72} />
        <Digits cx={760 + 310} y={215} bits="100000000" starts={[0.12, 0.17, 0.22, 0.27, 0.32, 0.37, 0.42, 0.47, 0.52].map((t) => at(scene, 6, t))} w={84} h={104} gap={10} />
        <Eq x={100} y={350} left parts={[[T`255=`, at(scene, 6, 0.55)]]} size={72} />
        <Digits cx={760 + 273} y={395} bits="11111111" starts={[0.56, 0.6, 0.64, 0.68, 0.72, 0.76, 0.8, 0.84].map((t) => at(scene, 6, t))} w={84} h={104} gap={10} />
        <Chip x={960} y={600} start={at(scene, 6, 0.8)} color={VIO} size={64}>at most 8 binary digits</Chip>
      </Win>
      <Win from={L8} to={L9}>
        <Label x={960} y={220} start={L8 + 6} size={72}>after the leading 1: at most 7 digits</Label>
        <Label x={960} y={380} start={at(scene, 7, 0.45)} size={56} color={C.muted}>balanced means an even count</Label>
        {[0, 2, 4, 6].map((n, i) => (
          <Chip key={n} x={560 + i * 280} y={560} start={at(scene, 7, 0.6 + i * 0.1)} color={GRN} soft size={72}>{n}</Chip>
        ))}
      </Win>
      <Win from={L9} to={L10}>
        <PascalBlock scene={scene} />
      </Win>
      <Win from={L10} to={INF}>
        <Badge x={960} y={400} w={1300} h={300} start={L10 + 4} color={VIO} radius={40}>
          <Tex tex={T`2n\ \ \text{and}\ \ 2n+1`} size={96} />
          <div style={{ fontSize: 76, color: VIO, marginTop: 14 }}>→ think base 2</div>
        </Badge>
      </Win>
    </>
  );
};

const BIN = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
};
const PascalBlock: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const L9 = at(scene, 8);
  const vals = [1, 2, 6, 20];
  const labs = ['0 digits', '2 digits', '4 digits', '6 digits'];
  const hiAt = [0.3, 0.42, 0.54, 0.66].map((t) => at(scene, 8, t));
  return (
    <>
      <Label x={960} y={170} start={L9 + 4} size={56} color={C.muted}>middle numbers of Pascal's triangle</Label>
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: 360 + i * 400 - 150, top: 280, width: 300, textAlign: 'center', opacity: ease(f, hiAt[i], 8) }}>
          <div style={{ fontSize: 44, color: C.muted, fontWeight: 800 }}>{labs[i]}</div>
          <div style={{ margin: '12px auto 0', width: 200, height: 150, borderRadius: 40, background: GRN, color: '#fff', fontSize: 100, fontWeight: 900, lineHeight: '150px', transform: `scale(${1 + 0.15 * Math.max(0, Math.sin(Math.min(1, (f - hiAt[i]) / 14) * Math.PI))})` }}>{v}</div>
        </div>
      ))}
      <Eq x={960} y={640} parts={[[T`1+2+6+20`, at(scene, 8, 0.72)], [T`=29`, lateCue(scene, 8, 40)]]} size={96} />
    </>
  );
};

// ---------- traps ----------
const TrapsTop: React.FC<{ scene: Scene }> = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const idx = [0, 1, 3, 4];
  return (
    <>
      {idx.map((ci, k) => (
        <Win key={k} from={L[k] - 2} to={k === 3 ? INF : L[k + 1]}>
          <ChoiceRow cx={960} y={140} starts={allAt(5)} hl={{ i: ci, from: L[k], to: k === 3 ? INF : L[k + 1], color: RED }} check={INF} size={54} />
        </Win>
      ))}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4] = [0, 1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const cnt = ['1', '2', '6', '20'];
  const t = ['0 steps', '2 steps', '4 steps', '6 steps'];
  return (
    <>
      <TrapsTop scene={scene} />
      <Win from={L1} to={L2}>
        <GroupCards y={420} titles={t} counts={cnt} fills={allAt(4, L1 + 4)} lit={[false, false, false, true]} color={RED} start={L1 + 2} />
        <Label x={960} y={580} start={at(scene, 0, 0.5)} size={60} color={RED}>only the 6-step group: 20</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={960} y={290} parts={[[T`2+6+20=28`.replace('28', tR('28')), L2 + 6]]} size={96} />
        <Badge x={960} y={520} w={760} h={150} start={at(scene, 1, 0.45)} color={OK}>
          <div style={{ fontSize: 56, color: OK }}>0 steps: n = 1</div>
          <div style={{ fontSize: 56 }}>count 1, missed!</div>
        </Badge>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={280} parts={[[T`1+2+6+20=29`, L3 + 6], [T`\neq` + tR('36'), at(scene, 2, 0.3)]]} size={96} />
        <Label x={960} y={480} start={at(scene, 2, 0.55)} size={58} color={RED}>every balanced path is already counted</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Badge x={520} y={490} w={760} h={420} start={L4 + 4} color={RED}>
          <Tex tex={T`2^6=` + tR('64')} size={100} />
          <div style={{ fontSize: 54, marginTop: 14 }}>all 6-step paths</div>
          <div style={{ fontSize: 54, color: RED, marginTop: 10, textDecoration: f >= at(scene, 3, 0.7) ? 'line-through' : 'none' }}>balanced or not</div>
        </Badge>
        <Badge x={1400} y={490} w={560} h={420} start={at(scene, 3, 0.6)} color={OK}>
          <div style={{ fontSize: 54, color: OK }}>balanced</div>
          <div style={{ fontSize: 130, lineHeight: 1.1 }}>20</div>
        </Badge>
      </Win>
    </>
  );
};
const tR = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return <QCard starts={[4, 8, 12, L2 - 6]} variant marks={[L2 + 2, at(scene, 1, 0.5)]} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard starts={allAt(4)} variant />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const fills = [at(scene, 1, 0.8), at(scene, 2, 0.85), at(scene, 3, 0.8), at(scene, 4, 0.9)];
  const end = lateCue(scene, 5, 40);
  const chimeAt = lateCue(scene, 5, 10);
  const sumParts = [at(scene, 5, 0.08), at(scene, 5, 0.2), at(scene, 5, 0.33), at(scene, 5, 0.46)];
  const f = useCurrentFrame();
  return (
    <>
      <GroupCards titles={['1 step', '3 steps', '5 steps', '7 steps']} counts={['1', '3', '10', '35']} fills={fills} start={0} />
      <Win from={0} to={L2}>
        <Eq x={960} y={230} parts={[[tV(T`\text{losses}`) + T`=` + tG(T`\text{wins}`) + T`+1\ \Rightarrow\ \text{steps odd}`, 6]]} size={72} />
      </Win>
      <Win from={L2} to={L3}>
        <Arrow x1={700} y1={330} x2={1220} y2={330} color={VIO} start={at(scene, 1, 0.3)} />
        <NodeC x={700} y={330} n={1} start={at(scene, 1, 0.25)} />
        <NodeC x={1220} y={330} n={3} start={at(scene, 1, 0.5)} />
        <StepTile x={960} y={330} k="L" start={at(scene, 1, 0.35)} />
      </Win>
      <Win from={L3} to={L4}>
        {['WLL', 'LWL', 'LLW'].map((s, i) => {
          const cx = [400, 960, 1520][i];
          return (
            <div key={s}>
              <StrRow cx={cx} y={250} s={s} start={at(scene, 2, 0.3 + i * 0.12)} size={86} />
              <Label x={cx} y={315} start={at(scene, 2, 0.5 + i * 0.12)} size={64} style={{ fontWeight: 900 }} color={i === 0 ? GRN : C.ink}>{[11, 13, 14][i]}</Label>
            </div>
          );
        })}
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={200} parts={[[T`\dfrac{5\times4}{2\times1}`, L4 + 6], [T`=10`, fills[2] - 2]]} size={92} />
      </Win>
      <Win from={L5} to={L6}>
        <Eq x={960} y={170} parts={[[T`\dfrac{7\times6\times5}{6}`, L5 + 6], [T`=35`, fills[3] - 2]]} size={92} />
        <Label x={960} y={420} start={at(scene, 4, 0.55)} size={54} color={C.muted}>
          <Tex tex={T`3\times2\times1=6`} size={54} />
        </Label>
      </Win>
      <Win from={L6} to={INF}>
        <Eq x={560} y={230} left parts={[[T`1+`, sumParts[0]], [T`3+`, sumParts[1]], [T`10+`, sumParts[2]], [T`35`, sumParts[3]], [T`=49`, end]]} size={88} />
        <Confetti x={1600} y={330} start={end} seed={49} />
        {f >= end && (
          <div style={{ position: 'absolute', left: 1480, top: 210, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, end)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            49
          </div>
        )}
      </Win>
      <Chime start={chimeAt} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const [L1, L2, L3] = [0, 1, 2].map((i) => at(scene, i));
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L2}>
        <Chip x={500} y={200} start={at(scene, 0, 0.25)} color={GRN} size={72}>×2</Chip>
        <Label x={760} y={160} start={at(scene, 0, 0.28)} size={72} center={false}>→ append a </Label>
        <DigitTile x={1230} y={200} d="0" start={at(scene, 0, 0.3)} w={90} h={110} />
        <Chip x={500} y={390} start={at(scene, 0, 0.5)} color={VIO} size={72}>×2+1</Chip>
        <Label x={760} y={350} start={at(scene, 0, 0.53)} size={72} center={false}>→ append a </Label>
        <DigitTile x={1230} y={390} d="1" start={at(scene, 0, 0.55)} w={90} h={110} />
        <Eq x={400} y={540} left parts={[[T`22=`, at(scene, 0, 0.75)]]} size={64} />
        <Digits cx={960} y={585} bits="10110" starts={[0.76, 0.79, 0.82, 0.85, 0.88].map((t) => at(scene, 0, t))} w={80} h={96} gap={10} />
      </Win>
      <Win from={L2} to={L3 + 400}>
        {['number', 'path', 'count the paths'].map((t, i) => {
          const xs = [360, 940, 1560];
          const cols = [C.ink, VIO, GRN];
          return (
            <div key={t}>
              <Badge x={xs[i]} y={400} w={i === 2 ? 580 : 380} h={150} start={at(scene, 1, 0.1 + i * 0.25)} color={cols[i]} radius={36}>
                <div style={{ fontSize: 58, color: cols[i] }}>{t}</div>
              </Badge>
              {i < 2 && <Label x={i === 0 ? 650 : 1200} y={360} start={at(scene, 1, 0.2 + i * 0.25)} size={80} color={C.muted}>→</Label>}
            </div>
          );
        })}
        <div style={{ display: 'none' }}>{f}</div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-path': SolPath,
  'sol1-rule': SolRule,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the doubling tree with binary labels. No scores, answer or choices.
const TN: [number, number, number, string][] = [
  [1, 310, 60, '1'],
  [2, 160, 270, '10'],
  [3, 460, 270, '11'],
  [4, 85, 480, '100'],
  [5, 235, 480, '101'],
  [6, 385, 480, '110'],
  [7, 535, 480, '111'],
];
const TE: [number, number, string][] = [[1, 2, GRN], [1, 3, VIO], [2, 4, GRN], [2, 5, VIO], [3, 6, GRN], [3, 7, VIO]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Secretly', <span key="u" style={{ color: VIO }}>Binary?</span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      {TE.map(([a, b, col]) => {
        const A = TN[a - 1], B = TN[b - 1];
        const dx = B[1] - A[1], dy = B[2] - A[2], len = Math.hypot(dx, dy);
        return <line key={`${a}${b}`} x1={A[1] + (dx / len) * 48} y1={A[2] + (dy / len) * 48} x2={B[1] - (dx / len) * 48} y2={B[2] - (dy / len) * 48} stroke={col} strokeWidth={12} strokeLinecap="round" />;
      })}
      {TN.map(([n, x, y, b]) => (
        <g key={n}>
          <circle cx={x} cy={y} r={44} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <text x={x} y={y + 2} fontSize={50} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{n}</text>
          <text x={n < 4 ? x + 56 : x} y={n < 4 ? y + 2 : y + 82} fontSize={40} fontWeight={800} textAnchor={n < 4 ? 'start' : 'middle'} dominantBaseline="middle" fill={n === 1 ? GREY : n % 2 === 0 ? GRN : VIO}>{b}</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
