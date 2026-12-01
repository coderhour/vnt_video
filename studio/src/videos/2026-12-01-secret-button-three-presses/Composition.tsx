import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-secret-button-three-presses';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GREEN = C.primary;
const RED = C.red;
const AMB = C.amber;
const BLUE = C.blue;

// ---------- small helpers ----------

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Letter: React.FC<{ x: number; y: number; start: number; ch: string; color?: string }> = ({ x, y, start, ch, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>
      {ch}
    </div>
  );
};

/** Curly brace under a pair, spanning x1..x2 at height y. */
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; start: number }> = ({ x1, x2, y, color, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const m = (x1 + x2) / 2;
  const d = `M ${x1} ${y} v 8 q 0 14 14 14 H ${m - 16} q 14 0 16 14 q 2 -14 16 -14 H ${x2 - 14} q 14 0 14 -14 v -8`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------- the calculator key and the press chain ----------

const Key: React.FC<{ label?: string; size?: number; press?: number; glow?: number }> = ({ label = 'f', size = 120, press = 0, glow = 0 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, fontStyle: 'italic', fontFamily: NUNITO, boxShadow: `0 ${8 - press * 6}px 0 #5a43d6, 0 0 ${glow * 36}px ${glow * 8}px rgba(123,97,255,${0.45 * glow})`, transform: `translateY(${press * 6}px)` }}>
    {label}
  </div>
);

const Arrow: React.FC<{ w?: number; h?: number }> = ({ w = 56, h = 40 }) => (
  <svg width={w} height={h} viewBox="0 0 56 40">
    <path d="M4 20 H46 M34 8 L48 20 L34 32" stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Orb: React.FC<{ text: string; size: number; color?: string; fill?: string; fg?: string }> = ({ text, size, color = C.muted, fill = C.card, fg = C.ink }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: fill, border: `6px solid ${color}`, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, fontFamily: NUNITO, boxSizing: 'border-box' }}>{text}</div>
);

/** ? -> [f] -> [f] -> [f] -> 5.  `shown` = number of items visible (0..2n+... in order). */
const Chain: React.FC<{ x: number; y: number; start: number; n?: number; name?: string; end?: string; size?: number; glow?: number; gap?: number }> = ({ x, y, start, n = 3, name = 'f', end = '5', size = 110, glow = 0, gap = 16 }) => {
  const f = useCurrentFrame();
  const items: React.ReactNode[] = [<Orb key="q" text="?" size={size} />];
  range(n).forEach((i) => {
    items.push(<Arrow key={`a${i}`} w={size * 0.5} h={size * 0.36} />);
    items.push(<Key key={`k${i}`} label={name} size={size} glow={glow} />);
  });
  items.push(<Arrow key="ae" w={size * 0.5} h={size * 0.36} />);
  items.push(<Orb key="e" text={end} size={size} color={GREEN} fill={C.primarySoft} />);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, ...fadeUp(f, start, 14) }}>
      {items.map((it, i) => (
        <div key={i} style={{ opacity: ease(f, start + i * 3, 8) }}>{it}</div>
      ))}
    </div>
  );
};

// ---------- the backwards tree (top-down; nodes evenly spaced, not to scale) ----------

type NodeDef = { id: string; x: number; y: number; tex: string; w: number };
const NODES: NodeDef[] = [
  { id: 'r', x: 585, y: 170, tex: '5', w: 110 },
  { id: 'wl', x: 330, y: 330, tex: '-1', w: 130 },
  { id: 'wr', x: 840, y: 330, tex: '6', w: 130 },
  { id: 'y1', x: 200, y: 500, tex: '2', w: 130 },
  { id: 'y2', x: 460, y: 500, tex: '-3', w: 130 },
  { id: 'y3', x: 710, y: 500, tex: '3+\\sqrt{15}', w: 240 },
  { id: 'y4', x: 965, y: 500, tex: '3-\\sqrt{15}', w: 240 },
];
const NODE_BY = Object.fromEntries(NODES.map((n) => [n.id, n]));
const LEAF_X = [155, 245, 415, 505, 665, 755, 920, 1010];
const LEAF_Y = 680;
// edges: 0 r-wl, 1 r-wr, 2 wl-y1, 3 wl-y2, 4 wr-y3, 5 wr-y4, 6..13 y-leaves
const EDGES: { a: [number, number]; b: [number, number] }[] = [
  ['r', 'wl'], ['r', 'wr'], ['wl', 'y1'], ['wl', 'y2'], ['wr', 'y3'], ['wr', 'y4'],
].map(([a, b]) => ({ a: [NODE_BY[a].x, NODE_BY[a].y + 42] as [number, number], b: [NODE_BY[b].x, NODE_BY[b].y - 42] as [number, number] }))
  .concat(range(8).map((i) => {
    const p = NODE_BY[`y${Math.floor(i / 2) + 1}`];
    return { a: [p.x, p.y + 42] as [number, number], b: [LEAF_X[i], LEAF_Y - 16] as [number, number] };
  }));
