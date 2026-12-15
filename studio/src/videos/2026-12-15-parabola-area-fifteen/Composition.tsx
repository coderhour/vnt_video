import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-parabola-area-fifteen';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const ORANGE = '#f59e0b';
const CURVE = '#6b7fa8';
const PX = 1200; // right panel x

// ---------- planes (maths coordinates, y UP, different x and y scales) ----------
// Full plane F10: origin (140, 820), x unit 95 px, y unit 6.8 px.
const FX = (x: number) => 140 + 95 * x;
const FY = (y: number) => 820 - 6.8 * y;
const F = (n: number): Pt => [FX(n), FY(n * n)];
// Zoom plane Z: origin (160, 820), x unit 190 px, y unit 38 px.
const ZX = (x: number) => 160 + 190 * x;
const ZY = (y: number) => 820 - 38 * y;
const Z = (n: number): Pt => [ZX(n), ZY(n * n)];
const ZA = Z(1);
const ZB = Z(2);
const ZC = Z(4);
const ZQ: Pt = [ZX(2), ZY(6)]; // chord at x = 2, height 6

/** Triangle with left corner Pa and x-gaps p, q on the full plane. */
const tri = (a: number, p: number, q: number): Pt[] => [F(a), F(a + p), F(a + p + q)];

const curvePath = (px: (x: number) => number, py: (y: number) => number, xmax: number) => {
  const pts: string[] = [];
  for (let x = 0; x <= xmax + 1e-9; x += 0.05) pts.push(`${px(x).toFixed(1)} ${py(x * x).toFixed(1)}`);
  return `M ${pts.join(' L ')}`;
};
const F_CURVE = curvePath(FX, FY, 10.4);
const Z_CURVE = curvePath(ZX, ZY, 4.18);

// ---------- helpers ----------
const SvgLabel: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 40, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; r?: number; color?: string; opacity?: number }> = ({ p, r = 11, color = C.ink, opacity = 1 }) => (opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />);

/** Two-headed horizontal dimension arrow with its label sitting on the line. */
const Dim: React.FC<{ x1: number; x2: number; y: number; label: string; color: string; opacity?: number; size?: number }> = ({ x1, x2, y, label, color, opacity = 1, size = 50 }) => {
  if (opacity <= 0) return null;
  const h = (x: number, d: number) => `M ${x + d * 16} ${y - 11} L ${x} ${y} L ${x + d * 16} ${y + 11}`;
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <path d={h(x1, 1)} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={h(x2, -1)} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
      <SvgLabel p={[(x1 + x2) / 2, y]} text={label} color={color} size={size} />
    </g>
  );
};

const Guide: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; opacity?: number }> = ({ x1, y1, x2, y2, color = C.muted, opacity = 1 }) =>
  opacity <= 0 ? null : <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3} strokeDasharray="10 9" opacity={opacity} />;

const ScaleTag: React.FC<{ x?: number; y?: number }> = ({ x = 660, y = 755 }) => (
  <Text x={x} y={y} w={520} size={28} weight={700} color={C.muted}>
    x and y scales differ
  </Text>
);

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 50, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const gapTex = (p: number, q: number) => tx`(\textcolor{#7b61ff}{${p}},\ \textcolor{#f59e0b}{${q}})`;

const GapChip: React.FC<{ p: number; q: number; count?: number | null; grey?: boolean; note?: string; style?: React.CSSProperties; size?: number }> = ({ p, q, count, grey, note, style, size = 46 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: C.card, borderRadius: 20, padding: '8px 22px', border: `4px solid ${grey ? C.line : C.violet}`, opacity: grey ? 0.55 : 1, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...style }}>
    <Tex tex={gapTex(p, q)} size={size} />
    {count != null && <span style={{ fontSize: size, fontWeight: 900, color: C.green }}>→ {count}</span>}
    {note && <span style={{ fontSize: size * 0.7, fontWeight: 900, color: C.red }}>{note}</span>}
  </div>
);

const AnswerChip: React.FC<{ x: number; y: number; text: string; start: number; seed: number }> = ({ x, y, text, start, seed }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 230, top: y - 80, width: 460, height: 160, borderRadius: 80, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {text}
        </div>
      )}
      <Confetti x={x} y={y} start={start} seed={seed} />
    </>
  );
};

// ---------- the full plane ----------
type LabelSpec = Record<number, 'ul' | 'dr' | string>;
const DEFAULT_LABELS: LabelSpec = { 1: 'ul', 5: 'dr', 10: 'ul' };

