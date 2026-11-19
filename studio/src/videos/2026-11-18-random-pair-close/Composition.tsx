import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import {
  AMB, Axes, Badge, Card, Check, ChoiceChip, ChoiceRow, Chime, ERR, G, GRN, Lab, NumLine, OK, type Plane, Pt, Say, SLUG, Steps, Strike, Sv, Tag, TexAt, TICK, VIO, W,
  endV, pm, pts, segAt, win,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const F = NUNITO;

// ---------- shared figures ----------
const P2: Plane = { L: 2, U: 280, OX: 300, OY: 780 };
const P3: Plane = { L: 3, U: 190, OX: 300, OY: 790 };
const PX = 990; // right panel x

const hexPts = (L: number): [number, number][] => [[0, 0], [1, 0], [L, L - 1], [L, L], [L - 1, L], [0, 1]];
const tlPts = (L: number): [number, number][] => [[0, 1], [0, L], [L - 1, L]];
const brPts = (L: number): [number, number][] => [[1, 0], [L, 0], [L, L - 1]];

/** The square with the band, the corners and the edge lines; each layer has its own progress. */
const Fig: React.FC<{ P: Plane; clip: string; diag?: number; up?: number; down?: number; band?: number; corners?: number; tl?: number; br?: number; edges?: number; cornerColor?: string }> = ({ P, clip, diag = 0, up = 0, down = 0, band = 0, corners = 0, tl, br, edges = 0, cornerColor = ERR }) => {
  const m = pm(P);
  const S = P.L * P.U;
  const L = P.L;
  return (
    <g>
      <clipPath id={clip}><rect x={P.OX} y={P.OY - S} width={S} height={S} /></clipPath>
      {band > 0.01 && <polygon points={pts(P, hexPts(L))} fill={GRN} opacity={0.35 * band} />}
      {(tl ?? corners) > 0.01 && <polygon points={pts(P, tlPts(L))} fill={cornerColor} opacity={0.32 * (tl ?? corners)} />}
      {(br ?? corners) > 0.01 && <polygon points={pts(P, brPts(L))} fill={cornerColor} opacity={0.32 * (br ?? corners)} />}
      <g clipPath={`url(#${clip})`}>
        {diag > 0.01 && <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(L * diag, L * diag)[0]} y2={m(L * diag, L * diag)[1]} stroke={VIO} strokeWidth={8} strokeLinecap="round" />}
        {up > 0.01 && <line x1={m(-1, -1 + up)[0]} y1={m(-1, -1 + up)[1]} x2={m(L + 1, L + 1 + up)[0]} y2={m(L + 1, L + 1 + up)[1]} stroke={GRN} strokeWidth={9} />}
        {down > 0.01 && <line x1={m(-1, -1 - down)[0]} y1={m(-1, -1 - down)[1]} x2={m(L + 1, L + 1 - down)[0]} y2={m(L + 1, L + 1 - down)[1]} stroke={GRN} strokeWidth={9} />}
        {edges > 0.01 && (
          <>
            <line x1={m(-1, 0)[0]} y1={m(-1, 0)[1]} x2={m(L, L + 1)[0]} y2={m(L, L + 1)[1]} stroke={GRN} strokeWidth={9} opacity={edges} />
            <line x1={m(1, 0)[0]} y1={m(1, 0)[1]} x2={m(L + 1, L)[0]} y2={m(L + 1, L)[1]} stroke={GRN} strokeWidth={9} opacity={edges} />
          </>
        )}
      </g>
    </g>
  );
};

