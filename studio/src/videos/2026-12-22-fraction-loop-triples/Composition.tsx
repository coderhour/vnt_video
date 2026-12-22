import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Text } from '../../lib/ui';

export const SLUG = '2026-12-22-fraction-loop-triples';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const OK = C.green;

const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
const Chime: React.FC<{ at: number }> = ({ at: fr }) => (
  <Sequence from={Math.max(0, fr)} durationInFrames={70} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));

/** One maths row. `x` set = left aligned at x; otherwise centred on the screen. */
const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ y, tex, start, end, x, size = 56, color = C.ink, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  const inner = (
    <div style={{ whiteSpace: 'nowrap', ...s, opacity: op, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return x === undefined ? (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center' }}>{inner}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; size?: number; center?: boolean; fill?: string; textColor?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, color, end, size = 48, center, fill = C.card, textColor = C.ink, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: fill, color: textColor, border: `5px solid ${color}`, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 16, ...s, opacity: op, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, ...style }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; size?: number; color?: string; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 800, start, end, size = 46, color = C.ink, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...s, opacity: op }}>
      {children}
    </Text>
  );
};

const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', display: 'inline-flex', alignItems: 'center' }}>
      {children}
    </span>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, border, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, ...s, opacity: op, ...style }}>
      {children}
    </div>
  );
};

const AnswerChip: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 90, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 40, padding: '10px 50px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

const CheckRow: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x, y, start, end, tex, size = 52 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} />
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Overlay that strikes the children out (a red line drawn left to right from `on`). */
const Strike: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = RED, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `calc(${p * 100}% + 12px)`, marginTop: -4, background: color, borderRadius: 4 }} />
    </div>
  );
};

/** Sticky note "x, y, z ≥ 0", top right, from sol1-signs on. */
const Sticky: React.FC<{ start?: number }> = ({ start = -100 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 1490, top: 108, background: '#fff3bf', borderRadius: 14, padding: '6px 26px', boxShadow: '0 6px 16px rgba(30,40,80,0.14)', transform: `rotate(-2deg) ${s.transform}`, opacity: s.opacity, whiteSpace: 'nowrap' }}>
      <Tex tex="x,\,y,\,z\ge 0" size={52} />
    </div>
  );
};

// ============================ the loop diagram ============================
const NODES: Record<string, [number, number]> = { x: [350, 90], y: [110, 500], z: [590, 500] };
const CEN: [number, number] = [350, 363];
const EDGES: [string, string][] = [['y', 'x'], ['z', 'y'], ['x', 'z']]; // from input to output: x = g(y)

const edgePath = (from: string, to: string) => {
  const a = NODES[from];
  const b = NODES[to];
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = [m[0] - CEN[0], m[1] - CEN[1]];
  const L = Math.hypot(d[0], d[1]);
  const c = [m[0] + (d[0] / L) * 100, m[1] + (d[1] / L) * 100];
  const all = range(81).map((i) => {
    const t = i / 80;
    return [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]] as [number, number];
  });
  const s = all.findIndex((p) => Math.hypot(p[0] - a[0], p[1] - a[1]) >= 74);
  let e = all.length - 1;
  while (e > 0 && Math.hypot(all[e][0] - b[0], all[e][1] - b[1]) < 84) e--;
  return all.slice(s, e + 1);
};
const PATHS = EDGES.map(([a, b]) => edgePath(a, b));

