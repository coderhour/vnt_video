import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bottom-or-left-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = at;
const GRN = C.primary; // bottom side
const VIO = C.violet; // left side
const RED = C.red;
const OK = C.green;
const DOT = C.amber;

// ---------------------------------------------------------------- html pieces
const FB: React.FC<{ x: number; y: number; start: number; end?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)`, ...style }}>{children}</div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 54, color = C.ink, children }) => (
  <FB x={x} y={y} start={start} end={end}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </FB>
);
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 60, color }) => (
  <FB x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, solid = false, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = GRN, size = 54, children }) => (
  <FB x={x} y={y} start={start} end={end} style={{ whiteSpace: 'normal' }}>
    <div style={{ boxSizing: 'border-box', width: w, background: C.card, borderRadius: 26, padding: '22px 40px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900, color, lineHeight: 1.3 }}>{children}</div>
  </FB>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const NotToScale: React.FC<{ x: number; y: number; start?: number; end?: number }> = ({ x, y, start = 4, end }) => (
  <Txt x={x} y={y} start={start} end={end} size={38} color={C.muted}>Not to scale</Txt>
);

// ---------------------------------------------------------------- figure (unit coordinates, y up, origin bottom left)
type G = { ox: number; oy: number; sx: number; sy: number; W: number; H: number };
const TRUE: G = { ox: 200, oy: 700, sx: 80, sy: 80, W: 8, H: 6 }; // 640 x 480
const OFF: G = { ox: 150, oy: 660, sx: 100, sy: 80, W: 8, H: 6 }; // 800 x 480, off scale
const VOFF: G = { ox: 150, oy: 640, sx: 80, sy: 100, W: 10, H: 4 }; // 800 x 400, off scale
const VTRUE: G = { ox: 200, oy: 640, sx: 64, sy: 64, W: 10, H: 4 }; // 640 x 256
type P = [number, number];
const GC = createContext<G>(TRUE);
const px = (g: G, p: P): P => [g.ox + p[0] * g.sx, g.oy - p[1] * g.sy];
const use = (start: number, end?: number) => {
  const f = useCurrentFrame();
  return { f, o: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) };
};

const Fig: React.FC<{ g: G; glow?: number; children?: React.ReactNode }> = ({ g, glow, children }) => {
  const f = useCurrentFrame();
  const w = g.W * g.sx;
  const h = g.H * g.sy;
  const x0 = g.ox;
  const y0 = g.oy - h;
  const gl = glow !== undefined ? Math.max(0, Math.sin(((f - glow) / 36) * Math.PI)) * (f >= glow && f <= glow + 36 ? 1 : 0) : 0;
  return (
    <GC.Provider value={g}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <rect x={x0} y={y0} width={w} height={h} fill="#fff" stroke="#c9cfdb" strokeWidth={4} />
        {children}
        <line x1={x0} y1={y0 + h} x2={x0 + w} y2={y0 + h} stroke={GRN} strokeWidth={12 + gl * 10} strokeLinecap="round" />
        <line x1={x0} y1={y0} x2={x0} y2={y0 + h} stroke={VIO} strokeWidth={12 + gl * 10} strokeLinecap="round" />
        <text x={x0 + w / 2} y={y0 + h + 66} textAnchor="middle" fontSize={56} fontWeight={900} fill={GRN} fontFamily={NUNITO}>{g.W}</text>
        <text x={x0 + w + 30} y={y0 + h / 2 + 20} fontSize={56} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>{g.H}</text>
      </svg>
    </GC.Provider>
  );
};
const Poly: React.FC<{ pts: P[]; start: number; end?: number; fill: string; op?: number; stroke?: string; dash?: boolean }> = ({ pts, start, end, fill, op = 0.4, stroke, dash }) => {
  const g = useContext(GC);
  const { o } = use(start, end);
  if (o <= 0.001) return null;
  return <polygon points={pts.map((p) => px(g, p).join(',')).join(' ')} fill={fill} fillOpacity={op * o} stroke={stroke ?? 'none'} strokeWidth={stroke ? 8 : 0} strokeOpacity={o} strokeDasharray={dash ? '16 12' : undefined} strokeLinejoin="round" />;
};
const Seg: React.FC<{ a: P; b: P; start: number; end?: number; color: string; w?: number; dash?: boolean; grow?: number }> = ({ a, b, start, end, color, w = 8, dash, grow = 14 }) => {
  const g = useContext(GC);
  const f = useCurrentFrame();
  const { o } = use(start, end);
  if (o <= 0.001) return null;
  const k = ease(f, start, grow);
  const [x1, y1] = px(g, a);
  const [x2, y2] = px(g, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} opacity={fadeTo(f, end ?? 99999, 0, 10)} />;
};
const Dot: React.FC<{ p: P; start: number; end?: number; r?: number }> = ({ p, start, end, r = 20 }) => {
  const g = useContext(GC);
  const f = useCurrentFrame();
  const { o } = use(start, end);
  if (o <= 0.001) return null;
  const [x, y] = px(g, p);
  return <circle cx={x} cy={y} r={r * Math.min(1.2, pop(f, start))} fill={DOT} stroke="#fff" strokeWidth={5} opacity={o} />;
};
const Lab: React.FC<{ p: P; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ p, dx = 0, dy = 0, start, end, color = C.ink, size = 56, children }) => {
  const g = useContext(GC);
  const { o } = use(start, end);
  if (o <= 0.001) return null;
  const [x, y] = px(g, p);
  return (
    <text x={x + dx} y={y + dy} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={9} paintOrder="stroke" fontFamily={NUNITO} opacity={o}>
      {children}
    </text>
  );
};
/** Dashed drops from a dot to the bottom side (green) and the left side (purple). */
const Drops: React.FC<{ p: P; start: number; end?: number }> = ({ p, start, end }) => (
  <>
    <Seg a={p} b={[p[0], 0]} start={start} end={end} color={GRN} dash w={7} />
    <Seg a={p} b={[0, p[1]]} start={start} end={end} color={VIO} dash w={7} />
  </>
);
/** A dot that hops through points, with its drops. `starts[k]` = frame the hop to pts[k] begins. */
const Hop: React.FC<{ pts: P[]; starts: number[]; end?: number }> = ({ pts, starts, end }) => {
  const g = useContext(GC);
  const f = useCurrentFrame();
  const { o } = use(starts[0], end);
  if (o <= 0.001) return null;
  let p: P = pts[0];
  for (let k = 1; k < pts.length; k++) {
    const e = ease(f, starts[k], 12);
    p = [p[0] + (pts[k][0] - p[0]) * e, p[1] + (pts[k][1] - p[1]) * e];
  }
  const [x, y] = px(g, p);
  const [bx, by] = px(g, [p[0], 0]);
  const [lx, ly] = px(g, [0, p[1]]);
  return (
    <g opacity={o}>
      <line x1={x} y1={y} x2={bx} y2={by} stroke={GRN} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" />
      <line x1={x} y1={y} x2={lx} y2={ly} stroke={VIO} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" />
      <circle cx={x} cy={y} r={20 * Math.min(1.2, pop(f, starts[0]))} fill={DOT} stroke="#fff" strokeWidth={5} />
    </g>
  );
};

// ---------------------------------------------------------------- right panel
const PX = 1080;
const CH = ['3/8', '1/2', '9/16', '5/8', '3/4'];
const ChoiceList: React.FC<{ y?: number; start: (i: number) => number; end?: number; mark?: Record<number, string>; x?: number }> = ({ y = 200, start, end, mark = {}, x = PX }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((t, i) => {
        const o = ease(f, start(i), 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
        const m = mark[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * 108, width: 330, height: 92, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', background: m ? '#fff' : C.card, border: `5px solid ${m ?? C.line}`, borderRadius: 22, opacity: o, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 40, fontWeight: 900, color: m ?? C.muted, width: 40 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={56} color={m ?? C.ink} />
          </div>
        );
      })}
    </>
  );
};
const QCard: React.FC<{ start: number; end?: number; y?: number }> = ({ start, end, y = 130 }) => (
  <>
    <Txt x={PX} y={y} start={start} end={end} size={52} color={GRN}>closer to the bottom</Txt>
    <Txt x={PX} y={y + 66} start={start} end={end} size={52} color={C.muted}>than to the left?</Txt>
  </>
);

const HOP1: P[] = [[2.2, 4.4], [5.6, 1.6], [3.0, 3.5]];

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig g={OFF} glow={L(scene, 0, 0.35)}>
      <Hop pts={HOP1} starts={[6, 46, 74]} />
    </Fig>
    <NotToScale x={150} y={740} start={20} />
    <Txt x={1230} y={300} start={L(scene, 0, 0.5)} size={240} color={RED}>?</Txt>
  </>
);

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Fig g={OFF}>
      <Hop pts={[HOP1[2], [1.8, 2.2], [6.4, 4.8], [3.0, 3.5]]} starts={[0, L(scene, 2, 0.05), L(scene, 2, 0.4), L(scene, 2, 0.7)]} />
    </Fig>
    <NotToScale x={150} y={740} start={0} />
    <Txt x={PX} y={190} start={L(scene, 1, 0)} end={L(scene, 4, 0)} size={60}>8 wide, 6 tall</Txt>
    <Txt x={PX} y={290} start={L(scene, 1, 0)} end={L(scene, 4, 0)} size={54} color={DOT}>a random point</Txt>
    <Chip x={PX} y={410} start={L(scene, 1, 0)} end={L(scene, 4, 0)} color={GRN} solid size={50}>closer to the bottom</Chip>
    <Txt x={PX} y={510} start={L(scene, 1, 0)} end={L(scene, 4, 0)} size={50} color={VIO}>than to the left side?</Txt>
    <Txt x={PX} y={620} start={L(scene, 1, 0)} end={L(scene, 4, 0)} size={64}>chance = ?</Txt>
    <ChoiceList start={(i) => L(scene, 4, 0.04 + 0.19 * i)} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig g={OFF}>
      <Poly pts={[[0, 0], [8, 0], [8, 6], [0, 6]]} start={L(scene, 0, 0.35)} fill="#64748b" op={0.16} />
      <Dot p={[3, 3.5]} start={L(scene, 1, 0.3)} />
      <Drops p={[3, 3.5]} start={L(scene, 1, 0.45)} />
    </Fig>
    <NotToScale x={150} y={740} start={0} />
    <Card x={PX} y={210} w={760} start={L(scene, 0, 0.4)} size={56} color={C.blue}>chance = part of the area</Card>
    <Chip x={PX} y={430} start={L(scene, 1, 0.45)} color={GRN} solid size={50}>straight down</Chip>
    <Chip x={PX} y={540} start={L(scene, 1, 0.65)} color={VIO} solid size={50}>straight across</Chip>
  </>
);

// ================================================================ pause 1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={OFF}>
      <Dot p={[3, 3.5]} start={0} />
      <Drops p={[3, 3.5]} start={0} />
    </Fig>
    <NotToScale x={150} y={740} start={0} />
    <QCard start={0} />
    <ChoiceList start={() => 0} y={270} />
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

// ================================================================ sol1-line
const TIE: [P, P] = [[0, 0], [6, 6]];
const Dist: React.FC<{ start: number; end?: number; b: number; l: number; tie?: boolean }> = ({ start, end, b, l, tie }) => (
  <>
    <Txt x={PX} y={200} start={start} end={end} size={60} color={GRN}>from the bottom: {b}</Txt>
    <Txt x={PX} y={290} start={start + 8} end={end} size={60} color={VIO}>from the left: {l}</Txt>
    {tie && <Chip x={PX} y={400} start={start + 18} end={end} color={C.ink} solid size={56}>tie</Chip>}
  </>
);
const Line1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = Math.max(0, Math.sin(((f - L(scene, 0, 0.3)) / 40) * Math.PI)) * (f >= L(scene, 0, 0.3) && f <= L(scene, 0, 0.3) + 40 ? 1 : 0);
  const [cx, cy] = px(TRUE, [0, 0]);
  return (
    <>
      <Fig g={TRUE}>
        {glow > 0 && <circle cx={cx} cy={cy} r={34 + glow * 26} fill={DOT} fillOpacity={0.35 * glow} />}
        <Dot p={[1, 1]} start={L(scene, 1, 0.15)} end={L(scene, 2, 0)} />
        <Drops p={[1, 1]} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} />
        <Lab p={[1, 0.5]} dx={34} dy={18} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)} color={GRN}>1</Lab>
        <Lab p={[0.5, 1]} dy={-22} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} color={VIO}>1</Lab>
        <Dot p={[2, 2]} start={L(scene, 2, 0.08)} end={L(scene, 3, 0)} />
        <Drops p={[2, 2]} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />
        <Lab p={[2, 1]} dx={34} dy={18} start={L(scene, 2, 0.12)} end={L(scene, 3, 0)} color={GRN}>2</Lab>
        <Lab p={[1, 2]} dy={-22} start={L(scene, 2, 0.12)} end={L(scene, 3, 0)} color={VIO}>2</Lab>
        <Seg a={TIE[0]} b={TIE[1]} start={L(scene, 2, 0.5)} color={C.ink} w={10} grow={L(scene, 3, 0.15) - L(scene, 2, 0.5)} />
        <Drops p={[6, 6]} start={L(scene, 3, 0.25)} />
        <Dot p={[6, 6]} start={L(scene, 3, 0.3)} />
        <Lab p={[6, 3]} dx={34} dy={18} start={L(scene, 3, 0.35)} color={GRN}>6</Lab>
        <Lab p={[3, 6]} dy={50} start={L(scene, 3, 0.35)} color={VIO}>6</Lab>
        <Seg a={[6, 6.4]} b={[8, 6.4]} start={L(scene, 3, 0.6)} color={RED} w={8} />
        <Lab p={[7, 6.4]} dy={-24} start={L(scene, 3, 0.65)} color={RED}>2</Lab>
      </Fig>
      <Txt x={PX} y={200} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.1)} size={56}>tie = same distance</Txt>
      <Txt x={PX} y={280} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.1)} size={56} color={C.muted}>to both sides</Txt>
      <Dist start={L(scene, 1, 0.4)} end={L(scene, 2, 0)} b={1} l={1} tie />
      <Dist start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} b={2} l={2} tie />
      <Txt x={PX} y={200} start={L(scene, 3, 0.3)} size={56}>6 across, 6 up</Txt>
      <Txt x={PX} y={290} start={L(scene, 3, 0.65)} size={56} color={RED}>2 before the corner</Txt>
    </>
  );
};

// ================================================================ sol1-side
const BOT: P[] = [[0, 0], [8, 0], [8, 6], [6, 6]];
const TOP: P[] = [[0, 0], [0, 6], [6, 6]];
const Side: SceneComponent = ({ scene }) => (
  <>
    <Fig g={TRUE}>
      <Poly pts={BOT} start={L(scene, 1, 0.6)} fill={GRN} />
      <Poly pts={TOP} start={L(scene, 2, 0.1)} fill={VIO} />
      <Seg a={TIE[0]} b={TIE[1]} start={0} color={C.ink} w={10} grow={1} />
      <Drops p={[5, 1]} start={L(scene, 0, 0.5)} />
      <Dot p={[5, 1]} start={L(scene, 0, 0.45)} />
      <Lab p={[2.5, 1]} dy={-22} start={L(scene, 1, 0.3)} color={VIO}>5</Lab>
      <Lab p={[5, 0.5]} dx={34} dy={18} start={L(scene, 1, 0.1)} color={GRN}>1</Lab>
    </Fig>
    <Txt x={PX} y={200} start={L(scene, 0, 0.5)} size={56}>the spot (5, 1)</Txt>
    <Txt x={PX} y={290} start={L(scene, 1, 0.2)} size={56} color={GRN}>from the bottom: 1</Txt>
    <Txt x={PX} y={380} start={L(scene, 1, 0.45)} size={56} color={VIO}>from the left: 5</Txt>
    <Chip x={PX} y={490} start={L(scene, 1, 0.7)} color={GRN} solid size={50}>below: bottom is closer</Chip>
    <Chip x={PX} y={600} start={L(scene, 2, 0.2)} color={VIO} solid size={50}>above: left is closer</Chip>
  </>
);

// ================================================================ sol1-area
const Area: SceneComponent = ({ scene }) => (
  <>
    <Fig g={TRUE}>
      <Poly pts={TOP} start={0} fill={VIO} op={0.5} />
      <Poly pts={[[0, 0], [6, 0], [6, 6], [0, 6]]} start={L(scene, 1, 0.1)} fill="#64748b" op={0.08} stroke="#64748b" dash />
      <Seg a={TIE[0]} b={TIE[1]} start={0} color={C.ink} w={10} grow={1} />
      <Poly pts={BOT} start={L(scene, 2, 0.6)} fill={GRN} />
      <Lab p={[3, 6]} dy={-28} start={L(scene, 0, 0.5)} color={C.ink}>6</Lab>
      <Lab p={[0, 3]} dx={-50} dy={20} start={L(scene, 0, 0.6)} color={C.ink}>6</Lab>
    </Fig>
    <TexRow x={PX} y={170} tex="6 \times 6 = 36" start={L(scene, 1, 0.25)} />
    <TexRow x={PX} y={260} tex="36 \div 2 = 18" start={L(scene, 1, 0.65)} color={VIO} />
    <TexRow x={PX} y={350} tex="8 \times 6 = 48" start={L(scene, 2, 0.15)} />
    <TexRow x={PX} y={440} tex="48 - 18 = 30" start={L(scene, 2, 0.6)} color={GRN} />
    <TexRow x={PX} y={530} tex="30/48 = ?" start={L(scene, 3, 0.35)} />
    <Txt x={PX + 360} y={542} start={L(scene, 3, 0.6)} size={42} color={C.muted}>÷ 6 top and bottom</Txt>
    <TexRow x={PX} y={640} tex="5/8" size={110} color={OK} start={L(scene, 4, 0.1)} />
    <Chip x={PX + 240} y={665} start={L(scene, 4, 0.3)} color={OK} solid size={56}>Choice D</Chip>
    <Chime at={L(scene, 4, 0.7)} />
  </>
);

// ================================================================ sol2
const Sol2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={TRUE}>
      <Poly pts={[[6, 0], [8, 0], [8, 6], [6, 6]]} start={L(scene, 1, 0.3)} fill={GRN} op={0.45} />
      <Poly pts={[[0, 0], [6, 0], [6, 6]]} start={L(scene, 2, 0.4)} fill={GRN} />
      <Poly pts={TOP} start={L(scene, 2, 0.4)} fill={VIO} />
      <Seg a={[6, 0]} b={[6, 6]} start={L(scene, 0, 0.35)} color={C.ink} w={8} dash />
      <Seg a={TIE[0]} b={TIE[1]} start={L(scene, 2, 0.15)} color={C.ink} w={10} />
      <Lab p={[3, 6]} dy={-26} start={L(scene, 0, 0.55)} color={C.ink}>6</Lab>
      <Lab p={[7, 6]} dy={-26} start={L(scene, 0, 0.7)} color={C.ink}>2</Lab>
    </Fig>
    <Txt x={PX} y={170} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} size={54}>a 6 by 6 square</Txt>
    <Txt x={PX} y={250} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)} size={54} color={GRN}>and a strip, 2 wide</Txt>
    <TexRow x={PX} y={170} tex="\text{left} \geq 6" start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} color={VIO} />
    <TexRow x={PX} y={260} tex="\text{bottom} < 6" start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} color={GRN} />
    <Txt x={PX} y={360} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} size={54} color={GRN}>the bottom wins</Txt>
    <Txt x={PX} y={170} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} size={54}>exactly half the square</Txt>
    <TexRow x={PX} y={170} tex="\text{half the square} = 18" start={L(scene, 3, 0.15)} />
    <TexRow x={PX} y={260} tex="\text{strip} = 2 \times 6 = 12" start={L(scene, 3, 0.4)} color={GRN} />
    <TexRow x={PX} y={350} tex="18 + 12 = 30" start={L(scene, 3, 0.65)} />
    <TexRow x={PX} y={440} tex="30/48" start={L(scene, 3, 0.8)} end={L(scene, 4, 0)} />
    <TexRow x={PX} y={440} tex="5/8" size={96} color={OK} start={L(scene, 4, 0.05)} />
    <Chip x={PX + 220} y={462} start={L(scene, 4, 0.2)} color={OK} solid size={52}>Choice D</Chip>
    <Chime at={L(scene, 4, 0.95)} />
    <Card x={PX} y={620} w={760} start={L(scene, 5, 0.2)} size={46} color={C.blue}>Spot a square hiding in the rectangle.</Card>
  </>
);

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const A0 = L(scene, 0, 0), B0 = L(scene, 1, 0), B2 = L(scene, 2, 0), C0 = L(scene, 3, 0), E0 = L(scene, 4, 0);
  return (
    <>
      <Fig g={TRUE}>
        <Poly pts={TOP} start={A0} end={B0} fill={VIO} op={0.5} />
        <Seg a={[0, 0]} b={[8, 6]} start={B0 + 6} end={C0} color={RED} w={10} grow={30} />
        <Seg a={[0, 0]} b={[8, 0]} start={L(scene, 2, 0.35)} end={C0} color={RED} w={6} dash />
        <Seg a={[8, 0]} b={[8, 6]} start={L(scene, 2, 0.5)} end={C0} color={RED} w={6} dash />
        <Lab p={[4, 0]} dy={-24} start={L(scene, 2, 0.4)} end={C0} color={RED}>8 across</Lab>
        <Lab p={[8, 3]} dx={-110} dy={20} start={L(scene, 2, 0.6)} end={C0} color={RED}>6 up</Lab>
        <Poly pts={BOT} start={C0} end={E0} fill={GRN} op={0.45} />
        <Poly pts={[[0, 0], [6, 0], [6, 6], [0, 6]]} start={E0} fill={RED} op={0.22} stroke={RED} />
        <Poly pts={BOT} start={L(scene, 5, 0.55)} fill={GRN} op={0.5} />
        <Seg a={TIE[0]} b={TIE[1]} start={C0} color={C.ink} w={10} grow={4} />
      </Fig>
      <Chip x={PX} y={170} start={A0 + 4} end={B0} color={RED} solid size={52}>A · 3/8</Chip>
      <TexRow x={PX} y={270} tex="18/48 = 3/8" start={L(scene, 0, 0.35)} end={B0} />
      <Txt x={PX} y={400} start={L(scene, 0, 0.55)} end={B0} size={50} color={VIO}>the part closer to the left</Txt>
      <Chip x={PX} y={170} start={B0 + 4} end={C0} color={RED} solid size={52}>B · 1/2</Chip>
      <Txt x={PX} y={290} start={L(scene, 1, 0.5)} end={C0} size={50}>line to the opposite corner</Txt>
      <Txt x={PX} y={400} start={B2 + 20} end={C0} size={50} color={RED}>8 across, only 6 up</Txt>
      <Txt x={PX} y={490} start={L(scene, 2, 0.7)} end={C0} size={50} color={RED}>not a tie</Txt>
      <Chip x={PX} y={170} start={C0 + 4} end={E0} color={RED} solid size={52}>C · 9/16</Chip>
      <TexRow x={PX} y={270} tex="27/48" start={L(scene, 3, 0.3)} end={E0} color={RED} />
      <TexRow x={PX} y={360} tex="30/48" start={L(scene, 3, 0.55)} end={E0} color={OK} />
      <Txt x={PX + 260} y={372} start={L(scene, 3, 0.7)} end={E0} size={50} color={OK}>we need 30</Txt>
      <Chip x={PX} y={170} start={E0 + 4} color={RED} solid size={52}>E · 3/4</Chip>
      <Txt x={PX} y={280} start={L(scene, 4, 0.4)} size={50} color={RED}>the whole 6 by 6 square</Txt>
      <TexRow x={PX} y={380} tex="36/48" start={L(scene, 5, 0.05)} color={RED} />
      <Txt x={PX} y={520} start={L(scene, 5, 0.55)} size={50} color={GRN}>half the square + the strip</Txt>
    </>
  );
};

// ================================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={VOFF}>
      <Dot p={[4, 1.8]} start={L(scene, 0, 0.7)} />
      <Drops p={[4, 1.8]} start={L(scene, 0, 0.75)} />
    </Fig>
    <NotToScale x={150} y={750} start={0} />
    <Txt x={PX} y={140} start={L(scene, 0, 0.35)} size={60}>10 wide, 4 tall</Txt>
    <QCard y={260} start={L(scene, 1, 0.4)} />
    <Txt x={PX} y={420} start={L(scene, 1, 0.6)} size={64}>chance = ?</Txt>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={VOFF}>
      <Dot p={[4, 1.8]} start={0} />
      <Drops p={[4, 1.8]} start={0} />
    </Fig>
    <NotToScale x={150} y={750} start={0} />
    <Txt x={PX} y={120} start={0} size={60}>10 wide, 4 tall</Txt>
    <QCard y={200} start={0} />
    <Txt x={PX} y={370} start={0} size={64}>chance = ?</Txt>
    <Countdown scene={scene} seconds={5} x={1660} y={585} tick={TICK} />
  </>
);

const VTIE: [P, P] = [[0, 0], [4, 4]];
const VarAnswer: SceneComponent = ({ scene }) => (
  <>
    <Fig g={VTRUE}>
      <Poly pts={[[0, 0], [4, 0], [4, 4], [0, 4]]} start={L(scene, 1, 0.2)} fill="#64748b" op={0.08} stroke="#64748b" dash />
      <Poly pts={[[0, 0], [0, 4], [4, 4]]} start={L(scene, 1, 0.5)} fill={VIO} op={0.5} />
      <Poly pts={[[0, 0], [10, 0], [10, 4], [4, 4]]} start={L(scene, 2, 0.6)} fill={GRN} />
      <Seg a={VTIE[0]} b={VTIE[1]} start={L(scene, 0, 0.3)} color={C.ink} w={10} grow={50} />
      <Dot p={[4, 4]} start={L(scene, 0, 0.65)} />
      <Drops p={[4, 4]} start={L(scene, 0, 0.65)} end={L(scene, 1, 0.2)} />
      <Lab p={[2, 4]} dy={-22} start={L(scene, 0, 0.7)} color={C.ink}>4</Lab>
      <Lab p={[4, 2]} dx={34} dy={18} start={L(scene, 0, 0.75)} color={C.ink}>4</Lab>
    </Fig>
    <Txt x={PX} y={200} start={L(scene, 0, 0.6)} size={56}>4 across, 4 up</Txt>
    <TexRow x={PX} y={290} tex="4 \times 4 \div 2 = 8" start={L(scene, 1, 0.55)} color={VIO} />
    <TexRow x={PX} y={380} tex="10 \times 4 = 40" start={L(scene, 2, 0.1)} />
    <TexRow x={PX} y={470} tex="40 - 8 = 32" start={L(scene, 2, 0.55)} color={GRN} />
    <TexRow x={PX} y={560} tex="32/40 = ?" start={L(scene, 3, 0.4)} />
    <Txt x={PX + 360} y={572} start={L(scene, 3, 0.6)} size={42} color={C.muted}>÷ 8 top and bottom</Txt>
    <TexRow x={PX} y={700} tex="4/5" size={110} color={OK} start={L(scene, 4, 0.05)} />
    <Chime at={L(scene, 4, 1)} />
  </>
);

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig g={TRUE}>
      <Poly pts={BOT} start={0} fill={GRN} op={0.5} />
      <Poly pts={TOP} start={0} fill={VIO} op={0.5} />
      <Seg a={TIE[0]} b={TIE[1]} start={4} color={C.ink} w={10} />
    </Fig>
    <Card x={PX} y={230} w={760} start={L(scene, 0, 0.1)} size={54} color={C.blue}>1. Draw the line where the two distances tie.</Card>
    <Card x={PX} y={430} w={760} start={L(scene, 0, 0.6)} size={54} color={GRN}>2. Find the area on the side you want.</Card>
    <SignOff start={L(scene, 1, 0.55)} text="Happy measuring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-line': Line1,
  'sol1-side': Side,
  'sol1-area': Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: off-scale rectangle, one dot, two dashed distances, "?". No tie line, no fraction. Hook "Pick a Side!". */
export const Thumb: React.FC = () => {
  const w = 620, h = 372, dx = 250, dy = 150; // dot: 250 from left, 150 from bottom
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Pick a</span>, <span key="b" style={{ color: RED }}>Side!</span>]}>
      <svg width={w + 60} height={h + 80} viewBox={`-30 -20 ${w + 60} ${h + 80}`}>
        <rect x={0} y={0} width={w} height={h} fill="#fff" stroke="#c9cfdb" strokeWidth={4} />
        <line x1={dx} y1={h - dy} x2={dx} y2={h} stroke={GRN} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
        <line x1={dx} y1={h - dy} x2={0} y2={h - dy} stroke={VIO} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
        <line x1={0} y1={h} x2={w} y2={h} stroke={GRN} strokeWidth={18} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={h} stroke={VIO} strokeWidth={18} strokeLinecap="round" />
        <circle cx={dx} cy={h - dy} r={26} fill={DOT} stroke="#fff" strokeWidth={6} />
        <text x={w - 140} y={150} fontSize={190} fontWeight={900} fill={RED} fontFamily={NUNITO} stroke="#fff" strokeWidth={10} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};
