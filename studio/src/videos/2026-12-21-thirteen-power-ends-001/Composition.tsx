import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-21-thirteen-power-ends-001';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- helpers ----------

/** Frame (scene-relative) where `sub` is spoken in line i: position in the caption, +k characters, +adj frames. */
const cue = (scene: Scene, i: number, sub: string, adj = 0, k = 0) => {
  const l = scene.lines[i];
  const idx = l.caption.indexOf(sub);
  if (idx < 0) throw new Error(`cue: "${sub}" not in line ${i}: ${l.caption}`);
  return l.from + Math.round(l.frames * (0.03 + 0.9 * ((idx + k) / l.caption.length))) + adj;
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
      <div style={{ position: 'absolute', right: '100%', marginRight: size * 0.12, top: size * 0.16, display: 'flex', gap: size * 0.05 }}>
        {[...ghost].map((g, i) => (
          <Tile key={i} ch={g} size={size * 0.66} color={C.muted} fill="transparent" ring={C.line} dashed strike />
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
const ghostGreen = (): Partial<TileSpec> => ({ color: GREEN, fill: 'transparent', ring: GREEN, dashed: true });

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

const OkMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 96 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- jump chain (the odometer) ----------

type Item = {
  v: string; // last digits shown
  ghost?: string; // dropped leading digit(s), greyed
  pre?: string; // amber note under the tiles, e.g. "31 − 25"
  n?: string; // exponent label, e.g. "n = 4"
  nStart?: number; // frame the n label appears (default: start)
  side?: string; // small grey side product
  start: number;
  greenAt?: number; // frame the tiles turn green
};

const Chain: React.FC<{ y: number; x0: number; gap: number; size: number; items: Item[]; label: string; sideSize?: number }> = ({ y, x0, gap, size, items, label, sideSize = 34 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const cx = x0 + i * gap;
        const o = ease(f, it.start, 8);
        if (o <= 0) return null;
        const isGreen = it.greenAt !== undefined && f >= it.greenAt;
        const tiles = spec(it.v, () => (isGreen ? green() : {}));
        const nS = it.nStart ?? it.start;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - 200, width: 400, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
              <Tiles tiles={tiles} size={size} ghost={it.ghost} />
            </div>
            {it.pre && (
              <div style={{ position: 'absolute', left: cx - 200, width: 400, top: y + size + 6, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.amber, opacity: o }}>{it.pre}</div>
            )}
            {it.n && (
              <div style={{ position: 'absolute', left: cx - 200, width: 400, top: y + size + (it.pre ? 50 : 20), textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, nS, 8) }}>{it.n}</div>
            )}
            {it.side && (
              <div style={{ position: 'absolute', left: cx - 200, width: 400, top: y + size + 74, textAlign: 'center', fontSize: sideSize, fontWeight: 700, color: C.muted, opacity: o }}>{it.side.split('|').map((t, k) => <div key={k}>{t}</div>)}</div>
            )}
            {i > 0 && <Jump x0={x0 + (i - 1) * gap} x1={cx} y={y - 14} start={it.start} label={label} />}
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
  // arrow head at the end, pointing along (control -> end)
  const dx = x1 - mx;
  const dy = y - cy;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const hx = x1;
  const hy = y;
  const head = `${hx},${hy} ${hx - ux * 26 - uy * 14},${hy - uy * 26 + ux * 14} ${hx - ux * 26 + uy * 14},${hy - uy * 26 - ux * 14}`;
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
        <path d={`M ${x0} ${y} Q ${mx} ${cy} ${x1 - ux * 22} ${y - uy * 22}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
        {p > 0.85 && <polygon points={head} fill={color} />}
      </svg>
      <div style={{ position: 'absolute', left: mx - 120, width: 240, top: y - 60 - 62 - 24, textAlign: 'center', opacity: p }}>
        <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 44, fontWeight: 900 }}>{label}</span>
      </div>
    </>
  );
};

// ---------- choice chips ----------

const CH = ['20', '25', '50', '100', '200'];
const ChipRow: React.FC<{ x: number; y: number; starts?: number[]; hl?: (i: number, f: number) => 'hl' | 'ok' | undefined; skip?: number[] }> = ({ x, y, starts, hl, skip = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        if (skip.includes(i)) return null;
        const st = starts ? starts[i] : 0;
        const m = hl?.(i, f);
        const bg = m === 'ok' ? GREEN : m === 'hl' ? C.violetSoft : C.card;
        const col = m === 'ok' ? '#fff' : C.ink;
        return (
          <div
            key={i}
            style={{ ...fadeUp(f, st, 10), background: bg, color: col, border: `4px solid ${m === 'hl' ? C.violet : m === 'ok' ? GREEN : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}
          >
            <span style={{ color: m === 'ok' ? '#fff' : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QuestionCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number, number] }> = ({ x, y, w, size = 52, marks = [0, 0, 0] }) => (
  <Card x={x} y={y} w={w} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.5 }}>
    Find the <Mark on={marks[0]}>smallest positive whole number <Tex tex="n" size={size + 2} /></Mark> such that <Tex tex="13^{n}" size={size + 4} />{' '}
    <Mark on={marks[1]}>leaves remainder <Tex tex="1" size={size + 2} /> when divided by <Tex tex="1000" size={size + 2} /></Mark>.
  </Card>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gAt = cue(scene, 0, 'one');
  const rAt = cue(scene, 0, 'So close');
  const wob = f > rAt && f < rAt + 20 ? Math.sin((f - rAt) * 1.4) * 8 : 0;
  const isG = f >= gAt;
  const isR = f >= rAt;
  const tiles: TileSpec[] = [
    { ch: '8', ...(isR ? red() : {}) },
    { ch: '0', ...(isG ? green() : {}) },
    { ch: '1', ...(isG ? green() : {}) },
  ];
  return (
    <>
      <Line y={560}>
        <Tex tex="13^{20} = \ldots" size={120} />
        <div style={{ display: 'flex', gap: 14 }}>
          {tiles.map((t, i) => (
            <div key={i} style={{ transform: i === 0 ? `translateX(${wob}px)` : undefined }}>
              <Tile {...t} size={180} />
            </div>
          ))}
        </div>
      </Line>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [cue(scene, 3, 'twenty,'), cue(scene, 3, 'twenty-five'), cue(scene, 3, 'fifty'), cue(scene, 3, 'one hundred'), cue(scene, 3, 'two hundred')];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, ...fadeUp(f, 4), background: C.violetSoft, color: C.violet, borderRadius: 999, padding: '6px 28px', fontSize: 40, fontWeight: 800 }}>AMC 10-style · Number Theory</div>
      <Show from={0}>
        <QuestionCard x={100} y={240} w={1720} marks={[at(scene, 1, 0.4), at(scene, 2, 0.35), 0]} />
      </Show>
      <ChipRow
        x={100}
        y={560}
        starts={starts.map((s) => s - 4)}
        hl={(i, ff) => (ff >= starts[i] && ff < (i < 4 ? starts[i + 1] : starts[i] + 40) ? 'hl' : undefined)}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = cue(scene, 0, 'means');
  const o1 = 1 - ease(f, m, 10);
  const o2 = ease(f, m + 4, 12);
  const un = ease(f, cue(scene, 1, 'FIRST'), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', opacity: o1 * ease(f, 0, 10) }}>
        <Tex tex="13^{n} \div 1000 \;\to\; \text{remainder } 1" size={84} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: o2 }}>
        <div style={{ fontSize: 52, fontWeight: 800, color: C.muted, marginBottom: 14 }}>last three digits</div>
        <Line y={90} style={{ position: 'relative' }}>
          <Tex tex="13^{n} = \ldots" size={110} />
          <Tiles tiles={spec('001', green)} size={150} />
        </Line>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 570, textAlign: 'center', fontSize: 80, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0), 12) }}>
        the{' '}
        <span style={{ position: 'relative', color: C.violet }}>
          FIRST
          <span style={{ position: 'absolute', left: 0, bottom: -6, height: 10, borderRadius: 5, background: C.violet, width: `${un * 100}%` }} />
        </span>{' '}
        <Tex tex="n" size={86} /> that works
      </div>
    </>
  );
};

