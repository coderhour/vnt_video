import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-carry-or-no-carry';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // outer pair
const V = C.violet; // middle digit
const R = C.red; // carry / traps
const OK = C.green;
const tex = String.raw;

// ---------- the addition board (native px; scaled by `s`) ----------
const BW = 130;
const PITCH = 146;
const ROWY = [84, 230, 384];
const LINEY = 372;
const colX = (k: number) => k * PITCH;

type Cell = { t?: React.ReactNode; color?: string; op?: number; ghost?: boolean };
type Arc = { a: number; b: number; color: string; op: number; mark?: 'x' | 'tick' };
type BoardProps = {
  x: number; y: number; s?: number; n?: 2 | 3;
  swap?: number; rev?: number; top?: number; sumOp?: number;
  nums?: { g1: string; p?: string; g2: string };
  sum?: Cell[];
  carries?: { col: number; op: number }[];
  bands?: { col: number; color: string; op: number }[];
  solid?: number; arcs?: Arc[]; labels?: number; pulse?: number; tops?: number;
};

const Pips: React.FC<{ n: number; color: string }> = ({ n, color }) => (
  <div style={{ display: 'flex', gap: 16 }}>
    {range(n).map((i) => <div key={i} style={{ width: 24, height: 24, borderRadius: 12, background: color }} />)}
  </div>
);

const Tile: React.FC<{ x: number; y: number; color: string; dashed?: boolean; op?: number; sc?: number; z?: number; fill?: string; children?: React.ReactNode }> = ({ x, y, color, dashed, op = 1, sc = 1, z = 1, fill, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: BW, height: BW, boxSizing: 'border-box', borderRadius: 26, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, background: fill ?? (dashed ? 'transparent' : `${color}26`), opacity: op, transform: `scale(${sc})`, zIndex: z, display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontWeight: 900, textAlign: 'center' }}>
    {children}
  </div>
);

const cellText = (t: React.ReactNode) => {
  const n = typeof t === 'string' ? t.length : 0;
  const size = typeof t === 'string' && /^[a-z]+$/.test(t) ? 50 : n >= 4 ? 50 : n === 3 ? 54 : 88;
  return <span style={{ fontSize: size, lineHeight: 1, whiteSpace: 'nowrap' }}>{t}</span>;
};

/** Legend for the cell glyphs (T = outer total, M = middle), 48 px. */
const Legend: React.FC<{ x: number; y: number; a: number; b?: number; pair?: boolean }> = ({ x, y, a, b, pair }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, lineHeight: 1 }}>
      <span style={{ color: G }}>{pair ? 'P' : 'T'} = {pair ? 'pair total' : 'outer total'}</span>
      {!pair && <span style={{ color: V, marginLeft: 36 }}>M = middle</span>}
    </div>
  </Show>
);

/** Column position (screen px) of the centre of column k of a board. */
const bcx = (b: { x: number; s?: number }, k: number) => b.x + (colX(k) + BW / 2) * (b.s ?? 1);
const brow = (b: { y: number; s?: number }, r: number) => b.y + (ROWY[r] + BW / 2) * (b.s ?? 1);

