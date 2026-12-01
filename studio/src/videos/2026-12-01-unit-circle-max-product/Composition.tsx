import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-unit-circle-max-product';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
type Pt = [number, number];
const RED = C.red;
const GRN = C.primary; // point 1 and the factor z - 1
const VIO = C.violet; // point -2 and the factor (z + 2)^2
const GREY = '#8a91a0';

// ---------- the complex plane: unit circle, 1 unit = 170 px, origin at (700, 470), y up ----------
const O: Pt = [700, 470];
const U = 170;
const P = (x: number, y: number): Pt => [O[0] + U * x, O[1] - U * y];
const deg = (d: number): Pt => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
const BUG0 = deg(115); // generic spot (-0.423, 0.906)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const red = (s: string) => col(RED, s);
const grn = (s: string) => col(GRN, s);
const vio = (s: string) => col(VIO, s);
const hl = (s: string) => col(C.blue, s);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexAt: React.FC<{ p: Pt; tex: string; start: number; size?: number; out?: number; anchor?: 'c' | 'l' | 'r'; color?: string }> = ({ p, tex, start, size = 52, out, anchor = 'c', color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${tx}, -50%)`, opacity: o, whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type FigProps = {
  bug?: Pt; // math coords
  pts?: number; // opacity of the points 1 and -2
  tag?: string | null; // text beside the bug
  radius?: number; // 0..1 radius O -> bug
  segs?: number; // 0..1 segments bug -> 1, bug -> -2
  drop?: number; // 0..1 dashed vertical to the axis
  bar?: number; // 0..1 green x-range bar
  ring?: number; // frames since the pulse ring started (<0 = none)
  glow?: number; // 0..1 circle highlight
  bugO?: number;
};

const Fig: React.FC<FigProps> = ({ bug = BUG0, pts = 0, tag = null, radius = 0, segs = 0, drop = 0, bar = 0, ring = -1, glow = 0, bugO = 1 }) => {
  const f = useCurrentFrame();
  const B = P(bug[0], bug[1]);
  const p1 = P(1, 0);
  const pm2 = P(-2, 0);
  const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const rp = ring >= 0 ? (ring % 40) / 40 : 0;
  const out = [bug[0] * 1.0, bug[1] * 1.0];
  const tagC: Pt = [B[0] + out[0] * 150, B[1] - out[1] * 120];
  return (
    <>
      <Stage>
        {/* axes */}
        <line x1={P(-2.4, 0)[0]} y1={O[1]} x2={P(1.6, 0)[0]} y2={O[1]} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={O[0]} y1={O[1] + 1.4 * U} x2={O[0]} y2={O[1] - 1.4 * U} stroke={C.muted} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        {[-2, -1, 1].map((v) => (
          <line key={v} x1={P(v, 0)[0]} y1={O[1] - 10} x2={P(v, 0)[0]} y2={O[1] + 10} stroke={C.ink} strokeWidth={5} />
        ))}
        <Lbl p={[O[0], O[1] + 48]} text="0" color={GREY} />
        <Lbl p={[P(-1, 0)[0] - 30, O[1] + 48]} text="−1" color={GREY} anchor="end" />
        <Lbl p={[pm2[0], O[1] + 48]} text="−2" color={pts > 0 ? VIO : GREY} />
        <Lbl p={[p1[0] + 30, O[1] + 48]} text="1" color={pts > 0 ? GRN : GREY} anchor="start" />
        {/* circle */}
        {glow > 0 && <circle cx={O[0]} cy={O[1]} r={U} fill="none" stroke={C.primarySoft} strokeWidth={30 * glow} />}
        <circle cx={O[0]} cy={O[1]} r={U} fill="none" stroke={C.blue} strokeWidth={7} />
        {ring >= 0 && <circle cx={O[0]} cy={O[1]} r={U + 10 + 50 * rp} fill="none" stroke={C.blue} strokeWidth={8} opacity={0.7 * (1 - rp)} />}
        {/* x range bar */}
        {bar > 0 && <line x1={P(-1, 0)[0]} y1={O[1]} x2={lerp(P(-1, 0)[0], P(1, 0)[0], bar)} y2={O[1]} stroke={C.green} strokeWidth={16} strokeLinecap="round" opacity={0.9} />}
        {/* radius */}
        {radius > 0 && <line x1={O[0]} y1={O[1]} x2={lerp(O[0], B[0], radius)} y2={lerp(O[1], B[1], radius)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />}
        {/* dashed drop */}
        {drop > 0 && <line x1={B[0]} y1={B[1]} x2={B[0]} y2={lerp(B[1], O[1], drop)} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />}
        {/* distance segments */}
        {segs > 0 && (
          <>
            <line x1={B[0]} y1={B[1]} x2={lerpPt(B, p1, segs)[0]} y2={lerpPt(B, p1, segs)[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
            <line x1={B[0]} y1={B[1]} x2={lerpPt(B, pm2, segs)[0]} y2={lerpPt(B, pm2, segs)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          </>
        )}
        {/* points 1 and -2 */}
        {pts > 0 && (
          <>
            <circle cx={p1[0]} cy={p1[1]} r={17} fill={GRN} stroke={C.bg} strokeWidth={3} opacity={pts} />
            <circle cx={pm2[0]} cy={pm2[1]} r={17} fill={VIO} stroke={C.bg} strokeWidth={3} opacity={pts} />
          </>
        )}
        {/* the bug */}
        <g opacity={bugO}>
          <circle cx={B[0]} cy={B[1]} r={23} fill={C.amber} stroke={C.ink} strokeWidth={5} />
          <circle cx={B[0] - 8} cy={B[1] - 6} r={6} fill="#fff" />
          <circle cx={B[0] + 8} cy={B[1] - 6} r={6} fill="#fff" />
          <circle cx={B[0] - 8} cy={B[1] - 5} r={3} fill={C.ink} />
          <circle cx={B[0] + 8} cy={B[1] - 5} r={3} fill={C.ink} />
        </g>
      </Stage>
      {tag && (
        <div style={{ position: 'absolute', left: tagC[0], top: tagC[1], transform: 'translate(-50%, -50%)', background: C.card, border: `5px solid ${C.amber}`, borderRadius: 999, padding: '4px 26px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', opacity: bugO }}>
          {tag}
        </div>
      )}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1040, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 40, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; out?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, h, start, out, border, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, borderRadius: 28, border: border ? `7px solid ${border}` : undefined, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', padding: '22px 34px', boxSizing: 'border-box' }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; tex: string; color?: string }> = ({ x, y, start, out, size = 62, tex, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${C.green}`, borderRadius: 22, padding: '8px 30px', opacity: o, whiteSpace: 'nowrap', background: C.card, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: 'left center' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; color?: string }> = ({ x, y, start, size = 64, color = C.green }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={32} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the question card + choice chips ----------
const CHOICES = [T`4\sqrt3`, T`5\sqrt2`, T`3\sqrt6`, T`3\sqrt7`, T`8`];

const QCard: React.FC<{ start: number; scene?: Scene; marks?: boolean; y?: number }> = ({ start, scene, marks, y = 110 }) => {
  const m1 = scene ? at(scene, 0, 0.55) : -30;
  const m2 = scene ? at(scene, 1, 0.45) : -30;
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={1000} y={y} w={880} start={start}>
      <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.6 }}>
        <Tex tex={T`z`} size={52} /> is complex, <Mk on={m1}><Tex tex={T`|z| = 1`} size={52} /></Mk>.
        <br />
        Largest possible <Mk on={m2}><Tex tex={T`|z^3 + 3z^2 - 4|`} size={52} /></Mk> ?
      </div>
    </Card>
  );
};

