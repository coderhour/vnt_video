import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { BrandMark, SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-parabola-in-a-parabola';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const HI = C.primary; // high root line: green #0cc281
const LO = C.violet; // low root line: purple #7b61ff
const OK = C.green; // crossing dots #21c45d
const BAD = C.red; // misses #ef4343

// ---------- maths helpers (same formulas as verify.py) ----------
// f(x) = x^2 + 4x + c = (x+2)^2 + c - 4, roots -2 +- t with t = sqrt(4-c), lowest value c-4 = -t^2.
const tOf = (c: number) => Math.sqrt(Math.max(0, 4 - c));
const fnC = (c: number) => (x: number) => (x + 2) ** 2 + c - 4;
/** x values where f(x) = k. */
const cross = (c: number, k: number): number[] => {
  const d = k - (c - 4);
  if (d < -1e-9) return [];
  if (d < 1e-9) return [-2];
  return [-2 - Math.sqrt(d), -2 + Math.sqrt(d)];
};
const C2 = 2; // the drawn figure (never labelled c = 2 in Solution 1)
const F2 = fnC(C2);
const HIK = -2 + tOf(C2); // -0.586
const LOK = -2 - tOf(C2); // -3.414
const VK = C2 - 4; // -2

type Win = [number, number, number, number]; // x0, x1, y0, y1 (maths, y up)
type Box = [number, number, number, number]; // left, top, width, height (px)
type Mapper = (x: number, y: number) => Pt;
const mk = (b: Box, w: Win): Mapper => (x, y) => [b[0] + ((x - w[0]) / (w[1] - w[0])) * b[2], b[1] + b[3] - ((y - w[2]) / (w[3] - w[2])) * b[3]];

const MAIN_BOX: Box = [90, 130, 900, 690];
const MAIN_WIN: Win = [-5.5, 1.5, -4.5, 3];

/** A card with axes (y up) that clips what is drawn inside. */
const Pl: React.FC<{ id: string; box: Box; win: Win; opacity?: number; children: (P: Mapper) => React.ReactNode }> = ({ id, box, win, opacity = 1, children }) => {
  const P = mk(box, win);
  const [ax0, ay0] = P(win[0], 0);
  const [ax1] = P(win[1], 0);
  const [bx, by0] = P(0, win[2]);
  const [, by1] = P(0, win[3]);
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={id}>
          <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} />
        </clipPath>
      </defs>
      <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} fill={C.card} style={{ filter: 'drop-shadow(0 8px 24px rgba(30,40,80,0.08))' }} />
      <g clipPath={`url(#${id})`}>
        {win[2] < 0 && win[3] > 0 && <line x1={ax0} y1={ay0} x2={ax1} y2={ay0} stroke={C.muted} strokeWidth={3} />}
        {win[0] < 0 && win[1] > 0 && <line x1={bx} y1={by0} x2={bx} y2={by1} stroke={C.muted} strokeWidth={3} />}
        {children(P)}
      </g>
    </g>
  );
};

