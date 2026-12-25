import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-moons-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = '#0cc281';
const VIO = '#7b61ff';
const AMB = '#f59f0a';
const RED = '#ef4343';
const OK = C.green;
const DK = '#333333';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- building blocks ----------
const Show: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, from, to = INF, size = 56, color = C.ink, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.2, opacity: p * (1 - ease(f, to - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; from: number; to?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, from, to = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, from)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, from, 6) * (1 - ease(f, to - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; dx?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dx = 0, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateX(${dx * (1 - o)}px)` }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; color: string; from: number; to?: number }> = ({ x, y, w, h, color, from, to = INF }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
  </Win>
);

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number; chime: number }> = ({ x, y, value, sub, start, chime }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        <div style={{ fontSize: value.length > 2 ? 105 : 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
      </div>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- the figure: a rectangle (a wide, b tall) on a circle, half circles drawn outward ----------
// Size is a + b both ways. Figure M: a = b = 276 (the square, side 6, 46 px per unit). Figure V: a = 384, b = 288.
const geo = (a: number, b: number) => {
  const c = (a + b) / 2, R = Math.hypot(a, b) / 2;
  return { a, b, c, R, size: a + b, l: c - a / 2, r: c + a / 2, t: c - b / 2, d: c + b / 2, mid: (R + (a + b) / 2) / 2 };
};
type G = ReturnType<typeof geo>;
const halfPath = (g: G, k: number) => {
  const { a, b, l, r, t, d } = g;
  return [
    `M ${l} ${t} A ${a / 2} ${a / 2} 0 0 1 ${r} ${t} Z`,
    `M ${r} ${t} A ${b / 2} ${b / 2} 0 0 1 ${r} ${d} Z`,
    `M ${r} ${d} A ${a / 2} ${a / 2} 0 0 1 ${l} ${d} Z`,
    `M ${l} ${d} A ${b / 2} ${b / 2} 0 0 1 ${l} ${t} Z`,
  ][k];
};
const circPath = (g: G) => `M ${g.c - g.R} ${g.c} A ${g.R} ${g.R} 0 1 0 ${g.c + g.R} ${g.c} A ${g.R} ${g.R} 0 1 0 ${g.c - g.R} ${g.c} Z`;
const rectPath = (g: G) => `M ${g.l} ${g.t} H ${g.r} V ${g.d} H ${g.l} Z`;
/** centre of crescent k (0 top, 1 right, 2 bottom, 3 left) */
const crescAt = (g: G, k: number) => [[g.c, g.c - g.mid], [g.c + g.mid, g.c], [g.c, g.c + g.mid], [g.c - g.mid, g.c]][k];
const arr4 = (v: number | number[]) => (Array.isArray(v) ? v : [v, v, v, v]);

type FigP = {
  a?: number; b?: number; x: number; y: number; s?: number; id: string;
  sq?: number; sqLine?: number; circ?: number; circFill?: number; half?: number; halfFill?: number | number[];
  cres?: number | number[]; caps?: number; ghost?: number; hl?: number; hlW?: number;
  labelA?: string; labelB?: string; qmark?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({
  a = 276, b = 276, x, y, s = 1, id, sq = 0, sqLine = 1, circ = 1, circFill = 0, half = 0, halfFill = 0, cres = 0, caps = 0, ghost = 0, hl = -1, hlW = 1,
  labelA, labelB, qmark = 0, children,
}) => {
  const g = geo(a, b), sw = 5 / s, cr = arr4(cres), hf = arr4(halfFill), fs = 56 / s;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={g.size * s} height={g.size * s} viewBox={`0 0 ${g.size} ${g.size}`}>
      <defs>
        {[0, 1, 2, 3].map((k) => (
          <mask key={k} id={`${id}m${k}`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={g.size + 40} height={g.size + 40}>
            <path d={halfPath(g, k)} fill="#fff" />
            <path d={circPath(g)} fill="#000" />
          </mask>
        ))}
      </defs>
      {ghost > 0 && (
        <g opacity={ghost} stroke="#b9bed0" strokeWidth={sw} fill="none">
          <path d={circPath(g)} /><path d={rectPath(g)} />
          {[0, 1, 2, 3].map((k) => <path key={k} d={halfPath(g, k)} />)}
        </g>
      )}
      {[0, 1, 2, 3].map((k) => hf[k] > 0 && <path key={'hf' + k} d={halfPath(g, k)} fill={VIO} fillOpacity={0.14} opacity={hf[k]} />)}
      {circFill > 0 && <path d={circPath(g)} fill="#fff" opacity={circFill} />}
      {sq > 0 && <path d={rectPath(g)} fill={GRN} fillOpacity={0.85} opacity={sq} />}
      {cr.map((o, k) => o > 0 && (
        <path key={'c' + k} d={halfPath(g, k)} mask={`url(#${id}m${k})`} fill={VIO} opacity={o} stroke={hl === k ? '#4a2fd0' : 'none'} strokeWidth={hl === k ? sw * 2 * hlW : 0} />
      ))}
      {caps > 0 && <path d={`${circPath(g)} ${rectPath(g)}`} fillRule="evenodd" fill={AMB} opacity={caps} />}
      {half > 0 && <g opacity={half} fill="none" stroke="#7b61ff" strokeWidth={sw}>{[0, 1, 2, 3].map((k) => <path key={k} d={halfPath(g, k)} />)}</g>}
      {sqLine > 0 && <path d={rectPath(g)} fill="none" stroke={GRN} strokeWidth={sw * 1.2} opacity={sqLine} />}
      {circ > 0 && <path d={circPath(g)} fill="none" stroke={DK} strokeWidth={sw * 1.2} opacity={circ} />}
      {labelA && <text x={g.c} y={g.d - 22 / s} textAnchor="middle" fontSize={fs} fontWeight={900} fill={DK} opacity={Math.max(sqLine, sq)}>{labelA}</text>}
      {labelB && <text x={g.l + 14 / s} y={g.c + fs * 0.35} fontSize={fs} fontWeight={900} fill={DK} opacity={Math.max(sqLine, sq)}>{labelB}</text>}
      {qmark > 0 && [0, 1, 2, 3].map((k) => { const [px, py] = crescAt(g, k); return <text key={k} x={px} y={py + fs * 0.36} textAnchor="middle" fontSize={fs * 1.1} fontWeight={900} fill="#fff" opacity={qmark}>?</text>; })}
      {children}
    </svg>
  );
};

