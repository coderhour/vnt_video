import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-factorials-stacked-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const INK = C.ink;
const PC: Record<number, string> = { 2: C.blue, 3: '#f97316', 5: '#ec4899', 7: '#14b8a6' }; // prime colours
const W = (f: number, a: number, b: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b

// ---------- small building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Fig: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

const Card: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color?: string; size?: number; start: number; o?: number; children: React.ReactNode }> = ({ x, y, color = C.violet, size = 48, start, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number }> = ({ x, y, tex, size = 60, color = INK, start, end = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end, 12)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; size?: number; color?: string; start: number; end?: number; weight?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = INK, start, end = 1e9, weight = 800, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end, 12)) }}>
      {children}
    </div>
  );
};

/** Everything inside fades in at `a` and out at `b`. */
const Show: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -100, b = 1e9, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: W(f, a, b) }}>{children}</div>;
};

/** Round prime chip (a prime FACTOR, as opposed to the square tiles that are blocks). */
const RChip: React.FC<{ x: number; y: number; p: number; size?: number; start?: number; dashed?: boolean }> = ({ x, y, p, size = 88, start = -100, dashed }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: dashed ? 'transparent' : PC[p], border: dashed ? `5px dashed ${C.muted}` : undefined, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s, transform: `scale(${0.5 + 0.5 * s})` }}>
      {dashed ? '' : p}
    </div>
  );
};

/** Rounded square chip holding a number of copies (0, 2, 4, …). */
const NumChip: React.FC<{ x: number; y: number; v: number | string; p: number; start: number; faded?: boolean; red?: number; size?: number }> = ({ x, y, v, p, start, faded, red = 1e9, size = 70 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  const bad = ease(f, red, 8) > 0.5;
  const col = bad ? C.red : faded ? C.muted : PC[p];
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${col}`, background: faded ? '#fff' : col, color: faded ? C.muted : '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s * (faded ? 0.45 : 1), transform: `scale(${0.6 + 0.4 * s})` }}>
      {v}
    </div>
  );
};

const LET = 'ABCDE';
const VAL = ['336', '504', '672', '720', '1,344'];
const ChoiceGrid: React.FC<{ x: number; y: number; w?: number; show: (i: number) => number; size?: number }> = ({ x, y, w = 460, show, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VAL.map((v, i) => {
        const p = ease(f, show(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % 2) * (w + 20), top: y + Math.floor(i / 2) * 100, width: w, height: 84, boxSizing: 'border-box', background: C.card, borderRadius: 20, border: `6px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>{LET[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; m?: number; n?: 9 | 7 }> = ({ x, y, w, size, m, n = 9 }) => (
  <Card x={x} y={y} w={w} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32 }}>
    How many positive <Mark on={m ?? 1e9}>perfect squares</Mark> divide{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Tex tex={T`1! \cdot 2! \cdot 3! \cdots ${n}!`} size={size * 1.1} />?
    </span>
  </Card>
);

// ---------- the staircase: row r holds blocks 1..r; tile (k, r) is centred at (160 + 72(k-1), 156 + 72(r-1)) ----------
const px = (k: number) => 160 + 72 * (k - 1);
const py = (r: number) => 156 + 72 * (r - 1);
type TileSt = { bg?: string; o?: number; sc?: number; stroke?: string };
const tint = (g: number, color: string): TileSt => (g > 0.3 ? { bg: `${color}33`, stroke: color, sc: 1 + 0.06 * g } : {});

const Stair: React.FC<{
  rows?: number; tx?: number; ty?: number; s?: number; o?: number;
  tile?: (k: number, r: number, f: number) => TileSt;
  labels?: (r: number, f: number) => number;
  badges?: [number, number][]; // [column, start frame]; the number shown is rows + 1 - column
  children?: React.ReactNode;
}> = ({ rows = 9, tx = 0, ty = 0, s = 1, o = 1, tile, labels, badges, children }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>
      {range(rows).flatMap((ri) =>
        range(ri + 1).map((ki) => {
          const r = ri + 1;
          const k = ki + 1;
          const st = tile?.(k, r, f) ?? {};
          return (
            <g key={`${k}-${r}`} opacity={st.o ?? 1} transform={`translate(${px(k)} ${py(r)}) scale(${st.sc ?? 1})`}>
              <rect x={-33} y={-33} width={66} height={66} rx={14} fill={st.bg ?? '#fff'} stroke={st.stroke ?? C.line} strokeWidth={st.stroke ? 6 : 3} />
              <text y={17} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={INK}>{k}</text>
            </g>
          );
        }),
      )}
      {labels &&
        range(rows).map((ri) => {
          const r = ri + 1;
          const lo = labels(r, f);
          return lo > 0 ? (
            <text key={r} x={px(r) + 46} y={py(r) + 17} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.muted} opacity={lo}>{r}!</text>
          ) : null;
        })}
      {badges?.map(([k, a]) => {
        const p = pop(f, a);
        return (
          <g key={k} transform={`translate(${px(k)} ${py(rows) + 78}) scale(${p})`}>
            <circle r={33} fill={C.violet} />
            <text y={17} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff">{rows + 1 - k}</text>
          </g>
        );
      })}
      {children}
    </g>
  );
};

