import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-stick-cut-left-quarter';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PURPLE = '#7b61ff'; // x (first cut), left quarter
const GREEN = '#0cc281'; // y (second cut), window
const RED = C.red;
const OKG = C.green;
const GREY = '#9aa3b5';
const WOOD = '#e2bd86';
const WOODE = '#b88a4a';
const PINK = '#e8579a';
const PC = [C.blue, C.amber, PINK]; // left / middle / right piece
const PSOFT = 'rgba(123, 97, 255, 0.22)';
const GSOFT = 'rgba(12, 194, 129, 0.30)';

// ---------- helpers ----------
const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, v0] = keys[i - 1];
      const [f1, v1] = keys[i];
      return v0 + (v1 - v0) * (f1 === f0 ? 1 : ease(f, f0, f1 - f0));
    }
  }
  return keys[keys.length - 1][1];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; op?: number; center?: boolean; w?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, op = 1, center = false, w = 0 }) => {
  const f = useCurrentFrame();
  if (op <= 0) return null;
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, width: center ? w : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; op?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 46, op = 1, w, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      {children}
    </div>
  );
};
const T: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; op?: number; halo?: boolean; italic?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, fill = C.ink, anchor = 'middle', weight = 900, op = 1, halo = true, italic = false, children }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontFamily={NUNITO} fontSize={size} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={fill} textAnchor={anchor} dominantBaseline="middle" opacity={op} stroke={halo ? C.bg : 'none'} strokeWidth={halo ? 8 : 0} paintOrder="stroke">
      {children}
    </text>
  );
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; sw?: number; op?: number; dash?: string; prog?: number }> = ({ a, b, color = C.ink, sw = 4, op = 1, dash, prog = 1 }) => {
  if (op <= 0 || prog <= 0) return null;
  const e: Pt = [lerp(a[0], b[0], prog), lerp(a[1], b[1], prog)];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const Pg: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; op?: number }> = ({ pts, fill = 'none', fo = 1, stroke = 'none', sw = 5, op = 1 }) =>
  op <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={op} />;
const Okay: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 27, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={OKG} />
      <path d={`M ${x - r * 0.45} ${y + r * 0.04} L ${x - r * 0.11} ${y + r * 0.37} L ${x + r * 0.48} ${y - r * 0.37}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
export const Cross: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 27, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={RED} />
      <path d={`M ${x - r * 0.4} ${y - r * 0.4} L ${x + r * 0.4} ${y + r * 0.4} M ${x + r * 0.4} ${y - r * 0.4} L ${x - r * 0.4} ${y + r * 0.4}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />
    </g>
  );
/** Green answer pill with a chime at its start. */
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: OKG, color: '#fff', borderRadius: 999, padding: '8px 64px', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; op?: number; border?: string; bw?: number; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, op = 1, border = C.line, bw = 4, fill = C.card, children }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${bw}px solid ${border}`, borderRadius: 32, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: op }}>{children}</div>
  );

// ---------- the stick (1 = 1400 px, 260 → 1660, at y 330) ----------
type TickSpec = [number, string];
const TICKS4: TickSpec[] = [[0, '0'], [0.25, '\\dfrac14'], [0.5, '\\dfrac12'], [0.75, '\\dfrac34'], [1, '1']];
const TICKS3: TickSpec[] = [[0, '0'], [1 / 3, '\\dfrac13'], [2 / 3, '\\dfrac23'], [1, '1']];
const TICKS3H: TickSpec[] = [[0, '0'], [1 / 3, '\\dfrac13'], [0.5, '\\dfrac12'], [2 / 3, '\\dfrac23'], [1, '1']];

type StickProps = {
  x0?: number; w?: number; y?: number; band?: number; bandOp?: number; ticks?: TickSpec[]; tickOp?: number;
  a?: number; b?: number; aOp?: number; bOp?: number; labOp?: number; pieces?: number; redFrom?: number; red?: number;
  shade?: [number, number, number]; win?: [number, number, number]; tickMark?: number;
};
const Stick: React.FC<StickProps> = ({ x0 = 260, w = 1400, y = 330, band = 0.25, bandOp = 1, ticks = TICKS4, tickOp = 1, a, b, aOp = 1, bOp = 1, labOp = 1, pieces = 0, redFrom, red = 0, shade, win, tickMark }) => {
  const px = (v: number) => x0 + w * v;
  let bounds: number[] | null = null;
  if (a !== undefined && pieces > 0) bounds = b !== undefined ? [0, Math.min(a, b), Math.max(a, b), 1] : [0, a, 1];
  return (
    <>
      <Stage>
        {bandOp > 0 && <rect x={px(0)} y={y - 62} width={px(band) - px(0)} height={124} rx={14} fill={PSOFT} stroke={PURPLE} strokeWidth={4} strokeDasharray="14 10" opacity={bandOp} />}
        {shade && shade[2] > 0 && <rect x={px(shade[0])} y={y - 46} width={px(shade[1]) - px(shade[0])} height={92} rx={10} fill={GSOFT} opacity={shade[2]} />}
        <rect x={px(0)} y={y - 14} width={w} height={28} rx={10} fill={WOOD} stroke={WOODE} strokeWidth={3} />
        {bounds &&
          bounds.slice(0, -1).map((v, i) => (
            <rect key={i} x={px(v) + 1.5} y={y - 14} width={Math.max(0, px(bounds![i + 1]) - px(v) - 3)} height={28} rx={9} fill={PC[i]} opacity={pieces} />
          ))}
        {redFrom !== undefined && red > 0 && <rect x={px(redFrom) + 1.5} y={y - 14} width={px(1) - px(redFrom) - 3} height={28} rx={9} fill={RED} opacity={red} />}
        {ticks.map(([v], i) => (
          <Ln key={i} a={[px(v), y + 14]} b={[px(v), y + 32]} color={tickMark !== undefined && Math.abs(v - tickMark) < 1e-6 ? C.ink : C.muted} sw={tickMark !== undefined && Math.abs(v - tickMark) < 1e-6 ? 8 : 4} op={tickOp} />
        ))}
        {win && win[2] > 0 && <rect x={px(win[0])} y={y - 22} width={Math.max(0, px(win[1]) - px(win[0]))} height={44} rx={8} fill={GREEN} opacity={0.55 * win[2]} />}
        {a !== undefined && aOp > 0 && (
          <g opacity={aOp}>
            <Ln a={[px(a), y - 72]} b={[px(a), y + 50]} color={PURPLE} sw={7} dash="12 8" />
            <circle cx={px(a)} cy={y} r={13} fill={PURPLE} stroke="#fff" strokeWidth={4} />
            <T x={px(a)} y={y - 92} size={56} fill={PURPLE} italic op={labOp}>x</T>
          </g>
        )}
        {b !== undefined && bOp > 0 && (
          <g opacity={bOp}>
            <Ln a={[px(b), y - 72]} b={[px(b), y + 50]} color={GREEN} sw={7} dash="12 8" />
            <circle cx={px(b)} cy={y} r={13} fill={GREEN} stroke="#fff" strokeWidth={4} />
            <T x={px(b)} y={y - 92} size={56} fill={GREEN} italic op={labOp}>y</T>
          </g>
        )}
      </Stage>
      {ticks.map(([v, t], i) => (
        <div key={i} style={{ position: 'absolute', left: px(v), top: y + 36, transform: 'translateX(-50%)', opacity: tickOp, whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={48} color="#555" />
        </div>
      ))}
    </>
  );
};

/** small triangle made of three coloured sides with a "?" */
const TriQ: React.FC<{ x: number; y: number; s?: number; op?: number }> = ({ x, y, s = 1, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${s})`}>
      <Ln a={[0, 0]} b={[240, 0]} color={PC[2]} sw={14} />
      <Ln a={[0, 0]} b={[110, -130]} color={PC[0]} sw={14} />
      <Ln a={[240, 0]} b={[110, -130]} color={PC[1]} sw={14} />
      <T x={120} y={-45} size={70} fill={PURPLE} halo={false}>?</T>
    </g>
  );

