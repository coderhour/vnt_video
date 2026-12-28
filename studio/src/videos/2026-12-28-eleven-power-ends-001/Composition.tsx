import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-eleven-power-ends-001';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- helpers ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). `skip` = which word of the phrase. Throws if it isn't spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const GREEN = C.green;
const RED = C.red;
const GREEN_FILL = 'rgba(33, 196, 93, 0.13)';
const RED_FILL = 'rgba(239, 67, 67, 0.10)';

type TileSpec = { ch: string; color?: string; fill?: string; ring?: string; dashed?: boolean; strike?: boolean; o?: number };

const Tile: React.FC<TileSpec & { size: number }> = ({ ch, size, color = C.ink, fill = C.card, ring = C.line, dashed, strike, o = 1 }) => (
  <div
    style={{
      width: size * 0.8,
      height: size,
      borderRadius: size * 0.16,
      background: fill,
      border: `${Math.max(3, size * 0.04)}px ${dashed ? 'dashed' : 'solid'} ${ring}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: size * 0.7,
      fontWeight: 900,
      color,
      opacity: o,
      textDecoration: strike ? 'line-through' : 'none',
      boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
      boxSizing: 'border-box',
      flexShrink: 0,
    }}
  >
    {ch}
  </div>
);

const Tiles: React.FC<{ tiles: TileSpec[]; size: number; ghost?: string }> = ({ tiles, size, ghost }) => (
  <div style={{ position: 'relative', display: 'flex', gap: size * 0.08 }}>
    {ghost && (
      <div style={{ position: 'absolute', right: '100%', marginRight: size * 0.1, top: size * 0.08, display: 'flex', gap: size * 0.05 }}>
        {[...ghost].map((g, i) => (
          <Tile key={i} ch={g} size={size * 0.92} color={C.muted} fill="transparent" ring={C.line} dashed strike />
        ))}
      </div>
    )}
    {tiles.map((t, i) => (
      <Tile key={i} {...t} size={size} />
    ))}
  </div>
);

const spec = (s: string, over?: (i: number, n: number) => Partial<TileSpec>): TileSpec[] => [...s].map((ch, i) => ({ ch, ...(over ? over(i, s.length) : {}) }));
const green = (): Partial<TileSpec> => ({ color: GREEN, fill: GREEN_FILL, ring: GREEN });
const red = (): Partial<TileSpec> => ({ color: RED, fill: RED_FILL, ring: RED });
const violet = (): Partial<TileSpec> => ({ color: C.violet, fill: C.violetSoft, ring: C.violet });
const redFirst = (i: number): Partial<TileSpec> => (i === 0 ? red() : {});

/** Absolute row (x = left edge, or centred on the screen when omitted). */
const Line: React.FC<{ y: number; x?: number; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, x, gap = 28, style, children }) => (
  <div style={{ position: 'absolute', top: y, ...(x === undefined ? { left: 0, right: 0, justifyContent: 'center' } : { left: x }), display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, padding: '30px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...style }}>{children}</div>
);

/** Fade a layer in at `from` and out at `to`. */
const Show: React.FC<{ from?: number; to?: number; up?: boolean; children: React.ReactNode }> = ({ from = 0, to, up = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: up ? `translateY(${(1 - ease(f, from, 12)) * 20}px)` : undefined }}>{children}</div>;
};

/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ y: number; x?: number; size: number; parts: [React.ReactNode, number][]; to?: number }> = ({ y, x, size, parts, to }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || (to !== undefined && f >= to)) return null;
  return (
    <Line y={y} x={x} gap={size * 0.3}>
      {parts.map(([p, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}>
          {typeof p === 'string' ? <Tex tex={p} size={size} /> : p}
        </span>
      ))}
    </Line>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; size?: number; start: number; children: React.ReactNode }> = ({ x, y, color, size = 52, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};

const RedX: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 96 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={48} cy={48} r={46} fill={RED} />
      <path d="M30 30 L66 66 M66 30 L30 66" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

// ---------- jump chain ----------

type Item = {
  v: string; // last digits shown
  ghost?: string; // dropped leading digit(s), greyed
  pre?: string; // amber note under the k label, e.g. "31 − 25"
  n?: string; // exponent label, e.g. "k = 4"
  n2?: string; // label that replaces `n` from n2Start
  n2Start?: number;
  start: number;
  greenAt?: number; // frame the tiles turn green
  dim?: boolean; // greyed ("and so on")
};

const Chain: React.FC<{ y: number; x0: number; gap: number; size: number; items: Item[]; label?: string }> = ({ y, x0, gap, size, items, label }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const cx = x0 + i * gap;
        const o = ease(f, it.start, 8);
        if (o <= 0) return null;
        const isGreen = it.greenAt !== undefined && f >= it.greenAt;
        const tiles = spec(it.v, () => (isGreen ? green() : it.dim ? { color: C.muted } : {}));
        const nTxt = it.n2 !== undefined && f >= (it.n2Start ?? 0) ? it.n2 : it.n;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - 200, width: 400, top: y, display: 'flex', justifyContent: 'center', opacity: o * (it.dim ? 0.6 : 1), transform: `translateY(${(1 - o) * 16}px)` }}>
              <Tiles tiles={tiles} size={size} ghost={it.ghost} />
            </div>
            {it.pre && (
              <div style={{ position: 'absolute', left: cx - 200, width: 400, top: y + size + 62, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.amber, opacity: o }}>{it.pre}</div>
            )}
            {nTxt && (
              <div style={{ position: 'absolute', left: cx - 200, width: 400, top: y + size + 12, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>{nTxt}</div>
            )}
            {label && i > 0 && <Jump x0={x0 + (i - 1) * gap} x1={cx} y={y - 14} start={it.start} label={label} />}
          </div>
        );
      })}
    </>
  );
};

const Jump: React.FC<{ x0: number; x1: number; y: number; start: number; label: string; color?: string }> = ({ x0, x1, y, start, label, color = C.violet }) => {
  const f = useCurrentFrame();
  const p = ease(f, start - 2, 12);
  if (p <= 0) return null;
  const mx = (x0 + x1) / 2;
  const cy = y - 120;
  const dx = x1 - mx;
  const dy = y - cy;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const head = `${x1},${y} ${x1 - ux * 26 - uy * 14},${y - uy * 26 + ux * 14} ${x1 - ux * 26 + uy * 14},${y - uy * 26 - ux * 14}`;
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <path d={`M ${x0} ${y} Q ${mx} ${cy} ${x1 - ux * 22} ${y - uy * 22}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
        {p > 0.85 && <polygon points={head} fill={color} />}
      </svg>
      <div style={{ position: 'absolute', left: mx - 150, width: 300, top: y - 60 - 62 - 24, textAlign: 'center', opacity: p }}>
        <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</span>
      </div>
    </>
  );
};

// ---------- choice chips ----------

const CH = ['10', '25', '50', '100', '250'];
const ChipRow: React.FC<{ x: number; y: number; hl?: (i: number, f: number) => 'hl' | 'ok' | undefined }> = ({ x, y, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const m = hl?.(i, f);
        const bg = m === 'ok' ? GREEN : m === 'hl' ? C.violetSoft : C.card;
        const col = m === 'ok' ? '#fff' : C.ink;
        return (
          <div
            key={i}
            style={{ ...fadeUp(f, 0, 10), background: bg, color: col, border: `4px solid ${m === 'hl' ? C.violet : m === 'ok' ? GREEN : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}
          >
            <span style={{ color: m === 'ok' ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QuestionCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number] }> = ({ x, y, w, size = 52, marks = [0, 0] }) => (
  <Card x={x} y={y} w={w} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.5 }}>
    Find the <Mark on={marks[0]}>smallest positive whole number <Tex tex="k" size={size + 2} /></Mark> with this property: <Mark on={marks[1]}><Tex tex="11^{k} - 1" size={size + 4} /> is divisible by <Tex tex="1000" size={size + 2} /></Mark>.
  </Card>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gAt = wf(scene, 0, 'first');
  const rows = ['11^{1} = 1{\\color{#0cc281}1}', '11^{2} = 12{\\color{#0cc281}1}', '11^{3} = 133{\\color{#0cc281}1}'];
  const p = ease(f, gAt, 14);
  return (
    <>
      {rows.map((t, i) => (
        <div key={i} style={{ opacity: ease(f, i * 12, 10) }}>
          <Card x={100 + i * 580} y={170} w={560} style={{ padding: '14px 40px', textAlign: 'center' }}>
            <Tex tex={t} size={80} />
          </Card>
        </div>
      ))}
      {p > 0 && (
        <Line y={470} style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
          <Tex tex="11^{?} = \ldots" size={130} />
          <Tiles tiles={spec('001', green)} size={170} />
        </Line>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 3, 'ten'), wf(scene, 3, 'twenty five'), wf(scene, 3, 'fifty'), wf(scene, 3, 'one hundred'), wf(scene, 3, 'two hundred')];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, ...fadeUp(f, 4), background: C.violetSoft, color: C.violet, borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 800 }}>AMC 10-style · Number Theory</div>
      <Show from={0}>
        <QuestionCard x={100} y={250} w={1720} marks={[wf(scene, 1, 'smallest'), wf(scene, 2, 'divisible')]} />
      </Show>
      <ChipRow
        x={100}
        y={600}
        hl={(i, ff) => (ff >= starts[i] && ff < (i < 4 ? starts[i + 1] : starts[i] + 40) ? 'hl' : undefined)}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const un = ease(f, wf(scene, 2, 'first'), 14);
  return (
    <>
      <div style={{ opacity: ease(f, 0, 10) }}>
        <Line y={130}>
          <Tex tex="11^{k} - 1 = \ldots" size={92} />
          <Tiles tiles={spec('000', violet)} size={130} />
        </Line>
      </div>
      <Tag x={1180} y={300} color={C.amber} start={wf(scene, 1, 'add')}>+1 on both sides</Tag>
      <div style={{ opacity: ease(f, wf(scene, 1, 'add'), 10) }}>
        <Line y={390}>
          <Tex tex="11^{k} = \ldots" size={92} />
          <Tiles tiles={spec('001', green)} size={130} />
        </Line>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', fontSize: 80, fontWeight: 900, ...fadeUp(f, at(scene, 2, 0), 12) }}>
        the{' '}
        <span style={{ position: 'relative', color: C.violet }}>
          FIRST
          <span style={{ position: 'absolute', left: 0, bottom: -6, height: 10, borderRadius: 5, background: C.violet, width: `${un * 100}%` }} />
        </span>{' '}
        <Tex tex="k" size={86} /> that works
      </div>
      <ChipRow x={100} y={740} />
    </>
  );
};

const makePause = (title: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionCard x={100} y={130} w={1080} size={48} />
      <ChipRow x={100} y={560} />
      <Text x={100} y={720} w={1100} size={48} weight={800} color={C.muted} style={fadeUp(f, 8)}>{title}</Text>
      <Countdown scene={scene} seconds={5} x={1470} y={480} tick={TICK} />
    </>
  );
};

// --- Solution 1

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l6 = at(scene, 6, 0);
  const locked = f >= wf(scene, 1, 'one', 0, 0, 3);
  const onesLit = locked ? green() : { ...violet(), dashed: true };
  const vals = ['11', '21', '31', '41', '51', '61', '71', '81', '91', '01'];
  const soOn = wf(scene, 5, 'and so on');
  const starts = [
    wf(scene, 5, 'eleven'),
    wf(scene, 5, 'twenty one'),
    wf(scene, 5, 'thirty one'),
    soOn,
    soOn + 5,
    soOn + 10,
    soOn + 15,
    soOn + 20,
    wf(scene, 5, 'ninety one'),
    wf(scene, 5, 'zero one'),
  ];
  const items: Item[] = vals.map((v, i) => ({
    v,
    n: `k = ${i + 1}`,
    start: starts[i],
    dim: i >= 3 && i <= 7,
    ...(i === 9 ? { pre: '101 → 01', greenAt: starts[9] } : {}),
  }));
  const X0 = 120;
  const GAP = 180;
  const br = ease(f, l6, 14);
  return (
    <>
      <Show from={at(scene, 0, 0.1)}>
        <Line y={130} x={100}>
          <Tex tex="11^{k} = \ldots" size={84} />
          <Tiles tiles={[{ ch: '' , ...violet(), dashed: true }, { ch: '', ...violet(), dashed: true }, { ch: locked ? '1' : '', ...onesLit }]} size={100} />
        </Line>
      </Show>
      <Show from={l1} to={l2}>
        <Line y={270} x={100}>
          <Tex tex="\ldots 1 \times 11 = \ldots 1" size={72} />
        </Line>
      </Show>
      <Show from={l2} to={l3}>
        <Line y={270} x={100}>
          <Tex tex="\times 11 = \times 10 + \times 1" size={72} />
        </Line>
      </Show>
      <Show from={l3}>
        <Line y={270} x={100}>
          <Tex tex="21 \times 10 = 2{\color{#0cc281}\boxed{10}}" size={72} />
          <span style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>ends in 10</span>
        </Line>
      </Show>
      <Tag x={1180} y={130} color={C.amber} start={at(scene, 4, 0.45)}>each power: +10</Tag>
      <Chain y={420} x0={X0} gap={GAP} size={76} items={items} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: br > 0 ? 1 : 0 }}>
        <path d={`M ${X0 - 64} 640 L ${X0 - 64} 664 L ${X0 - 64 + (X0 + 9 * GAP + 64 - (X0 - 64)) * br} 664 L ${X0 - 64 + (X0 + 9 * GAP + 64 - (X0 - 64)) * br} 640`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 675, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.violet, opacity: br }}>10 powers</div>
      <Tag x={400} y={750} color={GREEN} size={48} start={wf(scene, 6, 'multiple')}>ends in 01 when k = 10, 20, 30, …</Tag>
    </>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const s601 = wf(scene, 3, 'six hundred one');
  const tilesA = f >= s601 ? spec('601', (i) => (i === 0 ? red() : {})) : [{ ch: '?', ...violet(), dashed: true }, ...spec('01')];
  const c: Item[] = [
    { v: '601', n: 'k = 10', start: wf(scene, 7, 'six hundred one') },
    { v: '201', ghost: '1', n: 'k = 20', start: wf(scene, 7, 'two hundred one') },
    { v: '801', n: 'k = 30', start: wf(scene, 7, 'eight hundred one') },
    { v: '401', ghost: '1', n: 'k = 40', start: wf(scene, 7, 'four hundred one') },
    { v: '001', ghost: '1', n: '?', n2: 'k = 50', n2Start: wf(scene, 8, 'fifty'), start: wf(scene, 7, 'zero zero one'), greenAt: wf(scene, 7, 'zero zero one') },
  ];
  const f5 = wf(scene, 8, 'five times');
  return (
    <>
      <Show from={at(scene, 0, 0.1)}>
        <Line y={130} x={100}>
          <Tex tex="11^{10} = \ldots" size={84} />
          <Tiles tiles={tilesA} size={100} />
        </Line>
      </Show>
      <Show from={l(1)} to={l(2)}>
        <Line y={270} x={100}>
          <Tex tex="11^{5} = 161051" size={76} />
        </Line>
        <Text x={100} y={380} w={1500} size={48} weight={700} color={C.muted}>earlier powers: 11, 121, 1331, 14641</Text>
      </Show>
      <Show from={l(2)} to={l(3)}>
        <Parts y={270} x={100} size={72} parts={[['051 \\times 051 =', l(2) + 4], ['2601', wf(scene, 2, 'two thousand')]]} />
        <Line y={390} x={100}>
          <Tex tex="11^{5} \times 11^{5} = 11^{10}" size={60} />
          <span style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>only the last three digits matter</span>
        </Line>
      </Show>
      <Show from={l(4)} to={l(5)}>
        <Line y={270} x={100}>
          <Tex tex="601 = {\color{#f59f0a}600} + 1" size={76} />
        </Line>
      </Show>
      <Show from={l(5)}>
        <Line y={256} x={100}>
          <Tex tex="21 \times 600 = 12{\color{#0cc281}\boxed{600}}" size={62} />
          <span style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>ends in 600</span>
        </Line>
      </Show>
      <Tag x={1180} y={130} color={C.amber} size={48} start={at(scene, 6, 0.5)}>+600 per 10 powers</Tag>
      <Chain y={535} x0={260} gap={340} size={92} items={c} label="+600" />
      {f >= f5 && (
        <Card x={560} y={722} w={800} h={100} style={{ padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, opacity: ease(f, f5, 8) }}>
          <Tex tex="5 \times 10 =" size={68} />
          <span style={{ marginLeft: 24, opacity: ease(f, wf(scene, 8, 'fifty'), 8) }}><Tex tex="50" size={68} /></span>
        </Card>
      )}
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'fifty');
  const d = wf(scene, 0, 'c');
  const end = lineEnd(scene, 0);
  const s = pop(f, a);
  return (
    <>
      <ChipRow x={100} y={620} hl={(i, ff) => (i === 2 && ff >= end ? 'ok' : undefined)} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 560, top: 230, width: 800, height: 200, borderRadius: 40, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="k = 50" size={130} color="#fff" />
          <span style={{ opacity: ease(f, d, 6), fontSize: 100 }}>(C)</span>
        </div>
      )}
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// --- Solution 2

const Box: React.FC<{ x: number; y: number; w: number; h: number; title: string; start: number; color: string; children?: React.ReactNode }> = ({ x, y, w, h, title, start, color, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `6px solid ${color}`, borderRadius: 32, boxSizing: 'border-box', opacity: s, transform: `scale(${0.94 + 0.06 * s})`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 96, fontWeight: 900, color }}>{title}</div>
      {children}
    </div>
  );
};

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 1, 'eleven');
  const arrow = ease(f, a1 + 14, 14);
  const rem = ['3', '1', '3', '1'];
  const remAt = [wf(scene, 3, 'three'), wf(scene, 3, 'one'), wf(scene, 3, 'three', 0, 0, 1), wf(scene, 3, 'one', 0, 0, 1)];
  return (
    <>
      <Show from={4}>
        <Line y={110}>
          <Tex tex="1000 = 8 \times 125" size={78} />
        </Line>
      </Show>
      <Box x={230} y={400} w={640} h={440} title="8" color={C.violet} start={wf(scene, 0, 'eight')}>
        <div style={{ position: 'absolute', left: 150, top: 38, fontSize: 52, fontWeight: 700, color: C.muted, opacity: ease(f, at(scene, 2, 0), 8) }}>remainders</div>
        <div style={{ position: 'absolute', left: 36, top: 110, opacity: ease(f, wf(scene, 2, 'eleven'), 10) }}>
          <Tex tex="11 \to 3" size={60} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 180, opacity: ease(f, wf(scene, 2, 'three times'), 10) }}>
          <Tex tex="3 \times 3 = 9 \to 1" size={60} />
        </div>
        {rem.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 36 + i * 76, top: 268, width: 64, opacity: ease(f, remAt[i] - 2, 8), textAlign: 'center' }}>
            <Tile ch={r} size={80} color={r === '1' ? GREEN : C.ink} fill={r === '1' ? GREEN_FILL : C.card} ring={r === '1' ? GREEN : C.line} />
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 6 }}>{i + 1}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 360, top: 354, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, remAt[0] - 2, 8) }}>= k</div>
        <div style={{ position: 'absolute', left: 360, top: 278, opacity: ease(f, wf(scene, 3, 'even'), 10), fontSize: 56, fontWeight: 900, color: GREEN, whiteSpace: 'nowrap' }}>k even</div>
      </Box>
      <Box x={1050} y={400} w={640} h={440} title="125" color={C.amber} start={wf(scene, 0, 'one hundred')} />
      {arrow > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', opacity: ease(f, a1, 10) }}>
            <Tex tex="11^{k} - 1" size={84} />
          </div>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            {[
              [830, 345, 560, 395],
              [1090, 345, 1360, 395],
            ].map(([x0, y0, x1, y1], i) => {
              const ex = x0 + (x1 - x0) * arrow;
              const ey = y0 + (y1 - y0) * arrow;
              return <line key={i} x1={x0} y1={y0} x2={ex} y2={ey} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;
            })}
          </svg>
          <div style={{ position: 'absolute', left: 1310, top: 128, opacity: ease(f, wf(scene, 1, 'no'), 10), fontSize: 48, fontWeight: 800, color: GREEN, whiteSpace: 'nowrap' }}>no common factor</div>
        </>
      )}
    </>
  );
};

const Sol125: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ladder = [
    { t: '5', note: 'loop 1', at: at(scene, 1, 0.9) },
    { t: '25', note: 'loop 5', at: at(scene, 4, 0.0) },
    { t: '125', note: 'loop 25', at: wf(scene, 6, 'twenty five') },
  ];
  const c25: Item[] = [
    { v: '11', n: 'k = 1', start: wf(scene, 3, 'eleven') },
    { v: '21', n: 'k = 2', start: wf(scene, 3, 'twenty one') },
    { v: '6', pre: '31 − 25', n: 'k = 3', start: wf(scene, 3, 'six sixteen') },
    { v: '16', n: 'k = 4', start: wf(scene, 3, 'sixteen') },
    { v: '1', pre: '26 − 25', n: 'k = 5', start: wf(scene, 3, 'sixteen one', 1), greenAt: wf(scene, 3, 'sixteen one', 1) },
  ];
  const c125: Item[] = [
    { v: '51', n: 'k = 5', start: wf(scene, 6, 'fifty one') },
    { v: '101', n: 'k = 10', start: wf(scene, 6, 'one hundred one') },
    { v: '26', pre: '151 − 125', n: 'k = 15', start: wf(scene, 6, 'twenty six') },
    { v: '76', n: 'k = 20', start: wf(scene, 6, 'seventy six') },
    { v: '1', pre: '126 − 125', n: 'k = 25', start: wf(scene, 6, 'seventy six one', 2), greenAt: wf(scene, 6, 'seventy six one', 2) },
  ];
  const rungAt = [at(scene, 0, 0.45), at(scene, 0, 0.6), at(scene, 0, 0.75)];
  const remAt = [wf(scene, 1, 'every'), wf(scene, 1, 'one'), wf(scene, 1, 'nothing')];
  return (
    <>
      {ladder.map((r, i) => {
        const o = ease(f, rungAt[i], 10);
        const done = f >= r.at;
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 440, top: 120, width: 420, height: 100, opacity: o, background: done ? GREEN_FILL : C.card, border: `4px solid ${done ? GREEN : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span>÷ {r.t}</span>
            {done && <span style={{ fontSize: 48, color: GREEN }}>{r.note}</span>}
          </div>
        );
      })}
      <Show from={at(scene, 0, 0.1)} to={at(scene, 1, 0)}>
        <Line y={330}>
          <Tex tex="125 = 5 \times 5 \times 5" size={96} />
        </Line>
        <Text x={960} y={480} w={1200} size={52} weight={700} color={C.muted} align="center">add one five at a time</Text>
      </Show>
      {/* rung 5 */}
      <Show from={at(scene, 1, 0.0)} to={at(scene, 2, 0.0)}>
        <Text x={100} y={290} w={1000} size={48} weight={800} color={C.muted}>remainders when divided by 5</Text>
        {['1', '1', '1'].map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 260 + i * 260, top: 400, opacity: ease(f, remAt[i] - 2, 8), width: 160, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Tiles tiles={spec(r, green)} size={130} />
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 14, textAlign: 'center' }}>k = {i + 1}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1040, top: 400, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, remAt[2], 8) }}>…</div>
        <Tag x={1250} y={430} color={GREEN} size={56} start={wf(scene, 1, 'nothing')}>always 1 ✓</Tag>
      </Show>
      {/* rung 25 */}
      <Show from={at(scene, 2, 0.0)} to={at(scene, 4, 0.0)}>
        <Line y={270} x={100}>
          <Tex tex="11 = 10 + 1" size={76} />
        </Line>
        <Tag x={800} y={285} color={C.amber} size={52} start={wf(scene, 2, 'adds')}>+10 per power</Tag>
        <Show from={at(scene, 2, 0.45)}>
          <Text x={100} y={390} w={1500} size={48} weight={700} color={C.muted}>because every power leaves 1 when divided by 5</Text>
        </Show>
        <Show from={at(scene, 3, 0.0)}>
          <Chain y={630} x0={260} gap={340} size={84} items={c25} label="+10" />
        </Show>
      </Show>
      {/* rung 125 */}
      <Show from={at(scene, 4, 0.0)}>
        <Parts y={270} x={100} size={64} parts={[['11^{5} = 161051 = 161 \\times 1000 \\;+', at(scene, 4, 0.1)], ['51', wf(scene, 4, 'fifty one')]]} />
        <Tag x={100} y={368} color={C.amber} size={48} start={at(scene, 4, 0.4)}>1000 is a multiple of 125</Tag>
        <Show from={at(scene, 5, 0.0)}>
          <Tag x={1180} y={368} color={C.amber} size={48} start={wf(scene, 5, 'adds')}>+50 per 5 powers</Tag>
        </Show>
        <Show from={at(scene, 6, 0.0)}>
          <Chain y={630} x0={260} gap={340} size={84} items={c125} label="+50" />
        </Show>
      </Show>
    </>
  );
};