/** Column highlight: glow(k, f) in 0..1, everything not glowing is dimmed once `dimFrom` has passed. */
const colTile = (glow: (k: number, f: number) => number, dimFrom: number, color = C.primary) => (k: number, _r: number, f: number): TileSt => {
  const g = glow(k, f);
  return { ...tint(g, color), o: 1 - 0.72 * ease(f, dimFrom, 10) * (1 - Math.min(1, g * 1.6)) };
};

const Arrow: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Words x={360} y={135} size={52} color={C.violet} start={start} end={end}>↓ down the columns</Words>
);

// ---------- intro / question / asked / try1 ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = at(scene, 0, 0.5);
  return (
    <Bg>
      <Fig>
        <Stair tx={510} tile={(_k, r, f) => tint(W(f, a + (r - 1) * 6, a + (r - 1) * 6 + 14, 8), C.violet)} />
      </Fig>
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (l: number, p = 0) => at(scene, l, p);
  return (
    <Bg>
      <Fig>
        <Stair tx={510 * (1 - ease(f, 0, 24))} labels={(r, ff) => ease(ff, t(0, 0.3 + (0.55 * (r - 1)) / 8), 10)} />
      </Fig>
      <QCard x={900} y={120} w={960} size={48} m={t(1, 0.5)} />
      <ChoiceGrid x={900} y={390} show={(i) => (i < 3 ? t(2, 0.05 + 0.33 * i) : t(3, 0.05 + 0.45 * (i - 3)))} />
    </Bg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const t = (l: number, p = 0) => at(scene, l, p);
  return (
    <Bg>
      <Fig>
        <Stair
          labels={() => 1}
          tile={(_k, r, f) => ({ ...tint(r === 4 ? W(f, t(0, 0.1), t(1, 0), 10) : 0, C.violet), o: 1 - 0.7 * (r === 4 ? 0 : 1) * W(f, t(0, 0.1), t(1, 0), 10) })}
        />
      </Fig>
      <TexAt x={900} y={300} tex={T`4! = 1 \times 2 \times 3 \times 4`} size={68} start={t(0, 0.15)} end={t(1, 0)} />
      <TexAt x={900} y={250} tex={T`1! \cdot 2! \cdots 9! =`} size={60} start={t(1, 0)} />
      <TexAt x={900} y={350} tex={T`1{,}834{,}933{,}472{,}251{,}084{,}800{,}000`} size={56} start={t(1, 0.02)} />
      <Tag x={900} y={470} color={C.amber} size={64} start={t(1, 0.05)}>22 digits</Tag>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={110} y={150} w={1000} size={46} />
    <ChoiceGrid x={110} y={430} w={490} show={() => -20} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </Bg>
);

// ---------- solution 1 ----------
const Sol1Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (l: number, p = 0) => at(scene, l, p);
  const primes = [2, 2, 3, 3];
  const home = [760, 880, 1000, 1120];
  const slot: [number, number][] = [[610, 530], [1130, 530], [790, 530], [1310, 530]];
  return (
    <Bg>
      <Show b={t(2, 0)}>
        <TexAt x={520} y={255} tex={T`36 =`} size={72} start={t(0, 0.3)} end={t(1, 0.1)} />
        {[520, 1040].map((x, j) => (
          <div key={j} style={{ position: 'absolute', left: x, top: 450, width: 360, height: 160, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${C.line}`, background: C.card, opacity: ease(f, t(1, 0.02), 10), zIndex: 0 }} />
        ))}
        {primes.map((p, i) => {
          const m = ease(f, t(1, 0.1 + 0.08 * i), 24);
          return <RChip key={`c${i}`} p={p} x={home[i] + (slot[i][0] - home[i]) * m} y={300 + (slot[i][1] - 300) * m} start={t(0, 0.45 + 0.15 * i)} />;
        })}
        <Words x={675} y={610} size={72} start={t(1, 0.5)}>6</Words>
        <Words x={1195} y={610} size={72} start={t(1, 0.5)}>6</Words>
        <TexAt x={700} y={710} tex={T`6 \times 6 = 36`} size={64} start={t(1, 0.7)} />
      </Show>
      <Show a={t(2, 0)}>
        <Tag x={430} y={190} size={60} start={t(2, 0.05)}>even number of each prime</Tag>
        {[0, 2, 4, 6].map((v, i) => (
          <NumChip key={v} x={560 + i * 100} y={420} v={v} p={2} start={t(2, 0.3 + 0.08 * i)} size={78} />
        ))}
        <Words x={960} y={392} size={56} color={C.muted} start={t(2, 0.5)}>…</Words>
        <div style={{ position: 'absolute', left: 560 - 52, top: 420 - 52, width: 104, height: 104, borderRadius: '50%', border: `6px solid ${C.green}`, opacity: ease(f, t(2, 0.62), 10) }} />
        <Words x={640} y={490} size={52} color={C.green} start={t(2, 0.62)}>Zero is even</Words>
      </Show>
      <Card x={430} y={600} w={1060} start={t(3, 0.2)}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>1. Count each prime</span>
      </Card>
      <Card x={430} y={720} w={1060} start={t(3, 0.62)}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>2. Count the even choices</span>
      </Card>
    </Bg>
  );
};

const Sol1Columns: SceneComponent = ({ scene }) => {
  const t = (l: number, p = 0) => at(scene, l, p);
  const glow = (k: number, f: number) => {
    if (k === 1) return ease(f, t(1, 0.12), 8) * (1 - ease(f, t(1, 0.5), 8));
    if (k === 2) return ease(f, t(1, 0.5), 8) * (1 - ease(f, t(2, 0), 8));
    if (k === 9) return ease(f, t(2, 0.72), 8);
    return 0;
  };
  const sweep = at(scene, 0, 0.0);
  const badges: [number, number][] = [[1, t(1, 0.2)], [2, t(1, 0.58)], ...range(6).map((i): [number, number] => [3 + i, t(2, 0.05 + 0.08 * i)]), [9, t(2, 0.72)]];
  return (
    <Bg>
      <Fig>
        <Stair
          badges={badges}
          tile={(k, r, f) => {
            const sw = W(f, sweep + (r - 1) * 5, sweep + (r - 1) * 5 + 12, 6);
            return glow(k, f) > 0.3 ? tint(glow(k, f), C.primary) : tint(sw, C.violet);
          }}
        >
          <rect x={px(2) - 33} y={py(1) - 33} width={66} height={66} rx={14} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="10 8" opacity={ease(useCurrentFrame(), t(1, 0.7), 10)} />
        </Stair>
      </Fig>
      <Arrow start={t(0, 0.55)} />
    </Bg>
  );
};

type PRow = { block: string; per: number; times: number; total: number };
/** Right-panel table: block | Ps in it | times | total. Row i appears at `rowAt[i]`, its total at `totAt[i]`; `cur[i]` = [from, to] frames the row is outlined. */
const PTable: React.FC<{ p: number; rows: PRow[]; head: number; rowAt: number[]; totAt: number[]; cur: [number, number][] }> = ({ p, rows, head, rowAt, totAt, cur }) => {
  const f = useCurrentFrame();
  const col = PC[p];
  const hx = [900, 1290, 1440, 1620];
  const hw = [390, 140, 150, 230];
  const heads = ['block', `${p}s in it`, 'times', 'total'];
  return (
    <>
      {heads.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: hx[i], width: hw[i], top: 140, textAlign: i ? 'center' : 'left', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, head, 12), whiteSpace: 'nowrap' }}>{h}</div>
      ))}
      {rows.map((r, i) => {
        const y = 215 + 100 * i;
        const on = rowAt[i];
        const act = W(f, cur[i][0], cur[i][1], 8);
        const cell = (x: number, w: number, node: React.ReactNode, a: number, c = INK) => (
          <div style={{ position: 'absolute', left: x, width: w, top: y, height: 88, display: 'flex', alignItems: 'center', justifyContent: x === 920 ? 'flex-start' : 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: c, opacity: ease(f, a, 10) }}>{node}</div>
        );
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 880, top: y, width: 980, height: 88, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `5px solid ${act > 0.5 ? col : C.line}`, opacity: ease(f, on, 12) }} />
            {cell(920, 380, <Tex tex={r.block} size={50} />, on + 4)}
            {cell(1290, 140, r.per, on + 8, col)}
            {cell(1440, 150, `× ${r.times}`, on + 14)}
            {cell(1620, 230, <span style={{ background: col, color: '#fff', borderRadius: 16, padding: '0 22px' }}>{r.total}</span>, totAt[i])}
          </div>
        );
      })}
    </>
  );
};

const Sol1Twos: SceneComponent = ({ scene }) => {
  const t = (l: number, p = 0) => at(scene, l, p);
  const lit = [2, 4, 6, 8];
  const cur = lit.map((k, i): [number, number] => [t(1 + i, 0.15), t(2 + i, 0.15)]);
  return (
    <Bg>
      <Fig>
        <Stair
          tile={(k, _r, ff) => {
            const i = lit.indexOf(k);
            const cur2 = i >= 0 ? W(ff, t(1 + i, 0.15), i === 3 ? t(5, 0) : t(2 + i, 0.15), 8) : 0;
            return { ...tint(cur2, C.blue), o: i >= 0 ? 1 : 1 - 0.72 * ease(ff, t(0, 0.4), 10) };
          }}
        />
      </Fig>
      <PTable
        p={2}
        head={t(0, 0.5)}
        rows={[
          { block: '2', per: 1, times: 8, total: 8 },
          { block: T`4 = 2 \times 2`, per: 2, times: 6, total: 12 },
          { block: T`6 = 2 \times 3`, per: 1, times: 4, total: 4 },
          { block: T`8 = 2 \times 2 \times 2`, per: 3, times: 2, total: 6 },
        ]}
        rowAt={[t(1, 0.25), t(2, 0.2), t(3, 0.2), t(4, 0.2)]}
        totAt={[t(1, 0.6), t(2, 0.75), t(3, 0.7), t(4, 0.7)]}
        cur={cur}
      />
      <TexAt x={900} y={640} tex={T`8 + 12 + 4 + 6`} size={64} start={t(5, 0.05)} end={t(5, 0.6)} />
      <TexAt x={900} y={640} tex={T`8 + 12 + 4 + 6 = 30`} size={64} start={t(5, 0.6)} />
      <Tag x={900} y={750} color={C.blue} size={56} start={t(5, 0.7)}>thirty 2s</Tag>
    </Bg>
  );
};

const Sol1Rest: SceneComponent = ({ scene }) => {
  const t = (l: number, p = 0) => at(scene, l, p);
  const g = (k: number, f: number) => {
    const early = [3, 6, 9].includes(k) ? ease(f, t(0, 0.1), 8) * (1 - ease(f, t(2, 0), 8)) : 0;
    const late = k === 5 || k === 7 ? ease(f, t(2, k === 5 ? 0.0 : 0.55), 8) : 0;
    return Math.max(early, late);
  };
  return (
    <Bg>
      <Fig>
        <Stair tile={(k, r, f) => ({ ...tint(g(k, f), PC[[3, 6, 9].includes(k) ? 3 : k === 5 ? 5 : 7]), o: 1 - 0.72 * ease(f, t(0, 0.0), 10) * (1 - Math.min(1, g(k, f) * 1.6)) })} />
      </Fig>
      <PTable
        p={3}
        head={t(0, 0.0)}
        rows={[
          { block: '3', per: 1, times: 7, total: 7 },
          { block: T`6 = 2 \times 3`, per: 1, times: 4, total: 4 },
          { block: T`9 = 3 \times 3`, per: 2, times: 1, total: 2 },
        ]}
        rowAt={[t(0, 0.35), t(0, 0.7), t(1, 0.2)]}
        totAt={[t(0, 0.55), t(0, 0.9), t(1, 0.5)]}
        cur={[[t(0, 0.35), t(0, 0.7)], [t(0, 0.7), t(1, 0.2)], [t(1, 0.2), t(2, 0)]]}
      />
      <TexAt x={900} y={535} tex={T`7 + 4 + 2`} size={64} start={t(1, 0.55)} end={t(1, 0.72)} />
      <TexAt x={900} y={535} tex={T`7 + 4 + 2 = 13`} size={64} start={t(1, 0.72)} />
      <Tag x={1400} y={540} color={PC[3]} size={52} start={t(1, 0.82)}>thirteen 3s</Tag>
      <Tag x={900} y={640} color={PC[5]} size={52} start={t(2, 0.4)}>five 5s</Tag>
      <Tag x={1250} y={640} color={PC[7]} size={52} start={t(2, 0.85)}>three 7s</Tag>
      <TexAt x={900} y={750} tex={T`2^{30} \times 3^{13} \times 5^5 \times 7^3`} size={64} start={t(2, 0.93)} />
    </Bg>
  );
};

const Lane: React.FC<{ y: number; p: number; have: number; vals: number[]; odd?: number; a: number; b: number; tag: number; tagAt: number; head: number }> = ({ y, p, have, vals, odd, a, b, tag, tagAt, head }) => {
  const f = useCurrentFrame();
  const n = vals.length;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: PC[p], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, head, 10) }}>{p}</div>
      <Words x={150} y={y - 36} size={60} color={PC[p]} start={head}>{have}</Words>
      {vals.map((v, i) => (
        <NumChip key={v} x={340 + 80 * i} y={y} v={v} p={p} start={a + ((b - a) * i) / Math.max(1, n - 1)} />
      ))}
      {odd !== undefined && <NumChip x={340 + 80 * n} y={y} v={odd} p={p} start={b + 4} faded />}
      <Tag x={1620} y={y - 36} color={PC[p]} size={52} start={tagAt}>{tag}</Tag>
    </>
  );
};

const Sol1Even: SceneComponent = ({ scene }) => {
  const t = (l: number, p = 0) => at(scene, l, p);
  const ev = (n: number) => range(n / 2 + 1).map((i) => 2 * i);
  return (
    <Bg>
      <Words x={60} y={125} size={44} color={C.muted} start={t(0, 0.05)}>we have</Words>
      <Lane y={205} p={2} have={30} vals={ev(30)} a={t(0, 0.4)} b={t(0, 0.92)} tag={16} tagAt={t(1, 0.75)} head={t(0, 0.05)} />
      <Words x={340} y={255} size={44} color={C.muted} start={t(1, 0.4)}>0 pairs … 15 pairs</Words>
      <Lane y={365} p={3} have={13} vals={ev(12)} odd={13} a={t(2, 0.35)} b={t(2, 0.8)} tag={7} tagAt={t(2, 0.9)} head={t(0, 0.05)} />
      <Lane y={465} p={5} have={5} vals={ev(4)} odd={5} a={t(3, 0.1)} b={t(3, 0.28)} tag={3} tagAt={t(3, 0.4)} head={t(0, 0.05)} />
      <Lane y={565} p={7} have={3} vals={ev(2)} odd={3} a={t(3, 0.6)} b={t(3, 0.7)} tag={2} tagAt={t(3, 0.85)} head={t(0, 0.05)} />
      <TexAt x={340} y={650} tex={T`16 \times 7 = 112`} size={64} start={t(4, 0.55)} />
      <TexAt x={900} y={650} tex={T`3 \times 2 = 6`} size={64} start={t(5, 0.05)} />
      <TexAt x={340} y={750} tex={T`112 \times 6`} size={64} start={t(5, 0.35)} end={t(5, 0.74)} />
      <TexAt x={340} y={750} tex={T`112 \times 6 = 672`} size={64} start={t(5, 0.74)} />
      <Answer x={1640} y={740} value="C" start={t(5, 0.98)} chime={CHIME} />
    </Bg>
  );
};

// ---------- solution 2 ----------
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (l: number, p = 0) => at(scene, l, p);
  // [lower row, start frame] for each pair (r, r+1): tile r+1 of row r+1 is the extra block
  const pairs: [number, number][] = [[8, t(0, 0.3)], [6, t(2, 0.1)], [4, t(2, 0.55)], [2, t(3, 0.05)]];
  return (
    <Bg>
      <Fig>
        <Stair
          labels={() => 1}
          tile={(k, r, ff) => {
            for (const [a, s] of pairs) {
              const e = ease(ff, s, 10);
              if (r === a + 1 && k === a + 1 && e > 0.3) return { bg: `${C.amber}55`, stroke: C.amber, sc: 1 + 0.12 * Math.sin(Math.min(1, e) * Math.PI) + 0.06 * e };
              if ((r === a || r === a + 1) && e > 0.3) return { bg: `${C.violet}22`, stroke: C.violet };
            }
            return {};
          }}
        >
          {pairs.map(([a, s]) => (
            <path key={a} d={`M 862 ${py(a) - 22} H 884 V ${py(a + 1) + 22} H 862`} stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, s, 10) * (1 - ease(f, t(4, 0), 10))} />
          ))}
        </Stair>
      </Fig>
      <Words x={290} y={118} size={52} color={C.violet} start={t(3, 0.7)}>= 1</Words>
      <Show b={t(4, 0)}>
        <TexAt x={930} y={180} tex={T`8! \times 9! = (8!)^2 \times 9`} size={60} start={t(1, 0.35)} />
        <TexAt x={930} y={280} tex={T`6! \times 7! = (6!)^2 \times 7`} size={60} start={t(2, 0.4)} />
        <TexAt x={930} y={380} tex={T`4! \times 5! = (4!)^2 \times 5`} size={60} start={t(2, 0.85)} />
        <TexAt x={930} y={480} tex={T`2! \times 3! = (2!)^2 \times 3`} size={60} start={t(3, 0.4)} />
      </Show>
      <TexAt x={930} y={180} tex={T`9 \times 7 \times 5 \times 3`} size={64} start={t(4, 0.02)} end={t(4, 0.3)} />
      <TexAt x={930} y={180} tex={T`3^2 \times 7 \times 5 \times 3`} size={64} start={t(4, 0.3)} end={t(4, 0.58)} />
      <TexAt x={900} y={300} tex={T`\big(3 \times 8! \times 6! \times 4! \times 2!\big)^2`} size={60} start={t(4, 0.58)} />
      <TexAt x={900} y={500} tex={T`\times\; 7 \times 5 \times 3`} size={60} start={t(4, 0.62)} />
      <Tag x={930} y={405} color={C.violet} size={46} start={t(4, 0.7)}>big root</Tag>
      <Tag x={1330} y={405} color={C.green} size={46} start={t(4, 0.8)}>big square</Tag>
    </Bg>
  );
};

const Sol2Root: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (l: number, p = 0) => at(scene, l, p);
  const lp = [7, 5, 3];
  const cols = ['3', T`8!`, T`6!`, T`4!`, T`2!`];
  const rows: { p: number; cells: number[]; tot: number; range: string; ch: number }[] = [
    { p: 2, cells: [0, 7, 4, 3, 1], tot: 15, range: '0 to 15', ch: 16 },
    { p: 3, cells: [1, 2, 2, 1, 0], tot: 6, range: '0 to 6', ch: 7 },
    { p: 5, cells: [0, 1, 1, 0, 0], tot: 2, range: '0 to 2', ch: 3 },
    { p: 7, cells: [0, 1, 0, 0, 0], tot: 1, range: '0 to 1', ch: 2 },
  ];
  const rowAt = [t(2, 0.12), t(3, 0.1), t(3, 0.5), t(3, 0.75)];
  return (
    <Bg>
      <Show b={t(2, 0)}>
        {lp.map((p, i) => (
          <div key={p}>
            <RChip x={330 + 450 * i} y={250} p={p} start={t(0, 0.2 + 0.2 * i)} />
            <RChip x={450 + 450 * i} y={250} p={p} dashed start={t(0, 0.45 + 0.1 * i)} />
          </div>
        ))}
        <TexAt x={200} y={440} tex={T`n^2 \text{ divides big square} \;\Rightarrow\; n \text{ divides big root}`} size={56} start={t(1, 0.35)} />
      </Show>
      <Show a={t(2, 0)}>
        {cols.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: 310 + 150 * i, width: 150, top: 175, textAlign: 'center', opacity: ease(f, t(2, 0.05), 10) }}>
            <Tex tex={c} size={52} color={C.violet} />
          </div>
        ))}
        <Words x={1090} y={180} size={44} color={C.muted} start={t(2, 0.05)}>total</Words>
        {rows.map((r, ri) => {
          const y = 270 + 96 * ri;
          const a = rowAt[ri];
          const last = ri === 0 ? t(2, 0.92) : a + 24;
          return (
            <div key={ri}>
              <Words x={190} y={y + 8} size={56} color={PC[r.p]} start={a - 4}>{r.p}s</Words>
              {r.cells.map((v, ci) => (
                <div key={ci} style={{ position: 'absolute', left: 310 + 150 * ci + 25, top: y, width: 100, height: 80, borderRadius: 16, background: C.card, border: `4px solid ${v ? PC[r.p] : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: v ? INK : C.muted, opacity: ease(f, ri === 0 ? [t(2, 0.55), t(2, 0.66), t(2, 0.76), t(2, 0.83)][Math.max(0, ci - 1)] : a + 3 * ci, 8) }}>{v}</div>
              ))}
              <div style={{ position: 'absolute', left: 1075, top: y, width: 110, height: 80, borderRadius: 16, background: PC[r.p], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, last, 8) }}>{r.tot}</div>
              <Words x={1330} y={y + 10} size={48} color={C.muted} start={t(4, 0.08 + 0.05 * ri)}>{r.range}</Words>
              <Tag x={1520} y={y + 4} color={PC[r.p]} size={52} start={t(4, 0.55 + 0.12 * ri)}>{r.ch}</Tag>
            </div>
          );
        })}
        <Words x={200} y={680} size={48} color={PC[2]} start={t(2, 0.5)} end={t(4, 0)}>2s in 8!: 2→1, 4→2, 6→1, 8→3, total 7</Words>
        <Tag x={200} y={660} color={C.violet} size={50} start={t(4, 0.35)}>even or odd: both fine</Tag>
        <TexAt x={200} y={735} tex={T`16 \times 7 \times 3 \times 2 = 672`} size={64} start={t(5, 0.15)} />
        <Words x={900} y={740} size={64} color={C.green} start={t(5, 0.3)}>✓</Words>
        <Tag x={1000} y={747} color={C.amber} size={44} start={t(5, 0.5)}>Neighbors almost twins? Pair them.</Tag>
      </Show>
    </Bg>
  );
};

