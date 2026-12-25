import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-curve-through-three-gates';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// colours: p orange, q violet, r blue, f(2) green
const CP = C.amber;
const CQ = C.violet;
const CR = C.blue;
const CF = C.primary;
const CG = '#d6409f'; // growth
const CD = '#14a3b8'; // change
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const tp = (s = 'p') => col(CP, s);
const tq = (s = 'q') => col(CQ, s);
const tr = (s = 'r') => col(CR, s);

// ---------- graph: maths coordinates, y up ----------
const X = (x: number) => 1250 + 150 * x;
const Y = (y: number) => 720 - 75 * y;
const N = (x: number) => x * x + 0.2 * x - 0.4;
const M = (x: number) => x * x - 0.2 * x - 0.4;
const GATES = [-1, 0, 1];

const pathOf = (fn: (x: number) => number, x0: number, x1: number, n = 70) =>
  range(n + 1)
    .map((i) => {
      const x = x0 + ((x1 - x0) * i) / n;
      return `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(fn(x)).toFixed(1)}`;
    })
    .join(' ');

const Curve: React.FC<{ fn: (x: number) => number; x0: number; x1: number; color: string; w?: number; o?: number; dashed?: boolean }> = ({ fn, x0, x1, color, w = 10, o = 1, dashed }) =>
  o <= 0 || x1 <= x0 ? null : <path d={pathOf(fn, x0, x1)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '4 22' : undefined} opacity={o} />;

const Axes: React.FC<{ max?: number }> = ({ max = 2 }) => (
  <g fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={48} fill={C.muted} textAnchor="middle">
    <line x1={X(-1.5)} x2={X(max + 0.4)} y1={Y(0)} y2={Y(0)} stroke={C.line} strokeWidth={5} />
    {range(max + 2).map((i) => i - 1).map((v) => (
      <text key={v} x={X(v)} y={846}>{v < 0 ? '−1' : v}</text>
    ))}
  </g>
);

/** A gate: opening from y = -1 to 1 at x = gx, with a short post above and below. */
const Gate: React.FC<{ gx: number; glow?: number; color?: string; o?: number; tick?: number }> = ({ gx, glow = 0, color = C.primary, o = 1, tick = 0 }) => (
  <g opacity={o}>
    <rect x={X(gx) - 9 - glow * 6} y={Y(1)} width={18 + glow * 12} height={Y(-1) - Y(1)} rx={9} fill={color} opacity={0.22 + 0.5 * glow} />
    <line x1={X(gx)} x2={X(gx)} y1={Y(1) - 24} y2={Y(1)} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
    <line x1={X(gx)} x2={X(gx)} y1={Y(-1)} y2={Y(-1) + 8} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
    {tick > 0 && (
      <path d={`M ${X(gx) + 30} ${Y(0) - 18} l 16 18 l 34 -42`} fill="none" stroke={C.green} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={tick} />
    )}
  </g>
);

const Gates: React.FC<{ glow?: number[]; ticks?: number[]; colors?: string[] }> = ({ glow = [0, 0, 0], ticks = [0, 0, 0], colors }) => (
  <>
    {GATES.map((g, i) => (
      <Gate key={g} gx={g} glow={glow[i]} tick={ticks[i]} color={colors?.[i]} />
    ))}
  </>
);

const Dot: React.FC<{ x: number; y: number; color: string; label?: string; o?: number; s?: number; dx?: number; dy?: number }> = ({ x, y, color, label, o = 1, s = 1, dx = 0, dy = -34 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={X(x)} cy={Y(y)} r={17 * s} fill={color} stroke="#fff" strokeWidth={5} />
      {label && (
        <text x={X(x) + dx} y={Y(y) + dy} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={54} fill={color}>
          {label}
        </text>
      )}
    </g>
  );

const Mystery: React.FC<{ pulse?: number; o?: number; x?: number; y?: number }> = ({ pulse = 0, o = 1, x = 2, y = 3.6 }) => (
  <text x={X(x)} y={Y(y)} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={110 + pulse * 18} fill={CF} opacity={o}>
    ?
  </text>
);

const Neutral: React.FC<{ o?: number; w?: number; fn?: (x: number) => number }> = ({ o = 1, w = 10, fn = N }) => (
  <>
    <Curve fn={fn} x0={-1.3} x1={1} color={CQ} w={w} o={o} />
    <Curve fn={fn} x0={1} x1={1.5} color={CQ} w={w} o={o} dashed />
  </>
);

// ---------- layout helpers ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; o?: number; end?: number }> = ({ x, y, start, tex, size = 52, color = C.ink, o = 1, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 24}px)`, opacity: p * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      {children}
    </div>
  );
};