const SolLcm: SceneComponent = ({ scene }) => {
  const lcmAt = wf(scene, 0, 'least common');
  return (
    <>
      <Box x={230} y={150} w={640} h={260} title="" color={C.violet} start={wf(scene, 0, 'even')}>
        <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 60, fontWeight: 900, color: C.violet }}>k is even</div>
        <div style={{ position: 'absolute', left: 36, top: 140, fontSize: 52, fontWeight: 800, color: C.muted }}>loop 2</div>
      </Box>
      <Box x={1050} y={150} w={640} h={260} title="" color={C.amber} start={wf(scene, 0, 'multiple')}>
        <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 52, fontWeight: 900, color: C.amber }}>multiple of 25</div>
        <div style={{ position: 'absolute', left: 36, top: 140, fontSize: 52, fontWeight: 800, color: C.muted }}>loop 25</div>
      </Box>
      <Parts y={460} size={92} parts={[['\\operatorname{lcm}(2,\\ 25) =', lcmAt], ['50', wf(scene, 0, 'fifty')]]} />
      <Show from={at(scene, 1, 0.1)}>
        <Card x={310} y={620} w={1300} style={{ background: C.violetSoft, border: `4px solid ${C.violet}`, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.violet }}>
          one part easy → split, then LCM
        </Card>
      </Show>
    </>
  );
};

