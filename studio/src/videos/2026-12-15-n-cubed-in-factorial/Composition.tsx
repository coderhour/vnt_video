import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-n-cubed-in-factorial';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';
const ORANGE = '#ff8a1f';
const PURP = '#b4309a'; // the red-purple of 8 and 9
const TEAL = '#14b8c4';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const isPrime = (n: number) => n > 1 && range(Math.floor(Math.sqrt(n)) - 1).every((i) => n % (i + 2) !== 0);
const PRIMES100 = range(100).map((i) => i + 1).filter(isPrime); // 25
const PRIMES50 = PRIMES100.filter((p) => p <= 50); // 15
const DOUBLES = PRIMES100.map((p) => 2 * p).filter((v) => v <= 100); // 15
const SPECIAL = [8, 9, 16, 18, 25, 32, 49, 50, 98];
const ALL100 = range(100).map((i) => i + 1);

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** Fades a whole group out at frame `at`. */
const Gate: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, a, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 44, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Pill with maths or text inside, absolutely placed. */
const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; fill?: boolean; size?: number; children: React.ReactNode; pulseAt?: [number, number] }> = ({ x, y, start, out, color = VIO, fill, size = 56, children, pulseAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const pl = pulseAt ? pulse(f, pulseAt[0], pulseAt[1]) : 0;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${(0.92 + 0.08 * o) * (1 + 0.06 * pl)})`, transformOrigin: 'left center', background: fill ? color : C.card, color: fill ? '#fff' : C.ink, border: `6px solid ${color}`, borderRadius: 26, padding: '6px 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

// ---------- number tiles ----------
const TileBox: React.FC<{ v: number | string; color?: string; ghost?: boolean; h?: number; fs?: number; w?: number; glow?: boolean }> = ({ v, color = VIO, ghost, h = 84, fs = 52, w, glow }) => {
  const ww = w ?? Math.max(h, String(v).length * fs * 0.6 + 34);
  return (
    <div style={{ width: ww, height: h, borderRadius: h * 0.24, background: ghost ? C.card : color, color: ghost ? color : '#fff', border: `5px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, boxShadow: glow ? `0 0 0 8px ${color}55, 0 0 36px ${color}` : '0 4px 12px rgba(30,40,80,0.12)' }}>
      {v}
    </div>
  );
};