const ChipGrid: React.FC<{ y: number; start: (i: number) => number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'absolute', left: 1000 + (i % 3) * 300, top: y + Math.floor(i / 3) * 112, width: 270, background: C.card, borderRadius: 18, padding: '10px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={52} />
        </div>
      ))}
    </>
  );
};

// =====================================================================================
// intro, question, asked, try1
// =====================================================================================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = lerp(200, 115, ease(f, 8, scene.frames - 40));
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Fig bug={deg(a)} tag="score = ?" ring={f >= l1 ? f - l1 : -1} />
      <QCard start={at(scene, 1, 0.45)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Fig tag="score = ?" />
    <QCard start={-30} />
    <ChipGrid y={400} start={(i) => (i < 3 ? at(scene, 2, 0.2 + i * 0.28) : at(scene, 3, 0.1 + (i - 3) * 0.4))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rad = ease(f, at(scene, 0, 0.15), 18);
  return (
    <>
      <Fig radius={rad} glow={ease(f, at(scene, 0, 0.2), 12) * (1 - ease(f, at(scene, 1, 0), 12))} tag="score = ?" />
      <TexAt p={[O[0] + BUG0[0] * U * 0.5 + 38, O[1] - BUG0[1] * U * 0.5 + 22]} tex={T`1`} size={52} start={at(scene, 0, 0.3)} />
      <QCard start={-30} scene={scene} marks />
      <Tag x={1470} y={330} color={C.violet} start={at(scene, 1, 0.65)} size={44}>
        ↑ the score
      </Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-30} />
    <ChipGrid y={400} start={() => -30} />
    <Countdown scene={scene} seconds={5} x={480} y={560} tick={TICK} />
  </>
);

// =====================================================================================
// Solution 1
// =====================================================================================

const S1Factor: SceneComponent = ({ scene }) => (
  <>
    <Fig />
    <Eq y={130} start={at(scene, 0, 0.45)} size={60} tex={T`z = 1:\; 1 + 3 - 4 = 0`} />
    <Tick x={1740} y={135} start={at(scene, 0, 0.85)} />
    <Eq y={265} start={at(scene, 1, 0.3)} size={54} tex={T`z^3 + 3z^2 - 4`} />
    <Eq y={345} start={at(scene, 1, 0.5)} size={54} tex={T`= (z - 1)(z^2 + 4z + 4)`} />
    <Eq y={470} start={at(scene, 2, 0.1)} size={58} tex={T`z^2 + 4z + 4 = (z + 2)^2`} />
    <Boxed x={1040} y={600} start={at(scene, 2, 0.5)} size={48} tex={T`z^3 + 3z^2 - 4 = ${grn('(z - 1)')}${vio('(z + 2)^2')}`} />
  </>
);

const S1Dist: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sg = ease(f, at(scene, 2, 0.2), 24);
  return (
    <>
      <Fig pts={ease(f, at(scene, 2, 0), 12)} segs={sg} />
      <TexAt p={[900, 330]} tex={T`|z - 1|`} size={52} color={GRN} start={at(scene, 2, 0.4)} />
      <TexAt p={[440, 345]} tex={T`|z + 2|`} size={52} color={VIO} start={at(scene, 2, 0.5)} />
      <Eq y={130} start={at(scene, 0, 0.3)} size={64} tex={T`|ab| = |a| \cdot |b|`} />
      <Eq y={260} start={at(scene, 1, 0.5)} size={60} tex={T`\text{score} = ${grn('|z - 1|')} \cdot ${vio('|z + 2|^2')}`} />
      <Tag x={1080} y={420} color={GRN} start={at(scene, 2, 0.35)} size={42}>
        distance to 1
      </Tag>
      <Tag x={1080} y={510} color={VIO} start={at(scene, 2, 0.5)} size={42}>
        distance to −2
      </Tag>
    </>
  );
};

