import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-coprime-triples-20';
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
const GROUP = [GRN, VIO, AMB, '#3c83f6'];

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

// ---------- the dot row (shared figure) ----------
type Cut = [number, number]; // [gap k (1-based), start frame]
const GAP = (x0: number, dx: number, k: number) => x0 + dx * (k - 0.5);

const DotRow: React.FC<{
  n: number; x0: number; dx: number; y: number; r?: number; cuts?: Cut[]; sizesAt?: number; dotsAt?: number;
  flash?: number; end?: number; sizeFs?: number; op?: number; tints?: boolean; gapTicks?: number; scaleOut?: number;
}> = ({ n, x0, dx, y, r = 20, cuts = [], sizesAt = INF, dotsAt = -1000, flash, end = INF, sizeFs = 56, op = 1, tints = true, gapTicks = -1000 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const active = cuts.filter((c) => f >= c[1]).map((c) => c[0]).sort((a, b) => a - b);
  const bounds = [0, ...active, n];
  const groups = range(bounds.length - 1).map((i) => [bounds[i], bounds[i + 1]] as [number, number]);
  const dotX = (i: number) => x0 + dx * i; // i 0-based
  const barH = r * 6;
  const barW = Math.max(6, Math.round(r * 0.4));
  return (
    <Svg>
      <g opacity={op * (1 - ease(f, end - 8, 8))}>
        {tints && active.length > 0 &&
          groups.map(([a, b], gi) => (
            <g key={gi}>
              <rect x={dotX(a) - r * 1.5} y={y - r * 2} width={dotX(b - 1) - dotX(a) + r * 3} height={r * 4} rx={r * 2} fill={GROUP[gi % 4]} opacity={0.15} />
              <text x={(dotX(a) + dotX(b - 1)) / 2} y={y + r * 2 + sizeFs * 1.05} textAnchor="middle" fontSize={sizeFs} fontWeight={900} fill={GROUP[gi % 4]} opacity={ease(f, sizesAt, 10)}>
                {b - a}
              </text>
            </g>
          ))}
        {range(n - 1).map((g) => {
          const k = g + 1;
          const gx = GAP(x0, dx, k);
          let o = ease(f, gapTicks, 10) * 0.18;
          if (flash !== undefined) {
            const s = flash + g * 3;
            const on = f >= s ? 1 : 0;
            const hot = f >= s && f < s + 9 ? 1 : 0;
            o = on * (hot ? 0.9 : 0.3);
          }
          return o > 0 ? <rect key={k} x={gx - 3} y={y - r * 1.4} width={6} height={r * 2.8} rx={3} fill={VIO} opacity={o} /> : null;
        })}
        {range(n).map((i) => {
          const s = dotsAt < -100 ? 1 : pop(f, dotsAt + i * 1.5);
          return <circle key={i} cx={dotX(i)} cy={y} r={r * Math.max(0, s)} fill="#333" opacity={0.85} />;
        })}
        {cuts.map(([k, st]) => {
          const p = ease(f, st, 10);
          if (p <= 0) return null;
          const gx = GAP(x0, dx, k);
          return <rect key={k} x={gx - barW / 2} y={y - barH / 2 - (1 - p) * 90} width={barW} height={barH} rx={barW / 2} fill={VIO} opacity={p} />;
        })}
      </g>
    </Svg>
  );
};

const ROW20 = { n: 20, x0: 222, dx: 78, y: 380 };
const gaps20 = (k: number) => GAP(222, 78, k);

// ---------- question card ----------
type Marks = Partial<Record<'ordered' | 'positive' | 'sum' | 'nocf', number>>;
const QCard: React.FC<{ y?: number; w?: number; fs?: number; start: number; marks?: Marks }> = ({ y = 130, w = 1600, fs = 54, start, marks = {} }) => {
  const f = useCurrentFrame();
  const m = (k: keyof Marks) => marks[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: w, boxSizing: 'border-box', padding: '22px 44px', background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: fs, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start) }}>
      <div>How many <Mark on={m('ordered')}>ordered</Mark> triples <Tex tex="(x, y, z)" size={fs} /></div>
      <div>of <Mark on={m('positive')}>positive</Mark> integers <Mark on={m('sum')}>add up to 20</Mark>,</div>
      <div>and have <Mark on={m('nocf')}>no common factor greater than 1</Mark>?</div>
    </div>
  );
};

