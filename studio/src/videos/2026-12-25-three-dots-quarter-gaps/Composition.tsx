import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-three-dots-quarter-gaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = at;
const GRN = '#0cc281', VIO = '#7b61ff', AMB = C.amber, RED = C.red, NEU = '#6b7280', GREY = '#8a91a0';
const X = (cm: number) => 260 + 14 * cm;
const Y = 430;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (f: number, s: number, e?: number) => ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10));

/** SVG group that fades in at s and out at e. */
const Vis: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e, children }) => {
  const o = vis(useCurrentFrame(), s, e);
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const Tx: React.FC<{ x: number; y: number; size?: number; fill?: string; w?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number; children: React.ReactNode }> = ({ x, y, size = 48, fill = C.ink, w = 800, anchor = 'middle', rot, children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={w} fill={fill} textAnchor={anchor} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
);
/** HTML maths / text centred (or left-aligned) on (x, y). */
const M: React.FC<{ x: number; y: number; tex?: string; text?: string; size?: number; color?: string; s?: number; e?: number; left?: boolean }> = ({ x, y, tex, text, size = 64, color = C.ink, s = -99, e, left }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? '0' : '-50%'}, calc(-50% + ${(1 - ease(f, s, 14)) * 18}px))`, whiteSpace: 'nowrap', opacity: o, fontWeight: 800, fontSize: size, color }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : text}
    </div>
  );
};

const Defs: React.FC = () => (
  <defs>
    <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={16} height={16} fill="#eceef4" />
      <line x1={0} y1={0} x2={0} y2={16} stroke="#aab1c2" strokeWidth={6} />
    </pattern>
  </defs>
);

/** The 0–100 cm stick (or the length-1 stick: labels 0 and 1 only). */
const Stick: React.FC<{ y?: number; unit?: boolean; mapX?: (c: number) => number; ticks?: number[]; s?: number }> = ({ y = Y, unit, mapX = X, ticks = [0, 25, 50, 75, 100], s = -99 }) => (
  <Vis s={s}>
    <line x1={mapX(0)} y1={y} x2={mapX(100)} y2={y} stroke="#b9c0cf" strokeWidth={12} strokeLinecap="round" />
    {(unit ? [0, 100] : ticks).map((t) => (
      <g key={t}>
        <line x1={mapX(t)} y1={y - 16} x2={mapX(t)} y2={y + 16} stroke="#8a91a0" strokeWidth={6} />
        <Tx x={mapX(t)} y={y + 62} size={42} fill={GREY} w={700}>{unit ? (t === 0 ? '0' : '1') : t}</Tx>
      </g>
    ))}
  </Vis>
);

const Dot: React.FC<{ x: number; y?: number; color: string; r?: number; label?: string | number; lx?: number; ly?: number; s?: number; e?: number }> = ({ x, y = Y, color, r = 18, label, lx, ly, s = -99, e }) => (
  <Vis s={s} e={e}>
    {lx !== undefined && Math.abs(lx - x) > 3 && <line x1={x} y1={y - r} x2={lx} y2={(ly ?? y - 100) + 14} stroke={GREY} strokeWidth={3} />}
    <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={4} />
    {label !== undefined && <Tx x={lx ?? x} y={ly ?? y - 50} size={48}>{label}</Tx>}
  </Vis>
);

const Br: React.FC<{ a: number; b: number; y: number; label?: string; color?: string; s?: number; e?: number; size?: number }> = ({ a, b, y, label, color = GREY, s = -99, e, size = 48 }) => (
  <Vis s={s} e={e}>
    <path d={`M${a} ${y - 16} V${y} H${b} V${y - 16}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {label && <Tx x={(a + b) / 2} y={y + size + 12} size={size} fill={color === GREY ? C.ink : color}>{label}</Tx>}
  </Vis>
);

const Hatch: React.FC<{ a: number; b: number; y?: number; s?: number; e?: number }> = ({ a, b, y = Y, s = -99, e }) =>
  b - a < 2 ? null : (
    <Vis s={s} e={e}>
      <rect x={a} y={y - 24} width={b - a} height={48} rx={6} fill="url(#hatch)" stroke="#8a91a0" strokeWidth={3} />
    </Vis>
  );