type DiagramProps = {
  left: number;
  top: number;
  scale?: number;
  opacity?: number;
  machineTex?: string | null;
  machineText?: string;
  pulse?: number;
  nodeFill?: Partial<Record<string, string>>;
  arrowColor?: (i: number) => string;
  arrowOp?: number;
  dots?: (number | null)[];
  children?: React.ReactNode;
};
const LoopDiagram: React.FC<DiagramProps> = ({ left, top, scale = 1, opacity = 1, machineTex = '\\dfrac{2t^2}{1+t^2}', machineText, pulse = 1, nodeFill = {}, arrowColor, arrowOp = 1, dots, children }) => {
  if (opacity <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left, top, width: 700 * scale, height: 600 * scale, opacity }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 700, height: 600, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <svg width={700} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          {PATHS.map((p, i) => {
            const col = arrowColor ? arrowColor(i) : C.muted;
            const end = p[p.length - 1];
            const prev = p[p.length - 4];
            const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
            const tip: [number, number] = [end[0] + Math.cos(ang) * 22, end[1] + Math.sin(ang) * 22];
            const l = [tip[0] - Math.cos(ang - 0.45) * 36, tip[1] - Math.sin(ang - 0.45) * 36];
            const r = [tip[0] - Math.cos(ang + 0.45) * 36, tip[1] - Math.sin(ang + 0.45) * 36];
            const dd = p.map((q, k) => `${k ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
            const dp = dots?.[i];
            const di = dp == null ? null : p[Math.min(p.length - 1, Math.max(0, Math.round(dp * (p.length - 1))))];
            return (
              <g key={i} opacity={arrowOp}>
                <path d={dd} stroke={col} strokeWidth={11} fill="none" strokeLinecap="round" />
                <path d={`M${tip[0]} ${tip[1]} L${l[0]} ${l[1]} L${r[0]} ${r[1]} Z`} fill={col} stroke={col} strokeWidth={4} strokeLinejoin="round" />
                {di && dp! > 0 && dp! < 1 && <circle cx={di[0]} cy={di[1]} r={20} fill={AMB} stroke="#fff" strokeWidth={5} />}
              </g>
            );
          })}
          {Object.entries(NODES).map(([k, [cx, cy]]) => (
            <g key={k}>
              <circle cx={cx} cy={cy} r={60} fill={nodeFill[k] ?? GRN} />
              <text x={cx} y={cy + 4} fontFamily={NUNITO} fontWeight={900} fontSize={84} fill="#fff" textAnchor="middle" dominantBaseline="middle">
                {k}
              </text>
            </g>
          ))}
        </svg>
        <div style={{ position: 'absolute', left: 350 - 150, top: 363 - 95, width: 300, height: 190, background: '#fff', border: `8px solid ${VIO}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pulse})`, color: VIO, boxShadow: '0 8px 24px rgba(123,97,255,0.2)', fontSize: 56, fontWeight: 900 }}>
          {machineTex ? <Tex tex={machineTex} size={64} color={VIO} /> : machineText}
        </div>
        {children}
      </div>
    </div>
  );
};
/** Small label inside a diagram's inner 700x600 space. */
const DTag: React.FC<{ x: number; y: number; color: string; children: React.ReactNode }> = ({ x, y, color, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: '#fff', border: `5px solid ${color}`, borderRadius: 20, padding: '2px 18px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>{children}</div>
);

// ---------- the three equations ----------
const EQS = ['x=\\dfrac{2y^2}{1+y^2}', 'y=\\dfrac{2z^2}{1+z^2}', 'z=\\dfrac{2x^2}{1+x^2}'];
const EQS2 = ['x=\\dfrac{3y^2}{2+y^2}', 'y=\\dfrac{3z^2}{2+z^2}', 'z=\\dfrac{3x^2}{2+x^2}'];
const CHOICES = ['1', '2', '3', '4', '8'];
const choiceItems = () => CHOICES.map((c, i) => <span key={i}>{c}</span>);

// ============================ scenes ============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const sh = ease(f, l1 - 4, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, opacity: ease(f, 0, 8), whiteSpace: 'nowrap', transform: `translateY(${-sh * 0}px) scale(${1 - 0.4 * sh})`, transformOrigin: '50% 0' }}>
        <Tex tex="\dfrac{2y^2}{1+y^2}" size={120} />
        <Hl on={at(scene, 0, 0.6)}>
          <Tex tex="\le y" size={120} />
        </Hl>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 56, fontWeight: 900 }}>for y ≥ 0</div>
      </div>
      {EQS.map((e, i) => (
        <Eq key={i} x={170} y={330 + i * 175} tex={e} size={50} start={l1 + i * 12} />
      ))}
      <LoopDiagram left={1130} top={330} scale={0.75} opacity={ease(f, l1 + 20, 18)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (i: number, y: number) => {
    const a = ease(f, at(scene, i + 2, 0), 8) * (1 - ease(f, at(scene, i + 3, 0), 8));
    return (
      <div key={i} style={{ position: 'absolute', left: 200, width: 1520, top: y, display: 'flex', justifyContent: 'center' }}>
        <div style={{ padding: '4px 36px', borderRadius: 22, background: `rgba(12,194,129,${0.2 * a})`, border: `4px solid rgba(12,194,129,${a})`, opacity: ease(f, at(scene, 1, 0.5) + i * 8, 12) }}>
          <Tex tex={EQS[i]} size={44} />
        </div>
      </div>
    );
  };
  return (
    <>
      <Card x={120} y={110} w={1680} start={4} style={{ height: 710, padding: '24px 40px' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: VIO }}>AMC 10-style</div>
        <div style={{ fontSize: 50, fontWeight: 700, textAlign: 'center', marginTop: 4, opacity: ease(f, at(scene, 1, 0.1), 14) }}>
          How many ordered triples (x, y, z) of real numbers satisfy:
        </div>
      </Card>
      {[0, 1, 2].map((i) => row(i, 262 + i * 160))}
      <Choices x={560} y={742} start={(i) => at(scene, 5, 0.05 + i * 0.17)} items={choiceItems()} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const a = 1 - ease(f, l1 - 6, 10);
  const pulse = 1 + 0.04 * Math.sin(f / 5) * (f < l1 ? 1 : 0);
  const seg = (i: number) => {
    const s = l1 + 140 * 0 + Math.round(scene.lines[1].frames * (0.12 + i * 0.28));
    const p = (f - s) / Math.round(scene.lines[1].frames * 0.24);
    return p <= 0 || p >= 1 ? null : p;
  };
  return (
    <>
      {a > 0.001 && (
        <div style={{ opacity: a }}>
          <div style={{ position: 'absolute', left: 560, top: 230, width: 800, height: 380, background: '#fff', border: `10px solid ${VIO}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 36px rgba(123,97,255,0.22)', transform: `scale(${pulse * pop(f, 4)})` }}>
            <Tex tex="\dfrac{2t^2}{1+t^2}" size={120} color={VIO} />
          </div>
          <Chip x={290} y={390} start={at(scene, 0, 0.3)} color={GRN} size={56} center>put in t</Chip>
          <div style={{ position: 'absolute', left: 400, top: 440, width: 150, height: 14, background: GRN, borderRadius: 7, opacity: ease(f, at(scene, 0, 0.3), 10) }} />
          <div style={{ position: 'absolute', left: 1370, top: 440, width: 150, height: 14, background: GRN, borderRadius: 7, opacity: ease(f, at(scene, 0, 0.55), 10) }} />
          <Chip x={1690} y={390} start={at(scene, 0, 0.55)} color={VIO} size={56} center>out</Chip>
        </div>
      )}
      <LoopDiagram left={610} top={190} opacity={ease(f, l1 - 4, 14)} arrowColor={(i) => (seg(i) !== null ? AMB : C.muted)} dots={[seg(0), seg(1), seg(2)]} />
      <Note x={1330} y={300} w={400} start={at(scene, 1, 0.78)} size={84} color={VIO} weight={900}>loop!</Note>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 130, ...fadeUp(f, 4), background: C.card, borderRadius: 26, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        {EQS.map((e, i) => (
          <div key={i} style={{ marginBottom: i < 2 ? 30 : 0 }}>
            <Tex tex={e} size={48} />
          </div>
        ))}
      </div>
      <Choices x={90} y={640} start={() => 8} items={choiceItems()} />
      <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Signs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const g = (s: string) => `{\\color{${OK}}${s}}`;
  const b = (s: string) => `{\\color{${BLU}}${s}}`;
  return (
    <>
      {/* L0: are x, y, z negative? */}
      {['x', 'y', 'z'].map((k, i) => (
        <div key={k} style={{ position: 'absolute', left: 560 + i * 400 - 70, top: 130, width: 140, ...fadeUp(f, 4 + i * 8), opacity: ease(f, 4 + i * 8, 12) * (1 - ease(f, l1, 8) * 0.0) }}>
          <svg width={140} height={140}>
            <circle cx={70} cy={70} r={62} fill={GRN} />
            <text x={70} y={74} fontFamily={NUNITO} fontWeight={900} fontSize={84} fill="#fff" textAnchor="middle" dominantBaseline="middle">{k}</text>
          </svg>
        </div>
      ))}
      <Chip x={960} y={300} start={at(scene, 0, 0.1)} center color={AMB} size={60}>negative?</Chip>
      {/* L1: one equation, top green, bottom blue */}
      <Eq y={400} tex={`x=\\dfrac{${g('2y^2')}}{${b('1+y^2')}}`} size={92} start={l1 + 4} />
      <Chip x={1290} y={420} start={at(scene, 1, 0.25)} color={OK} size={50}>2 × square ≥ 0</Chip>
      <Chip x={1290} y={530} start={at(scene, 1, 0.6)} color={BLU} size={50}>1 + y² &gt; 0</Chip>
      {/* L2: result */}
      <Eq y={690} tex="x,\ y,\ z\ \ge\ 0" size={96} start={l2 + 20} color={C.ink} />
      <Sticky start={at(scene, 2, 0.7)} />
    </>
  );
};

