import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-share-three-threes';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TWO = C.violet; // twos = purple tokens
const THREE = C.primary; // threes = green tokens
type Pt = [number, number];

// ---------- small building blocks ----------

/** Absolutely positioned block that fades up at `start` and (optionally) out at `out`. */
const Fade: React.FC<{ x: number; y: number; start: number; out?: number; center?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, out, center, w = 2000, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = Math.min(ease(f, start, 10), out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - p) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; tex: string; center?: boolean }> = ({ x, y, start, out, size = 56, color, tex, center }) => (
  <Fade x={x} y={y} start={start} out={out} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Tx: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, size = 48, color = C.ink, weight = 800, center, children }) => (
  <Fade x={x} y={y} start={start} out={out} center={center} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </Fade>
);

const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 44, center, children }) => (
  <Fade x={x} y={y} start={start} out={out} center={center} style={{ fontSize: size, fontWeight: 900 }}>
    <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', display: 'inline-block' }}>{children}</span>
  </Fade>
);

const Stamp: React.FC<{ x: number; y: number; start: number; out?: number; color: string; children: React.ReactNode }> = ({ x, y, start, out, color, children }) => (
  <Fade x={x} y={y} start={start} out={out} style={{ fontSize: 48, fontWeight: 900, color }}>
    <span style={{ display: 'inline-block', background: C.card, border: `6px solid ${color}`, borderRadius: 20, padding: '4px 22px', transform: 'rotate(-4deg)', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>{children}</span>
  </Fade>
);

/** Rounded outline (ring around a column, box, cell). */
const RingBox: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; out?: number; r?: number; sw?: number }> = ({ x, y, w, h, color, start, out, r = 18, sw = 7 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `${sw}px solid ${color}`, borderRadius: r, opacity: o, boxSizing: 'border-box' }} />;
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 64 }) => (
  <Fade x={x} y={y} start={start} out={out} style={{ fontSize: size, fontWeight: 900, color: ok ? C.green : C.red, lineHeight: 1 }}>
    {ok ? '✓' : '✗'}
  </Fade>
);

/** A token: a circle with the prime inside. */
const Tok: React.FC<{ x: number; y: number; n: 2 | 3; o?: number; s?: number }> = ({ x, y, n, o = 1, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={34} fill={n === 2 ? TWO : THREE} />
    <text textAnchor="middle" dominantBaseline="central" y={3} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48}>
      {n}
    </text>
  </g>
);

/** A token that flies from `from` to `to` at `start` and stays there (start < 0: already there). */
const FlyTok: React.FC<{ start: number; dur?: number; from: Pt; to: Pt; n: 2 | 3 }> = ({ start, dur = 26, from, to, n }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  return <Tok x={from[0] + (to[0] - from[0]) * p} y={from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 70} n={n} o={Math.min(1, (f - start + 1) / 6)} />;
};

// ---------- the core figure: two baskets and the need bar ----------
const SL2 = [1000, 1090, 1180];
const SL3 = [1330, 1420, 1510];
const SY = 200;
const slot = (n: 2 | 3, i: number): Pt => [n === 2 ? SL2[i] : SL3[i], SY];
const LB: Pt = [560, 460]; // left basket token source
const RB: Pt = [1360, 460];
const LBc: Pt = [560, 345]; // compact baskets
const RBc: Pt = [1360, 345];