/** A tile centred on (cx, cy). `litAt` recolours it from `color0` to `color`; `glowAt` pulses a glow. */
const T: React.FC<{ cx: number; cy: number; v: number | string; start: number; color?: string; color0?: string; litAt?: number; ghost?: boolean; glowAt?: [number, number]; glow?: boolean; h?: number; fs?: number; w?: number }> = ({ cx, cy, v, start, color = VIO, color0 = '#8a91a0', litAt, ghost, glowAt, glow, h = 84, fs = 52, w }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const ww = w ?? Math.max(h, String(v).length * fs * 0.6 + 34);
  const col = litAt === undefined ? color : f >= litAt ? color : color0;
  const g = glowAt ? pulse(f, glowAt[0], glowAt[1]) > 0.3 : false;
  return (
    <div style={{ position: 'absolute', left: cx - ww / 2, top: cy - h / 2, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
      <TileBox v={v} color={col} ghost={ghost && !(litAt !== undefined && f >= litAt)} h={h} fs={fs} w={ww} glow={glow || g} />
    </div>
  );
};

const Badge: React.FC<{ cx: number; cy: number; v: number | string; start: number; color?: string }> = ({ cx, cy, v, start, color = ORANGE }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 36, top: cy - 36, width: 72, height: 72, borderRadius: '50%', background: color, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      {v}
    </div>
  );
};

const Dashed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; children?: React.ReactNode; color?: string }> = ({ x, y, w, h, start, out, children, color = C.muted }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, width: w, height: h, border: `5px dashed ${color}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color, boxSizing: 'border-box' }}>
    {children}
  </Fade>
);

const TeamBox: React.FC<{ x: number; y: number; w: number; color: string; label: string; start: number; out?: number; children: React.ReactNode; pulseAt?: [number, number] }> = ({ x, y, w, color, label, start, out, children, pulseAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const pl = pulseAt ? pulse(f, pulseAt[0], pulseAt[1]) : 0;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `scale(${1 + 0.04 * pl})` }}>
      <div style={{ fontSize: 40, fontWeight: 900, color, marginBottom: 6 }}>{label}</div>
      <div style={{ height: 110, boxSizing: 'border-box', border: `6px solid ${color}`, background: C.card, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

// ---------- isometric cubes ----------
const proj = (s: number, a: number, b: number, c: number): [number, number] => [(a - b) * 0.866 * s, (a + b) * 0.5 * s - c * s];
const pts = (s: number, ps: [number, number, number][]) => ps.map(([a, b, c]) => proj(s, a, b, c).join(',')).join(' ');
type Pal = { top: string; left: string; right: string; line: string };
const SUGAR: Pal = { top: '#ffffff', left: '#e6e9f2', right: '#cfd4e3', line: '#8f98b0' };
const LEFTOVER: Pal = { top: '#ffd9d9', left: '#f6a8a8', right: '#ee8a8a', line: '#c53030' };
const CRATE: Pal = { top: '#ece4ff', left: '#d2c5fa', right: '#baa8f1', line: VIO };

/** Unit cubes at integer (i, j, k); painter's order. The svg origin sits at (cx, cy). */
const Cubes: React.FC<{ cx: number; cy: number; s: number; cubes: [number, number, number][]; pal?: Pal; start: number; per?: number }> = ({ cx, cy, s, cubes, pal = SUGAR, start, per = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const order = [...cubes].sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]) || p[2] - q[2]);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <g transform={`translate(${cx},${cy})`}>
        {order.map(([i, j, k], n) => {
          const sh = per ? ease(f, start + n * per, 8) : 1;
          if (sh <= 0) return null;
          return (
            <g key={n} opacity={sh}>
              <polygon points={pts(s, [[i, j, k + 1], [i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]])} fill={pal.top} stroke={pal.line} strokeWidth={1.5} strokeLinejoin="round" />
              <polygon points={pts(s, [[i, j + 1, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]])} fill={pal.left} stroke={pal.line} strokeWidth={1.5} strokeLinejoin="round" />
              <polygon points={pts(s, [[i + 1, j, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i + 1, j, k + 1]])} fill={pal.right} stroke={pal.line} strokeWidth={1.5} strokeLinejoin="round" />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** An n x n x n crate: three faces with grid lines. Origin (cx, cy) is the middle of the box. */
const Crate: React.FC<{ cx: number; cy: number; n: number; s: number; start: number; pal?: Pal; grid?: boolean }> = ({ cx, cy, n, s, start, pal = CRATE, grid = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const faces: [string, [number, number, number][]][] = [
    [pal.top, [[0, 0, n], [n, 0, n], [n, n, n], [0, n, n]]],
    [pal.left, [[0, n, 0], [n, n, 0], [n, n, n], [0, n, n]]],
    [pal.right, [[n, 0, 0], [n, n, 0], [n, n, n], [n, 0, n]]],
  ];
  const lines: string[] = [];
  if (grid) {
    for (let t = 1; t < n; t++) {
      lines.push(`${proj(s, t, 0, n)} ${proj(s, t, n, n)}`, `${proj(s, 0, t, n)} ${proj(s, n, t, n)}`); // top
      lines.push(`${proj(s, t, n, 0)} ${proj(s, t, n, n)}`, `${proj(s, 0, n, t)} ${proj(s, n, n, t)}`); // left (b = n)
      lines.push(`${proj(s, n, t, 0)} ${proj(s, n, t, n)}`, `${proj(s, n, 0, t)} ${proj(s, n, n, t)}`); // right (a = n)
    }
  }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <g transform={`translate(${cx},${cy})`}>
        {faces.map(([fill, ps], i) => (
          <polygon key={i} points={pts(s, ps)} fill={fill} stroke={pal.line} strokeWidth={4} strokeLinejoin="round" />
        ))}
        {lines.map((l, i) => (
          <polyline key={i} points={l} fill="none" stroke={pal.line} strokeWidth={1.5} opacity={0.7} />
        ))}
      </g>
    </svg>
  );
};

const PILE: [number, number, number][] = [
  ...range(5).flatMap((i) => range(4).map((j) => [i, j, 0] as [number, number, number])),
  ...range(4).flatMap((i) => range(3).map((j) => [i, j, 1] as [number, number, number])),
  ...range(3).flatMap((i) => range(2).map((j) => [i, j, 2] as [number, number, number])),
  [0, 0, 3],
];
const LEFT_PILE: [number, number, number][] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1]];

// ---------- hundred chart ----------
type Ev = { cells: number[]; color: string; start: number; stagger?: number };
const Chart: React.FC<{ x: number; y: number; cell?: number; n?: number; events: Ev[]; outline?: { cells: number[]; start: number; stagger?: number }; showFrom?: number }> = ({ x, y, cell = 62, n = 100, events, outline, showFrom = -20 }) => {
  const f = useCurrentFrame();
  const o = ease(f, showFrom, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cell * 10 + 20, opacity: o, background: C.card, borderRadius: 24, padding: 10, boxShadow: '0 8px 30px rgba(30,40,80,0.09)', boxSizing: 'border-box' }}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(10, ${cell}px)`, position: 'relative' }}>
        {range(n).map((i) => {
          const v = i + 1;
          let col: string | null = null;
          let t0 = 0;
          for (const ev of events) {
            const idx = ev.cells.indexOf(v);
            if (idx >= 0) {
              const st = ev.start + idx * (ev.stagger ?? 0);
              if (f >= st) {
                col = ev.color;
                t0 = st;
              }
            }
          }
          let ol = false;
          if (outline) {
            const idx = outline.cells.indexOf(v);
            ol = idx >= 0 && f >= outline.start + idx * (outline.stagger ?? 0);
          }
          const pop = col ? 1 + 0.18 * Math.max(0, 1 - (f - t0) / 8) : 1;
          return (
            <div key={v} style={{ width: cell, height: cell, boxSizing: 'border-box', padding: 3 }}>
              <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 10, background: col ?? '#f1f3f9', color: col ? '#fff' : '#8a91a0', fontSize: cell * 0.5, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop})`, outline: ol ? `5px dashed ${VIO}` : 'none', outlineOffset: 1 }}>
                {v}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Counter that ticks up while a sweep runs. */
const Counter: React.FC<{ x: number; y: number; label: string; total: number; start: number; end: number; color: string }> = ({ x, y, label, total, start, end, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start - 8, 10);
  if (o <= 0) return null;
  const k = Math.round(total * ease(f, start, end - start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: color, color: '#fff', borderRadius: 30, padding: '8px 36px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
      {label}: {k}
    </div>
  );
};

// base chart state once the first parts are done
const BASE: Ev[] = [
  { cells: PRIMES100, color: RED, start: -1000 },
  { cells: DOUBLES, color: ORANGE, start: -1000 },
  { cells: [1], color: GREEN, start: -1000 },
];
const CH = { x: 1240, y: 150 };

// ---------- question cards ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; marks?: [number, number] }> = ({ x = 100, y = 130, w = 1720, size = 50, marks = [99999, 99999] }) => {
  const f = useCurrentFrame();
  const s = size + 4;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For how many integers <Tex tex="n" size={s} /> with{' '}
      <Mark on={marks[1]}>
        <Tex tex="1 \le n \le 100" size={s} />
      </Mark>{' '}
      is <Tex tex="n!" size={s} />{' '}
      <Mark on={marks[0]}>
        <b>not divisible</b>
      </Mark>{' '}
      by <Tex tex="n^3" size={s} />?
    </div>
  );
};

const CHOICES = ['25', '40', '41', '42', '51'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; size?: number }> = ({ x, y, start, hi, size = 56 }) => {
  const f = useCurrentFrame();
  const h = hi === undefined ? 0 : ease(f, hi, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const isD = i === 3;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isD && h > 0 ? GREEN : C.card, color: isD && h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: isD ? `scale(${1 + 0.1 * h})` : undefined }}>
            <span style={{ color: isD && h > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Tag x={520} y={125} start={-20} color={VIO} fill size={52}>
        <Tex tex="n!" size={56} color="#fff" /> cubes → <Tex tex="n \times n \times n" size={56} color="#fff" /> crates
      </Tag>
      <Cubes cx={380} cy={470} s={30} cubes={PILE} start={-20} />
      <Fade start={-20} style={{ left: 760, top: 340, fontSize: 150, fontWeight: 900, color: C.muted }}>→</Fade>
      <Crate cx={1480} cy={420} n={6} s={40} start={-20} />
      <Fade start={L(1, 0.05)} style={{ left: 820, top: 190, fontSize: 200, fontWeight: 900, color: RED }}>?</Fade>
      <Cubes cx={900} cy={620} s={30} cubes={LEFT_PILE} pal={LEFTOVER} start={L(1, 0.1)} per={4} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard />
      <ChoiceRow x={140} y={470} start={(i) => L(1, 0.15 + 0.12 * i)} />
      <Eq x={140} y={630} tex="n! = 1 \cdot 2 \cdot 3 \cdots n" size={76} start={L(2, 0.25)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const crates = [0, 1, 2];
  return (
    <>
      <QCard y={110} marks={[L(0, 0.35), L(0, 0.55)]} />
      <Eq x={100} y={400} tex="6! = 720 = 3 \times 216 + \textcolor{#ef4343}{72}" size={70} start={L(1, 0.2)} />
      {crates.map((i) => (
        <Crate key={i} cx={260 + i * 330} cy={620} n={6} s={16} start={L(1, 0.35 + 0.1 * i)} grid={false} />
      ))}
      <Note x={110} y={770} start={L(1, 0.45)} color={VIO} size={46}>3 full crates</Note>
      <Cubes cx={1450} cy={640} s={18} cubes={range(6).flatMap((i) => range(4).flatMap((j) => range(3).map((k) => [i, j, k] as [number, number, number])))} pal={LEFTOVER} start={L(1, 0.6)} per={0.6} />
      <Note x={1180} y={770} start={L(1, 0.65)} color={RED} size={46}>72 left over</Note>
    </>
  );
};

const makePause = (which: 1 | 2): SceneComponent => ({ scene }) => (
  <>
    {which === 1 ? (
      <>
        <QCard x={100} y={150} w={1150} size={42} />
        <div style={{ position: 'absolute', left: 120, top: 560, width: 1100 }}>
          <ChoiceRow x={0} y={0} start={() => 0} size={48} />
        </div>
      </>
    ) : (
      <div style={{ position: 'absolute', left: 100, top: 220, width: 1150, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 54, fontWeight: 700, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        For how many <Tex tex="n" size={58} /> with{' '}
        <span style={{ whiteSpace: 'nowrap' }}>
          <Tex tex="1 \le n \le 50" size={58} />
        </span>{' '}
        is <Tex tex="n!" size={58} /> <b>not</b> divisible by <Tex tex="n^2" size={58} />?
      </div>
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- Solution 1 ----
const Copies: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const xs: [string, number][] = [['1', 170], ['2', 290], ['3', 410], ['⋯', 530], ['n−1', 670]];
  return (
    <>
      {xs.map(([v, cx], i) => (
        <T key={v} v={v} cx={cx} cy={330} start={L(0, 0.1 + 0.07 * i)} color={VIO} w={v.length > 2 ? 140 : 100} />
      ))}
      <Fade start={L(0, 0.45)} style={{ left: 775, top: 270, fontSize: 90, fontWeight: 900, color: C.muted }}>|</Fade>
      <T v="n" cx={910} cy={330} start={L(0, 0.5)} color={GREEN} color0={VIO} litAt={L(1, 0.15)} glowAt={[L(1, 0.15), L(1, 0.7)]} w={100} />
      <Eq x={120} y={620} tex="n! = \big(1 \cdot 2 \cdots (n-1)\big) \times n" size={66} start={L(0, 0.45)} />
      <Tag x={700} y={160} start={L(1, 0.25)} color={GREEN} fill size={52}>copy 1 (free)</Tag>
      <Fade start={L(2, 0.1)} style={{ left: 120, top: 405, width: 600, height: 26, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderBottom: `6px solid ${VIO}`, borderRadius: '0 0 16px 16px', boxSizing: 'border-box' }}>{null}</Fade>
      <Dashed x={150} y={455} w={260} h={90} start={L(2, 0.35)}>copy 2</Dashed>
      <Dashed x={450} y={455} w={260} h={90} start={L(2, 0.5)}>copy 3</Dashed>
      <Note x={780} y={470} start={L(2, 0.65)} color={VIO} size={50}>
        <span>← need </span>
        <Tex tex="n \times n" size={54} color={VIO} />
        <span> here</span>
      </Note>
    </>
  );
};

const Fails: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const l2 = scene.lines[2].frames;
  const l5 = scene.lines[5].frames;
  const events: Ev[] = [
    { cells: PRIMES100, color: RED, start: L(2, 0.1), stagger: (0.62 * l2) / 25 },
    { cells: DOUBLES, color: ORANGE, start: L(5, 0.12), stagger: (0.6 * l5) / 15 },
    { cells: [1], color: GREEN, start: L(6, 0.35) },
  ];
  const tx7 = (i: number) => 150 + i * 100;
  const tx14 = (i: number) => 110 + i * 80;
  return (
    <>
      <Chart {...CH} events={events} />
      {/* A: seven */}
      <Gate at={L(2, 0.02)}>
        <Eq x={110} y={130} tex="7! = 7 \times (1 \cdot 2 \cdot 3 \cdot 4 \cdot 5 \cdot 6)" size={54} start={L(0, 0.25)} />
        {range(7).map((i) => (
          <T key={i} v={i + 1} cx={tx7(i)} cy={300} start={L(0, 0.1 + 0.06 * i)} color={i === 6 ? GREEN : VIO} glow={i === 6 && true} />
        ))}
        <Tag x={tx7(6) - 60} y={355} start={L(0, 0.75)} color={GREEN} fill size={44}>free</Tag>
        {range(6).map((i) => (
          <Mk key={i} x={tx7(i)} y={405} ok={false} start={L(1, 0.05 + 0.1 * i)} size={52} />
        ))}
        <Note x={110} y={445} start={L(1, 0.35)} size={44}>no 7 in 1 to 6</Note>
        <Dashed x={130} y={540} w={260} h={80} start={L(1, 0.5)}>copy 2</Dashed>
        <Dashed x={430} y={540} w={260} h={80} start={L(1, 0.55)}>copy 3</Dashed>
        <Tag x={780} y={535} start={L(1, 0.85)} color={RED} fill size={56}>7 fails</Tag>
      </Gate>
      {/* B: every prime */}
      <Gate at={L(3, 0)}>
        <Eq x={110} y={150} tex="p! = p \times (1 \cdot 2 \cdots (p-1))" size={56} start={L(2, 0.05)} />
        <Tag x={110} y={290} start={L(2, 0.2)} color={RED} fill size={56}>every prime fails</Tag>
        <Counter x={110} y={440} label="primes" total={25} start={L(2, 0.1)} end={L(2, 0.72)} color={RED} />
      </Gate>
      {/* C: fourteen */}
      <Gate at={L(5, 0)}>
        {range(14).map((i) => (
          <T key={i} v={i + 1} cx={tx14(i)} cy={260} start={L(3, 0.05 + 0.03 * i)} color={i === 13 ? GREEN : i === 6 ? GOLD : VIO} h={68} fs={42} w={74} glow={i === 13 || i === 6} />
        ))}
        <Tag x={tx14(13) - 70} y={315} start={L(3, 0.5)} color={GREEN} fill size={40}>free</Tag>
        <Tag x={tx14(6) - 230} y={315} start={L(3, 0.65)} color={GOLD} fill size={40}>the only 7 below 14</Tag>
        <Eq x={110} y={450} tex="14 \times 14 = 2 \cdot 2 \cdot 7 \cdot 7" size={58} start={L(4, 0.05)} />
        <Note x={110} y={555} start={L(4, 0.4)} color={RED} size={50}>need two 7s, have one</Note>
        <Tag x={110} y={650} start={L(4, 0.75)} color={RED} fill size={56}>14 fails</Tag>
      </Gate>
      {/* D: doubles */}
      <Gate at={L(6, 0)}>
        <Eq x={110} y={150} tex="2p \text{ fails the same way}" size={56} start={L(5, 0.05)} />
        <Counter x={110} y={300} label="doubles of primes" total={15} start={L(5, 0.12)} end={L(5, 0.72)} color={ORANGE} />
        <Note x={110} y={430} start={L(5, 0.55)} size={48}>even <Tex tex="4 = 2 \times 2" size={52} color={C.muted} /> fails</Note>
      </Gate>
      {/* E: one */}
      <Eq x={110} y={170} tex="1! = 1" size={72} start={L(6, 0.15)} />
      <Eq x={110} y={310} tex="1 \div 1 = 1" size={72} start={L(6, 0.4)} />
      <Mk x={620} y={345} ok start={L(6, 0.6)} size={80} />
      <Tag x={110} y={450} start={L(6, 0.7)} color={GREEN} fill size={56}>1 is fine</Tag>
    </>
  );
};

const Teams: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const tx = (i: number) => 190 + i * 135;
  const tc = (v: number) => (v === 12 ? GREEN : v === 3 || v === 4 ? VIO : v === 6 || v === 8 ? TEAL : '#8a91a0');
  const litAt = (v: number) => (v === 12 || v === 3 || v === 4 ? L(1, 0.4) : v === 6 || v === 8 ? L(2, 0.55) : undefined);
  const gen = L(4, 0.0);
  return (
    <>
      <Gate at={gen}>
        {range(12).map((i) => {
          const v = i + 1;
          return <T key={v} v={v} cx={tx(i)} cy={220} start={L(0, 0.05 + 0.03 * i)} color={tc(v)} color0="#8a91a0" litAt={litAt(v)} glowAt={[L(3, 0.2), L(3, 0.55)]} />;
        })}
        <Eq x={110} y={300} tex="12 = 3 \times 4" size={64} start={L(0, 0.4)} />
        <TeamBox x={110} y={440} w={330} color={GREEN} label="Team 1" start={L(1, 0.2)} pulseAt={[L(3, 0.2), L(3, 0.55)]}>
          <Tex tex="12" size={60} />
        </TeamBox>
        <TeamBox x={490} y={440} w={480} color={VIO} label="Team 2" start={L(1, 0.55)} pulseAt={[L(3, 0.2), L(3, 0.55)]}>
          <Tex tex="3 \times 4 = 12" size={60} />
        </TeamBox>
        <TeamBox x={1020} y={440} w={780} color={TEAL} label="Team 3" start={L(2, 0.25)} pulseAt={[L(3, 0.2), L(3, 0.55)]}>
          <Tex tex="6 \times 8 = 48 = 4 \times 12" size={60} />
        </TeamBox>
        <Fade start={L(2, 0.65)} style={{ left: 1500, top: 590, width: 200, height: 12, background: GOLD, borderRadius: 6 }}>{null}</Fade>
        <Tag x={110} y={650} start={L(3, 0.55)} color={GREEN} fill size={60}>12 works ✓</Tag>
        <Note x={560} y={662} start={L(3, 0.65)} size={44}>5 different numbers, all ≤ 12</Note>
      </Gate>
      {/* general */}
      <TeamBox x={110} y={190} w={250} color={GREEN} label="Team 1" start={L(4, 0.05)}>
        <Tex tex="n" size={60} />
      </TeamBox>
      <TeamBox x={410} y={190} w={470} color={VIO} label="Team 2" start={L(4, 0.1)}>
        <Tex tex="a \times b = n" size={60} />
      </TeamBox>
      <TeamBox x={930} y={190} w={780} color={TEAL} label="Team 3" start={L(4, 0.15)}>
        <Tex tex="2a \times 2b = 4n" size={60} />
      </TeamBox>
      <Tag x={110} y={410} start={L(4, 0.45)} color={VIO} size={56}>
        <Tex tex="a, b \ge 3" size={60} />, so <Tex tex="2a, 2b < n" size={60} />
      </Tag>
      <Tag x={110} y={540} start={L(5, 0.2)} color={RED} size={56}><Tex tex="a \ne b" size={60} /></Tag>
      <Tag x={470} y={540} start={L(5, 0.35)} color={RED} size={56}><Tex tex="b \ne 2a,\ a \ne 2b" size={60} /></Tag>
      <Note x={110} y={690} start={L(5, 0.6)} color={RED} size={48}>
        <Tex tex="9 = 3 \times 3" size={52} color={RED} /> and <Tex tex="18 = 3 \times 6" size={52} color={RED} /> repeat a number
      </Note>
    </>
  );
};

const Special: SceneComponent = ({ scene }) => {
  // lines 1-2 (27, 64, 81 still split) were added later: L keeps the original numbering, S is the raw line index
  const S = (i: number, p = 0) => at(scene, i, p);
  const L = (i: number, p = 0) => at(scene, i === 0 ? 0 : i + 2, p);
  const rest = ALL100.filter((v) => !PRIMES100.includes(v) && !DOUBLES.includes(v) && v !== 1 && ![8, 9].includes(v));
  const events: Ev[] = [
    ...BASE,
    { cells: [27, 64], color: GREEN, start: S(1, 0.3), stagger: 20 },
    { cells: [81], color: GREEN, start: S(2, 0.3) },
    { cells: [8], color: PURP, start: L(4, 0.75) },
    { cells: [9], color: PURP, start: L(6, 0.75) },
    { cells: [16], color: GREEN, start: L(7, 0.97) },
    { cells: [32], color: GREEN, start: L(8, 0.8) },
    { cells: [25], color: GREEN, start: L(9, 0.85) },
    { cells: [49], color: GREEN, start: L(10, 0.4) },
    { cells: [18, 50, 98], color: GREEN, start: L(10, 0.62), stagger: 6 },
    { cells: rest, color: GREEN, start: L(10, 0.8), stagger: 1.2 },
  ];
  return (
    <>
      <Chart {...CH} events={events} outline={{ cells: SPECIAL, start: L(0, 0.45), stagger: 5 }} />
      <Gate at={L(3, 0)}>
        <Tag x={110} y={150} start={L(0, 0.35)} color={VIO} fill size={58}>9 special numbers</Tag>
        <Gate at={L(1, 0) - 8}>
          <Eq x={110} y={290} tex="27 = 3 \times 9" size={64} start={S(1, 0.05)} />
          <Eq x={110} y={400} tex="64 = 4 \times 16" size={64} start={S(1, 0.55)} />
          <Eq x={110} y={510} tex="81 = 3 \times 27" size={64} start={S(2, 0.05)} />
          <Tag x={110} y={640} start={S(2, 0.65)} color={GREEN} fill size={56}>these split ✓</Tag>
        </Gate>
        <Tag x={110} y={290} start={L(1, 0.2)} color={VIO} size={50}>
          <Tex tex="3^2 = 9,\ 5^2 = 25,\ 7^2 = 49" size={54} />
        </Tag>
        <Tag x={110} y={410} start={L(1, 0.55)} color={VIO} size={50}>
          <Tex tex="2{\cdot}3^2 = 18,\ 2{\cdot}5^2 = 50,\ 2{\cdot}7^2 = 98" size={52} />
        </Tag>
        <Tag x={110} y={540} start={L(2, 0.2)} color={VIO} size={54}>8, 16, 32</Tag>
        <Note x={110} y={670} start={L(2, 0.6)} color={VIO} size={52}>count the prime factors</Note>
      </Gate>
      {/* 8 */}
      <Gate at={L(5, 0)}>
        <Note x={110} y={140} start={L(3, 0.05)} size={46}>the twos in 8!</Note>
        {[2, 4, 6, 8].map((v, i) => (
          <T key={v} v={v} cx={210 + i * 170} cy={270} start={L(3, 0.1 + 0.1 * i)} />
        ))}
        {[1, 2, 1, 3].map((b, i) => (
          <Badge key={i} cx={210 + i * 170} cy={370} v={b} start={L(3, 0.45 + 0.13 * i)} />
        ))}
        <Eq x={110} y={440} tex="1 + 2 + 1 + 3 = 7" size={64} start={L(4, 0.0)} />
        <Eq x={110} y={550} tex="8^3 = 2^9 \text{ needs } 9" size={64} start={L(4, 0.35)} />
        <Tag x={110} y={660} start={L(4, 0.7)} color={RED} fill size={58}>8 fails</Tag>
      </Gate>
      {/* 9 */}
      <Gate at={L(7, 0)}>
        <Note x={110} y={140} start={L(5, 0.05)} size={46}>the threes in 9!</Note>
        {[3, 6, 9].map((v, i) => (
          <T key={v} v={v} cx={210 + i * 170} cy={270} start={L(5, 0.1 + 0.1 * i)} />
        ))}
        {[1, 1, 2].map((b, i) => (
          <Badge key={i} cx={210 + i * 170} cy={370} v={b} start={L(5, 0.45 + 0.13 * i)} />
        ))}
        <Eq x={110} y={440} tex="1 + 1 + 2 = 4" size={64} start={L(5, 0.8)} />
        <Eq x={110} y={550} tex="9^3 = 3^6 \text{ needs } 6" size={64} start={L(6, 0.05)} />
        <Tag x={110} y={660} start={L(6, 0.5)} color={RED} fill size={58}>9 fails</Tag>
      </Gate>
      {/* 16 */}
      <Gate at={L(8, 0)}>
        <Eq x={110} y={140} tex="16!:\ 8 + 4 + 2 + 1" size={62} start={L(7, 0.05)} />
        <Note x={110} y={235} start={L(7, 0.15)} size={44}>16÷2, 16÷4, 16÷8, 16÷16</Note>
        <Eq x={110} y={330} tex="= 15 \text{ twos}" size={64} start={L(7, 0.4)} />
        <Eq x={110} y={450} tex="16^3 = 2^{12}" size={64} start={L(7, 0.65)} />
        <Tag x={110} y={570} start={L(7, 0.88)} color={GREEN} fill size={56}><Tex tex="15 \ge 12" size={58} color="#fff" /> ✓</Tag>
      </Gate>
      {/* 32 */}
      <Gate at={L(9, 0)}>
        <Eq x={110} y={140} tex="32!:\ 16 + 8 + 4 + 2 + 1" size={62} start={L(8, 0.05)} />
        <Eq x={110} y={250} tex="= 31 \text{ twos}" size={64} start={L(8, 0.2)} />
        <Eq x={110} y={370} tex="32^3 = 2^{15}" size={64} start={L(8, 0.45)} />
        <Tag x={110} y={490} start={L(8, 0.65)} color={GREEN} fill size={56}><Tex tex="31 \ge 15" size={58} color="#fff" /> ✓</Tag>
        <Note x={110} y={620} start={L(8, 0.8)} color={GREEN} size={50}>16 and 32 both work</Note>
      </Gate>
      {/* 25 */}
      <Gate at={L(10, 0)}>
        <Note x={110} y={130} start={L(9, 0.03)} size={46}>the fives in 25!</Note>
        {[5, 10, 15, 20, 25].map((v, i) => (
          <T key={v} v={v} cx={190 + i * 160} cy={250} start={L(9, 0.05 + 0.08 * i)} w={120} />
        ))}
        {[1, 1, 1, 1, 2].map((b, i) => (
          <Badge key={i} cx={190 + i * 160} cy={345} v={b} start={L(9, 0.3 + 0.07 * i)} />
        ))}
        <Eq x={110} y={410} tex="= 6 \text{ fives}" size={64} start={L(9, 0.5)} />
        <Eq x={110} y={520} tex="25^3 = 5^6" size={64} start={L(9, 0.6)} />
        <Tag x={110} y={640} start={L(9, 0.75)} color={GREEN} fill size={56}>just enough ✓</Tag>
      </Gate>
      {/* 49 */}
      <Note x={110} y={130} start={L(10, 0.03)} size={46}>the sevens in 49!</Note>
      {[7, 14, 21, 28, 35, 42, 49].map((v, i) => (
        <T key={v} v={v} cx={170 + i * 148} cy={250} start={L(10, 0.05 + 0.04 * i)} w={118} h={80} fs={46} />
      ))}
      {[1, 1, 1, 1, 1, 1, 2].map((b, i) => (
        <Badge key={i} cx={170 + i * 148} cy={345} v={b} start={L(10, 0.1 + 0.03 * i)} />
      ))}
      <Eq x={110} y={410} tex="= 8 \text{ sevens}" size={64} start={L(10, 0.28)} />
      <Eq x={110} y={520} tex="49^3 = 7^6" size={64} start={L(10, 0.4)} />
      <Tag x={110} y={640} start={L(10, 0.5)} color={GREEN} fill size={56}>
        <Tex tex="8 \ge 6" size={58} color="#fff" /> ✓
      </Tag>
      <Tag x={500} y={640} start={L(10, 0.62)} color={GREEN} size={50}>18, 50, 98: even more ✓</Tag>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const events: Ev[] = [
    ...BASE,
    { cells: [8, 9], color: PURP, start: -1000 },
    { cells: ALL100.filter((v) => !PRIMES100.includes(v) && !DOUBLES.includes(v) && ![8, 9, 1].includes(v)), color: GREEN, start: -1000 },
  ];
  return (
    <>
      <Chart {...CH} events={events} />
      <Fade start={L(0, 0.3)} style={{ left: 110, top: 125, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 120, height: 36, borderRadius: 12, background: RED }} />
        <Tex tex="25 \text{ primes}" size={58} />
      </Fade>
      <Fade start={L(0, 0.55)} style={{ left: 110, top: 200, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 120, height: 36, borderRadius: 12, background: ORANGE }} />
        <Tex tex="15 \text{ doubles of primes}" size={58} />
      </Fade>
      <Fade start={L(0, 0.8)} style={{ left: 110, top: 275, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 120, height: 36, borderRadius: 12, background: PURP }} />
        <Tex tex="2 \text{ (8 and 9)}" size={58} />
      </Fade>
      <Eq x={110} y={360} tex="25 + 15 + 2" size={76} start={L(1, 0.0)} />
      <Eq x={640} y={360} tex="= 42" size={76} start={L(1, 0.4)} color={GREEN} />
      <ChoiceRow x={110} y={520} start={() => -20} hi={L(1, 0.85)} />
      <Answer x={700} y={760} value="D" start={L(1, 1)} chime={CHIME} />
      <Confetti x={700} y={760} start={L(1, 1)} seed={42} />
    </>
  );
};

// ---- Solution 2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const X0 = 150;
  const X1 = 1750;
  const mult = [480, 810, 1140];
  const t91 = (v: number) => X0 + (v / 91) * (X1 - X0);
  return (
    <>
      <Gate at={L(4, 0.0)}>
        <Eq x={110} y={140} tex="n = \cdots \times \boxed{p}" size={72} start={L(0, 0.25)} />
        <Note x={760} y={150} start={L(0, 0.55)} color={VIO} size={52}>p = the biggest prime factor</Note>
        <Fade start={L(1, 0.05)} style={{ left: X0, top: 380, width: X1 - X0, height: 8, background: C.ink, borderRadius: 4 }}>{null}</Fade>
        <Eq x={X0 - 20} y={400} tex="0" size={52} start={L(1, 0.05)} />
        <Eq x={X1 - 20} y={400} tex="n" size={56} start={L(1, 0.05)} />
        {mult.map((x, i) => (
          <div key={i}>
            <Fade start={L(1, 0.3 + 0.17 * i)} style={{ left: x - 4, top: 340, width: 8, height: 90, background: VIO, borderRadius: 4 }}>{null}</Fade>
            <Eq x={x - 40} y={255} tex={['p', '2p', '3p'][i]} size={64} start={L(1, 0.3 + 0.17 * i)} color={VIO} />
          </div>
        ))}
        <Eq x={1300} y={380} tex="\cdots" size={64} start={L(1, 0.8)} color={C.muted} />
        <Fade start={L(2, 0.1)} style={{ left: 110, top: 560, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, color: RED }}>
          <span>1 or 2 multiples</span> <span>→</span> <Tex tex="n = p \text{ or } 2p" size={60} color={RED} /> <span>→ fails</span>
        </Fade>
        <Fade start={L(3, 0.1)} style={{ left: 110, top: 670, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, color: GREEN }}>
          <span>3 or more</span> <span>→ works</span>
        </Fade>
        <Tag x={780} y={655} start={L(3, 0.65)} color={PURP} size={52}>except 8 and 9</Tag>
      </Gate>
      <Gate at={L(5, 0.0)}>
        <Eq x={110} y={140} tex="91 = 7 \times 13" size={72} start={L(4, 0.1)} />
        <Fade start={L(4, 0.25)} style={{ left: X0, top: 380, width: X1 - X0, height: 8, background: C.ink, borderRadius: 4 }}>{null}</Fade>
        <Eq x={X0 - 20} y={400} tex="0" size={52} start={L(4, 0.25)} />
        {range(7).map((i) => {
          const v = 13 * (i + 1);
          return (
            <div key={v}>
              <Fade start={L(4, 0.3 + 0.07 * i)} style={{ left: t91(v) - 4, top: 340, width: 8, height: 90, background: VIO, borderRadius: 4 }}>{null}</Fade>
              <Eq x={t91(v) - 38} y={i % 2 ? 440 : 255} tex={String(v)} size={56} start={L(4, 0.3 + 0.07 * i)} color={VIO} />
            </div>
          );
        })}
        <Tag x={110} y={620} start={L(4, 0.8)} color={GREEN} fill size={60}>7 multiples ✓</Tag>
        <Tag x={700} y={620} start={L(4, 0.9)} color={GREEN} size={60}>91 works</Tag>
      </Gate>
      <Tag x={200} y={260} start={L(5, 0.15)} color={VIO} fill size={66}>Biggest prime → fast</Tag>
      <Tag x={200} y={440} start={L(5, 0.55)} color={TEAL} fill size={66}>Three teams → why</Tag>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ y: number; y1?: number; moveAt?: number; letter: string; tex: string; note: string; start: number; out?: number; hot?: number }> = ({ y, y1, moveAt, letter, tex, note, start, out, hot }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const yy = y1 === undefined || moveAt === undefined ? y : y + (y1 - y) * ease(f, moveAt, 16);
  return (
    <div style={{ position: 'absolute', left: 110, top: yy, width: 1700, height: 120, boxSizing: 'border-box', opacity: o, transform: `translateX(${(1 - o) * 40}px)`, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 30, padding: '0 30px', boxShadow: hot ? `0 0 0 8px ${RED}33` : '0 8px 24px rgba(30,40,80,0.10)' }}>
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: RED, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ width: 760, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={64} />
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Gate at={L(4, 0)}>
        <TrapCard y={140} letter="A" tex="25" note="primes only: misses 14" start={L(0, 0.15)} />
        <TrapCard y={290} letter="B" tex="25 + 15 = 40" note="misses 8 and 9" start={L(1, 0.15)} />
        <TrapCard y={440} letter="C" tex="25 + 15 + 1 = 41" note="caught 9, missed 8" start={L(2, 0.15)} />
      </Gate>
      <TrapCard y={590} y1={140} moveAt={L(4, 0.0)} letter="E" tex="25 + 15 + 2 + 9 = 51" note="if 3 × prime failed too" start={L(3, 0.15)} />
      <Eq x={110} y={300} tex="15 = 3 \times 5" size={68} start={L(4, 0.2)} />
      <TeamBox x={110} y={410} w={330} color={GREEN} label="Team 1" start={L(4, 0.3)}>
        <Tex tex="15" size={60} />
      </TeamBox>
      <TeamBox x={490} y={410} w={400} color={VIO} label="Team 2" start={L(4, 0.5)}>
        <Tex tex="3 \times 5" size={60} />
      </TeamBox>
      <TeamBox x={940} y={410} w={780} color={TEAL} label="Team 3" start={L(4, 0.7)}>
        <Tex tex="6 \times 10 = 60 = 4 \times 15" size={60} />
      </TeamBox>
      <Tag x={110} y={600} start={L(4, 0.85)} color={GREEN} fill size={60}>15 works ✓</Tag>
    </>
  );
};

const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 160, top: 260, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '44px 56px', fontSize: 62, fontWeight: 700, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For how many <Tex tex="n" size={68} /> with <Tex tex="1 \le n \le 50" size={68} /> is <Tex tex="n!" size={68} /> <b>not</b> divisible by <Tex tex="n^2" size={68} />?
    </div>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const l1 = scene.lines[1].frames;
  const rest = range(50).map((i) => i + 1).filter((v) => !PRIMES50.includes(v) && v !== 4);
  const events: Ev[] = [
    { cells: PRIMES50, color: RED, start: L(1, 0.15), stagger: (0.55 * l1) / 15 },
    { cells: [14], color: GREEN, start: L(2, 0.7) },
    { cells: [4], color: PURP, start: L(3, 0.7) },
    { cells: [9], color: GREEN, start: L(4, 0.7) },
    { cells: rest, color: GREEN, start: L(5, 0.1), stagger: 2 },
  ];
  return (
    <>
      <Chart x={1240} y={200} n={50} events={events} />
      <Gate at={L(2, 0)}>
        <TeamBox x={110} y={180} w={300} color={GREEN} label="Team 1" start={L(0, 0.35)}>
          <Tex tex="n" size={60} />
        </TeamBox>
        <TeamBox x={460} y={180} w={300} color={VIO} label="Team 2" start={L(0, 0.6)}>
          <Tex tex="?" size={60} />
        </TeamBox>
        <Note x={110} y={350} start={L(0, 0.8)} size={46}>only two teams</Note>
        <Counter x={110} y={450} label="primes" total={15} start={L(1, 0.15)} end={L(1, 0.7)} color={RED} />
      </Gate>
      <Gate at={L(3, 0)}>
        <TeamBox x={110} y={180} w={300} color={GREEN} label="Team 1" start={L(2, 0.15)}>
          <Tex tex="14" size={60} />
        </TeamBox>
        <TeamBox x={460} y={180} w={380} color={VIO} label="Team 2" start={L(2, 0.4)}>
          <Tex tex="2 \times 7" size={60} />
        </TeamBox>
        <Tag x={110} y={360} start={L(2, 0.65)} color={GREEN} fill size={56}>14 works ✓</Tag>
      </Gate>
      <Gate at={L(4, 0)}>
        <Eq x={110} y={170} tex="4! = 4 \times (1 \cdot 2 \cdot 3) = 4 \times 6" size={58} start={L(3, 0.1)} />
        <Eq x={110} y={290} tex="4 \text{ does not divide } 6" size={58} start={L(3, 0.45)} color={RED} />
        <Tag x={110} y={410} start={L(3, 0.65)} color={RED} fill size={56}>4 fails</Tag>
      </Gate>
      <Gate at={L(5, 0)}>
        <TeamBox x={110} y={180} w={300} color={GREEN} label="Team 1" start={L(4, 0.15)}>
          <Tex tex="9" size={60} />
        </TeamBox>
        <TeamBox x={460} y={180} w={640} color={VIO} label="Team 2" start={L(4, 0.35)}>
          <Tex tex="3 \times 6 = 18 = 2 \times 9" size={60} />
        </TeamBox>
        <Tag x={110} y={360} start={L(4, 0.7)} color={GREEN} fill size={56}>9 works ✓</Tag>
      </Gate>
      <Eq x={110} y={220} tex="15 + 1 = 16" size={96} start={L(5, 0.35)} color={GREEN} />
      <Answer x={460} y={560} value="16" start={L(5, 1)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.05)} style={{ left: 330, top: 190, border: `6px solid ${GREEN}`, borderRadius: 30, padding: '24px 44px', background: C.card, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex="n! = \big(1 \cdot 2 \cdots (n-1)\big) \times n" size={72} />
      </Fade>
      <Tag x={330} y={400} start={L(0, 0.3)} color={GREEN} fill size={58}>one n free</Tag>
      <Tag x={330} y={520} start={L(0, 0.55)} color={VIO} fill size={58}>build the rest</Tag>
      <Tag x={330} y={640} start={L(0, 0.8)} color={RED} fill size={58}>watch the primes</Tag>
      <SignOff start={L(1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(1),
  'sol1-copies': Copies,
  'sol1-fails': Fails,
  'sol1-teams': Teams,
  'sol1-special': Special,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(2),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the formula, the range, and a hundred chart with only the primes tinted. No answer, no count.
export const Thumb: React.FC = () => {
  const cell = 44;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just the', <span key="p">Primes<span style={{ color: RED }}>?</span></span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <Tex tex="n! \div n^3" size={92} />
        <Tex tex="1 \le n \le 100" size={46} color={C.muted} />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(10, ${cell}px)`, background: C.card, padding: 8, borderRadius: 20, boxShadow: '0 8px 30px rgba(30,40,80,0.12)', marginTop: 6 }}>
          {ALL100.map((v) => {
            const q = [8, 9, 14].includes(v);
            const p = PRIMES100.includes(v);
            return (
              <div key={v} style={{ width: cell, height: cell, boxSizing: 'border-box', padding: 2 }}>
                <div style={{ width: '100%', height: '100%', borderRadius: 8, background: p ? RED : q ? VIO : '#eceff6', color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{q ? '?' : ''}</div>
              </div>
            );
          })}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
