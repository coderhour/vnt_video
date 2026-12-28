import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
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

export const SLUG = '2026-12-28-leg-sixty-factor-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const r = String.raw;
const GREEN = C.primary;
const VIO = C.violet;
const CH = ['12', '13', '14', '22', '27'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (the chime goes here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

const Tag: React.FC<{ color: string; size?: number; children: React.ReactNode }> = ({ color, size = 52, children }) => (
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


/** A piece of a line that appears on its own frame (inline, space reserved). */
const Rv: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  return <span style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>{children}</span>;
};

/** One baseline of KaTeX parts, each appearing when its words are spoken. */
const EqParts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string }> = ({ x, y, parts, size = 60, center, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, transform: center ? 'translateX(-50%)' : undefined }}>
    {parts.map(([t, s], i) => (
      <Rv key={i} at={s}>
        <Tex tex={t} size={size} color={color} />
      </Rv>
    ))}
  </div>
);

/** A group of absolutely placed children that fades out at frame `out`. */
const Grp: React.FC<{ out?: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: out === undefined ? 1 : 1 - ease(f, out, 10) }}>{children}</div>;
};

const Strike: React.FC<{ on: number; color?: string }> = ({ on, color = C.red }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 9, background: color, borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${ease(f, on, 10)})` }} />;
};

const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlStart?: number }> = ({ x, y, start, hl = -1, hlStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = i === hl ? ease(f, hlStart, 8) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0.5 ? C.green : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + on * 0.12})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ y: number; n: string; size?: number }> = ({ y, n, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={100} y={y} w={1720} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.5, padding: '30px 44px', ...fadeUp(f, 0) }}>
      How many right triangles with whole-number side lengths have a leg of length <Tex tex={n} size={size + 4} />? <span style={{ color: C.muted }}>(Congruent triangles count once.)</span>
    </Card>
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
        <Lbl p={[R[0] - 62, R[1] - up / 2]} text="60" color={GREEN} size={60} o={ease(f, wf(scene, 0, 'sixty'), 10)} />
        <Lbl p={[R[0] + right / 2, R[1] + 56]} text="899" size={60} o={ease(f, wf(scene, 0, 'eight hundred'), 10)} />
        <Lbl p={hypLbl(R, up, right, 54)} text="901" color={VIO} size={60} o={ease(f, wf(scene, 0, 'nine hundred one'), 10)} />
      </Stage>
      <Fade x={960} y={190} center start={wf(scene, 0, 'real')}>
        <Tex tex={r`60^2+899^2=901^2`} size={84} />
      </Fade>
      <Fade x={960} y={310} center start={wf(scene, 0, 'triangle')} style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <span style={{ fontSize: 120, fontWeight: 900 }}>How many?</span>
        <Tag color={GREEN} size={70}>a leg of 60</Tag>
      </Fade>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { up, right } = SL;
  const s = 0.4;
  const R2: Pt = [200, 700];
  return (
    <>
      <Card x={100} y={150} w={1720} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.5, padding: '30px 44px', ...fadeUp(f, 0) }}>
        How many right triangles with <Mark on={wf(scene, 0, 'whole number')}>whole-number side lengths</Mark> have <Mark on={wf(scene, 0, 'leg of length')}>a leg of length <Tex tex="60" size={56} /></Mark>?{' '}
        <span style={{ color: C.muted }}>
          (<Mark on={wf(scene, 1, 'congruent')}>Congruent triangles count once</Mark>.)
        </span>
      </Card>
      <Choices5 x={110} y={430} start={(i) => i * 2} />
      <Stage>
        <RT R={R2} up={up * s} right={right * s} o={ease(f, 20, 20)} cols={{ v: GREEN, hyp: VIO }} w={6} mark={10} />
      </Stage>
      <Fade x={200 + (right * s) / 2} y={725} center start={25}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>
          <Tex tex="60,\ 899,\ 901" size={56} />
        </span>
      </Fade>
    </>
  );
};

// ---------- asked ----------
const GEN = { up: 240, right: 360 }; // generic triangle: 60 and an unknown b (not one of the 13)

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R: Pt = [300, 742];
  const { up, right } = GEN;
  const legs = ease(f, wf(scene, 0, 'legs'), 10) > 0.5;
  const longest = ease(f, wf(scene, 0, 'longest'), 10) > 0.5;
  const flipStart = wf(scene, 1, 'flipped');
  const fp = ease(f, flipStart, 40);
  const cx = R[0] + right / 2;
  return (
    <>
      <QCard y={130} n="60" />
      <Choices5 x={110} y={385} start={() => 0} />
      <Stage>
        <RT R={R} up={up} right={right} cols={{ v: legs ? GREEN : C.ink, h: legs ? GREEN : C.ink, hyp: longest ? C.muted : C.ink }} />
        <Lbl p={[R[0] - 56, R[1] - up / 2]} text="60" color={GREEN} size={60} o={ease(f, wf(scene, 0, 'sixty'), 8)} />
        <Lbl p={[R[0] + right / 2, R[1] + 54]} text="b" size={60} o={ease(f, wf(scene, 0, 'legs'), 8)} />
        {fp > 0 && (
          <g transform={`translate(${cx + (1 - fp) * 450},0) scale(${-1 + 2 * fp},1) translate(${-cx},0)`} opacity={0.75}>
            <RT R={R} up={up} right={right} cols={{ v: C.amber, h: C.amber, hyp: C.amber }} fill="rgba(245,159,10,0.12)" />
          </g>
        )}
      </Stage>
      <Fade x={1250} y={530} start={wf(scene, 0, 'legs')}>
        <Tag color={GREEN} size={52}>the two legs</Tag>
      </Fade>
      <Fade x={1250} y={635} start={wf(scene, 0, 'longest')}>
        <Tag color={C.muted} size={52}>longest side</Tag>
      </Fade>
      <Fade x={1250} y={735} start={wf(scene, 1, 'once')}>
        <span style={{ fontSize: 64, fontWeight: 900, color: C.amber }}>= same triangle</span>
      </Fade>
    </>
  );
};

// ---------- pause cards ----------
const makePause = (seconds: number, n: string, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const R: Pt = [1250, 800];
  return (
    <>
      <Card x={100} y={170} w={1080} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        How many right triangles with whole-number sides have a leg of <span style={{ whiteSpace: 'nowrap' }}>length <Tex tex={n} size={60} color={showChoices ? undefined : VIO} />?</span>
      </Card>
      {showChoices && <Choices5 x={100} y={540} start={() => 6} />}
      <Stage>
        <RT R={R} up={170} right={260} o={ease(f, 8, 12)} cols={{ v: GREEN, hyp: VIO }} w={7} />
        <Lbl p={[R[0] - 54, R[1] - 85]} text={n} color={GREEN} size={56} o={ease(f, 12, 8)} />
      </Stage>
      <Countdown scene={scene} seconds={seconds} x={1530} y={470} tick={TICK} />
    </>
  );
};

// ---------- leg-setup ----------
const Rows: React.FC<{ x: number; items: { y: number; tex: string; start: number; dim?: number; size?: number }[] }> = ({ x, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const dim = it.dim === undefined ? 1 : 1 - ease(f, it.dim, 10) * 0.65;
        return (
          <Fade key={i} x={x} y={it.y} start={it.start}>
            <div style={{ opacity: dim }}>
              <Tex tex={it.tex} size={it.size ?? 64} />
            </div>
          </Fade>
        );
      })}
    </>
  );
};

const LegSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R: Pt = [200, 640];
  const { up, right } = GEN;
  const g = ease(f, 0, 20);
  return (
    <>
      <Stage>
        <RT R={R} up={up} right={right} o={g} cols={{ v: GREEN, hyp: VIO }} />
        <Lbl p={[R[0] - 54, R[1] - up / 2]} text="60" color={GREEN} size={60} o={g} />
        <Lbl p={[R[0] + right / 2, R[1] + 54]} text="b" size={60} o={ease(f, wf(scene, 0, 'leg b', 1), 8)} />
        <Lbl p={hypLbl(R, up, right, 52)} text="c" color={VIO} size={60} o={ease(f, wf(scene, 0, 'hypotenuse c', 1), 8)} />
      </Stage>
      <Rows
        x={900}
        items={[
          { y: 200, tex: r`60^2+b^2=c^2`, start: wf(scene, 1, 'sixty') },
          { y: 330, tex: r`c^2-b^2=60^2=3600`, start: wf(scene, 2, 'three thousand'), dim: wf(scene, 3, 'equals') },
          { y: 460, tex: r`c^2-b^2=(c-b)(c+b)`, start: wf(scene, 3, 'equals'), dim: wf(scene, 4, 'c minus b') },
          { y: 620, tex: r`\textcolor{#0cc281}{\boxed{c-b}}\cdot\textcolor{#7b61ff}{\boxed{c+b}}=3600`, start: wf(scene, 4, 'c minus b'), size: 72 },
        ]}
      />
    </>
  );
};

