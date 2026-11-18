import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ch, F, L, T, clamp01, lerp, type ChipS } from './common';
import { AMB, BLU, Chime, Eq, GRN, Lbl, Mk, Say, Tag, TICK, VIO, pulse } from './parts';
import { Cyl, SLATE } from './solids';

const BLUE = C.blue;
const cl = (c: string, s: string) => `{\\color{${c}}${s}}`;
const tb = (s: string) => cl('#3c83f6', s);
const tv = (s: string) => cl('#0cc281', s);
const tB = (s: string) => cl('#7b61ff', s);

/** Flat sheet → tube geometry, as in the intro. */
const geom = (q: number, tall: boolean, cx: number) => {
  const a = clamp01(q * 2);
  const b = clamp01(q * 2 - 1);
  const flatW = tall ? 288 : 480;
  const flatH = tall ? 480 : 288;
  const w = lerp(lerp(240, flatW, a), tall ? 92 : 152, b);
  return { x: lerp(lerp(300, cx, a), cx, b) - w / 2, y: lerp(300, 740 - flatH, a), w, h: lerp(400, flatH, a), tube: clamp01((q - 0.75) / 0.25) };
};
const TALL = { cx: 760, rx: 46, h: 480 };
const SHORT = { cx: 1050, rx: 76, h: 288 };

const Sheet: React.FC<{ x?: number; y?: number; w?: number; h?: number; o?: number; top?: string; left?: string; topGlow?: number }> = ({ x = 180, y = 300, w = 240, h = 400, o = 1, top, left, topGlow = 0 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} fill="#fff" stroke={SLATE} strokeWidth={4} rx={4} />
    {topGlow > 0 && <line x1={x} x2={x + w} y1={y} y2={y} stroke={BLUE} strokeWidth={6 + 8 * topGlow} strokeLinecap="round" />}
    {top && <Lbl p={[x + w / 2, y - 40]} text={top} size={58} color={topGlow > 0 ? BLUE : C.ink} />}
    {left && <Lbl p={[x - 44, y + h / 2]} text={left} size={58} />}
  </g>
);

const RollFig: React.FC<{ q1: number; q2: number; tallH?: number; shortH?: number; rimTall?: number; rimShort?: number; sheetO?: number; labels?: number }> = ({ q1, q2, tallH = 0, shortH = 0, rimTall = 0, rimShort = 0, sheetO = 0.5, labels = 1 }) => {
  const t = geom(q1, true, TALL.cx);
  const s = geom(q2, false, SHORT.cx);
  return (
    <>
      <Sheet o={sheetO} />
      {[[t, true], [s, false]].map(([g0, tall]) => {
        const g = g0 as ReturnType<typeof geom>;
        const P = tall ? TALL : SHORT;
        const rim = tall ? rimTall : rimShort;
        return (
          <g key={String(tall)}>
            {q1 > 0 && g.tube < 1 && <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="#fff" stroke={SLATE} strokeWidth={4} rx={4} opacity={1 - g.tube} />}
            {g.tube > 0 && <Cyl cx={P.cx} cy={740} rx={P.rx} h={P.h} fill="#fff" topFill="#f1f4f9" o={g.tube} rimColor={rim > 0 ? BLUE : undefined} rimW={5 + 5 * rim} />}
          </g>
        );
      })}
      <g opacity={labels}>
        {tallH > 0 && <Lbl p={[TALL.cx - 130, 500]} text="h = 10" size={50} color={AMB} o={tallH} />}
        {shortH > 0 && <Lbl p={[SHORT.cx + 170, 600]} text="h = 6" size={50} color={AMB} o={shortH} />}
      </g>
    </>
  );
};

const CH3: React.ReactNode[] = [
  '1',
  <Tex key="b" tex="\dfrac{3}{5}" size={54} />,
  <Tex key="c" tex="\dfrac{5}{3}" size={54} />,
  <Tex key="d" tex="\dfrac{25}{9}" size={54} />,
  <Tex key="e" tex="\dfrac{125}{27}" size={54} />,
];

