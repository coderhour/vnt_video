import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';
import { A, B, BoxTex, CHIME, Card, Chip, GA, GB, Grid, L, Lbl, OK, RED, TexRow, win } from './parts';

// ============================================================ sol1-count
const ROWS = [19, 17, 15, 13, 11, 9, 7, 5, 3, 1];

export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowStart = (b: number) => (b === 1 ? L(scene, 1, 0.4) : b === 2 ? L(scene, 2, 0.28) : L(scene, 3, 0.08 + (b - 3) * 0.1));
  const t1 = (a: number, b: number) => rowStart(b) + (a - 2 * b) * 1.2;
  const t2 = (a: number, b: number) => L(scene, 5, 0.12) + (a - 1) * 3 + (b - 2 * a) * 0.4;
  const listFrom = (i: number) => rowStart(i + 1) + 8;
  const endList = L(scene, 6, 0.0) - 2;
  const LX = 960, LY = 190, STEP = 54;
  const ys = (i: number) => LY + i * STEP + 28;
  const arcs = range(5);
  return (
    <>
      <Grid start={4} crossAt={L(scene, 0, 0.55)} t1={t1} t2={t2} line1={L(scene, 1, 0.1)} line2={L(scene, 5, 0.05)} />
      <Chip x={940} y={110} start={L(scene, 1, 0.1)} end={endList} color={GA} size={44}>a ≥ 2b</Chip>
      {ROWS.map((n, i) => {
        const o = win(f, listFrom(i), endList);
        return o > 0 ? (
          <div key={i} style={{ position: 'absolute', left: LX, top: LY + i * STEP, opacity: o, transform: `translateX(${(1 - o) * 20}px)`, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 900, color: C.ink, width: 300, display: 'flex', gap: 16 }}>
            <span style={{ color: GB, width: 150 }}>b = {i + 1}</span>
            <span style={{ color: GA }}>{n}</span>
          </div>
        ) : null;
      })}
      <Chip x={1230} y={ys(0) + 70} start={L(scene, 2, 0.6)} end={L(scene, 4, 0.0)} color={C.amber} size={44}>−2 each step</Chip>
      {/* pairing arcs */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {arcs.map((i) => {
          const o = win(f, L(scene, 4, 0.12 + i * 0.1), endList);
          const y1 = ys(i), y2 = ys(9 - i);
          const x0 = 1190, bulge = 30 + (4 - i) * 0 + 0;
          const w = 60 + (4 - i) * 26 + bulge;
          return <path key={i} d={`M${x0} ${y1} C${x0 + w} ${y1} ${x0 + w} ${y2} ${x0} ${y2}`} stroke={[GA, GB, C.amber, '#3c83f6', '#e0529c'][i]} strokeWidth={6} fill="none" strokeLinecap="round" opacity={o} />;
        })}
      </svg>
      <Lbl x={1470} y={420} size={40} color={C.muted} start={L(scene, 4, 0.5)} end={endList}>every pair makes 20</Lbl>
      <TexRow x={1380} y={250} size={64} tex={`5\\times20=100`} start={L(scene, 4, 0.62)} end={endList} w={460} />
      <Card x={1360} y={520} w={470} start={L(scene, 5, 0.3)} end={endList} color={GB}>
        <div style={{ padding: '10px 24px', fontSize: 44, fontWeight: 900, color: GB, whiteSpace: 'nowrap' }}>b ≥ 2a</div>
        <div style={{ padding: '0 24px 10px', whiteSpace: 'nowrap' }}><span style={{ fontSize: 64, fontWeight: 900, color: GB }}>+ 100</span></div>
      </Card>
      {/* overlap check */}
      <Card x={940} y={150} w={900} h={420} start={L(scene, 6, 0.1)} end={L(scene, 7, 0.0) - 2} color={RED}>
        <div style={{ padding: '14px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: 46, fontWeight: 900, marginBottom: 8 }}>in both groups?</div>
        </div>
      </Card>
      <TexRow x={980} y={250} size={60} tex={`${A}\\ge2${B}\\ \\text{and}\\ ${B}\\ge2${A}`} start={L(scene, 6, 0.3)} end={L(scene, 7, 0.0) - 2} w={860} />
      <TexRow x={980} y={350} size={60} tex={`\\Rightarrow\\ ${A}\\ge2(2${A})=4${A}\\ \\ ${'{\\color{#ef4343}\\times}'}`} start={L(scene, 6, 0.55)} end={L(scene, 7, 0.0) - 2} w={860} />
      <Lbl x={980} y={470} size={44} color={RED} start={L(scene, 6, 0.75)} end={L(scene, 7, 0.0) - 2}>so no pair is counted twice</Lbl>
      {/* answer */}
      <TexRow x={980} y={170} size={84} tex={`100+100`} start={L(scene, 7, 0.08)} w={600} />
      <Chip x={1100} y={400} start={L(scene, 7, 0.78)} color={OK} size={56}>Choice B</Chip>
      <Answer x={1560} y={520} value="200" start={L(scene, 7, 0.85)} chime={CHIME} />
      <Confetti x={1560} y={520} start={L(scene, 7, 0.85)} seed={7} />
    </>
  );
};

// ============================================================ sol2
const Bar: React.FC<{ x: number; y: number; w: number; h?: number; color: string; start: number; end?: number; label?: React.ReactNode }> = ({ x, y, w, h = 70, color, start, end, label }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: `${color}33`, border: `5px solid ${color}`, borderRadius: 14, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
};

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e7 = L(scene, 7, 0.0) - 4;
  const BX = 1020, TW = 700;
  const gapW = 300 + ease(f, L(scene, 6, 0.25), 70) * 560; // grows past the total in line 6
  const over = gapW > TW;
  return (
    <>
      <TexRow x={110} y={120} size={60} tex={`${A}x+${B}y=1`} start={L(scene, 0, 0.2)} />
      <TexRow x={110} y={210} size={60} tex={`${B}x+${A}y=2`} start={L(scene, 0, 0.3)} />
      <Chip x={600} y={150} start={L(scene, 0, 0.5)} color={GB} size={54}>a ↔ b</Chip>
      <TexRow x={110} y={320} size={60} tex={`(${A}+${B})(x+y)=3`} start={L(scene, 1, 0.45)} />
      <TexRow x={110} y={410} size={60} tex={`(${A}-${B})(x-y)=-1`} start={L(scene, 2, 0.5)} />
      <TexRow x={110} y={510} size={64} tex={`x+y=\\dfrac{3}{${A}+${B}}>0`} start={L(scene, 3, 0.4)} />
      {/* total / gap bars */}
      <Lbl x={BX} y={120} size={44} color={GA} start={L(scene, 4, 0.25)} end={e7}>total x + y</Lbl>
      <Bar x={BX} y={180} w={TW} color={GA} start={L(scene, 4, 0.3)} end={e7} label="x + y" />
      <Lbl x={BX} y={280} size={44} color={C.amber} start={L(scene, 4, 0.6)} end={e7}>gap x − y</Lbl>
      {f >= L(scene, 4, 0.6) && (
        <Bar x={BX} y={340} w={Math.min(gapW, 2000) * (f >= L(scene, 6, 0.25) ? 1 : 1)} color={over ? RED : C.amber} start={L(scene, 4, 0.65)} end={e7} label="gap" />
      )}
      <Lbl x={BX} y={440} size={44} color={GB} start={L(scene, 5, 0.15)} end={e7}>smaller = (total − gap) ÷ 2</Lbl>
      <Bar x={BX} y={510} w={(TW - 300) / 2} color={GB} start={L(scene, 5, 0.45)} end={L(scene, 6, 0.2)} label="smaller" />
      <Bar x={BX + (TW - 300) / 2} y={510} w={(TW - 300) / 2} color={GB} start={L(scene, 5, 0.55)} end={L(scene, 6, 0.2)} label="smaller" />
      <Lbl x={BX} y={600} size={44} color={RED} start={L(scene, 6, 0.5)} end={e7}>gap sticks out → smaller &lt; 0</Lbl>
      <Chip x={BX} y={700} start={L(scene, 6, 0.65)} end={e7} color={OK} size={44}>gap ≤ total → both ≥ 0</Chip>
      {/* inequality chain */}
      <TexRow x={940} y={120} size={56} tex={`|x-y|=\\dfrac{1}{|${A}-${B}|}\\le\\dfrac{3}{${A}+${B}}`} start={L(scene, 7, 0.35)} w={940} />
      <TexRow x={940} y={290} size={60} tex={`${A}+${B}\\le3|${A}-${B}|`} start={L(scene, 8, 0.4)} w={900} />
      <TexRow x={940} y={390} size={60} tex={`${A}+${B}\\le3${A}-3${B}`} start={L(scene, 9, 0.3)} w={900} />
      <BoxTex x={940} y={490} size={64} tex={`${A}\\ge2${B}`} start={L(scene, 9, 0.55)} />
      <Chip x={1330} y={500} start={L(scene, 9, 0.75)} color={OK} size={48}>Same rule!</Chip>
      <Card x={110} y={690} w={760} start={L(scene, 10, 0.3)} color={GB}>
        <div style={{ padding: '10px 24px', fontSize: 46, fontWeight: 900, textAlign: 'center' }}>swapped coefficients →<br />add &amp; subtract</div>
      </Card>
    </>
  );
};