const F10: React.FC<{ opacity?: number; labels?: LabelSpec; size?: number; dots?: number[]; dotOpacity?: number; tag?: boolean }> = ({ opacity = 1, labels = DEFAULT_LABELS, size = 48, dots, dotOpacity = 1, tag = true }) => {
  const ns = dots ?? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  return (
    <>
      <Stage>
        <g opacity={opacity}>
          <line x1={140} y1={820} x2={1150} y2={820} stroke={C.muted} strokeWidth={4} />
          <line x1={140} y1={820} x2={140} y2={100} stroke={C.muted} strokeWidth={4} />
          <SvgLabel p={[1166, 820]} text="x" color={C.muted} size={36} />
          <SvgLabel p={[118, 112]} text="y" color={C.muted} size={36} />
          <path d={F_CURVE} fill="none" stroke={CURVE} strokeWidth={5} />
          {ns.map((n) => <Dot key={n} p={F(n)} opacity={dotOpacity} />)}
          {Object.entries(labels).map(([k, v]) => {
            const n = Number(k);
            const p = F(n);
            if (v === 'ul') return <SvgLabel key={n} p={[p[0] - 20, p[1] - 12]} text={`P${n}`} size={size} anchor="end" opacity={dotOpacity} />;
            if (v === 'dr') return <SvgLabel key={n} p={[p[0] + 18, p[1] + 32]} text={`P${n}`} size={size} anchor="start" opacity={dotOpacity} />;
            return null;
          })}
        </g>
      </Stage>
      {tag && opacity > 0 && <div style={{ opacity }}><ScaleTag /></div>}
    </>
  );
};

/** One triangle slid dot to dot, with ghosts, a width bracket and a ×n counter. */
const Slide: React.FC<{ p: number; q: number; n: number; t0: number; t1: number; opacity?: number; bracket?: boolean }> = ({ p, q, n, t0, t1, opacity = 1, bracket = true }) => {
  const f = useCurrentFrame();
  if (f < t0 || opacity <= 0) return null;
  const idx = Math.min(n - 1, Math.floor(((f - t0) / (t1 - t0)) * n));
  const a = 1 + idx;
  const w = p + q;
  const cur = tri(a, p, q);
  return (
    <>
      <Stage>
        <g opacity={opacity}>
          {Array.from({ length: idx }, (_, k) => (
            <Poly key={k} pts={tri(1 + k, p, q)} color={C.primary} width={4} opacity={0.3} />
          ))}
          <Poly pts={cur} color={C.primary} width={8} fill={C.primary} fillOpacity={0.25} progress={ease(f, t0, 14)} />
          {cur.map((c, i) => <Dot key={i} p={c} r={13} color={C.ink} />)}
          {bracket && <Dim x1={FX(a)} x2={FX(a + w)} y={833} label={String(w)} color={ORANGE} />}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 170, top: 190, fontSize: 80, fontWeight: 900, color: C.violet, opacity }}>×{idx + 1}</div>
    </>
  );
};