// =====================================================================================
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q1 = F(f, L(scene, 2, 0.08), 45);
  const q2 = F(f, L(scene, 2, 0.45), 45);
  const lab = F(f, L(scene, 1, 0.3));
  const items: ChipS[] = CH3.map((n, i) => ({ node: n, start: i < 3 ? L(scene, 4, 0.2 + i * 0.2) : L(scene, 5, 0.1 + (i - 3) * 0.3) }));
  return (
    <>
      <Stage>
        <Sheet o={f < L(scene, 2, 0) ? 1 : 0.5} top="6" left="10" />
        {q1 > 0 && <RollFig q1={q1} q2={q2} tallH={F(f, L(scene, 2, 0.35))} shortH={F(f, L(scene, 2, 0.75))} rimTall={F(f, L(scene, 2, 0.4))} rimShort={F(f, L(scene, 2, 0.8))} sheetO={0} />}
        <g opacity={lab * 0} />
      </Stage>
      <Tag x={TALL.cx - 150} y={165} start={L(scene, 2, 0.45)} color={BLUE} size={40}>6 around</Tag>
      <Tag x={SHORT.cx - 60} y={335} start={L(scene, 2, 0.85)} color={BLUE} size={40}>10 around</Tag>
      <Eq x={1320} y={300} start={L(scene, 3, 0.15)} size={72} tex="\dfrac{V_\text{short}}{V_\text{tall}} = ?" />
      <Ch f={f} x={900} y={120} items={items} gap={16} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <RollFig q1={1} q2={1} tallH={1} shortH={1} rimTall={0} rimShort={0} sheetO={0.5} />
      </Stage>
      <Ch f={f} x={900} y={120} items={CH3.map((n) => ({ node: n, start: 0 }))} gap={16} />
      <Countdown scene={scene} seconds={5} x={1570} y={730} tick={TICK} label="" />
    </>
  );
};