/** Overlay line that draws itself from p0 to p1 (fig coordinates). */
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; s: number; color?: string; w?: number; dash?: boolean }> = ({ x1, y1, x2, y2, p, s, color = DK, w = 1, dash }) =>
  p > 0 ? <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={(6 * w) / s} strokeLinecap="round" strokeDasharray={dash ? `${14 / s} ${12 / s}` : undefined} /> : null;

const M = geo(276, 276);
const V = geo(384, 288);
const FM = 0.85; // scale of the big figure M

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cres = [0, 1, 2, 3].map((k) => ease(f, at(scene, 0, 0.35 + k * 0.16), 12));
  return <Fig x={684} y={150} id="i" cres={cres} />;
};

const CH = [['A', '9'], ['B', '18'], ['C', '36'], ['D', '54'], ['E', '72']];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0.1), l3 = at(scene, 3, 0.5);
  const pulse = 0.78 + 0.22 * Math.sin((f - l3) / 7);
  return (
    <>
      <Fig x={90} y={150} s={FM} id="q" labelA="6" half={ease(f, l2)} halfFill={ease(f, l2)} cres={f >= l3 ? ease(f, l3, 10) * pulse : 0} />
      <Show x={800} y={150} from={at(scene, 1, 0.05)} size={60}>square, side 6</Show>
      <Show x={800} y={260} from={at(scene, 2, 0.2)} size={60}>half circle on each side</Show>
      <Show x={800} y={370} from={at(scene, 3, 0.35)} size={60}>total area of the 4 crescents?</Show>
      {CH.map(([l, v], i) => (
        <Chip key={l} x={720 + i * 232} y={640} from={at(scene, 4, 0.35 + i * 0.1)} color="#6b7088" soft size={52}>{l}  {v}</Chip>
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 0, 0.2), 14);
  const pulse = 0.85 + 0.15 * Math.sin(f / 6);
  const ic = (i: number) => at(scene, 1, 0.1 + i * 0.25);
  return (
    <>
      <Fig x={90} y={150} s={FM} id="a" half={1} halfFill={[p, 0, 0, 0]} cres={[1 * pulse, 0.18, 0.18, 0.18]} hl={0} hlW={p} labelA="6" />
      <Show x={800} y={150} from={at(scene, 0, 0.2)} size={60}>part of a half circle</Show>
      <Show x={800} y={250} from={at(scene, 0, 0.5)} size={60} color={VIO}>outside the big circle</Show>
      {/* icons */}
      <Win from={ic(0)}>
        <svg style={{ position: 'absolute', left: 800, top: 400 }} width={160} height={160} viewBox="0 0 160 160"><rect x={10} y={10} width={140} height={140} rx={6} fill={GRN} fillOpacity={0.85} stroke={GRN} strokeWidth={6} /></svg>
      </Win>
      <Win from={ic(1)}>
        <svg style={{ position: 'absolute', left: 1140, top: 400 }} width={160} height={160} viewBox="0 0 160 160"><circle cx={80} cy={80} r={72} fill="#fff" stroke={DK} strokeWidth={7} /></svg>
      </Win>
      <Win from={ic(2)}>
        <svg style={{ position: 'absolute', left: 1480, top: 400 }} width={160} height={160} viewBox="0 0 160 160"><path d="M 8 110 A 72 72 0 0 1 152 110 Z" fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={7} /></svg>
      </Win>
      <Show x={800} y={600} from={ic(0)} size={56}>square</Show>
      <Show x={1140} y={600} from={ic(1)} size={56}>circle</Show>
      <Show x={1480} y={600} from={ic(2)} size={56}>half circle</Show>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig x={90} y={150} s={FM} id="t1" half={1} halfFill={1} cres={1} labelA="6" />
    <Show x={800} y={110} from={0} size={60}>total area of the</Show>
    <Show x={800} y={190} from={0} size={60} color={VIO}>4 crescents?</Show>
    <Countdown scene={scene} seconds={5} x={1380} y={560} tick={TICK} />
  </>
);

const Sol1Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dg = ease(f, at(scene, 0, 0.45), 30), rd = ease(f, at(scene, 2, 0.05), 20);
  return (
    <>
      <Fig x={90} y={150} s={FM} id="s1c" labelA="6">
        <Seg x1={M.l} y1={M.t} x2={M.r} y2={M.d} p={dg} s={FM} color={RED} />
        {dg > 0.95 && <text x={M.c + 22 / FM} y={M.c - 20 / FM} fontSize={56 / FM} fontWeight={900} fill={RED}>d</text>}
        <Seg x1={M.c} y1={M.c} x2={M.r} y2={M.d} p={rd} s={FM} color={VIO} w={1.5} />
        {rd > 0.95 && <text x={M.c + 74 / FM} y={M.c + 30 / FM} fontSize={56 / FM} fontWeight={900} fill={VIO}>r</text>}
      </Fig>
      <Show x={800} y={140} from={at(scene, 0, 0.5)} size={60}>diagonal through the center</Show>
      <Show x={800} y={260} from={at(scene, 1, 0.2)} size={72}>d² = 6² + 6² = 72</Show>
      <Show x={800} y={390} from={at(scene, 2, 0.25)} size={72}>r² = 72 ÷ 4 = 18</Show>
      <Chip x={800} y={540} from={at(scene, 3, 0.15)} color={VIO} size={80}>circle = 18π</Chip>
    </>
  );
};

const Sol1Halves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0), top = ease(f, at(scene, 0, 0.1)), all = ease(f, at(scene, 1, 0.1));
  const rd = ease(f, at(scene, 0, 0.45), 16);
  const hf = [Math.max(top, all), all, all, all];
  return (
    <>
      <Fig x={90} y={150} s={FM} id="s1h" half={1} halfFill={hf} circFill={0} labelA="6" circ={1 - 0.4 * (1 - ease(f, at(scene, 1, 0.7)))}>
        <Seg x1={M.c} y1={M.t} x2={M.c} y2={M.t - 138} p={rd} s={FM} color={VIO} w={1.4} />
        {rd > 0.95 && f < l2 && <text x={M.c + 18 / FM} y={M.t - 62} fontSize={56 / FM} fontWeight={900} fill={VIO}>3</text>}
      </Fig>
      <Show x={800} y={150} from={at(scene, 0, 0.25)} to={l2} size={64}>width 6</Show>
      <Show x={800} y={250} from={at(scene, 0, 0.5)} to={l2} size={64}>radius 3</Show>
      <Chip x={800} y={380} from={at(scene, 0, 0.78)} to={l2} color={VIO} size={64}>full circle = 9π</Chip>
      <Show x={800} y={150} from={at(scene, 1, 0.1)} size={64}>4 halves = 2 full circles</Show>
      <Show x={800} y={260} from={at(scene, 1, 0.3)} size={72}>2 × 9π = 18π</Show>
      <Show x={800} y={390} from={at(scene, 1, 0.7)} size={64} color={GRN}>big circle = 18π</Show>
    </>
  );
};

