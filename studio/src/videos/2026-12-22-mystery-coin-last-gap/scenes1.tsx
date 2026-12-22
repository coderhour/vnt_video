import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { COIN7, Card, ChoicePills, Chip, Coin, GAP, GAPTXT, L, Lbl, Mk, NEVER, OK, PURPLE, QuestionCard, RED, Svg, TICK, payable } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 560, w = 150, y0 = 400, h = 140;
  const nums = range(8).map((i) => 50 + i);
  const greenAt = (n: number) => L(scene, 0, 0.12 + (n - 54) * 0.17);
  const red = ease(f, L(scene, 1, 0.1), 14);
  return (
    <>
      <Coin x={270} y={330} r={100} color={COIN7} label="7¢" start={4} />
      <Coin x={270} y={600} r={100} color={PURPLE} label="10¢" start={14} />
      <Svg>
        {nums.map((n, i) => {
          const g = n >= 54 ? ease(f, greenAt(n), 12) : 0;
          const is53 = n === 53;
          return (
            <g key={n}>
              <rect x={x0 + i * w + 4} y={y0} width={w - 8} height={h} rx={16} fill={is53 ? GAP : '#fff'} stroke="#d7dbe6" strokeWidth={4} />
              {g > 0 && <rect x={x0 + i * w + 4} y={y0} width={w - 8} height={h} rx={16} fill="rgba(33,196,93,0.25)" stroke={OK} strokeWidth={6} opacity={g} />}
              {is53 && red > 0 && <rect x={x0 + i * w + 4} y={y0} width={w - 8} height={h} rx={16} fill="none" stroke={RED} strokeWidth={9} opacity={red} />}
              <text x={x0 + i * w + w / 2} y={y0 + 94} textAnchor="middle" fontSize={64} fontWeight={900} fill={g > 0.5 ? '#13994a' : is53 ? '#777' : '#555'}>{n}</text>
              {g > 0.3 && <path d={`M${x0 + i * w + w - 44} ${y0 + 30} l8 9 l16 -18`} stroke={OK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={g} />}
            </g>
          );
        })}
      </Svg>
      <Lbl x={x0 + 8 * w + 6} y={y0 + 28} start={L(scene, 0, 0.7)} color={OK} size={72} w={100}>…</Lbl>
      <Chip x={900} y={600} start={L(scene, 0, 0.72)} end={L(scene, 1, 0.02)} color={OK} size={52}>→ every amount</Chip>
      <Mk x={x0 + 3 * w + w / 2 - 36} y={y0 - 100} ok={false} start={L(scene, 1, 0.15)} size={72} />
      <Chip x={x0 + 3 * w - 130} y={y0 + h + 40} start={L(scene, 1, 0.3)} color={RED} size={52} solid>53¢: impossible</Chip>
    </>
  );
};

// ============================================================ question / hello / asked / try1
export const CoinPair: React.FC<{ x: number; y: number; start: number; a?: string; q?: boolean }> = ({ x, y, start, a = '7¢', q = true }) => (
  <>
    <Coin x={x} y={y} r={70} color={COIN7} label={a} start={start} />
    <Coin x={x + 190} y={y} r={70} color={PURPLE} label="b¢" start={start + 5} />
    {q && <Lbl x={x + 190} y={y + 78} start={start + 12} color={PURPLE} size={56} w={140} align="center">?</Lbl>}
  </>
);

export const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1760} size={52} hl={[L(scene, 0, 0.55), L(scene, 1, 0.1), L(scene, 1, 0.55), L(scene, 2, 0.2)]} />
    <CoinPair x={230} y={520} start={6} />
    <ChoicePills x={600} y={620} start={(i) => L(scene, 3, 0.18 + i * 0.14)} />
  </>
);

export const Hello: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1760} size={52} />
    <CoinPair x={230} y={520} start={-999} />
    <ChoicePills x={600} y={620} start={() => 0} always />
    <Chip x={1450} y={500} start={L(scene, 0, 0.1)} color={PURPLE} size={64} solid>Hi!</Chip>
  </>
);

export const Asked: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1760} size={50} hl={[L(scene, 0, 0.1), NEVER, L(scene, 0, 0.5), NEVER]} />
    <Chip x={120} y={450} start={L(scene, 0, 0.72)} color={RED} size={52}>largest gap ∈ [100, 110]</Chip>
    <Chip x={120} y={580} start={L(scene, 1, 0.1)} color={COIN7} size={52}>any number of each coin</Chip>
    <Chip x={120} y={710} start={L(scene, 1, 0.5)} color={PURPLE} size={52} solid>find every b, then ADD</Chip>
    <CoinPair x={1300} y={520} start={-999} />
  </>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1240} size={44} />
    <CoinPair x={180} y={540} start={-999} />
    <ChoicePills x={100} y={700} start={() => 0} always size={46} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ grid (0..69 in rows of seven)
