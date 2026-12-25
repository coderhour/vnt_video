import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Check } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { BLUE, Card, CHIME, Chip, CIRCS, Circles, Dot, EQ, FULL, FullBox, Lbl, OR, PDot, PL, PP, QCard, RA, Seg, Svg, TICK, Tick, Tangents, TexAt, TOUCH, VAR, VBox, VCIRCS, VPP, VTOUCH, win, ZBox, ZOOM, pt, type Pt } from './parts';

const L = at;
const F = FULL;
const X = EQ.x + 10;
const cols = [C.primary, BLUE, C.violet];

// ============================================================ sol1-x
export const SolX: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Z = ZOOM;
  const l = [0, 1, 2, 3].map((i) => L(scene, i, 0));
  const nl = (x: number) => 1060 + 90 * x; // number line 0..8 on the right panel
  const dotX = 4 + 4 * (1 - ease(f, l[3] + 4, 24)) * 0 ; // lands on 4
  void dotX;
  const roam = 2.2 * (1 - ease(f, l[3], 24)) + 4 * ease(f, l[3], 24); // dot walks from 2.2 to 4 (never shows other numbers)
  return (
    <>
      <Svg>
        <ZBox>
          <Circles v={Z} o={[0.4, 1, 0.3]} />
          <Seg v={Z} a={[8, 0]} b={PP} color={C.ink} w={6} dash prog={ease(f, l[0] + 20, 24)} />
          <Seg v={Z} a={[4, 0]} b={[8, 0]} color={C.muted} w={7} prog={ease(f, l[0] + 40, 20)} />
          <Seg v={Z} a={[0, 0]} b={[4, 0]} color={C.muted} w={7} prog={ease(f, l[0] + 60, 20)} />
          <Seg v={Z} a={[4, 0]} b={PP} color={C.muted} w={7} prog={ease(f, l[0] + 30, 20)} />
          <Dot v={Z} p={[8, 0]} color={BLUE} />
          <Dot v={Z} p={[0, 0]} color={C.primary} />
          <PDot v={Z} />
        </ZBox>
        <g opacity={win(f, l[2] + 10)}>
          <line x1={nl(0) - 20} y1={620} x2={nl(8) + 20} y2={620} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          {[0, 8].map((k) => <g key={k}><line x1={nl(k)} y1={608} x2={nl(k)} y2={632} stroke={C.muted} strokeWidth={5} /><text x={nl(k)} y={684} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{k}</text></g>)}
          <line x1={nl(0)} y1={590} x2={nl(roam)} y2={590} stroke={C.primary} strokeWidth={14} strokeLinecap="round" opacity={ease(f, l[2] + 40, 12)} />
          <line x1={nl(roam)} y1={590} x2={nl(8)} y2={590} stroke={BLUE} strokeWidth={14} strokeLinecap="round" opacity={ease(f, l[2] + 40, 12)} />
          <circle cx={nl(roam)} cy={620} r={16} fill={C.ink} />
        </g>
      </Svg>
      <PL v={Z} at={PP} dx={14} dy={-64} start={0} size={52} w={160}>P</PL>
      <PL v={Z} at={[6, 0]} dx={24} dy={10} start={l[0] + 50} color={C.muted} size={52} w={140} align="center">x − 8</PL>
      <PL v={Z} at={[2, 0]} dx={-60} dy={10} start={l[0] + 50} color={C.muted} size={52} w={120} align="center">x</PL>
      <Lbl x={X} y={700} start={l[0] + 90} end={l[1]} color={C.muted} size={40} w={840}>(x − 8) across, and squaring hides the sign</Lbl>
      <Lbl x={nl(roam) - 40} y={505} start={l[2] + 40} end={l[3] + 30} color={C.ink} size={52} w={80} align="center">x</Lbl>
      <TexAt x={X} y={110} start={l[0]} tex={'\\text{tangent}_2^2=(x-8)^2+y^2-9'} size={48} />
      <TexAt x={X} y={200} start={l[0] + 100} end={l[1]} tex={'x^2+y^2-9=(x-8)^2+y^2-9'} size={48} />
      <TexAt x={X} y={200} start={l[1]} tex={'x^2+\\cancel{y^2}\\,\\cancel{-9}=(x-8)^2+\\cancel{y^2}\\,\\cancel{-9}'} size={48} />
      <TexAt x={X} y={300} start={l[2]} tex={'x^2=(x-8)^2'} size={60} />
      <TexAt x={X + 520} y={300} start={l[3] + 10} tex={'x=4'} size={60} color={C.green} />
      <TexAt x={X} y={720} start={l[3] + 50} tex={'4^2=16=(4-8)^2'} size={48} color={C.muted} />
    </>
  );
};