// =====================================================================================
/** Wrapping figure: tube at cx with sheet beside it. */
const WrapFig: React.FC<{ tall: boolean; f: number; sheetStart: number; wrap: number; rimPulse: number; rq: number; hRim?: number }> = ({ tall, wrap, rimPulse, rq }) => {
  const P = tall ? { rx: 46, h: 480, cx: 330 } : { rx: 76, h: 288, cx: 360 };
  const sw = tall ? 6 : 10;
  const W = tall ? 240 : 320;
  const H = tall ? 400 : 192;
  const sx = tall ? 600 : 480;
  const sy = tall ? 300 : 500;
  const ry = P.rx * 0.3;
  const topY = 740 - P.h;
  return (
    <g>
      <Cyl cx={P.cx} cy={740} rx={P.rx} h={P.h} fill="#fff" topFill="#f1f4f9" rimColor={rimPulse > 0 ? BLUE : undefined} rimW={5 + 6 * rimPulse} />
      {/* radius */}
      <line x1={P.cx} x2={P.cx + P.rx} y1={topY} y2={topY} stroke={BLUE} strokeWidth={7} opacity={rq} strokeLinecap="round" />
      <Lbl p={[P.cx + P.rx * 0.5, topY - 38]} text="r" size={50} color={BLUE} o={rq} />
      <Sheet x={sx} y={sy} w={W} h={H} top={String(sw)} left={tall ? '10' : '6'} topGlow={wrap > 0 ? 1 : 0} />
      {/* blue arc travelling around the rim */}
      {wrap > 0 && <path d={`M ${P.cx - P.rx} ${topY} A ${P.rx} ${ry} 0 0 0 ${P.cx + P.rx} ${topY} A ${P.rx} ${ry} 0 0 0 ${P.cx - P.rx} ${topY}`} fill="none" stroke={BLUE} strokeWidth={11} pathLength={1} strokeDasharray={`${wrap} 2`} strokeLinecap="round" />}
      {wrap > 0 && <path d={`M ${sx + W / 2 - 40} ${sy - 4} Q ${(sx + P.cx) / 2 + 40} ${sy - 150} ${P.cx + P.rx + 18} ${topY - 10}`} fill="none" stroke={BLUE} strokeWidth={6} strokeDasharray="12 9" opacity={Math.min(1, wrap * 4)} />}
    </g>
  );
};

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = 1 - F(f, L(scene, 3, 0), 10);
  const B = 1 - F(f, L(scene, 4, 0), 10);
  const C3 = 1 - F(f, L(scene, 5, 0), 10);
  const pulse1 = pulse(f, L(scene, 1, 0.5), L(scene, 1, 0.9));
  const wrap = ease(f, L(scene, 2, 0.2), 50);
  const rq = F(f, L(scene, 1, 0.55));
  const rim = Math.max(pulse1, wrap > 0 ? 1 : 0);
  const n90 = F(f, L(scene, 5, 0.75));
  return (
    <>
      <Stage>
        <WrapFig tall f={f} sheetStart={0} wrap={wrap} rimPulse={rim} rq={rq} />
      </Stage>
      <Say x={175} y={190} start={L(scene, 1, 0.6)} out={L(scene, 3, 0)} size={52} weight={900} w={400} color={BLUE}>r = ?</Say>
      <div style={{ opacity: A }}>
        <Eq x={900} y={140} start={L(scene, 1, 0.2)} size={72} tex={`${T.V} = \\pi ${T.r}^2 ${T.h}`} />
        <Eq x={900} y={270} start={L(scene, 2, 0.5)} size={72} tex={`${tb('C')} = ${tb('6')}`} />
      </div>
      <div style={{ opacity: B }}>
        <Eq x={900} y={140} start={L(scene, 3, 0.15)} size={64} tex={`2\\pi ${T.r} = ${tb('6')}`} />
        <Eq x={900} y={245} start={L(scene, 3, 0.55)} size={64} tex={`${T.r} = \\dfrac{6}{2\\pi} = ${tb('\\dfrac{3}{\\pi}')}`} />
      </div>
      <div style={{ opacity: C3 }}>
        <Eq x={900} y={140} start={L(scene, 4, 0.15)} size={60} tex={`${tB('B')} = \\pi \\left(${tb('\\dfrac{3}{\\pi}')}\\right)^2 = \\pi \\cdot \\dfrac{9}{\\pi^2}`} />
        <Eq x={900} y={330} start={L(scene, 4, 0.6)} size={60} tex={`${tB('B')} = \\dfrac{\\cancel{\\pi} \\cdot 9}{\\cancel{\\pi} \\cdot \\pi} = ${tB('\\dfrac{9}{\\pi}')}`} />
      </div>
      <Eq x={900} y={140} start={L(scene, 5, 0.1)} size={64} tex={`${tB('B')} = ${tB('\\dfrac{9}{\\pi}')}`} />
      <Eq x={900} y={350} start={L(scene, 5, 0.35)} size={72} tex={`${T.V} = ${tB('\\dfrac{9}{\\pi}')} \\times ${T.h === '' ? '' : tv('')}{\\color{#f59f0a}10} = ${tv('\\dfrac{90}{\\pi}')}`} />
      <div style={{ position: 'absolute', left: 90, top: 420, opacity: n90 }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 30, padding: '4px 30px', boxShadow: '0 12px 30px rgba(12,194,129,0.3)' }}>
          <Tex tex="\dfrac{90}{\pi}" size={64} color="#fff" />
        </div>
      </div>
    </>
  );
};

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = 1 - F(f, L(scene, 4, 0), 10);
  const wrap = ease(f, L(scene, 1, 0.1), 50);
  const rq = F(f, L(scene, 1, 0.5));
  const rev = L(scene, 4, 0.88);
  const strike = F(f, L(scene, 4, 0.45), 14);
  const items: ChipS[] = CH3.map((n, i) => ({ node: n, start: L(scene, 4, 0.05), right: i === 2 ? rev : undefined }));
  const l5 = F(f, L(scene, 5, 0.08), 12);
  const hl1 = F(f, L(scene, 5, 0.45), 12);
  const hl2 = F(f, L(scene, 5, 0.72), 12);
  return (
    <>
      <Stage>
        <WrapFig tall={false} f={f} sheetStart={0} wrap={wrap} rimPulse={wrap > 0 ? 1 : 0} rq={rq} />
      </Stage>
      <div style={{ opacity: r1 }}>
        <div style={{ position: 'absolute', left: 900, top: 110, opacity: F(f, 0, 12) * (1 - F(f, L(scene, 4, 0), 10)) }}>
          <div style={{ background: C.card, borderRadius: 26, padding: '2px 30px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
            <Tex tex={`${tv('V_\\text{tall}')} = ${tv('\\dfrac{90}{\\pi}')}`} size={56} />
          </div>
        </div>
        <Eq x={900} y={275} start={L(scene, 1, 0.15)} size={60} tex={`2\\pi ${T.r} = ${tb('10')}`} />
        <Eq x={900} y={365} start={L(scene, 1, 0.5)} size={60} tex={`${T.r} = \\dfrac{10}{2\\pi} = ${tb('\\dfrac{5}{\\pi}')}`} />
        <Eq x={900} y={510} start={L(scene, 2, 0.2)} size={58} tex={`${tB('B')} = \\pi \\cdot \\dfrac{25}{\\pi^2} = ${tB('\\dfrac{25}{\\pi}')}`} />
        <Eq x={900} y={665} start={L(scene, 3, 0.3)} size={58} tex={`${T.V} = ${tB('\\dfrac{25}{\\pi}')} \\times {\\color{#f59f0a}6} = ${tv('\\dfrac{150}{\\pi}')}`} />
      </div>
      <Ch f={f} x={900} y={120} items={items} gap={16} />
      <div style={{ opacity: F(f, L(scene, 4, 0.1), 10) * (1 - l5) }}>
        <div style={{ position: 'absolute', left: 900, top: 330, opacity: 1 - strike }}><Tex tex={`\\dfrac{150/\\pi}{90/\\pi} = \\dfrac{150}{90} = ${tv('\\dfrac{5}{3}')}`} size={68} /></div>
        <div style={{ position: 'absolute', left: 900, top: 330, opacity: strike }}><Tex tex={`\\dfrac{150/\\cancel{\\pi}}{90/\\cancel{\\pi}} = \\dfrac{150}{90} = ${tv('\\dfrac{5}{3}')}`} size={68} /></div>
      </div>
      <div style={{ opacity: l5 }}>
        <Tag x={150} y={150} start={L(scene, 5, 0.1)} color={C.green} size={48}>holds more</Tag>
        <div style={{ position: 'absolute', left: 900, top: 330 }}>
          <Tex tex={`\\pi ${tb('r')}^{${tb('2')}} {\\color{#f59f0a}h}`} size={130} />
        </div>
        <div style={{ position: 'absolute', left: 900, top: 540, opacity: hl1, display: 'flex', gap: 20 }}>
          <div style={{ background: BLUE, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>wrapping side, squared</div>
        </div>
        <div style={{ position: 'absolute', left: 900, top: 630, opacity: hl2 }}>
          <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', display: 'inline-block' }}>height, once</div>
        </div>
      </div>
      <Chime at={L(scene, 4, 0.97)} />
    </>
  );
};

export const Ex3Wrong: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = (i: number): Partial<ChipS> => ({ dim: [L(scene, 1, 0.3), L(scene, 2, 0.25), undefined, L(scene, 2, 0.6), L(scene, 3, 0.2)][i] });
  const items: ChipS[] = CH3.map((n, i) => ({ node: n, start: -40, ...st(i) })).map((c, i) => (i === 2 ? { ...c, right: undefined } : c));
  const sh = (x: number, y: number, w: number, h: number, t: string, o: number) => (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} fill="#fff" stroke={SLATE} strokeWidth={4} />
      <text x={x + w / 2} y={y + h / 2} fontSize={48} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
  return (
    <>
      <Stage>
        {sh(200, 420, 144, 240, '6×10', F(f, L(scene, 1, 0.1)))}
        {sh(430, 516, 240, 144, '10×6', F(f, L(scene, 1, 0.2)))}
        <text x={387} y={540} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={F(f, L(scene, 1, 0.3))}>=</text>
      </Stage>
      <Eq x={200} y={690} start={L(scene, 1, 0.4)} size={52} tex="6 \times 10 = 10 \times 6" />
      <Eq x={200} y={215} start={L(scene, 3, 0.55)} size={72} tex="\dfrac{6}{10} \ne \dfrac{10}{6}" />
      <Mk x={560} y={245} ok={false} start={L(scene, 3, 0.8)} />
      <Say x={200} y={150} start={L(scene, 3, 0.5)} size={46} weight={800} w={500} color={C.muted}>scaled copy?</Say>
      <Ch f={f} x={900} y={120} items={items} gap={16} />
      <Say x={900} y={290} start={L(scene, 1, 0.45)} size={46} weight={800} w={950}>1: same paper ≠ same volume</Say>
      <Eq x={900} y={370} start={L(scene, 2, 0.3)} size={50} tex="3/5 = 90/150\ \text{(upside down)}" />
      <Eq x={900} y={450} start={L(scene, 2, 0.65)} size={50} tex="25/9 = (25/\pi)/(9/\pi)\ \text{(bases only)}" />
      <Eq x={900} y={530} start={L(scene, 3, 0.25)} size={50} tex="125/27 = (5/3)^3" />
    </>
  );
};
void [Chime, VIO, BLU, Lbl, Mk];
