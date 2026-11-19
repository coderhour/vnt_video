import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-spinner-four-colors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const GREY = '#c9cfdb';
const DARK = '#8a91a0';

// ---------- the paints: colour + a white symbol (colour-blind safe) ----------
const PAINT = ['#f5b301', '#3b82f6', '#7b61ff', '#ec4899'];
const Sym: React.FC<{ id: number; x: number; y: number; s: number; c?: string }> = ({ id, x, y, s, c = '#fff' }) => {
  if (id === 0) return <circle cx={x} cy={y} r={s * 0.9} fill={c} />;
  if (id === 1) return <polygon points={`${x},${y - s} ${x + s},${y + s * 0.8} ${x - s},${y + s * 0.8}`} fill={c} />;
  if (id === 2) return <rect x={x - s * 0.85} y={y - s * 0.85} width={s * 1.7} height={s * 1.7} fill={c} />;
  return <polygon points={`${x},${y - s * 1.15} ${x + s * 1.15},${y} ${x},${y + s * 1.15} ${x - s * 1.15},${y}`} fill={c} />;
};

// ---------- the spinner (bank figure: 4 wedges, two diagonal cuts) ----------
// wedges 0 top, 1 right, 2 bottom, 3 left. Borders 0 top-right, 1 right-bottom, 2 bottom-left, 3 left-top.
const DIRS: Pt[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const anchor = (cx: number, cy: number, r: number, i: number, m: number): Pt => [cx + DIRS[i][0] * r * m, cy + DIRS[i][1] * r * m];
const corner = (cx: number, cy: number, r: number, b: number): Pt => {
  const d = r * Math.SQRT1_2;
  const P: Pt[] = [[-d, -d], [d, -d], [d, d], [-d, d]];
  const q = P[(b + 1) % 4];
  return [cx + q[0], cy + q[1]];
};
const wedgePath = (cx: number, cy: number, r: number, i: number) => {
  const d = r * Math.SQRT1_2;
  const P: Pt[] = [[-d, -d], [d, -d], [d, d], [-d, d]];
  const a = P[i];
  const b = P[(i + 1) % 4];
  return `M${cx},${cy} L${cx + a[0]},${cy + a[1]} A${r},${r} 0 0 1 ${cx + b[0]},${cy + b[1]} Z`;
};

type Wt = { tx: number; ty: number; sc: number; o: number };
const Spinner: React.FC<{
  cx: number; cy: number; r: number;
  fills?: (number | null)[]; fp?: number[];
  glow?: number[]; gc?: string[]; ring?: number[]; ringColor?: string;
  hub?: number; marks?: (string | null)[]; o?: number;
  wt?: (i: number) => Wt;
}> = ({ cx, cy, r, fills = [null, null, null, null], fp = [1, 1, 1, 1], glow, gc, ring, ringColor = VIO, hub = 1, marks, o = 1, wt }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {[0, 1, 2, 3].map((i) => {
        const [ax, ay] = anchor(cx, cy, r, i, 0.5);
        const w = wt ? wt(i) : { tx: 0, ty: 0, sc: 1, o: 1 };
        const fi = fills[i];
        const [sx, sy] = anchor(cx, cy, r, i, 0.6);
        return (
          <g key={i} opacity={w.o} transform={`translate(${w.tx} ${w.ty}) translate(${ax} ${ay}) scale(${w.sc}) translate(${-ax} ${-ay})`}>
            <path d={wedgePath(cx, cy, r, i)} fill="#fff" />
            {fi != null && fp[i] > 0 && (
              <g opacity={fp[i]}>
                <path d={wedgePath(cx, cy, r, i)} fill={PAINT[fi]} />
                <Sym id={fi} x={sx} y={sy} s={r * 0.085} />
              </g>
            )}
            {marks && marks[i] && (
              <text x={sx} y={sy} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={r * 0.5} textAnchor="middle" dominantBaseline="central">
                {marks[i]}
              </text>
            )}
            <path d={wedgePath(cx, cy, r, i)} fill="none" stroke={DARK} strokeWidth={4} strokeLinejoin="round" />
            {ring && ring[i] > 0 && <path d={wedgePath(cx, cy, r, i)} fill="none" stroke={ringColor} strokeWidth={11} strokeLinejoin="round" opacity={ring[i]} />}
          </g>
        );
      })}
      {glow &&
        glow.map((g, b) => {
          if (g <= 0) return null;
          const q = corner(cx, cy, r, b);
          return <line key={b} x1={cx} y1={cy} x2={q[0]} y2={q[1]} stroke={gc ? gc[b] : GREEN} strokeWidth={9 + 7 * g} strokeLinecap="round" opacity={g} />;
        })}
      {hub > 0 && <circle cx={cx} cy={cy} r={r * 0.075 * hub} fill="#fff" stroke={C.ink} strokeWidth={4} />}
    </g>
  );
};

