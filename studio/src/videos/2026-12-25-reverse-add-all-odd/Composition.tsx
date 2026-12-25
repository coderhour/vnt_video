import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-reverse-add-all-odd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const B = C.blue; // outer digits
const V = C.violet; // middle digit
const O = C.amber; // carried 1
const OK = C.green; // odd digit of a sum
const BAD = C.red; // even digit of a sum
const tex = String.raw;

// ---------- the column addition (local coords; default position puts the thousands column centre at x = 330) ----------
const PX = 150; // column pitch
const CW = 130;
const CH = 150;
const RY = { N: 70, R: 240, S: 430 };
type D = { t?: string; c?: string; op?: number; fill?: boolean };
type Row = (D | undefined)[];
type BP = {
  ox?: number; oy?: number; s?: number;
  N?: Row; R?: Row; S?: Row;
  carries?: { col: number; op: number; color?: string; dy?: number }[];
  tile?: number; labels?: number; bar?: number;
  glow?: { col: number; color: string; op: number }[];
  rings?: { col: number; color: string; op: number }[];
  cr?: { row: 'N' | 'R' | 'S'; col: number; color: string; op: number }[];
};
const nd = (a: string, b: string, c: string): Row => [undefined, { t: a, c: B }, { t: b, c: V }, { t: c, c: B }];
const N348 = nd('3', '4', '8');
const R843 = nd('8', '4', '3');
const NAMES = ['thousands', 'hundreds', 'tens', 'ones'];

const Board: React.FC<BP> = ({ ox = 265, oy = 130, s = 1, N, R, S, carries = [], tile = 0, labels = 0, bar = 1, glow = [], rings = [], cr = [] }) => {
  const cell = (row: 'N' | 'R' | 'S', k: number, d: D | undefined) => {
    const y = RY[row];
    const base: React.CSSProperties = { position: 'absolute', left: k * PX, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' };
    if (row === 'S' && (!d || (d.t === '' && !d.fill))) {
      return <div key={row + k} style={{ ...base, border: `5px dashed ${d?.c ?? C.line}`, opacity: d?.op ?? 1 }} />;
    }
    if (!d) return null;
    const col = d.c ?? C.ink;
    const tl = row === 'S' ? (d.fill ? 1 : 0) : tile;
    return (
      <div key={row + k} style={{ ...base, opacity: d.op ?? 1, border: `5px solid ${tl > 0 ? col : 'transparent'}`, background: tl > 0 ? `${col}${d.fill ? '33' : '26'}` : 'transparent', ...(tl > 0 && tl < 1 && row !== 'S' ? { borderColor: col } : {}) }}>
        <span style={{ fontSize: 110, fontWeight: 900, lineHeight: 1, color: col, opacity: row === 'S' ? 1 : 1 - tile }}>{d.t}</span>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: ox, top: oy, width: 4 * PX, height: 580, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      {glow.map((g, i) => g.op > 0 && <div key={i} style={{ position: 'absolute', left: g.col * PX - 10, top: 60, width: CW + 20, height: 540, borderRadius: 32, background: g.color, opacity: g.op * 0.16 }} />)}
      {labels > 0 && NAMES.map((nm, k) => <div key={nm} style={{ position: 'absolute', left: k * PX - 10, top: 592, width: CW + 20, textAlign: 'center', fontSize: 28, fontWeight: 700, color: C.muted, opacity: labels }}>{nm}</div>)}
      {carries.map((c, i) => c.op > 0 && <div key={i} style={{ position: 'absolute', left: c.col * PX, top: 4 + (c.dy ?? 0), width: CW, textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: '60px', color: c.color ?? O, opacity: c.op }}>1</div>)}
      {[0, 1, 2, 3].map((k) => cell('N', k, N?.[k]))}
      <div style={{ position: 'absolute', left: 0, top: RY.R + 20, width: CW, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.muted, opacity: R ? 1 : 0 }}>+</div>
      {[0, 1, 2, 3].map((k) => cell('R', k, R?.[k]))}
      <div style={{ position: 'absolute', left: 0, top: 405, width: 4 * PX - 20, height: 8, borderRadius: 4, background: C.ink, opacity: 0.8 * bar }} />
      {[0, 1, 2, 3].map((k) => cell('S', k, S?.[k]))}
      {rings.map((r, i) => r.op > 0 && <div key={i} style={{ position: 'absolute', left: r.col * PX - 10, top: 60, width: CW + 20, height: 540, boxSizing: 'border-box', borderRadius: 34, border: `8px solid ${r.color}`, opacity: r.op }} />)}
      {cr.map((r, i) => r.op > 0 && <div key={i} style={{ position: 'absolute', left: r.col * PX - 8, top: RY[r.row] - 8, width: CW + 16, height: CH + 16, boxSizing: 'border-box', borderRadius: 32, border: `7px solid ${r.color}`, opacity: r.op }} />)}
    </div>
  );
};

/** Screen centre of column k of a board at its default position. */
const CX = (k: number) => 265 + k * PX + CW / 2;

// ---------- small helpers ----------
const Show: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  if (f < a || (b !== undefined && f >= b + 10)) return null;
  const o = ease(f, a, 10) * (b !== undefined ? 1 - ease(f, b, 10) : 1);
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; t: string; a: number; b?: number; size?: number; color?: string }> = ({ x, y, t, a, b, size = 62, color = C.ink }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      <Tex tex={t} size={size} color={color} />
    </div>
  </Show>
);

const Lbl: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; w?: number; children: React.ReactNode }> = ({ x, y, a, b, size = 52, color = C.ink, weight = 800, align = 'left', w = 900, children }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</div>
  </Show>
);

