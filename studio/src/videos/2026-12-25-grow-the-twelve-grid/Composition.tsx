import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-grow-the-twelve-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // new-prime family
const GRN = '#0cc281'; // flat grids
const AMB = '#f59e0b'; // the original 3 x 2 grid
const OK = C.green;
const RED = C.red;
const GREY = '#b4bac8';

// ---------- small building blocks (HTML, absolute px) ----------
const win = (f: number, a: number, out?: number) => ease(f, a, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));

/** Anything fading up at (x, y) from `start`, fading out from `out`. */
const A: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, out, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 60, color = C.ink }) => (
  <A x={x} y={y} start={start} out={out}><Tex tex={tex} size={size} color={color} /></A>
);

const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 940, start, out, border, size = 48, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, color, out, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ s?: number; color?: string }> = ({ s = 46, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 54 54"><path d="M10 28 L22 40 L44 14" stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross: React.FC<{ s?: number; color?: string }> = ({ s = 46, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 54 54"><path d="M10 10 L44 44 M44 10 L10 44" stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" /></svg>
);

/** Row with a tick or a cross after it. */
const Mk: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; ok?: boolean; size?: number; color?: string }> = ({ x, y, tex, start, out, ok = true, size = 60, color }) => (
  <A x={x} y={y} start={start} out={out}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <Tex tex={tex} size={size} color={color ?? (ok ? C.ink : GREY)} />
      {ok ? <Tick /> : <Cross />}
    </div>
  </A>
);

/** Strike bar over a box of width w at (x, y), growing from `start`. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; out?: number; color?: string }> = ({ x, y, w, start, out, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 10, top: y, width: (w + 20) * p, height: 10, borderRadius: 5, background: color, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; out?: number }> = ({ x, y, start, size = 72, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, opacity: o }}>
      {[20, 21, 23, 24, 27].map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 22, padding: '12px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

// ---------- the divisor grid ----------
type Tint = 'plain' | 'purple' | 'green';
const TINT: Record<Tint, { bg: string; bd: string; fg: string }> = {
  plain: { bg: C.card, bd: C.line, fg: C.ink },
  purple: { bg: C.violetSoft, bd: PUR, fg: PUR },
  green: { bg: C.primarySoft, bd: GRN, fg: '#087a53' },
};
const gw = (n: number, box = 110, gap = 12) => n * (box + gap) - gap;

/** Boxes in column i (powers of 2, across) and row j (powers of 3, down) hold factor * 2^i * 3^j. Top-left box at (x, y). */
const DivGrid: React.FC<{
  cols: number; rows: number; x: number; y: number; box?: number; gap?: number; factor?: number; tint?: Tint;
  start?: number; boxStart?: (i: number, j: number) => number; colHdr?: number; rowHdr?: number; pow?: boolean;
  outline?: { cols: number; rows: number; start: number }; glow?: number; vals?: boolean; dashed?: boolean; out?: number;
  tf?: string; tfo?: string; slideFrom?: number; slideStart?: number; o?: number;
}> = ({ cols, rows, x, y, box = 110, gap = 12, factor = 1, tint = 'plain', start = 0, boxStart, colHdr, rowHdr, pow = false, outline, glow, vals = true, dashed = false, out, tf, tfo, slideFrom = 0, slideStart = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const pitch = box + gap;
  const t = TINT[tint];
  const op = o * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const hs = pow || box >= 100 ? 48 : 44;
  const slide = (1 - ease(f, slideStart, 40)) * slideFrom;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: gw(cols, box, gap), height: gw(rows, box, gap), opacity: op, transform: tf, transformOrigin: tfo }}>
      {colHdr !== undefined && range(cols).map((i) => {
        const e = ease(f, colHdr + 4 * i, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: i * pitch, top: -(hs + 20), width: box, textAlign: 'center', opacity: e, fontSize: hs, fontWeight: 800, color: pow ? C.ink : C.muted, whiteSpace: 'nowrap' }}>
            {pow ? <Tex tex={`2^{${i}}=${2 ** i}`} size={hs} /> : 2 ** i}
          </div>
        );
      })}
      {rowHdr !== undefined && range(rows).map((j) => {
        const e = ease(f, rowHdr + 4 * j, 10);
        return (
          <div key={j} style={{ position: 'absolute', left: pow ? -230 : -(hs + 30), top: j * pitch, width: pow ? 200 : hs + 16, height: box, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: e, fontSize: hs, fontWeight: 800, color: pow ? C.ink : C.muted, whiteSpace: 'nowrap' }}>
            {pow ? <Tex tex={`3^{${j}}=${3 ** j}`} size={hs} /> : 3 ** j}
          </div>
        );
      })}
      {range(rows).flatMap((j) => range(cols).map((i) => {
        const s = boxStart ? boxStart(i, j) : start + (j * cols + i) * 5;
        const e = ease(f, s, 10);
        if (e <= 0) return null;
        const br = glow !== undefined && i === cols - 1 && j === rows - 1;
        const g = br ? ease(f, glow, 10) : 0;
        return (
          <div key={`${i}-${j}`} style={{
            position: 'absolute', left: i * pitch + slide, top: j * pitch, width: box, height: box, boxSizing: 'border-box', borderRadius: Math.min(22, box / 4),
            background: dashed ? 'transparent' : t.bg, border: `${dashed ? 5 : 4}px ${dashed ? 'dashed' : 'solid'} ${g > 0 ? GRN : dashed ? PUR : t.bd}`,
            boxShadow: g > 0 ? `0 0 ${34 * g}px ${GRN}` : undefined,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: box >= 100 ? 52 : box >= 80 ? 44 : 36, fontWeight: 900,
            color: dashed ? PUR : t.fg, opacity: e, transform: `scale(${0.7 + 0.3 * e})`,
          }}>
            {dashed ? '?' : vals ? factor * 2 ** i * 3 ** j : ''}
          </div>
        );
      }))}
      {outline && (
        <div style={{ position: 'absolute', left: -10, top: -10, width: gw(outline.cols, box, gap) + 20, height: gw(outline.rows, box, gap) + 20, boxSizing: 'border-box', border: `8px solid ${AMB}`, borderRadius: 28, opacity: ease(f, outline.start, 14) }} />
      )}
    </div>
  );
};

