import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';
import { AB, AMB_T, DOWN, Dim, DimM, F, FigP, G1, LEFT, R2Dims, TRow, type PS, type TT } from './figp';
import { AMB, CHIME, Eq, Say, TICK, Tag, VIO, pulse, tA, tB, view, win } from './parts';

const centre = (y: number, children: React.ReactNode, extra?: React.CSSProperties) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...extra }}>{children}</div>
);
const Pillc: React.FC<{ bg: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg, size = 46, children, style }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

// ---- choice chips (KaTeX) with grey/green states and tags below ----
export type CS = { show: number; right?: number; dim?: number; tag?: { text: string; show: number } };
export const Ch: React.FC<{ x: number; y: number; items: string[]; st: CS[]; size?: number; minW?: number }> = ({ x, y, items, st, size = 56, minW }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, alignItems: 'flex-start' }}>
    {items.map((tex, i) => {
      const c = st[i];
      const right = c.right ?? 0;
      const dim = c.dim ?? 0;
      const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
      const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
      return (
        <div key={i} style={{ position: 'relative', opacity: c.show, transform: `translateY(${(1 - c.show) * 20}px)`, background: bg, color: fg, borderRadius: 18, padding: '10px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, minWidth: minW, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ opacity: 0.6, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={tex} size={size} color={fg} />
          {c.tag && <div style={{ position: 'absolute', left: -30, right: -30, top: '100%', marginTop: 6, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: c.tag.show }} dangerouslySetInnerHTML={{ __html: c.tag.text }} />}
        </div>
      );
    })}
  </div>
);

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const top: TT[] = [
    { tex: '52^2', tag: { t: 'a', color: VIO, show: F(f, T(2, 0.4)) } },
    { tex: '-' },
    { tex: '48^2', tag: { t: 'b', color: AMB, show: F(f, T(2, 0.75)) } },
    { tex: '= \\;?' },
  ];
  const hit = T(4, 0.78);
  const chip = pop(f, hit);
  return (
    <>
      <TRow x={0} center={960} y={235} toks={top.map((t) => ({ ...t, show: F(f, T(0, 0.45)) }))} size={110} />
      {centre(455, <Pillc bg={C.primary} size={46}>square − square → difference of squares</Pillc>, { ...fadeUp(f, T(1, 0.35)) })}
      <TRow x={0} center={960} y={580} toks={[{ tex: `(52-48)(52+48)`, show: F(f, T(3, 0.3)) }]} size={84} />
      <TRow x={0} center={960} y={710} toks={[{ tex: '= 4 \\times 100', show: F(f, T(4, 0.15)) }, { tex: '= 400', show: F(f, hit - 2, 6), color: '#21c45d' }]} size={84} />
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 1420, top: 690, transform: `scale(${chip})`, background: C.green, color: '#fff', borderRadius: 40, padding: '2px 44px', fontSize: 104, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>400</div>
      )}
      <Stage>
        <Confetti x={1560} y={750} start={T(4, 0.97)} seed={5} />
      </Stage>
      <Chime2 at={T(4, 0.97)} />
    </>
  );
};

