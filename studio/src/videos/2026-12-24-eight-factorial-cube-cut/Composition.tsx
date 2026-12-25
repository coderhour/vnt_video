import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-eight-factorial-cube-cut';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Prime balls: 2 blue, 3 violet, 5 orange, 7 green.
const PRIME: Record<number, string> = { 2: C.blue, 3: C.violet, 5: C.amber, 7: C.green };
const CU = C.violet;
const cue = (scene: Scene, i: number, t = 0) => at(scene, i, t);

// ---------- building blocks ----------

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

/** One prime ball (inside <Stage>). */
const Ball: React.FC<{ x: number; y: number; p: number; r?: number; s?: number }> = ({ x, y, p, r = 32, s = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill={PRIME[p]} />
      <text y={r * 0.06} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.5} fill="#fff" textAnchor="middle" dominantBaseline="middle">
        {p}
      </text>
    </g>
  );

/** A row of balls that pop in one by one; `group` = 3 draws a ring round each triple. */
const Balls: React.FC<{ ps: number[]; x: number; y: number; r?: number; gap?: number; start: number; stagger?: number; group?: number; groupAt?: number }> = ({ ps, x, y, r = 32, gap = 80, start, stagger = 3, group, groupAt = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = group ? ease(f, groupAt, 12) : 0;
  return (
    <g>
      {group && g > 0 && range(ps.length / group).map((k) => {
        const a = x + k * group * gap - r - 6;
        const b = x + (k * group + group - 1) * gap + r + 6;
        return <rect key={k} x={a} y={y - r - 8} width={b - a} height={2 * r + 16} rx={r + 8} fill="none" stroke={CU} strokeWidth={5} opacity={g} />;
      })}
      {ps.map((p, i) => <Ball key={i} x={x + i * gap} y={y} p={p} r={r} s={pop(f, start + i * stagger, fps)} />)}
    </g>
  );
};

/** k×k×k isometric block of cubes. (x, y) = top corner of the top face. */
const CubePic: React.FC<{ x: number; y: number; k: number; e: number; p: number }> = ({ x, y, k, e, p }) => {
  if (p <= 0) return null;
  const ux = e * 0.866;
  const uy = e * 0.5;
  const P = (i: number, j: number, h: number) => `${x + (i - j) * ux},${y + (i + j) * uy + h * e}`;
  const face = (pts: string[], fill: string) => <polygon points={pts.join(' ')} fill={fill} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />;
  const cells: React.ReactNode[] = [];
  range(k).forEach((a) =>
    range(k).forEach((b) => {
      cells.push(<g key={`t${a}${b}`}>{face([P(a, b, 0), P(a + 1, b, 0), P(a + 1, b + 1, 0), P(a, b + 1, 0)], '#b9acff')}</g>);
      cells.push(<g key={`r${a}${b}`}>{face([P(k, a, b), P(k, a + 1, b), P(k, a + 1, b + 1), P(k, a, b + 1)], '#7b61ff')}</g>);
      cells.push(<g key={`l${a}${b}`}>{face([P(a, k, b), P(a + 1, k, b), P(a + 1, k, b + 1), P(a, k, b + 1)], '#9a86ff')}</g>);
    }),
  );
  return <g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>{cells}</g>;
};

/** A number tile 1..10. */
const Tile: React.FC<{ n: number; x: number; y: number; w?: number; h?: number; start: number; color?: string; size?: number }> = ({ n, x, y, w = 100, h = 90, start, color = C.line, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, background: C.card, border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10) }}>
      {n}
    </div>
  );
};

const Times: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 900, color: C.muted, ...fadeUp(f, start, 10) }}>×</div>;
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = cue(scene, 0, 0.1);
  const b = cue(scene, 0, 0.45);
  const c = cue(scene, 0, 0.8);
  return (
    <>
      <Card x={160} y={220} w={560} h={470} style={fadeUp(f, -20)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center' }}>
          <Tex tex="8!" size={190} />
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 760, top: 340, width: 340, textAlign: 'center', ...fadeUp(f, b) }}>
        <Tex tex="\div\, n" size={96} color={C.primary} />
        <div style={{ fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: 1 }}>→</div>
      </div>
      <Card x={1140} y={220} w={560} h={470} style={fadeUp(f, c)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 385, textAlign: 'center', fontSize: 50, fontWeight: 900, color: CU }}>a perfect cube</div>
      </Card>
      <Stage>
        <CubePic x={1420} y={290} k={2} e={64} p={ease(f, c + 4, 16)} />
      </Stage>
    </>
  );
};

