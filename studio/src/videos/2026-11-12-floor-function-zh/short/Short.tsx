import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { NumLine, Walk, XDot, px, type NLView } from '../NL';
import { EqC, F, Ring, TagC } from '../bits';
import { AMB, BLU, Chime, SLUG, VIO, cueS, tF, tN, tX } from '../parts';
import { FORM, fl } from '../s1';

export { SLUG };

// Formula short, ~36 s: hook (Figure N big, -2.7 and the tempting -2) -> proof (steps, left end, floor = -3, walk 0.3)
// -> use (Example 1 only: 12.6 -> 6.6) -> reveal (= frame 0). Every number comes from the long video / verify.py.
const NEG = '−';
const V: NLView = { ox: 540, oy: 900, k: 180, c: -2, bh: 100, ts: 56 };
const GX = px(V, -2.7);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={96} />
    </div>
  </>
);

const Chip: React.FC<{ y: number; red?: number; children: React.ReactNode }> = ({ y, red = 0, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: red > 0.5 ? C.red : '#fff', color: red > 0.5 ? '#fff' : C.muted, border: `5px dashed ${red > 0.5 ? C.red : C.muted}`, borderRadius: 999, padding: '2px 36px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);

/** Frame 0 / last frame: dot at -2.7, grey ghost arrow to -2 with "-2 ?". */
const Fig0: React.FC<{ ghost?: number; red?: number; shake?: number }> = ({ ghost = 1, red = 0, shake = 0 }) => (
  <>
    <Stage>
      <NumLine v={V} lo={-4} hi={0} ext={0.25} />
      {ghost > 0.01 && (
        <g opacity={ghost} transform={`translate(${shake} 0)`}>
          <line x1={GX + 22} x2={px(V, -2) - 14} y1={V.oy - 50} y2={V.oy - 50} stroke={red > 0.5 ? C.red : C.muted} strokeWidth={10} strokeDasharray="14 10" strokeLinecap="round" />
          <path d={`M ${px(V, -2) - 40} ${V.oy - 68} L ${px(V, -2) - 10} ${V.oy - 50} L ${px(V, -2) - 40} ${V.oy - 32}`} fill="none" stroke={red > 0.5 ? C.red : C.muted} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <XDot v={V} x={-2.7} label={NEG + '2.7'} r={15} ls={64} />
    </Stage>
    {ghost > 0.01 && (
      <div style={{ opacity: ghost, transform: `translateX(${shake}px)` }}>
        <Chip y={585} red={red}>{NEG}2 ?</Chip>
      </div>
    )}
  </>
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
  const no = at(scene, 0, 0.0);
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  const flo = cueS(scene, 3, 'negative three');
  const slide = F(f, flo, 14);
  const back = F(f, l4, 14);
  const x = -2.7 - 0.3 * slide + 0.3 * back;
  const red = F(f, no, 3);
  const ghost = 1 - F(f, no + 26, 8);
  const shake = f >= no && f < no + 20 ? Math.sin((f - no) * 1.9) * 9 * (1 - (f - no) / 20) : 0;
  const flash = (n: number) => {
    const a = at(scene, 0, 0.32 + 0.13 * (n + 4));
    return F(f, a, 5) * (1 - F(f, a + 9, 6));
  };
  const lit3 = F(f, l2 + 4, 10);
  const floorLit = slide;
  const pIn = cueS(scene, 1, 'left end');
  const pOut = cueS(scene, 1, 'right end');
  const dotsY = V.oy - 20;
  const dOff = 19.5;
  const wk = F(f, cueS(scene, 4, 'The leftover') + 4, 14);
  const lblW = F(f, cueS(scene, 4, 'zero point three'), 6);
  const chip = pop(f, flo + 4);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={no} src={SFX.buzz} volume={0.3} />
      {[-4, -3, -2, -1].map((n) => <Sfx key={n} at={at(scene, 0, 0.32 + 0.13 * (n + 4))} src={SFX.click} volume={0.22} />)}
      <Sfx at={flo} src={SFX.whoosh} volume={0.3} />
      <Sfx at={flo + 6} src={SFX.click} volume={0.35} />
      <Header />
      <Stage>
        <NumLine v={V} lo={-4} hi={0} ext={0.25} lit={(n) => Math.max(n === -3 ? lit3 : 0, flash(n) * 0.9)} tick={(t) => (t === -3 ? floorLit : 0)} />
        <Ring cx={px(V, -3) + dOff} cy={dotsY} start={pIn} end={pOut} color={C.primary} r={24} />
        <Ring cx={px(V, -2) - dOff} cy={dotsY} start={pOut} end={l2 - 4} color={C.red} r={24} />
        {ghost > 0.01 && (
          <g opacity={ghost} transform={`translate(${shake} 0)`}>
            <line x1={GX + 22} x2={px(V, -2) - 14} y1={V.oy - 50} y2={V.oy - 50} stroke={red > 0.5 ? C.red : C.muted} strokeWidth={10} strokeDasharray="14 10" strokeLinecap="round" />
            <path d={`M ${px(V, -2) - 40} ${V.oy - 68} L ${px(V, -2) - 10} ${V.oy - 50} L ${px(V, -2) - 40} ${V.oy - 32}`} fill="none" stroke={red > 0.5 ? C.red : C.muted} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        <g opacity={F(f, pIn, 6) * (1 - F(f, pOut, 6))}>
          <line x1={240} x2={px(V, -3) + dOff - 4} y1={715} y2={dotsY - 28} stroke={C.primary} strokeWidth={5} />
        </g>
        <g opacity={F(f, pOut, 6) * (1 - F(f, l2 - 6, 6))}>
          <line x1={620} x2={px(V, -2) - dOff + 4} y1={715} y2={dotsY - 28} stroke={C.red} strokeWidth={5} />
        </g>
        <Walk v={V} a={-3} b={-3 + 0.3 * wk} label={lblW > 0 ? '0.3' : undefined} o={wk} ls={56} yOff={-4} />
        <XDot v={V} x={x} label={NEG + '2.7'} r={15} ls={64} />
      </Stage>
      {ghost > 0.01 && (
        <div style={{ opacity: ghost, transform: `translateX(${shake}px)` }}>
          <Chip y={585} red={red}>{NEG}2 ?</Chip>
        </div>
      )}
      <TagC cx={230} y={650} start={pIn} out={pOut + 4} color={C.primary} size={50}>包括</TagC>
      <TagC cx={640} y={650} start={pOut} out={l2 - 6} color={C.red} size={50}>不包括</TagC>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * chip})`, opacity: Math.min(1, chip * 2) }}>
          <div style={{ background: C.card, borderRadius: 30, padding: '4px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
            <Tex tex={`${fl('-2.7')} = ${tN('-3')}`} size={84} />
          </div>
        </div>
      )}
      <EqC cx={540} y={1100} start={cueS(scene, 4, 'zero point three') + 4} tex={`${tN('-3')} + ${tF('0.3')} = ${tX('-2.7')}`} size={80} />
      <EqC cx={540} y={1205} start={cueS(scene, 4, 'at least zero')} tex={`0 \\le ${tF('\\{x\\}')} < 1`} size={76} />
    </>
  );
};

// ---- use: Example 1 ----
const SLOTS = [210, 110, 110, 110, 360];
const SUM = SLOTS.reduce((a, b) => a + b, 0);
const SX = SLOTS.reduce<number[]>((acc, w, i) => [...acc, (i ? acc[i - 1] + SLOTS[i - 1] / 2 : 0) + w / 2], []);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 540 - SUM / 2;
  const tSplit = cueS(scene, 0, 'Split it');
  const l1 = at(scene, 1);
  const tSix = cueS(scene, 1, 'n is six');
  const hit = cueS(scene, 1, 'six point six', { last: true });
  const toks = [tN('2n'), '+', tF('f'), '=', '12.6'];
  const chipO = F(f, l1 + 4, 8);
  const chip = (txt: string, color: string, cx: number) => (
    <div style={{ position: 'absolute', left: cx, top: 730, transform: `translateX(-50%) scale(${0.7 + 0.3 * chipO})`, opacity: chipO, background: color, color: '#fff', borderRadius: 26, padding: '2px 34px', fontSize: 92, fontWeight: 900, boxShadow: `0 10px 26px ${color}55` }}>{txt}</div>
  );
  const ans = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={hit + 40} />
      <Sfx at={l1 + 4} src={SFX.click} volume={0.3} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
      </div>
      <EqC cx={540} y={385} start={at(scene, 0, 0.02)} tex={`${tX('x')} + ${fl('x')} = 12.6`} size={96} card />
      <div style={{ position: 'absolute', left: x0, top: 560, width: SUM, height: 140, opacity: F(f, tSplit, 10) }}>
        {toks.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: SX[i] - SLOTS[i] / 2 + SLOTS[i] / 2, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
            <Tex tex={t} size={110} />
          </div>
        ))}
      </div>
      {chip('12', VIO, x0 + SX[0])}
      {chip('0.6', AMB, x0 + SX[2])}
      <EqC cx={540} y={880} start={tSix - 6} tex={`${tN('2n')} = 12 \\Rightarrow ${tN('n')} = ${tN('6')}`} size={84} />
      {ans > 0 && (
        <div style={{ position: 'absolute', left: 540, top: 1020, transform: `translateX(-50%) scale(${ans})`, background: C.green, color: '#fff', borderRadius: 48, padding: '2px 60px', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', fontFamily: NUNITO }}>
          6.6
        </div>
      )}
      <Confetti x={540} y={1090} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, scene.frames - 16, 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: out }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [BLU];