// ---------- the question card ----------
const QText: React.FC<{ size: number; marks?: [number, number, number]; third?: boolean }> = ({ size, marks, third }) => {
  const M: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (marks ? <Mark on={marks[i]}>{children}</Mark> : <>{children}</>);
  const frac = third ? '\\dfrac13' : '\\dfrac14';
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
      {third ? <>Same stick, but now the first cut lands at random </> : <>A stick of length 1 is cut at two points. The first cut lands at random </>}
      <M i={0}>within <Tex tex={frac} size={48} /> of the left end</M>
      . The second cut lands at random <M i={1}>anywhere</M> on the stick. What is the probability that the three pieces can <M i={2}>form a triangle</M>?
    </div>
  );
};
const CHOICES = ['\\dfrac1{16}', '\\dfrac18', '\\dfrac3{16}', '\\dfrac14', '\\dfrac12'];
const QCard: React.FC<{ x?: number; y?: number; w?: number; h?: number; size?: number; marks?: [number, number, number]; third?: boolean; choices?: boolean; chStart?: (i: number) => number; chY?: number }> = ({ x = 100, y = 448, w = 1720, h = 236, size = 38, marks, third, choices = true, chStart = () => 0, chY = 696 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={w} h={h} op={ease(f, 0, 12)} />
      <div style={{ position: 'absolute', left: x + 40, top: y + 18, width: w - 80, ...fadeUp(f, 4) }}>
        <QText size={size} marks={marks} third={third} />
      </div>
      {choices && (
        <div style={{ position: 'absolute', left: x, top: chY, display: 'flex', gap: 22 }}>
          {CHOICES.map((t, i) => (
            <div key={t} style={{ ...fadeUp(f, chStart(i), 10), background: C.card, borderRadius: 18, padding: '0 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
              <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
              <Tex tex={t} size={48} />
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// ---------- Scene: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const pulse = 1 + 0.05 * Math.sin(((f - l1) / 30) * 2 * Math.PI) * (f >= l1 ? 1 : 0);
  const jig = f >= l1 ? 0.012 * Math.sin(((f - l1) / 30) * 2 * Math.PI * 1.5) : 0;
  const cp = ease(f, 10, 16);
  return (
    <>
      <Stick bandOp={f >= l1 ? 0.7 + 0.3 * Math.abs(Math.sin(((f - l1) / 30) * Math.PI)) : 1} a={0.15 + jig} b={0.6} labOp={1} />
      <Tag x={435} y={140} w={380} center start={l1 + 6} size={40} color={PURPLE}>first cut here</Tag>
      <div style={{ position: 'absolute', left: 340, top: 500, width: 1240, height: 300, ...fadeUp(f, 10), opacity: cp }}>
        <Card x={0} y={0} w={1240} h={300} border={RED} bw={8} fill="#fff6f6" />
        <div style={{ position: 'absolute', left: 50, top: 30, display: 'flex', alignItems: 'center', gap: 44, whiteSpace: 'nowrap' }}>
          <div style={{ transform: `scale(${pulse})` }}>
            <Tex tex="\dfrac14" size={100} color={RED} />
          </div>
          <div>
            <div style={{ fontSize: 56, fontWeight: 900, color: C.ink }}>famous broken stick answer</div>
            <div style={{ marginTop: 6, display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900 }}>a trap here!</div>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------- Scene: question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const xv = track(f, [[l1 + 20, 0.15], [at(scene, 1, 0.45), 0.06], [at(scene, 1, 0.65), 0.21], [at(scene, 1, 0.82), 0.1], [at(scene, 1, 0.97), 0.15]]);
  const yv = track(f, [[l2 + 20, 0.9], [at(scene, 2, 0.5), 0.35], [at(scene, 2, 0.9), 0.6]]);
  const p3 = ease(f, l3 + 6, 20);
  return (
    <>
      <Stick bandOp={ease(f, l1, 14)} a={xv} aOp={ease(f, l1 + 8, 10)} b={yv} bOp={ease(f, l2 + 8, 10)} pieces={p3} />
      <Tag x={435} y={140} w={380} center start={l1 + 6} size={40} color={PURPLE}>first cut here</Tag>
      <Stage>
        <TriQ x={1500} y={250} op={p3} />
      </Stage>
      <QCard chStart={(i) => l3 + 24 + i * 6} />
    </>
  );
};

// ---------- Scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m: [number, number, number] = [at(scene, 0, 0.1), at(scene, 0, 0.6), at(scene, 1, 0)];
  return (
    <>
      <Stick a={0.15} b={0.6} pieces={ease(f, 0, 10)} />
      <Stage>
        <TriQ x={1500} y={250} op={ease(f, m[2], 12)} />
      </Stage>
      <QCard marks={m} chStart={() => 0} />
    </>
  );
};

// ---------- pause scenes ----------
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={100} y={110} w={1180} h={variant ? 270 : 330} size={42} third={variant} choices={!variant} chStart={() => 10} chY={470} />
      {variant && (
        <Stick x0={140} w={1000} y={510} band={1 / 3} ticks={[[0, '0'], [1 / 3, '\\dfrac13'], [1, '1']]} tickOp={ease(f, 8, 12)} bandOp={ease(f, 8, 12)} />
      )}
      <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-rule ----------
const triPts = (a: number, b: number, c: number, s: number): Pt[] => {
  const cx = (b * b + c * c - a * a) / (2 * c), cy = Math.sqrt(Math.max(0, b * b - cx * cx));
  return [[0, 0], [c * s, 0], [cx * s, -cy * s]];
};
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 1000, X = 120;
  const L = [0.4, 0.25, 0.35];
  const p0 = ease(f, 0, 14), p0b = ease(f, at(scene, 0, 0.35), 16);
  const tri = triPts(L[1], L[2], L[0], 900); // base = longest
  return (
    <>
      <Stage>
        <rect x={X} y={170} width={L[0] * S} height={46} rx={10} fill={RED} opacity={p0} />
        <rect x={X + 1} y={270} width={L[1] * S - 2} height={46} rx={10} fill={PC[0]} opacity={p0b} />
        <rect x={X + L[1] * S + 1} y={270} width={L[2] * S - 2} height={46} rx={10} fill={PC[1]} opacity={p0b} />
        <g transform={`translate(1320 330)`} opacity={ease(f, at(scene, 0, 0.6), 16)}>
          <Ln a={tri[0]} b={tri[1]} color={RED} sw={16} />
          <Ln a={tri[0]} b={tri[2]} color={PC[0]} sw={16} />
          <Ln a={tri[1]} b={tri[2]} color={PC[1]} sw={16} />
        </g>
      </Stage>
      <Tag x={X + L[0] * S + 24} y={160} start={at(scene, 0, 0.1)} size={46} color={RED}>longest</Tag>
      <Tag x={X + (L[1] + L[2]) * S + 24} y={260} start={at(scene, 0, 0.45)} size={46}>other two</Tag>
      <Eq x={X} y={340} start={at(scene, 0, 0.7)} size={56} tex={'\\text{longest}<\\text{other two}'} />
      <Eq x={X} y={430} start={at(scene, 1, 0.3)} size={56} tex={'\\text{other two}=1-L'} />
      <Eq x={X} y={525} start={at(scene, 2, 0.1)} size={56} tex={'L<1-L'} />
      <Eq x={X} y={610} start={at(scene, 2, 0.4)} size={56} tex={'2L<1'} />
      <Eq x={X} y={695} start={at(scene, 2, 0.7)} size={56} tex={'L<\\dfrac12'} />
      <Card x={920} y={520} w={900} h={200} border={OKG} bw={8} op={ease(f, at(scene, 3, 0.2), 14)} />
      <div style={{ position: 'absolute', left: 920, top: 520, width: 900, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.2)) }}>
        <Tex tex={'\\text{every piece}<\\dfrac12'} size={64} />
      </div>
    </>
  );
};

// ---------- Scene: sol1-left ----------
const Bracket: React.FC<{ a: number; b: number; y: number; color: string; op: number }> = ({ a, b, y, color, op }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <Ln a={[a, y]} b={[b, y]} color={color} sw={7} />
      <Ln a={[a, y - 14]} b={[a, y + 14]} color={color} sw={7} />
      <Ln a={[b, y - 14]} b={[b, y + 14]} color={color} sw={7} />
    </g>
  );
const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0), l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const px = (v: number) => 260 + 1400 * v;
  const yv = track(f, [[l1 + 6, 0.2], [l1 + 34, 0.08]]);
  const br = ease(f, l2 + 10, 16);
  return (
    <>
      <Stick a={0.15} aOp={ease(f, l0, 10)} b={yv} bOp={ease(f, l1 + 4, 10)} pieces={ease(f, l1 + 10, 14)} redFrom={0.15} red={ease(f, l2 + 6, 14)} />
      <Stage>
        <Bracket a={px(0.15)} b={px(1)} y={505} color={RED} op={br} />
      </Stage>
      <Eq x={260} y={545} start={l0 + 20} size={56} tex={'0\\le x\\le\\dfrac14'} color={PURPLE} />
      <Eq x={1190} y={540} start={l2 + 14} size={64} tex={'1-x\\ge\\dfrac34'} color={RED} center w={600} op={1} />
      <Tag x={1190} y={735} w={800} center start={l3 + 4} size={64} color={RED}>
        <span style={{ display: 'inline-block', transform: 'rotate(-3deg)', background: '#fff0f0', border: `6px solid ${RED}`, borderRadius: 24, padding: '4px 36px', marginLeft: 70 }}>no triangle</span>
      </Tag>
    </>
  );
};

// ---------- Scene: sol1-window ----------
const WindowScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = (v: number) => 260 + 1400 * v;
  const X = 0.15;
  const l = (i: number, t = 0) => at(scene, i, t);
  const yv = track(f, [[l(0, 0.05), 0.08], [l(0, 0.85), 0.6]]);
  const slide = track(f, [[l(6, 0.1), px(0)], [l(6, 0.65), px(0.5)]]);
  const copyOp = ease(f, l(6, 0), 10);
  return (
    <>
      <Stick a={X} b={yv} pieces={1} labOp={0} shade={[0.5, 1, ease(f, l(3, 0.3), 14)]} tickMark={f >= l(3, 0.3) ? 0.5 : undefined} win={[0.5, X + 0.5, ease(f, l(5, 0), 14)]} />
      <Stage>
        <Okay x={435} y={420} r={26} op={ease(f, l(2, 0.5), 10)} />
        <Ln a={[px(X + 0.5), 270]} b={[px(X + 0.5), 345]} color={C.ink} sw={6} dash="8 8" op={ease(f, l(4, 0.4), 12)} />
        <Bracket a={px(0.5)} b={px(X + 0.5)} y={505} color={GREEN} op={ease(f, l(5, 0.2), 14)} />
        <rect x={slide} y={540} width={px(X) - px(0)} height={26} rx={9} fill={PURPLE} opacity={copyOp} />
      </Stage>
      <Eq x={365} y={170} start={l(1, 0.15)} size={54} tex="x" color={PC[0]} center w={100} />
      <Eq x={785} y={170} start={l(1, 0.4)} size={54} tex="y-x" color={PC[1]} center w={200} />
      <Eq x={1380} y={170} start={l(1, 0.65)} size={54} tex="1-y" color={PC[2]} center w={200} />
      <Eq x={1190} y={170} start={l(4, 0.4)} size={48} tex={'x+\\dfrac12'} color={C.ink} center w={200} />
      <Eq x={100} y={610} start={l(2, 0.45)} size={52} tex={'x\\le\\dfrac14<\\dfrac12'} color={OKG} />
      <Eq x={1000} y={545} start={l(3, 0.45)} size={52} tex={'1-y<\\dfrac12\\Rightarrow y>\\dfrac12'} />
      <Eq x={1000} y={695} start={l(4, 0.5)} size={52} tex={'y-x<\\dfrac12\\Rightarrow y<x+\\dfrac12'} />
      <Tag x={1215} y={478} start={l(5, 0.4)} size={52} color={GREEN}>length = x</Tag>
      <div style={{ position: 'absolute', left: slide - 56, top: 520, opacity: copyOp }}>
        <Tex tex="x" size={48} color={PURPLE} />
      </div>
    </>
  );
};

// ---------- the mini-graph: window against x (equal scale) ----------
const Graph: React.FC<{
  ox: number; oy: number; s: number; maxT: string; midT: string; op?: number; midLab?: number; line?: number;
  pts?: { u: number; op: number }[]; shadeAxis?: number; avg?: number; skip?: number; flagTop?: number; ring?: number;
}> = ({ ox, oy, s, maxT, midT, op = 1, midLab = 1, line = 0, pts = [], shadeAxis = 0, avg = 0, skip = 0, flagTop = 0, ring = 0 }) => {
  if (op <= 0) return null;
  const P = (u: number): Pt => [ox + u * s, oy - u * s];
  return (
    <div style={{ opacity: op }}>
      <Stage>
        <Pg pts={[[ox, oy], [ox + s * 0.5, oy], [ox + s * 0.5, oy - s * 0.5]]} fill={RED} fo={0.25} op={skip} />
        {shadeAxis > 0 && <rect x={ox} y={oy - 8} width={s} height={16} rx={8} fill={GREEN} opacity={0.7 * shadeAxis} />}
        <Ln a={[ox - 16, oy]} b={[ox + s + 50, oy]} color={C.ink} sw={5} />
        <Ln a={[ox, oy + 16]} b={[ox, oy - s - 50]} color={C.ink} sw={5} />
        <Ln a={[ox + s, oy - 12]} b={[ox + s, oy + 12]} color={C.ink} sw={5} />
        <Ln a={[ox + s / 2, oy - 12]} b={[ox + s / 2, oy + 12]} color={C.ink} sw={5} op={midLab} />
        <Ln a={[ox - 12, oy - s]} b={[ox + 12, oy - s]} color={C.ink} sw={5} />
        <Ln a={[ox - 12, oy - s / 2]} b={[ox + 12, oy - s / 2]} color={C.ink} sw={5} op={midLab} />
        <Ln a={P(0)} b={P(1)} color={GREEN} sw={9} prog={line} />
        <Ln a={[ox + 80, oy - s / 2]} b={[ox + s / 2, oy - s / 2]} color={PURPLE} sw={5} dash="10 8" op={avg} />
        {pts.map((p, i) => (p.op > 0 ? <circle key={i} cx={P(p.u)[0]} cy={P(p.u)[1]} r={15} fill={GREEN} stroke="#fff" strokeWidth={4} opacity={p.op} /> : null))}
        {flagTop > 0 && <circle cx={P(1)[0]} cy={P(1)[1]} r={26} fill="none" stroke={RED} strokeWidth={7} opacity={flagTop} />}
        {ring > 0 && <circle cx={P(0.5)[0]} cy={P(0.5)[1]} r={28} fill="none" stroke={PURPLE} strokeWidth={7} opacity={ring} />}
        <T x={ox + s + 90} y={oy} size={52} italic fill={C.ink} halo={false}>x</T>
      </Stage>
      <div style={{ position: 'absolute', left: ox + 26, top: oy - s - 70, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>window</div>
      <div style={{ position: 'absolute', left: ox, top: oy + 18, transform: 'translateX(-50%)' }}><Tex tex="0" size={48} color="#555" /></div>
      <div style={{ position: 'absolute', left: ox + s / 2, top: oy + 18, transform: 'translateX(-50%)', opacity: midLab }}><Tex tex={midT} size={48} color="#555" /></div>
      <div style={{ position: 'absolute', left: ox + s, top: oy + 18, transform: 'translateX(-50%)' }}><Tex tex={maxT} size={48} color="#555" /></div>
      <div style={{ position: 'absolute', left: ox + 20, top: oy - s / 2, transform: 'translate(0, -50%)', opacity: midLab }}><Tex tex={midT} size={48} color="#555" /></div>
      <div style={{ position: 'absolute', left: ox - 24, top: oy - s, transform: 'translate(-100%, -50%)' }}><Tex tex={maxT} size={48} color="#555" /></div>
    </div>
  );
};

// ---------- Scene: sol1-average ----------
const Average: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = (v: number) => 260 + 1400 * v;
  const l = (i: number, t = 0) => at(scene, i, t);
  const osc = f >= l(3, 0) && f <= l(3, 1) ? 0.11 * Math.sin(((f - l(3, 0)) / (l(3, 1) - l(3, 0))) * 2 * Math.PI) : 0;
  const xv =
    track(f, [[l(1, 0.1), 0.15], [l(1, 0.3), 0], [l(1, 0.5), 0], [l(1, 0.7), 0.25], [l(2, 0.1), 0.25], [l(2, 0.3), 0.125]]) + osc;
  const phase = f < l(1, 0.5) ? 0 : f < l(2, 0.1) ? 1 : 2;
  const readout = f < l(1, 0) ? 'x' : ['0', '\\dfrac14', '\\dfrac18'][phase];
  const g = { ox: 330, oy: 700, s: 150 };
  const dashOn = ease(f, l(4, 0.3), 14);
  return (
    <>
      <Stick a={xv} aOp={1} win={[0.5, 0.5 + xv, 1]} shade={[0, 0.25, ease(f, l(3, 0), 12) * 0.0]} />
      <Stage>
        {xv > 0.004 && <Bracket a={px(0.5)} b={px(0.5 + xv)} y={505} color={GREEN} op={1} />}
        {xv <= 0.004 && <circle cx={px(0.5)} cy={505} r={11} fill={GREEN} />}
      </Stage>
      <Eq x={1000} y={580} start={l(0, 0.25)} size={58} tex={'P(\\text{triangle}\\mid x)=x'} />
      {f >= l(1, 0) && <Eq x={1000} y={690} start={l(1, 0)} size={58} tex={`\\text{window}=${readout}`} color={GREEN} />}
      <Graph
        {...g}
        maxT="\dfrac14"
        midT="\dfrac18"
        op={ease(f, l(1, 0.1), 14)}
        midLab={ease(f, l(2, 0.2), 12)}
        line={ease(f, l(2, 0.5), l(2, 1) - l(2, 0.5))}
        pts={[{ u: 0, op: ease(f, l(1, 0.3), 8) }, { u: 1, op: ease(f, l(1, 0.7), 8) }, { u: 0.5, op: ease(f, l(2, 0.3), 8) }]}
        shadeAxis={ease(f, l(3, 0.1), 16)}
        avg={dashOn}
        ring={ease(f, l(4, 0.5), 12)}
      />
      <Tag x={g.ox + g.s / 2 + 80} y={g.oy - g.s / 2 - 85} start={l(4, 0.3)} size={44} color={PURPLE} op={dashOn}>middle</Tag>
      <Tag x={g.ox + g.s + 50} y={g.oy - 100} start={l(3, 0.1)} size={40} color={OKG} op={ease(f, l(3, 0.1), 12) * (1 - ease(f, l(4, 0), 8))}>x equally likely</Tag>
      <Badge x={1730} y={770} start={l(5, 0.8)}>
        <span style={{ fontSize: 60 }}>B</span>
        <Tex tex={'\\dfrac18'} size={72} color="#fff" />
      </Badge>
    </>
  );
};

// ---------- the tall rectangle (equal scale: 180 px per 1/4) ----------
const RB = 820, RT = 100, RW = 180;
const ry = (v: number) => RB - 720 * v;
const RectFig: React.FC<{
  ox: number; op?: number; axes?: number; xaxis?: number; yaxis?: number; dots?: number; hline?: number; slope?: number; good?: number; goodPulse?: number;
  dividers?: number; diags?: number; band?: number; redTop?: number; labelsOp?: number; topTicks?: boolean;
}> = ({ ox, op = 1, axes = 1, xaxis = 1, yaxis = 1, dots = 0, hline = 0, slope = 0, good = 0, goodPulse = 0, dividers = 0, diags = 0, band = 0, redTop = 0, labelsOp = 1, topTicks = true }) => {
  const R = ox + RW;
  const rnd = mulberry32(975);
  const D = range(14).map(() => [ox + 14 + rnd() * (RW - 28), RT + 14 + rnd() * (RB - RT - 28)] as Pt);
  return (
    <div style={{ opacity: op }}>
      <Stage>
        <rect x={ox} y={RT} width={RW} height={RB - RT} fill="#fff" stroke={C.ink} strokeWidth={5} opacity={axes} />
        <Pg pts={[[ox, ry(0.5)], [R, ry(0.5)], [R, RT], [ox, RT]]} fill={C.amber} fo={0.2} op={band} />
        <Pg pts={[[ox, ry(0.5)], [ox, RT], [R, RT], [R, ry(0.75)]]} fill={RED} fo={0.38} op={redTop} />
        <Pg pts={[[ox, ry(0.5)], [R, ry(0.5)], [R, ry(0.75)]]} fill={GREEN} fo={0.5 + 0.3 * goodPulse} stroke={GREEN} sw={5 + 8 * goodPulse} op={good} />
        {[1, 2, 3].map((k) => (
          <Ln key={k} a={[ox, ry(k / 4)]} b={[R, ry(k / 4)]} color={C.muted} sw={4} prog={ease(dividers, k - 1, 1) } />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <Ln key={k} a={[ox, ry(k / 4)]} b={[R, ry((k + 1) / 4)]} color={C.ink} sw={5} prog={Math.min(1, Math.max(0, diags - k))} />
        ))}
        <Ln a={[ox, ry(0.5)]} b={[R, ry(0.5)]} color={PURPLE} sw={7} dash="12 8" prog={hline} />
        <Ln a={[ox, ry(0.5)]} b={[R, ry(0.75)]} color={GREEN} sw={9} prog={slope} />
        {D.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={PURPLE} opacity={Math.min(1, Math.max(0, dots - i))} />
        ))}
        <Ln a={[ox - 30, RB]} b={[R + 60, RB]} color={C.ink} sw={5} prog={xaxis} />
        <Ln a={[ox, RB + 20]} b={[ox, RT - 50]} color={C.ink} sw={5} prog={yaxis} />
        <T x={R + 100} y={RB} size={56} italic halo={false} op={xaxis}>x</T>
        <T x={ox - 110} y={RT + 30} size={56} italic halo={false} op={yaxis}>y</T>
      </Stage>
      {[0, 0.25, 0.5, 0.75, 1].map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: ox - 26, top: ry(v), transform: 'translate(-100%, -50%)', opacity: yaxis * labelsOp }}>
          <Tex tex={['0', '\\dfrac14', '\\dfrac12', '\\dfrac34', '1'][i]} size={48} color="#555" />
        </div>
      ))}
      {topTicks && (
        <div style={{ position: 'absolute', left: R + 16, top: 72, transform: 'translate(0, -50%)', opacity: xaxis * labelsOp }}>
          <Tex tex={'\\dfrac14'} size={48} color="#555" />
        </div>
      )}
    </div>
  );
};