/** Tiny grey outline grid of cols x rows (the leftovers). */
const Mini: React.FC<{ cols: number; rows: number; x: number; y: number; start: number; out?: number }> = ({ cols, rows, x, y, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {range(rows).flatMap((j) => range(cols).map((i) => (
        <div key={`${i}-${j}`} style={{ position: 'absolute', left: i * 19, top: j * 19, width: 16, height: 16, borderRadius: 4, border: `3px solid ${GREY}`, boxSizing: 'border-box' }} />
      )))}
    </div>
  );
};

const Arrow: React.FC<{ x: number; y: number; len: number; color: string; start: number }> = ({ x, y, len, color, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y - 30, overflow: 'visible' }} width={len} height={60}>
      <line x1={0} y1={30} x2={len * p - 24} y2={30} stroke={color} strokeWidth={12} strokeLinecap="round" />
      <path d={`M ${len * p} 30 L ${len * p - 34} 8 L ${len * p - 34} 52 Z`} fill={color} />
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cr = ease(f, c(0, 0.7), 10);
  return (
    <>
      <Card x={260} y={125} w={1400} start={4} size={48}>divisible by 12 · exactly 12 divisors · less than 1000</Card>
      <div style={{ position: 'absolute', left: 660, top: 235, width: 600, textAlign: 'center', fontSize: 290, fontWeight: 900, color: PUR, lineHeight: 1.1, ...fadeUp(f, 4) }}>21</div>
      {range(21).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 960 - 10 * 66 + i * 66 - 24, top: 650, width: 48, height: 48, borderRadius: 16, background: PUR, opacity: ease(f, 10 + i, 8) }} />
      ))}
      <A x={0} y={735} w={1920} start={c(0, 0.25)}><div style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, color: PUR }}>one pattern</div></A>
      {cr > 0 && [45, -45].map((r) => (
        <div key={r} style={{ position: 'absolute', left: 960 - 230, top: 395 - 12, width: 460, height: 24, borderRadius: 12, background: RED, transform: `rotate(${r}deg) scale(${cr})` }} />
      ))}
    </>
  );
};