/** Bracket with a centred label. horizontal: from (a,y) to (b,y); vertical: from (x,a) to (x,b). */
const Brk: React.FC<{ a: number; b: number; c: number; vertical?: boolean; o: number; color?: string }> = ({ a, b, c, vertical, o, color = VIO }) => {
  if (o < 0.01) return null;
  const d = vertical ? `M ${c - 16} ${a} L ${c} ${a} L ${c} ${b} L ${c - 16} ${b}` : `M ${a} ${c + 16} L ${a} ${c} L ${b} ${c} L ${b} ${c + 16}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

const Q = (marks?: number[]) => {
  const M = ({ k, children }: { k: number; children: React.ReactNode }) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={100} y={150} w={1500} start={-10} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      Two numbers x and y are each chosen <M k={0}>at random between 0 and 2</M>. What is the probability that they <M k={1}>differ by less than 1</M>?
    </Card>
  );
};
const CHOICES = ['\\dfrac{1}{4}', '\\dfrac{1}{2}', '\\dfrac{2}{3}', '\\dfrac{3}{4}', '\\dfrac{7}{8}'];
const CH = CHOICES.map((c, i) => <Tex key={i} tex={c} size={46} />);
const CHROW = <ChoiceRow x={110} y={325} items={CH} size={44} start={() => -5} />;

const DX = VIO;
const DY = AMB;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHalf = W(scene, 0, 'one over two');
  const tNope = endV(scene, 0, -26);
  const shake = f > tNope && f < tNope + 14 ? Math.sin((f - tNope) * 1.6) * 12 : 0;
  return (
    <Bg>
      <Sv>
        <NumLine x0={580} y={650} u={380} max={2} dots={[{ label: 'x', v: 0.4, color: DX }, { label: 'y', v: 0.85, color: DY }]} brace={{ label: 'less than 1 apart', o: ease(f, W(scene, 0, 'Less than'), 12) }} />
      </Sv>
      <Tag x={960 + shake} y={310} start={tHalf} color={ERR} size={64} center>1/2 chance?</Tag>
      <Strike x={960 - 190} y={352} w={380} start={tNope} color="#222" />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHop = W(scene, 0, 'between zero', 6);
  const hop = f < tHop ? 0 : 1;
  const xv = hop ? 1.65 : 0.4, yv = hop ? 1.25 : 0.85;
  return (
    <Bg>
      {Q([W(scene, 0, 'between zero'), W(scene, 1, 'differ')])}
      {CHROW}
      <Sv>
        <NumLine x0={660} y={745} u={300} max={2} dots={[{ label: 'x', v: xv, color: DX }, { label: 'y', v: yv, color: DY }]} brace={{ label: 'less than 1', o: ease(f, W(scene, 1, 'less than'), 12) }} />
      </Sv>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHop = W(scene, 1, 'one and a half');
  const yv = f < tHop ? 0.4 : 1.5;
  const l2 = at(scene, 2, 0);
  return (
    <Bg>
      {Q()}
      {CHROW}
      <Sv>
        <NumLine x0={660} y={745} u={300} max={2} dots={[{ label: 'x', v: 0.9, color: DX }, { label: 'y', v: yv, color: DY }]} brace={{ label: 'less than 1 apart?', o: ease(f, l2 + 4, 12) }} />
      </Sv>
      <TexAt x={660 + 450 + 105} y={745 - 82} tex="1\dfrac{1}{2}" size={52} color={DY} start={tHop + 6} end={l2} />
      <Tag x={960} y={470} start={W(scene, 1, 'Not just')} end={l2} center size={46}>any number, not just whole numbers</Tag>
      <Card x={960 - 520} y={470} w={1040} start={W(scene, 2, 'chance')} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', padding: '8px 30px', border: `6px solid ${VIO}` }}>chance x and y are less than 1 apart</Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    {Q()}
    {CHROW}
    <Sv>
      <NumLine x0={560} y={745} u={300} max={2} dots={[{ label: 'x', v: 0.9, color: DX }, { label: 'y', v: 1.5, color: DY }]} brace={{ label: 'less than 1 apart?', o: 1 }} />
    </Sv>
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: the square ----------
const S1Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P2);
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const tAcross = W(scene, 1, 'across'), tUp = W(scene, 1, 'up number'), tLands = W(scene, 1, 'lands');
  const axP = ease(f, l1, 34);
  const [px, py] = m(0.55, 1.45);
  const spots: [number, number][] = [[1.5, 0.6], [0.4, 0.5], [1.4, 1.6], [0.9, 1.2]];
  const hopK = f < l3 + 8 ? -1 : spots.reduce((k, _, i) => (f >= l3 + 8 + i * 42 ? i : k), 0);
  const [qx, qy] = hopK < 0 ? m(0.55, 1.45) : m(...spots[hopK]);
  const S = 560;
  const tTop = W(scene, 2, 'two wide'), tRight = W(scene, 2, 'two tall');
  return (
    <Bg>
      <Say x={PX} y={240} start={at(scene, 0, 0.08)} end={l2} size={60} color={VIO} weight={900}>a pair = one point</Say>
      <Sv>
        <Axes P={P2} p={axP} />
        <G a={tLands - 6}>
          <line x1={px} y1={py} x2={px} y2={P2.OY} stroke={DX} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, tAcross, 12)} />
          <line x1={px} y1={py} x2={P2.OX} y2={py} stroke={DY} strokeWidth={5} strokeDasharray="12 10" opacity={ease(f, tUp, 12)} />
        </G>
        <G a={tLands - 6} b={l3 + 6}>
          <Pt x={px} y={py} r={17} />
        </G>
        <G a={l3 + 6}>
          <Pt x={qx} y={qy} r={17} />
        </G>
        <Brk a={P2.OX} b={P2.OX + S} c={196} o={ease(f, tTop, 10)} />
        <Brk a={P2.OY - S} b={P2.OY} c={P2.OX + S + 30} vertical o={ease(f, tRight, 10)} />
      </Sv>
      <Lab x={P2.OX + S / 2} y={166} start={tTop} size={52} color={VIO}>2</Lab>
      <Lab x={P2.OX + S + 76} y={P2.OY - S / 2} start={tRight} size={52} color={VIO}>2</Lab>
      <Say x={PX} y={330} start={tAcross} size={56} color={DX}>x: across</Say>
      <Say x={PX} y={410} start={tUp} size={56} color={DY}>y: up</Say>
      <Steps x={PX} y={520} pieces={[{ tex: '\\text{area}', at: W(scene, 2, 'area') }, { tex: '=', at: W(scene, 2, 'two times two') }, { tex: '2 \\times 2', at: W(scene, 2, 'two times two') }, { tex: '=', at: W(scene, 2, 'which is four') }, { tex: '4', at: W(scene, 2, 'which is four', 10), color: VIO }]} size={62} />
      <Card x={PX} y={680} w={820} start={W(scene, 3, 'chance')} style={{ fontSize: 52, fontWeight: 800 }}>chance = share of the area</Card>
    </Bg>
  );
};

// ---------- Solution 1: the band ----------
const S1Band: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P2);
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const diag = ease(f, W(scene, 0, 'diagonal'), 30);
  const up = ease(f, W(scene, 1, 'Move up'), 30);
  const down = ease(f, W(scene, 2, 'Move down'), 30);
  const band = ease(f, W(scene, 3, 'band'), 16);
  const corners = ease(f, W(scene, 4, 'corner'), 16);
  const arrow = (x: number, y0: number, y1: number, o: number, label: string) => {
    const [ax, ay0] = m(x, y0), [, ay1] = m(x, y1);
    const dir = y1 > y0 ? -1 : 1;
    return (
      <g opacity={o}>
        <line x1={ax} y1={ay0} x2={ax} y2={ay1 - dir * -16} stroke={AMB} strokeWidth={7} />
        <path d={`M ${ax - 16} ${ay1 + dir * 24} L ${ax} ${ay1} L ${ax + 16} ${ay1 + dir * 24}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <text x={ax + 24} y={(ay0 + ay1) / 2 + 17} fontFamily={F} fontWeight={900} fontSize={52} fill={AMB}>{label}</text>
      </g>
    );
  };
  return (
    <Bg>
      <Sv>
        <Axes P={P2} p={1} />
        <Fig P={P2} clip="cb" diag={diag} up={up} down={down} band={band} corners={corners} />
        <G a={W(scene, 0, 'On this')}>
          <Pt x={m(0.5, 0.5)[0]} y={m(0.5, 0.5)[1]} color={VIO} r={14} />
          <Pt x={m(1.5, 1.5)[0]} y={m(1.5, 1.5)[1]} color={VIO} r={14} />
        </G>
        {arrow(0.5, 0.5, 1.5, ease(f, W(scene, 1, 'by one'), 10) * (1 - ease(f, l2, 10)), '1')}
        {arrow(1.5, 1.5, 0.5, ease(f, W(scene, 2, 'by one'), 10) * (1 - ease(f, l3, 10)), '1')}
      </Sv>
      <TexAt x={PX + 150} y={270} tex="x = y" size={62} color={VIO} start={W(scene, 0, 'equal')} />
      <TexAt x={PX + 190} y={390} tex="y = x + 1" size={62} color={GRN} start={W(scene, 1, 'one more')} />
      <TexAt x={PX + 190} y={510} tex="y = x - 1" size={62} color={GRN} start={W(scene, 2, 'one less')} />
      <Tag x={PX} y={620} start={l3 + 40} color={GRN} size={50}>less than 1 apart</Tag>
      <Tag x={PX} y={730} start={W(scene, 4, 'one or more')} color={ERR} size={50}>1 or more apart</Tag>
    </Bg>
  );
};