const GROUP: Record<string, string> = { wl: BLUE, y1: BLUE, y2: BLUE, wr: AMB, y3: AMB, y4: AMB };

type TreeProps = {
  show?: Record<string, number>; // node opacity
  edge?: number[]; // 14 progress values (default 0)
  glow?: Record<string, number>;
  tint?: Record<string, number>; // 0..1 group colour
  leaves?: number; // leaf dots opacity
  leafTint?: number;
};
const Tree: React.FC<TreeProps> = ({ show = {}, edge = [], glow = {}, tint = {}, leaves = 0, leafTint = 0 }) => (
  <>
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
      {EDGES.map((e, i) => {
        const p = edge[i] ?? 0;
        if (p <= 0) return null;
        const leafGroup = i >= 6 ? (Math.floor((i - 6) / 2) < 2 ? BLUE : AMB) : null;
        const col = i >= 6 ? (leafTint > 0.5 ? leafGroup! : C.muted) : C.muted;
        return <line key={i} x1={e.a[0]} y1={e.a[1]} x2={e.b[0]} y2={e.b[1]} stroke={col} strokeWidth={i >= 6 ? 4 : 6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
      {LEAF_X.map((lx, i) => {
        const g = Math.floor(i / 4) === 0 ? BLUE : AMB;
        const col = leafTint > 0.5 ? g : C.muted;
        return <circle key={i} cx={lx} cy={LEAF_Y} r={16} fill={leafTint > 0.5 ? col : C.card} stroke={col} strokeWidth={6} opacity={leaves} />;
      })}
    </svg>
    {NODES.map((n) => {
      const o = show[n.id] ?? 0;
      if (o <= 0) return null;
      const t = tint[n.id] ?? 0;
      const gc = GROUP[n.id];
      const g = glow[n.id] ?? 0;
      const border = t > 0.5 && gc ? gc : g > 0.3 ? AMB : n.id === 'r' ? GREEN : C.muted;
      return (
        <div key={n.id} style={{ position: 'absolute', left: n.x - n.w / 2, top: n.y - 42, width: n.w, height: 84, borderRadius: 26, background: g > 0.3 ? 'rgba(245,159,10,0.22)' : t > 0.5 && gc ? `${gc}22` : C.card, border: `6px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.85 + 0.15 * o}) ${g > 0.3 ? 'scale(1.06)' : ''}`, boxShadow: g > 0.3 ? '0 0 34px 8px rgba(245,159,10,0.4)' : '0 4px 14px rgba(30,40,80,0.08)' }}>
          <Tex tex={n.tex} size={n.w > 150 ? 48 : 50} />
        </div>
      );
    })}
  </>
);

const PX = 1110; // right panel x

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 1, 0.05);
  const presses = [a, a + 30, a + 60].map((s) => s);
  const count = presses.filter((s) => f >= s + 4).length;
  const pr = Math.max(...presses.map((s) => (f >= s && f < s + 10 ? 1 - Math.abs((f - s - 5) / 5) : 0)), 0);
  const done = f >= presses[2] + 14;
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 100, width: 500, height: 740, borderRadius: 44, background: '#2d3142', boxShadow: '0 20px 50px rgba(30,40,80,0.25)', ...fadeUp(f, 0, 10) }}>
        <div style={{ margin: '40px 40px 0', height: 150, borderRadius: 20, background: '#dff5ea', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 30px', fontSize: 100, fontWeight: 900, color: done ? GREEN : C.ink, fontFamily: NUNITO }}>
          {done ? '5' : '?'}
        </div>
        <div style={{ position: 'absolute', left: 150, top: 330, }}>
          <Key size={200} press={pr} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 600, display: 'flex', gap: 24 }}>
          {range(4).map((i) => <div key={i} style={{ width: 90, height: 56, borderRadius: 14, background: '#4a5068' }} />)}
        </div>
      </div>
      <Tx x={900} y={240} start={at(scene, 0, 0.35)} tex={'f(x)=x-\\dfrac{6}{x}'} size={92} />
      {count > 0 && (
        <div style={{ position: 'absolute', left: 900, top: 500, fontSize: 100, fontWeight: 900, color: VIO, transform: `scale(${0.8 + 0.2 * pop(f, presses[count - 1] + 4)})`, transformOrigin: 'left center' }}>
          {'×'}{count}
        </div>
      )}
      <Chain x={900} y={680} start={at(scene, 0, 0.1)} size={100} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [at(scene, 2, 0.05), at(scene, 2, 0.4), at(scene, 2, 0.75), at(scene, 3, 0.05), at(scene, 3, 0.5)];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 60, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div style={{ marginBottom: 14 }}><Tex tex={'f(x)=x-\\dfrac{6}{x}'} size={70} /></div>
        <div style={{ opacity: ease(f, at(scene, 0, 0.8), 12) }}>
          What is the <Mark on={at(scene, 1, 0.35)}>sum of all real <Tex tex="x" size={60} /></Mark> with <Tex tex="f(f(f(x)))=5" size={64} />?
        </div>
      </div>
      <Choices x={100} y={560} start={(i) => cs[i]} items={['0', '5', '15', '20', '40'].map((c) => <span key={c} style={{ fontSize: 62 }}>{c}</span>)} />
      <Chain x={560} y={700} start={at(scene, 3, 0.6)} size={80} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chain x={300} y={180} start={3} size={150} gap={22} glow={ease(f, at(scene, 0, 0.3), 14)} />
      <Pill x={620} y={370} color={VIO} style={fadeUp(f, at(scene, 0, 0.5))}>3 presses → 5</Pill>
      <div style={{ position: 'absolute', left: 300, top: 450, fontSize: 64, fontWeight: 700, ...fadeUp(f, at(scene, 1, 0.05)) }}>
        Add up <Mark on={at(scene, 1, 0.4)}>the sum of ALL real <Tex tex="x" size={64} /></Mark>
      </div>
      <Tx x={300} y={590} start={at(scene, 2, 0.1)} tex={'x\\neq 0'} size={90} color={RED} />
      <Tx x={620} y={590} start={at(scene, 2, 0.3)} tex={'\\dfrac{6}{0}'} size={80} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, at(scene, 2, 0.5), 8) }} viewBox="0 0 1920 1080">
        <line x1={600} y1={615} x2={720} y2={745} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <line x1={720} y1={615} x2={600} y2={745} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </svg>
    </>
  );
};