const CHOICES = ['70', '210', '315', '630', '1260'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={120} y={150} start={cue(scene, 0, 0.3)} size={96} tex="8! =" />
      {range(8).map((k) => (
        <Tile key={k} n={k + 1} x={380 + k * 175} y={156} start={cue(scene, 1, 0.1 + k * 0.1)} />
      ))}
      {range(7).map((k) => (
        <Times key={k} x={380 + k * 175 + 118} y={170} start={cue(scene, 1, 0.15 + k * 0.1)} />
      ))}
      <div style={{ position: 'absolute', left: 160, top: 320, width: 1600, background: C.card, borderRadius: 32, padding: '36px 60px', fontSize: 56, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, cue(scene, 0, 0.05)) }}>
        What is the <Mark on={cue(scene, 2, 0.2)}>smallest positive integer</Mark> <Tex tex="n" size={60} />, such that{' '}
        <Mark on={cue(scene, 2, 0.5)}>
          <Tex tex="\dfrac{8!}{n}" size={64} /> is a perfect cube
        </Mark>
        ?
      </div>
      <Choices x={160} y={640} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => cue(scene, 3, 0.1 + i * 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = cue(scene, 0, 0.1);
  const b = cue(scene, 1, 0.05);
  return (
    <>
      <Card x={140} y={150} w={790} h={470} style={fadeUp(f, a)}>
        <div style={{ position: 'absolute', left: 40, top: 28, fontSize: 52, fontWeight: 900, color: CU }}>Perfect cube</div>
        <div style={{ position: 'absolute', left: 40, top: 98, fontSize: 36, fontWeight: 700, color: C.muted }}>a whole number times itself, times itself</div>
        <div style={{ position: 'absolute', left: 230, top: 250, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 0, 0.5)) }}>
          <Tex tex="8 = 2 \times 2 \times 2" size={48} />
        </div>
        <div style={{ position: 'absolute', left: 230, top: 350, whiteSpace: 'nowrap', ...fadeUp(f, cue(scene, 0, 0.8)) }}>
          <Tex tex="1000 = 10 \times 10 \times 10" size={48} />
        </div>
      </Card>
      <Stage>
        <CubePic x={250} y={320} k={2} e={52} p={ease(f, cue(scene, 0, 0.3), 16)} />
      </Stage>
      <Card x={990} y={150} w={790} h={470} style={fadeUp(f, b)}>
        <div style={{ position: 'absolute', left: 50, top: 60 }}>
          <Tex tex="\dfrac{8!}{n}" size={84} />
        </div>
        <div style={{ position: 'absolute', left: 330, top: 80, fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, cue(scene, 1, 0.3)) }}>→</div>
        <div style={{ position: 'absolute', left: 450, top: 90, fontSize: 60, fontWeight: 900, color: CU, ...fadeUp(f, cue(scene, 1, 0.3)) }}>a cube</div>
        <div style={{ position: 'absolute', left: 50, top: 340, ...fadeUp(f, cue(scene, 1, 0.65)) }}>
          <Tex tex="n" size={84} />
        </div>
        <div style={{ position: 'absolute', left: 190, top: 345, fontSize: 80, fontWeight: 900, color: C.muted, ...fadeUp(f, cue(scene, 1, 0.65)) }}>→</div>
        <div style={{ position: 'absolute', left: 310, top: 355, fontSize: 56, fontWeight: 900, color: C.primary, ...fadeUp(f, cue(scene, 1, 0.65)) }}>smallest!</div>
      </Card>
    </>
  );
};

