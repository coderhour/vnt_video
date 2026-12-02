import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-whole-outputs-x4';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];

// ---------- the scoreboard graph ----------
const PTS: Pt[] = [[0, 1], [1, 3], [2, 2], [3, 4], [4, 3]];
const lag = (x: number) => PTS.reduce((s, [xi, yi], i) => s + yi * PTS.reduce((p, [xj], j) => (j === i ? p : (p * (x - xj)) / (xi - xj)), 1), 0);

const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

type GraphProps = {
  ox: number; oy: number; kx: number; ky: number;
  dotStart?: (i: number) => number;
  curveStart?: number; curveDur?: number;
  tiles?: boolean; hl?: number; size?: number; tile?: number;
  label?: boolean; tickSize?: number;
  off?: Pt[];
};
const Graph: React.FC<GraphProps> = ({ ox, oy, kx, ky, dotStart = () => 0, curveStart = 0, curveDur = 60, tiles = true, hl = 0, size = 48, tile = 66, label = true, tickSize = 40, off }) => {
  const f = useCurrentFrame();
  const X = (x: number) => ox + x * kx;
  const Y = (y: number) => oy - y * ky;
  const d = Array.from({ length: 81 }, (_, i) => {
    const x = i * 0.05;
    return `${i ? 'L' : 'M'} ${X(x)} ${Y(lag(x))}`;
  }).join(' ');
  const cp = ease(f, curveStart, curveDur);
  const offs: Pt[] = off ?? [[tile * 1.0, tile * 0.1], [-tile * 0.95, -tile * 0.7], [0, tile * 1.0], [-tile * 0.95, -tile * 0.7], [tile * 0.2, tile * 1.0]];
  return (
    <>
      <line x1={ox} y1={oy} x2={X(4.35)} y2={oy} stroke={C.muted} strokeWidth={4} />
      <line x1={ox} y1={oy} x2={ox} y2={Y(5.3)} stroke={C.muted} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((t) => (
        <g key={t}>
          <line x1={X(t)} y1={oy} x2={X(t)} y2={oy + 12} stroke={C.muted} strokeWidth={4} />
          <text x={X(t)} y={oy + 14 + tickSize * 0.9} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={tickSize} textAnchor="middle">{t}</text>
        </g>
      ))}
      {[1, 2, 3, 4, 5].map((t) => (
        <g key={t}>
          <line x1={ox - 12} y1={Y(t)} x2={ox} y2={Y(t)} stroke={C.muted} strokeWidth={4} />
          <text x={ox - 22} y={Y(t)} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={tickSize} textAnchor="end" dominantBaseline="central">{t}</text>
        </g>
      ))}
      {cp > 0 && <path d={d} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cp} />}
      {label && cp > 0.9 && <text x={X(4.08)} y={Y(lag(4)) - 70} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={size + 4} opacity={ease(f, curveStart + curveDur * 0.9, 12)}>P(x)</text>}
      {PTS.map(([x, y], i) => {
        const s = ease(f, dotStart(i), 10);
        if (s <= 0) return null;
        const cx = X(x) + offs[i][0];
        const cy = Y(y) + offs[i][1];
        return (
          <g key={i} opacity={s}>
            <circle cx={X(x)} cy={Y(y)} r={13} fill={C.ink} />
            {tiles && (
              <>
                <rect x={cx - tile / 2} y={cy - tile / 2} width={tile} height={tile} rx={16} fill={hl > 0 ? C.green : C.card} stroke={hl > 0 ? C.green : C.line} strokeWidth={4} style={{ filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.10))' }} />
                <text x={cx} y={cy + 2} fill={hl > 0 ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{y}</text>
              </>
            )}
          </g>
        );
      })}
    </>
  );
};