/** The two rows of "circle = square + caps" and "half circles = crescents + caps". */
const Rows: React.FC<{ t1: number[]; t2: number[]; rm: number; out?: number; sx?: number }> = ({ t1, t2, rm, out = INF, sx = 300 }) => {
  const f = useCurrentFrame();
  const S = 0.5, ys = [90, 440];
  const xs = [sx, sx + 364, sx + 728];
  const rmp = ease(f, rm, 8); // caps leave both sides at once, so no frame shows a false equation
  const o = 1 - ease(f, out, 12);
  const lab = (x: number, y: number, from: number, t: string, to = INF) => <Show x={x + 138} y={y + 278} center from={from} to={to} size={48}>{t}</Show>;
  return (
    <div style={{ opacity: o }}>
      {[0, 1].map((r) => {
        const t = r === 0 ? t1 : t2, y = ys[r], left = r === 0 ? 'circle' : '4 half circles', mid = r === 0 ? 'square' : '4 crescents';
        return (
          <div key={r}>
            <Win from={t[0]}>
              <Fig x={xs[0]} y={y} s={S} id={`r${r}l`} sqLine={r === 0 ? 1 : 0} sq={r === 0 ? 1 : 0} circFill={0} half={r === 1 ? 1 : 0} cres={r === 1 ? 1 : 0} caps={1 - rmp} />
            </Win>
            {lab(xs[0], y, t[0], left, r === 0 ? rm + 7 : INF)}
            {/* once the caps go, the label says so; the long one gets a second line */}
            {r === 0 ? lab(xs[0], y, rm + 7, 'circle − caps') : lab(xs[0], y + 56, rm + 7, '− caps')}
            <Show x={xs[0] + 288} y={y + 80} from={t[1]} size={96}>=</Show>
            <Win from={t[1]}>
              <Fig x={xs[1]} y={y} s={S} id={`r${r}m`} ghost={1} circ={0} sqLine={0} sq={r === 0 ? 1 : 0} cres={r === 1 ? 1 : 0} />
            </Win>
            {lab(xs[1], y, t[1], mid)}
            <Win from={t[2]} to={rm + 8} dx={60}>
              <Show x={xs[1] + 288} y={y + 80} from={t[2]} size={96}>+</Show>
              <Fig x={xs[2]} y={y} s={S} id={`r${r}r`} ghost={1} circ={0} sqLine={0} caps={1} />
            </Win>
            <Show x={xs[2] + 138} y={y + 278} center from={t[2]} to={rm + 8} size={48} color={AMB}>4 caps</Show>
          </div>
        );
      })}
    </div>
  );
};

