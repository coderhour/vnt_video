import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Bars, CChip, Chime, GRN, PLACES, PlaceChart, SLUG, Tag, VIO, cue, tA, tD, tN, tS, type Tok } from '../parts';

export { SLUG };

// Formula short, ~38 s: hook (formula card + 4738 in the place chart) -> proof (10 = 9 + 1, then 10 = 11 - 1) -> use (Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 10 = 9 + 1, 4738 -> 22 -> 4, 4738 -> 8 - 3 + 7 - 4 = 8, 92631: digit sum 21, alternating sum 11).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const CX = [210, 430, 650, 870];
const CY = 800;
const CELL = { cx: CX, cy: CY, w: 190, h: 210, dsize: 130, labSize: 44 };
const TAGY = 965;

const L1 = `${tN('N')} \\equiv ${tS('\\text{数字和}')} \\pmod{${tD('9')}}`;
const L2 = `${tN('N')} \\equiv ${tS('\\text{交错和}')} \\pmod{${tD('11')}}`;

const Header: React.FC<{ card?: number }> = ({ card = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 375, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', opacity: card }}>
      <Tex tex={L1} size={72} />
      <Tex tex={L2} size={72} />
    </div>
  </>
);

const Chart: React.FC<{ ul?: (number | undefined)[] }> = ({ ul }) => <PlaceChart {...CELL} digits={['4', '7', '3', '8']} dAt={[-99, -99, -99, -99]} cellAt={-99} labAt={-99} labels={PLACES} ul={ul} />;

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Chart />
    </PushIn>
  </>
);

/** Row of tokens centred on the 1080 frame; each token shows at its frame. */
const CRw: React.FC<{ y: number; toks: Tok[]; size?: number; out?: number }> = ({ y, toks, size = 80, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0 || f < (toks[0].at ?? 0) - 1) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = t.at === undefined ? 1 : ease(f, t.at, 9);
        return (
          <span key={i} style={{ display: 'inline-block', padding: '0 7px', opacity: sh, transform: `translateY(${(1 - sh) * 18}px)`, borderBottom: t.ul ? `8px solid ${t.ul}` : undefined }}>
            <Tex tex={t.tex} size={size} color={t.color} />
          </span>
        );
      })}
    </div>
  );
};

