import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-wheel-b-around-a';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const RED = C.red;
const INK = C.ink;
const MET = '#8d9ab3';
const FIX = '#d9dde3'; // still wheel
const ROLL = 'rgba(12, 194, 129, 0.30)';
const EDGE = '#0a9a68';
const AMB = C.amber;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json). Throws when missing. */
const wf = (s: Scene, i: number, word: string, nth = 0) => {
  const hits = (WORDS as unknown as Words)[`${s.id}:${i}`].filter(([w]) => w === word);
  if (!hits[nth]) throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
  return s.lines[i].from + hits[nth][1];
};
const L = (s: Scene, i: number) => s.lines[i].from;

const rad = (d: number) => (d * Math.PI) / 180;
/** 0 to 1, linear between frames a and b. */
const lin = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));

// ---------- svg ----------
const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) =>
  o <= 0 ? null : (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }} width={1920} height={1080}>{children}</svg>
  );

/** A wheel with a purple arrow turned `phi` degrees clockwise from up. */
const Wheel: React.FC<{ x: number; y: number; r: number; phi?: number; still?: boolean; arrow?: boolean; o?: number }> = ({ x, y, r, phi = 0, still, arrow = !still, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={still ? FIX : ROLL} stroke={still ? INK : EDGE} strokeWidth={5} />
    {arrow ? (
      <g transform={`translate(${x} ${y}) rotate(${phi})`}>
        <line x1={0} y1={0} x2={0} y2={-r * 0.7} stroke={VIO} strokeWidth={Math.max(8, r * 0.08)} strokeLinecap="round" />
        <polygon points={`0,${-r * 0.97} ${-r * 0.17},${-r * 0.64} ${r * 0.17},${-r * 0.64}`} fill={VIO} />
        <circle r={Math.max(7, r * 0.08)} fill={VIO} />
      </g>
    ) : (
      <circle cx={x} cy={y} r={7} fill={still ? MET : EDGE} />
    )}
  </g>
);

/** Still wheel (radius ra px at ox, oy) + rolling wheel (rb) after its center swept `s` degrees clockwise from the top. */
type Pair = { ox: number; oy: number; ra: number; rb: number };
const cen = (p: Pair, s: number): [number, number] => [p.ox + (p.ra + p.rb) * Math.sin(rad(s)), p.oy - (p.ra + p.rb) * Math.cos(rad(s))];
const Wheels: React.FC<{ p: Pair; s?: number; phi?: number; arrow?: boolean; o?: number; names?: boolean }> = ({ p, s = 0, phi, arrow = true, o = 1, names = true }) => {
  const [bx, by] = cen(p, s);
  return (
    <g opacity={o}>
      <Wheel x={p.ox} y={p.oy} r={p.ra} still />
      <Wheel x={bx} y={by} r={p.rb} phi={phi ?? s * (1 + p.ra / p.rb)} arrow={arrow} />
      {names && (
        <>
          <text x={p.ox - p.ra * 0.55} y={p.oy + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={INK}>A</text>
          <text x={bx - p.rb * 0.55} y={by + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={EDGE}>B</text>
        </>
      )}
    </g>
  );
};

const OFF: Pair = { ox: 480, oy: 660, ra: 90, rb: 190 }; // before the pause: NOT to scale
const TRUE: Pair = { ox: 500, oy: 500, ra: 80, rb: 120 }; // radii 4 : 6
const COINS: Pair = { ox: 500, oy: 500, ra: 100, rb: 100 };
const VAR: Pair = { ox: 500, oy: 500, ra: 150, rb: 60 }; // radii 5 : 2

// ---------- html ----------
const Box: React.FC<{ x: number; y: number; start?: number; end?: number; center?: boolean; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, center, size = 56, color = INK, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, color = VIO, size = 52, center, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start?: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start = 0, end = INF, color, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, fontSize: size, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, start, 10), opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start?: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start = -99, end = INF, size = 64, color = INK, center }) => (
  <Box x={x} y={y} start={start} end={end} center={center} size={size} color={color}>
    <Tex tex={tex} size={size} color={color} />
  </Box>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.28} />
  </Sequence>
);

