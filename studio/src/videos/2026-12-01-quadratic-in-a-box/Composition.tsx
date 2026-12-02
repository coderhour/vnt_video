import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-01-quadratic-in-a-box';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PX = 980; // right panel left edge
const WIRE = C.violet; // generic wire
const CHAMP = C.blue; // 8x^2 - 8x + 1
const HALF = C.amber; // (2x-1)^2
const TRAP = C.red;
const interpolateClamp = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * Math.min(1, Math.max(0, (f - a) / (b - a)));

// ---------- small building blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; o?: number }> = ({ x, y, start, tex, size = 56, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 24}px)`, opacity: p * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, o = 1, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 14) * o, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)`, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Pilly: React.FC<{ x: number; y: number; start: number; color: string; size?: number; o?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 40, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      {children}
    </div>
  );
};

const q = (s: string) => `\\textcolor{${C.violet}}{${s}}`;
const rd = (s: string) => `\\textcolor{${C.red}}{${s}}`;
const gr = (s: string) => `\\textcolor{${C.green}}{${s}}`;
const bl = (s: string) => `\\textcolor{${C.blue}}{${s}}`;

// ---------- the box ----------
type Geo = { X: (x: number) => number; Y: (y: number) => number; xmax: number; ticks: { v: number; label: string }[] };
const G1: Geo = { X: (x) => 150 + 600 * x, Y: (y) => 490 - 250 * y, xmax: 1, ticks: [{ v: 0, label: '0' }, { v: 0.5, label: '1/2' }, { v: 1, label: '1' }] };
const G2: Geo = { X: (x) => 150 + 300 * x, Y: (y) => 490 - 250 * y, xmax: 2, ticks: [{ v: 0, label: '0' }, { v: 1, label: '1' }, { v: 2, label: '2' }] };

const ev = (co: [number, number, number], x: number) => co[0] * x * x + co[1] * x + co[2];

/** Rails, dashed verticals, faint axis and tick labels. `shade` = opacity of the filled box; `shadeLow` = opacity of the lower half only. */
const Box: React.FC<{ geo: Geo; shade?: number; shadeLow?: number; labels?: boolean }> = ({ geo, shade = 0, shadeLow = 0, labels = true }) => {
  const { X, Y, xmax, ticks } = geo;
  return (
    <g>
      <rect x={X(0)} y={Y(1)} width={X(xmax) - X(0)} height={Y(-1) - Y(1)} fill={C.primary} opacity={0.14 * shade} />
      <rect x={X(0)} y={Y(0)} width={X(xmax) - X(0)} height={Y(-1) - Y(0)} fill={HALF} opacity={0.18 * shadeLow} />
      <line x1={X(0) - 40} x2={X(xmax) + 40} y1={Y(0)} y2={Y(0)} stroke={C.line} strokeWidth={4} />
      {[0, xmax].map((v) => (
        <line key={v} x1={X(v)} x2={X(v)} y1={Y(1.3)} y2={Y(-1.3)} stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" opacity={0.7} />
      ))}
      {[1, -1].map((v) => (
        <line key={v} x1={X(0) - 40} x2={X(xmax) + 40} y1={Y(v)} y2={Y(v)} stroke={C.primary} strokeWidth={14} strokeLinecap="round" />
      ))}
      {labels && (
        <g fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={48} fill={C.ink}>
          <text x={X(0) - 62} y={Y(1) + 17} textAnchor="end">1</text>
          <text x={X(0) - 62} y={Y(-1) + 17} textAnchor="end">−1</text>
          {ticks.map((t) => (
            <text key={t.v} x={X(t.v)} y={Y(-1) + 66} textAnchor="middle">{t.label}</text>
          ))}
        </g>
      )}
    </g>
  );
};

const Curve: React.FC<{ geo: Geo; co: [number, number, number]; color: string; w?: number; progress?: number; dashed?: boolean; o?: number; clip?: boolean }> = ({ geo, co, color, w = 10, progress = 1, dashed = false, o = 1, clip = false }) => {
  if (progress <= 0 || o <= 0) return null;
  const N = 90;
  const d = range(N + 1)
    .map((i) => {
      const x = (i / N) * geo.xmax;
      return `${i ? 'L' : 'M'} ${geo.X(x).toFixed(1)} ${geo.Y(ev(co, x)).toFixed(1)}`;
    })
    .join(' ');
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      opacity={o}
      clipPath={clip ? 'url(#cliptop)' : undefined}
      pathLength={1}
      strokeDasharray={dashed ? '0.022 0.016' : 1}
      strokeDashoffset={dashed ? 0 : 1 - progress}
    />
  );
};

