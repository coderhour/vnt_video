import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, Card, Chip, Choices, GR, Lbl, ON, OK, PU, RED, Svg, TexAt, Trio, TICK, Under, tc, win, NEVER } from './parts';

const L = at;
const rad = (d: number) => (d * Math.PI) / 180;
/** Sector path at (cx, cy), angles a0..a1 in degrees, y up, counterclockwise. */
export const sector = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M ${cx} ${cy} L ${cx + r * Math.cos(rad(a0))} ${cy - r * Math.sin(rad(a0))} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${cx + r * Math.cos(rad(a1))} ${cy - r * Math.sin(rad(a1))} Z`;
const polyD = (ps: [number, number][]) => ps.map((p) => p.join(',')).join(' ');

// ============================================================ intro: bathroom floor, 4.8.8
const S = 130;
const PIT = S * (1 + Math.SQRT2);
const OX = 960 - (PIT - S / 2), OY = 470 - PIT / 2; // P at (960, 470)
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tp = L(scene, 0, 0.05), tsq = L(scene, 0, 0.3), toc = L(scene, 0, 0.55);
  const rest = fadeTo(f, L(scene, 1, 0), 0.08, 14);
  const Ro = S / (2 * Math.sin(Math.PI / 8));
  const oct = (i: number, j: number) => {
    const cx = OX + i * PIT, cy = OY + j * PIT;
    return Array.from({ length: 8 }, (_, k) => [cx + Ro * Math.cos(rad(22.5 + 45 * k)), cy - Ro * Math.sin(rad(22.5 + 45 * k))] as [number, number]);
  };
  const dia = (i: number, j: number) => {
    const cx = OX + (i + 0.5) * PIT, cy = OY + (j + 0.5) * PIT, r = S / Math.SQRT2;
    return [[cx + r, cy], [cx, cy - r], [cx - r, cy], [cx, cy + r]] as [number, number][];
  };
  const idx: number[] = [];
  for (let k = -3; k <= 5; k++) idx.push(k);
  const sqG = ease(f, tsq, 10), o1 = ease(f, toc, 10), o2 = ease(f, toc + 22, 10);
  return (
    <Svg>
      <g opacity={rest}>
        {idx.flatMap((i) => idx.map((j) => (
          <g key={`${i},${j}`}>
            <polygon points={polyD(oct(i, j))} fill="#e8eaf0" stroke="#ced2de" strokeWidth={5} strokeLinejoin="round" />
            <polygon points={polyD(dia(i, j))} fill="#d9f1e6" stroke="#ced2de" strokeWidth={5} strokeLinejoin="round" />
          </g>
        )))}
      </g>
      <polygon points={polyD(dia(0, 0))} fill={GR} fillOpacity={0.35 + 0.4 * sqG} stroke={GR} strokeWidth={8} strokeLinejoin="round" opacity={sqG} />
      <polygon points={polyD(oct(1, 0))} fill={PU} fillOpacity={0.4} stroke={PU} strokeWidth={8} strokeLinejoin="round" opacity={o1} />
      <polygon points={polyD(oct(1, 1))} fill={AM} fillOpacity={0.4} stroke={AM} strokeWidth={8} strokeLinejoin="round" opacity={o2} />
      {f >= tp && <circle cx={960} cy={470} r={16 * (0.6 + 0.4 * ease(f, tp, 8))} fill={C.ink} stroke="#fff" strokeWidth={4} />}
      {f >= L(scene, 1, 0.1) && (
        <text x={1560} y={420} fontSize={260} fontWeight={900} fill={RED} textAnchor="middle" opacity={ease(f, L(scene, 1, 0.1), 12)}>?</text>
      )}
    </Svg>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1150} h={420} start={ON} />
    <Ab x={150} y={160} start={ON} style={{ whiteSpace: 'normal', width: 1050, fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Three regular polygons, with{' '}
      <Under on={L(scene, 0, 0.25)}><i>a</i>, <i>b</i> and <i>c</i> sides</Under>{' '}
      where <Under on={L(scene, 1, 0.05)}><i>a</i> ≤ <i>b</i> ≤ <i>c</i></Under>, fit together around a point with{' '}
      <Under on={L(scene, 0, 0.6)}>no gaps or overlaps</Under>.{' '}
      <Under on={L(scene, 1, 0.45)}>How many such triples (<i>a</i>, <i>b</i>, <i>c</i>) are there?</Under>
    </Ab>
    <Trio ns={[4, 8, 8]} box={[1300, 150, 520, 440]} />
    <Choices x={100} y={600} show={(i) => L(scene, 2, 0.35 + 0.1 * i)} glow={(i) => [L(scene, 2, 0.35 + 0.1 * i), L(scene, 2, 0.35 + 0.1 * (i + 1))]} />
    <Chip x={1560} y={640} start={L(scene, 3, 0.1)} color={GR} align="center">Hi, I&apos;m Vantee.</Chip>
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Trio ns={[4, 8, 8]} box={[80, 140, 760, 680]} ticks={ease(f, L(scene, 0, 0.1), 14) * (1 - 0.0)} arcs={ease(f, L(scene, 0, 0.55), 18)} />
      <Chip x={1330} y={190} start={L(scene, 1, 0.1)} color={GR} size={72}>(4, 8, 8)</Chip>
      <TexAt x={1330} y={310} start={L(scene, 1, 0.3)} tex={String.raw`4\le8\le8`} size={64} align="center" />
      <Ab x={1330} y={450} start={L(scene, 1, 0.5)} align="center" style={{ opacity: 0.6 }}>
        <div style={{ border: `5px dashed ${C.muted}`, borderRadius: 24, padding: '8px 30px', fontSize: 60, fontWeight: 900, color: C.muted, textAlign: 'center' }}>(8, 4, 8)</div>
      </Ab>
      <Lbl x={1330} y={565} start={L(scene, 1, 0.55)} size={40} color={C.muted} align="center">same trio, not a new one</Lbl>
      <Chip x={1330} y={680} start={L(scene, 1, 0.8)} color={PU} solid size={48} align="center">how many triples?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={100} y={150} start={ON} size={50} weight={700} style={{ whiteSpace: 'normal', width: 1100, lineHeight: 1.35 }}>
      Three regular polygons, with <i>a</i>, <i>b</i>, <i>c</i> sides and <span style={{ whiteSpace: 'nowrap' }}><i>a</i> ≤ <i>b</i> ≤ <i>c</i></span>, fit around a point. How many triples <span style={{ whiteSpace: 'nowrap' }}>(<i>a</i>, <i>b</i>, <i>c</i>)?</span>
    </Lbl>
    <Choices x={100} y={380} show={() => ON} />
    <Countdown scene={scene} seconds={5} x={1450} y={540} tick={TICK} />
  </>
);

// ============================================================ solution 1: the corner of a regular polygon
const HC: [number, number] = [560, 430], HR = 280;
const hexV = (k: number): [number, number] => [HC[0] + HR * Math.cos(rad(60 * k)), HC[1] - HR * Math.sin(rad(60 * k))];
export const SolCorner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.45), t1 = L(scene, 1, 0.4);
  const u = Math.max(0, Math.min(6, ((f - t0) / (t1 - t0)) * 6));
  const e = Math.min(5, Math.floor(u));
  const A = hexV(e % 6), B = hexV((e + 1) % 6);
  const frac = u - e;
  const dot: [number, number] = u >= 6 ? hexV(0) : [A[0] + (B[0] - A[0]) * frac, A[1] + (B[1] - A[1]) * frac];
  const Q: [number, number] = [1380, 330];
  const wedges = Array.from({ length: 6 }, (_, k) => {
    // corner V_{k+1}: extension of edge k, turn wedge from heading h_k to h_k+60
    const V = hexV((k + 1) % 6), h = 60 * k + 120;
    const seen = ease(f, t0 + ((k + 1) / 6) * (t1 - t0), 8);
    const slide = ease(f, L(scene, 1, 0.55 + 0.045 * k), 22);
    const cx = V[0] + (Q[0] - V[0]) * slide, cy = V[1] + (Q[1] - V[1]) * slide;
    const a0 = h + (60 * k - h) * slide, r = 70 + 60 * slide;
    return { V, h, seen, slide, cx, cy, a0, r };
  });
  const zoomOn = win(f, L(scene, 3, 0.05));
  const rows = 1 - ease(f, L(scene, 3, 0.0), 10);
  const V3: [number, number] = [1350, 420];
  return (
    <>
      <Svg>
        <polygon points={polyD(Array.from({ length: 6 }, (_, k) => hexV(k)))} fill={`${GR}22`} stroke={GR} strokeWidth={8} strokeLinejoin="round" />
        {/* L0: the inside corner with a ? */}
        <path d={sector(hexV(0)[0], hexV(0)[1], 100, 120, 240)} fill={GR} fillOpacity={0.4} stroke={GR} strokeWidth={4} opacity={ease(f, L(scene, 0, 0.1), 10)} />
        {f >= L(scene, 0, 0.1) && <text x={hexV(0)[0] - 62} y={hexV(0)[1] + 20} fontSize={60} fontWeight={900} fill={GR} textAnchor="middle" opacity={ease(f, L(scene, 0, 0.1), 10) * (1 - ease(f, L(scene, 1, 0.3), 10))}>?</text>}
        {f >= t0 && <circle cx={dot[0]} cy={dot[1]} r={18} fill={C.ink} stroke="#fff" strokeWidth={4} opacity={1 - ease(f, t1 + 4, 6)} />}
        {wedges.map((w, k) => {
          const o = w.seen * (1 - w.slide * 0) ;
          return (
            <g key={k}>
              {w.slide < 0.99 && (
                <line x1={w.V[0]} y1={w.V[1]} x2={w.V[0] + 120 * Math.cos(rad(w.h))} y2={w.V[1] - 120 * Math.sin(rad(w.h))} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" opacity={w.seen * (1 - w.slide)} />
              )}
              <path d={sector(w.cx, w.cy, w.r, w.a0, w.a0 + 60)} fill={PU} fillOpacity={0.5} stroke="#fff" strokeWidth={3} opacity={o * rows} />
            </g>
          );
        })}
        {f >= L(scene, 1, 0.55) && <circle cx={Q[0]} cy={Q[1]} r={130} fill="none" stroke={PU} strokeWidth={6} opacity={ease(f, L(scene, 1, 0.9), 12) * rows} />}
        {/* L3: zoom on one corner */}
        {zoomOn > 0 && (
          <g opacity={zoomOn}>
            <line x1={950} y1={V3[1]} x2={V3[0]} y2={V3[1]} stroke={GR} strokeWidth={8} strokeLinecap="round" />
            <line x1={V3[0]} y1={V3[1]} x2={1760} y2={V3[1]} stroke={C.muted} strokeWidth={6} strokeDasharray="14 12" />
            <line x1={V3[0]} y1={V3[1]} x2={V3[0] + 300 * Math.cos(rad(60))} y2={V3[1] - 300 * Math.sin(rad(60))} stroke={GR} strokeWidth={8} strokeLinecap="round" />
            <path d={sector(V3[0], V3[1], 130, 0, 60)} fill={PU} fillOpacity={0.55} stroke={PU} strokeWidth={4} />
            <path d={sector(V3[0], V3[1], 100, 60, 180)} fill={GR} fillOpacity={0.4} stroke={GR} strokeWidth={4} />
            <circle cx={V3[0]} cy={V3[1]} r={10} fill={C.ink} />
          </g>
        )}
      </Svg>
      <Lbl x={1550} y={330} start={L(scene, 3, 0.1)} size={44} color={PU}>turn</Lbl>
      <Lbl x={1130} y={270} start={L(scene, 3, 0.15)} size={44} color={GR}>corner</Lbl>
      <TexAt x={1380} y={505} start={L(scene, 1, 0.9)} end={L(scene, 3, 0)} tex={String.raw`\text{turn}=\dfrac{1}{6}\text{ of a full turn}`} size={56} align="center" />
      <TexAt x={1380} y={690} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} tex={String.raw`\text{turn}=\dfrac{1}{n}`} size={64} align="center" />
      <TexAt x={1380} y={475} start={L(scene, 3, 0.45)} tex={String.raw`\text{turn}+\text{corner}=\dfrac{1}{2}`} size={56} align="center" />
      <Ab x={1250} y={645} start={L(scene, 4, 0.2)} align="center" style={{ border: `6px solid ${OK}`, background: '#fff', borderRadius: 24, padding: '14px 30px' }}>
        <Tex tex={String.raw`\text{corner}=\dfrac{1}{2}-\dfrac{1}{n}`} size={56} />
      </Ab>
      <Lbl x={1590} y={720} start={L(scene, 4, 0.45)} size={38} color={C.muted}>in full turns</Lbl>
    </>
  );
};

// ============================================================ solution 1: three corners fill a turn
export const SolFit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const num = f >= L(scene, 3, 0.05);
  const g = (c: string, l: string) => tc(c, String.raw`\left(\dfrac{1}{2}-\dfrac{1}{${l}}\right)`);
  return (
    <>
      <Trio ns={[4, 8, 8]} box={[60, 160, 740, 640]} labels={num ? ['4', '8', '8'] : ['a', 'b', 'c']} arcs={ease(f, L(scene, 1, 0.15), 20)} />
      <TexAt x={860} y={140} start={L(scene, 0, 0.1)} end={L(scene, 2, 0)} tex={`${g(GR, 'a')}+${g(PU, 'b')}+${g(AM, 'c')}`} size={48} />
      <TexAt x={860} y={290} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.45)} tex={String.raw`=\dfrac{3}{2}-\dfrac{1}{a}-\dfrac{1}{b}-\dfrac{1}{c}`} size={50} />
      <TexAt x={860} y={140} start={L(scene, 2, 0)} tex={String.raw`\dfrac{3}{2}-\dfrac{1}{a}-\dfrac{1}{b}-\dfrac{1}{c}=1`} size={50} />
      <TexAt x={860} y={290} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} tex={String.raw`=\dfrac{3}{2}-\dfrac{1}{a}-\dfrac{1}{b}-\dfrac{1}{c}=1`} size={50} />
      <TexAt x={860} y={290} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} tex={String.raw`\dfrac{3}{2}-1=\dfrac{1}{2}`} size={50} />
      <Ab x={860} y={435} start={L(scene, 2, 0.7)} style={{ border: `6px solid ${OK}`, background: '#fff', borderRadius: 24, padding: '14px 30px' }}>
        <Tex tex={String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{2}`} size={64} />
      </Ab>
      <TexAt x={860} y={680} start={L(scene, 3, 0.3)} tex={`${tc(GR, String.raw`\dfrac14`)}+${tc(PU, String.raw`\dfrac18`)}+${tc(AM, String.raw`\dfrac18`)}=\\dfrac12`} size={56} />
      <Ab x={1450} y={725} start={L(scene, 3, 0.85)}>
        <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Ab>
    </>
  );
};

