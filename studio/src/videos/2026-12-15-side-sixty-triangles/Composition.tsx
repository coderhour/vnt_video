import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-side-sixty-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const r = String.raw;
const GREEN = C.primary;
const VIO = C.violet;
const CH = ['14', '15', '26', '27', '28'];

// ---------- small helpers ----------
const Fade: React.FC<{ x: number; y: number; start: number; out?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, out, center, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 20}px)`, ...style }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; color?: string; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, color = C.card, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, borderRadius: 28, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);

const Tag: React.FC<{ color: string; size?: number; children: React.ReactNode }> = ({ color, size = 44, children }) => (
  <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900 }}>{children}</span>
);

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ a, b, color, w = 9, o = 1 }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Right triangle: right angle at R, vertical leg `up` px up, horizontal leg `right` px right. */
type Cols = { v?: string; h?: string; hyp?: string };
const RT: React.FC<{ R: Pt; up: number; right: number; cols?: Cols; fill?: string; w?: number; o?: number; mark?: number }> = ({ R, up, right, cols = {}, fill = C.violetSoft, w = 9, o = 1, mark = 24 }) => {
  if (o <= 0) return null;
  const T: Pt = [R[0], R[1] - up];
  const F: Pt = [R[0] + right, R[1]];
  const { v = C.ink, h = C.ink, hyp = C.ink } = cols;
  return (
    <g opacity={o}>
      <polygon points={`${R} ${T} ${F}`} fill={fill} />
      <Seg a={R} b={T} color={v} w={w} />
      <Seg a={R} b={F} color={h} w={w} />
      <Seg a={T} b={F} color={hyp} w={w} />
      <path d={`M ${R[0]} ${R[1] - mark} L ${R[0] + mark} ${R[1] - mark} L ${R[0] + mark} ${R[1]}`} fill="none" stroke={C.ink} strokeWidth={4} />
    </g>
  );
};

/** Label spot beside the hypotenuse, away from the right angle. */
const hypLbl = (R: Pt, up: number, right: number, d = 46): Pt => {
  const T: Pt = [R[0], R[1] - up];
  const F: Pt = [R[0] + right, R[1]];
  const mx = (T[0] + F[0]) / 2;
  const my = (T[1] + F[1]) / 2;
  const len = Math.hypot(F[0] - T[0], F[1] - T[1]);
  let nx = -(F[1] - T[1]) / len;
  let ny = (F[0] - T[0]) / len;
  if ((mx - R[0]) * nx + (my - R[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlStart?: number }> = ({ x, y, start, hl = -1, hlStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = i === hl ? ease(f, hlStart, 8) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0.5 ? C.green : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + on * 0.12})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const SL = { R: [180, 620] as Pt, up: 96, right: 1438 }; // 60-899-901 at 1.6 px/unit

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { R, up, right } = SL;
  const draw = ease(f, 0, 20);
  return (
    <>
      <Stage>
        <RT R={R} up={up} right={right} o={draw} cols={{ v: GREEN, hyp: VIO }} />
        <Lbl p={[R[0] - 62, R[1] - up / 2]} text="60" color={GREEN} size={60} o={ease(f, 8, 10)} />
        <Lbl p={[R[0] + right / 2, R[1] + 56]} text="899" size={60} o={ease(f, 8, 10)} />
        <Lbl p={hypLbl(R, up, right, 54)} text="901" color={VIO} size={60} o={ease(f, 8, 10)} />
      </Stage>
      <Fade x={960} y={190} center start={at(scene, 0, 0.55)}>
        <Tex tex={r`901^2-899^2=3600=60^2`} size={84} />
      </Fade>
      <Fade x={960} y={310} center start={at(scene, 0, 0.8)} style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <span style={{ fontSize: 120, fontWeight: 900 }}>How many?</span>
        <Tag color={GREEN} size={70}>a side of 60</Tag>
      </Fade>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { R, up, right } = SL;
  const s = 0.4;
  const R2: Pt = [1000, 760];
  void R;
  return (
    <>
      <Card x={100} y={150} w={1720} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.5, padding: '30px 44px', ...fadeUp(f, 0) }}>
        How many right triangles with <Mark on={at(scene, 0, 0.35)}>whole-number side lengths</Mark> have <Mark on={at(scene, 0, 0.7)}>a side of length <Tex tex="60" size={56} /></Mark>?{' '}
        <span style={{ color: C.muted }}>
          (<Mark on={at(scene, 1, 0.05)}>Congruent triangles count once</Mark>.)
        </span>
      </Card>
      <Choices5 x={110} y={520} start={(i) => at(scene, 1, 0.3 + i * 0.1)} />
      <Stage>
        <RT R={R2} up={up * s} right={right * s} o={ease(f, 20, 20)} cols={{ v: GREEN, hyp: VIO }} w={6} mark={10} />
      </Stage>
      <Fade x={1000 + (right * s) / 2} y={780} center start={25}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>
          <Tex tex="60,\ 899,\ 901" size={48} />
        </span>
      </Fade>
    </>
  );
};

// ---------- asked ----------
const MW = 330;
const MH = 230;
const MiniShape: React.FC<{ ox: number; oy: number; cols: Cols; o?: number }> = ({ ox, oy, cols, o = 1 }) => (
  <RT R={[ox, oy]} up={MH} right={MW} cols={cols} o={o} />
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oy = 600;
  const lx = 220;
  const rx = 1160;
  const flipStart = at(scene, 1, 0.45);
  const fp = ease(f, flipStart, 34);
  const sx = 1 - 2 * (1 - fp); // -1 -> 1
  const dx = (1 - fp) * 450;
  const cx = lx + MW / 2;
  return (
    <>
      <Stage>
        <MiniShape ox={lx} oy={oy} cols={{ v: GREEN }} />
        <MiniShape ox={rx} oy={oy} cols={{ hyp: VIO }} />
        <Lbl p={[lx - 56, oy - MH / 2]} text="60" color={GREEN} size={60} o={ease(f, at(scene, 0, 0.1), 8)} />
        <Lbl p={hypLbl([rx, oy], MH, MW, 56)} text="60" color={VIO} size={60} o={ease(f, at(scene, 0, 0.55), 8)} />
        {fp > 0 && (
          <g transform={`translate(${cx + 450 + dx - 450 + 0},0) scale(${sx},1) translate(${-cx},0)`} opacity={0.75}>
            <RT R={[lx, oy]} up={MH} right={MW} cols={{ v: C.amber, h: C.amber, hyp: C.amber }} fill="rgba(245,159,10,0.12)" />
          </g>
        )}
      </Stage>
      <Fade x={lx + MW / 2 + 0} y={660} center start={at(scene, 0, 0.1)}>
        <Tag color={GREEN} size={56}>60 = leg</Tag>
      </Fade>
      <Fade x={rx + MW / 2} y={660} center start={at(scene, 0, 0.55)}>
        <Tag color={VIO} size={56}>60 = hypotenuse</Tag>
      </Fade>
      <Fade x={lx + MW / 2} y={250} center start={at(scene, 1, 0.8)}>
        <span style={{ fontSize: 68, fontWeight: 900, color: C.amber }}>= same triangle</span>
      </Fade>
    </>
  );
};

// ---------- pause cards ----------
const makePause = (seconds: number, lines: React.ReactNode, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={190} w={1080} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 4) }}>{lines}</Card>
      {showChoices && <Choices5 x={100} y={560} start={() => 6} />}
      <Countdown scene={scene} seconds={seconds} x={1530} y={470} tick={TICK} />
    </>
  );
};

// ---------- leg-setup ----------
const Rows: React.FC<{ x: number; items: { y: number; tex: string; start: number; dim?: number; size?: number; color?: string }[] }> = ({ x, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const dim = it.dim === undefined ? 1 : 1 - ease(f, it.dim, 10) * 0.65;
        return (
          <Fade key={i} x={x} y={it.y} start={it.start} style={{ opacity: undefined }}>
            <div style={{ opacity: dim }}>
              <Tex tex={it.tex} size={it.size ?? 64} color={it.color} />
            </div>
          </Fade>
        );
      })}
    </>
  );
};

const LegSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R: Pt = [200, 760];
  const up = 300;
  const right = 400;
  const g = ease(f, 0, 20);
  const lo = ease(f, at(scene, 0, 0.3), 8);
  return (
    <>
      <Stage>
        <RT R={R} up={up} right={right} o={g} cols={{ v: GREEN, hyp: VIO }} />
        <Lbl p={[R[0] - 54, R[1] - up / 2]} text="60" color={GREEN} size={60} o={lo} />
        <Lbl p={[R[0] + right / 2, R[1] + 54]} text="b" size={60} o={lo} />
        <Lbl p={hypLbl(R, up, right, 52)} text="c" color={VIO} size={60} o={lo} />
      </Stage>
      <Rows
        x={900}
        items={[
          { y: 200, tex: r`60^2+b^2=c^2`, start: at(scene, 1, 0.45) },
          { y: 330, tex: r`c^2-b^2=60^2=3600`, start: at(scene, 2, 0.5), dim: at(scene, 3, 0.4) },
          { y: 460, tex: r`c^2-b^2=(c-b)(c+b)`, start: at(scene, 3, 0.55), dim: at(scene, 4, 0.2) },
          { y: 620, tex: r`\color{#0cc281}{\boxed{c-b}}\cdot\color{#7b61ff}{\boxed{c+b}}=3600`, start: at(scene, 4, 0.3), size: 72 },
        ]}
      />
    </>
  );
};