const QTEXT = (c: (i: number, t?: number) => number) => (
  <>
    How many positive integers <Mark on={c(0, 0.25)}>less than 1000</Mark> are <Mark on={c(0, 0.5)}>divisible by 12</Mark> and have{' '}
    <Mark on={c(0, 0.75)}>exactly 12 positive divisors</Mark>?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={150} w={1680} start={4} size={60}>{QTEXT(c)}</Card>
      <ChoiceRow x={120} y={620} start={(i) => (i < 3 ? c(1, 0.1 + 0.3 * i) : c(2, 0.15 + 0.4 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const D = [1, 2, 3, 4, 6, 12];
  return (
    <>
      <A x={160} y={230} start={4}><span style={{ fontSize: 220, fontWeight: 900, color: AMB, lineHeight: 1 }}>12</span></A>
      {D.map((d, i) => {
        const s = c(0, 0.4 + 0.085 * i);
        const p = pop(f, s);
        return p > 0 ? (
          <div key={d} style={{ position: 'absolute', left: 620 + i * 190, top: 270, width: 160, height: 140, borderRadius: 26, background: C.card, border: `5px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${p})` }}>{d}</div>
        ) : null;
      })}
      <A x={620} y={450} start={c(0, 0.93)}><span style={{ fontSize: 66, fontWeight: 900, color: AMB }}>6 divisors</span></A>
      {[['multiple of 12', AMB, 0.1], ['n < 1000', PUR, 0.45], ['12 divisors', GRN, 0.75]].map(([t, col, tt], i) => (
        <Chip key={i} x={[180, 790, 1180][i]} y={640} start={c(1, tt as number)} color={col as string} size={60}>{t}</Chip>
      ))}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={50}>How many positive integers less than 1000 are divisible by 12 and have exactly 12 positive divisors?</Card>
      <ChoiceRow x={130} y={310} size={52} start={() => 8} />
      <Countdown scene={scene} seconds={5} x={1480} y={570} tick={TICK} />
    </>
  );
};

const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const GX = 770, GY = 350, B = 150;
  const bs = (i: number, j: number) => c(2, 0.5 + 0.05 * (j * 3 + i));
  return (
    <>
      <Eq x={560} y={125} start={c(0, 0.45)} size={80} tex={'12=2^{2}\\times3^{1}'} />
      <DivGrid cols={3} rows={2} x={GX} y={GY} box={B} gap={44} pow colHdr={c(1, 0.4)} rowHdr={c(2, 0.15)} boxStart={bs} outline={{ cols: 3, rows: 2, start: c(3, 0.3) }} />
      <Chip x={1400} y={330} start={c(1, 0.75)} color={AMB} size={46}>3 columns</Chip>
      <Chip x={1400} y={430} start={c(2, 0.3)} color={AMB} size={46}>2 rows</Chip>
      <Eq x={1400} y={520} start={c(2, 0.85)} size={64} tex={'3\\times2=6'} />
      <Chip x={1400} y={625} start={c(3, 0.5)} color={PUR} size={50}>6 → 12 boxes</Chip>
      <Card x={300} y={735} w={640} start={c(4, 0.35)} border={PUR} size={46}>a new prime</Card>
      <Card x={1000} y={735} w={720} start={c(4, 0.65)} border={GRN} size={46}>more twos and threes</Card>
    </>
  );
};

const SolNew: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DivGrid cols={3} rows={2} x={330} y={380} colHdr={4} rowHdr={8} start={4} outline={{ cols: 3, rows: 2, start: 14 }} />
      <DivGrid cols={3} rows={2} x={1080} y={380} factor={5} tint="purple" start={c(0, 0.3)} slideFrom={-750} slideStart={c(0, 0.3)} colHdr={c(0, 0.6)} rowHdr={c(0, 0.6)} />
      <Chip x={800} y={430} start={c(0, 0.3)} color={PUR} size={56}>× 5</Chip>
      <Eq x={330} y={690} start={c(1, 0.3)} out={c(2, 0)} tex={'6+6=12'} />
      <Eq x={830} y={690} start={c(1, 0.6)} out={c(2, 0)} tex={'12\\times5=60'} />
      <Chip x={1240} y={695} start={c(1, 0.85)} out={c(2, 0)} color={PUR} size={48}>12 divisors</Chip>
      <DivGrid cols={3} rows={2} x={1500} y={380} dashed vals={false} start={c(2, 0.15)} o={0.8} />
      <Chip x={1430} y={300} start={c(2, 0.15)} color={PUR} size={42}>one more prime</Chip>
      <Strike x={1500} y={520} w={354} start={c(2, 0.3)} />
      <Chip x={1520} y={650} start={c(2, 0.3)} color={RED} size={44}>more than 12</Chip>
      <Eq x={330} y={690} start={c(2, 0.3)} size={56} tex={'12\\times5\\times5=300'} />
      <Chip x={900} y={695} start={c(2, 0.4)} color={RED} size={44}>18 divisors</Chip>
      <Eq x={330} y={135} start={c(2, 0.72)} size={80} color={PUR} tex={'12\\times p'} />
      <A x={760} y={150} start={c(2, 0.78)}><span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>p = a new prime</span></A>
    </>
  );
};

