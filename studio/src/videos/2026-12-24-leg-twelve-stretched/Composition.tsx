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

export const SLUG = '2026-12-24-leg-twelve-stretched';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const r = String.raw;
const GREEN = C.primary;
const VIO = C.violet;
const CH = ['13', '15', '20', '35', '37'];
const ORG = C.amber;
const RED = C.red;
const INF = 1e9;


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
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 32 }}>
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


/** Fades a group in at `from` and out at `to`. */
const Show: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** KaTeX that swaps from `a` to `b` at frame `at` (cross-outs). */
const Sw: React.FC<{ a: string; b: string; at: number; size?: number }> = ({ a, b, at, size = 64 }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= at ? b : a} size={size} />;
};

/** Generic right triangle, leg `n` upright, drawn 240 x 300 px (off-scale on purpose: it matches no solution). */
const Gen: React.FC<{ R: Pt; k: number; n?: string; o?: number; nO?: number; bText?: string; bO?: number; hText?: string; hO?: number; right?: number; cols?: Cols; size?: number }> = ({
  R, k, n = '12', o = 1, nO = 1, bText = '', bO = 0, hText = '', hO = 0, right: rr = 300, cols = { v: ORG, hyp: VIO }, size = 60,
}) => {
  const up = 240 * k;
  const right = rr * k;
  return (
    <>
      <RT R={R} up={up} right={right} o={o} cols={cols} />
      <Lbl p={[R[0] - 54, R[1] - up / 2]} text={n} color={ORG} size={size} o={o * nO} />
      {bText && <Lbl p={[R[0] + right / 2, R[1] + 46]} text={bText} color={GREEN} size={size} o={o * bO} />}
      {hText && <Lbl p={hypLbl(R, up, right, 52)} text={hText} color={VIO} size={size} o={o * hO} />}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R: Pt = [700, 700];
  const a = wf(scene, 0, 'far');
  const right = 300 + 260 * (ease(f, a, 40) - ease(f, a + 52, 36));
  return (
    <Stage>
      <RT R={R} up={240} right={right} o={ease(f, 0, 14)} cols={{ v: ORG, hyp: VIO }} />
      <Lbl p={[R[0] - 62, R[1] - 120]} text="12" color={ORG} size={68} o={ease(f, wf(scene, 0, 'twelve'), 8)} />
      <Lbl p={hypLbl(R, 240, right, 62)} text="?" color={VIO} size={80} o={ease(f, wf(scene, 0, 'longest'), 8)} />
    </Stage>
  );
};

// ---------- question ----------
const Choices: React.FC<{ y: number }> = ({ y }) => <Choices5 x={110} y={y} start={(i) => i * 2} />;

/** The figure's spot under the choices, shared by question and asked. */
const Q_R: Pt = [420, 735];
const Q_K = 0.8;

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={150} w={1720} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.5, padding: '30px 44px', ...fadeUp(f, 0) }}>
        A right triangle has <Mark on={wf(scene, 1, 'whole-number')}>whole-number side lengths</Mark>, and <Mark on={wf(scene, 1, 'leg')}>one leg is <Tex tex="12" size={60} /></Mark>. What is the{' '}
        <Mark on={wf(scene, 2, 'largest')}>largest possible length</Mark> of its hypotenuse?
      </Card>
      <Choices y={410} />
      <Stage>
        <Gen R={Q_R} k={Q_K} o={ease(f, 8, 14)} nO={ease(f, wf(scene, 1, 'twelve'), 8)} hText="?" hO={ease(f, wf(scene, 2, 'hypotenuse'), 8)} size={56} />
      </Stage>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = Q_R;
  const up = 240 * Q_K;
  const right = 300 * Q_K;
  const glow = ease(f, wf(scene, 0, 'legs'), 12);
  const ang = ease(f, wf(scene, 0, 'right'), 10) * (1 - ease(f, wf(scene, 0, 'hypotenuse'), 8));
  const hy = ease(f, wf(scene, 0, 'hypotenuse'), 12);
  return (
    <>
      <Card x={100} y={150} w={1720} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.5, padding: '30px 44px' }}>
        A right triangle has <Mark on={-30}>whole-number side lengths</Mark>, and <Mark on={-30}>one leg is <Tex tex="12" size={60} /></Mark>. What is the{' '}
        <Mark on={-30}>largest possible length</Mark> of its hypotenuse?
      </Card>
      <Choices5 x={110} y={410} start={() => -20} />
      <Stage>
        <g opacity={glow * 0.3}>
          <line x1={R[0]} y1={R[1]} x2={R[0]} y2={R[1] - up} stroke={GREEN} strokeWidth={26} strokeLinecap="round" />
          <line x1={R[0]} y1={R[1]} x2={R[0] + right} y2={R[1]} stroke={GREEN} strokeWidth={26} strokeLinecap="round" />
        </g>
        <g opacity={hy * 0.3}>
          <line x1={R[0]} y1={R[1] - up} x2={R[0] + right} y2={R[1]} stroke={VIO} strokeWidth={26} strokeLinecap="round" />
        </g>
        <circle cx={R[0] + 14} cy={R[1] - 14} r={52} fill="none" stroke={ORG} strokeWidth={8} opacity={ang} />
        <Gen R={R} k={Q_K} hText="?" hO={1} size={56} cols={{ v: glow > 0.5 ? GREEN : ORG, h: glow > 0.5 ? GREEN : C.ink, hyp: VIO }} />
      </Stage>
      <Fade x={210} y={R[1] - up / 2 - 40} center start={wf(scene, 0, 'legs')}>
        <Tag color={GREEN} size={52}>legs</Tag>
      </Fade>
      <Fade x={720} y={550} start={wf(scene, 0, 'hypotenuse')}>
        <Tag color={VIO} size={52}>hypotenuse</Tag>
      </Fade>
      <Fade x={R[0] + right / 2} y={R[1] + 22} center start={wf(scene, 1, 'whole')}>
        <Tag color={ORG} size={48}>whole number</Tag>
      </Fade>
      <Fade x={1090} y={552} start={wf(scene, 1, 'whole')}>
        <Tag color={ORG} size={48}>whole number</Tag>
      </Fade>
    </>
  );
};