const Curve: React.FC<{ fn: (x: number) => number; P: Mapper; win: Win; progress?: number; color?: string; width?: number }> = ({ fn, P, win, progress = 1, color = C.ink, width = 8 }) => {
  if (progress <= 0) return null;
  const N = 90;
  const d = range(N + 1)
    .map((i) => {
      const x = win[0] + ((win[1] - win[0]) * i) / N;
      const [px, py] = P(x, fn(x));
      return `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />;
};

const HLine: React.FC<{ P: Mapper; win: Win; y: number; color: string; opacity?: number; progress?: number; dash?: boolean; width?: number }> = ({ P, win, y, color, opacity = 1, progress = 1, dash = true, width = 7 }) => {
  if (opacity <= 0 || progress <= 0) return null;
  const [x0, py] = P(win[0], y);
  const [x1] = P(win[1], y);
  return <line x1={x0} y1={py} x2={x0 + (x1 - x0) * progress} y2={py} stroke={color} strokeWidth={width} strokeDasharray={dash ? '22 14' : undefined} opacity={opacity} />;
};

const Dot: React.FC<{ p: Pt; color: string; s?: number; r?: number; ring?: boolean }> = ({ p, color, s = 1, r = 15, ring }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={ring ? C.card : color} stroke={ring ? color : C.card} strokeWidth={ring ? 6 : 4} />;

const Lbl: React.FC<{ p: Pt; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ p, color = C.ink, size = 46, anchor = 'middle', opacity = 1, children }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {children}
    </text>
  );

const Cross: React.FC<{ p: Pt; opacity: number; size?: number }> = ({ p, opacity, size = 44 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={BAD} strokeWidth={12} strokeLinecap="round">
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

/** Frame (in the scene) where `word` starts in line i, by its position in the text. */
const cue = (scene: Scene, i: number, word: string, off = 0) => {
  const l = scene.lines[i];
  const idx = Math.max(0, l.text.toLowerCase().indexOf(word.toLowerCase()));
  return l.from + Math.round(l.frames * 0.94 * (idx / l.text.length)) + off;
};

// ---------- text on the panel ----------
const PX = 1050; // right panel left edge
const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string; opacity?: number; box?: string; w?: number }> = ({ y, tex, start, end, x = PX, size = 54, color = C.ink, opacity = 1, box, w }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * opacity * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', width: w, transform: s.transform, opacity: o, ...(box && { border: `6px solid ${box}`, borderRadius: 20, padding: '4px 22px', marginLeft: -28 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; card?: boolean }> = ({ x, y, w = 800, start, end, color = C.ink, size = 44, children, card }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.25, color, transform: s.transform, opacity: o, ...(card && { background: C.card, borderRadius: 26, padding: '22px 30px', boxSizing: 'border-box', boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }) }}>
      {children}
    </div>
  );
};

/** The question text in a white card (used by question / asked / try). */
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children?: React.ReactNode }> = ({ x, y, w, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const Q = ({ s = 52, w = 120 }: { s?: number; w?: number }) => (void w, <Tex tex="f(x)=x^2+4x+c" size={s} />);

// ---------- the main figure (c = 2 coordinates, never labelled) ----------
type FigProps = {
  curve?: number; roots?: number; rootLbl?: number; vertex?: number; vertexLbl?: number; guide?: number;
  high?: number; low?: number; lineLbl?: number; highDots?: number; lowMiss?: number; hl?: 'high' | 'low' | null; hlOp?: number;
  extra?: (P: Mapper) => React.ReactNode; box?: Box; id?: string;
};
const MainFig: React.FC<FigProps> = ({ curve = 1, roots = 0, rootLbl = 0, vertex = 0, vertexLbl = 0, guide = 0, high = 0, low = 0, lineLbl = 0, highDots = 0, lowMiss = 0, hl = null, hlOp = 1, extra, box = MAIN_BOX, id = 'main' }) => (
  <Stage>
    <Pl id={id} box={box} win={MAIN_WIN}>
      {(P) => (
        <>
          <HLine P={P} win={MAIN_WIN} y={VK} color={C.muted} opacity={guide * 0.8} width={4} />
          <HLine P={P} win={MAIN_WIN} y={HIK} color={HI} progress={high} opacity={hl === 'low' ? 0.35 : 1} />
          <HLine P={P} win={MAIN_WIN} y={LOK} color={LO} progress={low} opacity={hl === 'high' ? 0.35 : 1} />
          <Curve fn={F2} P={P} win={MAIN_WIN} progress={curve} />
          <Dot p={P(HIK, 0)} color={HI} s={roots} />
          <Dot p={P(LOK, 0)} color={LO} s={roots} />
          <Lbl p={[P(HIK, 0)[0] + 20, P(HIK, 0)[1] + 46]} color={HI} size={44} opacity={rootLbl} anchor="start">{'−2 + t'}</Lbl>
          <Lbl p={[P(LOK, 0)[0] - 20, P(LOK, 0)[1] + 46]} color={LO} size={44} opacity={rootLbl} anchor="end">{'−2 − t'}</Lbl>
          {cross(C2, HIK).map((x, i) => (
            <Dot key={i} p={P(x, HIK)} color={OK} s={highDots} />
          ))}
          <Lbl p={[P(1.45, 0)[0], P(0, HIK)[1] - 30]} color={HI} size={38} anchor="end" opacity={lineLbl}>{'y = −2 + t'}</Lbl>
          <Lbl p={[P(1.45, 0)[0], P(0, LOK)[1] + 32]} color={LO} size={38} anchor="end" opacity={lineLbl}>{'y = −2 − t'}</Lbl>
          {hl && (
            <g opacity={hlOp}>
              <line x1={P(-2, 0)[0]} y1={P(0, VK)[1]} x2={P(-2, 0)[0]} y2={P(0, hl === 'high' ? HIK : LOK)[1]} stroke={hl === 'high' ? HI : LO} strokeWidth={9} strokeLinecap="round" />
              <Lbl p={[P(-2, 0)[0] + 16, hl === 'high' ? P(0, HIK - 0.3)[1] : (P(0, VK)[1] + P(0, LOK)[1]) / 2]} anchor="start" color={hl === 'high' ? HI : LO} size={34}>{hl === 'high' ? 'above' : 'below'}</Lbl>
            </g>
          )}
          <Dot p={P(-2, VK)} color={C.ink} s={vertex} r={17} />
          <Lbl p={[P(-2.15, 0)[0], P(0, VK)[1] + 52]} anchor="end" size={44} opacity={vertexLbl}>{'lowest: −t²'}</Lbl>
          {extra?.(P)}
        </>
      )}
    </Pl>
  </Stage>
);

// ---------- c number line (asked / answer) ----------
const CLine: React.FC<{ x0: number; x1: number; y: number; start: number; a: number; b: number; showAB?: number; vals?: number; length?: number; lineOp?: number }> = ({ x0, x1, y, start, a, b, showAB = 1, vals = 0, length = 0, lineOp = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * lineOp;
  const ax = x0 + (x1 - x0) * a;
  const bx = x0 + (x1 - x0) * b;
  return (
    <>
      <g opacity={p}>
        <line x1={x0} y1={y} x2={x1 - 6} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <path d={`M ${x1 - 34} ${y - 22} L ${x1} ${y} L ${x1 - 34} ${y + 22}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <Lbl p={[x1 - 10, y - 50]} size={52} color={C.violet} anchor="end">c</Lbl>
      </g>
      {showAB > 0 && (
        <g opacity={showAB * p}>
          <rect x={ax} y={y - 16} width={(bx - ax) * showAB} height={32} rx={8} fill={C.violet} opacity={0.35} />
          <line x1={ax} y1={y - 40} x2={ax} y2={y + 40} stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
          <line x1={bx} y1={y - 40} x2={bx} y2={y + 40} stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
          <Lbl p={[ax, y - 76]} size={56} color={C.violet}>a</Lbl>
          <Lbl p={[bx, y - 76]} size={56} color={C.violet}>b</Lbl>
        </g>
      )}
      {vals > 0 && (
        <g opacity={vals}>
          <Lbl p={[ax, y + 80]} size={54}>{'0'}</Lbl>
          <Lbl p={[bx, y + 80]} size={54}>{'3'}</Lbl>
        </g>
      )}
      {length > 0 && (
        <g opacity={length}>
          <line x1={ax + 4} y1={y + 130} x2={bx - 4} y2={y + 130} stroke={C.primary} strokeWidth={7} />
          <path d={`M ${ax + 30} ${y + 110} L ${ax + 4} ${y + 130} L ${ax + 30} ${y + 150} M ${bx - 30} ${y + 110} L ${bx - 4} ${y + 130} L ${bx - 30} ${y + 150}`} fill="none" stroke={C.primary} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <Lbl p={[(ax + bx) / 2, y + 185]} size={50} color={C.primary}>{'length = b − a'}</Lbl>
        </g>
      )}
    </>
  );
};

// ---------- scenes ----------

// intro: a rising parabola as the dial turns; count readout 4 → 3 → 2 → 1 → 0, then "2?".
const IWIN: Win = [-6.5, 2.5, -9.5, 5];
const IBOX: Box = [60, 130, 900, 690];
const STAGES = [-5, 0, 2, 3, 3.75];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const words = ['four', 'three', 'two', 'one', 'zero'];
  const starts = words.map((w) => cue(scene, 0, w, -6));
  const l1 = at(scene, 1, 0.12);
  let c = -5;
  let n = 4;
  starts.forEach((s, i) => {
    c = interpolate(f, [s, s + 9], [c, STAGES[i]], clamp);
    if (f >= s) n = 4 - i;
  });
  c = interpolate(f, [l1, l1 + 12], [c, 2], clamp);
  const final = f >= l1;
  const showN = f >= starts[0];
  const t = tOf(c);
  const hiK = -2 + t;
  const loK = -2 - t;
  const fn = fnC(c);
  const angle = -120 + ((c + 5) / 8.75) * 240;
  const turn = ease(f, 0, 40);
  return (
    <>
      <Stage>
        <Pl id="intro" box={IBOX} win={IWIN}>
          {(P) => (
            <>
              <HLine P={P} win={IWIN} y={hiK} color={HI} opacity={ease(f, 8, 12)} />
              <HLine P={P} win={IWIN} y={loK} color={LO} opacity={ease(f, 8, 12)} />
              <Curve fn={fn} P={P} win={IWIN} progress={ease(f, 0, 16)} />
              {cross(c, hiK).map((x, i) => <Dot key={`h${i}`} p={P(x, hiK)} color={OK} s={ease(f, 14, 8)} />)}
              {cross(c, loK).map((x, i) => <Dot key={`l${i}`} p={P(x, loK)} color={OK} s={ease(f, 14, 8)} />)}
            </>
          )}
        </Pl>
        {/* dial: no numbers */}
        <g transform="translate(1730 620)">
          <circle r={92} fill={C.card} stroke={C.line} strokeWidth={12} />
          <g transform={`rotate(${f < starts[0] ? -120 + turn * 6 : angle})`}>
            <line x1={0} y1={0} x2={0} y2={-70} stroke={C.violet} strokeWidth={14} strokeLinecap="round" />
          </g>
          <circle r={14} fill={C.violet} />
          <text y={150} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={C.violet}>c</text>
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 130, whiteSpace: 'nowrap', ...fadeUp(f, 0) }}><Tex tex="f(x)=x^2+4x+c" size={62} /></div>
      <div style={{ position: 'absolute', left: 1040, top: 240, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}><Tex tex="f(f(x))=0" size={120} /></div>
      <div style={{ position: 'absolute', left: 1040, top: 470, width: 540, height: 340, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', textAlign: 'center', ...fadeUp(f, 10) }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 26 }}>solutions</div>
        <div style={{ fontSize: 210, fontWeight: 900, lineHeight: 1.05, color: final ? C.violet : C.ink }}>{showN || final ? (final ? '2?' : String(n)) : '?'}</div>
      </div>
      {final && (
        <svg style={{ position: 'absolute', left: 1040, top: 470 }} width={540} height={340}>
          <rect x={6} y={6} width={528} height={328} rx={30} fill="none" stroke={C.violet} strokeWidth={8} opacity={ease(f, l1 + 8, 10)} />
        </svg>
      )}
    </>
  );
};

const CHOICE_TEX = ['1', '2', '3', '4', '5'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={110} y={130} w={1700} size={54}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          Let <Mark on={at(scene, 0, 0.45)}><Tex tex="f(x)=x^2+4x+c" size={60} /></Mark>.
        </div>
        <div>
          The equation <Mark on={at(scene, 1, 0.1)}><Tex tex="f(f(x))=0" size={58} /></Mark> has <Mark on={at(scene, 1, 0.45)}>exactly two different real solutions</Mark>{' '}
          exactly when <Mark on={at(scene, 2, 0.1)}><Tex tex="a<c<b" size={58} /></Mark>. What is <Mark on={at(scene, 2, 0.6)}><Tex tex="b-a" size={58} /></Mark>?
        </div>
      </QCard>
      <Choices x={300} y={510} items={CHOICE_TEX.map((c) => <Tex key={c} tex={c} size={60} />)} start={(i) => at(scene, 3, 0.1 + i * 0.16)} />
      <div style={{ position: 'absolute', left: 760, top: 650, textAlign: 'center', ...fadeUp(f, at(scene, 4)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 64, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={110} y={130} w={1700} size={54}>
        <Tex tex="f(f(x))=0" size={58} /> has <Mark on={at(scene, 0, 0.3)}>exactly two different real solutions</Mark> when <Mark on={at(scene, 1, 0.08)}><Tex tex="a<c<b" size={58} /></Mark>.
        {' '}We want <Mark on={at(scene, 1, 0.55)}><Tex tex="b-a" size={58} /></Mark>.
      </QCard>
      <Stage>
        <CLine x0={200} x1={1720} y={560} start={at(scene, 0, 0.55)} a={0.3} b={0.68} showAB={ease(f, at(scene, 1, 0.1), 18)} length={ease(f, at(scene, 1, 0.6), 14)} />
      </Stage>
    </>
  );
};

const Try: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={90} y={150} w={1000} size={50}>
        <div><Tex tex="f(x)=x^2+4x+c" size={56} /></div>
        <div><Tex tex="f(f(x))=0" size={56} />: exactly two different real solutions exactly when <span style={{ whiteSpace: 'nowrap' }}><Tex tex="a<c<b" size={54} />.</span></div>
        <div style={{ color: C.violet, fontWeight: 800 }}>What is <Tex tex="b-a" size={56} />?</div>
      </QCard>
      <Choices x={90} y={700} items={CHOICE_TEX.map((c) => <Tex key={c} tex={c} size={56} />)} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1450} y={520} tick={TICK} />
      <div style={{ position: 'absolute', left: 90, top: 780, opacity: 0, ...fadeUp(f, 0) }} />
    </>
  );
};

