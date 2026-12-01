import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-sum-of-squares-21n';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const GREY = '#9aa3b5';


// ---------- generic building blocks ----------
/** Fades a group of absolutely positioned children in at `from` and out at `to` (scene frames). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode; op?: number }> = ({ from = 0, to = INF, children, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * op;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; from?: number; to?: number; left?: boolean }> = ({ x, y, tex, size = 80, color = C.ink, from = 0, to = INF, left = false }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 16, transform: left ? undefined : 'translateX(-50%)', whiteSpace: 'nowrap', opacity: p * (1 - ease(f, to - 8, 8)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lb: React.FC<{ x: number; y: number; from?: number; to?: number; size?: number; color?: string; weight?: number; left?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, from = 0, to = INF, size = 52, color = C.ink, weight = 800, left = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 12, width: w, transform: left ? undefined : 'translateX(-50%)', whiteSpace: w ? 'normal' : 'nowrap', textAlign: left ? 'left' : 'center', lineHeight: 1.15, fontSize: size, fontWeight: weight, color, opacity: p * (1 - ease(f, to - 8, 8)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; glow?: boolean; op?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', glow = false, op = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 28, boxShadow: glow ? `0 0 0 8px ${color}33, 0 8px 28px rgba(30,40,80,0.12)` : '0 6px 24px rgba(30,40,80,0.08)',
      opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * op, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

const CheckMark: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={110} height={110} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - 55, top: y - 55, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const CrossMark: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={110} height={110} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - 55, top: y - 55, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- colours: 3 is always primary, 7 always secondary ----------
const C3 = GRN;
const C7 = VIO;
const t3 = (s: string) => T`\textcolor{${C3}}{${s}}`;
const t7 = (s: string) => T`\textcolor{${C7}}{${s}}`;
const tc = (col: string, s: string) => T`\textcolor{${col}}{${s}}`;

const SQ = [0, 1, 4, 9, 16, 25, 36];
const LIST = [1, 2, 4, 5, 8, 9, 10, 13, 16, 17, 18, 20, 25, 26, 29, 32, 34, 36, 37, 40, 41, 45];

// ---------- equation card ----------
const EqCard: React.FC<{ x?: number; y: number; size?: number; xOn?: number; yOn?: number; pulse?: number; from?: number }> = ({ x = 960, y, size = 150, xOn = -1000, yOn = -1000, pulse = INF, from = -20 }) => {
  const f = useCurrentFrame();
  const k = f >= pulse && f < pulse + 24 ? 1 + 0.18 * Math.sin(((f - pulse) / 24) * Math.PI) : 1;
  const col = (on: number, c: string) => (f >= on ? c : GREY);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: size * 0.2, opacity: ease(f, from, 12) }}>
      <span style={{ display: 'inline-block', transform: `scale(${k})` }}><Tex tex="21n" size={size} /></span>
      <Tex tex="=" size={size} />
      <Tex tex="x^2" size={size} color={col(xOn, GRN)} />
      <Tex tex="+" size={size} />
      <Tex tex="y^2" size={size} color={col(yOn, VIO)} />
    </div>
  );
};

// ---------- question card ----------
type Marks = Partial<Record<'integers' | 'n21', number>>;
const QCard: React.FC<{ y?: number; start: number; marks?: Marks; l1?: number; l2?: number }> = ({ y = 130, start, marks = {}, l1 = -1000, l2 = -1000 }) => {
  const f = useCurrentFrame();
  const m = (k: keyof Marks) => marks[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', padding: '22px 44px', background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 600, lineHeight: 1.5, minHeight: 100, ...fadeUp(f, start) }}>
      <div style={{ opacity: ease(f, l1, 10), whiteSpace: 'nowrap' }}>
        For how many <Mark on={m('integers')}>integers</Mark> <Tex tex="n" size={56} /> with <Tex tex={T`1 \le n \le 1000`} size={56} />
      </div>
      <div style={{ opacity: ease(f, l2, 10), whiteSpace: 'nowrap' }}>
        can <Mark on={m('n21')}><Tex tex="21n" size={56} /></Mark> be written as <Tex tex={T`x^2 + y^2`} size={56} /> for <Mark on={INF}>integers</Mark> <Tex tex={T`x,\, y`} size={56} />?
      </div>
    </div>
  );
};

const CHOICES = ['2', '18', '21', '22', '47'];
const Chs: React.FC<{ y: number; start: (i: number) => number; x?: number; end?: number }> = ({ y, start, x = 160, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 8, 8) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: '#fff', border: `5px solid ${C.line}`, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro / question / asked / try1 ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const l1 = at(s, 1);
  const wob = (a: number) => (f >= a ? pop(f, a) * (1 + 0.03 * Math.sin((f - a) / 6)) : 0);
  return (
    <>
      <EqCard y={190} pulse={at(s, 0, 0.12)} xOn={at(s, 0, 0.45)} yOn={at(s, 0, 0.7)} />
      <Lb x={960} y={405} size={56} color={C.muted} from={at(s, 0, 0.5)}>1 ≤ n ≤ 1000</Lb>
      <div style={{ position: 'absolute', left: 520, top: 520, whiteSpace: 'nowrap', transform: `translateX(-50%) scale(${wob(l1 + 4)})`, background: '#fff', border: `6px solid ${GRN}`, borderRadius: 999, padding: '14px 52px', fontSize: 76, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>hundreds?</div>
      <div style={{ position: 'absolute', left: 1370, top: 520, whiteSpace: 'nowrap', transform: `translateX(-50%) scale(${wob(l1 + 14)})`, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 999, padding: '14px 52px', fontSize: 76, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>a few dozen?</div>
      <Chip x={960} y={720} start={l1 + 40} color={AMB} size={52}>guess now</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard start={0} l1={-20} l2={-20} />
    <Chs y={420} start={(i) => at(s, 3, 0.08 + i * 0.16)} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const i0 = at(s, 0), i1 = at(s, 1);
  return (
    <>
      <QCard start={-20} l1={-20} l2={-20} marks={{ integers: i0 + 25, n21: i1 + 25 }} />
      <Win from={i0 + 70} to={i1}>
        <Tx x={960} y={420} tex={T`x,\, y \in \{\dots, -1, 0, 1, \dots\}`} size={72} from={i0 + 70} />
        <Tx x={960} y={560} tex={T`(-3)^2 = 3^2`} size={90} color={C.ink} from={i0 + 120} />
      </Win>
      <Win from={i1 + 50}>
        <Tx x={960} y={430} tex={T`21 = ${t3('3')} \times ${t7('7')}`} size={130} from={i1 + 50} />
      </Win>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-20} l1={-20} l2={-20} />
    <Chs y={400} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
  </>
);

// ---------- remainder tables ----------
const SumRow: React.FC<{ x: number; y: number; a: number; b: number; c: number; from: number; greenAt?: number; greyAt?: number; size?: number }> = ({ x, y, a, b, c, from, greenAt = INF, greyAt = INF, size = 76 }) => {
  const f = useCurrentFrame();
  const col = f >= greenAt ? OK : f >= greyAt ? GREY : C.ink;
  return <Tx x={x} y={y} tex={`${a} + ${b} = ${c}`} size={size} color={col} from={from} />;
};

const Sol1Mod3: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const cx = [230, 470, 760];
  const ry = [250, 370, 490];
  const rem = [0, 1, 1];
  return (
    <>
      <Chip x={780} y={52} start={L(0, 0.35)} color={C3} size={48}>divide by 3</Chip>
      <Tx x={cx[0]} y={150} tex="r" size={64} color={C.muted} from={L(1, 0.05)} />
      <Tx x={cx[1]} y={150} tex="r^2" size={64} color={C.muted} from={L(2, 0.05)} />
      <Lb x={cx[2]} y={160} size={48} color={C.muted} from={L(2, 0.35)}>remainder</Lb>
      {[0, 1, 2].map((r) => (
        <div key={r}>
          <Tx x={cx[0]} y={ry[r]} tex={`${r}`} size={80} from={L(1, 0.12 + r * 0.22)} />
          <Tx x={cx[1]} y={ry[r]} tex={`${r * r}`} size={80} from={L(2, 0.12 + r * 0.14)} />
          <Tx x={cx[2]} y={ry[r]} tex={`${rem[r]}`} size={80} color={OK} from={L(2, 0.45 + r * 0.14)} />
        </div>
      ))}
      <Tx x={cx[2] + 190} y={ry[2] + 6} tex={T`4 = 3 + 1`} size={52} color={C.muted} from={L(2, 0.8)} />
      <Chip x={470} y={650} start={L(3, 0.15)} color={GRN} size={52}>square remainders: 0, 1</Chip>
      <div style={{ position: 'absolute', left: 890, top: 650, transform: `translateX(-50%) scale(${pop(f, L(3, 0.45))})`, opacity: f >= L(3, 0.45) ? 1 : 0 }}>
        <span style={{ display: 'inline-block', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900, textDecoration: 'line-through', textDecorationThickness: 6 }}>2</span>
      </div>
      <Lb x={1350} y={105} size={48} color={C.muted} from={L(4, 0.05)}>x² + y² remainder:</Lb>
      <SumRow x={1350} y={190} a={0} b={0} c={0} from={L(4, 0.1)} greenAt={L(5, 0.15)} />
      <SumRow x={1350} y={320} a={0} b={1} c={1} from={L(4, 0.35)} greyAt={L(5, 0.15)} />
      <SumRow x={1350} y={450} a={1} b={1} c={2} from={L(4, 0.6)} greyAt={L(5, 0.15)} />
      <Box x={1000} y={600} w={820} h={130} start={L(5, 0.5)} color={C3} fill="#effaf6">
        <span style={{ fontSize: 56, fontWeight: 900 }}>x, y multiples of <span style={{ color: C3 }}>3</span></span>
      </Box>
    </>
  );
};

const REM7 = [0, 1, 4, 2, 2, 4, 1];
const Sol1Mod7: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const X = (i: number) => 520 + i * 190;
  return (
    <>
      <Chip x={780} y={52} start={L(0, 0.3)} color={C7} size={48}>divide by 7</Chip>
      <Tx x={300} y={165} tex="r" size={64} color={C.muted} from={L(0, 0.1)} />
      <Tx x={300} y={295} tex="r^2" size={64} color={C.muted} from={L(0, 0.2)} />
      <Lb x={300} y={440} size={44} color={C.muted} from={L(0, 0.3)}>remainder</Lb>
      {REM7.map((rm, r) => {
        const inSet = [0, 1, 2, 4].includes(rm);
        return (
          <div key={r}>
            <Tx x={X(r)} y={150} tex={`${r}`} size={80} from={L(0, 0.08 + r * 0.04)} />
            <Tx x={X(r)} y={280} tex={`${r * r}`} size={80} from={L(0, 0.25 + r * 0.04)} />
            <RemCell x={X(r)} y={410} v={rm} from={L(0, 0.45 + r * 0.04)} setAt={L(1, 0.15)} good={inSet} />
          </div>
        );
      })}
      <Box x={440} y={540} w={420} h={110} start={L(1, 0.2)} color={OK} fill="#effaf3">
        <Tex tex={T`\{0,\,1,\,2,\,4\}`} size={64} />
      </Box>
      <Lb x={1000} y={560} size={48} color={RED} from={L(1, 0.5)}>never:</Lb>
      {[3, 5, 6].map((v, i) => <Chip key={v} x={1190 + i * 150} y={550} start={L(1, 0.55 + i * 0.1)} color={RED} size={60} soft>{v}</Chip>)}
      <Win from={L(2, 0.05)} to={L(4)}>
        <Tx x={640} y={700} tex={T`0 + \text{nonzero}:\ \text{not a multiple of } 7`} size={60} from={L(2, 0.05)} to={L(3)} />
        <Tx x={1500} y={700} tex={T`\text{sum} = 7`} size={64} color={C7} from={L(3, 0.4)} />
      </Win>
      {[[1, 6], [2, 5], [3, 4]].map(([a, b], i) => {
        const bad = [6, 5, 3][i];
        const A = a === bad ? tc(RED, T`\cancel{${a}}`) : `${a}`;
        const B = b === bad ? tc(RED, T`\cancel{${b}}`) : `${b}`;
        return <Tx key={i} x={330 + i * 330} y={700} tex={`${A} + ${B}`} size={76} from={L(4, 0.12 + i * 0.2)} to={L(5)} />;
      })}
      <Box x={460} y={690} w={1000} h={130} start={L(5, 0.3)} color={C7} fill="#f1eeff">
        <span style={{ fontSize: 56, fontWeight: 900 }}>x, y multiples of <span style={{ color: C7 }}>7</span></span>
      </Box>
    </>
  );
};
const RemCell: React.FC<{ x: number; y: number; v: number; from: number; setAt: number; good: boolean }> = ({ x, y, v, from, setAt, good }) => {
  const f = useCurrentFrame();
  const col = f >= setAt ? (good ? OK : RED) : C.ink;
  return (
    <>
      <Tx x={x} y={y} tex={`${v}`} size={80} color={col} from={from} />
    </>
  );
};

// ---------- shrink ----------
const Sol1Shrink: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const lx = 140;
  return (
    <>
      <Tx x={lx} y={125} left tex={T`\text{multiple of } ${t3('3')} \text{ and } ${t7('7')} \Rightarrow \text{multiple of } 21`} size={54} from={L(0, 0.15)} />
      <Tx x={lx} y={240} left tex={T`x = 21u,\; y = 21v`} size={72} from={L(1, 0.12)} />
      <Tx x={lx} y={340} left tex={T`x^2 + y^2 = 441(u^2 + v^2)`} size={72} from={L(2, 0.2)} />
      <Tx x={1015} y={362} left tex={T`21^2 = 441`} size={46} color={C.muted} from={L(2, 0.45)} />
      <Tx x={lx} y={500} left tex={T`21n = 441(u^2 + v^2)`} size={72} from={L(3, 0.1)} />
      <Tx x={lx} y={600} left tex={T`n = 21(u^2 + v^2)`} size={72} color={GRN} from={L(3, 0.5)} />
      <Chip x={1080} y={615} start={L(3, 0.5)} color={VIO} size={48} soft>÷ 21</Chip>
      <Tx x={1230} y={125} left tex={T`m = u^2 + v^2`} size={72} from={L(4, 0.1)} />
      <Tx x={1230} y={245} left tex={T`n = 21m \le 1000`} size={72} from={L(4, 0.45)} />
      <Tx x={1230} y={445} left tex={T`21 \times 47 = 987`} size={62} color={OK} from={L(5, 0.12)} />
      <Tx x={1230} y={565} left tex={T`21 \times 48 = 1008 > 1000`} size={52} color={RED} from={L(5, 0.5)} />
      <Box x={160} y={715} w={1600} h={110} start={L(6, 0.1)} color={GRN}>
        <span style={{ fontSize: 56, fontWeight: 800 }}>Which <Tex tex="m" size={56} /> from 1 to 47 are sums of two squares?</span>
      </Box>
    </>
  );
};

// ---------- addition table ----------
const CW = 104, CH = 80, TX0 = 140, TY0 = 130;
const Sol1List: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const cols = [...SQ, 49];
  const cx = (j: number) => TX0 + CW * (j + 1) + CW / 2;
  const cy = (i: number) => TY0 + CH * (i + 1) + CH / 2;
  const rowLine = (i: number) => (i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 3 : i === 3 ? 4 : i === 4 ? 5 : INF); // row index -> line
  const flash = (t0: number) => (f >= t0 && f < t0 + 40 && Math.floor((f - t0) / 8) % 2 === 0 ? 1 : 0);
  const fl = Math.max(flash(L(4, 0.35)), 0);
  const bump = ease(f, L(6, 0.2), 10);
  return (
    <>
      <Tx x={TX0 + CW / 2} y={TY0 + 8} tex="+" size={60} color={C.muted} from={L(0, 0.1)} />
      {cols.map((v, j) => (
        <div key={v}>
          <Tx x={cx(j)} y={TY0 + 8} tex={`${v}`} size={56} color={v === 49 ? GREY : GRN} from={L(0, 0.15 + j * 0.05)} />
          {v < 49 && <Tx x={TX0 + CW / 2} y={cy(j) - 34} tex={`${v}`} size={56} color={VIO} from={L(0, 0.15 + j * 0.05)} />}
        </div>
      ))}
      <Lb x={cx(7)} y={TY0 + CH + 6} size={36} color={GREY} from={L(0, 0.5)} w={CW}>too big</Lb>
      <Svg>
        {[...Array(8)].map((_, i) => <line key={`h${i}`} x1={TX0} x2={TX0 + CW * 9} y1={TY0 + CH * (i + 1)} y2={TY0 + CH * (i + 1)} stroke={C.line} strokeWidth={3} opacity={ease(f, L(0, 0.4), 12)} />)}
        {[...Array(9)].map((_, j) => <line key={`v${j}`} y1={TY0} y2={TY0 + CH * 8} x1={TX0 + CW * (j + 1)} x2={TX0 + CW * (j + 1)} stroke={C.line} strokeWidth={3} opacity={ease(f, L(0, 0.4), 12)} />)}
      </Svg>
      {SQ.map((a, i) =>
        SQ.map((b, j) => {
          if (j < i || a + b > 47 || a + b === 0) return null;
          const sum = a + b;
          const line = i <= 4 ? i + 1 : INF; // rows 0,1,2,3,4 -> lines 1..5 (squares 0,1,4,9,16)
          const st = L(line, 0.1 + (j - i) * 0.1);
          const dupFlash = sum === 25 && ((i === 0 && j === 5) || (i === 3 && j === 4)) && fl;
          const struck = sum === 25 && i === 3 && j === 4 && f >= L(6, 0.35);
          return (
            <div key={`${i}-${j}`}>
              {dupFlash ? <Box x={TX0 + CW * (j + 1) + 4} y={TY0 + CH * (i + 1) + 4} w={CW - 8} h={CH - 8} start={0} color={AMB} fill="#fff6e0" /> : null}
              <Tx x={cx(j)} y={cy(i) - 34} tex={`${sum}`} size={54} color={struck ? GREY : OK} from={st} />
              {struck && <Svg><line x1={cx(j) - 34} y1={cy(i) + 28} x2={cx(j) + 34} y2={cy(i) - 28} stroke={RED} strokeWidth={8} strokeLinecap="round" /></Svg>}
            </div>
          );
        }),
      )}
      {/* 25 + 25 = 50 (red, struck) */}
      <Tx x={cx(5)} y={cy(5) - 34} tex="50" size={54} color={RED} from={L(5, 0.55)} />
      <Win from={L(5, 0.6)}>
        <Svg><line x1={cx(5) - 34} y1={cy(5) + 24} x2={cx(5) + 34} y2={cy(5) - 24} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, L(5, 0.6), 8)} /></Svg>
      </Win>
      {/* right panel */}
      <Tx x={1500} y={120} tex={T`1 \le m \le 47`} size={56} color={C.muted} from={L(0, 0.2)} />
      <div style={{ position: 'absolute', left: 1500, top: 195, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, opacity: ease(f, L(6, 0.1), 10), color: f >= L(6, 0.5) ? OK : C.ink }}>
        {f >= L(6, 0.5) ? <>22 values of <Tex tex="m" size={56} /></> : <>23 entries</>}
      </div>
      {LIST.map((v, k) => {
        const col = k % 5, row = Math.floor(k / 5);
        const st = L(6, 0.55 + k * 0.016);
        const p = ease(f, st, 10);
        return (
          <div key={v} style={{ position: 'absolute', left: 1280 + col * 110, top: 300 + row * 76 + (1 - p) * -30, opacity: p, fontSize: 54, fontWeight: 800, width: 100, textAlign: 'center', color: C.ink }}>{v}</div>
        );
      })}
      <Chip x={1500} y={695} start={L(7, 0.72)} color={OK} size={80}>(D) 22</Chip>
      <Confetti x={1500} y={650} start={L(7, 0.74)} seed={7} />
      <Chime start={L(7, 0.9)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2Rule: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const picky = [3, 7, 11, 19, 23, 31, 43, 47];
  return (
    <>
      <Win to={L(1)}>
        <Tx x={960} y={250} tex={T`n = 21m,\quad m \le 47`} size={110} from={L(0, 0.25)} />
      </Win>
      <Win from={L(1, 0.05)} to={L(2)}>
        <Tx x={960} y={170} tex={T`${t3('3')} = 4 \times 0 + ${tc(AMB, '3')}`} size={96} from={L(1, 0.1)} />
        <Tx x={960} y={320} tex={T`${t7('7')} = 4 \times 1 + ${tc(AMB, '3')}`} size={96} from={L(1, 0.4)} />
        <Chip x={960} y={500} start={L(1, 0.7)} color={RED} size={66}>picky primes</Chip>
      </Win>
      <Box x={160} y={150} w={1600} h={330} start={L(2, 0.05)} color={VIO} fill="#fff">
        <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.35, padding: '0 40px' }}>
          <Tex tex="m" size={58} /> is a sum of two squares exactly when every <span style={{ color: RED }}>picky prime</span> appears an <span style={{ color: OK }}>even</span> number of times
        </div>
      </Box>
      {picky.map((p, i) => <Chip key={p} x={290 + i * 197} y={600} start={L(4, 0.08 + i * 0.08)} color={RED} size={70} soft>{p}</Chip>)}
    </>
  );
};

