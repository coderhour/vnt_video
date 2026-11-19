import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, AMB, BLU, Card, Chime, Chip, Eq, F, GRN, INK, MUT, Parchment, PartTag, RED, Show, T, TEAL, VIO, tA, tB, tG, tV, win } from './parts';

// ===================================================================================== Figure D (long division that never ends)
const ghostTex = (k: number) => {
  const n = 98 - k;
  const len = 3 + ((k * 7) % 4);
  return range(len).map((i) => `x^{${n - i * 2}}`).join('+') + '+\\cdots';
};

/** The long-division bracket with the pile of ghost rows. `tt` = frames of pile growth, `grey` 0..1, `stamp` = frame the stamp lands (or Infinity). */
const FigD: React.FC<{ tt: number; grey: number; stamp: number; xf?: { s: number; tx: number; ty: number }; stampOn?: boolean }> = ({ tt, grey, stamp, xf = { s: 1, tx: 0, ty: 0 }, stampOn = true }) => {
  const f = useCurrentFrame();
  const pos = tt / 8;
  const stampP = pop(f, stamp);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${xf.tx}px, ${xf.ty}px) scale(${xf.s})` }}>
      {/* bracket */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 470 400 C 470 340, 490 300, 500 285 L 1250 285" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      </svg>
      {/* divisor box */}
      <div style={{ position: 'absolute', left: 190, top: 290, border: `6px solid ${AMB}`, borderRadius: 18, padding: '2px 22px', background: C.card }}>
        <Tex tex={`x-${tA('1')}`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 505, top: 292 }}>
        <Tex tex="x^{100}+1" size={80} />
      </div>
      {/* ghost quotient */}
      <div style={{ position: 'absolute', left: 520, top: 205, opacity: 0.35 * (1 - grey * 0.4), filter: 'blur(5px)' }}>
        <Tex tex={range(Math.min(7, Math.floor(pos * 0.9) + 1)).map((i) => `x^{${99 - i}}`).join('+') + '+\\cdots'} size={44} />
      </div>
      {/* ghost rows */}
      {range(40).map((k) => {
        if (pos < k) return null;
        const y = 410 + 46 * (pos - k);
        if (y > 830) return null;
        const o = 0.35 * (1 - grey * 0.45) * ease(y, 410, 14) * (1 - ease(y, 770, 55));
        return (
          <div key={k} style={{ position: 'absolute', left: 520 + ((k * 37) % 90), top: y, opacity: o, filter: 'blur(6px)', color: INK, whiteSpace: 'nowrap' }}>
            <Tex tex={ghostTex(k)} size={40} />
          </div>
        );
      })}
      {/* stamp */}
      {stampOn && stampP > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: 1380, top: 385, transform: `translateX(-50%) scale(${0.55 + 0.45 * Math.min(1.1, stampP)}) rotate(-3deg)`, opacity: Math.min(1, stampP * 1.5), whiteSpace: 'nowrap', background: C.card, borderRadius: 24, border: `6px solid ${AMB}`, padding: '10px 28px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
            <Tex tex={`x=${tA('1')}:\\;\\; 1^{100}+1=${tG('2')}`} size={58} />
          </div>
          <div style={{ position: 'absolute', left: 1480, top: 560, width: 150, height: 150, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, stamp + 10)})`, boxShadow: '0 14px 34px rgba(12,194,129,0.35)' }}>2</div>
        </>
      )}
    </div>
  );
};

const SHRINK = { s: 0.45, tx: 70 - 190 * 0.45 + 20, ty: 175 - 200 * 0.45 };

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const freeze = A(scene, 0, 0.66);
  const stamp = A(scene, 0, 0.84);
  const shr = ease(f, A(scene, 1, 0.05), 20);
  const xf = { s: 1 + (SHRINK.s - 1) * shr, tx: SHRINK.tx * shr, ty: SHRINK.ty * shr };
  const tt = Math.min(f, freeze) + 40; // pile already running at frame 0
  const grey = ease(f, freeze, 14);
  return (
    <>
      <FigD tt={tt} grey={grey} stamp={stamp} xf={xf} />
      <Chime at={A(scene, 0, 0.95)} />
    </>
  );
};

// --------------------------------------------------------------------------------------------- intro2
const MiniGrid: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={260} height={190} viewBox="0 0 260 190">
    {range(5).map((c) => <rect key={c} x={50 + c * 40} y={0} width={36} height={22} rx={5} fill={BLU} opacity={0.75} />)}
    {range(3).map((r) => <rect key={r} x={0} y={30 + r * 44} width={36} height={40} rx={5} fill={VIO} opacity={0.75} />)}
    {range(3).map((r) => range(5).map((c) => <rect key={`${r}${c}`} x={50 + c * 40} y={30 + r * 44} width={36} height={40} rx={7} fill="#fff" stroke={C.line} strokeWidth={3} />))}
  </svg>
);