// ---------- difference triangle ----------
type Cell = number | string;
const Tri: React.FC<{
  rows: Cell[][]; ox: number; oy: number; cw: number; rh: number; starts: number[]; size?: number;
  color?: Record<string, string>; ring?: { r: number; j: number; color: string; start: number };
}> = ({ rows, ox, oy, cw, rh, starts, size = 56, color = {}, ring }) => {
  const f = useCurrentFrame();
  const X = (r: number, j: number) => ox + (j + r / 2) * cw;
  const Y = (r: number) => oy + r * rh;
  return (
    <>
      {rows.map((row, r) => {
        const o = ease(f, starts[r], 12);
        if (o <= 0) return null;
        return (
          <g key={r} opacity={o}>
            {r > 0 &&
              row.map((_, j) => (
                <g key={j} stroke={C.muted} strokeWidth={3} opacity={0.7}>
                  <line x1={X(r - 1, j) + 6} y1={Y(r - 1) + size * 0.55} x2={X(r, j) - 10} y2={Y(r) - size * 0.58} />
                  <line x1={X(r - 1, j + 1) - 6} y1={Y(r - 1) + size * 0.55} x2={X(r, j) + 10} y2={Y(r) - size * 0.58} />
                </g>
              ))}
            {row.map((v, j) => (
              <text key={j} x={X(r, j)} y={Y(r)} fill={color[`${r},${j}`] ?? C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
                {v}
              </text>
            ))}
          </g>
        );
      })}
      {ring && (
        <ellipse cx={X(ring.r, ring.j)} cy={Y(ring.r)} rx={size * 1.0} ry={size * 0.75} fill="none" stroke={ring.color} strokeWidth={8} opacity={ease(f, ring.start, 10)} />
      )}
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean; op?: number }> = ({ y, tex, start, x = 120, size = 52, color = C.ink, out, center = false, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = p * op * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string }> = ({ x, y, w, h, start, out, color = C.green }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: o }} />;
};

const QCard: React.FC<{ scene: Scene; m1?: number; m2?: number; fadeIn?: boolean }> = ({ m1 = 1e9, m2 = 1e9, fadeIn = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 120, width: 980, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(fadeIn ? fadeUp(f, 0) : {}) }}>
      A polynomial <Tex tex="P" size={48} /> has degree at most <Tex tex="4" size={48} /> and real coefficients. <Tex tex="P(x)" size={48} /> is an integer for <span style={{ whiteSpace: 'nowrap' }}><Tex tex="x = 0, 1, 2, 3, 4" size={48} /></span>. What is the{' '}
      <Mark on={m1}>smallest positive</Mark> value its <Mark on={m2}><Tex tex="x^4" size={48} /> coefficient</Mark> can have?
    </div>
  );
};

const CHOICES = ['\\dfrac{1}{48}', '\\dfrac{1}{24}', '\\dfrac{1}{12}', '\\dfrac{1}{6}', '\\dfrac{1}{4}'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={52} />
        </div>
      ))}
    </div>
  );
};

// small graph used in question / asked / pause scenes
const SG = { ox: 1150, oy: 600, kx: 150, ky: 66, tile: 60, size: 44, tickSize: 38 };
const SGOFF: Pt[] = [[62, -4], [-52, -46], [0, 56], [-52, -46], [10, 58]];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Graph ox={330} oy={730} kx={330} ky={118} dotStart={(i) => 6 + i * 38} curveStart={at(scene, 0, 0.35)} curveDur={75} tile={80} size={56} tickSize={44}
          off={[[80, 8], [-72, -62], [0, 76], [-72, -62], [14, 76]]} />
      </Stage>
      <div style={{ position: 'absolute', left: 420, top: 130, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '16px 34px', fontSize: 56, fontWeight: 900, color: C.violet, boxShadow: '0 8px 30px rgba(123,97,255,0.18)', ...fadeUp(f, at(scene, 0, 0.55)) }}>
        <Tex tex="x^4\text{ coefficient} = \,?" size={56} color={C.violet} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow y={690} start={(i) => at(scene, i < 3 ? 4 : 5, i < 3 ? 0.05 + i * 0.3 : 0.05 + (i - 3) * 0.35)} />
    <Stage>
      <Graph {...SG} off={SGOFF} curveStart={0} curveDur={1} />
    </Stage>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard scene={scene} fadeIn={false} m1={at(scene, 2, 0.3)} m2={at(scene, 2, 0.65)} />
      <Stage>
        <Graph {...SG} off={SGOFF} curveStart={0} curveDur={1} hl={ease(f, at(scene, 0, 0.45), 12)} />
      </Stage>
      <div style={{ position: 'absolute', left: 80, top: 640, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '18px 36px', fontSize: 54, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 1, 0.5)) }}>
        coefficients: fractions allowed
      </div>
    </>
  );
};

