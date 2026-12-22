import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-root-equals-square-minus-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // right side: y = x^2 - 2
const VIO = C.violet; // square-root side: x = y^2 - 2
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const BLU = C.blue;
const AMB = C.amber;

const EQ = T`\sqrt{x+2}=x^2-2`;
const MI = T`\dfrac{-1+\sqrt5}{2}`; // the rejected pair member
const MM = T`\dfrac{-1-\sqrt5}{2}`; // the kept one

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number; both?: boolean }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6, both = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (px: number, py: number, a: number) => `${px - 22 * Math.cos(a + 0.5)},${py - 22 * Math.sin(a + 0.5)} ${px},${py} ${px - 22 * Math.cos(a - 0.5)},${py - 22 * Math.sin(a - 0.5)}`;
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={head(ex, ey, ang)} />}
        {both && p > 0.9 && <polyline points={head(x1, y1, ang + Math.PI)} />}
      </g>
    </Ov>
  );
};

/** ✓ / ✗ disc, centred on (x, y). */
const MarkDisc: React.FC<{ x: number; y: number; ok: boolean; start: number; r?: number }> = ({ x, y, ok, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, transform: `scale(${s})` }}>
      <svg width={2 * r} height={2 * r} viewBox="-30 -30 60 60">
        <circle r={29} fill={ok ? OK : RED} />
        {ok ? <path d="M-14 1 L-5 10 L14 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
      </svg>
    </div>
  );
};

