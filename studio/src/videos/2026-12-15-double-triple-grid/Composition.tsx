import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-double-triple-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const GREY = '#c3c9d6';
const BIG = 1e9;
const win = (f: number, a: number, b: number, d = 8) => ease(f, a, d) * (1 - ease(f, b - d, d));

// ---------- the grid ----------
const POS: Record<number, [number, number]> = { 1: [300, 300], 2: [480, 300], 4: [660, 300], 8: [840, 300], 3: [300, 480], 6: [480, 480], 12: [660, 480], 9: [300, 660] };
const NUMS = [1, 2, 4, 8, 3, 6, 12, 9];
const BARS: [number, number][] = [[1, 2], [2, 4], [4, 8], [3, 6], [6, 12], [1, 3], [2, 6], [4, 12], [3, 9]];
const barCol = (i: number) => (i < 5 ? C.primary : C.violet);
const R = 62;

type CS = { op?: number; fill?: string; out?: number; fade?: number; free?: boolean; ring?: string; sc?: number };
type BS = { p?: number; color?: string; op?: number; w?: number; dash?: boolean };

const GridFig: React.FC<{ cell?: (n: number) => CS; bar?: (i: number) => BS; x2?: number; x3?: number; diag?: number }> = ({ cell = (): CS => ({}), bar = (): BS => ({}), x2, x3, diag }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {BARS.map(([a, b], i) => {
        const s = bar(i);
        const p = s.p ?? 1;
        if (p <= 0) return null;
        const [ax, ay] = POS[a];
        const [bx, by] = POS[b];
        const len = Math.hypot(bx - ax, by - ay);
        const ux = (bx - ax) / len;
        const uy = (by - ay) / len;
        const g = R + 6;
        const X1 = ax + ux * g;
        const Y1 = ay + uy * g;
        const X2 = bx - ux * g;
        const Y2 = by - uy * g;
        const ca = cell(a);
        const cb = cell(b);
        const dim = (ca.out ?? 0) > 0.5 || (cb.out ?? 0) > 0.5 || (ca.fade ?? 0) > 0.5 || (cb.fade ?? 0) > 0.5 ? 0.18 : 1;
        return (
          <line key={i} x1={X1} y1={Y1} x2={X1 + (X2 - X1) * p} y2={Y1 + (Y2 - Y1) * p} stroke={s.color ?? barCol(i)} strokeWidth={s.w ?? 16} strokeLinecap="round" strokeDasharray={s.dash ? '4 22' : undefined} opacity={(s.op ?? 1) * dim} />
        );
      })}
      {diag !== undefined && (
        <line x1={480 - 44} y1={300 + 44} x2={300 + 44} y2={480 - 44} stroke={C.green} strokeWidth={10} strokeLinecap="round" strokeDasharray="16 14" opacity={ease(f, diag, 10)} />
      )}
      {NUMS.map((n) => {
        const s = cell(n);
        const op = s.op ?? 1;
        if (op <= 0) return null;
        const [x, y] = POS[n];
        const out = s.out ?? 0;
        const fade = s.fade ?? 0;
        return (
          <g key={n} opacity={op * (1 - 0.7 * fade)} transform={`translate(${x} ${y}) scale(${s.sc ?? 1})`}>
            {s.ring && <circle r={R + 12} fill="none" stroke={s.ring} strokeWidth={7} />}
            <circle r={R} fill={s.fill ?? (out > 0.5 ? '#e4e7ee' : C.card)} stroke={s.fill ?? (s.free ? C.violet : out > 0.5 ? GREY : C.ink)} strokeWidth={5} strokeDasharray={s.free ? '12 10' : undefined} />
            <text fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={s.fill ? '#fff' : out > 0.5 ? C.muted : C.ink} textAnchor="middle" dominantBaseline="central">
              {n}
            </text>
            {out > 0 && (
              <g stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={out}>
                <line x1={-36} y1={-36} x2={36} y2={36} />
                <line x1={36} y1={-36} x2={-36} y2={36} />
              </g>
            )}
          </g>
        );
      })}
      {x2 !== undefined && (
        <text x={570} y={200} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.primary} textAnchor="middle" opacity={ease(f, x2, 10)}>
          ×2 →
        </text>
      )}
      {x3 !== undefined && (
        <text x={150} y={480} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.violet} textAnchor="middle" dominantBaseline="central" opacity={ease(f, x3, 10)}>
          ×3 ↓
        </text>
      )}
    </svg>
  );
};