export const GX = 120, GY = 160, CW = 104, CH = 68;
export const gx = (c: number) => GX + c * CW;
export const gy = (r: number) => GY + r * CH;
type Ring = { n: number; at: number; end?: number; color: string; w?: number };
export const Grid: React.FC<{
  show: number; numAt: (r: number) => number; greenAt?: (n: number) => number; greyAt?: (n: number) => number;
  tintAt?: (n: number) => number; rings?: Ring[]; redAt?: number; tint?: string;
}> = ({ show, numAt, greenAt, greyAt, tintAt, rings = [], redAt, tint = 'rgba(123,97,255,0.16)' }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {range(70).map((n) => {
        const r = Math.floor(n / 7), c = n % 7;
        const o = ease(f, show + r * 5, 10);
        if (o <= 0) return null;
        const g = greenAt ? ease(f, greenAt(n), 12) : 0;
        const gr = greyAt ? ease(f, greyAt(n), 12) : 0;
        const t = tintAt ? ease(f, tintAt(n), 12) : 0;
        const no = ease(f, numAt(r), 10);
        const x = gx(c) + 3, y = gy(r) + 3;
        return (
          <g key={n} opacity={o}>
            <rect x={x} y={y} width={CW - 6} height={CH - 6} rx={10} fill={gr > 0 ? GAP : '#fff'} stroke={gr > 0 ? '#cdd1dc' : '#d7dbe6'} strokeWidth={3} />
            {t > 0 && <rect x={x} y={y} width={CW - 6} height={CH - 6} rx={10} fill={tint} opacity={t} />}
            {g > 0 && <rect x={x} y={y} width={CW - 6} height={CH - 6} rx={10} fill="rgba(33,196,93,0.25)" stroke={OK} strokeWidth={5} opacity={g} />}
            <text x={gx(c) + CW / 2} y={gy(r) + 50} textAnchor="middle" fontSize={48} fontWeight={800} fill={g > 0.5 ? '#13994a' : gr > 0.5 ? GAPTXT : '#555'} opacity={no}>{n}</text>
          </g>
        );
      })}
      {rings.map((rg) => {
        const p = ease(f, rg.at, 10) * (rg.end === undefined ? 1 : 1 - ease(f, rg.end, 8));
        if (p <= 0) return null;
        const r = Math.floor(rg.n / 7), c = rg.n % 7;
        return <rect key={rg.n} x={gx(c) - 1} y={gy(r) - 1} width={CW + 2} height={CH + 2} rx={14} fill="none" stroke={rg.color} strokeWidth={rg.w ?? 7} opacity={p} />;
      })}
      {redAt !== undefined && ease(f, redAt, 12) > 0 && <rect x={gx(4) - 2} y={gy(7) - 2} width={CW + 4} height={CH + 4} rx={14} fill="none" stroke={RED} strokeWidth={10} opacity={ease(f, redAt, 12)} />}
    </Svg>
  );
};

export const COLCOL = ['#3c83f6', '#f59f0a', '#e0529c', '#0891b2', '#7b61ff', '#64748b', '#a16207'];
export const ColChips: React.FC<{ show: number; glow?: number }> = ({ show, glow }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : ease(f, glow, 14);
  return (
    <>
      {range(7).map((c) => {
        const pl = g * (0.5 + 0.5 * Math.sin((f - glow! + c * 6) / 7));
        return (
          <div key={c} style={{ position: 'absolute', left: gx(c) + 8, top: 118, width: CW - 16, height: 40, borderRadius: 999, background: g > 0 ? COLCOL[c] : '#fff', border: `4px solid ${g > 0 ? COLCOL[c] : '#c9cedb'}`, color: g > 0 ? '#fff' : '#555', fontSize: 34, fontWeight: 900, textAlign: 'center', lineHeight: '34px', opacity: o, boxShadow: g > 0 ? `0 0 ${10 + 18 * pl}px ${COLCOL[c]}aa` : undefined }}>{c}</div>
        );
      })}
    </>
  );
};

