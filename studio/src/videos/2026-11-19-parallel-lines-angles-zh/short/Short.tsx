import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chev, GRN, Ln, Sec, Txt, VIO, pol } from '../geo';
import { ChkS, FigP, Glow, N, PL, SECS, SecLab, T0, U0, type SecFn } from '../kit';
import { Chime, SLUG, view, win } from '../parts';

export { SLUG };

// Formula short, ~40 s: hook (figure P, 8 angles, 2 sizes) -> proof (one crossing, copy of line m slides down onto n)
// -> use (Example 1: same-side 62 + x = 180) -> reveal (= frame 0). Every number is in the long video's verify.py (62, 118, 180, 70/110).

const TXT = {
  chip: 'AMC 8 · 核心公式',
  hook1: '8个角，',
  hook2a: '只有',
  hook2b: '2种大小？',
  tl: '\\text{左上}',
  tr: '\\text{右上}',
  copy: '复制直线m和它的4个角',
  slide: '平移不会转动它',
  match: '同样的位置：相等',
  cpair: 'C：和是180°',
};

const MS = view(95, 880, 66); // figure P, vertical layout
const K = 66;
const RU = 1.1;
const CT = MS(T0);
const KEYS = ['UR', 'UL', 'LL', 'LR'] as const;
const tc = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const bl = (s: string) => tc('#3c83f6', s);
const am = (s: string) => tc('#f59f0a', s);
const gr = (s: string) => tc('#0cc281', s);

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{TXT.chip}</div>
  </div>
);

const Pill: React.FC<{ y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ y, start, out, color, size = 54, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', ...s, opacity: o }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const CEq: React.FC<{ y: number; start: number; out?: number; tex: string; size?: number }> = ({ y, start, out, tex, size = 64 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', ...s, opacity: o }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '8px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={size} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------
const Fig0: React.FC<{ anim?: boolean }> = ({ anim }) => {
  const f = useCurrentFrame();
  const secs: SecFn = (_c, key) => {
    const blue = key === 'UL' || key === 'LR';
    return { o: 1, pulse: anim ? (blue ? PL(f, 42, 62) : PL(f, 68, 88)) : 0 };
  };
  return (
    <>
      <Stage>
        <FigP m={MS} arrows={1} rU={RU} secs={secs} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1090, textAlign: 'center', fontSize: 92, fontWeight: 900, lineHeight: 1.08, color: C.ink }}>
        {TXT.hook1}
        <br />
        {TXT.hook2a}
        <span style={{ color: BLU }}>{TXT.hook2b}</span>
      </div>
    </>
  );
};

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Fig0 anim />
    </PushIn>
  </>
);