// ---------- Scene: sol2-setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dots = ((f - l(3, 0.05)) / (l(3, 0.9) - l(3, 0.05))) * 14;
  return (
    <>
      <RectFig ox={860} axes={ease(f, 0, 16)} xaxis={ease(f, l(1, 0.1), 24)} yaxis={ease(f, l(2, 0.1), 24)} dots={Math.max(0, dots)} labelsOp={1} />
      <Eq x={100} y={250} start={l(1, 0.15)} size={64} tex={'0\\le x\\le\\dfrac14'} color={PURPLE} />
      <Eq x={100} y={400} start={l(2, 0.2)} size={64} tex={'0\\le y\\le 1'} color={GREEN} />
      <Tag x={1180} y={330} start={l(3, 0.2)} size={52} color={PURPLE}>each dot =</Tag>
      <Tag x={1180} y={395} start={l(3, 0.2)} size={52} color={PURPLE}>one pair of cuts</Tag>
    </>
  );
};

// ---------- Scene: sol2-region ----------
const Region: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dividers = ((f - l(2, 0.1)) / 30) * 3;
  const diags = ((f - l(3, 0.1)) / (l(3, 0.9) - l(3, 0.1))) * 4;
  const cnt = Math.min(8, Math.max(0, Math.ceil(diags) * 2));
  const pulse = f >= l(4, 0) && f < l(5, 0) ? 0.5 + 0.5 * Math.sin(((f - l(4, 0)) / 30) * Math.PI * 3) : 0;
  return (
    <>
      <RectFig
        ox={860}
        hline={ease(f, l(0, 0.1), 16)}
        slope={ease(f, l(0, 0.5), 22)}
        good={ease(f, l(1, 0.2), 14)}
        goodPulse={pulse}
        dividers={Math.max(0, dividers)}
        diags={Math.max(0, diags)}
      />
      <Eq x={1075} y={430} start={l(0, 0.2)} size={52} tex={'y=\\dfrac12'} color={PURPLE} />
      <Eq x={1075} y={205} start={l(0, 0.6)} size={52} tex={'y=x+\\dfrac12'} color={GREEN} />
      {f >= l(3, 0.1) && <Tag x={1400} y={120} start={l(3, 0.1)} size={56}>{cnt} equal triangles</Tag>}
      <Tag x={1400} y={215} start={l(4, 0)} size={56} color={OKG}>1 of 8</Tag>
      <Eq x={1450} y={320} start={l(5, 0.2)} size={100} tex={'\\dfrac18'} color={OKG} />
      <Card x={1290} y={600} w={580} h={215} border={PURPLE} bw={6} op={ease(f, l(6, 0.3), 14)} />
      <div style={{ position: 'absolute', left: 1320, top: 615, width: 520, fontSize: 44, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, l(6, 0.3)) }}>
        The chance changes with the cut, so <span style={{ color: PURPLE }}>area does the averaging</span>.
      </div>
    </>
  );
};

