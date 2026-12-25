import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-square-divisors-12-factorial';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const TEAL = '#14b8a6';
const PINK = '#ec4899';
const GREY = '#8b8b8b';
const PCOL = [C.blue, C.violet, C.amber, TEAL, PINK, GREY]; // primes 2, 3, 5, 7, 11, 13
const PNUM = [2, 3, 5, 7, 11, 13];
const cl = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const win = (a: number, b: number, f: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lf = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Card: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; w?: number; color?: string; size?: number; start: number; o?: number; children: React.ReactNode }> = ({ x, y, w, color = C.violet, size = 48, start, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: w ? '6px 0' : '6px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 10) * o }}>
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

const Words: React.FC<{ x: number; y: number; size?: number; color?: string; start: number; o?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = INK, start, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

const CHOICES = [24, 30, 36, 48, 72];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; size?: number }> = ({ x, y, lit, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = lit ? ease(f, lit[i], 8) : 0;
        return (
          <div key={i} style={{ boxSizing: 'border-box', background: C.card, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, border: `6px solid ${on > 0.5 ? C.primary : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The bank prompt. `m` = highlight frames [12!, perfect squares]. */
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m?: number[] }> = ({ x, y, w, size, m }) => (
  <Card x={x} y={y} w={w} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32 }}>
    How many positive <Mark on={m?.[1] ?? 1e9}>perfect squares</Mark> divide{' '}
    <Mark on={m?.[0] ?? 1e9}><Tex tex="12!" size={size * 1.1} /></Mark>?{' '}
    <span style={{ whiteSpace: 'nowrap', color: C.muted }}>(Here <Tex tex="12! = 1 \cdot 2 \cdot 3 \cdots 12" size={size * 1.05} />.)</span>
  </Card>
);
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <Card x={x} y={y} w={w} start={-20} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.32 }}>
    How many positive perfect squares divide <Tex tex="15!" size={size * 1.1} />?
  </Card>
);

const FRow: React.FC<{ y: number; tokens: string[]; a: number; b: number; size?: number; hi?: (i: number) => boolean; o?: number }> = ({ y, tokens, a, b, size = 80, hi, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, justifyContent: 'center', top: y, display: 'flex', gap: size * 0.24, alignItems: 'center', fontSize: size, fontWeight: 900, opacity: o, whiteSpace: 'nowrap' }}>
      {tokens.map((t, i) => {
        const s = ease(f, a + ((b - a) * i) / Math.max(1, tokens.length - 1), 8);
        const h = hi?.(i);
        return (
          <span key={i} style={{ opacity: s, transform: `translateY(${(1 - s) * 16}px)`, color: h ? C.primary : /^[×=⋯]$/.test(t) ? C.muted : INK, background: h ? C.primarySoft : undefined, borderRadius: 14, padding: h ? '0 10px' : undefined }}>
            {t}
          </span>
        );
      })}
    </div>
  );
};

// ---------- prime dots and the prime columns ----------
const PDot: React.FC<{ cx: number; cy: number; p: number; r?: number; filled?: boolean; o?: number; glow?: boolean; start?: number; stroke?: string; digit?: boolean }> = ({ cx, cy, p, r = 22, filled = true, o = 1, glow, start = -100, stroke, digit = true }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 8);
  const col = stroke ?? PCOL[p];
  return (
    <g opacity={o * s} transform={`translate(${cx} ${cy}) scale(${0.4 + 0.6 * s})`}>
      {glow && <circle r={r + 10} fill={col} opacity={0.3} />}
      <circle r={r} fill={filled ? col : '#fff'} stroke={col} strokeWidth={filled ? 0 : 4} />
      {digit && (
        <text y={r * 0.38} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.1} fill={filled ? '#fff' : col}>
          {PNUM[p]}
        </text>
      )}
    </g>
  );
};

const HEIGHTS = [10, 5, 2, 1, 1];
const XS5 = [180, 350, 520, 690, 860];
const XS6 = [150, 290, 430, 570, 710, 850];
const dotY = (k: number, step = 52) => 760 - k * step;

type Ghost = { col: number; start: number; o?: number };
const Cols: React.FC<{
  counts?: number[]; xs?: number[]; step?: number; o?: number; dots?: boolean; head?: number;
  filled?: number[]; grey?: number[]; use?: (number | null)[]; ghost?: Ghost[];
}> = ({ counts = HEIGHTS, xs = XS5, step = 52, o = 1, dots = true, head = -100, filled, grey, use, ghost }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {xs.map((cx, i) => (
        <g key={i}>
          <g opacity={ease(f, head, 12)}>
            <text x={cx} y={192} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={PCOL[i]}>
              {PNUM[i]}s
            </text>
            <rect x={cx - (counts[i] > 9 ? 42 : 32)} y={206} width={counts[i] > 9 ? 84 : 64} height={58} rx={29} fill={PCOL[i]} />
            <text x={cx} y={252} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff">
              {counts[i]}
            </text>
          </g>
          {dots &&
            range(counts[i]).map((k) => {
              const fl = filled ? k < filled[i] : true;
              const gr = !!grey && k >= counts[i] - grey[i];
              return <PDot key={k} cx={cx} cy={dotY(k, step)} p={i} r={step < 50 ? 20 : 22} filled={fl && !gr} stroke={gr ? C.muted : undefined} o={gr ? 0.5 : 1} />;
            })}
          {use && use[i] !== null && use[i] !== undefined && (
            <g>
              {use[i]! > 0 && <path d={`M ${cx - 28} ${dotY(use[i]! - 1, step) - 24} H ${cx - 42} V ${dotY(0) + 24} H ${cx - 28}`} stroke={C.green} strokeWidth={8} fill="none" strokeLinecap="round" />}
              <text x={cx} y={826} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.green}>
                use {use[i]}
              </text>
            </g>
          )}
        </g>
      ))}
      {ghost?.map((g, j) => (
        <g key={j} opacity={ease(f, g.start, 8) * (g.o ?? 1)}>
          <PDot cx={xs[g.col]} cy={dotY(counts[g.col], step)} p={g.col} filled={false} stroke={C.red} digit={false} />
          <text x={xs[g.col] + 30} y={dotY(counts[g.col], step) + 18} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.red}>✗</text>
        </g>
      ))}
    </g>
  );
};

/** One line of choice chips: "2s [0][2]… 6 choices". */
const ChoiceLine: React.FC<{ x: number; y: number; p: number; vals: number[]; show: number; lit: (j: number) => number; tag: string; tagAt: number; red?: (j: number) => number; cross?: (j: number) => number; o?: number }> = ({ x, y, p, vals, show, lit, tag, tagAt, red, cross, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', ...fadeUp(f, show), opacity: ease(f, show, 14) * o }}>
      <div style={{ width: 108, fontSize: 52, fontWeight: 900, color: PCOL[p] }}>{PNUM[p]}s</div>
      {vals.map((v, j) => {
        const on = ease(f, lit(j), 8);
        const rd = red ? ease(f, red(j), 8) : 0;
        const x2 = cross ? ease(f, cross(j), 8) : 0;
        const col = rd > 0.5 || x2 > 0.5 ? C.red : PCOL[p];
        return (
          <div key={j} style={{ position: 'relative', width: 66, height: 66, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${x2 > 0.5 ? C.red : on > 0.5 ? col : C.line}`, background: on > 0.5 && x2 <= 0.5 ? col : '#fff', color: on > 0.5 && x2 <= 0.5 ? '#fff' : C.muted, fontSize: 48, letterSpacing: v > 9 ? -4 : 0, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {v}
            {x2 > 0 && <div style={{ position: 'absolute', left: -4, top: 27, width: 64, height: 9, borderRadius: 5, background: C.red, transform: 'rotate(-45deg)', opacity: x2 }} />}
          </div>
        );
      })}
      <div style={{ marginLeft: 12, background: PCOL[p], color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: 48, fontWeight: 900, opacity: ease(f, tagAt, 10) }}>{tag}</div>
    </div>
  );
};

// ---------- intro / question ----------
const Intro: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={130} y={140} w={1660} size={52} />
    <ChoiceRow x={130} y={380} />
    <FRow y={600} tokens={['1', '×', '2', '×', '3', '×', '⋯', '×', '12']} a={wf(scene, 0, 'one')} b={wf(scene, 0, 'twelve') + 14} size={110} />
  </AbsoluteFill>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = ['twenty four', 'thirty', 'thirty six', 'forty eight', 'seventy two'].map((p, i) => wf(scene, 4, p, i === 1 ? 0 : 0));
  return (
    <AbsoluteFill>
      <QCard x={130} y={140} w={1660} size={52} m={[wf(scene, 1, 'twelve factorial'), wf(scene, 3, 'perfect squares')]} />
      <ChoiceRow x={130} y={380} lit={lit} />
      <Words x={130} y={545} size={68} start={wf(scene, 1, 'twelve factorial')}>
        <Tex tex="12!" size={76} /> = twelve factorial
      </Words>
      <div style={{ opacity: ease(f, lf(scene, 2), 8) }}>
        <FRow y={690} tokens={['12!', '=', '1', '×', '2', '×', '3', '×', '⋯', '×', '12']} a={wf(scene, 2, 'one') - 6} b={wf(scene, 2, 'twelve') + 6} />
      </div>
    </AbsoluteFill>
  );
};