// ---------- leg-parity ----------
const LegParity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, wf(scene, 1, 'product'), 12);
  return (
    <>
      <Fade x={80} y={190} start={0} out={wf(scene, 0, 'differ') - 10}>
        <Tex tex={r`(c-b)(c+b)=3600`} size={60} />
      </Fade>
      <Fade x={80} y={190} start={wf(scene, 0, 'differ')} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Tex tex={r`(c+b)-(c-b)=2b`} size={60} />
        <Fade x={0} y={0} start={wf(scene, 0, 'even')} style={{ position: 'static' }}>
          <Tag color={GREEN} size={50}>even</Tag>
        </Fade>
      </Fade>
      <Fade x={80} y={330} start={wf(scene, 1, 'both even')}>
        <Tag color={GREEN} size={50}>both even</Tag>
      </Fade>
      <Fade x={450} y={330} start={wf(scene, 1, 'both odd')}>
        <div style={{ position: 'relative' }}>
          <Tag color={C.red} size={50}>both odd</Tag>
          <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 8, background: C.ink, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${strike})` }} />
        </div>
      </Fade>
      <Fade x={80} y={425} start={wf(scene, 1, 'product')}>
        <span style={{ fontSize: 50, fontWeight: 800 }}>
          <Tex tex="3600" size={56} /> is even
        </span>
      </Fade>
      <Fade x={1000} y={170} start={wf(scene, 2, 'nine times')}>
        <div style={{ width: 860, background: '#fff1f1', border: `5px solid ${C.red}`, borderRadius: 28, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <Tex tex={r`9\times 400=3600`} size={60} />
          <div style={{ height: 14 }} />
          <Rv at={wf(scene, 2, 'would')}>
            <Tex tex={r`c=\dfrac{9+400}{2}=204.5`} size={56} color={C.red} />
            <span style={{ marginLeft: 26 }}>
              <Tag color={C.red} size={56}>✗</Tag>
            </span>
          </Rv>
        </div>
      </Fade>
      <EqParts x={80} y={530} size={64} parts={[[r`c-b=2u`, wf(scene, 3, 'write')], [r`\qquad c+b=2v`, wf(scene, 3, 'c plus')]]} />
      <EqParts x={80} y={630} size={68} parts={[[r`4uv=3600`, wf(scene, 4, 'four times')], [r`{}\Rightarrow\ \textcolor{#0cc281}{uv=900}`, wf(scene, 4, 'nine hundred')]]} />
      <EqParts x={80} y={730} size={68} parts={[[r`u<v`, wf(scene, 5, 'smaller')]]} />
    </>
  );
};

