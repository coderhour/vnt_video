import { Fragment } from 'react';
import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-corner-rectangles';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const CHOICES = ['16', '36', '42', '48', '84'];

type R = { x: number; y: number; w: number; h: number };
const BLUE = C.blue;
const AMBER = C.amber;

// Figures (px, y down). Off-scale before the pause (big 600, small 180), to scale after (60 px per unit).
const B0: R = { x: 160, y: 140, w: 600, h: 600 };
const S0: R = { x: 290, y: 390, w: 180, h: 180 };
const S1: R = { x: 250, y: 380, w: 240, h: 240 }; // widths 1.5 / 4.5, heights 4 (top) / 2 (bottom)
const BV: R = { x: 160, y: 140, w: 780, h: 600 }; // variant, 13 by 10, off-scale small
const SV: R = { x: 330, y: 360, w: 260, h: 210 };
const SVA: R = { x: 340, y: 380, w: 300, h: 180 }; // variant answer, to scale: widths 3 / 5, heights 4 / 3

/** The eight rectangles around the small square. */
const geo = (B: R, S: R) => {
  const rx = B.x + B.w - S.x - S.w;
  const by = B.y + B.h - S.y - S.h;
  return {
    TL: { x: B.x, y: B.y, w: S.x - B.x, h: S.y - B.y },
    TR: { x: S.x + S.w, y: B.y, w: rx, h: S.y - B.y },
    BL: { x: B.x, y: S.y + S.h, w: S.x - B.x, h: by },
    BR: { x: S.x + S.w, y: S.y + S.h, w: rx, h: by },
    T: { x: S.x, y: B.y, w: S.w, h: S.y - B.y },
    Bm: { x: S.x, y: S.y + S.h, w: S.w, h: by },
    L: { x: B.x, y: S.y, w: S.x - B.x, h: S.h },
    Rm: { x: S.x + S.w, y: S.y, w: rx, h: S.h },
  };
};
type Geo = ReturnType<typeof geo>;
const CORNERS: (keyof Geo)[] = ['TL', 'TR', 'BL', 'BR'];
const SIDES: (keyof Geo)[] = ['T', 'Bm', 'L', 'Rm'];

const Rc: React.FC<{ r: R; fill?: string; fo?: number; stroke?: string; sw?: number; opacity?: number; dx?: number; dy?: number; dash?: string }> = ({ r, fill = 'none', fo = 1, stroke = C.ink, sw = 3, opacity = 1, dx = 0, dy = 0, dash }) =>
  opacity <= 0 ? null : <rect x={r.x + dx} y={r.y + dy} width={r.w} height={r.h} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} opacity={opacity} />;

const Label: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 56, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

/** The figure: big square, small square, dashed extensions, and per-piece tints. */
const Fig: React.FC<{
  B: R; S: R; dash?: number; part?: number; cor?: number; corColor?: string; side?: number; sideColor?: string; smallFill?: string; smallFo?: number; smallStroke?: string; dim?: number; opacity?: number; q?: number;
}> = ({ B, S, dash = 0, part = 0, cor = 0, corColor = C.primary, side = 0, sideColor = C.red, smallFill = '#dfe3ee', smallFo = 1, smallStroke = C.ink, dim = 1, opacity = 1, q = 0 }) => {
  const g = geo(B, S);
  const seg = (x1: number, y1: number, x2: number, y2: number, k: number) => (
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={k > 0 ? 1 : 0} />
  );
  return (
    <g opacity={opacity}>
      <Rc r={B} fill="#fff" stroke={C.ink} sw={6} />
      {part > 0 && CORNERS.map((k) => <Rc key={k} r={g[k]} fill={corColor} fo={0.35 * cor} stroke={C.muted} sw={3} opacity={part} />)}
      {part > 0 && SIDES.map((k) => <Rc key={k} r={g[k]} fill={sideColor} fo={0.3 * side} stroke={C.muted} sw={3} opacity={part} />)}
      {dim < 1 && <Rc r={B} fill="#fff" fo={1 - dim} stroke="none" opacity={1} />}
      {seg(S.x, S.y, S.x, B.y, dash)}
      {seg(S.x + S.w, S.y, S.x + S.w, B.y, dash)}
      {seg(S.x, S.y + S.h, S.x, B.y + B.h, dash)}
      {seg(S.x + S.w, S.y + S.h, S.x + S.w, B.y + B.h, dash)}
      {seg(S.x, S.y, B.x, S.y, dash)}
      {seg(S.x, S.y + S.h, B.x, S.y + S.h, dash)}
      {seg(S.x + S.w, S.y, B.x + B.w, S.y, dash)}
      {seg(S.x + S.w, S.y + S.h, B.x + B.w, S.y + S.h, dash)}
      <Rc r={S} fill={smallFill} fo={smallFo} stroke={smallStroke} sw={6} />
      {q > 0 && CORNERS.map((k) => <Label key={k} x={g[k].x + g[k].w / 2} y={g[k].y + g[k].h / 2} text="?" color={C.red} size={90} opacity={q} />)}
    </g>
  );
};

