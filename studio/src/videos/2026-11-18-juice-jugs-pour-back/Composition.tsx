import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Card, ChoiceRow, Chime, ERR, Eq, GRN, MarkIcon, OK, Say, SLUG, Tag, TICK, VIO } from './parts';

export { SLUG };

const JC = '#f5a524'; // juice cell
const WC = '#cfe8fb'; // water cell
const JD = '#c77d06'; // juice text
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const EZ = Easing.bezier(0.33, 0, 0.2, 1);

const CH = ['50%', '55%', '60%', '65%', '70%'];

const Q = (
  <>
    Jug A holds 1 liter of a drink that is 30% juice. Jug B holds 4 liters of a drink that is 70% juice. Ben pours from jug B into jug A until jug A is 50% juice. Then he pours the same amount
    from jug A back into jug B. What percent of the drink in jug B is juice now?
  </>
);
const Q2 = (
  <>
    Jug A holds 1 liter of a drink that is 20% juice. Jug B holds 5 liters of a drink that is 60% juice. Pour from B into A until A is 40% juice, then pour the same amount back. What percent of the
    drink in jug B is juice now?
  </>
);

// ---------- timing helper: frame where a phrase of line i ENDS (char-share estimate; after a pause use WAV gaps) ----------
const wf = (scene: Scene, i: number, phrase: string, end = true) => {
  const t = scene.lines[i].text.replace(/<[^>]*>/g, '');
  const k = t.toLowerCase().indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase not found: ${phrase}`);
  const fr = (k + (end ? phrase.length : 0)) / t.length;
  return at(scene, i, Math.min(0.97, 0.04 + fr * 0.88));
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixc = (a: string, b: string, p: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`;
};
const juiceColor = (pct: number) => mixc('#fdeec9', '#ef9f1c', Math.min(1, pct / 80));

const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, end, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ opacity: o, ...style }}>{children}</div>;
};

/** SVG group that fades in at a and out at b. */
const G: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -10, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.002) return null;
  return <g opacity={o}>{children}</g>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, border, size = 46, children }) => (
  <Card x={x} y={y} w={0} start={start} end={end} color={border} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, padding: '10px 28px' }}>
    {children}
  </Card>
);

const Struck: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `calc(${p * 100}% + 12px)`, background: ERR, borderRadius: 4, transform: 'rotate(-3deg)' }} />
    </div>
  );
};