// ---------- traps ----------
const Dots: React.FC<{ x: number; y: number; n: number; color?: string }> = ({ x, y, n, color = PC[7] }) => (
  <>
    {range(n).map((i) => (
      <div key={i} style={{ position: 'absolute', left: x + 6 + 26 * i, top: y + 15, width: 20, height: 20, borderRadius: '50%', background: color }} />
    ))}
  </>
);
const MiniSplit: React.FC<{ x: number; y: number; a: number; b: number; start: number }> = ({ x, y, a, b, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }}>
      {[a, b].map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 130, top: y, width: 110, height: 52, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${C.muted}`, background: '#fff' }}>
          <Dots x={x * 0} y={0} n={n} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: x + 270, top: y - 8, fontSize: 56, fontWeight: 900, color: C.red }}>✗</div>
    </div>
  );
};

const TCard: React.FC<{ x: number; y: number; letter: string; val: string; a: number; b: number; children: React.ReactNode }> = ({ x, y, letter, val, a, b, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 350, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${C.red}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: 0.4 + 0.6 * W(f, a, b, 10) }}>
      <div style={{ position: 'absolute', left: 26, top: 14, display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 999, width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>{letter}</span>
        <span style={{ fontSize: 56, fontWeight: 900 }}>{val}</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (l: number, p = 0) => at(scene, l, p);
  const end = scene.frames + 100;
  return (
    <Bg>
      <TCard x={110} y={120} letter="A" val="336" a={0} b={t(2, 0)}>
        <TexAt x={26} y={100} tex={T`16 \times 7 \times 3 = 336`} size={52} start={t(0, 0.3)} />
        <div style={{ position: 'absolute', left: 540, top: 104, width: 200, height: 64, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${PC[7]}`, background: ease(f, t(1, 0.3), 8) > 0.5 ? PC[7] : 'transparent', color: ease(f, t(1, 0.3), 8) > 0.5 ? '#fff' : PC[7], fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t(0, 0.55), 10) }}>
          {ease(f, t(1, 0.3), 8) > 0.5 ? '× 2' : '× ?'}
        </div>
        <Words x={26} y={185} size={48} color={PC[7]} start={t(1, 0.1)}>7s: 0 or 2</Words>
        <TexAt x={26} y={255} tex={T`336 \times 2 = 672`} size={56} start={t(1, 0.55)} />
      </TCard>
      <TCard x={1010} y={120} letter="E" val="1,344" a={t(2, 0)} b={t(4, 0)}>
        <Words x={26} y={105} size={48} color={PC[7]} start={t(2, 0.3)}>7s:</Words>
        {[0, 1, 2, 3].map((v, i) => (
          <NumChip key={v} x={190 + 84 * i} y={140} v={v} p={7} start={t(2, 0.35 + 0.08 * i)} red={v % 2 ? t(3, 0.25) : 1e9} size={66} />
        ))}
        <TexAt x={26} y={190} tex={T`16 \times 7 \times 3 \times 4 = 1344`} size={52} start={t(2, 0.75)} />
        <MiniSplit x={30} y={275} a={1} b={0} start={t(3, 0.3)} />
        <MiniSplit x={400} y={275} a={2} b={1} start={t(3, 0.6)} />
      </TCard>
      <TCard x={110} y={490} letter="B" val="504" a={t(4, 0)} b={t(6, 0)}>
        <Words x={26} y={100} size={48} start={t(4, 0.35)}>forgot block 2: 8 copies</Words>
        {range(8).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 690, top: 90 + 30 * i, width: 28, height: 26, borderRadius: 6, background: C.blue, opacity: ease(f, t(4, 0.2 + 0.03 * i), 8) }} />
        ))}
        <Words x={660} y={190} size={90} color={C.red} start={t(4, 0.55)}>✗</Words>
        <TexAt x={26} y={175} tex={T`30 - 8 = 22`} size={52} start={t(5, 0.1)} />
        <TexAt x={26} y={255} tex={T`12 \times 7 \times 3 \times 2 = 504`} size={52} start={t(5, 0.5)} />
      </TCard>
      <TCard x={1010} y={490} letter="D" val="720" a={t(6, 0)} b={end}>
        <TexAt x={26} y={90} tex={T`720 \div 7`} size={56} start={t(6, 0.2)} />
        <Tag x={330} y={94} color={C.red} size={46} start={t(6, 0.32)}>not whole</Tag>
        <TexAt x={26} y={178} tex={T`16 \times \boxed{7} \times 3 \times 2`} size={52} start={t(6, 0.55)} color={INK} />
        <Words x={26} y={268} size={46} color={PC[3]} start={t(6, 0.62)}>the 3s give 7 choices</Words>
      </TCard>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y?: number; w?: number; m?: number }> = ({ y = 150, w = 960, m }) => <QCard x={900} y={y} w={w} size={48} m={m} n={7} />;