// ---------- leg-parity ----------
const LegParity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, at(scene, 1, 0.6), 12);
  return (
    <>
      <Fade x={80} y={190} start={at(scene, 0, 0.1)} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Tex tex={r`(c+b)-(c-b)=2b`} size={60} />
        <Fade x={0} y={0} start={at(scene, 0, 0.75)} style={{ position: 'static' }}>
          <Tag color={GREEN} size={50}>even</Tag>
        </Fade>
      </Fade>
      <Fade x={80} y={330} start={at(scene, 1, 0.08)}>
        <Tag color={GREEN} size={50}>both even</Tag>
      </Fade>
      <Fade x={450} y={330} start={at(scene, 1, 0.12)}>
        <div style={{ position: 'relative' }}>
          <Tag color={C.red} size={50}>both odd</Tag>
          <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 8, background: C.ink, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
        </div>
      </Fade>
      <Fade x={80} y={425} start={at(scene, 1, 0.45)}>
        <span style={{ fontSize: 50, fontWeight: 800 }}>
          <Tex tex="3600" size={56} /> is even
        </span>
      </Fade>
      <Fade x={1000} y={170} start={at(scene, 2, 0.15)}>
        <div style={{ width: 860, background: '#fff1f1', border: `5px solid ${C.red}`, borderRadius: 28, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <Tex tex={r`9\times 400=3600`} size={60} />
          <div style={{ height: 14 }} />
          <Tex tex={r`c=\dfrac{9+400}{2}=204.5`} size={64} color={C.red} />
          <span style={{ marginLeft: 26 }}>
            <Tag color={C.red} size={56}>✗</Tag>
          </span>
        </div>
      </Fade>
      <Fade x={80} y={510} start={at(scene, 3, 0.15)}>
        <Tex tex={r`c-b=2u\qquad c+b=2v`} size={64} />
      </Fade>
      <Fade x={80} y={610} start={at(scene, 4, 0.2)}>
        <Tex tex={r`4uv=3600\ \Rightarrow\ \color{#0cc281}{uv=900}`} size={68} />
      </Fade>
      <Fade x={80} y={710} start={at(scene, 5, 0.3)}>
        <Tex tex={r`u<v`} size={68} />
      </Fade>
    </>
  );
};

// ---------- leg-list ----------
const PAIRS: [number, number][] = [[1, 900], [2, 450], [3, 300], [4, 225], [5, 180], [6, 150], [9, 100], [10, 90], [12, 75], [15, 60], [18, 50], [20, 45], [25, 36]];
const GROUPS = [[0, 3], [3, 6], [6, 10], [10, 13]]; // pair index ranges per line 1..4
const rowPos = (k: number): Pt => (k < 7 ? [140, 150 + k * 92] : [700, 150 + (k - 7) * 92]);

const LegList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fade x={1250} y={170} start={at(scene, 0, 0.4)}>
        <Tex tex={r`u\cdot v=900`} size={72} />
      </Fade>
      <Fade x={1250} y={270} start={at(scene, 0, 0.7)}>
        <Tex tex={r`u<v`} size={64} />
      </Fade>
      {GROUPS.map(([a, b], gi) =>
        range(b - a).map((j) => {
          const k = a + j;
          const [u, v] = PAIRS[k];
          const [x, y] = rowPos(k);
          return (
            <Fade key={k} x={x} y={y} start={at(scene, gi + 1, 0.05 + (j / (b - a)) * 0.7)}>
              <Tex tex={r`${u}\cdot ${v}`} size={60} />
            </Fade>
          );
        }),
      )}
      {(() => {
        const [x, y] = rowPos(13);
        const st = ease(f, at(scene, 5, 0.5), 10);
        return (
          <>
            <Fade x={x} y={y} start={at(scene, 5, 0.05)}>
              <div style={{ position: 'relative', opacity: 0.8 }}>
                <Tex tex={r`30\cdot 30`} size={60} color={C.muted} />
                <div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 9, background: C.red, borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${st})` }} />
              </div>
            </Fade>
            <Fade x={x + 300} y={y + 4} start={at(scene, 5, 0.6)}>
              <Tex tex={r`b=0`} size={64} color={C.red} />
            </Fade>
          </>
        );
      })()}
      <Fade x={1250} y={400} start={at(scene, 6, 0.3)}>
        <div style={{ background: C.card, borderRadius: 28, padding: '24px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', textAlign: 'center', fontWeight: 900 }}>
          <div style={{ fontSize: 84, color: GREEN }}>13 pairs</div>
          <div style={{ fontSize: 60, color: C.muted, margin: '2px 0' }}>↓</div>
          <div style={{ fontSize: 70 }}>13 triangles</div>
        </div>
      </Fade>
    </>
  );
};

// ---------- leg-check ----------
const LegCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A: Pt = [180, 600]; // sliver 60-899-901 at 1 px/unit
  const B: Pt = [1480, 730]; // 11-60-61 at 4 px/unit
  return (
    <>
      <Fade x={420} y={150} center start={at(scene, 0, 0.2)}>
        <Tex tex={r`c=u+v`} size={72} color={VIO} />
      </Fade>
      <Fade x={1000} y={150} center start={at(scene, 0, 0.45)}>
        <Tex tex={r`b=v-u`} size={72} color={GREEN} />
      </Fade>
      <Fade x={80} y={270} start={at(scene, 1, 0.1)}>
        <Tex tex={r`1\cdot 900\ \to\ c=901,\ b=899`} size={58} />
      </Fade>
      <Fade x={1150} y={270} start={at(scene, 2, 0.1)}>
        <Tex tex={r`25\cdot 36\ \to\ c=61,\ b=11`} size={52} />
      </Fade>
      <Stage>
        <RT R={A} up={60} right={899} o={ease(f, at(scene, 1, 0.3), 14)} cols={{ v: GREEN, hyp: VIO }} />
        <Lbl p={[A[0] - 56, A[1] - 30]} text="60" color={GREEN} size={56} o={ease(f, at(scene, 1, 0.5), 8)} />
        <Lbl p={[A[0] + 450, A[1] + 50]} text="899" size={56} o={ease(f, at(scene, 1, 0.5), 8)} />
        <Lbl p={[A[0] + 450, A[1] - 66]} text="901" color={VIO} size={56} o={ease(f, at(scene, 1, 0.5), 8)} />
        <RT R={B} up={240} right={44} o={ease(f, at(scene, 2, 0.3), 14)} cols={{ v: GREEN, hyp: VIO }} mark={12} />
        <Lbl p={[B[0] - 56, B[1] - 120]} text="60" color={GREEN} size={56} o={ease(f, at(scene, 2, 0.5), 8)} />
        <Lbl p={[B[0] + 22, B[1] + 52]} text="11" size={56} o={ease(f, at(scene, 2, 0.5), 8)} />
        <Lbl p={[B[0] + 78, B[1] - 130]} text="61" color={VIO} size={56} o={ease(f, at(scene, 2, 0.5), 8)} />
      </Stage>
      <Fade x={560} y={690} center start={at(scene, 1, 0.8)}>
        <Tag color={GREEN} size={50}>first triangle!</Tag>
      </Fade>
    </>
  );
};

// ---------- hyp-threes ----------
const HT = { R: [300, 700] as Pt, up: 200, right: 380 };

const HypThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { R, up, right } = HT;
  const to20 = ease(f, at(scene, 4, 0.35), 12);
  const lbl = hypLbl(R, up, right, 52);
  const SQ = [1, 4, 9, 16, 25, 36];
  return (
    <>
      <Stage>
        <RT R={R} up={up} right={right} o={ease(f, 0, 18)} cols={{ hyp: VIO }} />
        <Lbl p={[R[0] - 50, R[1] - up / 2]} text="a" size={60} />
        <Lbl p={[R[0] + right / 2, R[1] + 52]} text="b" size={60} />
        <Lbl p={lbl} text="60" color={VIO} size={60} o={1 - to20} />
        <Lbl p={lbl} text="20" color={GREEN} size={60} o={to20} />
      </Stage>
      <Fade x={900} y={170} start={at(scene, 0, 0.5)}>
        <Tex tex={r`a^2+b^2=3600`} size={68} />
      </Fade>
      <Fade x={900} y={290} start={at(scene, 1, 0.1)}>
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>square</span>
      </Fade>
      <Fade x={900} y={360} start={at(scene, 1, 0.2)}>
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>
          leaves <Tex tex={r`\div 3`} size={52} />
        </span>
      </Fade>
      {SQ.map((s, i) => (
        <div key={s}>
          <Fade x={1230 + i * 108} y={282} center start={at(scene, 1, 0.2 + i * 0.1)}>
            <Tex tex={`${s}`} size={56} />
          </Fade>
          <Fade x={1230 + i * 108} y={352} center start={at(scene, 1, 0.3 + i * 0.1)}>
            <Tex tex={`${s % 3}`} size={60} color={s % 3 === 0 ? GREEN : C.ink} />
          </Fade>
        </div>
      ))}
      <Fade x={900} y={445} start={at(scene, 2, 0.4)}>
        <span style={{ fontSize: 46, fontWeight: 800, color: GREEN }}>
          leaves 0 only for multiples of <Tex tex="3" size={52} /> (<Tex tex="3^2,\ 6^2" size={52} />)
        </span>
      </Fade>
      <Fade x={900} y={525} start={at(scene, 1, 0.85)}>
        <span style={{ fontSize: 50, fontWeight: 800, color: C.amber }}>only 0 or 1, never 2</span>
      </Fade>
      <Fade x={900} y={600} start={at(scene, 3, 0.1)}>
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>leftovers add up:</span>
      </Fade>
      {[
        { t: r`0+0=0`, ok: true },
        { t: r`0+1=1`, ok: false },
        { t: r`1+1=2`, ok: false },
      ].map((it, i) => (
        <Fade key={i} x={860 + i * 330} y={675} start={at(scene, 3, 0.25 + i * 0.22)}>
          <Tex tex={it.t} size={48} />
          <span style={{ marginLeft: 10, fontSize: 52, fontWeight: 900, color: it.ok ? GREEN : C.red }}>{it.ok ? '✓' : '✗'}</span>
        </Fade>
      ))}
      <Fade x={900} y={775} start={at(scene, 4, 0.1)}>
        <span style={{ fontSize: 50, fontWeight: 800 }}>
          <Tex tex="a,\,b" size={56} /> are multiples of <Tex tex="3" size={56} />: divide by <Tex tex="3" size={56} />
        </span>
      </Fade>
    </>
  );
};

// ---------- hyp-twos ----------
const HypTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out1 = at(scene, 4, 0.0);
  const R: Pt = [1250, 620];
  const up = 200;
  const right = 380;
  const lbl = hypLbl(R, up, right, 52);
  const p1 = ease(f, at(scene, 2, 0.45), 10);
  const p2 = ease(f, at(scene, 3, 0.4), 10);
  const hide1 = 1 - ease(f, out1, 10);
  const R3: Pt = [1250, 760];
  const k = 40 + 20 * ease(f, at(scene, 5, 0.05), 30);
  const tr = ease(f, at(scene, 5, 0.35), 10); // 3,4,5 -> 36,48,60
  const rows = [
    { t: r`25-1=24`, ok: false },
    { t: r`25-4=21`, ok: false },
    { t: r`25-9=16=4^2`, ok: true },
    { t: r`25-16=9=3^2`, ok: true },
  ];
  return (
    <>
      <Stage>
        <g opacity={hide1}>
          <RT R={R} up={up} right={right} o={ease(f, 0, 14)} cols={{ hyp: VIO }} />
          <Lbl p={[R[0] - 50, R[1] - up / 2]} text="a" size={60} />
          <Lbl p={[R[0] + right / 2, R[1] + 52]} text="b" size={60} />
          <Lbl p={lbl} text="20" color={GREEN} size={60} o={1 - p1} />
          <Lbl p={lbl} text="10" color={GREEN} size={60} o={p1 * (1 - p2)} />
          <Lbl p={lbl} text="5" color={GREEN} size={60} o={p2} />
        </g>
        <RT R={R3} up={3 * k} right={4 * k} o={ease(f, at(scene, 4, 0.55), 14)} cols={{ v: GREEN, h: GREEN, hyp: VIO }} />
        <Lbl p={[R3[0] - 56, R3[1] - 1.5 * k]} text="3" color={GREEN} size={56} o={ease(f, at(scene, 4, 0.7), 8) * (1 - tr)} />
        <Lbl p={[R3[0] + 2 * k, R3[1] + 50]} text="4" color={GREEN} size={56} o={ease(f, at(scene, 4, 0.7), 8) * (1 - tr)} />
        <Lbl p={hypLbl(R3, 3 * k, 4 * k, 46)} text="5" color={VIO} size={56} o={ease(f, at(scene, 4, 0.7), 8) * (1 - tr)} />
        <Lbl p={[R3[0] - 62, R3[1] - 1.5 * k]} text="36" color={GREEN} size={56} o={tr} />
        <Lbl p={[R3[0] + 2 * k, R3[1] + 50]} text="48" color={GREEN} size={56} o={tr} />
        <Lbl p={hypLbl(R3, 3 * k, 4 * k, 52)} text="60" color={VIO} size={56} o={tr} />
      </Stage>
      <div style={{ opacity: hide1 }}>
        <Fade x={80} y={170} start={at(scene, 0, 0.1)}>
          <Tex tex={r`(2k+1)^2=4k^2+4k+1`} size={60} />
        </Fade>
        <Fade x={80} y={265} start={at(scene, 0, 0.55)}>
          <Tex tex={r`9=8+1\quad 25=24+1\quad 49=48+1`} size={52} />
        </Fade>
        <Fade x={80} y={380} start={at(scene, 1, 0.1)}>
          <Tex tex={r`\text{odd}^2+\text{odd}^2=4m+2`} size={56} />
          <span style={{ marginLeft: 20, fontSize: 56, fontWeight: 900, color: C.red }}>✗</span>
        </Fade>
        <Fade x={80} y={470} start={at(scene, 1, 0.55)}>
          <Tex tex={r`\text{odd}^2+\text{even}^2=\text{odd}`} size={56} />
          <span style={{ marginLeft: 20, fontSize: 56, fontWeight: 900, color: C.red }}>✗</span>
        </Fade>
        <Fade x={80} y={600} start={at(scene, 2, 0.1)}>
          <Tex tex={r`20^2=400=4\cdot 100`} size={56} />
        </Fade>
        <Fade x={80} y={690} start={at(scene, 3, 0.1)}>
          <Tex tex={r`10^2=100=4\cdot 25`} size={56} />
        </Fade>
      </div>
      {rows.map((it, i) => (
        <Fade key={i} x={80} y={170 + i * 100} start={at(scene, 4, 0.05 + i * 0.2)}>
          <Tex tex={it.t} size={62} />
          <span style={{ marginLeft: 20, fontSize: 56, fontWeight: 900, color: it.ok ? GREEN : C.red }}>{it.ok ? '✓' : '✗'}</span>
        </Fade>
      ))}
      <Fade x={80} y={600} start={at(scene, 5, 0.1)}>
        <Tex tex={r`(3,4,5)\times 12=(36,48,60)`} size={56} />
      </Fade>
      <Fade x={1370} y={440} center start={at(scene, 5, 0.8)}>
        <Tag color={GREEN} size={54}>exactly 1</Tag>
      </Fade>
    </>
  );
};

// ---------- answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 0, 1) - 8;
  return (
    <>
      <Fade x={960} y={170} center start={at(scene, 0, 0.05)} style={{ display: 'flex', gap: 60, alignItems: 'flex-start' }}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex="13" size={140} />
          <div style={{ fontSize: 44, fontWeight: 800, color: GREEN }}>60 is a leg</div>
        </div>
        <Tex tex="+" size={140} />
        <div style={{ textAlign: 'center' }}>
          <Tex tex="1" size={140} />
          <div style={{ fontSize: 44, fontWeight: 800, color: VIO }}>60 is the hypotenuse</div>
        </div>
      </Fade>
      <Fade x={960} y={460} center start={at(scene, 0, 0.5)}>
        <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>13 + 1 = </span>
        <Tex tex="14" size={130} />
      </Fade>
      <Choices5 x={260} y={640} start={() => 0} hl={0} hlStart={end} />
      <Answer x={1680} y={560} value="A" start={end} chime={CHIME} />
      <Confetti x={1680} y={560} start={end} seed={7} />
      {f < 0 && null}
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bases = [2, 3, 5];
  const colors = [VIO, GREEN, C.amber];
  const fade45 = 1 - ease(f, at(scene, 4, 0.0), 10);
  const slots = range(14).map((i): Pt => [330 + (i % 7) * 210, i < 7 ? 310 : 430]);
  return (
    <>
      <Fade x={960} y={160} center start={at(scene, 0, 0.45)} out={at(scene, 1, 0.1)}>
        <Tex tex={r`u\cdot v=900`} size={84} />
      </Fade>
      <Fade x={960} y={160} center start={at(scene, 1, 0.3)}>
        <Tex tex={r`900=2^2\cdot 3^2\cdot 5^2`} size={84} />
      </Fade>
      <div style={{ opacity: fade45 }}>
        {bases.map((b, ci) =>
          range(3).map((e) => (
            <Fade key={`${ci}-${e}`} x={420 + ci * 540} y={300 + e * 100} center start={at(scene, 2, 0.3 + ci * 0.15 + e * 0.05)}>
              <div style={{ background: C.card, border: `4px solid ${colors[ci]}`, borderRadius: 18, padding: '4px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                <Tex tex={`${b}^${e}`} size={60} color={colors[ci]} />
              </div>
            </Fade>
          )),
        )}
        <Fade x={960} y={640} center start={at(scene, 3, 0.2)}>
          <Tex tex={r`3\times 3\times 3=27`} size={88} />
        </Fade>
      </div>
      {slots.map((p, i) => {
        const single = i === 13;
        const s0 = at(scene, 4, 0.05 + (i / 14) * 0.6);
        const pp = ease(f, s0, 8);
        return (
          <div key={i}>
            <Stage>
              {single ? (
                <circle cx={p[0]} cy={p[1]} r={20 * pp} fill={C.red} />
              ) : (
                <>
                  <line x1={p[0] - 38} y1={p[1]} x2={p[0] + 38} y2={p[1]} stroke={C.line} strokeWidth={8} opacity={pp} />
                  <circle cx={p[0] - 38} cy={p[1]} r={20 * pp} fill={GREEN} />
                  <circle cx={p[0] + 38} cy={p[1]} r={20 * pp} fill={VIO} />
                </>
              )}
            </Stage>
            {single && (
              <Fade x={p[0]} y={p[1] + 34} center start={s0}>
                <Tex tex="30" size={52} color={C.red} />
              </Fade>
            )}
          </div>
        );
      })}
      <Fade x={140} y={560} start={at(scene, 4, 0.7)}>
        <Tex tex={r`\dfrac{27-1}{2}=13`} size={80} />
      </Fade>
      <Fade x={1080} y={620} start={at(scene, 5, 0.55)}>
        <Tag color={VIO} size={52}>too many to list? count!</Tag>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ x: number; y: number; w: number; letter: string; tex: string; start: number; grey?: boolean; color?: string }> = ({ x, y, w, letter, tex, start, grey, color = C.red }) => (
  <Fade x={x} y={y} start={start}>
    <div style={{ width: w, background: grey ? '#eef0f5' : '#fff1f1', border: `5px solid ${grey ? C.muted : color}`, borderRadius: 24, padding: '14px 26px', display: 'flex', alignItems: 'center', gap: 22, boxSizing: 'border-box' }}>
      <span style={{ flex: 'none', width: 62, height: 62, borderRadius: '50%', background: grey ? C.muted : color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
      <Tex tex={tex} size={56} />
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => (
  <>
    <Trap x={40} y={170} w={600} letter="C" tex={r`13\times 2=26`} start={at(scene, 0, 0.45)} />
    <Fade x={40} y={330} start={at(scene, 1, 0.1)}>
      <div style={{ width: 600, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <Tex tex={r`1\cdot 900`} size={52} />
        <span style={{ margin: '0 14px', fontSize: 48, fontWeight: 900, color: C.amber }}>=</span>
        <Tex tex={r`900\cdot 1`} size={52} />
        <div style={{ fontSize: 46, fontWeight: 800, color: C.amber, marginTop: 4 }}>same triangle, twice</div>
      </div>
    </Fade>
    <Trap x={670} y={170} w={560} letter="D" tex={r`26+1=27`} start={at(scene, 2, 0.25)} />
    <Trap x={670} y={300} w={560} letter="E" tex={r`26+2=28`} start={at(scene, 2, 0.6)} />
    <Trap x={1260} y={170} w={630} letter="B" tex={r`13+1+\cancel{1}=15`} start={at(scene, 3, 0.1)} />
    <Fade x={1260} y={300} start={at(scene, 3, 0.55)}>
      <div style={{ width: 630, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <Tex tex={r`30\cdot 30`} size={52} />
        <span style={{ margin: '0 14px', fontSize: 48, fontWeight: 900 }}>⇒</span>
        <Tex tex={r`b=0`} size={56} color={C.red} />
        <div style={{ fontSize: 46, fontWeight: 800, color: C.red, marginTop: 4 }}>no triangle</div>
      </div>
    </Fade>
    <Trap x={60} y={640} w={1800} letter="?" tex={r`13`} start={at(scene, 4, 0.35)} grey />
    <Fade x={330} y={662} start={at(scene, 4, 0.45)}>
      <span style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>forgot the hypotenuse case (and it is not even a choice)</span>
    </Fade>
  </>
);

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Fade x={960} y={300} center start={at(scene, 0, 0.1)}>
    <Card x={-640} y={0} w={1280} style={{ position: 'relative', left: 0, top: 0, textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1.3, padding: '50px 40px' }}>
      Side of length <Tex tex="30" size={84} color={VIO} />:
      <br />
      how many right triangles?
    </Card>
  </Fade>
);

// ---------- variant-sol ----------
const VPAIRS: [number, number, number, number][] = [[1, 225, 224, 226], [3, 75, 72, 78], [5, 45, 40, 50], [9, 25, 16, 34]];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = ease(f, at(scene, 2, 0.7), 10);
  return (
    <>
      <Fade x={80} y={160} start={at(scene, 0, 0.1)}>
        <Tex tex={r`c^2-b^2=900`} size={60} />
      </Fade>
      <Fade x={80} y={235} start={at(scene, 1, 0.1)}>
        <Tex tex={r`(2u)(2v)=900\ \Rightarrow\ 4uv=900`} size={54} />
      </Fade>
      <Fade x={80} y={310} start={at(scene, 1, 0.65)}>
        <Tex tex={r`uv=225`} size={60} color={GREEN} />
      </Fade>
      <Fade x={80} y={390} start={at(scene, 2, 0.05)}>
        <Tex tex={r`225=3^2\cdot 5^2`} size={58} />
        <span style={{ marginLeft: 22 }}>
          <Tag color={VIO} size={44}>9 divisors</Tag>
        </span>
      </Fade>
      {VPAIRS.map(([u, v, b, c], i) => (
        <Fade key={i} x={80} y={465 + i * 68} start={at(scene, 2, 0.65 + i * 0.08)}>
          <Tex tex={r`${u}\cdot ${v}\ \to\ ${i === 3 ? `${b},30,${c}` : `30,${b},${c}`}`} size={52} />
        </Fade>
      ))}
      <Fade x={80} y={750} start={at(scene, 2, 0.55)}>
        <div style={{ position: 'relative', opacity: 0.85 }}>
          <Tex tex={r`15\cdot 15`} size={54} color={C.muted} />
          <div style={{ position: 'absolute', left: -8, width: 230, top: '52%', height: 8, background: C.red, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${st})` }} />
        </div>
      </Fade>
      <Fade x={1060} y={170} start={at(scene, 3, 0.2)}>
        <Tex tex={r`30\xrightarrow{\div 3}10\xrightarrow{\div 2}5`} size={64} />
      </Fade>
      <Fade x={1060} y={400} start={at(scene, 4, 0.1)}>
        <Tex tex={r`18,\ 24,\ 30`} size={72} />
      </Fade>
      <Fade x={1060} y={560} start={at(scene, 4, 0.55)}>
        <Tex tex={r`\color{#21c45d}{4+1=5}`} size={110} />
      </Fade>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <Fade x={960} y={190} center start={at(scene, 0, 0.1)}>
        <Card x={0} y={0} w={1500} style={{ position: 'relative', textAlign: 'center', padding: '34px 40px' }}>
          <Tex tex={r`\text{leg}^2=(c-b)(c+b)`} size={84} />
          <div style={{ fontSize: 52, fontWeight: 800, color: GREEN, marginTop: 10 }}>both even, or both odd</div>
        </Card>
      </Fade>
      <Fade x={960} y={560} center start={at(scene, 1, 0.1)}>
        <Card x={0} y={0} w={1100} style={{ position: 'relative', textAlign: 'center', padding: '26px 40px' }}>
          <span style={{ fontSize: 66, fontWeight: 900, color: VIO }}>
            + <span style={{ color: C.ink }}>the hypotenuse case</span>
          </span>
        </Card>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    5,
    <>
      How many right triangles with whole-number sides have a side of <span style={{ whiteSpace: 'nowrap' }}>length <Tex tex="60" size={60} />?</span>
    </>,
    true,
  ),
  'leg-setup': LegSetup,
  'leg-parity': LegParity,
  'leg-list': LegList,
  'leg-check': LegCheck,
  'hyp-threes': HypThree,
  'hyp-twos': HypTwo,
  answer: AnswerScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(
    5,
    <>
      How many right triangles with whole-number sides have a side of <span style={{ whiteSpace: 'nowrap' }}>length <Tex tex="30" size={60} color={VIO} />?</span>
    </>,
    false,
  ),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a fan of four to-scale triangles sharing the leg 60. No answer.
export const Thumb: React.FC = () => {
  const R: Pt = [300, 600];
  const T: Pt = [300, 300];
  const feet = [700, 525, 425, 355];
  const cols = [VIO, GREEN, VIO, GREEN];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span style={{ color: VIO }}>Exist?</span>]}>
      <svg viewBox="110 230 700 470" style={{ width: '100%', height: '100%' }}>
        {feet.map((x, i) => (
          <polygon key={`f${i}`} points={`${R} ${T} ${x},600`} fill={i % 2 ? C.primarySoft : C.violetSoft} />
        ))}
        <line x1={R[0]} y1={R[1]} x2={720} y2={600} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        {feet.map((x, i) => (
          <line key={i} x1={T[0]} y1={T[1]} x2={x} y2={600} stroke={cols[i]} strokeWidth={10} strokeLinecap="round" />
        ))}
        <line x1={R[0]} y1={R[1]} x2={T[0]} y2={T[1]} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <path d="M 300 570 L 330 570 L 330 600" fill="none" stroke={C.ink} strokeWidth={5} />
        <text x={200} y={450} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10}>
          60
        </text>
        <text x={560} y={660} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void Pill;