const PRM: [string, string, number][] = [
  ['under 10', '5, 7', 2], ['10s', '11, 13, 17, 19', 6], ['20s', '23, 29', 8], ['30s', '31, 37', 10], ['40s', '41, 43, 47', 13],
  ['50s', '53, 59', 15], ['60s', '61, 67', 17], ['70s', '71, 73, 79', 20], ['80s', '83', 21],
];

const SolPrimes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const st = [c(2, 0.6), c(3, 0.22), c(3, 0.5), c(3, 0.78), c(4, 0.2), c(4, 0.5), c(4, 0.78), c(5, 0.12), c(5, 0.55)];
  return (
    <>
      <Mk x={120} y={125} start={c(0, 0.5)} tex={'12\\times83=996'} />
      <Mk x={760} y={125} start={c(1, 0.4)} ok={false} tex={'12\\times89>1000'} />
      {PRM.map(([lab, pr, tot], i) => {
        const x = i < 5 ? 120 : 1000;
        const y = 250 + 84 * (i < 5 ? i : i - 5);
        return (
          <A key={i} x={x} y={y} start={st[i]}>
            <div style={{ display: 'flex', alignItems: 'baseline', width: 760 }}>
              <span style={{ width: 210, fontSize: 40, fontWeight: 800, color: C.muted }}>{lab}</span>
              <span style={{ width: 400, fontSize: 52, fontWeight: 900, color: PUR }}>{pr}</span>
              <span style={{ fontSize: 56, fontWeight: 900 }}>→ {tot}</span>
            </div>
          </A>
        );
      })}
      <Card x={120} y={715} w={1000} start={c(2, 0.75)} size={42} border={AMB}>2 and 3 are not new: 12 already uses them</Card>
      <div style={{ position: 'absolute', left: 1420, top: 120, width: 440, opacity: ease(f, c(5, 0.82), 8) }}>
        <Card x={0} y={0} w={440} start={0} border={PUR} size={50}><Tex tex={'12\\times p:\\ 21'} size={52} color={PUR} /></Card>
      </div>
    </>
  );
};

