import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-two-or-thirteen';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // n^2+3
const VIO = C.violet; // n^3+5
const P2 = C.amber; // prime 2 family
const P13 = C.blue; // prime 13 family
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const T = String.raw;

const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const cA = (t: string) => col(GRN, t);
const cB = (t: string) => col(VIO, t);
const c2 = (t: string) => col(P2, t);
const c13 = (t: string) => col(P13, t);
const cR = (t: string) => col(RED, t);

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** A maths row that fades in at the first step; later steps swap the tex in place. */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 60, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={size} color={color} center={center} />
    </H>
  );
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);

/** Round prime badge, centred at (x, y). */
const Badge: React.FC<{ x: number; y: number; v: string; color: string; t: number; size?: number }> = ({ x, y, v, color, t, size = 100 }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  const w = v.length > 1 ? size * 1.3 : size;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - size / 2, width: w, height: size, borderRadius: size / 2, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>{v}</div>
  );
};

/** The two number tiles joined by a dashed bridge. */
const Tiles: React.FC<{ cxL?: number; cxR?: number; cy?: number; scale?: number; a?: string; b?: string; label?: boolean; texScale?: number }> = ({ cxL = 560, cxR = 1360, cy = 300, scale = 1, a = 'n^2+3', b = 'n^3+5', label = true, texScale = scale }) => {
  const w = 420 * scale;
  const h = 170 * scale;
  const card = (cx: number, tex: string, color: string) => (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={84 * texScale} color={color} />
    </div>
  );
  const x1 = cxL + w / 2;
  const x2 = cxR - w / 2;
  return (
    <>
      {card(cxL, a, GRN)}
      {card(cxR, b, VIO)}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x1 + 6} y1={cy} x2={x2 - 6} y2={cy} stroke={C.muted} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 190, width: 380, top: cy - 78 * scale - 8, textAlign: 'center', fontSize: 44 * Math.max(0.85, scale), fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
          shared prime <span style={{ color: INK }}>p ?</span>
        </div>
      )}
    </>
  );
};
const bridgeX = (cxL: number, cxR: number) => (cxL + cxR) / 2;

// ---------- choices ----------
const CH = ['77', '500', '539', '577', '616'];
const CW = 280;
const CG = 24;
const ChoiceRow: React.FC<{ x: number; y: number; cw?: number; size?: number; start?: (i: number) => number; hi?: Record<number, number>; glow?: [number, number]; reds?: Record<number, number> }> = ({ x, y, cw = CW, size = 64, start = () => 0, hi = {}, glow, reds = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG }}>
      {CH.map((c, i) => {
        const gl = glow && glow[0] === i ? ease(f, glow[1], 14) : 0;
        const h = hi[i] !== undefined ? pulse(f, hi[i], 50) : 0;
        const rd = reds[i] !== undefined ? ease(f, reds[i], 10) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: cw, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start(i), 10), background: gl > 0 ? `rgba(33,196,93,${0.18 + 0.4 * gl})` : h > 0 ? `rgba(123,97,255,${0.14 * h})` : C.card, border: gl > 0 ? `5px solid ${OK}` : h > 0 ? `5px solid ${VIO}` : rd > 0 ? `5px solid ${RED}` : '5px solid transparent', borderRadius: 26, padding: `${size * 0.16}px 0`, fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; exprT?: number; rangeT?: number; factT?: number }> = ({ x, y, w, size = 52, texSize = 76, exprT = 1e6, rangeT = 1e6, factT = 1e6 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, whiteSpace: 'nowrap', opacity: ease(f, exprT, 10) || (exprT > 9e5 ? 0 : 0) }}>
        <Tex tex={cA('n^2+3')} size={texSize} />
        <span>and</span>
        <Tex tex={cB('n^3+5')} size={texSize} />
      </div>
      <div style={{ textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, rangeT, 10) }}>
        For how many whole numbers <Tex tex={T`n,\ 1\le n\le 1000`} size={texSize * 0.85} />
      </div>
      <div style={{ textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, rangeT, 10) }}>
        do they <Mark on={factT}>share a factor bigger than 1</Mark>?
      </div>
    </div>
  );
};

