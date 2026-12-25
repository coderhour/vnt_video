import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, mulberry32, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Arr, Axes, Dot, F0, GRNF, GREYF, P, PURF, REDF, SQ, Seg, Square, T, TRI, WEDGE, WEDGE2, WEDGE3, WIN, WIN3, Poly, shift, AMB, PUR, type Fr } from './geo';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, RED, SLUG, TICK, Tick, Txt, VIO, bump, cue, cues, type Pt } from './kit';

export { SLUG };
const HX = 980;
const GOLD = C.amber;

const Choices: React.FC<{ x: number; y: number; start?: number; okAt?: number; size?: number; wrapW?: number }> = ({ x, y, start = 0, okAt, size = 44, wrapW }) => {
  const f = useCurrentFrame();
  const g = okAt !== undefined ? ease(f, okAt, 10) : 0;
  const vals = ['\\dfrac18', '\\dfrac5{24}', '\\dfrac14', '\\dfrac7{24}', '\\dfrac12'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wrapW, display: 'flex', flexWrap: wrapW ? 'wrap' : undefined, gap: 14, ...fadeUp(f, start, 10) }}>
      {vals.map((v, i) => {
        const win = i === 1 && g > 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: win ? C.green : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: win ? `scale(${1 + 0.1 * g})` : undefined }}>
            <span style={{ color: win ? '#fff' : MUTED, fontSize: size * 0.72, fontWeight: 800, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} color={win ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const TX: React.FC<{ y: number; start: number; end?: number; tex: string; size?: number; color?: string; x?: number }> = ({ y, start, end, tex, size = 60, color, x = HX }) => (
  <FB x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);

const wedgeEdges = (F: Fr, k: number, o = 1, w = 8, a: Pt[] = WEDGE2) => (
  <>
    <Seg F={F} a={a[0]} b={a[1]} color={AMB} w={w} prog={k} o={o} />
    <Seg F={F} a={a[0]} b={a[3]} color={AMB} w={w} prog={k} o={o} />
  </>
);
const ALL = ['BL', 'BR', 'TL', 'TR'];
const cutLines = (F: Fr, o = 1) => (
  <>
    <Seg F={F} a={[0.5, 0]} b={[0.5, 1]} color="#64748b" w={5} dash="14 12" o={o} />
    <Seg F={F} a={[0, 0.5]} b={[1, 0.5]} color="#64748b" w={5} dash="14 12" o={o} />
  </>
);
const mini = (x0: number, y0: number, s: number): Fr => ({ x0, y0, s });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (t: number) => at(scene, 0, t);
  const wrong = cue(scene, 0, "it's wrong", 0);
  const pic = cue(scene, 0, 'this picture', 0);
  const glow = 1 + 0.5 * bump(f, pic, 40);
  return (
    <>
      <Stage>
        <Axes />
        <Poly a={WEDGE2} fill={WEDGE} />
        {wedgeEdges(F0, 1, 1, 8 * glow)}
      </Stage>
      <TX y={260} start={s(0.1)} tex="\dfrac12\times\dfrac12=\dfrac14" size={96} />
      <Cross x={HX + 560} y={290} start={wrong} />
      <Txt x={HX} y={540} start={wrong} size={64} color={RED}>
        wrong
      </Txt>
    </>
  );
};

// ---------- question ----------
const QFR = mini(170, 700, 520);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const m = [s(0, 0.3), s(2, 0.3), s(3, 0.1)];
  const cs = cues(scene, 3, ['both'], 0);
  return (
    <>
      <Stage>
        <Axes F={QFR} />
        <Poly F={QFR} a={WEDGE2} fill={WEDGE} />
        {wedgeEdges(QFR, 1, 1, 6)}
      </Stage>
      <div style={{ position: 'absolute', left: HX, top: 100, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '22px 34px', fontSize: 38, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, -30) }}>
        Two real numbers <Mark on={m[0]}>x and y</Mark> are chosen independently and uniformly at random from <Mark on={m[0] + 10}>[0, 1]</Mark>. What is the probability that{' '}
        <Mark on={m[1]}>
          <Tex tex="\lfloor 2x+2y\rfloor=\lfloor 2x\rfloor+\lfloor 2y\rfloor" size={38} />
        </Mark>{' '}
        and{' '}
        <Mark on={m[2]}>
          <Tex tex="\tfrac12x\le y\le 2x" size={38} />
        </Mark>
        ?
      </div>
      <Card x={HX} y={640} w={700} start={s(1, 0.2)} end={s(2, 0)} color={VIO} size={50}>
        <Tex tex="\lfloor 2.7\rfloor=2" size={56} /> <span style={{ fontSize: 40, color: MUTED }}>round down</span>
      </Card>
      <Choices x={HX} y={500} start={cs[0]} size={42} wrapW={880} />
    </>
  );
};

// ---------- asked ----------
const Chips2: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Chip x={HX} y={100} start={start} color={VIO} size={42} pad="2px 24px">
      <Tex tex="\lfloor2x+2y\rfloor=\lfloor2x\rfloor+\lfloor2y\rfloor" size={48} />
    </Chip>
    <Chip x={HX} y={200} start={start + 6} color={GOLD} size={42} pad="2px 24px">
      <Tex tex="\tfrac12x\le y\le2x" size={48} />
    </Chip>
    <Txt x={HX + 480} y={215} start={start + 14} size={50} color={GRN}>
      goal: BOTH
    </Txt>
  </>
);
const Tag: React.FC<{ x: number; y: number; start: number; tex: string }> = ({ x, y, start, tex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, background: '#fff', border: `5px solid ${VIO}`, borderRadius: 18, padding: '4px 24px', boxShadow: '0 6px 18px rgba(30,40,80,0.1)' }}>
      <Tex tex={tex} size={56} />
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const QF = mini(170, 700, 520);
  return (
    <>
      <Stage>
        <Axes F={QF} />
        <Poly F={QF} a={WEDGE2} fill={WEDGE} />
        {wedgeEdges(QF, 1, 1, 6)}
      </Stage>
      <Chips2 start={0} />
      <Tag x={HX} y={310} start={s(0, 0.3)} tex="2x\;=\;\$" />
      <Tag x={HX + 330} y={310} start={s(0, 0.55)} tex="2y\;=\;\$" />
      <TX y={420} start={s(1, 0.1)} tex="\$1.30+\$1.40=\$2.70" size={56} />
      <TX y={500} start={s(1, 0.5)} tex="1+1=2" size={56} color={GRN} />
      <Tick x={HX + 300} y={508} start={s(1, 0.7)} />
      <TX y={600} start={s(2, 0.1)} tex="\$0.80+\$0.60=\$1.40" size={56} />
      <TX y={680} start={s(2, 0.5)} tex="0+0\ne1" size={56} color={RED} />
      <Cross x={HX + 300} y={688} start={s(2, 0.7)} />
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => {
  const QF = mini(170, 700, 520);
  return (
    <>
      <Stage>
        <Axes F={QF} />
        <Poly F={QF} a={WEDGE2} fill={WEDGE} />
        {wedgeEdges(QF, 1, 1, 6)}
      </Stage>
      <Card x={HX} y={100} w={860} start={4} color={VIO} size={36}>
        Both <Tex tex="\lfloor 2x+2y\rfloor=\lfloor 2x\rfloor+\lfloor 2y\rfloor" size={38} /> and <Tex tex="\tfrac12x\le y\le2x" size={38} />: what is the probability?
      </Card>
      <Choices x={HX} y={300} start={4} size={42} wrapW={880} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '1430px 650px' }}>
        <Countdown scene={scene} seconds={5} x={1430} y={650} tick={TICK} />
      </div>
    </>
  );
};