const makePause = (seconds: number, prompt: string, withGraph: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={130} w={1000} size={58} weight={900} style={fadeUp(f, 6)}>{prompt}</Text>
      {withGraph ? (
        <>
          <Stage>
            <Graph ox={140} oy={585} kx={190} ky={72} tile={64} size={46} tickSize={38} curveStart={0} curveDur={1} off={SGOFF} />
          </Stage>
          <ChoiceRow y={665} start={() => 0} />
        </>
      ) : (
        <div style={{ position: 'absolute', left: 80, top: 330, ...fadeUp(f, 10) }}>
          <Tex tex="P(0), P(1), P(2), P(3) \in \mathbb{Z}" size={56} />
        </div>
      )}
      <Countdown scene={scene} seconds={seconds} x={1500} y={470} tick={TICK} />
    </>
  );
};

const X4 = [[0, 1, 16, 81, 256], [1, 15, 65, 175], [14, 50, 110], [36, 60], [24]];
const X3 = [[0, 1, 8, 27, 64], [1, 7, 19, 37], [6, 12, 18], [6, 6], [0]];

const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={300} y={130} w={1200} size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>
        Difference table for <Tex tex="x^4" size={54} color={C.violet} />
      </Text>
      <Stage>
        <Tri rows={X4} ox={310} oy={290} cw={190} rh={112} size={56}
          starts={[at(scene, 1, 0.45), at(scene, 2, 0.55), at(scene, 3, 0.45), at(scene, 4, 0.1), at(scene, 4, 0.62)]}
          ring={{ r: 4, j: 0, color: C.violet, start: at(scene, 5, 0.7) }} color={{ '4,0': C.violet }} />
      </Stage>
      <Text x={1240} y={270} w={660} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.1))}>
        each number = right − left
      </Text>
      <Eq x={1240} y={470} start={at(scene, 5, 0.25)} size={58} tex="24 = 4\times3\times2\times1" />
      <Eq x={1240} y={570} start={at(scene, 5, 0.6)} size={64} color={C.violet} tex="= 4!" />
    </>
  );
};

const Lower: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const red: Record<string, string> = {};
  const hl = ease(f, at(scene, 1, 0.3), 10);
  if (hl > 0.5) {
    red['3,0'] = C.red;
    red['3,1'] = C.red;
    red['4,0'] = C.red;
  }
  const strip = ['x^4 \\to 24', 'x^3 \\to 0', 'x^2 \\to 0', 'x \\to 0', '1 \\to 0'];
  return (
    <>
      <Text x={260} y={120} w={900} size={50} weight={900} color={C.violet} style={fadeUp(f, 4)}>
        Now <Tex tex="x^3" size={52} color={C.violet} />
      </Text>
      <Stage>
        <Tri rows={X3} ox={240} oy={260} cw={160} rh={108} size={52}
          starts={[at(scene, 0, 0.5), at(scene, 0, 0.7), at(scene, 1, 0.1), at(scene, 1, 0.3), at(scene, 1, 0.6)]} color={red} />
      </Stage>
      <Text x={1150} y={150} w={700} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.05))}>
        row four of each
      </Text>
      {strip.map((s, i) => (
        <Eq key={i} x={1150} y={230 + i * 100} size={60} start={at(scene, 2, 0.15 + i * 0.13)} tex={s} color={i === 0 ? C.violet : C.ink} />
      ))}
    </>
  );
};

const Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [5, 4, 3, 2, 1];
  const cw = 140;
  const rh = 90;
  const ox = 1130;
  const oy = 215;
  const starts = [at(scene, 2, 0.08), at(scene, 2, 0.25), at(scene, 2, 0.4), at(scene, 2, 0.55), at(scene, 2, 0.7)];
  return (
    <>
      <Eq y={150} start={at(scene, 0, 0.3)} tex="P(x) = c\,x^4 + (\text{lower terms})" />
      <Eq y={290} start={at(scene, 1, 0.55)} tex="\text{last row} = 24c + 0" />
      <Stage>
        {rows.map((n, r) =>
          Array.from({ length: n }, (_, j) => {
            const o = ease(f, starts[r], 12);
            const x = ox + (j + r / 2) * cw;
            const y = oy + r * rh;
            return o <= 0 ? null : <rect key={`${r}-${j}`} x={x - 36} y={y - 36} width={72} height={72} rx={18} fill={C.green} opacity={o * 0.9} />;
          }),
        )}
      </Stage>
      <Text x={ox - 140} y={oy + 5 * rh - 10} w={760} size={50} weight={900} color={C.green} style={fadeUp(f, at(scene, 2, 0.6))}>
        whole − whole = whole
      </Text>
      <Eq y={410} start={at(scene, 3, 0.2)} size={52} tex="24c\text{ is whole, and }24c > 0" />
      <Eq y={490} start={at(scene, 3, 0.6)} size={52} tex="\Rightarrow\; 24c \ge 1" />
      <Eq x={170} y={610} start={at(scene, 4, 0.3)} size={76} tex="c \ge \dfrac{1}{24}" />
      <Boxed x={130} y={585} w={440} h={240} start={at(scene, 4, 0.6)} />
    </>
  );
};

const Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [[0, 0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 1], [0, 1], [1]];
  return (
    <>
      <Text x={140} y={120} w={800} size={50} weight={900} color={C.violet} style={fadeUp(f, 4)}>
        Outputs 0, 0, 0, 0, 1
      </Text>
      <Stage>
        <Tri rows={rows} ox={170} oy={260} cw={120} rh={108} size={56}
          starts={[at(scene, 1, 0.3), at(scene, 1, 0.45), at(scene, 1, 0.6), at(scene, 1, 0.75), at(scene, 1, 0.88)]} color={{ '4,0': C.green }} />
      </Stage>
      <Eq x={900} y={190} start={at(scene, 2, 0.45)} size={64} tex="\dfrac{x(x-1)(x-2)(x-3)}{24}" />
      <Eq x={900} y={400} start={at(scene, 3, 0.1)} size={52} tex="x:\;0\;\;1\;\;2\;\;3\;\;4" color={C.muted} />
      <Eq x={900} y={470} start={at(scene, 3, 0.2)} size={52} tex="P:\;0\;\;0\;\;0\;\;0\;\;1" />
      <Eq x={900} y={580} start={at(scene, 3, 0.65)} size={56} tex="\dfrac{4\cdot3\cdot2\cdot1}{24} = 1" color={C.green} />
      <Eq x={1360} y={590} start={at(scene, 4, 0.1)} size={56} tex="c = \dfrac{1}{24}" color={C.violet} />
      <Answer x={1730} y={500} value="B" start={at(scene, 4, 0.95)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const spike = (i: number) => (x: number) => {
  let v = 1;
  for (let j = 0; j < 5; j++) if (j !== i) v *= (x - j) / (i - j);
  return v;
};
const TOPS = ['\\dfrac{1}{24}', '-\\dfrac{1}{6}', '\\dfrac{1}{4}', '-\\dfrac{1}{6}', '\\dfrac{1}{24}'];

const Spikes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kx = 62;
  const ky = 130;
  const y0 = 340;
  const cx = (i: number) => 200 + i * 380;
  const focus = ease(f, at(scene, 2, 0.05), 12) * (1 - ease(f, at(scene, 5, 0.02), 12));
  const plotOp = (i: number) => (i === 2 ? 1 : 1 - 0.8 * focus);
  return (
    <>
      <Stage>
        {[0, 1, 2, 3, 4].map((i) => {
          const o = ease(f, at(scene, 0, 0.5) + i * 8, 12) * plotOp(i);
          const g = spike(i);
          const x0 = cx(i) - 2 * kx;
          const d = Array.from({ length: 81 }, (_, s) => {
            const x = s * 0.05;
            return `${s ? 'L' : 'M'} ${x0 + x * kx} ${y0 - g(x) * ky}`;
          }).join(' ');
          const p = ease(f, at(scene, 1, 0.1) + i * 14, 24);
          return (
            <g key={i} opacity={o}>
              <line x1={x0 - 10} y1={y0} x2={x0 + 4 * kx + 10} y2={y0} stroke={C.muted} strokeWidth={4} />
              <path d={d} fill="none" stroke={i === 2 ? C.violet : C.primary} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {[0, 1, 2, 3, 4].map((j) => (
                <circle key={j} cx={x0 + j * kx} cy={y0 - (j === i ? 1 : 0) * ky} r={j === i ? 13 : 10} fill={j === i ? C.green : C.ink} opacity={ease(f, at(scene, 1, 0.1), 10)} />
              ))}
              <text x={cx(i)} y={y0 + 100} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={44} textAnchor="middle" opacity={ease(f, at(scene, 1, 0.5), 10) * plotOp(i)}>
                {`at ${i}`}
              </text>
            </g>
          );
        })}
      </Stage>
      <Eq x={960} center y={480} start={at(scene, 2, 0.4)} out={at(scene, 5, 0.02)} size={56} tex="x(x-1)(x-3)(x-4)" />
      <Eq x={960} center y={565} start={at(scene, 3, 0.55)} out={at(scene, 5, 0.02)} size={56} tex="2\cdot1\cdot(-1)\cdot(-2) = 4" />
      <Eq x={960} center y={650} start={at(scene, 4, 0.2)} out={at(scene, 5, 0.02)} size={56} color={C.violet} tex="\div\, 4 \;\Rightarrow\; \text{top coefficient } \dfrac{1}{4}" />
      {TOPS.map((t, i) => (
        <Eq key={i} x={cx(i)} center y={500} start={at(scene, 5, 0.38 + i * 0.1)} size={58} color={i === 2 ? C.violet : C.ink} tex={t} />
      ))}
    </>
  );
};

const Combine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const early = 1 - ease(f, at(scene, 6, 0.02), 12); // rows 0-3 leave at line 6
  const late = ease(f, at(scene, 7, 0.0), 12);
  const L4 = 'P(0) - 4P(1) + 6P(2) - 4P(3) + P(4)';
  const L4c = '{\\color{#7b61ff}1}\\cdot P(0) - {\\color{#7b61ff}4}P(1) + {\\color{#7b61ff}6}P(2) - {\\color{#7b61ff}4}P(3) + {\\color{#7b61ff}1}\\cdot P(4)';
  const ticks = [0, 1, 2, 3, 4];
  const out = at(scene, 7, 0.0);
  return (
    <>
      <div style={{ opacity: 1 - late }}>
        <div style={{ opacity: early }}>
          <Eq y={130} start={at(scene, 0, 0.35)} size={50} tex="P = P(0)\,S_0 + P(1)\,S_1 + \dots + P(4)\,S_4" />
          <Eq x={1000} y={240} start={at(scene, 0, 0.6)} size={48} color={C.muted} tex="S_k = \text{spike at } k" />
          <Stage>
            <g opacity={ease(f, at(scene, 1, 0.1), 12)}>
              <line x1={160} y1={290} x2={900} y2={290} stroke={C.muted} strokeWidth={5} />
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={200 + t * 160} y1={270} x2={200 + t * 160} y2={310} stroke={C.violet} strokeWidth={7} />
                  <text x={200 + t * 160} y={355} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={44} textAnchor="middle">{t}</text>
                </g>
              ))}
            </g>
          </Stage>
          <Eq y={375} x={120} start={at(scene, 2, 0.3)} size={48} color={C.violet} tex="\text{difference: degree} \le 4,\ \text{five zeros} \Rightarrow \text{zero}" />
          <div style={{ opacity: 1 - 0.0 }}>
            <Eq y={455} start={at(scene, 3, 0.35)} size={50} tex="c = \dfrac{P(0)}{24} - \dfrac{P(1)}{6} + \dfrac{P(2)}{4} - \dfrac{P(3)}{6} + \dfrac{P(4)}{24}" />
          </div>
        </div>
        <Eq y={610} start={at(scene, 4, 0.3)} out={at(scene, 6, 0.1)} size={50} tex={`c = \\dfrac{${L4}}{24}`} />
        <Eq x={1310} y={622} start={at(scene, 5, 0.45)} out={at(scene, 6, 0.1)} size={52} color={C.green} tex="\text{if } c>0:\ c \ge \dfrac{1}{24}" />
        <div style={{ opacity: ease(f, at(scene, 6, 0.1), 12) }}>
          <Eq y={610} start={0} size={50} tex={`c = \\dfrac{${L4c}}{24}`} />
        </div>
      </div>
      <Eq y={150} x={120} start={at(scene, 6, 0.1)} out={out} size={64} color={C.violet} tex="\text{both ways: } 24c" />
      <Eq y={290} x={120} start={at(scene, 6, 0.45)} out={out} size={50} tex="\text{table's last number} = P(0) - 4P(1) + 6P(2) - 4P(3) + P(4)" />
      <div style={{ opacity: late }}>
        <Text x={960} y={160} w={1500} size={68} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 7, 0.1))}>Points not evenly spaced?</Text>
        <Text x={960} y={270} w={1500} size={68} weight={900} align="center" style={fadeUp(f, at(scene, 7, 0.55))}>Spikes still work.</Text>
        <Stage>
          <line x1={400} y1={560} x2={1520} y2={560} stroke={C.muted} strokeWidth={5} />
          {[0, 1, 3, 7].map((t) => (
            <g key={t} opacity={ease(f, at(scene, 7, 0.55), 12)}>
              <line x1={450 + t * 140} y1={535} x2={450 + t * 140} y2={585} stroke={C.violet} strokeWidth={8} />
              <text x={450 + t * 140} y={650} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle">{t}</text>
            </g>
          ))}
        </Stage>
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; tag: string; tex: string; note: string; texSize?: number }> = ({ x, y, w = 840, h = 250, start, tag, tex, note, texSize = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 18, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900 }}>{tag}</div>
      <div style={{ position: 'absolute', left: 130, top: 14, whiteSpace: 'nowrap' }}><Tex tex={tex} size={texSize} /></div>
      <div style={{ position: 'absolute', left: 30, bottom: 10, fontSize: 48, fontWeight: 800, color: C.red }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TrapCard x={80} y={110} start={at(scene, 0, 0.45)} tag="C" tex="\dfrac{1}{4\times3} = \dfrac{1}{12}" note="stopped at 4 × 3, not 4!" />
      <TrapCard x={980} y={110} start={at(scene, 1, 0.45)} tag="E" tex="\dfrac{1}{4}" note="divided by the degree 4" />
      <TrapCard x={80} y={370} start={at(scene, 2, 0.45)} tag="D" tex="\dfrac{1}{3!} = \dfrac{1}{6}" note="that is the cubic rule" />
      <TrapCard x={980} y={370} start={at(scene, 3, 0.4)} tag="A" tex="24\times\dfrac{1}{48} = \dfrac{1}{2}" note="not whole  ✗" texSize={50} />
      <div style={{ position: 'absolute', left: 80, top: 640, width: 1740, height: 190, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, ...fadeUp(f, at(scene, 4, 0.3)) }}>
        <div style={{ position: 'absolute', left: 40, top: 28, width: 700, lineHeight: 1.2, fontSize: 52, fontWeight: 900, color: C.violet }}>whole outputs ≠ whole coefficients</div>
        <div style={{ position: 'absolute', left: 760, top: 40, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 4, 0.65), 12) }}>
          <Tex tex="\dfrac{x(x-1)}{2} \to 0,\ 0,\ 1,\ 3,\ 6" size={52} />
        </div>
      </div>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1500, background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 48, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A polynomial of degree at most <Tex tex="3" size={50} /> gives integers at <span style={{ whiteSpace: 'nowrap' }}><Tex tex="x = 0, 1, 2, 3" size={50} /></span>. What is the <Mark on={at(scene, 1, 0.3)}>smallest positive</Mark> value of its <Mark on={at(scene, 1, 0.6)}><Tex tex="x^3" size={50} /> coefficient</Mark>?
      </div>
      <div style={{ position: 'absolute', left: 80, top: 470, display: 'flex', gap: 30, ...fadeUp(f, at(scene, 0, 0.6)) }}>
        {[0, 1, 2, 3].map((x) => (
          <div key={x} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 100, height: 100, borderRadius: 24, background: C.green, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>int</div>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>x = {x}</div>
          </div>
        ))}
      </div>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={160} y={120} w={800} size={50} weight={900} color={C.violet} style={fadeUp(f, 4)}>
        Table for <Tex tex="x^3" size={52} color={C.violet} />
      </Text>
      <Stage>
        <Tri rows={[[0, 1, 8, 27], [1, 7, 19], [6, 12], [6]]} ox={210} oy={260} cw={170} rh={112} size={56}
          starts={[at(scene, 0, 0.2), at(scene, 0, 0.4), at(scene, 0, 0.6), at(scene, 0, 0.8)]}
          color={{ '3,0': C.violet }} ring={{ r: 3, j: 0, color: C.violet, start: at(scene, 0, 0.85) }} />
      </Stage>
      <Eq x={1000} y={230} start={at(scene, 0, 0.88)} size={60} color={C.violet} tex="6 = 3!" />
      <Eq x={1000} y={360} start={at(scene, 1, 0.3)} size={54} tex="6c \ge 1 \Rightarrow c \ge \dfrac{1}{6}" />
      <Eq x={1000} y={530} start={at(scene, 2, 0.15)} size={56} tex="\dfrac{x(x-1)(x-2)}{6}" />
      <Answer x={1660} y={690} value="1/6" start={at(scene, 2, 0.98)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={150} w={1500} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.1))}>
        Here's the big idea
      </Text>
      <Eq x={960} center y={270} start={at(scene, 1, 0.3)} size={48} color={C.muted} tex="(d = \text{degree},\ \ x = 0, 1, \dots, d)" />
      <Eq x={960} center y={375} start={at(scene, 2, 0.35)} size={60} tex="\text{row } d = (\text{top coeff}) \times d!" />
      <Boxed x={360} y={345} w={1200} h={140} start={at(scene, 2, 0.75)} />
      <Eq x={960} center y={560} start={at(scene, 3, 0.35)} size={56} color={C.green} tex="\text{whole outputs} \Rightarrow \text{whole last row}" />
      <SignOff start={at(scene, 4, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 4, 0.3)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 'Smallest positive x⁴ coefficient?', true),
  'sol1-table': Table,
  'sol1-lower': Lower,
  'sol1-bound': Bound,
  'sol1-reach': Reach,
  'sol2-spikes': Spikes,
  'sol2-combine': Combine,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(5, 'Degree 3: smallest positive x³ coefficient?', false),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap + the x⁴ difference triangle with "?", no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think it's", <span style={{ color: C.red }}>1/4?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Tri rows={[[0, 1, 16, 81, 256], [1, 15, 65, 175], [14, 50, 110], [36, 60], ['?']]} ox={90} oy={90} cw={125} rh={115} size={50}
        starts={[-99, -99, -99, -99, -99]} color={{ '4,0': C.red }} ring={{ r: 4, j: 0, color: C.violet, start: -99 }} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
