import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-16-square-divisors-9-factorial';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const TEAL = '#14b8a6';
const PCOL = [C.blue, C.violet, C.amber, TEAL]; // primes 2, 3, 5, 7
const PNUM = [2, 3, 5, 7];
const cl = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b
/** Value of the last [frame, value] pair whose frame has passed (stepping, never tweening). */
const stepAt = <T,>(f: number, pairs: [number, T][], init: T): T => {
  let v = init;
  for (const [t, x] of pairs) if (f >= t) v = x;
  return v;
};

// ---------- small building blocks ----------
const Card: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; w?: number; color?: string; size?: number; start: number; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, color = C.violet, size = 44, start, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o, ...style }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; o?: number }> = ({ x, y, tex, size = 56, color = INK, start, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; o?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, size = 48, color = INK, start, o = 1, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const CHOICES = [8, 10, 12, 16, 30];

/** The five choice chips in one row. `lit(i)` = frame chip i lights up; `ring(i)` = outline colour. */
const ChoiceRow: React.FC<{ x: number; y: number; show: number; lit?: (i: number) => number; ring?: (i: number) => string | undefined; size?: number; o?: number }> = ({ x, y, show, lit, ring, size = 52, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, show), opacity: ease(f, show, 14) * o }}>
      {CHOICES.map((c, i) => {
        const on = lit ? ease(f, lit(i), 8) : 1;
        const rc = ring?.(i);
        return (
          <div key={i} style={{ boxSizing: 'border-box', background: C.card, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, border: `6px solid ${rc ?? (lit && on > 0.5 ? C.primary : 'transparent')}`, opacity: 0.45 + 0.55 * on, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 38, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The question text. `m` = highlight-sweep start frames [9!, perfect squares, positive divisors]. */
const QText: React.FC<{ m?: number[]; size: number; n?: 9 | 10 }> = ({ m, size, n = 9 }) => {
  const g = (i: number) => (m ? m[i] : 1e9);
  const t = size * 1.1;
  return (
    <>
      How many <Mark on={g(2)}>positive divisors</Mark> of{' '}
      <span style={{ whiteSpace: 'nowrap' }}>
        <Mark on={g(0)}>
          <Tex tex={`${n}!`} size={t} />
        </Mark>{' '}
        <Tex tex={n === 9 ? '= 1 \\cdot 2 \\cdot 3 \\cdots 9' : '= 1 \\cdot 2 \\cdot 3 \\cdots 10'} size={t} />
      </span>{' '}
      are <Mark on={g(1)}>perfect squares</Mark>?
    </>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; m?: number[]; o?: number; n?: 9 | 10 }> = ({ x, y, w, size, start = -20, m, o, n }) => (
  <Card x={x} y={y} w={w} start={start} o={o} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
    <QText m={m} size={size} n={n} />
  </Card>
);

/** A row of tokens that pop in left to right between frames a and b. */
const FRow: React.FC<{ x: number; y: number; tokens: string[]; a: number; b: number; size?: number; hi?: (i: number) => boolean; o?: number; center?: boolean }> = ({ x, y, tokens, a, b, size = 72, hi, o = 1, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? 1920 : undefined, justifyContent: center ? 'center' : undefined, top: y, display: 'flex', gap: size * 0.22, alignItems: 'center', fontSize: size, fontWeight: 900, opacity: o, whiteSpace: 'nowrap' }}>
      {tokens.map((t, i) => {
        const s = ease(f, a + ((b - a) * i) / Math.max(1, tokens.length - 1), 8);
        const op = /^[×=⋯]$/.test(t);
        const h = hi?.(i);
        return (
          <span key={i} style={{ opacity: s, transform: `translateY(${(1 - s) * 16}px)`, color: h ? C.red : op ? C.muted : INK, background: h ? 'rgba(239,67,67,0.12)' : undefined, borderRadius: 14, padding: h ? '0 10px' : undefined }}>
            {t === '9!' || t === '10!' ? <Tex tex={t} size={size} /> : t}
          </span>
        );
      })}
    </div>
  );
};

// ---------- prime dots and Figure B (the prime columns), SVG in stage coordinates ----------
const PDot: React.FC<{ cx: number; cy: number; p: number; r?: number; filled?: boolean; o?: number; glow?: boolean; start?: number; digit?: boolean; stroke?: string }> = ({ cx, cy, p, r = 22, filled = true, o = 1, glow, start = -100, digit = true, stroke }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 8);
  const col = stroke ?? PCOL[p];
  return (
    <g opacity={o * s} transform={`translate(${cx} ${cy}) scale(${0.4 + 0.6 * s})`}>
      {glow && <circle r={r + 10} fill={col} opacity={0.3} />}
      <circle r={r} fill={filled ? col : '#fff'} stroke={col} strokeWidth={filled ? 0 : 4} opacity={filled ? 1 : 0.35} />
      {digit && (
        <text y={r * 0.38} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.15} fill={filled ? '#fff' : col} opacity={filled ? 1 : 0.5}>
          {PNUM[p]}
        </text>
      )}
    </g>
  );
};

const COLX = [260, 480, 700, 920];
const colY = (k: number) => 738 - k * 62; // centre of the k-th dot (0 = bottom)

const Cols: React.FC<{
  tx?: number; ty?: number; s?: number; o?: number;
  counts?: number[]; dots?: boolean; start?: (i: number, k: number) => number;
  filled?: number[]; brackets?: (number | null)[]; extra?: { col: number; n: number; start: number }[]; grey?: number[];
  head?: number; hcounts?: number[]; blabel?: boolean;
}> = ({ tx = 0, ty = 0, s = 1, o = 1, counts = [7, 4, 1, 1], dots = true, start, filled, brackets, extra, grey, head = -100, hcounts, blabel = true }) => {
  const f = useCurrentFrame();
  const hc = hcounts ?? counts;
  const hp = ease(f, head, 12);
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>
      {COLX.map((cx, i) => (
        <g key={i}>
          <g opacity={hp}>
            <text x={cx - 6} y={268} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={PCOL[i]}>
              {PNUM[i]}s
            </text>
            <circle cx={cx + 40} cy={250} r={30} fill={PCOL[i]} />
            <text x={cx + 40} y={265} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={40} fill="#fff">
              {hc[i]}
            </text>
          </g>
          {dots &&
            range(counts[i]).map((k) => {
              const fl = filled ? k < filled[i] : true;
              const gr = grey && k >= counts[i] - grey[i];
              return <PDot key={k} cx={cx} cy={colY(k)} p={i} filled={fl && !gr} o={gr ? 0.5 : 1} stroke={gr ? C.muted : undefined} start={start ? start(i, k) : -100} />;
            })}
          {brackets && brackets[i] !== null && brackets[i] !== undefined && (
            <g>
              {brackets[i]! > 0 && <path d={`M ${cx - 32} ${colY(brackets[i]! - 1) - 28} H ${cx - 44} V ${colY(0) + 28} H ${cx - 32}`} stroke={C.green} strokeWidth={8} fill="none" strokeLinecap="round" />}
              {blabel && (
                <text x={cx - 58} y={brackets[i]! > 0 ? (colY(brackets[i]! - 1) + colY(0)) / 2 + 14 : colY(0) + 14} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={C.green}>
                  use {brackets[i]}
                </text>
              )}
            </g>
          )}
        </g>
      ))}
      {extra?.map((e, j) => (
        <g key={j}>
          {range(e.n).map((q) => (
            <PDot key={q} cx={COLX[e.col]} cy={colY(counts[e.col] + q)} p={e.col} filled={false} stroke={C.red} start={e.start + q * 4} digit={false} o={1} />
          ))}
          <g opacity={ease(f, e.start + 6, 8)}>
            <text x={COLX[e.col] + 42} y={colY(counts[e.col] + e.n - 1) + 16} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.red}>
              ✗
            </text>
          </g>
        </g>
      ))}
    </g>
  );
};

/** One line of choice chips: "2s  [0][2][4][6]  4 choices". `lit(j)` = frame chip j lights; `red(j)` = frame it turns red. */
const ChoiceLine: React.FC<{ x: number; y: number; p: number; vals: number[]; show: number; lit: (j: number) => number; tag: string; tagAt: number; red?: (j: number) => number; o?: number; sub?: string }> = ({ x, y, p, vals, show, lit, tag, tagAt, red, o = 1, sub }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, show), opacity: ease(f, show, 14) * o }}>
      <div style={{ width: 84, fontSize: 56, fontWeight: 900, color: PCOL[p] }}>{PNUM[p]}s</div>
      {vals.map((v, j) => {
        const on = ease(f, lit(j), 8);
        const rd = red ? ease(f, red(j), 8) : 0;
        const col = rd > 0.5 ? C.red : PCOL[p];
        return (
          <div key={j} style={{ width: 68, height: 68, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${on > 0.5 ? col : C.line}`, background: on > 0.5 ? col : '#fff', color: on > 0.5 ? '#fff' : C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.12 * Math.sin(Math.min(1, on) * Math.PI)})` }}>
            {v}
          </div>
        );
      })}
      {sub && <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginLeft: 10, opacity: ease(f, tagAt - 4, 10) }}>{sub}</div>}
      <div style={{ marginLeft: 14, background: PCOL[p], color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 44, fontWeight: 900, opacity: ease(f, tagAt, 10), transform: `translateX(${(1 - ease(f, tagAt, 10)) * 20}px)` }}>{tag}</div>
    </div>
  );
};