const makePause = (seconds: number, body: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={110} y={220} w={900} h={460} style={fadeUp(f, 0)}>
        <div style={{ position: 'absolute', left: 54, right: 54, top: 50, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>{body}</div>
      </Card>
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

// ---- Solution 1: count the primes ----

const TX = (k: number) => 120 + (k - 1) * 215; // tile left edge, k = 1..8
const TW = 150;
const TWOS: Record<number, number> = { 2: 1, 4: 2, 6: 1, 8: 3 };

const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const balls: React.ReactNode[] = [];
  Object.entries(TWOS).forEach(([ks, n], idx) => {
    const k = Number(ks);
    range(n).forEach((j) => balls.push(<Ball key={`2-${k}-${j}`} x={TX(k) + TW / 2} y={310 + j * 62} p={2} r={27} s={pop(f, cue(scene, 1, 0.28 + idx * 0.16) + j * 4, fps)} />));
  });
  const single = (k: number, p: number, line: number, t: number) => <Ball key={`${p}-${k}`} x={TX(k) + TW / 2} y={540} p={p} r={27} s={pop(f, cue(scene, line, t), fps)} />;
  return (
    <>
      {range(8).map((k) => (
        <Tile key={k} n={k + 1} x={TX(k + 1)} y={150} w={TW} start={cue(scene, 0, 0.45 + k * 0.05)} />
      ))}
      <Stage>
        {balls}
        {single(3, 3, 3, 0.35)}
        {single(6, 3, 3, 0.65)}
        {single(5, 5, 4, 0.15)}
        {single(7, 7, 4, 0.5)}
      </Stage>
      <Eq x={120} y={620} start={cue(scene, 2, 0.1)} size={58} color={C.blue} tex="\text{twos: } 1 + 2 + 1 + 3 = 7" />
      <Eq x={120} y={720} start={cue(scene, 3, 0.55)} size={58} color={CU} tex="\text{threes: } 1 + 1 = 2" />
      <Eq x={1000} y={720} start={cue(scene, 4, 0.7)} size={58} tex="5 \text{ and } 7\text{: once each}" />
    </>
  );
};

const POOL: number[] = [2, 2, 2, 2, 2, 2, 2, 3, 3, 5, 7];
const BX = (k: number) => 120 + k * 350;
const TRAY = 1260;

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // target + start frame of each pool ball
  const target = (i: number): { x: number; y: number; at: number } => {
    if (i < 6) return { x: BX(i >> 1) + 100 + (i & 1) * 120, y: 280, at: cue(scene, 2, 0.35 + i * 0.07) };
    if (i === 6) return { x: TRAY + 70, y: 290, at: cue(scene, 2, 0.88) };
    if (i < 9) return { x: TRAY + 70 + (i - 6) * 100, y: 290, at: cue(scene, 3, 0.08 + (i - 7) * 0.1) };
    return { x: TRAY + 70 + (i - 6) * 100, y: 290, at: cue(scene, 3, i === 9 ? 0.45 : 0.7) };
  };
  const done = cue(scene, 5, 0.95);
  return (
    <>
      {range(3).map((k) => (
        <Card key={k} x={BX(k)} y={150} w={320} h={220} style={{ border: `5px solid ${CU}`, ...fadeUp(f, cue(scene, 0, 0.2 + k * 0.2)) }} />
      ))}
      <Card x={TRAY} y={150} w={580} h={220} style={{ border: `5px dashed ${C.muted}`, ...fadeUp(f, cue(scene, 2, 0.05)) }}>
        <div style={{ position: 'absolute', left: 24, top: 8 }}>
          <Tex tex="n" size={52} />
        </div>
      </Card>
      <Text x={640} y={390} w={1040} size={48} weight={900} color={CU} align="center" style={fadeUp(f, cue(scene, 1, 0.1))}>
        0, 3, 6, 9, …
      </Text>
      <div style={{ opacity: 1 - ease(f, cue(scene, 2, 0) - 6, 6) }}>
        <Eq x={900} y={400} start={cue(scene, 0, 0.5)} size={48} tex="1000 = 10 \times 10 \times 10" />
      </div>
      <Stage>
        <g opacity={1 - ease(f, cue(scene, 2, 0) - 6, 6)}>
          {range(3).map((k) => (
            <g key={k}>
              <Ball x={BX(k) + 100} y={265} p={2} r={32} s={pop(f, cue(scene, 0, 0.5 + k * 0.1), fps)} />
              <Ball x={BX(k) + 220} y={265} p={5} r={32} s={pop(f, cue(scene, 0, 0.55 + k * 0.1), fps)} />
            </g>
          ))}
        </g>
        {POOL.map((p, i) => {
          const t = target(i);
          const m = ease(f, t.at, 16);
          const px = 150 + i * 72;
          return <Ball key={i} x={px + (t.x - px) * m} y={520 + (t.y - 520) * m} p={p} r={30} s={pop(f, 4 + i * 2, fps)} />;
        })}
      </Stage>
      <Eq x={120} y={610} start={cue(scene, 4, 0.2)} size={60} tex="n = 2 \times 9 \times 5 \times 7" />
      <Eq x={692} y={610} start={cue(scene, 5, 0.1)} size={60} color={C.green} tex="= 630" />
      <Eq x={120} y={730} start={cue(scene, 6, 0.1)} size={56} tex="2^6 = 64 = 4 \times 4 \times 4" />
      <Answer x={1650} y={680} value="D" chime={CHIME} start={done} />
      <Confetti x={1650} y={680} start={done} seed={7} />
    </>
  );
};

// ---- Solution 2 ----

const Pair: React.FC<{ x: number; y: number; w: number; tex: string; ok: boolean; start: number; sub?: string }> = ({ x, y, w, tex, ok, start, sub }) => {
  const f = useCurrentFrame();
  const col = ok ? C.green : C.red;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 120, borderRadius: 24, background: C.card, border: `5px solid ${col}`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', boxSizing: 'border-box', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={50} />
      {sub && <span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{sub}</span>}
      <span style={{ marginLeft: 'auto', fontSize: 54, fontWeight: 900, color: col }}>{ok ? '✓' : '✗'}</span>
    </div>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, cue(scene, 4, 0.05));
  return (
    <>
      <div style={{ opacity: out }}>
        <Text x={120} y={150} w={500} size={56} weight={900} color={C.green} style={fadeUp(f, cue(scene, 0, 0.3))}>small n</Text>
        <Text x={640} y={140} w={160} size={72} weight={900} color={C.muted} align="center" style={fadeUp(f, cue(scene, 0, 0.45))}>⇄</Text>
        <Text x={840} y={150} w={500} size={56} weight={900} color={CU} style={fadeUp(f, cue(scene, 0, 0.6))}>big cube</Text>
        <Eq x={120} y={260} start={cue(scene, 1, 0.3)} size={56} tex="\text{cube} = \text{base} \times \text{base} \times \text{base}" />
        <Pair x={120} y={400} w={640} tex="\text{base } 3 \to 3^3" sub="have 3²" ok={false} start={cue(scene, 2, 0.2)} />
        <Pair x={790} y={400} w={470} tex="\text{base } 5" sub="has one 5" ok={false} start={cue(scene, 2, 0.55)} />
        <Pair x={1290} y={400} w={470} tex="\text{base } 7" sub="has one 7" ok={false} start={cue(scene, 2, 0.8)} />
        <Pair x={120} y={560} w={760} tex="\text{base } 4 \to 2^6" sub="six 2s fit" ok start={cue(scene, 3, 0.25)} />
        <Pair x={920} y={560} w={840} tex="\text{base } 8 \to 2^9" sub="needs nine" ok={false} start={cue(scene, 3, 0.6)} />
      </div>
      <Eq x={120} y={220} start={cue(scene, 4, 0.1)} size={64} color={CU} tex="\text{biggest cube: } 4^3 = 64" />
      <Eq x={120} y={340} start={cue(scene, 4, 0.55)} size={64} tex="8! = 40320" />
      <Eq x={120} y={470} start={cue(scene, 5, 0.2)} size={64} tex="40320 \div 8 \div 8 = 630 \;\checkmark" color={C.green} />
      <Text x={120} y={640} w={1500} size={50} weight={900} color={C.primary} style={fadeUp(f, cue(scene, 6, 0.3))}>
        Few cubes fit? Test them one by one.
      </Text>
    </>
  );
};