/** Paint tray: swatches with their symbols; `grey` ones are out. */
const Tray: React.FC<{ x: number; y: number; r?: number; gap?: number; n?: number; grey?: number[]; o?: number }> = ({ x, y, r = 36, gap = 100, n = 4, grey = [], o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const g = grey.includes(i);
        return (
          <g key={i}>
            <circle cx={x + i * gap} cy={y} r={r} fill={g ? '#dde1ea' : PAINT[i]} stroke={g ? '#c3c9d6' : '#fff'} strokeWidth={4} />
            <Sym id={i} x={x + i * gap} y={y} s={r * 0.42} c={g ? '#f3f4f8' : '#fff'} />
            {g && <line x1={x + i * gap - r * 0.7} y1={y + r * 0.7} x2={x + i * gap + r * 0.7} y2={y - r * 0.7} stroke="#9aa1b1" strokeWidth={5} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );

// ---------- small drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor: an = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={an} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; trim?: number; both?: boolean; dash?: string }> = ({ a, b, color, o = 1, w = 9, trim = 0, both, dash }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const s: Pt = [a[0] + ux * trim, a[1] + uy * trim];
  const e: Pt = [b[0] - ux * trim, b[1] - uy * trim];
  const h = 26;
  const head = (p: Pt, k: number) => `${p[0]},${p[1]} ${p[0] - k * ux * h - k * uy * h * 0.6},${p[1] - k * uy * h + k * ux * h * 0.6} ${p[0] - k * ux * h + k * uy * h * 0.6},${p[1] - k * uy * h - k * ux * h * 0.6}`;
  return (
    <g opacity={o}>
      <line x1={s[0] + (both ? ux * h * 0.5 : 0)} y1={s[1] + (both ? uy * h * 0.5 : 0)} x2={e[0] - ux * h * 0.5} y2={e[1] - uy * h * 0.5} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={head(e, 1)} fill={color} />
      {both && <polygon points={head(s, -1)} fill={color} />}
    </g>
  );
};

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** Round number chip on the figure. */
const NumChip: React.FC<{ p: Pt; t: number; text: string; color?: string; end?: number; r?: number }> = ({ p, t, text, color = C.ink, end, r = 36 }) => {
  const f = useCurrentFrame();
  const sc = Math.min(1.15, pop(f, t)) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (sc <= 0.01) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${sc})`}>
      <circle r={r} fill={C.card} stroke={color} strokeWidth={5} />
      <text fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.35} fill={color} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
};

const chipPos = (cx: number, cy: number, r: number, i: number, gap = 56): Pt => anchor(cx, cy, r, i, 1 + gap / r);

/** Fades a whole group in at `a` and out at `b`. */
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : fadeTo(f, b, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- HTML pieces ----------
/** Centered at (x, y), fades up at `start`. */
const CT: React.FC<{ x: number; y: number; start: number; end?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${(1 - ease(f, start, 12)) * 16}px))`, opacity: o, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number }> = ({ x, y, start, tex, size = 60, color, end }) => (
  <CT x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </CT>
);

const TagAt: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; bg?: string; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, bg, children }) => (
  <CT x={x} y={y} start={start} end={end} style={{ fontSize: size, fontWeight: 900, color, ...(bg && { background: bg, borderRadius: 999, padding: '4px 30px', border: `5px solid ${color}` }) }}>
    {children}
  </CT>
);

