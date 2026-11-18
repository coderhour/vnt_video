import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { FigP, type Part } from './fig';
import { Card, F, GlowBox, Pil, TRow, type T } from './kit';
import { AMB, BLU, CHIME, Chime, Chips, GRN, Mk, TICK, VIO, ta, tb, tx, ty } from './parts';
import { Audio, Sequence } from 'remotion';

const INK = C.ink;
const RED = C.red;

// ---------- Figure P, small, for the examples ----------
const KS = 70;
const SOX = 270;
const SOY = 580;

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const q = 0.65 + 0.35 * Math.sin((f / 30) * Math.PI * 3);
  const pulse2 = 1 + 0.07 * Math.max(0, Math.sin(((f - at(scene, 1, 0.1)) / 30) * Math.PI * 2.4)) * (f > at(scene, 1, 0.1) ? 1 : 0);
  return (
    <>
      <Stage>
        <FigP ox={SOX} oy={SOY} k={KS} r0={1} r1={1} r2={1} lx={1} ly={1} la={1} lb={1} p0={1} p1={1} p2={1} dash={1} q={q} />
      </Stage>
      <Card x={810} y={150} w={1000} h={450} start={at(scene, 0, 0)} />
      <div style={{ position: 'absolute', left: 850, top: 175, width: 940, fontSize: 46, fontWeight: 800, lineHeight: 1.25, opacity: g(0, 0.2), whiteSpace: 'nowrap' }}>
        Positive whole numbers <span style={{ color: BLU }}>x</span> and <span style={{ color: GRN }}>y</span> satisfy
      </div>
      <TRow x={850} y={290} size={78} toks={[{ tex: `${tx()}${ty()} + 2${tx()} + 3${ty()} = 29`, show: g(0, 0.55) }]} />
      <div style={{ position: 'absolute', left: 850, top: 445, display: 'flex', alignItems: 'center', gap: 20, opacity: g(1, 0.05), transform: `scale(${pulse2})`, transformOrigin: 'left center', fontSize: 56, fontWeight: 800 }}>
        What is <Tex tex={`${tx()} + ${ty()} = ?`} size={84} />
      </div>
    </>
  );
};

