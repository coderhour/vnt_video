import { interpolateColors, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Arc, BLUE, Board, CardBox, ChoiceRow, Chip, CHIME, G6, GREEN, GREY, inOut, Lbl, ORANGE, PURPLE, QCard, RED, six, Sp, Svg, TexAt, TICK, win, xs6 } from './parts';

const FAN = [-9, 6, -4, 8, -7, 5];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Board spots={six()} g={G6} />
    {xs6.map((x, i) => <CardBox key={i} x={x} y={195 + (i % 2) * 18} n={i + 1} w={130} h={170} fs={84} rot={FAN[i]} />)}
    <Chip x={470} y={660} color={PURPLE} start={2} cross={L(scene, 0, 0.7)}><Tex tex={'\\dfrac16'} size={60} /></Chip>
    <Chip x={880} y={684} color={RED} solid size={50} start={L(scene, 1, 0.1)}>no card in its own spot</Chip>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 0, 0.45), L(scene, 1, 0.2), L(scene, 2, 0.3), L(scene, 3, 0.45)];
  return (
    <>
      <QCard x={160} y={110} w={1600} size={52} marks={marks} />
      <ChoiceRow x={170} y={590} size={60} pulse={L(scene, 4, 0.1)} />
    </>
  );
};

// ============================================================ asked
const ORD_A = [2, 1, 3, 5, 6, 4];
const ORD_B = [4, 1, 5, 6, 3, 2];
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const out = L(scene, 0, 0.55);
  const spA: Sp[] = ORD_A.map((c, i) => ({ label: i + 1, card: c, cc: i === 2 && f >= out ? RED : undefined, ring: i === 2 && f >= out ? RED : undefined }));
  const spB: Sp[] = ORD_B.map((c, i) => ({ label: i + 1, card: c, tick: L(scene, 1, 0.2 + 0.1 * i) }));
  return (
    <>
      <Board spots={spA} g={G6} o={1 - ease(f, l1 - 6, 10)} />
      <Board spots={spB} g={G6} o={ease(f, l1 - 6, 10)} />
      <Chip x={1620} y={640} color={RED} solid size={64} start={out} end={l1}>OUT</Chip>
      <Chip x={1650} y={640} color={GREEN} solid size={64} start={L(scene, 1, 0.6)} end={l2}>IN</Chip>
      <TexAt x={960} y={650} w={1500} size={56} start={L(scene, 2, 0.35)} tex={'\\dfrac{\\text{IN orders with card 1 in spot 2}}{\\text{all IN orders}} = \\;?'} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1040} size={42} />
    <ChoiceRow x={100} y={520} size={52} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-spots
export const SolSpots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0);
  const spots = six((i) => {
    const s: Sp = {};
    if (i === 0) { s.cross = L(scene, 1, 0.08); s.dim = f >= l3 ? 0.35 : 1; return s; }
    const lit = L(scene, 1, 0.38 + 0.1 * (i - 1));
    if (f >= lit) s.ring = GREEN;
    if (i >= 1) { s.ghost = true; s.card = f >= L(scene, 2, 0.1 + 0.12 * (i - 1)) ? 1 : null; s.q = f >= L(scene, 2, 0.1 + 0.12 * (i - 1)); s.start = 0; }
    if (f >= l3) { if (i <= 2) s.pulse = true; else s.dim = 0.3; }
    return s;
  });
  return (
    <>
      <Board spots={spots} g={G6} />
      <CardBox x={960} y={180} n={1} w={150} h={200} fs={96} o={ease(f, 0, 12)} />
      <Chip x={820} y={650} color={GREEN} solid start={L(scene, 1, 0.6)} end={L(scene, 2, 0.1)}>5 spots left</Chip>
      <TexAt x={960} y={630} size={64} start={L(scene, 2, 0.5)} tex={'? + ? + ? + ? + ? = 1'} />
      <Chip x={820} y={745} color={PURPLE} solid start={L(scene, 3, 0.35)}>equal?</Chip>
    </>
  );
};

