import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, Axes, Badge, Card, Check, ChoiceChip, ChoiceRow, Chime, ERR, G, GRN, Lab, NumLine, OK, type Plane, Pt, Say, SLUG, Steps, Strike, Sv, Tag, TexAt, TICK, VIO,
  endV, pm, pts, wf, win,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const F = NUNITO;
const T = String.raw;
const DX = VIO;
const DY = AMB;

// ---------- shared figures ----------
type Xy = [number, number];
const P4: Plane = { L: 4, U: 140, OX: 300, OY: 780 };
const P5: Plane = { L: 5, U: 112, OX: 300, OY: 780 };
const PX = 990; // right panel x
const S4 = 560;

const hexPts = (L: number, k: number): Xy[] => [[0, 0], [k, 0], [L, L - k], [L, L], [L - k, L], [0, k]];
const tlPts = (L: number, k: number): Xy[] => [[0, k], [0, L], [L - k, L]];
const brPts = (L: number, k: number): Xy[] => [[k, 0], [L, 0], [L, L - k]];
const LOWER: Xy[] = [[0, 0], [4, 0], [0, 4]]; // below x + y = 4
const GOOD: Xy[] = [[0, 0], [1, 0], [2.5, 1.5], [1.5, 2.5], [0, 1]]; // band and below the line
const FLAP: Xy[] = [[2.5, 1.5], [4, 3], [4, 4], [3, 4], [1.5, 2.5]]; // band above the line
const RED_TL: Xy[] = [[0, 1], [0, 4], [1.5, 2.5]];
const RED_BR: Xy[] = [[1, 0], [4, 0], [2.5, 1.5]];

/** The square with the band, the corners and the edge lines; k is how far apart is still "close". */
const Fig: React.FC<{ P: Plane; k: number; diag?: number; up?: number; down?: number; band?: number; corners?: number; edges?: number }> = ({ P, k, diag = 0, up = 0, down = 0, band = 0, corners = 0, edges = 0 }) => {
  const m = pm(P);
  const S = P.L * P.U;
  const L = P.L;
  const clip = `fig-${L}-${k}`;
  const line = (x0: number, y0: number, x1: number, y1: number, color: string, w: number, o = 1) => (
    <line x1={m(x0, y0)[0]} y1={m(x0, y0)[1]} x2={m(x1, y1)[0]} y2={m(x1, y1)[1]} stroke={color} strokeWidth={w} opacity={o} />
  );
  return (
    <g>
      <clipPath id={clip}><rect x={P.OX} y={P.OY - S} width={S} height={S} /></clipPath>
      {band > 0.01 && <polygon points={pts(P, hexPts(L, k))} fill={GRN} opacity={0.35 * band} />}
      {corners > 0.01 && <polygon points={pts(P, tlPts(L, k))} fill={ERR} opacity={0.32 * corners} />}
      {corners > 0.01 && <polygon points={pts(P, brPts(L, k))} fill={ERR} opacity={0.32 * corners} />}
      <g clipPath={`url(#${clip})`}>
        {diag > 0.01 && line(0, 0, L * diag, L * diag, VIO, 8)}
        {up > 0.01 && line(-1, -1 + up * k, L + 1, L + 1 + up * k, GRN, 9)}
        {down > 0.01 && line(-1, -1 - down * k, L + 1, L + 1 - down * k, GRN, 9)}
        {edges > 0.01 && line(-1, -1 + k, L, L + k, GRN, 9, edges)}
        {edges > 0.01 && line(-1 + k, -1, L + k, L, GRN, 9, edges)}
      </g>
    </g>
  );
};

/** The line x + y = L, drawn from the top-left corner down to the bottom-right. */
const SumLine: React.FC<{ P: Plane; p: number }> = ({ P, p }) => {
  const [x0, y0] = pm(P)(0, P.L);
  const S = P.L * P.U;
  return p < 0.01 ? null : <line x1={x0} y1={y0} x2={x0 + S * p} y2={y0 + S * p} stroke={VIO} strokeWidth={9} strokeLinecap="round" />;
};

const Poly: React.FC<{ P?: Plane; p: Xy[]; fill: string; o: number; stroke?: string; w?: number }> = ({ P = P4, p, fill, o, stroke, w = 0 }) =>
  o < 0.01 ? null : <polygon points={pts(P, p)} fill={fill} fillOpacity={o} stroke={stroke} strokeWidth={w} strokeOpacity={Math.min(1, o * 2)} />;

