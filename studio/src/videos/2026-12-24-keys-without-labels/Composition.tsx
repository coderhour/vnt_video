import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-keys-without-labels';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.58), fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- keys and padlocks (SVG, inside a Stage) ----------
/** A key whose tip is at (x, y); rot 0 = pointing right, -90 = pointing up. */
const KeyI: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = INK }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={color} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx={-104} cy={0} r={25} strokeWidth={14} fill="#fff" />
    <path d="M -78 0 H -6 M -14 0 V 20 M -36 0 V 16" strokeWidth={13} />
  </g>
);
/** A shut padlock around (x, y): from y - 62s to y + 70s, 90s wide. Its keyhole gives way to `label`. */
const LockI: React.FC<{ x: number; y: number; s?: number; color?: string; label?: string; lo?: number }> = ({ x, y, s = 1, color = MET, label, lo = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -27 -8 V -28 A 27 27 0 0 1 27 -28 V -8" fill="none" stroke={color} strokeWidth={13} />
    <rect x={-45} y={-12} width={90} height={82} rx={14} fill={color} />
    <g opacity={label ? 1 - lo : 1}>
      <circle cx={0} cy={22} r={10} fill="#fff" />
      <path d="M -5 25 L 5 25 L 8 48 L -8 48 Z" fill="#fff" />
    </g>
    {label && <text x={0} y={31} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(50 / s, 60)} fontWeight={900} fill="#fff" opacity={lo}>{label}</text>}
  </g>
);
const PLUG = 90; // keyhole height below the band's top, in icon units
/** Loose keys on the left, padlocks on the right, in one band; from `go` one key slides into one lock. */
const Loose: React.FC<{ n?: number; kx: number; ks: number; lx: number; ls: number; y: number; s?: number; go?: number; k?: number; l?: number }> = ({ n = 5, kx, ks, lx, ls, y, s = 1, go = INF, k = 3, l = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, go, 26);
  const key = (i: number) => {
    const m = i === k ? p : 0;
    return <KeyI key={i} x={kx + i * ks + m * (lx + l * ls - kx - i * ks)} y={y + m * PLUG * s + Math.sin(Math.PI * m) * 40} s={s} rot={-90} color={i === k && f >= go ? GRN : INK} />;
  };
  return (
    <Stage>
      {range(n).map((i) => <LockI key={i} x={lx + i * ls} y={y + 65 * s} s={s} />)}
      {range(n).map(key)}
    </Stage>
  );
};