// ---------- Venn ----------
type VState = 'on' | 'dim' | 'off';
const Venn: React.FC<{ id: string; cx: number; cy: number; r?: number; gap?: number; a: VState; b: VState; lens?: string; lensRed?: boolean; labA?: string; labB?: string; t: number; out?: number }> = ({ id, cx, cy, r = 150, gap = 210, a, b, lens, lensRed, labA, labB, t, out }) => {
  const ax = cx - gap / 2;
  const bx = cx + gap / 2;
  const st = (s: VState, color: string) => (s === 'off' ? { fill: 'none', stroke: color, op: 0.0 } : s === 'dim' ? { fill: 'none', stroke: C.muted, op: 1 } : { fill: color, stroke: color, op: 1 });
  const A = st(a, P2);
  const B = st(b, P13);
  return (
    <H t={t} out={out}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          <clipPath id={`cl-${id}`}>
            <circle cx={ax} cy={cy} r={r} />
          </clipPath>
        </defs>
        <circle cx={ax} cy={cy} r={r} fill={A.fill} fillOpacity={0.22} stroke={A.stroke} strokeWidth={7} strokeDasharray={a === 'dim' ? '14 12' : undefined} opacity={a === 'off' ? 0 : 1} />
        <circle cx={bx} cy={cy} r={r} fill={B.fill} fillOpacity={0.22} stroke={B.stroke} strokeWidth={7} strokeDasharray={b === 'dim' ? '14 12' : undefined} opacity={b === 'off' ? 0 : 1} />
        {lens !== undefined && a === 'on' && b === 'on' && <circle cx={bx} cy={cy} r={r} fill={lensRed ? RED : '#8b5cf6'} fillOpacity={0.45} clipPath={`url(#cl-${id})`} />}
        {lens !== undefined && (
          <text x={cx} y={cy + 20} textAnchor="middle" fontSize={64} fontWeight={900} fill={lensRed ? RED : INK} fontFamily="inherit">{lens}</text>
        )}
        {labA && <text x={ax - r * 0.5} y={cy - r - 22} textAnchor="middle" fontSize={50} fontWeight={900} fill={a === 'dim' ? C.muted : P2} fontFamily="inherit">{labA}</text>}
        {labB && <text x={bx + r * 0.3} y={cy - r - 22} textAnchor="middle" fontSize={50} fontWeight={900} fill={b === 'dim' ? C.muted : P13} fontFamily="inherit">{labB}</text>}
      </svg>
    </H>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const strike = ease(f, s(0, 0.6), 10);
  return (
    <>
      <Tiles />
      <H t={s(0, 0.3)}>
        <div style={{ position: 'absolute', left: 960 - 170, top: 520, width: 340, height: 150, borderRadius: 40, background: C.line, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900 }}>577?</div>
      </H>
      <div style={{ position: 'absolute', left: 960 - 190, top: 590, width: 380, height: 10, borderRadius: 5, background: RED, opacity: strike, transform: `scaleX(${strike})` }} />
      <Tag x={960} y={720} t={s(0, 0.65)} size={56} color={RED} center>
        a trap
      </Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={140} w={1700} exprT={s(0, 0.35)} rangeT={s(0, 0.35)} factT={s(1, 0.6)} />
      <ChoiceRow x={212} y={600} size={64} start={(i) => (i < 3 ? s(2, 0.1 + i * 0.28) : s(3, 0.1 + (i - 3) * 0.3))} hi={{ 0: s(2, 0.12), 1: s(2, 0.4), 2: s(2, 0.68), 3: s(3, 0.1), 4: s(3, 0.5) }} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const one = f >= s(1, 0.1);
  return (
    <>
      <Tag x={960} y={125} t={s(0, 0.05)} size={64} center>
        <Mark on={s(0, 0.1)}>share a factor &gt; 1</Mark>
      </Tag>
      <Tag x={960} y={225} t={s(0, 0.5)} size={56} color={C.muted} center>
        = some prime <span style={{ color: INK }}>p</span> divides both
      </Tag>
      <Tiles cy={520} scale={0.85} cxL={500} cxR={1420} a={one ? T`1^2+3=4` : 'n^2+3'} b={one ? T`1^3+5=6` : 'n^3+5'} label={false} texScale={0.68} />
      <Tag x={500} y={625} t={s(1, 0.45)} size={60} color={OK} center>÷ 2 ✓</Tag>
      <Tag x={1420} y={625} t={s(1, 0.55)} size={60} color={OK} center>÷ 2 ✓</Tag>
      <Tag x={960} y={730} t={s(1, 0.8)} size={60} color={OK} center>
        n = 1 counts!
      </Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1300} size={42} texSize={62} exprT={0} rangeT={0} />
    <ChoiceRow x={70} y={500} cw={200} size={44} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- sol1-shrink ----------
const Sol1Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={110} y={130} w={1260} size={56} t={s(0, 0.5)} border={P2}>
        <div style={{ whiteSpace: 'nowrap' }}>
          <Tex tex={T`p\mid ${cA('(n^2+3)')}\ \text{ and }\ p\mid ${cB('(n^3+5)')}`} size={64} />
        </div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 8, opacity: ease(f, s(1, 0.05), 12) }}>
          <Tex tex={T`\Rightarrow\ p\mid (n^3+5)-n\,(n^2+3)`} size={64} />
        </div>
      </Card>
      <TS x={110} y={400} size={64} steps={[[s(2, 0.15), T`n\,(n^2+3)=n^3+3n`]]} />
      <TS
        x={110}
        y={520}
        size={64}
        steps={[
          [s(3, 0.08), T`(n^3+5)-(n^3+3n)`],
          [s(3, 0.5), T`(${cR('\\cancel{n^3}')}+5)-(${cR('\\cancel{n^3}')}+3n)=5-3n`],
        ]}
      />
      <TS
        x={110}
        y={650}
        size={72}
        steps={[
          [s(4, 0.1), T`p\mid 5-3n`],
          [s(4, 0.55), T`\boxed{p\mid 3n-5}`],
        ]}
      />
      <Tag x={800} y={668} t={s(4, 0.55)} size={44} color={C.muted}>flip the sign</Tag>
    </>
  );
};

