import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { BLUE, Card, ChoiceRow, Chip, CIRCS, Circles, Dot, E1, E2, E3, EQ, FullBox, Lbl, NEVER, OR, PDot, PL, PP, QCard, RA, Seg, Svg, TICK, Tangents, TexAt, TOUCH, VBox, win, ZBox, ZOOM, FULL, pt } from './parts';

const L = at;
const F = FULL;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0);
  const pulse = Math.sin(Math.min(1, Math.max(0, (f - l0 - 6) / 40)) * Math.PI);
  const bar = ease(f, L(scene, 0, 0.3), 14);
  const half = ease(f, L(scene, 0, 0.6), 14);
  const g = (a: number, y: number, x0: number, x1: number, col: string) => <Seg v={F} a={[x0, y]} b={[x1, y]} color={col} w={16} o={a} />;
  return (
    <>
      <Svg>
        <FullBox>
          <Circles v={F} extra={[0, 0, 8 * pulse]} />
          {g(bar * (1 - 0.6 * half), 9, -6, 6, C.violet)}
          {g(half, 0, -3, 3, C.primary)}
          {g(half, 0, 5, 11, BLUE)}
          <Tangents v={F} prog={ease(f, l1 + 24, 24)} o={ease(f, l1 + 20, 6)} ticks={ease(f, l1 + 50, 8)} />
          <PDot v={F} o={ease(f, l1 + 6, 10)} />
        </FullBox>
      </Svg>
      <PL v={F} at={PP} dx={-24} dy={-62} start={l1 + 8} size={56} w={60}>P</PL>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = [L(scene, 1, 0.45), L(scene, 1, 0.8), L(scene, 2, 0.1)];
  const circ = [1 - 0.5 * (1 - ease(f, lit[0], 8)), 1 - 0.5 * (1 - ease(f, lit[1], 8)), 1 - 0.5 * (1 - ease(f, lit[2], 8))];
  const l0 = L(scene, 0, 0.55), l3 = L(scene, 3, 0.05);
  const pulse = Math.sin(Math.min(1, Math.max(0, (f - l0) / 30)) * Math.PI);
  const early = f < L(scene, 1, 0);
  return (
    <>
      <Svg>
        <FullBox>
          <Circles v={F} o={early ? [1, 1, 1] : circ} extra={[3 * ease(f, lit[0], 8) * (1 - ease(f, lit[1], 8)), 3 * ease(f, lit[1], 8) * (1 - ease(f, lit[2], 8)), 3 * ease(f, lit[2], 8) * (1 - ease(f, l3, 8))]} />
          <Tangents v={F} prog={ease(f, l3, 24)} o={ease(f, l3, 6)} ticks={ease(f, l3 + 26, 8)} />
          <circle cx={pt(F, PP)[0]} cy={pt(F, PP)[1]} r={14 + 12 * pulse} fill={C.ink} stroke="#fff" strokeWidth={3} />
        </FullBox>
      </Svg>
      <PL v={F} at={PP} dx={-24} dy={-62} start={0} size={56} w={60}>P</PL>
      <PL v={F} at={TOUCH[1]} dx={30} dy={-86} start={l3 + 36} color={C.red} size={96} w={100}>?</PL>
      <QCard x={EQ.x - 10} y={100} w={880} lit={lit} goal={L(scene, 3, 0.3)} />
      <ChoiceRow x={EQ.x + 20} y={700} start={L(scene, 0, 0.5)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0.2), l1 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        <FullBox>
          <Circles v={F} o={[0.5, 1, 0.5]} />
          <Seg v={F} a={PP} b={TOUCH[1]} prog={ease(f, l0, 30)} w={9} />
          <Dot v={F} p={TOUCH[1]} o={ease(f, l0 + 30, 10)} color={OR} r={12} />
          <PDot v={F} />
          <Seg v={F} a={[7.4, 3.3]} b={TOUCH[1]} color={OR} w={4} prog={ease(f, l0 + 34, 14)} />
        </FullBox>
      </Svg>
      <PL v={F} at={PP} dx={-24} dy={-62} start={0} size={56} w={60}>P</PL>
      <PL v={F} at={[8.4, 4.8]} dx={0} dy={0} start={l0 + 34} color={OR} size={44} w={300} align="center">touching point</PL>
      <PL v={F} at={PP} dx={-110} dy={-122} start={l1 + 8} color={C.ink} size={56} w={200}>(?, ?)</PL>
      <Chip x={1090} y={300} color={OR} solid size={60} start={L(scene, 1, 0.45)}>tangent length = ?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <FullBox><Circles v={F} /><PDot v={F} /></FullBox>
    </Svg>
    <PL v={F} at={PP} dx={-24} dy={-62} start={0} size={56} w={60}>P</PL>
    <QCard x={EQ.x - 10} y={100} w={880} compact />
    {/* 0.75 scale: heading at y 442, ring ends above the caption */}
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={1960} y={849} tick={TICK} />
    </div>
  </>
);

// ============================================================ sol1-read
export const SolRead: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0)];
  const cols = [C.primary, BLUE, C.violet];
  const rows = [
    { eq: E1, ctr: '(0,\\,0)', rad: '3', sq: '3^2=9' },
    { eq: E2, ctr: '(8,\\,0)', rad: '3', sq: '' },
    { eq: E3, ctr: '(0,\\,9)', rad: '6', sq: '6^2=36' },
  ];
  const slide = ease(f, l[1] + 10, 40);
  const gx = pt(F, [8 * slide, 0]);
  return (
    <>
      <Svg>
        <FullBox>
          <Circles v={F} o={[1, 1, 1]} />
          {CIRCS.map((k, i) => (
            <g key={i}>
              <Seg v={F} a={k.c} b={[k.c[0] + k.r, k.c[1]]} color={cols[i]} w={7} prog={ease(f, l[i] + 14, 14)} />
              <Dot v={F} p={k.c} color={cols[i]} o={ease(f, l[i], 10)} r={11} />
            </g>
          ))}
          <circle cx={gx[0]} cy={gx[1]} r={3 * F.u} fill="none" stroke={C.primary} strokeWidth={5} strokeDasharray="12 12" opacity={0.55 * ease(f, l[1], 6) * (1 - ease(f, L(scene, 3, 0), 8))} />
          <Seg v={F} a={[0, -1.6]} b={[8, -1.6]} color={C.ink} w={5} prog={slide} o={win(f, l[1] + 10, L(scene, 3, 0))} />
          <Seg v={F} a={[0, 0]} b={[0, 9]} color={C.ink} w={6} prog={ease(f, l[2] + 12, 40)} o={win(f, l[2] + 10)} />
        </FullBox>
      </Svg>
      <PL v={F} at={[0, 0]} dx={0} dy={14} start={l[0] + 8} color={cols[0]} size={44} w={160} align="center">(0, 0)</PL>
      <PL v={F} at={[8, 0]} dx={0} dy={14} start={l[1] + 8} color={cols[1]} size={44} w={160} align="center">(8, 0)</PL>
      <PL v={F} at={[0, 9]} dx={20} dy={14} start={l[2] + 8} color={cols[2]} size={44} w={160}>(0, 9)</PL>
      <PL v={F} at={[1.5, 0]} dx={-10} dy={-62} start={l[0] + 24} color={cols[0]} size={44} w={60}>3</PL>
      <PL v={F} at={[9.5, 0]} dx={-10} dy={-62} start={l[1] + 24} color={cols[1]} size={44} w={60}>3</PL>
      <PL v={F} at={[3, 9]} dx={-10} dy={-62} start={l[2] + 24} color={cols[2]} size={44} w={60}>6</PL>
      <PL v={F} at={[4, -1.6]} dx={0} dy={6} start={l[1] + 20} end={L(scene, 3, 0)} color={C.ink} size={44} w={80} align="center">8</PL>
      <PL v={F} at={[0, 4.5]} dx={-30} dy={-20} start={l[2] + 30} color={C.ink} size={44} w={60} align="right">9</PL>
      {rows.map((r, i) => (
        <Card key={i} x={EQ.x} y={120 + i * 210} w={840} border={cols[i]} start={L(scene, 0, 0.3) + i * 8}>
          <div style={{ color: cols[i], display: "flex", justifyContent: "space-between", alignItems: "center" }}><Tex2 tex={r.eq} />{r.sq && <span style={{ color: C.ink, opacity: ease(f, L(scene, i + 1, 0.5), 10) }}><Tex2 tex={r.sq} /></span>}</div>
          <div style={{ marginTop: 6, opacity: ease(f, l[i], 10), display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 40, color: C.muted, fontWeight: 800 }}>center</span><Tex2 tex={r.ctr} />
            <span style={{ fontSize: 40, color: C.muted, fontWeight: 800, marginLeft: 20 }}>radius</span><Tex2 tex={r.rad} />
          </div>
        </Card>
      ))}
    </>
  );
};
import { Tex } from '../../lib/Tex';
const Tex2: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={52} />;