import { Audio, Sequence } from 'remotion';
const Chime2: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---- Figure E2: two squares in the proof's 7 : 3 shape, no numbers ----
export const M50 = view(260, 600, 50);
const E2Fig: React.FC<{ o: number; la: number; lsq: number; dx?: number; dy?: number; hideSmall?: boolean }> = ({ o, la, lsq }) => (
  <g opacity={o}>
    <rect x={M50([0, 7])[0]} y={M50([0, 7])[1]} width={350} height={350} fill={VIO} fillOpacity={0.14} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <rect x={M50([10, 3])[0]} y={M50([10, 3])[1]} width={150} height={150} fill={AMB} fillOpacity={0.25} stroke={AMB} strokeWidth={4} strokeLinejoin="round" />
    <DimM m={M50} a={[0, 0]} b={[7, 0]} n={DOWN} t="a" size={50} d={20} o={la} />
    <DimM m={M50} a={[10, 0]} b={[13, 0]} n={DOWN} t="b" size={50} d={20} o={la} />
    <AB p={M50([3.5, 3.5])} t="a²" size={92} o={lsq} />
    <AB p={M50([11.5, 1.5])} t="b²" size={62} o={lsq} />
  </g>
);
const CH2 = ['1', '2', '3', '4', '6'];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 120, display: 'flex', justifyContent: 'center', gap: 30 }}>
        <Pillc bg={C.violet} style={fadeUp(f, T(0, 0.55))}>whole-number sides</Pillc>
        <Pillc bg={C.primary} style={fadeUp(f, T(1, 0.2))}>big − small = 45</Pillc>
        <Pillc bg={C.blue} style={fadeUp(f, T(2, 0.05))}>how many pairs?</Pillc>
      </div>
      <Stage>
        <E2Fig o={ease(f, T(0, 0.1), 14)} la={F(f, T(0, 0.8))} lsq={F(f, T(1, 0.1))} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, width: 400, top: 520, fontSize: 40, fontWeight: 700, color: C.muted, opacity: F(f, T(0, 0.8)) }}>(not to scale)</div>
      <Ch x={150} y={715} items={CH2} st={CH2.map((_, i) => ({ show: F(f, T(2, 0.45 + i * 0.1), 10) }))} size={60} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 120, display: 'flex', justifyContent: 'center', gap: 30 }}>
        <Pillc bg={C.violet}>whole-number sides</Pillc>
        <Pillc bg={C.primary}>big − small = 45</Pillc>
        <Pillc bg={C.blue}>how many pairs?</Pillc>
      </div>
      <Stage>
        <E2Fig o={1} la={1} lsq={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, width: 400, top: 520, fontSize: 40, fontWeight: 700, color: C.muted }}>(not to scale)</div>
      <Ch x={150} y={715} items={CH2} st={CH2.map(() => ({ show: 1 }))} size={60} />
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
      {void f}
    </>
  );
};