const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig>
      <Stair rows={7} />
    </Fig>
    <VCard m={at(scene, 1, 0.5)} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig>
      <Stair rows={7} />
    </Fig>
    <VCard y={110} w={960} />
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = (l: number, p = 0) => at(scene, l, p);
  const ev = (n: number) => range(n / 2 + 1).map((i) => 2 * i);
  const glow = (k: number, f: number) => ((k === 2 || k === 4 || k === 6) ? ease(f, t(0, 0.3 + 0.2 * (k / 2 - 1)), 8) : 0);
  return (
    <Bg>
      <Fig>
        <Stair
          rows={7}
          badges={[[2, t(0, 0.35)], [4, t(0, 0.6)], [6, t(0, 0.85)], [3, t(2, 0.1)], [5, t(3, 0.05)], [7, t(3, 0.5)]]}
          tile={(k, _r, f) => {
            const off = 1 - ease(f, t(2, 0), 8);
            if (k === 3 || k === 6) return tint(Math.max(glow(k, f) * off, ease(f, t(2, 0.1), 8) * (1 - ease(f, t(3, 0), 8))), PC[3]);
            if (k === 5) return tint(ease(f, t(3, 0.05), 8), PC[5]);
            if (k === 7) return tint(ease(f, t(3, 0.5), 8), PC[7]);
            return tint(glow(k, f) * off, C.blue);
          }}
        />
      </Fig>
      <TexAt x={900} y={160} tex={T`6 + 4 \times 2 + 2 = 6 + 8 + 2 = 16`} size={52} start={t(1, 0.1)} />
      {ev(16).map((v, i) => (
        <NumChip key={v} x={935 + 76 * i} y={265} v={v} p={2} start={t(1, 0.5 + 0.04 * i)} />
      ))}
      <Tag x={1620} y={230} color={PC[2]} size={52} start={t(1, 0.9)}>9</Tag>
      <TexAt x={900} y={330} tex={T`5 + 2 = 7`} size={52} start={t(2, 0.1)} />
      {ev(6).map((v, i) => (
        <NumChip key={v} x={935 + 76 * i} y={435} v={v} p={3} start={t(2, 0.5 + 0.06 * i)} />
      ))}
      <Tag x={1290} y={400} color={PC[3]} size={52} start={t(2, 0.88)}>4</Tag>
      {ev(2).map((v, i) => (
        <NumChip key={v} x={935 + 76 * i} y={545} v={v} p={5} start={t(3, 0.1 + 0.08 * i)} />
      ))}
      <Tag x={1140} y={510} color={PC[5]} size={52} start={t(3, 0.3)}>2</Tag>
      <Words x={1300} y={515} size={44} color={C.muted} start={t(3, 0.05)}>three 5s</Words>
      <NumChip x={935} y={645} v={0} p={7} start={t(3, 0.6)} />
      <Tag x={1000} y={610} color={PC[7]} size={52} start={t(3, 0.8)}>1</Tag>
      <Words x={1150} y={615} size={44} color={C.muted} start={t(3, 0.5)}>one 7</Words>
      <TexAt x={900} y={730} tex={T`9 \times 4 \times 2 \times 1 = 72`} size={64} start={t(4, 0.67)} />
      <Answer x={1730} y={740} value="72" start={t(4, 0.98)} chime={CHIME} />
    </Bg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const t = (l: number, p = 0) => at(scene, l, p);
  return (
    <Bg>
      <Fig>
        <Stair />
      </Fig>
      <Arrow start={t(0, 0.4)} />
      <Tag x={700} y={330} size={52} start={t(1, 0.3)}>even number of each prime (0 counts!)</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-square': Sol1Square,
  'sol1-columns': Sol1Columns,
  'sol1-twos': Sol1Twos,
  'sol1-rest': Sol1Rest,
  'sol1-even': Sol1Even,
  'sol2-pairs': Sol2Pairs,
  'sol2-root': Sol2Root,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// ---------- thumbnail: "Nine Rows, 22 Digits?" with the labelled staircase (no column counts, no answer) ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Nine Rows,', <span key="d">22 <span style={{ color: C.red }}>Digits?</span></span>]}>
    <svg viewBox="110 100 830 690" style={{ width: 640, height: 532 }}>
      <Stair labels={() => 1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