const Shade: React.FC<{ a: number; b: number; y?: number; s: number; e?: number; h?: number }> = ({ a, b, y = Y, s, e, h = 100 }) => (
  <Vis s={s} e={e}>
    <rect x={a} y={y - h} width={b - a} height={h + 26} rx={14} fill="rgba(12,194,129,0.16)" stroke={GRN} strokeWidth={4} strokeDasharray="14 10" />
  </Vis>
);

const CrossMark: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 44, fontWeight: 800, ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </svg>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['\\dfrac{1}{64}', '\\dfrac{1}{27}', '\\dfrac{1}{16}', '\\dfrac{1}{8}', '\\dfrac{1}{4}'];
const Opts: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CH.map((c) => <Tex key={c} tex={c} size={52} />)} />
);

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; mark?: number }> = ({ x = 120, y = 130, w = 1680, size = 52, mark = -99 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Three points are chosen at random, independently, on a segment of length 1. What is the probability that{' '}
    <Mark on={mark}>every two of the points are more than <Tex tex="\dfrac14" size={size + 6} /> apart</Mark>?
  </div>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.05);
  const drop = ease(f, t1, 18);
  return (
    <>
      <Stage>
        <Defs />
        <Stick unit />
        <Dot x={X(20)} color={NEU} />
        <Dot x={X(62)} color={NEU} />
        <Vis s={L(scene, 0, 0.35)}>
          <path d={`M${X(0)} ${Y - 150} V${Y - 130} H${X(25)} V${Y - 150}`} stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" />
          <Tx x={X(12.5)} y={Y - 168} size={56} fill={AMB} w={900}>1/4 of the stick</Tx>
        </Vis>
        <Br a={X(20)} b={X(62)} y={Y + 95} color={GRN} s={L(scene, 0, 0.45)} />
        <Vis s={L(scene, 0, 0.45)}><Tx x={X(41)} y={Y + 175} size={52} fill={GRN} w={800}>usually apart</Tx></Vis>
        {f >= t1 && (
          <g opacity={ease(f, t1, 6)}>
            <circle cx={X(72)} cy={lerp(Y - 340, Y, drop)} r={18} fill={NEU} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        <Br a={X(62)} b={X(72)} y={Y + 95} color={RED} s={t1 + 14} />
        <Vis s={t1 + 22}><Tx x={X(67)} y={Y + 210} size={120} fill={RED} w={900}>?</Tx></Vis>
      </Stage>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard mark={L(scene, 1, 0.25)} />
    <Opts x={120} y={470} start={(i) => L(scene, 2, 0.04 + 0.17 * i)} />
    <Stage>
      <Defs />
      <Stick unit y={700} />
    </Stage>
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.05), t2 = L(scene, 2, 0.05);
  const c = ease(f, t2, 26);
  const m = lerp(45, 30, c);
  const bad = c > 0.5;
  return (
    <>
      <Stage>
        <Defs />
        <Stick />
        <Vis s={L(scene, 0, 0.45)}>
          <path d={`M${X(0)} ${Y - 190} V${Y - 170} H${X(25)} V${Y - 190}`} stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" />
          <Tx x={X(12.5) + 70} y={Y - 210} size={52} fill={AMB} w={900}>1/4 = 25 cm</Tx>
        </Vis>
        <Dot x={X(10)} color={NEU} label={10} s={t1} />
        <Dot x={X(m)} color={NEU} label={Math.round(m)} s={t1 + 8} />
        <Dot x={X(85)} color={NEU} label={85} s={t1 + 16} />
        <Br a={X(10)} b={X(m)} y={Y + 105} label={String(Math.round(m - 10))} color={bad ? RED : GREY} s={t1 + 22} />
        <Br a={X(m)} b={X(85)} y={Y + 105} label={String(Math.round(85 - m))} s={t1 + 34} />
      </Stage>
      <div style={{ opacity: 1 - ease(f, t2, 8) }}><Check x={1000} y={150} start={t1 + 40}>A win!</Check></div>
      {f >= t2 + 4 && <CrossMark x={1000} y={150} start={t2 + 4}>Too close!</CrossMark>}
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={130} w={1280} size={46} />
    <Opts x={80} y={470} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ shared squeeze picture
const NAMES: [string, string][] = [['left', GRN], ['middle', VIO], ['right', AMB]];
const SqueezePic: React.FC<{ c1: number; c2: number; names?: number; blocks?: boolean; half?: number }> = ({ c1, c2, names = -99, blocks = true, half }) => {
  const m = 45 - 25 * c1;
  const r = 85 - 25 * c1 - 25 * c2;
  const pos = [10, m, r];
  return (
    <Stage>
      <Defs />
      <Stick />
      {half !== undefined && (
        <>
          <Shade a={X(0)} b={X(50)} s={half} />
          <Vis s={half + 6}><Tx x={X(25)} y={Y + 175} size={52} fill={GRN} w={800}>left half</Tx></Vis>
        </>
      )}
      {blocks && <Hatch a={X(10)} b={X(10 + 25 * (1 - c1))} />}
      {blocks && <Hatch a={X(m)} b={X(m + 25 * (1 - c2))} />}
      {pos.map((p, i) => (
        <g key={i}>
          <Dot x={X(p)} color={NAMES[i][1]} label={Math.round(p)} />
          <Vis s={names + 8 * i}><Tx x={X(p)} y={Y - 128} size={44} fill={NAMES[i][1]} w={800}>{NAMES[i][0]}</Tx></Vis>
        </g>
      ))}
    </Stage>
  );
};

// ============================================================ sol1-gaps
const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Defs />
        <Stick />
        <Hatch a={X(10)} b={X(35)} s={L(scene, 3, 0.15)} />
        <Hatch a={X(45)} b={X(70)} s={L(scene, 3, 0.5)} />
        {NAMES.map(([n, col], i) => (
          <g key={n}>
            <Dot x={X([10, 45, 85][i])} color={col} label={[10, 45, 85][i]} />
            <Vis s={L(scene, 0, 0.3 + 0.2 * i)}><Tx x={X([10, 45, 85][i])} y={Y - 128} size={44} fill={col} w={800}>{n}</Tx></Vis>
          </g>
        ))}
        <Br a={X(10)} b={X(45)} y={Y + 100} label={f >= t2 ? '35 > 25' : '35'} s={L(scene, 1, 0.1)} />
        <Br a={X(45)} b={X(85)} y={Y + 100} label={f >= t2 ? '40 > 25' : '40'} s={L(scene, 1, 0.35)} />
        <Br a={X(10)} b={X(85)} y={Y + 215} label="75: bigger than both" s={L(scene, 1, 0.65)} color={VIO} />
      </Stage>
    </>
  );
};

// ============================================================ sol1-squeeze
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = ease(f, L(scene, 1, 0.2), 45), c2 = ease(f, L(scene, 2, 0.2), 45);
  const t4 = L(scene, 4, 0.05);
  return (
    <>
      <SqueezePic c1={c1} c2={c2} names={0} half={L(scene, 4, 0.6)} />
      <M left x={1000} y={140} tex="35 - 25 = 10 > 0" size={56} s={L(scene, 3, 0.55)} e={t4} />
      <M left x={1000} y={225} tex="40 - 25 = 15 > 0" size={56} s={L(scene, 3, 0.8)} e={t4} />
      <M left x={1000} y={140} tex="85 - 50 = 35" size={56} s={t4 + 4} />
      <M left x={1000} y={225} tex="\text{at most } 100 - 50 = 50" size={56} s={L(scene, 4, 0.3)} />
    </>
  );
};

// ============================================================ sol1-back
const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0.02);
  const c1 = ease(f, L(scene, 1, 0.25), 36), c2 = ease(f, L(scene, 1, 0.5), 36);
  const mid = 21 + 25 * c1, rt = 22 + 25 * c1 + 25 * c2;
  const rr = 7 + 11 * ease(f, L(scene, 1, 0.25), 60);
  const pos = [20, mid, rt];
  const offs = [-110 * (1 - c1), 0, 110 * (1 - c2)];
  const o1 = 1 - ease(f, t3 - 8, 10);
  return (
    <>
      <div style={{ opacity: o1 }}>
        <Stage>
          <Defs />
          <Stick />
          <Shade a={X(0)} b={X(50)} s={-99} />
          <Hatch a={X(20)} b={X(20 + 25 * c1)} />
          <Hatch a={X(mid)} b={X(mid + 25 * c2)} />
          {pos.map((p, i) => (
            <Dot key={i} x={X(p)} r={rr} color={NAMES[i][1]} label={Math.round(p)} lx={X(p) + offs[i]} ly={Y - 130} />
          ))}
          <Br a={X(20)} b={X(mid)} y={Y + 100} label={String(Math.round(mid - 20))} s={L(scene, 2, 0.15)} />
          <Br a={X(mid)} b={X(rt)} y={Y + 100} label={String(Math.round(rt - mid))} s={L(scene, 2, 0.15)} />
        </Stage>
        <M left x={300} y={170} tex="21 + 25" size={56} s={L(scene, 1, 0.3)} />
        <M left x={640} y={170} tex="22 + 50" size={56} s={L(scene, 1, 0.55)} />
        <Check x={1000} y={150} start={L(scene, 2, 0.6)}>Both gaps over 25: a winner!</Check>
      </div>
      <TwoSticks s={t3} />
      <M left x={840} y={375} text="add 25 to each gap: always over 25" size={48} color={VIO} s={L(scene, 3, 0.5)} />
      <M left x={840} y={445} text="ends by 50 + 50 = 100" size={48} color={VIO} s={L(scene, 3, 0.7)} />
    </>
  );
};