// ---------------------------------------------------------------------------------
/** Copy of line m with T's four sectors, translated by d pixels. */
const Copy: React.FC<{ d: [number, number]; o: number; fo: number; lift: number; lineO: number }> = ({ d, o, fo, lift, lineO }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${d[0]} ${d[1]})`} style={lift > 0 ? { filter: `drop-shadow(0 ${10 * lift}px ${10 * lift}px rgba(30,40,80,0.35))` } : undefined}>
      <Ln a={MS([-1, 5])} b={MS([12, 5])} color={VIO} w={7} o={lineO} />
      {SECS.map((s) => (
        <Sec key={s.k} c={CT} r={RU * K} a0={s.a0} a1={s.a1} fill={s.col} fo={fo} stroke={VIO} w={3} />
      ))}
    </g>
  );

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const ph1 = w(1, 0);
  const ph2 = w(2, 0);
  const slideStart = w(2, 0.72);
  const land = w(3, 0.6);
  const sP = Math.min(1, Math.max(0, (f - slideStart) / (land - slideStart)));
  const sE = sP * sP * (3 - 2 * sP);
  const landed = f >= land;
  const bump = landed ? Math.max(0, 1 - (f - land) / 9) * 6 * Math.sin(((f - land) / 9) * Math.PI * 2) : 0;
  const lift = N(f, w(2, 0.5), 12) * (1 - N(f, land, 6));
  const nO = f < ph2 ? 0.2 : 0.2 + 0.8 * N(f, ph2, 14);
  const pair = (i: number) => PL(f, land + 4 + i * 9, land + 4 + i * 9 + 14);
  const secs: SecFn = (c, key) => {
    const i = KEYS.indexOf(key);
    if (c === 'U') return landed ? { o: N(f, land, 8), pulse: pair(i) } : { o: 0 };
    if (f < ph1) {
      const top = key === 'UL' || key === 'UR';
      return { o: top ? 1 : 0.35, pulse: top ? PL(f, w(0, 0.5), w(0, 0.78)) : 0 };
    }
    if (f < ph2) return { o: 1, pulse: key === 'UL' || key === 'LR' ? PL(f, w(1, 0.55), w(1, 0.8)) : PL(f, w(1, 0.8), w(1, 1.0)) };
    return { o: landed ? 0.6 : 0.35, pulse: landed ? pair(i) : 0 };
  };
  const letters = N(f, w(1, 0.3), 10) * (1 - N(f, ph2, 10));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={slideStart} src={SFX.click} volume={0.3} />
      <Sfx at={land} src={SFX.whoosh} volume={0.2} />
      {KEYS.map((_, i) => <Sfx key={i} at={land + 4 + i * 9} src={SFX.click} volume={0.25} />)}
      <Stage>
        <Glow a={MS([-1, 5])} b={MS([12, 5])} g={win(f, w(0, 0.1), ph1)} />
        <FigP m={MS} arrows={1} rU={RU} nO={nO} secs={secs} />
        {(['UL', 'LR', 'UR', 'LL'] as const).map((key) => {
          const a = key === 'UL' || key === 'LR';
          return <SecLab key={key} m={MS} c="T" k={key} text={a ? 'a' : '180° − a'} size={a ? 66 : 46} o={letters} rr={a ? 1.9 : 2.45} />;
        })}
        <Copy d={[1.82 * K * sE, 5 * K * sE + bump]} o={f >= w(2, 0.5) ? 1 : 0} fo={0.35 * (1 - N(f, land, 8))} lift={lift} lineO={landed ? 0.5 : 0.85} />
        {KEYS.map((key, i) => {
          const s = SECS.find((q) => q.k === key)!;
          return <ChkS key={key} p={pol(MS(U0), 2.6 * K, (s.a0 + s.a1) / 2)} o={N(f, land + 10 + i * 9, 6)} />;
        })}
      </Stage>
      <CEq y={1110} start={w(0, 0.45)} out={ph1} tex={`${bl(TXT.tl)} + ${am(TXT.tr)} = ${gr('180^\\circ')}`} size={60} />
      <CEq y={1110} start={w(1, 0.3)} out={ph2} tex={`${bl('a')},\\ ${am('180^\\circ - a')}`} size={84} />
      <Pill y={1120} start={w(2, 0.3)} out={w(3, 0)} color={VIO}>
        {TXT.copy}
      </Pill>
      <Pill y={1120} start={w(3, 0.05)} out={land} color={VIO}>
        {TXT.slide}
      </Pill>
      <Pill y={1120} start={land + 8} color={GRN}>
        {TXT.match}
      </Pill>
      <Chime at={w(3, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------------------------
// Example 1 (same figure as the long video: 62 and x on the same side)
const ME = view(60, 873, 64);
const KE = 64;
const T1: [number, number] = [5, 6];
const U1: [number, number] = [8.19, 0];
const LS = 60;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const hit = w(1, 0.88);
  const solved = N(f, hit, 6);
  const o0 = ease(f, 0, 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={w(1, 0.97)} />
      <Stage>
        <g opacity={o0}>
          {[6, 0].map((y, i) => (
            <g key={y}>
              <Ln a={ME([0, y])} b={ME([12, y])} color={C.ink} w={4} />
              <Chev p={ME([10.5, y])} a={0} />
              <Txt p={ME([12.55, y])} text={i === 0 ? 'm' : 'n'} size={LS} />
            </g>
          ))}
          <Ln a={ME([4.18, 7.55])} b={ME([9.01, -1.55])} color={C.ink} w={4} />
          <Sec c={ME(T1)} r={1.1 * KE} a0={298} a1={360} fill={BLU} fo={0.4} w={3} />
          <Txt p={pol(ME(T1), 2.1 * KE, 329)} text="62°" size={LS} color={BLU} />
          <Sec c={ME(U1)} r={1.1 * KE} a0={0} a1={118} fill={AMB} fo={0.4} w={3} />
          <g transform={`translate(${pol(ME(U1), 2.1 * KE, 59)[0]} ${pol(ME(U1), 2.1 * KE, 59)[1]}) scale(${1 + 0.25 * Math.sin(solved * Math.PI)}) translate(${-pol(ME(U1), 2.1 * KE, 59)[0]} ${-pol(ME(U1), 2.1 * KE, 59)[1]})`}>
            <Txt p={pol(ME(U1), 2.1 * KE, 59)} text={solved > 0.5 ? '118°' : 'x°'} size={LS} color={solved > 0.5 ? C.green : C.ink} />
          </g>
        </g>
      </Stage>
      <Pill y={1010} start={w(0, 0.5)} out={w(1, 0)} color={VIO}>
        {TXT.cpair}
      </Pill>
      <CEq y={1010} start={w(1, 0.05)} tex={`x = 180^\\circ - 62^\\circ`} size={72} />
      <Ans y={1235} start={hit} value="118°" />
      <Confetti x={540} y={1235} start={hit + 8} seed={7} />
    </>
  );
};

const Ans: React.FC<{ y: number; start: number; value: string }> = ({ y, start, value }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 540 - 105, top: y - 80, width: 210, height: 160, borderRadius: 80, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 12, 8) }}>
        <CtaPill start={at(scene, 0)} y={1565} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge={TXT.chip} font={ZH_FONT} captions="box" music={MUSIC} /> : null;
