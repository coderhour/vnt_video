import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at as Z, type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-close-to-a-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const SUC = C.green;

// ---- the number chart: cells painted by events [frame, kind]; the latest event at or before the frame wins
type Kind = 'plain' | 'sq' | 'near' | 'twice' | 'gap' | 'red' | 'grey';
type Ev = [number, Kind];
type Geo = { cols: number; x0: number; y0: number; sx: number; sy: number; tw: number; th: number };
const G100: Geo = { cols: 10, x0: 270, y0: 150, sx: 108, sy: 66, tw: 100, th: 58 };
const G120: Geo = { cols: 12, x0: 150, y0: 150, sx: 98, sy: 66, tw: 94, th: 58 };
const pos = (g: Geo, n: number): [number, number] => [g.x0 + ((n - 1) % g.cols) * g.sx, g.y0 + Math.floor((n - 1) / g.cols) * g.sy];

const STYLE: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  plain: { bg: '#fff', bd: C.line, fg: C.ink },
  sq: { bg: C.primary, bd: C.primary, fg: '#fff' },
  near: { bg: C.primarySoft, bd: C.primary, fg: C.ink },
  twice: { bg: 'rgba(245,159,10,0.22)', bd: C.amber, fg: C.ink },
  gap: { bg: C.violetSoft, bd: C.violet, fg: C.ink },
  red: { bg: '#fde8e8', bd: C.red, fg: C.red },
  grey: { bg: 'transparent', bd: C.muted, fg: C.muted, dash: true },
};

const Cell: React.FC<{ g: Geo; n: number; label?: string | number; ev?: Ev[]; show?: number; x?: number; y?: number }> = ({ g, n, label, ev = [], show = -30, x, y }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 10);
  if (o <= 0) return null;
  const done = ev.filter((e) => e[0] <= f);
  const k = done.length ? done.reduce((a, b) => (b[0] >= a[0] ? b : a))[1] : 'plain';
  const s = STYLE[k];
  const [px, py] = x !== undefined && y !== undefined ? [x, y] : pos(g, n);
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: g.tw, height: g.th, boxSizing: 'border-box', opacity: o, background: s.bg, border: `4px ${s.dash ? 'dashed' : 'solid'} ${s.bd}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: s.fg, whiteSpace: 'nowrap', letterSpacing: n >= 100 ? -1.5 : 0 }}>
      {label ?? n}
    </div>
  );
};

/** Whole chart. `paint(n)` returns the events for cell n. */
const Chart: React.FC<{ g: Geo; N: number; paint: (n: number) => Ev[]; show?: (n: number) => number }> = ({ g, N, paint, show }) => (
  <>
    {Array.from({ length: N }, (_, i) => i + 1).map((n) => (
      <Cell key={n} g={g} n={n} ev={paint(n)} show={show ? show(n) : -30} />
    ))}
  </>
);

/** Outline around cells a..b (one rounded box per chart row); `k` widens it so overlapping bars stay readable. */
const Span: React.FC<{ g: Geo; a: number; b: number; color: string; start: number; k?: number }> = ({ g, a, b, color, start, k = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const rows: [number, number][] = [];
  for (let n = a; n <= b; ) {
    const rowEnd = Math.min(b, Math.ceil(n / g.cols) * g.cols);
    rows.push([n, rowEnd]);
    n = rowEnd + 1;
  }
  const e = 5 + 4 * k;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} fill="none">
      {rows.map(([s, t], i) => {
        const [x1, y1] = pos(g, s);
        const [x2] = pos(g, t);
        return <rect key={i} x={x1 - e} y={y1 - e} width={x2 + g.tw - x1 + 2 * e} height={g.th + 2 * e} rx={16} stroke={color} strokeWidth={5} />;
      })}
    </svg>
  );
};

/** Arc between two points, bulging up (dir -1) or down (dir 1). */
const Arc: React.FC<{ x1: number; x2: number; y: number; dir: 1 | -1; h: number; color: string; start: number; until?: number }> = ({ x1, x2, y, dir, h, color, start, until = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (1 - ease(f, until, 8));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} fill="none" strokeWidth={7} strokeLinecap="round">
      <path d={`M ${x1} ${y} C ${x1} ${y + dir * h}, ${x2} ${y + dir * h}, ${x2} ${y}`} stroke={color} />
    </svg>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; w?: number; size?: number; until?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, w = 460, size = 48, until = NEVER, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * (1 - ease(f, until, 8)) }}>{children}</div>
  );
};

const PX = 1420; // right panel for the 100-chart
const BoxSum: React.FC<{ x: number; y: number; head: string; fill: string; start: number; fillAt: number; stack?: boolean }> = ({ x, y, head, fill, start, fillAt, stack }) => {
  const f = useCurrentFrame();
  const p = ease(f, fillAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: stack ? 'column' : 'row', alignItems: stack ? 'flex-start' : 'center', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={head} size={56} />
      <div style={{ width: 96, height: 76, boxSizing: 'border-box', border: `5px ${p > 0.5 ? 'solid' : 'dashed'} ${p > 0.5 ? SUC : C.muted}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: SUC }}>
        <span style={{ opacity: p }}>{fill}</span>
      </div>
    </div>
  );
};