const S1X: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const B = P(BUG0[0], BUG0[1]);
  return (
    <>
      <Fig pts={1} drop={ease(f, at(scene, 0, 0.4), 16)} bar={ease(f, at(scene, 5, 0.1), 30)} />
      <TexAt p={[B[0] - 30, B[1] - 8]} tex={T`x + iy`} size={52} anchor="r" start={at(scene, 0, 0.25)} />
      <Stage>
        <Lbl p={[B[0], O[1] + 100]} text="x" size={52} o={ease(f, at(scene, 0, 0.6), 10)} />
        <Lbl p={[B[0] - 36, (B[1] + O[1]) / 2]} text="y" size={52} o={ease(f, at(scene, 0, 0.6), 10)} />
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.55)} size={56} tex={T`z = x + iy,\quad ${hl("x^2 + y^2")} = 1`} />
      <Eq y={245} start={at(scene, 1, 0.15)} size={52} tex={T`${grn('|z - 1|^2')} = (x - 1)^2 + y^2`} />
      <Eq y={325} start={at(scene, 1, 0.5)} size={52} tex={T`= ${hl('(x^2 + y^2)')} - 2x + 1 = ${grn('2 - 2x')}`} />
      <Eq y={440} start={at(scene, 2, 0.15)} size={52} tex={T`${vio('|z + 2|^2')} = (x + 2)^2 + y^2`} />
      <Eq y={520} start={at(scene, 2, 0.5)} size={52} tex={T`= ${hl('(x^2 + y^2)')} + 4x + 4 = ${vio('5 + 4x')}`} />
      <Boxed x={1040} y={640} start={at(scene, 4, 0.1)} size={54} tex={T`\text{score}^2 = ${grn('(2 - 2x)')}${vio('(5 + 4x)^2')}`} />
      <TexAt p={[O[0], 720]} tex={T`-1 \le x \le 1`} size={56} color={C.green} start={at(scene, 5, 0.25)} />
    </>
  );
};

