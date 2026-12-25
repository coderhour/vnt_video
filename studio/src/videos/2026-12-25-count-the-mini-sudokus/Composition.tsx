import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-count-the-mini-sudokus';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const DARK = '#333333';
const PUR = '#7b61ff';
const GRN = '#0cc281';
const AMB = '#f59e0b';
const RED = '#ef4343';
const TINT = ['rgba(12,194,129,0.10)', 'rgba(123,97,255,0.10)', 'rgba(245,158,11,0.12)', 'rgba(60,131,246,0.10)'];
const TINT2 = ['rgba(12,194,129,0.34)', 'rgba(123,97,255,0.34)', 'rgba(245,158,11,0.38)', 'rgba(60,131,246,0.34)'];

const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));

// ---------- the figure ----------
type D = { r: number; c: number; d: string | number; color?: string; start: number; end?: number; size?: number; kind?: 'pop' | 'fade'; badge?: boolean; crossAt?: number };
type Bx = { r0: number; c0: number; r1: number; c1: number; color?: string; fill?: string; start: number; end?: number; w?: number; dash?: boolean; pulse?: boolean };

/** Items from a grid written row by row ("." = empty). `start` may depend on the square. */
const G = (rows: string[], color: string, start: number | ((r: number, c: number) => number), o: Partial<D> = {}): D[] =>
  rows.flatMap((row, r) => [...row].flatMap((ch, c) => (ch === '.' ? [] : [{ r: r + 1, c: c + 1, d: ch, color, start: typeof start === 'number' ? start : start(r + 1, c + 1), ...o }])));

const Mini: React.FC<{ cell: number; x: number; y: number; base?: string[]; items?: D[]; boxes?: Bx[]; rows?: number; children?: React.ReactNode }> = ({ cell, x, y, base = [], items = [], boxes = [], rows = 4, children }) => {
  const f = useCurrentFrame();
  const W = 4 * cell;
  const H = rows * cell;
  const sw = cell >= 100 ? 8 : 5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {[0, 1, 2, 3].map((b) => {
          const bx = (b & 1) * 2 * cell;
          const by = (b >> 1) * 2 * cell;
          const h = Math.min(2 * cell, H - by);
          return h > 0 ? <rect key={b} x={bx} y={by} width={2 * cell} height={h} fill={TINT[b]} /> : null;
        })}
        {[1, 3].map((i) => <line key={'v' + i} x1={i * cell} y1={0} x2={i * cell} y2={H} stroke="#d3d8e4" strokeWidth={3} />)}
        {[1, 3].filter((i) => i * cell < H).map((i) => <line key={'h' + i} x1={0} y1={i * cell} x2={W} y2={i * cell} stroke="#d3d8e4" strokeWidth={3} />)}
        {boxes.map((b, i) => {
          const o = win(f, b.start, b.end) * (b.pulse ? 0.55 + 0.45 * Math.sin(f / 5) : 1);
          return <rect key={i} x={b.c0 * cell} y={b.r0 * cell} width={(b.c1 - b.c0 + 1) * cell} height={(b.r1 - b.r0 + 1) * cell} fill={b.fill ?? 'none'} stroke={b.color ?? 'none'} strokeWidth={b.w ?? 7} strokeDasharray={b.dash ? '14 10' : undefined} opacity={o} />;
        })}
        <rect x={0} y={0} width={W} height={H} fill="none" stroke={DARK} strokeWidth={sw} />
        <line x1={2 * cell} y1={0} x2={2 * cell} y2={H} stroke={DARK} strokeWidth={sw} />
        {2 * cell < H && <line x1={0} y1={2 * cell} x2={W} y2={2 * cell} stroke={DARK} strokeWidth={sw} />}
        {base.flatMap((row, r) =>
          [...row].map((ch, c) => (ch === '.' ? null : (
            <text key={`b${r}${c}`} x={(c + 0.5) * cell} y={(r + 0.5) * cell + cell * 0.03} textAnchor="middle" dominantBaseline="central" fontSize={cell * 0.55} fontWeight={900} fill={DARK}>{ch}</text>
          ))),
        )}
        {items.map((it, i) => {
          const fade = it.kind === 'fade';
          const p = fade ? ease(f, it.start, 8) : Math.min(1.12, pop(f, it.start));
          const o = (fade ? p : Math.min(1, p * 3)) * (it.end === undefined ? 1 : 1 - ease(f, it.end, 8));
          if (o <= 0.001) return null;
          const cx = (it.c - 0.5) * cell;
          const cy = (it.r - 0.5) * cell;
          const fs = (it.size ?? (it.badge ? 0.4 : 0.55)) * cell;
          const cr = it.crossAt === undefined ? 0 : ease(f, it.crossAt, 6);
          return (
            <g key={i} opacity={o} transform={`translate(${cx} ${cy}) scale(${fade ? 1 : Math.max(p, 0)})`}>
              {it.badge && <circle r={cell * 0.3} fill="#fff" stroke={it.color ?? PUR} strokeWidth={4} strokeDasharray="9 7" />}
              <text y={fs * 0.03} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={it.color ?? PUR}>{it.d}</text>
              {cr > 0 && <line x1={-fs * 0.45} y1={-fs * 0.45} x2={-fs * 0.45 + fs * 0.9 * cr} y2={-fs * 0.45 + fs * 0.9 * cr} stroke={RED} strokeWidth={Math.max(5, cell * 0.07)} strokeLinecap="round" />}
            </g>
          );
        })}
        {children}
      </svg>
    </div>
  );
};

/** A 2×2 piece of a sudoku (d = r1c1 r1c2 r2c1 r2c2). */
const Blk: React.FC<{ x: number; y: number; cell: number; d: string; color?: string; fill?: string; start?: number }> = ({ x, y, cell, d, color = DARK, fill = '#fff', start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 2 * cell, height: 2 * cell, opacity: ease(f, start, 10), background: fill, border: `5px solid ${DARK}`, boxSizing: 'border-box', display: 'grid', gridTemplateColumns: '1fr 1fr', fontSize: cell * 0.58, fontWeight: 900, color, textAlign: 'center', lineHeight: `${cell - 2.5}px` }}>
      {[...d].map((ch, i) => <div key={i}>{ch}</div>)}
    </div>
  );
};

// ---------- small helpers ----------
const V: React.FC<{ s: number; e?: number; children: React.ReactNode; up?: boolean }> = ({ s, e, children, up }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: up ? `translateY(${(1 - ease(f, s, 14)) * 22}px)` : undefined, pointerEvents: 'none' }}>{children}</div>;
};

const Tx: React.FC<{ x: number; y: number; tex: string; s: number; e?: number; size?: number; color?: string }> = ({ x, y, tex, s, e, size = 80, color = C.ink }) => (
  <V s={s} e={e} up>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>
  </V>
);

