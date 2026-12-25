import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leg-24-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const r = String.raw;
const GREEN = C.primary;
const VIO = C.violet;
const CH = ['3', '4', '5', '7', '8'];


type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws if not found. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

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

const FadeIn: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 10) }}>{children}</div>;
};

const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: [number, number, number, string][] }> = ({ x, y, start, lit = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const hit = lit.find(([k, a, b]) => k === i && f >= a && f < b);
        const on = hit ? ease(f, hit[1], 8) : 0;
        const col = hit && on > 0.5 ? hit[3] : null;
        const base = fadeUp(f, start(i), 10);
        return (
          <div key={c} style={{ ...base, background: col ?? C.card, color: col ? '#fff' : C.ink, borderRadius: 18, padding: '12px 30px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${base.transform} scale(${1 + on * 0.1})` }}>
            <span style={{ color: col ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {col === C.green && <span style={{ marginLeft: 14 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Generic triangle: legs 24 (or n) and b, drawn 2 : 3 so it matches no solution (off-scale on purpose). */
const Generic: React.FC<{ R: Pt; k: number; n?: string; o?: number; bo?: number; cLabel?: boolean; cols?: Cols; size?: number }> = ({ R, k, n = '24', o = 1, bo = 1, cLabel, cols = { v: GREEN, hyp: VIO }, size = 60 }) => {
  const up = 240 * k;
  const right = 360 * k;
  return (
    <>
      <RT R={R} up={up} right={right} o={o} cols={cols} />
      <Lbl p={[R[0] - 54, R[1] - up / 2]} text={n} color={GREEN} size={size} o={o} />
      <Lbl p={[R[0] + right / 2, R[1] + 46]} text="b" size={size} o={o * bo} />
      {cLabel && <Lbl p={hypLbl(R, up, right, 52)} text="c" color={VIO} size={size} o={o * bo} />}
    </>
  );
};

// ---------- intro ----------
const SL = { R: [240, 620] as Pt, up: 240, right: 1430 }; // 24-143-145 at 10 px per unit

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { R, up, right } = SL;
  return (
    <>
      <Stage>
        <RT R={R} up={up} right={right} o={ease(f, 0, 14)} cols={{ v: GREEN, hyp: VIO }} />
        <Lbl p={[R[0] - 62, R[1] - up / 2]} text="24" color={GREEN} size={68} o={ease(f, wf(scene, 0, 'twenty-four'), 8)} />
        <Lbl p={[R[0] + right / 2, R[1] + 60]} text="143" size={68} o={ease(f, wf(scene, 0, 'one'), 8)} />
        <Lbl p={hypLbl(R, up, right, 62)} text="145" color={VIO} size={68} o={ease(f, wf(scene, 0, 'one', 1), 8)} />
      </Stage>
      <Fade x={960} y={190} center start={wf(scene, 0, 'real')}>
        <span style={{ fontSize: 96, fontWeight: 900 }}>
          A <span style={{ color: VIO }}>real</span> right triangle!
        </span>
      </Fade>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { up, right } = SL;
  const s = 0.55;
  const R2: Pt = [560, 750];
  return (
    <>
      <Card x={100} y={150} w={1720} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.5, padding: '30px 44px', ...fadeUp(f, 0) }}>
        How many different right triangles with <Mark on={wf(scene, 1, 'whole-number')}>whole-number side lengths</Mark> have <Mark on={wf(scene, 1, 'leg')}>a leg of length <Tex tex="24" size={60} /></Mark>?
      </Card>
      <Choices5 x={110} y={440} start={(i) => i * 2} />
      <Stage>
        <RT R={R2} up={up * s} right={right * s} o={ease(f, 8, 14)} cols={{ v: GREEN, hyp: VIO }} w={7} mark={14} />
        <Lbl p={[R2[0] - 54, R2[1] - (up * s) / 2]} text="24" color={GREEN} size={56} o={ease(f, 12, 10)} />
        <Lbl p={[R2[0] + (right * s) / 2, R2[1] + 40]} text="143" size={48} o={ease(f, 12, 10)} />
        <Lbl p={hypLbl(R2, up * s, right * s, 44)} text="145" color={VIO} size={48} o={ease(f, 12, 10)} />
      </Stage>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R: Pt = [700, 660];
  const k = 1.4;
  const up = 240 * k;
  const right = 360 * k;
  const glow = ease(f, wf(scene, 0, 'legs'), 12);
  const never = wf(scene, 0, 'never');
  const grey = ease(f, never, 10);
  const flip = wf(scene, 1, 'flipped');
  const fp = ease(f, flip, 32);
  const sx = -1 + 2 * fp;
  const cx = R[0] + right / 2;
  return (
    <>
      <Stage>
        <g opacity={glow * 0.3}>
          <line x1={R[0]} y1={R[1]} x2={R[0]} y2={R[1] - up} stroke={GREEN} strokeWidth={26} strokeLinecap="round" />
          <line x1={R[0]} y1={R[1]} x2={R[0] + right} y2={R[1]} stroke={GREEN} strokeWidth={26} strokeLinecap="round" />
        </g>
        <Generic R={R} k={k} cols={{ v: glow > 0.5 ? GREEN : C.ink, h: glow > 0.5 ? GREEN : C.ink, hyp: grey > 0.5 ? '#b9bfcd' : C.ink }} />
        {f >= flip && (
          <g transform={`translate(${cx + (1 - fp) * 520},0) scale(${sx},1) translate(${-cx},0)`} opacity={0.85 - 0.25 * fp}>
            <RT R={R} up={up} right={right} cols={{ v: C.amber, h: C.amber, hyp: C.amber }} fill="rgba(245,159,10,0.14)" />
          </g>
        )}
      </Stage>
      <Fade x={320} y={420} center start={wf(scene, 0, 'legs')} out={flip}>
        <Tag color={GREEN} size={56}>2 legs</Tag>
      </Fade>
      <Fade x={1260} y={360} start={never} out={flip}>
        <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>longest side ≠ 24</span>
      </Fade>
      <Fade x={960} y={180} center start={wf(scene, 1, 'counts')}>
        <span style={{ fontSize: 84, fontWeight: 900, color: C.amber }}>= same triangle</span>
      </Fade>
    </>
  );
};

// ---------- pause cards ----------
const makePause = (seconds: number, n: string, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={170} w={1100} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 4) }}>
        How many different right triangles with whole-number sides have a leg of <span style={{ whiteSpace: 'nowrap' }}>length <Tex tex={n} size={60} />?</span>
      </Card>
      {showChoices && <Choices5 x={100} y={490} start={() => 6} />}
      <Stage>
        <Generic R={showChoices ? [420, 768] : [420, 750]} k={showChoices ? 0.62 : 1} n={n} />
      </Stage>
      <Countdown scene={scene} seconds={seconds} x={1530} y={470} tick={TICK} />
    </>
  );
};

/** KaTeX rows that fade in at their own frames. */
const Rows: React.FC<{ x: number; items: { y: number; tex: string; start: number; dim?: number; size?: number; color?: string }[] }> = ({ x, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => (
        <Fade key={i} x={x} y={it.y} start={it.start}>
          <div style={{ opacity: it.dim === undefined ? 1 : 1 - ease(f, it.dim, 10) * 0.6 }}>
            <Tex tex={it.tex} size={it.size ?? 64} color={it.color} />
          </div>
        </Fade>
      ))}
    </>
  );
};

// ---------- leg-setup ----------
const LegSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Generic R={[200, 640]} k={1.15} o={ease(f, 0, 16)} bo={ease(f, wf(scene, 0, 'b'), 8)} />
        <Lbl p={hypLbl([200, 640], 276, 414, 52)} text="c" color={VIO} size={60} o={ease(f, wf(scene, 0, 'c'), 8)} />
      </Stage>
      <Rows
        x={820}
        items={[
          { y: 180, tex: r`24^2+b^2=c^2`, start: wf(scene, 1, 'twenty-four') },
          { y: 310, tex: r`c^2-b^2=24^2`, start: wf(scene, 2, 'is'), dim: wf(scene, 3, 'trick') },
        ]}
      />
      <Fade x={1300} y={310} start={wf(scene, 2, 'five')}>
        <div style={{ opacity: 1 - ease(f, wf(scene, 3, 'trick'), 10) * 0.6 }}>
          <Tex tex="=576" size={64} />
        </div>
      </Fade>
      <Rows
        x={820}
        items={[
          { y: 450, tex: r`c^2-b^2=(c-b)(c+b)`, start: wf(scene, 3, 'equals'), dim: wf(scene, 4, 'so') },
          { y: 620, tex: r`\color{#0cc281}{(c-b)}\,\color{#7b61ff}{(c+b)}=576`, start: wf(scene, 4, 'is'), size: 80 },
        ]}
      />
    </>
  );
};

// ---------- leg-parity ----------
const Strike: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 9, background: C.red, borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${ease(f, start, 12)})` }} />
    </div>
  );
};

const LegParity: SceneComponent = ({ scene }) => (
  <>
    <Fade x={80} y={190} start={wf(scene, 0, 'minus')}>
      <Tex tex={r`(c+b)-(c-b)=2b`} size={64} />
    </Fade>
    <Fade x={840} y={195} start={wf(scene, 0, 'even')}>
      <Tag color={GREEN} size={50}>even</Tag>
    </Fade>
    <Fade x={80} y={330} start={wf(scene, 1, 'both')}>
      <Tag color={GREEN} size={52}>both even</Tag>
    </Fade>
    <Fade x={460} y={330} start={wf(scene, 1, 'both', 1)}>
      <Strike start={wf(scene, 1, 'so', 1)}>
        <Tag color={C.muted} size={52}>both odd</Tag>
      </Strike>
    </Fade>
    <Fade x={80} y={418} start={wf(scene, 1, 'product')}>
      <span style={{ fontSize: 52, fontWeight: 800 }}>
        <Tex tex="576" size={60} /> is even
      </span>
    </Fade>
    <Fade x={1060} y={200} start={wf(scene, 2, 'nine')}>
      <div style={{ width: 780, boxSizing: 'border-box', background: '#fff1f1', border: `5px solid ${C.red}`, borderRadius: 28, padding: '24px 36px' }}>
        <Tex tex={r`9\times 64=576`} size={64} />
        <div style={{ height: 24 }} />
        <FadeIn start={wf(scene, 2, 'thirty-six')}>
          <Tex tex={r`c=\dfrac{9+64}{2}=36.5`} size={58} color={C.red} />
          <span style={{ marginLeft: 22 }}>
            <Tag color={C.red} size={56}>✗</Tag>
          </span>
        </FadeIn>
      </div>
    </Fade>
    <Fade x={80} y={522} start={wf(scene, 3, 'two')}>
      <Tex tex={r`c-b=2u\qquad c+b=2v`} size={64} />
    </Fade>
    <Fade x={80} y={618} start={wf(scene, 4, 'five')}>
      <Tex tex={r`4uv=576`} size={68} />
    </Fade>
    <Fade x={476} y={618} start={wf(scene, 4, 'one')}>
      <Tex tex={r`\Rightarrow\ \color{#0cc281}{uv=144}`} size={68} />
    </Fade>
    <Fade x={80} y={714} start={wf(scene, 5, 'u')}>
      <Tex tex={r`u<v`} size={68} />
    </Fade>
  </>
);