const DotSquare: React.FC<{ cx: number; cy: number; start: number }> = ({ cx, cy, start }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 14)}>
      <rect x={cx - 70} y={cy - 70} width={140} height={140} rx={14} fill={C.primarySoft} stroke={C.primary} strokeWidth={5} />
      {[0, 1].flatMap((i) => [0, 1].map((j) => <circle key={`${i}${j}`} cx={cx - 30 + j * 60} cy={cy - 30 + i * 60} r={16} fill={C.primary} />))}
    </g>
  );
};

const Pill: React.FC<{ color: string; at: number; children: React.ReactNode }> = ({ color, at, children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 48, fontWeight: 900, opacity: ease(f, at, 10) }}>{children}</span>;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const four = wf(scene, 0, 'four');
  const ten = wf(scene, 1, 'ten');
  const row = { display: 'flex', alignItems: 'center', gap: 34, height: 112, whiteSpace: 'nowrap' as const };
  return (
    <AbsoluteFill>
      <QCard x={130} y={130} w={1660} size={48} />
      <Card x={130} y={350} w={1660} start={wf(scene, 0, 'perfect square')} color={C.primary} style={{ height: 210 }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.primary }}>perfect square</div>
        <div style={{ fontSize: 48, fontWeight: 800 }}>a whole number times itself</div>
      </Card>
      <TexAt x={1040} y={416} tex="4 = 2 \times 2" size={76} start={four} />
      <Stage>
        <DotSquare cx={1670} cy={455} start={wf(scene, 0, 'two times two')} />
      </Stage>
      <Card x={130} y={580} w={1660} start={lf(scene, 1)} style={{ height: 252, padding: '12px 40px' }}>
        <div style={row}>
          <Tex tex="4" size={76} />
          <span style={{ fontSize: 50, fontWeight: 800 }}>divides 12! ✓ &nbsp; square ✓</span>
          <Pill color={C.green} at={wf(scene, 1, 'it counts')}>counts</Pill>
        </div>
        <div style={{ ...row, opacity: ease(f, ten, 12) }}>
          <Tex tex="10 = 2 \times 5" size={68} />
          <span style={{ fontSize: 50, fontWeight: 800 }}>divides ✓ &nbsp; square ✗</span>
          <Pill color={C.red} at={wf(scene, 1, "isn't")}>no</Pill>
        </div>
      </Card>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={100} y={260} w={1160} size={52} />
    <ChoiceRow x={100} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </AbsoluteFill>
);

