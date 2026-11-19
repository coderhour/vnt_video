import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Abs, AMB, B2, B3, Badge, BLU, CHIME, ChoiceRow, Chip, Dots3, F, k23, L, Label, Mk, NEVER, QuestionCard, Tile, TICK, TexRow, VIO, tA, tB, tG, tR, tS, tV, win } from './parts';

// Block table geometry (Figure B)
const TX = 240; // left edge of the table
const colX = (c: number) => TX + c * 114;
const R1 = 200, R2 = 330, RD = 440, R25 = 540, R26 = 650;

/** A row of six tiles: numbers n0..n0+5, tinted per the multiples-of-2-or-3 rule. */
const Row6: React.FC<{ n0: number; y: number; t0: (c: number) => number; tc?: (c: number) => number; plain?: boolean; ring?: Record<number, string>; ringT?: number; skipT?: (c: number) => number; o?: number }> = ({ n0, y, t0, tc, plain, ring = {}, ringT = 0, skipT, o = 1 }) => (
  <>
    {[0, 1, 2, 3, 4, 5].map((c) => {
      const n = n0 + c;
      const k = k23(n);
      const kind = plain ? 'plain' : k;
      const t = k === 'skip' && skipT ? skipT(c) : tc ? tc(c) : t0(c);
      return <Tile key={n} n={n} x={colX(c)} y={y} kind={kind} t0={t0(c)} tc={t} ring={ring[n]} ringT={ringT} o={o} />;
    })}
  </>
);

const Header: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <>
    {['1st', '2nd', '3rd', '4th', '5th', '6th'].map((s, c) => (
      <Label key={s} x={colX(c) + 52} y={118} w={110} align="center" start={start + c * 2} end={end} color={C.muted} weight={700}>{s}</Label>
    ))}
  </>
);

const TallyChip: React.FC<{ y: number; start: number; text: string; end?: number; color?: string }> = ({ y, start, text, end, color = C.primary }) => (
  <Chip x={928} y={y + 4} start={start} end={end} color={color} size={48}>{text}</Chip>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const m = L(scene, 2, 0.62);
  return (
    <>
      <QuestionCard x={150} y={140} w={1620} size={48} marks={{ largest: m }} />
      <ChoiceRow x={330} y={420} size={52} state={(i) => (i === 2 ? { red: L(scene, 1, 0.55), tag: 'tempting', tagT: L(scene, 1, 0.55) } : {})} />
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <Tile key={c} n={c + 1} x={636 + c * 110} y={620} kind={k23(c + 1)} />
      ))}
      <Label x={960} y={720} w={800} align="center" start={0} color={C.muted} weight={700}>one block of 6</Label>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sweep = [L(scene, 5, 0.1), L(scene, 5, 0.38), L(scene, 5, 0.7), L(scene, 6, 0.2), L(scene, 6, 0.65)];
  return (
    <>
      <QuestionCard
        x={150}
        y={150}
        w={1620}
        size={56}
        marks={{ from: L(scene, 2, 0.3), mult: L(scene, 3, 0.55), exactly: L(scene, 3, 0.1), largest: L(scene, 4, 0.5) }}
      />
      <ChoiceRow x={190} y={560} size={60} gap={26} state={(i) => ({ lit: sweep[i] })} />
    </>
  );
};

// ============================================================ asked
const nx = (n: number) => 720 + (n - 1) * 100;
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mg = L(scene, 2, 0.12);
  const slide = ease(f, mg, 22);
  const yB = 360, yV = 540, yM = 450 - 40;
  const sixY = (base: number) => base + (yM - base) * slide;
  return (
    <>
      <QuestionCard x={150} y={125} w={1620} size={40} />
      <Label x={150} y={yB + 12} start={L(scene, 1, 0)} color={BLU} w={560}>multiples of 2:</Label>
      <Label x={150} y={yV + 12} start={L(scene, 1, 0.5)} color={VIO} w={560}>multiples of 3:</Label>
      {[2, 4, 6, 8, 10].map((n, i) => (
        n === 6 ? null : <Tile key={`b${n}`} n={n} x={nx(n)} y={yB} w={84} kind="two" t0={L(scene, 1, 0.05 + i * 0.07)} />
      ))}
      {[3, 6, 9].map((n, i) => (
        n === 6 ? null : <Tile key={`v${n}`} n={n} x={nx(n)} y={yV} w={84} kind="three" t0={L(scene, 1, 0.55 + i * 0.1)} />
      ))}
      <Label x={nx(11) + 24} y={yB + 12} w={100} start={L(scene, 1, 0.4)} color={C.muted} align="left">…</Label>
      <Label x={nx(11) + 24} y={yV + 12} w={100} start={L(scene, 1, 0.95)} color={C.muted} align="left">…</Label>
      {/* the two 6 chips: blue one rides down, violet one rides up, they merge */}
      {f < mg ? (
        <>
          <Tile n={6} x={nx(6)} y={yB} w={84} kind="two" t0={L(scene, 1, 0.3)} />
          <Tile n={6} x={nx(6)} y={yV} w={84} kind="three" t0={L(scene, 1, 0.8)} />
        </>
      ) : slide < 1 ? (
        <>
          <Tile n={6} x={nx(6)} y={sixY(yB)} w={84} kind="two" />
          <Tile n={6} x={nx(6)} y={sixY(yV)} w={84} kind="three" />
        </>
      ) : (
        <Tile n={6} x={nx(6)} y={yM} w={84} kind="six" ring={C.primary} ringT={mg + 22} />
      )}
      <Label x={nx(6) + 116} y={yM + 34} w={330} start={mg + 24} color={C.primary}>count once</Label>
      <TexRow x={150} y={715} start={L(scene, 3, 0.1)} size={60} tex={`\\text{${'largest'} } N \\text{ with exactly } ${tG('100')}`} />
      <Abs x={150} y={715}>
        <Highlight on={L(scene, 3, 0.45)} w={190} />
      </Abs>
    </>
  );
};

