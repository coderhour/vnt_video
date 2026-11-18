import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chime, GRN, Grid100, ALL, NEVER, P1, SLATE, TEAL, VIO, SLUG, tB, tG, tT, tV } from '../parts';

export { SLUG };

// Formula short, ~39 s: hook (the formula card + the empty divisor grid of 100) -> proof (build the grid) -> use (6^4, Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 100 = 2^2 x 5^2 -> 3 x 3 = 9; 6^4 = 2^4 x 3^4 -> 5 x 5 = 25).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const CARD = `(${tB('a')}${P1})(${tV('b')}${P1})`;
const CW = 230;
const CH = 160;
const GX = 190;
const GY = 630;
const S = CW / 190;
const bounce = (f: number, a: number) => 1 + 0.35 * Math.sin(Math.min(1, Math.max(0, (f - a) / 14)) * Math.PI);

const Header: React.FC<{ card?: number }> = ({ card = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: card }}>
      <Tex tex={CARD} size={96} />
    </div>
  </>
);

/** Row and column header tokens of the divisor grid (text swaps happen in the scenes). */
const Hdrs: React.FC<{ rows: string[]; cols: string[]; rowAt?: number; colAt?: number; glow0?: number; o?: number }> = ({ rows, cols, rowAt = -999, colAt = -999, glow0 = 0, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {rows.map((r, i) => {
        const sc = bounce(f, rowAt + i * 5);
        const cx = GX - 52;
        const cy = GY + CH * (i + 0.5);
        return (
          <text key={`r${i}`} x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={i === 0 && glow0 > 0 && r === '0' ? AMB : BLU} transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
            {r}
          </text>
        );
      })}
      {cols.map((c, j) => {
        const sc = bounce(f, colAt + j * 5);
        const cx = GX + CW * (j + 0.5);
        const cy = GY - 55;
        return (
          <text key={`c${j}`} x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={TEAL} transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
            {c}
          </text>
        );
      })}
    </g>
  );
};

const Fig0: React.FC = () => (
  <Stage>
    <Grid100 ox={GX} oy={GY} s={S} words={false} hdr={0} />
    <Hdrs rows={['0', '1', '2']} cols={['0', '1', '2']} glow0={1} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 880px">
      <Fig0 />
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const swapRows = t(1, 0.62);
  const swapCols = t(2, 0.35);
  const cellStart = t(2, 0.45);
  const order = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]];
  const vals = ALL(NEVER);
  order.forEach(([i, j], n) => (vals[i][j] = cellStart + n * 7));
  const zeroAt = t(3, 0.4);
  const zk = F(f, zeroAt, 12) - F(f, zeroAt + 36, 12);
  const zoom = 1 + 0.25 * zk;
  const cardO = 1 - F(f, t(0, 0.0), 8);
  const rowO = F(f, t(0, 0.08), 10) * (1 - F(f, t(3, 0.0), 10));
  const rd = (p: number) => F(f, t(3, p), 8) * (1 - zk);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={swapRows} src={SFX.whoosh} volume={0.25} />
      <Sfx at={swapCols} src={SFX.whoosh} volume={0.2} />
      {order.filter((_, n) => n % 2 === 0).map(([i, j], n) => <Sfx key={n} at={cellStart + n * 14 + 2 * 0 + (i + j) * 0} src={SFX.click} volume={0.25} />)}
      <Sfx at={zeroAt} src={SFX.whoosh} volume={0.2} />
      <Header card={cardO} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: rowO }}>
        <Tex tex={`100 = ${tB('2^2')} \\times ${tT('5^2')}`} size={96} />
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 710px' }}>
        <Stage>
          <Grid100 ox={GX} oy={GY} s={S} words={false} hdr={0} vals={vals} zero={[zeroAt, zeroAt + 60]} />
          <Hdrs
            rows={f >= swapRows ? ['1', '2', '4'] : ['0', '1', '2']}
            cols={f >= swapCols ? ['1', '5', '25'] : ['0', '1', '2']}
            rowAt={f >= swapRows ? swapRows : t(0, 0.8)}
            colAt={f >= swapCols ? swapCols : t(0, 0.92)}
            glow0={f < swapRows ? ease(f, t(1, 0.15), 6) : 0}
          />
        </Stage>
      </div>
      {/* readout under the grid */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1115, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <span style={{ opacity: rd(0.05) }}><Tex tex={tB('3')} size={92} /></span>
        <span style={{ opacity: rd(0.15) }}><Tex tex="\times" size={92} /></span>
        <span style={{ opacity: rd(0.2) }}><Tex tex={tT('3')} size={92} /></span>
        <span style={{ opacity: rd(0.38), transform: `scale(${0.7 + 0.3 * pop(f, t(3, 0.38))})` }}><Tex tex={`= ${tG('9')}`} size={92} /></span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1225, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: rd(0.66) }}>
        <Tex tex={`(${tB('2')}${P1})(${tT('2')}${P1})`} size={76} />
      </div>
    </>
  );
};

// ---- use: Example 1 ----
const DX = 230;
const DY = 880;
const DP = 90;
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const hit = t(1, 0.66);
  const lab = pop(f, hit);
  const dots = Array.from({ length: 25 }, (_, n) => ({ i: Math.floor(n / 5), j: n % 5 }));
  const row = (y: number, tex: string, s: number, size = 88) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10), transform: `translateY(${(1 - F(f, s, 10)) * 18}px)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={t(1, 0.97)} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
      </div>
      {row(370, '6^4', t(0, 0.0), 110)}
      {row(520, `= ${tB('2^4')} \\times ${tV('3^4')}`, t(0, 0.55), 92)}
      {row(650, `(${tB('4')}${P1})(${tV('4')}${P1}) = 5 \\times 5`, t(1, 0.0), 76)}
      <Stage>
        {[1, 2, 4, 8, 16].map((r, i) => (
          <text key={`r${i}`} x={DX - 42} y={DY + i * DP} textAnchor="end" dominantBaseline="central" fontSize={44} fontWeight={900} fill={BLU} opacity={F(f, t(1, 0.1), 8)}>{r}</text>
        ))}
        {[1, 3, 9, 27, 81].map((c, j) => (
          <text key={`c${j}`} x={DX + j * DP} y={DY - 55} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={VIO} opacity={F(f, t(1, 0.1), 8)}>{c}</text>
        ))}
        {dots.map(({ i, j }) => {
          const s = t(1, 0.2) + (i + j) * 4;
          const p = ease(f, s, 6);
          return (
            <g key={`${i}${j}`}>
              <circle cx={DX + j * DP} cy={DY + i * DP} r={27} fill="none" stroke={C.line} strokeWidth={5} opacity={F(f, t(1, 0.1), 8)} />
              <circle cx={DX + j * DP} cy={DY + i * DP} r={27 * p} fill={GRN} />
            </g>
          );
        })}
      </Stage>
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 700, top: 1000, transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 50, padding: '0 44px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>25</div>
        </div>
      )}
      <Confetti x={800} y={1060} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Fig0 />
    <div style={{ opacity: 1 - ease(useCurrentFrame(), scene.frames - 16, 10) }}><CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" /></div>
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [SLATE];