/** A left-aligned equation row whose parts appear at their own times. */
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number; label?: string; labelColor?: string }> = ({ x, y, parts, size = 60, end, label, labelColor = C.muted }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {label && <span style={{ fontSize: 40, fontWeight: 800, color: labelColor, width: 190, opacity: ease(f, parts[0].start, 12) }}>{label}</span>}
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

/** Equation row centered on x. */
const EqC: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const Answer: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start}>
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------- question text ----------
const ANSWERS = ['\\dfrac{3}{32}', '\\dfrac{81}{256}', '\\dfrac{21}{64}', '\\dfrac{27}{64}', '\\dfrac{3}{4}'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; win?: number }> = ({ x, y, start, pulse, size = 52, win }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {ANSWERS.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const w = win !== undefined && i === 2 ? ease(f, win, 12) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: w > 0 ? `rgba(33,196,93,${0.18 * w})` : C.card, borderRadius: 18, padding: '8px 20px', display: 'flex', alignItems: 'center', boxShadow: w > 0 ? `0 0 0 ${6 * w}px ${C.green}` : on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on + 0.05 * w})` }}>
            <span style={{ color: w > 0 ? C.green : C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 620;
  const cy = 480;
  const r = 300;
  const A = [0, 1, 0, 1];
  const B = [0, 0, 3, 2];
  const t1 = [0.08, 0.3, 0.52, 0.74].map((t) => s(0, t));
  const tr = s(1, 0);
  const repaint = f >= tr;
  const fills = repaint ? B : A.map((v, i) => (f >= t1[i] ? v : null));
  const fp = repaint ? [1, 1, 1, 1] : t1.map((t) => ease(f, t, 10));
  const bad = ease(f, s(1, 0.3), 10);
  const mid: Pt = [cx + (corner(cx, cy, r, 0)[0] - cx) * 0.62, cy + (corner(cx, cy, r, 0)[1] - cy) * 0.62];
  return (
    <>
      <Stage>
        <Spinner cx={cx} cy={cy} r={r} fills={fills} fp={fp} glow={[bad, 0, 0, 0]} gc={[C.red, C.red, C.red, C.red]} />
        <Tray x={1220} y={300} r={44} gap={140} o={ease(f, 4, 12)} />
        <XS x={mid[0]} y={mid[1]} s={34} o={bad} />
      </Stage>
      <div style={{ position: 'absolute', left: 1160, top: 380, fontSize: 44, fontWeight: 800, color: C.muted, ...fadeUp(f, 8) }}>4 paints, picked at random</div>
      <div style={{ position: 'absolute', left: 960, top: 600, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${VIO}`, borderRadius: 24, padding: '8px 34px', ...fadeUp(f, s(1, 0.5)) }}>
        <Tex tex={'P(\\text{no neighbors match}) = \\;?'} size={48} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 640, top: 205, width: 1220, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A spinner is cut into <Tex tex="4" size={48} /> equal parts, as shown. Each part is painted one of <Tex tex="4" size={48} /> colors at random, each color equally likely.{' '}
        <Mark on={at(scene, 3, 0.25)}>What is the probability that no two parts that share a border are the same color?</Mark>
      </div>
      <ChoiceRow x={640} y={625} start={(i) => 8 + i * 3} pulse={(i) => (i < 2 ? at(scene, 4, 0.2 + i * 0.35) : at(scene, 5, 0.05 + (i - 2) * 0.36))} />
      <Stage>
        <Spinner cx={330} cy={400} r={190} />
        <Tray x={195} y={690} r={32} gap={90} />
      </Stage>
      <div style={{ position: 'absolute', left: 640, top: 800, ...fadeUp(f, at(scene, 6, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 560;
  const cy = 470;
  const r = 230;
  const pulse = (t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 24)));
  const g = [0, 1, 2, 3].map((b) => ease(f, s(1, 0.05 + b * 0.13), 10));
  const dim = 1 - 0.45 * ease(f, s(2, 0), 12);
  const glow = g.map((v, b) => v * dim + (b === 0 || b === 3 ? 0.4 * pulse(s(1, 0.72)) : 0));
  const hub = 1 + 1.2 * pulse(s(2, 0.08)) + 0.6 * pulse(s(2, 0.2));
  const lab = (i: number) => ease(f, s(0, 0.2 + i * 0.17), 10);
  return (
    <>
      <Stage>
        <Spinner cx={cx} cy={cy} r={r} glow={glow} hub={hub} />
        <Lbl p={[cx, cy - r - 48]} text="top" o={lab(0)} size={54} />
        <Lbl p={[cx + r + 28, cy]} text="right" anchor="start" o={lab(1)} size={54} />
        <Lbl p={[cx, cy + r + 48]} text="bottom" o={lab(2)} size={54} />
        <Lbl p={[cx - r - 28, cy]} text="left" anchor="end" o={lab(3)} size={54} />
        <Arrow a={[cx, cy - r * 0.62]} b={[cx, cy + r * 0.62]} color={DARK} both dash="16 14" w={8} o={ease(f, s(2, 0.6), 12)} />
      </Stage>
      <TagAt x={1330} y={190} start={s(2, 0.3)} color={VIO} size={50}>A point is not a border</TagAt>
      <div style={{ position: 'absolute', left: 1000, top: 440, fontSize: 48, fontWeight: 800, color: DARK, whiteSpace: 'nowrap', ...fadeUp(f, s(2, 0.65)) }}>
        top and bottom:
        <br />
        they may match
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 750, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: GREEN, ...fadeUp(f, s(3, 0.35)) }}>
        All 4 borders: different colors
      </div>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; head: string; text: string; colors: number }> = ({ scene, head, text, colors }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 1020, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 16 }}>{head}</div>
        <div style={{ fontSize: 50, fontWeight: 900, width: 640, lineHeight: 1.25 }}>{text}</div>
        <div style={{ height: 70 }} />
      </div>
      <Stage>
        <Spinner cx={900} cy={360} r={110} />
        <Tray x={780} y={500} r={26} gap={80} n={colors} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1530} y={480} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Pause scene={scene} head="Spinner, 4 equal parts, 4 colors" text="No two neighbors the same color?" colors={4} />
    <ChoiceRow x={100} y={650} start={() => 10} size={50} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 480;
  const cy = 470;
  const r = 240;
  const E3 = s(3, 0);
  const ring = [1, 0, 1, 0].map((v) => v * ease(f, E3 + 4, 10));
  return (
    <>
      <Stage>
        <Spinner cx={cx} cy={cy} r={r} ring={ring} />
        {[0, 1, 2, 3].map((i) => (
          <NumChip key={i} p={chipPos(cx, cy, r, i, 58)} t={s(1, 0.08 + i * 0.07)} text="4" end={E3} />
        ))}
        <Tray x={1010} y={190} r={34} gap={100} o={ease(f, 4, 12)} />
        <Arrow a={[1400, 610]} b={[1190, 705]} color={DARK} o={ease(f, s(3, 0.5), 10)} w={8} />
        <Arrow a={[1400, 610]} b={[1610, 705]} color={DARK} o={ease(f, s(3, 0.6), 10)} w={8} />
      </Stage>
      <Eq x={960} y={280} size={68} parts={[{ tex: '4 \\times 4 \\times 4 \\times 4', start: s(1, 0.45) }, { tex: '= 256', start: s(1, 0.85), color: GREEN }]} />
      <TagAt x={1330} y={440} start={s(2, 0.05)} color={VIO} size={52}>256 equal chances</TagAt>
      <TagAt x={1400} y={570} start={s(3, 0.4)} color={C.ink} size={52} bg={C.card}>top = bottom?</TagAt>
      <TagAt x={1130} y={760} start={s(3, 0.55)} color={GREEN} size={50}>same</TagAt>
      <TagAt x={1640} y={760} start={s(3, 0.65)} color={VIO} size={50}>different</TagAt>
    </>
  );
};