const Outside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const i1 = at(scene, 1, 0.05);
  const i2 = at(scene, 1, 0.5);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 250, width: 800, height: 400, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }} />
      <div style={{ position: 'absolute', left: 190, top: 340, whiteSpace: 'nowrap', ...fadeUp(f, 8) }}>
        <Tex tex="\textcolor{#7b61ff}{f}\Big(\underbrace{f(x)}_{\text{inside}}\Big)=0" size={92} />
      </div>
      <Note x={190} y={690} w={720} start={at(scene, 0, 0.3)} color={C.violet} size={44}>outside first, then inside</Note>
      <Eq y={170} tex="f(\text{something})=0" start={i1} />
      <Eq y={290} tex="\Downarrow" start={i1 + 14} size={60} color={C.muted} />
      <Eq y={400} tex="\text{something is a root of } f" start={i1 + 24} color={C.violet} />
      <Eq y={580} tex="f(x)=\text{a root of } f" start={i2} color={C.ink} box={C.primary} />
    </>
  );
};

// small parabola sketches for the c >= 4 card
const Sketch: React.FC<{ box: Box; id: string; c: number; start: number; label: string; note: string; showRoot: boolean }> = ({ box, id, c, start, label, note, showRoot }) => {
  const f = useCurrentFrame();
  const w: Win = [-4.5, 0.5, -3, 3.5];
  const o = ease(f, start, 12);
  return (
    <>
      <Stage>
        <Pl id={id} box={box} win={w} opacity={o}>
          {(P) => (
            <>
              <Curve fn={fnC(c)} P={P} win={w} progress={ease(f, start, 16)} width={7} />
              {showRoot && <HLine P={P} win={w} y={-2} color={LO} opacity={ease(f, start + 14, 10)} width={6} />}
              {showRoot && <Cross p={P(-0.9, -2)} opacity={ease(f, start + 18, 8)} size={40} />}
              {showRoot && <Dot p={P(-2, 0)} color={C.ink} s={ease(f, start + 8, 8)} r={14} />}
            </>
          )}
        </Pl>
      </Stage>
      <div style={{ position: 'absolute', left: box[0], top: box[1] - 56, width: box[2], textAlign: 'center', fontSize: 46, fontWeight: 900, opacity: o }}>{label}</div>
      <div style={{ position: 'absolute', left: box[0], top: box[1] + box[3] + 8, width: box[2], textAlign: 'center', fontSize: 38, fontWeight: 800, color: BAD, opacity: ease(f, start + 22, 10) }}>{note}</div>
    </>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4);
  const mainOp = fadeTo(f, l4 + 4, 0.25, 14);
  return (
    <>
      <div style={{ opacity: mainOp }}>
        <MainFig curve={ease(f, 4, 20)} roots={pop(f, at(scene, 2, 0.3), 30)} rootLbl={ease(f, at(scene, 2, 0.4), 10)} vertex={pop(f, at(scene, 3, 0.2), 30)} vertexLbl={ease(f, at(scene, 3, 0.35), 10)} guide={ease(f, at(scene, 3, 0.3), 12)} />
      </div>
      <Eq y={130} tex="x^2+4x+c=(x+2)^2+c-4" start={4} end={l4 + 2} size={52} />
      <Eq y={235} tex="t=\sqrt{4-c}" start={at(scene, 1, 0.3)} end={l4 + 2} color={C.violet} />
      <Eq y={340} tex="c-4=-t^2" start={at(scene, 1, 0.6)} end={l4 + 2} />
      <Eq y={460} tex="\text{roots: } -2+t,\ -2-t" start={at(scene, 2, 0.3)} end={l4 + 2} color={C.ink} size={52} />
      <Eq y={580} tex="\text{lowest value: } -t^2" start={at(scene, 3, 0.3)} end={l4 + 2} size={52} />
      <Note x={PX} y={130} w={800} start={l4 + 6} color={BAD} size={42}>{'c ≥ 4: no root of f is reachable'}</Note>
      <Sketch box={[PX, 270, 380, 290]} id="sk1" c={4} start={l4 + 14} label="c = 4" note={'−2 is below 0'} showRoot />
      <Sketch box={[PX + 430, 270, 380, 290]} id="sk2" c={5} start={l4 + 30} label="c > 4" note="no roots at all" showRoot={false} />
      <Eq y={690} tex="c<4,\ t>0" start={at(scene, 4, 0.7)} color={C.violet} />
    </>
  );
};