// ---------- leg-list ----------
const PAIRS: [number, number][] = [[1, 900], [2, 450], [3, 300], [4, 225], [5, 180], [6, 150], [9, 100], [10, 90], [12, 75], [15, 60], [18, 50], [20, 45], [25, 36]];
const rowPos = (k: number, x0 = 140, x1 = 700): Pt => (k < 7 ? [x0, 150 + k * 84] : [x1, 150 + (k - 7) * 84]);

const LegList: SceneComponent = ({ scene }) => {
  // the spoken word that starts each pair (hyphenated words are split, so "five and" is the second "five")
  const starts: [number, string][] = [
    [1, 'one'], [1, 'two'], [1, 'three'],
    [2, 'four'], [2, 'five and'], [2, 'six and'],
    [3, 'nine and'], [3, 'ten and'], [3, 'twelve and'], [3, 'fifteen and'],
    [4, 'eighteen and'], [4, 'twenty and'], [4, 'five and'],
  ];
  const f = useCurrentFrame();
  const [x, y] = rowPos(13);
  return (
    <>
      <Fade x={1250} y={170} start={0}>
        <Tex tex={r`u\cdot v=900`} size={72} />
      </Fade>
      <Fade x={1250} y={270} start={wf(scene, 0, 'smaller')}>
        <Tex tex={r`u<v`} size={64} />
      </Fade>
      {PAIRS.map(([u, v], k) => {
        const [px, py] = rowPos(k);
        return (
          <Fade key={k} x={px} y={py} start={wf(scene, starts[k][0], starts[k][1])}>
            <Tex tex={r`${u}\cdot ${v}`} size={60} />
          </Fade>
        );
      })}
      <Fade x={x} y={y} start={wf(scene, 5, 'thirty times thirty')}>
        <div style={{ position: 'relative', opacity: 0.8 }}>
          <Tex tex={r`30\cdot 30`} size={60} color={C.muted} />
          <Strike on={wf(scene, 5, 'then b')} />
        </div>
      </Fade>
      <Fade x={x + 300} y={y + 4} start={wf(scene, 5, 'b is zero')}>
        <Tex tex={r`b=0`} size={64} color={C.red} />
      </Fade>
    </>
  );
};

