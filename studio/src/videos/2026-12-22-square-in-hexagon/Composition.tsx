import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-22-square-in-hexagon';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GREEN = C.green;
const NAVY = '#1e3a8a';
const VIO = C.violet;
const AMB = C.amber;
const BLUE = C.blue;
const S3 = Math.sqrt(3);

type Pt = [number, number];
const HEX: Pt[] = [[800, 480], [650, 220.2], [350, 220.2], [200, 480], [350, 739.8], [650, 739.8]];
const O: Pt = [500, 480];
const H = (300 * (3 - S3)) / 2; // 190.19: half side of the answer square
const pstr = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');
const sqr = (cx: number, cy: number, h: number): Pt[] => [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]];
const L = (scene: Parameters<SceneComponent>[0]['scene'], i: number, t = 0) => at(scene, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ------------------------------------------------------------------ building blocks
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const HexFig: React.FC<{ o?: number; fill?: string; w?: number }> = ({ o = 1, fill = '#ffffff', w = 7 }) => (
  <polygon points={pstr(HEX)} fill={fill} stroke={NAVY} strokeWidth={w} strokeLinejoin="round" opacity={o} />
);

/** The part of polygon `pts` that sticks out of the hexagon, shaded red. */
const Poke: React.FC<{ id: string; pts: Pt[]; o: number; shape?: Pt[] }> = ({ id, pts, o, shape = HEX }) =>
  o <= 0 ? null : (
    <g>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
          <polygon points={pstr(shape)} fill="#000" />
        </mask>
      </defs>
      <polygon points={pstr(pts)} fill={RED} fillOpacity={0.7 * o} mask={`url(#${id})`} />
    </g>
  );

const Dots: React.FC<{ pts: Pt[]; color: string; r?: number; o?: number }> = ({ pts, color, r = 14, o = 1 }) => (
  <>{pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />)}</>
);

const DblArrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const head = (p: Pt, s: number) => {
    const bx = p[0] - s * ux * 26, by = p[1] - s * uy * 26;
    return `${p[0]},${p[1]} ${bx - uy * 12},${by + ux * 12} ${bx + uy * 12},${by - ux * 12}`;
  };
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={head(a, -1)} fill={color} />
      <polygon points={head(b, 1)} fill={color} />
    </g>
  );
};