// ============================================================ solution 1: the smallest number is at most 6
export const SolLimit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = 300, BW = 1200;
  const parts = [{ w: 0.46, c: GR, t: String.raw`\dfrac{1}{a}` }, { w: 0.32, c: PU, t: String.raw`\dfrac{1}{b}` }, { w: 0.22, c: AM, t: String.raw`\dfrac{1}{c}` }];
  const t0 = L(scene, 0, 0.3), t1 = L(scene, 1, 0.3);
  const k = 1 - ease(f, L(scene, 2, 0), 10);
  let acc = 0;
  const seven = (BW * 2) / 7;
  return (
    <>
      <Ab x={960} y={35} start={ON} align="center"><Tex tex={String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{2}`} size={56} /></Ab>
      <Svg>
        <g opacity={k}>
          {f >= t0 - 20 && <rect x={BX} y={370} width={BW} height={80} rx={14} fill="#fff" stroke={C.ink} strokeWidth={5} opacity={ease(f, t0 - 20, 10)} />}
          {parts.map((p, i) => {
            const x = BX + acc * BW; acc += p.w;
            const o = ease(f, t0 + i * 22, 12);
            return o > 0 ? <rect key={i} x={x} y={370} width={p.w * BW} height={80} rx={14} fill={p.c} fillOpacity={0.45} stroke={p.c} strokeWidth={5} opacity={o} /> : null;
          })}
          {[0, 1, 2].map((i) => {
            const o = ease(f, t1 + i * 20, 12);
            return o > 0 ? <rect key={i} x={BX + i * seven} y={630} width={seven} height={80} rx={14} fill={[GR, PU, AM][i]} fillOpacity={0.45} stroke={[GR, PU, AM][i]} strokeWidth={5} opacity={o} /> : null;
          })}
          {f >= t1 && <rect x={BX} y={630} width={BW} height={80} rx={14} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, t1 - 10, 10)} />}
          {f >= t1 + 70 && <rect x={BX + 3 * seven} y={630} width={BW - 3 * seven} height={80} rx={14} fill={RED} fillOpacity={0.25} stroke={RED} strokeWidth={5} opacity={ease(f, t1 + 70, 12)} />}
        </g>
      </Svg>
      {parts.map((p, i) => <TexAt key={i} x={BX + (i === 0 ? 0.23 : i === 1 ? 0.62 : 0.89) * BW} y={210} start={t0 + i * 22} end={L(scene, 2, 0)} tex={p.t} size={52} color={p.c} align="center" />)}
      <Lbl x={960} y={465} start={t0 + 70} end={t1} size={44} color={C.muted} align="center">a ≤ b ≤ c, so the green piece is the longest</Lbl>
      {[0, 1, 2].map((i) => <TexAt key={i} x={BX + (i + 0.5) * seven} y={485} start={t1 + i * 20} end={L(scene, 2, 0)} tex={String.raw`\dfrac{1}{7}`} size={48} color={[GR, PU, AM][i]} align="center" />)}
      <TexAt x={1680} y={602} start={t1 + 80} end={L(scene, 2, 0)} tex={String.raw`\dfrac{3}{7}<\dfrac{1}{2}`} size={52} color={RED} align="center" />
      {/* L2: which a are possible */}
      <Row2 scene={scene} />
    </>
  );
};
const Row2: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  const x = (i: number) => 220 + i * 150;
  return (
    <>
      {items.map((v, i) => {
        const poly = v >= 3 && v <= 6;
        const bad = v >= 7 || v === 0;
        const t = poly ? L(scene, 2, 0.5 + 0.06 * (v - 3)) : v <= 2 ? L(scene, 2, 0.7) : L(scene, 2, 0.1 + 0.03 * (v === 0 ? 3 : v - 7));
        const o = ease(f, v >= 7 || v === 0 ? L(scene, 2, 0.1) : v <= 2 ? L(scene, 2, 0.7) : L(scene, 2, 0.5 + 0.06 * (v - 3)), 10);
        void t;
        const struck = bad ? ease(f, L(scene, 2, 0.25), 12) : 0;
        return (
          <Ab key={i} x={x(i) + 65} y={460} start={v <= 2 ? L(scene, 2, 0.7) : v >= 7 || v === 0 ? L(scene, 2, 0.1) : L(scene, 2, 0.5 + 0.06 * (v - 3))} align="center" style={{ opacity: v <= 2 ? 0.5 : undefined }}>
            <div style={{ width: 130, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: poly ? GR : '#fff', color: poly ? '#fff' : v <= 2 ? C.muted : RED, border: `5px solid ${poly ? GR : v <= 2 ? C.line : RED}`, position: 'relative', opacity: o > 0 ? 1 : 1 }}>
              {v === 0 ? '…' : v}
              {bad && <div style={{ position: 'absolute', left: -6, top: '50%', width: `${(struck * 100)}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-12deg)' }} />}
            </div>
          </Ab>
        );
      })}
      <Lbl x={360} y={595} start={L(scene, 2, 0.75)} size={38} color={C.muted} align="center" style={{ transform: 'translateX(-50%)' }}>not polygons</Lbl>
      <Lbl x={810} y={595} start={L(scene, 2, 0.95)} size={44} color={GR} align="center">a is 3, 4, 5 or 6</Lbl>
    </>
  );
};
void NEVER;
