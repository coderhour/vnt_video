import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-n-plus-one-fourth-plus-extra';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if it was not said. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Seq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number }> = ({ x, y, parts, size = 58 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', whiteSpace: 'nowrap' }}>
      {parts.map(([p, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={T`{}${p}`} size={size} />
        </span>
      ))}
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

/** Magnifying glass centred on (cx, cy). */
const Magnifier: React.FC<{ cx: number; cy: number; s?: number; o?: number }> = ({ cx, cy, s = 1, o = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <line x1={34} y1={34} x2={92} y2={92} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <circle r={50} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={13} />
    </g>
  </svg>
);

// the expression N (amber N); from frame `ph` its first three terms are violet until `ph2`
const NTop: React.FC<{ s?: number; e?: number; ph?: number; ph2?: number; size?: number }> = ({ s = 0, e = INF, ph = INF, ph2 = INF, size = 60 }) => {
  const f = useCurrentFrame();
  const tex = f >= ph && f < ph2 ? T`${ta('N')}=${tv(T`n^4+4n^3+6n^2`)}+23n+12` : T`${ta('N')}=n^4+4n^3+6n^2+23n+12`;
  return <Rw x={120} y={125} s={s} e={e} tex={tex} size={size} />;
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
const QCard: React.FC<{ x?: number; y?: number; w?: number; variant?: boolean; pieces?: number[]; markAt?: number[]; choices?: boolean }> = ({
  x = 60, y = 150, w = 1240, variant = false, pieces = [0, 0, 0, 0, 0], markAt = [0, 0], choices = false,
}) => {
  const f = useCurrentFrame();
  const parts = [T`n^4`, T`+4n^3`, T`+6n^2`, variant ? T`+${tv('15')}n` : T`+23n`, variant ? T`+${tv('19')}` : T`+12`];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: choices ? 580 : 440, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 38, fontWeight: 800 }}>{variant ? 'Your turn' : 'AMC 10-style'}</div>
      <div style={{ position: 'absolute', left: 40, top: 100, fontSize: 50, fontWeight: 700, whiteSpace: 'nowrap' }}>
        <Mark on={markAt[1]}>Sum of all</Mark> positive integers n for which
      </div>
      <div style={{ position: 'absolute', left: 40, top: 168, display: 'flex', whiteSpace: 'nowrap' }}>
        {parts.map((p, i) => (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, pieces[i], 8), transform: `translateY(${(1 - ease(f, pieces[i], 10)) * 14}px)` }}>
            <Tex tex={p} size={76} />
          </span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 40, top: 280, fontSize: 50, fontWeight: 700, whiteSpace: 'nowrap' }}>
        is a <Mark on={markAt[0]}>perfect square</Mark>?
      </div>
      {choices && (
        <div style={{ position: 'absolute', left: 40, top: 400, display: 'flex', gap: 22 }}>
          {['3', '8', '9', '10', '11'].map((c, i) => (
            <div key={i} style={{ ...fadeUp(f, 0, 10), background: C.bg, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800 }}>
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
  const mx = interpolate(f, [L1, L1 + 80], [1250, 545], clamp);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
        <Tex tex={T`n^4+4n^3+6n^2+23n+12=${tv(T`\square`)}^2`} size={88} />
      </div>
      <Chip x={960} y={470} center start={wf(scene, 0, 'eight')} color={RED} size={76}><span style={{ textDecoration: 'line-through' }}>sum = 8?</span></Chip>
      <Label x={960} y={600} start={wf(scene, 0, 'wrong')} size={60} color={RED} weight={900}>✗ not the whole story</Label>
      <Chip x={480} y={690} center start={L1 + 6} color={MET} soft size={64}>n = ?</Chip>
      <Magnifier cx={mx} cy={742} s={1.3} o={ease(f, L1, 8)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <QCard x={160} y={140} w={1600} choices markAt={[wf(scene, 2, 'perfect square'), wf(scene, 2, 'add up')]} />
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1060} choices />
    <Rw x={1170} y={175} s={wf(scene, 0, 'call the')} tex={T`${ta('N')}=n^4+\cdots+12`} size={56} />
    <Rw x={1170} y={290} s={wf(scene, 0, 'makes')} tex={T`${ta('N')}=(\text{whole number})^2`} size={56} />
    <Chip x={1170} y={430} start={wf(scene, 1, 'add')} color={VIO} size={56}>sum of all n = ?</Chip>
    <Label x={1170} y={570} start={wf(scene, 1, 'more than one')} center={false} size={50} color={MET}>maybe more than one n!</Label>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} choices />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

const GRID: [string, string][][] = [
  [[T`n^4`, C.ink], [T`2n^3`, VIO], [T`n^2`, GRN]],
  [[T`2n^3`, VIO], [T`4n^2`, GRN], [T`2n`, AMB]],
  [[T`n^2`, GRN], [T`2n`, AMB], [T`1`, C.ink]],
];
const HDR = [T`n^2`, T`2n`, T`1`];
const SolRewrite: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const rs = sq(scene, 2, 'fourth cubed squared n one');
  const g0 = L2 + 4;
  const x0 = 1300, c0 = 90, cw = 160, y0 = 240, rh = 80;
  return (
    <>
      <NTop s={0} ph={wf(scene, 0, 'first three')} ph2={L2} />
      <Rw x={120} y={235} s={L1 + 4} tex={T`(n+1)^2=n^2+2n+1`} size={58} />
      <Rw x={120} y={330} s={g0} tex={T`((n+1)^2)^2=(n^2+2n+1)(n^2+2n+1)`} size={50} />
      <Seq x={120} y={430} size={58} parts={[[T`=n^4`, rs[0]], [T`+4n^3`, rs[1]], [T`+6n^2`, rs[2]], [T`+4n`, rs[3]], [T`+1`, rs[4]]]} />
      {HDR.map((h, i) => (
        <div key={`h${i}`}>
          <Rw x={x0 + c0 + i * cw + 40} y={y0} s={g0} tex={h} size={50} color={MET} />
          <Rw x={x0 + 20} y={y0 + (i + 1) * rh} s={g0} tex={h} size={50} color={MET} />
        </div>
      ))}
      {GRID.map((row, r) => row.map(([t, col], c) => (
        <Rw key={`${r}${c}`} x={x0 + c0 + c * cw + 20} y={y0 + (r + 1) * rh} s={g0 + 6 + (r * 3 + c) * 3} tex={t} size={52} color={col} />
      )))}
      <Seq x={120} y={535} size={56} parts={[[T`23n=4n+${tg('19n')}`, wf(scene, 3, 'twenty three')]]} />
      <Seq x={700} y={535} size={56} parts={[[T`12=1+${tg('11')}`, wf(scene, 3, 'twelve')]]} />
      <Rw x={120} y={635} s={wf(scene, 3, 'so nineteen')} tex={T`${ta('N')}=((n+1)^2)^2+${tg('19n+11')}`} size={58} box={GRN} />
      <Seq x={120} y={765} size={54} parts={[[T`n=1:\;2^4+19+11`, wf(scene, 4, 'two to')], [T`=46`, wf(scene, 4, 'forty six')]]} />
      <Rw x={1000} y={765} s={wf(scene, 4, 'forty six')} tex={T`1+4+6+23+12=46`} size={54} />
      <Label x={1380} y={770} start={wf(scene, 4, 'forty six', 0, 12)} size={72} color={OK} weight={900}>✓</Label>
    </>
  );
};

const SolSqueeze: SceneComponent = ({ scene }) => {
  const L0 = 0, L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <NTop s={0} />
      <Rw x={120} y={245} s={L0 + 6} tex={T`b=(n+1)^2`} size={58} />
      <Rw x={120} y={340} s={L0 + 22} tex={T`${ta('N')}=b^2+${tg('(19n+11)')}`} size={58} />
      <Rw x={120} y={455} s={L2 + 4} tex={T`(b+1)^2=b^2+2b+1`} size={58} />
      <Tag x={120} y={545} start={wf(scene, 2, 'no perfect')} color={VIO} size={48}>no square in here</Tag>
      <Rw x={120} y={625} s={L3 + 2} tex={T`N\text{ a square}\Rightarrow N\ge(b+1)^2`} size={54} />
      <Rw x={120} y={710} s={wf(scene, 3, 'must be')} tex={T`\Rightarrow\; 19n+11\ge 2b+1`} size={58} box={GRN} />
      <Ladder start={L0 + 14} rungs={[{ y: 700, tex: T`b^2`, s: L0 + 16 }, { y: 300, tex: T`(b+1)^2`, s: L1, glow: L1 }]}
        dot={{ s: L0 + 22, pts: [[0, 612], [L3 + 8, 612], [L3 + 40, 300]] }}
        band={{ y1: 700, y2: 300, s: L2, tex: T`\begin{matrix}\text{gap}\\=2b+1\end{matrix}` }}
        brace={{ y1: 700, y2: 612, s: L0 + 26, e: L3 + 6, lines: [T`\text{extra}`, T`19n+11`] }} />
    </>
  );
};

const Race: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cx = [120, 250, 700];
  const a4 = sq(scene, 4, 'nine eighteen fifteen');
  const a5 = sq(scene, 5, 'twenty seven eight gap');
  return (
    <>
      <Seq x={120} y={130} size={58} parts={[[T`\text{gap}=2b+1`, 4], [T`=2(n+1)^2+1`, wf(scene, 0, 'that gap')], [T`=2n^2+4n+3`, wf(scene, 0, 'two n')]]} />
      <Rw x={cx[0]} y={215} s={wf(scene, 0, 'extra')} tex={T`n`} size={52} color={MET} />
      <Rw x={cx[1]} y={215} s={wf(scene, 0, 'extra')} tex={T`\text{extra }19n+11`} size={52} color={GRN} />
      <Rw x={cx[2]} y={215} s={wf(scene, 0, 'gap')} tex={T`\text{gap }2n^2+4n+3`} size={52} color={VIO} />
      <Rw x={cx[0]} y={290} s={L1 + 6} tex={T`8`} size={56} />
      <Rw x={cx[1]} y={290} s={wf(scene, 1, 'one hundred')} tex={T`163`} size={56} />
      <Rw x={cx[2]} y={290} s={wf(scene, 1, 'both')} tex={T`163`} size={56} />
      <Tag x={1250} y={287} start={wf(scene, 1, 'a tie')} color={AMB} size={48}>TIE</Tag>
      <Rw x={cx[0]} y={378} s={L2 + 6} tex={T`9`} size={56} />
      <Rw x={cx[1]} y={378} s={wf(scene, 2, 'one hundred eighty')} tex={T`182`} size={56} />
      <Rw x={cx[2]} y={378} s={wf(scene, 2, 'two hundred')} tex={T`${tr('201')}`} size={56} />
      <Tag x={1250} y={375} start={wf(scene, 2, 'two hundred', 0, 24)} color={RED} size={48}>gap wins</Tag>
      <Rw x={120} y={470} s={wf(scene, 3, 'take')} tex={T`19n+11\ge2n^2+4n+3`} size={54} />
      <Tag x={850} y={466} start={wf(scene, 3, 'take')} color={GRN} size={48}>− (4n + 3) on both sides</Tag>
      <Rw x={120} y={555} s={wf(scene, 3, 'fifteen')} tex={T`15n+8\ge2n^2`} size={54} />
      <Seq x={120} y={640} size={52} parts={[[T`n\ge9:\;2n^2=2\cdot n\cdot n`, wf(scene, 4, 'from')], [T`\ge2\cdot9\cdot n=18n`, a4[1]], [T`=15n+3n`, a4[2]]]} />
      <Seq x={120} y={735} size={52} parts={[[T`3n\ge27>8`, wf(scene, 5, 'and three')], [T`\Rightarrow2n^2>15n+8`, a5[3]]]} />
      <Rw x={1280} y={715} s={a5[3] + 12} tex={T`n\le8`} size={64} box={GRN} />
      <Chip x={1620} y={735} start={a5[3] + 20} color={AMB} size={48}>the cap</Chip>
    </>
  );
};

const SolEight: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const eightWorks = wf(scene, 0, 'eight works');
  return (
    <>
      <NTop s={0} size={54} />
      <Rw x={120} y={235} s={wf(scene, 0, 'here b')} tex={T`n=8:\;b=9^2=81`} size={58} />
      <Rw x={120} y={335} s={wf(scene, 0, 'eighty two')} tex={T`N=82^2`} size={64} />
      <Tag x={120} y={450} start={eightWorks} color={OK} size={52}>✓ n = 8 works</Tag>
      <Rw x={120} y={600} s={L1 + 4} tex={T`n\ge9:\;b^2<N<(b+1)^2`} size={58} />
      <Chip x={120} y={710} start={wf(scene, 1, 'no luck')} color={RED} size={52}>✗ never a square</Chip>
      <Ladder start={0} rungs={[{ y: 700, tex: T`b^2`, s: 4 }, { y: 300, tex: T`(b+1)^2`, s: 4 }]}
        dot={{ s: 6, pts: [[0, 612], [wf(scene, 0, 'eighty two'), 612], [wf(scene, 0, 'eighty two') + 14, 300], [L1, 300], [L1 + 16, 520]] }} />
      <Label x={1740} y={235} start={wf(scene, 0, 'eighty two')} end={L1} size={48} color={AMB} weight={900}>82² rung</Label>
    </>
  );
};