/** The four corners, slid together: right ones left by S.w (p1), top ones down by S.h (p2). */
const Pieces: React.FC<{ B: R; S: R; p1: number; p2: number; fo?: number }> = ({ B, S, p1, p2, fo = 0.35 }) => {
  const g = geo(B, S);
  const dx = (k: keyof Geo) => (k === 'TR' || k === 'BR' ? -S.w * p1 : 0);
  const dy = (k: keyof Geo) => (k === 'TL' || k === 'TR' ? S.h * p2 : 0);
  return (
    <g>
      {CORNERS.map((k) => (
        <Fragment key={k}>
        <Rc r={g[k]} fill="#fff" stroke="none" dx={dx(k)} dy={dy(k)} />
        <Rc r={g[k]} fill={C.primary} fo={fo} stroke={C.ink} sw={5} dx={dx(k)} dy={dy(k)} />
        </Fragment>
      ))}
    </g>
  );
};

/** Faint ghost of the figure while the corners travel. */
const Ghost: React.FC<{ B: R; S: R; opacity?: number }> = ({ B, S, opacity = 0.3 }) => {
  const g = geo(B, S);
  return (
    <g opacity={opacity}>
      <Rc r={B} fill="#fff" sw={4} />
      {[...CORNERS, ...SIDES].map((k) => <Rc key={k} r={g[k]} stroke={C.muted} sw={2} dash="10 8" />)}
      <Rc r={S} fill="#dfe3ee" sw={4} />
    </g>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 72, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: (i: number) => number; size?: number; tick?: number; ring?: number }> = ({ x, y, start, lit, size = 48, tick }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const l = lit ? ease(f, lit(i), 8) * (1 - ease(f, lit(i) + 28, 14)) : 0;
        const win = tick !== undefined && i === 1 ? ease(f, tick, 10) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: win > 0 ? `rgba(33,196,93,${0.16 * win})` : l > 0.01 ? `rgba(12,194,129,${0.12 + 0.2 * l})` : C.card, border: `4px solid ${win > 0.5 ? C.green : l > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {win > 0 && <span style={{ position: 'absolute', right: -16, top: -26, width: 52, height: 52, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const PROMPT = (m: (i: number, t: number) => number) => (
  <>
    <Mark on={m(1, 0.3)}>A 4 by 4 square sits inside a 10 by 10 square with its sides parallel.</Mark> <Mark on={m(2, 0.2)}>Its sides are extended to the edges, cutting the space between the squares into 8 rectangles, as shown.</Mark>{' '}
    <Mark on={m(3, 0.1)}>The position of the small square is not given.</Mark> <Mark on={m(3, 0.55)}>What is the total area of the 4 corner rectangles?</Mark>
  </>
);

const glow = (f: number, s: number) => 0.75 + 0.25 * Math.sin((f - s) / 9);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig B={B0} S={S0} part={1} cor={ease(f, 10, 14) * glow(f, 10)} q={ease(f, 40, 14)} dash={1} />
      </Stage>
      <Text x={1330} y={300} w={900} size={84} weight={900} align="center" style={fadeUp(f, 0)}>
        Four corners.
        <br />
        <span style={{ color: C.red }}>No sizes given.</span>
      </Text>
      <Text x={1330} y={560} w={900} size={52} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 0, 0.6))}>
        What is their total area?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = (i: number, t: number) => at(scene, i, t);
  const l3 = at(scene, 3, 0);
  const dxy = (k: number): [number, number] => {
    const a = interpolate(k, [0, 0.3, 0.65, 1], [0, 45, -30, 0], clamp);
    const b = interpolate(k, [0, 0.3, 0.65, 1], [0, -30, 35, 0], clamp);
    return [a, b];
  };
  const k = interpolate(f, [l3, l3 + 110], [0, 1], clamp);
  const [dx, dy] = dxy(k);
  const S = { ...S0, x: S0.x + dx, y: S0.y + dy };
  const dash = ease(f, at(scene, 2, 0.1), 24);
  const part = ease(f, at(scene, 2, 0.5), 10);
  const cor = f >= l3 ? ease(f, l3, 8) * Math.min(1, glow(f, l3) + 0.2) : 0;
  return (
    <>
      <Stage>
        <Fig B={B0} S={S} dash={dash} part={part} cor={cor} />
        <Label x={B0.x + B0.w / 2} y={B0.y + B0.h + 50} text="10" opacity={ease(f, at(scene, 1, 0.55), 8)} />
        <Label x={S.x + S.w / 2} y={S.y - 36} text="4" color={C.violet} opacity={ease(f, at(scene, 1, 0.8), 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 100, width: 990, background: C.card, borderRadius: 32, padding: '22px 44px', fontSize: 40, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        {PROMPT(m)}
      </div>
      <Chips x={860} y={640} start={(i) => at(scene, 4, 0.05 + i * 0.13)} lit={(i) => at(scene, 4, 0.1 + i * 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(B0, S0);
  const on = ease(f, at(scene, 0, 0.1), 12);
  const q = ease(f, at(scene, 1, 0.1), 12);
  const tr = g.TR;
  return (
    <>
      <Stage>
        <Fig B={B0} S={S0} dash={1} part={1} cor={on * glow(f, 0)} side={0} />
        {/* the side rectangles dim */}
        {SIDES.map((k) => <Rc key={k} r={g[k]} fill="#fff" fo={0.7 * on} stroke="none" />)}
        <Label x={B0.x + B0.w / 2} y={B0.y + B0.h + 50} text="10" />
        <Label x={S0.x + S0.w / 2} y={S0.y - 36} text="4" color={C.violet} />
        {/* one corner's width and height */}
        <g opacity={q}>
          <line x1={tr.x + 24} y1={tr.y + 24} x2={tr.x + 24} y2={tr.y + tr.h - 24} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
          <line x1={tr.x + 24} y1={tr.y + tr.h - 24} x2={tr.x + tr.w - 24} y2={tr.y + tr.h - 24} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
          <Label x={tr.x + 80} y={tr.y + 110} text="?" color={C.red} size={80} />
          <Label x={tr.x + tr.w / 2 + 20} y={tr.y + tr.h - 62} text="?" color={C.red} size={80} />
        </g>
      </Stage>
      <Pill x={900} y={230} color={C.primary} style={{ ...fadeUp(f, at(scene, 0, 0.15)), fontSize: 52 }}>Count these four</Pill>
      <Pill x={900} y={360} color={C.muted} style={{ ...fadeUp(f, at(scene, 0, 0.55)), fontSize: 52 }}>Not these four</Pill>
      <Text x={900} y={520} w={900} size={52} weight={900} color={C.red} style={fadeUp(f, at(scene, 1, 0.3))}>Width? Height? Unknown!</Text>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return variant ? (
    <>
      <Stage>
        <Fig B={BV} S={SV} dash={1} part={1} cor={glow(f, 0)} q={ease(f, 10, 12)} />
        <Label x={BV.x + BV.w / 2} y={BV.y + BV.h + 50} text="13" />
        <Label x={BV.x + BV.w + 50} y={BV.y + BV.h / 2} text="10" />
        <Label x={SV.x + SV.w / 2} y={SV.y - 36} text="5" color={C.violet} />
        <Label x={SV.x + SV.w + 44} y={SV.y + SV.h / 2} text="3" color={C.violet} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1500} y={430} tick={TICK} />
    </>
  ) : (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1060, background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 38, fontWeight: 600, lineHeight: 1.4, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        A 4 by 4 square sits inside a 10 by 10 square with its sides parallel. Its sides are extended to the edges, cutting the space between the squares into 8 rectangles, as shown. The position of the small square is not given. What is the total area of the 4 corner rectangles?
      </div>
      <Stage>
        <g transform={`translate(${110 - B0.x * 0.5}, ${460 - B0.y * 0.5}) scale(0.5)`}>
          <Fig B={B0} S={S0} dash={1} part={1} cor={0.9} />
          <Label x={B0.x + B0.w / 2} y={B0.y + B0.h + 50} text="10" size={96} />
          <Label x={S0.x + S0.w / 2} y={S0.y - 36} text="4" color={C.violet} size={96} />
        </g>
      </Stage>
      <Chips x={500} y={740} start={() => 8} />
      <Countdown scene={scene} seconds={5} x={1500} y={430} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

/** Coloured edge pieces along the bottom (and later the left) side. */
const Edge: React.FC<{ B: R; S: R; axis: 'x' | 'y'; op?: number; mid?: number }> = ({ B, S, axis, op = 1, mid = 1 }) => {
  if (axis === 'x') {
    const y = B.y + B.h;
    return (
      <g opacity={op} strokeWidth={14} strokeLinecap="butt">
        <line x1={B.x} y1={y} x2={S.x} y2={y} stroke={BLUE} />
        <line x1={S.x} y1={y} x2={S.x + S.w} y2={y} stroke={C.violet} opacity={mid} />
        <line x1={S.x + S.w} y1={y} x2={B.x + B.w} y2={y} stroke={AMBER} />
      </g>
    );
  }
  const x = B.x;
  return (
    <g opacity={op} strokeWidth={14} strokeLinecap="butt">
      <line x1={x} y1={B.y} x2={x} y2={S.y} stroke={AMBER} />
      <line x1={x} y1={S.y} x2={x} y2={S.y + S.h} stroke={C.violet} opacity={mid} />
      <line x1={x} y1={S.y + S.h} x2={x} y2={B.y + B.h} stroke={BLUE} />
    </g>
  );
};

const Sol1Edges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0);
  const morph = ease(f, l0, 26); // off-scale -> to scale
  const mix = (a: R, b: R): R => ({ x: a.x + (b.x - a.x) * morph, y: a.y + (b.y - a.y) * morph, w: a.w + (b.w - a.w) * morph, h: a.h + (b.h - a.h) * morph });
  // line 3: the small square steps 1/5, then 2/4 (to scale)
  const l3 = at(scene, 3, 0);
  const l3b = at(scene, 3, 0.5);
  const l4 = at(scene, 4, 0);
  const sx = f < l3 ? S1.x : f < l3b ? 220 : f < l4 ? 280 : S1.x;
  const S = mix(S0, { ...S1, x: sx });
  const lab = (a: string, b: string, o: number) => (
    <>
      <Label x={(B0.x + S.x) / 2} y={B0.y + B0.h + 48} text={a} color={BLUE} opacity={o} />
      <Label x={(S.x + S.w + B0.x + B0.w) / 2} y={B0.y + B0.h + 48} text={b} color={AMBER} opacity={o} />
    </>
  );
  const first = f >= l3 && f < l3b;
  const second = f >= l3b && f < l4;
  return (
    <>
      <Stage>
        <Fig B={B0} S={S} dash={1} part={1} cor={0.35} />
        <Edge B={B0} S={S} axis="x" op={ease(f, l0 + 4, 14)} mid={1} />
        {f >= l4 && <Edge B={B0} S={S} axis="y" op={ease(f, l4, 10)} />}
        <Label x={S.x + S.w / 2} y={B0.y + B0.h + 48} text="4" color={C.violet} opacity={ease(f, at(scene, 1, 0.3), 8) * (f >= l3 ? 0 : 1)} />
        {first && lab('1', '5', 1)}
        {second && lab('2', '4', 1)}
      </Stage>
      <Eq x={930} y={190} start={at(scene, 2, 0.45)} tex="10 - 4 = \textcolor{#21c45d}{6}" />
      <Eq x={930} y={310} start={at(scene, 3, 0.15)} tex="1 + 5 = 6" size={64} />
      <Eq x={930} y={410} start={at(scene, 3, 0.6)} tex="2 + 4 = 6" size={64} />
      <Eq x={930} y={540} start={at(scene, 4, 0.5)} tex="\text{bottom} + \text{top} = 6" size={64} />
    </>
  );
};

const Sol1Join: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, at(scene, 0, 0.15), 36);
  const p2 = ease(f, at(scene, 1, 0.15), 36);
  const l2 = at(scene, 2, 0.1);
  const pulse = Math.max(0, Math.sin(((f - l2) / 60) * Math.PI * 3)) * ease(f, l2, 3) * (1 - ease(f, l2 + 60, 4));
  const l3 = at(scene, 3, 0);
  const done = at(scene, 4, 0.95);
  const sq = { x: B0.x, y: B0.y + S1.h, w: S1.w + 120, h: 360 }; // joined square: 360 x 360
  return (
    <>
      <Stage>
        <Ghost B={B0} S={S1} opacity={0.3 * (1 - ease(f, l3, 10) * 0.5)} />
        <Pieces B={B0} S={S1} p1={p1} p2={p2} fo={f >= l3 ? 0.4 : 0.35} />
        {pulse > 0 && (
          <g stroke={AMBER} strokeWidth={12} strokeLinecap="round" opacity={pulse}>
            <line x1={S1.x} y1={sq.y} x2={S1.x} y2={sq.y + sq.h} />
            <line x1={B0.x} y1={S1.y + S1.h} x2={B0.x + sq.w} y2={S1.y + S1.h} />
          </g>
        )}
        <Label x={B0.x + sq.w / 2} y={sq.y - 38} text="6" color={C.primary} opacity={ease(f, l3 + 6, 10)} />
        <Label x={B0.x - 50} y={sq.y + sq.h / 2} text="6" color={C.primary} opacity={ease(f, l3 + 20, 10)} />
      </Stage>
      <Eq x={900} y={170} start={l3 + 14} tex={f >= at(scene, 4, 0) ? '6 \\times 6 = \\textcolor{#21c45d}{36}' : '6 \\times 6 = ?'} />
      <Chips x={880} y={700} start={() => at(scene, 4, 0.05)} tick={at(scene, 4, 0.9)} />
      <Answer x={1560} y={400} value="36" chime={CHIME} start={done} />
      <Confetti x={1560} y={400} start={done} seed={5} />
    </>
  );
};

// ---- Solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(B0, S1);
  const l0 = at(scene, 0, 0.3);
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.1);
  const l3 = at(scene, 3, 0.35);
  const dimC = 1 - 0.55 * ease(f, l0, 12);
  const pulseS = (Math.max(0, Math.sin(((f - l3) / 40) * Math.PI * 2)) * 0.5 + 0.1) * ease(f, l3, 6) * (1 - ease(f, l3 + 80, 6));
  return (
    <>
      <Stage>
        <Fig B={B0} S={S1} dash={0} part={1} cor={0} />
        {/* the plus sign */}
        <Rc r={{ x: B0.x, y: S1.y, w: B0.w, h: S1.h }} fill={C.violet} fo={0.22 * ease(f, l0, 12)} stroke={C.violet} sw={5} opacity={ease(f, l0, 12) * (f >= l1 ? 1 : 1)} />
        <Rc r={{ x: S1.x, y: B0.y, w: S1.w, h: B0.h }} fill={C.violet} fo={0.22 * ease(f, l0, 12)} stroke={C.violet} sw={5} opacity={ease(f, l0, 12)} />
        {CORNERS.map((k) => <Rc key={k} r={g[k]} fill="#fff" fo={0.8 * (1 - dimC) / 0.55} stroke={C.muted} sw={3} />)}
        <Rc r={S1} fill="none" stroke={C.ink} sw={6} />
        {pulseS > 0 && <Rc r={S1} fill={C.amber} fo={pulseS} stroke={C.amber} sw={8} />}
        <Label x={S1.x + S1.w / 2} y={S1.y + S1.h / 2} text="16" color={C.ink} size={80} opacity={ease(f, l3, 8)} />
        {f >= l1 && f < l2 && <Label x={B0.x + B0.w / 2} y={B0.y + B0.h + 50} text="10" color={C.violet} />}
        {f >= l1 && f < l2 && <Label x={B0.x + B0.w + 50} y={S1.y + S1.h / 2} text="4" color={C.violet} />}
        {f >= l2 && f < l3 - 20 && <Label x={B0.x - 50} y={B0.y + B0.h / 2} text="10" color={C.violet} />}
        {f >= l2 && f < l3 - 20 && <Label x={S1.x + S1.w / 2} y={B0.y + B0.h + 50} text="4" color={C.violet} />}
      </Stage>
      <Eq x={930} y={130} start={l1 + 6} tex="10 \times 4 = 40" />
      <Eq x={930} y={240} start={l2 + 6} tex="4 \times 10 = 40" />
      <Eq x={930} y={370} start={at(scene, 4, 0.1)} tex="40 + 40 - 16 = 64" />
      <Eq x={930} y={490} start={at(scene, 5, 0.3)} tex="100 - 64 = \textcolor{#21c45d}{36}" />
      <Pill x={930} y={650} color={C.violet} style={{ ...fadeUp(f, at(scene, 6, 0.55)), fontSize: 44 }}>scattered part? subtract the rest</Pill>
    </>
  );
};

// ---- Common traps ----

const TRAP_ROWS = [
  { v: '16', l: 0, t: 'the small square itself', tex: '' },
  { v: '84', l: 1, t: 'all 8 pieces, we want 4', tex: '100 - 16 = 84' },
  { v: '48', l: 3, t: 'the side rectangles', tex: '4 \\times 6 + 4 \\times 6 = 48' },
  { v: '42', l: 4, t: '', tex: '84 \\div 2 = 42' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(B0, S1);
  const L = (i: number, t = 0) => at(scene, i, t);
  const mode = f < L(1) ? 'small' : f < L(2, 0.5) ? 'all8' : f < L(3) ? 'corners' : f < L(4) ? 'sides' : f < L(5) ? 'corners' : 'both';
  const cor = mode === 'corners' || mode === 'both' ? 0.9 : mode === 'all8' ? 0.9 : 0;
  const sideO = mode === 'sides' || mode === 'both' || mode === 'all8' ? 1 : 0;
  const corColor = mode === 'all8' ? C.red : C.primary;
  return (
    <>
      <Stage>
        <Fig B={B0} S={S1} dash={0} part={1} cor={cor} corColor={corColor} side={sideO} sideColor={C.red} smallFill={mode === 'small' ? C.red : '#dfe3ee'} smallFo={mode === 'small' ? 0.35 : 1} smallStroke={mode === 'small' ? C.red : C.ink} />
        {mode === 'all8' && <Rc r={S1} fill="#dfe3ee" stroke={C.ink} sw={6} />}
        {(mode === 'corners' || mode === 'both') && CORNERS.map((k) => <Rc key={k} r={g[k]} stroke={C.primary} sw={6} />)}
      </Stage>
      {TRAP_ROWS.map((r, i) => {
        const s = L(r.l, 0.1);
        return (
          <div key={r.v} style={{ position: 'absolute', left: 860, top: 110 + i * 152, width: 990, height: 144, background: C.card, border: `5px solid ${f >= s ? C.red : 'transparent'}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', ...fadeUp(f, s - 6) }}>
            <div style={{ fontSize: 80, fontWeight: 900, color: C.red, width: 150 }}>{r.v}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {r.t && <div style={{ fontSize: r.tex ? 48 : 40, lineHeight: 1.1, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{r.t}</div>}
              {r.tex && <div style={{ opacity: ease(f, s + 12, 10) }}><Tex tex={r.tex} size={48} color={C.red} /></div>}
            </div>
            <div style={{ position: 'absolute', right: 20, top: 30, width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}>✗</div>
          </div>
        );
      })}
      <Pill x={900} y={740} color={C.violet} style={{ ...fadeUp(f, L(5, 0.5)), fontSize: 44 }}>not half the area</Pill>
    </>
  );
};

