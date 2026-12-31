import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-punch-folded-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = '#f5a524'; // diagonal fold
const TEAL = '#12a8c4'; // second fold
const PAPER = '#fffdf5';
const BACK = '#f1e8cf';
const QUAD = [GRN, VIO, AMB, C.blue];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. Throws when the phrase isn't spoken. */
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 62, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, soft = false, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {sp > 0 && <span style={{ position: 'absolute', left: 14, top: '50%', marginTop: -4, height: 8, width: `calc(${sp * 100}% - 28px)`, background: RED, borderRadius: 4 }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
      {sp > 0 && <span style={{ position: 'absolute', left: -6, top: '50%', marginTop: -4, height: 8, width: `calc(${sp * 100}% + 12px)`, background: RED, borderRadius: 4 }} />}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A counter that shows the latest of its items. */
const Counter: React.FC<{ x: number; y: number; items: [string, number, string?][]; size?: number }> = ({ x, y, items, size = 88 }) => {
  const f = useCurrentFrame();
  const act = items.filter(([, s]) => f >= s);
  if (!act.length) return null;
  const [t, s, col] = act[act.length - 1];
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: col ?? INK, transform: `scale(${Math.min(1.1, pop(f, s))})`, transformOrigin: '0 50%' }}>{t}</div>;
};

