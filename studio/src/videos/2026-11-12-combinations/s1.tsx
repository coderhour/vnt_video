import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, F, Chp, Ln, SvgText, Tk, lerp, rng } from './fig';
import { HFig, HP } from './hfig';
import { AMB, BLU, Eq, GRN, Say, Tag, TEAL, TokRow, VIO, pulse, ta, tg, tn, tk, tt, win, type Tok } from './parts';

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = rng(6).map((i) => F(f, at(scene, 0, 0.06 + i * 0.05), 8));
  const l1 = at(scene, 1, 0);
  const all = F(f, at(scene, 1, 0.02), 10);
  const fade = 1 - F(f, l1, 10);
  const g = (t: number) => F(f, at(scene, 0, t), 10);
  const toks: Tok[] = [
    { tex: '7', show: g(0.46) },
    { tex: '\\times', show: g(0.5) },
    { tex: '6', show: g(0.54) },
    { tex: '=', show: g(0.6) },
    { tex: '42', color: TEAL, show: g(0.66) },
    { tex: '?', color: C.red, show: g(0.78) },
  ];
  const stamp = pop(f, at(scene, 0, 0.9));
  const cnt = pop(f, at(scene, 1, 0.08));
  const title = F(f, at(scene, 1, 0.5), 14);
  return (
    <>
      <Stage>
        <HFig p0={sp} p0o={1 - all} all={all} allW={4} mark={g(0.4)} />
        <g opacity={g(0.36) * fade} transform="translate(1180 190)">
          <circle r={62} fill={TEAL} />
          <text x={0} y={2} fontSize={80} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">6</text>
        </g>
        {stamp > 0 && (
          <g opacity={fade} transform={`translate(1566 395) scale(${stamp})`}>
            <line x1={-52} y1={-52} x2={52} y2={52} stroke={C.red} strokeWidth={20} strokeLinecap="round" />
            <line x1={52} y1={-52} x2={-52} y2={52} stroke={C.red} strokeWidth={20} strokeLinecap="round" />
          </g>
        )}
        {cnt > 0 && (
          <g transform={`translate(1360 560) scale(${cnt})`}>
            <circle r={110} fill={GRN} />
            <text x={0} y={4} fontSize={128} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">21</text>
          </g>
        )}
      </Stage>
      <div style={{ opacity: fade }}>
        <TokRow x={1100} y={330} toks={toks} size={96} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 36, display: 'flex', justifyContent: 'center', fontSize: 112, fontWeight: 900, color: C.ink, opacity: title, transform: `translateY(${(1 - title) * -20}px)` }}>
        Combinations
      </div>
    </>
  );
};