// ---- Solution 1: the two cases ----
const Sol1Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const r = 150;
  const cy = 430;
  const LX = 520;
  const RX = 1400;
  const E9 = s(9, 0);
  const cols = fadeTo(f, E9, 0, 12);
  const caseB = s(5, 0);
  const cPos = (cx: number, i: number) => chipPos(cx, cy, r, i, 46);
  return (
    <>
      <div style={{ opacity: cols }}>
        <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, s(8, 0), 0, 12) }}>
        <Stage>
          {/* case 1 */}
          <Spinner cx={LX} cy={cy} r={r} fills={[0, null, 0, null]} fp={[ease(f, s(0, 0.35), 10), 0, ease(f, s(0, 0.6), 10), 0]} />
          <NumChip p={cPos(LX, 0)} t={s(0, 0.35)} text="4" />
          <NumChip p={cPos(LX, 2)} t={s(0, 0.62)} text="1" />
          <Lbl p={[LX + 50, cPos(LX, 2)[1]]} text="copy" size={40} color={C.muted} anchor="start" o={ease(f, s(0, 0.65), 10)} />
          <NumChip p={cPos(LX, 3)} t={s(1, 0.45)} text="3" />
          <NumChip p={cPos(LX, 1)} t={s(2, 0.4)} text="3" />
          <Tray x={LX - 105} y={688} r={24} gap={70} grey={[0]} o={ease(f, s(1, 0.35), 12)} />
          <Arrow a={[LX - r - 8, cy]} b={[LX + r + 8, cy]} color={DARK} dash="12 12" w={7} o={ease(f, s(3, 0.15), 12)} />
          <Lbl p={[LX + r + 100, cy]} text="don't touch" size={42} color={DARK} anchor="start" o={ease(f, s(3, 0.25), 10)} />
          {/* case 2 */}
          <Spinner cx={RX} cy={cy} r={r} fills={[0, null, 1, null]} fp={[ease(f, s(5, 0.3), 10), 0, ease(f, s(5, 0.6), 10), 0]} o={ease(f, caseB, 10)} />
          <g opacity={ease(f, caseB, 10)}>
            <NumChip p={cPos(RX, 0)} t={s(5, 0.3)} text="4" />
            <NumChip p={cPos(RX, 2)} t={s(5, 0.62)} text="3" />
            <NumChip p={cPos(RX, 3)} t={s(6, 0.2)} text="2" />
            <NumChip p={cPos(RX, 1)} t={s(6, 0.5)} text="2" />
            <Tray x={RX - 105} y={688} r={24} gap={70} grey={[0, 1]} o={ease(f, s(6, 0.15), 12)} />
          </g>
        </Stage>
        <TagAt x={LX} y={168} start={4} color={GREEN} size={46}>Case 1: top and bottom match</TagAt>
        <TagAt x={RX} y={168} start={caseB} color={VIO} size={46}>Case 2: top and bottom differ</TagAt>
        </div>
        <Eq x={LX - 200} y={718} size={58} parts={[{ tex: '4 \\times 3 \\times 3', start: s(4, 0.15) }, { tex: '= 36', start: s(4, 0.65), color: GREEN }]} />
        <Eq x={RX - 280} y={718} size={58} parts={[{ tex: '4 \\times 3 \\times 2 \\times 2', start: s(7, 0.15) }, { tex: '= 48', start: s(7, 0.65), color: VIO }]} />
      </div>
      <EqC x={960} y={400} size={72} end={s(9, 0)} parts={[{ tex: '36 + 48', start: s(8, 0.05) }, { tex: '= 84', start: s(8, 0.4), color: GREEN }]} />
      <EqC x={960} y={140} size={78} parts={[{ tex: '\\dfrac{84}{256}', start: s(9, 0.1) }, { tex: '= \\dfrac{84 \\div 4}{256 \\div 4}', start: s(9, 0.55) }]} />
      <EqC x={960} y={420} size={78} parts={[{ tex: '= \\dfrac{21}{64}', start: s(10, 0.5), color: GREEN }]} />
      <div style={{ opacity: ease(f, s(9, 0.3), 12) }}>
        <ChoiceRow x={470} y={660} start={() => 0} win={s(10, 0.84)} />
      </div>
      <Answer x={1620} y={420} start={s(10, 0.88)}>C</Answer>
    </>
  );
};