// ---- Variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.1);
  return (
    <>
      <Stage>
        <Rc r={BV} fill="#fff" stroke={C.ink} sw={6} opacity={ease(f, at(scene, 0, 0.1), 12)} />
        <Fig B={BV} S={SV} dash={ease(f, l1 + 30, 22)} part={ease(f, l1 + 40, 8)} cor={ease(f, at(scene, 2, 0.1), 8) * glow(f, at(scene, 2, 0))} opacity={ease(f, l1, 10)} />
        <Label x={BV.x + BV.w / 2} y={BV.y + BV.h + 50} text="13" opacity={ease(f, at(scene, 0, 0.5), 8)} />
        <Label x={BV.x + BV.w + 50} y={BV.y + BV.h / 2} text="10" opacity={ease(f, at(scene, 0, 0.85), 8)} />
        <Label x={SV.x + SV.w / 2} y={SV.y - 36} text="5" color={C.violet} opacity={ease(f, at(scene, 1, 0.35), 8)} />
        <Label x={SV.x + SV.w + 44} y={SV.y + SV.h / 2} text="3" color={C.violet} opacity={ease(f, at(scene, 1, 0.65), 8)} />
      </Stage>
      <Pill x={1060} y={160} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.1)), fontSize: 52 }}>Your turn!</Pill>
      {[
        ['Big: 13 wide, 10 tall', C.ink, at(scene, 0, 0.5)],
        ['Small: 5 wide, 3 tall', C.violet, at(scene, 1, 0.4)],
        ['Four corners total: ?', C.red, at(scene, 2, 0.4)],
      ].map(([t, col, s], i) => (
        <div key={i} style={{ position: 'absolute', left: 1060, top: 310 + i * 120, background: C.card, borderRadius: 22, padding: '12px 30px', fontSize: 46, fontWeight: 900, color: col as string, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fadeUp(f, s as number) }}>{t}</div>
      ))}
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const p1 = ease(f, at(scene, 2, 0.15), 30);
  const p2 = ease(f, at(scene, 2, 0.4), 30);
  const l3 = at(scene, 3, 0);
  const done = at(scene, 3, 0.8);
  const w8 = 480;
  const h7 = 420;
  return (
    <>
      <Stage>
        <Ghost B={BV} S={SVA} opacity={f >= l2 ? 0.3 : 1} />
        {f < l2 && <Fig B={BV} S={SVA} dash={1} part={1} cor={0.35} />}
        {f < l2 && <Edge B={BV} S={SVA} axis="x" op={ease(f, at(scene, 0, 0.2), 10)} />}
        {f >= l1 && f < l2 && <Edge B={BV} S={SVA} axis="y" op={ease(f, l1 + 4, 10)} />}
        {f >= l2 && <Pieces B={BV} S={SVA} p1={p1} p2={p2} fo={0.4} />}
        {f >= l2 && <Label x={BV.x + w8 / 2} y={BV.y + SVA.h - 40} text="8" color={C.primary} opacity={ease(f, at(scene, 2, 0.5), 8)} />}
        {f >= l2 && <Label x={BV.x - 50} y={BV.y + SVA.h + h7 / 2} text="7" color={C.primary} opacity={ease(f, at(scene, 2, 0.6), 8)} />}
      </Stage>
      <Eq x={1030} y={170} start={at(scene, 0, 0.5)} tex="13 - 5 = 8" />
      <Eq x={1030} y={290} start={at(scene, 1, 0.3)} tex="10 - 3 = 7" />
      <Eq x={1030} y={410} start={at(scene, 2, 0.5)} tex={f >= l3 ? '8 \\times 7 = \\textcolor{#21c45d}{56}' : '8 \\times 7 = ?'} />
      <Answer x={1520} y={680} value="56" chime={CHIME} start={done} />
      <Confetti x={1520} y={680} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.15);
  const p1 = ease(f, l1, 30);
  const p2 = ease(f, l1 + 36, 30);
  const cardOut = 1 - ease(f, at(scene, 2, 0), 10);
  const joined = f >= l1;
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          {!joined && <Fig B={B0} S={S1} dash={0} part={1} cor={0.35} />}
          {!joined && <Edge B={B0} S={S1} axis="x" op={ease(f, 6, 12)} />}
          {joined && <Ghost B={B0} S={S1} opacity={0.3} />}
          {joined && <Pieces B={B0} S={S1} p1={p1} p2={p2} fo={0.4} />}
        </Stage>
        <Text x={930} y={200} w={900} size={64} weight={900} style={fadeUp(f, at(scene, 0, 0.4))}>
          The <span style={{ color: C.primary }}>sum</span> is enough.
        </Text>
        <Text x={930} y={400} w={900} size={52} weight={800} color={C.violet} style={fadeUp(f, l1 + 8)}>
          Slide the pieces together.
        </Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sliding!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-edges': Sol1Edges,
  'sol1-join': Sol1Join,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-four-corner-rectangles-thumb`): the off-scale figure, four corners shaded, labels 10 and 4. No joined square, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Big', 'Are', <span style={{ color: C.red }}>These?</span>]}>
    <svg viewBox="100 90 720 720" style={{ width: '100%', height: '100%' }}>
      <Fig B={B0} S={S0} dash={1} part={1} cor={1} />
      <Label x={B0.x + B0.w / 2} y={B0.y + B0.h + 50} text="10" size={72} />
      <Label x={S0.x + S0.w / 2} y={S0.y - 40} text="4" color={C.violet} size={72} />
    </svg>
  </ThumbFrame>
);