const VALS = ['240', '360', '540', '600', '900'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; pulse?: number; greenAt?: number; start?: number }> = ({ x, y, w, pulse, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20, ...fadeUp(f, start, 10) }}>
      {VALS.map((v, i) => {
        const p = pulse === undefined ? 0 : Math.max(0, 1 - Math.abs(f - (pulse + i * 7)) / 9);
        const green = i === 3 && f >= greenAt;
        return (
          <div key={v} style={{ whiteSpace: 'nowrap', background: green ? C.green : C.card, color: green ? '#fff' : INK, border: `5px solid ${green ? C.green : p > 0.05 ? VIO : C.line}`, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 900, transform: `scale(${1 + 0.1 * p + (green ? 0.08 : 0)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}°{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QText: React.FC = () => (
  <>Wheel A has a radius of 4 cm and is held still. Wheel B has a radius of 6 cm and rolls without slipping once around the outside of A, until it is back where it started. Through how many degrees does wheel B turn?</>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Wheels p={OFF} o={ease(f, 0, 10)} names={false} />
      </Svg>
      <Box x={OFF.ox + 250} y={720} size={48} color={C.muted}>not to scale</Box>
      <Box x={1320} y={300} center start={wf(scene, 0, 'big')} size={84}>big wheel,</Box>
      <Box x={1320} y={400} center start={wf(scene, 0, 'small')} size={84}>small wheel</Box>
      <Box x={1320} y={560} center start={wf(scene, 0, 'turns')} size={110} color={VIO}>turns = ?</Box>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rolls = wf(scene, 1, 'rolls');
  const [bx, by] = cen(OFF, 0);
  const held = wf(scene, 0, 'held');
  const d = ease(f, rolls, 24);
  const R = OFF.rb + 34;
  const end = 20 + 90 * d;
  const pt = (a: number): [number, number] => [bx + R * Math.sin(rad(a)), by - R * Math.cos(rad(a))];
  const [x0, y0] = pt(20);
  const [x1, y1] = pt(end);
  const [hx, hy] = pt(end + 1);
  return (
    <>
      <Svg>
        <Wheels p={OFF} arrow={false} />
        {f >= wf(scene, 0, 'radius') && <line x1={OFF.ox} y1={OFF.oy} x2={OFF.ox + OFF.ra} y2={OFF.oy} stroke={INK} strokeWidth={8} />}
        {f >= wf(scene, 1, 'radius') && <line x1={bx} y1={by} x2={bx + OFF.rb} y2={by} stroke={EDGE} strokeWidth={8} />}
        {d > 0.05 && (
          <g>
            <path d={`M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" />
            <polygon points={`0,-18 30,0 0,18`} fill={VIO} transform={`translate(${hx} ${hy}) rotate(${end + 4})`} />
          </g>
        )}
      </Svg>
      <Box x={OFF.ox + 110} y={625} start={wf(scene, 0, 'four')}>4 cm</Box>
      <Box x={bx + 45} y={by - 80} start={wf(scene, 1, 'six')}>6 cm</Box>
      <Chip x={OFF.ox - 260} y={625} center start={held} color={MET} size={48}>held still</Chip>
      <Box x={OFF.ox - 440} y={720} size={48} color={C.muted}>not to scale</Box>
      <Card x={980} y={105} w={880} size={48}><QText /></Card>
      <ChoiceRow x={990} y={630} w={880} pulse={wf(scene, 2, 'choices')} />
    </>
  );
};

// ---------- asked ----------
/** Matching tick marks: same arc length on both rims, either side of the contact point. */
const Ticks: React.FC<{ p: Pair; start: number }> = ({ p, start }) => {
  const f = useCurrentFrame();
  const cy = p.oy - p.ra;
  return (
    <g>
      {[-3, -2, -1, 1, 2, 3].map((i) => {
        if (f < start + Math.abs(i) * 8) return null;
        const d = i * 34;
        return [
          { ox: p.ox, oy: p.oy, r: p.ra, a: d / p.ra, up: 1 },
          { ox: p.ox, oy: cy - p.rb, r: p.rb, a: d / p.rb, up: -1 },
        ].map((c, k) => {
          const pt = (rr: number) => `${c.ox + rr * Math.sin(c.a)} ${c.oy - c.up * rr * Math.cos(c.a)}`;
          return <path key={`${i}-${k}`} d={`M ${pt(c.r - 14)} L ${pt(c.r + 14)}`} stroke={[RED, AMB, VIO][Math.abs(i) - 1]} strokeWidth={8} strokeLinecap="round" />;
        });
      })}
    </g>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Wheels p={OFF} arrow={false} />
      <Ticks p={OFF} start={wf(scene, 0, 'rims')} />
      <circle cx={OFF.ox} cy={OFF.oy - OFF.ra} r={9} fill={INK} />
    </Svg>
    <Box x={40} y={720} size={48} color={C.muted}>not to scale</Box>
    <Chip x={40} y={600} start={wf(scene, 0, 'slipping')} color={GRN} size={48}>no slipping</Chip>
    <Card x={780} y={120} w={1100} start={0} size={48}><QText /></Card>
    <ChoiceRow x={800} y={530} w={1080} />
    <Card x={1100} y={690} w={640} start={wf(scene, 1, 'total')} color={GRN} size={56}>
      <div style={{ textAlign: 'center', fontWeight: 900, lineHeight: 1 }}>total turn = ?°</div>
    </Card>
  </>
);

const Try1: SceneComponent = ({ scene }) => {
  const p: Pair = { ox: 260, oy: 620, ra: 70, rb: 148 };
  return (
    <>
      <Svg><Wheels p={p} arrow={false} /></Svg>
      <Box x={p.ox} y={720} center size={48} color={C.muted}>not to scale</Box>
      <Card x={520} y={100} w={880} size={48}><QText /></Card>
      <ChoiceRow x={530} y={620} w={900} />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '1660px 500px', transform: 'scale(0.85)' }}>
        <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
      </div>
    </>
  );
};

// ---------- warmup: two equal coins ----------
const Warmup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = f < L(scene, 3)
    ? 180 * ease(f, wf(scene, 1, 'roll'), wf(scene, 1, 'bottom') + 20 - wf(scene, 1, 'roll'))
    : 180 + 180 * lin(f, wf(scene, 3, 'around'), wf(scene, 3, 'twice'));
  const arrowOn = f >= wf(scene, 0, 'arrow');
  const bar = ease(f, wf(scene, 3, 'rims'), 20);
  return (
    <>
      <Svg>
        <circle cx={COINS.ox} cy={COINS.oy} r={200} fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="4 16" />
        <Wheels p={COINS} s={s} arrow={arrowOn} names={false} />
      </Svg>
      <Box x={1360} y={200} center start={wf(scene, 0, 'two')} end={L(scene, 2)} size={64}>2 coins, same size</Box>
      <Chip x={1360} y={220} center start={wf(scene, 2, 'full')} end={L(scene, 3)}>1 full turn</Chip>
      <Chip x={1360} y={340} center start={wf(scene, 2, 'half')} end={L(scene, 3)} color={MET}>only half the trip</Chip>
      <Box x={1360} y={200} center start={wf(scene, 3, 'twice')} end={L(scene, 4)} size={110} color={VIO}>2 turns</Box>
      {f >= L(scene, 3) && f < L(scene, 4) && bar > 0 && (
        <>
          {[0, 1].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 1080, top: 420 + i * 110, width: 560 * bar, height: 56, borderRadius: 14, background: i ? GRN : MET }} />
          ))}
        </>
      )}
      <Box x={1360} y={640} center start={wf(scene, 3, 'same')} end={L(scene, 4)}>equal rims</Box>
      <Box x={1360} y={220} center start={wf(scene, 4, 'two')} size={60}>2 things turn it:</Box>
      <Card x={1040} y={340} w={720} start={wf(scene, 4, 'rolling')} color={GRN} size={56}>rolling along the edge</Card>
      <Card x={1040} y={500} w={720} start={wf(scene, 4, 'carried')} color={VIO} size={56}>carried around the coin</Card>
    </>
  );
};