// sol1-lines: sweeping flat line y = k
const SweepK = (f: number, scene: Scene) => {
  const a = at(scene, 1, 0.1);
  const b = at(scene, 2, 0);
  const keys: [number, number][] = [
    [a, 3.2], [a + 30, 1.2], // line enters
    [cue(scene, 2, 'above'), 1.2], [cue(scene, 2, 'touching', -10), 1.2], [cue(scene, 2, 'touching', 8), VK],
    [cue(scene, 2, 'below', -10), VK], [cue(scene, 2, 'below', 8), -3.5],
  ];
  void b;
  return interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), clamp);
};
const Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sweepOn = f < at(scene, 3, 0.45);
  const sweepOp = ease(f, at(scene, 1, 0.1), 8) * (1 - ease(f, at(scene, 3, 0.35), 12));
  const k = SweepK(f, scene);
  const n = cross(C2, k).length;
  const cntWords = f >= cue(scene, 2, 'below', -10) ? 0 : f >= cue(scene, 2, 'touching', -10) ? 1 : 2;
  const tx = ease(f, at(scene, 3, 0.25), 24);
  const l4 = at(scene, 4);
  const l5 = at(scene, 5);
  const x1 = (r: number) => r * (1 - tx);
  return (
    <>
      <MainFig
        curve={1} vertex={1}
        roots={f < at(scene, 3, 0.2) ? 0 : 0}
        high={ease(f, at(scene, 3, 0.5), 22)} low={ease(f, at(scene, 3, 0.62), 22)}
        lineLbl={ease(f, at(scene, 3, 0.8), 10)}
        highDots={pop(f, l4 + 20, 30)}
        lowMiss={ease(f, l4 + 70, 10)}
        extra={(P) => (
          <>
            {sweepOn && <HLine P={P} win={MAIN_WIN} y={k} color={C.amber} opacity={sweepOp} />}
            {sweepOn && cross(C2, k).map((x, i) => <Dot key={i} p={P(x, k)} color={n === 1 ? C.amber : OK} s={sweepOp} />)}
            {sweepOn && <Lbl p={[P(-5.4, 0)[0], P(0, k)[1] - 34]} color={C.amber} size={46} anchor="start" opacity={sweepOp}>{'y = k'}</Lbl>}
            {/* the two root dots lift off the x-axis into the lines */}
            {f >= at(scene, 3, 0.15) && f < at(scene, 3, 0.6) && (
              <>
                <Dot p={P(HIK * (1 - tx) + 0 * tx, HIK * tx)} color={HI} s={1} />
                <Dot p={P(LOK * (1 - tx), LOK * tx)} color={LO} s={1} />
              </>
            )}
            {/* line 4: the verdicts */}
            <Lbl p={[P(-2, 0)[0], P(0, HIK - 0.55)[1]]} color={OK} size={52} opacity={ease(f, l4 + 26, 10)}>{'✓ 2'}</Lbl>
            <Lbl p={[P(-2, 0)[0], P(0, LOK)[1] + 56]} color={BAD} size={52} opacity={ease(f, l4 + 70, 10)}>{'✗ 0  no crossing'}</Lbl>
          </>
        )}
      />
      {/* panel */}
      <Eq y={150} tex="f(x)=k" start={at(scene, 0, 0.5)} end={at(scene, 3, 0.2)} />
      <Note x={PX} y={290} w={820} start={cue(scene, 2, 'above')} end={at(scene, 3, 0.2)} color={OK} size={50}>{'above the lowest point: 2'}</Note>
      <Note x={PX} y={380} w={820} start={cue(scene, 2, 'touching')} end={at(scene, 3, 0.2)} color={C.amber} size={50}>{'touching it: 1'}</Note>
      <Note x={PX} y={470} w={820} start={cue(scene, 2, 'below', -4)} end={at(scene, 3, 0.2)} color={BAD} size={50}>{'below it: 0'}</Note>
      <div style={{ position: 'absolute', left: PX + 700, top: 150, fontSize: 130, fontWeight: 900, color: n === 0 ? BAD : n === 1 ? C.amber : OK, opacity: sweepOn && f > at(scene, 2, 0) ? sweepOp : 0 }}>{cntWords >= 0 ? n : n}</div>
      <Eq y={150} tex="y=-2+t" start={at(scene, 3, 0.45)} end={l5 - 2} color={HI} />
      <Eq y={250} tex="y=-2-t" start={at(scene, 3, 0.6)} end={l5 - 2} color={LO} />
      <Eq y={380} tex="\textcolor{#0cc281}{2}+\textcolor{#7b61ff}{0}=2" start={l4 + 62} end={l5 - 2} size={96} />
      <Note x={PX} y={150} w={800} start={l5 + 4} color={C.ink} size={40} card>{'1 + 1? The lines sit at different heights: they can’t both touch.'}</Note>
      <Note x={PX} y={400} w={800} start={cue(scene, 5, 'if the low')} color={BAD} size={40} card>{'Low line crosses → high line crosses too → 2 + 2 = 4'}</Note>
    </>
  );
};

const High: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hlOp = ease(f, 4, 12);
  return (
    <>
      <MainFig curve={1} vertex={1} vertexLbl={1} guide={1} high={1} low={1} lineLbl={1} hl="high" hlOp={hlOp} />
      <Eq y={150} tex="-2+t>-t^2" start={at(scene, 0, 0.5)} color={HI} />
      <Eq y={270} tex="t^2+t-2>0" start={at(scene, 1, 0.3)} />
      <Eq y={390} tex="(t-1)(t+2)>0" start={at(scene, 2, 0.3)} />
      <Eq y={520} tex="t+2>0\ \Rightarrow\ t>1" start={at(scene, 3, 0.55)} />
      <Eq y={640} tex="t>1" start={at(scene, 3, 0.8)} box={C.green} size={64} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hlOp = ease(f, 4, 12);
  return (
    <>
      <MainFig curve={1} vertex={1} vertexLbl={1} guide={1} high={1} low={1} lineLbl={1} hl="low" hlOp={hlOp} />
      <Eq y={150} tex="-2-t<-t^2" start={at(scene, 0, 0.5)} color={LO} />
      <Eq y={270} tex="t^2-t-2<0" start={at(scene, 1, 0.2)} />
      <Eq y={390} tex="(t-2)(t+1)<0" start={at(scene, 1, 0.6)} />
      <Eq y={520} tex="t+1>0\ \Rightarrow\ t<2" start={at(scene, 2, 0.55)} />
      <Eq y={640} tex="t<2" start={at(scene, 2, 0.8)} box={C.green} size={64} />
      <Note x={PX} y={780} w={620} start={4} color={C.muted} size={36}>{'(from before: t > 1)'}</Note>
    </>
  );
};