const SolFlat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const GY = 350;
  const dim = ease(f, c(6, 0.05), 18);
  const sc = `scale(${1 - 0.55 * dim})`;
  const pl = ease(f, c(0, 0.3), 8) * (1 - ease(f, c(0, 0.7), 8));
  const gl = (n: number) => c(n, 0.8);
  return (
    <>
      <Card x={1420} y={120} w={440} start={-30} border={PUR} size={50}><Tex tex={'12\\times p:\\ 21'} size={52} color={PUR} /></Card>
      <div style={{ position: 'absolute', left: 780, top: 120, transform: `scale(${1 + 0.1 * pl})` }}>
        <Card x={0} y={0} w={600} start={4} border={GRN} size={42}>more twos and threes</Card>
      </div>
      <Eq x={120} y={205} start={c(1, 0.5)} out={c(6, 0)} tex={'\\text{columns}\\times\\text{rows}=12'} size={56} />
      <Chip x={800} y={240} start={c(2, 0.35)} out={c(3, 0.92)} color={AMB} size={44}>columns ≥ 3</Chip>
      <Chip x={1140} y={240} start={c(2, 0.6)} out={c(3, 0.92)} color={AMB} size={44}>rows ≥ 2</Chip>
      <DivGrid cols={3} rows={4} x={120} y={GY} box={90} gap={10} colHdr={c(3, 0.05)} rowHdr={c(3, 0.05)} start={c(3, 0.1)} tint="green" outline={{ cols: 3, rows: 2, start: c(3, 0.3) }} glow={gl(3)} tf={sc} tfo="0 0" />
      <DivGrid cols={4} rows={3} x={560} y={GY} box={90} gap={10} colHdr={c(4, 0.05)} rowHdr={c(4, 0.05)} start={c(4, 0.1)} tint="green" outline={{ cols: 3, rows: 2, start: c(4, 0.3) }} glow={gl(4)} tf={sc} tfo="0 0" />
      <DivGrid cols={6} rows={2} x={1100} y={GY} box={90} gap={10} colHdr={c(5, 0.05)} rowHdr={c(5, 0.05)} start={c(5, 0.1)} tint="green" outline={{ cols: 3, rows: 2, start: c(5, 0.3) }} glow={gl(5)} tf={sc} tfo="0 0" />
      <Eq x={120} y={765} start={c(3, 0.8)} out={c(6, 0)} tex={'2^{2}\\times3^{3}=108'} size={52} />
      <Eq x={560} y={680} start={c(4, 0.8)} out={c(6, 0)} tex={'2^{3}\\times3^{2}=72'} size={52} />
      <Eq x={1100} y={600} start={c(5, 0.8)} out={c(6, 0)} tex={'2^{5}\\times3=96'} size={52} />
      {[[12, 1, 150, '1 row', 0.15], [2, 6, 820, '2 columns', 0.45], [1, 12, 1320, '1 column', 0.75]].map(([cl, rw, x, lab, tt], i) => (
        <Fragment key={i}>
          <Mini cols={cl as number} rows={rw as number} x={x as number} y={585} start={c(6, tt as number)} />
          <A x={(x as number) + (cl as number) * 19 + 20} y={585 + (rw === 1 ? -8 : 20)} start={c(6, (tt as number) + 0.05)}>
            <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{lab}</span>
          </A>
          <Strike x={x as number} y={585 + ((rw as number) * 19) / 2} w={(cl as number) * 19} start={c(6, (tt as number) + 0.08)} />
        </Fragment>
      ))}
      {([[285, 440, '108'], [765, 440, '72'], [1130, 470, '96']] as [number, number, string][]).map(([x, y, n]) => (
        <Eq key={n} x={x} y={y} start={c(6, 0.1)} tex={n} size={52} color={OK} />
      ))}
      <Card x={1420} y={265} w={440} start={c(6, 0.82)} border={GRN} size={50}>flat grids: 3</Card>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = ease(f, 4, 26);
  const L = (a: number, b: number) => a + (b - a) * m;
  return (
    <>
      <div style={{ position: 'absolute', left: L(1420, 480), top: L(120, 200), width: 440 }}>
        <Card x={0} y={0} w={440} start={-30} border={PUR} size={50}><Tex tex={'12\\times p:\\ 21'} size={52} color={PUR} /></Card>
      </div>
      <div style={{ position: 'absolute', left: L(1420, 1000), top: L(265, 200), width: 440 }}>
        <Card x={0} y={0} w={440} start={-30} border={GRN} size={50}>flat grids: 3</Card>
      </div>
      <Eq x={560} y={400} start={c(0, 0.2)} out={c(1, 0)} size={150} tex={'21+3=?'} />
      <Eq x={430} y={400} start={c(1, 0.05)} size={150} tex={'21+3=24'} color={OK} />
      <AnswerBadge start={c(1, 0.75)} />
      <Confetti x={960} y={520} start={c(1, 0.75)} seed={7} />
      <Chime start={c(1, 1)} />
    </>
  );
};

const AnswerBadge: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 660, top: 600, width: 600, height: 170, borderRadius: 90, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      24 (D)
    </div>
  );
};

const SHAPES = ['p^{11}', 'p^{5}q', 'p^{3}q^{2}', 'p^{2}qr'];
const MULTS = ['12', '6\\times2', '4\\times3', '3\\times2\\times2'];

const Split: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={200} y={150} start={c(0, 0.55)} color={PUR} size={56}>12 divisors</Chip>
      <DivGrid cols={3} rows={2} x={260} y={380} box={100} colHdr={c(1, 0.15)} rowHdr={c(1, 0.15)} start={c(1, 0.1)} outline={{ cols: 3, rows: 2, start: c(1, 0.2) }} out={c(2, 0)} />
      <Eq x={740} y={360} start={c(1, 0.4)} out={c(2, 0)} size={60} tex={'(2{\\color{#7b61ff}+1})\\times(1{\\color{#7b61ff}+1})=3\\times2=6'} />
      <Eq x={740} y={520} start={c(1, 0.8)} out={c(2, 0)} size={80} tex={'12=?'} color={PUR} />
      {MULTS.map((t, i) => (
        <Eq key={i} x={300} y={250 + 110 * i} start={c(2, 0.15 + 0.2 * i)} size={70} tex={t} />
      ))}
      {SHAPES.map((t, i) => (
        <Eq key={i} x={900} y={250 + 110 * i} start={c(3, 0.15 + 0.15 * i)} size={70} color={PUR} tex={t} />
      ))}
      {range(4).map((i) => <Arrow key={i} x={680} y={290 + 110 * i} len={170} color={GRN} start={c(3, 0.1 + 0.15 * i)} />)}
      <Chip x={620} y={170} start={c(3, 0.05)} color={GRN} size={42}>take 1 off each</Chip>
      <Card x={1250} y={560} w={560} start={c(3, 0.75)} border={PUR} size={42}>p, q, r: different primes</Card>
    </>
  );
};