// ---------- roll ----------
const Bar: React.FC<{ x: number; y: number; w: number; fill: string; start: number; dash?: boolean; children?: React.ReactNode }> = ({ x, y, w, fill, start, dash, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 20), height: 68, boxSizing: 'border-box', borderRadius: 14, background: fill, border: dash ? `5px dashed ${EDGE}` : 'none', color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const Roll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [bx, by] = cen(TRUE, 0);
  const tA = wf(scene, 0, 'rim');
  const tB = wf(scene, 1, 'rim');
  const tR = wf(scene, 1, 'rolls');
  return (
    <>
      <Svg>
        <Wheels p={TRUE} />
        {f >= tA && <circle cx={TRUE.ox} cy={TRUE.oy} r={TRUE.ra} fill="none" stroke={AMB} strokeWidth={12} />}
        {f >= tB && <circle cx={bx} cy={by} r={TRUE.rb} fill="none" stroke={GRN} strokeWidth={12} />}
      </Svg>
      <Box x={TRUE.ox + 110} y={470} size={50}>r = 4</Box>
      <Box x={bx + 140} y={by - 30} size={50}>r = 6</Box>
      <Box x={940} y={105} start={tA} size={50}>rim of A</Box>
      <Bar x={940} y={172} w={480} fill={AMB} start={tA} />
      <Eq x={1460} y={165} tex={T`2\pi \times 4`} start={wf(scene, 0, 'two')} end={wf(scene, 0, 'eight')} size={60} />
      <Eq x={940} y={248} tex={T`2\pi \times 4 = 8\pi`} start={wf(scene, 0, 'eight')} />
      <Box x={940} y={350} start={tB} size={50}>rim of B</Box>
      <Bar x={940} y={417} w={720} fill="rgba(12,194,129,0.15)" start={tB} dash />
      <Bar x={940} y={417} w={480} fill={AMB} start={tR}>8π</Bar>
      <Eq x={940} y={536} tex={T`2\pi \times 6 = 12\pi`} start={wf(scene, 1, 'twelve')} />
      <Eq x={1420} y={500} tex={T`\dfrac{8}{12}`} start={wf(scene, 1, 'eight')} end={wf(scene, 1, 'two', 1)} />
      <Eq x={1420} y={500} tex={T`\dfrac{8}{12} = \dfrac{2}{3}`} start={wf(scene, 1, 'two', 1)} />
      <Eq x={1300} y={682} center tex={T`\dfrac{2}{3} \times 360^\circ`} start={wf(scene, 2, 'two')} end={wf(scene, 2, 'two', 1)} />
      <Eq x={1300} y={682} center tex={T`\dfrac{2}{3} \times 360^\circ = 240^\circ`} start={wf(scene, 2, 'two', 1)} />
    </>
  );
};

