import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-quartic-two-solutions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PRI = C.primary; // a
const VIO = C.violet; // b, t
const AMB = '#f5a524';
const RED = C.red;
const OK = C.green;
const GREY = '#8a91a0';
const TRACK = '#333333';
const cl = (c: string, s: string) => `{\\color{${c}}${s}}`;
const mn = (v: number) => String(v).replace('-', '−');

// ---------- text helpers ----------
const Lb: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TX: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; center?: boolean; box?: string }> = ({ x, y, tex, size = 56, start, end, color = C.ink, center, box }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...(center ? { transform: 'translateX(-50%)' } : {}) }}>
      <div style={{ opacity: o, transform: `translateY(${(1 - p) * 18}px)`, whiteSpace: 'nowrap', ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 26px', background: C.card } : {}) }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...(center ? { transform: 'translateX(-50%)' } : {}), opacity: o }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 52, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, ...(center ? { transform: 'translateX(-50%)' } : {}), opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Arrow: React.FC<{ a: [number, number]; b: [number, number]; color?: string; o?: number; w?: number }> = ({ a, b, color = C.ink, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 22;
  const p1: [number, number] = [b[0] - h * Math.cos(ang - 0.5), b[1] - h * Math.sin(ang - 0.5)];
  const p2: [number, number] = [b[0] - h * Math.cos(ang + 0.5), b[1] - h * Math.sin(ang + 0.5)];
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M${p1[0]} ${p1[1]} L${b[0]} ${b[1]} L${p2[0]} ${p2[1]}`} strokeLinejoin="round" />
    </g>
  );
};

const Dot: React.FC<{ x: number; y: number; color?: string; o?: number; r?: number; at?: number }> = ({ x, y, color = AMB, o = 1, r = 17, at: s }) => {
  const f = useCurrentFrame();
  const k = s === undefined ? 1 : pop(f, s);
  return o <= 0 || k <= 0.01 ? null : <circle cx={x} cy={y} r={r * k} fill={color} stroke="#fff" strokeWidth={5} opacity={o} />;
};

const Fade: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ opacity: o, position: 'absolute', inset: 0 }}>{children}</div>;
};

const ChimeAt: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Total: React.FC<{ start: number; end?: number; text: string }> = ({ start, end, text }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 108, opacity: o, background: C.card, border: `5px solid ${OK}`, borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

// ---------- the question card ----------
const EQ = `x^4+${cl(PRI, 'a')}\\,x^2+${cl(VIO, 'b')}=0`;
const QCard: React.FC<{ eqStart?: number; rngStart?: number; askStart?: number }> = ({ eqStart = 0, rngStart = 0, askStart = 0 }) => (
  <>
    <TX x={100} y={130} size={76} start={eqStart} tex={EQ} />
    <TX x={100} y={250} size={54} start={rngStart} tex="-10\le a\le 10,\quad -10\le b\le 10" />
    <Words x={100} y={350} size={52} start={askStart}>whole numbers · exactly two different real solutions</Words>
  </>
);
const CHOICES = ['200', '210', '213', '223', '233'];

// ---------- number line for t (reused small in the recap) ----------
const tx = (t: number, c = 1000, k = 140) => c + t * k;

// ---------- scenes ----------
const dialAngle = (v: number) => -135 + (v + 10) * 13.5;
const Dial: React.FC<{ cx: number; cy: number; r?: number; v: number; color: string; name: string; spinEnd: number; shown: number }> = ({ cx, cy, r = 130, v, color, name, spinEnd, shown }) => {
  const f = useCurrentFrame();
  const e = ease(f, 0, spinEnd);
  const ang = dialAngle(v) - 720 * (1 - e);
  const rad = (ang * Math.PI) / 180;
  const px = cx + Math.sin(rad) * (r - 24);
  const py = cy - Math.cos(rad) * (r - 24);
  const lab = [-10, -5, 0, 5, 10];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={color} strokeWidth={14} />
      {range(21).map((i) => {
        const a = ((dialAngle(i - 10) * Math.PI) / 180);
        const big = (i - 10) % 5 === 0;
        return <line key={i} x1={cx + Math.sin(a) * (r - 4)} y1={cy - Math.cos(a) * (r - 4)} x2={cx + Math.sin(a) * (r - (big ? 26 : 14))} y2={cy - Math.cos(a) * (r - (big ? 26 : 14))} stroke={C.ink} strokeWidth={big ? 5 : 3} />;
      })}
      {lab.map((n) => {
        const a = (dialAngle(n) * Math.PI) / 180;
        const rr = r + 40;
        return <Lb key={n} x={cx + Math.sin(a) * rr} y={cy - Math.cos(a) * rr + (Math.abs(n) === 10 ? 14 : 0)} text={mn(n)} size={36} color={C.muted} />;
      })}
      <line x1={cx} y1={cy} x2={px} y2={py} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={12} fill={color} />
      <Lb x={cx} y={cy + r + 92} text={name} color={color} size={64} />
      {f >= shown && <circle cx={cx} cy={cy} r={0} />}
    </g>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = 3;
  const B = -4;
  const settleA = L(0, 0.22);
  const settleB = L(0, 0.32);
  const slot = L(0, 0.42);
  const pulse = 1 + 0.06 * Math.sin(Math.max(0, f - L(0, 0.6)) / 4) * ease(f, L(0, 0.6), 6);
  return (
    <>
      <Stage>
        <Dial cx={560} cy={290} v={A} color={PRI} name="a" spinEnd={settleA} shown={settleA} />
        <Dial cx={1360} cy={290} v={B} color={VIO} name="b" spinEnd={settleB} shown={settleB} />
      </Stage>
      <Fade from={settleA} to={slot}>
        <div style={{ position: 'absolute', left: 560 - 110, top: 290 + 24, width: 220, textAlign: 'center', fontSize: 64, fontWeight: 900, color: PRI }}>{A}</div>
      </Fade>
      <Fade from={settleB} to={slot}>
        <div style={{ position: 'absolute', left: 1360 - 110, top: 290 + 24, width: 220, textAlign: 'center', fontSize: 64, fontWeight: 900, color: VIO }}>{mn(B)}</div>
      </Fade>
      <TX center x={960} y={600} size={100} start={4} end={slot} tex={EQ} />
      <TX center x={960} y={600} size={100} start={slot} tex={`x^4+${cl(PRI, '3')}\\,x^2${cl(VIO, '-4')}=0`} />
      <Fade from={L(0, 0.6)}>
        <div style={{ position: 'absolute', left: 960, top: 750, transform: `translateX(-50%) scale(${pulse})`, background: AMB, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>exactly 2 solutions?</div>
      </Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard eqStart={at(scene, 0, 0.1)} rngStart={at(scene, 0, 0.1) + 6} askStart={at(scene, 0, 0.1) + 12} />
    <Choices x={100} y={500} start={(i) => (i < 3 ? at(scene, 3, 0.05 + i * 0.28) : at(scene, 4, 0.05 + (i - 3) * 0.4))} items={CHOICES} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const GX = 1340;
  const GY = 190;
  const U = 21;
  return (
    <>
      <TX x={100} y={130} size={76} start={0} tex={EQ} />
      <TX x={100} y={250} size={54} start={0} tex="-10\le a\le 10,\quad -10\le b\le 10" />
      <Stage>
        {range(U * U).map((i) => {
          const c = i % U;
          const r = Math.floor(i / U);
          const s = pop(f, L(0, 0.05) + Math.floor(i / 6));
          return s > 0.01 ? <circle key={i} cx={GX + c * 22} cy={GY + (U - 1 - r) * 22} r={7 * s} fill={C.ink} /> : null;
        })}
        <Lb x={GX + 220} y={GY + 480} text="a →" color={PRI} size={48} o={ease(f, L(0, 0.3), 10)} />
        <Lb x={GX - 50} y={GY + 220} text="b ↑" color={VIO} size={48} o={ease(f, L(0, 0.3), 10)} />
      </Stage>
      <TX center x={GX + 230} y={720} size={62} start={L(0, 0.55)} tex="21\times21=441" />
      <Words x={100} y={400} size={50} start={L(1, 0.1)} color={GREY}>how many x values?</Words>
      {[1, 3, 4, 2].map((n, i) => {
        const good = n === 2;
        const s = good ? L(1, 0.6) : L(1, 0.3 + i * 0.07);
        const o = ease(f, s, 10);
        return (
          <div key={n} style={{ position: 'absolute', left: 100 + i * 190, top: 480, width: 150, height: 130, borderRadius: 26, background: good ? OK : C.card, border: `6px solid ${good ? OK : RED}`, color: good ? '#fff' : C.ink, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
            {n}
            {!good && <div style={{ position: 'absolute', left: 14, right: 14, top: 62, height: 10, background: RED, borderRadius: 5, transform: 'rotate(-18deg)', opacity: ease(f, s + 14, 8) }} />}
          </div>
        );
      })}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Choices x={100} y={500} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// ----- Solution 1 -----
const T_AXIS_Y = 560;
const SolSwap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hl = L(0, 0.15);
  const t4 = tx(4);
  const o3 = ease(f, L(2, 0.1), 12) * (1 - ease(f, L(5, 0.0), 10));
  const o4 = ease(f, L(3, 0.1), 10);
  const o5 = ease(f, L(4, 0.2), 14);
  return (
    <>
      <TX x={100} y={130} size={72} start={0} end={hl} tex={EQ} />
      <TX x={100} y={130} size={72} start={hl} tex={`\\left(${cl(VIO, 'x^2')}\\right)^2+a\\,${cl(VIO, 'x^2')}+b=0`} />
      <TX x={1180} y={134} size={60} start={L(0, 0.6)} box={VIO} tex={`${cl(VIO, 't')}=x^2`} />
      <TX x={100} y={260} size={72} start={L(1, 0.3)} tex={`${cl(VIO, 't')}^2+a\\,${cl(VIO, 't')}+b=0`} />
      <Words x={880} y={272} size={46} color={GREY} start={L(1, 0.7)}>a plain quadratic</Words>
      <Fade from={L(2, 0.05)} to={L(5, 0.0)}>
        <Stage>
          <rect x={tx(-5)} y={T_AXIS_Y - 40} width={tx(0) - tx(-5)} height={80} fill={RED} opacity={0.16 * o5} />
          <rect x={tx(0)} y={T_AXIS_Y - 40} width={tx(5) - tx(0)} height={80} fill={OK} opacity={0.16} />
          <line x1={tx(-5)} x2={tx(5)} y1={T_AXIS_Y} y2={T_AXIS_Y} stroke="#555" strokeWidth={6} strokeLinecap="round" />
          {[-4, -2, 2, 4].map((v) => (
            <line key={v} x1={tx(v)} x2={tx(v)} y1={T_AXIS_Y - 12} y2={T_AXIS_Y + 12} stroke="#555" strokeWidth={4} />
          ))}
          <Lb x={tx(5) - 20} y={T_AXIS_Y - 64} text="t" color={VIO} size={52} />
          <Dot x={t4} y={T_AXIS_Y} color={OK} r={20} at={L(2, 0.3)} />
          <Arrow a={[t4 - 14, T_AXIS_Y + 30]} b={[tx(4) - 130, T_AXIS_Y + 120]} color={OK} o={ease(f, L(2, 0.55), 14)} />
          <Arrow a={[t4 + 14, T_AXIS_Y + 30]} b={[tx(4) + 130, T_AXIS_Y + 120]} color={OK} o={ease(f, L(2, 0.55), 14)} />
          <Dot x={tx(0)} y={T_AXIS_Y} color={AMB} r={22} o={o4} at={L(3, 0.1)} />
          <Arrow a={[tx(0), T_AXIS_Y + 30]} b={[tx(0), T_AXIS_Y + 120]} color={AMB} o={o4} />
        </Stage>
        <Words center x={t4} y={T_AXIS_Y - 125} size={50} color={OK} start={L(2, 0.3)}>t = 4</Words>
        <Words center x={t4 - 130} y={T_AXIS_Y + 130} size={50} color={OK} start={L(2, 0.7)}>x = 2</Words>
        <Words center x={t4 + 140} y={T_AXIS_Y + 130} size={50} color={OK} start={L(2, 0.8)}>x = −2</Words>
        <Words center x={tx(0)} y={T_AXIS_Y - 125} size={50} color={AMB} start={L(3, 0.1)}>t = 0</Words>
        <Words center x={tx(0)} y={T_AXIS_Y + 130} size={50} color={AMB} start={L(3, 0.35)}>x = 0</Words>
        <Words center x={tx(-2.5)} y={T_AXIS_Y + 80} size={50} color={RED} start={L(4, 0.25)}>x² = −1 ? no real x</Words>
        <Words center x={tx(-2.5)} y={T_AXIS_Y - 125} size={50} color={RED} start={L(4, 0.2)}>t &lt; 0</Words>
      </Fade>
      <Fade from={L(5, 0.05)}>
        <Tag center x={960} y={400} size={64} color={OK} start={L(5, 0.15)}>exactly ONE positive t</Tag>
        <Tag center x={960} y={540} size={64} color={AMB} start={L(5, 0.6)}>t = 0 must NOT be a root</Tag>
      </Fade>
    </>
  );
};

const NX = 1000; // neg plot: t ∈ [-5, 2]
const nx = (t: number) => NX + (t + 5) * 100;
const NY0 = 370;
const ny = (v: number) => NY0 - 26 * v;
const NEG_CURVE = range(141).map((i) => {
  const t = -5 + (7 * i) / 140;
  return `${i ? 'L' : 'M'}${nx(t).toFixed(1)} ${ny(t * t + 3 * t - 4).toFixed(1)}`;
}).join(' ');

const SolNeg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pd = ease(f, L(2, 0.1), 40);
  return (
    <>
      <TX x={100} y={130} size={64} start={0} tex={`${cl(VIO, 't')}^2+a\\,${cl(VIO, 't')}+b=0`} />
      <TX x={100} y={235} size={64} start={L(0, 0.3)} tex={`${cl(VIO, 't_1')}\\cdot${cl(VIO, 't_2')}=b`} />
      <Tag x={100} y={355} size={50} color={AMB} start={L(1, 0.15)}>b &lt; 0</Tag>
      <TX x={330} y={345} size={60} start={L(1, 0.3)} tex={`${cl(VIO, 't_1')}${cl(VIO, 't_2')}<0`} />
      <TX x={100} y={465} size={50} color={GREY} start={L(1, 0.7)} tex="\text{real roots: }a^2-4b>0" />
      <Fade from={L(2, 0.0)}>
        <Stage>
          <line x1={nx(-5.2)} x2={nx(2.2)} y1={NY0} y2={NY0} stroke="#b9bfcc" strokeWidth={6} strokeLinecap="round" />
          <line x1={nx(0)} x2={nx(0)} y1={NY0 - 170} y2={NY0 + 190} stroke="#d5d9e4" strokeWidth={4} />
          <path d={NEG_CURVE} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pd} />
          <Dot x={nx(-4)} y={NY0} color={RED} r={18} at={L(2, 0.45)} />
          <Dot x={nx(1)} y={NY0} color={OK} r={18} at={L(2, 0.55)} />
          <Dot x={nx(0)} y={ny(-4)} color={AMB} r={16} at={L(2, 0.8)} />
        </Stage>
        <Words center x={nx(-4) - 90} y={NY0 + 28} size={46} color={RED} start={L(2, 0.5)}>no x</Words>
        <Words center x={nx(1) + 100} y={NY0 + 28} size={46} color={OK} start={L(2, 0.6)}>x = ±1</Words>
        <Words x={nx(0) + 36} y={ny(-4) - 6} size={40} color={AMB} start={L(2, 0.85)}>starts below zero</Words>
        <TX x={1000} y={600} size={52} start={L(2, 0.3)} tex={`${cl(VIO, 't')}^2+3t-4=(t+4)(t-1)`} />
      </Fade>
      <TX x={100} y={640} size={68} start={L(3, 0.3)} tex={`\\underbrace{21}_{\\text{any }a}\\times\\underbrace{10}_{b=-1,\\ldots,-10}=${cl(OK, '210')}`} />
      <Total start={L(3, 0.8)} text="210" />
    </>
  );
};

const SolZero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cs = (cx: number, dots: { v: number; c: string }[], start: number, lab: string, tex: string) => (
    <>
      <TX center x={cx} y={470} size={54} start={start} tex={tex} />
      <Stage>
        <line x1={cx - 330} x2={cx + 330} y1={650} y2={650} stroke="#555" strokeWidth={5} strokeLinecap="round" opacity={ease(f, start, 10)} />
        {dots.map((d) => <Dot key={d.v} x={cx + d.v * 100} y={650} color={d.c} r={d.v === 0 ? 22 : 18} at={start + 10 + Math.abs(d.v) * 6} />)}
      </Stage>
      {dots.map((d) => <Words key={d.v} center x={cx + d.v * 100} y={690} size={46} color={d.c} start={start + 14 + Math.abs(d.v) * 6}>{mn(d.v)}</Words>)}
      <Words center x={cx} y={570} size={46} color={GREY} start={start}>{lab}</Words>
    </>
  );
  return (
    <>
      <TX x={100} y={130} size={64} start={0} tex={`b=0:\\quad ${cl(VIO, 't')}^2+a\\,${cl(VIO, 't')}=0`} />
      <TX x={100} y={240} size={68} start={L(0, 0.3)} tex={`${cl(VIO, 't')}(${cl(VIO, 't')}+a)=0`} />
      <TX x={100} y={350} size={64} start={L(0, 0.7)} tex={`${cl(AMB, 't=0')}\\quad\\text{or}\\quad t=-a`} />
      {cs(480, [{ v: -2, c: OK }, { v: 0, c: AMB }, { v: 2, c: OK }], L(1, 0.15), 'x values', 'a=-4:\\ t=0\\text{ or }4')}
      {cs(1400, [{ v: 0, c: AMB }], L(1, 0.5), 'x values', 'a=4:\\ t=0\\text{ or }-4')}
      <Words x={1130} y={240} size={80} color={RED} start={L(2, 0.1)}>3 or 1, never 2</Words>
      <Total start={L(2, 0.7)} text="210 + 0" />
    </>
  );
};

// sol1-pos mini plots: window t ∈ [-2.5, 5]
const PAN_W = 555;
const MiniPlot: React.FC<{ i: number; x0: number; fn: (t: number) => number; roots: number[]; rc: string; start: number; end?: number }> = ({ i, x0, fn, roots, rc, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const X = (t: number) => x0 + (t + 2.5) * 74;
  const AY = 420;
  const Y = (v: number) => AY - 30 * v;
  const d = range(151).map((k) => {
    const t = -2.5 + (7.5 * k) / 150;
    return `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(fn(t)).toFixed(1)}`;
  }).join(' ');
  return (
    <g opacity={o}>
      <clipPath id={`pan${i}`}><rect x={x0} y={235} width={PAN_W} height={270} rx={24} /></clipPath>
      <rect x={x0} y={235} width={PAN_W} height={270} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g clipPath={`url(#pan${i})`}>
        <line x1={X(0)} x2={X(0)} y1={235} y2={505} stroke="#d5d9e4" strokeWidth={4} strokeDasharray="10 10" />
        <line x1={x0 + 10} x2={x0 + PAN_W - 10} y1={AY} y2={AY} stroke="#b9bfcc" strokeWidth={5} />
        <path d={d} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
      </g>
      {roots.map((r) => <circle key={r} cx={X(r)} cy={AY} r={15} fill={rc} stroke="#fff" strokeWidth={4} />)}
    </g>
  );
};

