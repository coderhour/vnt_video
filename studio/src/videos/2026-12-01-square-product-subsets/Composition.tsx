import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-square-product-subsets';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // even / +c
const VIO = C.violet; // odd / -c
const OK = C.green;
const RED = C.red;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (value.length > 3 ? 0.55 : 1), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};


const MUT = C.muted;
const gl = (f: number, w: [number, number]) => ease(f, w[0], 8) * (1 - ease(f, w[1] - 8, 8));


const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = false, size = 60 }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={ok ? OK : RED} weight={900}>{ok ? '✓' : '✗'}</Label>
);

const GOLD = '#fbbf24';
const PR = [2, 3, 5, 7, 11, 13, 17, 19];
const FREE = [1, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20];
const FREE12 = [1, 4, 6, 8, 9, 10, 12];
const PR12 = [2, 3, 5, 7, 11];

// ---------- figure A: the number tiles ----------
type TS = { p?: number; g?: number; ring?: number; out?: number; pulse?: number; cross?: number; tog?: number; glow?: number };
const tilePos = (k: number, cols = 5): [number, number] => [100 + ((k - 1) % cols) * 130, 190 + Math.floor((k - 1) / cols) * 130];

const Tiles: React.FC<{ n?: number; cols?: number; st?: (k: number, f: number) => TS; from?: number; end?: number }> = ({ n = 20, cols = 5, st = () => ({}), from = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8));
  return (
    <Ov>
      <g opacity={o}>
        {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
          const s: TS = st(k, f);
          const [x, y] = tilePos(k, cols);
          const p = s.p ?? 0, g = s.g ?? 0, ring = s.ring ?? 0, out = s.out ?? 0, pulse = s.pulse ?? 0;
          const sc = 1 + 0.14 * pulse + 0.04 * ring;
          const lift = -6 * ring;
          const tog = s.tog;
          return (
            <g key={k} transform={`translate(${x + 55},${y + 55 + lift}) scale(${sc}) translate(-55,-55)`} opacity={1 - 0.65 * out} style={s.glow ? { filter: `drop-shadow(0 0 18px ${GOLD})` } : undefined}>
              <rect width={110} height={110} rx={18} fill="#fff" stroke="#d1d5db" strokeWidth={4} />
              <rect width={110} height={110} rx={18} fill="rgba(12,194,129,0.16)" stroke={C.primary} strokeWidth={5} opacity={g * (1 - p)} />
              <rect width={110} height={110} rx={18} fill={VIO} opacity={p} />
              {s.glow ? <rect width={110} height={110} rx={18} fill="none" stroke={GOLD} strokeWidth={10} opacity={s.glow} /> : null}
              <text x={55} y={tog === undefined ? 57 : 46} fontSize={56} fontWeight={900} fill={p > 0.5 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{k}</text>
              {tog !== undefined && (
                <g transform="translate(25,76)">
                  <rect width={60} height={24} rx={12} fill={tog > 0.5 ? C.primary : '#d1d5db'} />
                  <circle cx={12 + 36 * tog} cy={12} r={9} fill="#fff" />
                </g>
              )}
              {ring > 0 && <rect x={-8} y={-8} width={126} height={126} rx={24} fill="none" stroke={C.ink} strokeWidth={8} opacity={ring} />}
              {(s.cross ?? 0) > 0 && (
                <g opacity={s.cross} stroke={RED} strokeWidth={10} strokeLinecap="round">
                  <line x1={8} y1={8} x2={102} y2={102} />
                  <line x1={102} y1={8} x2={8} y2={102} />
                </g>
              )}
            </g>
          );
        })}
      </g>
    </Ov>
  );
};

// a 0..1 window value: rises at a, falls at b
const win01 = (f: number, a: number, b = INF) => ease(f, a, 6) * (1 - ease(f, b, 6));