/** Bracket: horizontal from (a, c) to (b, c); vertical from (c, a) to (c, b). */
const Brk: React.FC<{ a: number; b: number; c: number; vertical?: boolean; o: number; color?: string }> = ({ a, b, c, vertical, o, color = VIO }) => {
  if (o < 0.01) return null;
  const d = vertical ? `M ${c - 16} ${a} L ${c} ${a} L ${c} ${b} L ${c - 16} ${b}` : `M ${a} ${c + 16} L ${a} ${c} L ${b} ${c} L ${b} ${c + 16}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** White pill label inside a figure, at maths point (x, y). */
const Pill: React.FC<{ P?: Plane; x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ P = P4, x, y, start, end, size = 48, color = C.ink, children }) => {
  const [px, py] = pm(P)(x, y);
  return (
    <Lab x={px} y={py} start={start} end={end} size={size} color={color}>
      <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.9)', borderRadius: 16, padding: '4px 14px' }}>{children}</span>
    </Lab>
  );
};

const Q = (marks?: number[]) => {
  const M = ({ k, children }: { k: number; children: React.ReactNode }) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={100} y={145} w={1720} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '14px 34px' }}>
      Two numbers x and y are each chosen <M k={0}>at random between 0 and 4</M>. What is the probability that x and y <M k={1}>differ by less than 1</M> and also <M k={2}>x + y &lt; 4</M>?
    </Card>
  );
};
const CHOICES = [T`\dfrac{3}{16}`, T`\dfrac{7}{32}`, T`\dfrac{1}{4}`, T`\dfrac{7}{16}`, T`\dfrac{1}{2}`];
const CH = CHOICES.map((c, i) => <Tex key={i} tex={c} size={48} />);
const CHROW = <ChoiceRow x={110} y={310} items={CH} size={48} start={() => -5} />;

// ---------- the pre-pause number line (deliberately not to scale for any choice) ----------
const NL = { x0: 360, y: 760, u: 300 };
const Line4: React.FC<{ x: number; y: number; brace?: number; x0?: number; u?: number }> = ({ x, y, brace = 0, x0 = NL.x0, u = NL.u }) => (
  <Sv>
    <NumLine x0={x0} y={NL.y} u={u} max={4} dots={[{ label: 'x', v: x, color: DX }, { label: 'y', v: y, color: DY }]} brace={{ label: 'less than 1 apart?', o: brace }} />
  </Sv>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'must follow');
  return (
    <Bg>
      <Line4 x={1.5} y={2.2} />
      <Card x={200} y={260} w={720} start={t} style={{ textAlign: 'center', border: `6px solid ${GRN}` }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>rule 1</div>
        <div style={{ fontSize: 58, fontWeight: 900 }}>less than 1 apart</div>
      </Card>
      <Card x={1000} y={260} w={720} start={wf(scene, 0, 'two rules')} style={{ textAlign: 'center', border: `6px solid ${VIO}` }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>rule 2</div>
        <div style={{ fontSize: 58, fontWeight: 900 }}>sum less than 4</div>
      </Card>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    {Q([wf(scene, 0, 'between zero'), wf(scene, 1, 'differ'), wf(scene, 1, 'add to')])}
    {CHROW}
    <Line4 x={1.5} y={2.2} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHop = wf(scene, 0, 'one and a half');
  const l1 = at(scene, 1, 0);
  const hop = ease(f, tHop, 12);
  const y = 2.9 + (1.5 - 2.9) * hop;
  return (
    <Bg>
      {Q()}
      {CHROW}
      <Line4 x={2.2} y={y} brace={ease(f, l1 + 4, 12)} />
      <TexAt x={NL.x0 + 1.5 * NL.u} y={NL.y - 162} tex={T`1\dfrac{1}{2}`} size={56} color={DY} start={tHop + 8} end={l1} />
      <Tag x={1420} y={342} start={wf(scene, 0, 'not just')} end={l1} center>any number, not just whole numbers</Tag>
      <Tag x={520} y={480} start={wf(scene, 1, 'less than one')} center color={GRN} size={52}>less than 1 apart</Tag>
      <Tag x={1400} y={480} start={wf(scene, 1, 'sum')} center size={52}>AND sum less than 4</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    {Q()}
    {CHROW}
    <Line4 x={2.2} y={1.5} brace={1} x0={190} u={270} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: the square ----------
const S1Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P4);
  const l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const tAcross = wf(scene, 1, 'across'), tUp = wf(scene, 1, 'up number'), tLands = wf(scene, 1, 'lands');
  const [px, py] = m(1.2, 2.8);
  const spots: Xy[] = [[3, 1], [0.8, 1.1], [2.8, 3.2], [1.7, 2.1]];
  const hopK = spots.reduce((k, _, i) => (f >= l3 + 8 + i * 38 ? i : k), -1);
  const [qx, qy] = hopK < 0 ? [px, py] : m(...spots[hopK]);
  const tTop = wf(scene, 2, 'four wide'), tRight = wf(scene, 2, 'four tall');
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, at(scene, 1, 0) - 10, 10) }}>
        <Line4 x={1.2} y={2.8} />
      </div>
      <Say x={PX} y={220} start={wf(scene, 0, 'turn the pair')} end={l2} size={60} color={VIO} weight={900}>a pair = one point</Say>
      <Sv>
        <Axes P={P4} p={ease(f, at(scene, 1, 0), 34)} />
        <G a={tLands - 6} b={l3}>
          <line x1={px} y1={py} x2={px} y2={P4.OY} stroke={DX} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, tAcross, 12)} />
          <line x1={px} y1={py} x2={P4.OX} y2={py} stroke={DY} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, tUp, 12)} />
        </G>
        <G a={tLands - 6}>
          <Pt x={qx} y={qy} r={17} />
        </G>
        <Brk a={P4.OX} b={P4.OX + S4} c={196} o={ease(f, tTop, 10)} />
        <Brk a={P4.OY - S4} b={P4.OY} c={P4.OX + S4 + 30} vertical o={ease(f, tRight, 10)} />
      </Sv>
      <Lab x={P4.OX + S4 / 2} y={168} start={tTop} size={52} color={VIO}>4</Lab>
      <Lab x={P4.OX + S4 + 76} y={P4.OY - S4 / 2} start={tRight} size={52} color={VIO}>4</Lab>
      <Say x={PX} y={320} start={tAcross} size={56} color={DX}>x: across</Say>
      <Say x={PX} y={400} start={tUp} size={56} color={DY}>y: up</Say>
      <Steps x={PX} y={520} pieces={[{ tex: T`\text{area}`, at: wf(scene, 2, 'its area') }, { tex: '=', at: wf(scene, 2, 'four times four') }, { tex: T`4 \times 4`, at: wf(scene, 2, 'four times four') }, { tex: '=', at: wf(scene, 2, 'which is sixteen') }, { tex: '16', at: wf(scene, 2, 'sixteen'), color: VIO }]} size={62} />
      <Card x={PX} y={680} w={820} start={wf(scene, 3, 'chance')} style={{ fontSize: 52, fontWeight: 800 }}>chance = share of the area</Card>
    </Bg>
  );
};

// ---------- Solution 1: the band ----------
const S1Band: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P4);
  const l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const diag = ease(f, wf(scene, 0, 'diagonal'), 30);
  const up = ease(f, wf(scene, 1, 'move up'), 30);
  const down = ease(f, wf(scene, 2, 'move down'), 30);
  const arrow = (x: number, y0: number, y1: number, o: number) => {
    const [ax, ay0] = m(x, y0), [, ay1] = m(x, y1);
    const dir = y1 > y0 ? -1 : 1;
    return (
      <g opacity={o}>
        <line x1={ax} y1={ay0} x2={ax} y2={ay1 + dir * 16} stroke={AMB} strokeWidth={7} />
        <path d={`M ${ax - 16} ${ay1 - dir * 24} L ${ax} ${ay1} L ${ax + 16} ${ay1 - dir * 24}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <text x={ax + 24} y={(ay0 + ay1) / 2 + 17} fontFamily={F} fontWeight={900} fontSize={52} fill={AMB}>1</text>
      </g>
    );
  };
  return (
    <Bg>
      <Sv>
        <Axes P={P4} p={1} />
        <Fig P={P4} k={1} diag={diag} up={up} down={down} band={ease(f, wf(scene, 3, 'band'), 16)} corners={ease(f, wf(scene, 4, 'corner'), 16)} />
        {arrow(1, 1, 2, ease(f, wf(scene, 1, 'by one'), 10) * (1 - ease(f, l2, 10)))}
        {arrow(3, 3, 2, ease(f, wf(scene, 2, 'by one'), 10) * (1 - ease(f, l3, 10)))}
      </Sv>
      <TexAt x={PX + 124} y={260} tex="x = y" size={62} color={VIO} start={wf(scene, 0, 'equal')} />
      <TexAt x={PX + 190} y={380} tex="y = x + 1" size={62} color={OK} start={wf(scene, 1, 'one more')} />
      <TexAt x={PX + 190} y={500} tex="y = x - 1" size={62} color={OK} start={wf(scene, 2, 'one less')} />
      <Tag x={PX} y={610} start={wf(scene, 3, 'less than')} color={GRN} size={50}>less than 1 apart</Tag>
      <Tag x={PX} y={720} start={wf(scene, 4, 'one or more')} color={ERR} size={50}>1 or more apart</Tag>
    </Bg>
  );
};

