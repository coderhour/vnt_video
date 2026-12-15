import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-squeezed-between-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const tg = (t: string) => T`\textcolor{#0cc281}{${t}}`;
const tv = (t: string) => T`\textcolor{#7b61ff}{${t}}`;
const tr = (t: string) => T`\textcolor{#ef4343}{${t}}`;
const ta = (t: string) => T`\textcolor{#f59f0a}{${t}}`;

// ---------- building blocks ----------
/** One maths row: fades up at `s`, gone at `e`; optional box. */
const Rw: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; size?: number; color?: string; box?: string }> = ({ x, y, s, e = INF, tex, size = 58, color = C.ink, box }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, s, 8) * (1 - ease(f, e - 7, 7)), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`,
      ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '4px 26px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span>{children}</span>
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; size?: number; fill?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, w, size = 48, fill = '#fff', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${pop(f, start)})`, transformOrigin: '0 0', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: fill, color, border: `5px solid ${color}`, borderRadius: 24, padding: '6px 14px', fontSize: size, lineHeight: 1.15, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

/** Magnifying glass centred on (cx, cy). */
const Magnifier: React.FC<{ cx: number; cy: number; s?: number; o?: number }> = ({ cx, cy, s = 1, o = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <line x1={34} y1={34} x2={92} y2={92} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <circle r={50} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={13} />
    </g>
  </svg>
);

// the expression N (amber N), phases colour parts of it
const nExpr = (ph: 'plain' | 'three' | 'b' = 'plain') =>
  ph === 'three' ? T`${ta('N')}=${tv(T`n^4+2n^3+2n^2`)}+81` : T`${ta('N')}=n^4+2n^3+2n^2+81`;
const NTop: React.FC<{ s?: number; e?: number; ph?: 'plain' | 'three'; ph2?: number; size?: number }> = ({ s = 0, e = INF, ph = 'plain', ph2 = INF, size = 60 }) => {
  const f = useCurrentFrame();
  return <Rw x={120} y={125} s={s} e={e} tex={nExpr(f >= ph2 ? 'plain' : ph)} size={size} />;
};

// ---------- the square ladder ----------
type Rung = { y: number; tex: string; s: number; color?: string; glow?: number };
const Ladder: React.FC<{
  x?: number; top?: number; bot?: number; start: number; end?: number; rungs: Rung[];
  dot?: { pts: [number, number][]; s: number };
  band?: { y1: number; y2: number; s: number; tex?: string; color?: string };
  brace?: { y1: number; y2: number; s: number; e?: number; lines?: string[] };
}> = ({ x = 1520, top = 190, bot = 800, start, end = INF, rungs, dot, band, brace }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const op = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const dy = dot ? interpolate(f, dot.pts.map((p) => p[0]), dot.pts.map((p) => p[1]), clamp) : 0;
  const bandOp = band ? ease(f, band.s, 12) : 0;
  const braceOp = brace ? ease(f, brace.s, 10) * (1 - ease(f, (brace.e ?? INF) - 7, 7)) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x} y1={top} x2={x} y2={bot} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        {band && <rect x={x - 62} y={Math.min(band.y1, band.y2)} width={124} height={Math.abs(band.y2 - band.y1)} fill={band.color ?? 'rgba(123,97,255,0.16)'} opacity={bandOp} />}
        {rungs.map((r, i) => {
          if (f < r.s) return null;
          const g = r.glow !== undefined ? ease(f, r.glow, 10) : 0;
          return <line key={i} x1={x - 62} y1={r.y} x2={x + 62} y2={r.y} stroke={r.color ?? VIO} strokeWidth={9 + g * 6} strokeLinecap="round" opacity={ease(f, r.s, 8)} />;
        })}
        {brace && (
          <path d={`M ${x + 78} ${brace.y1} L ${x + 94} ${brace.y1} L ${x + 94} ${brace.y2} L ${x + 78} ${brace.y2}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={braceOp} />
        )}
        {dot && f >= dot.s && <circle cx={x} cy={dy} r={24} fill={AMB} stroke="#fff" strokeWidth={5} opacity={ease(f, dot.s, 8)} />}
      </svg>
      {rungs.map((r, i) => (f < r.s ? null : (
        <div key={i} style={{ position: 'absolute', left: x - 82 - 260, top: r.y - 36, width: 260, textAlign: 'right', whiteSpace: 'nowrap', opacity: ease(f, r.s, 8) }}>
          <Tex tex={r.tex} size={50} color={r.color ?? VIO} />
        </div>
      )))}
      {band?.tex && (
        <div style={{ position: 'absolute', left: x + 78, top: (band.y1 + band.y2) / 2 - 56, whiteSpace: 'nowrap', opacity: bandOp }}>
          <Tex tex={band.tex} size={50} color={VIO} />
        </div>
      )}
      {brace?.lines && (
        <div style={{ position: 'absolute', left: x + 108, top: (brace.y1 + brace.y2) / 2 - 56, whiteSpace: 'nowrap', opacity: braceOp, lineHeight: 1.15 }}>
          {brace.lines.map((l, i) => <div key={i}><Tex tex={l} size={50} color={GRN} /></div>)}
        </div>
      )}
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; variant?: boolean; pieces?: number[]; text2?: number; markAt?: number[]; choices?: (i: number) => number; showAll?: boolean }> = ({
  x = 60, y = 150, w = 1240, variant = false, pieces = [0, 0, 0, 0], text2 = 0, markAt = [0, 0], choices, showAll = true,
}) => {
  const f = useCurrentFrame();
  const parts = [T`n^4`, T`+2n^3`, T`+2n^2`, variant ? T`+${tv('25')}` : T`+81`];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: choices ? 580 : 440, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 38, fontWeight: 800 }}>{variant ? 'Your turn' : 'AMC 10-style'}</div>
      <div style={{ position: 'absolute', left: 40, top: 100, fontSize: 50, fontWeight: 700, ...(showAll ? {} : fadeUp(f, text2 ? 0 : 0, 10)) }}>For which positive integers n is</div>
      <div style={{ position: 'absolute', left: 40, top: 168, display: 'flex', whiteSpace: 'nowrap' }}>
        {parts.map((p, i) => (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, pieces[i], 8), transform: `translateY(${(1 - ease(f, pieces[i], 10)) * 14}px)` }}>
            <Tex tex={p} size={76} />
          </span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 40, top: 280, fontSize: 50, fontWeight: 700, whiteSpace: 'nowrap', opacity: ease(f, text2, 10) }}>
        a <Mark on={markAt[0]}>perfect square</Mark>? <Mark on={markAt[1]}>Add up all such n.</Mark>
      </div>
      {choices && (
        <div style={{ position: 'absolute', left: 40, top: 400, display: 'flex', gap: 22 }}>
          {['2', '8', '10', '16', '18'].map((c, i) => (
            <div key={i} style={{ ...fadeUp(f, choices(i), 10), background: C.bg, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800 }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const mx = interpolate(f, [L1, L1 + 80], [900, 480], clamp);
  const my = interpolate(f, [L1, L1 + 80], [570, 760], clamp);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
        <Tex tex={T`n^4+2n^3+2n^2+81=${tv(T`\square`)}^2`} size={104} />
      </div>
      <Chip x={960} y={470} center start={at(scene, 0, 0.55)} color={RED} size={76}>n = 8?</Chip>
      <Label x={960} y={600} start={at(scene, 0, 0.8)} size={60} color={RED} weight={900}>✗ not the whole story</Label>
      <Chip x={480} y={745} center start={L1 + 6} color={MET} soft size={64}>n = ?</Chip>
      <Magnifier cx={mx} cy={my} s={1.3} o={ease(f, L1, 8)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  return (
    <QCard x={160} y={140} w={1600} pieces={[0, 0, 0, 0]} text2={0}
      markAt={[at(scene, 3, 0.25), at(scene, 3, 0.7)]} choices={() => 0} />
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <NTop s={4} />
      <Rw x={120} y={280} s={at(scene, 0, 0.45)} tex={T`${ta('N')}=(\text{whole number})^2`} size={64} />
      <Chip x={120} y={460} start={L1} color={VIO} size={64}>Σ n = ?</Chip>
      <Rw x={120} y={600} s={at(scene, 1, 0.35)} tex={T`n_1+n_2+\cdots=\;?`} size={64} />
      <Label x={120} y={720} start={at(scene, 1, 0.6)} center={false} size={50} color={MET}>maybe more than one n!</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} pieces={[0, 0, 0, 0]} markAt={[0, 0]} text2={0} choices={() => 0} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

const SolRewrite: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  return (
    <>
      <NTop s={0} ph="three" ph2={L2} />
      <Rw x={120} y={250} s={L1 + 4} tex={T`(n^2+n)(n^2+n)`} size={58} />
      <Rw x={120} y={345} s={at(scene, 1, 0.5)} tex={T`(n^2+n)^2=n^4+2n^3+n^2`} size={58} />
      <Rw x={120} y={455} s={L2 + 6} tex={T`2n^2=${tv('n^2')}+${tg('n^2')}`} size={58} />
      <Rw x={120} y={565} s={L3 + 4} tex={T`${ta('N')}=(n^2+n)^2+${tg('n^2')}+81`} size={62} box={GRN} />
      <Rw x={120} y={705} s={L4 + 4} tex={T`n=3:\;12^2+9+81=144+90=234`} size={56} />
      <Label x={1380} y={715} start={at(scene, 4, 0.8)} size={80} color={OK} weight={900}>✓</Label>
    </>
  );
};

const SolSqueeze: SceneComponent = ({ scene }) => {
  const L0 = 0, L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <NTop s={0} />
      <Rw x={120} y={245} s={L0 + 6} tex={T`b=n^2+n`} size={58} />
      <Rw x={120} y={340} s={L0 + 22} tex={T`${ta('N')}=b^2+${tg('(n^2+81)')}`} size={58} />
      <Rw x={120} y={455} s={L2 + 4} tex={T`(b+1)^2=b^2+2b+1`} size={58} />
      <Tag x={120} y={545} start={at(scene, 2, 0.55)} color={VIO} size={48}>no square in here</Tag>
      <Rw x={120} y={655} s={L3 + 2} tex={T`N\text{ square}\Rightarrow N\ge(b+1)^2`} size={54} />
      <Rw x={120} y={745} s={at(scene, 3, 0.35)} tex={T`\Rightarrow\; n^2+81\ge 2b+1`} size={58} box={GRN} />
      <Ladder start={L0 + 14} rungs={[{ y: 700, tex: T`b^2`, s: L0 + 16 }, { y: 300, tex: T`(b+1)^2`, s: L1, glow: L1 }]}
        dot={{ s: L0 + 22, pts: [[0, 612], [L3 + 8, 612], [L3 + 40, 300]] }}
        band={{ y1: 700, y2: 300, s: L2, tex: T`\begin{matrix}\text{gap}\\=2b+1\end{matrix}` }}
        brace={{ y1: 700, y2: 612, s: L0 + 26, e: L3 + 6, lines: [T`\text{extra}`, T`n^2+81`] }} />
    </>
  );
};

const Race: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const cx = [120, 250, 700];
  return (
    <>
      <NTop s={0} size={54} />
      <Rw x={120} y={215} s={4} tex={T`\text{gap}=2b+1=2n^2+2n+1`} size={58} />
      <Rw x={cx[0]} y={310} s={at(scene, 0, 0.55)} tex={T`n`} size={52} color={MET} />
      <Rw x={cx[1]} y={310} s={at(scene, 0, 0.55)} tex={T`\text{extra }n^2+81`} size={52} color={GRN} />
      <Rw x={cx[2]} y={310} s={at(scene, 0, 0.7)} tex={T`\text{gap }2n^2+2n+1`} size={52} color={VIO} />
      <Rw x={cx[0]} y={390} s={L1 + 6} tex={T`8`} size={56} />
      <Rw x={cx[1]} y={390} s={L1 + 6} tex={T`145`} size={56} />
      <Rw x={cx[2]} y={390} s={at(scene, 1, 0.3)} tex={T`145`} size={56} />
      <Tag x={1250} y={387} start={at(scene, 1, 0.55)} color={AMB} size={50}>TIE</Tag>
      <Rw x={cx[0]} y={470} s={L2 + 6} tex={T`9`} size={56} />
      <Rw x={cx[1]} y={470} s={at(scene, 2, 0.25)} tex={T`162`} size={56} />
      <Rw x={cx[2]} y={470} s={at(scene, 2, 0.6)} tex={T`${tr('181')}`} size={56} />
      <Tag x={1250} y={472} start={at(scene, 2, 0.75)} color={RED} size={48}>gap wins</Tag>
      <Rw x={120} y={560} s={L3 + 4} tex={T`n^2+81\ge2n^2+2n+1`} size={56} />
      <Tag x={1250} y={552} start={at(scene, 3, 0.35)} color={GRN} size={48}>− n² on both sides</Tag>
      <Rw x={120} y={635} s={at(scene, 3, 0.55)} tex={T`81\ge n^2+2n+1`} size={56} />
      <Rw x={120} y={715} s={L4 + 6} tex={T`81\ge(n+1)^2\Rightarrow n+1\le9\Rightarrow n\le8`} size={54} box={GRN} />
      <Chip x={1500} y={725} start={at(scene, 4, 0.65)} color={AMB} size={50}>the cap: n ≤ 8</Chip>
    </>
  );
};

const SolEight: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <NTop s={0} size={54} />
      <Win to={L2}>
        <Rw x={120} y={250} s={6} tex={T`n=8:\;b=n^2+n=72`} size={58} />
        <Rw x={120} y={355} s={at(scene, 0, 0.45)} tex={T`N=73^2`} size={64} />
        <Rw x={120} y={475} s={L1 + 4} tex={T`73^2=5329`} size={64} />
        <Check x={120} y={600} start={at(scene, 1, 0.6)}>n = 8 works</Check>
      </Win>
      <Rw x={120} y={300} s={L2 + 4} tex={T`n\ge9:\;b^2<N<(b+1)^2`} size={58} />
      <Chip x={120} y={430} start={at(scene, 2, 0.6)} color={RED} size={52}>✗ never a square</Chip>
      <Ladder start={0} rungs={[{ y: 700, tex: T`b^2`, s: 4 }, { y: 300, tex: T`(b+1)^2`, s: 4 }]}
        dot={{ s: 6, pts: [[0, 612], [at(scene, 0, 0.6), 612], [at(scene, 0, 0.6) + 14, 300], [L2, 300], [L2 + 16, 520]] }} />
      <Label x={1740} y={262} start={at(scene, 0, 0.7)} end={L2} size={40} color={AMB} weight={900}>73² rung</Label>
    </>
  );
};

const SMALL: [number, string, string][] = [
  [1, '86', T`9^2<86<10^2`],
  [2, '121', T`=11^2`],
  [3, '234', T`15^2<234<16^2`],
  [4, '497', T`22^2<497<23^2`],
  [5, '1006', T`31^2<1006<32^2`],
  [6, '1881', T`43^2<1881<44^2`],
  [7, '3266', T`57^2<3266<58^2`],
];
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const rowS = [at(scene, 3, 0.5), at(scene, 4, 0.55), L5 + 2, L5 + 14, L5 + 26, L5 + 38, L5 + 50];
  const pulse = ease(f, at(scene, 5, 0.5), 8) * (1 - ease(f, at(scene, 5, 0.5) + 30, 10));
  return (
    <>
      <Win to={L3}>
        <Rw x={120} y={235} s={6} tex={T`n\le8`} size={64} />
        <Tag x={380} y={230} start={at(scene, 0, 0.35)} color={RED} size={54}>Trap!</Tag>
        <Rw x={120} y={365} s={L1 + 6} tex={T`n<8:\;${tg(T`\text{extra}`)}>${tv(T`\text{gap}`)}`} size={60} />
        <Rw x={120} y={500} s={L2 + 6} tex={T`N\text{ jumps past }(b+1)^2`} size={56} />
        <Ladder start={L1} end={L3} rungs={[{ y: 720, tex: T`b^2`, s: L1 }, { y: 560, tex: T`(b+1)^2`, s: L1 }, { y: 400, tex: T`(b+2)^2`, s: L2 }, { y: 250, tex: T`(b+3)^2`, s: L2 }]}
          dot={{ s: L1 + 6, pts: [[0, 470], [L2 + 4, 470], [L2 + 30, 400]] }}
          brace={{ y1: 720, y2: 470, s: L1 + 8, e: L2 + 4, lines: [T`\text{extra}`] }} />
      </Win>
      <Rw x={120} y={215} s={L3 - 4} tex={T`n\;\;|\;\;N\;\;|\;\;\text{between}`} size={48} color={MET} />
      {SMALL.map(([n, N, bt], i) => {
        const y = 285 + i * 78;
        const ok = n === 2;
        const col = ok ? OK : C.ink;
        const glow = n === 3 ? pulse : 0;
        return (
          <div key={n}>
            {glow > 0 && <div style={{ position: 'absolute', left: 100, top: y - 6, width: 900, height: 76, borderRadius: 18, background: 'rgba(245,159,10,0.22)', opacity: glow }} />}
            <Rw x={120} y={y} s={rowS[i]} tex={`${n}`} size={52} color={col} />
            <Rw x={230} y={y} s={rowS[i]} tex={ok ? `${tg(N)}` : N} size={52} color={col} />
            <Rw x={420} y={y} s={rowS[i]} tex={ok ? tg(bt) : bt} size={52} color={col} />
            {ok && <Rw x={880} y={y - 4} s={rowS[i] + 6} tex={tg(T`\checkmark`)} size={60} />}
          </div>
        );
      })}
      <Label x={1500} y={300} start={L4 + 4} size={44} color={OK} weight={900}>n = 2 works!</Label>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, at(scene, 0, 0.78), 8);
  const end = lineEnd(scene, 0);
  return (
    <>
      <Rw x={560} y={190} s={at(scene, 0, 0.25)} tex={T`2+8=10`} size={140} />
      <div style={{ position: 'absolute', left: 280, top: 520, display: 'flex', gap: 22 }}>
        {['2', '8', '10', '16', '18'].map((c, i) => (
          <div key={i} style={{ background: i === 2 ? `rgba(33,196,93,${0.15 + 0.85 * g})` : '#fff', color: i === 2 && g > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 28px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 36, marginRight: 12, opacity: 0.6 }}>{'ABCDE'[i]}</span>{c}
          </div>
        ))}
      </div>
      <Answer x={1560} y={300} value="C" start={end} chime={CHIME} />
    </>
  );
};

const Sol2Setup: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <Rw x={1400} y={170} s={4} tex={T`b=n^2+n`} size={52} color={MET} />
      <Rw x={120} y={150} s={4} tex={T`${ta('N')}=m^2`} size={64} />
      <Rw x={120} y={250} s={L1 + 4} tex={T`m^2-b^2=n^2+81`} size={64} />
      <Rw x={120} y={350} s={L2 + 4} tex={T`(m-b)(m+b)=n^2+81`} size={64} />
      <Tag x={120} y={455} start={at(scene, 2, 0.6)} color={VIO} size={48}>the two factors differ by 2b</Tag>
      <Rw x={120} y={585} s={L3 + 4} tex={T`m>b\Rightarrow m-b\ge1`} size={58} />
      <Rw x={120} y={680} s={at(scene, 3, 0.4)} tex={T`n^2+81\ge1\cdot(2b+1)`} size={62} box={GRN} />
      <Tag x={1000} y={685} start={at(scene, 3, 0.7)} color={AMB} size={48}>same squeeze!</Tag>
    </>
  );
};

const PAIRS3: [string, string][] = [['1\\times90', '89'], ['2\\times45', '43'], ['3\\times30', '27'], ['5\\times18', '13'], ['6\\times15', '9'], ['9\\times10', '1']];
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  return (
    <>
      <Win to={L2}>
        <Rw x={140} y={190} s={6} tex={T`n=8:\;\text{target }145,\;2b=144`} size={64} />
        <Rw x={140} y={340} s={L1 + 6} tex={T`1\times145,\;145-1=144\;${tg(T`\checkmark`)}`} size={64} />
      </Win>
      <Win from={L2} to={L3}>
        <Rw x={140} y={190} s={L2 + 4} tex={T`n=2:\;\text{target }85,\;2b=12`} size={64} />
        <Rw x={140} y={340} s={at(scene, 2, 0.45)} tex={T`5\times17,\;17-5=12\;${tg(T`\checkmark`)}`} size={64} />
      </Win>
      <Win from={L3} to={L4}>
        <Rw x={140} y={170} s={L3 + 4} tex={T`n=3:\;\text{target }90,\;2b=24`} size={64} />
        {PAIRS3.map(([p, d], i) => (
          <Rw key={i} x={140 + (i % 2) * 560} y={290 + Math.floor(i / 2) * 105} s={at(scene, 3, 0.25 + i * 0.07)} tex={T`${p}\to${tr(d)}\;${tr(T`\times`)}`} size={56} />
        ))}
        <Tag x={140} y={625} start={at(scene, 3, 0.8)} color={RED} size={48}>none of them is 24</Tag>
      </Win>
      <Label x={960} y={230} start={L4 + 4} size={60} color={MET}>When would you pick this one?</Label>
      <Tag x={260} y={380} start={at(scene, 4, 0.45)} color={VIO} size={68} w={1400}>square − square → factor pairs</Tag>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, s, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 830, height: 320, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 28, padding: '18px 28px', transform: `scale(${pop(f, s)})`, transformOrigin: '50% 50%', opacity: ease(f, s, 6), boxShadow: '0 6px 20px rgba(239,67,67,0.12)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 46, fontWeight: 900 }}>{letter} · {val}</div>
        <div style={{ fontSize: 56, color: RED, fontWeight: 900 }}>✗</div>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={60} y={160} s={at(scene, 0, 0.1)} letter="B" val="8">
      <Tex tex={T`n\le8\Rightarrow\text{only }n=8?`} size={50} />
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10 }}>the cap is not the list</div>
    </TrapCard>
    <TrapCard x={1030} y={160} s={at(scene, 1, 0.1)} letter="A" val="2">
      <div style={{ fontSize: 48, fontWeight: 800 }}>test 1, 2, 3 … then stop early</div>
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10, color: RED }}>found 2, missed 8</div>
    </TrapCard>
    <TrapCard x={60} y={500} s={at(scene, 2, 0.1)} letter="D" val="16">
      <Tex tex={T`2\times8=16`} size={56} />
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10 }}>multiplied instead of added</div>
    </TrapCard>
    <TrapCard x={1030} y={500} s={at(scene, 3, 0.1)} letter="E" val="18">
      <Tex tex={T`(n+1)^2=81\Rightarrow n+1=-9`} size={48} />
      <Rw x={28} y={160} s={at(scene, 3, 0.55)} e={at(scene, 4, 0.08)} tex={T`\Rightarrow n=-10`} size={48} />
      <Rw x={28} y={160} s={at(scene, 4, 0.1)} tex={T`8+10=18`} size={52} />
      <div style={{ position: 'absolute', left: 28, top: 222, fontSize: 44, fontWeight: 800, color: RED, opacity: ease(useCurrentFrame(), at(scene, 4, 0.5), 8) }}>but n must be positive</div>
    </TrapCard>
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const L0 = scene.lines[0];
  return <QCard x={160} y={150} w={1600} variant showAll pieces={[4, 4 + L0.frames * 0.25, 4 + L0.frames * 0.5, 4 + L0.frames * 0.75]} text2={at(scene, 1)} markAt={[at(scene, 1, 0.25), at(scene, 1, 0.7)]} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} variant pieces={[0, 0, 0, 0]} text2={0} markAt={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

const VarSolve: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const chips: [string, string, string, number][] = [
    ['n = 1', '30', T`5^2<30<6^2`, 120],
    ['n = 2', '65', T`8^2<65<9^2`, 650],
    ['n = 3', '178', T`13^2<178<14^2`, 1180],
  ];
  return (
    <>
      <Rw x={120} y={125} s={0} tex={T`${ta('N')}=n^4+2n^3+2n^2+${tv('25')}`} size={56} />
      <Rw x={120} y={235} s={6} tex={T`${ta('N')}=b^2+n^2+${tv('25')}`} size={58} />
      <Rw x={120} y={335} s={L1 + 4} tex={T`25\ge(n+1)^2\Rightarrow n\le4`} size={58} box={GRN} />
      <Rw x={120} y={450} s={L2 + 4} tex={T`n=4:\;b=20,\;N=21^2=441\;${tg(T`\checkmark`)}`} size={56} />
      <Ladder start={L2} end={L3} rungs={[{ y: 640, tex: T`b^2`, s: L2 }, { y: 300, tex: T`21^2`, s: L2 + 2 }]} dot={{ s: L2 + 6, pts: [[0, 620], [at(scene, 2, 0.4), 620], [at(scene, 2, 0.4) + 14, 300]] }} />
      {chips.map(([n, v, note, x], i) => (
        <Tag key={n} x={x} y={560} start={at(scene, 3, 0.2 + i * 0.22)} color={RED} size={48} w={500}>
          <div>{n}: {v}</div>
          <div style={{ marginTop: 4 }}><Tex tex={note} size={48} color={C.ink} /></div>
          {i === 1 && <div style={{ marginTop: 4 }}><Tex tex={T`64<65`} size={48} color={RED} /></div>}
        </Tag>
      ))}
      <Tag x={1250} y={225} start={L4 + 6} color={OK} size={64}>sum = 4</Tag>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <Win to={L3 + 6}>
        <Rw x={160} y={190} s={4} tex={T`${ta('N')}=(\text{square})+\text{extra}`} size={76} />
        <Rw x={160} y={330} s={L1 + 6} tex={T`\text{extra}\ge\text{gap}\Rightarrow n\text{ is capped}`} size={62} />
        <Label x={160} y={500} start={L2 + 6} center={false} size={72} weight={900} color={VIO}>Then test every small n!</Label>
        <Magnifier cx={1200} cy={640} s={1.5} o={ease(useCurrentFrame(), L2 + 6, 10)} />
        <Ladder start={L1} end={L3} rungs={[{ y: 680, tex: T`b^2`, s: L1 }, { y: 400, tex: T`(b+1)^2`, s: L1 + 4 }]} dot={{ s: L1 + 6, pts: [[0, 600]] }}
          brace={{ y1: 680, y2: 600, s: L1 + 8, lines: [T`\text{extra}`] }} band={{ y1: 680, y2: 400, s: L1 + 12, tex: T`\text{gap}` }} />
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rewrite': SolRewrite,
  'sol1-squeeze': SolSqueeze,
  'sol1-race': Race,
  'sol1-eight': SolEight,
  'sol1-small': SolSmall,
  'sol1-answer': SolAnswer,
  'sol2-setup': Sol2Setup,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the expression with a purple square, a red "n = 8?" chip, a magnifier over a dim "n = ?" chip.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['One More', <span key="u" style={{ color: RED }}>Hides!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.25 }}>
        <div><Tex tex={T`n^4+2n^3+2n^2`} size={78} /></div>
        <div><Tex tex={T`+81=${tv(T`\square`)}^2`} size={78} /></div>
      </div>
      <div style={{ position: 'absolute', left: 30, top: 300, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 84, fontWeight: 900 }}>n = 8?</div>
      <div style={{ position: 'absolute', left: 190, top: 470, background: '#fff', color: MET, border: `5px solid ${MET}`, borderRadius: 999, padding: '4px 30px', fontSize: 70, fontWeight: 900, opacity: 0.8 }}>n = ?</div>
      <svg width={640} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform="translate(430 490) scale(1.4)">
          <line x1={34} y1={34} x2={92} y2={92} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
          <circle r={50} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={13} />
        </g>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