const Tag: React.FC<{ x: number; y: number; color: string; a: number; b?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, a, b, size = 50, children }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </Show>
);

const Sq: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; a: number; size?: number; dashed?: boolean; children?: React.ReactNode }> = ({ x, y, w = 110, h = 110, color, a, size = 64, dashed, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, a);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, background: dashed ? 'transparent' : `${color}26`, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(p, 1.1)})`, opacity: Math.min(1, p) }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; a: number; r?: number }> = ({ x, y, a, r = 34 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p, pointerEvents: 'none' }}>
      <path d={`M ${x - r} ${y - r} L ${x + r} ${y + r} M ${x + r} ${y - r} L ${x - r} ${y + r}`} stroke={BAD} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

const Arrow: React.FC<{ d: string; color: string; a: number; head: [number, number, number]; w?: number }> = ({ d, color, a, head, w = 8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  if (p <= 0) return null;
  const [hx, hy, ang] = head;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p, pointerEvents: 'none' }}>
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d="M -22 -16 L 0 0 L -22 16" stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${hx} ${hy}) rotate(${ang})`} />
    </svg>
  );
};

const Digits: React.FC<{ x: number; y: number; size: number; items: { t: string; c?: string }[]; pitch?: number; a?: number }> = ({ x, y, size, items, pitch, a = 0 }) => {
  const f = useCurrentFrame();
  const p = pitch ?? size * 0.58;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: size * 1.1, whiteSpace: 'nowrap', opacity: ease(f, a, 8) }}>
      {items.map((d, i) => <span key={i} style={{ position: 'absolute', left: i * p, width: p, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.1, color: d.c ?? C.ink }}>{d.t}</span>)}
    </div>
  );
};

const CHOICES = ['20', '50', '80', '100', '120'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: number; hiAt?: number }> = ({ x, y, start, hi, hiAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const lit = hi === i ? ease(f, hiAt, 10) : 0;
        return (
          <div key={i} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: lit > 0.5 ? C.green : C.card, color: lit > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * lit})` }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode }> = ({ x, y, w, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 600, lineHeight: 1.4 }}>{children}</div>
);

const QText: React.FC<{ size: number; m?: [number, number, number] }> = ({ size, m = [9e9, 9e9, 9e9] }) => (
  <>
    How many <Mark on={m[0]}>three-digit</Mark> numbers <Tex tex="N" size={size} /> with a <Mark on={m[1]}>nonzero units digit</Mark> have the property that <Mark on={m[2]}>every digit of <Tex tex="N + R" size={size} /> is odd</Mark>, where <Tex tex="R" size={size} /> is <Tex tex="N" size={size} /> with its digits reversed?
  </>
);

const Chip: React.FC<{ x: number; y: number; a: number; color?: string; children: React.ReactNode; w?: number; size?: number }> = ({ x, y, a, color = B, children, w = 80, size = 38 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 8);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${color}`, background: `${color}22`, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
      {children}
    </div>
  );
};

/** A row of pair chips: label, chips revealed between a and b, count at the right end. */
const PairRow: React.FC<{ y: number; label: string; pairs: [number, number][]; a: number; b: number; count: number; color?: string; countAt?: number }> = ({ y, label, pairs, a, b, count, color = B, countAt }) => (
  <>
    <Lbl x={960} y={y + 4} a={a} size={56} color={OK} weight={900} w={90}>{label}</Lbl>
    {pairs.map(([p, q], i) => <Chip key={i} x={1060 + i * 88} y={y} a={a + ((b - a) * i) / pairs.length} color={color} size={48}>{p} {q}</Chip>)}
    <Lbl x={1796} y={y} a={countAt ?? b} size={60} color={OK} weight={900} w={60}>{count}</Lbl>
  </>
);