// ============================================================ sol1-y
export const SolY: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Z = ZOOM;
  const l = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const R = (y: number, s: number, e: number | undefined, tex: string, color?: string, size = 48) => <TexAt x={X} y={y} start={s} end={e} tex={tex} size={size} color={color} />;
  return (
    <>
      <Svg>
        <ZBox>
          <Circles v={Z} o={[0.4, 0.3, 1]} />
          <Seg v={Z} a={[0, 9]} b={PP} color={C.ink} w={6} dash prog={ease(f, l[0] + 10, 24)} />
          <Seg v={Z} a={[0, 9]} b={[4, 9]} color={C.muted} w={7} prog={ease(f, l[2] + 6, 20)} />
          <Seg v={Z} a={[4, 9]} b={PP} color={C.muted} w={7} prog={ease(f, l[2] + 20, 20)} />
          <Dot v={Z} p={[0, 9]} color={C.violet} />
          <Dot v={Z} p={[0, 0]} color={C.primary} />
          <PDot v={Z} />
        </ZBox>
      </Svg>
      <PL v={Z} at={PP} dx={14} dy={20} start={0} size={52} w={160}>P</PL>
      <PL v={Z} at={[4, 4.4]} dx={28} dy={-24} start={l[2] + 30} color={C.muted} size={50} w={260}>y − 9 (down)</PL>
      {R(100, l[0], l[0] + 70, 'x^2+y^2-9=x^2+(y-9)^2-36')}
      {R(100, l[0] + 70, undefined, '\\cancel{x^2}+y^2-9=\\cancel{x^2}+(y-9)^2-36')}
      {R(185, l[1], undefined, 'y^2-9=(y-9)^2-36')}
      {R(270, l[2], undefined, '(y-9)^2=y^2-18y+81')}
      <TexAt x={X} y={340} w={600} start={l[2] + 70} tex={'9y+9y=18y'} size={48} color={C.muted} />
      {R(415, l[3], l[3] + 60, 'y^2-9=y^2-18y+81-36')}
      {R(415, l[3] + 60, undefined, '\\cancel{y^2}-9=\\cancel{y^2}-18y+81-36')}
      {R(500, l[3] + 110, undefined, '81-36=45')}
      {R(585, l[4], undefined, '-9=45-18y')}
      {R(670, l[4] + 80, undefined, '18y=45+9=54')}
      <TexAt x={X} y={750} start={l[4] + 200} tex={'y=3'} size={60} color={C.green} />
      <Dot v={Z} p={[-9, -9]} o={f * 0} />
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const four = ease(f, l[2] + 30, 12);
  const C3: Pt = [0, 9];
  return (
    <>
      <Svg>
        <FullBox>
          <Circles v={F} />
          <Tangents v={F} ticks={1 - four} />
          <Seg v={F} a={PP} b={[0, 3]} color={C.muted} w={7} prog={ease(f, l[3] + 10, 20)} />
          <Seg v={F} a={[0, 3]} b={C3} color={C.muted} w={7} prog={ease(f, l[3] + 24, 20)} />
          <Seg v={F} a={PP} b={C3} color={C.ink} w={6} dash prog={ease(f, l[3], 20)} />
          <PDot v={F} />
        </FullBox>
      </Svg>
      <PL v={F} at={PP} dx={36} dy={-72} start={-20} size={52} w={300}>P{f >= l[0] + 8 && <span style={{ opacity: ease(f, l[0] + 8, 8) }}> (4, 3)</span>}</PL>
      {TOUCH.map((t, i) => <PL key={i} v={F} at={[(PP[0] + t[0]) / 2, (PP[1] + t[1]) / 2]} dx={[-64, 34, 36][i]} dy={i === 2 ? -72 : -20} start={l[2] + 30} end={i === 2 ? undefined : l[3]} color={OR} size={56} w={60}>4</PL>)}
      <PL v={F} at={[2, 3]} dx={-42} dy={-68} start={l[3] + 30} color={C.muted} size={48} w={60}>4</PL>
      <PL v={F} at={[0, 6]} dx={14} dy={-20} start={l[3] + 44} color={C.muted} size={48} w={60}>6</PL>
      <TexAt x={X} y={100} start={l[0]} tex={'4^2+3^2=16+9=25'} />
      <TexAt x={X} y={190} start={l[1]} tex={'\\text{tangent}^2=25-9=16'} />
      <TexAt x={X} y={280} start={l[2]} tex={'\\text{tangent}=\\sqrt{16}=4'} />
      <Answer x={1700} y={470} value="4" start={L(scene, 2, 0.85)} chime={CHIME} />
      <Chip x={1570} y={606} color={C.green} solid size={52} start={L(scene, 2, 0.85)}>Choice B</Chip>
      <TexAt x={X} y={700} start={l[4]} tex={'4^2+6^2-6^2=16+36-36=16'} size={48} />
      <Check x={X} y={780} start={l[4] + 60}>same tangent: 4</Check>
    </>
  );
};