const T: React.FC<{ x: number; y: number; s: number; e?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, s, e, size = 56, color = C.ink, w = 900, align = 'left', weight = 800, children }) => (
  <V s={s} e={e} up>
    <Text x={x} y={y} w={w} size={size} color={color} align={align} weight={weight}>{children}</Text>
  </V>
);

const TickIcon: React.FC<{ x: number; y: number; s: number; e?: number; size?: number; color?: string }> = ({ x, y, s, e, size = 54, color = GRN }) => (
  <V s={s} e={e}>
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </V>
);
const CrossIcon: React.FC<{ x: number; y: number; s: number; e?: number; size?: number }> = ({ x, y, s, e, size = 54 }) => (
  <V s={s} e={e}>
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  </V>
);

/** Two stacked arcs under the tags: a quadratic curve between two x positions. */
const Arc: React.FC<{ x1: number; x2: number; y: number; depth: number; color: string; s: number; e?: number }> = ({ x1, x2, y, depth, color, s, e }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 16);
  return (
    <V s={s} e={e}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + depth * 2} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
    </V>
  );
};

const Pil: React.FC<{ x: number; y: number; color: string; s: number; e?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s, e, size = 44, children }) => (
  <V s={s} e={e} up>
    <Pill x={x} y={y} color={color} style={{ fontSize: size }}>{children}</Pill>
  </V>
);

// main grid placement
const MX = 200, MY = 200, MC = 130;
const cxs = (c: number) => MX + (c - 0.5) * MC;
const cys = (r: number) => MY + (r - 0.5) * MC;
const Main: React.FC<{ base?: string[]; items?: D[]; boxes?: Bx[]; rows?: number; children?: React.ReactNode }> = (p) => <Mini cell={MC} x={MX} y={MY} {...p} />;

/** Missing-number tags under the four columns of the main grid. */
const ColTags: React.FC<{ tags: string[]; s: number[]; e?: (number | undefined)[]; color?: string }> = ({ tags, s, e = [], color = AMB }) => (
  <>
    {tags.map((t, c) => (
      <T key={c} x={cxs(c + 1)} y={730} w={MC} align="center" size={54} color={color} weight={900} s={s[c]} e={e[c]}>{t}</T>
    ))}
  </>
);

const ROW_Y = [0, 0, 0, 0].map((_, i) => MY + (i + 0.5) * MC);