// ---------- the zoom plane (P1, P2, P4) ----------
type ZOpts = { general?: boolean; abc?: boolean; coords?: number; tri?: number; seg?: number; shade?: number; opacity?: number; segLabel?: string | null };
const ZFig: React.FC<ZOpts> = ({ general = false, abc = false, coords = 0, tri: triO = 1, seg = 0, shade = 0, opacity = 1, segLabel = null }) => {
  const lbl = general || abc ? ['a', 'b', 'c'] : ['P1', 'P2', 'P4'];
  return (
    <>
      <Stage>
        <g opacity={opacity}>
          <line x1={160} y1={820} x2={1010} y2={820} stroke={C.muted} strokeWidth={4} />
          <line x1={160} y1={820} x2={160} y2={120} stroke={C.muted} strokeWidth={4} />
          <path d={Z_CURVE} fill="none" stroke={CURVE} strokeWidth={5} />
          <Poly pts={[ZA, ZB, ZQ]} color={C.violet} width={0} fill={C.violet} fillOpacity={0.3} opacity={shade} />
          <Poly pts={[ZQ, ZB, ZC]} color={ORANGE} width={0} fill={ORANGE} fillOpacity={0.3} opacity={shade} />
          <Poly pts={[ZA, ZB, ZC]} color={C.ink} width={7} fill={C.primary} fillOpacity={0.2} opacity={triO} />
          <line x1={ZB[0]} y1={ZB[1]} x2={ZQ[0]} y2={ZB[1] + (ZQ[1] - ZB[1]) * seg} stroke={C.green} strokeWidth={13} strokeLinecap="round" opacity={seg > 0 ? 1 : 0} />
          {[ZA, ZB, ZC].map((p, i) => <Dot key={i} p={p} r={13} />)}
          <SvgLabel p={[ZA[0] - 22, ZA[1] - 30]} text={lbl[0]} size={50} anchor="end" />
          <SvgLabel p={[ZB[0] + 24, ZB[1] + 40]} text={lbl[1]} size={50} anchor="start" />
          <SvgLabel p={[ZC[0] + 26, ZC[1]]} text={lbl[2]} size={50} anchor="start" />
          {!general && !abc && <SvgLabel p={[ZA[0] - 22, ZA[1] - 78]} text="(1, 1)" size={48} anchor="end" color={C.muted} opacity={coords} />}
          {!general && !abc && <SvgLabel p={[ZC[0] + 26, ZC[1] + 50]} text="(4, 16)" size={48} anchor="start" color={C.muted} opacity={coords} />}
          {segLabel && <SvgLabel p={[ZB[0] + 26, (ZB[1] + ZQ[1]) / 2 - 10]} text={segLabel} size={48} anchor="start" color={C.green} opacity={seg} />}
        </g>
      </Stage>
      <div style={{ opacity }}><ScaleTag x={600} y={765} /></div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = pop(f, at(scene, 0, 0.2));
  const strike = ease(f, at(scene, 0, 0.42), 14);
  return (
    <>
      <F10 />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1260, top: 250, fontSize: 280, fontWeight: 900, color: C.red, lineHeight: 1, transform: `scale(${s})`, transformOrigin: 'left center' }}>10?</div>
      )}
      <div style={{ position: 'absolute', left: 1240, top: 395, width: 520 * strike, height: 18, background: C.ink, borderRadius: 9, opacity: strike > 0 ? 1 : 0 }} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.12);
  const l2 = at(scene, 1, 0.38);
  const l10 = at(scene, 1, 0.8);
  return (
    <>
      <F10 labels={{}} />
      <Stage>
        <g opacity={ease(f, l1, 8)}><line x1={F(1)[0]} y1={F(1)[1] - 14} x2={F(1)[0]} y2={F(1)[1] - 56} stroke={C.muted} strokeWidth={3} /></g>
        <g opacity={ease(f, l2, 8)}><line x1={F(2)[0]} y1={F(2)[1] - 14} x2={F(2)[0]} y2={F(2)[1] - 100} stroke={C.muted} strokeWidth={3} /></g>
        <SvgLabel p={[150, F(1)[1] - 72]} text="P1 (1, 1)" size={48} anchor="start" opacity={ease(f, l1, 8)} />
        <SvgLabel p={[F(2)[0] - 40, F(2)[1] - 116]} text="P2 (2, 4)" size={48} anchor="start" opacity={ease(f, l2, 8)} />
        <SvgLabel p={[F(10)[0] - 20, F(10)[1] - 6]} text="P10 (10, 100)" size={48} anchor="end" opacity={ease(f, l10, 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1160, top: 90, width: 720, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Ten points <Tex tex="P_n = (n,\ n^2)" size={44} /> for <Tex tex="n = 1, \dots, 10" size={44} /> lie on <Tex tex="y = x^2" size={44} />. How many triangles with all three corners among them have{' '}
        <Mark on={at(scene, 2, 0.55)}>area exactly 15</Mark>?
      </div>
      <Choices x={940} y={640} items={['4', '9', '10', '18', '22']} start={(i) => at(scene, 3, 0.2 + i * 0.14)} />
      <div style={{ position: 'absolute', left: 1330, top: 790, ...fadeUp(f, at(scene, 4)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 64, color: C.violet }}>Vantee</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tri(3, 2, 3); // P3 P5 P8
  return (
    <>
      <F10 labels={{ 3: 'dr', 5: 'dr', 8: 'dr' }} />
      <Stage>
        <Poly pts={t} color={C.primary} width={8} fill={C.primary} fillOpacity={0.25} progress={ease(f, at(scene, 0, 0.25), 24)} />
        {t.map((p, i) => <Dot key={i} p={p} r={13} />)}
      </Stage>
      <Pill x={PX + 20} y={300} color={C.violet} style={fadeUp(f, at(scene, 1, 0.3))}>never 3 in a line</Pill>
      <Text x={PX + 20} y={390} w={640} size={50} weight={800} style={fadeUp(f, at(scene, 1, 0.5))}>
        so every pick makes a triangle
      </Text>
      <Pill x={PX + 20} y={560} color={C.green} style={{ ...fadeUp(f, at(scene, 2, 0.2)), fontSize: 46 }}>count triangles with area = 15</Pill>
    </>
  );
};

const makePause = (prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <F10 />
      <Text x={1540} y={110} w={680} size={48} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1540} y={600} tick={TICK} />
    </>
  );
};

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seg = ease(f, at(scene, 1, 0.25), 16);
  const shade = ease(f, at(scene, 2, 0.35), 16);
  const arrows = ease(f, at(scene, 3, 0.2), 14);
  const guideO = arrows;
  return (
    <>
      <ZFig tri={ease(f, at(scene, 0, 0.5), 18)} seg={seg} shade={shade} />
      <Stage>
        <Guide x1={ZA[0]} y1={ZA[1]} x2={ZA[0]} y2={833} opacity={guideO} />
        <Guide x1={ZB[0]} y1={ZB[1]} x2={ZB[0]} y2={833} opacity={guideO} />
        <Guide x1={ZC[0]} y1={ZC[1]} x2={ZC[0]} y2={833} opacity={guideO} />
        <Dim x1={ZA[0]} x2={ZB[0]} y={833} label="1" color={C.violet} opacity={arrows} />
        <Dim x1={ZB[0]} x2={ZC[0]} y={833} label="2" color={ORANGE} opacity={ease(f, at(scene, 3, 0.45), 14)} />
      </Stage>
      <Eq y={230} start={at(scene, 3, 0.7)} tex="1 + 2 = 3" size={60} color={C.ink} x={PX + 60} />
      <Eq y={380} start={at(scene, 4, 0.2)} tex={tx`\text{Area} = \dfrac12 \times \text{segment} \times 3`} size={48} x={PX - 20} color={C.green} />
    </>
  );
};

