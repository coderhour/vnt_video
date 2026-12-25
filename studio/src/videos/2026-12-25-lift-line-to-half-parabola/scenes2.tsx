import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { FigA, HB, HV, Hill, Ring, SX, SY } from './fig';
import { Ab, Card, CHIME, Choices, GR, Hl, Lbl, NEVER, ON, OK, OR, PU, RD, Svg, TexAt, TICK, lerp, tc } from './parts';

const L = at;
const PX = 1010;
const Chk: React.FC = () => <>{String.raw`\textcolor{${OK}}{\checkmark}`}</>;
void Chk;
const ok = String.raw`\textcolor{${OK}}{\checkmark}`;
const bad = String.raw`\textcolor{${RD}}{\times}`;

// ============================================================ solution 2: name the root
export const Sol2Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = f >= L(scene, 2, 0.1);
  const tAt = (n: number, t = 0.1) => L(scene, n, t);
  return (
    <>
      <Ab x={960} y={50} start={ON} align="center">
        <Tex tex={sw ? String.raw`\textcolor{${GR}}{\sqrt{x+3}}=\textcolor{${PU}}{x}+k` : String.raw`\sqrt{x+3}=x+k`} size={80} />
      </Ab>
      <TexAt x={330} y={170} start={tAt(0)} tex={String.raw`t=\sqrt{x+3},\;t\ge0`} size={60} />
      <TexAt x={330} y={270} start={tAt(1, 0.05)} tex={String.raw`t^2=x+3`} size={60} />
      <TexAt x={330} y={370} start={tAt(1, 0.55)} tex={String.raw`x=t^2-3`} size={60} />
      <TexAt x={330} y={470} start={tAt(2, 0.35)} tex={String.raw`\textcolor{${GR}}{t}=\textcolor{${PU}}{t^2-3}+k`} size={60} />
      <TexAt x={330} y={570} start={tAt(3, 0.2)} tex={String.raw`k=3+t-t^2`} size={60} />
      <Ab x={330} y={670} start={tAt(4, 0.1)} style={{ display: 'flex', alignItems: 'flex-start' }}>
        <Tex tex={String.raw`k=3+`} size={60} />
        <div style={{ position: 'relative' }}>
          <Tex tex={String.raw`\textcolor{${OR}}{t(1-t)}`} size={60} />
          <svg width={200} height={70} style={{ position: 'absolute', left: -6, top: 74 }} opacity={ease(f, tAt(4, 0.5), 12)}>
            <path d="M6 6 V28 H190 V6" stroke={OR} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', left: 0, top: 112, width: 200, textAlign: 'center', fontSize: 44, fontWeight: 800, color: OR, opacity: ease(f, tAt(4, 0.5), 12) }}>extra part</div>
        </div>
      </Ab>
    </>
  );
};

