import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices } from '../../lib/ui';
import {
  AMB, AnswerPill, Arrow, Box, bump, Card, fl, G, L, LaneGrid, lerp, M, NLine, OK, P, Pill, Pulse, QCard, QGEO, R, r, SLUG, SmallCountdown, T, Token, TopFormula, VGEO, Scaled,
} from './parts';
import type { RowDef, Spec } from './parts';

export { SLUG };

const NEVER = 1e9;
const ink = C.ink;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hb = bump(f, L(scene, 0, 0.3), 24), tb = bump(f, L(scene, 0, 0.62), 24), rb = bump(f, L(scene, 1, 0.1), 26);
  return (
    <>
      <Arrow x1={370} y1={440} x2={585} y2={300} a={-99} b={-98} color="#9aa1b0" />
      <Arrow x1={370} y1={460} x2={585} y2={600} a={-99} b={-98} color="#9aa1b0" />
      <Arrow x1={1010} y1={300} x2={1060} y2={400} a={-99} b={-98} color="#9aa1b0" w={8} />
      <Arrow x1={1010} y1={610} x2={1060} y2={500} a={-99} b={-98} color="#9aa1b0" w={8} />
      <Arrow x1={1160} y1={450} x2={1215} y2={450} a={-99} b={-98} color="#9aa1b0" w={8} />
      <Box cx={260} cy={450} w={220} h={190} border="#9aa1b0">
        <div style={{ fontSize: 38, color: C.muted }}>your score</div>
        <Tex tex="x" size={96} />
      </Box>
      <Box cx={800} cy={300} w={420} h={240} border={G} scale={1 + 0.1 * hb}>
        <div style={{ fontSize: 50, color: G, fontWeight: 900 }}>half ↓</div>
        <Tex tex={r`{\color{${G}}\left\lfloor\dfrac{x}{2}\right\rfloor}`} size={64} />
      </Box>
      <Box cx={800} cy={610} w={420} h={240} border={P} scale={1 + 0.1 * tb}>
        <div style={{ fontSize: 50, color: P, fontWeight: 900 }}>a third ↓</div>
        <Tex tex={r`{\color{${P}}\left\lfloor\dfrac{x}{3}\right\rfloor}`} size={64} />
      </Box>
      <T cx={1110} y={385} w={100} size={110} weight={900}>+</T>
      <Box cx={1500} cy={450} w={520} h={230} border={AMB} scale={1 + 0.1 * rb}>
        <Tex tex={r`=\ x\ ?`} size={110} />
      </Box>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={150} w={1600} />
    <M tex={r`\lfloor t\rfloor=\text{greatest whole number}\ \le t`} y={440} size={58} start={L(scene, 1, 0.25)} />
    <Choices x={640} y={640} start={() => -99} items={['1', '3', '5', '6', '7']} />
  </>
);

// ============================================================ asked
const px = (v: number) => 1220 + 520 * v;
const AY = 590;
const Arc: React.FC<{ d: string; color: string; a: number; head: [number, number] }> = ({ d, color, a, head }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 22);
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {p > 0.97 && <polygon points={`${head[0]},${head[1] + 8} ${head[0] - 14},${head[1] - 24} ${head[0] + 18},${head[1] - 22}`} fill={color} />}
    </svg>
  );
};
const Dot: React.FC<{ x: number; y: number; color: string; a: number }> = ({ x, y, color, a }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 8);
  return p > 0 ? <div style={{ position: 'absolute', left: x - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: color, transform: `scale(${p})`, boxShadow: '0 4px 10px rgba(30,40,80,.25)' }} /> : null;
};

const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  return (
    <>
      <M tex="x=-1" y={120} size={72} start={L(scene, 0, 0.05)} />
      <NLine y={AY} px={px} v0={-2} v1={1} ticks={[-2, -1, 0, 1]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[-0.5, -1 / 3].map((v) => <line key={v} x1={px(v)} y1={AY - 10} x2={px(v)} y2={AY + 10} stroke="#333" strokeWidth={4} />)}
      </svg>
      <Dot x={px(-0.5)} y={AY} color={G} a={L(scene, 0, 0.78)} />
      <M tex={r`-\tfrac12`} cx={px(-0.5)} y={650} w={160} size={52} color={G} start={L(scene, 0, 0.8)} end={l2} />
      <M tex={r`\left\lfloor-\tfrac12\right\rfloor=-1`} y={215} size={58} color={G} start={L(scene, 1, 0.45)} />
      <Arc d={`M${px(-0.5)} ${AY} Q830 470 ${px(-1)} ${AY}`} color={G} a={L(scene, 1, 0.3)} head={[px(-1), AY - 6]} />
      <T cx={450} y={500} w={400} size={46} color={G} start={L(scene, 1, 0.55)}>down = left</T>
      <Dot x={px(-1 / 3)} y={AY} color={P} a={L(scene, 2, 0.15)} />
      <M tex={r`-\tfrac13`} cx={px(-1 / 3)} y={650} w={160} size={52} color={P} start={L(scene, 2, 0.15)} />
      <Arc d={`M${px(-1 / 3)} ${AY} Q873 400 ${px(-1)} ${AY}`} color={P} a={L(scene, 2, 0.4)} head={[px(-1), AY - 6]} />
      <M tex={r`\left\lfloor-\tfrac13\right\rfloor=-1`} y={330} size={58} color={P} start={L(scene, 2, 0.55)} />
      <M tex={r`-1+(-1)=-2\neq-1\ \ {\color{${R}}\times}`} y={740} size={66} color={R} start={l3} end={l4} />
      <Pill cx={960} y={745} color={C.violet} start={L(scene, 4, 0.15)} size={54}>count every x that matches</Pill>
      {void l1}
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={250} w={1150} size={46} scale={0.82} />
    <Choices x={250} y={640} start={() => -99} items={['1', '3', '5', '6', '7']} />
    <SmallCountdown scene={scene} x={1540} y={640} />
  </>
);

