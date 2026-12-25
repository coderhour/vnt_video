import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Badge, Box, Card, ChoiceRow, G, GREY, Hl, L, Link, P, PairChip, StripRow, T, TICK, TX, YBOT, YTOP, g, p, vis } from './parts';

const TOP7 = [2, 4, 1, 2, 4, 1, 2, 4, 1, 2, 4, 1];
const BOT7 = [3, 2, 6, 4, 5, 1, 3, 2, 6, 4, 5, 1];
const TOP5 = [2, 4, 3, 1, 2, 4, 3, 1, 2, 4, 3, 1];
const BOT5 = [3, 4, 2, 1, 3, 4, 2, 1, 3, 4, 2, 1];
const OR = '#f59f0a', BL = '#3c83f6', PK = '#e0529c';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Card x={510} y={190} w={800} start={-12} color={G} align="center"><Tex tex={`${g('2^5')}+${p('3')}`} size={120} /></Card>
    <Card x={1410} y={190} w={800} start={-12} color={P} align="center"><Tex tex={`${g('2^3')}+${p('3^3')}`} size={120} /></Card>
    <T x={510} y={410} start={L(scene, 0, 0.12)} tex={`${g('32')}+${p('3')}`} size={72} color={GREY} align="center" w={800} />
    <T x={1410} y={410} start={L(scene, 0, 0.55)} tex={`${g('8')}+${p('27')}`} size={72} color={GREY} align="center" w={800} />
    <Box x={510} y={530} w={800} align="center" start={L(scene, 0, 0.28)} style={{ fontSize: 130, fontWeight: 900, color: C.ink }}>= 35</Box>
    <Box x={1410} y={530} w={800} align="center" start={L(scene, 0, 0.72)} style={{ fontSize: 130, fontWeight: 900, color: C.ink }}>= 35</Box>
  </>
);

// ============================================================ question
const QCard: React.FC<{ y: number; size: number; hl?: number[] }> = ({ y, size, hl }) => {
  const h = hl ?? [-1, -1, -1, -1, -1, -1];
  return (
    <Card x={110} y={y} w={1700} start={-12} color={C.line} size={size}>
      How many ordered pairs of integers <Tex tex="(m,\,n)" size={size + 4} /> with{' '}
      <Hl a={h[0]} b={h[1]}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={`1\\le ${g('m')}\\le 60`} size={size + 4} /></span> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex={`1\\le ${p('n')}\\le 60`} size={size + 4} /></span></Hl> have the property that{' '}
      <Hl a={h[2]} b={h[3]}><Tex tex={`${g('2^m')}+${p('3^n')}`} size={size + 4} /></Hl> is <Hl a={h[4]} b={h[5]}>divisible by 35</Hl>?
    </Card>
  );
};
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} size={56} hl={[L(scene, 1, 0), L(scene, 2, 0), L(scene, 0, 0.5), L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0)]} />
    <ChoiceRow x={130} y={570} dx={300} start={(i) => L(scene, 4, 0.05 + i * 0.19)} />
  </>
);