const Sol1Caps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 2, 0.5), l4 = at(scene, 3, 0);
  const sw = ease(f, l4 + 14, 14);
  return (
    <>
      <Rows t1={[at(scene, 0, 0.3), at(scene, 0, 0.55), at(scene, 0, 0.8)]} t2={[at(scene, 1, 0.2), at(scene, 1, 0.5), at(scene, 1, 0.8)]} rm={l3} out={l4} />
      <Show x={1360} y={300} from={l3 + 6} to={l4} size={52} color={AMB}>same caps:</Show>
      <Show x={1360} y={370} from={l3 + 10} to={l4} size={52} color={AMB}>take them away</Show>
      <Win from={l4 + 14}>
        <Fig x={400} y={150} s={0.6} id="s1cc" ghost={1} circ={0} sqLine={0} cres={sw} />
        <Fig x={1100} y={150} s={0.6} id="s1cs" ghost={1} circ={0} sqLine={0} sq={sw} />
      </Win>
      <Show x={826} y={270} center from={l4 + 22} size={110}>=</Show>
      <Show x={960} y={560} center from={at(scene, 3, 0.4)} size={84} color={VIO}>crescents = square</Show>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => (
  <>
    <Fig x={100} y={140} s={0.75} id="s1a" sq={1} cres={1} labelA="6" />
    <Show x={800} y={150} from={at(scene, 0, 0.1)} size={110}>6 × 6</Show>
    <Badge x={1400} y={470} value="36" sub="sq units" start={at(scene, 1, 0.05)} chime={endOf(scene, 1)} />
    <Chip x={800} y={420} from={at(scene, 2, 0.1)} color={OK} size={64}>choice C ✓</Chip>
    <Show x={800} y={560} from={at(scene, 2, 0.6)} size={64} color={VIO}>no π left!</Show>
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dg = ease(f, l(1, 0.1), 24), slice = ease(f, l(1, 0.5)), tri = ease(f, l(2, 0.3)), cap = ease(f, l(2, 0.75));
  const topCres = ease(f, l(0, 0.3)), hot = ease(f, l(3, 0.5));
  const pulse = 0.8 + 0.2 * Math.sin(f / 6);
  const sector = `M ${M.c} ${M.c} L ${M.l} ${M.t} A ${M.R} ${M.R} 0 0 1 ${M.r} ${M.t} Z`;
  const tri3 = `M ${M.c} ${M.c} L ${M.l} ${M.t} L ${M.r} ${M.t} Z`;
  const capP = `M ${M.l} ${M.t} A ${M.R} ${M.R} 0 0 1 ${M.r} ${M.t} Z`;
  return (
    <>
      <Fig x={110} y={150} s={1} id="s2" half={ease(f, l(3, 0.1))} cres={[topCres * (f > l(3, 0.5) ? pulse : 1), 0.18 * topCres, 0.18 * topCres, 0.18 * topCres]} hl={hot > 0 ? 0 : -1} labelA="6">
        {slice > 0 && <path d={sector} fill="#8a90a8" fillOpacity={0.22 * slice * (1 - 0.6 * tri)} stroke={DK} strokeWidth={5} opacity={slice} />}
        {tri > 0 && <path d={tri3} fill={GRN} fillOpacity={0.85} opacity={tri} />}
        {cap > 0 && <path d={capP} fill={AMB} opacity={cap} />}
        <Seg x1={M.l} y1={M.t} x2={M.r} y2={M.d} p={dg} s={1} color={DK} />
        <Seg x1={M.r} y1={M.t} x2={M.l} y2={M.d} p={dg} s={1} color={DK} />
      </Fig>
      <Show x={760} y={130} from={l(0, 0.3)} to={l(1, 0)} size={60} color={VIO}>one crescent</Show>
      <Show x={760} y={130} from={l(1, 0.55)} size={56}>slice = 18π ÷ 4 = 4½π</Show>
      <Show x={760} y={220} from={l(2, 0.3)} size={56} color={GRN}>triangle = 36 ÷ 4 = 9</Show>
      <Show x={760} y={310} from={l(2, 0.78)} size={56} color={AMB}>cap = 4½π − 9</Show>
      <Show x={760} y={420} from={l(3, 0.15)} size={56}>half circle = 9π ÷ 2 = 4½π</Show>
      <Show x={760} y={510} from={l(3, 0.55)} size={56} color={VIO}>crescent = 4½π − (4½π − 9) = 9</Show>
      <Chip x={760} y={620} from={l(4, 0.2)} color={OK} size={64}>4 × 9 = 36</Chip>
      <Chip x={760} y={740} from={l(5, 0.45)} color={VIO} soft size={52}>just one crescent?</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const defs = [
    { l: 'A', n: '9' }, { l: 'B', n: '18' }, { l: 'E', n: '72' }, { l: 'D', n: '54' },
  ];
  const FS = 0.75;
  return (
    <>
      {defs.map((t, k) => {
        const from = at(scene, k, 0), to = k < 3 ? at(scene, k + 1, 0) : INF;
        const r = (i: number, tt = 0) => at(scene, k, tt) + 0 * i;
        const showFig = f >= from && f < to;
        const gl = (o: number) => (showFig ? o : 0);
        return (
          <div key={k}>
            <Card x={180} y={125} w={1560} h={675} color={RED} from={from} to={to} />
            <Chip x={240} y={155} from={from + 4} to={to} color={RED} size={60}>choice {t.l}: {t.n}</Chip>
            {showFig && (
              <Fig x={250} y={265} s={FS} id={`tr${k}`} sq={k === 0 ? 0 : k === 3 ? 0.25 : 0.2} sqLine={1} half={k === 0 ? 1 : 0}
                cres={k === 0 ? [1, 0.15, 0.15, 0.15] : gl(0.35)} hl={k === 0 ? 0 : -1} labelA="6">
                {k === 1 && <path d={`M ${M.l} ${M.t} H ${M.r} V ${M.c} H ${M.l} Z`} fill={RED} fillOpacity={0.45} opacity={ease(f, r(0, 0.1), 14)} />}
                {k === 1 && <Seg x1={M.l} y1={M.c} x2={M.r} y2={M.c} p={ease(f, r(0, 0.05), 14)} s={FS} color={RED} />}
              </Fig>
            )}
            {k === 0 && <>
              <Show x={760} y={295} from={r(0, 0.1)} to={to} size={60}>just one crescent</Show>
              <Show x={760} y={415} from={r(0, 0.5)} to={to} size={60} color={RED}>the question wants all 4</Show>
            </>}
            {k === 1 && <>
              <Show x={760} y={295} from={r(1, 0.1)} to={to} size={60}>half of the square</Show>
              <Show x={760} y={415} from={r(1, 0.2)} to={to} size={72} color={RED}>36 ÷ 2 = 18</Show>
              <Show x={760} y={555} from={r(1, 0.65)} to={to} size={60} color={OK}>crescents = the whole square</Show>
            </>}
            {k === 2 && <>
              <Show x={760} y={295} from={r(2, 0.1)} to={to} size={60}>the square, twice</Show>
              <Show x={760} y={415} from={r(2, 0.2)} to={to} size={72} color={RED}>2 × 36 = 72</Show>
              <Show x={760} y={555} from={r(2, 0.6)} to={to} size={60} color={C.muted}>also d² = 6² + 6² = 72</Show>
            </>}
            {k === 3 && <>
              <Show x={760} y={295} from={r(3, 0.1)} to={to} size={60}>one and a half squares</Show>
              <Show x={760} y={415} from={r(3, 0.2)} to={to} size={72} color={RED}>1½ × 36 = 54</Show>
              <Show x={760} y={555} from={r(3, 0.6)} to={to} size={60} color={OK}>crescents = exactly 1 square</Show>
            </>}
          </div>
        );
      })}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 0, 0.3)), h = ease(f, at(scene, 1, 0.1));
  return (
    <>
      <Fig a={384} b={288} x={80} y={150} s={0.9} id="v" sq={0.35 * p} sqLine={p} circ={p} half={h} halfFill={h} cres={h} labelA="16" labelB="12" qmark={ease(f, at(scene, 1, 0.5))} />
      <Show x={800} y={160} from={at(scene, 0, 0.5)} size={64}>12 by 16 rectangle</Show>
      <Show x={800} y={290} from={at(scene, 1, 0.1)} size={60}>total area of the</Show>
      <Show x={800} y={370} from={at(scene, 1, 0.1)} size={60} color={VIO}>4 crescents?</Show>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig a={384} b={288} x={80} y={150} s={0.9} id="v2" sq={0.35} half={1} halfFill={1} cres={1} labelA="16" labelB="12" qmark={1} />
    <Show x={800} y={110} from={0} size={60}>total area of the</Show>
    <Show x={800} y={190} from={0} size={60} color={VIO}>4 crescents?</Show>
    <Countdown scene={scene} seconds={5} x={1380} y={560} tick={TICK} />
  </>
);

/** Two half circles sliding together into a full circle. horizontal: left/right halves; else top/bottom. */
const Join: React.FC<{ cx: number; cy: number; r: number; horizontal: boolean; from: number; to?: number; color: string; dist: number }> = ({ cx, cy, r, horizontal, from, to = INF, color, dist }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 28), o = ease(f, from - 4, 8) * (1 - ease(f, to - 8, 8));
  const off = (1 - p) * dist;
  const A = horizontal ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} Z` : `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`;
  const B = horizontal ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} Z` : `M ${cx + r} ${cy} A ${r} ${r} 0 0 1 ${cx - r} ${cy} Z`;
  const tA = horizontal ? `translate(${-off} 0)` : `translate(0 ${-off})`, tB = horizontal ? `translate(${off} 0)` : `translate(0 ${off})`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={A} transform={tA} fill={color} fillOpacity={0.35} stroke={color} strokeWidth={6} strokeLinejoin="round" />
      <path d={B} transform={tB} fill={color} fillOpacity={0.35} stroke={color} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 0.9;
  const dg = ease(f, l(0, 0.1), 24);
  const capsIn = ease(f, l(4, 0.1)) * (1 - ease(f, l(4, 0.55), 18));
  const capsGone = f >= l(4, 0.55);
  const l5 = l(4, 0);
  return (
    <>
      <Fig a={384} b={288} x={60} y={150} s={S} id="va" sq={0.35} half={1} halfFill={0.6} cres={1} caps={capsIn} labelA="16" labelB="12">
        <Seg x1={V.l} y1={V.t} x2={V.r} y2={V.d} p={dg} s={S} color={RED} />
      </Fig>
      <Show x={800} y={130} from={l(0, 0.3)} to={l(2, 0)} size={56}>12² + 16² = 144 + 256 = 400</Show>
      <Show x={800} y={230} from={l(1, 0.1)} to={l(2, 0)} size={64}>d = 20, r = 10</Show>
      <Chip x={800} y={340} from={l(1, 0.65)} to={l(2, 0)} color={VIO} size={64}>circle = 100π</Chip>
      <Chip x={800} y={110} from={l(2, 0)} to={l5} color={VIO} soft size={56}>circle = 100π</Chip>
      <Join cx={1180} cy={380} r={130} horizontal from={l(2, 0.25)} to={l5} color={GRN} dist={230} />
      <Join cx={1590} cy={430} r={173} horizontal={false} from={l(2, 0.3)} to={l5} color={AMB} dist={160} />
      <Show x={1180} y={530} center from={l(2, 0.55)} to={l(3, 0)} size={56}>r = 6</Show>
      <Show x={1590} y={640} center from={l(2, 0.75)} to={l(3, 0)} size={56}>r = 8</Show>
      <Show x={1180} y={530} center from={l(3, 0.1)} to={l5} size={60} color={GRN}>36π</Show>
      <Show x={1590} y={640} center from={l(3, 0.3)} to={l5} size={60} color={AMB}>64π</Show>
      <Show x={800} y={700} from={l(3, 0.5)} to={l5} size={64}>36π + 64π = 100π</Show>
      <Show x={800} y={130} from={l5 + 8} size={56}>circle = rectangle + caps</Show>
      <Show x={800} y={220} from={l5 + 18} size={56}>half circles = crescents + caps</Show>
      <Show x={800} y={330} from={l(4, 0.6)} size={52} color={AMB}>take the caps away from both</Show>
      <Chip x={800} y={430} from={l(4, 0.78)} color={VIO} size={64}>crescents = rectangle</Chip>
      <Show x={800} y={570} from={l(4, 0.88)} size={96}>12 × 16</Show>
      <Badge x={1680} y={670} value="192" sub="sq units" start={l(5, 0.1)} chime={endOf(scene, 5)} />
      {capsGone && null}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0), l2 = at(scene, 1, 0);
  const sw = ease(f, at(scene, 1, 0.45), 20);
  return (
    <>
      <Rows t1={[l1 + 4, l1 + 12, l1 + 20]} t2={[l1 + 28, l1 + 36, l1 + 44]} rm={at(scene, 0, 0.55)} out={l2} sx={420} />
      <Show x={1290} y={300} from={at(scene, 0, 0.55)} to={l2} size={52} color={AMB}>same caps:</Show>
      <Show x={1290} y={370} from={at(scene, 0, 0.6)} to={l2} size={52} color={AMB}>take them away</Show>
      <Win from={l2 + 4}>
        <Fig x={700} y={130} s={0.9} id="rc" ghost={1} circ={0} sqLine={0} cres={1 - sw} sq={sw} />
      </Win>
      <Show x={960} y={700} center from={at(scene, 1, 0.5)} size={64}>a strange shape → a square</Show>
      <SignOff start={at(scene, 2, 0.35)} text="Draw your own four moons!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-circle': Sol1Circle,
  'sol1-halves': Sol1Halves,
  'sol1-caps': Sol1Caps,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four violet crescents around the circle and square. No answer, no caps.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="u" style={{ color: RED }}>Purple?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      <Fig x={85} y={0} s={0.85} id="th" cres={1} half={0.5} />
    </div>
  </ThumbFrame>
);

export type { Scene };