// ---------- figure B: the lights ----------
const Lights: React.FC<{ ps?: number[]; xs?: (i: number) => number; y?: number; r?: number; flips?: Record<number, number[]>; from?: number; end?: number; slide?: number; ls?: number; calm?: [number, number] }> = ({
  ps = PR, xs = (i) => 900 + 130 * i, y = 260, r = 38, flips = {}, from = -99, end = INF, slide = INF, ls = 48, calm,
}) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const sl = slide < INF ? ease(f, slide, 18) : 1;
  const o = (slide < INF ? sl : ease(f, from, 10)) * (1 - ease(f, end - 8, 8));
  const dx = (1 - sl) * 700;
  return (
    <Ov>
      <g opacity={o} transform={`translate(${dx},0)`}>
        {ps.map((p, i) => {
          const fl = flips[p] ?? [];
          const done = fl.filter((t) => f >= t);
          const on = done.length % 2 === 1;
          const lf = done.length ? done[done.length - 1] : -999;
          const pp = Math.min(1, Math.max(0, (f - lf) / 6));
          const sc = 1 + 0.28 * Math.sin(Math.PI * pp);
          const cx = xs(i);
          return (
            <g key={p}>
              {calm && <circle cx={cx} cy={y} r={r + 14} fill="none" stroke={OK} strokeWidth={8} opacity={win01(f, calm[0], calm[1]) * 0.9} />}
              {on && <circle cx={cx} cy={y} r={r * 1.7} fill={GOLD} opacity={0.28} style={{ filter: 'blur(8px)' }} />}
              <circle cx={cx} cy={y} r={r * sc} fill={on ? GOLD : '#e5e7eb'} stroke={on ? '#f59f0a' : '#9ca3af'} strokeWidth={5} />
              <text x={cx} y={y + r + ls * 0.9} fontSize={ls} fontWeight={900} fill={C.ink} textAnchor="middle" fontFamily="inherit">{p}</text>
            </g>
          );
        })}
      </g>
    </Ov>
  );
};

// a strip of 8 pattern dots driven by the same flips
const Strip: React.FC<{ x: number; y: number; ps?: number[]; flips: Record<number, number[]>; from: number; end?: number; r?: number }> = ({ x, y, ps = PR, flips, from, end = INF, r = 22 }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8));
  return (
    <Ov>
      <g opacity={o}>
        <rect x={x - 16} y={y - r - 12} width={ps.length * 64 + 0} height={2 * r + 24} rx={22} fill="#fff" stroke={C.line} strokeWidth={4} />
        {ps.map((p, i) => {
          const on = (flips[p] ?? []).filter((t) => f >= t).length % 2 === 1;
          return <circle key={p} cx={x + 16 + i * 64} cy={y} r={r} fill={on ? GOLD : '#e5e7eb'} stroke={on ? '#f59f0a' : '#9ca3af'} strokeWidth={3} />;
        })}
      </g>
    </Ov>
  );
};