/** Stack of n sheets (corner to corner), for layer counts. */
const LayerIcon: React.FC<{ x: number; y: number; n: number; start: number; end?: number; size?: number; holes?: boolean }> = ({ x, y, n, start, end = INF, size = 120, holes = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const off = 28;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size + off * (n - 1), height: size + off * (n - 1), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.05, pop(f, start))})` }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: (n - 1 - i) * off, top: i * off, width: size, height: size, boxSizing: 'border-box', background: PAPER, border: `5px solid ${INK}`, borderRadius: 8 }}>
          {holes && <div style={{ position: 'absolute', left: size - 26, top: 6, width: 18, height: 18, borderRadius: '50%', background: INK }} />}
        </div>
      ))}
    </div>
  );
};

// ---------- the folding paper ----------
type G = { k: number; m: (x: number, y: number) => Pt };
const mkG = (ox: number, oy: number, k = 70): G => ({ k, m: (x, y) => [ox + k * x, oy - k * y] });
const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
/** Flip about the line p-q: phi = 0 identity, phi = PI the mirror image (scale across the crease, so a half-turn looks like a fold). */
const flipT = (p: Pt, q: Pt, phi: number) => {
  const th = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  const c = Math.cos(phi);
  const sc = Math.abs(c) < 0.002 ? 0.002 : c;
  return `translate(${p[0]} ${p[1]}) rotate(${th}) scale(1 ${sc}) rotate(${-th}) translate(${-p[0]} ${-p[1]})`;
};
type Fd = { a: Pt; b: Pt; color: string; g: number; cr: number };
/** Folded paper from its leaf (the last, visible layer): each fold level adds a copy of everything below it, mirrored across the crease and carried by a flip (g: 0 open, 1 folded). */
const buildFold = (level: number, fds: Fd[], leaf: (fill: string) => React.ReactNode, tone?: string, creases = false): React.ReactNode => {
  if (level === 0) return creases ? null : leaf(tone ?? PAPER);
  const d = fds[level - 1];
  const mid = d.g > 0.5 && d.g < 0.98;
  return (
    <g>
      {buildFold(level - 1, fds, leaf, tone, creases)}
      <g transform={flipT(d.a, d.b, Math.PI * d.g)}>
        <g transform={flipT(d.a, d.b, Math.PI)}>{buildFold(level - 1, fds, leaf, mid ? BACK : tone, creases)}</g>
      </g>
      {creases && d.cr > 0 && <line x1={d.a[0]} y1={d.a[1]} x2={d.b[0]} y2={d.b[1]} stroke={d.color} strokeWidth={7} strokeDasharray="14 9" opacity={d.cr} vectorEffect="non-scaling-stroke" />}
    </g>
  );
};
const Hole: React.FC<{ c: Pt; r: number; o: number }> = ({ c, r, o }) => (o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill={INK} opacity={Math.min(1, o)} />);

type FigProps = { g: G; kind?: 'main' | 'var'; fl?: number[]; cr?: number[]; ho?: number[]; ghost?: number };
/** main: fl = [x=4 fold, y=4 fold, diagonal fold]; var: fl = [diagonal fold, middle fold]. ho = hole opacities. */
const Fig: React.FC<FigProps> = ({ g, kind = 'main', fl = [1, 1, 1], cr = [0, 0, 0], ho = [0], ghost = 0 }) => {
  const m = g.m;
  const main = kind === 'main';
  const holes: Pt[] = main ? [m(3, 1)] : [m(4, 1), m(2, 1), m(5, 2)];
  const leaf = (fill: string) => (
    <g>
      <polygon points={pts(main ? [m(0, 0), m(4, 0), m(4, 4)] : [m(0, 0), m(8, 0), m(4, 4)])} fill={fill} stroke={fill} strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {holes.map((h, i) => <Hole key={i} c={h} r={0.25 * g.k} o={ho[i] ?? 0} />)}
    </g>
  );
  const fds: Fd[] = main
    ? [
        { a: m(0, 0), b: m(4, 4), color: AMB, g: fl[2], cr: cr[2] },
        { a: m(0, 4), b: m(4, 4), color: TEAL, g: fl[1], cr: cr[1] },
        { a: m(4, 0), b: m(4, 8), color: VIO, g: fl[0], cr: cr[0] },
      ]
    : [
        { a: m(8, 0), b: m(4, 4), color: TEAL, g: fl[1], cr: cr[1] },
        { a: m(0, 0), b: m(8, 8), color: AMB, g: fl[0], cr: cr[0] },
      ];
  return (
    <g>
      {ghost > 0 && <polygon points={pts([m(0, 0), m(8, 0), m(8, 8), m(0, 8)])} fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="12 10" opacity={ghost} />}
      <defs>
        {/* one outline round the whole folded shape: no seams between the layers or the creases */}
        <filter id="paperOutline" filterUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <feMorphology in="SourceAlpha" operator="dilate" radius={3} result="d" />
          <feFlood floodColor={INK} />
          <feComposite in2="d" operator="in" result="o" />
          <feMerge>
            <feMergeNode in="o" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#paperOutline)">{buildFold(fds.length, fds, leaf)}</g>
      {buildFold(fds.length, fds, leaf, undefined, true)}
    </g>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['3', '4', '6', '8', '16'];
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, size = 48, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.26, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const MAIN_Q = 'A square sheet of paper is folded in half to make a rectangle, then in half again to make a small square. Then it is folded along a diagonal of the small square to make a triangle. One hole is punched through all layers, away from every fold and edge. How many holes are in the sheet when it is unfolded?';
const VAR_Q = 'A square sheet is folded along a diagonal. The triangle is then folded in half, so its two equal sides meet. Three holes are punched through all layers, away from every fold and edge. How many holes are in the sheet when it is unfolded?';
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pl?: (i: number) => number }> = ({ x, y, start, pl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((v, i) => {
        const on = pl ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pl(i)) / 26))) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 52, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const MAIN_GEO = mkG(1230, 730); // question: the sheet at the right of the card
const QX = 40;
const QW = 1110;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sqG = mkG(700, 720, 45);
  const tG = mkG(700, 720, 90);
  const t0 = wf(scene, 0, 'into');
  const sqO = 1 - ease(f, t0 + 4, 16);
  const trO = ease(f, t0 + 4, 16);
  const hit = wf(scene, 0, 'punches', 0, 6);
  const hole: Pt = tG.m(3, 1);
  const down = ease(f, hit - 14, 14) * (1 - ease(f, hit + 6, 16));
  const toolY = 250 + 270 * down;
  return (
    <>
      <Stage>
        <polygon points={pts([sqG.m(0, 0), sqG.m(8, 0), sqG.m(8, 8), sqG.m(0, 8)])} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={sqO * ease(f, 0, 10)} />
        <polygon points={pts([tG.m(0, 0), tG.m(4, 0), tG.m(4, 4)])} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={trO} />
        <Hole c={hole} r={22} o={ease(f, hit, 6)} />
        {down > 0.01 && (
          <g opacity={Math.min(1, down * 4)}>
            <rect x={hole[0] - 70} y={toolY - 70} width={140} height={64} rx={16} fill={VIO} />
            <rect x={hole[0] - 12} y={toolY - 8} width={24} height={110} rx={8} fill="#555b6e" />
          </g>
        )}
      </Stage>
      <Chip x={1230} y={430} start={wf(scene, 0, 'nora')} color={VIO} size={64}>Nora</Chip>
    </>
  );
};

const FoldQ = (scene: Scene, f: number, geo: G, holeStart: number, extra?: Partial<FigProps>) => {
  const g1 = ease(f, wf(scene, 1, 'folded'), 34);
  const g2 = ease(f, wf(scene, 2, 'again', 0, 4), 34);
  const g3 = ease(f, wf(scene, 2, 'along', 0, 6), 40);
  return <Fig g={geo} fl={[g1, g2, g3]} ho={[ease(f, holeStart, 4)]} {...extra} />;
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const punched = wf(scene, 3, 'punched');
  const ring = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - punched) / 30)));
  const h = MAIN_GEO.m(3, 1);
  const pl = [wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'six'), wf(scene, 4, 'eight'), wf(scene, 4, 'sixteen')];
  return (
    <>
      <Stage>
        {FoldQ(scene, f, MAIN_GEO, punched)}
        {ring > 0.02 && <circle cx={h[0]} cy={h[1]} r={22 + 30 * ring} fill="none" stroke={VIO} strokeWidth={7} opacity={1 - ring * 0.6} />}
      </Stage>
      <QCard x={QX} y={125} w={QW} start={2}>{MAIN_Q}</QCard>
      <ChoiceRow x={QX} y={700} start={(i) => 6 + i * 3} pl={(i) => pl[i]} />
      <Chip x={1010} y={760} start={wf(scene, 2, 'diagonal')} end={s(3, 0.05)} color={AMB} soft size={48}>diagonal of the small square</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const g = mkG(1330, 780);
  const ff = sq(scene, 0, 'folding punch');
  return (
    <>
      <Stage>
        <Fig g={g} ho={[1]} />
      </Stage>
      <QCard x={QX} y={125} w={QW} start={-30}>{MAIN_Q}</QCard>
      <ChoiceRow x={QX} y={700} start={() => -30} />
      <Chip x={1170} y={140} start={ff[0]} color={GRN} soft>fold</Chip>
      <Chip x={1352} y={140} start={ff[0] + 10} color={GRN} soft>fold</Chip>
      <Chip x={1534} y={140} start={ff[0] + 20} color={GRN} soft>fold</Chip>
      <Chip x={1170} y={235} start={ff[1]} color={VIO} size={54}>then punch</Chip>
      <Chip x={1170} y={350} start={wf(scene, 1, 'open')} color={OK} soft>open it, count holes</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const g = mkG(1250, 800);
  return (
    <>
      <Stage>
        <Fig g={g} ho={[1]} />
      </Stage>
      <QCard x={QX} y={125} w={QW} start={-30}>{MAIN_Q}</QCard>
      <ChoiceRow x={QX} y={700} start={() => -30} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: '1700px 140px' }}>
        <Countdown scene={scene} seconds={5} x={1700} y={400} tick={TICK} />
      </div>
    </>
  );
};

// ---- Solution 1: count the layers ----
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = mkG(140, 730);
  const m = g.m;
  const g1 = ease(f, wf(scene, 1, 'in half'), 40);
  const g2 = ease(f, wf(scene, 2, 'in half'), 40);
  const lands = wf(scene, 3, 'one lands');
  const g3 = ease(f, lands, 36);
  const diag = ease(f, wf(scene, 3, 'diagonal'), 12);
  const tint = ease(f, wf(scene, 3, 'matching'), 10) * (1 - ease(f, lands - 2, 8));
  const hole = ease(f, wf(scene, 6, 'punch'), 5);
  const folds = ease(f, wf(scene, 6, 'folds'), 10);
  const gapT = ease(f, wf(scene, 6, 'away'), 12);
  const ans = lineEnd(scene, 5);
  const stackW = 600;
  const tt = sq(scene, 2, 'two times two');
  const t4 = sq(scene, 4, 'four times two');
  return (
    <>
      <Stage>
        <Fig g={g} fl={[g1, g2, g3]} cr={[0, 0, diag]} ghost={0} ho={[hole]} />
        {tint > 0 && (
          <>
            <polygon points={pts([m(0, 0), m(4, 0), m(4, 4)])} fill={GRN} opacity={0.4 * tint} />
            <polygon points={pts([m(0, 0), m(0, 4), m(4, 4)])} fill={VIO} opacity={0.4 * tint} />
          </>
        )}
        {folds > 0 && (
          <>
            <line x1={m(4, 0)[0] + 6} y1={m(4, 0)[1]} x2={m(4, 4)[0] + 6} y2={m(4, 4)[1]} stroke={VIO} strokeWidth={9} opacity={folds} />
            <line x1={m(4, 0)[0] - 4} y1={m(4, 0)[1]} x2={m(4, 4)[0] - 4} y2={m(4, 4)[1]} stroke={TEAL} strokeWidth={9} opacity={folds} />
            <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(4, 4)[0]} y2={m(4, 4)[1]} stroke={AMB} strokeWidth={9} opacity={folds} />
          </>
        )}
        {gapT > 0 && <line x1={m(3, 1)[0] + 22} y1={m(3, 1)[1]} x2={m(4, 1)[0] - 12} y2={m(3, 1)[1]} stroke={GRN} strokeWidth={8} strokeDasharray="10 8" opacity={gapT} />}
      </Stage>
      {/* L1: a stack seen from the side, one hole through each sheet */}
      <Win from={0} to={s(1, 0)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {[0, 1, 2].map((i) => (
            <g key={i} opacity={ease(f, wf(scene, 0, 'punch') + i * 8, 8)}>
              <rect x={1030} y={430 + i * 72} width={stackW} height={42} rx={8} fill={PAPER} stroke={INK} strokeWidth={5} />
              <circle cx={1330} cy={451 + i * 72} r={13} fill={INK} opacity={ease(f, wf(scene, 0, 'every') + i * 10, 6)} />
            </g>
          ))}
          <line x1={1330} y1={340} x2={1330} y2={650} stroke={VIO} strokeWidth={8} strokeDasharray="12 10" opacity={ease(f, wf(scene, 0, 'goes'), 10)} />
        </svg>
        <Label x={1030} y={230} start={wf(scene, 0, 'one hole')} size={56} color={VIO}>a hole in every layer</Label>
      </Win>
      <Chip x={820} y={180} start={wf(scene, 1, 'two layers')} color={VIO} soft size={56}>2 layers</Chip>
      <EqSplit x={820} y={300} parts={[[T`2 \times 2`, tt[2]], [T`= 4`, wf(scene, 2, 'four')]]} />
      <Chip x={820} y={410} start={wf(scene, 2, 'four layers', 1)} color={VIO} soft size={56}>4 layers</Chip>
      <EqSplit x={820} y={530} parts={[[T`4 \times 2`, t4[2]], [T`=`, wf(scene, 4, 'answer')], [T`8`, wf(scene, 5, 'eight')]]} lastColor={OK} />
      <Chip x={820} y={650} start={wf(scene, 5, 'choice')} color={OK} size={56}>Choice D</Chip>
      <Confetti x={1640} y={540} start={ans} seed={4} />
      <Answer x={1640} y={540} value="8" start={ans} chime={CHIME} />
      <Label x={100} y={760} start={wf(scene, 6, 'folds')} size={48} color={AMB}>fold edges</Label>
    </>
  );
};

// ---- Solution 2: unfold it ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(1040, 730);
  const m = g.m;
  const o1 = wf(scene, 1, 'open');
  const o2 = wf(scene, 2, 'open');
  const o3 = wf(scene, 3, 'open');
  const fl = [1 - ease(f, o3, 34), 1 - ease(f, o2, 30), 1 - ease(f, o1, 30)];
  const cr = [ease(f, o3 + 28, 10), ease(f, o2 + 24, 10), ease(f, o1 + 24, 10)];
  const lastFold = ease(f, wf(scene, 0, 'last'), 10) * (1 - ease(f, o1 - 6, 8));
  const mir = ease(f, wf(scene, 0, 'mirror'), 10) * (1 - ease(f, o1 - 6, 8));
  const q = sq(scene, 4, 'quarter');
  const two = wf(scene, 4, 'two');
  const t4 = sq(scene, 4, 'four times two');
  const mid: Pt = [(m(0, 0)[0] + m(4, 4)[0]) / 2, (m(0, 0)[1] + m(4, 4)[1]) / 2];
  const quarters: [number, number][] = [[0, 0], [4, 0], [0, 4], [4, 4]];
  return (
    <>
      <Stage>
        <Fig g={g} fl={fl} cr={cr} ho={[1]} ghost={ease(f, o1, 10)} />
        {lastFold > 0 && <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(4, 4)[0]} y2={m(4, 4)[1]} stroke={AMB} strokeWidth={14} opacity={0.8 * lastFold} />}
        {mir > 0 && (
          <g opacity={mir}>
            <path d={`M ${mid[0] - 62} ${mid[1] - 62} L ${mid[0] + 62} ${mid[1] + 62} M ${mid[0] - 62} ${mid[1] - 30} L ${mid[0] - 62} ${mid[1] - 62} L ${mid[0] - 30} ${mid[1] - 62} M ${mid[0] + 62} ${mid[1] + 30} L ${mid[0] + 62} ${mid[1] + 62} L ${mid[0] + 30} ${mid[1] + 62}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {quarters.map(([qx, qy], i) => {
          const o = ease(f, q[0] + i * 12, 10);
          const c = m(qx + 2, qy + 2);
          return (
            <g key={i}>
              <polygon points={pts([m(qx, qy), m(qx + 4, qy), m(qx + 4, qy + 4), m(qx, qy + 4)])} fill={QUAD[i]} opacity={0.3 * o} />
              <text x={c[0]} y={c[1]} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={INK} stroke={C.bg} strokeWidth={8} paintOrder="stroke" opacity={ease(f, two, 8) * o}>2</text>
            </g>
          );
        })}
        {f >= q[0] && [[3, 1], [1, 3], [3, 7], [1, 5], [5, 1], [7, 3], [5, 7], [7, 5]].map(([hx, hy], i) => <circle key={i} cx={m(hx, hy)[0]} cy={m(hx, hy)[1]} r={0.25 * g.k} fill={INK} />)}
      </Stage>
      <Label x={100} y={300} start={wf(scene, 0, 'mirror')} end={o2} color={INK} size={52}>a fold line is a mirror</Label>
      <Counter x={100} y={150} items={[['1 hole', wf(scene, 1, 'one hole')], ['2 holes', wf(scene, 1, 'two holes')], ['4 holes', wf(scene, 2, 'four holes')], ['8 holes', wf(scene, 3, 'eight holes'), OK]]} />
      <EqSplit x={100} y={330} parts={[[T`4 \times 2`, t4[2]], [T`= 8`, wf(scene, 4, 'eight')]]} lastColor={OK} />
      <div style={{ position: 'absolute', left: 100, top: 470, width: 870, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', borderLeft: `14px solid ${GRN}`, fontSize: 50, fontWeight: 800, lineHeight: 1.26, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, wf(scene, 5, 'when', 0, 0, 1)) }}>
        Pick it when you need where the holes are
      </div>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---- Traps ----
const RedCard: React.FC<{ from: number; to?: number; chip: string; children: React.ReactNode }> = ({ from, to = INF, chip, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 90, top: 150, width: 1740, height: 650, background: C.card, borderRadius: 32, borderLeft: `16px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 140, top: 175, background: RED, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 58, fontWeight: 900 }}>{chip}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const L = (i: number) => s(i, 0);
  const a3 = wf(scene, 0, 'three');
  const bGeo = mkG(180, 740, 50);
  const lays = wf(scene, 2, 'lays');
  const bflip = ease(f, lays, 36);
  const cSeq = sq(scene, 3, 'two plus two plus two', 'each');
  const gSeq = sq(scene, 4, 'two four eight');
  const rSeq = sq(scene, 4, 'two four six', 'not');
  const sh = (c: Pt, kind: 'rect' | 'sq' | 'tri', o: number) => {
    const [cx, cy] = c;
    const pp = kind === 'rect' ? [[cx - 60, cy - 120], [cx + 60, cy - 120], [cx + 60, cy + 120], [cx - 60, cy + 120]] : kind === 'sq' ? [[cx - 90, cy - 90], [cx + 90, cy - 90], [cx + 90, cy + 90], [cx - 90, cy + 90]] : [[cx - 90, cy + 90], [cx + 90, cy + 90], [cx + 90, cy - 90]];
    return <polygon points={pts(pp as Pt[])} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
  };
  const cs = wf(scene, 6, 'rectangle');
  const ss = wf(scene, 6, 'small');
  const ts = wf(scene, 6, 'triangle');
  const num = (x: number, y: number, n: string, st: number) => (
    <div style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, st))})`, opacity: ease(f, st, 6) }}>{n}</div>
  );
  return (
    <>
      {/* A */}
      <RedCard from={L(0)} to={L(1)} chip="A 3">
        <Chip x={200} y={300} start={sq(scene, 0, 'three folds')[0]} color={GRN} soft>fold</Chip>
        <Chip x={380} y={300} start={a3 + 8} color={GRN} soft>fold</Chip>
        <Chip x={560} y={300} start={a3 + 16} color={GRN} soft>fold</Chip>
        <Label x={200} y={430} start={wf(scene, 0, 'counts')} strike={wf(scene, 0, 'not')} size={60} color={INK}>3 folds, so 3 layers?</Label>
        <LayerIcon x={240} y={570} n={2} start={wf(scene, 0, 'first')} end={INF} size={110} />
        <Label x={460} y={600} start={wf(scene, 0, 'first')} size={58} color={VIO}>1 fold = 2 layers</Label>
      </RedCard>
      {/* B */}
      <RedCard from={L(1)} to={L(3)} chip="B 4">
        <Chip x={600} y={290} start={wf(scene, 1, 'double')} color={GRN} soft>fold ×2</Chip>
        <Chip x={880} y={290} start={wf(scene, 1, 'twice')} color={GRN} soft>fold ×2</Chip>
        <Chip x={1160} y={290} start={wf(scene, 1, 'diagonal')} color={RED} soft strike={wf(scene, 1, 'fold')}>diagonal ×2</Chip>
        <Stage>
          <Fig g={bGeo} fl={[1, 1, bflip]} ho={[0]} />
        </Stage>
        <Label x={600} y={470} start={wf(scene, 1, 'four')} size={60}>4 layers</Label>
        <Chip x={600} y={600} start={wf(scene, 2, 'doubles')} color={OK} size={56}>doubles too</Chip>
      </RedCard>
      {/* C */}
      <RedCard from={L(3)} to={L(5)} chip="C 6">
        <Win from={L(3)} to={L(4)}>
          <Chip x={200} y={300} start={wf(scene, 3, 'added')} color={RED} soft strike={cSeq[0]}>adds 2 per fold</Chip>
          <EqSplit x={200} y={440} parts={[[T`2`, cSeq[0]], [T`+ 2`, cSeq[2]], [T`+ 2`, cSeq[4]], [T`= 6`, cSeq[4] + 14]]} size={80} />
        </Win>
        <Win from={L(4)} to={L(5)}>
          <Label x={200} y={290} start={L(4)} size={52} color={OK}>a fold doubles the stack</Label>
          <EqSplit x={200} y={370} parts={[[T`2`, gSeq[0]], [T`, 4`, gSeq[1]], [T`, 8`, gSeq[2]]]} size={80} color={OK} />
          <Label x={200} y={510} start={rSeq[0]} size={52} color={RED}>not</Label>
          <Label x={200} y={590} start={rSeq[0]} strike={rSeq[2] + 6} size={80} color={RED}>
            <span style={{ display: 'inline-flex', gap: 22 }}>
              <span style={{ opacity: ease(f, rSeq[0], 6) }}>2,</span>
              <span style={{ opacity: ease(f, rSeq[1], 6) }}>4,</span>
              <span style={{ opacity: ease(f, rSeq[2], 6) }}>6</span>
            </span>
          </Label>
        </Win>
      </RedCard>
      {/* E */}
      <RedCard from={L(5)} to={L(6)} chip="E 16">
        <Chip x={200} y={300} start={wf(scene, 5, 'treats')} color={GRN} soft>fold</Chip>
        <Chip x={380} y={300} start={wf(scene, 5, 'treats', 0, 8)} color={GRN} soft>fold</Chip>
        <Chip x={560} y={300} start={wf(scene, 5, 'treats', 0, 16)} color={GRN} soft>fold</Chip>
        <Chip x={740} y={300} start={wf(scene, 5, 'fourth')} color={RED} soft strike={wf(scene, 5, 'fourth', 0, 14)}>fold 4?</Chip>
        <Label x={200} y={440} start={wf(scene, 5, 'doubles')} size={52} color={RED}>one doubling too many</Label>
        <EqSplit x={200} y={540} parts={[[T`8 \times 2 = 16`, wf(scene, 5, 'once')]]} size={76} color={RED} />
      </RedCard>
      {/* count the folds */}
      <Win from={L(6)} to={L(7)}>
        <Stage>
          {sh([420, 440], 'rect', ease(f, cs, 8))}
          {sh([960, 440], 'sq', ease(f, ss, 8))}
          {sh([1500, 440], 'tri', ease(f, ts, 8))}
        </Stage>
        {num(420, 270, '1', cs)}
        {num(960, 270, '2', ss)}
        {num(1500, 270, '3', ts)}
        <Label x={420} y={590} start={cs} center size={50}>rectangle</Label>
        <Label x={960} y={590} start={ss} center size={50}>small square</Label>
        <Label x={1500} y={590} start={ts} center size={50}>triangle</Label>
        <Chip x={780} y={690} start={wf(scene, 6, 'three')} color={OK} size={56}>3 folds</Chip>
      </Win>
      {/* habit */}
      <Win from={L(7)}>
        <div style={{ position: 'absolute', left: 190, top: 270, width: 1540, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '40px 56px', borderLeft: `16px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center' }}>
          <div style={{ fontSize: 72, fontWeight: 900 }}>Say the layers out loud</div>
          <div style={{ fontSize: 72, fontWeight: 900, color: GRN, marginTop: 24, opacity: ease(f, wf(scene, 7, 'after'), 12) }}>after every fold</div>
        </div>
      </Win>
    </>
  );
};

// ---- Variant ----
const VG = mkG(1100, 800);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = ease(f, wf(scene, 0, 'fold'), 44);
  const eq = wf(scene, 1, 'equal');
  const g2 = ease(f, eq, 36);
  const hl = ease(f, wf(scene, 1, 'two'), 8) * (1 - ease(f, eq - 4, 8));
  const m = VG.m;
  const hp = [wf(scene, 2, 'punch'), wf(scene, 2, 'separate'), wf(scene, 2, 'holes')];
  return (
    <>
      <Stage>
        <Fig g={VG} kind="var" fl={[g1, g2]} ho={hp.map((t) => ease(f, t, 4))} />
        {hl > 0 && (
          <>
            <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(8, 0)[0]} y2={m(8, 0)[1]} stroke={GRN} strokeWidth={14} opacity={hl} strokeLinecap="round" />
            <line x1={m(8, 0)[0]} y1={m(8, 0)[1]} x2={m(8, 8)[0]} y2={m(8, 8)[1]} stroke={VIO} strokeWidth={14} opacity={hl} strokeLinecap="round" />
          </>
        )}
      </Stage>
      <QCard x={QX} y={125} w={960} start={2}>{VAR_Q}</QCard>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={VG} kind="var" fl={[1, 1]} ho={[1, 1, 1]} />
    </Stage>
    <QCard x={QX} y={125} w={960} start={-30}>{VAR_Q}</QCard>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: '1380px 110px' }}>
      <Countdown scene={scene} seconds={5} x={1380} y={370} tick={TICK} />
    </div>
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(1040, 730);
  const u0 = wf(scene, 1, 'four', 0, 0);
  const fl = [1 - ease(f, u0 + 30, 30), 1 - ease(f, u0, 30)];
  const open = ease(f, u0 + 60, 12);
  const cr = [open, open];
  const ho = [1, ease(f, wf(scene, 2, 'three'), 6), ease(f, wf(scene, 2, 'punches'), 6)];
  const ans = lineEnd(scene, 3);
  const tw = sq(scene, 2, 'three punches with four holes each');
  return (
    <>
      <Stage>
        <Fig g={g} kind="var" fl={fl} cr={cr} ho={ho} ghost={ease(f, u0 + 30, 10)} />
      </Stage>
      <Counter x={100} y={140} items={[['2 layers', wf(scene, 0, 'two layers')], ['4 layers', wf(scene, 0, 'four layers'), VIO]]} />
      <LayerIcon x={640} y={150} n={2} start={wf(scene, 0, 'two layers')} end={wf(scene, 0, 'four layers')} size={110} />
      <LayerIcon x={640} y={150} n={4} start={wf(scene, 0, 'four layers')} end={wf(scene, 1, 'four') + 20} size={110} />
      <Chip x={100} y={270} start={wf(scene, 1, 'four')} color={GRN} soft size={52}>1 punch, 4 holes</Chip>
      <EqSplit x={100} y={390} parts={[[T`3 \times 4`, tw[5]], [T`=`, wf(scene, 2, 'is')], [T`12`, wf(scene, 3, 'twelve')]]} lastColor={OK} />
      <Win from={wf(scene, 4, 'folds')}>
        <div style={{ position: 'absolute', left: 100, top: 520, background: C.card, borderRadius: 24, padding: '10px 30px', borderLeft: `12px solid ${VIO}`, fontSize: 50, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>fold: doubles the layers</div>
        <div style={{ position: 'absolute', left: 100, top: 640, background: C.card, borderRadius: 24, padding: '10px 30px', borderLeft: `12px solid ${GRN}`, fontSize: 50, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 4, 'each'), 10) }}>punch: 1 hole per layer</div>
      </Win>
      <Confetti x={1750} y={470} start={ans} seed={6} />
      <Answer x={1750} y={470} value="12" start={ans} chime={CHIME} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hs = wf(scene, 1, 'hole');
  const lab = (x: number, t: string, st: number) => <Label x={x} y={590} start={st} center size={50}>{t}</Label>;
  return (
    <>
      <LayerIcon x={440} y={290} n={1} start={wf(scene, 0, 'idea')} size={140} holes={f >= hs} />
      <LayerIcon x={880} y={290} n={2} start={wf(scene, 0, 'lays')} size={140} holes={f >= hs} />
      <LayerIcon x={1320} y={290} n={4} start={wf(scene, 0, 'layers')} size={140} holes={f >= hs} />
      {lab(510, '1 layer', wf(scene, 0, 'idea'))}
      {lab(990, '2 layers', wf(scene, 0, 'lays'))}
      {lab(1480, '4 layers', wf(scene, 0, 'layers'))}
      <Chip x={715} y={360} start={wf(scene, 0, 'lays')} color={VIO} size={56}>×2</Chip>
      <Chip x={1170} y={360} start={wf(scene, 0, 'double')} color={VIO} size={56}>×2</Chip>
      <Label x={960} y={700} start={wf(scene, 1, 'punch')} center size={64} color={GRN}>1 punch: 1 hole in every layer</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the surprise!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the small solid triangle with one hole and a big "?". No open sheet, no layers, no numbers.
export const Thumb: React.FC = () => {
  const tg = mkG(80, 520, 120);
  const h = tg.m(3, 1);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Open It', <span key="u" style={{ color: RED }}>Up!</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <polygon points={pts([tg.m(0, 0), tg.m(4, 0), tg.m(4, 4)])} fill={PAPER} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <circle cx={h[0]} cy={h[1]} r={30} fill={INK} />
        <text x={470} y={290} textAnchor="middle" dominantBaseline="central" fontSize={230} fontWeight={900} fill={RED}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