// ---------- the square table (columns = how many 2s, rows = how many 3s) ----------
const TBL = [
  [1, 4, 16, 64],
  [9, 36, 144, 576],
  [81, 324, 1296, 5184],
];
const SqTable: React.FC<{ x: number; y: number; cw: number; ch: number; font: number; row: (r: number) => number; head: number; grey?: string[]; hi?: string; hiAt?: number; o?: number; arrow?: number; labels?: boolean }> = ({ x, y, cw, ch, font, row, head, grey = [], hi, hiAt = 0, o = 1, arrow, labels = true }) => {
  const f = useCurrentFrame();
  const hw = font + 40;
  const hh = ch;
  const hp = ease(f, head, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y - hh * 0.0, width: hw + 4 * cw, height: hh, opacity: hp * o }}>
        {[0, 2, 4, 6].map((v, c) => (
          <div key={c} style={{ position: 'absolute', left: hw + c * cw, width: cw, height: hh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: C.blue }}>{v}</div>
        ))}
        {labels && <div style={{ position: 'absolute', left: hw, width: 4 * cw, top: -font * 1.0, textAlign: 'center', fontSize: Math.max(44, font * 0.85), fontWeight: 900, color: C.blue }}>twos</div>}
      </div>
      {TBL.map((rw, r) => {
        const p = ease(f, row(r), 12);
        return (
          <div key={r} style={{ position: 'absolute', left: x, top: y + hh + r * ch + (1 - p) * -30, width: hw + 4 * cw, height: ch, opacity: p * o }}>
            <div style={{ position: 'absolute', left: 0, width: hw, height: ch, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: C.violet }}>{[0, 2, 4][r]}</div>
            {rw.map((v, c) => {
              const key = `${r}-${c}`;
              const g = grey.includes(key);
              const h = hi === key;
              const hp2 = h ? ease(f, hiAt, 10) : 0;
              return (
                <div key={c} style={{ position: 'absolute', left: hw + c * cw + 5, top: 5, width: cw - 10, height: ch - 10, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `5px solid ${h && hp2 > 0.3 ? C.primary : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: INK, opacity: g && !(h && hp2 > 0.3) ? 0.22 : 1, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * hp2})` }}>
                  {v}
                </div>
              );
            })}
          </div>
        );
      })}
      {labels && (
        <div style={{ position: 'absolute', left: x - 10, top: y + hh + ch * 3 + 4, fontSize: Math.max(44, font * 0.85), fontWeight: 900, color: C.violet, opacity: hp * o }}>threes ↑</div>
      )}
      {arrow !== undefined &&
        [0, 1].map((r) => (
          <div key={r} style={{ position: 'absolute', left: x + hw + 4 * cw + 24, top: y + hh + (r + 1) * ch - 40, display: 'flex', alignItems: 'center', gap: 8, fontSize: 52, fontWeight: 900, color: C.violet, opacity: ease(f, arrow + r * 6, 10) * o }}>
            <span style={{ fontSize: 56 }}>↓</span> × 9
          </div>
        ))}
    </>
  );
};

