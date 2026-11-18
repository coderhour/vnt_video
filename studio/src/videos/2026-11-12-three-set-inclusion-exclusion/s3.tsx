import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, PINK, SLATE, TokRow, VIO, cl, tG, view, type Tok } from './parts';
import { bump, Chip, F, mkT, Row, WipeRow } from './ui2';
import { DOTS, LBL, MID, V3, Venn3, T3, type DotSt } from './venn3';

const RED = C.red;
const vio = (s: string) => cl('#7b61ff', s);

// ---- number line (trap two) ----
const NX = 260;
const NY = 420;
const NU = 12;
const NumLine: React.FC<{ o: number; hit: number; pop30: number }> = ({ o, hit, pop30 }) => {
  if (o <= 0) return null;
  const shared = (n: number) => n % 30 === 0;
  return (
    <g opacity={o}>
      <line x1={NX} y1={NY} x2={NX + 120 * NU} y2={NY} stroke={SLATE} strokeWidth={6} strokeLinecap="round" />
      {Array.from({ length: 21 }, (_, i) => i * 6).map((n) => {
        const sh = shared(n);
        return <line key={`a${n}`} x1={NX + n * NU} y1={NY} x2={NX + n * NU} y2={NY - (sh ? 44 + 40 * hit : 56)} stroke={sh && hit > 0.5 ? VIO : BLU} strokeWidth={sh && hit > 0.5 ? 10 : 6} strokeLinecap="round" />;
      })}
      {Array.from({ length: 13 }, (_, i) => i * 10).map((n) => {
        const sh = shared(n);
        return <line key={`b${n}`} x1={NX + n * NU} y1={NY} x2={NX + n * NU} y2={NY + (sh ? 44 + 40 * hit : 56)} stroke={sh && hit > 0.5 ? VIO : AMB} strokeWidth={sh && hit > 0.5 ? 10 : 6} strokeLinecap="round" />;
      })}
      {[0, 30, 60, 90, 120].map((n) => (
        <text key={n} x={NX + n * NU} y={NY + 120} fill={n > 0 && hit > 0.5 ? VIO : C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={n === 30 ? 48 + 22 * pop30 : 48} textAnchor="middle" dominantBaseline="central">
          {n}
        </text>
      ))}
    </g>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const vennO = 1 - F(f, T(2, 0.0), 10);
  const glowMid = bump(f, T(1, 0.12), T(2, 0.0));
  const dots = (i: number): DotSt => ({ s: i === MID ? 1 + 0.4 * (f >= T(1, 0.12) && f < T(2, 0) ? Math.abs(Math.sin(((f - T(1, 0.12)) / 16) * Math.PI)) : 0) : 1, glow: i === MID ? { color: GRN, o: glowMid } : undefined });
  const fixed = f >= T(1, 0.93);
  const lensO = F(f, T(0, 0.3), 12) * (1 - F(f, T(2, 0.0), 8));
  const hit = F(f, T(2, 0.78), 10);
  const pop30 = bump(f, T(2, 0.78), T(2, 0.95));
  return (
    <>
      <Stage>
        <g opacity={vennO}>
          <Venn3 m={V3} k={75} uid="tr" names={1} dots={dots} reg={{ lensAB: { color: VIO, o: lensO } }} />
          <T3 p={V3([0, 4.4])} t="Art & Band: 3" color={VIO} size={50} o={F(f, T(0, 0.35), 8)} />
          <T3 p={V3(LBL.AB)} t={fixed ? '2' : '3?'} color={fixed ? GRN : RED} size={64} o={F(f, T(0, 0.75), 8)} />
          <T3 p={V3(LBL.ABC)} t="1" color={GRN} size={60} o={F(f, T(1, 0.35), 8)} />
        </g>
        <NumLine o={F(f, T(2, 0.12), 10) * (1 - F(f, T(5, 0.0), 10))} hit={hit} pop30={pop30} />
      </Stage>
      {/* trap one rows */}
      <Chip x={1420} y={160} start={T(0, 0.4)} out={T(2, 0.0)} color={RED} size={52}>Is the region 3?</Chip>
      <Chip x={1420} y={300} start={T(1, 0.48)} out={T(2, 0.0)} color={GRN} size={52}>fill the middle first</Chip>
      <Row x={1420} y={400} start={T(1, 0.66)} out={T(2, 0.0)} tex="3 - 1 =" res={vio('2')} resAt={T(1, 0.93)} size={80} />
      {/* trap two */}
      <div style={{ position: 'absolute', left: NX, top: 275, fontSize: 48, fontWeight: 900, color: BLU, opacity: F(f, T(2, 0.2), 8) * (1 - F(f, T(5, 0.0), 8)) }}>multiples of 6</div>
      <div style={{ position: 'absolute', left: NX, top: 575, fontSize: 48, fontWeight: 900, color: AMB, opacity: F(f, T(2, 0.2), 8) * (1 - F(f, T(5, 0.0), 8)) }}>multiples of 10</div>
      <Chip x={1180} y={180} start={T(2, 0.45)} out={T(5, 0.0)} color={RED} size={56}>
        <span style={{ textDecoration: 'line-through', textDecorationThickness: 6 }}>6 × 10 = 60</span>
      </Chip>
      <Row x={960} y={640} start={T(3, 0.1)} out={T(5, 0.0)} tex="\text{lcm}(6, 10) = 30" size={56} />
      <Row x={960} y={705} start={T(3, 0.5)} out={T(5, 0.0)} tex="1000 \div 30 =" res={tG('33') + '\\quad\\checkmark'} resAt={T(3, 0.88)} size={56} />
      <Row x={960} y={770} start={T(4, 0.15)} out={T(5, 0.0)} tex="1000 \div 60 =" res="16 \quad \times" resAt={T(4, 0.7)} size={56} color={RED} />
      {/* pro tip */}
      <Chip x={960} y={170} start={T(5, 0.02)} color={SLATE} size={64}>Pro tip: more sets</Chip>
      <Chip x={600} y={290} start={T(5, 0.33)} color={BLU} size={88} popIn>+ singles</Chip>
      <Chip x={1330} y={290} start={T(5, 0.52)} color={VIO} size={88} popIn>− pairs</Chip>
      <Chip x={600} y={470} start={T(5, 0.7)} color={GRN} size={88} popIn>+ triples</Chip>
      <Chip x={1330} y={470} start={T(5, 0.9)} color={AMB} size={88} popIn>− all four</Chip>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const m = view(335, 480, 48);
  const S = 60;
  const lab = (t: number, text: string): React.ReactNode => (
    <div style={{ fontSize: 46, fontWeight: 800, color: C.muted, opacity: F(f, t, 8), whiteSpace: 'nowrap' }}>{text}</div>
  );
  const rem = (i: number, text: string, color: string, t: number) => (
    <div key={i} style={{ ...fadeUp(f, t, 12), background: C.bg, borderRadius: 24, padding: '6px 30px', fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <span style={{ width: 26, height: 26, borderRadius: 13, background: color, display: 'inline-block' }} />
      {text}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 105, width: 1780, height: 730, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
      <Stage>
        <Venn3 m={m} k={48} uid="su" dots={null} names={1} nameSize={44} reg={{ ABC: { color: GRN, o: 0.4 + 0.5 * F(f, T(0, 0.6), 12) } }} />
      </Stage>
      <WipeRow x={620} y={130} size={S} tex={`|A \\cup B \\cup C| = ${cl('#3c83f6', '|A|')} + ${cl('#f59f0a', '|B|')} + ${cl('#ec4899', '|C|')}`} stops={[[T(0, 0.1), 0], [T(0, 0.16), 0.45], [T(0, 0.2), 0.45], [T(0, 0.24), 0.58], [T(0, 0.26), 0.64], [T(0, 0.28), 0.76], [T(0, 0.3), 0.82], [T(0, 0.33), 1]]} after={lab(T(0, 0.33), 'singles')} />
      <WipeRow x={745} y={225} size={S} tex={vio('-|A \\cap B| - |A \\cap C| - |B \\cap C|')} stops={[[T(0, 0.36), 0], [T(0, 0.4), 0.33], [T(0, 0.42), 0.33], [T(0, 0.46), 0.66], [T(0, 0.48), 0.66], [T(0, 0.52), 1]]} before={<div style={{ position: 'absolute', right: '100%', marginRight: 24 }}>{lab(T(0, 0.42), 'pairs')}</div>} />
      <WipeRow x={745} y={320} size={S} tex={tG('+|A \\cap B \\cap C|')} stops={[[T(0, 0.56), 0], [T(0, 0.62), 1]]} after={lab(T(0, 0.62), 'all three')} />
      <Chip x={980} y={425} start={T(0, 0.75)} color={C.ink} size={48}>counts: at least one</Chip>
      <Chip x={1570} y={425} start={T(0, 0.88)} color={GRN} size={48} popIn>fill the middle first</Chip>
      <div style={{ position: 'absolute', left: 640, top: 540, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rem(0, '2, 3 or 5:  93 − 30 + 3', BLU, T(1, 0.15))}
        {rem(1, 'Exactly one:  middle out', AMB, T(1, 0.45))}
        {rem(2, 'Sports:  count stickers', PINK, T(1, 0.72))}
      </div>
      <SignOff start={T(2, 0.6)} text="Count every kid once!" />
    </>
  );
};
void [ease, Tex, DOTS, TokRow];