// ---------- sol1-52 ----------
const FACTOR_LEAVES = [
  { x: 800, y: 580, v: '2' },
  { x: 1020, y: 740, v: '2' },
  { x: 1220, y: 740, v: '13' },
];
const Sol1x52: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(4, 0.0);
  const fly = ease(f, s(4, 0.72), 26);
  const tL = 330;
  const tR = 1590;
  const tcy = 190;
  const bx = bridgeX(tL, tR);
  const lerp = (a: number, b: number) => a + (b - a) * fly;
  const dash = (len: number, t: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - ease(f, t, 14)) });
  return (
    <>
      <TS x={110} y={140} size={64} steps={[[s(0, 0.2), T`(3n-5)(3n+5)`], [s(1, 0.1), T`(3n-5)(3n+5)=9n^2-25`]]} out={out} />
      <Tag x={1180} y={150} t={s(1, 0.5)} out={out} size={52} color={C.muted}>p divides it</Tag>
      <TS x={110} y={260} size={64} steps={[[s(2, 0.15), T`9\,(n^2+3)=9n^2+27`]]} out={out} />
      {/* stacked subtraction */}
      <TS
        x={110}
        y={390}
        size={68}
        steps={[
          [s(3, 0.1), T`\phantom{-(}9n^2+27`],
          [s(3, 0.35), T`\phantom{-(}${cR('\\cancel{9n^2}')}+27`],
        ]}
        out={out}
      />
      <TS
        x={110}
        y={490}
        size={68}
        steps={[
          [s(3, 0.15), T`-(9n^2-25)`],
          [s(3, 0.35), T`-(${cR('\\cancel{9n^2}')}-25)`],
        ]}
        out={out}
      />
      <H t={s(3, 0.4)} out={out}>
        <div style={{ position: 'absolute', left: 100, top: 590, width: 560, height: 6, background: INK, borderRadius: 3 }} />
      </H>
      <TS x={110} y={620} size={68} steps={[[s(3, 0.5), T`27+25`], [s(3, 0.65), T`27+25=52`]]} out={out} />
      <TS x={880} y={500} size={96} steps={[[s(3, 0.7), T`\boxed{p\mid 52}`]]} out={out} />
      {/* factor tree */}
      <H t={s(4, 0.1)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
            <path d="M 940 450 L 820 525" {...dash(160, s(4, 0.1))} />
            <path d="M 980 450 L 1100 505" {...dash(160, s(4, 0.1))} />
            <path d="M 1100 625 L 1030 685" {...dash(110, s(4, 0.3))} />
            <path d="M 1140 625 L 1210 685" {...dash(110, s(4, 0.3))} />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)' }}><Tex tex="52" size={96} /></div>
        <div style={{ position: 'absolute', left: 1120, top: 520, transform: 'translateX(-50%)', opacity: ease(f, s(4, 0.1), 10) }}><Tex tex="26" size={80} /></div>
      </H>
      <H t={s(4, 0.35)}>
        {FACTOR_LEAVES.map((l, i) => (
          <div key={i} style={{ position: 'absolute', left: l.x, top: l.y - 50, transform: 'translateX(-50%)' }}>
            <Tex tex={l.v} size={80} />
          </div>
        ))}
      </H>
      {FACTOR_LEAVES.map((l, i) => {
        const tgt = { x: i < 2 ? bx - 70 : bx + 70, y: tcy + 70 };
        const tx = tgt.x;
        const o = i === 1 ? 1 - fly : 1; // the second 2 fades (one badge per prime)
        return (
          <div key={i} style={{ opacity: o }}>
            <Badge x={lerp(l.x, tx)} y={lerp(l.y, tgt.y)} v={l.v} color={l.v === '2' ? P2 : P13} t={s(4, i === 2 ? 0.55 : 0.4)} />
          </div>
        );
      })}
      {/* mini tiles appear for the callback */}
      <H t={s(4, 0.55)}>
        <Tiles cxL={tL} cxR={tR} cy={tcy} scale={0.75} />
      </H>
    </>
  );
};