// ---------- pause cards ----------
const makePause = (seconds: number, n: string, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={150} w={1200} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 4) }}>
        A right triangle has whole-number side lengths, and one leg is <Tex tex={n} size={60} />. What is the largest possible length of its hypotenuse?
      </Card>
      {showChoices && <Choices5 x={100} y={480} start={() => 6} />}
      <Stage>
        <Gen R={showChoices ? [420, 800] : [420, 780]} k={showChoices ? 0.75 : 1} n={n} hText="?" hO={1} />
      </Stage>
      <Countdown scene={scene} seconds={seconds} x={1590} y={470} tick={TICK} />
    </>
  );
};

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

// ---------- sol1-setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cancel = wf(scene, 4, 'cancel');
  return (
    <>
      <Stage>
        <Gen R={[200, 640]} k={1.15} o={ease(f, 0, 16)} bText="b" bO={ease(f, wf(scene, 0, 'b'), 8)} hText="c" hO={ease(f, wf(scene, 0, 'c'), 8)} />
      </Stage>
      <Rows
        x={820}
        items={[
          { y: 170, tex: r`12^2+b^2=c^2`, start: wf(scene, 1, 'twelve') },
          { y: 290, tex: r`c^2-b^2=12^2`, start: wf(scene, 2, 'is'), dim: wf(scene, 3, 'trick') },
        ]}
      />
      <Fade x={1300} y={290} start={wf(scene, 2, 'one')}>
        <div style={{ opacity: 1 - ease(f, wf(scene, 3, 'trick'), 10) * 0.6 }}>
          <Tex tex="=144" size={64} />
        </div>
      </Fade>
      <Rows x={820} items={[{ y: 410, tex: r`c^2-b^2=(c-b)(c+b)`, start: wf(scene, 3, 'equals'), dim: wf(scene, 5, 'need') }]} />
      <EqSplit
        x={820}
        y={530}
        parts={[
          [<Sw key="a" a={r`c^2+bc-bc-b^2`} b={r`c^2+\textcolor{#ef4343}{\cancel{bc}}-\textcolor{#ef4343}{\cancel{bc}}-b^2`} at={cancel} />, wf(scene, 4, 'multiply')],
          [r`=c^2-b^2`, cancel + 4],
        ]}
        end={wf(scene, 5, 'need')}
      />
      <Rows x={820} items={[{ y: 600, tex: r`\textcolor{#0cc281}{(c-b)}\,\textcolor{#7b61ff}{(c+b)}=144`, start: wf(scene, 5, 'need'), size: 80 }]} />
    </>
  );
};