const CHOICES = ['132', '135', '138', '168', '171'];
const Chs: React.FC<{ y: number; start: number; hl?: [number, number, number][]; green?: number; greenAt?: number; x?: number; end?: number }> = ({ y, start, hl = [], green = -1, greenAt = INF, x = 160, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 8, 8) }}>
      {CHOICES.map((c, i) => {
        const on = hl.some(([j, a, b]) => j === i && f >= a && f < b);
        const g = i === green && f >= greenAt;
        const col = g ? OK : on ? GRN : C.line;
        return (
          <div key={i} style={{ ...fadeUp(f, start, 10), background: g ? OK : '#fff', color: g ? '#fff' : C.ink, border: `5px solid ${col}`, borderRadius: 18, padding: '10px 26px', fontSize: 50, fontWeight: 800, boxShadow: on || g ? `0 0 0 6px ${col}33` : '0 4px 14px rgba(30,40,80,0.07)', transform: g ? `scale(${1 + 0.06 * pop(f, greenAt)})` : undefined }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const AllBox: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <Box x={60} y={125} w={500} h={84} start={start} end={end} color={GRN} fill="#fff">
    <span style={{ fontSize: 48, fontWeight: 900 }}>all triples: <span style={{ color: GRN }}>171</span></span>
  </Box>
);

// ====================== SCENES ======================
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const l2 = at(s, 1);
  return (
    <>
      <Tx x={960} y={120} tex="x + y + z = 20" size={104} from={0} />
      <Tx x={960} y={250} tex="3 + 6 + 11 = 20" size={64} color={C.muted} from={0} />
      <DotRow {...ROW20} cuts={[[3, -10], [9, -10]]} sizesAt={-10} />
      <Box x={230} y={520} w={640} h={180} start={l2} color={RED}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>share a factor <span style={{ color: RED, fontSize: 80 }}>?</span></div>
      </Box>
      <Box x={1050} y={520} w={640} h={180} start={l2 + 8} color={OK}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>share NO factor <span style={{ color: OK, fontSize: 80 }}>?</span></div>
      </Box>
      <div style={{ position: 'absolute', left: 960, top: 725, transform: `translateX(-50%) scale(${f >= l2 + 20 ? pop(f, l2 + 20) * (1 + 0.04 * Math.sin((f - l2) / 5)) : 0})`, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 54, fontWeight: 900 }}>Guess now!</div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a = at(s, 3);
  const b = at(s, 4);
  const L = (i: number, t: number) => at(s, i, t);
  return (
    <>
      <DotRow {...ROW20} cuts={[[3, -10], [9, -10]]} sizesAt={-10} op={0.5} end={8} />
      <QCard start={0} marks={{}} />
      <Chs y={470} start={a} hl={[[0, L(3, 0.1), L(3, 0.33)], [1, L(3, 0.33), L(3, 0.6)], [2, L(3, 0.6), L(3, 1)], [3, L(4, 0.05), L(4, 0.45)], [4, L(4, 0.5), L(4, 1)]]} />
      {f < 0 && null}
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const i0 = at(s, 0), i1 = at(s, 1), i2 = at(s, 2);
  return (
    <>
      <QCard start={-20} marks={{ ordered: i0 + 5, nocf: i1 + 5, positive: i2 + 20, sum: i2 + 40 }} />
      {/* L1: ordered */}
      <Win from={i0} to={i1}>
        <Tx x={600} y={470} tex="(1, 2, 17)" size={84} from={i0 + 5} />
        <Tx x={960} y={470} tex="\neq" size={96} from={i0 + 25} color={RED} />
        <Tx x={1320} y={470} tex="(2, 1, 17)" size={84} from={i0 + 40} />
        <Chip x={960} y={620} start={i0 + 55} color={VIO} size={56}>ordered: order matters</Chip>
      </Win>
      {/* L2: (4,6,10) */}
      <Win from={i1} to={i2}>
        <Tx x={620} y={470} tex="(" size={110} from={i1 + 4} />
        {[[760, '4'], [960, '6'], [1180, '10']].map(([x, t], k) => (
          <div key={t as string}>
            <Tx x={x as number} y={470} tex={t as string} size={96} from={i1 + 8 + k * 6} />
            <Lb x={x as number} y={600} size={56} color={RED} from={i1 + 30 + k * 10}>÷2</Lb>
          </div>
        ))}
        <Tx x={1330} y={470} tex=")" size={110} from={i1 + 4} />
        <CrossMark x={1520} y={525} start={i1 + 60} />
      </Win>
      {/* L3: (3,6,11) */}
      <Win from={i2}>
        <Tx x={620} y={470} tex="(" size={110} from={i2 + 4} />
        {[[760, '3'], [960, '6'], [1180, '11']].map(([x, t], k) => (
          <Tx key={t as string} x={x as number} y={470} tex={t as string} size={96} from={i2 + 8 + k * 6} />
        ))}
        <Tx x={1330} y={470} tex=")" size={110} from={i2 + 4} />
        <Svg>
          <path d={`M 750 595 L 750 615 L 970 615 L 970 595`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" opacity={ease(useCurrentFrame(), i2 + 30, 12)} />
        </Svg>
        <Lb x={860} y={632} size={56} color={VIO} from={i2 + 36}>÷3</Lb>
        <Lb x={1180} y={620} size={52} color={RED} from={i2 + 70}>÷3? no</Lb>
        <CheckMark x={1520} y={525} start={i2 + 100} />
        <Tx x={960} y={730} tex="3 + 6 + 11 = 20" size={64} color={C.muted} from={i2 + 20} />
      </Win>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-20} w={1150} fs={48} />
    <Chs y={460} start={-20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Sol1All: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fl = L(1, 0.45);
  const cnt = Math.max(0, Math.min(19, Math.floor((f - fl) / 3) + 1));
  return (
    <>
      <Chip x={960} y={130} start={L(0, 0.1)} color={VIO} size={52}>Count all, remove the bad</Chip>
      <DotRow {...ROW20} dotsAt={L(1, 0.05)} flash={fl} cuts={[[3, L(2, 0.35)], [9, L(2, 0.6)]]} sizesAt={L(2, 0.8)} />
      {f >= fl && f < L(2) && (
        <Lb x={960} y={250} size={60} color={VIO}>{cnt} gaps</Lb>
      )}
      <Lb x={960} y={600} size={60} color={C.ink} from={L(2, 0.8)} to={L(3)}>each group has at least 1 dot</Lb>
      <Tx x={800} y={570} tex="19" size={110} from={L(3, 0.1)} to={L(4)} />
      <Tx x={960} y={570} tex="\times" size={110} from={L(3, 0.3)} to={L(4)} />
      <Tx x={1120} y={570} tex="18" size={110} from={L(3, 0.45)} to={L(4)} />
      <Lb x={800} y={705} size={48} color={C.muted} from={L(3, 0.15)} to={L(4)}>1st divider</Lb>
      <Lb x={1120} y={705} size={48} color={C.muted} from={L(3, 0.5)} to={L(4)}>2nd divider</Lb>
      <Tx x={960} y={545} tex={T`\dfrac{19 \times 18}{2} = 171`} size={96} from={L(4, 0.1)} />
      <Lb x={960} y={775} size={48} color={C.muted} from={L(4, 0.1)}>the order of the dividers doesn't matter</Lb>
      <AllBox start={L(4, 0.55)} />
    </>
  );
};

const BadCards: React.FC<{ hlEven?: boolean; hlFive?: boolean; evenCount?: number; fiveCount?: number; from?: number; end?: number; evenDim?: number; fiveDim?: number; y?: number }> = ({ hlEven, hlFive, evenCount = INF, fiveCount = INF, from = -20, end = INF, evenDim = 1, fiveDim = 1, y = 215 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={300} y={y} w={620} h={125} start={from} end={end} color={RED} glow={hlEven} op={evenDim}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>all even</span>
        {f >= evenCount && <span style={{ fontSize: 70, fontWeight: 900, color: RED, marginLeft: 40, transform: `scale(${pop(f, evenCount)})`, display: 'inline-block' }}>36</span>}
      </Box>
      <Box x={1000} y={y} w={620} h={125} start={from} end={end} color={RED} glow={hlFive} op={fiveDim}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>all multiples of 5</span>
        {f >= fiveCount && <span style={{ fontSize: 70, fontWeight: 900, color: RED, marginLeft: 30, transform: `scale(${pop(f, fiveCount)})`, display: 'inline-block' }}>3</span>}
      </Box>
    </>
  );
};

const Sol1Why: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const ring = (start: number) => ({ border: `6px solid ${RED}`, borderRadius: '50%', padding: '0 22px', opacity: ease(f, start, 8), borderColor: f >= start ? RED : 'transparent' });
  return (
    <>
      <AllBox start={-20} />
      <Tx x={960} y={215} tex="d \mid x,\;\; d \mid y,\;\; d \mid z" size={84} from={L(0, 0.35)} />
      <Tx x={960} y={330} tex={T`\Rightarrow\;\; d \mid x + y + z = 20`} size={84} from={L(1, 0.2)} />
      <Win from={L(2, 0.05)}>
        <div style={{ position: 'absolute', left: 960, top: 440, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: 84 }}>
          <Tex tex="20 =" size={84} />
          <span style={{ ...ring(L(2, 0.5)), display: 'inline-block', lineHeight: 1.3 }}><Tex tex="2" size={84} /></span>
          <Tex tex={T`\times`} size={84} />
          <span style={{ display: 'inline-block', padding: '0 28px' }}><Tex tex="2" size={84} /></span>
          <Tex tex={T`\times`} size={84} />
          <span style={{ ...ring(L(2, 0.62)), display: 'inline-block', lineHeight: 1.3 }}><Tex tex="5" size={84} /></span>
        </div>
      </Win>
      <BadCards from={L(2, 0.72)} y={640} />
    </>
  );
};

const Sol1Even: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <AllBox start={-20} />
      <BadCards hlEven evenDim={1} fiveDim={0.35} evenCount={L(2, 0.8)} />
      <Tx x={960} y={385} tex={T`\dfrac{x}{2} + \dfrac{y}{2} + \dfrac{z}{2} = 10`} size={76} from={L(1, 0.25)} to={L(2)} />
      <DotRow n={10} x0={400} dx={124} y={430} r={24} dotsAt={L(2, 0.05)} gapTicks={L(2, 0.1)} cuts={[[2, L(3, 0.2)], [6, L(3, 0.3)]]} sizesAt={L(3, 0.35)} sizeFs={52} />
      <Tx x={960} y={545} tex={T`\dfrac{9 \times 8}{2} = 36`} size={72} from={L(2, 0.5)} />
      <Lb x={960} y={765} size={48} color={C.ink} from={L(3, 0.55)} w={1500}><span style={{ color: RED }}>(4, 8, 8)</span>: multiples of 4, already in the 36</Lb>
    </>
  );
};

const Sol1Five: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <AllBox start={-20} />
      <BadCards hlFive fiveDim={1} evenDim={0.35} evenCount={-20} fiveCount={L(2, 0.5)} />
      <Tx x={960} y={380} tex={T`\div 5 \;\Rightarrow\; \text{sum} = 4`} size={84} from={L(1, 0.2)} to={L(2)} />
      <DotRow n={4} x0={750} dx={140} y={440} r={24} dotsAt={L(2, 0.05)} gapTicks={L(2, 0.1)} cuts={[[1, L(2, 0.5)], [2, L(2, 0.55)]]} sizesAt={INF} />
      <Tx x={960} y={535} tex={T`\dfrac{3 \times 2}{2} = 3`} size={76} from={L(2, 0.3)} />
      <Tx x={960} y={745} tex="(5, 5, 10),\; (5, 10, 5),\; (10, 5, 5)" size={64} from={L(2, 0.7)} />
    </>
  );
};

const Sol1Both: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const cy = 520, r = 200, lx = 840, rx = 1080;
  return (
    <>
      <AllBox start={-20} />
      <Win from={-20}>
        <Svg>
          <circle cx={lx} cy={cy} r={r} fill={RED} opacity={0.14} stroke={RED} strokeWidth={6} />
          <circle cx={rx} cy={cy} r={r} fill={RED} opacity={0.14} stroke={RED} strokeWidth={6} />
        </Svg>
        <Lb x={740} y={470} size={48} w={220}>all even</Lb>
        <Lb x={1180} y={445} size={48} w={220}>all multiples of 5</Lb>
      </Win>
      <Lb x={960} y={245} size={52} color={VIO} from={L(0, 0.35)} to={L(1, 0.1)}>multiples of 10</Lb>
      <Svg>
        <path d={`M 960 310 L 960 ${cy - 40}`} stroke={VIO} strokeWidth={5} fill="none" opacity={ease(useCurrentFrame(), L(0, 0.4), 10) * (1 - ease(useCurrentFrame(), L(1, 0.1), 8))} />
      </Svg>
      <Lb x={960} y={245} size={52} color={OK} from={L(1, 0.5)}>nothing removed twice</Lb>
      <Lb x={960} y={cy - 50} size={90} color={OK} weight={900} from={L(1, 0.55)}>0</Lb>
      <Tx x={960} y={745} tex="10 + 10 + 10 = 30 > 20" size={72} from={L(1, 0.05)} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const g = L(2, 0.3);
  return (
    <>
      <Win to={L(2, 0.05)}>
        <Tx x={960} y={215} tex={T`171 - 36 - 3`} size={110} from={L(0, 0.05)} />
        <Tx x={960} y={360} tex="= 132" size={130} color={OK} from={L(0, 0.8)} />
      </Win>
      <Chime start={L(0, 1)} />
      <Win from={L(1, 0.02)} to={L(2, 0.05)}>
        <Chs y={560} start={L(1, 0.02)} green={0} greenAt={L(1, 0.4)} />
      </Win>
      <Win from={L(2, 0.05)}>
        <div style={{ position: 'absolute', left: 280, top: 250, width: 560, height: 360, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <div style={{ fontSize: 52, fontWeight: 900 }}>share a factor</div>
          <div style={{ fontSize: 130, fontWeight: 900, color: RED, lineHeight: 1.05, opacity: ease(f, L(2, 0.3), 8) }}>39</div>
          <div style={{ fontSize: 50, fontWeight: 700, color: C.muted, opacity: ease(f, L(2, 0.35), 8) }}>(36 + 3)</div>
        </div>
        <div style={{ position: 'absolute', left: 1000, top: 250, width: 620, height: 360, boxSizing: 'border-box', background: '#fff', border: `8px solid ${OK}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, transform: `scale(${1 + 0.07 * ease(f, g + 30, 14)})`, boxShadow: `0 0 0 10px ${OK}33` }}>
          <div style={{ fontSize: 52, fontWeight: 900 }}>share NO factor</div>
          <div style={{ fontSize: 150, fontWeight: 900, color: OK, lineHeight: 1.05, opacity: ease(f, g + 20, 8) }}>132</div>
        </div>
      </Win>
    </>
  );
};

// ---------- Solution 2: buckets ----------
const BK = ['1', '2', '4', '5', '10', '20'];
const bx = (i: number) => 165 + 270 * i;
const BY = 480, BW = 240, BH = 320;
const Buckets: React.FC<{ start: number; greyAt?: number; children?: React.ReactNode }> = ({ start, greyAt = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      {BK.map((k, i) => {
        const grey = i >= 4 && f >= greyAt;
        const col = grey ? GREY : GROUP[i % 4];
        return (
          <div key={k} style={{ position: 'absolute', left: bx(i), top: BY, width: BW, height: BH, boxSizing: 'border-box', border: `6px solid ${col}`, borderTop: `6px solid ${col}`, borderRadius: '10px 10px 36px 36px', background: grey ? '#eceef3' : '#fff', opacity: ease(f, start + i * 3, 10), transform: `translateY(${(1 - ease(f, start + i * 3, 12)) * 30}px)` }}>
            <div style={{ textAlign: 'center', fontSize: 76, fontWeight: 900, color: col, lineHeight: 1.1, marginTop: 6 }}>{k}</div>
          </div>
        );
      })}
      {children}
    </>
  );
};
const Count: React.FC<{ i: number; start: number; v: string; color?: string; size?: number; y?: number; end?: number }> = ({ i, start, v, color = C.ink, size = 110, y = 620, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: bx(i), top: y, width: BW, textAlign: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 6, 6) }}>{v}</div>;
};

const Sol2Buckets: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Box x={660} y={125} w={600} h={110} start={L(0, 0.1)} color={VIO}>
        <span style={{ fontSize: 66, fontWeight: 900 }}>171 triples</span>
      </Box>
      <Tx x={960} y={285} tex={T`\gcd(x, y, z) \mid 20`} size={84} from={L(1, 0.3)} />
      <Buckets start={L(2, 0.3)} greyAt={L(3, 0.35)} />
      <Count i={4} start={L(3, 0.4)} v="0" color={GREY} y={585} />
      <Count i={5} start={L(3, 0.45)} v="0" color={GREY} y={585} />
      <Lb x={bx(4) + BW / 2} y={725} size={46} color={GREY} from={L(3, 0.5)}>sum ≥ 30</Lb>
      <Lb x={bx(5) + BW / 2} y={725} size={46} color={GREY} from={L(3, 0.5)}>sum ≥ 30</Lb>
      {f < 0 && null}
    </>
  );
};

const Sol2Fill: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const arrow = ease(f, L(4, 0.2), 20);
  const ax0 = bx(1) + BW / 2, ax1 = bx(2) + BW / 2;
  return (
    <>
      <Buckets start={-30} greyAt={-30} />
      <Count i={4} start={-30} v="0" color={GREY} y={585} />
      <Count i={5} start={-30} v="0" color={GREY} y={585} />
      <Count i={0} start={-30} v="?" color={C.muted} />
      {/* bucket 5 */}
      <Win from={L(0, 0.05)} to={L(1, 0.02)}>
        <Tx x={960} y={160} tex={T`\div 5 \;\Rightarrow\; \text{sum} = 4`} size={80} from={L(0, 0.1)} />
        <Tx x={960} y={290} tex="(1, 1, 2)" size={80} from={L(0, 0.45)} />
        <Lb x={960} y={408} size={48} color={C.muted} from={L(0, 0.5)}>in any order</Lb>
      </Win>
      <Count i={3} start={L(0, 0.85)} v="3" />
      {/* bucket 4 */}
      <Win from={L(1, 0.05)} to={L(3, 0.02)}>
        <Tx x={960} y={160} tex={T`\div 4 \;\Rightarrow\; \text{sum} = 5`} size={80} from={L(1, 0.1)} />
        <Tx x={960} y={290} tex="(1, 1, 3),\;\; (1, 2, 2)" size={80} from={L(2, 0.15)} />
        <Lb x={960} y={408} size={48} color={C.muted} from={L(2, 0.5)}>in any order</Lb>
      </Win>
      <Count i={2} start={L(2, 0.9)} v="6" />
      {/* bucket 2 */}
      <Win from={L(3, 0.05)} to={L(4, 0.02)}>
        <Tx x={960} y={160} tex={T`\div 2 \;\Rightarrow\; \text{sum} = 10`} size={80} from={L(3, 0.1)} />
        <Tx x={960} y={290} tex="36" size={96} from={L(3, 0.5)} color={C.ink} />
      </Win>
      <Count i={1} start={L(3, 0.8)} v="36" end={L(4, 0.6)} />
      {/* L5: 6 move from bucket 2 to bucket 4 */}
      <Win from={L(4, 0.05)}>
        <Svg>
          <path d={`M ${ax0} ${BY - 14} Q ${(ax0 + ax1) / 2} ${BY - 150} ${ax1} ${BY - 14}`} stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - arrow)} />
          <path d={`M ${ax1 - 22} ${BY - 40} L ${ax1} ${BY - 12} L ${ax1 + 26} ${BY - 38}`} stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.95 ? 1 : 0} />
        </Svg>
        <Lb x={960} y={240} size={56} color={AMB} from={L(4, 0.15)}>÷2 again → sum = 5 → the same 6</Lb>
        <Chip x={ax0 + 120} y={BY - 118 - 24} start={L(4, 0.25)} end={L(4, 0.75)} color={AMB} size={50}>6</Chip>
      </Win>
      <Win from={L(4, 0.6)}>
        <div style={{ position: 'absolute', left: bx(1), top: 598, width: BW, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1 }}>36 − 6</div>
        <div style={{ position: 'absolute', left: bx(1), top: 680, width: BW, textAlign: 'center', fontSize: 88, fontWeight: 900, lineHeight: 1, color: C.ink }}>= 30</div>
      </Win>
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Buckets start={-30} greyAt={-30} />
      <Count i={4} start={-30} v="0" color={GREY} y={585} />
      <Count i={5} start={-30} v="0" color={GREY} y={585} />
      <Count i={3} start={-30} v="3" />
      <Count i={2} start={-30} v="6" />
      <Count i={1} start={-30} v="30" />
      <Count i={0} start={-30} v="?" color={C.muted} end={L(1, 0.5)} />
      <Count i={0} start={L(1, 0.5)} v="132" color={OK} size={92} />
      <Win from={L(0, 0.2)} to={L(2, 0.05)}>
        <Tx x={960} y={170} tex={T`171 - 30 - 6 - 3`} size={100} from={L(0, 0.25)} />
        <Tx x={960} y={310} tex="= 132" size={110} color={OK} from={L(1, 0.2)} />
      </Win>
      <Chime start={L(1, 0.9)} />
      <Lb x={960} y={170} size={54} from={L(2, 0.2)} color={VIO}>every triple lands in exactly one bucket</Lb>
      <Tx x={960} y={290} tex="132 + 30 + 6 + 3 + 0 + 0 = 171" size={84} from={L(2, 0.45)} />
    </>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ y: number; start: number; letter: string; tex: string; tag: string; good?: boolean }> = ({ y, start, letter, tex, tag, good }) => {
  const col = good ? OK : RED;
  return (
    <Box x={160} y={y} w={1600} h={112} start={start} color={col} fill={good ? '#effaf3' : '#fff'}>
      <div style={{ position: 'absolute', left: 28, fontSize: 56, fontWeight: 900, color: col }}>{letter}</div>
      <div style={{ position: 'absolute', left: 120 }}><Tex tex={tex} size={64} /></div>
      <div style={{ position: 'absolute', right: 34, fontSize: 48, fontWeight: 800, color: col }}>{tag}</div>
    </Box>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TrapRow y={125} start={-20} letter="A" tex="171 - 36 - 3 = 132" tag="correct" good />
      <TrapRow y={251} start={L(0, 0.1)} letter="B" tex="171 - 36 = 135" tag="only the evens removed" />
      <TrapRow y={377} start={L(1, 0.1)} letter="C" tex="171 - 36 + 3 = 138" tag="3 added back" />
      <Lb x={960} y={765} size={48} color={VIO} from={L(2, 0.1)} to={L(3)} w={1700}>add back only when something was removed twice (here: 0)</Lb>
      <TrapRow y={503} start={L(3, 0.1)} letter="D" tex="171 - 3 = 168" tag="only the 5s removed" />
      <TrapRow y={629} start={L(4, 0.1)} letter="E" tex="171" tag="no condition used" />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Tx x={960} y={230} tex="x + y + z = 18" size={130} from={at(s, 0, 0.5)} />
    <Chip x={960} y={440} start={at(s, 1, 0.1)} color={VIO} size={64}>no common factor &gt; 1</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Tx x={620} y={230} tex="x + y + z = 18" size={110} from={-20} />
    <Chip x={620} y={420} start={-20} color={VIO} size={56}>no common factor &gt; 1</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const out = L(4, 0.02);
  const cy = 320, r = 160, lx = 840, rx = 1080;
  const flash = (t0: number) => (f >= t0 && f < t0 + 14 ? 1 : 0);
  const fl = Math.max(flash(L(4, 0.45)), flash(L(4, 0.45) + 24));
  return (
    <>
      <Win to={out}>
        <Tx x={960} y={100} tex={T`\dfrac{17 \times 16}{2} = 136`} size={56} from={L(0, 0.2)} />
        <div style={{ position: 'absolute', left: 960, top: 265, transform: 'translateX(-50%)', opacity: ease(f, L(1, 0.1), 10), display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <Tex tex="18 =" size={72} />
          <span style={{ border: `6px solid ${RED}`, borderRadius: '50%', padding: '0 20px', borderColor: f >= L(1, 0.5) ? RED : 'transparent' }}><Tex tex="2" size={72} /></span>
          <Tex tex={T`\times`} size={72} />
          <span style={{ border: `6px solid ${RED}`, borderRadius: '50%', padding: '0 20px', borderColor: f >= L(1, 0.7) ? RED : 'transparent' }}><Tex tex="3" size={72} /></span>
          <Tex tex={T`\times`} size={72} />
          <span style={{ padding: '0 26px' }}><Tex tex="3" size={72} /></span>
        </div>
        <Tx x={960} y={400} tex={T`\text{all even: sum } 9,\;\; \dfrac{8 \times 7}{2} = 28`} size={56} color={C.ink} from={L(2, 0.1)} />
        <Tx x={960} y={590} tex={T`\text{all multiples of } 3\text{: sum } 6,\;\; \dfrac{5 \times 4}{2} = 10`} size={56} from={L(3, 0.1)} />
      </Win>
      <Win from={out}>
        <Svg>
          <circle cx={lx} cy={cy} r={r} fill={RED} opacity={0.14} stroke={RED} strokeWidth={6} />
          <circle cx={rx} cy={cy} r={r} fill={RED} opacity={0.14} stroke={RED} strokeWidth={6} />
          <path d={`M ${(lx + rx) / 2} ${cy - 60} L ${(lx + rx) / 2} ${cy + 60}`} stroke={fl ? OK : 'transparent'} strokeWidth={60} opacity={0.6} strokeLinecap="round" />
        </Svg>
        <Lb x={lx - 60} y={85} size={48} color={RED}>all even</Lb>
        <Lb x={rx + 100} y={85} size={48} color={RED}>all multiples of 3</Lb>
        <Lb x={lx - 80} y={cy - 45} size={90} weight={900}>28</Lb>
        <Lb x={rx + 80} y={cy - 45} size={90} weight={900}>10</Lb>
        <Lb x={960} y={cy - 120} size={44} color={VIO} from={L(4, 0.2)}>both: multiples of 6</Lb>
        <Lb x={960} y={cy - 30} size={56} weight={900} color={VIO} from={L(4, 0.3)}>1</Lb>
        <Lb x={960} y={cy + r + 30} size={52} color={VIO} from={L(4, 0.2)}>(6, 6, 6): ÷6 → sum 3</Lb>
        <Chip x={1380} y={cy + r + 28} start={L(4, 0.82)} color={OK} size={56}>+1</Chip>
      </Win>
      <Tx x={960} y={595} tex={T`136 - 28 - 10 + 1`} size={88} color={C.ink} from={L(5, 0.05)} />
      <Tx x={960} y={710} tex="= 99" size={100} color={OK} from={L(5, 0.87)} />
      <Chime start={L(5, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Box x={200} y={200} w={1520} h={170} start={L(0, 0.1)} color={GRN}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>count all, remove each prime's group</span>
      </Box>
      <Box x={200} y={430} w={1520} h={170} start={L(1, 0.1)} color={VIO}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>removed twice? add back once</span>
      </Box>
      <SignOff start={at(s, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-all': Sol1All,
  'sol1-why': Sol1Why,
  'sol1-even': Sol1Even,
  'sol1-five': Sol1Five,
  'sol1-both': Sol1Both,
  'sol1-answer': Sol1Answer,
  'sol2-buckets': Sol2Buckets,
  'sol2-fill': Sol2Fill,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 20-dot row cut 3 | 6 | 11, no answer, no choices.
export const Thumb: React.FC = () => {
  const dx = 31, r = 11, x0 = 20;
  const dotX = (i: number) => x0 + dx * i;
  const groups: [number, number][] = [[0, 3], [3, 9], [9, 20]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Share', <span key="n" style={{ color: RED }}>or Not?</span>]}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Tex tex="x + y + z = 20" size={68} />
        <svg viewBox="0 0 640 300" style={{ width: '100%' }}>
          {groups.map(([a, b], gi) => (
            <g key={gi}>
              <rect x={dotX(a) - 18} y={42} width={dotX(b - 1) - dotX(a) + 36} height={76} rx={38} fill={GROUP[gi]} opacity={0.2} />
              <text x={(dotX(a) + dotX(b - 1)) / 2} y={235} textAnchor="middle" fontSize={110} fontWeight={900} fill={GROUP[gi]}>{b - a}</text>
            </g>
          ))}
          {range(20).map((i) => <circle key={i} cx={dotX(i)} cy={80} r={r} fill="#333" opacity={0.85} />)}
          {[3, 9].map((k) => <rect key={k} x={dotX(k - 1) + dx / 2 - 5} y={14} width={10} height={132} rx={5} fill={VIO} />)}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