// ---------- Scene: traps ----------
const TrapChip: React.FC<{ letter: string; x: number; y: number }> = ({ letter, x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cardOp = (s: number, e: number) => ease(f, s, 10) * (1 - ease(f, e - 8, 8));
  const oD = cardOp(l(0), l(3)), oA = cardOp(l(3), l(5)), oE = cardOp(l(5), l(7)), oC = ease(f, l(7), 10);
  const CX = 90, CY = 120, CW = 960, CH = 600;
  const graph = Math.max(ease(f, l(2, 0.1), 12) * (1 - ease(f, l(5, 0) - 8, 8)), ease(f, l(7, 0), 12));
  const rect = ease(f, l(5, 0.05), 12) * (1 - ease(f, l(7, 0) - 8, 8));
  return (
    <>
      {/* D */}
      <Card x={CX} y={CY} w={CW} h={CH} op={oD} border={RED} bw={8} />
      {oD > 0 && (
        <div style={{ opacity: oD }}>
          <TrapChip letter="D" x={CX + 40} y={CY + 36} />
          <Eq x={CX + 160} y={CY + 20} start={l(0, 0.2)} size={80} tex={'\\dfrac14'} color={RED} />
          <Eq x={CX + 40} y={CY + 215} start={l(1, 0.1)} size={54} tex={'\\text{both cuts free}\\to\\dfrac14'} />
          <Tag x={CX + 40} y={CY + 320} start={l(1, 0.1)} size={44} color={C.muted}>the classic answer</Tag>
          <Eq x={CX + 40} y={CY + 370} start={l(2, 0.1)} size={54} tex={'x=\\dfrac14\\Rightarrow\\text{window}=\\dfrac14'} />
          <Tag x={CX + 40} y={CY + 525} start={l(2, 0.5)} size={46} color={RED}>biggest window: most x give less</Tag>
        </div>
      )}
      {/* A */}
      <Card x={CX} y={CY} w={CW} h={CH} op={oA} border={RED} bw={8} />
      {oA > 0 && (
        <div style={{ opacity: oA }}>
          <TrapChip letter="A" x={CX + 40} y={CY + 36} />
          <Eq x={CX + 160} y={CY + 20} start={l(3, 0.2)} size={80} tex={'\\dfrac1{16}'} color={RED} />
          <Eq x={CX + 40} y={CY + 240} start={l(3, 0.5)} size={76} tex={'\\dfrac14\\times\\dfrac14=\\dfrac1{16}'} />
          {f >= l(4, 0.3) && <Eq x={CX + 40} y={CY + 240} start={l(4, 0.3)} size={76} tex={'\\dfrac14\\times\\cancel{\\dfrac14}=\\dfrac1{16}'} color={RED} />}
          <Tag x={CX + 40} y={CY + 450} start={l(4, 0.3)} size={50} color={RED}>given, not a chance</Tag>
        </div>
      )}
      {/* E */}
      <Card x={CX} y={CY} w={CW} h={CH} op={oE} border={RED} bw={8} />
      {oE > 0 && (
        <div style={{ opacity: oE }}>
          <TrapChip letter="E" x={CX + 40} y={CY + 36} />
          <Eq x={CX + 160} y={CY + 20} start={l(5, 0.2)} size={80} tex={'\\dfrac12'} color={RED} />
          <Eq x={CX + 40} y={CY + 220} start={l(5, 0.4)} size={54} tex={'y>\\dfrac12\\text{: half the rectangle}'} />
          <Tag x={CX + 40} y={CY + 380} start={l(6, 0.2)} size={46} color={RED}>but above the line, the middle</Tag>
          <Tag x={CX + 40} y={CY + 440} start={l(6, 0.2)} size={46} color={RED}>piece is too long</Tag>
        </div>
      )}
      {/* C */}
      <Card x={CX} y={CY} w={CW} h={CH} op={oC} border={RED} bw={8} />
      {oC > 0 && (
        <div style={{ opacity: oC }}>
          <TrapChip letter="C" x={CX + 40} y={CY + 36} />
          <Eq x={CX + 160} y={CY + 20} start={l(7, 0.2)} size={80} tex={'\\dfrac3{16}'} color={RED} />
          <Eq x={CX + 40} y={CY + 240} start={l(7, 0.45)} size={62} tex={'\\left(\\dfrac18+\\dfrac14\\right)\\div2=\\dfrac3{16}'} />
          <Tag x={CX + 40} y={CY + 440} start={l(8, 0.2)} size={46} color={RED}>skips the tiny windows below 1/8</Tag>
        </div>
      )}
      <Graph
        ox={1330}
        oy={700}
        s={240}
        maxT="\dfrac14"
        midT="\dfrac18"
        op={graph}
        line={1}
        pts={[{ u: 1, op: 1 }, ...(f >= l(7, 0.5) ? [{ u: 0.5, op: ease(f, l(7, 0.5), 8) }] : [])]}
        flagTop={ease(f, l(2, 0.4), 10) * (1 - ease(f, l(3, 0), 8))}
        skip={ease(f, l(8, 0.2), 14)}
      />
      {f >= l(8, 0.2) && <Tag x={1350} y={475} start={l(8, 0.3)} size={40} color={RED}>skipped</Tag>}
      <RectFig ox={1330} op={rect} band={ease(f, l(5, 0.45), 14)} redTop={ease(f, l(6, 0.35), 14)} good={ease(f, l(6, 0.6), 14)} slope={1} hline={ease(f, l(5, 0.45), 14)} topTicks={false} />
    </>
  );
};

// ---------- Scene: variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const yv = track(f, [[l1 + 10, 0.9], [at(scene, 1, 0.5), 0.3], [at(scene, 1, 0.9), 0.7]]);
  return (
    <>
      <Stick band={1 / 3} ticks={TICKS3} a={0.2} b={yv} bOp={ease(f, l1 + 6, 10)} pieces={ease(f, l1 + 6, 14)} labOp={1} />
      <Eq x={493} y={95} start={4} size={48} tex={'\\text{within }\\dfrac13'} color={PURPLE} center w={420} />
      <Stage>
        <TriQ x={1500} y={250} op={ease(f, l1 + 6, 16)} />
      </Stage>
      <Tag x={100} y={520} start={at(scene, 0, 0.55)} size={48}>Same stick. The first cut lands in the</Tag>
      <Tag x={100} y={585} start={at(scene, 0, 0.55)} size={48}>left third. The second cut goes anywhere.</Tag>
    </>
  );
};

