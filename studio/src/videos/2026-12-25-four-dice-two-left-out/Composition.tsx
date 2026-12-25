import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-dice-two-left-out';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';

/** Frame (scene-relative) where a phrase of line i's caption starts: proportional to its character position. */
const ph = (s: Scene, i: number, phrase: string) => {
  const cap = s.lines[i].caption.toLowerCase();
  const k = cap.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.95, (k / cap.length) * 0.92 + 0.02));
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
/** Anything, absolutely positioned, fading/popping in at `from` and out at `to`. */
const Pop: React.FC<{ x: number; y: number; from?: number; to?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, from = -100, to = INF, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, from, 12)) * 14}px)`, opacity: ease(f, from, 10) * (1 - ease(f, to - 7, 7)) }}>
      {children}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; from: number; to?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, from, to, tex, size = 60, color = C.ink, center }) => (
  <Pop x={x} y={y} from={from} to={to} center={center}><Tex tex={tex} size={size} color={color} /></Pop>
);
const Lab: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, from, to, size = 48, color = C.ink, center = true, children }) => (
  <Pop x={x} y={y} from={from} to={to} center={center}><span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span></Pop>
);
const Tag: React.FC<{ x: number; y: number; from: number; to?: number; color: string; soft?: boolean; dashed?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, from, to, color, soft = false, dashed = false, size = 48, center = true, children }) => (
  <Pop x={x} y={y} from={from} to={to} center={center}>
    <div style={{ background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  </Pop>
);
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; to?: number; color?: string }> = ({ x, y, parts, size = 64, center = false, to = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, to - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color?: string }> = ({ x, y, w, h, from, to = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 84 : 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; from: number; to?: number; size?: number }> = ({ x, y, from, to = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: RED, lineHeight: 1, transform: `scale(${pop(f, from)})`, opacity: 1 - ease(f, to - 7, 7) }}>✗</div>;
};
const Tick: React.FC<{ x: number; y: number; from: number; to?: number; size?: number }> = ({ x, y, from, to = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: OK, lineHeight: 1, transform: `scale(${pop(f, from)})`, opacity: 1 - ease(f, to - 7, 7) }}>✓</div>;
};
const Ring: React.FC<{ cx: number; cy: number; r: number; from: number; to?: number; color?: string }> = ({ cx, cy, r, from, to = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: '50%', transform: `scale(${pop(f, from)})`, opacity: 1 - ease(f, to - 7, 7) }} />;
};

// ---------- dice and tiles ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.22], [0.73, 0.22], [0.27, 0.5], [0.73, 0.5], [0.27, 0.78], [0.73, 0.78]],
};
const DieFace: React.FC<{ n: number | '?'; s: number; ring?: string; style?: React.CSSProperties }> = ({ n, s, ring, style }) => (
  <div style={{ position: 'relative', width: s, height: s, boxSizing: 'border-box', background: '#fffdf8', border: `${Math.max(4, s * 0.035)}px solid ${ring ?? '#b8bfd3'}`, borderRadius: s * 0.2, boxShadow: ring ? `0 0 26px ${ring}` : '0 8px 22px rgba(30,40,80,0.16)', ...style }}>
    {n === '?' ? (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.62, fontWeight: 900, color: VIO }}>?</div>
    ) : (
      PIPS[n].map(([px, py], i) => <div key={i} style={{ position: 'absolute', left: px * s - s * 0.085, top: py * s - s * 0.085, width: s * 0.17, height: s * 0.17, borderRadius: '50%', background: '#2b3045' }} />)
    )}
  </div>
);
/** A die centred on (cx, cy); no tween between faces. */
const Die: React.FC<{ cx: number; cy: number; s: number; n: number | '?'; rot?: number; ring?: string; from?: number; to?: number }> = ({ cx, cy, s, n, rot = 0, ring, from = -100, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = from < 0 ? 1 : pop(f, from);
  return (
    <div style={{ position: 'absolute', left: cx - s / 2, top: cy - s / 2, opacity: Math.min(1, p * 2) * (1 - ease(f, to - 7, 7)), transform: `rotate(${rot}deg) scale(${p})` }}>
      <DieFace n={n} s={s} ring={ring} />
    </div>
  );
};
type Tone = 'plain' | 'green' | 'violet' | 'red';
const TONE: Record<Tone, { bg: string; fg: string; bd: string }> = {
  plain: { bg: '#fff', fg: C.ink, bd: '#cfd4e2' },
  green: { bg: GRN, fg: '#fff', bd: GRN },
  violet: { bg: 'rgba(123, 97, 255, 0.12)', fg: VIO, bd: VIO },
  red: { bg: '#fff', fg: RED, bd: RED },
};
const TileBox: React.FC<{ n: number | string; s?: number; tone?: Tone; dim?: number; struck?: boolean }> = ({ n, s = 100, tone = 'plain', dim = 1, struck = false }) => {
  const t = TONE[tone];
  return (
    <div style={{ position: 'relative', width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: t.bg, border: `5px solid ${t.bd}`, color: t.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(s * 0.62), fontWeight: 900, flex: 'none', opacity: dim }}>
      {n}
      {struck && <div style={{ position: 'absolute', left: -6, top: s / 2 - 6, width: s + 12, height: 12, borderRadius: 6, background: RED, transform: 'rotate(-32deg)' }} />}
    </div>
  );
};
/** A tile whose look changes on given frames: green from `green`, violet from `violet`, struck in [strike0, strike1). */
const Tile: React.FC<{ n: number | string; cx: number; cy: number; s?: number; from?: number; to?: number; green?: number; violet?: number; red?: number; strike?: [number, number]; dimFrom?: number }> = ({
  n, cx, cy, s = 100, from = -100, to = INF, green = INF, violet = INF, red = INF, strike, dimFrom = INF,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const tone: Tone = f >= violet ? 'violet' : f >= green ? 'green' : f >= red ? 'red' : 'plain';
  const struck = !!strike && f >= strike[0] && f < strike[1];
  return (
    <div style={{ position: 'absolute', left: cx - s / 2, top: cy - s / 2, transform: `scale(${from < 0 ? 1 : pop(f, from)})`, opacity: ease(f, from, 6) * (1 - ease(f, to - 7, 7)) }}>
      <TileBox n={n} s={s} tone={tone} struck={struck} dim={f >= dimFrom ? 0.85 : 1} />
    </div>
  );
};
/** A set card: a row of tiles in a rounded box. */
const SetCard: React.FC<{ cx: number; y: number; nums: number[]; s?: number; from: number; to?: number; tone?: Tone; border?: string }> = ({ cx, y, nums, s = 86, from, to = INF, tone = 'green', border = OK }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const w = nums.length * s + (nums.length - 1) * 8 + 28;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: s + 28, boxSizing: 'border-box', background: '#fff', border: `5px solid ${border}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transform: `scale(${0.85 + 0.15 * pop(f, from)})`, opacity: ease(f, from, 6) * (1 - ease(f, to - 7, 7)) }}>
      {nums.map((n, i) => <TileBox key={i} n={n} s={s} tone={tone} />)}
    </div>
  );
};
/** Rolled faces: random-looking faces before `settle`, then the final one. Discrete changes only. */
const rollFace = (f: number, t0: number, fin: number[], i: number): { n: number; dy: number } => {
  const t = f - t0;
  const settle = 14 + 5 * i;
  if (t >= settle) return { n: fin[i], dy: 0 };
  return { n: ((Math.floor(Math.max(0, t) / 3) * 5 + i * 2 + 1) % 6) + 1, dy: -Math.abs(Math.sin(Math.max(0, t) * 0.45)) * 36 };
};