const arcPath = (c: Pt, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] + r * Math.sin((a * Math.PI) / 180)}`;
  return `M ${p(a0)} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${p(a1)}`;
};

const RightAngle: React.FC<{ at: Pt; dx: number; dy: number; s?: number; color?: string; o?: number }> = ({ at: p, dx, dy, s = 26, color = C.ink, o = 1 }) => (
  <path d={`M ${p[0] + dx * s} ${p[1]} L ${p[0] + dx * s} ${p[1] + dy * s} L ${p[0]} ${p[1] + dy * s}`} fill="none" stroke={color} strokeWidth={4} opacity={o} />
);

/** Maths label centred on a point. */
const TL: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; bg?: boolean }> = ({ x, y, tex, start, end, size = 48, color = C.ink, bg }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', ...(bg ? { background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '0 12px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 54, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 18px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type RowItem = { tex: string; start: number; end?: number; size?: number; h: number; color?: string; box?: string };
/** Equation rows stacked top to bottom; every row keeps its slot, so nothing overlaps. */
const Rows: React.FC<{ x: number; y: number; items: RowItem[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
      {items.map((it, i) => {
        const o = win(f, it.start, it.end);
        return (
          <div key={i} style={{ height: it.h, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            <div style={it.box ? { border: `5px solid ${it.box}`, background: `${it.box}22`, borderRadius: 16, padding: '0 18px' } : undefined}>
              <Tex tex={it.tex} size={it.size ?? 52} color={it.color} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 44, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, solid, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12 }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 46, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

const QUESTION = 'A regular hexagon has side length 1. What is the side length of the largest square that fits inside it?';
const CH = ['\\dfrac{\\sqrt3}{2}', '3-\\sqrt3', '\\sqrt2', '2\\sqrt3-2', '\\sqrt3'];
const ChoiceRows: React.FC<{ x: number; y: number; step?: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
      {CH.map((t, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 18, padding: '4px 26px', minWidth: 330, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800, width: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const TypeChoice: React.FC<{ letter: string; tex: string; color: string; start: number; end?: number; x?: number; y?: number }> = ({ letter, tex, color, start, end, x = 940, y = 130 }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} solid size={52}>
    <span style={{ fontSize: 44 }}>{letter}</span>
    <Tex tex={tex} size={58} color="#fff" />
  </Chip>
);

// ------------------------------------------------------------------ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sqS = Math.min(1, pop(f, L(scene, 0, 0.2), 30));
  const pk = ease(f, L(scene, 1, 0.05), 14);
  const ghost = ease(f, L(scene, 1, 0.5), 16);
  const wob = 1 + 0.05 * Math.sin(f * 0.6) * pk * (1 - ghost);
  const sq = sqr(500, 480, 259.8);
  const sqO = (1 - 0.72 * ghost) * sqS;
  return (
    <>
      <Layer>
        <HexFig />
        <polygon points={pstr(sq)} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="22 14" opacity={sqO} />
        <g transform={`translate(500 480) scale(${wob}) translate(-500 -480)`}>
          <Poke id="pk-intro" pts={sq} o={pk * (1 - ghost)} />
        </g>
        <DblArrow a={[500, 739.8]} b={[500, 220.2]} color={RED} o={win(f, L(scene, 0, 0.35)) * (1 - ghost)} />
      </Layer>
      <TL x={560} y={480} tex="\sqrt3" size={68} color={RED} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.5)} bg />
      <Lbl x={500} y={400} w={200} align="center" start={L(scene, 1, 0.55)} size={190} color={RED} weight={900}>?</Lbl>
      <Chip x={950} y={250} start={L(scene, 0, 0.3)} color={RED} solid size={72}>
        <Tex tex="\sqrt3" size={76} color="#fff" /> ?
      </Chip>
      <Card x={950} y={420} w={820} start={L(scene, 1, 0.1)} color={RED}>Its corners stick out!</Card>
    </>
  );
};

// ------------------------------------------------------------------ question
const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 2, 0.28), L(scene, 2, 0.5), L(scene, 2, 0.76), L(scene, 3, 0.15), L(scene, 3, 0.6)];
  return (
    <>
      <Layer><HexFig /></Layer>
      <TL x={500} y={180} tex="1" size={56} start={L(scene, 0, 0.55)} />
      <Card x={900} y={100} w={960} size={46} start={L(scene, 0, 0.1)}>{QUESTION}</Card>
      <ChoiceRows x={920} y={320} start={(i) => sh[i]} />
    </>
  );
};

// ------------------------------------------------------------------ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sides = HEX.map((p, i) => {
    const q = HEX[(i + 1) % 6];
    const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const d: Pt = [m[0] - 500, m[1] - 480];
    const n = Math.hypot(d[0], d[1]);
    return [m[0] + (d[0] / n) * 44, m[1] + (d[1] / n) * 44] as Pt;
  });
  const arcs = HEX.map((p, i) => {
    const a = HEX[(i + 5) % 6], b = HEX[(i + 1) % 6];
    const a0 = (Math.atan2(a[1] - p[1], a[0] - p[0]) * 180) / Math.PI;
    let a1 = (Math.atan2(b[1] - p[1], b[0] - p[0]) * 180) / Math.PI;
    let d = a1 - a0;
    while (d > 180) d -= 360;
    while (d < -180) d += 360;
    a1 = a0 + d;
    return arcPath(p, 44, a0, a1);
  });
  return (
    <>
      <Layer>
        <HexFig />
        {arcs.map((d, i) => <path key={i} d={d} fill="none" stroke={VIO} strokeWidth={6} opacity={win(f, L(scene, 0, 0.5 + i * 0.05))} />)}
      </Layer>
      {sides.map((p, i) => <TL key={i} x={p[0]} y={p[1]} tex="1" size={48} start={L(scene, 0, 0.1 + i * 0.07)} />)}
      <TL x={685} y={480} tex="120^\circ" size={44} color={VIO} start={L(scene, 0, 0.62)} bg />
      <Chip x={950} y={200} start={L(scene, 1, 0.05)} color={GREEN} size={46}>inside · touching is OK</Chip>
      <Chip x={950} y={330} start={L(scene, 1, 0.55)} color={VIO} solid size={46}>goal: the largest side</Chip>
    </>
  );
};

// ------------------------------------------------------------------ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Layer><HexFig /></Layer>
    <Card x={880} y={90} w={980} size={40} start={0}>{QUESTION}</Card>
    <ChoiceRows x={900} y={300} step={104} start={() => 0} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ------------------------------------------------------------------ sol1-grow
const SPOKE_COL = '#9aa3b5';
const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.3), b = L(scene, 2, 0);
  const g = ease(f, a, b - a);
  const half = 24 + (H - 24) * g;
  const sqO = ease(f, L(scene, 1, 0.1), 8);
  const pulse = 14 + 5 * Math.sin(f * 0.45);
  const corners = sqr(500, 480, H);
  const hi = win(f, L(scene, 0, 0.25), L(scene, 1, 0.2));
  const sp = ease(f, L(scene, 3, 0.35), 24);
  return (
    <>
      <Layer>
        <HexFig />
        {HEX.map((p, i) => <line key={i} x1={500} y1={480} x2={500 + (p[0] - 500) * sp} y2={480 + (p[1] - 480) * sp} stroke={SPOKE_COL} strokeWidth={4} strokeDasharray="10 9" />)}
        <line x1={350} y1={220.2} x2={650} y2={220.2} stroke={BLUE} strokeWidth={14} opacity={hi} strokeLinecap="round" />
        <line x1={350} y1={739.8} x2={650} y2={739.8} stroke={BLUE} strokeWidth={14} opacity={hi} strokeLinecap="round" />
        <polygon points={pstr(sqr(500, 480, half))} fill={GREEN} fillOpacity={0.22} stroke={GREEN} strokeWidth={8} opacity={sqO} strokeLinejoin="round" />
        <Dots pts={corners} color={AMB} r={pulse} o={win(f, L(scene, 2, 0.12))} />
        <DblArrow a={[470, 220.2]} b={[470, 289.8]} color={BLUE} o={win(f, L(scene, 2, 0.4))} w={5} />
        <DblArrow a={[470, 670.2]} b={[470, 739.8]} color={BLUE} o={win(f, L(scene, 2, 0.4))} w={5} />
        <circle cx={500} cy={480} r={9} fill={NAVY} opacity={sp} />
      </Layer>
      <Lbl x={500} y={228} start={L(scene, 2, 0.45)} size={36} color={BLUE}>room</Lbl>
      <Lbl x={500} y={690} start={L(scene, 2, 0.45)} size={36} color={BLUE}>room</Lbl>
      <TL x={742} y={450} tex="1" size={50} start={L(scene, 3, 0.55)} color={NAVY} />
      <Chip x={950} y={150} start={L(scene, 0, 0.3)} color={BLUE} size={44}>top and bottom sides level</Chip>
      <Chip x={950} y={260} start={L(scene, 1, 0.3)} color={GREEN} size={44}>square in the middle · sides level</Chip>
      <Chip x={950} y={370} start={L(scene, 2, 0.1)} color={RED} solid size={44}>stuck on the slanted sides!</Chip>
      <Card x={950} y={510} w={880} start={L(scene, 3, 0.2)} color={NAVY}>
        6 equilateral triangles
        <div style={{ fontSize: 42, color: C.muted }}>center to each corner = 1</div>
      </Card>
    </>
  );
};

// ------------------------------------------------------------------ sol1-triangle
const P: Pt = [690.2, 289.8], F: Pt = [690.2, 480], R: Pt = [800, 480];
const FigAnswer: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <HexFig />
    <polygon points={pstr(sqr(500, 480, H))} fill={GREEN} fillOpacity={0.2} stroke={GREEN} strokeWidth={8} strokeLinejoin="round" opacity={o} />
  </>
);
const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mirror = win(f, L(scene, 3, 0.1));
  const arcs = ease(f, L(scene, 3, 0.45), 14);
  const tri = win(f, L(scene, 4, 0.2));
  const leg = win(f, L(scene, 5, 0.15));
  return (
    <>
      <Layer>
        <FigAnswer />
        <line x1={200} y1={480} x2={800} y2={480} stroke={mirror > 0 ? VIO : SPOKE_COL} strokeWidth={mirror > 0 ? 8 : 4} strokeDasharray={mirror > 0 ? undefined : '10 9'} opacity={mirror > 0 ? 0.4 + 0.6 * mirror : 1} />
        <polygon points={pstr([P, F, R])} fill={AMB} fillOpacity={0.3 * tri} stroke="none" />
        <line x1={P[0]} y1={P[1]} x2={F[0]} y2={F[1]} stroke={leg > 0 ? VIO : AMB} strokeWidth={leg > 0 ? 10 : 6} strokeDasharray={leg > 0 ? undefined : '12 8'} opacity={win(f, L(scene, 1, 0.1))} />
        <line x1={F[0]} y1={F[1]} x2={R[0]} y2={R[1]} stroke={AMB} strokeWidth={10} opacity={win(f, L(scene, 2, 0.1))} />
        <RightAngle at={F} dx={1} dy={-1} o={win(f, L(scene, 1, 0.5))} />
        <path d={arcPath(R, 40, 120, 240)} fill="none" stroke={VIO} strokeWidth={6} opacity={ease(f, L(scene, 3, 0.1), 10) * (1 - arcs)} />
        <path d={arcPath(R, 60, 180, 240)} fill="none" stroke={VIO} strokeWidth={6} opacity={arcs} />
        <path d={arcPath(R, 60, 120, 180)} fill="none" stroke={VIO} strokeWidth={6} opacity={arcs} />
        <Dots pts={[P]} color={AMB} r={13} o={win(f, L(scene, 0, 0.5))} />
        <Dots pts={[F]} color={NAVY} r={9} o={win(f, L(scene, 1, 0.3))} />
      </Layer>
      <Lbl x={P[0] + 14} y={P[1] - 52} start={L(scene, 0, 0.5)} size={40} color={AMB} w={60}>P</Lbl>
      <TL x={595} y={515} tex="h" size={52} color={NAVY} start={L(scene, 0, 0.4)} />
      <TL x={650} y={385} tex="h" size={52} color={NAVY} start={L(scene, 0, 0.7)} />
      <TL x={885} y={525} tex="1-h" size={48} color={AMB} start={L(scene, 2, 0.4)} bg />
      <TL x={885} y={425} tex="60^\circ" size={48} color={VIO} start={L(scene, 3, 0.6)} />
      <Chip x={950} y={140} start={L(scene, 4, 0.3)} color={AMB} solid size={46}>30-60-90 triangle</Chip>
      <Chip x={950} y={250} start={L(scene, 5, 0.15)} color={VIO} size={44}>long leg = h</Chip>
      <Chip x={950} y={350} start={L(scene, 5, 0.25)} color={AMB} size={44}>short leg = 1 − h</Chip>
      <TexRow x={1010} y={470} tex="\text{long}=\sqrt3\times\text{short}" size={56} start={L(scene, 5, 0.5)} />
      <TexRow x={950} y={600} tex="h=\sqrt3\,(1-h)" size={64} start={L(scene, 6, 0.45)} box={GREEN} />
    </>
  );
};

// ------------------------------------------------------------------ sol1-solve
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = ease(f, L(scene, 3, 0.35), 10);
  const old = 1 - fade;
  return (
    <>
      <Layer><FigAnswer /><RightAngle at={F} dx={1} dy={-1} /><polygon points={pstr([P, F, R])} fill={AMB} fillOpacity={0.25} /></Layer>
      <TL x={595} y={515} tex="h" size={50} color={NAVY} start={0} />
      <TL x={650} y={385} tex="h" size={50} color={NAVY} start={0} />
      <TL x={885} y={525} tex="1-h" size={46} color={AMB} start={0} bg />
      <div style={{ opacity: old }}>
        <Rows x={990} y={90} items={[
          { tex: 'h=\\sqrt3-\\sqrt3\\,h', start: L(scene, 0, 0.5), h: 84 },
          { tex: 'h+\\sqrt3\\,h=\\sqrt3', start: L(scene, 1, 0.55), h: 84 },
          { tex: 'h(\\sqrt3+1)=\\sqrt3', start: L(scene, 2, 0.4), h: 84 },
          { tex: 'h=\\dfrac{\\sqrt3}{\\sqrt3+1}', start: L(scene, 2, 0.75), h: 144, size: 48 },
        ]} />
      </div>
      <Rows x={990} y={90} items={[
        { tex: '2h=\\dfrac{2\\sqrt3}{\\sqrt3+1}', start: L(scene, 3, 0.45), h: 144, size: 48 },
        { tex: '\\dfrac{2\\sqrt3}{\\sqrt3+1}\\cdot\\dfrac{\\sqrt3-1}{\\sqrt3-1}', start: L(scene, 4, 0.5), h: 144, size: 48 },
        { tex: '(\\sqrt3+1)(\\sqrt3-1)=3-1=2', start: L(scene, 5, 0.12), h: 84, size: 50 },
        { tex: '2\\sqrt3(\\sqrt3-1)=6-2\\sqrt3', start: L(scene, 5, 0.55), h: 84, size: 50 },
        { tex: '\\dfrac{6-2\\sqrt3}{2}=3-\\sqrt3', start: L(scene, 6, 0.4), h: 190, size: 60, box: GREEN },
      ]} />
      <Answer x={1690} y={640} value="B" start={L(scene, 6, 0.9)} chime={CHIME} />
    </>
  );
};

// ------------------------------------------------------------------ sol1-tilt
const GT = [1.26795, 1.26224, 1.25696, 1.25211, 1.24767, 1.24364, 1.24001, 1.23678, 1.23394, 1.23149, 1.22942, 1.22774, 1.22643, 1.22549, 1.22493, 1.22474, 1.22493, 1.22549, 1.22643, 1.22774, 1.22942, 1.23149, 1.23394, 1.23678, 1.24001, 1.24364, 1.24767, 1.25211, 1.25696, 1.26224, 1.26795];
const gOf = (th: number) => {
  const t = Math.max(0, Math.min(30, th));
  const i = Math.min(29, Math.floor(t));
  return GT[i] + (GT[i + 1] - GT[i]) * (t - i);
};
const GX0 = 1000, GX1 = 1800, GY0 = 620;
const gx = (th: number) => GX0 + (th / 30) * (GX1 - GX0);
const gy = (g: number) => GY0 - ((g - 1.2) / 0.08) * 420;

const Tilt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l3 = L(scene, 3, 0);
  const p0 = (f - l0) / (l1 - l0);
  let th: number;
  let dx = 0;
  if (f < l1) th = 10 * Math.sin(Math.PI * Math.max(0, Math.min(1, p0)));
  else if (f < L(scene, 2, 0)) th = 30 * ease(f, L(scene, 1, 0.1), L(scene, 1, 0.9) - L(scene, 1, 0.1));
  else if (f < l3) th = 30;
  else {
    th = 30 * (1 - ease(f, l3, L(scene, 3, 0.25) - l3));
    dx = 50 * ease(f, L(scene, 3, 0.35), 12) * (1 - ease(f, L(scene, 3, 0.7), 14));
  }
  const side = 300 * gOf(th);
  const h = side / 2;
  const a = (th * Math.PI) / 180;
  const base: Pt[] = [[-h, -h], [h, -h], [h, h], [-h, h]];
  const pts: Pt[] = base.map(([x, y]) => [500 + dx + x * Math.cos(a) - y * Math.sin(a), 480 - (x * Math.sin(a) + y * Math.cos(a))]);
  const sideOn = win(f, L(scene, 2, 0.35), l3);
  const graphO = win(f, L(scene, 1, 0.1), l3);
  const curve: string[] = [];
  for (let t = 0; t <= th + 1e-6; t += 0.5) curve.push(`${gx(t)},${gy(gOf(t))}`);
  curve.push(`${gx(th)},${gy(gOf(th))}`);
  const full = range(31).map((i) => `${gx(i)},${gy(GT[i])}`).join(' ');
  const pokeO = win(f, L(scene, 3, 0.4), L(scene, 3, 0.72));
  return (
    <>
      <Layer>
        <HexFig />
        <line x1={R[0]} y1={R[1]} x2={650} y2={220.2} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={sideOn} />
        <line x1={200} y1={480} x2={350} y2={739.8} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={sideOn} />
        <polygon points={pstr(pts)} fill={GREEN} fillOpacity={0.22} stroke={GREEN} strokeWidth={8} strokeLinejoin="round" />
        <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[2][0]} y2={pts[2][1]} stroke={AMB} strokeWidth={12} opacity={sideOn} />
        <line x1={pts[3][0]} y1={pts[3][1]} x2={pts[0][0]} y2={pts[0][1]} stroke={AMB} strokeWidth={12} opacity={sideOn} />
        <Poke id="pk-tilt" pts={pts} o={pokeO} />
        <g opacity={graphO}>
          <line x1={GX0} y1={gy(1.2)} x2={GX1 + 20} y2={gy(1.2)} stroke={C.ink} strokeWidth={4} />
          <line x1={GX0} y1={gy(1.2)} x2={GX0} y2={190} stroke={C.ink} strokeWidth={4} />
          {[0, 15, 30].map((t) => <line key={t} x1={gx(t)} y1={gy(1.2)} x2={gx(t)} y2={gy(1.2) + 12} stroke={C.ink} strokeWidth={4} />)}
          <line x1={GX0} y1={gy(GT[0])} x2={GX1} y2={gy(GT[0])} stroke={GREEN} strokeWidth={4} strokeDasharray="12 10" />
          <polyline points={full} fill="none" stroke={C.line} strokeWidth={8} />
          <polyline points={curve.join(' ')} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <circle cx={gx(th)} cy={gy(gOf(th))} r={15} fill={AMB} stroke="#fff" strokeWidth={4} />
        </g>
      </Layer>
      <div style={{ opacity: graphO }}>
        <TL x={GX0} y={gy(1.2) + 48} tex="0^\circ" size={44} start={0} />
        <TL x={gx(15)} y={gy(1.2) + 48} tex="15^\circ" size={44} start={0} />
        <TL x={gx(30)} y={gy(1.2) + 48} tex="30^\circ" size={44} start={0} />
        <Lbl x={1400} y={gy(1.2) + 70} w={300} align="center" start={0} size={38} color={C.muted}>tilt</Lbl>
        <Lbl x={GX0 + 14} y={150} start={0} size={38} color={C.muted}>biggest side</Lbl>
        <TL x={1400} y={gy(GT[0]) - 44} tex="3-\sqrt3" size={48} color={GREEN} start={0} />
        {th >= 15 && <Lbl x={1400} y={gy(GT[15]) + 40} w={400} align="center" start={0} size={38} color={VIO}>lowest at 15°</Lbl>}
      </div>
      <Chip x={1180} y={760} start={L(scene, 2, 0.5)} end={l3} color={AMB} solid size={44}>same size again!</Chip>
      <Chip x={950} y={250} start={L(scene, 3, 0.4)} end={L(scene, 3, 0.95)} color={RED} solid size={44}>off center → a corner pokes out</Chip>
    </>
  );
};

// ------------------------------------------------------------------ sol2
const hx = (y: number) => 300 * (1 - Math.abs(y) / S3);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = [0.8, 0.6, 0.4, 0.2, 0, -0.2, -0.4, -0.6, -0.8];
  const yS = 360;
  const E: Pt = [500 + hx(0.4), yS];
  const sq = sqr(500, 480, H);
  const showSq = win(f, L(scene, 4, 0.1));
  const last = L(scene, 9, 0);
  const rowFade = 1 - ease(f, last, 10);
  const X = 940;
  return (
    <>
      <Layer>
        <HexFig />
        {ys.map((y, i) => {
          const o = ease(f, L(scene, 0, 0.1 + i * 0.07), 8);
          const hl = y === 0 && f >= L(scene, 1, 0.1);
          const hl2 = Math.abs(y - 0.4) < 1e-6 && f >= L(scene, 2, 0.1);
          return <line key={i} x1={500 - hx(y)} x2={500 + hx(y)} y1={480 - 300 * y} y2={480 - 300 * y} stroke={hl ? RED : hl2 ? AMB : BLUE} strokeWidth={hl || hl2 ? 9 : 5} opacity={o * (showSq > 0 && !hl && !hl2 ? 0.25 : 1)} />;
        })}
        <line x1={350} y1={220.2} x2={650} y2={220.2} stroke={GREEN} strokeWidth={10} opacity={win(f, L(scene, 1, 0.55))} />
        <polygon points={pstr([E, [800, yS], R])} fill={AMB} fillOpacity={0.3 * win(f, L(scene, 2, 0.2))} stroke={AMB} strokeWidth={5} opacity={win(f, L(scene, 2, 0.2))} />
        <polygon points={pstr(sq)} fill={BLUE} fillOpacity={0.12} stroke={BLUE} strokeWidth={7} opacity={showSq} />
        <line x1={sq[0][0]} y1={sq[0][1]} x2={sq[1][0]} y2={sq[1][1]} stroke={AMB} strokeWidth={12} opacity={showSq} />
        <DblArrow a={[400, 480]} b={[400, sq[0][1]]} color={VIO} o={win(f, L(scene, 4, 0.5))} w={5} />
        <Dots pts={[sq[0], sq[1]]} color={AMB} r={11} o={showSq} />
      </Layer>
      <TL x={500} y={480} tex="2" size={56} color={RED} start={L(scene, 1, 0.12)} bg />
      <TL x={500} y={182} tex="1" size={56} color={GREEN} start={L(scene, 1, 0.55)} />
      <TL x={835} y={420} tex="y" size={48} color={AMB} start={L(scene, 2, 0.4)} />
      <TL x={822} y={298} tex="\dfrac{y}{\sqrt3}" size={44} color={AMB} start={L(scene, 2, 0.55)} bg />
      <TL x={560} y={325} tex="s" size={50} color={BLUE} start={L(scene, 4, 0.3)} />
      <TL x={440} y={385} tex="\dfrac{s}{2}" size={48} color={VIO} start={L(scene, 4, 0.55)} />
      <div style={{ opacity: rowFade }}>
        <Rows x={X} y={96} items={[
          { tex: '\\text{width}(y)=2-\\dfrac{2y}{\\sqrt3}', start: L(scene, 3, 0.45), h: 144, size: 48 },
          { tex: 's=2-\\dfrac{s}{\\sqrt3}\\quad{\\color{#8a91a0}\\tfrac{2}{\\sqrt3}\\cdot\\tfrac{s}{2}=\\tfrac{s}{\\sqrt3}}', start: L(scene, 5, 0.4), h: 144, size: 48 },
          { tex: '\\sqrt3\\,s=2\\sqrt3-s', start: L(scene, 6, 0.5), h: 84 },
          { tex: 's(\\sqrt3+1)=2\\sqrt3', start: L(scene, 7, 0.2), h: 84 },
          { tex: 's=\\dfrac{2\\sqrt3}{\\sqrt3+1}', start: L(scene, 7, 0.6), h: 144, size: 48 },
        ]} />
      </div>
      <Rows x={X} y={96 + 144 + 144 + 84 + 84 + 144 + 30} items={[
        { tex: 's=3-\\sqrt3', start: L(scene, 8, 0.45), h: 100, size: 62, box: GREEN },
      ]} />
      <Card x={X} y={220} w={900} start={last + 8} color={VIO}>
        Shape narrows steadily?
        <div style={{ fontSize: 42, color: C.muted }}>write its width at each height</div>
      </Card>
    </>
  );
};

// ------------------------------------------------------------------ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t5 = L(scene, 5, 0);
  const eO = win(f, L(scene, 0, 0.05), t2);
  const sqE = sqr(500, 480, 259.8);
  const aO = win(f, t2, t3);
  const grow = ease(f, L(scene, 2, 0.55), 40);
  const cO = win(f, t3, t5);
  const sqC = sqr(500, 480, 212.1);
  const sliv = win(f, L(scene, 4, 0.1), t5);
  const dO = win(f, t5);
  const sqD = sqr(500, 480, 219.6);
  const cp: Pt[] = [[500, 480]];
  void cp;
  return (
    <>
      <Layer>
        <defs>
          <clipPath id="sliv-clip"><rect x={0} y={0} width={350} height={1080} /><rect x={650} y={0} width={1270} height={1080} /></clipPath>
          <mask id="sliv-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
            <polygon points={pstr(HEX)} fill="#000" />
          </mask>
        </defs>
        <HexFig />
        {/* E */}
        <polygon points={pstr(sqE)} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="22 14" opacity={eO} />
        <Poke id="pk-e" pts={sqE} o={win(f, L(scene, 1, 0.1), t2) * 1} />
        <DblArrow a={[560, 739.8]} b={[560, 220.2]} color={RED} o={eO} />
        <line x1={350} y1={220.2} x2={650} y2={220.2} stroke={NAVY} strokeWidth={12} opacity={win(f, L(scene, 1, 0.3), t2)} />
        {/* A */}
        <polygon points={pstr(sqr(500, 480, 129.9))} fill={BLUE} fillOpacity={0.2} stroke={BLUE} strokeWidth={7} opacity={aO} />
        <polygon points={pstr(sqr(500, 480, 129.9 + (H - 129.9) * grow))} fill={GREEN} fillOpacity={0.12} stroke={GREEN} strokeWidth={7} opacity={aO * grow} />
        {/* C */}
        <circle cx={500} cy={480} r={300} fill="none" stroke={NAVY} strokeWidth={5} strokeDasharray="14 10" opacity={cO} />
        <g clipPath="url(#sliv-clip)" opacity={sliv}>
          <circle cx={500} cy={480} r={300} fill={RED} fillOpacity={0.55} mask="url(#sliv-mask)" />
        </g>
        <polygon points={pstr(sqC)} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="22 14" opacity={cO} />
        <Dots pts={sqC} color={RED} r={13} o={cO * ease(f, L(scene, 4, 0.2), 10)} />
        <Dots pts={HEX} color={NAVY} r={9} o={cO} />
        {/* D */}
        <polygon points={pstr(sqr(500, 480, H))} fill={GREEN} fillOpacity={0.14} stroke={GREEN} strokeWidth={6} opacity={dO * 0.9} />
        <polygon points={pstr(sqD)} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="22 14" opacity={win(f, L(scene, 6, 0.1))} />
        <Poke id="pk-d" pts={sqD} o={win(f, L(scene, 6, 0.3))} />
      </Layer>
      <TL x={625} y={480} tex="\sqrt3" size={60} color={RED} start={L(scene, 0, 0.45)} end={t2} bg />
      <TL x={500} y={182} tex="1" size={52} color={NAVY} start={L(scene, 1, 0.3)} end={t2} />
      <TL x={455} y={268} tex="\sqrt3" size={52} color={RED} start={L(scene, 1, 0.45)} end={t2} />
      <TypeChoice letter="E" tex="\sqrt3" color={RED} start={L(scene, 0, 0.05)} end={t2} />
      <Card x={940} y={260} w={880} start={L(scene, 1, 0.3)} end={t2} color={RED}>top edge √3 on a top side of 1</Card>
      <TypeChoice letter="A" tex="\dfrac{\sqrt3}{2}" color={BLUE} start={t2 + 6} end={t3} />
      <Card x={940} y={340} w={880} start={L(scene, 2, 0.5)} end={t3} color={GREEN}>fits, but there is room to grow</Card>
      <TypeChoice letter="C" tex="\sqrt2" color={RED} start={t3 + 6} end={t5} />
      <Card x={940} y={260} w={880} start={L(scene, 4, 0.3)} end={t5} color={RED}>the circle bulges past the sides</Card>
      <TypeChoice letter="D" tex="2\sqrt3-2" color={RED} start={t5 + 6} />
      <TexRow x={940} y={250} tex="h(\sqrt3+1)=\sqrt3" size={56} start={L(scene, 5, 0.35)} />
      <TexRow x={940} y={340} tex="h=\sqrt3-1" size={56} color={RED} start={L(scene, 5, 0.6)} />
      <TexRow x={940} y={430} tex="2h=2\sqrt3-2" size={56} color={RED} start={L(scene, 5, 0.85)} />
      <Card x={940} y={570} w={880} start={L(scene, 6, 0.6)} color={RED}>bigger, so it sticks out</Card>
    </>
  );
};

// ------------------------------------------------------------------ variant
const TB: Pt = [200, 780], TC: Pt = [800, 780], TA: Pt = [500, 260.4];
const VS = 278.5;
const TriFig: React.FC = () => <polygon points={pstr([TB, TC, TA])} fill="#fff" stroke={NAVY} strokeWidth={7} strokeLinejoin="round" />;
const VQ = 'An equilateral triangle has side length 2. What is the side length of the largest square inside it, sitting on the bottom side?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Layer>
        <TriFig />
        <rect x={360.8} y={501.5} width={278.4} height={278.5} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={7} strokeDasharray="18 12" opacity={ease(f, L(scene, 1, 0.1), 12)} />
      </Layer>
      <TL x={500} y={828} tex="2" size={52} start={L(scene, 0, 0.5)} />
      <Lbl x={500} y={600} w={200} align="center" start={L(scene, 1, 0.2)} size={120} color={VIO} weight={900}>?</Lbl>
      <Card x={900} y={140} w={940} start={L(scene, 0, 0.1)}>{VQ}</Card>
      <Chip x={950} y={440} start={L(scene, 1, 0.55)} color={VIO} size={44}>sits on the bottom side</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Layer>
      <TriFig />
      <rect x={360.8} y={501.5} width={278.4} height={278.5} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={7} strokeDasharray="18 12" />
    </Layer>
    <TL x={500} y={828} tex="2" size={52} start={0} />
    <Card x={880} y={90} w={980} size={40} start={0}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1);
  const tri = win(f, L(scene, 0, 0.45));
  const sqO = win(f, t1);
  const X = 930;
  const left: Pt[] = [[200, 780], [360.8, 501.5], [360.8, 780]];
  const right: Pt[] = [[800, 780], [639.2, 501.5], [639.2, 780]];
  return (
    <>
      <Layer>
        <TriFig />
        <polygon points={pstr(left)} fill={AMB} fillOpacity={0.3 * tri} stroke={AMB} strokeWidth={5} opacity={tri} />
        <polygon points={pstr(right)} fill={AMB} fillOpacity={0.3 * tri} stroke={AMB} strokeWidth={5} opacity={tri} />
        <rect x={360.8} y={501.5} width={278.4} height={278.5} fill={GREEN} fillOpacity={0.2} stroke={GREEN} strokeWidth={8} opacity={sqO} />
        <line x1={360.8} y1={501.5} x2={639.2} y2={501.5} stroke={AMB} strokeWidth={12} opacity={sqO} />
      </Layer>
      <TL x={500} y={828} tex="2" size={52} start={L(scene, 0, 0.1)} />
      <TL x={318} y={590} tex="y" size={44} color={AMB} start={L(scene, 0, 0.6)} />
      <TL x={682} y={590} tex="y" size={44} color={AMB} start={L(scene, 0, 0.6)} />
      <TL x={298} y={726} tex="\dfrac{y}{\sqrt3}" size={40} color={AMB} start={L(scene, 0, 0.75)} />
      <TL x={702} y={726} tex="\dfrac{y}{\sqrt3}" size={40} color={AMB} start={L(scene, 0, 0.75)} />
      <TL x={500} y={560} tex="s" size={56} color={GREEN} start={L(scene, 1, 0.3)} />
      <Rows x={X} y={96} items={[
        { tex: 's=2-\\dfrac{2s}{\\sqrt3}', start: L(scene, 1, 0.55), h: 144, size: 48 },
        { tex: '\\sqrt3\\,s=2\\sqrt3-2s', start: L(scene, 2, 0.3), h: 84 },
        { tex: 's(2+\\sqrt3)=2\\sqrt3', start: L(scene, 2, 0.7), h: 84 },
        { tex: '\\dfrac{2\\sqrt3}{2+\\sqrt3}\\cdot\\dfrac{2-\\sqrt3}{2-\\sqrt3}', start: L(scene, 3, 0.2), h: 144, size: 48 },
        { tex: '4-3=1', start: L(scene, 3, 0.6), h: 84 },
        { tex: 's=4\\sqrt3-6', start: L(scene, 4, 0.4), h: 110, size: 66, box: GREEN },
      ]} />
      <Sequence from={L(scene, 4, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ------------------------------------------------------------------ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const corners = sqr(500, 480, H);
  const lad = win(f, L(scene, 1, 0.4), L(scene, 2, 0));
  return (
    <>
      <Layer>
        <HexFig />
        <polygon points={pstr(sqr(500, 480, H))} fill={GREEN} fillOpacity={0.2} stroke={GREEN} strokeWidth={8} />
        <Dots pts={corners} color={AMB} r={14} o={win(f, L(scene, 0, 0.5))} />
        <polygon points={pstr([P, F, R])} fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={6} opacity={win(f, l1 + 6)} />
        {[0.6, 0.4, 0.2, 0, -0.2, -0.4, -0.6].map((y, i) => <line key={i} x1={500 - hx(y)} x2={500 + hx(y)} y1={480 - 300 * y} y2={480 - 300 * y} stroke={BLUE} strokeWidth={4} opacity={lad * 0.8} />)}
      </Layer>
      <Card x={940} y={250} w={880} start={L(scene, 0, 0.1)} end={l1} color={GREEN}>
        Most balanced spot
        <div style={{ fontSize: 42, color: C.muted }}>grow it until the corners touch</div>
      </Card>
      <Card x={940} y={250} w={880} start={l1 + 8} color={VIO}>
        30-60-90 triangle
        <div style={{ fontSize: 42, color: C.muted }}>or the shrinking width: one equation</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

// ------------------------------------------------------------------ wiring
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-grow': Grow,
  'sol1-triangle': Triangle,
  'sol1-solve': Solve,
  'sol1-tilt': Tilt,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// ------------------------------------------------------------------ thumb
const U = 240;
const TX0 = 330, TY0 = 300;
const th = (x: number, y: number): Pt => [TX0 + U * x, TY0 - U * y];
export const Thumb: React.FC = () => {
  const hexT = [th(1, 0), th(0.5, S3 / 2), th(-0.5, S3 / 2), th(-1, 0), th(-0.5, -S3 / 2), th(0.5, -S3 / 2)];
  const hh = (U * S3) / 2;
  const sq = sqr(TX0, TY0, hh);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>√3?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        <defs>
          <mask id="pk-thumb" maskUnits="userSpaceOnUse" x={0} y={0} width={660} height={600}>
            <rect x={0} y={0} width={660} height={600} fill="#fff" />
            <polygon points={pstr(hexT)} fill="#000" />
          </mask>
        </defs>
        <polygon points={pstr(hexT)} fill="#fff" stroke={NAVY} strokeWidth={12} strokeLinejoin="round" />
        <polygon points={pstr(sq)} fill={RED} fillOpacity={0.75} mask="url(#pk-thumb)" />
        <polygon points={pstr(sq)} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="26 16" />
        <line x1={TX0} y1={TY0 + hh - 14} x2={TX0} y2={TY0 - hh + 14} stroke={RED} strokeWidth={10} />
        <polygon points={`${TX0},${TY0 - hh} ${TX0 - 20},${TY0 - hh + 36} ${TX0 + 20},${TY0 - hh + 36}`} fill={RED} />
        <polygon points={`${TX0},${TY0 + hh} ${TX0 - 20},${TY0 + hh - 36} ${TX0 + 20},${TY0 + hh - 36}`} fill={RED} />
        <text x={TX0 + 24} y={TY0 + 24} fontSize={78} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">√3</text>
      </svg>
    </ThumbFrame>
  );
};
void interpolate;