const Baskets: React.FC<{ top?: number; h?: number; o?: number; labels?: boolean; children?: React.ReactNode }> = ({ top = 300, h = 320, o = 1, children }) => {
  const box = (x: number, tex: string): React.ReactNode => (
    <div style={{ position: 'absolute', left: x, top, width: 600, height: h, background: C.card, border: `6px solid ${C.line}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', justifyContent: 'center', alignItems: h < 200 ? 'center' : 'flex-start', paddingTop: h < 200 ? 0 : 22, boxSizing: 'border-box' }}>
      <Tex tex={tex} size={64} />
    </div>
  );
  return (
    <div style={{ opacity: o }}>
      {box(260, 'n^2-1')}
      {box(1060, '2^n+1')}
      {children}
    </div>
  );
};

const NeedBar: React.FC<{ start?: number; pulse3?: number; fade?: number }> = ({ start = 0, pulse3 = 0, fade = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * fade;
  const pl = pulse3 * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.18)));
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 160, width: 1320, height: 80, background: C.card, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', opacity: o }}>
        <div style={{ position: 'absolute', left: 36, top: 2 }}>
          <Tex tex="216 = 2^3 \cdot 3^3" size={54} />
        </div>
      </div>
      <Stage>
        <g opacity={o}>
          {[2, 3].map((n) =>
            [0, 1, 2].map((i) => {
              const [x, y] = slot(n as 2 | 3, i);
              return (
                <g key={`${n}${i}`}>
                  <circle cx={x} cy={y} r={34} fill="none" stroke={n === 2 ? TWO : THREE} strokeWidth={5} strokeDasharray="10 9" />
                  {n === 3 && pl > 0 && <circle cx={x} cy={y} r={44} fill="none" stroke={THREE} strokeWidth={8} opacity={pl} />}
                </g>
              );
            }),
          )}
        </g>
      </Stage>
    </>
  );
};

/** Sticky note for the rest of Solution 1. */
const NoteOdd: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={1600} y={172} start={start} color={TWO} size={44}>
    n odd
  </Chip>
);

/** The question as text (card). */
const QCard: React.FC<{ x: number; y: number; w: number; f0: number; f1?: number; size?: number; variant?: boolean }> = ({ x, y, w, f0, f1, size = 52, variant }) => {
  const f = useCurrentFrame();
  const s1 = f1 ?? f0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '32px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, f0) }}>
      <div>
        For how many whole numbers <Tex tex="n" size={size + 4} /> with <Tex tex={variant ? '1 \\le n \\le 90' : '1 \\le n \\le 180'} size={size + 2} />,
      </div>
      <div style={{ ...fadeUp(f, s1), textAlign: 'center' }}>
        <Tex tex={variant ? '(n-1)(2^n+1)' : '(n^2-1)(2^n+1)'} size={size + 14} />
      </div>
      <div style={fadeUp(f, s1 + 6)}>
        is it divisible by <Mark on={s1 + 10}><Tex tex={variant ? '54' : '216'} size={size + 2} /></Mark>?
      </div>
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const trap = at(scene, 0, 0.12);
  const strike = at(scene, 0, 0.5);
  const p = (k: number) => ease(f, k, 14);
  return (
    <>
      <Eq x={960} y={110} start={0} size={104} center tex="(n^2-1)(2^n+1)" />
      <Eq x={960} y={250} start={6} size={84} center tex="\div\, 216" />
      {/* the faint empty baskets */}
      <Baskets top={540} h={220} o={0.35} />
      <Fade x={1480} y={290} start={trap}>
        <div style={{ position: 'relative', display: 'inline-block', background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '12px 40px', fontSize: 84, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)' }}>
          50?
          <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 9, background: C.red, borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${p(strike)}) rotate(-6deg)` }} />
        </div>
      </Fade>
      <Tx x={1480} y={420} start={strike + 8} size={48} color={C.red}>
        wrong!
      </Tx>
      <Fade x={470} y={290} start={at(scene, 0, 0.72)}>
        <span style={{ background: C.card, border: `5px solid ${C.ink}`, borderRadius: 18, padding: '4px 22px', display: 'inline-block' }}>
          <Tex tex="n = 3" size={60} />
        </span>
      </Fade>
      {[0, 1, 2].map((i) => {
        const s = at(scene, 1, 0.1 + i * 0.12);
        const bob = Math.sin((f - s) * 0.12 + i) * 8;
        const o = ease(f, s, 10);
        return (
          <div key={i}>
            <Stage>
              <Tok x={760 + i * 200} y={470 + bob} n={3} o={o} />
            </Stage>
            <Tx x={760 + i * 200 - 18} y={375 + bob} start={s + 6} size={56} color={C.amber} weight={900}>
              ?
            </Tx>
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={130} w={1620} f0={0} f1={0} size={52} />
    <Choices x={250} y={640} start={(i) => at(scene, 2, 0.14 + i * 0.13)} items={['10', '20', '30', '40', '50']} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = (2n ** 180n).toString();
  const gone = at(scene, 1, 0);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, gone - 4, 8) }}>
        <Eq x={400} y={150} start={0} size={120} tex="2^{180}" />
        <Fade x={300} y={340} start={8} style={{ fontSize: 72, fontWeight: 800, color: C.muted, letterSpacing: 4, width: 1700, overflow: 'hidden' }}>
          {big}
        </Fade>
        <Chip x={1180} y={170} start={at(scene, 0, 0.35)} color={C.red} size={56}>
          too big!
        </Chip>
        <Chip x={300} y={520} start={at(scene, 0, 0.7)} color={THREE} size={52}>
          count factors
        </Chip>
      </div>
      <Eq x={960} y={420} start={at(scene, 1, 0.02)} size={72} center tex="216 = 8 \times 27 = 2^3 \times 3^3" />
      <NeedBar start={at(scene, 1, 0.5)} />
    </>
  );
};

const makePause = (prompt: React.ReactNode, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={100} y={190} w={1250} f0={0} size={46} variant={variant} />
      <div style={{ position: 'absolute', left: 100, top: 570, width: 1050, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, 6) }}>{prompt}</div>
      <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <NeedBar />
      <Baskets />
      {/* L1: right basket has no 2s */}
      <Stamp x={1110} y={440} start={at(scene, 0, 0.55)} color={TWO}>
        odd → no 2<span style={{ textDecoration: 'line-through' }}>s</span>
      </Stamp>
      {/* L2: n even */}
      <Stamp x={310} y={440} start={at(scene, 1, 0.55)} out={at(scene, 2, 0.05)} color={TWO}>
        n even → no 2s
      </Stamp>
      <Eq x={260} y={655} start={at(scene, 1, 0.0)} out={at(scene, 2, 0.0)} size={52} tex="n = 8:\ 8^2 - 1 = 63" />
      <Tx x={800} y={668} start={at(scene, 1, 0.25)} out={at(scene, 2, 0.0)} color={C.red}>
        odd
      </Tx>
      <Chip x={1060} y={660} start={at(scene, 1, 0.75)} out={at(scene, 2, 0.05)} color={TWO}>
        n must be odd
      </Chip>
      {/* L3: the two evens in a row */}
      <Eq x={300} y={420} start={at(scene, 2, 0.08)} size={60} tex="=\ (n-1)(n+1)" />
      <Eq x={260} y={655} start={at(scene, 2, 0.3)} out={at(scene, 3, 0.1)} size={52} tex={'n=5:\\ {\\color{#7b61ff}4} \\times {\\color{#7b61ff}6} = 24'} />
      <Eq x={1000} y={655} start={at(scene, 2, 0.6)} out={at(scene, 3, 0.1)} size={52} tex={'n=7:\\ {\\color{#7b61ff}6} \\times {\\color{#7b61ff}8} = 48'} />
      <Eq x={260} y={655} start={at(scene, 3, 0.1)} size={52} tex={'n=5:\\ {\\color{#7b61ff}\\boxed{4}} \\times {\\color{#7b61ff}6} = 24'} />
      <Eq x={1000} y={655} start={at(scene, 3, 0.2)} size={52} tex={'n=7:\\ {\\color{#7b61ff}6} \\times {\\color{#7b61ff}\\boxed{8}} = 48'} />
      <Tx x={470} y={735} start={at(scene, 3, 0.1)} color={TWO} size={44}>
        ×4
      </Tx>
      <Tx x={1305} y={735} start={at(scene, 3, 0.2)} color={TWO} size={44}>
        ×4
      </Tx>
      <Stage>
        {[0, 1, 2].map((i) => (
          <FlyTok key={i} start={at(scene, 3, 0.3 + i * 0.16)} from={LB} to={slot(2, i)} n={2} />
        ))}
      </Stage>
      <NoteOdd start={at(scene, 3, 0.85)} />
    </>
  );
};