// ---------- sol1-leftovers ----------
const Bar: React.FC<{ y: number; a: number; b: number; start: number; la: string; lb: string; tot: string; over?: boolean }> = ({ y, a, b, start, la, lb, tot, over }) => {
  const f = useCurrentFrame();
  const U = 5; // px per cent
  const x0 = 170;
  const pa = ease(f, start, 14);
  const pb = ease(f, start + 12, 14);
  return (
    <g>
      <rect x={x0} y={y} width={a * U * pa} height={80} fill={GRN} rx={6} />
      <rect x={x0 + a * U} y={y} width={b * U * pb} height={80} fill={PUR} rx={6} />
      {pa > 0.9 && <text x={x0 + (a * U) / 2} y={y + 56} fontSize={48} fontWeight={800} textAnchor="middle" fill="#fff" fontFamily="Nunito, sans-serif">{la}</text>}
      {pb > 0.9 && <text x={x0 + a * U + (b * U) / 2} y={y + 56} fontSize={48} fontWeight={800} textAnchor="middle" fill="#fff" fontFamily="Nunito, sans-serif">{lb}</text>}
      <g opacity={ease(f, start + 6, 8)}>
        <line x1={x0 + 100 * U} y1={y - 28} x2={x0 + 100 * U} y2={y + 110} stroke={RED} strokeWidth={6} strokeDasharray="10 8" />
        <text x={x0 + 100 * U} y={y - 38} fontSize={44} fontWeight={800} textAnchor="middle" fill={RED} fontFamily="Nunito, sans-serif">1 dollar</text>
      </g>
      <text x={x0 + 20} y={y + 160} fontSize={52} fontWeight={800} fill={over ? RED : GRN} fontFamily="Nunito, sans-serif" opacity={ease(f, start + 24, 8)}>{tot}</text>
    </g>
  );
};
const Leftovers: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const g = '\\color{#aab2c0}';
  return (
    <>
      <Stage>
        <Bar y={250} a={30} b={40} start={s(0, 0.45)} la="30" lb="40" tot="70 cents: under 1" />
        <Bar y={560} a={80} b={60} start={s(1, 0.2)} la="80" lb="60" tot="140 cents: over 1" over />
      </Stage>
      <TX y={120} start={0} tex={`{${g}\\$1.}30+{${g}\\$1.}40`} size={56} />
      <Tick x={HX + 620} y={130} start={s(0, 0.8)} />
      <TX y={430} start={0} tex={`{${g}\\$0.}80+{${g}\\$0.}60`} size={56} />
      <Cross x={HX + 620} y={440} start={s(1, 0.5)} />
      <Card x={HX} y={640} w={820} start={s(2, 0.25)} color={GRN} size={50}>
        <Tex tex="\text{leftover}+\text{leftover}<1" size={56} />
      </Card>
    </>
  );
};