// ============================================================ sol1-gap
const SolGap: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const whole = (cx: number, start: number) => (
    <Pill cx={cx} y={435} color={OK} start={start} end={l1} size={42}>whole</Pill>
  );
  return (
    <>
      <Box cx={540} cy={320} w={320} h={200} border={G} start={L(scene, 0, 0.05)} end={l1}><Tex tex={fl(2, G)} size={64} /></Box>
      <T cx={750} y={265} w={100} size={90} weight={900} start={L(scene, 0, 0.1)} end={l1}>+</T>
      <Box cx={960} cy={320} w={320} h={200} border={P} start={L(scene, 0, 0.1)} end={l1}><Tex tex={fl(3, P)} size={64} /></Box>
      <T cx={1160} y={265} w={100} size={90} weight={900} start={L(scene, 0, 0.12)} end={l1}>=</T>
      <Box cx={1330} cy={320} w={160} h={200} border={AMB} start={L(scene, 0, 0.15)} end={l1}><Tex tex="x" size={80} /></Box>
      {whole(540, L(scene, 0, 0.5))}
      {whole(960, L(scene, 0, 0.62))}
      {whole(1330, L(scene, 0, 0.88))}
      <TopFormula b={3} start={L(scene, 1, 0.05)} wantStart={L(scene, 1, 0.5)} travel={L(scene, 1, 0.8)} />
    </>
  );
};

// ============================================================ sol1-table
type TRow = { x: number; t: number[] }; // times: label, floor2, floor3, left, gap
const COLX = [380, 700, 1020, 1340, 1660];
const Cellt: React.FC<{ cx: number; y: number; at: number; children: React.ReactNode; green?: boolean; w?: number }> = ({ cx, y, at, children, green, w = 270 }) => {
  const f = useCurrentFrame();
  const o = ease(f, at, 8);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: 70, borderRadius: 16, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, background: green ? OK : '#fff', color: green ? '#fff' : ink, border: `4px solid ${green ? OK : C.line}`, opacity: o, transform: `scale(${0.9 + 0.1 * o})` }}>
      {children}
    </div>
  );
};
const SolTable: SceneComponent = ({ scene }) => {
  const rows: TRow[] = [
    { x: 0, t: [L(scene, 0, 0.2), L(scene, 0, 0.42), L(scene, 0, 0.5), L(scene, 0, 0.62), L(scene, 0, 0.72)] },
    { x: 1, t: [L(scene, 1, 0.05), L(scene, 1, 0.3), L(scene, 1, 0.42), L(scene, 1, 0.58), L(scene, 1, 0.85)] },
    { x: 2, t: [L(scene, 2, 0.02), L(scene, 2, 0.12), L(scene, 2, 0.2), L(scene, 2, 0.32), L(scene, 2, 0.6)] },
    { x: 3, t: [L(scene, 2, 0.35), L(scene, 2, 0.45), L(scene, 2, 0.52), L(scene, 2, 0.6), L(scene, 2, 0.85)] },
    { x: 4, t: [L(scene, 3, 0.05), L(scene, 3, 0.3), L(scene, 3, 0.45), L(scene, 3, 0.6), L(scene, 3, 0.8)] },
    { x: 5, t: [L(scene, 4, 0.05), L(scene, 4, 0.2), L(scene, 4, 0.3), L(scene, 4, 0.5), L(scene, 4, 0.7)] },
  ];
  const heads = [r`x`, r`{\color{${G}}\lfloor x/2\rfloor}`, r`{\color{${P}}\lfloor x/3\rfloor}`, r`\text{left side}`, r`\text{gap}`];
  const gp = (x: number) => x - Math.floor(x / 2) - Math.floor(x / 3);
  return (
    <>
      <TopFormula b={3} wantStart={-99} />
      {heads.map((h, i) => <Cellt key={i} cx={COLX[i]} y={205} at={L(scene, 0, 0.05)}><Tex tex={h} size={50} /></Cellt>)}
      {rows.map((rw, k) => {
        const y = 290 + 80 * k;
        const f2 = Math.floor(rw.x / 2), f3 = Math.floor(rw.x / 3), g = gp(rw.x);
        return (
          <React.Fragment key={k}>
            <Cellt cx={COLX[0]} y={y} at={rw.t[0]}>{rw.x}</Cellt>
            <Cellt cx={COLX[1]} y={y} at={rw.t[1]}><span style={{ color: G }}>{f2}</span></Cellt>
            <Cellt cx={COLX[2]} y={y} at={rw.t[2]}><span style={{ color: P }}>{f3}</span></Cellt>
            <Cellt cx={COLX[3]} y={y} at={rw.t[3]}>{f2 + f3}</Cellt>
            <Cellt cx={COLX[4]} y={y} at={rw.t[4]} green={g === 0}>{g}{g === 0 ? ' ✓' : ''}</Cellt>
          </React.Fragment>
        );
      })}
    </>
  );
};