const Clip: React.FC = () => (
  <defs>
    <clipPath id="cliptop">
      <rect x={0} y={150} width={1000} height={900} />
    </clipPath>
  </defs>
);

const Dot: React.FC<{ geo: Geo; x: number; y: number; color?: string; o?: number; label?: string; dx?: number; dy?: number; r?: number }> = ({ geo, x, y, color = C.ink, o = 1, label, dx = 0, dy = -34, r = 17 }) => {
  if (o <= 0) return null;
  const cx = geo.X(x);
  const cy = geo.Y(y);
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={color} stroke="#fff" strokeWidth={5} />
      {label && (
        <text x={cx + dx} y={cy + dy} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={54} fill={color}>
          {label}
        </text>
      )}
    </g>
  );
};

const Guide: React.FC<{ geo: Geo; x: number; o?: number; color?: string }> = ({ geo, x, o = 1, color = C.violet }) =>
  o <= 0 ? null : <line x1={geo.X(x)} x2={geo.X(x)} y1={geo.Y(1.3)} y2={geo.Y(-1.3)} stroke={color} strokeWidth={5} strokeDasharray="10 10" opacity={0.55 * o} />;

const Glow: React.FC<{ geo: Geo; x: number; y: number; o: number; f: number }> = ({ geo, x, y, o, f }) =>
  o <= 0 ? null : <circle cx={geo.X(x)} cy={geo.Y(y)} r={30 + 5 * Math.sin(f / 5)} fill="none" stroke={C.amber} strokeWidth={8} opacity={o} />;

const Arrow: React.FC<{ x: number; y1: number; y2: number; o: number }> = ({ x, y1, y2, o }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={9} strokeLinecap="round" fill="none">
      <line x1={x} y1={y1} x2={x} y2={y2} />
      <path d={`M ${x - 20} ${y2 - 26} L ${x} ${y2} L ${x + 20} ${y2 - 26}`} />
    </g>
  );

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

// generic wire used for the "three checkpoints" pictures (not the champion)
const GEN: [number, number, number] = [2, -1.8, 0.3]; // p = 0.3, q = -0.1, r = 0.5
const CHAMPCO: [number, number, number] = [8, -8, 1];
const HALFCO: [number, number, number] = [4, -4, 1];
const TRAPCO: [number, number, number] = [4, -6, 1];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const push = ease(f, t1 + 12, 50);
  const a = 3 + 2 * push; // wire a x^2 - a x + 1 (min 1 - a/4): stays well above -1
  const mid = ev([a, -a, 1], 0.5);
  const arr = ease(f, t1 + 4, 10);
  return (
    <Bg>
      <Stage>
        <Box geo={G1} />
        <Curve geo={G1} co={[a, -a, 1]} color={WIRE} w={12} />
        {[0.4, 0.6].map((x) => (
          <Arrow key={x} x={G1.X(x)} y1={G1.Y(0.95)} y2={G1.Y(Math.max(mid + 0.2, -0.1)) - 20 + push * 40} o={arr} />
        ))}
      </Stage>
      <Say x={PX + 60} y={190} start={at(scene, 0, 0.35)} size={64} color={C.primary}>one up</Say>
      <Say x={PX + 60} y={680} start={at(scene, 0, 0.7)} size={64} color={C.primary}>one down</Say>
      <Say x={PX + 60} y={430} start={t1} size={64} color={C.violet}>how hard can it bend?</Say>
    </Bg>
  );
};