// ============================================================ asked
const Wheel: React.FC<{ color: string; base: string; x: number; settle: number; val: number; k: number }> = ({ color, base, x, settle, val, k }) => {
  const f = useCurrentFrame();
  const n = f >= settle ? val : 1 + ((Math.floor(f / 2) * 7 + k * 23) % 60);
  return (
    <div style={{ position: 'absolute', left: x, top: 190, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{ fontSize: 200, fontWeight: 900, color, lineHeight: 1 }}>{base}</span>
      <div style={{ marginTop: -10, minWidth: 150, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: C.ink }}>{n}</div>
    </div>
  );
};
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 0, 0.8);
  const end0 = L(scene, 1, 0);
  return (
    <>
      {f < end0 + 6 && (
        <div style={{ opacity: (1 - ease(f, end0, 8)) * ease(f, 0, 10) }}>
          <Wheel base="2" color={G} x={320} settle={s0} val={5} k={0} />
          <div style={{ position: 'absolute', left: 840, top: 190, fontSize: 170, fontWeight: 900, lineHeight: 1 }}>+</div>
          <Wheel base="3" color={P} x={1000} settle={L(scene, 0, 0.92)} val={1} k={1} />
          <Box x={320} y={420} start={L(scene, 0, 0.3)} style={{ fontSize: 46, fontWeight: 800, color: GREY }}>one exponent for each, from 1 to 60</Box>
        </div>
      )}
      <Card x={510} y={200} w={800} start={L(scene, 1, 0.25)} end={L(scene, 2, 0)} color={G} align="center">
        <Tex tex={`(${g('5')},\\,${p('1')})`} size={84} />
        <div><Tex tex={`${g('2^5')}+${p('3^1')}`} size={104} /></div>
      </Card>
      <Card x={1410} y={200} w={800} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} color={P} align="center">
        <Tex tex={`(${g('1')},\\,${p('5')})`} size={84} />
        <div><Tex tex={`${g('2^1')}+${p('3^5')}`} size={104} /></div>
      </Card>
      <Box x={960} y={580} w={1500} align="center" start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} style={{ fontSize: 50, fontWeight: 800, color: GREY }}>two different ordered pairs</Box>
      <DotSquare start={L(scene, 2, 0.05)} />
      <T x={800} y={390} start={L(scene, 2, 0.5)} tex={`${g('60')}\\times${p('60')}=3{,}600`} size={110} />
      <Box x={800} y={560} start={L(scene, 2, 0.8)} style={{ fontSize: 50, fontWeight: 800, color: GREY }}>pairs to check?</Box>
    </>
  );
};
const DotSquare: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <defs>
        <pattern id="dots" width={8} height={8} patternUnits="userSpaceOnUse"><circle cx={4} cy={4} r={2.4} fill={C.violet} /></pattern>
      </defs>
      <rect x={200} y={190} width={480} height={480} fill="url(#dots)" stroke={C.violet} strokeWidth={4} />
      <text x={440} y={165} textAnchor="middle" fontSize={44} fontWeight={800} fill={G}>60 values of m</text>
      <text x={160} y={430} textAnchor="middle" fontSize={44} fontWeight={800} fill={P} transform="rotate(-90 160 430)">60 values of n</text>
    </svg>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} size={50} />
    <ChoiceRow x={110} y={440} dx={235} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-seven
export const SolSeven: SceneComponent = ({ scene }) => {
  const sp = L(scene, 1, 0.5);
  const topAt = (i: number) => (i === 1 ? L(scene, 2, 0.15) : i === 2 ? L(scene, 2, 0.4) : i === 3 ? L(scene, 2, 0.72) : L(scene, 2, 0.88) + (i - 4) * 3);
  const bt = [0.3, 0.45, 0.58, 0.7, 0.82, 0.92];
  const botAt = (i: number) => (i <= 6 ? L(scene, 3, bt[i - 1]) : L(scene, 4, 0.0) + (i - 7) * 3);
  const work = ['3\\times3=9\\to2', '2\\times3=6', '6\\times3=18\\to4', '4\\times3=12\\to5', '5\\times3=15\\to1'];
  const odd = [1, 3, 5];
  const ringAt = (i: number): number | undefined => {
    const k = odd.indexOf(i);
    if (k >= 0) return L(scene, 5, 0.45 + k * 0.15);
    const k2 = [7, 9, 11].indexOf(i);
    return k2 >= 0 ? L(scene, 5, 0.9) + k2 * 4 : undefined;
  };
  // top ring at the linked spots (spot 2, 3, 1), matching the link colours
  const topRing: Record<number, [number, string]> = { 2: [L(scene, 7, 0.1), OR], 3: [L(scene, 7, 0.4), BL], 1: [L(scene, 7, 0.7), PK] };
  return (
    <>
      <T x={950} y={120} start={L(scene, 0, 0.15)} tex={`35=5\\times7`} size={64} />
      <Badge x={330} y={118} n={7} start={L(scene, 0, 0.55)} lit={L(scene, 1, 0.05)} />
      <Badge x={700} y={118} n={5} start={L(scene, 0, 0.7)} dim={L(scene, 1, 0.05)} />
      <T x={1400} y={128} start={L(scene, 1, 0.6)} tex={g('2,\\,4,\\,8,\\,16,\\dots')} size={46} />
      <StripRow y={YTOP} color={G} vals={TOP7} cyc={3} label={g('2^m')} shell={L(scene, 1, 0.1)} spotAt={sp} spots="above" at={topAt} ring={(i) => topRing[i]} />
      <StripRow y={YBOT} color={P} vals={BOT7} cyc={6} label={p('3^n')} shell={L(scene, 1, 0.1)} spotAt={sp} spots="below" at={botAt}
        ring={(i) => { const a = ringAt(i); return a === undefined ? undefined : [a, P]; }}
        fade={(i) => (i % 2 === 0 ? L(scene, 6, 0.1) : undefined)} />
      <T x={TX(1) - 40} y={410} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} tex={`${g('4\\times2=8\\to1')}`} size={48} />
      {work.map((w, k) => (
        <T key={k} x={290 + (k % 3) * 430} y={k < 3 ? 668 : 740} start={botAt(k + 2)} end={L(scene, 4, 0.0)} tex={p(w)} size={44} />
      ))}
      <PairChip x={330} y={720} a={2} b={5} start={L(scene, 4, 0.3)} end={L(scene, 6, 0)} />
      <PairChip x={780} y={720} a={4} b={3} start={L(scene, 4, 0.55)} end={L(scene, 6, 0)} />
      <PairChip x={1230} y={720} a={1} b={6} start={L(scene, 4, 0.8)} end={L(scene, 6, 0)} />
      <Card x={330} y={700} w={640} start={L(scene, 6, 0.4)} color={P} size={50}>
        <Tex tex={p('n')} size={54} /> is odd: 30 values
      </Card>
      <Link b={1} t={2} color={OR} start={L(scene, 7, 0.1)} />
      <Link b={3} t={3} color={BL} start={L(scene, 7, 0.4)} bow={110} />
      <Link b={5} t={1} color={PK} start={L(scene, 7, 0.7)} />
      <Box x={1040} y={715} start={L(scene, 7, 0.8)} style={{ fontSize: 50, fontWeight: 900, color: C.violet, background: '#fff', border: `5px solid ${C.violet}`, borderRadius: 999, padding: '6px 30px' }}>1 spot out of 3</Box>
    </>
  );
};

