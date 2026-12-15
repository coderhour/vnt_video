import { staticFile, useCurrentFrame } from 'remotion';
import { Audio, Sequence } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-cents-add-to-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GREEN_P = '{\\color{#21c45d}p}';
const GREEN_Q = '{\\color{#21c45d}q}';
const NEVER = 999999;

// ---------- maths (same formulas as verify.py) ----------
const rk = (k: number) => (k + Math.sqrt(k * k - 4)) / 2; // bigger root of x + 1/x = k
const tk = (k: number) => (k - Math.sqrt(k * k - 4)) / 2; // its twin 1/r
const KS = range(8).map((i) => i + 3); // 3..10

// ---------- plane helpers (maths coordinates, y up) ----------
type Pl = { ox: number; oy: number; sx: number; sy: number };
const PX = (p: Pl, x: number) => p.ox + p.sx * x;
const PY = (p: Pl, y: number) => p.oy - p.sy * y;
const P2: (p: Pl, x: number, y: number) => Pt = (p, x, y) => [PX(p, x), PY(p, y)];

const Lab: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; weight?: number }> = ({ x, y, text, color = C.ink, size = 40, anchor = 'middle', opacity = 1, weight = 900 }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Axes: React.FC<{ p: Pl; xmax: number; ymax: number; xt: number[]; yt: number[]; xlabel?: string }> = ({ p, xmax, ymax, xt, yt }) => (
  <g>
    <line x1={PX(p, 0)} y1={PY(p, 0)} x2={PX(p, xmax)} y2={PY(p, 0)} stroke={C.ink} strokeWidth={4} />
    <line x1={PX(p, 0)} y1={PY(p, 0)} x2={PX(p, 0)} y2={PY(p, ymax)} stroke={C.ink} strokeWidth={4} />
    {xt.map((v) => (
      <g key={`x${v}`}>
        <line x1={PX(p, v)} y1={PY(p, 0)} x2={PX(p, v)} y2={PY(p, 0) + 10} stroke={C.ink} strokeWidth={3} />
        <Lab x={PX(p, v)} y={PY(p, 0) + 34} text={String(v)} size={32} color={C.muted} weight={800} />
      </g>
    ))}
    {yt.map((v) => (
      <g key={`y${v}`}>
        <line x1={PX(p, 0) - 10} y1={PY(p, v)} x2={PX(p, 0)} y2={PY(p, v)} stroke={C.ink} strokeWidth={3} />
        <Lab x={PX(p, 0) - 18} y={PY(p, v)} text={String(v)} size={32} color={C.muted} weight={800} anchor="end" />
      </g>
    ))}
    <Lab x={PX(p, xmax) + 8} y={PY(p, 0) - 6} text="x" size={40} color={C.muted} anchor="start" />
  </g>
);

/** y = x + 1/x sampled on [x0, x1] (x-uniform), drawn left to right up to `progress`. */
const Curve: React.FC<{ p: Pl; x0: number; x1: number; progress?: number; color?: string; width?: number; opacity?: number; dashed?: boolean }> = ({ p, x0, x1, progress = 1, color = C.violet, width = 7, opacity = 1, dashed }) => {
  if (progress <= 0 || opacity <= 0) return null;
  const n = 260;
  const xe = x0 + (x1 - x0) * progress;
  const pts = range(n + 1).map((i) => {
    const x = x0 + ((xe - x0) * i) / n;
    return `${PX(p, x)} ${PY(p, x + 1 / x)}`;
  });
  return <path d={`M ${pts.join(' L ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} strokeDasharray={dashed ? '4 14' : undefined} />;
};

const Dot: React.FC<{ p: Pl; x: number; y: number; r?: number; color?: string; start: number; hollow?: boolean }> = ({ p, x, y, r = 11, color = C.violet, start, hollow }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 8);
  if (s <= 0) return null;
  return <circle cx={PX(p, x)} cy={PY(p, y)} r={r * s} fill={hollow ? C.bg : color} stroke={color} strokeWidth={hollow ? 5 : 0} />;
};

const XMk: React.FC<{ x: number; y: number; size?: number; opacity: number }> = ({ x, y, size = 44, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={C.red} strokeWidth={11} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );

// ---------- text helpers ----------
const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; until?: number }> = ({ x = 900, y, tex, start, size = 52, color = C.ink, until = NEVER }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * fadeTo(f, until, 0, 10) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; until?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 38, color = C.muted, start, until = NEVER, weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...s, opacity: (s.opacity as number) * fadeTo(f, until, 0, 10) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; color: string; start: number; size?: number; until?: number; children: React.ReactNode }> = ({ x, y, color, start, size = 40, until = NEVER, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * fadeTo(f, until, 0, 10) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; start?: number; until?: number; children?: React.ReactNode }> = ({ x, y, w, h, border = 'transparent', start = 0, until = NEVER, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: `6px solid ${border}`, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * fadeTo(f, until, 0, 10) }}>
      {children}
    </div>
  );
};

/** Highlight sweep behind any child (like ui.Mark but a block). */
const Glow: React.FC<{ on: number; children: React.ReactNode; color?: string }> = ({ on, children, color = C.primarySoft }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 12, padding: '2px 10px' }}>
      {children}
    </span>
  );
};

/** A price tag (hole + string); the cents get a green highlight sweep at `markAt`. */
const PriceTag: React.FC<{ x: number; y: number; label: string; dollars: string; cents: string; markAt: number; rot?: number; scale?: number }> = ({ x, y, label, dollars, cents, markAt, rot = -3, scale = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 440, height: 200, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: 'top left' }}>
    <svg width={440} height={200} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <path d="M 70 8 L 420 8 Q 436 8 436 24 L 436 176 Q 436 192 420 192 L 70 192 L 8 100 Z" fill="#fff8e6" stroke={C.amber} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={62} cy={100} r={13} fill={C.bg} stroke={C.amber} strokeWidth={5} />
      <path d="M 62 100 Q -40 60 -70 -10" fill="none" stroke={C.muted} strokeWidth={4} strokeLinecap="round" />
    </svg>
    <div style={{ position: 'absolute', left: 100, top: 20, fontSize: 40, fontWeight: 800, color: C.muted }}>{label}</div>
    <div style={{ position: 'absolute', left: 100, top: 72, fontSize: 92, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      {dollars}
      <Mark on={markAt}>{cents}</Mark>
    </div>
  </div>
);

const MiniTag: React.FC<{ x: number; y: number; tex: string; start: number; color?: string }> = ({ x, y, tex, start, color = C.green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 130, padding: '0 40px 0 78px', display: 'flex', alignItems: 'center', background: '#fff8e6', border: `6px solid ${C.amber}`, borderRadius: '10px 28px 28px 10px', boxSizing: 'border-box', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 22, top: 47, width: 26, height: 26, borderRadius: '50%', background: C.bg, border: `5px solid ${C.amber}`, boxSizing: 'border-box' }} />
      <Tex tex={tex} size={60} color={color} />
    </div>
  );
};

// ---------- the question card (shared) ----------
const EQ_TEX = '\\{x\\}+\\left\\{\\dfrac1x\\right\\}=1';
const CHOICE = ['7', '8', '14', '16', '17'];

const MiniQ: React.FC<{ window: string; w?: number }> = ({ window: win }) => {
  const f = useCurrentFrame();
  return (
    <Card x={100} y={150} w={1000} h={620} start={0}>
      <div style={{ position: 'absolute', left: 50, top: 36, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 4) }}>{'{t}'} = the fractional part of t</div>
      <div style={{ position: 'absolute', left: 50, top: 130, fontSize: 46, fontWeight: 800, ...fadeUp(f, 8) }}>How many real x with</div>
      <div style={{ position: 'absolute', left: 50, top: 200, ...fadeUp(f, 12) }}>
        <Tex tex={win} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 50, top: 380, ...fadeUp(f, 16) }}>
        <Tex tex={EQ_TEX} size={72} />
      </div>
    </Card>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m1 = at(scene, 0, 0.12);
  const m2 = at(scene, 0, 0.3);
  return (
    <>
      <PriceTag x={190} y={190} label="Pen" dollars="$4" cents=".30" markAt={m1} rot={-3} />
      <PriceTag x={700} y={190} label="Pad" dollars="$2" cents=".70" markAt={m2} rot={3} />
      <Note x={180} y={470} w={1000} size={64} color={C.ink} weight={900} start={at(scene, 0, 0.5)}>
        <Tex tex="0.30 + 0.70 = 1.00" size={70} />
      </Note>
      <Note x={180} y={600} w={1100} size={64} color={C.ink} weight={900} start={at(scene, 0, 0.78)}>
        <Tex tex="\$4.30 + \$2.70 = \$7.00" size={70} /> <span style={{ color: C.green }}>✓</span>
      </Note>
      <div style={{ position: 'absolute', left: 1330, top: 290, ...fadeUp(f, at(scene, 0, 0.9)) }}>
        <Tex tex="\{x\}+\left\{\dfrac1x\right\}=1" size={64} color={C.violet} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number) => (i < 3 ? at(scene, 5, 0.1 + i * 0.28) : at(scene, 6, 0.08 + (i - 3) * 0.4));
  return (
    <>
      <Card x={100} y={120} w={1720} h={700}>
        <div style={{ position: 'absolute', left: 50, top: 30, fontSize: 50, fontWeight: 600, whiteSpace: 'nowrap' }}>
          <Glow on={at(scene, 1, 0.45)}>
            <Tex tex="\{t\} = t - \lfloor t \rfloor" size={58} />
          </Glow>{' '}
          <span style={{ fontSize: 44 }}>is the fractional part of t.</span>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 118, display: 'flex', gap: 30, alignItems: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ ...fadeUp(f, at(scene, 2, 0.5)), background: C.primarySoft, border: `4px solid ${C.primary}`, borderRadius: 18, padding: '4px 22px' }}>
            <Tex tex="\{4.30\} = 0.30" size={52} />
          </div>
          <div style={{ ...fadeUp(f, at(scene, 1, 0.55)), fontSize: 44, fontWeight: 900, color: C.violet }}>leftover = fractional part</div>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 235, fontSize: 46, fontWeight: 600, whiteSpace: 'nowrap' }}>
          How many real numbers x with{' '}
          <Glow on={at(scene, 3, 0.45)}>
            <Tex tex="\dfrac1{10} < x < 10" size={62} />
          </Glow>{' '}
          satisfy
        </div>
        <div style={{ position: 'absolute', left: 50, top: 395 }}>
          <Glow on={at(scene, 4, 0.4)}>
            <Tex tex={EQ_TEX} size={72} />
          </Glow>
        </div>
        <div style={{ position: 'absolute', left: 50, top: 600, display: 'flex', gap: 24 }}>
          {CHOICE.map((c, i) => {
            const on = f >= lit(i);
            return (
              <div key={c} style={{ background: on ? C.primarySoft : C.bg, border: `5px solid ${on ? C.primary : C.line}`, borderRadius: 18, padding: '10px 34px', fontSize: 56, fontWeight: 900, color: on ? C.ink : C.muted, minWidth: 130, textAlign: 'center' }}>
                <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
                {c}
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 280;
  const x1 = 1640;
  const nx = (v: number) => x0 + ((x1 - x0) * (v - 0.1)) / 9.9;
  const y = 330;
  const seg = ease(f, at(scene, 0, 0.3), 30);
  return (
    <>
      <Stage>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.muted} strokeWidth={6} />
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * seg} y2={y} stroke={C.primary} strokeWidth={14} strokeLinecap="round" />
        {[1].map((v) => (
          <g key={v}>
            <line x1={nx(v)} y1={y - 14} x2={nx(v)} y2={y + 14} stroke={C.muted} strokeWidth={4} />
          </g>
        ))}
        <circle cx={x0} cy={y} r={20} fill={C.bg} stroke={C.red} strokeWidth={8} opacity={ease(f, at(scene, 0, 0.55), 10)} />
        <circle cx={x1} cy={y} r={20} fill={C.bg} stroke={C.red} strokeWidth={8} opacity={ease(f, at(scene, 0, 0.8), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: x0 - 60, top: y + 40, ...fadeUp(f, 6) }}>
        <Tex tex="\dfrac1{10}" size={64} />
      </div>
      <div style={{ position: 'absolute', left: x1 - 30, top: y + 50, ...fadeUp(f, 6) }}>
        <Tex tex="10" size={64} />
      </div>
      <div style={{ position: 'absolute', left: nx(1) - 10, top: y + 40, ...fadeUp(f, 6) }}>
        <Tex tex="1" size={52} color={C.muted} />
      </div>
      <Note x={500} y={500} w={900} size={44} color={C.red} start={at(scene, 0, 0.7)}>open ends: x can't touch 1/10 or 10</Note>
      <MiniTag x={330} y={600} tex="\{x\}" start={at(scene, 1, 0.1)} />
      <Note x={655} y={620} w={60} size={80} color={C.ink} weight={900} start={at(scene, 1, 0.25)}>+</Note>
      <MiniTag x={735} y={600} tex="\left\{\tfrac1x\right\}" start={at(scene, 1, 0.3)} />
      <Note x={1180} y={620} w={300} size={80} color={C.ink} weight={900} start={at(scene, 1, 0.5)}>= 1</Note>
    </>
  );
};

const makePause = (win: string): SceneComponent => ({ scene }) => (
  <>
    <MiniQ window={win} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const Cents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipsAt = at(scene, 4, 0.55);
  return (
    <>
      <PriceTag x={170} y={190} label="Pen" dollars="$4" cents=".30" markAt={at(scene, 1, 0.5)} rot={-3} scale={0.85} />
      <PriceTag x={170} y={420} label="Pad" dollars="$2" cents=".70" markAt={at(scene, 1, 0.7)} rot={3} scale={0.85} />
      <Note x={110} y={640} w={760} size={52} color={C.ink} weight={900} start={at(scene, 2, 0.5)}>
        <Tex tex="\$4.30 + \$2.70 = \$7" size={56} />
      </Note>
      <Eq y={125} start={at(scene, 1, 0.25)} size={50} tex={`x=a+${GREEN_P},\\qquad \\dfrac1x=b+${GREEN_Q}`} />
      <Note x={900} y={245} w={980} size={34} start={at(scene, 1, 0.6)}>a, b whole · p, q: the leftovers, 0 ≤ p, q &lt; 1</Note>
      <Eq y={295} start={at(scene, 2, 0.2)} size={48} tex={`${GREEN_P}+${GREEN_Q}=1\\;\\Rightarrow\\;x+\\dfrac1x=a+b+1`} />
      <Badge x={900} y={415} color={C.green} start={at(scene, 2, 0.7)} size={36}>whole!</Badge>
      <Eq y={470} start={at(scene, 3, 0.35)} size={50} tex={`0\\le ${GREEN_P}+${GREEN_Q}<2`} />
      <Note x={1330} y={480} w={500} size={36} start={at(scene, 3, 0.15)}>↩ backwards</Note>
      <Eq y={550} start={at(scene, 4, 0.1)} size={44} tex={`\\text{sum whole}\\;\\Rightarrow\\;${GREEN_P}+${GREEN_Q}\\text{ whole:}`} />
      {[0, 1].map((v) => (
        <div key={v} style={{ position: 'absolute', left: 1590 + v * 100, top: 548, width: 84, height: 70, borderRadius: 18, background: v === 0 && f >= at(scene, 6, 0.4) ? '#fdeaea' : C.violetSoft, border: `5px solid ${v === 0 && f >= at(scene, 6, 0.4) ? C.red : C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, ...fadeUp(f, chipsAt + v * 8) }}>
          {v}
        </div>
      ))}
      <Stage>
        <XMk x={1632} y={583} size={46} opacity={ease(f, at(scene, 6, 0.4), 8)} />
      </Stage>
      <Eq y={620} start={at(scene, 5, 0.25)} size={48} tex="p=0\;\Rightarrow\;x\text{ is whole}" />
      <Eq y={680} start={at(scene, 6, 0.1)} size={48} tex={`x\\text{ whole: }0+${GREEN_Q}<1`} />
      <Note x={1380} y={688} w={480} size={38} color={C.red} start={at(scene, 6, 0.4)}>never reaches 1</Note>
      <div style={{ position: 'absolute', left: 880, top: 750, width: 1000, height: 90, border: `6px solid ${C.green}`, borderRadius: 24, boxSizing: 'border-box', background: C.card, ...fadeUp(f, at(scene, 7, 0.45)), display: 'flex', alignItems: 'center', paddingLeft: 30, whiteSpace: 'nowrap' }}>
        <Tex tex="x+\dfrac1x=k\ \text{(whole)},\; x\text{ not whole}" size={48} />
      </div>
    </>
  );
};