// ---------- sol1-pairs ----------
const BARS: [number, number][] = [[1, 144], [2, 72], [3, 48], [12, 12]];

const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const cancel = wf(scene, 0, 'cancel');
  const barsOut = L(3);
  const far = wf(scene, 2, 'far');
  return (
    <>
      <EqSplit
        x={80}
        y={165}
        parts={[
          [<Sw key="a" a={r`(c-b)+(c+b)`} b={r`(c\textcolor{#ef4343}{\cancel{-b}})+(c\textcolor{#ef4343}{\cancel{+b}})`} at={cancel} />, wf(scene, 0, 'add')],
          [r`=2c`, wf(scene, 0, 'sum')],
        ]}
      />
      <Fade x={820} y={172} start={wf(scene, 1, 'even')}>
        <Tag color={GREEN} size={52}>sum is even</Tag>
      </Fade>
      <Fade x={80} y={275} start={wf(scene, 1, 'biggest')}>
        <span style={{ fontSize: 52, fontWeight: 800 }}>
          biggest <Tex tex="c" size={56} color={VIO} /> = biggest sum
        </span>
      </Fade>
      <Show from={wf(scene, 2, 'fixed')} to={barsOut}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {BARS.map(([u, v], i) => {
            const y = 390 + i * 100;
            const p = ease(f, wf(scene, 2, 'fixed') + i * 8, 10);
            return (
              <g key={u} opacity={p}>
                <rect x={80} y={y} width={Math.max(8, u * 6)} height={56} rx={10} fill={GREEN} />
                <rect x={80 + u * 6} y={y} width={v * 6} height={56} rx={10} fill={VIO} />
              </g>
            );
          })}
          <rect x={64} y={374} width={144 * 6 + 6 + 32} height={88} rx={20} fill="none" stroke={ORG} strokeWidth={8} opacity={ease(f, far, 10)} />
        </svg>
        <Fade x={1010} y={395} start={wf(scene, 2, 'smallest')}>
          <Tag color={ORG} size={52}>start here</Tag>
        </Fade>
      </Show>
      <Rows x={80} items={[{ y: 390, tex: r`1\times 144`, start: wf(scene, 3, 'one') }]} />
      <EqSplit x={480} y={392} parts={[[r`1+144=`, wf(scene, 3, 'sum')], [r`145`, wf(scene, 3, 'forty-five')]]} />
      <Fade x={1020} y={392} start={wf(scene, 3, 'odd')}>
        <Tag color={RED} size={52}>odd ✗</Tag>
      </Fade>
      <Rows x={80} items={[{ y: 540, tex: r`2\times 72`, start: wf(scene, 4, 'two') }]} />
      <EqSplit x={480} y={542} parts={[[r`2+72=`, wf(scene, 4, 'sum')], [r`74`, wf(scene, 4, 'seventy-four')]]} />
      <Fade x={1020} y={542} start={wf(scene, 4, 'even')}>
        <Tag color={GREEN} size={52}>even ✓</Tag>
      </Fade>
      <Rows x={80} items={[{ y: 700, tex: r`c=74\div 2`, start: wf(scene, 4, 'half'), size: 76 }]} />
    </>
  );
};