// ---------- Solution 1: the area ----------
const S1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0);
  const tUp = wf(scene, 0, 'one up'), tThree = wf(scene, 0, 'three');
  const pulse = ease(f, wf(scene, 0, 'top-left'), 10) * (1 - ease(f, l1, 14)) * (0.5 + 0.5 * Math.abs(Math.sin(f / 6)));
  return (
    <Bg>
      <Sv>
        <Axes P={P4} p={1} />
        <Fig P={P4} k={1} band={1} corners={1} edges={1} />
        <Poly p={tlPts(4, 1)} fill="none" o={pulse} stroke={ERR} w={10} />
        <Poly p={brPts(4, 1)} fill="none" o={ease(f, wf(scene, 2, 'bottom-right'), 10) * (1 - ease(f, at(scene, 3, 0), 10))} stroke={ERR} w={10} />
        <Brk a={P4.OY - 140} b={P4.OY} c={215} vertical color={ERR} o={ease(f, tUp, 10) * (1 - ease(f, l2, 10))} />
        <Brk a={P4.OY - S4} b={P4.OY - 140} c={215} vertical o={ease(f, tThree, 10) * (1 - ease(f, l2, 10))} />
        <Brk a={P4.OX} b={P4.OX + 420} c={196} o={ease(f, tThree, 10) * (1 - ease(f, l2, 10))} />
      </Sv>
      <Lab x={170} y={P4.OY - 80} start={tUp} end={l2} size={52} color={ERR}>1</Lab>
      <Lab x={170} y={P4.OY - 350} start={tThree} end={l2} size={52} color={VIO}>3</Lab>
      <Lab x={P4.OX + 210} y={168} start={tThree} end={l2} size={52} color={VIO}>3</Lab>
      <Pill x={0.95} y={3.05} start={wf(scene, 1, 'four and a half')} size={56}><Tex tex={T`4\dfrac{1}{2}`} size={56} /></Pill>
      <Pill x={3.05} y={0.95} start={wf(scene, 2, 'same')} size={56}><Tex tex={T`4\dfrac{1}{2}`} size={56} /></Pill>
      <Pill x={2} y={2} start={wf(scene, 3, 'seven')} size={100} color={OK}>7</Pill>
      <Steps x={PX} y={165} pieces={[{ tex: '4 - 1', at: tThree }, { tex: '=', at: tThree }, { tex: '3', at: tThree, color: VIO }]} size={62} />
      <Steps x={PX} y={275} pieces={[{ tex: T`\dfrac{3 \times 3}{2}`, at: wf(scene, 1, 'three times') }, { tex: '=', at: wf(scene, 1, "that's") }, { tex: T`4\dfrac{1}{2}`, at: wf(scene, 1, 'four and a half') }]} size={62} />
      <Steps x={PX} y={478} pieces={[{ tex: T`4\dfrac{1}{2} + 4\dfrac{1}{2}`, at: wf(scene, 2, 'two corners') }, { tex: '=', at: wf(scene, 2, 'make') }, { tex: '9', at: wf(scene, 2, 'nine'), color: ERR }]} size={62} />
      <Steps x={PX} y={680} pieces={[{ tex: '16 - 9', at: wf(scene, 3, 'sixteen minus') }, { tex: '=', at: wf(scene, 3, 'which is') }, { tex: '7', at: wf(scene, 3, 'seven'), color: OK }]} size={66} />
    </Bg>
  );
};