const AnswerChip: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 190, top: y - 85, width: 380, height: 170, borderRadius: 85, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          3 · C
        </div>
      )}
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const end2 = at(scene, 2, 0.88);
  return (
    <>
      <Eq y={140} tex="1<t<2" start={at(scene, 0, 0.1)} size={64} color={C.violet} />
      <Eq y={260} tex="1<4-c<4" start={at(scene, 0, 0.55)} size={64} />
      <Note x={PX} y={380} w={820} start={at(scene, 0, 0.7)} color={C.muted} size={36}>{'t > 0, so squaring keeps the order'}</Note>
      <Eq y={470} tex="-3<-c<0" start={cue(scene, 1, 'between zero', -40)} size={64} />
      <Eq y={590} tex="0<c<3" start={cue(scene, 1, 'between zero')} size={72} color={C.violet} />
      <Stage>
        <CLine x0={110} x1={950} y={420} start={l1} a={0.3} b={0.75} showAB={1} vals={ease(f, cue(scene, 1, 'So a is'), 10)} length={ease(f, l2, 12)} />
      </Stage>
      <Eq x={110} y={690} tex="b-a=3-0=3" start={l2 + 6} size={72} w={760} />
      <AnswerChip x={1480} y={780} start={end2} />
      <Confetti x={1480} y={760} start={end2 + 4} seed={5} />
    </>
  );
};

// sol2-slide: the parabola rises as c turns up, window tall enough for c from -5 to 3.
const SWIN: Win = [-6, 2, -9.5, 3];
const Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const t1 = cue(scene, 1, 'only when');
  // c: -5 -> -0.35 over line 0, then 0 (switch), then 3 (switch), hold at 3
  const keys: [number, number][] = [[0, -5], [at(scene, 0, 0.9), -0.4], [l1 + 12, -0.4], [t1 + 70, 0], [at(scene, 1, 0.62), 0], [at(scene, 1, 0.86), 3], [scene.frames, 3]];
  const c = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), clamp);
  const t = tOf(c);
  const sw1 = ease(f, t1 + 66, 6) * (1 - ease(f, at(scene, 1, 0.5), 8));
  const sw2 = ease(f, at(scene, 1, 0.86), 6) * (1 - ease(f, at(scene, 2, 0.1), 10));
  const touch = f >= at(scene, 1, 0.86);
  const box: Box = [90, 130, 900, 690];
  return (
    <>
      <Stage>
        <Pl id="slide" box={box} win={SWIN}>
          {(P) => (
            <>
              <HLine P={P} win={SWIN} y={-2 + t} color={HI} />
              <HLine P={P} win={SWIN} y={-2 - t} color={LO} />
              <Curve fn={fnC(c)} P={P} win={SWIN} />
              {cross(c, -2 + t).map((x, i) => <Dot key={`a${i}`} p={P(x, -2 + t)} color={OK} s={0.8} r={13} />)}
              {cross(c, -2 - t).map((x, i) => <Dot key={`b${i}`} p={P(x, -2 - t)} color={OK} s={0.8} r={13} />)}
              <Dot p={P(-2, c - 4)} color={C.ink} r={17} />
              {(sw1 > 0 || sw2 > 0) && <circle cx={P(-2, c - 4)[0]} cy={P(-2, c - 4)[1]} r={46 + 14 * Math.max(sw1, sw2)} fill="none" stroke={C.amber} strokeWidth={9} opacity={Math.max(sw1, sw2)} />}
              {(sw1 > 0 || sw2 > 0) && <Lbl p={[P(-2, c - 4)[0] - 90, P(-2, c - 4)[1] + 60]} color={C.amber} size={60} anchor="end" opacity={Math.max(sw1, sw2)}>switch!</Lbl>}
            </>
          )}
        </Pl>
      </Stage>
      <Note x={PX} y={150} w={820} start={at(scene, 0, 0.1)} color={C.ink} size={46}>{'turn c up: the parabola rises'}</Note>
      <Eq y={400} tex="c-4\text{ is a root of } f" start={at(scene, 2, 0.35)} color={C.ink} size={52} />
      <Eq y={560} tex="f(c-4)=0" start={at(scene, 3, 0.4)} size={84} color={C.violet} box={touch ? C.primary : undefined} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const p = (x: number) => ease(f, x, 10);
  const fx = 150;
  return (
    <>
      <Eq x={fx} y={150} tex="(c-4)^2+4(c-4)+c" start={at(scene, 0, 0.1)} size={72} />
      <Eq x={fx} y={290} tex="=c^2-8c\ \cancel{+16}+4c\ \cancel{-16}+c" start={at(scene, 0, 0.55)} size={72} />
      <Eq x={fx} y={440} tex="=c^2-3c=c(c-3)" start={cue(scene, 1, 'It simplifies')} size={72} color={C.violet} />
      <Stage>
        {(() => {
          const x0 = 200, x1 = 1720, y = 700;
          const X = (v: number) => x0 + ((v + 2) / 7) * (x1 - x0);
          return (
            <g opacity={p(cue(scene, 1, 'So the switch'))}>
              <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
              <Lbl p={[x1 - 10, y - 50]} size={52} color={C.violet} anchor="end">c</Lbl>
              {[0, 3].map((v, i) => (
                <g key={v} opacity={p(cue(scene, 1, 'c equals zero') + i * 40)}>
                  <line x1={X(v)} y1={y} x2={X(v)} y2={y - 90} stroke={C.violet} strokeWidth={8} />
                  <path d={`M ${X(v)} ${y - 90} L ${X(v) + 70} ${y - 70} L ${X(v)} ${y - 50} Z`} fill={C.violet} />
                  <Lbl p={[X(v), y + 62]} size={58}>{String(v)}</Lbl>
                </g>
              ))}
            </g>
          );
        })()}
      </Stage>
      <Eq x={1100} y={460} tex="c=0\text{ or }c=3" start={cue(scene, 1, 'c equals zero')} size={64} color={C.violet} />
      {void l1}
    </>
  );
};