const makePause = (title: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionCard x={100} y={150} w={1000} size={44} />
      <ChipRow x={100} y={520} />
      <Text x={100} y={680} w={1000} size={44} weight={800} color={C.muted} style={fadeUp(f, 8)}>{title}</Text>
      <Countdown scene={scene} seconds={5} x={1470} y={480} tick={TICK} />
    </>
  );
};

// --- Solution 1

const SolDigit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 430;
  const cy = 500;
  const R = 200;
  const digs = ['3', '9', '7', '1'];
  const prod = ['13^{1} = 1{\\color{#0cc281}3}', '13^{2} = 16{\\color{#0cc281}9}', '13^{3} = 219{\\color{#0cc281}7}', '13^{4} = 2856{\\color{#0cc281}1}'];
  const starts = [cue(scene, 1, 'three,'), cue(scene, 1, 'nine'), cue(scene, 1, 'seven'), cue(scene, 1, 'one.', 0, 0)];
  const ang = [-90, 0, 90, 180].map((d) => (d * Math.PI) / 180);
  const pos = ang.map((a) => [cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  const nodeR = 66;
  const loopAt = at(scene, 2, 0);
  const oneAt = cue(scene, 2, 'multiple');
  // arcs i -> i+1 (clockwise), last one 3 -> back
  const arc = (a0: number, a1: number, p: number, color: string) => {
    const d = (nodeR + 12) / R;
    const s = a0 + d;
    const e = a1 - d;
    const x0 = cx + R * Math.cos(s);
    const y0 = cy + R * Math.sin(s);
    const x1 = cx + R * Math.cos(e);
    const y1 = cy + R * Math.sin(e);
    const tx = -Math.sin(e);
    const ty = Math.cos(e);
    const nx = Math.cos(e);
    const ny = Math.sin(e);
    const head = `${x1 + tx * 24},${y1 + ty * 24} ${x1 - tx * 6 + nx * 16},${y1 - ty * 6 + ny * 16} ${x1 - tx * 6 - nx * 16},${y1 - ty * 6 - ny * 16}`;
    return (
      <g opacity={p > 0 ? 1 : 0}>
        <path d={`M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
        {p > 0.9 && <polygon points={head} fill={color} />}
      </g>
    );
  };
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {[0, 1, 2].map((i) => arc(ang[i], ang[i + 1], ease(f, starts[i + 1] - 6, 12), C.violet))}
        {arc(ang[3], ang[0] + Math.PI * 2, ease(f, loopAt + 10, 14), C.amber)}
      </svg>
      {pos.map(([px, py], i) => {
        const p = i === 0 ? ease(f, 6, 10) : ease(f, starts[i] - 4, 8);
        const isOne = i === 3 && f >= oneAt;
        return (
          <div key={i} style={{ position: 'absolute', left: px - nodeR, top: py - nodeR, width: nodeR * 2, height: nodeR * 2, borderRadius: '50%', background: isOne ? GREEN : C.card, color: isOne ? '#fff' : C.ink, border: `5px solid ${isOne ? GREEN : C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 86, fontWeight: 900, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>
            {digs[i]}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: cx - 130, width: 260, top: cy - 50, textAlign: 'center', fontSize: 42, fontWeight: 800, color: C.muted, opacity: ease(f, 6, 10) * (1 - ease(f, starts[0] - 8, 8)) }}>last digit</div>
      <div style={{ position: 'absolute', left: cx - 130, width: 260, top: cy - 36, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.amber, opacity: ease(f, loopAt + 16, 12) }}>repeats</div>
      {prod.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 900, top: 190 + i * 118, ...fadeUp(f, starts[i] - 2, 10) }}>
          <Card x={0} y={0} w={760} style={{ position: 'relative', padding: '8px 34px' }}>
            <Tex tex={t} size={72} />
          </Card>
        </div>
      ))}
      <Tag x={900} y={690} color={GREEN} size={56} start={oneAt}>
        <Tex tex="n = 4,\ 8,\ 12,\ \ldots" size={60} color="#fff" />
      </Tag>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = (s: string, adj = 0) => cue(scene, 4, s, adj);
  const items: Item[] = [
    { v: '61', n: 'n = 4', start: at(scene, 0, 0.4) },
    { v: '21', ghost: '1', n: 'n = 8', start: L4('twenty-one') },
    { v: '81', n: 'n = 12', start: L4('eighty-one') },
    { v: '41', ghost: '1', n: 'n = 16', start: L4('forty-one') },
    { v: '01', ghost: '1', n: 'n = 20', start: L4('zero one', 6), greenAt: L4('zero one', 6) },
  ];
  return (
    <>
      <Show from={at(scene, 0, 0.1)}>
        <Line y={150} x={100}>
          <Tex tex="13^{4} = 285" size={84} />
          <Tiles tiles={spec('61', violet)} size={96} />
        </Line>
      </Show>
      <Show from={at(scene, 1, 0.15)}>
        <Line y={290} x={100}>
          <Tex tex="\times 61 = \times {\color{#f59f0a}60} + \times 1" size={72} />
        </Line>
      </Show>
      <Show from={at(scene, 2, 0.25)}>
        <Line y={395} x={100}>
          <Tex tex="21 \times 60 = 12{\color{#0cc281}60}" size={68} />
          <span style={{ fontSize: 42, fontWeight: 700, color: C.muted }}>ends in 60</span>
        </Line>
      </Show>
      <Tag x={1180} y={150} color={C.amber} start={at(scene, 3, 0.45)}>each jump: +60</Tag>
      <Chain y={668} x0={260} gap={340} size={92} items={items} label="+60" />
      <Show from={at(scene, 5, 0.3)}>
        <Card x={1100} y={250} w={720} h={200} style={{ padding: '20px 34px' }}>
          <Tex tex="5 \text{ jumps} \times 4 = 20" size={64} />
          <div style={{ fontSize: 38, fontWeight: 800, color: GREEN, marginTop: 14, whiteSpace: 'nowrap' }}>…01 when n is a multiple of 20</div>
        </Card>
      </Show>
    </>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1End = at(scene, 3, 0) - 6;
  const c1: Item[] = [
    { v: '561', n: 'n = 4', start: at(scene, 0, 0.55) },
    { v: '721', n: 'n = 8', side: '561 × 561|= 314721', start: cue(scene, 1, 'seven hundred') },
    { v: '481', n: 'n = 12', side: '721 × 561|= 404481', start: cue(scene, 1, 'four hundred') },
    { v: '841', n: 'n = 16', side: '481 × 561|= 269841', start: cue(scene, 2, 'eight hundred forty') },
    { v: '801', n: 'n = 20', side: '841 × 561|= 471801', start: cue(scene, 2, 'finally'), greenAt: 100000 },
  ];
  const L7 = (s: string, adj = 0) => cue(scene, 7, s, adj);
  const c2: Item[] = [
    { v: '801', n: 'n = 20', start: at(scene, 6, 0.1) },
    { v: '601', ghost: '1', n: 'n = 40', start: L7('six hundred') },
    { v: '401', ghost: '1', n: 'n = 60', start: L7('four hundred') },
    { v: '201', ghost: '1', n: 'n = 80', start: L7('two hundred') },
    { v: '001', ghost: '1', n: 'n = 100', nStart: at(scene, 8, 0.05), start: L7('zero zero one', 8), greenAt: L7('zero zero one', 8) },
  ];
  const t801 = spec('801', (i) => (i === 0 ? red() : {}));
  return (
    <>
      <Show from={at(scene, 0, 0.1)} to={p1End}>
        <Line y={150} x={100}>
          <Tex tex="13^{4} = 28" size={84} />
          <Tiles tiles={spec('561', violet)} size={96} />
        </Line>
        <Tag x={1180} y={160} color={C.violet} start={at(scene, 0, 0.6)}>each jump: ×561</Tag>
        <Chain y={460} x0={260} gap={340} size={100} items={c1} label="×561" />
      </Show>
      <Show from={at(scene, 3, 0.35)}>
        <Line y={150} x={100}>
          <Tex tex="13^{20} = \ldots" size={80} />
          <Tiles tiles={t801} size={96} />
        </Line>
      </Show>
      <Show from={at(scene, 4, 0.3)}>
        <Line y={290} x={100}>
          <Tex tex="801 = {\color{#f59f0a}800} + 1" size={72} />
        </Line>
      </Show>
      <Show from={at(scene, 5, 0.3)}>
        <Line y={395} x={100}>
          <Tex tex="21 \times 800 = 16{\color{#0cc281}800}" size={68} />
          <span style={{ fontSize: 42, fontWeight: 700, color: C.muted }}>ends in 800</span>
        </Line>
      </Show>
      <Tag x={1180} y={150} color={C.amber} start={at(scene, 6, 0.5)}>each jump: +800</Tag>
      <Show from={at(scene, 6, 0)}>
        <Chain y={668} x0={260} gap={340} size={92} items={c2} label="+800" />
      </Show>
      <Show from={at(scene, 8, 0.1)}>
        <Card x={1130} y={260} w={690} h={150} style={{ padding: '20px 34px' }}>
          <Tex tex="5 \times 20 = 100" size={72} />
        </Card>
      </Show>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = cue(scene, 0, 'one hundred');
  const d = cue(scene, 0, 'D!', 0);
  const end = at(scene, 0, 0.9);
  const s = pop(f, a);
  return (
    <>
      <ChipRow x={100} y={620} hl={(i, ff) => (i === 3 && ff >= end ? 'ok' : undefined)} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 560, top: 230, width: 800, height: 200, borderRadius: 40, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="n = 100" size={130} color="#fff" />
          <span style={{ opacity: ease(f, d, 6), fontSize: 100 }}>(D)</span>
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
  const a1 = at(scene, 1, 0.1);
  const arrow = ease(f, at(scene, 1, 0.3), 14);
  return (
    <>
      <Show from={4}>
        <Line y={130}>
          <Tex tex="1000 = 8 \times 125" size={78} />
        </Line>
      </Show>
      <Box x={230} y={390} w={640} h={420} title="8" color={C.violet} start={at(scene, 0, 0.5)}>
        <div style={{ position: 'absolute', left: 36, top: 115, fontSize: 38, fontWeight: 700, color: C.muted, opacity: ease(f, at(scene, 2, 0), 8) }}>remainders when divided by 8</div>
        <div style={{ position: 'absolute', left: 36, top: 165, opacity: ease(f, cue(scene, 2, 'Thirteen leaves'), 10) }}>
          <Tex tex="13 \to 5" size={64} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 240, opacity: ease(f, cue(scene, 2, 'five times five'), 10) }}>
          <Tex tex="5 \times 5 = 25 \to 1" size={64} />
        </div>
        <div style={{ position: 'absolute', left: 36, top: 330, opacity: ease(f, at(scene, 3, 0.3), 10), fontSize: 50, fontWeight: 900, color: GREEN, whiteSpace: 'nowrap' }}>
          n even · loop 2
        </div>
      </Box>
      <Box x={1050} y={390} w={640} h={420} title="125" color={C.amber} start={at(scene, 0, 0.75)} />
      {arrow > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 255, textAlign: 'center', opacity: ease(f, a1, 10) }}>
            <Tex tex="13^{n} - 1" size={84} />
          </div>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            {[
              [800, 365, 550, 385],
              [1120, 365, 1370, 385],
            ].map(([x0, y0, x1, y1], i) => {
              const ex = x0 + (x1 - x0) * arrow;
              const ey = y0 + (y1 - y0) * arrow;
              return <line key={i} x1={x0} y1={y0} x2={ex} y2={ey} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;
            })}
          </svg>
          <div style={{ position: 'absolute', left: 1230, top: 275, opacity: ease(f, at(scene, 1, 0.55), 10), fontSize: 44, fontWeight: 800, color: GREEN }}>no common factor</div>
        </>
      )}
    </>
  );
};