// ---------- Solution 1: the second rule and the fold ----------
const S1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const [cx, cy] = pm(P4)(2, 2);
  const tFold = wf(scene, 2, 'fold');
  const fold = ease(f, tFold, wf(scene, 2, 'lands') - tFold + 10);
  const tHalf = wf(scene, 3, 'three and a half');
  const tDouble = wf(scene, 3, 'double');
  const tAns = wf(scene, 4, 'seven'), tB = wf(scene, 4, 'choice');
  const dim = ease(f, wf(scene, 1, 'above'), 14);
  return (
    <Bg>
      <Sv>
        <Axes P={P4} p={1} />
        <Fig P={P4} k={1} edges={1} corners={1 - ease(f, l1, 14)} />
        <Poly p={GOOD} fill={GRN} o={0.35 + 0.2 * ease(f, wf(scene, 2, 'half'), 12)} />
        <Poly p={FLAP} fill={GRN} o={0.35 * (1 - ease(f, l2 - 2, 6))} />
        <Poly p={[[4, 0], [4, 4], [0, 4]]} fill="#fff" o={0.55 * dim * (1 - ease(f, l2, 10))} />
        {f >= l2 - 2 && (
          <g transform={`translate(${cx} ${cy}) rotate(45) scale(1 ${1 - 2 * fold}) rotate(-45) translate(${-cx} ${-cy})`} opacity={1 - ease(f, l3, 16)}>
            <Poly p={FLAP} fill={AMB} o={0.55} stroke={AMB} w={6} />
          </g>
        )}
        <SumLine P={P4} p={ease(f, wf(scene, 0, 'exactly'), 30)} />
      </Sv>
      <Pill x={2} y={2} start={-12} end={wf(scene, 0, 'exactly')} size={100} color={OK}>7</Pill>
      <Pill x={1.35} y={0.55} start={wf(scene, 1, 'below')} end={l2} color={VIO}>less than 4</Pill>
      <Pill x={2.9} y={3.45} start={wf(scene, 1, 'above')} end={l2} color={C.muted}>more than 4</Pill>
      <Pill x={1.15} y={1.2} start={tHalf} size={56} color={OK}><Tex tex={T`3\dfrac{1}{2}`} size={56} color={OK} /></Pill>
      <TexAt x={PX + 190} y={220} tex="x + y = 4" size={66} color={VIO} start={wf(scene, 0, 'exactly four')} end={l3} />
      <Tag x={PX} y={285} start={wf(scene, 2, 'cuts it')} end={l3} color={GRN} size={50}>the line cuts it in half</Tag>
      <Steps x={PX} y={175} pieces={[{ tex: T`7 \div 2`, at: wf(scene, 3, 'half of seven') }, { tex: '=', at: tHalf }, { tex: T`3\dfrac{1}{2}`, at: tHalf, color: OK }]} size={62} />
      <Steps x={PX} y={350} pieces={[{ tex: T`3\dfrac{1}{2} \text{ out of } 16`, at: wf(scene, 3, 'out of') }]} size={62} />
      <Tag x={PX + 500} y={375} start={tDouble} color={AMB} size={50}>×2 and ×2</Tag>
      <ChoiceRow x={PX - 10} y={555} items={CH} size={48} gap={12} start={() => l4 - 4} lit={{ i: 1, at: tB }} />
      <Badge x={1430} y={775} h={130} start={tAns}>7/32 — choice B</Badge>
      {f >= tAns && <Confetti x={1430} y={720} start={tAns} seed={7} />}
      <Chime at={endV(scene, 4)} />
    </Bg>
  );
};