// ---------- question card ----------
const CHOICES = ['2,047', '4,094', '4,095', '4,096', '8,191'];
const QCard: React.FC<{ x: number; y: number; w?: number; t: number; chT?: (i: number) => number; lit?: number; ok?: number; showChips?: boolean }> = ({ x, y, w = 1000, t, chT = () => -99, lit = -1, ok = INF, showChips = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 440, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 26, width: w - 80, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        How many non-empty subsets of <Tex tex={T`\{1,2,\ldots,20\}`} size={48} /> have a product that is a perfect square?
      </div>
      {showChips && (
        <div style={{ position: 'absolute', left: x + 40, top: y + 226, width: 3 * 290, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {CHOICES.map((c, i) => {
            const isOk = f >= ok && i === 2;
            const on = i === lit;
            const read = f >= chT(i);
            return (
              <div key={i} style={{ ...fadeUp(f, t + 14, 10), width: 270, boxSizing: 'border-box', textAlign: 'center', background: isOk ? OK : on ? VIO : read ? C.violetSoft : '#f3f4f8', color: isOk || on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 10px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
                <span style={{ fontSize: 46, marginRight: 10, opacity: 0.75 }}>{'ABCDE'[i]}</span>{c}{isOk ? ' ✓' : ''}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

// ---------- intro ----------
const Cards: React.FC<{ start: number; end?: number; y?: number; tick?: number }> = ({ start, end = INF, y = 520, tick = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = f >= tick;
  const cw = 470;
  return (
    <>
      {[['A few dozen', 0], ['Thousands', 1]].map(([lab, i]) => {
        const good = t && i === 1;
        return (
          <div key={lab as string} style={{ position: 'absolute', left: 880 + (i as number) * (cw + 50), top: y, width: cw, height: 170, boxSizing: 'border-box', background: good ? 'rgba(33,196,93,0.14)' : '#fff', border: `6px solid ${good ? OK : C.line}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: t && i === 0 ? MUT : C.ink, opacity: ease(f, start + (i as number) * 8, 10) * (1 - ease(f, end - 8, 8)), transform: `scale(${pop(f, start + (i as number) * 8)})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            {lab as string}{good ? <span style={{ color: OK, marginLeft: 14 }}>✓</span> : null}
          </div>
        );
      })}
    </>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tiles from={0} st={(k, ff) => ({ pulse: ff < S(0, 0.9) ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (ff - (3 + k * 3)) / 14)))) * 0.6 : 0 })} />
      <Label x={880} y={190} start={S(0, 0.25)} size={66} color={C.ink} weight={900}>about 1,000,000 subsets</Label>
      <Eq x={880} y={285} tex={T`2^{20}-1=1{,}048{,}575`} start={S(0, 0.4)} size={52} color={MUT} />
      <Eq x={880} y={385} tex={T`\times\ \cdots\ \times\ \ ?\ =\ \text{perfect square?}`} start={S(0, 0.6)} size={64} />
      <Cards start={S(0, 0.6)} />
      <div style={{ position: 'absolute', left: 880, top: 730, transform: `scale(${f >= S(0, 0.85) ? pop(f, S(0, 0.85)) : 0})`, transformOrigin: '0 50%', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 48px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>Guess first!</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const chT = (i: number) => (i < 3 ? S(1, [0.02, 0.36, 0.66][i]) : S(2, [0.02, 0.42][i - 3]));
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= chT(i) && f < (i < 4 ? chT(i + 1) : S(2, 0.9)))[0] ?? -1;
  return (
    <>
      <Tiles from={-99} />
      <QCard x={880} y={130} t={S(0, 0)} chT={chT} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const picked = (set: number[], a: number, b = INF) => (k: number, f: number): TS => ({ ring: set.includes(k) ? win01(f, a, b) : 0 });
  return (
    <>
      <Tiles
        st={(k, f) => {
          const r1 = [4, 9].includes(k) ? win01(f, S(0, 0.3), S(0, 0.6)) : 0;
          const r2 = [2, 3, 6].includes(k) ? win01(f, S(2, 0.2), S(3, 0)) : 0;
          const r3 = k === 1 ? win01(f, S(3, 0.25)) : 0;
          return { ring: Math.max(r1, r2, r3) };
        }}
      />
      <Win from={0} to={S(1, 0) + 6}>
        <Eq x={880} y={200} tex={T`\{1,2,3,\ldots,20\}`} start={S(0, 0.05)} size={76} />
        <Label x={880} y={330} start={S(0, 0.55)} size={56} color={VIO}>non-empty: at least 1</Label>
      </Win>
      <Win from={S(1, 0) - 2} to={S(3, 0) + 6}>
        <Eq x={880} y={230} tex={T`36=6\times 6`} start={S(1, 0.45)} size={80} />
      </Win>
      <Win from={S(2, 0) - 2} to={S(3, 0) + 6}>
        <Eq x={880} y={400} tex={T`2\times3\times6=36=6^2`} start={S(2, 0.35)} size={64} />
        <Mk x={1560} y={394} start={S(2, 0.7)} ok />
      </Win>
      <Win from={S(3, 0) - 2}>
        <Eq x={880} y={400} tex={T`1=1\times1=1^2`} start={S(3, 0.4)} size={64} />
        <Mk x={1400} y={394} start={S(3, 0.75)} ok />
      </Win>
    </>
  );
};

// ---------- pause 1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} t={-99} chT={() => -99} />
    <Countdown scene={scene} seconds={5} x={1500} y={540} tick={TICK} />
  </>
);

// ---------- sol1-lights ----------
const Sol1Lights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const toks: [string, string][] = [['2', GRN], ['×', C.ink], ['2', GRN], ['×', C.ink], ['3', VIO], ['×', C.ink], ['3', VIO]];
  const hl = [S(3, 0.12), S(3, 0.34), S(3, 0.56), S(3, 0.78)];
  const hlOf = (idx: number) => {
    const j = [0, 2, 4, 6].indexOf(idx);
    if (j < 0) return 0;
    return Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hl[j]) / 14)));
  };
  const X0 = 540;
  const flips = { 2: [hl[0], hl[1]], 3: [hl[2], hl[3]] };
  return (
    <>
      <Label x={230} y={170} start={S(1, 0.4)} size={96} weight={900}>36 =</Label>
      {toks.map(([t, c], k) => (
        <Label key={k} x={X0 + k * 110 + 50} y={170} center start={S(1, 0.5 + k * 0.05)} size={96} color={c} weight={900}>
          <span style={{ display: 'inline-block', transform: `scale(${1 + 0.35 * hlOf(k)})` }}>{t}</span>
        </Label>
      ))}
      <Ov>
        {f >= S(2, 0.05) && (
          <g fill="none" strokeWidth={6} strokeLinecap="round" opacity={ease(f, S(2, 0.05), 12)}>
            <path d={`M${X0},310 v16 H${X0 + 210} v-16`} stroke={GRN} />
            <path d={`M${X0 + 440},310 v16 H${X0 + 650} v-16`} stroke={VIO} />
          </g>
        )}
      </Ov>
      <Label x={X0 + 105} y={345} center start={S(2, 0.15)} size={52} color={GRN}>2: twice</Label>
      <Label x={X0 + 545} y={345} center start={S(2, 0.25)} size={52} color={VIO}>3: twice</Label>
      <Label x={1320} y={320} start={S(2, 0.45)} size={60} color={OK}>→ even ✓</Label>
      <Lights ps={[2, 3]} xs={(i) => [X0 + 105, X0 + 545][i]} y={580} r={58} ls={56} flips={flips} from={S(3, 0)} />
      <Eq x={960} y={740} center tex={T`\text{square}\iff\text{every light}\ \text{OFF}`} start={S(4, 0.2)} size={68} />
    </>
  );
};

// ---------- sol1-primes ----------
const Sol1Primes: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const pT = (k: number) => S(0, 0.12 + PR.indexOf(k) * 0.1);
  const t7 = [S(3, 0.2), S(3, 0.62)];
  const flips = { 7: t7 };
  const arrowT = (i: number) => S(2, 0.08 + i * 0.07);
  const f = useCurrentFrame();
  return (
    <>
      <Ov>
        {f >= arrowT(0) && f < S(4, 0) && (
          <g opacity={1 - ease(f, S(4, 0) - 8, 8)}>
            {PR.map((p, i) => {
              const [tx, ty] = tilePos(p);
              const cx = 900 + 130 * i;
              const pr = ease(f, arrowT(i), 20);
              if (pr <= 0) return null;
              const sx = tx + 110, sy = ty + 55;
              const d = `M${sx},${sy} C${sx + 160},${sy} ${cx},${120} ${cx},${222}`;
              return (
                <g key={p}>
                  <path d={d} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="1000" strokeDashoffset={1000 * (1 - pr)} opacity={0.75} pathLength={1000} />
                  {pr > 0.95 && <polygon points={`${cx - 12},${210} ${cx + 12},${210} ${cx},${226}`} fill={VIO} />}
                </g>
              );
            })}
          </g>
        )}
      </Ov>
      <Tiles
        st={(k, ff) => ({
          p: PR.includes(k) ? ease(ff, pT(k), 8) : 0,
          ring: k === 7 ? Math.max(win01(ff, t7[0], t7[0] + 12), win01(ff, t7[1], t7[1] + 12)) : 0,
        })}
      />
      <Lights flips={flips} slide={S(0, 0.88)} />
      <Eq x={880} y={440} tex={T`8\text{ primes}\to 8\text{ lights}`} start={S(1, 0.2)} end={S(3, 0)} size={64} />
      <Label x={880} y={520} start={S(3, 0.1)} end={S(4, 0)} size={56} color={VIO}>tap 7: only light 7 flips</Label>
      <Chip x={415} y={108} center start={S(4, 0.15)} color={VIO} size={50}>fix-it buttons</Chip>
    </>
  );
};

// ---------- sol1-free ----------
const Sol1Free: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const gT = (k: number) => S(0, 0.45 + FREE.indexOf(k) * 0.03);
  const pulseT = (k: number) => S(1, 0.06 + FREE.indexOf(k) * 0.074);
  const flips = { 2: [S(3, 0.16), S(3, 0.46)], 3: [S(3, 0.25), S(4, 0.3)], 5: [S(3, 0.55), S(4, 0.42)] };
  return (
    <>
      <Tiles
        st={(k, f) => {
          const isP = PR.includes(k);
          const pu = FREE.includes(k) ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseT(k)) / 16))) : 0;
          const pick = k === 6 ? win01(f, S(2, 0.45), S(5, 0.9)) : k === 10 ? win01(f, S(2, 0.7), S(5, 0.9)) : k === 3 ? win01(f, S(4, 0.3), S(5, 0.9)) : k === 5 ? win01(f, S(4, 0.42), S(5, 0.9)) : 0;
          return { p: isP ? 1 : 0, g: isP ? 0 : ease(f, gT(k), 8), pulse: pu, ring: pick };
        }}
      />
      <Lights flips={flips} calm={[S(5, 0.1), S(5, 0.7)]} />
      <Label x={880} y={395} start={S(0, 0.5)} size={50} color={C.primary}>free pile (12)</Label>
      <Label x={1330} y={395} start={S(0, 0.65)} size={50} color={VIO}>fix-it buttons (8)</Label>
      <Eq x={880} y={450} tex={T`6=2\times3`} start={S(3, 0.1)} size={58} />
      <Eq x={1230} y={450} tex={T`10=2\times5`} start={S(3, 0.42)} size={58} />
      <Eq x={880} y={560} tex={T`6\times10\times3\times5=900`} start={S(4, 0.5)} size={64} />
      <Eq x={880} y={670} tex={T`900=30^2`} start={S(5, 0.15)} size={72} />
      <Mk x={1250} y={664} start={S(5, 0.45)} ok />
    </>
  );
};

// ---------- sol1-count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const togStart = (k: number) => S(3, 0.1 + FREE.indexOf(k) * 0.045);
  const pat = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1];
  return (
    <>
      <Tiles
        st={(k, ff) => {
          const isP = PR.includes(k);
          const out = [11, 13, 17, 19].includes(k) ? ease(ff, S(1, 0.4), 10) : 0;
          const j = FREE.indexOf(k);
          let tog: number | undefined;
          if (j >= 0 && ff >= togStart(k)) {
            const a = pat[j];
            tog = ease(ff, S(3, 0.62) + j * 3, 8) > 0 ? a + (1 - 2 * a) * ease(ff, S(3, 0.62) + j * 3, 8) : a;
          }
          return { p: isP ? 1 : 0, g: isP ? 0 : 1, out, tog };
        }}
      />
      <Lights />
      <Win from={S(0, 0) - 2} to={S(2, 0) + 6}>
        <Label x={880} y={520} start={S(0, 0.25)} size={56} color={C.ink}>on → press it, off → leave it</Label>
      </Win>
      <Ov>
        {f >= S(1, 0.3) && f < S(2, 0) + 6 && (
          <g opacity={ease(f, S(1, 0.3), 10) * (1 - ease(f, S(2, 0), 6))}>
            <path d="M1420,392 v16 H1810 v-16" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
      </Ov>
      <Label x={1615} y={415} center start={S(1, 0.3)} end={S(2, 0) + 6} size={50} color={RED}>never flipped</Label>
      <Win from={S(2, 0) - 2} to={S(3, 0) + 6}>
        <Label x={880} y={450} start={S(2, 0.3)} size={56} weight={900}>any pick from the 12</Label>
        <Label x={880} y={525} start={S(2, 0.5)} size={56} color={VIO}>⇅  and back</Label>
        <Label x={880} y={600} start={S(2, 0.65)} size={56} weight={900} color={C.primary}>exactly 1 square subset</Label>
      </Win>
      <Win from={S(3, 0) - 2} to={S(5, 0) + 6}>
        <Eq x={880} y={440} tex={T`2\times2\times\cdots\times2\ (12\text{ times})`} start={S(3, 0.3)} size={56} />
        <Eq x={880} y={530} tex={T`=2^{12}=4{,}096`} start={S(3, 0.7)} size={76} />
      </Win>
      <Win from={S(4, 0) - 2} to={S(5, 0) + 6}>
        <Eq x={880} y={650} tex={T`\varnothing\ \text{(pick nothing)}`} start={S(4, 0.2)} size={60} />
        <Ov>
          <line x1={880} y1={690} x2={1390} y2={690} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - ease(f, S(4, 0.45), 14))} />
        </Ov>
        <Chip x={1420} y={650} start={S(4, 0.6)} color={RED} size={46}>non-empty!</Chip>
      </Win>
      <Win from={S(5, 0) - 2} to={S(6, 0) + 6}>
        <Eq x={880} y={440} tex={T`4{,}096-1=`} start={S(5, 0.35)} size={80} />
        <Eq x={1200} y={440} tex={T`4{,}095`} start={S(5, 0.58)} size={80} />
        <QChips start={S(5, 0.75)} />
        <Badge x={1775} y={515} value="4,095" start={S(5, 0.8)} r={120} />
      </Win>
      <Chime start={S(5, 0.96)} />
      <Cards start={S(6, 0.05)} y={400} tick={S(6, 0.4)} />
      <Eq x={880} y={620} tex={T`\dfrac{4{,}095}{1{,}048{,}575}<1\%`} start={S(6, 0.6)} size={64} />
    </>
  );
};