// ---------- Solution 1: the area ----------
const S1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P2);
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const tTL = W(scene, 0, 'top-left');
  const pulse = ease(f, tTL, 10) * (1 - ease(f, l1, 14)) * (0.5 + 0.5 * Math.abs(Math.sin((f - tTL) / 6)));
  const flip = ease(f, W(scene, 2, 'same'), 26);
  const tReveal = segAt(scene, 4, 2), tEnd = endV(scene, 4, -2);
  return (
    <Bg>
      <Sv>
        <Axes P={P2} p={1} />
        <Fig P={P2} clip="ca" band={1} corners={1} edges={1} />
        <polygon points={pts(P2, tlPts(2))} fill="none" stroke={ERR} strokeWidth={10} opacity={pulse} />
        <Brk a={P2.OY - 560} b={P2.OY - 280} c={215} vertical o={ease(f, W(scene, 0, 'one along'), 10) * (1 - ease(f, l2, 10))} />
        <Brk a={P2.OX} b={P2.OX + 280} c={196} o={ease(f, W(scene, 0, 'one along'), 10) * (1 - ease(f, l2, 10))} />
        {flip > 0.01 && flip < 0.999 && (
          <polygon points={pts(P2, tlPts(2))} fill={ERR} opacity={0.35 * (1 - ease(f, l2 + 40, 10))} transform={`rotate(${flip * 180} ${m(1, 1)[0]} ${m(1, 1)[1]})`} />
        )}
      </Sv>
      <Lab x={170} y={P2.OY - 420} start={W(scene, 0, 'one along')} end={l2} size={52} color={VIO}>1</Lab>
      <Lab x={P2.OX + 140} y={166} start={W(scene, 0, 'one along')} end={l2} size={52} color={VIO}>1</Lab>
      <TexAt x={m(0.3, 1.7)[0]} y={m(0.3, 1.7)[1]} tex="\dfrac{1}{2}" size={56} start={W(scene, 1, 'one half')} />
      <TexAt x={m(1.7, 0.3)[0]} y={m(1.7, 0.3)[1]} tex="\dfrac{1}{2}" size={56} start={W(scene, 2, 'same') + 16} />
      <Steps x={PX} y={220} end={l3} pieces={[{ tex: '\\dfrac{1 \\times 1}{2}', at: W(scene, 1, 'one times one') }, { tex: '=', at: W(scene, 1, 'one half') }, { tex: '\\dfrac{1}{2}', at: W(scene, 1, 'one half') }]} size={62} />
      <Steps x={PX} y={420} end={l3} pieces={[{ tex: '\\dfrac{1}{2}', at: W(scene, 2, 'one over two plus') }, { tex: '+', at: W(scene, 2, 'plus') }, { tex: '\\dfrac{1}{2}', at: W(scene, 2, 'plus one') }, { tex: '=', at: W(scene, 2, 'which is one') }, { tex: '1', at: W(scene, 2, 'which is one', 8) }]} size={62} />
      <Steps x={PX} y={230} pieces={[{ tex: '4', at: W(scene, 3, 'four') }, { tex: '-', at: W(scene, 3, 'minus') }, { tex: '1', at: W(scene, 3, 'minus one', 14) }, { tex: '=', at: W(scene, 3, 'which is three') }, { tex: '3', at: W(scene, 3, 'which is three', 12), color: GRN }]} size={66} />
      <TexAt x={m(1, 1)[0]} y={m(1, 1)[1]} tex="3" size={120} color={GRN} start={W(scene, 3, 'which is three', 12)} />
      <Steps x={PX} y={395} pieces={[{ tex: '3 \\text{ out of } 4', at: W(scene, 4, 'Three out of four') }, { tex: '=', at: tReveal }, { tex: '\\dfrac{3}{4}', at: tReveal + 4, color: OK }]} size={66} />
      <ChoiceRow x={PX - 10} y={578} items={CH} size={44} gap={14} start={() => tReveal} lit={{ i: 3, at: tEnd }} />
      <Badge x={1430} y={788} h={110} start={tEnd}>3/4 — choice D</Badge>
      <Chime at={tEnd + 4} />
    </Bg>
  );
};