// ---------- carry ----------
const Carry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glue = wf(scene, 0, 'glued');
  const spin = lin(f, wf(scene, 0, 'turn'), wf(scene, 1, 'full'));
  const fast = L(scene, 3) + 20;
  const sRoll = 360 * ease(f, fast, scene.frames - 12 - fast);
  const rigid = f < L(scene, 3);
  const s = rigid ? 360 * spin : sRoll;
  const [bx, by] = cen(TRUE, s);
  const gx = TRUE.ox + TRUE.ra * Math.sin(rad(s));
  const gy = TRUE.oy - TRUE.ra * Math.cos(rad(s));
  const six = wf(scene, 3, 'six');
  return (
    <>
      <Svg>
        <circle cx={TRUE.ox} cy={TRUE.oy} r={TRUE.ra + TRUE.rb} fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="4 16" />
        <Wheels p={TRUE} s={s} phi={rigid ? s : (s * 5) / 3} names={false} />
        {rigid && (
          <g>
            <line x1={TRUE.ox} y1={TRUE.oy} x2={gx} y2={gy} stroke={INK} strokeWidth={8} />
            {f >= glue && <circle cx={gx} cy={gy} r={18} fill={AMB} stroke={INK} strokeWidth={4} />}
          </g>
        )}
        <text x={bx - 65} y={by + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={EDGE}>B</text>
      </Svg>
      <Chip x={1360} y={170} center start={glue} end={L(scene, 2)} color={AMB}>glued: no rolling</Chip>
      <Box x={1360} y={310} center start={wf(scene, 1, 'full')} end={L(scene, 2)} size={72}>carried once around</Box>
      <Box x={1360} y={420} center start={wf(scene, 1, 'three')} end={L(scene, 2)} size={120} color={VIO}>360°</Box>
      <Chip x={1140} y={180} center start={wf(scene, 2, 'two', 1)} color={GRN} size={60}>roll 240°</Chip>
      <Chip x={1600} y={180} center start={wf(scene, 2, 'three')} size={60}>carry 360°</Chip>
      <Eq x={1360} y={330} center tex={T`240^\circ + 360^\circ`} start={wf(scene, 2, 'plus')} end={six} size={72} />
      <Eq x={1360} y={330} center tex={T`240^\circ + 360^\circ = 600^\circ`} start={six} size={72} />
      <ChoiceRow x={960} y={530} w={880} start={L(scene, 2)} greenAt={wf(scene, 3, 'd')} />
      <Chime start={wf(scene, 3, 'd') + 12} />
    </>
  );
};