// =====================================================================================
const AX = [220, 400, 580, 760];
const PAIRS: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const PT = [0.06, 0.17, 0.28, 0.42, 0.53, 0.68];
const PL = ['AB', 'AC', 'AD', 'BC', 'BD', 'CD'];
const PX = [1100, 1260, 1420, 1100, 1260, 1100];
const PY = [300, 300, 300, 420, 420, 540];

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const out0 = 1 - F(f, l1, 10);
  const tokO = [0.3, 0.45, 0.6, 0.75].map((t) => F(f, at(scene, 1, t), 10));
  const chipT = PT.map((t) => at(scene, 2, t));
  const ring = (k: number) => PAIRS.reduce((m, [a, b], i) => (a === k || b === k ? Math.max(m, pulse(f, chipT[i] - 2, chipT[i] + 22)) : m), 0);
  const slideT = at(scene, 3, 0.3);
  const sl = F(f, slideT, 22);
  const ghost = sl > 0 ? (1 - F(f, slideT + 24, 8)) : 0;
  const cardT = at(scene, 4, 0.2);
  return (
    <>
      <Say x={960} y={190} w={1400} align="center" start={at(scene, 0, 0.05)} out={l1} size={84} weight={900}>
        Order <span style={{ color: GRN }}>doesn't matter</span>
      </Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 360, display: 'flex', justifyContent: 'center', gap: 50, opacity: out0 }}>
        {['team', 'group of books', 'handshake'].map((t, i) => (
          <div key={t} style={{ background: C.card, border: `5px solid ${GRN}`, borderRadius: 28, padding: '14px 40px', fontSize: 64, fontWeight: 900, opacity: F(f, at(scene, 0, 0.5 + i * 0.17), 10), transform: `translateY(${(1 - F(f, at(scene, 0, 0.5 + i * 0.17), 10)) * 20}px)` }}>
            {t}
          </div>
        ))}
      </div>
      <Stage>
        {PAIRS.map(([a, b], i) => {
          const o = win(f, chipT[i], chipT[i] + 20);
          const x0 = AX[a];
          const x1 = AX[b];
          const h = 34 * (b - a) + 20;
          return o > 0 ? <path key={i} d={`M ${x0} 290 Q ${(x0 + x1) / 2} ${290 - h * 2} ${x1} 290`} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" opacity={o} /> : null;
        })}
        {AX.map((x, i) => (
          <Tk key={i} cx={x} cy={330} l={'ABCD'[i]} o={tokO[i]} ring={ring(i)} />
        ))}
        {PL.map((l, i) => (
          <Chp key={l} cx={PX[i] + 65} cy={PY[i] + 45} w={130} h={90} t={l} stroke={GRN} fill="rgba(12,194,129,0.12)" o={F(f, chipT[i], 8)} sc={0.85 + 0.15 * pop(f, chipT[i])} />
        ))}
        {ghost > 0 && <Chp cx={lerp(1165, 1165, sl)} cy={lerp(720, 345, sl)} w={130} h={90} t="BA" stroke={TEAL} dash="10 8" o={ghost} color={TEAL} />}
      </Stage>
      <div style={{ position: 'absolute', left: 1590, top: 340, width: 220, height: 220, borderRadius: 110, background: GRN, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at(scene, 2, 0.88))})` }}>6</div>
      <Tag x={1100} y={205} start={at(scene, 3, 0.62)} color={AMB} size={44}>same pair</Tag>
      <Eq x={110} y={500} start={cardT} tex={`\\binom{${tn('4')}}{${tk('2')}} = ${tg('6')}`} size={104} />
      <Eq x={620} y={510} start={at(scene, 4, 0.6)} tex={`C(${tn('4')},\\ ${tk('2')})`} size={92} />
      <Say x={110} y={720} w={1100} start={cardT + 14} size={56} weight={900}>
        <span style={{ color: BLU }}>4</span> choose <span style={{ color: VIO }}>2</span>
      </Say>
    </>
  );
};

// =====================================================================================
const cardTex = (v: { num: boolean; den: boolean; br: boolean }) => {
  const c = (on: boolean, col: string) => (on ? col : 'transparent');
  const num = `{\\color{${c(v.num, TEAL)}}{\\color{${c(v.num, BLU)}}n}\\times({\\color{${c(v.num, BLU)}}n}-1)\\times\\cdots}`;
  const den = `{\\color{${c(v.den, AMB)}}{\\color{${c(v.den, VIO)}}k}\\times({\\color{${c(v.den, VIO)}}k}-1)\\times\\cdots\\times 1}`;
  const top = `{\\color{${c(v.br, VIO)}}\\overbrace{${num}}^{\\scriptstyle k\\text{ numbers}}}`;
  const bot = `{\\color{${c(v.br, VIO)}}\\underbrace{${den}}_{\\scriptstyle k\\text{ numbers}}}`;
  return `\\binom{${tn('n')}}{${tk('k')}} = \\dfrac{${top}}{${bot}}`;
};

/** Stack of cumulative layers drawn on top of each other (identical layout; hidden parts are transparent). */
const Layers: React.FC<{ x: number; y: number; size: number; layers: { tex: string; start: number }[] }> = ({ x, y, size, layers }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', whiteSpace: 'nowrap' }}>
      {layers.map((l, i) => (
        <div key={i} style={{ gridArea: '1 / 1', opacity: ease(f, l.start, 10) }}>
          <Tex tex={l.tex} size={size} />
        </div>
      ))}
    </div>
  );
};

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const l3 = at(scene, 3, 0);
  const pillsOut = 1 - g(3, 0);
  const rowOut = 1 - g(2, 0);
  const toks: Tok[] = [
    { tex: `\\binom{${tn('4')}}{${tk('2')}}`, show: g(1, 0.12) },
    { tex: '=', show: g(1, 0.2) },
    { tex: `\\dfrac{${tt('4 \\times 3')}}{${ta('2 \\times 1')}}`, show: g(1, 0.3) },
    { tex: '=', show: g(1, 0.52) },
    { tex: `\\dfrac{${tt('12')}}{${ta('2')}}`, show: g(1, 0.58) },
    { tex: '=', show: g(1, 0.78) },
    { tex: `${tg('6')}`, show: g(1, 0.84) },
  ];
  const pills: [string, string][] = [['k different things from n', VIO], ["order doesn't matter", GRN], ['no repeats', BLU]];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${1 - 0.38 * F(f, at(scene, 1, 0), 18)})`, transformOrigin: '80px 100px' }}>
        <Card x={60} y={100} w={1500} h={580} o={g(0, 0.05)} />
        <Layers
          x={130}
          y={118}
          size={88}
          layers={[
            { tex: cardTex({ num: false, den: false, br: false }), start: at(scene, 0, 0.1) },
            { tex: cardTex({ num: true, den: false, br: false }), start: at(scene, 0, 0.3) },
            { tex: cardTex({ num: true, den: true, br: false }), start: at(scene, 0, 0.55) },
            { tex: cardTex({ num: true, den: true, br: true }), start: at(scene, 0, 0.8) },
          ]}
        />
      </div>
      <div style={{ opacity: rowOut }}>
        <TokRow x={110} y={480} toks={toks} size={72} />
        <div style={{ position: 'absolute', left: 1060, top: 490, opacity: g(1, 0.9) }}>
          <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 90, top: 500, display: 'flex', gap: 26, opacity: pillsOut }}>
        {pills.map(([t, c], i) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '12px 34px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', opacity: g(2, 0.25 + i * 0.22), transform: `translateY(${(1 - g(2, 0.25 + i * 0.22)) * 20}px)` }}>
            {t}
          </div>
        ))}
      </div>
      <Eq x={110} y={480} start={l3 + 10} tex={`5! = ${tt('5')}\\times${tt('4')}\\times${tt('3')}\\times${tt('2')}\\times${tt('1')}`} size={76} />
      <Say x={1020} y={498} start={at(scene, 3, 0.7)} size={52} weight={900} w={700}><span style={{ color: TEAL }}>5!</span> = &ldquo;5 factorial&rdquo;</Say>
      <Card x={60} y={595} w={1160} h={225} o={g(4, 0.35)} />
      <Eq x={110} y={612} start={at(scene, 4, 0.35)} tex={`\\binom{${tn('n')}}{${tk('k')}} = \\dfrac{${tn('n')}!}{${ta(`${tk('k')}!`)}\\,${ta(`(${tn('n')}-${tk('k')})!`)}}`} size={80} />
    </>
  );
};
void [Ln, SvgText];