// =====================================================================================
export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const mv = F(f, at(scene, 3, 0.05), 18);
  const aT: Part[] = [['a', VIO], [' = 2', INK]];
  const bT: Part[] = [['b', AMB], [' = 3', INK]];
  const early = 1 - g(3, 0.0); // rows that leave at line 3
  const factorY = 640 - 395 * mv;
  const flash = (i: number, a: number, b: number) => ease(f, at(scene, i, a), 6) * (1 - ease(f, at(scene, i, b), 8));
  const am = flash(2, 0.22, 0.6);
  return (
    <>
      <Stage>
        <FigP ox={SOX} oy={SOY} k={KS} r0={1} r1={1} r2={1} r3={F(f, at(scene, 1, 0.3), 24)} lx={1} ly={1} la={1} lb={1} p0={1} p1={1} p2={1} p3={g(1, 0.5)} dash={1} q={0.8} aText={aT} bText={bT} cText={[['6', INK]]} c3={flash(1, 0.55, 0.85)} />
      </Stage>
      <div style={{ opacity: early }}>
        <TRow
          x={850}
          y={250}
          size={74}
          toks={[
            { tex: `${tx()}${ty()}` },
            { tex: `+ 2${tx()}`, tag: { text: 'a = 2', color: VIO, start: at(scene, 0, 0.55) }, hl: 0 },
            { tex: `+ 3${ty()}`, tag: { text: 'b = 3', color: AMB, start: at(scene, 0, 0.8) }, amber: am },
            { tex: '= 29' },
          ]}
        />
        <TRow x={850} y={385} size={70} toks={[{ tex: `${ta()}${tb()} = ${ta('2')} \\times ${tb('3')} = 6`, show: g(1, 0.12) }]} />
        <TRow x={850} y={495} size={56} toks={[{ tex: `${tx()}${ty()} + 2${tx()} + 3${ty()} + 6 = 29 + 6 = 35`, show: g(1, 0.5) }]} />
      </div>
      <TRow x={850} y={factorY} size={78} toks={[{ tex: `(${tx()} + 3)`, show: g(2, 0.12), amber: am }, { tex: `(${ty()} + 2) = 35`, show: g(2, 0.12) }]} bg />
      <div style={{ position: 'absolute', left: 1500, top: factorY + 16, fontSize: 42, fontWeight: 800, color: AMB, opacity: flash(2, 0.3, 0.7), whiteSpace: 'nowrap' }}>← the 3 goes with x</div>
      <TRow x={850} y={395} size={70} toks={[{ tex: `${tx()} + 3 \\ge 4`, show: g(3, 0.3) }]} out={at(scene, 5, 0.0)} />
      <TRow x={850} y={485} size={70} toks={[{ tex: `${ty()} + 2 \\ge 3`, show: g(3, 0.55) }]} out={at(scene, 5, 0.0)} />
      {/* pair table */}
      <TRow x={850} y={585} size={70} toks={[{ tex: '1 \\times 35', show: g(4, 0.15), red: 0 }]} />
      <Mk x={1170} y={602} ok={false} start={at(scene, 4, 0.5)} />
      <div style={{ position: 'absolute', left: 850, top: 670, fontSize: 40, fontWeight: 800, color: RED, opacity: g(4, 0.55), whiteSpace: 'nowrap' }}>1 is too small</div>
      <TRow x={1290} y={585} size={70} toks={[{ tex: '5 \\times 7', show: g(4, 0.72) }]} />
      <Mk x={1560} y={602} ok start={at(scene, 4, 0.85)} />
      <TRow x={1290} y={685} size={70} toks={[{ tex: '7 \\times 5', show: g(4, 0.8) }]} out={at(scene, 99, 0)} />
      <Mk x={1560} y={702} ok start={at(scene, 4, 0.92)} />
      {/* solutions */}
      <TRow x={850} y={395} size={58} toks={[{ tex: `${tx()} + 3 = 5,\\ ${ty()} + 2 = 7 \\Rightarrow (2, 5)`, show: g(5, 0.2) }]} />
      <TRow x={850} y={480} size={58} toks={[{ tex: `${tx()} + 3 = 7,\\ ${ty()} + 2 = 5 \\Rightarrow (4, 3)`, show: g(5, 0.6) }]} />
      <div style={{ position: 'absolute', left: 1100, top: 110, opacity: 0 }} />
      <AnswerChip x={1150} y={110} start={at(scene, 6, 0.45) + 22} chimeAt={at(scene, 6, 0.95)} tex={'x + y = 7'} />
    </>
  );
};

/** Big green answer chip with a pop and a chime at `chimeAt`. */
export const AnswerChip: React.FC<{ x: number; y: number; start: number; chimeAt: number; tex: string; size?: number }> = ({ x, y, start, chimeAt, tex, size = 84 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      <Chime at={chimeAt} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 40, padding: '6px 40px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

// =====================================================================================
// Figure G: the garden. 40 px per unit, outer 14 x 11, garden 10 x 7 (never labelled with numbers).
const GX = 230;
const GY = 250;
const GU = 40;
const gr = (u0: number, v0: number, u1: number, v1: number) => ({ x: GX + u0 * GU, y: GY + v0 * GU, width: (u1 - u0) * GU, height: (v1 - v0) * GU });
const LEAVES: [number, number][] = [[1.6, 1.4], [4.2, 2.6], [7.4, 1.2], [8.4, 5.2], [2.4, 5.4], [5.6, 5.0], [6.4, 3.4]];

export const GardenFig: React.FC<{ ring?: number; flash?: number; flashG?: number; labels?: number; inner?: number; outer?: number; o?: number }> = ({ ring = 0, flash = 0, flashG = 0, labels = 0, inner = 0, outer = 0, o = 1 }) => {
  const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, ring)), 3);
  const R = gr(2 - 2 * e, 2 - 2 * e, 12 + 2 * e, 9 + 2 * e);
  const Gd = gr(2, 2, 12, 9);
  const t = (x: number, y: number, s: string, c: string, a: 'middle' | 'end' = 'middle', sz = 50) => (
    <text x={x} y={y} fontSize={sz} fontWeight={900} fill={c} textAnchor={a} dominantBaseline="central" fontFamily="inherit" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>{s}</text>
  );
  return (
    <g opacity={o}>
      {ring > 0 && <rect {...R} fill="#e9dcc4" stroke={INK} strokeWidth={3} strokeDasharray="14 9" />}
      {flash > 0 && <rect {...R} fill="none" stroke={AMB} strokeWidth={14} opacity={flash} />}
      <rect {...Gd} fill="#dff5ea" stroke={GRN} strokeWidth={4} />
      {LEAVES.map(([u, v], i) => <circle key={i} cx={Gd.x + u * GU} cy={Gd.y + v * GU} r={9} fill="#8fd9b6" />)}
      {flashG > 0 && <rect {...Gd} fill="none" stroke={GRN} strokeWidth={14} opacity={flashG} />}
      {labels > 0 && (
        <g opacity={labels}>
          {t(GX + 7 * GU, GY + 1 * GU, '2', INK)}
          {t(GX + 7 * GU, GY + 10 * GU, '2', INK)}
          {t(GX + 1 * GU, GY + 5.5 * GU, '2', INK)}
          {t(GX + 13 * GU, GY + 5.5 * GU, '2', INK)}
        </g>
      )}
      <g opacity={inner}>
        {t(GX + 7 * GU, GY + 8 * GU, 'x', BLU)}
        {t(GX + 3 * GU, GY + 5.5 * GU, 'y', GRN)}
      </g>
      <g opacity={outer}>
        <path d={`M ${GX} ${GY + 11 * GU + 12} v 10 H ${GX + 14 * GU} v -10`} fill="none" stroke={INK} strokeWidth={4} />
        {t(GX + 7 * GU, GY + 11 * GU + 58, 'x + 4', INK)}
        <path d={`M ${GX - 12} ${GY} h -10 V ${GY + 11 * GU} h 10`} fill="none" stroke={INK} strokeWidth={4} />
        {t(GX - 36, GY + 5.5 * GU, 'y + 4', INK, 'end')}
      </g>
    </g>
  );
};