const THREE_BASE = (scene: Scene, upto: number) => (
  <>
    <NeedBar />
    <Baskets />
    <Stage>
      {[0, 1, 2].map((i) => (
        <FlyTok key={i} start={-999} from={LB} to={slot(2, i)} n={2} />
      ))}
    </Stage>
    <NoteOdd start={-999} />
    {upto > 0 && (
      <Stage>
        <FlyTok start={at(scene, 2, 0.15)} from={RB} to={slot(3, 0)} n={3} />
      </Stage>
    )}
  </>
);

const Threes: SceneComponent = ({ scene }) => {
  const cells = [2, 1, 2, 1, 2, 1];
  const CX = (i: number) => 700 + i * 130;
  const fork = at(scene, 3, 0.0);
  return (
    <>
      {THREE_BASE(scene, 1)}
      {/* L1 focus on the three slots */}
      <Stage>
        {SL3.map((x, i) => (
          <PulseRing key={i} x={x} y={SY} start={0} out={at(scene, 1, 0.0)} />
        ))}
      </Stage>
      {/* L2: powers of two leave 2 1 2 1 2 1 when divided by 3 */}
      <Tx x={150} y={660} start={at(scene, 1, 0.0)} out={fork} size={48}>
        n
      </Tx>
      <Eq x={150} y={720} start={at(scene, 1, 0.0)} out={fork} size={50} tex="2^n \div 3\ \text{leaves}" />
      {cells.map((v, i) => (
        <div key={i}>
          <Eq x={CX(i) - 14} y={652} start={at(scene, 1, 0.2 + i * 0.08)} out={fork} size={52} tex={String(i + 1)} />
          <Eq x={CX(i) - 14} y={722} start={at(scene, 1, 0.2 + i * 0.08)} out={fork} size={52} tex={String(v)} />
        </div>
      ))}
      {[0, 2, 4].map((i) => (
        <RingBox key={i} x={CX(i) - 34} y={642} w={80} h={150} color={TWO} start={at(scene, 1, 0.75)} out={fork} />
      ))}
      <Tx x={1000} y={805} start={at(scene, 1, 0.8)} out={fork} size={40} color={TWO}>
        odd n leave 2
      </Tx>
      {/* L3: the free three */}
      <Tx x={1280} y={248} start={at(scene, 2, 0.55)} size={40} color={THREE} weight={900}>
        ▶ free, from 2ⁿ+1
      </Tx>
      {/* L4: fork */}
      <Eq x={1420} y={110} start={fork + 4} size={64} color={C.amber} tex="?\ \ ?" />
      <Chip x={160} y={660} start={fork + 6} color={THREE} size={44}>
        Case 1: n not a multiple of 3
      </Chip>
      <Chip x={1010} y={660} start={fork + 16} color={TWO} size={44}>
        Case 2: n a multiple of 3
      </Chip>
    </>
  );
};

const PulseRing: React.FC<{ x: number; y: number; start: number; out: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, out, 8)) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.2)));
  return o > 0 ? <circle cx={x} cy={y} r={46} fill="none" stroke={THREE} strokeWidth={9} opacity={o} /> : null;
};

/** Cells of a header row + value row. */
const CellRow: React.FC<{ vals: (string | number)[]; x0: number; dx: number; y: number; size?: number; start: (i: number) => number; out?: number; color?: (i: number) => string | undefined }> = ({ vals, x0, dx, y, size = 52, start, out, color }) => (
  <>
    {vals.map((v, i) => (
      <Eq key={i} x={x0 + i * dx} y={y} start={start(i)} out={out} size={size} color={color?.(i)} tex={String(v)} center={false} />
    ))}
  </>
);

const Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cyc = [2, 4, 8, 7, 5, 1];
  const X = (i: number) => 560 + i * 130;
  const tableOut = at(scene, 4, 0.0);
  const boxOut = at(scene, 6, 0.0);
  const hop = ease(f, at(scene, 4, 0.72), 12);
  return (
    <>
      <NeedBar />
      <Baskets top={295} h={100} />
      <Stage>
        {[0, 1, 2].map((i) => (
          <FlyTok key={i} start={-999} from={LB} to={slot(2, i)} n={2} />
        ))}
        <FlyTok start={-999} from={RBc} to={slot(3, 0)} n={3} />
        <FlyTok start={at(scene, 5, 0.3)} from={LBc} to={slot(3, 1)} n={3} />
        <FlyTok start={at(scene, 5, 0.5)} from={LBc} to={slot(3, 2)} n={3} />
        {/* green panel */}
        <rect x={110} y={405} width={1700} height={420} rx={36} fill="none" stroke={THREE} strokeWidth={6} opacity={ease(f, 0, 10)} />
      </Stage>
      <NoteOdd start={-999} />
      <Tx x={150} y={418} start={0} size={48} color={THREE} weight={900}>
        Case 1: n not a multiple of 3
      </Tx>
      <Tx x={1330} y={246} start={at(scene, 2, 0.5)} out={at(scene, 5, 0.6)} size={34} color={THREE} weight={900}>
        ◀ from the left basket
      </Tx>
      {/* L2: 2^n ÷ 9 cycle */}
      <Eq x={150} y={485} start={at(scene, 1, 0.0)} out={tableOut} size={50} tex="n" />
      <Eq x={150} y={565} start={at(scene, 1, 0.0)} out={tableOut} size={48} tex="2^n \div 9\ \text{leaves}" />
      <CellRow vals={[1, 2, 3, 4, 5, 6]} x0={560} dx={130} y={485} start={(i) => at(scene, 1, 0.1 + i * 0.1)} out={tableOut} />
      <CellRow vals={cyc} x0={560} dx={130} y={565} start={(i) => at(scene, 1, 0.12 + i * 0.11)} out={tableOut} color={(i) => (i === 0 || i === 4 ? undefined : undefined)} />
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.8), 12) * (1 - ease(f, tableOut, 8))}>
          <path d={`M ${X(5) + 16} 640 C ${X(5) + 16} 700 ${X(0) + 16} 700 ${X(0) + 16} 645`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${X(0) + 2} 662 L ${X(0) + 16} 640 L ${X(0) + 34} 660`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Tx x={X(2) + 20} y={685} start={at(scene, 1, 0.85)} out={tableOut} size={44} color={C.muted}>
        cycle of 6
      </Tx>
      {/* L3: odd n that skip the multiples of 3: n = 1 and n = 5 */}
      {[0, 4].map((i) => (
        <RingBox key={i} x={X(i) - 22} y={475} w={92} h={160} color={THREE} start={at(scene, 2, 0.35 + i * 0.05)} out={tableOut} />
      ))}
      <Eq x={X(0) - 100} y={742} start={at(scene, 2, 0.6)} out={tableOut} size={52} tex="+1 \to 3" />
      <Eq x={X(4) - 100} y={742} start={at(scene, 2, 0.8)} out={tableOut} size={52} tex="+1 \to 6" />
      {/* L4: never zero, exactly one 3 */}
      <Eq x={X(0) + 120} y={742} start={at(scene, 3, 0.15)} out={tableOut} size={52} color={C.red} tex="\ne 0" />
      <Eq x={X(4) + 120} y={742} start={at(scene, 3, 0.3)} out={tableOut} size={52} color={C.red} tex="\ne 0" />
      <Chip x={1290} y={410} start={at(scene, 3, 0.55)} color={THREE} size={40}>
        exactly one 3
      </Chip>
      {/* L5: three in a row */}
      {[
        ['n-1', 640],
        ['n', 960],
        ['n+1', 1280],
      ].map(([t, cx], i) => (
        <Fade key={i} x={cx as number} y={525} start={at(scene, 4, 0.05 + i * 0.1)} out={boxOut} center w={230}>
          <div style={{ width: 230, height: 120, background: C.card, border: `6px solid ${C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
            <Tex tex={t as string} size={64} />
          </div>
        </Fade>
      ))}
      <Stage>
        {f >= at(scene, 4, 0.4) && f < at(scene, 5, 0.0) && <Tok x={640 + 600 * hop + 95} y={520} n={3} o={ease(f, at(scene, 4, 0.4), 8)} />}
        {f >= at(scene, 5, 0.0) && f < boxOut && (
          <>
            <Tok x={735} y={520} n={3} />
            <Tok x={675} y={520} n={3} s={ease(f, at(scene, 5, 0.1), 10)} />
          </>
        )}
      </Stage>
      <Tx x={960} y={665} start={at(scene, 4, 0.55)} out={boxOut} size={44} color={C.red} center>
        not ×3
      </Tx>
      <Tx x={640} y={665} start={at(scene, 5, 0.15)} out={boxOut} size={44} color={THREE} center>
        multiple of 9
      </Tx>
      {/* L7: the list */}
      <Eq x={170} y={500} start={at(scene, 6, 0.1)} size={62} tex="1,\ 17,\ 19,\ 35,\ 37,\ 53,\ \dots,\ 163,\ 179" />
      <Stage>
        <g opacity={ease(f, at(scene, 6, 0.3), 10)}>
          <path d="M 170 600 L 170 622 L 380 622 L 380 600" fill="none" stroke={THREE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Tx x={410} y={594} start={at(scene, 6, 0.3)} size={44} color={THREE}>
        per 18: two
      </Tx>
      <Eq x={170} y={690} start={at(scene, 6, 0.62)} size={80} color={THREE} tex="2 \times 10 = 20" />
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 640 + i * 280;
  const n3 = at(scene, 2, 0.0);
  const n9 = at(scene, 3, 0.0);
  const l5 = at(scene, 4, 0.0);
  const l6 = at(scene, 5, 0.0);
  const l7 = at(scene, 6, 0.0);
  const l8 = at(scene, 7, 0.0);
  const BY = 615; // y of the n-values boxes
  return (
    <>
      <NeedBar />
      <Baskets top={295} h={100} />
      <Stage>
        {[0, 1, 2].map((i) => (
          <FlyTok key={i} start={-999} from={LB} to={slot(2, i)} n={2} />
        ))}
        {/* n = 3: two threes; n = 9: the third */}
        <FlyTok start={at(scene, 2, 0.55)} from={RBc} to={slot(3, 0)} n={3} />
        <FlyTok start={at(scene, 2, 0.7)} from={RBc} to={slot(3, 1)} n={3} />
        <FlyTok start={at(scene, 3, 0.6)} from={RBc} to={slot(3, 2)} n={3} />
        <rect x={110} y={405} width={1700} height={420} rx={36} fill="none" stroke={TWO} strokeWidth={6} opacity={ease(f, 0, 10)} />
      </Stage>
      <NoteOdd start={-999} />
      <Tx x={150} y={418} start={0} size={48} color={TWO} weight={900}>
        Case 2: n a multiple of 3
      </Tx>
      {/* L1: the left basket has no 3s */}
      <Stamp x={690} y={308} start={at(scene, 0, 0.55)} out={at(scene, 1, 0.0)} color={TWO}>
        no 3s
      </Stamp>
      {[
        ['n-1', 560, false],
        ['n', 960, true],
        ['n+1', 1360, false],
      ].map(([t, cx, ok], i) => (
        <Fade key={i} x={cx as number} y={500} start={at(scene, 0, 0.3 + i * 0.1)} out={at(scene, 1, 0.0)} center w={400}>
          <div style={{ display: 'inline-block', width: 230, height: 110, background: C.card, border: `6px solid ${ok ? THREE : C.red}`, borderRadius: 24, alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', paddingTop: 10 }}>
            <Tex tex={t as string} size={64} />
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, color: ok ? THREE : C.red, marginTop: 6 }}>{ok ? 'a multiple of 3' : 'not a multiple of 3'}</div>
        </Fade>
      ))}
      {/* L2 */}
      <Tx x={1250} y={246} start={at(scene, 1, 0.25)} out={l8} size={34} color={TWO} weight={900}>
        all three: from the right basket ▶
      </Tx>
      <Eq x={960} y={520} start={at(scene, 1, 0.35)} out={n3} size={62} center tex="2^n+1 \text{ is a multiple of } 27" />
      {/* L3: n = 3 */}
      <Eq x={960} y={510} start={n3 + 8} out={n9 - 4} size={60} center tex="n = 3:\ 2^3 + 1 = 9 = 3 \times 3" />
      <Tx x={960} y={620} start={at(scene, 2, 0.6)} out={n9 - 4} size={52} color={C.red} center>
        not enough!
      </Tx>
      {/* L4: n = 9 */}
      <Eq x={960} y={500} start={n9 + 6} out={l5 - 4} size={60} center tex="n = 9:\ 2^9 + 1 = 512 + 1 = 513" />
      <Eq x={960} y={610} start={at(scene, 3, 0.4)} out={l5 - 4} size={66} center tex="513 = 27 \times 19" />
      <Mk x={1440} y={610} ok start={at(scene, 3, 0.72)} out={l5 - 4} />
      {/* L5: steps of 6 multiply 2^n by 64 */}
      {[3, 9, 15, 21].map((n, i) => (
        <Fade key={n} x={X(i)} y={BY} start={l5 + 4 + i * 6} out={l8} center w={160}>
          <div style={{ width: 160, height: 100, background: C.card, border: `6px solid ${n === 9 && f > at(scene, 6, 0.3) ? C.green : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
            <Tex tex={String(n)} size={62} />
          </div>
        </Fade>
      ))}
      <Stage>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${X(i)} ${BY - 12} Q ${X(i) + 140} ${BY - 90} ${X(i + 1)} ${BY - 12}`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" opacity={ease(f, l5 + 18 + i * 14, 10) * (1 - ease(f, l6 + 6, 8))} />
        ))}
      </Stage>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={X(i) + 140} y={BY - 120} start={l5 + 24 + i * 14} out={l6 + 6} size={50} center tex="+6,\ \times 64" />
      ))}
      {/* L6: 64 leaves 10 */}
      <Eq x={960} y={485} start={l6 + 10} out={l7 + 10} size={58} center tex="64 = 2 \times 27 + 10" />
      <Eq x={150} y={748} start={l6 + 6} out={l7 + 60} size={48} tex="2^n \div 27" />
      {[8, 26, 17, 8].map((v, i) => (
        <Eq key={i} x={X(i)} y={738} start={l6 + 30 + i * 22} out={l7 + 60} size={62} center color={v === 26 && f > l7 + 6 ? C.green : undefined} tex={String(v)} />
      ))}
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={X(i) + 140} y={745} start={l6 + 42 + i * 22} out={l7 + 60} size={48} center tex="\times 10" />
      ))}
      {/* L7: 26 = 27 - 1 */}
      <RingBox x={X(1) - 70} y={728} w={140} h={90} color={C.green} start={l7 + 6} out={l7 + 60} />
      <Eq x={960} y={485} start={l7 + 14} out={l8} size={54} center tex="26 = 27 - 1 \;\Rightarrow\; 2^n+1 \text{ leaves } 0" />
      <Mk x={X(0) + 90} y={BY + 10} ok={false} start={l7 + 40} out={l8} />
      <Mk x={X(1) + 90} y={BY + 10} ok start={l7 + 30} out={l8} />
      <Mk x={X(2) + 90} y={BY + 10} ok={false} start={l7 + 50} out={l8} />
      <Eq x={170} y={738} start={l7 + 75} out={l8} size={62} color={TWO} tex="9,\ 27,\ 45,\ \dots" />
      {/* L8: the list */}
      <Eq x={170} y={500} start={l8 + 6} size={62} tex="9,\ 27,\ 45,\ 63,\ 81,\ 99,\ 117,\ 135,\ 153,\ 171" />
      <Eq x={170} y={600} start={l8 + 40} size={56} color={TWO} tex="+18 \text{ each time}" />
      <Eq x={170} y={690} start={at(scene, 7, 0.6)} size={80} color={TWO} tex="10" />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 0, 0.8);
  return (
    <>
      <NeedBar />
      <Stage>
        {[0, 1, 2].map((i) => (
          <FlyTok key={i} start={-999} from={LB} to={slot(2, i)} n={2} />
        ))}
        {[0, 1, 2].map((i) => (
          <FlyTok key={i} start={-999} from={RB} to={slot(3, i)} n={3} />
        ))}
      </Stage>
      <Chip x={440} y={300} start={4} color={THREE} size={96}>
        20
      </Chip>
      <Fade x={820} y={300} start={14} style={{ fontSize: 96, fontWeight: 900 }}>
        +
      </Fade>
      <Chip x={960} y={300} start={20} color={TWO} size={96}>
        10
      </Chip>
      <Eq x={1260} y={300} start={at(scene, 0, 0.3)} size={104} tex="= 30" />
      <div style={{ opacity: ease(f, end, 8) }}>
        <Choices x={440} y={560} start={() => 0} items={['10', '20', '30', '40', '50']} />
        <div style={{ position: 'absolute', left: 758, top: 548, width: 152, height: 84, border: `7px solid ${C.green}`, borderRadius: 22, boxSizing: 'border-box', transform: `scale(${1 + 0.05 * Math.sin(f * 0.3)})` }} />
      </div>
      <Answer x={1620} y={640} value="30" start={at(scene, 0, 1.0)} chime={CHIME} />
    </>
  );
};

const Repeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seq = [2, 4, 8, 16, 5, 10, 20, 13, 26, 25, 23, 19, 11, 22, 17, 7, 14, 1];
  const sub = new Set([4, 7, 9, 10, 11, 12, 14, 15, 17]); // the cells reached by subtracting 27
  const dx = 90;
  const X = (i: number) => 175 + i * dx;
  const l2 = at(scene, 1, 0);
  const startOf = (i: number) => (i < 6 ? at(scene, 1, 0.5 + i * 0.075) : at(scene, 1, 0.9) + (i - 6) * 9);
  return (
    <>
      <Tx x={960} y={300} start={0} out={l2 - 4} size={80} color={C.ink} weight={900} center>
        Find the repeat, check one block
      </Tx>
      <Tx x={X(0)} y={200} start={l2} size={52} color={C.ink}>
        2ⁿ ÷ 27 leaves
      </Tx>
      <Tx x={X(0) - 70} y={280} start={l2} size={34} color={C.muted}>
        n
      </Tx>
      {seq.map((v, i) => (
        <div key={i}>
          <Fade x={X(i) + dx / 2} y={274} start={startOf(i) - 8} center w={dx} style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>
            {i + 1}
          </Fade>
          <Fade x={X(i) + dx / 2} y={340} start={startOf(i)} center w={dx} style={{ fontSize: 50, fontWeight: 900, color: i === 8 || i === 17 ? C.ink : C.ink }}>
            {v}
          </Fade>
          {sub.has(i) && (
            <Fade x={X(i) + dx / 2} y={410} start={startOf(i) + 6} center w={dx} style={{ fontSize: 30, fontWeight: 800, color: C.red }}>
              −27
            </Fade>
          )}
        </div>
      ))}
      <RingBox x={X(8) + 3} y={330} w={dx - 6} h={80} color={THREE} start={at(scene, 2, 0.45)} />
      <RingBox x={X(17) + 3} y={330} w={dx - 6} h={80} color={THREE} start={at(scene, 2, 0.15)} />
      <Stage>
        <g opacity={ease(f, at(scene, 2, 0.35), 12)}>
          <path d={`M ${X(0) + 8} 480 L ${X(0) + 8} 504 L ${X(17) + dx - 8} 504 L ${X(17) + dx - 8} 480`} fill="none" stroke={THREE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Tx x={960} y={520} start={at(scene, 2, 0.4)} size={56} color={THREE} center>
        repeats every 18
      </Tx>
      <Chip x={170} y={640} start={at(scene, 3, 0.15)} color={TWO} size={42}>
        odd / even: every 2
      </Chip>
      <Chip x={720} y={640} start={at(scene, 3, 0.35)} color={C.blue} size={42}>
        ÷ 9: every 9
      </Chip>
      <Chip x={1150} y={640} start={at(scene, 3, 0.55)} color={THREE} size={42}>
        2ⁿ ÷ 27: every 18
      </Chip>
      <Tx x={960} y={750} start={at(scene, 3, 0.75)} size={58} color={C.ink} center>
        ↓ the whole test: every 18
      </Tx>
    </>
  );
};