const Board: React.FC<BoardProps> = ({ x, y, s = 1, n = 3, swap = 0, rev = 1, top = 1, sumOp = 1, nums, sum, carries = [], bands = [], solid = 0, arcs = [], labels = 1, pulse = 0, tops = 1 }) => {
  const names = n === 3 ? ['thousands', 'hundreds', 'tens', 'ones'] : ['hundreds', 'tens', 'ones'];
  const W = (n + 1) * PITCH - 16;
  const lastCol = n;
  const sw = swap;
  const arcY = (k: number) => Math.sin(Math.PI * k);
  const tint = (v: number) => 1 + 0.12 * Math.sin(Math.PI * v);
  const pos = (kind: 'g1' | 'g2') => {
    // reverse row: g1 travels from col 1 to col n, g2 from col n to col 1
    const from = kind === 'g1' ? 1 : lastCol;
    const to = kind === 'g1' ? lastCol : 1;
    return { x: colX(from) + (colX(to) - colX(from)) * sw, y: ROWY[1] + (kind === 'g1' ? -34 : 34) * arcY(sw) };
  };
  const topTiles: { kind: 'g1' | 'p' | 'g2'; col: number }[] = n === 3 ? [{ kind: 'g1', col: 1 }, { kind: 'p', col: 2 }, { kind: 'g2', col: 3 }] : [{ kind: 'g1', col: 1 }, { kind: 'g2', col: 2 }];
  const body = (kind: 'g1' | 'p' | 'g2') => {
    const color = kind === 'p' ? V : G;
    if (nums) {
      const t = kind === 'g1' ? nums.g1 : kind === 'g2' ? nums.g2 : nums.p;
      if (t) return <span style={{ fontSize: 88 }}>{t}</span>;
    }
    if (kind === 'p') return <div style={{ width: 30, height: 30, background: color, transform: 'rotate(45deg)', borderRadius: 6 }} />;
    return <Pips n={kind === 'g1' ? 1 : 2} color={color} />;
  };
  const sumCells: Cell[] = sum ?? range(n + 1).map((k) => (k === 0 ? {} : { t: '?', color: C.muted }));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: 600, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      {bands.map((b, i) => b.op > 0 && <div key={i} style={{ position: 'absolute', left: colX(b.col) - 8, top: 30, width: BW + 16, height: 500, borderRadius: 30, background: b.color, opacity: b.op * 0.16 }} />)}
      {labels > 0 && names.map((nm, k) => <div key={k} style={{ position: 'absolute', left: colX(k) - 8, width: BW + 16, top: 0, textAlign: 'center', fontSize: 24, fontWeight: 700, color: C.muted, opacity: labels }}>{nm}</div>)}
      {carries.map((c, i) => c.op > 0 && <div key={i} style={{ position: 'absolute', left: colX(c.col) + BW / 2 - 16, top: 28, fontSize: 52, fontWeight: 900, color: R, opacity: c.op, transform: `translateY(${(1 - c.op) * 10}px)` }}>1</div>)}
      {topTiles.map((t) => <Tile key={t.kind} x={colX(t.col)} y={ROWY[0]} color={t.kind === 'p' ? V : G} op={top} sc={t.kind === 'p' ? 1 : tint(pulse)}>{body(t.kind)}</Tile>)}
      <div style={{ position: 'absolute', left: colX(0), top: ROWY[1] + 14, width: BW, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.muted, opacity: rev * top }}>+</div>
      {n === 3 && <Tile x={colX(2)} y={ROWY[1]} color={V} op={rev * top}>{body('p')}</Tile>}
      {(['g1', 'g2'] as const).map((k) => {
        const p = pos(k);
        return <Tile key={k} x={p.x} y={p.y} color={G} op={rev * top} sc={tint(pulse) * (1 - 0.06 * Math.sin(Math.PI * sw))} z={5}>{body(k)}</Tile>;
      })}
      <div style={{ position: 'absolute', left: colX(0), top: LINEY, width: W, height: 6, borderRadius: 3, background: C.ink, opacity: 0.8 * rev * top }} />
      {sumCells.map((c, k) => {
        const filled = c.t !== undefined;
        if (k === 0 && !filled) {
          return <Tile key={k} x={colX(0)} y={ROWY[2]} color={solid > 0 ? C.muted : C.muted} dashed={solid < 0.5} op={sumOp * (0.45 + 0.55 * solid)} fill={solid >= 0.5 ? '#fff' : undefined} />;
        }
        const color = c.color ?? G;
        return <Tile key={k} x={colX(k)} y={ROWY[2]} color={color} dashed={c.ghost} op={sumOp * (c.op ?? 1)} fill={c.ghost ? 'transparent' : undefined}>{filled && cellText(c.t)}</Tile>;
      })}
      <svg width={W} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {arcs.map((a, i) => {
          if (a.op <= 0) return null;
          const y0 = ROWY[2] + BW + 10;
          const xa = colX(a.a) + BW / 2;
          const xb = colX(a.b) + BW / 2;
          const mid = (xa + xb) / 2;
          return (
            <g key={i} opacity={a.op}>
              <path d={`M ${xa} ${y0} C ${xa} ${y0 + 56}, ${xb} ${y0 + 56}, ${xb} ${y0}`} stroke={a.color} strokeWidth={9} fill="none" strokeLinecap="round" />
              <circle cx={xa} cy={y0} r={9} fill={a.color} />
              <circle cx={xb} cy={y0} r={9} fill={a.color} />
              {a.mark === 'x' && <path d={`M ${mid - 20} ${y0 + 56} l 40 40 M ${mid + 20} ${y0 + 56} l -40 40`} stroke={R} strokeWidth={12} strokeLinecap="round" />}
              {a.mark === 'tick' && <path d={`M ${mid - 26} ${y0 + 76} l 18 20 l 36 -44`} stroke={OK} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ---------- small shared pieces ----------
const Show: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b - 10, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 16}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; a: number; b?: number }> = ({ x, y, t, size = 60, color = C.ink, a, b }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}><Tex tex={t} size={size} color={color} /></div>
  </Show>
);

const Words: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; weight?: number; a: number; b?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 1000, size = 48, color = C.ink, weight = 800, a, b, align = 'left', children }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.2, textAlign: align }}>{children}</div>
  </Show>
);

const Tag: React.FC<{ x: number; y: number; color: string; a: number; b?: number; size?: number; children: React.ReactNode; center?: boolean }> = ({ x, y, color, a, b, size = 40, children, center }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </Show>
);

const Label: React.FC<{ x: number; y: number; color: string; a: number; b?: number; children: React.ReactNode }> = ({ x, y, color, a, b, children }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: x - 110, top: y, width: 220, textAlign: 'center', fontSize: 36, fontWeight: 900, color, lineHeight: 1.1 }}>{children}</div>
  </Show>
);

const CaseBoxes: React.FC<{ a: number; active: number; res: (string | null)[]; resColor: string[] }> = ({ a, active, res, resColor }) => {
  const names = ['No carry', 'Tens carries', 'Ones carries'];
  return (
    <Show a={a}>
      {names.map((nm, k) => (
        <div key={k} style={{ position: 'absolute', left: 780 + k * 372, top: 120, width: 340, height: 150, boxSizing: 'border-box', borderRadius: 26, border: `${k === active ? 7 : 4}px solid ${k === active ? C.ink : C.line}`, background: C.card, textAlign: 'center', padding: '12px 0' }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: k === active ? C.ink : C.muted }}>{nm}</div>
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.1, color: resColor[k] }}>{res[k] ?? ' '}</div>
        </div>
      ))}
    </Show>
  );
};