// ============================================================ solution 2: the hill
export const Sol2Hill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const H = HB.B;
  const [ox, oy] = H(0, 3), [x1, y1] = H(1, 3), [tx, ty] = H(0.5, 13 / 4);
  const draw = ease(f, L(scene, 2, 0.1), 60);
  const l2 = L(scene, 4, 0.1), l3 = L(scene, 5, 0.1), bandT = L(scene, 6, 0.1);
  let k = 3;
  if (f >= l3) k = lerp(f, 3.2, 2.8, l3, 70);
  else if (f >= l2) k = lerp(f, 3, 3.2, l2, 30);
  const flat = ease(f, l2, 10) * (1 - 0.65 * ease(f, bandT, 10));
  const d = 13 - 4 * k, s = Math.sqrt(Math.max(0, d));
  const roots = d < 0 ? [] : [(1 - s) / 2, (1 + s) / 2];
  const [, fy] = H(0, k);
  const lvl = ease(f, L(scene, 1, 0.2), 10);
  const band = ease(f, bandT, 14);
  return (
    <>
      <Svg>
        <rect x={130} y={160} width={864} height={600} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
        <g stroke={C.muted} strokeWidth={3}>
          <line x1={130} y1={760} x2={994} y2={760} /><line x1={130} y1={160} x2={130} y2={760} />
          <line x1={ox} y1={752} x2={ox} y2={768} /><line x1={x1} y1={752} x2={x1} y2={768} />{f >= L(scene, 2, 0.7) && <line x1={tx} y1={752} x2={tx} y2={768} />}
          <line x1={122} y1={oy} x2={138} y2={oy} />
          <path d="M112 712 L148 700 M112 728 L148 716" />
        </g>
        <g fontSize={44} fontWeight={700} fill={C.muted}>
          <text x={ox} y={812} textAnchor="middle">0</text><text x={x1} y={812} textAnchor="middle">1</text>
          <text x={960} y={806} textAnchor="end" fontStyle="italic">t</text>{f >= L(scene, 2, 0.7) && <text x={tx} y={812} textAnchor="middle" opacity={ease(f, L(scene, 2, 0.7), 10)}>1/2</text>}<text x={152} y={200} fontStyle="italic">k</text>
          <text x={116} y={oy + 15} textAnchor="end">3</text>
          {f >= L(scene, 3, 0.3) && <text x={116} y={ty + 15} textAnchor="end" opacity={ease(f, L(scene, 3, 0.3), 10)}>13/4</text>}
        </g>
        {band > 0 && <rect x={130} y={ty} width={864} height={oy - ty} fill={OK} opacity={0.2 * band} />}
        {lvl > 0 && <g opacity={lvl}><line x1={130} y1={oy} x2={994} y2={oy} stroke={PU} strokeWidth={5} strokeDasharray="14 10" /><text x={980} y={oy - 14} textAnchor="end" fontSize={44} fontWeight={800} fill={PU}>k = 3</text></g>}
        <g clipPath="url(#hb-clip)"><Hill h={HB} draw={draw} dashed={ease(f, L(scene, 2, 0.05), 10)} /></g>
        <defs><clipPath id="hb-clip"><rect x={130} y={160} width={864} height={600} /></clipPath></defs>
        {f >= L(scene, 1, 0.3) && [[ox, oy], [x1, y1]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i ? 11 : 15} fill={GR} stroke="#fff" strokeWidth={3} opacity={ease(f, L(scene, 1, 0.3 + 0.3 * i), 8)} />)}
        {f >= L(scene, 2, 0.3) && <line x1={tx} y1={760} x2={tx} y2={ty} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, L(scene, 2, 0.3), 10) * (1 - 0.5 * ease(f, l2, 10))} />}
        {f >= L(scene, 3, 0.2) && <circle cx={tx} cy={ty} r={13} fill={GR} stroke="#fff" strokeWidth={3} opacity={ease(f, L(scene, 3, 0.2), 8)} />}
        {f >= L(scene, 3, 0.45) && (
          <g opacity={ease(f, L(scene, 3, 0.45), 12)} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round">
            <path d={`M172 ${oy - 4} H152 V${ty + 4} H172`} />
            <text x={186} y={(oy + ty) / 2 + 16} fontSize={52} fontWeight={900} fill={C.ink} stroke="none">1/4</text>
          </g>
        )}
        {flat > 0 && <line x1={130} y1={fy} x2={994} y2={fy} stroke={PU} strokeWidth={7} opacity={flat} />}
        {flat > 0 && roots.map((t, i) => {
          const [x, y] = H(t, k);
          return t >= 0
            ? <circle key={i} cx={x} cy={y} r={11} fill={OR} stroke="#fff" strokeWidth={3} opacity={flat} />
            : <path key={i} d={`M${x - 14} ${y - 14} L${x + 14} ${y + 14} M${x + 14} ${y - 14} L${x - 14} ${y + 14}`} stroke={RD} strokeWidth={8} strokeLinecap="round" />;
        })}
        {flat > 0 && roots.some((t) => t < 0) && f >= l3 + 25 && <text x={H(-0.17, 2.8)[0] + 26} y={H(0, 2.8)[1] + 64} fontSize={48} fontWeight={900} fill={RD} opacity={ease(f, l3 + 25, 10)}>t &lt; 0</text>}
      </Svg>
      <TexAt x={1030} y={100} start={L(scene, 0, 0.2)} tex={String.raw`\text{one }t\ge0\;\leftrightarrow\;\text{one }x=t^2-3`} size={50} />
      <TexAt x={1030} y={190} start={L(scene, 1, 0.3)} tex={String.raw`t=0:\;0\cdot1=0`} size={56} />
      <TexAt x={1030} y={270} start={L(scene, 1, 0.65)} tex={String.raw`t=1:\;1\cdot0=0`} size={56} />
      <TexAt x={1030} y={370} start={L(scene, 3, 0.15)} tex={String.raw`t=\dfrac{1}{2}:\;\dfrac{1}{2}\cdot\dfrac{1}{2}=\dfrac{1}{4}`} size={56} />
      <TexAt x={1030} y={520} start={bandT + 10} tex={String.raw`\dfrac{13}{4}-3=\dfrac{1}{4}\;${ok}`} size={56} color={OK} />
      <Ab x={1030} y={700} w={850} start={L(scene, 7, 0.2)} style={{ whiteSpace: 'normal' }}>
        <div style={{ background: PU, color: '#fff', borderRadius: 40, padding: '10px 36px', fontSize: 42, fontWeight: 900, lineHeight: 1.25 }}>√x and plain x together → name the root</div>
      </Ab>
    </>
  );
};