// ---------- intro / question hook ----------
const HookRow: React.FC<{ scene: Scene; fadeOut?: number; live?: boolean }> = ({ scene, fadeOut = 1e6, live = true }) => {
  const f = useCurrentFrame();
  const a = live ? at(scene, 0, 0.06) : -100;
  const b = live ? at(scene, 0, 0.46) : -90;
  const chipAt = live ? at(scene, 0, 0.62) : -100;
  const wig = Math.sin((f - chipAt) / 3) * 8 * (1 - ease(f, chipAt + 6, 24));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, fadeOut, 14) }}>
      <FRow x={0} y={540} center tokens={['1', '×', '2', '×', '3', '×', '4', '×', '5', '×', '6', '×', '7', '×', '8', '×', '9']} a={a} b={b} size={80} />
      <Tag x={620} y={690} w={680} color={C.amber} size={76} start={chipAt} style={{ textAlign: 'center' }}>
        160 divisors <span style={{ display: 'inline-block', transform: `rotate(${wig}deg)` }}>!</span>
      </Tag>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={130} y={140} w={1660} size={48} />
    <ChoiceRow x={130} y={355} show={-20} />
    <HookRow scene={scene} />
  </Bg>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={130} y={140} w={1660} size={48} m={[at(scene, 1, 0.5), at(scene, 3, 0.65), at(scene, 3, 0.15)]} />
      <ChoiceRow x={130} y={355} show={-20} lit={(i) => at(scene, 4, 0.1 + i * 0.17)} />
      <HookRow scene={scene} fadeOut={at(scene, 1, 0.0)} live={false} />
      <Words x={130} y={520} size={64} start={at(scene, 1, 0.55)}>
        <Tex tex="9!" size={70} /> = nine factorial
      </Words>
      <div style={{ opacity: ease(f, at(scene, 2, 0.1), 8) }}>
        <FRow x={130} y={660} tokens={['9!', '=', '1', '×', '2', '×', '3', '×', '⋯', '×', '9']} a={at(scene, 2, 0.3)} b={at(scene, 2, 0.9)} size={76} />
      </div>
    </Bg>
  );
};

// ---------- asked ----------
const DotSquare: React.FC<{ cx: number; cy: number; start: number }> = ({ cx, cy, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <g opacity={p}>
      <rect x={cx - 70} y={cy - 70} width={140} height={140} rx={14} fill={C.primarySoft} stroke={C.primary} strokeWidth={5} />
      {[0, 1].flatMap((i) => [0, 1].map((j) => <circle key={`${i}${j}`} cx={cx - 30 + j * 60} cy={cy - 30 + i * 60} r={16} fill={C.primary} />))}
    </g>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={130} y={125} w={1660} size={36} start={-20} />
    <Card x={130} y={280} w={810} start={at(scene, 0, 0.1)} color={C.violet} style={{ height: 290 }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.violet }}>divisor</div>
      <div style={{ marginTop: 14 }}>
        <Tex tex="9! \div \text{divisor}" size={60} />
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, marginTop: 8 }}>nothing left over ✓</div>
    </Card>
    <Card x={980} y={280} w={810} start={at(scene, 1, 0.1)} color={C.primary} style={{ height: 290 }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.primary }}>perfect square</div>
      <div style={{ marginTop: 14 }}>
        <Tex tex="4 = 2 \times 2" size={64} />
      </div>
    </Card>
    <Stage>
      <DotSquare cx={1670} cy={460} start={at(scene, 1, 0.45)} />
    </Stage>
    {/* 4 and 10 */}
    <Card x={130} y={610} w={1660} start={at(scene, 2, 0.05)} style={{ height: 230, padding: '16px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 100, whiteSpace: 'nowrap' }}>
        <Tex tex="4" size={72} />
        <span style={{ fontSize: 46, fontWeight: 800 }}>divides ✓ &nbsp; square ✓</span>
        <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 46, fontWeight: 900, opacity: ease(useCurrentFrame(), at(scene, 2, 0.3), 10) }}>counts</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 100, whiteSpace: 'nowrap', opacity: ease(useCurrentFrame(), at(scene, 2, 0.5), 12) }}>
        <Tex tex="10 = 2 \times 5" size={64} />
        <span style={{ fontSize: 46, fontWeight: 800 }}>divides ✓ &nbsp; square ✗</span>
        <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 46, fontWeight: 900, opacity: ease(useCurrentFrame(), at(scene, 2, 0.8), 10) }}>no</span>
      </div>
    </Card>
  </Bg>
);

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={110} y={150} w={1040} size={46} start={-20} />
    <ChoiceRow x={110} y={560} show={-20} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1: count the primes (Figure A: the factor strip) ----------
const DEC: number[][] = [[], [0], [1], [0, 0], [2], [0, 1], [3], [0, 0, 0], [1, 1]]; // prime indices of 1..9
const TILEX = (i: number) => 150 + i * 180;

type ADot = { tile: number; j: number; p: number; k: number; order: number };
const A_DOTS: ADot[] = (() => {
  const cnt = [0, 0, 0, 0];
  const out: ADot[] = [];
  DEC.forEach((ps, ti) => ps.forEach((p, j) => out.push({ tile: ti, j, p, k: cnt[p]++, order: out.length })));
  return out;
})();