const SMALL: [number, string, string][] = [
  [1, '46', T`6^2<46<7^2`],
  [2, '130', T`11^2<130<12^2`],
  [3, '324', T`=18^2`],
  [4, '712', T`26^2<712<27^2`],
  [5, '1402', T`37^2<1402<38^2`],
  [6, '2526', T`50^2<2526<51^2`],
  [7, '4240', T`65^2<4240<66^2`],
];
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const noSq = wf(scene, 3, 'no squares');
  const n3 = wf(scene, 4, 'twenty four');
  const e18 = wf(scene, 4, 'eighteen');
  const n4 = wf(scene, 5, 'seven hundred');
  const b4 = wf(scene, 5, 'twenty six');
  const rest = [b4 + 18, b4 + 34, b4 + 50];
  const rowN = [wf(scene, 3, 'forty six'), wf(scene, 3, 'hundred thirty'), n3, n4, ...rest];
  const rowB = [noSq, noSq, e18, b4, ...rest];
  const pulse = ease(f, b4, 8) * (1 - ease(f, b4 + 40, 10));
  return (
    <>
      <Win to={L3}>
        <Rw x={120} y={235} s={6} tex={T`n\le8`} size={64} />
        <Tag x={380} y={230} start={wf(scene, 0, 'trap')} color={RED} size={54}>Trap!</Tag>
        <Rw x={120} y={365} s={wf(scene, 1, 'extra')} tex={T`n<8:\;${tg(T`\text{extra}`)}>${tv(T`\text{gap}`)}`} size={60} />
        <Rw x={120} y={470} s={wf(scene, 1, 'extra', 0, 30)} tex={T`n=1:\;30>9`} size={56} color={MET} />
        <Rw x={120} y={590} s={wf(scene, 2, 'jump')} tex={T`N\text{ jumps past }(b+1)^2`} size={56} />
        <Ladder start={L1} end={L3} rungs={[{ y: 720, tex: T`b^2`, s: L1 }, { y: 560, tex: T`(b+1)^2`, s: L1 }, { y: 400, tex: T`(b+2)^2`, s: L2 }, { y: 250, tex: T`(b+3)^2`, s: L2 }]}
          dot={{ s: L1 + 6, pts: [[0, 470], [L2 + 4, 470], [L2 + 30, 400]] }}
          brace={{ y1: 720, y2: 470, s: L1 + 8, e: L2 + 4, lines: [T`\text{extra}`] }} />
      </Win>
      {([[120, 'n'], [230, 'N'], [420, T`\text{between two squares?}`]] as const).map(([x, t]) => (
        <Rw key={x} x={x} y={205} s={L3} tex={t} size={52} color={MET} />
      ))}
      {SMALL.map(([n, N, bt], i) => {
        const y = 285 + i * 78;
        const ok = n === 3;
        const col = ok ? OK : C.ink;
        return (
          <div key={n}>
            {i === 3 && pulse > 0 && <div style={{ position: 'absolute', left: 100, top: y - 6, width: 900, height: 76, borderRadius: 18, background: 'rgba(245,159,10,0.22)', opacity: pulse }} />}
            <Rw x={120} y={y} s={rowN[i]} tex={`${n}`} size={52} color={col} />
            <Rw x={230} y={y} s={rowN[i]} tex={ok ? tg(N) : N} size={52} color={col} />
            <Rw x={420} y={y} s={rowB[i]} tex={ok ? tg(bt) : bt} size={52} color={col} />
            {ok && <Rw x={620} y={y - 4} s={wf(scene, 4, 'works')} tex={tg(T`\checkmark`)} size={60} />}
          </div>
        );
      })}
      <Tag x={1100} y={432} start={e18 + 10} color={OK} size={48}>b = 16, so 18 = b + 2</Tag>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, wf(scene, 0, 'the answer'), 8);
  const end = lineEnd(scene, 0);
  return (
    <>
      <Seq x={560} y={190} size={140} parts={[[T`3+8`, wf(scene, 0, 'three plus')], [T`=11`, wf(scene, 0, 'is eleven')]]} />
      <div style={{ position: 'absolute', left: 280, top: 520, display: 'flex', gap: 22 }}>
        {['3', '8', '9', '10', '11'].map((c, i) => (
          <div key={i} style={{ background: i === 4 && g > 0 ? `rgba(33,196,93,${g})` : '#fff', color: i === 4 && g > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 28px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 36, marginRight: 12, opacity: 0.6 }}>{'ABCDE'[i]}</span>{c}
          </div>
        ))}
      </div>
      <Answer x={1560} y={300} value="E" start={end} chime={CHIME} />
    </>
  );
};

