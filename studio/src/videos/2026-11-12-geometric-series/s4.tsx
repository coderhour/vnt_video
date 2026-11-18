import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Cell, F, QFig, Txt } from './fig';
import { at, AMB, BLU, Eq, GRN, Mk, Say, Tag, VIO, tA, tN, tR, tS } from './parts';

const red = (s: string) => `{\\color{#ef4343}${s}}`;
const Stamp: React.FC<{ x: number; y: number; start: number; text: string; out?: number }> = ({ x, y, start, text, out }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 8);
  const o = p * (out === undefined ? 1 : 1 - F(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `rotate(-8deg) scale(${1.5 - 0.5 * p})`, border: `10px solid ${C.red}`, color: C.red, borderRadius: 22, padding: '4px 36px', fontSize: 84, fontWeight: 900, letterSpacing: 4, background: 'rgba(255,255,255,0.8)' }}>
      {text}
    </div>
  );
};

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const p1 = 1 - g(2, 0.0);
  const p2 = g(2, 0.02) * (1 - g(4, 0.0));
  const p3 = g(4, 0.02);
  const cells3 = ['3', '6', '12'];
  const bars = [60, 120, 240];
  return (
    <>
      {/* ----- trap one ----- */}
      <div style={{ position: 'absolute', inset: 0, opacity: p1 }}>
        {cells3.map((t, k) => <Cell key={k} x={160 + 250 * k} y={200} w={210} h={140} size={80} tex={t} o={g(0, 0.08 + k * 0.06, 8)} />)}
        <div style={{ position: 'absolute', left: 160 + 250 * 3, top: 200, width: 130, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g(0, 0.26, 8) }}>
          <Tex tex="\cdots" size={84} />
        </div>
        <Cell x={160 + 250 * 3 + 160} y={200} w={320} h={140} size={80} tex={`a_{10}`} edge={C.red} edgeW={6} o={g(0, 0.34, 8)} />
        <div style={{ position: 'absolute', left: 160, top: 430, opacity: g(0, 0.5), whiteSpace: 'nowrap' }}>
          <Tex tex={red('a_{10} = 3 \\cdot 2^{10}\\ ?')} size={104} />
          <span style={{ position: 'absolute', left: 480, top: 56, height: 9, width: 160 * g(1, 0.05), background: C.red, borderRadius: 4 }} />
        </div>
        <Eq x={160} y={620} start={at(scene, 1, 0.45)} size={104} tex={`a_{10} = 3 \\cdot ${tR('2')}^{${tN('9')}} = ${tS('1536')}`} />
        <Mk x={1370} y={652} ok start={at(scene, 1, 0.92)} />
        <Tag x={1450} y={450} start={at(scene, 1, 0.2)} color={BLU} size={60}>9 hops</Tag>
      </div>
      {/* ----- trap two ----- */}
      <div style={{ position: 'absolute', inset: 0, opacity: p2 }}>
        <Eq x={160} y={120} start={at(scene, 2, 0.4)} size={96} tex={`1 + 2 + 4 + \\cdots`} />
        <Eq x={160} y={300} start={at(scene, 2, 0.75)} size={96} tex={red('\\dfrac{1}{1 - 2}')} />
        <Eq x={560} y={330} start={at(scene, 3, 0.12)} size={96} tex={red('= -1')} />
        <Stamp x={930} y={230} start={at(scene, 3, 0.22)} text="NONSENSE" />
        <Stage>
          {bars.map((h, i) => {
            const p = F(f, at(scene, 3, 0.4 + i * 0.1), 10);
            return (
              <g key={i}>
                <rect x={1180 + i * 190} y={730 - h * p} width={140} height={h * p} rx={10} fill={AMB} fillOpacity={0.6} />
                <Txt x={1250 + i * 190} y={772} size={52} o={p}>{String([1, 2, 4][i])}</Txt>
              </g>
            );
          })}
          <line x1={1140} x2={1790} y1={732} y2={732} stroke={C.ink} strokeWidth={4} opacity={g(3, 0.4)} />
        </Stage>
        <div style={{ position: 'absolute', left: 160, top: 620, opacity: g(3, 0.75), whiteSpace: 'nowrap' }}>
          <div style={{ display: 'inline-block', border: `7px solid ${AMB}`, borderRadius: 999, padding: '0 40px', background: C.card, position: 'relative' }}>
            <Tex tex={`-1 < ${tR('r')} < 1\\ ?`} size={72} />
            <span style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 9, background: C.red, borderRadius: 5, transform: 'rotate(-4deg)' }} />
          </div>
          <span style={{ marginLeft: 24 }}><Tex tex={`${tR('r')} = 2`} size={72} /></span>
        </div>
      </div>
      {/* ----- trap three ----- */}
      <div style={{ position: 'absolute', inset: 0, opacity: p3 }}>
        <div style={{ position: 'absolute', left: 100, top: 160, opacity: g(4, 0.3), background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <Tex tex={`${tA()} \\cdot \\dfrac{${tR()}^{${tN()}} - 1}{${tR()} - 1}`} size={96} />
        </div>
        <div style={{ position: 'absolute', left: 1020, top: 160, opacity: g(4, 0.55), background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          <Tex tex={`${tA()} \\cdot \\dfrac{1 - ${tR()}^{${tN()}}}{1 - ${tR()}}`} size={96} />
        </div>
        <Stage>
          <path d="M 700 265 C 790 225 880 225 1010 265" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={g(4, 0.7)} />
          <path d="M 700 345 C 790 385 880 385 1010 345" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={g(4, 0.7)} />
          <Txt x={855} y={212} size={44} color={GRN} o={g(4, 0.72)}>flip top</Txt>
          <Txt x={855} y={395} size={44} color={GRN} o={g(4, 0.8)}>flip bottom</Txt>
        </Stage>
        <Mk x={620} y={380} ok start={at(scene, 4, 0.85)} />
        <Mk x={1560} y={380} ok start={at(scene, 4, 0.9)} />
        {['2', '6', '18', '54'].map((t, k) => <Cell key={k} x={120 + 210 * k} y={470} w={170} h={110} size={60} tex={t} o={g(5, 0.1 + k * 0.05, 8)} />)}
        <Eq x={980} y={475} start={at(scene, 5, 0.1)} size={72} tex={`= ${tS('80')}`} />
        <Eq x={120} y={600} start={at(scene, 5, 0.35)} size={76} tex={red('2 \\cdot \\dfrac{3^4 - 1}{1 - 3} = -80')} />
        <Mk x={1090} y={660} ok={false} start={at(scene, 5, 0.55)} />
        <Tag x={1180} y={640} start={at(scene, 5, 0.75)} color={C.red} size={52}>flip both, or neither</Tag>
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const chips: [string, string][] = [
    ['3 … 1536: count the hops', BLU],
    ['Squares: area ratio 1/9', GRN],
    ['Blocks of ten: ratio q', '#ea580c'],
  ];
  const starts = Array.from({ length: 12 }, () => -30);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 700, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <QFig ox={110} oy={185} S={440} starts={starts} glow={0.6} />
      </Stage>
      <div style={{ position: 'absolute', left: 110, top: 665, width: 440, display: 'flex', justifyContent: 'center', opacity: g(2, 0.3) }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 30, padding: '0 50px' }}>
          <Tex tex="= 1" size={72} color="#fff" />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 640, top: 150, opacity: g(0, 0.3) }}>
        <Tex tex={`a_n = ${tA()}\\,${tR()}^{${tN()}-1}`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 640, top: 250, opacity: g(1, 0.2), transform: `translateY(${(1 - g(1, 0.2)) * 20}px)` }}>
        <Tex tex={`${tS()} = ${tA()} \\cdot \\dfrac{${tR()}^{${tN()}} - 1}{${tR()} - 1}`} size={96} />
      </div>
      <div style={{ position: 'absolute', left: 640, top: 490, opacity: g(2, 0.2) }}>
        <Tex tex={`${tS('S_\\infty')} = \\dfrac{${tA()}}{1 - ${tR()}}`} size={80} />
      </div>
      <div style={{ position: 'absolute', left: 1230, top: 540, opacity: g(2, 0.55) }}>
        <div style={{ border: `7px solid ${AMB}`, borderRadius: 999, padding: '0 34px', background: C.card }}>
          <Tex tex={`-1 < ${tR('r')} < 1`} size={56} />
        </div>
      </div>
      <Say x={640} y={675} w={1200} start={at(scene, 3, 0.05)} size={50} color={VIO} weight={900}>multiply · slide · subtract</Say>
      {chips.map(([t, c], i) => (
        <Tag key={t} x={[100, 650, 1190][i]} y={745} start={at(scene, 3, 0.2 + i * 0.12)} color={c} size={40}>{t}</Tag>
      ))}
      <SignOff start={at(scene, 3, 0.66)} text="Keep multiplying your wins!" />
    </>
  );
};
void [Eq];