const STEPS: { t: (s: Scene) => number; p: Pt }[] = [
  { t: (s) => at(s, 0, 0.4), p: [-1, 0] },
  { t: (s) => at(s, 1, 0.15), p: [0, 1] },
  { t: (s) => at(s, 1, 0.5), p: [0.5, Math.sqrt(0.75)] },
  { t: (s) => at(s, 1, 0.8), p: [1, 0] },
  { t: (s) => at(s, 2, 0.15), p: [0.25, Math.sqrt(1 - 0.0625)] },
];

const TRow: React.FC<{ y: number; x: string; v: string; start: number; hi?: number }> = ({ y, x, v, start, hi = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 20, right: 20, top: y, display: 'flex', alignItems: 'center', ...s, background: hi > 0 ? `rgba(33,196,93,${0.18 * hi})` : undefined, borderRadius: 16 }}>
      <div style={{ width: 230, textAlign: 'center' }}>
        <Tex tex={x} size={56} />
      </div>
      <div style={{ width: 4, height: 60, background: C.line }} />
      <div style={{ flex: 1, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={v} size={56} color={hi > 0.5 ? C.green : C.ink} />
      </div>
    </div>
  );
};

const S1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  let bug = BUG0;
  let shown = 0;
  STEPS.forEach((s) => {
    if (f >= s.t(scene)) {
      bug = s.p;
      shown = 1;
    }
  });
  const hi = ease(f, at(scene, 2, 0.85), 12);
  return (
    <>
      <Fig bug={bug} pts={1} drop={shown} />
      <Card x={1040} y={110} w={840} h={570} start={at(scene, 0, 0.05)}>
        <div style={{ position: 'absolute', left: 20, right: 20, top: 14, display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 230, textAlign: 'center' }}>
            <Tex tex={T`x`} size={56} color={C.muted} />
          </div>
          <div style={{ width: 4 }} />
          <div style={{ flex: 1, textAlign: 'center' }}>
            <Tex tex={T`\text{score}^2`} size={56} color={C.muted} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 20, right: 20, top: 92, height: 4, background: C.line }} />
        <TRow y={104} x={T`-1`} v={T`4`} start={at(scene, 0, 0.45)} />
        <TRow y={190} x={T`0`} v={T`50`} start={at(scene, 1, 0.15)} />
        <TRow y={276} x={T`1/2`} v={T`49`} start={at(scene, 1, 0.5)} />
        <TRow y={362} x={T`1`} v={T`0`} start={at(scene, 1, 0.8)} />
        <TRow y={448} x={T`1/4`} v={T`3/2 \cdot 36 = 54`} start={at(scene, 2, 0.15)} hi={hi} />
      </Card>
      <Eq x={160} y={700} start={at(scene, 2, 0.4)} size={50} tex={T`2 - 2 \cdot (1/4) = 3/2`} />
      <Eq x={160} y={765} start={at(scene, 2, 0.6)} size={50} tex={T`(5 + 4 \cdot (1/4))^2 = 6^2 = 36`} />
    </>
  );
};