// ---- Solution 2: unroll the ring ----
const BX = (i: number) => 330 + i * 420;
const BY = 400;
const NAMES = ['top', 'right', 'bottom', 'left'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cx = 960;
  const cy = 440;
  const r = 250;
  const move = [0, 1, 2, 3].map((i) => ease(f, s(1, 0.08 + i * 0.17), 22));
  const wt = (i: number): Wt => {
    const [ax, ay] = anchor(cx, cy, r, i, 0.5);
    const p = move[i];
    return { tx: (BX(i) - ax) * p, ty: (BY - ay) * p, sc: 1 - 0.45 * p, o: 1 };
  };
  const E6 = s(6, 0);
  const E7 = s(8, 0);
  const row1 = fadeTo(f, E6, 0, 10);
  const row2 = fadeTo(f, E7, 0, 10);
  const boxesO = fadeTo(f, s(10, 0), 0, 12);
  const paintT = [0.05, 0.2, 0.35, 0.5].map((t) => s(6, t));
  const fills: (number | null)[] = [0, 1, 2, 0].map((v, i) => (f >= paintT[i] ? v : null));
  const fp = paintT.map((t) => ease(f, t, 8));
  const cutO = ease(f, s(0, 0.25), 12) * fadeTo(f, s(1, 0.1), 0, 10);
  const nw = corner(cx, cy, r, 3);
  const arcO = ease(f, s(5, 0.55), 14);
  const hiB = ease(f, s(7, 0.2), 10) * fadeTo(f, s(8, 0), 0, 10) * row2;
  const hiTR = ease(f, s(7, 0.45), 10) * fadeTo(f, s(8, 0), 0, 10) * row2;
  return (
    <>
      <div style={{ opacity: boxesO, position: 'absolute', inset: 0 }}>
        <Stage>
          {/* row of boxes */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={move[i]}>
              <rect x={BX(i) - 120} y={BY - 100} width={240} height={200} rx={26} fill={C.card} stroke={GREY} strokeWidth={4} />
            </g>
          ))}
          {/* spinner / wedges */}
          <Spinner cx={cx} cy={cy} r={r} fills={fills} fp={fp} wt={wt} hub={fadeTo(f, s(1, 0.1), 0, 10)} />
          {/* cut mark */}
          <g opacity={cutO}>
            <line x1={nw[0] + 10} y1={nw[1] + 10} x2={nw[0] - 70} y2={nw[1] - 70} stroke={VIO} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
          </g>
          <Lbl p={[nw[0] - 175, nw[1] - 100]} text="cut here" color={VIO} o={cutO} size={52} />
          {/* labels */}
          {[0, 1, 2, 3].map((i) => (
            <Lbl key={i} p={[BX(i), BY + 150]} text={NAMES[i]} o={move[i]} size={50} />
          ))}
          {/* neighbour arrows */}
          {[0, 1, 2].map((i) => (
            <Arrow key={i} a={[BX(i) + 132, BY]} b={[BX(i + 1) - 132, BY]} color={GREEN} o={ease(f, s(2, 0.2 + i * 0.22), 10) * row1} w={9} />
          ))}
          {/* chips 4 3 3 3 */}
          {['4', '3', '3', '3'].map((t, i) => (
            <NumChip key={i} p={[BX(i), BY + 235]} t={s(3, 0.1 + i * 0.2)} text={t} end={E6} />
          ))}
          {/* the closing arc */}
          <g opacity={arcO}>
            <path d={`M ${BX(3)} ${BY - 106} C ${BX(3)} 120, ${BX(0)} 120, ${BX(0)} ${BY - 106}`} fill="none" stroke={C.red} strokeWidth={9} strokeDasharray="22 14" strokeLinecap="round" />
            <polygon points={`${BX(0)},${BY - 100} ${BX(0) - 22},${BY - 138} ${BX(0) + 22},${BY - 138}`} fill={C.red} />
          </g>
          <XS x={960} y={163} s={30} o={ease(f, s(6, 0.72), 8) * row2} />
          {/* bad-row notes */}
          <Lbl p={[BX(3), BY + 235]} text="= top" color={C.red} size={50} o={ease(f, s(6, 0.6), 10) * row2} />
          {['4', '3', '2'].map((t, i) => (
            <NumChip key={i} p={[BX(i), BY + 235]} t={s(8, 0.2 + i * 0.25)} text={t} />
          ))}
          {/* bottom must differ from right and top */}
          {[2].map((i) => (
            <rect key={i} x={BX(i) - 126} y={BY - 106} width={252} height={212} rx={30} fill="none" stroke={VIO} strokeWidth={9} opacity={hiB} />
          ))}
          {[0, 1].map((i) => (
            <rect key={i} x={BX(i) - 126} y={BY - 106} width={252} height={212} rx={30} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="14 10" opacity={hiTR} />
          ))}
        </Stage>
        <TagAt x={BX(2)} y={BY + 235} start={s(7, 0.2)} end={s(8, 0.15)} color={C.red} size={44}>must differ from both</TagAt>
        <TagAt x={960} y={232} start={s(5, 0.55)} end={s(6, 0.6)} color={C.red} size={52}>left touches top!</TagAt>
        <Eq x={330} y={700} size={60} end={s(9, 0)} parts={[{ tex: '4 \\times 3 \\times 3 \\times 3', start: s(4, 0.15) }, { tex: '= 108', start: s(4, 0.7), color: GREEN }]} />
        <Eq x={1160} y={700} size={60} label="bad rows" labelColor={C.red} parts={[{ tex: '4 \\times 3 \\times 2', start: s(8, 0.4) }, { tex: '= 24', start: s(8, 0.82), color: C.red }]} end={s(9, 0)} />
      </div>
      <EqC x={880} y={700} size={72} parts={[{ tex: '108 - 24', start: s(9, 0.1) }, { tex: '= 84', start: s(9, 0.55), color: GREEN }]} />
      <div style={{ position: 'absolute', left: 1330, top: 705, ...fadeUp(f, s(9, 0.78)), display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 900, color: GREEN, whiteSpace: 'nowrap' }}>
        <svg width={54} height={54} viewBox="-30 -30 60 60">
          <CK x={0} y={0} s={27} />
        </svg>
        same answer
      </div>
      <TagAt x={960} y={290} start={s(10, 0.3)} color={GREEN} size={56} bg={C.card}>cases: small rings</TagAt>
      <TagAt x={960} y={450} start={s(10, 0.6)} color={VIO} size={56} bg={C.card}>unroll: bigger rings</TagAt>
    </>
  );
};