export const Intro2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = A(scene, 0, 0.2);
  const a2 = A(scene, 0, 0.4);
  return (
    <>
      <FigD tt={160} grey={1} stamp={-100} xf={SHRINK} />
      <Card x={200} y={500} w={640} h={290} a={a1} style={{ transform: `translateX(${(1 - ease(f, a1, 16)) * -200}px)` }}>
        <div style={{ padding: '26px 34px', textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: AMB }}>Polynomials</div>
          <div style={{ marginTop: 40 }}><Tex tex={`P(x)\\div(x-${tA('a')})`} size={64} /></div>
        </div>
      </Card>
      <Card x={1080} y={500} w={640} h={290} a={a2} style={{ transform: `translateX(${(1 - ease(f, a2, 16)) * 200}px)` }}>
        <div style={{ padding: '26px 34px', textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: VIO }}>Whole numbers</div>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}><svg width={260} height={190} /></div>
        </div>
      </Card>
      <div style={{ opacity: ease(f, a2 + 6, 12) }}><MiniGrid x={1270} y={598} /></div>
      <Show x={1300} y={290} a={A(scene, 0, 0.72)} c w={400}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 64, fontWeight: 900, transform: `scale(${1 + 0.12 * Math.max(0, win(f, A(scene, 0, 0.74), A(scene, 0, 0.88)))})` }}>AMC 10</div>
      </Show>
    </>
  );
};

// ===================================================================================== says-rt
export const SaysRt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, A(scene, 3, 0), 16);
  const cardY = 300 + (252 - 300) * mv;
  const cardS = 1 + (0.7 - 1) * mv;
  const fadeCond = 1 - ease(f, A(scene, 3, 0), 8);
  // Figure L (long division), left side
  const rows = [
    { tex: `{\\color{${C.muted}}x+5}`, key: 'q' },
  ];
  const r0 = A(scene, 3, 0.04);
  const st = 12;
  const rowA = (i: number) => r0 + st * i;
  const lit = ease(f, A(scene, 3, 0.62), 10);
  const boxOn = ease(f, A(scene, 3, 0.86), 10);
  const t5 = A(scene, 4, 0);
  const strike = ease(f, A(scene, 4, 0.78), 14);
  const divO = 1 - 0.7 * strike;
  const FX = 150;
  return (
    <>
      <PartTag n={1} big a={0} />
      {/* formula card */}
      <div style={{ position: 'absolute', left: 960, top: cardY, transform: `translate(-50%, -50%) scale(${cardS})`, background: C.card, borderRadius: 34, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '24px 50px', display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', ...({ opacity: F(f, A(scene, 1, 0.1), 10) } as object) }}>
        <div style={{ opacity: F(f, A(scene, 1, 0.12), 10) }}><Tex tex={`P(x)\\div(x-${tA('a')})`} size={76} /></div>
        <div style={{ opacity: F(f, A(scene, 1, 0.62), 10) }}><Tex tex={`\\Rightarrow\\ \\text{remainder } ${tG('P(')}${tA('a')}${tG(')')}`} size={76} /></div>
      </div>
      <div style={{ opacity: fadeCond }}>
        <Show x={960} y={430} c w={1200} a={A(scene, 2, 0.04)}>
          <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>divisor = x − (a number)</div>
        </Show>
        <Show x={960} y={545} c w={1200} a={A(scene, 2, 0.45)}>
          <div style={{ background: C.card, borderRadius: 26, padding: '10px 40px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 36 }}>
            <Tex tex={`x+3=x-(${tA('-3')})`} size={62} />
            <div style={{ opacity: F(f, A(scene, 2, 0.8), 8) }}><Tex tex={`a=${tA('-3')}`} size={62} /></div>
          </div>
        </Show>
      </div>
      {/* Figure L */}
      <Show x={140} y={398} a={rowA(0)} d={8}><Tex tex={`x-${tA('2')}`} size={56} /></Show>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, rowA(0), 8) * divO }}>
        <path d="M 338 480 C 338 440, 352 418, 360 410 L 735 410" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <line x1={375} y1={556} x2={720} y2={556} stroke={INK} strokeWidth={4} opacity={ease(f, rowA(2), 6)} />
        <line x1={375} y1={706} x2={720} y2={706} stroke={INK} strokeWidth={4} opacity={ease(f, rowA(4), 6)} />
      </svg>
      <div style={{ opacity: divO }}>
        <Show x={375} y={398} a={rowA(0)} d={8}><Tex tex="x^2+3x+5" size={56} /></Show>
        <Show x={575} y={322} a={rowA(1)}>
          <Tex tex="x+5" size={56} color={lit > 0.5 ? C.ink : C.muted} />
        </Show>
        <Show x={375} y={470} a={rowA(1)} d={8}><Tex tex="-(x^2-2x)" size={56} /></Show>
        <Show x={515} y={562} a={rowA(2)} d={8}><Tex tex="5x+5" size={56} /></Show>
        <Show x={380} y={628} a={rowA(3)} d={8}><Tex tex="-(5x-10)" size={56} /></Show>
        <Show x={615} y={712} a={rowA(4)} d={8}>
          <div style={{ border: `${boxOn > 0.1 ? 5 : 0}px solid ${GRN}`, borderRadius: 14, padding: '0 14px', margin: '-4px -19px', background: boxOn > 0.1 ? C.primarySoft : 'transparent' }}><Tex tex={tG('15')} size={64} /></div>
        </Show>
      </div>
      {/* the divisor's amber 2 is already coloured; strike line */}
      {strike > 0.01 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={140} y1={330} x2={140 + 640 * strike} y2={330 + 440 * strike} stroke={C.muted} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
        </svg>
      )}
      {/* P(2) row */}
      <Show x={1010} y={380} a={t5 + 10}>
        <Tex tex={`P(${tA('2')})=${tA('2')}^2+3\\cdot${tA('2')}+5`} size={60} />
      </Show>
      <Show x={1010} y={470} a={A(scene, 4, 0.28)}>
        <Tex tex="=4+6+5" size={60} />
      </Show>
      <Show x={1010} y={560} a={A(scene, 4, 0.5)}>
        <Tex tex={`=${tG('15')}`} size={72} />
      </Show>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        <path d="M 1130 640 C 1050 790, 860 800, 760 745" fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - ease(f, A(scene, 4, 0.5), 18))} opacity={ease(f, A(scene, 4, 0.5), 4)} />
        <path d="M 782 758 L 756 748 L 770 722" fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, A(scene, 4, 0.5) + 14, 4)} />
      </svg>
    </>
  );
};