// ---------- sol1-two ----------
const Sol1Two: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={515} y={130} t={s(0, 0.05)} size={68} color={P2} center>n odd</Tag>
      <Tag x={1405} y={130} t={s(2, 0.05)} size={68} color={C.muted} center>n even</Tag>
      <H t={s(0, 0.5)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={960} y1={150} x2={960} y2={700} stroke={C.line} strokeWidth={6} />
        </svg>
      </H>
      <TS x={110} y={250} size={60} steps={[[s(0, 0.45), T`n^2\ \text{odd},\ \ n^3\ \text{odd}`]]} />
      <TS x={110} y={380} size={54} steps={[[s(1, 0.15), T`${cA('n^2+3')}=\text{odd}+3=\text{even}`]]} />
      <MkAt x={880} y={392} ok t={s(1, 0.3)} size={64} />
      <TS x={110} y={500} size={54} steps={[[s(1, 0.5), T`${cB('n^3+5')}=\text{odd}+5=\text{even}`]]} />
      <MkAt x={880} y={512} ok t={s(1, 0.65)} size={64} />
      <TS x={1010} y={250} size={60} steps={[[s(2, 0.2), T`${cA('n^2+3')}=\text{even}+3`]]} />
      <TS x={1010} y={370} size={60} steps={[[s(2, 0.5), T`=\text{odd}`]]} />
      <MkAt x={1360} y={385} ok={false} t={s(2, 0.65)} size={64} />
      <H t={s(3, 0.55)}>
        <div style={{ position: 'absolute', left: 960, top: 610, transform: 'translateX(-50%)', background: P2, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>
          odd n: 500
        </div>
      </H>
      <Tag x={960} y={750} t={s(3, 0.7)} size={46} color={C.muted} center>n = 1, 3, 5, …, 999</Tag>
    </>
  );
};

// ---------- sol1-thirteen ----------
const Sol1Thirteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const lit = ease(f, s(1, 0.82), 14);
  const chips = ['6', '19', '32', '45', '58', '…'];
  return (
    <>
      <TS x={110} y={130} size={72} steps={[[s(0, 0.2), T`${c13('13')}\mid 3n-5`]]} />
      {Array.from({ length: 13 }, (_, k) => {
        const n = k + 1;
        const v = 3 * n - 5;
        const isL = n === 6;
        const p = ease(f, s(1, 0.12 + k * 0.045), 8);
        const x = 110 + k * 132;
        return (
          <div key={n} style={{ opacity: p }}>
            <div style={{ position: 'absolute', left: x, top: 290, width: 124, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, color: C.muted }}>{n}</div>
            <div style={{ position: 'absolute', left: x, top: 380, width: 124, height: 96, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, background: isL && lit > 0 ? P13 : C.card, color: isL && lit > 0 ? '#fff' : INK, border: `4px solid ${isL && lit > 0 ? P13 : C.line}`, borderRadius: 20, transform: isL ? `scale(${1 + 0.12 * lit})` : undefined }}>{v < 0 ? `−${-v}` : v}</div>
          </div>
        );
      })}
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 700, top: 150, fontSize: 42, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>top row: n · bottom row: 3n − 5</div>
      </H>
      <TS x={110} y={520} size={64} steps={[[s(2, 0.2), T`6^2+3=39=3\times 13`]]} out={s(5, 0.05)} />
      <MkAt x={860} y={530} ok t={s(2, 0.7)} size={60} out={s(5, 0.05)} />
      <TS x={110} y={630} size={64} steps={[[s(3, 0.2), T`6^3+5=221=13\times 17`]]} out={s(5, 0.05)} />
      <MkAt x={930} y={640} ok t={s(3, 0.7)} size={60} out={s(5, 0.05)} />
      <Card x={1010} y={525} w={810} size={46} t={s(4, 0.15)} out={s(5, 0.05)} border={P13}>
        <span style={{ whiteSpace: 'nowrap' }}>n → n + 13: same remainders ÷ 13</span>
      </Card>
      {/* number line of the 13 family */}
      {chips.map((c, i) => (
        <div key={i}>
          <H t={s(5, 0.35 + i * 0.1)}>
            <div style={{ position: 'absolute', left: 130 + i * 290, top: 620, width: 220, height: 110, boxSizing: 'border-box', borderRadius: 26, background: c === '…' ? 'transparent' : P13, color: c === '…' ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900 }}>{c}</div>
            {i < chips.length - 1 && (
              <div style={{ position: 'absolute', left: 130 + i * 290 + 90, top: 740, width: 200, textAlign: 'center', fontSize: 44, fontWeight: 800, color: P13 }}>+ 13</div>
            )}
          </H>
        </div>
      ))}
    </>
  );
};