const makePause = (seconds: number, content: React.ReactNode, chain: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 180, width: 1050, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 58, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {content}
      </div>
      {chain}
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Sol1Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = ease(f, 3, 12);
  const e = ease(f, at(scene, 4, 0.5), 18);
  const w = ease(f, at(scene, 4, 0.65), 10);
  return (
    <>
      <Tree show={{ r, wl: w, wr: w }} edge={[e, e]} glow={{ r: ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0.1), 10)) }} />
      <Words x={PX} y={170} start={at(scene, 1, 0.2)} w={760} size={52} color={VIO}>undo the last press</Words>
      <Tx x={PX} y={260} start={at(scene, 1, 0.5)} tex={'f(w)=5'} size={72} />
      <Tx x={PX} y={380} start={at(scene, 2, 0.1)} tex={'w-\\dfrac{6}{w}=5'} size={64} />
      <Pill x={PX + 420} y={400} color={VIO} style={fadeUp(f, at(scene, 2, 0.55))}>× w</Pill>
      <Tx x={PX} y={540} start={at(scene, 3, 0.35)} tex={'w^2-5w-6=0'} size={64} />
      <Tx x={PX} y={660} start={at(scene, 4, 0.05)} tex={'(w-6)(w+1)=0'} size={64} />
      <Tx x={190} y={420} start={at(scene, 5, 0.55)} tex={'-1+6=5'} size={52} color={C.green} />
      <Tx x={720} y={420} start={at(scene, 5, 0.25)} tex={'6-1=5'} size={52} color={C.green} />
      <Check x={800} y={500} start={at(scene, 5, 0.3)}>{' '}</Check>
      <Check x={290} y={500} start={at(scene, 5, 0.6)}>{' '}</Check>
    </>
  );
};

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eA = ease(f, at(scene, 2, 0.1), 18);
  const eB = ease(f, at(scene, 5, 0.35), 18);
  const nA = ease(f, at(scene, 2, 0.3), 10);
  const nB = ease(f, at(scene, 5, 0.55), 10);
  const gL = ease(f, at(scene, 0, 0.05), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  const gR = ease(f, at(scene, 3, 0.05), 10) * (1 - ease(f, at(scene, 6, 0), 10));
  const gAll = ease(f, at(scene, 6, 0.05), 12);
  const g = { wl: gL, wr: gR, y1: gAll, y2: gAll, y3: gAll, y4: gAll };
  const endA = at(scene, 3, 0);
  const endB = at(scene, 6, 0);
  return (
    <>
      <Tree show={{ r: 1, wl: 1, wr: 1, y1: nA, y2: nA, y3: nB, y4: nB }} edge={[1, 1, eA, eA, eB, eB]} glow={g} />
      {/* group -1 */}
      <Tx x={PX} y={170} start={at(scene, 0, 0.3)} end={endA} tex={'f(y)=-1'} size={72} />
      <Tx x={PX} y={290} start={at(scene, 1, 0.1)} end={endA} tex={'y^2+y-6=0'} size={64} />
      <Tx x={PX} y={410} start={at(scene, 1, 0.55)} end={endA} tex={'(y-2)(y+3)=0'} size={64} />
      <Brace x1={150} x2={510} y={560} color={BLUE} start={at(scene, 2, 0.55)} />
      <Tx x={150} y={615} start={at(scene, 2, 0.6)} tex={'2+(-3)=-1'} size={52} color={BLUE} />
      {/* group 6 */}
      <Tx x={PX} y={170} start={at(scene, 3, 0.1)} end={endB} tex={'f(y)=6'} size={72} />
      <Tx x={PX} y={290} start={at(scene, 3, 0.45)} end={endB} tex={'y^2-6y-6=0'} size={64} />
      <Tx x={PX} y={410} start={at(scene, 4, 0.25)} end={endB} tex={'y=\\dfrac{6\\pm\\sqrt{60}}{2}'} size={64} />
      <Tx x={PX} y={610} start={at(scene, 5, 0.1)} end={endB} tex={'y=3\\pm\\sqrt{15}'} size={64} />
      <Brace x1={610} x2={1070} y={560} color={AMB} start={at(scene, 5, 0.6)} />
      <Tx x={740} y={615} start={at(scene, 5, 0.65)} tex={'\\text{sum}=6'} size={52} color={AMB} />
      <Tx x={650} y={705} start={at(scene, 5, 0.8)} tex={'+\\sqrt{15}-\\sqrt{15}=0'} size={50} color={C.muted} />
      {/* all four */}
      <Words x={PX} y={190} start={at(scene, 6, 0.1)} w={780} size={44} color={VIO}>the four middle numbers add to</Words>
      <Tx x={PX} y={320} start={at(scene, 6, 0.4)} tex={'(-1)+6=5'} size={96} color={C.green} />
    </>
  );
};