const Fit: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 240 + 100 * i;
  return (
    <>
      {SHAPES.map((t, i) => <Eq key={i} x={140} y={Y(i)} start={0} size={64} color={PUR} tex={t} />)}
      <Strike x={140} y={Y(0) + 40} w={150} start={c(1, 0.5)} />
      <Chip x={620} y={135} start={c(0, 0.6)} color={AMB} size={52}><Tex tex={'\\text{needs }2^{2}\\times3'} size={52} color="#fff" /></Chip>
      <A x={620} y={Y(0) + 15} start={c(1, 0.6)}><span style={{ fontSize: 44, fontWeight: 800, color: RED }}>only one prime: can't have both 2 and 3</span></A>
      <Mk x={620} y={Y(1)} start={c(2, 0.75)} tex={'2^{5}\\times3=96'} />
      <Mk x={1230} y={Y(1)} start={c(2, 0.9)} ok={false} tex={'3^{5}\\times2'} />
      <Mk x={620} y={Y(2)} start={c(3, 0.45)} tex={'2^{3}\\times3^{2}=72'} />
      <Mk x={1230} y={Y(2)} start={c(3, 0.75)} tex={'3^{3}\\times2^{2}=108'} />
      <A x={620} y={Y(3)} start={c(4, 0.4)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Tex tex={'2^{2}\\times3\\times'} size={60} />
          <span style={{ background: PUR, color: '#fff', borderRadius: 18, padding: '0 22px', fontSize: 56, fontWeight: 900 }}>r</span>
          <span style={{ fontSize: 40, fontWeight: 800, color: PUR, marginLeft: 12 }}>free</span>
        </div>
      </A>
      <Mk x={1230} y={Y(3)} start={c(4, 0.85)} ok={false} tex={'3^{2}\\times2\\times r'} />
      <Eq x={620} y={Y(4)} start={c(5, 0.1)} size={60} color={PUR} tex={'12\\times r:\\ 21'} />
      <Mk x={1230} y={Y(4)} start={c(5, 0.55)} tex={'21+3=24'} color={OK} />
      <Chip x={250} y={Y(5) + 10} start={c(6, 0.15)} color={GRN} size={46}>Know a factor? Grow the grid</Chip>
      <Chip x={1010} y={Y(5) + 10} start={c(6, 0.6)} color={PUR} size={46}>Only know the count? Split it</Chip>
    </>
  );
};

