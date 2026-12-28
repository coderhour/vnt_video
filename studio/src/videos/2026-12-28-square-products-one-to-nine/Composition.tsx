import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-square-products-one-to-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const GOLD = '#fbbf24';
const PR = [2, 3, 5, 7];
const FREE = [1, 4, 6, 8, 9];
const PR14 = [2, 3, 5, 7, 11, 13];
const FREE14 = [1, 4, 6, 8, 9, 10, 12, 14];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));
const win01 = (f: number, a: number, b = INF) => ease(f, a, 6) * (1 - ease(f, b, 6));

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

/** One baseline, several KaTeX parts, each fading in at its own frame (a total shows only when it is said). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, center = false, children }) => {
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 110, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (value.length > 2 ? 0.8 : 1), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = false, size = 60 }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={ok ? OK : RED} weight={900}>{ok ? '✓' : '✗'}</Label>
);

// ---------- figure A: the nine number tiles (variant: fourteen, smaller) ----------
type TS = { p?: number; g?: number; ring?: number; out?: number; pulse?: number; cross?: number; tog?: number; glow?: number };
const tilePos = (k: number, v = false): [number, number, number] =>
  v ? [100 + ((k - 1) % 5) * 130, 190 + Math.floor((k - 1) / 5) * 130, 110] : [120 + ((k - 1) % 3) * 154, 220 + Math.floor((k - 1) / 3) * 154, 130];

const Tiles: React.FC<{ n?: number; v?: boolean; st?: (k: number, f: number) => TS; from?: number; end?: number }> = ({ n = 9, v = false, st = () => ({}), from = -99, end = INF }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= end) return null;
  const o = ease(f, from, 10) * (1 - ease(f, end - 8, 8));
  return (
    <Ov>
      <g opacity={o}>
        {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
          const s: TS = st(k, f);
          const [x, y, z] = tilePos(k, v);
          const p = s.p ?? 0, g = s.g ?? 0, ring = s.ring ?? 0, out = s.out ?? 0, pulse = s.pulse ?? 0;
          const sc = 1 + 0.14 * pulse + 0.04 * ring;
          const lift = -6 * ring;
          const tog = s.tog;
          const fs = v ? 56 : 60;
          return (
            <g key={k} transform={`translate(${x + z / 2},${y + z / 2 + lift}) scale(${sc}) translate(${-z / 2},${-z / 2})`} opacity={1 - 0.65 * out} style={s.glow ? { filter: `drop-shadow(0 0 18px ${GOLD})` } : undefined}>
              <rect width={z} height={z} rx={20} fill="#fff" stroke="#d1d5db" strokeWidth={4} />
              <rect width={z} height={z} rx={20} fill="rgba(12,194,129,0.16)" stroke={C.primary} strokeWidth={5} opacity={g * (1 - p)} />
              <rect width={z} height={z} rx={20} fill={VIO} opacity={p} />
              {s.glow ? <rect width={z} height={z} rx={20} fill="none" stroke={GOLD} strokeWidth={10} opacity={s.glow} /> : null}
              <text x={z / 2} y={tog === undefined ? z / 2 + 3 : 50} fontSize={fs} fontWeight={900} fill={p > 0.5 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{k}</text>
              {tog !== undefined && (
                <g transform={`translate(${z / 2 - 35},${z - 40})`}>
                  <rect width={70} height={28} rx={14} fill={tog > 0.5 ? C.primary : '#d1d5db'} />
                  <circle cx={14 + 42 * tog} cy={14} r={11} fill="#fff" />
                </g>
              )}
              {ring > 0 && <rect x={-9} y={-9} width={z + 18} height={z + 18} rx={26} fill="none" stroke={C.ink} strokeWidth={8} opacity={ring} />}
              {(s.cross ?? 0) > 0 && (
                <g opacity={s.cross} stroke={RED} strokeWidth={10} strokeLinecap="round">
                  <line x1={10} y1={10} x2={z - 10} y2={z - 10} />
                  <line x1={z - 10} y1={10} x2={10} y2={z - 10} />
                </g>
              )}
            </g>
          );
        })}
      </g>
    </Ov>
  );
};

// ---------- figure B: the lights ----------
const LX = (i: number) => 960 + 200 * i;
const Lights: React.FC<{ ps?: number[]; xs?: (i: number) => number; y?: number; r?: number; flips?: Record<number, number[]>; from?: number; end?: number; slide?: number; ls?: number; calm?: [number, number] }> = ({
  ps = PR, xs = LX, y = 260, r = 46, flips = {}, from = -99, end = INF, slide = INF, ls = 48, calm,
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
              {calm && <circle cx={cx} cy={y} r={r + 9} fill="none" stroke={OK} strokeWidth={7} opacity={win01(f, calm[0], calm[1]) * 0.9} />}
              {on && <circle cx={cx} cy={y} r={r * 1.7} fill={GOLD} opacity={0.28} style={{ filter: 'blur(8px)' }} />}
              <circle cx={cx} cy={y} r={r * sc} fill={on ? GOLD : '#e5e7eb'} stroke={on ? '#f59f0a' : '#9ca3af'} strokeWidth={5} />
              <text x={cx} y={y + r + ls * 1.05} fontSize={ls} fontWeight={900} fill={C.ink} textAnchor="middle" fontFamily="inherit">{p}</text>
            </g>
          );
        })}
      </g>
    </Ov>
  );
};

// ---------- question card ----------
const CHOICES = ['16', '31', '32', '64', '128'];
const QCard: React.FC<{ x: number; y: number; w: number; h: number; chipsTop: number; t: number; chT?: (i: number) => number; lit?: number; ok?: number; hl?: number }> = ({ x, y, w, h, chipsTop, t, chT = () => INF, lit = -1, ok = INF, hl = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t, 12) }} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 24, width: w - 80, fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, t + 4, 12) }}>
        How many subsets of <Tex tex={T`\{1,2,3,4,5,6,7,8,9\}`} size={48} /> have a product of their elements that is a perfect square?{' '}
        <span style={{ background: `rgba(251,191,36,${0.55 * ease(f, hl, 10)})`, borderRadius: 10, padding: '0 6px' }}>(The empty set has product 1 and counts.)</span>
      </div>
      <div style={{ position: 'absolute', left: x + 40, top: y + chipsTop, width: w - 80, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, t + 14, 10) }}>
        {CHOICES.map((c, i) => {
          const isOk = f >= ok && i === 2;
          const on = i === lit;
          const read = f >= chT(i);
          return (
            <div key={i} style={{ width: 195, boxSizing: 'border-box', textAlign: 'center', background: isOk ? OK : on ? VIO : read ? C.violetSoft : '#f3f4f8', color: isOk || on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 6px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: 46, marginRight: 10, opacity: 0.75 }}>{'ABCDE'[i]}</span>{c}{isOk ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </>
  );
};
const QMain: React.FC<{ t: number; chT?: (i: number) => number; lit?: number; hl?: number }> = (p) => <QCard x={700} y={130} w={1180} h={410} chipsTop={300} {...p} />;
const QPause: React.FC = () => <QCard x={620} y={130} w={740} h={620} chipsTop={418} t={-99} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0, off = 0) => wf(scene, 0, p, sk, off);
  const t7 = w('seven');
  return (
    <>
      <Tiles from={0} st={(k, ff) => ({
        ring: k === 2 || k === 7 ? win01(ff, w('multiply')) : 0,
        pulse: k === 7 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (ff - t7) / 18))) * 0.7 : 0,
      })} />
      <Eq x={800} y={260} tex={T`2\times7=14`} start={t7} size={88} />
      <Label x={800} y={420} start={w('perfect')} size={68} weight={900}>perfect square?</Label>
      {f >= w('square', 0, 6) && <Mk x={1400} y={414} start={w('square', 0, 6)} size={76} />}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chT = (i: number) => wf(scene, 2, ['choice', 'b', 'c', 'd', 'e'][i], 0, -4);
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= chT(i) && f < (i < 4 ? chT(i + 1) : at(scene, 2, 0.97)))[0] ?? -1;
  return (
    <>
      <Tiles from={0} />
      <QMain t={at(scene, 0, 0)} chT={chT} lit={lit} hl={wf(scene, 1, 'empty')} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const nothing = w(0, 'picking');
  return (
    <>
      <Tiles
        st={(k, f) => {
          const r1 = [4, 9].includes(k) ? win01(f, w(0, 'subset'), nothing) : 0;
          const r2 = [2, 3, 6].includes(k) ? win01(f, w(2, 'two'), S(3, 0)) : 0;
          const r3 = k === 1 ? win01(f, w(3, 'one'), INF) : 0;
          return { ring: Math.max(r1, r2, r3) };
        }}
      />
      <Win from={nothing} to={S(1, 0) + 6}>
        <Box x={760} y={220} w={720} h={150} start={nothing} color={VIO} />
        <Eq x={800} y={255} tex={T`\varnothing:\ \text{product }1`} start={nothing + 6} size={64} />
      </Win>
      <Win from={S(1, 0) - 2} to={S(3, 0) + 6}>
        <Eq x={760} y={220} tex={T`36=6\times 6`} start={w(1, 'thirty')} size={80} />
      </Win>
      <Win from={S(2, 0) - 2} to={S(3, 0) + 6}>
        <EqSplit x={760} y={400} parts={[[T`2\times3\times6=\;`, w(2, 'multiply')], [T`36=6^2`, w(2, 'thirty')]]} size={72} />
        <Mk x={1530} y={410} start={w(2, 'counts')} ok />
      </Win>
      <Win from={S(3, 0) - 2}>
        <Eq x={760} y={400} tex={T`1=1\times1=1^2`} start={w(3, 'one is')} size={72} />
        <Mk x={1340} y={410} start={w(3, 'one is', 0, 40)} ok />
      </Win>
    </>
  );
};

// ---------- pause 1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Tiles from={-99} />
    <QPause />
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ---------- sol1-lights ----------
const Sol1Lights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const toks: [string, string][] = [['2', GRN], ['×', C.ink], ['2', GRN], ['×', C.ink], ['3', VIO], ['×', C.ink], ['3', VIO]];
  const hl = [0, 20, 40, 60].map((d) => wf(scene, 3, 'flips', 0, d));
  const hlOf = (idx: number) => {
    const j = [0, 2, 4, 6].indexOf(idx);
    if (j < 0) return 0;
    return Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hl[j]) / 14)));
  };
  const X0 = 540;
  const flips = { 2: [hl[0], hl[1]], 3: [hl[2], hl[3]] };
  return (
    <>
      <Label x={230} y={170} start={wf(scene, 0, 'first')} end={S(1, 0.2)} size={80} weight={900}>perfect square?</Label>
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
      <Eq x={960} y={735} center tex={T`\text{perfect square}\iff\text{every light ends OFF}`} start={S(4, 0.2)} size={64} />
    </>
  );
};

// ---------- sol1-primes ----------
const Sol1Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const pT = (k: number) => w(0, ['two', 'three', 'five', 'seven'][PR.indexOf(k)], 0, -4);
  const t7 = [w(2, 'flips'), w(2, 'nothing')];
  const flips = { 7: t7 };
  const arrowT = (i: number) => S(1, 0.08 + i * 0.12);
  const slide = w(0, 'lights', 0, -40);
  return (
    <>
      <Ov>
        {f >= arrowT(0) && f < S(3, 0) && (
          <g opacity={1 - ease(f, S(3, 0) - 8, 8)}>
            {PR.map((p, i) => {
              const [tx, ty, z] = tilePos(p);
              const cx = LX(i);
              const pr = ease(f, arrowT(i), 20);
              if (pr <= 0) return null;
              const sx = tx + z / 2, sy = ty + z / 2;
              // 2 and 3 arrive from above, 5 and 7 from below, so no arrow runs behind another light
              const up = i >= 2;
              const d = [`M${sx},${sy} C640,${sy} ${cx},120 ${cx},200`, `M${sx},${sy} C${sx},110 ${cx},110 ${cx},200`, `M${sx},${sy} C900,${sy} ${cx},520 ${cx},390`, `M${sx},${sy} C900,${sy} ${cx},640 ${cx},390`][i];
              return (
                <g key={p}>
                  <path d={d} fill="none" stroke={VIO} strokeWidth={5} opacity={0.8} pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 * (1 - pr)} />
                  {pr > 0.95 && <polygon points={up ? `${cx - 12},394 ${cx + 12},394 ${cx},376` : `${cx - 12},190 ${cx + 12},190 ${cx},208`} fill={VIO} />}
                </g>
              );
            })}
          </g>
        )}
      </Ov>
      <Tiles
        st={(k, ff) => ({
          p: PR.includes(k) ? ease(ff, pT(k), 8) : 0,
          ring: k === 7 ? Math.max(win01(ff, t7[0] - 4, t7[0] + 14), win01(ff, t7[1] - 4, t7[1] + 14)) : 0,
        })}
      />
      <Lights flips={flips} slide={slide} />
      <Eq x={760} y={650} tex={T`4\text{ primes}\to 4\text{ lights}`} start={slide + 14} end={S(2, 0)} size={72} />
      <Label x={760} y={650} start={t7[0]} end={S(3, 0)} size={56} color={VIO}>tap 7: only light 7 flips</Label>
      <Chip x={1100} y={560} center start={w(3, 'fix')} color={VIO} size={60}>fix-it buttons</Chip>
    </>
  );
};

// ---------- sol1-free ----------
const Sol1Free: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const gWords: Record<number, string> = { 1: 'one', 4: 'four', 6: 'six', 8: 'eight', 9: 'nine' };
  const gT = (k: number) => w(1, gWords[k], 0, -4);
  const t2a = w(3, 'two light', 0, -2);
  const t3a = w(3, 'three light', 0, -2);
  const e2 = [w(4, 'two', 0, 0, 0), w(4, 'two', 0, 0, 1), w(4, 'two', 0, 0, 2)];
  const t3off = w(5, 'number three', 1, 6);
  const flips = { 2: [t2a, ...e2], 3: [t3a, t3off] };
  const calmStart = w(6, 'every');
  return (
    <>
      <Tiles
        st={(k, f) => {
          const isP = PR.includes(k);
          const pu = FREE.includes(k) ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - gT(k)) / 16))) : 0;
          const pick = k === 6 ? win01(f, w(2, 'six'), S(6, 0.95)) : k === 8 ? win01(f, w(2, 'eight'), S(6, 0.95)) : k === 3 ? win01(f, w(5, 'add'), S(6, 0.95)) : 0;
          return { p: isP ? 1 : 0, g: isP ? 0 : ease(f, gT(k), 8), pulse: pu, ring: pick };
        }}
      />
      <Lights flips={flips} calm={[calmStart, calmStart + 70]} />
      <Label x={760} y={420} start={w(0, 'primes')} size={52} color={VIO}>fix-it buttons: 2, 3, 5, 7</Label>
      <Label x={760} y={490} start={w(1, 'free')} size={52} color={GRN}>free pile: 1, 4, 6, 8, 9</Label>
      <Eq x={760} y={590} tex={T`6=2\times3`} start={S(3, 0.05)} size={60} />
      <Eq x={1240} y={590} tex={T`8=2\times2\times2`} start={S(4, 0.05)} size={60} />
      <EqSplit x={760} y={700} parts={[[T`6\times8\times3=\;`, w(6, 'six')], [T`144=12^2`, w(6, 'hundred')]]} size={68} />
      <Mk x={1570} y={710} start={calmStart} ok />
    </>
  );
};

// ---------- sol1-count ----------
const QChips: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 760, top: 700, width: 1120, display: 'flex', gap: 14, opacity: ease(f, start, 10) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ width: 200, boxSizing: 'border-box', textAlign: 'center', background: i === 2 ? OK : '#f3f4f8', color: i === 2 ? '#fff' : MUT, borderRadius: 18, padding: '6px 6px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 46, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{i === 2 ? ' ✓' : ''}
        </div>
      ))}
    </div>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const togStart = (j: number) => S(4, 0.12 + j * 0.05);
  const flipAt = (j: number) => w(4, 'in or out', 0, 4 + j * 4);
  const zeroAt = (j: number) => w(5, 'picking', 0, 4 + j * 4);
  const pat = [1, 0, 1, 1, 0];
  const outT = w(1, 'always');
  return (
    <>
      <Tiles
        st={(k, ff) => {
          const isP = PR.includes(k);
          const out = k === 5 || k === 7 ? ease(ff, outT, 10) : 0;
          const j = FREE.indexOf(k);
          let tog: number | undefined;
          if (j >= 0 && ff >= togStart(j)) {
            const a = pat[j];
            tog = (a + (1 - 2 * a) * ease(ff, flipAt(j), 8)) * (1 - ease(ff, zeroAt(j), 8));
          }
          const pu = k === 7 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (ff - w(2, 'seven')) / 20))) * 0.8 : 0;
          return { p: isP ? 1 : 0, g: isP ? 0 : 1, out, tog, pulse: pu };
        }}
      />
      <Lights />
      <Win from={S(0, 0) - 2} to={S(1, 0) + 6}>
        <Label x={760} y={470} start={S(0, 0.3)} size={60} color={C.ink}>on → press it, off → leave it</Label>
      </Win>
      <Ov>
        {f >= w(1, 'five light') && f < S(2, 0) + 6 && (
          <g opacity={ease(f, w(1, 'five light'), 10) * (1 - ease(f, S(2, 0), 6))}>
            <path d="M1330,384 v16 H1590 v-16" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
      </Ov>
      <Label x={1460} y={410} center start={w(1, 'five light')} end={S(2, 0) + 6} size={52} color={RED}>never flipped</Label>
      <Win from={S(2, 0) - 2} to={S(3, 0) + 6}>
        <EqSplit x={760} y={470} parts={[[T`7,\ `, w(2, 'seven')], [T`\textcolor{#8d9ab3}{14,\ 21,\ \ldots}`, w(2, 'seven', 0, 40)]]} size={76} />
        <Label x={760} y={590} start={w(2, 'seven', 0, 60)} size={52} color={MUT}>14, 21: not in 1–9</Label>
      </Win>
      <Win from={S(3, 0) - 2} to={S(4, 0) + 6}>
        <Label x={760} y={450} start={S(3, 0.25)} size={56} weight={900}>any pick from the free pile</Label>
        <Label x={760} y={525} start={S(3, 0.45)} size={56} color={VIO}>⇅  matches</Label>
        <Label x={760} y={600} start={S(3, 0.6)} size={56} weight={900} color={GRN}>exactly 1 square subset</Label>
      </Win>
      <Win from={S(4, 0) - 2} to={S(6, 0) + 6}>
        <Eq x={760} y={450} tex={T`2\times2\times2\times2\times2`} start={w(4, 'five times')} size={76} />
      </Win>
      <Win from={S(5, 0) - 2} to={S(6, 0) + 6}>
        <Eq x={760} y={600} tex={T`\varnothing\ \text{(pick nothing)}`} start={w(5, 'picking')} size={60} />
        <Mk x={1450} y={594} start={w(5, 'counts')} ok />
        <Label x={1530} y={598} start={w(5, 'counts')} size={52} color={OK}>counts</Label>
      </Win>
      <Win from={S(6, 0) - 2}>
        <EqSplit x={760} y={450} parts={[[T`2^5=\;`, w(6, 'two')], [T`32`, w(6, 'thirty')]]} size={92} />
        <QChips start={w(6, 'thirty')} />
        <Badge x={1700} y={520} value="32" start={w(6, 'thirty')} r={110} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // every picked tile flips each light once per prime factor; the rings below show the same picks
  const w4 = w(4, 'eight'), w6 = w(6, 'eight'), drop2 = S(6, 0.45);
  const flips = {
    2: [w(4, 'two'), w4, w4 + 7, w4 + 14, w(5, 'flipped'), w(6, 'two', 0, -2), drop2, w6, w6 + 7, w6 + 14],
    3: [w(3, 'three', 0, 0, 1), w(3, 'six', 0, 0, 1), w(5, 'in'), w(5, 'six')],
  };
  const out57 = w(0, 'five');
  const g1 = w(1, 'one'), g4 = w(1, 'four'), g9 = w(1, 'nine');
  const colX = 1230;
  return (
    <>
      <Tiles
        st={(k, ff) => {
          const free = [1, 4, 9].includes(k) ? ease(ff, w(1, ['one', 'four', 'nine'][[1, 4, 9].indexOf(k)], 0, -4), 8) : 0;
          const o = k === 5 || k === 7 ? ease(ff, out57, 10) : 0;
          const r3 = [3, 6].includes(k) ? Math.max(win01(ff, w(3, 'only', 0, 0), S(4, 0)), win01(ff, w(5, 'both'), S(7, 0))) : 0;
          const r28 = k === 2 ? Math.max(win01(ff, w(4, 'two'), S(5, 0)), win01(ff, w(6, 'two'), drop2)) : k === 8 ? Math.max(win01(ff, w(4, 'eight'), S(5, 0)), win01(ff, w(6, 'eight'), S(7, 0))) : 0;
          return { g: free, ring: Math.max(r3, r28), out: o };
        }}
      />
      <Lights flips={flips} />
      <Win from={S(1, 0) - 2} to={S(3, 0) + 6}>
        <Box x={760} y={410} w={1100} h={300} start={S(1, 0.05)} color={GRN} />
        <Label x={800} y={425} start={g1 - 6} size={52} color={GRN}>free</Label>
        <Eq x={800} y={500} tex={T`1`} start={g1} size={64} />
        <Eq x={1000} y={500} tex={T`4=2\times2`} start={g4} size={64} />
        <Eq x={1380} y={500} tex={T`9=3\times3`} start={g9} size={64} />
        <EqSplit x={800} y={600} parts={[[T`2\times2\times2=\;`, w(2, 'two')], [T`8\text{ ways}`, w(2, 'eight')]]} size={64} />
      </Win>
      <Chip x={760} y={386} start={S(3, 0.0)} color={GRN} size={52} soft>free: 8 ways</Chip>
      <Win from={S(3, 0) - 2} to={S(4, 0) + 6}>
        <Eq x={760} y={500} tex={T`\text{tile }2:\ 2`} start={w(3, 'two')} size={56} />
        <Eq x={1300} y={500} tex={T`\text{tile }3:\ 3`} start={w(3, 'three')} size={56} />
        <Eq x={760} y={600} tex={T`\text{tile }6:\ 2\times3`} start={w(3, 'six')} size={56} />
        <Eq x={1300} y={600} tex={T`\text{tile }8:\ 2\times2\times2`} start={w(3, 'eight')} size={56} />
        <Label x={760} y={700} start={w(3, 'together')} size={56} color={VIO}>3 and 6 go together</Label>
      </Win>
      <Ov>
        {f >= w(3, 'only') && f < S(7, 0) + 6 && (
          <g opacity={ease(f, w(3, 'only'), 10) * (1 - ease(f, S(7, 0) + 0, 6))}>
            <line x1={493} y1={350} x2={493} y2={374} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
          </g>
        )}
      </Ov>
      <Win from={S(4, 0) - 2}>
        <Label x={760} y={486} start={S(4, 0.1)} size={52} color={VIO} weight={900}>3 and 6 out</Label>
        <Eq x={760} y={554} tex={T`\varnothing\to1`} start={w(4, 'neither')} size={56} />
        <Eq x={760} y={630} tex={T`2\times8=16`} start={w(4, 'sixteen')} size={56} />
      </Win>
      <Win from={S(5, 0) - 2}>
        <Label x={colX} y={486} start={S(5, 0.1)} size={52} color={VIO} weight={900}>3 and 6 in</Label>
      </Win>
      <Win from={S(5, 0) - 2} to={S(6, 0) + 6}>
        <Label x={colX} y={560} start={w(5, 'exactly')} size={52} color={C.ink} w={600}>2 or 8, not both</Label>
      </Win>
      <Win from={S(6, 0) - 2}>
        <Eq x={colX} y={554} tex={T`3\times6\times2=36`} start={w(6, 'thirty')} size={56} />
        <Eq x={colX} y={630} tex={T`3\times6\times8=144`} start={w(6, 'hundred')} size={56} />
      </Win>
      <Win from={S(7, 0) - 2}>
        <Mk x={1120} y={558} start={w(7, 'four')} ok />
        <Mk x={1120} y={634} start={w(7, 'four', 0, 4)} ok />
        <Mk x={1730} y={558} start={w(7, 'four', 0, 8)} ok />
        <Mk x={1730} y={634} start={w(7, 'four', 0, 12)} ok />
        <EqSplit x={760} y={718} parts={[[T`4\times8=\;`, w(7, 'four times')], [T`32`, w(7, 'thirty')]]} size={76} />
      </Win>
    </>
  );
};

const Sol2When: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (p: string, sk = 0, off = 0) => wf(scene, 0, p, sk, off);
  return (
    <>
      <Box x={180} y={230} w={760} h={380} start={0} color={VIO} />
      <Label x={560} y={290} center start={0} size={72} color={VIO} weight={900}>small set</Label>
      <Label x={560} y={430} center start={w('small')} size={64} weight={900}>→ make a list</Label>
      <Box x={980} y={230} w={760} h={380} start={0} color={GRN} />
      <Label x={1360} y={290} center start={0} size={72} color={GRN} weight={900}>big set</Label>
      <Label x={1360} y={430} center start={w('big')} size={64} weight={900}>→ free pile</Label>
      <Label x={960} y={680} center start={S(0, 0.85)} size={52} color={MUT}>when each prime is in the set</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; title: string; children: React.ReactNode }> = ({ from, to = INF, title, children }) => (
  <Win from={from} to={to}>
    <Box x={250} y={150} w={1420} h={620} start={from} color={RED} />
    <Label x={290} y={170} start={from} size={64} color={RED} weight={900}>{title}</Label>
    {children}
  </Win>
);

const MiniTile: React.FC<{ x: number; y: number; k: number; start: number; cross?: number; o?: number }> = ({ x, y, k, start, cross = 0, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Ov>
      <g transform={`translate(${x},${y})`} opacity={ease(f, start, 10) * o}>
        <rect width={110} height={110} rx={18} fill="#fff" stroke="#d1d5db" strokeWidth={4} />
        {cross > 0 && (
          <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={cross}><line x1={8} y1={8} x2={102} y2={102} /><line x1={102} y1={8} x2={8} y2={102} /></g>
        )}
        <text x={55} y={58} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily="inherit" stroke="#fff" strokeWidth={12} paintOrder="stroke">{k}</text>
      </g>
    </Ov>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const crossT = w(1, 'forgot');
  const stay = w(5, 'stay');
  return (
    <>
      <TrapCard from={S(0, 0)} to={S(1, 0)} title="B · 31">
        <Eq x={960} y={330} center tex={T`32-1=31`} start={w(0, 'thirty')} size={92} />
        <Label x={960} y={480} center start={w(0, 'leaves')} size={64} color={RED} weight={900}>∅ left out ✗</Label>
      </TrapCard>
      <TrapCard from={S(1, 0)} to={S(3, 0)} title="A · 16">
        <Eq x={400} y={290} tex={T`2^4=16`} start={w(1, 'sixteen')} size={92} />
        <Label x={400} y={430} start={crossT} size={56} color={RED}>free pile: 4, 6, 8, 9</Label>
        <MiniTile x={1400} y={300} k={1} start={crossT} cross={ease(f, crossT + 14, 10)} />
        <Eq x={400} y={540} tex={T`\{2,8\}`} start={w(2, 'join')} size={64} />
        <Mk x={610} y={546} start={w(2, 'join', 0, 10)} ok size={64} />
        <Eq x={770} y={540} tex={T`\{1,2,8\}`} start={w(2, 'join', 0, 24)} size={64} />
        <Mk x={1050} y={546} start={w(2, 'join', 0, 34)} ok size={64} />
        <Eq x={1210} y={540} tex={T`16\times2=32`} start={w(2, 'doubles')} size={64} />
      </TrapCard>
      <TrapCard from={S(3, 0)} to={S(4, 0)} title="D · 64">
        <Eq x={960} y={310} center tex={T`2^6=64`} start={w(3, 'sixty')} size={92} />
        <Eq x={740} y={470} center tex={T`\{1,4,6,8,9\}+\textcolor{#ef4343}{7}`} start={w(3, 'seven')} size={72} />
        <Label x={1130} y={482} start={w(3, 'seven', 0, 14)} size={52} color={RED}>7 can't join ✗</Label>
      </TrapCard>
      <TrapCard from={S(4, 0)} title="E · 128">
        <Eq x={960} y={290} center tex={T`2^7=128`} start={w(4, 'hundred')} size={92} />
        <Eq x={960} y={430} center tex={T`\{1,4,6,8,9\}+\textcolor{#ef4343}{5,\ 7}`} start={w(4, 'five')} size={64} />
        <Lights ps={[5, 7]} xs={(i) => 520 + 220 * i} y={620} r={46} flips={{ 5: [w(5, 'five')], 7: [w(5, 'seven')] }} from={S(5, 0)} />
        <Label x={850} y={590} start={w(5, 'five', 0, 20)} size={52} color={RED}>stuck on</Label>
        <MiniTile x={1180} y={560} k={5} start={S(5, 0)} o={1 - 0.65 * ease(f, stay, 10)} />
        <MiniTile x={1340} y={560} k={7} start={S(5, 0)} o={1 - 0.65 * ease(f, stay, 10)} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 800, top: 110, width: 1080, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 12) }}>
      How many subsets of <Tex tex={T`\{1,2,\ldots,14\}`} size={52} /> have a perfect-square product? <span style={{ whiteSpace: 'nowrap' }}>(<Tex tex={T`\varnothing`} size={52} /> counts.)</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Tiles n={14} v from={0} />
    <VQ start={wf(scene, 1, 'how')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Tiles n={14} v from={-99} />
    <VQ start={-99} />
    <Countdown scene={scene} seconds={5} x={1340} y={680} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const pw = ['two', 'three', 'five', 'seven', 'eleven', 'thirteen'];
  const gw = ['one', 'four', 'six', 'eight', 'nine', 'ten', 'twelve', 'fourteen'];
  const pT = (k: number) => w(0, pw[PR14.indexOf(k)], 0, -4);
  const gT = (k: number) => w(1, gw[FREE14.indexOf(k)], 0, -4);
  const hundred = w(2, 'hundred');
  return (
    <>
      <Tiles n={14} v from={-99} st={(k, f) => ({ p: PR14.includes(k) ? ease(f, pT(k), 8) : 0, g: FREE14.includes(k) ? ease(f, gT(k), 8) : 0 })} />
      <Chip x={800} y={190} start={w(0, 'six', 0, 0)} color={VIO} size={56} soft>6 fix-it buttons</Chip>
      <Chip x={800} y={310} start={w(1, 'eight')} color={GRN} size={56} soft>8 free numbers</Chip>
      <Eq x={800} y={470} tex={T`2^8=\;?`} start={w(2, 'two')} end={hundred} size={92} />
      <Eq x={800} y={470} tex={T`2^8=256`} start={hundred} size={92} />
      <Badge x={1550} y={540} value="256" start={hundred} r={140} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tiles from={0} st={(k) => ({ p: PR.includes(k) ? 1 : 0, g: PR.includes(k) ? 0 : 1 })} />
      <Lights from={0} />
      <Box x={760} y={425} w={1120} h={185} start={S(1, 0.15)} color={OK} />
      <Label x={800} y={440} start={S(1, 0.2)} size={52} w={1040} weight={900}>perfect square <Tex tex={T`\iff`} size={52} /> every prime an even number of times</Label>
      <Label x={760} y={650} start={S(2, 0.4)} size={48} w={1120} color={VIO} weight={900}>pick the free pile, let the primes fix the lights</Label>
      <SignOff start={S(3, 0.1)} text="You have got this!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the nine tiles, 2, 3, 6 glowing, a "× = ?²" bubble. No lights, no pile colours, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Multiply', 'Your', <span key="t" style={{ color: RED }}>Picks</span>]}>
    <svg width={560} height={600} viewBox="-10 -135 550 600" style={{ display: 'block', overflow: 'visible' }}>
      {Array.from({ length: 9 }, (_, i) => i + 1).map((k) => {
        const x = ((k - 1) % 3) * 170, y = Math.floor((k - 1) / 3) * 170;
        const hot = [2, 3, 6].includes(k);
        return (
          <g key={k} transform={`translate(${x},${y})`} style={hot ? { filter: `drop-shadow(0 0 16px ${GOLD})` } : undefined}>
            <rect width={150} height={150} rx={24} fill={hot ? '#fff7d6' : '#fff'} stroke={hot ? GOLD : '#d1d5db'} strokeWidth={hot ? 10 : 4} />
            <text x={75} y={78} fontSize={84} fontWeight={900} fill={hot ? C.ink : C.muted} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{k}</text>
          </g>
        );
      })}
      <g transform="translate(60,-120)">
        <rect width={400} height={110} rx={55} fill={VIO} />
        <polygon points="70,108 110,108 60,150" fill={VIO} />
        <text x={200} y={58} fontSize={74} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="inherit">× = ?²</text>
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