// ---------- Solution 2: start with the sum ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P4);
  const l = (i: number) => at(scene, i, 0);
  const red = ease(f, wf(scene, 1, 'corners'), 16);
  const tBase = wf(scene, 2, 'from one');
  const tx = wf(scene, 3, 'across'), ty = wf(scene, 3, 'two and a half'), tH = wf(scene, 3, 'height');
  const [px, py] = m(1.5, 2.5);
  const low = wf(scene, 4, 'lower');
  const end = l(6);
  return (
    <Bg>
      <Sv>
        <Axes P={P4} p={ease(f, -6, 20)} />
        <Poly p={LOWER} fill={VIO} o={0.16 * ease(f, wf(scene, 0, 'below'), 14)} />
        <Poly p={GOOD} fill={GRN} o={0.35 * red} />
        <Poly p={RED_TL} fill={ERR} o={0.35 * red} stroke={ERR} w={ease(f, l(2), 8) * 8 * (1 - ease(f, low, 8))} />
        <Poly p={RED_BR} fill={ERR} o={0.35 * red} stroke={ERR} w={ease(f, low, 8) * 8 * (1 - ease(f, l(5), 8))} />
        <SumLine P={P4} p={1} />
        <Brk a={P4.OY - S4} b={P4.OY - 140} c={215} vertical o={ease(f, tBase, 10) * (1 - ease(f, l(5), 10))} />
        <G a={tx} b={l(5)}>
          <line x1={px} y1={py} x2={px} y2={P4.OY} stroke={DX} strokeWidth={5} strokeDasharray="12 10" />
        </G>
        <G a={ty} b={l(5)}>
          <line x1={px} y1={py} x2={P4.OX} y2={py} stroke={DY} strokeWidth={5} strokeDasharray="12 10" />
        </G>
        <G a={tH} b={l(5)}>
          <line x1={P4.OX + 4} y1={py} x2={px - 4} y2={py} stroke={ERR} strokeWidth={10} strokeLinecap="round" />
        </G>
        <G a={tx - 4} b={l(5)}>
          <Pt x={px} y={py} color={C.ink} r={14} />
        </G>
      </Sv>
      <Lab x={170} y={P4.OY - 350} start={wf(scene, 2, 'three')} end={l(5)} size={52} color={VIO}>3</Lab>
      <Pill x={2.55} y={3.15} start={tx} end={l(5)} color={DX}><Tex tex={T`1\dfrac{1}{2} \text{ across}`} size={56} color={DX} /></Pill>
      <Pill x={3.05} y={2.3} start={ty} end={l(5)} color={DY}><Tex tex={T`2\dfrac{1}{2} \text{ up}`} size={56} color={DY} /></Pill>
      <Pill x={0.75} y={2.1} start={tH} end={l(4)} color={ERR}><Tex tex={T`1\dfrac{1}{2}`} size={56} color={ERR} /></Pill>
      <Pill x={0.6} y={2.4} start={wf(scene, 4, 'two and a quarter')} color={ERR}><Tex tex={T`2\dfrac{1}{4}`} size={56} color={ERR} /></Pill>
      <Pill x={2.4} y={0.6} start={low + 12} color={ERR}><Tex tex={T`2\dfrac{1}{4}`} size={56} color={ERR} /></Pill>
      <Steps x={PX} y={200} pieces={[{ tex: T`16 \div 2`, at: wf(scene, 0, 'half the square') }, { tex: '=', at: wf(scene, 0, 'eight') }, { tex: '8', at: wf(scene, 0, 'eight'), color: VIO }]} size={62} />
      <Steps x={PX} y={300} end={end} pieces={[{ tex: T`3 \times 1\dfrac{1}{2} \div 2`, at: wf(scene, 4, 'three times') }, { tex: '=', at: wf(scene, 4, 'two and a quarter') }, { tex: T`2\dfrac{1}{4}`, at: wf(scene, 4, 'two and a quarter'), color: ERR }]} size={58} />
      <Steps x={PX} y={500} end={end} pieces={[{ tex: T`2\dfrac{1}{4} + 2\dfrac{1}{4}`, at: wf(scene, 5, 'both') }, { tex: '=', at: wf(scene, 5, 'four and a half') }, { tex: T`4\dfrac{1}{2}`, at: wf(scene, 5, 'four and a half'), color: ERR }]} size={58} />
      <Steps x={PX} y={680} pieces={[{ tex: T`8 - 4\dfrac{1}{2}`, at: wf(scene, 5, 'eight minus') }, { tex: '=', at: wf(scene, 5, 'is three') }, { tex: T`3\dfrac{1}{2}`, at: wf(scene, 5, 'three and a half'), color: OK }]} size={58} />
      <Check x={PX + 480} y={698} start={wf(scene, 5, 'same')} />
      <Card x={PX} y={320} w={880} start={wf(scene, 6, 'fold')} style={{ fontSize: 50, fontWeight: 800, border: `6px solid ${GRN}` }}>fold: quickest</Card>
      <Card x={PX} y={450} w={880} start={wf(scene, 6, 'this way')} style={{ fontSize: 50, fontWeight: 800, border: `6px solid ${VIO}` }}>this way: works even if the line isn't halfway</Card>
    </Bg>
  );
};

// ---------- traps ----------
const PT4: Plane = { L: 4, U: 140, OX: 230, OY: 780 };
const TX = 990;