const Sol1Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fly = at(scene, 6, 0.04);
  const tilesO = 1 - ease(f, fly + 26, 14);
  // when each tile's own dots show (line 2) ; singles at 0.05
  const DOTF = [0, 0.04, 0.04, 0.26, 0.04, 0.5, 0.04, 0.74, 0.96]; // line-2 fraction per tile (index 0 = tile 1)
  const dotAt = (tile: number) => at(scene, 1, DOTF[tile]);
  const wBlue = [at(scene, 2, 0), at(scene, 3, 0)];
  const wViol = [at(scene, 4, 0), at(scene, 5, 0)];
  const wAmb = [at(scene, 5, 0), at(scene, 6, 0)];
  const win = (p: number) => {
    const w = p === 0 ? wBlue : p === 1 ? wViol : wAmb;
    return f >= w[0] && f < w[1];
  };
  const anyWin = [0, 1, 2, 3].some((p) => win(p));
  const tagTimes: Record<number, number> = { 1: at(scene, 2, 0.22), 3: at(scene, 2, 0.45), 5: at(scene, 2, 0.68), 7: at(scene, 2, 0.9) }; // blue: tiles 2,4,6,8 (index 1,3,5,7)
  const blueN: Record<number, number> = { 1: 1, 3: 2, 5: 1, 7: 3 };
  const violTimes: Record<number, number> = { 2: at(scene, 4, 0.28), 5: at(scene, 4, 0.5), 8: at(scene, 4, 0.8) };
  const violN: Record<number, number> = { 2: 1, 5: 1, 8: 2 };
  return (
    <Bg>
      <Stage>
        <g opacity={tilesO}>
          {range(9).map((i) => {
            const s = ease(f, at(scene, 0, 0.18 + i * 0.07), 10);
            return (
              <g key={i} opacity={s} transform={`translate(0 ${(1 - s) * -16})`}>
                <rect x={TILEX(i)} y={150} width={150} height={110} rx={22} fill="#fff" stroke={C.line} strokeWidth={5} />
                <text x={TILEX(i) + 75} y={150 + 76} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={INK}>
                  {i + 1}
                </text>
              </g>
            );
          })}
        </g>
        {A_DOTS.map((d) => {
          const sx = TILEX(d.tile) + 75;
          const sy = 322 + d.j * 54;
          const dx = COLX[d.p];
          const dy = colY(d.k);
          const m = ease(f, fly + d.order * 2, 30);
          const x = sx + (dx - sx) * m;
          const y = sy + (dy - sy) * m;
          const ds = dotAt(d.tile);
          const dim = anyWin && !win(d.p) ? 0.28 : 1;
          return <PDot key={d.order} cx={x} cy={y} p={d.p} start={ds} o={dim} glow={win(d.p) && m < 0.01} />;
        })}
      </Stage>
      <Words x={TILEX(0)} y={290} w={150} size={40} color={C.muted} weight={800} start={at(scene, 1, 0.05)} align="center" o={tilesO}>
        no primes
      </Words>
      <Tag x={560} y={470} w={800} size={48} color={C.primary} start={at(scene, 0, 0.55)} o={W(0, at(scene, 2, 0), f) * tilesO}>
        primes = building blocks
      </Tag>
      {/* count tags */}
      {Object.entries(blueN).map(([ti, n]) => (
        <Tag key={`b${ti}`} x={TILEX(+ti) + 95} y={300} w={56} size={38} color={C.blue} start={tagTimes[+ti]} o={W(0, wBlue[1] + 4, f) * tilesO} style={{ padding: '4px 0', borderRadius: 28 }}>
          {n}
        </Tag>
      ))}
      {Object.entries(violN).map(([ti, n]) => (
        <Tag key={`v${ti}`} x={TILEX(+ti) + 95} y={300} w={56} size={38} color={C.violet} start={violTimes[+ti]} o={W(0, wViol[1] + 4, f) * tilesO} style={{ padding: '4px 0', borderRadius: 28 }}>
          {n}
        </Tag>
      ))}
      <Tag x={TILEX(4) - 5} y={366} w={160} size={40} color={C.amber} start={at(scene, 5, 0.3)} o={tilesO}>
        one 5
      </Tag>
      <Tag x={TILEX(6) - 5} y={366} w={160} size={40} color={TEAL} start={at(scene, 5, 0.6)} o={tilesO}>
        one 7
      </Tag>
      {/* tally rows */}
      <div style={{ opacity: tilesO }}>
        <TexAt x={150} y={560} tex="1 + 2 + 1 + 3 = 7" size={68} start={at(scene, 3, 0.1)} />
        <Tag x={880} y={566} color={C.blue} size={48} start={at(scene, 3, 0.7)}>
          seven 2s
        </Tag>
        <TexAt x={150} y={690} tex="1 + 1 + 2 = 4" size={68} start={at(scene, 4, 0.55)} />
        <Tag x={880} y={696} color={C.violet} size={48} start={at(scene, 4, 0.88)}>
          four 3s
        </Tag>
      </div>
      {/* columns arrive */}
      <Stage>
        <Cols dots={false} head={fly} />
      </Stage>
      <TexAt x={1080} y={310} tex={`9! = ${cl(C.blue, '2^7')} \\cdot ${cl(C.violet, '3^4')} \\cdot ${cl(C.amber, '5')} \\cdot ${cl(TEAL, '7')}`} size={64} start={at(scene, 6, 0.55)} />
      <Words x={1080} y={420} size={44} start={at(scene, 6, 0.65)}>
        <span style={{ color: C.blue }}>seven 2s</span> · <span style={{ color: C.violet }}>four 3s</span> ·
      </Words>
      <Words x={1080} y={480} size={44} start={at(scene, 6, 0.8)}>
        <span style={{ color: C.amber }}>one 5</span> · <span style={{ color: TEAL }}>one 7</span>
      </Words>
    </Bg>
  );
};

// ---------- sol1-even ----------
const Sol1Even: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // positions of the four dots (blue, violet, blue, violet)
  const Lp: [number, number][] = [[1170, 360], [1240, 360], [1410, 360], [1480, 360]]; // two (2 . 3) groups
  const Rp: [number, number][] = [[1170, 360], [1410, 360], [1240, 360], [1480, 360]]; // regrouped: blues left, violets right
  const m2 = ease(f, at(scene, 1, 0.1), 24);
  const pile: [number, number][] = [[1230, 335], [1330, 400], [1275, 440], [1370, 350]];
  const half: [number, number][] = [[1170, 380], [1240, 380], [1410, 380], [1480, 380]]; // order: blue, violet, blue, violet
  const m3 = ease(f, at(scene, 2, 0.3), 26);
  const l2 = 1 - ease(f, at(scene, 2, 0), 10);
  const l1 = 1 - ease(f, at(scene, 2, 0), 10);
  const pc = [0, 1, 0, 1];
  return (
    <Bg>
      <Stage>
        <Cols head={-100} />
      </Stage>
      <div style={{ opacity: l1 }}>
        <TexAt x={1070} y={170} tex={`6 \\times 6 = (${cl(C.blue, '2')} \\cdot ${cl(C.violet, '3')}) \\times (${cl(C.blue, '2')} \\cdot ${cl(C.violet, '3')})`} size={58} start={at(scene, 0, 0.3)} />
      </div>
      <Stage>
        {/* L1/L2 groups */}
        <g opacity={l2}>
          <rect x={1135} y={320} width={170} height={84} rx={20} fill="none" stroke={C.line} strokeWidth={5} opacity={(1 - m2) * ease(f, at(scene, 0, 0.55), 10)} />
          <rect x={1375} y={320} width={170} height={84} rx={20} fill="none" stroke={C.line} strokeWidth={5} opacity={(1 - m2) * ease(f, at(scene, 0, 0.7), 10)} />
          {Lp.map((p, i) => {
            const q = Rp[i];
            return <PDot key={i} cx={p[0] + (q[0] - p[0]) * m2} cy={p[1]} p={pc[i]} r={30} start={at(scene, 0, 0.5 + i * 0.1)} />;
          })}
        </g>
        {/* L3 pile -> halves */}
        <g opacity={1 - l2}>
          <ellipse cx={1300} cy={390} rx={150} ry={80} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={1 - m3} />
          <rect x={1135} y={340} width={170} height={84} rx={20} fill="none" stroke={C.green} strokeWidth={5} opacity={m3} />
          <rect x={1375} y={340} width={170} height={84} rx={20} fill="none" stroke={C.green} strokeWidth={5} opacity={m3} />
          {pc.map((p, i) => (
            <PDot key={i} cx={pile[i][0] + (half[i][0] - pile[i][0]) * m3} cy={pile[i][1] + (half[i][1] - pile[i][1]) * m3} p={p} r={30} start={at(scene, 2, 0.02)} />
          ))}
          <text x={1340} y={402} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.muted} opacity={m3}>
            ×
          </text>
        </g>
      </Stage>
      <Words x={1070} y={440} size={48} color={C.blue} start={at(scene, 1, 0.12)} o={l2}>
        2s: 2 (even)
      </Words>
      <Words x={1070} y={510} size={48} color={C.violet} start={at(scene, 1, 0.28)} o={l2}>
        3s: 2 (even)
      </Words>
      <Words x={1070} y={600} size={48} start={at(scene, 1, 0.55)} o={l2}>
        squaring doubles every count
      </Words>
      <Words x={1070} y={520} size={54} color={C.green} start={at(scene, 2, 0.62)}>
        half × half = a square ✓
      </Words>
    </Bg>
  );
};