const GX0 = 130, GY0 = 130, GW = 130, GH = 100;
const gcx = (k: number) => GX0 + ((k - 1) % 8) * GW + GW / 2;
const gcy = (k: number) => GY0 + Math.floor((k - 1) / 8) * GH + GH / 2;
const PRIME_COL: Record<number, string> = { 3: RED, 7: C7, 11: '#3c83f6', 19: AMB, 23: '#d6409f', 31: '#14a8c4', 43: '#8a5a2b', 47: '#5b6475' };
const GROUPS: [number, number[]][] = [[3, [3, 6, 12, 15, 21, 24, 27, 30, 33, 39, 42]], [7, [7, 14, 28, 35]], [11, [11, 22, 44]], [19, [19, 38]], [23, [23, 46]], [31, [31]], [43, [43]], [47, [47]]];
const Sol2Sieve: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const crossAt: Record<number, number> = {};
  const colOf: Record<number, string> = {};
  GROUPS.forEach(([p, ks], gi) => {
    ks.forEach((k, ki) => {
      crossAt[k] = gi === 0 ? L(0, 0.08 + ki * 0.065) : L(1, 0.35 + (gi - 1) * 0.07 + ki * 0.025);
      colOf[k] = PRIME_COL[p];
    });
  });
  const surv = f >= L(3, 0.5);
  return (
    <>
      {[...Array(47)].map((_, i) => {
        const k = i + 1;
        const x = gcx(k), y = gcy(k);
        const cr = crossAt[k] !== undefined && f >= crossAt[k];
        const keep = !cr && LIST.includes(k);
        const ring = [9, 18, 36, 45].includes(k) && f >= L(0, 0.72);
        const glow = keep && surv;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x - GW / 2 + 6, top: y - GH / 2 + 6, width: GW - 12, height: GH - 12, boxSizing: 'border-box', borderRadius: 18, background: cr ? `${colOf[k]}22` : glow ? '#e3f8ea' : '#fff', border: `${ring || glow ? 6 : 3}px solid ${ring || glow ? OK : cr ? colOf[k] : C.line}`, boxShadow: glow ? `0 0 18px ${OK}88` : undefined }} />
            <div style={{ position: 'absolute', left: x - GW / 2, top: y - GH / 2, width: GW, height: GH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: cr ? colOf[k] : C.ink, opacity: cr ? 0.55 : 1 }}>{k}</div>
            {cr && <Svg><line x1={x - 36} y1={y + 30} x2={x + 36} y2={y - 30} stroke={colOf[k]} strokeWidth={8} strokeLinecap="round" /></Svg>}
          </div>
        );
      })}
      {/* right panel */}
      <Lb x={1560} y={140} size={50} color={RED} from={L(0, 0.05)}>odd number of 3s: out</Lb>
      <Lb x={1560} y={225} size={50} color={OK} from={L(0, 0.7)}>even number of 3s: stays</Lb>
      <Lb x={1560} y={340} size={110} weight={900} color={RED} from={L(1, 0.1)}>11</Lb>
      <Lb x={1560} y={450} size={80} weight={900} color={C7} from={L(1, 0.5)}>+ 14</Lb>
      <Tx x={1560} y={540} tex={T`7{:}\,4,\ 11{:}\,3,\ 19{:}\,2,\ 23{:}\,2`} size={50} color={C.ink} from={L(2, 0.15)} />
      <Tx x={1560} y={610} tex={T`31,\ 43,\ 47{:}\,1 \text{ each}`} size={50} color={C.ink} from={L(2, 0.5)} />
      <Tx x={1560} y={710} tex={T`47 - 25 = 22`} size={84} color={OK} from={L(3, 0.15)} />
      <Lb x={1560} y={800} size={46} color={C.muted} w={520} from={L(4, 0.2)}>table: short lists<br />rule: long lists</Lb>
    </>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ y: number; start: number; end?: number; letter: string; tex: string; tag: string; good?: boolean; h?: number }> = ({ y, start, end = INF, letter, tex, tag, good = false, h = 130 }) => {
  const col = good ? OK : RED;
  return (
    <Box x={160} y={y} w={1600} h={h} start={start} end={end} color={col} fill={good ? '#effaf3' : '#fff'}>
      <div style={{ position: 'absolute', left: 30, fontSize: 60, fontWeight: 900, color: col }}>{letter}</div>
      <div style={{ position: 'absolute', left: 130, whiteSpace: 'nowrap' }}><Tex tex={tex} size={60} /></div>
      <div style={{ position: 'absolute', right: 34, fontSize: 56, fontWeight: 900, color: col }}>{tag}</div>
    </Box>
  );
};
const ListGrid: React.FC<{ from: number; to?: number; y: number; hidden?: number[]; glow?: number[]; glowAt?: number; blink?: number; blinkAt?: number }> = ({ from, to = INF, y, hidden = [], glow = [], glowAt = INF, blink, blinkAt = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {LIST.map((v, k) => {
        const col = k % 11, row = Math.floor(k / 11);
        const x = 190 + col * 150, yy = y + row * 100;
        const isH = hidden.includes(v) && f < glowAt;
        const g = glow.includes(v) && f >= glowAt;
        const b = blink === v && f >= blinkAt && Math.floor((f - blinkAt) / 8) % 2 === 0;
        return (
          <div key={v} style={{ position: 'absolute', left: x, top: yy, width: 130, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
            background: g ? '#fdecec' : b ? '#fff6e0' : isH ? 'transparent' : '#fff', color: g ? RED : b ? AMB : C.ink,
            border: isH ? `4px dashed ${C.line}` : `5px solid ${g ? RED : b ? AMB : C.line}`, boxShadow: g || b ? `0 0 0 6px ${g ? RED : AMB}33` : undefined }}>
            {isH ? '' : v}
          </div>
        );
      })}
    </div>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const dropped = [36, 37, 40, 45];
  return (
    <>
      {/* E */}
      <TrapRow y={140} start={L(0, 0.1)} end={L(2)} letter="E" tex={T`n = 21m \text{ for every } m \le 47`} tag="47" />
      <Box x={160} y={330} w={1600} h={170} start={L(1, 0.15)} end={L(2)} color={RED}>
        <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tex tex={T`m = 3:\; n = 63,\; 21 \times 63 = 1323`} size={56} />
        </div>
      </Box>
      <Tx x={960} y={545} tex={T`3 \ne x^2 + y^2`} size={80} color={RED} from={L(1, 0.5)} to={L(2)} />
      {/* A */}
      <TrapRow y={140} start={L(2, 0.1)} end={L(4)} letter="A" tex={T`n = 441,\; 882`} tag="2" />
      <Box x={160} y={330} w={1600} h={170} start={L(3, 0.1)} end={L(4)} color={OK} fill="#effaf3">
        <Tex tex={T`n = 21:\; 21 \times 21 = 21^2 + 0^2`} size={60} />
      </Box>
      <Win from={L(3, 0.35)} to={L(4)}><CheckMark x={1660} y={415} start={L(3, 0.4)} /></Win>
      {/* B */}
      <TrapRow y={140} start={L(4, 0.1)} end={L(6)} letter="B" tex={T`\text{table without } 36`} tag="18" />
      <ListGrid from={L(4, 0.2)} to={L(6)} y={340} hidden={dropped} glow={dropped} glowAt={L(5, 0.15)} />
      <Lb x={960} y={600} size={50} color={RED} from={L(5, 0.3)} to={L(6)}>these four need the square 36</Lb>
      {/* C */}
      <TrapRow y={140} start={L(6, 0.05)} letter="C" tex={T`22 - 1 = 21`} tag="21" />
      <ListGrid from={L(6, 0.15)} y={340} blink={45} blinkAt={L(6, 0.55)} />
      <Tx x={960} y={600} tex={T`45 = 36 + 9`} size={80} color={AMB} from={L(6, 0.55)} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <Box x={160} y={250} w={1600} h={280} start={at(s, 0, 0.1)} color={GRN}>
    <div style={{ textAlign: 'center' }}>
      <Tex tex={T`\text{For how many } n,\; 1 \le n \le 100,`} size={76} />
      <br />
      <Tex tex={T`\text{can } ${t3('3')}n = x^2 + y^2\,?`} size={76} />
    </div>
  </Box>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Box x={140} y={230} w={1000} h={330} start={-20} color={GRN}>
      <div style={{ textAlign: 'center' }}>
        <Tex tex={T`\text{For how many } n,`} size={64} /><br />
        <Tex tex={T`1 \le n \le 100,`} size={64} /><br />
        <Tex tex={T`\text{can } ${t3('3')}n = x^2 + y^2\,?`} size={64} />
      </div>
    </Box>
    <Countdown scene={scene} seconds={5} x={1500} y={650} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const grey = [34, 36, 37, 40, 41, 45];
  return (
    <>
      <Win to={L(2)}>
        <Tx x={960} y={110} tex={T`x = ${t3('3')}u,\; y = ${t3('3')}v`} size={80} from={L(0, 0.1)} />
        <Tx x={960} y={250} tex={T`3n = 9(u^2 + v^2)`} size={80} from={L(0, 0.4)} />
        <Tx x={960} y={390} tex={T`n = ${t3('3')}m`} size={90} color={C.ink} from={L(0, 0.7)} />
        <Tx x={960} y={560} tex={T`3 \times 33 = 99 \le 100`} size={90} color={OK} from={L(1, 0.2)} />
      </Win>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L(2, 0.02), 10) }}>
        {LIST.map((v, k) => {
          const col = k % 11, row = Math.floor(k / 11);
          const g = grey.includes(v);
          const lit = !g && f >= L(2, 0.3 + k * 0.012);
          return (
            <div key={v} style={{ position: 'absolute', left: 190 + col * 150, top: 150 + row * 100, width: 130, height: 84, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
              background: lit ? '#e3f8ea' : '#fff', color: g ? '#c0c6d4' : lit ? OK : C.ink, border: `5px solid ${lit ? OK : C.line}` }}>{v}</div>
          );
        })}
      </div>
      <Lb x={760} y={400} size={50} color={GREY} from={L(2, 0.35)} w={900}>m ≤ 33 in green; 34 to 45 are too big</Lb>
      <Chip x={960} y={530} start={L(2, 0.86)} color={OK} size={110}>16</Chip>
      <Chime start={L(2, 0.92)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const steps = ['divide out', 'shrink', 'count'];
  const cols = [GRN, VIO, OK];
  return (
    <>
      <Box x={160} y={140} w={1600} h={320} start={L(0, 0.1)} color={GRN}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`x^2 + y^2 \text{ a multiple of } ${t3('3')} \text{ or } ${t7('7')}`} size={64} /><br />
          <Tex tex={T`\Rightarrow\; \text{so are } x \text{ and } y`} size={72} />
        </div>
      </Box>
      {steps.map((t, i) => (
        <div key={t}>
          <Chip x={420 + i * 540} y={580} start={L(1, 0.1 + i * 0.22)} color={cols[i]} size={64}>{t}</Chip>
          {i < 2 && <div style={{ position: 'absolute', left: 640 + i * 540, top: 570, fontSize: 72, fontWeight: 900, color: C.muted, opacity: ease(f, L(1, 0.2 + i * 0.22), 8) }}>→</div>}
        </div>
      ))}
      <SignOff start={L(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-mod3': Sol1Mod3,
  'sol1-mod7': Sol1Mod7,
  'sol1-shrink': Sol1Shrink,
  'sol1-list': Sol1List,
  'sol2-rule': Sol2Rule,
  'sol2-sieve': Sol2Sieve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation card, its range and a faded 1..47 grid; no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Hundreds', <span key="n" style={{ color: RED }}>or Dozens?</span>]}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div style={{ background: '#fff', borderRadius: 28, padding: '10px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex={T`21n = ${tc(GRN, 'x^2')} + ${tc(VIO, 'y^2')}`} size={78} />
      </div>
      <Tex tex={T`1 \le n \le 1000`} size={48} color={C.muted} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, width: '100%', marginTop: 8, opacity: 0.35 }}>
        {range(49).map((i) => <div key={i} style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>{i < 47 ? i + 1 : ''}</div>)}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