// ---------- the question card and the A-E choice row ----------
const Q = (a: React.ReactNode, b: React.ReactNode, c: React.ReactNode, d: React.ReactNode) => (
  <>{a} are rolled. What is the probability that the four numbers are {b} and their {c}{d}?</>
);
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; k?: 2 | 3 | 4 | 5; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, k = 2, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const five = k === 5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {Q(mk(m1, 'Four fair six-sided dice'), mk(m2, 'all different'), mk(m3, five ? 'sum is a multiple of 5' : 'sum is a multiple of 4'), '')}
    </div>
  );
};
const FR = ['\\dfrac{1}{324}', '\\dfrac{1}{27}', '\\dfrac{5}{72}', '\\dfrac{2}{27}', '\\dfrac{4}{15}'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; hl?: number; hlFrom?: number; end?: number }> = ({ x, y, size, start = 0, hl = -1, hlFrom = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {FR.map((c, i) => {
        const on = i === hl && f >= hlFrom;
        return (
          <div key={i} style={{ background: on ? OK : C.card, border: `4px solid ${on ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${on ? 1.08 : 1})` }}>
            <span style={{ fontSize: size * 0.92, fontWeight: 900, color: on ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro + question ----------
const D0 = [5, 2, 5, 4];
const D1 = [6, 3, 1, 2];
const DX = [600, 840, 1080, 1320];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1);
  const glowOn = at(scene, 0, 0.5);
  return (
    <>
      {DX.map((x, i) => {
        const r = f >= t1 ? rollFace(f, t1, D1, i) : rollFace(f, 0, D0, i);
        const ring = f >= glowOn && f < t1 + 6 && (i === 0 || i === 2) ? AMB : undefined;
        return <Die key={i} cx={x} cy={400 + r.dy} s={150} n={r.n} rot={[-6, 5, -4, 7][i]} ring={ring} />;
      })}
      <Tag x={840} y={540} from={glowOn} to={t1 + 8} color={AMB} size={54}>match</Tag>
      <Tag x={720} y={540} from={at(scene, 1, 0.3)} color={OK} soft size={54}>no match</Tag>
      <Tag x={1250} y={540} from={at(scene, 1, 0.65)} color={VIO} soft size={54}>special total?</Tag>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const XS = [780, 900, 1020, 1140];
  return (
    <>
      {DX.map((x0, i) => (
        <Die key={i} cx={x0 + (XS[i] - x0) * k} cy={400 + (190 - 400) * k} s={150 + (90 - 150) * k} n={D1[i]} rot={[-6, 5, -4, 7][i] * (1 - k)} />
      ))}
      <QCard x={110} y={270} w={1700} sz={52} start={4} m1={ph(scene, 0, 'four fair')} m2={ph(scene, 1, 'all different')} m3={ph(scene, 1, 'sum is a multiple')} />
      <ChoiceRow x={150} y={590} size={60} start={ph(scene, 1, 'sum is a multiple')} />
    </>
  );
};

// ---------- asked ----------
const ROWS: { d: number[]; sum: string; y: number; dupes?: number[]; fail: 'none' | 'diff' | 'sum' }[] = [
  { d: [6, 3, 1, 2], sum: '6 + 3 + 1 + 2 = 12', y: 260, fail: 'none' },
  { d: [3, 5, 3, 1], sum: '3 + 5 + 3 + 1 = 12', y: 460, dupes: [0, 2], fail: 'diff' },
  { d: [2, 4, 5, 6], sum: '2 + 4 + 5 + 6 = 17', y: 660, fail: 'sum' },
];
const Asked: SceneComponent = ({ scene }) => {
  const C1 = 1330, C2 = 1700;
  const tm = [
    { sum: at(scene, 0, 0.55), t1: at(scene, 0, 0.4), t2: at(scene, 0, 0.85) },
    { sum: at(scene, 1, 0.3), t1: at(scene, 1, 0.62), t2: at(scene, 1, 0.5) },
    { sum: at(scene, 2, 0.4), t1: at(scene, 2, 0.22), t2: at(scene, 2, 0.75) },
  ];
  return (
    <>
      <Lab x={C1} y={140} from={0} size={44} color={VIO}>all different?</Lab>
      <Lab x={C2} y={140} from={0} size={44} color={VIO}>multiple of 4?</Lab>
      {ROWS.map((r, k) => (
        <div key={k}>
          {r.d.map((n, i) => (
            <Die key={i} cx={190 + i * 112} cy={r.y + 50} s={96} n={n} from={at(scene, k)} />
          ))}
          {r.dupes?.map((i) => <Ring key={i} cx={190 + i * 112} cy={r.y + 50} r={64} from={tm[k].t1 - 6} color={RED} />)}
          <Eq x={670} y={r.y + 4} from={tm[k].sum} tex={r.sum.replace(/(\d+)$/, (m) => (r.fail === 'sum' ? rc(m) : m))} size={56} />
          {r.fail === 'diff' ? <Cross x={C1 - 40} y={r.y + 10} from={tm[k].t1} /> : <Tick x={C1 - 40} y={r.y + 10} from={tm[k].t1} />}
          {r.fail === 'sum' ? <Cross x={C2 - 40} y={r.y + 10} from={tm[k].t2} /> : <Tick x={C2 - 40} y={r.y + 10} from={tm[k].t2} />}
        </div>
      ))}
    </>
  );
};
const Pause: React.FC<{ scene: Scene; k: 2 | 5 }> = ({ scene, k }) => (
  <>
    <QCard w={1180} sz={48} y={140} k={k} />
    {k === 2 && <ChoiceRow x={60} y={450} size={56} />}
    {k === 5 && <Tag x={650} y={470} from={4} color={VIO} soft size={52}>Your turn</Tag>}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Totals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const flip = L(0, 0.3);
  const nx = (n: number) => 480 + 120 * (n - 10);
  return (
    <>
      {DX.map((x, i) => (
        <div key={i}>
          <Die cx={x} cy={220} s={120} n={D1[i]} to={flip} />
          <Tile n={D1[i]} cx={x} cy={220} from={flip} />
        </div>
      ))}
      <Lab x={960} y={300} from={L(0, 0.45)} size={52} color={VIO}>set = which numbers, any order</Lab>
      <Eq x={960} y={390} center from={L(1, 0.4)} tex={'1 + 2 + 3 + 4 = 10'} size={64} />
      <Eq x={960} y={480} center from={L(2, 0.4)} tex={'3 + 4 + 5 + 6 = 18'} size={64} />
      {f >= L(3, 0) && (
        <>
          <div style={{ position: 'absolute', left: nx(10) - 30, top: 695, width: nx(18) - nx(10) + 60, height: 8, borderRadius: 4, background: '#cfd4e2', opacity: ease(f, L(3, 0), 10) }} />
          {Array.from({ length: 9 }, (_, k) => k + 10).map((n) => (
            <Lab key={n} x={nx(n)} y={622} from={L(3, 0) + (n - 10)} size={56} color={(n === 12 && f >= ph(scene, 3, 'twelve')) || (n === 16 && f >= ph(scene, 3, 'sixteen')) ? OK : C.ink}>{n}</Lab>
          ))}
        </>
      )}
      <Ring cx={nx(12)} cy={656} r={52} from={ph(scene, 3, 'twelve')} />
      <Ring cx={nx(16)} cy={656} r={52} from={ph(scene, 3, 'sixteen')} />
    </>
  );
};
const TX = [460, 660, 860, 1060, 1260, 1460];
const Twelve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lock = L(2, 0.25);
  const e1 = L(1, 0.05), e2 = L(1, 0.5);
  return (
    <>
      <Lab x={960} y={130} from={0} size={72}>total <span style={{ color: GRN }}>12</span></Lab>
      {TX.map((x, i) => {
        const n = i + 1;
        return <Tile key={n} n={n} cx={x} cy={280} green={n <= 2 ? lock : INF} strike={n === 1 ? [e1, e2 - 8] : n === 2 ? [e2, L(2, 0)] : undefined} />;
      })}
      <Eq x={960} y={400} center from={e1 + 10} to={L(2, 0.1)} tex={T`2 + 3 + 4 + 5 = 14,\ ${rc('\\text{too big}')}`} size={60} />
      <Eq x={960} y={490} center from={e2 + 10} to={L(2, 0.1)} tex={T`1 + 3 + 4 + 5 = 13,\ ${rc('\\text{too big}')}`} size={60} />
      <Eq x={960} y={420} center from={ph(scene, 2, 'the other two')} tex={'12 - 3 = 9'} size={68} />
      <SetCard cx={560} y={620} nums={[1, 2, 3, 6]} from={ph(scene, 3, 'three and six')} />
      <SetCard cx={1360} y={620} nums={[1, 2, 4, 5]} from={ph(scene, 3, 'four and five')} />
    </>
  );
};
const Sixteen: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lock = L(2, 0.25);
  const e1 = L(1, 0.05), e2 = L(1, 0.5);
  return (
    <>
      <Lab x={960} y={130} from={0} size={72}>total <span style={{ color: GRN }}>16</span></Lab>
      <SetCard cx={260} y={370} nums={[1, 2, 3, 6]} s={78} from={0} />
      <SetCard cx={260} y={480} nums={[1, 2, 4, 5]} s={78} from={0} />
      {TX.map((x, i) => {
        const n = i + 1;
        return <Tile key={n} n={n} cx={x} cy={280} green={n >= 5 ? lock : INF} strike={n === 6 ? [e1, e2 - 8] : n === 5 ? [e2, L(2, 0)] : undefined} />;
      })}
      <Eq x={1150} y={400} center from={e1 + 10} to={L(2, 0.1)} tex={T`5 + 4 + 3 + 2 = 14,\ ${rc('\\text{too small}')}`} size={60} />
      <Eq x={1150} y={490} center from={e2 + 10} to={L(2, 0.1)} tex={T`6 + 4 + 3 + 2 = 15,\ ${rc('\\text{too small}')}`} size={60} />
      <Eq x={1150} y={420} center from={ph(scene, 2, 'the other two')} tex={'16 - 11 = 5'} size={68} />
      <SetCard cx={760} y={620} nums={[1, 4, 5, 6]} from={ph(scene, 3, 'one and four')} />
      <SetCard cx={1260} y={620} nums={[2, 3, 5, 6]} from={ph(scene, 3, 'two and three')} />
      <Tag x={1660} y={632} from={ph(scene, 3, 'four in all')} color={OK} size={56}>4 sets</Tag>
    </>
  );
};
const ORD = [[6, 3, 1, 2], [1, 2, 3, 6], [3, 6, 2, 1]];
const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const oa = [L(0, 0.02), L(0, 0.11), L(0, 0.2)];
  const diceEnd = L(0, 0.3);
  const k = oa.filter((x) => f >= x).length - 1;
  const ch = [L(0, 0.45), L(0, 0.62), L(0, 0.78), L(0, 0.9)];
  const clr = L(4, 0);
  return (
    <>
      <SetCard cx={960} y={130} nums={[1, 2, 3, 6]} s={72} from={0} to={diceEnd} />
      {k >= 0 && DX.map((x, i) => <Die key={i} cx={x} cy={360} s={120} n={ORD[Math.min(k, 2)][i]} to={diceEnd} />)}
      {DX.map((x, i) => (
        <div key={i}>
          <Pop x={x - 75} y={300} from={diceEnd} to={clr}>
            <div style={{ width: 150, height: 120, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 24 }} />
          </Pop>
          <Lab x={x} y={430} from={diceEnd} to={clr} size={44} color={C.muted}>die {i + 1}</Lab>
          <Lab x={x} y={475} from={ch[i]} to={clr} size={56} color={OK}>{i === 0 ? '4 choices' : String(4 - i)}</Lab>
        </div>
      ))}
      <Eq x={960} y={570} center from={ph(scene, 1, 'twenty-four')} to={clr} tex={T`4 \times 3 \times 2 \times 1 = ${gc(24)}`} size={64} />
      <Eq x={960} y={660} center from={ph(scene, 2, 'ninety-six')} to={clr} tex={T`4 \times 24 = 96`} size={64} />
      <Eq x={960} y={750} center from={ph(scene, 3, 'six times six')} to={clr} tex={T`6 \times 6 \times 6 \times 6 = 1296`} size={64} />
      <EqSplit x={420} y={330} size={84} parts={[['\\dfrac{96}{1296}', L(4, 0.05)], ['= \\dfrac{96 \\div 48}{1296 \\div 48}', L(4, 0.2)], ['= \\dfrac{2}{27}', L(4, 0.55)]]} />
      <Badge x={1700} y={420} value="D" start={lineEnd(scene, 4) - 10} />
      <ChoiceRow x={150} y={640} size={56} start={L(4, 0.3)} hl={3} hlFrom={lineEnd(scene, 4) - 10} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const LeftOut: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = L(0, 0.45), p = L(1, 0.4);
  const out3 = L(3, 0);
  const vals = [6, 3, 1, 2];
  return (
    <>
      {TX.map((x, i) => {
        const n = i + 1;
        const used = vals.includes(n);
        return (
          <div key={n}>
            <Tile n={n} cx={x} cy={230} green={used ? g : INF} violet={used ? INF : p} to={out3} />
            {!used && <Lab x={x} y={118} from={g} to={p} size={72} color={VIO}>?</Lab>}
          </div>
        );
      })}
      {DX.map((x, i) => <Die key={i} cx={x} cy={470} s={130} n={vals[i]} to={out3} from={g - 6} />)}
      <Lab x={1160} y={300} from={p} to={out3} size={52} color={VIO}>left out</Lab>
      <Eq x={960} y={580} center from={L(2, 0.05)} to={out3} tex={'1 + 2 + 3 + 4 + 5 + 6 = 21'} size={64} />
      <Eq x={960} y={668} center from={L(2, 0.4)} to={out3} tex={T`\text{dice total} = 21 - ${vc('\\text{left-out pair}')}`} size={60} />
      <Eq x={960} y={756} center from={L(2, 0.75)} to={out3} tex={T`21 - ${vc('(4 + 5)')} = 12`} size={60} />
      <Eq x={960} y={140} center from={L(3, 0.08)} tex={T`21 = ${gc(20)} + 1`} size={72} />
      <Lab x={990} y={235} from={L(3, 0.2)} size={48} color={GRN}>20 = multiple of 4</Lab>
      {[0, 1, 2, 3, 4].map((gi) => (
        <Pop key={gi} x={330 + gi * 220} y={330} from={L(3, 0.15) + gi * 9}>
          <div style={{ display: 'grid', gridTemplateColumns: '46px 46px', gap: 10, padding: 12, border: `4px solid ${GRN}`, borderRadius: 18, background: '#fff' }}>
            {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 46, height: 46, borderRadius: '50%', background: GRN }} />)}
          </div>
        </Pop>
      ))}
      <Pop x={1500} y={330} from={L(3, 0.45)}>
        <div style={{ width: 46, height: 46, marginTop: 40, borderRadius: '50%', background: VIO }} />
      </Pop>
      <Lab x={660} y={510} from={L(3, 0.3)} size={48} color={GRN}>five groups of 4</Lab>
      <Lab x={1523} y={510} from={L(3, 0.45)} size={48} color={VIO}>1 single</Lab>
      <Eq x={960} y={620} center from={L(4, 0.1)} tex={T`${vc('\\text{left-out pair}')} = (\text{multiple of } 4) + 1`} size={60} />
    </>
  );
};
// pair grid: cell (a, b), a < b
const cx0 = (b: number) => 1000 + 130 * (b - 2);
const cy0 = (a: number) => 230 + 110 * (a - 1);
const CELLS: [number, number][] = [];
for (let a = 1; a <= 5; a++) for (let b = a + 1; b <= 6; b++) CELLS.push([a, b]);
const GOOD = new Set(['1,4', '2,3', '3,6', '4,5']);
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g14 = ph(scene, 1, 'one and four'), g23 = ph(scene, 1, 'two and three');
  const g36 = ph(scene, 1, 'three and six'), g45 = ph(scene, 1, 'four and five');
  const gAt: Record<string, number> = { '1,4': g14, '2,3': g23, '3,6': g36, '4,5': g45 };
  const pulse = (i: number) => {
    const s = L(4, 0.08) + i * 3;
    return Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22)));
  };
  const nx = (n: number) => 200 + 84 * (n - 3);
  const ex = L(3, 0);
  return (
    <>
      {[2, 3, 4, 5, 6].map((b) => <Lab key={b} x={cx0(b) + 60} y={168} from={0} size={48} color={MET}>{b}</Lab>)}
      {[1, 2, 3, 4, 5].map((a) => <Lab key={a} x={cx0(a + 1) - 36} y={cy0(a) + 22} from={0} size={48} color={MET}>{a}</Lab>)}
      {CELLS.map(([a, b], i) => {
        const key = `${a},${b}`;
        const good = GOOD.has(key) && f >= gAt[key];
        const p = pulse(i);
        return (
          <div key={key} style={{ position: 'absolute', left: cx0(b), top: cy0(a), width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, background: good ? GRN : '#fff', border: `4px solid ${good ? GRN : '#cfd4e2'}`, color: good ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${1 + 0.18 * p})`, boxShadow: p > 0.05 ? `0 0 22px ${VIO}` : 'none', opacity: ease(f, 0, 10) }}>
            {a}, {b}
          </div>
        );
      })}
      <Eq x={160} y={200} from={L(0, 0.1)} to={ex} tex={'\\text{smallest } 1 + 2 = 3'} size={50} />
      <Eq x={160} y={280} from={L(0, 0.4)} to={ex} tex={'\\text{largest } 5 + 6 = 11'} size={50} />
      {[3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => (
        <Lab key={n} x={nx(n)} y={380} from={L(0, 0.55) + (n - 3) * 2} to={ex} size={50} color={n === 5 || n === 9 ? OK : C.ink}>{n}</Lab>
      ))}
      <Ring cx={nx(5)} cy={410} r={42} from={ph(scene, 0, 'five or nine')} to={ex} />
      <Ring cx={nx(9)} cy={410} r={42} from={ph(scene, 0, 'five or nine') + 12} to={ex} />
      <Eq x={160} y={470} from={g14} to={ex} tex={T`1 + 4 = 5,\quad 2 + 3 = 5`} size={52} />
      <Eq x={160} y={545} from={g36} to={ex} tex={T`3 + 6 = 9,\quad 4 + 5 = 9`} size={52} />
      <Eq x={160} y={655} from={L(2, 0.5)} to={ex} tex={'\\dfrac{4}{15}'} size={56} color={OK} />
      <Lab x={330} y={720} from={L(2, 0.7)} to={ex} size={48} color={C.muted} center={false}>when all four differ</Lab>
      {/* line 3: two sample pairs */}
      <Ring cx={cx0(5) + 60} cy={cy0(4) + 50} r={70} from={L(3, 0.1)} color={AMB} />
      <Ring cx={cx0(2) + 60} cy={cy0(1) + 50} r={70} from={L(3, 0.4)} color={AMB} />
      <Tag x={160} y={250} from={L(3, 0.1)} color={VIO} soft size={50} center={false}>4, 5</Tag>
      <Eq x={330} y={250} from={L(3, 0.2)} tex={'\\to'} size={60} />
      {[1, 2, 3, 6].map((n, i) => <Tile key={n} n={n} cx={480 + i * 100} cy={285} s={88} from={L(3, 0.2) + 3 * i} />)}
      <Lab x={680} y={350} from={L(3, 0.6)} size={48} color={GRN}>24 orders</Lab>
      <Tag x={160} y={490} from={L(3, 0.4)} color={VIO} soft size={50} center={false}>1, 2</Tag>
      <Eq x={330} y={490} from={L(3, 0.5)} tex={'\\to'} size={60} />
      {[3, 4, 5, 6].map((n, i) => <Tile key={n} n={n} cx={480 + i * 100} cy={525} s={88} from={L(3, 0.5) + 3 * i} />)}
      <Lab x={680} y={590} from={L(3, 0.8)} size={48} color={GRN}>24 orders</Lab>
      <Lab x={500} y={760} from={L(4, 0.3)} size={60} color={VIO}>equally likely</Lab>
    </>
  );
};
const Chance: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const fr = ['\\dfrac{6}{6}', '\\dfrac{5}{6}', '\\dfrac{4}{6}', '\\dfrac{3}{6}'];
  const fa = [L(1, 0.02), ph(scene, 1, 'five safe'), ph(scene, 1, 'the third'), ph(scene, 1, 'the fourth')];
  const clr = L(4, 0);
  const dice = [5, 2, 5, 4];
  return (
    <>
      {DX.map((x, i) => (
        <div key={i}>
          <Pop x={x - 65} y={125} from={L(0, 0.3) + 6 * i} to={clr}>
            <div style={{ width: 130, height: 130, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 26 }} />
          </Pop>
          <Eq x={x} y={270} center from={fa[i]} to={clr} tex={fr[i]} size={64} color={i === 0 ? MET : C.ink} />
        </div>
      ))}
      <Lab x={DX[0]} y={445} from={fa[0]} to={clr} size={44} color={C.muted}>anything</Lab>
      <Eq x={780} y={540} center from={L(2, 0.35)} to={clr} tex={T`\dfrac{5}{6} \times \dfrac{4}{6} \times \dfrac{3}{6} = ${gc('\\dfrac{5}{18}')}`} size={64} />
      <Eq x={1480} y={540} center from={L(3, 0.1)} to={clr} tex={T`\dfrac{5}{18} < \dfrac{1}{3}`} size={72} />
      {dice.map((n, i) => <Die key={i} cx={1540 + i * 100} cy={190} s={84} n={n} from={L(3, 0.4)} to={clr} ring={i === 0 || i === 2 ? AMB : undefined} />)}
      <Eq x={1690} y={250} center from={ph(scene, 3, 'two dice')} to={clr} tex={T`\text{match: } \dfrac{13}{18}`} size={56} />
      <EqSplit x={960} y={240} center size={72} parts={[['\\dfrac{5}{18}', L(4, 0.05)], ['\\times \\dfrac{4}{15}', L(4, 0.25)], ['= \\dfrac{20}{270}', L(4, 0.55)], ['= \\dfrac{2}{27}', L(4, 0.7)]]} />
      <Lab x={560} y={450} from={L(4, 0.1)} size={48} color={C.muted}>all different</Lab>
      <Lab x={850} y={450} from={L(4, 0.3)} size={48} color={C.muted}>good pair</Lab>
      <Pop x={960} y={620} center from={L(5, 0.15)}>
        <div style={{ background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '24px 48px', fontSize: 56, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
          Taking most of a small group? <span style={{ color: VIO }}>List who's left out.</span>
        </div>
      </Pop>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; from: number; to?: number; h?: number }> = ({ letter, from, to, h = 400 }) => (
  <>
    <Card x={210} y={180} w={1500} h={h} from={from} to={to} />
    <Tag x={290} y={210} from={from + 4} to={to} color={RED} size={60}>{letter}</Tag>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const bx = (k: number) => 300 + k * 90;
  return (
    <>
      <TrapCard letter="A" from={L(0)} to={L(1)} />
      <Tag x={520} y={330} from={L(0, 0.25)} to={L(1)} color={OK} soft size={48}>4 sets</Tag>
      <Eq x={960} y={260} center from={L(0, 0.4)} to={L(1)} tex={T`\dfrac{4}{1296} = ${rc('\\dfrac{1}{324}')}`} size={80} />
      <Tag x={1500} y={330} from={L(0, 0.7)} to={L(1)} color={MET} soft dashed size={52}>× 24 orders</Tag>

      <TrapCard letter="B" from={L(1)} to={L(2)} h={520} />
      <Tag x={960} y={215} from={L(1, 0.3)} to={L(2)} color={VIO} soft size={48}>one total only</Tag>
      <Eq x={960} y={305} center from={L(1, 0.45)} to={L(2)} tex={T`2 \times 24 = 48`} size={72} />
      <Eq x={960} y={440} center from={L(1, 0.6)} to={L(2)} tex={T`\dfrac{48}{1296} = ${rc('\\dfrac{1}{27}')}`} size={80} />

      <TrapCard letter="C" from={L(2)} to={L(4)} h={640} />
      <Eq x={960} y={215} center from={L(2, 0.4)} to={L(4)} tex={T`\dfrac{5}{18} \times \dfrac{1}{4} = ${rc('\\dfrac{5}{72}')}`} size={64} />
      <Eq x={960} y={395} center from={L(3, 0.15)} to={L(4)} tex={T`${gc('\\dfrac{4}{15}')} > \dfrac{1}{4}`} size={64} />
      {f >= L(3, 0.3) && f < L(4) && (
        <>
          {Array.from({ length: 15 }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: bx(k), top: 610, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${k < 4 ? GRN : '#cfd4e2'}`, background: k < 4 ? GRN : '#fff', opacity: ease(f, L(3, 0.3) + k, 8) * (1 - ease(f, L(4) - 7, 7)) }} />
          ))}
          <div style={{ position: 'absolute', left: bx(0) + 3.75 * 90 - 4, top: 592, width: 8, height: 120, borderRadius: 4, background: RED, opacity: ease(f, L(3, 0.6), 8) }} />
          <Lab x={bx(0) + 3.75 * 90} y={716} from={L(3, 0.6)} to={L(4)} size={48} color={RED}>1/4 mark</Lab>
        </>
      )}
      <TrapCard letter="E" from={L(4)} h={400} />
      <Eq x={960} y={225} center from={L(4, 0.2)} tex={T`${rc('\\dfrac{4}{15}')}`} size={96} />
      <Tag x={1300} y={330} from={L(4, 0.5)} color={MET} soft dashed size={52}>× 5/18</Tag>
      <Lab x={960} y={500} from={L(4, 0.35)} size={48} color={C.muted}>when all four differ</Lab>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Tag x={960} y={170} from={0} color={VIO} size={56}>Your turn</Tag>
    <QCard x={110} y={290} w={1700} sz={56} k={5} start={4} m3={at(scene, 1, 0.1)} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const nx = (n: number) => 480 + 120 * (n - 10);
  const clr = L(4, 0);
  return (
    <>
      <Win to={clr}><div style={{ position: 'absolute', left: nx(10) - 30, top: 288, width: nx(18) - nx(10) + 60, height: 8, borderRadius: 4, background: '#cfd4e2' }} /></Win>
      {Array.from({ length: 9 }, (_, k) => k + 10).map((n) => (
        <Lab key={n} x={nx(n)} y={215} from={L(0, 0.1) + (n - 10)} to={clr} size={56} color={(n === 10 && f >= ph(scene, 0, 'ten or fifteen')) || (n === 15 && f >= ph(scene, 0, 'ten or fifteen') + 14) ? OK : C.ink}>{n}</Lab>
      ))}
      <Ring cx={nx(10)} cy={248} r={50} from={ph(scene, 0, 'ten or fifteen')} to={clr} />
      <Ring cx={nx(15)} cy={248} r={50} from={ph(scene, 0, 'ten or fifteen') + 14} to={clr} />
      <Eq x={200} y={370} from={L(1, 0.05)} to={clr} tex={T`21 - 10 = ${vc(11)}`} size={64} />
      <Tile n={5} cx={860} cy={400} from={ph(scene, 1, 'five and six')} violet={ph(scene, 1, 'five and six')} to={clr} />
      <Tile n={6} cx={980} cy={400} from={ph(scene, 1, 'five and six') + 5} violet={ph(scene, 1, 'five and six') + 5} to={clr} />
      <Eq x={200} y={500} from={L(2, 0.05)} to={clr} tex={T`21 - 15 = ${vc(6)}`} size={64} />
      <SetCard cx={900} y={480} nums={[1, 5]} s={80} tone="violet" border={VIO} from={ph(scene, 2, 'one and five')} to={clr} />
      <SetCard cx={1250} y={480} nums={[2, 4]} s={80} tone="violet" border={VIO} from={ph(scene, 2, 'two and four')} to={clr} />
      <Tile n={3} cx={860} cy={680} from={L(3, 0.05)} red={L(3, 0.05)} to={clr} />
      <Tile n={3} cx={980} cy={680} from={L(3, 0.1)} red={L(3, 0.1)} to={clr} />
      <Cross x={1060} y={635} from={L(3, 0.3)} to={clr} />
      <Lab x={1240} y={650} from={L(3, 0.5)} to={clr} size={48} color={RED} center={false}>same number twice</Lab>
      <Eq x={960} y={290} center from={L(4, 0.2)} tex={T`3 \times 24 = 72`} size={72} />
      <EqSplit x={960} y={430} center size={84} parts={[['\\dfrac{72}{1296}', L(4, 0.65)], ['= \\dfrac{1}{18}', L(5, 0.2)]]} />
      <Badge x={1620} y={470} value="1/18" start={lineEnd(scene, 5) - 6} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {TX.map((x, i) => {
        const n = i + 1;
        const out = n === 4 || n === 5;
        return <Tile key={n} n={n} cx={x} cy={250} green={out ? INF : L(0, 0.15)} violet={out ? L(0, 0.45) : INF} />;
      })}
      <Lab x={1160} y={330} from={L(0, 0.5)} size={56} color={VIO}>count these</Lab>
      <Eq x={960} y={520} center from={L(1, 0.25)} tex={T`4 \times 3 \times 2 \times 1 = ${gc('24 \\text{ orders}')}`} size={72} />
      <Lab x={960} y={640} from={L(1, 0.15)} size={52} color={C.muted}>same 4 numbers</Lab>
      <SignOff start={L(2, 0.1)} text="Keep that pencil rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} k={2} />,
  'sol1-totals': Totals,
  'sol1-twelve': Twelve,
  'sol1-sixteen': Sixteen,
  'sol1-orders': Orders,
  'sol2-leftout': LeftOut,
  'sol2-pairs': Pairs,
  'sol2-chance': Chance,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} k={5} />,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four tumbled dice, no total, no left-out numbers, no fraction, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Lucky', <span key="r" style={{ color: RED }}>roll?</span>]}>
    <div style={{ display: 'grid', gridTemplateColumns: '270px 270px', gap: 36 }}>
      {[6, 3, 1, 2].map((n, i) => <DieFace key={i} n={n} s={270} style={{ transform: `rotate(${[-9, 6, 5, -7][i]}deg)` }} />)}
    </div>
  </ThumbFrame>
);

export type { Scene };
void Tick;