// ---- proof ----
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const b1 = at(scene, 0, 0.0);
  const b2 = at(scene, 1, 0.0);
  const b3 = at(scene, 2, 0.0);
  const b4 = at(scene, 3, 0.0);
  const chipsA = [3, 2, 1, 0].map((i, k) => b1 + 50 + k * 12);
  const flipBase = t(2, 'plus, minus');
  const flips = [0, 1, 2, 3].map((k) => flipBase + 6 + k * 13); // ones, tens, hundreds, thousands
  const plus = [true, false, true, false];
  const rowSum = t(3, 'eight minus');
  const zoomT = t(3, 'is eight');
  const zoom = 1 + 0.25 * (F(f, zoomT, 12) - F(f, zoomT + 40, 14));
  const ul3 = t(3, 'minus three') + 4;
  const ul4 = t(3, 'minus four') + 4;
  return (
    <>
      <Header card={1 - F(f, b1 + 4, 10)} />
      <Chart ul={[ul4, undefined, ul3, undefined]} />
      <Sfx at={0} src={SFX.whoosh} />
      {/* L1: 10 = 9 + 1, every place is 1 */}
      <Bars kind="nine" x0={155} y={520} u={77} lab={60} start={b1 + 6} out={b2} />
      {[3, 2, 1, 0].map((i, k) => (
        <CChip key={i} cx={CX[i]} cy={TAGY} start={chipsA[k]} bg={GRN} size={54} w={150} out={flips[3 - i] - 2 + (i === 3 ? 0 : 0)}>
          ≡ 1
        </CChip>
      ))}
      {chipsA.map((c, k) => <Sfx key={k} at={c} src={SFX.click} volume={0.25} />)}
      {/* L2: the sum */}
      <CRw y={395} size={80} out={b3} toks={[
        { tex: '4 + 7 + 3 + 8 =', at: t(1, 'four plus') },
        { tex: tS('22'), at: t(1, 'twenty-two') },
      ]} />
      <CRw y={495} size={66} out={b3} toks={[
        { tex: `${tS('22')} \\equiv ${tS('4')} \\equiv ${tN('4738')} \\pmod{${tD('9')}}`, at: t(1, 'both leave') },
      ]} />
      {/* L3: 10 = 11 - 1, the places flip */}
      <Bars kind="eleven" x0={130} y={520} u={74} lab={60} start={b3 + 6} out={b4} />
      {plus.map((p, k) => (
        <CChip key={k} cx={CX[3 - k]} cy={TAGY} start={flips[k]} bg={p ? GRN : AMB} size={54} w={150} flip>
          {p ? '+1' : '−1'}
        </CChip>
      ))}
      {flips.map((c, k) => <Sfx key={k} at={c} src={SFX.click} volume={0.28} />)}
      <Sfx at={b3} src={SFX.whoosh} volume={0.25} />
      {/* L4: alternating sum */}
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 500px' }}>
        <CRw y={450} size={80} toks={[
          { tex: '8', at: rowSum },
          { tex: '-', at: t(3, 'minus three') },
          { tex: '3', at: t(3, 'minus three') + 6, ul: AMB },
          { tex: '+', at: t(3, 'plus seven') },
          { tex: '7', at: t(3, 'plus seven') + 4 },
          { tex: '-', at: t(3, 'minus four') },
          { tex: '4', at: t(3, 'minus four') + 6, ul: AMB },
          { tex: `= ${tS('8')}`, at: zoomT },
        ]} />
      </div>
      <Tag x={350} y={1040} start={t(3, 'eleven sees')} color={GRN} size={46}>
        余数相同
      </Tag>
      <Sfx at={zoomT} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

// ---- use: Example 1 ----
const UX = [180, 360, 540, 720, 900];
const UD = ['9', '2', '6', '3', '1'];

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const hit = t(1, 'eleven!');
  const second = at(scene, 1, 0.0);
  const sAt = [4, 3, 2, 1, 0].map((k) => second + 4 + k * 5);
  const signs = ['+', '−', '+', '−', '+'];
  const ul = [undefined, sAt[1] + 4, undefined, sAt[3] + 4, undefined];
  const okTime = t(0, 'three yes');
  const noTime = t(0, 'nine no');
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
      </div>
      <PlaceChart cx={UX} cy={470} w={150} h={170} dsize={110} labels={[]} cellAt={0} digits={UD} dAt={UD.map((_, i) => 2 + i * 5)} ul={ul} />
      {signs.map((s, i) => (
        <CChip key={i} cx={UX[i]} cy={620} start={sAt[i]} bg={s === '+' ? GRN : AMB} size={54} w={80}>
          {s}
        </CChip>
      ))}
      <CRw y={700} size={76} out={second} toks={[
        { tex: '9 + 2 + 6 + 3 + 1 =', at: t(0, 'digit sum') },
        { tex: tS('21'), at: t(0, 'twenty-one') + 2 },
      ]} />
      <CRw y={700} size={76} toks={[
        { tex: '1', at: sAt[0] },
        { tex: '-', at: sAt[1] - 2 },
        { tex: '3', at: sAt[1], ul: AMB },
        { tex: '+', at: sAt[2] - 2 },
        { tex: '6', at: sAt[2] },
        { tex: '-', at: sAt[3] - 2 },
        { tex: '2', at: sAt[3], ul: AMB },
        { tex: '+', at: sAt[4] - 2 },
        { tex: '9 =', at: sAt[4] },
        { tex: tS('11'), at: hit },
      ]} />
      <CChip cx={250} cy={930} start={okTime} bg={C.green} size={70} w={150}>
        3 ✓
      </CChip>
      <CChip cx={540} cy={930} start={noTime} bg="#b8bdc9" size={70} w={150}>
        9 ✗
      </CChip>
      <CChip cx={830} cy={930} start={t(0, 'digit sum')} bg={VIO} size={70} w={150} out={hit}>
        11 ?
      </CChip>
      {f >= hit && (
        <div style={{ position: 'absolute', left: 830 - 110, width: 220, top: 930 - 70, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, hit)})`, opacity: Math.min(1, pop(f, hit) * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '2px 38px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>11 ✓</div>
        </div>
      )}
      <Sfx at={Math.max(0, hit - 31)} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.9)} />
      <Confetti x={830} y={930} start={at(scene, 1, 0.9)} seed={9} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Chart />
      <div style={{ opacity: 1 - F(f, scene.frames - 16, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [BLU, tA];