// ---------- solution 1: count the primes ----------
const DEC: number[][] = [[], [0], [1], [0, 0], [2], [0, 1], [3], [0, 0, 0], [1, 1], [0, 2], [4], [0, 0, 1]]; // prime indices of 1..12
const TX = (i: number) => 130 + i * 140;
type ADot = { tile: number; j: number; p: number; k: number; order: number };
const A_DOTS: ADot[] = (() => {
  const cnt = [0, 0, 0, 0, 0];
  const out: ADot[] = [];
  DEC.forEach((ps, ti) => ps.forEach((p, j) => out.push({ tile: ti, j, p, k: cnt[p]++, order: out.length })));
  return out;
})();

const TileTag: React.FC<{ n: number; text: string | number; color: string; start: number; o?: number; w?: number }> = ({ n, text, color, start, o = 1, w = 90 }) => (
  <Tag x={TX(n - 1) + 62 - w / 2} y={456} w={w} color={color} start={start} o={o}>{text}</Tag>
);

const Sol1Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fly = wf(scene, 6, 'show');
  const tilesO = 1 - ease(f, fly + 16, 14);
  const at1 = sq(scene, 1, 'four six eight nine');
  const ten = wf(scene, 2, 'ten');
  const twelve = wf(scene, 2, 'twelve');
  const dotAt: Record<number, number> = { 2: lf(scene, 1), 3: lf(scene, 1), 5: lf(scene, 1), 7: lf(scene, 1), 11: lf(scene, 1), 4: at1[0], 6: at1[1], 8: at1[2], 9: at1[3], 10: ten, 12: twelve };
  const phase = (p: number) => (p === 0 ? f >= lf(scene, 3) && f < lf(scene, 5) : p === 1 ? f >= lf(scene, 5) && f < lf(scene, 6) : p >= 2 && f >= lf(scene, 6) && f < fly);
  const any = f >= lf(scene, 3) && f < fly;
  const blue = [...sq(scene, 3, 'two four six eight'), ...sq(scene, 4, 'ten twelve')];
  const viol = sq(scene, 5, 'three six nine twelve');
  const blueOff = lf(scene, 5) - 6;
  const violOff = lf(scene, 6) - 6;
  return (
    <AbsoluteFill>
      <Stage>
        <g opacity={tilesO}>
          {range(12).map((i) => {
            const s = ease(f, wf(scene, 0, 'twelve') + i * 4, 10);
            return (
              <g key={i} opacity={s}>
                <rect x={TX(i)} y={160} width={124} height={100} rx={20} fill="#fff" stroke={C.line} strokeWidth={5} />
                <text x={TX(i) + 62} y={232} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={INK}>{i + 1}</text>
              </g>
            );
          })}
        </g>
        <g opacity={ease(f, fly, 12)}>
          <Cols dots={false} head={fly} />
        </g>
        {A_DOTS.map((d) => {
          const sx = TX(d.tile) + 62;
          const sy = 312 + d.j * 52;
          const m = ease(f, fly + d.order, 26);
          return <PDot key={d.order} cx={sx + (XS5[d.p] - sx) * m} cy={sy + (dotY(d.k) - sy) * m} p={d.p} start={dotAt[d.tile + 1]} o={any && !phase(d.p) ? 0.28 : 1} glow={phase(d.p) && m < 0.01} />;
        })}
      </Stage>
      <Tag x={610} y={560} w={700} color={C.primary} size={56} start={wf(scene, 0, 'building')} o={1 - ease(f, lf(scene, 1), 10)}>
        primes = building blocks
      </Tag>
      {[2, 4, 6, 8, 10, 12].map((n, i) => (
        <TileTag key={`b${n}`} n={n} text={[1, 2, 1, 3, 1, 2][i]} color={C.blue} start={blue[i]} o={win(0, blueOff, f)} />
      ))}
      {[3, 6, 9, 12].map((n, i) => (
        <TileTag key={`v${n}`} n={n} text={[1, 1, 2, 1][i]} color={C.violet} start={viol[i]} o={win(0, violOff, f)} />
      ))}
      {[[5, 1, C.amber, wf(scene, 6, 'five')], [10, 1, C.amber, wf(scene, 6, 'ten')], [7, 1, TEAL, wf(scene, 6, 'seven')], [11, 1, PINK, wf(scene, 6, 'eleven')]].map(([n, t, col, s]) => (
        <TileTag key={`o${n}`} n={n as number} text={t as number} color={col as string} start={s as number} o={tilesO} />
      ))}
      <div style={{ opacity: tilesO }}>
        <TexAt x={300} y={590} tex="1 + 2 + 1 + 3 + 1 + 2 = 10" size={68} start={wf(scene, 4, "that's")} />
        <Tag x={1330} y={594} color={C.blue} size={52} start={wf(scene, 4, 'ten twos')}>ten 2s</Tag>
        <TexAt x={300} y={720} tex="1 + 1 + 2 + 1 = 5" size={68} start={wf(scene, 5, "that's")} />
        <Tag x={1330} y={724} color={C.violet} size={52} start={wf(scene, 5, 'five threes')}>five 3s</Tag>
      </div>
      {[['ten 2s', C.blue], ['five 3s', C.violet], ['two 5s', C.amber], ['one 7', TEAL], ['one 11', PINK]].map(([t, col], i) => (
        <Words key={i} x={1100} y={300 + i * 90} size={60} color={col} start={fly + 20 + i * 4}>{t}</Words>
      ))}
    </AbsoluteFill>
  );
};