// ============================================================ common traps
const TCard: React.FC<{ start: number; end?: number; h: number; title: string; tex: string }> = ({ start, end, h, title, tex }) => (
  <>
    <Card x={PX} y={100} w={870} h={h} start={start} end={end} border={RD} />
    <Ab x={PX + 40} y={118} start={start} end={end} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
      <span style={{ fontSize: 52, fontWeight: 900, color: RD }}>{title}</span>
      <Tex tex={tex} size={56} color={RD} />
    </Ab>
  </>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0), c = L(scene, 2, 0), d = L(scene, 3, 0), e = L(scene, 5, 0);
  const barA = [1090, 1790] as const, mid = (barA[0] + barA[1]) / 2, by = 470;
  const g = ease(f, a + 20, 14);
  const touch = ease(f, c + 30, 14);
  return (
    <>
      <Choices x={PX} y={300} show={(i) => L(scene, 0, 0.5 + 0.08 * i)} end={a} />
      {/* A */}
      <TCard start={a} end={c} h={540} title="Choice A" tex={String.raw`\dfrac{1}{8}`} />
      <Svg>
        {f >= a + 10 && f < c + 8 && (
          <g opacity={ease(f, a + 10, 12) * (1 - ease(f, c, 8))}>
            <line x1={barA[0]} y1={by} x2={barA[1]} y2={by} stroke={OK} strokeWidth={22} />
            <circle cx={barA[0]} cy={by} r={20} fill={OK} stroke="#fff" strokeWidth={4} />
            <circle cx={barA[1]} cy={by} r={20} fill="#fff" stroke={OK} strokeWidth={8} />
            <line x1={mid} y1={by - 22} x2={mid} y2={by + 22} stroke={C.ink} strokeWidth={6} />
            <g opacity={g} fill="none" stroke={RD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
              <path d={`M${barA[0]} ${by - 44} V${by - 70} H${mid} V${by - 44}`} />
              <text x={(barA[0] + mid) / 2} y={by - 100} textAnchor="middle" fontSize={56} fontWeight={900} fill={RD} stroke="none">1/8</text>
            </g>
          </g>
        )}
      </Svg>
      <TexAt x={barA[0]} y={by + 40} start={a + 14} end={c} align="center" tex="3" size={52} />
      <TexAt x={mid} y={by + 30} start={a + 14} end={c} align="center" tex={String.raw`\dfrac{25}{8}`} size={52} />
      <TexAt x={barA[1]} y={by + 30} start={a + 14} end={c} align="center" tex={String.raw`\dfrac{13}{4}`} size={52} />
      <Lbl x={PX + 40} y={262} start={a + 40} end={c} size={44} color={C.ink}>only up to the middle of the window</Lbl>
      {/* C */}
      {f >= c - 4 && f < d + 8 && <div style={{ opacity: ease(f, c, 10) * (1 - ease(f, d, 8)) }}>
        <FigA k={13 / 4} dots={1} over={touch > 0 && (
          <g opacity={touch}>
            <line x1={SX(-2.75)} y1={SY(0.5)} x2={SX(0)} y2={SY(0.5)} stroke={RD} strokeWidth={5} strokeDasharray="10 8" />
            <text x={SX(0) + 18} y={SY(0.5) + 16} fontSize={52} fontWeight={900} fill={RD} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={9}>1/2</text>
          </g>
        )} />
      </div>}
      <TCard start={c} end={d} h={400} title="Choice C" tex={String.raw`\dfrac{1}{2}`} />
      <TexAt x={PX + 40} y={260} start={c + 40} end={d} tex={String.raw`y=\dfrac{1}{2}\text{ is a height}`} size={56} />
      <Lbl x={PX + 40} y={390} start={c + 70} end={d} size={48} color={RD}>not a value of k</Lbl>
      {/* D */}
      <TCard start={d} end={e} h={680} title="Choice D" tex={String.raw`\dfrac{3}{4}`} />
      <TexAt x={PX + 40} y={265} start={L(scene, 3, 0.35)} end={e} tex={String.raw`k=3+t-t^2\;\text{ at }\;t=\dfrac{1}{2}`} size={46} />
      <TexAt x={PX + 40} y={395} start={L(scene, 4, 0.5)} end={e} tex={String.raw`3+\dfrac{1}{2}-\dfrac{1}{4}=\dfrac{13}{4}\;${ok}`} size={46} color={OK} />
      <TexAt x={PX + 40} y={520} start={L(scene, 4, 0.2)} end={e} tex={String.raw`3+\dfrac{1}{2}+\dfrac{1}{4}=\dfrac{15}{4}`} size={46} color={RD} />
      <TexAt x={PX + 40} y={645} start={L(scene, 4, 0.7)} end={e} tex={String.raw`\dfrac{15}{4}-3=\dfrac{3}{4}\;${bad}`} size={46} color={RD} />
      {/* E */}
      <TCard start={e} h={480} title="Choice E" tex={String.raw`\dfrac{13}{4}`} />
      <TexAt x={PX + 40} y={265} start={L(scene, 5, 0.3)} tex={String.raw`q=\dfrac{13}{4}`} size={56} />
      <TexAt x={PX + 40} y={410} start={L(scene, 5, 0.65)} tex={String.raw`q-p=\dfrac{13}{4}-3`} size={56} />
    </>
  );
};