// ---------- Solution 1: the check ----------
const S1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P2);
  const l1 = at(scene, 1, 0);
  const tGrid = W(scene, 0, 'four small');
  const g = ease(f, tGrid, 20);
  const glow = ease(f, W(scene, 0, 'The two on'), 12);
  const sq = (x0: number, y0: number, o: number) => {
    const [ax, ay] = m(x0, y0 + 1);
    return <rect x={ax} y={ay} width={280} height={280} fill={OK} opacity={0.4 * o} stroke={OK} strokeWidth={8} />;
  };
  const tT = W(scene, 1, 'Three of four');
  return (
    <Bg>
      <Sv>
        <Axes P={P2} p={1} />
        <Fig P={P2} clip="cc" band={1} corners={1} edges={1} />
        {sq(0, 0, glow * (1 - ease(f, l1, 12) * 0.5))}
        {sq(1, 1, glow * (1 - ease(f, l1, 12) * 0.5))}
        <line x1={m(1, 0)[0]} y1={m(1, 0)[1]} x2={m(1, 2)[0]} y2={m(1, 2)[1]} stroke={C.ink} strokeWidth={5} opacity={g} />
        <line x1={m(0, 1)[0]} y1={m(0, 1)[1]} x2={m(2, 1)[0]} y2={m(2, 1)[1]} stroke={C.ink} strokeWidth={5} opacity={g} />
      </Sv>
      <Tag x={PX} y={240} start={tGrid} color={VIO} size={54}>4 small squares</Tag>
      <TexAt x={m(0.62, 1.34)[0]} y={m(0.62, 1.34)[1]} tex="\dfrac{1}{2}" size={52} color={C.ink} start={W(scene, 1, 'cut in half')} />
      <TexAt x={m(1.38, 0.66)[0]} y={m(1.38, 0.66)[1]} tex="\dfrac{1}{2}" size={52} color={C.ink} start={W(scene, 1, 'cut in half') + 8} />
      <Steps x={PX} y={400} pieces={[{ tex: '2', at: W(scene, 1, 'Two plus') }, { tex: '+', at: W(scene, 1, 'plus one over two') }, { tex: '\\dfrac{1}{2}', at: W(scene, 1, 'one over two') }, { tex: '+', at: W(scene, 1, 'plus one over two', 60) }, { tex: '\\dfrac{1}{2}', at: W(scene, 1, 'one over two is') }, { tex: '=', at: W(scene, 1, 'is three') }, { tex: '3', at: W(scene, 1, 'is three', 8), color: GRN }]} size={62} />
      <Steps x={PX} y={590} pieces={[{ tex: '3 \\text{ of } 4', at: tT }, { tex: '=', at: tT + 14 }, { tex: '\\dfrac{3}{4}', at: tT + 18, color: OK }]} size={66} />
      <Check x={PX + 520} y={600} start={tT + 30} />
    </Bg>
  );
};

// ---------- Solution 2: slide a window ----------
const NX0 = 360, NU = 600, NY = 250;
const hopTo = (f: number, keys: [number, number][], v0: number) => {
  let v = v0;
  for (let i = 0; i < keys.length; i++) {
    const [t, to] = keys[i];
    const from = i === 0 ? v0 : keys[i - 1][1];
    if (f >= t) v = from + (to - from) * ease(f, t, 10);
  }
  return v;
};
const GX = 470, GU = 300, GY = 770, GH = 200;
const gx = (v: number) => GX + GU * v;
const gy = (h: number) => GY - GH * h;