// ---------- what makes a square ----------
const Sol1Even: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lp: [number, number][] = [[1200, 360], [1270, 360], [1440, 360], [1510, 360]];
  const Rp: [number, number][] = [[1200, 360], [1440, 360], [1270, 360], [1510, 360]];
  const m2 = ease(f, wf(scene, 1, 'two twos'), 24);
  const pile: [number, number][] = [[1260, 335], [1360, 400], [1305, 440], [1400, 350]];
  const m3 = ease(f, wf(scene, 2, 'split'), 26);
  const l2 = 1 - ease(f, lf(scene, 2) - 6, 10);
  const pc = [0, 1, 0, 1];
  const g1 = wf(scene, 0, "that's");
  return (
    <AbsoluteFill>
      <Stage>
        <Cols />
      </Stage>
      <TexAt x={1040} y={170} tex={`6 \\times 6 = (${cl(C.blue, '2')} \\cdot ${cl(C.violet, '3')}) \\times (${cl(C.blue, '2')} \\cdot ${cl(C.violet, '3')})`} size={58} start={wf(scene, 0, 'six times six')} o={l2} />
      <Stage>
        <g opacity={l2}>
          <rect x={1150} y={318} width={170} height={84} rx={20} fill="none" stroke={C.line} strokeWidth={5} opacity={(1 - m2) * ease(f, g1, 10)} />
          <rect x={1390} y={318} width={170} height={84} rx={20} fill="none" stroke={C.line} strokeWidth={5} opacity={(1 - m2) * ease(f, g1 + 20, 10)} />
          {Lp.map((p, i) => (
            <PDot key={i} cx={p[0] + (Rp[i][0] - p[0]) * m2} cy={p[1]} p={pc[i]} r={30} start={g1 + i * 8} />
          ))}
        </g>
        <g opacity={1 - l2}>
          <ellipse cx={1330} cy={390} rx={150} ry={80} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={1 - m3} />
          <rect x={1150} y={338} width={170} height={84} rx={20} fill="none" stroke={C.green} strokeWidth={5} opacity={m3} />
          <rect x={1390} y={338} width={170} height={84} rx={20} fill="none" stroke={C.green} strokeWidth={5} opacity={m3} />
          {pc.map((p, i) => {
            const half = [[1200, 380], [1270, 380], [1440, 380], [1510, 380]][i];
            return <PDot key={i} cx={pile[i][0] + (half[0] - pile[i][0]) * m3} cy={pile[i][1] + (half[1] - pile[i][1]) * m3} p={p} r={30} start={lf(scene, 2)} />;
          })}
          <text x={1355} y={400} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.muted} opacity={m3}>×</text>
        </g>
      </Stage>
      <Words x={1100} y={460} color={C.blue} start={wf(scene, 1, 'two twos')} o={l2}>2s: 2 (even)</Words>
      <Words x={1100} y={540} color={C.violet} start={wf(scene, 1, 'two threes')} o={l2}>3s: 2 (even)</Words>
      <Words x={1100} y={650} start={wf(scene, 1, 'squaring')} o={l2}>squaring doubles every count</Words>
      <Words x={1100} y={540} size={54} color={C.green} start={wf(scene, 2, 'half times half')}>half × half = a square ✓</Words>
    </AbsoluteFill>
  );
};