// ============================================================ sol1-five
export const SolFive: SceneComponent = ({ scene }) => {
  const tt = [0.3, 0.45, 0.6, 0.75];
  const at = (line: number) => (i: number) => (i <= 4 ? L(scene, line, tt[i - 1]) : L(scene, line, 0.9) + (i - 5) * 3);
  const topRing: Record<number, [number, string]> = { 1: [L(scene, 4, 0.1), OR], 3: [L(scene, 4, 0.4), BL] };
  return (
    <>
      <Badge x={330} y={118} n={7} start={-12} dim={0} />
      <Badge x={700} y={118} n={5} start={-12} lit={0} />
      <StripRow y={YTOP} color={G} vals={TOP5} cyc={4} label={g('2^m')} shell={-12} spotAt={-12} spots="above" at={at(0)} ring={(i) => topRing[i]} />
      <StripRow y={YBOT} color={P} vals={BOT5} cyc={4} label={p('3^n')} shell={-12} spotAt={-12} spots="below" at={at(1)}
        ring={(i) => (i === 1 ? [L(scene, 2, 0.4), P] : i === 3 ? [L(scene, 2, 0.7), P] : undefined)}
        fade={(i) => (i % 2 === 0 ? L(scene, 2, 0.1) : undefined)} />
      <PairChip x={330} y={720} a={3} b={2} start={L(scene, 3, 0.4)} />
      <PairChip x={780} y={720} a={2} b={3} start={L(scene, 3, 0.8)} />
      <Link b={1} t={1} color={OR} start={L(scene, 4, 0.1)} bow={-110} />
      <Link b={3} t={3} color={BL} start={L(scene, 4, 0.4)} bow={110} />
      <Box x={1230} y={740} start={L(scene, 4, 0.6)} style={{ fontSize: 50, fontWeight: 900, color: C.violet, background: '#fff', border: `5px solid ${C.violet}`, borderRadius: 999, padding: '6px 30px' }}>1 spot out of 4</Box>
    </>
  );
};