// ============================================================ sol1-swap
const ORD = [4, 1, 5, 6, 3, 2];
export const SolSwap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colAt = L(scene, 0, 0.7);
  const col = (n: number) => (f >= colAt ? (n === 2 ? BLUE : n === 3 ? ORANGE : undefined) : undefined);
  const f1 = L(scene, 1, 0.42), f2 = L(scene, 1, 0.68);
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const sw = inOut(f, l3 + Math.round((l4 - l3) * 0.42), 40);
  const arcY = 80 * Math.sin(Math.PI * sw);
  const spots: Sp[] = ORD.map((c, i) => {
    const s: Sp = { label: i + 1, lc: col(i + 1), card: c, cc: col(c), glow: i === 1 };
    if (i === 1) { s.label2 = 3; s.lc2 = ORANGE; s.flipL = f1; }
    if (i === 2) { s.label2 = 2; s.lc2 = BLUE; s.flipL = f2; }
    if (i === 5) { s.card2 = 3; s.cc2 = ORANGE; s.flipC = f1; }
    if (i === 4) { s.card2 = 2; s.cc2 = BLUE; s.flipC = f2; }
    if (i === 1) { s.dx = 240 * sw; s.dy = -arcY; }
    if (i === 2) { s.dx = -240 * sw; s.dy = arcY; }
    if (i === 1 && f >= L(scene, 3, 0) && f < L(scene, 3, 0.3)) s.pulse = true;
    return s;
  });
  const NE = ['4 \\neq 1', '1 \\neq 3', '5 \\neq 2', '6 \\neq 4', '2 \\neq 5', '3 \\neq 6'];
  // L4 stacked rows
  const xsS = [0, 1, 2, 3, 4, 5].map((k) => 960 + 130 * (k - 2.5));
  const gS = (cy: number) => ({ xs: xsS, cy, w: 100, h: 125, cw: 84, ch: 108, fs: 54, ls: 36, ly: cy + 95 });
  const rowA = [4, 1, 5, 6, 3, 2], rowB = [4, 5, 1, 6, 2, 3];
  const mk = (r: number[]): Sp[] => r.map((c, i) => ({ label: i + 1, card: c, cc: c === 2 ? BLUE : c === 3 ? ORANGE : undefined, lc: i === 1 ? undefined : undefined }));
  const o3 = 1 - ease(f, l4 - 6, 10);
  const o4 = ease(f, l4, 10) * (1 - ease(f, l5 - 6, 10));
  const o5 = ease(f, l5, 10);
  const five = [1, 2, 3, 4, 5].map((i) => xs6[i]);
  const spots5: Sp[] = six((i) => {
    if (i === 0) return { cross: l5, dim: 0.5 };
    const t = i <= 2 ? L(scene, 5, 0.05) : L(scene, 5, 0.5 + 0.1 * (i - 3));
    return { ring: f >= t ? GREEN : undefined };
  });
  return (
    <>
      <Board spots={spots} g={G6} o={o3} />
      {NE.map((t, i) => <TexAt key={i} x={xs6[i]} y={625} w={220} size={52} start={L(scene, 2, 0.15 + 0.09 * i)} end={l3 - 4} tex={t} color={i === 1 ? PURPLE : C.ink} />)}
      <Chip x={800} y={760} color={GREEN} solid start={L(scene, 2, 0.75)} end={l3}>still no match</Chip>
      {/* L4: both orders stacked */}
      <div style={{ opacity: o4 }}>
        <Board spots={mk(rowA)} g={gS(270)} />
        <Board spots={mk(rowB)} g={gS(580)} />
        <Lbl x={960} y={110} start={l4} size={44} color={PURPLE}>card 1 in spot 2</Lbl>
        <Lbl x={960} y={700} start={l4} size={44} color={PURPLE}>card 1 in spot 3</Lbl>
        <Arc a={[960, 395]} b={[960, 495]} bend={0} color={C.ink} start={L(scene, 4, 0.3)} both w={9} />
        <Lbl x={1000} y={420} start={L(scene, 4, 0.3)} size={44} align="left" w={400}>trade 2 and 3</Lbl>
        <Svg>
          {[0, 1, 2, 3, 4].map((k) => {
            const p = ease(f, L(scene, 4, 0.55 + 0.07 * k), 10);
            return [140 + 75 * k, 1500 + 75 * k].map((x) => (
              <g key={x} opacity={0.35 * p}>
                <line x1={x} y1={270} x2={x} y2={580} stroke={C.muted} strokeWidth={4} />
                <circle cx={x} cy={270} r={14} fill={GREY} /><circle cx={x} cy={580} r={14} fill={GREY} />
              </g>
            ));
          })}
        </Svg>
      </div>
      {/* L5: the five spots are equal */}
      <div style={{ opacity: o5 }}>
        <Board spots={spots5} g={G6} />
        <Lbl x={960} y={610} start={L(scene, 5, 0.05)} size={64}>spot 2 = spot 3</Lbl>
        <Lbl x={960} y={685} start={L(scene, 5, 0.12)} size={48} color={C.muted}>equally likely</Lbl>
        {[[1, 2], [2, 3], [3, 4], [4, 5]].map(([a, b], k) => (
          <Arc key={k} a={[xs6[a] + 20, 270]} b={[xs6[b] - 20, 270]} bend={-110} color={GREEN} both start={L(scene, 5, 0.3 + 0.07 * k)} />
        ))}
        <Chip x={860} y={760} color={GREEN} solid start={L(scene, 5, 0.7)}>equal</Chip>
      </div>
    </>
  );
};

// ============================================================ sol1-add
export const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = ease(f, L(scene, 0, 0.4), 24);
  const g = ease(f, L(scene, 1, 0.71), 12);
  return (
    <>
      <Lbl x={960} y={195} size={52} start={2}>1 whole</Lbl>
      <Svg>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={360 + 240 * i + 6 * cut} y={300} width={240 - 12 * cut} height={120} rx={14 * cut} fill={i === 0 ? interpolateColors(g, [0, 1], [C.violetSoft, GREEN]) : C.violetSoft} stroke={i === 0 && g > 0 ? GREEN : PURPLE} strokeWidth={4} />
        ))}
      </Svg>
      {[2, 3, 4, 5, 6].map((k, i) => <Lbl key={k} x={480 + 240 * i} y={440} size={44} w={230} start={L(scene, 0, 0.5 + 0.06 * i)} color={i === 0 && g > 0.5 ? GREEN : C.ink}>spot {k}</Lbl>)}
      <div style={{ position: 'absolute', left: 560, top: 540, width: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, opacity: win(f, L(scene, 1, 0.4)) }}>
        <Tex tex={'1 \\div 5 ='} size={88} />
        <span style={{ opacity: g }}><Tex tex={'\\dfrac15'} size={96} color={GREEN} /></span>
      </div>
      <Answer x={1660} y={680} value="B" start={L(scene, 1, 0.95)} chime={CHIME} />
    </>
  );
};