// ---------- answer ----------
const TRUE_R: Pt = [140, 760];
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const tri = wf(scene, 3, 'other');
  const p = ease(f, tri, 16);
  return (
    <>
      <Choices5 x={420} y={150} start={() => 0} lit={[[4, wf(scene, 2, 'e'), INF, C.green]]} />
      <Fade x={1380} y={250} center start={0} out={wf(scene, 1, 'thirty-seven')}>
        <span style={{ fontSize: 200, fontWeight: 900, color: VIO }}>?</span>
      </Fade>
      <Fade x={1380} y={260} center start={wf(scene, 1, 'thirty-seven')}>
        <span style={{ fontSize: 150, fontWeight: 900, color: GREEN }}>37 units!</span>
      </Fade>
      <Stage>
        <RT R={TRUE_R} up={240} right={700} o={p} cols={{ v: ORG, h: GREEN, hyp: VIO }} />
        <Lbl p={[TRUE_R[0] - 54, TRUE_R[1] - 120]} text="12" color={ORG} size={56} o={p} />
        <Lbl p={[TRUE_R[0] + 350, TRUE_R[1] + 46]} text="35" color={GREEN} size={56} o={ease(f, wf(scene, 3, 'thirty-five'), 8)} />
        <Lbl p={hypLbl(TRUE_R, 240, 700, 54)} text="37" color={VIO} size={56} o={p} />
      </Stage>
      <EqSplit x={960} y={440} parts={[[r`c+b=72`, wf(scene, 3, 'seventy-two')]]} />
      <EqSplit x={960} y={535} parts={[[r`b=72-37=`, wf(scene, 3, 'minus')], [r`35`, wf(scene, 3, 'thirty-five')]]} />
      <EqSplit x={960} y={630} parts={[[r`35^2=`, wf(scene, 4, 'thirty-five')], [r`1225`, wf(scene, 4, 'twenty-five')]]} />
      <EqSplit
        x={960}
        y={725}
        parts={[
          [r`1225+{}`, wf(scene, 4, 'add')],
          [r`144`, wf(scene, 4, 'forty-four')],
          [r`=1369`, wf(scene, 4, 'sixty-nine')],
          [r`=37^2`, wf(scene, 4, 'thirty-seven')],
        ]}
      />
      <Chime start={end} />
      <Confetti x={1380} y={330} start={end} seed={7} />
    </>
  );
};