// ============================================================ sol1-count
const TCX = 620, TCY = 270, TW = 160, TH = 110;
const cellOf = (m: number) => [(m - 1) % 3, (m - 1) % 4];
const Table: React.FC<{ start: number; end: number; nums: (m: number) => number; hi: number }> = ({ start, end, nums, hi }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: TCX, top: TCY - 120, width: 4 * TW, textAlign: 'center', fontSize: 40, fontWeight: 800, color: GREY }}>spot in the 5-cycle</div>
      {[1, 2, 3, 4].map((c) => <div key={c} style={{ position: 'absolute', left: TCX + (c - 1) * TW, top: TCY - 70, width: TW, textAlign: 'center', fontSize: 46, fontWeight: 800, color: GREY }}>{c}</div>)}
      {[1, 2, 3].map((r) => <div key={r} style={{ position: 'absolute', left: TCX - 70, top: TCY + (r - 1) * TH + 28, width: 60, textAlign: 'center', fontSize: 46, fontWeight: 800, color: GREY }}>{r}</div>)}
      <div style={{ position: 'absolute', left: 60, top: TCY + 340, width: 500, textAlign: 'right', fontSize: 40, fontWeight: 800, color: GREY }}>spot in the 7-cycle ↑</div>
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
        <div key={`${r}${c}`} style={{ position: 'absolute', left: TCX + c * TW, top: TCY + r * TH, width: TW, height: TH, boxSizing: 'border-box', border: `4px solid ${C.line}`, background: '#fff' }} />
      )))}
      {Array.from({ length: 12 }, (_, k) => k + 1).map((m) => {
        const [r, c] = cellOf(m);
        const a = nums(m);
        const v = ease(f, a, 10);
        if (v <= 0) return null;
        return (
          <div key={m} style={{ position: 'absolute', left: TCX + c * TW, top: TCY + r * TH - (1 - v) * 50, width: TW, height: TH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: C.ink, opacity: v }}>{m}</div>
        );
      })}
      {f >= hi && (() => { const [r, c] = cellOf(5); return <div style={{ position: 'absolute', left: TCX + c * TW, top: TCY + r * TH, width: TW, height: TH, boxSizing: 'border-box', border: `8px solid ${OR}`, background: 'rgba(245,159,10,0.18)', borderRadius: 14 }} />; })()}
    </div>
  );
};
const LineSixty: React.FC<{ s: number; marks: number[]; markAt: (k: number) => number; x0?: number; y: number; unit: number; seg: number; cnt: number }> = ({ s, marks, markAt, x0 = 210, y, unit, seg, cnt }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {Array.from({ length: cnt }, (_, k) => {
        const o = vis(f, s + k * 4);
        return (
          <g key={k} opacity={o}>
            <rect x={x0 + k * seg * unit + 3} y={y - 36} width={seg * unit - 6} height={72} rx={14} fill={k % 2 ? 'rgba(123,97,255,0.10)' : 'rgba(12,194,129,0.14)'} stroke={k % 2 ? P : G} strokeWidth={4} />
            <text x={x0 + (k + 0.5) * seg * unit} y={y + 82} textAnchor="middle" fontSize={44} fontWeight={800} fill={GREY}>{seg}</text>
          </g>
        );
      })}
      {marks.map((m, k) => {
        const a = markAt(k);
        const sc = pop(f, a, 30);
        if (sc <= 0) return null;
        const x = x0 + (m - 0.5) * unit;
        return (
          <g key={m} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={16} fill={OR} stroke="#fff" strokeWidth={4} />
            <text y={-52} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{m}</text>
          </g>
        );
      })}
    </svg>
  );
};
export const SolCount: SceneComponent = ({ scene }) => {
  const nums = (m: number) => L(scene, 2, 0.3 + 0.055 * (m - 1));
  return (
    <>
      <T x={90} y={110} start={-12} end={L(scene, 2, 0)} tex={`${p('n')}=1`} size={72} />
      <StripRow y={300} color="#5b6b8c" vals={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]} cyc={12} label={'\\div 7'} shell={-12} end={L(scene, 2, 0)} at={() => -12}
        ring={(i) => ([2, 5, 8, 11].indexOf(i) >= 0 ? [L(scene, 0, 0.55 + 0.13 * [2, 5, 8, 11].indexOf(i)), G, ...(i === 5 ? [L(scene, 1, 0.8), OR] : [])] as [number, string] : undefined)} />
      <StripRow y={480} color="#5b6b8c" vals={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]} cyc={12} label={'\\div 5'} shell={L(scene, 1, 0.05)} end={L(scene, 2, 0)} at={() => -12}
        ring={(i) => ([1, 5, 9].indexOf(i) >= 0 ? [L(scene, 1, 0.25 + 0.2 * [1, 5, 9].indexOf(i)), G, ...(i === 5 ? [L(scene, 1, 0.8), OR] : [])] as [number, string] : undefined)} />
      <T x={330} y={600} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} tex={`${g('2^5')}+${p('3^1')}=32+3=35\\ \\checkmark`} size={72} />
      <Table start={L(scene, 2, 0.02)} end={L(scene, 4, 0)} nums={nums} hi={L(scene, 3, 0.1)} />
      <Box x={1340} y={380} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)} style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>3 × 4 = 12 boxes</Box>
      <LineSixty s={L(scene, 4, 0.05)} marks={[5, 17, 29, 41, 53]} markAt={(k) => L(scene, 4, 0.45 + 0.1 * k)} y={400} unit={25} seg={12} cnt={5} />
      <T x={960} y={560} w={1500} align="center" start={L(scene, 5, 0.12)} tex={`${p('30')}\\times${g('5')}=150`} size={100} />
      <ChoiceRow x={330} y={740} dx={235} start={(i) => L(scene, 5, 0.25 + i * 0.03)} green={L(scene, 5, 0.97)} chimeAt={L(scene, 5, 0.97)} />
    </>
  );
};