// ---------- leg-list ----------
const PAIRS: [number, number][] = [[1, 144], [2, 72], [3, 48], [4, 36], [6, 24], [8, 18], [9, 16]];
const rowY = (k: number) => 245 + k * 68;

const PairRow: React.FC<{ u: number; v: number; y: number; start: number; color?: string; x?: number }> = ({ u, v, y, start, color = C.ink, x = 330 }) => (
  <>
    <Fade x={x} y={y} center start={start}>
      <Tex tex={`${u}`} size={60} color={color} />
    </Fade>
    <Fade x={x + 240} y={y} center start={start}>
      <Tex tex={`${v}`} size={60} color={color} />
    </Fade>
  </>
);

const TableHead: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Fade x={330} y={148} center start={start}>
      <Tex tex="u" size={64} color={GREEN} />
    </Fade>
    <Fade x={570} y={148} center start={start}>
      <Tex tex="v" size={64} color={VIO} />
    </Fade>
    <Fade x={240} y={235} start={start}>
      <div style={{ width: 420, height: 5, background: C.ink, borderRadius: 3, opacity: 0.35 }} />
    </Fade>
  </>
);

const LegList: SceneComponent = ({ scene }) => {
  const starts = [
    wf(scene, 1, 'one'),
    wf(scene, 1, 'two'),
    wf(scene, 1, 'three'),
    wf(scene, 1, 'four'),
    wf(scene, 2, 'six'),
    wf(scene, 2, 'eight'),
    wf(scene, 2, 'nine'),
  ];
  return (
    <>
      <TableHead start={wf(scene, 0, 'list')} />
      <Fade x={1150} y={220} start={wf(scene, 0, 'one')}>
        <Tex tex={r`u\cdot v=144`} size={84} />
      </Fade>
      <Fade x={1150} y={360} start={wf(scene, 0, 'smaller')}>
        <Tex tex={r`u<v`} size={72} />
      </Fade>
      {PAIRS.map(([u, v], k) => (
        <PairRow key={u} u={u} v={v} y={rowY(k)} start={starts[k]} />
      ))}
      <Fade x={270} y={rowY(7)} start={wf(scene, 3, 'twelve')}>
        <Strike start={wf(scene, 3, "doesn't")}>
          <div style={{ display: 'flex', width: 360, justifyContent: 'space-between', padding: '0 25px', boxSizing: 'border-box' }}>
            <Tex tex="12" size={60} color={C.muted} />
            <Tex tex="12" size={60} color={C.muted} />
          </div>
        </Strike>
      </Fade>
      <Fade x={720} y={rowY(7)} start={wf(scene, 3, 'zero')}>
        <Tex tex={r`b=0`} size={64} color={C.red} />
      </Fade>
    </>
  );
};