// ---------- sol1-map ----------
const seeded = (): Pt[] => {
  const r = mulberry32(7);
  return Array.from({ length: 14 }, () => [0.04 + 0.92 * r(), 0.04 + 0.92 * r()] as Pt);
};
const SolMap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const dots = seeded();
  const fade1 = fadeTo(f, s(1, 0.05), 0, 12);
  const slides: [number, number][] = [[0.5, 0], [0, 0.5], [0.5, 0.5]];
  const t5 = s(5, 0.3);
  const ts = [t5, t5 + 40, t5 + 80];
  const n = 1 + ts.filter((t) => f >= t + 26).length;
  const hasTri = f >= s(4, 0.55);
  const glowO = ease(f, s(3, 0.1), 10) * fadeTo(f, s(4, 0.1), 0.25, 12);
  const triO = ease(f, s(4, 0.55), 14);
  return (
    <>
      <Stage>
        <Axes />
        <Poly a={[[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]]} fill={`rgba(12,194,129,${0.16 * (glowO + 0.5 * bump(f, s(3, 0.1), 30))})`} />
        {/* sample dot and seeded dots */}
        <Seg a={[0.65, 0.7]} b={[0.65, 0]} color="#64748b" w={4} dash="10 8" prog={ease(f, s(0, 0.25), 12)} o={fade1} />
        <Seg a={[0.65, 0.7]} b={[0, 0.7]} color="#64748b" w={4} dash="10 8" prog={ease(f, s(0, 0.3), 12)} o={fade1} />
        <Dot p={[0.65, 0.7]} r={16} color={PUR} o={ease(f, s(0, 0.12), 8) * fade1} />
        {dots.map((p, i) => (
          <Dot key={i} p={p} r={11} color={PUR} o={ease(f, s(0, 0.55) + i * 3, 8) * fade1 * 0.8} />
        ))}
        {cutLines(F0, ease(f, s(2, 0.15), 14))}
        {/* triangle */}
        <Poly a={TRI.BL} fill={PURF} stroke="none" o={triO} />
        <Seg a={[0.5, 0]} b={[0, 0.5]} color={PUR} w={9} prog={ease(f, s(4, 0.4), 22)} />
        {/* copies */}
        {slides.map(([dx, dy], i) => {
          const k = ease(f, ts[i], 26);
          if (k <= 0) return null;
          return <Poly key={i} a={shift(TRI.BL, dx * k, dy * k)} fill={PURF} stroke={PUR} w={5} />;
        })}
        {f >= s(5, 0) && (
          <>
            {[[0.5, 0], [0, 0.5], [0.5, 0.5]].map(([dx, dy], i) => (
              <g key={i} opacity={ease(f, s(5, 0.05) + i * 4, 8)}>
                <Arr a={[dx, dy]} b={[dx + 0.13, dy]} color={GRN} />
                <Arr a={[dx, dy]} b={[dx, dy + 0.13]} color={PUR} />
              </g>
            ))}
          </>
        )}
        <g opacity={ease(f, s(6, 0.25), 10)}>
          <T p={[0.25, 0]} text="1/2" dy={-14} size={46} color={PUR} />
          <T p={[0, 0.25]} text="1/2" dx={12} anchor="start" size={46} color={PUR} />
        </g>
        {hasTri && <Poly a={TRI.BL} stroke={PUR} w={5} o={triO} />}
      </Stage>
      <Txt x={HX} y={150} start={s(1, 0.1)} end={s(2, 0)} size={64}>
        area = 1
      </Txt>
      <Txt x={HX} y={250} start={s(1, 0.45)} end={s(2, 0)} size={56} color={GRN}>
        chance = winning area
      </Txt>
      <TX y={140} start={s(2, 0.35)} tex="2\cdot\tfrac12=1" size={58} />
      <TX y={225} start={s(3, 0.35)} tex="\lfloor2x\rfloor=0,\ \lfloor2y\rfloor=0" size={54} />
      <Txt x={HX} y={295} start={s(3, 0.6)} size={46} color={GRN}>
        leftovers: 2x and 2y
      </Txt>
      <TX y={385} start={s(4, 0.1)} tex="2x+2y<1" size={54} />
      <TX y={460} start={s(4, 0.45)} tex="x+y<\dfrac12" size={58} color={PUR} />
      <Txt x={HX} y={610} start={s(5, 0.3)} size={52} color={PUR}>
        same triangle ×{n}
      </Txt>
      <TX y={690} start={s(6, 0.3)} tex="\dfrac12\cdot\dfrac12\cdot\dfrac12=\dfrac18" size={58} />
    </>
  );
};

// ---------- sol1-wedge ----------
const SolWedge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const up = ease(f, s(0, 0.55), 14);
  const lo = ease(f, s(1, 0.55), 14);
  const wedgeO = ease(f, s(2, 0.2), 14);
  const pulse = 1 + 0.5 * bump(f, s(2, 0.45), 40);
  return (
    <>
      <Stage>
        <Axes />
        {ALL.map((k) => (
          <Poly key={k} a={TRI[k]} fill="rgba(123,97,255,0.1)" stroke={PUR} w={3} />
        ))}
        <Poly a={[[0, 0], [0.5, 1], [0, 1]]} fill={GREYF} o={up} />
        <Poly a={[[0, 0], [1, 0.5], [1, 0]]} fill={GREYF} o={lo} />
        <Poly a={WEDGE2} fill={WEDGE} o={wedgeO} />
        <Seg a={[0, 0]} b={[0.5, 1]} color={AMB} w={8} prog={ease(f, s(0, 0.1), 24)} />
        <Seg a={[0, 0]} b={[1, 0.5]} color={AMB} w={8} prog={ease(f, s(1, 0.1), 24)} />
        <T p={[0.5, 1]} text="y = 2x" dx={14} dy={56} anchor="start" size={48} color="#b36f00" o={ease(f, s(0, 0.4), 10)} />
        <T p={[0.64, 0.32]} text="y = x/2" dy={76} size={48} color="#b36f00" o={ease(f, s(1, 0.4), 10)} />
        {wedgeO > 0 &&
          ALL.map((k) => <Poly key={k} a={WIN[k]} stroke={GRN} w={7 * pulse} o={wedgeO} />)}
      </Stage>
      <TX y={170} start={s(0, 0.4)} tex="y\le2x" size={70} color="#b36f00" />
      <TX y={270} start={s(1, 0.4)} tex="y\ge\tfrac12x" size={70} color="#b36f00" />
      <Txt x={HX} y={400} start={s(2, 0.2)} size={58} color="#b36f00">
        the wedge
      </Txt>
      <Txt x={HX} y={490} start={s(2, 0.5)} size={50} color={GRN} w={800} wrap>
        win where it covers a triangle
      </Txt>
    </>
  );
};

// ---------- zoom helpers ----------
const MINI = mini(1620, 840, 200);
const MiniMap: React.FC<{ hot: string; o?: number }> = ({ hot, o = 1 }) => (
  <g opacity={o}>
    <Axes F={MINI} lab={false} sw={4} />
    <Poly F={MINI} a={WEDGE2} fill={WEDGE} />
    {ALL.map((k) => (
      <Poly key={k} F={MINI} a={TRI[k]} fill={k === hot ? PURF : 'none'} stroke={k === hot ? PUR : '#cbd5e1'} w={k === hot ? 5 : 2} />
    ))}
  </g>
);