const Sol1Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const ts = [0, 1, 2, 3];
  const colX = (i: number) => 480 + i * 170;
  const cell = (i: number, y: number, tex: string, start: number, color = C.ink) => (
    <div key={`${y}-${i}`} style={{ position: 'absolute', left: colX(i) - 70, top: y, width: 140, display: 'flex', justifyContent: 'center', ...fadeUp(f, start), opacity: vis(f, start, l3) }}>
      <Tex tex={tex} size={56} color={color} />
    </div>
  );
  const lab = (y: number, tex: string, start: number) => (
    <div style={{ position: 'absolute', left: 120, top: y, ...fadeUp(f, start), opacity: vis(f, start, l3) }}>
      <Tex tex={tex} size={56} />
    </div>
  );
  const vals = ['2', '1', '0.4', '0.2'];
  return (
    <>
      <Eq y={115} tex="\dfrac{2t^2}{1+t^2}=2-\dfrac{2}{1+t^2}" size={64} start={at(scene, 0, 0.15)} end={l3} />
      <Eq y={310} tex="2-\dfrac{2}{1+t^2}=\dfrac{{\color{#7b61ff}\cancel{2}}+2t^2{\color{#7b61ff}\cancel{-2}}}{1+t^2}=\dfrac{2t^2}{1+t^2}" size={56} start={at(scene, 1, 0.15)} end={l3} />
      {lab(490, 't', l2 + 4)}
      {ts.map((t, i) => cell(i, 490, String(t), l2 + 4 + i * 6))}
      {lab(565, '1+t^2', at(scene, 2, 0.25))}
      {ts.map((t, i) => cell(i, 565, String(1 + t * t), at(scene, 2, 0.25) + i * 6))}
      {lab(655, '\\dfrac{2}{1+t^2}', at(scene, 2, 0.5))}
      {vals.map((v, i) => cell(i, 683, v, at(scene, 2, 0.5) + i * 6, BLU))}
      <Chip x={1230} y={565} start={at(scene, 2, 0.3)} color={C.muted} end={l3} size={48}>1 + t² grows ↑</Chip>
      <Chip x={1230} y={675} start={at(scene, 2, 0.55)} color={BLU} end={l3} size={48}>2 over it shrinks ↓</Chip>
      <Card x={360} y={330} w={1200} start={l3 + 6} border={OK} style={{ textAlign: 'center', padding: '34px 40px' }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: OK }}>The rule</div>
        <div style={{ fontSize: 64, fontWeight: 900, marginTop: 6 }}>
          inputs ≥ 0: bigger in <span style={{ color: C.muted }}>→</span> bigger out
        </div>
      </Card>
      <Sticky />
    </>
  );
};

