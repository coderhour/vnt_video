import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-marble-pairs-two-red';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const TRAP = C.red; // #ef4343: trap cards only
const MET = '#8d9ab3';
const MR = '#e0475b'; // marble red
const MB = '#3b82f6'; // marble blue
const GRNT = '#079a65';

type Pair = 'RR' | 'RB' | 'BR' | 'BB';
type Kind = 'RR' | 'BB' | 'M';
const kindOf = (p: string): Kind => (p === 'RR' ? 'RR' : p === 'BB' ? 'BB' : 'M');
const TINT: Record<Kind, string> = { RR: 'rgba(224,71,91,0.14)', BB: 'rgba(59,130,246,0.14)', M: 'rgba(123,97,255,0.15)' };
const EDGE: Record<Kind, string> = { RR: '#f0a9b3', BB: '#9cc0fa', M: '#b9abff' };
const KLAB: Record<Kind, string> = { RR: 'RR', BB: 'BB', M: 'mixed' };
const KCOL: Record<Kind, string> = { RR: MR, BB: MB, M: VIO };

// ---------- generic blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

type Part = [string, number];
/** Parts of one KaTeX row on a baseline, each fading in at its own frame (a number shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = (from <= 0 ? 1 : ease(f, from, 10)) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w: ww, h, start, end = INF, color = TRAP }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- marbles and trays ----------
type MC = 'R' | 'B' | 'G';
const MCOL: Record<MC, string> = { R: MR, B: MB, G: '#b7bfd0' };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A marble centred on (x, y); optionally travels to `to`, pops in at `start`, glows in [glow0, glow1), dims after `dimAt`. */
const Marble: React.FC<{
  x: number; y: number; c: MC; r?: number; label?: string; labelAt?: number; start?: number; end?: number; glow?: [number, number]; dimAt?: number;
  to?: [number, number]; t0?: number; dur?: number; opacity?: number;
}> = ({ x, y, c, r = 34, label, labelAt = 0, start = 0, end = INF, glow, dimAt = INF, to, t0 = INF, dur = 18, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = to ? ease(f, t0, dur) : 0;
  const px = to ? lerp(x, to[0], p) : x;
  const py = to ? lerp(y, to[1], p) : y;
  const sc = start > 0 ? Math.min(1.12, pop(f, start)) : 1;
  const g = glow && f >= glow[0] && f < glow[1];
  const gl = g ? 16 + 10 * Math.sin(f / 5) : 0;
  const lift = to && p > 0 && p < 1 ? -10 * Math.sin(Math.PI * p) : 0;
  return (
    <div style={{ position: 'absolute', left: px - r, top: py - r + lift, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%',
      background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.75) 0, rgba(255,255,255,0) 26%), ${MCOL[c]}`,
      border: g ? `5px solid ${AMB}` : 'none', boxShadow: g ? `0 0 ${gl}px ${AMB}` : 'inset -4px -6px 8px rgba(0,0,0,0.16), 0 3px 6px rgba(30,40,80,0.12)',
      transform: `scale(${sc})`, opacity: opacity * (f >= dimAt ? 0.28 : 1) * (start > 0 ? ease(f, start, 5) : 1),
      color: '#fff', fontWeight: 900, fontSize: Math.max(40, r * 1.2), display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
      {label && f >= labelAt ? label : ''}
    </div>
  );
};

const TW = 200, TH = 96;
const trayX = (k: number) => 160 + 220 * k;
const slotXY = (tx: number, ty: number, j: number, s = 1): [number, number] => [tx + (j === 0 ? 55 : 145) * s, ty + 48 * s];

/** A tray (200 × 96 × s). kind shows from `kindAt`; the small label above it too. */
const TrayBox: React.FC<{ x: number; y: number; s?: number; kind?: Kind | null; kindAt?: number; label?: string | null; start?: number; end?: number; hot?: boolean; dim?: number; green?: boolean }> = ({
  x, y, s = 1, kind = null, kindAt = 0, label, start = 0, end = INF, hot = false, dim = 1, green = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = kind && f >= kindAt ? kind : null;
  const lab = label === undefined ? (k ? KLAB[k] : null) : k || label ? label : null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, background: k ? TINT[k] : 'rgba(255,255,255,0.7)',
        border: `${Math.max(3, 4 * s)}px ${k || green ? 'solid' : 'dashed'} ${green ? OK : hot ? AMB : k ? EDGE[k] : '#cfd4e2'}`, opacity: (start <= 0 ? 1 : ease(f, start, 8)) * (1 - ease(f, end - 7, 7)) * dim }} />
      {lab && s >= 0.9 && (
        <div style={{ position: 'absolute', left: x, top: y - 52, width: TW * s, textAlign: 'center', fontSize: 40, fontWeight: 800, color: k ? KCOL[k] : MET, opacity: ease(f, k ? kindAt : start, 8) * dim, whiteSpace: 'nowrap' }}>{lab}</div>
      )}
    </>
  );
};

type St = { f: number; pairs: Pair[] };
/** A row of 5 trays that steps through whole-marble states (never a half-filled tray). */
const PairRow: React.FC<{
  x0?: number; y: number; s?: number; states: St[]; base?: Pair[]; labels?: boolean; end?: number; start?: number;
  glow?: { c: 'R' | 'B'; from: number; to?: number }[]; glowTray?: { k: number[]; from: number; to?: number }[]; fadeMixed?: number; hotTray?: number[];
}> = ({ x0 = 160, y, s = 1, states, base, labels = true, end = INF, start = 0, glow, glowTray, fadeMixed = INF, hotTray = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const gap = 20 * s;
  let si = -1;
  states.forEach((st, i) => { if (f >= st.f) si = i; });
  const cur = si >= 0 ? states[si] : null;
  const prev = si > 0 ? states[si - 1].pairs : base;
  const n = states[0].pairs.length;
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const tx = x0 + k * (TW * s + gap);
        const p = cur ? cur.pairs[k] : null;
        const kind = p ? kindOf(p) : null;
        const dim = kind === 'M' && f >= fadeMixed ? 0.22 : 1;
        return (
          <div key={k}>
            <TrayBox x={tx} y={y} s={s} kind={kind} label={labels ? undefined : null} end={end} dim={dim} hot={hotTray.includes(k)} />
            {p && [0, 1].map((j) => {
              const [mx, my] = slotXY(tx, y, j, s);
              const c = p[j] as 'R' | 'B';
              const changed = !prev || prev[k][j] !== c;
              const g1 = (glow ?? []).find((g) => g.c === c && f >= g.from && f < (g.to ?? INF) && (kind !== 'M' || f < fadeMixed));
              const g2 = (glowTray ?? []).find((g) => g.k.includes(k) && f >= g.from && f < (g.to ?? INF));
              const gOn = g1 || g2 ? ([0, INF] as [number, number]) : undefined;
              return <Marble key={`${j}-${cur!.f}`} x={mx} y={my} c={c} r={34 * s} start={changed ? cur!.f : 0} end={end} glow={gOn} opacity={dim} />;
            })}
          </div>
        );
      })}
    </>
  );
};

/** The three chips "red pairs r / blue pairs b / mixed m" for the current state, plus a green "+1" badge between red and blue. */
const Counts: React.FC<{ x?: number; y: number; states: St[]; plus?: boolean; end?: number }> = ({ x = 160, y, states, plus = true, end = INF }) => {
  const f = useCurrentFrame();
  let si = -1;
  states.forEach((st, i) => { if (f >= st.f) si = i; });
  if (si < 0 || f >= end) return null;
  const st = states[si];
  const cnt = { RR: 0, BB: 0, M: 0 };
  st.pairs.forEach((p) => { cnt[kindOf(p)]++; });
  const chip = (cx: number, lab: string, v: number, col: Kind) => (
    <div style={{ position: 'absolute', left: cx, top: y, width: 300, height: 76, boxSizing: 'border-box', borderRadius: 999, background: TINT[col], border: `4px solid ${KCOL[col]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 40, fontWeight: 800, color: KCOL[col], whiteSpace: 'nowrap', opacity: ease(f, states[0].f, 8) * (1 - ease(f, end - 7, 7)) }}>
      {lab}
      <span key={`${col}-${si}`} style={{ fontSize: 56, fontWeight: 900, display: 'inline-block', transform: `scale(${Math.min(1.15, pop(f, st.f + 2))})` }}>{v}</span>
    </div>
  );
  const showPlus = plus && cnt.RR - cnt.BB === 1;
  return (
    <>
      {chip(x, 'red pairs', cnt.RR, 'RR')}
      {chip(x + 400, 'blue pairs', cnt.BB, 'BB')}
      {chip(x + 800, 'mixed', cnt.M, 'M')}
      {showPlus && (
        <div key={si} style={{ position: 'absolute', left: x + 312, top: y + 4, width: 76, height: 68, borderRadius: 999, background: OK, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, st.f + 8))})`, boxShadow: '0 6px 16px rgba(33,196,93,0.35)' }}>+1</div>
      )}
    </>
  );
};

/** Big numbers joined by × with an optional tail (= result); each item shows at its own frame, optional caption under it. */
const Prod: React.FC<{ y: number; items: { t: string; at: number; cap?: string }[]; tail?: { t: string; at: number }; size?: number; color?: string; x?: number; end?: number; sep?: string }> = ({ y, items, tail, size = 88, color = C.ink, x = 960, end = INF, sep = '×' }) => {
  const f = useCurrentFrame();
  if (f < items[0].at || f >= end) return null;
  const el = (key: string, content: React.ReactNode, a: number, col = color, cap?: string) => (
    <div key={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ease(f, a, 8), transform: `translateY(${(1 - ease(f, a, 10)) * 14}px)` }}>
      <div style={{ fontSize: size, fontWeight: 900, color: col, lineHeight: 1.1 }}>{content}</div>
      <div style={{ fontSize: 40, fontWeight: 800, color: MET, height: 50, whiteSpace: 'nowrap' }}>{cap ?? ''}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 34, alignItems: 'flex-start', whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'flex', gap: 34 }}>
          {i > 0 && el(`x${i}`, sep, it.at, MET)}
          {el(`n${i}`, it.t, it.at, color, it.cap)}
        </div>
      ))}
      {tail && el('tail', tail.t, tail.at, OK)}
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; lines: { at: number; node: React.ReactNode }[]; start?: number }> = ({ x, y, w: ww, lines, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', fontSize: 40, fontWeight: 600, lineHeight: 1.35, opacity: ease(f, start, 10) }}>
      {lines.map((l, i) => (
        <span key={i} style={{ opacity: ease(f, l.at, 10), display: 'inline' }}>{l.node} </span>
      ))}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

const CHOICES = [T`\dfrac{1}{21}`, T`\dfrac{2}{7}`, T`\dfrac{8}{21}`, T`\dfrac{3}{7}`, T`\dfrac{4}{7}`];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CHOICES.map((c, i) => <Tex key={i} tex={c} size={52} />)} />
);

const qLines = (s: Scene, on3a: number, on3b: number) => [
  { at: at(s, 0, 0.4), node: <span>A bag holds 6 red and 4 blue marbles.</span> },
  { at: at(s, 1, 0.2), node: <span>Ana draws two at a time, at random, without putting any back.</span> },
  { at: at(s, 2, 0.2), node: <span>She keeps going until the bag is empty: 5 pairs.</span> },
  { at: at(s, 3, 0.05), node: <span>What is the probability that {mk(on3a, 'exactly two')} of the pairs are {mk(on3b, 'both red')}?</span> },
];

// ---------- intro ----------
const R6B4: MC[] = ['R', 'R', 'R', 'R', 'R', 'R', 'B', 'B', 'B', 'B'];
const S0: Pair[] = ['RR', 'RR', 'RR', 'BB', 'BB'];
const S1: Pair[] = ['RR', 'RB', 'RR', 'BB', 'RB'];
const S2: Pair[] = ['RB', 'RB', 'RR', 'BR', 'RB'];

const Intro: SceneComponent = ({ scene }) => {
  const st: St[] = [{ f: 106, pairs: S0 }, { f: at(scene, 1, 0.3), pairs: S1 }, { f: at(scene, 1, 0.62), pairs: S2 }];
  const f = useCurrentFrame();
  const TY = 520;
  const land = (i: number) => 6 + i * 9 + 16;
  return (
    <>
      {/* trays empty until the marbles land */}
      {S0.map((p, k) => (
        <TrayBox key={k} x={trayX(k)} y={TY} kind={kindOf(p)} kindAt={land(2 * k + 1)} end={st[1].f} />
      ))}
      {R6B4.map((c, i) => {
        const k = Math.floor(i / 2);
        const [tx, ty] = slotXY(trayX(k), TY, i % 2);
        return <Marble key={i} x={205 + 110 * i} y={260} c={c} to={[tx, ty]} t0={6 + i * 9} dur={16} end={st[1].f} />;
      })}
      <PairRow y={TY} states={st.slice(1)} base={S0} start={st[1].f} />
      <Counts y={680} states={st} />
      <Label x={700} y={110} start={at(scene, 1, 0.42)} size={60} weight={900} color={GRNT}>red pairs − blue pairs = 1</Label>
      {f < 0 && null}
    </>
  );
};

// ---------- question ----------
const BAG: [number, number][] = [[150, 230], [265, 200], [385, 235], [480, 300], [210, 340], [330, 320], [150, 420], [270, 410], [390, 415], [470, 400]];
const DEST: [number, number][] = [[0, 0], [1, 0], [1, 1], [3, 0], [4, 0], [4, 1], [0, 1], [2, 0], [2, 1], [3, 1]]; // [tray, slot] of bag marble i
const QTY = 590;
const Question: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const on3a = at(scene, 3, 0.5), on3b = at(scene, 3, 0.72);
  const kinds: Kind[] = ['M', 'RR', 'BB', 'M', 'RR'];
  const tNo = (i: number) => (i === 0 || i === 6 ? at(scene, 1, 0.25) : at(scene, 2, 0.08 + 0.09 * ([1, 2, 7, 8, 3, 9, 4, 5].indexOf(i) >> 0)));
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 100, width: 540, height: 400, boxSizing: 'border-box', borderRadius: '70px 70px 90px 90px', background: '#f3e7d3', border: '6px solid #c8a878' }} />
      {kinds.map((k, i) => (
        <TrayBox key={i} x={trayX(i)} y={QTY} kind={k} kindAt={i === 0 ? at(scene, 1, 0.7) : at(scene, 2, 0.3 + 0.12 * i)} label={null} start={L1} />
      ))}
      {BAG.map(([bx, by], i) => {
        const [k, j] = DEST[i];
        const [tx, ty] = slotXY(trayX(k), QTY, j);
        return <Marble key={i} x={bx} y={by + 20} c={R6B4[i]} to={[tx, ty]} t0={tNo(i)} dur={20} />;
      })}
      <Label x={1450} y={QTY + 20} start={at(scene, 2, 0.8)} size={56} weight={900} color={GRNT}>5 pairs</Label>
      <QCard x={640} y={100} w={1220} lines={qLines(scene, on3a, on3b)} />
      <ChoiceRow x={160} y={715} start={(i) => (i < 3 ? at(scene, 4, 0.25 + 0.28 * i) : at(scene, 5, 0.2 + 0.35 * (i - 3)))} />
      {L3 < 0 && L2 < 0 && null}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const kinds: [Kind, string, number][] = [['RR', 'red-red', 0.1], ['BB', 'blue-blue', 0.24], ['M', 'mixed', 0.38]];
  const px = [240, 760, 1280];
  return (
    <>
      {kinds.map(([k, lab, t], i) => {
        const a = at(scene, 1, t);
        const pr: Pair = k === 'RR' ? 'RR' : k === 'BB' ? 'BB' : 'RB';
        return (
          <div key={k}>
            <TrayBox x={px[i]} y={250} kind={k} label={null} start={a} />
            <Marble x={px[i] + 55} y={298} c={pr[0] as 'R' | 'B'} start={a + 4} />
            <Marble x={px[i] + 145} y={298} c={pr[1] as 'R' | 'B'} start={a + 8} />
            <Label x={px[i] + 100} y={372} start={a + 6} size={52} color={KCOL[k]} weight={900}>{lab}</Label>
          </div>
        );
      })}
      <Chip x={960} y={520} center start={at(scene, 1, 0.52)} color={OK} size={60}>exactly 2 red-red pairs</Chip>
      {[['1', 930], ['3', 1090]].map(([v, cx], i) => {
        const a = at(scene, 1, 0.8 + 0.08 * i);
        return (
          <div key={v}>
            <Chip x={Number(cx)} y={660} center start={a} color={TRAP} soft size={56}>{v}</Chip>
          </div>
        );
      })}
      <Label x={600} y={664} start={at(scene, 1, 0.78)} size={52} color={MET}>not one, not three:</Label>
      <Cross x={930} y={660} start={at(scene, 1, 0.84)} />
      <Cross x={1090} y={660} start={at(scene, 1, 0.92)} />
      {L1 < 0 && null}
    </>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 40, top: y + 36, width: 80 * ease(f, start, 8), height: 8, borderRadius: 4, background: TRAP, transform: 'rotate(-20deg)', transformOrigin: '0 50%' }} />;
};

// ---------- pause scenes ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1240} lines={qLines(scene, INF, INF).map((l) => ({ ...l, at: 0 }))} />
    <ChoiceRow x={60} y={580} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-gap ----------
const GAPS: Pair[] = ['RR', 'RB', 'RR', 'BB', 'RB'];
const Gap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const st: St[] = [{ f: at(scene, 0, 0.35), pairs: GAPS }];
  return (
    <>
      <Label x={160} y={125} start={at(scene, 0, 0.3)} size={56} color={C.ink} center={false}>count what each kind of pair uses up</Label>
      <PairRow y={300} states={st} glow={[{ c: 'R', from: L1 + 8, to: L2 }, { c: 'B', from: L2 + 8, to: L3 }]} glowTray={[{ k: [2], from: L4 + 40 }]} fadeMixed={at(scene, 3, 0.35)} />
      <Counts y={470} states={st} plus={false} />
      {/* right panel */}
      <EqSplit x={1300} y={120} color={MR} parts={[[T`2+2`, at(scene, 1, 0.22)], [T`+1+1`, at(scene, 1, 0.45)], [T`=6`, at(scene, 1, 0.8)]]} />
      <EqSplit x={1300} y={205} color={MR} size={72} parts={[[T`2r+m=6`, at(scene, 1, 0.9)]]} />
      <EqSplit x={1300} y={335} color={MB} parts={[[T`2`, at(scene, 2, 0.2)], [T`+1+1`, at(scene, 2, 0.45)], [T`=4`, at(scene, 2, 0.8)]]} />
      <EqSplit x={1300} y={420} color={MB} size={72} parts={[[T`2b+m=4`, at(scene, 2, 0.9)]]} />
      <EqSplit x={1300} y={560} color={VIO} size={64} parts={[[T`\text{gap}\ 6-4=2`, at(scene, 3, 0.7)]]} />
      <EqSplit x={1300} y={660} color={GRNT} size={76} parts={[[T`r=b+1`, at(scene, 4, 0.72)]]} />
      <Label x={160} y={600} start={at(scene, 3, 0.1)} end={L4} size={52} color={VIO} center={false}>each mixed pair: 1 red + 1 blue</Label>
      <Label x={160} y={600} start={at(scene, 4, 0.2)} size={52} color={GRNT} center={false}>2 extra reds = 1 extra red pair</Label>
    </>
  );
};
// ---------- sol1-cases ----------
const CASES: { tex: string; pairs: Pair[] }[] = [
  { tex: T`r=3,\ b=2,\ m=0`, pairs: ['RR', 'RR', 'RR', 'BB', 'BB'] },
  { tex: T`r=2,\ b=1,\ m=2`, pairs: ['RR', 'RR', 'BB', 'RB', 'RB'] },
  { tex: T`r=1,\ b=0,\ m=4`, pairs: ['RR', 'RB', 'RB', 'RB', 'RB'] },
];
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  return (
    <>
      <Label x={960} y={90} start={at(scene, 0, 0.0)} size={60} weight={900}>only 3 mixes are possible</Label>
      {CASES.map((c, i) => {
        const a = at(scene, i, 0.12);
        const dim = f >= L3 && i !== 1 ? 0.3 : 1;
        const y = 190 + 150 * i;
        return (
          <div key={i} style={{ opacity: dim }}>
            <EqSplit x={60} y={y + 8} size={56} parts={[[c.tex, a]]} />
            <PairRow x0={770} y={y} s={0.6} start={at(scene, i, 0.4)} states={[{ f: at(scene, i, 0.45), pairs: c.pairs }]} labels={false} />
          </div>
        );
      })}
      <GreenBox x={40} y={328} w={1420} h={124} start={L3 + 6} />
      <Chip x={960} y={640} center start={at(scene, 3, 0.45)} color={OK} size={56}>exactly 2 red pairs ⇔ 1 BB + 2 mixed</Chip>
    </>
  );
};
const GreenBox: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w: ww, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', border: `7px solid ${OK}`, borderRadius: 28, opacity: ease(f, start, 8) }} />;
};

// ---------- sol1-strings ----------
const sx = (i: number) => 450 + Math.floor(i / 2) * 212 + (i % 2) * 92;
const Spot: React.FC<{ i: number; y: number; c: 'R' | 'B' | null; at: number }> = ({ i, y, c, at: a }) => {
  const f = useCurrentFrame();
  const on = c !== null && f >= a;
  return (
    <div style={{ position: 'absolute', left: sx(i), top: y, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 16, background: on ? (c === 'R' ? MR : MB) : '#fff', border: `4px solid ${on ? (c === 'R' ? MR : MB) : '#cfd4e2'}`,
      transform: `scale(${on ? Math.min(1.1, pop(f, a)) : 1})`, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{on ? c : ''}</div>
  );
};
const Brackets: React.FC<{ y: number; n: number; x0?: number }> = ({ y, n }) => (
  <>
    {Array.from({ length: n }, (_, k) => (
      <div key={k} style={{ position: 'absolute', left: 450 + k * 212, top: y, width: 172, height: 16, boxSizing: 'border-box', borderBottom: `6px solid ${MET}`, borderLeft: `6px solid ${MET}`, borderRight: `6px solid ${MET}`, borderRadius: '0 0 10px 10px' }} />
    ))}
  </>
);
const EX = 'RBRRBRRRBB'.split('') as ('R' | 'B')[];
const BL = [1, 4, 8, 9];
const Strings: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const y = 330;
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: sx(i), top: y - 52, width: 80, textAlign: 'center', fontSize: 36, fontWeight: 800, color: MET }}>{i + 1}</div>
      ))}
      <Brackets y={y + 96} n={5} />
      {f < L1 ? (
        <>
          {EX.map((c, i) => <Spot key={i} i={i} y={y} c={c} at={at(scene, 0, 0.3 + 0.045 * i)} />)}
          <Label x={960} y={470} start={at(scene, 0, 0.25)} size={52} color={MET}>colors in drawing order, 2 spots per pair</Label>
        </>
      ) : (
        <>
          {Array.from({ length: 10 }, (_, i) => {
            const b = BL.indexOf(i);
            return <Spot key={i} i={i} y={y} c={b >= 0 ? 'B' : 'R'} at={b >= 0 ? at(scene, 1, 0.3 + 0.08 * b) : at(scene, 1, 0.64)} />;
          })}
          <Label x={960} y={455} start={at(scene, 1, 0.3)} end={at(scene, 2, 0.1)} size={52} color={MB}>choose which 4 spots are blue</Label>
          <EqSplit x={960} y={520} center size={68} parts={[[T`\dfrac{10\times9\times8\times7}{24}`, at(scene, 1, 0.66)], [T`=210`, at(scene, 2, 0.2)]]} lastColor={GRNT} />
          <Chip x={960} y={725} center start={at(scene, 2, 0.6)} color={VIO} soft size={52}>all equally likely</Chip>
        </>
      )}
    </>
  );
};

// ---------- sol1-good ----------
const SLOT_Y = 300;
const MIXPAIRS: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const LabelChip: React.FC<{ k: number; kind: Kind; start: number; end?: number; ghost?: boolean }> = ({ k, kind, start, end = INF, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: trayX(k) + 20, top: SLOT_Y - 70, width: 160, height: 60, boxSizing: 'border-box', borderRadius: 999, background: KCOL[kind], color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: (ghost ? 0.22 : 1) * ease(f, start, 6), transform: `scale(${ghost ? 1 : Math.min(1.1, pop(f, start))})` }}>{KLAB[kind]}</div>
  );
};
const Good: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const bbT = [0, 1, 2, 3, 4].map((k) => at(scene, 0, 0.32 + 0.13 * k));
  const mxT = MIXPAIRS.map((_, j) => at(scene, 1, 0.12 + 0.09 * j));
  const flipA = [at(scene, 2, 0.28), at(scene, 2, 0.55)];
  const flipB = at(scene, 2, 0.42);
  const nflA = flipA.filter((t) => f >= t).length;
  const cA = nflA % 2 ? ['B', 'R'] : ['R', 'B'];
  const cB = f >= flipB ? ['B', 'R'] : ['R', 'B'];
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => (
        <TrayBox key={k} x={trayX(k)} y={SLOT_Y} label={null} kind={f >= L2 ? (['RR', 'RR', 'M', 'M', 'BB'] as Kind[])[k] : null} kindAt={L2} />
      ))}
      {/* L0: BB steps through the five slots */}
      <Win from={0} to={L1}>
        {[0, 1, 2, 3, 4].map((k) => (
          <LabelChip key={k} k={k} kind="BB" start={bbT[k]} end={k < 4 ? bbT[k + 1] : INF} />
        ))}
        {[0, 1, 2, 3].map((k) => <LabelChip key={`g${k}`} k={k} kind="BB" ghost start={bbT[k] + 1} />)}
      </Win>
      <Chip x={1330} y={SLOT_Y + 5} start={at(scene, 0, 0.84)} end={L2} color={MB} size={64}>×5</Chip>
      {/* L1: the two mixed labels step through 6 choices */}
      <Win from={L1} to={L2}>
        <LabelChip k={4} kind="BB" start={0} />
        {MIXPAIRS.map(([a, b], j) => {
          const end = j < 5 ? mxT[j + 1] : INF;
          return [0, 1, 2, 3].map((k) => (
            <LabelChip key={`${j}-${k}`} k={k} kind={k === a || k === b ? 'M' : 'RR'} start={mxT[j]} end={end} />
          ));
        })}
        {MIXPAIRS.slice(0, 5).map(([a, b], j) => [a, b].map((k) => <LabelChip key={`g${j}-${k}`} k={k} kind="M" ghost start={mxT[j + 1]} end={mxT[j + 1] + 6} />))}
      </Win>
      <Chip x={1330} y={SLOT_Y + 125} start={at(scene, 1, 0.72)} end={L2} color={VIO} size={64}>×6</Chip>
      {/* L2: marbles in the slots, the two mixed trays flip */}
      <Win from={L2} to={INF}>
        {[0, 1].map((k) => [0, 1].map((j) => <Marble key={`r${k}${j}`} x={slotXY(trayX(k), SLOT_Y, j)[0]} y={slotXY(trayX(k), SLOT_Y, j)[1]} c="R" start={L2 + 2 + j * 3} />))}
        {[0, 1].map((j) => <Marble key={`b${j}`} x={slotXY(trayX(4), SLOT_Y, j)[0]} y={slotXY(trayX(4), SLOT_Y, j)[1]} c="B" start={L2 + 2 + j * 3} />)}
        {[0, 1].map((j) => <Marble key={`a${j}-${cA[j]}`} x={slotXY(trayX(2), SLOT_Y, j)[0]} y={slotXY(trayX(2), SLOT_Y, j)[1]} c={cA[j] as 'R' | 'B'} start={nflA ? flipA[nflA - 1] : L2 + 2} />)}
        {[0, 1].map((j) => <Marble key={`c${j}-${cB[j]}`} x={slotXY(trayX(3), SLOT_Y, j)[0]} y={slotXY(trayX(3), SLOT_Y, j)[1]} c={cB[j] as 'R' | 'B'} start={f >= flipB ? flipB : L2 + 2} />)}
        {[0, 1, 2, 3, 4].map((k) => (
          <Label key={k} x={trayX(k) + 100} y={SLOT_Y - 56} start={L2 + 4} size={40} color={KCOL[(['RR', 'RR', 'M', 'M', 'BB'] as Kind[])[k]]}>{KLAB[(['RR', 'RR', 'M', 'M', 'BB'] as Kind[])[k]]}</Label>
        ))}
      </Win>
      {/* rows */}
      <EqSplit x={160} y={470} size={72} parts={[[T`5\times6=30`, at(scene, 1, 0.84)]]} end={L4} />
      <EqSplit x={160} y={580} size={72} color={VIO} parts={[[T`2\times2=4`, at(scene, 2, 0.78)]]} end={L4} />
      <EqSplit x={160} y={690} size={72} parts={[[T`30\times4=120`, at(scene, 3, 0.62)]]} lastColor={GRNT} end={L4} />
      <Win from={L4} to={INF}>
        <EqSplit x={160} y={500} size={96} parts={[[T`\dfrac{120}{210}`, at(scene, 4, 0.1)], [T`=\dfrac{4}{7}`, at(scene, 4, 0.5)]]} lastColor={GRNT} />
      </Win>
      <Answer x={1450} y={560} value="E" start={at(scene, 4, 0.9)} chime={CHIME} />
      <Confetti x={1450} y={560} start={at(scene, 4, 0.9)} seed={7} />
    </>
  );
};

// ---------- sol2-split ----------
const NAMES = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'B1', 'B2', 'B3', 'B4'];
const rx = (i: number) => 465 + 110 * i;
const ROWY = 400;
const SPLIT: [number, number][] = [[0, 2], [1, 6], [7, 9], [3, 5], [4, 8]];
const SKIND: Kind[] = ['RR', 'M', 'BB', 'RR', 'M'];
const ORD2: [number, number][] = [[8, 4], [7, 9], [5, 3], [6, 1], [2, 0]]; // second drawing order: trays shuffled, some pairs swapped
const ORD2K: Kind[] = ['M', 'BB', 'RR', 'M', 'RR'];
const colOf = (i: number): MC => (i < 6 ? 'R' : 'B');

const MiniSplit: React.FC<{ y: number; pairs: [number, number][]; kinds: Kind[]; start: number; label: string }> = ({ y, pairs, kinds, start, label }) => (
  <>
    {pairs.map(([a, b], k) => (
      <div key={k}>
        <TrayBox x={trayX(k)} y={y} kind={kinds[k]} label={null} start={start + k * 2} />
        <Marble x={slotXY(trayX(k), y, 0)[0]} y={slotXY(trayX(k), y, 0)[1]} c={colOf(a)} label={NAMES[a]} start={start + k * 2 + 3} />
        <Marble x={slotXY(trayX(k), y, 1)[0]} y={slotXY(trayX(k), y, 1)[1]} c={colOf(b)} label={NAMES[b]} start={start + k * 2 + 5} />
      </div>
    ))}
    <Label x={160} y={y - 52} start={start} size={40} color={MET} center={false}>{label}</Label>
  </>
);

const Arcs: React.FC<{ from: number; tos: number[]; start: number; end?: number; y?: number; color?: string; stagger?: number }> = ({ from, tos, start, end = INF, y = ROWY - 38, color = AMB, stagger = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      {tos.map((t, k) => {
        const x1 = rx(from), x2 = rx(t);
        const h = 40 + 0.17 * Math.abs(x2 - x1);
        const s = start + k * stagger;
        return <path key={t} d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - h} ${x2} ${y}`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="1600" strokeDashoffset={1600 * (1 - ease(f, s, 14))} opacity={f >= s ? 1 : 0} />;
      })}
    </svg>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const TYS = 560;
  const tmove = (i: number) => at(scene, 1, 0.42 + 0.045 * i);
  const where = (i: number): [number, number] => {
    const k = SPLIT.findIndex((p) => p.includes(i));
    return slotXY(trayX(k), TYS, SPLIT[k].indexOf(i));
  };
  const lastLand = (k: number) => Math.max(...SPLIT[k].map(tmove)) + 18;
  // dims for L4 and the pairs that are done
  const dimT: Record<number, number> = {};
  const evs = [at(scene, 4, 0.1), at(scene, 4, 0.4), at(scene, 4, 0.62), at(scene, 4, 0.8)];
  [[0, 2], [1, 6], [3, 5], [4, 8]].forEach(([a, b], e) => { dimT[a] = evs[e]; dimT[b] = evs[e]; });
  const nxt = [{ from: 1, tos: [3, 4, 5, 6, 7, 8, 9] }, { from: 3, tos: [4, 5, 7, 8, 9] }, { from: 4, tos: [7, 8, 9] }, { from: 7, tos: [9] }];
  const arcsStart = [at(scene, 4, 0.12), at(scene, 4, 0.42), at(scene, 4, 0.64), at(scene, 4, 0.82)];
  return (
    <>
      {/* L0..L2: row -> trays */}
      <Win from={0} to={L3}>
        {SPLIT.map((_, k) => (
          <TrayBox key={k} x={trayX(k)} y={TYS} kind={SKIND[k]} kindAt={lastLand(k)} start={at(scene, 0, 0.5)} label={f >= lastLand(k) ? undefined : null} />
        ))}
        {NAMES.map((n, i) => (
          <Marble key={i} x={rx(i)} y={ROWY} c={colOf(i)} label={n} labelAt={at(scene, 1, 0.22)} to={where(i)} t0={tmove(i)} dur={20} />
        ))}
        <Win from={L2} to={L3}>
          <MiniSplit y={170} pairs={SPLIT} kinds={SKIND} start={at(scene, 2, 0.08)} label="order 1" />
          <MiniSplit y={330} pairs={ORD2} kinds={ORD2K} start={at(scene, 2, 0.28)} label="order 2" />
          <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
            <path d="M 1245 218 C 1380 218 1380 608 1250 608" stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="1600" strokeDashoffset={1600 * (1 - ease(f, at(scene, 2, 0.5), 22))} />
            <path d="M 1245 378 C 1330 378 1330 608 1250 608" stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="1600" strokeDashoffset={1600 * (1 - ease(f, at(scene, 2, 0.58), 22))} />
          </svg>
          <Chip x={1450} y={430} center start={at(scene, 2, 0.74)} color={OK} size={52}>same split ✓</Chip>
        </Win>
      </Win>
      {/* L3..: loose row with arcs */}
      <Win from={L3} to={INF}>
        {NAMES.map((n, i) => (
          <Marble key={i} x={rx(i)} y={ROWY} c={colOf(i)} label={n} dimAt={dimT[i] ?? INF} glow={i === 0 ? [at(scene, 3, 0.1), L4] : undefined} />
        ))}
        <Arcs from={0} tos={[1, 2, 3, 4, 5, 6, 7, 8, 9]} start={at(scene, 3, 0.18)} end={L4 + 2} stagger={3} />
        {nxt.map((n, e) => (
          <Arcs key={e} from={n.from} tos={n.tos} start={arcsStart[e]} end={e < 3 ? arcsStart[e + 1] : INF} stagger={5} />
        ))}
        {[1, 3, 4, 7].map((i, e) => (
          <Marble key={`g${i}`} x={rx(i)} y={ROWY} c={colOf(i)} label={NAMES[i]} r={34} start={0} glow={[evs[e] + 2, e < 3 ? evs[e + 1] : INF]} end={INF} opacity={0} />
        ))}
        <Prod y={600} items={[{ t: '9', at: at(scene, 3, 0.7) }, { t: '7', at: at(scene, 4, 0.14) }, { t: '5', at: at(scene, 4, 0.44) }, { t: '3', at: at(scene, 4, 0.64) }, { t: '1', at: at(scene, 4, 0.82) }]} tail={{ t: '= 945', at: at(scene, 5, 0.72) }} />
      </Win>
      {L1 < 0 && L5 < 0 && null}
    </>
  );
};