// ---------- sol1-bottomleft ----------
const ZB: Fr = { x0: 170, y0: 790, s: 1320 };
const A0: Pt = [0, 0.5];
const A1: Pt = [1 / 6, 1 / 3];
const A2: Pt = [1 / 3, 1 / 6];
const A3: Pt = [0.5, 0];
const SolBL: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k4 = ease(f, s(4, 0.1), 14);
  const green = ease(f, s(4, 0.6), 14);
  return (
    <>
      <Stage>
        <Poly F={ZB} a={TRI.BL} fill="#fff" stroke="#64748b" w={6} />
        <Poly F={ZB} a={TRI.BL} fill="rgba(123,97,255,0.1)" />
        <Seg F={ZB} a={[0, 0]} b={[0.25, 0.5]} color={AMB} w={8} prog={ease(f, s(0, 0.1), 20)} />
        <Seg F={ZB} a={[0, 0]} b={[0.5, 0.25]} color={AMB} w={8} prog={ease(f, s(2, 0.15), 20)} o={ease(f, s(2, 0.0), 6)} />
        <Seg F={ZB} a={A3} b={A0} color={PUR} w={9} prog={ease(f, s(0, 0.5), 20)} />
        <T F={ZB} p={[0.1, 0.4]} text="y = 2x" dx={150} dy={-20} size={48} color="#b36f00" anchor="start" o={ease(f, s(0, 0.3), 10)} />
        <T F={ZB} p={[0.25, 0.25]} text="x + y = 1/2" dx={150} dy={-100} size={48} color={PUR} anchor="start" o={ease(f, s(0, 0.7), 10)} />
        {/* L1: first cut */}
        <Seg F={ZB} a={A1} b={[A1[0], 0]} color="#64748b" w={5} dash="10 8" prog={ease(f, s(1, 0.55), 12)} />
        <Dot F={ZB} p={A1} r={16} color={AMB} o={ease(f, s(1, 0.5), 8)} />
        <T F={ZB} p={[A1[0], 0]} text="1/6" dy={-20} size={48} color="#475569" o={ease(f, s(1, 0.7), 8)} />
        {/* L2 mirror */}
        <Seg F={ZB} a={[0, 0]} b={[0.5, 0.5]} color="#94a3b8" w={6} dash="14 10" prog={ease(f, s(2, 0.1), 14)} o={fadeTo(f, s(3, 0), 0.3, 10)} />
        <Dot F={ZB} p={A2} r={16} color={AMB} o={ease(f, s(2, 0.45), 8)} />
        <T F={ZB} p={[0.42, 0.42]} text="mirror" dx={50} anchor="start" size={48} color="#475569" o={ease(f, s(2, 0.2), 8) * fadeTo(f, s(3, 0), 0, 8)} />
        {/* L3 drops */}
        {[A1, A2, A3].map((p, i) => (
          <g key={i} opacity={ease(f, s(3, 0.2 + 0.2 * i), 10)}>
            <Seg F={ZB} a={p} b={[p[0], 0]} color="#64748b" w={5} dash="10 8" />
            <Dot F={ZB} p={p} r={13} color={PUR} />
            {i > 0 && <T F={ZB} p={[p[0], 0]} text={['1/6', '2/6', '3/6'][i]} dy={-20} size={46} color="#475569" />}
          </g>
        ))}
        {/* L4 aha: three triangles from the corner */}
        <Poly F={ZB} a={[[0, 0], A0, A1]} fill="rgba(123,97,255,0.18)" o={k4 * (1 - green)} />
        <Poly F={ZB} a={[[0, 0], A2, A3]} fill="rgba(123,97,255,0.18)" o={k4 * (1 - green)} />
        <Poly F={ZB} a={[[0, 0], A1, A2]} fill={`rgba(123,97,255,${0.18 * (1 - green)})`} o={k4} />
        <Poly F={ZB} a={[[0, 0], A1, A2]} fill={GRNF} stroke={GRN} w={7} o={green} />
        <Seg F={ZB} a={[0, 0]} b={[0.25, 0.25]} color={C.ink} w={6} prog={k4} />
        <Square F={ZB} a={[0, 0]} b={[0.25, 0.25]} c={A1} o={k4} />
        <MiniMap hot="BL" />
      </Stage>
      <TX y={130} start={s(1, 0.15)} end={s(2, 0.0)} tex="x+2x=\dfrac12" size={58} />
      <TX y={270} start={s(1, 0.4)} end={s(2, 0.0)} tex="3x=\dfrac12" size={58} />
      <TX y={430} start={s(1, 0.65)} end={s(2, 0.0)} tex="x=\dfrac16" size={62} color={PUR} />
      <TX y={170} start={s(2, 0.5)} end={s(4, 0)} tex="y=\dfrac16,\ x=\dfrac26" size={62} />
      <Txt x={HX} y={330} start={s(3, 0.4)} end={s(4, 0)} size={52} color={PUR}>
        three equal parts
      </Txt>
      <Txt x={HX} y={170} start={s(4, 0.1)} size={50} color={C.ink}>
        same height from the corner
      </Txt>
      <Txt x={HX} y={260} start={s(4, 0.2)} size={50} color={C.ink}>
        equal bases
      </Txt>
      <TX y={400} start={s(4, 0.65)} tex="\dfrac13" size={100} color={GRN} />
    </>
  );
};