// ---------- center ----------
const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = scene.lines.map((l) => l.from);
  const k = Ls.filter((x) => f >= x).length - 1;
  if (k <= 0) {
    const s = 110 * ease(f, wf(scene, 0, 'measure'), 70);
    const [bx, by] = cen(TRUE, s);
    return (
      <>
        <Svg>
          <circle cx={TRUE.ox} cy={TRUE.oy} r={200} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="6 18" />
          <Wheels p={TRUE} s={s} names={false} />
          <circle cx={bx} cy={by} r={16} fill={RED} />
        </Svg>
        <Box x={1340} y={360} center start={wf(scene, 0, 'how')} size={72}>How far does the</Box>
        <Box x={1340} y={460} center start={wf(scene, 0, 'center')} size={72} color={RED}>center travel?</Box>
      </>
    );
  }
  if (k === 1) {
    const r = 120;
    const x0 = 460;
    const dist = 2 * Math.PI * r;
    const p = lin(f, wf(scene, 1, 'turns'), wf(scene, 1, 'circumference') + 20);
    const x = x0 + dist * p;
    return (
      <>
        <Svg>
          <line x1={240} y1={640} x2={1680} y2={640} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <line x1={x0} y1={640 - r} x2={x} y2={640 - r} stroke={RED} strokeWidth={10} />
          <Wheel x={x} y={640 - r} r={r} phi={360 * p} />
          <circle cx={x} cy={640 - r} r={14} fill={RED} />
        </Svg>
        <Box x={960} y={230} center size={72}>flat road</Box>
        <Box x={x0 + dist / 2} y={680} center start={wf(scene, 1, 'circumference')} color={RED}>1 circumference = 1 turn</Box>
      </>
    );
  }
  if (k <= 3) {
    const t0 = wf(scene, 3, 'two');
    const s = 360 * lin(f, wf(scene, 3, 'center'), wf(scene, 3, 'turns'));
    const [bx, by] = cen(COINS, s);
    return (
      <>
        <Svg>
          <circle cx={COINS.ox} cy={COINS.oy} r={200} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="6 18" />
          <Wheels p={COINS} s={s} names={false} />
          <circle cx={bx} cy={by} r={14} fill={RED} />
          {f >= wf(scene, 3, 'radius', 1) && <line x1={COINS.ox} y1={COINS.oy} x2={COINS.ox - 200} y2={COINS.oy} stroke={RED} strokeWidth={8} />}
        </Svg>
        <Box x={1360} y={180} center size={64}>warm-up coins</Box>
        <Box x={1360} y={300} center start={wf(scene, 3, 'one')}>each radius = 1</Box>
        <Box x={1360} y={400} center start={t0} color={RED}>center circle radius = 2</Box>
        <Eq x={1360} y={520} center tex={T`4\pi`} start={wf(scene, 3, 'four')} end={wf(scene, 3, 'two', 1)} size={80} />
        <Eq x={1360} y={520} center tex={T`4\pi \div 2\pi = 2`} start={wf(scene, 3, 'two', 1)} size={80} />
        <Chip x={1360} y={680} center start={wf(scene, 3, 'turns')} color={GRN}>2 turns, like before</Chip>
      </>
    );
  }
  if (k <= 7) {
    const orbit = ease(f, wf(scene, 5, 'travels'), 40);
    const [bx, by] = cen(TRUE, 90);
    const C2 = 2 * Math.PI * 200;
    return (
      <>
        <Svg>
          <circle cx={TRUE.ox} cy={TRUE.oy} r={200} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${C2 * orbit} ${C2}`} transform={`rotate(-90 ${TRUE.ox} ${TRUE.oy})`} />
          <Wheels p={TRUE} s={90} arrow={false} names={false} />
          <line x1={TRUE.ox} y1={TRUE.oy} x2={TRUE.ox + 80} y2={TRUE.oy} stroke={AMB} strokeWidth={14} />
          <line x1={TRUE.ox + 80} y1={TRUE.oy} x2={bx} y2={by} stroke={GRN} strokeWidth={14} />
          <circle cx={bx} cy={by} r={14} fill={RED} />
        </Svg>
        <Box x={TRUE.ox + 28} y={420} center size={56} color={INK}>4</Box>
        <Box x={TRUE.ox + 140} y={420} center size={56} color={INK}>6</Box>
        <Eq x={1340} y={115} center tex={T`4 + 6 = 10`} start={wf(scene, 4, 'ten')} size={72} />
        <Eq x={1340} y={220} center tex={T`2\pi \times 10 = 20\pi`} start={wf(scene, 5, 'twenty')} size={72} color={RED} />
        <Eq x={1340} y={325} center tex={T`\text{B's rim: } 12\pi`} start={wf(scene, 6, 'twelve')} />
        <Eq x={1340} y={430} center tex={T`\dfrac{20\pi}{12\pi} = \dfrac{5}{3}`} start={wf(scene, 6, 'five')} size={68} />
        <Eq x={1340} y={645} center tex={T`\dfrac{5}{3} \times 360^\circ`} start={wf(scene, 7, 'five')} end={wf(scene, 7, 'six')} />
        <Eq x={1340} y={645} center tex={T`\dfrac{5}{3} \times 360^\circ = 600^\circ \;\checkmark`} start={wf(scene, 7, 'six')} />
      </>
    );
  }
  // rolling around a box: straight parts and quarter turns
  const W = 440, H = 280, x0 = 300, y0 = 330, R = 90;
  const path = `M ${x0} ${y0 - R} h ${W} a ${R} ${R} 0 0 1 ${R} ${R} v ${H} a ${R} ${R} 0 0 1 ${-R} ${R} h ${-W} a ${R} ${R} 0 0 1 ${-R} ${-R} v ${-H} a ${R} ${R} 0 0 1 ${R} ${-R} z`;
  const p = lin(f, wf(scene, 8, 'path'), scene.frames - 10);
  const wx = x0 + W * Math.min(1, p * 3);
  return (
    <>
      <Svg>
        <rect x={x0} y={y0} width={W} height={H} fill={FIX} stroke={INK} strokeWidth={5} />
        <path d={path} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="6 18" />
        <Wheel x={wx} y={y0 - R} r={R} phi={((W * Math.min(1, p * 3)) / R) * (180 / Math.PI)} />
        <circle cx={wx} cy={y0 - R} r={14} fill={RED} />
      </Svg>
      <Box x={1380} y={340} center start={wf(scene, 8, 'straight')} size={64}>straight parts + curves?</Box>
      <Chip x={1380} y={480} center start={wf(scene, 8, 'box')} color={RED}>follow the center</Chip>
    </>
  );
};