const S1Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const endL = scene.lines[6].from + scene.lines[6].frames;
  const braceAt = at(scene, 3, 0.1);
  return (
    <>
      <Fig bug={STEPS[4].p} pts={1} drop={1} />
      <Eq y={115} start={at(scene, 0, 0.5)} size={52} tex={T`54 - (2 - 2x)(5 + 4x)^2`} />
      <Eq y={195} start={at(scene, 1, 0.5)} size={52} tex={T`= 32x^3 + 48x^2 - 30x + 4`} />
      <Eq y={285} start={at(scene, 2, 0.5)} size={52} tex={T`= 2(4x - 1)^2(x + 2)`} out={braceAt} />
      <Eq y={285} start={braceAt} size={52} tex={T`= 2\,\underbrace{(4x - 1)^2}_{\ge\, 0}\,\underbrace{(x + 2)}_{>\,0 \text{ since } x \ge -1}`} />
      <Eq y={450} start={at(scene, 4, 0.45)} size={58} tex={T`\text{score}^2 \le 54`} />
      <Eq y={525} start={at(scene, 4, 0.7)} size={54} tex={T`\text{equal at } x = 1/4`} />
      <Eq y={625} start={at(scene, 5, 0.4)} size={58} tex={T`\text{score} = \sqrt{54}`} />
      <Boxed x={1040} y={730} start={at(scene, 6, 0.35)} size={60} tex={T`\sqrt{54} = 3\sqrt6`} color={C.green} />
      <Answer x={1740} y={730} value="C" start={endL - 14} chime={CHIME} />
      <Confetti x={1740} y={730} start={endL - 14} seed={7} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// =====================================================================================
// Solution 2
// =====================================================================================

const Bars: React.FC<{ y: number; parts: number[]; color: string[]; start: number; prod: string; tone?: string }> = ({ y, parts, color, start, prod, tone = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const U2 = 52;
  let acc = 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {parts.map((p, i) => {
        const x = 160 + acc * U2;
        acc += p;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: p * U2 - 6, height: 76, borderRadius: 14, background: color[i], color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {p}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 160 + 15 * U2 + 30, top: y - 2, whiteSpace: 'nowrap', color: tone }}>
        <Tex tex={prod} size={56} color={tone} />
      </div>
    </div>
  );
};

const S2Amgm: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 120, fontSize: 84, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <span style={{ color: C.primary }}>AM–GM</span>
      </div>
      <Tag x={760} y={140} color={C.violet} start={at(scene, 1, 0.1)} size={44}>
        each row adds up to 15
      </Tag>
      <Bars y={270} parts={[1, 5, 9]} color={[C.blue, C.blue, C.blue]} start={at(scene, 1, 0.2)} prod={T`1\cdot5\cdot9 = 45`} />
      <Bars y={370} parts={[5, 5, 5]} color={[C.green, C.green, C.green]} start={at(scene, 1, 0.55)} prod={T`5\cdot5\cdot5 = 125`} tone={C.green} />
      {[T`(2 - 2x)`, T`(5 + 4x)`, T`(5 + 4x)`].map((t, i) => (
        <Card key={i} x={160 + i * 330} y={520} w={300} start={at(scene, 2, 0.45 + i * 0.15)} border={i ? VIO : GRN}>
          <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={t} size={56} />
          </div>
        </Card>
      ))}
      <Eq x={160} y={680} start={at(scene, 3, 0.25)} size={56} tex={T`(2 - 2x) + (5 + 4x) + (5 + 4x) = ${red('12 + 6x')}`} />
      <Tag x={1420} y={690} color={RED} start={at(scene, 3, 0.55)} size={44}>
        x left over
      </Tag>
    </>
  );
};

const cancelled = (s: string) => `\\cancel{${s}}`;