/** Down arrow in the left margin of column c, from the centre of row r1 to row r2. */
export const MarginArrow: React.FC<{ c: number; r1: number; r2: number; start: number; end?: number; color: string }> = ({ c, r1, r2, start, end, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  const x = gx(c) + 15, y1 = gy(r1) + 40, y2 = y1 + (gy(r2) - gy(r1)) * ease(f, start, 18);
  return (
    <Svg o={o}>
      <line x1={x} y1={y1} x2={x} y2={y2 - 12} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${x - 11} ${y2 - 20} L${x} ${y2} L${x + 11} ${y2 - 20} Z`} fill={color} />
    </Svg>
  );
};

export const Sol1Grid: SceneComponent = ({ scene }) => (
  <>
    <ColChips show={L(scene, 0, 0.3)} glow={L(scene, 2, 0.15)} />
    <Grid show={L(scene, 0, 0.1)} numAt={(r) => L(scene, 1, 0.05) + r * 11}
      rings={[{ n: 10, at: L(scene, 3, 0.25), color: PURPLE }, { n: 17, at: L(scene, 3, 0.5), color: PURPLE }]}
      tintAt={(n) => (n % 7 === 3 && n >= 10 ? L(scene, 4, 0.15) + (Math.floor(n / 7) - 1) * 6 : NEVER)} />
    <Coin x={1070} y={300} r={80} color={COIN7} label="7¢" start={L(scene, 0, 0.3)} />
    <Coin x={1300} y={300} r={80} color={PURPLE} label="10¢" start={L(scene, 0, 0.45)} />
    <Lbl x={940} y={400} start={L(scene, 0, 0.6)} size={46} color={C.muted} w={900}>amounts 0 to 69, rows of seven</Lbl>
    <Lbl x={940} y={120} start={L(scene, 2, 0.2)} size={44} color={C.muted} w={900}>column = remainder ÷ 7</Lbl>
    <Lbl x={940} y={480} start={L(scene, 2, 0.45)} size={56} color={PURPLE} w={900}>same column, same remainder</Lbl>
    <MarginArrow c={3} r1={1} r2={2} start={L(scene, 3, 0.3)} end={L(scene, 4, 0.1)} color={PURPLE} />
    <Chip x={940} y={580} start={L(scene, 3, 0.35)} color={PURPLE} size={56}>10 → 17 : +7¢</Chip>
    <MarginArrow c={3} r1={1} r2={9} start={L(scene, 4, 0.1)} color={PURPLE} />
    <Chip x={940} y={700} start={L(scene, 4, 0.25)} color={PURPLE} size={52} solid>everything below 10 ↓</Chip>
  </>
);

// ============================================================ sol1-open
const OPEN: Record<number, { amt: number; at: (s: any) => number }> = {
  0: { amt: 0, at: (s) => L(s, 0, 0.2) },
  3: { amt: 10, at: (s) => L(s, 2, 0.1) },
  6: { amt: 20, at: (s) => L(s, 2, 0.55) },
  2: { amt: 30, at: (s) => L(s, 3, 0.1) },
  5: { amt: 40, at: (s) => L(s, 3, 0.4) },
  1: { amt: 50, at: (s) => L(s, 3, 0.7) },
  4: { amt: 60, at: (s) => L(s, 4, 0.1) },
};
const ORDER = [0, 3, 6, 2, 5, 1, 4];
export const Sol1Open: SceneComponent = ({ scene }) => {
  const greenAt = (n: number) => {
    const c = n % 7, o = OPEN[c];
    return n >= o.amt ? o.at(scene) + (Math.floor(n / 7) - Math.floor(o.amt / 7)) * 5 : NEVER;
  };
  const finalGreen = (n: number) => n >= OPEN[n % 7].amt;
  const greyAt = (n: number) => (finalGreen(n) ? NEVER : n % 7 === 4 ? L(scene, 5, 0.15) + Math.floor(n / 7) * 7 : L(scene, 6, 0.1));
  const rings = [
    ...ORDER.slice(1).map((c) => ({ n: OPEN[c].amt, at: OPEN[c].at(scene), end: OPEN[c].at(scene) + 50, color: PURPLE })),
    { n: 46, at: L(scene, 5, 0.55), end: L(scene, 6, 0.2), color: C.ink },
    { n: 53, at: L(scene, 5, 0.75), end: L(scene, 6, 0.2), color: C.ink },
  ];
  return (
    <>
      <ColChips show={-999} />
      <Grid show={-999} numAt={() => -999} greenAt={greenAt} greyAt={greyAt} rings={rings} redAt={L(scene, 6, 0.25)} />
      <Coin x={1070} y={330} r={80} color={COIN7} label="7¢" start={-999} end={L(scene, 2, 0.05)} />
      <Coin x={1300} y={330} r={80} color={PURPLE} label="10¢" start={-999} end={L(scene, 2, 0.05)} pulse={L(scene, 1, 0.6)} />
      <MarginArrow c={0} r1={0} r2={1} start={L(scene, 1, 0.25)} end={L(scene, 2, 0.05)} color={COIN7} />
      <MarginArrow c={0} r1={1} r2={2} start={L(scene, 1, 0.4)} end={L(scene, 2, 0.05)} color={COIN7} />
      <Lbl x={940} y={480} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.05)} size={56} color={COIN7} w={900}>+7 stays in its column</Lbl>
      <Lbl x={940} y={580} start={L(scene, 1, 0.55)} end={L(scene, 2, 0.05)} size={52} color={PURPLE} w={900}>new column? use 10¢ coins</Lbl>
      {ORDER.map((c, i) => (
        <Lbl key={c} x={960} y={150 + i * 78} start={OPEN[c].at(scene) + 4} size={48} color={i === 0 ? OK : PURPLE} w={900}>
          {i === 0 ? '0 coins = 0 → column 0' : `${i} × 10 = ${i * 10} → column ${c}`}
        </Lbl>
      ))}
      <Lbl x={940} y={720} start={L(scene, 5, 0.2)} end={L(scene, 6, 0.05)} size={50} color={GAPTXT} w={900}>column 4 above 60: all gaps</Lbl>
      <Lbl x={940} y={720} start={L(scene, 6, 0.3)} size={56} color={RED} w={900}>60 − 7 = 53 = last gap</Lbl>
      <Lbl x={940} y={790} start={L(scene, 6, 0.55)} size={46} color={OK} w={900}>54 to 69: every cell green ✓</Lbl>
    </>
  );
};
void payable; void Card;