// ---------- sol1-choose ----------
const Sol1Choose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tbl = ease(f, at(scene, 5, 0.0), 14);
  const figO = 1 - tbl;
  const b0 = stepAt<number | null>(f, [[at(scene, 1, 0.28), 0], [at(scene, 1, 0.4), 2], [at(scene, 1, 0.52), 4], [at(scene, 1, 0.64), 6]], null);
  const b1 = stepAt<number | null>(f, [[at(scene, 2, 0.28), 0], [at(scene, 2, 0.46), 2], [at(scene, 2, 0.64), 4]], null);
  const eq = at(scene, 4, 0.62);
  const rows = 1 - tbl;
  return (
    <Bg>
      <Stage>
        <Cols o={figO} brackets={[b0, b1, null, null]} extra={[{ col: 2, n: 1, start: at(scene, 3, 0.1) }, { col: 3, n: 1, start: at(scene, 3, 0.6) }]} head={-100} />
      </Stage>
      <div style={{ opacity: rows }}>
        <Words x={1080} y={150} size={52} start={at(scene, 0, 0.3)}>
          even number of each prime
        </Words>
        <ChoiceLine x={1080} y={250} p={0} vals={[0, 2, 4, 6]} show={at(scene, 1, 0.1)} lit={(j) => at(scene, 1, 0.3 + j * 0.12)} tag="4 choices" tagAt={at(scene, 1, 0.88)} />
        <ChoiceLine x={1080} y={360} p={1} vals={[0, 2, 4]} show={at(scene, 2, 0.1)} lit={(j) => at(scene, 2, 0.3 + j * 0.18)} tag="3 choices" tagAt={at(scene, 2, 0.85)} />
        <ChoiceLine x={1080} y={470} p={2} vals={[0]} show={at(scene, 3, 0.35)} lit={(j) => at(scene, 3, 0.5 + j)} tag="1 choice" tagAt={at(scene, 3, 0.55)} />
        <ChoiceLine x={1080} y={580} p={3} vals={[0]} show={at(scene, 3, 0.75)} lit={(j) => at(scene, 3, 0.8 + j)} tag="1 choice" tagAt={at(scene, 3, 0.85)} />
        <Words x={560} y={455} w={300} size={44} color={C.red} start={at(scene, 3, 0.12)} o={W(0, at(scene, 3, 0.7), f)} align="center">
          two 5s<br />won&apos;t fit
        </Words>
        <Words x={1080} y={735} size={44} color={C.muted} start={at(scene, 1, 0.55)} o={W(0, at(scene, 2, 0), f)}>
          0 = leave them all out
        </Words>
        <TexAt x={1080} y={735} tex={`${cl(C.blue, '4')} \\times ${cl(C.violet, '3')} \\times ${cl(C.amber, '1')} \\times ${cl(TEAL, '1')} = ${f >= eq ? '12' : '\\;\\;'}`} size={66} start={at(scene, 4, 0.05)} />
        <Confetti x={1720} y={590} start={at(scene, 4, 0.85)} seed={5} />
        <Answer x={1720} y={590} value="C" start={at(scene, 4, 0.85)} chime={CHIME} />
      </div>
      <SqTable x={250} y={190} cw={300} ch={118} font={60} head={at(scene, 5, 0.02)} row={(r) => at(scene, 5, [0.2, 0.62, 0.8][r])} arrow={at(scene, 5, 0.6)} o={tbl} />
      <Tag x={250} y={745} color={C.green} size={50} start={at(scene, 5, 0.04)} o={tbl}>
        12 squares
      </Tag>
    </Bg>
  );
};

// ---------- sol1-hook ----------
const Sol1Hook: SceneComponent = ({ scene }) => (
  <Bg>
    <SqTable x={90} y={210} cw={150} ch={86} font={48} head={-100} row={() => -100} labels />
    <ChoiceLine x={820} y={190} p={0} vals={[0, 1, 2, 3, 4, 5, 6, 7]} show={at(scene, 0, 0.35)} lit={(j) => at(scene, 0, 0.4 + j * 0.05)} tag="8 choices" tagAt={at(scene, 1, 0.1)} />
    <ChoiceLine x={820} y={300} p={1} vals={[0, 1, 2, 3, 4]} show={at(scene, 0, 0.7)} lit={(j) => at(scene, 0, 0.78 + j * 0.05)} tag="5 choices" tagAt={at(scene, 1, 0.3)} />
    <ChoiceLine x={820} y={410} p={2} vals={[0, 1]} show={at(scene, 1, 0.5)} lit={(j) => at(scene, 1, 0.55 + j * 0.1)} tag="2 choices" tagAt={at(scene, 1, 0.82)} sub="in / out" />
    <ChoiceLine x={820} y={520} p={3} vals={[0, 1]} show={at(scene, 1, 0.6)} lit={(j) => at(scene, 1, 0.65 + j * 0.1)} tag="2 choices" tagAt={at(scene, 1, 0.9)} sub="in / out" />
    <TexAt x={820} y={650} tex={`${cl(C.blue, '8')} \\times ${cl(C.violet, '5')} \\times ${cl(C.amber, '2')} \\times ${cl(TEAL, '2')} = 160`} size={66} start={at(scene, 2, 0.12)} />
    <Tag x={90} y={640} color={C.amber} size={52} start={at(scene, 2, 0.45)}>
      160 divisors
    </Tag>
    <Tag x={90} y={730} color={C.green} size={52} start={at(scene, 2, 0.75)}>
      12 squares
    </Tag>
  </Bg>
);