// ---------- sol1-sides ----------
const ZR: Fr = { x0: -490, y0: 790, s: 1320 };
const SolSides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const zoom = fadeTo(f, s(5, 0.0), 0, 12);
  const full = ease(f, s(5, 0.0), 12);
  const flash = bump(f, s(5, 0.2), 36);
  const tl = ease(f, s(5, 0.55), 14);
  return (
    <>
      <Stage>
        <g opacity={zoom}>
          <Poly F={ZR} a={TRI.BR} fill="#fff" stroke="#64748b" w={6} />
          <Poly F={ZR} a={TRI.BR} fill="rgba(123,97,255,0.1)" />
          <Poly F={ZR} a={WIN.BR} fill={`rgba(12,194,129,${0.12 + 0.73 * ease(f, s(4, 0.75), 14)})`} stroke={GRN} w={9} o={ease(f, s(0, 0.5), 14)} />
          <Seg F={ZR} a={[0.5, 0.25]} b={[1, 0.5]} color={AMB} w={8} prog={ease(f, s(0, 0.1), 20)} />
          <T F={ZR} p={[0.8, 0.4]} text="y = x/2" dx={20} dy={-60} size={48} color="#b36f00" anchor="start" o={ease(f, s(0, 0.4), 10)} />
          <Dot F={ZR} p={[0.5, 0.25]} r={16} color={AMB} o={ease(f, s(1, 0.4), 8)} />
          <T F={ZR} p={[0.5, 0.25]} text="(1/2, 1/4)" dx={40} dy={-26} size={46} anchor="start" color="#475569" o={ease(f, s(1, 0.5), 8) * fadeTo(f, s(2, 0), 0, 8)} />
          <Seg F={ZR} a={[2 / 3, 1 / 3]} b={[2 / 3, 0]} color="#64748b" w={5} dash="10 8" prog={ease(f, s(2, 0.65), 12)} />
          <Dot F={ZR} p={[2 / 3, 1 / 3]} r={16} color={AMB} o={ease(f, s(2, 0.6), 8)} />
          <T F={ZR} p={[2 / 3, 1 / 3]} text="(2/3, 1/3)" dx={30} dy={-26} size={46} anchor="start" color="#475569" o={ease(f, s(2, 0.7), 8)} />
          {/* base and height */}
          <Seg F={ZR} a={[0.5, 0.25]} b={[0.5, 0.5]} color={PUR} w={12} prog={ease(f, s(3, 0.1), 18)} />
          <T F={ZR} p={[0.5, 0.44]} text="base" dx={30} anchor="start" size={46} color={PUR} o={ease(f, s(3, 0.3), 8)} />
          <Seg F={ZR} a={[0.5, 1 / 3]} b={[2 / 3, 1 / 3]} color={C.red} w={12} prog={ease(f, s(3, 0.5), 18)} />
          <T F={ZR} p={[0.585, 1 / 3]} text="height" dy={64} size={46} color={RED} o={ease(f, s(3, 0.7), 8)} />
        </g>
        <g opacity={full}>
          <Axes />
          {ALL.map((k) => (
            <Poly key={k} a={TRI[k]} fill="rgba(123,97,255,0.1)" stroke={PUR} w={3} />
          ))}
          <Poly a={WEDGE2} fill={WEDGE} />
          <Poly a={WIN.BL} fill={GRNF} />
          <Poly a={WIN.BR} fill={GRNF} />
          <Seg a={[0, 0]} b={[1, 1]} color="#94a3b8" w={7} dash="14 10" o={Math.min(1, flash * 2)} />
          <Poly a={WIN.TL} fill={GRNF} stroke={GRN} w={6} o={tl} />
          <T p={[0.31, 0.56]} text="1/6" size={46} color={C.ink} o={tl} />
        </g>
        <MiniMap hot="BR" o={zoom} />
      </Stage>
      <TX y={170} start={s(1, 0.55)} end={s(2, 0)} tex="y=\dfrac12\cdot\dfrac12=\dfrac14" size={60} />
      <TX y={170} start={s(2, 0.15)} end={s(3, 0)} tex="x+y=1" size={58} />
      <TX y={250} start={s(2, 0.35)} end={s(3, 0)} tex="2y+y=1" size={58} />
      <TX y={330} start={s(2, 0.55)} end={s(3, 0)} tex="3y=1" size={58} />
      <TX y={410} start={s(2, 0.75)} end={s(3, 0)} tex="y=\dfrac13,\ x=\dfrac23" size={58} />
      <TX y={150} start={s(3, 0.15)} end={s(5, 0)} tex="\dfrac12-\dfrac14=\dfrac14" size={56} color={PUR} />
      <TX y={310} start={s(3, 0.65)} end={s(4, 0)} tex="\dfrac23-\dfrac12" size={56} color={RED} />
      <TX y={310} start={s(4, 0.05)} end={s(5, 0)} tex="\dfrac23-\dfrac12=\dfrac16" size={56} color={RED} />
      <TX y={470} start={s(4, 0.35)} end={s(5, 0)} tex="\dfrac12\cdot\dfrac14\cdot\dfrac16=\dfrac1{48}" size={56} />
      <TX y={620} start={s(4, 0.7)} end={s(5, 0)} tex="\dfrac1{48}=\dfrac16\cdot\dfrac18" size={56} color={GRN} />
      <TX y={190} start={s(5, 0.6)} tex="\dfrac16" size={110} color={GRN} />
    </>
  );
};

// ---------- sol1-total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const tr = ease(f, s(0, 0.55), 14);
  const lab = ease(f, s(1, 0.1), 10);
  const okAt = cue(scene, 2, 'choice B', 0);
  const ans = cue(scene, 2, 'five over twenty-four', 0);
  return (
    <>
      <Stage>
        <Axes />
        {ALL.map((k) => (
          <Poly key={k} a={TRI[k]} fill="rgba(123,97,255,0.1)" stroke={PUR} w={3} />
        ))}
        <Poly a={WEDGE2} fill={WEDGE} />
        {wedgeEdges(F0, 1, 1, 7)}
        {['BL', 'BR', 'TL'].map((k) => (
          <Poly key={k} a={WIN[k]} fill={GRNF} stroke={GRN} w={4} />
        ))}
        <Poly a={WIN.TR} fill={GRNF} stroke={GRN} w={5} o={tr} />
        <Dot p={[1, 0.5]} r={16} color={C.ink} o={ease(f, s(0, 0.15), 8)} />
        <Dot p={[0.5, 1]} r={16} color={C.ink} o={ease(f, s(0, 0.3), 8)} />
        <Dot p={[0.5, 0.5]} r={16} color={C.ink} o={ease(f, s(0, 0.45), 8)} />
        <T p={[0.12, 0.2]} text="1/3" size={46} color={C.ink} o={lab} dx={-10} dy={52} />
        <T p={[0.55, 0.3]} text="1/6" size={46} color={C.ink} o={ease(f, s(1, 0.3), 10)} dx={40} dy={0} />
        <T p={[0.3, 0.57]} text="1/6" size={46} color={C.ink} o={ease(f, s(1, 0.5), 10)} dx={-10} dy={0} />
        <T p={[0.66, 0.64]} text="1" size={60} color={C.ink} o={tr} />
      </Stage>
      <TX y={120} start={s(1, 0.2)} end={s(2, 0)} tex="\dfrac26+\dfrac16+\dfrac16+\dfrac66=\dfrac{10}6" size={52} />
      <TX y={290} start={s(1, 0.55)} end={s(2, 0)} tex="\dfrac13+\dfrac16+\dfrac16+1=\dfrac53" size={60} />
      <TX y={130} start={s(2, 0)} tex="\dfrac13+\dfrac16+\dfrac16+1=\dfrac53" size={60} />
      <TX y={340} start={s(2, 0.1)} end={ans} tex="\dfrac53\times\dfrac18" size={72} color={GRN} />
      <TX y={340} start={ans} tex="\dfrac53\times\dfrac18=\dfrac5{24}" size={72} color={GRN} />
      <Choices x={HX} y={580} start={s(2, 0.05)} okAt={okAt} size={44} wrapW={880} />
      <Chime at={s(2, 0.97)} />
    </>
  );
};