/** Top: winning trio 20, 46, 72. Bottom: left-half trio 20, 21, 22. A two-way arrow between them. */
const TwoSticks: React.FC<{ s: number; e?: number; arrow?: boolean }> = ({ s, e, arrow = true }) => {
  const yt = 250, yb = 580;
  return (
    <>
      <Stage>
        <Defs />
        <Vis s={s} e={e}>
          <Stick y={yt} />
          <Stick y={yb} />
          <Shade a={X(0)} b={X(50)} y={yb} s={-99} h={70} />
          {[20, 46, 72].map((p, i) => <circle key={p} cx={X(p)} cy={yt} r={16} fill={NAMES[i][1]} stroke="#fff" strokeWidth={4} />)}
          {[20, 21, 22].map((p, i) => <circle key={p} cx={X(p)} cy={yb} r={7} fill={NAMES[i][1]} stroke="#fff" strokeWidth={2} />)}
          <Tx x={X(0)} y={yt - 70} size={52} anchor="start" fill={C.ink}>winning trio</Tx>
          <Tx x={X(0)} y={yb - 90} size={52} anchor="start" fill={GRN}>left-half trio</Tx>
          {arrow && (
            <g stroke={VIO} strokeWidth={10} strokeLinecap="round" fill="none">
              <path d={`M${X(36)} ${yt + 85} V${yb - 85}`} />
              <path d={`M${X(36) - 24} ${yt + 112} L${X(36)} ${yt + 85} L${X(36) + 24} ${yt + 112}`} />
              <path d={`M${X(36) - 24} ${yb - 112} L${X(36)} ${yb - 85} L${X(36) + 24} ${yb - 112}`} />
            </g>
          )}
        </Vis>
      </Stage>
    </>
  );
};