// ---------- sol1-count13 ----------
const Sol1Count13: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const chips = ['6', '19', '32', '45', '…', '994'];
  return (
    <>
      {chips.map((c, i) => {
        const last = i === chips.length - 1;
        const p = ease(f, last ? s(0, 0.5) : 0, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 250, top: 160, width: 210, height: 110, boxSizing: 'border-box', borderRadius: 26, background: c === '…' ? 'transparent' : P13, color: c === '…' ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, opacity: last ? p : 1, transform: last ? `scale(${1 + 0.1 * pulse(f, s(0, 0.5), 24)})` : undefined, border: last ? `6px solid ${INK}` : undefined }}>
            {c}
          </div>
        );
      })}
      <Tag x={110} y={290} t={s(0, 0.6)} size={56} color={C.muted}>994 + 13 = 1007 &gt; 1000</Tag>
      <TS x={110} y={380} size={72} steps={[[s(1, 0.1), T`994-6=988`], [s(1, 0.35), T`994-6=988=76\times 13`]]} />
      <TS x={110} y={480} size={72} steps={[[s(1, 0.6), T`76\ \text{jumps}+1=77`]]} />
      <H t={s(1, 0.75)}>
        <div style={{ position: 'absolute', left: 110, top: 630, background: P13, color: '#fff', borderRadius: 999, padding: '8px 50px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>13 family: 77</div>
      </H>
    </>
  );
};