// sol2-test: five small multiples + the c number line filling in 4 | 3 | 2 | 1 | 0
const Mini: React.FC<{ id: string; box: Box; c: number; start: number; label: string; count: number; hl?: boolean; showCount?: number }> = ({ id, box, c, start, label, count, hl, showCount = 1 }) => {
  const f = useCurrentFrame();
  const t = tOf(c);
  const hiK = -2 + t;
  const loK = -2 - t;
  const win: Win = [-5.5, 1.5, Math.min(c - 4, loK) - 1.2, Math.max(hiK, 0) + 1.6];
  const o = ease(f, start, 12);
  return (
    <>
      <Stage>
        <Pl id={id} box={box} win={win} opacity={o}>
          {(P) => (
            <>
              <HLine P={P} win={win} y={hiK} color={HI} width={5} progress={ease(f, start + 8, 12)} />
              <HLine P={P} win={win} y={loK} color={LO} width={5} progress={ease(f, start + 12, 12)} />
              <Curve fn={fnC(c)} P={P} win={win} progress={ease(f, start, 14)} width={6} />
              {cross(c, hiK).map((x, i) => <Dot key={`h${i}`} p={P(x, hiK)} color={OK} r={11} s={pop(f, start + 22, 30)} />)}
              {cross(c, loK).map((x, i) => <Dot key={`l${i}`} p={P(x, loK)} color={OK} r={11} s={pop(f, start + 26, 30)} />)}
            </>
          )}
        </Pl>
        {hl && <rect x={box[0] - 6} y={box[1] - 6} width={box[2] + 12} height={box[3] + 12} rx={32} fill="none" stroke={C.green} strokeWidth={8} opacity={ease(f, start + 20, 10)} />}
      </Stage>
      <div style={{ position: 'absolute', left: box[0], top: box[1] + box[3] + 10, width: box[2], textAlign: 'center', fontWeight: 900, opacity: o }}>
        <Tex tex={label} size={50} />
        <span style={{ fontSize: 76, marginLeft: 22, color: count === 2 ? C.green : C.ink, opacity: ease(f, start + 24, 8) * showCount }}>{count}</span>
      </div>
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bw = 340;
  const bx = (i: number) => 54 + i * (bw + 28);
  const bh = 270;
  const by = 130;
  const minis = [
    { c: -5, label: 'c=-5', n: 4, s: cue(scene, 0, 'minus five') },
    { c: 0, label: 'c=0', n: 3, s: cue(scene, 0, 'At zero') },
    { c: 2, label: 'c=2', n: 2, s: cue(scene, 1, 'At c equals two') },
    { c: 3, label: 'c=3', n: 1, s: cue(scene, 1, 'At three') },
    { c: 3.75, label: 'c=3.75', n: 0, s: cue(scene, 1, 'Above three') },
  ];
  const fadeMini = fadeTo(f, at(scene, 3, 0.02), 0, 12);
  const l2 = at(scene, 2);
  const x0 = 150, x1 = 1770, y = 700;
  const X = (v: number) => x0 + ((v + 6) / 11) * (x1 - x0);
  const glow = ease(f, l2 + 10, 12);
  const seg = (a: number, b: number, k: number, s: number, col: string) => (
    <g opacity={ease(f, s, 10)}>
      <rect x={X(a)} y={y - 18} width={X(b) - X(a)} height={36} rx={10} fill={col} opacity={0.45} />
      <Lbl p={[(X(a) + X(b)) / 2, y - 130]} size={46} color={col}>{`${k} sol.`}</Lbl>
    </g>
  );
  return (
    <>
      <div style={{ opacity: fadeMini }}>
        {minis.map((m, i) => (
          <Mini key={m.label} id={`mini${i}`} box={[bx(i), by, bw, bh]} c={m.c} start={m.s} label={m.label} count={m.n} hl={m.c === 2} />
        ))}
      </div>
      <Stage>
        <g>
          <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          {glow > 0 && <rect x={X(0)} y={y - 30} width={(X(3) - X(0)) * glow} height={60} rx={14} fill={C.green} opacity={0.35} />}
          {[0, 3].map((v) => (
            <g key={v}>
              <line x1={X(v)} y1={y} x2={X(v)} y2={y - 80} stroke={C.violet} strokeWidth={8} />
              <path d={`M ${X(v)} ${y - 80} L ${X(v) + 60} ${y - 62} L ${X(v)} ${y - 44} Z`} fill={C.violet} />
            </g>
          ))}
          {seg(-6, 0, 4, minis[0].s + 30, C.ink)}
          <g opacity={ease(f, minis[1].s + 30, 10)}>
            <circle cx={X(0)} cy={y} r={20} fill={C.amber} />
            <Lbl p={[X(0), y - 130]} size={46} color={C.amber}>3 sol.</Lbl>
          </g>
          {seg(0, 3, 2, minis[2].s + 30, C.green)}
          <g opacity={ease(f, minis[3].s + 30, 10)}>
            <circle cx={X(3)} cy={y} r={20} fill={C.amber} />
            <Lbl p={[X(3), y - 130]} size={46} color={C.amber}>1 sol.</Lbl>
          </g>
          {seg(3, 5, 0, minis[4].s + 30, BAD)}
          <Lbl p={[x1 - 4, y - 56]} size={50} color={C.violet} anchor="end">c</Lbl>
          <Lbl p={[X(0), y + 72]} size={50} color={C.violet}>0</Lbl>
          <Lbl p={[X(3), y + 72]} size={50} color={C.violet}>3</Lbl>
        </g>
      </Stage>
      <Eq x={110} y={545} tex="b-a=3" start={l2 + 12} end={at(scene, 3, 0)} size={80} color={C.green} />
      <Note x={250} y={250} w={1420} start={at(scene, 3, 0.1)} color={C.ink} size={50} card>{'The count changes only at the switch points. Find them, then test each piece.'}</Note>
    </>
  );
};

// ---------- traps ----------
const TrapTag: React.FC<{ start: number; end?: number; letter: string; val: string }> = ({ start, end, letter, val }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  return (
    <div style={{ position: 'absolute', left: 110, top: 130, background: BAD, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 50, fontWeight: 900, opacity: o }}>
      Choice {letter}: {val}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0);
  const b = at(scene, 1);
  const d = at(scene, 2);
  const e = at(scene, 4);
  const gone = (s: number) => fadeTo(f, s - 2, 0, 10);
  const e5 = at(scene, 5);
  const bw = 800;
  return (
    <>
      <TrapTag start={a} end={b} letter="A" val="1" />
      <Eq x={120} y={260} tex="1<t<2" start={a + 10} end={b} size={76} color={C.violet} />
      <Eq x={120} y={400} tex="2-1=1" start={at(scene, 0, 0.35)} end={b} size={76} color={BAD} />
      <Note x={120} y={560} w={820} start={at(scene, 0, 0.6)} end={b} color={BAD} size={50}>{'that is the gap for t, not for c'}</Note>
      <Stage>{f >= a && f < b + 10 && <g opacity={ease(f, at(scene, 0, 0.35), 10) * gone(b)}><line x1={110} y1={440} x2={420} y2={440} stroke={BAD} strokeWidth={9} /></g>}</Stage>

      <TrapTag start={b} end={d} letter="B" val="2" />
      <Eq x={120} y={260} tex="2=\text{how many solutions}" start={b + 10} end={d} size={70} color={BAD} />
      <Eq x={120} y={400} tex="\ne\ b-a" start={at(scene, 1, 0.5)} end={d} size={80} />
      <Note x={120} y={560} w={900} start={at(scene, 1, 0.6)} end={d} color={BAD} size={50}>{'a count is not a length'}</Note>

      <TrapTag start={d} end={e} letter="D" val="4" />
      <Eq x={120} y={240} tex="t<2\ \Rightarrow\ c>0" start={d + 10} end={e} size={64} color={LO} />
      <Eq x={120} y={350} tex="\text{roots need } c<4" start={at(scene, 2, 0.5)} end={e} size={60} />
      <Eq x={120} y={470} tex="0<c<4\ \Rightarrow\ 4-0=4" start={at(scene, 3, 0.05)} end={e} size={60} color={BAD} />
      <Stage>
        <g opacity={ease(f, d + 10, 10) * gone(e)}>
          {(() => {
            const x0 = 130, x1 = 1000, y = 680;
            const X = (v: number) => x0 + ((v + 1) / 6) * (x1 - x0);
            const r = ease(f, at(scene, 3, 0.4), 14);
            return (
              <>
                <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
                <rect x={X(0)} y={y - 20} width={X(3) - X(0)} height={40} rx={10} fill={C.green} opacity={0.5} />
                <rect x={X(3)} y={y - 20} width={(X(4) - X(3)) * r} height={40} rx={10} fill={BAD} opacity={0.7} />
                <Lbl p={[X(0), y + 60]} size={50}>0</Lbl>
                <Lbl p={[X(3), y + 60]} size={50}>3</Lbl>
                <Lbl p={[X(4), y + 60]} size={50}>4</Lbl>
                <Lbl p={[(X(3) + X(4)) / 2, y - 62]} size={44} color={BAD} opacity={r}>{'3 < c < 4'}</Lbl>
              </>
            );
          })()}
        </g>
      </Stage>
      <div style={{ opacity: ease(f, at(scene, 3, 0.15), 10) * gone(e) }}>
        <Stage>
          {(() => {
            const win: Win = [-5.5, 1.5, -3.6, 1.2];
            const t = tOf(3.75);
            return (
              <Pl id="trapD" box={[1050, 150, 780, 500]} win={win}>
                {(P) => (
                  <>
                    <HLine P={P} win={win} y={-2 + t} color={HI} />
                    <HLine P={P} win={win} y={-2 - t} color={LO} />
                    <Curve fn={fnC(3.75)} P={P} win={win} />
                    <Dot p={P(-2, -0.25)} color={C.ink} r={16} />
                    <Cross p={P(0.8, -1.5)} opacity={ease(f, at(scene, 3, 0.3), 8)} size={44} />
                    <Cross p={P(0.8, -2.5)} opacity={ease(f, at(scene, 3, 0.3), 8)} size={44} />
                  </>
                )}
              </Pl>
            );
          })()}
        </Stage>
      </div>
      <Note x={1050} y={680} w={780} start={at(scene, 3, 0.45)} end={e} color={BAD} size={44}>{'the high line misses too: 0 solutions'}</Note>

      <TrapTag start={e} letter="E" val="5" />
      <Eq x={120} y={240} tex="\text{lowest value}=c\ ?" start={e + 10} size={60} color={BAD} />
      <Eq x={120} y={350} tex="-2+t>4-t^2\ \Rightarrow\ c<0" start={at(scene, 4, 0.5)} size={52} />
      <Eq x={120} y={450} tex="-2-t<4-t^2\ \Rightarrow\ c>-5" start={at(scene, 4, 0.7)} size={52} />
      <Eq x={120} y={560} tex="-5<c<0\ \Rightarrow\ 5" start={at(scene, 4, 0.88)} size={60} color={BAD} />
      <div style={{ opacity: ease(f, e5, 10) }}>
        <Stage>
          <Pl id="trapE" box={[1050, 150, 780, 560]} win={[-5.5, 1.5, -4.5, 3.4]}>
            {(P) => (
              <>
                <Curve fn={F2} P={P} win={[-5.5, 1.5, -4.5, 3.4]} />
                <Dot p={P(0, 2)} color={LO} r={17} />
                <Dot p={P(-2, VK)} color={C.ink} r={17} />
                <Lbl p={[P(0, 2)[0] - 30, P(0, 2)[1] - 50]} size={44} color={LO} anchor="end" opacity={ease(f, at(scene, 5, 0.2), 10)}>{'(0, c)'}</Lbl>
                <Lbl p={[P(-2, VK)[0], P(-2, VK)[1] + 56]} size={42} anchor="middle" opacity={ease(f, at(scene, 5, 0.55), 10)}>{'(−2, c − 4)'}</Lbl>
                <Lbl p={[P(-2, VK)[0], P(-2, VK)[1] + 108]} size={40} anchor="middle" color={BAD} opacity={ease(f, at(scene, 5, 0.7), 10)}>{'lowest: c − 4'}</Lbl>
              </>
            )}
          </Pl>
        </Stage>
      </div>
      <Note x={120} y={660} w={880} start={at(scene, 5, 0.3)} color={C.ink} size={44}>{'c is where the graph crosses the y-axis, not its lowest point'}</Note>
      {void bw}
    </>
  );
};

// ---------- variant ----------
const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={110} y={160} w={1700} size={56}>
        <div style={{ color: C.violet, fontWeight: 900 }}>Your turn!</div>
        <div><Tex tex="f(x)=x^2+c" size={68} /></div>
        <div style={fadeUp(f, at(scene, 1, 0.05))}>
          <Tex tex="f(f(x))=0" size={58} /> has exactly two different real solutions when <Tex tex="a<c<b" size={58} />. Find <Tex tex="b-a" size={58} />.
        </div>
      </QCard>
    </>
  );
};
const VTry: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={150} w={1000} size={50}>
      <div><Tex tex="f(x)=x^2+c" size={64} /></div>
      <div><Tex tex="f(f(x))=0" size={56} />: exactly two different real solutions exactly when <span style={{ whiteSpace: 'nowrap' }}><Tex tex="a<c<b" size={54} />.</span></div>
      <div style={{ color: C.violet, fontWeight: 800 }}>Find <Tex tex="b-a" size={56} />.</div>
    </QCard>
    <Countdown scene={scene} seconds={5} x={1450} y={520} tick={TICK} />
  </>
);