// ============================================================ sol1-jump
const JumpRows: RowDef[] = [{ label: '+6', d: 6 }, { label: 'start', d: 0 }, { label: '\u22126', d: -6 }, { label: '\u221212', d: -12 }];
const SolJump: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l4 = L(scene, 4, 0);
  return (
    <>
      <TopFormula b={3} wantStart={-99} />
      {/* L0 */}
      <M tex={r`6=2\times3`} cx={560} y={440} w={800} size={90} color={P} start={L(scene, 0, 0.1)} end={l1} />
      <Box cx={1300} cy={290} w={220} h={90} border={AMB} start={L(scene, 0, 0.5)} end={l1}><Tex tex="x" size={60} /></Box>
      <Arrow x1={1300} y1={345} x2={1300} y2={500} a={L(scene, 0, 0.6)} b={L(scene, 0, 0.75)} color={P} end={l1} />
      <T cx={1470} y={400} w={200} size={64} weight={900} color={P} start={L(scene, 0, 0.7)} end={l1}>{'\u22126'}</T>
      <Box cx={1300} cy={555} w={260} h={90} border={P} start={L(scene, 0, 0.75)} end={l1}><Tex tex={r`x-6`} size={60} /></Box>
      {/* L1 */}
      <M tex={r`{\color{${G}}\dfrac{x-6}{2}=\dfrac{x}{2}-3}`} y={195} size={62} start={L(scene, 1, 0.1)} end={l2} />
      <T cx={960} y={385} size={42} color={C.muted} start={L(scene, 1, 0.35)} end={l2}>a whole step, so the floor drops the same</T>
      <M tex={r`{\color{${P}}\dfrac{x-6}{3}=\dfrac{x}{3}-2}`} y={465} size={62} start={L(scene, 1, 0.55)} end={l2} />
      <T cx={960} y={655} size={42} color={C.muted} start={L(scene, 1, 0.8)} end={l2}>a whole step, so the floor drops the same</T>
      {/* L2, L3 */}
      <M tex={r`\text{left side drops: }{\color{${G}}3}+{\color{${P}}2}=5`} y={225} size={60} start={L(scene, 2, 0.2)} end={l4} />
      <M tex={r`x\ \text{drops: }6`} y={330} size={60} color={P} start={L(scene, 2, 0.45)} end={l4} />
      <M tex={r`\text{gap changes: }(-6)-(-5)=-1`} y={435} size={60} start={L(scene, 2, 0.7)} end={l4} />
      <Pill cx={560} y={600} color={P} start={L(scene, 3, 0.1)} end={l4} size={52}>{'↓ jump down: gap \u22121'}</Pill>
      <Pill cx={1370} y={600} color={G} start={L(scene, 3, 0.5)} end={l4} size={52}>{'↑ jump up: gap +1'}</Pill>
      {/* L4 */}
      <LaneGrid geo={QGEO} cols={6} b={3} rows={JumpRows.map((x) => ({ ...x, labelA: L(scene, 4, 0.05) }))} spec={(k, c): Spec | undefined => (k === 1 ? { a: L(scene, 4, 0.05 + 0.1 * c) } : undefined)} />
    </>
  );
};