// --- Traps

const TrapCard: React.FC<{ x: number; y: number; head: string; start: number; children: React.ReactNode; x_at?: number }> = ({ x, y, head, start, children, x_at }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 12);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 346, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: s, transform: `translateY(${(1 - s) * 20}px)`, boxSizing: 'border-box', padding: '16px 36px' }}>
      <div style={{ fontSize: 76, lineHeight: 1, fontWeight: 900, color: C.ink }}>{head}</div>
      <div style={{ position: 'absolute', left: 36, top: 100, right: 20 }}>{children}</div>
      {x_at !== undefined && <RedX x={700} y={14} start={x_at} size={92} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const worksTag = (start: number): React.CSSProperties => ({ position: 'absolute', left: 0, top: 100, fontSize: 52, fontWeight: 800, color: C.amber, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, l4, 10)) });
  const notSmall: React.CSSProperties = { position: 'absolute', left: 0, top: 86, whiteSpace: 'nowrap', opacity: ease(f, l4 + 6, 10) };
  return (
    <>
      <TrapCard x={100} y={120} head="10" start={at(scene, 0, 0)} x_at={wf(scene, 0, 'six hundred one')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="11^{10} = \ldots" size={60} />
          <Tiles tiles={spec('601', redFirst)} size={84} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 14 }}>one digit too soon</div>
      </TrapCard>
      <TrapCard x={1000} y={120} head="25" start={at(scene, 1, 0.0)} x_at={wf(scene, 2, 'two hundred')}>
        <div style={{ display: 'flex', gap: 40, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ color: GREEN, opacity: ease(f, wf(scene, 1, 'works'), 10) }}>125 ✓</span>
          <span style={{ color: C.muted, opacity: ease(f, wf(scene, 1, 'forgot'), 10) * (1 - ease(f, wf(scene, 2, 'but'), 10)) }}>8 ?</span>
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 2, 'odd'), 10), paddingTop: 76 }}>8: odd → remainder 3</div>
        <div style={{ position: 'absolute', left: 0, top: 138, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, wf(scene, 2, 'eleven'), 10) }}>
          <Tex tex="11^{25} = \ldots" size={56} />
          <Tiles tiles={spec('251', redFirst)} size={76} />
        </div>
      </TrapCard>
      <TrapCard x={100} y={482} head="100" start={l3} x_at={l4 + 20}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="11^{100} = \ldots" size={56} />
          <Tiles tiles={spec('001', green)} size={76} />
        </div>
        <div style={worksTag(l3 + 6)}>works</div>
        <div style={notSmall}>
          <Tex tex="100 = 2 \times 50" size={56} />
          <div style={{ fontSize: 48, fontWeight: 800, color: RED }}>not the smallest</div>
        </div>
      </TrapCard>
      <TrapCard x={1000} y={482} head="250" start={wf(scene, 3, 'two hundred')} x_at={l4 + 40}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="11^{250} = \ldots" size={56} />
          <Tiles tiles={spec('001', green)} size={76} />
        </div>
        <div style={worksTag(wf(scene, 3, 'which'))}>
          <Tex tex="250 = 2 \times 125" size={52} color={C.amber} />
        </div>
        <div style={notSmall}>
          <Tex tex="250 = 5 \times 50" size={56} />
          <div style={{ fontSize: 48, fontWeight: 800, color: RED }}>not the smallest</div>
        </div>
      </TrapCard>
    </>
  );
};

