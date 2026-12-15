import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-candy-empty-pile';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const DOT = '#9aa5bd';
const CANDY = ['#ff6b8b', '#ffb703', '#3c83f6', '#0cc281', '#7b61ff'];

// ---------- word timing (words.json: frame of each spoken word inside its line) ----------
type Words = Record<string, [string, number][]>;
const WN: Words = {};
for (const [k, v] of Object.entries(WORDS as unknown as Record<string, unknown>)) {
  if (k.endsWith(':segs')) continue;
  // "thirty-six" -> thirty, six at the same frame
  WN[k] = (v as [string, number][]).flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p) => [p, fr] as [string, number]));
}
/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WN[`${s.id}:${i}`];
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WN[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, W('text') is plain text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, right = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : right ? '-100%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7))}}>{children}</div>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};
void Strike;

const Full: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style }}>{children}</svg>
);

// ---------- kids, bowls, candies ----------
const Candy: React.FC<{ x: number; y: number; c: number; s?: number }> = ({ x, y, c, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <polygon points="-27,-11 -13,0 -27,11" fill={CANDY[c % 5]} />
    <polygon points="27,-11 13,0 27,11" fill={CANDY[c % 5]} />
    <circle r={17} fill={CANDY[c % 5]} stroke="#fff" strokeWidth={3} />
    <path d="M-8,-8 Q0,-14 8,-8" stroke="#fff" strokeWidth={3} fill="none" />
  </g>
);

const Avatar: React.FC<{ x: number; y: number; r?: number; col: string; fill?: string }> = ({ x, y, r = 70, col, fill = '#fff' }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={fill} stroke={col} strokeWidth={8} />
    <circle cx={-r * 0.32} cy={-r * 0.12} r={r * 0.08} fill={C.ink} />
    <circle cx={r * 0.32} cy={-r * 0.12} r={r * 0.08} fill={C.ink} />
    <path d={`M${-r * 0.35},${r * 0.2} Q0,${r * 0.55} ${r * 0.35},${r * 0.2}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

const BOWL_X = [480, 960, 1440];
// where the 10 candies land (dropped alternately into bowl 0 and bowl 1: 6 + 4, bowl 2 stays empty)
const SPOTS: { b: number; dx: number; dy: number }[] = [
  { b: 0, dx: -75, dy: 0 }, { b: 1, dx: -60, dy: 0 }, { b: 0, dx: -25, dy: 0 }, { b: 1, dx: -10, dy: 0 }, { b: 0, dx: 25, dy: 0 },
  { b: 1, dx: 40, dy: 0 }, { b: 0, dx: 75, dy: 0 }, { b: 1, dx: -35, dy: -28 }, { b: 0, dx: -50, dy: -28 }, { b: 0, dx: 0, dy: -28 },
];
const Bag: React.FC<{ label?: string; labelAt?: number; x?: number; y?: number; s?: number }> = ({ label, labelAt = 0, x = 960, y = 0, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-80,200 L-62,310 Q0,335 62,310 L80,200 Z" fill="#f4b942" stroke="#d99a1c" strokeWidth={5} />
      <polygon points="-60,200 0,152 60,200" fill="#f4b942" stroke="#d99a1c" strokeWidth={5} />
      {label && f >= labelAt && (
        <g transform={`translate(0 262) scale(${Math.min(1.1, pop(f, labelAt))})`}>
          <circle r={58} fill={GRN} />
          <text textAnchor="middle" y={25} fontSize={72} fontWeight={900} fill="#fff">{label}</text>
        </g>
      )}
    </g>
  );
};

/** Dax + two sisters behind three bowls, a candy bag above. mode: drop = 10 candies fall in (6 + 4 + none), done = already in, empty = none. */
const KidsArt: React.FC<{ mode: 'drop' | 'done' | 'empty'; dropAt?: number; bag?: string; bagAt?: number; zeroAt?: number; tx?: number; ty?: number; s?: number; named?: boolean; showNone?: boolean }> = ({
  mode, dropAt = 0, bag, bagAt = 0, zeroAt = INF, tx = 0, ty = 0, s = 1, named = true, showNone = true,
}) => {
  const f = useCurrentFrame();
  return (
    <Full>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        <Bag label={bag} labelAt={bagAt} y={-40} />
        {BOWL_X.map((cx, b) => (
          <g key={b}>
            <Avatar x={cx} y={420} col={b === 0 ? GRN : VIO} fill={b === 0 ? 'rgba(12,194,129,0.14)' : 'rgba(123,97,255,0.14)'} />
            {b === 0 && named && <text x={cx} y={318} textAnchor="middle" fontSize={52} fontWeight={900} fill={GRN}>Dax</text>}
            <path d={`M${cx - 135},565 L${cx + 135},565 Q${cx + 135},670 ${cx},670 Q${cx - 135},670 ${cx - 135},565 Z`} fill="#fff" stroke="#cfd4e2" strokeWidth={6} />
          </g>
        ))}
        {SPOTS.map((sp, k) => {
          if (mode === 'empty') return null;
          const tx0 = BOWL_X[sp.b] + sp.dx, ty0 = 548 + sp.dy;
          let x = tx0, y = ty0;
          if (mode === 'drop') {
            const t0 = dropAt + k * 7;
            const t = Math.min(1, Math.max(0, (f - t0) / 16));
            if (f < t0) return null;
            x = 960 + (tx0 - 960) * t;
            y = 300 + (ty0 - 300) * t * t + -90 * Math.sin(Math.PI * t);
          }
          return <Candy key={k} x={x} y={y} c={k} s={1.25} />;
        })}
        {mode !== 'empty' && f >= zeroAt && (
          <g transform={`translate(1440 ${650}) scale(${Math.min(1.1, pop(f, zeroAt))})`}>
            <circle r={0} />
            <text textAnchor="middle" y={-4} fontSize={84} fontWeight={900} fill={RED}>0</text>
          </g>
        )}
        {mode !== 'empty' && showNone && f >= zeroAt && (
          <text x={1440} y={745} textAnchor="middle" fontSize={56} fontWeight={900} fill={RED} opacity={ease(f, zeroAt, 10)}>none</text>
        )}
      </g>
    </Full>
  );
};

// ---------- the triangle of splits ----------
type DS = { at?: number; cs?: [string, number][]; rings?: [string, number, number?][]; pulse?: number } | null;
const triPos = (n: number, r: number, i: number, cx: number, base: number, k: number) => ({ x: cx + (i - (n - r) / 2) * 56 * k, y: base - r * 48.5 * k });
const Tri: React.FC<{ n?: number; cx?: number; base?: number; k?: number; spec: (r: number, i: number, j: number) => DS; end?: number }> = ({ n = 10, cx = 560, base = 820, k = 1, spec, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const dots: React.ReactNode[] = [];
  for (let r = 0; r <= n; r++) {
    for (let i = 0; i <= n - r; i++) {
      const d = spec(r, i, n - r - i);
      if (!d) continue;
      const a = d.at ?? 0;
      if (f < a) continue;
      const { x, y } = triPos(n, r, i, cx, base, k);
      let fill = DOT;
      for (const [c, t] of d.cs ?? []) if (f >= t) fill = c;
      const sc = Math.min(1.15, pop(f, a)) * (d.pulse !== undefined && f >= d.pulse && f < d.pulse + 24 ? 1 + 0.5 * Math.sin((Math.PI * (f - d.pulse)) / 24) : 1);
      dots.push(
        <g key={`${r}-${i}`} transform={`translate(${x} ${y})`}>
          <circle r={13 * k * sc} fill={fill} />
          {(d.rings ?? []).map(([c, t0, t1], q) => (f >= t0 && f < (t1 ?? INF) ? <circle key={q} r={(21 + q * 9) * k} fill="none" stroke={c} strokeWidth={Math.max(3, 6 * k)} opacity={ease(f, t0, 8)} /> : null))}
        </g>,
      );
    }
  }
  return <Full style={{ opacity: 1 - ease(f, end - 7, 7) }}>{dots}</Full>;
};

/** Thick glow along one side of the triangle, drawn from the first dot to the last. */
const EdgeGlow: React.FC<{ n?: number; cx?: number; base?: number; k?: number; side: 'bottom' | 'left' | 'right'; start: number; end?: number; color?: string; dur?: number; skipCorners?: boolean; width?: number }> = ({
  n = 10, cx = 560, base = 820, k = 1, side, start, end = INF, color = GRN, dur = 18, skipCorners = false, width = 26,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts: [number, number][] = [];
  for (let q = skipCorners ? 1 : 0; q <= (skipCorners ? n - 1 : n); q++) {
    const p = side === 'bottom' ? triPos(n, 0, q, cx, base, k) : side === 'left' ? triPos(n, q, 0, cx, base, k) : triPos(n, q, n - q, cx, base, k);
    pts.push([p.x, p.y]);
  }
  const d = pts.map(([x, y], q) => `${q ? 'L' : 'M'}${x},${y}`).join(' ');
  return (
    <Full style={{ opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)) }}>
      <path d={d} fill="none" stroke={color} strokeOpacity={0.4} strokeWidth={width * k} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} />
    </Full>
  );
};

const Outline: React.FC<{ start: number; cx?: number; base?: number; end?: number }> = ({ start, cx = 560, base = 820, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = triPos(10, 10, 0, cx, base, 1), b = triPos(10, 0, 0, cx, base, 1), c = triPos(10, 0, 10, cx, base, 1);
  const d = `M${a.x},${a.y - 34} L${c.x + 32},${c.y + 22} L${b.x - 32},${b.y + 22} Z`;
  return (
    <Full style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={d} fill="none" stroke={C.muted} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 24)} />
    </Full>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; right?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, right = false, children }) => (
  <Label x={x} y={y} start={start} end={end} size={52} color={color} right={right}>{children}</Label>
);

const Legend: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: 140, fontSize: 50, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) }}>(Dax, Fern, June)</div>;
};

const NameChip: React.FC<{ x: number; y: number; name: string; col: string; start: number; nameAt?: number; r?: number }> = ({ x, y, name, col, start, nameAt, r = 55 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <>
      <Full style={{ transform: `scale(1)`, opacity: ease(f, start, 6) }}>
        <g transform={`translate(${x} ${y}) scale(${p})`}><Avatar x={0} y={0} r={r} col={col} fill="#fff" /></g>
      </Full>
      {nameAt !== undefined && <Label x={x} y={y + r + 14} center start={nameAt} size={52} color={col} weight={900}>{name}</Label>}
    </>
  );
};

// ---------- the question card and the choice row ----------
const CHOICES = ['11', '30', '33', '36', '66'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Three kids')} share {mk(m2, '10 identical candies')}. In how many ways can they share the candies so that {mk(m3, 'at least one kid gets no candies')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 10 }}>{LET[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const ten = wf(scene, 0, 'ten');
  return <KidsArt mode="drop" dropAt={ten + 8} bag="10" bagAt={ten} zeroAt={wf(scene, 0, 'none')} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'eleven'), wf(scene, 3, 'thirty'), wf(scene, 3, 'thirty three'), wf(scene, 3, 'thirty six'), wf(scene, 3, 'sixty six')];
  return (
    <>
      <KidsArt mode="done" bag="10" bagAt={0} zeroAt={0} tx={288 * k} ty={-38 * k} s={1 - 0.3 * k} named={false} showNone={false} />
      <QCard y={460} w={1800} sz={56} m1={wf(scene, 1, 'three kids')} m2={wf(scene, 1, 'ten identical')} m3={wf(scene, 2, 'at least')} />
      <ChoiceRow x={60} y={690} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 1, 'the three'), t7 = wf(scene, 1, 'the seven');
  const chip = (x: number, col: string, s: number, who: string, num: string | null, numAt: number) => (
    <div style={{ position: 'absolute', left: x, top: 580, display: 'flex', alignItems: 'center', gap: 12, fontSize: 52, fontWeight: 800, opacity: ease(f, s, 8) }}>
      <span style={{ color: col }}>{who}</span>
      {num !== null ? <span style={{ background: col, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 56, fontWeight: 900, opacity: ease(f, numAt, 8) }}>{num}</span> : <svg width={70} height={50} viewBox="0 0 70 50"><path d="M5,8 L65,8 Q65,46 35,46 Q5,46 5,8 Z" fill="#fff" stroke="#cfd4e2" strokeWidth={5} /></svg>}
    </div>
  );
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={345} size={48} />
      <Chip x={60} y={455} start={wf(scene, 0, 'only the amounts')} color={GRN} soft size={50}>Identical candies: only the amounts matter</Chip>
      <Full style={{ opacity: ease(f, wf(scene, 0, 'identical candies'), 10) }}>
        <Candy x={1640} y={490} c={0} s={1.2} />
        <text x={1730} y={510} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>=</text>
        <Candy x={1820} y={490} c={0} s={1.2} />
      </Full>
      {/* two splits, different kids */}
      {chip(60, GRN, t3 - 6, 'Dax', '3', t3)}
      {chip(330, VIO, t3 - 6, 'sister', '7', t7)}
      {chip(720, VIO, t3 - 6, 'sister', null, 0)}
      <Label x={960} y={575} start={wf(scene, 1, 'matters')} size={64} color={RED} weight={900}>≠</Label>
      {(() => {
        const b = wf(scene, 1, 'matters');
        return (
          <>
            <div style={{ position: 'absolute', left: 1060, top: 580, display: 'flex', alignItems: 'center', gap: 12, fontSize: 52, fontWeight: 800, opacity: ease(f, b, 8) }}>
              <span style={{ color: GRN }}>Dax</span><span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 56, fontWeight: 900 }}>7</span>
              <span style={{ color: VIO, marginLeft: 12 }}>sister</span><span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 56, fontWeight: 900 }}>3</span>
              <span style={{ color: VIO, marginLeft: 12 }}>sister</span>
              <svg width={70} height={50} viewBox="0 0 70 50"><path d="M5,8 L65,8 Q65,46 35,46 Q5,46 5,8 Z" fill="#fff" stroke="#cfd4e2" strokeWidth={5} /></svg>
            </div>
          </>
        );
      })()}
      <Chip x={60} y={720} start={wf(scene, 2, 'zero')} color={OK} size={52}>0 is allowed</Chip>
      <Chip x={520} y={720} start={wf(scene, 2, 'at least')} color={VIO} soft size={52}>Goal: at least one pile empty</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={48} />
    <KidsArt mode="done" tx={-60} ty={520} s={0.42} named={false} showNone={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the opposite ----------
const Sol1All: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6);
  const a0 = w(2, 'takes zero'), b0 = w(2, 'to ten', 1);
  const a1 = w(3, 'gets one', 1), b1 = w(3, 'nine');
  const r2 = w(4, 'each extra');
  const apex = w(4, 'taking all', 1);
  const appear = (r: number, i: number) =>
    r === 0 ? a0 + (i * (b0 - a0)) / 10 : r === 1 ? a1 + (i * (b1 - a1)) / 9 : r < 10 ? r2 + (r - 2) * 12 : apex;
  const rowEnd = (r: number) => 560 + ((10 - r) / 2) * 56 + 44;
  return (
    <>
      <Tri spec={(r, i) => ({ at: Math.round(appear(r, i)), cs: [[DOT, 0]] })} />
      <Outline start={w(5, 'triangle')} />
      <Legend start={w(0, 'dax')} />
      {/* names */}
      <Win from={0} to={L7}>
        <NameChip x={1060} y={210} name="Dax" col={GRN} start={0} nameAt={0} />
        <NameChip x={1330} y={210} name="Fern" col={VIO} start={w(0, 'sisters')} nameAt={w(0, 'fern')} />
        <NameChip x={1600} y={210} name="June" col={VIO} start={w(0, 'sisters')} nameAt={w(0, 'june')} />
      </Win>
      {/* L2: every split - no empty pile = with an empty pile */}
      <Win from={0} to={L7}>
        <Label x={1000} y={360} start={w(1, 'count every')} size={58} weight={900}>Every split</Label>
        <Label x={1000} y={440} start={w(1, 'minus')} size={58} weight={900} color={VIO}>− no empty pile</Label>
        <Label x={1000} y={520} start={w(1, 'pile')} size={58} weight={900} color={GRN}>= with an empty pile</Label>
      </Win>
      {/* L3 tags */}
      <Tag x={285} y={745} right start={a0} end={L4 + 4} color={GRN}>(0, 0, 10)</Tag>
      <Tag x={862} y={690} start={b0} end={L4 + 4} color={GRN}>(0, 10, 0)</Tag>
      {/* row labels */}
      <Win from={0} to={L6}>
        <EqSplit x={rowEnd(0)} y={786} size={62} parts={[[W('Dax = 0'), w(2, 'dax gets zero')], [W('→ 11'), w(3, 'eleven')]]} color={GRN} />
        <EqSplit x={rowEnd(1)} y={737} size={62} parts={[[W('Dax = 1:'), w(3, 'dax gets one')], [W('9 left'), w(3, 'nine')], [W('→ 10'), w(3, 'ten ways')]]} color={VIO} />
        <EqSplit x={rowEnd(10) - 20} y={290} size={62} parts={[[W('Dax = 10'), w(4, 'all ten', 1)], [W('→ 1'), w(4, 'one way', 1)]]} color={VIO} />
      </Win>
      {/* L7 sum */}
      <EqSplit x={990} y={170} size={66} parts={[[T`11 \,+`, w(6, 'eleven')], [T`10 \,+`, w(6, 'ten')], [T`9 \,+`, w(6, 'nine')], [T`\cdots \,+`, w(6, 'all the way')], [T`1`, w(6, 'to one', 1)]]} />
      <EqSplit x={990} y={260} size={78} parts={[[T`=\ 66`, w(6, 'sixty six')]]} lastColor={OK} />
      {/* L8-9 candies and dividers */}
      {(() => {
        const L8 = at(scene, 7), L9 = at(scene, 8);
        const t10 = w(7, 'ten candies'), t2 = w(7, 'two dividers'), t12 = w(7, 'twelve spots');
        const SX = 1010, SY = 430, ST = 62;
        const sticks = [3, 9];
        let ci = 0;
        return (
          <>
            <Win from={t10 - 6} to={INF}>
              <Full>
                {Array.from({ length: 12 }, (_, q) => {
                  if (sticks.includes(q)) return null;
                  const cc = ci++;
                  return <FadeIn key={q} start={t10 + cc * 3}><Candy x={SX + q * ST + 28} y={SY} c={cc} s={0.9} /></FadeIn>;
                })}
                {sticks.map((q, k) => (
                  <FadeIn key={q} start={t2 + k * 8}><rect x={SX + q * ST + 22} y={SY - 34} width={12} height={68} rx={6} fill={RED} /></FadeIn>
                ))}
              </Full>
            </Win>
            <Label x={SX} y={SY + 62} start={t10 + 12} size={52} color={C.ink} weight={900}>10 candies</Label>
            <Label x={SX + 9 * ST} y={SY + 62} start={t2 + 8} size={52} color={RED} weight={900}>2 dividers</Label>
            <Label x={SX + 6.5 * ST} y={SY + 62} center start={t12} size={56} color={C.muted} weight={900}>12 spots</Label>
            <Label x={SX} y={SY + 385} start={w(8, 'twelve choose')} size={50} color={C.muted} weight={800}>pick 2 spots for the dividers</Label>
            <EqSplit x={SX} y={SY + 150} size={74} parts={[[T`\dbinom{12}{2} \,=`, w(8, 'twelve choose')], [T`66`, w(8, 'sixty six')]]} lastColor={OK} />
          </>
        );
      })()}
    </>
  );
};

const BlankThen: React.FC<{ to: number }> = ({ to }) => {
  const f = useCurrentFrame();
  if (f < to) return <span style={{ display: 'inline-block', width: 100, height: 76, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 16, verticalAlign: 'middle' }} />;
  return <span style={{ display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, to))})` }}><Tex tex="24" size={80} color={OK} /></span>;
};