// ---------- question ----------
const CHOICES = ['9', '11', '15', '17', '25'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stage>
        <Box geo={G1} shade={ease(f, at(scene, 1, 0.3), 16)} />
        <Curve geo={G1} co={[3, -3, 1]} color={WIRE} w={12} />
      </Stage>
      <Card x={PX} y={120} w={900} start={0} style={{ fontSize: 50, fontWeight: 700 }}>
        <div><Mark on={at(scene, 0, 0.5)}><Tex tex="f(x)=ax^2+bx+c" size={58} /></Mark></div>
        <div style={{ marginTop: 6 }}><Mark on={at(scene, 1, 0.3)}><Tex tex="|f(x)|\le 1 \text{ for } 0\le x\le 1" size={58} /></Mark></div>
        <div style={{ marginTop: 6 }}><Mark on={at(scene, 2, 0.4)}><Tex tex="\text{Largest }|a|+|b|+|c|\,?" size={58} /></Mark></div>
      </Card>
      <div style={{ position: 'absolute', left: PX, top: 560, width: 900, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        {CHOICES.map((c, i) => {
          const t = at(scene, 3, 0.1 + i * 0.17);
          return (
            <div key={i} style={{ ...fadeUp(f, t, 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stage>
        <Box geo={G1} shade={ease(f, at(scene, 0, 0.35), 20)} />
      </Stage>
      <TexAt x={PX} y={140} start={at(scene, 0, 0.3)} tex="0\le x\le 1" size={64} />
      <TexAt x={PX} y={240} start={at(scene, 0, 0.6)} tex="-1\le f(x)\le 1" size={64} />
      <Card x={PX} y={380} w={880} start={at(scene, 1, 0.1)}>
        <Mark on={at(scene, 1, 0.2)}><Tex tex="|a|=\text{size of } a" size={56} /></Mark>
        <div style={{ marginTop: 6 }}><Tex tex={`|{-3}|=${q('3')}`} size={56} /></div>
      </Card>
      <Card x={PX} y={590} w={880} start={at(scene, 2, 0.1)} color={C.primary}>
        <Mark on={at(scene, 2, 0.15)}><Tex tex="|a|+|b|+|c|" size={64} /></Mark>
      </Card>
      <Pilly x={PX + 20} y={750} start={at(scene, 2, 0.5)} color={C.violet}>as big as possible</Pilly>
    </Bg>
  );
};

// ---------- pause ----------
const QuestionCard: React.FC = () => (
  <Card x={80} y={130} w={820} start={0}>
    <Tex tex="f(x)=ax^2+bx+c" size={54} />
    <div><Tex tex="|f(x)|\le 1 \text{ on } 0\le x\le 1" size={54} /></div>
    <div><Tex tex="\text{Largest }|a|+|b|+|c|\,?" size={54} /></div>
  </Card>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QuestionCard />
    <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-checkpoints ----------
const P = 0.3, Q = -0.1, R = 0.5;
const Sol1Checkpoints: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d1 = at(scene, 1, 0.3);
  const lab = at(scene, 2, 0.35);
  const o = (t: number) => ease(f, t, 10);
  return (
    <Bg>
      <Stage>
        <Box geo={G1} shade={1} />
        <Curve geo={G1} co={GEN} color={WIRE} w={10} o={0.9} />
        {[0, 0.5, 1].map((x, i) => (
          <Guide key={x} geo={G1} x={x} o={o(d1 + i * 18)} />
        ))}
        <Dot geo={G1} x={0} y={P} color={C.violet} o={o(d1)} label={f >= lab ? 'p' : undefined} dx={44} dy={-22} />
        <Dot geo={G1} x={0.5} y={Q} color={C.violet} o={o(d1 + 18)} label={f >= lab ? 'q' : undefined} dx={0} dy={64} />
        <Dot geo={G1} x={1} y={R} color={C.violet} o={o(d1 + 36)} label={f >= lab ? 'r' : undefined} dx={-44} dy={-22} />
      </Stage>
      <TexAt x={PX} y={130} start={lab + 20} tex="-1\le p,\,q,\,r\le 1" size={60} />
      <TexAt x={PX} y={270} start={at(scene, 3, 0.4)} tex={`f(0)=c=${q('p')}`} size={62} />
      <TexAt x={PX} y={400} start={at(scene, 4, 0.4)} tex={`f(1)=a+b+c=${q('r')}`} size={62} />
      <TexAt x={PX} y={540} start={at(scene, 5, 0.3)} tex={`f(\\tfrac12)=\\dfrac a4+\\dfrac b2+c=${q('q')}`} size={62} />
    </Bg>
  );
};

// ---------- sol1-solve ----------
const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fin = at(scene, 4, 0.5);
  return (
    <Bg>
      <Stage>
        <Box geo={G1} shade={1} />
        <Curve geo={G1} co={GEN} color={WIRE} w={10} o={0.5} />
        <Dot geo={G1} x={0} y={P} color={C.violet} label="p" dx={44} dy={-22} />
        <Dot geo={G1} x={0.5} y={Q} color={C.violet} label="q" dy={64} />
        <Dot geo={G1} x={1} y={R} color={C.violet} label="r" dx={-44} dy={-22} />
      </Stage>
      <TexAt x={PX} y={120} start={at(scene, 1, 0.45)} tex={`a+b=${q('r')}-${q('p')}`} size={58} />
      <Say x={1560} y={130} start={at(scene, 1, 0.45)} size={40} color={C.muted}>c = p moved over</Say>
      <TexAt x={PX} y={210} start={at(scene, 2, 0.3)} tex={`a+2b+4c=4${q('q')}`} size={58} />
      <TexAt x={PX} y={300} start={at(scene, 2, 0.7)} tex={`a+2b=4${q('q')}-4${q('p')}`} size={58} />
      <TexAt x={PX} y={395} start={at(scene, 3, 0.45)} tex={`b=4${q('q')}-3${q('p')}-${q('r')}`} size={58} />
      <TexAt x={PX} y={485} start={at(scene, 4, 0.3)} tex={`a=2${q('p')}-4${q('q')}+2${q('r')}`} size={58} />
      <Card x={PX} y={590} w={560} start={fin} color={C.green} style={{ padding: '4px 28px', whiteSpace: 'nowrap' }}>
        <div><Tex tex={`a=2p-4q+2r`} size={46} /></div>
        <div><Tex tex={`b=-3p+4q-r`} size={46} /></div>
        <div><Tex tex={`c=p`} size={46} /></div>
      </Card>
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- sol1-bound ----------
const Sol1Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on1 = f >= at(scene, 1, 0.1);
  const on2 = f >= at(scene, 2, 0.1);
  const on3 = f >= at(scene, 3, 0.1);
  const w = (on: boolean, s: string) => (on ? q(s) : s);
  return (
    <Bg>
      <TexAt x={120} y={130} start={at(scene, 0, 0.5)} tex="|p|,\ |q|,\ |r|\le 1" size={62} />
      <TexAt x={120} y={250} start={0} tex={`a=${w(on1, '2')}p-${w(on1, '4')}q+${w(on1, '2')}r`} size={58} />
      <TexAt x={980} y={250} start={at(scene, 1, 0.3)} tex={`|a|\\le ${q('2')}+${q('4')}+${q('2')}=8`} size={62} />
      <TexAt x={120} y={380} start={0} tex={`b=-${w(on2, '3')}p+${w(on2, '4')}q-${w(on2, '1')}\\!\\cdot r`} size={58} />
      <TexAt x={980} y={380} start={at(scene, 2, 0.3)} tex={`|b|\\le ${q('4')}+${q('3')}+${q('1')}=8`} size={62} />
      <TexAt x={120} y={510} start={0} tex="c=p" size={58} />
      <TexAt x={980} y={510} start={at(scene, 3, 0.3)} tex="|c|\le 1" size={62} />
      <Card x={100} y={650} w={1080} start={at(scene, 4, 0.2)} color={C.violet} style={{ whiteSpace: 'nowrap' }}>
        <Tex tex="|a|+|b|+|c|\le 8+8+1=17" size={62} />
      </Card>
      <Pilly x={1230} y={670} start={at(scene, 4, 0.55)} color={C.violet} size={44}>the 17 ceiling</Pilly>
    </Bg>
  );
};

// ---------- sol1-example ----------
const Sol1Example: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = at(scene, 1, 0.5);
  const o = (t: number) => ease(f, t, 10);
  const draw = ease(f, at(scene, 3, 0.15), 70);
  const gl = ease(f, at(scene, 4, 0.2), 10);
  const reveal = at(scene, 5, 0.85);
  const chime = at(scene, 5, 1); // after "choice D", never over it
  return (
    <Bg>
      <Stage>
        <Box geo={G1} shade={1} />
        <Curve geo={G1} co={CHAMPCO} color={CHAMP} w={12} progress={draw} />
        <Dot geo={G1} x={0} y={1} color={C.violet} o={o(d)} label="p" dx={44} dy={-22} />
        <Dot geo={G1} x={0.5} y={-1} color={C.violet} o={o(d + 16)} label="q" dx={85} dy={78} />
        <Dot geo={G1} x={1} y={1} color={C.violet} o={o(d + 32)} label="r" dx={-44} dy={-22} />
        {[[0, 1], [0.5, -1], [1, 1]].map(([x, y]) => (
          <Glow key={x} geo={G1} x={x} y={y} o={gl} f={f} />
        ))}
      </Stage>
      <TexAt x={PX} y={130} start={at(scene, 1, 0.3)} tex={`${q('p')}=1,\\;\\; ${q('q')}=-1,\\;\\; ${q('r')}=1`} size={58} />
      <TexAt x={PX} y={240} start={at(scene, 2, 0.15)} tex="a=2+4+2=8" size={58} />
      <TexAt x={PX} y={335} start={at(scene, 2, 0.5)} tex="b=-3-4-1=-8" size={58} />
      <TexAt x={PX} y={430} start={at(scene, 2, 0.8)} tex="c=1" size={58} />
      <TexAt x={PX + 220} y={430} start={at(scene, 3, 0.2)} tex={bl('f(x)=8x^2-8x+1')} size={58} />
      <TexAt x={PX} y={530} start={at(scene, 4, 0.55)} tex={`f(\\tfrac12)=2-4+1=-1`} size={58} />
      <TexAt x={PX} y={650} start={at(scene, 5, 0.3)} tex={`8+8+1=${gr('17')}`} size={72} />
      <Pilly x={PX + 610} y={660} start={reveal} color={C.green} size={52}>choice D</Pilly>
      <Chime start={chime} />
    </Bg>
  );
};

// ---------- sol2-stretch ----------
const Sol2Stretch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 1 + ease(f, at(scene, 3, 0.1), 24);
  const s = ease(f, at(scene, 3, 0.5), 30);
  const ghostOn = ease(f, at(scene, 3, 0.05), 6);
  const champOn = ease(f, at(scene, 4, 0.1), 14);
  const ghostCo: [number, number, number] = [4 * k, -4 * k, k - s];
  return (
    <Bg>
      <Stage>
        <Clip />
        <Box geo={G1} shade={1} shadeLow={ease(f, at(scene, 2, 0.2), 16) * (1 - ghostOn)} />
        <Curve geo={G1} co={HALFCO} color={HALF} w={12} progress={ease(f, at(scene, 1, 0.55), 40)} o={1 - 0.8 * ghostOn} />
        <Curve geo={G1} co={ghostCo} color={C.muted} w={9} dashed o={ghostOn * (1 - champOn)} clip />
        <Curve geo={G1} co={CHAMPCO} color={CHAMP} w={12} o={champOn} />
        {[[0, 1], [0.5, -1], [1, 1]].map(([x, y]) => (
          <Glow key={x} geo={G1} x={x} y={y} o={ease(f, at(scene, 4, 0.3), 10)} f={f} />
        ))}
      </Stage>
      <TexAt x={PX} y={130} start={at(scene, 1, 0.5)} tex={`(2x-1)^2`} size={60} color={'#b87400'} />
      <TexAt x={PX} y={230} start={at(scene, 2, 0.2)} tex={`4x^2-4x+1`} size={60} />
      <TexAt x={PX} y={330} start={at(scene, 2, 0.6)} tex={`4+4+1=9`} size={60} />
      <TexAt x={PX} y={460} start={at(scene, 3, 0.55)} tex={`2(2x-1)^2-1`} size={60} />
      <Say x={PX + 480} y={482} start={at(scene, 3, 0.3)} size={36} color={C.muted}>twice as tall, down 1</Say>
      <TexAt x={PX} y={595} start={at(scene, 5, 0.35)} tex={`=8x^2-8x+1`} size={62} />
      <TexAt x={PX} y={700} start={at(scene, 5, 0.65)} tex={`8+8+1=17`} size={62} />
    </Bg>
  );
};

// ---------- sol2-check ----------
const Sol2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 2, 0.1);
  const o = (t: number) => ease(f, t, 10);
  const mid = (P + R) / 2;
  const strike = ease(f, at(scene, 5, 0.8), 10);
  return (
    <Bg>
      <Stage>
        <Box geo={G1} shade={1} />
        <Curve geo={G1} co={GEN} color={WIRE} w={10} o={0.8} />
        <Dot geo={G1} x={0} y={P} color={C.violet} o={o(t1)} />
        <Dot geo={G1} x={1} y={R} color={C.violet} o={o(t1)} />
        <Dot geo={G1} x={0.5} y={Q} color={C.violet} o={o(t1 + 30)} label="q" dy={64} />
        <g opacity={o(t1 + 12)}>
          <line x1={G1.X(0)} y1={G1.Y(P)} x2={G1.X(1)} y2={G1.Y(R)} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
          <circle cx={G1.X(0.5)} cy={G1.Y(mid)} r={12} fill={C.ink} />
        </g>
        <g opacity={o(t1 + 40)}>
          <line x1={G1.X(0.5) + 40} y1={G1.Y(mid) + 18} x2={G1.X(0.5) + 40} y2={G1.Y(Q) - 18} stroke={C.red} strokeWidth={8} />
          <text x={G1.X(0.5) + 66} y={(G1.Y(mid) + G1.Y(Q)) / 2 + 18} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={52} fill={C.red}>a/4</text>
        </g>
      </Stage>
      <TexAt x={PX} y={100} start={at(scene, 1, 0.3)} tex={`a=2p-4q+2r`} size={56} color={C.muted} />
      <Say x={PX + 510} y={114} start={at(scene, 1, 0.3)} size={38} color={C.muted}>from Solution 1</Say>
      <TexAt x={PX} y={185} start={at(scene, 1, 0.8)} tex={`\\dfrac a4=\\dfrac{p+r}{2}-q`} size={60} />
      <TexAt x={PX} y={335} start={at(scene, 3, 0.35)} tex={`\\left|\\dfrac a4\\right|\\le 1-(-1)=2 \;\\Rightarrow\; |a|\\le 8`} size={52} />
      <TexAt x={PX} y={470} start={at(scene, 4, 0.2)} tex={`b=r-p-a`} size={50} />
      <TexAt x={PX + 450} y={470} start={at(scene, 4, 0.55)} tex={`|b|\\le 1+1+8=10`} size={50} />
      <TexAt x={PX} y={565} start={at(scene, 5, 0.3)} tex={`|a|+|b|+|c|\\le 8+10+1=19`} size={50} />
      <Card x={PX} y={655} w={250} start={at(scene, 5, 0.6)} style={{ padding: '8px 24px', fontSize: 52, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 36, marginRight: 14 }}>E</span>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          25
          <span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: C.red, borderRadius: 4, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
        </span>
      </Card>
      <Pilly x={PX + 290} y={668} start={at(scene, 6, 0.3)} color={C.green} size={48}>D · 17</Pilly>
      <Pilly x={PX} y={760} start={at(scene, 7, 0.3)} color={C.violet} size={40}>multiple choice: picture first</Pilly>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; o?: number; letter: string; value: string; children: React.ReactNode }> = ({ y, start, o = 1, letter, value, children }) => (
  <Card x={PX} y={y} w={900} start={start} color={C.red} o={o} style={{ padding: '12px 28px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 46, fontWeight: 900 }}>{letter} · {value}</div>
      {children}
    </div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const first = 1 - ease(f, l3 - 4, 8); // A and B cards give way to C and E
  const showA = f < at(scene, 1, 0) ? 1 : 0;
  const showB = f >= at(scene, 1, 0) && f < at(scene, 3, 0) ? 1 : 0;
  const showC = f >= at(scene, 3, 0) ? 1 : 0;
  const dip = ease(f, at(scene, 2, 0.4), 14);
  return (
    <Bg>
      <Stage>
        <Box geo={G1} shade={showC ? 1 : 0.6} shadeLow={showA ? 1 : 0} />
        <Curve geo={G1} co={HALFCO} color={HALF} w={12} progress={ease(f, at(scene, 0, 0.35), 30)} o={showA} />
        <Curve geo={G1} co={TRAPCO} color={TRAP} w={12} progress={ease(f, at(scene, 1, 0.5), 40)} o={showB} />
        {showB === 1 && (
          <>
            <Dot geo={G1} x={0} y={1} color={C.red} o={ease(f, at(scene, 1, 0.55), 8)} />
            <Dot geo={G1} x={0.5} y={-1} color={C.red} o={ease(f, at(scene, 1, 0.65), 8)} />
            <Dot geo={G1} x={1} y={-1} color={C.red} o={ease(f, at(scene, 1, 0.75), 8)} />
            <g opacity={dip}>
              <line x1={G1.X(0.75)} x2={G1.X(0.75)} y1={G1.Y(-1)} y2={G1.Y(-1.25)} stroke={C.red} strokeWidth={9} />
              <circle cx={G1.X(0.75)} cy={G1.Y(-1.25)} r={20} fill={C.red} stroke="#fff" strokeWidth={5} />
            </g>
          </>
        )}
        <Curve geo={G1} co={CHAMPCO} color={CHAMP} w={12} o={showC * 0.55} />
      </Stage>
      <TrapCard y={130} start={0} o={showA * (f < at(scene, 1, 0) ? 1 : 0.0)} letter="A" value="9">
        <Tex tex="4+4+1=9" size={54} />
      </TrapCard>
      {showA === 1 && (
        <Say x={PX + 20} y={290} start={at(scene, 0, 0.55)} size={44} color={C.ink}>legal, but half the box is empty</Say>
      )}
      <TrapCard y={130} start={at(scene, 1, 0)} o={showB} letter="B" value="11">
        <Tex tex="4+6+1=11" size={54} />
      </TrapCard>
      {showB === 1 && (
        <>
          <Say x={PX + 20} y={290} start={at(scene, 1, 0.35)} size={44} color={C.ink}>heights 1, −1, −1</Say>
          <TexAt x={PX + 20} y={380} start={at(scene, 2, 0.4)} tex={rd(`f(\\tfrac34)=-1\\tfrac14`)} size={60} />
          <Say x={PX + 20} y={480} start={at(scene, 2, 0.6)} size={44} color={C.red}>below the bottom rail: out of the box!</Say>
        </>
      )}
      <TrapCard y={130} start={l3} o={showC} letter="C" value="15">
        <Tex tex={rd('15')+'<17'} size={54} />
      </TrapCard>
      {showC === 1 && <Say x={PX + 20} y={290} start={l3 + 40} size={44} color={C.ink}>reachable, but 17 beats it</Say>}
      <TrapCard y={380} start={at(scene, 4, 0)} o={showC} letter="E" value="25">
        <Tex tex={rd('25')+'>17'} size={54} />
      </TrapCard>
      {showC === 1 && <Say x={PX + 20} y={540} start={at(scene, 4, 0.4)} size={44} color={C.ink}>breaks the bound</Say>}
      {showC === 1 && <Pilly x={PX + 20} y={640} start={at(scene, 4, 0.6)} color={C.violet} size={44}>the 17 ceiling</Pilly>}
      <div style={{ opacity: 0 * first }} />
    </Bg>
  );
};

// ---------- variant ----------
const VariantQ: React.FC<{ scene: Scene; start?: number }> = ({ scene, start = 0 }) => (
  <>
    <TexAt x={PX} y={140} start={start} tex="0\le x\le 2" size={64} />
    <TexAt x={PX} y={250} start={start + 10} tex="|f(x)|\le 1" size={64} />
    <TexAt x={PX} y={380} start={Math.max(start + 20, at(scene, 1, 0.4))} tex="\text{Largest }|a|+|b|+|c|\,?" size={64} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stage>
        <Box geo={G2} shade={ease(f, at(scene, 0, 0.4), 16)} />
        <Curve geo={G2} co={[1.2, -2.4, 0.9]} color={WIRE} w={10} />
      </Stage>
      <VariantQ scene={scene} start={at(scene, 0, 0.5)} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Box geo={G2} shade={1} />
    </Stage>
    <Card x={PX} y={100} w={880} start={0}>
      <Tex tex="|f(x)|\le 1 \text{ on } 0\le x\le 2" size={52} />
      <div><Tex tex="\text{Largest }|a|+|b|+|c|\,?" size={52} /></div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (t: number) => ease(f, t, 10);
  const draw = ease(f, at(scene, 5, 0.1), 60);
  const reveal = at(scene, 5, 1); // badge + chime after the spoken "seven"
  const solid = f >= at(scene, 5, 0.1);
  const dots = at(scene, 0, 0.6);
  const hy = [0.3, -0.2, 0.5];
  return (
    <Bg>
      <Stage>
        <Box geo={G2} shade={1} />
        {[0, 1, 2].map((x) => (
          <Guide key={x} geo={G2} x={x} o={o(8)} />
        ))}
        <Curve geo={G2} co={[2, -4, 1]} color={CHAMP} w={12} progress={draw} />
        {[0, 1, 2].map((x, i) => (
          <Dot key={x} geo={G2} x={x} y={solid ? [1, -1, 1][i] : hy[i]} color={C.violet} o={o(dots + i * 10)} label={'pqr'[i]} dx={i === 1 ? (solid ? 75 : 0) : i === 0 ? 44 : -44} dy={i === 1 ? (solid ? 78 : 64) : -22} />
        ))}
        {[[0, 1], [1, -1], [2, 1]].map(([x, y]) => (
          <Glow key={x} geo={G2} x={x} y={y} o={ease(f, at(scene, 5, 0.6), 10)} f={f} />
        ))}
      </Stage>
      <TexAt x={PX} y={120} start={at(scene, 1, 0.3)} tex={`a=\\dfrac{p-2q+r}{2}`} size={52} />
      <TexAt x={PX + 455} y={120} start={at(scene, 2, 0.2)} tex={`b=\\dfrac{4q-3p-r}{2}`} size={52} />
      <TexAt x={PX} y={240} start={at(scene, 3, 0.15)} tex={`|a|\\le \\dfrac12+1+\\dfrac12=2`} size={56} />
      <TexAt x={PX} y={390} start={at(scene, 3, 0.6)} tex={`|b|\\le 2+\\dfrac32+\\dfrac12=4`} size={56} />
      <TexAt x={PX} y={535} start={at(scene, 4, 0.15)} tex={`|c|\\le 1`} size={56} />
      <TexAt x={PX} y={625} start={at(scene, 4, 0.5)} tex={`|a|+|b|+|c|\\le 2+4+1=7`} size={52} />
      <TexAt x={PX} y={725} start={at(scene, 5, 0.3)} tex={`f(x)=2x^2-4x+1`} size={52} />
      <Answer x={450} y={430} value="7" start={reveal} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; n: number; children: React.ReactNode }> = ({ y, start, n, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 230, top: y, width: 1460, minHeight: 130, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 36, padding: '0 44px', ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: C.primary, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</div>
      <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={150} start={at(scene, 0, 0.1)} n={1}>Write each unknown using values you control.</RecapRow>
    <RecapRow y={330} start={at(scene, 0, 0.6)} n={2}>Push every value to its limit.</RecapRow>
    <RecapRow y={510} start={at(scene, 1, 0.1)} n={3}>Build one example that hits the bound.</RecapRow>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-checkpoints': Sol1Checkpoints,
  'sol1-solve': Sol1Solve,
  'sol1-bound': Sol1Bound,
  'sol1-example': Sol1Example,
  'sol2-stretch': Sol2Stretch,
  'sol2-check': Sol2Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const X = (x: number) => 70 + 560 * x;
  const Y = (y: number) => 330 - 210 * y;
  const d = range(61)
    .map((i) => `${i ? 'L' : 'M'} ${X(i / 60)} ${Y(3 * (i / 60) ** 2 - 3 * (i / 60) + 1)}`)
    .join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 92 }}>Max</span>, <span key="b" style={{ fontSize: 72, color: C.red }}>|a|+|b|+|c|?</span>]}>
      <svg viewBox="0 40 700 600" style={{ width: '100%', height: '100%' }}>
        {[0, 1].map((v) => (
          <line key={v} x1={X(v)} x2={X(v)} y1={Y(1.25)} y2={Y(-1.25)} stroke={C.muted} strokeWidth={6} strokeDasharray="14 12" />
        ))}
        {[1, -1].map((v) => (
          <line key={v} x1={X(0) - 40} x2={X(1) + 40} y1={Y(v)} y2={Y(v)} stroke={C.primary} strokeWidth={22} strokeLinecap="round" />
        ))}
        <path d={d} fill="none" stroke={C.violet} strokeWidth={18} strokeLinecap="round" />
        {[0.38, 0.62].map((x) => (
          <g key={x} stroke={C.red} strokeWidth={14} strokeLinecap="round" fill="none">
            <line x1={X(x)} y1={Y(0.9)} x2={X(x)} y2={Y(0.55)} />
            <path d={`M ${X(x) - 24} ${Y(0.55) - 28} L ${X(x)} ${Y(0.55)} L ${X(x) + 24} ${Y(0.55) - 28}`} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

void interpolateClamp;
void clamp;
void pop;
void gr;
