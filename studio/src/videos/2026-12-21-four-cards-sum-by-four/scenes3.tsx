import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { BigReveal, BOARD, COLX, COLY, Card, Chip, Label, MarkSvg, Mk, Pat, Pieces, QuestionCard, RC, RowLabels, SIX, T, TICK, boardPos, cx, patW, rowX, slotOf, tRed, win, type Fx } from './parts';
import { BoardStatic } from './scenes2';

// ============================================================ parity (Solution 2)
const ROWS: [number, number[], number, number][] = [
  [1, [1, 5, 9], 120, 190],
  [3, [3, 7, 11], 120, 295],
  [2, [2, 6, 10], 560, 190],
  [0, [4, 8, 12], 560, 295],
];
const parityPos = (k: number) => {
  const r = k % 4;
  const row = ROWS.find((q) => q[0] === r)!;
  return { x: row[2] + slotOf(k) * 120, y: row[3] };
};
const CASES = ['2 odd + 2 even', '4 odd', '4 even'];
const CW = 250;
const cellX = [COLX + 260, COLX + 560];

export const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => T(scene, i, x);
  const wins: [number[], number, number][] = [[[1, 3], t(2, 0.1), t(3)], [[1, 5, 3, 7], t(3, 0.1), t(4)], [[4, 8], t(4, 0.1), t(5)], [[2, 4], t(5, 0.1), t(6)]];
  const fxMerged = (k: number): Fx => {
    const w = wins.find(([ks, , b]) => ks.includes(k) && f < b);
    return w ? { colorAt: -1, ring: { c: C.ink, t: w[1], end: w[2] }, glow: { t: w[1], end: w[2] } } : { colorAt: -1 };
  };
  // case chip highlight windows
  const hlWin: [number, number][] = [[t(1), t(8)], [t(8), t(9)], [t(9), t(10)]];
  const cases = CASES.map((c, i) => {
    const o = ease(f, t(0, 0.3 + i * 0.25), 10);
    const h = win(f, hlWin[i][0], hlWin[i][1]);
    return { c, o, h };
  });
  const steps: { a: string; b: string }[] = [
    { a: `${cx(1, 1)}+${cx(3, 3)}=4\\to\\text{rem }0`, b: '3\\times3=9\\text{ pairs}' },
    { a: `${cx(1, '1+5')}=6\\to\\text{rem }2`, b: '3+3=6\\text{ pairs}' },
    { a: `${cx(0, '4+8')}=12\\to\\text{rem }0`, b: '3+3=6\\text{ pairs}' },
    { a: `${cx(2, 2)}+${cx(0, 4)}=6\\to\\text{rem }2`, b: '3\\times3=9\\text{ pairs}' },
  ];
  const cell = (r: number, c: number) => ({ x: cellX[c], y: 590 + r * 74 });
  const vals = [[9, 6], [6, 9]];
  const vt = [[t(2, 0.8), t(3, 0.8)], [t(4, 0.8), t(5, 0.8)]];
  const tabO = ease(f, t(2, 0.3), 10);
  const l6 = t(6, 0.15);
  return (
    <>
      <Chip x={120} y={110} start={-30} color={C.ink} size={44}>ODD</Chip>
      <Chip x={560} y={110} start={-30} color={C.ink} size={44}>EVEN</Chip>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((k) => {
        const p = parityPos(k);
        return <Card key={k} k={k} x={p.x} y={p.y} w={110} h={90} fs={54} fx={fxMerged(k)} />;
      })}
      {/* cases */}
      {cases.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: COLX, top: 110 + i * 72, opacity: c.o, transform: `scale(${1 + 0.05 * c.h})`, transformOrigin: '0 50%', background: c.h > 0.5 ? C.primary : '#fff', color: c.h > 0.5 ? '#fff' : C.ink, border: `4px solid ${C.primary}`, borderRadius: 999, padding: '2px 26px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {c.c}
        </div>
      ))}
      <Label x={COLX + 400} y={118} start={t(0, 0.2)} end={t(1)} size={40} color={C.muted} w={480}>0, 2 or 4 odds</Label>
      {/* current step text */}
      {steps.map((s, i) => (
        <div key={i}>
          <Pieces x={COLX} y={350} size={54} end={t(i + 3)} pieces={[{ tex: s.a, t: t(i + 2, 0.15) }]} />
          <Pieces x={COLX} y={425} size={54} end={t(i + 3)} pieces={[{ tex: s.b, t: t(i + 2, 0.5) }]} />
        </div>
      ))}
      {/* 2x2 table */}
      <div style={{ opacity: tabO }}>
        {['rem 0', 'rem 2'].map((h, c) => (
          <div key={h} style={{ position: 'absolute', left: cellX[c], top: 525, width: CW - 10, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.muted }}>{h}</div>
        ))}
        {['odd pairs', 'even pairs'].map((h, r) => (
          <div key={h} style={{ position: 'absolute', left: COLX, top: cell(r, 0).y + 6, fontSize: 42, fontWeight: 800 }}>{h}</div>
        ))}
        {[0, 1].map((r) =>
          [0, 1].map((c) => {
            const p = cell(r, c);
            const e = ease(f, vt[r][c], 10);
            const linked = ease(f, l6, 12);
            return (
              <div key={`${r}${c}`} style={{ position: 'absolute', left: p.x, top: p.y, width: CW - 10, height: 62, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${linked > 0.5 ? C.primary : C.line}`, background: linked > 0.5 ? C.primarySoft : '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '54px', opacity: 0.4 + 0.6 * e, color: e > 0.2 ? C.ink : 'transparent' }}>
                {vals[r][c]}
              </div>
            );
          }),
        )}
        {[0, 1].map((c) => (
          <svg key={c} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, l6, 12) }} width={1920} height={1080}>
            <path d={`M ${cellX[c] + CW - 6} ${cell(0, c).y + 31} h 22 v 74 h -22`} stroke={C.primary} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
        <Label x={cellX[0] + 110} y={728} start={t(6, 0.2)} end={t(7)} size={42} color={C.primary} w={300} align="center">0 + 0</Label>
        <Label x={cellX[1] + 110} y={728} start={t(6, 0.45)} end={t(7)} size={42} color={C.primary} w={300} align="center">2 + 2 = 4</Label>
      </div>
      {/* left bottom */}
      <Pieces x={120} y={470} size={64} end={t(8)} pieces={[{ tex: '9\\times6+6\\times9', t: t(7, 0.1) }]} />
      <Pieces x={120} y={570} size={72} end={t(8)} pieces={[{ tex: '=54+54=108', t: t(7, 0.45) }]} />
      <Pieces x={120} y={450} size={54} end={t(9)} pieces={[{ tex: '1+1+1+3=6', t: t(8, 0.15) }, { node: <MarkSvg ok={false} size={48} />, t: t(8, 0.28) }]} />
      <Pieces x={120} y={525} size={54} end={t(9)} pieces={[{ tex: '1+3+3+3=10', t: t(8, 0.35) }, { node: <MarkSvg ok={false} size={48} />, t: t(8, 0.5) }]} />
      <Pat d="1133" x={120} y={610} o={ease(f, t(8, 0.65), 10) * (1 - ease(f, t(9), 8))} />
      <Pieces x={120 + patW() + 30} y={596} size={54} end={t(9)} pieces={[{ tex: '3\\times3=9', t: t(8, 0.75) }]} />
      <Pieces x={120} y={450} size={54} end={t(10)} pieces={[{ tex: '2+0+0+0=2', t: t(9, 0.15) }, { node: <MarkSvg ok={false} size={48} />, t: t(9, 0.28) }]} />
      <Pieces x={120} y={525} size={54} end={t(10)} pieces={[{ tex: '2+2+2+0=6', t: t(9, 0.35) }, { node: <MarkSvg ok={false} size={48} />, t: t(9, 0.5) }]} />
      <Pat d="2200" x={120} y={610} o={ease(f, t(9, 0.65), 10) * (1 - ease(f, t(10), 8))} />
      <Pieces x={120 + patW() + 30} y={596} size={54} end={t(10)} pieces={[{ tex: '3\\times3=9', t: t(9, 0.75) }]} />
      <Pieces x={120} y={510} size={68} pieces={[{ tex: '108+9+9=126', t: t(10, 0.55), color: C.green }, { node: <MarkSvg ok size={54} />, t: t(10, 0.8) }]} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', ...fadeUp(f, t(11, 0.3)) }}>
        <div style={{ background: C.card, borderRadius: 28, padding: '8px 40px', fontSize: 48, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          pick it when pairs are easier than four remainders
        </div>
      </div>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; title: string }> = ({ x, y, w, h, start, title }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.red}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 28, top: 14, fontSize: 52, fontWeight: 900, color: C.red }}>{title}</div>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => T(scene, i, x);
  const small = (y: number, i: number, title: string, tex: string, note: string) => (
    <>
      <TrapCard x={1190} y={y} w={640} h={200} start={t(i, 0.02)} title={title} />
      <Pieces x={1220} y={y + 72} size={54} pieces={[{ tex, t: t(i, 0.45) }]} />
      <Label x={1220} y={y + 146} size={40} color={C.muted} start={t(i, 0.7)} w={590}>{note}</Label>
      <Mk x={1750} y={y + 14} ok={false} start={t(i, 0.3)} size={48} />
    </>
  );
  return (
    <>
      <Chip x={1190} y={115} start={-30} color={C.green} solid size={46}>D 126 ✓</Chip>
      <TrapCard x={110} y={110} w={1040} h={710} start={t(0, 0.02)} title="C · 124" />
      <Label x={140} y={225} size={46} start={t(0, 0.4)} color={C.ink} w={960}>count all groups of four first</Label>
      <Pieces x={140} y={300} size={64} pieces={[{ tex: '\\dfrac{12\\times11\\times10\\times9}{24}=495', t: t(1, 0.35) }]} />
      <Label x={140} y={485} size={44} start={t(1, 0.62)} color={C.muted} w={960}>24 = 4 × 3 × 2 × 1 orders of the same four</Label>
      <Pieces x={140} y={565} size={64} pieces={[{ tex: `495\\div4=123.75\\approx${tRed('124')}`, t: t(2, 0.25) }, { node: <MarkSvg ok={false} size={56} />, t: t(2, 0.5) }]} />
      <Label x={140} y={700} size={44} start={t(2, 0.7)} color={C.red} w={960}>the sums don't split evenly</Label>
      {small(200, 3, 'A · 108', '4\\times27=108', 'forgot 9 + 9')}
      {small(415, 4, 'B · 117', '126-9=117', 'missed one nine-way pattern')}
      {small(630, 5, 'E · 135', '126+9=135', 'one 9-way pattern twice')}
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv: Record<number, number> = {};
  [4, 8, 1, 5, 2, 6, 3, 7].forEach((k, i) => (mv[k] = T(scene, 1, 0.2 + i * 0.07)));
  const top = 310;
  const pitch = 100;
  return (
    <>
      <QuestionCard x={110} y={90} w={1700} size={46} max={8} o={ease(f, T(scene, 1, 0.05), 12)} />
      <RowLabels start={[0, 1, 2, 3].map((r) => T(scene, 1, 0.3 + r * 0.1))} top={top} pitch={pitch} h={84} size={42} />
      {Array.from({ length: 8 }, (_, i) => i + 1).map((k) => {
        const p = ease(f, mv[k], 22);
        const bp = boardPos(k, top, pitch);
        const x0 = rowX(k, 170, 20, 8);
        const y0 = 430;
        return <Card key={k} k={k} x={x0 + (bp.x - x0) * p} y={y0 + (bp.y - y0) * p} w={170 + (BOARD.w - 170) * p} h={200 + (84 - 200) * p} fs={72 - 12 * p} fx={{ colorAt: mv[k] }} />;
      })}
      <Chip x={COLX} y={420} start={T(scene, 1, 0.6)} color={C.ink} size={52}>each group has only 2</Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={100} w={1180} size={48} max={8} />
    <BoardStatic n={8} top={330} pitch={100} h={84} fs={54} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => T(scene, i, x);
  const e1 = t(1);
  const e2 = t(2);
  const e3 = t(3);
  const res: Record<string, [string, number]> = {
    '0013': ['1\\times2\\times2=4', t(1, 0.3)],
    '0112': ['1\\times2\\times2=4', t(1, 0.4)],
    '0233': ['1\\times2\\times2=4', t(1, 0.5)],
    '1223': ['1\\times2\\times2=4', t(1, 0.6)],
    '0022': ['1\\times1=1', t(2, 0.3)],
    '1133': ['1\\times1=1', t(2, 0.65)],
  };
  const lf = (i: number): Fx => ({ colorAt: -1, ring: { c: C.ink, t: [t(0, 0.2), t(0, 0.34), t(0, 0.6)][i], end: [t(0, 0.34), t(0, 0.5), t(0, 0.85)][i] } });
  return (
    <>
      <div style={{ opacity: 1 - ease(f, e1, 8) }}>
        <Card k={1} x={150} y={220} w={150} h={110} fs={66} fx={{ ...lf(0), ring: { c: C.ink, t: t(0, 0.2), end: t(0, 0.34) } }} />
        <Card k={5} x={350} y={220} w={150} h={110} fs={66} fx={{ colorAt: -1, ring: { c: C.ink, t: t(0, 0.34), end: t(0, 0.5) } }} />
      </div>
      <Chip x={120} y={130} start={t(0, 0.1)} end={e1} color={RC[1]} size={46}>a group of 2</Chip>
      <Chip x={120} y={390} start={t(0, 0.25)} end={e1} color={RC[1]} size={46}>pick 1 → 2 ways</Chip>
      <Chip x={120} y={480} start={t(0, 0.62)} end={e1} color={RC[1]} size={46}>pick both → 1 way</Chip>
      <div style={{ opacity: 1 - ease(f, e1, 8) }}>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, t(0, 0.6), 10) }} width={1920} height={1080}>
          <rect x={138} y={208} width={380} height={134} rx={30} fill="none" stroke={C.ink} strokeWidth={7} />
        </svg>
      </div>
      {/* L1 */}
      <Chip x={120} y={190} start={t(1, 0.1)} end={e2} color={RC[0]} size={42}>rem 0: pick both → ×1</Chip>
      <Chip x={120} y={280} start={t(1, 0.2)} end={e2} color={RC[1]} size={42}>rem 1: pick 1 → ×2</Chip>
      <Chip x={120} y={370} start={t(1, 0.3)} end={e2} color={RC[3]} size={42}>rem 3: pick 1 → ×2</Chip>
      <Pieces x={120} y={470} size={80} end={e2} pieces={[{ tex: `${cx(0, 1)}\\times${cx(1, 2)}\\times${cx(3, 2)}=4`, t: t(1, 0.35) }]} />
      <Pieces x={120} y={600} size={90} end={e2} pieces={[{ tex: '4\\times4=16', t: t(1, 0.7) }]} />
      {/* L2 */}
      <Pat d="0022" x={120} y={220} o={ease(f, t(2, 0.15), 10) * (1 - ease(f, e3, 8))} />
      <Pieces x={120 + patW() + 30} y={206} size={60} end={e3} pieces={[{ tex: `${cx(0, 1)}\\times${cx(2, 1)}=1`, t: t(2, 0.3) }]} />
      <Pat d="1133" x={120} y={340} o={ease(f, t(2, 0.5), 10) * (1 - ease(f, e3, 8))} />
      <Pieces x={120 + patW() + 30} y={326} size={60} end={e3} pieces={[{ tex: `${cx(1, 1)}\\times${cx(3, 1)}=1`, t: t(2, 0.65) }]} />
      {/* L3 */}
      <Pieces x={120} y={200} size={90} pieces={[{ tex: '16+1+1=', t: t(3, 0.1) }]} />
      <BigReveal x={120} y={340} w={460} h={300} value="18" start={t(3, 0.55)} chime={t(3, 0.88)} seed={11} />
      {/* patterns column */}
      {SIX.map((d, i) => (
        <div key={d}>
          <Pat d={d} x={COLX} y={COLY(i)} o={ease(f, t(0, 0.1 + i * 0.07), 10)} />
          <Pieces x={COLX + patW() + 40} y={COLY(i) - 6} size={52} pieces={[{ tex: res[d][0], t: res[d][1] }]} />
        </div>
      ))}
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = ['sort by remainder', 'list the patterns that work', 'count each pattern'];
  return (
    <>
      {steps.map((s, i) => {
        const o = ease(f, T(scene, 0, 0.15 + i * 0.25), 12);
        return (
          <div key={s} style={{ position: 'absolute', left: 330, top: 130 + i * 150, width: 1260, height: 120, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: [RC[1], RC[3], RC[0]][i], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 60, fontWeight: 800 }}>{s}</div>
          </div>
        );
      })}
      <Label x={960} y={600} w={1500} align="center" size={50} color={C.muted} start={T(scene, 1, 0.2)}>
        list them by how many zeros: 3 → 2 → 1 → none
      </Label>
      <SignOff start={T(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