/** Row of answer chips. `pulses[i]` = frame chip i pulses; `tick` = frame chip C gets its check. */
const Chips: React.FC<{ x: number; y: number; w: number; gap: number; size: number; show: (i: number) => number; pulses?: number[]; tick?: number }> = ({ x, y, w, gap, size, show, pulses = [], tick }) => {
  const f = useCurrentFrame();
  const vals = [144, 180, 188, 196, 225];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {vals.map((v, i) => {
        const p = pulses[i] !== undefined ? ease(f, pulses[i], 6) * (1 - ease(f, pulses[i] + 14, 10)) : 0;
        const ticked = tick !== undefined && i === 2 && f >= tick;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), width: w, boxSizing: 'border-box', background: ticked ? OK : C.card, color: ticked ? '#fff' : C.ink, borderRadius: 20, padding: '10px 0', textAlign: 'center', fontSize: size, fontWeight: 800, boxShadow: p > 0 ? `0 0 0 ${6 * p}px ${C.primary}` : '0 4px 14px rgba(30,40,80,0.07)', position: 'relative', transform: `${fadeUp(f, show(i), 10).transform} scale(${1 + 0.09 * p})` }}>
            <span style={{ color: ticked ? '#fff' : C.muted, fontSize: size * 0.66, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
            {ticked && <span style={{ position: 'absolute', right: -14, top: -22, width: 50, height: 50, borderRadius: 25, background: '#fff', border: `4px solid ${OK}`, color: OK, fontSize: 34, lineHeight: '42px' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Staircase of dots: row t (2..9) has t-1 dots. `rowStart(t)` = frame the row appears. */
const Stairs: React.FC<{ x: number; y: number; dot: number; pitch: number; lab: number; rowStart: (t: number) => number; from?: number; to?: number }> = ({ x, y, dot, pitch, lab, rowStart, from = 2, to = 9 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(to - from + 1).map((r) => {
        const t = from + r;
        const o = ease(f, rowStart(t), 8);
        return (
          <div key={t} style={{ position: 'absolute', left: x, top: y + r * pitch, display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateX(${(1 - o) * -14}px)` }}>
            <div style={{ width: lab, fontSize: Math.max(48, lab * 0.6), fontWeight: 900, color: C.muted, textAlign: 'right' }}>{t}</div>
            {range(t - 1).map((d) => <div key={d} style={{ width: dot, height: dot, borderRadius: dot / 2, background: G, marginRight: dot * 0.25 - 14 }} />)}
          </div>
        );
      })}
    </>
  );
};

const bigDigit = 104;
const DW = 66;
/** Stacked addition, right edge at `x`. */
const Stack: React.FC<{ x: number; y: number; a: string; b: string; s: string; start: number; arcStart: number; ok: boolean; sumColor?: string }> = ({ x, y, a, b, s, start, arcStart, ok, sumColor }) => {
  const f = useCurrentFrame();
  const w = s.length * DW;
  const row = (str: string, yy: number, o: number, color = C.ink) => (
    <div style={{ position: 'absolute', left: x - str.length * DW, top: yy, opacity: o, display: 'flex', fontSize: bigDigit, fontWeight: 900, color, lineHeight: 1.1 }}>
      {str.split('').map((ch, i) => <div key={i} style={{ width: DW, textAlign: 'center' }}>{ch}</div>)}
    </div>
  );
  const arcP = ease(f, arcStart, 14);
  const col = ok ? OK : R;
  const yA = y + 262 + 120;
  const x0 = x - w + DW / 2;
  const x1 = x - DW / 2;
  return (
    <>
      {row(a, y, ease(f, start, 10))}
      {row(b, y + 114, ease(f, start + 10, 10))}
      <div style={{ position: 'absolute', left: x - w - 70, top: y + 114, fontSize: bigDigit, fontWeight: 900, color: C.muted, lineHeight: 1.1, opacity: ease(f, start + 10, 10) }}>+</div>
      <div style={{ position: 'absolute', left: x - w - 16, top: y + 244, width: w + 16, height: 6, background: C.ink, borderRadius: 3, opacity: ease(f, start + 22, 8) }} />
      {row(s, y + 262, ease(f, start + 26, 10), sumColor ?? C.ink)}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} opacity={arcP}>
        <path d={`M ${x0} ${yA} C ${x0} ${yA + 60}, ${x1} ${yA + 60}, ${x1} ${yA}`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" />
        <circle cx={x0} cy={yA} r={10} fill={col} />
        <circle cx={x1} cy={yA} r={10} fill={col} />
        {ok ? (
          <path d={`M ${(x0 + x1) / 2 - 28} ${yA + 92} l 20 22 l 40 -48`} stroke={OK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d={`M ${(x0 + x1) / 2 - 24} ${yA + 66} l 48 48 M ${(x0 + x1) / 2 + 24} ${yA + 66} l -48 48`} stroke={R} strokeWidth={14} strokeLinecap="round" />
        )}
      </svg>
    </>
  );
};

const PillPair: React.FC<{ a: number; b: number; qa: number; guess?: number; ra?: string; rb?: string; y: number; big?: boolean }> = ({ a, b, qa, guess, ra, rb, y, big }) => {
  const f = useCurrentFrame();
  const pill = (x: number, color: string, label: string, res: string | undefined, start: number) => (
    <div style={{ position: 'absolute', left: x - 270, top: y, width: 540, height: big ? 190 : 100, boxSizing: 'border-box', borderRadius: big ? 36 : 999, border: `8px solid ${color}`, background: C.card, ...fadeUp(f, start), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color, lineHeight: 1.05 }}>
      <div style={{ fontSize: 52 }}>{label}</div>
      {res !== undefined && <div style={{ fontSize: 88, opacity: ease(f, start + 8, 10) }}>{res}</div>}
      {res === undefined && (
        <div style={{ position: 'absolute', right: -22, top: -34, width: 64, height: 64, borderRadius: 32, background: C.amber, color: '#fff', fontSize: 48, lineHeight: '64px', opacity: ease(f, qa, 10) }}>?</div>
      )}
    </div>
  );
  const g = guess !== undefined ? ease(f, guess, 10) : 0;
  const bump = guess !== undefined ? 1 + 0.06 * Math.max(0, Math.sin((f - guess) / 6)) * g : 1;
  return (
    <>
      {pill(960 - 320, G, '3-digit sums', ra, a)}
      <div style={{ position: 'absolute', left: 960 - 30, top: y + (big ? 60 : 24), fontSize: 44, fontWeight: 900, color: C.muted, opacity: ease(f, b, 10) }}>vs</div>
      {pill(960 + 320, V, '4-digit sums', rb, b)}
      {guess !== undefined && (
        <div style={{ position: 'absolute', left: 1300, top: 250, background: C.amber, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 60, fontWeight: 900, opacity: g, transform: `scale(${bump}) rotate(4deg)` }}>Guess now!</div>
      )}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = ease(f, at(scene, 0, 0.4), at(scene, 0, 0.88) - at(scene, 0, 0.4));
  return (
    <>
      <Board x={676} y={108} swap={swap} rev={ease(f, 6, 14)} />
      <PillPair a={at(scene, 1, 0.25)} b={at(scene, 1, 0.5)} qa={at(scene, 1, 0.55)} y={690} />
    </>
  );
};

const CARD_X = 80;
const CARD_W = 1140;
const QuestionCard: React.FC<{ marks?: number[] }> = ({ marks = [1e9, 1e9, 1e9, 1e9] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X, top: 130, width: CARD_W, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '28px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }}>
      A <Mark on={marks[0]}>three-digit number</Mark> has a <Mark on={marks[1]}>ones digit that is not 0</Mark>. It is added to the number formed by <Mark on={marks[2]}>reversing its digits</Mark>. For how many such numbers is the sum a <Mark on={marks[3]}>palindrome</Mark>?
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board x={1560} y={118} s={0.5} swap={1} />
      <QuestionCard marks={[c(1, 0.15), c(1, 0.62), c(2, 0.45), c(2, 0.85)]} />
      <Chips x={CARD_X} y={560} w={204} gap={30} size={50} show={() => 6} pulses={[c(3, 0.22), c(3, 0.42), c(3, 0.58), c(3, 0.74), c(3, 0.9)]} />
      <div style={{ position: 'absolute', left: 1560, top: 400, width: 284, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, opacity: ease(f, c(2, 0.3), 12) }}>number + reverse</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Words x={960} y={118} w={1400} size={54} color={G} align="center" a={c(0, 0.0)}>A palindrome reads the same both ways</Words>
      <Stack x={640} y={210} a="123" b="321" s="444" start={c(0, 0.3)} arcStart={c(0, 0.7)} ok sumColor={OK} />
      <Stack x={1500} y={210} a="119" b="911" s="1030" start={c(1, 0.12)} arcStart={c(1, 0.62)} ok={false} sumColor={R} />
    </>
  );
};

const Card: React.FC<{ marks?: number[] }> = QuestionCard;

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card />
    <Chips x={CARD_X} y={560} w={204} gap={30} size={50} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const BX = 60;
const BY = 120;

const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const swap1 = ease(f, c(0, 0.55), 22);
  const re = ease(f, c(1, 0.12), 16) * (1 - ease(f, c(1, 0.45), 16));
  const swapV = f < c(1, 0.1) ? swap1 : 1 - re + ease(f, c(1, 0.5), 18) * re;
  const pulse = Math.max(ease(f, c(1, 0.1), 8) * (1 - ease(f, c(1, 0.4), 10)), 0);
  const bTens = ease(f, c(2, 0.2), 12);
  const bEnds = ease(f, c(2, 0.62), 12);
  const gh = (k: number) => {
    const p = ((f - c(3, 0.2)) / 40) % 2;
    const q = f < c(3, 0.2) ? 0 : p < 1 ? (k === 2 ? Math.sin(Math.PI * p) : 0) : (k === 1 ? Math.sin(Math.PI * (p - 1)) : 0);
    return q * 0.65;
  };
  return (
    <>
      <Board x={BX} y={BY} swap={swapV} rev={ease(f, c(0, 0.45), 14)} top={ease(f, 2, 12)} pulse={pulse}
        bands={[{ col: 2, color: V, op: bTens * (1 - bEnds * 0) }, { col: 1, color: G, op: bEnds }, { col: 3, color: G, op: bEnds }]}
        carries={[{ col: 1, op: gh(1) }, { col: 2, op: gh(2) }]} sumOp={0} />
      <Label x={bcx({ x: BX }, 1)} y={650} color={G} a={c(2, 0.62)}>outer<br />total</Label>
      <Label x={bcx({ x: BX }, 2)} y={650} color={V} a={c(2, 0.2)}>middle<br />+ middle</Label>
      <Label x={bcx({ x: BX }, 3)} y={650} color={G} a={c(2, 0.62)}>outer<br />total</Label>
      <Label x={(bcx({ x: BX }, 1) + bcx({ x: BX }, 3)) / 2} y={505} color={G} a={c(1, 0.3)} b={c(2, 0.2)}>outer pair</Label>
      <Words x={780} y={330} w={1080} size={56} a={c(0, 0.3)} b={c(1, 0)}>Stack the number on its reverse, then add each column</Words>
      <Words x={780} y={330} w={1080} size={56} color={G} a={c(1, 0.12)} b={c(2, 0)}>First and last digits swap: the <span style={{ textDecoration: 'underline' }}>outer pair</span></Words>
      <Words x={780} y={330} w={1080} size={56} a={c(2, 0.2)} b={c(3, 0)}>
        <span style={{ color: V }}>Tens: middle + middle</span>
        <div style={{ marginTop: 24, color: G }}>Hundreds and ones: both add the outer pair</div>
      </Words>
      <Words x={1320} y={310} w={800} size={170} color={C.ink} align="center" weight={900} a={c(3, 0.3)}>Carry<span style={{ color: R }}>?</span></Words>
    </>
  );
};

const SolNoCarry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sumE = [{}, { t: 'T' }, { t: '2M', color: V }, { t: 'T' }];
  const rowStart = (t: number) => (t === 2 ? c(4, 0.45) : c(5, 0.08 + ((t - 3) / 7) * 0.72));
  const board: BoardProps = { x: BX, y: BY, swap: 1, sumOp: ease(f, c(0, 0.3), 14), arcs: [{ a: 1, b: 3, color: G, op: ease(f, c(1, 0.35), 14), mark: 'tick' }] };
  return (
    <>
      <Board {...board} sum={sumE} />
      <Legend x={60} y={806} a={c(0, 0.3)} />
      <CaseBoxes a={0} active={0} res={[f >= c(6, 0.78) ? '180' : null, null, null]} resColor={[OK, C.muted, C.muted]} />
      <Tag x={bcx({ x: BX }, 2)} y={736} size={40} color={G} a={c(1, 0.45)} center>palindrome every time</Tag>
      <Eq x={780} y={310} t={tex`\text{outer total} \le 9`} color={G} a={c(2, 0.3)} />
      <Eq x={780} y={400} t={tex`2 \times \text{middle} \le 9`} color={V} a={c(2, 0.62)} />
      <Show a={c(3, 0.2)}>
        {range(5).map((i) => {
          const o = ease(f, c(3, 0.25 + i * 0.1), 8);
          return <div key={i} style={{ position: 'absolute', left: 780 + i * 112, top: 500, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${V}`, background: `${V}26`, color: V, fontSize: 60, fontWeight: 900, textAlign: 'center', lineHeight: '82px', opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>{i}</div>;
        })}
      </Show>
      <Tag x={780} y={610} color={V} a={c(3, 0.82)}>5 options</Tag>
      <Words x={1400} y={304} w={460} size={48} color={C.muted} a={c(4, 0.1)}>outer total</Words>
      <Show a={c(4, 0.1)}><Stairs x={1400} y={372} dot={28} pitch={54} lab={60} rowStart={rowStart} /></Show>
      <Eq x={780} y={690} t={tex`1+2+\cdots+8 = 36`} a={c(6, 0.2)} size={56} />
      <Eq x={780} y={762} t={tex`36 \times 5`} a={c(6, 0.5)} size={60} />
      <Eq x={1010} y={762} t={tex`= 180`} a={c(6, 0.78)} color={OK} size={60} />
    </>
  );
};

const SolCarry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ph = (i: number) => f >= c(i);
  const sumState = (): Cell[] => {
    if (f < c(1)) return [{}, { t: 'T+1' }, { t: '2M', color: V }, { t: 'T' }];
    if (f < c(2)) return [{}, { t: '?', color: C.muted }, { t: '?', color: C.muted }, { t: '?', color: C.muted }];
    if (f < c(3)) return [{ t: '1', color: R }, { t: '?', color: C.muted }, { t: '?', color: C.muted }, { t: '1', ghost: true, op: 0.7 }];
    if (f < c(4)) return [{ t: '1', color: R }, { t: '?', color: C.muted }, { t: '?', color: C.muted }, { t: '1' }];
    if (f < c(5)) return [{ t: '1', color: R }, { t: '?', color: C.muted }, { t: '2M+1', color: V }, { t: '1' }];
    if (f < c(6)) return [{ t: '1', color: R }, { t: '1' }, { t: '1', color: V }, { t: '1' }];
    if (f < c(7)) return [{ t: '1', color: R }, { t: '2', color: R }, { t: 'odd', color: V }, { t: '1' }];
    return [{ t: '1', color: R }, { t: '1' }, { t: '1', color: V }, { t: '1' }];
  };
  const stack = f >= c(7);
  const nums0 = f >= c(5, 0.8) && f < c(6) ? { g1: '', p: '0', g2: '' } : undefined;
  const nums = stack ? { g1: '2', p: '0', g2: '9' } : nums0;
  const arcs: Arc[] = [
    { a: 1, b: 3, color: R, op: ease(f, c(0, 0.5), 12) * (1 - ease(f, c(1, 0), 8)), mark: 'x' },
    { a: 0, b: 3, color: G, op: ease(f, c(2, 0.6), 12) * (1 - ease(f, c(5, 0), 8)) },
    { a: 1, b: 2, color: R, op: ease(f, c(6, 0.5), 12) * (1 - ease(f, c(7, 0), 8)), mark: 'x' },
  ];
  const carries = [
    { col: 1, op: ease(f, c(0, 0.2), 10) * (1 - ease(f, c(1, 0), 8)) + ease(f, c(6, 0.2), 10) * (1 - ease(f, c(7, 0), 8)) },
    { col: 2, op: ease(f, c(1, 0.3), 10) },
  ];
  const bands = [{ col: 1, color: R, op: ease(f, c(0, 0.2), 10) * (1 - ease(f, c(1, 0), 8)) }, { col: 2, color: R, op: ease(f, c(1, 0.3), 10) * (1 - ease(f, c(2, 0), 8)) }];
  const solid = ease(f, c(1, 0.7), 14);
  const sum = sumState();
  const res: (string | null)[] = ['180', ph(0) && f < c(1) ? 'never' : f >= c(1) ? 'never' : null, f >= c(7) ? '8' : null];
  res[1] = f >= c(0, 0.4) ? 'never' : null;
  const act = f < c(1) ? 1 : 2;
  const thousandsRed = solid > 0.5;
  void thousandsRed;
  const ans = ease(f, c(9, 0.25), 10);
  return (
    <>
      <Board x={BX} y={BY} sum={sum} solid={solid} arcs={arcs} carries={carries} bands={bands} nums={nums} swap={1} />
      <Legend x={60} y={802} a={c(0, 0.1)} b={c(2, 0)} />
      <Legend x={60} y={802} a={c(4, 0.1)} b={c(6, 0)} />
      <CaseBoxes a={0} active={act} res={res} resColor={[OK, R, OK]} />
      {/* right side, one block per line */}
      <Words x={780} y={320} w={1080} size={52} a={c(0, 0.15)} b={c(1, 0)}>
        <div>hundreds: <span style={{ color: G }}>outer total</span> <span style={{ color: R }}>+ 1</span></div>
        <div>ones: <span style={{ color: G }}>outer total</span></div>
        <div style={{ color: R, marginTop: 14 }}>the ends can't match</div>
      </Words>
      <Eq x={780} y={330} t={tex`\text{outer total} \ge 10`} color={G} a={c(1, 0.5)} b={c(2, 0)} />
      <Eq x={780} y={430} t={tex`\text{4 digits}`} a={c(1, 0.8)} b={c(2, 0)} size={52} />
      <Eq x={780} y={330} t={tex`\text{sum} < 2000`} a={c(2, 0.1)} b={c(3, 0)} />
      <Words x={780} y={440} w={1080} size={48} color={R} a={c(2, 0.4)} b={c(3, 0)}>thousands digit 1, so the ones digit is 1 too</Words>
      <Words x={780} y={320} w={1080} size={48} a={c(3, 0.05)} b={c(4, 0)}>the ones digit is the outer total's last digit</Words>
      <Eq x={780} y={430} t={tex`\text{outer total} = 11`} color={G} a={c(3, 0.55)} b={c(4, 0)} />
      <Eq x={780} y={330} t={tex`2 \times \text{middle} + 1`} color={V} a={c(4, 0.1)} b={c(5, 0)} />
      <Tag x={780} y={440} color={V} a={c(4, 0.55)} b={c(5, 0)} size={56}>always odd</Tag>
      <Words x={780} y={310} w={1080} size={50} color={C.ink} a={c(5, 0.08)} b={c(6, 0)}>
        <div style={{ color: V }}>no carry from the tens:</div>
        <div>hundreds digit = <span style={{ color: G }}>1</span></div>
        <div>so tens digit = 1</div>
      </Words>
      <Tag x={780} y={560} color={V} a={c(5, 0.75)} b={c(6, 0)} size={56}>middle = 0</Tag>
      <Words x={780} y={310} w={1080} size={50} a={c(6, 0.08)} b={c(7, 0)}>
        <div style={{ color: R }}>tens carries:</div>
        <div>hundreds digit = 2</div>
        <div>tens digit is <span style={{ color: V }}>odd</span></div>
      </Words>
      <Tag x={780} y={560} color={R} a={c(6, 0.6)} b={c(7, 0)} size={52}>2 ≠ odd</Tag>
      <Eq x={780} y={310} t={tex`(2,9)\ (3,8)\ \cdots\ (9,2)`} a={c(7, 0.28)} b={c(8, 0)} color={G} size={60} />
      <Tag x={780} y={420} color={OK} a={c(7, 0.7)} b={c(8, 0)} size={56}>8 numbers</Tag>
      <Words x={780} y={520} w={1080} size={44} color={C.muted} a={c(7, 0.5)} b={c(8, 0)}>209 + 902 = 1111</Words>
      <Eq x={780} y={350} t={tex`180 + 8 =`} a={c(8, 0.1)} b={c(10, 0)} size={110} />
      <Show a={c(9, 0.2)} b={c(10, 0)}><div style={{ position: 'absolute', left: 1420, top: 340, fontSize: 150, fontWeight: 900, color: OK, opacity: ans, lineHeight: 1.1 }}>188</div></Show>
      <Chips x={780} y={700} w={200} gap={16} size={48} show={() => c(8, 0.3)} tick={c(9, 0.8)} />
      <Sequence from={Math.max(0, at(scene, 9, 1) - 14)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <PillWrap a={c(10, 0.1)} ra="180" rb="8" />
    </>
  );
};

const PillWrap: React.FC<{ a: number; ra: string; rb: string }> = ({ a, ra, rb }) => (
  <Show a={a}>
    <div style={{ position: 'absolute', left: 0, top: 0 }}>
      <PillPairInner a={a} ra={ra} rb={rb} />
    </div>
  </Show>
);
const PillPairInner: React.FC<{ a: number; ra: string; rb: string }> = ({ a, ra, rb }) => {
  const f = useCurrentFrame();
  const card = (x: number, color: string, label: string, res: string, big: boolean) => (
    <div style={{ position: 'absolute', left: x, top: 290, width: 500, height: 250, boxSizing: 'border-box', borderRadius: 36, border: `8px solid ${color}`, background: C.card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color, fontWeight: 900, transform: `scale(${big ? 1.04 : 1})`, opacity: ease(f, a, 10) }}>
      <div style={{ fontSize: 52 }}>{label}</div>
      <div style={{ fontSize: big ? 130 : 96, lineHeight: 1.1 }}>{res}</div>
    </div>
  );
  return (
    <>
      {card(780, G, '3-digit sums', ra, true)}
      <div style={{ position: 'absolute', left: 1290, top: 385, fontSize: 48, fontWeight: 900, color: C.muted }}>vs</div>
      {card(1360, V, '4-digit sums', rb, false)}
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const TX = [330, 490, 650];
  const tile = (x: number, y: number, kind: 'g1' | 'g2' | 'p', hl: number, color: string) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${kind === 'p' ? V : G}`, background: `${kind === 'p' ? V : G}26`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.1 * hl})`, boxShadow: hl > 0 ? `0 0 0 ${8 * hl}px ${color}55` : 'none' }}>
      {kind === 'p' ? <div style={{ width: 28, height: 28, background: V, transform: 'rotate(45deg)', borderRadius: 6 }} /> : <Pips n={kind === 'g1' ? 1 : 2} color={G} />}
    </div>
  );
  const hl1 = ease(f, c(0, 0.2), 10) * (1 - ease(f, c(1, 0), 10));
  const hl2 = ease(f, c(1, 0.1), 10) * (1 - ease(f, c(2, 0), 10));
  const tabOp = 1 - ease(f, c(3, 0), 10);
  const digits = [0, 2, 4, 6, 8];
  const stepIdx = Math.min(4, Math.max(0, Math.floor((f - c(4, 0.1)) / ((c(4, 0.46) - c(4, 0.1)) / 5))));
  const stepOn = f >= c(4, 0.1);
  const done = f >= c(4, 0.5);
  const L = 140, X1 = 1780;
  const px = (v: number) => L + ((v - 1111) / 180) * (X1 - L);
  const ticks = range(10).map((i) => 1111 + i * 20);
  return (
    <>
      {/* place-value table */}
      <Show a={0} b={c(3, 0)}>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: tabOp }}>
          {['100', '10', '1'].map((h, i) => <div key={h} style={{ position: 'absolute', left: TX[i], top: 140, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{h}</div>)}
          <div style={{ position: 'absolute', left: 60, top: 270, fontSize: 40, fontWeight: 800, color: C.muted }}>number</div>
          <div style={{ position: 'absolute', left: 60, top: 420, fontSize: 40, fontWeight: 800, color: C.muted }}>reverse</div>
          {tile(TX[0], 250, 'g1', hl1, G)}
          {tile(TX[1], 250, 'p', hl2, V)}
          {tile(TX[2], 250, 'g2', 0, G)}
          {tile(TX[0], 400, 'g2', 0, G)}
          {tile(TX[1], 400, 'p', hl2, V)}
          {tile(TX[2], 400, 'g1', hl1, G)}
        </div>
      </Show>
      <Eq x={880} y={250} t={tex`100 + 1 = 101`} color={G} a={c(0, 0.3)} b={c(3, 0)} size={64} />
      <Eq x={880} y={380} t={tex`10 + 10 = 20`} color={V} a={c(1, 0.2)} b={c(3, 0)} size={64} />
      <Eq x={110} y={610} t={tex`\text{sum} = 101 \times (\text{outer total}) + 20 \times (\text{middle})`} a={c(2, 0.3)} b={c(5, 0.8)} size={58} />
      <Eq x={120} y={200} t={tex`101 \times 5 = 505`} color={G} a={c(3, 0.3)} b={c(5, 0.8)} size={66} />
      <Eq x={120} y={330} t={tex`505 + 20 \times (\text{middle})`} a={c(3, 0.65)} b={c(5, 0.8)} size={60} />
      {/* L5 stepper */}
      <Show a={c(4, 0.05)} b={c(5, 0.8)}>
        <div style={{ position: 'absolute', left: 1000, top: 190, display: 'flex', fontSize: 150, fontWeight: 900, lineHeight: 1 }}>
          <div style={{ width: 100, textAlign: 'center', color: G }}>5</div>
          <div style={{ width: 100, textAlign: 'center', color: done ? G : V }}>{stepOn ? digits[stepIdx] : '?'}</div>
          <div style={{ width: 100, textAlign: 'center', color: G }}>5</div>
        </div>
        <svg width={300} height={90} style={{ position: 'absolute', left: 1000, top: 345, opacity: ease(f, c(4, 0.5), 10) }}><path d="M 50 4 C 50 60, 250 60, 250 4" stroke={OK} strokeWidth={9} fill="none" strokeLinecap="round" /></svg>
        <div style={{ position: 'absolute', left: 960, top: 430, width: 380, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>middle: 0 to 4</div>
      </Show>
      <Eq x={120} y={470} t={tex`505 + 100 = {\color{#ef4343}6}05`} a={c(4, 0.78)} b={c(5, 0.8)} size={66} />
      <Eq x={120} y={190} t={tex`\text{outer total} \ge 10`} color={G} a={c(5, 0.1)} b={c(6, 0)} size={66} />
      <Words x={120} y={320} w={1700} size={50} a={c(5, 0.35)} b={c(6, 0)}>the sum starts with 1 and ends in the total's last digit</Words>
      <Eq x={120} y={440} t={tex`\text{outer total} = 11`} color={G} a={c(5, 0.82)} b={c(6, 0)} size={66} />
      <Eq x={120} y={150} t={tex`1111 + \underbrace{20 \times \text{middle}}_{\le\,180}`} a={c(6, 0.2)} b={c(8, 0)} size={74} />
      {/* L8 number line */}
      <Show a={c(7, 0.0)} b={c(8, 0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={L - 30} y1={570} x2={X1 + 30} y2={570} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {ticks.map((v) => <circle key={v} cx={px(v)} cy={570} r={11} fill={C.muted} />)}
          <circle cx={px(1111)} cy={570} r={20} fill={G} />
        </svg>
        <div style={{ position: 'absolute', left: px(1111) - 100, top: 605, width: 200, textAlign: 'center', fontSize: 52, fontWeight: 900, color: G }}>1111</div>
      </Show>
      <Show a={c(7, 0.3)} b={c(8, 0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={px(1221)} cy={570} r={20} fill={V} />
          <path d={`M ${px(1111)} 520 L ${px(1111)} 495 L ${px(1221)} 495 L ${px(1221)} 520`} stroke={R} strokeWidth={7} fill="none" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: px(1221) - 100, top: 605, width: 200, textAlign: 'center', fontSize: 52, fontWeight: 900, color: V }}>1221</div>
        <div style={{ position: 'absolute', left: (px(1111) + px(1221)) / 2 - 100, top: 430, width: 200, textAlign: 'center', fontSize: 56, fontWeight: 900, color: R }}>110</div>
      </Show>
      <Words x={960} y={725} w={1500} size={54} color={R} align="center" a={c(7, 0.55)} b={c(8, 0)}>110 is not a multiple of 20</Words>
      <Eq x={120} y={230} t={tex`\text{middle} = 0`} color={V} a={c(8, 0.1)} b={c(9, 0)} size={74} />
      <Tag x={120} y={380} color={OK} a={c(8, 0.5)} b={c(9, 0)} size={64}>8 numbers</Tag>
      <Show a={c(9, 0.45)}>
        <div style={{ position: 'absolute', left: 240, top: 210, width: 1440, boxSizing: 'border-box', borderRadius: 36, border: `7px solid ${V}`, background: C.card, textAlign: 'center', padding: '36px 40px' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: V }}>When would you pick this one?</div>
          <div style={{ fontSize: 66, fontWeight: 900, marginTop: 24 }}>One formula for every sum</div>
        </div>
      </Show>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; a: number; children: React.ReactNode }> = ({ x, y, letter, val, a, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 340, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${R}`, background: '#fff', padding: '14px 30px', ...fadeUp(f, a, 12) }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: R }}><span style={{ fontSize: 40, color: C.muted, marginRight: 14 }}>{letter}</span>{val}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const X1 = 50, X2 = 990, Y1 = 120, Y2 = 485;
  return (
    <>
      <TrapCard x={X1} y={Y1} letter="A" val="144" a={c(0, 0.0)}>{null}</TrapCard>
      <Eq x={X1 + 30} y={Y1 + 88} t={tex`36 \times 4 = 144`} a={c(0, 0.5)} size={58} />
      <Words x={X1 + 30} y={Y1 + 180} w={820} size={38} color={R} a={c(0, 0.3)}>middle digit stopped at 3</Words>
      <Eq x={X1 + 30} y={Y1 + 245} t={tex`143 + 341 = 484`} color={OK} a={c(1, 0.45)} size={56} />
      <TrapCard x={X2} y={Y1} letter="B" val="180" a={c(2, 0.0)}>{null}</TrapCard>
      <Words x={X2 + 30} y={Y1 + 100} w={820} size={44} color={R} a={c(2, 0.4)}>no-carry case only</Words>
      <Eq x={X2 + 30} y={Y1 + 225} t={tex`209 + 902 = 1111`} color={OK} a={c(3, 0.55)} size={56} />
      <TrapCard x={X1} y={Y2} letter="D" val="196" a={c(4, 0.0)}>{null}</TrapCard>
      <Words x={X1 + 30} y={Y2 + 100} w={820} size={44} color={R} a={c(4, 0.35)}>8 counted twice</Words>
      <Eq x={X1 + 30} y={Y2 + 210} t={tex`180 + 16 = 196`} a={c(4, 0.7)} size={56} />
      <TrapCard x={X2} y={Y2} letter="E" val="225" a={c(5, 0.0)}>{null}</TrapCard>
      <Eq x={X2 + 30} y={Y2 + 88} t={tex`45 \times 5 = 225`} a={c(5, 0.7)} size={58} />
      <Words x={X2 + 30} y={Y2 + 180} w={820} size={38} color={R} a={c(5, 0.4)}>outer total 10 counted as no carry</Words>
      <Eq x={X2 + 30} y={Y2 + 245} t={tex`109 + 901 = 1010`} color={R} a={c(6, 0.45)} size={56} />
      <Show a={c(6, 0.8)}><div style={{ position: 'absolute', left: X2 + 740, top: Y2 + 245, width: 64, height: 64, borderRadius: 32, background: R, color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '64px' }}>✕</div></Show>
    </>
  );
};

const VARIANT_Q = 'Two-digit number, ones digit not 0, plus its reverse. For how many such numbers is the sum a palindrome?';
const VariantCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, top: 190, width: 1020, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '32px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }}>
      <span style={{ color: V, fontWeight: 900 }}>Your turn. </span>{VARIANT_Q}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VariantCard />
      <Board x={1250} y={170} s={0.8} n={2} swap={ease(f, c(0, 0.4), 30)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const b = { x: 60, y: 125, s: 0.9, n: 2 as const };
  const pairLab = ease(f, c(0, 0.3), 12);
  let sum: Cell[] = [{}, { t: 'P' }, { t: 'P' }];
  if (f >= c(1, 0.35)) sum = [{}, { t: '7' }, { t: '7' }];
  if (f >= c(2, 0.2)) sum = [{ t: '1', color: R }, { t: '2' }, { t: '1' }];
  const arcs: Arc[] = [
    { a: 1, b: 2, color: G, op: ease(f, c(1, 0.5), 12) * (1 - ease(f, c(2, 0), 8)), mark: 'tick' },
    { a: 0, b: 2, color: G, op: ease(f, c(2, 0.6), 12), mark: 'tick' },
  ];
  const rowStart = (t: number) => c(1, 0.6 + ((t - 2) / 8) * 0.3);
  const echo = ease(f, c(4, 0.55), 12);
  return (
    <>
      <Board {...b} sum={sum} arcs={arcs} solid={ease(f, c(2, 0), 12)} swap={1} sumOp={pairLab} />
      <Legend x={60} y={800} a={c(0, 0.3)} b={c(2, 0.2)} pair />
      <Eq x={560} y={170} t={tex`\text{sum} = 11 \times (\text{pair total})`} a={c(0, 0.55)} b={c(1, 0)} size={62} />
      <Eq x={560} y={170} t={tex`\text{no carry: total} \le 9`} a={c(1, 0.05)} b={c(2, 0)} size={62} color={G} />
      <Eq x={560} y={290} t={tex`11 \times 7 = 77`} a={c(1, 0.35)} b={c(2, 0)} size={66} />
      <Tag x={560} y={420} color={OK} a={c(1, 0.62)} b={c(2, 0)} size={56}>36 pairs</Tag>
      <Show a={c(1, 0.55)} b={c(2, 0)}><Stairs x={1300} y={150} dot={22} pitch={50} lab={56} rowStart={rowStart} /></Show>
      <Eq x={560} y={170} t={tex`\text{carry: starts with 1, ends in 1}`} a={c(2, 0.05)} b={c(3, 0)} size={58} color={R} />
      <Eq x={560} y={290} t={tex`\text{total} = 11`} a={c(2, 0.3)} b={c(3, 0)} size={66} />
      <Eq x={560} y={410} t={tex`11 \times 11 = 121`} a={c(2, 0.5)} b={c(3, 0)} size={66} />
      <Tag x={560} y={540} color={OK} a={c(2, 0.78)} b={c(3, 0)} size={56}>8 pairs</Tag>
      <Eq x={560} y={300} t={tex`36 + 8 =`} a={c(3, 0.1)} b={c(4, 0)} size={120} />
      <Show a={c(4, 0.2)}><div style={{ position: 'absolute', left: 560, top: 250, fontSize: 240, fontWeight: 900, color: OK, lineHeight: 1 }}>44</div></Show>
      <Tag x={560} y={540} color={V} a={c(4, 0.55)} size={50}>same 36 and 8</Tag>
      <div style={{ opacity: echo }} />
      <Sequence from={Math.max(0, at(scene, 4, 1) - 14)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const box = (x: number, y: number, color: string, label: string, a: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 130, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${color}`, background: C.card, textAlign: 'center', fontSize: 56, fontWeight: 900, color, lineHeight: '116px', ...fadeUp(f, a, 12) }}>{label}</div>
  );
  return (
    <>
      <Show a={c(0, 0.05)} b={c(1, 0.0)}>
        <div style={{ position: 'absolute', left: 160, top: 210, width: 1600, boxSizing: 'border-box', borderRadius: 36, border: `7px solid ${G}`, background: C.card, textAlign: 'center', padding: '36px 30px' }}>
          <div style={{ fontSize: 56, fontWeight: 900, marginBottom: 30 }}>Write the sum in terms of the digits</div>
          <Tex tex={tex`101 \times (\text{outer total}) + 20 \times (\text{middle})`} size={66} />
        </div>
      </Show>
      <Show a={c(1, 0.08)} b={c(2, 0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 960 330 L 600 440 M 960 330 L 1320 440" stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 960 - 130, top: 210, width: 260, height: 120, boxSizing: 'border-box', borderRadius: 28, background: C.ink, color: '#fff', textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: '120px' }}>the sum</div>
        {box(390, 440, G, 'no carry', c(1, 0.2))}
        {box(1110, 440, R, 'carry', c(1, 0.3))}
        <div style={{ position: 'absolute', left: 160, top: 640, width: 1600, textAlign: 'center', fontSize: 62, fontWeight: 900, ...fadeUp(f, c(1, 0.6), 12) }}>check each, then add</div>
      </Show>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': SolSetup,
  'sol1-nocarry': SolNoCarry,
  'sol1-carry': SolCarry,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- YouTube thumbnail (1280x720): "Carry or No Carry?" over the addition board ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: R }}>Carry</span>, 'or No', 'Carry?']}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Board x={10} y={20} s={1.08} swap={1} labels={0}
        carries={[{ col: 2, op: 1 }]}
        bands={[{ col: 2, color: R, op: 1 }]}
        sum={[{}, { t: '?', color: G }, { t: '?', color: R }, { t: '?', color: G }]}
        arcs={[{ a: 1, b: 3, color: G, op: 1 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void NUNITO;