// ---------- sol2 ----------
const SQ = { x: 140, y: 270, s: 260 };
const SqPair: React.FC<{ x: number; y: number; s: number; w: number; o?: number; strips?: number }> = ({ x, y, s, w, o = 1, strips = 0 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={s + w} height={s + w} fill="rgba(245,159,10,0.22)" stroke={VIO} strokeWidth={8} />
    <rect x={x} y={y} width={s} height={s} fill="#e9f8f1" stroke={GREEN} strokeWidth={8} />
    {strips > 0 && (
      <g opacity={strips}>
        <rect x={x + s} y={y} width={w} height={s} fill={VT} stroke={VIO} strokeWidth={4} />
        <rect x={x} y={y + s} width={s} height={w} fill={VT} stroke={VIO} strokeWidth={4} />
        <rect x={x + s} y={y + s} width={w} height={w} fill="rgba(239,67,67,0.25)" stroke={RED} strokeWidth={4} />
      </g>
    )}
  </g>
);
const VT = 'rgba(123, 97, 255, 0.22)';

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const { x, y, s } = SQ;
  const w = 56 - 28 * (ease(f, L(1), 12) - ease(f, L(2), 12));
  const strips = ease(f, wf(scene, 2, 'four'), 10) * (1 - ease(f, L(4), 8));
  const sq1 = 1 - ease(f, L(5), 10);
  const lab2 = 1 - ease(f, L(4), 8);
  const sx = 800;
  const sy = 310;
  const w2 = 90;
  const s2 = ((s + 56) ** 2 - s ** 2 - w2 ** 2) / (2 * w2); // both L-shaped gaps have the same area
  const R: Pt = [420, 740];
  const rt = 560 - 240 * ease(f, wf(scene, 5, 'smaller'), 40);
  return (
    <>
      <Show from={0} to={L(5)}>
        <Stage>
          <SqPair x={x} y={y} s={s} w={w} strips={strips} o={ease(f, 0, 12)} />
          <Lbl p={[x + s / 2, y + s / 2]} text="b²" color={GREEN} size={64} o={ease(f, wf(scene, 0, 'squared'), 8)} />
          <Lbl p={[x + (s + 56) / 2, y - 44]} text="c²" color={VIO} size={64} o={ease(f, wf(scene, 0, 'squared', 1), 8)} />
          <Lbl p={[x + s + 56 + 100, y + s + 28]} text="144" color={ORG} size={56} o={ease(f, wf(scene, 0, 'forty-four'), 8) * (1 - ease(f, L(1), 8))} />
          <Lbl p={[x + s + 56 + 60, y + s / 2]} text="2b" color={VIO} size={56} o={strips} />
          <Lbl p={[x + s / 2, y + s + 56 + 52]} text="2b" color={VIO} size={56} o={strips} />
          <Lbl p={[x + s + 56 + 60, y + s + 56 + 52]} text="4" color={RED} size={56} o={strips} />
          {f >= L(4) && (
            <g opacity={ease(f, L(4), 12)}>
              <SqPair x={sx} y={sy} s={s2} w={w2} />
              <Lbl p={[sx + s2 / 2, sy + s2 / 2]} text="b²" color={GREEN} size={56} />
              <Lbl p={[sx + (s2 + w2) / 2, sy - 44]} text="c²" color={VIO} size={56} />
            </g>
          )}
        </Stage>
        <Fade x={sx + 112} y={640} center start={wf(scene, 4, 'bigger')}>
          <Tag color={ORG} size={52}>bigger step</Tag>
        </Fade>
        <Fade x={sx + 112} y={730} center start={wf(scene, 4, 'smaller')}>
          <Tag color={GREEN} size={52}>smaller b</Tag>
        </Fade>
        <Fade x={1090} y={380} start={L(4) + 12}>
          <Tag color={ORG} size={52}>both gaps are still 144</Tag>
        </Fade>
      </Show>
      {/* right panel, lines 1-3 */}
      <Fade x={760} y={180} start={wf(scene, 1, 'step')} out={L(2)}>
        <Tag color={ORG} size={52}>step of 1</Tag>
      </Fade>
      <Fade x={760} y={180} start={wf(scene, 2, 'step')} out={L(4)}>
        <Tag color={ORG} size={52}>step of 2</Tag>
      </Fade>
      <Fade x={760} y={290} start={wf(scene, 1, 'odd', 1)} out={L(2)}>
        <Tag color={RED} size={52}>odd gap ✗</Tag>
      </Fade>
      <EqSplit x={760} y={390} end={L(2)} parts={[[r`144`, wf(scene, 1, 'forty-four')], [<Tag key="e" color={GREEN} size={52}>even</Tag>, wf(scene, 1, 'forty-four') + 6]]} />
      <EqSplit
        x={760}
        y={290}
        end={L(4)}
        parts={[
          [r`(b+2)^2`, wf(scene, 2, 'square')],
          [r`=b^2`, wf(scene, 2, 'squared')],
          [r`{}+4b`, wf(scene, 2, 'four')],
          [r`{}+4`, wf(scene, 2, 'four', 1)],
        ]}
      />
      <EqSplit x={760} y={410} end={L(4)} parts={[[r`4b+4=`, wf(scene, 3, 'four')], [r`144`, wf(scene, 3, 'forty-four')]]} />
      <Show to={L(4)}>
        <Rows x={760} items={[{ y: 510, tex: r`4b=140`, start: wf(scene, 3, 'then') }, { y: 620, tex: r`b=35`, start: wf(scene, 3, 'thirty-five'), size: 76 }]} />
        <Rows x={1180} items={[{ y: 620, tex: r`c=37`, start: wf(scene, 3, 'thirty-seven'), size: 76 }]} />
      </Show>
      <Show from={L(5)} to={L(6)}>
        <Stage>
          <Gen R={R} k={1} right={rt} bText="b" bO={1} hText="c" hO={1} n="12" />
        </Stage>
        <Fade x={1100} y={300} start={wf(scene, 5, 'smaller')}>
          <Tag color={GREEN} size={52}>b gets smaller</Tag>
        </Fade>
        <Fade x={1100} y={420} start={wf(scene, 5, 'smaller', 1)}>
          <Tag color={VIO} size={52}>so c gets smaller</Tag>
        </Fade>
      </Show>
      <Fade x={960} y={300} center start={wf(scene, 6, 'pick')}>
        <Card x={0} y={0} w={1500} style={{ position: 'relative', textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: 68, fontWeight: 900, color: VIO }}>Test steps, don't list factors</div>
          <div style={{ fontSize: 56, fontWeight: 700, marginTop: 14 }}>step of 1 ✗, step of 2 ✓</div>
        </Card>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const TU = 12; // px per unit, one scale for every triangle in this scene
const TriU: React.FC<{ R: Pt; b: number; c: number; o?: number; cols?: Cols }> = ({ R, b, c, o = 1, cols = { v: ORG, hyp: VIO } }) => (
  <>
    <RT R={R} up={12 * TU} right={b * TU} o={o} cols={cols} mark={14} w={8} />
    <Lbl p={[R[0] - 50, R[1] - 72]} text="12" color={ORG} size={48} o={o} />
    <Lbl p={[R[0] + (b * TU) / 2, R[1] + 46]} text={`${b}`} color={cols.h === RED ? RED : GREEN} size={48} o={o} />
    <Lbl p={hypLbl(R, 12 * TU, b * TU, 46)} text={`${c}`} color={cols.hyp ?? VIO} size={48} o={o} />
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const dim = 1 - 0.7 * ease(f, L(3), 10);
  const slide = 1 - ease(f, wf(scene, 2, 'those') - 4, 26);
  const E: Pt = [1250, 700];
  const lit35 = ease(f, wf(scene, 3, 'other'), 10);
  const litH = ease(f, wf(scene, 3, 'hypotenuse'), 10);
  return (
    <>
      <Choices5
        x={420}
        y={150}
        start={() => 0}
        lit={[
          [0, L(0), L(1), RED],
          [1, L(1), L(2), RED],
          [2, L(1), L(2), RED],
          [4, L(2), INF, C.green],
          [3, L(3), INF, RED],
        ]}
      />
      <Stage>
        <TriU R={[200, 700]} b={5} c={13} o={ease(f, 4, 12) * dim} />
        <TriU R={[480, 700]} b={9} c={15} o={ease(f, wf(scene, 1, 'nine'), 12) * dim} />
        <TriU R={[830, 700]} b={16} c={20} o={ease(f, wf(scene, 1, 'sixteen'), 12) * dim} />
        {f >= L(2) && (
          <g transform={`translate(${slide * 700},0)`}>
            <TriU R={E} b={35} c={37} o={ease(f, L(2), 10)} cols={{ v: ORG, h: lit35 > 0.5 ? RED : C.ink, hyp: litH > 0.5 ? C.green : VIO }} />
          </g>
        )}
      </Stage>
      <Fade x={960} y={330} center start={wf(scene, 0, 'works')} out={L(1)}>
        <Tag color={RED} size={52}>works, but not the largest</Tag>
      </Fade>
      <Fade x={960} y={330} center start={wf(scene, 1, 'too')} out={L(2)}>
        <Tag color={RED} size={52}>they work, but none is the largest</Tag>
      </Fade>
      <Fade x={960} y={330} center start={wf(scene, 2, 'largest')} out={L(3)}>
        <Tag color={GREEN} size={52}>the longest hypotenuse</Tag>
      </Fade>
      <Fade x={960} y={330} center start={wf(scene, 3, 'leg')}>
        <Tag color={RED} size={52}>35 is a leg, not the hypotenuse</Tag>
      </Fade>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={190} w={1600} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.4, padding: '36px', ...fadeUp(f, wf(scene, 0, 'a') - 6) }}>
        A right triangle has whole-number sides, and one leg is <Tex tex="9" size={80} color={VIO} />. What is the largest possible length of its hypotenuse?
      </Card>
      <Stage>
        <Gen R={[760, 800]} k={11 / 12} n="9" right={280 / (11 / 12)} o={ease(f, wf(scene, 0, 'leg'), 12)} hText="?" hO={ease(f, wf(scene, 1, 'hypotenuse'), 8)} />
      </Stage>
    </>
  );
};