// ===================================================================================== says-crt
export const SaysCrt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = A(scene, 3, 0.08);
  const l5 = A(scene, 4, 0.08);
  const swap = ease(f, l5, 12);
  return (
    <>
      <PartTag n={2} a={0} />
      <Parchment x={1320} y={125} a={A(scene, 0, 0.55)}>puzzle, 1,500+ years old</Parchment>
      <Card x={160} y={215} w={1600} h={250} a={A(scene, 1, 0)}>
        <div style={{ position: 'absolute', left: 50, top: 30, fontSize: 56, fontWeight: 800 }}>
          <Show x={0} y={0} a={A(scene, 1, 0.1)} style={{ position: 'relative' as const }}>
            <Tex tex={`${tV('m')},\\ ${tB('n')}`} size={64} />
            <span style={{ marginLeft: 20 }}>share no factor but 1</span>
          </Show>
        </div>
        <div style={{ position: 'absolute', left: 1100, top: 30, fontSize: 56 }}>
          <Show x={0} y={0} a={A(scene, 1, 0.78)} style={{ position: 'relative' as const }}>
            <Tex tex={`${tV('m=3')},\\ \\ ${tB('n=5')}`} size={62} />
          </Show>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 140, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>
          <Show x={0} y={0} a={l4} style={{ position: 'relative' as const }}>
            <span style={{ opacity: 1 - swap, position: swap > 0.5 ? 'absolute' : 'static' }}>
              exactly <b style={{ fontWeight: 900, color: GRN }}>ONE</b> number from 0 to <Tex tex={`${tV('m')}\\cdot${tB('n')}-1`} size={56} />
            </span>
          </Show>
          {swap > 0.01 && (
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: swap }}>
              exactly <b style={{ fontWeight: 900, color: GRN }}>ONE</b> number from 0 to <Tex tex="14" size={60} />
              <span style={{ marginLeft: 30 }}><Tex tex={`${tV('3')}\\cdot${tB('5')}-1=14`} size={48} /></span>
            </div>
          )}
        </div>
      </Card>
      <Chip x={440} y={510} a={A(scene, 2, 0.12)} border={VIO} c w={640}><span>÷ <span style={{ color: VIO }}>3</span> →</span><span>remainder</span><span style={{ color: GRN, fontSize: 56 }}>2</span></Chip>
      <Chip x={1120} y={510} a={A(scene, 2, 0.58)} border={BLU} c w={640}><span>÷ <span style={{ color: BLU }}>5</span> →</span><span>remainder</span><span style={{ color: GRN, fontSize: 56 }}>3</span></Chip>
      {/* big 8 */}
      <Show x={865} y={600} a={A(scene, 4, 0.62)}>
        <div style={{ width: 190, height: 190, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 34px rgba(12,194,129,0.35)', transform: `scale(${pop(f, A(scene, 4, 0.62))})` }}>8</div>
      </Show>
    </>
  );
};