const Sol2Setup: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <Rw x={1400} y={170} s={4} tex={T`b=(n+1)^2`} size={52} color={MET} />
      <Rw x={120} y={150} s={4} tex={T`${ta('N')}=m^2`} size={64} />
      <Rw x={120} y={250} s={L1 + 4} tex={T`m^2-b^2=19n+11`} size={64} />
      <Rw x={120} y={350} s={L2 + 4} tex={T`(m-b)(m+b)=19n+11`} size={64} />
      <Tag x={120} y={455} start={wf(scene, 2, 'differ')} color={VIO} size={48}>the two factors differ by 2b</Tag>
      <Rw x={120} y={585} s={L3 + 4} tex={T`m>b\Rightarrow m-b\ge1\Rightarrow m+b\ge2b+1`} size={58} />
      <Rw x={120} y={680} s={wf(scene, 3, 'same squeeze')} tex={T`19n+11\ge1\cdot(2b+1)`} size={62} box={GRN} />
      <Tag x={1000} y={685} start={wf(scene, 3, 'same squeeze')} color={AMB} size={48}>same squeeze!</Tag>
    </>
  );
};

const Sol2Pairs: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const pick = wf(scene, 4, 'when a');
  return (
    <>
      <Win to={L2}>
        <Seq x={140} y={190} size={64} parts={[[T`n=8:`, wf(scene, 0, 'equals eight')], [T`\;\text{target }163,`, wf(scene, 0, 'one hundred')], [T`\;b=9^2=81,`, wf(scene, 0, 'two b')], [T`\;2b=162`, wf(scene, 0, 'sixty two')]]} />
        <Seq x={140} y={340} size={64} parts={[[T`1\times163,`, L1 + 6], [T`\;163-1`, wf(scene, 1, 'differ')], [T`=162\;${tg(T`\checkmark`)}`, wf(scene, 1, 'sixty two')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <Seq x={140} y={190} size={64} parts={[[T`n=3:`, L2 + 4], [T`\;\text{target }68,`, wf(scene, 2, 'sixty eight')], [T`\;b=4^2=16,`, wf(scene, 2, 'two b')], [T`\;2b=32`, wf(scene, 2, 'thirty two')]]} />
        <Seq x={140} y={340} size={64} parts={[[T`2\times34,`, wf(scene, 2, 'two times')], [T`\;34-2`, wf(scene, 2, 'differ')], [T`=32\;${tg(T`\checkmark`)}`, wf(scene, 2, 'thirty two', 0, 0, 1)]]} />
      </Win>
      <Win from={L3} to={pick - 4}>
        <Seq x={140} y={190} size={64} parts={[[T`n=2:`, L3 + 4], [T`\;\text{target }49,`, wf(scene, 3, 'forty nine')], [T`\;b=3^2=9,`, wf(scene, 3, 'two b')], [T`\;2b=18`, wf(scene, 3, 'eighteen')]]} />
        <Rw x={140} y={320} s={wf(scene, 3, 'no factor')} tex={T`1\times49,\;49-1=48\;${tr(T`\times`)}`} size={60} />
        <Rw x={140} y={420} s={wf(scene, 3, 'no factor', 0, 12)} tex={T`7\times7,\;7-7=0\;${tr(T`\times`)}`} size={60} />
        <Tag x={140} y={550} start={wf(scene, 3, 'differs')} color={RED} size={48}>no difference of 18</Tag>
      </Win>
      <Label x={960} y={230} start={pick} size={60} color={MET}>When would you pick this one?</Label>
      <Tag x={260} y={380} start={wf(scene, 4, 'square minus')} color={VIO} size={68} w={1400}>square − square → factor pairs</Tag>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, s, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 830, height: 330, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 28, padding: '18px 28px', transform: `scale(${pop(f, s)})`, transformOrigin: '50% 50%', opacity: ease(f, s, 6), boxShadow: '0 6px 20px rgba(239,67,67,0.12)' }}>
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
    <TrapCard x={60} y={130} s={at(scene, 0, 0.1)} letter="B" val="8">
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10 }}>the squeeze finds n = 8</div>
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10, color: RED }}>then you stop too soon</div>
    </TrapCard>
    <TrapCard x={1030} y={130} s={at(scene, 1, 0.1)} letter="A" val="3">
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10 }}>test a few small n, then quit</div>
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10, color: RED }}>found 3, never reached 8</div>
    </TrapCard>
    <TrapCard x={60} y={480} s={at(scene, 2, 0.1)} letter="C" val="9">
      <Tex tex={T`8+1=9`} size={52} />
      <Rw x={28} y={168} s={wf(scene, 2, 'forty six')} tex={T`n=1:\;N=46`} size={50} />
      <Rw x={28} y={238} s={wf(scene, 2, 'not a')} tex={tr(T`6^2<46<7^2`)} size={50} />
    </TrapCard>
    <TrapCard x={1030} y={480} s={at(scene, 3, 0.1)} letter="D" val="10">
      <Tex tex={T`8+2=10`} size={52} />
      <Rw x={28} y={168} s={wf(scene, 3, 'extra')} tex={T`n=2:\;\text{extra }49=7^2`} size={48} />
      <Seq x={28} y={238} size={48} parts={[[tr(T`81+49=130`), wf(scene, 3, 'hundred thirty')], [tr(T`,\text{ not a square}`), wf(scene, 3, 'not a')]]} />
    </TrapCard>
  </>
);