// ============================================================ sol1-land
const LandRows: RowDef[] = [{ label: '+6', d: 6, labelA: 0 }, { label: 'start', d: 0, labelA: -99 }, { label: '\u22126', d: -6 }, { label: '\u221212', d: -12 }];
const GREENS: [number, number][] = [[1, 0], [2, 1], [2, 2], [2, 3], [2, 4], [3, 5]];
const SolLand: SceneComponent = ({ scene }) => {
  const arr = [L(scene, 2, 0.4), L(scene, 2, 0.6), L(scene, 2, 0.78), L(scene, 2, 0.96)];
  const rows: RowDef[] = [
    { ...LandRows[0], labelA: L(scene, 5, 0.05) }, LandRows[1], { ...LandRows[2], labelA: L(scene, 2, 0.1) }, { ...LandRows[3], labelA: L(scene, 3, 0.55) },
  ];
  const spec = (k: number, c: number): Spec | undefined => {
    if (k === 1) return { a: -99, g: c === 0 ? L(scene, 0, 0.3) : undefined, p: c >= 1 && c <= 4 ? [L(scene, 1, 0.3 + 0.1 * (c - 1)), 0] : undefined };
    if (k === 2) {
      if (c >= 1 && c <= 4) return { a: arr[c - 1], g: arr[c - 1] + 2 };
      if (c === 5) return { a: L(scene, 3, 0.36) };
      return { a: L(scene, 5, 0.12) };
    }
    if (k === 3) return c === 5 ? { a: L(scene, 3, 0.7), g: L(scene, 3, 0.72) } : { a: L(scene, 5, 0.2 + 0.06 * c) };
    return { a: L(scene, 5, 0.05 + 0.05 * c) };
  };
  const f = useCurrentFrame();
  const gx = (k: number, c: number) => [QGEO.colX(c), QGEO.rowY(k)] as const;
  return (
    <>
      <TopFormula b={3} wantStart={-99} wantEnd={L(scene, 6, 0.5)} />
      <LaneGrid geo={QGEO} cols={6} b={3} rows={rows} spec={spec} />
      {[1, 2, 3, 4].map((c) => <Token key={c} geo={QGEO} from={[1, c]} to={[2, c]} t0={arr[c - 1] - 12} t1={arr[c - 1]} />)}
      <Token geo={QGEO} from={[1, 5]} to={[2, 5]} t0={L(scene, 3, 0.22)} t1={L(scene, 3, 0.36)} />
      <Token geo={QGEO} from={[2, 5]} to={[3, 5]} t0={L(scene, 3, 0.55)} t1={L(scene, 3, 0.7)} />
      {/* L4 check */}
      <Box cx={400} cy={262} w={520} h={135} border={G} start={L(scene, 4, 0.12)} end={L(scene, 5, 0)}><Tex tex={r`-\dfrac72=-3\tfrac12\to{\color{${G}}-4}`} size={46} /></Box>
      <Box cx={940} cy={262} w={520} h={135} border={P} start={L(scene, 4, 0.4)} end={L(scene, 5, 0)}><Tex tex={r`-\dfrac73=-2\tfrac13\to{\color{${P}}-3}`} size={46} /></Box>
      <Box cx={1470} cy={262} w={500} h={135} border={OK} start={L(scene, 4, 0.7)} end={L(scene, 5, 0)}><Tex tex={r`-4+(-3)=-7\ \checkmark`} size={46} /></Box>
      {f >= L(scene, 4, 0.1) && f < L(scene, 5, 0) && (
        <div style={{ position: 'absolute', left: gx(3, 5)[0] - 112, top: gx(3, 5)[1] - 70, width: 224, height: 140, borderRadius: 26, border: `8px solid ${AMB}`, boxSizing: 'border-box', opacity: ease(f, L(scene, 4, 0.1), 8) }} />
      )}
      {/* L5 dots */}
      <T cx={130} y={168} w={120} size={60} weight={900} color={C.muted} start={L(scene, 5, 0.2)}>⋮</T>
      <T cx={130} y={775} w={120} size={60} weight={900} color={C.muted} start={L(scene, 5, 0.4)}>⋮</T>
      {/* L6 count */}
      {GREENS.map(([k, c], i) => {
        const a = L(scene, 6, 0.12 + 0.08 * i);
        const o = ease(f, a, 8);
        return o > 0 ? (
          <div key={i} style={{ position: 'absolute', left: QGEO.colX(c) - 100 - 14, top: QGEO.rowY(k) - 58 - 16, width: 44, height: 44, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${o})` }}>{i + 1}</div>
        ) : null;
      })}
      <AnswerPill x={1720} y={795} w={320} text="D · 6" size={56} start={L(scene, 6, 0.62)} chimeAt={L(scene, 6, 0.96)} />
    </>
  );
};

// ============================================================ sol2-piece
const CHOP = r`{\color{${AMB}}\text{chopped}}`;
const Bar: React.FC<{ y: number; w: number; pw: number; color: string; a: number; cut: number; label: string; end: number }> = ({ y, w, pw, color, a, cut, label, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  const p = ease(f, cut, 20);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 340, top: y, width: w, height: 90, borderRadius: 18, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>
      <div style={{ position: 'absolute', left: 340 + w + 6 + 60 * p, top: y - 6 * p, width: pw, height: 90, borderRadius: 18, border: `6px dashed ${AMB}`, background: 'rgba(245,159,10,0.2)', boxSizing: 'border-box', transform: `rotate(${5 * p}deg)` }} />
    </div>
  );
};
const SolPiece: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <M tex={r`{\color{${G}}\dfrac{x}{2}}`} x={150} y={265} w={150} size={62} start={L(scene, 0, 0.1)} end={l1} />
      <Bar y={285} w={800} pw={190} color={G} a={L(scene, 0, 0.1)} cut={L(scene, 0, 0.5)} label="floor" end={l1} />
      <M tex={r`{\color{${P}}\dfrac{x}{3}}`} x={150} y={450} w={150} size={62} start={L(scene, 0, 0.3)} end={l1} />
      <Bar y={470} w={620} pw={130} color={P} a={L(scene, 0, 0.3)} cut={L(scene, 0, 0.5)} label="floor" end={l1} />
      <T cx={1300} y={560} w={600} size={48} color={AMB} start={L(scene, 0, 0.7)} end={l1}>the chopped pieces</T>
      <M tex={r`{\color{${G}}\dfrac x2}+{\color{${P}}\dfrac x3}=\dfrac{3x}{6}+\dfrac{2x}{6}=\dfrac{5x}{6}`} y={185} size={54} start={L(scene, 1, 0.25)} />
      <M tex={r`\dfrac{5x}{6}-${CHOP}=x`} y={335} size={54} start={L(scene, 2, 0.35)} />
      <M tex={r`-${CHOP}=x-\dfrac{5x}{6}=\dfrac{x}{6}`} y={490} size={54} start={L(scene, 3, 0.3)} />
      <M tex={r`\boxed{x=-6\times${CHOP}}`} y={665} size={74} start={L(scene, 4, 0.5)} />
    </>
  );
};

// ============================================================ sol2-combos
const CCOL = [740, 1170], CROW = [352, 470, 588];
const COLHEAD = [r`\text{chop }0`, r`\text{chop }{\color{${G}}\tfrac12}`];
const ROWHEAD = [r`\text{chop }0`, r`\text{chop }{\color{${P}}\tfrac13}`, r`\text{chop }{\color{${P}}\tfrac23}`];
const COLV = ['0', '-3'], ROWV = ['0', '-2', '-4'];
const SUMS = [[0, -3], [-2, -5], [-4, -7]];
const CHECKS = [['0=0+0', '-3=-2-1'], ['-2=-1-1', '-5=-3-2'], ['-4=-2-2', '-7=-4-3']];
const SolCombos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const sfx = (tex: string, a: number) => <span style={{ opacity: ease(f, a, 10), marginLeft: 8 }}><Tex tex={tex} size={48} /></span>;
  const order = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]];
  const chkOrder = [[1, 1], [0, 0], [0, 1], [1, 0], [2, 0], [2, 1]];
  return (
    <>
      <M tex={r`\boxed{x=-6\times${CHOP}}`} y={105} size={56} start={-99} />
      <Box cx={330} cy={255} w={380} h={84} border="#9aa1b0" start={l2}><Tex tex={r`\times(-6)`} size={50} /></Box>
      {COLHEAD.map((h, c) => (
        <Box key={c} cx={CCOL[c]} cy={255} w={420} h={84} border={c ? G : '#9aa1b0'} start={L(scene, 0, 0.3 + 0.3 * c)}>
          <div style={{ display: 'flex', alignItems: 'center' }}><Tex tex={h} size={46} />{sfx(r`\to ${COLV[c]}`, L(scene, 2, 0.35 + 0.1 * c))}</div>
        </Box>
      ))}
      {ROWHEAD.map((h, k) => (
        <Box key={k} cx={330} cy={CROW[k]} w={380} h={118} border={k ? P : '#9aa1b0'} start={L(scene, 1, 0.1 + 0.28 * k)}>
          <div style={{ display: 'flex', alignItems: 'center' }}><Tex tex={h} size={46} />{sfx(r`\to ${ROWV[k]}`, L(scene, 2, 0.6 + 0.1 * k))}</div>
        </Box>
      ))}
      {order.map(([k, c], i) => {
        const hl = k === 1 && c === 1;
        const showChk = L(scene, 5, 0.1);
        const ck = chkOrder.findIndex(([a, b]) => a === k && b === c);
        const ca = L(scene, 5, 0.1 + 0.14 * ck);
        return (
          <Box key={i} cx={CCOL[c]} cy={CROW[k]} w={420} h={118} border={hl && f >= L(scene, 4, 0.1) ? AMB : f >= ca && showChk ? OK : '#c9cedb'} start={L(scene, 3, 0.2 + 0.1 * i)} scale={hl ? 1 + 0.07 * ease(f, L(scene, 4, 0.1), 10) : 1}>
            <div style={{ opacity: 1 - ease(f, ca, 8) }}><Tex tex={`${SUMS[k][c]}`} size={50} /></div>
            <div style={{ position: 'absolute', inset: 0, paddingRight: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ca + 6, 8) }}><Tex tex={CHECKS[k][c]} size={48} /></div>
            {f >= ca && <div style={{ position: 'absolute', right: 14, top: 4, fontSize: 40, color: OK, fontWeight: 900 }}>✓</div>}
          </Box>
        );
      })}
      <T cx={760} y={668} w={800} size={62} weight={900} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)}>{'2 \u00d7 3 = 6'}</T>
      <M tex={r`-\dfrac52=-2\tfrac12\to-3`} cx={1640} y={250} w={500} size={48} color={G} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} />
      <T cx={1640} y={370} w={500} size={44} color={G} start={L(scene, 4, 0.4)} end={L(scene, 5, 0)}>chops one half</T>
      <M tex={r`-\dfrac53=-1\tfrac23\to-2`} cx={1640} y={450} w={500} size={48} color={P} start={L(scene, 4, 0.62)} end={L(scene, 5, 0)} />
      <T cx={1640} y={570} w={500} size={44} color={P} start={L(scene, 4, 0.72)} end={L(scene, 5, 0)}>chops one third</T>
      <T cx={760} y={668} w={800} size={62} weight={900} color={OK} start={L(scene, 6, 0.1)} end={L(scene, 6, 0.45)}>6 again</T>
      <Pill cx={760} y={665} color={C.violet} start={L(scene, 6, 0.5)} size={44}>When to pick it</Pill>
      <Card x={150} y={745} w={1350} color={C.violet} start={L(scene, 6, 0.55)} style={{ padding: '6px 30px', whiteSpace: 'nowrap' }}>
        <Tex tex={r`\text{most chopped: }\tfrac12+\tfrac23=\tfrac76,\ \text{so }x\ge-7`} size={52} />
      </Card>
    </>
  );
};

// ============================================================ traps
const TRAP_X = (v: number) => 1250 + 300 * v;
const Chip: React.FC<{ cx: number; cy?: number; w?: number; val: string; mark?: string; color?: string; a: number; end?: number; dash?: boolean; bg?: string }> = ({ cx, cy = 400, w = 170, val, mark, color = ink, a, end, dash, bg }) => (
  <Box cx={cx} cy={cy} w={w} h={130} border={dash ? R : color} dash={dash} start={a} end={end} bg={bg}>
    <Tex tex={val} size={56} color={dash ? R : ink} />
    {mark && <div style={{ fontSize: 40, fontWeight: 900, color }}>{mark}</div>}
  </Box>
);
const Trap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  const head = (t: string, a: number, e?: number) => <Pill cx={960} y={125} color={R} start={a} end={e} size={54}>{t}</Pill>;
  const bx = (i: number) => 150 + 215 * i;
  return (
    <>
      {/* A */}
      {head('Choice A · 1', 0, l3)}
      {f < l3 && <NLine y={355} px={TRAP_X} v0={-3} v1={0} ticks={[-3, -2, -1, 0]} />}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(scene, 0, 0.15), 10) * (1 - ease(f, l3, 8)) }}>
        <line x1={TRAP_X(-1.5)} y1={355 - 18} x2={TRAP_X(-1.5)} y2={355 + 18} stroke="#333" strokeWidth={4} />
      </svg>
      <M tex={r`-1\tfrac12`} cx={TRAP_X(-1.5)} y={440} w={200} size={52} color={R} start={L(scene, 0, 0.35)} end={l3} />
      <T cx={1100} y={232} w={700} size={46} color={R} start={L(scene, 0, 0.45)} end={l2}>rounding toward zero</T>
      <Arrow x1={TRAP_X(-1.5)} y1={310} x2={TRAP_X(-1) + 10} y2={310} a={L(scene, 0, 0.5)} b={L(scene, 0, 0.7)} color={R} end={l2} />
      <M tex={r`\text{half of }{-3}\text{ is }{-1\tfrac12}\to-1`} x={140} y={525} w={800} align="left" size={52} start={L(scene, 1, 0.1)} end={l2} color={R} />
      <M tex={r`\text{a third of }{-3}\text{ is }{-1}\to-1`} x={140} y={620} w={800} align="left" size={52} start={L(scene, 1, 0.4)} end={l2} color={R} />
      <M tex={r`-1+(-1)=-2\neq-3\ \ \times`} x={140} y={715} w={900} align="left" size={56} start={L(scene, 1, 0.7)} end={l2} color={R} />
      <Arrow x1={TRAP_X(-1.5)} y1={310} x2={TRAP_X(-2) - 10} y2={310} a={L(scene, 2, 0.1)} b={L(scene, 2, 0.3)} color={OK} end={l3} />
      <T cx={TRAP_X(-1.8)} y={232} w={500} size={46} color={OK} start={L(scene, 2, 0.15)} end={l3}>rounding down</T>
      <M tex={r`\text{half of }{-3}\text{ is }{-1\tfrac12}\to{\color{${OK}}-2}`} x={140} y={525} w={800} align="left" size={52} start={L(scene, 2, 0.1)} end={l3} />
      <M tex={r`\text{a third of }{-3}\text{ is }{-1}\to-1`} x={140} y={620} w={800} align="left" size={52} start={L(scene, 2, 0.35)} end={l3} />
      <M tex={r`-2+(-1)=-3\ \ {\color{${OK}}\checkmark}`} x={140} y={715} w={900} align="left" size={56} start={L(scene, 2, 0.6)} end={l3} />
      <Card x={1010} y={520} w={760} color={R} start={L(scene, 2, 0.7)} end={l3} style={{ fontSize: 44 }}>rounding toward zero, only 0 survives</Card>
      {/* B */}
      {head('Choice B · 3', l3, l4)}
      <Chip cx={bx(0)} val="0" mark="✓" color={OK} a={L(scene, 3, 0.12)} end={l4} />
      <Chip cx={bx(1)} val="-1" mark="✗" color={R} a={L(scene, 3, 0.2)} end={l4} />
      <Chip cx={bx(2)} val="-2" mark="✓" color={OK} a={L(scene, 3, 0.28)} end={l4} />
      <Chip cx={bx(3)} val="-3" mark="✓" color={OK} a={L(scene, 3, 0.36)} end={l4} />
      <Box cx={bx(4)} cy={400} w={170} h={130} bg={R} border={R} start={L(scene, 3, 0.5)} end={l4}><div style={{ color: '#fff', fontSize: 48, fontWeight: 900 }}>stop</div></Box>
      <Chip cx={bx(5)} val="-4" dash a={L(scene, 3, 0.6)} end={l4} />
      <Chip cx={bx(6)} val="-5" dash a={L(scene, 3, 0.66)} end={l4} />
      <Chip cx={bx(7)} val="-7" dash a={L(scene, 3, 0.72)} end={l4} />
      {/* C */}
      {head('Choice C · 5', l4, l5)}
      {['0', '-2', '-3', '-4', '-5', '-7'].map((v, i) => (
        <Chip key={v} cx={270 + 240 * i} w={200} val={v} dash={i === 0} color={OK} a={L(scene, 4, 0.2 + 0.07 * i)} end={l5} />
      ))}
      <M tex={r`0+0=0\ \ {\color{${OK}}\checkmark}`} y={560} size={70} start={L(scene, 4, 0.7)} end={l5} />
      {/* E */}
      {head('Choice E · 7', l5, NEVER)}
      {['0', '-2', '-3', '-4', '-5', '-7'].map((v, i) => <Chip key={v} cx={190 + 240 * i} w={200} val={v} color={OK} a={L(scene, 5, 0.2 + 0.07 * i)} />)}
      <Chip cx={190 + 240 * 6} w={200} val="-6" color={R} a={L(scene, 5, 0.7)} bg="#fde8e8" />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={190 + 240 * 6 - 90} y1={400 - 50} x2={190 + 240 * 6 + 90} y2={400 + 50} stroke={R} strokeWidth={10} strokeLinecap="round" opacity={ease(f, L(scene, 6, 0.85), 8)} />
      </svg>
      <M tex={r`\dfrac{-6}{2}=-3`} cx={330} y={545} w={500} size={54} color={G} start={L(scene, 6, 0.15)} />
      <M tex={r`\dfrac{-6}{3}=-2`} cx={780} y={545} w={500} size={54} color={P} start={L(scene, 6, 0.4)} />
      <M tex={r`-3+(-2)=-5\neq-6\ \ \times`} cx={1380} y={560} w={700} size={56} color={R} start={L(scene, 6, 0.65)} />
      {void l1}{void l6}
    </>
  );
};

// ============================================================ variant
const VEQ = r`{\color{${G}}\left\lfloor\dfrac x2\right\rfloor}+{\color{${P}}\left\lfloor\dfrac{x}{\mathbf{\color{#f59f0a}4}}\right\rfloor}=x`;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <M tex={VEQ} y={230} size={92} />
    <Pill cx={960} y={470} color={AMB} start={L(scene, 0, 0.3)} size={48}>the 3 became a 4</Pill>
    <T cx={960} y={580} size={72} start={L(scene, 0, 0.55)}>How many real <i>x</i> work?</T>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <M tex={VEQ} cx={640} y={220} w={1200} size={72} />
    <T cx={640} y={520} w={1000} size={60}>How many real <i>x</i> work?</T>
    <SmallCountdown scene={scene} x={1560} y={640} />
  </>
);

// ============================================================ variant-solve
const VRows: RowDef[] = [{ label: 'start', d: 0, labelA: -99 }, { label: '\u22124', d: -4 }, { label: '\u22128', d: -8 }];
const FLOORS = ['0 + 0', '0 + 0', '1 + 0', '1 + 0'];
const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const rows: RowDef[] = [VRows[0], { ...VRows[1], labelA: L(scene, 2, 0.4) }, { ...VRows[2], labelA: L(scene, 3, 0.6) }];
  const gr = [L(scene, 3, 0.38), L(scene, 3, 0.58), L(scene, 3, 0.76), L(scene, 3, 0.98)];
  const spec = (k: number, c: number): Spec | undefined => {
    if (k === 0) return { a: L(scene, 0, 0.62 + 0.1 * c), gapA: L(scene, 1, 0.3 + 0.17 * c), g: c === 0 ? gr[0] : undefined };
    if (k === 1) {
      if (c === 0) return { a: L(scene, 2, 0.55) };
      return { a: L(scene, 2, 0.92), g: c === 1 ? gr[1] : c === 2 ? gr[2] : undefined };
    }
    return c === 3 ? { a: L(scene, 3, 0.9), g: gr[3] } : { a: L(scene, 3, 0.8) };
  };
  return (
    <>
      <TopFormula b={4} />
      <LaneGrid geo={VGEO} cols={4} b={4} rows={rows} spec={spec} />
      <Pill cx={200} y={368} color={P} start={L(scene, 0, 0.35)} size={46}>{'↓ \u22124'}</Pill>
      {FLOORS.map((t, c) => (
        <T key={c} cx={VGEO.colX(c)} y={VGEO.rowY(0) + 60} w={220} size={40} color={C.muted} start={L(scene, 1, 0.05 + 0.07 * c)} end={L(scene, 2, 0)}>{t}</T>
      ))}
      <M tex={r`\text{left: }{-2}-1=-3`} cx={1600} y={250} w={560} size={48} start={L(scene, 2, 0.15)} end={l3} />
      <M tex={r`x=-4`} cx={1600} y={330} w={560} size={48} color={P} start={L(scene, 2, 0.35)} end={l3} />
      <M tex={r`\text{gap: }{-4}-(-3)=-1`} cx={1600} y={410} w={560} size={48} start={L(scene, 2, 0.55)} end={l3} />
      <Token geo={VGEO} from={[0, 1]} to={[1, 1]} t0={L(scene, 3, 0.4)} t1={L(scene, 3, 0.55)} />
      <Token geo={VGEO} from={[0, 2]} to={[1, 2]} t0={L(scene, 3, 0.58)} t1={L(scene, 3, 0.73)} />
      <Token geo={VGEO} from={[0, 3]} to={[1, 3]} t0={L(scene, 3, 0.5)} t1={L(scene, 3, 0.64)} />
      <Token geo={VGEO} from={[1, 3]} to={[2, 3]} t0={L(scene, 3, 0.78)} t1={L(scene, 3, 0.94)} />
      {['0=0+0', '-2=-1-1', '-3=-2-1', '-5=-3-2'].map((t, i) => (
        <M key={i} tex={t} cx={1610} y={250 + 80 * i} w={560} size={50} color={OK} start={L(scene, 4, 0.05 + 0.15 * i)} />
      ))}
      <AnswerPill x={1610} y={620} w={460} text="4 values" size={64} start={L(scene, 4, 0.4)} chimeAt={L(scene, 4, 0.95)} />
      {void f}
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const rows = JumpRows.map((x, k) => ({ ...x, labelA: k === 1 ? -99 : -99 }));
  const gi = GREENS.map(([k, c]) => `${k}-${c}`);
  const spec = (k: number, c: number): Spec => {
    const i = gi.indexOf(`${k}-${c}`);
    return { a: -99, g: i >= 0 ? L(scene, 1, 0.15 + 0.08 * i) : undefined };
  };
  return (
    <>
      <M tex={r`\left\lfloor\ \ \ \right\rfloor+\left\lfloor\ \ \ \right\rfloor=x`} y={250} size={110} start={-99} end={l1} />
      <Pill cx={960} y={520} color={OK} start={L(scene, 0, 0.55)} end={l1} size={72}>x is whole</Pill>
      <div style={{ opacity: ease(f, l1, 10) }}>
        <Scaled s={0.78} tx={10} ty={95}>
          <LaneGrid geo={QGEO} cols={6} b={3} rows={rows} spec={spec} />
        </Scaled>
      </div>
      <T cx={1620} y={250} w={560} size={56} color={G} start={L(scene, 1, 0.05)}>test one block</T>
      <T cx={1620} y={340} w={560} size={56} color={P} start={L(scene, 1, 0.4)}>jump by it</T>
      <T cx={1620} y={430} w={560} size={56} color={AMB} start={L(scene, 1, 0.75)}>watch the gap</T>
      <Card x={1340} y={540} w={540} color={OK} start={L(scene, 1, 0.3)} style={{ fontSize: 42 }}>one answer per lane, because the gap moves by exactly 1</Card>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-gap': SolGap, 'sol1-table': SolTable, 'sol1-jump': SolJump, 'sol1-land': SolLand,
  'sol2-piece': SolPiece, 'sol2-combos': SolCombos, traps: Trap, variant: Variant, try2: Try2, 'variant-solve': VariantSolve, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: only the equation, big. No count, no solution. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How</span>, <span key="b" style={{ color: R }}>many x?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50, whiteSpace: 'nowrap' }}>
      <Tex tex={r`${fl(2, G)}+${fl(3, P)}`} size={110} />
      <Tex tex="=x" size={130} />
    </div>
  </ThumbFrame>
);
void lerp;
void Pulse;
void NEVER;
