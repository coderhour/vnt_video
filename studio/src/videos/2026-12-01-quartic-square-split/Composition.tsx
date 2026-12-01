import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-quartic-square-split';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const BOWL = C.violet;
const LINE = C.primary;
const GREY = '#8a91a0';
const RED = C.red;
type Pt = [number, number];

// ---------- the bowl + line plane (math coordinates, y up, not equal scale) ----------

const PX = (x: number) => 320 + 200 * x;
const PY = (y: number) => 830 - 10.6 * (y + 12);
const fBowl = (x: number) => x ** 4 + 3;
const fLine = (x: number) => 12 * x;

const solve = (g: (x: number) => number, a: number, b: number) => {
  let lo = a;
  let hi = b;
  const sl = Math.sign(g(lo));
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (Math.sign(g(m)) === sl) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
const R1 = solve((x) => x ** 4 - 12 * x + 3, 0, 1);
const R2 = solve((x) => x ** 4 - 12 * x + 3, 2, 3);
const C1: Pt = [PX(R1), PY(fLine(R1))]; // about (370, 671)
const C2: Pt = [PX(R2), PY(fLine(R2))]; // about (760, 423)

const pathOf = (fx: (x: number) => number, x0: number, x1: number, mx: (x: number) => number, my: (y: number) => number, n = 140) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += `${i ? 'L' : 'M'}${mx(x).toFixed(1)} ${my(fx(x)).toFixed(1)} `;
  }
  return d;
};
const BOWL_D = pathOf(fBowl, -1, 2.7, PX, PY);
const LINE_D = `M${PX(-1)} ${PY(-12)} L${PX(3)} ${PY(36)}`;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; bold?: number }> = ({ p, text, color = C.ink, size = 44, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number; ring?: boolean }> = ({ p, color, r = 12, o = 1, ring }) =>
  o <= 0 ? null : ring ? <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} /> : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.bg} strokeWidth={3} />;

const draw = (p: number): React.SVGAttributes<SVGPathElement> => ({ pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p });

const Plane: React.FC<{ axes?: number; bowl?: number; line?: number; ticks?: boolean; id?: string }> = ({ axes = 1, bowl = 1, line = 1, ticks = true, id = 'pl' }) => (
  <g>
    <defs>
      <clipPath id={id}>
        <rect x={120} y={173} width={800} height={657} />
      </clipPath>
    </defs>
    <g opacity={axes}>
      <line x1={120} y1={PY(0)} x2={940} y2={PY(0)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <line x1={PX(0)} y1={173} x2={PX(0)} y2={830} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      {ticks && (
        <>
          {[
            [-1, '-1'],
            [0, '0'],
            [0.5, '1/2'],
            [1, '1'],
            [2, '2'],
            [2.5, '2½'],
            [3, '3'],
          ].map(([x, t]) => (
            <g key={t}>
              <line x1={PX(x as number)} y1={PY(0) - 9} x2={PX(x as number)} y2={PY(0) + 9} stroke={C.ink} strokeWidth={4} />
              <Lbl p={[PX(x as number), PY(0) + 40]} text={t as string} size={48} color={C.muted} />
            </g>
          ))}
          {[10, 20, 30, 40].map((y) => (
            <g key={y}>
              <line x1={PX(0) - 9} y1={PY(y)} x2={PX(0) + 9} y2={PY(y)} stroke={C.ink} strokeWidth={4} />
              <Lbl p={[PX(0) - 18, PY(y)]} text={String(y)} size={48} color={C.muted} anchor="end" />
            </g>
          ))}
        </>
      )}
    </g>
    <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {bowl > 0 && <path d={BOWL_D} stroke={BOWL} strokeWidth={8} {...draw(bowl)} />}
      {line > 0 && <path d={LINE_D} stroke={LINE} strokeWidth={8} {...draw(line)} />}
    </g>
  </g>
);

// ---------- Maya's graph: f(x) = x^4 - 12x + 3 inside a phone / app frame ----------

const IY = (y: number) => 780 - 17.66 * (y + 12);
const F_D = pathOf((x) => x ** 4 - 12 * x + 3, -1, 3, PX, IY, 160);
const I1: Pt = [PX(R1), IY(0)];
const I2: Pt = [PX(R2), IY(0)];

const Inset: React.FC<{ o?: number; typed?: number; dots?: number; badges?: number; glow?: number; rlabels?: number; curve?: number }> = ({ o = 1, typed = 1, dots = 0, badges = 0, glow = 0, rlabels = 0, curve = 1 }) => {
  const f = useCurrentFrame();
  const pulse = 14 + 6 * Math.abs(Math.sin(f / 8)) * (dots > 0 ? 1 : 0);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <defs>
            <clipPath id="inset-clip">
              <rect x={100} y={215} width={840} height={565} />
            </clipPath>
          </defs>
          <rect x={80} y={110} width={880} height={700} rx={44} fill={C.card} stroke={C.line} strokeWidth={6} />
          <path d="M80 154 a44 44 0 0 1 44 -44 h792 a44 44 0 0 1 44 44 v46 h-880 z" fill={C.violetSoft} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={125 + i * 32} cy={155} r={9} fill={[RED, C.amber, LINE][i]} />
          ))}
          <line x1={100} y1={IY(0)} x2={940} y2={IY(0)} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <line x1={PX(0)} y1={215} x2={PX(0)} y2={780} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <Lbl p={[920, IY(0) - 32]} text="x" size={44} color={C.muted} />
          <Lbl p={[PX(0) + 36, 240]} text="y" size={44} color={C.muted} />
          <g clipPath="url(#inset-clip)">
            <path d={F_D} fill="none" stroke={BOWL} strokeWidth={9} strokeLinecap="round" {...draw(curve)} />
          </g>
          {glow > 0 &&
            [I1, I2].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={34 + 6 * Math.sin(f / 6)} fill={C.primarySoft} stroke={LINE} strokeWidth={5} opacity={glow} />)}
          {[I1, I2].map((p, i) => (
            <Dot key={i} p={p} color={C.ink} r={pulse} o={dots} />
          ))}
          {[
            [I1[0] + 62, I1[1] - 62],
            [I2[0] - 62, I2[1] - 62],
          ].map((p, i) => (
            <g key={i} opacity={badges}>
              <circle cx={p[0]} cy={p[1]} r={34} fill={C.amber} />
              <text x={p[0]} y={p[1]} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">
                ?
              </text>
            </g>
          ))}
          {rlabels > 0 && (
            <>
              <Lbl p={[I1[0], I1[1] + 52]} text="r₁" size={52} o={rlabels} />
              <Lbl p={[I2[0], I2[1] + 52]} text="r₂" size={52} o={rlabels} />
            </>
          )}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 215, top: 118, whiteSpace: 'nowrap', opacity: o, clipPath: `inset(0 ${(1 - typed) * 100}% 0 0)` }}>
        <Tex tex={T`y = x^4 - 12x + 3`} size={56} />
      </div>
    </>
  );
};