// ============================================================ sol1-answer
const Answerr: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0.02), t3 = L(scene, 3, 0.05), t4 = L(scene, 4, 0.45);
  const o1 = 1 - ease(f, t2 - 8, 10);
  return (
    <>
      <div style={{ opacity: o1 }}>
        <TwoSticks s={-99} />
        <M left x={X(36) + 50} y={415} text="slides only: no stretching" size={48} color={VIO} s={L(scene, 0, 0.45)} />
        <M x={960} y={760} tex="P(\text{all pairs far apart}) = P(\text{all 3 in the left half})" size={52} s={L(scene, 1, 0.25)} />
      </div>
      <Stage>
        <Defs />
        <Vis s={t2}>
          <Stick y={300} />
          <Shade a={X(0)} b={X(50)} y={300} s={-99} h={80} />
          <circle cx={X(31)} cy={300} r={18} fill={NEU} stroke="#fff" strokeWidth={4} />
          <Tx x={X(25)} y={415} size={52} fill={GRN} w={800}>left half</Tx>
        </Vis>
      </Stage>
      <M left x={330} y={640} tex="\dfrac12" size={96} s={t2 + 18} e={t3} />
      <M left x={330} y={640} tex="\dfrac12\times\dfrac12\times\dfrac12" size={96} s={t3} e={t4} />
      <M left x={330} y={640} tex="\dfrac12\times\dfrac12\times\dfrac12 = \dfrac18" size={96} s={t4} />
      <Answer x={1560} y={640} value="D" start={L(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-square
const SQ = (x: number, y: number): [number, number] => [260 + 560 * x, 800 - 560 * y];
const poly = (pts: [number, number][], dx = 0, dy = 0) => pts.map(([x, y]) => SQ(x, y)).map(([x, y]) => `${x + dx},${y + dy}`).join(' ');
const Sq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.45), t2 = L(scene, 2, 0.1), t3 = L(scene, 3, 0.15), t4 = L(scene, 4, 0.05);
  const band = vis(f, t2) * (1 - ease(f, t3, 20));
  const slide = ease(f, t3 + 6, 40);
  const [sx, sy] = SQ(0.2, 0.7);
  const U: [number, number][] = [[0, 0.25], [0, 1], [0.75, 1]];
  const W: [number, number][] = [[0.25, 0], [1, 0], [1, 0.75]];
  const gp = SQ(0, 0);
  return (
    <>
      <Stage>
        <rect x={260} y={240} width={560} height={560} fill="#fff" stroke="#9aa3b5" strokeWidth={6} />
        <Tx x={540} y={836} size={40} fill={GREY} w={700}>first point</Tx>
        <Tx x={185} y={520} size={40} fill={GREY} w={700} rot={-90}>second point</Tx>
        <Tx x={260} y={836} size={40} fill={GREY} w={700}>0</Tx>
        <Tx x={820} y={836} size={40} fill={GREY} w={700}>1</Tx>
        <Tx x={228} y={812} size={40} fill={GREY} w={700} anchor="end">0</Tx>
        <Tx x={228} y={262} size={40} fill={GREY} w={700} anchor="end">1</Tx>
        <Vis s={t1} e={t3}>
          <line x1={sx} y1={sy} x2={sx} y2={800} stroke={VIO} strokeWidth={4} strokeDasharray="10 8" />
          <line x1={sx} y1={sy} x2={260} y2={sy} stroke={VIO} strokeWidth={4} strokeDasharray="10 8" />
          <circle cx={sx} cy={sy} r={14} fill={VIO} stroke="#fff" strokeWidth={4} />
        </Vis>
        {band > 0 && <polygon points={poly([[0, 0], [0.25, 0], [1, 0.75], [1, 1], [0.75, 1], [0, 0.25]])} fill="rgba(239,67,67,0.35)" stroke={RED} strokeWidth={5} opacity={band} />}
        <Vis s={t2 + 14}>
          <polygon points={poly(U, 0, 140 * slide)} fill="rgba(12,194,129,0.4)" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
          <polygon points={poly(W, -140 * slide, 0)} fill="rgba(33,196,93,0.4)" stroke="#16a34a" strokeWidth={6} strokeLinejoin="round" />
        </Vis>
        <Vis s={t3 + 50}>
          <rect x={gp[0]} y={SQ(0, 0.75)[1]} width={420} height={420} fill="none" stroke="#16a34a" strokeWidth={8} strokeDasharray="16 10" />
        </Vis>
      </Stage>
      <M x={1330} y={330} text="too close" size={52} color={RED} s={t2 + 6} e={t3} />
      <M x={1330} y={440} text="winners" size={52} color={GRN} s={t2 + 18} e={t3} />
      <M left x={850} y={380} tex="1 - \dfrac14 = \dfrac34" size={56} s={t3 + 56} />
      <M x={1500} y={300} tex="\left(\dfrac34\right)^2 = \dfrac{9}{16}" size={76} s={t4} />
      <M x={1500} y={600} tex="\dfrac{9}{16} > \dfrac12" size={76} s={L(scene, 4, 0.5)} />
    </>
  );
};

// ============================================================ sol2-cube
const P3 = (x: number, y: number, z: number): [number, number] => [300 + 400 * x + 170 * y, 790 - 400 * z - 110 * y];
type V3 = [number, number, number];
const BASE: V3[] = [[0, 0.25, 0.5], [0, 0.25, 1], [0, 0.75, 1], [0.5, 0.75, 1]];
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const TINT = [GRN, VIO, AMB, '#3c83f6', '#ec6aa8', '#14b8c4'];
const XYZ = 'xyz';
const place = (o: number[], d: V3): V3 => {
  const v: V3 = [0, 0, 0];
  o.forEach((ci, k) => { v[ci] = d[k]; });
  return v;
};
const start3 = (o: number[]) => BASE.map((b) => place(o, b));
const end3 = (o: number[]) => BASE.map((b) => place(o, [b[0], b[1] - 0.25, b[2] - 0.5]));
const FACES = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];