// ---------- solution 2: list the square roots ----------
const QBox: React.FC<{ x: number; y: number; ps: number[]; start: number; o?: number }> = ({ x, y, ps, start, o = 1 }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12);
  return (
    <g opacity={a * o} transform={`translate(0 ${(1 - a) * 14})`}>
      <rect x={x} y={y} width={340} height={110} rx={22} fill="#fff" stroke={C.muted} strokeWidth={5} />
      <text x={x + 52} y={y + 76} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={INK}>
        ?
      </text>
      {ps.map((p, i) => (
        <PDot key={i} cx={x + 112 + i * 44} cy={y + 55} p={p} r={20} />
      ))}
    </g>
  );
};

const PAIRS: [number, number][] = [[1, 72], [2, 36], [3, 24], [4, 18], [6, 12], [8, 9]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr: number) => at(scene, i, fr);
  // phases of the two boxes: [primes, from, to]
  const phases: [number[], number, number][] = [
    [[0, 0, 0], t(1, 0.08), t(1, 0.52)],
    [[0, 0, 0, 0], t(1, 0.52), t(1, 0.85)],
    [[0, 0, 0], t(1, 0.85), t(2, 0.05)],
    [[0, 0, 0, 1, 1], t(2, 0.05), t(4, 0)],
  ];
  const boxesO = 1 - ease(f, t(4, 0.02), 10);
  const ph = phases.find((q) => f >= q[1] && f < q[2]);
  const b1 = f >= t(2, 0.1) && f < t(3, 0) ? 4 : null;
  const b0f = f >= t(1, 0.1) && f < t(1, 0.52) ? 6 : null;
  const ex: { col: number; n: number; start: number }[] = [];
  if (f >= t(1, 0.52) && f < t(1, 0.85)) ex.push({ col: 0, n: 1, start: t(1, 0.56) });
  if (f >= t(3, 0.1) && f < t(3, 0.52)) ex.push({ col: 2, n: 1, start: t(3, 0.14) });
  if (f >= t(3, 0.52) && f < t(4, 0)) ex.push({ col: 3, n: 1, start: t(3, 0.56) });
  const right5 = 1 - ease(f, t(5, 0), 10);
  const lst = ease(f, t(8, 0.02), 10);
  const pairsO = 1 - lst;
  return (
    <Bg>
      <Stage>
        <Cols tx={-38} ty={172} s={0.8} brackets={[b0f, b1, null, null]} extra={ex} head={-100} />
      </Stage>
      <TexAt x={820} y={170} tex={`?\\ \\times\\ ? = \\text{square divisor}`} size={60} start={t(0, 0.2)} o={1 - ease(f, t(5, 0), 10)} />
      <Stage>
        <g opacity={1 - ease(f, t(8, 0), 10)}>
          <QBox x={820} y={280} ps={[]} start={t(0, 0.4)} o={boxesO} />
          {ph && (
            <>
              <QBox x={820} y={280} ps={ph[0]} start={-100} o={boxesO} />
              <QBox x={1240} y={280} ps={ph[0]} start={t(1, 0.04)} o={boxesO} />
              <text x={1190} y={352} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.muted} opacity={boxesO}>
                ×
              </text>
            </>
          )}
        </g>
      </Stage>
      <Words x={820} y={405} size={44} color={C.muted} start={t(0, 0.55)} o={boxesO}>
        the number
      </Words>
      <Tag x={820} y={470} color={C.blue} size={46} start={t(1, 0.3)} o={W(0, t(2, 0), f) * boxesO}>
        at most three 2s
      </Tag>
      <Tag x={820} y={470} color={C.violet} size={46} start={t(2, 0.5)} o={W(0, t(3, 0), f) * boxesO}>
        at most two 3s
      </Tag>
      <Tag x={820} y={470} color={C.red} size={46} start={t(3, 0.75)} o={W(0, t(4, 0), f) * boxesO}>
        no 5, no 7
      </Tag>
      <Stage>
        <g opacity={boxesO * (f >= t(3, 0.05) ? 1 : 0)}>
          {[2, 3].map((p, k) => {
            const a = ease(f, t(3, 0.1 + k * 0.42), 10);
            const cx = 870 + k * 150;
            return (
              <g key={k} opacity={a}>
                <PDot cx={cx} cy={650} p={p} r={30} />
                <line x1={cx - 44} y1={694} x2={cx + 44} y2={606} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      </Stage>
      {/* rows */}
      <div style={{ opacity: right5 }}>
        <TexAt x={820} y={300} tex={`${cl(C.blue, '2 \\cdot 2 \\cdot 2')} = 8`} size={64} start={t(4, 0.2)} />
        <TexAt x={820} y={400} tex={`${cl(C.violet, '3 \\cdot 3')} = 9`} size={64} start={t(4, 0.38)} />
        <TexAt x={820} y={500} tex="8 \times 9 = 72" size={68} start={t(4, 0.62)} />
        <Tag x={820} y={620} color={C.primary} size={50} start={t(4, 0.8)}>
          the number divides 72
        </Tag>
      </div>
      {/* pairs */}
      <Stage>
        <g opacity={pairsO}>
          {PAIRS.map(([a, b], i) => {
            const px = 820 + (i % 2) * 520;
            const py = 240 + Math.floor(i / 2) * 135;
            const st = i < 2 ? t(5, 0.45 + i * 0.28) : t(6, 0.12 + (i - 2) * 0.22);
            const p = ease(f, st, 12);
            return (
              <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * 14})`}>
                <circle cx={px + 55} cy={py + 55} r={55} fill="#fff" stroke={C.green} strokeWidth={5} />
                <text x={px + 55} y={py + 73} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={INK}>{a}</text>
                <line x1={px + 110} y1={py + 55} x2={px + 215} y2={py + 55} stroke={C.green} strokeWidth={6} strokeLinecap="round" />
                <circle cx={px + 270} cy={py + 55} r={55} fill="#fff" stroke={C.green} strokeWidth={5} />
                <text x={px + 270} y={py + 73} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={INK}>{b}</text>
              </g>
            );
          })}
        </g>
      </Stage>
      <div style={{ opacity: pairsO }}>
        <TexAt x={820} y={655} tex={`6 \\text{ pairs} \\to 12 \\text{ divisors}`} size={62} start={t(7, 0.1)} />
        <Tag x={820} y={760} color={C.green} size={50} start={t(7, 0.65)}>
          12 squares ✓
        </Tag>
      </div>
      <Card x={820} y={330} w={1000} start={t(8, 0.3)} color={C.primary} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: C.primary }}>When would you pick this way?</div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 6 }}>To SEE every square, not just count</div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Tile9: React.FC<{ x: number; y: number; start: number; grey: boolean }> = ({ x, y, start, grey }) => (
  <>
    <Stage>
      <rect x={x} y={y} width={150} height={110} rx={22} fill="#fff" stroke={C.line} strokeWidth={5} />
      <text x={x + 75} y={y + 76} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={INK}>
        9
      </text>
      <PDot cx={x + 40} cy={y + 150} p={1} start={start} />
      <PDot cx={x + 110} cy={y + 150} p={1} start={start} filled={!grey} o={grey ? 0.5 : 1} stroke={grey ? C.muted : undefined} />
    </Stage>
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr: number) => at(scene, i, fr);
  const figO = W(-1, t(4, 0), f) + W(t(6, 0), t(7, 0), f);
  const fig = Math.max(figO, 0);
  const g3 = f < t(2, 0) ? 1 : 0; // 3s column: top dot greyed (A)
  const head = (letter: string, v: number, a: number, b: number) => (
    <Tag x={100} y={170} color={C.red} size={54} start={a} o={W(a, b, f)}>
      Choice {letter}: {v}
    </Tag>
  );
  return (
    <Bg>
      <Stage>
        <Cols
          tx={780}
          ty={150}
          s={0.78}
          o={fig}
          counts={[7, 4, 1, 1]}
          grey={[0, g3, 0, 0]}
          extra={f >= t(3, 0.3) && f < t(4, 0) ? [{ col: 1, n: 2, start: t(3, 0.3) }] : []}
          head={-100}
        />
      </Stage>
      {head('A', 8, t(0, 0), t(2, 0))}
      {head('D', 16, t(2, 0), t(4, 0))}
      {head('B', 10, t(4, 0), t(6, 0))}
      {head('E', 30, t(6, 0), t(7, 0))}
      {/* A */}
      <div style={{ opacity: 1 - ease(f, t(2, 0), 8) }}>
        <Tile9 x={100} y={290} start={t(0, 0.35)} grey={f >= t(0, 0.62)} />
        <TexAt x={330} y={310} tex="9 = 3 \times 3" size={64} start={t(0, 0.3)} />
        <Tag x={330} y={410} color={C.red} size={46} start={t(0, 0.62)}>
          forgotten
        </Tag>
      </div>
      <ChoiceLine x={100} y={520} p={1} vals={[0, 2]} show={t(1, 0.1)} lit={(j) => t(1, 0.25 + j * 0.15)} tag="2 choices" tagAt={t(1, 0.5)} o={1 - ease(f, t(2, 0), 8)} />
      <TexAt x={100} y={640} tex={`4 \\text{ (2s)} \\times 2 = ${cl(C.red, '8')}`} size={66} start={t(1, 0.7)} o={1 - ease(f, t(2, 0), 8)} />
      {/* D */}
      <ChoiceLine x={100} y={300} p={1} vals={[0, 2, 4, 6]} show={t(2, 0.05)} lit={(j) => t(2, 0.2 + j * 0.12)} red={() => t(3, 0.3)} tag="4 choices" tagAt={t(2, 0.7)} o={W(0, t(4, 0), f)} />
      <TexAt x={100} y={430} tex={`4 \\text{ (2s)} \\times 4 = ${cl(C.red, '16')}`} size={66} start={t(2, 0.55)} o={W(0, t(4, 0), f)} />
      <Tag x={100} y={560} color={C.red} size={46} start={t(3, 0.4)} o={W(0, t(4, 0), f)}>
        only four 3s
      </Tag>
      {/* B */}
      <SqTable x={100} y={300} cw={150} ch={86} font={48} head={t(4, 0.05)} row={(r) => t(4, 0.1 + r * 0.1)} grey={['2-2', '2-3']} hi={f >= t(5, 0) ? '2-3' : undefined} hiAt={t(5, 0.05)} o={W(0, t(6, 0), f)} labels={false} />
      <Tag x={860} y={330} color={C.red} size={48} start={t(4, 0.6)} o={W(0, t(6, 0), f)}>
        10 found ✗
      </Tag>
      <TexAt x={860} y={440} tex="72 \times 72 = 5184" size={64} start={t(5, 0.12)} o={W(0, t(6, 0), f)} />
      <Tag x={860} y={560} color={C.primary} size={46} start={t(5, 0.6)} o={W(0, t(6, 0), f)}>
        count choices: none missed
      </Tag>
      {/* E */}
      <TexAt x={100} y={310} tex={`4 \\text{ (2s)} \\times 3 \\text{ (3s)} = 12`} size={66} start={t(6, 0.25)} o={W(0, t(7, 0), f)} />
      <TexAt x={100} y={430} tex={`${cl(C.red, '30 > 12')}`} size={72} start={t(6, 0.6)} o={W(0, t(7, 0), f)} />
      <Tag x={100} y={560} color={C.red} size={48} start={t(6, 0.75)} o={W(0, t(7, 0), f)}>
        too many ✗
      </Tag>
      {/* habit */}
      {[
        ['Break into primes', C.primary],
        ['Count the even choices for each', C.violet],
        ['Multiply', C.green],
      ].map(([txt, col], i) => (
        <Card key={i} x={420} y={230 + i * 190} w={1080} start={t(7, 0.15 + i * 0.22)} color={col} style={{ textAlign: 'center', fontSize: 54, fontWeight: 900, padding: '24px 30px' }}>
          {i > 0 && <span style={{ color: C.muted }}>↓ </span>}
          {txt}
        </Card>
      ))}
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={130} y={150} w={1660} size={48} start={-20} n={10} />
    <FRow x={130} y={420} tokens={['1', '×', '2', '×', '3', '×', '⋯', '×', '9', '×', '10']} a={at(scene, 0, 0.35)} b={at(scene, 0, 0.9)} size={84} hi={(i) => i === 9 || i === 10} />
    <Words x={130} y={600} size={64} start={at(scene, 1, 0.1)}>
      <Tex tex="10!" size={72} /> = ten factorial
    </Words>
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={110} y={200} w={1040} size={52} start={-20} n={10} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr: number) => at(scene, i, fr);
  const land = t(0, 0.78);
  const fly = t(0, 0.45);
  const m = ease(f, fly, 26);
  const landed = f >= land;
  const counts = [landed ? 8 : 7, 4, landed ? 2 : 1, 1];
  const rowsO = W(t(2, 0), t(5, 0), f);
  const mid = W(t(1, 0), t(2, 0), f);
  const six = ease(f, t(5, 0), 12);
  return (
    <Bg>
      <Stage>
        <Cols counts={counts} head={-100} o={1} />
        {/* the flying dots from the 10 tile */}
        {m < 1 && f >= fly - 1 && (
          <>
            <PDot cx={1240 + (COLX[0] - 1240) * m} cy={300 + (colY(7) - 300) * m} p={0} start={-100} />
            <PDot cx={1340 + (COLX[2] - 1340) * m} cy={300 + (colY(1) - 300) * m} p={2} start={-100} />
          </>
        )}
      </Stage>
      <Card x={1080} y={150} w={620} start={t(0, 0.05)} o={1 - ease(f, t(2, 0), 10)} style={{ padding: '14px 30px' }}>
        <Tex tex="10 = 2 \times 5" size={68} />
      </Card>
      <TexAt x={1080} y={300} tex={`10! = ${cl(C.blue, '2^8')} \\cdot ${cl(C.violet, '3^4')} \\cdot ${cl(C.amber, '5^2')} \\cdot ${cl(TEAL, '7')}`} size={60} start={t(1, 0.5)} o={mid} />
      <Words x={1080} y={400} size={44} start={t(1, 0.62)} o={mid}>
        <span style={{ color: C.blue }}>eight 2s</span> · <span style={{ color: C.violet }}>four 3s</span> ·
      </Words>
      <Words x={1080} y={460} size={44} start={t(1, 0.8)} o={mid}>
        <span style={{ color: C.amber }}>two 5s</span> · <span style={{ color: TEAL }}>one 7</span>
      </Words>
      <div style={{ opacity: rowsO }}>
        <ChoiceLine x={1080} y={250} p={0} vals={[0, 2, 4, 6, 8]} show={t(2, 0.1)} lit={(j) => t(2, 0.15 + j * 0.1)} tag="5 choices" tagAt={t(2, 0.62)} />
        <ChoiceLine x={1080} y={360} p={1} vals={[0, 2, 4]} show={t(2, 0.7)} lit={(j) => t(2, 0.78 + j * 0.06)} tag="3 choices" tagAt={t(2, 0.96)} />
        <ChoiceLine x={1080} y={470} p={2} vals={[0, 2]} show={t(3, 0.15)} lit={(j) => t(3, 0.25 + j * 0.12)} tag="2 choices" tagAt={t(3, 0.45)} />
        <ChoiceLine x={1080} y={580} p={3} vals={[0]} show={t(3, 0.62)} lit={(j) => t(3, 0.7 + j)} tag="1 choice" tagAt={t(3, 0.8)} />
      </div>
      <TexAt x={1080} y={735} tex={`${cl(C.blue, '5')} \\times ${cl(C.violet, '3')} \\times ${cl(C.amber, '2')} = ${f >= t(4, 0.55) ? '30' : '\\;\\;'}`} size={66} start={t(4, 0.05)} o={W(0, t(5, 0), f)} />
      <Confetti x={1720} y={600} start={t(4, 0.88)} seed={11} />
      <div style={{ opacity: 1 - ease(f, t(5, 0), 10) }}>
        <Answer x={1720} y={600} value="30" start={t(4, 0.88)} chime={CHIME} />
      </div>
      {/* 9! -> 12, 10! -> 30 */}
      <TexAt x={1080} y={250} tex={`9! \\to ${cl(C.green, '12')}`} size={84} start={t(5, 0.2)} o={six} />
      <TexAt x={1080} y={380} tex={`10! \\to ${cl(C.green, '30')}`} size={84} start={t(5, 0.45)} o={six} />
      <div style={{ position: 'absolute', left: 1080, top: 540, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, t(5, 0.7), 12) }}>
        <div style={{ background: C.card, borderRadius: 20, padding: '8px 26px', border: `6px solid ${C.green}`, display: 'flex', gap: 14, alignItems: 'center', fontSize: 56, fontWeight: 900 }}>
          <span style={{ fontSize: 40, color: C.muted }}>E</span>30
        </div>
        <div style={{ fontSize: 44, fontWeight: 800 }}>choice E is for 10!</div>
      </div>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr: number) => at(scene, i, fr);
  const br = (col: number, target: number, a: number): number | null => (f >= a ? target : null);
  return (
    <Bg>
      <Stage>
        <Cols tx={-38} ty={172} s={0.8} brackets={[br(0, 6, t(0, 0.4)), br(1, 4, t(0, 0.55)), br(2, 0, t(0, 0.7)), br(3, 0, t(0, 0.8))]} blabel={false} head={-100} />
      </Stage>
      <Card x={820} y={170} w={1000} start={t(0, 0.1)} color={C.primary} style={{ textAlign: 'center', fontSize: 50, fontWeight: 900, padding: '26px 20px' }}>
        square = even number of each prime
      </Card>
      {[
        ['primes', C.primary, 800],
        ['even choices for each', C.violet, 1075],
        ['multiply', C.green, 1640],
      ].map(([txt, col, x], i) => (
        <div key={i}>
          <Tag x={x as number} y={470} color={col as string} size={42} start={t(1, 0.15 + i * 0.25)} style={{ textAlign: 'center' }}>
            {txt}
          </Tag>
        </div>
      ))}
      <Words x={1010} y={472} size={52} color={C.muted} start={t(1, 0.3)}>→</Words>
      <Words x={1580} y={472} size={52} color={C.muted} start={t(1, 0.55)}>→</Words>
      <SignOff start={at(scene, 2, 0.1)} text="Go find hidden squares!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-primes': Sol1Primes,
  'sol1-even': Sol1Even,
  'sol1-choose': Sol1Choose,
  'sol1-hook': Sol1Hook,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Which divisors are SQUARES?", 9! on top and the four prime columns (no 12, no table) ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'divisors', 'are', <span key="s" style={{ color: C.red }}>SQUARES?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <Tex tex="9! = 1 \cdot 2 \cdot 3 \cdots 9" size={54} />
      <svg viewBox="180 210 830 580" style={{ width: 640, height: 447 }}>
        <Cols head={-100} />
      </svg>
      <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900 }}>160 divisors</div>
    </div>
  </ThumbFrame>
);
