import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-rise-with-a-five';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Kind = 'empty' | 'slot' | 'n' | 'five' | 'low' | 'high' | 'bad';
const FILL: Record<Kind, { bg: string; fg: string; bd: string; dash?: boolean }> = {
  empty: { bg: C.card, fg: C.muted, bd: C.line },
  slot: { bg: 'transparent', fg: C.muted, bd: C.muted, dash: true },
  n: { bg: C.card, fg: C.ink, bd: C.line },
  five: { bg: C.amber, fg: '#fff', bd: C.amber },
  low: { bg: C.primary, fg: '#fff', bd: C.primary },
  high: { bg: C.violet, fg: '#fff', bd: C.violet },
  bad: { bg: C.red, fg: '#fff', bd: C.red },
};

const Tile: React.FC<{ v?: string | number; k?: Kind; s?: number; style?: React.CSSProperties }> = ({ v, k = 'n', s = 110, style }) => {
  const c = FILL[k];
  const label = v ?? (k === 'empty' ? '?' : '');
  return (
    <div style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: c.bg, color: c.fg, border: `${Math.max(4, s * 0.045)}px ${c.dash ? 'dashed' : 'solid'} ${c.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.58, fontWeight: 900, boxShadow: c.dash ? 'none' : '0 4px 14px rgba(30,40,80,0.08)', flex: 'none', ...style }}>
      {label}
    </div>
  );
};

type Item = { v?: string | number; k?: Kind };
/** A row of tiles, each fading in `step` frames after the one before. */
const TRow: React.FC<{ x: number; y: number; items: Item[]; s?: number; gap?: number; start?: number; step?: number; style?: React.CSSProperties }> = ({ x, y, items, s = 110, gap = 18, start = 0, step = 4, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...style }}>
      {items.map((it, i) => <Tile key={i} v={it.v} k={it.k} s={s} style={fadeUp(f, start + i * step, 10)} />)}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 46, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, ...fadeUp(f, start) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 44, fontWeight: 800, color: C.red, ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.red} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      {children}
    </div>
  );
};

const SET5: Item[] = [{ v: 5, k: 'five' }, { k: 'slot' }, { k: 'slot' }, { k: 'slot' }, { k: 'slot' }];
const REST = [1, 2, 3, 4, 6, 7, 8, 9];

const makePause = (lead: React.ReactNode, tiles: Item[]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 200, width: 1000, background: C.card, borderRadius: 32, padding: '40px 44px', fontSize: 50, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        {lead}
      </div>
      <TRow x={110} y={560} items={tiles} s={120} gap={20} start={14} />
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 14) * 10;
  return (
    <>
      {range(5).map((i) => (
        <Tile key={i} k="empty" s={150} style={{ position: 'absolute', left: 380 + i * 220, top: 640 - i * 90, ...fadeUp(f, 4 + i * 6, 12) }} />
      ))}
      <Tile v={5} k="five" s={140} style={{ position: 'absolute', left: 935, top: 150 + bob, ...fadeUp(f, at(scene, 0, 0.55), 12) }} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TRow x={100} y={160} items={range(5).map(() => ({ k: 'empty' as Kind }))} s={84} gap={16} start={0} step={0} />
      <div style={{ position: 'absolute', left: 100, top: 290, width: 1560, minHeight: 300, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '40px 52px', fontSize: 52, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        How many five-digit numbers have each digit larger than the digit to its left, and <Mark on={at(scene, 3, 0.55)}>contain the digit 5</Mark>?
      </div>
      <Choices x={100} y={680} items={['56', '70', '84', '126', '210']} start={(i) => at(scene, 4, 0.1 + i * 0.13)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (y: number, items: Item[], s0: number) => <TRow x={100} y={y} items={items} s={110} gap={20} start={s0} />;
  return (
    <>
      {row(170, [{ v: 1 }, { v: 3 }, { v: 5, k: 'five' }, { v: 6 }, { v: 8 }], at(scene, 0, 0.05))}
      <Check x={900} y={198} start={at(scene, 0, 0.7)}>climbs, and has a 5</Check>
      {row(370, [{ v: 1 }, { v: 3 }, { v: 4 }, { v: 6 }, { v: 8 }], at(scene, 1, 0.05))}
      <Cross x={900} y={398} start={at(scene, 1, 0.7)}>climbs, but no 5</Cross>
      <div style={{ position: 'absolute', left: 100, top: 570, display: 'flex', gap: 20 }}>
        <div style={{ position: 'relative', ...fadeUp(f, at(scene, 2, 0.1), 10) }}>
          <Tile v={0} k="bad" s={110} />
          <svg width={110} height={110} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, at(scene, 2, 0.5), 8) }}>
            <path d="M10 100 L100 10" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          </svg>
        </div>
        {range(4).map((i) => <Tile key={i} k="empty" s={110} style={fadeUp(f, at(scene, 2, 0.1) + 4, 10)} />)}
      </div>
      <Tag x={900} y={598} start={at(scene, 2, 0.5)} color={C.red}>0 first: only a 4-digit number</Tag>
    </>
  );
};

const Seat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const order = [8, 5, 1, 6, 3];
  const sorted = [...order].sort((a, b) => a - b);
  const p = ease(f, at(scene, 0, 0.6), 24);
  const setOn = at(scene, 2, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: fadeTo(f, at(scene, 2, 0), 0.25) }}>
        {order.map((v, i) => (
          <Tile key={v} v={v} k={v === 5 ? 'five' : 'n'} s={110}
            style={{ position: 'absolute', left: 160 + (i + (sorted.indexOf(v) - i) * p) * 140, top: 170 + (i % 2 === 0 ? 1 : -1) * (1 - p) * 26, ...fadeUp(f, 2 + i * 3, 10) }} />
        ))}
      </div>
      <Tag x={950} y={198} start={at(scene, 0, 0.7)} color={C.muted}>only one order climbs</Tag>
      <Pill x={160} y={330} color={C.violet} style={fadeUp(f, at(scene, 1, 0.2))}>1 set = 1 number</Pill>
      <TRow x={160} y={430} items={SET5} s={110} gap={22} start={setOn} />
      <Tag x={860} y={456} start={at(scene, 2, 0.3)} color={C.amber}>5 is in: 4 more to pick</Tag>
      <TRow x={160} y={640} items={REST.map((v) => ({ v }))} s={96} gap={16} start={at(scene, 3, 0.1)} step={5} />
      <Tag x={1400} y={662} start={at(scene, 3, 0.75)} color={C.violet}>8 digits</Tag>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 4, 0.55);
  const nums = [8, 7, 6, 5];
  return (
    <>
      <TRow x={160} y={170} items={SET5} s={110} gap={22} start={0} />
      {nums.map((n, i) => (
        <Tag key={n} x={160 + (i + 1) * 132} y={290} start={at(scene, 0, 0.2 + i * 0.2)} color={C.violet} size={60}>{n}</Tag>
      ))}
      <Tag x={860} y={300} start={at(scene, 0, 0.3)} color={C.muted}>choices for each pick</Tag>
      <Eq x={160} y={420} start={at(scene, 1, 0.1)} tex="8 \times 7 \times 6 \times 5 = 1680" />
      <Eq x={160} y={540} start={at(scene, 2, 0.4)} tex="4 \times 3 \times 2 \times 1 = 24" />
      <Eq x={160} y={670} start={at(scene, 3, 0.1)} tex="1680 \div 24 = {?}" opacity={1 - ease(f, done, 6)} />
      {f >= done - 6 && <Eq x={160} y={670} start={done} tex="1680 \div 24 = 70" color={C.green} />}
      <Answer x={1560} y={560} value="B" start={done} chime={CHIME} />
      <Confetti x={1560} y={560} start={done} seed={7} />
    </>
  );
};

const TEAM: Item[] = [
  { v: 1, k: 'low' }, { v: 2, k: 'low' }, { v: 3, k: 'low' }, { v: 4, k: 'low' },
  { v: 5, k: 'five' },
  { v: 6, k: 'high' }, { v: 7, k: 'high' }, { v: 8, k: 'high' }, { v: 9, k: 'high' },
];

const ROWS: [number, number, string][] = [[0, 4, '1'], [1, 3, '4 \\times 4 = 16'], [2, 2, '6 \\times 6 = 36'], [3, 1, '16'], [4, 0, '1']];

const Table: React.FC<{ starts: number[]; head: number; fstarts?: number[] }> = ({ starts, head, fstarts = starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 265, display: 'flex', fontSize: 40, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, head) }}>
        <div style={{ width: 330 }}>from the left</div>
        <div style={{ width: 350 }}>from the right</div>
        <div>numbers</div>
      </div>
      {ROWS.map(([l, r, t], i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 335 + i * 78, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, starts[i]) }}>
          <div style={{ width: 330, fontSize: 56, fontWeight: 900, color: C.primary, paddingLeft: 90, boxSizing: 'border-box' }}>{l}</div>
          <div style={{ width: 350, fontSize: 56, fontWeight: 900, color: C.violet, paddingLeft: 90, boxSizing: 'border-box' }}>{r}</div>
          <div style={fadeUp(f, fstarts[i])}><Tex tex={t} size={56} color={C.ink} /></div>
        </div>
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = ease(f, at(scene, 0, 0.5), 22);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, display: 'flex', gap: 14 }}>
        {TEAM.map((it, i) => {
          const neutral = f < at(scene, 0, 0.5);
          const gap = i === 4 ? 0 : i < 4 ? -split * 0 : 0;
          return <Tile key={i} v={it.v} k={neutral && it.k !== 'five' ? 'n' : it.k} s={88} style={{ ...fadeUp(f, i * 2, 8), marginLeft: i === 5 ? split * 26 : gap, marginRight: i === 3 ? split * 26 : 0 }} />;
        })}
      </div>
      <Tag x={1180} y={156} start={at(scene, 0, 0.6)} color={C.primary} size={40}>left team</Tag>
      <Tag x={1180} y={206} start={at(scene, 0, 0.8)} color={C.violet} size={40}>right team</Tag>
      <Table head={at(scene, 1, 0.2)} starts={[at(scene, 2, 0.2), at(scene, 3, 0.05), at(scene, 4, 0.05), 9999, 9999]} fstarts={[at(scene, 2, 0.2), at(scene, 3, 0.75), at(scene, 4, 0.72), 9999, 9999]} />
      {['12  13  14', '23  24', '34'].map((t, i) => (
        <Tag key={t} x={1250} y={300 + i * 64} start={at(scene, 4, 0.1 + i * 0.12)} color={C.primary} size={52}>{t}</Tag>
      ))}
      <Eq x={1250} y={510} start={at(scene, 4, 0.45)} tex="3 + 2 + 1 = 6" color={C.primary} />
      <Tag x={1250} y={600} start={at(scene, 4, 0.55)} color={C.muted} size={40}>6 pairs per team</Tag>
    </>
  );
};

const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, display: 'flex', gap: 14 }}>
        {TEAM.map((it, i) => <Tile key={i} v={it.v} k={it.k} s={88} style={i === 4 ? { marginLeft: 0 } : { marginLeft: i === 5 ? 26 : 0, marginRight: i === 3 ? 26 : 0 }} />)}
      </div>
      <Table head={-100} starts={[-100, -100, -100, at(scene, 0, 0.2), at(scene, 0, 0.7)]} />
      <Eq x={100} y={745} start={at(scene, 1, 0.15)} tex="1 + 16 + 36 + 16 + 1 = 70" color={C.green} />
      <div style={{ position: 'absolute', left: 1180, top: 330, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 40px', fontSize: 50, fontWeight: 900, lineHeight: 1.3, color: C.violet, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 2, 0.25)) }}>
        A middle digit makes small teams
      </div>
    </>
  );
};

const Card: React.FC<{ x: number; y: number; start: number; label: string; children: React.ReactNode }> = ({ x, y, start, label, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 320, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, padding: '20px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ display: 'inline-block', background: C.red, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 40, fontWeight: 900 }}>{label}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mini = (items: Item[], s = 60) => <div style={{ display: 'flex', gap: 8, margin: '16px 0 8px' }}>{items.map((it, i) => <Tile key={i} v={it.v} k={it.k} s={s} />)}</div>;
  const flash = Math.abs(Math.sin(ease(f, at(scene, 4, 0.1), 40) * Math.PI * 3)) * ease(f, at(scene, 4, 0.1), 4);
  return (
    <>
      <Card x={100} y={150} start={at(scene, 0, 0.1)} label="A  56">
        {mini([{ v: 5, k: 'five' }, { k: 'empty' }, { k: 'empty' }, { k: 'empty' }])}
        <Tex tex="8 \times 7 \times 6 \div 6 = 56" size={50} />
      </Card>
      <Card x={980} y={150} start={at(scene, 1, 0.1)} label="D  126">
        {mini([{ v: 0, k: 'bad' }, ...REST.map((v) => ({ v }))], 56)}
        <Tex tex="9 \times 8 \times 7 \times 6 \div 24 = 126" size={50} />
      </Card>
      <Card x={100} y={500} start={at(scene, 2, 0.1)} label="C  84">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0 8px' }}>
          {[{ v: 5, k: 'five' }, { k: 'empty' }, { k: 'empty' }, { k: 'empty' }].map((it, i) => <Tile key={i} v={it.v} k={it.k as Kind} s={60} />)}
          <span style={{ marginLeft: 36, fontSize: 40, fontWeight: 900, color: C.red }}>0 allowed</span>
        </div>
        <Tex tex="9 \times 8 \times 7 \div 6 = 84" size={50} />
      </Card>
      <Card x={980} y={500} start={at(scene, 3, 0.1)} label="E  210">
        <div style={{ display: 'flex', gap: 8, margin: '16px 0 8px' }}>
          {range(10).map((v) => (
            <Tile key={v} v={v} k={v === 0 || v === 5 ? (v === 0 ? 'bad' : 'five') : 'n'} s={56}
              style={v === 0 || v === 5 ? { boxShadow: `0 0 0 ${flash * 10}px rgba(239,67,67,${0.7 * flash})` } : undefined} />
          ))}
        </div>
        <Tex tex="10 \times 9 \times 8 \times 7 \div 24 = 210" size={50} />
      </Card>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(5).map((i) => (
        <Tile key={i} k="empty" s={140} style={{ position: 'absolute', left: 360 + i * 210, top: 600 - i * 80, ...fadeUp(f, 4 + i * 6, 12) }} />
      ))}
      <Tile v={2} k="n" s={120} style={{ position: 'absolute', left: 480, top: 170, border: `5px solid ${C.violet}`, ...fadeUp(f, at(scene, 1, 0.2), 12) }} />
      <Tile v={8} k="n" s={120} style={{ position: 'absolute', left: 720, top: 170, border: `5px solid ${C.violet}`, ...fadeUp(f, at(scene, 1, 0.4), 12) }} />
      <Tag x={900} y={196} start={at(scene, 1, 0.5)} color={C.violet}>both must be in</Tag>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const done = at(scene, 3, 0.6);
  const f = useCurrentFrame();
  const two8: Item[] = [{ v: 2, k: 'n' }, { v: 8, k: 'n' }, { k: 'slot' }, { k: 'slot' }, { k: 'slot' }];
  return (
    <>
      <TRow x={160} y={170} items={two8} s={110} gap={22} start={at(scene, 0, 0.1)} />
      <Tag x={860} y={198} start={at(scene, 0, 0.5)} color={C.muted}>3 more to pick</Tag>
      <TRow x={160} y={360} items={[1, 3, 4, 5, 6, 7, 9].map((v) => ({ v }))} s={96} gap={16} start={at(scene, 1, 0.15)} step={5} />
      <Tag x={1000} y={385} start={at(scene, 1, 0.8)} color={C.violet}>7 digits</Tag>
      <Eq x={160} y={520} start={at(scene, 2, 0.35)} tex="7 \times 6 \times 5 = 210" />
      <Eq x={760} y={520} start={at(scene, 2, 0.55)} tex="3 \times 2 \times 1 = 6" />
      <Eq x={160} y={640} start={at(scene, 2, 0.75)} tex="210 \div 6 = {?}" opacity={1 - ease(f, done, 6)} />
      {f >= done - 6 && <Eq x={160} y={640} start={done} tex="210 \div 6 = 35" color={C.green} />}
      <Answer x={1560} y={560} value="35" start={done} chime={CHIME} />
      <Confetti x={1560} y={560} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0));
  const one = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <div style={{ position: 'absolute', left: 160, top: 170, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 2) }}>The big idea</div>
        {/* the 5 drops in first, four others follow */}
        <div style={{ position: 'absolute', left: 160, top: 360, display: 'flex', gap: 22 }}>
          {range(5).map((i) => {
            const t = at(scene, 0, 0.1 + (i === 0 ? 0 : 0.2 + i * 0.12));
            const p = ease(f, t, 14);
            return <Tile key={i} v={i === 0 ? 5 : undefined} k={i === 0 ? 'five' : 'slot'} s={130} style={{ opacity: p, transform: `translateY(${(1 - p) * -90}px)` }} />;
          })}
        </div>
        <Text x={160} y={540} w={1200} size={50} weight={900} color={C.amber} style={fadeUp(f, at(scene, 0, 0.4))}>Must-have first, then pick the rest.</Text>
        <div style={{ position: 'absolute', left: 160, top: 650, opacity: one, transform: `translateY(${(1 - one) * 24}px)` }}>
          <Pill x={0} y={0} color={C.violet} style={{ position: 'relative' }}>1 set = 1 number</Pill>
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    <>How many <b>five-digit</b> numbers climb, each digit larger than the one before, and contain the digit <span style={{ color: C.amber }}>5</span>?</>,
    [{ k: 'empty' }, { k: 'empty' }, { k: 'empty' }, { k: 'empty' }, { k: 'empty' }],
  ),
  seat: Seat,
  count: Count,
  sol2: Sol2,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    <>Five digits, each larger than the one before, containing both <b>2</b> and <b>8</b>. How many?</>,
    [{ k: 'empty' }, { k: 'empty' }, { k: 'empty' }, { k: 'empty' }, { k: 'empty' }],
  ),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: five rising ? tiles and a loose amber 5 above them. No answer, no teams.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span style={{ color: C.red }}>Ways Up?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <rect x={10} y={40} width={660} height={560} rx={40} fill={C.card} stroke={C.line} strokeWidth={4} />
      {range(5).map((i) => (
        <g key={i}>
          <rect x={40 + i * 120} y={470 - i * 62} width={100} height={100} rx={20} fill={C.bg} stroke={C.violet} strokeWidth={6} />
          <text x={90 + i * 120} y={540 - i * 62} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted} fontFamily="Nunito, sans-serif">?</text>
        </g>
      ))}
      <rect x={290} y={80} width={120} height={120} rx={24} fill={C.amber} />
      <text x={350} y={168} textAnchor="middle" fontSize={88} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">5</text>
    </svg>
  </ThumbFrame>
);