// ============================================================ sol2-line
export const Sol2Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2, 3].map((i) => L(scene, i, 0));
  const glow = ease(f, l[3] + 40, 20);
  return (
    <>
      <Svg>
        <FullBox>
          <Circles v={F} />
          <Seg v={F} a={[0, 0]} b={[0, 3]} color={C.primary} w={14} prog={ease(f, l[1] + 4, 14)} o={ease(f, l[0] + 4, 6)} />
          <Seg v={F} a={[0, 3]} b={[0, 9]} color={ f < l[1] ? C.ink : C.violet} w={14} prog={ease(f, l[0] + 20, 30)} />
          <Seg v={F} a={[0, 0]} b={[0, 9]} color={C.ink} w={14} prog={ease(f, l[0] + 20, 30)} o={1 - ease(f, l[1] + 4, 6)} />
          <Dot v={F} p={[0, 3]} color={C.ink} o={ease(f, l[1] + 20, 10)} r={13} />
          <Seg v={F} a={[-6.2, 3]} b={[11.2, 3]} color={C.amber} w={8 + 14 * glow} o={0.25 * glow} />
          <Seg v={F} a={[-6.2, 3]} b={[11.2, 3]} color={OR} w={7} prog={ease(f, l[2] + 6, 40)} />
          <RA v={F} t={[0, 3]} p={[1, 3]} q={[0, 4]} o={ease(f, l[2] + 50, 8)} />
          <RA v={F} t={[0, 3]} p={[1, 3]} q={[0, 2]} o={ease(f, l[2] + 56, 8)} />
          <Seg v={F} a={[8, 0]} b={[8, 3]} color={BLUE} w={8} prog={ease(f, l[3] + 10, 24)} />
          <RA v={F} t={[8, 3]} p={[7, 3]} q={[8, 2]} o={ease(f, l[3] + 36, 8)} />
          <Dot v={F} p={[8, 3]} color={OR} o={ease(f, l[3] + 36, 8)} r={11} />
          <Dot v={F} p={[0, 0]} color={C.primary} /><Dot v={F} p={[8, 0]} color={BLUE} /><Dot v={F} p={[0, 9]} color={C.violet} />
        </FullBox>
      </Svg>
      <PL v={F} at={[0, 6]} dx={-70} dy={-20} start={l[0] + 20} end={l[1]} color={C.ink} size={52} w={60}>9</PL>
      <PL v={F} at={[0, 1.5]} dx={-70} dy={-20} start={l[1] + 4} color={C.primary} size={52} w={60}>3</PL>
      <PL v={F} at={[0, 6]} dx={-70} dy={-20} start={l[1] + 8} color={C.violet} size={52} w={60}>6</PL>
      <PL v={F} at={[0, 3]} dx={36} dy={-72} start={l[1] + 24} color={C.ink} size={44} w={200}>(0, 3)</PL>
      <TexAt x={X} y={130} start={l[1] + 12} tex={'3+6=9'} size={64} />
      <Lbl x={X} y={250} start={l[2] + 6} color={OR} size={50} w={840}>a level line, right angle to both radii</Lbl>
      <Lbl x={X} y={340} start={l[3] + 40} color={C.green} size={54} w={840}>one line touches all three!</Lbl>
    </>
  );
};