const SolPos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PX = [100, 700, 1300];
  const rows: { k: number; b: string; a: string; ok: boolean }[] = [
    { k: 1, b: '1', a: '−2', ok: true },
    { k: 2, b: '4', a: '−4', ok: true },
    { k: 3, b: '9', a: '−6', ok: true },
    { k: 4, b: '16 > 10', a: '−8', ok: false },
  ];
  const pairs = ['(−2, 1)', '(−4, 4)', '(−6, 9)'];
  return (
    <>
      <Tag x={100} y={125} size={50} color={AMB} start={L(0, 0.1)} end={L(3, 0.0)}>b &gt; 0: both roots, same sign</Tag>
      <Stage>
        <MiniPlot i={0} x0={PX[0]} fn={(t) => (t - 1) * (t - 4)} roots={[1, 4]} rc={OK} start={L(1, 0.15)} end={L(3, 0.0)} />
        <MiniPlot i={1} x0={PX[1]} fn={(t) => (t + 1) * (t + 1)} roots={[-1]} rc={RED} start={L(1, 0.5)} end={L(3, 0.0)} />
        <MiniPlot i={2} x0={PX[2]} fn={(t) => (t - 1) * (t - 1)} roots={[1]} rc={OK} start={L(2, 0.2)} end={L(4, 0.0)} />
      </Stage>
      <TX center x={PX[0] + 277} y={525} size={52} start={L(1, 0.25)} end={L(3, 0)} tex="(t-1)(t-4)" />
      <TX center x={PX[1] + 277} y={525} size={52} start={L(1, 0.55)} end={L(3, 0)} tex="(t+1)^2" />
      <TX center x={PX[2] + 277} y={525} size={52} start={L(2, 0.25)} end={L(4, 0)} tex="(t-1)^2" />
      <Tag center x={PX[0] + 277} y={620} size={44} color={RED} start={L(1, 0.4)} end={L(3, 0)}>4 x values: too many</Tag>
      <Tag center x={PX[1] + 277} y={620} size={44} color={RED} start={L(1, 0.7)} end={L(3, 0)}>0 x values</Tag>
      <Tag center x={PX[2] + 277} y={620} size={44} color={OK} start={L(2, 0.4)} end={L(4, 0)}>2 x values: double root</Tag>
      <TX x={100} y={140} size={72} start={L(3, 0.2)} end={L(5, 0.0)} tex={`(t-k)^2`} />
      <Tag x={560} y={150} size={50} color={AMB} start={L(3, 0.45)} end={L(5, 0.0)}>k &gt; 0</Tag>
      <TX x={100} y={290} size={60} start={L(4, 0.15)} end={L(5, 0.0)} tex={`\\begin{array}{ccccc}t^2&+&a\\,t&+&b\\\\ t^2&-&2k\\,t&+&k^2\\end{array}`} />
      <TX x={920} y={290} size={64} start={L(4, 0.55)} end={L(5, 0.0)} tex={`${cl(PRI, 'a')}=-2k`} />
      <TX x={920} y={400} size={64} start={L(4, 0.75)} end={L(5, 0.0)} tex={`${cl(VIO, 'b')}=k^2`} />
      <Fade from={L(5, 0.0)}>
        {[['k', 120], ['b', 220], ['a', 220]].map(([h, w], c) => (
          <div key={h as string} style={{ position: 'absolute', left: 100 + [0, 150, 410][c], top: 160, width: w as number, textAlign: 'center' }}>
            {c === 0 && <Tex tex="k" size={60} />}
            {c === 1 && <Tex tex={cl(VIO, 'b=k^2')} size={60} />}
            {c === 2 && f >= L(6, 0.0) && <Tex tex={cl(PRI, 'a=-2k')} size={60} />}
          </div>
        ))}
        {rows.map((r, i) => {
          const s = L(5, 0.25 + i * 0.16);
          const o = ease(f, s, 10);
          const ao = ease(f, L(6, 0.1 + i * 0.15), 10);
          return (
            <div key={r.k} style={{ position: 'absolute', left: 100, top: 250 + i * 100, display: 'flex', fontSize: 62, fontWeight: 900, color: r.ok ? C.ink : GREY, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
              <div style={{ width: 150, textAlign: 'center' }}>{r.k}</div>
              <div style={{ width: 260, textAlign: 'center', color: r.ok ? VIO : GREY, fontSize: r.ok ? 62 : 50, alignSelf: 'center' }}>{r.b}</div>
              <div style={{ width: 220, textAlign: 'center', color: r.ok ? PRI : GREY, opacity: ao }}>{r.a}</div>
            </div>
          );
        })}
        {pairs.map((p, i) => (
          <div key={p} style={{ position: 'absolute', left: 1000, top: 255 + i * 100, opacity: ease(f, L(6, 0.45 + i * 0.12), 10), background: OK, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 54, fontWeight: 900 }}>{p}</div>
        ))}
      </Fade>
      <TX x={100} y={680} size={90} start={L(7, 0.0)} tex={`210+0+3=\\phantom{213}`} />
      <TX x={100} y={680} size={90} start={L(7, 0.75)} tex={`\\phantom{210+0+3=}${cl(OK, '213')}`} />
      <Answer x={1600} y={560} value="213" start={L(7, 0.86)} chime={CHIME} />
      <Tag center x={1600} y={706} size={46} color={OK} start={L(7, 0.86)}>choice C</Tag>
    </>
  );
};

// ----- Solution 2: plane for y = x^4 + a x^2 -----
type PL = { x0: number; y0: number; w: number; h: number };
const PXf = (p: PL, x: number) => p.x0 + p.w / 2 + (x * p.w) / 4.8;
const PYf = (p: PL, y: number) => p.y0 + ((6 - y) * p.h) / 11;
const quartic = (a: number) => (x: number) => x ** 4 + a * x * x;
const Plane: React.FC<{ p: PL; id: string; a: number; draw: number; o?: number; w?: number }> = ({ p, id, a, draw, o = 1, w = 9 }) => {
  if (o <= 0) return null;
  const d = range(241).map((k) => {
    const x = -2.4 + (4.8 * k) / 240;
    return `${k ? 'L' : 'M'}${PXf(p, x).toFixed(1)} ${PYf(p, quartic(a)(x)).toFixed(1)}`;
  }).join(' ');
  return (
    <g opacity={o}>
      <clipPath id={id}><rect x={p.x0} y={p.y0} width={p.w} height={p.h} /></clipPath>
      <rect x={p.x0} y={p.y0} width={p.w} height={p.h} rx={20} fill={C.card} stroke={C.line} strokeWidth={4} />
      <line x1={p.x0 + 8} x2={p.x0 + p.w - 8} y1={PYf(p, 0)} y2={PYf(p, 0)} stroke="#b9bfcc" strokeWidth={5} />
      <line x1={PXf(p, 0)} x2={PXf(p, 0)} y1={p.y0 + 8} y2={p.y0 + p.h - 8} stroke="#b9bfcc" strokeWidth={5} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill="none" stroke={VIO} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      </g>
    </g>
  );
};
const HLine: React.FC<{ p: PL; h: number; color?: string; o?: number; label?: string; labelO?: number }> = ({ p, h, color = AMB, o = 1, label, labelO = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <line x1={p.x0 + 6} x2={p.x0 + p.w - 6} y1={PYf(p, h)} y2={PYf(p, h)} stroke={color} strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" />
      {label && labelO > 0 && (
        <g opacity={labelO}>
          <rect x={PXf(p, 0) - 92} y={PYf(p, h) - 66} width={184} height={62} rx={18} fill={C.card} />
          <Lb x={PXf(p, 0)} y={PYf(p, h) - 35} text={label} color={color} size={48} />
        </g>
      )}
    </g>
  );

const P_U: PL = { x0: 100, y0: 225, w: 860, h: 570 };
const SolGraph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lh = 3;
  const sw = L(0, 0.55);
  const pl = ease(f, L(1, 0.05), 12);
  const ud = ease(f, L(1, 0.1), 40);
  const x1 = Math.sqrt(-1 + Math.sqrt(1 + lh)); // x^4+2x^2 = 3 -> x = ±1
  return (
    <>
      <TX x={100} y={130} size={68} start={0} end={sw} tex={`x^4+a\\,x^2+b=0`} />
      <TX x={100} y={130} size={68} start={sw} tex={`x^4+a\\,x^2=${cl(AMB, '-b')}`} />
      <Stage>
        <Plane p={P_U} id="pU" a={2} draw={ud} o={pl} />
        <HLine p={P_U} h={lh} o={pl} label="y = −b" />
        {f >= L(3, 0.0) && [-x1, x1].map((x, i) => <Dot key={i} x={PXf(P_U, x)} y={PYf(P_U, lh)} color={OK} r={17} at={L(3, 0.05 + i * 0.08)} />)}
        <HLine p={P_U} h={0} color={GREY} o={ease(f, L(3, 0.55), 8) * (1 - ease(f, L(3, 0.78), 8))} />
        <Dot x={PXf(P_U, 0)} y={PYf(P_U, 0)} color={GREY} at={L(3, 0.58)} o={1 - ease(f, L(3, 0.78), 8)} />
        <HLine p={P_U} h={-1} color={GREY} o={ease(f, L(3, 0.8), 8)} />
      </Stage>
      <Words x={1010} y={340} size={50} start={L(2, 0.35)} color={VIO}>y = x⁴ + 2x²</Words>
      <Tag x={1010} y={250} size={54} color={VIO} start={L(2, 0.25)}>a ≥ 0: U</Tag>
      <Words x={1010} y={600} size={48} color={GREY} start={L(3, 0.58)} end={L(3, 0.78)}>line at 0: 1 crossing</Words>
      <Words x={1010} y={600} size={48} color={GREY} start={L(3, 0.8)}>line at −1: none</Words>
      <TX x={1010} y={470} size={62} start={L(3, 0.3)} tex={`${cl(AMB, '-b')}>0\\;\\Rightarrow\\;${cl(OK, 'b<0')}`} />
      <Words x={1010} y={700} size={50} color={OK} start={L(3, 0.1)} end={L(3, 0.55)}>2 crossings</Words>
    </>
  );
};

const P_W: PL = { x0: 960, y0: 215, w: 900, h: 600 };
const SX = Math.SQRT2;
const WSTEPS: { h: number; xs: number[]; n: number }[] = [
  { h: 3, xs: [-2.155, 2.155], n: 2 },
  { h: 0, xs: [-2, 0, 2], n: 3 },
  { h: -2, xs: [-1.848, -0.765, 0.765, 1.848], n: 4 },
  { h: -4, xs: [-SX, SX], n: 2 },
  { h: -4.6, xs: [], n: 0 },
];
const SolW: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const starts = [L(1, 0.05), L(1, 0.5), L(2, 0.08), L(2, 0.42), L(2, 0.75)];
  const sq = L(3, 0.0);
  const idx = f >= sq ? 3 : starts.reduce((acc, s, i) => (f >= s ? i : acc), -1);
  const st = idx >= 0 ? WSTEPS[idx] : null;
  const wd = ease(f, L(0, 0.1), 45);
  const bot = ease(f, L(0, 0.55), 10);
  const tallyO = ease(f, starts[0], 10) * (1 - ease(f, L(3, 0.0), 10));
  return (
    <>
      <Stage>
        <Plane p={P_W} id="pW" a={-4} draw={wd} w={10} />
        {st && <HLine p={P_W} h={st.h} color={idx === 3 ? OK : AMB} label="y = −b" labelO={idx === 1 ? 0 : 1} />}
        {st && st.xs.map((x, i) => (
          <Dot key={`${idx}-${i}`} x={PXf(P_W, x)} y={PYf(P_W, st.h)} color={idx === 1 && x === 0 ? AMB : OK} r={idx === 3 ? 20 : 17} at={starts[idx] + 4 + i * 4} />
        ))}
        {idx === 3 && <circle cx={PXf(P_W, -SX)} cy={PYf(P_W, -4)} r={16 + 30 * ease(f, starts[3] + 6, 20)} fill="none" stroke={OK} strokeWidth={6} opacity={1 - ease(f, starts[3] + 6, 20)} />}
        {idx === 3 && <circle cx={PXf(P_W, SX)} cy={PYf(P_W, -4)} r={16 + 30 * ease(f, starts[3] + 6, 20)} fill="none" stroke={OK} strokeWidth={6} opacity={1 - ease(f, starts[3] + 6, 20)} />}
        {idx < 0 && (
          <>
            <Dot x={PXf(P_W, 0)} y={PYf(P_W, 0)} color={AMB} at={L(0, 0.6)} />
            <Dot x={PXf(P_W, -SX)} y={PYf(P_W, -4)} color={VIO} at={L(0, 0.7)} />
            <Dot x={PXf(P_W, SX)} y={PYf(P_W, -4)} color={VIO} at={L(0, 0.7)} />
          </>
        )}
        <Lb x={PXf(P_W, 0)} y={PYf(P_W, 0) - 70} text="hump" color={AMB} size={48} o={bot * (idx < 0 ? 1 : 0)} />
        <Lb x={PXf(P_W, -1.3)} y={PYf(P_W, -2)} text="bottom" color={VIO} size={48} o={bot * (idx < 0 ? 1 : 0)} />
        <Lb x={PXf(P_W, 1.3)} y={PYf(P_W, -2)} text="bottom" color={VIO} size={48} o={bot * (idx < 0 ? 1 : 0)} />
        <Lb x={PXf(P_W, -1.3)} y={PYf(P_W, -2)} text="−a²/4" color={VIO} size={48} o={ease(f, L(3, 0.45), 10)} />
        <Lb x={PXf(P_W, 1.3)} y={PYf(P_W, -2)} text="−a²/4" color={VIO} size={48} o={ease(f, L(3, 0.45), 10)} />
      </Stage>
      <Tag x={970} y={135} size={50} color={VIO} start={L(0, 0.15)}>a &lt; 0: W (a = −4)</Tag>
      <Words x={100} y={130} size={48} color={GREY} start={starts[0]} end={L(3, 0.0)}>crossings</Words>
      <div style={{ position: 'absolute', left: 100, top: 175, fontSize: 150, fontWeight: 900, lineHeight: 1, color: st && st.n === 0 ? RED : OK, opacity: tallyO }}>{st ? st.n : ''}</div>
      <Words x={100} y={380} size={64} color={C.ink} start={starts[0]} end={L(3, 0.0)}>
        {WSTEPS.slice(0, Math.max(idx + 1, 0)).map((s) => s.n).join(',  ')}
      </Words>
      <TX x={100} y={150} size={50} start={L(3, 0.1)} end={L(4, 0.0)} tex={`x^4+a\\,x^2=\\left(x^2+\\dfrac{a}{2}\\right)^2-\\dfrac{a^2}{4}`} />
      <TX x={100} y={130} size={64} start={L(4, 0.15)} end={L(5, 0.0)} tex={`-b=-\\dfrac{a^2}{4}`} />
      <TX x={100} y={330} size={64} start={L(4, 0.3)} box={OK} tex={`b=\\dfrac{a^2}{4}`} />
      <Fade from={L(4, 0.4)} to={L(5, 0.0)}>
        <Words x={62} y={570} size={52} color={PRI} start={0}>a</Words>
        <Words x={62} y={682} size={52} color={VIO} start={0}>b</Words>
      </Fade>
      {[-1, -2, -3, -4, -5, -6, -7, -8].map((a, i) => {
        const val = (a * a) / 4;
        const good = Number.isInteger(val) && val <= 10;
        const fr: Record<number, string> = { [-1]: '\\dfrac14', [-3]: '\\dfrac94', [-5]: '\\dfrac{25}{4}', [-7]: '\\dfrac{49}{4}' };
        const bt = Number.isInteger(val) ? String(val) : fr[a];
        return (
          <div key={a} style={{ position: 'absolute', left: 112 + i * 104, top: 552 }}>
            <Fade from={L(4, 0.45 + i * 0.045)} to={L(5, 0.0)}>
              <div style={{ position: 'absolute', left: 0, top: 0, width: 96, height: 230, borderRadius: 20, background: good ? OK : C.card, border: `4px solid ${good ? OK : RED}`, color: good ? '#fff' : C.ink, display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
                <div style={{ height: 96, display: 'flex', alignItems: 'center', color: good ? '#fff' : PRI }}>{mn(a)}</div>
                <div style={{ height: 126, display: 'flex', alignItems: 'center' }}>
                  <Tex tex={bt} size={52} color={good ? '#fff' : RED} />
                </div>
              </div>
            </Fade>
          </div>
        );
      })}
      <TX x={100} y={620} size={84} start={L(5, 0.2)} tex={`210+3=\\phantom{213}`} />
      <TX x={100} y={620} size={84} start={L(5, 0.55)} tex={`\\phantom{210+3=}${cl(OK, '213')}`} />
      <ChimeAt at={L(5, 0.97)} />
      <Tag x={100} y={760} size={46} color={VIO} start={L(6, 0.55)}>every case in one picture</Tag>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const head = (n: string, v: string, from: number, to?: number) => (
    <Tag x={100} y={135} start={from} end={to} color={RED} size={60}>Choice {n}: {v}</Tag>
  );
  const o = ease(f, L(5, 0.2), 12) * (1 - ease(f, L(6, 0.0), 10));
  const cx = 700;
  return (
    <>
      {head('B', '210', L(0, 0), L(1, 0))}
      <TX x={100} y={270} size={72} box={RED} start={L(0, 0.1)} end={L(1, 0)} tex="210=21\times10" />
      <Words x={100} y={400} size={46} color={GREY} start={L(0, 0.2)} end={L(1, 0)}>(only b &lt; 0)</Words>
      <TX x={100} y={500} size={54} start={L(0, 0.5)} end={L(1, 0)} color={RED} tex={`\\text{missing }(-2,1),(-4,4),(-6,9)`} />
      {head('A', '200', L(1, 0), L(4, 0))}
      <Words x={100} y={270} size={52} color={RED} start={L(1, 0.6)} end={L(4, 0)}>two slips:</Words>
      <Words x={420} y={270} size={52} color={C.ink} start={L(2, 0.05)} end={L(4, 0)}>only b &lt; 0</Words>
      <Words x={760} y={270} size={52} color={C.ink} start={L(2, 0.35)} end={L(4, 0)}>+  skip a = 0</Words>
      <TX x={100} y={370} size={72} box={RED} start={L(2, 0.7)} end={L(4, 0)} tex="200=20\times10" />
      <TX x={100} y={520} size={64} start={L(3, 0.35)} end={L(4, 0)} tex={`x^4-1=0\\;\\Rightarrow\\;x=1,\\ -1`} />
      <Fade from={L(3, 0.6)} to={L(4, 0)}><Check x={100} y={650} start={L(3, 0.6)}>a = 0 counts: two solutions</Check></Fade>
      {head('D', '223', L(4, 0), L(6, 0))}
      <TX x={100} y={270} size={72} box={RED} start={L(4, 0.15)} end={L(6, 0)} tex="223=213+10" />
      <Words x={100} y={400} size={46} color={GREY} start={L(4, 0.4)} end={L(6, 0)}>(b = 0, a = −1 … −10)</Words>
      <Stage>
        <g opacity={o}>
          <line x1={cx - 330} x2={cx + 330} y1={690} y2={690} stroke="#555" strokeWidth={5} strokeLinecap="round" />
          {[-2, 0, 2].map((v) => <circle key={v} cx={cx + v * 120} cy={690} r={v === 0 ? 22 : 18} fill={v === 0 ? AMB : OK} stroke="#fff" strokeWidth={5} />)}
          <circle cx={cx} cy={690} r={40} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, L(5, 0.5), 10)} />
        </g>
      </Stage>
      <TX x={100} y={500} size={54} start={L(5, 0.1)} end={L(6, 0)} tex="a=-4:\ x=0,\ 2,\ -2" />
      <Tag x={1100} y={620} size={52} color={RED} start={L(5, 0.5)} end={L(6, 0)}>3 solutions</Tag>
      {head('E', '233', L(6, 0), undefined)}
      <TX x={100} y={270} size={72} box={RED} start={L(6, 0.15)} tex="233=213+20" />
      <Words x={100} y={400} size={46} color={GREY} start={L(6, 0.4)}>(b = 0, a ≠ 0: twenty pairs)</Words>
    </>
  );
};

// ----- variant -----
const VarEqRange: React.FC<{ y: number; size: number; start: number; rs: number }> = ({ y, size, start, rs }) => (
  <>
    <TX center x={960} y={y} size={size} start={start} tex={EQ} />
    <TX center x={960} y={y + size * 1.7} size={size * 0.68} start={rs} tex="-20\le a\le 20,\quad -20\le b\le 20" />
  </>
);
const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <VarEqRange y={230} size={100} start={4} rs={at(scene, 0, 0.5)} />
    <Words center x={960} y={600} size={58} start={at(scene, 1, 0.15)}>exactly two different real solutions?</Words>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarEqRange y={120} size={80} start={0} rs={0} />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);