/** Lower-half unit cells: clipped pieces of the good region. */
const Cell: React.FC<{ i: number; j: number; o: number; color: string }> = ({ i, j, o, color }) => {
  const m = pm(PT4);
  if (o < 0.01) return null;
  const [x, y] = m(i, j + 1);
  return (
    <g>
      <clipPath id={`cell-${i}-${j}`}><rect x={x} y={y} width={140} height={140} /></clipPath>
      <g clipPath={`url(#cell-${i}-${j})`}>
        <Poly P={PT4} p={GOOD} fill={color} o={0.75 * o} stroke={C.ink} w={3} />
      </g>
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const tE = wf(scene, 0, 'eight out'), tForget = wf(scene, 0, 'forgets');
  const tD = wf(scene, 1, 'whole band');
  const tC = wf(scene, 2, 'one is a'), tWhen = wf(scene, 3, 'and when');
  const t5 = wf(scene, 5, 'two full'), t5h = wf(scene, 5, 'two halves'), t6 = wf(scene, 6, 'quarter');
  const grid = ease(f, L(4), 14);
  const sq = win(f, -6, tWhen);
  const sqA = ease(f, L(4) - 2, 10);
  return (
    <Bg>
      {/* E, D, C on the square */}
      <Sv>
        <g opacity={sq}>
          <Axes P={PT4} p={1} />
          <Poly P={PT4} p={LOWER} fill={ERR} o={0.32 * win(f, -6, L(1))} />
          <Poly P={PT4} p={hexPts(4, 1)} fill={ERR} o={0.32 * win(f, L(1), L(2))} />
          <Poly P={PT4} p={[[0, 0], [1, 0], [1, 4], [0, 4]]} fill={AMB} o={0.4 * win(f, L(2) + 4, tWhen)} />
          <SumLine P={PT4} p={1 - win(f, L(1), tWhen)} />
        </g>
      </Sv>
      <ChoiceChip x={TX} y={190} letter="E" start={L(0)} end={L(1)}><Tex tex={T`\dfrac{1}{2}`} size={64} color="#fff" /></ChoiceChip>
      <Steps x={TX} y={400} end={L(1)} pieces={[{ tex: T`8 \text{ out of } 16`, at: tE }, { tex: '=', at: tE + 20 }, { tex: T`\dfrac{1}{2}`, at: tE + 20 }]} size={66} />
      <Tag x={TX} y={600} start={tForget} end={L(1)} color={ERR} size={50}>forgets: less than 1 apart</Tag>
      <Strike x={TX - 6} y={258} w={172} start={tForget} end={L(1)} color="#222" />

      <ChoiceChip x={TX} y={190} letter="D" start={L(1)} end={L(2)}><Tex tex={T`\dfrac{7}{16}`} size={64} color="#fff" /></ChoiceChip>
      <Steps x={TX} y={400} end={L(2)} pieces={[{ tex: T`7 \text{ out of } 16`, at: tD }, { tex: '=', at: tD + 20 }, { tex: T`\dfrac{7}{16}`, at: tD + 20 }]} size={66} />
      <Tag x={TX} y={600} start={wf(scene, 1, 'forgot')} end={L(2)} color={ERR} size={50}>forgets: sum less than 4</Tag>
      <Strike x={TX - 6} y={258} w={216} start={wf(scene, 1, 'forgot')} end={L(2)} color="#222" />

      <ChoiceChip x={TX} y={190} letter="C" start={L(2)} end={L(4)}><Tex tex={T`\dfrac{1}{4}`} size={64} color="#fff" /></ChoiceChip>
      <Steps x={TX} y={400} end={tWhen} pieces={[{ tex: T`1 \text{ out of } 4`, at: tC }, { tex: '=', at: tC + 16 }, { tex: T`\dfrac{1}{4}`, at: tC + 16 }]} size={66} />
      <Strike x={TX - 6} y={258} w={172} start={wf(scene, 3, 'skips')} end={L(4)} color="#222" />

      {/* x in the middle: y has 2 of 4 */}
      <Sv>
        <G a={tWhen} b={L(4)}>
          <NumLine x0={360} y={660} u={300} max={4} />
          <rect x={660} y={630} width={600} height={60} fill={VIO} opacity={0.28 * ease(f, wf(scene, 3, 'middle'), 10)} stroke={VIO} strokeWidth={5} />
          <circle cx={960} cy={660} r={22} fill={DX} stroke="#fff" strokeWidth={5} />
          <text x={960} y={602} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill={DX}>x</text>
        </G>
      </Sv>
      <Tag x={TX + 210} y={232} start={wf(scene, 3, 'skips')} end={L(4)} color={ERR} size={52}>skips: sum less than 4</Tag>
      <Tag x={960} y={750} start={wf(scene, 3, 'more room')} end={L(4)} center color={GRN} size={54}>y gets 2 out of 4</Tag>

      {/* A: whole squares only */}
      <Sv>
        <g opacity={sqA}>
          <Axes P={PT4} p={1} />
          <Poly P={PT4} p={GOOD} fill={GRN} o={0.25} />
          {[1, 2, 3].map((k) => (
            <g key={k} opacity={grid}>
              <line x1={pm(PT4)(k, 0)[0]} y1={PT4.OY} x2={pm(PT4)(k, 0)[0]} y2={PT4.OY - S4} stroke={C.muted} strokeWidth={3} />
              <line x1={PT4.OX} y1={pm(PT4)(0, k)[1]} x2={PT4.OX + S4} y2={pm(PT4)(0, k)[1]} stroke={C.muted} strokeWidth={3} />
            </g>
          ))}
          <Cell i={0} j={0} color={GRN} o={ease(f, L(4) + 30, 10)} />
          <Cell i={1} j={1} color={GRN} o={ease(f, L(4) + 30, 10)} />
          <Cell i={0} j={1} color={GRN} o={ease(f, L(4) + 30, 10)} />
          <Cell i={1} j={0} color={GRN} o={ease(f, L(4) + 30, 10)} />
          <Cell i={1} j={2} color={AMB} o={ease(f, wf(scene, 4, 'missed'), 10)} />
          <Cell i={2} j={1} color={AMB} o={ease(f, wf(scene, 4, 'missed'), 10)} />
          <SumLine P={PT4} p={1} />
        </g>
      </Sv>
      <Pill P={PT4} x={0.5} y={0.5} start={t5} color={OK}>1</Pill>
      <Pill P={PT4} x={1.5} y={1.5} start={t5 + 8} color={OK}>1</Pill>
      <Pill P={PT4} x={0.67} y={1.33} start={t5h} color={OK}><Tex tex={T`\dfrac{1}{2}`} size={48} color={OK} /></Pill>
      <Pill P={PT4} x={1.33} y={0.67} start={t5h + 8} color={OK}><Tex tex={T`\dfrac{1}{2}`} size={48} color={OK} /></Pill>
      <Pill P={PT4} x={2.05} y={2.95} start={t6}><Tex tex={T`\dfrac{1}{4}`} size={56} /></Pill>
      <Pill P={PT4} x={2.95} y={2.05} start={t6 + 8}><Tex tex={T`\dfrac{1}{4}`} size={56} /></Pill>
      <Sv>
        <G a={t6}>
          <line x1={pm(PT4)(1.9, 2.75)[0]} y1={pm(PT4)(1.9, 2.75)[1]} x2={pm(PT4)(1.55, 2.25)[0]} y2={pm(PT4)(1.55, 2.25)[1]} stroke={C.ink} strokeWidth={4} />
          <line x1={pm(PT4)(2.75, 1.9)[0]} y1={pm(PT4)(2.75, 1.9)[1]} x2={pm(PT4)(2.25, 1.55)[0]} y2={pm(PT4)(2.25, 1.55)[1]} stroke={C.ink} strokeWidth={4} />
        </G>
      </Sv>
      <ChoiceChip x={TX} y={190} letter="A" start={L(4)}><Tex tex={T`\dfrac{3}{16}`} size={64} color="#fff" /></ChoiceChip>
      <Strike x={TX - 6} y={258} w={216} start={endV(scene, 4, -6)} color="#222" />
      <Steps x={TX} y={380} pieces={[{ tex: T`1 + 1 + \dfrac{1}{2} + \dfrac{1}{2}`, at: t5 }, { tex: '=', at: wf(scene, 5, "that's three") }, { tex: '3', at: wf(scene, 5, "that's three"), color: OK }]} size={60} />
      <Steps x={TX} y={540} pieces={[{ tex: T`\dfrac{1}{4} + \dfrac{1}{4}`, at: t6 }, { tex: '=', at: wf(scene, 6, 'add') }, { tex: T`\dfrac{1}{2}`, at: wf(scene, 6, 'missing half'), color: AMB }]} size={60} />
    </Bg>
  );
};

// ---------- variant ----------
const VCard = ({ start }: { start: number }) => (
  <Card x={100} y={170} w={1720} start={start} style={{ fontSize: 56, fontWeight: 800 }}>x and y: each between 0 and 5</Card>
);
const VLine: React.FC<{ x0: number; u: number; brace?: number }> = ({ x0, u, brace = 0 }) => (
  <Sv>
    <NumLine x0={x0} y={710} u={u} max={5} dots={[{ label: 'x', v: 1.4, color: DX }, { label: 'y', v: 2.6, color: DY }]} brace={{ label: 'less than 2 apart?', o: brace }} />
  </Sv>
);
const Rules: React.FC<{ a: number; b: number; x: number }> = ({ a, b, x }) => (
  <>
    <Tag x={x - 310} y={370} start={a} center color={GRN} size={52}>differ by less than 2</Tag>
    <Tag x={x + 310} y={370} start={b} center size={52}>add to less than 5</Tag>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <VCard start={at(scene, 0, 0.05)} />
      <Rules a={wf(scene, 1, 'differ')} b={wf(scene, 1, 'add')} x={960} />
      <VLine x0={360} u={240} brace={ease(f, wf(scene, 1, 'differ'), 12)} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard start={-10} />
    <Rules a={-10} b={-10} x={720} />
    <VLine x0={180} u={220} brace={1} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </Bg>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l3 = at(scene, 3, 0);
  const S = P5.L * P5.U;
  const U = P5.U;
  const tCut = wf(scene, 1, 'cuts');
  const tSides = wf(scene, 1, 'sides');
  const tAns = wf(scene, 4, 'eight');
  const corners = ease(f, tCut, 14);
  return (
    <Bg>
      <Sv>
        <Axes P={P5} p={ease(f, -6, 20)} />
        <Fig P={P5} k={2} corners={corners} edges={corners} band={ease(f, wf(scene, 3, 'the band'), 14)} />
        <Poly P={P5} p={[[0, 0], [2, 0], [3.5, 1.5], [1.5, 3.5], [0, 2]]} fill={GRN} o={0.4 * ease(f, wf(scene, 3, 'cuts'), 14)} />
        <SumLine P={P5} p={ease(f, wf(scene, 3, 'sum line'), 24)} />
        <Brk a={P5.OX} b={P5.OX + S} c={196} o={ease(f, wf(scene, 0, 'five by five'), 10) * (1 - ease(f, l1, 10))} />
        <Brk a={P5.OY - S} b={P5.OY} c={P5.OX + S + 30} vertical o={ease(f, wf(scene, 0, 'five by five'), 10) * (1 - ease(f, l1, 10))} />
        <Brk a={P5.OY - S} b={P5.OY - 2 * U} c={215} vertical o={ease(f, tSides, 10) * (1 - ease(f, l3, 10))} />
        <Brk a={P5.OX} b={P5.OX + 3 * U} c={196} o={ease(f, tSides, 10) * (1 - ease(f, l3, 10))} />
      </Sv>
      <Lab x={P5.OX + S / 2} y={168} start={wf(scene, 0, 'five by five')} end={l1} size={52} color={VIO}>5</Lab>
      <Lab x={P5.OX + S + 76} y={P5.OY - S / 2} start={wf(scene, 0, 'five by five')} end={l1} size={52} color={VIO}>5</Lab>
      <Lab x={P5.OX + 1.5 * U} y={168} start={wf(scene, 1, 'three')} end={l3} size={52} color={VIO}>3</Lab>
      <Lab x={170} y={P5.OY - 3.5 * U} start={wf(scene, 1, 'three')} end={l3} size={52} color={VIO}>3</Lab>
      <Pill P={P5} x={0.9} y={4.1} start={wf(scene, 2, 'four and a half')} end={l3} color={ERR}><Tex tex={T`4\dfrac{1}{2}`} size={56} color={ERR} /></Pill>
      <Pill P={P5} x={4.1} y={0.9} start={wf(scene, 2, 'four and a half', 10)} end={l3} color={ERR}><Tex tex={T`4\dfrac{1}{2}`} size={56} color={ERR} /></Pill>
      <Pill P={P5} x={2.5} y={2.5} start={wf(scene, 3, 'which is sixteen')} end={wf(scene, 3, 'sum line')} size={72} color={OK}>16</Pill>
      <Steps x={PX} y={200} pieces={[{ tex: T`5 \times 5`, at: wf(scene, 0, 'five by five') }, { tex: '=', at: wf(scene, 0, 'twenty-five') }, { tex: '25', at: wf(scene, 0, 'twenty-five'), color: VIO }]} size={62} />
      <Steps x={PX} y={320} end={l3} pieces={[{ tex: '5 - 2', at: wf(scene, 1, 'five minus') }, { tex: '=', at: wf(scene, 1, 'which is') }, { tex: '3', at: wf(scene, 1, 'which is') }]} size={62} />
      <Steps x={PX} y={430} end={l3} pieces={[{ tex: T`\dfrac{3 \times 3}{2}`, at: wf(scene, 2, 'three times') }, { tex: '=', at: wf(scene, 2, 'four and a half') }, { tex: T`4\dfrac{1}{2}`, at: wf(scene, 2, 'four and a half') }]} size={60} />
      <Steps x={PX} y={620} end={l3} pieces={[{ tex: T`4\dfrac{1}{2} + 4\dfrac{1}{2}`, at: wf(scene, 2, 'both corners') }, { tex: '=', at: wf(scene, 2, 'make nine') }, { tex: '9', at: wf(scene, 2, 'nine'), color: ERR }]} size={60} />
      <Steps x={PX} y={340} pieces={[{ tex: '25 - 9', at: wf(scene, 3, 'twenty-five minus') }, { tex: '=', at: wf(scene, 3, 'which is sixteen') }, { tex: '16', at: wf(scene, 3, 'which is sixteen'), color: OK }]} size={62} />
      <Steps x={PX} y={490} pieces={[{ tex: T`16 \div 2`, at: wf(scene, 3, 'in half') }, { tex: '=', at: tAns }, { tex: '8', at: tAns, color: OK }]} size={62} />
      <Badge x={1500} y={720} w={440} h={170} start={tAns}><Tex tex={T`\dfrac{8}{25}`} size={58} color="#fff" /></Badge>
      <Chime at={endV(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const PR: Plane = { L: 4, U: 100, OX: 1340, OY: 710 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = pop(f, at(scene, 0, 0.3));
  return (
    <Bg>
      <Sv>
        <rect x={PR.OX} y={PR.OY - 400} width={400} height={400} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <Poly P={PR} p={GOOD} fill={GRN} o={0.45} />
        <SumLine P={PR} p={1} />
        <circle cx={pm(PR)(1.2, 1.4)[0]} cy={pm(PR)(1.2, 1.4)[1]} r={16 * s} fill={AMB} stroke="#fff" strokeWidth={4} />
      </Sv>
      <Card x={100} y={220} w={1100} start={at(scene, 0, 0.1)} style={{ fontSize: 56, fontWeight: 800 }}>Two random numbers = one random point in a square</Card>
      <Card x={100} y={500} w={1100} start={at(scene, 1, 0.1)} style={{ fontSize: 56, fontWeight: 800 }}>chance = good area (both rules true) out of the whole area</Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-square': S1Square,
  'sol1-band': S1Band,
  'sol1-area': S1Area,
  'sol1-line': S1Line,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: the number line and a "?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Close AND', <span style={{ color: ERR }}>Small?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <NumLine x0={60} y={420} u={140} max={4} dots={[{ label: 'x', v: 1.5, color: DX }, { label: 'y', v: 2.2, color: DY }]} brace={{ label: '', o: 1 }} tick={52} />
      <text x={340} y={190} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={160} fill={VIO}>?</text>
    </svg>
  </ThumbFrame>
);
