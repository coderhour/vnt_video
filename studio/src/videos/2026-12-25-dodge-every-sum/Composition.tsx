import type React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-dodge-every-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GREEN = C.primary;
const PURPLE = C.violet;
const RED = C.red;
const GREY = '#b8bdc9';
const RY = 440; // tile row centre y
const BY = 620; // pair boxes centre y

const GEO: Record<number, { x0: number; dx: number; s: number; fs: number }> = {
  15: { x0: 176, dx: 112, s: 100, fs: 56 },
  20: { x0: 124, dx: 88, s: 80, fs: 48 },
};
const px = (N: number, i: number) => GEO[N].x0 + GEO[N].dx * (i - 1);
/** 0 -> 1 at frame a, back to 0 at frame b (optional). */
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Ls = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);

// ------------------------------------------------------------------ primitives
type TP = { cx: number; cy: number; s?: number; fs?: number; n: React.ReactNode; g?: number; p?: number; ring?: number; cross?: number; op?: number; muted?: boolean; sc?: number; dy?: number };
/** Number tile: white + grey outline, or filled green (chosen) / purple (copy); red ring = caught. */
const Tile: React.FC<TP> = ({ cx, cy, s = 100, fs = 56, n, g = 0, p = 0, ring = 0, cross = 0, op = 1, muted, sc = 1 }) => {
  const on = Math.max(g, p);
  const r = s * 0.18;
  const fill = p > g ? PURPLE : GREEN;
  return (
    <div style={{ position: 'absolute', left: cx - s / 2, top: cy - s / 2, width: s, height: s, opacity: op, transform: `scale(${sc})` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: C.card, border: `4px solid ${GREY}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: fill, border: `4px solid ${fill}`, boxSizing: 'border-box', opacity: on }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: on > 0.5 ? '#fff' : muted ? C.muted : C.ink }}>{n}</div>
      {ring > 0 && <div style={{ position: 'absolute', inset: -12, borderRadius: r + 8, border: `7px solid ${RED}`, opacity: ring, transform: `scale(${1.25 - 0.25 * ring})` }} />}
      {cross > 0 && (
        <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, opacity: cross }}>
          <path d="M18 18 L82 82 M82 18 L18 82" stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

const Row: React.FC<{ N: number; y?: number; spec?: (i: number) => Partial<TP> }> = ({ N, y = RY, spec }) => (
  <>
    {range(N).map((k) => {
      const i = k + 1;
      const o = spec?.(i) ?? {};
      return <Tile key={i} n={i} s={GEO[N].s} fs={GEO[N].fs} {...o} cx={px(N, i)} cy={y + (o.dy ?? 0)} />;
    })}
  </>
);

const Disc: React.FC<{ cx: number; cy: number; d?: number; color?: string; op?: number; fs?: number; children?: React.ReactNode }> = ({ cx, cy, d = 64, color = GREEN, op = 1, fs, children }) => (
  <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', background: color, opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: fs ?? d * 0.55 }}>
    {children}
  </div>
);

/** Centred text (optionally in a pill) that fades in at `start` and out at `end`. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; pill?: string; strike?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end, size = 56, color = C.ink, weight = 800, pill, strike, pad, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateY(${(1 - p) * 20}px)`, opacity: o, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2,
        ...(pill ? { background: C.card, border: `5px solid ${pill}`, borderRadius: 22, padding: pad ?? '8px 26px', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' } : {}),
      }}
    >
      <span style={strike ? { textDecoration: 'line-through', textDecorationThickness: 6 } : undefined}>{children}</span>
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; strike?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, strike, size = 64, children }) => (
  <Tag x={x} y={y} start={start} end={end} size={size} weight={900} color={color} strike={strike}>{children}</Tag>
);
const Caught: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <Tag x={x} y={y} start={start} end={end} size={48} weight={900} color={RED} pill={RED} pad="4px 22px">caught</Tag>
);

const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = p * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 22, padding: '14px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 700, lineHeight: 1.3, textAlign: align, ...(color ? { borderLeft: `10px solid ${color}` } : {}), ...style }}>
      {children}
    </div>
  );
};