// ---------- choose even counts ----------
const CY = [180, 275, 370, 465, 560];
const Sol1Choose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = sq(scene, 1, 'zero two four six eight ten', 'use');
  const c3 = sq(scene, 2, 'zero two four', 'use');
  const c5 = [wf(scene, 3, 'none'), wf(scene, 3, 'both')];
  const last = (ts: number[]): number | null => {
    let v: number | null = null;
    ts.forEach((t, j) => { if (f >= t) v = 2 * j; });
    return v;
  };
  const zero7 = wf(scene, 4, 'zero');
  const zero11 = wf(scene, 4, 'eleven');
  const x7 = wf(scene, 4, 'two sevens');
  const x11 = wf(scene, 4, 'same');
  const [m2, m3, m5] = sq(scene, 5, 'six three two', 'multiply');
  const total = lf(scene, 6);
  const end = lineEnd(scene, 6);
  const tex = [
    f >= m2 ? cl(C.blue, '6') : '',
    f >= m3 ? `\\times ${cl(C.violet, '3')}` : '',
    f >= m5 ? `\\times ${cl(C.amber, '2')}` : '',
    f >= total ? '= 36' : '',
  ].join(' ');
  return (
    <AbsoluteFill>
      <Stage>
        <Cols use={[last(c2), last(c3), last(c5), f >= zero7 ? 0 : null, f >= zero11 ? 0 : null]} ghost={[{ col: 3, start: x7 }, { col: 4, start: x11 }]} />
      </Stage>
      <Card x={1030} y={330} w={820} start={wf(scene, 0, 'choose')} color={C.primary} o={1 - ease(f, lf(scene, 1) - 6, 8)} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900 }}>
        square divisor =<br />even number of each prime
      </Card>
      <ChoiceLine x={1010} y={CY[0]} p={0} vals={[0, 2, 4, 6, 8, 10]} show={wf(scene, 1, 'ten twos')} lit={(j) => c2[j]} tag="6 choices" tagAt={wf(scene, 1, 'six choices')} />
      <ChoiceLine x={1010} y={CY[1]} p={1} vals={[0, 2, 4]} show={wf(scene, 2, 'five threes')} lit={(j) => c3[j]} tag="3 choices" tagAt={wf(scene, 2, 'three choices')} />
      <ChoiceLine x={1010} y={CY[2]} p={2} vals={[0, 2]} show={wf(scene, 3, 'two fives')} lit={(j) => c5[j]} tag="2 choices" tagAt={wf(scene, 3, 'two choices')} />
      <ChoiceLine x={1010} y={CY[3]} p={3} vals={[0]} show={wf(scene, 4, 'one seven')} lit={() => zero7} tag="1 choice" tagAt={wf(scene, 4, 'only choice')} />
      <ChoiceLine x={1010} y={CY[4]} p={4} vals={[0]} show={zero11} lit={() => zero11} tag="1 choice" tagAt={wf(scene, 4, 'eleven')} />
      {f >= m2 && <div style={{ position: 'absolute', left: 1020, top: 664 }}><Tex tex={tex} size={76} color={INK} /></div>}
      <Words x={1020} y={786} color={C.green} start={wf(scene, 6, 'choice c')}>36 squares: choice C ✓</Words>
      <Confetti x={1755} y={720} start={end} seed={5} />
      <Answer x={1755} y={720} value="C" start={end} chime={CHIME} />
    </AbsoluteFill>
  );
};

// ---------- solution 2: build the square roots ----------
const QBox: React.FC<{ x: number; y: number; p: number; n: number }> = ({ x, y, p, n }) => (
  <g>
    <rect x={x} y={y} width={370} height={120} rx={22} fill="#fff" stroke={C.muted} strokeWidth={5} />
    <text x={x + 52} y={y + 82} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={INK}>?</text>
    {range(n).map((i) => <PDot key={i} cx={x + 122 + i * 50} cy={y + 60} p={p} r={22} />)}
  </g>
);