const CubeEdges: React.FC<{ n: number; dash?: boolean; color?: string; width?: number; o?: number }> = ({ n, dash, color = '#8a91a0', width = 5, o = 1 }) => {
  const E: [V3, V3, boolean][] = [];
  const hid: V3 = [0, n, 0];
  const pts = [0, n];
  for (const a of pts) for (const b of pts) {
    for (const [p, q] of [[[0, a, b], [n, a, b]], [[a, 0, b], [a, n, b]], [[a, b, 0], [a, b, n]]] as [V3, V3][]) {
      const h = (p[0] === hid[0] && p[1] === hid[1] && p[2] === hid[2]) || (q[0] === hid[0] && q[1] === hid[1] && q[2] === hid[2]);
      E.push([p, q, h]);
    }
  }
  return (
    <g opacity={o} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none">
      {E.map(([p, q, h], i) => {
        const [x1, y1] = P3(...p), [x2, y2] = P3(...q);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={h || dash ? '12 10' : undefined} opacity={h ? 0.7 : 1} />;
      })}
    </g>
  );
};

const Cube: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.3), t1 = L(scene, 1, 0.2), t2 = L(scene, 2, 0.12), t3 = L(scene, 3, 0.05), t4 = L(scene, 4, 0.05), t5 = L(scene, 5, 0.05);
  const edgeO = ease(f, t0, 24);
  const pcs = ORD.map((o, k) => {
    const a = start3(o), b = end3(o);
    const sl = ease(f, t2 + 14 * k, 26);
    const vs = a.map((v, i) => v.map((c, j) => lerp(c, b[i][j], sl)) as V3);
    const cen = vs.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4, s[2] + v[2] / 4], [0, 0, 0]);
    return { k, vs, depth: cen[1] - 0.5 * cen[0] - 0.3 * cen[2], on: vis(f, t1 + 8 * k) };
  }).sort((p, q) => q.depth - p.depth);
  const panelOut = ease(f, t3 + 4, 10);
  return (
    <>
      <Stage>
        <rect x={300} y={390} width={400} height={400} fill="none" stroke="#8a91a0" strokeWidth={5} />
        <CubeEdges n={1} o={edgeO} />
        {ease(f, t2 - 10, 10) > 0 && <CubeEdges n={0.5} dash={f < t3} color={f < t3 ? GREY : '#16a34a'} width={f < t3 ? 4 : 7} o={ease(f, t2 - 10, 10)} />}
        {pcs.map((p) =>
          p.on > 0 ? (
            <g key={p.k} opacity={p.on}>
              {FACES.map((fc, i) => (
                <polygon key={i} points={fc.map((j) => P3(...p.vs[j]).join(',')).join(' ')} fill={TINT[p.k]} fillOpacity={0.4} stroke={TINT[p.k]} strokeWidth={3} strokeLinejoin="round" />
              ))}
            </g>
          ) : null,
        )}
        <Tx x={500} y={832} size={40} fill={GREY} w={700}>first (x)</Tx>
        <Tx x={900} y={668} size={40} fill={GREY} w={700} anchor="start">second (y)</Tx>
        <Tx x={285} y={380} size={40} fill={GREY} w={700} anchor="end">third (z)</Tx>
      </Stage>
      <M left x={1150} y={160} tex="3 \times 2 \times 1 = 6" size={64} s={L(scene, 1, 0.55)} e={t3} />
      <div style={{ opacity: 1 - panelOut }}>
        {ORD.map((o, k) => (
          <M key={k} left x={1150 + (k % 2) * 380} y={290 + Math.floor(k / 2) * 100} text={`${XYZ[o[0]]} < ${XYZ[o[1]]} < ${XYZ[o[2]]}`} size={48} color={TINT[k]} s={t1 + 8 * k} />
        ))}
        <M left x={1150} y={630} text="smallest: stays" size={46} s={L(scene, 2, 0.35)} />
        <M left x={1150} y={700} text="middle: slides 1/4" size={46} s={L(scene, 2, 0.5)} />
        <M left x={1150} y={770} text="largest: slides 1/2" size={46} s={L(scene, 2, 0.65)} />
      </div>
      <M left x={1150} y={290} tex="1 - 2 \times \dfrac14 = \dfrac12" size={64} s={t3 + 14} e={t5} />
      <M left x={1150} y={540} tex="\left(\dfrac12\right)^3" size={84} s={t4 + 18} e={t5} />
      <M left x={1150 + 290} y={540} tex="= \dfrac18" size={84} s={L(scene, 4, 0.77)} e={t5} />
      <Chime start={L(scene, 4, 1)} />
      <Fade s={t5}>
        <div style={{ position: 'absolute', left: 1060, top: 300, display: 'flex', flexDirection: 'column', gap: 40 }}>
          <div style={{ background: C.card, borderRadius: 24, padding: '20px 36px', fontSize: 56, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.1)' }}><span style={{ color: GRN }}>Squeeze:</span> fast</div>
          <div style={{ background: C.card, borderRadius: 24, padding: '20px 36px', fontSize: 56, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.1)' }}><span style={{ color: VIO }}>Shape:</span> see why</div>
        </div>
      </Fade>
    </>
  );
};
const Fade: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12);
  return o <= 0 ? null : <div style={{ opacity: o, position: 'absolute', inset: 0 }}>{children}</div>;
};