const Pilly: React.FC<{ x: number; y: number; start: number; color: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 40, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: p }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${0.6 + 0.4 * p})`, opacity: p, background: color, color: '#fff', borderRadius: 24, padding: '8px 30px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.3)' }}>
      {children}
    </div>
  );
};

const glowAt = (f: number, start: number, dur = 22) => {
  const p = ease(f, start, 8) * (1 - ease(f, start + dur, 14));
  return p;
};

// ---------- the question card (used in several scenes) ----------
const QuestionCard: React.FC<{ scene?: Scene; o?: number }> = ({ scene, o = 1 }) => {
  const f = useCurrentFrame();
  const m = (i: number, t = 0.2) => (scene ? at(scene, i, t) : -1);
  return (
    <Card x={70} y={110} w={900} start={0}>
      <div style={{ opacity: o }}>
        <div><Mark on={m(0, 0.5)}><Tex tex="f(x)=ax^2+bx+c" size={54} /></Mark></div>
        <div style={{ marginTop: 6 }}><Mark on={m(1, 0.25)}><Tex tex="|f(-1)|\le 1" size={54} /></Mark></div>
        <div style={{ marginTop: 2 }}><Mark on={m(1, 0.5)}><Tex tex="|f(0)|\le 1" size={54} /></Mark></div>
        <div style={{ marginTop: 2 }}><Mark on={m(1, 0.8)}><Tex tex="|f(1)|\le 1" size={54} /></Mark></div>
        <div style={{ marginTop: 6 }}><Mark on={m(2, 0.2)}><Tex tex="\text{Largest }f(2)\,?" size={54} /></Mark></div>
      </div>
      <span style={{ display: 'none' }}>{f}</span>
    </Card>
  );
};

const CHOICES = ['3', '5', '7', '9', '11'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const rideEnd = at(scene, 0, 0.95);
  const dx = -1.3 + 2.8 * ease(f, 4, rideEnd - 4);
  const dotShow = ease(f, 0, 6);
  const gl = GATES.map((g) => Math.max(0, 1 - Math.abs(dx - g) / 0.22) * dotShow);
  const lvl = ease(f, t1 + 2, 14);
  const pulse = (Math.sin(Math.max(0, f - t1) / 5) + 1) / 2 * ease(f, t1, 6);
  return (
    <Bg>
      <Stage>
        <Axes />
        <Gates glow={gl} />
        <Neutral />
        <Dot x={dx} y={N(Math.min(dx, 1.5))} color={CF} o={dotShow} />
        <g opacity={lvl}>
          <line x1={X(1.6)} x2={X(2.4)} y1={Y(5)} y2={Y(5)} stroke={C.red} strokeWidth={8} strokeDasharray="22 14" />
          <text x={X(2.4) + 16} y={Y(5) + 18} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={64} fill={C.red}>5</text>
        </g>
        <Mystery pulse={pulse} y={2.8} />
      </Stage>
      <Say x={100} y={250} start={0} size={84} color={C.ink}>Three low gates</Say>
      <Say x={100} y={370} start={at(scene, 0, 0.6)} size={84} color={CF}>then up!</Say>
      <Pilly x={100} y={560} start={t1} color={C.red} size={56}>above 5 or below?</Pilly>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl = [0.25, 0.5, 0.8].map((t) => glowAt(f, at(scene, 1, t)));
  return (
    <Bg>
      <Stage>
        <Axes />
        <Gates glow={gl} />
        <Neutral />
        <Mystery y={2.8} />
      </Stage>
      <QuestionCard scene={scene} />
      <Choices x={70} y={650} start={(i) => at(scene, 3, 0.1 + i * 0.17)} items={CHOICES} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (Math.sin(Math.max(0, f - at(scene, 1, 0.1)) / 14) + 1) / 2 * ease(f, at(scene, 1, 0.1), 20);
  const fn = (x: number) => N(x) + w * (M(x) - N(x));
  const gl = [0.2, 0.4, 0.6].map((t) => glowAt(f, at(scene, 0, t), 40));
  const g1 = ease(f, at(scene, 1, 0.1), 14);
  const guide = ease(f, at(scene, 2, 0.15), 14);
  const rows = [
    { tex: `-1\\le ${tp('f(-1)')}\\le 1`, t: 0.15 },
    { tex: `-1\\le ${tq('f(0)')}\\le 1`, t: 0.45 },
    { tex: `-1\\le ${tr('f(1)')}\\le 1`, t: 0.75 },
  ];
  return (
    <Bg>
      <Stage>
        <Axes />
        <g fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={48} fill={C.ink} textAnchor="end">
          {[1, -1].map((h) => (
            <g key={h}>
              <line x1={X(-1.5)} x2={X(1.4)} y1={Y(h)} y2={Y(h)} stroke={C.muted} strokeWidth={4} strokeDasharray="10 12" opacity={0.6} />
              <text x={X(-1.5) - 20} y={Y(h) + 17}>{h < 0 ? '−1' : h}</text>
            </g>
          ))}
        </g>
        <Gates glow={gl.map((g) => Math.max(g, g1 * 0.5))} />
        <Neutral fn={fn} />
        <g opacity={guide}>
          <line x1={X(2)} x2={X(2)} y1={Y(7.2)} y2={Y(-1.3)} stroke={CF} strokeWidth={6} strokeDasharray="14 12" />
          <path d={`M ${X(2) + 60} ${Y(1.5) } L ${X(2) + 60} ${Y(5) - 10} M ${X(2) + 36} ${Y(5) + 14} L ${X(2) + 60} ${Y(5) - 12} L ${X(2) + 84} ${Y(5) + 14}`} fill="none" stroke={CF} strokeWidth={9} strokeLinecap="round" />
        </g>
        <Mystery o={guide} y={6.2} />
      </Stage>
      {rows.map((r, i) => (
        <TexAt key={i} x={100} y={150 + i * 120} start={at(scene, 0, r.t)} tex={r.tex} size={62} />
      ))}
      <Say x={100} y={560} start={at(scene, 1, 0.2)} size={52} color={C.muted}>no limit anywhere else</Say>
      <Pilly x={100} y={680} start={at(scene, 2, 0.1)} color={CF} size={52}>goal: the height at x = 2</Pilly>
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QuestionCard />
    <Choices x={70} y={650} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
  </Bg>
);

// ---------- solution 1: names ----------
const Sol1Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl = [0, 0.1, 0.2].map((t) => glowAt(f, at(scene, 0, 0.5 + t), 40));
  const dots = [at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.7)];
  return (
    <Bg>
      <Stage>
        <Axes />
        <Gates glow={gl} />
        <Neutral o={0.5} />
        <Dot x={-1} y={N(-1)} color={CP} label="p" o={ease(f, dots[0], 8)} s={0.6 + 0.4 * ease(f, dots[0], 8)} dy={12} dx={-50} />
        <Dot x={0} y={N(0)} color={CQ} label="q" o={ease(f, dots[1], 8)} s={0.6 + 0.4 * ease(f, dots[1], 8)} dy={-32} />
        <Dot x={1} y={N(1)} color={CR} label="r" o={ease(f, dots[2], 8)} s={0.6 + 0.4 * ease(f, dots[2], 8)} dy={12} dx={50} />
      </Stage>
      <TexAt x={100} y={120} start={0} tex="f(x)=ax^2+bx+c" size={54} />
      <Say x={760} y={125} start={at(scene, 0, 0.1)} size={52} color={C.muted}>a, b, c = ?</Say>
      <TexAt x={100} y={225} start={dots[0]} tex={`${tp()}=f(-1)`} size={52} />
      <TexAt x={100} y={300} start={dots[1]} tex={`${tq()}=f(0)`} size={52} />
      <TexAt x={100} y={375} start={dots[2]} tex={`${tr()}=f(1)`} size={52} />
      <Say x={560} y={290} start={dots[2]} size={44} color={C.muted}>each from −1 to 1</Say>
      <TexAt x={100} y={480} start={at(scene, 2, 0.3)} tex={`f(0)=\\cancel{a\\cdot0^2}+\\cancel{b\\cdot0}+c`} size={52} />
      <TexAt x={100} y={560} start={at(scene, 2, 0.75)} tex={`${tq()}=c`} size={56} />
      <TexAt x={100} y={640} start={at(scene, 3, 0.3)} tex={`${tr()}=a+b+c`} size={56} />
      <TexAt x={100} y={720} start={at(scene, 4, 0.3)} tex={`(-1)^2=1,\\ ${tp()}=a-b+c`} size={56} />
    </Bg>
  );
};

// ---------- solution 1: solve ----------
const Tile: React.FC<{ x: number; y: number; w: number; start: number; fromX: number; color: string; tex: string; tex2?: string; flip?: number }> = ({ x, y, w, start, fromX, color, tex, tex2, flip }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  const showB = tex2 !== undefined && flip !== undefined && f >= flip;
  return (
    <div style={{ position: 'absolute', left: fromX + (x - fromX) * p, top: y, width: w, height: 84, opacity: ease(f, start, 8), background: color, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
      <Tex tex={showB ? tex2! : tex} size={50} color="#fff" />
    </div>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = at(scene, 4, 0);
  const old = (ease(f, t4 + 6, 12));
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const flip = at(scene, 5, 0.3);
  return (
    <Bg>
      <TexAt x={100} y={110} start={0} tex={`${col(CF, 'f(2)')}=a\\cdot2^2+b\\cdot2+c=4a+2b+c`} size={56} />
      {/* working rows, fade when the tiles come */}
      <div style={{ opacity: 1 - old }}>
        <TexAt x={100} y={230} start={k(1)} tex={`${tr()}-${tq()}=(a+b+c)-c=a+b`} size={52} />
        <TexAt x={100} y={330} start={k(2)} tex={`${tp()}+${tr()}=(a\\cancel{-b}+c)+(a\\cancel{+b}+c)`} size={50} />
        <TexAt x={190} y={405} start={k(2, 0.7)} tex="=2a+2c" size={52} />
        <TexAt x={100} y={510} start={k(3, 0.25)} tex={`2${tq()}=2c`} size={52} />
        <TexAt x={100} y={595} start={k(3, 0.65)} tex={`${tp()}+${tr()}-2${tq()}=2a`} size={52} />
      </div>
      {/* tiles */}
      <Tile x={100} y={230} w={200} start={k(4, 0.05)} fromX={1400} color={CD} tex="a+b" tex2="r-q" flip={flip} />
      <Tile x={320} y={230} w={200} start={k(4, 0.2)} fromX={1400} color={CD} tex="a+b" tex2="r-q" flip={flip} />
      <Tile x={540} y={230} w={300} start={k(4, 0.35)} fromX={1400} color={C.green} tex="2a" tex2="p+r-2q" flip={flip} />
      <Tile x={860} y={230} w={110} start={k(4, 0.5)} fromX={1400} color={CQ} tex="c" tex2="q" flip={flip} />
      <TexAt x={100} y={345} start={k(4, 0.6)} tex="2(a+b)+2a+c=4a+2b+c" size={54} />
      <Say x={1020} y={350} start={k(4, 0.8)} size={64} color={C.green}>✓</Say>
      <TexAt x={100} y={470} start={flip} tex={`2(${tr()}-${tq()})+(${tp()}+${tr()}-2${tq()})+${tq()}`} size={52} />
      <TexAt x={100} y={555} start={flip + 20} tex={`=2${tr()}-2${tq()}+${tp()}+${tr()}-2${tq()}+${tq()}`} size={52} />
      <TexAt x={1000} y={640} start={k(6, 0.15)} tex={`2${tr()}+${tr()}=3${tr()}`} size={52} />
      <TexAt x={1000} y={720} start={k(6, 0.35)} tex={`-2${tq()}-2${tq()}+${tq()}=-3${tq()}`} size={52} />
      <TexAt x={100} y={660} start={k(6, 0.5)} tex={`${col(CF, 'f(2)')}=3${tr()}-3${tq()}+${tp()}`} size={66} />
      <BoxAround x={85} y={645} w={790} h={110} start={k(6, 0.6)} />
    </Bg>
  );
};

const BoxAround: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.primary }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `8px solid ${color}`, borderRadius: 24, boxSizing: 'border-box', opacity: p }} />;
};

// ---------- solution 1: bound ----------
const Sol1Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const arrow = ease(f, k(1, 0.55), 20);
  return (
    <Bg>
      <TexAt x={120} y={145} start={0} tex={`${col(CF, 'f(2)')}=3${tr()}-3${tq()}+${tp()}`} size={72} />
      <BoxAround x={95} y={130} w={800} h={125} start={0} />
      <TexAt x={100} y={300} start={k(0, 0.3)} tex={`${tr()}\\le1`} size={60} />
      <TexAt x={100} y={400} start={k(0, 0.6)} tex={`3${tr()}\\le3`} size={60} />
      <TexAt x={680} y={300} start={k(1, 0.3)} tex={`${tq()}\\ge-1`} size={60} />
      <TexAt x={680} y={400} start={k(1, 0.55)} tex={`-3${tq()}\\le3`} size={60} />
      <TexAt x={680} y={495} start={k(1, 0.75)} tex={`-3\\cdot(-1)=+3`} size={48} color={C.muted} />
      <svg style={{ position: 'absolute', left: 1020, top: 280, width: 150, height: 260, opacity: arrow }} viewBox="0 0 150 260">
        <line x1={75} y1={20} x2={75} y2={200} stroke={CQ} strokeWidth={9} strokeLinecap="round" />
        <path d="M45 170 L75 215 L105 170" stroke={CQ} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <TexAt x={1300} y={300} start={k(2, 0.15)} tex={`${tp()}\\le1`} size={60} />
      <TexAt x={100} y={640} start={k(2, 0.45)} tex={`f(2)\\le3+3+1`} size={64} />
      <TexAt x={720} y={640} start={k(2, 0.8)} tex="=7" size={64} />
      <Pilly x={100} y={760} start={k(2, 0.85)} color={C.violet} size={44}>a limit: can we reach it?</Pilly>
    </Bg>
  );
};

// ---------- solution 1: reach ----------
const Sol1Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const mv = ease(f, k(0, 0.3), 40);
  const lerp = (a: number, b: number) => a + (b - a) * mv;
  const t3 = k(3, 0.1);
  const draw = ease(f, t3, 60);
  const x1 = f < k(4, 0) ? -1.2 + 2.5 * draw : 1.3 + 0.7 * ease(f, k(4, 0.05), 50);
  const fn = (x: number) => 2 * x * x - 1;
  const ticks = GATES.map((_, i) => ease(f, t3 + 25 + i * 10, 8));
  const dotsOn = ease(f, k(4, 0.5), 8);
  return (
    <Bg>
      <Stage>
        <Axes />
        <Gates ticks={ticks} />
        <Neutral o={1 - mv} />
        <Curve fn={fn} x0={-1.2} x1={x1} color={CF} w={12} o={ease(f, t3, 4)} />
        <Dot x={-1} y={lerp(N(-1), 1)} color={CP} label="p" dx={-50} dy={12} />
        <Dot x={0} y={lerp(N(0), -1)} color={CQ} label="q" dy={-32} s={1 - 0.25 * mv} />
        <Dot x={1} y={lerp(N(1), 1)} color={CR} label="r" dx={50} dy={12} />
        <Dot x={2} y={7} color={CF} o={dotsOn} label="f(2)" dx={-56} dy={-6} />
      </Stage>
      <TexAt x={100} y={110} start={k(0, 0.4)} tex={`${tp()}=1,\\ ${tq()}=-1,\\ ${tr()}=1`} size={54} />
      <TexAt x={100} y={190} start={k(1, 0.1)} tex={`c=${tq()}=-1`} size={52} />
      <TexAt x={100} y={260} start={k(1, 0.4)} tex={`2a=${tp()}+${tr()}-2${tq()}`} size={50} />
      <TexAt x={190} y={325} start={k(1, 0.55)} tex="=1+1-2(-1)=1+1+2=4" size={50} />
      <TexAt x={100} y={392} start={k(1, 0.8)} tex="a=2" size={56} />
      <TexAt x={100} y={470} start={k(2, 0.1)} tex={`a+b=${tr()}-${tq()}=1-(-1)=2`} size={52} />
      <TexAt x={100} y={537} start={k(2, 0.5)} tex="2+b=2" size={52} />
      <TexAt x={100} y={604} start={k(2, 0.8)} tex="b=0" size={56} />
      <TexAt x={100} y={680} start={t3} tex={`f(x)=${col(CF, '2x^2-1')}`} size={66} />
      <TexAt x={100} y={765} start={k(4, 0.1)} tex={`${col(CF, 'f(2)')}=2\\cdot2^2-1=8-1=7`} size={56} />
      <Chip x={1600} y={130} start={k(4, 0.88)} color={C.green}>7 · C</Chip>
      <Confetti x={1550} y={260} start={k(4, 0.88)} seed={7} />
      <Chime start={k(4, 1)} />
    </Bg>
  );
};

// ---------- solution 2: steps ----------
const Sol2Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const xs = [-1, 0, 1, 2];
  const hs = xs.map(N);
  const cols = [CP, CQ, CR, CF];
  const names = ['p', 'q', 'r', 'f(2)'];
  const arrows = [k(0, 0.4), k(0, 0.6), k(0, 0.8)];
  const arcs = [k(3, 0.2), k(3, 0.35), k(3, 0.5)];
  const arrowLabels = [`q-p`, `r-q`, `f(2)-r`];
  const hi = [k(1, 0.1), k(2, 0.1), k(2, 0.55)];
  return (
    <Bg>
      <Stage>
        <Axes />
        <Curve fn={N} x0={-1.3} x1={2} color={CQ} w={6} o={0.25} />
        {xs.map((x, i) => (
          <g key={x} opacity={ease(f, 0, 10)}>
            <line x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(hs[i])} stroke={cols[i]} strokeWidth={16} strokeLinecap="round" />
            <Dot x={x} y={hs[i]} color={cols[i]} label={names[i]} dy={-30} dx={i === 3 ? -4 : 0} />
          </g>
        ))}
        {[0, 1, 2].map((i) => {
          const p = ease(f, arrows[i], 12);
          const x0 = X(xs[i]) + 20;
          const x1 = X(xs[i + 1]) - 20;
          const y = Y(6.6);
          return p > 0 ? (
            <g key={i} opacity={p}>
              <line x1={x0} x2={x0 + (x1 - x0) * p} y1={y} y2={y} stroke={CD} strokeWidth={9} strokeLinecap="round" />
              <path d={`M ${x1 - 24} ${y - 20} L ${x1} ${y} L ${x1 - 24} ${y + 20}`} fill="none" stroke={CD} strokeWidth={9} strokeLinecap="round" opacity={p > 0.9 ? 1 : 0} />
            </g>
          ) : null;
        })}
        {[0, 1].map((i) => (
          <g key={i} opacity={ease(f, arcs[i], 12)}>
            <path d={`M ${X(xs[i]) + 20} ${Y(5.6)} Q ${(X(xs[i]) + X(xs[i + 1])) / 2} ${Y(5.0)} ${X(xs[i + 1]) - 20} ${Y(5.6)}`} fill="none" stroke={CG} strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
      </Stage>
      {/* arrow labels on graph */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: X(xs[i] + 0.5) + [-14, -10, 32][i], transform: 'translateX(-50%)', whiteSpace: 'nowrap', top: Y(6.6) - 108, opacity: ease(f, hi[i] - 4, 10), fontSize: 48, fontWeight: 800 }}>
          <Tex tex={arrowLabels[i]} size={48} color={CD} />
        </div>
      ))}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: X(xs[i] + 0.5) - 60, width: 120, textAlign: 'center', top: Y(5.0) + 6, opacity: ease(f, arcs[i], 12) }}>
          <Tex tex="+2a" size={48} color={CG} />
        </div>
      ))}
      <TexAt x={100} y={130} start={hi[0]} tex={`${tq()}-${tp()}=c-(a-b+c)=b-a`} size={50} />
      <TexAt x={100} y={230} start={hi[1]} tex={`${tr()}-${tq()}=(a+b+c)-c=b+a`} size={50} />
      <TexAt x={100} y={330} start={hi[2]} tex={`f(2)-${tr()}=(4a+2b+c)-(a+b+c)`} size={50} />
      <TexAt x={190} y={400} start={hi[2] + 14} tex="=b+3a" size={50} />
      <Pilly x={100} y={540} start={arcs[2]} color={CG} size={52}>growth = 2a</Pilly>
    </Bg>
  );
};

// ---------- solution 2: push ----------
const Bar: React.FC<{ x: number; y: number; w: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, w, start, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 70, background: color, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap', color: '#fff', fontSize: 44, fontWeight: 900 }}>
      {p > 0.8 && children}
    </div>
  );
};

const Sol2Push: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const out = 1 - ease(f, k(4, 0), 14);
  const xs = [-1, 0, 1, 2];
  const hs = [1, -1, 1, 7];
  const cols = [CP, CQ, CR, CF];
  const g = ease(f, k(3, 0.2), 14);
  return (
    <Bg>
      <Stage>
        <Axes />
        <g opacity={g}>
          <Curve fn={(x) => 2 * x * x - 1} x0={-1.2} x1={2} color={CF} w={8} o={0.4} />
          {xs.map((x, i) => (
            <g key={x}>
              <line x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(hs[i])} stroke={cols[i]} strokeWidth={14} strokeLinecap="round" />
              <Dot x={x} y={hs[i]} color={cols[i]} s={hs[i] === -1 ? 0.75 : 1} />
            </g>
          ))}
        </g>
      </Stage>
      <div style={{ opacity: g * out }}>
        {['−2', '+2', '+6'].map((s, i) => (
          <div key={s} style={{ position: 'absolute', left: X(xs[i] + 0.5) - 60, width: 120, textAlign: 'center', top: Y(7.0) - 6, fontSize: 52, fontWeight: 900, color: CD }}>{s}</div>
        ))}
        {['+4', '+4'].map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: X(xs[i + 1] + 0.5) - 60 - 0, width: 120, textAlign: 'center', top: Y(7.0) + 52, fontSize: 52, fontWeight: 900, color: CG }}>{s}</div>
        ))}
      </div>
      <div style={{ opacity: out }}>
        <TexAt x={100} y={105} start={k(0, 0.15)} tex={`${col(CF, 'f(2)')}=${tr()}+(${tr()}-${tq()})+\\text{growth}`} size={50} />
        <Bar x={100} y={195} w={120} start={k(0, 0.4)} color={CR}>r</Bar>
        <Bar x={225} y={195} w={240} start={k(0, 0.55)} color={CD}>change</Bar>
        <Bar x={470} y={195} w={420} start={k(0, 0.7)} color={CG}>growth</Bar>
        <TexAt x={100} y={285} start={k(0, 0.8)} tex="\text{next change}=\text{last change}+\text{growth}" size={44} color={C.muted} />
        <TexAt x={100} y={350} start={k(1, 0.2)} tex={`${tr()}\\le1`} size={52} />
        <TexAt x={100} y={420} start={k(1, 0.6)} tex={`${tr()}-${tq()}\\le1-(-1)=2`} size={52} />
        <TexAt x={100} y={510} start={k(2, 0.15)} tex={`\\text{growth}=(${tr()}-${tq()})-(${tq()}-${tp()})`} size={50} />
        <TexAt x={100} y={580} start={k(2, 0.4)} tex={`${tq()}-${tp()}\\ge-1-1=-2`} size={50} />
        <TexAt x={100} y={650} start={k(2, 0.7)} tex={`\\text{growth}\\le2-(-2)=4`} size={50} />
        <TexAt x={100} y={730} start={k(3, 0.15)} tex={`f(2)\\le1+2+4=7`} size={56} />
      </div>
      <Chip x={1590} y={130} start={k(3, 0.7)} color={C.green}>7 · C ✓</Chip>
      <Card x={100} y={170} w={1100} start={k(4, 0.1)} color={CD}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>Target is the next step <span style={{ color: CD }}>→</span> watch the changes</div>
      </Card>
      <Card x={100} y={360} w={1100} start={k(4, 0.55)} color={CQ}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>Any target <span style={{ color: CQ }}>→</span> build it from p, q, r</div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Win: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10) * (1 - ease(f, b, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: p }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => at(scene, i, 1);
  // line windows: A 0, B 1, E 2-4, D 5
  const win = [
    [0, e(0)],
    [L(1), e(1)],
    [L(2), e(4)],
    [L(5), scene.frames],
  ];
  const strikes = ['A', 'B', 'E', 'D'].map((_, i) => ease(f, win[i][1] - 6, 10));
  const chipAt = [L(0), L(0), L(0), L(0), L(0)];
  const order = [0, 1, 4, 3]; // choices struck in order A, B, E, D
  const w = (i: number) => ({ a: win[i][0] + 2, b: i === 3 ? 99999 : win[i][1] + 6 });
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 80, top: 110, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => {
          const si = order.indexOf(i);
          const s = si >= 0 ? strikes[si] : 0;
          return (
            <div key={i} style={{ ...fadeUp(f, chipAt[i], 10), position: 'relative', background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: 1 - 0.55 * s }}>
              <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
              {s > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 6, background: C.red, borderRadius: 3, transform: 'scaleX(1)' }} />}
            </div>
          );
        })}
      </div>
      {/* graph (shared) */}
      <Stage>
        <Axes />
        <Gates />
      </Stage>
      {/* A */}
      <Win a={w(0).a} b={w(0).b}>
        <Stage>
          <Curve fn={(x) => 2 * x * x - 1} x0={-1.2} x1={2} color={CF} w={8} o={0.35 * ease(f, L(0, 0.5), 20)} />
          <line x1={X(0)} y1={Y(-1)} x2={X(0) + (X(2) - X(0)) * ease(f, L(0, 0.15), 30)} y2={Y(-1) + (Y(3) - Y(-1)) * ease(f, L(0, 0.15), 30)} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          <Dot x={2} y={3} color={C.red} o={ease(f, L(0, 0.6), 10)} />
        </Stage>
        <TexAt x={100} y={260} start={L(0, 0.2)} tex="y=2x-1" size={60} />
        <TexAt x={100} y={360} start={L(0, 0.5)} tex="2\cdot2-1=3" size={60} />
        <Say x={100} y={470} start={L(0, 0.75)} size={46} color={C.muted}>a straight line misses gate −1</Say>
      </Win>
      {/* B */}
      <Win a={w(1).a} b={w(1).b}>
        <Stage>
          <Curve fn={(x) => x * x + x - 1} x0={-1.3} x1={2} color={C.red} w={9} o={ease(f, L(1, 0.3), 16)} />
          <Dot x={-1} y={-1} color={CP} label="p" dx={-44} dy={14} s={0.75} o={ease(f, L(1, 0.1), 8)} />
          <Dot x={0} y={-1} color={CQ} s={0.75} o={ease(f, L(1, 0.1), 8)} />
          <Dot x={1} y={1} color={CR} o={ease(f, L(1, 0.1), 8)} />
          <Dot x={2} y={5} color={C.red} o={ease(f, L(1, 0.5), 8)} />
          <g opacity={ease(f, L(1, 0.5), 12)} stroke={CP} strokeWidth={9} strokeLinecap="round" fill="none">
            <line x1={X(-1) - 60} y1={Y(-0.8)} x2={X(-1) - 60} y2={Y(0.8)} />
            <path d={`M ${X(-1) - 82} ${Y(0.8) + 24} L ${X(-1) - 60} ${Y(0.8)} L ${X(-1) - 38} ${Y(0.8) + 24}`} />
          </g>
        </Stage>
        <TexAt x={100} y={260} start={L(1, 0.15)} tex={`${tp()}=-1,\\ ${tq()}=-1,\\ ${tr()}=1`} size={54} />
        <TexAt x={100} y={360} start={L(1, 0.5)} tex={`3\\cdot1-3(-1)+(-1)=5`} size={54} />
      </Win>
      {/* E */}
      <Win a={w(2).a} b={w(2).b}>
        <TexAt x={100} y={250} start={L(2, 0.4)} tex="a\le2" size={58} />
        <TexAt x={400} y={256} start={L(2, 0.45)} tex={`2a=${tp()}+${tr()}-2${tq()}\\le4`} size={50} />
        <TexAt x={100} y={340} start={L(2, 0.65)} tex="b\le1" size={58} />
        <TexAt x={400} y={346} start={L(2, 0.7)} tex={`2b=${tr()}-${tp()}\\le2`} size={50} />
        <TexAt x={100} y={430} start={L(2, 0.85)} tex="c\le1" size={58} />
        <TexAt x={400} y={436} start={L(2, 0.9)} tex={`c=${tq()}\\le1`} size={50} />
        <TexAt x={100} y={560} start={L(3, 0.45)} tex="4\cdot2+2\cdot1+1=8+2+1=11" size={56} />
        <Pilly x={100} y={660} start={L(3, 0.8)} color={C.red} size={44}>never all on one curve</Pilly>
        <TexAt x={100} y={760} start={L(4, 0.2)} tex={`a=2\\to ${tq()}=-1\\to c=-1`} size={52} />
        <TexAt x={880} y={760} start={L(4, 0.6)} tex="\cancel{c=1}" size={52} color={C.red} />
      </Win>
      {/* D */}
      <Win a={w(3).a} b={w(3).b}>
        <Stage>
          <Curve fn={(x) => 2 * x * x + 1} x0={-1.3} x1={1.8} color={C.red} w={9} o={ease(f, L(5, 0.2), 20)} />
          <Dot x={1} y={3} color={C.red} o={ease(f, L(5, 0.6), 8)} />
          <g opacity={ease(f, L(5, 0.7), 8)} stroke={C.red} strokeWidth={10} strokeLinecap="round">
            <line x1={X(1) + 36} y1={Y(3) - 26} x2={X(1) + 76} y2={Y(3) + 14} />
            <line x1={X(1) + 76} y1={Y(3) - 26} x2={X(1) + 36} y2={Y(3) + 14} />
          </g>
        </Stage>
        <TexAt x={100} y={260} start={L(5, 0.2)} tex="2\cdot2^2+1=9" size={60} />
        <TexAt x={100} y={360} start={L(5, 0.7)} tex="f(1)=3>1" size={60} color={C.red} />
      </Win>
    </Bg>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ scene: Scene; ask?: number }> = ({ scene, ask }) => (
  <Card x={70} y={110} w={900} start={0}>
    <Tex tex="f(x)=ax^2+bx+c" size={54} />
    <div style={{ marginTop: 4 }}><Tex tex="|f(-1)|\le1,\ |f(0)|\le1,\ |f(1)|\le1" size={46} /></div>
    <div style={{ marginTop: 4, opacity: ask === undefined ? 1 : ease(useCurrentFrame(), ask, 12) }}><Mark on={ask ?? 0}><Tex tex={`\\text{Largest }${col(CF, 'f(3)')}\\,?`} size={54} /></Mark></div>
    <span style={{ display: 'none' }}>{scene.id}</span>
  </Card>
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl = [0.2, 0.4, 0.6].map((t) => glowAt(f, at(scene, 0, t), 30));
  return (
    <Bg>
      <Stage>
        <Axes max={3} />
        <Gates glow={gl} />
        <Mystery x={3} o={ease(f, at(scene, 1, 0.3), 12)} />
      </Stage>
      <VariantCard scene={scene} ask={at(scene, 1, 0.3)} />
      <Pilly x={100} y={560} start={at(scene, 0, 0.1)} color={C.violet} size={56}>Your turn!</Pilly>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VariantCard scene={scene} />
    <TexAt x={100} y={470} start={4} tex={`a+b=${tr()}-${tq()}`} size={52} color={C.muted} />
    <TexAt x={100} y={555} start={14} tex={`2a=${tp()}+${tr()}-2${tq()}`} size={52} color={C.muted} />
    <TexAt x={100} y={640} start={24} tex={`c=${tq()}`} size={52} color={C.muted} />
    <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
  </Bg>
);

const VariantA: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0.3) => at(scene, i, t);
  return (
    <Bg>
      <TexAt x={100} y={110} start={k(0, 0.2)} tex={`${col(CF, 'f(3)')}=9a+3b+c`} size={54} />
      <TexAt x={100} y={200} start={k(1, 0.2)} tex={`3(a+b)=3a+3b=3${tr()}-3${tq()}`} size={50} />
      <TexAt x={100} y={290} start={k(2, 0.1)} tex="9a-3a=6a" size={50} />
      <TexAt x={100} y={370} start={k(2, 0.45)} tex={`6a=3\\cdot2a=3${tp()}+3${tr()}-6${tq()}`} size={50} />
      <TexAt x={100} y={460} start={k(3, 0.1)} tex={`c=${tq()}`} size={50} />
      <TexAt x={100} y={540} start={k(3, 0.3)} tex={`f(3)=3${tr()}-3${tq()}+3${tp()}+3${tr()}-6${tq()}+${tq()}`} size={46} />
      <TexAt x={100} y={625} start={k(3, 0.65)} tex={`=${col(CF, `6${tr()}-8${tq()}+3${tp()}`)}`} size={56} />
      <TexAt x={560} y={640} start={k(3, 0.8)} tex="-3-6+1=-8" size={44} color={C.muted} />
      <TexAt x={1000} y={200} start={k(4, 0.15)} tex={`${tp()}=1,\\ ${tq()}=-1,\\ ${tr()}=1`} size={54} />
      <TexAt x={1000} y={290} start={k(4, 0.5)} tex="f(3)\le6+8+3=17" size={56} />
      <TexAt x={1000} y={440} start={k(5, 0.2)} tex="2\cdot3^2-1=18-1=17" size={56} />
      <Chip x={1280} y={580} start={k(5, 0.88)} color={C.green}>17</Chip>
      <Chime start={k(5, 1)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0.3) => at(scene, i, t);
  const g = ease(f, k(1, 0.1), 16);
  const ticks = GATES.map((_, i) => ease(f, k(1, 0.4 + i * 0.1), 8));
  return (
    <Bg>
      <Stage>
        <g opacity={g}>
          <Axes />
          <Gates ticks={ticks} />
          <Curve fn={(x) => 2 * x * x - 1} x0={-1.2} x1={2} color={CF} w={12} />
          <Dot x={2} y={7} color={CF} />
        </g>
      </Stage>
      <TexAt x={100} y={150} start={k(0, 0.1)} tex={`1.\\ f(2)=3${tr()}-3${tq()}+${tp()}`} size={54} />
      <TexAt x={100} y={270} start={k(0, 0.6)} tex="2.\ \text{push: }3+3+1" size={54} />
      <TexAt x={100} y={390} start={k(1, 0.1)} tex="3.\ \text{one curve: }2x^2-1" size={54} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-names': Sol1Names,
  'sol1-solve': Sol1Solve,
  'sol1-bound': Sol1Bound,
  'sol1-reach': Sol1Reach,
  'sol2-steps': Sol2Steps,
  'sol2-push': Sol2Push,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const TX = (x: number) => 190 + 150 * x;
  const TY = (y: number) => 400 - 100 * y;
  const d = (x0: number, x1: number) =>
    range(41)
      .map((i) => {
        const x = x0 + ((x1 - x0) * i) / 40;
        return `${i ? 'L' : 'M'} ${TX(x)} ${TY(N(x))}`;
      })
      .join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where', 'Does it', <span key="b" style={{ color: C.red }}>Land?</span>]}>
      <svg viewBox="-30 60 730 600" style={{ width: '100%', height: '100%' }}>
        <line x1={TX(-1.5)} x2={TX(2.3)} y1={TY(0)} y2={TY(0)} stroke={C.line} strokeWidth={6} />
        {GATES.map((g) => (
          <g key={g}>
            <rect x={TX(g) - 12} y={TY(1)} width={24} height={TY(-1) - TY(1)} rx={12} fill={C.primary} opacity={0.35} />
            <line x1={TX(g)} x2={TX(g)} y1={TY(1) - 38} y2={TY(1)} stroke={C.ink} strokeWidth={20} strokeLinecap="round" />
            <line x1={TX(g)} x2={TX(g)} y1={TY(-1)} y2={TY(-1) + 38} stroke={C.ink} strokeWidth={20} strokeLinecap="round" />
          </g>
        ))}
        <path d={d(-1.3, 1)} fill="none" stroke={C.violet} strokeWidth={22} strokeLinecap="round" />
        <path d={d(1, 1.5)} fill="none" stroke={C.violet} strokeWidth={22} strokeLinecap="round" strokeDasharray="4 34" />
        <text x={TX(2.1)} y={TY(2.2)} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={220} fill={C.primary}>?</text>
        <g fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={60} fill={C.ink} textAnchor="middle">
          {[-1, 0, 1, 2].map((v) => (
            <text key={v} x={TX(v)} y={TY(0) + 225}>{v < 0 ? '−1' : v}</text>
          ))}
        </g>
      </svg>
    </ThumbFrame>
  );
};