// ---------- small helpers ----------
const Rw: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = BIG, children }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: (u.opacity as number) * (1 - ease(f, end, 10)), transform: u.transform }}>{children}</div>;
};
const Ctr: React.FC<{ y: number; start: number; end?: number; children: React.ReactNode }> = ({ y, start, end = BIG, children }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: (u.opacity as number) * (1 - ease(f, end, 10)), transform: u.transform }}>{children}</div>;
};
const View: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string }> = ({ x, y, w, h, start, end = BIG, border }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box', opacity: ease(f, start, 10) * (1 - ease(f, end, 10)) }} />;
};
const Circ: React.FC<{ x: number; y: number; n: string; r?: number; start: number }> = ({ x, y, n, r = 48, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: C.card, border: `5px solid ${C.ink}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...fadeUp(f, start) }}>
      {n}
    </div>
  );
};
const HBar: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string }> = ({ x1, x2, y, start, color = C.primary }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x1, top: y - 8, width: (x2 - x1) * ease(f, start, 12), height: 16, borderRadius: 8, background: color }} />;
};

const VALS = ['587', '588', '696', '960', '4096'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: number; hi?: number; hiAt?: number }> = ({ x, y, size, start, hi, hiAt = BIG }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {VALS.map((v, i) => {
        const h = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), background: h ? C.green : C.card, color: h ? '#fff' : C.ink, borderRadius: 20, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: h ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; m?: [number, number, number] }> = ({ x, y, w, size, m = [BIG, BIG, BIG] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box' }}>
    How many subsets of <Tex tex={T`\{1,2,3,\ldots,12\}`} size={size} />, <Mark on={m[2]}>including the empty set</Mark>, have no element that is{' '}
    <Mark on={m[0]}>exactly <Tex tex="2" size={size} /> times</Mark> or <Mark on={m[1]}>exactly <Tex tex="3" size={size} /> times</Mark> another element?
  </div>
);

// ---------- tally chips (solution 2, variant) ----------
const SLOTW = 296;
const CH = 134;
const chipX = (slot: number) => 985 + slot * SLOTW;
const Chip: React.FC<{ slot: number; span?: number; y: number; label: string; val?: string; tLabel: number; tVal?: number; end?: number }> = ({ slot, span = 1, y, label, val, tLabel, tVal = BIG, end = BIG }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, tLabel, 10);
  return (
    <div style={{ position: 'absolute', left: chipX(slot), top: y, width: SLOTW * span - 10, height: CH, boxSizing: 'border-box', background: C.card, borderRadius: 22, border: `4px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', textAlign: 'center', opacity: (u.opacity as number) * (1 - ease(f, end, 10)), transform: u.transform }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1, paddingTop: 6 }}>{label}</div>
      <div style={{ opacity: ease(f, tVal, 8), height: 60 }}>{val && <Tex tex={val} size={48} color={C.ink} />}</div>
    </div>
  );
};
const Arr: React.FC<{ from: [number, number, number?]; to: [number, number, number?]; start: number; end?: number }> = ({ from, to, start, end = BIG }) => {
  const f = useCurrentFrame();
  const x1 = chipX(from[0]) + ((SLOTW * (from[2] ?? 1)) - 10) / 2;
  const y1 = from[1] + CH;
  const x2 = chipX(to[0]) + ((SLOTW * (to[2] ?? 1)) - 10) / 2;
  const y2 = to[1] - 4;
  const a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end, 10)) }} width={1920} height={1080}>
      <line x1={x1} y1={y1 + 2} x2={x2 - Math.cos(a) * 6} y2={y2 - Math.sin(a) * 6} stroke={C.primary} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${x2} ${y2} L ${x2 - 16 * Math.cos(a - 0.5)} ${y2 - 16 * Math.sin(a - 0.5)} M ${x2} ${y2} L ${x2 - 16 * Math.cos(a + 0.5)} ${y2 - 16 * Math.sin(a + 0.5)}`} stroke={C.primary} strokeWidth={5} strokeLinecap="round" fill="none" />
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cell = (n: number): CS => {
    const k = NUMS.indexOf(n);
    const q = Math.max(0, Math.min(1, (f - (6 + k * 11)) / 16));
    return { sc: 1 + 0.16 * Math.sin(Math.PI * q) };
  };
  const hb = (i: number): BS => ({ p: ease(f, L(1) + i * 10, 14) });
  const vb = (i: number): BS => ({ p: ease(f, L(1) + 60 + (i - 5) * 10, 14) });
  return (
    <>
      <GridFig cell={cell} bar={(i) => (i < 5 ? hb(i) : vb(i))} x2={L(1)} x3={L(1) + 58} />
      <Rw x={1010} y={400} start={4}>
        <Tex tex={T`\{1,2,3,\ldots,12\}`} size={84} />
      </Rw>
      <Rw x={1010} y={520} start={14}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>a grid is hiding inside</div>
      </Rw>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, ...{} }}>
        <QCard x={110} y={140} w={1700} size={58} m={[L(1, 0.38), L(1, 0.62), L(2, 0.02)]} />
        <ChoiceRow x={330} y={600} size={58} start={L(2, 0.35)} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: { y: number; pair: string; tex: string; i: number }[] = [
    { y: 170, pair: '4 & 8', tex: T`8=2\times4`, i: 1 },
    { y: 360, pair: '3 & 9', tex: T`9=3\times3`, i: 2 },
  ];
  return (
    <>
      {rows.map((r) => (
        <div key={r.y}>
          <Card x={150} y={r.y} w={1620} h={160} start={L(r.i)} />
          <Rw x={200} y={r.y + 38} start={L(r.i)}>
            <span style={{ fontSize: 72, fontWeight: 900 }}>{r.pair}</span>
          </Rw>
          <Rw x={600} y={r.y + 44} start={L(r.i, 0.3)}>
            <Tex tex={r.tex} size={64} />
          </Rw>
          <div style={{ position: 'absolute', left: 1280, top: r.y + 38 }}>
            <Pill x={0} y={0} color={C.red} style={{ opacity: ease(useCurrentFrame(), L(r.i, 0.55), 8), position: 'relative' }}>
              banned
            </Pill>
          </div>
        </div>
      ))}
      <Card x={150} y={550} w={1620} h={160} start={L(3)} />
      <Rw x={200} y={588} start={L(3)}>
        <span style={{ fontSize: 72, fontWeight: 900 }}>2 &amp; 3</span>
      </Rw>
      <Check x={560} y={590} start={L(3, 0.3)}>
        <span style={{ color: C.primary }}>fine</span>
        <span style={{ color: C.muted, fontSize: 44, marginLeft: 10 }}>
          neither <Tex tex={T`\times2`} size={50} /> nor <Tex tex={T`\times3`} size={50} /> of the other
        </span>
      </Check>
    </>
  );
};

const makePause = (second: boolean): SceneComponent => ({ scene }) => (
  <>
    {second ? (
      <div style={{ position: 'absolute', left: 110, top: 220, width: 1100, background: C.card, borderRadius: 28, padding: '36px 44px', fontSize: 58, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box' }}>
        Same rules, but for <Tex tex={T`\{1,2,\ldots,10\}`} size={58} />. How many subsets? The empty set counts.
      </div>
    ) : (
      <>
        <QCard x={80} y={180} w={1150} size={46} />
        <ChoiceRow x={80} y={600} size={40} start={0} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const appear: Record<number, number> = { 1: L(0, 0.0), 2: L(0, 0.3), 4: L(0, 0.55), 8: L(0, 0.8), 3: L(1, 0.1), 9: L(1, 0.3), 6: L(1, 0.58), 12: L(1, 0.8) };
  const cell = (n: number): CS => ({ op: ease(f, appear[n], 8), sc: 1 + 0.1 * Math.sin(Math.PI * Math.max(0, Math.min(1, (f - appear[n]) / 14))) });
  const barStart: Record<number, number> = { 0: appear[2] + 2, 1: appear[4] + 2, 2: appear[8] + 2, 5: appear[3] + 2, 8: appear[9] + 2, 3: appear[6] + 2, 4: appear[12] + 2, 6: L(2, 0.28), 7: L(2, 0.62) };
  const flash = L(3, 0.12);
  const red = f >= flash && f < flash + 50;
  const bar = (i: number): BS => ({ p: ease(f, barStart[i], 14), color: red ? C.red : undefined, w: red ? 22 : 16 });
  return (
    <>
      <GridFig cell={cell} bar={bar} x2={L(0)} x3={L(1)} diag={L(3, 0.45)} />
      <Rw x={1010} y={230} start={L(1, 0.55)}><Tex tex={T`3\times2=6`} size={64} /></Rw>
      <Rw x={1010} y={330} start={L(1, 0.78)}><Tex tex={T`6\times2=12`} size={64} /></Rw>
      <Rw x={1010} y={450} start={L(2, 0.28)}><Tex tex={T`2\times3=6`} size={64} /></Rw>
      <Rw x={1010} y={550} start={L(2, 0.62)}><Tex tex={T`4\times3=12`} size={64} /></Rw>
      <Rw x={1010} y={670} start={L(3, 0.1)}>
        <span style={{ fontSize: 52, fontWeight: 900, color: C.ink }}>all banned pairs touch</span>
      </Rw>
      <Check x={1010} y={770} start={L(3, 0.55)}>
        <span style={{ color: C.primary }}>2 &amp; 3: diagonal, fine</span>
      </Check>
    </>
  );
};

const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <GridFig />
      <div style={{ position: 'absolute', left: 740, top: 560, opacity: ease(f, L(0, 0.1), 10) * (1 - ease(f, L(3, 0.2), 10)) }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative' }}>? ways</Pill>
      </div>
      <Card x={1000} y={175} w={880} h={245} start={L(0)} />
      <Circ x={1090} y={260} n="5" start={L(0)} />
      <Circ x={1250} y={260} n="10" start={L(0, 0.05)} />
      <HBar x1={1142} x2={1196} y={260} start={L(0, 0.1)} />
      <Rw x={1340} y={195} start={L(0, 0.15)}><Tex tex={T`10=2\times5`} size={52} /></Rw>
      <Rw x={1340} y={255} start={L(0, 0.55)}><Tex tex={T`5\times3=15>12`} size={52} /></Rw>
      <Rw x={1030} y={335} start={L(2)}><Tex tex={T`\{\ \},\{5\},\{10\}\to3`} size={52} color={C.green} /></Rw>
      <Card x={1000} y={435} w={880} h={150} start={L(1, 0.25)} />
      <Circ x={1090} y={510} n="7" start={L(1, 0.25)} />
      <Rw x={1200} y={442} start={L(1, 0.3)}><Tex tex={T`7\times2=14>12`} size={52} /></Rw>
      <Rw x={1200} y={510} start={L(2, 0.4)}><Tex tex="7:2" size={52} color={C.green} /></Rw>
      <Card x={1000} y={600} w={880} h={150} start={L(1, 0.55)} />
      <Circ x={1090} y={675} n="11" start={L(1, 0.55)} />
      <Rw x={1200} y={607} start={L(1, 0.6)}><Tex tex={T`11\times2=22>12`} size={52} /></Rw>
      <Rw x={1200} y={675} start={L(2, 0.7)}><Tex tex="11:2" size={52} color={C.green} /></Rw>
      <Rw x={110} y={770} start={L(1, 0.65)} end={L(3, 0.15)}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>nothing doubles or triples to 7 or 11</span>
      </Rw>
      <Rw x={110} y={770} start={L(3, 0.25)}><Tex tex={T`\text{answer}=\text{grid}\times3\times2\times2=\text{grid}\times12`} size={54} /></Rw>
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cell = (n: number): CS => {
    const inn = f >= L(1);
    if (n === 6) return inn ? { fill: C.green } : { ring: C.amber, sc: 1 + 0.06 * Math.sin(f / 6) };
    if (n === 2 || n === 3 || n === 12) return { out: ease(f, L(1) + (n === 2 ? 22 : n === 3 ? 38 : 54), 10) };
    if (n === 1 || n === 9) return f >= L(2) + (n === 1 ? 60 : 95) ? { free: true } : {};
    if ((n === 4 || n === 8) && f >= L(2) + 10) return { ring: C.amber };
    return {};
  };
  const bar = (i: number): BS => (i === 2 && f >= L(2) + 10 ? { color: C.amber, w: 26 } : {});
  return (
    <>
      <GridFig cell={cell} bar={bar} />
      <Rw x={1000} y={215} start={L(0, 0.3)}>
        <Tex tex={T`6\text{ in}\ \mid\ 6\text{ out}`} size={64} />
      </Rw>
      <Rw x={1000} y={305} start={L(1, 0.4)}><Tex tex={T`\text{cross out }2,\,3,\,12`} size={56} /></Rw>
      <Rw x={1000} y={395} start={L(2, 0.35)}><Tex tex={T`\text{left: }1,\,4,\,8,\,9`} size={56} /></Rw>
      <Rw x={1000} y={485} start={L(3, 0.05)}><Tex tex={T`1:\ 2`} size={56} /></Rw>
      <Rw x={1000} y={565} start={L(3, 0.27)}><Tex tex={T`9:\ 2`} size={56} /></Rw>
      <Rw x={1000} y={645} start={L(3, 0.5)}><Tex tex={T`\{4,8\}:\ \{\ \},\{4\},\{8\}\to3`} size={56} /></Rw>
      <Rw x={1000} y={735} start={L(3, 0.8)}><Tex tex={T`2\times2\times3=12`} size={62} color={C.green} /></Rw>
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cell = (n: number): CS => {
    const i = [0, 1, 2, 3, 4, 5, 6].filter((k) => f >= L(k)).pop() ?? 0;
    if (n === 6) return { fade: 1 };
    if (n === 4) return i === 0 ? { ring: C.amber, sc: 1 + 0.06 * Math.sin(f / 6) } : i <= 2 ? { fill: C.green } : { fade: 1 };
    const xo = (d: number) => ease(f, L(1) + d, 10) * (1 - ease(f, L(3), 6));
    if (n === 2) {
      if (i <= 2) return { out: xo(25) };
      return i >= 4 ? { ring: C.amber } : {};
    }
    if (n === 8 || n === 12) return i <= 2 ? { out: xo(n === 8 ? 40 : 55) } : { free: true };
    if (n === 1 || n === 3 || n === 9) return i === 2 || i >= 4 ? { ring: C.amber } : {};
    return {};
  };
  const bar = (i: number): BS => {
    const k = [0, 1, 2, 3, 4, 5, 6].filter((j) => f >= L(j)).pop() ?? 0;
    if (k === 2 && (i === 5 || i === 8)) return { color: C.amber, w: 26 };
    if (k >= 4 && (i === 0 || i === 5 || i === 8)) return { color: C.amber, w: 26 };
    return {};
  };
  return (
    <>
      <GridFig cell={cell} bar={bar} />
      <Rw x={1000} y={215} start={L(0, 0.2)} end={L(3)}>
        <Tex tex={T`\text{6 is out: }4\text{ in}\ \mid\ 4\text{ out}`} size={56} />
      </Rw>
      <Rw x={1000} y={300} start={L(1, 0.5)} end={L(3)}><Tex tex={T`\text{cross out }2,\,8,\,12`} size={56} /></Rw>
      <Rw x={1000} y={390} start={L(2, 0.5)} end={L(3)}><Tex tex={T`\{\},\{1\},\{3\},\{9\},\{1,9\}\to5`} size={52} color={C.green} /></Rw>
      <Rw x={1000} y={215} start={L(3, 0.1)}><Tex tex={T`4\text{ out}`} size={64} /></Rw>
      <Rw x={1000} y={300} start={L(3, 0.3)}><Tex tex={T`8:\ 2`} size={56} /></Rw>
      <Rw x={1000} y={380} start={L(3, 0.65)}><Tex tex={T`12:\ 2`} size={56} /></Rw>
      <Rw x={1000} y={470} start={L(4, 0.55)}><Tex tex={T`\{\},\{2\},\{1\},\{3\},\{9\}\to5`} size={52} /></Rw>
      <Rw x={1000} y={555} start={L(5, 0.2)}><Tex tex={T`\{2,3\},\{2,9\},\{1,9\}\to+3`} size={52} /></Rw>
      <Rw x={1000} y={640} start={L(5, 0.7)}><Tex tex={T`5+3=8`} size={56} color={C.green} /></Rw>
      <Rw x={1000} y={725} start={L(6, 0.4)}><Tex tex={T`8\times2\times2=32`} size={62} color={C.green} /></Rw>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Rw x={330} y={150} start={L(0, 0.04)}><Tex tex={T`6\text{ out}:\ 5+32=37`} size={72} /></Rw>
      <Rw x={330} y={265} start={L(0, 0.47)}><Tex tex={T`6\text{ in}:\ 12`} size={72} /></Rw>
      <Rw x={330} y={380} start={L(0, 0.68)}><Tex tex={T`\text{grid}=37+12=49`} size={80} color={C.green} /></Rw>
      <Rw x={330} y={510} start={L(1, 0.3)}><Tex tex={T`49\times12=588`} size={88} color={C.green} /></Rw>
      <ChoiceRow x={330} y={680} size={56} start={L(1, 0.05)} hi={1} hiAt={L(1, 0.97)} />
      <Answer x={1560} y={470} value="B" start={L(1, 0.97)} chime={CHIME} />
    </>
  );
};

const COLS: { x: number; y1: number; y2: number; a: number; b: number }[] = [
  { x: 300, y1: 300, y2: 660, a: 1, b: 2 },
  { x: 480, y1: 300, y2: 480, a: 2, b: 5 },
  { x: 660, y1: 300, y2: 480, a: 5, b: 7 },
  { x: 840, y1: 300, y2: 300, a: 7, b: 99 },
];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = [200, 365, 530, 695];
  const bar = (i: number): BS => {
    if (i === 6 && f >= L(2, 0.5) && f < L(5)) return { color: C.red, w: 24 };
    if (i === 7 && f >= L(5, 0.2) && f < L(7)) return { color: C.red, w: 24 };
    return {};
  };
  return (
    <>
      <GridFig bar={bar} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {COLS.map((c, k) => {
          const start = L(c.a);
          const act = f >= start && f < L(c.b);
          const o = f < L(0, 0.2) ? 0 : f < start ? 0.35 : act ? 1 : 0.3;
          return (
            <rect key={k} x={c.x - 80} y={c.y1 - 80} width={160} height={c.y2 - c.y1 + 160} rx={30} fill={act ? C.violetSoft : 'none'} stroke={C.violet} strokeWidth={act ? 7 : 5} strokeDasharray={act ? undefined : '14 12'} opacity={o} />
          );
        })}
      </svg>
      {/* row 0: column 1 */}
      <Chip slot={0} y={Y[0]} label="col 1" val="5" tLabel={L(1, 0.05)} tVal={L(1, 0.55)} />
      {/* row 1: column 2 */}
      <Chip slot={0} y={Y[1]} label="neither" val="5" tLabel={L(2, 0.3)} tVal={L(3, 0.15)} />
      <Chip slot={1} y={Y[1]} label="just 2" val="3" tLabel={L(2, 0.5)} tVal={L(3, 0.72)} />
      <Chip slot={2} y={Y[1]} label="just 6" val="4" tLabel={L(2, 0.7)} tVal={L(4, 0.55)} />
      <Arr from={[0, Y[0]]} to={[0, Y[1]]} start={L(3, 0.15)} />
      {/* row 2: column 3 */}
      <Chip slot={0} y={Y[2]} label="neither" val={T`5{+}3{+}4{=}12`} tLabel={L(5, 0.25)} tVal={L(5, 0.72)} />
      <Chip slot={1} y={Y[2]} label="just 4" val={T`5{+}4{=}9`} tLabel={L(5, 0.4)} tVal={L(6, 0.3)} />
      <Chip slot={2} y={Y[2]} label="just 12" val={T`5{+}3{=}8`} tLabel={L(5, 0.55)} tVal={L(6, 0.75)} />
      {[0, 1, 2].map((s) => <Arr key={s} from={[s, Y[1]]} to={[0, Y[2]]} start={L(5, 0.72)} />)}
      {[0, 2].map((s) => <Arr key={s} from={[s, Y[1]]} to={[1, Y[2]]} start={L(6, 0.3)} />)}
      {[0, 1].map((s) => <Arr key={s} from={[s, Y[1]]} to={[2, Y[2]]} start={L(6, 0.75)} />)}
      {/* row 3: column 4 */}
      <Chip slot={0} span={1.5} y={Y[3]} label="no 8" val={T`12{+}9{+}8{=}29`} tLabel={L(7, 0.3)} tVal={L(7, 0.7)} />
      <Chip slot={1.5} span={1.5} y={Y[3]} label="8 in" val={T`12{+}8{=}20`} tLabel={L(8, 0.05)} tVal={L(8, 0.55)} />
      {[0, 1, 2].map((s) => <Arr key={s} from={[s, Y[2]]} to={[0, Y[3], 1.5]} start={L(7, 0.7)} />)}
      {[0, 2].map((s) => <Arr key={s} from={[s, Y[2]]} to={[1.5, Y[3], 1.5]} start={L(8, 0.55)} />)}
      <Rw x={160} y={750} start={L(9, 0.2)} end={L(10, 0.25)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex={T`29+20=49`} size={68} color={C.green} />
          <svg width={60} height={60} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </Rw>
      <Rw x={110} y={750} start={L(10, 0.4)}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.violet, background: C.violetSoft, borderRadius: 20, padding: '8px 24px' }}>bigger grid → keep a running tally</div>
      </Rw>
    </>
  );
};

const RedPill: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = BIG, children }) => (
  <Rw x={x} y={y} start={start} end={end}>
    <Pill x={0} y={0} color={C.red} style={{ position: 'relative' }}>{children}</Pill>
  </Rw>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = scene.frames;
  return (
    <>
      <View a={0} b={L(1) - 4}>
        <Card x={260} y={170} w={1400} h={560} start={0} border={C.red} />
        <RedPill x={780} y={210} start={2}>Choice A · 587</RedPill>
        <Ctr y={350} start={L(0, 0.35)}><Tex tex={T`588-1=587`} size={104} /></Ctr>
        <Ctr y={540} start={L(0, 0.6)}>
          <span style={{ fontSize: 60, fontWeight: 800, color: C.red }}>
            the empty set <Tex tex={T`\{\ \}`} size={64} /> counts!
          </span>
        </Ctr>
      </View>
      <View a={L(1) - 4} b={L(5) + 4}>
        <GridFig bar={(i) => (i === 8 ? { color: C.red, dash: true, w: 18 } : {})} cell={(n) => (n === 9 ? { ring: C.red } : n === 3 ? { ring: C.red } : (n === 1 || n === 6) && f >= L(3, 0.05) ? { out: 1 } : {})} />
        <Card x={980} y={125} w={900} h={690} start={0} border={C.red} />
        <RedPill x={1010} y={150} start={L(1, 0.05)}>Choice C · 696</RedPill>
        <Rw x={1010} y={270} start={L(1, 0.45)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
            <Tex tex={T`9=3\times3`} size={60} />
            <span style={{ fontSize: 44, fontWeight: 900, color: C.red }}>✗ ignored</span>
          </div>
        </Rw>
        <Rw x={1010} y={380} start={L(2, 0.35)}>
          <span style={{ fontSize: 46, fontWeight: 800 }}>
            3 and 9 together: <span style={{ color: C.red }}>9 bad sets</span>
          </span>
        </Rw>
        <Rw x={1010} y={455} start={L(3, 0.35)}><Tex tex={T`4\text{ in}:1\quad 4\text{ out}:2{\cdot}2{\cdot}2{=}8`} size={52} /></Rw>
        <Rw x={1010} y={535} start={L(3, 0.75)}><Tex tex={T`1+8=9`} size={56} color={C.red} /></Rw>
        <Rw x={1010} y={610} start={L(4, 0.1)}><Tex tex={T`49+9=58`} size={56} /></Rw>
        <Rw x={1010} y={685} start={L(4, 0.5)}><Tex tex={T`58\times12=696`} size={64} color={C.red} /></Rw>
      </View>
      <View a={L(5) - 4} b={L(7) + 4}>
        <GridFig bar={(i) => (i >= 5 ? { op: 0 } : {})} cell={(n) => (n === 9 ? { free: true } : {})} />
        <Card x={980} y={125} w={900} h={690} start={0} border={C.red} />
        <RedPill x={1010} y={150} start={L(5, 0.1)}>Choice D · 960</RedPill>
        <Rw x={1010} y={265} start={L(6, 0.12)}><Tex tex={T`1\to2\to4\to8:\ 8`} size={58} /></Rw>
        <Rw x={1010} y={350} start={L(6, 0.26)}><Tex tex={T`3\to6\to12:\ 5`} size={58} /></Rw>
        <Rw x={1010} y={435} start={L(6, 0.4)}><Tex tex={T`5\to10:\ 3`} size={58} /></Rw>
        <Rw x={1010} y={520} start={L(6, 0.55)}><Tex tex={T`7,\,9,\,11:\ 2\times2\times2=8`} size={58} /></Rw>
        <Rw x={1010} y={640} start={L(6, 0.82)}><Tex tex={T`8\times5\times3\times8=960`} size={66} color={C.red} /></Rw>
      </View>
      <View a={L(7) - 4} b={end + 20}>
        <Card x={260} y={170} w={1400} h={560} start={0} border={C.red} />
        <RedPill x={760} y={210} start={L(7, 0.02)}>Choice E · 4096</RedPill>
        <Ctr y={350} start={L(7, 0.3)}><Tex tex={T`2^{12}=4096`} size={110} /></Ctr>
        <Ctr y={560} start={L(7, 0.55)}><span style={{ fontSize: 56, fontWeight: 800, color: C.red }}>every subset, no rule at all</span></Ctr>
      </View>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 220, top: 260, width: 1480, background: C.card, borderRadius: 32, padding: '44px 56px', fontSize: 68, fontWeight: 700, lineHeight: 1.45, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box', ...fadeUp(f, 4) }}>
      Same rules, but for <Tex tex={T`\{1,2,\ldots,10\}`} size={68} />.
      <br />
      How many subsets? <span style={{ color: C.muted, fontSize: 50 }}>(the empty set counts)</span>
    </div>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = [200, 365, 530, 695];
  const o12 = 1 - ease(f, L(0, 0.55), 12);
  const cell = (n: number): CS => (n === 12 ? { op: o12 } : {});
  const bar = (i: number): BS => (i === 4 || i === 7 ? { op: o12 } : {});
  const gone = L(4, 0.02);
  return (
    <>
      <GridFig cell={cell} bar={bar} />
      <Chip slot={0} y={Y[0]} label="col 1" val="5" tLabel={L(1, 0.05)} tVal={L(1, 0.2)} end={gone} />
      <Chip slot={0} y={Y[1]} label="neither" val="5" tLabel={L(1, 0.5)} tVal={L(1, 0.55)} end={gone} />
      <Chip slot={1} y={Y[1]} label="just 2" val="3" tLabel={L(1, 0.5)} tVal={L(1, 0.7)} end={gone} />
      <Chip slot={2} y={Y[1]} label="just 6" val="4" tLabel={L(1, 0.5)} tVal={L(1, 0.85)} end={gone} />
      <Chip slot={0} y={Y[2]} label="no 4" val="12" tLabel={L(2, 0.15)} tVal={L(2, 0.4)} end={gone} />
      <Chip slot={1} y={Y[2]} label="4 in" val={T`5{+}4{=}9`} tLabel={L(2, 0.15)} tVal={L(2, 0.75)} end={gone} />
      {[0, 1, 2].map((s) => <Arr key={s} from={[s, Y[1]]} to={[0, Y[2]]} start={L(2, 0.4)} end={gone} />)}
      {[0, 2].map((s) => <Arr key={s} from={[s, Y[1]]} to={[1, Y[2]]} start={L(2, 0.75)} end={gone} />)}
      <Chip slot={0} y={Y[3]} label="no 8" val={T`12{+}9{=}21`} tLabel={L(3, 0.1)} tVal={L(3, 0.4)} end={gone} />
      <Chip slot={1} y={Y[3]} label="8 in" val="12" tLabel={L(3, 0.1)} tVal={L(3, 0.62)} end={gone} />
      {[0, 1].map((s) => <Arr key={s} from={[s, Y[2]]} to={[0, Y[3]]} start={L(3, 0.4)} end={gone} />)}
      <Arr from={[0, Y[2]]} to={[1, Y[3]]} start={L(3, 0.62)} end={gone} />
      <Rw x={160} y={750} start={L(3, 0.8)}><Tex tex={T`\text{grid}=33`} size={68} color={C.green} /></Rw>
      <Rw x={1000} y={240} start={L(4, 0.05)}><Tex tex={T`5,\,10:\ 3`} size={64} /></Rw>
      <Rw x={1000} y={340} start={L(4, 0.25)}><Tex tex={T`7:\ 2`} size={64} /></Rw>
      <Rw x={1000} y={450} start={L(4, 0.6)}><Tex tex={T`33\times6=198`} size={80} color={C.green} /></Rw>
      <Answer x={1560} y={690} value="198" start={L(4, 0.99)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const steps = [
    { w: 'Group', sub: 'numbers that can clash', c: C.primary },
    { w: 'Count', sub: 'each group alone', c: C.violet },
    { w: 'Multiply', sub: 'the counts', c: C.blue },
  ];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L(2, 0.05), 10) }}>
        {steps.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: 150 + i * 560, top: 230, width: 480, height: 230, borderRadius: 32, background: C.card, border: `6px solid ${s.c}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box', textAlign: 'center', paddingTop: 36, ...fadeUp(f, L(0, 0.1 + i * 0.25)) }}>
            <div style={{ fontSize: 68, fontWeight: 900, color: s.c }}>{s.w}</div>
            <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, marginTop: 10 }}>{s.sub}</div>
          </div>
        ))}
        {[0, 1].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 640 + i * 560, top: 305, fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, L(0, 0.3 + i * 0.25)) }}>→</div>
        ))}
        <div style={{ position: 'absolute', left: 250, top: 560, width: 700, height: 150, borderRadius: 28, background: C.violetSoft, textAlign: 'center', fontSize: 62, fontWeight: 900, color: C.violet, paddingTop: 36, boxSizing: 'border-box', ...fadeUp(f, L(1, 0.15)) }}>split into cases</div>
        <div style={{ position: 'absolute', left: 1000, top: 590, fontSize: 56, fontWeight: 900, color: C.muted, ...fadeUp(f, L(1, 0.3)) }}>or</div>
        <div style={{ position: 'absolute', left: 1120, top: 560, width: 700, height: 150, borderRadius: 28, background: C.primarySoft, textAlign: 'center', fontSize: 62, fontWeight: 900, color: C.primary, paddingTop: 36, boxSizing: 'border-box', ...fadeUp(f, L(1, 0.5)) }}>column tally</div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  grid: GridScene,
  groups: Groups,
  'sol1-six': Six,
  'sol1-four': Four,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'var-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the eight-cell grid with its x2 and x3 bars, no counts, no answer.