/** A red strike through a block (drawn left to right). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

/** "√ is never negative" note, pinned top right from `appear`; `move` > appear animates it from the middle spot. */
const PIN = { x: 1520, y: 112 };
const PinNote: React.FC<{ appear: number; move?: number; midX?: number; midY?: number }> = ({ appear, move = appear, midX = 960, midY = 500 }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  const m = ease(f, move, 18);
  const x = midX + (PIN.x - midX) * m;
  const y = midY + (PIN.y - midY) * m;
  const sc = 1.25 - 0.25 * m;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${m < 1 ? '-50%' : '0'}) scale(${sc * pop(f, appear)})`, transformOrigin: m < 1 ? '50% 50%' : '0 0', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 999, padding: '4px 30px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={T`\sqrt{\;\;}\ \ge 0`} size={52} color={VIO} />
    </div>
  );
};

// ---------- the equation card used by question and pause scenes ----------
const CHOICES = [MM, T`\dfrac{1-\sqrt5}{2}`, T`\dfrac{3-\sqrt5}{2}`, T`\dfrac{3+\sqrt5}{2}`, T`\dfrac{5+\sqrt5}{2}`];

const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; hl?: (i: number) => number; size?: number; per?: number; gap?: number }> = ({ x, y, show, hl = () => INF, size = 56, per = 5, gap = 22 }) => {
  const f = useCurrentFrame();
  const rows = [CHOICES.slice(0, per), CHOICES.slice(per)];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {rows.map((row, r) =>
        row.length === 0 ? null : (
          <div key={r} style={{ display: 'flex', gap }}>
            {row.map((c, j) => {
              const i = r * per + j;
              const h = ease(f, hl(i), 14);
              return (
                <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: h > 0 ? `rgba(123,97,255,${0.1 * h})` : C.card, border: `4px solid rgba(123,97,255,${h})`, borderRadius: 18, padding: '8px 26px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
                  <span style={{ color: MUT, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
                  <Tex tex={c} size={size} />
                </div>
              );
            })}
          </div>
        ),
      )}
    </div>
  );
};

// ---------- graph (shared by sol2-graph and the thumbnail) ----------
const LO = -3;
const HI = 3.5;
const R5 = Math.sqrt(5);
const DOTS: [number, number][] = [[2, 2], [-1, -1], [(R5 - 1) / 2, -(1 + R5) / 2], [-(1 + R5) / 2, (R5 - 1) / 2]];
const LIM = Math.sqrt(HI + 2);
const sample = (n: number, g: (t: number) => [number, number]) => Array.from({ length: n + 1 }, (_, i) => g(-LIM + (2 * LIM * i) / n));
const PARAB = sample(80, (t) => [t, t * t - 2]);
const MIRROR = sample(80, (t) => [t * t - 2, t]); // x = y^2 - 2, ordered by y from -LIM to LIM
const HALF = 40; // index of y = 0

type DotState = { s: number; mode: 'n' | 'ok' | 'bad'; q?: boolean };
const Graph: React.FC<{ sc: number; ox: number; oy: number; par?: number; diag?: number; mir?: number; split?: number; dots?: DotState[]; numbers?: boolean; line?: number }> = ({
  sc, ox, oy, par = 1, diag = 1, mir = 1, split = 0, dots = [], numbers = true, line = 1,
}) => {
  const X = (x: number) => ox + x * sc;
  const Y = (y: number) => oy - y * sc;
  const path = (pts: [number, number][], p = 1) => {
    const n = Math.max(0, Math.round((pts.length - 1) * p));
    return pts.slice(0, n + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
  };
  const ticks = [-3, -2, -1, 1, 2, 3];
  const id = `clip-${Math.round(sc)}`;
  const mirAll = mir > 0 && split < 0.01;
  const upperN = Math.round(MIRROR.length * mir);
  return (
    <g>
      <defs>
        <clipPath id={id}><rect x={X(LO)} y={Y(HI)} width={(HI - LO) * sc} height={(HI - LO) * sc} /></clipPath>
      </defs>
      {[-3, -2, -1, 0, 1, 2, 3].map((t) => (
        <g key={t} stroke={C.line} strokeWidth={2}>
          <line x1={X(t)} y1={Y(LO)} x2={X(t)} y2={Y(HI)} />
          <line x1={X(LO)} y1={Y(t)} x2={X(HI)} y2={Y(t)} />
        </g>
      ))}
      <g stroke="#9aa0ad" strokeWidth={3.5}>
        <line x1={X(LO)} y1={Y(0)} x2={X(HI)} y2={Y(0)} />
        <line x1={X(0)} y1={Y(LO)} x2={X(0)} y2={Y(HI)} />
      </g>
      {numbers && ticks.map((t) => (
        <g key={t} fontSize={28} fontWeight={700} fill={MUT} fontFamily="Nunito, sans-serif">
          <text x={X(t)} y={Y(0) + 34} textAnchor="middle">{t}</text>
          <text x={X(0) - 12} y={Y(t) + 10} textAnchor="end">{t}</text>
        </g>
      ))}
      {numbers && (
        <g fontSize={40} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif" fontStyle="italic">
          <text x={X(HI) - 8} y={Y(0) - 14} textAnchor="end">x</text>
          <text x={X(0) + 14} y={Y(HI) + 36}>y</text>
        </g>
      )}
      <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {par > 0 && <path d={path(PARAB, par)} stroke={GRN} strokeWidth={8} />}
        {diag > 0 && <line x1={X(LO)} y1={Y(LO)} x2={X(LO + (HI - LO) * diag)} y2={Y(LO + (HI - LO) * diag)} stroke={MUT} strokeWidth={5} strokeDasharray="16 13" />}
        {mirAll && <path d={path(MIRROR, mir)} stroke={VIO} strokeWidth={8} />}
        {split >= 0.01 && (
          <>
            <path d={path(MIRROR.slice(0, HALF + 1))} stroke={VIO} strokeWidth={6} strokeDasharray="12 14" opacity={1 - 0.45 * split} />
            <path d={path(MIRROR.slice(HALF))} stroke={VIO} strokeWidth={8 + 4 * split} />
          </>
        )}
      </g>
      {upperN < 0 && null}
      {dots.map((d, i) => {
        const [dx, dy] = DOTS[i];
        if (d.s <= 0) return null;
        return (
          <g key={i} transform={`translate(${X(dx)},${Y(dy)}) scale(${d.s})`}>
            {d.mode === 'n' ? (
              <>
                <circle r={d.q ? 24 : 15} fill={d.q ? '#9aa0ad' : '#333'} stroke="#fff" strokeWidth={4} />
                {d.q && <text y={11} fontSize={32} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>}
              </>
            ) : (
              <>
                <circle r={27} fill={d.mode === 'ok' ? OK : RED} stroke="#fff" strokeWidth={4} />
                {d.mode === 'ok' ? <path d="M-12 1 L-4 9 L12 -9" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
              </>
            )}
          </g>
        );
      })}
      {line < 0 && null}
    </g>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={960} y={150} tex={EQ} start={-10} size={104} center />
      <Arrow x1={960} y1={330} x2={960} y2={430} start={S(0, 0.45)} color={MUT} />
      <Label x={1020} y={350} start={S(0, 0.45)} size={52} color={MUT}>square both sides</Label>
      {[0, 1, 2, 3].map((i) => {
        const st = S(0, 0.65 + i * 0.07);
        const wig = f >= S(1, 0.15) ? Math.sin(f / 3 + i * 1.7) * 5 : 0;
        return (
          <Chip key={i} x={960 + (i - 1.5) * 250} y={460} start={st} color={MUT} soft center size={84}>
            <span style={{ display: 'inline-block', transform: `rotate(${wig}deg)` }}>?</span>
          </Chip>
        );
      })}
      <Chip x={960} y={680} start={S(1, 0.1)} color={VIO} size={58} center>Guess first: how many really work?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const hq = ease(f, S(1, 0.45), 16);
  const hs = ease(f, S(2, 0.3), 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />
      <div style={{ position: 'absolute', left: 960, top: 150, transform: 'translateX(-50%)' }}>
      <div style={{ borderRadius: 24, padding: '4px 36px', background: `rgba(123,97,255,${0.12 * hq})`, border: `5px solid rgba(123,97,255,${hq})`, ...fadeUp(f, 2, 8) }}>
        <Tex tex={EQ} size={92} />
      </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 340, width: 1800, textAlign: 'center', fontSize: 54, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, 4, 8) }}>
        What is the{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${hs * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', fontWeight: hs > 0 ? 900 : 700 }}>sum of all real numbers <Tex tex="x" size={56} /></span>{' '}
        that make it true?
      </div>
      <ChoiceRow x={100} y={510} show={(i) => 8 + i * 3} hl={(i) => (i < 2 ? S(3, 0.1) : S(4, 0.05))} size={50} gap={14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={960} y={140} tex={EQ} start={4} size={92} center />
      <Chip x={420} y={370} start={S(0, 0.15)} color={GRN} soft size={58} center>every real <Tex tex="x" size={60} /></Chip>
      <Arrow x1={680} y1={400} x2={1000} y2={400} start={S(0, 0.45)} />
      <Chip x={1290} y={370} start={S(0, 0.55)} color={VIO} size={58} center>add them up</Chip>
      <PinNote appear={S(1, 0.12)} move={S(1, 0.72)} midX={960} midY={590} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1180, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={650} y={150} tex={EQ} start={-30} size={80} center />
    <Label x={110} y={310} start={-30} size={50} w={1100}>Sum of all real numbers <Tex tex="x" size={54} /> that work?</Label>
    <ChoiceRow x={90} y={440} show={() => -30} size={48} per={3} gap={16} />
  </Pause>
);

// ---------- solution 1: square ----------
const Sol1Square: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={110} y={150} tex={T`\left(\sqrt{x+2}\right)^2=\left(x^2-2\right)^2`} start={S(0, 0.45)} size={66} />
      <E x={110} y={300} stages={[[S(1, 0.1), T`x+2=\left(x^2-2\right)^2`], [S(1, 0.5), T`x+2=x^4-4x^2+4`]]} size={66} />
      <E x={110} y={450} tex={T`x^4-4x^2+4-x-2=0`} start={S(2, 0.15)} size={66} />
      <Box x={90} y={600} w={900} h={120} start={S(2, 0.65)} color={OK} width={7} fill="#f2fff7" />
      <E x={140} y={620} tex={T`x^4-4x^2-x+2=0`} start={S(2, 0.65)} size={72} />
      <PinNote appear={-5} move={-5} midX={PIN.x} midY={PIN.y} />
    </>
  );
};

// ---------- solution 1: factor ----------
const CX = [240, 720, 1200, 1680]; // chip centres: 1, -1, 2, -2
const Sol1Factor: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = ['1', '-1', '2', '-2'];
  const dimmed = (i: number) => (i === 0 || i === 3) && f >= S(3, 0.1);
  const root = (i: number) => (i === 1 && f >= S(2, 0.3)) || (i === 2 && f >= S(1, 0.3));
  const cut = S(7, 0) - 2;
  return (
    <>
      <PinNote appear={-5} move={-5} midX={PIN.x} midY={PIN.y} />
      <Box x={90} y={125} w={900} h={110} start={-5} color={OK} width={7} fill="#f2fff7" />
      <E x={140} y={140} tex={T`x^4-4x^2-x+2=0`} start={-5} size={66} />
      <Win from={-1} to={cut}>
      {vals.map((v, i) => (
        <Chip key={i} x={CX[i]} y={285} start={S(0, 0.55 + i * 0.08)} color={root(i) ? BLU : dimmed(i) ? MUT : VIO} soft center size={54}>
          <Tex tex={`x=${v}`} size={54} color={root(i) ? BLU : dimmed(i) ? MUT : VIO} />
        </Chip>
      ))}
      <E x={CX[2] + 30} y={405} tex={T`16-16-2+2=0`} start={S(1, 0.2)} size={48} center color={BLU} />
      <Label x={CX[2]} y={475} start={S(1, 0.55)} size={42} color={BLU} center>a root!</Label>
      <E x={CX[1] - 30} y={405} tex={T`1-4+1+2=0`} start={S(2, 0.2)} size={48} center color={BLU} />
      <Label x={CX[1]} y={475} start={S(2, 0.55)} size={42} color={BLU} center>a root!</Label>
      <E x={CX[0]} y={405} tex={T`\text{gives }-2`} start={S(3, 0.1)} size={48} center color={MUT} />
      <E x={CX[3]} y={405} tex={T`\text{gives }4`} start={S(3, 0.3)} size={48} center color={MUT} />
      </Win>
      <Win from={S(4, 0)} to={cut}>
        <E x={110} y={510} tex={T`(x-2)(x+1)=x^2-x-2`} start={S(4, 0.3)} size={60} />
      </Win>
      <Win from={S(5, 0)} to={cut}>
        <E x={110} y={620} stages={[[S(5, 0.1), T`(x^2-x-2)\left(x^2+\boxed{\phantom{0}}\,x\;\boxed{\phantom{0}}\right)`], [S(5, 0.55), T`(x^2-x-2)\left(x^2+\boxed{\phantom{0}}\,x\;-1\right)`], [S(6, 0.35), T`(x^2-x-2)\left(x^2+x-1\right)`]]} size={60} />
        <E x={1330} y={630} tex={T`(-2)(-1)=2`} start={S(5, 0.6)} size={52} color={AMB} />
        <E x={1330} y={540} tex={T`x^3:\ -1+1=0`} start={S(6, 0.2)} size={52} color={AMB} />
        <E x={110} y={740} tex={T`x^4-4x^2-x+2=(x-2)(x+1)(x^2+x-1)`} start={S(6, 0.6)} size={56} />
      </Win>
      <Win from={cut} to={INF}>
        <E x={110} y={290} tex={T`x^4-4x^2-x+2=(x-2)(x+1)(x^2+x-1)`} start={cut} size={56} />
        <E x={110} y={420} tex={T`x^2+x-1=0`} start={S(7, 0.1)} size={66} />
        <E x={110} y={540} tex={T`x=\dfrac{-1\pm\sqrt5}{2}`} start={S(7, 0.45)} size={72} />
      </Win>
    </>
  );
};

// ---------- solution 1: check ----------
const CARD_W = 430;
const CARD_X = [70, 520, 970, 1420];
const Sol1Check: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cards = [T`2`, T`-1`, MI, MM];
  const dim = [INF, S(3, 0.25), S(6, 0.3), INF];
  const cut8 = S(8, 0) - 2;
  const cut9 = S(9, 0) - 2;
  return (
    <>
      <PinNote appear={-5} move={-5} midX={PIN.x} midY={PIN.y} />
      {cards.map((c, i) => {
        const d = ease(f, dim[i], 12);
        return (
          <div key={i} style={{ position: 'absolute', left: CARD_X[i], top: 240, width: CARD_W, height: 190, whiteSpace: 'nowrap', boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.35 + 0.65 * (1 - d) * 1, ...fadeUp(f, S(0, 0.45 + i * 0.1), 12), }}>
            <Tex tex={T`x=${c}`} size={50} />
          </div>
        );
      })}
      <Chip x={800} y={118} start={S(1, 0.3)} color={VIO} size={54} center>
        <Tex tex={T`x^2-2\ \ge 0`} size={56} color="#fff" />
      </Chip>
      {/* card 1: x = 2 */}
      <E x={CARD_X[0] + CARD_W / 2} y={455} tex={T`x^2-2=2\ge0`} start={S(2, 0.3)} end={cut8} size={48} center />
      <E x={CARD_X[0] + CARD_W / 2} y={525} tex={T`\sqrt4=2`} start={S(2, 0.55)} end={cut8} size={48} center />
      <MarkDisc x={CARD_X[0] + CARD_W - 10} y={250} ok start={S(2, 0.8)} />
      {/* card 2: x = -1 */}
      <E x={CARD_X[1] + CARD_W / 2} y={455} tex={T`x^2-2=-1<0`} start={S(3, 0.2)} end={cut8} size={48} center />
      <MarkDisc x={CARD_X[1] + CARD_W - 10} y={250} ok={false} start={S(3, 0.55)} />
      {/* shared rule rows */}
      <Win from={S(4, 0)} to={cut8}>
        <E x={110} y={640} tex={T`x^2=1-x\;\Rightarrow\;x^2-2=-1-x`} start={S(4, 0.3)} size={62} />
        <E x={110} y={750} tex={T`-1-x\ge0\iff x\le-1`} start={S(5, 0.2)} size={62} color={VIO} />
      </Win>
      {/* card 3 */}
      <E x={CARD_X[2] + CARD_W / 2} y={455} tex={T`x>0`} start={S(6, 0.15)} end={cut8} size={48} center />
      <E x={CARD_X[2] + CARD_W / 2} y={515} tex={T`\text{not }\le-1`} start={S(6, 0.35)} end={cut8} size={48} center />
      <E x={CARD_X[2] + CARD_W / 2} y={575} tex={T`\approx0.618`} start={S(6, 0.45)} end={cut8} size={48} center color={MUT} />
      <MarkDisc x={CARD_X[2] + CARD_W - 10} y={250} ok={false} start={S(6, 0.6)} />
      {/* card 4 */}
      <E x={CARD_X[3] + CARD_W / 2} y={455} tex={T`x<-1`} start={S(7, 0.15)} end={cut8} size={48} center />
      <E x={CARD_X[3] + CARD_W / 2} y={515} tex={T`\approx-1.618`} start={S(7, 0.4)} end={cut8} size={48} center color={MUT} />
      <MarkDisc x={CARD_X[3] + CARD_W - 10} y={250} ok start={S(7, 0.6)} />
      {/* L9 both sides */}
      <Win from={S(8, 0)} to={cut9}>
        <E x={960} y={490} tex={T`\sqrt{x+2}=\dfrac{\sqrt5-1}{2}=x^2-2`} start={S(8, 0.2)} size={66} center />
      </Win>
      {/* L10-11 the sum */}
      <E x={960} y={490} stages={[[S(9, 0.2), T`\text{sum}=2+\dfrac{-1-\sqrt5}{2}`], [S(10, 0.1), T`\text{sum}=\dfrac42+\dfrac{-1-\sqrt5}{2}`], [S(10, 0.5), T`\text{sum}=\dfrac42+\dfrac{-1-\sqrt5}{2}=\dfrac{3-\sqrt5}{2}`]]} size={66} center />
      <Chip x={960} y={725} start={S(10, 0.8)} color={OK} size={58} center>Choice C:<Tex tex={T`\dfrac{3-\sqrt5}{2}`} size={52} color="#fff" /></Chip>
      <Chime start={S(10, 1) - 8} />
    </>
  );
};

// ---------- solution 2: mirror ----------
const Sol2Mirror: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const u1 = ease(f, S(4, 0.45), 14);
  const u2 = ease(f, S(4, 0.7), 14);
  return (
    <>
      <E x={110} y={125} tex={T`y=\sqrt{x+2},\quad y\ge0`} start={S(0, 0.35)} size={64} />
      <E x={110} y={235} stages={[[S(1, 0.2), T`y^2=x+2`], [S(1, 0.55), T`y^2=x+2\;\Rightarrow\;x=y^2-2`]]} size={64} />
      <Label x={540} y={355} start={S(2, 0.5)} size={42} color={GRN} center>the right side</Label>
      <Label x={1380} y={355} start={S(2, 0.5)} size={42} color={VIO} center>the root side</Label>
      <E x={540} y={410} tex={T`y=x^2-2`} start={S(2, 0.55)} size={70} center color={GRN} />
      <E x={1380} y={410} tex={T`x=y^2-2`} start={S(2, 0.75)} size={70} center color={VIO} />
      <Arrow x1={800} y1={445} x2={1120} y2={445} start={S(2, 0.8)} both color={MUT} />
      <Label x={960} y={370} start={S(2, 0.8)} size={48} color={MUT} center><Tex tex={T`x\leftrightarrow y`} size={54} color={MUT} /></Label>
      <E x={960} y={560} tex={T`y-x=x^2-y^2=(x-y)(x+y)`} start={S(3, 0.25)} size={64} center />
      <E x={960} y={695} tex={T`(x-y)\,(x+y+1)=0`} start={S(4, 0.2)} size={72} center />
      <div style={{ position: 'absolute', left: 540, top: 790, width: 190, height: 10, borderRadius: 5, background: BLU, transform: `scaleX(${u1})`, display: u1 > 0 ? 'block' : 'none' }} />
      <div style={{ position: 'absolute', left: 790, top: 790, width: 270, height: 10, borderRadius: 5, background: AMB, transform: `scaleX(${u2})`, display: u2 > 0 ? 'block' : 'none' }} />
    </>
  );
};

// ---------- solution 2: cases ----------
const Sol2Cases: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 958, top: 120, width: 4, height: 700, background: C.line }} />
      {/* case 1 */}
      <Chip x={480} y={120} start={4} color={BLU} size={52} center>Case 1: <Tex tex={T`y=x`} size={54} color="#fff" /></Chip>
      <E x={480} y={230} tex={T`x=x^2-2`} start={S(0, 0.25)} size={62} center />
      <E x={480} y={330} tex={T`x^2-x-2=0`} start={S(0, 0.5)} size={62} center />
      <Chip x={330} y={470} start={S(0, 0.8)} color={MUT} soft size={56} center><Tex tex="x=2" size={58} color={C.ink} /></Chip>
      <Chip x={640} y={470} start={S(0, 0.9)} color={MUT} soft size={56} center><Tex tex="x=-1" size={58} color={C.ink} /></Chip>
      <Strike x={545} y={500} w={190} start={S(1, 0.15)} />
      <MarkDisc x={730} y={450} ok={false} start={S(1, 0.25)} r={30} />
      <E x={480} y={590} tex={T`y=x=-1<0`} start={S(1, 0.25)} size={56} center color={RED} />
      <MarkDisc x={430} y={450} ok start={S(1, 0.6)} r={30} />
      {/* case 2 */}
      <Chip x={1440} y={120} start={S(2, 0.05)} color={AMB} size={52} center>Case 2: <Tex tex={T`y=-1-x`} size={54} color="#fff" /></Chip>
      <E x={1440} y={230} tex={T`x=(-1-x)^2-2`} start={S(2, 0.3)} size={58} center />
      <E x={1440} y={330} tex={T`x^2+x-1=0`} start={S(2, 0.55)} size={62} center />
      <Chip x={1180} y={470} start={S(2, 0.8)} color={MUT} soft size={44} center><Tex tex={T`x=${MI}`} size={48} color={C.ink} /></Chip>
      <Chip x={1700} y={470} start={S(2, 0.9)} color={MUT} soft size={44} center><Tex tex={T`x=${MM}`} size={48} color={C.ink} /></Chip>
      <E x={1440} y={660} tex={T`y\ge0\;\Rightarrow\;x\le-1`} start={S(3, 0.15)} size={58} center color={AMB} />
      <Strike x={1030} y={548} w={300} start={S(3, 0.5)} />
      <MarkDisc x={1390} y={435} ok={false} start={S(3, 0.6)} r={30} />
      <MarkDisc x={1890} y={435} ok start={S(3, 0.8)} r={30} />
    </>
  );
};

// ---------- solution 2: graph ----------
const SC = 100, OX = 640, OY = 500;
const Sol2Graph: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const par = ease(f, S(0, 0.08), Math.round(scene.lines[0].frames * 0.3));
  const diag = ease(f, S(0, 0.42), Math.round(scene.lines[0].frames * 0.15));
  const mir = ease(f, S(0, 0.62), Math.round(scene.lines[0].frames * 0.32));
  const split = ease(f, S(2, 0.08), 16);
  const starts = [S(1, 0.08), S(1, 0.28), S(1, 0.5), S(1, 0.7)];
  const verdict = [S(2, 0.45), S(2, 0.3), S(2, 0.3), S(2, 0.6)]; // (2,2) ok, (-1,-1) bad, (.618,-1.618) bad, (-1.618,.618) ok
  const okSet = [true, false, false, true];
  const dots: DotState[] = starts.map((st, i) => ({ s: f >= st ? pop(f, st) : 0, mode: f >= verdict[i] ? (okSet[i] ? 'ok' : 'bad') : 'n' }));
  const crossings = starts.filter((st) => f >= st).length;
  const rowStyle = (st: number): React.CSSProperties => ({ ...fadeUp(f, st, 12), display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' });
  return (
    <>
      <Ov><Graph sc={SC} ox={OX} oy={OY} par={par} diag={diag} mir={mir} split={split} dots={dots} /></Ov>
      <div style={{ position: 'absolute', left: 1390, top: 120, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={rowStyle(S(0, 0.08))}><div style={{ width: 70, height: 10, borderRadius: 5, background: GRN }} /><Tex tex={T`y=x^2-2`} size={54} color={GRN} /></div>
        <div style={rowStyle(S(0, 0.42))}><div style={{ width: 70, height: 0, borderTop: `8px dashed ${MUT}` }} /><Tex tex={T`y=x`} size={54} color={MUT} /></div>
        <div style={rowStyle(S(0, 0.62))}><div style={{ width: 70, height: 10, borderRadius: 5, background: VIO }} /><Tex tex={T`x=y^2-2`} size={54} color={VIO} /></div>
      </div>
      {crossings > 0 && (
        <div style={{ position: 'absolute', left: 1390, top: 410, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, starts[0], 10) }}>
          <span style={{ color: crossings === 4 ? OK : C.ink }}>{crossings}</span> crossing{crossings > 1 ? 's' : ''}
        </div>
      )}
      <Label x={1010} y={235} start={S(2, 0.25)} size={46} color={VIO}><Tex tex={T`y=\sqrt{x+2}`} size={50} color={VIO} /></Label>
      <Label x={1010} y={730} start={S(2, 0.2)} size={44} color={MUT}>not a <Tex tex={T`\sqrt{\;}`} size={48} color={MUT} /></Label>
      <Chip x={1390} y={520} start={S(2, 0.7)} color={OK} size={52}>2 of 4 survive</Chip>
      <Label x={1390} y={640} start={S(3, 0.45)} size={46} color={C.ink} w={470}>The root side undoes the other side.</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; eq: string; note: React.ReactNode; start: number }> = ({ x, y, letter, eq, note, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 300, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '18px 30px', ...fadeUp(f, start, 12) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
        <div style={{ width: 70, height: 70, flexShrink: 0, borderRadius: "50%", background: RED, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <Tex tex={eq} size={48} />
      </div>
      <div style={{ marginTop: 14, fontSize: 44, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={60} y={125} letter="A" eq={MM} note={<>just the second root: missed <Tex tex="x=2" size={48} color={RED} /></>} start={S(0, 0.1)} />
      <TrapCard x={980} y={125} letter="B" eq={T`\dfrac{1-\sqrt5}{2}=1+\dfrac{-1-\sqrt5}{2}`} note={<><Tex tex="x=-1" size={48} color={RED} />: right side <Tex tex="=-1<0" size={48} color={RED} /></>} start={S(1, 0.1)} />
      <TrapCard x={60} y={495} letter="D" eq={T`\dfrac{3+\sqrt5}{2}=2+\dfrac{-1+\sqrt5}{2}`} note={<>the wrong one of <Tex tex={T`\pm\sqrt5`} size={48} color={RED} /></>} start={S(2, 0.1)} />
      <TrapCard x={980} y={495} letter="E" eq={T`\dfrac{5+\sqrt5}{2}=2+\dfrac{1+\sqrt5}{2}`} note={<>wrong factor <Tex tex={T`\cancel{x^2-x-1}`} size={48} color={RED} /></>} start={S(3, 0.1)} />
    </>
  );
};

// ---------- variant ----------
const VARQ = T`\sqrt{x+3}=x^2-3`;
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={110} y={120} w={1700} h={720} start={0} color={VIO} width={7} />
      <Label x={960} y={145} start={4} size={64} color={VIO} center weight={900}>Your turn</Label>
      <E x={960} y={290} tex={VARQ} start={S(0, 0.5)} size={104} center />
      <E x={960} y={510} tex={T`\text{sum of all real }x=\,?`} start={S(0, 0.7)} size={72} center />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Label x={110} y={150} start={-30} size={46} w={1100}>Sum of all real <Tex tex="x" size={50} /> with</Label>
    <E x={650} y={290} tex={VARQ} start={-30} size={84} center />
    <Label x={110} y={470} start={-30} size={52} color={VIO} w={1100}>Square, factor, then check each root!</Label>
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const cut = S(3, 0) - 2;
  return (
    <>
      <Win from={0} to={cut}>
        <E x={110} y={125} tex={T`x^4-6x^2-x+6=0`} start={S(0, 0.3)} size={64} />
        <E x={110} y={240} tex={T`(x-1)(x+2)(x^2-x-3)`} start={S(1, 0.3)} size={64} />
        <E x={110} y={380} tex={T`x=1:\ \ x^2-3=-2`} start={S(2, 0.1)} size={58} />
        <MarkDisc x={880} y={410} ok={false} start={S(2, 0.3)} />
        <E x={110} y={500} tex={T`x=-2:\ \ \sqrt1=1=4-3`} start={S(2, 0.6)} size={58} />
        <MarkDisc x={1010} y={530} ok start={S(2, 0.85)} />
      </Win>
      <E x={110} y={140} tex={T`x^2-x-3=0\;\Rightarrow\;x^2-3=x\ge0`} start={S(3, 0.2)} end={S(4, 0) - 2} size={64} />
      <E x={110} y={270} tex={T`x=\dfrac{1\pm\sqrt{13}}{2}`} start={S(3, 0.55)} size={68} />
      <Win from={S(4, 0)} to={INF}>
        <E x={110} y={140} tex={T`x^2-x-3=0\;\Rightarrow\;x^2-3=x\ge0`} start={-5} size={64} />
      </Win>
      <Chip x={820} y={282} start={S(4, 0.1)} color={RED} soft size={46}><Tex tex={T`\dfrac{1-\sqrt{13}}{2}`} size={50} color={RED} /> out</Chip>
      <Chip x={1230} y={282} start={S(4, 0.3)} color={OK} soft size={46}><Tex tex={T`\dfrac{1+\sqrt{13}}{2}`} size={50} color={OK} /> keep</Chip>
      <Box x={90} y={460} w={1700} h={230} start={S(4, 0.5)} color={OK} width={7} fill="#f2fff7" />
      <E x={960} y={480} stages={[[S(4, 0.5), T`\text{sum}=-2+\dfrac{1+\sqrt{13}}{2}`], [S(4, 0.8), T`\text{sum}=-2+\dfrac{1+\sqrt{13}}{2}=\dfrac{\sqrt{13}-3}{2}`]]} size={66} center />
      <Chime start={S(4, 1) - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const stamp = f >= S(1, 0.55) ? pop(f, S(1, 0.55)) : 0;
  return (
    <>
      <Chip x={300} y={170} start={S(0, 0.2)} color={GRN} size={58} center>1 Square</Chip>
      <Arrow x1={440} y1={205} x2={650} y2={205} start={S(0, 0.4)} />
      <Chip x={960} y={170} start={S(0, 0.45)} color={VIO} size={58} center>2 Factor (easy roots)</Chip>
      <Arrow x1={1270} y1={205} x2={1440} y2={205} start={S(0, 0.7)} />
      <Chip x={1650} y={170} start={S(0, 0.75)} color={BLU} size={58} center>3 Check each</Chip>
      <Chip x={960} y={400} start={S(1, 0.15)} color={VIO} soft size={64} center>A square root is never negative</Chip>
      <div style={{ position: 'absolute', left: 960, top: 620, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 80, opacity: f >= S(1, 0.45) ? 1 : 0 }}>
        <div style={{ position: 'relative', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, padding: '6px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`x=-1`} size={72} />
          <div style={{ position: 'absolute', right: -78, top: -50, transform: `scale(${stamp}) rotate(-12deg)` }}>
            <svg width={100} height={100} viewBox="-30 -30 60 60"><circle r={29} fill={RED} /><path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></svg>
          </div>
        </div>
        <div style={{ fontSize: 54, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>a fake root</div>
      </div>
      <SignOff start={S(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-square': Sol1Square,
  'sol1-factor': Sol1Factor,
  'sol1-check': Sol1Check,
  'sol2-mirror': Sol2Mirror,
  'sol2-cases': Sol2Cases,
  'sol2-graph': Sol2Graph,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation and the graph with four neutral "?" crossings. No answer, no marks.
export const Thumb: React.FC = () => {
  const dots: DotState[] = [0, 1, 2, 3].map(() => ({ s: 1.15, mode: 'n', q: true }));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', 'Survive?']}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
        <Tex tex={EQ} size={62} />
        <svg width={520} height={520} viewBox="0 0 520 520">
          <Graph sc={80} ox={240} oy={280} dots={dots} numbers={false} />
        </svg>
      </div>
    </ThumbFrame>
  );
};
void clamp;