// --- Variant

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Card x={260} y={260} w={1400} style={{ textAlign: 'center', fontSize: 70, fontWeight: 800, lineHeight: 1.4, padding: '50px 60px', ...fadeUp(f, at(scene, 0, 0.1)) }}>
      Smallest positive <Tex tex="k" size={76} /> with <Tex tex="41^{k}" size={80} /> ending in{' '}
      <span style={{ display: 'inline-flex', verticalAlign: 'middle', marginLeft: 6 }}>
        <Tiles tiles={spec('001', green)} size={84} />
      </span>
      ?
    </Card>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={170} w={1100} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, 0) }}>
        Smallest positive <Tex tex="k" size={60} /> with <Tex tex="41^{k}" size={64} /> ending in{' '}
        <span style={{ display: 'inline-flex', verticalAlign: 'middle' }}>
          <Tiles tiles={spec('001', green)} size={72} />
        </span>
        ?
      </Card>
      <Countdown scene={scene} seconds={5} x={1470} y={480} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const two: Item[] = [
    { v: '41', n: 'k = 1', start: wf(scene, 2, 'forty one') },
    { v: '81', n: 'k = 2', start: wf(scene, 2, 'eighty one') },
    { v: '21', ghost: '1', n: 'k = 3', start: wf(scene, 2, 'twenty one') },
    { v: '61', n: 'k = 4', start: wf(scene, 2, 'sixty one') },
    { v: '01', ghost: '1', n: 'k = 5', start: wf(scene, 2, 'zero one'), greenAt: wf(scene, 2, 'zero one') },
  ];
  const three: Item[] = [
    { v: '041', n: 'k = 1', start: l(3) + 8 },
    { v: '681', n: 'k = 2', start: l(3) + 22 },
    { v: '921', n: 'k = 3', start: l(3) + 36 },
    { v: '761', n: 'k = 4', start: l(3) + 50 },
    { v: '201', n: 'k = 5', start: wf(scene, 3, 'two hundred one'), greenAt: wf(scene, 3, 'two hundred one') },
  ];
  const jumps: Item[] = [
    { v: '201', n: '1 × 5', start: wf(scene, 5, 'two hundred one') },
    { v: '401', n: '2 × 5', start: wf(scene, 5, 'four hundred one') },
    { v: '601', n: '3 × 5', start: wf(scene, 5, 'six hundred one') },
    { v: '801', n: '4 × 5', start: wf(scene, 5, 'eight hundred one') },
    { v: '001', ghost: '1', n: '?', n2: 'k = 25', n2Start: wf(scene, 6, 'twenty five'), start: wf(scene, 5, 'zero zero one'), greenAt: wf(scene, 5, 'zero zero one') },
  ];
  const s6 = pop(f, wf(scene, 6, 'twenty five'));
  const end = lineEnd(scene, 6);
  return (
    <>
      <Show from={0} to={l(3)}>
        <Line y={130} x={100}>
          <Tex tex="41^{k} = \ldots" size={84} />
          <Tiles tiles={[{ ch: '', ...violet(), dashed: true }, { ch: '', ...violet(), dashed: true }, { ch: '1', ...green() }]} size={100} />
        </Line>
      </Show>
      <Show from={l(1)} to={l(3)}>
        <Line y={270} x={100}>
          <Tex tex="41 = {\color{#f59f0a}40} + 1" size={76} />
        </Line>
      </Show>
      <Show from={0} to={l(3)}>
        <Tag x={1180} y={140} color={C.amber} size={52} start={wf(scene, 1, 'adds')}>+40 per power</Tag>
      </Show>
      <Show from={l(2)} to={l(3)}>
        <Chain y={540} x0={260} gap={340} size={84} items={two} label="+40" />
      </Show>
      <Show from={l(3)} to={l(5)}>
        <Chain y={540} x0={260} gap={340} size={84} items={three} />
      </Show>
      <Parts y={130} x={100} size={72} parts={[['41^{5} = 115856201', wf(scene, 3, 'two hundred one')]]} />
      <Show from={l(5)}>
        <Chain y={540} x0={260} gap={340} size={84} items={jumps} label="+200" />
      </Show>
      <Tag x={1180} y={120} color={C.amber} size={52} start={wf(scene, 4, 'adds')}>+200 per 5 powers</Tag>
      <Parts y={270} x={100} size={72} parts={[['5 \\times 5 =', wf(scene, 6, 'five steps')], ['25', wf(scene, 6, 'twenty five')]]} />
      {s6 > 0 && (
        <div style={{ position: 'absolute', left: 1180, top: 240, width: 640, height: 120, borderRadius: 40, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s6})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="k = 25" size={100} color="#fff" />
        </div>
      )}
      <Parts y={726} x={100} size={72} parts={[['41 = 5 \\times 8 + 1', wf(scene, 7, 'forty one')]]} />
      <Tag x={800} y={736} color={GREEN} size={52} start={wf(scene, 7, 'so every')}>every k works for 8</Tag>
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Box x={230} y={170} w={640} h={260} title="" color={C.violet} start={at(scene, 0, 0.1)}>
      <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 60, fontWeight: 900, color: C.violet }}>loop for 8</div>
      <div style={{ position: 'absolute', left: 36, top: 130, fontSize: 100, lineHeight: 1, fontWeight: 900 }}>2</div>
    </Box>
    <Box x={1050} y={170} w={640} h={260} title="" color={C.amber} start={wf(scene, 0, 'one hundred twenty five', 0, -6)}>
      <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 60, fontWeight: 900, color: C.amber }}>loop for 125</div>
      <div style={{ position: 'absolute', left: 36, top: 130, fontSize: 100, lineHeight: 1, fontWeight: 900 }}>25</div>
    </Box>
    <Show from={at(scene, 1, 0.05)}>
      <Line y={520}>
        <Tex tex="\text{loop for } 1000 = \operatorname{lcm}(2,\ 25) = 50" size={70} />
      </Line>
    </Show>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Which is the smallest k?'),
  'sol1-two': SolTwo,
  'sol1-three': SolThree,
  'sol1-answer': SolAnswer,
  'sol2-split': SolSplit,
  'sol2-125': Sol125,
  'sol2-lcm': SolLcm,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question as three empty tiles, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find the', <span style={{ color: C.red }}>First</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, fontFamily: NUNITO }}>
      <Tex tex="11^{?}" size={190} />
      <div style={{ display: 'flex', gap: 14 }}>
        {['0', '0', '1'].map((ch, i) => (
          <Tile key={i} ch={ch} size={190} color={GREEN} fill={GREEN_FILL} ring={GREEN} />
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