const BASE = [1, 2, 4, 8, 16, 32];
const Row: React.FC<{ y: number; times: number; start: number; x?: number; o?: number; label: string }> = ({ y, times, start, x = 1010, o = 1, label }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, opacity: ease(f, start, 12) * o }}>
      <div style={{ width: 104, fontSize: 52, fontWeight: 900, color: C.violet }}>{label}</div>
      {BASE.map((b, i) => (
        <div key={i} style={{ width: 114, height: 92, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, start + i * 5, 8) }}>
          {b * times}
        </div>
      ))}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => lf(scene, i);
  const five = wf(scene, 1, 'five twos');
  const ten = wf(scene, 1, 'ten');
  const two3 = wf(scene, 2, 'two threes');
  const four3 = wf(scene, 2, 'four');
  const three3 = wf(scene, 2, 'three', 0);
  const one5 = wf(scene, 3, 'one five');
  const two5 = wf(scene, 3, 'two');
  const bad = wf(scene, 3, 'seven');
  const tbl = ease(f, L(4), 10);
  const n2 = f >= ten ? 10 : f >= five ? 5 : 0;
  const n3 = f >= four3 ? 4 : f >= two3 ? 2 : 0;
  const n5 = f >= two5 ? 2 : f >= one5 ? 1 : 0;
  const box = f >= L(3) ? [2, f >= one5 ? 1 : 0] : f >= L(2) ? [1, f >= three3 ? 3 : f >= two3 ? 2 : 0] : [0, f >= five ? 5 : 0];
  const boxesO = 1 - tbl;
  const cardAt = L(7) + 34;
  const card = ease(f, cardAt, 12);
  return (
    <AbsoluteFill>
      <Stage>
        <Cols filled={[n2, n3, n5, 0, 0]} ghost={[{ col: 1, start: wf(scene, 2, 'six'), o: 1 - ease(f, L(3), 8) }, { col: 3, start: bad }, { col: 4, start: wf(scene, 3, 'eleven') }]} />
        <g opacity={boxesO * ease(f, wf(scene, 0, 'some number'), 12)}>
          <QBox x={1010} y={300} p={box[0]} n={box[1]} />
          <text x={1425} y={382} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={C.muted}>×</text>
          <QBox x={1470} y={300} p={box[0]} n={box[1]} />
        </g>
      </Stage>
      <TexAt x={1100} y={180} tex={`?\\ \\times\\ ? = \\text{square divisor}`} size={60} start={wf(scene, 0, 'some number')} o={boxesO} />
      <Tag x={1180} y={500} color={C.blue} size={52} start={wf(scene, 1, 'at most')} o={win(0, L(2), f)}>at most five 2s</Tag>
      <Tag x={1180} y={500} color={C.violet} size={52} start={wf(scene, 2, 'too many')} o={win(0, L(3), f)}>at most two 3s</Tag>
      <Tag x={1120} y={500} color={C.red} size={52} start={wf(scene, 3, 'need')} o={win(0, L(4), f)}>one 5, no 7, no 11</Tag>
      {/* table of square roots */}
      <div style={{ opacity: 1 - card }}>
        <Tag x={1122} y={170} w={734} color={C.amber} size={52} start={wf(scene, 6, 'five')}>the same 18, each × 5</Tag>
        <Row y={270} times={1} start={L(4)} label="" />
        <Row y={390} times={3} start={wf(scene, 5, 'one three')} label="× 3" />
        <Row y={510} times={9} start={wf(scene, 5, 'two threes')} label="× 9" />
        <TexAt x={1280} y={655} tex="3 \times 6 = 18" size={72} start={wf(scene, 5, 'eighteen')} o={1 - ease(f, L(6), 8)} />
        <TexAt x={1190} y={655} tex={`18 + 18 = ${cl(C.green, '36')}\\ \\checkmark`} size={76} start={wf(scene, 6, 'thirty six')} />
      </div>
      <Card x={1030} y={330} w={820} start={cardAt} color={C.primary} style={{ textAlign: 'center', padding: '30px 20px' }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.primary }}>When would you pick this?</div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 14 }}>To SEE every square,<br />not just count them</div>
      </Card>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; v: number; start: number; o: number }> = ({ letter, v, start, o }) => (
  <Tag x={1030} y={160} color={C.red} size={56} start={start} o={o}>Choice {letter}: {v}</Tag>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => lf(scene, i);
  const A = win(-20, L(2) - 8, f, 8);
  const B = win(L(2), L(3) - 8, f, 8);
  const D = win(L(3), L(4) - 8, f, 8);
  const E = ease(f, L(4), 8);
  const phase = f < L(2) ? 0 : f < L(3) ? 1 : f < L(4) ? 2 : 3;
  const oneEach = wf(scene, 0, 'just one');
  const aVals = sq(scene, 1, 'zero two four six', 'choices');
  const eVals = sq(scene, 4, 'zero five');
  const dSix = wf(scene, 3, 'six threes');
  const odd = sq(scene, 5, 'one three five');
  return (
    <AbsoluteFill>
      <Stage>
        <Cols grey={phase === 0 && f >= oneEach ? [4, 0, 0, 0, 0] : undefined} ghost={phase === 2 ? [{ col: 1, start: wf(scene, 3, 'only five') - 10 }] : []} />
      </Stage>
      <Head letter="A" v={24} start={wf(scene, 0, 'twenty four')} o={A} />
      <Head letter="B" v={30} start={wf(scene, 2, 'thirty')} o={B} />
      <Head letter="D" v={48} start={wf(scene, 3, 'forty eight')} o={D} />
      <Head letter="E" v={72} start={wf(scene, 4, 'seventy two')} o={E} />
      {/* A */}
      <Words x={1030} y={280} size={50} start={oneEach} o={A}>one 2 from 2, 4, 6, 8, 10, 12</Words>
      <Words x={1030} y={360} size={52} color={C.red} start={wf(scene, 1, 'six twos')} o={A}>= six 2s ✗ (there are ten)</Words>
      <ChoiceLine x={1010} y={470} p={0} vals={[0, 2, 4, 6]} show={wf(scene, 1, 'only four')} lit={(j) => aVals[j]} tag="4 choices" tagAt={wf(scene, 1, 'four choices')} o={A} />
      <TexAt x={1030} y={600} tex={`${cl(C.red, '4')} \\times 3 \\times 2 = ${cl(C.red, '24')}`} size={76} start={wf(scene, 1, 'four times')} o={A} />
      {/* B */}
      <ChoiceLine x={1010} y={300} p={0} vals={[0, 2, 4, 6, 8, 10]} show={L(2)} lit={(j) => L(2) + j * 3} cross={(j) => (j === 0 ? wf(scene, 2, 'zero twos') : 1e9)} tag="5 ✗" tagAt={wf(scene, 2, 'five times')} o={B} />
      <TexAt x={1030} y={430} tex={`${cl(C.red, '5')} \\times 3 \\times 2 = ${cl(C.red, '30')}`} size={76} start={wf(scene, 2, 'five times')} o={B} />
      <Card x={1030} y={580} w={820} start={wf(scene, 2, 'nine')} color={C.green} o={B}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>9 = 3 × 3 is a square</div>
        <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>with no 2s at all</div>
      </Card>
      {/* D */}
      <ChoiceLine x={1010} y={300} p={1} vals={[0, 2, 4, 6]} show={L(3)} lit={(j) => L(3) + 20 + j * 8} red={(j) => (j === 3 ? dSix : 1e9)} cross={(j) => (j === 3 ? wf(scene, 3, 'only five') : 1e9)} tag="4 ✗" tagAt={dSix} o={D} />
      <TexAt x={1030} y={440} tex={`6 \\times ${cl(C.red, '4')} \\times 2 = ${cl(C.red, '48')}`} size={76} start={wf(scene, 3, 'six times')} o={D} />
      <Tag x={1030} y={600} color={C.red} size={52} start={wf(scene, 3, 'only five')} o={D}>only five 3s: no six</Tag>
      {/* E */}
      <ChoiceLine x={1010} y={300} p={1} vals={[0, 1, 2, 3, 4, 5]} show={eVals[0] - 10} lit={(j) => eVals[0] + j * 6} red={(j) => (j % 2 ? odd[(j - 1) / 2] : 1e9)} tag="6 ✗" tagAt={wf(scene, 4, 'six times six')} o={E} />
      <TexAt x={1030} y={440} tex={`6 \\times ${cl(C.red, '6')} \\times 2 = ${cl(C.red, '72')}`} size={76} start={wf(scene, 4, 'six times six')} o={E} />
      <Tag x={1030} y={600} color={C.red} size={52} start={wf(scene, 5, 'odd')} o={E}>odd count: not a square</Tag>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const V15 = ['1', '×', '2', '×', '3', '×', '⋯', '×', '12', '×', '13', '×', '14', '×', '15'];
const Variant: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard x={130} y={170} w={1660} size={60} />
    <FRow y={480} tokens={V15} a={wf(scene, 0, 'all') - 10} b={wf(scene, 0, 'fifteen') + 10} hi={(i) => i >= 10 && i % 2 === 0} />
  </AbsoluteFill>
);

const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard x={110} y={260} w={1080} size={64} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </AbsoluteFill>
);