const Sol1Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = ease(f, at(scene, 0, 0.2), 14);
  const T = { wl: tint, wr: tint, y1: tint, y2: tint, y3: tint, y4: tint };
  const leaves = ease(f, at(scene, 4, 0.15), 14);
  const endP = at(scene, 5, 0);
  const hl = at(scene, 3, 0.45);
  return (
    <>
      <Tree show={{ r: 1, wl: 1, wr: 1, y1: 1, y2: 1, y3: 1, y4: 1 }} edge={[1, 1, 1, 1, 1, 1, leaves, leaves, leaves, leaves, leaves, leaves, leaves, leaves]} tint={T} leaves={leaves} leafTint={tint} />
      <Words x={PX} y={165} start={at(scene, 0, 0.45)} end={endP} w={760} size={52} color={VIO}>pair sum = parent</Words>
      <Tx x={PX} y={255} start={at(scene, 1, 0.55)} end={endP} tex={'(u-r)(u-s)=0'} size={64} />
      <Tx x={PX} y={365} start={at(scene, 2, 0.45)} end={endP} tex={'u^2-(r+s)u+rs=0'} size={58} />
      <Tx x={PX} y={365} start={hl} end={endP} tex={'u^2\\textcolor{#7b61ff}{-(r+s)u}+rs=0'} size={58} />
      <Tx x={PX} y={475} start={at(scene, 3, 0.2)} end={endP} tex={'u^2-vu-6=0'} size={64} />
      <Tx x={PX} y={475} start={hl} end={endP} tex={'u^2\\textcolor{#7b61ff}{-vu}-6=0'} size={64} />
      <Tx x={PX} y={595} start={at(scene, 3, 0.7)} end={endP} tex={'r+s=v'} size={84} color={VIO} />
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          <Brace x1={LEAF_X[2 * k] - 30} x2={LEAF_X[2 * k + 1] + 30} y={712} color={k < 2 ? BLUE : AMB} start={at(scene, 4, 0.4 + 0.1 * k)} />
          <Words x={NODE_BY[`y${k + 1}`].x} y={770} start={at(scene, 4, 0.45 + 0.1 * k)} w={250} size={40} color={k < 2 ? BLUE : AMB} align="center">adds to y</Words>
        </div>
      ))}
      <Words x={PX} y={165} start={at(scene, 5, 0.1)} w={760} size={52} color={VIO}>add all four pairs</Words>
      <Tx x={PX} y={255} start={at(scene, 5, 0.2)} tex={'(3+\\sqrt{15})+(3-\\sqrt{15})'} size={60} color={AMB} />
      <Tx x={PX} y={365} start={at(scene, 5, 0.4)} tex={'+\\,2+(-3)'} size={60} color={BLUE} />
      <Tx x={PX} y={475} start={at(scene, 5, 0.65)} tex={'=5'} size={92} color={C.green} />
      <Answer x={1560} y={700} value="5" start={at(scene, 6, 0.95)} chime={CHIME} />
      <Pill x={1700} y={640} color={C.green} style={fadeUp(f, at(scene, 6, 0.95))}>B</Pill>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const endAll = at(scene, 7, 0);
  const bars = [
    { y: 190, label: 'last: 2 numbers', s: at(scene, 7, 0.1) },
    { y: 350, label: 'middle: 4 numbers', s: at(scene, 7, 0.45) },
    { y: 510, label: 'start: 8 numbers', s: at(scene, 8, 0.1) },
  ];
  // one token slides 5 down through the three bars
  const t1 = ease(f, at(scene, 7, 0.55), 24);
  const t2 = ease(f, at(scene, 8, 0.0), 24);
  const ty = 190 + 160 * t1 + 160 * t2;
  const tokenO = ease(f, at(scene, 7, 0.1), 8);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, endAll, 10) }}>
        <Tx x={110} y={170} start={at(scene, 0, 0.35)} tex={'f(u)=v'} size={76} />
        <Tx x={110} y={290} start={at(scene, 1, 0.4)} tex={'u^2-vu-6=0'} size={66} />
        <Tx x={110} y={410} start={at(scene, 2, 0.5)} tex={'r+s=v'} size={80} color={VIO} />
        <Words x={560} y={425} start={at(scene, 2, 0.55)} w={400} size={46} color={VIO}>roots add to v</Words>
        <Tx x={1000} y={170} start={at(scene, 3, 0.5)} tex={'\\Delta=v^2+24'} size={72} />
        <Tx x={1000} y={290} start={at(scene, 4, 0.5)} tex={'v^2\\ge 0\\Rightarrow v^2+24>0'} size={60} />
        <Check x={1000} y={400} start={at(scene, 4, 0.8)}>always 2 real roots</Check>
        <Tx x={1000} y={510} start={at(scene, 5, 0.3)} tex={'r\\cdot s=-6'} size={70} />
        <Words x={1000} y={620} start={at(scene, 5, 0.55)} w={860} size={52} color={RED}>neither root is 0</Words>
        {/* one x, one arrow */}
        <div style={{ opacity: ease(f, at(scene, 6, 0.1), 12) }}>
          <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
            <circle cx={160} cy={660} r={36} fill={C.card} stroke={C.muted} strokeWidth={6} />
            <line x1={200} y1={660} x2={420} y2={660} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
            <polygon points="440,660 410,640 410,680" fill={VIO} />
            <circle cx={500} cy={660} r={50} fill={C.card} stroke={GREEN} strokeWidth={6} />
            <line x1={200} y1={675} x2={360} y2={750} stroke={RED} strokeWidth={6} strokeLinecap="round" strokeDasharray="12 12" opacity={0.7} />
            <circle cx={440} cy={770} r={40} fill={C.card} stroke={RED} strokeWidth={6} strokeDasharray="10 8" />
            <line x1={400} y1={730} x2={480} y2={810} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            <line x1={480} y1={730} x2={400} y2={810} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          </svg>
          <div style={{ position: 'absolute', left: 135, top: 630, fontSize: 54, fontWeight: 900, fontStyle: 'italic' }}>x</div>
          <div style={{ position: 'absolute', left: 482, top: 630, fontSize: 54, fontWeight: 900, fontStyle: 'italic' }}>v</div>
        </div>
        <Words x={585} y={620} start={at(scene, 6, 0.3)} w={380} size={46} color={C.ink}>one x, one arrow out</Words>
      </div>
      {bars.map((b, i) => (
        <div key={i} style={{ position: 'absolute', left: 330, top: b.y, width: 860, height: 120, borderRadius: 26, background: C.card, border: `6px solid ${VIO}`, boxSizing: 'border-box', boxShadow: '0 6px 22px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px', fontSize: 44, fontWeight: 800, opacity: ease(f, b.s, 10) }}>
          <span style={{ color: C.muted }}>{b.label}</span>
          <Tex tex={'\\text{sum}=5'} size={56} color={VIO} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 200, top: ty + 10, width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tokenO, boxShadow: '0 8px 20px rgba(245,159,10,0.4)' }}>5</div>
      <Words x={1260} y={535} start={at(scene, 8, 0.45)} w={600} size={52} color={VIO}>8 starting numbers</Words>
      <Pill x={330} y={720} color={VIO} style={fadeUp(f, at(scene, 9, 0.35))}>roots messy, sums simple</Pill>
    </>
  );
};