const Variant: SceneComponent = ({ scene }) => (
  <QCard x={160} y={150} w={1600} variant pieces={sq(scene, 0, 'fourth cubed squared fifteen nineteen').map((v) => v - 6)}
    markAt={[wf(scene, 1, 'perfect square'), wf(scene, 1, 'sum of')]} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} variant />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

/** A small-case chip: neutral until `rev`, then green (a square) or red. */
const CaseChip: React.FC<{ x: number; y: number; s: number; rev: number; ok: boolean; n: string; v: string; note: string }> = ({ x, y, s, rev, ok, n, v, note }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const col = f >= rev ? (ok ? OK : RED) : MET;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${pop(f, s)})`, transformOrigin: '0 0', opacity: ease(f, s, 6),
      background: '#fff', color: col, border: `5px solid ${col}`, borderRadius: 24, padding: '6px 14px', fontSize: 48, lineHeight: 1.15, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div>{n}: {v}</div>
      <div style={{ marginTop: 4, minHeight: 64, opacity: ease(f, rev, 8) }}><Tex tex={note} size={48} color={col} /></div>
    </div>
  );
};

const VarSolve: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const sixOn = wf(scene, 1, 'six on');
  const wins = wf(scene, 1, 'gap wins');
  const chips: [string, string, string, number, number, string, number][] = [
    ['n = 1', '45', T`6^2<45<7^2`, 120, 520, 'forty five', wf(scene, 4, 'only')],
    ['n = 2', '121', T`=11^2`, 1000, 520, 'twenty one', wf(scene, 4, 'eleven squared')],
    ['n = 3', '307', T`17^2<307<18^2`, 120, 680, 'three hundred', wf(scene, 4, 'only', 0, 12)],
    ['n = 4', '687', T`26^2<687<27^2`, 1000, 680, 'six hundred', wf(scene, 4, 'only', 0, 24)],
  ];
  const t37 = wf(scene, 2, 'thirty seven');
  return (
    <>
      <Rw x={120} y={125} s={0} tex={T`${ta('N')}=n^4+4n^3+6n^2+15n+19`} size={56} />
      <Rw x={120} y={235} s={6} tex={T`${ta('N')}=b^2+${tg('11n+18')}`} size={58} />
      <Rw x={820} y={238} s={wf(scene, 0, 'plus eleven')} e={L2} tex={T`15n+19=(4n+1)+${tg('(11n+18)')}`} size={52} />
      <Win to={L2}>
        <Seq x={120} y={335} size={56} parts={[[T`n=5:\;\text{extra}=11n+18`, wf(scene, 1, 'at n')], [T`=73,`, wf(scene, 1, 'seventy three')], [T`\;\text{gap}=2\cdot36+1=73`, wf(scene, 1, 'seventy three')]]} />
        <Tag x={1720} y={332} start={wf(scene, 1, 'seventy three', 0, 10)} color={AMB} size={50}>TIE</Tag>
      </Win>
      <Win to={L3}>
        <Rw x={120} y={440} s={sixOn} tex={T`n\ge6,\text{ take }4n+3\text{ off both: }7n+15\text{ vs }2n^2`} size={54} />
        <Rw x={120} y={535} s={sixOn + 20} tex={T`2n^2\ge12n=7n+5n`} size={56} />
        <Rw x={120} y={630} s={wins} tex={T`5n\ge30>15\Rightarrow2n^2>7n+15`} size={56} box={GRN} />
      </Win>
      <Rw x={120} y={335} s={L2 + 4} tex={T`n=5:\;b=6^2=36,\;N=37^2`} size={56} />
      <Ladder start={L2} end={L3} rungs={[{ y: 640, tex: T`b^2`, s: L2 }, { y: 300, tex: T`37^2`, s: L2 + 2 }]} dot={{ s: L2 + 6, pts: [[0, 620], [t37, 620], [t37 + 14, 300]] }} />
      {chips.map(([n, v, note, x, y, ph, rev], i) => (
        <CaseChip key={n} x={x} y={y} s={wf(scene, 3, ph)} rev={rev} ok={i === 1} n={n} v={v} note={note} />
      ))}
      <Seq x={1250} y={225} size={88} parts={[[T`2+5`, wf(scene, 4, 'two plus')], [tg('=7'), wf(scene, 4, 'is seven')]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const reach = wf(scene, 1, 'reach');
  return (
    <>
      <Win to={L3 + 6}>
        <Rw x={160} y={190} s={4} tex={T`${ta('N')}=(\text{square})+\text{extra}`} size={76} />
        <Rw x={160} y={330} s={L1 + 6} tex={T`\text{extra}\ge\text{gap}\Rightarrow n\text{ is capped}`} size={62} />
        <Label x={160} y={500} start={L2 + 6} center={false} size={72} weight={900} color={VIO}>Then test every small n!</Label>
        <Magnifier cx={1200} cy={640} s={1.5} o={ease(useCurrentFrame(), L2 + 6, 10)} />
        <Ladder start={L1} end={L3} rungs={[{ y: 680, tex: T`b^2`, s: L1 }, { y: 400, tex: T`(b+1)^2`, s: L1 + 4 }]} dot={{ s: L1 + 6, pts: [[0, 600], [reach, 600], [reach + 24, 400]] }}
          brace={{ y1: 680, y2: 600, s: L1 + 8, e: reach, lines: [T`\text{extra}`] }} band={{ y1: 680, y2: 400, s: L1 + 12, tex: T`\text{gap}` }} />
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the expression with a purple square and two dim "n = ?" chips. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find Them', <span key="u" style={{ color: RED }}>All</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.25 }}>
        <div><Tex tex={T`n^4+4n^3+6n^2`} size={74} /></div>
        <div><Tex tex={T`+23n+12=${tv(T`\square`)}^2`} size={74} /></div>
      </div>
      <div style={{ position: 'absolute', left: 30, top: 330, background: '#fff', color: MET, border: `5px solid ${MET}`, borderRadius: 999, padding: '4px 30px', fontSize: 70, fontWeight: 900, opacity: 0.8 }}>n = ?</div>
      <div style={{ position: 'absolute', left: 300, top: 470, background: '#fff', color: MET, border: `5px solid ${MET}`, borderRadius: 999, padding: '4px 30px', fontSize: 70, fontWeight: 900, opacity: 0.8 }}>n = ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
