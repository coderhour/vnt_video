import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-five-kings-five-rows';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const VIO = C.violet;
const GREEN = C.primary;
const GOLD = C.amber;
const RED = C.red;
const KING = '#7b61ff';
const DC: Record<string, string> = { '1': '#0cc281', '2': '#7b61ff', '3': '#f59e0b', '4': '#0ea5e9', '5': '#ec4899' };

// ---------- the maths (same as verify.py) ----------
const touch = (a: [number, number], b: [number, number]) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;
const okNum = (s: string) => s.split('').every((c, i) => i === 0 || Math.abs(+c - +s[i - 1]) !== 1);
const permutations = (digits: string): string[] => {
  const out: string[] = [];
  const go = (cur: string, rest: string) => {
    if (!rest) return void out.push(cur);
    for (let i = 0; i < rest.length; i++) go(cur + rest[i], rest.slice(0, i) + rest.slice(i + 1));
  };
  go('', digits);
  return out;
};
const GOOD = permutations('12345').filter(okNum);
const boardOk = (n: string) => n.split('').every((c, i) => n.split('').every((d, j) => j <= i || !touch([i, +c], [j, +d])));
if (GOOD.length !== 14 || GOOD.some((n) => !boardOk(n)) || permutations('12345').filter(boardOk).length !== 14) throw new Error('king counts changed');

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = word inside the phrase, `nth` = which occurrence). */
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
/** Word-timed helper bound to one scene. */
const mk = (scene: Scene) => ({
  w: (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth),
  q: (i: number, words: string, after?: string) => sq(scene, i, words, after),
  end: (i: number) => lineEnd(scene, i),
});

// ---------- helpers ----------
const mix = (a: Pt, b: Pt, e: number): Pt => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
const pent = (cx: number, cy: number, R: number, k: number): Pt => {
  const a = ((-90 + 72 * k) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const T = String.raw;

const Tile: React.FC<{ x: number; y: number; d: string | number; size?: number; o?: number; s?: number; glow?: number; ghost?: boolean }> = ({ x, y, d, size = 110, o = 1, s = 1, glow = 0, ghost }) => {
  if (o <= 0 || s <= 0) return null;
  const col = DC[String(d)];
  const h = size / 2;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <rect x={-h - 14} y={-h - 14} width={size + 28} height={size + 28} rx={size * 0.28} fill={col} opacity={0.3 * glow} />}
      {ghost ? (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="#fff" stroke={col} strokeWidth={5} strokeDasharray="10 8" />
      ) : (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill={col} />
      )}
      <text y={size * 0.03} fill={ghost ? col : '#fff'} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, size * 0.64)} textAnchor="middle" dominantBaseline="central">
        {d}
      </text>
    </g>
  );
};

/** A number as a row of tiles; tile i pops at starts[i]. */
const NRow: React.FC<{ s: string; x: number; y: number; size?: number; gap?: number; starts: number[]; o?: number }> = ({ s, x, y, size = 80, gap, starts, o = 1 }) => {
  const f = useCurrentFrame();
  const g = gap ?? size * 1.14;
  return (
    <>
      {s.split('').map((c, i) => (
        <Tile key={i} d={c} x={x + i * g} y={y} size={size} o={o} s={pop(f, starts[i])} />
      ))}
    </>
  );
};

const Slot: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 110, o = 1 }) => (
  <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.2} fill="#eef0f5" stroke="#c9cfdb" strokeWidth={5} strokeDasharray="12 9" opacity={o} />
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, size)} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 22 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** King token: purple disc, white crown. Centre (x, y), radius r. */
const KingTok: React.FC<{ x: number; y: number; r: number; scale?: number; ghost?: boolean }> = ({ x, y, r, scale = 1, ghost }) => (
  <g transform={`translate(${x} ${y}) scale(${(r / 50) * scale})`}>
    {ghost ? <circle r={50} fill="rgba(138,145,160,0.14)" stroke="#8a91a0" strokeWidth={6} strokeDasharray="14 10" /> : <circle r={50} fill={KING} stroke="#fff" strokeWidth={4} />}
    <path d="M-26 17 L-32 -17 L-15 -2 L0 -26 L15 -2 L32 -17 L26 17 Z" fill={ghost ? '#8a91a0' : '#fff'} />
    <rect x={-26} y={21} width={52} height={9} rx={4} fill={ghost ? '#8a91a0' : '#fff'} />
  </g>
);