// =====================================================================================
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const PX = 1000;
  // L1: slide the small square into the corner, cut it away
  const s1 = ease(f, T(0, 0.45), 30);
  const placed = T(0, 0.45) + 32;
  const inFig = f >= placed;
  const kAway = ease(f, T(0, 0.67), 24);
  // L2: cut + replay of R2's move in about 1.5 s
  const c0 = T(1, 0.1);
  const mvs = [0, 1, 2, 3].map((i) => ease(f, c0 + 14 + i * 12, 11));
  const rect = ease(f, c0 + 14 + 4 * 12 + 4, 12);
  const sPS: PS = {
    o: 1, tint: 1, sq: 1 - kAway, l: kAway, amb: 1, ks: kAway, ko: 1 - ease(f, T(0, 0.67) + 10, 14),
    cut: ease(f, c0, 8), cut2: ease(f, c0 + 4, 8), mv: mvs, blue: 0, green: rect, gridO: 0,
  };
  // L4 onwards: the figure gives way to the three unit-grid rectangles
  const figOut = 1 - ease(f, T(3, 0.0), 10);
  const lab45 = F(f, T(0, 0.8)) * (1 - ease(f, c0, 6));
  // three to-scale rectangles (13 px per unit)
  const U = 13;
  const rects: { w: number; h: number; y: number; ly: number; a: number; b: number; tag: Pt }[] = [
    { w: 1, h: 45, y: 250, ly: 165, a: 1, b: 45, tag: [0, 0] },
    { w: 3, h: 15, y: 400, ly: 305, a: 3, b: 15, tag: [0, 0] },
    { w: 5, h: 9, y: 575, ly: 485, a: 5, b: 9, tag: [0, 0] },
  ];
  const odd = (i: number) => F(f, T(5, 0.15 + i * 0.22), 10);
  const grid = (r: (typeof rects)[number], o: number) => {
    const W = r.b * U; // long side horizontal
    const H = r.a * U;
    return (
      <g key={r.y} opacity={o}>
        <rect x={120} y={r.y} width={W} height={H} fill={G1} stroke={C.ink} strokeWidth={3} />
        {Array.from({ length: r.b + 1 }, (_, i) => <line key={`x${i}`} x1={120 + i * U} y1={r.y} x2={120 + i * U} y2={r.y + H} stroke={C.ink} strokeWidth={1.2} opacity={0.2} />)}
        {Array.from({ length: r.a + 1 }, (_, i) => <line key={`y${i}`} x1={120} y1={r.y + i * U} x2={120 + W} y2={r.y + i * U} stroke={C.ink} strokeWidth={1.2} opacity={0.2} />)}
      </g>
    );
  };
  const rO = (i: number) => F(f, T(3, 0.2 + i * 0.22), 12);
  const tabO = (i: number) => (i === 0 ? F(f, T(6, 0.35)) : F(f, T(7, 0.1 + (i - 1) * 0.45)));
  const g9 = T(8, 0.7);
  const st: CS[] = [
    { show: F(f, T(8, 0.0), 10), dim: ease(f, T(9, 0.0), 8), tag: { text: 'first pair only', show: F(f, T(9, 0.08)) } },
    { show: F(f, T(8, 0.0), 10), dim: ease(f, T(9, 0.45), 8), tag: { text: 'missed a pair', show: F(f, T(9, 0.5)) } },
    { show: F(f, T(8, 0.0), 10), right: ease(f, g9, 8) },
    { show: F(f, T(8, 0.0), 10), dim: ease(f, T(10, 0.5), 8), tag: { text: 'no 4th pair', show: F(f, T(10, 0.55)) } },
    { show: F(f, T(8, 0.0), 10), dim: ease(f, T(10, 0.0), 8), tag: { text: 'both orders', show: F(f, T(10, 0.05)) } },
  ];
  const abO = F(f, T(0, 0.05));
  const gridOut = 1 - ease(f, T(3, 0.0), 10);
  const l2o = 1 - ease(f, T(5, 0.0), 10);
  const odd2 = [1, 2, 3].map((_, i) => odd(i));
  const pair = (i: number, a: string, b: string): TT[] => [
    { tex: a, tag: { t: 'odd', color: C.green, show: odd2[i] } },
    { tex: '\\times' },
    { tex: b, tag: { t: 'odd', color: C.green, show: odd2[i] } },
  ];
  return (
    <>
      <Stage>
        {!inFig && (
          <g opacity={ease(f, 2, 10)}>
            <rect x={M50([0, 7])[0]} y={M50([0, 7])[1]} width={350} height={350} fill={VIO} fillOpacity={0.14} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
            <rect x={M50([10, 3])[0] - 300 * s1} y={M50([10, 3])[1] + (-200) * s1} width={150} height={150} fill={AMB} fillOpacity={0.25} stroke={AMB} strokeWidth={4} strokeLinejoin="round" />
            <DimM m={M50} a={[0, 0]} b={[7, 0]} n={DOWN} t="a" size={50} d={20} o={abO} />
            <DimM m={M50} a={[10, 0]} b={[13, 0]} n={DOWN} t="b" size={50} d={20} o={abO * (1 - s1)} />
            <AB p={M50([3.5, 3.5])} t="a²" size={92} o={F(f, T(0, 0.3))} />
            <AB p={M50([11.5, 1.5])} t="b²" size={62} o={F(f, T(0, 0.3)) * (1 - s1)} />
          </g>
        )}
        {inFig && (
          <g opacity={figOut}>
            <FigP m={M50} s={sPS} />
            <AB p={M50([3.5, 3.5])} t="a²" size={92} o={(1 - kAway) * (1 - ease(f, c0, 6))} />
            <DimM m={M50} a={[0, 0]} b={[7, 0]} n={DOWN} t="a" size={50} d={20} o={abO * (1 - ease(f, c0 + 4, 8))} />
            <AB p={M50([3.2, 1.6])} t="45" size={78} o={lab45} />
            <AB p={M50([5, 2])} t="45" size={78} o={rect * (1 - 0)} />
            <DimM m={M50} a={[0, 0]} b={[10, 0]} n={DOWN} t="a+b" size={50} d={20} o={F(f, T(1, 0.55))} />
            <DimM m={M50} a={[0, 0]} b={[0, 4]} n={LEFT} t="a-b" size={50} d={20} o={F(f, T(1, 0.45))} />
            <R2Dims m={M50} mv={mvs} size={50} o={0} />
          </g>
        )}
        {rects.map((r, i) => grid(r, rO(i)))}
      </Stage>
      {/* panel rows */}
      <Eq x={PX} y={125} start={T(0, 0.45)} out={T(5, 0.0)} tex={`${tA()}^2 - ${tB()}^2 = 45`} size={64} />
      <Eq x={PX} y={240} start={T(1, 0.08)} out={T(5, 0.0)} tex={`(${tA()}-${tB()})(${tA()}+${tB()}) = 45`} size={64} />
      {/* L3: tags on the rectangle */}
      <div style={{ position: 'absolute', left: 150, top: 300, opacity: F(f, T(2, 0.1)) * figOut * (1 - ease(f, T(3, 0.0), 8)), display: 'flex', gap: 24 }}>
        <Pillc bg={C.violet} size={40}>a − b: smaller</Pillc>
        <Pillc bg={AMB} size={40}>a + b: bigger</Pillc>
      </div>
      {/* L4 labels of the three rectangles */}
      {rects.map((r, i) => (
        <div key={i} style={{ opacity: rO(i) }}>
          <TRow x={120} y={r.ly} size={60} toks={[{ tex: String(r.a) }, { tex: '\\times' }, { tex: String(r.b) }].map((t, j) => (j === 1 ? t : { ...t, tag: { t: 'odd', color: C.green, show: odd2[i] } }))} />
        </div>
      ))}
      {/* L5 */}
      <Eq x={PX} y={360} start={T(4, 0.1)} out={T(5, 0.0)} tex={`(${tA()}-${tB()}) + (${tA()}+${tB()}) = 2${tA()}`} size={60} />
      <Eq x={PX} y={470} start={T(4, 0.3)} out={T(5, 0.0)} tex={`(${tA()}+${tB()}) - (${tA()}-${tB()}) = 2${tB()}`} size={60} />
      <Eq x={830} y={570} start={T(4, 0.62)} tex={`${tA()} = \\text{average}`} size={52} />
      <Eq x={1330} y={570} start={T(4, 0.8)} tex={`${tB()} = \\text{half the gap}`} size={52} />
      {/* tables */}
      {[`1,\\ 45 \\;\\to\\; ${tA()} = 23,\\ ${tB()} = 22`, `3,\\ 15 \\;\\to\\; ${tA()} = 9,\\ ${tB()} = 6`, `5,\\ 9 \\;\\to\\; ${tA()} = 7,\\ ${tB()} = 2`].map((tex, i) => (
        <div key={i} style={{ position: 'absolute', left: 780, top: [160, 300, 480][i], opacity: tabO(i), transform: `translateY(${(1 - tabO(i)) * 20}px)`, whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={56} />
        </div>
      ))}
      {/* choices + answer */}
      <Ch x={330} y={665} items={CH2} st={st} size={56} minW={230} />
      <Chime2 at={T(8, 0.97)} />
      <Stage>
        <Confetti x={1000} y={730} start={T(8, 0.97)} seed={11} />
      </Stage>
      {void [l2o, gridOut, win, pulse, Answer, Dim, Say, Tag, Eq]}
    </>
  );
};

// =====================================================================================
const P3 = ['(5+1)', '(5^2+1)', '(5^4+1)', '(5^8+1)'];
const CH3 = ['\\dfrac{5^{8}-1}{4}', '\\dfrac{5^{16}-1}{6}', '\\dfrac{5^{16}-1}{4}', '5^{16}-1', '\\dfrac{5^{32}-1}{4}'];
const ChX = 100;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const shows = [F(f, T(0, 0.35)), F(f, T(0, 0.8)), F(f, T(1, 0.15)), F(f, T(1, 0.5))];
  return (
    <>
      <TRow x={0} center={960} y={150} size={88} toks={[...P3.map((tex, i) => ({ tex, show: shows[i] })), { tex: '= \\;?', show: F(f, T(1, 0.85)) }]} />
      <Ch x={ChX} y={330} items={CH3} st={[F(f, T(2, 0.2)), F(f, T(2, 0.65)), F(f, T(3, 0.1)), F(f, T(3, 0.55)), F(f, T(4, 0.1))].map((show) => ({ show }))} size={58} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <TRow x={0} center={960} y={150} size={88} toks={[...P3.map((tex) => ({ tex })), { tex: '= \\;?' }]} />
    <Ch x={ChX} y={330} items={CH3} st={CH3.map(() => ({ show: 1 }))} size={58} />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1920} y={1310} tick={TICK} />
    </div>
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const B = C.blue;
  const c1 = T(1, 0.32); // (5-1) joins
  const s2 = T(2, 0.6); // (5-1)(5+1) -> (5^2-1)
  const t4 = T(3, 0.08); // a / b tags
  const s3 = T(4, 0.6);
  const s4 = T(5, 0.5);
  const s5 = T(6, 0.55);
  const s6 = T(7, 0.4);
  const win2 = (a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  const row = (y: number, toks: TT[], a: number, b: number | undefined, size = 72) => {
    const o = win2(a, b);
    return o > 0 ? <div style={{ opacity: o }}><TRow x={0} center={960} y={y} toks={toks} size={size} /></div> : null;
  };
  const glow = pulse(f, T(0, 0.15), T(0, 0.55));
  const slot = win2(T(0, 0.55)) * (1 - ease(f, T(1, 0.3), 8));
  const Y = 190;
  const hl2 = pulse(f, T(2, 0.1), T(2, 0.55));
  const ladder = F(f, T(6, 0.5));
  const slide = ease(f, T(7, 0.05), 22);
  return (
    <>
      {row(Y, P3.map((tex) => ({ tex: tex.replace('+1', '+{\\color{#0cc281}1}'), hl: glow * 0.6 })), 0, c1)}
      {slot > 0 && <div style={{ position: 'absolute', left: 520, top: Y + 8, width: 190, height: 110, border: `5px dashed ${B}`, borderRadius: 18, opacity: slot }} />}
      {row(Y, [
        { tex: '(5-1)', color: B, show: F(f, c1 + 2), hl: hl2 },
        { tex: '(5+1)', hl: hl2 },
        ...P3.slice(1).map((tex) => ({ tex })),
      ], c1, s2)}
      {row(Y, [{ tex: '(5^2-1)' }, { tex: '(5^2+1)' }, { tex: '(5^4+1)' }, { tex: '(5^8+1)' }], s2, t4)}
      {row(Y, [
        { tex: '(5^2', tag: { t: 'a', color: VIO, show: F(f, T(3, 0.25)) }, hl: 0.8 },
        { tex: '-1)', tag: { t: 'b', color: AMB, show: F(f, T(3, 0.4)) }, hl: 0.8 },
        { tex: '(5^2+1)', hl: 0.8 },
        { tex: '(5^4+1)' },
        { tex: '(5^8+1)' },
      ], t4, s3)}
      <Eq x={760} y={400} start={T(4, 0.15)} out={T(5, 0.0)} tex="(5^2)^2 = 5^4" size={68} />
      {row(Y, [{ tex: '(5^4-1)' }, { tex: '(5^4+1)' }, { tex: '(5^8+1)' }], s3, s4)}
      {row(Y, [{ tex: '(5^8-1)' }, { tex: '(5^8+1)' }], s4, s5)}
      {row(Y, [{ tex: '5^{16}-1' }], s5, s6, 96)}
      {row(Y - 10, [{ tex: '\\dfrac{5^{16}-1}{4}', color: '#21c45d' }], s6, undefined, 96)}
      <div style={{ position: 'absolute', left: 1480, top: Y + 130, opacity: F(f, T(1, 0.6)) * (1 - ease(f, s6 + 6, 8)), transform: `translate(${-520 * slide}px, ${20 * slide}px)` }}>
        <Pillc bg={B} size={52}>÷ 4</Pillc>
      </div>
      <Eq x={230} y={340} start={T(1, 0.62)} out={T(2, 0.2)} tex="{\color{#3c83f6}5 - 1 = 4}" size={64} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 400, display: 'flex', justifyContent: 'center', opacity: ladder * (1 - ease(f, T(7, 0.0), 8)) }}>
        <Tex tex="2 \xrightarrow{\times 2} 4 \xrightarrow{\times 2} 8 \xrightarrow{\times 2} 16" size={64} />
      </div>
      <Stage>
        <Confetti x={960} y={300} start={T(7, 0.97)} seed={21} />
      </Stage>
      <Chime2 at={T(7, 0.97)} />
      <Ch x={100} y={545} items={CH3} st={[
        { show: F(f, T(7, 0.4)), dim: ease(f, T(10, 0.0), 8), tag: { text: 'one factor short', show: F(f, T(10, 0.05)) } },
        { show: F(f, T(7, 0.4)), dim: ease(f, T(9, 0.0), 8), tag: { text: '÷ 6 instead', show: F(f, T(9, 0.05)) } },
        { show: F(f, T(7, 0.4)), right: ease(f, T(7, 0.88), 8) },
        { show: F(f, T(7, 0.4)), dim: ease(f, T(8, 0.0), 8), tag: { text: 'forgot ÷ 4', show: F(f, T(8, 0.05)) } },
        { show: F(f, T(7, 0.4)), dim: ease(f, T(10, 0.45), 8), tag: { text: 'one too many<br>×(5<sup>16</sup>+1)', show: F(f, T(10, 0.5)) } },
      ]} size={52} />
    </>
  );
};