const Segment: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const coords = ease(f, at(scene, 0, 0.45), 12);
  const hts = ease(f, at(scene, 2, 0.3), 14);
  return (
    <>
      <ZFig seg={1} shade={0.55} coords={coords} segLabel={f >= at(scene, 3) ? '2' : null} />
      <Stage>
        <Guide x1={160} y1={ZQ[1]} x2={ZQ[0]} y2={ZQ[1]} opacity={hts} />
        <Guide x1={160} y1={ZB[1]} x2={ZB[0]} y2={ZB[1]} opacity={hts} />
        <Dot p={ZQ} r={11} color={C.green} opacity={hts} />
        <SvgLabel p={[118, ZQ[1]]} text="6" size={48} color={C.green} opacity={hts} />
        <SvgLabel p={[118, ZB[1]]} text="4" size={48} opacity={hts} />
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.45)} tex={tx`\text{slope} = \dfrac{16-1}{4-1} = \dfrac{15}{3} = 5`} size={46} x={PX - 40} />
      <Eq y={300} start={at(scene, 3, 0.35)} tex={tx`\text{segment} = 6 - 4 = 2`} size={52} color={C.green} />
      <Eq y={420} start={at(scene, 4, 0.4)} tex={tx`\dfrac12 \times 2 \times 3 = 3`} size={60} color={C.green} />
    </>
  );
};

const General: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gen = ease(f, at(scene, 3, 0.1), 14); // switch to the general triangle
  const toF = ease(f, at(scene, 5, 0.02), 10);
  const numO = (1 - gen) * (1 - toF);
  const genO = gen * (1 - toF);
  // slide one dot right and back (dot to dot): P1P2P4 -> P2P3P5 -> P1P2P4
  const k = f < at(scene, 5, 0.25) ? 1 : f < at(scene, 5, 0.65) ? 2 : 1;
  const t = tri(k, 1, 2);
  const cx = (t[0][0] + t[2][0]) / 2;
  return (
    <>
      <ZFig opacity={numO + genO} general={gen > 0.5} abc={f >= at(scene, 1, 0.02)} seg={1} shade={0.55 * numO} coords={0} segLabel={gen > 0.5 ? 'p × q' : '2'} />
      <Stage>
        {/* numbers: gaps 1 and 2, segment 2 */}
        <Dim x1={ZA[0]} x2={ZB[0]} y={833} label="1" color={C.violet} opacity={numO * ease(f, at(scene, 0, 0.2))} />
        <Dim x1={ZB[0]} x2={ZC[0]} y={833} label="2" color={ORANGE} opacity={numO * ease(f, at(scene, 0, 0.3))} />
        {/* general: gaps p, q, width p + q */}
        <Dim x1={ZA[0]} x2={ZB[0]} y={833} label="p" color={C.violet} opacity={genO} />
        <Dim x1={ZB[0]} x2={ZC[0]} y={833} label="q" color={ORANGE} opacity={genO} />
        <Guide x1={ZA[0]} y1={ZA[1]} x2={ZA[0]} y2={165} opacity={genO * ease(f, at(scene, 3, 0.7))} />
        <Guide x1={ZC[0]} y1={ZC[1]} x2={ZC[0]} y2={165} opacity={genO * ease(f, at(scene, 3, 0.7))} />
        <Dim x1={ZA[0]} x2={ZC[0]} y={165} label="p+q" color={C.ink} opacity={genO * ease(f, at(scene, 3, 0.7))} />
      </Stage>
      {toF > 0 && (
        <>
          <F10 opacity={toF} labels={{}} />
          <Stage>
            <g opacity={toF}>
              {k === 2 && <Poly pts={tri(1, 1, 2)} color={C.primary} width={4} opacity={0.3} />}
              <Poly pts={t} color={C.primary} width={8} fill={C.primary} fillOpacity={0.25} />
              {t.map((p, i) => <Dot key={i} p={p} r={13} />)}
              <SvgLabel p={[cx - 70, t[2][1] - 40]} text="Area = 3" size={44} color={C.green} />
            </g>
          </Stage>
        </>
      )}
      <Eq y={130} start={at(scene, 0, 0.55)} tex={tx`2 = 1 \times 2`} size={56} x={PX + 20} opacity={1 - 0} />
      <Pill x={PX + 330} y={134} color={C.amber} style={{ ...fadeUp(f, at(scene, 0, 0.75)), fontSize: 34 }}>no accident!</Pill>
      <Eq y={215} start={at(scene, 1, 0.45)} tex={tx`\text{slope} = \dfrac{c^2-a^2}{c-a} = a + c`} size={46} />
      <Eq y={345} start={at(scene, 2, 0.03)} tex="1 + 4 = 5 \ \checkmark" size={46} color={C.green} />
      <Eq y={420} start={at(scene, 2, 0.3)} tex={tx`\text{long side at } b: (a+c)\,b - ac`} size={46} />
      <Eq y={490} start={at(scene, 2, 0.58)} tex={tx`\text{take away } b^2`} size={46} />
      <Eq y={555} start={at(scene, 2, 0.8)} tex={tx`= (b-a)(c-b)`} size={46} color={C.green} />
      <Eq y={650} start={at(scene, 4, 0.4)} tex={tx`\text{Area} = \dfrac12 \cdot p \cdot q \cdot (p+q)`} size={46} x={PX + 10} />
      <Boxed x={PX - 14} y={620} w={668} h={150} start={at(scene, 4, 0.6)} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = (i: number) => fadeUp(f, at(scene, 5, 0.6 + i * 0.1), 10);
  return (
    <>
      <ZFig general seg={1} shade={0} segLabel="p × q" />
      <Stage>
        <Dim x1={ZA[0]} x2={ZB[0]} y={833} label="p" color={C.violet} />
        <Dim x1={ZB[0]} x2={ZC[0]} y={833} label="q" color={ORANGE} />
      </Stage>
      <Eq y={90} start={at(scene, 0, 0.55)} tex={tx`\dfrac12\,pq\,(p+q) = 15`} size={44} />
      <Eq y={205} start={at(scene, 1, 0.5)} tex={tx`pq\,(p+q) = 30`} size={44} />
      <Eq y={280} start={at(scene, 2, 0.45)} tex={tx`p \cdot p < 30 \ \Rightarrow\ p \le 5`} size={42} />
      <Eq y={350} start={at(scene, 3, 0.2)} tex={tx`p=1:\ q(q+1) = 30 \Rightarrow q = 5`} size={40} />
      <Eq y={406} start={at(scene, 3, 0.7)} tex={tx`5 \times 6 = 30`} size={34} color={C.muted} x={PX + 90} />
      <Eq y={460} start={at(scene, 4, 0.2)} tex={tx`p=2:\ q=3 \quad (2\cdot3\cdot5 = 30)`} size={40} />
      <Eq y={535} start={at(scene, 4, 0.65)} tex={tx`p=3:\ q=2 \quad (3\cdot2\cdot5 = 30)`} size={40} />
      <Eq y={610} start={at(scene, 5, 0.1)} tex={tx`\cancel{p=4}\quad 4 \nmid 30`} size={40} color={C.red} />
      <Eq y={685} start={at(scene, 5, 0.4)} tex={tx`p=5:\ q=1 \quad (5\cdot1\cdot6 = 30)`} size={40} />
      <div style={{ position: 'absolute', left: PX - 20, top: 772, display: 'flex', gap: 8 }}>
        <div style={chip(0)}><GapChip p={2} q={3} size={48} style={{ padding: '4px 10px' }} /></div>
        <div style={chip(1)}><GapChip p={3} q={2} size={48} style={{ padding: '4px 10px' }} /></div>
        <div style={chip(2)}><GapChip p={1} q={5} size={48} style={{ padding: '4px 10px' }} /></div>
        <div style={chip(3)}><GapChip p={5} q={1} size={48} style={{ padding: '4px 10px' }} /></div>
      </div>
    </>
  );
};