// ---------- HTML helpers ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; align?: 'l' | 'c' | 'r' }> = ({ y, tex, start, x = 1000, size = 56, color = C.ink, out, align = 'l' }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const tr = align === 'c' ? 'translateX(-50%)' : align === 'r' ? 'translateX(-100%)' : '';
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${tr} ${s.transform}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TexAt: React.FC<{ p: Pt; tex: string; start: number; size?: number; out?: number; anchor?: 'c' | 'l' | 'r'; color?: string }> = ({ p, tex, start, size = 52, out, anchor = 'c', color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${tx}, -50%)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A coloured tag pill with fade-in (and optional fade-out). */
const Tag: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 40, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; out?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, h, start, out, border, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, borderRadius: 28, border: border ? `7px solid ${border}` : undefined, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', padding: '22px 34px', boxSizing: 'border-box' }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; tex: string }> = ({ x, y, start, out, size = 72, tex }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${C.green}`, borderRadius: 22, padding: '8px 30px', opacity: o, whiteSpace: 'nowrap', background: C.card, transform: `scale(${0.9 + 0.1 * o})` }}>
      <Tex tex={tex} size={size} color={C.green} />
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; color?: string }> = ({ x, y, start, size = 64, color = C.green }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const red = (s: string) => col(RED, s);
const vio = (s: string) => col(BOWL, s);
const grn = (s: string) => col(C.green, s);
const gry = (s: string) => col(GREY, s);

// =====================================================================================
// intro, question, asked, try1
// =====================================================================================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const typed = ease(f, at(scene, 0, 0.1), 60);
  const l2 = at(scene, 1, 0.1);
  return (
    <>
      <Inset typed={typed} dots={ease(f, l2, 10)} badges={ease(f, l2 + 10, 10)} />
      <Tag x={1030} y={300} color={C.violet} start={at(scene, 0, 0.3)} size={52}>
        Maya&apos;s graphing app
      </Tag>
      <Eq x={1030} y={420} start={at(scene, 0, 0.5)} size={72} tex={T`f(x) = x^4 - 12x + 3`} />
      <Tag x={1030} y={600} color={C.green} start={l2 + 6} size={56}>
        2 crossings
      </Tag>
      <Text x={1030} y={700} w={800} size={64} weight={900} style={fadeUp(f, at(scene, 1, 0.75))}>
        Where?
      </Text>
    </>
  );
};

const QCard: React.FC<{ scene?: Scene; start: number; marks?: boolean; pulse?: number }> = ({ scene, start, marks, pulse = 0 }) => {
  const f = useCurrentFrame();
  const m1 = scene ? at(scene, 1, 0.55) : -30;
  const m2 = scene ? at(scene, 1, 0.9) : -30;
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  const eqPulse = 1 + 0.07 * pulse;
  return (
    <Card x={990} y={110} w={890} start={start}>
      <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.55 }}>
        The sum of the <Mk on={m1}>real roots</Mk> of{' '}
        <span style={{ display: 'inline-block', transform: `scale(${eqPulse})`, outline: pulse > 0 ? `5px solid ${LINE}` : 'none', borderRadius: 12, padding: '0 8px' }}>
          <Tex tex={T`x^4 - 12x + 3 = 0`} size={56} />
        </span>{' '}
        can be written as{' '}
        <Mk on={m2}>
          <Tex tex={T`\sqrt{k}`} size={56} />
        </Mk>
        . What is <Tex tex="k" size={52} />?
      </div>
      <div style={{ display: 'none' }}>{f}</div>
    </Card>
  );
};

const CHOICES = ['3', '6', '12', '24', '36'];