// ---------- Scene: variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = (v: number) => 260 + 1400 * v;
  const l = (i: number, t = 0) => at(scene, i, t);
  const X = 0.2;
  const yv = track(f, [[l(0, 0.05), 0.1], [l(1, 0.1), 0.1], [l(1, 0.6), 0.62]]);
  const o0 = ease(f, l(0, 0.3), 14) * (1 - ease(f, l(1, 0), 10));
  const o1 = ease(f, l(1, 0.25), 14) * (1 - ease(f, l(2, 0), 10));
  return (
    <>
      <Stick band={1 / 3} ticks={TICKS3H} a={X} b={yv} pieces={1} labOp={1} redFrom={X} red={ease(f, l(0, 0.3), 14) * (1 - ease(f, l(1, 0), 10))} win={[0.5, X + 0.5, ease(f, l(1, 0.25), 14)]} />
      <Stage>
        <Bracket a={px(X)} b={px(1)} y={505} color={RED} op={o0} />
        <Bracket a={px(0.5)} b={px(X + 0.5)} y={505} color={GREEN} op={o1} />
      </Stage>
      <Eq x={1150} y={540} start={l(0, 0.35)} size={64} tex={'1-x\\ge\\dfrac23'} color={RED} center w={600} op={o0} />
      <Tag x={1270} y={478} start={l(1, 0.4)} size={52} color={GREEN} op={o1}>length = x</Tag>
      <Graph
        ox={330}
        oy={700}
        s={150}
        maxT="\dfrac13"
        midT="\dfrac16"
        op={ease(f, l(2, 0), 14)}
        midLab={ease(f, l(2, 0.55), 12)}
        line={ease(f, l(2, 0.1), 30)}
        pts={[{ u: 0, op: ease(f, l(2, 0.1), 8) }, { u: 1, op: ease(f, l(2, 0.3), 8) }, { u: 0.5, op: ease(f, l(2, 0.55), 8) }]}
        avg={ease(f, l(2, 0.6), 14)}
        ring={ease(f, l(2, 0.6), 12)}
      />
      <Badge x={1000} y={720} start={l(3, 0.8)}>
        <Tex tex={'\\dfrac16'} size={72} color="#fff" />
      </Badge>
    </>
  );
};