const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ks = [1, 2, 3, 4, 5];
  return (
    <>
      <TX x={100} y={130} size={78} start={L(0, 0.15)} tex={`\\underbrace{41}_{\\text{any }a}\\times\\underbrace{20}_{b<0}=820`} />
      <Words x={100} y={380} size={52} color={VIO} start={L(1, 0.1)}>b</Words>
      <Words x={100} y={510} size={52} color={PRI} start={L(2, 0.1)}>a</Words>
      {ks.map((k, i) => {
        const good = k <= 4;
        const bo = ease(f, L(1, 0.2 + i * 0.13), 10);
        const ao = ease(f, L(2, 0.2 + i * 0.16), 10);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 190 + i * 215, top: 360, width: 180, height: 100, borderRadius: 22, background: good ? C.card : C.bg, border: `5px ${good ? 'solid' : 'dashed'} ${good ? VIO : GREY}`, color: good ? VIO : GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, opacity: bo, textDecoration: good ? 'none' : 'line-through' }}>{k * k}</div>
            {good && (
              <div style={{ position: 'absolute', left: 190 + i * 215, top: 490, width: 180, height: 100, borderRadius: 22, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, opacity: ao }}>{mn(-2 * k)}</div>
            )}
          </div>
        );
      })}
      <Words x={1290} y={445} size={42} color={GREY} start={L(1, 0.85)}>too big</Words>
      <Tag x={190} y={620} size={48} color={OK} start={L(2, 0.7)}>+ 4 pairs</Tag>
      <TX x={100} y={720} size={90} start={L(3, 0.1)} tex={`820+4=\\phantom{824}`} />
      <TX x={100} y={720} size={90} start={L(3, 0.7)} tex={`\\phantom{820+4=}${cl(OK, '824')}`} />
      <Answer x={1640} y={720} value="824" start={L(3, 0.95)} chime={CHIME} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const c = 960;
  const k = 150;
  return (
    <>
      <TX center x={960} y={140} size={120} box={VIO} start={L(0, 0.15)} tex={`${cl(VIO, 't')}=x^2`} />
      <Fade from={L(1, 0.05)}>
        <Stage>
          <rect x={tx(-5, c, k)} y={470} width={tx(0, c, k) - tx(-5, c, k)} height={80} fill={RED} opacity={0.2} />
          <rect x={tx(0, c, k)} y={470} width={tx(5, c, k) - tx(0, c, k)} height={80} fill={OK} opacity={0.2} />
          <line x1={tx(-5, c, k)} x2={tx(5, c, k)} y1={510} y2={510} stroke="#555" strokeWidth={6} strokeLinecap="round" />
          <circle cx={c} cy={510} r={22} fill={AMB} stroke="#fff" strokeWidth={5} />
        </Stage>
        <Words center x={tx(-2.5, c, k)} y={570} size={54} color={RED} start={L(1, 0.5)}>t &lt; 0: no x</Words>
        <Words center x={c} y={400} size={54} color={AMB} start={L(1, 0.35)}>t = 0: 1 x</Words>
        <Words center x={tx(2.5, c, k)} y={570} size={54} color={OK} start={L(1, 0.2)}>t &gt; 0: 2 x values</Words>
      </Fade>
      <Tag center x={460} y={720} size={48} color={AMB} start={L(2, 0.1)}>b &lt; 0</Tag>
      <Tag center x={820} y={720} size={48} color={AMB} start={L(2, 0.25)}>b = 0</Tag>
      <Tag center x={1330} y={720} size={48} color={AMB} start={L(2, 0.4)}>b &gt; 0: double root</Tag>
      <SignOff start={L(2, 0.55)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-swap': SolSwap,
  'sol1-neg': SolNeg,
  'sol1-zero': SolZero,
  'sol1-pos': SolPos,
  'sol2-graph': SolGraph,
  'sol2-w': SolW,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap + the W graph with the flat line on both bottoms, no answer.
const TX0 = 330;
const TXf = (x: number) => TX0 + x * 135;
const TYf = (y: number) => 130 - 82 * y;
const THUMB_CURVE = range(241).map((k) => {
  const x = -2.4 + (4.8 * k) / 240;
  return `${k ? 'L' : 'M'}${TXf(x).toFixed(1)} ${TYf(x ** 4 - 4 * x * x).toFixed(1)}`;
}).join(' ');
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: RED }}>210?</span>]}>
    <svg viewBox="0 0 660 560" style={{ width: '100%' }}>
      <defs>
        <clipPath id="thumbclip"><rect x={0} y={0} width={660} height={560} /></clipPath>
        <filter id="glow"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <line x1={10} x2={650} y1={TYf(0)} y2={TYf(0)} stroke="#b9bfcc" strokeWidth={6} strokeLinecap="round" />
      <line x1={TX0} x2={TX0} y1={10} y2={550} stroke="#b9bfcc" strokeWidth={6} strokeLinecap="round" />
      <g clipPath="url(#thumbclip)">
        <path d={THUMB_CURVE} fill="none" stroke={VIO} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <line x1={20} x2={640} y1={TYf(-4)} y2={TYf(-4)} stroke={OK} strokeWidth={10} strokeDasharray="26 16" strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <circle cx={TXf(s * SX)} cy={TYf(-4)} r={34} fill={OK} opacity={0.6} filter="url(#glow)" />
          <circle cx={TXf(s * SX)} cy={TYf(-4)} r={20} fill={OK} stroke="#fff" strokeWidth={6} />
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