const ChipGrid: React.FC<{ y: number; x?: number; bump: (i: number) => number; start: number }> = ({ y, x = 990, bump, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const b = bump(i);
        const cx = x + (i % 3) * 300;
        const cy = y + Math.floor(i / 3) * 120;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx,
              top: cy,
              width: 280,
              whiteSpace: 'nowrap',
              boxSizing: 'border-box',
              ...fadeUp(f, start + i * 4, 10),
              background: C.card,
              borderRadius: 22,
              padding: '10px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              boxShadow: '0 4px 14px rgba(30,40,80,0.08)',
              outline: b > 0.05 ? `6px solid ${BOWL}` : 'none',
              transform: `scale(${1 + 0.07 * b}) ${fadeUp(f, start + i * 4, 10).transform}`,
            }}
          >
            <span style={{ color: C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={`k = ${c}`} size={56} />
          </div>
        );
      })}
    </>
  );
};

const pulseAt = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 12));

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Inset dots={1} />
      <QCard scene={scene} start={-30} marks pulse={pulseAt(f, at(scene, 2, 0.35), at(scene, 2, 0.8))} />
      <ChipGrid
        y={480}
        start={-20}
        bump={(i) => (i < 3 ? pulseAt(f, at(scene, 3, 0.1 + i * 0.28), at(scene, 3, 0.35 + i * 0.28)) : pulseAt(f, at(scene, 4, 0.1 + (i - 3) * 0.45), at(scene, 4, 0.4 + (i - 3) * 0.45)))}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Inset dots={1} glow={ease(f, at(scene, 0, 0.1), 12) * (1 - ease(f, at(scene, 1, 0), 20) * 0.6)} rlabels={ease(f, at(scene, 1, 0.1), 10)} />
      <Tag x={1000} y={150} color={LINE} start={at(scene, 0, 0.2)} size={50}>
        real roots = crossings
      </Tag>
      <Eq x={1000} y={330} start={at(scene, 1, 0.1)} size={72} tex={T`r_1 + r_2 = \sqrt{k}`} />
      <Eq x={1000} y={480} start={at(scene, 1, 0.55)} size={72} color={BOWL} tex={T`k = (r_1 + r_2)^2`} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Inset dots={1} />
      <Eq x={1000} y={120} start={4} size={60} tex={T`x^4 - 12x + 3 = 0`} />
      <Eq x={1000} y={210} start={10} size={56} tex={T`r_1 + r_2 = \sqrt{k},\quad k = ?`} />
      <Countdown scene={scene} seconds={5} x={1440} y={580} tick={TICK} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// =====================================================================================
// Solution 1: a bowl meets a line
// =====================================================================================

const Picture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = at(scene, 0, 0.4);
  const insetO = 1 - ease(f, at(scene, 0, 0.15), 24);
  const axes = ease(f, at(scene, 0, 0.15), 24);
  const bowl = ease(f, at(scene, 1, 0.1), 40);
  const line = ease(f, at(scene, 1, 0.55), 40);
  const ring = ease(f, at(scene, 2, 0.4), 12);
  const ghostO = ease(f, at(scene, 3, 0.1), 14) * (1 - ease(f, at(scene, 4, 0), 10));
  const gR1 = solve((x) => x ** 4 - 9 * x - 7, -1, -0.5);
  const gR2 = solve((x) => x ** 4 - 9 * x - 7, 2, 3);
  const shade = ease(f, at(scene, 4, 0.1), 16);
  return (
    <>
      <Inset o={insetO} dots={1} />
      <Stage>
        <g opacity={axes > 0 ? 1 : 0}>
          <rect x={120} y={173} width={200} height={657} fill={RED} opacity={0.13 * shade} />
          <Plane axes={axes} bowl={bowl} line={line} />
          <line x1={120} y1={PY(3)} x2={320} y2={PY(3)} stroke={BOWL} strokeWidth={5} strokeDasharray="12 10" opacity={shade} />
          <Lbl p={[205, PY(3) - 50]} text="y = 3" size={44} color={BOWL} o={shade} />
          <path d={`M${PX(-1)} ${PY(-1)} L${PX(3)} ${PY(35)}`} stroke="none" fill="none" />
          <g opacity={ghostO}>
            <path d={`M${PX(-1)} ${PY(1)} L${PX(3)} ${PY(37)}`} stroke={GREY} strokeWidth={7} strokeDasharray="16 12" fill="none" />
            <Dot p={[PX(gR1), PY(9 * gR1 + 10)]} color={C.ink} r={13} />
            <Dot p={[PX(gR2), PY(9 * gR2 + 10)]} color={C.ink} r={13} />
          </g>
          <Dot p={C1} color={C.ink} r={24} ring o={ring} />
          <Dot p={C2} color={C.ink} r={24} ring o={ring} />
          <Lbl p={[690, 215]} text="bowl" size={46} color={BOWL} o={bowl > 0.9 ? 1 : 0} />
          <Lbl p={[890, 450]} text="line" size={46} color={LINE} o={line > 0.9 ? 1 : 0} />
        </g>
      </Stage>
      <Eq x={1000} y={150} start={-40} size={64} out={swap} tex={T`x^4 ${red('- 12x')} + 3 = 0`} />
      <Eq x={1000} y={150} start={swap} size={64} tex={T`x^4 + 3 = ${grn('12x')}`} />
      <Tag x={1000} y={250} color={RED} start={at(scene, 0, 0.2)} out={swap + 20} size={38}>
        move −12x across
      </Tag>
      <Eq x={1000} y={330} start={at(scene, 1, 0.15)} size={56} color={BOWL} tex={T`\text{bowl: } x^4 + 3`} />
      <Eq x={1000} y={420} start={at(scene, 1, 0.6)} size={56} color={LINE} tex={T`\text{line: } 12x`} />
      <Tag x={1000} y={540} color={C.ink} start={at(scene, 3, 0.35)} size={46}>
        a line meets a bowl at most twice
      </Tag>
      <Tag x={1000} y={650} color={RED} start={at(scene, 4, 0.3)} size={46}>
        no roots for x &lt; 0
      </Tag>
    </>
  );
};