// ---------- leg-check ----------
const LegCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A: Pt = [180, 720]; // 24-143-145 at 4 px per unit
  const B: Pt = [1440, 800]; // 10-24-26 at 10 px per unit: leg 24 vertical, leg 10 across
  const t1 = wf(scene, 1, 'give');
  const t2 = wf(scene, 2, 'triangle');
  return (
    <>
      <Fade x={620} y={160} center start={wf(scene, 0, 'u')}>
        <Tex tex={r`c=u+v`} size={72} color={VIO} />
      </Fade>
      <Fade x={1300} y={160} center start={wf(scene, 0, 'v')}>
        <Tex tex={r`b=v-u`} size={72} color={GREEN} />
      </Fade>
      <Rows
        x={120}
        items={[
          { y: 270, tex: r`u=1,\ \ v=144`, start: wf(scene, 1, 'one'), size: 60 },
          { y: 360, tex: r`b=144-1=143`, start: wf(scene, 1, 'forty-three'), size: 60 },
          { y: 445, tex: r`c=144+1=145`, start: wf(scene, 1, 'forty-five'), size: 60 },
        ]}
      />
      <Rows
        x={1140}
        items={[
          { y: 270, tex: r`u=8,\ \ v=18`, start: wf(scene, 2, 'eight'), size: 60 },
          { y: 360, tex: r`b=18-8=10`, start: wf(scene, 2, 'ten'), size: 60 },
          { y: 445, tex: r`c=18+8=26`, start: wf(scene, 2, 'twenty-six'), size: 60 },
        ]}
      />
      <Stage>
        <RT R={A} up={96} right={572} o={ease(f, t1, 14)} cols={{ v: GREEN, hyp: VIO }} mark={16} />
        <Lbl p={[A[0] - 56, A[1] - 48]} text="24" color={GREEN} size={56} o={ease(f, t1, 8)} />
        <Lbl p={[A[0] + 286, A[1] + 44]} text="143" size={56} o={ease(f, wf(scene, 1, 'forty-three'), 8)} />
        <Lbl p={hypLbl(A, 96, 572, 46)} text="145" color={VIO} size={56} o={ease(f, wf(scene, 1, 'forty-five'), 8)} />
        <RT R={B} up={240} right={100} o={ease(f, t2, 14)} cols={{ v: GREEN, hyp: VIO }} mark={16} />
        <Lbl p={[B[0] - 56, B[1] - 120]} text="24" color={GREEN} size={56} o={ease(f, wf(scene, 2, 'twenty-four'), 8)} />
        <Lbl p={[B[0] + 50, B[1] + 42]} text="10" size={56} o={ease(f, wf(scene, 2, 'ten'), 8)} />
        <Lbl p={[B[0] + 118, B[1] - 130]} text="26" color={VIO} size={56} o={ease(f, wf(scene, 2, 'twenty-six'), 8)} />
      </Stage>
      <Fade x={820} y={640} start={wf(scene, 1, 'first')}>
        <Tag color={GREEN} size={50}>first triangle!</Tag>
      </Fade>
    </>
  );
};