// ---- Traps ----
const RY = 400; // y of the unrolled row
const RX = (i: number) => 360 + i * 330;
const RARC = `M ${RX(3)} ${RY - 62} C ${RX(3)} ${RY - 210}, ${RX(0)} ${RY - 210}, ${RX(0)} ${RY - 62}`;

const MiniRow: React.FC<{ arrows: (k: number) => number; arrowLabel?: boolean }> = ({ arrows, arrowLabel }) => (
  <>
    <Stage>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={RX(i) - 100} y={RY - 55} width={200} height={110} rx={22} fill={C.card} stroke={GREY} strokeWidth={4} />
          <text x={RX(i)} y={RY + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">
            {NAMES[i]}
          </text>
        </g>
      ))}
      {[0, 1, 2].map((k) => (
        <Arrow key={k} a={[RX(k) + 104, RY]} b={[RX(k + 1) - 104, RY]} color={GREEN} w={8} o={arrows(k)} />
      ))}
    </Stage>
    {arrowLabel &&
      [0, 1, 2].map((k) => <TexAt key={k} x={RX(k) + 165} y={RY + 75} start={0} tex="\dfrac{3}{4}" size={40} color={C.ink} />)}
  </>
);

const Hdr: React.FC<{ letter: string; tex: string; start: number }> = ({ letter, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 125, display: 'flex', alignItems: 'center', gap: 20, background: C.red, color: '#fff', borderRadius: 40, padding: '8px 34px', fontSize: 46, fontWeight: 900, ...fadeUp(f, start) }}>
      Choice {letter}
      <Tex tex={tex} size={52} color="#fff" />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const gp = (t: number) => ease(f, t, 10);
  return (
    <>
      {/* D */}
      <Win a={0} b={s(2, 0)}>
        <Hdr letter="D" tex="\tfrac{27}{64}" start={4} />
        <MiniRow arrows={(k) => gp(s(0, 0.4 + k * 0.15))} />
        <Stage>
          <path d={RARC} fill="none" stroke={GREY} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={gp(s(1, 0.3))} />
          <XS x={855} y={RY - 160} s={26} o={gp(s(1, 0.35))} />
        </Stage>
        <TagAt x={855} y={RY - 105} start={s(1, 0.4)} color={C.red} size={48}>forgot this border</TagAt>
        <EqC x={960} y={560} size={72} parts={[{ tex: '\\dfrac{108}{256}', start: s(1, 0.05), color: C.red }, { tex: '= \\dfrac{27}{64}', start: s(1, 0.28), color: C.red }]} />
      </Win>
      {/* A */}
      <Win a={s(2, 0)} b={s(4, 0)}>
        <Hdr letter="A" tex="\tfrac{3}{32}" start={s(2, 0)} />
        <Stage>
          <Spinner cx={420} cy={510} r={190} fills={[0, 1, 2, 3]} fp={[0, 1, 2, 3].map((i) => ease(f, s(2, 0.1 + i * 0.12), 10))} />
          <Spinner cx={1580} cy={520} r={150} fills={[0, 1, 0, 2]} o={ease(f, s(3, 0.55), 12)} />
          <CK x={1750} y={385} s={34} o={ease(f, s(3, 0.8), 10)} />
        </Stage>
        <TagAt x={420} y={765} start={s(2, 0.45)} color={C.red} size={46}>all 4 different</TagAt>
        <Eq x={800} y={360} size={64} parts={[{ tex: '4 \\times 3 \\times 2 \\times 1 = 24', start: s(3, 0.12) }]} />
        <Eq x={800} y={500} size={64} parts={[{ tex: '\\dfrac{24}{256} = \\dfrac{3}{32}', start: s(3, 0.3), color: C.red }]} />
        <TagAt x={1580} y={735} start={s(3, 0.7)} color={GREEN} size={42}>top = bottom is allowed</TagAt>
      </Win>
      {/* B */}
      <Win a={s(4, 0)} b={s(5, 0)}>
        <Hdr letter="B" tex="\tfrac{81}{256}" start={s(4, 0)} />
        <Stage>
          <Spinner cx={440} cy={430} r={160} glow={[1, 1, 1, 1].map((_, b) => ease(f, s(4, 0.2 + b * 0.12), 10))} />
        </Stage>
        {[0, 1, 2, 3].map((b) => {
          const q = corner(440, 430, 160, b);
          const p: Pt = [440 + (q[0] - 440) * 0.68, 430 + (q[1] - 430) * 0.68];
          return (
            <CT key={b} x={p[0]} y={p[1]} start={s(4, 0.22 + b * 0.12)} style={{ background: C.card, borderRadius: 24, padding: '2px 14px', border: `4px solid ${GREEN}` }}>
              <Tex tex="\dfrac{3}{4}" size={44} />
            </CT>
          );
        })}
        <EqC x={440} y={630} size={56} parts={[{ tex: '\\left(\\dfrac{3}{4}\\right)^4 = \\dfrac{81}{256}', start: s(4, 0.7), color: C.red }]} />
      </Win>
      <Win a={s(5, 0)} b={s(7, 0)}>
        <Hdr letter="B" tex="\tfrac{81}{256}" start={s(5, 0)} />
        <MiniRow arrows={(k) => gp(s(5, 0.05 + k * 0.12))} arrowLabel />
        <Stage>
          <g opacity={gp(s(6, 0.1))}>
            <path d={RARC} fill="none" stroke={C.red} strokeWidth={9} strokeDasharray="22 14" strokeLinecap="round" />
            <polygon points={`${RX(0)},${RY - 55} ${RX(0) - 22},${RY - 93} ${RX(0) + 22},${RY - 93}`} fill={C.red} />
          </g>
        </Stage>
        <EqC x={960} y={570} size={54} parts={[{ tex: '\\left(\\dfrac{3}{4}\\right)^3 = \\dfrac{108}{256}', start: s(5, 0.6) }]} />
        <TagAt x={860} y={RY - 105} start={s(6, 0.2)} color={C.red} size={46}>the 4th border closes the loop</TagAt>
        <TagAt x={960} y={795} start={s(6, 0.55)} color={C.red} size={56} bg={C.card}>84 of 108 rows pass</TagAt>
      </Win>
      {/* E */}
      <Win a={s(7, 0)}>
        <Hdr letter="E" tex="\tfrac{3}{4}" start={s(7, 0)} />
        <Stage>
          <Spinner cx={440} cy={500} r={200} glow={[ease(f, s(7, 0.12), 10), ease(f, s(7, 0.6), 10), ease(f, s(7, 0.66), 10), ease(f, s(7, 0.72), 10)]} gc={[GREEN, C.red, C.red, C.red]} />
        </Stage>
        <TexAt x={1180} y={420} start={s(7, 0.2)} tex="\dfrac{3}{4}" size={140} color={C.red} />
        <TagAt x={1250} y={710} start={s(7, 0.62)} color={GREEN} size={60}>4 borders to check</TagAt>
      </Win>
    </>
  );
};

