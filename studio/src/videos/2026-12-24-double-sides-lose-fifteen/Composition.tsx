import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-double-sides-lose-fifteen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet; // outside angles
const RED = C.red;
const AMB = C.amber;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const OKC = (s: string) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const DEG = T`^\circ`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center && w ? 'center' : 'left' }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; dimFrom?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, dimFrom = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - ease(f, dimFrom, 10) * (1 - dim));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- geometry helpers ----------
type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
/** Pie wedge at c from angle a0 to a1 (degrees, SVG orientation: increasing = clockwise on screen). */
const wedge = (c: Pt, a0: number, a1: number, r: number) => {
  const p = (a: number): Pt => [c[0] + r * Math.cos(rad(a)), c[1] + r * Math.sin(rad(a))];
  const s = p(a0), e = p(a1);
  return `M${c[0]} ${c[1]} L${s[0]} ${s[1]} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e[0]} ${e[1]} Z`;
};

/** Polygon fragment (3 solid sides, dashed continuation) whose corners have interior angle `theta`, top side centred on the origin. */
const fragPts = (theta: number) => {
  const t = 180 - theta, L = 150, e = 0.6 * L;
  const P1: Pt = [-L / 2, 0], P2: Pt = [L / 2, 0];
  const P0: Pt = [P1[0] - L * Math.cos(rad(t)), P1[1] + L * Math.sin(rad(t))];
  const P3: Pt = [P2[0] + L * Math.cos(rad(t)), P2[1] + L * Math.sin(rad(t))];
  const Pm: Pt = [P0[0] - e * Math.cos(rad(2 * t)), P0[1] + e * Math.sin(rad(2 * t))];
  const P4: Pt = [P3[0] + e * Math.cos(rad(2 * t)), P3[1] + e * Math.sin(rad(2 * t))];
  return { t, L, P0, P1, P2, P3, Pm, P4 };
};
const FRAG_BOTTOM = 215; // y of the lowest dashed end (unscaled)