const S2Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.3);
  const swap1 = at(scene, 1, 0.4);
  const l2b = at(scene, 3, 0.1);
  const l5 = at(scene, 5, 0);
  const fade = 1 - ease(f, l5, 10);
  return (
    <>
      <div style={{ opacity: fade }}>
        <Eq x={160} y={120} start={0} size={56} tex={T`(2 - 2x),\; (5 + 4x),\; (5 + 4x)`} out={l0} />
        <Eq x={160} y={120} start={l0} size={56} tex={T`${grn('4(2 - 2x) = 8 - 8x')},\; ${vio('(5 + 4x),\\; (5 + 4x)')}`} />
        <Eq x={160} y={250} start={at(scene, 1, 0.1)} size={56} tex={T`(8 - 8x) + (5 + 4x) + (5 + 4x)`} out={swap1} />
        <Eq
          x={160}
          y={250}
          start={swap1}
          size={56}
          tex={T`(8 ${red(cancelled('- 8x'))}) + (5 ${red(cancelled('+ 4x'))}) + (5 ${red(cancelled('+ 4x'))}) = 18`}
        />
        <Eq x={160} y={380} start={at(scene, 2, 0.4)} size={56} tex={T`(8 - 8x)(5 + 4x)^2 \le 6 \cdot 6 \cdot 6`} out={l2b} />
        <Eq x={160} y={380} start={l2b} size={56} tex={T`(8 - 8x)(5 + 4x)^2 \le 6 \cdot 6 \cdot 6 = 216`} />
        <Eq x={160} y={500} start={at(scene, 3, 0.5)} size={56} tex={T`\text{equal when } 8 - 8x = 5 + 4x \;\Rightarrow\; x = 1/4`} />
        <Eq x={160} y={625} start={at(scene, 4, 0.45)} size={60} tex={T`\text{score}^2 \le \dfrac{216}{4} = 54 \;\Rightarrow\; ${grn('3\\sqrt6')}`} />
      </div>
      <Card x={300} y={300} w={1320} start={l5 + 8} border={C.violet}>
        <div style={{ fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>Pieces tuned to a fixed sum</div>
        <div style={{ fontSize: 46, fontWeight: 700, textAlign: 'center', color: C.muted, marginTop: 8 }}>then the product is biggest when they are equal</div>
      </Card>
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================

const NL_X = (v: number) => 300 + (v - 46) * 70;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eOut = at(scene, 3, 0);
  const bOut = at(scene, 5, 0);
  const aOut = at(scene, 6, 0);
  const ARW = (i: number, len: number, lab: string, st: number) => {
    const y = 400 + i * 70;
    const L = len * 100;
    const p = ease(f, st, 14);
    return (
      <g key={i} opacity={p}>
        <line x1={1450} y1={y} x2={1450 - L * p} y2={y} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <path d={`M${1450 - L * p} ${y} l22 -16 v32 z`} fill={RED} />
        <text x={1480} y={y} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={48} dominantBaseline="central">
          {lab}
        </text>
      </g>
    );
  };
  const nl = (v: number, label: string, color: string, st: number, up = false) => {
    const o = ease(f, st, 10);
    return (
      <g key={v} opacity={o}>
        <circle cx={NL_X(v)} cy={660} r={color === C.green ? 20 : 15} fill={color} />
        <text x={NL_X(v)} y={up ? 598 : 718} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      </g>
    );
  };
  const nlO = ease(f, at(scene, 3, 0.1), 12);
  return (
    <>
      {/* E */}
      <Card x={160} y={120} w={1600} start={0} out={eOut} border={RED}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`|z^3| + |3z^2| + |-4| = 1 + 3 + 4 = ${red('8')}`} size={62} />
        </div>
      </Card>
      <div style={{ opacity: 1 - ease(f, eOut, 10) }}>
        <Stage>{[ARW(0, 1, '|z³| = 1', at(scene, 1, 0.2)), ARW(1, 3, '|3z²| = 3', at(scene, 1, 0.4)), ARW(2, 4, '|−4| = 4', at(scene, 1, 0.6))]}</Stage>
        <Tag x={200} y={400} color={RED} start={at(scene, 1, 0.15)} size={44}>
          all three point left
        </Tag>
        <Eq x={200} y={600} start={at(scene, 2, 0.35)} size={60} tex={T`z^3 = -1 \;\text{and}\; z^2 = -1`} />
        <Cross x={1050} y={605} start={at(scene, 2, 0.7)} />
        <Tag x={1140} y={612} color={RED} start={at(scene, 2, 0.7)} size={44}>
          impossible
        </Tag>
      </div>
      {/* B */}
      <Card x={160} y={120} w={1600} start={eOut + 6} out={bOut} border={RED}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`z = i:\; i^3 + 3i^2 - 4 = -7 - i`} size={58} />
          <br />
          <Tex tex={T`|-7 - i| = \sqrt{50} = 5\sqrt2`} size={58} />
        </div>
      </Card>
      <Eq x={200} y={370} start={at(scene, 4, 0.35)} size={60} tex={T`x = 0:\;\; 50 < ${grn('54')}`} out={bOut} />
      <Tag x={900} y={380} color={C.violet} start={at(scene, 4, 0.5)} size={42} out={bOut}>
        the x = 0 row of our table
      </Tag>
      {/* A */}
      <Card x={160} y={120} w={780} start={bOut + 6} out={aOut + 30} border={RED}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`4\sqrt3 = \sqrt{48} < \sqrt{54}`} size={58} />
        </div>
      </Card>
      {/* D */}
      <Card x={980} y={120} w={780} start={aOut + 6} border={RED}>
        <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`3\sqrt7 = \sqrt{63} > \sqrt{54}`} size={58} />
        </div>
      </Card>
      {/* number line of the squares */}
      <Stage>
        <g opacity={nlO}>
          <line x1={NL_X(46.5)} y1={660} x2={NL_X(65.5)} y2={660} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </g>
        {nl(50, '50', RED, at(scene, 3, 0.55))}
        {nl(54, '54', C.green, at(scene, 4, 0.3), true)}
        {nl(48, '48', C.amber, at(scene, 5, 0.5))}
        {nl(63, '63', RED, at(scene, 6, 0.4))}
        {nl(64, '64', GREY, at(scene, 6, 0.6), true)}
      </Stage>
      <div style={{ opacity: nlO, position: 'absolute', left: 160, top: 536, fontSize: 40, fontWeight: 800, color: C.muted }}>squares of the choices</div>
      <Tag x={NL_X(54) + 70} y={575} color={C.green} start={at(scene, 4, 0.5)} size={36}>
        top: C
      </Tag>
    </>
  );
};