// ---------- variant-answer ----------
const VAR_R: Pt = [1050, 740];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2);
  const p = ease(f, wf(scene, 3, 'other'), 14);
  return (
    <>
      <Rows
        x={80}
        items={[
          { y: 170, tex: r`9^2=81`, start: wf(scene, 0, 'nine') },
          { y: 290, tex: r`1\times 81`, start: wf(scene, 0, 'one') },
        ]}
      />
      <EqSplit x={80} y={410} parts={[[r`1+81=`, wf(scene, 1, 'sum')], [r`82`, wf(scene, 1, 'eighty-two')]]} />
      <Fade x={560} y={412} start={wf(scene, 1, 'even')}>
        <Tag color={GREEN} size={52}>even ✓</Tag>
      </Fade>
      <Rows x={80} items={[{ y: 530, tex: r`82\div 2`, start: wf(scene, 1, 'half') }]} />
      <Fade x={1380} y={230} center start={wf(scene, 2, 'forty-one')}>
        <div style={{ textAlign: 'center', fontWeight: 900, color: GREEN }}>
          <div style={{ fontSize: 200, lineHeight: 1.05 }}>41</div>
          <div style={{ fontSize: 80 }}>units!</div>
        </div>
      </Fade>
      <Stage>
        <RT R={VAR_R} up={90} right={400} o={p} cols={{ v: ORG, h: GREEN, hyp: VIO }} mark={16} />
        <Lbl p={[VAR_R[0] - 50, VAR_R[1] - 45]} text="9" color={ORG} size={52} o={p} />
        <Lbl p={[VAR_R[0] + 200, VAR_R[1] + 46]} text="40" color={GREEN} size={52} o={ease(f, wf(scene, 3, 'forty'), 8)} />
        <Lbl p={hypLbl(VAR_R, 90, 400, 50)} text="41" color={VIO} size={52} o={p} />
      </Stage>
      <EqSplit x={80} y={645} parts={[[r`c+b=81`, wf(scene, 3, 'eighty-one')]]} />
      <EqSplit x={80} y={745} parts={[[r`b=81-41=`, wf(scene, 3, 'minus')], [r`40`, wf(scene, 3, 'forty')]]} />
      <Chime start={end} />
      <Confetti x={1380} y={380} start={end} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fade x={960} y={200} center start={wf(scene, 0, 'squared')} out={wf(scene, 1, 'happy') - 6}>
      <Card x={0} y={0} w={1500} style={{ position: 'relative', textAlign: 'center', padding: '40px' }}>
        <Tex tex={r`\text{leg}^2=(c-b)(c+b)`} size={96} />
        <FadeIn start={wf(scene, 1, 'smallest')}>
          <div style={{ fontSize: 60, fontWeight: 800, color: GREEN, marginTop: 14 }}>smallest factor, even sum</div>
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
  try1: makePause(5, '12', true),
  'sol1-setup': Setup,
  'sol1-pairs': Pairs,
  answer: AnswerScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, '9', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): leg 12 upright, a long dashed hypotenuse running off to "?". Off-scale, no answer.
export const Thumb: React.FC = () => {
  const R: Pt = [240, 620];
  const T: Pt = [240, 332];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Stretch', <span style={{ color: C.red }}>It!</span>]}>
      <svg viewBox="80 250 760 440" style={{ width: '100%', height: '100%' }}>
        <polygon points={`${R} ${T} 800,620`} fill={C.violetSoft} />
        <line x1={R[0]} y1={R[1]} x2={800} y2={620} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <line x1={T[0]} y1={T[1]} x2={800} y2={620} stroke={VIO} strokeWidth={11} strokeLinecap="round" strokeDasharray="26 22" />
        <line x1={R[0]} y1={R[1]} x2={T[0]} y2={T[1]} stroke={ORG} strokeWidth={12} strokeLinecap="round" />
        <path d="M 240 590 L 270 590 L 270 620" fill="none" stroke={C.ink} strokeWidth={5} />
        <text x={158} y={476} fill={ORG} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">
          12
        </text>
        <text x={600} y={440} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};