// ---------- answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const from = wf(scene, 0, 'count');
  const step = (wf(scene, 0, 'list') + 8 - from) / 6;
  const end = lineEnd(scene, 1);
  return (
    <>
      <TableHead start={0} />
      {PAIRS.map(([u, v], k) => (
        <PairRow key={u} u={u} v={v} y={rowY(k)} start={0} />
      ))}
      {PAIRS.map(([u], k) => (
        <Fade key={u} x={690} y={rowY(k) + 4} start={Math.round(from + k * step)}>
          <span style={{ fontSize: 56, fontWeight: 900, color: GREEN, lineHeight: 1.1 }}>✓</span>
        </Fade>
      ))}
      <Fade x={1300} y={260} center start={wf(scene, 1, 'seven')}>
        <div style={{ textAlign: 'center', fontWeight: 900, color: GREEN }}>
          <div style={{ fontSize: 220, lineHeight: 1.05 }}>7</div>
          <div style={{ fontSize: 96 }}>triangles!</div>
        </div>
      </Fade>
      <Choices5 x={850} y={700} start={() => 0} lit={[[3, wf(scene, 2, 'd'), 1e9, C.green]]} />
      <Chime start={end} />
      <Confetti x={1300} y={420} start={end} seed={7} />
    </>
  );
};