// ---------- the key-by-lock grid ----------
type Cell = { r: number; c: number; k: 'x' | 'ok' | '?' | 'gone' | 'waste'; at: number };
type Dim = ['r' | 'c', number, number];
const GX = 330, GY = 265, GC = 104;
const Grid: React.FC<{ rows?: number; cols?: number; x?: number; y?: number; u?: number; cells?: Cell[]; dims?: Dim[]; hot?: [number, number][]; keyWord?: boolean }> = ({
  rows = 5, cols = 5, x = GX, y = GY, u = GC, cells = [], dims = [], hot = [], keyWord = true,
}) => {
  const f = useCurrentFrame();
  const dim = (t: 'r' | 'c', i: number) => 1 - 0.68 * Math.max(0, ...dims.filter((d) => d[0] === t && d[1] === i).map((d) => ease(f, d[2], 14)));
  const s = u * 0.0077;
  return (
    <Stage>
      {range(cols).map((c) => <g key={c} opacity={dim('c', c)}><LockI x={x + (c + 0.5) * u} y={y - 70 * s - 8} s={s} label={String(c + 1)} /></g>)}
      {range(rows).map((r) => (
        <g key={r} opacity={dim('r', r)}>
          {keyWord && <text x={x - 150} y={y + (r + 0.5) * u} textAnchor="end" dominantBaseline="central" fontSize={50} fontWeight={800} fill={INK}>{r + 1}</text>}
          <KeyI x={x - 18} y={y + (r + 0.5) * u} s={0.8} />
        </g>
      ))}
      {range(rows).flatMap((r) => range(cols).map((c) => {
        const act = cells.filter((m) => m.r === r && m.c === c && f >= m.at).sort((a, b) => a.at - b.at).pop();
        const isHot = hot.some(([hr, a]) => hr === r && f >= a) && dim('c', c) === 1 && dim('r', r) === 1;
        const cx = x + (c + 0.5) * u, cy = y + (r + 0.5) * u, h = u * 0.22;
        const p = act ? Math.min(1.12, pop(f, act.at)) : 0;
        const k = act?.k;
        return (
          <g key={`${r}-${c}`} opacity={Math.min(dim('r', r), dim('c', c))}>
            <rect x={cx - u / 2 + 4} y={cy - u / 2 + 4} width={u - 8} height={u - 8} rx={14} strokeWidth={4}
              fill={k === 'ok' ? 'rgba(33,196,93,0.18)' : k === 'gone' ? '#dfe3ec' : k === 'waste' ? 'rgba(239,67,67,0.16)' : isHot ? 'rgba(123,97,255,0.12)' : '#fff'}
              stroke={k === 'ok' ? OK : k === 'waste' ? RED : isHot ? VIO : '#cfd4e2'} />
            {act && k !== 'gone' && (
              <g transform={`translate(${cx} ${cy}) scale(${p})`} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={u * 0.11}>
                {k === 'x' && <path d={`M ${-h} ${-h} L ${h} ${h} M ${h} ${-h} L ${-h} ${h}`} stroke={RED} />}
                {(k === 'ok' || k === 'waste') && <path d={`M ${-h * 1.2} 0 L ${-h * 0.3} ${h} L ${h * 1.25} ${-h}`} stroke={OK} />}
                {k === '?' && <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={Math.max(48, u * 0.6)} fontWeight={900} fill={VIO} stroke="none">?</text>}
              </g>
            )}
          </g>
        );
      }))}
    </Stage>
  );
};
/** Row r of an n-grid when luck is worst: n-1-r misses, then the last lock is known. */
const worst = (n: number, r: number, xs: number, ok: number, step = 8): Cell[] => [
  ...range(n - 1 - r).map((c): Cell => ({ r, c, k: 'x', at: xs + c * step })),
  { r, c: n - 1 - r, k: 'ok', at: ok },
];
const DONE = range(5).flatMap((r) => worst(5, r, -99, -99));
/** "4 tries" at the end of row r. */
const Tag: React.FC<{ r: number; v: number; start: number; gx?: number; y?: number; u?: number; noun?: boolean }> = ({ r, v, start, gx = GX + 5 * GC, y = GY, u = GC, noun = true }) => (
  <>
    <Dot x={gx + 54} y={y + (r + 0.5) * u} value={String(v)} start={start} color={VIO} size={Math.min(84, u - 4)} />
    {noun && <Label x={gx + 110} y={y + (r + 0.5) * u - 31} start={start} center={false} size={50} color={VIO}>{v === 1 ? 'try' : 'tries'}</Label>}
  </>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ y: number; w: number; sz: number; m?: [number, number, number, number] }> = ({ y, w, sz, m }) => {
  const mk = (i: number, c: string) => (m ? <Mark on={m[i]}>{c}</Mark> : c);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: m ? 600 : 700, lineHeight: 1.36 }}>
      Each of 5 keys opens {mk(0, 'exactly one')} of 5 locks, and no two keys open the same lock. A try means putting {mk(1, 'one key in one lock')}. What is the {mk(2, 'fewest tries')} that are {mk(3, 'sure to be enough')} to match every key to its lock?
    </div>
  );
};
const VAL = ['5', '10', '15', '20', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pad?: number; pulses?: number[]; greenAt?: number; bad?: number }> = ({ x, y, size = 48, gap = 22, pad = 28, pulses = [], greenAt = INF, bad }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = bad === i;
        const fill = green ? OK : red ? RED : C.card;
        return (
          <div key={i} style={{ position: 'relative', background: fill, color: green || red ? '#fff' : INK, border: `4px solid ${green || red ? fill : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `8px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}
            {red && <div style={{ position: 'absolute', left: 10, right: 10, top: '48%', height: 7, borderRadius: 4, background: INK, transform: 'rotate(-12deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const Panel: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w, h, color = '#cfd4e2' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tK = wf(scene, 0, 'five keys'), tL = wf(scene, 0, 'five locks'), tN = wf(scene, 0, 'no labels');
  const bump = (a: number) => 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 14)));
  return (
    <>
      <Stage>
        {range(5).map((i) => {
          const a = ((90 + (2 - i) * 27) * Math.PI) / 180, s = 1.9 * bump(tK + i * 4);
          return <KeyI key={i} x={430 + Math.cos(a) * 330} y={330 + Math.sin(a) * 330} s={s} rot={90 + (2 - i) * 27} color={[INK, VIO, GRN, C.blue, C.amber][i]} />;
        })}
        <circle cx={430} cy={300} r={105} fill="none" stroke={MET} strokeWidth={16} />
        {range(5).map((i) => <LockI key={i} x={960 + i * 190} y={400} s={1.6 * bump(tL + i * 4)} label="?" lo={ease(f, tN + i * 3, 8)} />)}
      </Stage>
      <Label x={1340} y={600} start={wf(scene, 0, 'how bad')} size={100} weight={900} color={RED}>How bad?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={135} w={1800} sz={50} m={[wf(scene, 1, 'exactly one'), wf(scene, 2, 'one key'), wf(scene, 3, 'fewest'), wf(scene, 3, 'sure')]} />
    <ChoiceRow x={60} y={405} size={54} pulses={['five', 'ten', 'fifteen', 'twenty', 'twenty-five'].map((w, i) => (i === 4 ? wf(scene, 4, 'or', 0, 4) : wf(scene, 4, w)))} />
    <Loose kx={130} ks={130} lx={920} ls={155} y={550} s={1.05} go={wf(scene, 2, 'putting')} />
    <Chip x={1640} y={590} start={wf(scene, 2, 'one key')} color={GRN} size={54}>1 try</Chip>
  </>
);
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1800} sz={48} />
    <ChoiceRow x={60} y={385} />
    <Loose kx={110} ks={100} lx={640} ls={116} y={530} s={1} go={wf(scene, 0, 'this key', 0, -14)} />
    <Chip x={1200} y={505} start={wf(scene, 0, 'fits')} color={OK} size={50}>fits</Chip>
    <Chip x={1400} y={505} start={wf(scene, 0, 'or it')} color={RED} size={50}>doesn't fit</Chip>
    <Chip x={1200} y={605} start={wf(scene, 1, 'know')} color={VIO} size={50}>Know: key → lock</Chip>
    <Chip x={1200} y={705} start={wf(scene, 2, 'even with')} color={INK} soft size={48}>even with terrible luck</Chip>
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={135} w={1260} sz={48} />
    <ChoiceRow x={60} y={530} />
    <Loose kx={120} ks={105} lx={730} ls={125} y={670} s={1.1} />
    <Countdown scene={scene} seconds={5} x={1620} y={570} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Legend: React.FC<{ x1: number; x2: number }> = ({ x1, x2 }) => (
  <>
    <Label x={1240} y={640} start={x1} center={false} size={50}><span style={{ color: RED, fontWeight: 900 }}>✗</span> a miss: one try</Label>
    <Label x={1240} y={715} start={x2} center={false} size={50}><span style={{ color: OK, fontWeight: 900 }}>✓</span> known: no try</Label>
  </>
);
const Sol1: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const known = wf(scene, 1, 'fourth');
  const lucky = wf(scene, 2, 'must be');
  const k2 = wf(scene, 4, 'the last lock'), t3 = wf(scene, 5, 'two tries'), t4 = wf(scene, 5, 'at most one', 2), t5 = wf(scene, 6, 'left');
  const cells: Cell[] = [
    { r: 0, c: 0, k: 'x', at: wf(scene, 1, 'one lock') }, { r: 0, c: 1, k: 'x', at: wf(scene, 1, 'second') },
    { r: 0, c: 2, k: 'x', at: wf(scene, 1, 'third') }, { r: 0, c: 3, k: 'x', at: known },
    { r: 0, c: 4, k: '?', at: wf(scene, 2, 'fifth') }, { r: 0, c: 4, k: 'ok', at: lucky },
    ...worst(5, 1, wf(scene, 4, 'three misses'), k2),
    ...worst(5, 2, t3, t3 + 14), ...worst(5, 3, t4, t4 + 14), ...worst(5, 4, 0, t5),
  ];
  // a row is set aside only once its check has been up 2 s
  const aside1 = wf(scene, 3, 'set'), aside2 = k2 + 64, key4 = wf(scene, 5, 'and the') + 4, aside3 = t3 + 14 + 60, aside4 = t4 + 14 + 60;
  const dims: Dim[] = [['r', 0, aside1], ['c', 4, aside1], ['r', 1, aside2], ['c', 3, aside2], ['r', 2, aside3], ['c', 2, aside3], ['r', 3, aside4], ['c', 1, aside4]];
  return (
    <>
      <Grid cells={cells} dims={dims} hot={[[0, wf(scene, 1, 'first key')], [1, wf(scene, 4, 'second key')], [2, aside2 + 1], [3, aside3 + 1], [4, aside4 + 1]]} />
      <Tag r={0} v={4} start={wf(scene, 3, 'four')} />
      <Tag r={1} v={3} start={wf(scene, 4, 'misses')} />
      <Tag r={2} v={2} start={t3} />
      <Tag r={3} v={1} start={t4} />
      <Tag r={4} v={0} start={wf(scene, 6, 'zero')} />
      <Label x={1240} y={170} start={0} end={wf(scene, 0, 'worst')} center={false} size={60} weight={900}>One key at a time</Label>
      <Chip x={1240} y={165} start={wf(scene, 0, 'worst')} color={VIO} size={56}>Plan for the worst</Chip>
      <Label x={1240} y={300} start={wf(scene, 2, 'only one')} end={L[4]} center={false} size={56}>Lock 5: only one left</Label>
      <Chip x={1240} y={385} start={lucky} end={L[4]} color={OK} size={52}>must be the match</Chip>
      <Label x={1240} y={300} start={wf(scene, 4, 'four locks')} end={L[5]} center={false} size={56}>Key 2: 4 locks left</Label>
      <Label x={1240} y={300} start={wf(scene, 5, 'third key')} end={key4} center={false} size={56}>Key 3</Label>
      <Label x={1240} y={300} start={key4} end={L[6]} center={false} size={56}>Key 4</Label>
      <Label x={1240} y={300} start={aside4 + 1} center={false} size={56}>Key 5: one lock left</Label>
      <Legend x1={wf(scene, 1, 'one lock')} x2={lucky + 10} />
    </>
  );
};
const Fly: React.FC<{ v: string; from: [number, number]; to: [number, number]; start: number }> = ({ v, from, to, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  return <div style={{ position: 'absolute', left: from[0] + p * (to[0] - from[0]), top: from[1] + p * (to[1] - from[1]), transform: 'translate(-50%, -50%)' }}><Tex tex={v} size={84} color={VIO} /></div>;
};
const Sum: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'four three two one zero');
  const ten = wf(scene, 2, 'ten');
  const X = (i: number) => 1260 + i * 140;
  return (
    <>
      <Confetti x={1500} y={480} start={ten} seed={5} />
      <Grid cells={DONE} />
      {range(5).map((r) => <Tag key={r} r={r} v={4 - r} start={-99} noun={false} />)}
      <Label x={1240} y={170} start={0} center={false} size={60} weight={900}>Add them up</Label>
      {t.map((s, i) => <Fly key={i} v={String(4 - i)} from={[GX + 5 * GC + 54, GY + (i + 0.5) * GC]} to={[X(i), 350]} start={s} />)}
      {t.slice(1).map((s, i) => <EqSplit key={i} x={X(i) + 70} y={290} center size={84} parts={[['+', s - 6]]} />)}
      <EqSplit x={1240} y={440} size={110} end={ten} parts={[[T`=\;?`, wf(scene, 1, 'fewest')]]} />
      <EqSplit x={1240} y={440} size={110} color={OK} parts={[[T`=\;10`, ten]]} />
      <Win from={at(scene, 1)}><ChoiceRow x={1080} y={650} gap={14} pad={16} greenAt={ten + 8} /></Win>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const RC: [number, number] = [470, 480];
const node = (i: number): [number, number] => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return [RC[0] + 245 * Math.cos(a), RC[1] + 245 * Math.sin(a)];
};
const KCOL = [GRN, VIO, INK, INK, INK];
const Ring: React.FC<{ lines: [number, number, number][]; hot: [number, number][] }> = ({ lines, hot }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {lines.map(([a, b, s]) => {
        const p = ease(f, s, 16), A = node(a), B = node(b);
        return p > 0 && <line key={`${a}${b}`} x1={A[0]} y1={A[1]} x2={A[0] + p * (B[0] - A[0])} y2={A[1] + p * (B[1] - A[1])} stroke={C.blue} strokeWidth={10} strokeLinecap="round" />;
      })}
      {range(5).map((i) => {
        const [x, y] = node(i);
        const on = hot.some(([a, b]) => i < 2 && f >= a && f < b);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={62} fill="#fff" stroke={on ? C.amber : '#cfd4e2'} strokeWidth={on ? 10 : 5} />
            <KeyI x={x + 38} y={y + 38} s={0.75} rot={45} color={KCOL[i]} />
          </g>
        );
      })}
    </Stage>
  );
};
const PAIRS: [number, number][] = range(5).flatMap((a) => range(5).filter((b) => b > a).map((b): [number, number] => [a, b]));
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const miss = wf(scene, 5, 'one miss'), join = wf(scene, 5, 'one pair'), four = wf(scene, 6, 'four others'), all = wf(scene, 7, 'counts');
  const lines = PAIRS.map(([a, b], i): [number, number, number] => [a, b, a === 0 && b === 1 ? join : a === 0 ? four + (b - 2) * 6 : all + (i - 4) * 5]);
  // the two keys and their locks
  const y1 = 300, y2 = 560, kx = 1210, lx = 1640;
  const nev = wf(scene, 3, 'never tested'), sw = ease(f, wf(scene, 4, 'trade') + 4, 26), two = wf(scene, 3, 'two keys');
  const lockA: [number, number] = [lx + 90 * Math.sin(Math.PI * sw), y1 + sw * (y2 - y1)], lockB: [number, number] = [lx - 90 * Math.sin(Math.PI * sw), y2 + sw * (y1 - y2)];
  const seg = (ya: number, yb: number, dash: boolean, o: number) => <line x1={kx + 20} y1={ya} x2={lx - 70} y2={yb} stroke={dash ? RED : OK} strokeWidth={8} strokeDasharray={dash ? '20 16' : undefined} strokeLinecap="round" opacity={o} />;
  const unsure = wf(scene, 4, "can't be sure");
  const trade = wf(scene, 4, 'trade'), dash = ease(f, nev, 10) * (1 - ease(f, trade, 7)); // after the trade the cross lines would join each key to its OWN lock
  const X = 8; // windows cross-fade over X frames
  const e1 = L[1] + 30, e5 = L[5] + 32, e6 = L[6] + 26, e8 = L[8] + 32; // a late word's picture stays up into the next line
  const owner = wf(scene, 5, 'the key for');
  return (
    <>
      <Ring lines={lines} hot={[[wf(scene, 0, 'pairs of'), e1], [two, e6]]} />
      <Win to={e1}>
        <Label x={1400} y={300} start={0} size={64} weight={900}>Could a plan promise fewer?</Label>
        <Chip x={1400} y={440} center start={wf(scene, 0, 'pairs of')} color={C.blue} size={64}>pairs of keys</Chip>
      </Win>
      <Win from={e1 - X} to={L[3] + X}>
        <Chip x={1400} y={210} center start={e1 - X} color={VIO} size={60}>Awful luck</Chip>
        <Label x={1400} y={340} start={wf(scene, 1, 'works')} size={56}>A try works only when</Label>
        <Label x={1400} y={412} start={wf(scene, 1, 'we already')} size={56}>we already knew it would.</Label>
        <Chip x={1400} y={560} center start={wf(scene, 2, 'only the')} color={RED} size={60}>Only misses teach us</Chip>
      </Win>
      <Win from={L[3]} to={e5}>
        <Stage>
          <g opacity={ease(f, two, 10)}>
            {seg(y1, y1, false, 1)}
            {seg(y2, y2, false, 1)}
          </g>
          {seg(y1, y2, true, dash)}
          {seg(y2, y1, true, dash)}
          <g opacity={ease(f, L[3] + 4, 10)}>
            <KeyI x={kx} y={y1} s={1.3} color={GRN} />
            <KeyI x={kx} y={y2} s={1.3} color={VIO} />
            <LockI x={lockA[0]} y={lockA[1]} s={1.15} color={GRN} />
            <LockI x={lockB[0]} y={lockB[1]} s={1.15} color={VIO} />
          </g>
        </Stage>
        <Chip x={1395} y={395} center start={nev} end={trade + 7} color={RED} soft size={50}>never tested</Chip>
        <Dot x={1395} y={y1} value="?" start={unsure} color={C.amber} size={90} />
        <Dot x={1395} y={y2} value="?" start={unsure} color={C.amber} size={90} />
        <Label x={1395} y={680} start={wf(scene, 4, 'every miss')} end={unsure} size={56}>every miss still makes sense</Label>
        <Chip x={1395} y={675} center start={unsure} color={RED} size={60}>We can't be sure!</Chip>
      </Win>
      <Win from={e5 - X} to={e6}>
        <Label x={1400} y={190} start={e5 - X} size={60} weight={900}>Every pair needs a miss</Label>
        <Stage>
          <line x1={1200} y1={420} x2={1330} y2={420} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <KeyI x={1180} y={420} s={1.2} color={GRN} />
          <LockI x={1400} y={415} s={1.2} color={VIO} />
          {f >= miss && <g transform={`translate(1265 420) scale(${Math.min(1.1, pop(f, miss))})`}><path d="M -28 -28 L 28 28 M 28 -28 L -28 28" stroke={RED} strokeWidth={16} strokeLinecap="round" /></g>}
          <g opacity={ease(f, owner, 8)}>
            <line x1={1470} y1={420} x2={1580} y2={420} stroke={OK} strokeWidth={8} strokeLinecap="round" />
            <KeyI x={1610} y={420} s={1.2} rot={180} color={VIO} />
          </g>
        </Stage>
        <Chip x={1400} y={580} center start={join} color={C.blue} size={60}>1 miss covers 1 pair</Chip>
      </Win>
      <Win from={e6 - X} to={e8}>
        <Label x={1400} y={190} start={e6 - X} size={60} weight={900}>How many pairs?</Label>
        <Label x={1400} y={290} start={wf(scene, 6, 'five keys')} size={56}>5 keys, each with <span style={{ opacity: ease(f, four, 8) }}>4 others</span></Label>
        <EqSplit x={1400} y={390} center size={84} parts={[['5', wf(scene, 6, 'five times')], [T`{}\times 4`, wf(scene, 6, 'four is')], [T`= 20`, wf(scene, 6, 'twenty')]]} />
        <Label x={1400} y={530} start={all} size={56} color={RED}>each pair counted twice</Label>
        <EqSplit x={1400} y={630} center size={84} lastColor={OK} parts={[[T`20 \div 2`, wf(scene, 7, 'twenty')], [T`= 10`, wf(scene, 7, 'ten')]]} />
      </Win>
      <Win from={e8 - X}>
        <Label x={1400} y={190} start={e8 - X} size={60} weight={900}>10 pairs, 10 misses</Label>
        <Chip x={1400} y={320} center start={wf(scene, 8, 'ten tries')} color={VIO} size={60}>any plan: at least 10</Chip>
        <Chip x={1400} y={450} center start={wf(scene, 8, 'never needs')} color={OK} size={60}>our plan: at most 10</Chip>
        <Chip x={1400} y={620} center start={wf(scene, 9, 'proof')} color={INK} soft size={56}>Proof: no plan does better</Chip>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const D = L[3] + 10; // "twenty" is spoken here
  const k = f < L[1] ? 0 : f < D ? 1 : f < L[4] ? 2 : 3;
  const g = { x: 330, y: 378, u: 84 };
  const last = wf(scene, 1, 'last lock'), four = wf(scene, 3, 'four tries'), later = wf(scene, 3, 'later'), ev = wf(scene, 4, 'every key');
  const poss = wf(scene, 0, 'still leave');
  const tri = DONE.filter((c) => c.k === 'x');
  return (
    <>
      <Panel x={60} y={130} w={1800} h={695} color={RED} />
      <ChoiceRow x={495} y={150} size={50} greenAt={-99} bad={[0, 2, 3, 4][k]} />
      {k === 0 && (
        <>
          <Grid rows={1} x={620} y={445} u={140} keyWord={false} cells={[{ r: 0, c: 0, k: 'x', at: wf(scene, 0, 'one miss') }, ...range(4).map((c): Cell => ({ r: 0, c: c + 1, k: '?', at: poss + c * 3 }))]} />
          <Label x={960} y={620} start={wf(scene, 0, 'one try')} size={64} weight={900}>one try per key</Label>
          <Label x={960} y={720} start={poss} size={60} color={RED}>every other lock is still possible</Label>
        </>
      )}
      {k === 1 && (
        <>
          <Grid {...g} cells={[...tri, ...DONE.filter((c) => c.k === 'ok'), ...range(5).map((r): Cell => ({ r, c: 4 - r, k: 'waste', at: last + r * 4 }))]} />
          <EqSplit x={1330} y={330} center size={76} parts={[['15 =', L[1]], ...sq(scene, 1, 'five four three two one').map((s, i): Part => [`${i ? '{}+' : ''}${5 - i}`, s])]} />
          <Label x={1330} y={490} start={last} size={58} color={RED}>last lock: already known</Label>
          <Label x={1330} y={590} start={wf(scene, 2, 'one test')} size={58}>one test it doesn't need</Label>
          <Chip x={1330} y={690} center start={wf(scene, 2, 'five extra')} color={RED} size={60}>5 extra tries</Chip>
        </>
      )}
      {k === 2 && (
        <>
          <Grid {...g} cells={[...range(5).flatMap((r) => range(4).map((c): Cell => ({ r, c, k: 'x', at: four + r * 3 }))), ...range(5).flatMap((r) => range(r).map((j): Cell => ({ r, c: 4 - j, k: 'gone', at: later + r * 2 }))), ...range(5).map((r): Cell => ({ r, c: 4 - r, k: 'ok', at: later + r * 2 }))]} />
          <EqSplit x={1330} y={400} center size={84} parts={[['20 =', D], ['5', wf(scene, 3, 'five keys')], [T`{}\times 4`, four]]} />
          <Label x={1330} y={600} start={later} size={60} color={RED}>later keys: fewer locks left</Label>
        </>
      )}
      {k === 3 && (
        <>
          <Grid {...g} cells={range(5).flatMap((r) => range(5).map((c): Cell => ({ r, c, k: c === 4 - r ? 'ok' : 'x', at: wf(scene, 4, 'tests') + r * 9 + c * 2 })))} />
          <Label x={1330} y={400} start={ev} size={60} weight={900}>every key in every lock</Label>
          <Chip x={1330} y={530} center start={wf(scene, 4, 'sure')} color={OK} size={58}>sure to work</Chip>
          <Chip x={1330} y={650} center start={wf(scene, 4, "isn't")} color={RED} size={58}>not the fewest</Chip>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const VText: React.FC<{ y: number; w: number; sz: number; t1: number; t2: number }> = ({ y, w, sz, t1, t2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, lineHeight: 1.36, fontWeight: 700, opacity: ease(f, t1, 8) }}>
      <b>7 keys and 7 locks, one lock for each key.</b> <span style={{ opacity: ease(f, t2, 8) }}>What is the fewest tries that are sure to be enough to match them all?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={-99} color={GRN} size={56}>Your turn!</Chip>
    <VText y={250} w={1800} sz={60} t1={wf(scene, 0, 'there are')} t2={at(scene, 1)} />
    <Loose n={7} kx={130} ks={115} lx={985} ls={130} y={600} s={1.2} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={-99} color={GRN} size={56}>Your turn!</Chip>
    <VText y={250} w={1260} sz={56} t1={-99} t2={-99} />
    <Loose n={7} kx={110} ks={80} lx={690} ls={95} y={625} s={0.9} />
    <Countdown scene={scene} seconds={5} x={1620} y={570} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const u = 80, gx = 330, gy = 262;
  const t = sq(scene, 1, 'five four three two one zero');
  const cells = [...worst(7, 0, wf(scene, 0, 'after'), wf(scene, 0, 'seventh'), 6), ...t.flatMap((s, i) => worst(7, i + 1, s, s + 14, 3))];
  const ans = wf(scene, 3, 'twenty-one'.replace('-', ' '));
  const tag = (r: number, s: number) => <Tag key={r} r={r} v={6 - r} start={s} gx={gx + 7 * u - 6} y={gy} u={u} noun={false} />;
  return (
    <>
      <Confetti x={1440} y={440} start={ans} seed={21} />
      <Grid rows={7} cols={7} x={gx} y={gy} u={u} cells={cells} />
      {tag(0, wf(scene, 0, 'six'))}
      {t.map((s, i) => tag(i + 1, s))}
      <Label x={1440} y={180} start={0} end={at(scene, 2)} size={60} weight={900}>Same plan, 7 keys</Label>
      <Label x={1440} y={290} start={wf(scene, 0, 'seventh')} end={at(scene, 1) + 40} size={56} color={OK}>seventh lock: known</Label>
      <Label x={1440} y={180} start={at(scene, 2)} size={60} weight={900}>Add them all up</Label>
      <EqSplit x={1440} y={280} center size={60} parts={[['6+5+4+3+2+1+0', at(scene, 2) + 6]]} />
      <EqSplit x={1440} y={390} center size={100} end={ans} parts={[[T`=\;?`, wf(scene, 2, 'fewest')]]} />
      <EqSplit x={1440} y={390} center size={100} color={OK} parts={[[T`=\;21`, ans]]} />
      <Label x={1440} y={550} start={wf(scene, 4, 'pairs')} size={56} color={C.blue}>The pairs agree:</Label>
      <EqSplit x={1440} y={630} center size={68} parts={[['7', wf(scene, 4, 'seven')], [T`{}\times 6`, wf(scene, 4, 'six')], ['= 42', wf(scene, 4, 'forty')]]} />
      <EqSplit x={1440} y={730} center size={68} lastColor={OK} parts={[[T`42 \div 2`, wf(scene, 4, 'half')], ['= 21', wf(scene, 4, 'twenty one')]]} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const mat = wf(scene, 1, 'already matched'), last = wf(scene, 1, 'its last');
  return (
    <>
      <Label x={960} y={160} start={wf(scene, 0, 'big idea')} size={76} weight={900} color={VIO}>Plan for the worst luck</Label>
      <Label x={960} y={275} start={wf(scene, 0, 'never test')} size={68} weight={900}>Never test what you already know</Label>
      <Grid rows={1} x={620} y={560} u={140} keyWord={false} dims={[['c', 4, wf(scene, 1, 'skips')]]}
        cells={[{ r: 0, c: 4, k: 'gone', at: wf(scene, 1, 'skips') }, ...range(3).map((c): Cell => ({ r: 0, c, k: 'x', at: mat + 14 + c * 9 })), { r: 0, c: 3, k: 'ok', at: last }]} />
      <Label x={1250} y={725} start={wf(scene, 1, 'skips')} size={52} color={MET}>skip</Label>
      <Label x={1110} y={725} start={wf(scene, 1, 'comes')} size={52} color={OK} weight={900}>free!</Label>
      <SignOff start={at(scene, 2) + 24} text="A jar of old keys? Now you have a plan. Happy unlocking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, sol1: Sol1, 'sol1-sum': Sum, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: five keys facing five shut padlocks. No marks, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', <span key="l" style={{ color: RED }}>Labels!</span>]}>
    <svg width={640} height={650} viewBox="0 0 640 650">
      {range(5).map((i) => <KeyI key={i} x={330} y={65 + i * 130} s={1.6} color={[INK, VIO, GRN, C.blue, C.amber][i]} />)}
      {range(5).map((i) => <LockI key={i} x={530} y={62 + i * 130} s={0.92} label="?" />)}
    </svg>
  </ThumbFrame>
);