/** One fragment. The purple OUTSIDE wedge sits at the right-hand top corner (P2), on the extension of the side P3 -> P2. */
const Frag: React.FC<{ cx: number; cy: number; s: number; theta: number; outR: number; out: number; ticks: number; rayLen?: number; rayOut?: number }> = ({ cx, cy, s, theta, outR, out, ticks, rayLen = 70, rayOut }) => {
  const { t, P0, P1, P2, P3, Pm, P4 } = fragPts(theta);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const tick = (a: Pt, b: Pt) => {
    const m = mid(a, b);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    return <line key={`${a}`} x1={m[0] - 14 * Math.cos(ang)} y1={m[1] - 14 * Math.sin(ang)} x2={m[0] + 14 * Math.cos(ang)} y2={m[1] + 14 * Math.sin(ang)} stroke={AMB} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={ticks} />;
  };
  const ray: Pt = [P2[0] + rayLen * Math.cos(rad(180 + t)), P2[1] + rayLen * Math.sin(rad(180 + t))];
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <g opacity={out}>
        <path d={wedge(P2, 180, 180 + t, outR)} fill="rgba(123,97,255,0.32)" stroke={VIO} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      </g>
      <g opacity={rayOut ?? out}>
        <line x1={P2[0]} y1={P2[1]} x2={ray[0]} y2={ray[1]} stroke={VIO} strokeWidth={6} strokeDasharray="10 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
      <polyline points={`${Pm} ${P0}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="14 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <polyline points={`${P3} ${P4}`} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="14 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <polyline points={`${P0} ${P1} ${P2} ${P3}`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {tick(P0, P1)}{tick(P1, P2)}{tick(P2, P3)}
    </g>
  );
};

/** The off-scale fragment pair: corners 126° (n sides) and 133° (2n sides), never labelled. */
const FragPair: React.FC<{
  cx: number; cy: number; s: number; lab?: number; leftName?: string; rightName?: string; out?: number; tickAt?: number; hlRight?: number;
}> = ({ cx, cy, s, lab = 52, leftName = 'n sides', rightName = '2n sides', out = 1, tickAt = INF, hlRight = INF }) => {
  const f = useCurrentFrame();
  const dx = 380 * s;
  const tk = ease(f, tickAt, 12);
  const ly = cy + FRAG_BOTTOM * s + 20;
  const hl = ease(f, hlRight, 12);
  return (
    <div>
      <Svg>
        <Frag cx={cx - dx} cy={cy} s={s} theta={126} outR={52} out={out} ticks={tk} />
        <Frag cx={cx + dx} cy={cy} s={s} theta={133} outR={52} out={out} ticks={tk} />
      </Svg>
      <div style={{ position: 'absolute', left: cx - dx, top: ly, transform: 'translateX(-50%)', fontSize: lab, fontWeight: 800, whiteSpace: 'nowrap' }}>{leftName}</div>
      <div style={{ position: 'absolute', left: cx + dx, top: ly, transform: `translateX(-50%) scale(${1 + 0.12 * hl})`, fontSize: lab, fontWeight: 800, whiteSpace: 'nowrap', color: hl > 0.02 ? VIO : C.ink }}>{rightName}</div>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const NN = <i style={{ fontStyle: 'italic', fontWeight: 900 }}>n</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; gap?: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, gap = 15, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A {mk(m1, <>regular polygon has {NN} sides</>)}. Each of its exterior angles is {mk(m3, `${gap}° larger`)} than each exterior angle of a regular polygon with {mk(m2, <>2{NN} sides</>)}. What is {NN}?
    </div>
  );
};
const CHOICES = ['6', '8', '12', '15', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulses[i]) / 26));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The split bar: one purple bar (outside angle for n sides) cut into two halves, the right half = the gap. */
const SplitBar: React.FC<{
  x?: number; y?: number; w?: number; topAt?: number; topTxt?: string; splitAt?: number; leftTxt?: string; rightTxt?: string;
  rightVal?: [string, number]; leftVal?: [string, number]; wholeVal?: [string, number]; end?: number;
}> = ({ x = 300, y = 200, w = 1200, topAt = 0, topTxt = 'outside angle for n sides', splitAt = INF, leftTxt = '2n sides', rightTxt = 'gap', rightVal, leftVal, wholeVal, end = INF }) => {
  const f = useCurrentFrame();
  const h = 100, sp = ease(f, splitAt, 14);
  const val = (v: [string, number] | undefined, cx: number, color: string, size = 60) =>
    v && f >= v[1] ? <Label x={cx} y={y + h + 18} size={size} weight={900} color={color} start={v[1]}>{v[0]}</Label> : null;
  return (
    <>
      <Win from={topAt} to={end}>
        <Svg>
          <rect x={x} y={y} width={w} height={h} rx={20} fill={VIO} opacity={0.95} />
          <rect x={x + w / 2} y={y} width={w / 2} height={h} rx={0} fill={AMB} opacity={sp} />
          <rect x={x + w - 20} y={y} width={20} height={h} fill={AMB} opacity={sp} />
          <rect x={x + w / 2 - 3} y={y - 10} width={6} height={h + 20} fill="#fff" opacity={sp} />
        </Svg>
        <Label x={x} y={y - 78} center={false} size={52} weight={900} color={VIO} start={topAt}>{topTxt}</Label>
        {f >= splitAt && <Label x={x + w / 4} y={y + 14} size={52} weight={900} color="#fff" start={splitAt + 4}>{leftTxt}</Label>}
        {f >= splitAt && <Label x={x + (3 * w) / 4} y={y + 14} size={52} weight={900} color={C.ink} start={splitAt + 4}>{rightTxt}</Label>}
        {val(leftVal, x + w / 4, VIO)}
        {val(rightVal, x + (3 * w) / 4, AMB)}
        {wholeVal && f >= wholeVal[1] && (
          <>
            <Svg>
              <path d={`M${x} ${y + h + 100} V${y + h + 124} H${x + w} V${y + h + 100}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wholeVal[1], 10)} />
            </Svg>
            <Label x={x + w / 2} y={y + h + 134} size={64} weight={900} color={VIO} start={wholeVal[1]}>{wholeVal[0]}</Label>
          </>
        )}
      </Win>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <FragPair cx={960} cy={290} s={1.25} lab={64} />
    <Label x={960} y={140} size={60} weight={900} color={VIO} start={at(scene, 0, 0.6)}>outside angle: −15°</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [0.32, 0.46, 0.6, 0.74, 0.88].map((t) => at(scene, 3, t));
  return (
    <>
      <FragPair cx={lerp(960, 1470, k)} cy={lerp(290, 235, k)} s={lerp(1.25, 0.62, k)} lab={lerp(64, 48, k)} />
      <QCard y={170} w={960} sz={50} start={6} m1={at(scene, 1, 0.5)} m3={at(scene, 2, 0.5)} m2={at(scene, 2, 0.85)} />
      <ChoiceRow x={120} y={690} size={60} start={at(scene, 3)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, at(scene, 0, 0.65), 20);
  return (
    <>
      <Svg>
        <Frag cx={560} cy={320} s={1.7} theta={126} outR={52 + 18 * grow} out={ease(f, at(scene, 0, 0.65), 12)} rayLen={105} rayOut={ease(f, at(scene, 0, 0.35), 12)} ticks={0} />
      </Svg>
      <Label x={740} y={190} center={false} size={56} weight={900} color={VIO} start={at(scene, 0, 0.3)}>exterior angle</Label>
      <Label x={620} y={730} size={48} weight={800} color={C.muted} start={at(scene, 0, 0.1)}>stretch one side, see how far the next turns</Label>
      <Chip x={1000} y={400} start={at(scene, 1, 0.1)} color={VIO} soft size={54}><Tex tex={T`2n = \text{twice as many sides}`} size={54} color={VIO} /></Chip>
      <Chip x={1000} y={530} start={at(scene, 1, 0.6)} color={RED} soft size={54}>find <i>n</i> (the smaller one)</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={165} />
    <ChoiceRow x={60} y={455} size={54} />
    <FragPair cx={640} cy={635} s={0.5} lab={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-walk ----------
const PC: Pt = [620, 470];
const PR = 250;
const pv = (k: number): Pt => [PC[0] + PR * Math.cos(rad(-90 + 72 * k)), PC[1] + PR * Math.sin(rad(-90 + 72 * k))];
const hd = (k: number) => 36 + 72 * k; // heading of edge k (vertex k to k + 1)

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const arcT = [at(scene, 1, 0.55), 0, 0, 0, 0];
  const edgeS: number[] = [at(scene, 1, 0.2), 0, 0, 0, 0];
  const edgeE: number[] = [at(scene, 1, 0.5), 0, 0, 0, 0];
  for (let j = 1; j <= 4; j++) {
    edgeS[j] = L3 + 6 + (j - 1) * 32;
    edgeE[j] = edgeS[j] + 22;
    arcT[j] = edgeE[j];
  }
  const slide = ease(f, at(scene, 2, 0.62), 42);
  const CC: Pt = [1420, 330];
  let bx = pv(0)[0], by = pv(0)[1], bh = hd(0);
  for (let k = 0; k <= 4; k++) {
    const A = pv(k), B = pv((k + 1) % 5);
    if (f >= edgeS[k]) {
      const u = cl01((f - edgeS[k]) / (edgeE[k] - edgeS[k]));
      bx = lerp(A[0], B[0], u); by = lerp(A[1], B[1], u); bh = hd(k);
      const tu = cl01((f - edgeE[k]) / 10);
      if (f >= edgeE[k]) bh = hd(k) + 72 * tu;
    }
  }
  const bugOn = ease(f, at(scene, 1, 0.1), 8) * (1 - slide);
  const V = (k: number) => pv(k % 5);
  const sectors = [0, 1, 2, 3, 4].map((k) => {
    const v = V(k + 1);
    const on = f >= arcT[k];
    const g = ease(f, arcT[k], 10);
    const x = lerp(v[0], CC[0], slide), y = lerp(v[1], CC[1], slide), sc = lerp(1, 1.7, slide);
    return (
      <g key={k} opacity={on ? g : 0}>
        <g opacity={1 - slide}>
          <line x1={v[0]} y1={v[1]} x2={v[0] + 150 * Math.cos(rad(hd(k)))} y2={v[1] + 150 * Math.sin(rad(hd(k)))} stroke={VIO} strokeWidth={5} strokeDasharray="12 12" />
        </g>
        <g transform={`translate(${x} ${y}) scale(${sc})`}>
          <path d={wedge([0, 0], hd(k), hd(k) + 72, 76)} fill="rgba(123,97,255,0.30)" stroke={VIO} strokeWidth={4} />
        </g>
      </g>
    );
  });
  const poly = [0, 1, 2, 3, 4].map((k) => pv(k).join(',')).join(' ');
  return (
    <>
      <Svg>
        <polygon points={poly} fill="rgba(12,194,129,0.08)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" opacity={ease(f, 0, 10)} />
        {sectors}
        <g opacity={bugOn} transform={`translate(${bx} ${by}) rotate(${bh})`}>
          <circle r={19} fill={AMB} stroke="#fff" strokeWidth={4} />
          <polygon points="34,0 14,-12 14,12" fill={AMB} />
        </g>
      </Svg>
      <Label x={1010} y={215} center={false} size={56} weight={900} color={VIO} start={at(scene, 1, 0.55)} end={L3}>turn = outside angle</Label>
      <EqSplit x={1420} y={480} center parts={[[T`\text{all turns} = ${vc('360' + DEG)}`, at(scene, 2, 0.72)]]} size={64} />
      <EqSplit x={940} y={620} parts={[[T`\text{each outside angle} = \dfrac{${vc('360' + DEG)}}{${vc('n')}}`, at(scene, 3, 0.4)]]} size={64} />
    </>
  );
};

// ---------- sol1-half ----------
const polyPts = (n: number, cx: number, cy: number, r: number) =>
  Array.from({ length: n }, (_, k) => `${cx + r * Math.cos(rad(-90 + (360 / n) * k))},${cy + r * Math.sin(rad(-90 + (360 / n) * k))}`).join(' ');
const polyV = (n: number, cx: number, cy: number, r: number, k: number): Pt => [cx + r * Math.cos(rad(-90 + (360 / n) * k)), cy + r * Math.sin(rad(-90 + (360 / n) * k))];
/** Regular n-gon with its outside (turn) wedge at vertex 1, to scale. */
const PolyOut: React.FC<{ n: number; cx: number; cy: number; r: number; at0: number }> = ({ n, cx, cy, r, at0 }) => {
  const f = useCurrentFrame();
  const v = polyV(n, cx, cy, r, 1);
  const h0 = 180 / n, ex = 360 / n;
  const g = ease(f, at0, 12);
  return (
    <g>
      <polygon points={polyPts(n, cx, cy, r)} fill="rgba(12,194,129,0.08)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <g opacity={g}>
        <line x1={v[0]} y1={v[1]} x2={v[0] + 130 * Math.cos(rad(h0))} y2={v[1] + 130 * Math.sin(rad(h0))} stroke={VIO} strokeWidth={5} strokeDasharray="12 12" />
        <path d={wedge(v, h0, h0 + ex, 70)} fill="rgba(123,97,255,0.32)" stroke={VIO} strokeWidth={4} />
      </g>
    </g>
  );
};

const Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const cut = ease(f, at(scene, 0, 0.45), 24);
  const CCx = 560, CCy = 520, R = 190;
  const slice = (k: number, m: number, color: string, wd: number) => {
    const a = -90 + (360 / m) * k;
    return <line key={`${m}-${k}`} x1={CCx} y1={CCy} x2={CCx + R * Math.cos(rad(a))} y2={CCy + R * Math.sin(rad(a))} stroke={color} strokeWidth={wd} strokeLinecap="round" />;
  };
  const end6 = lineEnd(scene, 5);
  return (
    <>
      {/* L1: a lap cut into turns, each cut in two */}
      <Win from={0} to={L2}>
        <Svg>
          <circle cx={CCx} cy={CCy} r={R} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={8} />
          {[0, 1, 2, 3, 4].map((k) => slice(k, 5, VIO, 6))}
          <g opacity={cut}>{[0, 1, 2, 3, 4].map((k) => {
            const a = -90 + 72 * k + 36;
            return <line key={k} x1={CCx} y1={CCy} x2={CCx + R * Math.cos(rad(a))} y2={CCy + R * Math.sin(rad(a))} stroke={AMB} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 12" />;
          })}</g>
        </Svg>
        <Label x={CCx} y={CCy - R - 70} size={52} weight={900} color={VIO} start={0}>one full lap</Label>
        <Label x={CCx} y={CCy + R + 20} size={52} weight={800} start={at(scene, 0, 0.5)}>twice as many turns</Label>
        <EqSplit x={1000} y={400} parts={[[T`\text{all turns} = ${vc('360' + DEG)}`, at(scene, 0, 0.72)]]} size={64} />
      </Win>
      {/* L2: square and octagon, to scale */}
      <Win from={L2} to={L3}>
        <Svg>
          <PolyOut n={4} cx={520} cy={430} r={170} at0={at(scene, 1, 0.45)} />
          <PolyOut n={8} cx={1330} cy={430} r={190} at0={at(scene, 1, 0.8)} />
        </Svg>
        <Label x={520} y={660} size={56} weight={900} color={VIO} start={at(scene, 1, 0.45)}>{'square: 90°'}</Label>
        <Label x={1330} y={660} size={56} weight={900} color={VIO} start={at(scene, 1, 0.8)}>{'octagon: 45°'}</Label>
        <Label x={925} y={410} size={72} weight={900} color={AMB} start={at(scene, 1, 0.2)}>½</Label>
      </Win>
      {/* L3-L7: the split bar */}
      <SplitBar topAt={L3} splitAt={at(scene, 2, 0.15)} rightVal={['15°', at(scene, 2, 0.6)]} leftVal={['15°', at(scene, 3, 0.2)]} wholeVal={['30°', at(scene, 3, 0.6)]} />
      <EqSplit x={140} y={545} parts={[[T`360 \div 30 =`, at(scene, 4, 0.55)], [T`?`, at(scene, 4, 0.75)]]} size={64} end={L6} />
      <EqSplit x={140} y={545} parts={[[T`360 \div 30 =`, L6], [T`${OKC('12')}`, L6]]} size={64} />
      <EqSplit x={1000} y={510} parts={[[T`n = ${OKC('12')}`, L6]]} size={96} />
      <ChoiceRow x={140} y={745} size={48} start={L6} greenAt={L6} />
      <Win from={L7}>
        <EqSplit x={140} y={645} size={56} parts={[[T`360 \div 24 =`, at(scene, 6, 0.4)], [T`${vc('15' + DEG)}`, at(scene, 6, 0.5)]]} end={INF} />
        <EqSplit x={1000} y={645} size={56} parts={[[T`30 - 15 =`, at(scene, 6, 0.75)], [T`${vc('15' + DEG)}`, at(scene, 6, 0.85)]]} />
      </Win>
      <Confetti x={1000} y={320} start={L6 + 2} seed={4} />
      <Chime start={end6} />
    </>
  );
};

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const end4 = lineEnd(scene, 3);
  return (
    <>
      <Label x={100} y={140} center={false} size={60} weight={900} color={GRN} start={0} end={L5}>Write one equation</Label>
      <Win from={0} to={L5}>
        <EqSplit x={100} y={250} size={60} parts={[[T`${vc('\\dfrac{360}{n}')}`, at(scene, 0, 0.35)]]} />
        <Label x={235} y={262} center={false} size={48} weight={800} color={C.muted} start={at(scene, 0, 0.35)}>n sides</Label>
        <Label x={640} y={262} center={false} size={48} weight={800} color={C.muted} start={at(scene, 0, 0.65)}>2n sides</Label>
        <EqSplit x={500} y={250} size={60} parts={[[T`${vc('\\dfrac{360}{2n}')}`, at(scene, 0, 0.65)]]} />
        <EqSplit x={100} y={450} size={60} parts={[[T`\dfrac{360}{2n} = \dfrac{180}{n}`, at(scene, 1, 0.4)]]} />
        <EqSplit x={100} y={650} size={60} parts={[[T`\dfrac{360}{n} - \dfrac{180}{n} =`, at(scene, 2, 0.3)], [T`${vc('\\dfrac{180}{n}')}`, at(scene, 2, 0.75)]]} />
        <EqSplit x={1150} y={250} size={60} parts={[[T`\dfrac{180}{n} = 15`, at(scene, 3, 0.1)]]} />
        <EqSplit x={1150} y={430} size={60} parts={[[T`180 \div 15 =`, at(scene, 3, 0.45)], [T`${OKC('12')}`, at(scene, 3, 0.75)]]} />
        <EqSplit x={1150} y={560} size={100} parts={[[T`n = ${OKC('12')}`, at(scene, 3, 0.85)]]} />
      </Win>
      <Label x={960} y={380} size={72} weight={900} color={VIO} start={L5 + 4} w={1500}>When to use it</Label>
      <Chip x={960} y={520} center start={at(scene, 4, 0.5)} color={VIO} soft size={56}>side counts that aren’t double</Chip>
      <Chime start={end4} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; from: number; to: number; dimFrom: number; title: string; children: React.ReactNode }> = ({ x, y, w, h, from, to, dimFrom, title, children }) => (
  <Win from={from} to={to} dim={0.45} dimFrom={dimFrom}>
    <Card x={x} y={y} w={w} h={h} start={0} color={RED} />
    <Label x={x + 40} y={y + 14} center={false} size={60} weight={900} color={RED} start={0}>{title}</Label>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const END = scene.frames;
  return (
    <>
      <TrapCard x={60} y={160} w={880} h={310} from={L(0)} to={END} dimFrom={L(2)} title="E · 24">
        <EqSplit x={100} y={250} size={56} parts={[[T`2n = 24`, L(0, 0.4)], [W('the other polygon'), L(0, 0.6)]]} />
        <EqSplit x={100} y={340} size={56} parts={[[T`360 \div 15 = 24`, L(1, 0.4)]]} />
        <Label x={640} y={345} center={false} size={50} weight={900} color={RED} start={L(1, 0.5)}>15 = gap</Label>
      </TrapCard>
      <TrapCard x={980} y={160} w={880} h={310} from={L(2)} to={END} dimFrom={L(3)} title="D · 15">
        <EqSplit x={1020} y={250} size={56} parts={[[T`15 = \text{gap}`, L(2, 0.25)]]} />
        <Label x={1020} y={345} center={false} size={50} weight={800} color={RED} start={L(2, 0.55)}>degrees, not sides</Label>
      </TrapCard>
      <TrapCard x={60} y={500} w={880} h={340} from={L(3)} to={END} dimFrom={L(5)} title="A · 6">
        <EqSplit x={100} y={590} size={52} parts={[[T`12 \div 2 = 6`, L(3, 0.55)]]} end={L(4)} />
        <EqSplit x={100} y={590} size={52} parts={[[T`6 \text{ sides: } 60${DEG}`, L(4, 0.2)]]} />
        <EqSplit x={100} y={665} size={52} parts={[[T`12 \text{ sides: } 30${DEG}`, L(4, 0.45)]]} />
        <EqSplit x={100} y={740} size={52} parts={[[T`${rc('\\text{gap } 30' + DEG)}`, L(4, 0.75)]]} />
      </TrapCard>
      <TrapCard x={980} y={500} w={880} h={340} from={L(5)} to={END} dimFrom={INF} title="B · 8">
        <EqSplit x={1020} y={590} size={52} parts={[[T`8 \text{ sides: } 45${DEG}`, L(5, 0.15)]]} />
        <EqSplit x={1020} y={665} size={52} parts={[[T`\text{gap} = \text{half of } 45${DEG}`, L(5, 0.4)]]} />
        <EqSplit x={1020} y={740} size={52} parts={[[T`${rc('\\text{gap} > 22' + DEG)}`, L(5, 0.7)]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard y={160} w={1500} sz={52} gap={20} start={0} m3={at(scene, 1, 0.1)} />
    <FragPair cx={960} cy={520} s={0.9} lab={52} hlRight={at(scene, 0, 0.7)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={165} gap={20} />
    <FragPair cx={640} cy={560} s={0.7} lab={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  return (
    <>
      <SplitBar splitAt={at(scene, 0, 0.1)} rightVal={['20°', at(scene, 0, 0.7)]} leftVal={['20°', at(scene, 1, 0.1)]} wholeVal={['40°', at(scene, 1, 0.25)]} />
      <EqSplit x={140} y={560} parts={[[T`360 \div 40 =`, at(scene, 1, 0.7)], [T`?`, at(scene, 1, 0.8)]]} size={64} end={at(scene, 2)} />
      <EqSplit x={140} y={560} parts={[[T`360 \div 40 =`, at(scene, 2)], [T`${OKC('9')}`, at(scene, 2)]]} size={64} />
      <EqSplit x={1000} y={540} parts={[[T`n = ${OKC('9')}`, at(scene, 2)]]} size={110} />
      <Confetti x={1000} y={320} start={at(scene, 2) + 2} seed={9} />
      <Win from={at(scene, 3)}>
        <EqSplit x={140} y={690} size={60} parts={[[T`360 \div 18 =`, at(scene, 3, 0.4)], [T`${vc('20' + DEG)}`, at(scene, 3, 0.5)]]} />
        <EqSplit x={1000} y={690} size={60} parts={[[T`40 - 20 =`, at(scene, 3, 0.75)], [T`${vc('20' + DEG)}`, at(scene, 3, 0.85)]]} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g = ease(f, 0, 14);
  return (
    <>
      <Win from={0} to={L2}>
        <Svg>
          <circle cx={960} cy={440} r={220} fill="rgba(123,97,255,0.14)" stroke={VIO} strokeWidth={9} opacity={g} />
        </Svg>
        <Label x={960} y={400} size={90} weight={900} color={VIO} start={at(scene, 0, 0.6)}>360°</Label>
        <Label x={960} y={700} size={56} weight={900} color={VIO} start={at(scene, 0, 0.3)}>outside angles of a regular polygon</Label>
      </Win>
      <SplitBar topAt={L2} splitAt={at(scene, 1, 0.3)} end={L3} />
      <SignOff start={at(scene, 2, 0.1)} text="Count your turns. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-walk': Walk,
  'sol1-half': Half,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale fragment pair with purple outside wedges. No degrees, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Turns', <span key="u" style={{ color: RED }}>More?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Frag cx={165} cy={200} s={0.87} theta={126} outR={75} out={1} rayLen={110} ticks={0} />
        <Frag cx={495} cy={200} s={0.87} theta={133} outR={75} out={1} rayLen={110} ticks={0} />
      </svg>
      <div style={{ position: 'absolute', left: 165, top: 400, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 800 }}>n</div>
      <div style={{ position: 'absolute', left: 495, top: 400, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 800 }}>2n</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