// ---------- Scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps: [string, string][] = [['1', 'Fix the first cut'], ['2', 'Find the window'], ['3', 'Average it']];
  return (
    <>
      <Card x={340} y={150} w={1240} h={600} border={PURPLE} bw={6} op={ease(f, 0, 14)} />
      {steps.map(([n, t], i) => (
        <div key={i} style={{ position: 'absolute', left: 400, top: 200 + i * 175, display: 'flex', alignItems: 'center', gap: 40, ...fadeUp(f, at(scene, 0, 0.2 + 0.25 * i)) }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: [PURPLE, GREEN, OKG][i], color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
          <div style={{ fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        </div>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-rule': Rule,
  'sol1-left': Left,
  'sol1-window': WindowScene,
  'sol1-average': Average,
  'sol2-setup': Setup,
  'sol2-region': Region,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};
void (null as unknown as Scene);

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the stick, a purple cut in the left quarter, a green cut further right, a triangle of three pieces.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Triangle', <span key="o" style={{ color: PURPLE }}>Odds?</span>]}>
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      <rect x={20} y={70} width={150} height={150} rx={18} fill={PSOFT} stroke={PURPLE} strokeWidth={5} strokeDasharray="14 10" />
      <rect x={20} y={118} width={600} height={50} rx={16} fill={WOOD} stroke={WOODE} strokeWidth={4} />
      <rect x={21} y={118} width={88} height={50} rx={14} fill={PC[0]} />
      <rect x={113} y={118} width={276} height={50} rx={14} fill={PC[1]} />
      <rect x={393} y={118} width={226} height={50} rx={14} fill={PC[2]} />
      <line x1={110} y1={70} x2={110} y2={220} stroke={PURPLE} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
      <line x1={391} y1={70} x2={391} y2={220} stroke={GREEN} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
      <circle cx={110} cy={36} r={34} fill={PURPLE} />
      <text x={110} y={38} fontSize={50} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="middle">?</text>
      <circle cx={391} cy={36} r={34} fill={GREEN} />
      <text x={391} y={38} fontSize={50} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="middle">?</text>
      <g strokeLinecap="round">
        <line x1={130} y1={590} x2={510} y2={590} stroke={PC[2]} strokeWidth={30} />
        <line x1={130} y1={590} x2={330} y2={300} stroke={PC[0]} strokeWidth={30} />
        <line x1={510} y1={590} x2={330} y2={300} stroke={PC[1]} strokeWidth={30} />
      </g>
      <text x={325} y={500} fontSize={150} fontWeight={900} fill={PURPLE} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="middle">?</text>
    </svg>
  </ThumbFrame>
);