const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ns = [1, 3, 5, 7, 9, 11, 13, 15, 17];
  const sq = [0, 8, 24, 48, 80, 120, 168, 224, 288];
  const t1 = ['–', 0, 1, 1, 0, 1, 1, 0, 2];
  const rem = [3, 9, 6, 21, 0, 24, 12, 18, 15];
  const t2 = ['1', '2', '1', '1', '3+', '1', '1', '2', '1'];
  const tot = ['✓', '2', '2', '2', '3 ✓', '2', '2', '2', '3 ✓'];
  const X = (i: number) => 380 + i * 160;
  const Y = [150, 240, 325, 410, 495, 585];
  const hit = [0, 4, 8];
  const l5 = at(scene, 4, 0.0);
  const l6 = at(scene, 5, 0.0);
  const l7 = at(scene, 6, 0.0);
  return (
    <>
      <Tx x={50} y={Y[0] + 5} start={0} size={48} color={C.muted}>
        n
      </Tx>
      <Eq x={50} y={Y[1]} start={0} size={52} tex="n^2-1" />
      <Tx x={50} y={Y[2] + 8} start={0} size={38} color={C.muted}>
        3s in it
      </Tx>
      <Eq x={50} y={Y[3] - 16} start={0} size={50} tex="2^n+1" />
      <Tx x={50} y={Y[3] + 48} start={0} size={32} color={C.muted}>
        ÷ 27 leaves
      </Tx>
      <Tx x={50} y={Y[4] + 8} start={0} size={38} color={C.muted}>
        3s in it
      </Tx>
      <Tx x={50} y={Y[5] + 8} start={0} size={40} color={C.ink}>
        total 3s
      </Tx>
      {ns.map((n, i) => {
        const a1 = at(scene, 0, 0.1 + i * 0.06);
        const a2 = at(scene, 0, 0.6 + i * 0.045);
        const b1 = at(scene, 1, 0.05 + i * 0.05);
        const b2 = at(scene, 1, 0.5 + i * 0.05);
        const bad = !hit.includes(i);
        return (
          <div key={n}>
            <Eq x={X(i)} y={Y[0]} start={a1} size={54} center tex={String(n)} />
            <Eq x={X(i)} y={Y[1]} start={a1 + 6} size={54} center tex={String(sq[i])} />
            <Eq x={X(i)} y={Y[2]} start={a2} size={54} center tex={String(t1[i])} />
            <Eq x={X(i)} y={Y[3]} start={b1} size={54} center tex={String(rem[i])} />
            <Eq x={X(i)} y={Y[4]} start={b2} size={54} center tex={t2[i].replace('+', '{+}')} />
            {i === 0 && <Tx x={X(i)} y={Y[5]} start={at(scene, 0, 0.8)} size={54} color={C.green} center>✓</Tx>}
            {i === 4 && <Tx x={X(i)} y={Y[5]} start={at(scene, 2, 0.75)} size={54} color={C.green} center>3 ✓</Tx>}
            {i === 8 && <Tx x={X(i)} y={Y[5]} start={at(scene, 3, 0.8)} size={54} color={C.green} center>3 ✓</Tx>}
            {bad && <Tx x={X(i)} y={Y[5]} start={l5 + 8 + i * 4} size={54} color={C.red} center>2</Tx>}
          </div>
        );
      })}
      {/* L1: column n = 1 */}
      <RingBox x={X(0) - 76} y={140} w={152} h={525} color={THREE} start={at(scene, 0, 0.5)} r={20} />
      <Eq x={170} y={700} start={at(scene, 0, 0.62)} out={at(scene, 1, 0.0)} size={54} color={C.green} tex="n=1:\ 0 \div 216 = 0\ \checkmark" />
      {/* L2: legend */}
      <Fade x={170} y={700} start={at(scene, 1, 0.55)} out={at(scene, 2, 0.0)} style={{ fontSize: 44, fontWeight: 800, display: 'flex', gap: 28 }}>
        <span style={{ background: C.card, borderRadius: 16, padding: '6px 20px', color: C.green }}>0 → 3 or more</span>
        <span style={{ background: C.card, borderRadius: 16, padding: '6px 20px', color: C.blue }}>9 or 18 → two</span>
        <span style={{ background: C.card, borderRadius: 16, padding: '6px 20px', color: C.muted }}>others → one</span>
      </Fade>
      {/* L3: n = 9 */}
      <RingBox x={X(4) - 76} y={140} w={152} h={525} color={THREE} start={at(scene, 2, 0.1)} r={20} />
      <Eq x={170} y={700} start={at(scene, 2, 0.15)} out={at(scene, 3, 0.0)} size={52} tex="80 \to \text{no 3s},\ \ 513 \to \text{three 3s}" />
      {/* L4: n = 17 */}
      <RingBox x={X(8) - 76} y={140} w={152} h={525} color={THREE} start={at(scene, 3, 0.1)} r={20} />
      <Eq x={170} y={700} start={at(scene, 3, 0.15)} out={l5} size={52} tex="288 = 32 \times 9:\ \text{two 3s},\ +1 \to 3 \checkmark" />
      {/* L5: three hits */}
      <Eq x={170} y={700} start={l5 + 20} out={l6} size={62} tex="\boxed{1,\ 9,\ 17}" />
      <Tx x={620} y={705} start={l5 + 40} out={l6} size={50} color={THREE}>
        3 per block
      </Tx>
      {/* L6 */}
      <Eq x={170} y={690} start={l6 + 6} out={l7} size={58} tex="180 = 10 \times 18" />
      <Eq x={170} y={770} start={at(scene, 5, 0.45)} out={l7} size={62} color={THREE} tex="3 \times 10 = 30" />
      {/* L7 */}
      <Fade x={960} y={685} start={l7 + 8} center w={1500}>
        <div style={{ display: 'inline-block', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '10px 36px', fontSize: 44, fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>
          <span style={{ color: C.violet }}>When?</span> Everything repeats,
          <br />
          and one block is small enough to check
        </div>
      </Fade>
    </>
  );
};

/** A trap card: red header + children. */
const TrapCard: React.FC<{ x: number; y: number; w: number; start: number; out?: number; head: string; children: React.ReactNode }> = ({ x, y, w, start, out, head, children }) => (
  <Fade x={x} y={y} start={start} out={out}>
    <div style={{ width: w, background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, overflow: 'hidden', boxShadow: '0 8px 30px rgba(239,67,67,0.14)' }}>
      <div style={{ background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, padding: '8px 36px' }}>{head}</div>
      <div style={{ padding: '14px 36px 20px', minHeight: 100 }}>{children}</div>
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 2, 0.0);
  const l5 = at(scene, 4, 0.0);
  const l2 = at(scene, 1, 0.0);
  const l4 = at(scene, 3, 0.0);
  const strike = (k: number) => ease(f, k, 8);
  const tags = ['10', '20', '30', '40', '50'];
  const wrongAt = [l5 + 40, l5 + 10, 0, l3 + 30, l2 + 70];
  return (
    <>
      <div style={{ position: 'absolute', left: 280, top: 140, display: 'flex', gap: 22 }}>
        {tags.map((t, i) => (
          <div key={t} style={{ position: 'relative', background: C.card, borderRadius: 18, padding: '6px 26px', fontSize: 44, fontWeight: 800, color: wrongAt[i] && f > wrongAt[i] ? C.red : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 10) }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {t}
            {wrongAt[i] > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 6, background: C.red, transformOrigin: 'left', transform: `scaleX(${strike(wrongAt[i])})`, borderRadius: 3 }} />}
          </div>
        ))}
      </div>
      {/* E */}
      <TrapCard x={420} y={250} w={1080} start={at(scene, 0, 0.1)} out={l3 - 4} head="E · 50">
        <Tex tex="20 + 30 = 50" size={72} />
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, ...fadeUp(f, at(scene, 0, 0.45)) }}>all 30 odd multiples of 3?</div>
      </TrapCard>
      <Eq x={960} y={640} start={l2 + 8} out={l3 - 4} size={56} center tex="n = 3:\ (9-1)(8+1) = 8 \times 9 = 72" />
      <Stage>
        <g opacity={(1 - ease(f, l3 - 4, 8)) * ease(f, l2 + 30, 10)}>
          <Tok x={800} y={770} n={3} />
          <Tok x={900} y={770} n={3} />
          <circle cx={1000} cy={770} r={34} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="10 9" />
        </g>
      </Stage>
      <Tx x={1070} y={742} start={l2 + 50} out={l3 - 4} size={46} color={C.red}>
        only two 3s ✗
      </Tx>
      {/* D */}
      <TrapCard x={420} y={250} w={1080} start={l3 + 6} out={l5 - 4} head="D · 40">
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginBottom: 6 }}>every n one away from a multiple of 9</div>
        <Tex tex="\text{odd } 20 + \text{even } 20 = 40" size={62} />
      </TrapCard>
      <Eq x={960} y={575} start={l4 + 6} out={l5 - 4} size={56} center tex="n = 8:\ 8^2 - 1 = 63,\ \ 2^8 + 1 = 257" />
      <Tx x={960} y={680} start={l4 + 40} out={l5 - 4} size={52} color={C.red} center>
        both odd → no 2s ✗
      </Tx>
      {/* B and A */}
      <TrapCard x={160} y={280} w={730} start={l5 + 6} head="B · 20">
        <div style={{ fontSize: 50, fontWeight: 800 }}>case 1 only</div>
        <Tex tex="20 + \;?" size={64} />
      </TrapCard>
      <TrapCard x={1030} y={280} w={730} start={l5 + 26} head="A · 10">
        <div style={{ fontSize: 50, fontWeight: 800 }}>case 2 only</div>
        <Tex tex="?\; + 10" size={64} />
      </TrapCard>
      <Fade x={960} y={600} start={at(scene, 4, 0.7)} center style={{ fontSize: 52, fontWeight: 900, color: C.green }}>
        <Tex tex="20 + 10 = 30\ \checkmark" size={66} color={C.green} />
      </Fade>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0.0);
  return (
    <>
      <div style={{ opacity: 1 - 0 * f }}>
        <Eq x={960} y={150} start={0} out={l2 - 4} size={86} center tex="(n^2-1)(2^n+1)" />
        <Eq x={960} y={290} start={at(scene, 0, 0.3)} out={l2 - 4} size={86} center tex="(n-1)\,\cancel{(n+1)}\,(2^n+1)" />
      </div>
      <Eq x={960} y={at(scene, 0, 0.7) < l2 ? 430 : 430} start={at(scene, 0, 0.7)} out={l2 - 4} size={96} center color={C.violet} tex="(n-1)(2^n+1)" />
      <QCard x={150} y={150} w={1620} f0={l2} size={52} variant />
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 3, 0.55);
  return (
    <>
      <Eq x={160} y={150} start={at(scene, 0, 0.1)} size={64} tex="54 = 2 \times 27" />
      <Tx x={160} y={250} start={at(scene, 0, 0.55)} size={50} color={TWO}>
        n − 1 even → n is odd
      </Tx>
      <div style={{ position: 'absolute', left: 130, top: 345, width: 1180, height: 190, borderRadius: 30, border: `6px solid ${THREE}`, opacity: ease(f, at(scene, 1, 0.0), 10) }} />
      <Tx x={170} y={358} start={at(scene, 1, 0.0)} size={48} color={THREE} weight={900}>
        Case 1: n − 1 holds two 3s
      </Tx>
      <Eq x={170} y={438} start={at(scene, 1, 0.4)} size={64} tex="1,\ 19,\ 37,\ 55,\ 73" />
      <div style={{ position: 'absolute', left: 130, top: 565, width: 1180, height: 190, borderRadius: 30, border: `6px solid ${TWO}`, opacity: ease(f, at(scene, 2, 0.0), 10) }} />
      <Tx x={170} y={578} start={at(scene, 2, 0.0)} size={48} color={TWO} weight={900}>
        Case 2: same as before
      </Tx>
      <Eq x={170} y={658} start={at(scene, 2, 0.4)} size={64} tex="9,\ 27,\ 45,\ 63,\ 81" />
      <Eq x={170} y={765} start={end} size={66} tex="5 + 5 = 10" />
      <Answer x={1580} y={520} value="10" start={end} chime={CHIME} />
      <Confetti x={1580} y={500} start={end + 6} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={960} y={120} start={at(scene, 0, 0.1)} size={88} center tex="216 = 2^3 \cdot 3^3" />
      <Baskets top={370} h={110} />
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.45), 10)}>
          <path d="M 800 225 L 560 360 M 1120 225 L 1360 360" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          <path d="M 548 330 L 560 362 L 590 346 M 1370 330 L 1360 362 L 1330 346" fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Tx x={960} y={500} start={at(scene, 0, 0.6)} size={52} color={C.muted} center>
        which part gives each prime?
      </Tx>
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.1), 12)}>
          <path d="M 960 570 L 700 660 M 960 570 L 1220 660" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        </g>
      </Stage>
      <Chip x={700} y={665} start={at(scene, 1, 0.2)} color={THREE} size={44} center>
        Case 1
      </Chip>
      <Chip x={1220} y={665} start={at(scene, 1, 0.3)} color={TWO} size={44} center>
        Case 2
      </Chip>
      <Tx x={960} y={750} start={at(scene, 1, 0.5)} size={50} color={C.ink} center>
        split into cases
      </Tx>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Which n work, out of 180?', false),
  'sol1-twos': Twos,
  'sol1-threes': Threes,
  'sol1-case1': Case1,
  'sol1-case2': Case2,
  'sol1-total': Total,
  'sol2-repeat': Repeat,
  'sol2-block': Block,
  traps: Traps,
  variant: Variant,
  try2: makePause('Same idea, new numbers.', true),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the expression and the two baskets with three loose 3s. Never the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think it's", <span style={{ color: C.red }}>50?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex="(n^2-1)(2^n+1)" size={72} /></div>
      <Tex tex="\div\, 216" size={96} color={C.violet} />
      <svg width={640} height={260} viewBox="0 0 640 260">
        <rect x={10} y={110} width={270} height={130} rx={26} fill="#fff" stroke={C.line} strokeWidth={6} />
        <rect x={360} y={110} width={270} height={130} rx={26} fill="#fff" stroke={C.line} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <Tok key={i} x={200 + i * 120} y={50} n={3} s={1.15} />
        ))}
        <text x={320} y={190} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={96} fill={C.amber}>
          ?
        </text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