// ---------- the graph scene ----------
const G1: Pl = { ox: 300, oy: 780, sx: 92, sy: 56 };
const TWIN_X = KS.map(tk);

const Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const lvl = (j: number) => a(5, 0.06 + j * 0.105);
  const twinAt = (j: number) => a(7, 0.05 + j * 0.105);
  const nLevels = KS.filter((_, j) => f >= lvl(j)).length;
  const nTwins = KS.filter((_, j) => f >= twinAt(j)).length;
  const drawP = ease(f, a(0, 0.1), Math.round(scene.lines[0].frames * 0.85));
  const left = ease(f, a(6, 0.25), 24);
  const L9 = a(9, 0.1);
  const stripX = (v: number) => 1350 + ((v - 0.1) / 0.4) * 500;
  const ansAt = a(10, 1);
  const lines0: [number, number, string, number, number, number, number][] = [
    [1, 2, '2', 46, 34, 1, 0.12],
    [2, 2.5, '2½', 46, 34, 1, 0.42],
    [3, 10 / 3, '3⅓', 50, 34, 1, 0.74],
    [5, 5.2, '5⅕', 50, 34, 2, 0.2],
  ];
  return (
    <>
      <Stage>
        <Axes p={G1} xmax={10.5} ymax={11} xt={range(10).map((i) => i + 1)} yt={range(11).map((i) => i + 1)} />
        {/* the x = 10 wall (open end of the window) */}
        <line x1={PX(G1, 10)} y1={PY(G1, 0)} x2={PX(G1, 10)} y2={PY(G1, 11)} stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" />
        <Lab x={PX(G1, 2.4)} y={PY(G1, 10.7)} text="y = x + 1/x" size={42} color={C.violet} anchor="start" opacity={ease(f, a(0, 0.3), 10)} />
        {/* levels */}
        {KS.map((k, j) => (
          <g key={k} opacity={ease(f, lvl(j), 8)}>
            <line x1={PX(G1, 0)} y1={PY(G1, k)} x2={PX(G1, 10.5)} y2={PY(G1, k)} stroke={C.amber} strokeWidth={3} strokeDasharray="10 9" />
          </g>
        ))}
        {/* right branch */}
        <Curve p={G1} x0={1} x1={10} progress={drawP} />
        {drawP > 0 && drawP < 1 && <circle cx={PX(G1, 1 + 9 * drawP)} cy={PY(G1, 1 + 9 * drawP + 1 / (1 + 9 * drawP))} r={13} fill={C.amber} />}
        {/* left branch */}
        <Curve p={G1} x0={1} x1={0.1} progress={left} opacity={1} color={C.blue} />
        {/* dots + labels */}
        {lines0.map(([x, y, t, dx, dy, li, lt]) => (
          <g key={t}>
            <Dot p={G1} x={x} y={y} start={a(li, lt)} />
            <Lab x={PX(G1, x) + dx} y={PY(G1, y) + dy} text={t} size={42} color={C.violet} opacity={ease(f, a(li, lt + 0.04), 10)} />
          </g>
        ))}
        <Dot p={G1} x={10} y={10.1} start={a(2, 0.62)} />
        <Lab x={PX(G1, 10) - 18} y={PY(G1, 10.1) - 36} text="10 1/10" size={42} color={C.violet} anchor="end" opacity={ease(f, a(2, 0.66), 10)} />
        {/* L3 slope arrows */}
        {/* L4 bracket on the y axis */}
        <g opacity={ease(f, a(4, 0.2), 12)} stroke={C.green} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M ${PX(G1, 0) - 56} ${PY(G1, 2)} L ${PX(G1, 0) - 74} ${PY(G1, 2)} L ${PX(G1, 0) - 74} ${PY(G1, 10.1)} L ${PX(G1, 0) - 56} ${PY(G1, 10.1)}`} />
        </g>
        {/* level dots (right) and twins (left) */}
        {KS.map((k, j) => (
          <g key={`d${k}`}>
            <Dot p={G1} x={rk(k)} y={k} start={lvl(j) + 4} color={C.green} r={11} />
          </g>
        ))}
        {KS.map((k, j) => {
          const p0 = P2(G1, rk(k), k);
          const p1 = P2(G1, tk(k), k);
          const prog = ease(f, twinAt(j), 12);
          const fade = fadeTo(f, twinAt(j) + 20, 0.0, 14);
          return (
            <g key={`t${k}`}>
              {prog > 0 && <path d={`M ${p0[0]} ${p0[1]} Q ${(p0[0] + p1[0]) / 2} ${p0[1] - 90} ${p1[0]} ${p1[1]}`} fill="none" stroke={C.blue} strokeWidth={4} strokeDasharray="10 9" opacity={0.7 * fade * prog} />}
              <Dot p={G1} x={tk(k)} y={k} start={twinAt(j) + 8} color={C.blue} r={10} />
            </g>
          );
        })}
        {/* the 10 wall closeness: label the last dot */}
        <Lab x={PX(G1, rk(10)) - 30} y={PY(G1, 10) + 38} text="≈ 9.899" size={30} color={C.green} opacity={ease(f, lvl(7) + 10, 10) * fadeTo(f, a(6), 0, 10)} anchor="end" />
        {/* x = 1 fails */}
        <XMk x={PX(G1, 1)} y={PY(G1, 2)} size={50} opacity={ease(f, L9, 8)} />
        {/* inset strip */}
        <g opacity={ease(f, a(7, 0.04), 12) * fadeTo(f, L9, 0, 10)}>
          <line x1={stripX(0.1)} y1={790} x2={stripX(0.5)} y2={790} stroke={C.ink} strokeWidth={4} />
          {[0.1, 0.2, 0.3, 0.4, 0.5].map((v) => (
            <g key={v}>
              <line x1={stripX(v)} y1={780} x2={stripX(v)} y2={800} stroke={C.ink} strokeWidth={3} />
            </g>
          ))}
          <circle cx={stripX(0.1)} cy={790} r={11} fill={C.bg} stroke={C.red} strokeWidth={5} />
          <Lab x={stripX(0.1)} y={828} text="1/10" size={30} color={C.muted} />
          <Lab x={stripX(0.5)} y={828} text="½" size={34} color={C.muted} />
        </g>
        {TWIN_X.map((v, j) => (
          <circle key={j} cx={stripX(v)} cy={790} r={9} fill={C.blue} opacity={ease(f, twinAt(j) + 8, 8) * fadeTo(f, L9, 0, 10)} />
        ))}
      </Stage>
      <Note x={1330} y={712} w={540} size={32} color={C.muted} start={a(7, 0.04)} until={L9}>zoom in: 1/10 … ½</Note>
      {/* pinned question */}
      <div style={{ position: 'absolute', left: 1330, top: 135, width: 540, height: 135, border: `5px solid ${C.green}`, borderRadius: 22, background: C.card, boxSizing: 'border-box', padding: '4px 24px', display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, 0) }}>
        <Tex tex="x+\dfrac1x=k" size={48} />
        <div style={{ fontSize: 32, fontWeight: 800, color: C.muted, lineHeight: 1.2 }}>k whole,<br />x not whole</div>
      </div>
      {/* slot A */}
      <Card x={1330} y={320} w={540} h={250} start={a(3, 0.1)} until={a(4, 0.05)}>
        <div style={{ padding: '14px 26px' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.green }}>x ↑ a lot</div>
          <Tex tex="2\to3\;(+1)" size={44} />
          <div style={{ fontSize: 40, fontWeight: 900, color: C.red }}>1/x ↓ a little</div>
          <Tex tex="\tfrac12\to\tfrac13\;(-\tfrac16)" size={44} />
        </div>
      </Card>
      <Note x={1330} y={340} w={540} size={44} color={C.green} start={a(4, 0.1)} until={a(6, 0.1)}>
        <div>2 up to 10<Tex tex="\tfrac1{10}" size={56} /></div>
        <div>no jumps, no gaps</div>
      </Note>
      <Card x={1330} y={310} w={540} h={280} start={a(6, 0.3)} until={a(8, 0.1)} border={C.blue}>
        <div style={{ padding: '14px 26px' }}>
          <Tex tex="x\leftrightarrow\dfrac1x" size={56} />
          <br />
          <Tex tex="x+\dfrac1x=\dfrac1x+x" size={48} />
        </div>
      </Card>
      <Card x={1330} y={320} w={540} h={170} start={a(8, 0.35)} border={C.green}>
        <div style={{ padding: '24px 26px', textAlign: 'center' }}>
          <Tex tex="8+8" size={100} color={C.green} />
        </div>
      </Card>
      {/* slot B counters */}
      <Note x={1330} y={596} w={540} size={50} color={C.green} start={lvl(0)} until={L9}>
        <span style={{ fontSize: 64 }}>×{nLevels}</span> above 1
      </Note>
      <Note x={1330} y={655} w={540} size={50} color={C.blue} start={twinAt(0)} until={L9}>
        <span style={{ fontSize: 64 }}>×{nTwins}</span> twins below
      </Note>
      <Card x={1330} y={510} w={540} h={140} start={L9 + 6} border={C.red}>
        <div style={{ padding: '10px 20px', whiteSpace: 'nowrap' }}>
          <Tex tex="\{1\}+\{1\}=0+0=0" size={42} color={C.red} />
          <div style={{ fontSize: 34, fontWeight: 800, color: C.red }}>x = 1 fails</div>
        </div>
      </Card>
      <AnswerBox x={1330} y={675} w={540} h={130} start={ansAt} text="D  16" />
      <Confetti x={1600} y={760} start={ansAt} seed={17} />
    </>
  );
};

const AnswerBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; text: string }> = ({ x, y, w, h, start, text }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 30, background: C.green, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.7 + 0.3 * s})`, opacity: s, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- solution 2 ----------
const TABLE_ROWS = range(10).map((i) => i + 2); // k = 2..11

const Quad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const clear = a(5, 0.0);
  const clear2 = a(8, 0.0);
  const rowAt = (k: number) => (k === 2 ? a(3, 0.5) : k <= 9 ? a(5, 0.1 + ((k - 3) / 7) * 0.7) : k === 10 ? a(6, 0.4) : a(7, 0.4));
  const TY = 140;
  const RH = 60;
  return (
    <>
      {/* k-table */}
      <div style={{ position: 'absolute', left: 90, top: TY, width: 760, ...fadeUp(f, a(3, 0.3)) }}>
        <div style={{ display: 'flex', fontSize: 38, fontWeight: 900, color: C.muted, height: RH, alignItems: 'center' }}>
          <div style={{ width: 120 }}>k</div>
          <div style={{ width: 330 }}>bigger root</div>
          <div style={{ width: 250 }} />
        </div>
      </div>
      {TABLE_ROWS.map((k, i) => {
        const bad = k === 2 || k === 11;
        const rr = k === 2 ? '1' : `≈ ${rk(k).toFixed(3)}`;
        const last = k >= 3 && k <= 10 ? '2 roots' : k === 2 ? '✗ x = 1' : '✗ too big';
        const lastColor = k >= 3 && k <= 10 ? C.green : C.red;
        const lastStart = k >= 3 && k <= 10 ? a(8, 0.15) : rowAt(k);
        return (
          <div key={k} style={{ position: 'absolute', left: 90, top: TY + RH * (i + 1), width: 760, height: RH - 6, display: 'flex', alignItems: 'center', fontSize: 38, fontWeight: 800, background: bad ? '#fdeaea' : C.card, borderRadius: 14, color: bad ? C.red : C.ink, ...fadeUp(f, rowAt(k)) }}>
            <div style={{ width: 120, paddingLeft: 24 }}>{k}</div>
            <div style={{ width: 330 }}>{rr}</div>
            <div style={{ width: 250, color: lastColor, fontWeight: 900, opacity: ease(f, lastStart, 10) }}>{last}</div>
          </div>
        );
      })}
      {/* stage 1: rows */}
      <Eq x={920} y={125} start={a(0, 0.2)} tex="x+\dfrac1x=k" until={clear} />
      <Eq x={920} y={250} start={a(1, 0.25)} size={46} tex="x^2+1=kx" color={C.muted} until={clear} />
      <Note x={1420} y={262} w={400} size={32} start={a(1, 0.25)} until={clear}>(× x on both sides)</Note>
      <Eq x={920} y={325} start={a(1, 0.6)} tex="x^2-kx+1=0" until={clear} />
      <Eq x={920} y={410} start={a(2, 0.5)} tex="r\cdot\dfrac1r=1" until={clear} />
      <Badge x={1330} y={440} color={C.violet} start={a(2, 0.35)} size={36} until={clear}>r and 1/r</Badge>
      <Eq x={920} y={545} start={a(3, 0.15)} size={48} tex="k=2:\;x^2-2x+1=(x-1)^2" until={clear} />
      <Stage>
        <XMk x={1830} y={575} size={44} opacity={ease(f, a(3, 0.5), 8) * fadeTo(f, clear, 0, 10)} />
      </Stage>
      <Note x={920} y={630} w={900} size={44} color={C.ink} start={a(4, 0.1)} until={clear}>k ≥ 3: <span style={{ color: C.green }}>r &gt; 1</span> and <span style={{ color: C.blue }}>1/r &lt; 1</span></Note>
      <Stage>
        {(() => {
          const o = ease(f, a(4, 0.3), 12) * fadeTo(f, clear, 0, 10);
          const nx = (v: number) => 940 + v * 380;
          return (
            <g opacity={o}>
              <line x1={nx(0)} y1={770} x2={nx(2.2)} y2={770} stroke={C.ink} strokeWidth={4} />
              <line x1={nx(1)} y1={755} x2={nx(1)} y2={785} stroke={C.ink} strokeWidth={4} />
              <Lab x={nx(1)} y={815} text="1" size={36} color={C.muted} />
              <circle cx={nx(0.4)} cy={770} r={13} fill={C.blue} />
              <circle cx={nx(1.8)} cy={770} r={13} fill={C.green} />
              <Lab x={nx(0.4)} y={730} text="1/r" size={36} color={C.blue} />
              <Lab x={nx(1.8)} y={730} text="r" size={36} color={C.green} />
                          </g>
          );
        })()}
      </Stage>
      {/* stage 2: formula + checks */}
      <Eq x={920} y={140} start={a(5, 0.2)} size={62} tex="r=\dfrac{k+\sqrt{k^2-4}}{2}" until={clear2} />
      <Eq x={920} y={320} start={a(6, 0.15)} size={46} tex="k=10:\;r=\dfrac{10+\sqrt{96}}{2}=5+\sqrt{24}" until={clear2} />
      <Note x={920} y={462} w={900} size={44} color={C.green} start={a(6, 0.55)} until={clear2}>
        <Tex tex="\sqrt{24}<5\;\Rightarrow\;r<10" size={48} color={C.green} /> ✓
      </Note>
      <Eq x={920} y={550} start={a(7, 0.15)} size={50} tex="k=11:\;r=\dfrac{11+\sqrt{117}}{2}" until={clear2} />
      <Note x={920} y={692} w={900} size={44} color={C.red} start={a(7, 0.5)} until={clear2}>
        <Tex tex="\sqrt{117}>9\;\Rightarrow\;r>10" size={48} color={C.red} /> ✗
      </Note>
      <Eq x={920} y={270} start={a(8, 0.3)} size={80} color={C.green} tex="8\times2=16" />
      <Note x={920} y={400} w={900} size={40} color={C.muted} start={a(8, 0.5)}>k = 3, 4, …, 10: eight values, a pair each</Note>
      <Badge x={920} y={500} color={C.violet} start={a(9, 0.25)} size={44}>Graph: shows why</Badge>
      <Badge x={920} y={600} color={C.primary} start={a(9, 0.6)} size={44}>Formula: checks the edge</Badge>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const I = { x0: 220, x1: 820, y0: 735, y1: 585 }; // inset (card C), x in [9.7, 10.1], y in [9.9, 10.2]
  const ix = (x: number) => I.x0 + ((x - 9.7) / 0.4) * (I.x1 - I.x0);
  const iy = (y: number) => I.y0 - ((y - 9.9) / 0.3) * (I.y0 - I.y1);
  const cw = (st: number, border = C.red, x = 80, y = 140, w = 920, h = 670, ch: React.ReactNode = null) => (
    <Card x={x} y={y} w={w} h={h} border={border} start={st}>{ch}</Card>
  );
  const crossed = a(1, 0.6);
  return (
    <>
      {cw(a(0, 0.05))}
      <Badge x={110} y={165} color={C.red} start={a(0, 0.05)} size={44}>C  14</Badge>
      <Eq x={110} y={225} start={a(0, 0.35)} size={54} tex="k=3,\dots,9\;\to\;7\times2=14" />
      <div style={{ position: 'absolute', left: 110, top: 300, whiteSpace: 'nowrap', ...fadeUp(f, a(1, 0.15)) }}>
        <Tex tex="x<10\;\Rightarrow\;x+\dfrac1x<10" size={52} color={f >= crossed ? C.red : C.ink} />
      </div>
      <Stage>
        <line x1={110} y1={368} x2={110 + 720 * ease(f, crossed, 10)} y2={368} stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={f >= crossed ? 1 : 0} />
        <XMk x={870} y={372} size={44} opacity={ease(f, crossed, 8)} />
      </Stage>
      <Eq x={110} y={420} start={a(2, 0.2)} size={50} color={C.ink} tex="x\to10:\;x+\dfrac1x\to10\dfrac1{10}" />
      <Stage>
        {/* zoomed inset around the right end */}
        <g opacity={ease(f, a(2, 0.35), 12)}>
          <rect x={I.x0 - 70} y={I.y1 - 40} width={I.x1 - I.x0 + 140} height={I.y0 - I.y1 + 100} rx={16} fill={C.bg} stroke={C.line} strokeWidth={3} />
          <path d={`M ${range(81).map((i) => { const x = 9.7 + (0.3 * i) / 80; return `${ix(x)} ${iy(x + 1 / x)}`; }).join(' L ')}`} fill="none" stroke={C.violet} strokeWidth={7} />
          <line x1={ix(10)} y1={I.y1 - 30} x2={ix(10)} y2={I.y0 + 30} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" />
          <line x1={I.x0 - 30} y1={iy(10)} x2={I.x1 + 30} y2={iy(10)} stroke={C.amber} strokeWidth={3} strokeDasharray="10 9" />
          <circle cx={ix(rk(10))} cy={iy(10)} r={13} fill={C.green} />
          <circle cx={ix(10)} cy={iy(10.1)} r={13} fill={C.bg} stroke={C.violet} strokeWidth={5} />
          <Lab x={ix(rk(10)) - 18} y={iy(10) - 22} text="≈ 9.899" size={34} color={C.green} anchor="end" />
          <Lab x={ix(10) + 14} y={I.y0 + 46} text="10" size={34} color={C.muted} anchor="start" />
          <Lab x={ix(10) - 16} y={iy(10.1) - 34} text="10 1/10" size={34} color={C.violet} anchor="end" />
          <Lab x={I.x0 - 20} y={iy(10) - 22} text="10" size={30} color={C.amber} anchor="start" />
        </g>
      </Stage>
      {/* B */}
      <Card x={1040} y={140} w={800} h={200} border={C.red} start={a(3, 0.1)}>
        <div style={{ padding: '10px 30px' }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>B  8</div>
          <Tex tex="x>1\text{ only: }8+0=8" size={48} />
          <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>twins forgotten</div>
        </div>
      </Card>
      {/* A */}
      <Card x={1040} y={360} w={800} h={200} border={C.red} start={a(4, 0.1)}>
        <div style={{ padding: '10px 30px' }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>A  7</div>
          <Tex tex="x>1\text{ only, }k=3\ldots9\;\to\;7" size={46} />
          <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>no twins and stopped at 9</div>
        </div>
      </Card>
      {/* E */}
      <Card x={1040} y={580} w={800} h={230} border={C.red} start={a(5, 0.1)}>
        <div style={{ padding: '10px 30px' }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>E  17</div>
          <Tex tex="16+1\;(x=1)=17" size={48} />
          <br />
          <Tex tex="\{1\}+\{1\}=0\ne1" size={44} color={C.red} />
        </div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 300;
  const unit = 2500 / 9; // 1/2 .. 5 over 1200 px
  const nx = (v: number) => x0 + (v - 0.5) * (1200 / 4.5);
  void unit;
  const y = 650;
  return (
    <>
      <Card x={100} y={140} w={1720} h={340} start={0}>
        <div style={{ position: 'absolute', left: 50, top: 36, fontSize: 46, fontWeight: 800, color: C.violet, ...fadeUp(f, at(scene, 0, 0.1)) }}>Same equation, new window</div>
        <div style={{ position: 'absolute', left: 50, top: 120, ...fadeUp(f, at(scene, 0, 0.25)) }}>
          <Tex tex={EQ_TEX} size={80} />
        </div>
        <div style={{ position: 'absolute', left: 900, top: 140, ...fadeUp(f, at(scene, 0, 0.55)) }}>
          <Tex tex="\dfrac12 < x < 5" size={86} />
        </div>
      </Card>
      <Stage>
        <line x1={nx(0.5)} y1={y} x2={nx(5)} y2={y} stroke={C.muted} strokeWidth={6} />
        <line x1={nx(0.5)} y1={y} x2={nx(0.5) + (nx(5) - nx(0.5)) * ease(f, at(scene, 1, 0.1), 24)} y2={y} stroke={C.primary} strokeWidth={14} strokeLinecap="round" />
        <line x1={nx(1)} y1={y - 14} x2={nx(1)} y2={y + 14} stroke={C.muted} strokeWidth={4} />
        <circle cx={nx(0.5)} cy={y} r={20} fill={C.bg} stroke={C.red} strokeWidth={8} opacity={ease(f, at(scene, 1, 0.1), 10)} />
        <circle cx={nx(5)} cy={y} r={20} fill={C.bg} stroke={C.red} strokeWidth={8} opacity={ease(f, at(scene, 1, 0.5), 10)} />
        <Lab x={nx(0.5)} y={y + 66} text="1/2" size={46} opacity={ease(f, at(scene, 1, 0.1), 10)} />
        <Lab x={nx(5)} y={y + 66} text="5" size={46} opacity={ease(f, at(scene, 1, 0.5), 10)} />
        <Lab x={nx(1)} y={y + 56} text="1" size={36} color={C.muted} opacity={ease(f, at(scene, 1, 0.2), 10)} />
      </Stage>
    </>
  );
};

// ---------- variant answer ----------
const G2: Pl = { ox: 300, oy: 780, sx: 170, sy: 100 };

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const KV = [3, 4, 5];
  const lv = (j: number) => a(1, 0.2 + j * 0.22);
  const tw = (j: number) => a(3, 0.2 + j * 0.2);
  const drawP = ease(f, a(0, 0.1), Math.round(scene.lines[0].frames * 0.8));
  const left = ease(f, a(2, 0.15), 22);
  const ghost = ease(f, a(3, 0.05), 14);
  const ansAt = a(4, 1);
  return (
    <>
      <Stage>
        <Axes p={G2} xmax={5.5} ymax={6} xt={[1, 2, 3, 4, 5]} yt={[1, 2, 3, 4, 5, 6]} />
        <line x1={PX(G2, 5)} y1={PY(G2, 0)} x2={PX(G2, 5)} y2={PY(G2, 6)} stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" />
        <g opacity={ease(f, a(2, 0.1), 12)}>
          <line x1={PX(G2, 0.5)} y1={PY(G2, 0)} x2={PX(G2, 0.5)} y2={PY(G2, 6)} stroke={C.muted} strokeWidth={4} strokeDasharray="14 12" />
          <Lab x={PX(G2, 0.5)} y={PY(G2, 6) - 22} text="1/2" size={34} color={C.muted} />
        </g>
        {/* band 2 .. 2.5 */}
        <rect x={PX(G2, 0)} y={PY(G2, 2.5)} width={PX(G2, 1.5) - PX(G2, 0)} height={PY(G2, 2) - PY(G2, 2.5)} fill={C.amber} opacity={0.3 * ease(f, a(2, 0.45), 14)} />
        {KV.map((k, j) => (
          <line key={k} x1={PX(G2, 0)} y1={PY(G2, k)} x2={PX(G2, 5.5)} y2={PY(G2, k)} stroke={C.amber} strokeWidth={3} strokeDasharray="10 9" opacity={ease(f, lv(j), 8)} />
        ))}
        <Curve p={G2} x0={1} x1={5} progress={drawP} />
        {drawP > 0 && drawP < 1 && <circle cx={PX(G2, 1 + 4 * drawP)} cy={PY(G2, 1 + 4 * drawP + 1 / (1 + 4 * drawP))} r={13} fill={C.amber} />}
        <Dot p={G2} x={5} y={5.2} start={a(0, 0.9)} />
        <Lab x={PX(G2, 5) + 20} y={PY(G2, 5.2) - 4} text="5⅕" size={44} color={C.violet} anchor="start" opacity={ease(f, a(0, 0.9), 10)} />
        <Curve p={G2} x0={1} x1={0.5} progress={left} color={C.blue} />
        <Dot p={G2} x={0.5} y={2.5} start={a(2, 0.4)} color={C.blue} hollow />
        {/* faint twins outside the window */}
        <Curve p={G2} x0={0.5} x1={0.19} progress={ghost} color={C.blue} opacity={0.3} dashed width={5} />
        {KV.map((k, j) => (
          <g key={`r${k}`}>
            <Dot p={G2} x={rk(k)} y={k} start={lv(j) + 4} color={C.green} />
            <Dot p={G2} x={tk(k)} y={k} start={tw(j)} color={C.blue} r={9} />
          </g>
        ))}
        <Lab x={PX(G2, 0.5) + 14} y={PY(G2, 5.6)} text="← below 1/2" size={34} color={C.blue} opacity={ease(f, tw(2), 10)} anchor="start" />
      </Stage>
      <Card x={1330} y={135} w={540} h={255} start={0}>
        <div style={{ padding: '8px 24px' }}>
          <Tex tex={EQ_TEX} size={46} />
          <div style={{ fontSize: 32, fontWeight: 800, color: C.muted }}>
            <Tex tex="\dfrac12<x<5" size={50} color={C.ink} />
          </div>
        </div>
      </Card>
      <Note x={1330} y={395} w={540} size={50} color={C.green} start={a(1, 0.15)}>
        <span style={{ fontSize: 64 }}>k = 3, 4, 5</span>
      </Note>
      <Note x={1330} y={465} w={540} size={50} color={C.green} start={lv(2) + 6}>
        <span style={{ fontSize: 64 }}>×{KV.filter((_, j) => f >= lv(j)).length}</span> above 1
      </Note>
      <Note x={1330} y={555} w={540} size={38} color={C.amber} start={a(2, 0.5)}>2 … 2½: no whole number</Note>
      <Note x={1330} y={625} w={540} size={38} color={C.blue} start={tw(0)}>twins land below ½: outside</Note>
      <div style={{ position: 'absolute', left: 1330, top: 680, width: 540, height: 140, display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ opacity: ease(f, ansAt, 10), width: 170, height: 130, borderRadius: 30, background: C.green, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>3</div>
        <div style={{ opacity: ease(f, ansAt + 6, 10), fontSize: 72, fontWeight: 900, color: C.muted, textDecoration: 'line-through', textDecorationColor: C.red, textDecorationThickness: 8 }}>not 6</div>
      </div>
      <Sequence from={ansAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1420} y={745} start={ansAt} seed={29} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0));
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 44, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 130, ...fadeUp(f, at(scene, 0, 0.25)) }}>
          <Tex tex="\{x\}+\{y\}=1\;\Rightarrow\;x+y\text{ is whole}" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 70, top: 260, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.55)) }}>
          <Tex tex="\$4.30 + \$2.70 = \$7" size={44} color={C.muted} /> : the cents add to one dollar
        </div>
        <div style={{ position: 'absolute', left: 70, top: 380, fontSize: 56, fontWeight: 900, color: C.violet, ...fadeUp(f, at(scene, 1, 0.1)) }}>
          leftover puzzle → whole-number puzzle
        </div>
        <div style={{ position: 'absolute', left: 70, top: 470, fontSize: 52, fontWeight: 900, color: C.blue, ...fadeUp(f, at(scene, 1, 0.5)) }}>
          then count the twins <Tex tex="x\leftrightarrow\dfrac1x" size={56} color={C.blue} />
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('\\dfrac1{10} < x < 10'),
  'sol1-cents': Cents,
  'sol1-graph': Graph,
  sol2: Quad,
  traps: Traps,
  variant: Variant,
  try2: makePause('\\dfrac12 < x < 5'),
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the U curve y = x + 1/x on [1/10, 10] with the red "10?" level (the edge trap). No dots, no count.
export const Thumb: React.FC = () => {
  const p: Pl = { ox: 40, oy: 450, sx: 56, sy: 37 };
  const pts = range(300).map((i) => {
    const x = 0.1 + (9.9 * i) / 299;
    return `${PX(p, x)} ${PY(p, x + 1 / x)}`;
  });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: C.red }}>14</span>?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <svg viewBox="0 0 660 500" style={{ width: '100%', height: 470 }}>
          <line x1={p.ox} y1={PY(p, 0)} x2={PX(p, 10.7)} y2={PY(p, 0)} stroke={C.ink} strokeWidth={5} />
          <line x1={p.ox} y1={PY(p, 0)} x2={p.ox} y2={PY(p, 11.3)} stroke={C.ink} strokeWidth={5} />
          <line x1={PX(p, 0.1)} y1={PY(p, 0)} x2={PX(p, 0.1)} y2={PY(p, 11)} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" />
          <line x1={PX(p, 10)} y1={PY(p, 0)} x2={PX(p, 10)} y2={PY(p, 11)} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" />
          <line x1={p.ox} y1={PY(p, 10)} x2={PX(p, 10.5)} y2={PY(p, 10)} stroke={C.red} strokeWidth={6} strokeDasharray="14 10" />
          <path d={`M ${pts.join(' L ')}`} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <Lab x={PX(p, 3.4)} y={PY(p, 10) - 28} text="10?" size={56} color={C.red} />
          <Lab x={PX(p, 0.1) + 26} y={PY(p, 0) + 34} text="1/10" size={34} color={C.muted} />
          <Lab x={PX(p, 10)} y={PY(p, 0) + 34} text="10" size={34} color={C.muted} />
        </svg>
        <Tex tex="\{x\}+\left\{\dfrac1x\right\}=1" size={58} />
      </div>
    </ThumbFrame>
  );
};