// ---------- sol2-good ----------
const Good2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const y0 = 230;
  const MX = 960 - 4.5 * 110;
  const gl = (i: number): [number, number] | undefined => {
    if (i === 1 || i === 4) return [at(scene, 1, 0.3), L4];
    if (i === 6 || i === 8) return [at(scene, 2, 0.3), L4];
    return undefined;
  };
  void MX;
  return (
    <>
      <Win from={0} to={L6}>
        <Chip x={960} y={80} center start={at(scene, 0, 0.3)} color={VIO} soft size={52}>2 mixed + 1 BB + 2 RR</Chip>
        {NAMES.map((n, i) => (
          <Marble key={i} x={rx(i)} y={y0} c={colOf(i)} label={n} glow={gl(i)} />
        ))}
      </Win>
      <Win from={L1} to={L4}>
        <EqSplit x={100} y={290} size={64} parts={[[T`\dfrac{6\times5}{2}=15`, at(scene, 1, 0.55)]]} />
        <EqSplit x={100} y={490} size={64} color={MB} parts={[[T`\dfrac{4\times3}{2}=6`, at(scene, 2, 0.6)]]} />
      </Win>
      <Win from={L3} to={L4}>
        {/* two ways to match R2, R5 with B1, B3 */}
        {[[[1, 6], [4, 8]], [[1, 8], [4, 6]]].map((pr, r) => (
          <div key={r}>
            {pr.map(([a, b], k) => (
              <div key={k}>
                <TrayBox x={620 + k * 220} y={340 + r * 130} kind="M" label={null} start={at(scene, 3, 0.05 + 0.1 * r)} />
                <Marble x={slotXY(620 + k * 220, 340 + r * 130, 0)[0]} y={slotXY(620 + k * 220, 340 + r * 130, 0)[1]} c="R" label={NAMES[a]} start={at(scene, 3, 0.07 + 0.1 * r)} />
                <Marble x={slotXY(620 + k * 220, 340 + r * 130, 1)[0]} y={slotXY(620 + k * 220, 340 + r * 130, 1)[1]} c="B" label={NAMES[b]} start={at(scene, 3, 0.09 + 0.1 * r)} />
              </div>
            ))}
          </div>
        ))}
        <Chip x={1070} y={420} start={at(scene, 3, 0.28)} color={VIO} size={56}>2</Chip>
        {/* the three ways to pair R1, R3, R4, R6 */}
        <MiniRR y={290} start={at(scene, 3, 0.5)} />
        <MiniBB start={at(scene, 3, 0.85)} />
      </Win>
      <Win from={L4} to={L5}>
        <Prod y={330} size={96} items={[{ t: '15', at: at(scene, 4, 0.22), cap: 'red choices' }, { t: '6', at: at(scene, 4, 0.38), cap: 'blue choices' }, { t: '2', at: at(scene, 4, 0.52), cap: 'matchings' }, { t: '3', at: at(scene, 4, 0.66), cap: 'red pairings' }]} tail={{ t: '= 540', at: at(scene, 4, 0.82) }} />
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={960} y={340} center size={76} parts={[[T`\dfrac{540}{945}`, at(scene, 5, 0.1)], [T`=\dfrac{540\div135}{945\div135}`, at(scene, 5, 0.4)], [T`=\dfrac{4}{7}`, at(scene, 5, 0.82)]]} lastColor={GRNT} />
        <Chip x={960} y={600} center start={at(scene, 5, 0.9)} color={OK} size={56}>✓ same answer</Chip>
      </Win>
      <Win from={L6} to={INF}>
        <Chip x={960} y={300} center start={at(scene, 6, 0.1)} color={MR} soft size={56}>every marble different → pair them up</Chip>
        <Chip x={960} y={450} center start={at(scene, 6, 0.55)} color={MB} soft size={56}>only the colors matter → color patterns</Chip>
      </Win>
    </>
  );
};
/** The three ways to pair up R1, R3, R4, R6 (rows), then the one way B2–B4. */
const PR3: [number, number][][] = [[[0, 2], [3, 5]], [[0, 3], [2, 5]], [[0, 5], [2, 3]]];
const MiniRR: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <>
    {PR3.map((pr, r) => pr.map(([a, b], k) => {
      const tx = 1270 + k * 215, ty = y + r * 108;
      return (
        <div key={`${r}${k}`}>
          <TrayBox x={tx} y={ty} s={0.9} kind="RR" label={null} start={start + r * 6} />
          <Marble x={slotXY(tx, ty, 0, 0.9)[0]} y={slotXY(tx, ty, 0, 0.9)[1]} c="R" r={31} label={NAMES[a]} start={start + r * 6 + 3} />
          <Marble x={slotXY(tx, ty, 1, 0.9)[0]} y={slotXY(tx, ty, 1, 0.9)[1]} c="R" r={31} label={NAMES[b]} start={start + r * 6 + 5} />
        </div>
      );
    }))}
    <Chip x={1730} y={y + 108 + 4} start={start + 20} color={VIO} size={56}>3</Chip>
  </>
);
const MiniBB: React.FC<{ start: number }> = ({ start }) => {
  const tx = 1270, ty = 640;
  return (
    <>
      <TrayBox x={tx} y={ty} s={0.9} kind="BB" label={null} start={start} />
      <Marble x={slotXY(tx, ty, 0, 0.9)[0]} y={slotXY(tx, ty, 0, 0.9)[1]} c="B" r={31} label="B2" start={start + 3} />
      <Marble x={slotXY(tx, ty, 1, 0.9)[0]} y={slotXY(tx, ty, 1, 0.9)[1]} c="B" r={31} label="B4" start={start + 5} />
      <Chip x={1480} y={ty + 8} start={start + 8} color={VIO} size={56}>1</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; start: number; valueAt: number; value: React.ReactNode; end?: number }> = ({ letter, start, valueAt, value, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: 190, fontSize: 60, fontWeight: 900, color: TRAP, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      Choice {letter}<span style={{ opacity: ease(f, valueAt, 8), display: 'inline-flex', alignItems: 'center' }}>:&nbsp;{value}</span>
    </div>
  );
};
const MINI_A: Pair[] = ['RR', 'RR', 'RR', 'BB', 'BB'];
const MINI_C: Pair[] = ['RR', 'RB', 'RB', 'RB', 'RB'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const L3 = at(scene, 3);
  return (
    <>
      <Panel x={60} y={150} w={1800} h={650} start={0} />
      <Win from={0} to={L2}>
        <TrapHead letter="A" start={at(scene, 0, 0.05)} valueAt={at(scene, 0, 0.1)} value="1/21" />
        <PairRow x0={474} y={310} s={0.9} states={[{ f: 0, pairs: MINI_A }]} labels={false} hotTray={f >= at(scene, 1, 0.15) ? [3, 4] : []} />
        <Chip x={960} y={410} center start={at(scene, 0, 0.5)} color={TRAP} soft size={52}>3 red pairs, not 2</Chip>
        <Label x={960} y={510} start={at(scene, 1, 0.15)} size={52} color={C.ink}>choose which 2 pairs are BB: 10 ways</Label>
        <EqSplit x={960} y={580} center size={68} parts={[[T`\dfrac{10}{210}`, at(scene, 1, 0.55)], [T`=\dfrac{1}{21}`, at(scene, 1, 0.8)]]} />
      </Win>
      <Win from={L2} to={L5}>
        <TrapHead letter="C" start={at(scene, 2, 0.05)} valueAt={at(scene, 2, 0.35)} value="8/21" />
        <PairRow x0={474} y={310} s={0.9} states={[{ f: L2 + 4, pairs: MINI_C }]} labels={false} />
        <Chip x={960} y={410} center start={at(scene, 2, 0.6)} color={TRAP} soft size={52}>1 red pair, not 2</Chip>
        <EqSplit x={960} y={510} center size={60} parts={[[T`5\times2^4`, at(scene, 3, 0.35)], [T`=5\times16`, at(scene, 3, 0.62)], [T`=80`, at(scene, 3, 0.85)]]} lastColor={TRAP} />
        <EqSplit x={960} y={600} center size={64} parts={[[T`\dfrac{80}{210}`, at(scene, 4, 0.1)], [T`=\dfrac{8}{21}`, at(scene, 4, 0.6)]]} />
      </Win>
      <Win from={L5} to={L6}>
        <Label x={960} y={190} start={L5 + 4} size={56} weight={900} color={C.ink}>every pattern is counted once</Label>
        <Prod y={290} size={96} sep="+" items={[{ t: '10', at: at(scene, 5, 0.22), cap: '3 red pairs' }, { t: '120', at: at(scene, 5, 0.42), cap: '2 red pairs' }, { t: '80', at: at(scene, 5, 0.6), cap: '1 red pair' }]} tail={{ t: '= 210 ✓', at: at(scene, 5, 0.8) }} />
      </Win>
      <Win from={L6} to={L7}>
        <TrapHead letter="D" start={at(scene, 6, 0.05)} valueAt={at(scene, 6, 0.1)} value="3/7" />
        <EqSplit x={960} y={360} center size={92} parts={[[T`1-\dfrac{4}{7}`, at(scene, 6, 0.4)], [T`=\dfrac{3}{7}`, at(scene, 6, 0.55)]]} />
        <Chip x={960} y={600} center start={at(scene, 6, 0.65)} color={TRAP} soft size={52}>the chance of NOT 2 red pairs</Chip>
      </Win>
      <Win from={L7} to={INF}>
        <TrapHead letter="B" start={at(scene, 7, 0.05)} valueAt={at(scene, 7, 0.1)} value="2/7" />
        <EqSplit x={960} y={330} center size={84} parts={[[T`15\times6\times3`, at(scene, 7, 0.4)], [T`=270`, at(scene, 8, 0.15)]]} lastColor={TRAP} />
        <Chip x={960} y={445} center start={at(scene, 7, 0.65)} color={TRAP} soft size={52}>forgot the × 2 matchings</Chip>
        <EqSplit x={960} y={600} center size={72} parts={[[T`\dfrac{270}{945}`, at(scene, 8, 0.2)], [T`=\dfrac{2}{7}`, at(scene, 8, 0.7)]]} />
      </Win>
      {L3 < 0 && null}
    </>
  );
};

// ---------- variant ----------
const V8: MC[] = ['R', 'R', 'R', 'R', 'R', 'B', 'B', 'B'];
const VY = 450;
const vx = (i: number) => 960 - 3.5 * 100 + 100 * i;
const vtx = (k: number) => 960 - 2 * 220 + 10 + 220 * k;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = at(scene, 1, 0.55);
  return (
    <>
      <QCard x={160} y={110} w={1600} lines={[
        { at: at(scene, 0, 0.3), node: <span>5 red and 3 blue marbles are drawn two at a time into 4 pairs.</span> },
        { at: at(scene, 1, 0.05), node: <span>What is the probability that exactly one pair is {mk(on, 'both blue')}?</span> },
      ]} />
      {V8.map((c, i) => <Marble key={i} x={vx(i)} y={VY} c={c} start={at(scene, 0, 0.2 + 0.035 * i)} />)}
      {[0, 1, 2, 3].map((k) => <TrayBox key={k} x={vtx(k)} y={640} start={at(scene, 0, 0.7 + 0.04 * k)} label={null} />)}
      {f < 0 && null}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1240} lines={[
      { at: 0, node: <span>5 red and 3 blue marbles are drawn two at a time into 4 pairs.</span> },
      { at: 0, node: <span>What is the probability that exactly one pair is {mk(0, 'both blue')}?</span> },
    ]} />
    {V8.map((c, i) => <Marble key={i} x={160 + 100 * i} y={400} c={c} />)}
    {[0, 1, 2, 3].map((k) => <TrayBox key={k} x={160 + 220 * k} y={540} label={null} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const VP: Pair[] = ['RR', 'RR', 'BB', 'RB'];
  const TY = 320;
  const sx2 = (i: number) => 556 + Math.floor(i / 2) * 212 + (i % 2) * 92;
  const bl = [1, 4, 6];
  return (
    <>
      <EqSplit x={960} y={85} center size={64} parts={[[T`5-3=2`, at(scene, 0, 0.12)], [T`\Rightarrow\ r=b+1`, at(scene, 0, 0.3)]]} end={L1} />
      <EqSplit x={960} y={175} center size={64} color={VIO} parts={[[T`b=1\Rightarrow r=2,\ m=1`, at(scene, 0, 0.55)]]} end={L1} />
      {VP.map((p, k) => (
        <TrayBox key={k} x={vtx(k)} y={TY} kind={kindOf(p)} kindAt={at(scene, 0, 0.72 + 0.05 * k)} />
      ))}
      {VP.map((p, k) => [0, 1].map((j) => (
        <Marble key={`${k}${j}`} x={slotXY(vtx(k), TY, j)[0]} y={slotXY(vtx(k), TY, j)[1]} c={p[j] as 'R' | 'B'} start={at(scene, 0, 0.72 + 0.05 * k) + j * 2} />
      )))}
      <Win from={L1} to={L2}>
        {Array.from({ length: 8 }, (_, i) => {
          const b = bl.indexOf(i);
          const a = b >= 0 ? at(scene, 1, 0.3 + 0.1 * b) : at(scene, 1, 0.62);
          const on = f >= a;
          const c = b >= 0 ? MB : MR;
          return <div key={i} style={{ position: 'absolute', left: sx2(i), top: 470, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 16, background: on ? c : '#fff', border: `4px solid ${on ? c : '#cfd4e2'}`, transform: `scale(${on ? Math.min(1.1, pop(f, a)) : 1})` }} />;
        })}
        {[0, 1, 2, 3].map((k) => <div key={k} style={{ position: 'absolute', left: 556 + k * 212, top: 566, width: 172, height: 14, boxSizing: 'border-box', borderBottom: `6px solid ${MET}`, borderLeft: `6px solid ${MET}`, borderRight: `6px solid ${MET}`, borderRadius: '0 0 10px 10px' }} />)}
        <EqSplit x={960} y={590} center size={64} parts={[[T`\dfrac{8\times7\times6}{6}=56`, at(scene, 1, 0.72)]]} />
      </Win>
      <Win from={L2} to={L3}>
        <Prod y={510} size={92} items={[{ t: '4', at: at(scene, 2, 0.15), cap: 'BB pair' }, { t: '3', at: at(scene, 2, 0.32), cap: 'mixed pair' }, { t: '2', at: at(scene, 2, 0.5), cap: 'order' }]} tail={{ t: '= 24', at: at(scene, 2, 0.8) }} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={560} y={520} center size={88} parts={[[T`\dfrac{24}{56}`, at(scene, 3, 0.08)], [T`=\dfrac{3}{7}`, at(scene, 3, 0.5)]]} lastColor={GRNT} />
      </Win>
      <Answer x={1450} y={600} value="3/7" start={at(scene, 3, 0.86)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Label x={960} y={150} start={at(scene, 0, 0.25)} end={L2} size={68} weight={900} color={VIO}>Count what each kind of pair uses up</Label>
      <EqSplit x={960} y={290} center size={84} parts={[[T`2r+m=6,\ \ 2b+m=4`, at(scene, 1, 0.1)], [T`\Rightarrow\ r=b+1`, at(scene, 1, 0.4)]]} lastColor={GRNT} end={L2 + 600} />
      <Chip x={960} y={470} center start={at(scene, 1, 0.65)} color={OK} size={56}>the whole question shrinks to one count</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gap': Gap,
  'sol1-cases': Cases,
  'sol1-strings': Strings,
  'sol1-good': Good,
  'sol2-split': Split,
  'sol2-good': Good2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 6 red + 4 blue marbles over 5 trays, two red-red, the rest "?". No fraction, no choices.
const TM: React.FC<{ c: MC; r: number; q?: boolean }> = ({ c, r, q }) => (
  <div style={{ width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.75) 0, rgba(255,255,255,0) 26%), ${MCOL[c]}`, boxShadow: 'inset -5px -7px 10px rgba(0,0,0,0.16), 0 4px 8px rgba(30,40,80,0.14)', color: '#fff', fontSize: r * 1.3, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{q ? '?' : ''}</div>
);
const TT: React.FC<{ kind: Kind | null }> = ({ kind }) => (
  <div style={{ width: 124, height: 72, boxSizing: 'border-box', borderRadius: 18, background: kind ? TINT[kind] : 'rgba(255,255,255,0.8)', border: `4px solid ${kind ? EDGE[kind] : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    {kind ? [0, 1].map((j) => <TM key={j} c="R" r={26} />) : [0, 1].map((j) => <TM key={j} c="G" r={26} q />)}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Always', <span key="x" style={{ color: VIO, whiteSpace: 'nowrap' }}>One Extra?</span>]}>
    <div style={{ width: 680, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8 }}>{Array.from({ length: 6 }, (_, i) => <TM key={i} c="R" r={48} />)}</div>
      <div style={{ display: 'flex', gap: 8 }}>{Array.from({ length: 4 }, (_, i) => <TM key={i} c="B" r={48} />)}</div>
      <div style={{ fontSize: 60, color: MET, fontWeight: 900, lineHeight: 1 }}>↓</div>
      <div style={{ position: 'relative', display: 'flex', gap: 8 }}>
        {[0, 1, 2, 3, 4].map((k) => <TT key={k} kind={k < 2 ? 'RR' : null} />)}
        <div style={{ position: 'absolute', right: -6, top: -66, background: OK, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 56, fontWeight: 900, boxShadow: '0 6px 16px rgba(33,196,93,0.35)' }}>+1</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