// the five choices again, with C ticked
const QChips: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 880, top: 640, width: 3 * 280, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, start, 10) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ width: 260, boxSizing: 'border-box', textAlign: 'center', background: i === 2 ? OK : '#f3f4f8', color: i === 2 ? '#fff' : MUT, borderRadius: 18, padding: '4px 8px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 44, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}{i === 2 ? ' ✓' : ''}
        </div>
      ))}
    </div>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const flips = {
    2: [S(0, 0.45), S(3, 0.45), S(3, 0.8), S(7, 0.1)],
    3: [S(0, 0.5), S(7, 0.1)],
    7: [S(0, 0.7), S(7, 0.1)],
  };
  const flipsB = { 2: [S(4, 0.2)], 3: [S(4, 0.2)], 7: [S(4, 0.2)] };
  void flipsB;
  const fill = ease(f, S(5, 0.2), 120);
  const CELL = 20;
  return (
    <>
      <Tiles
        st={(k, ff) => {
          const six = [6, 7].includes(k) ? win01(ff, S(0, 0.3), S(7, 0)) : 0;
          const two = k === 2 ? win01(ff, S(3, 0.45), S(3, 0.8)) : 0;
          return { p: PR.includes(k) ? 1 : 0, g: PR.includes(k) ? 0 : 1, ring: Math.max(six, two) };
        }}
      />
      <Lights flips={flips} />
      <Win from={0} to={S(3, 0) + 6}>
        <Strip x={900} y={440} flips={flips} from={S(0, 0.75)} />
        <Label x={1440} y={410} start={S(0, 0.85)} size={50} color={MUT}>{'{6, 7}'}</Label>
      </Win>
      <Win from={S(1, 0) - 2} to={S(3, 0) + 6}>
        <Eq x={880} y={540} tex={T`2\times\cdots\times2\ (8\text{ lights})=2^{8}=256`} start={S(1, 0.35)} size={52} />
      </Win>
      <Win from={S(2, 0) - 2} to={S(3, 0) + 6}>
        <Eq x={880} y={650} tex={T`2^{20}=1{,}048{,}576\ \text{(with }\varnothing)`} start={S(2, 0.4)} size={52} />
      </Win>
      <Win from={S(3, 0) - 2} to={S(4, 0) + 6}>
        <Strip x={900} y={440} flips={flips} from={S(3, 0.05)} />
        <Eq x={880} y={540} tex={T`\{6,7\}\ \Longleftrightarrow\ \{2,6,7\}`} start={S(3, 0.3)} size={64} />
        <Label x={880} y={650} start={S(3, 0.7)} size={52} color={VIO}>only light 2 changes</Label>
      </Win>
      <Win from={S(4, 0) - 2} to={S(5, 0) + 6}>
        <Strip x={900} y={440} flips={{ 2: [-1], 3: [-1], 7: [-1] }} from={S(4, 0.05)} />
        <Label x={1450} y={400} start={S(4, 0.15)} size={50} color={MUT}>{'{6, 7}'}</Label>
        <Label x={1000} y={490} start={S(4, 0.25)} size={64} color={VIO} weight={900}>⇅</Label>
        <Strip x={900} y={600} flips={{ 3: [-1], 7: [-1] }} from={S(4, 0.3)} />
        <Label x={1450} y={560} start={S(4, 0.35)} size={50} color={MUT}>{'{2, 6, 7}'}</Label>
        <Label x={880} y={680} start={S(4, 0.5)} size={54} color={C.ink}>one for one → equal counts</Label>
      </Win>
      <Win from={S(5, 0) - 2} to={S(8, 0) + 6}>
        <Ov>
          <rect x={880} y={500} width={CELL * 16 + 8} height={CELL * 16 + 8} rx={10} fill="#fff" stroke={C.line} strokeWidth={4} />
          {Array.from({ length: 256 }, (_, i) => {
            const cx = 884 + (i % 16) * CELL, cy = 504 + Math.floor(i / 16) * CELL;
            const h = (CELL - 3) * fill;
            const allOff = i === 0 && f >= S(7, 0.15);
            return (
              <g key={i}>
                <rect x={cx} y={cy} width={CELL - 3} height={CELL - 3} rx={3} fill="#eef0f5" />
                <rect x={cx} y={cy + (CELL - 3) - h} width={CELL - 3} height={h} rx={3} fill={allOff ? OK : C.primary} opacity={allOff ? 1 : 0.75} />
              </g>
            );
          })}
          {f >= S(7, 0.15) && <rect x={880} y={500} width={CELL + 8} height={CELL + 8} rx={6} fill="none" stroke={OK} strokeWidth={6} opacity={ease(f, S(7, 0.15), 8)} />}
        </Ov>
        <Label x={1250} y={560} start={S(5, 0.3)} end={S(7, 0)} size={50} color={C.primary} w={600}>256 cells, all fill to the same level</Label>
      </Win>
      <Win from={S(6, 0) - 2} to={S(7, 0) + 6}>
        <Eq x={880} y={400} tex={T`2^{20}\div2^{8}=2^{12}=4{,}096\ \text{each}`} start={S(6, 0.45)} size={56} />
      </Win>
      <Win from={S(7, 0) - 2}>
        <Eq x={1260} y={640} tex={T`4{,}096-1=4{,}095`} start={S(7, 0.5)} size={60} />
        <Label x={1260} y={560} start={S(7, 0.2)} size={46} color={OK} w={600}>all lights off</Label>
      </Win>
    </>
  );
};