const FadeIn: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <g opacity={ease(f, start, 8)}>{children}</g>;
};

const insideDot = (r: number, i: number, j: number) => r >= 1 && i >= 1 && j >= 1;
const INSIDE_AT = (scene: Scene): number[] => {
  const e = wf(scene, 2, 'eight plus seven'), s = wf(scene, 2, 'eight plus seven', 2), six = wf(scene, 2, 'plus six', 1), one = wf(scene, 2, 'down to one', 2);
  return [0, e, s, six, six + 7, six + 14, six + 21, six + 28, one];
};

const Sol1Full: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const ia = INSIDE_AT(scene);
  const edgeAt = w(3, 'edge has');
  const dim = 1;
  void dim;
  const AV = [{ x: 1090, n: 'Dax', c: GRN }, { x: 1390, n: 'Fern', c: VIO }, { x: 1690, n: 'June', c: VIO }];
  const f = useCurrentFrame();
  const fly = (k: number) => {
    const t0 = w(1, 'each kid') + k * 9;
    const t = Math.min(1, Math.max(0, (f - t0) / 20));
    return { t0, t };
  };
  return (
    <>
      <Tri spec={(r, i, j) => {
        const cs: [string, number][] = [[DOT, 0]];
        if (insideDot(r, i, j)) cs.push([VIO, ia[r]]);
        else cs.push([GRN, edgeAt]);
        return { at: 0, cs, pulse: !insideDot(r, i, j) ? edgeAt : undefined };
      }} />
      <Legend />
      <EqSplit x={1000} y={150} size={64} parts={[[W('Every kid gets at least'), w(0, 'every kid')], [W('1'), w(0, 'one')]]} color={VIO} />
      {/* L2: three candies from the bag, one to each avatar */}
      <Full>
        <Bag x={1390} y={170} s={0.5} />
        {AV.map((a, k) => (
          <g key={k}><Avatar x={a.x} y={450} r={55} col={a.c} /></g>
        ))}
        {AV.map((a, k) => {
          const { t0, t } = fly(k);
          if (f < t0) return null;
          return <Candy key={k} x={1390 + (a.x + 70 - 1390) * t} y={290 + (470 - 290) * t * t - 60 * Math.sin(Math.PI * t)} c={k} s={0.8} />;
        })}
      </Full>
      {AV.map((a, k) => (
        <Label key={k} x={a.x} y={520} center start={0} size={52} color={a.c} weight={900}>{a.n}</Label>
      ))}
      <Chip x={1560} y={262} start={w(1, 'seven')} color={VIO} size={56}>7 left</Chip>
      {/* L3: inside rows, counts, sum */}
      {[[1, '8', 'eight plus seven', 0], [2, '7', 'eight plus seven', 2], [3, '6', 'plus six', 1], [8, '1', 'down to one', 2]].map(([r, n, ph, sk]) => (
        <Label key={String(r)} x={560 + ((10 - (r as number)) / 2) * 56 + 40} y={820 - (r as number) * 48.5 - 32} start={ia[r as number]} size={52} color={VIO} weight={900}>{n as string}</Label>
      ))}
      <EqSplit x={1000} y={590} size={66} parts={[[T`8 \,+`, ia[1]], [T`7 \,+`, ia[2]], [T`6 \,+`, ia[3]], [T`\cdots \,+`, w(2, 'down to')], [T`1`, ia[8]], [T`=\ 36`, w(2, 'thirty six')]]} lastColor={VIO} />
      {/* L4 labels */}
      <Label x={1000} y={690} start={w(3, 'inside dots')} size={52} color={VIO} weight={900}>inside: every kid gets some</Label>
      <Label x={1000} y={750} start={w(3, 'a zero')} size={52} color={GRN} weight={900}>edge: there is a zero</Label>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const bAt = w(1, 'choice b');
  return (
    <>
      <Tri spec={(r, i, j) => ({ at: 0, cs: [[insideDot(r, i, j) ? VIO : GRN, 0]] })} />
      <Legend />
      <EqSplit x={1000} y={190} size={104} parts={[[T`66`, w(0, 'sixty six')], [T`-`, w(0, 'minus')], [T`36`, w(0, 'thirty six')]]} />
      <EqSplit x={1000} y={360} size={130} parts={[[T`=\ 30`, L2 + 2]]} lastColor={OK} />
      <ChoiceRow x={880} y={620} size={52} greenAt={bAt} start={0} />
      <Confetti x={1560} y={440} start={end} seed={14} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: walk the edges ----------
const isEdge = (r: number, i: number, j: number) => r === 0 || i === 0 || j === 0;
const Sol2Edges: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const trace = w(0, 'sits on');
  const corners = w(3, 'corners');
  const apexAt = w(4, 'ten', 0);
  const edgeFlash = w(4, 'sits on two', 2);
  const botAt = w(5, 'three corners', 2); // the bottom corners get the same ring
  const endEnd = lineEnd(scene, 6);
  return (
    <>
      <Tri spec={(r, i, j) => {
        const cs: [string, number][] = [[DOT, 0]];
        const corner = (r === 10) || (r === 0 && (i === 0 || j === 0));
        if (isEdge(r, i, j)) cs.push([GRN, w(0, 'so count') + 0]);
        if (r === 10) cs.push([RED, apexAt]);
        const rings: [string, number, number?][] = [];
        if (corner) rings.push([AMB, corners, corners + 40]);
        if (r === 10) rings.push([RED, apexAt, undefined]);
        if (r === 0 && (i === 0 || j === 0)) rings.push([RED, botAt, undefined]);
        return { at: 0, cs, rings, pulse: corner ? corners : isEdge(r, i, j) ? w(0, 'so count') : undefined };
      }} />
      <Legend />
      {/* L1 trace around the triangle, one side at a time */}
      <EdgeGlow side="bottom" start={trace} dur={22} />
      <EdgeGlow side="right" start={trace + 22} dur={22} />
      <EdgeGlow side="left" start={trace + 44} dur={22} />
      {/* L2-L3 side glows and labels */}
      <EdgeGlow side="bottom" start={w(1, 'dax gets zero')} end={L3} color={GRN} width={40} />
      <EdgeGlow side="left" start={w(2, 'fern gets zero')} end={L4} color={GRN} width={40} />
      <EdgeGlow side="right" start={w(2, 'june does')} end={L4} color={GRN} width={40} />
      <EqSplit x={870} y={786} size={62} end={L3} color={GRN} parts={[[W('Dax = 0:'), w(1, 'dax gets zero')], [W('11'), w(1, 'eleven')]]} />
      <EqSplit x={225} y={540} size={62} end={L4} color={GRN} parts={[[W('Fern = 0:'), w(2, 'fern gets zero')], [W('11'), w(2, 'eleven')]]} center />
      <EqSplit x={745} y={540} size={62} end={L4} color={GRN} parts={[[W('June = 0:'), w(2, 'june does')], [W('11'), w(2, 'eleven')]]} />
      {/* L4 */}
      <EqSplit x={1000} y={260} size={72} parts={[[T`3 \,\times`, w(3, 'three times')], [T`11 \,=`, w(3, 'times eleven', 1)], [T`33`, w(3, 'thirty three')]]} />
      {/* L5 */}
      <Tag x={600} y={285} start={apexAt} end={L6} color={RED}>(10, 0, 0)</Tag>
      <EdgeGlow side="left" start={edgeFlash} end={edgeFlash + 34} color={RED} dur={12} />
      <EdgeGlow side="right" start={edgeFlash} end={edgeFlash + 34} color={RED} dur={12} />
      <Chip x={800} y={365} start={w(4, 'twice')} end={L7} color={RED} size={56}>×2</Chip>
      {/* L6 */}
      <EqSplit x={1000} y={390} size={72} parts={[[T`33`, L6 + 2], [T`-`, w(5, 'take')], [T`3`, w(5, 'take three', 1)]]} />
      {/* L7 */}
      <EqSplit x={1000} y={520} size={104} parts={[[T`=\ 30`, L7 + 2]]} lastColor={OK} />
      <Chime start={endEnd} />
    </>
  );
};

const Sol2Cases: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const g0 = w(0, 'exactly one');
  const corners = w(3, 'corners');
  const end = lineEnd(scene, 3);
  return (
    <>
      <Tri spec={(r, i, j) => {
        const corner = (r === 10) || (r === 0 && (i === 0 || j === 0));
        const cs: [string, number][] = [[DOT, 0]];
        if (isEdge(r, i, j) && !corner) cs.push([GRN, g0]);
        if (corner) cs.push([AMB, corners]);
        return { at: 0, cs, pulse: corner ? corners : undefined, rings: corner ? [[AMB, corners, undefined]] : [] };
      }} />
      <Legend />
      <EdgeGlow side="bottom" start={g0} skipCorners dur={14} />
      <EdgeGlow side="left" start={g0 + 8} skipCorners dur={14} />
      <EdgeGlow side="right" start={g0 + 16} skipCorners dur={14} />
      <Chip x={1000} y={200} start={w(0, 'three ways')} end={L4} color={VIO} soft size={56}>pick the kid: 3</Chip>
      <Label x={1000} y={320} start={w(1, 'ten')} size={56} color={C.ink} weight={900} end={L4}>others split 10</Label>
      <Label x={870} y={788} start={w(1, 'one to nine')} size={56} color={GRN} weight={900} end={L4}>1 to 9</Label>
      <Win from={0} to={L4}>
        <EqSplit x={1000} y={420} size={72} parts={[[T`3 \,\times`, w(2, 'three times')], [T`9 \,=`, w(2, 'nine ways') + 2], [T`27`, w(2, 'twenty seven')]]} />
        <EqSplit x={1000} y={540} size={72} parts={[[T`27`, w(3, 'plus')], [T`+`, w(3, 'plus')], [T`3`, w(3, 'three corners')], [T`=`, w(3, 'three corners')], [T`30`, w(3, 'thirty')]]} lastColor={OK} />
      </Win>
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 1000, top: 260, width: 840, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '28px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Pick the edges when the zero cases are easy to see.<div style={{ color: RED, marginTop: 14 }}>Watch the corners!</div>
        </div>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; spec: (r: number, i: number, j: number) => DS; children?: React.ReactNode }> = ({ x, y, start, head, spec, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 320, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />
      <Tri n={10} cx={x + 170} base={y + 290} k={0.45} spec={(r, i, j) => ({ ...(spec(r, i, j) ?? {}), at: start })} />
      <div style={{ position: 'absolute', left: x + 340, top: y + 24, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 8), whiteSpace: 'nowrap' }}>{head}</div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const sE = 0, sD = at(scene, 2), sC = at(scene, 3), sA = at(scene, 5);
  const tE = w(0, 'sixty six');
  const tD = w(2, 'thirty six');
  const tC = w(3, 'thirty three');
  const tA = w(5, 'eleven');
  const corner = (r: number, i: number, j: number) => r === 10 || (r === 0 && (i === 0 || j === 0));
  const cornersAt = w(4, 'each corner');
  return (
    <>
      <TrapCard x={60} y={140} start={sE} head="E  66 ✗" spec={() => ({ cs: [[DOT, 0], [RED, tE]] })}>
        <Label x={400} y={260} w={500} start={w(0, 'counts every')} size={52}>counts every split</Label>
      </TrapCard>
      <TrapCard x={990} y={140} start={sD} head="D  36 ✗" spec={(r, i, j) => ({ cs: [[DOT, 0], ...(insideDot(r, i, j) ? ([[RED, tD]] as [string, number][]) : [])] })}>
        <Label x={1330} y={260} w={500} start={w(2, 'only the')} size={52}>only the inside dots</Label>
      </TrapCard>
      <TrapCard x={60} y={490} start={sC} head="C  33 ✗" spec={(r, i, j) => ({ cs: [[DOT, 0], ...(isEdge(r, i, j) ? ([[RED, tC]] as [string, number][]) : [])], rings: corner(r, i, j) ? [[AMB, cornersAt, undefined], [AMB, cornersAt, undefined]] : [] })}>
        <EqSplit x={400} y={585} size={64} parts={[[T`3 \,\times`, w(3, 'three ways')], [T`11`, w(4, 'eleven')]]} />
        <Label x={400} y={668} w={520} start={cornersAt} size={50} color={RED}>corners count twice</Label>
        <Tag x={400} y={735} start={w(4, 'ten zero zero')} color={RED}>(10, 0, 0)</Tag>
      </TrapCard>
      <TrapCard x={990} y={490} start={sA} head="A  11 ✗" spec={(r) => ({ cs: [[DOT, 0], ...(r === 0 ? ([[RED, tA]] as [string, number][]) : [])] })}>
        <Label x={1330} y={620} w={500} start={w(5, 'dax gets none')} size={52}>only Dax = 0</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ s1: number; s2: number; w?: number }> = ({ s1, s2, w = 1800 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 250, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4 }}>
      <span style={{ opacity: ease(f, s1, 10) }}>Three kids share 8 identical candies.</span>{' '}
      <span style={{ opacity: ease(f, s2, 10) }}>In how many ways can they share them so that at least one kid gets no candies?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VarCard s1={wf(scene, 0, 'three kids')} s2={wf(scene, 1, 'how many')} />
      <KidsArt mode="empty" bag="8" bagAt={wf(scene, 0, 'eight')} tx={307} ty={395} s={0.68} named={false} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard s1={0} s2={0} w={1240} />
    <KidsArt mode="empty" tx={60} ty={470} s={0.5} named={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const N = 8;
  const rowAt = (r: number) => {
    const a = w(0, 'nine plus', 0), b = w(0, 'eight', 0);
    return r === 0 ? a : r === 1 ? b : w(0, 'down to') + ((r - 2) * (w(0, 'one', 0, 0, 0) - w(0, 'down to'))) / 6;
  };
  const inAt = (r: number) => {
    const six = w(2, 'six'), five = w(2, 'plus five', 1), down = w(2, 'down to'), one = w(2, 'down to one', 2);
    return [0, six, five, down, down + 4, down + 8, one][r];
  };
  const edgeAt = w(4, 'twenty four');
  const end4 = lineEnd(scene, 4);
  const done = f >= L6;
  void done;
  return (
    <>
      <Tri n={N} spec={(r, i, j) => {
        const cs: [string, number][] = [[DOT, 0]];
        if (r >= 1 && i >= 1 && j >= 1) cs.push([VIO, inAt(r)]);
        if (isEdge(r, i, j)) cs.push([GRN, edgeAt]);
        const corner = r === N || (r === 0 && (i === 0 || j === 0));
        return { at: Math.round(rowAt(r)), cs, pulse: isEdge(r, i, j) ? edgeAt : undefined, rings: corner ? [[AMB, w(5, 'corners'), undefined]] : [] };
      }} />
      <Legend />
      <Win from={0} to={L6}>
        <EqSplit x={990} y={190} size={66} parts={[[T`9 \,+`, w(0, 'nine plus')], [T`8 \,+`, w(0, 'eight', 0, 0, 0)], [T`\cdots \,+`, w(0, 'down to')], [T`1`, w(0, 'one', 0, 0, 0) + 4], [T`=\ 45`, w(0, 'forty five')]]} />
        <Chip x={990} y={300} start={w(1, 'three')} color={VIO} soft size={52}>3 handed out</Chip>
        <Chip x={1450} y={300} start={w(1, 'five')} color={VIO} size={52}>5 left</Chip>
        <EqSplit x={990} y={410} size={66} parts={[[T`6 \,+`, w(2, 'six')], [T`5 \,+`, w(2, 'plus five', 1)], [T`\cdots \,+`, w(2, 'down to')], [T`1`, w(2, 'down to one', 2)], [T`=\ 21`, w(2, 'twenty one')]]} lastColor={VIO} />
        <EqSplit x={990} y={560} size={80} parts={[[T`45`, w(3, 'forty five')], [T`-`, w(3, 'minus')], [T`21`, w(3, 'twenty one')], [T`=`, w(3, 'twenty one')], [<BlankThen key="b" to={L5} />, w(3, 'twenty one')]]} lastColor={OK} />
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={990} y={290} size={72} parts={[[T`3 \,\times`, w(5, 'three sides')], [T`9 \,=`, w(5, 'nine dots')], [T`27`, w(5, 'twenty seven')]]} />
        <EqSplit x={990} y={420} size={72} parts={[[T`27`, w(5, 'minus')], [T`-`, w(5, 'minus')], [T`3`, w(5, 'minus three', 1)], [T`=`, w(5, 'minus three', 1)], [T`24`, w(5, 'twenty four')]]} lastColor={OK} />
      </Win>
      <EdgeGlow n={N} side="bottom" start={w(5, 'three sides')} color={GRN} width={40} />
      <EdgeGlow n={N} side="left" start={w(5, 'three sides') + 10} color={GRN} width={40} />
      <EdgeGlow n={N} side="right" start={w(5, 'three sides') + 20} color={GRN} width={40} />
      <Chime start={end4} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const cAt = w(1, 'each corner');
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', width: 1500, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '30px 40px', fontSize: 66, fontWeight: 900, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ opacity: ease(useCurrentFrame(), w(0, 'at least'), 8) }}>At least one empty pile</span>
          <div style={{ color: GRN, opacity: ease(useCurrentFrame(), w(0, 'every split'), 8) }}>= every split</div>
          <div style={{ color: VIO, opacity: ease(useCurrentFrame(), w(0, 'take away'), 8) }}>− no empty pile</div>
        </div>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Tri cx={960} base={800} spec={(r, i, j) => {
          const corner = r === 10 || (r === 0 && (i === 0 || j === 0));
          return { at: L2, cs: [[DOT, 0], isEdge(r, i, j) ? [GRN, w(1, 'edge dots')] : [VIO, w(1, 'edge dots')]], rings: corner ? [[AMB, cAt, undefined]] : [], pulse: corner ? cAt : undefined };
        }} />
        <Label x={60} y={420} w={600} start={w(1, 'edge dots')} size={56} color={GRN} weight={900}>edge dots:<br />an empty pile</Label>
        <Label x={60} y={600} w={600} start={w(1, 'edge dots') + 10} size={56} color={VIO} weight={900}>inside dots:<br />every kid gets some</Label>
        <Label x={1320} y={420} w={560} start={cAt} size={56} color={AMB} weight={900}>count each corner once</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sharing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': Sol1All,
  'sol1-full': Sol1Full,
  'sol1-answer': Sol1Answer,
  'sol2-edges': Sol2Edges,
  'sol2-cases': Sol2Cases,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three bowls under a candy bag, two with candies, the third empty with a red "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Goes', <span key="u" style={{ color: RED }}>Empty?</span>]}>
    <svg width={640} height={600} viewBox="0 0 640 600">
      <g transform="translate(320 -20) scale(1.0)">
        <path d="M-80,200 L-62,310 Q0,335 62,310 L80,200 Z" fill="#f4b942" stroke="#d99a1c" strokeWidth={6} />
        <polygon points="-60,200 0,152 60,200" fill="#f4b942" stroke="#d99a1c" strokeWidth={6} />
        <circle cx={0} cy={262} r={50} fill={GRN} />
        <text textAnchor="middle" x={0} y={284} fontSize={62} fontWeight={900} fill="#fff">10</text>
      </g>
      {[110, 320, 530].map((cx, b) => (
        <g key={b}>
          <path d={`M${cx - 95},430 L${cx + 95},430 Q${cx + 95},520 ${cx},520 Q${cx - 95},520 ${cx - 95},430 Z`} fill="#fff" stroke="#cfd4e2" strokeWidth={7} />
          {b < 2 && [0, 1, 2, 3].map((q) => <Candy key={q} x={cx - 54 + q * 36} y={420 + (q % 2) * -24} c={q + b} s={0.95} />)}
        </g>
      ))}
      <circle cx={530} cy={330} r={62} fill="#fff" stroke={RED} strokeWidth={8} />
      <text textAnchor="middle" x={530} y={362} fontSize={96} fontWeight={900} fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