const Highlight: React.FC<{ on: number; w: number }> = ({ on, w }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return <div style={{ position: 'absolute', left: 14, top: 74, width: w * p, height: 10, borderRadius: 5, background: AMB, opacity: p > 0 ? 0.9 : 0 }} />;
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={150} y={140} w={1110} size={44} />
    <ChoiceRow x={150} y={500} size={50} gap={18} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ blocks
export const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = (c: number) => L(scene, 1, 0.5 + c * 0.05);
  const c1 = (c: number) => [L(scene, 2, 0.78), L(scene, 2, 0.1), L(scene, 2, 0.22), L(scene, 2, 0.34), L(scene, 2, 0.86), L(scene, 2, 0.48)][c];
  const rowStart = L(scene, 4, 0.12);
  const R2t = (c: number) => rowStart + c * 3;
  const r2c = (c: number) => [L(scene, 4, 0.88), L(scene, 4, 0.44), L(scene, 4, 0.55), L(scene, 4, 0.66), L(scene, 4, 0.88), L(scene, 4, 0.78)][c];
  const arrow = (c: number) => L(scene, 5, 0.25 + c * 0.05);
  const gone = L(scene, 4, 0.1);
  return (
    <>
      <Header start={L(scene, 1, 0.5)} />
      <Row6 n0={1} y={R1} t0={L1} tc={c1} />
      {/* skip tags under 1 and 5 */}
      {[0, 4].map((c) => (
        <Label key={c} x={colX(c) + 52} y={R1 + 84} w={140} align="center" start={L(scene, 2, 0.8 + c * 0.03)} end={gone} color={C.muted} weight={800}>skip</Label>
      ))}
      <TallyChip y={R1} start={L(scene, 3, 0.1)} text={f < L(scene, 4, 0.2) ? '4 of 6' : '4'} />
      <Row6 n0={7} y={R2} t0={R2t} tc={r2c} />
      <TallyChip y={R2} start={L(scene, 4, 0.9)} text="4" />
      {/* +6 arrows */}
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
        {[0, 1, 2, 3, 4, 5].map((c) => {
          const p = F(f, arrow(c), 8) * (1 - F(f, L(scene, 6, 0.0), 8));
          if (p <= 0) return null;
          const x = colX(c) + 52;
          return (
            <g key={c} opacity={p}>
              <line x1={x} y1={R1 + 86} x2={x} y2={R2 - 12} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
              <path d={`M${x - 11} ${R2 - 26} L${x} ${R2 - 9} L${x + 11} ${R2 - 26}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
        {/* bracket along the tally column (L6) */}
        <g opacity={F(f, L(scene, 6, 0.3), 12)}>
          <path d={`M1115 ${R1 + 4} Q1140 ${R1 + 4} 1140 ${R1 + 40} L1140 ${(R1 + R25 + 80) / 2 - 20} Q1140 ${(R1 + R25 + 80) / 2} 1155 ${(R1 + R25 + 80) / 2} Q1140 ${(R1 + R25 + 80) / 2} 1140 ${(R1 + R25 + 80) / 2 + 20} L1140 ${R25 + 40} Q1140 ${R25 + 76} 1115 ${R25 + 76}`} stroke={C.primary} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </svg>
      <Label x={colX(0) - 24} y={R1 + 120} w={130} align="right" start={L(scene, 5, 0.25)} end={L(scene, 6, 0)} color={C.ink}>+6</Label>
      <Label x={1170} y={212} w={700} start={L(scene, 5, 0.5)} size={52}>+6 keeps the color</Label>
      {/* ⋮ and every-block label */}
      <Dots3 x={colX(2) + 55} y={RD} start={L(scene, 6, 0)} />
      <Label x={1175} y={RD - 20} w={700} start={L(scene, 6, 0.35)} color={C.primary} size={52}>every block: 4</Label>
      <TexRow x={1170} y={310} start={L(scene, 7, 0.15)} size={56} tex={`${tG('100')} \\div 4 = ${tG('25')} \\text{ blocks}`} />
      {/* row 25 */}
      <Label x={colX(0) - 24} y={R25 + 14} w={190} align="right" start={L(scene, 8, 0.05)} color={C.primary}>block 25</Label>
      <Row6 n0={145} y={R25} t0={(c) => L(scene, 8, 0.05 + c * 0.05)} ring={{ 150: C.green }} ringT={L(scene, 8, 0.82)} />
      <TallyChip y={R25} start={L(scene, 8, 0.4)} text="= 100" />
      <TexRow x={1170} y={R25 + 4} start={L(scene, 8, 0.35)} size={56} tex={`${tG('25')} \\times 6 = 150`} />
      <Badge x={1170} y={118} text="count: 100" start={L(scene, 9, 0.25)} wobble={L(scene, 9, 0.84)} />
    </>
  );
};

// ============================================================ peek
export const Peek: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t151 = L(scene, 2, 0.12);
  const t152 = L(scene, 4, 0.12);
  const to101 = L(scene, 4, 0.58);
  const ans = L(scene, 6, 0.9);
  const gl = (t: number, d = 14) => ease(f, t, 10) * (1 - ease(f, t + d + 20, 10));
  return (
    <>
      <Header start={L(scene, 2, 0.1)} />
      <Row6 n0={1} y={R1} t0={() => 0} />
      <Row6 n0={7} y={R2} t0={() => 0} />
      <Dots3 x={colX(2) + 55} y={RD} start={0} />
      <Label x={colX(0) - 24} y={R25 + 14} w={190} align="right" start={0} end={L(scene, 1, 0.9)} color={C.primary}>block 25</Label>
      <Row6 n0={145} y={R25} t0={() => 0} ring={{ 150: C.green }} ringT={0} />
      <TallyChip y={R25} start={0} text="= 100" />
      {/* row 26: faint placeholders, then 151 and 152 */}
      {[0, 1, 2, 3, 4, 5].map((c) => {
        const solid = (c === 0 && f >= t151) || (c === 1 && f >= t152);
        return solid ? null : <Tile key={c} x={colX(c)} y={R26} kind="ph" t0={L(scene, 1, 0.45 + c * 0.04)} />;
      })}
      <Tile n={151} x={colX(0)} y={R26} kind="skip" t0={t151} glow={`rgba(138,145,160,${0.55 * gl(L(scene, 2, 0.55))})`} />
      <Tile n={152} x={colX(1)} y={R26} kind="two" t0={t152} glow={`rgba(60,131,246,${0.5 * gl(L(scene, 4, 0.5))})`} />
      {/* glow on tile 1 and 2 above, with the ghost arrow */}
      <Tile n={1} x={colX(0)} y={R1} kind="skip" glow={`rgba(138,145,160,${0.55 * gl(L(scene, 2, 0.55))})`} />
      <Tile n={2} x={colX(1)} y={R1} kind="two" glow={`rgba(60,131,246,${0.5 * gl(L(scene, 4, 0.5))})`} />
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
        {/* dashed peek path from tile 150 to the next row */}
        {(() => {
          const p = F(f, L(scene, 1, 0.3), 14) * (1 - F(f, L(scene, 2, 0.1), 10));
          if (p <= 0) return null;
          const x0 = colX(5) + 52, y0 = R25 + 90, yb = R26 - 20;
          return <path d={`M${x0} ${y0} V${yb} H${TX - 24} V${R26 + 40} H${TX - 8}`} stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />;
        })()}
        {/* ghost arrow tile 1 -> 151 */}
        {(() => {
          const p = F(f, L(scene, 2, 0.4), 14);
          if (p <= 0) return null;
          const x = TX - 14;
          const y1 = R1 + 40, y2 = R26 + 40;
          return (
            <g opacity={p}>
              <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1 - 14) * p} stroke={C.muted} strokeWidth={5} strokeDasharray="12 9" strokeLinecap="round" />
              <path d={`M${x - 11} ${y2 - 24} L${x} ${y2 - 8} L${x + 11} ${y2 - 24}`} stroke={C.muted} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.95 ? 1 : 0} />
            </g>
          );
        })()}
      </svg>
      <Label x={TX - 26} y={RD - 8} w={150} align="right" start={L(scene, 2, 0.45)} color={C.muted}>+150</Label>
      {/* badge + panel */}
      <Badge x={1170} y={118} text="count: 100" start={0} end={to101} />
      <Badge x={1170} y={118} text="count: 101" color={C.red} start={to101} end={L(scene, 6, 0)} />
      <TexRow x={1170} y={225} start={L(scene, 3, 0.45)} size={60} tex={`${tS('N = 151')}`} />
      <Mk x={1170 + 285} y={232} ok start={L(scene, 3, 0.6)} />
      <TexRow x={1170} y={310} start={L(scene, 5, 0.55)} size={60} tex={`${tR('N = 152')}`} />
      <Mk x={1170 + 285} y={317} ok={false} start={L(scene, 5, 0.55)} />
      <ChoiceRow x={240} y={772} size={48} gap={14} show={() => L(scene, 6, 0.02)} state={(i) => (i === 3 ? { green: ans } : {})} />
      <Answer x={1700} y={420} value="151" start={ans} chime={CHIME} />
    </>
  );
};

void [B2, B3, tA, tB, tV, win, NEVER, BLU, VIO, Tex];