// ---------- traps ----------
const Pick: React.FC<{ letter: string; val: string; start: number; end?: number; strike: number }> = ({ letter, val, start, end, strike }) => {
  const f = useCurrentFrame();
  return (
    <Card x={130} y={330} w={560} start={start} end={end} color={f >= strike ? RED : C.line} size={96}>
      <div style={{ textAlign: 'center', fontWeight: 900, position: 'relative' }}>
        <span style={{ color: VIO }}>{letter}</span> {val}°
        {f >= strike && <div style={{ position: 'absolute', left: 20, top: '48%', height: 12, borderRadius: 6, background: RED, width: 440 * ease(f, strike, 12) }} />}
      </div>
    </Card>
  );
};
const Mk: React.FC<{ y: number; ok: boolean; start: number; end?: number; children: React.ReactNode }> = ({ y, ok, start, end, children }) => (
  <Card x={830} y={y} w={950} start={start} end={end} color={ok ? C.green : RED} size={56}>
    <span style={{ color: ok ? C.green : RED, fontWeight: 900, marginRight: 24 }}>{ok ? '✓' : '✗'}</span>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = scene.lines.map((l) => l.from);
  const [, B, Cc, , , E, H] = Ls;
  return (
    <>
      <Pick letter="A" val="240" start={0} end={B} strike={wf(scene, 0, 'only')} />
      <Mk y={280} ok start={wf(scene, 0, 'rolling')} end={B}>rolling: 240°</Mk>
      <Mk y={460} ok={false} start={wf(scene, 0, 'extra')} end={B}>trip around: left out</Mk>

      <Pick letter="B" val="360" start={B} end={Cc} strike={wf(scene, 1, 'only')} />
      <Mk y={280} ok start={wf(scene, 1, 'trip')} end={Cc}>trip around: 360°</Mk>
      <Mk y={460} ok={false} start={wf(scene, 1, 'rolling')} end={Cc}>rolling along A: left out</Mk>

      <Pick letter="C" val="540" start={Cc} end={E} strike={wf(scene, 2, 'flipped')} />
      <Mk y={280} ok={false} start={wf(scene, 2, 'flipped')} end={Ls[3]}>flipped ratio: 6 over 4</Mk>
      <Mk y={460} ok={false} start={wf(scene, 2, 'forgot')} end={Ls[3]}>trip around: forgotten</Mk>
      {f >= Ls[3] && f < E && (
        <>
          <Eq x={830} y={125} tex={T`6 \div 4 = 1\dfrac{1}{2} \text{ turns}`} start={wf(scene, 3, 'one')} end={Ls[4]} />
          <Box x={830} y={325} size={50}>rim of A: 8π</Box>
          <Bar x={830} y={395} w={480} fill={AMB} start={Ls[3]} />
          <Box x={830} y={490} size={50}>rim of B: 12π</Box>
          <Bar x={830} y={560} w={720} fill={GRN} start={wf(scene, 3, 'rim')} />
          <Box x={1200} y={490} size={50} start={wf(scene, 3, 'longer')} color={EDGE}>longer!</Box>
          <Box x={830} y={160} start={wf(scene, 4, 'less')} color={EDGE}>less than 1 turn!</Box>
          <Chip x={830} y={690} start={wf(scene, 4, 'four')} color={C.green}>✓ 4 over 6</Chip>
          <Chip x={1270} y={690} start={wf(scene, 4, 'six', 1)} color={RED}>✗ 6 over 4</Chip>
        </>
      )}

      <Pick letter="E" val="900" start={E} end={H} strike={wf(scene, 5, 'flips')} />
      <Mk y={240} ok={false} start={wf(scene, 5, 'flips')} end={H}>flipped ratio: 540°</Mk>
      <Mk y={420} ok start={wf(scene, 5, 'trip')} end={H}>then adds the trip: 360°</Mk>
      <Eq x={1300} y={630} center tex={T`540^\circ + 360^\circ = 900^\circ`} start={wf(scene, 5, 'plus')} end={H} />

      <Box x={960} y={200} center start={H} size={76}>Good habit: ask 2 questions</Box>
      <Card x={160} y={400} w={760} start={wf(scene, 6, 'how')} color={GRN} size={64}>
        <div style={{ textAlign: 'center' }}>How much rolling?</div>
      </Card>
      <Card x={1000} y={400} w={760} start={wf(scene, 6, 'how', 1)} color={VIO} size={64}>
        <div style={{ textAlign: 'center' }}>How much carrying?</div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ s?: number }> = ({ s = 0 }) => {
  const [bx, by] = cen(VAR, s);
  return (
    <Svg>
      <circle cx={VAR.ox} cy={VAR.oy} r={VAR.ra + VAR.rb} fill="none" stroke={GRN} strokeWidth={5} strokeDasharray="4 16" />
      <Wheels p={VAR} s={s} names={false} />
      <line x1={VAR.ox} y1={VAR.oy} x2={VAR.ox - VAR.ra} y2={VAR.oy} stroke={INK} strokeWidth={8} />
      {/* a drawn radius would have to turn with the wheel, so it goes once the wheel rolls */}
      {s === 0 && <line x1={bx} y1={by} x2={bx + VAR.rb} y2={by} stroke={EDGE} strokeWidth={8} />}
    </Svg>
  );
};
const VarCard: React.FC<{ s0: number; s1: number; q: number; w?: number; x?: number }> = ({ s0, s1, q, x = 960, w = 800 }) => (
  <>
    <Card x={x} y={200} w={w} start={s0} size={48}>Still wheel: <b>radius 5</b></Card>
    <Card x={x} y={340} w={w} start={s1} size={48}>Rolling wheel: <b>radius 2</b></Card>
    <Card x={x} y={480} w={w} start={q} color={GRN} size={48}>Once around the outside: total turn = ?°</Card>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <VarCard s0={wf(scene, 0, 'five')} s1={wf(scene, 0, 'two')} q={wf(scene, 1, 'once')} />
    <Box x={425} y={VAR.oy + 8} center size={50} start={wf(scene, 0, 'five')}>5</Box>
    <Box x={VAR.ox + 76} y={VAR.oy - 283} size={50} start={wf(scene, 0, 'two')}>2</Box>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <VarCard s0={0} s1={0} q={0} x={800} w={680} />
    <Box x={425} y={VAR.oy + 8} center size={50}>5</Box>
    <Box x={VAR.ox + 76} y={VAR.oy - 283} size={50}>2</Box>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '1690px 480px', transform: 'scale(0.85)' }}>
      <Countdown scene={scene} seconds={5} x={1690} y={480} tick={TICK} />
    </div>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 360 * ease(f, L(scene, 1), L(scene, 3) - 10 - L(scene, 1));
  const one = wf(scene, 3, 'one');
  const L4 = L(scene, 4);
  return (
    <>
      <VarFig s={s} />
      <Box x={425} y={VAR.oy + 8} center size={50}>5</Box>
      {s === 0 && <Box x={VAR.ox + 76} y={VAR.oy - 283} size={50}>2</Box>}
      <Eq x={960} y={115} tex={T`\text{rims: } 10\pi`} start={wf(scene, 0, 'ten')} end={L4} />
      <Eq x={1290} y={115} tex={T`\text{and } 4\pi`} start={wf(scene, 0, 'four')} end={L4} />
      <Eq x={960} y={230} tex={T`\dfrac{10}{4} = 2\dfrac{1}{2} \text{ turns}`} size={56} start={wf(scene, 0, 'two')} end={L4} />
      <Eq x={960} y={390} tex={T`2\dfrac{1}{2} + 1 = 3\dfrac{1}{2} \text{ turns}`} size={56} start={wf(scene, 1, 'three')} end={L4} />
      <Eq x={960} y={555} tex={T`3\dfrac{1}{2} \times 360^\circ`} size={56} start={wf(scene, 2, 'three')} end={one} />
      <Eq x={960} y={555} tex={T`3\dfrac{1}{2} \times 360^\circ = 1260^\circ`} size={56} start={one} end={L4} />
      <Chip x={960} y={740} start={one} end={L4} color={C.green} size={72}>1260° ✓</Chip>
      <Chime start={wf(scene, 3, 'degrees') + 14} />
      <Eq x={960} y={200} tex={T`\text{center circle, radius: } 5 + 2 = 7`} size={56} start={wf(scene, 4, 'seven')} />
      <Eq x={960} y={330} tex={T`2\pi \times 7 = 14\pi`} start={wf(scene, 4, 'fourteen')} />
      <Eq x={960} y={480} tex={T`\dfrac{14\pi}{4\pi} = 3\dfrac{1}{2}`} start={wf(scene, 5, 'three')} />
      <Chip x={960} y={680} start={wf(scene, 5, 'matches')} color={C.green} size={64}>✓ it matches</Chip>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Box x={960} y={150} center size={72}>Once around the OUTSIDE</Box>
    <Card x={260} y={300} w={1400} start={wf(scene, 0, 'rolling')} color={GRN} size={72}>
      <div style={{ textAlign: 'center', fontWeight: 900 }}>rolling + 1 full turn</div>
    </Card>
    <Card x={260} y={540} w={1400} start={wf(scene, 1, 'center\'s')} color={VIO} size={64}>
      <div style={{ textAlign: 'center', fontWeight: 900 }}>center's path ÷ rolling wheel's circumference</div>
    </Card>
    <SignOff start={L(scene, 2)} text="Keep rolling!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  warmup: Warmup,
  roll: Roll,
  carry: Carry,
  center: Center,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Once', <span key="a" style={{ color: RED }}>Around</span>, 'A']}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      <Wheel x={310} y={495} r={95} still />
      <Wheel x={310} y={210} r={190} arrow={false} />
      <text x={310} y={472} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>A</text>
      <text x={310} y={550} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>r = 4</text>
      <text x={310} y={150} textAnchor="middle" fontSize={72} fontWeight={900} fill={INK}>r = 6</text>
      <text x={310} y={340} textAnchor="middle" fontSize={130} fontWeight={900} fill={VIO}>?</text>
    </svg>
  </ThumbFrame>
);