// ---------- leg-check ----------
const LegCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A: Pt = [180, 640]; // sliver 60-899-901 at 1 px/unit
  const B: Pt = [1400, 700]; // 11-60-61 at 4 px/unit
  const tPair = wf(scene, 1, 'one and');
  const t899 = wf(scene, 1, 'eight hundred');
  const t901 = wf(scene, 1, 'nine hundred one');
  const t11 = wf(scene, 2, 'eleven');
  const t61 = wf(scene, 2, 'sixty one');
  return (
    <>
      <Fade x={480} y={150} center start={wf(scene, 0, 'c is')}>
        <Tex tex={r`c=u+v`} size={72} color={VIO} />
      </Fade>
      <Fade x={1340} y={150} center start={wf(scene, 0, 'b is')}>
        <Tex tex={r`b=v-u`} size={72} />
      </Fade>
      <Fade x={480} y={300} center start={wf(scene, 0, 'c is')} out={tPair}>
        <Tex tex={r`(c-b)+(c+b)=2u+2v`} size={56} />
      </Fade>
      <Fade x={1340} y={300} center start={wf(scene, 0, 'b is')} out={tPair}>
        <Tex tex={r`(c+b)-(c-b)=2v-2u`} size={56} />
      </Fade>
      <Fade x={480} y={400} center start={wf(scene, 0, 'c is') + 20} out={tPair}>
        <Tex tex={r`2c=2u+2v`} size={60} color={VIO} />
      </Fade>
      <Fade x={1340} y={400} center start={wf(scene, 0, 'b is') + 20} out={tPair}>
        <Tex tex={r`2b=2v-2u`} size={60} />
      </Fade>
      <Fade x={80} y={310} start={tPair + 10}>
        <Tex tex={r`1\cdot 900`} size={60} color={C.amber} />
      </Fade>
      <Fade x={1010} y={310} start={wf(scene, 2, 'twenty five')}>
        <Tex tex={r`25\cdot 36`} size={60} color={C.amber} />
      </Fade>
      <Fade x={330} y={270} start={t899}>
        <Tex tex={r`b=900-1=899`} size={60} />
      </Fade>
      <Fade x={330} y={350} start={t901}>
        <Tex tex={r`c=900+1=901`} size={60} />
      </Fade>
      <Fade x={1290} y={270} start={t11}>
        <Tex tex={r`b=36-25=11`} size={60} />
      </Fade>
      <Fade x={1290} y={350} start={t61}>
        <Tex tex={r`c=25+36=61`} size={60} />
      </Fade>
      <Stage>
        <RT R={A} up={60} right={899} o={ease(f, t899, 14)} cols={{ v: GREEN, hyp: VIO }} />
        <Lbl p={[A[0] - 56, A[1] - 30]} text="60" color={GREEN} size={56} o={ease(f, t899, 8)} />
        <Lbl p={[A[0] + 450, A[1] + 50]} text="899" size={56} o={ease(f, t899, 8)} />
        <Lbl p={[A[0] + 450, A[1] - 66]} text="901" color={VIO} size={56} o={ease(f, t901, 8)} />
        <RT R={B} up={240} right={44} o={ease(f, t11, 14)} cols={{ v: GREEN, hyp: VIO }} mark={12} />
        <Lbl p={[B[0] - 56, B[1] - 120]} text="60" color={GREEN} size={56} o={ease(f, t11, 8)} />
        <Lbl p={[B[0] + 22, B[1] + 52]} text="11" size={56} o={ease(f, t11, 8)} />
        <Lbl p={[B[0] + 82, B[1] - 130]} text="61" color={VIO} size={56} o={ease(f, t61, 8)} />
      </Stage>
      <Fade x={560} y={730} center start={wf(scene, 1, 'first triangle')}>
        <Tag color={GREEN} size={50}>first triangle!</Tag>
      </Fade>
    </>
  );
};