type TestRow = { x: number; xt: string; b: string; l: string; bowlTop: boolean };
const TESTS: TestRow[] = [
  { x: 0, xt: '0', b: '3', l: '0', bowlTop: true },
  { x: 0.5, xt: '1/2', b: T`3\,\tfrac{1}{16}`, l: '6', bowlTop: false },
  { x: 2, xt: '2', b: '19', l: '24', bowlTop: false },
  { x: 2.5, xt: T`2\tfrac12`, b: T`\approx 42`, l: '30', bowlTop: true },
];
const TEST_LINE = [0, 1, -1, 2, 3]; // scene line index that shows test row i: lines 0,1,3,4

const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lineOf = [0, 1, 3, 4];
  const rowY = (i: number) => 235 + i * 100;
  const br1 = ease(f, at(scene, 2, 0.1), 14);
  const br2 = ease(f, at(scene, 5, 0.1), 14);
  const f1 = ease(f, at(scene, 2, 0.6), 10);
  const f2 = ease(f, at(scene, 5, 0.6), 10);
  const badge = at(scene, 6, 0.15);
  void TEST_LINE;
  return (
    <>
      <Stage>
        <Plane />
        {TESTS.map((t, i) => {
          const s = ease(f, at(scene, lineOf[i], 0.5), 10);
          return (
            <g key={i} opacity={s}>
              <line x1={PX(t.x)} y1={173} x2={PX(t.x)} y2={830} stroke={GREY} strokeWidth={4} strokeDasharray="10 10" opacity={0.6} />
              <Dot p={[PX(t.x), PY(fBowl(t.x))]} color={BOWL} r={14} />
              <Dot p={[PX(t.x), PY(fLine(t.x))]} color={LINE} r={14} />
            </g>
          );
        })}
        {/* root brackets on the x-axis */}
        {[
          [PX(0), PX(0.5), br1],
          [PX(2), PX(2.5), br2],
        ].map(([a, b, o], i) => (
          <g key={i} opacity={o}>
            <path d={`M${a} ${PY(0) + 74} v12 H${b} v-12`} stroke={BOWL} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M${a} ${PY(0) + 86} H${(a + b) / 2}`} stroke={LINE} strokeWidth={9} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <Lbl p={[(PX(0) + PX(0.5)) / 2 + 40, PY(0) + 122]} text="root 1" size={46} o={br1} />
        <Lbl p={[(PX(2) + PX(2.5)) / 2, PY(0) + 122]} text="root 2" size={46} o={br2} />
        <Dot p={C1} color={C.ink} r={16} o={f1} />
        <Dot p={C2} color={C.ink} r={16} o={f2} />
      </Stage>
      <Text x={1010} y={140} w={120} size={44} weight={900} color={C.muted} style={fadeUp(f, -20)}>
        x
      </Text>
      <Text x={1150} y={140} w={200} size={44} weight={900} color={BOWL} style={fadeUp(f, -20)}>
        bowl
      </Text>
      <Text x={1340} y={140} w={200} size={44} weight={900} color={LINE} style={fadeUp(f, -20)}>
        line
      </Text>
      {TESTS.map((t, i) => {
        const s = at(scene, lineOf[i], 0.45);
        return (
          <div key={i}>
            <Eq x={1010} y={rowY(i)} start={s} size={56} tex={t.xt} />
            <Eq x={1150} y={rowY(i)} start={s + 4} size={i === 1 ? 72 : 56} color={BOWL} tex={t.b} />
            <Eq x={1340} y={rowY(i)} start={s + 8} size={56} color={LINE} tex={t.l} />
            <Tag x={1490} y={rowY(i) + 8} color={t.bowlTop ? BOWL : LINE} start={s + 16} size={38}>
              {t.bowlTop ? 'bowl on top' : 'line on top'}
            </Tag>
          </div>
        );
      })}
      <Tag x={1010} y={700} color={C.ink} start={badge} size={48}>
        2 crossings = all of them
      </Tag>
    </>
  );
};

const NL0 = 1000;
const NLX = (k: number) => NL0 + 21 * k;

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const win = ease(f, at(scene, 2, 0.15), 16);
  const chk = at(scene, 2, 0.75);
  const nlY = 750;
  return (
    <>
      <Stage>
        <Plane />
        <Dot p={C1} color={C.ink} r={16} />
        <Dot p={C2} color={C.ink} r={16} />
        <g>
          <path d={`M${PX(0)} ${PY(0) + 74} v12 H${PX(0.5)} v-12`} stroke={BOWL} strokeWidth={9} fill="none" strokeLinejoin="round" />
          <path d={`M${PX(2)} ${PY(0) + 74} v12 H${PX(2.5)} v-12`} stroke={BOWL} strokeWidth={9} fill="none" strokeLinejoin="round" />
        </g>
        {/* number line of the choices */}
        <g opacity={ease(f, at(scene, 2, 0), 12)}>
          <rect x={NLX(4)} y={nlY - 70} width={NLX(9) - NLX(4)} height={140} rx={14} fill={C.green} opacity={0.25 * win} />
          <line x1={NL0 - 10} y1={nlY} x2={NLX(40) + 10} y2={nlY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {CHOICES.map((c, i) => (
            <g key={i}>
              <line x1={NLX(+c)} y1={nlY - 14} x2={NLX(+c)} y2={nlY + 14} stroke={C.ink} strokeWidth={5} />
              <Lbl p={[NLX(+c), nlY + 52]} text={c} size={48} color={i === 1 && f > chk ? C.green : C.ink} />
              <Lbl p={[NLX(+c), nlY - 46]} text={'ABCDE'[i]} size={38} color={C.muted} />
            </g>
          ))}
        </g>
      </Stage>
      <Eq x={1000} y={120} start={at(scene, 0, 0.05)} size={64} tex={T`0 < r_1 < 1/2`} />
      <Eq x={1000} y={215} start={at(scene, 0, 0.2)} size={64} tex={T`2 < r_2 < 2\tfrac12`} />
      <Eq x={1000} y={320} start={at(scene, 0, 0.5)} size={64} color={BOWL} tex={T`2 < r_1 + r_2 < 3`} />
      <Eq x={1000} y={430} start={at(scene, 1, 0.05)} size={64} tex={T`2^2 < k < 3^2`} />
      <Eq x={1000} y={520} start={at(scene, 1, 0.6)} size={64} color={C.green} tex={T`4 < k < 9`} />
      <Tick x={NLX(6) - 32} y={nlY - 150} start={chk} size={64} />
      <Chime start={at(scene, 2, 1) - 4} />
    </>
  );
};

// =====================================================================================
// Solution 2: square minus square
// =====================================================================================

/** The small bowl + line icon (top left) used while Solution 2 fills the screen. */
const Icon: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <Stage>
    <g opacity={o} transform="translate(2 60) scale(0.32)">
      <Plane ticks={false} id="pl-icon" />
    </g>
  </Stage>
);

const Sq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 420;
  const rows = [
    { y: 540, a: '1', left: T`2x^2 + 12x ${red('{}- 2')}`, note: T`\text{a square never ends in } {-2}`, noteX: 940, ok: false, line: 3 },
    { y: 640, a: '2', left: T`4x^2 + 12x + ${red('1')}`, note: T`(2x+3)^2 = 4x^2 + 12x + ${red('9')}`, noteX: 940, ok: false, line: 4 },
    { y: 740, a: '3', left: T`6x^2 + 12x + 6`, note: T`= 6(x^2 + 2x + 1) = 6(x+1)^2`, noteX: 900, ok: true, line: 5 },
  ];
  return (
    <>
      <Icon />
      <Eq x={420} y={110} start={at(scene, 0, 0.5)} size={64} tex={T`x^4 = (x^2)^2`} />
      <Eq x={420} y={200} start={at(scene, 0, 0.4)} out={at(scene, 1, 0)} size={52} color={BOWL} tex={T`\text{goal: } r_1 + r_2 = \sqrt6 \text{ exactly}`} />
      <Eq x={420} y={200} start={at(scene, 1, 0.3)} size={60} tex={T`(x^2 + a)^2 = x^4 + 2a\,x^2 + a^2`} />
      <Eq x={420} y={290} start={at(scene, 2, 0.1)} size={56} color={BOWL} tex={T`\text{leftover} = (x^2+a)^2 - (x^4 - 12x + 3)`} />
      <Eq x={420} y={375} start={at(scene, 2, 0.3)} size={56} color={BOWL} tex={T`\phantom{\text{leftover}} = 2a\,x^2 + 12x + a^2 - 3`} />
      <Text x={X0 - 160} y={470} w={150} size={44} weight={900} color={C.muted} align="left" style={fadeUp(f, at(scene, 2, 0.5))}>
        a
      </Text>
      <Text x={X0} y={470} w={500} size={44} weight={900} color={C.muted} style={fadeUp(f, at(scene, 2, 0.5))}>
        leftover
      </Text>
      <Text x={940} y={470} w={500} size={44} weight={900} color={C.muted} style={fadeUp(f, at(scene, 2, 0.5))}>
        a perfect square?
      </Text>
      {rows.map((r, i) => {
        const s = at(scene, r.line, 0.12);
        return (
          <div key={i}>
            <Eq x={X0 - 160} y={r.y} start={s} size={64} color={BOWL} tex={r.a} />
            <Eq x={X0} y={r.y} start={s + 4} size={56} tex={r.left} />
            <Eq x={r.noteX} y={r.y + 4} start={at(scene, r.line, 0.5)} size={r.ok ? 52 : 50} color={r.ok ? C.green : C.ink} tex={r.note} />
            {r.ok ? <Tick x={1790} y={r.y + 4} start={at(scene, r.line, 0.75)} /> : <Cross x={1790} y={r.y + 4} start={at(scene, r.line, 0.75)} />}
          </div>
        );
      })}
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = '#7b61ff';
  const Q = C.green;
  const pq = T`{\color{${P}}\underbrace{(x^2+3)}_{p}}^2 - {\color{${Q}}\underbrace{\big(\sqrt6\,(x+1)\big)}_{q}}^2`;
  return (
    <>
      <Icon />
      <Eq x={360} y={120} start={at(scene, 0, 0.1)} size={60} tex={T`x^4 - 12x + 3 = (x^2+3)^2 - 6(x+1)^2`} />
      <Eq x={360} y={215} start={at(scene, 0, 0.55)} size={48} color={GREY} tex={T`(x^2+3)^2 = x^4 + 6x^2 + 9`} />
      <Eq x={1230} y={215} start={at(scene, 1, 0.08)} size={52} tex={T`6 = (\sqrt6)^2`} />
      <Eq x={360} y={300} start={at(scene, 1, 0.5)} size={64} tex={pq} />
      <Card x={360} y={535} w={880} start={at(scene, 2, 0.2)} border={C.violet}>
        <Tex tex={T`p^2 - q^2 = (p - q)(p + q)`} size={64} />
      </Card>
      <Tag x={120} y={683} color={BOWL} start={at(scene, 3, 0.1)} size={40}>
        factor 1
      </Tag>
      <Eq x={360} y={675} start={at(scene, 3, 0.2)} size={60} color={BOWL} tex={T`x^2 - \sqrt6\,x + (3 - \sqrt6)`} />
      <Tag x={120} y={768} color={GREY} start={at(scene, 4, 0.1)} size={40}>
        factor 2
      </Tag>
      <Eq x={360} y={760} start={at(scene, 4, 0.2)} size={60} color={GREY} tex={T`x^2 + \sqrt6\,x + (3 + \sqrt6)`} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Check2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stage2 = at(scene, 4, 0);
  const o1 = 1 - ease(f, stage2, 12);
  const f2fade = ease(f, at(scene, 1, 0.75), 14);
  return (
    <>
      {/* stage 1: the two tests */}
      <div style={{ opacity: o1 }}>
        <Tag x={120} y={140} color={C.ink} start={at(scene, 0, 0.3)} size={46}>
          b² − 4ac
        </Tag>
        <div style={{ opacity: 1 - 0.5 * f2fade }}>
          <Tag x={120} y={250} color={GREY} start={at(scene, 1, 0.0)} size={38}>
            factor 2
          </Tag>
          <Eq x={360} y={240} start={at(scene, 1, 0.0)} size={56} color={GREY} tex={T`x^2 + \sqrt6\,x + (3 + \sqrt6)`} />
          <Eq x={360} y={335} start={at(scene, 1, 0.3)} size={56} tex={T`6 - 4(3 + \sqrt6) = 6 - 12 - 4\sqrt6 \;${red('< 0')}`} />
          <Tag x={1390} y={248} color={RED} start={at(scene, 1, 0.75)} size={40}>
            no real roots
          </Tag>
        </div>
        <Tag x={120} y={470} color={BOWL} start={at(scene, 2, 0.0)} size={38}>
          factor 1
        </Tag>
        <Eq x={360} y={460} start={at(scene, 2, 0.0)} size={56} color={BOWL} tex={T`x^2 - \sqrt6\,x + (3 - \sqrt6)`} />
        <Eq x={360} y={555} start={at(scene, 2, 0.4)} size={56} tex={T`6 - 4(3 - \sqrt6) = 6 - 12 + 4\sqrt6`} />
        <Eq x={360} y={650} start={at(scene, 3, 0.1)} size={56} tex={T`4\sqrt6 = \sqrt{96} > \sqrt{36} = 6`} />
        <Eq x={360} y={745} start={at(scene, 3, 0.6)} size={56} color={C.green} tex={T`6 - 12 + 4\sqrt6 > 0`} />
        <Tag x={1150} y={753} color={C.green} start={at(scene, 3, 0.75)} size={40}>
          real roots
        </Tag>
      </div>
      {/* stage 2: sum of the roots */}
      <Tag x={120} y={140} color={BOWL} start={stage2 + 4} size={38}>
        factor 1
      </Tag>
      <Eq x={360} y={130} start={stage2 + 4} size={60} color={BOWL} tex={T`x^2 - \sqrt6\,x + (3 - \sqrt6)`} />
      <Eq x={360} y={240} start={at(scene, 4, 0.5)} size={60} tex={T`x^2 + b\,x + c:\quad r_1 + r_2 = -b`} />
      <Eq x={360} y={350} start={at(scene, 5, 0.1)} size={60} tex={T`b = -\sqrt6 \;\Rightarrow\; r_1 + r_2 = \sqrt6`} />
      <Boxed x={360} y={470} start={at(scene, 5, 0.6)} tex={T`k = 6`} />
      <Tick x={680} y={478} start={at(scene, 5, 0.8)} size={64} />
      <Text x={760} y={482} w={500} size={52} weight={900} color={C.green} style={fadeUp(f, at(scene, 5, 0.8))}>
        choice B
      </Text>
      <Eq x={360} y={610} start={at(scene, 5, 0.85)} size={48} color={GREY} tex={T`\text{(}\sqrt6\text{ is between 2 and 3: matches the squeeze)}`} />
      <Card x={360} y={715} w={1000} start={at(scene, 6, 0.3)} border={LINE}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>Need it exact? Square minus square.</div>
      </Card>
      <Chime start={at(scene, 5, 1) - 4} />
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================

const MiniPlane: React.FC = () => (
  <Stage>
    <g transform="translate(-30 150) scale(0.62)">
      <Plane ticks={false} id="pl-mini" />
      <Dot p={C1} color={C.ink} r={22} ring />
      <Dot p={C2} color={C.ink} r={22} ring />
    </g>
  </Stage>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 640;
  const CW = 1230;
  const s1 = at(scene, 0, 0);
  const s3 = at(scene, 2, 0);
  const s5 = at(scene, 4, 0);
  const s6 = at(scene, 5, 0);
  const strike = ease(f, at(scene, 1, 0.1), 14);
  const stamp = ease(f, at(scene, 1, 0.45), 10);
  return (
    <>
      <MiniPlane />
      <Text x={320} y={640} w={560} size={40} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 1, 0.5))}>
        only 2 crossings
      </Text>
      {/* D */}
      <Card x={CX} y={130} w={CW} h={640} start={s1} out={s3 - 6} border={RED}>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED }}>Choice D: 24</div>
        <div style={{ position: 'absolute', left: 60, top: 150, display: 'flex', alignItems: 'flex-start', gap: 26 }}>
          <div style={{ textAlign: 'center' }}>
            <Tex tex={T`\sqrt6`} size={72} />
            <div style={{ fontSize: 44, fontWeight: 800, color: BOWL }}>factor 1</div>
          </div>
          <Tex tex="+" size={72} />
          <div style={{ textAlign: 'center', position: 'relative' }}>
            <Tex tex={T`\sqrt6`} size={72} />
            <div style={{ fontSize: 44, fontWeight: 800, color: GREY }}>factor 2</div>
            <div style={{ position: 'absolute', left: -10, top: 36, width: `${strike * 120}%`, height: 9, background: RED, borderRadius: 5, transform: 'rotate(-14deg)', transformOrigin: 'left' }} />
          </div>
          <div style={{ opacity: 1 - strike * 0.7 }}>
            <Tex tex={T`= 2\sqrt6 = \sqrt{24}`} size={72} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 60, top: 330, ...fadeUp(f, at(scene, 1, 0.3)) }}>
          <Tex tex={T`x^2 + \sqrt6\,x + (3 + \sqrt6) \;\;\text{has no real roots}`} size={50} color={GREY} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 420, opacity: stamp, transform: `rotate(-3deg) scale(${0.85 + 0.15 * stamp})`, border: `7px solid ${RED}`, color: RED, fontSize: 60, fontWeight: 900, padding: '8px 30px', borderRadius: 18 }}>
          no real roots
        </div>
        <div style={{ position: 'absolute', left: 60, top: 535, fontSize: 46, fontWeight: 800, color: C.ink, ...fadeUp(f, at(scene, 1, 0.65)) }}>
          Only factor 1 adds to the sum.
        </div>
      </Card>
      {/* E */}
      <Card x={CX} y={130} w={CW} h={640} start={s3} out={s5 - 6} border={RED}>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED }}>Choice E: 36</div>
        <div style={{ position: 'absolute', left: 60, top: 130 }}>
          <Tex tex={T`x^2 - ${red('6')}\,x + \dots`} size={72} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 235, fontSize: 44, fontWeight: 800, color: RED, ...fadeUp(f, at(scene, 2, 0.5)) }}>
          the 6 sits where √6 belongs
        </div>
        <div style={{ position: 'absolute', left: 60, top: 320, ...fadeUp(f, at(scene, 3, 0.05)) }}>
          <Tex tex={T`r_1 + r_2 = 6 = \sqrt{36}`} size={64} />
        </div>
        <svg width={1100} height={190} style={{ position: 'absolute', left: 60, top: 430 }}>
          <g opacity={ease(f, at(scene, 3, 0.45), 12)} transform="translate(0 34)">
            <line x1={20} y1={80} x2={1060} y2={80} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <g key={k}>
                <line x1={20 + k * 130} y1={66} x2={20 + k * 130} y2={94} stroke={C.ink} strokeWidth={4} />
                <text x={20 + k * 130} y={140} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.muted}>
                  {k}
                </text>
              </g>
            ))}
            <rect x={20 + 2 * 130} y={40} width={130} height={80} rx={10} fill={C.green} opacity={0.3} />
            <circle cx={20 + 6 * 130} cy={80} r={22} fill={RED} />
            <text x={20 + 2.5 * 130} y={20} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={C.green}>
              sum is here
            </text>
            <text x={20 + 6 * 130} y={20} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={RED}>
              6 &gt; 3
            </text>
          </g>
        </svg>
      </Card>
      {/* A */}
      <Card x={CX} y={130} w={CW} h={640} start={s5} out={s6 - 6} border={RED}>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED }}>Choice A: 3</div>
        <div style={{ position: 'absolute', left: 60, top: 140 }}>
          <Tex tex={T`x^4 - 12x + ${red('3')} = 0`} size={72} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 270, ...fadeUp(f, at(scene, 4, 0.25)) }}>
          <Tex tex={T`k = ${red('3')}`} size={72} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 400, ...fadeUp(f, at(scene, 4, 0.6)) }}>
          <Tex tex={T`\sqrt3 < 2 \quad\text{since } 3 < 4`} size={72} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 520, fontSize: 46, fontWeight: 800, color: RED, ...fadeUp(f, at(scene, 4, 0.8)) }}>
          But the sum is more than 2.
        </div>
      </Card>
      {/* C */}
      <Card x={CX} y={130} w={CW} h={640} start={s6} border={RED}>
        <div style={{ fontSize: 50, fontWeight: 900, color: RED }}>Choice C: 12</div>
        <div style={{ position: 'absolute', left: 60, top: 140 }}>
          <Tex tex={T`x^4 - ${red('12')}x + 3 = 0`} size={72} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 270, ...fadeUp(f, at(scene, 5, 0.25)) }}>
          <Tex tex={T`k = ${red('12')}`} size={72} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 400, ...fadeUp(f, at(scene, 5, 0.6)) }}>
          <Tex tex={T`\sqrt{12} > 3 \quad\text{since } 12 > 9`} size={72} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 520, fontSize: 46, fontWeight: 800, color: RED, ...fadeUp(f, at(scene, 5, 0.8)) }}>
          But the sum is less than 3.
        </div>
      </Card>
    </>
  );
};

// =====================================================================================
// Variant
// =====================================================================================

const VariantCard: React.FC<{ start: number; tagStart?: number }> = ({ start, tagStart }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={150} w={920} h={520} start={start} border={C.violet}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>Your turn</div>
        <div style={{ marginTop: 28 }}>
          <Tex tex={T`x^4 - 4x - 1 = 0`} size={84} />
        </div>
        <div style={{ marginTop: 34, fontSize: 46, fontWeight: 700 }}>
          The real roots add to <Tex tex={T`\sqrt{k}`} size={56} />
        </div>
        <div style={{ marginTop: 24 }}>
          <Tex tex={T`k = \;?`} size={84} />
        </div>
      </Card>
      {tagStart !== undefined && (
        <Tag x={150} y={720} color={C.violet} start={tagStart} size={52}>
          square trick
        </Tag>
      )}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-20} tagStart={at(scene, 1, 0.1)} />
    <div style={{ position: 'absolute', left: 1160, top: 280, fontSize: 200, fontWeight: 900, color: C.violet, opacity: 0.9 }}>k = ?</div>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-20} />
    <Countdown scene={scene} seconds={5} x={1470} y={560} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st2 = at(scene, 4, 0);
  const o1 = 1 - ease(f, st2, 12);
  return (
    <>
      <div style={{ opacity: o1 }}>
        <Eq x={120} y={130} start={at(scene, 0, 0.2)} size={60} tex={T`(x^2 + 1)^2 = x^4 + 2x^2 + 1`} />
        <Eq x={120} y={230} start={at(scene, 1, 0.1)} size={60} color={BOWL} tex={T`\text{leftover} = 2x^2 + 4x + 2 = 2(x+1)^2`} />
        <Tag x={120} y={330} color={BOWL} start={at(scene, 2, 0.1)} size={38}>
          factor 1
        </Tag>
        <Eq x={120} y={410} start={at(scene, 2, 0.2)} size={60} color={BOWL} tex={T`x^2 - \sqrt2\,x + (1 - \sqrt2)`} />
        <Eq x={120} y={520} start={at(scene, 2, 0.5)} size={48} color={GREY} tex={T`\text{factor 2: } x^2 + \sqrt2\,x + (1 + \sqrt2)`} />
        <Eq x={120} y={620} start={at(scene, 3, 0.15)} size={52} tex={T`\text{factor 2: } 2 - 4 - 4\sqrt2 \;${red('< 0')}`} />
        <Eq x={120} y={715} start={at(scene, 3, 0.55)} size={52} color={C.green} tex={T`\text{factor 1: } 2 - 4 + 4\sqrt2 = 4\sqrt2 - 2 > 0`} />
        <Eq x={1230} y={715} start={at(scene, 3, 0.8)} size={48} color={GREY} tex={T`4\sqrt2 = \sqrt{32} > 2`} out={undefined} />
      </div>
      <Eq x={120} y={160} start={st2 + 6} size={60} color={C.ink} tex={T`r_1 + r_2 = -b = \sqrt2`} />
      <Boxed x={120} y={310} start={at(scene, 4, 0.5)} tex={T`k = 2`} />
      <Tick x={420} y={318} start={at(scene, 4, 0.7)} />
      <Chime start={at(scene, 4, 1) - 4} />
    </>
  );
};

// =====================================================================================
// Recap
// =====================================================================================

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={130} w={1600} start={at(scene, 0, 0.1)} border={C.violet}>
        <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Build a perfect square; make the leftover a square too.</div>
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Tex tex={T`(x^2+3)^2 - 6(x+1)^2`} size={64} />
        </div>
      </Card>
      <Card x={160} y={440} w={1600} start={at(scene, 1, 0.1)} border={LINE}>
        <div style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>Split p² − q², keep the factor with real roots.</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 80, marginTop: 20, alignItems: 'center' }}>
          <Tex tex={T`x^2 - \sqrt6\,x + (3 - \sqrt6)`} size={56} color={BOWL} />
          <div style={{ position: 'relative' }}>
            <Tex tex={T`x^2 + \sqrt6\,x + (3 + \sqrt6)`} size={56} color={GREY} />
            <div style={{ position: 'absolute', left: -10, top: '50%', width: `${ease(f, at(scene, 1, 0.6), 12) * 105}%`, height: 8, background: RED, borderRadius: 4 }} />
          </div>
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-picture': Picture,
  'sol1-squeeze': Squeeze,
  'sol1-answer': Answer1,
  'sol2-square': Sq,
  'sol2-split': Split,
  'sol2-check': Check2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the bowl and the line. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[
      'Think It’s',
      <span key="h">
        <Tex tex={T`\sqrt{24}`} size={104} color={RED} />
        <span style={{ color: C.ink }}>?</span>
      </span>,
    ]}
  >
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={T`x^4 - 12x + 3 = 0`} size={64} />
      <svg viewBox="100 150 850 700" style={{ width: '100%', height: 560 }}>
        <Plane ticks={false} id="pl-thumb" />
        {[C1, C2].map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={20} fill="#fff" stroke={C.ink} strokeWidth={8} />
            <circle cx={p[0] + (i ? -64 : 60)} cy={p[1] - 64} r={44} fill={C.amber} />
            <text x={p[0] + (i ? -64 : 60)} y={p[1] - 62} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={70} textAnchor="middle" dominantBaseline="central">
              ?
            </text>
          </g>
        ))}
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void Pill;