// ---- Variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={640} y={160} color={VIO} style={fadeUp(f, 0)}>Your turn</Pill>
      <div style={{ position: 'absolute', left: 640, top: 250, width: 1160, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 54, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Same spinner, only <span style={{ color: VIO }}>3 colors</span>.
        <br />
        <Mark on={at(scene, 1, 0.2)}>P(no neighbors match) = ?</Mark>
      </div>
      <Stage>
        <Spinner cx={330} cy={430} r={210} />
        <Tray x={230} y={740} r={36} gap={100} n={3} o={ease(f, at(scene, 0, 0.5), 12)} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="Same spinner, 3 colors" text="No two neighbors the same color?" colors={3} />;

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const c1 = f >= s(1, 0) && f < s(2, 0);
  const c2 = f >= s(2, 0);
  const fills: (number | null)[] = c2 ? [0, null, 1, null] : c1 ? [0, null, 0, null] : [null, null, null, null];
  const X = 700;
  return (
    <>
      <Stage>
        <Spinner cx={330} cy={400} r={200} fills={fills} />
        <Tray x={230} y={700} r={34} gap={100} n={3} />
      </Stage>
      <Eq x={X} y={130} size={58} label="all ways" parts={[{ tex: '3 \\times 3 \\times 3 \\times 3 = 81', start: s(0, 0.5) }]} />
      <Eq x={X} y={215} size={58} label="case 1" labelColor={GREEN} parts={[{ tex: '3 \\times 2 \\times 2', start: s(1, 0.4) }, { tex: '= 12', start: s(1, 0.85), color: GREEN }]} />
      <Eq x={X} y={300} size={58} label="case 2" labelColor={VIO} parts={[{ tex: '3 \\times 2 \\times 1 \\times 1', start: s(2, 0.45) }, { tex: '= 6', start: s(2, 0.85), color: VIO }]} />
      <Eq x={X} y={385} size={58} label="good" parts={[{ tex: '12 + 6', start: s(3, 0.2) }, { tex: '= 18', start: s(3, 0.65), color: GREEN }]} />
      <Eq x={X} y={465} size={58} label="chance" parts={[{ tex: '\\dfrac{18}{81}', start: s(4, 0.1) }, { tex: '= \\dfrac{2}{9}', start: s(4, 0.55), color: GREEN }]} />
      <Eq x={X} y={620} size={54} label="check" parts={[{ tex: '3 \\times 2 \\times 2 \\times 2 = 24', start: s(5, 0.5) }]} />
      <Eq x={X} y={685} size={54} label="bad rows" labelColor={C.red} parts={[{ tex: '3 \\times 2 \\times 1 = 6', start: s(6, 0.12), color: C.red }]} />
      <Eq x={X + 204} y={750} size={54} parts={[{ tex: '24 - 6 = 18', start: s(6, 0.6) }]} />
      <div style={{ position: 'absolute', left: X + 204 + 400, top: 752, ...fadeUp(f, s(6, 0.85)) }}>
        <svg width={64} height={64} viewBox="-34 -34 68 68">
          <CK x={0} y={0} s={32} />
        </svg>
      </div>
      <Answer x={1660} y={500} start={s(4, 0.88)}>
        <Tex tex="\dfrac{2}{9}" size={96} color="#fff" />
      </Answer>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rows = [
    { text: '4-part ring? Split into cases: do opposite parts match?', color: GREEN },
    { text: 'Or unroll to a row, then take away the rows whose ends clash.', color: VIO },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 190 + i * 230, width: 1000, background: C.card, borderRadius: 28, padding: '30px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 900, color: r.color, lineHeight: 1.25, ...fadeUp(f, s(i, 0.15)) }}>
          {r.text}
        </div>
      ))}
      <Stage>
        <g opacity={ease(f, s(0, 0.5), 14)}>
          <Spinner cx={1400} cy={330} r={120} fills={[0, 1, 0, 2]} />
          <Spinner cx={1690} cy={330} r={120} fills={[0, 1, 2, 3]} />
          <Lbl p={[1400, 520]} text="top = bottom" size={42} color={GREEN} />
          <Lbl p={[1690, 520]} text="top ≠ bottom" size={42} color={VIO} />
        </g>
      </Stage>
      <EqC x={1000} y={680} size={78} parts={[{ tex: '\\dfrac{\\text{good ways}}{\\text{all ways}}', start: s(2, 0.02), color: GREEN }]} />
      <SignOff start={s(2, 0.52)} text="Keep spinning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-cases': Sol1Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the spinner with one part missing, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', 'neighbors', <span key="b" style={{ color: VIO }}>match?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Spinner cx={340} cy={270} r={240} fills={[0, 1, null, 2]} marks={[null, null, '?', null]} />
      <Tray x={125} y={590} r={44} gap={143} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