const VY = [160, 250, 340, 430, 520, 610];
// dots dropped from the new tiles: [prime col, height index, tile 0..2]
const DROP: [number, number, number][] = [[5, 0, 0], [0, 10, 1], [3, 1, 1], [1, 5, 2], [2, 2, 2]];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => lf(scene, i);
  const t13 = wf(scene, 0, 'thirteen');
  const t14 = wf(scene, 0, 'fourteen');
  const t15 = wf(scene, 0, 'fifteen');
  const land = [wf(scene, 0, 'prime') + 8, wf(scene, 0, 'two times seven') + 20, wf(scene, 0, 'three times five') + 14];
  const counts = [10, 5, 2, 1, 1, 0];
  DROP.forEach(([c, , tile]) => { if (f >= land[tile] + 24) counts[c] += 1; });
  const tiles = [t13, t14, t15];
  const tileO = 1 - ease(f, L(1) - 6, 10);
  const two = sq(scene, 1, 'zero two four six', 'six threes');
  const six3 = wf(scene, 1, 'eleven twos');
  const [a, b, c, d] = [wf(scene, 3, 'six'), wf(scene, 3, 'four'), wf(scene, 3, 'two'), wf(scene, 3, 'two', 1)];
  const eq = lf(scene, 4);
  const end = lineEnd(scene, 4);
  const tex = [f >= a ? cl(C.blue, '6') : '', f >= b ? `\\times ${cl(C.violet, '4')}` : '', f >= c ? `\\times ${cl(C.amber, '2')}` : '', f >= d ? `\\times ${cl(TEAL, '2')}` : '', f >= eq ? '= 96' : ''].join(' ');
  return (
    <AbsoluteFill>
      <Stage>
        <Cols counts={counts} xs={XS6} step={46} />
        <g opacity={tileO}>
          {[13, 14, 15].map((n, i) => (
            <g key={n} opacity={ease(f, tiles[i], 8)}>
              <rect x={1120 + i * 240} y={240} width={160} height={120} rx={22} fill="#fff" stroke={C.line} strokeWidth={5} />
              <text x={1200 + i * 240} y={324} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={INK}>{n}</text>
            </g>
          ))}
        </g>
        {DROP.map(([col, k, tile], j) => {
          const m = ease(f, land[tile], 24);
          const inTile = DROP.filter((x) => x[2] === tile);
          const idx = inTile.findIndex((x) => x[0] === col);
          const sx = 1200 + tile * 240 + (inTile.length > 1 ? idx * 60 - 30 : 0);
          return f < land[tile] + 24 ? <PDot key={j} cx={sx + (XS6[col] - sx) * m} cy={420 + (dotY(k, 46) - 420) * m} p={col} r={24} start={land[tile] - 10} /> : null;
        })}
      </Stage>
      <ChoiceLine x={1010} y={VY[0]} p={0} vals={[0, 2, 4, 6, 8, 10]} show={six3} lit={(j) => six3 + j * 4} tag="6 choices" tagAt={wf(scene, 1, 'six choices')} />
      <ChoiceLine x={1010} y={VY[1]} p={1} vals={[0, 2, 4, 6]} show={wf(scene, 1, 'six threes')} lit={(j) => two[j]} tag="4 choices" tagAt={wf(scene, 1, 'four choices')} />
      <ChoiceLine x={1010} y={VY[2]} p={2} vals={[0, 2]} show={wf(scene, 2, 'three fives')} lit={(j) => wf(scene, 2, 'give') + j * 6} tag="2 choices" tagAt={wf(scene, 2, 'two choices')} />
      <ChoiceLine x={1010} y={VY[3]} p={3} vals={[0, 2]} show={wf(scene, 2, 'two sevens')} lit={(j) => wf(scene, 2, 'give', 1) + j * 6} tag="2 choices" tagAt={wf(scene, 2, 'two choices', 1)} />
      <ChoiceLine x={1010} y={VY[4]} p={4} vals={[0]} show={wf(scene, 2, 'eleven')} lit={() => wf(scene, 2, 'eleven')} tag="1 choice" tagAt={wf(scene, 2, 'one each')} />
      <ChoiceLine x={1010} y={VY[5]} p={5} vals={[0]} show={wf(scene, 2, 'thirteen')} lit={() => wf(scene, 2, 'thirteen')} tag="1 choice" tagAt={wf(scene, 2, 'one each')} />
      {f >= a && <div style={{ position: 'absolute', left: 1020, top: 732 }}><Tex tex={tex} size={58} color={INK} /></div>}
      <Confetti x={1755} y={730} start={end} seed={11} />
      <Answer x={1755} y={730} value="96" start={end} chime={CHIME} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const even = wf(scene, 0, 'even');
  const br = (v: number, d: number) => (f >= even + d ? v : null);
  return (
    <AbsoluteFill>
      <Stage>
        <Cols use={[br(10, 0), br(4, 6), br(2, 12), br(0, 18), br(0, 24)]} />
      </Stage>
      <Card x={1030} y={170} w={830} start={wf(scene, 0, 'perfect square')} color={C.primary} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900 }}>
        square = even number<br />of each prime
      </Card>
      {([['primes', C.primary, wf(scene, 1, 'primes')], ['↓ even choices for each', C.violet, wf(scene, 1, 'count')], ['↓ multiply', C.green, wf(scene, 1, 'multiply')]] as const).map(([txt, col, s], i) => (
        <Card key={i} x={1030} y={390 + i * 145} w={830} start={s} color={col} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900 }}>
          {txt}
        </Card>
      ))}
      <SignOff start={wf(scene, 2, 'go')} text="Go find hidden squares!" />
    </AbsoluteFill>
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
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Hiding', 'in', <span key="s" style={{ color: C.red }}>12!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 140px)', gap: 18 }}>
        {range(12).map((i) => (
          <div key={i} style={{ height: 110, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `6px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900 }}>{i + 1}</div>
        ))}
      </div>
      <div style={{ width: 340, height: 160, boxSizing: 'border-box', borderRadius: 28, background: C.primarySoft, border: `8px solid ${C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900 }}>? × ?</div>
    </div>
  </ThumbFrame>
);