// ---------- the four tops, each with a slot for its number of finishes ----------
const TOPS = [['1234', '3412'], ['1234', '3421'], ['1243', '3421'], ['1243', '3412']];
type Slot = { val: string; at: number; color?: string } | null;
const Tops: React.FC<{ x: number; y: number; cell: number; gap: number; slots: Slot[]; dashed?: boolean[]; start?: number; label?: boolean; size?: number; hide?: boolean[]; slotDy?: number }> = ({ x, y, cell, gap, slots, dashed = [], start = 0, label, size = 72, hide = [], slotDy = 8 }) => {
  const f = useCurrentFrame();
  const step = 4 * cell + gap;
  return (
    <>
      {TOPS.map((t, i) => {
        const o = ease(f, start + i * 3, 10) * (hide[i] ? 0 : 1) * (dashed[i] ? 0.45 : 1);
        const s = slots[i];
        const v = s && f >= s.at;
        return (
          <div key={i} style={{ opacity: o }}>
            <Mini cell={cell} x={x + i * step} y={y} base={t} rows={2}>
              {dashed[i] && <rect x={-6} y={-6} width={4 * cell + 12} height={2 * cell + 12} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" />}
            </Mini>
            {s && <div style={{ position: 'absolute', left: x + i * step, top: y + 2 * cell + slotDy, width: 4 * cell, textAlign: 'center', fontSize: size, fontWeight: 900, color: v ? (s?.color ?? GRN) : C.muted, lineHeight: 1.1, transform: v ? `scale(${Math.min(1.1, pop(f, s!.at))})` : undefined }}>
              {label && !v && <div style={{ fontSize: 40, fontWeight: 800 }}>finishes</div>}
              {v ? s!.val : '?'}
            </div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- the question ----------
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; lit?: (i: number) => [number, number?] | null; size?: number }> = ({ x, y, start = () => 0, lit = () => null, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {['144', '192', '288', '576', '1152'].map((v, i) => {
        const L = lit(i);
        const w = L ? win(f, L[0], L[1]) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, boxShadow: `0 0 0 ${6 * w}px rgba(239,67,67,${w}), 0 4px 14px rgba(30,40,80,0.07)`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <span style={{ color: w > 0.5 ? RED : C.ink }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const Prompt: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks }) => {
  const f = useCurrentFrame();
  const m = (i: number, node: React.ReactNode) => (marks ? <Mark on={marks[i]}>{node}</Mark> : node);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, 0, 12) }}>
      A 4 × 4 grid is filled with the numbers {m(0, '1, 2, 3, 4')} so that each {m(1, 'row')}, each {m(2, 'column')} and each 2 × 2 corner {m(3, 'block')} (top left, top right, bottom left, bottom right) contains each number exactly once. {m(4, 'How many fillings are there?')}
    </div>
  );
};

const EMPTY: string[] = [];

// ---------- scenes ----------
const INTRO = ['3142', '4213', '1324', '2431'];
const GRIDS3 = [INTRO, ['1234', '3412', '2143', '4321'], ['1234', '3421', '2143', '4312']];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const stack = ease(f, l(1, 0), 14);
  const items = G(INTRO, DARK, (r, c) => l(0, 0.06) + ((r - 1) * 4 + (c - 1)) * 6);
  const card = (extra: React.CSSProperties) => <div style={{ position: 'absolute', left: 150, top: 120, width: 640, height: 700, background: '#fff', borderRadius: 28, boxShadow: '0 10px 36px rgba(30,40,80,0.14)', ...extra }} />;
  return (
    <>
      {card({ opacity: stack, transform: 'rotate(-5deg) translate(-26px, 6px)' })}
      {card({ opacity: stack, transform: 'rotate(3.5deg) translate(24px, 4px)' })}
      {card({})}
      <T x={470} y={140} w={640} align="center" size={58} weight={900} color={PUR} s={0}>Tiny sudokus 4 × 4</T>
      <Mini cell={MC} x={210} y={230} items={items} />
      <V s={l(1, 0.2)}>
        <div style={{ position: 'absolute', left: 880, top: 330, fontSize: 170, fontWeight: 900, color: PUR, transform: `scale(${Math.min(1.1, pop(f, l(1, 0.2)))})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>How many?</div>
      </V>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const blk = (b: number, a: number, z: number): Bx => ({ r0: (b >> 1) * 2, c0: (b & 1) * 2, r1: (b >> 1) * 2 + 1, c1: (b & 1) * 2 + 1, fill: TINT2[b], start: l(1, a), end: l(1, z) });
  const marks = [l(0, 0.45), l(1, 0.08), l(1, 0.26), l(1, 0.44), l(2, 0.1)];
  return (
    <>
      <Main boxes={[
        { r0: 0, r1: 0, c0: 0, c1: 3, fill: 'rgba(123,97,255,0.30)', start: l(1, 0.08), end: l(1, 0.25) },
        { r0: 0, r1: 3, c0: 0, c1: 0, fill: 'rgba(123,97,255,0.30)', start: l(1, 0.26), end: l(1, 0.42) },
        blk(0, 0.44, 0.54), blk(1, 0.52, 0.62), blk(2, 0.6, 0.7), blk(3, 0.68, 0.8),
      ]} />
      <Prompt x={800} y={120} w={1060} size={52} marks={marks} />
      <ChoiceRow x={780} y={760} start={(i) => [l(3, 0.3), l(3, 0.55), l(3, 0.8), l(4, 0.15), l(4, 0.55)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const lab = (a: number, z: number, text: string) => (
    <>
      <T x={880} y={250} s={a} e={z} size={72} weight={900} color={PUR}>{text}</T>
      <Tx x={880} y={370} s={a + 6} e={z} size={96} tex="1\ 2\ 3\ 4" />
      <TickIcon x={1400} y={420} s={a + 14} e={z} size={80} />
    </>
  );
  return (
    <>
      <V s={0} e={l(2, 0)}>
        <Main base={INTRO} boxes={[
          { r0: 0, r1: 0, c0: 0, c1: 3, color: PUR, fill: 'rgba(123,97,255,0.14)', start: l(1, 0.1), end: l(1, 0.36) },
          { r0: 0, r1: 3, c0: 1, c1: 1, color: PUR, fill: 'rgba(123,97,255,0.14)', start: l(1, 0.38), end: l(1, 0.66) },
          { r0: 2, r1: 3, c0: 2, c1: 3, color: PUR, fill: 'rgba(123,97,255,0.14)', start: l(1, 0.68), end: l(1, 0.98) },
        ]} />
      </V>
      {lab(l(1, 0.1), l(1, 0.36), 'one row')}
      {lab(l(1, 0.38), l(1, 0.66), 'one column')}
      {lab(l(1, 0.68), l(1, 0.98), 'one block')}
      {GRIDS3.map((g, i) => (
        <V key={i} s={l(2, 0.12 + i * 0.2)}>
          <Mini cell={110} x={100 + i * 500} y={230} base={g} />
        </V>
      ))}
      <T x={960} y={715} w={1000} align="center" size={72} weight={900} color={PUR} s={l(2, 0.6)}>count ALL of these</T>
    </>
  );
};

const makePause = (two: boolean): SceneComponent => ({ scene }) => {
  const bands: Bx[] = [0, 1, 2, 3].flatMap((i) => [
    { r0: i, r1: i, c0: i, c1: i, fill: 'rgba(123,97,255,0.30)', start: 0 },
    { r0: i, r1: i, c0: 3 - i, c1: 3 - i, fill: 'rgba(245,158,11,0.34)', start: 0 },
  ]);
  return (
    <>
      <Main boxes={two ? bands : undefined} />
      {two ? (
        <div style={{ position: 'absolute', left: 800, top: 150, width: 560, fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
          Same rules, plus: both <b style={{ color: PUR }}>long diagonals</b> have 1, 2, 3, 4 too. How many fillings are there?
        </div>
      ) : (
        <Prompt x={780} y={110} w={600} size={46} />
      )}
      {!two && <ChoiceRow x={780} y={730} size={42} />}
      <Countdown scene={scene} seconds={5} x={1640} y={two ? 460 : 420} tick={TICK} />
    </>
  );
};

const Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const badges: D[] = [
    { r: 1, c: 1, d: 4, badge: true, color: PUR, start: l(1, 0.15), end: l(3, 0) },
    { r: 1, c: 2, d: 3, badge: true, color: PUR, start: l(1, 0.4), end: l(3, 0) },
    { r: 2, c: 1, d: 2, badge: true, color: PUR, start: l(1, 0.62), end: l(3, 0) },
    { r: 2, c: 2, d: 1, badge: true, color: PUR, start: l(1, 0.82), end: l(3, 0) },
  ];
  const dim = 'rgba(246,247,251,0.82)';
  const cell = 90;
  return (
    <>
      <Main
        items={[...badges, ...G(['12', '34'], DARK, l(3, 0.1), { kind: 'fade' })]}
        boxes={[
          { r0: 0, r1: 1, c0: 0, c1: 1, color: PUR, start: l(0, 0.1), end: l(3, 0) },
          { r0: 0, r1: 3, c0: 2, c1: 3, fill: dim, start: l(0, 0.1), end: l(3, 0) },
          { r0: 2, r1: 3, c0: 0, c1: 1, fill: dim, start: l(0, 0.1), end: l(3, 0) },
        ]}
      />
      <Tx x={860} y={250} s={l(2, 0)} e={l(3, 0)} size={90} tex="4 \times 3 \times 2 \times 1" />
      <Tx x={860} y={380} s={l(2, 0.42)} e={l(3, 0)} size={90} tex="= 24" />
      <Pil x={860} y={520} color={PUR} s={l(2, 0.7)} e={l(3, 0)} size={52}>24 starts</Pil>
      <V s={l(3, 0.2)} e={l(4, 0)}><Blk x={900} y={190} cell={cell} d="1234" color={DARK} /></V>
      <T x={1160} y={250} w={140} align="center" size={90} weight={900} s={l(3, 0.35)} e={l(4, 0)}>→</T>
      <V s={l(3, 0.4)} e={l(4, 0)}><Blk x={1250} y={190} cell={cell} d="3142" color={PUR} /></V>
      <Tx x={900} y={440} s={l(3, 0.5)} e={l(4, 0)} size={64} tex="1\to 3,\ 2\to 1,\ 3\to 4,\ 4\to 2" />
      <Pil x={900} y={560} color={PUR} s={l(3, 0.68)} e={l(4, 0)} size={48}>same puzzle, new names</Pil>
      <Tx x={860} y={250} s={l(4, 0.15)} size={96} tex="24 \times" />
      <V s={l(4, 0.55)}>
        <div style={{ position: 'absolute', left: 1130, top: 232, fontSize: 130, fontWeight: 900, color: AMB, transform: `scale(${Math.min(1.1, pop(f, l(4, 0.55)))})` }}>?</div>
      </V>
      <T x={860} y={420} s={l(4, 0.3)} size={56} color={C.muted}>finishes of this start</T>
    </>
  );
};

const Opt: React.FC<{ x: number; y: number; a: string; b: string; s: number; e?: number; size?: number; crossB?: number }> = ({ x, y, a, b, s, e, size = 64, crossB }) => {
  const f = useCurrentFrame();
  const cr = crossB === undefined ? 0 : ease(f, crossB, 8);
  return (
    <V s={s} e={e}>
      <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>
        {a}
        <span style={{ color: C.muted, fontSize: size * 0.7, margin: '0 18px' }}>or</span>
        <span style={{ color: cr > 0.5 ? RED : AMB, position: 'relative' }}>
          {b}
          {cr > 0 && <span style={{ position: 'absolute', left: -4, top: '50%', width: `${cr * 115}%`, height: 7, background: RED, borderRadius: 4 }} />}
        </span>
      </div>
    </V>
  );
};

const START = ['12..', '34..', '....', '....'];

const SolTops: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Main base={START} boxes={[
        { r0: 0, r1: 0, c0: 0, c1: 3, color: PUR, fill: 'rgba(123,97,255,0.12)', start: l(0, 0.05), end: l(1, 0) },
        { r0: 1, r1: 1, c0: 0, c1: 3, color: PUR, fill: 'rgba(123,97,255,0.12)', start: l(1, 0.05), end: l(2, 0) },
      ]} />
      <Opt x={790} y={ROW_Y[0] - 40} a="3 4" b="4 3" s={l(0, 0.35)} />
      <Opt x={790} y={ROW_Y[1] - 40} a="1 2" b="2 1" s={l(1, 0.35)} />
      <Tx x={790} y={430} s={l(2, 0.1)} size={80} tex="2 \times 2 = 4 \text{ tops}" />
      <Tops x={820} y={560} cell={60} gap={25} start={l(2, 0.45)} label slots={[null, null, null, null].map(() => ({ val: '', at: 1e9 }))} size={64} />
    </>
  );
};

const F1 = ['2143', '4321'], F2 = ['2341', '4123'], F3 = ['4123', '2341'], F4 = ['4321', '2143'];

const Match: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const T1 = ['1234', '3412', '....', '....'];
  const sweeps: Bx[] = [0, 1, 2, 3].map((c) => ({ r0: 0, r1: 3, c0: c, c1: c, fill: 'rgba(123,97,255,0.18)', start: l(0, 0.12 + 0.2 * c), end: l(0, 0.3 + 0.2 * c) }));
  const sx = [cxs(1), cxs(2), cxs(3), cxs(4)];
  const a1 = l(2, 0.3), a2 = l(2, 0.8), b1 = l(3, 0.0), b2 = l(3, 0.4);
  const pairs = (c1: number, c2: number, cA: string, cB: string, a: number, bAlt: number): D[] => [
    { r: 3, c: c1, d: cA, color: PUR, start: a, end: bAlt }, { r: 4, c: c1, d: cB, color: PUR, start: a, end: bAlt },
    { r: 3, c: c2, d: cB, color: GRN, start: a + 8, end: bAlt }, { r: 4, c: c2, d: cA, color: GRN, start: a + 8, end: bAlt },
    { r: 3, c: c1, d: cB, color: PUR, start: bAlt + 2 }, { r: 4, c: c1, d: cA, color: PUR, start: bAlt + 2 },
    { r: 3, c: c2, d: cA, color: GRN, start: bAlt + 8 }, { r: 4, c: c2, d: cB, color: GRN, start: bAlt + 8 },
  ];
  const tags = ['2 4', '1 3', '2 4', '1 3'];
  return (
    <>
      <Main base={T1} boxes={sweeps} items={[...pairs(1, 3, '2', '4', a1, a2), ...pairs(2, 4, '1', '3', b1 + 2, b2)]} />
      <ColTags tags={tags} s={[l(1, 0.2), l(1, 0.62), l(1, 0.2), l(1, 0.62)]} />
      <Arc x1={sx[0]} x2={sx[2]} y={795} depth={16} color={PUR} s={l(1, 0.45)} />
      <Arc x1={sx[1]} x2={sx[3]} y={795} depth={32} color={GRN} s={l(1, 0.85)} />
      <Tx x={800} y={150} s={l(3, 0.62)} size={72} tex="2 \times 2 = 4 \text{ finishes}" color={GRN} />
      {[F1, F2, F3, F4].map((F, i) => (
        <V key={i} s={l(3, 0.68 + i * 0.07)}>
          <Mini cell={60} x={830 + i * 265} y={300} base={['1234', '3412']} items={G(F, GRN, 0, { kind: 'fade' }).map((d) => ({ ...d, r: d.r + 2 }))} />
        </V>
      ))}
      <T x={830} y={570} w={1000} s={l(3, 0.85)} size={52} color={C.muted}>every finish of this top</T>
    </>
  );
};

const Mix: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sw = l(0, 0.3);
  const T1 = ['1234', '34..', '....', '....'];
  const items: D[] = [
    { r: 2, c: 3, d: 1, color: DARK, start: 0, end: sw, kind: 'fade' }, { r: 2, c: 4, d: 2, color: DARK, start: 0, end: sw, kind: 'fade' },
    { r: 2, c: 3, d: 2, color: PUR, start: sw + 6 }, { r: 2, c: 4, d: 1, color: PUR, start: sw + 6 },
    { r: 3, c: 1, d: 2, color: PUR, start: l(2, 0.15) }, { r: 4, c: 1, d: 4, color: GRN, start: l(2, 0.22) },
    { r: 3, c: 4, d: 2, color: GRN, size: 0.4, start: l(2, 0.45), crossAt: l(2, 0.5), end: l(2, 0.72), kind: 'fade' },
    { r: 3, c: 4, d: 3, color: GRN, start: l(2, 0.75) }, { r: 4, c: 4, d: 2, color: GRN, start: l(2, 0.8) },
    { r: 3, c: 2, d: 1, color: GRN, start: l(3, 0.3) }, { r: 4, c: 2, d: 3, color: GRN, start: l(3, 0.36) },
    { r: 3, c: 3, d: 4, color: GRN, start: l(3, 0.7) }, { r: 4, c: 3, d: 1, color: GRN, start: l(3, 0.76) },
  ];
  const other = ['....', '....', '4312', '2143'];
  const domino = (i: number) => {
    const a = 82 * ease(f, l(4, 0.05) + i * 14, 14);
    return <div key={i} style={{ position: 'absolute', left: 900 + i * 85, top: 230, width: 46, height: 120, background: '#fff', border: `5px solid ${PUR}`, borderRadius: 10, boxSizing: 'border-box', transformOrigin: '100% 100%', transform: `rotate(${a}deg)`, opacity: ease(f, l(4, 0), 8) }} />;
  };
  return (
    <>
      <Main base={T1} items={items} boxes={[{ r0: 2, r1: 2, c0: 0, c1: 3, fill: 'rgba(123,97,255,0.14)', start: l(2, 0.1), end: l(3, 0) }]} />
      <V s={0} e={l(0, 0.3)}><ColTags tags={['2 4', '1 3', '2 4', '1 3']} s={[0, 0, 0, 0]} /></V>
      <V s={l(0, 0.3)}><ColTags tags={['2 4', '1 3', '1 4', '2 3']} s={[0, 0, 0, 0]} /></V>
      <Pil x={880} y={160} color={RED} s={l(1, 0.7)} e={l(2, 0)} size={52}>no matches</Pil>
      {[0, 1, 2, 3].map(domino)}
      <Tx x={900} y={560} s={l(4, 0.75)} size={80} tex="2 \text{ finishes}" color={GRN} />
      <V s={l(4, 0.5)}><Mini cell={80} x={1500} y={170} base={['1234', '3421']} items={G(other, GRN, 0, { kind: 'fade' })} /></V>
      <T x={1660} y={500} w={360} align="center" size={48} color={C.muted} s={l(4, 0.5)}>the other finish</T>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const x0 = 100, cell = 100, gap = 40, step = 4 * cell + gap;
  const colx = (i: number, c: number) => x0 + i * step + (c + 0.5) * cell;
  const tag3 = ['2 4', '1 3', '1 3', '2 4'], tag4 = ['2 4', '1 3', '2 3', '1 4'];
  const tagRow = (i: number, tags: string[], s: number) => tags.map((t, c) => <T key={`${i}${c}`} x={colx(i, c)} y={335} w={cell} align="center" size={48} weight={900} color={AMB} s={s} e={l(1, 0)}>{t}</T>);
  const end = l(1, 0);
  return (
    <>
      <V s={0} e={end}>
        <Tops x={x0} y={120} cell={cell} gap={gap} size={80} slotDy={160} slots={[{ val: '4', at: 0 }, { val: '2', at: 0 }, { val: '4', at: l(0, 0.82) }, { val: '2', at: l(0, 0.92) }]} />
      </V>
      {tagRow(2, tag3, l(0, 0.1))}
      {tagRow(3, tag4, l(0, 0.1))}
      <Arc x1={colx(2, 0)} x2={colx(2, 3)} y={410} depth={28} color={PUR} s={l(0, 0.3)} e={end} />
      <Arc x1={colx(2, 1)} x2={colx(2, 2)} y={410} depth={13} color={GRN} s={l(0, 0.4)} e={end} />
      <Pil x={x0 + 3 * step + 90} y={620} color={RED} s={l(0, 0.55)} e={end} size={44}>no matches</Pil>
      <V s={end}>
        <Main base={['1234', '3421']} items={G(['....', '....', '2143', '4312'], GRN, l(1, 0.05), { kind: 'fade' })} />
      </V>
      <Tx x={860} y={290} s={l(1, 0.2)} e={l(2, 0)} size={60} tex="\text{bottom left: } 2\ 4 + 1\ 3" />
      <TickIcon x={1640} y={320} s={l(1, 0.3)} e={l(2, 0)} />
      <Tx x={860} y={430} s={l(1, 0.5)} e={l(2, 0)} size={60} tex="\text{bottom right: } 1\ 4 + 2\ 3" />
      <TickIcon x={1690} y={460} s={l(1, 0.6)} e={l(2, 0)} />
      <Tx x={860} y={200} s={l(2, 0.15)} size={96} tex="4 + 2 + 4 + 2" />
      <Tx x={1580} y={200} s={l(2, 0.9)} size={96} tex="= 12" color={GRN} />
      <Tx x={860} y={360} s={l(3, 0.0)} size={100} tex="24 \times 12" />
      <Tx x={1360} y={360} s={l(3, 0.66)} size={100} tex="= 288" color={GRN} />
      <Answer288 at={l(3, 0.8)} chime={l(3, 1)} />
    </>
  );
};

const Answer288: React.FC<{ at: number; chime: number }> = ({ at: s, chime }) => {
  const f = useCurrentFrame();
  const p = Math.min(1.1, pop(f, s));
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: 1480, top: 540, width: 300, height: 220, borderRadius: 40, background: GRN, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(12,194,129,0.35)' }}>
          <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1 }}>288</div>
          <div style={{ fontSize: 56, fontWeight: 900 }}>answer C</div>
        </div>
      )}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const e3 = l(3, 0);
  const items: D[] = [
    ...G(['..34', '..21', '41..', '23..'], PUR, l(3, 0.02), { kind: 'fade' }),
  ];
  const f = useCurrentFrame();
  return (
    <>
      <T x={860} y={140} w={1000} s={l(0, 0.3)} size={72} weight={900} color={PUR}>All attempts − dead ends</T>
      <Main base={START} items={items} boxes={[
        { r0: 2, r1: 3, c0: 2, c1: 3, color: C.blue, fill: 'rgba(60,131,246,0.18)', start: l(2, 0.5), pulse: true },
        { r0: 2, r1: 2, c0: 0, c1: 1, color: AMB, start: l(3, 0.15), w: 8 },
        { r0: 0, r1: 1, c0: 2, c1: 2, color: AMB, start: l(3, 0.15), w: 8 },
        { r0: 2, r1: 2, c0: 2, c1: 2, color: RED, start: l(3, 0.15), w: 8 },
      ]} />
      <V s={l(1, 0.3)} e={e3}>
        <Opt x={790} y={ROW_Y[0] - 40} a="3 4" b="4 3" s={0} />
        <Opt x={790} y={ROW_Y[1] - 40} a="1 2" b="2 1" s={0} />
      </V>
      <Pil x={1370} y={ROW_Y[0] + 5} color={PUR} s={l(1, 0.5)} e={e3} size={44}>4 fillings</Pil>
      <V s={l(1, 0.65)} e={e3}><ColTags tags={['2 4', '1 3', '', '']} s={[0, 0, 0, 0]} /></V>
      <Pil x={cxs(2) + 90} y={735} color={PUR} s={l(1, 0.8)} e={e3} size={44}>4 fillings</Pil>
      <Tx x={860} y={480} s={l(2, 0.0)} e={e3} size={90} tex="4 \times 4 = 16" />
      <T x={1480} y={500} w={400} s={l(2, 0.45)} e={e3} size={64} color={PUR}>attempts</T>
      <V s={l(3, 0.5)}>
        <Tx x={900} y={340} s={0} size={100} tex="1\ 2\ 3\ 4" color={RED} />
      </V>
      <Pil x={900} y={500} color={RED} s={l(3, 0.78)} size={60}>stuck!</Pil>
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e3 = l(3, 0), e4 = l(4, 0);
  const T1g = ['1234', '3412', '....', '....'];
  const card = (y: number, label: string, tex: string, s: number, e: number | undefined, hot?: number) => (
    <>
      <T x={860} y={y + 14} w={560} size={48} color={C.muted} s={s} e={e}>{label}</T>
      <Tx x={1420} y={y} s={s} e={hot ?? e} size={64} tex={tex} />
      {hot !== undefined && <Tx x={1420} y={y} s={hot} e={e} size={64} tex={tex} color={RED} />}
    </>
  );
  const tableLeft = 250 + 550 * ease(f, l(5, 0), 22);
  const y0 = 290, stepY = 100, stepX = 200, x0 = 200;
  const topSp = ['13\\mid 24', '23\\mid 14', '13\\mid 24', '23\\mid 14'];
  const leftSp = ['12\\mid 34', '12\\mid 34', '23\\mid 14', '23\\mid 14'];
  const lefts = ['2143', '4321', '2341', '4123'];
  const dead = (i: number, j: number) => (j === 1 || j === 3) && i >= 2;
  const cellTick = (i: number, j: number) => i * 4 + j;
  return (
    <>
      {/* L1-L3: grid with the top; L4: the stuck grid; L6-7: the solved grid */}
      <V s={0} e={e3}>
        <Main base={T1g} boxes={[
          { r0: 0, r1: 1, c0: 2, c1: 2, color: PUR, fill: 'rgba(123,97,255,0.22)', start: l(0, 0.1), w: 8 },
          { r0: 0, r1: 1, c0: 3, c1: 3, color: GRN, fill: 'rgba(12,194,129,0.22)', start: l(0, 0.2), w: 8 },
        ]} />
      </V>
      <T x={1080} y={230} w={600} align="center" s={l(0, 0.3)} e={l(1, 0)} size={56} color={PUR}>columns above</T>
      {card(150, 'top right: 3 4 / 1 2', '1\\ 3\\mid 2\\ 4', l(1, 0.1), e4)}
      {card(260, 'top right: 3 4 / 2 1', '2\\ 3\\mid 1\\ 4', l(1, 0.55), e4, l(3, 0.1))}
      {card(410, 'left: 2 1 / 4 3', '1\\ 2\\mid 3\\ 4', l(2, 0.15), e4)}
      {card(520, 'left: 4 1 / 2 3', '2\\ 3\\mid 1\\ 4', l(2, 0.6), e4, l(3, 0.1))}
      <V s={l(3, 0.15)} e={e4}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M1790 300 L1815 300 L1815 560 L1790 560 M1815 430 L1840 430" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" />
        </svg>
      </V>
      <V s={e3} e={e4}>
        <Main base={['1234', '3421', '41..', '23..']} boxes={[
          { r0: 2, r1: 2, c0: 2, c1: 2, color: RED, fill: 'rgba(239,67,67,0.2)', start: l(3, 0.55) },
          { r0: 3, r1: 3, c0: 3, c1: 3, color: RED, fill: 'rgba(239,67,67,0.2)', start: l(3, 0.7) },
        ]} />
      </V>
      <T x={780} y={650} w={1000} s={l(3, 0.6)} e={e4} size={52} color={RED}>these two squares see all four numbers</T>
      {/* L5: table */}
      <V s={e4} e={l(6, 0)}>
        <div style={{ position: 'absolute', left: tableLeft, top: 0 }}>
          {[1, 3].map((j) => <div key={j} style={{ position: 'absolute', left: x0 + j * stepX - 8, top: y0 - 8, width: 186, height: 4 * stepY + 6, background: 'rgba(239,67,67,0.10)', borderRadius: 16, opacity: ease(f, l(4, 0.25), 10) }} />)}
          {[2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: x0 - 20, top: y0 + i * stepY - 6, width: 4 * stepX - 30 + 20, height: stepY - 8, background: 'rgba(239,67,67,0.10)', borderRadius: 16, opacity: ease(f, l(4, 0.5), 10) }} />)}
          {topSp.map((t, j) => <div key={j} style={{ position: 'absolute', left: x0 + j * stepX, top: y0 - 75, width: 170, textAlign: 'center', fontWeight: 900, whiteSpace: 'nowrap' }}><Tex tex={t} size={48} color={j % 2 ? RED : DARK} /></div>)}
          {leftSp.map((t, i) => <div key={i} style={{ position: 'absolute', left: 0, top: y0 + i * stepY + 8, width: x0 - 20, textAlign: 'center', fontWeight: 900, whiteSpace: 'nowrap' }}><Tex tex={t} size={48} color={i >= 2 ? RED : DARK} /></div>)}
          {[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => (
            <div key={`${i}${j}`} style={{ position: 'absolute', left: x0 + j * stepX, top: y0 + i * stepY, width: 170, height: stepY - 14, border: `3px solid ${C.line}`, borderRadius: 14, background: '#fff', boxSizing: 'border-box' }} />
          )))}
          <svg width={900} height={800} style={{ position: 'absolute', left: 0, top: 0 }}>
            {[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => {
              const cx = x0 + j * stepX + 85, cy = y0 + i * stepY + 43;
              if (dead(i, j)) {
                const p = ease(f, l(4, 0.7 + 0.02 * (i + j)), 8);
                if (p <= 0.001) return null;
                return <path key={`${i}${j}`} d={`M${cx - 26} ${cy - 26} L${cx - 26 + 52 * p} ${cy - 26 + 52 * p} M${cx + 26} ${cy - 26} L${cx + 26 - 52 * p} ${cy - 26 + 52 * p}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />;
              }
              const p = ease(f, l(5, 0.6 + 0.012 * cellTick(i, j)), 8);
              return <path key={`${i}${j}`} d={`M${cx - 22} ${cy} L${cx - 7} ${cy + 16} L${cx + 24} ${cy - 18}`} stroke={GRN} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />;
            }))}
          </svg>
          <div style={{ position: 'absolute', left: 180, top: 715, whiteSpace: 'nowrap' }}><Tex tex="\text{same split: } 2\ 3\mid 1\ 4" size={50} color={RED} /></div>
        </div>
      </V>
      <V s={l(4, 0.8)} e={l(5, 0)}>
        <div style={{ position: 'absolute', left: 1300, top: 300, whiteSpace: 'nowrap' }}><Tex tex="2 \times 2 = 4" size={96} /></div>
        <T x={1300} y={430} w={500} s={0} size={60} color={RED}>dead ends</T>
      </V>
      {/* L6: the grid with a forced finish */}
      <V s={l(5, 0)} e={l(6, 0)}>
        <Main base={['1234', '3412', '21..', '43..']} items={[
          ...G(['....', '....', '..43', '..21'], GRN, (r, c) => l(5, 0.45 + 0.08 * ((r - 3) * 2 + (c - 3))), { kind: 'fade' }),
        ]} boxes={[
          { r0: 2, r1: 2, c0: 0, c1: 1, color: AMB, start: l(5, 0.1), end: l(5, 0.4) },
          { r0: 0, r1: 1, c0: 2, c1: 2, color: AMB, start: l(5, 0.1), end: l(5, 0.4) },
        ]} />
      </V>
      <T x={cxs(1) - 60} y={735} w={620} s={l(5, 0.7)} e={l(6, 0)} size={52} color={GRN}>all different ✓</T>
      <V s={l(6, 0)}>
        <Main base={['1234', '3412', '2143', '4321']} />
      </V>
      <Tx x={860} y={230} s={l(6, 0)} size={100} tex="16 - 4 = 12" />
      <Tx x={860} y={400} s={l(6, 0.5)} size={100} tex="24 \times 12 = 288" color={GRN} />
      <TickIcon x={1700} y={450} s={l(6, 0.88)} size={80} />
      <Sequence from={l(6, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Pil x={880} y={560} color={PUR} s={l(7, 0.3)} size={48}>Few cases: follow what's forced</Pil>
      <Pil x={880} y={680} color={GRN} s={l(7, 0.65)} size={48}>Few dead ends: subtract them</Pil>
    </>
  );
};

// the V wrapper for L7's formulas must fade before the pills: handled by the scene-level timing below
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const litAt: ([number, number?] | null)[] = [[l(0, 0), l(1, 0)], [l(1, 0), l(2, 0)], null, [l(2, 0), l(4, 0)], [l(4, 0)]];
  const cyc = ['1234', '2341', '3412', '4123'];
  const eD = l(4, 0);
  return (
    <>
      <ChoiceRow x={250} y={120} lit={(i) => litAt[i]} />
      {/* A */}
      <V s={0} e={l(1, 0)}>
        <Tops x={170} y={250} cell={70} gap={40} size={64} dashed={[false, false, true, true]} slots={[{ val: '4', at: 0 }, { val: '2', at: 0 }, null, null]} />
        <T x={1110} y={430} w={560} s={l(0, 0.6)} size={48} color={RED} align="center">forgotten</T>
      </V>
      <Tx x={170} y={540} s={l(0, 0.25)} e={l(1, 0)} size={84} tex="4 + 2 = 6" />
      <Tx x={170} y={660} s={l(0, 0.4)} e={l(1, 0)} size={84} tex="24 \times 6 = 144" color={RED} />
      <Tx x={900} y={560} s={l(0, 0.8)} e={l(1, 0)} size={84} tex="4 + 2 + 4 + 2" color={GRN} />
      {/* B */}
      <V s={l(1, 0)} e={l(2, 0)}>
        <Tops x={170} y={250} cell={70} gap={40} size={64} slots={[{ val: '2', at: 0, color: AMB }, { val: '2', at: 0 }, { val: '2', at: 0, color: AMB }, { val: '2', at: 0 }]} />
        {[0, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 170 + i * 320, top: 250 + 140 + 4, width: 280, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GRN, opacity: ease(f, l(1, 0.6), 6), transform: `scale(${Math.min(1.15, pop(f, l(1, 0.6)))})`, background: C.bg, lineHeight: 1.1 }}>4</div>
        ))}
      </V>
      <Tx x={170} y={540} s={l(1, 0.2)} e={l(2, 0)} size={84} tex="2 + 2 + 2 + 2 = 8" />
      <Tx x={170} y={660} s={l(1, 0.4)} e={l(2, 0)} size={84} tex="24 \times 8 = 192" color={RED} />
      {/* D */}
      <Tx x={880} y={250} s={l(2, 0.05)} e={eD} size={120} tex="576" color={RED} />
      <T x={880} y={410} w={600} s={l(2, 0.55)} e={eD} size={56}>rows</T>
      <TickIcon x={1150} y={440} s={l(2, 0.62)} e={eD} />
      <T x={880} y={500} w={600} s={l(2, 0.72)} e={eD} size={56}>columns</T>
      <TickIcon x={1220} y={530} s={l(2, 0.78)} e={eD} />
      <T x={880} y={590} w={600} s={l(2, 0.35)} e={eD} size={56}>blocks</T>
      <CrossIcon x={1170} y={620} s={l(2, 0.42)} e={eD} />
      <V s={l(3, 0)} e={l(4, 0)}>
        <Mini cell={110} x={200} y={230} base={cyc}
          boxes={[{ r0: 0, r1: 1, c0: 0, c1: 1, color: RED, fill: 'rgba(239,67,67,0.2)', start: l(3, 0.6) }]}>
          {[[0.5, 1.5], [1.5, 0.5]].map(([a, b], i) => <circle key={i} cx={b * 110} cy={a * 110} r={46} fill="none" stroke={RED} strokeWidth={8} opacity={ease(f, l(3, 0.75), 8)} />)}
        </Mini>
        {[0, 1, 2, 3].map((r) => <TickIcon key={r} x={690} y={230 + (r + 0.5) * 110} s={l(3, 0.15 + 0.03 * r)} size={48} />)}
        {[0, 1, 2, 3].map((c) => <TickIcon key={c} x={200 + (c + 0.5) * 110} y={720} s={l(3, 0.3 + 0.03 * c)} size={48} />)}
      </V>
      {/* E */}
      <Tx x={280} y={270} s={l(4, 0.0)} size={100} tex="24 \times 48 = 1152" color={RED} />
      <Tx x={280} y={430} s={l(4, 0.45)} size={100} tex="4 \text{ tops} \times 4 = 16 \text{ at most}" />
      <Tx x={280} y={590} s={l(4, 0.82)} size={100} tex="48 > 16" color={RED} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const bands: Bx[] = [0, 1, 2, 3].flatMap((i) => [
    { r0: i, r1: i, c0: i, c1: i, fill: 'rgba(123,97,255,0.30)', start: l(0, 0.62) },
    { r0: i, r1: i, c0: 3 - i, c1: 3 - i, fill: 'rgba(245,158,11,0.34)', start: l(0, 0.7) },
  ]);
  return (
    <>
      <Main boxes={bands} />
      <T x={860} y={160} s={l(0, 0.05)} size={60}>rows: 1 2 3 4</T>
      <T x={860} y={250} s={l(0, 0.15)} size={60}>columns: 1 2 3 4</T>
      <T x={860} y={340} s={l(0, 0.25)} size={60}>blocks: 1 2 3 4</T>
      <T x={860} y={450} w={1000} s={l(0, 0.55)} size={62} color={PUR} weight={900}>+ both long diagonals: 1 2 3 4</T>
      <T x={860} y={600} w={1010} s={l(1, 0.1)} size={62} weight={900}>How many fillings are there now?</T>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const bands: Bx[] = [0, 1, 2, 3].flatMap((i) => [
    { r0: i, r1: i, c0: i, c1: i, fill: 'rgba(123,97,255,0.22)', start: 0 },
    { r0: i, r1: i, c0: 3 - i, c1: 3 - i, fill: 'rgba(245,158,11,0.26)', start: 0 },
  ]);
  const items: D[] = [
    { r: 1, c: 4, d: 3, color: PUR, start: l(1, 0.15) }, { r: 1, c: 3, d: 4, color: GRN, start: l(1, 0.22) },
    { r: 3, c: 2, d: 1, color: GRN, start: l(1, 0.78) },
    { r: 2, c: 3, d: 2, color: GRN, start: l(2, 0.3) },
    { r: 4, c: 1, d: 4, color: GRN, start: l(2, 0.85) },
    ...G(['....', '...1', '2.34', '.312'], GRN, l(3, 0.1), { kind: 'fade' }),
  ];
  const second = ['1234', '3412', '4321', '2143'];
  return (
    <>
      <Main base={START} boxes={bands} items={items} />
      <Tx x={1150} y={140} s={l(0, 0.05)} e={l(4, 0)} size={84} tex="24 \text{ starts}" />
      <Opt x={745} y={ROW_Y[0] - 40} a="3" b="4" s={l(0, 0.55)} e={l(1, 0.15)} size={64} />
      <Opt x={745} y={ROW_Y[2] - 40} a="1" b="3" s={l(1, 0.45)} e={l(1, 0.78)} crossB={l(1, 0.62)} size={64} />
      <Opt x={745} y={ROW_Y[1] - 40} a="1" b="2" s={l(2, 0.1)} e={l(2, 0.3)} size={64} crossB={l(2, 0.18)} />
      <Opt x={745} y={ROW_Y[3] - 40} a="2" b="4" s={l(2, 0.55)} e={l(2, 0.85)} size={64} crossB={l(2, 0.7)} />
      <T x={1150} y={330} w={720} s={l(2, 0.9)} e={l(4, 0)} size={48} color={AMB}>amber, from the top right</T>
      <Tx x={1150} y={400} s={l(2, 0.92)} e={l(4, 0)} size={80} tex="3,\ 2,\ 1,\ 4" color={AMB} />
      <T x={1150} y={540} w={720} s={l(3, 0.5)} e={l(4, 0)} size={48} color={PUR}>purple, from the top left</T>
      <Tx x={1150} y={610} s={l(3, 0.55)} e={l(4, 0)} size={80} tex="1,\ 4,\ 3,\ 2" color={PUR} />
      <TickIcon x={1620} y={660} s={l(3, 0.75)} e={l(4, 0)} size={64} />
      {/* L5: the second finish */}
      <V s={l(4, 0.1)} e={l(5, 0)}>
        <Mini cell={110} x={860} y={200} base={second} boxes={[0, 1, 2, 3].flatMap((i) => [
          { r0: i, r1: i, c0: i, c1: i, fill: 'rgba(123,97,255,0.22)', start: 0 },
          { r0: i, r1: i, c0: 3 - i, c1: 3 - i, fill: 'rgba(245,158,11,0.26)', start: 0 },
        ])} />
        <T x={1330} y={230} w={560} s={0} size={48} color={AMB}>amber</T>
        <Tx x={1330} y={290} s={0} size={72} tex="4,\ 1,\ 3,\ 2" color={AMB} />
        <TickIcon x={1740} y={330} s={20} size={56} />
        <T x={1330} y={440} w={560} s={0} size={48} color={PUR}>purple</T>
        <Tx x={1330} y={500} s={0} size={72} tex="1,\ 4,\ 2,\ 3" color={PUR} />
        <TickIcon x={1740} y={540} s={30} size={56} />
      </V>
      <Tx x={900} y={250} s={l(5, 0.0)} size={90} tex="2 \text{ finishes per start}" />
      <Tx x={900} y={420} s={l(5, 0.54)} e={l(5, 0.84)} size={110} tex="24 \times 2" color={GRN} />
      <Tx x={900} y={420} s={l(5, 0.84)} size={110} tex="24 \times 2 = 48" color={GRN} />
      <Sequence from={l(5, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <TickIcon x={1650} y={680} s={l(5, 0.9)} size={80} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const e = l(1, 0);
  const pos = [[1180, 190], [1480, 190], [1180, 450], [1480, 450]];
  const vals = ['4', '2', '4', '2'];
  const f = useCurrentFrame();
  return (
    <>
      <V s={0} e={e}>
        <Mini cell={100} x={120} y={230} base={START} />
        <T x={595} y={370} w={120} align="center" size={100} weight={900} color={PUR} s={l(0, 0.3)}>→</T>
        <Mini cell={100} x={690} y={230} base={['1234', '3412', '2143', '4321']} items={[]} />
        {TOPS.map((t, i) => (
          <div key={i} style={{ opacity: ease(f, l(0, 0.7 + i * 0.05), 10) }}>
            <Mini cell={50} x={pos[i][0]} y={pos[i][1]} base={t} rows={2} />
            <div style={{ position: 'absolute', left: pos[i][0], top: pos[i][1] + 110, width: 200, textAlign: 'center', fontSize: 80, fontWeight: 900, color: GRN }}>{vals[i]}</div>
          </div>
        ))}
      </V>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-start': Start,
  'sol1-tops': SolTops,
  'sol1-match': Match,
  'sol1-mix': Mix,
  'sol1-add': Add,
  sol2: Sol2,
  'sol2-split': Split,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tinted grid with only the top-left block filled and big question marks. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['All the', <span key="g" style={{ color: RED }}>grids?</span>]}>
    <div style={{ position: 'relative', width: 480, height: 480 }}>
      <Mini cell={120} x={0} y={0} base={['12..', '34..', '....', '....']}>
        <text x={3 * 120} y={3 * 120 + 10} textAnchor="middle" dominantBaseline="central" fontSize={300} fontWeight={900} fill={PUR} opacity={0.9}>?</text>
        <text x={3 * 120} y={1 * 120} textAnchor="middle" dominantBaseline="central" fontSize={150} fontWeight={900} fill={PUR} opacity={0.5}>?</text>
        <text x={1 * 120} y={3 * 120} textAnchor="middle" dominantBaseline="central" fontSize={150} fontWeight={900} fill={PUR} opacity={0.5}>?</text>
      </Mini>
    </div>
  </ThumbFrame>
);