const Sol1Chase: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const RX = 880;
  const L5 = l(5, 0.05);
  const chainA = 1 - ease(f, L5 + 10, 14);
  const p5 = ease(f, L5 + 10, 14);
  const fade = (s: number, e?: number) => vis(f, s, e);
  const hot = f >= l(1, 0.1) && f < l(3, 0);
  return (
    <>
      <LoopDiagram left={80} top={130} scale={0.8} nodeFill={{ x: AMB, y: AMB }} arrowColor={(i) => (hot && i < 2 ? AMB : C.muted)} opacity={1}>
        <div style={{ opacity: fade(l(1, 0.35), l(3, 0)) }}>
          <DTag x={600} y={215} color={AMB}>x → z</DTag>
          <DTag x={100} y={215} color={AMB}>y → x</DTag>
        </div>
      </LoopDiagram>
      {/* rows */}
      <Eq x={RX} y={150} tex="x\ge y" size={84} start={l(0, 0.1)} />
      <Chip x={RX + 330} y={162} start={l(0, 0.3)} color={VIO} size={44}>suppose</Chip>
      <Eq x={RX} y={290} tex="z\ge x" size={84} start={l(2, 0.35)} />
      <Chip x={RX + 330} y={302} start={l(2, 0.5)} color={VIO} size={44}>bigger in, bigger out</Chip>
      <Eq x={RX} y={430} tex="y\ge z" size={84} start={l(3, 0.55)} />
      {/* chain */}
      <div style={{ position: 'absolute', left: RX, top: 580, opacity: chainA, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        <div style={{ opacity: fade(l(4, 0.1)) }}><Tex tex="x" size={96} color={VIO} /></div>
        <div style={{ opacity: fade(l(4, 0.22)) }}><Tex tex="\ge y" size={96} /></div>
        <div style={{ opacity: fade(l(4, 0.4)) }}><Tex tex="\ge z" size={96} /></div>
        <div style={{ opacity: fade(l(4, 0.58)) }}><Tex tex="\ge" size={96} /></div>
        <div style={{ opacity: fade(l(4, 0.58)) }}><Tex tex="x" size={96} color={VIO} /></div>
      </div>
      <svg width={900} height={140} style={{ position: 'absolute', left: RX, top: 680, opacity: fade(l(4, 0.8)) * chainA }}>
        <path d="M 560 10 Q 280 130 36 14" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 36 14 L 70 26 M 36 14 L 50 48" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" />
      </svg>
      {p5 > 0.001 && (
        <div style={{ position: 'absolute', left: RX, top: 570, opacity: p5, transform: `scale(${pop(f, L5 + 10)})`, transformOrigin: 'left center' }}>
          <Tex tex="x=y=z" size={130} color={OK} />
        </div>
      )}
      <Chime at={endOf(scene, 5) - 10} />
      <Note x={RX} y={760} w={900} start={l(6, 0.1)} size={44} color={C.muted}>x ≤ y flips every sign: same result</Note>
      <Sticky />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cardX = 1000;
  const tri = (x: number, tex: string, start: number, border: string) => (
    <Card x={x} y={230} w={320} start={start} border={border} style={{ padding: '10px 10px', textAlign: 'center' }}>
      <Tex tex={tex} size={64} />
    </Card>
  );
  const bAnim = ease(f, l(6, 0.5), 10);
  return (
    <>
      <Eq x={150} y={115} tex="x=\dfrac{2x^2}{1+x^2}" size={64} start={l(0, 0.15)} />
      <Eq x={150} y={330} tex="x+x^3=2x^2" size={68} start={l(1, 0.5)} />
      <Eq x={150} y={430} tex="x^3-2x^2+x=0" size={68} start={l(2, 0.5)} />
      <Eq x={150} y={530} tex="x(x-1)^2=0" size={72} start={l(3, 0.5)} style={{ border: `5px solid ${GRN}`, borderRadius: 20, padding: '0 22px' }} />
      <Eq x={150} y={660} tex="x=0\ \ \text{or}\ \ x=1" size={68} start={l(4, 0.15)} />
      {tri(cardX, '(0,0,0)', l(4, 0.5), C.line)}
      {tri(cardX + 380, '(1,1,1)', l(4, 0.7), C.line)}
      <CheckRow x={cardX} y={370} tex="\dfrac{2\cdot 1^2}{1+1^2}=\dfrac{2}{2}=1" start={l(5, 0.4)} size={56} />
      <AnswerChip x={cardX + 340} y={560} start={endOf(scene, 6) - 20} size={84}>
        2 triples
      </AnswerChip>
      <div style={{ position: 'absolute', left: cardX - 20, top: 710, display: 'flex', gap: 18, opacity: ease(f, l(6, 0.5), 10) }}>
        {CHOICES.map((c, i) => (
          <div key={i} style={{ background: i === 1 ? OK : C.card, color: i === 1 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: i === 1 ? `scale(${1 + 0.12 * bAnim})` : undefined }}>
            <span style={{ opacity: 0.7, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
      <Chime at={endOf(scene, 6) - 10} />
      <Sticky />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const end4 = l(4, 0);
  const end7 = l(7, 0);
  const end8 = l(8, 0);
  const g = (s: string) => `{\\color{${OK}}${s}}`;
  const b = (s: string) => `{\\color{${BLU}}${s}}`;
  const squeeze = ease(f, l(6, 0.55), 18);
  const chip = (x: number, start: number, border: string, tex: string) => (
    <Chip x={x} y={735} start={start} end={end4} color={border} fill={C.card}>
      <Tex tex={tex} size={52} />
    </Chip>
  );
  return (
    <>
      <Eq y={70} tex="\dfrac{2y^2}{1+y^2}\le y\quad(y\ge 0)" size={54} start={l(0, 0.1)} end={end4} />
      <Eq x={150} y={265} tex="y-x=y-\dfrac{2y^2}{1+y^2}=\dfrac{y+y^3-2y^2}{1+y^2}" size={50} start={l(1, 0.2)} end={end4} />
      <Eq x={150} y={440} tex="y^3-2y^2+y=y(y-1)^2" size={56} start={l(2, 0.15)} end={end4} />
      <Eq x={150} y={545} tex={`y-x=\\dfrac{${g('y(y-1)^2')}}{${b('1+y^2')}}`} size={54} start={l(2, 0.6)} end={end4} />
      {chip(150, l(3, 0.1), OK, 'y\\ge 0')}
      {chip(420, l(3, 0.3), OK, '(y-1)^2\\ge 0')}
      {chip(920, l(3, 0.5), BLU, '1+y^2>0')}
      <Chip x={1320} y={735} start={l(3, 0.7)} end={end4} color={OK} fill={OK} textColor="#fff"><Tex tex="\text{gap}\ge 0" size={52} color="#fff" /></Chip>
      {/* x <= y, machine never grows */}
      <Eq x={150} y={150} tex="x\le y" size={100} start={l(4, 0.15)} end={end7} />
      <Chip x={600} y={150} start={l(4, 0.3)} end={end7} color={VIO} fill="#fff"><Tex tex="\dfrac{2t^2}{1+t^2}" size={64} color={VIO} /></Chip>
      <Chip x={1040} y={178} start={l(4, 0.6)} end={end7} color={VIO} fill={VIO} textColor="#fff" size={44}>never grows</Chip>
      <Eq x={150} y={320} tex="y\le z" size={84} start={l(5, 0.2)} end={end7} />
      <Eq x={150} y={440} tex="z\le x" size={84} start={l(5, 0.6)} end={end7} />
      <div style={{ position: 'absolute', left: 150, top: 590, opacity: vis(f, l(6, 0.1), end7), transform: `scaleX(${1 - 0.25 * squeeze})`, transformOrigin: 'left center' }}>
        <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
          <div style={{ opacity: 1 - squeeze }}><Tex tex="x\le y\le z\le x" size={110} /></div>
          <div style={{ position: 'absolute', left: 0, top: 0, opacity: squeeze }}><Tex tex="x=y=z" size={110} color={OK} /></div>
        </div>
      </div>
      <Eq x={150} y={200} tex="y(y-1)^2=0" size={84} start={l(7, 0.1)} end={end8} />
      <Eq x={150} y={330} tex="y=0\ \ \text{or}\ \ y=1" size={84} start={l(7, 0.35)} end={end8} />
      <Chip x={150} y={470} start={l(7, 0.65)} end={end8} color={OK} fill={OK} textColor="#fff" size={60}>2 triples</Chip>
      <Card x={230} y={250} w={1460} start={l(8, 0.1)} style={{ padding: '30px 44px' }}>
        <div style={{ fontSize: 52, fontWeight: 900, color: VIO, marginBottom: 14 }}>When to pick which</div>
        <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.5 }}>
          <span style={{ color: C.muted }}>Chase the order</span> <span style={{ color: C.muted }}>→</span> machine only goes up
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.5, background: C.primarySoft, borderRadius: 14, padding: '0 14px', marginLeft: -14, opacity: ease(f, l(8, 0.45), 12) }}>
          Shrinking machine <span style={{ color: C.muted }}>→</span> output ≤ input
        </div>
      </Card>
      <Sticky />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ start: number; end?: number; label: string; count: string; children: React.ReactNode }> = ({ start, end, label, count, children }) => {
  const f = useCurrentFrame();
  const op = vis(f, start, end);
  if (op <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: 205, width: 1500, height: 640, borderRadius: 30, border: `6px solid ${RED}`, background: C.card, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: op, transform: `translateY(${(1 - op) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 36, top: 22, display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900, color: RED }}>
        <span>Choice {label}</span>
        <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 26px' }}>{count}</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cell = (x: number, y: number, tex: string, start: number, extra?: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{extra ?? <Tex tex={tex} size={64} />}</div>
  );
  // E: eight triples
  const trip = (a: number, b: number, c: number) => `(${a},${b},${c})`.replace(/-1/g, '-1');
  const triples: [number, number, number][] = [];
  for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) triples.push([a, b, c]);
  const surv = (i: number) => i === 0;
  const eC = (i: number) => {
    const blk = Math.floor(i / 4);
    const k = i % 4;
    return { x: 50 + blk * 700 + (k % 2) * 330, y: 90 + Math.floor(k / 2) * 90 };
  };
  return (
    <>
      {/* A */}
      <TCard start={4} end={l(2, 0)} label="A" count="1">
        {cell(110, 150, '', l(0, 0.45), <div style={{ border: `5px solid ${C.line}`, borderRadius: 22, padding: '6px 30px' }}><Tex tex="(1,1,1)" size={72} /></div>)}
        <Chip x={520} y={165} start={l(0, 0.6)} color={AMB} size={48}>stopped too early</Chip>
        {cell(110, 300, '', l(1, 0.15), <div style={{ border: `5px solid ${OK}`, borderRadius: 22, padding: '6px 30px' }}><Tex tex="(0,0,0)" size={72} /></div>)}
        <CheckRow x={520} y={300} start={l(1, 0.45)} tex="\dfrac{0}{1}=0" size={60} />
        <Chip x={110} y={470} start={l(1, 0.7)} color={OK} fill={OK} textColor="#fff" size={60}>so the count is 2, not 1</Chip>
      </TCard>
      {/* C */}
      <TCard start={l(2, 0)} end={l(3, 0)} label="C" count="3">
        {cell(110, 160, 'x(x-1)^2=0', l(2, 0.1))}
        <Note x={110} y={300} w={700} start={l(2, 0.3)} size={48} color={C.muted}>the roots:</Note>
        {[['0', 0], ['1', 1], ['1', 2]].map(([t, i]) => (
          <div key={i as number} style={{ position: 'absolute', left: 130 + (i as number) * 170, top: 370, ...fadeUp(f, l(2, 0.35 + (i as number) * 0.1)), border: `5px solid ${i === 2 ? RED : C.line}`, borderRadius: 22, padding: '6px 40px' }}>
            {i === 2 ? <Strike on={l(2, 0.75)}><Tex tex={t as string} size={72} /></Strike> : <Tex tex={t as string} size={72} />}
          </div>
        ))}
        <Chip x={680} y={385} start={l(2, 0.7)} color={RED} size={48}>1 counted twice ✗</Chip>
        <Note x={110} y={540} w={1300} start={l(2, 0.85)} size={56} color={OK}>one number, one triple: the roots are 0 and 1</Note>
      </TCard>
      {/* D */}
      <TCard start={l(3, 0)} end={l(4, 0)} label="D" count="4">
        <div style={{ position: 'absolute', left: 110, top: 170, opacity: vis(f, l(3, 0.15)) }}>
          <Strike on={l(3, 0.5)}>
            <span style={{ fontSize: 60, fontWeight: 800 }}>triples whose numbers are not all equal</span>
          </Strike>
        </div>
        {cell(110, 340, '', l(3, 0.6), <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}><Tex tex="x=y=z" size={84} color={OK} /><span style={{ fontSize: 48, fontWeight: 800, color: OK }}>proved: there are none</span></div>)}
      </TCard>
      {/* E */}
      <TCard start={l(4, 0)} label="E" count="8">
        {triples.map((t, i) => {
          const { x, y } = eC(i);
          const s = l(4, 0.15) + i * 5;
          const crossed = !surv(i);
          const cr = ease(f, l(5, 0.6) + i * 8, 12);
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y + 20, whiteSpace: 'nowrap', ...fadeUp(f, s), border: `5px solid ${surv(i) ? C.line : C.line}`, borderRadius: 18, padding: '2px 22px', background: surv(i) && f > l(5, 0.8) ? 'rgba(33,196,93,0.18)' : '#fff' }}>
              <div style={{ opacity: crossed ? 1 - 0.65 * cr : 1 }}><Tex tex={trip(...t)} size={48} /></div>
              {crossed && <div style={{ position: 'absolute', right: -16, top: -18, width: 40, height: 40, borderRadius: 20, background: RED, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${cr})` }}>✗</div>}
            </div>
          );
        })}
        <Note x={50} y={285} w={600} start={l(4, 0.35)} size={44} color={C.muted}>first number 1</Note>
        <Note x={750} y={285} w={600} start={l(4, 0.35)} size={44} color={C.muted}>first number −1</Note>
        <div style={{ position: 'absolute', left: 50, top: 350, whiteSpace: 'nowrap', ...fadeUp(f, l(5, 0.1)) }}>
          <Tex tex="(-1,-1,-1):\ \ \dfrac{2(-1)^2}{1+(-1)^2}=\dfrac{2}{2}=1\ne -1" size={60} color={RED} />
        </div>
        <Note x={50} y={530} w={1300} start={l(5, 0.8)} size={52} color={OK}>only (1, 1, 1) survives</Note>
      </TCard>
      <Sticky />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Eq x={150} y={130} tex={EQS2[0]} size={50} start={at(scene, 0, 0.5)} />
      <Eq x={150} y={300} tex={EQS2[1]} size={50} start={l1 + 8} />
      <Eq x={150} y={470} tex={EQS2[2]} size={50} start={l1 + 24} />
      <LoopDiagram left={1100} top={230} scale={0.8} machineTex="\dfrac{3t^2}{2+t^2}" opacity={ease(f, l1 + 10, 16)} />
      <Chip x={150} y={680} start={at(scene, 1, 0.65)} color={VIO} size={62}>How many triples now?</Chip>
      <Sticky />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 130, ...fadeUp(f, 4), background: C.card, borderRadius: 26, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        {EQS2.map((e, i) => (
          <div key={i} style={{ marginBottom: i < 2 ? 30 : 0 }}>
            <Tex tex={e} size={50} />
          </div>
        ))}
      </div>
      <Chip x={90} y={650} start={8} color={VIO} size={56}>How many triples (x, y, z)?</Chip>
      <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const e3 = l(3, 0);
  const cardAt = (x: number, tex: string, start: number) => (
    <Card x={x} y={470} w={320} start={start} border={OK} style={{ padding: '10px 10px', textAlign: 'center' }}>
      <Tex tex={tex} size={64} />
    </Card>
  );
  return (
    <>
      <Eq x={150} y={115} tex="\dfrac{3t^2}{2+t^2}=3-\dfrac{6}{2+t^2}" size={68} start={l(0, 0.15)} end={e3} />
      <Chip x={1000} y={200} start={l(0, 0.6)} color={OK} size={50} end={e3}>only goes up ↑</Chip>
      <Eq x={150} y={325} tex="t=\dfrac{3}{2}\ \to\ \dfrac{27}{17}" size={64} start={l(1, 0.15)} end={e3} />
      <Eq x={150} y={495} tex="\dfrac{27}{17}>\dfrac{3}{2}" size={64} start={l(1, 0.5)} end={e3} />
      <Chip x={700} y={535} start={l(1, 0.65)} color={RED} fill={RED} textColor="#fff" size={52} end={e3}>shrinking trick ✗</Chip>
      <Chip x={150} y={700} start={l(2, 0.15)} color={OK} size={56} end={e3}>
        chase ✓ <span style={{ color: C.muted }}>→</span> <Tex tex="x=y=z" size={56} />
      </Chip>
      <Eq x={150} y={150} tex="2x+x^3=3x^2" size={76} start={l(3, 0.2)} />
      <Eq x={150} y={290} tex="x(x-1)(x-2)=0" size={76} start={l(4, 0.3)} style={{ border: `5px solid ${GRN}`, borderRadius: 20, padding: '0 22px' }} />
      {cardAt(150, '(0,0,0)', l(5, 0.15))}
      {cardAt(520, '(1,1,1)', l(5, 0.3))}
      {cardAt(890, '(2,2,2)', l(5, 0.45))}
      <AnswerChip x={1330} y={640} start={endOf(scene, 5) - 20} size={84}>
        3 triples
      </AnswerChip>
      <Chime at={endOf(scene, 5) - 10} />
      <Sticky />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (x: number, start: number, title: string, children: React.ReactNode) => (
    <Card x={x} y={160} w={540} start={start} style={{ height: 600, textAlign: 'center', padding: '24px 20px' }}>
      <div style={{ fontSize: 46, fontWeight: 900, color: VIO }}>{title}</div>
      {children}
    </Card>
  );
  const s1 = at(scene, 0, 0.1);
  const s2 = at(scene, 1, 0.1);
  const s3 = at(scene, 2, 0.1);
  return (
    <>
      {card(100, s1, '1. Check signs', <div style={{ marginTop: 130 }}><Tex tex="x,\,y,\,z\ge 0" size={72} /></div>)}
      {card(690, s2, '2. Chase the order', <div style={{ fontSize: 44, fontWeight: 800, marginTop: 430 }}>machine only goes up</div>)}
      <LoopDiagram left={745} top={290} scale={0.7} machineTex={null} machineText="goes up" opacity={ease(f, s2 + 6, 14)} />
      {card(1280, s3, '3. Back to the start', <div style={{ marginTop: 130 }}><Tex tex="x=y=z" size={84} color={OK} /></div>)}
      <SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-signs': Sol1Signs,
  'sol1-grow': Sol1Grow,
  'sol1-chase': Sol1Chase,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the loop diagram, big. No answer, no count, no (0,0,0).
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED }}>Just</span>, <span key="b" style={{ color: RED }}>(1,1,1)?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <LoopDiagram left={-20} top={0} scale={0.94} />
    </div>
  </ThumbFrame>
);