/** Gap-chip list with spot counts, shared by sol1-count and sol1-answer. */
const CountChips: React.FC<{ counts: (number | null)[]; starts: number[] }> = ({ counts, starts }) => {
  const f = useCurrentFrame();
  const gaps: [number, number][] = [[2, 3], [3, 2], [1, 5], [5, 1]];
  return (
    <>
      {gaps.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: PX, top: 110 + i * 90, ...fadeUp(f, starts[i] - 20, 10) }}>
          <GapChip p={p} q={q} count={f >= starts[i] ? counts[i] : null} />
        </div>
      ))}
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [at(scene, 0, 0.95), at(scene, 1, 0.95), at(scene, 2, 0.9), at(scene, 2, 0.9)];
  return (
    <>
      <F10 />
      <Slide p={2} q={3} n={5} t0={at(scene, 0, 0.12)} t1={at(scene, 0, 0.88)} opacity={fadeTo(f, at(scene, 1, 0.12), 0, 8)} />
      <Slide p={3} q={2} n={5} t0={at(scene, 1, 0.3)} t1={at(scene, 1, 0.88)} opacity={fadeTo(f, at(scene, 2, 0.05), 0, 8)} />
      <Slide p={1} q={5} n={4} t0={at(scene, 2, 0.12)} t1={at(scene, 2, 0.85)} />
      <CountChips counts={[5, 5, 4, 4]} starts={[s[0], s[1], s[2], s[3]]} />
      <Eq y={500} start={at(scene, 1, 0.1)} tex={tx`10 - 5 = 5 \text{ spots}`} size={46} />
      <Eq y={580} start={at(scene, 2, 0.3)} tex={tx`10 - 6 = 4 \text{ spots}`} size={46} />
      <Eq y={700} start={at(scene, 3, 0.25)} tex="5 + 5 + 4 + 4 = 18" size={66} color={C.green} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => (
  <>
    <F10 />
    <CountChips counts={[5, 5, 4, 4]} starts={[0, 0, 0, 0]} />
    <Eq y={500} start={0} tex="5 + 5 + 4 + 4 = 18" size={60} color={C.ink} />
    <AnswerChip x={1500} y={740} text="18 · D" start={at(scene, 0, 0.97)} seed={7} />
  </>
);

// ---------- solution 2: the table ----------
type TRow = { w: number; wl?: string; gaps: [number, number][]; area: number; kind: 'small' | 'ok' | 'big' | 'best' };
const ROWS: TRow[] = [
  { w: 4, wl: '2–4', gaps: [[2, 2]], area: 8, kind: 'best' },
  { w: 5, gaps: [[1, 4], [4, 1]], area: 10, kind: 'small' },
  { w: 5, gaps: [[2, 3], [3, 2]], area: 15, kind: 'ok' },
  { w: 6, gaps: [[1, 5], [5, 1]], area: 15, kind: 'ok' },
  { w: 6, gaps: [[2, 4], [4, 2]], area: 24, kind: 'big' },
  { w: 6, gaps: [[3, 3]], area: 27, kind: 'big' },
  { w: 7, gaps: [[1, 6]], area: 21, kind: 'big' },
];
const ROW_Y0 = 310;
const ROW_DY = 68;
const TX = 1040; // table left

const Table: React.FC<{ starts: number[]; hi?: number }> = ({ starts, hi = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: TX + 10, top: ROW_Y0 - 60, display: 'flex', fontSize: 40, fontWeight: 900, color: C.muted, ...fadeUp(f, Math.min(...starts.filter((x) => x > -500 && x < 1e8)) - 10) }}>
        <div style={{ width: 130 }}>width</div>
        <div style={{ width: 300 }}>gaps</div>
        <div>area</div>
      </div>
      {ROWS.map((r, i) => {
        const col = r.kind === 'ok' ? C.green : r.kind === 'big' ? C.red : r.kind === 'best' ? C.violet : C.muted;
        const gaps = r.gaps.map(([p, q]) => `(${p},${q})`).join('\\,');
        return (
          <div key={i} style={{ position: 'absolute', left: TX - 10, top: ROW_Y0 + i * ROW_DY, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, starts[i], 10), opacity: ease(f, starts[i], 10) * (r.w <= 4 ? 1 - 0.45 * hi : 1), background: r.kind === 'ok' ? 'rgba(33,196,93,0.12)' : 'transparent', borderRadius: 14 }}>
            <div style={{ width: 130, fontSize: 48, fontWeight: 900, paddingLeft: 12 }}>{r.wl ?? r.w}</div>
            <div style={{ width: 300 }}><Tex tex={gaps} size={48} /></div>
            <div style={{ color: col }}>
              <span style={{ fontSize: 48, fontWeight: 700 }}>½ · {r.w} · {r.gaps[0][0] * r.gaps[0][1]} = {r.area}</span>
              {r.kind === 'ok' && <span style={{ fontSize: 48, fontWeight: 900, marginLeft: 12 }}>✓</span>}
              {r.kind === 'big' && <span style={{ fontSize: 48, fontWeight: 900, marginLeft: 12 }}>&gt; 15</span>}
              {(r.kind === 'small' || r.kind === 'best') && <span style={{ fontSize: 48, fontWeight: 900, marginLeft: 12 }}>&lt; 15</span>}
            </div>
          </div>
        );
      })}
    </>
  );
};