const Window: React.FC<{ x: number; o?: number; y?: number; x0?: number; u?: number; braces?: number }> = ({ x, o = 1, y = NY, x0 = NX0, u = NU, braces = 0 }) => {
  const px = (v: number) => x0 + u * v;
  const a = Math.max(0, x - 1), b = Math.min(2, x + 1);
  return (
    <g opacity={o}>
      <rect x={px(a)} y={y - 30} width={px(b) - px(a)} height={60} fill={VIO} opacity={0.28} stroke={VIO} strokeWidth={5} />
      {x - 1 < 0 && <rect x={px(Math.max(x - 1, -0.45))} y={y - 30} width={px(0) - px(Math.max(x - 1, -0.45))} height={60} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 9" />}
      {x + 1 > 2 && <rect x={px(2)} y={y - 30} width={px(x + 1) - px(2)} height={60} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 9" />}
      <circle cx={px(x)} cy={y} r={22} fill={DX} stroke="#fff" strokeWidth={5} />
      <text x={px(x)} y={y - 46} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill={DX}>x</text>
      {braces > 0.01 && (
        <g opacity={braces}>
          <Brk a={px(x - 1)} b={px(x)} c={y + 100} o={1} />
          <Brk a={px(x)} b={px(x + 1)} c={y + 100} o={1} />
          <text x={px((x - 1 + x) / 2)} y={y + 168} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill={VIO}>1</text>
          <text x={px((x + x + 1) / 2)} y={y + 168} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={52} fill={VIO}>1</text>
        </g>
      )}
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const t2 = W(scene, 2, 'If x is one') + 20, t3 = W(scene, 3, 'If x is zero') + 20, t4 = W(scene, 4, 'If x is one over two') + 20;
  const slideA = W(scene, 5, 'As x slides'), slideB = slideA + 80;
  const jumps: [number, number][] = [[W(scene, 2, 'If x is one'), 1], [W(scene, 3, 'If x is zero'), 0], [W(scene, 4, 'If x is one over two'), 0.5], [slideA - 6, 0]];
  const xv = f < slideA ? hopTo(f, jumps, 0.8) : 0 + ease(f, slideA, 80);
  const ro = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const px = (v: number) => NX0 + NU * v;
  const read = (tex: string, a: number, b: number) => <TexAt x={960} y={480} tex={tex} size={58} start={a} end={b} />;
  const tG = W(scene, 5, 'chance') ;
  const segA = ease(f, slideA, 80);
  const segB = ease(f, W(scene, 6, 'mirror') - 40, 50);
  const l7 = l(7);
  const tHalf = W(scene, 7, 'Halfway');
  return (
    <Bg>
      <Sv>
        <NumLine x0={NX0} y={NY} u={NU} max={2} />
        <Window x={xv} o={ease(f, l(1), 12)} braces={ease(f, W(scene, 1, 'one on each'), 10) * (1 - ease(f, l(2), 10))} />
        {/* graph */}
        <G a={l(5) - 4} b={l(8)}>
          <line x1={GX} y1={GY} x2={gx(2) + 40} y2={GY} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={GX} y1={GY} x2={GX} y2={gy(1) - 50} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          {[0, 1, 2].map((k) => (
            <text key={k} x={gx(k)} y={GY + 52} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={48} fill={C.ink}>{k}</text>
          ))}
          <line x1={GX - 12} y1={gy(1)} x2={GX + 12} y2={gy(1)} stroke={C.ink} strokeWidth={6} />
          <line x1={GX - 12} y1={gy(0.5)} x2={GX + 12} y2={gy(0.5)} stroke={C.ink} strokeWidth={6} />
          <text x={GX - 28} y={gy(1) + 17} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={48} fill={C.ink}>1</text>
          <text x={gx(2) + 70} y={GY + 16} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill={DX}>x</text>
          <text x={GX + 60} y={gy(1) - 62} textAnchor="start" fontFamily={F} fontWeight={800} fontSize={48} fill={C.muted}>chance</text>
        </G>
        <G a={l(5) - 4} b={l(8)}>
          <line x1={gx(0)} y1={gy(0.5)} x2={gx(1 * segA)} y2={gy(0.5 + 0.5 * segA)} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
          <line x1={gx(1)} y1={gy(1)} x2={gx(1 + segB)} y2={gy(1 - 0.5 * segB)} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
          <line x1={gx(1)} y1={gy(0)} x2={gx(1)} y2={gy(1)} stroke={C.muted} strokeWidth={5} strokeDasharray="10 10" opacity={ease(f, W(scene, 6, 'mirror') - 40, 14)} />
          <Pt x={gx(0)} y={gy(0.5)} color={GRN} r={16} o={ease(f, l(5), 10)} />
          <Pt x={gx(0.5)} y={gy(0.75)} color={GRN} r={16} o={ease(f, l(5) + 10, 10)} />
          <Pt x={gx(1)} y={gy(1)} color={GRN} r={16} o={ease(f, l(5) + 20, 10)} />
        </G>
        <G a={tHalf - 6} b={l(8)}>
          <polygon points={`${gx(0.5)},${gy(0.75)} ${gx(1)},${gy(0.75)} ${gx(1)},${gy(1)}`} fill={AMB} opacity={0.5} />
          <polygon points={`${gx(0)},${gy(0.5)} ${gx(0)},${gy(0.75)} ${gx(0.5)},${gy(0.75)}`} fill={AMB} opacity={0.5} />
          <line x1={gx(0)} y1={gy(0.75)} x2={gx(1)} y2={gy(0.75)} stroke={AMB} strokeWidth={6} strokeDasharray="12 10" />
        </G>
      </Sv>
      <Tag x={1640} y={218} start={l(0) + 20} end={l(1) + 20} color={VIO} size={52}>y = ?</Tag>
      {read('\\text{chance: } 2 \\text{ out of } 2 = 1', t2, t3 - 10)}
      {read('\\text{chance: } 1 \\text{ out of } 2 = \\dfrac{1}{2}', t3, t4 - 10)}
      {read('\\text{chance: } 1\\dfrac{1}{2} \\text{ out of } 2 = \\dfrac{3}{4}', t4, slideA - 6)}
      <TexAt x={gx(0) - 60} y={gy(0.5)} tex="\dfrac{1}{2}" size={48} start={l(5)} end={l(8)} />
      <Steps x={1190} y={620} end={l(8)} pieces={[{ tex: '\\dfrac{1}{2}', at: tHalf }, { tex: '\\text{---}', at: tHalf + 6 }, { tex: '\\dfrac{3}{4}', at: tHalf + 10, color: AMB }, { tex: '\\text{---}', at: tHalf + 14 }, { tex: '1', at: tHalf + 18 }]} size={62} />
      <Lab x={1390} y={795} start={tHalf + 10} end={l(8)} size={50} color={AMB}>halfway</Lab>
      <Tag x={1190} y={500} start={tHalf} end={l(8)} color={AMB} size={50}>fill the dip with the bump</Tag>
      <Card x={560} y={470} w={800} start={l(8) + 6} style={{ fontSize: 54, fontWeight: 800, border: `6px solid ${GRN}`, zIndex: 3 }}>square: quickest</Card>
      <Card x={460} y={620} w={1000} start={l(8) + 24} style={{ fontSize: 54, fontWeight: 800, border: `6px solid ${VIO}`, zIndex: 3 }}>window: a check (and a trap!)</Card>
    </Bg>
  );
};

// ---------- traps ----------
const Mini: React.FC<{ P: Plane; clip: string; tl?: number; br?: number; brColor?: string; grid?: number; band?: number; o?: number }> = ({ P, clip, tl = 0, br = 0, brColor = ERR, grid = 0, band = 0, o = 1 }) => {
  const m = pm(P);
  const S = P.L * P.U;
  return (
    <g opacity={o}>
      <rect x={P.OX} y={P.OY - S} width={S} height={S} fill="#fff" stroke={C.ink} strokeWidth={6} />
      {band > 0.01 && <polygon points={pts(P, hexPts(P.L))} fill={GRN} opacity={0.35 * band} />}
      {tl > 0.01 && <polygon points={pts(P, tlPts(P.L))} fill={ERR} opacity={0.4 * tl} />}
      {br > 0.01 && <polygon points={pts(P, brPts(P.L))} fill={brColor} opacity={0.4 * br} />}
      {grid > 0.01 && (
        <>
          <line x1={m(1, 0)[0]} y1={m(1, 0)[1]} x2={m(1, 2)[0]} y2={m(1, 2)[1]} stroke={C.muted} strokeWidth={4} opacity={grid} />
          <line x1={m(0, 1)[0]} y1={m(0, 1)[1]} x2={m(2, 1)[0]} y2={m(2, 1)[1]} stroke={C.muted} strokeWidth={4} opacity={grid} />
        </>
      )}
      <clipPath id={clip}><rect x={P.OX} y={P.OY - S} width={S} height={S} /></clipPath>
    </g>
  );
};

const PM: Plane = { L: 2, U: 220, OX: 260, OY: 790 };
const TX = 880;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const o = (a: number, b?: number) => win(f, a, b);
  const NLX = 230, NLU = 300, NLY = 640;
  const xw = f < W(scene, 2, 'zero or two') ? 0 : f < W(scene, 2, 'middle') ? 2 : 1;
  const strikeC = endV(scene, 4, -8), strikeE = endV(scene, 6, -4);
  const glowSeg = ease(f, strikeC, 12);
  const mp = (x: number, y: number) => pm(PM)(x, y);
  return (
    <Bg>
      {/* card A: the two red corners */}
      <Sv>
        <Mini P={PM} clip="mA" tl={1} br={1} grid={1} o={o(L(0) - 2, L(1))} />
      </Sv>
      <ChoiceChip x={TX} y={190} letter="A" start={L(0)} end={L(1)}><Tex tex="\dfrac{1}{4}" size={64} /></ChoiceChip>
      <Steps x={TX} y={400} end={L(1)} pieces={[{ tex: '1 \\text{ out of } 4', at: W(scene, 0, 'one out of four') }, { tex: '=', at: W(scene, 0, 'one out of four', 18) }, { tex: '\\dfrac{1}{4}', at: W(scene, 0, 'one out of four', 22) }]} size={62} />
      <Tag x={TX} y={580} start={W(scene, 0, 'two red corners')} end={L(1)} color={ERR} size={50}>1 or more apart</Tag>
      {/* card B: the shortcut */}
      <Sv>
        <G a={L(1) + 4} b={L(2)}>
          <NumLine x0={NLX} y={NLY} u={NLU} max={2} dots={[{ label: 'x', v: 0.4, color: DX }, { label: 'y', v: 0.85, color: DY }]} />
        </G>
      </Sv>
      <ChoiceChip x={TX} y={190} letter="B" start={L(1) + 4} end={L(3)}><Tex tex="\dfrac{1}{2}" size={64} /></ChoiceChip>
      <Tag x={TX} y={400} start={L(1) + 8} end={L(2)} color={ERR} size={52}>1/2 chance?</Tag>
      <Steps x={TX} y={540} end={L(2)} pieces={[{ tex: '1 \\text{ out of } 2', at: W(scene, 1, 'one is half') }, { tex: '=', at: W(scene, 1, 'half of two') }, { tex: '\\dfrac{1}{2}', at: W(scene, 1, 'half of two', 8) }]} size={62} />
      {/* the window at the ends and in the middle */}
      <Sv>
        <G a={L(2) + 4} b={L(3)}>
          <NumLine x0={NLX} y={NLY} u={NLU} max={2} />
          <Window x={xw} x0={NLX} u={NLU} y={NLY} />
        </G>
      </Sv>
      <TexAt x={TX + 60} y={420} tex="\dfrac{1}{2}" size={72} start={W(scene, 2, 'zero or two')} end={W(scene, 2, 'middle')} />
      <Tag x={TX} y={400} start={W(scene, 2, 'middle')} end={L(3)} color={GRN} size={54}>more room</Tag>
      {/* card C: three spots */}
      <Sv>
        <G a={L(3) + 4} b={L(5)}>
          <line x1={GX} y1={GY} x2={gx(2) + 40} y2={GY} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={GX} y1={GY} x2={GX} y2={gy(1) - 50} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          {[0, 1, 2].map((k) => (
            <text key={k} x={gx(k)} y={GY + 52} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={48} fill={C.ink}>{k}</text>
          ))}
          <text x={GX - 28} y={gy(1) + 17} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={48} fill={C.ink}>1</text>
          <line x1={gx(0)} y1={gy(0.5)} x2={gx(1)} y2={gy(1)} stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={glowSeg} />
          <line x1={gx(1)} y1={gy(1)} x2={gx(2)} y2={gy(0.5)} stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={glowSeg} />
          <Pt x={gx(0)} y={gy(0.5)} color={ERR} r={17} />
          <Pt x={gx(1)} y={gy(1)} color={ERR} r={17} />
          <Pt x={gx(2)} y={gy(0.5)} color={ERR} r={17} />
        </G>
      </Sv>
      <ChoiceChip x={1180} y={170} letter="C" start={L(3) + 4} end={L(5)}><Tex tex="\dfrac{2}{3}" size={64} /></ChoiceChip>
      <TexAt x={GX - 70} y={gy(0.5)} tex="\dfrac{1}{2}" size={48} start={L(3) + 4} end={L(5)} />
      <Steps x={1150} y={390} end={L(5)} pieces={[{ tex: '\\dfrac{1}{2}', at: W(scene, 4, 'One over two') }, { tex: '+', at: W(scene, 4, 'one, and') }, { tex: '1', at: W(scene, 4, 'one, and') }, { tex: '+', at: W(scene, 4, 'and one over two add') }, { tex: '\\dfrac{1}{2}', at: W(scene, 4, 'and one over two add') }, { tex: '=', at: W(scene, 4, 'add up') }, { tex: '2', at: W(scene, 4, 'add up', 12) }]} size={58} />
      <Steps x={1150} y={570} end={L(5)} pieces={[{ tex: '\\dfrac{2}{3 \\text{ spots}}', at: W(scene, 4, 'Two over three spots') }, { tex: '=', at: W(scene, 4, 'is two over three') }, { tex: '\\dfrac{2}{3}', at: W(scene, 4, 'is two over three', 8) }]} size={58} />
      <Strike x={1140} y={465} w={720} start={strikeC} end={L(5)} />
      <Strike x={1140} y={648} w={560} start={strikeC + 6} end={L(5)} />
      <Tag x={1150} y={730} start={strikeC + 14} end={L(5)} color={GRN} size={48}>every x in between</Tag>
      {/* card E: only one corner */}
      <Sv>
        <Mini P={PM} clip="mE" band={1} tl={1} br={ease(f, L(5) + 20, 10)} brColor={GRN} grid={1} o={o(L(5), L(7))} />
        <G a={L(5) + 40} b={L(7)}>
          <text x={mp(1.62, 0.3)[0]} y={mp(1.62, 0.3)[1] + 30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={110} fill={ERR}>?</text>
        </G>
      </Sv>
      <ChoiceChip x={TX} y={190} letter="E" start={L(5) + 4} end={L(7)}><Tex tex="\dfrac{7}{8}" size={64} /></ChoiceChip>
      <Steps x={TX} y={390} end={L(7)} pieces={[{ tex: '4 - \\dfrac{1}{2}', at: W(scene, 6, 'Four minus') }, { tex: '=', at: W(scene, 6, 'is three and a half') }, { tex: '3\\dfrac{1}{2}', at: W(scene, 6, 'is three and a half', 8) }]} size={58} />
      <Steps x={TX} y={540} end={L(7)} pieces={[{ tex: '3\\dfrac{1}{2} \\text{ out of } 4', at: W(scene, 6, 'Out of four') }, { tex: '=', at: W(scene, 6, "that's seven") }, { tex: '\\dfrac{7}{8}', at: W(scene, 6, "that's seven", 8) }]} size={58} />
      <Strike x={TX - 10} y={470} w={460} start={strikeE} end={L(7)} />
      <Strike x={TX - 10} y={622} w={760} start={strikeE + 6} end={L(7)} />
      {/* the habit */}
      <Sv>
        <Mini P={PM} clip="mH" tl={1} br={1} band={1} o={o(L(7))} />
      </Sv>
      <Card x={1000} y={330} w={850} start={L(7) + 10} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', border: `6px solid ${GRN}` }}>two numbers = one point.<br />Cut off BOTH corners.</Card>
    </Bg>
  );
};

// ---------- variant ----------
const VNL = { x0: 500, y: 700, u: 300 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={100} y={150} w={1300} start={at(scene, 0, 0.05)} style={{ fontSize: 56, fontWeight: 800 }}>x and y: each between 0 and 3</Card>
      <Sv>
        <NumLine x0={VNL.x0} y={VNL.y} u={VNL.u} max={3} dots={[{ label: 'x', v: 0.4, color: DX }, { label: 'y', v: 0.8, color: DY }]} brace={{ label: 'less than 1 apart?', o: ease(f, at(scene, 1, 0.1), 12) }} />
      </Sv>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1300} start={-10} style={{ fontSize: 56, fontWeight: 800 }}>x and y: each between 0 and 3</Card>
    <Sv>
      <NumLine x0={VNL.x0 - 200} y={VNL.y} u={VNL.u} max={3} dots={[{ label: 'x', v: 0.4, color: DX }, { label: 'y', v: 0.8, color: DY }]} brace={{ label: 'less than 1 apart?', o: 1 }} />
    </Sv>
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </Bg>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = pm(P3);
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const S = 570;
  const tEnd = endV(scene, 3, -2);
  const corners = ease(f, W(scene, 1, 'band'), 14);
  const edges = ease(f, W(scene, 1, 'band'), 14);
  return (
    <Bg>
      <Sv>
        <Axes P={P3} p={ease(f, -6, 20) || 1} />
        <Fig P={P3} clip="cv" corners={corners} edges={edges} band={ease(f, W(scene, 2, 'both corners'), 14)} />
        <Brk a={P3.OX} b={P3.OX + S} c={196} o={ease(f, W(scene, 0, 'three by three'), 10) * (1 - ease(f, l1, 10))} />
        <Brk a={P3.OY - S} b={P3.OY} c={P3.OX + S + 30} vertical o={ease(f, W(scene, 0, 'three by three'), 10)} />
        <Brk a={P3.OY - 380} b={P3.OY - 190} c={215} vertical o={0} />
        <Brk a={P3.OY - 570} b={P3.OY - 190} c={215} vertical o={ease(f, W(scene, 1, 'sides'), 10) * (1 - ease(f, l3, 10))} />
        <Brk a={P3.OX} b={P3.OX + 380} c={196} o={ease(f, W(scene, 1, 'sides'), 10) * (1 - ease(f, l3, 10))} />
      </Sv>
      <Lab x={P3.OX + S / 2} y={166} start={W(scene, 0, 'three by three')} end={l1} size={52} color={VIO}>3</Lab>
      <Lab x={P3.OX + S + 76} y={P3.OY - S / 2} start={W(scene, 0, 'three by three')} size={52} color={VIO}>3</Lab>
      <Lab x={P3.OX + 190} y={166} start={W(scene, 1, 'sides')} end={l3} size={52} color={VIO}>2</Lab>
      <Lab x={170} y={P3.OY - 380} start={W(scene, 1, 'sides')} end={l3} size={52} color={VIO}>2</Lab>
      <TexAt x={m(0.62, 2.35)[0]} y={m(0.62, 2.35)[1]} tex="2" size={72} color={ERR} start={W(scene, 2, 'which is two')} />
      <TexAt x={m(2.38, 0.65)[0]} y={m(2.38, 0.65)[1]} tex="2" size={72} color={ERR} start={W(scene, 2, 'which is two', 12)} />
      <Steps x={PX} y={210} pieces={[{ tex: '3 \\times 3', at: W(scene, 0, 'three by three') }, { tex: '=', at: W(scene, 0, 'nine') }, { tex: '9', at: W(scene, 0, 'nine', 6), color: VIO }]} size={62} />
      <Steps x={PX} y={330} end={l3} pieces={[{ tex: '3 - 1', at: W(scene, 1, 'three minus one') }, { tex: '=', at: W(scene, 1, 'which is two') }, { tex: '2', at: W(scene, 1, 'which is two', 6) }]} size={62} />
      <Steps x={PX} y={445} end={l3} pieces={[{ tex: '\\dfrac{2 \\times 2}{2}', at: W(scene, 2, 'two times two') }, { tex: '=', at: W(scene, 2, 'which is two') }, { tex: '2', at: W(scene, 2, 'which is two', 6) }]} size={62} />
      <Steps x={PX} y={620} pieces={[{ tex: '2 + 2', at: W(scene, 2, 'Both corners') }, { tex: '=', at: W(scene, 2, 'make four') }, { tex: '4', at: W(scene, 2, 'make four', 6), color: ERR }]} size={62} />
      <Steps x={PX} y={330} pieces={[{ tex: '9 - 4', at: W(scene, 3, 'nine minus four') }, { tex: '=', at: W(scene, 3, 'which is five') }, { tex: '5', at: W(scene, 3, 'which is five', 6), color: GRN }]} size={62} />
      <Badge x={1580} y={745} w={440} h={170} start={tEnd}><Tex tex="\dfrac{5}{9}" size={58} color="#fff" /></Badge>
      <Chime at={tEnd + 4} />
    </Bg>
  );
};

// ---------- recap ----------
const PR: Plane = { L: 2, U: 200, OX: 1300, OY: 760 };
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Sv>
      <Mini P={PR} clip="mr" tl={1} br={1} band={1} />
    </Sv>
    <Card x={100} y={190} w={1000} start={at(scene, 0, 0.1)} style={{ fontSize: 54, fontWeight: 800 }}>Two random numbers = one random point in a square</Card>
    <Card x={100} y={480} w={1000} start={at(scene, 1, 0.1)} style={{ fontSize: 54, fontWeight: 800 }}>chance = good area out of the whole area</Card>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-square': S1Square,
  'sol1-band': S1Band,
  'sol1-area': S1Area,
  'sol1-check': S1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the number line, two dots, a struck "1/2?" tag ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Less Than', '1 Apart?']}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <NumLine x0={90} y={400} u={250} max={2} dots={[{ label: 'x', v: 0.45, color: DX }, { label: 'y', v: 0.95, color: DY }]} brace={{ label: '', o: 1 }} tick={52} />
      <g transform="rotate(-6 340 130)">
        <rect x={150} y={80} width={380} height={100} rx={50} fill={ERR} />
        <text x={340} y={152} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={72} fill="#fff">1/2?</text>
        <line x1={160} y1={172} x2={520} y2={148} stroke="#222" strokeWidth={6} strokeLinecap="round" />
      </g>
    </svg>
  </ThumbFrame>
);