// ---- the question
const CH = [42, 44, 46, 48, 50];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number }> = ({ x, y, size = 56, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 10);
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; o?: number; hNear?: number; hCount?: number }> = ({ x, y, w, size, o = 1, hNear = NEVER, hCount = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    A whole number is near a square if it differs from some perfect square by <Mark on={hNear}>2 or less</Mark>. <Mark on={hCount}>How many whole numbers from 1 to 100 are near a square?</Mark>
  </div>
);

// ---- squares and groups
const SQ = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100];
const isSq = (n: number) => SQ.includes(n);
/** Numbers within 2 of a square, up to N. */
const near = (n: number, d = 2, N = 100) => [1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121].some((s) => Math.abs(n - s) <= d) && n <= N;
const GAPS: [number, number][] = [[12, 13], [19, 22], [28, 33], [39, 46], [52, 61], [67, 78], [84, 97]];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chart g={G100} N={100} paint={() => []} show={(n) => 4 + n * 0.6} />
    <Pill x={1400} y={400} color={C.violet} style={{ fontSize: 48, whiteSpace: 'nowrap' }}>Guess how many!</Pill>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={150} y={135} w={1620} size={52} o={ease(f, Z(scene, 0, 0), 14)} hNear={Z(scene, 0, 0.55)} hCount={Z(scene, 1, 0.25)} />
      <ChoiceRow x={300} y={560} show={(i) => Z(scene, 1, 0.55 + 0.1 * i)} />
    </>
  );
};