// ============================================================ sol2-answer (ZOOM)
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Z = ZOOM;
  const l = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const px = 5 - ease(f, l[2] + 40, 36); // P slides 5 -> 4
  const p: Pt = [px, 3];
  const eq = ease(f, l[2] + 80, 10);
  return (
    <>
      <Svg>
        <ZBox>
          <Circles v={Z} />
          <Seg v={Z} a={[-3.4, 3]} b={[11.4, 3]} color={OR} w={5} o={0.35} />
          <Seg v={Z} a={p} b={[0, 3]} color={C.primary} w={12} o={ease(f, l[0] + 20, 8)} prog={ease(f, l[0] + 20, 20)} />
          <Seg v={Z} a={p} b={[0, 3]} color={C.violet} w={12} dash o={ease(f, l[0] + 20, 8)} prog={ease(f, l[0] + 20, 20)} />
          <Seg v={Z} a={p} b={[8, 3]} color={BLUE} w={12} o={ease(f, l[1] + 10, 8)} prog={ease(f, l[1] + 10, 20)} />
          <Tick v={Z} a={p} b={[0, 3]} o={eq} /><Tick v={Z} a={p} b={[8, 3]} o={eq} />
          <Dot v={Z} p={[0, 3]} color={OR} r={10} o={ease(f, l[0] + 30, 8)} />
          <Dot v={Z} p={[8, 3]} color={BLUE} r={10} o={ease(f, l[1] + 24, 8)} />
          <Seg v={Z} a={[0, 5.6]} b={[8, 5.6]} color={C.ink} w={6} prog={ease(f, l[2] + 4, 24)} />
          <Seg v={Z} a={[0, 5.3]} b={[0, 5.9]} color={C.ink} w={6} o={ease(f, l[2] + 4, 6)} />
          <Seg v={Z} a={[8, 5.3]} b={[8, 5.9]} color={C.ink} w={6} o={ease(f, l[2] + 20, 6)} />
          <PDot v={Z} p={p} o={ease(f, l[0] + 6, 10)} />
          <text x={pt(Z, p)[0]} y={pt(Z, p)[1] + 72} textAnchor="middle" fontSize={52} fontWeight={800} fill={C.ink} opacity={ease(f, l[0] + 6, 10)}>P</text>
        </ZBox>
      </Svg>
      <PL v={Z} at={[4, 5.6]} dx={0} dy={-64} start={l[2] + 24} color={C.ink} size={56} w={80} align="center">8</PL>
      <PL v={Z} at={[2, 3]} dx={0} dy={14} start={l[2] + 90} color={C.ink} size={52} w={60} align="center">4</PL>
      <PL v={Z} at={[6, 3]} dx={0} dy={14} start={l[2] + 90} color={C.ink} size={52} w={60} align="center">4</PL>
            <TexAt x={X} y={130} start={l[2] + 100} tex={'8\\div2=4'} size={64} />
      <Card x={X - 10} y={290} w={860} border={C.primary} start={l[3]} end={l[4] + 10}>One line touches all three, two at the same point? <span style={{ color: C.green }}>→ Solution 2</span></Card>
      <Card x={X - 10} y={470} w={860} border={C.violet} start={l[3] + 40} end={l[4] + 10}>Otherwise <span style={{ color: C.violet }}>→ Solution 1</span></Card>
      <TexAt x={X} y={330} start={l[4] + 16} tex={'x=4\\text{ and }y=3\\text{ were forced}'} size={52} />
      <Lbl x={X} y={430} start={l[4] + 40} color={C.green} size={56} w={840}>→ only one point P</Lbl>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Z = ZOOM;
  const l = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const zoomO = 1 - ease(f, l[4] - 6, 8);
  const T = TOUCH[0];
  const cx = (i: number) => 1030;
  void cx;
  return (
    <>
      <Svg>
        <g opacity={zoomO}>
          <ZBox id="zt">
            <Circles v={Z} o={[1, 0.5, 0.5]} />
            <Seg v={Z} a={PP} b={T} w={8} />
            <Seg v={Z} a={[0, 0]} b={PP} color={C.ink} w={6} dash prog={ease(f, l[0] + 20, 20)} />
            <Seg v={Z} a={[4, 0]} b={PP} color={C.red} w={9} prog={ease(f, l[1] + 10, 20)} />
            <Seg v={Z} a={[0, 0]} b={[3, 0]} color={C.primary} w={9} prog={ease(f, l[1] + 40, 20)} />
            <Seg v={Z} a={[0, 9]} b={[6, 9]} color={C.violet} w={9} prog={ease(f, l[2] + 10, 24)} />
            <Seg v={Z} a={[0, 0]} b={[4, 0]} color={C.red} w={9} prog={ease(f, l[3] + 10, 20)} />
            <Seg v={Z} a={[4, 0]} b={PP} color={C.red} w={9} prog={ease(f, l[3] + 24, 20)} o={f > l[2] ? 1 : 0} />
            <PDot v={Z} /><Dot v={Z} p={[0, 0]} color={C.primary} /><Dot v={Z} p={[0, 9]} color={C.violet} />
          </ZBox>
        </g>
        <g opacity={ease(f, l[4], 8)}>
          <FullBox>
            <Circles v={F} />
            <Tangents v={F} ticks={0} />
            <Seg v={F} a={PP} b={[0, 0]} color={C.ink} w={5} dash prog={ease(f, l[4] + 10, 20)} />
            <Seg v={F} a={PP} b={[8, 0]} color={C.ink} w={5} dash prog={ease(f, l[4] + 24, 20)} />
            <Seg v={F} a={PP} b={[0, 9]} color={C.red} w={6} dash prog={ease(f, l[4] + 38, 20)} />
            <PDot v={F} />
          </FullBox>
        </g>
      </Svg>
      <PL v={Z} at={[2, 1.5]} dx={-60} dy={-66} start={l[0] + 24} end={l[4]} color={C.ink} size={52} w={60}>5</PL>
      <PL v={Z} at={[4, 1.5]} dx={14} dy={-20} start={l[1] + 30} end={l[2]} color={C.red} size={52} w={60}>3</PL>
      <PL v={Z} at={[1.5, 0]} dx={-30} dy={8} start={l[1] + 60} end={l[2]} color={C.primary} size={48} w={60}>3</PL>
      <PL v={Z} at={[3, 9]} dx={-10} dy={-62} start={l[2] + 30} end={l[3]} color={C.violet} size={52} w={60}>6</PL>
      <PL v={Z} at={[2, 0]} dx={-30} dy={8} start={l[3] + 30} end={l[4]} color={C.red} size={52} w={60}>4</PL>
      <PL v={Z} at={[4, 1.5]} dx={14} dy={-20} start={l[3] + 44} end={l[4]} color={C.red} size={52} w={60}>3</PL>
      <PL v={F} at={[2, 1.5]} dx={-70} dy={-60} start={l[4] + 30} color={C.ink} size={52} w={60}>5</PL>
      <PL v={F} at={[6, 1.5]} dx={0} dy={-60} start={l[4] + 44} color={C.ink} size={52} w={60}>5</PL>
      <PL v={F} at={[2, 6]} dx={-130} dy={-10} start={l[4] + 58} color={C.red} size={48} w={130} align="right">{'√52'}</PL>
      {/* cards, one per choice */}
      <Card x={X - 10} y={100} w={860} border={C.red} start={l[0] + 10} end={l[4]} size={42}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><span style={{ color: C.muted }}>C</span><Tex tex={'5=\\sqrt{4^2+3^2}'} size={48} /><span style={{ color: C.red }}>forgot − 9</span></div>
        <TexInline start={l[0] + 90} f={f} tex={'\\sqrt{25-9}=4'} />
      </Card>
      <Card x={X - 10} y={310} w={860} border={C.red} start={l[1]} end={l[4]} size={42}><span style={{ color: C.muted }}>A</span> {'  '}3 = height of P, and the small radius</Card>
      <Card x={X - 10} y={440} w={860} border={C.red} start={l[2]} end={l[4]} size={42}><span style={{ color: C.muted }}>D</span> {'  '}6 = radius of the big circle</Card>
      <Card x={X - 10} y={570} w={860} border={C.red} start={l[3]} end={l[4]} size={42}><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><span style={{ color: C.muted }}>E</span><Tex tex={'7=4+3'} size={48} /><span>coordinates added</span></div></Card>
      <TexAt x={X} y={150} start={l[4] + 66} tex={'\\sqrt{52}>5'} size={64} />
      <Lbl x={X} y={260} start={l[4] + 66} color={C.ink} size={46} w={840}>different distances to the centers,</Lbl>
      <Lbl x={X} y={316} start={l[4] + 66} color={C.ink} size={46} w={840}>same tangent length</Lbl>
    </>
  );
};
import { Tex } from '../../lib/Tex';
const TexInline: React.FC<{ tex: string; start: number; f: number }> = ({ tex, start, f }) => <div style={{ opacity: ease(f, start, 10), marginTop: 6 }}><Tex tex={tex} size={52} /></div>;

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = VAR;
  const l = [0, 1, 2, 3].map((i) => L(scene, i, 0));
  const lab = [['(0, 0)', 'r = 1'], ['(12, 0)', 'r = 5'], ['(0, 10)', 'r = 1']];
  return (
    <>
      <Svg>
        <VBox>
          <Circles v={V} cs={VCIRCS} o={[ease(f, l[0], 10), ease(f, l[1], 10), ease(f, l[2], 10)]} />
          {VCIRCS.map((k, i) => <g key={i}><Dot v={V} p={k.c} color={cols[i]} o={ease(f, l[i] + 10, 8)} /><Seg v={V} a={k.c} b={[k.c[0] + k.r, k.c[1]]} color={cols[i]} w={6} prog={ease(f, l[i] + 24, 14)} /></g>)}
          <Tangents v={V} p={VPP} touch={VTOUCH} prog={ease(f, l[3] + 10, 26)} o={ease(f, l[3] + 6, 6)} ticks={ease(f, l[3] + 40, 8)} />
          <PDot v={V} p={VPP} o={ease(f, l[3], 10)} />
        </VBox>
      </Svg>
      {VCIRCS.map((k, i) => (
        <PL key={i} v={V} at={k.c} dx={[0, 0, 110][i]} dy={[44, 16, -50][i]} align={i === 2 ? 'left' : 'center'} start={l[i] + 14} color={cols[i]} size={44} w={300}>{lab[i][0]}<br />{lab[i][1]}</PL>
      ))}
      <PL v={V} at={VPP} dx={-80} dy={-34} start={l[3]} size={52} w={60}>P</PL>
      <PL v={V} at={[7, 3.6]} dx={0} dy={0} start={l[3] + 50} color={C.red} size={90} w={100}>?</PL>
      <Card x={1085} y={120} w={800} start={L(scene, 0, 0.7)} size={44} border={C.violet}>
        <div>Centers <Tex tex="(0,0),\ (12,0),\ (0,10)" size={50} /></div>
        <div>Radii <Tex tex="1,\ 5,\ 1" size={50} /></div>
        <div>P has <b>equal tangents</b> to all three circles. How long?</div>
      </Card>
    </>
  );
};

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => {
  const V = VAR;
  return (
    <>
      <Svg>
        <VBox><Circles v={V} cs={VCIRCS} />{VCIRCS.map((k, i) => <Dot key={i} v={V} p={k.c} color={cols[i]} />)}</VBox>
      </Svg>
      <Card x={1085} y={90} w={800} start={0} size={40} border={C.violet}>
        <div>Centers <Tex tex="(0,0),\ (12,0),\ (0,10)" size={48} /></div>
        <div>Radii <Tex tex="1,\ 5,\ 1" size={48} />. How long is each equal tangent?</div>
      </Card>
      <Countdown scene={scene} seconds={5} x={1470} y={650} tick={TICK} />
    </>
  );
};

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = VAR;
  const l = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const R = (y: number, s: number, e: number | undefined, tex: string, color?: string, size = 52) => <TexAt x={1060} y={y} w={840} start={s} end={e} tex={tex} size={size} color={color} />;
  const x4 = l[4];
  return (
    <>
      <Svg>
        <VBox>
          <Circles v={V} cs={VCIRCS} />
          <Seg v={V} a={[0, 0]} b={[0, 10]} color={C.ink} w={6} dash prog={ease(f, l[0] + 30, 24)} o={win(f, l[0] + 30)} />
          <Dot v={V} p={[0, 5]} color={C.red} o={ease(f, l[0] + 90, 10)} r={13} />
          <Seg v={V} a={[0, 0]} b={[12, 0]} color={C.red} w={6} dash prog={ease(f, l[1] + 20, 24)} o={win(f, l[1] + 20, l[2])} />
          <Dot v={V} p={[6, 0]} color={C.red} o={win(f, l[1] + 50, l[2])} r={11} />
          <Tangents v={V} p={VPP} touch={VTOUCH} o={ease(f, x4, 8)} ticks={0} />
          <PDot v={V} p={VPP} o={ease(f, x4, 10)} />
          {VCIRCS.map((k, i) => <Dot key={i} v={V} p={k.c} color={cols[i]} />)}
        </VBox>
      </Svg>
      <PL v={V} at={[0, 5]} dx={20} dy={-20} start={l[0] + 100} end={x4} color={C.red} size={48} w={200}>halfway: 5</PL>
      <PL v={V} at={VPP} dx={14} dy={-84} start={x4 + 10} color={C.ink} size={52} w={160}>(5, 5)</PL>
      {R(90, l[0], x4, 'y^2-1=(y-10)^2-1')}
      {R(170, l[0] + 120, x4, 'y=5', C.green, 60)}
      <TexAt x={1060} y={260} start={l[1] + 20} end={l[2]} tex={'\\cancel{12\\div2=6}'} size={60} color={C.red} />
      <Lbl x={1440} y={266} start={l[1] + 50} end={l[2]} color={C.red} size={44} w={500}>different sizes</Lbl>
      {R(260, l[2], x4, 'x^2-1=(x-12)^2-25')}
      {R(350, l[3], l[3] + 80, 'x^2-1=x^2-24x+144-25')}
      {R(350, l[3] + 80, x4, '\\cancel{x^2}-1=\\cancel{x^2}-24x+144-25')}
      {R(440, l[3] + 90, x4, '-1=119-24x')}
      {R(530, l[3] + 120, x4, '24x=120')}
      {R(620, l[3] + 150, x4, 'x=5', C.green, 60)}
      {R(110, x4 + 6, undefined, '5^2+5^2-1=49')}
      {R(200, x4 + 100, undefined, '\\text{tangent}=\\sqrt{49}=7', C.ink, 56)}
      <Answer x={1700} y={420} value="7" start={L(scene, 4, 0.92)} chime={CHIME} />
      {R(600, x4 + 160, undefined, '7^2+5^2-25=49', C.muted, 48)}
      <Lbl x={1060} y={680} start={x4 + 170} color={C.muted} size={40} w={800}>check with circle 2</Lbl>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2].map((i) => L(scene, i, 0));
  const T = TOUCH[0];
  return (
    <>
      <Svg>
        <FullBox>
          <Circles v={F} />
          <Tangents v={F} o={ease(f, l[1], 10)} ticks={1} />
          <Seg v={F} a={[0, 0]} b={T} color={C.primary} w={7} prog={ease(f, l[0], 16)} o={1 - ease(f, l[1], 8)} />
          <Seg v={F} a={T} b={PP} w={9} prog={ease(f, l[0], 16)} o={1 - ease(f, l[1], 8)} />
          <Seg v={F} a={[0, 0]} b={PP} color={C.ink} w={6} dash prog={ease(f, l[0] + 12, 18)} o={1 - ease(f, l[1], 8)} />
          <RA v={F} t={T} p={[0, 0]} q={PP} o={ease(f, l[0] + 20, 8) * (1 - ease(f, l[1], 8))} s={16} />
          <PDot v={F} o={ease(f, l[0] + 8, 10)} />
        </FullBox>
      </Svg>
      <PL v={F} at={PP} dx={-24} dy={-62} start={l[0] + 8} size={48} w={60}>P</PL>
      <TexAt x={X} y={150} start={l[0] + 6} tex={'\\text{tangent}^2=\\text{distance}^2-\\text{radius}^2'} size={48} />
      <TexAt x={X} y={290} start={l[1]} tex={'\\text{tangent}_1^2=\\text{tangent}_2^2'} size={56} />
      <TexAt x={X} y={400} start={l[1] + 40} tex={'\\cancel{x^2}\\ \\ \\cancel{y^2}\\ \\ \\text{cancel}'} size={56} color={C.muted} />
      <TexAt x={X} y={510} start={l[1] + 90} tex={'P=(4,\\,3)'} size={60} color={C.green} />
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void [Lbl, PL, QCard, TOUCH, VTOUCH, Card, Dot, CIRCS, Chip];
