import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Card, CATC, Chime, Chip, G, H, INK, IsoBox, Lbl, N, N2, OK, TANC, TEAL, Tag, TEAL as T, VIO, mkProj, rng, tl } from './parts';
import { interpolate } from 'remotion';

const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
const PK = mkProj(5, 5, 5, 48, 960, 440);
const LIFT = 34;
const gx = (g: number) => 80 + 360 * g;
const GY = 150;
const CELL = 64;
const LAYER = ['top', 'layer 2', 'layer 3', 'layer 4', 'bottom'];
const ext = (v: number) => v === 0 || v === 4;
const catOf = (g: number, r: number, c: number) => (ext(g) ? 1 : 0) + (ext(r) ? 1 : 0) + (ext(c) ? 1 : 0);

type S = (i: number, t?: number) => number;
/** Frame at which cell (g, r, c) of the proof grids is filled (undefined = never). */
const cellTime = (s: S, g: number, r: number, c: number): number | undefined => {
  const cat = catOf(g, r, c);
  const ring = r === 0 ? c - 1 : c === 4 ? 3 + r - 1 : r === 4 ? 6 + (3 - c) : 9 + (3 - r);
  if (cat === 3) return s(2, 0.2) + ((g === 0 ? 0 : 4) + (r === 0 ? 0 : 2) + (c === 0 ? 0 : 1)) * 8;
  if (cat === 2) {
    if (ext(g)) {
      const side = r === 4 ? 0 : c === 4 ? 1 : r === 0 ? 2 : 3;
      const k = side === 0 || side === 2 ? c - 1 : r - 1;
      return g === 0 ? s(4, 0.42) + side * 26 + k * 4 : s(5, 0.1) + (side * 3 + k) * 4;
    }
    return s(5, 0.5) + (g - 1) * 26 + ((r === 0 ? 0 : 2) + (c === 0 ? 0 : 1)) * 3;
  }
  if (cat === 1) {
    if (ext(g)) return (g === 0 ? s(7, 0.2) : s(7, 0.6)) + ((r - 1) * 3 + (c - 1)) * 3;
    return s(8, 0.15) + (g - 1) * 60 + ring * 3;
  }
  return s(10, 0.2) + (g - 1) * 50 + ((r - 1) * 3 + (c - 1)) * 3;
};

const FlatGrid: React.FC<{ g: number; s: S; opacity: number }> = ({ g, s, opacity }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={opacity}>
      {rng(5).flatMap((r) =>
        rng(5).map((c) => {
          const x = gx(g) + c * CELL;
          const y = GY + r * CELL;
          const t = cellTime(s, g, r, c);
          const cat = catOf(g, r, c);
          const q = t === undefined ? 0 : ease(f, t, 8);
          const sample = g === 0 && r === 0 && c === 0;
          const showDigit = q > 0 || (sample && f >= s(1, 0.7));
          return (
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width={CELL} height={CELL} fill="#fff" stroke="#7b8190" strokeWidth={3} />
              {q > 0 && <rect x={x} y={y} width={CELL} height={CELL} fill={CATC[cat]} fillOpacity={q} stroke="#7b8190" strokeWidth={3} />}
              {showDigit && <Lbl p={[x + CELL / 2, y + CELL / 2 + 2]} text={String(cat)} size={48} color={q > 0.5 ? (cat === 0 ? INK : '#fff') : INK} stroke={false} />}
            </g>
          );
        }),
      )}
    </g>
  );
};