// =====================================================================================
// Variant
// =====================================================================================

const VCard: React.FC = () => (
  <Card x={1000} y={120} w={880} start={-30}>
    <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.6 }}>
      <Tex tex={T`|z| = 1`} size={52} />. Largest possible
      <br />
      <Tex tex={T`|z^3 - 3z + 2|`} size={56} /> ?
    </div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig pts={1} />
      <Card x={1000} y={120} w={880} start={at(scene, 0, 0.3)}>
        <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.6 }}>
          <Tex tex={T`|z| = 1`} size={52} />. Largest possible
          <br />
          <Tex tex={T`|z^3 - 3z + 2|`} size={56} /> ?
        </div>
      </Card>
      <Tag x={1000} y={410} color={C.violet} start={at(scene, 1, 0.1)} size={42}>
        Hint
      </Tag>
      <Eq x={1000} y={480} start={at(scene, 1, 0.2)} size={60} tex={T`z = 1:\; 1 - 3 + 2 = 0`} />
      <Tick x={1740} y={485} start={at(scene, 1, 0.5)} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Eq x={1000} y={400} start={-30} size={60} tex={T`\text{hint: } z = 1 \text{ is a root}`} />
    <Countdown scene={scene} seconds={5} x={480} y={560} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = at(scene, 3, 0.55);
  const bug: Pt = f >= st ? [-0.5, Math.sqrt(0.75)] : BUG0;
  const endL = scene.lines[4].from + scene.lines[4].frames;
  const swap = at(scene, 2, 0.5);
  const B = P(-0.5, Math.sqrt(0.75));
  return (
    <>
      <Fig bug={bug} pts={1} drop={f >= st ? 1 : 0} />
      <TexAt p={[B[0], 715]} tex={T`x = -1/2`} size={52} start={st + 4} />
      <Eq y={125} start={at(scene, 0, 0.45)} size={52} tex={T`z^3 - 3z + 2 = ${grn('(z - 1)^2')}${vio('(z + 2)')}`} />
      <Eq y={225} start={at(scene, 1, 0.5)} size={56} tex={T`\text{score}^2 = ${grn('(2 - 2x)^2')}${vio('(5 + 4x)')}`} />
      <Eq y={335} start={at(scene, 2, 0.1)} size={50} tex={T`(2 - 2x) + (2 - 2x) + (5 + 4x) = ?`} out={swap} />
      <Eq
        y={335}
        start={swap}
        size={50}
        tex={T`(2 ${red(cancelled('- 2x'))}) + (2 ${red(cancelled('- 2x'))}) + (5 ${red(cancelled('+ 4x'))}) = 9`}
      />
      <Eq y={450} start={at(scene, 3, 0.2)} size={56} tex={T`\text{score}^2 \le 3 \cdot 3 \cdot 3 = 27`} />
      <Eq y={535} start={at(scene, 3, 0.55)} size={56} tex={T`\text{at } x = -1/2`} />
      <Boxed x={1040} y={650} start={at(scene, 4, 0.35)} size={64} tex={T`\sqrt{27} = 3\sqrt3`} color={C.green} />
      <Chime start={endL - 14} />
    </>
  );
};