// ---------- sol2 ----------
const Pick: React.FC<{ x: number; base: number; n: number; color: string; start: number; ways: number }> = ({ x, base, n, color, start, ways }) => (
  <>
    <Fade x={x} y={290} center start={start}>
      <span style={{ fontSize: 52, fontWeight: 800, color }}>how many {base}s?</span>
    </Fade>
    <Fade x={x} y={380} center start={start} style={{ display: 'flex', gap: 18 }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ width: 96, height: 96, borderRadius: 20, border: `5px solid ${color}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>{i}</div>
      ))}
    </Fade>
    <Fade x={x} y={505} center start={ways}>
      <Tag color={color} size={52}>{n} ways</Tag>
    </Fade>
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = scene.lines[4].from;
  const cols = 1 - ease(f, out, 10);
  const lone = wf(scene, 4, 'twelve');
  const others = wf(scene, 4, 'other');
  const DOTS: [number, number][] = [[1, 144], [2, 72], [3, 48], [4, 36], [6, 24], [8, 18], [9, 16]];
  const dx = (i: number) => 170 + i * 215;
  const dot = (x: number, y: number, t: number, color: string, start: number) => {
    const p = ease(f, start, 8);
    return (
      <g key={t} opacity={p}>
        <circle cx={x} cy={y} r={58} fill="#fff" stroke={color} strokeWidth={8} />
        <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="middle" dominantBaseline="central">{t}</text>
      </g>
    );
  };
  return (
    <>
      <Fade x={960} y={160} center start={wf(scene, 0, 'factor')} out={wf(scene, 1, 'one')}>
        <Tex tex={r`u\cdot v=144`} size={84} />
      </Fade>
      <Fade x={460} y={170} start={wf(scene, 1, 'sixteen')} out={out}>
        <Tex tex={r`144=16\times 9`} size={72} />
      </Fade>
      <Fade x={975} y={170} start={wf(scene, 1, 'twos')} out={out}>
        <Tex tex={r`=2\cdot2\cdot2\cdot2\cdot3\cdot3`} size={72} />
      </Fade>
      <div style={{ opacity: cols }}>
        <Pick x={560} base={2} n={5} color={VIO} start={wf(scene, 2, 'picks')} ways={wf(scene, 2, 'five')} />
        <Pick x={1400} base={3} n={3} color={GREEN} start={wf(scene, 2, 'from', 1)} ways={wf(scene, 2, 'three')} />
        <Fade x={960} y={660} center start={wf(scene, 3, 'five')}>
          <Tex tex={r`5\times 3=`} size={96} />
        </Fade>
        <Fade x={1180} y={660} start={wf(scene, 3, 'fifteen')}>
          <Tex tex={r`15`} size={96} color={VIO} />
        </Fade>
      </div>
      {f >= out && (
        <>
          <Stage>
            {DOTS.map(([a, b], i) => (
              <g key={a}>
                <line x1={dx(i)} y1={300} x2={dx(i)} y2={480} stroke={C.line} strokeWidth={12} opacity={ease(f, others + i * 4, 8)} />
                {dot(dx(i), 300, a, GREEN, out)}
                {dot(dx(i), 480, b, VIO, out)}
              </g>
            ))}
            {dot(dx(7) + 40, 390, 12, C.red, out)}
          </Stage>
          <Fade x={dx(7) + 40} y={470} center start={lone}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.red }}>alone</span>
          </Fade>
          <Fade x={960} y={160} center start={out + 6}>
            <span style={{ fontSize: 60, fontWeight: 900 }}>15 divisors</span>
          </Fade>
        </>
      )}
      <Fade x={760} y={600} center start={wf(scene, 4, 'fourteen')}>
        <Tex tex={r`\dfrac{15-1}{2}`} size={80} />
      </Fade>
      <Fade x={915} y={645} start={wf(scene, 4, 'seven')}>
        <Tex tex={r`=7`} size={80} color={GREEN} />
      </Fade>
      <Fade x={1180} y={640} start={wf(scene, 5, 'too')}>
        <Tag color={VIO} size={52}>too many to list? count!</Tag>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const RedCard: React.FC<{ y?: number; h?: number; color?: string; bg?: string; children?: React.ReactNode }> = ({ y = 280, h = 550, color = C.red, bg = '#fff1f1', children }) => (
  <div style={{ position: 'absolute', left: 80, top: y, width: 1760, height: h, boxSizing: 'border-box', background: bg, border: `5px solid ${color}`, borderRadius: 28 }}>{children}</div>
);

/** Bars of the other leg b against the leg 24, 8 px per unit. */
const Bars: React.FC<{ values: number[]; start: number }> = ({ values, start }) => (
  <>
    {[24, ...values].map((v, i) => (
      <Fade key={v} x={160} y={425 + i * 76} start={start + i * 6}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ width: 210, fontSize: 52, fontWeight: 900, color: i === 0 ? GREEN : C.ink }}>{i === 0 ? '24' : `b = ${v}`}</span>
          <div style={{ width: v * 8, height: 34, borderRadius: 10, background: i === 0 ? GREEN : VIO }} />
        </div>
      </Fade>
    ))}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const cur = [0, 1, 2, 3, 4, 5].filter((i) => f >= L(i)).pop() ?? 0;
  const title = (t: React.ReactNode, start: number) => (
    <Fade x={960} y={310} center start={start} style={{ fontSize: 60, fontWeight: 900 }}>
      {t}
    </Fade>
  );
  const small = ease(f, wf(scene, 4, 'only'), 10);
  const copy = ease(f, wf(scene, 4, 'scaled'), 14);
  const A3: Pt = [500, 750];
  const B3: Pt = [1220, 750];
  return (
    <>
      <Choices5
        x={420}
        y={150}
        start={() => 0}
        lit={[
          [4, L(0), L(1), C.red],
          [1, L(1), L(2), C.red],
          [0, L(2), L(3), C.red],
          [3, wf(scene, 3, 'makes'), L(4), C.green],
          [2, L(4), 1e9, C.red],
        ]}
      />
      {cur === 0 && (
        <>
          <RedCard />
          {title('counting the pair 12 and 12', L(0) + 4)}
          <Fade x={960} y={460} center start={wf(scene, 0, 'pair')}>
            <Tex tex={r`u=v=12`} size={96} />
          </Fade>
          <Fade x={960} y={590} center start={wf(scene, 0, 'zero')}>
            <Tex tex={r`b=v-u=0`} size={96} color={C.red} />
          </Fade>
          <Fade x={960} y={725} center start={wf(scene, 0, 'zero') + 12} style={{ fontSize: 64, fontWeight: 900, color: C.red }}>
            no triangle
          </Fade>
        </>
      )}
      {cur === 1 && (
        <>
          <RedCard />
          {title(<Strike start={wf(scene, 1, 'shortest')}>24 must be the shortest side</Strike>, L(1) + 4)}
          <Bars values={[32, 45, 70, 143]} start={wf(scene, 1, 'four')} />
        </>
      )}
      {cur === 2 && (
        <>
          <RedCard />
          {title(<Strike start={wf(scene, 2, 'longer')}>24 must be the longer leg</Strike>, L(2) + 4)}
          <Bars values={[7, 10, 18]} start={wf(scene, 2, 'three')} />
        </>
      )}
      {cur === 3 && (
        <>
          <RedCard color={GREEN} bg={C.card} />
          {title('the other leg can be longer or shorter', wf(scene, 3, 'other'))}
          <Fade x={960} y={420} center start={wf(scene, 3, 'four')}>
            <Tex tex={r`4+3`} size={180} />
          </Fade>
          <Fade x={960} y={650} center start={wf(scene, 3, 'makes')}>
            <Tex tex={r`=7`} size={120} color={GREEN} />
          </Fade>
        </>
      )}
      {cur === 4 && (
        <>
          <RedCard />
          {title('only scaling up smaller triangles', L(4) + 4)}
          <Stage>
            <RT R={A3} up={90} right={120} o={small} cols={{ v: GREEN, hyp: VIO }} mark={14} />
            <Lbl p={[A3[0] - 44, A3[1] - 45]} text="3" color={GREEN} size={56} o={small} />
            <Lbl p={[A3[0] + 60, A3[1] + 40]} text="4" size={52} o={small} />
            <Lbl p={[A3[0] + 100, A3[1] - 80]} text="5" color={VIO} size={56} o={small} />
            <RT R={B3} up={240} right={320} o={copy} cols={{ v: GREEN, hyp: VIO }} />
            <Lbl p={[B3[0] - 56, B3[1] - 120]} text="24" color={GREEN} size={56} o={copy} />
            <Lbl p={[B3[0] + 160, B3[1] + 38]} text="32" size={52} o={copy} />
            <Lbl p={hypLbl(B3, 240, 320, 46)} text="40" color={VIO} size={56} o={copy} />
          </Stage>
          <Fade x={870} y={560} center start={wf(scene, 4, 'scaled')}>
            <Tex tex={r`\xrightarrow{\times 8}`} size={96} />
          </Fade>
          <Fade x={870} y={420} center start={wf(scene, 4, 'smaller')}>
            <Tag color={C.red} size={52}>scaled copies: 5</Tag>
          </Fade>
        </>
      )}
      {cur === 5 && (
        <>
          <RedCard />
          {title(<span>…misses <span style={{ color: C.red }}>2</span> more</span>, wf(scene, 5, 'two'))}
          <Stage>
            <RT R={[230, 740]} up={240} right={70} o={ease(f, wf(scene, 5, 'seven'), 10)} cols={{ v: GREEN, hyp: VIO }} mark={16} />
            <Lbl p={[174, 620]} text="24" color={GREEN} size={56} o={ease(f, wf(scene, 5, 'seven'), 8)} />
            <Lbl p={[265, 786]} text="7" size={56} o={ease(f, wf(scene, 5, 'seven'), 8)} />
            <Lbl p={[322, 600]} text="25" color={VIO} size={56} o={ease(f, wf(scene, 5, 'twenty-five'), 8)} />
            <RT R={[560, 740]} up={192} right={1144} o={ease(f, wf(scene, 5, 'and'), 12)} cols={{ v: GREEN, hyp: VIO }} />
            <Lbl p={[504, 644]} text="24" color={GREEN} size={56} o={ease(f, wf(scene, 5, 'and'), 8)} />
            <Lbl p={[1130, 786]} text="143" size={56} o={ease(f, wf(scene, 5, 'and'), 8)} />
            <Lbl p={hypLbl([560, 740], 192, 1144, 46)} text="145" color={VIO} size={56} o={ease(f, wf(scene, 5, 'and'), 8)} />
          </Stage>
          <Fade x={960} y={420} center start={wf(scene, 5, "aren't")}>
            <Tag color={GREEN} size={52}>not copies</Tag>
          </Fade>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={190} w={1600} style={{ textAlign: 'center', fontSize: 68, fontWeight: 900, lineHeight: 1.4, padding: '40px', ...fadeUp(f, wf(scene, 0, 'how') - 6) }}>
        How many different right triangles with whole-number sides have a leg of length <Tex tex="20" size={80} color={VIO} />?
      </Card>
      <Stage>
        <Generic R={[760, 750]} k={1} n="20" o={ease(f, wf(scene, 0, 'leg'), 12)} />
      </Stage>
    </>
  );
};

// ---------- variant-sol ----------
const VariantSol: SceneComponent = ({ scene }) => {
  const rows: [number, number, number, number, number][] = [
    [1, 100, 99, 101, wf(scene, 2, 'one')],
    [2, 50, 48, 52, wf(scene, 2, 'two')],
    [4, 25, 21, 29, wf(scene, 2, 'four')],
    [5, 20, 15, 25, wf(scene, 2, 'five')],
  ];
  const done = wf(scene, 4, 'four');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Rows
        x={80}
        items={[
          { y: 180, tex: r`20^2=400`, start: wf(scene, 0, 'is') },
          { y: 290, tex: r`(c-b)(c+b)=400`, start: wf(scene, 0, 'c') },
          { y: 420, tex: r`4uv=400`, start: wf(scene, 1, 'four', 1) },
          { y: 540, tex: r`\color{#0cc281}{uv=100}`, start: wf(scene, 1, 'one') },
        ]}
      />
      {rows.map(([u, v, b, c, start], i) => (
        <div key={u}>
          <Fade x={880} y={190 + i * 100} start={start}>
            <Tex tex={`${u}\\cdot ${v}`} size={64} />
          </Fade>
          <Fade x={1200} y={190 + i * 100} start={done + 4 + i * 5}>
            <Tex tex={u === 5 ? `\\to\\ ${b},\\,20,\\,${c}` : `\\to\\ 20,\\,${b},\\,${c}`} size={60} color={VIO} />
          </Fade>
        </div>
      ))}
      <Fade x={880} y={590} start={wf(scene, 3, 'ten')}>
        <Strike start={wf(scene, 3, 'leave')}>
          <Tex tex={r`10\cdot 10`} size={64} color={C.muted} />
        </Strike>
      </Fade>
      <Fade x={1200} y={590} start={wf(scene, 3, 'zero')}>
        <Tex tex={r`b=0`} size={64} color={C.red} />
      </Fade>
      <Fade x={960} y={710} center start={done}>
        <span style={{ fontSize: 100, fontWeight: 900, color: C.green }}>4 triangles!</span>
      </Fade>
      <Chime start={end} />
      <Confetti x={960} y={760} start={end} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fade x={960} y={230} center start={wf(scene, 0, 'split')} out={wf(scene, 1, 'happy') - 6}>
      <Card x={0} y={0} w={1500} style={{ position: 'relative', textAlign: 'center', padding: '40px' }}>
        <Tex tex={r`\text{leg}^2=(c-b)(c+b)`} size={96} />
        <FadeIn start={wf(scene, 0, 'both')}>
          <div style={{ fontSize: 60, fontWeight: 800, color: GREEN, marginTop: 14 }}>both even, or both odd</div>
        </FadeIn>
      </Card>
    </Fade>
    <SignOff start={wf(scene, 1, 'happy')} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, '24', true),
  'leg-setup': LegSetup,
  'leg-parity': LegParity,
  'leg-list': LegList,
  'leg-check': LegCheck,
  answer: AnswerScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, '20', false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one leg 24 shared by two triangles, to scale (12 px per unit). No count, no answer.
export const Thumb: React.FC = () => {
  const R: Pt = [240, 600];
  const T: Pt = [240, 312];
  const feet: [number, string][] = [[780, VIO], [456, GREEN]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count Them', <span style={{ color: C.red }}>All</span>]}>
      <svg viewBox="80 250 760 440" style={{ width: '100%', height: '100%' }}>
        {feet.map(([x, col]) => (
          <polygon key={x} points={`${R} ${T} ${x},600`} fill={col === VIO ? C.violetSoft : C.primarySoft} />
        ))}
        <line x1={R[0]} y1={R[1]} x2={800} y2={600} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        {feet.map(([x, col]) => (
          <line key={x} x1={T[0]} y1={T[1]} x2={x} y2={600} stroke={col} strokeWidth={11} strokeLinecap="round" />
        ))}
        <line x1={R[0]} y1={R[1]} x2={T[0]} y2={T[1]} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <path d="M 240 570 L 270 570 L 270 600" fill="none" stroke={C.ink} strokeWidth={5} />
        <text x={158} y={456} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">
          24
        </text>
        <text x={620} y={655} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={104} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};