// ============================================================ traps
const TCard: React.FC<{ x: number; head: string; sums: string[]; note: string; s: number }> = ({ x, head, sums, note, s }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 120, width: 420, height: 440, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 26, padding: '16px 18px', textAlign: 'center', boxShadow: '0 6px 24px rgba(239,67,67,0.12)', ...fadeUp(f, s) }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: RED, marginBottom: 6 }}>{head}</div>
      {sums.map((t) => <div key={t} style={{ margin: '6px 0' }}><Tex tex={t} size={48} /></div>)}
      <div style={{ fontSize: 40, fontWeight: 700, color: GREY, marginTop: 6 }}>{note}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const yS = 690;
  const t2 = L(scene, 2, 0.05), t4 = L(scene, 4, 0.1);
  return (
    <>
      <TCard x={80} head="E · 1/4" sums={['\\left(\\dfrac12\\right)^2 = \\dfrac14']} note="only 2 points" s={L(scene, 0, 0.2)} />
      <TCard x={530} head="A · 1/64" sums={['1 - 3\\times\\dfrac14 = \\dfrac14', '\\left(\\dfrac14\\right)^3 = \\dfrac1{64}']} note="3 quarters out" s={L(scene, 1, 0.2)} />
      <TCard x={980} head="C · 1/16" sums={['\\dfrac14\\times\\dfrac14 = \\dfrac1{16}']} note="a quarter is a length" s={L(scene, 3, 0.2)} />
      <TCard x={1430} head="B · 1/27" sums={['1 - 2\\times\\dfrac13 = \\dfrac13', '\\left(\\dfrac13\\right)^3 = \\dfrac1{27}']} note="gaps over 1/3" s={L(scene, 5, 0.2)} />
      <Stage>
        <Defs />
        <Vis s={t2 - 10}>
          <Stick y={yS} unit />
        </Vis>
        <Hatch a={X(10)} b={X(35)} y={yS} s={t4} />
        <Dot x={X(10)} y={yS} color={NEU} s={t2 - 10} />
        <Dot x={X(45)} y={yS} color={NEU} s={t2 - 10} />
        <Dot x={X(85)} y={yS} color={NEU} s={t2 - 10} />
        <Br a={X(10)} b={X(45)} y={yS + 70} label="1" s={L(scene, 2, 0.4)} e={L(scene, 3, 0.0)} />
        <Br a={X(45)} b={X(85)} y={yS + 70} label="2" s={L(scene, 2, 0.6)} e={L(scene, 3, 0.0)} />
        <Vis s={L(scene, 2, 0.75)} e={L(scene, 3, 0.0)}><Tx x={X(47)} y={yS - 80} size={56} fill={VIO} w={900}>2 gaps</Tx></Vis>
        <Vis s={t4 + 10}><Tx x={X(22.5)} y={yS - 60} size={46} fill={GREY} w={800}>length removed</Tx></Vis>
      </Stage>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; m1?: number; m2?: number }> = ({ x = 120, y = 110, w = 1680, size = 54, m1 = -99, m2 = -99 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <Mark on={m1}>Four</Mark> points are chosen at random, independently, on a segment of length 1. What is the probability that every two of them are more than <Mark on={m2}><Tex tex="\dfrac19" size={size + 6} /></Mark> apart?
  </div>
);
const X9 = (t: number) => 260 + 1400 * t;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={130} m1={L(scene, 0, 0.35)} m2={L(scene, 1, 0.7)} />
    <Stage>
      <Defs />
      <Stick unit y={640} mapX={(c) => X9(c / 100)} />
      <Vis s={L(scene, 1, 0.4)}>
        {range(10).map((i) => <line key={i} x1={X9(i / 9)} y1={640 - 22} x2={X9(i / 9)} y2={640 + 22} stroke="#8a91a0" strokeWidth={5} />)}
      </Vis>
      <Br a={X9(0)} b={X9(1 / 9)} y={640 + 100} label="1/9" s={L(scene, 1, 0.7)} color={VIO} />
    </Stage>
  </>
);