const Width: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tri(1, 2, 3);
  const t7 = tri(1, 1, 6);
  const sw = f >= at(scene, 3, 0.1);
  const never = 1e9;
  return (
    <>
      <F10 />
      <Stage>
        <Poly pts={sw ? t7 : t} color={C.primary} width={8} fill={C.primary} fillOpacity={0.25} progress={ease(f, at(scene, 0, 0.5), 18)} />
        {(sw ? t7 : t).map((p, i) => <Dot key={i} p={p} r={13} />)}
        <Dim x1={FX(1)} x2={FX(sw ? 8 : 6)} y={833} label={sw ? '7' : 'width'} color={ORANGE} opacity={ease(f, at(scene, 1, 0.1), 10)} />
      </Stage>
      <Eq y={95} start={at(scene, 1, 0.45)} tex={tx`\text{Area} = \dfrac12 \times \text{width} \times pq`} size={44} x={PX + 10} />
      <Pill x={170} y={190} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.4)), fontSize: 36 }}>lopsided gaps → small p × q</Pill>
      <Table starts={[never, never, never, never, never, never, at(scene, 3, 0.5)]} />
      <Pill x={170} y={280} color={C.red} style={{ ...fadeUp(f, at(scene, 4, 0.3)), fontSize: 36 }}>wider → bigger</Pill>
    </>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const never = 1e9;
  const small = at(scene, 0, 0.15);
  const starts = [small, at(scene, 2, 0.1), at(scene, 2, 0.5), at(scene, 3, 0.1), at(scene, 3, 0.4), at(scene, 3, 0.6), -1000];
  void never;
  const hi = ease(f, at(scene, 1, 0.3), 10);
  const chipsO = ease(f, at(scene, 4, 0.3), 14);
  return (
    <>
      <F10 opacity={1 - 0.7 * chipsO} labels={{}} dotOpacity={1 - 0.7 * chipsO} />
      <Eq y={95} start={-100} tex={tx`\text{Area} = \dfrac12 \times \text{width} \times pq`} size={44} x={PX + 10} />
      <Table starts={starts} hi={hi} />
      <Pill x={170} y={190} color={C.amber} style={{ ...fadeUp(f, at(scene, 1, 0.5)), fontSize: 38 }}>only widths 5 and 6 can work</Pill>
      <div style={{ position: 'absolute', left: 200, top: 330, display: 'grid', gridTemplateColumns: 'auto auto', gap: 26 }}>
        {[[2, 3], [3, 2], [1, 5], [5, 1]].map(([p, q], i) => (
          <div key={i} style={{ opacity: 0, ...fadeUp(f, at(scene, 4, 0.35 + i * 0.1), 12) }}>
            <GapChip p={p} q={q} size={64} />
          </div>
        ))}
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; children: React.ReactNode }> = ({ x, y, start, letter, value, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 830, height: 360, background: C.card, borderRadius: 28, border: `6px solid ${C.red}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12), padding: '18px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>{letter} · {value}</div>
        <div style={{ width: 54, height: 54, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = (x: number): number => 50 + (x - 1) * 46;
  const my = (y: number): number => 160 - (y - 1) * 3.6;
  const P3 = [m(3), my(9)] as Pt;
  const P4 = [m(4), my(16)] as Pt;
  const P1 = [m(1), my(1)] as Pt;
  const P6 = [m(6), my(36)] as Pt;
  return (
    <>
      <TrapCard x={60} y={86} start={at(scene, 0, 0.1)} letter="A" value="4">
        <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
          {[[2, 3], [3, 2], [1, 5], [5, 1]].map(([p, q], i) => <GapChip key={i} p={p} q={q} size={48} style={{ padding: '4px 12px' }} />)}
        </div>
        <div style={{ marginTop: 8 }}><Tex tex="1 + 1 + 1 + 1 = 4" size={54} color={C.red} /></div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 0 }}>each pair slides to many spots</div>
      </TrapCard>
      <TrapCard x={1000} y={86} start={at(scene, 1, 0.1)} letter="B" value="9">
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 8, whiteSpace: 'nowrap' }}>
          <Tex tex={tx`(2,3)\,\&\,(3,2) \to 5`} size={48} />
          <Tex tex={tx`(1,5)\,\&\,(5,1) \to 4`} size={48} />
        </div>
        <div style={{ marginTop: 6 }}><Tex tex="5 + 4 = 9" size={54} color={C.red} /></div>
        <svg width={380} height={210} viewBox="0 0 380 210" style={{ position: 'absolute', right: 24, bottom: 10, opacity: ease(f, at(scene, 2, 0.15), 12) }}>
          <Poly pts={[P1, P3, P6]} color={C.primary} width={5} fill={C.primary} fillOpacity={0.15} />
          <Poly pts={[P1, P4, P6]} color={C.violet} width={5} fill={C.violet} fillOpacity={0.15} />
          <text x={190} y={204} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={36} fill={C.muted}>different triangles</text>
        </svg>
      </TrapCard>
      <TrapCard x={60} y={466} start={at(scene, 3, 0.1)} letter="C" value="10">
        <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
          <GapChip p={2} q={3} size={48} style={{ padding: '4px 12px' }} />
          <GapChip p={3} q={2} size={48} style={{ padding: '4px 12px' }} />
          <GapChip p={1} q={5} size={48} grey style={{ padding: '4px 12px', borderColor: C.red }} />
          <GapChip p={5} q={1} size={48} grey style={{ padding: '4px 12px', borderColor: C.red }} />
        </div>
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 36 }}>
          <Tex tex="5 + 5 = 10" size={54} color={C.red} />
          <span style={{ fontSize: 48, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>grey = missed!</span>
        </div>
      </TrapCard>
      <TrapCard x={1000} y={466} start={at(scene, 4, 0.1)} letter="E" value="22">
        <div style={{ marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={tx`11-5=6,\quad 11-6=5`} size={48} color={C.red} /></div>
        <div style={{ marginTop: 2, whiteSpace: 'nowrap' }}><Tex tex="6 + 6 + 5 + 5 = 22" size={54} color={C.red} /></div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.green, marginTop: 8 }}>correct: spots = 10 − width</div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <F10 />
      <div style={{ position: 'absolute', left: PX, top: 260, width: 640, background: C.card, borderRadius: 32, padding: '40px 44px', fontSize: 64, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        Same 10 points.
        <div style={{ color: C.violet }}>Area exactly 6?</div>
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <F10 />
      <Slide p={1} q={3} n={6} t0={at(scene, 1, 0.3)} t1={at(scene, 1, 0.92)} />
      <Eq y={100} start={at(scene, 0, 0.1)} tex={tx`pq\,(p+q) = 12`} size={52} />
      <Eq y={185} start={at(scene, 0, 0.3)} tex={tx`p \cdot p < 12 \ \Rightarrow\ p \le 3`} size={48} />
      <Eq y={265} start={at(scene, 0, 0.52)} tex={tx`p=2:\ q(q+2) = 6 \ \times`} size={48} color={C.red} />
      <div style={{ position: 'absolute', left: PX, top: 355, display: 'flex', gap: 16, alignItems: 'center', ...fadeUp(f, at(scene, 0, 0.75)) }}>
        <GapChip p={1} q={3} />
        <GapChip p={3} q={1} />
      </div>
      <Eq y={460} start={at(scene, 0, 0.88)} tex={tx`1\cdot3\cdot4 = 12`} size={48} color={C.muted} />
      <Eq y={550} start={at(scene, 1, 0.1)} tex={tx`10 - 4 = 6 \text{ spots}`} size={50} />
      <Eq y={650} start={at(scene, 2, 0.2)} tex="6 + 6 = 12" size={64} color={C.green} />
      <AnswerChip x={1500} y={790} text="12" start={at(scene, 2, 0.97)} seed={13} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.05), 0, 8);
  const t = tri(2, 1, 5); // P2 P3 P8
  const idea = fadeTo(f, at(scene, 1, 0.05), 0, 10);
  const items: [string, string][] = [['(p, q)', 'find gap pairs'], ['⇄', 'keep both orders'], ['→ → →', 'slide along']];
  return (
    <>
      <div style={{ opacity: out }}>
        <F10 labels={{}} />
        <Stage>
          <Poly pts={t} color={C.violet} width={8} fill={C.violet} fillOpacity={0.3} progress={ease(f, at(scene, 0, 0.3), 20)} />
          {t.map((p, i) => <Dot key={i} p={p} r={13} />)}
          <SvgLabel p={[t[0][0] - 20, t[0][1] - 18]} text="a" size={48} anchor="end" opacity={ease(f, at(scene, 0, 0.5), 8)} />
          <SvgLabel p={[t[1][0] + 18, t[1][1] + 34]} text="b" size={48} anchor="start" opacity={ease(f, at(scene, 0, 0.5), 8)} />
          <SvgLabel p={[t[2][0] + 22, t[2][1] + 30]} text="c" size={48} anchor="start" opacity={ease(f, at(scene, 0, 0.5), 8)} />
        </Stage>
        <div style={{ position: 'absolute', left: 1130, top: 190, width: 760, background: C.card, borderRadius: 36, padding: '30px 36px', boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, 4), opacity: ease(f, 4, 14) * idea }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.primary, marginBottom: 14 }}>The big idea</div>
          <Tex tex={tx`\text{Area} = \dfrac12\,(b-a)(c-b)(c-a)`} size={42} />
        </div>
        <div style={{ position: 'absolute', left: 1130, top: 190, display: 'flex', flexDirection: 'column', gap: 26 }}>
          {items.map(([icon, label], i) => (
            <div key={i} style={{ width: 760, display: 'flex', alignItems: 'center', gap: 28, background: C.card, borderRadius: 30, padding: '20px 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.1 + i * 0.28), 12) }}>
              <div style={{ minWidth: 190, textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.violet }}>{icon}</div>
              <div style={{ fontSize: 50, fontWeight: 800 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('How many triangles have area exactly 15?'),
  'sol1-cut': Cut,
  'sol1-segment': Segment,
  'sol1-general': General,
  'sol1-solve': Solve,
  'sol1-count': Count,
  'sol1-answer': Answer1,
  'sol2-width': Width,
  'sol2-table': TableScene,
  traps: Traps,
  variant: Variant,
  try2: makePause('Same 10 points. Area exactly 6?'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-parabola-area-fifteen-thumb`): the curve with all 10 dots and the lopsided triangle P2 P3 P8 (area 15). No answer choice.
export const Thumb: React.FC = () => {
  const px = (x: number) => 50 + 56 * x;
  const py = (y: number) => 610 - 5.6 * y;
  const Pt_ = (n: number): Pt => [px(n), py(n * n)];
  const t = [Pt_(2), Pt_(3), Pt_(8)];
  const cur = curvePath(px, py, 10.4);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="x">It’s <span style={{ color: C.red }}>10?</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <line x1={50} y1={610} x2={660} y2={610} stroke={C.muted} strokeWidth={5} />
        <line x1={50} y1={610} x2={50} y2={20} stroke={C.muted} strokeWidth={5} />
        <path d={cur} fill="none" stroke={CURVE} strokeWidth={8} />
        <Poly pts={t} color={C.violet} width={9} fill={C.violet} fillOpacity={0.5} />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <circle key={n} cx={Pt_(n)[0]} cy={Pt_(n)[1]} r={10} fill={C.ink} />)}
        <g transform="translate(300 400)">
          <rect x={-130} y={-48} width={250} height={92} rx={22} fill={C.card} stroke={C.violet} strokeWidth={6} />
          <text x={-5} y={0} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={68} textAnchor="middle" dominantBaseline="middle">A = 15</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