const pairsOf = (t: number): [number, number][] => range(9).map((i) => [i + 1, t - (i + 1)] as [number, number]).filter(([, q]) => q >= 1 && q <= 9);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number) => (ease(f, c(1, 0.15 + i * 0.17), 6) > 0.5 ? OK : C.ink);
  const S: Row = ['1', '1', '9', '1'].map((t, i) => ({ t, c: g(i) }));
  return (
    <>
      <Board ox={600} oy={120} s={1.2} N={N348} R={R843} S={S} rings={[{ col: 2, color: V, op: ease(f, c(0, 0.3), 12) }]} />
      <Lbl x={1340} y={290} a={c(0, 0.4)} size={70} color={V} weight={900} w={540}>4 + 4 → 9 ?</Lbl>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={110} w={1680}><QText size={46} m={[c(0, 0.3), c(0, 0.65), c(1, 0.2)]} /></Card>
      <ChoiceRow x={120} y={420} start={(i) => c(2, 0.1 + i * 0.16)} />
      <Board ox={810} oy={530} s={0.5} N={N348} R={R843} S={['1', '1', '9', '1'].map((t) => ({ t, c: OK }))} />
    </>
  );
};

const RevRows: React.FC<{ x: number; digits: string; a: number; travel: number; color?: string }> = ({ x, digits, a, travel, color = C.ink }) => {
  const f = useCurrentFrame();
  const P = 120;
  const t = ease(f, travel, 28);
  return (
    <>
      <Digits x={x} y={140} size={150} pitch={P} a={a} items={digits.split('').map((d) => ({ t: d, c: color }))} />
      {digits.split('').map((d, j) => {
        const dx = (2 - j - j) * P * t;
        const lift = Math.sin(Math.PI * t) * 26 * (j === 1 ? 0 : j === 0 ? -1 : 1);
        return (
          <div key={j} style={{ position: 'absolute', left: x + j * P + dx, top: 300 + lift, width: P, textAlign: 'center', fontSize: 150, fontWeight: 900, lineHeight: 1.1, color, opacity: ease(f, a, 8) * (t > 0 ? 1 : 0) }}>{d}</div>
        );
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <RevRows x={140} digits="123" a={c(0, 0.05)} travel={c(0, 0.45)} />
      <Show a={c(1, 0.05)}>
        <Digits x={110} y={540} size={84} pitch={50} items={'123 + 321 = '.split('').map((t) => ({ t, c: C.ink }))} />
      </Show>
      <Digits x={110 + 12 * 50} y={540} size={84} pitch={50} a={c(1, 0.45)} items={'444'.split('').map((t) => ({ t, c: BAD }))} />
      <Tag x={140} y={680} color={BAD} a={c(1, 0.6)} size={46}>all even: fails</Tag>
      <RevRows x={1060} digits="348" a={c(2, 0.05)} travel={c(2, 0.12)} />
      <Show a={c(2, 0.15)}>
        <Digits x={1000} y={540} size={84} pitch={50} items={'348 + 843 = '.split('').map((t) => ({ t, c: C.ink }))} />
      </Show>
      <Digits x={1000 + 12 * 50} y={540} size={84} pitch={50} a={c(2, 0.5)} items={'1191'.split('').map((t) => ({ t, c: OK }))} />
      <Tag x={1030} y={680} color={OK} a={c(2, 0.65)} size={46}>all odd: works</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={130} w={1240}><div style={{ fontSize: 42 }}><QText size={42} /></div></Card>
    <ChoiceRow x={80} y={470} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

const SolColumns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const glow = ease(f, c(1, 0.3), 12);
  const tile = ease(f, c(2, 0.05), 14);
  return (
    <>
      <Board labels={1} N={N348} R={R843} tile={tile}
        glow={[{ col: 1, color: B, op: glow }, { col: 3, color: B, op: glow }]} />
      <Show a={0} b={c(2, 0.05)}>
        <Arrow d="M 480 325 L 780 385" color={B} a={c(1, 0.25)} head={[780, 385, 11]} />
        <Arrow d="M 780 325 L 480 385" color={B} a={c(1, 0.4)} head={[480, 385, 169]} />
      </Show>
      <Lbl x={960} y={200} a={c(1, 0.15)} size={52} weight={800} w={900}>first and last digits swap</Lbl>
      <Lbl x={960} y={290} a={c(2, 0.2)} size={56} color={B} weight={900}>outer digits</Lbl>
      <Lbl x={960} y={370} a={c(2, 0.3)} size={56} color={V} weight={900}>middle digit</Lbl>
      <Lbl x={900} y={560} a={c(2, 0.45)} size={52} weight={900} w={960}>
        <span style={{ color: B }}>outer total</span> = <span style={{ color: B }}>■</span> + <span style={{ color: B }}>■</span>
      </Lbl>
    </>
  );
};

const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tile = 1 - ease(f, c(2, 0.0), 14);
  const drop = ease(f, c(1, 0.4), 14);
  const S: Row = [undefined, undefined, { t: '9', c: OK, op: ease(f, c(2, 0.55), 10) }, { t: '1', c: OK, op: ease(f, c(3, 0.25), 10) }];
  return (
    <>
      <Board N={N348} R={R843} S={S} tile={tile} glow={[{ col: 2, color: V, op: ease(f, c(0, 0.1), 12) }]}
        carries={[{ col: 2, op: drop, dy: -40 * (1 - drop) }]} />
      <Eq x={960} y={190} t={tex`0+0,\ 1+1,\ 2+2,\ 3+3,\ 4+4,\ \dots`} a={c(0, 0.3)} b={c(1, 0)} size={44} />
      <Eq x={960} y={290} t={tex`0,\ 2,\ 4,\ 6,\ 8,\ \dots`} a={c(0, 0.6)} b={c(1, 0)} size={62} color={V} />
      <Lbl x={960} y={400} a={c(0, 0.75)} b={c(1, 0)} size={56} color={V} weight={900}>always even</Lbl>
      <Eq x={960} y={230} t={tex`\text{even} + 1 = \text{odd}`} a={c(1, 0.55)} b={c(2, 0)} size={70} color={O} />
      <Eq x={900} y={290} t={tex`4 + 4 + 1 = 9`} a={c(2, 0.15)} b={c(3, 0)} size={78} />
      <Eq x={960} y={210} t={tex`3 + 8 = 11`} a={c(3, 0.1)} size={70} color={B} />
      <Lbl x={960} y={310} a={c(3, 0.25)} size={54} weight={800}>write 1, carry 1</Lbl>
      <Arrow d="M 750 160 L 676 160" color={O} a={c(3, 0.3)} head={[660, 160, 180]} />
      <Show a={c(3, 0.6)}>
        <div style={{ position: 'absolute', left: 960, top: 430, padding: '14px 36px', borderRadius: 28, border: `7px solid ${O}`, background: C.card }}>
          <Tex tex={tex`\text{outer total} \ge 10`} size={66} />
        </div>
      </Show>
    </>
  );
};

const SolOuter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ev = ease(f, c(1, 0.55), 14);
  return (
    <>
      <Board N={N348} R={R843} S={[undefined, undefined, { t: '9', c: OK }, { t: '1', c: OK }]} carries={[{ col: 2, op: 1 }]}
        cr={[{ row: 'S', col: 3, color: OK, op: ease(f, c(0, 0.1), 12) }]} />
      <Lbl x={960} y={110} a={c(0, 0.3)} b={c(1, 0)} size={56} color={OK} weight={900}>outer total is odd</Lbl>
      <Show a={c(1, 0.05)}>
        {range(9).map((i) => {
          const v = 10 + i;
          const odd = v % 2 === 1;
          return (
            <div key={v} style={{ position: 'absolute', left: 960 + i * 100, top: 190, width: 90, height: 80, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${odd ? OK : C.line}`, background: odd ? `${OK}22` : C.card, fontSize: 48, fontWeight: 900, color: odd ? OK : C.ink, textAlign: 'center', lineHeight: '72px', opacity: odd ? 1 : 1 - 0.8 * ev }}>{v}</div>
          );
        })}
      </Show>
      <PairRow y={300} label="11" pairs={pairsOf(11)} a={c(2, 0.3)} b={c(2, 0.85)} count={8} />
      <PairRow y={400} label="13" pairs={pairsOf(13)} a={c(3, 0.0)} b={c(3, 0.2)} count={6} />
      <PairRow y={500} label="15" pairs={pairsOf(15)} a={c(3, 0.45)} b={c(3, 0.6)} count={4} />
      <PairRow y={600} label="17" pairs={pairsOf(17)} a={c(4, 0.1)} b={c(4, 0.6)} count={2} />
      <Eq x={960} y={715} t={tex`8 + 6 + 4 + 2 = 20 \text{ pairs}`} a={c(5, 0.15)} size={62} color={OK} />
    </>
  );
};

const SolFront: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ghost = ease(f, c(1, 0.1), 12) * (1 - ease(f, c(1, 0.75), 10));
  const slide = ease(f, c(4, 0.1), 22);
  const landed = ease(f, c(4, 0.1) + 22, 4) > 0.5;
  const S: Row = [{ t: landed ? '1' : '', c: OK, fill: true, op: landed ? 1 : 0.5 }, { t: '', c: OK, fill: true, op: ease(f, c(4, 0.45), 10) }, { t: '', c: OK, fill: true, op: ease(f, c(4, 0.55), 10) }, { t: '', c: OK, fill: true, op: ease(f, c(4, 0.65), 10) }];
  return (
    <>
      <Board N={N348} R={R843} S={landed ? S : [{ t: '', c: C.line }, ...S.slice(1)]} tile={1} carries={[{ col: 1, op: ghost * 0.55, color: O }]}
        glow={[{ col: 1, color: B, op: ease(f, c(0, 0.1), 12) * (1 - ease(f, c(2, 0), 10)) + ease(f, c(4, 0), 10) * ease(f, c(2, 0), 10) },
          { col: 2, color: V, op: ease(f, c(2, 0), 10) * (1 - ease(f, c(4, 0), 10)) }]} />
      <Lbl x={960} y={150} a={c(0, 0.45)} b={c(1, 0)} size={52} weight={800}>outer total: 11, 13, 15 or 17</Lbl>
      <Lbl x={960} y={230} a={c(0, 0.7)} b={c(1, 0)} size={56} color={OK} weight={900}>odd</Lbl>
      <Eq x={960} y={180} t={tex`\text{odd} + 1 = \text{even}`} a={c(1, 0.3)} b={c(2, 0)} size={70} color={BAD} />
      <Show a={c(1, 0.5)} b={c(2, 0)}><Cross x={CX(1)} y={162} a={c(1, 0.55)} r={30} /></Show>
      <Eq x={960} y={180} t={tex`2 \times \text{middle} + 1 \le 9`} a={c(2, 0.2)} b={c(3, 0)} size={70} />
      {range(5).map((m) => (
        <Sq key={m} x={960 + m * 130} y={200} w={110} h={110} color={V} a={c(3, 0.05 + m * 0.08)}>{m}</Sq>
      ))}
      {range(5).map((m) => <Lbl key={m} x={960 + m * 130} y={330} w={110} align="left" a={c(3, 0.3 + m * 0.07)} size={56} weight={800}><span style={{ display: 'block', width: 110, textAlign: 'center' }}>{2 * m + 1}</span></Lbl>)}
      <Lbl x={960} y={420} a={c(3, 0.3)} size={44} color={C.muted}>2 × middle + 1</Lbl>
      <Tag x={960} y={490} color={V} a={c(3, 0.75)} size={56}>5 choices</Tag>
      {slide > 0 && !landed && (
        <div style={{ position: 'absolute', left: CX(1) + (CX(0) - CX(1)) * slide - 40, top: 130 + (505 - 130) * slide, width: 80, textAlign: 'center', fontSize: 110 * (0.5 + 0.5 * slide), fontWeight: 900, color: slide > 0.6 ? OK : O }}>1</div>
      )}
      {range(4).map((k) => (
        <Lbl key={k} x={CX(k) - 40} y={725} w={80} a={c(4, 0.45 + k * 0.1)} size={70} color={OK} weight={900}><span style={{ display: 'block', textAlign: 'center' }}>✓</span></Lbl>
      ))}
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={480} y={200} t={tex`20 \text{ outer pairs} \times 5 \text{ middle digits}`} a={c(0, 0.05)} size={76} />
      <Eq x={600} y={340} t={tex`20 \times 5 = ?`} a={c(0, 0.5)} b={c(1, 0)} size={110} />
      <Eq x={640} y={340} t={tex`20 \times 5 = 100`} a={c(1, 0.1)} size={110} color={OK} />
      <ChoiceRow x={480} y={600} hi={3} hiAt={at(scene, 1, 0.55)} />
      <Sequence from={Math.max(0, at(scene, 1, 1) - 14)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const SolFormula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const r = ease(f, c(0, 0.5), 14);
  return (
    <>
      <Board labels={1 - ease(f, c(2, 0), 10)} N={N348} R={R843} S={['1', '1', '9', '1'].map((t) => ({ t, c: C.ink }))}
        cr={[{ row: 'N', col: 1, color: B, op: r }, { row: 'R', col: 3, color: B, op: r }]} />
      <Eq x={960} y={160} t={tex`100 + 1 = 101`} a={c(1, 0.2)} size={78} color={B} />
      <Eq x={960} y={290} t={tex`10 + 10 = 20`} a={c(1, 0.6)} size={78} color={V} />
      <Eq x={960} y={450} t={tex`101 \times 11 + 20 \times 4 = 1191`} a={c(2, 0.7)} size={52} color={C.muted} />
      <Show a={c(2, 0.1)}>
        <div style={{ position: 'absolute', left: 120, top: 735, width: 1680, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={tex`N + R = 101 \times (\text{outer total}) + 20 \times (\text{middle digit})`} size={58} />
        </div>
      </Show>
    </>
  );
};

const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const col = (n: number, bad?: boolean) => [{ t: String(n)[0] }, { t: String(n)[1], c: bad ? BAD : OK }, { t: String(n)[2] }];
  return (
    <>
      <Show a={c(0, 0.05)} b={c(1, 0)}>
        <div style={{ position: 'absolute', left: 440, top: 280, whiteSpace: 'nowrap' }}><Tex tex={tex`101 \times 7 =`} size={110} /></div>
        <Digits x={1210} y={290} size={130} items={col(707, true)} />
        <div style={{ position: 'absolute', left: 1210 + 75 - 6, top: 270, width: 90, height: 170, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${BAD}`, opacity: ease(f, c(0, 0.5), 10) }} />
      </Show>
      <Show a={c(1, 0.05)} b={c(2, 0)}>
        {[707, 727, 747, 767, 787].map((n, i) => (
          <Digits key={n} x={560} y={160 + i * 100} size={84} pitch={50} a={c(1, 0.05 + i * 0.1)} items={col(n, true).map((d, k) => ({ ...d, c: k === 1 ? BAD : C.ink }))} />
        ))}
        <Lbl x={800} y={220} a={c(1, 0.35)} size={52} color={BAD}>tens digit: 0, 2, 4, 6, 8</Lbl>
        <Tag x={800} y={360} color={BAD} a={c(1, 0.6)} size={52}>outer total &lt; 10: ✗</Tag>
      </Show>
      <Lbl x={960} y={150} a={c(2, 0.1)} size={54} align="center" w={1500} weight={800}>last digit of outer total = last digit of the sum</Lbl>
      {[11, 13, 15, 17].map((n, i) => <Sq key={n} x={620 + i * 180} y={330} w={150} h={110} color={OK} a={c(2, 0.45 + i * 0.1)}>{n}</Sq>)}
    </>
  );
};

const Stair: React.FC<{ x: number; base: number; pitch: number; rise: number; i: number; a: number; num: string; ci: number; cc: string; label?: string; size: number; faded?: boolean; rise20?: boolean; nsize?: number }> = ({ x, base, pitch, rise, i, a, num, ci, cc, label, size, faded, rise20 = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  const top = base - i * rise;
  return (
    <div style={{ position: 'absolute', left: x + i * pitch, top: top + (1 - p) * 30, width: pitch - 10, height: base - top + 14, opacity: p * (faded ? 0.45 : 1) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', bottom: 0, background: C.violetSoft, borderTop: `8px solid ${V}`, borderRadius: '10px 10px 0 0' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: -size * 1.15, textAlign: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
        {num.split('').map((d, k) => <span key={k} style={{ color: k === ci ? cc : C.ink }}>{d}</span>)}
      </div>
      {rise20 && i > 0 && <div style={{ position: 'absolute', left: 6, top: 12, fontSize: 36, fontWeight: 800, color: C.muted }}>+20</div>}
      {label && <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', top: -size * 1.15 - 56, fontSize: 48, fontWeight: 800, color: V }}>{label}</div>}
    </div>
  );
};

const SolClimb: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const good = ['1111', '1131', '1151', '1171', '1191'];
  const tail = ['1231', '1251', '1271', '1291'];
  const mini = (k: number, s: string, e: string) => {
    const x0 = 70 + k * 600;
    return (
      <Fragment key={s}>
        {range(5).map((i) => <Stair key={i} x={x0} base={720} pitch={112} rise={56} i={i} a={c(3, 0.25 + k * 0.2 + i * 0.03)} num={i === 0 ? s : i === 4 ? e : ''} ci={2} cc={OK} size={40} rise20={false} />)}
        <Lbl x={x0} y={740} w={540} a={c(3, 0.5 + k * 0.18)} size={50} color={OK} weight={900} align="left">5 good steps</Lbl>
      </Fragment>
    );
  };
  return (
    <>
      <Show a={0} b={c(3, 0.05)}>
        <Lbl x={960} y={150} a={c(0, 0.3)} size={52} align="center" w={1500} weight={800}><Tex tex={tex`101 \times 11 = 1111`} size={52} /></Lbl>
        {good.map((n, i) => <Stair key={n} x={100} base={800} pitch={175} rise={55} i={i} a={i === 0 ? c(0, 0.2) : c(1, 0.1 + i * 0.16)} num={n} ci={2} cc={OK} size={56} label={`${i}`} />)}
        <Stair x={100} base={800} pitch={175} rise={55} i={5} a={c(2, 0.15)} num="1211" ci={1} cc={BAD} size={56} />
        {tail.map((n, i) => <Stair key={n} x={100} base={800} pitch={175} rise={55} i={6 + i} a={c(2, 0.55 + i * 0.08)} num={n} ci={1} cc={BAD} size={56} faded />)}
      </Show>
      <Show a={c(0, 0.2)} b={c(3, 0.05)}><Lbl x={100} y={560} a={c(0, 0.3)} size={44} color={V} weight={800} align="left" w={500}>middle digit</Lbl></Show>
      {mini(0, '1313', '1393')}
      {mini(1, '1515', '1595')}
      {mini(2, '1717', '1797')}
    </>
  );
};

const SolSmallTotal: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, number][] = [['11', 40], ['13', 30], ['15', 20], ['17', 10]];
  const pairs = [8, 6, 4, 2];
  return (
    <>
      {rows.map(([n, v], i) => (
        <Eq key={n} x={520} y={140 + i * 110} t={tex`${n}:\quad ${pairs[i]} \times 5 = ${v}`} a={c(0, 0.2 + i * 0.2)} size={78} />
      ))}
      <Eq x={520} y={610} t={tex`40 + 30 + 20 + 10 = 100`} a={c(1, 0.2)} size={78} color={OK} />
      <Show a={c(1, 0.6)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={1620} cy={640} r={42} fill={C.primary} />
          <path d="M 1600 642 L 1616 658 L 1644 622" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Show>
      <Tag x={420} y={750} color={V} a={c(2, 0.2)} size={52}>Rather see the sums? Use this one.</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const head = (letter: string, v: string, a: number, b?: number) => <Tag x={120} y={125} color={BAD} a={a} b={b} size={52}>{letter} · {v}</Tag>;
  const bPairs: [number, number][] = [[2, 9], [3, 8], [4, 7], [5, 6], [4, 9], [5, 8], [6, 7], [6, 9], [7, 8], [8, 9]];
  return (
    <>
      {head('A', '20', c(0, 0), c(1, 0))}
      <Eq x={560} y={340} t={tex`20 \text{ pairs} \times`} a={c(0, 0.25)} b={c(1, 0)} size={84} />
      <Show a={c(0, 0.5)} b={c(1, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 320, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${BAD}`, color: BAD, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        <div style={{ position: 'absolute', left: 1150, top: 345, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: BAD }}>the middle digit is missing</div>
      </Show>

      {head('B', '50', c(1, 0), c(3, 0))}
      <Eq x={560} y={230} t={tex`10 \text{ pairs} \times 5 = 50`} a={c(1, 0.1)} b={c(3, 0)} size={84} />
      <Show a={c(1, 0.3)} b={c(2, 0)}>
        {bPairs.map(([p, q], i) => <Chip key={i} x={470 + (i % 5) * 190} y={410 + Math.floor(i / 5) * 100} a={c(1, 0.35 + i * 0.05)} w={170} size={46}>{`{${p}, ${q}}`}</Chip>)}
      </Show>
      <Show a={c(2, 0.05)} b={c(3, 0)}>
        <Digits x={470} y={380} size={130} items={'348'.split('').map((t) => ({ t, c: B }))} />
        <div style={{ position: 'absolute', left: 900, top: 380, fontSize: 120, fontWeight: 900, color: C.muted }}>↔</div>
        <Digits x={1100} y={380} size={130} items={'843'.split('').map((t) => ({ t, c: B }))} />
      </Show>
      <Tag x={620} y={600} color={BAD} a={c(2, 0.4)} b={c(3, 0)} size={56}>2 different numbers</Tag>

      {head('C', '80', c(3, 0), c(4, 0))}
      <Eq x={560} y={230} t={tex`20 \times 4 = 80`} a={c(3, 0.1)} b={c(4, 0)} size={84} />
      <Show a={c(3, 0)} b={c(4, 0)}>
        {range(4).map((m) => <Sq key={m} x={480 + m * 150} y={420} w={120} h={120} color={V} a={c(3, 0.2 + m * 0.07)} size={72}>{m}</Sq>)}
        <Sq x={480 + 4 * 150} y={420} w={120} h={120} color={O} a={c(3, 0.62)} size={72}>4</Sq>
      </Show>
      <Eq x={1160} y={600} t={tex`4 + 4 + 1 = 9`} a={c(3, 0.78)} b={c(4, 0)} size={64} color={OK} />
      {head('E', '120', c(4, 0), c(5, 0))}
      <Eq x={560} y={230} t={tex`20 \times 6 = 120`} a={c(4, 0.1)} b={c(5, 0)} size={84} />
      <Show a={c(4, 0)} b={c(5, 0)}>
        {range(5).map((m) => <Sq key={m} x={420 + m * 150} y={420} w={120} h={120} color={V} a={c(4, 0.2 + m * 0.06)} size={72}>{m}</Sq>)}
        <Sq x={420 + 5 * 150} y={420} w={120} h={120} color={BAD} a={c(4, 0.6)} size={72}>5</Sq>
      </Show>
      {head('E', '120', c(5, 0))}
      <Show a={c(5, 0)}>
        <Board ox={620} oy={180} s={0.8} N={nd('3', '5', '8')} R={nd('8', '5', '3')}
          S={[{ t: '1', c: OK }, { t: '2', c: BAD }, { t: '1', c: OK }, { t: '1', c: OK }]}
          carries={[{ col: 1, op: ease(f, c(5, 0.35), 10) }, { col: 2, op: ease(f, c(5, 0.25), 10) }]}
          cr={[{ row: 'S', col: 1, color: BAD, op: ease(f, c(5, 0.55), 10) }]} />
      </Show>
      <Lbl x={1210} y={420} a={c(5, 0.6)} size={56} color={BAD} weight={900} w={620}>that 2 is even!</Lbl>
    </>
  );
};

const VCard: React.FC<{ w: number; x: number; y: number; size: number; m?: number }> = ({ w, x, y, size, m = 9e9 }) => (
  <Card x={x} y={y} w={w}>
    <div style={{ fontSize: size }}>
      Three-digit <Tex tex="N" size={size} />, ones digit not 0. Every digit of <Tex tex="N + R" size={size} /> is <Mark on={m}>EVEN</Mark>. How many?
    </div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const tilesN: Row = [undefined, { t: '', c: B }, { t: '', c: V }, { t: '', c: B }];
  return (
    <>
      <VCard x={120} y={120} w={1680} size={52} m={c(1, 0.35)} />
      <Board ox={500} oy={330} s={0.62} N={tilesN} R={tilesN} tile={1} />
      <Lbl x={1000} y={400} a={c(0, 0.3)} size={64} weight={900}>want: even</Lbl>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={140} w={1240} size={46} />
    <Lbl x={80} y={420} a={0} size={56} weight={900}>want: even</Lbl>
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tilesN: Row = [undefined, { t: '', c: B }, { t: '', c: V }, { t: '', c: B }];
  const slot = (col: number, a: number) => ({ col, op: 0.45 * ease(f, a, 10), color: O });
  const pr = (y: number, label: string, ps: [number, number][], a: number, b: number, cnt: number) => <PairRow y={y} label={label} pairs={ps} a={a} b={b} count={cnt} />;
  return (
    <>
      <Board N={tilesN} R={tilesN} tile={1}
        glow={[{ col: 2, color: V, op: ease(f, c(0, 0.1), 12) }]}
        carries={[slot(2, c(0, 0.3)), slot(1, c(3, 0.05))]} />
      <Eq x={960} y={170} t={tex`2 \times \text{middle}: \text{even}`} a={c(0, 0.15)} b={c(1, 0)} size={66} color={V} />
      <Cross x={CX(2)} y={162} a={c(0, 0.6)} r={30} />
      <Show a={c(1, 0)} b={c(3, 0)}>{[2, 4, 6, 8].map((n, i) => <Sq key={n} x={960 + i * 150} y={180} w={120} h={100} color={OK} a={c(1, 0.3 + i * 0.12)} size={60}>{n}</Sq>)}</Show>
      <Show a={c(2, 0)} b={c(3, 0)}>
      {pr(320, '2', [[1, 1]], c(2, 0.1), c(2, 0.2), 1)}
      {pr(410, '4', [[1, 3], [2, 2], [3, 1]], c(2, 0.25), c(2, 0.45), 3)}
      {pr(500, '6', [[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]], c(2, 0.5), c(2, 0.7), 5)}
      {pr(590, '8', [[1, 7], [2, 6], [3, 5], [4, 4], [5, 3], [6, 2], [7, 1]], c(2, 0.72), c(2, 0.9), 7)}
      <Eq x={960} y={700} t={tex`1 + 3 + 5 + 7 = 16`} a={c(2, 0.9)} size={66} color={OK} />
      </Show>
      <Cross x={CX(1)} y={162} a={c(3, 0.15)} r={30} />
      <Show a={c(3, 0)} b={c(4, 0)}>
      {range(5).map((m) => <Sq key={m} x={960 + m * 130} y={200} w={110} h={110} color={V} a={c(3, 0.3 + m * 0.07)}>{m}</Sq>)}
      {range(5).map((m) => <Lbl key={m} x={960 + m * 130} y={330} w={110} a={c(3, 0.55 + m * 0.06)} size={56} color={OK} weight={800}><span style={{ display: 'block', textAlign: 'center' }}>{2 * m}</span></Lbl>)}
      <Lbl x={960} y={420} a={c(3, 0.55)} size={44} color={C.muted}>2 × middle: even</Lbl>
      </Show>
      <Eq x={960} y={500} t={tex`16 \times 5 = 80`} a={c(4, 0.5)} size={110} color={OK} />
      <Sequence from={Math.max(0, at(scene, 4, 1) - 14)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tilesN: Row = [undefined, { t: '', c: B }, { t: '', c: V }, { t: '', c: B }];
  const arr = ease(f, c(0, 0.4), 16);
  const box = (y: number, color: string, label: string, a: number) => (
    <Show a={a}>
      <div style={{ position: 'absolute', left: 960, top: y, width: 860, height: 110, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${color}`, background: C.card, textAlign: 'center', fontSize: 52, fontWeight: 900, color, lineHeight: '96px' }}>{label}</div>
    </Show>
  );
  return (
    <>
      <Board N={tilesN} R={tilesN} tile={1} glow={[{ col: 2, color: V, op: ease(f, c(0, 0.1), 12) }]}
        carries={[{ col: 2, op: arr, dy: -40 * (1 - arr) }]} />
      {box(190, O, 'carries → outer digits', c(1, 0.1))}
      {box(340, V, 'middle digit on its own', c(1, 0.45))}
      {box(490, OK, 'multiply', c(1, 0.75))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-columns': SolColumns,
  'sol1-middle': SolMiddle,
  'sol1-outer': SolOuter,
  'sol1-front': SolFront,
  'sol1-total': SolTotal,
  'sol2-formula': SolFormula,
  'sol2-small': SolSmall,
  'sol2-climb': SolClimb,
  'sol2-total': SolSmallTotal,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- YouTube thumbnail (1280x720): "4 + 4 = 9?" over the column sum, tens column ringed, no carries ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['4 + 4', <span key="a" style={{ color: BAD }}>= 9?</span>]}>
    <div style={{ position: 'relative', width: 650, height: 640 }}>
      <Board ox={20} oy={20} s={1.04} N={N348} R={R843} S={['1', '1', '9', '1'].map((t) => ({ t, c: C.ink }))} rings={[{ col: 2, color: V, op: 1 }]} />
    </div>
  </ThumbFrame>
);