// ============================================================ trap: the fake solution
export const TrapFake: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const WM = 'matrix(130 0 0 -130 620 420)';
  const FX = (x: number) => 620 + 130 * x, FY = (y: number) => 420 - 130 * y;
  const half = (sg: number) => Array.from({ length: 101 }, (_, i) => { const t = (2.9 * i) / 100; return `${i ? 'L' : 'M'}${(t * t - 3).toFixed(4)} ${(sg * t).toFixed(4)}`; }).join(' ');
  const pr = ease(f, L(scene, 0, 0.4), 12), fk = ease(f, L(scene, 1, 0.3), 12);
  const sp = ease(f, L(scene, 2, 0.1), 12);
  return (
    <>
      <Svg>
        <defs><clipPath id="tf-clip"><rect x={100} y={43} width={780} height={715} /></clipPath></defs>
        <rect x={100} y={43} width={780} height={715} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
        <g stroke={C.muted} strokeWidth={3}><line x1={100} y1={420} x2={880} y2={420} /><line x1={620} y1={43} x2={620} y2={758} /></g>
        <g fontSize={40} fontWeight={700} fill={C.muted} style={{ paintOrder: 'stroke' }} stroke="#fff" strokeWidth={8}>
          {[-3, -2, -1, 1, 2].map((v) => <text key={v} x={FX(v) - (v === -3 ? 22 : 0)} y={420 + 46} textAnchor={v === -3 ? 'end' : 'middle'}>{v < 0 ? `−${-v}` : v}</text>)}
          {[-2, -1, 1, 2].map((v) => <text key={v} x={620 - 14} y={FY(v) + 14} textAnchor="end">{v < 0 ? `−${-v}` : v}</text>)}
        </g>
        <g clipPath="url(#tf-clip)"><g transform={WM}>
          <path d={half(-1)} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="14 10" vectorEffect="non-scaling-stroke" />
          <path d={half(1)} fill="none" stroke={GR} strokeWidth={8} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          <line x1={-6} y1={-5} x2={6} y2={7} stroke={PU} strokeWidth={7} vectorEffect="non-scaling-stroke" />
        </g></g>
        <circle cx={FX(-3)} cy={FY(0)} r={15 + 8 * sp * Math.sin(f / 5) ** 2} fill={GR} stroke="#fff" strokeWidth={3} />
        {pr > 0 && <g opacity={pr}><circle cx={FX(1)} cy={FY(2)} r={12} fill={OR} stroke="#fff" strokeWidth={3} /><circle cx={FX(-2)} cy={FY(-1)} r={12} fill={fk > 0.5 ? RD : OR} stroke="#fff" strokeWidth={3} /></g>}
        {fk > 0 && <path d={`M${FX(-2) - 22} ${FY(-1) - 22} L${FX(-2) + 22} ${FY(-1) + 22} M${FX(-2) + 22} ${FY(-1) - 22} L${FX(-2) - 22} ${FY(-1) + 22}`} stroke={RD} strokeWidth={8} strokeLinecap="round" opacity={fk} />}
        {sp > 0 && <circle cx={FX(-3)} cy={FY(0)} r={30} fill="none" stroke={OK} strokeWidth={6} opacity={sp} />}
        <text x={600} y={96} textAnchor="end" fontSize={44} fontWeight={800} fill={PU}><tspan fontStyle="italic">y</tspan> = <tspan fontStyle="italic">x</tspan> + 1</text>
      </Svg>
      <TexAt x={940} y={100} start={L(scene, 0, 0.25)} tex={String.raw`k=1:\;x+3=(x+1)^2`} size={54} />
      <TexAt x={940} y={200} start={L(scene, 0, 0.55)} tex={String.raw`x^2+x-2=0`} size={54} />
      <TexAt x={940} y={300} start={L(scene, 0, 0.8)} tex={String.raw`x=-2\;\text{ or }\;x=1`} size={54} />
      <TexAt x={940} y={430} start={L(scene, 1, 0.3)} tex={String.raw`x=-2:\;\sqrt{1}=1`} size={54} color={RD} />
      <TexAt x={940} y={520} start={L(scene, 1, 0.6)} tex={String.raw`-2+1=-1\;${bad}`} size={54} color={RD} />
      <Lbl x={940} y={640} start={L(scene, 2, 0.15)} size={52} color={OK}>p comes from the starting dot</Lbl>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; start: number; hl?: number[]; size?: number; pulseAt?: number }> = ({ x, y, w, start, hl = [NEVER, NEVER], size = 60, pulseAt = NEVER }) => {
  const f = useCurrentFrame();
  const c = f >= pulseAt && f < pulseAt + 60 ? OR : '#333333';
  return (
    <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 700, textAlign: 'center', padding: '20px 36px' }}>
      <div><Tex tex={String.raw`\textcolor{${c}}{4}\sqrt{x+\textcolor{${c}}{2}}=x+k`} size={size + 20} /></div>
      <div style={{ whiteSpace: 'normal' }}>has exactly two real solutions exactly when</div>
      <div><Hl on={hl[0]}><Tex tex={String.raw`p\le k<q`} size={size + 12} /></Hl></div>
      <div>What is <Hl on={hl[1]}><Tex tex="q-p" size={size + 12} /></Hl>?</div>
    </Card>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <VCard x={200} y={110} w={1520} start={ON} pulseAt={L(scene, 0, 0.45)} hl={[L(scene, 1, 0.15), L(scene, 1, 0.65)]} size={64} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={90} y={110} w={1060} start={ON} size={54} />
    <Countdown scene={scene} seconds={5} x={1550} y={560} tick={TICK} />
  </>
);