// ---------- off-scale jugs (blended colour, no cells) ----------
const JugArt: React.FC<{ x: number; y: number; w: number; h: number; pct: number; start: number; end?: number; q?: number; label?: string; labelSize?: number; labelColor?: string }> = ({ x, y, w, h, pct, start, end, q, label, labelSize = 44, labelColor = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const id = `jg${x}${y}${w}`;
  const n1 = w * 0.3;
  const n2 = w * 0.7;
  const top = h * 0.2;
  const qo = q === undefined ? 0 : ease(f, q, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
        <defs>
          <clipPath id={id}>
            <rect x={5} y={top} width={w - 10} height={h - top - 5} rx={w * 0.14} />
          </clipPath>
        </defs>
        <rect x={5} y={top} width={w - 10} height={h - top - 5} rx={w * 0.14} fill="#fff" />
        <g clipPath={`url(#${id})`}>
          <rect x={0} y={top + h * 0.2} width={w} height={h} fill={juiceColor(pct)} />
          <path d={`M0 ${top + h * 0.2} Q ${w * 0.25} ${top + h * 0.15} ${w * 0.5} ${top + h * 0.2} T ${w} ${top + h * 0.2} L ${w} ${top + h * 0.26} L 0 ${top + h * 0.26} Z`} fill="rgba(255,255,255,0.35)" />
          <circle cx={w * 0.3} cy={h * 0.7} r={w * 0.05} fill="rgba(255,255,255,0.4)" />
          <circle cx={w * 0.66} cy={h * 0.58} r={w * 0.04} fill="rgba(255,255,255,0.4)" />
          <circle cx={w * 0.5} cy={h * 0.84} r={w * 0.06} fill="rgba(255,255,255,0.4)" />
        </g>
        <path
          d={`M${n1} ${top} H ${w * 0.14 + 5} Q 5 ${top} 5 ${top + w * 0.14} V ${h - w * 0.14 - 5} Q 5 ${h - 5} ${w * 0.14 + 5} ${h - 5} H ${w - w * 0.14 - 5} Q ${w - 5} ${h - 5} ${w - 5} ${h - w * 0.14 - 5} V ${top + w * 0.14} Q ${w - 5} ${top} ${w - w * 0.14 - 5} ${top} H ${n2}`}
          fill="none"
          stroke="#4a5060"
          strokeWidth={10}
          strokeLinejoin="round"
        />
        <path d={`M${n1} ${top} V 8 Q ${n1} 0 ${n1 + 8} 0 H ${n2 - 8} Q ${n2} 0 ${n2} 8 V ${top}`} fill="#fff" stroke="#4a5060" strokeWidth={10} strokeLinejoin="round" />
        {q !== undefined && (
          <text x={w / 2} y={h * 0.7} textAnchor="middle" fontSize={w * 0.5} fontWeight={900} fill="#fff" stroke="#4a5060" strokeWidth={5} paintOrder="stroke" opacity={qo}>
            ?
          </text>
        )}
      </svg>
      {label && <div style={{ position: 'absolute', left: -40, width: w + 80, top: h + 14, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: labelColor, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

/** A pointer arrow along path d with an arrowhead at (hx, hy) turned ang degrees. */
const Arr: React.FC<{ d: string; hx: number; hy: number; ang: number; start: number; end?: number; color?: string; sw?: number; pulse?: number; cross?: number }> = ({ d, hx, hy, ang, start, end, color = VIO, sw = 12, pulse, cross }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const pu = pulse === undefined ? 0 : ease(f, pulse, 8) * (1 - ease(f, pulse + 10, 16));
  const cr = cross === undefined ? 0 : ease(f, cross, 10);
  return (
    <Stage>
      <g opacity={o} style={{ transformOrigin: `${hx}px ${hy}px` }}>
        <path d={d} fill="none" stroke={color} strokeWidth={sw + pu * 8} strokeLinecap="round" />
        <polygon points="0,0 -42,-24 -42,24" fill={color} transform={`translate(${hx} ${hy}) rotate(${ang}) scale(${1 + pu * 0.3})`} />
        {cr > 0 && (
          <g stroke={ERR} strokeWidth={12} strokeLinecap="round" opacity={cr}>
            <path d={`M${hx - 140} ${hy - 90} l60 60 M${hx - 80} ${hy - 90} l-60 60`} />
          </g>
        )}
      </g>
    </Stage>
  );
};

const Tagbox: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; border?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 44, color = C.ink, border = C.line, center = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 12}px)`, opacity: o, background: C.card, border: `5px solid ${border}`, borderRadius: 18, padding: '2px 24px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

// ---------- scoop strips ----------
const PITCH = 40;
const CELL = 38;
const SP = 46; // strip pitch
const JB = 670; // jug bottom
const JA_X = 90;
const JB_X = 580;
const jugH = (cap: number) => cap * SP + 30;
const sY = (k: number) => JB - 12 - CELL - k * SP;

const Jug: React.FC<{ x: number; cap: number; start?: number; end?: number; name: string }> = ({ x, cap, start = -10, end, name }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: JB - jugH(cap), width: 440, height: jugH(cap), boxSizing: 'border-box', border: '10px solid #4a5060', borderRadius: 34, background: 'rgba(255,255,255,0.75)', opacity: o }} />
      <div style={{ position: 'absolute', left: x, top: JB + 12, fontSize: 42, fontWeight: 900, color: C.ink, opacity: o, whiteSpace: 'nowrap' }}>{name}</div>
    </>
  );
};

type Key = { f: number; x: number; y: number };
const Strip: React.FC<{ keys: Key[]; j0: number; j1?: number; mixAt?: number; start?: number; end?: number; pops?: number[]; scale?: number }> = ({ keys, j0, j1, mixAt = 0, start = -10, end, pops, scale = 1 }) => {
  const f = useCurrentFrame();
  const fs = keys.map((k) => k.f);
  for (let i = 1; i < fs.length; i++) if (fs[i] <= fs[i - 1]) fs[i] = fs[i - 1] + 1;
  const x = interpolate(f, fs, keys.map((k) => k.x), { ...clamp, easing: EZ });
  const y = interpolate(f, fs, keys.map((k) => k.y), { ...clamp, easing: EZ });
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const m = j1 === undefined ? 0 : ease(f, mixAt, 28);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 10 * PITCH, height: CELL, opacity: o, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {range(10).map((i) => {
        let base: string = i < j0 ? JC : WC;
        let sc = 1;
        if (pops && i < j0) {
          const p = ease(f, pops[i], 6);
          base = mixc(WC, JC, p);
          sc = 1 + 0.35 * p * (1 - ease(f, pops[i] + 6, 8));
        }
        const col = j1 === undefined ? base : mixc(base, i < j1 ? JC : WC, m);
        return <div key={i} style={{ position: 'absolute', left: i * PITCH, top: 0, width: CELL, height: CELL, borderRadius: 8, background: col, boxShadow: 'inset 0 0 0 2px rgba(60,80,110,0.2)', transform: `scale(${sc})` }} />;
      })}
    </div>
  );
};
const still = (x: number, y: number): Key[] => [{ f: 0, x, y }];

const Cnt: React.FC<{ x: number; y: number; label: string; color: string; vals: [number, number][]; end?: number; size?: number }> = ({ x, y, label, color, vals, end, size = 42 }) => {
  const f = useCurrentFrame();
  let v = vals[0][1];
  for (const [t, val] of vals) if (f >= t) v = val;
  const o = ease(f, vals[0][0], 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const bump = vals.reduce((a, [t], i) => (i > 0 ? Math.max(a, ease(f, t, 6) * (1 - ease(f, t + 6, 10))) : a), 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, color, opacity: o, whiteSpace: 'nowrap', transform: `scale(${1 + 0.12 * bump})`, transformOrigin: '0 50%' }}>
      {label}: {v}
    </div>
  );
};
const Counters: React.FC<{ x: number; scoops: [number, number][]; juice: [number, number][]; end?: number }> = ({ x, scoops, juice, end }) => (
  <>
    <Cnt x={x} y={728} label="scoops" color={C.ink} vals={scoops} end={end} />
    <Cnt x={x + 240} y={728} label="juice" color={JD} vals={juice} end={end} />
  </>
);

const PX = 1060; // right panel
const Row: React.FC<{ y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ y, start, end, tex, size = 54, color }) => (
  <Eq x={PX} y={y} start={start} end={end} tex={tex} size={size} color={color} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const f = useCurrentFrame();
  const sh = ease(f, t(0.62), 4) * (1 - ease(f, t(0.62) + 14, 4));
  const strike = ease(f, t(0.7), 12);
  return (
    <Bg>
      <JugArt x={140} y={350} w={280} h={330} pct={30} start={-12} label="A: 1 L, 30%" />
      <JugArt x={850} y={290} w={340} h={390} pct={70} start={-12} label="B: 4 L, 70%" q={t(0.62)} />
      <Arr d="M 870 340 Q 640 130 430 330" hx={430} hy={330} ang={139} start={t(0.2)} />
      <Tagbox x={650} y={150} start={t(0.3)} size={50}>? L</Tagbox>
      <Arr d="M 420 600 Q 630 800 850 610" hx={850} hy={610} ang={-32} start={t(0.38)} />
      <Tagbox x={635} y={742} start={t(0.46)} size={46}>same ? L</Tagbox>
      <div style={{ position: 'absolute', left: 1330, top: 360, transform: `translateX(${Math.sin(f * 1.8) * 14 * sh}px)` }}>
        <Card x={0} y={0} w={0} start={t(0.42)} color={ERR} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: 130, fontWeight: 900, color: ERR, padding: '14px 36px' }}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            60%?
            <span style={{ position: 'absolute', left: -12, top: '52%', height: 12, width: `calc(${strike * 100}% + 24px)`, background: ERR, borderRadius: 6, transform: 'rotate(-6deg)' }} />
          </span>
        </Card>
      </div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '20px 34px' }}>
      Jug A holds <Mark on={at(scene, 0, 0.3)}>1 liter</Mark> of a drink that is <Mark on={at(scene, 0, 0.55)}>30% juice</Mark>. Jug B holds <Mark on={at(scene, 1, 0.25)}>4 liters</Mark> of a drink that is{' '}
      <Mark on={at(scene, 1, 0.6)}>70% juice</Mark>. Ben pours from jug B into jug A <Mark on={at(scene, 2, 0.45)}>until jug A is 50% juice</Mark>. Then he pours{' '}
      <Mark on={at(scene, 3, 0.2)}>the same amount from jug A back into jug B</Mark>. <Mark on={at(scene, 4, 0.1)}>What percent of the drink in jug B is juice now?</Mark>
    </Card>
    <ChoiceRow x={330} y={450} items={CH} size={50} start={() => 4} pulse={(i) => (i === 2 ? at(scene, 4, 0.86) : -999)} />
    <JugArt x={160} y={590} w={150} h={170} pct={30} start={at(scene, 0, 0.1)} label="A" labelSize={40} />
    <JugArt x={800} y={560} w={190} h={200} pct={70} start={at(scene, 1, 0.1)} label="B" labelSize={40} />
    <Arr d="M 780 620 Q 560 520 340 610" hx={340} hy={610} ang={158} start={at(scene, 2, 0.3)} pulse={at(scene, 2, 0.5)} sw={10} />
    <Tagbox x={560} y={612} start={at(scene, 2, 0.4)} size={40}>? L</Tagbox>
    <Arr d="M 340 720 Q 560 800 780 720" hx={780} hy={720} ang={-12} start={at(scene, 3, 0.3)} pulse={at(scene, 3, 0.5)} sw={10} />
    <Tagbox x={560} y={770} start={at(scene, 3, 0.4)} size={40}>same ? L</Tagbox>
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, at(scene, 1, 0.12), 14);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={-10} style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
      <ChoiceRow x={470} y={375} items={CH} size={42} start={() => -10} />
      <JugArt x={130} y={520} w={170} h={200} pct={30} start={-10} label="A: 1 L, 30%" labelSize={36} />
      <JugArt x={760} y={490} w={210} h={230} pct={70} start={-10} label="B: 4 L, 70%" labelSize={36} />
      <Arr d="M 740 570 Q 540 480 330 560" hx={330} hy={560} ang={160} start={-10} sw={10} />
      <Arr d="M 330 660 Q 540 740 740 660" hx={740} hy={660} ang={-14} start={-10} sw={10} />
      <div style={{ position: 'absolute', left: 540, top: 485, transform: `translate(-50%, 0) scale(${1 + 0.18 * g})`, background: C.card, border: `${5 + 3 * g}px solid ${g > 0.05 ? VIO : C.line}`, borderRadius: 18, padding: '2px 24px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>? L</div>
      <Tagbox x={540} y={745} start={-10} size={40}>same ? L</Tagbox>
      <Say x={1080} y={562} start={at(scene, 1, 0.3)} size={46} color={VIO} weight={900}>how much? not told</Say>
      <Chip x={1080} y={472} start={at(scene, 1, 0.78)} color="#fff" border={OK} size={44}>
        <span style={{ color: OK }}>clue: A ends at 50%</span>
      </Chip>
      <Chip x={1080} y={645} start={at(scene, 2, 0.05)} color={VIO} border={VIO} size={44}>1. find the pour</Chip>
      <Chip x={1080} y={745} start={at(scene, 2, 0.42)} color={VIO} border={VIO} size={44}>2. follow it back into B</Chip>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1100} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>{Q}</Card>
    <ChoiceRow x={120} y={660} items={CH} size={46} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-scoops ----------
const Sol1Scoops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, wf(scene, 0, 'One scoop'), 14);
  const aStart = wf(scene, 1, 'Jug A is');
  const popStart = wf(scene, 1, 'Thirty percent of ten is', false);
  const pops = [0, 1, 2].map((i) => wf(scene, 1, 'is three juice', false) + i * 12 - 6);
  const bStart = wf(scene, 2, 'Jug B is');
  return (
    <Bg>
      <Jug x={JA_X} cap={2} start={at(scene, 0, 0.6)} name="jug A" />
      <Jug x={JB_X} cap={4} start={at(scene, 0, 0.6)} name="jug B" />
      {/* L0: one scoop */}
      <div style={{ position: 'absolute', left: PX + 10, top: 200, width: 150, height: 150, borderRadius: 24, background: JC, boxShadow: 'inset 0 0 0 4px rgba(60,80,110,0.2)', opacity: p * (1 - ease(f, at(scene, 1, 0), 8)), transform: `scale(${0.4 + 0.6 * p})`, transformOrigin: '0 0' }} />
      <Eq x={PX} y={400} start={wf(scene, 0, 'a tenth', false)} end={at(scene, 1, 0)} tex={'1 \\text{ scoop} = \\dfrac{1}{10} \\text{ liter}'} size={54} />
      {/* L1 */}
      <Strip keys={still(JA_X + 20, sY(0))} j0={3} pops={pops} start={aStart} />
      <Row y={190} start={popStart} tex={'30\\% \\text{ of } 10 = 3'} />
      <Counters x={JA_X} scoops={[[aStart + 6, 10]]} juice={[[pops[0], 3]]} />
      {/* L2 */}
      {range(4).map((k) => (
        <Strip key={k} keys={still(JB_X + 20, sY(k))} j0={7} start={bStart + k * 6} />
      ))}
      <Row y={310} start={wf(scene, 2, 'Seventy percent of forty', false)} tex={'70\\% \\text{ of } 40 = 28'} />
      <Counters x={JB_X} scoops={[[bStart + 6, 40]]} juice={[[wf(scene, 2, 'is twenty-eight', false), 28]]} />
    </Bg>
  );
};

// ---------- sol1-pour ----------
const Sol1Pour: SceneComponent = ({ scene }) => {
  const lift = at(scene, 0, 0.66);
  const slide = wf(scene, 1, 'So seven juice scoops', false);
  const mixAt = wf(scene, 2, 'with three plus seven', false);
  const moving: Key[] = [
    { f: 0, x: JB_X + 20, y: sY(3) },
    { f: lift, x: JB_X + 20, y: sY(3) },
    { f: lift + 20, x: JB_X + 20, y: 410 },
    { f: slide, x: JB_X + 20, y: 410 },
    { f: slide + 26, x: JA_X + 20, y: 410 },
    { f: slide + 52, x: JA_X + 20, y: sY(1) },
  ];
  const g = at(scene, 4, 0.1);
  return (
    <Bg>
      <Jug x={JA_X} cap={2} name="jug A" />
      <Jug x={JB_X} cap={4} name="jug B" />
      <Strip keys={still(JA_X + 20, sY(0))} j0={3} j1={5} mixAt={mixAt} />
      {range(3).map((k) => (
        <Strip key={k} keys={still(JB_X + 20, sY(k))} j0={7} />
      ))}
      <Strip keys={moving} j0={7} j1={5} mixAt={mixAt} />
      <Counters x={JA_X} scoops={[[-10, 10], [wf(scene, 2, 'Jug A now has twenty', false), 20]]} juice={[[-10, 3], [wf(scene, 2, 'ten juice scoops', false) - 6, 10]]} />
      <Counters x={JB_X} scoops={[[-10, 40]]} juice={[[-10, 28]]} end={slide + 4} />
      <Chip x={90} y={175} start={wf(scene, 0, "Let's try", false)} end={at(scene, 3, 0.55)} color="#fff" border={VIO} size={44}>
        <span style={{ color: VIO }}>guess: pour 10 scoops = 1 L</span>
      </Chip>
      <Chip x={90} y={175} start={at(scene, 3, 0.55)} color="#fff" border={OK} size={44}>
        <span style={{ color: OK }}>pour = 1 L</span>
      </Chip>
      <Row y={190} start={wf(scene, 1, 'Seventy percent of ten', false)} tex={'70\\% \\text{ of } 10 = 7'} />
      <Row y={300} start={wf(scene, 2, 'three plus seven', false)} tex={'3 + 7 = 10'} />
      <Row y={420} start={wf(scene, 3, 'Ten out of twenty', false)} tex={'\\dfrac{10}{20} = \\dfrac{1}{2} = 50\\%'} color={OK} size={58} />
      <Fade start={at(scene, 3, 0.7)} style={{ position: 'absolute', left: PX + 520, top: 440 }}>
        <MarkIcon ok size={64} start={at(scene, 3, 0.7)} />
      </Fade>
      {/* gauge */}
      <Fade start={g} style={{ position: 'absolute', left: PX, top: 590, display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 900 }}>
        <svg width={56} height={70} viewBox="0 0 56 70"><path d="M28 6 V50 M10 34 L28 56 L46 34" stroke={ERR} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        pour less: under 50%
      </Fade>
      <Fade start={at(scene, 4, 0.55)} style={{ position: 'absolute', left: PX, top: 690, display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 900 }}>
        <svg width={56} height={70} viewBox="0 0 56 70"><path d="M28 64 V20 M10 36 L28 14 L46 36" stroke={OK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        pour more: over 50%
      </Fade>
    </Bg>
  );
};

// ---------- sol1-back ----------
const ChoiceLit: React.FC<{ x: number; y: number; start: number; lit: number; litAt: number; size?: number }> = ({ x, y, start, lit, litAt, size = 36 }) => {
  const f = useCurrentFrame();
  const g = ease(f, litAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const on = i === lit ? g : 0;
        return (
          <div key={i} style={{ background: on > 0.5 ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${on > 0.5 ? OK : 'transparent'}`, borderRadius: 16, padding: '8px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Badge2: React.FC<{ x: number; y: number; start: number; h?: number; w?: number; children: React.ReactNode; fs?: number }> = ({ x, y, start, h = 190, w = 520, fs = 90, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

const Sol1Back: SceneComponent = ({ scene }) => {
  const go = wf(scene, 2, 'come back', false);
  const comeBack: Key[] = [
    { f: 0, x: JA_X + 20, y: sY(1) },
    { f: go - 14, x: JA_X + 20, y: sY(1) },
    { f: go + 10, x: JA_X + 20, y: 400 },
    { f: go + 38, x: JB_X + 20, y: 400 },
    { f: go + 64, x: JB_X + 20, y: sY(3) },
  ];
  const e5 = at(scene, 5, 0.94);
  return (
    <Bg>
      <Jug x={JA_X} cap={2} name="jug A" />
      <Jug x={JB_X} cap={4} name="jug B" />
      <Strip keys={still(JA_X + 20, sY(0))} j0={5} />
      <Strip keys={comeBack} j0={5} />
      {range(3).map((k) => (
        <Strip key={k} keys={still(JB_X + 20, sY(k))} j0={7} />
      ))}
      <Counters x={JB_X} scoops={[[-10, 40], [wf(scene, 0, 'leaves thirty', false), 30], [wf(scene, 3, 'back to forty', true), 40]]} juice={[[-10, 28], [wf(scene, 1, 'leaves twenty-one', false), 21], [wf(scene, 3, 'twenty-six juice', false), 26]]} />
      <Fade start={go + 6} end={go + 70} style={{ position: 'absolute', left: JA_X + 40, top: 300, fontSize: 42, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>
        evenly mixed, half juice: 5
      </Fade>
      <Row y={170} start={wf(scene, 0, 'Forty minus ten', false)} tex={'40 - 10 = 30 \\text{ scoops}'} size={52} />
      <Row y={245} start={wf(scene, 1, 'Twenty-eight minus seven', false)} tex={'28 - 7 = 21 \\text{ juice}'} size={52} />
      <Row y={320} start={wf(scene, 3, 'twenty-one plus five', false)} tex={'21 + 5 = 26 \\text{ juice}'} size={52} />
      <Row y={395} start={wf(scene, 4, 'twenty-six over forty', true)} tex={'\\dfrac{26}{40} = \\dfrac{13}{20}'} size={56} />
      <Tag x={PX + 420} y={430} start={wf(scene, 4, 'Halve', false)} size={36}>÷ 2 top and bottom</Tag>
      <Row y={575} start={wf(scene, 4, 'Times five', false)} tex={'\\dfrac{13}{20} = \\dfrac{65}{100}'} size={56} />
      <Tag x={PX + 420} y={610} start={wf(scene, 4, 'Times five', false)} size={36}>× 5 top and bottom</Tag>
      <ChoiceLit x={985} y={770} start={at(scene, 5, 0.1)} lit={3} litAt={e5} size={40} />
      <Confetti x={500} y={290} start={e5} seed={3} />
      <Badge2 x={500} y={290} start={e5}>65% · D</Badge2>
      <Chime at={e5} />
    </Bg>
  );
};

// ---------- seesaw ----------
const BY = 400; // beam top
const MX = (p: number) => 520 + (p - 30) * 22; // main map: 30 -> 520, 50 -> 960, 70 -> 1400
type Bx = { cx: number; w: number; h?: number; text: string; text2?: string; swap?: number; at: number; end?: number; fill: string };
type Tk = { x: number; label?: string; at: number };
type Br = { x1: number; x2: number; y: number; label?: string; at: number; end?: number; color?: string; cut?: number[]; cutAt?: number; labelDx?: number; labelSize?: number };
const Seesaw: React.FC<{ a: number; b?: number; xl?: number; xr?: number; px: number; tilt: number; pivot?: string; ticks?: Tk[]; boxes?: Bx[]; braces?: Br[]; pivotAt?: number }> = ({ a, b, xl = 300, xr = 1620, px, tilt, pivot, ticks = [], boxes = [], braces = [], pivotAt }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <G a={a} b={b}>
        <g transform={`rotate(${tilt} ${px} ${BY + 10})`}>
          <rect x={xl} y={BY} width={xr - xl} height={20} rx={10} fill={VIO} />
          {ticks.map((t, i) => (
            <line key={i} x1={t.x} x2={t.x} y1={BY + 20} y2={BY + 44} stroke={VIO} strokeWidth={6} opacity={ease(f, t.at, 10)} />
          ))}
          {boxes.map((bx, i) => {
            const h = bx.h ?? 110;
            const o = ease(f, bx.at, 12) * (bx.end === undefined ? 1 : 1 - ease(f, bx.end, 10));
            const sw = bx.swap === undefined ? 0 : ease(f, bx.swap, 10);
            return (
              <g key={i} opacity={o} transform={`translate(0 ${(1 - o) * -14})`}>
                <rect x={bx.cx - bx.w / 2} y={BY - 10 - h} width={bx.w} height={h} rx={22} fill={bx.fill} stroke="#4a5060" strokeWidth={5} />
                <text x={bx.cx} y={BY - 10 - h / 2 + 15} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.ink} opacity={1 - sw}>
                  {bx.text}
                </text>
                {bx.text2 && (
                  <text x={bx.cx} y={BY - 10 - h / 2 + 15} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.ink} opacity={sw}>
                    {bx.text2}
                  </text>
                )}
              </g>
            );
          })}
        </g>
        <polygon points={`${px},${BY + 26} ${px - 64},${BY + 130} ${px + 64},${BY + 130}`} fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
        {pivot && (
          <text x={px} y={BY + 112} textAnchor="middle" fontSize={50} fontWeight={900} fill={VIO} opacity={pivotAt === undefined ? 1 : ease(f, pivotAt, 10)}>
            {pivot}
          </text>
        )}
        {ticks.map((t, i) =>
          t.label ? (
            <text key={i} x={t.x} y={BY + 190} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink} opacity={ease(f, t.at, 10)}>
              {t.label}
            </text>
          ) : null,
        )}
        {braces.map((br, i) => {
          const o = ease(f, br.at, 12) * (br.end === undefined ? 1 : 1 - ease(f, br.end, 10));
          const c = br.color ?? C.muted;
          const cut = br.cutAt === undefined ? 0 : ease(f, br.cutAt, 12);
          return (
            <g key={i} opacity={o}>
              <path d={`M${br.x1} ${br.y - 16} V ${br.y} H ${br.x2} V ${br.y - 16}`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              {(br.cut ?? []).map((cx, j) => (
                <path key={j} d={`M${cx} ${br.y - 16} V ${br.y + 16}`} stroke={c} strokeWidth={7} strokeLinecap="round" opacity={cut} />
              ))}
              {br.label && (
                <text x={(br.x1 + br.x2) / 2 + (br.labelDx ?? 0)} y={br.y + 54} textAnchor="middle" fontSize={br.labelSize ?? 48} fontWeight={900} fill={br.color ?? C.ink}>
                  {br.label}
                </text>
              )}
            </g>
          );
        })}
      </G>
    </Stage>
  );
};

const FILL_A = '#f9dca0';
const FILL_B = '#f2a93b';

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // L1 demo: the pivot slides toward the big box
  const p1 = interpolate(f, [wf(scene, 1, 'sits closer', false), wf(scene, 1, 'sits closer', true) + 24], [960, 740], { ...clamp, easing: EZ });
  const tilt1 = -(((4 * p1 - 2960) / 880) * 4);
  // L2-L3: equal distances, pour unknown then 1 L
  const level = wf(scene, 3, 'so Ben pours', false);
  const tilt23 = 3 * (1 - ease(f, level, 18));
  // L4-L7: pour back
  const slide = wf(scene, 6, 'Three liters sit', false);
  const p4 = interpolate(f, [slide, slide + 40], [960, 1290], { ...clamp, easing: EZ });
  const tilt4 = (4 * (1290 - p4)) / 330;
  const e5 = c(5, 0);
  const e6 = c(6, 0);
  const e7 = c(7, 0);
  return (
    <Bg>
      {/* L0 */}
      <Seesaw a={c(0, 0.05)} b={c(1, 0)} px={960} tilt={-4} pivot="?" />
      <Say x={960} y={640} center start={wf(scene, 0, 'balance point', false)} end={c(1, 0)} size={52} color={VIO} weight={900}>balance point</Say>
      {/* L1 demo */}
      <Seesaw
        a={c(1, 0.02)}
        b={c(2, 0)}
        px={p1}
        tilt={tilt1}
        boxes={[
          { cx: 520, w: 200, h: 130, text: '3×', at: wf(scene, 1, 'more liters', false), fill: FILL_B },
          { cx: 1400, w: 130, h: 90, text: '1×', at: wf(scene, 1, 'more liters', false), fill: FILL_B },
        ]}
        braces={[
          { x1: 520, x2: 740, y: BY + 250, label: '1 part', labelSize: 40, at: wf(scene, 1, 'one third', false), color: VIO },
          { x1: 740, x2: 1400, y: BY + 250, label: '3 parts', labelSize: 40, at: wf(scene, 1, 'one third', false), color: C.muted, cut: [960, 1180], cutAt: wf(scene, 1, 'the distance', false) },
        ]}
      />
      <Say x={630} y={BY + 320} center start={wf(scene, 1, 'one third', false)} end={c(2, 0)} size={44} color={VIO} weight={900}>3× the liters sits 1 part away</Say>
      {/* L2-L3 first pour */}
      <Seesaw
        a={c(2, 0.02)}
        b={c(4, 0)}
        px={960}
        tilt={tilt23}
        ticks={[
          { x: 960, label: '50', at: wf(scene, 2, 'fifty', false) },
          { x: 520, label: '30', at: wf(scene, 2, 'twenty above', false) + 4 },
          { x: 1400, label: '70', at: wf(scene, 2, 'twenty below', false) + 4 },
        ]}
        boxes={[
          { cx: 520, w: 230, text: 'jug A', text2: 'A: 1 L', swap: wf(scene, 3, 'Jug A had', false), at: wf(scene, 2, 'twenty above', false), fill: FILL_A },
          { cx: 1400, w: 330, text: 'poured: ? L', text2: 'poured: 1 L', swap: level, at: wf(scene, 2, 'twenty below', false), fill: FILL_B },
        ]}
        braces={[
          { x1: 520, x2: 960, y: BY + 250, label: '20', at: wf(scene, 2, 'twenty above', true), color: VIO },
          { x1: 960, x2: 1400, y: BY + 250, label: '20', at: wf(scene, 2, 'twenty below', true), color: VIO },
        ]}
      />
      {/* L4-L7 pour back */}
      <Seesaw
        a={c(4, 0.02)}
        px={p4}
        tilt={tilt4}
        pivot={f >= slide + 34 ? '65' : '?'}
        ticks={[
          { x: 960, label: '50', at: c(4, 0.1) },
          { x: 1400, label: '70', at: c(4, 0.1) },
          { x: 1070, at: wf(scene, 5, 'four parts', false) },
          { x: 1180, at: wf(scene, 5, 'four parts', false) },
          { x: 1290, at: wf(scene, 5, 'four parts', false) },
        ]}
        boxes={[
          { cx: 960, w: 230, text: 'back: 1 L', at: wf(scene, 4, 'One liter at fifty', false) - 20, fill: FILL_A },
          { cx: 1400, w: 330, h: 130, text: 'B: 3 L', at: wf(scene, 4, 'three liters', false), fill: FILL_B },
        ]}
        braces={[
          { x1: 960, x2: 1400, y: BY + 250, label: '20', at: wf(scene, 5, 'The gap', false), end: wf(scene, 5, 'four parts', false), color: VIO },
          { x1: 960, x2: 1400, y: BY + 250, at: wf(scene, 5, 'four parts', false), end: e6, color: VIO, cut: [1070, 1180, 1290], cutAt: wf(scene, 5, 'four parts', false) },
          { x1: 960, x2: 1290, y: BY + 250, label: '3 parts', at: slide + 30, color: VIO, labelSize: 44 },
          { x1: 1290, x2: 1400, y: BY + 250, label: '1 part = 5', at: slide + 12, color: VIO, labelSize: 44, labelDx: 20 },
        ]}
      />
      {/* "5" over each part */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
        {[1015, 1125, 1235, 1345].map((x, i) => (
          <text key={i} x={x} y={BY + 304} textAnchor="middle" fontSize={44} fontWeight={900} fill={VIO} opacity={ease(f, wf(scene, 5, 'parts of five', false) + i * 3, 10) * (1 - ease(f, e6, 10))}>
            5
          </text>
        ))}
      </svg>
      <Eq x={1250} y={170} start={wf(scene, 4, 'four minus one', false)} end={e7} tex={'4 - 1 = 3'} size={54} />
      <Eq x={150} y={170} start={wf(scene, 5, 'Three liters plus one', false)} end={e7} tex={'3 + 1 = 4'} size={54} />
      <Eq x={150} y={250} start={wf(scene, 5, 'four parts of five', false) - 20} end={e7} tex={'20 \\div 4 = 5'} size={54} />
      <Eq x={150} y={650} start={wf(scene, 6, 'Seventy minus five', false)} tex={'70 - 5 = 65'} size={58} />
      <Confetti x={520} y={190} start={wf(scene, 7, 'same answer', true)} seed={11} />
      <Badge2 x={520} y={190} start={wf(scene, 7, 'same answer', true)} h={140} w={760} fs={64}>Same answer! 65%</Badge2>
      <Chip x={280} y={750} start={wf(scene, 8, 'When would you pick', false)} color="#fff" border={VIO} size={40}>
        <span style={{ color: VIO }}>pick it when two drinks mix and you know both percents</span>
      </Chip>
    </Bg>
  );
};

// ---------- traps ----------
const MiniStrips: React.FC<{ x: number; y: number; rows: number[]; start: number; end?: number; pitch?: number }> = ({ x, y, rows, start, end, pitch = 18 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {rows.map((j, r) => (
        <div key={r} style={{ display: 'flex', gap: 2, marginBottom: 3 }}>
          {range(10).map((i) => (
            <div key={i} style={{ width: pitch - 2, height: pitch - 2, borderRadius: 4, background: i < j ? JC : WC, boxShadow: 'inset 0 0 0 1px rgba(60,80,110,0.25)' }} />
          ))}
        </div>
      ))}
    </div>
  );
};

const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; chip: string; children?: React.ReactNode }> = ({ x, y, w, h, start, chip, children }) => (
  <Card x={x} y={y} w={w} start={start} color={ERR} style={{ padding: 0, height: h }}>
    <div style={{ position: 'absolute', left: 22, top: 16, background: ERR, color: '#fff', borderRadius: 18, padding: '2px 24px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>{chip}</div>
    {children}
  </Card>
);

const Cross: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 30 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <Stage>
      <g stroke={ERR} strokeWidth={12} strokeLinecap="round" opacity={o}>
        <path d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`} />
      </g>
    </Stage>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const strikeA = wf(scene, 3, 'sixty percent', true);
  return (
    <Bg>
      {/* C: the big one, left */}
      <TCard x={70} y={150} w={920} h={690} start={c(2, 0.3)} chip="C  60%" />
      <Say x={110} y={262} start={c(2, 0.62)} size={40} color={C.muted} weight={800}>way 1</Say>
      <MiniStrips x={110} y={322} rows={[3]} start={wf(scene, 2, 'one way in', false) + 6} pitch={40} />
      <Say x={540} y={316} start={wf(scene, 2, 'old thirty', false)} size={44} color={ERR} weight={900}>old 30%</Say>
      <Fade start={wf(scene, 3, 'three juice scoops', false)} style={{ position: 'absolute', left: 110, top: 410 }}>
        <Struck start={strikeA}><Tex tex={'21 + 3 = 24'} size={52} /></Struck>
      </Fade>
      <Fade start={wf(scene, 3, 'twenty-four out of forty', false)} style={{ position: 'absolute', left: 560, top: 390 }}>
        <Struck start={strikeA}><Tex tex={'\\dfrac{24}{40} = 60\\%'} size={52} /></Struck>
      </Fade>
      <Fade start={wf(scene, 3, 'jug A was', false)} style={{ position: 'absolute', left: 110, top: 520, fontSize: 44, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>
        A was 50% by then
      </Fade>
      <Fade start={c(4, 0)} style={{ position: 'absolute', left: 110, top: 596, width: 800, height: 4, background: C.line }} />
      <Say x={110} y={612} start={c(4, 0.05)} size={40} color={C.muted} weight={800}>way 2</Say>
      <Fade start={wf(scene, 4, 'average', false)} style={{ position: 'absolute', left: 110, top: 670 }}>
        <Struck start={wf(scene, 4, 'You get sixty', true)}><Tex tex={'\\dfrac{70 + 50}{2} = 60'} size={52} /></Struck>
      </Fade>
      <Fade start={wf(scene, 4, 'like three', false) - 30} style={{ position: 'absolute', left: 600, top: 680, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 120, height: 100, borderRadius: 18, background: FILL_B, border: '5px solid #4a5060', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>3 L</div>
        <div style={{ fontSize: 80, fontWeight: 900, color: ERR, lineHeight: 1 }}>≠</div>
        <div style={{ width: 120, height: 100, borderRadius: 18, background: FILL_A, border: '5px solid #4a5060', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>1 L</div>
      </Fade>
      {/* E */}
      <TCard x={1020} y={150} w={830} h={210} start={c(0, 0.05)} chip="E  70%" />
      <MiniStrips x={1060} y={250} rows={[7, 7, 7, 7]} start={wf(scene, 0, 'starting mix', false) - 30} />
      <Say x={1300} y={176} start={wf(scene, 0, 'starting mix', false)} size={38} color={C.ink} weight={800}>jug B at the start</Say>
      <Arr d="M 1330 268 L 1690 268" hx={1730} hy={268} ang={0} start={wf(scene, 0, 'forgets', false)} color={C.muted} sw={8} />
      <Cross x={1530} y={268} start={wf(scene, 0, 'came back', false) - 10} />
      <Say x={1330} y={302} start={wf(scene, 0, 'forgets', false)} size={34} color={ERR} weight={800}>forgot the liter back</Say>
      {/* A */}
      <TCard x={1020} y={380} w={830} h={210} start={c(1, 0.05)} chip="A  50%" />
      <MiniStrips x={1060} y={480} rows={[5, 5]} start={wf(scene, 1, 'jug A after', false) - 20} />
      <Say x={1270} y={484} start={wf(scene, 1, 'jug A after', false)} size={42} color={C.ink} weight={900}>A, not B</Say>
      {/* B */}
      <TCard x={1020} y={610} w={830} h={230} start={c(5, 0.05)} chip="B  55%" />
      <Fade start={wf(scene, 5, 'flips', false) - 20} style={{ position: 'absolute', left: 1300, top: 676, width: 500 }}>
        <div style={{ position: 'relative', height: 80 }}>
          <div style={{ position: 'absolute', left: 0, top: 6, width: 500, height: 10, background: C.muted, borderRadius: 5 }} />
          {[[0, '50'], [496, '70']].map(([x, l]) => (
            <div key={l as string}>
              <div style={{ position: 'absolute', left: (x as number) + 2, top: -8, width: 6, height: 38, background: C.muted }} />
              <div style={{ position: 'absolute', left: (x as number) - 12, top: 30, fontSize: 38, fontWeight: 900 }}>{l}</div>
            </div>
          ))}
          <div style={{ position: 'absolute', left: 125 - 3, top: -20, width: 8, height: 50, background: VIO }} />
          <div style={{ position: 'absolute', left: 125 - 20, top: 30, fontSize: 38, fontWeight: 900, color: VIO }}>55</div>
        </div>
      </Fade>
      <Fade start={wf(scene, 5, 'three parts', false)} style={{ position: 'absolute', left: 1430, top: 626, fontSize: 34, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>
        3 parts ← wrong side
      </Fade>
      <Cross x={1425} y={686} r={16} start={wf(scene, 5, 'Seventy minus fifteen', false)} />
    </Bg>
  );
};

// ---------- variant ----------
const VariantFig: React.FC<{ s: number[]; x?: number; y?: number; scale?: number }> = ({ s, x = 0, y = 0, scale = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 1920, height: 800, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
    <JugArt x={200} y={250} w={280} h={330} pct={20} start={s[0]} label="A: 1 L, 20%" />
    <JugArt x={900} y={190} w={340} h={390} pct={60} start={s[1]} label="B: 5 L, 60%" />
    <Arr d="M 880 250 Q 670 60 460 230" hx={460} hy={230} ang={140} start={s[2]} />
    <Tagbox x={680} y={60} start={s[2]} size={50}>? L</Tagbox>
    <Tagbox x={1520} y={260} start={s[2] + 4} size={50} color={VIO} border={VIO}>A: 40%</Tagbox>
    <Arr d="M 460 520 Q 670 700 880 520" hx={880} hy={520} ang={-30} start={s[3]} />
    <Tagbox x={670} y={640} start={s[3]} size={46}>same ? L</Tagbox>
    <Tagbox x={1520} y={400} start={s[3] + 6} size={50}>B now: ?%</Tagbox>
  </div>
);

const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={1560} y={150} center start={at(scene, 0, 0.02)} size={64} color={GRN}>Your turn!</Tag>
    <VariantFig y={110} s={[at(scene, 0, 0.35), at(scene, 1, 0.1), at(scene, 1, 0.6), at(scene, 2, 0.25)]} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1100} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>{Q2}</Card>
    <VariantFig x={0} y={365} scale={0.7} s={[-10, -10, -10, -10]} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const MV = (p: number) => 960 + (p - 40) * 20; // variant map: 20 -> 560, 40 -> 960, 60 -> 1360
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const level = wf(scene, 0, 'one liter', false) - 20;
  const tilt = 3 * (1 - ease(f, level, 18));
  const send = wf(scene, 2, 'ten scoops', false) + 10;
  const sendBack = wf(scene, 4, 'coming back', false);
  const trip: Key[] = [
    { f: 0, x: JB_X + 20, y: sY(4) },
    { f: send, x: JB_X + 20, y: sY(4) },
    { f: send + 20, x: JB_X + 20, y: 340 },
    { f: send + 44, x: JA_X + 20, y: 340 },
    { f: send + 70, x: JA_X + 20, y: sY(1) },
    { f: sendBack, x: JA_X + 20, y: sY(1) },
    { f: sendBack + 20, x: JA_X + 20, y: 340 },
    { f: sendBack + 44, x: JB_X + 20, y: 340 },
    { f: sendBack + 70, x: JB_X + 20, y: sY(4) },
  ];
  const e5 = c(5, 0.94);
  const a2 = c(1, 0);
  const mixA = c(4, 0.02);
  return (
    <Bg>
      {/* L0: seesaw */}
      <Seesaw
        a={c(0, 0.03)}
        b={a2}
        xl={400}
        xr={1520}
        px={960}
        tilt={tilt}
        ticks={[
          { x: MV(40), label: '40', at: wf(scene, 0, 'Forty percent', false) },
          { x: MV(20), label: '20', at: wf(scene, 0, 'twenty above', false) + 4 },
          { x: MV(60), label: '60', at: wf(scene, 0, 'twenty below', false) + 4 },
        ]}
        boxes={[
          { cx: MV(20), w: 230, text: 'jug A', at: wf(scene, 0, 'twenty above', false), fill: FILL_A },
          { cx: MV(60), w: 330, text: 'poured: ? L', text2: 'poured: 1 L', swap: level + 6, at: wf(scene, 0, 'twenty below', false), fill: FILL_B },
        ]}
        braces={[
          { x1: MV(20), x2: MV(40), y: BY + 250, label: '20', at: wf(scene, 0, 'twenty above', true), color: VIO },
          { x1: MV(40), x2: MV(60), y: BY + 250, label: '20', at: wf(scene, 0, 'twenty below', true), color: VIO },
        ]}
      />
      {/* L1+: strips */}
      <Jug x={JA_X} cap={2} start={a2} name="jug A" />
      <Jug x={JB_X} cap={5} start={a2} name="jug B" />
      <Strip keys={still(JA_X + 20, sY(0))} j0={2} j1={4} mixAt={mixA} start={a2} />
      {range(4).map((k) => (
        <Strip key={k} keys={still(JB_X + 20, sY(k))} j0={6} start={a2 + k * 5} />
      ))}
      <Strip keys={trip} j0={6} j1={4} mixAt={mixA} start={a2 + 20} />
      <Fade start={mixA} style={{ position: 'absolute', left: JA_X, top: JB - 300 + 120, width: 440, fontSize: 46, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>
        A is at 40%
      </Fade>
      <Counters x={JB_X} scoops={[[wf(scene, 1, 'starts with fifty', false), 50], [wf(scene, 3, 'forty scoops', false), 40], [sendBack + 70, 50]]} juice={[[wf(scene, 1, 'is thirty', false), 30], [wf(scene, 3, 'twenty-four juice', false), 24], [wf(scene, 4, 'Twenty-four plus four', false), 28]]} />
      <Row y={170} start={wf(scene, 1, 'Sixty percent of fifty', false)} tex={'60\\% \\text{ of } 50 = 30'} size={52} />
      <Row y={255} start={wf(scene, 2, 'sixty percent of ten', false)} tex={'60\\% \\text{ of } 10 = 6'} size={52} />
      <Row y={340} start={wf(scene, 3, 'fifty minus ten', false)} tex={'50 - 10 = 40 \\text{ scoops}'} size={52} />
      <Row y={425} start={wf(scene, 3, 'thirty minus six', false)} tex={'30 - 6 = 24 \\text{ juice}'} size={52} />
      <Row y={510} start={wf(scene, 4, 'Twenty-four plus four', false)} tex={'24 + 4 = 28 \\text{ juice}'} size={52} />
      <Row y={605} start={wf(scene, 5, 'Twenty-eight out of fifty', true)} tex={'\\dfrac{28}{50} = \\dfrac{56}{100}'} size={56} />
      <Tag x={PX + 400} y={625} start={wf(scene, 5, 'double both', false)} size={36}>× 2 top and bottom</Tag>
      <Confetti x={500} y={260} start={e5} seed={5} />
      <Badge2 x={500} y={260} start={e5} h={190} w={380}>56%</Badge2>
      <Chime at={e5} />
    </Bg>
  );
};

// ---------- recap ----------
const SeesawIcon: React.FC = () => (
  <svg width={300} height={150} viewBox="0 0 300 150">
    <rect x={10} y={60} width={280} height={12} rx={6} fill={VIO} transform="rotate(-4 150 66)" />
    <polygon points="150,76 122,130 178,130" fill="rgba(123,97,255,0.2)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
    <rect x={30} y={22} width={70} height={36} rx={9} fill={FILL_A} stroke="#4a5060" strokeWidth={4} transform="rotate(-4 150 66)" />
    <rect x={200} y={12} width={70} height={36} rx={9} fill={FILL_B} stroke="#4a5060" strokeWidth={4} transform="rotate(-4 150 66)" />
  </svg>
);

const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={200} w={1600} start={at(scene, 0, 0.1)} color={VIO} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '24px 40px' }}>
      Hidden pour?<br />The target percent tells you its <b style={{ color: VIO }}>size</b>.
    </Card>
    <Fade start={at(scene, 0, 0.55)} end={at(scene, 1, 0.05)} style={{ position: 'absolute', left: 810, top: 470 }}>
      <SeesawIcon />
    </Fade>
    <Card x={160} y={200} w={1600} start={at(scene, 1, 0.1)} color={OK} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '24px 40px' }}>
      Count the <b style={{ color: JD }}>juice</b> (scoops or liters),<br />not the percents.
    </Card>
    <Fade start={at(scene, 1, 0.5)} end={at(scene, 2, 0.05)} style={{ position: 'absolute', left: 760, top: 480 }}>
      <MiniStrips x={0} y={0} rows={[7, 7, 5]} start={at(scene, 1, 0.5)} pitch={40} />
    </Fade>
    <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-scoops': Sol1Scoops,
  'sol1-pour': Sol1Pour,
  'sol1-back': Sol1Back,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: two off-scale jugs, arrows, "?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Hidden Pour:</span>, <span key="b" style={{ color: ERR }}>60%?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <defs>
        <clipPath id="ja"><rect x={30} y={290} width={190} height={230} rx={30} /></clipPath>
        <clipPath id="jb"><rect x={400} y={170} width={240} height={350} rx={36} /></clipPath>
      </defs>
      {/* jug A */}
      <rect x={30} y={290} width={190} height={230} rx={30} fill="#fff" />
      <g clipPath="url(#ja)"><rect x={30} y={350} width={190} height={170} fill={juiceColor(30)} /></g>
      <rect x={30} y={290} width={190} height={230} rx={30} fill="none" stroke="#4a5060" strokeWidth={12} />
      <rect x={85} y={262} width={80} height={36} rx={10} fill="#fff" stroke="#4a5060" strokeWidth={12} />
      <text x={125} y={470} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>30%</text>
      {/* jug B */}
      <rect x={400} y={170} width={240} height={350} rx={36} fill="#fff" />
      <g clipPath="url(#jb)"><rect x={400} y={240} width={240} height={280} fill={juiceColor(70)} /></g>
      <rect x={400} y={170} width={240} height={350} rx={36} fill="none" stroke="#4a5060" strokeWidth={12} />
      <rect x={470} y={134} width={100} height={44} rx={12} fill="#fff" stroke="#4a5060" strokeWidth={12} />
      <text x={520} y={440} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>70%</text>
      <text x={520} y={350} textAnchor="middle" fontSize={150} fontWeight={900} fill="#fff" stroke="#4a5060" strokeWidth={8} paintOrder="stroke">?</text>
      {/* arrows */}
      <path d="M 410 120 Q 300 20 160 250" fill="none" stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <polygon points="0,0 -50,-28 -50,28" fill={VIO} transform="translate(160 262) rotate(110)" />
      <path d="M 190 560 Q 320 620 430 560" fill="none" stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <polygon points="0,0 -50,-28 -50,28" fill={VIO} transform="translate(440 552) rotate(-25)" />
    </svg>
  </ThumbFrame>
);