export const Thumb: React.FC = () => {
  const px: Record<number, [number, number]> = { 1: [140, 190], 2: [310, 190], 4: [480, 190], 8: [650, 190], 3: [140, 370], 6: [310, 370], 12: [480, 370], 9: [140, 550] };
  const r = 58;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It's <span style={{ color: C.red }}>960</span>?</span>]}>
      <svg viewBox="0 0 720 640" style={{ width: '100%', height: '100%' }}>
        {BARS.map(([a, b], i) => {
          const [ax, ay] = px[a];
          const [bx, by] = px[b];
          const len = Math.hypot(bx - ax, by - ay);
          const ux = (bx - ax) / len;
          const uy = (by - ay) / len;
          return <line key={i} x1={ax + ux * (r + 4)} y1={ay + uy * (r + 4)} x2={bx - ux * (r + 4)} y2={by - uy * (r + 4)} stroke={barCol(i)} strokeWidth={18} strokeLinecap="round" />;
        })}
        {NUMS.map((n) => (
          <g key={n} transform={`translate(${px[n][0]} ${px[n][1]})`}>
            <circle r={r} fill={C.card} stroke={C.ink} strokeWidth={6} />
            <text fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>
          </g>
        ))}
        <text x={395} y={64} fontFamily={NUNITO} fontWeight={900} fontSize={58} fill={C.primary} textAnchor="middle">×2 →</text>
        <text x={50} y={462} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={C.violet} textAnchor="middle" dominantBaseline="central">×3↓</text>
      </svg>
    </ThumbFrame>
  );
};