// ============================================================ variant solution
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const H = HV.B;
  const draw = ease(f, L(scene, 2, 0.3), 60);
  const [ox, oy] = H(0, 2), [x4] = H(4, 2), [tx, ty] = H(2, 6);
  const band = ease(f, L(scene, 3, 0.4), 14);
  const kt = ease(f, L(scene, 3, 0.15), 10);
  return (
    <>
      <Svg>
        <defs><clipPath id="hv-clip"><rect x={130} y={80} width={728} height={750} /></clipPath></defs>
        <rect x={130} y={80} width={728} height={750} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
        {band > 0 && <rect x={130} y={ty} width={728} height={oy - ty} fill={OK} opacity={0.2 * band} />}
        <g stroke={C.muted} strokeWidth={3}><line x1={130} y1={830} x2={858} y2={830} /><line x1={130} y1={80} x2={130} y2={830} /></g>
        <g fontSize={44} fontWeight={700} fill={C.muted}>
          {f >= L(scene, 2, 0.7) && <text x={tx + 12} y={796} textAnchor="start" opacity={ease(f, L(scene, 2, 0.7), 10)}>2</text>}
          {f >= L(scene, 2, 0.1) && <><text x={ox} y={796} textAnchor="middle">0</text><text x={x4} y={796} textAnchor="middle">4</text></>}
          <text x={846} y={820} textAnchor="end" fontStyle="italic">t</text><text x={116} y={340} textAnchor="end" fontStyle="italic">k</text>
          {kt > 0 && <g opacity={kt}><text x={104} y={oy + 15} textAnchor="end">2</text><text x={104} y={ty + 15} textAnchor="end">6</text></g>}
        </g>
        <g clipPath="url(#hv-clip)"><Hill h={HV} draw={draw} dashed={ease(f, L(scene, 2, 0.1), 10)} /></g>
        {f >= L(scene, 2, 0.15) && [[ox, oy], [x4, oy]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill={GR} stroke="#fff" strokeWidth={3} opacity={ease(f, L(scene, 2, 0.15 + 0.1 * i), 8)} />)}
        {f >= L(scene, 2, 0.5) && <line x1={tx} y1={830} x2={tx} y2={ty} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, L(scene, 2, 0.5), 10)} />}
        {band > 0 && <g opacity={band}><circle cx={130} cy={oy} r={14} fill={OK} stroke="#fff" strokeWidth={3} /><circle cx={130} cy={ty} r={14} fill="#fff" stroke={OK} strokeWidth={7} /></g>}
      </Svg>
      <TexAt x={900} y={90} start={L(scene, 0, 0.2)} tex={String.raw`t=\sqrt{x+2}`} size={54} />
      <TexAt x={900} y={180} start={L(scene, 0, 0.6)} tex={String.raw`x=t^2-2`} size={54} />
      <TexAt x={900} y={280} start={L(scene, 1, 0.1)} tex={String.raw`4t=t^2-2+k`} size={54} />
      <TexAt x={900} y={370} start={L(scene, 1, 0.45)} tex={String.raw`k=2+4t-t^2`} size={54} />
      <TexAt x={900} y={460} start={L(scene, 1, 0.8)} tex={String.raw`k=2+t(4-t)`} size={54} />
      <TexAt x={900} y={570} start={L(scene, 3, 0.1)} tex={String.raw`2\cdot2=4`} size={54} />
      <TexAt x={900} y={660} start={L(scene, 3, 0.4)} tex={String.raw`2+4=6`} size={54} />
      <TexAt x={900} y={760} start={L(scene, 4, 0.1)} tex={String.raw`6-2=4`} size={64} color={OK} />
      <Answer x={1640} y={640} value="4" start={L(scene, 4, 0.8)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = L(scene, 1, 0.1), r2 = L(scene, 1, 0.55);
  return (
    <>
      <FigA k={3} dots={0} lines2={[13 / 4]} world={() => <polygon points="-6,-3 4,7 4,7.25 -6,-2.75" fill={OK} opacity={0.3} />}
        over={<><Ring f={f} t={r1} x={-3} y={0} color={OK} /><Ring f={f} t={r2} x={-2.75} y={0.5} color={OK} />
          {f >= r2 && <circle cx={SX(-2.75)} cy={SY(0.5)} r={12} fill="#fff" stroke={OK} strokeWidth={6} opacity={ease(f, r2, 8)} />}</>} />
      <Lbl x={PX} y={130} start={L(scene, 0, 0.3)} size={52} color={C.ink}>Draw both sides</Lbl>
      <Lbl x={PX} y={290} start={r1} size={52} color={OK}>starting dot: count changes</Lbl>
      <Lbl x={PX} y={410} start={r2} size={52} color={OK}>single touch: count changes</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