// ============================================================ try2
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={130} w={1280} size={46} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 650;
  const c = ease(f, L(scene, 1, 0.55), 50);
  const P = [0.1, 0.3, 0.62, 0.9];
  const pos = P.map((p, k) => p - (k / 9) * c);
  return (
    <>
      <Stage>
        <Defs />
        <Stick y={y} unit mapX={(c2) => X9(c2 / 100)} />
        <Shade a={X9(0)} b={X9(2 / 3)} y={y} s={L(scene, 2, 0.1)} h={60} />
        {[1, 2, 3].map((k) => <Hatch key={k} a={X9(pos[k - 1])} b={X9(pos[k - 1] + (1 / 9) * (1 - c))} y={y} s={L(scene, 1, 0.1 + 0.12 * k)} />)}
        {pos.map((p, k) => <Dot key={k} x={X9(p)} y={y} color={VIO} />)}
        {[1, 2, 3].map((k) => (
          <Br key={k} a={X9(pos[k - 1])} b={X9(pos[k])} y={y + 90} label={String(k)} s={L(scene, 0, 0.1 + 0.15 * k)} e={L(scene, 1, 0.2)} />
        ))}
      </Stage>
      <M left x={240} y={215} tex="3\times\dfrac19 = \dfrac39 = \dfrac13" size={60} s={L(scene, 1, 0.1)} />
      <M left x={1180} y={215} tex="1 - \dfrac13 = \dfrac23" size={60} s={L(scene, 2, 0.1)} />
      <M left x={560} y={420} tex="\dfrac23\times\dfrac23\times\dfrac23\times\dfrac23" size={72} s={L(scene, 3, 0.2)} />
      <M left x={1180} y={420} tex="= \dfrac{16}{81}" size={72} s={L(scene, 3, 0.75)} />
      <Chime start={L(scene, 3, 1)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = ease(f, L(scene, 0, 0.15), 40), c2 = ease(f, L(scene, 0, 0.5), 40);
  return (
    <>
      <SqueezePic c1={c1} c2={c2} names={0} half={L(scene, 1, 0.1)} />
      <M x={960} y={715} tex="\left(\dfrac12\right)^3 = \dfrac18" size={72} s={L(scene, 1, 0.3)} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-gaps': Gaps,
  'sol1-squeeze': Squeeze,
  'sol1-back': Back,
  'sol1-answer': Answerr,
  'sol2-square': Sq,
  'sol2-cube': Cube,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VS,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: a big stick, three fat dots, a green bracket on the long gap, a red "?" bracket on the short one. */
export const Thumb: React.FC = () => {
  const x = (t: number) => 40 + 640 * t;
  const y = 260;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Too</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Close?</span>]}>
      <svg width={720} height={560} viewBox="0 0 720 560">
        <line x1={x(0)} y1={y} x2={x(1)} y2={y} stroke="#b9c0cf" strokeWidth={18} strokeLinecap="round" />
        <path d={`M${x(0.15)} ${y + 70} V${y + 90} H${x(0.6)} V${y + 70}`} stroke={GRN} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${x(0.6)} ${y + 70} V${y + 90} H${x(0.72)} V${y + 70}`} stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={x(0.66)} y={y + 210} fontSize={150} fontWeight={900} fill={RED} textAnchor="middle">?</text>
        {[[0.15, GRN], [0.6, VIO], [0.72, AMB]].map(([t, col]) => (
          <circle key={String(t)} cx={x(t as number)} cy={y} r={36} fill={col as string} stroke="#fff" strokeWidth={8} />
        ))}
      </svg>
    </ThumbFrame>
  );
};
void [GREY];