// ---------- answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'count');
  const t1 = wf(scene, 0, 'list');
  const t13 = wf(scene, 1, 'thirteen');
  const pop = ease(f, t13, 14);
  return (
    <>
      {PAIRS.map(([u, v], k) => {
        const [px, py] = rowPos(k);
        return (
          <div key={k}>
            <Fade x={px} y={py} start={0}>
              <Tex tex={r`${u}\cdot ${v}`} size={60} />
            </Fade>
            <Fade x={px + 250} y={py - 2} start={Math.round(t0 + ((t1 - t0) * k) / 13)}>
              <span style={{ fontSize: 56, fontWeight: 900, color: C.green }}>✓</span>
            </Fade>
          </div>
        );
      })}
      {pop > 0 && (
        <div style={{ position: 'absolute', left: 1080, top: 250, background: C.card, borderRadius: 28, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', fontSize: 104, fontWeight: 900, color: C.green, opacity: pop, transform: `scale(${0.8 + 0.2 * pop})`, transformOrigin: 'left center' }}>
          13 triangles
        </div>
      )}
      <Confetti x={1450} y={330} start={t13} seed={7} />
      <Sequence from={lineEnd(scene, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Choices5 x={940} y={660} start={() => 0} hl={1} hlStart={wf(scene, 2, 'choice')} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bases = [2, 3, 5];
  const colors = [VIO, GREEN, C.amber];
  const fade45 = 1 - ease(f, at(scene, 4, 0) + 8, 10);
  const slots = range(14).map((i): Pt => [330 + (i % 7) * 210, i < 7 ? 310 : 430]);
  const tOther = wf(scene, 4, 'other');
  const t13 = wf(scene, 4, 'thirteen');
  const colStart = [wf(scene, 2, 'zero'), wf(scene, 2, 'threes'), wf(scene, 2, 'fives')];
  return (
    <>
      <Fade x={960} y={160} center start={0} out={wf(scene, 1, 'nine hundred')}>
        <Tex tex={r`u\cdot v=900`} size={84} />
      </Fade>
      <EqParts x={960} y={160} center size={84} parts={[[r`900={}`, wf(scene, 1, 'nine hundred')], [r`2^2`, wf(scene, 1, 'two squared')], [r`{}\cdot 3^2`, wf(scene, 1, 'three squared')], [r`{}\cdot 5^2`, wf(scene, 1, 'five squared')]]} />
      <div style={{ opacity: fade45 }}>
        {bases.map((b, ci) =>
          range(3).map((e) => (
            <Fade key={`${ci}-${e}`} x={420 + ci * 540} y={300 + e * 100} center start={colStart[ci] + e * 14}>
              <div style={{ background: C.card, border: `4px solid ${colors[ci]}`, borderRadius: 18, padding: '4px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                <Tex tex={`${b}^${e}`} size={60} color={colors[ci]} />
              </div>
            </Fade>
          )),
        )}
        <EqParts x={960} y={640} center size={88} parts={[[r`3\times 3\times 3`, wf(scene, 3, 'three times')], [r`{}=27`, wf(scene, 3, 'twenty seven')]]} />
      </div>
      {slots.map((p, i) => {
        const single = i === 13;
        const s0 = single ? wf(scene, 4, 'thirty') : Math.round(tOther + ((t13 - tOther) * i) / 13);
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
                <Tex tex="30" size={56} color={C.red} />
              </Fade>
            )}
          </div>
        );
      })}
      <EqParts x={140} y={560} size={80} parts={[[r`\dfrac{27-1}{2}`, wf(scene, 4, 'twenty six')], [r`{}=13`, t13]]} />
      <Fade x={1080} y={620} start={wf(scene, 5, 'too many')}>
        <Tag color={VIO} size={52}>too many to list? count!</Tag>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ x: number; y: number; w: number; letter: string; tex: string; start: number }> = ({ x, y, w, letter, tex, start }) => (
  <Fade x={x} y={y} start={start}>
    <div style={{ width: w, background: '#fff1f1', border: `5px solid ${C.red}`, borderRadius: 24, padding: '14px 26px', display: 'flex', alignItems: 'center', gap: 22, boxSizing: 'border-box' }}>
      <span style={{ flex: 'none', width: 62, height: 62, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
      <Tex tex={tex} size={56} />
    </div>
  </Fade>
);

const MIXED: [number, number][] = [[1, 3600], [3, 1200], [5, 720], [9, 400], [15, 240], [25, 144], [45, 80], [48, 75], [16, 225]];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R: Pt = [1300, 700]; // 36-48-60 at 5 px/unit
  const tC1 = wf(scene, 1, 'triangle');
  const tMix = wf(scene, 6, 'mix');
  const tNo = wf(scene, 6, 'they give');
  const tD = wf(scene, 3, 'twenty two');
  const tE = wf(scene, 7, 'twenty seven');
  const tA = wf(scene, 8, 'twelve');
  const noLeg = ease(f, wf(scene, 2, 'sixty'), 8);
  const dots = range(27).map((i): Pt => [260 + (i % 9) * 150, 400 + Math.floor(i / 9) * 110]);
  const dS = wf(scene, 7, 'single');
  const dE = wf(scene, 7, 'divisors');
  return (
    <>
      <Grp out={at(scene, 3, 0)}>
        <Trap x={40} y={170} w={760} letter="C" tex={r`13+1=14`} start={wf(scene, 0, 'fourteen')} />
        <Fade x={40} y={320} start={wf(scene, 0, 'thirty')}>
          <div style={{ width: 760, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ position: 'relative', display: 'inline-block' }}>
              <Tex tex={r`30\cdot 30`} size={56} />
              <Strike on={wf(scene, 0, 'b zero')} />
            </span>
            <span style={{ margin: '0 14px', fontSize: 48, fontWeight: 900 }}>⇒</span>
            <Rv at={wf(scene, 0, 'b zero')}>
              <Tex tex={r`b=0`} size={60} color={C.red} />
            </Rv>
          </div>
        </Fade>
        <Stage>
          <RT R={R} up={180} right={240} o={ease(f, tC1, 14)} cols={{ v: GREEN, h: GREEN, hyp: noLeg > 0.5 ? C.red : VIO }} />
          <Lbl p={[R[0] - 62, R[1] - 90]} text="36" color={GREEN} size={56} o={ease(f, wf(scene, 1, 'thirty six'), 8)} />
          <Lbl p={[R[0] + 120, R[1] + 52]} text="48" color={GREEN} size={56} o={ease(f, wf(scene, 1, 'forty eight'), 8)} />
          <Lbl p={hypLbl(R, 180, 240, 52)} text="60" color={noLeg > 0.5 ? C.red : VIO} size={56} o={ease(f, wf(scene, 1, 'eight sixty', 1), 8)} />
        </Stage>
        <Fade x={1000} y={300} start={wf(scene, 1, 'fourteen')}>
          <Tex tex={r`13+1=14`} size={64} />
        </Fade>
        <Fade x={1520} y={420} start={wf(scene, 2, 'hypotenuse')}>
          <Tag color={C.red} size={52}>not a leg</Tag>
        </Fade>
      </Grp>

      <Grp out={at(scene, 7, 0)}>
        <Trap x={40} y={170} w={300} letter="D" tex={r`22`} start={tD} />
        <Fade x={400} y={186} start={wf(scene, 3, 'both')}>
          <div style={{ position: 'relative' }}>
            <Tag color={C.muted} size={52}>both even</Tag>
            <Strike on={wf(scene, 3, 'forgot')} />
          </div>
        </Fade>
        <Fade x={40} y={330} start={wf(scene, 4, 'three thousand')}>
          <Tex tex={r`3600=2^4\cdot 3^2\cdot 5^2`} size={60} />
        </Fade>
        <EqParts x={40} y={430} size={64} parts={[[r`5\times 3\times 3`, wf(scene, 4, 'five times')], [r`{}=45`, wf(scene, 4, 'forty five')]]} />
        <Fade x={40} y={540} start={wf(scene, 5, 'sixty')}>
          <div style={{ position: 'relative', opacity: 0.85 }}>
            <Tex tex={r`60\cdot 60`} size={60} color={C.muted} />
            <Strike on={wf(scene, 5, 'itself')} />
          </div>
        </Fade>
        <EqParts x={40} y={660} size={64} parts={[[r`\dfrac{45-1}{2}`, wf(scene, 5, 'forty four')], [r`{}=22`, wf(scene, 5, 'twenty two')]]} />
        <Fade x={960} y={170} start={tMix}>
          <Tag color={C.amber} size={52}>odd × even</Tag>
        </Fade>
        {MIXED.map(([u, v], i) => (
          <Fade key={i} x={960 + (i % 3) * 330} y={270 + Math.floor(i / 3) * 100} start={tMix + 6 + i * 5}>
            <div style={{ position: 'relative' }}>
              <Tex tex={r`${u}\cdot ${v}`} size={56} />
              <Strike on={tNo + i * 4} />
            </div>
          </Fade>
        ))}
        <Fade x={960} y={600} start={tNo}>
          <Tex tex={r`22-9=13`} size={72} />
        </Fade>
      </Grp>

      <Grp out={at(scene, 8, 0)}>
        <Trap x={40} y={170} w={300} letter="E" tex={r`27`} start={tE} />
        {dots.map((p, i) => (
          <Stage key={i}>
            <circle cx={p[0]} cy={p[1]} r={24 * ease(f, Math.round(dS + ((dE - dS) * i) / 27), 8)} fill={C.amber} />
          </Stage>
        ))}
        <Stage>
          <Seg a={[dots[0][0], dots[0][1]]} b={[dots[1][0], dots[1][1]]} color={GREEN} w={12} o={ease(f, wf(scene, 7, 'nine hundred'), 10)} />
        </Stage>
        <Fade x={260} y={730} start={wf(scene, 7, 'nine hundred')}>
          <Tag color={GREEN} size={52}>2 dots joined = 1 triangle</Tag>
        </Fade>
      </Grp>

      <Grp>
        <Trap x={1000} y={170} w={540} letter="A" tex={r`13-1=12`} start={tA} />
        {PAIRS.map(([u, v], k) => {
          const [px, py] = rowPos(k, 140, 560);
          const ghost = k === 12;
          return (
            <Fade key={k} x={px} y={py} start={ghost ? wf(scene, 8, 'twenty five and') : tA + k * 3}>
              <div style={{ position: 'relative', opacity: ghost ? 0.9 : 1 }}>
                <Tex tex={r`${u}\cdot ${v}`} size={60} color={ghost ? C.red : undefined} />
                {ghost && <Strike on={wf(scene, 8, 'twenty five and') + 14} />}
              </div>
            </Fade>
          );
        })}
      </Grp>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Fade x={960} y={300} center start={wf(scene, 0, 'your turn')}>
    <Card x={-640} y={0} w={1280} style={{ position: 'relative', left: 0, top: 0, textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1.3, padding: '50px 40px' }}>
      Leg of length <Tex tex="28" size={84} color={VIO} />:
      <br />
      how many right triangles
      <br />
      with whole-number sides?
    </Card>
  </Fade>
);

// ---------- variant-sol ----------
const VP: [number, number, number, number][] = [[1, 196, 195, 197], [2, 98, 96, 100], [4, 49, 45, 53], [7, 28, 21, 35]];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sRow = [wf(scene, 2, 'one and'), wf(scene, 2, 'two and'), wf(scene, 3, 'four and'), wf(scene, 3, 'seven and')];
  const t4 = wf(scene, 5, 'four');
  const tQ = wf(scene, 4, 'gives');
  return (
    <>
      <EqParts x={80} y={160} size={60} parts={[[r`28^2`, wf(scene, 0, 'twenty eight')], [r`{}=784`, wf(scene, 0, 'seven hundred')], [r`{}=(c-b)(c+b)`, wf(scene, 0, 'c minus')]]} />
      <EqParts x={80} y={250} size={60} parts={[[r`4uv=784`, wf(scene, 1, 'four')], [r`{}\Rightarrow\ uv=196`, wf(scene, 1, 'one hundred ninety six')]]} />
      {VP.map(([u, v, b, c], i) => (
        <EqParts key={i} x={80} y={350 + i * 80} size={56} parts={[[r`${u}\cdot ${v}`, sRow[i]], [r`{}\to\ b=${b},\ c=${c}`, t4 + i * 6]]} />
      ))}
      <Fade x={80} y={670} start={wf(scene, 4, 'fourteen times fourteen')}>
        <div style={{ position: 'relative', opacity: 0.85 }}>
          <Tex tex={r`14\cdot 14`} size={56} color={C.muted} />
          <Strike on={wf(scene, 4, 'b zero')} />
        </div>
      </Fade>
      <Fade x={420} y={672} start={wf(scene, 4, 'b zero')}>
        <Tex tex={r`b=0`} size={60} color={C.red} />
      </Fade>
      <Fade x={1150} y={420} start={tQ} out={t4}>
        <span style={{ fontSize: 110, fontWeight: 900, color: C.muted }}>? triangles</span>
      </Fade>
      <Fade x={1150} y={420} start={t4}>
        <span style={{ fontSize: 110, fontWeight: 900, color: C.green }}>4 triangles</span>
      </Fade>
      <Sequence from={lineEnd(scene, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tEq = wf(scene, 1, 'equal');
  return (
    <>
      <Fade x={960} y={170} center start={wf(scene, 0, 'split')}>
        <Card x={0} y={0} w={1500} style={{ position: 'relative', textAlign: 'center', padding: '34px 40px' }}>
          <Tex tex={r`\text{leg}^2=(c-b)(c+b)`} size={84} />
          <div style={{ fontSize: 52, fontWeight: 800, color: GREEN, marginTop: 10, opacity: ease(f, wf(scene, 0, 'both even'), 10) }}>both even, or both odd</div>
        </Card>
      </Fade>
      <Fade x={960} y={520} center start={wf(scene, 1, 'count')}>
        <Card x={0} y={0} w={1500} style={{ position: 'relative', textAlign: 'center', padding: '26px 40px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 50 }}>
            <Tex tex={r`u_1\cdot v_1`} size={64} />
            <Tex tex={r`u_2\cdot v_2`} size={64} />
            <Tex tex={r`\cdots`} size={64} />
            <div style={{ position: 'relative' }}>
              <Tex tex={r`m\cdot m`} size={64} color={C.muted} />
              <Strike on={tEq} />
            </div>
          </div>
          <div style={{ marginTop: 14, opacity: ease(f, wf(scene, 1, 'b zero'), 10) }}>
            <Tex tex={r`b=0`} size={68} color={C.red} />
          </div>
        </Card>
      </Fade>
      <SignOff start={wf(scene, 2, 'keep')} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, '60', true),
  'leg-setup': LegSetup,
  'leg-parity': LegParity,
  'leg-list': LegList,
  'leg-check': LegCheck,
  answer: AnswerScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, '28', false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three to-scale triangles sharing the leg 60 (b = 11, 45, 80). No answer.
export const Thumb: React.FC = () => {
  const R: Pt = [300, 600];
  const T: Pt = [300, 300];
  const feet = [700, 525, 355];
  const cols = [VIO, GREEN, VIO];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find Them', <span style={{ color: C.red }}>All</span>]}>
      <svg viewBox="110 230 700 470" style={{ width: '100%', height: '100%' }}>
        {feet.map((x, i) => (
          <polygon key={`f${i}`} points={`${R} ${T} ${x},600`} fill={i % 2 ? C.primarySoft : C.violetSoft} />
        ))}
        <line x1={R[0]} y1={R[1]} x2={700} y2={600} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        {feet.map((x, i) => (
          <line key={i} x1={T[0]} y1={T[1]} x2={x} y2={600} stroke={cols[i]} strokeWidth={10} strokeLinecap="round" />
        ))}
        <line x1={R[0]} y1={R[1]} x2={T[0]} y2={T[1]} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <path d="M 300 570 L 330 570 L 330 600" fill="none" stroke={C.ink} strokeWidth={5} />
        <text x={200} y={450} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10}>
          60
        </text>
        <text x={560} y={670} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