// =====================================================================================
// Recap
// =====================================================================================

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={140} w={1600} start={at(scene, 0, 0.1)} border={C.blue}>
      <div style={{ fontSize: 58, fontWeight: 900, textAlign: 'center' }}>Every distance → one letter x</div>
      <div style={{ textAlign: 'center', marginTop: 14, whiteSpace: 'nowrap' }}>
        <Tex tex={T`|z - 1|^2 = 2 - 2x \qquad |z + 2|^2 = 5 + 4x`} size={56} />
      </div>
    </Card>
    <Card x={160} y={470} w={1600} start={at(scene, 1, 0.1)} border={C.violet}>
      <div style={{ fontSize: 58, fontWeight: 900, textAlign: 'center' }}>Balance factors → biggest product</div>
      <div style={{ textAlign: 'center', marginTop: 14, whiteSpace: 'nowrap' }}>
        <Tex tex={T`(8 - 8x) + (5 + 4x) + (5 + 4x) = 18`} size={56} />
      </div>
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-factor': S1Factor,
  's1-dist': S1Dist,
  's1-x': S1X,
  's1-table': S1Table,
  's1-proof': S1Proof,
  's2-amgm': S2Amgm,
  's2-balance': S2Balance,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the unit circle with the bug and its two distances. No answer, no choices.
export const Thumb: React.FC = () => {
  const B = P(BUG0[0], BUG0[1]);
  const p1 = P(1, 0);
  const pm2 = P(-2, 0);
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[
        'Think It’s',
        <span key="h">
          <span style={{ color: RED }}>8</span>?
        </span>,
      ]}
    >
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={T`|z^3 + 3z^2 - 4|`} size={72} />
        <svg viewBox="270 190 720 540" style={{ width: '100%', height: 520 }}>
          <line x1={P(-2.4, 0)[0]} y1={O[1]} x2={P(1.6, 0)[0]} y2={O[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={O[0]} cy={O[1]} r={U} fill="none" stroke={C.blue} strokeWidth={11} />
          <line x1={B[0]} y1={B[1]} x2={p1[0]} y2={p1[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <line x1={B[0]} y1={B[1]} x2={pm2[0]} y2={pm2[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <circle cx={p1[0]} cy={p1[1]} r={22} fill={GRN} />
          <circle cx={pm2[0]} cy={pm2[1]} r={22} fill={VIO} />
          <circle cx={B[0]} cy={B[1]} r={30} fill={C.amber} stroke={C.ink} strokeWidth={7} />
          <circle cx={B[0] - 10} cy={B[1] - 7} r={8} fill="#fff" />
          <circle cx={B[0] + 10} cy={B[1] - 7} r={8} fill="#fff" />
          <circle cx={B[0] - 10} cy={B[1] - 6} r={4} fill={C.ink} />
          <circle cx={B[0] + 10} cy={B[1] - 6} r={4} fill={C.ink} />
          <Lbl p={[p1[0] + 40, O[1] + 62]} text="1" color={GRN} size={64} anchor="start" />
          <Lbl p={[pm2[0], O[1] + 62]} text="−2" color={VIO} size={64} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