// ---- traps ----

type TrapCard = { v: string; letter: string; fac: string; left: string; note: string; line: number; sq?: string };
const TRAPS: TrapCard[] = [
  { v: '70', letter: 'A', fac: '2 \\times 5 \\times 7', left: '2^6 \\times 3^2', sq: '= 24 \\times 24', note: 'a square, not a cube', line: 0 },
  { v: '210', letter: 'B', fac: '2 \\times 3 \\times 5 \\times 7', left: '2^6 \\times 3', note: 'a lone 3 is left', line: 2 },
  { v: '315', letter: 'C', fac: '3^2 \\times 5 \\times 7', left: '2^7', note: 'seven 2s: not a cube', line: 3 },
  { v: '1260', letter: 'E', fac: '2^2 \\times 3^2 \\times 5 \\times 7', left: '2^5', note: 'five 2s: not a cube', line: 4 },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 70, top: 150, display: 'flex', gap: 20 }}>
      {TRAPS.map((c, i) => {
        const at0 = cue(scene, c.line, 0.15);
        const shown = f >= at0;
        return (
          <div key={c.v} style={{ width: 430, ...fadeUp(f, 6 + i * 5, 12) }}>
            <div style={{ height: 570, background: C.card, borderRadius: 28, border: `6px solid ${shown ? C.red : 'transparent'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', position: 'relative' }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 14 }}>{c.letter}</div>
              <div style={{ height: 90, display: 'flex', alignItems: 'center' }}>
                <Tex tex={c.v} size={70} color={shown ? C.red : C.ink} />
              </div>
              <div style={{ ...fadeUp(f, cue(scene, c.line, 0.2), 10), whiteSpace: 'nowrap', marginTop: 4 }}>
                <Tex tex={c.fac} size={48} color={C.muted} />
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: C.muted, marginTop: 22, ...fadeUp(f, cue(scene, c.line, 0.4), 10) }}>what is left of 8!</div>
              <div style={{ whiteSpace: 'nowrap', marginTop: 6, ...fadeUp(f, cue(scene, c.line, 0.45), 10) }}>
                <Tex tex={c.left} size={54} color={CU} />
              </div>
              {c.sq && (
                <div style={{ whiteSpace: 'nowrap', marginTop: 8, ...fadeUp(f, cue(scene, 1, 0.3), 10) }}>
                  <Tex tex="576 = 24 \times 24" size={48} />
                </div>
              )}
              <div style={{ marginTop: 18, fontSize: 36, fontWeight: 900, color: C.red, textAlign: 'center', ...fadeUp(f, cue(scene, c.line === 0 ? 1 : c.line, 0.7)) }}>{c.note}</div>
              {shown && <div style={{ position: 'absolute', top: -26, right: -22, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={120} y={150} start={cue(scene, 0, 0.3)} size={80} tex="10! =" />
      {range(10).map((k) => (
        <Tile key={k} n={k + 1} x={400 + k * 142} y={160} w={110} h={90} size={50} start={cue(scene, 0, 0.1 + k * 0.07)} color={k > 7 ? C.primary : C.line} />
      ))}
      <div style={{ position: 'absolute', left: 160, top: 360, width: 1600, background: C.card, borderRadius: 32, padding: '40px 60px', fontSize: 58, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, cue(scene, 1, 0)) }}>
        Smallest positive integer <Tex tex="n" size={62} /> such that <Mark on={cue(scene, 1, 0.5)}><Tex tex="\dfrac{10!}{n}" size={66} /> is a perfect cube</Mark>?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tilesOut = fadeTo(f, cue(scene, 2, 0.05));
  const ball = (x: number, y: number, p: number, t: number, k: number) => <Ball key={k} x={x} y={y} p={p} r={32} s={pop(f, t, fps)} />;
  return (
    <>
      <Eq x={120} y={150} start={cue(scene, 1, 0.1)} size={68} tex="10! = 2^8 \times 3^4 \times 5^2 \times 7" />
      <div style={{ opacity: tilesOut }}>
        <Tile n={9} x={200} y={290} w={150} start={cue(scene, 0, 0.1)} color={C.primary} />
        <Tile n={10} x={560} y={290} w={150} start={cue(scene, 0, 0.5)} color={C.primary} />
        <Text x={750} y={380} w={600} size={44} weight={800} color={C.muted} style={fadeUp(f, cue(scene, 0, 0.9))}>new primes!</Text>
      </div>
      <Stage>
        <g opacity={tilesOut}>
          {ball(240, 460, 3, cue(scene, 0, 0.3), 0)}
          {ball(310, 460, 3, cue(scene, 0, 0.4), 1)}
          {ball(600, 460, 2, cue(scene, 0, 0.7), 2)}
          {ball(670, 460, 5, cue(scene, 0, 0.8), 3)}
        </g>
      </Stage>
      <Eq x={120} y={290} start={cue(scene, 2, 0.35)} size={60} color={C.green} tex="\text{keep: } 2^6 \times 3^3" />
      <Eq x={120} y={400} start={cue(scene, 2, 0.65)} size={60} color={C.amber} tex="\text{out: } 2^2 \times 3" />
      <Eq x={120} y={400} start={cue(scene, 3, 0.3)} size={60} color={C.amber} tex="\phantom{\text{out: } 2^2 \times 3} \times 5^2 \times 7" />
      <Eq x={120} y={540} start={cue(scene, 4, 0.2)} size={64} tex="n = 4 \times 3 \times 25 \times 7" />
      <Eq x={768} y={540} start={cue(scene, 5, 0.2)} size={64} color={C.green} tex="= 2100" />
      <Eq x={120} y={680} start={cue(scene, 6, 0.2)} size={56} tex="64 \times 27 = 12 \times 12 \times 12" />
      <Answer x={1640} y={400} value="✓" chime={CHIME} start={cue(scene, 5, 1)} />
      <Confetti x={1640} y={400} start={cue(scene, 5, 1)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const signAt = cue(scene, 2, 0.55);
  const cardOut = fadeTo(f, signAt);
  const gone = ease(f, cue(scene, 1, 0.45), 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 650, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 36, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 100, width: 1460, fontSize: 52, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, cue(scene, 0, 0.1)) }}>
          In a perfect cube, each prime is used a multiple of 3 times.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 500, width: 1460, fontSize: 50, fontWeight: 900, color: CU, ...fadeUp(f, cue(scene, 1, 0.1)) }}>
          Keep the biggest multiple of 3, divide out the rest.
        </div>
      </div>
      <Stage>
        <g opacity={cardOut}>
          <Balls ps={[2, 2, 2, 2, 2, 2]} x={300} y={470} r={34} gap={96} start={cue(scene, 0, 0.3)} stagger={3} />
          <g opacity={1 - gone}>
            <Balls ps={[2, 2]} x={300 + 6 * 96 + 60} y={470} r={34} gap={96} start={cue(scene, 1, 0.1)} stagger={4} />
          </g>
          <g opacity={ease(f, cue(scene, 0, 0.6), 12)}>
            {[0, 1].map((k) => (
              <rect key={k} x={300 + k * 3 * 96 - 34 - 8} y={470 - 34 - 10} width={2 * 96 + 68 + 16} height={88} rx={44} fill="none" stroke={CU} strokeWidth={5} />
            ))}
          </g>
        </g>
      </Stage>
      <SignOff start={signAt} text="Go find the hidden cubes!" />
      <Confetti x={960} y={380} start={signAt + 4} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    5,
    <>
      Smallest positive integer <Tex tex="n" size={60} /> so that <Tex tex="\dfrac{8!}{n}" size={64} color={CU} /> is a perfect cube?
    </>,
  ),
  'sol1-primes': Primes,
  'sol1-cut': Cut,
  sol2: Second,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    5,
    <>
      Smallest positive integer <Tex tex="n" size={60} /> so that <Tex tex="\dfrac{10!}{n}" size={64} color={CU} /> is a perfect cube?
    </>,
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-eight-factorial-cube-cut-thumb`): tiles 1..8 above a cube with "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which n', <span style={{ color: C.red }}>works?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {range(8).map((k) => (
          <div key={k} style={{ width: 70, height: 84, borderRadius: 14, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>{k + 1}</div>
        ))}
      </div>
      <svg width={280} height={340} viewBox="0 0 280 340">
        <CubePic x={140} y={30} k={2} e={70} p={1} />
        <text x={140} y={190} fontFamily={NUNITO} fontWeight={900} fontSize={96} fill="#fff" textAnchor="middle">?</text>
      </svg>
    </div>
  </ThumbFrame>
);