type TrapDef = { x: number; y: number; ch: string; tex: string; note?: string; s: number };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: TrapDef[] = [
    { x: 90, y: 150, ch: 'A', tex: '\\text{answers in }\\pm\\text{ pairs}\\Rightarrow 0', s: at(scene, 0, 0.35) },
    { x: 990, y: 150, ch: 'C', tex: '5+5+5=15', note: 'one 5 per layer', s: at(scene, 2, 0.35) },
    { x: 90, y: 490, ch: 'D', tex: '5\\times4=20', note: 'each pair adds to its own y', s: at(scene, 3, 0.3) },
    { x: 990, y: 490, ch: 'E', tex: '5\\times8=40', note: 'a 5 for every answer', s: at(scene, 4, 0.3) },
  ];
  return (
    <>
      {cards.map((c) => (
        <div key={c.ch}>
          <Card x={c.x} y={c.y} w={840} h={310} start={c.s - 4} border={RED} />
          <Letter x={c.x + 70} y={c.y + 75} start={c.s} ch={c.ch} />
          <Tx x={c.x + 140} y={c.y + 36} start={c.s + 4} tex={c.tex} size={c.ch === 'A' ? 52 : 70} />
          {c.note && <Words x={c.x + 50} y={c.y + 210} start={c.s + 30} w={760} size={46} color={RED}>{c.note}</Words>}
        </div>
      ))}
      <Tx x={150} y={268} start={at(scene, 1, 0.1)} tex={'6+(-1)=5\\neq 0'} size={70} color={RED} />
      <Words x={150} y={372} start={at(scene, 1, 0.5)} w={760} size={46} color={RED}>they don't cancel</Words>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  return (
    <>
      <Tx x={150} y={200} start={at(scene, 0, 0.3)} tex={'g(x)=2x-\\dfrac{3}{x}'} size={92} />
      <Tx x={150} y={430} start={at(scene, 1, 0.15)} tex={'g(g(x))=4'} size={92} />
      <Words x={150} y={570} start={at(scene, 1, 0.45)} w={1500} size={56} color={VIO}>sum of all real x?</Words>
      <Chain x={150} y={690} start={at(scene, 1, 0.6)} n={2} name="g" end="4" size={110} />
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = { x: 1430, y: 190 };
  const mids = [1180, 1680];
  const leafs = [1080, 1280, 1580, 1780];
  const my = 340;
  const ly = 590;
  const e1 = ease(f, at(scene, 4, 0.1), 18);
  const e2 = ease(f, at(scene, 5, 0.1), 18);
  const dot = (x: number, y: number, r: number, o: number, col: string) => <circle cx={x} cy={y} r={r} fill={C.card} stroke={col} strokeWidth={6} opacity={o} />;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        {mids.map((m) => <line key={m} x1={T.x} y1={T.y + 40} x2={m} y2={my - 28} stroke={C.muted} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - e1} />)}
        {leafs.map((l, i) => <line key={l} x1={mids[i < 2 ? 0 : 1]} y1={my + 28} x2={l} y2={ly - 18} stroke={C.muted} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - e2} />)}
        {mids.map((m) => dot(m, my, 28, e1, VIO))}
        {leafs.map((l) => dot(l, ly, 20, e2, GREEN))}
      </svg>
      <div style={{ position: 'absolute', left: T.x - 55, top: T.y - 42, width: 110, height: 84, borderRadius: 26, background: C.card, border: `6px solid ${GREEN}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 4, 0), 10), fontSize: 50, fontWeight: 900 }}>4</div>
      <Tx x={110} y={170} start={at(scene, 0, 0.3)} tex={'g(u)=v'} size={68} />
      <Tx x={110} y={270} start={at(scene, 1, 0.4)} tex={'2u^2-vu-3=0'} size={64} />
      <Tx x={110} y={370} start={at(scene, 2, 0.4)} tex={'\\Delta=v^2+24>0'} size={64} />
      <Tx x={110} y={470} start={at(scene, 3, 0.2)} tex={'u^2-\\dfrac{v}{2}u-\\dfrac{3}{2}=0'} size={60} />
      <Words x={110} y={640} start={at(scene, 3, 0.55)} w={900} size={56} color={VIO}>pair sum = v/2</Words>
      <Pill x={110} y={730} color={VIO} style={fadeUp(f, at(scene, 3, 0.7))}>the twist: ÷ 2</Pill>
      <Brace x1={mids[0] - 40} x2={mids[1] + 40} y={390} color={VIO} start={at(scene, 4, 0.55)} />
      <Tx x={1340} y={450} start={at(scene, 4, 0.6)} tex={'\\dfrac{4}{2}=2'} size={60} color={VIO} />
      <Brace x1={leafs[0] - 30} x2={leafs[3] + 30} y={640} color={GREEN} start={at(scene, 5, 0.5)} />
      <Tx x={1330} y={690} start={at(scene, 5, 0.6)} tex={'\\dfrac{2}{2}=1'} size={60} color={GREEN} />
      <Answer x={1750} y={745} value="1" start={at(scene, 5, 0.97)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const so = at(scene, 2, 0.1);
  return (
    <>
      <Card x={150} y={160} w={1620} h={380} start={4} border={VIO} />
      <Words x={200} y={190} start={at(scene, 0, 0.1)} w={1520} size={60}>To add up the solutions, no need to find them.</Words>
      <Words x={200} y={300} start={at(scene, 1, 0.1)} w={1520} size={60} color={VIO} weight={900}>pair sum = the number it lands on</Words>
      <Words x={200} y={410} start={at(scene, 1, 0.5)} w={1520} size={60} color={GREEN} weight={900}>→ the sum passes through</Words>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 560 + i * 280, top: 640, ...fadeUp(f, at(scene, 1, 0.6 + 0.1 * i)) }}>
          <div style={{ width: 210, height: 110, borderRadius: 26, background: C.card, border: `6px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>5</div>
        </div>
      ))}
      <SignOff start={so} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, <><div>Sum of all real <Tex tex="x" size={58} /> with <Tex tex="f(f(f(x)))=5" size={62} />,</div><div>where <Tex tex={'f(x)=x-\\dfrac{6}{x}'} size={62} />?</div></>, <Chain x={100} y={640} start={8} size={90} />),
  'sol1-last': Sol1Last,
  'sol1-middle': Sol1Middle,
  'sol1-pattern': Sol1Pattern,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(5, <><div>Sum of all real <Tex tex="x" size={58} /> with</div><div><Tex tex="g(g(x))=4" size={62} />,</div><div>where <Tex tex={'g(x)=2x-\\dfrac{3}{x}'} size={62} />?</div></>, <Chain x={100} y={640} start={8} n={2} name="g" end="4" size={100} />),
  'variant-a': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the press chain, big. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Skip the', <span style={{ color: VIO }}>Roots?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, width: '100%' }}>
      <Tex tex={'f(x)=x-\\dfrac{6}{x}'} size={72} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Orb text="x" size={96} />
        {range(3).map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Arrow w={34} h={30} />
            <Key size={100} />
          </div>
        ))}
        <Arrow w={34} h={30} />
        <Orb text="5" size={96} color={GREEN} fill={C.primarySoft} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
