import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  Arrow, BROWN, Box, Brace, Cells, DN, DotRow, G1, JacketIcon, Lock, PALE, SHADE, Stamp, TagIcon, UP, WATER, WHOLE, gx, gy, topOf, type CellStyle, type Geo,
} from './figs';
import { Chime, Chips, Eq, Lbl, Mk, Say, Seg, SLUG, Tag, TICK, TokRow, VIO, cl, pulse, tD, tO, tR, tU, view, win, type ChipState, type Tok } from './parts';

export { SLUG };

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const PX = 960; // right panel
const BASE = 800; // bottom of the figures (captions own y > 850)
const GRN = UP;
const AMB = DN;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

// ---------- small shared pieces ----------
/** A pill over the figure, centred on cx, top edge y. */
const Pillbox: React.FC<{ cx: number; y: number; start: number; out?: number; bg?: string; color?: string; size?: number; children: React.ReactNode; border?: string }> = ({ cx, y, start, out, bg = C.card, color = C.ink, size = 50, children, border }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) ${s.transform}`, opacity: op, background: bg, color, borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.10)', border: border ? `5px solid ${border}` : undefined }}>
      {children}
    </div>
  );
};

/** Multiplier pill: green (up), amber (down) or violet-outlined (result). */
const Mult: React.FC<{ x: number; y: number; start: number; tex: string; kind: 'up' | 'dn' | 'res'; size?: number; out?: number }> = ({ x, y, start, tex, kind, size = 60, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const bg = kind === 'up' ? GRN : kind === 'dn' ? AMB : '#fff';
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op, background: bg, borderRadius: 999, padding: '4px 34px', border: kind === 'res' ? `6px solid ${VIO}` : '6px solid transparent', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} color={kind === 'res' ? C.ink : '#fff'} />
    </div>
  );
};

/** "% of WHAT?" pill, top right of the stage (formula … proof-down). */
const OfWhat: React.FC<{ start: number; pulseA?: number; pulseB?: number; out?: number }> = ({ start, pulseA = 0, pulseB = 0, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const pu = pulseA ? pulse(f, pulseA, pulseB) : 0;
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1470, top: 140, whiteSpace: 'nowrap', ...s, opacity: op, transform: `${s.transform} scale(${1 + 0.12 * pu})`, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900, boxShadow: `0 8px 24px rgba(123,97,255,${0.3 + 0.4 * pu})` }}>
      % <span style={{ fontSize: 62, textDecoration: 'underline' }}>of</span> WHAT?
    </div>
  );
};

const Bar: React.FC<{ x: number; w?: number; segs: { h: number; fill: string; o?: number; dy?: number; stroke?: string; dash?: string }[]; base?: number }> = ({ x, w = 140, segs, base = BASE }) => {
  let y = base;
  return (
    <g>
      {segs.map((s, i) => {
        y -= s.h;
        if (s.h <= 0 || (s.o ?? 1) <= 0) return null;
        return <rect key={i} x={x} y={y + (s.dy ?? 0)} width={w} height={s.h} rx={8} fill={s.fill} opacity={s.o ?? 1} stroke={s.stroke ?? 'none'} strokeWidth={s.stroke ? 6 : 0} strokeDasharray={s.dash} />;
      })}
    </g>
  );
};

const Dash: React.FC<{ y: number; x0: number; x1: number; color?: string; o?: number; w?: number }> = ({ y, x0, x1, color = C.muted, o = 1, w = 5 }) =>
  o <= 0 ? null : <line x1={x0} y1={y} x2={x1} y2={y} stroke={color} strokeWidth={w} strokeDasharray="14 10" strokeLinecap="round" opacity={o} />;

const Cx: React.FC<{ x: number; y: number; w: number; o: number }> = ({ x, y, w, o }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w * o, height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />;

// =====================================================================================
// Intro: the price bar
// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = 200;
  const up = F(f, at(scene, 0, 0.14), 26);
  const lift = F(f, at(scene, 0, 0.5), 24);
  const ghost = F(f, at(scene, 0, 0.7), 10);
  const no = pop(f, at(scene, 0, 0.91), 30);
  const t2 = at(scene, 1, 0);
  const l1o = 1 - F(f, t2, 10);
  const gap = F(f, at(scene, 0, 0.92), 10) * l1o;
  const title = F(f, t2 + 4, 14);
  return (
    <>
      <Stage>
        <TagIcon p={[BX + 60, 290]} s={1.2} />
        <Dash y={400} x0={BX - 30} x1={BX + 270} />
        <Lbl p={[BX + 345, 400]} text="start" color={C.muted} size={40} />
        <rect x={BX} y={400} width={120} height={400} rx={8} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 9" opacity={ghost * l1o} />
        <Bar x={BX} w={120} segs={[{ h: 400 - 16 * lift, fill: VIO }, { h: 80 * up * (1 - lift), fill: GRN }]} />
        {/* amber 20 % of the NEW bar (96 px) lifts off the top */}
        {lift < 1 && <rect x={BX} y={320 - 90 * lift} width={120} height={96} rx={8} fill={AMB} opacity={up > 0.99 ? Math.min(1, F(f, at(scene, 0, 0.45), 6)) * (1 - lift) : 0} />}
        {/* the 16 px gap */}
        <rect x={BX - 12} y={400} width={144} height={16} fill={C.red} opacity={gap} style={{ filter: `drop-shadow(0 0 ${14 * gap}px ${C.red})` }} />
        <Lbl p={[BX + 60, 372]} text="?" color={C.red} size={64} o={ghost * l1o} />
        <Stamp p={[BX + 360, 660]} text="NO" o={no * l1o} />
      </Stage>
      <Pillbox cx={BX + 330 + 70} y={250} start={at(scene, 0, 0.12)} out={t2} bg={GRN} color="#fff" size={60}>+20%</Pillbox>
      <Pillbox cx={BX + 330 + 70} y={470} start={at(scene, 0, 0.5)} out={t2} bg={AMB} color="#fff" size={60}>−20%</Pillbox>
      <div style={{ opacity: title }}>
        <Say x={620} y={230} start={t2 + 4} w={1200} size={104} weight={900}>
          <span style={{ color: VIO }}>Percent</span> &amp; Percent Change
        </Say>
      </div>
      <Tag x={620} y={520} start={at(scene, 1, 0.45)} color={GRN} size={48}>What it says</Tag>
      <Tag x={620} y={620} start={at(scene, 1, 0.62)} color={VIO} size={48}>Why it&apos;s true</Tag>
      <Tag x={620} y={720} start={at(scene, 1, 0.8)} color={AMB} size={48}>3 examples</Tag>
    </>
  );
};

// =====================================================================================
// per100
// =====================================================================================
const BandLines: React.FC<{ g: Geo; rows: number[]; o: number }> = ({ g, rows, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {rows.map((r) => (
        <line key={r} x1={gx(g, 0) - 6} x2={gx(g, 9) + g.cell + 6} y1={gy(g, r) + g.cell + (g.pitch - g.cell) / 2} y2={gy(g, r) + g.cell + (g.pitch - g.cell) / 2} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  );

const Per100: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const t0 = at(scene, 0, 0.45);
  const rowPop = (r: number) => F(f, t0 + r * 3, 10);
  const shade = (r: number) => (r < 2 ? F(f, at(scene, 1, 0.42) + r * 16, 10) : 0);
  const band = F(f, at(scene, 2, 0.4), 12);
  const cx = gx(g, 4) + 0.5 * g.pitch + 20;
  const n = f < at(scene, 1, 0.3) ? '100 squares' : f < at(scene, 1, 0.8) ? '20 out of 100' : '20%';
  const chipBg = f < at(scene, 1, 0.3) ? C.card : VIO;
  const chipFg = f < at(scene, 1, 0.3) ? C.ink : '#fff';
  return (
    <>
      <Stage>
        <Cells g={g} rows={10} f={(c, r): CellStyle => ({ fill: mix(PALE, SHADE, shade(r)), o: rowPop(r), dy: (1 - rowPop(r)) * -26 })} />
        <Box g={g} c0={0} c1={9} r0={0} r1={9} color={VIO} w={7} o={F(f, t0 + 20, 14)} />
        <BandLines g={g} rows={[2, 4, 6, 8]} o={band} />
      </Stage>
      <Pillbox cx={cx} y={topOf(g, 10) - 98} start={at(scene, 0, 0.55)} bg={chipBg} color={chipFg} size={50}>{n}</Pillbox>
      <Tag x={PX} y={170} start={at(scene, 0, 0.15)} color={VIO} size={56}>percent = per 100</Tag>
      <Eq x={PX} y={330} start={at(scene, 2, 0.1)} tex={`20\\% = \\dfrac{20}{100} = ${tO('\\dfrac{1}{5}')}`} size={84} />
      <Tag x={PX} y={640} start={at(scene, 2, 0.55)} color={VIO} size={52}>one fifth of the whole</Tag>
      <svg width={80} height={80} style={{ position: 'absolute', left: gx(g, 9) + 70, top: gy(g, 1) + 4, opacity: band }}>
        <Arrow a={[70, 40]} b={[8, 40]} color={VIO} />
      </svg>
    </>
  );
};

// =====================================================================================
// formula
// =====================================================================================
const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const toks: Tok[] = [
    { tex: 'p\\%', show: F(f, at(scene, 0, 0.3), 10) },
    { tex: '\\text{ of }', show: F(f, at(scene, 0, 0.38), 10) },
    { tex: tO('\\text{whole}'), show: F(f, at(scene, 0, 0.45), 10) },
    { tex: '=', show: F(f, at(scene, 0, 0.55), 10) },
    { tex: '\\dfrac{p}{100}', show: F(f, at(scene, 0, 0.62), 10) },
    { tex: '\\times', show: F(f, at(scene, 0, 0.8), 10) },
    { tex: tO('\\text{whole}'), show: F(f, at(scene, 0, 0.86), 10) },
  ];
  const tagsIn = (r: number) => (r < 2 ? 1 - F(f, at(scene, 3, 0.1) + r * 6, 22) * 0 : 1);
    const shadeOn = (r: number) => (r < 2 ? 1 : 0);
  void tagsIn;
  return (
    <>
      <Stage>
        <Cells g={g} rows={10} f={(c, r): CellStyle => ({ fill: shadeOn(r) ? SHADE : PALE })} />
        <Box g={g} c0={0} c1={9} r0={0} r1={9} color={VIO} w={7} />
      </Stage>
      <TokRow x={250} y={115} toks={toks} size={74} />
      <Eq x={PX} y={330} start={at(scene, 1, 0.3)} tex={`20\\% \\text{ of } 50 = \\dfrac{20}{100} \\times 50 = 10`} size={58} />
      {/* each row of ten is worth 5 */}
      {Array.from({ length: 10 }, (_, r) => {
        const y0 = gy(g, r) + 2;
        const st = at(scene, 2, 0.5) + r * 3;
        const two = r < 2;
        const o = F(f, st, 8);
        const hl = two ? win(f, at(scene, 3, 0.05), at(scene, 4, 0.0)) : 0;
        const x = gx(g, 9) + 70;
        const yy = y0;
        return (
          <div key={r} style={{ position: 'absolute', left: x, top: yy - 2, fontSize: 40, fontWeight: 900, color: hl > 0.5 ? '#fff' : VIO, background: hl > 0 ? `rgba(123,97,255,${0.9 * hl})` : undefined, borderRadius: 12, padding: '0 8px', margin: '0 -8px', opacity: o, lineHeight: '44px' }}>
            = 5
          </div>
        );
      })}
      <Tag x={PX} y={470} start={at(scene, 2, 0.15)} color={VIO} size={52}>whole = 50</Tag>
      <Eq x={PX} y={570} start={at(scene, 3, 0.55)} tex={`5 + 5 = 10`} size={68} />
      <Mk x={PX + 400} y={585} ok start={at(scene, 3, 0.85)} />
      <OfWhat start={at(scene, 4, 0.55)} />
    </>
  );
};

// =====================================================================================
// proof-up
// =====================================================================================
const ProofUp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const sweep = (c: number, r: number) => F(f, at(scene, 0, 0.25) + (r * 10 + c) * 0.25, 8);
  const g10 = F(f, at(scene, 1, 0.55), 16);
  const g11 = F(f, at(scene, 1, 0.75), 16);
  const rows = g11 > 0.5 ? 12 : 10;
  const big = F(f, at(scene, 2, 0.25), 12);
  const cellF = (c: number, r: number): CellStyle => {
    if (r < 10) return { fill: mix(PALE, WHOLE, sweep(c, r)), o: 1 };
    const p = r === 10 ? g10 : g11;
    return p > 0 ? { fill: GRN, o: p, dy: -(1 - p) * 90 } : null;
  };
  const price = f < at(scene, 1, 0.9) ? '$100' : '$120';
  const cx = gx(g, 4) + 44;
  const brace: [number, number][] = [[gx(g, 9) + g.cell + 18, gy(g, 0) + g.cell], [gx(g, 9) + g.cell + 18, gy(g, 11)]];
  return (
    <>
      <Stage>
        <Cells g={g} rows={12} f={cellF} />
        <Box g={g} c0={0} c1={9} r0={0} r1={9} color={VIO} w={7} />
        <Box g={g} c0={0} c1={9} r0={10} r1={11} color={GRN} w={7} o={g11} />
        <Brace a={brace[0]} b={brace[1]} color={C.ink} side={1} o={big} />
      </Stage>
      <Pillbox cx={cx} y={topOf(g, 12) - 84} start={0} bg={VIO} color="#fff" size={52}>{price}</Pillbox>
      <Say x={PX} y={160} start={0} w={480} size={44} weight={800} color={C.muted}>1 square = $1</Say>
      <Eq x={PX} y={260} start={at(scene, 1, 0.3)} tex={`${tU('20\\%')} \\text{ of } ${tO('100')} = ${tU('20')}`} size={62} />
      <Eq x={PX} y={400} start={at(scene, 2, 0.3)} tex={`${tO('100\\%')} + ${tU('20\\%')} = 120\\%`} size={62} />
      <Mult x={PX} y={500} start={at(scene, 3, 0.4)} tex="\times \dfrac{120}{100} = \times 1.2" kind="up" size={56} />
      <Eq x={PX} y={672} start={at(scene, 4, 0.2)} tex={`\\text{up } p\\% \\;\\Rightarrow\\; \\times\\left(${tU('1+\\dfrac{p}{100}')}\\right)`} size={56} />
      <OfWhat start={0} />
    </>
  );
};

// =====================================================================================
// proof-down
// =====================================================================================
const ProofDown: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const glow = F(f, at(scene, 0, 0.5), 10) * (1 - F(f, at(scene, 1, 0.0), 10));
  const divs = F(f, at(scene, 1, 0.3), 12);
  const strip = F(f, at(scene, 1, 0.7), 12);
  const hatch = (c: number) => F(f, at(scene, 2, 0.28) + (c - 8) * 0.22 * 30, 10);
  const slide = F(f, at(scene, 3, 0.15), 34);
  const SLD = 144;
  const stripO = 1 - 0.65 * slide;
  const cellF = (c: number, r: number): CellStyle => {
    const fill = r >= 10 ? GRN : WHOLE;
    if (c >= 8) return { fill, dx: SLD * slide, o: stripO, hatch: c >= 8 ? hatch(c) : 0 };
    return { fill };
  };
  const price = f < at(scene, 3, 0.55) ? '$120' : '$96';
  const cx = gx(g, 4) + 44;
  const w80 = F(f, at(scene, 4, 0.2), 12);
  const topY = gy(g, 11);
  const P: [number, number] = [1470, 190];
  const toBlock = F(f, at(scene, 0, 0.3), 14) * (1 - F(f, at(scene, 1, 0.0), 10));
  return (
    <>
      <Stage>
        <Cells g={g} rows={12} f={cellF} />
        <Box g={g} c0={0} c1={9} r0={0} r1={9} color={VIO} w={7} o={1 - slide * 1} />
        <Box g={g} c0={0} c1={7} r0={0} r1={9} color={VIO} w={7} o={slide} />
        <Box g={g} c0={0} c1={7} r0={10} r1={11} color={GRN} w={7} o={1} />
        <Box g={g} c0={0} c1={9} r0={0} r1={11} color="#fff" w={14} o={glow * 0.9} pad={9} />
        {/* column dividers */}
        {divs > 0 && Array.from({ length: 9 }, (_, i) => {
          const x = gx(g, i + 1) - (g.pitch - g.cell) / 2;
          const dxx = i + 1 >= 8 ? SLD * slide : 0;
          return <line key={i} x1={x + dxx} x2={x + dxx} y1={gy(g, 11) - 4} y2={gy(g, 0) + g.cell + 4} stroke={C.ink} strokeWidth={4} opacity={divs * 0.55 * (i + 1 >= 8 ? stripO : 1)} />;
        })}
        <Box g={g} c0={8} c1={9} r0={0} r1={11} color={AMB} w={9} o={strip * stripO} dx={SLD * slide} />
        <Arrow a={[P[0] - 10, P[1] + 50]} b={[gx(g, 9) + g.cell + 20, gy(g, 10)]} color={VIO} o={toBlock} />
        <Brace a={[gx(g, 0), topY - 16]} b={[gx(g, 7) + g.cell, topY - 16]} color={AMB} side={-1} o={w80} />
        <Lbl p={[gx(g, 3) + 20, topY - 56]} text="80%" color={AMB} size={54} o={w80} />
      </Stage>
      <Pillbox cx={cx + (slide > 0.5 ? 130 : 0)} y={topOf(g, 12) - 84} start={0} bg={f < at(scene, 3, 0.55) ? VIO : VIO} color="#fff" size={52}>{price}</Pillbox>
      <OfWhat start={0} pulseA={at(scene, 0, 0.1)} pulseB={at(scene, 0, 0.5)} />
      <Eq x={PX} y={290} start={at(scene, 0, 0.45)} out={at(scene, 1, 0.0)} tex={`\\text{of } ${tO('\\$120')}`} size={72} />
      <Eq x={PX} y={232} start={at(scene, 1, 0.5)} tex={`\\dfrac{1}{5} \\text{ of } 10 \\text{ columns} = ${tD('2 \\text{ columns}')}`} size={56} />
      <Eq x={PX} y={392} start={at(scene, 2, 0.6)} tex={`${tD('2')} \\times 12 = 24`} size={66} />
      <div style={{ position: 'absolute', left: PX + 500, top: 397, opacity: F(f, at(scene, 2, 0.78), 8) }}>
        <Tex tex="20" size={66} color={C.red} />
      </div>
      <Cx x={PX + 490} y={434} w={90} o={F(f, at(scene, 2, 0.82), 8)} />
      <Eq x={PX} y={466} start={at(scene, 3, 0.55)} tex={`12 \\times 8 = 96`} size={66} />
      <Mult x={PX} y={552} start={at(scene, 4, 0.5)} tex="\times \dfrac{80}{100} = \times 0.8" kind="dn" size={52} />
      <Eq x={PX} y={708} start={at(scene, 5, 0.25)} tex={`\\text{down } p\\% \\;\\Rightarrow\\; \\times\\left(${tD('1-\\dfrac{p}{100}')}\\right)`} size={50} />
    </>
  );
};

// =====================================================================================
// proof-tie
// =====================================================================================
const ProofTie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const SLD = 144;
  const z = 1 + 0.15 * (F(f, at(scene, 3, 0.05), 16) - F(f, at(scene, 3, 0.85), 16));
  const pl = pulse(f, at(scene, 3, 0.15), at(scene, 3, 0.8));
  const dashO = F(f, at(scene, 1, 0.3), 12);
  const L5 = F(f, at(scene, 4, 0.0), 10);
  const cellF = (c: number, r: number): CellStyle => {
    const fill = r >= 10 ? GRN : WHOLE;
    if (c >= 8) {
      const corner = r >= 10;
      const o = 0.35 + (corner ? 0.65 * pl : 0);
      return { fill, dx: SLD, o, hatch: 1, stroke: corner && pl > 0 ? C.red : undefined, sw: corner ? 5 * pl : 0 };
    }
    return { fill };
  };
  const tagO = F(f, at(scene, 2, 0.3), 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '700px 800px' }}>
        <Stage>
          <Cells g={g} rows={12} f={cellF} />
          <Box g={g} c0={0} c1={7} r0={0} r1={9} color={VIO} w={7} />
          <Box g={g} c0={0} c1={7} r0={10} r1={11} color={GRN} w={7} />
          <Box g={g} c0={0} c1={9} r0={0} r1={9} color={C.ink} w={6} dash="14 10" o={dashO} pad={9} />
          <Box g={g} c0={8} c1={9} r0={0} r1={11} color={AMB} w={9} o={0.35} dx={SLD} />
          <Lbl p={[gx(g, 8) + SLD + 44, gy(g, 5) + 20]} text="20" color={VIO} size={60} o={F(f, at(scene, 3, 0.45), 8) * (1 - F(f, at(scene, 3, 0.9), 8))} />
        </Stage>
        <Tag x={gx(g, 0) - 160} y={gy(g, 11) + 30} start={at(scene, 2, 0.25)} color={GRN} size={44}>+20</Tag>
        <Tag x={gx(g, 8) + SLD - 20} y={gy(g, 11) - 62} start={at(scene, 2, 0.6)} color={AMB} size={44}>−24</Tag>
      </div>
      <Pillbox cx={gx(g, 4) + 40} y={topOf(g, 12) - 84} start={0} bg={VIO} color="#fff" size={52}>$96</Pillbox>
      <Mult x={PX} y={215} start={at(scene, 0, 0.35)} tex={`${tU('1.2')} \\times ${tD('0.8')} = 0.96`} kind="res" />
      <Chime at={at(scene, 0, 0.95)} />
      <Eq x={PX} y={330} start={at(scene, 1, 0.3)} tex={`\\dfrac{96}{100} = 96\\%`} size={58} />
      <Tag x={PX + 400} y={355} start={at(scene, 1, 0.75)} color={C.red} size={60}>−4%</Tag>
      <div style={{ opacity: 1 - L5 }}>
        <Eq x={PX} y={480} start={at(scene, 3, 0.5)} tex={`4 = 20\\% \\text{ of } 20`} size={62} />
      </div>
      <Eq x={PX} y={480} start={at(scene, 4, 0.2)} out={at(scene, 5, 0.1)} tex={`${tU('20\\% \\text{ of } 100 = 20')}`} size={56} />
      <Eq x={PX} y={560} start={at(scene, 4, 0.45)} out={at(scene, 5, 0.1)} tex={`${tD('20\\% \\text{ of } 120 = 24')}`} size={56} />
      <Eq x={PX} y={650} start={at(scene, 4, 0.72)} out={at(scene, 5, 0.1)} tex={`${tU('20')} < ${tD('24')}`} size={70} />
      <Mult x={PX} y={540} start={at(scene, 5, 0.25)} tex={`\\times 1.2 \\;\\times\\; 0.8`} kind="res" size={58} />
      <Eq x={PX} y={660} start={at(scene, 5, 0.55)} tex={`${tR('+20\\% - 20\\% = 0')}`} size={52} />
      <Cx x={PX} y={710} w={470} o={F(f, at(scene, 5, 0.75), 10)} />
      <div style={{ opacity: tagO * 0 }} />
    </>
  );
};

// =====================================================================================
// Example 1: the jacket
// =====================================================================================
const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Bar x={260} segs={[{ h: 400 * F(f, 6, 22), fill: VIO }]} />
        <JacketIcon p={[330, 340]} o={F(f, at(scene, 0, 0.3))} />
      </Stage>
      <Pillbox cx={540} y={500} start={at(scene, 0, 0.5)} bg={VIO} color="#fff" size={56}>$80</Pillbox>
      <Tag x={PX} y={330} start={at(scene, 1, 0.3)} color={GRN} size={72}>+20%</Tag>
      <Tag x={PX} y={470} start={at(scene, 1, 0.58)} color={AMB} size={72}>−25%</Tag>
      <Say x={PX + 360} y={470} start={at(scene, 1, 0.9)} size={110} weight={900} color={C.muted} w={200}>?</Say>
    </>
  );
};

const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = F(f, at(scene, 1, 0.55), 24);
  const split = F(f, at(scene, 4, 0.1), 14);
  const lift = F(f, at(scene, 5, 0.25), 30);
  const rev = at(scene, 5, 0.6);
  const price = f < at(scene, 1, 0.9) ? '$80' : f < at(scene, 5, 0.25) ? '$96' : '$72';
  const done = f >= at(scene, 5, 0.65);
  const topY = BASE - (400 + 80 * grow - 120 * lift);
  // top quarter (amber): 120 px, covers 80 px of green + 40 px of violet
  const q = 120;
  return (
    <>
      <Stage>
        <Bar x={260} segs={[{ h: 400 - 40 * lift, fill: VIO }, { h: 80 * grow * (1 - lift), fill: GRN }]} />
        {split > 0 && (
          <g>
            {[1, 2, 3].map((i) => <line key={i} x1={250} x2={410} y1={BASE - 480 + q * i} y2={BASE - 480 + q * i} stroke={C.ink} strokeWidth={5} opacity={split} />)}
            <rect x={260} y={BASE - 480 - 90 * lift} width={140} height={q} rx={8} fill={AMB} opacity={0.82 * split * (1 - 0.7 * lift)} stroke={AMB} strokeWidth={6} />
          </g>
        )}
        {lift > 0.99 && <Dash y={BASE - 360} x0={240} x1={420} color={GRN} w={5} />}
        <JacketIcon p={[330, 250]} o={1} />
      </Stage>
      <Pillbox cx={540} y={topY - 70} start={0} bg={done ? C.green : VIO} color="#fff" size={56}>{price}</Pillbox>
      <Tag x={PX} y={150} start={at(scene, 0, 0.4)} color={VIO} size={48}>one change at a time</Tag>
      <Eq x={PX} y={250} start={at(scene, 1, 0.3)} tex={`${tU('20\\%')} \\text{ of } 80 = 16`} size={58} />
      <Eq x={PX} y={330} start={at(scene, 1, 0.65)} tex={`80 + 16 = 96`} size={58} />
      <Eq x={PX} y={420} start={at(scene, 2, 0.4)} tex={`80 \\times ${tU('1.2')} = 96`} size={58} />
      <Eq x={PX} y={510} start={at(scene, 3, 0.45)} tex={`${tD('25\\%')} \\text{ of } \\mathbf{96}`} size={58} />
      <Eq x={PX} y={595} start={at(scene, 4, 0.5)} tex={`\\tfrac{1}{4} \\text{ of } 96 = 24`} size={58} />
      <Eq x={PX} y={685} start={rev} tex={`96 - 24 = 72`} size={64} color={C.green} />
      <Chime at={at(scene, 5, 0.95)} />
      {done && <Confetti x={1350} y={620} start={rev} seed={21} />}
    </>
  );
};

// =====================================================================================
// Example 2: boiling soup
// =====================================================================================
const GP: Geo = { ox: 200, oy: 800, cell: 52, pitch: 56 };
const Pot: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <path d="M168 500 L168 760 Q168 820 228 820 L732 820 Q792 820 792 760 L792 500" fill="#fff" fillOpacity={0.55} stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
const Steam: React.FC<{ f: number; o: number }> = ({ f, o }) =>
  o <= 0 ? null : (
    <g opacity={o} fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round">
      {[300, 480, 660].map((x, i) => (
        <path key={i} d={`M${x} 480 q-22 -26 0 -52 q22 -26 0 -52`} transform={`translate(0 ${-8 * Math.sin((f + i * 20) / 10)})`} />
      ))}
    </g>
  );

const CH2 = ['3', '6', '20', '30', '45'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));
const potCells = (c: number, r: number): CellStyle => (r < 5 ? { fill: r === 0 && c < 2 ? BROWN : WATER } : null);

const QCard: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 130, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX - 40, top: y, width: 920, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 46, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const T = (s: string) => <Tex tex={s} size={46} />;

const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Steam f={f} o={0.5} />
        <Pot />
        <Cells g={GP} cols={10} rows={5} f={(c, r) => potCells(c, r)} />
      </Stage>
      <Pillbox cx={300} y={330} start={at(scene, 0, 0.4)} bg={C.card} size={44}>50 cups</Pillbox>
      <Pillbox cx={560} y={330} start={at(scene, 0, 0.8)} bg={WATER} color="#fff" size={44}>96% water</Pillbox>
      <QCard>
        A pot holds <Mark on={at(scene, 0, 0.35)}>{T('50')} cups of soup</Mark>. <Mark on={at(scene, 0, 0.75)}>{T('96\\%')} of it is water</Mark>. Some water boils away, and now <Mark on={at(scene, 1, 0.25)}>{T('90\\%')} of the soup is water</Mark>. <Mark on={at(scene, 1, 0.65)}>How many cups of water boiled away?</Mark>
      </QCard>
      <Chips x={PX - 60} y={560} items={chips2((i) => at(scene, 2, 0.2 + i * 0.12))} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Steam f={0} o={0.5} />
      <Pot />
      <Cells g={GP} cols={10} rows={5} f={(c, r) => potCells(c, r)} />
    </Stage>
    <Pillbox cx={300} y={330} start={0} bg={C.card} size={44}>50 cups</Pillbox>
    <Pillbox cx={560} y={330} start={0} bg={WATER} color="#fff" size={44}>96% water</Pillbox>
    <Say x={PX - 60} y={150} start={0} size={52} weight={900} w={900}>How many cups of water boiled away?</Say>
    <Chips x={PX - 60} y={300} items={chips2(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1400} y={650} tick={TICK} />
  </>
);

const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shimmer = win(f, at(scene, 0, 0.5), at(scene, 1, 0.0));
  const sh = 0.75 + 0.25 * Math.sin(f / 4);
  const out48 = F(f, at(scene, 1, 0.6), 12);
  const out2 = F(f, at(scene, 2, 0.55), 12);
  const lockO = F(f, at(scene, 0, 0.55), 10) * (1 - F(f, at(scene, 3, 0.0), 8));
  const bar = F(f, at(scene, 3, 0.1), 14);
  const barOut = 1 - F(f, at(scene, 5, 0.0), 10);
  const dotted = F(f, at(scene, 3, 0.5), 12) * (1 - F(f, at(scene, 4, 0.5), 8));
  const boil0 = at(scene, 4, 0.55);
  const boilP = (r: number) => F(f, boil0 + (4 - r) * 12, 30);
  const gone = (r: number) => (r >= 2 ? boilP(r) : 0);
  const ghosts = F(f, at(scene, 5, 0.1), 14);
  const cellF = (c: number, r: number): CellStyle => {
    if (r === 0 && c < 2) return { fill: BROWN };
    const p = gone(r);
    const dim = shimmer > 0 ? 1 - 0.3 * shimmer * (1 - sh) : 1;
    return { fill: WATER, o: (1 - p) * dim, dy: -90 * p, stroke: out48 > 0 && p === 0 ? '#0a3d99' : undefined, sw: out48 > 0 ? 3 * out48 : 0 };
  };
  const ghostF = (c: number, r: number): CellStyle => (r >= 2 && ghosts > 0 ? { fill: WATER, o: 0.22 * ghosts, dy: -170 } : null);
  const bx = 1000;
  const answer = at(scene, 5, 0.8);
  const mini = win(f, at(scene, 1, 0.1), at(scene, 2, 0.0));
  const X = (c: number) => gx(GP, c);
  const old = win(f, at(scene, 9, 0.35), at(scene, 10, 0.3));
  return (
    <>
      <Stage>
        <Steam f={f} o={0.7 * boilP(4) * (1 - ghosts)} />
        <Pot />
        <Cells g={GP} cols={10} rows={5} f={cellF} />
        <Cells g={GP} cols={10} rows={5} f={ghostF} />
        {out2 > 0 && <Box g={GP} c0={0} c1={1} r0={0} r1={0} color="#fff" w={5} o={out2} pad={3} />}
        {out48 > 0 && <Box g={GP} c0={0} c1={9} r0={0} r1={4} color="#0a3d99" w={6} dash="12 8" o={out48 * (1 - out2)} />}
        {old > 0 && <Box g={GP} c0={0} c1={9} r0={0} r1={4} color={C.red} w={7} dash="14 10" o={old} pad={8} />}
        {old > 0 && <g opacity={old} stroke={C.red} strokeWidth={12} strokeLinecap="round"><line x1={420} y1={560} x2={540} y2={680} /><line x1={540} y1={560} x2={420} y2={680} /></g>}
        {lockO > 0 && [0, 1].map((c) => <Lock key={c} p={[X(c) + 26, gy(GP, 0) + 26]} o={lockO} s={1.4} />)}
        {bar > 0 && Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={bx + i * 60 * bar} y={475} width={56 * bar} height={60} rx={8} fill={i === 0 ? BROWN : WATER} opacity={bar * barOut} />
        ))}
        {dotted > 0 && <path d={`M${bx + 28} 475 L${bx + 28} 440 L120 440 L120 774 L200 774`} fill="none" stroke={BROWN} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" opacity={dotted} />}
        {ghosts > 0 && <Brace a={[X(9) + 52 + 20, gy(GP, 2) - 170 + 52]} b={[X(9) + 52 + 20, gy(GP, 4) - 170]} color={C.ink} side={1} o={ghosts} />}
      </Stage>
      <Pillbox cx={300} y={330} start={0} out={at(scene, 0, 0.0)} bg={C.card} size={44}>50 cups</Pillbox>
      <Pillbox cx={470} y={600} start={at(scene, 4, 0.9)} bg={C.card} size={44}>20 cups</Pillbox>
      <Tag x={PX} y={135} start={at(scene, 0, 0.2)} out={at(scene, 1, 0.0)} color={VIO} size={46}>find the part that does NOT change</Tag>
      <div style={{ position: 'absolute', left: PX, top: 118, opacity: mini, background: C.card, borderRadius: 24, padding: '4px 24px', boxShadow: `0 0 0 5px ${GRN}` }}>
        <Tex tex={`p\\% \\text{ of } ${tO('\\text{whole}')} = \\dfrac{p}{100} \\times ${tO('\\text{whole}')}`} size={42} />
      </div>
      <Eq x={PX} y={240} start={at(scene, 1, 0.35)} tex={`96\\% \\text{ of } 50 = \\dfrac{96}{100} \\times 50 = 48`} size={52} />
      <Pillbox cx={620} y={360} start={at(scene, 1, 0.7)} out={at(scene, 3, 0.0)} bg={WATER} color="#fff" size={40}>48 water</Pillbox>
      <Pillbox cx={330} y={360} start={at(scene, 2, 0.6)} out={at(scene, 3, 0.0)} bg={BROWN} color="#fff" size={40}>2 not water</Pillbox>
      <Eq x={PX} y={375} start={at(scene, 2, 0.35)} tex={`50 - 48 = 2`} size={54} />
      <Pillbox cx={bx + 110} y={545} start={at(scene, 3, 0.55)} out={at(scene, 4, 0.12)} bg={BROWN} color="#fff" size={38}>10% = 2 cups</Pillbox>
      <Pillbox cx={bx + 400} y={545} start={at(scene, 3, 0.35)} out={at(scene, 4, 0.12)} bg={WATER} color="#fff" size={38}>90%</Pillbox>
      <Eq x={PX} y={578} start={at(scene, 4, 0.2)} out={at(scene, 10, 0.25)} tex={`\\text{soup} = 10 \\times 2 = 20`} size={50} />
      <Eq x={PX} y={648} start={at(scene, 5, 0.15)} out={at(scene, 10, 0.25)} tex={`50 - 20 = 30`} size={50} />
      <Chips
        x={PX - 60}
        y={725}
        items={chips2(() => -20, [{ dim: at(scene, 9, 0.5) }, { dim: at(scene, 7, 0.4) }, { dim: at(scene, 6, 0.4) }, { right: answer }, { dim: at(scene, 8, 0.4) }])}
        tags={{
          2: { text: 'soup left', start: at(scene, 6, 0.3), out: at(scene, 7, 0.25) },
          1: { text: '96 − 90 = 6', start: at(scene, 7, 0.3), out: at(scene, 8, 0.25) },
          0: { text: '6% of 50 = 3', start: at(scene, 8, 0.3), out: at(scene, 9, 0.25) },
          4: { text: '90% of 50 = 45', start: at(scene, 9, 0.3), out: at(scene, 10, 0.25) },
        }}
      />
      <Chime at={at(scene, 5, 0.97)} />
      {f >= answer && <Confetti x={1500} y={700} start={answer} seed={23} />}
      <Tag x={PX} y={620} start={at(scene, 10, 0.3)} color={VIO} size={44}>whole changes? find what stays</Tag>
    </>
  );
};

// =====================================================================================
// Example 3: up x, down 2x
// =====================================================================================
const CH3 = ['4', '6', '10', '12', '20'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex3: SceneComponent = ({ scene }) => (
  <>
    <Tag x={200} y={220} start={at(scene, 0, 0.35)} color={GRN} size={96}>+x%</Tag>
    <Tag x={200} y={400} start={at(scene, 0, 0.75)} color={AMB} size={96}>−2x%</Tag>
    <Say x={200} y={560} start={at(scene, 0, 0.9)} size={48} weight={800} color={C.muted} w={800}>of the NEW price</Say>
    <Eq x={PX} y={290} start={at(scene, 1, 0.3)} tex={`\\text{final} = 88\\% \\text{ of } ${tO('\\text{start}')}`} size={76} />
    <Chips x={PX - 60} y={560} items={chips3((i) => at(scene, 2, 0.2 + i * 0.12))} />
  </>
);

const Try3: SceneComponent = ({ scene }) => (
  <>
    <Tag x={200} y={220} start={0} color={GRN} size={80}>+x%</Tag>
    <Tag x={200} y={380} start={0} color={AMB} size={80}>−2x%</Tag>
    <Eq x={200} y={540} start={0} tex={`\\text{final} = 88\\% \\text{ of } ${tO('\\text{start}')}`} size={64} />
    <Say x={PX - 60} y={150} start={0} size={56} weight={900} w={900}>What is x?</Say>
    <Chips x={PX - 60} y={260} items={chips3(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1400} y={610} tick={TICK} />
  </>
);

const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = F(f, at(scene, 2, 0.45), 18); // +10 → 40 px
  const piece = F(f, at(scene, 3, 0.45), 14);
  const lift = F(f, at(scene, 4, 0.1), 28);
  const rev = at(scene, 4, 0.65);
  const bar = F(f, at(scene, 0, 0.1), 20);
  const target = F(f, at(scene, 0, 0.7), 12);
  const price = f < at(scene, 2, 0.45) ? '$100' : f < at(scene, 2, 0.9) ? '$110' : f < at(scene, 4, 0.1) ? '$110' : '$88';
  const topH = 400 + 40 * g1 - 88 * lift;
  const done = f >= rev;
  return (
    <>
      <Stage>
        <Bar x={260} segs={[{ h: 400 * bar - 48 * lift, fill: VIO }, { h: 40 * g1 * (1 - lift), fill: GRN }]} />
        {piece > 0 && lift < 1 && <rect x={260} y={BASE - 440 - 80 * lift} width={140} height={88} rx={8} fill={AMB} opacity={0.82 * piece * (1 - 0.7 * lift)} stroke={AMB} strokeWidth={6} />}
        <Dash y={BASE - 352} x0={230} x1={560} color={f >= rev ? C.green : C.muted} o={target} />
        <Lbl p={[610, BASE - 352]} text="$88" color={C.muted} size={46} o={target} />
      </Stage>
      <Pillbox cx={330} y={BASE - topH - 80} start={0} bg={done ? C.green : VIO} color="#fff" size={52}>{price}</Pillbox>
      <Chips x={PX - 60} y={150} items={chips3(() => -20, [{ dim: at(scene, 1, 0.4) }, { dim: at(scene, 1, 0.4) }, { right: rev }, { dim: at(scene, 1, 0.4) }, { dim: at(scene, 1, 0.4) }].map((c, i) => (i === 2 ? { right: rev } : c)))} tags={{ 2: { text: 'try 10', start: at(scene, 1, 0.5) } }} />
      <Eq x={PX} y={290} start={at(scene, 2, 0.3)} tex={`${tU('10\\%')} \\text{ of } 100 = 10`} size={58} />
      <Eq x={PX} y={380} start={at(scene, 3, 0.3)} tex={`${tD('20\\%')} \\text{ of } \\mathbf{110} = 22`} size={58} />
      <Eq x={PX} y={470} start={at(scene, 4, 0.2)} tex={`110 - 22 = 88`} size={60} />
      <Eq x={PX} y={570} start={at(scene, 5, 0.3)} tex={`${tU('1.1')} \\times ${tD('0.8')} = 0.88`} size={58} />
      <Chime at={at(scene, 4, 0.95)} />
      {done && <Confetti x={1500} y={300} start={rev} seed={25} />}
    </>
  );
};

const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = F(f, at(scene, 0, 0.25), 16);
  const piece = F(f, at(scene, 0, 0.5), 12);
  const lift = F(f, at(scene, 0, 0.62), 20);
  const price = f < at(scene, 0, 0.25) ? '$100' : f < at(scene, 0, 0.8) ? '$120' : '$72';
  const topH = 400 + 80 * up - 192 * lift;
  return (
    <>
      <Stage>
        <Bar x={260} segs={[{ h: 400 - 112 * lift, fill: VIO }, { h: 80 * up * (1 - lift), fill: GRN }]} />
        {piece > 0 && lift < 1 && <rect x={260} y={BASE - 480 - 60 * lift} width={140} height={192} rx={8} fill={AMB} opacity={0.82 * piece * (1 - 0.7 * lift)} stroke={AMB} strokeWidth={6} />}
        <Dash y={BASE - 352} x0={230} x1={560} />
        <Lbl p={[610, BASE - 352]} text="$88" color={C.muted} size={46} />
      </Stage>
      <Pillbox cx={330} y={BASE - topH - 80} start={0} bg={f >= at(scene, 0, 0.8) ? C.red : VIO} color="#fff" size={52}>{price}</Pillbox>
      <Chips
        x={PX - 60}
        y={150}
        items={chips3(() => -20, [{ wrong: at(scene, 1, 0.3) }, { wrong: at(scene, 1, 0.45) }, { right: -20 }, { wrong: at(scene, 1, 0.6) }, { wrong: at(scene, 0, 0.9) }])}
        tags={{
          4: { text: '72', start: at(scene, 0, 0.92), text2: '= 2x', start2: at(scene, 6, 0.35) },
          3: { text: '$85.12', start: at(scene, 1, 0.55), text2: 'x ≠ 12', start2: at(scene, 3, 0.75) },
          0: { text: '$95.68', start: at(scene, 1, 0.4), text2: 'x ≠ 4', start2: at(scene, 4, 0.85) },
          1: { text: '$93.28', start: at(scene, 1, 0.5), text2: 'x ≠ 6', start2: at(scene, 5, 0.85) },
        }}
      />
      <Eq x={PX} y={290} start={at(scene, 0, 0.45)} tex={`${tD('40\\%')} \\text{ of } 120 = 48`} size={56} />
      <Eq x={PX} y={380} start={at(scene, 2, 0.35)} tex={`${tR('+x\\% - 2x\\% = -x\\%')}`} size={56} />
      <Cx x={PX} y={420} w={560} o={F(f, at(scene, 2, 0.8), 10)} />
      <Eq x={PX} y={470} start={at(scene, 3, 0.5)} tex={`100 - 88 = 12`} size={56} />
      <Eq x={PX} y={560} start={at(scene, 4, 0.4)} tex={`${tR('x + 2x = 12 \\Rightarrow x = 4')}`} size={54} />
      <Cx x={PX} y={600} w={620} o={F(f, at(scene, 4, 0.8), 10)} />
      <Eq x={PX} y={650} start={at(scene, 5, 0.4)} tex={`${tR('2x = 12 \\Rightarrow x = 6')}`} size={54} />
      <Cx x={PX} y={690} w={520} o={F(f, at(scene, 5, 0.8), 10)} />
      <Tag x={PX} y={750} start={at(scene, 6, 0.5)} color={AMB} size={44}>20 = 2x, not x</Tag>
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================
const MINI: Geo = { ox: 230, oy: 780, cell: 31, pitch: 34 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const miniO = (1 - F(f, at(scene, 2, 0.0), 10)) * F(f, at(scene, 0, 0.3));
  const dots = F(f, at(scene, 2, 0.5), 40);
  const dotsB = F(f, at(scene, 2, 0.8), 20);
  const SLD = 3 * MINI.pitch;
  const miniF = (c: number, r: number): CellStyle => {
    const fill = r >= 10 ? GRN : WHOLE;
    return c >= 8 ? { fill, dx: SLD, o: 0.35 } : { fill };
  };
  const l1o = 1 - F(f, at(scene, 2, 0.0), 10);
  const l4o = 1 - F(f, at(scene, 6, 0.0), 10);
  return (
    <>
      <div style={{ opacity: miniO }}>
        <Stage>
          <Cells g={MINI} rows={12} f={miniF} />
          <Box g={MINI} c0={0} c1={9} r0={0} r1={9} color={C.ink} w={4} dash="10 8" pad={6} />
        </Stage>
      </div>
      <Tag x={PX} y={170} start={at(scene, 0, 0.3)} out={at(scene, 2, 0.0)} color={C.red} size={46}>Trap 1: adding percents</Tag>
      <Eq x={PX} y={260} start={at(scene, 0, 0.55)} out={at(scene, 2, 0.0)} tex={`${tR('+20\\% - 20\\% \\ne 0')}`} size={72} />
      <Eq x={PX} y={400} start={at(scene, 1, 0.4)} out={at(scene, 2, 0.0)} tex={`${tR('+20\\% - 25\\% = -5\\% \\Rightarrow \\$76')}`} size={56} />
      <Cx x={PX + 690} y={443} w={130} o={F(f, at(scene, 1, 0.7), 10) * l1o} />
      <Eq x={PX} y={490} start={at(scene, 1, 0.85)} out={at(scene, 2, 0.0)} tex={`\\$72`} size={72} color={C.green} />
      <div style={{ opacity: l1o }}><Mk x={PX + 190} y={510} ok start={at(scene, 1, 0.9)} /></div>
      <Tag x={PX} y={170} start={at(scene, 2, 0.1)} out={at(scene, 6, 0.0)} color={C.red} size={46}>Trap 2: the wrong whole</Tag>
      <Stage>
        <DotRow x={220} y={330} n={40} color={VIO} per={10} gap={30} shown={Math.round(40 * dots)} o={F(f, at(scene, 2, 0.4), 6) * l4o} />
        <DotRow x={600} y={330} n={50} color={VIO} per={10} gap={30} shown={dotsB > 0 ? 50 : 0} o={dotsB * l4o} />
      </Stage>
      <Say x={220} y={470} start={at(scene, 2, 0.6)} out={at(scene, 6, 0.0)} size={44} color={C.muted} w={300}>40 members</Say>
      <Say x={600} y={470} start={at(scene, 2, 0.9)} out={at(scene, 6, 0.0)} size={44} color={C.muted} w={300}>50 members</Say>
      <Eq x={PX} y={270} start={at(scene, 3, 0.5)} out={at(scene, 6, 0.0)} tex={`\\dfrac{10}{${tO('40')}} = 25\\%`} size={60} />
      <Eq x={PX} y={455} start={at(scene, 4, 0.35)} out={at(scene, 6, 0.0)} tex={`\\dfrac{10}{${tO('50')}} = 20\\%`} size={60} />
      <Tag x={PX} y={650} start={at(scene, 5, 0.35)} out={at(scene, 6, 0.0)} color={VIO} size={46}>% of the amount right BEFORE</Tag>
      <Tag x={PX} y={170} start={at(scene, 6, 0.1)} color={C.red} size={46}>Trap 3: off means pay the rest</Tag>
      <Eq x={PX} y={290} start={at(scene, 6, 0.4)} tex={`25\\% \\text{ off} \\Rightarrow \\text{pay } 75\\%`} size={64} color={C.green} />
      <Mk x={PX + 760} y={305} ok start={at(scene, 6, 0.55)} />
      <Eq x={PX} y={400} start={at(scene, 6, 0.7)} tex={`${tR('\\text{pay } 25\\%')}`} size={64} />
      <Mk x={PX + 410} y={415} ok={false} start={at(scene, 6, 0.85)} />
      <div style={{ opacity: l4o * 0 }} />
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 280;
  return (
    <>
      <Eq x={L} y={150} start={at(scene, 0, 0.5)} tex={`${tU('+20\\%')},\\ ${tD('-20\\%')} \\Rightarrow 96`} size={62} />
      <Eq x={L} y={245} start={at(scene, 0, 0.75)} tex={`${tD('-20\\%')},\\ ${tU('+20\\%')} \\Rightarrow 96`} size={62} />
      <div style={{ position: 'absolute', left: L - 110, top: 160, opacity: F(f, at(scene, 0, 0.7), 10) }}>
        <Tex tex="\updownarrow" size={90} color={VIO} />
      </div>
      <div style={{ position: 'absolute', left: L, top: 345, ...fadeUp(f, at(scene, 1, 0.3)), background: C.card, borderRadius: 26, padding: '8px 36px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <Tex tex={`+p\\%,\\ -p\\% \\Rightarrow \\text{lose } \\dfrac{p^2}{100}\\%`} size={58} />
      </div>
      <Eq x={L} y={540} start={at(scene, 2, 0.3)} tex={`10 \\to 1\\%`} size={60} />
      <Eq x={L + 420} y={540} start={at(scene, 2, 0.55)} tex={`20 \\to 4\\%`} size={60} />
      <Eq x={L + 840} y={540} start={at(scene, 2, 0.8)} tex={`50 \\to 25\\%`} size={60} />
      <Eq x={L} y={635} start={at(scene, 3, 0.4)} tex={`x\\% \\text{ of } y = y\\% \\text{ of } x`} size={66} />
      <Eq x={L} y={735} start={at(scene, 4, 0.1)} tex={`\\color{#8a91a0}{8\\% \\text{ of } 50}`} size={60} />
      <Eq x={L + 400} y={735} start={at(scene, 4, 0.5)} tex={`= 50\\% \\text{ of } 8 = 4`} size={60} color={C.green} />
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const SG: Geo = { ox: 120, oy: 720, cell: 24, pitch: 26 };
const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SLD = 3 * SG.pitch;
  const cellF = (c: number, r: number): CellStyle => {
    const fill = r >= 10 ? GRN : WHOLE;
    return c >= 8 ? { fill, dx: SLD, o: 0.35 } : { fill };
  };
  const R = (x: number, y: number, l: number, p: number, tex: string, size = 64, color?: string) => <Eq x={x} y={y} start={at(scene, l, p)} tex={tex} size={size} color={color} />;
  return (
    <>
      <div style={{ opacity: F(f, 4, 14) }}>
        <Stage>
          <Cells g={SG} rows={12} f={cellF} />
          <Box g={SG} c0={0} c1={9} r0={0} r1={9} color={C.ink} w={3} dash="8 6" pad={4} />
        </Stage>
      </div>
      <Tag x={600} y={140} start={at(scene, 0, 0.55)} out={at(scene, 1, 0.3)} color={VIO} size={56}>percent = per 100</Tag>
      {R(600, 125, 1, 0.5, `p\\% \\text{ of } ${tO('\\text{whole}')} = \\dfrac{p}{100} \\times ${tO('\\text{whole}')}`, 58)}
      {R(600, 285, 2, 0.5, `\\text{up } p\\%: \\; \\times\\left(${tU('1+\\dfrac{p}{100}')}\\right)`, 58)}
      {R(600, 425, 3, 0.5, `\\text{down } p\\%: \\; \\times\\left(${tD('1-\\dfrac{p}{100}')}\\right)`, 58)}
      <Tag x={600} y={585} start={at(scene, 4, 0.4)} color={VIO} size={52}>changes multiply</Tag>
      <div style={{ position: 'absolute', left: 1110, top: 570 }}>
        <Mult x={0} y={0} start={at(scene, 4, 0.55)} tex="\times 1.2 \times 0.8" kind="res" size={48} />
      </div>
      <Tag x={600} y={675} start={at(scene, 6, 0.0)} color={VIO} size={52}>% of what?</Tag>
      <Tag x={90} y={770} start={at(scene, 5, 0.2)} color={VIO} size={36}>Jacket: one change at a time</Tag>
      <Tag x={720} y={770} start={at(scene, 5, 0.45)} color={BROWN} size={36}>Soup: find what stays</Tag>
      <Tag x={1220} y={770} start={at(scene, 5, 0.7)} color={AMB} size={36}>x: test the choices</Tag>
      <SignOff start={at(scene, 6, 0.6)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  per100: Per100,
  formula: Formula,
  'proof-up': ProofUp,
  'proof-down': ProofDown,
  'proof-tie': ProofTie,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the proof grid, 12 × 8 block + lifted amber strip + dashed 10 × 10, no numbers.
const TG: Geo = { ox: 14, oy: 650, cell: 42, pitch: 46 };
export const Thumb: React.FC = () => {
  const SLD = 3 * TG.pitch + 2;
  const cellF = (c: number, r: number): CellStyle => {
    const fill = r >= 10 ? GRN : WHOLE;
    return c >= 8 ? { fill, dx: SLD, o: 0.55, hatch: 1, stroke: r >= 10 ? C.red : undefined, sw: r >= 10 ? 4 : 0 } : { fill };
  };
  return (
    <ThumbFrame
      chip="AMC 8 Formula"
      lines={[
        <span key="a" style={{ fontSize: 84, whiteSpace: 'nowrap' }}>
          <span style={{ color: GRN }}>+20%</span>
          <span>,</span> <span style={{ color: AMB }}>−20%</span>
        </span>,
        <span key="b" style={{ color: C.red }}>Not even!</span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Cells g={TG} rows={12} f={cellF} />
        <Box g={TG} c0={0} c1={7} r0={0} r1={9} color={VIO} w={5} />
        <Box g={TG} c0={0} c1={9} r0={0} r1={9} color={C.ink} w={5} dash="12 9" pad={9} />
        <Box g={TG} c0={8} c1={9} r0={0} r1={11} color={AMB} w={7} dx={SLD} o={0.8} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [Seg, view, cl, tD];