type Tab = [string, string];
const TABS: Tab[] = [['B', '21'], ['C', '23'], ['A', '20'], ['E', '27']];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const act = f < c(1, 0) ? 0 : f < c(2, 0) ? 1 : f < c(3, 0) ? 2 : 3;
  const tabO = f >= c(4, 0) ? 0 : 1;
  const turnA = ease(f, c(4, 0.15), 22);
  const moveA = ease(f, c(4, 0.45), 24);
  const turnB = ease(f, c(5, 0.15), 22);
  const moveB = ease(f, c(5, 0.45), 24);
  const landA = c(4, 0.45) + 26;
  const landB = c(5, 0.45) + 26;
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 125, display: 'flex', gap: 30, opacity: tabO }}>
        {TABS.map(([l, v], i) => (
          <div key={l} style={{ background: i === act ? '#fff' : 'transparent', border: `5px solid ${i === act ? RED : C.line}`, color: i === act ? RED : GREY, borderRadius: 24, padding: '4px 30px', fontSize: 60, fontWeight: 900, opacity: ease(f, 4 + 3 * i, 8) }}>{l} {v}</div>
        ))}
      </div>
      {/* B */}
      <Eq x={160} y={285} start={c(0, 0.2)} out={c(1, 0)} size={76} tex={'21=12\\times p\\ \\text{only}'} />
      {[[3, 4], [4, 3], [6, 2]].map(([cl, rw], i) => (
        <DivGrid key={i} cols={cl} rows={rw} x={[220, 640, 1140][i]} y={470} box={50} gap={8} dashed vals={false} boxStart={() => c(0, 0.45 + 0.12 * i)} out={c(1, 0)} />
      ))}
      {/* C */}
      <Eq x={160} y={285} start={c(1, 0.2)} out={c(2, 0)} size={76} tex={'20+3=23'} />
      <A x={160} y={430} start={c(1, 0.5)} out={c(2, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <div style={{ border: `7px dashed ${RED}`, color: RED, borderRadius: 26, padding: '6px 38px', fontSize: 100, fontWeight: 900 }}>83</div>
          <Tex tex={'12\\times83=996'} size={72} />
        </div>
      </A>
      {/* A */}
      <Eq x={160} y={285} start={c(2, 0.2)} out={c(3, 0)} size={76} tex={'21-1=20'} />
      <A x={160} y={430} start={c(2, 0.5)} out={c(3, 0)}>
        <div style={{ border: `7px dashed ${RED}`, color: RED, borderRadius: 26, padding: '6px 38px', fontSize: 100, fontWeight: 900, display: 'inline-block' }}>83</div>
      </A>
      {[[3, 4], [4, 3], [6, 2]].map(([cl, rw], i) => (
        <DivGrid key={i} cols={cl} rows={rw} x={[560, 900, 1380][i]} y={430} box={50} gap={8} dashed vals={false} boxStart={() => c(2, 0.6 + 0.08 * i)} out={c(3, 0)} />
      ))}
      {/* E */}
      <Eq x={160} y={285} start={c(3, 0.2)} out={c(4, 0)} size={76} tex={'21+3+3=27'} />
      <Chip x={160} y={440} start={c(3, 0.55)} out={c(4, 0)} color={RED} size={50}>each flat grid counted twice</Chip>
      {/* turned grids: the 4 x 3 grid turns onto the 3 x 4 grid, the 6 x 2 onto a 2 x 6 */}
      <DivGrid cols={3} rows={4} x={1100} y={260} box={90} gap={10} colHdr={landA} rowHdr={landA} boxStart={() => landA} tint="green" out={c(5, 0)} />
      <DivGrid cols={3} rows={4} x={1100} y={260} box={90} gap={10} dashed vals={false} start={c(4, 0.05)} out={landA} o={0.7} />
      <DivGrid cols={4} rows={3} x={200} y={330} box={90} gap={10} start={c(4, 0.05)} tf={`translate(${850 * moveA}px, ${-20 * moveA}px) rotate(${90 * turnA}deg)`} out={landA + 4} />
      <Chip x={1010} y={725} start={landA + 8} out={c(5, 0)} color={GRN} size={44}>same grid as before: 108</Chip>
      <DivGrid cols={2} rows={6} x={1000} y={240} box={84} gap={8} dashed vals={false} start={c(5, 0.05)} out={landB} o={0.7} />
      <DivGrid cols={2} rows={6} x={1000} y={240} box={84} gap={8} colHdr={landB} rowHdr={landB} boxStart={() => landB} tint="green" />
      <DivGrid cols={6} rows={2} x={160} y={330} box={70} gap={8} start={c(5, 0.0)} tint="green" tf={`translate(${(1000 + 88 - 160 - 230) * moveB}px, ${(240 + 272 - 330 - 74) * moveB}px) rotate(${90 * turnB}deg)`} out={landB + 4} />
      <Eq x={1350} y={300} start={landB + 10} size={56} tex={'2\\times3^{5}=486'} />
      <A x={1350} y={420} start={landB + 20}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex={'486\\div12'} size={60} />
          <Strike x={0} y={34} w={230} start={landB + 28} />
        </div>
      </A>
      <Chip x={1350} y={540} start={landB + 36} color={RED} size={46}>only one 2</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={360} y={200} w={1200} start={c(0, 0.5)} border={PUR} size={76}>less than 500</Card>
      <Card x={360} y={350} w={1200} start={c(0, 0.82)} border={PUR} size={76}>divisible by 18</Card>
      <Card x={360} y={500} w={1200} start={c(1, 0.1)} border={GRN} size={76}>exactly 12 positive divisors</Card>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={150} w={1000} start={4} border={PUR} size={60}>less than 500</Card>
    <Card x={120} y={290} w={1000} start={6} border={PUR} size={60}>divisible by 18</Card>
    <Card x={120} y={430} w={1000} start={8} border={GRN} size={60}>exactly 12 positive divisors</Card>
    <Countdown scene={scene} seconds={5} x={1480} y={540} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const P = [5, 7, 11, 13, 17, 19, 23];
  const outA = c(3, 0);
  return (
    <>
      <Eq x={200} y={135} start={c(0, 0.3)} out={outA} size={70} tex={'18=2\\times3^{2}'} />
      <DivGrid cols={2} rows={3} x={260} y={400} colHdr={c(0, 0.5)} rowHdr={c(0, 0.5)} start={c(0, 0.55)} out={outA} outline={{ cols: 2, rows: 3, start: c(0, 0.9) }} />
      <Chip x={620} y={440} start={c(0, 0.9)} out={outA} color={AMB} size={50}>6 divisors</Chip>
      <Mk x={900} y={150} start={c(1, 0.45)} out={outA} tex={'18\\times23=414'} />
      <Mk x={900} y={250} start={c(1, 0.8)} out={outA} ok={false} tex={'18\\times29=522'} />
      {P.map((p, i) => (
        <Chip key={p} x={960 + i * 120} y={420} start={c(2, 0.1 + 0.1 * i)} out={outA} color={PUR} size={50}>{p}</Chip>
      ))}
      <Chip x={960} y={520} start={c(2, 0.85)} out={outA} color={PUR} size={56}>7 numbers</Chip>
      {[[4, 3, '72'], [3, 4, '108'], [2, 6, '2\\times3^{5}=486']].map(([cl, rw, lab], i) => {
        const s = c(3, 0.2 + 0.25 * i);
        const x = [160, 660, 1160][i];
        return (
          <div key={i}>
            <DivGrid cols={cl as number} rows={rw as number} x={x} y={230} box={64} gap={8} vals={false} start={s} out={c(4, 0)} outline={{ cols: 2, rows: 3, start: s + 10 }} />
            <Eq x={x - 20} y={690} start={s + 12} out={c(4, 0)} size={56} tex={lab as string} />
          </div>
        );
      })}
      <Chip x={1500} y={230} start={c(3, 0.9)} out={c(4, 0)} color={GRN} size={50}>3 numbers</Chip>
      <Eq x={640} y={330} start={c(4, 0.25)} size={150} tex={'7+3=10'} color={OK} />
      <Chime start={c(4, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DivGrid cols={3} rows={2} x={300} y={360} colHdr={4} rowHdr={8} start={6} outline={{ cols: 3, rows: 2, start: 16 }} />
      <Arrow x={700} y={410} len={300} color={PUR} start={c(0, 0.3)} />
      <Card x={1040} y={365} w={720} start={c(0, 0.4)} border={PUR} size={46}>a copy for a new prime</Card>
      <Arrow x={700} y={560} len={300} color={GRN} start={c(0, 0.65)} />
      <Card x={1040} y={515} w={720} start={c(0, 0.75)} border={GRN} size={46}>more rows or columns</Card>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-grid': SolGrid,
  'sol1-new': SolNew,
  'sol1-primes': SolPrimes,
  'sol1-flat': SolFlat,
  'sol1-total': SolTotal,
  'sol2-split': Split,
  'sol2-fit': Fit,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Count Them All?", the solid 3 x 2 divisor grid of 12 and six dashed "?" boxes. No answer.
const TB = 120, TG = 12;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count', 'Them', <span key="a" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 396, height: 600 }}>
      {range(2).flatMap((j) => range(3).map((i) => (
        <div key={`a${i}${j}`} style={{ position: 'absolute', left: i * (TB + TG), top: j * (TB + TG), width: TB, height: TB, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, fontFamily: NUNITO }}>{2 ** i * 3 ** j}</div>
      )))}
      <div style={{ position: 'absolute', left: -12, top: -12, width: gw(3, TB, TG) + 24, height: gw(2, TB, TG) + 24, boxSizing: 'border-box', border: `10px solid ${AMB}`, borderRadius: 34 }} />
      {range(2).flatMap((j) => range(3).map((i) => (
        <div key={`b${i}${j}`} style={{ position: 'absolute', left: i * (TB + TG), top: 340 + j * (TB + TG), width: TB, height: TB, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${PUR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: PUR, fontFamily: NUNITO }}>?</div>
      )))}
    </div>
  </ThumbFrame>
);

export type { Scene };