const Sol2When: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={330} y={200} w={1260} h={480} start={S(0, 0.05)} color={VIO} />
      <Label x={960} y={235} center start={S(0, 0.1)} size={64} color={VIO} weight={900}>Pick it when:</Label>
      <Label x={400} y={360} start={S(0, 0.5)} size={60}>• the total is huge</Label>
      <Label x={400} y={480} start={S(0, 0.7)} size={60} w={1120}>• one-number flips reach every pattern</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: string; children: React.ReactNode }> = ({ from, to = INF, title, children }) => (
  <Win from={from} to={to}>
    <Box x={250} y={150} w={1420} h={600} start={from} color={RED}>
      <div style={{ position: 'absolute', left: 40, top: 20, fontSize: 60, fontWeight: 900, color: RED }}>{title}</div>
    </Box>
    {children}
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard from={S(0, 0)} to={S(1, 0)} title="D · 4,096">
        <Eq x={960} y={330} center tex={T`4{,}096=2^{12}`} start={S(0, 0.3)} size={84} />
        <Eq x={960} y={500} center tex={T`\text{includes }\varnothing\ \ \times`} start={S(0, 0.6)} size={72} color={RED} />
      </TrapCard>
      <TrapCard from={S(1, 0)} to={S(3, 0)} title="B · 4,094">
        <Eq x={960} y={310} center tex={T`4{,}094=4{,}096-2`} start={S(1, 0.4)} size={80} />
        <Eq x={960} y={420} center tex={T`(\varnothing\text{ and }\{1\})`} start={S(1, 0.7)} size={64} color={RED} />
        <Eq x={760} y={560} center tex={T`\{1\}:\ 1=1^2`} start={S(2, 0.3)} size={72} color={OK} />
        <Mk x={1030} y={552} start={S(2, 0.6)} ok size={72} />
      </TrapCard>
      <TrapCard from={S(3, 0)} to={S(5, 0)} title="A · 2,047">
        <Eq x={960} y={310} center tex={T`2{,}047=2^{11}-1`} start={S(3, 0.4)} size={80} />
        <Eq x={800} y={480} center tex={T`12-1=11\ \text{free (forgot 1)}`} start={S(4, 0.25)} size={60} color={RED} />
        <Ov>
          {f >= S(4, 0.4) && (
            <g transform="translate(1350,430)" opacity={ease(f, S(4, 0.4), 10)}>
              <rect width={110} height={110} rx={18} fill="#fff" stroke="#d1d5db" strokeWidth={4} />
              <text x={55} y={57} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">1</text>
              <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, S(4, 0.55), 10)}><line x1={8} y1={8} x2={102} y2={102} /><line x1={102} y1={8} x2={8} y2={102} /></g>
            </g>
          )}
        </Ov>
      </TrapCard>
      <TrapCard from={S(5, 0)} title="E · 8,191">
        <Eq x={960} y={310} center tex={T`8{,}191=2^{13}-1`} start={S(5, 0.4)} size={80} />
        <Eq x={780} y={480} center tex={T`12+1=13\ \text{free (19 joined)}`} start={S(6, 0.15)} size={58} color={RED} />
        <Lights ps={[19]} xs={() => 1450} y={500} r={42} ls={52} from={S(6, 0.3)} />
        <Label x={1450} y={620} center start={S(6, 0.55)} size={46} color={VIO} w={600}>only tile 19 flips it</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 150, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 12) }}>
        How many non-empty subsets of <Tex tex={T`\{1,\ldots,12\}`} size={52} /> have a square product?
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Tiles n={12} cols={4} from={0} />
    <VQ start={at(scene, 0, 0.3)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Tiles n={12} cols={4} from={-99} />
    <VQ start={-99} />
    <Countdown scene={scene} seconds={5} x={1400} y={650} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const pT = (k: number) => S(0, 0.2 + PR12.indexOf(k) * 0.1);
  const gT = (k: number) => S(1, 0.3 + FREE12.indexOf(k) * 0.08);
  return (
    <>
      <Tiles n={12} cols={4} from={-99} st={(k, f) => ({ p: PR12.includes(k) ? ease(f, pT(k), 8) : 0, g: FREE12.includes(k) ? ease(f, gT(k), 8) : 0 })} />
      <Lights ps={PR12} slide={S(0, 0.55)} />
      <Chip x={880} y={420} start={S(0, 0.7)} color={VIO} size={48} soft>5 fix-it buttons</Chip>
      <Chip x={1330} y={420} start={S(1, 0.7)} color={C.primary} size={48} soft>7 free</Chip>
      <Eq x={880} y={540} tex={T`2^{7}=128`} start={S(2, 0.2)} size={80} />
      <Eq x={880} y={650} tex={T`128-1=`} start={S(2, 0.55)} size={80} />
      <Eq x={1150} y={650} tex={T`127`} start={S(2, 0.8)} size={80} />
      <Badge x={1650} y={640} value="127" start={S(2, 0.8)} r={120} />
      <Chime start={S(2, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tiles from={0} st={(k) => ({ p: PR.includes(k) ? 1 : 0, g: PR.includes(k) ? 0 : 1 })} />
      <Box x={860} y={150} w={1020} h={210} start={S(1, 0.15)} color={OK} />
      <Label x={900} y={170} start={S(1, 0.2)} size={58} w={940} weight={900}>perfect square ⇔ every prime an even number of times</Label>
      <Label x={880} y={480} start={S(2, 0.5)} size={56} w={980} color={VIO} weight={900}>pick the rest freely, the primes fix the lights</Label>
      <SignOff start={S(3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-lights': Sol1Lights,
  'sol1-primes': Sol1Primes,
  'sol1-free': Sol1Free,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  'sol2-when': Sol2When,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1-20 tiles, 2, 3, 6 glowing, a "× = ?²" bubble. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Dozens or', <span key="t" style={{ color: VIO }}>Thousands?</span>]}>
    <svg width={570} height={560} viewBox="-10 -125 650 650" style={{ display: 'block', overflow: 'visible' }}>
      {Array.from({ length: 20 }, (_, i) => i + 1).map((k) => {
        const x = ((k - 1) % 5) * 130, y = Math.floor((k - 1) / 5) * 130;
        const hot = [2, 3, 6].includes(k);
        return (
          <g key={k} transform={`translate(${x},${y})`} style={hot ? { filter: `drop-shadow(0 0 16px ${GOLD})` } : undefined}>
            <rect width={110} height={110} rx={18} fill={hot ? '#fff7d6' : '#fff'} stroke={hot ? GOLD : '#d1d5db'} strokeWidth={hot ? 9 : 4} />
            <text x={55} y={57} fontSize={62} fontWeight={900} fill={hot ? C.ink : C.muted} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{k}</text>
          </g>
        );
      })}
      <g transform="translate(120,-110)">
        <rect width={400} height={110} rx={55} fill={VIO} />
        <polygon points="70,108 110,108 60,150" fill={VIO} />
        <text x={200} y={58} fontSize={74} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="inherit">× = ?²</text>
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void NUNITO;