// ---------- sol2-grid ----------
const G = (u: number, v: number): Pt => [u / 6, v / 6];
const g = (a: [number, number][]): Pt[] => a.map(([u, v]) => G(u, v));
const GRID: Record<string, Pt[]> = {
  BL: g([[0, 0], [2, 1], [1, 2]]),
  BR: g([[3, 1.5], [4, 2], [3, 3]]),
  TL: g([[1.5, 3], [3, 3], [2, 4]]),
  TR: g([[3, 3], [6, 3], [3, 6]]),
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cards = s(5, 0.4);
  return (
    <>
      <Stage>
        <Poly a={SQ} fill="#fff" stroke="#64748b" w={6} />
        {[1, 2, 3, 4, 5].map((i) => (
          <g key={i} opacity={ease(f, s(0, 0.2) + i * 2, 8)}>
            <Seg a={[i / 6, 0]} b={[i / 6, 1]} color="#cbd5e1" w={3} />
            <Seg a={[0, i / 6]} b={[1, i / 6]} color="#cbd5e1" w={3} />
          </g>
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i} opacity={ease(f, s(0, 0.2), 10)}>
            <T p={[i / 6, 0]} text={`${i}`} dy={50} size={46} color="#64748b" />
            {i > 0 && <T p={[0, i / 6]} text={`${i}`} dx={-18} dy={16} anchor="end" size={46} color="#64748b" />}
          </g>
        ))}
        <Poly a={WEDGE2} fill={WEDGE} o={ease(f, s(0, 0.3), 10)} />
        {wedgeEdges(F0, 1, ease(f, s(0, 0.3), 10), 6)}
        <Poly a={g([[0, 0], [2, 0], [2, 2], [0, 2]])} stroke={C.ink} w={5} o={ease(f, s(1, 0.1), 12) * fadeTo(f, s(2, 0), 0.25, 10)} />
        <Poly a={g([[0, 0], [0, 2], [1, 2]])} fill={REDF} o={ease(f, s(1, 0.3), 10) * fadeTo(f, s(2, 0), 0, 10)} />
        <Poly a={g([[0, 0], [2, 0], [2, 1]])} fill={REDF} o={ease(f, s(1, 0.4), 10) * fadeTo(f, s(2, 0), 0, 10)} />
        <Poly a={g([[1, 2], [2, 2], [2, 1]])} fill={REDF} o={ease(f, s(1, 0.5), 10) * fadeTo(f, s(2, 0), 0, 10)} />
        <Poly a={GRID.BL} fill={GRNF} stroke={GRN} w={5} o={ease(f, s(1, 0.05), 10)} />
        <Poly a={GRID.BR} fill={GRNF} stroke={GRN} w={5} o={ease(f, s(2, 0.05), 10)} />
        <Poly a={GRID.TL} fill={GRNF} stroke={GRN} w={5} o={ease(f, s(2, 0.7), 10)} />
        <Poly a={GRID.TR} fill={GRNF} stroke={GRN} w={5} o={ease(f, s(3, 0.05), 10)} />
        <Seg a={G(3, 1.5)} b={G(3, 3)} color={PUR} w={10} prog={ease(f, s(2, 0.25), 14)} o={fadeTo(f, s(3, 0), 0.3, 8)} />
        <Seg a={G(3, 2)} b={G(4, 2)} color={RED} w={10} prog={ease(f, s(2, 0.45), 14)} o={fadeTo(f, s(3, 0), 0.3, 8)} />
      </Stage>
      <Txt x={HX} y={170} start={s(0, 0.55)} end={s(1, 0)} size={70} color={C.ink}>
        36 boxes
      </Txt>
      <TX y={170} start={s(1, 0.55)} end={s(2, 0)} tex="4-1-1-\dfrac12=1\dfrac12" size={60} />
      <TX y={170} start={s(2, 0.4)} end={s(3, 0)} tex="\dfrac12\cdot1\dfrac12\cdot1=\dfrac34" size={60} />
      <Txt x={HX} y={320} start={s(2, 0.75)} end={s(3, 0)} size={52} color={GRN}>
        × 2 for its twin
      </Txt>
      <TX y={170} start={s(3, 0.4)} end={s(4, 0)} tex="\dfrac12\cdot3\cdot3=4\dfrac12" size={60} />
      <TX y={170} start={s(4, 0.1)} end={cards} tex="1\dfrac12+\dfrac34+\dfrac34+4\dfrac12=7\dfrac12" size={56} />
      <TX y={380} start={s(4, 0.5)} end={cards} tex="\dfrac{7.5}{36}=\dfrac{15}{72}=\dfrac5{24}" size={64} color={GRN} />
      <Card x={HX} y={200} w={860} start={cards} color={VIO} size={46}>
        Triangle parts: equal pieces
      </Card>
      <Card x={HX} y={380} w={860} start={cards + 24} color={GRN} size={46}>
        Grid: measure it out
      </Card>
      <Chime at={s(4, 0.97)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; end?: number; letter: string; title: string; sub: string }> = ({ y, start, end, letter, title, sub }) => (
  <FB x={HX} y={y} start={start} end={end}>
    <div style={{ width: 860, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '14px 30px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>{sub}</div>
      </div>
    </div>
  </FB>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const st = [s(0, 0), s(1, 0), s(2, 0), s(3, 0)];
  const cur = f >= st[3] ? 3 : f >= st[2] ? 2 : f >= st[1] ? 1 : 0;
  const M1 = mini(120, 560, 330);
  const M2 = mini(520, 560, 330);
  const Mb = mini(170, 760, 520);
  const E1 = mini(120, 560, 330);
  const E2 = mini(520, 560, 330);
  const fl = (F: Fr, keys: string[], o = 1) => keys.map((k) => <Poly key={k} F={F} a={TRI[k]} fill={PURF} stroke={PUR} w={3} o={o} />);
  const greens = (F: Fr, o = 1) => ALL.map((k) => <Poly key={k} F={F} a={WIN[k]} fill={GRNF} o={o} />);
  return (
    <>
      <Stage>
        {cur === 0 && (
          <>
            <Axes F={M1} lab={false} sw={4} />
            {fl(M1, ALL, ease(f, st[0] + 20, 12))}
            <Axes F={M2} lab={false} sw={4} />
            <Poly F={M2} a={WEDGE2} fill={WEDGE} o={ease(f, st[0] + 50, 12)} />
          </>
        )}
        {cur === 1 && (
          <>
            <Axes F={Mb} lab={false} sw={5} />
            <Poly F={Mb} a={WEDGE2} fill={WEDGE} stroke={AMB} w={4} />
            {greens(Mb, ease(f, st[1] + 10, 14))}
          </>
        )}
        {cur === 2 && (
          <>
            <Axes F={E1} lab={false} sw={4} />
            {fl(E1, ALL, ease(f, st[2] + 14, 12))}
            <Axes F={E2} lab={false} sw={4} />
            <Poly F={E2} a={TRI.TR} fill={GRNF} stroke={GRN} w={4} o={ease(f, st[2] + 70, 12)} />
          </>
        )}
        {cur === 3 && (
          <>
            <Axes F={Mb} lab={false} sw={5} />
            <Poly F={Mb} a={WEDGE2} fill={REDF} stroke={AMB} w={4} />
            {greens(Mb, ease(f, st[3] + 20, 14))}
          </>
        )}
      </Stage>
      <TrapCard y={110} start={st[0]} end={st[1]} letter="C" title="1/4" sub="each rule alone, multiplied" />
      <TX y={650} start={st[0] + 30} end={st[1]} x={110} tex="4\times\dfrac18=\dfrac12" size={52} />
      <TX y={650} start={st[0] + 60} end={st[1]} x={500} tex="1-\dfrac14-\dfrac14=\dfrac12" size={52} />
      <TX y={330} start={s(0, 0.6)} end={st[1]} tex="\dfrac12\times\dfrac12=\dfrac14" size={80} color={RED} />
      <TrapCard y={110} start={st[1]} end={st[2]} letter="!" title="not independent" sub="the floor rule fails more here" />
      <TX y={260} start={st[1] + 8} end={st[2]} tex="\dfrac5{24}\text{ of }\dfrac{12}{24}" size={62} color={GRN} />
      <Txt x={HX} y={440} start={s(1, 0.5)} end={st[2]} size={54} color={RED}>
        5 out of 12: less than half
      </Txt>
      <TrapCard y={110} start={st[2]} end={st[3]} letter="E" title="1/2" sub="forgets the wedge" />
      <TrapCard y={290} start={s(2, 0.5)} end={st[3]} letter="A" title="1/8" sub="only the top right triangle" />
      <TX y={650} start={st[2] + 30} end={st[3]} x={110} tex="4\times\dfrac18=\dfrac12" size={52} />
      <TX y={650} start={s(2, 0.6)} end={st[3]} x={560} tex="\dfrac18" size={66} color={GRN} />
      <TrapCard y={110} start={st[3]} letter="D" title="7/24" sub="wedge spots that BREAK it" />
      <TX y={330} start={st[3] + 30} tex="\dfrac12-\dfrac5{24}=\dfrac7{24}" size={72} color={RED} />
    </>
  );
};

// ---------- variant ----------
const VF = mini(170, 760, 540);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ch = s(1, 0.2);
  return (
    <>
      <Stage>
        <Axes F={VF} />
        <Poly F={VF} a={WEDGE3} fill={WEDGE} o={ease(f, ch, 12)} />
        <Seg F={VF} a={[0, 0]} b={[1 / 3, 1]} color={AMB} w={7} prog={ease(f, ch, 20)} />
        <Seg F={VF} a={[0, 0]} b={[1, 1 / 3]} color={AMB} w={7} prog={ease(f, ch + 8, 20)} />
      </Stage>
      <div style={{ position: 'absolute', left: HX, top: 110, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '22px 34px', fontSize: 38, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Two numbers x and y are chosen independently and at random from 0 to 1. What is the probability that <Tex tex="\lfloor 2x+2y\rfloor=\lfloor 2x\rfloor+\lfloor 2y\rfloor" size={38} /> and{' '}
        <Mark on={ch}>
          <Tex tex="\tfrac13x\le y\le 3x" size={38} />
        </Mark>
        ?
      </div>
      <Txt x={HX} y={470} start={ch + 10} size={50} color="#b36f00">
        changed: 1/3 and 3
      </Txt>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Axes F={VF} />
      <Poly F={VF} a={WEDGE3} fill={WEDGE} />
      <Seg F={VF} a={[0, 0]} b={[1 / 3, 1]} color={AMB} w={7} />
      <Seg F={VF} a={[0, 0]} b={[1, 1 / 3]} color={AMB} w={7} />
    </Stage>
    <Card x={HX} y={110} w={860} start={4} color={VIO} size={36}>
      Same floor rule, but <Tex tex="\tfrac13x\le y\le3x" size={40} />. What is the probability of both?
    </Card>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1430px 560px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={560} tick={TICK} />
    </div>
  </>
);

// ---------- variant-sol ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ticks: [number, string][] = [[1 / 8, '1/8'], [3 / 8, '3/8'], [0.5, '4/8']];
  const tickO = ease(f, s(0, 0.55), 10);
  const fin = cue(scene, 4, 'thirteen', 0);
  return (
    <>
      <Stage>
        <Axes F={VF} lab={false} />
        {ALL.map((k) => (
          <Poly key={k} F={VF} a={TRI[k]} fill="rgba(123,97,255,0.1)" stroke={PUR} w={3} />
        ))}
        <Poly F={VF} a={WEDGE3} fill={WEDGE} />
        <Seg F={VF} a={[0, 0]} b={[1 / 3, 1]} color={AMB} w={6} />
        <Seg F={VF} a={[0, 0]} b={[1, 1 / 3]} color={AMB} w={6} />
        {ticks.map(([v, l]) => (
          <T key={l} F={VF} p={[v, 0]} text={l} dy={50} size={48} color="#475569" o={tickO} dx={l === '4/8' ? 45 : 0} />
        ))}
        <Poly F={VF} a={WIN3.BL} fill={GRNF} stroke={GRN} w={4} o={ease(f, s(1, 0.1), 12)} />
        <Poly F={VF} a={WIN3.BR} fill={GRNF} stroke={GRN} w={4} o={ease(f, s(2, 0.3), 12)} />
        <Poly F={VF} a={WIN3.TL} fill={GRNF} stroke={GRN} w={4} o={ease(f, s(3, 0.1), 12)} />
        <Poly F={VF} a={WIN3.TR} fill={GRNF} stroke={GRN} w={4} o={ease(f, s(3, 0.4), 12)} />
      </Stage>
      <TX y={110} start={s(0, 0.1)} end={s(1, 0)} tex="x+3x=\dfrac12" size={56} />
      <TX y={270} start={s(0, 0.3)} end={s(1, 0)} tex="4x=\dfrac12" size={56} />
      <TX y={430} start={s(0, 0.5)} end={s(1, 0)} tex="x=\dfrac18" size={56} color={PUR} />
      <TX y={590} start={s(0, 0.7)} end={s(1, 0)} tex="\text{mirror: }x=\dfrac38" size={56} color={PUR} />
      <TX y={130} start={s(1, 0.15)} end={s(2, 0)} tex="\dfrac38-\dfrac18=\dfrac28" size={56} />
      <Txt x={HX} y={270} start={s(1, 0.3)} end={s(2, 0)} size={48} color={C.ink}>
        half of 4/8
      </Txt>
      <TX y={350} start={s(1, 0.6)} end={s(2, 0)} tex="\dfrac12\cdot\dfrac18=\dfrac1{16}" size={60} color={GRN} />
      <TX y={90} start={s(2, 0.1)} end={s(3, 0)} tex="\dfrac12-\dfrac16=\dfrac13" size={54} />
      <TX y={235} start={s(2, 0.3)} end={s(3, 0)} tex="3y+y=1" size={54} />
      <TX y={365} start={s(2, 0.45)} end={s(3, 0)} tex="x=\dfrac34" size={54} />
      <TX y={525} start={s(2, 0.6)} end={s(3, 0)} tex="\dfrac34-\dfrac12=\dfrac14" size={56} />
      <TX y={700} start={s(2, 0.78)} end={s(3, 0)} tex="\dfrac12\cdot\dfrac13\cdot\dfrac14=\dfrac1{24}" size={54} color={GRN} />
      <TX y={130} start={s(3, 0.15)} end={s(4, 0)} tex="\text{top left: }\dfrac1{24}" size={64} color={GRN} />
      <TX y={330} start={s(3, 0.5)} end={s(4, 0)} tex="\text{top right: }\dfrac18" size={64} color={GRN} />
      <TX y={110} start={s(4, 0.05)} tex="\dfrac1{16}+\dfrac1{24}+\dfrac1{24}+\dfrac18" size={56} />
      <TX y={275} start={s(4, 0.1)} tex="=\dfrac3{48}+\dfrac2{48}+\dfrac2{48}+\dfrac6{48}" size={56} />
      <TX y={490} start={s(4, 0.15)} end={fin} tex="\dfrac{3+2+2+6}{48}" size={76} color={GRN} />
      <TX y={490} start={fin} tex="\dfrac{3+2+2+6}{48}=\dfrac{13}{48}" size={76} color={GRN} />
      <Chime at={s(4, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const slide = (i: number) => 1 - ease(f, s(0, 0.1) + i * 14, 30);
  const winO = ease(f, s(0, 0.6), 14);
  const SM = mini(1250, 700, 420);
  const l1 = s(1, 0);
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, l1, 0.0, 12)}>
          <Axes />
          <Poly a={WEDGE2} fill={WEDGE} />
          {wedgeEdges(F0, 1, 1, 7)}
          {ALL.map((k, i) => (
            <Poly key={k} a={shift(TRI[k], 0.6 * slide(i), 0)} fill={PURF} stroke={PUR} w={4} o={ease(f, s(0, 0.05) + i * 14, 8)} />
          ))}
          {ALL.map((k) => (
            <Poly key={k} a={WIN[k]} fill={GRNF} o={winO} />
          ))}
        </g>
        <g opacity={ease(f, l1 + 8, 12)}>
          <Poly F={SM} a={SQ} fill="#fff" stroke="#64748b" w={6} />
          <Poly F={SM} a={TRI.BL.map(([x, y]) => [x * 2, y * 2] as Pt)} fill={PURF} stroke={PUR} w={6} />
        </g>
      </Stage>
      <TX y={160} start={s(0, 0.6)} end={l1} tex="\dfrac5{24}" size={120} color={GRN} />
      <Txt x={HX} y={520} start={s(0, 0.7)} end={l1} size={50} color="#b36f00" w={800} wrap>
        the shapes overlap here
      </Txt>
      <Card x={160} y={300} w={760} start={l1 + 6} color={GRN} size={56}>
        <Tex tex="\text{leftovers}<1" size={64} />
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-leftovers': Leftovers,
  'sol1-map': SolMap,
  'sol1-wedge': SolWedge,
  'sol1-bottomleft': SolBL,
  'sol1-sides': SolSides,
  'sol1-total': SolTotal,
  'sol2-grid': Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: the square and the wedge, no cut lines, no fraction ----------
export const Thumb: React.FC = () => {
  const TF = mini(30, 630, 600);
  const dots: Pt[] = [[0.2, 0.3], [0.35, 0.1], [0.8, 0.9], [0.9, 0.2], [0.15, 0.8], [0.6, 0.15], [0.45, 0.85], [0.85, 0.55]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Both</span>, <span key="b">Rules</span>, <span key="c" style={{ color: '#ef4343' }}>Hold?</span>]}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <Poly F={TF} a={SQ} fill="#fff" stroke="#64748b" w={8} />
        <Poly F={TF} a={WEDGE2} fill={WEDGE} stroke="none" />
        <Seg F={TF} a={[0, 0]} b={[0.5, 1]} color={AMB} w={10} />
        <Seg F={TF} a={[0, 0]} b={[1, 0.5]} color={AMB} w={10} />
        {dots.map((p, i) => (
          <Dot key={i} F={TF} p={p} r={12} color={PUR} o={0.8} />
        ))}
        <Dot F={TF} p={[0.7, 0.62]} r={36} color={PUR} />
        <T F={TF} p={[0.7, 0.62]} text="?" size={72} color="#fff" dy={24} />
      </svg>
    </ThumbFrame>
  );
};