const Sol125: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, s: string, adj = 0) => cue(scene, i, s, adj);
  const ladder = [
    { t: '5', note: 'loop 4', at: at(scene, 1, 0.9) },
    { t: '25', note: 'loop 20', at: at(scene, 4, 0.75) },
    { t: '125', note: 'loop 100', at: at(scene, 6, 0.8) },
  ];
  const c25: Item[] = [
    { v: '11', n: 'n = 4', start: at(scene, 4, 0.0) },
    { v: '21', n: 'n = 8', start: L(4, 'twenty-one') },
    { v: '6', pre: '31 − 25', n: 'n = 12', start: L(4, 'six,') },
    { v: '16', n: 'n = 16', start: L(4, 'sixteen') },
    { v: '1', pre: '26 − 25', n: 'n = 20', start: L(4, 'one. Five', 0), greenAt: L(4, 'one. Five') },
  ];
  const c125: Item[] = [
    { v: '51', n: 'n = 20', start: at(scene, 6, 0.0) },
    { v: '101', n: 'n = 40', start: L(6, 'one hundred one') },
    { v: '26', pre: '151 − 125', n: 'n = 60', start: L(6, 'twenty-six') },
    { v: '76', n: 'n = 80', start: L(6, 'seventy-six') },
    { v: '1', pre: '126 − 125', n: 'n = 100', start: L(6, 'one. A loop'), greenAt: L(6, 'one. A loop') },
  ];
  const rungAt = [at(scene, 0, 0.45), at(scene, 0, 0.6), at(scene, 0, 0.75)];
  const rem = ['3', '4', '2', '1'];
  const remAt = [L(1, 'three'), L(1, 'four'), L(1, 'two'), L(1, 'one')];
  return (
    <>
      {/* ladder strip */}
      {ladder.map((r, i) => {
        const o = ease(f, rungAt[i], 10);
        const done = f >= r.at;
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 380, top: 130, width: 350, height: 100, opacity: o, background: done ? GREEN_FILL : C.card, border: `4px solid ${done ? GREEN : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span>÷ {r.t}</span>
            {done && <span style={{ fontSize: 38, color: GREEN }}>{r.note}</span>}
          </div>
        );
      })}
      <Show from={at(scene, 0, 0.1)} to={at(scene, 1, 0)}>
        <Line y={330}>
          <Tex tex="125 = 5 \times 5 \times 5" size={96} />
        </Line>
        <Text x={960} y={480} w={1200} size={50} weight={700} color={C.muted} align="center">add one five at a time</Text>
      </Show>
      {/* rung 5 */}
      <Show from={at(scene, 1, 0.0)} to={at(scene, 2, 0.0)}>
        <Text x={100} y={290} w={1000} size={46} weight={800} color={C.muted}>remainders when divided by 5</Text>
        {rem.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 260 + i * 260, top: 400, opacity: ease(f, remAt[i] - 2, 8), textAlign: 'center', width: 160 }}>
            <Tiles tiles={spec(r, i === 3 ? green : undefined)} size={130} />
            <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 14, textAlign: 'center' }}>n = {i + 1}</div>
          </div>
        ))}
        <Tag x={1400} y={440} color={C.amber} start={L(1, 'loop')}>loop 4</Tag>
      </Show>
      {/* rung 25 */}
      <Show from={at(scene, 2, 0.0)} to={at(scene, 5, 0.0)}>
        <Line y={270} x={100}>
          <Tex tex="13^{4} = 28561 \to 11" size={76} />
        </Line>
        <Line y={365} x={100} style={{ opacity: ease(f, L(2, 'That'), 8) }}>
          <Tex tex="11 = 10 + 1" size={76} />
        </Line>
        <Tag x={1100} y={390} color={C.amber} start={at(scene, 3, 0.1)}>+10 per jump</Tag>
        <Show from={at(scene, 3, 0.45)}>
          <Card x={1000} y={250} w={820} style={{ padding: '10px 30px', fontSize: 40, fontWeight: 700, lineHeight: 1.3 }}>
            …because our numbers leave 1 when divided by 5
          </Card>
        </Show>
        <Chain y={650} x0={260} gap={340} size={84} items={c25} label="+10" />
      </Show>
      {/* rung 125 */}
      <Show from={at(scene, 5, 0.0)}>
        <Line y={270} x={100}>
          <Tex tex="801 \div 125 \to \text{remainder } 51" size={72} />
        </Line>
        <Line y={365} x={100} style={{ opacity: ease(f, at(scene, 5, 0.3), 8) }}>
          <Tex tex="801 = 6 \times 125 + 51" size={56} color={C.muted} />
        </Line>
        <Tag x={1100} y={390} color={C.amber} start={L(5, 'Each jump')}>+50 per jump</Tag>
        <Show from={at(scene, 6, 0.0)}>
          <Chain y={650} x0={260} gap={340} size={84} items={c125} label="+50" />
        </Show>
      </Show>
    </>
  );
};

const SolLcm: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lcmAt = cue(scene, 0, 'least common');
  return (
    <>
      <Box x={230} y={150} w={640} h={260} title="" color={C.violet} start={at(scene, 0, 0.1)}>
        <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 60, fontWeight: 900, color: C.violet }}>n is even</div>
        <div style={{ position: 'absolute', left: 36, top: 140, fontSize: 52, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 0, 0.1), 8) }}>loop 2</div>
      </Box>
      <Box x={1050} y={150} w={640} h={260} title="" color={C.amber} start={cue(scene, 0, 'multiple')}>
        <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 52, fontWeight: 900, color: C.amber }}>n is a multiple of 100</div>
        <div style={{ position: 'absolute', left: 36, top: 140, fontSize: 52, fontWeight: 800, color: C.muted }}>loop 100</div>
      </Box>
      <Show from={lcmAt}>
        <Line y={460}>
          <Tex tex="\operatorname{lcm}(2,\ 100) = 100" size={92} />
        </Line>
      </Show>
      <Show from={at(scene, 1, 0.1)}>
        <Card x={310} y={620} w={1300} style={{ background: C.violetSoft, border: `4px solid ${C.violet}`, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.violet }}>
          one part easy → split, then LCM
        </Card>
      </Show>
    </>
  );
};

// --- Traps

const TrapCard: React.FC<{ x: number; y: number; head: string; start: number; children: React.ReactNode; x_at?: number; ok_at?: number; faded?: number }> = ({ x, y, head, start, children, x_at, ok_at, faded }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 12);
  if (s <= 0) return null;
  const dim = faded !== undefined ? 1 - 0.45 * ease(f, faded, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 340, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: s * dim, transform: `translateY(${(1 - s) * 20}px)`, boxSizing: 'border-box', padding: '16px 36px' }}>
      <div style={{ fontSize: 80, fontWeight: 900, color: C.ink }}>{head}</div>
      <div style={{ position: 'absolute', left: 36, top: 112, right: 20 }}>{children}</div>
      {ok_at !== undefined && <OkMark x={700} y={14} start={ok_at} size={92} />}
      {x_at !== undefined && <RedX x={700} y={14} start={x_at} size={92} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = (s: string, i: number, hi: number) => spec(s, (k) => (k === hi ? red() : {}));
  const strike = ease(f, at(scene, 5, 0.25), 14);
  return (
    <>
      <TrapCard x={100} y={130} head="20" start={at(scene, 0, 0)} x_at={at(scene, 0, 0.85)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="13^{20} = \ldots" size={60} />
          <Tiles tiles={spec('801', (i) => (i === 0 ? red() : {}))} size={84} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 14 }}>one digit too soon</div>
      </TrapCard>
      <TrapCard x={1000} y={130} head="25" start={at(scene, 1, 0.0)} x_at={cue(scene, 2, 'six hundred')}>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 1, 0.15), 10) }}>not a multiple of 4</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 14, opacity: ease(f, at(scene, 2, 0.0), 10) }}>
          <Tex tex="13^{25} = \ldots" size={60} />
          <Tiles tiles={d('693', 0, 2)} size={84} />
        </div>
      </TrapCard>
      <TrapCard x={100} y={480} head="50" start={at(scene, 1, 0.1)} x_at={cue(scene, 3, 'two hundred')}>
        <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 1, 0.3), 10) }}>not a multiple of 4</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 14, opacity: ease(f, at(scene, 3, 0.0), 10) }}>
          <Tex tex="13^{50} = \ldots" size={60} />
          <Tiles tiles={d('249', 0, 2)} size={84} />
        </div>
      </TrapCard>
      <TrapCard x={1000} y={480} head="200" start={at(scene, 4, 0.0)} ok_at={at(scene, 4, 0.2)} x_at={at(scene, 5, 0.5)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="13^{200} = \ldots" size={60} />
          <Tiles tiles={spec('001', green)} size={84} />
        </div>
        <div style={{ fontSize: 42, fontWeight: 800, color: GREEN, marginTop: 12, opacity: ease(f, cue(scene, 4, 'multiplying'), 10) * (1 - ease(f, at(scene, 5, 0.1), 10)) }}>works: 2 × 100</div>
        <div style={{ position: 'absolute', left: 0, top: 150, fontSize: 44, fontWeight: 800, color: RED, opacity: strike, whiteSpace: 'nowrap' }}>
          <Tex tex="\operatorname{lcm}(2, 100) = 100 < 200" size={48} color={RED} />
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
      Smallest positive <Tex tex="n" size={76} /> with <Tex tex="11^{n}" size={80} /> ending in{' '}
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
      <Card x={100} y={170} w={1000} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, 0) }}>
        Smallest positive <Tex tex="n" size={60} /> with <Tex tex="11^{n}" size={64} /> ending in{' '}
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
  const L = (i: number, s: string, adj = 0) => cue(scene, i, s, adj);
  const p0 = ['11^{1} = 1{\\color{#0cc281}1}', '11^{2} = 12{\\color{#0cc281}1}', '11^{3} = 133{\\color{#0cc281}1}'];
  const p0At = [at(scene, 0, 0.25), at(scene, 0, 0.5), at(scene, 0, 0.7)];
  const c: Item[] = [
    { v: '601', n: 'n = 10', start: at(scene, 4, 0.8) },
    { v: '201', ghost: '1', n: 'n = 20', start: L(6, 'two hundred') },
    { v: '801', n: 'n = 30', start: L(6, 'eight hundred') },
    { v: '401', ghost: '1', n: 'n = 40', start: L(6, 'four hundred') },
    { v: '001', ghost: '1', n: 'n = 50', start: L(6, 'zero zero one', 8), greenAt: L(6, 'zero zero one', 8) },
  ];
  const s7 = pop(f, at(scene, 7, 0.05));
  const end = at(scene, 7, 0.9);
  return (
    <>
      {/* part A: last digit, then last two digits */}
      <Show from={0} to={at(scene, 3, 0)}>
        {p0.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 590, top: 150, opacity: ease(f, p0At[i], 10) }}>
            <Card x={0} y={0} w={560} style={{ position: 'relative', padding: '10px 30px' }}>
              <Tex tex={t} size={66} />
            </Card>
          </div>
        ))}
        <Line y={330} x={100} gap={22} style={{ opacity: ease(f, at(scene, 1, 0.1), 10) }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>last two digits</span>
          {['11', '21', '31', '…'].map((v, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 22, opacity: ease(f, L(1, i === 0 ? 'eleven,' : i === 1 ? 'twenty-one' : i === 2 ? 'thirty-one' : 'so on'), 8) }}>
              {i > 0 && <span style={{ fontSize: 40, fontWeight: 900, color: C.violet }}>+10</span>}
              {v === '…' ? <span style={{ fontSize: 80, fontWeight: 900 }}>…</span> : <Tiles tiles={spec(v)} size={90} />}
            </span>
          ))}
        </Line>
        <Line y={500} x={100} style={{ opacity: ease(f, at(scene, 2, 0.1), 10) }}>
          <Tex tex="11^{10} = \ldots 01" size={84} />
        </Line>
      </Show>
      <Show from={at(scene, 3, 0.2)}>
        <Line y={150} x={100}>
          <Tex tex="11^{5} = 161051" size={76} />
        </Line>
      </Show>
      <Show from={at(scene, 4, 0.1)}>
        <Line y={270} x={100}>
          <Tex tex="051 \times 051 = 2601" size={72} />
        </Line>
        <Line y={390} x={100} style={{ opacity: ease(f, at(scene, 4, 0.55), 10) }}>
          <Tex tex="11^{10} = \ldots 601" size={72} />
        </Line>
      </Show>
      <Tag x={1180} y={150} color={C.amber} start={at(scene, 5, 0.3)}>+600 per 10 powers</Tag>
      <Show from={at(scene, 4, 0.7)}>
        <Chain y={668} x0={260} gap={340} size={92} items={c} label="+600" />
      </Show>
      {s7 > 0 && (
        <div style={{ position: 'absolute', left: 1180, top: 245, width: 640, height: 160, borderRadius: 40, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s7})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="n = 50" size={120} color="#fff" />
        </div>
      )}
      <div style={{ position: 'absolute', left: 1180, top: 420, width: 640, textAlign: 'center', fontSize: 46, fontWeight: 800, color: GREEN, opacity: ease(f, cue(scene, 7, 'fifty is even'), 10) }}>50 is even ✓</div>
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={230} y={170} w={640} h={260} title="" color={C.violet} start={at(scene, 0, 0.1)}>
        <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 60, fontWeight: 900, color: C.violet }}>loop for 8</div>
        <div style={{ position: 'absolute', left: 36, top: 130, fontSize: 100, fontWeight: 900 }}>2</div>
      </Box>
      <Box x={1050} y={170} w={640} h={260} title="" color={C.amber} start={cue(scene, 0, 'one hundred twenty-five', -6)}>
        <div style={{ position: 'absolute', left: 36, top: 40, fontSize: 60, fontWeight: 900, color: C.amber }}>loop for 125</div>
        <div style={{ position: 'absolute', left: 36, top: 130, fontSize: 100, fontWeight: 900 }}>100</div>
      </Box>
      <Show from={at(scene, 1, 0.05)}>
        <Line y={520}>
          <Tex tex="\text{loop for } 1000 = \operatorname{lcm}(2,\ 100) = 100" size={70} />
        </Line>
      </Show>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Smallest n: 13ⁿ leaves remainder 1 ÷ 1000'),
  'sol1-digit': SolDigit,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 801 near-miss and the 001 target, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Stuck at', <span style={{ color: C.red }}>801?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, fontFamily: NUNITO }}>
      <div style={{ display: 'flex', gap: 14 }}>
        {['?', '0', '1'].map((ch, i) => (
          <Tile key={i} ch={ch} size={120} color={GREEN} fill="transparent" ring={GREEN} dashed o={0.75} />
        ))}
      </div>
      <Tex tex="13^{20} = \ldots" size={84} />
      <div style={{ display: 'flex', gap: 14 }}>
        <Tile ch="8" size={190} color={RED} fill={RED_FILL} ring={RED} />
        <Tile ch="0" size={190} />
        <Tile ch="1" size={190} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