// ---------- sol1-overlap ----------
const Sol1Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const chips = ['6', '19', '32', '45', '58', '71', '84', '…'];
  const oddFx = ease(f, s(1, 0.05), 14);
  const out = s(3, 0.0);
  const gl = s(3, 1);
  return (
    <>
      <H out={out}>
        {chips.map((c, i) => {
          const odd = i % 2 === 1 && c !== '…';
          const ev = i % 2 === 0;
          const hl = odd ? pulse(f, s(1, 0.05), 40) : 0;
          return (
            <div key={i} style={{ opacity: ease(f, s(0, 0.4 + i * 0.07), 8) }}>
              <div style={{ position: 'absolute', left: 110 + i * 215, top: 130, width: 190, height: 100, boxSizing: 'border-box', borderRadius: 24, background: c === '…' ? 'transparent' : ev ? C.line : P2, color: c === '…' ? C.muted : ev ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, transform: `scale(${1 + 0.12 * hl})` }}>{c}</div>
              {c !== '…' && <div style={{ position: 'absolute', left: 110 + i * 215, top: 235, width: 190, textAlign: 'center', fontSize: 36, fontWeight: 800, color: ev ? C.muted : P2 }}>{ev ? 'even' : 'odd'}</div>}
            </div>
          );
        })}
        <TS x={110} y={320} size={64} steps={[[s(1, 0.2), T`${c2('19,\\ 45,\\ 71,\\ \\ldots,\\ 981')}`]]} />
        <Tag x={840} y={345} t={s(1, 0.3)} size={44} color={C.muted}>step 26</Tag>
        <TS x={110} y={440} size={64} steps={[[s(1, 0.55), T`\dfrac{981-19}{26}+1=38`]]} />
        <TS x={110} y={680} size={76} steps={[[s(2, 0.15), T`500+77-38=539`]]} color={INK} />
        <Venn id="ov" cx={1480} cy={560} r={150} gap={200} a="on" b="on" lens="38" labA="odd: 500" labB="13 family: 77" t={s(1, 0.6)} />
      </H>

      <H t={out}>
        <ChoiceRow x={212} y={190} size={64} glow={[2, gl]} start={() => 0} />
      </H>
      <Chime at={gl} />
      <Confetti x={960} y={560} start={gl} seed={7} />
      <H t={gl}>
        <div style={{ position: 'absolute', left: 960 - 120, top: 440, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 98, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>539</div>
      </H>
    </>
  );
};

// ---------- sol2 ----------
const CELL_W = 118;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const x0 = 180;
  const cellOf = (n: number) => {
    const k = (n - 1) % 13;
    const row = n > 13 ? 1 : 0;
    return { x: x0 + k * (CELL_W + 8), y: 290 + row * 108 };
  };
  const oddT = (n: number) => s(3, 0.15 + ((n - 1) / 2) * 0.06);
  const sixT = s(4, 0.2);
  const outStrip = s(7, 0.0);
  return (
    <>
      <Tag x={110} y={130} t={s(1, 0.15)} out={s(2, 0.05)} size={52} color={P2}>2-test: odd or even?</Tag>
      <Tag x={110} y={210} t={s(1, 0.55)} out={s(2, 0.05)} size={52} color={P13}>13-test: repeats every 13</Tag>
      {/* the 26-cell strip */}
      <H t={s(2, 0.3)} out={outStrip}>
        {Array.from({ length: 26 }, (_, i) => {
          const n = i + 1;
          const { x, y } = cellOf(n);
          const odd = n % 2 === 1;
          const isSix = n === 6;
          const isNineteen = n === 19;
          const fillOdd = odd ? ease(f, oddT(n), 10) : 0;
          const fillSix = isSix ? ease(f, sixT, 14) : 0;
          const bg = fillSix > 0 ? P13 : fillOdd > 0 ? P2 : C.card;
          const fg = fillSix > 0 || fillOdd > 0 ? '#fff' : INK;
          return (
            <div key={n} style={{ position: 'absolute', left: x, top: y, width: CELL_W, height: 98, boxSizing: 'border-box', borderRadius: 18, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, border: `4px solid ${isNineteen && ease(f, s(3, 0.8), 10) > 0 ? P13 : C.line}`, boxShadow: isNineteen && ease(f, s(3, 0.8), 10) > 0 ? `0 0 0 6px ${P13}` : undefined, transform: isSix ? `scale(${1 + 0.12 * pulse(f, sixT, 24)})` : undefined }}>{n}</div>
          );
        })}
      </H>
      {/* pill under the strip */}
      <H t={s(2, 0.45)} out={s(5, 0.0)}>
        <div style={{ position: 'absolute', left: 960, top: 520, transform: 'translateX(-50%)', borderRadius: 999, background: C.card, border: `5px solid ${C.line}`, padding: '8px 44px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: f >= s(4, 0.3) ? P13 : f >= s(3, 0.1) ? P2 : INK }}>
          {f >= s(4, 0.3) ? '14 winners per block' : f >= s(3, 0.1) ? '13 odd cells win' : 'repeats every 26'}
        </div>
      </H>
      <TS x={110} y={560} size={68} steps={[[s(5, 0.25), T`1000=38\times 26+12`]]} />
      <TS x={110} y={660} size={68} steps={[[s(6, 0.2), T`38\times 14=532`]]} />
      {/* leftover 12 cells */}
      <H t={s(7, 0.1)}>
        {Array.from({ length: 12 }, (_, i) => {
          const n = 989 + i;
          const odd = n % 2 === 1;
          const is994 = n === 994;
          const pf = ease(f, s(7, 0.3 + i * 0.045), 10);
          const on = odd || is994;
          const bg = pf > 0 ? (is994 ? P13 : odd ? P2 : C.card) : C.card;
          return (
            <div key={n} style={{ position: 'absolute', left: 180 + i * 130, top: 290, width: 122, height: 98, boxSizing: 'border-box', borderRadius: 18, background: on ? bg : C.card, color: on && pf > 0 ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, border: `4px solid ${C.line}` }}>{n}</div>
          );
        })}
        <div style={{ position: 'absolute', left: 180, top: 400, fontSize: 40, fontWeight: 800, color: C.muted }}>like 1 … 12</div>
      </H>
      <H t={s(7, 0.8)}>
        <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translateX(-50%)', borderRadius: 999, background: P13, color: '#fff', padding: '4px 50px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>+ 7</div>
      </H>
      <TS x={1000} y={560} size={72} steps={[[s(8, 0.2), T`532+7=539`]]} color={OK} />
      <H t={s(9, 0.35)}>
        <div style={{ position: 'absolute', left: 800, top: 700, borderRadius: 999, background: C.violet, color: '#fff', padding: '10px 44px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
          rules repeat → count one block, multiply
        </div>
      </H>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ t: number; out?: number; letter: string; value: string; children: React.ReactNode; sub: string }> = ({ t, out, letter, value, children, sub }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 930, top: 210, width: 880, boxSizing: 'border-box', background: C.card, border: `7px solid ${RED}`, borderRadius: 30, padding: '24px 40px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 18 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>{letter} · {value}</div>
        <Mk ok={false} size={60} />
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 14, lineHeight: 1.25 }}>{sub}</div>
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Venn id="t0" cx={470} cy={520} r={170} gap={230} a="on" b="dim" labA="odd" labB="13 family" t={s(0, 0.05)} out={s(1, 0)} />
      <Venn id="t1" cx={470} cy={520} r={170} gap={230} a="dim" b="on" labA="odd" labB="13 family" t={s(1, 0.05)} out={s(2, 0)} />
      <Venn id="t2" cx={470} cy={520} r={170} gap={230} a="on" b="on" lens="38 ×2" lensRed labA="odd" labB="13 family" t={s(2, 0.05)} out={s(3, 0)} />
      <Venn id="t3" cx={470} cy={520} r={170} gap={230} a="on" b="on" lens="38" labA="odd" labB="13 family" t={s(3, 0.05)} />
      <TrapCard t={s(0, 0.05)} out={s(1, 0)} letter="B" value="500" sub="the 13 family is missing">
        <Tex tex={T`500=\text{odd } n \text{ only}`} size={64} />
      </TrapCard>
      <TrapCard t={s(1, 0.05)} out={s(2, 0)} letter="A" value="77" sub="the odd numbers are missing">
        <Tex tex={T`77=13\text{ family only}`} size={64} />
      </TrapCard>
      <TrapCard t={s(2, 0.05)} out={s(3, 0)} letter="D" value="577" sub="the overlap 38 is counted twice">
        <Tex tex={T`500+77=577`} size={72} />
      </TrapCard>
      <TrapCard t={s(3, 0.05)} letter="E" value="616" sub="more than both groups together: too many">
        <Tex tex={T`616>500+77=577`} size={64} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tiles a="n^2+1" b="n^3+3" />
      <H t={s(1, 0.3)}>
        <div style={{ position: 'absolute', left: 960, top: 520, transform: 'translateX(-50%)', background: C.card, borderRadius: 30, padding: '20px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <Tex tex={T`1\le n\le 100`} size={96} />
        </div>
      </H>
      <Tag x={960} y={700} t={s(1, 0.6)} size={52} color={C.muted} center>how many n share a factor &gt; 1?</Tag>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Tiles cxL={290} cxR={850} cy={300} scale={0.75} a="n^2+1" b="n^3+3" label={false} />
    <div style={{ position: 'absolute', left: 570, top: 440, transform: 'translateX(-50%)', background: C.card, borderRadius: 30, padding: '16px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <Tex tex={T`1\le n\le 100`} size={76} />
    </div>
    <Tag x={570} y={590} t={0} size={50} color={C.muted} center>how many n share a factor &gt; 1?</Tag>
    <Countdown scene={scene} seconds={5} x={1480} y={540} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ts = s(3, 1);
  return (
    <>
      <TS x={110} y={130} size={60} steps={[[s(0, 0.1), T`n\,(n^2+1)=n^3+n`]]} />
      <TS
        x={110}
        y={225}
        size={60}
        steps={[
          [s(0, 0.4), T`(n^3+3)-(n^3+n)`],
          [s(0, 0.65), T`(${cR('\\cancel{n^3}')}+3)-(${cR('\\cancel{n^3}')}+n)=3-n`],
        ]}
      />
      <TS x={110} y={330} size={66} steps={[[s(0, 0.85), T`\boxed{p\mid n-3}`]]} />
      <TS x={110} y={470} size={60} steps={[[s(1, 0.12), T`(n-3)(n+3)=n^2-9`]]} />
      <TS
        x={110}
        y={565}
        size={60}
        steps={[
          [s(1, 0.4), T`(n^2+1)-(n^2-9)`],
          [s(1, 0.55), T`(${cR('\\cancel{n^2}')}+1)-(${cR('\\cancel{n^2}')}-9)=10`],
        ]}
      />
      <TS x={110} y={665} size={66} steps={[[s(1, 0.82), T`\boxed{p=2\ \text{or}\ 5}`]]} />
      <H t={s(2, 0.12)}>
        <div style={{ position: 'absolute', left: 1130, top: 130, background: P2, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>2: odd n → 50</div>
      </H>
      <H t={s(2, 0.5)}>
        <div style={{ position: 'absolute', left: 1130, top: 245, width: 700, background: P13, color: '#fff', borderRadius: 30, padding: '8px 34px', fontSize: 46, fontWeight: 900, lineHeight: 1.25 }}>
          5: remainder 3 ÷ 5
          <br />
          3, 8, 13, …, 98 → 20
        </div>
      </H>
      <H t={s(3, 0.15)}>
        <div style={{ position: 'absolute', left: 1130, top: 420, width: 700, background: C.card, border: `5px solid ${C.violet}`, borderRadius: 30, padding: '8px 34px', fontSize: 46, fontWeight: 900, lineHeight: 1.25 }}>
          both: n ends in 3
          <br />
          3, 13, …, 93 → 10
        </div>
      </H>
      <H t={ts}>
        <div style={{ position: 'absolute', left: 1110, top: 590, background: C.card, border: `7px solid ${OK}`, borderRadius: 30, padding: '10px 40px', whiteSpace: 'nowrap', boxShadow: '0 0 40px rgba(33,196,93,0.4)' }}>
          <Tex tex={T`50+20-10=60`} size={62} color={OK} />
        </div>
      </H>
      <Chime at={ts} />
      <Confetti x={1480} y={640} start={ts} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={150} y={170} w={1620} size={54} t={s(0, 0.1)} border={GRN}>
        <div>
          <span style={{ color: GRN }}>Shrink the pair</span> → a number (<span style={{ color: VIO }}>52</span>)
        </div>
        <div style={{ color: C.muted, fontSize: 46 }}>its primes are the only suspects</div>
      </Card>
      <H t={s(0, 0.6)}>
        <Badge x={1500} y={290} v="2" color={P2} t={s(0, 0.6)} size={90} />
        <Badge x={1640} y={290} v="13" color={P13} t={s(0, 0.7)} size={90} />
      </H>
      <Card x={150} y={450} w={1620} size={54} t={s(1, 0.1)} border={VIO}>
        <div>
          <span style={{ color: VIO }}>Count each prime's n</span>, subtract the double count
        </div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}>
          <Tex tex={T`${c2('500')}+${c13('77')}-38`} size={70} />
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-shrink': Sol1Shrink,
  'sol1-52': Sol1x52,
  'sol1-two': Sol1Two,
  'sol1-thirteen': Sol1Thirteen,
  'sol1-count13': Sol1Count13,
  'sol1-overlap': Sol1Overlap,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two number tiles joined by a dashed bridge with a "p ?" badge. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only 2', <span key="t" style={{ color: VIO }}>Primes?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ background: C.card, border: `8px solid ${GRN}`, borderRadius: 30, padding: '8px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <Tex tex={T`n^2+3`} size={110} color={GRN} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, margin: '4px 0' }}>
        <svg width={10} height={80}>
          <line x1={5} y1={4} x2={5} y2={76} stroke={C.muted} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" />
        </svg>
        <div style={{ background: P2, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 72, fontWeight: 900 }}>p ?</div>
        <svg width={10} height={80}>
          <line x1={5} y1={4} x2={5} y2={76} stroke={C.muted} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ background: C.card, border: `8px solid ${VIO}`, borderRadius: 30, padding: '8px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <Tex tex={T`n^3+5`} size={110} color={VIO} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