const TALLY_Y = [540, 615, 690, 765]; // rows for 3, 2, 1, 0 faces
const TallyRow: React.FC<{ row: number; a: string; b?: string; v2: string; t1: number; t2?: number; tMorph: number }> = ({ row, a, b, v2, t1, t2, tMorph }) => {
  const f = useCurrentFrame();
  const mo = ease(f, tMorph, 16);
  const toB = t2 === undefined ? 0 : ease(f, t2, 12);
  const y = TALLY_Y[row];
  const cat = 3 - row;
  return (
    <H t={t1}>
      <div style={{ position: 'absolute', left: 120, top: y + 2 }}>
        <div style={{ background: CATC[cat], color: cat === 0 ? INK : '#fff', width: 62, height: 62, borderRadius: 18, fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cat}</div>
      </div>
      <div style={{ position: 'absolute', left: 205, top: y, whiteSpace: 'nowrap' }}>
        <div style={{ position: 'absolute', opacity: (1 - toB) * (1 - mo) }}>
          <Tex tex={a} size={56} />
        </div>
        {b && (
          <div style={{ position: 'absolute', opacity: toB * (1 - mo) }}>
            <Tex tex={b} size={56} />
          </div>
        )}
        <div style={{ opacity: mo }}>
          <Tex tex={v2} size={56} />
        </div>
      </div>
    </H>
  );
};

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s: S = (i, t = 0) => at(scene, i, t);
  const splitT = s(0, 0.6);
  const qS = ease(f, splitT, 30);
  const flightT = (g: number) => s(1, 0.02) + g * 12;
  const fq = (g: number) => ease(f, flightT(g), 26);
  const dim = 1 - 0.75 * ease(f, s(13, 0), 14);
  const gridsIn = (g: number) => clamp01((fq(g) - 0.4) * 2) * dim;
  const gridsVis = f >= s(1, 0.0);
  const wave = (g: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (s(11, 0.55) + g * 10)) / 24)));
  const morph = ease(f, s(12, 0.15), 16);
  const bracketOn = ease(f, s(3, 0.12), 14) * fadeTo(f, s(4, 0.0), 0, 10);
  const bracket2 = ease(f, s(12, 0.4), 14) * fadeTo(f, s(13, 0.0), 0, 10);
  const pulse = (t: number) => 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 20)));
  return (
    <>
      <Stage>
        {/* L1: the cube, then five slabs */}
        {qS === 0 && f < s(1, 0.0) + 2 && <IsoBox p={PK} d={[5, 5, 5]} grid />}
        {qS > 0 &&
          rng(5).map((g) => {
            const k = 4 - g;
            const q = fq(g);
            if (q >= 1) return null;
            const c0 = PK(2.5, 2.5, k + 1);
            const c0y = c0[1] - k * LIFT * qS;
            const tx = lerp(c0[0], gx(g) + 160, q);
            const ty = lerp(c0y, GY + 160, q);
            const sc = lerp(1, 0.7, q);
            return (
              <g key={g} transform={`translate(${tx} ${ty}) scale(${sc}) translate(${-c0[0]} ${-c0y}) translate(0 ${-k * LIFT * qS})`} opacity={1 - clamp01((q - 0.45) * 2)}>
                <IsoBox p={PK} d={[5, 5, 1]} off={[0, 0, k]} grid />
              </g>
            );
          })}
        {qS > 0 &&
          rng(5).map((g) => {
            const k = 4 - g;
            const y = PK(5, 0, k + 0.5)[1] - k * LIFT * qS;
            return <G key={g} t={splitT + 16 + (4 - k) * 3} out={flightT(g)}><Lbl p={[1195, y]} text={LAYER[g]} anchor="start" size={44} color={C.muted} /></G>;
          })}
        {/* L2+: the five flat grids */}
        {gridsVis &&
          rng(5).map((g) => (
            <g key={g}>
              <FlatGrid g={g} s={s} opacity={gridsIn(g)} />
              <g opacity={gridsIn(g)}>
                <Lbl p={[gx(g) + 160, 128]} text={LAYER[g]} size={34} color={C.muted} stroke={false} />
              </g>
              {wave(g) > 0 && <rect x={gx(g)} y={GY} width={320} height={320} fill={OK} fillOpacity={0.55 * wave(g)} />}
            </g>
          ))}
        {/* L4: bottom row of the top grid */}
        <G t={s(3, 0.12)} out={s(12, 0.0)}>
          <rect x={gx(0)} y={GY + 4 * CELL} width={5 * CELL} height={CELL} fill="none" stroke={TEAL} strokeWidth={8} />
        </G>
        {[0, 4].map((c) => {
          const sc = pulse(s(3, 0.3));
          const cx = gx(0) + c * CELL + CELL / 2;
          const cy = GY + 4 * CELL + CELL / 2;
          return f > s(3, 0.3) && f < s(3, 0.3) + 24 ? <rect key={c} x={cx - (CELL / 2) * sc} y={cy - (CELL / 2) * sc} width={CELL * sc} height={CELL * sc} fill="none" stroke={VIO} strokeWidth={7} /> : null;
        })}
        <g opacity={bracketOn}>
          <line x1={gx(0) + CELL} y1={GY + 5 * CELL + 10} x2={gx(0) + 4 * CELL} y2={GY + 5 * CELL + 10} stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
          <line x1={gx(0) + CELL} y1={GY + 5 * CELL + 2} x2={gx(0) + CELL} y2={GY + 5 * CELL + 10} stroke={TEAL} strokeWidth={5} />
          <line x1={gx(0) + 4 * CELL} y1={GY + 5 * CELL + 2} x2={gx(0) + 4 * CELL} y2={GY + 5 * CELL + 10} stroke={TEAL} strokeWidth={5} />
          <Lbl p={[gx(0) + 160, GY + 5 * CELL + 38]} text="5 − 2 = 3" size={38} color={TEAL} stroke={false} />
        </g>
        <g opacity={bracket2}>
          <line x1={gx(0) + CELL} y1={GY + 5 * CELL + 10} x2={gx(0) + 4 * CELL} y2={GY + 5 * CELL + 10} stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
          <Lbl p={[gx(0) + 160, GY + 5 * CELL + 38]} text="n − 2" size={38} color={TEAL} stroke={false} />
        </g>
        <G t={s(4, 0.55)} out={s(6, 0.0)}>
          <Lbl p={[gx(0) + 160, GY + 5 * CELL + 38]} text="4 × 3 = 12" size={38} color={'#2c68cc'} stroke={false} />
        </G>
      </Stage>
      {/* sample cell callout */}
      <H t={s(1, 0.72)} out={s(2, 0.05)}>
        <div style={{ position: 'absolute', left: gx(0) + 76, top: GY + 6, background: '#fff', border: `4px solid ${VIO}`, borderRadius: 16, padding: '4px 16px', fontSize: 32, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>top + 2 sides</div>
      </H>
      {/* tally rows */}
      <TallyRow row={0} a="4 + 4 = 8" v2="8" t1={s(2, 0.72)} tMorph={s(12, 0.15)} />
      <TallyRow row={1} a="12 + 12 + 3 \times 4 = 36" b={`12 + 12 + 3 \\times 4 = 36 = 12 \\times ${tl('3')}`} v2={`12${N2}`} t1={s(6, 0.12)} t2={s(6, 0.62)} tMorph={s(12, 0.15)} />
      <TallyRow row={2} a="9 + 9 + 3 \times 12 = 54" b={`9 + 9 + 3 \\times 12 = 54 = 6 \\times ${tl('3')}^2`} v2={`6${N2}^2`} t1={s(9, 0.12)} t2={s(9, 0.6)} tMorph={s(12, 0.15)} />
      <TallyRow row={3} a="3 \times 9 = 27" b={`3 \\times 9 = 27 = ${tl('3')}^3`} v2={`${N2}^3`} t1={s(10, 0.35)} t2={s(10, 0.62)} tMorph={s(12, 0.15)} />
      <Chip x={1105} y={622} t={s(6, 0.7)} out={s(12, 0.15)} color="#2c68cc" size={32}>
        12 edges
      </Chip>
      {/* L12 total */}
      <H t={s(11, 0.45)}>
        <div style={{ position: 'absolute', left: 1310, top: 560, width: 550, height: 220, background: '#fff', border: `6px solid ${OK}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
        <div style={{ opacity: 1 - morph }}>
          <div style={{ position: 'absolute', left: 1338, top: 584, whiteSpace: 'nowrap' }}>
            <Tex tex="8 + 36 + 54 + 27" size={52} />
          </div>
          <div style={{ position: 'absolute', left: 1338, top: 668, whiteSpace: 'nowrap' }}>
            <Tex tex="= 125 = 5^3" size={64} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 1338, top: 626, whiteSpace: 'nowrap', opacity: morph }}>
          <Tex tex={`\\text{total} = ${N}^3`} size={64} />
        </div>
      </H>
      <Chime at={s(11, 0.94)} />
      <Card x={300} y={330} w={1320} size={54} t={s(13, 0.08)} border={OK}>
        <div style={{ textAlign: 'center' }}>
          Not magic: the cube, counted layer by layer.
        </div>
      </Card>
    </>
  );
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
void interpolate;
void T;
void TANC;
void N2;