// small garden icon (w x h px) with a leaf dot
const Icon: React.FC<{ w: number; h: number; style?: React.CSSProperties }> = ({ w, h, style }) => (
  <div style={{ width: w, height: h, borderRadius: 8, background: '#dff5ea', border: `4px solid ${GRN}`, position: 'relative', flexShrink: 0, ...style }}>
    <div style={{ position: 'absolute', left: w * 0.3, top: h * 0.3, width: 12, height: 12, borderRadius: 6, background: '#8fd9b6' }} />
    <div style={{ position: 'absolute', left: w * 0.62, top: h * 0.55, width: 12, height: 12, borderRadius: 6, background: '#8fd9b6' }} />
  </div>
);

const CHOICES = ['2', '3', '4', '5', '6'];

// =====================================================================================
export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const grow = F(f, at(scene, 1, 0.2), 30);
  const rot = F(f, at(scene, 2, 0.5), 16);
  return (
    <>
      <Stage>
        <GardenFig
          ring={grow}
          labels={F(f, at(scene, 1, 0.45), 10)}
          inner={g(0, 0.55)}
          o={g(0, 0.15)}
          flash={ease(f, at(scene, 1, 0.7), 6) * (1 - ease(f, at(scene, 1, 0.82), 6))}
          flashG={ease(f, at(scene, 1, 0.82), 6) * (1 - ease(f, at(scene, 1, 0.95), 6))}
        />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 160, width: 940, fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
        <div style={{ opacity: g(0, 0.3), marginBottom: 20 }}>A rectangular garden has whole-number sides, in feet.</div>
        <div style={{ opacity: g(1, 0.15), marginBottom: 20 }}>A path 2 feet wide goes around the outside.</div>
        <div style={{ opacity: g(1, 0.6), marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ background: C.primarySoft, borderRadius: 14, padding: '0 14px' }}>path area = garden area</span>
        </div>
        <div style={{ opacity: g(2, 0.1), marginBottom: 20 }}>How many different gardens are possible?</div>
      </div>
      <div style={{ position: 'absolute', left: 990, top: 690, display: 'flex', alignItems: 'center', gap: 28, opacity: g(2, 0.45) }}>
        <Icon w={130} h={84} />
        <span style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>→</span>
        <div style={{ transform: `rotate(${90 * rot}deg)`, width: 130, height: 84, marginLeft: 22, marginRight: 22 }}>
          <Icon w={130} h={84} />
        </div>
        <span style={{ fontSize: 46, fontWeight: 800 }}>= same garden</span>
      </div>
      <Chips x={230} y={745} items={CHOICES.map((c, i) => ({ label: c, start: at(scene, 3, 0.25 + i * 0.12) }))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <GardenFig ring={1} labels={1} inner={1} />
    </Stage>
    <div style={{ position: 'absolute', left: 860, top: 160, width: 940, fontSize: 52, fontWeight: 800 }}>How many different gardens?</div>
    <Chips x={230} y={745} items={CHOICES.map((c) => ({ label: c, start: -99 }))} />
    <Countdown scene={scene} seconds={5} x={1390} y={640} tick={TICK} />
  </>
);

// =====================================================================================
const GPX = 860;

const Gardens: React.FC<{ p: number[]; labelO: number }> = ({ p, labelO }) => {
  // 12 px per unit; horizontal. [garden width, garden height] with a 2-wide ring
  const defs: { w: number; h: number; y: number; label: string }[] = [
    { w: 36, h: 5, y: 275, label: '5 × 36' },
    { w: 20, h: 6, y: 440, label: '6 × 20' },
    { w: 12, h: 8, y: 610, label: '8 × 12' },
  ];
  const X0 = 150;
  return (
    <>
      {defs.map((d, i) => {
        const s = p[i];
        if (s <= 0) return null;
        const sc = 1 + 0.12 * Math.sin(Math.min(1, s * 1) * Math.PI);
        const cx = X0 + ((d.w + 4) * 12) / 2;
        const cyy = d.y + ((d.h + 4) * 12) / 2;
        return (
          <g key={i} opacity={Math.min(1, s * 2)} transform={`translate(${cx} ${cyy}) scale(${sc}) translate(${-cx} ${-cyy})`}>
            <rect x={X0} y={d.y} width={(d.w + 4) * 12} height={(d.h + 4) * 12} fill="#e9dcc4" stroke={INK} strokeWidth={3} strokeDasharray="10 7" />
            <rect x={X0 + 24} y={d.y + 24} width={d.w * 12} height={d.h * 12} fill="#dff5ea" stroke={GRN} strokeWidth={4} />
            <text x={X0 + (d.w + 4) * 12 + 22} y={cyy} fontSize={52} fontWeight={900} fill={INK} dominantBaseline="central" opacity={labelO} fontFamily="inherit">{d.label}</text>
          </g>
        );
      })}
    </>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const SZ = 68;
  const l4 = at(scene, 4, 0.0);
  const l5 = at(scene, 5, 0.0);
  const move = F(f, l4 + 6, 18);
  const eY = 640 - 380 * move; // E moves up
  const early = 1 - F(f, l4, 10);
  const chipsStart = at(scene, 8, 0.9);
  const gardenP = [0.17, 0.41, 0.6].map((t) => F(f, at(scene, 8, t), 18));
  const figOut = 1 - F(f, at(scene, 8, 0.08), 10);
  const hit = at(scene, 8, 0.86);
  return (
    <>
      <Stage>
        <GardenFig ring={1} labels={0} inner={1} outer={g(0, 0.5)} o={figOut} />
        <Gardens p={gardenP} labelO={1} />
      </Stage>
      {/* A, B */}
      <div style={{ opacity: early }}>
        <TRow x={GPX} y={190} size={SZ} toks={[{ tex: `(${tx()} + 4)(${ty()} + 4)`, show: g(0, 0.7) }, { tex: `= 2${tx()}${ty()}`, show: g(1, 0.7) }]} />
        <div style={{ position: 'absolute', left: GPX, top: 300, display: 'flex', alignItems: 'center', gap: 18, opacity: g(1, 0.15), whiteSpace: 'nowrap' }}>
          <Icon w={110} h={72} />
          <Icon w={110} h={72} />
          <span style={{ fontSize: 44, fontWeight: 800, marginLeft: 10 }}>outside = 2 gardens</span>
        </div>
        <TRow
          x={GPX}
          y={420}
          size={SZ}
          toks={[
            { tex: `${tx()}${ty()}`, strike: F(f, at(scene, 3, 0.1), 12) },
            { tex: `+ 4${tx()}`, show: g(2, 0.3) },
            { tex: `+ 4${ty()}`, show: g(2, 0.45) },
            { tex: '+ 16', show: g(2, 0.6) },
            { tex: `= 2${tx()}${ty()}`, show: g(2, 0.78) },
          ].map((t, i) => (i === 0 ? { ...t, show: g(2, 0.1) } : t)) as T[]}
        />
        <TRow x={GPX} y={530} size={SZ} toks={[{ tex: `4${tx()} + 4${ty()} + 16 = ${tx()}${ty()}`, show: g(3, 0.25) }]} />
      </div>
      <TRow
        x={GPX}
        y={eY}
        size={SZ}
        toks={[
          { tex: `${tx()}${ty()}`, show: g(3, 0.6) },
          { tex: `-\\,4${tx()}`, show: g(3, 0.7), tag: { text: 'a = −4', color: VIO, start: at(scene, 4, 0.08) } },
          { tex: `-\\,4${ty()}`, show: g(3, 0.8), tag: { text: 'b = −4', color: AMB, start: at(scene, 4, 0.3) } },
          { tex: '= 16', show: g(3, 0.9) },
        ]}
        out={l5}
      />
      <TRow x={GPX} y={390} size={66} toks={[{ tex: `${ta()}${tb()} = (${ta('-4')})(${tb('-4')}) = +16`, show: g(4, 0.42) }]} out={l5} />
      <TRow x={GPX} y={500} size={SZ} toks={[{ tex: `${tx()}${ty()} - 4${tx()} - 4${ty()} + 16 = 16 + 16`, show: g(4, 0.72) }]} out={l5} />
      <TRow x={960} y={255} size={76} toks={[{ tex: `(${tx()} - 4)(${ty()} - 4) = 32`, show: g(5, 0.15) }]} bg glow={g(5, 0.35)} out={at(scene, 9, 0.0)} />
      {/* L6: both negative? */}
      <TRow x={GPX} y={420} size={60} toks={[{ tex: `${tx()} - 4 \\ge -3,\\ ${ty()} - 4 \\ge -3`, show: g(6, 0.15) }]} out={at(scene, 7, 0.0)} />
      <TRow x={GPX} y={510} size={60} toks={[{ tex: '(-3)(-3) = 9 < 32', show: g(6, 0.55) }]} out={at(scene, 7, 0.0)} />
      <Mk x={GPX + 640} y={525} ok={false} start={at(scene, 6, 0.8)} out={at(scene, 7, 0.0)} />
      <div style={{ position: 'absolute', left: GPX + 720, top: 520, fontSize: 40, fontWeight: 800, color: RED, opacity: g(6, 0.8) * (1 - g(7, 0.0)), whiteSpace: 'nowrap' }}>both negative</div>
      {/* L7: the pairs, L8: +4 back */}
      {[['1 \\times 32', '(5,\\ 36)'], ['2 \\times 16', '(6,\\ 20)'], ['4 \\times 8', '(8,\\ 12)']].map(([p, r], i) => (
        <TRow
          key={i}
          x={960}
          y={402 + i * 76}
          size={54}
          toks={[
            { tex: p, show: g(7, 0.2 + i * 0.25) },
            { tex: '\\xrightarrow{+4}', show: g(8, [0.15, 0.39, 0.58][i]) },
            { tex: r, show: g(8, [0.17, 0.41, 0.6][i]) },
          ]}
        />
      ))}
      <div style={{ position: 'absolute', left: 1280, top: 108, opacity: 0 }} />
      <AnswerChip x={170} y={120} start={hit} chimeAt={at(scene, 8, 0.97)} tex={'3\\ \\text{gardens}'} />
      <Confetti x={330} y={200} start={hit + 3} seed={5} />
      {/* L10, L11: wrong choices */}
      <TRow x={960} y={630} size={50} toks={[{ tex: '32:\\ 1, 2, 4, 8, 16, 32 \\ \\Rightarrow\\ 3 \\text{ pairs}', show: g(10, 0.1) }]} />
      <Chips
        x={960}
        y={718}
        items={CHOICES.map((c, i) => ({
          label: c,
          start: chipsStart,
          dim: i === 4 ? at(scene, 9, 0.18) : i === 0 ? at(scene, 9, 0.6) : i === 2 || i === 3 ? at(scene, 10, 0.55) : undefined,
          right: i === 1 ? at(scene, 8, 0.97) : undefined,
        }))}
        tags={{ 4: { text: 'both orders: 6', start: at(scene, 9, 0.2), dy: -3 }, 0: { text: 'missed 5 × 36', start: at(scene, 9, 0.62), dy: -3 }, 2: { text: 'can’t happen', start: at(scene, 10, 0.6), dy: -3 } }}
      />
    </>
  );
};
void [Audio, Sequence, CHIME, fadeUp, GlowBox, Pil];
export type { Scene };