// ============================================================ sol1-tangent (ZOOM)
export const SolTangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Z = ZOOM;
  const l = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const T = TOUCH[0];
  const O: [number, number] = [0, 0];
  return (
    <>
      <Svg>
        <ZBox>
          <Circles v={Z} o={[1, 0.3, 0.3]} />
          <Seg v={Z} a={O} b={T} color={C.primary} w={7} prog={ease(f, l[0] + 10, 16)} />
          <Seg v={Z} a={T} b={PP} w={9} prog={ease(f, l[0] + 20, 20)} />
          <RA v={Z} t={T} p={O} q={PP} o={ease(f, l[0] + 40, 10)} s={24} />
          <Dot v={Z} p={O} color={C.primary} />
          <Dot v={Z} p={T} color={OR} r={9} o={ease(f, l[0] + 10, 8)} />
          <Seg v={Z} a={O} b={PP} color={C.ink} w={6} dash prog={ease(f, l[1] + 10, 24)} />
          <Seg v={Z} a={O} b={[4, 0]} color={C.muted} w={7} prog={ease(f, l[3] + 40, 20)} />
          <Seg v={Z} a={[4, 0]} b={PP} color={C.muted} w={7} prog={ease(f, l[3] + 60, 20)} />
          <RA v={Z} t={[4, 0]} p={O} q={PP} o={ease(f, l[3] + 80, 8)} s={20} />
          <PDot v={Z} />
        </ZBox>
      </Svg>
      <PL v={Z} at={PP} dx={14} dy={-64} start={-20} color={C.ink} size={52} w={260}>P{f >= l[3] && <span style={{ opacity: ease(f, l[3], 10) }}> (x, y)</span>}</PL>
      <PL v={Z} at={[1.4, -0.4]} dx={-20} dy={30} start={l[1]} color={C.primary} size={44} w={200} align="center">radius</PL>
      <PL v={Z} at={[3.4, -0.6]} dx={24} dy={10} start={l[1] + 6} color={OR} size={44} w={200}>tangent</PL>
      <PL v={Z} at={[2, 1.5]} dx={-20} dy={-66} start={l[1] + 12} color={C.ink} size={44} w={170} align="right">distance</PL>
      <PL v={Z} at={[2, 0]} dx={0} dy={-60} start={l[3] + 60} color={C.muted} size={52} w={60}>x</PL>
      <PL v={Z} at={[4, 1.5]} dx={14} dy={-24} start={l[3] + 80} color={C.muted} size={52} w={60}>y</PL>
      <TexAt x={EQ.x + 10} y={190} start={l[2] + 10} end={l[2] + 130} tex={'\\text{tangent}^2+\\text{radius}^2=\\text{distance}^2'} size={48} />
      <TexAt x={EQ.x + 10} y={190} start={l[2] + 130} tex={'\\text{tangent}^2=\\text{distance}^2-\\text{radius}^2'} size={48} />
      <TexAt x={EQ.x + 10} y={340} start={l[3] + 100} tex={'\\text{distance}^2=x^2+y^2'} size={52} />
      <TexAt x={EQ.x + 10} y={490} start={l[4] + 20} tex={'\\text{tangent}_1^2=x^2+y^2-9'} size={56} color={C.primary} />
    </>
  );
};
void [Lbl, NEVER, VBox, E2, E3];