// ============================================================ asked
const NL = (i: number) => 150 + i * 108; // number line 16..25
export const Asked: SceneComponent = ({ scene }) => {
  const g: Geo = { ...G100, tw: 100, th: 70 };
  const ev = (n: number): Ev[] => (n === 25 ? [[0, 'sq']] : n >= 23 ? [[Z(scene, 0, 0.1), 'near']] : n === 22 ? [[Z(scene, 1, 0.1), 'red']] : n === 16 ? [[0, 'sq']] : []);
  const y = 430;
  const cx = (n: number) => NL(n - 16) + 50;
  return (
    <>
      <Text x={150} y={130} w={1500} size={48} weight={800} color={C.muted}>near = 2 or less from a perfect square</Text>
      {Array.from({ length: 10 }, (_, i) => 16 + i).map((n) => (
        <Cell key={n} g={g} n={n} x={NL(n - 16)} y={y} ev={ev(n)} show={Z(scene, 0, 0.02 * (n - 15))} />
      ))}
      <Arc x1={cx(23)} x2={cx(25)} y={y - 6} dir={-1} h={110} color={C.primary} start={Z(scene, 0, 0.4)} until={Z(scene, 1, 0)} />
      <Tag x={cx(24) - 110} y={y - 175} start={Z(scene, 0, 0.45)} color={C.primary} w={260} size={52} until={Z(scene, 1, 0)}>2 away</Tag>
      <Tag x={cx(25) - 80} y={y + 90} start={Z(scene, 0, 0.75)} color={C.primary} w={260} size={52}>0 away</Tag>
      <Arc x1={cx(22)} x2={cx(25)} y={y - 6} dir={-1} h={120} color={C.red} start={Z(scene, 1, 0.1)} />
      <Tag x={(cx(22) + cx(25)) / 2 - 16} y={y - 180} start={Z(scene, 1, 0.15)} color={C.red} w={120} size={56}>3</Tag>
      <Arc x1={cx(16)} x2={cx(22)} y={y + 76} dir={1} h={110} color={C.red} start={Z(scene, 1, 0.45)} />
      <Tag x={cx(19) - 20} y={y + 160} start={Z(scene, 1, 0.5)} color={C.red} w={120} size={56}>6</Tag>
      <Pill x={1330} y={430} color={C.red} style={{ opacity: ease(useCurrentFrame(), Z(scene, 1, 0.8), 10), fontSize: 48 }}>22: not near</Pill>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={135} w={1110} size={44} />
    <ChoiceRow x={150} y={470} size={48} show={() => -30} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-squares
export const Sol1Squares: SceneComponent = ({ scene }) => {
  const sqT = (n: number) => {
    const i = SQ.indexOf(n);
    return i < 5 ? Z(scene, 0, 0.1 + 0.18 * i) : Z(scene, 1, 0.1 + 0.15 * (i - 5));
  };
  const [zx, zy] = [pos(G100, 1)[0] - 108, pos(G100, 1)[1]];
  const [x121, y121] = [pos(G100, 100)[0] + 108 + 8, pos(G100, 100)[1]];
  return (
    <>
      <Chart g={G100} N={100} paint={(n) => (isSq(n) ? [[sqT(n), 'sq']] : n === 2 ? [[Z(scene, 2, 0.4), 'near']] : [])} />
      <Cell g={G100} n={0} x={zx} y={zy} label={0} ev={[[Z(scene, 2, 0), 'sq']]} show={Z(scene, 2, 0)} />
      <Span g={G100} a={1} b={2} color={C.primary} start={Z(scene, 2, 0.35)} />
      <Tag x={PX} y={150} start={Z(scene, 1, 0.8)} color={C.primary} w={460}>10 squares</Tag>
      <Cell g={G100} n={121} x={x121} y={y121} ev={[[Z(scene, 3, 0.1), 'grey']]} show={Z(scene, 3, 0.1)} />
      <Tag x={PX} y={260} start={Z(scene, 3, 0.55)} color={C.red} w={460} size={48}>121: down to 119</Tag>
    </>
  );
};

// ============================================================ sol1-start
export const Sol1Start: SceneComponent = ({ scene }) => {
  const t = [Z(scene, 0, 0.2), Z(scene, 0, 0.5), Z(scene, 0, 0.8)];
  const when = (n: number) => (n <= 3 ? t[0] : n <= 6 ? t[1] : t[2]);
  return (
    <>
      <Chart g={G100} N={100} paint={(n) => (isSq(n) ? [[-30, 'sq']] : n <= 11 ? (n === 2 || n === 3 ? [[when(n), 'near'], [Z(scene, 1, 0.1), 'twice']] : [[when(n), 'near']]) : [])} />
      <Span g={G100} a={1} b={3} color={C.primary} start={t[0]} k={0} />
      <Span g={G100} a={2} b={6} color={C.violet} start={t[1]} k={1} />
      <Span g={G100} a={7} b={11} color={C.blue} start={t[2]} k={0} />
      <Tag x={PX} y={150} start={t[0]} color={C.primary} size={48}>1: up to 3</Tag>
      <Tag x={PX} y={225} start={t[1]} color={C.violet} size={48}>4: 2 to 6</Tag>
      <Tag x={PX} y={300} start={t[2]} color={C.blue} size={48}>9: 7 to 11</Tag>
      <Tag x={PX} y={420} start={Z(scene, 1, 0.1)} color={C.amber} size={48}>2 and 3: twice</Tag>
      <Pill x={PX} y={520} color={C.primary} style={{ opacity: ease(useCurrentFrame(), Z(scene, 1, 0.65), 10), fontSize: 48 }}>1 to 11: 11</Pill>
    </>
  );
};

// ============================================================ sol1-middle
const MID = [16, 25, 36, 49, 64, 81];
const GCOL = [C.violet, C.primary, C.blue, C.violet, C.primary, C.blue];
export const Sol1Middle: SceneComponent = ({ scene }) => {
  const when = (n: number) => {
    const s = MID.find((m) => Math.abs(m - n) <= 2);
    if (s === 16) return Z(scene, 0, 0.2);
    const i = MID.indexOf(s ?? 0);
    return Z(scene, 1, 0.1 + 0.12 * i);
  };
  const groupNear = (n: number) => MID.some((m) => Math.abs(m - n) <= 2);
  return (
    <>
      <Chart g={G100} N={100} paint={(n) => (isSq(n) ? [[-30, 'sq']] : n <= 11 ? [[-30, 'near']] : groupNear(n) ? [[when(n), 'near']] : [])} />
      <Span g={G100} a={14} b={18} color={C.violet} start={Z(scene, 0, 0.2)} />
      <Tag x={PX} y={150} start={Z(scene, 0, 0.6)} color={C.violet}>14 to 18: 5</Tag>
      {MID.slice(1).map((m, i) => (
        <Span key={m} g={G100} a={m - 2} b={m + 2} color={GCOL[i + 1]} start={Z(scene, 1, 0.1 + 0.12 * (i + 1))} />
      ))}
      <Tag x={PX} y={260} start={Z(scene, 1, 0.5)} color={C.muted} size={44}>groups stay apart</Tag>
      <div style={{ position: 'absolute', left: PX, top: 400, opacity: ease(useCurrentFrame(), Z(scene, 2, 0.6), 12) }}>
        <Tex tex="6 \times 5 = 30" size={60} color={C.ink} />
      </div>
    </>
  );
};

// ============================================================ sol1-end
const allNear100 = (n: number) => near(n) || n <= 11;
export const Sol1End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x101 = pos(G100, 100)[0] + 108 + 8;
  const y101 = pos(G100, 100)[1];
  return (
    <>
      <Chart g={G100} N={100} paint={(n) => (isSq(n) ? [[-30, 'sq']] : n >= 98 ? [[Z(scene, 0, 0.45), 'near']] : allNear100(n) ? [[-30, 'near']] : [])} />
      <Span g={G100} a={98} b={100} color={C.blue} start={Z(scene, 0, 0.45)} />
      <Cell g={G100} n={101} x={x101} y={y101} ev={[[0, 'grey']]} show={Z(scene, 0, 0.6)} />
      <Cell g={G100} n={102} x={x101 + 108} y={y101} ev={[[0, 'grey']]} show={Z(scene, 0, 0.7)} />
      <Tag x={1378} y={y101 - 60} start={Z(scene, 0, 0.75)} color={C.muted} size={44} until={Z(scene, 2, 0.3)}>past the edge</Tag>
      <Pill x={PX} y={150} color={C.blue} style={{ opacity: ease(f, Z(scene, 0, 0.8), 10), fontSize: 48 }}>98, 99, 100: 3</Pill>
      <BoxSum x={PX} y={300} stack head="11 + 30 + 3 =" fill="44" start={Z(scene, 1, 0.1)} fillAt={Z(scene, 2, 0.3)} />
      <Check x={PX} y={495} start={Z(scene, 2, 0.5)}>Choice B</Check>
      <Answer x={1740} y={680} value="44" start={Z(scene, 2, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-gaps
export const Sol2Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gt = [Z(scene, 1, 0.45), Z(scene, 2, 0.35), Z(scene, 2, 0.8), Z(scene, 3, 0.2), Z(scene, 3, 0.45), Z(scene, 3, 0.7), Z(scene, 4, 0.7)];
  const gapOf = (n: number) => GAPS.findIndex(([a, b]) => n >= a && n <= b);
  return (
    <>
      <Chart g={G100} N={100} paint={(n) => (isSq(n) ? [[-30, 'sq']] : n <= 11 || near(n) ? [[-30, 'near']] : gapOf(n) >= 0 ? [[gt[gapOf(n)], 'gap']] : [])} />
      <Text x={PX} y={150} w={460} size={44} weight={800} color={C.violet} style={{ opacity: ease(f, Z(scene, 0, 0.5), 12) }}>not near:</Text>
      <div style={{ position: 'absolute', left: PX, top: 220, width: 470, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
        {GAPS.map(([a, b], i) => (
          <div key={a} style={{ opacity: ease(f, gt[i], 10), background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 900 }}>{b - a + 1}</div>
        ))}
      </div>
    </>
  );
};

// ============================================================ sol2-sum
export const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 230, opacity: ease(f, Z(scene, 0, 0.1), 14) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="2 + 4 + 6 + 8 + 10 + 12 + 14" size={72} />
          <div style={{ opacity: ease(f, Z(scene, 0, 0.85), 10) }}><Tex tex="= 56" size={72} /></div>
        </div>
      </div>
      <Text x={260} y={350} w={900} size={48} weight={800} color={C.violet} style={{ opacity: ease(f, Z(scene, 0, 0.2), 14) }}>numbers that are not near</Text>
      <div style={{ position: 'absolute', left: 260, top: 480, opacity: ease(f, Z(scene, 1, 0.1), 14) }}>
        <Tex tex="100 - 56 = 44" size={80} color={SUC} />
      </div>
      <Answer x={1580} y={600} value="44" start={Z(scene, 1, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ traps
const TRAPS: [string, string, string][] = [
  ['E', '10 \\times 5 = 50', '2, 3 twice; ends still in'],
  ['D', '50 - 2 = 48', 'ends still in: −1, 0, 101, 102'],
  ['C', '44 + 2 = 46', '101 and 102 counted too'],
  ['A', '44 - 2 = 42', '2 and 3 thrown out'],
];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAPS.map(([ch, tex, note], i) => (
        <div key={ch} style={{ position: 'absolute', left: 150, top: 125 + i * 175, width: 1500, height: 150, boxSizing: 'border-box', background: '#fde8e8', border: `5px solid ${C.red}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', ...fadeUp(f, Z(scene, i, 0.15)) }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.red, width: 70 }}>{ch}</div>
          <div style={{ width: 430 }}><Tex tex={tex} size={64} /></div>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{note}</div>
        </div>
      ))}
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number; o?: number }> = ({ x, y, w, size, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    Now a number is near a square if it differs from a perfect square by <span style={{ color: C.violet, fontWeight: 900 }}>3 or less</span>. How many whole numbers from 1 to 120 are near a square?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VCard x={150} y={170} w={1620} size={56} o={ease(f, Z(scene, 0, 0.2), 14)} />
      <Pill x={150} y={480} color={C.violet} style={{ opacity: ease(f, Z(scene, 1, 0.1), 12), fontSize: 52 }}>Your turn: 1 to 120</Pill>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={150} y={140} w={1110} size={44} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const SQ3 = [25, 36, 49, 64, 81, 100];
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 1460;
  const near3 = (n: number) => SQ.some((s) => Math.abs(n - s) <= 3);
  const t1 = (n: number) => Z(scene, 0, 0.1 + 0.025 * n);
  const t2 = (n: number) => Z(scene, 1, 0.1 + 0.1 * SQ3.findIndex((s) => Math.abs(n - s) <= 3));
  const t3 = Z(scene, 2, 0.6);
  const x121 = pos(G120, 120)[0] + 98;
  const y121 = pos(G120, 120)[1];
  return (
    <>
      <Chart
        g={G120}
        N={120}
        paint={(n) => (SQ.includes(n) ? [[n <= 16 ? t1(n) : t2(n), 'sq']] : n <= 19 ? [[t1(n), 'near']] : n >= 118 ? [[t3, 'near']] : near3(n) ? [[t2(n), 'near']] : [])}
      />
      {SQ3.map((s, i) => (
        <Span key={s} g={G120} a={s - 3} b={s + 3} color={[C.violet, C.primary, C.blue][i % 3]} start={Z(scene, 1, 0.1 + 0.1 * i)} />
      ))}
      <Cell g={G120} n={121} x={x121} y={y121} ev={[[Z(scene, 2, 0.1), 'grey']]} show={Z(scene, 2, 0.1)} />
      <Arc x1={x121 + 47} x2={pos(G120, 118)[0] + 47} y={y121 + 58} dir={1} h={36} color={C.red} start={Z(scene, 2, 0.4)} />
      <Pill x={px} y={150} color={C.primary} style={{ opacity: ease(f, Z(scene, 0, 0.7), 10), fontSize: 48 }}>1 to 19: 19</Pill>
      <div style={{ position: 'absolute', left: px, top: 235, opacity: ease(f, Z(scene, 1, 0.8), 12) }}>
        <Tex tex="6 \times 7 = 42" size={60} />
      </div>
      <Pill x={px} y={335} color={C.blue} style={{ opacity: ease(f, t3, 10), fontSize: 48 }}>118 to 120: 3</Pill>
      <BoxSum x={px} y={430} stack head="19 + 42 + 3 =" fill="64" start={Z(scene, 3, 0.1)} fillAt={Z(scene, 4, 0.25)} />
      <Answer x={1700} y={730} value="64" start={Z(scene, 4, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 260, width: 1400, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.primary}`, borderRadius: 32, padding: '36px 50px', fontSize: 64, fontWeight: 900, textAlign: 'center', lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', ...fadeUp(f, Z(scene, 0, 0.1)) }}>
        Count around each square.<br />
        <span style={{ color: C.primary }}>Check overlaps and ends.</span>
      </div>
      <SignOff start={Z(scene, 1, 0.1)} text="Go find out!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-squares': Sol1Squares, 'sol1-start': Sol1Start, 'sol1-middle': Sol1Middle,
  'sol1-end': Sol1End, 'sol2-gaps': Sol2Gaps, 'sol2-sum': Sol2Sum, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: a number line around 25, only 25 coloured. No count, no reach bars, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Close</span>, <span key="b" style={{ color: C.red }}>Enough?</span>]}>
    <div style={{ display: 'flex', gap: 6 }}>
      {[22, 23, 24, 25, 26, 27, 28].map((n) => (
        <div key={n} style={{ width: 84, height: 130, boxSizing: 'border-box', background: n === 25 ? C.primary : '#fff', border: `6px solid ${n === 25 ? C.primary : C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: n === 25 ? '#fff' : C.ink }}>
          {n}
        </div>
      ))}
    </div>
  </ThumbFrame>
);