// ---------- the board ----------
type K = { r: number; c: number; t: number; end?: number };
type Tint = { r: number; c: number; t: number; color: string; end?: number };
type Clash = { a: [number, number]; b: [number, number]; t: number; end?: number };
const Board: React.FC<{ x: number; y: number; cell?: number; rows?: number; cols?: number; kings?: K[]; tints?: Tint[]; clash?: Clash[]; labels?: number; flip?: number; o?: number; bands?: { kind: 'row' | 'col'; i: number; t: number; end: number }[] }> = ({
  x, y, cell = 120, rows = 5, cols = 5, kings = [], tints = [], clash = [], labels, flip = 0, o = 1, bands = [],
}) => {
  const f = useCurrentFrame();
  const cx = (c: number) => x + cell * (c - 0.5);
  const cy = (r: number) => y + cell * (r - 0.5);
  const win = (t: number, end?: number) => ease(f, t, 8) * (end === undefined ? 1 : fadeTo(f, end, 0, 8));
  const kp = (r: number) => r + (rows + 1 - 2 * r) * flip;
  return (
    <g opacity={o}>
      {Array.from({ length: rows * cols }, (_, k) => {
        const r = Math.floor(k / cols) + 1;
        const c = (k % cols) + 1;
        return <rect key={k} x={x + (c - 1) * cell} y={y + (r - 1) * cell} width={cell} height={cell} fill={(r + c) % 2 ? '#e2e6f1' : '#f4f6fb'} />;
      })}
      <rect x={x} y={y} width={cols * cell} height={rows * cell} rx={cell * 0.05} fill="none" stroke="#b9c0d4" strokeWidth={Math.max(3, cell * 0.04)} />
      {labels !== undefined &&
        Array.from({ length: cols }, (_, k) => <Lbl key={k} p={[cx(k + 1), y - 36]} text={String(k + 1)} size={48} color={DC[String(k + 1)]} o={ease(f, labels + k * 3, 8)} />)}
      {bands.map((b, k) => (
        <rect key={k} x={b.kind === 'row' ? x : x + b.i * cell} y={b.kind === 'row' ? y + b.i * cell : y} width={b.kind === 'row' ? cols * cell : cell} height={b.kind === 'row' ? cell : rows * cell} fill={VIO} opacity={0.25 * win(b.t) * fadeTo(f, b.end, 0, 6)} />
      ))}
      {tints.map((t, k) => (
        <rect key={k} x={x + (t.c - 1) * cell} y={y + (t.r - 1) * cell} width={cell} height={cell} fill={t.color} opacity={0.45 * win(t.t, t.end)} />
      ))}
      {kings.map((k, i) => (
        <KingTok key={i} x={cx(k.c)} y={cy(kp(k.r))} r={cell * 0.36} scale={pop(f, k.t) * (k.end === undefined ? 1 : fadeTo(f, k.end, 0, 8))} />
      ))}
      {clash.map((k, i) => {
        const e = win(k.t, k.end);
        const [ar, ac] = k.a;
        const [br, bc] = k.b;
        return (
          <g key={i} opacity={e}>
            <circle cx={cx(ac)} cy={cy(ar)} r={cell * 0.44} fill="none" stroke={RED} strokeWidth={Math.max(3, cell * 0.06)} />
            <circle cx={cx(bc)} cy={cy(br)} r={cell * 0.44} fill="none" stroke={RED} strokeWidth={Math.max(3, cell * 0.06)} />
            <circle cx={(cx(ac) + cx(bc)) / 2} cy={(cy(ar) + cy(br)) / 2} r={cell * 0.12} fill={RED} stroke="#fff" strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};

const BX = 170;
const BY = 190;
const CELL = 120;
const bcx = (c: number, x = BX, cell = CELL) => x + cell * (c - 0.5);
const bcy = (r: number, y = BY, cell = CELL) => y + cell * (r - 0.5);
const MAIN: [number, number][] = [[1, 1], [2, 3], [3, 5], [4, 2], [5, 4]];
const mainKings = (t: (i: number) => number, end?: number): K[] => MAIN.map(([r, c], i) => ({ r, c, t: t(i), end }));

// ---------- text pieces ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, color: i === parts.length - 1 ? color : C.ink }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 ? color : C.ink} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${color}`, color, borderRadius: 999, padding: '4px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, end = INF, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 800, color, ...fadeUp(f, start), opacity: ease(f, start, 14) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const CHOICES = ['14', '24', '32', '53', '120'];

const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number[]; hi?: number; hiAt?: number }> = ({ x, y, start, pulse, hi, hiAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 26))) : 0;
        const win = hi === i ? ease(f, hiAt, 10) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start + i * 3, 10), background: win > 0 ? C.green : C.card, color: win > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on + 0.1 * win})` }}>
            <span style={{ color: win > 0 ? '#fff' : C.muted, fontSize: 48, fontWeight: 800, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 56, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; mark: number; start?: number }> = ({ x, y, w, mark, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Five kings are placed on a <Tex tex={T`5\times5`} size={52} /> board, one in each row and one in each column, so that no two kings are on squares that touch, even at a corner.{' '}
      <Mark on={mark}>How many placements are there?</Mark>
    </div>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; mark: number; start?: number }> = ({ x, y, w, mark, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Now the board has <Tex tex={T`4`} size={52} /> rows and <Tex tex={T`5`} size={52} /> columns. Place <Tex tex={T`4`} size={52} /> kings, one in each row, all in different columns, so that no two touch.{' '}
      <Mark on={mark}>How many placements?</Mark>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const t0 = w(0, 'five');
  const tCard = at(scene, 1, 0); // card and choices readable by frame 240
  return (
    <>
      <Stage>
        <Board x={BX} y={BY} kings={mainKings((i) => t0 + 6 + i * 14)} />
        <Lbl p={[1150, 765]} text="More than 50?" size={72} color={VIO} o={ease(f, w(1, 'more'), 10)} />
        <Lbl p={[1590, 765]} text="or fewer?" size={72} color={GREEN} o={ease(f, w(1, 'fewer'), 10)} />
      </Stage>
      {f >= tCard && <QCard x={880} y={150} w={980} mark={INF} start={tCard} />}
      {f >= tCard && <ChoiceRow x={880} y={580} start={tCard} />}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, q } = mk(scene);
  const rowT = w(0, 'row');
  const colT = w(0, 'column');
  const bands: { kind: 'row' | 'col'; i: number; t: number; end: number }[] = [
    ...[0, 1, 2, 3, 4].map((i) => ({ kind: 'row' as const, i, t: rowT + i * 10, end: rowT + i * 10 + 14 })),
    ...[0, 1, 2, 3, 4].map((i) => ({ kind: 'col' as const, i, t: colT + i * 10, end: colT + i * 10 + 14 })),
  ];
  const tInset = w(1, 'touch');
  const tDot = w(1, 'corner');
  const tVan = w(3, 'hi');
  const inset = ease(f, tInset, 10) * fadeTo(f, tVan - 6, 0, 8);
  const IX = 920;
  const IY = 692;
  return (
    <>
      <QCard x={880} y={150} w={980} mark={w(2, 'how')} start={-100} />
      <ChoiceRow x={880} y={580} start={-100} pulse={q(2, 'fourteen twenty thirty fifty one')} />
      <Stage>
        <Board x={BX} y={BY} kings={mainKings(() => -100)} bands={bands} />
        <g opacity={inset}>
          <rect x={IX} y={IY} width={72} height={72} fill="#e2e6f1" stroke="#b9c0d4" strokeWidth={3} />
          <rect x={IX + 72} y={IY + 72} width={72} height={72} fill="#e2e6f1" stroke="#b9c0d4" strokeWidth={3} />
          <KingTok x={IX + 36} y={IY + 36} r={26} />
          <KingTok x={IX + 108} y={IY + 108} r={26} />
          <circle cx={IX + 72} cy={IY + 72} r={13} fill={RED} stroke="#fff" strokeWidth={3} opacity={ease(f, tDot, 6)} />
        </g>
        <Lbl p={[IX + 195, IY + 72]} text="touch at a corner" size={52} color={RED} anchor="start" o={ease(f, tDot, 10) * fadeTo(f, tVan - 6, 0, 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 700, ...fadeUp(f, tVan) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const tK = w(0, 'every');
  const tSide = w(0, 'around');
  const tDiag = w(0, 'diagonal');
  const tBack = w(1, 'and');
  const sides: [number, number][] = [[2, 3], [4, 3], [3, 2], [3, 4]];
  const diags: [number, number][] = [[2, 2], [2, 4], [4, 2], [4, 4]];
  const tints: Tint[] = [
    ...sides.map(([r, c]) => ({ r, c, t: tSide, color: RED, end: tBack })),
    ...diags.map(([r, c]) => ({ r, c, t: tDiag, color: RED, end: tBack })),
  ];
  return (
    <>
      <QCard x={880} y={150} w={980} mark={-100} start={-100} />
      <ChoiceRow x={880} y={580} start={-100} />
      <Stage>
        <Board x={BX} y={BY} kings={[{ r: 3, c: 3, t: tK, end: tBack }, ...mainKings((i) => tBack + i * 4)]} tints={tints} />
      </Stage>
      <Chip x={900} y={720} start={tDiag + 10} end={tBack} color={RED}>8 squares stay empty</Chip>
      <Chip x={900} y={720} start={w(1, 'row')} color={VIO}>1 per row</Chip>
      <Chip x={1280} y={720} start={w(1, 'column')} color={VIO}>1 per column</Chip>
    </>
  );
};

// ---------- pause cards (compact layout so the ring fits) ----------
const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  return (
    <>
      {variant ? <VCard x={560} y={150} w={840} mark={20} start={4} /> : <QCard x={560} y={150} w={840} mark={20} start={4} />}
      <Stage>
        {variant ? <Board x={60} y={250} cell={90} rows={4} cols={5} /> : <Board x={60} y={250} cell={90} kings={mainKings(() => -100)} />}
      </Stage>
      {!variant && <ChoiceRow x={560} y={700} start={10} />}
      <Countdown scene={scene} seconds={5} x={1636} y={400} tick={TICK} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ---------- solution 1: the board becomes a number ----------
const COLS_ORDER = [1, 3, 5, 2, 4];
const Strip: React.FC<{ x: number; y: number; a: number; b: number; t: number; end: number; touching: boolean }> = ({ x, y, a, b, t, end, touching }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10) * fadeTo(f, end, 0, 8);
  return (
    <g opacity={o}>
      <Board x={x} y={y} cell={90} rows={2} cols={5} kings={[{ r: 1, c: a, t }, { r: 2, c: b, t: t + 6 }]} clash={touching ? [{ a: [1, a], b: [2, b], t: t + 14 }] : []} />
      {touching ? <Lbl p={[x + 520, y + 90]} text="touch!" size={56} color={RED} anchor="start" o={ease(f, t + 14, 8)} /> : <CK x={x + 540} y={y + 90} s={34} o={ease(f, t + 14, 8)} />}
      {!touching && <Lbl p={[x + 600, y + 90]} text="apart" size={56} color={C.green} anchor="start" o={ease(f, t + 14, 8)} />}
    </g>
  );
};

const Sol1Code: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, q } = mk(scene);
  const tLab = w(0, 'column');
  const r0 = w(0, 'top');
  const rowT = (k: number) => r0 + k * 24;
  const SXc = (k: number) => 960 + k * 150;
  const pulses = q(1, 'one three five two four', 'says');
  const tilesO = fadeTo(f, w(2, 'when'), 0, 8);
  const tNext = w(3, 'rule');
  const tDiff = w(3, 'differ');
  const bands = COLS_ORDER.map((_, k) => ({ kind: 'row' as const, i: k, t: rowT(k), end: rowT(k) + 24 }));
  const sA = w(2, 'touch');
  const sB = w(2, 'columns', 0, 6);
  const toEnd = w(3, 'so');
  return (
    <>
      <Stage>
        <Board x={BX} y={BY} kings={mainKings(() => -100)} labels={tLab} bands={bands} />
        <g opacity={tilesO}>
          {COLS_ORDER.map((d, k) => <Slot key={k} x={SXc(k)} y={440} size={100} o={ease(f, r0 - 6, 8)} />)}
          {COLS_ORDER.map((d, k) => {
            const e = ease(f, rowT(k) + 6, 18);
            const from: Pt = [bcx(MAIN[k][1]), bcy(MAIN[k][0])];
            const p = mix(from, [SXc(k), 440], e);
            const g = Math.sin(Math.PI * lin(f, pulses[k], pulses[k] + 24));
            return f >= rowT(k) + 6 ? <Tile key={k} d={d} x={p[0]} y={p[1]} size={100} s={0.7 + 0.3 * e} glow={g} /> : null;
          })}
        </g>
        <Strip x={900} y={190} a={2} b={3} t={sA} end={toEnd} touching />
        <Strip x={900} y={400} a={2} b={4} t={sB} end={toEnd} touching={false} />
        {/* the rule */}
        {[0, 1, 2, 3].map((i) => {
          const cxp = 1000 + i * 250;
          const t = tDiff + i * 10;
          return (
            <g key={i} opacity={ease(f, t, 10)}>
              <Tile d={i + 1} x={cxp - 70} y={600} size={84} s={pop(f, t)} />
              <Tile d={i + 2} x={cxp + 70} y={600} size={84} s={pop(f, t)} />
              <XS x={cxp} y={600} o={ease(f, t + 8, 8)} s={24} />
            </g>
          );
        })}
      </Stage>
      <Chip x={900} y={604} start={w(2, 'rows')} end={toEnd} color={VIO}>neighboring rows</Chip>
      <Chip x={900} y={716} start={sB - 6} end={toEnd} color={VIO}>neighboring columns</Chip>
      <Chip x={900} y={620} start={w(1, 'every')} end={w(2, 'when')} color={GREEN}>1, 2, 3, 4, 5: each once</Chip>
      <div style={{ position: 'absolute', left: 900, top: 230, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 56, fontWeight: 900, color: RED, borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, tNext) }}>
        no neighbors that differ by 1
      </div>
    </>
  );
};

// ---------- solution 1: pickiest digit ----------
const NB: Record<number, string> = { 1: '345', 2: '45', 3: '15', 4: '12', 5: '123' };
const TY = (i: number) => 270 + i * 108;

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const tA = w(1, 'three');
  const tB = w(1, 'two');
  const t3 = w(2, 'three', 0, 0, 1);
  const hop0 = ease(f, w(3, 'end'), 22);
  const hop1 = ease(f, w(3, 'middle'), 22);
  const SX = (i: number) => 1000 + i * 170;
  const p = mix(mix([150, TY(2)], [SX(0), 470], hop0), [SX(2), 470], hop1);
  const placed = hop0 > 0;
  return (
    <>
      <Chip x={1060} y={220} start={w(0, 'pickiest')} color={GREEN}>Pickiest digit first</Chip>
      <TextRow x={100} y={140} start={w(1, 'digits')} color={C.muted}>each digit can sit next to:</TextRow>
      <Stage>
        {[1, 2, 3, 4, 5].map((d, i) => {
          const hiA = d === 1 || d === 5 ? ease(f, tA, 10) : 0;
          const hiB = d >= 2 && d <= 4 ? ease(f, tB, 10) : 0;
          const hi3 = d === 3 ? ease(f, t3, 10) : 0;
          const o = ease(f, w(1, 'digits', 0, i * 5), 10);
          return (
            <g key={d}>
              <rect x={60} y={TY(i) - 48} width={760} height={96} rx={24} fill={hiA > 0 ? C.primarySoft : hiB > 0 ? C.violetSoft : 'none'} opacity={Math.max(hiA, hiB)} />
              <rect x={60} y={TY(i) - 48} width={760} height={96} rx={24} fill="none" stroke={GOLD} strokeWidth={6} opacity={hi3} />
              {!(d === 3 && placed) ? <Tile d={d} x={150} y={TY(i)} size={80} glow={hi3} s={pop(f, 2 + i * 4)} /> : <Slot x={150} y={TY(i)} size={80} />}
              <text opacity={o} x={235} y={TY(i)} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.muted} dominantBaseline="central">→</text>
              {NB[d].split('').map((c, j) => (
                <Tile key={j} d={c} x={330 + j * 88} y={TY(i)} size={76} o={o} s={d === 3 ? 1 + 0.12 * hi3 : 1} />
              ))}
              {(d === 1 || d === 5) && <Lbl p={[650, TY(i)]} text="3 each" size={48} color={GREEN} anchor="start" o={hiA} />}
              {d >= 2 && d <= 4 && <Lbl p={[650, TY(i)]} text="only 2" size={48} color={VIO} anchor="start" o={hiB} />}
            </g>
          );
        })}
        {[0, 1, 2, 3, 4].map((i) => (
          <Slot key={i} x={SX(i)} y={470} o={ease(f, w(3, 'three'), 10)} />
        ))}
        {placed && <Tile d={3} x={p[0]} y={p[1]} size={110} glow={1} />}
        <Lbl p={[1060, 570]} text="end: 1 neighbor" size={48} color={C.muted} o={ease(f, w(3, 'one', 0, 0, 0), 8) * fadeTo(f, w(3, 'middle'), 0, 8)} />
        <Lbl p={[1340, 570]} text="middle: 2 neighbors" size={48} color={C.muted} o={ease(f, w(3, 'middle', 0, 6), 8)} />
      </Stage>
    </>
  );
};

// ---------- solution 1: three at an end ----------
const REV = (s: string) => s.split('').reverse().join('');
const ENDS = ['31425', '31524', '35142', '35241'];

const Sol1Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, q } = mk(scene);
  const RY = (r: number) => 240 + r * 140;
  const t3 = w(0, 'three');
  const tOne = w(0, 'one');
  const tFive = w(0, 'five');
  const r0 = q(2, 'two five');
  const r1 = q(2, 'two four', 'then five');
  const r2 = q(4, 'four two');
  const r3 = q(4, 'four one', 'then two');
  const times: number[][] = [
    [t3, tOne, w(1, 'four'), r0[0], r0[1]],
    [t3 + 4, tOne + 4, w(1, 'five'), r1[0], r1[1]],
    [t3 + 8, tFive, w(3, 'one'), r2[0], r2[1]],
    [t3 + 12, tFive + 4, w(3, 'two'), r3[0], r3[1]],
  ];
  const tRev = q(6, 'backwards')[0];
  const flipT = (r: number) => tRev + 6 + r * 10;
  return (
    <>
      <Stage>
        {ENDS.map((n, r) => (
          <g key={r}>
            {n.split('').map((c, j) => (
              <Tile key={j} d={c} x={200 + j * 108} y={RY(r)} size={90} s={pop(f, times[r][j])} />
            ))}
            <Board x={722} y={RY(r) - 65} cell={26} kings={n.split('').map((c, j) => ({ r: j + 1, c: +c, t: times[r][j] }))} o={ease(f, times[r][0], 8)} />
          </g>
        ))}
        <g opacity={ease(f, w(1, 'two'), 10) * fadeTo(f, at(scene, 2, 0), 0, 10)}>
          <Tile d={2} x={1030} y={330} size={90} ghost />
          <Lbl p={[1110, 330]} text="can't follow 1" size={52} color={RED} anchor="start" />
          <XS x={1500} y={330} s={24} />
        </g>
        <g opacity={ease(f, w(3, 'four'), 10) * fadeTo(f, at(scene, 4, 0), 0, 10)}>
          <Tile d={4} x={1030} y={330} size={90} ghost />
          <Lbl p={[1110, 330]} text="can't follow 5" size={52} color={RED} anchor="start" />
          <XS x={1500} y={330} s={24} />
        </g>
        <Lbl p={[420, 785]} text="3 first: 4" size={64} color={GREEN} o={ease(f, w(5, 'four'), 10)} />
        {ENDS.map((n, r) => {
          const st = tRev + r * 6;
          return (
            <g key={`b${r}`}>
              {REV(n).split('').map((c, j) => (
                <Tile key={j} d={c} x={1000 + j * 108} y={RY(r)} size={90} s={pop(f, st + j * 2)} />
              ))}
              <Board x={1560} y={RY(r) - 65} cell={26} kings={n.split('').map((c, j) => ({ r: j + 1, c: +c, t: st }))} flip={ease(f, flipT(r), 20)} o={ease(f, st, 8)} />
            </g>
          );
        })}
        <Lbl p={[1240, 785]} text="3 last: 4" size={64} color={GREEN} o={ease(f, w(6, 'four', 0, 0, 0), 10)} />
      </Stage>
      <Chip x={1500} y={738} start={w(6, 'eight')} color={GREEN} size={60}>ends: 8</Chip>
    </>
  );
};

// ---------- solution 1: three in the middle ----------
const GX = [110, 730, 1350];
const GROUPS: { name: string; rows: string[] }[] = [
  { name: 'front', rows: ['13524', '53142'] },
  { name: 'center', rows: ['41352', '25314'] },
  { name: 'back', rows: ['42531', '24135'] },
];

const BlockBox: React.FC<{ n: string; x: number; y: number; size: number; gap: number; o: number }> = ({ n, x, y, size, gap, o }) => {
  const j = n.indexOf('3');
  return <rect x={x + (j - 1) * gap - size / 2 - 8} y={y - size / 2 - 8} width={2 * gap + size + 16} height={size + 16} rx={size * 0.28} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 9" opacity={o} />;
};

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, end } = mk(scene);
  const fly = ease(f, w(0, 'one', 0, 0, 0), 24);
  const flip = ease(f, w(1, 'backwards'), 14) * (1 - ease(f, w(1, 'backwards', 0, 28), 14));
  const intro = fadeTo(f, w(3, 'block'), 0, 10);
  const sx = (a: number, b: number, e: number) => a + (b - a) * e;
  const gT: number[][] = [
    [w(3, 'one'), w(3, 'or')],
    [w(4, 'four'), w(4, 'or')],
    [w(5, 'just'), w(5, 'backwards')],
  ];
  const two = [w(5, 'two'), w(5, 'two', 0, 12), w(5, 'two', 0, 24)];
  const tSix = w(5, 'six');
  return (
    <>
      <Stage>
        <g opacity={intro}>
          <Slot x={800} y={400} o={1 - fly} size={120} />
          <Slot x={1120} y={400} o={1 - fly} size={120} />
          <Tile d={3} x={960} y={400} size={120} glow={1} s={pop(f, 4)} />
          <Tile d={1} x={sx(300, sx(800, 1120, flip), fly)} y={400} size={120} o={fly > 0 ? 1 : 0} />
          <Tile d={5} x={sx(1620, sx(1120, 800, flip), fly)} y={400} size={120} o={fly > 0 ? 1 : 0} />
          <rect x={720} y={325} width={480} height={150} rx={40} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, w(1, 'stick'), 10)} />
          <Lbl p={[960, 540]} text="the block" size={48} color={VIO} o={ease(f, w(1, 'block'), 10)} />
        </g>
        {GROUPS.map((g, gi) => (
          <g key={g.name}>
            <Lbl p={[GX[gi] + 200, 240]} text={g.name} size={48} color={C.muted} o={ease(f, gT[gi][0] - 10, 10)} />
            {g.rows.map((n, r) => {
              const st = gT[gi][r];
              const y = 330 + r * 120;
              return (
                <g key={n}>
                  <NRow s={n} x={GX[gi]} y={y} size={84} gap={100} starts={[0, 1, 2, 3, 4].map((k) => st + k * 2)} />
                  <BlockBox n={n} x={GX[gi]} y={y} size={84} gap={100} o={ease(f, st + 10, 10)} />
                </g>
              );
            })}
            <Lbl p={[GX[gi] + 200, 570]} text="2" size={64} color={GREEN} o={ease(f, two[gi], 10)} />
          </g>
        ))}
      </Stage>
      <Chip x={250} y={640} start={w(2, 'four')} end={w(3, 'block')} color={RED}>4 can't touch 5</Chip>
      <Chip x={1000} y={640} start={w(2, 'two', 0, 0, 0)} end={w(3, 'block')} color={RED}>2 can't touch 1</Chip>
      <EqSplit x={130} y={632} parts={[[T`2+2+2`, tSix - 20], [T`=6`, tSix]]} color={GREEN} />
      <EqSplit x={1000} y={632} parts={[[T`8+6`, w(6, 'eight')], [T`=14`, w(6, 'fourteen')]]} color={GREEN} />
      <ChoiceRow x={100} y={758} start={w(6, 'plus')} hi={0} hiAt={end(6)} />
      <Answer x={1690} y={720} value="14" start={end(6)} chime={CHIME} />
    </>
  );
};

// ---------- the friendship map ----------
const EDGES: [number, number][] = [[1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 5]];
const RING = [1, 3, 5, 2, 4];
const isSide = (a: number, b: number) => {
  const d = Math.abs(RING.indexOf(a) - RING.indexOf(b));
  return d === 1 || d === 4;
};
const along = (pts: Pt[], p: number): Pt => {
  const n = pts.length - 1;
  const q = Math.min(0.999999, Math.max(0, p)) * n;
  const i = Math.floor(q);
  return mix(pts[i], pts[i + 1], q - i);
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, q } = mk(scene);
  const MC: Pt = [1190, 480];
  const MR = 255;
  const circP = (d: number): Pt => pent(MC[0], MC[1], MR, d - 1);
  const ringP = (d: number): Pt => pent(MC[0], MC[1], MR, RING.indexOf(d));
  const e = ease(f, w(3, 'slide'), 40);
  const P = (d: number): Pt => mix(circP(d), ringP(d), e);
  const tDots = w(1, 'digit');
  const edgeAt = q(2, 'three four five four five five');
  const after4 = ease(f, w(4, 'every'), 10);
  const t5 = lin(f, w(5, 'trip'), w(5, 'once', 0, 10));
  const trip1 = RING.map((d) => ringP(d));
  const t6a = lin(f, w(6, 'start'), w(6, 'dots', 0, 6));
  const t6b = lin(f, w(6, 'either', 0, -30), w(6, 'way', 0, 10));
  const cw = RING.map((d) => ringP(d));
  const ccw = [1, 4, 2, 5, 3].map((d) => ringP(d));
  const rowA = q(9, 'three one five two four');
  const rowB = q(9, 'three five one four two', 'and');
  const tripA = [3, 1, 5, 2, 4].map((d) => ringP(d));
  const tripB = [3, 5, 1, 4, 2].map((d) => ringP(d));
  const t9a = lin(f, rowA[0], rowA[4]);
  const t9b = lin(f, rowB[0], rowB[4]);
  const mark = (p: number, pts: Pt[]) => (p > 0 && p < 1 ? along(pts, p) : null);
  const m5 = mark(t5, trip1);
  const m6 = t6a > 0 && t6a < 1 ? along(cw, t6a) : t6b > 0 && t6b < 1 ? along(ccw, t6b) : null;
  const m9 = t9a > 0 && t9a < 1 ? along(tripA, t9a) : t9b > 0 && t9b < 1 ? along(tripB, t9b) : null;
  const marker = m5 ?? m6 ?? m9;
  const trail = (pts: Pt[], p: number, col: string, o = 0.55) =>
    pts.slice(0, -1).map((a, i) => <Seg key={i} a={a} b={pts[i + 1]} color={col} w={16} o={o} p={Math.min(1, Math.max(0, p * (pts.length - 1) - i))} />);
  const LX = 130;
  const tShort = w(8, 'shortcut');
  const tBetween = w(8, 'between');
  const t9 = w(9, 'three');
  const loopOn = ease(f, tShort, 10) * fadeTo(f, t9 - 4, 0, 8);
  const rows1 = fadeTo(f, t9 - 4, 0, 8);
  const rowTimes = (n: number, a: number, b: number) => [0, 1, 2, 3, 4].map((k) => a + ((b - a) * k) / 4 + n * 0);
  return (
    <>
      <Chip x={90} y={136} start={w(0, 'friendship')} color={VIO}>Friendship map</Chip>
      <TextRow x={90} y={256} start={2} end={w(3, 'slide')} color={C.muted}>neighbors must differ by 2 or more</TextRow>
      <Stage>
        <g opacity={rows1}>
          <NRow s="13524" x={LX} y={290} size={78} gap={92} starts={rowTimes(0, w(5, 'trip'), w(5, 'once'))} />
          <NRow s="14253" x={LX} y={385} size={78} gap={92} starts={rowTimes(1, w(6, 'dots'), w(6, 'way'))} />
        </g>
        {EDGES.map(([a, b], i) => {
          const side = isSide(a, b);
          const p = ease(f, edgeAt[i], 16);
          const col = after4 > 0 ? (side ? GREEN : VIO) : '#9aa3b5';
          const width = a === 1 && b === 5 ? 9 + after4 * 3 : 8;
          const glow = (a === 1 && b === 5) || (a === 1 && b === 3) || (a === 3 && b === 5) ? loopOn : 0;
          return (
            <g key={`${a}-${b}`}>
              {glow > 0 && <Seg a={P(a)} b={P(b)} color={GOLD} w={22} o={glow * 0.55} p={p} />}
              <Seg a={P(a)} b={P(b)} color={col} w={width} p={p} />
            </g>
          );
        })}
        {f < w(6, 'start') && trail(trip1, t5, VIO)}
        {t6a > 0 && t6a < 1 && trail(cw, t6a, VIO)}
        {t6b > 0 && t6b < 1 && trail(ccw, t6b, VIO)}
        <g opacity={fadeTo(f, rowB[0] - 6, 0, 8)}>{trail(tripA, t9a, VIO, 0.7)}</g>
        {trail(tripB, t9b, VIO, 0.7)}
        {[1, 2, 3, 4, 5].map((d) => {
          const pp = P(d);
          return (
            <g key={d} opacity={ease(f, tDots + (d - 1) * 8, 10)}>
              <circle cx={pp[0]} cy={pp[1]} r={46} fill={DC[String(d)]} stroke="#fff" strokeWidth={5} />
              <text x={pp[0]} y={pp[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central">{d}</text>
            </g>
          );
        })}
        {marker && <circle cx={marker[0]} cy={marker[1]} r={20} fill={C.ink} stroke="#fff" strokeWidth={5} />}
        <Lbl p={[1630, 300]} text="pentagon!" size={66} color={VIO} o={ease(f, w(3, 'pentagon'), 10)} />
        <Lbl p={[mix(ringP(1), ringP(5), 0.5)[0] - 135, mix(ringP(1), ringP(5), 0.5)[1] + 10]} text="shortcut" size={50} color={VIO} o={ease(f, w(4, 'shortcut'), 10)} />
        <Lbl p={[LX, 560]} text="1–3–5 + shortcut = loop" size={50} color={RED} anchor="start" o={ease(f, tBetween, 10) * rows1} />
        <XS x={LX + 625} y={560} o={ease(f, tBetween + 10, 8) * rows1} s={22} />
        <Lbl p={[1520, 420]} text="end" size={56} color={GOLD} anchor="start" o={ease(f, w(8, 'end', 0, 0, 0), 10)} />
        <g opacity={ease(f, rowA[0] - 8, 8) * fadeTo(f, w(10, 'ten') - 4, 0, 8)}>
          <NRow s="31524" x={LX} y={290} size={78} gap={92} starts={rowA} />
          <NRow s="35142" x={LX} y={385} size={78} gap={92} starts={rowB} />
          <NRow s="42513" x={LX} y={490} size={78} gap={92} starts={[0, 1, 2, 3, 4].map((k) => w(9, 'backwards') + k * 2)} />
          <NRow s="24153" x={LX} y={585} size={78} gap={92} starts={[0, 1, 2, 3, 4].map((k) => w(9, 'backwards') + 6 + k * 2)} />
          <Lbl p={[LX - 40, 680]} text="+ backwards = 4" size={52} color={GREEN} anchor="start" o={ease(f, w(9, 'four more'), 8)} />
        </g>
      </Stage>
      <EqSplit x={LX} y={440} parts={[[T`5\times 2`, w(7, 'five')], [T`=10`, w(7, 'ten')]]} end={tShort - 4} />
      <EqSplit x={LX} y={440} parts={[[T`10+4`, w(10, 'ten')], [T`=14`, w(10, 'fourteen')]]} color={GREEN} />
      <Chip x={90} y={620} start={w(10, 'pick')} color={VIO}>neighbor rule? draw the map</Chip>
    </>
  );
};

// ---------- traps ----------
const StripSm: React.FC<{ x: number; y: number; a: number; b: number; t: number; end?: number }> = ({ x, y, a, b, t, end }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, t, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 8))}>
      <Board x={x} y={y} cell={46} rows={2} cols={5} kings={[{ r: 1, c: a, t }, { r: 2, c: b, t }]} clash={[{ a: [1, a], b: [2, b], t: t + 6 }]} />
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const CY = (i: number) => 128 + i * 177;
  const tc = [w(0, 'hundred'), w(1, 'fifty'), w(2, 'thirty'), w(3, 'twenty')];
  const vals = ['120', '53', '32', '24'];
  const fin = (i: number, d = 0) => ease(f, tc[i] + d, 12);
  const cards = fadeTo(f, at(scene, 3, 1.5), 0, 10);
  return (
    <>
      <Stage>
        {vals.map((v, i) => (
          <g key={v} opacity={fin(i) * cards} transform={`translate(0 ${(1 - fin(i)) * 20})`}>
            <rect x={100} y={CY(i)} width={1720} height={162} rx={28} fill={C.card} />
            <rect x={100} y={CY(i)} width={14} height={162} rx={7} fill={RED} />
            <text x={150} y={CY(i) + 85} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={112} dominantBaseline="central">{v}</text>
          </g>
        ))}
        {/* E: every one-per-row-and-column board, e.g. the diagonal 12345 */}
        <g opacity={ease(f, w(0, 'every'), 10) * cards}>
          <Board x={1640} y={CY(0) + 13} cell={28} kings={[1, 2, 3, 4, 5].map((k) => ({ r: k, c: k, t: w(0, 'every') }))} />
          <XS x={1580} y={CY(0) + 83} s={26} />
        </g>
        {/* D: 2 then 3 banned, 3 then 2 forgotten */}
        <StripSm x={1030} y={CY(1) + 36} a={2} b={3} t={w(1, 'like')} end={INF} />
        <StripSm x={1330} y={CY(1) + 36} a={3} b={2} t={w(1, 'like', 0, 0, 1)} end={INF} />
        <XS x={1700} y={CY(1) + 83} o={ease(f, w(1, 'forgets'), 10) * cards} s={26} />
        {/* C: after 3-1-4 only 2 fits */}
        <g opacity={ease(f, w(2, 'they'), 10) * cards}>
          <Tile d={3} x={1130} y={CY(2) + 81} size={76} />
          <Tile d={1} x={1216} y={CY(2) + 81} size={76} />
          <Tile d={4} x={1302} y={CY(2) + 81} size={76} />
        </g>
        <g opacity={ease(f, w(2, 'all'), 10) * cards}>
          <Lbl p={[1382, CY(2) + 81]} text="→" size={56} color={C.muted} />
          <Tile d={2} x={1462} y={CY(2) + 81} size={76} />
          <Lbl p={[1530, CY(2) + 81]} text="1 choice" size={52} color={RED} anchor="start" />
        </g>
        {/* B: 31245 with 1-2 and 4-5 marked */}
        <g opacity={ease(f, w(3, 'anywhere'), 10) * cards}>
          {[3, 1, 2, 4, 5].map((d, j) => (
            <Tile key={j} d={d} x={1330 + j * 90} y={CY(3) + 83} size={76} />
          ))}
          <XS x={1330 + 135} y={CY(3) + 83 + 56} s={14} />
          <XS x={1330 + 3 * 90 + 45} y={CY(3) + 83 + 56} s={14} />
        </g>
      </Stage>
      {[
        { t: T`5\times4\times3\times2\times1=120`, sub: 'touching or not', i: 0 },
        { t: '', sub: '3 then 2: forgotten', i: 1 },
        { t: T`2\times2\times2\times2\times2=32`, sub: "if each king had 2 choices", i: 2 },
        { t: T`4\times3\times2\times1=24`, sub: '3 first, rest anywhere', i: 3 },
      ].map(({ t, sub, i }) => (
        <div key={i} style={{ position: 'absolute', left: 390, top: CY(i) + 18, opacity: fin(i, 4) * cards, whiteSpace: 'nowrap' }}>
          {t ? <Tex tex={t} size={52} /> : <div style={{ fontSize: 52, fontWeight: 900 }}>2 then 3: banned</div>}
          <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 6 }}>{sub}</div>
        </div>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const t1 = at(scene, 1, 0);
  return (
    <>
      <VCard x={880} y={150} w={980} mark={w(1, 'how')} start={w(0, 'your')} />
      <Stage>
        <Board x={170} y={250} rows={4} cols={5} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={ease(f, t1 + i * 8, 8)}>
            <KingTok x={960 + i * 110} y={540} r={46} scale={pop(f, t1 + i * 8)} />
          </g>
        ))}
      </Stage>
      <Chip x={900} y={612} start={w(1, 'one')} color={VIO}>1 per row</Chip>
      <Chip x={1240} y={612} start={w(1, 'different')} color={VIO}>different columns</Chip>
      <Chip x={900} y={724} start={w(1, 'touch')} color={RED}>no touching</Chip>
    </>
  );
};

// ---------- variant solution ----------
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, q, end } = mk(scene);
  const MC: Pt = [400, 380];
  const MR = 185;
  const rp = (d: number): Pt => pent(MC[0], MC[1], MR, RING.indexOf(d));
  const tOut: Record<number, [number, number]> = {
    3: [w(1, 'three'), w(2, 'one')],
    1: [w(2, 'one'), w(2, 'five', 0, 0, 1)],
    5: [w(2, 'five', 0, 0, 1), w(3, 'two')],
    2: [w(3, 'two'), w(4, 'taking')],
    4: [w(4, 'taking'), INF],
  };
  const alive = (d: number) => 1 - ease(f, tOut[d][0], 8) * (1 - ease(f, tOut[d][1], 8));
  const pulses = q(0, 'each time one dot', 'columns').map((t) => t);
  const hl = (edges: [number, number][], a: number, b: number, color: string, width = 14) =>
    edges.map(([x, y]) => <Seg key={`${x}${y}${a}`} a={rp(x)} b={rp(y)} color={color} w={width} o={ease(f, a, 8) * fadeTo(f, b, 0, 8)} />);
  const tRing = w(1, 'ring');
  const tChain1 = w(2, 'chain');
  const tChain2 = w(2, 'five', 0, 10, 1);
  const tTri = w(3, 'three');
  const tTri2 = w(4, 'taking');
  const rowAt = [w(1, 'eight'), w(2, 'two trips'), w(2, 'more'), w(4, 'makes four', 1), w(4, 'four more')];
  const order = [3, 1, 5, 2, 4];
  const counts = ['8', '2', '2', '4', '4'];
  const TYr = (i: number) => 270 + i * 100;
  // trip tiles
  const cell = (c: number, r: number): Pt => [120 + c * 440, 660 + r * 100];
  const gA = fadeTo(f, tTri2, 0, 8);
  const tiles = (arr: string[], c: number, ts: number[], op = 1) =>
    arr.map((n, r) => <NRow key={n} s={n} x={cell(c, r)[0]} y={cell(c, r)[1]} size={76} gap={88} starts={[0, 1, 2, 3, 4].map(() => ts[r])} o={op} />);
  return (
    <>
      <Stage>
        {EDGES.map(([a, b]) => (
          <Seg key={`${a}${b}`} a={rp(a)} b={rp(b)} color="#9aa3b5" w={7} o={alive(a) * alive(b)} />
        ))}
        {hl([[1, 5], [5, 2], [2, 4], [4, 1]], tRing, tChain1 - 4, GREEN)}
        {hl([[3, 5], [5, 2], [2, 4]], tChain1, tChain2 - 4, GREEN)}
        {hl([[3, 1], [1, 4], [4, 2]], tChain2, w(3, 'take'), GREEN)}
        {hl([[1, 3], [3, 5], [1, 5]], tTri, tTri2 - 4, GOLD)}
        {hl([[1, 4]], w(3, 'four'), tTri2 - 4, VIO)}
        {hl([[1, 3], [3, 5], [1, 5]], tTri2, INF, GOLD)}
        {hl([[2, 5]], tTri2, INF, VIO)}
        {[1, 2, 3, 4, 5].map((d) => {
          const p = rp(d);
          const a = alive(d);
          const pu = Math.sin(Math.PI * lin(f, pulses[0] + (d - 1) * 9, pulses[0] + (d - 1) * 9 + 20));
          return (
            <g key={d} opacity={0.18 + 0.82 * a}>
              <circle cx={p[0]} cy={p[1]} r={46 + 8 * pu} fill={a > 0.5 ? DC[String(d)] : '#fff'} stroke={a > 0.5 ? '#fff' : DC[String(d)]} strokeWidth={a > 0.5 ? 5 : 6} strokeDasharray={a > 0.5 ? undefined : '10 8'} />
              <text x={p[0]} y={p[1] + 2} fill={a > 0.5 ? '#fff' : DC[String(d)]} fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central">{d}</text>
            </g>
          );
        })}
        <Lbl p={[rp(4)[0] - 58, rp(4)[1]]} anchor="end" text="end" size={52} color={VIO} o={ease(f, w(3, 'end'), 8) * gA} />
        <Lbl p={[rp(2)[0] - 58, rp(2)[1]]} anchor="end" text="end" size={52} color={VIO} o={ease(f, w(4, 'same'), 8)} />
        {/* trips as numbers */}
        <g opacity={gA}>
          {tiles(['4135', '4153'], 0, [w(3, 'either', 0, 0), w(3, 'either', 0, 14)])}
          {tiles(['5314', '3514'], 1, [w(4, 'backwards'), w(4, 'backwards', 0, 12)])}
          <Lbl p={[900, 710]} text="4" size={64} color={GREEN} o={ease(f, w(4, 'makes four', 1), 8)} />
        </g>
        {tiles(['2513', '2531'], 0, [w(4, 'works'), w(4, 'works', 0, 12)], ease(f, tTri2, 8))}
        {tiles(['3152', '1352'], 1, [w(4, 'four more'), w(4, 'four more', 0, 12)], ease(f, tTri2, 8))}
        {/* table */}
        <Lbl p={[1090, 190]} text="dot out" size={48} color={C.muted} o={ease(f, rowAt[0] - 20, 8)} />
        <Lbl p={[1580, 190]} text="trips" size={48} color={C.muted} o={ease(f, rowAt[0] - 20, 8)} />
        {order.map((d, i) => (
          <g key={d} opacity={ease(f, tOut[d][0], 10)}>
            <Tile d={d} x={1090} y={TYr(i)} size={80} />
            <Lbl p={[1330, TYr(i)]} text="→" size={56} color={C.muted} o={ease(f, rowAt[i], 8)} />
            <Lbl p={[1580, TYr(i)]} text={counts[i]} size={72} color={GREEN} o={ease(f, rowAt[i], 8)} />
          </g>
        ))}
      </Stage>
      <EqSplit x={130} y={610} parts={[[T`4\times 2`, w(1, 'four', 0, 0, 1)], [T`=8`, w(1, 'eight')]]} end={w(2, 'take') - 4} />
      <EqSplit x={1000} y={745} parts={[[T`8+2+2+4+4`, w(5, 'eight')], [T`=20`, w(5, 'twenty')]]} color={GREEN} />
      <Sequence from={end(5)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const tTiles = w(0, 'number');
  const tRule = w(0, 'neighbor');
  return (
    <>
      <Stage>
        <Board x={BX} y={BY} kings={mainKings((i) => 6 + i * 6)} />
        {COLS_ORDER.map((d, k) => (
          <Tile key={k} d={d} x={1000 + k * 150} y={300} size={100} s={pop(f, tTiles + k * 4)} o={ease(f, tTiles + k * 4, 8)} />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 400, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 56, fontWeight: 900, color: RED, borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, tRule) }}>
        no neighbors that differ by 1
      </div>
      <Chip x={900} y={588} start={w(1, 'pickiest')} color={GREEN}>pickiest digit first</Chip>
      <Chip x={900} y={704} start={w(1, 'friendship')} color={VIO}>draw the friendship map</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-code': Sol1Code,
  sol1: Sol1,
  'sol1-ends': Sol1Ends,
  'sol1-middle': Sol1Middle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the board with five kings, no labels, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Keep Them', <span key="b" style={{ color: RED }}>Apart</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Board x={40} y={20} cell={120} kings={mainKings(() => -100)} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