const VWIN: Win = [-1.5, 1.5, -1, 1];
const VF = (x: number) => x * x - 0.25;
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const end4 = l(4, 0.9);
  return (
    <>
      <Stage>
        <Pl id="va" box={MAIN_BOX} win={VWIN}>
          {(P) => (
            <>
              <HLine P={P} win={VWIN} y={0.5} color={HI} progress={ease(f, l(2, 0.1), 16)} />
              <HLine P={P} win={VWIN} y={-0.5} color={LO} progress={ease(f, l(3, 0.1), 16)} />
              <Curve fn={VF} P={P} win={VWIN} progress={ease(f, 2, 20)} />
              <Dot p={P(0.5, 0)} color={HI} s={pop(f, l(1, 0.3), 30)} />
              <Dot p={P(-0.5, 0)} color={HI} s={pop(f, l(1, 0.3), 30)} />
              <Lbl p={[P(0.5, 0)[0] + 18, P(0, 0)[1] + 40]} color={HI} size={44} anchor="start" opacity={ease(f, l(1, 0.35), 10)}>t</Lbl>
              <Lbl p={[P(-0.5, 0)[0] - 18, P(0, 0)[1] + 40]} color={HI} size={44} anchor="end" opacity={ease(f, l(1, 0.35), 10)}>−t</Lbl>
              <Dot p={P(0, -0.25)} color={C.ink} r={17} s={ease(f, l(1, 0.6), 8)} />
              <Lbl p={[P(0, 0)[0], P(0, -0.25)[1] + 46]} size={44} anchor="middle" opacity={ease(f, l(1, 0.65), 10)}>{'lowest: −t²'}</Lbl>
              {[-Math.sqrt(0.75), Math.sqrt(0.75)].map((x, i) => <Dot key={i} p={P(x, 0.5)} color={OK} s={pop(f, l(2, 0.45), 30)} />)}
              <Lbl p={[P(1.45, 0)[0], P(0, 0.5)[1] - 34]} color={HI} size={40} anchor="end" opacity={ease(f, l(2, 0.1), 10)}>{'y = t'}</Lbl>
              <Lbl p={[P(1.45, 0)[0], P(0, -0.5)[1] + 36]} color={LO} size={40} anchor="end" opacity={ease(f, l(3, 0.1), 10)}>{'y = −t'}</Lbl>
              <Cross p={P(1.0, -0.5)} opacity={ease(f, l(3, 0.5), 8)} size={40} />
            </>
          )}
        </Pl>
      </Stage>
      <Eq y={140} tex="c<0" start={l(0, 0.1)} end={l(3, 0)} size={60} />
      <Eq y={250} tex="t=\sqrt{-c}" start={l(0, 0.5)} end={l(3, 0)} size={60} color={C.violet} />
      <Eq y={370} tex="\text{roots: } t,\ -t" start={l(1, 0.25)} end={l(3, 0)} size={56} />
      <Eq y={480} tex="c=-t^2" start={l(1, 0.55)} end={l(3, 0)} size={56} />
      <Eq y={600} tex="t>-t^2" start={l(2, 0.3)} end={l(3, 0)} size={56} color={HI} />
      <Eq y={150} tex="-t<-t^2" start={l(3, 0.15)} end={l(4, 0)} size={60} color={LO} />
      <Eq y={260} tex="t^2<t" start={l(3, 0.45)} end={l(4, 0)} size={60} />
      <Eq y={370} tex="t<1" start={l(3, 0.7)} end={l(4, 0)} size={60} box={C.green} />
      <Eq y={150} tex="0<-c<1" start={l(4, 0.1)} size={64} />
      <Eq y={270} tex="-1<c<0" start={l(4, 0.4)} size={68} color={C.violet} />
      <Eq y={400} tex="b-a=1" start={l(4, 0.7)} size={72} />
      {f >= end4 && (
        <div style={{ position: 'absolute', left: PX + 60, top: 540, padding: '8px 52px', borderRadius: 80, background: C.green, color: '#fff', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, end4, 30)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>1</div>
      )}
      <Sequence from={end4} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.02), 0, 10);
  const w: Win = [-5.5, 1.5, -4.5, 3];
  const card: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '34px 44px' };
  return (
    <div style={{ opacity: out }}>
      <div style={{ ...card, left: 110, top: 140, width: 820, height: 560, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>Step 1</div>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.25, marginTop: 16 }}>Solve the outside first:</div>
        <div style={{ marginTop: 28 }}><Tex tex="f(x)=\text{a root of } f" size={60} color={C.violet} /></div>
      </div>
      <div style={{ ...card, left: 980, top: 140, width: 830, height: 640, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>Step 2</div>
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.25, marginTop: 10 }}>A flat line meets a parabola twice only above its lowest point.</div>
      </div>
      <Stage>
        <Pl id="rc" box={[1030, 450, 730, 300]} win={w} opacity={ease(f, at(scene, 1, 0.2), 12)}>
          {(P) => (
            <>
              <Curve fn={F2} P={P} win={w} progress={ease(f, at(scene, 1, 0.25), 18)} width={7} />
              <HLine P={P} win={w} y={HIK} color={HI} progress={ease(f, at(scene, 1, 0.5), 14)} width={6} />
              <HLine P={P} win={w} y={LOK} color={LO} progress={ease(f, at(scene, 1, 0.55), 14)} width={6} />
              {cross(C2, HIK).map((x, i) => <Dot key={i} p={P(x, HIK)} color={OK} r={13} s={pop(f, at(scene, 1, 0.7), 30)} />)}
              <Dot p={P(-2, VK)} color={C.ink} r={14} />
            </>
          )}
        </Pl>
      </Stage>
    </div>
  );
};
const RecapEnd: SceneComponent = ({ scene }) => (
  <>
    <Recap scene={scene} />
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={7} />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-outside': Outside,
  'sol1-square': Square,
  'sol1-lines': Lines,
  'sol1-high': High,
  'sol1-low': Low,
  'sol1-answer': Answer,
  'sol2-slide': Slide,
  'sol2-solve': Solve,
  'sol2-test': Test,
  traps: Traps,
  'variant-q': VQ,
  try2: VTry,
  'variant-a': VA,
  recap: RecapEnd,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the c = 2 parabola, green crossing line, purple line under the vertex, no answer, no 0 or 3.
export const Thumb: React.FC = () => {
  const box: Box = [10, 190, 640, 460];
  const win: Win = [-5.2, 1.2, -4.6, 2.6];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ color: C.violet }}>Which</span>, <span key="c"><span style={{ color: C.violet }}>c</span> Works?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 660, textAlign: 'center' }}><Tex tex="f(f(x))=0" size={84} /></div>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Pl id="th" box={box} win={win}>
            {(P) => (
              <>
                <HLine P={P} win={win} y={HIK} color={HI} width={9} />
                <HLine P={P} win={win} y={LOK} color={LO} width={9} />
                <Curve fn={F2} P={P} win={win} width={11} />
                {cross(C2, HIK).map((x, i) => <Dot key={i} p={P(x, HIK)} color={OK} r={20} />)}
                <Dot p={P(-2, VK)} color={C.ink} r={20} />
                <Lbl p={[P(-2, 0)[0], P(0, LOK)[1] + 42]} size={80} color={BAD}>?</Lbl>
              </>
            )}
          </Pl>
          <g transform="translate(565 468)">
            <circle r={40} fill={C.card} stroke={C.violet} strokeWidth={8} />
            <line x1={0} y1={0} x2={24} y2={-26} stroke={C.violet} strokeWidth={10} strokeLinecap="round" />
            <circle r={9} fill={C.violet} />
          </g>
          <text x={565} y={538} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={C.violet} paintOrder="stroke" stroke={C.card} strokeWidth={8}>c = ?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

void BrandMark;
void range;
void Text;
void Q;