const CH = ['8', '9', '10', '11', '16'];
/** The five answer choices in a row. `pulse(i)` = frame to pulse choice i; `active` = amber outline; `ticked` = B green with a tick. */
const Choices: React.FC<{ x: number; y: number; w: number; start: number; size?: number; pulse?: (i: number) => number; active?: number; ticked?: boolean }> = ({ x, y, w, start, size = 56, pulse, active, ticked }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap: 20, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      {CH.map((c, i) => {
        const b = pulse ? Math.max(0, 1 - Math.abs(f - (pulse(i) + 8)) / 10) : 0;
        const win_ = ticked && i === 1;
        return (
          <div
            key={i}
            style={{
              background: win_ ? GREEN : C.card, color: win_ ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 900, transform: `scale(${1 + 0.16 * b})`,
              boxShadow: b > 0 ? `0 0 0 ${6 * b}px ${PURPLE}` : active === i ? `0 0 0 6px ${C.amber}` : '0 4px 14px rgba(30,40,80,0.07)',
            }}
          >
            <span style={{ opacity: 0.6, fontSize: size * 0.6, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {win_ && <span style={{ marginLeft: 12 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ pair boxes
const bx = (j: number) => 240 + 240 * j;
/** slot centre x: side 0 left, 1 right, 2 single */
const sx = (j: number, side: number) => (side === 2 ? bx(j) : bx(j) + (side === 0 ? -52 : 52));
const BoxFrame: React.FC<{ j: number; single?: boolean; start: number; end?: number; ring?: number }> = ({ j, single, start, end, ring = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const w = single ? 130 : 220;
  const wi = w - 10;
  const slot = (off: number) => <div key={off} style={{ position: 'absolute', left: wi / 2 + off - 48, top: 7, width: 96, height: 96, borderRadius: 18, border: `3px dashed ${GREY}`, boxSizing: 'border-box' }} />;
  return (
    <div style={{ position: 'absolute', left: bx(j) - w / 2, top: BY - 60, width: w, height: 120, borderRadius: 26, background: C.card, border: `5px solid ${GREY}`, boxSizing: 'border-box', opacity: o, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      {single ? slot(0) : [slot(-52), slot(52)]}
      {ring > 0 && <div style={{ position: 'absolute', inset: -16, borderRadius: 34, border: `7px solid ${RED}`, opacity: ring }} />}
    </div>
  );
};

/** A tile that flies from the row (centre y 440) into a box slot, leaving a dashed ghost behind. */
const Fly: React.FC<{ n: number; to: [number, number]; t0: number; g?: number; ring?: number }> = ({ n, to, t0, g = 0, ring = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, 22);
  const fx = px(15, n);
  return (
    <>
      <div style={{ position: 'absolute', left: fx - 50, top: RY - 50, width: 100, height: 100, borderRadius: 18, border: `3px dashed #cfd3de`, boxSizing: 'border-box', opacity: p }} />
      <Tile n={n} cx={lerp(fx, to[0], p)} cy={lerp(RY, to[1], p)} s={lerp(100, 96, p)} fs={lerp(56, 52, p)} g={g} ring={ring} />
    </>
  );
};

/** A waiting token that flies to a slot and disappears when it lands (the slot's tile turns green then). */
const Token: React.FC<{ from: [number, number]; to: [number, number]; appear: number; land: number }> = ({ from, to, appear, land }) => {
  const f = useCurrentFrame();
  if (f >= land) return null;
  const p = ease(f, land - 24, 24);
  const o = ease(f, appear, 8);
  if (o <= 0) return null;
  return <Disc cx={lerp(from[0], to[0], p)} cy={lerp(from[1], to[1], p)} op={o} d={64} />;
};

/** The pair-up board shared by sol1-pairs and sol1-any. Eight tokens fill one slot per box, the eighth gets caught in box 2. */
const Board: React.FC<{ scene: Scene; pairs: number[][]; boxLine: number; tokLine: number; tl: (k: number) => number; tokOrder: [number, number][]; counter: string; note?: string; eq: string; extra?: React.ReactNode }> = ({
  scene, pairs, boxLine, tokLine, tl, tokOrder, counter, note, eq, extra,
}) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const t0 = (j: number) => L(boxLine, 0.08 + 0.09 * j);
  const slotOf = (j: number, idx: number): [number, number] => [sx(j, pairs[j].length === 1 ? 2 : idx), BY];
  const which = (j: number, idx: number) => tokOrder.findIndex(([a, b]) => a === j && b === idx);
  const ring = ease(f, tl(7) + 2, 10);
  return (
    <>
      {pairs.map((p, j) => <BoxFrame key={j} j={j} single={p.length === 1} start={L(boxLine, 0)} />)}
      {pairs.map((p, j) =>
        p.map((n, idx) => {
          const k = which(j, idx);
          return <Fly key={`${j}-${idx}`} n={n} to={slotOf(j, idx)} t0={t0(j)} g={k >= 0 ? ease(f, tl(k) - 4, 6) : 0} ring={j === 2 ? ring : 0} />;
        }),
      )}
      {tokOrder.map(([j, idx], k) => (
        <Token key={k} from={[130 + 80 * k, 800]} to={slotOf(j, idx)} appear={L(tokLine, 0.02 + 0.03 * k)} land={tl(k)} />
      ))}
      <Tag x={330} y={720} start={L(tokLine, 0.02)} size={60} weight={900} color={GREEN}>{counter}</Tag>
      {note && <Tag x={330} y={800} start={tl(7) + 8} size={52} weight={800} color={RED}>{note}</Tag>}
      <Eq x={1330} y={720} start={tl(7) + 4}>{eq}</Eq>
      <Caught x={1330} y={800} start={tl(7) + 8} />
      {extra}
    </>
  );
};

// ------------------------------------------------------------------ question card
const NW: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
/** With marks: fixed line breaks, so the bolder highlights never re-wrap the text while it is read. */
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks }) => (
  <Box x={x} y={y} w={w} start={2} style={{ fontSize: size }}>
    What is the {marks ? <Mark on={marks[1]}>fewest</Mark> : 'fewest'} numbers you must choose from{marks ? <br /> : ' '}
    <NW>{marks ? <Mark on={marks[0]}>1, 2, 3, ..., 15</Mark> : '1, 2, 3, ..., 15'}</NW>{' '}
    {marks ? <Mark on={marks[2]}>to be sure</Mark> : 'to be sure'} that {marks ? <Mark on={marks[3]}>three different</Mark> : 'three different'}{marks ? <br /> : ' '}
    chosen numbers <NW>a, b, c</NW> satisfy <NW>{marks ? <Mark on={marks[4]}>a + b = c</Mark> : 'a + b = c'}?</NW>
  </Box>
);

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const a = L(0, 0.03);
  const r = L(0, 0.6);
  const c = L(1, 0.02);
  const q = ease(f, L(1, 0.12), 6);
  const flick = 0.5 + 0.35 * Math.sin(f / 3.5);
  return (
    <>
      <Row
        N={15}
        spec={(i) => {
          const hit = i <= 3;
          return { g: hit ? win(f, a + (i - 1) * 6, c) : 0, ring: hit ? win(f, r, c) : 0, n: q > 0.5 ? '?' : i, muted: q > 0.5, op: q > 0.5 ? flick : 1 };
        }}
      />
      <Eq x={960} y={640} start={L(0, 0.2)} end={c}>1 + 2 = 3</Eq>
      <Caught x={288} y={565} start={r} end={c} />
      <Tag x={960} y={250} start={L(1, 0.3)} size={80} weight={900}>How many can escape?</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = Ls(scene);
  return (
    <>
      <QCard x={110} y={130} w={1700} size={60} marks={[L(0, 0.25), L(1, 0.12), L(1, 0.34), L(1, 0.56), L(1, 0.8)]} />
      <Choices x={110} y={520} w={1700} start={6} size={72} pulse={(i) => L(2, 0.12 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const on3 = (i: number, a: number, b: number) => win(f, a, b);
  return (
    <>
      <Row
        N={15}
        spec={(i) => {
          const A = on3(i, L(0, 0.5), L(1, 0.05)); // 3, 5, 8
          const Bb = on3(i, L(1, 0.12), L(2, 0.0)); // 5, 10 (no ring)
          const Cc = on3(i, L(2, 0.05), 99999); // 1, 2, 3
          if (i === 3) return { g: Math.max(A, Cc), ring: Math.max(win(f, L(0, 0.68), L(1, 0.05)), win(f, L(2, 0.3))) };
          if (i === 5) return { g: Math.max(A, Bb), ring: win(f, L(0, 0.68), L(1, 0.05)) };
          if (i === 8) return { g: A, ring: win(f, L(0, 0.68), L(1, 0.05)) };
          if (i === 10) return { g: Bb };
          if (i === 1 || i === 2) return { g: Cc, ring: win(f, L(2, 0.3)) };
          return {};
        }}
      />
      <Eq x={960} y={640} start={L(0, 0.58)} end={L(1, 0.05)}>3 + 5 = 8</Eq>
      <Eq x={700} y={640} start={L(1, 0.2)} end={L(2, 0.0)} color={RED} strike>5 + 5 = 10</Eq>
      <Tag x={1340} y={640} start={L(1, 0.5)} end={L(2, 0.0)} size={48} weight={800} color={RED} pill={RED}>same number twice</Tag>
      <Box x={110} y={600} w={700} start={L(2, 0.3)} color={C.amber} style={{ fontSize: 56, fontWeight: 900 }}>
        1 + 2 = 3 <span style={{ color: RED, fontSize: 48 }}>· bad luck</span>
      </Box>
      <Box x={960} y={600} w={850} start={L(2, 0.62)} color={PURPLE} style={{ fontSize: 54, fontWeight: 900, border: `8px solid ${PURPLE}`, borderRadius: 26 }}>
        EVERY choice gets caught
      </Box>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1000} size={48} />
    <Choices x={100} y={540} w={1000} start={6} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

const SolDodge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const t0 = L(2, 0.28);
  const step = (L(2, 0.92) - t0) / 7;
  const clear = L(1, 0.84);
  return (
    <>
      <Tag x={960} y={235} start={L(0, 0.2)} size={68} weight={900}>Worst case: dodge every sum</Tag>
      <Row
        N={15}
        spec={(i) => {
          const early = i <= 2 ? win(f, L(1, 0.1) + (i - 1) * 8, clear) : 0;
          const late = i >= 8 ? ease(f, t0 + (15 - i) * step, 6) : 0;
          return {
            g: Math.max(early, late),
            cross: i === 3 ? win(f, L(1, 0.36), clear) : 0,
            ring: i === 8 || i === 9 ? win(f, L(3, 0.45)) : 0,
          };
        }}
      />
      <Eq x={960} y={770} start={L(1, 0.4)} end={clear}>1 + 2 = 3</Eq>
      <Eq x={760} y={770} start={L(3, 0.55)}>8 + 9 = 17</Eq>
      <Tag x={1850} y={440} start={L(4, 0.12)} size={48} weight={900} color={C.amber} pill={C.amber} pad="2px 12px">17</Tag>
      <Tag x={1700} y={335} start={L(4, 0.2)} size={48} weight={900} color={RED}>17 &gt; 15</Tag>
      <Tag x={960} y={575} start={L(4, 0.4)} end={L(5, 0.0)} size={52} weight={800}>every other pair adds to more</Tag>
      <Tag x={960} y={620} start={L(5, 0.15)} end={L(5, 0.6)} size={66} weight={900} color={GREEN} pill={GREEN}>8 numbers dodge</Tag>
      <Tag x={960} y={620} start={L(5, 0.64)} size={66} weight={900} color={RED} pill={RED}>8 is not enough</Tag>
    </>
  );
};

const SolOdds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  return (
    <>
      <Row
        N={15}
        spec={(i) => {
          const was = i >= 8 ? 1 - ease(f, L(0, 0.1), 8) : 0;
          const odd = i % 2 === 1 ? win(f, L(0, 0.25) + ((i - 1) / 2) * 4, L(1, 0.05)) : 0;
          return { g: Math.max(was, odd) };
        }}
      />
      <Eq x={960} y={620} start={L(0, 0.45)} end={L(1, 0.05)}>odd + odd = even</Eq>
      <Tag x={960} y={730} start={L(0, 0.7)} end={L(1, 0.05)} size={64} weight={900} color={GREEN} pill={GREEN}>8 numbers</Tag>
      <Tag x={960} y={640} start={L(1, 0.15)} size={80} weight={900}>Any 9 numbers?</Tag>
    </>
  );
};

const PAIRS15 = range(7).map((j) => [j + 1, 14 - j]);
const SolPairs: SceneComponent = ({ scene }) => {
  const L = Ls(scene);
  const tl = (k: number) => (k < 7 ? L(3, 0.07 + 0.09 * k) : L(3, 0.8));
  const order: [number, number][] = [...range(7).map((j): [number, number] => [j, 1]), [2, 0]];
  return (
    <>
      <Tag x={960} y={235} start={L(0, 0.45)} size={68} weight={900}>pairs that add to 15</Tag>
      <Tile n={15} cx={px(15, 15)} cy={RY} g={1} />
      <Tag x={px(15, 15)} y={335} start={L(0, 0.3)} size={44} weight={900} color={GREEN} pill={GREEN} pad="2px 18px">biggest</Tag>
      <Board scene={scene} pairs={PAIRS15} boxLine={1} tokLine={2} tl={tl} tokOrder={order} counter="7 pairs" note="8 numbers > 7 pairs" eq="3 + 12 = 15" extra={<Tag x={960} y={525} start={L(3, 0.0)} size={40} weight={700} color={C.muted}>for example</Tag>} />
    </>
  );
};

const PAIRS14 = [...range(6).map((j) => [j + 1, 13 - j]), [7]];
const SolAny: SceneComponent = ({ scene }) => {
  const L = Ls(scene);
  const f = useCurrentFrame();
  const tl = (k: number) => (k < 7 ? L(2, 0.25 + 0.07 * k) : L(2, 0.84));
  const order: [number, number][] = [...range(7).map((j): [number, number] => [j, 1]), [2, 0]];
  const mv = ease(f, L(0, 0.2), 16);
  const boardOut = 1 - ease(f, L(3, 0.0), 10);
  const all = ease(f, L(3, 0.0), 10); // from here on: any biggest number, no longer just 14
  const cardsOut = 1 - ease(f, L(4, 0.0), 10);
  return (
    <>
      <Tag x={960} y={235} start={L(0, 0.5)} end={L(3, 0.0)} size={68} weight={900}>pairs that add to 14</Tag>
      <Tag x={960} y={235} start={L(3, 0.0) + 8} size={68} weight={900}>any biggest number</Tag>
      <Row
        N={15}
        spec={(i) => {
          if (i === 15) return { g: 1 - ease(f, L(0, 0.15), 10), muted: all < 0.5, op: lerp(1, 0.3, ease(f, L(0, 0.15), 10) * (1 - all)) };
          if (i === 14) return { g: ease(f, L(0, 0.3), 8) * (1 - all) };
          return {};
        }}
      />
      <Tag x={lerp(px(15, 15), px(15, 14), mv)} y={335} start={0} end={L(3, 0.0)} size={44} weight={900} color={GREEN} pill={GREEN} pad="2px 18px">biggest</Tag>
      <div style={{ opacity: boardOut }}>
        <Board
          scene={scene}
          pairs={PAIRS14}
          boxLine={1}
          tokLine={2}
          tl={tl}
          tokOrder={order}
          counter="7 boxes"
          eq="3 + 11 = 14"
          extra={<Tag x={1500} y={725} start={L(1, 0.7)} end={L(2, 0.75)} size={48} weight={700} color={C.muted}>7 + 7 needs two 7s</Tag>}
        />
      </div>
      <div style={{ opacity: cardsOut }}>
        {[['15', '7'], ['14', '7'], ['13', '6'], ['12', '6'], ['11', '5']].map(([b, n], k) => (
          <Box key={k} x={960 + (k - 2) * 340 - 150} y={520} w={300} start={L(3, 0.1 + 0.12 * k)} end={L(4, 0.0)} align="center" style={{ padding: '10px 10px' }}>
            <div style={{ fontSize: 48, color: C.muted }}>biggest {b}</div>
            <div style={{ fontSize: 60, fontWeight: 900, color: PURPLE }}>{n} boxes</div>
          </Box>
        ))}
      </div>
      <Tag x={960} y={770} start={L(3, 0.7)} end={L(4, 0.0)} size={66} weight={900} color={PURPLE} pill={PURPLE}>always 7 or fewer</Tag>
      <Tag x={620} y={600} start={L(4, 0.1)} size={72} weight={900} color={RED} pill={RED}>any 9 are caught</Tag>
      <Tag x={620} y={730} start={L(4, 0.35)} size={72} weight={900} color={GREEN} pill={GREEN}>8 can dodge</Tag>
      <Answer x={1450} y={660} value="B" start={L(4, 1)} chime={CHIME} />
    </>
  );
};

const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const lift = ease(f, L(1, 0.15), 14);
  const drop = ease(f, L(2, 0.3), 14);
  const slide = ease(f, L(2, 0.5), 40);
  const copyOn = ease(f, L(2, 0.1), 10);
  const glow = ease(f, L(3, 0.1), 12);
  const link = ease(f, L(3, 0.35), 30);
  return (
    <>
      {range(15).map((k) => (
        <div key={k} style={{ position: 'absolute', left: px(15, k + 1) - 44, top: 600 - 44, width: 88, height: 88, borderRadius: '50%', border: `3px dashed #cfd3de`, boxSizing: 'border-box', opacity: ease(f, L(0, 0.3), 10) }} />
      ))}
      <Row
        N={15}
        spec={(i) => ({ g: i >= 7 ? ease(f, L(0, 0.45) + (i - 7) * 5, 6) : 0, dy: i === 7 ? -140 * lift : 0 })}
      />
      <Tag x={px(15, 7)} y={205} start={L(1, 0.2)} size={48} weight={900} color={GREEN} pill={GREEN} pad="2px 18px">smallest: 7</Tag>
      <Tag x={1300} y={300} start={L(1, 0.5)} size={60} weight={900} color={GREEN}>8 left</Tag>
      {range(8).map((k) => {
        const i = 8 + k;
        return (
          <Disc key={i} cx={px(15, i) - 784 * slide} cy={lerp(RY, 600, drop)} d={88} color={PURPLE} op={copyOn} fs={48}>
            {slide > 0.95 ? i - 7 : i}
          </Disc>
        );
      })}
      <Tag x={1150} y={700} start={L(2, 0.5)} end={L(3, 0.0)} size={72} weight={900} color={PURPLE}>− 7</Tag>
      <div style={{ position: 'absolute', left: px(15, 8) - 66, top: 372, width: 132, height: 290, borderRadius: 30, border: `7px solid ${C.amber}`, boxSizing: 'border-box', opacity: glow, boxShadow: `0 0 30px ${C.amber}` }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: link > 0 ? 1 : 0 }}>
        <path d={`M ${px(15, 8)} 646 C ${px(15, 8)} 740, ${px(15, 15)} 740, ${px(15, 15)} 496`} fill="none" stroke={PURPLE} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - link} />
      </svg>
      <Eq x={600} y={785} start={L(4, 0.1)}>15 − 7 = 8</Eq>
      <Eq x={1320} y={785} start={L(4, 0.5)}>7 + 8 = 15</Eq>
    </>
  );
};

// sol2-why: 15 spots, 8 chosen (green) + 8 copies (purple) markers, one more marker than spots
const SPOT_Y = 550;
const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  // a real set (verify.py WHY): smallest 1, chosen 2, 4, ..., 14, 15 (green), copies 1, 3, ..., 13, 14 (purple); the 16th marker doubles up on 14
  const markers = range(16).map((m) => {
    const spot = m < 15 ? m + 1 : 14;
    const green = m < 15 && (spot % 2 === 0 || spot === 15);
    // staging slot: greens left group, purples right group
    const stage: [number, number] = [(green ? 420 : 1080) + 78 * Math.floor(m / 2), 730];
    return { spot, green, stage, to: [px(15, spot), m < 15 ? SPOT_Y : 622] as [number, number], t: L(2, 0.08 + 0.045 * (m + 1)) };
  });
  const out6 = 1 - ease(f, L(6, 0.0), 10);
  const intro = (m: number) => pop(f, L(0, 0.15 + 0.03 * m));
  return (
    <>
      <Row N={15} />
      <Tag x={960} y={250} start={L(0, 0.5)} end={L(2, 0.05)} size={68} weight={900}>8 + 8 = 16 markers</Tag>
      <Tag x={960} y={250} start={L(2, 0.05) + 8} end={L(4, 0.0)} size={68} weight={900} color={RED}>16 markers &gt; 15 spots</Tag>
      <Tag x={693} y={805} start={L(0, 0.3)} end={L(2, 0.3)} size={44} weight={800} color={GREEN}>chosen</Tag>
      <Tag x={1353} y={805} start={L(0, 0.3)} end={L(2, 0.3)} size={44} weight={800} color={PURPLE}>copies</Tag>
      <div style={{ opacity: out6 }}>
        {markers.map((mk, m) => {
          const fl = ease(f, mk.t, 16);
          const appear = Math.min(1, intro(m));
          return <Disc key={m} cx={lerp(mk.stage[0], mk.to[0], fl)} cy={lerp(mk.stage[1], mk.to[1], fl)} d={64} color={mk.green ? GREEN : PURPLE} op={appear} />;
        })}
        <div style={{ position: 'absolute', left: px(15, 14) - 48, top: 501, width: 96, height: 170, borderRadius: 26, border: `6px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, L(2, 0.93), 8) }} />
      </div>
      <Tag x={300} y={565} start={L(1, 0.3)} end={L(2, 0.0)} size={48} weight={800} color={PURPLE}>↑ 1 or higher</Tag>
      <Eq x={960} y={625} start={L(1, 0.5)} end={L(2, 0.0)} size={60}>bigger − smallest ≥ 1</Eq>
      <Tag x={960} y={810} start={L(2, 0.6)} end={L(3, 0.0)} size={44} weight={700} color={C.muted}>at best, one each</Tag>
      {[
        { x: 420, a: GREEN, b: GREEN, ok: false, t: 0.2 },
        { x: 960, a: PURPLE, b: PURPLE, ok: false, t: 0.5 },
        { x: 1500, a: GREEN, b: PURPLE, ok: true, t: 0.8 },
      ].map((c, k) => (
        <Box key={k} x={c.x - 160} y={690} w={320} start={L(3, c.t)} end={L(4, 0.0)} align="center" style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: c.a }} />
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: c.b }} />
          <span style={{ fontSize: 60, fontWeight: 900, color: c.ok ? GREEN : RED }}>{c.ok ? '✓' : '✗'}</span>
        </Box>
      ))}
      <Eq x={960} y={740} start={L(4, 0.25)} end={L(5, 0.0)} size={60}>chosen = bigger chosen − smallest</Eq>
      <Eq x={960} y={698} start={L(5, 0.15)} end={L(6, 0.0)} size={60}>smallest + chosen = bigger chosen</Eq>
      <Tag x={960} y={797} start={L(5, 0.5)} end={L(6, 0.0)} size={50} weight={900} color={GREEN} pill={GREEN}>9 are always caught</Tag>
      <Box x={140} y={580} w={780} start={L(6, 0.15)} color={GREEN} style={{ fontSize: 52 }}>
        <b style={{ color: GREEN }}>Pairs</b>: see which numbers clash
      </Box>
      <Box x={1000} y={580} w={780} start={L(6, 0.5)} color={PURPLE} style={{ fontSize: 52 }}>
        <b style={{ color: PURPLE }}>Slide</b>: no leftover middle number
      </Box>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const active = f < L(1, 0) ? 0 : f < L(3, 0) ? 2 : f < L(4, 0) ? 3 : 4;
  const tOn = (i: number) => {
    if (i >= 8) return win(f, L(0, 0.2));
    if (i === 7) return win(f, L(1, 0.15));
    if (i === 6) return win(f, L(3, 0.1));
    return win(f, L(4, 0.15) + (i - 1) * 4);
  };
  return (
    <>
      <Choices x={0} y={130} w={1920} start={0} size={52} active={active} ticked />
      <Row
        N={15}
        spec={(i) => ({
          g: tOn(i),
          ring: Math.max([7, 8, 15].includes(i) ? win(f, L(2, 0.4), L(3, 0.0)) : 0, [6, 7, 13].includes(i) ? win(f, L(3, 0.5), L(4, 0.0)) : 0),
        })}
      />
      <Tag x={700} y={620} start={L(0, 0.3)} end={L(1, 0.0)} size={60} weight={900} color={GREEN} pill={GREEN}>8 can dodge</Tag>
      <Tag x={1200} y={620} start={L(0, 0.6)} end={L(1, 0.0)} size={72} weight={900} color={C.amber}>+ 1</Tag>
      <Tag x={960} y={620} start={L(1, 0.4)} end={L(3, 0.0)} size={60} weight={900} color={C.amber} pill={C.amber}>9 numbers, + 1 = 10</Tag>
      <Eq x={760} y={730} start={L(2, 0.45)} end={L(3, 0.0)}>7 + 8 = 15</Eq>
      <Caught x={1200} y={730} start={L(2, 0.55)} end={L(3, 0.0)} />
      <Tag x={960} y={620} start={L(3, 0.1)} end={L(4, 0.0)} size={60} weight={900} color={C.amber} pill={C.amber}>10 numbers, + 1 = 11</Tag>
      <Eq x={760} y={730} start={L(3, 0.55)} end={L(4, 0.0)}>6 + 7 = 13</Eq>
      <Caught x={1200} y={730} start={L(3, 0.65)} end={L(4, 0.0)} />
      <Tile n={16} cx={px(15, 15) + 112} cy={RY} cross={win(f, L(4, 0.35))} op={win(f, L(4, 0.3)) * 0.8} />
      <Tag x={960} y={650} start={L(4, 0.2)} size={72} weight={900} color={RED} pill={RED}>only 15 numbers</Tag>
    </>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; size: number; m?: number[] }> = ({ x, y, w, size, m }) => (
  <Box x={x} y={y} w={w} start={2} style={{ fontSize: size }}>
    Choose from {m ? <Mark on={m[0]}>1 to 20</Mark> : '1 to 20'}. {m ? <Mark on={m[1]}>Fewest</Mark> : 'Fewest'} to be sure that a + b = c for {m ? <Mark on={m[2]}>three different</Mark> : 'three different'} chosen numbers?
  </Box>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const b = Math.max(0, 1 - Math.abs(f - (L(0, 0.35) + 10)) / 12);
  return (
    <>
      <VCard x={210} y={130} w={1500} size={54} m={[L(0, 0.3), L(1, 0.28), L(1, 0.62)]} />
      <Row N={20} spec={(i) => (i === 20 ? { sc: 1 + 0.4 * b, ring: 0 } : {})} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={170} w={1000} size={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const out = 1 - ease(f, L(5, 0.0), 10);
  return (
    <>
      <Row
        N={20}
        spec={(i) => {
          const top = i >= 11 ? ease(f, L(0, 0.3 + 0.06 * (20 - i)), 6) : 0;
          const ten = i === 10 ? ease(f, L(1, 0.15), 6) : 0;
          return { g: Math.max(top, ten) * (1 - ease(f, L(3, 0.0), 8)), ring: 0 };
        }}
      />
      <Tag x={960} y={660} start={L(0, 0.8)} end={L(1, 0.1)} size={64} weight={900} color={GREEN} pill={GREEN}>10 numbers</Tag>
      <Tag x={960} y={660} start={L(2, 0.1)} end={L(3, 0.0)} size={64} weight={900} color={GREEN} pill={GREEN}>11 numbers dodge</Tag>
      <Eq x={760} y={780} start={L(1, 0.3)} end={L(3, 0.0)}>10 + 11 = 21</Eq>
      <Tag x={1874} y={440} start={L(1, 0.4)} end={L(3, 0.0)} size={48} weight={900} color={C.amber} pill={C.amber} pad="0 6px">21</Tag>
      <Tag x={1400} y={780} start={L(1, 0.55)} end={L(3, 0.0)} size={64} weight={900} color={RED}>21 &gt; 20</Tag>
      <Tag x={960} y={570} start={L(1, 0.75)} end={L(2, 0.0)} size={48} weight={700}>10 + 10 = 20 uses 10 twice: doesn't count</Tag>
      <Tag x={960} y={570} start={L(2, 0.35)} end={L(3, 0.0)} size={48} weight={700}>9 too? 9 + 10 = 19, caught</Tag>
      <Tag x={960} y={250} start={L(3, 0.05)} size={80} weight={900}>any 12</Tag>
      <div style={{ opacity: out }}>
        <Disc cx={150} cy={620} d={72} op={win(f, L(3, 0.15))} />
        <Tag x={150} y={700} start={L(3, 0.2)} size={44} weight={800} color={GREEN}>smallest</Tag>
        {range(11).map((k) => <Disc key={`g${k}`} cx={300 + 58 * k} cy={620} d={52} op={win(f, L(3, 0.3 + 0.015 * k))} />)}
        {range(11).map((k) => <Disc key={`p${k}`} cx={1000 + 58 * k} cy={620} d={52} color={PURPLE} op={win(f, L(3, 0.5 + 0.015 * k))} />)}
        <Tag x={590} y={700} start={L(3, 0.35)} size={44} weight={800} color={GREEN}>11 chosen</Tag>
        <Tag x={1290} y={700} start={L(3, 0.55)} size={44} weight={800} color={PURPLE}>11 copies</Tag>
      </div>
      <Eq x={960} y={785} start={L(4, 0.2)} end={L(5, 0.0)}>11 + 11 = 22 &gt; 20</Eq>
      <Eq x={760} y={785} start={L(5, 0.05)}>11 + 1 = 12</Eq>
      <Answer x={1450} y={640} value="12" start={L(5, 1)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Ls(scene);
  const steps = ['1. longest dodge', "2. prove it's the limit", '3. add 1'];
  return (
    <>
      {steps.map((s, k) => (
        <Box key={k} x={460} y={140 + 120 * k} w={1000} start={L(0, 0.15 + 0.3 * k)} color={k === 2 ? PURPLE : GREEN} style={{ fontSize: 58, fontWeight: 900 }}>{s}</Box>
      ))}
      {range(7).map((j) => <BoxFrame key={j} j={j} start={L(1, 0.0)} ring={j === 2 ? ease(f, L(1, 0.78), 10) : 0} />)}
      {range(7).map((j) => <Disc key={j} cx={sx(j, 1)} cy={BY} d={64} op={Math.min(1, pop(f, L(1, 0.05 + 0.07 * j)))} />)}
      <Disc cx={sx(2, 0)} cy={BY} d={64} op={Math.min(1, pop(f, L(1, 0.65)))} />
      <SignOff start={L(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-dodge': SolDodge,
  'sol1-odds': SolOdds,
  'sol1-pairs': SolPairs,
  'sol1-any': SolAny,
  'sol2-slide': SolSlide,
  'sol2-why': SolWhy,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: hook "1 + 2 = Caught!". Big green tiles 1, 2, 3 with red rings in front of a faded grid of 4 to 15. No choices, no 8 or 9 picked out. */
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>1 + 2 =</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Caught!</span>]}
  >
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {range(12).map((k) => (
        <Tile key={k} n={k + 4} cx={75 + 163 * (k % 4)} cy={60 + 135 * Math.floor(k / 4)} s={120} fs={60} muted op={0.4} />
      ))}
      {[1, 2, 3].map((n, k) => (
        <Tile key={n} n={n} cx={110 + 215 * k} cy={510} s={170} fs={100} g={1} ring={1} />
      ))}
    </div>
  </ThumbFrame>
);
